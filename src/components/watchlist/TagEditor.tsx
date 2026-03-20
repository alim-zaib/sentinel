"use client";

import { useState, useRef, useCallback } from "react";
import { X, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useUpdateWatchlistItem } from "@/hooks/use-watchlist";

interface TagEditorProps {
  itemId: string;
  tags: string[];
  allTags: string[];
}

export function TagEditor({ itemId, tags, allTags }: TagEditorProps) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const updateMutation = useUpdateWatchlistItem();

  const suggestions = value.length > 0
    ? allTags.filter(
        (t) =>
          t.toLowerCase().includes(value.toLowerCase()) && !tags.includes(t)
      )
    : [];

  const addTag = useCallback(
    (tag: string) => {
      const trimmed = tag.trim().toLowerCase();
      if (!trimmed || tags.includes(trimmed)) return;
      updateMutation.mutate({ id: itemId, tags: [...tags, trimmed] });
      setValue("");
    },
    [itemId, tags, updateMutation]
  );

  const removeTag = useCallback(
    (tag: string) => {
      updateMutation.mutate({
        id: itemId,
        tags: tags.filter((t) => t !== tag),
      });
    },
    [itemId, tags, updateMutation]
  );

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {tags.map((tag) => (
        <Badge
          key={tag}
          variant="secondary"
          className="gap-1 bg-zinc-800 pr-1 text-xs text-zinc-300"
        >
          {tag}
          <button
            onClick={() => removeTag(tag)}
            className="ml-0.5 rounded-full p-0.5 hover:bg-zinc-700"
          >
            <X className="h-2.5 w-2.5" />
          </button>
        </Badge>
      ))}

      {editing ? (
        <div className="relative">
          <Input
            ref={inputRef}
            autoFocus
            className="h-6 w-28 border-zinc-700 bg-zinc-800 px-2 text-xs"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && value.trim()) {
                addTag(value);
              }
              if (e.key === "Escape") {
                setEditing(false);
                setValue("");
              }
              if (e.key === "Backspace" && !value && tags.length > 0) {
                removeTag(tags[tags.length - 1]);
              }
            }}
            onBlur={() => {
              if (value.trim()) addTag(value);
              setEditing(false);
              setValue("");
            }}
            placeholder="Add tag..."
          />
          {suggestions.length > 0 && (
            <div className="absolute left-0 top-full z-50 mt-1 w-36 rounded-md border border-zinc-700 bg-zinc-900 py-1 shadow-lg">
              {suggestions.slice(0, 5).map((s) => (
                <button
                  key={s}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    addTag(s);
                  }}
                  className="block w-full px-3 py-1 text-left text-xs text-zinc-300 hover:bg-zinc-800"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <button
          onClick={() => setEditing(true)}
          className="flex h-5 items-center gap-0.5 rounded-full bg-zinc-800 px-2 text-[10px] text-zinc-500 hover:bg-zinc-700 hover:text-zinc-400"
        >
          <Plus className="h-2.5 w-2.5" />
          tag
        </button>
      )}
    </div>
  );
}
