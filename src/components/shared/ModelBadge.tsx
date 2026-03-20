"use client";

import { Sparkles } from "lucide-react";
import { useApiKeys } from "@/hooks/use-api-keys";

const LABELS: Record<string, string> = {
  anthropic: "Claude Sonnet",
  openai: "GPT-4o",
};

export function ModelBadge() {
  const { data } = useApiKeys();
  const provider = data?.llmProvider ?? "anthropic";
  const label = LABELS[provider] ?? provider;

  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-zinc-800 bg-zinc-900 px-2 py-0.5 text-[10px] font-medium text-zinc-500">
      <Sparkles className="h-2.5 w-2.5" />
      {label}
    </span>
  );
}
