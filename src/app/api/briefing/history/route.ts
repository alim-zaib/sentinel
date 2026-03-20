import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const limit = Math.min(parseInt(searchParams.get("limit") || "7", 10), 30);
  const offset = parseInt(searchParams.get("offset") || "0", 10);

  const [briefings, total] = await Promise.all([
    prisma.dailyBriefing.findMany({
      where: { userId: session.user.id },
      orderBy: { date: "desc" },
      skip: offset,
      take: limit,
    }),
    prisma.dailyBriefing.count({
      where: { userId: session.user.id },
    }),
  ]);

  return NextResponse.json({
    briefings: briefings.map((b) => ({
      id: b.id,
      date: b.date.toISOString(),
      marketSummary: b.marketSummary,
      watchlistHighlights: b.watchlistHighlights,
      upcomingEvents: b.upcomingEvents,
      createdAt: b.createdAt.toISOString(),
    })),
    total,
  });
}
