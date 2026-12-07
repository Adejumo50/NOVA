"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

type JupiterQuote={outAmount?:string;router?:string;feeBps?:number};
const SOL_MINT="So11111111111111111111111111111111111111112";
const USDC_MINT="EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";

function JupiterQuotePreview(){
 const params=useSearchParams();
 const outputMint=params.get("outputMint")||USDC_MINT;
 const outputSymbol=params.get("symbol")||"USDC";
 const [amount,setAmount]=useState("0.1");
 const [decimals,setDecimals]=useState(outputMint===USDC_MINT?6:0);
 const [quote,setQuote]=useState<JupiterQuote|null>(null);
 const [busy,setBusy]=useState(false);
 const [metaBusy,setMetaBusy]=useState(false);
 const [error,setError]=useState("");
 const [metaError,setMetaError]=useState("");

 useEffect(()=>{
  let active=true;
  setQuote(null);setError("");setMetaError("");
  if(outputMint===USDC_MINT){setDecimals(6);return ()=>{active=false;};}
  setMetaBusy(true);
  fetch("/api/market/token-decimals?mint="+encodeURIComponent(outputMint),{cache:"no-store"})
   .then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error||"Could not verify token decimals.");return d;})
   .then(d=>{if(active)setDecimals(d.decimals);})
   .catch(e=>{if(active)setMetaError(e instanceof Error?e.message:"Token metadata unavailable.");})
   .finally(()=>{if(active)setMetaBusy(false);});
  return ()=>{active=false;};
 },[outputMint]);

 async function getQuote(){
  const sol=Number(amount);
  if(!Number.isFinite(sol)||sol<0.001||sol>10){setError("Enter an amount from 0.001 to 10 SOL.");return;}
  if(metaBusy||metaError){setError("Token precision must be verified before requesting a quote.");return;}
  setBusy(true);setError("");setQuote(null);
  try{
   const q=new URLSearchParams({inputMint:SOL_MINT,outputMint,amount:String(Math.round(sol*1_000_000_000))});
   const response=await fetch("https://api.jup.ag/swap/v2/order?"+q.toString(),{headers:{Accept:"application/json"},cache:"no-store"});
   const data=await response.json();
   if(!response.ok||data?.error)throw new Error(data?.error||"Jupiter quote is temporarily unavailable.");
   if(!data?.outAmount)throw new Error("No swap route was found for this token and amount.");
   setQuote(data);
  }catch(e){setError(e instanceof Error?e.message:"Could not retrieve a quote.");}
  finally{setBusy(false);}
 }
 return <section className="nova-swap-panel rounded-2xl border border-cyan-300/15 bg-cyan-300/[.05] p-5">
  <div className="flex flex-wrap items-center justify-between gap-2"><div><p className="font-semibold">Live SOL → {outputSymbol} quote</p><p className="muted mt-1 text-xs">Read-only quote from Jupiter Swap API V2</p></div><span className="rounded-full border border-cyan-300/20 px-3 py-1 text-[10px] font-semibold text-cyan-200">QUOTE ONLY</span></div>
  {outputMint!==USDC_MINT&&<div className="mt-3 break-all rounded-lg bg-black/20 p-3 text-[10px] text-slate-400">Selected token mint: {outputMint}</div>}
  <label className="mt-4 grid gap-2 text-xs text-slate-300">Amount in SOL<input type="number" min="0.001" max="10" step="0.001" value={amount} onChange={e=>setAmount(e.target.value)} className="nova-field rounded-xl border border-white/10 bg-[#080d19] px-3 py-3 text-sm text-white"/></label>
  {metaBusy&&<p className="mt-2 text-xs text-slate-400">Verifying token precision on Solana…</p>}
  {metaError&&<p role="status" className="mt-2 text-xs text-amber-200">{metaError}</p>}
  <button type="button" onClick={getQuote} disabled={busy||metaBusy||!!metaError} className="primary-btn mt-3 w-full disabled:opacity-40">{busy?"Getting quote…":"Get live swap quote"}</button>
  {error&&<p role="status" className="mt-3 text-xs text-amber-200">{error}</p>}
  {quote&&<div className="mt-4 rounded-xl border border-white/10 bg-black/20 p-4"><p className="muted text-xs">Estimated output (not guaranteed)</p><p className="mt-1 break-words text-2xl font-black">{(Number(quote.outAmount)/Math.pow(10,decimals)).toLocaleString(undefined,{maximumFractionDigits:Math.min(decimals,8)})} {outputSymbol}</p><div className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-slate-300"><span>Route: {quote.router||"Jupiter"}</span><span>Jupiter fee: {typeof quote.feeBps==="number"?quote.feeBps+" bps":"Shown in route details"}</span></div></div>}
  <p className="muted mt-3 text-[10px] leading-5">A quote is not a trade. This screen does not sign or submit transactions or move funds. Verify token identity and risks independently. Real swaps require wallet signing, transaction verification and failure handling.</p>
 </section>;
}
export function TradePractice(){return <div className="grid gap-4"><div className="rounded-2xl border border-amber-300/20 bg-amber-300/[.06] p-4"><p className="text-sm font-semibold text-amber-100">Real-activity policy</p><p className="muted mt-1 text-xs leading-5">NOVA displays provider-reported market data and live quotes only. It does not show fictional balances or pretend completed trades.</p></div><JupiterQuotePreview/></div>;}
