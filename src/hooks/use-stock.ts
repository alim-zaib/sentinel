"use client";

import { useQuery } from "@tanstack/react-query";
import type {
  StockQuote,
  CompanyProfile,
  PricePoint,
  TimeRange,
} from "@/lib/services/market-data.types";

interface StockData {
  quote: StockQuote;
  profile: CompanyProfile;
  history: PricePoint[];
}

async function fetchStock(
  ticker: string,
  range: TimeRange
): Promise<StockData> {
  const res = await fetch(
    `/api/stock/${encodeURIComponent(ticker)}?range=${range}`
  );
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Failed to fetch data for ${ticker}`);
  }
  return res.json();
}

export function useStock(ticker: string, range: TimeRange = "1Y") {
  return useQuery({
    queryKey: ["stock", ticker, range],
    queryFn: () => fetchStock(ticker, range),
    staleTime: 60_000,
    refetchInterval: 60_000,
  });
}

interface NewsArticle {
  id: string;
  ticker: string;
  headline: string;
  summary: string | null;
  url: string;
  source: string;
  publishedAt: string;
  relevanceScore: number | null;
}

interface NewsResponse {
  articles: NewsArticle[];
  total: number;
  hasMore: boolean;
}

async function fetchNews(
  ticker: string,
  limit: number,
  offset: number
): Promise<NewsResponse> {
  const res = await fetch(
    `/api/stock/${encodeURIComponent(ticker)}/news?limit=${limit}&offset=${offset}`
  );
  if (!res.ok) return { articles: [], total: 0, hasMore: false };
  return res.json();
}

export function useStockNews(ticker: string, limit = 10, offset = 0) {
  return useQuery({
    queryKey: ["stock-news", ticker, limit, offset],
    queryFn: () => fetchNews(ticker, limit, offset),
    staleTime: 5 * 60_000,
  });
}

export type { StockData, NewsArticle, NewsResponse };
