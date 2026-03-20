"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { Send, MessageSquare, Loader2, AlertCircle, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAskQuestion, useQuestionHistory } from "@/hooks/use-questions";
import { useStockNews } from "@/hooks/use-stock";
import { useApiKeys } from "@/hooks/use-api-keys";
import { AnswerDisplay } from "./AnswerDisplay";
import { QuestionHistory } from "./QuestionHistory";

interface AskSectionProps {
  ticker: string;
}

const SUGGESTED_QUESTIONS = [
  "Is now a good time to buy?",
  "What's the biggest risk for this stock?",
  "Explain the P/E ratio in context",
  "How does this compare to its competitors?",
  "What would a value investor think?",
];

export function AskSection({ ticker }: AskSectionProps) {
  const [question, setQuestion] = useState("");
  const [askedQuestion, setAskedQuestion] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { ask, streamedAnswer, isStreaming, error, reset } =
    useAskQuestion(ticker);
  const { data: historyData } = useQuestionHistory(ticker);
  const { data: newsData } = useStockNews(ticker, 1, 0);
  const { data: apiKeys } = useApiKeys();
  const hasLlmKey = apiKeys
    ? apiKeys.llmProvider === "openai"
      ? apiKeys.hasOpenaiKey
      : apiKeys.hasAnthropicKey
    : false;

  // Build suggestions with dynamic last one from news
  const latestHeadline = newsData?.articles?.[0]?.headline;
  const suggestions = [
    ...SUGGESTED_QUESTIONS,
    ...(latestHeadline
      ? [`Should I worry about "${latestHeadline.length > 60 ? latestHeadline.slice(0, 57) + "..." : latestHeadline}"?`]
      : []),
  ];

  const handleSubmit = () => {
    const q = question.trim();
    if (!q || q.length < 5 || isStreaming) return;
    setAskedQuestion(q);
    setQuestion("");
    reset();
    ask(q);
  };

  const handleSuggestion = (suggestion: string) => {
    setAskedQuestion(suggestion);
    setQuestion("");
    reset();
    ask(suggestion);
  };

  const charCount = question.length;
  const isOverLimit = charCount > 500;
  const canSubmit = charCount >= 5 && !isOverLimit && !isStreaming && hasLlmKey;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-sentinel-blue" />
          <h2 className="text-sm font-semibold text-zinc-200">
            Ask Anything about {ticker}
          </h2>
        </div>
        <Link
          href={`/stock/${ticker}/ask`}
          className="flex items-center gap-1 text-xs text-zinc-500 transition-colors hover:text-zinc-300"
        >
          Full page
          <ArrowUpRight className="h-3 w-3" />
        </Link>
      </div>

      {/* Input area */}
      <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-3">
        <div className="flex gap-2">
          <textarea
            ref={textareaRef}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit();
              }
            }}
            placeholder={
              hasLlmKey
                ? `Ask a question about ${ticker}...`
                : "Add your Anthropic API key in Settings to use this feature"
            }
            rows={2}
            className="flex-1 resize-none bg-transparent text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none"
            disabled={isStreaming || !hasLlmKey}
          />
          <Button
            onClick={handleSubmit}
            disabled={!canSubmit}
            size="icon"
            className="h-9 w-9 shrink-0 bg-sentinel-blue hover:bg-sentinel-blue/90 disabled:opacity-40"
          >
            {isStreaming ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
        <div className="mt-1.5 flex items-center justify-between">
          <span
            className={`text-[11px] tabular-nums ${
              isOverLimit ? "text-sentinel-red" : "text-zinc-600"
            }`}
          >
            {charCount}/500
          </span>
          {charCount > 0 && charCount < 5 && (
            <span className="text-[11px] text-zinc-600">
              Minimum 5 characters
            </span>
          )}
        </div>
      </div>

      {/* Suggested questions */}
      {!streamedAnswer && !isStreaming && !askedQuestion && (
        <div className="flex flex-wrap gap-1.5">
          {suggestions.map((s) => (
            <button
              key={s}
              onClick={() => handleSuggestion(s)}
              className="rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-400 transition-colors hover:border-zinc-700 hover:text-zinc-200"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-500/20 bg-red-500/5 p-3">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}

      {/* Current answer */}
      {(streamedAnswer || isStreaming) && (
        <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-4">
          <p className="mb-3 text-xs font-medium text-zinc-500">
            Q: {askedQuestion}
          </p>
          <AnswerDisplay
            ticker={ticker}
            answer={streamedAnswer}
            isStreaming={isStreaming}
          />
        </div>
      )}

      {/* History */}
      {historyData?.questions && historyData.questions.length > 0 && (
        <QuestionHistory
          ticker={ticker}
          questions={historyData.questions}
        />
      )}
    </div>
  );
}
