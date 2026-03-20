"use client";

import { useState } from "react";
import { BarChart3, AlertCircle, Sparkles } from "lucide-react";
import { StockSelector } from "@/components/compare/StockSelector";
import { ComparisonAnalysis } from "@/components/compare/ComparisonAnalysis";
import { ComparisonHistory } from "@/components/compare/ComparisonHistory";
import { ApiKeyBanner } from "@/components/shared/ApiKeyBanner";
import { useApiKeys } from "@/hooks/use-api-keys";
import {
  useGenerateComparison,
  useComparisonHistory,
} from "@/hooks/use-comparison";

export default function ComparePage() {
  const [selected, setSelected] = useState<string[]>([]);
  const compareMutation = useGenerateComparison();
  const { data: apiKeys } = useApiKeys();
  const hasLlmKey = apiKeys
    ? apiKeys.llmProvider === "openai"
      ? apiKeys.hasOpenaiKey
      : apiKeys.hasAnthropicKey
    : false;
  const { data: historyData } = useComparisonHistory();

  const handleCompare = async () => {
    if (selected.length < 2 || !hasLlmKey) return;
    compareMutation.mutate({ tickers: selected });
  };

  const currentResult = compareMutation.data?.comparison ?? null;
  const pastComparisons = historyData?.comparisons ?? [];

  const rateLimitError =
    compareMutation.isError &&
    (compareMutation.error as { error?: string })?.error ===
      "Rate limit exceeded"
      ? (compareMutation.error as { message?: string })?.message
      : null;

  return (
    <div className="page-enter flex-1 space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">Compare Stocks</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Select 2-3 stocks for a side-by-side AI-powered comparison
        </p>
      </div>

      {!hasLlmKey && <ApiKeyBanner />}

      {/* Selector */}
      <StockSelector
        selected={selected}
        onSelectionChange={setSelected}
        onCompare={handleCompare}
        isComparing={compareMutation.isPending}
      />

      {/* Loading state */}
      {compareMutation.isPending && (
        <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-8">
          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              <div className="h-12 w-12 animate-pulse rounded-full bg-sentinel-blue/20" />
              <Sparkles className="absolute inset-0 m-auto h-6 w-6 animate-pulse text-sentinel-blue" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-zinc-200">
                Comparing {selected.join(" vs ")}...
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                Fetching data and generating analysis (15-20 seconds)
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Error state */}
      {compareMutation.isError && !compareMutation.isPending && (
        <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
            <p className="text-sm text-red-400">
              {rateLimitError ||
                (compareMutation.error as { message?: string })?.message ||
                "Failed to generate comparison. Please try again."}
            </p>
          </div>
        </div>
      )}

      {/* Current comparison result */}
      {currentResult && !compareMutation.isPending && (
        <ComparisonAnalysis comparison={currentResult} />
      )}

      {/* Empty state when no result and no history */}
      {!currentResult &&
        !compareMutation.isPending &&
        pastComparisons.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 px-6 py-16">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-zinc-800">
              <BarChart3 className="h-7 w-7 text-zinc-500" />
            </div>
            <h3 className="mt-4 text-lg font-medium text-zinc-200">
              Compare stocks side by side
            </h3>
            <p className="mt-2 max-w-sm text-center text-sm text-zinc-500">
              Select 2-3 stocks above to get an AI-powered comparison with
              metrics, analysis, and recommendations.
            </p>
          </div>
        )}

      {/* Past comparisons */}
      <ComparisonHistory comparisons={pastComparisons} />
    </div>
  );
}
