"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";


type JupiterQuote = {
  outAmount?: string;
  router?: string;
  feeBps?: number;
  priceImpactPct?: string;
};

function JupiterQuotePreview() {
  const [amount, setAmount] = useState("0.1");
  const [quote, setQuote] = useState<JupiterQuote | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function getQuote() {
    const sol = Number(amount);
    if (!Number.isFinite(sol) || sol <= 0 || sol > 10) {
      setError("Enter an amount from 0.001 to 10 SOL.");
      return;
    }
    setBusy(true); setError(""); setQuote(null);
    try {
      const params = new URLSearchParams({
        inputMint: "So11111111111111111111111111111111111111112",
        outputMint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
        amount: String(Math.round(sol * 1_000_000_000))
      });
      const response = await fetch("https://api.jup.ag/swap/v2/order?" + params.toString(), {
        headers: { Accept: "application/json" }, cache: "no-store"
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
    <div className="flex flex-wrap items-center justify-between gap-2"><div><p className="font-semibold">Live SOL → USDC quote</p><p className="muted mt-1 text-xs">Read-only price preview from Jupiter Swap API V2</p></div><span className="rounded-full border border-cyan-300/20 px-3 py-1 text-[10px] font-semibold text-cyan-200">QUOTE ONLY</span></div>
    <label className="mt-4 grid gap-2 text-xs text-slate-300">Amount in SOL<input type="number" min="0.001" max="10" step="0.001" value={amount} onChange={e => setAmount(e.target.value)} className="nova-field rounded-xl border border-white/10 bg-[#080d19] px-3 py-3 text-sm text-white"/></label>
    <button type="button" onClick={getQuote} disabled={busy} className="primary-btn mt-3 w-full disabled:opacity-40">{busy ? "Getting quote…" : "Get live swap quote"}</button>
    {error && <p role="status" className="mt-3 text-xs text-amber-200">{error}</p>}
    {quote && <div className="mt-4 rounded-xl border border-white/10 bg-black/20 p-4"><p className="muted text-xs">Estimated output</p><p className="mt-1 text-2xl font-black">{(Number(quote.outAmount) / 1_000_000).toLocaleString(undefined, {maximumFractionDigits: 4})} USDC</p><div className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-slate-300"><span>Route: {quote.router || "Jupiter"}</span><span>Jupiter fee: {typeof quote.feeBps === "number" ? quote.feeBps + " bps" : "Shown in route details"}</span></div></div>}
    <p className="muted mt-3 text-[10px] leading-5">This only requests a quote. It does not create a transaction, connect your wallet, request a signature or move funds. Quotes can change before execution. Keyless quote access is rate-limited by Jupiter.</p>
  </section>;
}

export function TradePractice(){
 const [side,setSide]=useState<"buy"|"sell">("buy");
 const [units,setUnits]=useState(1);
 const [completed,setCompleted]=useState(false);
 const [virtualCash,setVirtualCash]=useState(10000);
 const [virtualTokens,setVirtualTokens]=useState(0);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState("");
 const price=100;
 async function executePractice(){
  if(completed||busy)return;
  if(!supabase){setMessage("Sign in to record your practice trade.");return;}
  const {data:{user}}=await supabase.auth.getUser();
  if(!user){setMessage("Sign in to record your practice trade.");return;}
  const amount=units*price;
  if(side==="buy"&&amount>virtualCash)return;
  if(side==="sell"&&units>virtualTokens)return;
  setBusy(true);setMessage("");
  const {data,error}=await supabase.rpc("record_nova_paper_trade",{p_side:side,p_quantity:units});
  if(error){setMessage(error.message);setBusy(false);return;}
  const row=Array.isArray(data)?data[0]:data;
  if(side==="buy"){setVirtualCash(v=>v-amount);setVirtualTokens(v=>v+units);}
  else{setVirtualCash(v=>v+amount);setVirtualTokens(v=>v-units);}
  setCompleted(true);setMessage(row?.message||"Practice trade recorded.");setBusy(false);
 }
 return <div className="grid gap-4">
  <div className="rounded-2xl border border-amber-300/20 bg-amber-300/[.06] p-4"><p className="text-sm font-semibold text-amber-100">Practice mode · No real money</p><p className="muted mt-1 text-xs leading-5">This is a learning simulator with fictional NOVA demo units and a fixed example price. It does not connect to a wallet, market or exchange.</p></div>
  <div className="grid grid-cols-2 gap-3"><div className="rounded-xl border border-white/10 bg-black/20 p-4"><p className="muted text-xs">Virtual cash</p><p className="mt-2 text-xl font-bold">{virtualCash.toLocaleString()} demo credits</p></div><div className="rounded-xl border border-white/10 bg-black/20 p-4"><p className="muted text-xs">Demo tokens</p><p className="mt-2 text-xl font-bold">{virtualTokens}</p></div></div>
  <div className="rounded-2xl border border-white/10 bg-black/20 p-5">
   <p className="muted text-xs">Example token price</p><p className="mt-1 text-2xl font-black">100 demo credits</p>
   <div className="mt-4 grid grid-cols-2 gap-2"><button type="button" onClick={()=>setSide("buy")} className={`rounded-xl border py-3 text-sm font-semibold ${side==="buy"?"border-emerald-300/40 bg-emerald-300/10 text-emerald-200":"border-white/10 text-slate-300"}`}>Practice buy</button><button type="button" onClick={()=>setSide("sell")} className={`rounded-xl border py-3 text-sm font-semibold ${side==="sell"?"border-rose-300/40 bg-rose-300/10 text-rose-200":"border-white/10 text-slate-300"}`}>Practice sell</button></div>
   <label className="mt-4 grid gap-2 text-sm text-slate-300">Demo token quantity<input type="number" min="1" max="10" value={units} onChange={e=>setUnits(Math.max(1,Math.min(10,Number(e.target.value)||1)))} className="nova-field rounded-xl border border-white/10 bg-[#080d19] px-3 py-3 text-white"/></label>
   <p className="muted mt-3 text-xs">Estimated practice total: {(units*price).toLocaleString()} demo credits</p>
   <button type="button" disabled={completed||busy||(side==="buy"&&units*price>virtualCash)||(side==="sell"&&units>virtualTokens)} onClick={executePractice} className="primary-btn mt-4 w-full disabled:opacity-40">{busy?"Recording…":completed?"Practice trade completed":side==="buy"?"Complete demo buy":"Complete demo sell"}</button>
   {message&&<p role="status" className="mt-3 text-xs text-emerald-300">{message}</p>}
  </div>
  <div className="rounded-2xl border border-violet-300/15 bg-violet-300/[.04] p-5"><p className="font-semibold">Practice trade reward</p><p className="muted mt-2 text-sm">Earn 10 NOVA Points once for your first recorded educational simulation, not for spending real money.</p></div>
 </div>;
}
