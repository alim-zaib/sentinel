"use client";

import { AlertCircle, Sparkles, RefreshCw } from "lucide-react";
import { useBriefing, useBriefingHistory } from "@/hooks/use-briefing";
import { ApiKeyBanner } from "@/components/shared/ApiKeyBanner";
import { BriefingHeader } from "./BriefingHeader";
import { MarketOverview } from "./MarketOverview";
import { WatchlistHighlights } from "./WatchlistHighlights";
import { UpcomingEvents } from "./UpcomingEvents";
import { BriefingEmpty } from "./BriefingEmpty";
import { BriefingHistory } from "./BriefingHistory";
import { Disclaimer } from "@/components/shared/Disclaimer";

interface DashboardClientProps {
  greeting: string;
  name: string;
}

export function DashboardClient({ greeting, name }: DashboardClientProps) {
  const { data, isLoading, isError, error } = useBriefing();
  const { data: historyData } = useBriefingHistory();

  const briefing = data?.briefing ?? null;
  const reason = data?.reason;
  const pastBriefings = historyData?.briefings ?? [];
  // Filter out today's briefing from history
  const olderBriefings = pastBriefings.filter(
    (b) => b.id !== briefing?.id
  );

  const today = new Date().toISOString();

  if (isLoading) {
    return (
      <div className="page-enter flex-1 space-y-6 p-6">
        <BriefingHeader greeting={greeting} name={name} date={today} />
        <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-8">
          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              <div className="h-12 w-12 animate-pulse rounded-full bg-sentinel-blue/20" />
              <Sparkles className="absolute inset-0 m-auto h-6 w-6 animate-pulse text-sentinel-blue" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-zinc-200">
                Preparing your daily briefing...
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                Fetching market data and generating insights (15-30 seconds)
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    const isApiKeyError =
      (error as { message?: string })?.message?.includes("API key") ?? false;

    return (
      <div className="page-enter flex-1 space-y-6 p-6">
        <BriefingHeader greeting={greeting} name={name} date={today} />
        {isApiKeyError ? (
          <ApiKeyBanner />
        ) : (
          <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              <div>
                <p className="text-sm text-red-400">
                  {(error as { message?: string })?.message ||
                    "Failed to generate briefing. Please try again."}
                </p>
                <button
                  onClick={() => window.location.reload()}
                  className="mt-2 inline-flex items-center gap-1.5 text-xs text-red-400 underline underline-offset-2 hover:text-red-300"
                >
                  <RefreshCw className="h-3 w-3" />
                  Retry
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Empty watchlist
  if (!briefing && reason === "empty_watchlist") {
    return (
      <div className="page-enter flex-1 space-y-6 p-6">
        <BriefingHeader greeting={greeting} name={name} date={today} />
        <BriefingEmpty />
      </div>
    );
  }

  // Briefing loaded
  if (briefing) {
    return (
      <div className="page-enter flex-1 space-y-6 p-6">
        <BriefingHeader
          greeting={greeting}
          name={name}
          date={briefing.date}
        />

        <MarketOverview marketSummary={briefing.marketSummary} />

        <WatchlistHighlights highlights={briefing.watchlistHighlights} />

        <UpcomingEvents events={briefing.upcomingEvents} />

        <Disclaimer variant="full" />

        <BriefingHistory briefings={olderBriefings} />
      </div>
    );
  }

  return null;
}
