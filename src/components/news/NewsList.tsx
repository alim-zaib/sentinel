"use client";

import { useEffect, useRef } from "react";
import { Loader2 } from "lucide-react";
import { NewsCard } from "./NewsCard";
import type { NewsArticle } from "@/hooks/use-news-feed";

interface NewsListProps {
  pages: { articles: NewsArticle[] }[];
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => void;
}

function NewsCardSkeleton() {
  return (
    <div className="animate-pulse rounded-lg border border-zinc-800 bg-zinc-900 p-4">
      <div className="flex gap-3">
        <div className="h-6 w-6 rounded-full bg-zinc-800" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-3/4 rounded bg-zinc-800" />
          <div className="flex gap-2">
            <div className="h-4 w-12 rounded bg-zinc-800" />
            <div className="h-4 w-20 rounded bg-zinc-800" />
            <div className="h-4 w-16 rounded bg-zinc-800" />
          </div>
          <div className="h-3 w-full rounded bg-zinc-800" />
        </div>
      </div>
    </div>
  );
}

export function NewsList({
  pages,
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
}: NewsListProps) {
  const loadMoreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = loadMoreRef.current;
    if (!el || !hasNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { rootMargin: "200px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const allArticles = pages.flatMap((p) => p.articles);

  return (
    <div className="space-y-2">
      {allArticles.map((article) => (
        <NewsCard key={article.id} article={article} />
      ))}

      {/* Infinite scroll sentinel + loading skeletons */}
      <div ref={loadMoreRef}>
        {isFetchingNextPage && (
          <div className="space-y-2">
            <NewsCardSkeleton />
            <NewsCardSkeleton />
            <NewsCardSkeleton />
          </div>
        )}
      </div>

      {/* End of list */}
      {!hasNextPage && allArticles.length > 0 && (
        <div className="flex items-center justify-center py-6">
          <p className="text-xs text-zinc-600">No more articles</p>
        </div>
      )}

      {/* Loading indicator for first fetch next page */}
      {isFetchingNextPage && (
        <div className="flex items-center justify-center py-4">
          <Loader2 className="h-4 w-4 animate-spin text-zinc-500" />
        </div>
      )}
    </div>
  );
}
