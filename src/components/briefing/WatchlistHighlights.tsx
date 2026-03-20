"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { TrendingUp, TrendingDown, Minus, ChevronDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { WatchlistHighlight } from "@/hooks/use-briefing";

interface WatchlistHighlightsProps {
  highlights: WatchlistHighlight[];
}

const signalConfig = {
  bullish: {
    icon: TrendingUp,
    color: "text-sentinel-green",
    bg: "bg-sentinel-green/10",
    border: "border-sentinel-green/20",
    label: "Bullish",
  },
  bearish: {
    icon: TrendingDown,
    color: "text-sentinel-red",
    bg: "bg-sentinel-red/10",
    border: "border-sentinel-red/20",
    label: "Bearish",
  },
  neutral: {
    icon: Minus,
    color: "text-zinc-400",
    bg: "bg-zinc-800",
    border: "border-zinc-700",
    label: "Neutral",
  },
};

function HighlightCard({ highlight }: { highlight: WatchlistHighlight }) {
  const [expanded, setExpanded] = useState(false);
  const config = signalConfig[highlight.signal];
  const Icon = config.icon;

  return (
    <div
      className={`card-hover rounded-lg border ${config.border} ${config.bg} transition-colors`}
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center gap-3 p-4 text-left"
      >
        <Icon className={`h-4 w-4 shrink-0 ${config.color}`} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <Badge
              variant="secondary"
              className="bg-zinc-800 font-mono text-[11px] font-semibold text-zinc-200"
            >
              {highlight.ticker}
            </Badge>
            <span className={`text-[10px] font-medium uppercase ${config.color}`}>
              {config.label}
            </span>
          </div>
          <p className="mt-1 text-sm text-zinc-300">{highlight.headline}</p>
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-zinc-500 transition-transform ${
            expanded ? "rotate-180" : ""
          }`}
        />
      </button>

      {expanded && (
        <div className="border-t border-zinc-800/50 px-4 pb-4 pt-3">
          <div className="prose prose-invert prose-sm max-w-none prose-p:text-zinc-300 prose-p:leading-relaxed prose-strong:text-zinc-100">
            <ReactMarkdown>{highlight.detail}</ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  );
}

export function WatchlistHighlights({ highlights }: WatchlistHighlightsProps) {
  if (highlights.length === 0) return null;

  return (
    <div className="space-y-3">
      <h2 className="text-sm font-semibold text-zinc-200">
        Watchlist Highlights
      </h2>
      <div className="space-y-2">
        {highlights.map((h) => (
          <HighlightCard key={h.ticker} highlight={h} />
        ))}
      </div>
    </div>
  );
}
