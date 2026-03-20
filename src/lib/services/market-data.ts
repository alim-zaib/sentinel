import YahooFinance from "yahoo-finance2";
import { priceCache, profileCache, searchCache } from "@/lib/cache";
import { getQuoteCacheTTL } from "@/lib/utils/market-hours";
import { yahooQueue } from "@/lib/utils/request-queue";
import type {
  StockQuote,
  PricePoint,
  CompanyProfile,
  SearchResult,
  Fundamentals,
  TimeRange,
} from "./market-data.types";

// yahoo-finance2 v3: must instantiate
const yf = new YahooFinance({ suppressNotices: ["yahooSurvey"] });

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

function getRangeParams(range: TimeRange): {
  period1: Date;
  interval: "1d" | "1wk";
} {
  const now = new Date();
  const period1 = new Date(now);

  switch (range) {
    case "1W":
      period1.setDate(now.getDate() - 7);
      return { period1, interval: "1d" };
    case "1M":
      period1.setMonth(now.getMonth() - 1);
      return { period1, interval: "1d" };
    case "3M":
      period1.setMonth(now.getMonth() - 3);
      return { period1, interval: "1d" };
    case "6M":
      period1.setMonth(now.getMonth() - 6);
      return { period1, interval: "1d" };
    case "1Y":
      period1.setFullYear(now.getFullYear() - 1);
      return { period1, interval: "1d" };
    case "5Y":
      period1.setFullYear(now.getFullYear() - 5);
      return { period1, interval: "1wk" };
  }
}

export async function getQuote(ticker: string): Promise<StockQuote> {
  const cacheKey = `quote:${ticker}`;
  const cached = priceCache.get<StockQuote>(cacheKey);
  if (cached) return cached;

  const result = await yahooQueue.enqueue(() => yf.quote(ticker));

  const quote: StockQuote = {
    ticker,
    price: result.regularMarketPrice ?? 0,
    open: result.regularMarketOpen ?? 0,
    dayHigh: result.regularMarketDayHigh ?? 0,
    dayLow: result.regularMarketDayLow ?? 0,
    previousClose: result.regularMarketPreviousClose ?? 0,
    change: result.regularMarketChange ?? 0,
    changePercent: result.regularMarketChangePercent ?? 0,
    volume: result.regularMarketVolume ?? 0,
    avgVolume: result.averageDailyVolume3Month ?? 0,
    marketCap: result.marketCap ?? 0,
    peRatio: result.trailingPE ?? null,
    forwardPE: result.forwardPE ?? null,
    eps: result.epsTrailingTwelveMonths ?? null,
    dividendYield: result.dividendYield
      ? result.dividendYield * 100
      : null,
    week52High: result.fiftyTwoWeekHigh ?? 0,
    week52Low: result.fiftyTwoWeekLow ?? 0,
    beta: null, // Not available on quote, fetched via quoteSummary
    profitMargin: null,
  };

  priceCache.set(cacheKey, quote, getQuoteCacheTTL());
  return quote;
}

export async function getHistoricalPrices(
  ticker: string,
  range: TimeRange = "1Y"
): Promise<PricePoint[]> {
  const cacheKey = `history:${ticker}:${range}`;
  const cached = priceCache.get<PricePoint[]>(cacheKey);
  if (cached) return cached;

  const { period1, interval } = getRangeParams(range);

  const result = await yahooQueue.enqueue(() =>
    yf.chart(ticker, { period1, interval })
  );

  const prices: PricePoint[] = (result.quotes ?? [])
    .filter((q) => q.close != null)
    .map((q) => ({
      date: q.date.toISOString().split("T")[0],
      open: q.open ?? 0,
      high: q.high ?? 0,
      low: q.low ?? 0,
      close: q.close!,
      volume: q.volume ?? 0,
    }));

  priceCache.set(cacheKey, prices, DAY);
  return prices;
}

