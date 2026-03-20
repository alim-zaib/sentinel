"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export type LlmProvider = "anthropic" | "openai";

export interface ApiKeyStatus {
  hasAnthropicKey: boolean;
  anthropicKeyHint: string | null;
  hasOpenaiKey: boolean;
  openaiKeyHint: string | null;
  llmProvider: LlmProvider;
}

export function useApiKeys() {
  return useQuery<ApiKeyStatus>({
    queryKey: ["api-keys"],
    queryFn: async () => {
      const res = await fetch("/api/user/api-keys");
      if (!res.ok) throw new Error("Failed to fetch API key status");
      return res.json();
    },
    staleTime: 60_000,
  });
}

export function useUpdateApiKey() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      anthropicApiKey?: string | null;
      openaiApiKey?: string | null;
      llmProvider?: LlmProvider;
    }) => {
      const res = await fetch("/api/user/api-keys", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const text = await res.text();
      let json: Record<string, unknown>;
      try {
        json = text ? JSON.parse(text) : {};
      } catch {
        throw new Error("Server returned an invalid response");
      }
      if (!res.ok) throw new Error((json.error as string) || "Failed to update");
      return json as unknown as ApiKeyStatus;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["api-keys"], data);
      toast.success("Settings updated");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Failed to update");
    },
  });
}
