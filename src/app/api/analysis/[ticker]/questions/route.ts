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
    parseInt(request.nextUrl.searchParams.get("limit") ?? "20", 10),
    50
  );
  const offset = Math.max(
    parseInt(request.nextUrl.searchParams.get("offset") ?? "0", 10),
    0
  );

  const [questions, total] = await Promise.all([
    prisma.stockQuestion.findMany({
      where: { userId: session.user.id, ticker: upperTicker },
      orderBy: { createdAt: "desc" },
      skip: offset,
      take: limit,
    }),
    prisma.stockQuestion.count({
      where: { userId: session.user.id, ticker: upperTicker },
    }),
  ]);

  return NextResponse.json({
    questions: questions.map((q) => ({
      id: q.id,
      question: q.question,
      answer: q.answer,
      priceAtQuestion: q.priceAtQuestion,
      wasHelpful: q.wasHelpful,
      createdAt: q.createdAt.toISOString(),
    })),
    total,
  });
}
