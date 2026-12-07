"use client";

import { useEffect,useState } from "react";
import { supabase } from "@/lib/supabase";

type Quest = {id:string;title:string;description:string;reward_points:number};
type Submission = {quest_id:string;status:string};

export function EarnSpace() {
 const [quests,setQuests]=useState<Quest[]>([]);
 const [submissions,setSubmissions]=useState<Submission[]>([]);
 const [evidence,setEvidence]=useState<Record<string,string>>({});
 const [signedIn,setSignedIn]=useState(false);
 const [loading,setLoading]=useState(true);
 const [busy,setBusy]=useState<string|null>(null);
 const [notice,setNotice]=useState("");

 useEffect(()=>{let active=true;(async()=>{
  if(!supabase){setLoading(false);return;}
  const {data:{user}}=await supabase.auth.getUser();
  if(!active)return;
  if(!user){setLoading(false);return;}
  setSignedIn(true);
  const [q,s]=await Promise.all([
   supabase.from("quests").select("id,title,description,reward_points").eq("status","active").order("created_at",{ascending:false}),
   supabase.from("quest_completions").select("quest_id,status").eq("user_id",user.id)
  ]);
  if(!active)return;
  setQuests((q.data||[]) as Quest[]);setSubmissions((s.data||[]) as Submission[]);setLoading(false);
 })();return()=>{active=false}},[]);

 async function submit(id:string){
  if(!supabase)return;
  const proof=(evidence[id]||"").trim();
  if(proof.length<5){setNotice("Please describe what you completed or add an evidence link.");return;}
  setBusy(id);setNotice("");
  const {data,error}=await supabase.rpc("submit_nova_quest",{p_quest_id:id,p_evidence:proof});
  if(error)setNotice(error.message);
  else {const row=Array.isArray(data)?data[0]:data;setSubmissions(rows=>[...rows.filter(x=>x.quest_id!==id),{quest_id:id,status:row.completion_status}]);setNotice(row.message||"Quest submitted.");}
  setBusy(null);
 }

 if(loading)return <p className="muted text-sm">Loading available quests…</p>;
 if(!signedIn)return <p className="muted text-sm">Sign in to see quests, submit evidence and collect approved NOVA Points.</p>;
 return <div className="grid gap-4">
  {notice&&<p role="status" className="rounded-xl border border-violet-300/20 bg-violet-300/10 p-3 text-sm text-violet-100">{notice}</p>}
  {quests.length===0?<div className="rounded-2xl border border-white/10 bg-black/20 p-5"><h3 className="font-semibold">No active quests right now</h3><p className="muted mt-2 text-sm">New tasks will appear here when the NOVA team publishes them.</p></div>:quests.map(q=>{
   const sub=submissions.find(x=>x.quest_id===q.id);
   return <article key={q.id} className="rounded-2xl border border-white/10 bg-black/20 p-5">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-bold">{q.title}</h3><p className="muted mt-2 text-sm leading-6">{q.description}</p></div><span className="whitespace-nowrap text-sm font-bold text-cyan-200">+{q.reward_points} NP</span></div>
    {sub?<p className="mt-4 rounded-xl bg-white/[.05] p-3 text-sm text-slate-300">Status: <strong>{sub.status}</strong>{sub.status==="pending"?" · Waiting for review":sub.status==="approved"?" · Points approved":" · Contact the NOVA team if you need help"}</p>:<div className="mt-4 grid gap-3"><textarea rows={3} maxLength={2000} value={evidence[q.id]||""} onChange={e=>setEvidence(v=>({...v,[q.id]:e.target.value}))} placeholder="Describe your completed task or paste evidence…" className="w-full rounded-xl border border-white/10 bg-[#080d19] px-3 py-3 text-sm text-white outline-none focus:border-violet-400"/><button type="button" disabled={!!busy} onClick={()=>submit(q.id)} className="primary-btn w-full sm:w-auto">{busy===q.id?"Submitting…":"Submit for review"}</button></div>}
   </article>
  })}
 </div>;
}
