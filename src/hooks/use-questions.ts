"use client";

import { useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export interface QuestionItem {
  id: string;
  question: string;
  answer: string;
  priceAtQuestion: number;
  wasHelpful: boolean | null;
  createdAt: string;
}

export function useQuestionHistory(ticker: string) {
  return useQuery({
    queryKey: ["questions", ticker],
    queryFn: async (): Promise<{ questions: QuestionItem[]; total: number }> => {
      const res = await fetch(
        `/api/analysis/${encodeURIComponent(ticker)}/questions`
      );
      if (!res.ok) return { questions: [], total: 0 };
      return res.json();
    },
    staleTime: 30_000,
  });
}

export function useAskQuestion(ticker: string) {
  const queryClient = useQueryClient();
  const [streamedAnswer, setStreamedAnswer] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ask = useCallback(
    async (question: string) => {
      setStreamedAnswer("");
      setIsStreaming(true);
      setError(null);

      try {
        const res = await fetch(
          `/api/analysis/${encodeURIComponent(ticker)}/ask`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ question }),
          }
        );

        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(
            err.message || err.error || "Failed to get answer"
          );
        }

        if (!res.body) {
          throw new Error("No response stream");
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let accumulated = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const text = decoder.decode(value, { stream: true });
          accumulated += text;
          setStreamedAnswer(accumulated);
        }

        setIsStreaming(false);

        // Invalidate question history to include the new Q&A
        queryClient.invalidateQueries({
          queryKey: ["questions", ticker],
        });
      } catch (err) {
        setIsStreaming(false);
        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      }
    },
    [ticker, queryClient]
  );

  const reset = useCallback(() => {
    setStreamedAnswer("");
    setError(null);
  }, []);

  return { ask, streamedAnswer, isStreaming, error, reset };
}

export function useQuestionFeedback(ticker: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      questionId,
      wasHelpful,
    }: {
      questionId: string;
      wasHelpful: boolean;
    }) => {
      const res = await fetch(
        `/api/analysis/${encodeURIComponent(ticker)}/questions/${questionId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ wasHelpful }),
        }
      );
      if (!res.ok) throw new Error("Failed to submit feedback");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["questions", ticker],
      });
      toast.success("Feedback submitted");
    },
  });
}
