import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getLlmConfig } from "@/lib/api-keys";
import { getQuote, getFundamentals } from "@/lib/services/market-data";
import { createQuestionStream } from "@/lib/services/ai";
import { buildQuestionPrompt } from "@/lib/prompts/question";

const TICKER_REGEX = /^[A-Z0-9.]{1,10}$/;
const HOUR = 60 * 60 * 1000;
const RATE_LIMIT_WINDOW = HOUR;
const RATE_LIMIT_MAX = 20;

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ ticker: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { ticker } = await params;
  const upperTicker = ticker.toUpperCase();

  if (!TICKER_REGEX.test(upperTicker)) {
    return NextResponse.json(
      { error: "Invalid ticker format" },
      { status: 400 }
    );
  }

  let body: { question?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const question = body.question?.trim();
  if (!question || question.length < 5 || question.length > 500) {
    return NextResponse.json(
      { error: "Question must be between 5 and 500 characters" },
      { status: 400 }
    );
  }

  // Rate limit: 20 questions per user per hour
  const recentCount = await prisma.stockQuestion.count({
    where: {
      userId: session.user.id,
      createdAt: { gte: new Date(Date.now() - RATE_LIMIT_WINDOW) },
    },
  });

  if (recentCount >= RATE_LIMIT_MAX) {
    const oldest = await prisma.stockQuestion.findFirst({
      where: {
        userId: session.user.id,
        createdAt: { gte: new Date(Date.now() - RATE_LIMIT_WINDOW) },
      },
      orderBy: { createdAt: "asc" },
    });

    const resetAt = oldest
      ? new Date(oldest.createdAt.getTime() + RATE_LIMIT_WINDOW)
      : new Date(Date.now() + RATE_LIMIT_WINDOW);

    return NextResponse.json(
      {
        error: "Rate limit exceeded",
        message: `You've reached the question limit (${RATE_LIMIT_MAX}/hour). Try again in ${Math.ceil((resetAt.getTime() - Date.now()) / 60000)} minutes.`,
        resetAt: resetAt.toISOString(),
      },
      { status: 429 }
    );
  }

  // Resolve LLM config
  const llmConfig = await getLlmConfig(session.user.id);
  if (!llmConfig) {
    return NextResponse.json(
      { error: "API key required", message: "Please add your LLM API key in Settings to use this feature." },
      { status: 403 }
    );
  }

  try {
    const [quote, fundamentals, newsArticles] = await Promise.all([
      getQuote(upperTicker),
      getFundamentals(upperTicker),
      prisma.newsArticle.findMany({
        where: { ticker: upperTicker },
        orderBy: { publishedAt: "desc" },
        take: 5,
      }),
    ]);

    const prompt = buildQuestionPrompt({
      question,
      ticker: upperTicker,
      companyName: upperTicker,
      price: quote.price,
      fundamentals: {
        peRatio: quote.peRatio,
        forwardPE: quote.forwardPE,
        eps: quote.eps,
        marketCap: fundamentals.marketCap,
        profitMargin: fundamentals.profitMargin,
        revenueGrowth: fundamentals.revenueGrowth,
        dividendYield: fundamentals.dividendYield,
        debtToEquity: fundamentals.debtToEquity,
        beta: fundamentals.beta,
      },
      week52High: quote.week52High,
      week52Low: quote.week52Low,
      recentHeadlines: newsArticles.map((a) => a.headline),
    });

    // Stream the response
    const userId = session.user.id;
    const { stream, getFullText } = createQuestionStream(prompt, llmConfig);

    // Pipe through a TransformStream to save to DB when done
    const { readable, writable } = new TransformStream<Uint8Array, Uint8Array>();

    const pipePromise = stream.pipeTo(writable).then(async () => {
      const fullAnswer = getFullText();
      await prisma.stockQuestion.create({
        data: {
          userId,
          ticker: upperTicker,
          question,
          answer: fullAnswer,
          priceAtQuestion: quote.price,
          dataContext: {
            peRatio: quote.peRatio,
            marketCap: fundamentals.marketCap,
            price: quote.price,
          },
        },
      });
    }).catch((err) => {
      console.error("Failed to save question:", err);
    });

    // Don't await — let it run in the background
    void pipePromise;

    return new Response(readable, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache",
      },
    });
  } catch (error) {
    console.error(`Failed to answer question for ${upperTicker}:`, error);
    return NextResponse.json(
      { error: "Failed to generate answer" },
      { status: 500 }
    );
  }
}
