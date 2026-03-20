"use client";

import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { ChevronDown, MessageCircle, ThumbsUp, ThumbsDown } from "lucide-react";
import { AnswerDisplay } from "./AnswerDisplay";
import type { QuestionItem } from "@/hooks/use-questions";

interface QuestionHistoryProps {
  ticker: string;
  questions: QuestionItem[];
}

function QuestionHistoryItem({
  ticker,
  item,
}: {
  ticker: string;
  item: QuestionItem;
}) {
  const [expanded, setExpanded] = useState(false);
  const timeAgo = formatDistanceToNow(new Date(item.createdAt), {
    addSuffix: true,
  });

  const preview =
    item.answer.length > 100
      ? item.answer.slice(0, 100).trim() + "..."
      : item.answer;

  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-start gap-3 p-4 text-left transition-colors hover:bg-zinc-800/50"
      >
        <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-sentinel-blue" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-zinc-200">{item.question}</p>
          {!expanded && (
            <p className="mt-1 truncate text-xs text-zinc-500">{preview}</p>
          )}
          <div className="mt-1.5 flex items-center gap-2 text-[11px] text-zinc-600">
            <span>{timeAgo}</span>
            <span>·</span>
            <span className="tabular-nums">@ ${item.priceAtQuestion.toFixed(2)}</span>
            {item.wasHelpful !== null && (
              <>
                <span>·</span>
                {item.wasHelpful ? (
                  <ThumbsUp className="h-3 w-3 text-sentinel-green" />
                ) : (
                  <ThumbsDown className="h-3 w-3 text-sentinel-red" />
                )}
              </>
            )}
          </div>
        </div>
        <ChevronDown
          className={`mt-1 h-4 w-4 shrink-0 text-zinc-500 transition-transform ${
            expanded ? "rotate-180" : ""
          }`}
        />
      </button>

      {expanded && (
        <div className="border-t border-zinc-800 p-4">
          <AnswerDisplay
            ticker={ticker}
            questionId={item.id}
            answer={item.answer}
            isStreaming={false}
            wasHelpful={item.wasHelpful}
          />
        </div>
      )}
    </div>
  );
}

export function QuestionHistory({ ticker, questions }: QuestionHistoryProps) {
  if (questions.length === 0) return null;

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium text-zinc-400">
        Past Questions ({questions.length})
      </h3>
      <div className="space-y-2">
        {questions.map((q) => (
          <QuestionHistoryItem key={q.id} ticker={ticker} item={q} />
        ))}
      </div>
    </div>
  );
}
