"use client";

import ReactMarkdown from "react-markdown";
import { Globe } from "lucide-react";

interface MarketOverviewProps {
  marketSummary: string;
}

export function MarketOverview({ marketSummary }: MarketOverviewProps) {
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-5">
      <div className="mb-3 flex items-center gap-2">
        <Globe className="h-4 w-4 text-sentinel-blue" />
        <h2 className="text-sm font-semibold text-zinc-200">Market Overview</h2>
      </div>
      <div className="prose prose-invert prose-sm max-w-none prose-headings:text-zinc-200 prose-p:text-zinc-300 prose-p:leading-relaxed prose-strong:text-zinc-100 prose-li:text-zinc-300">
        <ReactMarkdown>{marketSummary}</ReactMarkdown>
      </div>
    </div>
  );
}
