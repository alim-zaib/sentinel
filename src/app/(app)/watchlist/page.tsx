"use client";

import { useState } from "react";
import { Plus, List, LayoutGrid, AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useWatchlist } from "@/hooks/use-watchlist";
import { EmptyWatchlist } from "@/components/watchlist/EmptyWatchlist";
import { AddStockDialog } from "@/components/watchlist/AddStockDialog";
import { WatchlistTable } from "@/components/watchlist/WatchlistTable";
import { WatchlistCards } from "@/components/watchlist/WatchlistCard";

export default function WatchlistPage() {
  const { data: items, isLoading, isError } = useWatchlist();
  const [addOpen, setAddOpen] = useState(false);
  const [view, setView] = useState<"table" | "cards">("table");
  const [activeTag, setActiveTag] = useState<string | null>(null);

  const handleTagClick = (tag: string) => {
    setActiveTag((prev) => (prev === tag || tag === "" ? null : tag));
  };

  if (isLoading) {
    return (
      <div className="flex-1 space-y-6 p-6">
        <div className="flex items-center justify-between">
          <div>
            <Skeleton className="h-7 w-32" />
            <Skeleton className="mt-2 h-4 w-24" />
          </div>
          <Skeleton className="h-9 w-28" />
        </div>
        <div className="rounded-lg border border-zinc-800 bg-zinc-900">
          {/* Header row */}
          <div className="flex items-center gap-4 border-b border-zinc-800 px-4 py-3">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-16" />
          </div>
          {/* Shimmer rows */}
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center gap-4 border-b border-zinc-800 px-4 py-3 last:border-0"
            >
              <Skeleton className="h-5 w-14" />
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-5 w-16 tabular-nums" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-3 w-36" />
              <Skeleton className="h-4 w-16" />
              <div className="flex gap-1">
                <Skeleton className="h-5 w-12 rounded-full" />
                <Skeleton className="h-5 w-14 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex-1 space-y-6 p-6">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">Watchlist</h1>
        </div>
        <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
            <div>
              <p className="text-sm text-red-400">
                Failed to load watchlist. Please try again.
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
      </div>
    );
  }

  const isEmpty = !items || items.length === 0;

  return (
    <div className="page-enter flex-1 space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">Watchlist</h1>
          {!isEmpty && (
            <p className="mt-1 text-sm text-zinc-500">
              {items.length} {items.length === 1 ? "stock" : "stocks"} tracked
            </p>
          )}
        </div>
        {!isEmpty && (
          <div className="flex items-center gap-2">
            <div className="flex rounded-lg border border-zinc-800 bg-zinc-900 p-0.5">
              <Button
                variant="ghost"
                size="icon"
                className={`h-7 w-7 ${view === "table" ? "bg-zinc-800 text-zinc-200" : "text-zinc-500"}`}
                onClick={() => setView("table")}
              >
                <List className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className={`h-7 w-7 ${view === "cards" ? "bg-zinc-800 text-zinc-200" : "text-zinc-500"}`}
                onClick={() => setView("cards")}
              >
                <LayoutGrid className="h-4 w-4" />
              </Button>
            </div>
            <Button
              onClick={() => setAddOpen(true)}
              className="btn-press bg-sentinel-blue hover:bg-sentinel-blue/90"
            >
              <Plus className="mr-1.5 h-4 w-4" />
              Add Stock
            </Button>
          </div>
        )}
      </div>

      {isEmpty ? (
        <EmptyWatchlist onAdd={() => setAddOpen(true)} />
      ) : view === "table" ? (
        <WatchlistTable
          items={items}
          activeTag={activeTag}
          onTagClick={handleTagClick}
        />
      ) : (
        <WatchlistCards
          items={items}
          activeTag={activeTag}
          onTagClick={handleTagClick}
        />
      )}

      <AddStockDialog open={addOpen} onOpenChange={setAddOpen} />
    </div>
  );
}
