export interface NewsScoreArticle {
  id: string;
  ticker: string;
  headline: string;
  snippet: string | null;
  source: string;
  publishedAt: string;
}

export function buildNewsScorePrompt(articles: NewsScoreArticle[]): string {
  const articlesBlock = articles
    .map(
      (a) =>
        `[${a.id}] Ticker: ${a.ticker}
Headline: "${a.headline}"
Source: ${a.source} | Published: ${a.publishedAt}${a.snippet ? `\nSnippet: ${a.snippet}` : ""}`
    )
    .join("\n\n");

  return `Score the following news articles for relevance to a **long-term investor** (3-10 year horizon).

${articlesBlock}

## Scoring Criteria
- **1 — Noise:** Clickbait, short-term price movements, analyst day-to-day chatter, irrelevant tangential mention
- **2 — Low:** Minor operational news, routine announcements, tangentially related industry news
- **3 — Moderate:** Meaningful business update, quarterly results context, notable partnership or product launch
- **4 — Important:** Significant strategic shift, major competitive development, regulatory change, leadership change
- **5 — Critical:** Fundamental thesis-changing event, M&A, major scandal, existential risk, massive earnings surprise

## Instructions
For each article, provide a relevance score (1-5) and a brief summary (max 120 characters) explaining why it matters or doesn't for a long-term investor.

Respond ONLY with valid JSON — an array matching this structure:
\`\`\`json
[
  { "id": "the_bracketed_id", "score": 3, "summary": "Why this matters in ≤120 chars" }
]
\`\`\`

The "id" field MUST be the exact string shown in square brackets before each article. Return one entry per article in the same order. Respond ONLY with the JSON array.`;
}
