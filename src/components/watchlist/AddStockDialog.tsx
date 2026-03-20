"use client";

import { useState, useEffect, useCallback } from "react";
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "@/components/ui/command";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { useStockSearch } from "@/hooks/use-stock-search";
import { useAddToWatchlist } from "@/hooks/use-watchlist";

interface AddStockDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddStockDialog({ open, onOpenChange }: AddStockDialogProps) {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  const { data: results, isLoading } = useStockSearch(debouncedQuery);
  const addMutation = useAddToWatchlist();

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 300);
    return () => clearTimeout(timer);
  }, [query]);

  // Reset on close
  useEffect(() => {
    if (!open) {
      setQuery("");
      setDebouncedQuery("");
    }
  }, [open]);

  const handleSelect = useCallback(
    async (result: { ticker: string; name: string; type: string }) => {
      try {
        await addMutation.mutateAsync({
          ticker: result.ticker,
          name: result.name,
          assetType: result.type === "ETF" ? "ETF" : "STOCK",
        });
        onOpenChange(false);
      } catch {
        // Error is shown via mutation state
      }
    },
    [addMutation, onOpenChange]
  );

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput
        placeholder="Search stocks by name or ticker..."
        value={query}
        onValueChange={setQuery}
      />
      <CommandList>
        {isLoading && (
          <div className="flex items-center justify-center py-6">
            <Loader2 className="h-5 w-5 animate-spin text-zinc-500" />
          </div>
        )}

        {!isLoading && debouncedQuery && (!results || results.length === 0) && (
          <CommandEmpty>No stocks found for &ldquo;{debouncedQuery}&rdquo;</CommandEmpty>
        )}

        {!isLoading && !debouncedQuery && (
          <div className="py-6 text-center text-sm text-zinc-500">
            Type to search for stocks and ETFs
          </div>
        )}

        {addMutation.isError && (
          <div className="px-4 py-2 text-sm text-red-400">
            {addMutation.error.message}
          </div>
        )}

        {results && results.length > 0 && (
          <CommandGroup heading="Results">
            {results.map((result) => (
              <CommandItem
                key={result.ticker}
                value={`${result.ticker} ${result.name}`}
                onSelect={() => handleSelect(result)}
                className="flex items-center justify-between gap-4 px-4 py-3"
                disabled={addMutation.isPending}
              >
                <div className="flex items-center gap-3">
                  <span className="min-w-[60px] font-mono text-sm font-semibold text-zinc-100">
                    {result.ticker}
                  </span>
                  <span className="text-sm text-zinc-400">{result.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    variant="secondary"
                    className="bg-zinc-800 text-xs text-zinc-400"
                  >
                    {result.type}
                  </Badge>
                  <span className="text-xs text-zinc-600">
                    {result.exchange}
                  </span>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>
    </CommandDialog>
  );
}
