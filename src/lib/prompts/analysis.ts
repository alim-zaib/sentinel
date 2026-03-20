export interface AnalysisInput {
  ticker: string;
  companyName: string;
  sector: string;
  industry: string;
  price: number;
  fundamentals: {
    peRatio: number | null;
    forwardPE: number | null;
    eps: number | null;
    revenue: number | null;
    revenueGrowth: number | null;
    profitMargin: number | null;
    grossMargin: number | null;
    operatingMargin: number | null;
    returnOnEquity: number | null;
    debtToEquity: number | null;
    currentRatio: number | null;
    dividendYield: number | null;
    payoutRatio: number | null;
    bookValue: number | null;
    priceToBook: number | null;
    freeCashFlow: number | null;
    earningsGrowth: number | null;
    marketCap: number | null;
    enterpriseValue: number | null;
    beta: number | null;
  };
  week52High: number;
  week52Low: number;
  recentNews: { headline: string; source: string; publishedAt: string }[];
  userPriceTarget: number | null;
}

function fmt(n: number | null, prefix = "", suffix = ""): string {
  if (n === null) return "N/A";
  return `${prefix}${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}${suffix}`;
}

function fmtLarge(n: number | null): string {
  if (n === null) return "N/A";
  if (n >= 1e12) return `$${(n / 1e12).toFixed(2)}T`;
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
  return `$${n.toLocaleString("en-US")}`;
}

export function buildFullAnalysisPrompt(data: AnalysisInput): string {
  const f = data.fundamentals;

  const newsSection =
    data.recentNews.length > 0
      ? data.recentNews
          .slice(0, 10)
          .map((n) => `- "${n.headline}" (${n.source}, ${n.publishedAt})`)
          .join("\n")
      : "No recent news available.";

  const targetSection =
    data.userPriceTarget !== null
      ? `\nThe user has set a personal price target of $${data.userPriceTarget.toFixed(2)}. Comment on whether this target appears reasonable given the fundamentals.`
      : "";

  return `Analyse **${data.ticker}** (${data.companyName}) as of today.

## Company Context
- **Sector:** ${data.sector}
- **Industry:** ${data.industry}
- **Current Price:** $${data.price.toFixed(2)}
- **52-Week Range:** $${data.week52Low.toFixed(2)} – $${data.week52High.toFixed(2)}

## Key Fundamentals
| Metric | Value |
|--------|-------|
| Market Cap | ${fmtLarge(f.marketCap)} |
| Enterprise Value | ${fmtLarge(f.enterpriseValue)} |
| P/E (TTM) | ${fmt(f.peRatio)} |
| Forward P/E | ${fmt(f.forwardPE)} |
| EPS | ${fmt(f.eps, "$")} |
| Revenue | ${fmtLarge(f.revenue)} |
| Revenue Growth | ${fmt(f.revenueGrowth, "", "%")} |
| Profit Margin | ${fmt(f.profitMargin, "", "%")} |
| Gross Margin | ${fmt(f.grossMargin, "", "%")} |
| Operating Margin | ${fmt(f.operatingMargin, "", "%")} |
| ROE | ${fmt(f.returnOnEquity, "", "%")} |
| Debt/Equity | ${fmt(f.debtToEquity)} |
| Current Ratio | ${fmt(f.currentRatio)} |
| Dividend Yield | ${fmt(f.dividendYield, "", "%")} |
| Payout Ratio | ${fmt(f.payoutRatio, "", "%")} |
| Book Value | ${fmt(f.bookValue, "$")} |
| P/B Ratio | ${fmt(f.priceToBook)} |
| Free Cash Flow | ${fmtLarge(f.freeCashFlow)} |
| Earnings Growth | ${fmt(f.earningsGrowth, "", "%")} |
| Beta | ${fmt(f.beta)} |

## Recent News
${newsSection}
${targetSection}

## Instructions
Provide a comprehensive long-term investment analysis. You must respond with valid JSON matching this exact structure:

\`\`\`json
{
  "currentSituation": "2-3 paragraphs in markdown. What is happening with this company right now? Recent performance, market position, key developments.",
  "longTermThesis": "3-4 paragraphs in markdown. Include a **Bull Case** section and a **Bear Case** section. What is the long-term investment thesis? Key growth drivers, competitive moat, risks.",
  "valuationCheck": "2-3 paragraphs in markdown. Is the stock fairly valued, overvalued, or undervalued relative to peers and historical norms? Support with specific metrics.",
  "whatToWatch": "Bullet-pointed markdown list. What upcoming events, metrics, or catalysts should a long-term investor monitor?",
  "verdict": "1-2 paragraphs in markdown. Balanced overall assessment — neither a buy nor sell recommendation, but a clear picture of the risk/reward profile.",
  "sentimentScore": 0.0
}
\`\`\`

The \`sentimentScore\` is a float from **-1.0** (very bearish) to **1.0** (very bullish), reflecting the overall data-driven sentiment of your analysis. 0.0 is neutral.

Respond ONLY with the JSON object. No other text before or after it.`;
}
