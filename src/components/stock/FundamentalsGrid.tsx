"use client";

import type { StockQuote } from "@/lib/services/market-data.types";

interface FundamentalsGridProps {
  quote: StockQuote;
}

type MetricDef = {
  label: string;
  value: string;
};

function formatLargeNumber(n: number | null): string {
  if (n === null) return "N/A";
  if (n >= 1e12) return `$${(n / 1e12).toFixed(2)}T`;
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
  return `$${n.toLocaleString("en-US")}`;
}

function formatVolume(n: number | null): string {
  if (n === null) return "N/A";
  if (n >= 1e9) return `${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
  return n.toLocaleString("en-US");
}

function formatRatio(n: number | null): string {
  if (n === null) return "N/A";
  return n.toFixed(2);
}

function formatPercent(n: number | null): string {
  if (n === null) return "N/A";
  return `${n.toFixed(2)}%`;
}

function formatPrice(n: number | null): string {
  if (n === null) return "N/A";
  return `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function RangeBar({
  current,
  low,
  high,
}: {
  current: number;
  low: number;
  high: number;
}) {
  if (high === low) return <span className="text-xs text-zinc-600">—</span>;
  const pct = Math.min(
    100,
    Math.max(0, ((current - low) / (high - low)) * 100)
  );
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-[11px] tabular-nums text-zinc-500">
        <span>{formatPrice(low)}</span>
        <span>{formatPrice(high)}</span>
      </div>
      <div className="relative h-1.5 rounded-full bg-zinc-800">
        <div
          className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-zinc-900 bg-sentinel-blue"
          style={{ left: `${pct}%` }}
        />
        <div
          className="h-full rounded-full bg-zinc-700"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function MetricCard({ label, value }: MetricDef) {
  const isNA = value === "N/A";
  return (
    <div className="space-y-1 rounded-lg bg-zinc-800/40 px-3 py-2.5">
      <p className="text-[11px] font-medium text-zinc-500">{label}</p>
      <p
        className={`text-sm font-semibold tabular-nums ${isNA ? "text-zinc-600" : "text-zinc-100"}`}
      >
        {value}
      </p>
    </div>
  );
}

export function FundamentalsGrid({ quote }: FundamentalsGridProps) {
  const metrics: MetricDef[] = [
    { label: "Market Cap", value: formatLargeNumber(quote.marketCap) },
    { label: "P/E Ratio (TTM)", value: formatRatio(quote.peRatio) },
    { label: "Forward P/E", value: formatRatio(quote.forwardPE) },
    { label: "EPS", value: quote.eps !== null ? `$${quote.eps.toFixed(2)}` : "N/A" },
    { label: "Dividend Yield", value: formatPercent(quote.dividendYield) },
    { label: "Beta", value: formatRatio(quote.beta) },
    { label: "Avg Volume", value: formatVolume(quote.avgVolume) },
    { label: "Profit Margin", value: formatPercent(quote.profitMargin) },
  ];

  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-4">
      <h2 className="mb-3 text-sm font-medium text-zinc-400">Key Metrics</h2>
      <div className="grid grid-cols-2 gap-2">
        {metrics.map((m) => (
          <MetricCard key={m.label} {...m} />
        ))}
      </div>

      <div className="mt-3 space-y-1 rounded-lg bg-zinc-800/40 px-3 py-2.5">
        <p className="text-[11px] font-medium text-zinc-500">52-Week Range</p>
        <RangeBar
          current={quote.price}
          low={quote.week52Low}
          high={quote.week52High}
        />
      </div>
    </div>
  );
}
