"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface MetricsTableProps {
  metricsTable: Record<string, Record<string, string>>;
  tickers: string[];
}

// Metrics where lower is better
const LOWER_IS_BETTER = new Set(["P/E (TTM)", "Forward P/E", "Beta", "Debt/Equity"]);

function parseNumeric(val: string): number | null {
  const cleaned = val.replace(/[$,%TBMKx]/g, "").replace(/\s/g, "").trim();
  if (cleaned === "N/A" || cleaned === "—" || cleaned === "") return null;
  // Handle ranges like "$142.00 – $260.10"
  if (cleaned.includes("–") || cleaned.includes("-")) return null;
  const n = parseFloat(cleaned);
  return isNaN(n) ? null : n;
}

function getWinner(
  metric: string,
  values: Record<string, string>,
  tickers: string[]
): string | null {
  const parsed = tickers.map((t) => ({
    ticker: t,
    value: parseNumeric(values[t] ?? ""),
  }));

  const valid = parsed.filter((p) => p.value !== null);
  if (valid.length < 2) return null;

  const lowerBetter = LOWER_IS_BETTER.has(metric);

  valid.sort((a, b) =>
    lowerBetter
      ? (a.value as number) - (b.value as number)
      : (b.value as number) - (a.value as number)
  );

  return valid[0].ticker;
}

export function MetricsTable({ metricsTable, tickers }: MetricsTableProps) {
  const metrics = Object.keys(metricsTable);

  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900">
      <Table>
        <TableHeader>
          <TableRow className="border-zinc-800 hover:bg-transparent">
            <TableHead className="w-40 text-xs font-medium text-zinc-500">
              Metric
            </TableHead>
            {tickers.map((ticker) => (
              <TableHead
                key={ticker}
                className="text-center text-xs font-semibold text-zinc-200"
              >
                <span className="font-mono">{ticker}</span>
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {metrics.map((metric) => {
            const values = metricsTable[metric];
            const winner = getWinner(metric, values, tickers);

            return (
              <TableRow
                key={metric}
                className="border-zinc-800 hover:bg-zinc-800/30"
              >
                <TableCell className="text-xs font-medium text-zinc-400">
                  {metric}
                </TableCell>
                {tickers.map((ticker) => {
                  const val = values?.[ticker] ?? "N/A";
                  const isWinner = winner === ticker;

                  return (
                    <TableCell
                      key={ticker}
                      className={`text-center text-sm tabular-nums ${
                        isWinner
                          ? "font-semibold text-sentinel-green"
                          : "text-zinc-300"
                      }`}
                    >
                      {val}
                    </TableCell>
                  );
                })}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
