"use client";

import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { ModelBadge } from "./ModelBadge";

interface DisclaimerProps {
  variant?: "compact" | "full";
  className?: string;
}

const disclaimerText =
  "AI-generated analysis for educational purposes only. Not financial advice.";

export function Disclaimer({ variant = "compact", className }: DisclaimerProps) {
  if (variant === "compact") {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        <p className="text-xs text-zinc-500">{disclaimerText}</p>
        <ModelBadge />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-md border border-zinc-800 bg-zinc-900/50 px-4 py-3",
        className
      )}
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-sentinel-gold" />
      <div className="flex flex-1 items-start justify-between gap-2">
        <p className="text-xs leading-relaxed text-zinc-400">
          {disclaimerText} Always do your own research and consider consulting a
          qualified financial advisor before making investment decisions. Past
          performance does not guarantee future results.
        </p>
        <ModelBadge />
      </div>
    </div>
  );
}
