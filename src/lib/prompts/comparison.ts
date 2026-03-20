export interface ComparisonStockInput {
  ticker: string;
  companyName: string;
  sector: string;
  price: number;
  marketCap: number;
  peRatio: number | null;
  forwardPE: number | null;
  revenueGrowth: number | null;
  profitMargin: number | null;
  dividendYield: number | null;
  beta: number | null;
  week52High: number;
  week52Low: number;
  oneYearReturn: number | null;
  eps: number | null;
  debtToEquity: number | null;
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

export function buildComparisonPrompt(
  stocks: ComparisonStockInput[]
): string {
  const tickers = stocks.map((s) => s.ticker).join(" vs ");

  const stockBlocks = stocks
    .map(
      (s) => `### ${s.ticker} — ${s.companyName}
- **Sector:** ${s.sector}
- **Price:** $${s.price.toFixed(2)}
- **Market Cap:** ${fmtLarge(s.marketCap)}
- **P/E (TTM):** ${fmt(s.peRatio)} | **Forward P/E:** ${fmt(s.forwardPE)}
- **EPS:** ${fmt(s.eps, "$")}
- **Revenue Growth:** ${fmt(s.revenueGrowth, "", "%")}
- **Profit Margin:** ${fmt(s.profitMargin, "", "%")}
- **Dividend Yield:** ${fmt(s.dividendYield, "", "%")}
- **Beta:** ${fmt(s.beta)}
- **Debt/Equity:** ${fmt(s.debtToEquity)}
- **52-Week Range:** $${s.week52Low.toFixed(2)} – $${s.week52High.toFixed(2)}
- **1-Year Return:** ${fmt(s.oneYearReturn, "", "%")}`
    )
    .join("\n\n");

  return `Compare these stocks for a long-term investor: **${tickers}**

${stockBlocks}

Provide a comprehensive side-by-side comparison. You must respond with valid JSON matching this exact structure:

\`\`\`json
{
  "metricsTable": {
    "Price": { ${stocks.map((s) => `"${s.ticker}": "$X.XX"`).join(", ")} },
    "Market Cap": { ${stocks.map((s) => `"${s.ticker}": "$X.XB"`).join(", ")} },
    "P/E (TTM)": { ${stocks.map((s) => `"${s.ticker}": "X.XX"`).join(", ")} },
    "Forward P/E": { ${stocks.map((s) => `"${s.ticker}": "X.XX"`).join(", ")} },
    "Revenue Growth": { ${stocks.map((s) => `"${s.ticker}": "X.X%"`).join(", ")} },
    "Profit Margin": { ${stocks.map((s) => `"${s.ticker}": "X.X%"`).join(", ")} },
    "Dividend Yield": { ${stocks.map((s) => `"${s.ticker}": "X.X%"`).join(", ")} },
    "Beta": { ${stocks.map((s) => `"${s.ticker}": "X.XX"`).join(", ")} },
    "Debt/Equity": { ${stocks.map((s) => `"${s.ticker}": "X.XX"`).join(", ")} },
    "1Y Return": { ${stocks.map((s) => `"${s.ticker}": "X.X%"`).join(", ")} },
    "52-Week Range": { ${stocks.map((s) => `"${s.ticker}": "$XX – $XX"`).join(", ")} }
  },
  "analysis": "Detailed markdown analysis with these sections: **Business Quality**, **Valuation**, **Growth Outlook**, **Risk Profile**. Compare the stocks directly in each section, referencing specific metrics.",
  "recommendation": "Markdown with a section titled **If You Had to Pick One**. Balanced assessment — not a buy recommendation, but explain which stock has the best risk/reward profile for a long-term investor and why. Include caveats."
}
\`\`\`

Use the ACTUAL data provided above for the metricsTable values. Format numbers properly. Respond ONLY with the JSON object.`;
}
