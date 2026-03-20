"use client";

import ReactMarkdown from "react-markdown";
import { formatDistanceToNow } from "date-fns";
import { BarChart3, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Disclaimer } from "@/components/shared/Disclaimer";
import type { ComparisonData } from "@/hooks/use-comparison";
import { MetricsTable } from "./MetricsTable";

interface ComparisonAnalysisProps {
  comparison: ComparisonData;
}

function Prose({ children }: { children: string }) {
  return (
    <div className="prose prose-invert prose-sm max-w-none prose-headings:text-zinc-200 prose-p:text-zinc-300 prose-p:leading-relaxed prose-strong:text-zinc-100 prose-li:text-zinc-300">
      <ReactMarkdown>{children}</ReactMarkdown>
    </div>
  );
}

export function ComparisonAnalysis({ comparison }: ComparisonAnalysisProps) {
  const timeAgo = formatDistanceToNow(new Date(comparison.createdAt), {
    addSuffix: true,
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <BarChart3 className="h-5 w-5 text-sentinel-blue" />
          <div className="flex items-center gap-2">
            {comparison.tickers.map((ticker) => (
              <Badge
                key={ticker}
                variant="secondary"
                className="bg-zinc-800 font-mono text-xs font-semibold text-zinc-200"
              >
                {ticker}
              </Badge>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-zinc-500">
          <Clock className="h-3 w-3" />
          <span>{timeAgo}</span>
        </div>
      </div>

      {/* Metrics Table */}
      <MetricsTable
        metricsTable={
          comparison.metricsTable as Record<string, Record<string, string>>
        }
        tickers={comparison.tickers}
      />

      {/* Analysis */}
      <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-5">
        <h3 className="mb-3 text-sm font-semibold text-zinc-200">
          Detailed Analysis
        </h3>
        <Prose>{comparison.analysis}</Prose>
      </div>

      {/* Recommendation */}
      <div className="rounded-lg border border-sentinel-blue/30 bg-sentinel-blue/5 p-5">
        <Prose>{comparison.recommendation}</Prose>
      </div>

      <Disclaimer variant="full" />
    </div>
  );
}
