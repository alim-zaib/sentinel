import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const TICKER_REGEX = /^[A-Z0-9.]{1,10}$/;

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ ticker: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { ticker } = await params;
  const upperTicker = ticker.toUpperCase();

  if (!TICKER_REGEX.test(upperTicker)) {
    return NextResponse.json(
      { error: "Invalid ticker format" },
      { status: 400 }
    );
  }

  const limit = Math.min(
    parseInt(request.nextUrl.searchParams.get("limit") ?? "10", 10),
    50
  );
  const offset = Math.max(
    parseInt(request.nextUrl.searchParams.get("offset") ?? "0", 10),
    0
  );

  // Find user's watchlist item for this ticker
  const watchlistItem = await prisma.watchlistItem.findFirst({
    where: { userId: session.user.id, ticker: upperTicker },
  });

  if (!watchlistItem) {
    return NextResponse.json({ analyses: [], total: 0 });
  }

  const [analyses, total] = await Promise.all([
    prisma.stockAnalysis.findMany({
      where: { watchlistItemId: watchlistItem.id },
      orderBy: { createdAt: "desc" },
      skip: offset,
      take: limit,
    }),
    prisma.stockAnalysis.count({
      where: { watchlistItemId: watchlistItem.id },
    }),
  ]);

  return NextResponse.json({
    analyses: analyses.map((a) => ({
      id: a.id,
      ticker: a.ticker,
      priceAtAnalysis: a.priceAtAnalysis,
      currentSituation: a.currentSituation,
      longTermThesis: a.longTermThesis,
      valuationCheck: a.valuationCheck,
      whatToWatch: a.whatToWatch,
      verdict: a.verdict,
      sentimentScore: a.sentimentScore,
      createdAt: a.createdAt.toISOString(),
    })),
    total,
  });
}