export async function getCompanyProfile(
  ticker: string
): Promise<CompanyProfile> {
  const cacheKey = `profile:${ticker}`;
  const cached = profileCache.get<CompanyProfile>(cacheKey);
  if (cached) return cached;

  const result = await yahooQueue.enqueue(() =>
    yf.quoteSummary(ticker, { modules: ["assetProfile", "price"] })
  );

  const asset = result.assetProfile;
  const price = result.price;

  const profile: CompanyProfile = {
    name: price?.longName ?? price?.shortName ?? ticker,
    sector: asset?.sector ?? "Unknown",
    industry: asset?.industry ?? "Unknown",
    description: asset?.longBusinessSummary ?? "",
    website: asset?.website ?? "",
    fullTimeEmployees: asset?.fullTimeEmployees ?? 0,
    exchange: price?.exchangeName ?? "",
  };

  profileCache.set(cacheKey, profile, 7 * DAY);
  return profile;
}

export async function searchStocks(query: string): Promise<SearchResult[]> {
  const cacheKey = `search:${query.toLowerCase()}`;
  const cached = searchCache.get<SearchResult[]>(cacheKey);
  if (cached) return cached;

  const result = await yahooQueue.enqueue(() =>
    yf.search(query, { quotesCount: 10, newsCount: 0 })
  );

  const results: SearchResult[] = (result.quotes ?? [])
    .filter((q) => {
      const type = (q as Record<string, unknown>).quoteType as string;
      return type === "EQUITY" || type === "ETF";
    })
    .map((q) => {
      const item = q as Record<string, unknown>;
      return {
        ticker: (item.symbol as string) ?? "",
        name: (item.longname as string) ?? (item.shortname as string) ?? "",
        type: (item.quoteType as string) ?? "EQUITY",
        exchange: (item.exchange as string) ?? "",
      };
    })
    .filter((r) => r.ticker);

  searchCache.set(cacheKey, results, HOUR);
  return results;
}

export async function getFundamentals(ticker: string): Promise<Fundamentals> {
  const cacheKey = `fundamentals:${ticker}`;
  const cached = priceCache.get<Fundamentals>(cacheKey);
  if (cached) return cached;

  const result = await yahooQueue.enqueue(() =>
    yf.quoteSummary(ticker, {
      modules: [
        "defaultKeyStatistics",
        "financialData",
        "summaryDetail",
        "price",
      ],
    })
  );

  const stats = result.defaultKeyStatistics;
  const financial = result.financialData;
  const summary = result.summaryDetail;
  const price = result.price;

  const fundamentals: Fundamentals = {
    ticker,
    peRatio: summary?.trailingPE ?? null,
    forwardPE: summary?.forwardPE ?? null,
    eps: (stats as Record<string, unknown>)?.trailingEps as number ?? null,
    revenue: financial?.totalRevenue ?? null,
    revenueGrowth: financial?.revenueGrowth
      ? financial.revenueGrowth * 100
      : null,
    profitMargin: financial?.profitMargins
      ? financial.profitMargins * 100
      : null,
    grossMargin: financial?.grossMargins
      ? financial.grossMargins * 100
      : null,
    operatingMargin: financial?.operatingMargins
      ? financial.operatingMargins * 100
      : null,
    returnOnEquity: financial?.returnOnEquity
      ? financial.returnOnEquity * 100
      : null,
    debtToEquity: financial?.debtToEquity ?? null,
    currentRatio: financial?.currentRatio ?? null,
    dividendYield: summary?.dividendYield
      ? summary.dividendYield * 100
      : null,
    payoutRatio: summary?.payoutRatio
      ? summary.payoutRatio * 100
      : null,
    bookValue: stats?.bookValue ?? null,
    priceToBook: stats?.priceToBook ?? null,
    freeCashFlow: financial?.freeCashflow ?? null,
    earningsGrowth: financial?.earningsGrowth
      ? financial.earningsGrowth * 100
      : null,
    marketCap: price?.marketCap ?? null,
    enterpriseValue: stats?.enterpriseValue ?? null,
    beta: stats?.beta ?? null,
  };

  priceCache.set(cacheKey, fundamentals, getQuoteCacheTTL());
  return fundamentals;
}
