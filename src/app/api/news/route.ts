import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getLlmConfig } from "@/lib/api-keys";
import {
  fetchNewsForTickers,
  getStoredNews,
  scoreUnscoredArticles,
} from "@/lib/services/news";

/**
 * GET /api/news — Read-only. Returns articles already in the DB.
 * Does NOT call Finnhub or any LLM. No API cost.
 */
export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const tickerParam = searchParams.get("ticker");
  const minRelevance = Math.max(
    1,
    Math.min(5, parseInt(searchParams.get("minRelevance") || "1", 10))
  );
  const limit = Math.min(
    parseInt(searchParams.get("limit") || "30", 10),
    50
  );
  const offset = Math.max(
    parseInt(searchParams.get("offset") || "0", 10),
    0
  );

  const watchlist = await prisma.watchlistItem.findMany({
    where: { userId: session.user.id },
    select: { ticker: true },
  });

  if (watchlist.length === 0) {
    return NextResponse.json({
      articles: [],
      total: 0,
      hasMore: false,
      lastUpdated: null,
      reason: "empty_watchlist",
    });
  }

  const allTickers = watchlist.map((w) => w.ticker);

  const tickers = tickerParam
    ? tickerParam
        .split(",")
        .map((t) => t.trim().toUpperCase())
        .filter((t) => allTickers.includes(t))
    : allTickers;

  if (tickers.length === 0) {
    return NextResponse.json({
      articles: [],
      total: 0,
      hasMore: false,
      lastUpdated: null,
    });
  }

  try {
    const result = await getStoredNews({ tickers, limit, offset, minRelevance });

    // Find most recent article update time as "last updated"
    const latest = await prisma.newsArticle.findFirst({
      where: { ticker: { in: tickers } },
      orderBy: { updatedAt: "desc" },
      select: { updatedAt: true },
    });

    return NextResponse.json({
      articles: result.articles,
      total: result.total,
      hasMore: result.hasMore,
      lastUpdated: latest?.updatedAt.toISOString() ?? null,
    });
  } catch (error) {
    console.error("[news] Failed to fetch news:", error);
    return NextResponse.json(
      { error: "Failed to fetch news" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/news — Fetches new articles from Finnhub (server key) and scores
 * unscored articles via the user's LLM. Called when user clicks "Refresh".
 * Finnhub fetch always works; scoring only happens if user has an LLM key.
 */
export async function POST() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const watchlist = await prisma.watchlistItem.findMany({
    where: { userId: session.user.id },
    select: { ticker: true },
  });

  if (watchlist.length === 0) {
    return NextResponse.json({ scored: 0, fetched: 0 });
  }

  const tickers = watchlist.map((w) => w.ticker);

  try {
    // 1. Fetch fresh articles from Finnhub (server-side key)
    await fetchNewsForTickers(tickers);

    // 2. Score all unscored articles via LLM (if user has a key)
    const llmConfig = await getLlmConfig(session.user.id);
    if (llmConfig) {
      await scoreUnscoredArticles(tickers, llmConfig);
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[news] Refresh failed:", error);
    return NextResponse.json(
      { error: "Failed to refresh news" },
      { status: 500 }
    );
  }
}
