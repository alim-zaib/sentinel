"use client";

import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { ChevronDown, History } from "lucide-react";
import { SentimentBadge } from "./SentimentBadge";
import { AnalysisPanel } from "./AnalysisPanel";
import type { Analysis } from "@/hooks/use-analysis";

interface AnalysisHistoryProps {
  analyses: Analysis[];
}

function HistoryItem({ analysis }: { analysis: Analysis }) {
  const [expanded, setExpanded] = useState(false);
  const timeAgo = formatDistanceToNow(new Date(analysis.createdAt), {
    addSuffix: true,
  });

  // First sentence of verdict as preview
  const preview =
    analysis.verdict.split(/[.!?]\s/)[0] + ".";

  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center gap-3 p-4 text-left transition-colors hover:bg-zinc-800/50"
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-500">{timeAgo}</span>
            <span className="text-zinc-700">·</span>
            <span className="text-xs tabular-nums text-zinc-500">
              @ ${analysis.priceAtAnalysis.toFixed(2)}
            </span>
            <SentimentBadge score={analysis.sentimentScore} />
          </div>
          <p className="mt-1 truncate text-sm text-zinc-400">{preview}</p>
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-zinc-500 transition-transform ${
            expanded ? "rotate-180" : ""
          }`}
        />
      </button>

      {expanded && (
        <div className="border-t border-zinc-800 p-4">
          <AnalysisPanel analysis={analysis} />
        </div>
      )}
    </div>
  );
}

export function AnalysisHistory({ analyses }: AnalysisHistoryProps) {
  if (analyses.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <History className="h-4 w-4 text-zinc-500" />
        <h3 className="text-sm font-medium text-zinc-400">
          Past Analyses ({analyses.length})
        </h3>
      </div>
      <div className="space-y-2">
        {analyses.map((analysis) => (
          <HistoryItem key={analysis.id} analysis={analysis} />
        ))}
      </div>
    </div>
  );
}
