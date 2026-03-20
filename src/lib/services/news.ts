import { prisma } from "@/lib/prisma";
import { scoreNews } from "@/lib/services/ai";
import { buildNewsScorePrompt } from "@/lib/prompts/news-score";
import type { NewsScoreArticle } from "@/lib/prompts/news-score";
import type { LlmConfig } from "@/lib/api-keys";

interface FinnhubNewsItem {
  category: string;
  datetime: number;
  headline: string;
  id: number;
  image: string;
  related: string;
  source: string;
  summary: string;
  url: string;
}

const HOUR = 60 * 60 * 1000;

function getFinnhubKey(): string | null {
  return process.env.FINNHUB_API_KEY ?? null;
}

function formatDate(d: Date): string {
  return d.toISOString().split("T")[0];
}

// ---------------------------------------------------------------------------
// Single-ticker fetch (used by stock detail page)
// ---------------------------------------------------------------------------

export async function fetchNewsForTicker(
  ticker: string,
  limit = 20,
  offset = 0
) {
  const apiKey = getFinnhubKey();
  if (apiKey) {
    await refreshTickerIfStale(ticker, apiKey);
  }
  return getStoredNewsOffset(ticker, limit, offset);
}

// ---------------------------------------------------------------------------
// Multi-ticker fetch (used by news feed page)
// ---------------------------------------------------------------------------

/** Fetch news for multiple tickers (respects 1-hour per-ticker cache). */
export async function fetchNewsForTickers(tickers: string[]) {
  const apiKey = getFinnhubKey();
  if (!apiKey) {
    console.warn("[news] FINNHUB_API_KEY not set, skipping fetch");
    return;
  }
  await Promise.all(tickers.map((t) => refreshTickerIfStale(t, apiKey)));
}

// ---------------------------------------------------------------------------
// Finnhub fetching with cache
// ---------------------------------------------------------------------------

/** Only call Finnhub if the latest article for this ticker is stale. */
async function refreshTickerIfStale(ticker: string, apiKey: string) {
  const latestArticle = await prisma.newsArticle.findFirst({
    where: { ticker },
    orderBy: { publishedAt: "desc" },
    select: { publishedAt: true, updatedAt: true },
  });

  const needsFetch =
    !latestArticle ||
    Date.now() - latestArticle.publishedAt.getTime() > HOUR ||
    Date.now() - latestArticle.updatedAt.getTime() > HOUR;

  if (needsFetch) {
    await fetchFromFinnhub(ticker, apiKey);
  }
}

/** Fetch news from Finnhub and upsert into DB. Does not score. */
async function fetchFromFinnhub(ticker: string, apiKey: string) {
  try {
    const to = new Date();
    const from = new Date(Date.now() - 7 * 24 * HOUR);

    const url = `https://finnhub.io/api/v1/company-news?symbol=${encodeURIComponent(ticker)}&from=${formatDate(from)}&to=${formatDate(to)}&token=${apiKey}`;
    const res = await fetch(url);

    if (!res.ok) {
      console.error(
        `[news] Finnhub ${res.status} for ${ticker}: ${res.statusText}`
      );
      return;
    }

    const articles: FinnhubNewsItem[] = await res.json();

    await Promise.all(
      articles.slice(0, 50).map((article) =>
        prisma.newsArticle
          .upsert({
            where: { url: article.url },
            update: {
              headline: article.headline,
              summary: article.summary || null,
              source: article.source,
            },
            create: {
              ticker,
              headline: article.headline,
              summary: article.summary || null,
              url: article.url,
              source: article.source,
              publishedAt: new Date(article.datetime * 1000),
              relevanceScore: 0,
            },
          })
          .catch(() => {
            // Skip duplicates silently
          })
      )
    );
  } catch (error) {
    console.error(`[news] Failed to fetch from Finnhub for ${ticker}:`, error);
  }
}

// ---------------------------------------------------------------------------
// AI Scoring
// ---------------------------------------------------------------------------

const BATCH_SIZE = 5;

/**
 * Score specific articles synchronously.
 * Returns the updated article records after scoring.
 */
