"use client";

import { X, Filter } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface NewsFiltersProps {
  availableTickers: string[];
  selectedTickers: string[];
  onTickersChange: (tickers: string[]) => void;
  minRelevance: number;
  onMinRelevanceChange: (min: number) => void;
}

export function NewsFilters({
  availableTickers,
  selectedTickers,
  onTickersChange,
  minRelevance,
  onMinRelevanceChange,
}: NewsFiltersProps) {
  const toggleTicker = (ticker: string) => {
    if (selectedTickers.includes(ticker)) {
      onTickersChange(selectedTickers.filter((t) => t !== ticker));
    } else {
      onTickersChange([...selectedTickers, ticker]);
    }
  };

  const clearTickers = () => onTickersChange([]);

  const hasActiveFilters = selectedTickers.length > 0 || minRelevance > 1;

  return (
    <div className="space-y-3 rounded-lg border border-zinc-800 bg-zinc-900 p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-zinc-500" />
          <span className="text-sm font-medium text-zinc-300">Filters</span>
        </div>
        {hasActiveFilters && (
          <button
            onClick={() => {
              clearTickers();
              onMinRelevanceChange(1);
            }}
            className="text-xs text-zinc-500 transition-colors hover:text-zinc-300"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Ticker filter */}
      <div>
        <span className="mb-1.5 block text-xs text-zinc-500">Stocks</span>
        <div className="flex flex-wrap gap-1.5">
          {availableTickers.map((ticker) => {
            const isSelected = selectedTickers.includes(ticker);
            return (
              <button
                key={ticker}
                onClick={() => toggleTicker(ticker)}
                className={`rounded-md px-2 py-1 font-mono text-[11px] font-semibold transition-colors ${
                  isSelected
                    ? "bg-sentinel-blue/20 text-sentinel-blue ring-1 ring-sentinel-blue/30"
                    : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-300"
                }`}
              >
                {ticker}
                {isSelected && <X className="ml-1 inline h-3 w-3" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Relevance filter */}
      <div>
        <span className="mb-1.5 block text-xs text-zinc-500">Relevance</span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onMinRelevanceChange(minRelevance === 1 ? 3 : 1)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              minRelevance >= 3
                ? "bg-sentinel-gold/20 text-sentinel-gold ring-1 ring-sentinel-gold/30"
                : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-300"
            }`}
          >
            Important only (3+)
          </button>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((level) => (
              <button
                key={level}
                onClick={() =>
                  onMinRelevanceChange(minRelevance === level ? 1 : level)
                }
                className={`flex h-7 w-7 items-center justify-center rounded text-xs font-bold transition-colors ${
                  minRelevance === level
                    ? "bg-sentinel-blue text-white"
                    : "bg-zinc-800 text-zinc-500 hover:bg-zinc-700 hover:text-zinc-300"
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Active filters summary */}
      {hasActiveFilters && (
        <div className="flex flex-wrap gap-1.5 border-t border-zinc-800 pt-3">
          {selectedTickers.map((t) => (
            <Badge
              key={t}
              variant="secondary"
              className="bg-sentinel-blue/10 font-mono text-[10px] font-semibold text-sentinel-blue"
            >
              {t}
              <button
                onClick={() => toggleTicker(t)}
                className="ml-1 hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
          {minRelevance > 1 && (
            <Badge
              variant="secondary"
              className="bg-sentinel-gold/10 text-[10px] font-semibold text-sentinel-gold"
            >
              {minRelevance}+ relevance
              <button
                onClick={() => onMinRelevanceChange(1)}
                className="ml-1 hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
        </div>
      )}
    </div>
  );
}
