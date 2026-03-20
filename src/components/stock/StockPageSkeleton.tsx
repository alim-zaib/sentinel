"use client";

import { Skeleton } from "@/components/ui/skeleton";

export function StockHeaderSkeleton() {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <Skeleton className="h-9 w-24 bg-zinc-800" />
          <Skeleton className="h-5 w-24 rounded-full bg-zinc-800" />
        </div>
        <Skeleton className="h-4 w-48 bg-zinc-800" />
        <div className="flex items-baseline gap-3 pt-1">
          <Skeleton className="h-10 w-36 bg-zinc-800" />
          <Skeleton className="h-6 w-28 bg-zinc-800" />
        </div>
      </div>
      <div className="flex gap-2">
        <Skeleton className="h-9 w-36 bg-zinc-800" />
        <Skeleton className="h-9 w-28 bg-zinc-800" />
      </div>
    </div>
  );
}

export function ChartSkeleton() {
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-4">
      <div className="mb-4 flex items-center justify-between">
        <Skeleton className="h-4 w-24 bg-zinc-800" />
        <div className="flex gap-1">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-7 w-9 rounded bg-zinc-800" />
          ))}
        </div>
      </div>
      <Skeleton className="h-[400px] w-full rounded bg-zinc-800" />
    </div>
  );
}

export function FundamentalsSkeleton() {
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-4">
      <Skeleton className="mb-3 h-4 w-20 bg-zinc-800" />
      <div className="grid grid-cols-2 gap-2">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="space-y-1.5 rounded-lg bg-zinc-800/40 px-3 py-2.5">
            <Skeleton className="h-3 w-16 bg-zinc-700" />
            <Skeleton className="h-4 w-20 bg-zinc-700" />
          </div>
        ))}
      </div>
      <div className="mt-3 space-y-2 rounded-lg bg-zinc-800/40 px-3 py-2.5">
        <Skeleton className="h-3 w-20 bg-zinc-700" />
        <Skeleton className="h-4 w-full bg-zinc-700" />
      </div>
    </div>
  );
}

export function NewsSkeleton() {
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-4">
      <Skeleton className="mb-4 h-4 w-20 bg-zinc-800" />
      <div className="space-y-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="rounded-lg border border-zinc-800 p-4"
          >
            <Skeleton className="h-4 w-3/4 bg-zinc-800" />
            <Skeleton className="mt-2 h-3 w-full bg-zinc-800" />
            <div className="mt-2 flex gap-2">
              <Skeleton className="h-3 w-16 bg-zinc-800" />
              <Skeleton className="h-3 w-20 bg-zinc-800" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
