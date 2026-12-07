"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

type Pair = {
  chainId?: string; dexId?: string; url?: string; pairAddress?: string;
  baseToken?: { address?: string; name?: string; symbol?: string };
  quoteToken?: { symbol?: string }; priceUsd?: string;
  priceChange?: { h24?: number }; volume?: { h24?: number };
  liquidity?: { usd?: number }; fdv?: number;
  txns?: { h24?: { buys?: number; sells?: number } };
};
type Candle = { time:number; open:number; high:number; low:number; close:number; volume:number };
type Interval = "1m" | "5m" | "15m" | "1h" | "4h" | "1d";
const intervals: Interval[] = ["1m","5m","15m","1h","4h","1d"];
const compact = (n?: number) => {
  if (!Number.isFinite(n)) return "—";
  const value = Number(n);
  return value >= 1e9 ? "$"+(value/1e9).toFixed(2)+"B" : value >= 1e6 ? "$"+(value/1e6).toFixed(2)+"M" : value >= 1e3 ? "$"+(value/1e3).toFixed(1)+"K" : "$"+value.toFixed(value < 1 ? 5 : 2);
};
const price = (n?: number) => Number.isFinite(n) ? "$"+Number(n).toLocaleString(undefined,{maximumSignificantDigits:7}) : "—";

function CandleChart({ candles }: { candles:Candle[] }) {
  const chart = useMemo(() => {
    if (!candles.length) return null;
    const width=820, height=290, left=12, right=74, top=12, bottom=24;
    const values=candles.flatMap(c=>[c.high,c.low]);
    const min=Math.min(...values), max=Math.max(...values), range=max-min || Math.max(max*.01,1);
    const y=(v:number)=>top+(max-v)/range*(height-top-bottom);
    const slot=(width-left-right)/candles.length, body=Math.max(2,slot*.58);
    return { width,height,left,right,top,bottom,min,max,y,slot,body };
  },[candles]);
  if (!chart) return <div className="grid h-[290px] place-items-center text-sm text-slate-500">Candlestick history is not available for this pool yet.</div>;
  const c=chart;
  return <svg viewBox={`0 0 ${c.width} ${c.height}`} role="img" aria-label="Live market OHLCV candlestick chart" className="h-auto w-full overflow-visible">
    {[0,1,2,3].map(i=>{const yy=c.top+i*(c.height-c.top-c.bottom)/3;const val=c.max-i*(c.max-c.min)/3;return <g key={i}><line x1={c.left} x2={c.width-c.right+8} y1={yy} y2={yy} stroke="rgba(148,163,184,.13)" strokeDasharray="3 5"/><text x={c.width-c.right+13} y={yy+4} fill="#8791a5" fontSize="10">{price(val)}</text></g>;})}
    {candles.map((item,i)=>{const x=c.left+i*c.slot+c.slot/2;const up=item.close>=item.open;const color=up?"#34d399":"#fb7185";const top=Math.min(c.y(item.open),c.y(item.close));const h=Math.max(1,Math.abs(c.y(item.open)-c.y(item.close)));return <g key={item.time}><line x1={x} x2={x} y1={c.y(item.high)} y2={c.y(item.low)} stroke={color} strokeWidth="1.2"/><rect x={x-c.body/2} y={top} width={c.body} height={h} rx="1" fill={color}/></g>;})}
  </svg>;
}

