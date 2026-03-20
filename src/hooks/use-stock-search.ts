"use client";

import { useQuery } from "@tanstack/react-query";

export interface StockSearchResult {
  ticker: string;
  name: string;
  type: string;
  exchange: string;
}

async function searchStocks(query: string): Promise<StockSearchResult[]> {
  if (!query || query.length < 1) return [];
  const res = await fetch(`/api/stock/search?q=${encodeURIComponent(query)}`);
  if (!res.ok) return [];
  const data = await res.json();
  return data.results;
}

export function useStockSearch(query: string) {
  return useQuery({
    queryKey: ["stock-search", query],
    queryFn: () => searchStocks(query),
    enabled: query.length >= 1,
    staleTime: 60 * 1000,
  });
}
