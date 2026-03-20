"use client";

import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { ExternalLink, Newspaper, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useStockNews } from "@/hooks/use-stock";
import type { NewsArticle } from "@/hooks/use-stock";

interface NewsSectionProps {
  ticker: string;
}

const PAGE_SIZE = 10;

const relevanceColors: Record<number, string> = {
  5: "bg-sentinel-green/15 text-sentinel-green border-sentinel-green/30",
  4: "bg-sentinel-blue/15 text-sentinel-blue border-sentinel-blue/30",
  3: "bg-sentinel-gold/15 text-sentinel-gold border-sentinel-gold/30",
  2: "bg-zinc-800 text-zinc-400 border-zinc-700",
  1: "bg-zinc-800 text-zinc-500 border-zinc-700",
  0: "bg-zinc-800 text-zinc-500 border-zinc-700",
};

function NewsCard({ article }: { article: NewsArticle }) {
  const timeAgo = formatDistanceToNow(new Date(article.publishedAt), {
    addSuffix: true,
  });

  const score = article.relevanceScore ?? 0;

  return (
    <a
      href={article.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group block rounded-lg border border-zinc-800 bg-zinc-900 p-4 transition-colors hover:border-zinc-700"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-medium leading-snug text-zinc-200 group-hover:text-white">
            {article.headline}
          </h3>
          {article.summary && (
            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-zinc-500">
              {article.summary}
            </p>
          )}
          <div className="mt-2 flex items-center gap-2 text-[11px] text-zinc-600">
            <span className="font-medium text-zinc-400">{article.source}</span>
            <span>·</span>
            <span>{timeAgo}</span>
            {score > 0 && (
              <>
                <span>·</span>
                <Badge
                  variant="outline"
                  className={`px-1.5 py-0 text-[10px] ${relevanceColors[Math.min(score, 5)]}`}
                >
                  {score}/5
                </Badge>
              </>
            )}
          </div>
        </div>
        <ExternalLink className="mt-1 h-3.5 w-3.5 shrink-0 text-zinc-600 transition-colors group-hover:text-zinc-400" />
      </div>
    </a>
  );
}

export function NewsSection({ ticker }: NewsSectionProps) {
  const [offset, setOffset] = useState(0);
  const { data, isLoading, isError } = useStockNews(ticker, PAGE_SIZE, offset);

  if (isLoading) {
    return (
      <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-4">
        <h2 className="mb-4 text-sm font-medium text-zinc-400">Latest News</h2>
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-5 w-5 animate-spin text-zinc-500" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-4">
        <h2 className="mb-4 text-sm font-medium text-zinc-400">Latest News</h2>
        <p className="py-6 text-center text-sm text-red-400">
          Failed to load news.
        </p>
      </div>
    );
  }

  const articles = data?.articles ?? [];
  const hasMore = data?.hasMore ?? false;

  if (articles.length === 0) {
    return (
      <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-4">
        <h2 className="mb-4 text-sm font-medium text-zinc-400">Latest News</h2>
        <div className="flex flex-col items-center justify-center py-8">
          <Newspaper className="h-8 w-8 text-zinc-700" />
          <p className="mt-3 text-sm text-zinc-500">
            No recent news for {ticker}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-4">
      <h2 className="mb-4 text-sm font-medium text-zinc-400">Latest News</h2>
      <div className="space-y-2">
        {articles.map((article) => (
          <NewsCard key={article.id} article={article} />
        ))}
      </div>
      {hasMore && (
        <div className="mt-4 flex justify-center">
          <Button
            variant="ghost"
            size="sm"
            className="text-zinc-400 hover:text-zinc-200"
            onClick={() => setOffset((o) => o + PAGE_SIZE)}
          >
            Show more
          </Button>
        </div>
      )}
    </div>
  );
}
