import { NextRequest, NextResponse } from "next/server";
import { searchStocks } from "@/lib/services/market-data";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q");

  if (!q || q.length < 1 || q.length > 50) {
    return NextResponse.json(
      { error: "Query parameter 'q' must be 1-50 characters" },
      { status: 400 }
    );
  }

  try {
    const results = await searchStocks(q);
    return NextResponse.json({ results });
  } catch (error) {
    console.error(`Stock search failed for "${q}":`, error);
    return NextResponse.json(
      { error: "Failed to search stocks. Please try again." },
      { status: 500 }
    );
  }
}
