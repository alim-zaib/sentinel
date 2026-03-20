export interface QuestionInput {
  question: string;
  ticker: string;
  companyName: string;
  price: number;
  fundamentals: {
    peRatio: number | null;
    forwardPE: number | null;
    eps: number | null;
    marketCap: number | null;
    profitMargin: number | null;
    revenueGrowth: number | null;
    dividendYield: number | null;
    debtToEquity: number | null;
    beta: number | null;
  };
  week52High: number;
  week52Low: number;
  recentHeadlines: string[];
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

export function buildQuestionPrompt(data: QuestionInput): string {
  const f = data.fundamentals;

  const headlines =
    data.recentHeadlines.length > 0
      ? data.recentHeadlines.map((h) => `- ${h}`).join("\n")
      : "No recent headlines.";

  return `The user is asking about **${data.ticker}** (${data.companyName}).

## Current Data
- **Price:** $${data.price.toFixed(2)}
- **52-Week Range:** $${data.week52Low.toFixed(2)} – $${data.week52High.toFixed(2)}
- **Market Cap:** ${fmtLarge(f.marketCap)}
- **P/E (TTM):** ${fmt(f.peRatio)} | **Forward P/E:** ${fmt(f.forwardPE)}
- **EPS:** ${fmt(f.eps, "$")}
- **Revenue Growth:** ${fmt(f.revenueGrowth, "", "%")}
- **Profit Margin:** ${fmt(f.profitMargin, "", "%")}
- **Dividend Yield:** ${fmt(f.dividendYield, "", "%")}
- **Debt/Equity:** ${fmt(f.debtToEquity)}
- **Beta:** ${fmt(f.beta)}

## Recent Headlines
${headlines}

## User's Question
"${data.question}"

Answer the question conversationally but with data. Frame everything through a long-term investing lens (3-10 year horizon). Use specific numbers from the data above to support your points. Keep your answer focused and concise (3-5 paragraphs). Use markdown formatting.`;
}
