"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { ThumbsUp, ThumbsDown, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Disclaimer } from "@/components/shared/Disclaimer";
import { useQuestionFeedback } from "@/hooks/use-questions";

interface AnswerDisplayProps {
  ticker: string;
  questionId?: string;
  answer: string;
  isStreaming: boolean;
  wasHelpful?: boolean | null;
}

export function AnswerDisplay({
  ticker,
  questionId,
  answer,
  isStreaming,
  wasHelpful,
}: AnswerDisplayProps) {
  const feedback = useQuestionFeedback(ticker);
  const [localFeedback, setLocalFeedback] = useState<boolean | null>(
    wasHelpful ?? null
  );

  const handleFeedback = (helpful: boolean) => {
    if (!questionId) return;
    setLocalFeedback(helpful);
    feedback.mutate({ questionId, wasHelpful: helpful });
  };

  return (
    <div className="space-y-3">
      <div className="prose prose-invert prose-sm max-w-none prose-headings:text-zinc-200 prose-p:text-zinc-300 prose-p:leading-relaxed prose-strong:text-zinc-100 prose-li:text-zinc-300">
        <ReactMarkdown>{answer}</ReactMarkdown>
        {isStreaming && (
          <span className="inline-block h-4 w-1.5 animate-pulse bg-sentinel-blue" />
        )}
      </div>

      {!isStreaming && answer && (
        <div className="flex items-center justify-between border-t border-zinc-800 pt-3">
          {questionId && localFeedback === null ? (
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-zinc-500">Was this helpful?</span>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-zinc-500 hover:text-sentinel-green"
                onClick={() => handleFeedback(true)}
              >
                <ThumbsUp className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-zinc-500 hover:text-sentinel-red"
                onClick={() => handleFeedback(false)}
              >
                <ThumbsDown className="h-3.5 w-3.5" />
              </Button>
            </div>
          ) : questionId && localFeedback !== null ? (
            <div className="flex items-center gap-1.5 text-xs text-zinc-500">
              <Check className="h-3 w-3 text-sentinel-green" />
              Thanks for the feedback
            </div>
          ) : (
            <div />
          )}
          <Disclaimer variant="compact" />
        </div>
      )}
    </div>
  );
}
