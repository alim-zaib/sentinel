import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getLlmConfig } from "@/lib/api-keys";
import {
  getQuote,
  getCompanyProfile,
} from "@/lib/services/market-data";
import { fetchNewsForTicker } from "@/lib/services/news";
import { generateBriefing } from "@/lib/services/ai";
import { buildBriefingPrompt } from "@/lib/prompts/briefing";
import type { BriefingStockInput } from "@/lib/prompts/briefing";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Check cache — one briefing per day per user
  const existing = await prisma.dailyBriefing.findUnique({
    where: {
      userId_date: {
        userId: session.user.id,
        date: today,
      },
    },
  });

  if (existing) {
    return NextResponse.json({
      briefing: {
        id: existing.id,
        date: existing.date.toISOString(),
        marketSummary: existing.marketSummary,
        watchlistHighlights: existing.watchlistHighlights,
        upcomingEvents: existing.upcomingEvents,
        createdAt: existing.createdAt.toISOString(),
      },
    });
  }

  // Get user's watchlist
  const watchlist = await prisma.watchlistItem.findMany({
    where: { userId: session.user.id },
    orderBy: { addedAt: "asc" },
  });

  if (watchlist.length === 0) {
    return NextResponse.json({ briefing: null, reason: "empty_watchlist" });
  }

  // Resolve API keys
  const llmConfig = await getLlmConfig(session.user.id);
  if (!llmConfig) {
    return NextResponse.json(
      { error: "API key required", message: "Please add your LLM API key in Settings to use this feature." },
      { status: 403 }
    );
  }
  try {
    // Fetch data for all watchlist stocks
    const stockDataPromises = watchlist.map(async (item) => {
      const [quote, profile, newsResult] = await Promise.all([
        getQuote(item.ticker),
        getCompanyProfile(item.ticker),
        fetchNewsForTicker(item.ticker, 3, 0),
      ]);

      const input: BriefingStockInput = {
        ticker: item.ticker,
        companyName: profile.name,
        sector: profile.sector,
        price: quote.price,
        changePercent: quote.changePercent,
        week52High: quote.week52High,
        week52Low: quote.week52Low,
        peRatio: quote.peRatio,
        marketCap: quote.marketCap,
        userPriceTarget: item.priceTarget
          ? Number(item.priceTarget)
          : null,
        userTags: item.tags as string[],
        recentNews: newsResult.articles.map((n) => ({
          headline: n.headline,
          source: n.source,
        })),
      };

      return input;
    });

    const stocks = await Promise.all(stockDataPromises);

    const dateStr = today.toISOString().split("T")[0];
    const prompt = buildBriefingPrompt({ stocks, date: dateStr });
    const result = await generateBriefing(prompt, llmConfig);

    // Store in database
    const briefing = await prisma.dailyBriefing.create({
      data: {
        userId: session.user.id,
        date: today,
        marketSummary: result.marketSummary,
        watchlistHighlights: result.watchlistHighlights,
        upcomingEvents: result.upcomingEvents,
      },
    });

    return NextResponse.json({
      briefing: {
        id: briefing.id,
        date: briefing.date.toISOString(),
        marketSummary: briefing.marketSummary,
        watchlistHighlights: briefing.watchlistHighlights,
        upcomingEvents: briefing.upcomingEvents,
        createdAt: briefing.createdAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("Failed to generate briefing:", error);
    const message =
      error instanceof Error ? error.message : "Briefing generation failed";
    return NextResponse.json(
      { error: "Failed to generate briefing", message },
      { status: 500 }
    );
  }
}
