"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityReward } from "@/components/activity-reward";

type Pair = {
  chainId?: string;
  dexId?: string;
  url?: string;
  pairAddress?: string;
  baseToken?: { address?: string; name?: string; symbol?: string };
  quoteToken?: { symbol?: string };
  priceUsd?: string | null;
  priceChange?: { h24?: number };
  volume?: { h24?: number };
  liquidity?: { usd?: number };
  fdv?: number;
  pairCreatedAt?: number;
};

const researchChecks = ["I verified the mint address using an independent source.", "I reviewed pool liquidity and 24-hour trading activity.", "I checked the project links and considered the risk of losing all funds."];

const money = (value?: number | string | null) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return "—";
  if (n >= 1_000_000_000) return "$" + (n / 1_000_000_000).toFixed(2) + "B";
  if (n >= 1_000_000) return "$" + (n / 1_000_000).toFixed(2) + "M";
  if (n >= 1_000) return "$" + (n / 1_000).toFixed(1) + "K";
  return "$" + n.toFixed(n < 1 ? 5 : 2);
};

export function DiscoverSpace() {
  const [query, setQuery] = useState("SOL/USDC");
  const [researchDone, setResearchDone] = useState<boolean[]>([false, false, false]);
  const [submitted, setSubmitted] = useState("SOL/USDC");
  const [refreshKey, setRefreshKey] = useState(0);
  const [pairs, setPairs] = useState<Pair[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshed, setRefreshed] = useState("");

  const load = useCallback(async (term: string, signal?: AbortSignal) => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(
        "https://api.dexscreener.com/latest/dex/search?q=" + encodeURIComponent(term),
        { signal, headers: { Accept: "application/json" }, cache: "no-store" }
      );
      if (!response.ok) throw new Error(response.status === 429 ? "Market data is busy. Please wait a moment and try again." : "Market data is temporarily unavailable.");
      const data = await response.json();
      const solanaPairs = (Array.isArray(data?.pairs) ? data.pairs : [])
        .filter((pair: Pair) => pair.chainId === "solana" && pair.baseToken?.address)
        .sort((a: Pair, b: Pair) => Number(b.liquidity?.usd || 0) - Number(a.liquidity?.usd || 0));
      setPairs(solanaPairs);
      setRefreshed(new Date().toLocaleTimeString());
      if (!solanaPairs.length) setError("No Solana pairs matched that search. Try a token name, symbol or mint address.");
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
      setError(err instanceof Error ? err.message : "Could not load token data.");
      setPairs([]);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void load(submitted, controller.signal);
    return () => controller.abort();
  }, [submitted, refreshKey, load]);

  const researchComplete = researchDone.every(Boolean);

  const uniquePairs = useMemo(() => {
    const seen = new Set<string>();
    return pairs.filter(pair => {
      const address = pair.baseToken?.address || pair.pairAddress || "";
      if (!address || seen.has(address)) return false;
      seen.add(address);
      return true;
    }).slice(0, 20);
  }, [pairs]);

  function search(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const term = query.trim();
    if (term.length >= 2) setSubmitted(term);
  }

  return <div className="grid gap-4">
    <div className="rounded-2xl border border-cyan-300/15 bg-cyan-300/[.05] p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><p className="font-semibold">Solana token explorer</p><p className="muted mt-1 text-xs">Search names, symbols or mint addresses. Market snapshots are supplied by DEX Screener.</p></div>
        <span className="rounded-full border border-cyan-300/20 px-3 py-1 text-[10px] font-semibold tracking-wider text-cyan-200">LIVE DATA</span>
      </div>
      <form onSubmit={search} className="mt-4 flex flex-col gap-2 sm:flex-row">
        <input aria-label="Search Solana tokens" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search SOL, BONK or a mint address" className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#080d19] px-4 py-3 text-sm text-white outline-none focus:border-cyan-300/40"/>
        <button className="primary-btn px-5 py-3" type="submit" disabled={loading || query.trim().length < 2}>Search tokens</button>
      </form>
      <div className="mt-3 flex flex-wrap gap-2 text-xs">
        {["SOL/USDC", "BONK", "JUP", "WIF"].map(term => <button type="button" key={term} onClick={() => {setQuery(term);setSubmitted(term);}} className="rounded-full border border-white/10 px-3 py-1.5 text-slate-300 hover:border-cyan-300/30">{term}</button>)}
      </div>
    </div>

    <div className="flex items-center justify-between gap-3">
      <div><h3 className="font-semibold">Search results</h3><p className="muted text-xs">{refreshed ? "Updated " + refreshed : "Waiting for market data"} · Sorted by pool liquidity</p></div>
      <button type="button" onClick={() => setRefreshKey(v => v + 1)} disabled={loading} className="rounded-xl border border-white/10 px-3 py-2 text-xs text-slate-300 disabled:opacity-40">Refresh</button>
    </div>

    {loading && <div className="rounded-xl border border-white/10 p-5 text-sm text-slate-300">Loading Solana market data…</div>}
    {!loading && error && <div role="status" className="rounded-xl border border-amber-300/20 bg-amber-300/[.05] p-4 text-sm text-amber-100">{error}</div>}
    {!loading && uniquePairs.map((pair, index) => {
      const token = pair.baseToken!;
      const change = Number(pair.priceChange?.h24);
      return <article key={(token.address || "") + (pair.dexId || "") + index} className="rounded-2xl border border-white/10 bg-black/20 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0"><p className="font-semibold">{token.name || "Unknown token"} <span className="muted text-xs">{token.symbol ? "$" + token.symbol : ""}</span></p><p className="muted mt-1 break-all text-[10px]">{token.address}</p></div>
          <div className="text-right"><p className="text-lg font-bold">{money(pair.priceUsd)}</p><p className={"text-xs " + (change >= 0 ? "text-emerald-300" : "text-rose-300")}>{Number.isFinite(change) ? (change > 0 ? "+" : "") + change.toFixed(2) + "% 24h" : "No 24h change data"}</p></div>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/10 pt-3">
          <div><p className="muted text-[10px]">Liquidity</p><p className="mt-1 text-sm font-semibold">{money(pair.liquidity?.usd)}</p></div>
          <div><p className="muted text-[10px]">24h volume</p><p className="mt-1 text-sm font-semibold">{money(pair.volume?.h24)}</p></div>
          <div><p className="muted text-[10px]">Market cap / FDV</p><p className="mt-1 text-sm font-semibold">{money(pair.fdv)}</p></div>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <span className="muted text-[10px]">{pair.dexId || "DEX"} · Solana</span>
          <div className="flex gap-3 text-xs"><a className="text-cyan-200 underline" href={"https://solscan.io/token/" + token.address} target="_blank" rel="noreferrer">View on Solscan</a><a className="text-cyan-200 underline" href={pair.url || "https://dexscreener.com/solana"} target="_blank" rel="noreferrer">Pool details</a></div>
        </div>
      </article>;
    })}

    <div className="rounded-2xl border border-amber-300/15 bg-amber-300/[.04] p-4">
      <p className="text-sm font-semibold text-amber-100">Research warning</p>
      <p className="muted mt-2 text-xs leading-5">This is market information, not investment advice or a token endorsement. Liquidity, prices and token names can be misleading or change quickly. Check the mint address, pool liquidity, holders, contract authorities and official sources yourself. Sponsored visibility or high volume does not prove safety.</p>
      <p className="muted mt-2 text-[10px]">Data source: DEX Screener API. Results are search matches, not a ranked list of safe tokens.</p>
    </div>
    <div className="rounded-2xl border border-violet-300/15 bg-violet-300/[.04] p-5"><p className="font-semibold">Research learning checklist</p><p className="muted mt-1 text-xs">Complete these steps to earn the one-time 5 NOVA Points learning reward. This does not reward buying or selling tokens.</p><div className="mt-4 grid gap-3">{researchChecks.map((item, i) => <label key={item} className="flex items-start gap-3 text-sm text-slate-200"><input type="checkbox" checked={researchDone[i]} onChange={e => setResearchDone(v => v.map((x, j) => j === i ? e.target.checked : x))} className="mt-1 h-4 w-4 accent-violet-400"/><span>{item}</span></label>)}</div><ActivityReward activityKey="discovery_research_checklist" points={5} unlocked={researchComplete} label="Claim research reward"/></div>
  </div>;
}
