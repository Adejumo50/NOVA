import { NextRequest, NextResponse } from "next/server";

const intervals: Record<string, { timeframe: string; aggregate: number }> = {
  "1m": { timeframe: "minute", aggregate: 1 },
  "5m": { timeframe: "minute", aggregate: 5 },
  "15m": { timeframe: "minute", aggregate: 15 },
  "1h": { timeframe: "hour", aggregate: 1 },
  "4h": { timeframe: "hour", aggregate: 4 },
  "1d": { timeframe: "day", aggregate: 1 },
};

export async function GET(request: NextRequest) {
  const pool = request.nextUrl.searchParams.get("pool") || "";
  const interval = request.nextUrl.searchParams.get("interval") || "5m";
  const selected = intervals[interval];
  // Solana pool addresses use base58 characters and are 32–48 characters long.
  if (!/^[1-9A-HJ-NP-Za-km-z]{32,48}$/.test(pool) || !selected) {
    return NextResponse.json({ error: "A valid Solana pool and chart interval are required." }, { status: 400 });
  }

  const url = new URL(`https://api.geckoterminal.com/api/v2/networks/solana/pools/${pool}/ohlcv/${selected.timeframe}`);
  url.searchParams.set("aggregate", String(selected.aggregate));
  url.searchParams.set("limit", "120");
  url.searchParams.set("currency", "usd");
  url.searchParams.set("token", "base");

  try {
    const response = await fetch(url, {
      headers: { Accept: "application/json;version=20230203" },
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) {
      return NextResponse.json(
        { error: response.status === 429 ? "Chart provider rate limit reached. Please wait before refreshing." : "Candlestick data is temporarily unavailable for this pool." },
        { status: response.status === 429 ? 429 : 502 }
      );
    }
    const payload = await response.json();
    const rows = payload?.data?.attributes?.ohlcv_list;
    if (!Array.isArray(rows)) return NextResponse.json({ error: "No candlestick history is available for this pool yet." }, { status: 404 });
    const candles = rows
      .filter((row: unknown) => Array.isArray(row) && row.length >= 6 && row.slice(0, 6).every((v: unknown) => Number.isFinite(Number(v))))
      .map((row: number[]) => ({ time: Number(row[0]), open: Number(row[1]), high: Number(row[2]), low: Number(row[3]), close: Number(row[4]), volume: Number(row[5]) }))
      .reverse();
    return NextResponse.json({ candles, source: "GeckoTerminal", updatedAt: new Date().toISOString() }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Unable to reach the chart data provider. Please try again." }, { status: 502 });
  }
}
