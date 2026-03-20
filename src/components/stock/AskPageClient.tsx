"use client";

import Link from "next/link";
import { ArrowLeft, TrendingUp, TrendingDown, Loader2 } from "lucide-react";
import { useStock } from "@/hooks/use-stock";
import { AskSection } from "./AskSection";

interface AskPageClientProps {
  ticker: string;
}

function formatPrice(value: number): string {
  return `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatPercent(value: number): string {
  const sign = value >= 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}%`;
}

function fmtLarge(n: number): string {
  if (n >= 1e12) return `$${(n / 1e12).toFixed(2)}T`;
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
  return `$${n.toLocaleString("en-US")}`;
}

export function AskPageClient({ ticker }: AskPageClientProps) {
  const { data, isLoading } = useStock(ticker, "1Y");

  return (
    <div className="flex-1 space-y-6 p-6">
      {/* Back link */}
      <Link
        href={`/stock/${ticker}`}
        className="inline-flex items-center gap-1.5 text-sm text-zinc-500 transition-colors hover:text-zinc-300"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to {ticker}
      </Link>

      {/* Stock context card */}
      {isLoading || !data ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-5 w-5 animate-spin text-zinc-500" />
        </div>
      ) : (
        <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-baseline gap-3">
              <span className="text-xl font-bold text-zinc-100">
                {ticker}
              </span>
              <span className="text-sm text-zinc-500">
                {data.profile.name}
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-lg font-semibold tabular-nums text-zinc-100">
                {formatPrice(data.quote.price)}
              </span>
              <span
                className={`flex items-center gap-1 text-sm tabular-nums font-medium ${
                  data.quote.change >= 0
                    ? "text-sentinel-green"
                    : "text-sentinel-red"
                }`}
              >
                {data.quote.change >= 0 ? (
                  <TrendingUp className="h-3.5 w-3.5" />
                ) : (
                  <TrendingDown className="h-3.5 w-3.5" />
                )}
                {formatPercent(data.quote.changePercent)}
              </span>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-4 text-xs text-zinc-500">
            <span>
              Market Cap:{" "}
              <span className="tabular-nums text-zinc-400">
                {fmtLarge(data.quote.marketCap)}
              </span>
            </span>
            <span>
              P/E:{" "}
              <span className="tabular-nums text-zinc-400">
                {data.quote.peRatio?.toFixed(2) ?? "N/A"}
              </span>
            </span>
            <span>
              52w Range:{" "}
              <span className="tabular-nums text-zinc-400">
                {formatPrice(data.quote.week52Low)} –{" "}
                {formatPrice(data.quote.week52High)}
              </span>
            </span>
          </div>
        </div>
      )}

      {/* Full Q&A interface */}
      <AskSection ticker={ticker} />
    </div>
  );
}
