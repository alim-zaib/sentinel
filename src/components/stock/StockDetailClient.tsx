"use client";

import { useState } from "react";
import { AlertCircle } from "lucide-react";
import { useStock } from "@/hooks/use-stock";
import { StockHeader } from "./StockHeader";
import { PriceChart } from "./PriceChart";
import { FundamentalsGrid } from "./FundamentalsGrid";
import { NewsSection } from "./NewsSection";
import { AnalyseSection } from "@/components/analysis/AnalyseButton";
import { AskSection } from "./AskSection";
import {
  StockHeaderSkeleton,
  ChartSkeleton,
  FundamentalsSkeleton,
  NewsSkeleton,
} from "./StockPageSkeleton";
import type { TimeRange } from "@/lib/services/market-data.types";

interface StockDetailClientProps {
  ticker: string;
}

export function StockDetailClient({ ticker }: StockDetailClientProps) {
  const [range, setRange] = useState<TimeRange>("1Y");
  const { data, isLoading, isError, error } = useStock(ticker, range);

  if (isError) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6">
        <AlertCircle className="h-10 w-10 text-red-400" />
        <h2 className="text-lg font-semibold text-zinc-200">
          Failed to load {ticker}
        </h2>
        <p className="max-w-md text-center text-sm text-zinc-500">
          {error instanceof Error
            ? error.message
            : "Something went wrong. Please check the ticker and try again."}
        </p>
      </div>
    );
  }

  return (
    <div className="page-enter flex-1 space-y-6 p-6">
      {/* Header */}
      {isLoading || !data ? (
        <StockHeaderSkeleton />
      ) : (
        <StockHeader quote={data.quote} profile={data.profile} />
      )}

      {/* Chart + Fundamentals grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {isLoading || !data ? (
            <ChartSkeleton />
          ) : (
            <PriceChart
              history={data.history}
              activeRange={range}
              onRangeChange={setRange}
              isLoading={isLoading}
            />
          )}
        </div>
        <div>
          {isLoading || !data ? (
            <FundamentalsSkeleton />
          ) : (
            <FundamentalsGrid quote={data.quote} />
          )}
        </div>
      </div>

      {/* AI Analysis */}
      {!isLoading && data && <AnalyseSection ticker={ticker} />}

      {/* Ask Anything */}
      {!isLoading && data && <AskSection ticker={ticker} />}

      {/* News */}
      {isLoading ? <NewsSkeleton /> : <NewsSection ticker={ticker} />}
    </div>
  );
}
