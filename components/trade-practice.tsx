"use client";

import { useState } from "react";

type JupiterQuote = {
  outAmount?: string;
  router?: string;
  feeBps?: number;
};

function JupiterQuotePreview() {
  const [amount, setAmount] = useState("0.1");
  const [quote, setQuote] = useState<JupiterQuote | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function getQuote() {
    const sol = Number(amount);
    if (!Number.isFinite(sol) || sol < 0.001 || sol > 10) {
      setError("Enter an amount from 0.001 to 10 SOL.");
      return;
    }
    setBusy(true);
    setError("");
    setQuote(null);
    try {
      const params = new URLSearchParams({
        inputMint: "So11111111111111111111111111111111111111112",
        outputMint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
        amount: String(Math.round(sol * 1_000_000_000))
      });
      const response = await fetch("https://api.jup.ag/swap/v2/order?" + params.toString(), {
        headers: { Accept: "application/json" },
        cache: "no-store"
      });
      const data = await response.json();
      if (!response.ok || data?.error) throw new Error(data?.error || "Jupiter quote is temporarily unavailable. Try again shortly.");
      if (!data?.outAmount) throw new Error("No swap route was found for this amount.");
      setQuote(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not retrieve a quote.");
    } finally {
      setBusy(false);
    }
  }

  return <section className="nova-swap-panel rounded-2xl border border-cyan-300/15 bg-cyan-300/[.05] p-5">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div><p className="font-semibold">Live SOL → USDC quote</p><p className="muted mt-1 text-xs">Read-only price preview from Jupiter Swap API V2</p></div>
      <span className="rounded-full border border-cyan-300/20 px-3 py-1 text-[10px] font-semibold text-cyan-200">QUOTE ONLY</span>
    </div>
    <label className="mt-4 grid gap-2 text-xs text-slate-300">Amount in SOL
      <input type="number" min="0.001" max="10" step="0.001" value={amount} onChange={e => setAmount(e.target.value)} className="nova-field rounded-xl border border-white/10 bg-[#080d19] px-3 py-3 text-sm text-white"/>
    </label>
    <button type="button" onClick={getQuote} disabled={busy} className="primary-btn mt-3 w-full disabled:opacity-40">{busy ? "Getting quote…" : "Get live swap quote"}</button>
    {error && <p role="status" className="mt-3 text-xs text-amber-200">{error}</p>}
    {quote && <div className="mt-4 rounded-xl border border-white/10 bg-black/20 p-4">
      <p className="muted text-xs">Estimated output</p>
      <p className="mt-1 text-2xl font-black">{(Number(quote.outAmount) / 1_000_000).toLocaleString(undefined, { maximumFractionDigits: 4 })} USDC</p>
      <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-slate-300"><span>Route: {quote.router || "Jupiter"}</span><span>Jupiter fee: {typeof quote.feeBps === "number" ? quote.feeBps + " bps" : "Shown in route details"}</span></div>
    </div>}
    <p className="muted mt-3 text-[10px] leading-5">A quote is not a trade. This screen does not sign or submit a transaction and does not move funds. Real swaps will be enabled only after wallet signing, transaction verification and failure handling are implemented and tested.</p>
  </section>;
}

export function TradePractice() {
  return <div className="grid gap-4">
    <div className="rounded-2xl border border-amber-300/20 bg-amber-300/[.06] p-4">
      <p className="text-sm font-semibold text-amber-100">Real-activity policy</p>
      <p className="muted mt-1 text-xs leading-5">NOVA no longer displays fictional balances, invented token prices or pretend completed trades. Your wallet and its actual on-chain balances will be used when real swap execution is ready.</p>
    </div>
    <JupiterQuotePreview />
  </div>;
}
