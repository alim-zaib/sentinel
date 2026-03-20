"use client";

import { formatDistanceToNow } from "date-fns";
import { ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { NewsArticle } from "@/hooks/use-news-feed";

interface NewsCardProps {
  article: NewsArticle;
}

const relevanceConfig: Record<
  number,
  { bg: string; text: string; ring: string }
> = {
  1: { bg: "bg-zinc-700", text: "text-zinc-400", ring: "ring-zinc-600" },
  2: { bg: "bg-zinc-600", text: "text-zinc-300", ring: "ring-zinc-500" },
  3: { bg: "bg-yellow-500/20", text: "text-yellow-400", ring: "ring-yellow-500/30" },
  4: { bg: "bg-orange-500/20", text: "text-orange-400", ring: "ring-orange-500/30" },
  5: { bg: "bg-red-500/20", text: "text-red-400", ring: "ring-red-500/30" },
};

function RelevanceBadge({ score }: { score: number | null }) {
  if (!score || score === 0) {
    return (
      <div
        className="flex h-6 shrink-0 items-center rounded-full bg-zinc-800 px-2 ring-1 ring-zinc-700"
        title="Not scored yet — click Refresh & Score to analyse"
      >
        <span className="text-[10px] font-medium text-zinc-500">Unscored</span>
      </div>
    );
  }

  const config = relevanceConfig[score] ?? relevanceConfig[1];

  return (
    <div
      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${config.bg} ring-1 ${config.ring}`}
      title={`Relevance: ${score}/5`}
    >
      <span className={`text-[10px] font-bold ${config.text}`}>{score}</span>
    </div>
  );
}

export function NewsCard({ article }: NewsCardProps) {
  const timeAgo = formatDistanceToNow(new Date(article.publishedAt), {
    addSuffix: true,
  });

  return (
    <div className="group card-hover rounded-lg border border-zinc-800 bg-zinc-900 p-4 transition-colors hover:border-zinc-700">
      <div className="flex gap-3">
        <RelevanceBadge score={article.relevanceScore} />

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-zinc-200 transition-colors group-hover:text-sentinel-blue"
            >
              {article.headline}
              <ExternalLink className="ml-1 inline h-3 w-3 text-zinc-500" />
            </a>
          </div>

          <div className="mt-1.5 flex items-center gap-2">
            <Badge
              variant="secondary"
              className="bg-zinc-800 font-mono text-[10px] font-semibold text-zinc-400"
            >
              {article.ticker}
            </Badge>
            <span className="text-xs text-zinc-600">·</span>
            <span className="text-xs text-zinc-500">{article.source}</span>
            <span className="text-xs text-zinc-600">·</span>
            <span className="text-xs text-zinc-500">{timeAgo}</span>
          </div>

          {article.aiSummary && (
            <p className="mt-2 text-xs leading-relaxed text-zinc-400">
              {article.aiSummary}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
