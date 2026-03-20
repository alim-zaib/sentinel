"use client";

interface SentimentBadgeProps {
  score: number;
  size?: "sm" | "md";
}

function getSentiment(score: number) {
  if (score <= -0.6)
    return {
      label: "Very Bearish",
      className: "bg-sentinel-red/15 text-sentinel-red border-sentinel-red/30",
    };
  if (score <= -0.2)
    return {
      label: "Bearish",
      className: "bg-orange-500/15 text-orange-400 border-orange-500/30",
    };
  if (score < 0.2)
    return {
      label: "Neutral",
      className:
        "bg-sentinel-gold/15 text-sentinel-gold border-sentinel-gold/30",
    };
  if (score < 0.6)
    return {
      label: "Bullish",
      className:
        "bg-sentinel-green/15 text-sentinel-green border-sentinel-green/30",
    };
  return {
    label: "Very Bullish",
    className:
      "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  };
}

export function SentimentBadge({ score, size = "sm" }: SentimentBadgeProps) {
  const sentiment = getSentiment(score);

  const sizeClasses =
    size === "sm"
      ? "px-2 py-0.5 text-[11px]"
      : "px-3 py-1 text-xs";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border font-medium ${sentiment.className} ${sizeClasses}`}
    >
      {sentiment.label}
      <span className="tabular-nums opacity-70">
        ({score > 0 ? "+" : ""}
        {score.toFixed(1)})
      </span>
    </span>
  );
}
