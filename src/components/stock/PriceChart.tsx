"use client";

import { useEffect, useRef, useCallback } from "react";
import {
  createChart,
  ColorType,
  CrosshairMode,
  AreaSeries,
  HistogramSeries,
} from "lightweight-charts";
import type { IChartApi, ISeriesApi, Time } from "lightweight-charts";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import type { PricePoint, TimeRange } from "@/lib/services/market-data.types";

interface PriceChartProps {
  history: PricePoint[];
  activeRange: TimeRange;
  onRangeChange: (range: TimeRange) => void;
  isLoading?: boolean;
}

const RANGES: TimeRange[] = ["1W", "1M", "3M", "6M", "1Y", "5Y"];

export function PriceChart({
  history,
  activeRange,
  onRangeChange,
  isLoading,
}: PriceChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const areaSeriesRef = useRef<ISeriesApi<"Area"> | null>(null);
  const volumeSeriesRef = useRef<ISeriesApi<"Histogram"> | null>(null);

  const initChart = useCallback(() => {
    if (!containerRef.current) return;

    // Clean up existing chart
    if (chartRef.current) {
      chartRef.current.remove();
      chartRef.current = null;
    }

    const chart = createChart(containerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        textColor: "#71717a",
        fontFamily:
          "var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif",
      },
      grid: {
        vertLines: { color: "#27272a" },
        horzLines: { color: "#27272a" },
      },
      crosshair: {
        mode: CrosshairMode.Magnet,
        vertLine: {
          color: "#3b82f6",
          width: 1,
          style: 2,
          labelBackgroundColor: "#3b82f6",
        },
        horzLine: {
          color: "#3b82f6",
          width: 1,
          style: 2,
          labelBackgroundColor: "#3b82f6",
        },
      },
      rightPriceScale: {
        borderColor: "#27272a",
        scaleMargins: { top: 0.1, bottom: 0.25 },
      },
      timeScale: {
        borderColor: "#27272a",
        timeVisible: false,
      },
      handleScroll: { vertTouchDrag: false },
      width: containerRef.current.clientWidth,
      height: 400,
    });

    const areaSeries = chart.addSeries(AreaSeries, {
      lineColor: "#3b82f6",
      topColor: "rgba(59, 130, 246, 0.15)",
      bottomColor: "rgba(59, 130, 246, 0.01)",
      lineWidth: 2,
      priceFormat: {
        type: "price",
        precision: 2,
        minMove: 0.01,
      },
    });

    const volumeSeries = chart.addSeries(HistogramSeries, {
      priceFormat: { type: "volume" },
      priceScaleId: "volume",
    });

    chart.priceScale("volume").applyOptions({
      scaleMargins: { top: 0.85, bottom: 0 },
    });

    chartRef.current = chart;
    areaSeriesRef.current = areaSeries;
    volumeSeriesRef.current = volumeSeries;

    // Handle resize
    const handleResize = () => {
      if (containerRef.current && chartRef.current) {
        chartRef.current.applyOptions({
          width: containerRef.current.clientWidth,
        });
      }
    };
    const observer = new ResizeObserver(handleResize);
    observer.observe(containerRef.current);

    return () => {
      observer.disconnect();
      chart.remove();
      chartRef.current = null;
    };
  }, []);

  // Initialize chart once
  useEffect(() => {
    const cleanup = initChart();
    return () => cleanup?.();
  }, [initChart]);

  // Update data when history changes
  useEffect(() => {
    if (!areaSeriesRef.current || !volumeSeriesRef.current || !history.length)
      return;

    // Deduplicate by date (yahoo-finance2 can return duplicates)
    const seen = new Set<string>();
    const deduped = history.filter((p) => {
      if (seen.has(p.date)) return false;
      seen.add(p.date);
      return true;
    });

    const priceData = deduped.map((p) => ({
      time: p.date as Time,
      value: p.close,
    }));

    const volumeData = deduped.map((p) => ({
      time: p.date as Time,
      value: p.volume,
      color: p.close >= p.open ? "rgba(34,197,94,0.2)" : "rgba(239,68,68,0.2)",
    }));

    areaSeriesRef.current.setData(priceData);
    volumeSeriesRef.current.setData(volumeData);
    chartRef.current?.timeScale().fitContent();
  }, [history]);

  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-4">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-medium text-zinc-400">Price History</h2>
        <div className="flex gap-1 rounded-lg border border-zinc-800 bg-zinc-950 p-0.5">
          {RANGES.map((range) => (
            <Button
              key={range}
              variant="ghost"
              size="sm"
              className={`h-7 px-2.5 text-xs ${
                activeRange === range
                  ? "bg-zinc-800 text-zinc-100"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
              onClick={() => onRangeChange(range)}
              disabled={isLoading}
            >
              {range}
            </Button>
          ))}
        </div>
      </div>

      <div className="relative">
        {isLoading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-zinc-900/60">
            <Loader2 className="h-6 w-6 animate-spin text-zinc-500" />
          </div>
        )}
        <div ref={containerRef} />
      </div>
    </div>
  );
}