export function MarketTerminal() {
  const [query,setQuery]=useState("SOL/USDC");
  const [pairs,setPairs]=useState<Pair[]>([]);
  const [selected,setSelected]=useState<Pair|null>(null);
  const [interval,setInterval]=useState<Interval>("5m");
  const [candles,setCandles]=useState<Candle[]>([]);
  const [busy,setBusy]=useState(false);
  const [chartBusy,setChartBusy]=useState(false);
  const [error,setError]=useState("");
  const [chartError,setChartError]=useState("");
  const [updated,setUpdated]=useState("");

  async function search(term=query) {
    setBusy(true);setError("");setSelected(null);setCandles([]);setChartError("");
    try {
      const response=await fetch("https://api.dexscreener.com/latest/dex/search?q="+encodeURIComponent(term),{cache:"no-store"});
      if(!response.ok) throw new Error("Market search is temporarily unavailable.");
      const data=await response.json();
      const found=(Array.isArray(data?.pairs)?data.pairs:[]).filter((p:Pair)=>p.chainId==="solana"&&p.baseToken?.address&&p.pairAddress).sort((a:Pair,b:Pair)=>Number(b.liquidity?.usd||0)-Number(a.liquidity?.usd||0)).slice(0,20);
      setPairs(found);
      if(!found.length) setError("No Solana markets matched. Try SOL, BONK, JUP or a token mint address.");
      else { setSelected(found[0]);setUpdated(new Date().toLocaleTimeString()); }
    } catch(e) {setPairs([]);setError(e instanceof Error?e.message:"Could not load market data.");}
    finally {setBusy(false);}
  }

  useEffect(()=>{void search("SOL/USDC");},[]);

  useEffect(()=>{
    if(!selected?.pairAddress) return;
    const controller=new AbortController();
    async function loadChart(){
      setChartBusy(true);setChartError("");setCandles([]);
      try{
        const response=await fetch("/api/market/candles?pool="+encodeURIComponent(selected!.pairAddress!)+"&interval="+interval,{cache:"no-store",signal:controller.signal});
        const data=await response.json();
        if(!response.ok) throw new Error(data?.error||"Candlestick data is unavailable.");
        setCandles(Array.isArray(data.candles)?data.candles:[]);
      }catch(e){if(!controller.signal.aborted)setChartError(e instanceof Error?e.message:"Could not load chart.");}
      finally{if(!controller.signal.aborted)setChartBusy(false);}
    }
    void loadChart();
    return ()=>controller.abort();
  },[selected?.pairAddress,interval]);

  const change=Number(selected?.priceChange?.h24||0);
  const totalTx=Number(selected?.txns?.h24?.buys||0)+Number(selected?.txns?.h24?.sells||0);
  const mint=selected?.baseToken?.address||"";
  return <div className="grid gap-5">
    <section className="grid gap-3 sm:grid-cols-3">
      {[{label:"SOLANA MARKETS",value:pairs.length?String(pairs.length):"—",hint:"Markets returned by search"},{label:"24H MARKET VOLUME",value:compact(pairs.reduce((n,p)=>n+Number(p.volume?.h24||0),0)),hint:"Combined search results"},{label:"DATA STATUS",value:updated?"LIVE FEED":"CONNECTING",hint:updated?"Last search "+updated:"Waiting for provider"}].map(item=><div key={item.label} className="rounded-2xl border border-white/10 bg-[#0b0d15] p-4"><p className="text-[10px] font-bold tracking-[.16em] text-slate-500">{item.label}</p><p className="mt-2 text-2xl font-black text-white">{item.value}</p><p className="mt-1 text-xs text-slate-500">{item.hint}</p></div>)}
    </section>
    <section className="rounded-2xl border border-white/10 bg-[#0b0d15] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-bold tracking-[.18em] text-violet-300">NOVA MARKET TERMINAL</p><h2 className="mt-1 text-lg font-bold">Explore Solana markets</h2></div><span className="rounded-full border border-emerald-400/20 px-3 py-1 text-[10px] font-bold text-emerald-300">LIVE MARKET DATA</span></div>
      <form className="mt-4 flex flex-col gap-2 sm:flex-row" onSubmit={e=>{e.preventDefault();void search(query);}}>
        <input value={query} onChange={e=>setQuery(e.target.value)} aria-label="Search token or market" placeholder="Search token, symbol or mint address" className="nova-field flex-1"/>
        <button disabled={busy||query.trim().length<2} className="primary-btn">{busy?"Searching…":"Search markets"}</button>
      </form>
      <div className="mt-3 flex flex-wrap gap-2">{["SOL/USDC","BONK","JUP","WIF","RAY"].map(t=><button key={t} onClick={()=>{setQuery(t);void search(t);}} className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-slate-300 hover:border-violet-300/40">{t}</button>)}</div>
      {error&&<p role="status" className="mt-3 text-sm text-amber-200">{error}</p>}
    </section>
    {selected&&<section className="rounded-2xl border border-white/10 bg-[#0b0d15] p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><p className="text-xs text-slate-500">SELECTED SOLANA MARKET</p><h2 className="mt-1 text-xl font-black">{selected.baseToken?.name||"Token"} <span className="text-sm text-slate-400">{selected.baseToken?.symbol||""}/ {selected.quoteToken?.symbol||"?"}</span></h2><p className="mt-1 break-all text-[10px] text-slate-500">{mint}</p></div>
        <div className="text-right"><p className="text-2xl font-black">{price(Number(selected.priceUsd))}</p><p className={change>=0?"text-xs text-emerald-300":"text-xs text-rose-300"}>{change>=0?"+":""}{change.toFixed(2)}% · 24h</p></div>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">{[{k:"24H VOLUME",v:compact(Number(selected.volume?.h24||0))},{k:"POOL LIQUIDITY",v:compact(Number(selected.liquidity?.usd||0))},{k:"24H TRANSACTIONS",v:totalTx.toLocaleString()},{k:"FDV",v:compact(Number(selected.fdv||0))}].map(s=><div key={s.k} className="rounded-xl bg-white/[.035] p-3"><p className="text-[9px] font-bold tracking-wider text-slate-500">{s.k}</p><p className="mt-1 text-sm font-bold">{s.v}</p></div>)}</div>
      <div className="mt-4"><Link href={`/trade?outputMint=${encodeURIComponent(mint)}&symbol=${encodeURIComponent(selected.baseToken?.symbol||"TOKEN")}`} className="primary-btn inline-flex w-full items-center justify-center sm:w-auto">Get swap quote for {selected.baseToken?.symbol||"this token"} ↗</Link><p className="mt-2 text-[10px] text-slate-500">Opens a read-only SOL-to-token quote. No transaction is submitted.</p></div><div className="mt-5 flex flex-wrap items-center justify-between gap-3"><div><h3 className="font-bold">Price chart</h3><p className="text-[10px] text-slate-500">OHLCV candlesticks · Source: GeckoTerminal</p></div><div className="flex flex-wrap gap-1">{intervals.map(i=><button key={i} onClick={()=>setInterval(i)} aria-pressed={interval===i} className={interval===i?"rounded-lg bg-violet-500 px-3 py-2 text-xs font-bold text-white":"rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-400"}>{i}</button>)}</div></div>
      <div className="mt-3 min-h-[290px] rounded-xl bg-[#080a10] p-2">{chartBusy?<div className="grid h-[290px] place-items-center text-sm text-slate-400">Loading real candlestick data…</div>:chartError?<div role="status" className="grid h-[290px] place-items-center px-5 text-center text-sm text-amber-200">{chartError}</div>:<CandleChart candles={candles}/>}</div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500"><span>Green = candle closed higher · Red = candle closed lower</span>{selected.url&&<a href={selected.url} target="_blank" rel="noreferrer" className="text-cyan-300 underline">Open pool details ↗</a>}</div>
    </section>}
    <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#0b0d15]">
      <div className="flex items-center justify-between p-4"><div><h3 className="font-bold">Market watchlist</h3><p className="text-xs text-slate-500">Search results ranked by reported pool liquidity</p></div><span className="text-[10px] text-slate-500">{pairs.length} markets</span></div>
      <div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left text-xs"><thead className="bg-white/[.035] text-[10px] tracking-wider text-slate-500"><tr><th className="p-3">TOKEN / MINT</th><th className="p-3 text-right">PRICE</th><th className="p-3 text-right">24H CHANGE</th><th className="p-3 text-right">VOLUME</th><th className="p-3 text-right">LIQUIDITY</th></tr></thead><tbody>{pairs.map((p,i)=>{const ch=Number(p.priceChange?.h24||0);return <tr key={p.pairAddress||i} className="border-t border-white/[.06]"><td className="p-3"><button onClick={()=>setSelected(p)} className="text-left"><span className="font-bold text-white">{p.baseToken?.symbol||"TOKEN"}</span><span className="mt-1 block max-w-[210px] truncate text-[10px] text-slate-500">{p.baseToken?.address}</span></button></td><td className="p-3 text-right font-semibold">{price(Number(p.priceUsd))}</td><td className={`p-3 text-right ${ch>=0?"text-emerald-300":"text-rose-300"}`}>{ch>=0?"+":""}{ch.toFixed(2)}%</td><td className="p-3 text-right">{compact(Number(p.volume?.h24||0))}</td><td className="p-3 text-right">{compact(Number(p.liquidity?.usd||0))}</td></tr>;})}</tbody></table></div>
      {!pairs.length&&!busy&&<p className="p-5 text-sm text-slate-500">Search for a token to populate this market table.</p>}
    </section>
    <p className="text-[10px] leading-5 text-slate-500">Market information is provided by DEX Screener and GeckoTerminal. Data may be delayed, incomplete or inaccurate. A chart or liquidity figure is not a safety audit or investment recommendation. NOVA does not execute trades from this screen.</p>
    <div className="flex flex-wrap gap-3 text-xs"><Link href="/trade" className="text-cyan-300 underline">Go to NOVA Swap</Link><Link href="/wallet" className="text-cyan-300 underline">Connect wallet</Link></div>
  </div>;
}
