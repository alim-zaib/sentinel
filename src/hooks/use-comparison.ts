"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export interface ComparisonData {
  id: string;
  tickers: string[];
  metricsTable: Record<string, Record<string, string>>;
  analysis: string;
  recommendation: string;
  createdAt: string;
}

export function useComparisonHistory() {
  return useQuery({
    queryKey: ["comparison-history"],
    queryFn: async (): Promise<{
      comparisons: ComparisonData[];
      total: number;
    }> => {
      const res = await fetch("/api/compare/history");
      if (!res.ok) return { comparisons: [], total: 0 };
      return res.json();
    },
    staleTime: 60_000,
  });
}

export function useGenerateComparison() {
  const queryClient = useQueryClient();

  return useMutation<
    { comparison: ComparisonData },
    { error: string; message?: string },
    { tickers: string[] }
  >({
    mutationFn: async (data) => {
      const res = await fetch("/api/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) throw json;
      return json;
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["comparison-history"],
      });
      toast.success(`Comparison ready: ${variables.tickers.join(" vs ")}`);
    },
    onError: (error) => {
      if (error.error === "Rate limit exceeded") {
        toast.error(error.message || "Rate limit reached. Try again later.");
      } else {
        toast.error("Failed to generate comparison. Please try again.");
      }
    },
  });
}
