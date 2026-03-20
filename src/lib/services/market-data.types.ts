export interface StockQuote {
  ticker: string;
  price: number;
  open: number;
  dayHigh: number;
  dayLow: number;
  previousClose: number;
  change: number;
  changePercent: number;
  volume: number;
  avgVolume: number;
  marketCap: number;
  peRatio: number | null;
  forwardPE: number | null;
  eps: number | null;
  dividendYield: number | null;
  week52High: number;
  week52Low: number;
  beta: number | null;
  profitMargin: number | null;
}

export interface PricePoint {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface CompanyProfile {
  name: string;
  sector: string;
  industry: string;
  description: string;
  website: string;
  fullTimeEmployees: number;
  exchange: string;
}

export interface SearchResult {
  ticker: string;
  name: string;
  type: string;
  exchange: string;
}

export interface Fundamentals {
  ticker: string;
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
}

export type TimeRange = "1W" | "1M" | "3M" | "6M" | "1Y" | "5Y";
