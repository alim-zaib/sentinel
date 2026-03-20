"use client";

import { useState, useEffect } from "react";
import { Sparkles, RefreshCw, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGenerateAnalysis, useAnalysisHistory } from "@/hooks/use-analysis";
import { useWatchlist } from "@/hooks/use-watchlist";
import { useApiKeys } from "@/hooks/use-api-keys";
import { ApiKeyBanner } from "@/components/shared/ApiKeyBanner";
import { AnalysisPanel } from "./AnalysisPanel";
import { AnalysisHistory } from "./AnalysisHistory";
import { formatDistanceToNow } from "date-fns";

interface AnalyseButtonProps {
  ticker: string;
}

export function AnalyseSection({ ticker }: AnalyseButtonProps) {
  const { data: watchlist } = useWatchlist();
  const { data: historyData } = useAnalysisHistory(ticker);
  const generateMutation = useGenerateAnalysis(ticker);
  const { data: apiKeys } = useApiKeys();
  const [showPanel, setShowPanel] = useState(false);
  const hasLlmKey = apiKeys
    ? apiKeys.llmProvider === "openai"
      ? apiKeys.hasOpenaiKey
      : apiKeys.hasAnthropicKey
    : false;

  const watchlistItem = watchlist?.find((item) => item.ticker === ticker);
  const latestAnalysis = historyData?.analyses?.[0] ?? null;
  const pastAnalyses = historyData?.analyses?.slice(1) ?? [];

  // Show panel automatically if we have a cached analysis
  useEffect(() => {
    if (latestAnalysis && !showPanel) {
      setShowPanel(true);
    }
  }, [latestAnalysis, showPanel]);

  const handleAnalyse = async (forceRefresh = false) => {
    if (!watchlistItem) return;

    try {
      const result = await generateMutation.mutateAsync({
        watchlistItemId: watchlistItem.id,
        forceRefresh,
      });

      if (result.analysis) {
        setShowPanel(true);
      }
    } catch {
      // Error handled by mutation state
    }
  };

  // Analysis result from the mutation (freshly generated)
  const currentAnalysis = generateMutation.data?.analysis ?? latestAnalysis;

  // Rate limit error
  const rateLimitError =
    generateMutation.isError &&
    (generateMutation.error as { error?: string })?.error === "Rate limit exceeded"
      ? (generateMutation.error as { message?: string })?.message
      : null;

  if (!watchlistItem) {
    return null; // Can't analyse without being on watchlist
  }

  return (
    <div className="space-y-6">
      {!hasLlmKey && <ApiKeyBanner />}

      {/* Analyse / Refresh controls */}
      {!generateMutation.isPending && !showPanel && (
        <div className="flex items-center gap-3">
          <Button
            onClick={() => handleAnalyse(false)}
            className="bg-sentinel-blue hover:bg-sentinel-blue/90"
            disabled={!hasLlmKey}
            title={!hasLlmKey ? "API key required" : undefined}
          >
            <Sparkles className="mr-1.5 h-4 w-4" />
            Analyse {ticker}
          </Button>
        </div>
      )}

      {/* Loading state */}
      {generateMutation.isPending && (
        <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-8">
          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              <div className="h-12 w-12 animate-pulse rounded-full bg-sentinel-blue/20" />
              <Sparkles className="absolute inset-0 m-auto h-6 w-6 animate-pulse text-sentinel-blue" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-zinc-200">
                Sentinel is analysing {ticker}...
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                This usually takes 10-15 seconds
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Error state */}
      {generateMutation.isError && !generateMutation.isPending && (
        <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
            <div>
              <p className="text-sm font-medium text-red-400">
                {rateLimitError || "Failed to generate analysis"}
              </p>
              {!rateLimitError && (
                <p className="mt-1 text-xs text-zinc-500">
                  {(generateMutation.error as { message?: string })?.message ||
                    "Something went wrong. Please try again."}
                </p>
              )}
              {!rateLimitError && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="mt-2 text-xs text-zinc-400 hover:text-zinc-200"
                  onClick={() => handleAnalyse(true)}
                >
                  <RefreshCw className="mr-1.5 h-3 w-3" />
                  Retry
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Analysis panel */}
      {showPanel && currentAnalysis && !generateMutation.isPending && (
        <div className="space-y-4">
          <div className="flex items-center justify-end gap-2">
            {latestAnalysis && (
              <span className="text-xs text-zinc-500">
                Last analysed{" "}
                {formatDistanceToNow(new Date(currentAnalysis.createdAt), {
                  addSuffix: true,
                })}
              </span>
            )}
            <Button
              variant="ghost"
              size="sm"
              className="text-xs text-zinc-400 hover:text-zinc-200"
              onClick={() => handleAnalyse(true)}
              disabled={generateMutation.isPending}
            >
              <RefreshCw className="mr-1.5 h-3 w-3" />
              Refresh
            </Button>
          </div>
          <AnalysisPanel analysis={currentAnalysis} />
        </div>
      )}

      {/* Past analyses */}
      {pastAnalyses.length > 0 && (
        <AnalysisHistory analyses={pastAnalyses} />
      )}
    </div>
  );
}
