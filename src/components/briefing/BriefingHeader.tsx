"use client";

import { format } from "date-fns";
import { Sparkles, Calendar } from "lucide-react";

interface BriefingHeaderProps {
  greeting: string;
  name: string;
  date: string;
}

export function BriefingHeader({ greeting, name, date }: BriefingHeaderProps) {
  const formattedDate = format(new Date(date), "EEEE, MMMM d, yyyy");

  return (
    <div className="flex items-start justify-between">
      <div>
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-sentinel-blue" />
          <h1 className="text-2xl font-bold tracking-tight text-zinc-100">
            {greeting}, {name}
          </h1>
        </div>
        <p className="mt-1 text-sm text-zinc-400">
          Here&apos;s your daily investment briefing.
        </p>
      </div>
      <div className="flex items-center gap-1.5 text-xs text-zinc-500">
        <Calendar className="h-3.5 w-3.5" />
        <span>{formattedDate}</span>
      </div>
    </div>
  );
}
