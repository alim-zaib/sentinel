"use client";

import Link from "next/link";
import { BarChart3, Plus } from "lucide-react";

export function BriefingEmpty() {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 px-6 py-16">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-zinc-800">
        <BarChart3 className="h-7 w-7 text-zinc-500" />
      </div>
      <h3 className="mt-4 text-lg font-medium text-zinc-200">
        No briefing yet
      </h3>
      <p className="mt-2 max-w-sm text-center text-sm text-zinc-500">
        Add stocks to your watchlist to get a personalized daily briefing with
        market insights, highlights, and upcoming events.
      </p>
      <Link
        href="/watchlist"
        className="mt-6 inline-flex items-center gap-2 rounded-md bg-sentinel-blue px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-sentinel-blue/90"
      >
        <Plus className="h-4 w-4" />
        Go to Watchlist
      </Link>
    </div>
  );
}
