import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { fetchNewsForTicker } from "@/lib/services/news";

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

  try {
    const result = await fetchNewsForTicker(upperTicker, limit, offset);
    return NextResponse.json(result);
  } catch (error) {
    console.error(`Failed to fetch news for ${upperTicker}:`, error);
    return NextResponse.json(
      { error: "Failed to fetch news" },
      { status: 500 }
    );
  }
}
