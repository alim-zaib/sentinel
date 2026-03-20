"use client";

import Link from "next/link";
import { KeyRound } from "lucide-react";
import { useApiKeys } from "@/hooks/use-api-keys";

/**
 * Shows a banner prompting the user to set up their LLM API key.
 * Only checks the user's chosen LLM provider (Anthropic or OpenAI).
 */
export function ApiKeyBanner() {
  const { data, isLoading } = useApiKeys();

  if (isLoading || !data) return null;

  const hasLlmKey =
    data.llmProvider === "openai" ? data.hasOpenaiKey : data.hasAnthropicKey;

  if (hasLlmKey) return null;

  const providerName = data.llmProvider === "openai" ? "OpenAI" : "Anthropic";

  return (
    <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-4">
      <div className="flex items-start gap-3">
        <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
        <div>
          <p className="text-sm text-amber-300">
            Add your {providerName} API key in Settings to use AI features
          </p>
          <Link
            href="/settings"
            className="mt-1 inline-block text-xs font-medium text-amber-400 underline underline-offset-2 hover:text-amber-300"
          >
            Go to Settings
          </Link>
        </div>
      </div>
    </div>
  );
}
