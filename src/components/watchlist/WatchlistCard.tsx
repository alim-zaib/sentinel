"use client";

import { useRouter } from "next/navigation";
import { TrendingUp, TrendingDown, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { WatchlistItem } from "@/hooks/use-watchlist";
import { useDeleteWatchlistItem } from "@/hooks/use-watchlist";

interface WatchlistCardProps {
  items: WatchlistItem[];
  activeTag: string | null;
  onTagClick: (tag: string) => void;
}

function formatPrice(value: number | null): string {
  if (value === null) return "—";
  return `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatPercent(value: number | null): string {
  if (value === null) return "—";
  const sign = value >= 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}%`;
}

export function WatchlistCards({
  items,
  activeTag,
  onTagClick,
}: WatchlistCardProps) {
  const router = useRouter();
  const deleteMutation = useDeleteWatchlistItem();

  const filtered = activeTag
    ? items.filter((item) => item.tags.includes(activeTag))
    : items;

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {filtered.map((item) => {
        const isPositive = (item.changePercent ?? 0) >= 0;
        return (
          <div
            key={item.id}
            onClick={() => router.push(`/stock/${item.ticker}`)}
            className="card-hover cursor-pointer rounded-lg border border-zinc-800 bg-zinc-900 p-4 transition-colors hover:border-zinc-700"
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-semibold text-zinc-100">
                    {item.ticker}
                  </span>
                  {item.assetType === "ETF" && (
                    <Badge
                      variant="secondary"
                      className="bg-zinc-800 text-[10px] text-zinc-500"
                    >
                      ETF
                    </Badge>
                  )}
                </div>
                <p className="mt-0.5 truncate text-xs text-zinc-500">
                  {item.name}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-zinc-600 hover:text-red-400"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteMutation.mutate(item.id);
                }}
                disabled={deleteMutation.isPending}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>

            <div className="mt-3 flex items-baseline justify-between">
              <span className="text-lg font-semibold tabular-nums text-zinc-100">
                {formatPrice(item.currentPrice)}
              </span>
              <div
                className={`flex items-center gap-1 text-sm tabular-nums font-medium ${
                  isPositive ? "text-sentinel-green" : "text-sentinel-red"
                }`}
              >
                {isPositive ? (
                  <TrendingUp className="h-3.5 w-3.5" />
                ) : (
                  <TrendingDown className="h-3.5 w-3.5" />
                )}
                <span>{formatPercent(item.changePercent)}</span>
              </div>
            </div>

            {item.priceTarget !== null && (
              <div className="mt-2 flex items-center justify-between text-xs">
                <span className="text-zinc-500">Target</span>
                <span className="tabular-nums text-sentinel-gold">
                  {formatPrice(item.priceTarget)}
                </span>
              </div>
            )}

            {item.tags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1">
                {item.tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="secondary"
                    className="cursor-pointer bg-zinc-800 text-[10px] text-zinc-400 hover:bg-zinc-700"
                    onClick={(e) => {
                      e.stopPropagation();
                      onTagClick(tag);
                    }}
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
