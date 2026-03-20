"use client";

import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";

export interface NewsArticle {
  id: string;
  ticker: string;
  headline: string;
  summary: string | null;
  url: string;
  source: string;
  publishedAt: string;
  relevanceScore: number | null;
  aiSummary: string | null;
}

interface NewsFeedPage {
  articles: NewsArticle[];
  total: number;
  hasMore: boolean;
  lastUpdated: string | null;
  reason?: string;
}

interface UseNewsFeedParams {
  tickers?: string[];
  minRelevance?: number;
}

const PAGE_SIZE = 30;

export function useNewsFeed({
  tickers,
  minRelevance = 1,
}: UseNewsFeedParams = {}) {
  return useInfiniteQuery<NewsFeedPage>({
    queryKey: ["news-feed", tickers, minRelevance],
    queryFn: async ({ pageParam = 0 }) => {
      const params = new URLSearchParams();
      if (tickers && tickers.length > 0) {
        params.set("ticker", tickers.join(","));
      }
      if (minRelevance > 1) {
        params.set("minRelevance", String(minRelevance));
      }
      params.set("limit", String(PAGE_SIZE));
      params.set("offset", String(pageParam));

      const res = await fetch(`/api/news?${params.toString()}`);
      if (!res.ok) {
        throw new Error("Failed to fetch news");
      }
      return res.json();
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage.hasMore) return undefined;
      return allPages.length * PAGE_SIZE;
    },
    staleTime: 5 * 60_000, // 5 minutes — no auto-refresh, data is cheap to read
  });
}

/** Manually refresh news: fetches from Finnhub + scores via Claude. */
export function useRefreshNews() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/news", { method: "POST" });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to refresh news");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["news-feed"] });
      toast.success("News updated and scored");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Failed to refresh news");
    },
  });
}
