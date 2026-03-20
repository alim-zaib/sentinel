"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export interface Analysis {
  id: string;
  ticker: string;
  priceAtAnalysis: number;
  currentSituation: string;
  longTermThesis: string;
  valuationCheck: string;
  whatToWatch: string;
  verdict: string;
  sentimentScore: number;
  createdAt: string;
}

interface AnalysisResponse {
  analysis: Analysis;
  cached: boolean;
}

interface AnalysisError {
  error: string;
  message?: string;
  resetAt?: string;
}

export function useAnalysisHistory(ticker: string) {
  return useQuery({
    queryKey: ["analysis-history", ticker],
    queryFn: async (): Promise<{ analyses: Analysis[]; total: number }> => {
      const res = await fetch(
        `/api/analysis/${encodeURIComponent(ticker)}/history`
      );
      if (!res.ok) return { analyses: [], total: 0 };
      return res.json();
    },
    staleTime: 60_000,
  });
}

export function useGenerateAnalysis(ticker: string) {
  const queryClient = useQueryClient();

  return useMutation<
    AnalysisResponse,
    AnalysisError,
    { watchlistItemId: string; forceRefresh?: boolean }
  >({
    mutationFn: async (data) => {
      const res = await fetch(`/api/analysis/${encodeURIComponent(ticker)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const json = await res.json();

      if (!res.ok) {
        throw json as AnalysisError;
      }

      return json as AnalysisResponse;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["analysis-history", ticker],
      });
      if (!data.cached) {
        toast.success("Analysis generated");
      }
    },
    onError: (error) => {
      if (error.error === "Rate limit exceeded") {
        toast.error(error.message || "Rate limit reached. Try again later.");
      } else {
        toast.error("Analysis temporarily unavailable. Please try again.");
      }
    },
  });
}
