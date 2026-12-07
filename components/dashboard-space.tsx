"use client";
import { useEffect,useState } from "react";
import { supabase } from "@/lib/supabase";

type Ledger={id:string;amount:number;reason:string;created_at:string};
export function DashboardSpace(){
 const [signedIn,setSignedIn]=useState(false);const [loading,setLoading]=useState(true);
 const [balance,setBalance]=useState(0);const [ledger,setLedger]=useState<Ledger[]>([]);
 const [claimed,setClaimed]=useState(false);const [notice,setNotice]=useState("");const [busy,setBusy]=useState(false);
 async function refresh(userId:string){
  if(!supabase)return;
  const [l,c]=await Promise.all([
   supabase.from("points_ledger").select("id,amount,reason,created_at").eq("user_id",userId).order("created_at",{ascending:false}).limit(20),
   supabase.from("check_ins").select("id").eq("user_id",userId).eq("claimed_on",new Date().toISOString().slice(0,10)).maybeSingle()
  ]);
  setLedger((l.data||[]) as Ledger[]);setBalance((l.data||[]).reduce((sum,row)=>sum+row.amount,0));setClaimed(!!c.data);
 }
 useEffect(()=>{let active=true;(async()=>{if(!supabase){setLoading(false);return;}const {data:{user}}=await supabase.auth.getUser();if(!active)return;if(user){setSignedIn(true);await refresh(user.id);}setLoading(false);})();return()=>{active=false}},[]);
 async function claim(){if(!supabase)return;setBusy(true);const {data,error}=await supabase.rpc("claim_daily_check_in");if(error)setNotice(error.message);else{const row=Array.isArray(data)?data[0]:data;setNotice(row.message||"Check-in updated.");setClaimed(!!row.claimed);const {data:{user}}=await supabase.auth.getUser();if(user)await refresh(user.id);}setBusy(false);}
 if(loading)return <p className="muted text-sm">Loading your dashboard…</p>;
 if(!signedIn)return <p className="muted text-sm">Sign in to see your NOVA balance and activity history.</p>;
 return <div className="grid gap-4">
  <div className="rounded-2xl border border-violet-300/20 bg-violet-300/[.06] p-5"><p className="muted text-xs font-semibold tracking-wider">YOUR NOVA POINTS</p><p className="mt-2 text-4xl font-black">{balance.toLocaleString()} <span className="text-base text-slate-400">NP</span></p><p className="muted mt-2 text-xs">Participation points only. Not cryptocurrency or cash.</p></div>
  <div className="rounded-2xl border border-white/10 bg-black/20 p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="font-semibold">Daily check-in</h3><p className="muted mt-1 text-xs">Earn 20 NP once per UTC day.</p></div><button type="button" onClick={claim} disabled={claimed||busy} className="primary-btn">{claimed?"Claimed today":busy?"Saving…":"Claim +20 NP"}</button></div>{notice&&<p role="status" className="muted mt-3 text-xs">{notice}</p>}</div>
  <div><h3 className="mb-3 font-semibold">Recent points activity</h3>{ledger.length===0?<p className="muted text-sm">No points activity yet. Complete a quest or lesson to get started.</p>:<div className="grid gap-2">{ledger.map(row=><div key={row.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-black/20 p-3"><div><p className="text-sm font-medium capitalize">{row.reason.replaceAll("_"," ")}</p><p className="muted mt-1 text-[11px]">{new Date(row.created_at).toLocaleString()}</p></div><span className={row.amount>0?"font-bold text-emerald-300":"font-bold text-rose-300"}>{row.amount>0?"+":""}{row.amount} NP</span></div>)}</div>}</div>
 </div>;
}
