"use client";

import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import {
  Newspaper,
  AlertCircle,
  RefreshCw,
  Loader2,
  Clock,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useWatchlist } from "@/hooks/use-watchlist";
import { useNewsFeed, useRefreshNews } from "@/hooks/use-news-feed";
import { NewsFilters } from "@/components/news/NewsFilters";
import { NewsList } from "@/components/news/NewsList";
import { NewsEmpty } from "@/components/news/NewsEmpty";

export default function NewsPage() {
  const [selectedTickers, setSelectedTickers] = useState<string[]>([]);
  const [minRelevance, setMinRelevance] = useState(1);

  const { data: watchlistData, isLoading: watchlistLoading } = useWatchlist();
  const watchlistTickers = (watchlistData ?? []).map(
    (w: { ticker: string }) => w.ticker
  );

  const {
    data,
    isLoading,
    isError,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useNewsFeed({
    tickers: selectedTickers.length > 0 ? selectedTickers : undefined,
    minRelevance,
  });

  const refreshMutation = useRefreshNews();

  const pages = data?.pages ?? [];
  const firstPage = pages[0];
  const totalArticles = pages.reduce(
    (sum, p) => sum + p.articles.length,
    0
  );
  const isEmptyWatchlist = firstPage?.reason === "empty_watchlist";
  const lastUpdated = firstPage?.lastUpdated;

  return (
    <div className="page-enter flex-1 space-y-6 p-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Newspaper className="h-5 w-5 text-sentinel-blue" />
            <h1 className="text-2xl font-bold text-zinc-100">News Feed</h1>
          </div>
          <p className="mt-1 text-sm text-zinc-500">
            AI-scored news for your watchlist stocks
          </p>
        </div>

        {/* Refresh button + last updated */}
        {!watchlistLoading && watchlistTickers.length > 0 && (
          <div className="flex flex-col items-end gap-1.5">
            <button
              onClick={() => refreshMutation.mutate()}
              disabled={refreshMutation.isPending}
              className="btn-press inline-flex items-center gap-2 rounded-md bg-sentinel-blue px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-sentinel-blue/90 disabled:opacity-60"
            >
              {refreshMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Updating news...
                </>
              ) : (
                <>
                  <RefreshCw className="h-4 w-4" />
                  Refresh &amp; Score
                </>
              )}
            </button>
            {lastUpdated && (
              <div className="flex items-center gap-1 text-[11px] text-zinc-500">
                <Clock className="h-3 w-3" />
                <span>
                  Last updated{" "}
                  {formatDistanceToNow(new Date(lastUpdated), {
                    addSuffix: true,
                  })}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Refresh error */}
      {refreshMutation.isError && (
        <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
            <p className="text-sm text-red-400">
              {refreshMutation.error?.message ||
                "Failed to refresh news. Please try again."}
            </p>
          </div>
        </div>
      )}

      {/* Filters */}
      {!watchlistLoading && watchlistTickers.length > 0 && (
        <NewsFilters
          availableTickers={watchlistTickers}
          selectedTickers={selectedTickers}
          onTickersChange={setSelectedTickers}
          minRelevance={minRelevance}
          onMinRelevanceChange={setMinRelevance}
        />
      )}

      {/* Loading state (initial page load only) */}
      {(isLoading || watchlistLoading) && (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="rounded-lg border border-zinc-800 bg-zinc-900 p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-5 w-10 rounded-full" />
                    <Skeleton className="h-4 w-14" />
                  </div>
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
                <Skeleton className="h-4 w-20 shrink-0" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Fetch error */}
      {isError && !isLoading && (
        <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
            <p className="text-sm text-red-400">
              Failed to load news. Please try again.
            </p>
          </div>
        </div>
      )}

      {/* Empty states */}
      {!isLoading && !isError && isEmptyWatchlist && (
        <NewsEmpty reason="empty_watchlist" />
      )}

      {!isLoading &&
        !isError &&
        !isEmptyWatchlist &&
        totalArticles === 0 && <NewsEmpty reason="no_results" />}

      {/* Article list */}
      {!isLoading && !isError && totalArticles > 0 && (
        <NewsList
          pages={pages}
          hasNextPage={!!hasNextPage}
          isFetchingNextPage={isFetchingNextPage}
          fetchNextPage={fetchNextPage}
        />
      )}
    </div>
  );
}
