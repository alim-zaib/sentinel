"use client";

import { useQuery } from "@tanstack/react-query";

export interface WatchlistHighlight {
  ticker: string;
  headline: string;
  detail: string;
  signal: "bullish" | "bearish" | "neutral";
}

export interface UpcomingEvent {
  date: string;
  event: string;
  tickers: string[];
  importance: "high" | "medium" | "low";
}

export interface BriefingData {
  id: string;
  date: string;
  marketSummary: string;
  watchlistHighlights: WatchlistHighlight[];
  upcomingEvents: UpcomingEvent[];
  createdAt: string;
}

export function useBriefing() {
  return useQuery({
    queryKey: ["briefing"],
    queryFn: async (): Promise<{
      briefing: BriefingData | null;
      reason?: string;
    }> => {
      const res = await fetch("/api/briefing");
      if (!res.ok) {
        const err = await res.json();
        throw err;
      }
      return res.json();
    },
    staleTime: 5 * 60_000, // 5 minutes
    retry: 1,
  });
}

export function useBriefingHistory() {
  return useQuery({
    queryKey: ["briefing-history"],
    queryFn: async (): Promise<{
      briefings: BriefingData[];
      total: number;
    }> => {
      const res = await fetch("/api/briefing/history?limit=7");
      if (!res.ok) return { briefings: [], total: 0 };
      return res.json();
    },
    staleTime: 60_000,
  });
}
