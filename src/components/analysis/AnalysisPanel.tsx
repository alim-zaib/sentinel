"use client";

import ReactMarkdown from "react-markdown";
import { formatDistanceToNow } from "date-fns";
import { Clock, TrendingUp, Shield, Eye, Scale } from "lucide-react";
import { SentimentBadge } from "./SentimentBadge";
import { Disclaimer } from "@/components/shared/Disclaimer";
import type { Analysis } from "@/hooks/use-analysis";

interface AnalysisPanelProps {
  analysis: Analysis;
}

function Prose({ children }: { children: string }) {
  return (
    <div className="prose prose-invert prose-sm max-w-none prose-headings:text-zinc-200 prose-p:text-zinc-300 prose-p:leading-relaxed prose-strong:text-zinc-100 prose-li:text-zinc-300 prose-ul:text-zinc-300">
      <ReactMarkdown>{children}</ReactMarkdown>
    </div>
  );
}

function Section({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-5">
      <div className="mb-3 flex items-center gap-2">
        {icon}
        <h3 className="text-sm font-semibold text-zinc-200">{title}</h3>
      </div>
      {children}
    </div>
  );
}

export function AnalysisPanel({ analysis }: AnalysisPanelProps) {
  const timeAgo = formatDistanceToNow(new Date(analysis.createdAt), {
    addSuffix: true,
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold text-zinc-100">
            AI Analysis
          </h2>
          <SentimentBadge score={analysis.sentimentScore} size="md" />
        </div>
        <div className="flex items-center gap-1.5 text-xs text-zinc-500">
          <Clock className="h-3 w-3" />
          <span>Analysed {timeAgo}</span>
          <span className="text-zinc-700">·</span>
          <span className="tabular-nums">
            @ ${analysis.priceAtAnalysis.toFixed(2)}
          </span>
        </div>
      </div>

      <Section
        icon={<TrendingUp className="h-4 w-4 text-sentinel-blue" />}
        title="Current Situation"
      >
        <Prose>{analysis.currentSituation}</Prose>
      </Section>

      <Section
        icon={<Scale className="h-4 w-4 text-sentinel-gold" />}
        title="Long-Term Thesis"
      >
        <Prose>{analysis.longTermThesis}</Prose>
      </Section>

      <Section
        icon={<Shield className="h-4 w-4 text-sentinel-green" />}
        title="Valuation Check"
      >
        <Prose>{analysis.valuationCheck}</Prose>
      </Section>

      <Section
        icon={<Eye className="h-4 w-4 text-zinc-400" />}
        title="What to Watch"
      >
        <Prose>{analysis.whatToWatch}</Prose>
      </Section>

      {/* Verdict — highlighted */}
      <div className="rounded-lg border border-sentinel-blue/30 bg-sentinel-blue/5 p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-zinc-200">Verdict</h3>
          <SentimentBadge score={analysis.sentimentScore} />
        </div>
        <Prose>{analysis.verdict}</Prose>
      </div>

      <Disclaimer variant="full" />
    </div>
  );
}
