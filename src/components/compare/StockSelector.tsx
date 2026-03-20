"use client";

import { useState, useEffect } from "react";
import { X, Plus, Search, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useWatchlist } from "@/hooks/use-watchlist";
import { useStockSearch } from "@/hooks/use-stock-search";

interface StockSelectorProps {
  selected: string[];
  onSelectionChange: (tickers: string[]) => void;
  onCompare: () => void;
  isComparing: boolean;
}

export function StockSelector({
  selected,
  onSelectionChange,
  onCompare,
  isComparing,
}: StockSelectorProps) {
  const { data: watchlist } = useWatchlist();
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const { data: searchResults, isLoading: searchLoading } =
    useStockSearch(debouncedQuery);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery), 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const addTicker = (ticker: string) => {
    if (selected.length >= 3 || selected.includes(ticker)) return;
    onSelectionChange([...selected, ticker]);
    setSearchQuery("");
    setDebouncedQuery("");
    setShowSearch(false);
  };

  const removeTicker = (ticker: string) => {
    onSelectionChange(selected.filter((t) => t !== ticker));
  };

  const watchlistTickers =
    watchlist
      ?.map((item) => item.ticker)
      .filter((t) => !selected.includes(t)) ?? [];

  return (
    <div className="space-y-4 rounded-lg border border-zinc-800 bg-zinc-900 p-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-zinc-200">
            Select Stocks to Compare
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            {selected.length} of 3 selected (minimum 2)
          </p>
        </div>
        <Button
          onClick={onCompare}
          disabled={selected.length < 2 || isComparing}
          className="bg-sentinel-blue hover:bg-sentinel-blue/90"
        >
          {isComparing ? (
            <>
              <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
              Comparing...
            </>
          ) : (
            "Compare"
          )}
        </Button>
      </div>

      {/* Selected stocks */}
      <div className="flex flex-wrap gap-2">
        {selected.map((ticker) => (
          <div
            key={ticker}
            className="flex items-center gap-1.5 rounded-lg border border-sentinel-blue/30 bg-sentinel-blue/10 px-3 py-1.5"
          >
            <span className="font-mono text-sm font-semibold text-zinc-100">
              {ticker}
            </span>
            <button
              onClick={() => removeTicker(ticker)}
              className="rounded-full p-0.5 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}

        {selected.length < 3 && (
          <button
            onClick={() => setShowSearch(true)}
            className="flex items-center gap-1.5 rounded-lg border border-dashed border-zinc-700 px-3 py-1.5 text-xs text-zinc-500 transition-colors hover:border-zinc-600 hover:text-zinc-400"
          >
            <Plus className="h-3 w-3" />
            Add stock
          </button>
        )}
      </div>

      {/* Quick picks from watchlist */}
      {watchlistTickers.length > 0 && selected.length < 3 && (
        <div>
          <p className="mb-2 text-[11px] font-medium text-zinc-500">
            From your watchlist
          </p>
          <div className="flex flex-wrap gap-1.5">
            {watchlistTickers.slice(0, 8).map((ticker) => (
              <button
                key={ticker}
                onClick={() => addTicker(ticker)}
                disabled={selected.length >= 3}
                className="rounded-full bg-zinc-800 px-2.5 py-1 font-mono text-xs font-medium text-zinc-300 transition-colors hover:bg-zinc-700 hover:text-zinc-100 disabled:opacity-40"
              >
                {ticker}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Search */}
      {showSearch && selected.length < 3 && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
              <Input
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by ticker or company..."
                className="h-8 border-zinc-700 bg-zinc-800 pl-8 text-xs"
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setShowSearch(false);
                    setSearchQuery("");
                  }
                }}
              />
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 text-xs text-zinc-500"
              onClick={() => {
                setShowSearch(false);
                setSearchQuery("");
              }}
            >
              Cancel
            </Button>
          </div>

          {searchLoading && (
            <div className="flex justify-center py-3">
              <Loader2 className="h-4 w-4 animate-spin text-zinc-500" />
            </div>
          )}

          {searchResults && searchResults.length > 0 && (
            <div className="max-h-48 space-y-1 overflow-y-auto rounded-lg border border-zinc-800 bg-zinc-950 p-1">
              {searchResults
                .filter((r) => !selected.includes(r.ticker))
                .map((result) => (
                  <button
                    key={result.ticker}
                    onClick={() => addTicker(result.ticker)}
                    className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left transition-colors hover:bg-zinc-800"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-semibold text-zinc-100">
                        {result.ticker}
                      </span>
                      <span className="truncate text-xs text-zinc-500">
                        {result.name}
                      </span>
                    </div>
                    <Badge
                      variant="secondary"
                      className="bg-zinc-800 text-[10px] text-zinc-500"
                    >
                      {result.type}
                    </Badge>
                  </button>
                ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
