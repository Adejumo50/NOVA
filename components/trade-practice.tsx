"use client";

import { useState } from "react";
import { ActivityReward } from "@/components/activity-reward";

export function TradePractice(){
 const [side,setSide]=useState<"buy"|"sell">("buy");
 const [units,setUnits]=useState(1);
 const [completed,setCompleted]=useState(false);
 const [virtualCash,setVirtualCash]=useState(10000);
 const [virtualTokens,setVirtualTokens]=useState(0);
 const price=100;
 function executePractice(){
  if(completed)return;
  const amount=units*price;
  if(side==="buy"&&amount<=virtualCash){setVirtualCash(v=>v-amount);setVirtualTokens(v=>v+units);setCompleted(true);}
  else if(side==="sell"&&units<=virtualTokens){setVirtualCash(v=>v+amount);setVirtualTokens(v=>v-units);setCompleted(true);}
 }
 return <div className="grid gap-4">
  <div className="rounded-2xl border border-amber-300/20 bg-amber-300/[.06] p-4"><p className="text-sm font-semibold text-amber-100">Practice mode · No real money</p><p className="muted mt-1 text-xs leading-5">This is a learning simulator with fictional NOVA demo units and a fixed example price. It does not connect to a wallet, market or exchange.</p></div>
  <div className="grid grid-cols-2 gap-3"><div className="rounded-xl border border-white/10 bg-black/20 p-4"><p className="muted text-xs">Virtual cash</p><p className="mt-2 text-xl font-bold">{virtualCash.toLocaleString()} demo credits</p></div><div className="rounded-xl border border-white/10 bg-black/20 p-4"><p className="muted text-xs">Demo tokens</p><p className="mt-2 text-xl font-bold">{virtualTokens}</p></div></div>
  <div className="rounded-2xl border border-white/10 bg-black/20 p-5">
   <p className="muted text-xs">Example token price</p><p className="mt-1 text-2xl font-black">100 demo credits</p>
   <div className="mt-4 grid grid-cols-2 gap-2"><button type="button" onClick={()=>setSide("buy")} className={`rounded-xl border py-3 text-sm font-semibold ${side==="buy"?"border-emerald-300/40 bg-emerald-300/10 text-emerald-200":"border-white/10 text-slate-300"}`}>Practice buy</button><button type="button" onClick={()=>setSide("sell")} className={`rounded-xl border py-3 text-sm font-semibold ${side==="sell"?"border-rose-300/40 bg-rose-300/10 text-rose-200":"border-white/10 text-slate-300"}`}>Practice sell</button></div>
   <label className="mt-4 grid gap-2 text-sm text-slate-300">Demo token quantity<input type="number" min="1" max="10" value={units} onChange={e=>setUnits(Math.max(1,Math.min(10,Number(e.target.value)||1)))} className="rounded-xl border border-white/10 bg-[#080d19] px-3 py-3 text-white"/></label>
   <p className="muted mt-3 text-xs">Estimated practice total: {(units*price).toLocaleString()} demo credits</p>
   <button type="button" disabled={completed||(side==="buy"&&units*price>virtualCash)||(side==="sell"&&units>virtualTokens)} onClick={executePractice} className="primary-btn mt-4 w-full disabled:opacity-40">{completed?"Practice trade completed":side==="buy"?"Complete demo buy":"Complete demo sell"}</button>
   {completed&&<p className="mt-3 text-xs text-emerald-300">Practice trade recorded on this screen. No blockchain transaction was made.</p>}
  </div>
  <div className="rounded-2xl border border-violet-300/15 bg-violet-300/[.04] p-5"><p className="font-semibold">First practice trade reward</p><p className="muted mt-2 text-sm">Earn 10 NOVA Points once for completing this educational simulation, not for spending real money.</p><ActivityReward activityKey="paper_trade_first" points={10} unlocked={completed} label="Claim practice reward"/></div>
 </div>;
}
