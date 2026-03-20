import { NextRequest, NextResponse } from "next/server";
import {
  getQuote,
  getCompanyProfile,
  getHistoricalPrices,
  getFundamentals,
} from "@/lib/services/market-data";
import { prisma } from "@/lib/prisma";
import type { TimeRange } from "@/lib/services/market-data.types";

const VALID_RANGES: TimeRange[] = ["1W", "1M", "3M", "6M", "1Y", "5Y"];
const TICKER_REGEX = /^[A-Z0-9.]{1,10}$/;

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ ticker: string }> }
) {
  const { ticker } = await params;
  const upperTicker = ticker.toUpperCase();

  if (!TICKER_REGEX.test(upperTicker)) {
    return NextResponse.json(
      { error: "Invalid ticker format" },
      { status: 400 }
    );
  }

  const rangeParam =
    (request.nextUrl.searchParams.get("range") as TimeRange) || "1Y";
  if (!VALID_RANGES.includes(rangeParam)) {
    return NextResponse.json(
      { error: `Invalid range. Must be one of: ${VALID_RANGES.join(", ")}` },
      { status: 400 }
    );
  }

  try {
    const [quote, profile, history, fundamentals] = await Promise.all([
      getQuote(upperTicker),
      getCompanyProfile(upperTicker),
      getHistoricalPrices(upperTicker, rangeParam),
      getFundamentals(upperTicker),
    ]);

    // Enrich quote with fields only available from quoteSummary
    quote.beta = fundamentals.beta;
    quote.profitMargin = fundamentals.profitMargin;

    // Save/update PriceSnapshot in database (fire and forget)
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    prisma.priceSnapshot
      .upsert({
        where: {
          ticker_snapshotDate: {
            ticker: upperTicker,
            snapshotDate: today,
          },
        },
        update: {
          price: quote.price,
          open: quote.open,
          high: quote.dayHigh,
          low: quote.dayLow,
          volume: BigInt(quote.volume),
          change: quote.change,
          changePercent: quote.changePercent,
          marketCap: quote.marketCap ? BigInt(quote.marketCap) : null,
          peRatio: quote.peRatio,
          dividendYield: quote.dividendYield,
          week52High: quote.week52High,
          week52Low: quote.week52Low,
        },
        create: {
          ticker: upperTicker,
          price: quote.price,
          open: quote.open,
          high: quote.dayHigh,
          low: quote.dayLow,
          volume: BigInt(quote.volume),
          change: quote.change,
          changePercent: quote.changePercent,
          marketCap: quote.marketCap ? BigInt(quote.marketCap) : null,
          peRatio: quote.peRatio,
          dividendYield: quote.dividendYield,
          week52High: quote.week52High,
          week52Low: quote.week52Low,
          snapshotDate: today,
        },
      })
      .catch((err) =>
        console.error(`Failed to save PriceSnapshot for ${upperTicker}:`, err)
      );

    return NextResponse.json({
      quote,
      profile,
      history,
    });
  } catch (error) {
    console.error(`Failed to fetch stock data for ${upperTicker}:`, error);
    return NextResponse.json(
      { error: `Failed to fetch data for ${upperTicker}. Please check the ticker and try again.` },
      { status: 500 }
    );
  }
}
