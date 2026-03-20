"use client";

import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { ChevronDown, History } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ComparisonAnalysis } from "./ComparisonAnalysis";
import type { ComparisonData } from "@/hooks/use-comparison";

interface ComparisonHistoryProps {
  comparisons: ComparisonData[];
}

function HistoryItem({ comparison }: { comparison: ComparisonData }) {
  const [expanded, setExpanded] = useState(false);
  const timeAgo = formatDistanceToNow(new Date(comparison.createdAt), {
    addSuffix: true,
  });

  const preview =
    comparison.recommendation.split(/[.!?]\s/)[0] + ".";

  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center gap-3 p-4 text-left transition-colors hover:bg-zinc-800/50"
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            {comparison.tickers.map((ticker) => (
              <Badge
                key={ticker}
                variant="secondary"
                className="bg-zinc-800 font-mono text-[11px] font-semibold text-zinc-300"
              >
                {ticker}
              </Badge>
            ))}
            <span className="text-xs text-zinc-600">·</span>
            <span className="text-xs text-zinc-500">{timeAgo}</span>
          </div>
          <p className="mt-1.5 truncate text-sm text-zinc-400">{preview}</p>
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-zinc-500 transition-transform ${
            expanded ? "rotate-180" : ""
          }`}
        />
      </button>

      {expanded && (
        <div className="border-t border-zinc-800 p-4">
          <ComparisonAnalysis comparison={comparison} />
        </div>
      )}
    </div>
  );
}

export function ComparisonHistory({ comparisons }: ComparisonHistoryProps) {
  if (comparisons.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <History className="h-4 w-4 text-zinc-500" />
        <h3 className="text-sm font-medium text-zinc-400">
          Past Comparisons ({comparisons.length})
        </h3>
      </div>
      <div className="space-y-2">
        {comparisons.map((c) => (
          <HistoryItem key={c.id} comparison={c} />
        ))}
      </div>
    </div>
  );
}
