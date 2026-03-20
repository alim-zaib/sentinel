import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const limit = Math.min(
    parseInt(request.nextUrl.searchParams.get("limit") ?? "10", 10),
    50
  );
  const offset = Math.max(
    parseInt(request.nextUrl.searchParams.get("offset") ?? "0", 10),
    0
  );

  const [comparisons, total] = await Promise.all([
    prisma.comparison.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      skip: offset,
      take: limit,
    }),
    prisma.comparison.count({
      where: { userId: session.user.id },
    }),
  ]);

  return NextResponse.json({
    comparisons: comparisons.map((c) => ({
      id: c.id,
      tickers: c.tickers,
      metricsTable: c.metricsTable,
      analysis: c.analysis,
      recommendation: c.recommendation,
      createdAt: c.createdAt.toISOString(),
    })),
    total,
  });
}
