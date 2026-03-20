"use client";

import { CalendarDays } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { UpcomingEvent } from "@/hooks/use-briefing";

interface UpcomingEventsProps {
  events: UpcomingEvent[];
}

const importanceDot: Record<string, string> = {
  high: "bg-sentinel-red",
  medium: "bg-sentinel-gold",
  low: "bg-zinc-500",
};

export function UpcomingEvents({ events }: UpcomingEventsProps) {
  if (events.length === 0) return null;

  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-5">
      <div className="mb-4 flex items-center gap-2">
        <CalendarDays className="h-4 w-4 text-sentinel-gold" />
        <h2 className="text-sm font-semibold text-zinc-200">
          Upcoming Events
        </h2>
      </div>
      <div className="space-y-3">
        {events.map((event, i) => (
          <div
            key={i}
            className="flex items-start gap-3 rounded-md bg-zinc-800/30 p-3"
          >
            <div
              className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${importanceDot[event.importance] ?? importanceDot.medium}`}
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-zinc-400">
                  {event.date}
                </span>
                {event.tickers.map((t) => (
                  <Badge
                    key={t}
                    variant="secondary"
                    className="bg-zinc-700 font-mono text-[10px] font-semibold text-zinc-300"
                  >
                    {t}
                  </Badge>
                ))}
              </div>
              <p className="mt-1 text-sm text-zinc-300">{event.event}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
