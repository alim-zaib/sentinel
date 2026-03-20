"use client";

import { useState } from "react";
import { format } from "date-fns";
import { History, ChevronDown } from "lucide-react";
import { MarketOverview } from "./MarketOverview";
import { WatchlistHighlights } from "./WatchlistHighlights";
import { UpcomingEvents } from "./UpcomingEvents";
import type { BriefingData } from "@/hooks/use-briefing";

interface BriefingHistoryProps {
  briefings: BriefingData[];
}

function HistoryItem({ briefing }: { briefing: BriefingData }) {
  const [expanded, setExpanded] = useState(false);
  const dateLabel = format(new Date(briefing.date), "EEEE, MMMM d");

  const preview =
    briefing.marketSummary.split(/[.!?]\s/)[0] + ".";

  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center gap-3 p-4 text-left transition-colors hover:bg-zinc-800/50"
      >
        <div className="min-w-0 flex-1">
          <span className="text-sm font-medium text-zinc-200">
            {dateLabel}
          </span>
          <p className="mt-1 truncate text-sm text-zinc-400">{preview}</p>
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-zinc-500 transition-transform ${
            expanded ? "rotate-180" : ""
          }`}
        />
      </button>

      {expanded && (
        <div className="space-y-4 border-t border-zinc-800 p-4">
          <MarketOverview marketSummary={briefing.marketSummary} />
          <WatchlistHighlights highlights={briefing.watchlistHighlights} />
          <UpcomingEvents events={briefing.upcomingEvents} />
        </div>
      )}
    </div>
  );
}

export function BriefingHistory({ briefings }: BriefingHistoryProps) {
  if (briefings.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <History className="h-4 w-4 text-zinc-500" />
        <h3 className="text-sm font-medium text-zinc-400">
          Past Briefings ({briefings.length})
        </h3>
      </div>
      <div className="space-y-2">
        {briefings.map((b) => (
          <HistoryItem key={b.id} briefing={b} />
        ))}
      </div>
    </div>
  );
}
