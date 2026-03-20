import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getLlmConfig } from "@/lib/api-keys";
import { getQuote, getFundamentals, getCompanyProfile } from "@/lib/services/market-data";
import { generateAnalysis } from "@/lib/services/ai";
import { buildFullAnalysisPrompt } from "@/lib/prompts/analysis";
import type { Fundamentals } from "@/lib/services/market-data.types";

const TICKER_REGEX = /^[A-Z0-9.]{1,10}$/;
const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const RATE_LIMIT_WINDOW = HOUR;
const RATE_LIMIT_MAX = 10;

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

  let body: { watchlistItemId?: string; forceRefresh?: boolean };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { watchlistItemId, forceRefresh } = body;

  if (!watchlistItemId) {
    return NextResponse.json(
      { error: "watchlistItemId is required" },
      { status: 400 }
    );
  }

  // Verify watchlist item belongs to user
  const watchlistItem = await prisma.watchlistItem.findFirst({
    where: { id: watchlistItemId, userId: session.user.id },
  });

  if (!watchlistItem) {
    return NextResponse.json(
      { error: "Watchlist item not found" },
      { status: 404 }
    );
  }

  // Rate limit: 10 analyses per user per hour
  const recentCount = await prisma.stockAnalysis.count({
    where: {
      watchlistItem: { userId: session.user.id },
      createdAt: { gte: new Date(Date.now() - RATE_LIMIT_WINDOW) },
    },
  });

  if (recentCount >= RATE_LIMIT_MAX) {
    const oldestRecent = await prisma.stockAnalysis.findFirst({
      where: {
        watchlistItem: { userId: session.user.id },
        createdAt: { gte: new Date(Date.now() - RATE_LIMIT_WINDOW) },
      },
      orderBy: { createdAt: "asc" },
    });

    const resetAt = oldestRecent
      ? new Date(oldestRecent.createdAt.getTime() + RATE_LIMIT_WINDOW)
      : new Date(Date.now() + RATE_LIMIT_WINDOW);

    return NextResponse.json(
      {
        error: "Rate limit exceeded",
        message: `You've reached the analysis limit (${RATE_LIMIT_MAX}/hour). Try again in ${Math.ceil((resetAt.getTime() - Date.now()) / 60000)} minutes.`,
        resetAt: resetAt.toISOString(),
      },
      { status: 429 }
    );
  }

  // Check cache: recent analysis for this watchlist item
  if (!forceRefresh) {
    const cached = await prisma.stockAnalysis.findFirst({
      where: { watchlistItemId },
      orderBy: { createdAt: "desc" },
    });

    if (cached) {
      const ageMs = Date.now() - cached.createdAt.getTime();

      if (ageMs < DAY) {
        // Check if price has moved >3%
        try {
          const currentQuote = await getQuote(upperTicker);
          const priceDiff = Math.abs(
            (currentQuote.price - cached.priceAtAnalysis) /
              cached.priceAtAnalysis
          );

          if (priceDiff <= 0.03) {
            return NextResponse.json({
              analysis: formatAnalysisResponse(cached),
              cached: true,
            });
          }
        } catch {
          // If quote fetch fails, return cached anyway
          return NextResponse.json({
            analysis: formatAnalysisResponse(cached),
            cached: true,
          });
        }
      }
    }
  }

  // Resolve LLM config
  const llmConfig = await getLlmConfig(session.user.id);
  if (!llmConfig) {
    return NextResponse.json(
      { error: "API key required", message: "Please add your LLM API key in Settings to use this feature." },
      { status: 403 }
    );
  }

  // Fetch fresh data
  try {
    const [quote, fundamentals, profile, newsArticles] = await Promise.all([
      getQuote(upperTicker),
      getFundamentals(upperTicker),
      getCompanyProfile(upperTicker),
      prisma.newsArticle.findMany({
        where: { ticker: upperTicker },
        orderBy: { publishedAt: "desc" },
        take: 10,
      }),
    ]);

    const prompt = buildFullAnalysisPrompt({
      ticker: upperTicker,
      companyName: profile.name || watchlistItem.name,
      sector: profile.sector,
      industry: profile.industry,
      price: quote.price,
      fundamentals: fundamentals as Fundamentals,
      week52High: quote.week52High,
      week52Low: quote.week52Low,
      recentNews: newsArticles.map((a) => ({
        headline: a.headline,
        source: a.source,
        publishedAt: a.publishedAt.toISOString().split("T")[0],
      })),
      userPriceTarget: watchlistItem.priceTarget,
    });

    const result = await generateAnalysis(prompt, llmConfig);

    // Store in database
    const analysis = await prisma.stockAnalysis.create({
      data: {
        watchlistItemId,
        ticker: upperTicker,
        analysisType: "FULL",
        priceAtAnalysis: quote.price,
        fundamentalsSnapshot: fundamentals as object,
        currentSituation: result.currentSituation,
        longTermThesis: result.longTermThesis,
        valuationCheck: result.valuationCheck,
        whatToWatch: result.whatToWatch,
        verdict: result.verdict,
        sentimentScore: result.sentimentScore,
      },
    });

    return NextResponse.json({
      analysis: formatAnalysisResponse(analysis),
      cached: false,
    });
  } catch (error) {
    console.error(`Failed to generate analysis for ${upperTicker}:`, error);

    const message =
      error instanceof Error ? error.message : "Analysis generation failed";

    return NextResponse.json(
      { error: "Failed to generate analysis", message },
      { status: 500 }
    );
  }
}

function formatAnalysisResponse(analysis: {
  id: string;
  ticker: string;
  priceAtAnalysis: number;
  currentSituation: string;
  longTermThesis: string;
  valuationCheck: string;
  whatToWatch: string;
  verdict: string;
  sentimentScore: number;
  createdAt: Date;
}) {
  return {
    id: analysis.id,
    ticker: analysis.ticker,
    priceAtAnalysis: analysis.priceAtAnalysis,
    currentSituation: analysis.currentSituation,
    longTermThesis: analysis.longTermThesis,
    valuationCheck: analysis.valuationCheck,
    whatToWatch: analysis.whatToWatch,
    verdict: analysis.verdict,
    sentimentScore: analysis.sentimentScore,
    createdAt: analysis.createdAt.toISOString(),
  };
}
