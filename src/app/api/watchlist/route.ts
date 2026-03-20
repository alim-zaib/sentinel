import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getQuote } from "@/lib/services/market-data";
import { addToWatchlistSchema } from "@/lib/validations/watchlist";
import { z } from "zod";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const items = await prisma.watchlistItem.findMany({
    where: { userId: session.user.id },
    orderBy: { addedAt: "desc" },
  });

  // Fetch current quotes for all items in parallel
  const enrichedItems = await Promise.all(
    items.map(async (item) => {
      try {
        const quote = await getQuote(item.ticker);
        return {
          id: item.id,
          ticker: item.ticker,
          name: item.name,
          assetType: item.assetType,
          priceTarget: item.priceTarget,
          notes: item.notes,
          tags: item.tags,
          addedAt: item.addedAt.toISOString(),
          currentPrice: quote.price,
          change: quote.change,
          changePercent: quote.changePercent,
          week52High: quote.week52High,
          week52Low: quote.week52Low,
        };
      } catch {
        return {
          id: item.id,
          ticker: item.ticker,
          name: item.name,
          assetType: item.assetType,
          priceTarget: item.priceTarget,
          notes: item.notes,
          tags: item.tags,
          addedAt: item.addedAt.toISOString(),
          currentPrice: null,
          change: null,
          changePercent: null,
          week52High: null,
          week52Low: null,
        };
      }
    })
  );

  return NextResponse.json({ items: enrichedItems });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const validated = addToWatchlistSchema.parse(body);

    const existing = await prisma.watchlistItem.findUnique({
      where: {
        userId_ticker: {
          userId: session.user.id,
          ticker: validated.ticker,
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Stock already in watchlist" },
        { status: 409 }
      );
    }

    const item = await prisma.watchlistItem.create({
      data: {
        userId: session.user.id,
        ticker: validated.ticker,
        name: validated.name,
        assetType: validated.assetType,
      },
    });

    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0].message },
        { status: 400 }
      );
    }
    console.error("Failed to add to watchlist:", error);
    return NextResponse.json(
      { error: "Failed to add stock" },
      { status: 500 }
    );
  }
}
