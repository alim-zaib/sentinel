"use client";

import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyWatchlistProps {
  onAdd: () => void;
}

export function EmptyWatchlist({ onAdd }: EmptyWatchlistProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 px-6 py-16">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-zinc-800">
        <Eye className="h-7 w-7 text-zinc-500" />
      </div>
      <h3 className="mt-4 text-lg font-medium text-zinc-200">
        Start building your watchlist
      </h3>
      <p className="mt-2 max-w-sm text-center text-sm text-zinc-500">
        Search for stocks and ETFs to track. Get live prices, AI analysis,
        and daily briefings tailored to your investments.
      </p>
      <Button
        onClick={onAdd}
        className="mt-6 bg-sentinel-blue hover:bg-sentinel-blue/90"
      >
        Add your first stock
      </Button>
    </div>
  );
}
