"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Trash2,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { WatchlistItem } from "@/hooks/use-watchlist";
import {
  useUpdateWatchlistItem,
  useDeleteWatchlistItem,
} from "@/hooks/use-watchlist";
import { TagEditor } from "@/components/watchlist/TagEditor";

type SortKey =
  | "ticker"
  | "name"
  | "currentPrice"
  | "changePercent"
  | "addedAt";
type SortDir = "asc" | "desc";

interface WatchlistTableProps {
  items: WatchlistItem[];
  activeTag: string | null;
  onTagClick: (tag: string) => void;
}

function formatPrice(value: number | null): string {
  if (value === null) return "—";
  return `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatChange(value: number | null): string {
  if (value === null) return "—";
  const sign = value >= 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}`;
}

function formatPercent(value: number | null): string {
  if (value === null) return "—";
  const sign = value >= 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}%`;
}

function RangeBar({
  current,
  low,
  high,
}: {
  current: number | null;
  low: number | null;
  high: number | null;
}) {
  if (current === null || low === null || high === null || high === low) {
    return <span className="text-xs text-zinc-600">—</span>;
  }
  const pct = Math.min(100, Math.max(0, ((current - low) / (high - low)) * 100));
  return (
    <div className="flex items-center gap-2">
      <span className="w-12 text-right text-xs tabular-nums text-zinc-500">
        {formatPrice(low)}
      </span>
      <div className="relative h-1.5 flex-1 rounded-full bg-zinc-800">
        <div
          className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-zinc-950 bg-sentinel-blue"
          style={{ left: `${pct}%` }}
        />
        <div
          className="h-full rounded-full bg-zinc-700"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="w-12 text-xs tabular-nums text-zinc-500">
        {formatPrice(high)}
      </span>
    </div>
  );
}

function InlinePriceTarget({
  itemId,
  priceTarget,
}: {
  itemId: string;
  priceTarget: number | null;
}) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(priceTarget?.toString() ?? "");
  const updateMutation = useUpdateWatchlistItem();

  const save = useCallback(() => {
    const parsed = value === "" ? null : parseFloat(value);
    if (value !== "" && (isNaN(parsed!) || parsed! <= 0)) {
      setValue(priceTarget?.toString() ?? "");
      setEditing(false);
      return;
    }
    updateMutation.mutate({ id: itemId, priceTarget: parsed });
    setEditing(false);
  }, [value, itemId, priceTarget, updateMutation]);

  if (editing) {
    return (
      <Input
        autoFocus
        className="h-7 w-24 border-zinc-700 bg-zinc-800 px-2 text-xs tabular-nums"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") save();
          if (e.key === "Escape") {
            setValue(priceTarget?.toString() ?? "");
            setEditing(false);
          }
        }}
        onBlur={save}
        placeholder="Set target"
      />
    );
  }

  return (
    <button
      onClick={() => {
        setValue(priceTarget?.toString() ?? "");
        setEditing(true);
      }}
      className="rounded px-1.5 py-0.5 text-xs tabular-nums text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-200"
    >
      {priceTarget !== null ? formatPrice(priceTarget) : "Set target"}
    </button>
  );
}

function SortIcon({ active, dir }: { active: boolean; dir: SortDir }) {
  if (!active) return <ArrowUpDown className="ml-1 inline h-3 w-3 text-zinc-600" />;
  return dir === "asc" ? (
    <ArrowUp className="ml-1 inline h-3 w-3 text-zinc-300" />
  ) : (
    <ArrowDown className="ml-1 inline h-3 w-3 text-zinc-300" />
  );
}

export function WatchlistTable({
  items,
  activeTag,
  onTagClick,
}: WatchlistTableProps) {
  const router = useRouter();
  const [sortKey, setSortKey] = useState<SortKey>("ticker");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const deleteMutation = useDeleteWatchlistItem();

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const filtered = activeTag
    ? items.filter((item) => item.tags.includes(activeTag))
    : items;

  const sorted = [...filtered].sort((a, b) => {
    const mul = sortDir === "asc" ? 1 : -1;
    switch (sortKey) {
      case "ticker":
        return mul * a.ticker.localeCompare(b.ticker);
      case "name":
        return mul * a.name.localeCompare(b.name);
      case "currentPrice":
        return mul * ((a.currentPrice ?? 0) - (b.currentPrice ?? 0));
      case "changePercent":
        return mul * ((a.changePercent ?? 0) - (b.changePercent ?? 0));
      case "addedAt":
        return mul * (new Date(a.addedAt).getTime() - new Date(b.addedAt).getTime());
      default:
        return 0;
    }
  });

  const allTags = [...new Set(items.flatMap((i) => i.tags))].sort();

  return (
    <div className="space-y-3">
      {allTags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => onTagClick(tag)}
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors ${
                activeTag === tag
                  ? "bg-sentinel-blue text-white"
                  : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-300"
              }`}
            >
              {tag}
            </button>
          ))}
          {activeTag && (
            <button
              onClick={() => onTagClick("")}
              className="rounded-full px-2.5 py-0.5 text-xs font-medium text-zinc-500 hover:text-zinc-300"
            >
              Clear
            </button>
          )}
        </div>
      )}

      <div className="rounded-lg border border-zinc-800 bg-zinc-900">
        <Table>
          <TableHeader>
            <TableRow className="border-zinc-800 hover:bg-transparent">
              {(
                [
                  ["ticker", "Ticker"],
                  ["name", "Name"],
                  ["currentPrice", "Price"],
                  ["changePercent", "Change"],
                ] as [SortKey, string][]
              ).map(([key, label]) => (
                <TableHead key={key}>
                  <button
                    onClick={() => toggleSort(key)}
                    className="flex items-center text-xs font-medium text-zinc-400 hover:text-zinc-200"
                  >
                    {label}
                    <SortIcon active={sortKey === key} dir={sortDir} />
                  </button>
                </TableHead>
              ))}
              <TableHead className="text-xs font-medium text-zinc-400">
                52w Range
              </TableHead>
              <TableHead className="text-xs font-medium text-zinc-400">
                Target
              </TableHead>
              <TableHead className="text-xs font-medium text-zinc-400">
                Tags
              </TableHead>
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.map((item) => {
              const isPositive = (item.changePercent ?? 0) >= 0;
              return (
                <TableRow
                  key={item.id}
                  className="cursor-pointer border-zinc-800 hover:bg-zinc-800/50"
                  onClick={() => router.push(`/stock/${item.ticker}`)}
                >
                  <TableCell>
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
                  </TableCell>
                  <TableCell className="max-w-[200px] truncate text-sm text-zinc-400">
                    {item.name}
                  </TableCell>
                  <TableCell className="tabular-nums text-sm font-medium text-zinc-100">
                    {formatPrice(item.currentPrice)}
                  </TableCell>
                  <TableCell>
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
                      <span>{formatChange(item.change)}</span>
                      <span className="text-xs">
                        ({formatPercent(item.changePercent)})
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="min-w-[200px]" onClick={(e) => e.stopPropagation()}>
                    <RangeBar
                      current={item.currentPrice}
                      low={item.week52Low}
                      high={item.week52High}
                    />
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <InlinePriceTarget
                      itemId={item.id}
                      priceTarget={item.priceTarget}
                    />
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <TagEditor
                      itemId={item.id}
                      tags={item.tags}
                      allTags={allTags}
                    />
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-zinc-600 hover:text-red-400"
                      onClick={() => deleteMutation.mutate(item.id)}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