export async function scoreArticles(
  articles: {
    id: string;
    ticker: string;
    headline: string;
    summary: string | null;
    publishedAt: Date;
    source: string;
  }[],
  llmConfig: LlmConfig,
  maxBatches = Infinity
) {
  if (articles.length === 0) return;

  let batchCount = 0;
  for (let i = 0; i < articles.length; i += BATCH_SIZE) {
    if (batchCount >= maxBatches) break;
    batchCount++;

    const batch = articles.slice(i, i + BATCH_SIZE);

    const scoreInput: NewsScoreArticle[] = batch.map((a) => ({
      id: a.id,
      ticker: a.ticker,
      headline: a.headline,
      snippet: a.summary,
      source: a.source,
      publishedAt: a.publishedAt.toISOString(),
    }));

    try {
      console.log(
        `[news-score] Scoring batch ${batchCount} (${batch.length} articles: ${batch.map((a) => a.id).join(", ")})`
      );

      const prompt = buildNewsScorePrompt(scoreInput);
      const rawScores = await scoreNews(prompt, llmConfig);

      const batchIds = new Set(batch.map((a) => a.id));
      const resolved = rawScores
        .map((s, idx) => {
          const realId = batchIds.has(s.id) ? s.id : batch[idx]?.id;
          return { ...s, id: realId };
        })
        .filter((s) => s.id);

      console.log(
        `[news-score] Got scores: ${resolved.map((s) => `${s.id}=${s.score}`).join(", ")}`
      );

      await Promise.all(
        resolved.map(async (s) => {
          try {
            await prisma.newsArticle.update({
              where: { id: s.id },
              data: {
                relevanceScore: s.score,
                ...(s.summary ? { aiSummary: s.summary } : {}),
              } as Record<string, unknown>,
            });
          } catch (err) {
            console.error(
              `[news-score] Failed to update article ${s.id}:`,
              err
            );
          }
        })
      );
    } catch (error) {
      console.error(`[news-score] Failed to score batch ${batchCount}:`, error);
    }
  }
}

/** Find and score unscored articles for the given tickers. */
export async function scoreUnscoredArticles(
  tickers: string[],
  llmConfig: LlmConfig,
  maxBatches = Infinity
) {
  const unscored = await prisma.newsArticle.findMany({
    where: {
      ticker: { in: tickers },
      OR: [{ relevanceScore: 0 }, { relevanceScore: null }],
    },
    orderBy: { publishedAt: "desc" },
    take: 50,
  });

  if (unscored.length === 0) {
    console.log("[news-score] No unscored articles found");
    return;
  }

  console.log(
    `[news-score] Found ${unscored.length} unscored articles for [${tickers.join(", ")}]`
  );

  await scoreArticles(unscored, llmConfig, maxBatches);
}

// ---------------------------------------------------------------------------
// Stored news queries
// ---------------------------------------------------------------------------

/** Legacy offset-based pagination for single-ticker API (stock detail page). */
async function getStoredNewsOffset(
  ticker: string,
  limit: number,
  offset: number
) {
  const [articles, total] = await Promise.all([
    prisma.newsArticle.findMany({
      where: { ticker },
      orderBy: { publishedAt: "desc" },
      skip: offset,
      take: limit,
    }),
    prisma.newsArticle.count({ where: { ticker } }),
  ]);

  return {
    articles: articles.map(serializeArticle),
    total,
    hasMore: offset + limit < total,
  };
}

interface GetStoredNewsParams {
  tickers: string[];
  limit: number;
  offset: number;
  minRelevance: number;
}

/** Get stored news with offset-based pagination for the news feed. */
export async function getStoredNews({
  tickers,
  limit,
  offset,
  minRelevance,
}: GetStoredNewsParams) {
  const where = {
    ticker: { in: tickers },
    ...(minRelevance > 1 ? { relevanceScore: { gte: minRelevance } } : {}),
  };

  const [articles, total] = await Promise.all([
    prisma.newsArticle.findMany({
      where,
      orderBy: { publishedAt: "desc" },
      skip: offset,
      take: limit,
    }),
    prisma.newsArticle.count({ where }),
  ]);

  return {
    articles: articles.map(serializeArticle),
    total,
    hasMore: offset + limit < total,
  };
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function serializeArticle(a: {
  id: string;
  ticker: string;
  headline: string;
  summary: string | null;
  url: string;
  source: string;
  publishedAt: Date;
  relevanceScore: number | null;
  aiSummary: string | null;
}) {
  return {
    id: a.id,
    ticker: a.ticker,
    headline: a.headline,
    summary: a.summary,
    url: a.url,
    source: a.source,
    publishedAt: a.publishedAt.toISOString(),
    relevanceScore: a.relevanceScore,
    aiSummary: a.aiSummary,
  };
}
