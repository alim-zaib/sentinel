# Sentinel

AI-powered investment research assistant for long-term investors.

Sentinel monitors your watchlist, delivers daily AI briefings, runs deep stock analysis, and scores news for relevance — so you can focus on what actually matters for your portfolio.

![Dashboard](docs/screenshots/dashboard.png)

## Features

### Daily Briefing
AI-generated morning summary covering market moves, watchlist highlights, and upcoming events. Cached once per day so it's instant after the first load.

![Daily Briefing](docs/screenshots/briefing.png)

### Watchlist
Track stocks and ETFs with price targets, tags, and real-time quotes. Table and card views with inline editing.

![Watchlist](docs/screenshots/watchlist.png)

### AI Stock Analysis
Deep fundamental analysis with current situation, long-term thesis, valuation check, what to watch, and a clear verdict. Powered by Claude or GPT-4o with real market data.

![Stock Analysis](docs/screenshots/analysis.png)
![Stock Analysis](docs/screenshots/analysis2.png)

### Ask Anything
Ask freeform questions about any stock and get streaming AI answers grounded in current data.

![Ask Anything](docs/screenshots/ask.png)

### Compare Tool
Select 2-3 stocks for side-by-side AI comparison with metrics tables, analysis, and a recommendation.

![Compare](docs/screenshots/compare.png)
![Compare](docs/screenshots/compare2.png)

### Smart News
Aggregated news for your watchlist stocks, scored 1-5 for relevance by AI. Filter by ticker or importance level.

![News Feed](docs/screenshots/news.png)

### Settings & LLM Choice
Use Anthropic (Claude Sonnet) or OpenAI (GPT-4o) — switch anytime. Your API key is encrypted at rest and never leaves the server.

![Settings](docs/screenshots/settings.png)

## Tech Stack

- **Framework:** Next.js 16 (App Router, TypeScript)
- **Database:** PostgreSQL (Neon) + Prisma ORM
- **Auth:** NextAuth.js v5 (credentials, JWT sessions)
- **AI:** Anthropic Claude API or OpenAI API (user's choice)
- **UI:** Tailwind CSS + shadcn/ui (dark theme)
- **Data:** yahoo-finance2 (quotes/fundamentals), Finnhub (news/calendar)
- **Charts:** Lightweight Charts (TradingView)
- **State:** TanStack Query

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm
- PostgreSQL database (or a [Neon](https://neon.tech) account)
- Finnhub API key (free at [finnhub.io](https://finnhub.io)) for news data

### Setup

1. Clone the repo and install dependencies:

```bash
git clone <your-repo-url>
cd sentinel
pnpm install
```

2. Create a `.env` file:

```env
DATABASE_URL="postgresql://..."
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-here"
ENCRYPTION_KEY="your-64-char-hex-key"  # Generate: openssl rand -hex 32
FINNHUB_API_KEY="your-finnhub-key"     # Get free at https://finnhub.io
```

3. Set up the database:

```bash
pnpm prisma db push
pnpm prisma generate
```

4. Start the dev server:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) — create an account, add your API key in Settings, and start building your watchlist.

## API Key Security

Sentinel uses a **bring-your-own-key** model for AI features. Your API key is:

- **Encrypted at rest** using AES-256-GCM before being stored in the database
- **Never logged** or exposed in client-side code
- **Never sent to any third party** — keys are only used server-side to call the AI provider you chose (Anthropic or OpenAI) on your behalf
- **Decrypted only in-memory** at the moment a request is made, then discarded
- **Removable at any time** from the Settings page

The server has no access to your key outside of processing your requests. Sentinel does not store, share, or use your key for any purpose other than making the API calls you explicitly trigger.

The encryption key (`ENCRYPTION_KEY`) is a server-side secret that never leaves the backend. Without it, the stored keys are unreadable.

## Project Structure

```
src/
├── app/           → Pages + API routes (App Router)
│   ├── (auth)/    → Login, Register
│   ├── (app)/     → Dashboard, Watchlist, Stock, Compare, News, Settings
│   └── api/       → REST endpoints
├── components/    → React components by feature
├── hooks/         → TanStack Query hooks
├── lib/           → Services (AI, market data, news), prompts, validations
└── types/         → TypeScript definitions
```

## Disclaimer

All AI-generated analysis is for informational and educational purposes only. Not financial advice. Always do your own research before making investment decisions.
