"use client";
import { useEffect,useState } from "react";
import { supabase } from "@/lib/supabase";
export function ProfileSpace(){
 const [userId,setUserId]=useState("");const [email,setEmail]=useState("");const [username,setUsername]=useState("");const [referral,setReferral]=useState("");const [busy,setBusy]=useState(false);const [notice,setNotice]=useState("");
 useEffect(()=>{let active=true;(async()=>{if(!supabase)return;const {data:{user}}=await supabase.auth.getUser();if(!active||!user)return;setUserId(user.id);setEmail(user.email||"");const {data}=await supabase.from("profiles").select("username,referral_code").eq("id",user.id).maybeSingle();if(active&&data){setUsername(data.username||"");setReferral(data.referral_code||"");}})();return()=>{active=false}},[]);
 async function save(){if(!supabase||!userId)return;const value=username.trim();if(value.length<3||value.length>24){setNotice("Username must be 3–24 characters.");return;}setBusy(true);const {error}=await supabase.from("profiles").update({username:value}).eq("id",userId);setNotice(error?error.message:"Your profile has been updated.");setBusy(false);}
 if(!userId)return <p className="muted text-sm">Sign in to view and update your NOVA profile.</p>;
 return <div className="grid gap-4">
  <div className="rounded-2xl border border-white/10 bg-black/20 p-5"><p className="muted text-xs">Account email</p><p className="mt-1 break-all font-semibold">{email}</p></div>
  <label className="grid gap-2 text-sm text-slate-300">NOVA username<input minLength={3} maxLength={24} value={username} onChange={e=>setUsername(e.target.value)} className="rounded-xl border border-white/10 bg-[#080d19] px-3 py-3 text-white"/></label>
  <button type="button" disabled={busy} onClick={save} className="primary-btn w-full sm:w-auto">{busy?"Saving…":"Save profile"}</button>
  <div className="rounded-2xl border border-white/10 bg-black/20 p-5"><p className="muted text-xs">Your referral code</p><p className="mt-2 font-mono text-xl font-bold tracking-wider text-cyan-200">{referral||"Not available"}</p><button type="button" disabled={!referral} onClick={()=>navigator.clipboard?.writeText(referral)} className="mt-3 rounded-lg border border-white/15 px-3 py-2 text-xs">Copy referral code</button></div>
  {notice&&<p role="status" className="muted text-xs">{notice}</p>}
 </div>;
}
