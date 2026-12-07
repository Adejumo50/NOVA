"use client";

import { useState } from "react";
import { ActivityReward } from "@/components/activity-reward";

const checks=["I checked the token's official website and contract address.","I reviewed liquidity and trading activity.","I considered volatility and the possibility of losing money."];

export function DiscoverSpace(){
 const [done,setDone]=useState<boolean[]>([false,false,false]);
 const complete=done.every(Boolean);
 return <div className="grid gap-4">
  <div className="rounded-2xl border border-cyan-300/15 bg-cyan-300/[.05] p-5"><p className="font-semibold">Token research checklist</p><p className="muted mt-2 text-sm leading-6">Use this checklist to practise careful research before interacting with any token. Completing it earns a small learning reward, not a reward for buying a token.</p>
   <div className="mt-4 grid gap-3">{checks.map((item,i)=><label key={item} className="flex items-start gap-3 text-sm text-slate-200"><input type="checkbox" checked={done[i]} onChange={e=>setDone(v=>v.map((x,j)=>j===i?e.target.checked:x))} className="mt-1 h-4 w-4 accent-violet-400"/><span>{item}</span></label>)}</div>
   <ActivityReward activityKey="discovery_research_checklist" points={5} unlocked={complete} label="Claim research reward"/>
  </div>
  <p className="muted text-xs leading-5">Live token search, prices and liquidity data are not connected yet. This page does not recommend or endorse any token. Never rely on a token name or logo alone to verify a project.</p>
 </div>;
}
