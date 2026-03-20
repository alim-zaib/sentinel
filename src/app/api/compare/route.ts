import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getLlmConfig } from "@/lib/api-keys";
import {
  getQuote,
  getFundamentals,
  getCompanyProfile,
  getHistoricalPrices,
} from "@/lib/services/market-data";
import { generateComparison } from "@/lib/services/ai";
import { buildComparisonPrompt } from "@/lib/prompts/comparison";
import type { ComparisonStockInput } from "@/lib/prompts/comparison";

const TICKER_REGEX = /^[A-Z0-9.]{1,10}$/;
const HOUR = 60 * 60 * 1000;
const RATE_LIMIT_WINDOW = HOUR;
const RATE_LIMIT_MAX = 5;

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { tickers?: string[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const tickers = body.tickers?.map((t) => t.toUpperCase());

  if (!tickers || tickers.length < 2 || tickers.length > 3) {
    return NextResponse.json(
      { error: "Provide 2 or 3 tickers to compare" },
      { status: 400 }
    );
  }

  for (const t of tickers) {
    if (!TICKER_REGEX.test(t)) {
      return NextResponse.json(
        { error: `Invalid ticker: ${t}` },
        { status: 400 }
      );
    }
  }

  if (new Set(tickers).size !== tickers.length) {
    return NextResponse.json(
      { error: "Tickers must be unique" },
      { status: 400 }
    );
  }

  // Rate limit
  const recentCount = await prisma.comparison.count({
    where: {
      userId: session.user.id,
      createdAt: { gte: new Date(Date.now() - RATE_LIMIT_WINDOW) },
    },
  });

  if (recentCount >= RATE_LIMIT_MAX) {
    const oldest = await prisma.comparison.findFirst({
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
        message: `You've reached the comparison limit (${RATE_LIMIT_MAX}/hour). Try again in ${Math.ceil((resetAt.getTime() - Date.now()) / 60000)} minutes.`,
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
    // Fetch data for all stocks in parallel
    const stockDataPromises = tickers.map(async (ticker) => {
      const [quote, fundamentals, profile, history] = await Promise.all([
        getQuote(ticker),
        getFundamentals(ticker),
        getCompanyProfile(ticker),
        getHistoricalPrices(ticker, "1Y"),
      ]);

      // Calculate 1Y return from history
      let oneYearReturn: number | null = null;
      if (history.length >= 2) {
        const oldest = history[0].close;
        const newest = history[history.length - 1].close;
        oneYearReturn = ((newest - oldest) / oldest) * 100;
      }

      const input: ComparisonStockInput = {
        ticker,
        companyName: profile.name,
        sector: profile.sector,
        price: quote.price,
        marketCap: quote.marketCap,
        peRatio: quote.peRatio,
        forwardPE: quote.forwardPE,
        revenueGrowth: fundamentals.revenueGrowth,
        profitMargin: fundamentals.profitMargin,
        dividendYield: fundamentals.dividendYield,
        beta: fundamentals.beta,
        week52High: quote.week52High,
        week52Low: quote.week52Low,
        oneYearReturn,
        eps: quote.eps,
        debtToEquity: fundamentals.debtToEquity,
      };

      return input;
    });

    const stockInputs = await Promise.all(stockDataPromises);

    const prompt = buildComparisonPrompt(stockInputs);
    const result = await generateComparison(prompt, llmConfig);

    // Store in database
    const comparison = await prisma.comparison.create({
      data: {
        userId: session.user.id,
        tickers,
        metricsTable: result.metricsTable,
        analysis: result.analysis,
        recommendation: result.recommendation,
      },
    });

    return NextResponse.json({
      comparison: {
        id: comparison.id,
        tickers: comparison.tickers,
        metricsTable: comparison.metricsTable,
        analysis: comparison.analysis,
        recommendation: comparison.recommendation,
        createdAt: comparison.createdAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("Failed to generate comparison:", error);
    const message =
      error instanceof Error ? error.message : "Comparison generation failed";
    return NextResponse.json(
      { error: "Failed to generate comparison", message },
      { status: 500 }
    );
  }
}
