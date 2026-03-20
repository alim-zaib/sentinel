"use client";

import { useCallback } from "react";
import { TrendingUp, TrendingDown, Plus, Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getMarketStatus } from "@/lib/utils/market-hours";
import { useWatchlist, useAddToWatchlist } from "@/hooks/use-watchlist";
import type { StockQuote, CompanyProfile } from "@/lib/services/market-data.types";

interface StockHeaderProps {
  quote: StockQuote;
  profile: CompanyProfile;
}

function formatPrice(value: number): string {
  return `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatChange(value: number): string {
  const sign = value >= 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}`;
}

function formatPercent(value: number): string {
  const sign = value >= 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}%`;
}

const statusConfig = {
  open: { label: "Market Open", className: "bg-sentinel-green/15 text-sentinel-green border-sentinel-green/30" },
  "pre-market": { label: "Pre-Market", className: "bg-sentinel-gold/15 text-sentinel-gold border-sentinel-gold/30" },
  "after-hours": { label: "After Hours", className: "bg-sentinel-gold/15 text-sentinel-gold border-sentinel-gold/30" },
  closed: { label: "Market Closed", className: "bg-zinc-800 text-zinc-400 border-zinc-700" },
} as const;

export function StockHeader({ quote, profile }: StockHeaderProps) {
  const { data: watchlist } = useWatchlist();
  const addMutation = useAddToWatchlist();

  const isOnWatchlist = watchlist?.some((item) => item.ticker === quote.ticker);
  const isPositive = quote.change >= 0;
  const status = getMarketStatus();
  const statusInfo = statusConfig[status];

  const handleAddToWatchlist = useCallback(async () => {
    if (isOnWatchlist) return;
    try {
      await addMutation.mutateAsync({
        ticker: quote.ticker,
        name: profile.name,
        assetType: "STOCK",
      });
    } catch {
      // handled by mutation state
    }
  }, [isOnWatchlist, addMutation, quote.ticker, profile.name]);

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="space-y-1">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-50">
            {quote.ticker}
          </h1>
          <Badge
            variant="outline"
            className={`text-[11px] font-medium ${statusInfo.className}`}
          >
            {statusInfo.label}
          </Badge>
        </div>
        <p className="text-sm text-zinc-500">
          {profile.name} · {profile.sector} · {profile.exchange}
        </p>

        <div className="flex items-baseline gap-3 pt-1">
          <span className="text-4xl font-semibold tabular-nums text-zinc-50">
            {formatPrice(quote.price)}
          </span>
          <div
            className={`flex items-center gap-1.5 text-lg font-medium tabular-nums ${
              isPositive ? "text-sentinel-green" : "text-sentinel-red"
            }`}
          >
            {isPositive ? (
              <TrendingUp className="h-5 w-5" />
            ) : (
              <TrendingDown className="h-5 w-5" />
            )}
            <span>{formatChange(quote.change)}</span>
            <span className="text-base">({formatPercent(quote.changePercent)})</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant={isOnWatchlist ? "outline" : "default"}
          className={
            isOnWatchlist
              ? "border-sentinel-green/30 text-sentinel-green hover:bg-sentinel-green/10"
              : "bg-sentinel-blue hover:bg-sentinel-blue/90"
          }
          onClick={handleAddToWatchlist}
          disabled={isOnWatchlist || addMutation.isPending}
        >
          {isOnWatchlist ? (
            <>
              <Check className="mr-1.5 h-4 w-4" />
              On Watchlist
            </>
          ) : (
            <>
              <Plus className="mr-1.5 h-4 w-4" />
              Add to Watchlist
            </>
          )}
        </Button>
{/* Analyse button moved to AnalyseSection below chart */}
      </div>
    </div>
  );
}
