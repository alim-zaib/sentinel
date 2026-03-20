export interface BriefingStockInput {
  ticker: string;
  companyName: string;
  sector: string;
  price: number;
  changePercent: number;
  week52High: number;
  week52Low: number;
  peRatio: number | null;
  marketCap: number | null;
  userPriceTarget: number | null;
  userTags: string[];
  recentNews: { headline: string; source: string }[];
}

export interface BriefingInput {
  stocks: BriefingStockInput[];
  date: string; // YYYY-MM-DD
}

function fmtLarge(n: number | null): string {
  if (n === null) return "N/A";
  if (n >= 1e12) return `$${(n / 1e12).toFixed(2)}T`;
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
  return `$${n.toLocaleString("en-US")}`;
}

export function buildBriefingPrompt(data: BriefingInput): string {
  const stockSections = data.stocks
    .map((s) => {
      const news =
        s.recentNews.length > 0
          ? s.recentNews
              .slice(0, 3)
              .map((n) => `  - "${n.headline}" (${n.source})`)
              .join("\n")
          : "  No recent news.";

      const target =
        s.userPriceTarget !== null
          ? `- **User Price Target:** $${s.userPriceTarget.toFixed(2)}`
          : "";

      const tags =
        s.userTags.length > 0
          ? `- **Tags:** ${s.userTags.join(", ")}`
          : "";

      return `### ${s.ticker} — ${s.companyName}
- **Sector:** ${s.sector}
- **Price:** $${s.price.toFixed(2)} (${s.changePercent >= 0 ? "+" : ""}${s.changePercent.toFixed(2)}%)
- **52-Week Range:** $${s.week52Low.toFixed(2)} – $${s.week52High.toFixed(2)}
- **P/E:** ${s.peRatio?.toFixed(2) ?? "N/A"} | **Market Cap:** ${fmtLarge(s.marketCap)}
${target}
${tags}
- **Recent Headlines:**
${news}`;
    })
    .join("\n\n");

  return `Generate a daily investment briefing for ${data.date}.

The user is tracking ${data.stocks.length} stocks in their watchlist:

${stockSections}

## Instructions
Provide a comprehensive daily briefing. Respond with valid JSON matching this exact structure:

\`\`\`json
{
  "marketSummary": "2-3 paragraphs in markdown. Broad market overview — key indices, sentiment, macro themes affecting the user's watchlist today. Reference specific stocks from the watchlist where relevant.",
  "watchlistHighlights": [
    {
      "ticker": "AAPL",
      "headline": "Short one-line summary of what's notable today",
      "detail": "1-2 paragraphs in markdown. Why this stock is worth attention today — price moves, news, approaching targets, sector trends.",
      "signal": "bullish" | "bearish" | "neutral"
    }
  ],
  "upcomingEvents": [
    {
      "date": "YYYY-MM-DD or 'This week' / 'Next week'",
      "event": "Description of the event",
      "tickers": ["AAPL"],
      "importance": "high" | "medium" | "low"
    }
  ]
}
\`\`\`

Rules for watchlistHighlights:
- Include ALL watchlist stocks, even if nothing major happened — note that as well
- Sort by most noteworthy first
- Signal: "bullish" = positive catalysts, "bearish" = concerning developments, "neutral" = no strong signal

Rules for upcomingEvents:
- Include earnings dates, ex-dividend dates, product launches, FDA decisions, or any scheduled catalysts for the user's watchlist stocks
- If no events are known, return an empty array
- Sort chronologically

Respond ONLY with the JSON object. No other text before or after it.`;
}
