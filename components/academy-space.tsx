"use client";

import { useState } from "react";
import { ActivityReward } from "@/components/activity-reward";

const lessons = [
 {key:"academy_wallet_safety",title:"Wallet safety essentials",description:"Learn how to protect your wallet and avoid common scams.",question:"What should you do with your wallet recovery phrase?",options:["Share it with support","Keep it private and offline","Paste it into a website"],correct:1,points:20,body:"A recovery phrase gives full control of a wallet. NOVA support will never ask you to share it. Keep it private and store it securely offline."},
 {key:"academy_solana_basics",title:"Solana basics",description:"Understand wallets, tokens and transactions on Solana.",question:"Who must approve a transaction from your wallet?",options:["A wallet owner by signing","A NOVA moderator","A token website"],correct:0,points:20,body:"Your wallet owner approves transactions by signing them in the wallet app. Check what you are signing and never approve something you do not understand."}
];

export function AcademySpace(){
 const [answers,setAnswers]=useState<Record<string,number>>({});
 return <div className="grid gap-4">
  <div className="rounded-2xl border border-cyan-300/15 bg-cyan-300/[.05] p-4"><p className="text-sm font-semibold text-cyan-100">Learn and earn NOVA Points</p><p className="muted mt-1 text-xs leading-5">Complete a short knowledge check after each lesson. Each lesson can award points once per account.</p></div>
  {lessons.map(lesson=>{
   const answer=answers[lesson.key];const correct=answer===lesson.correct;
   return <article key={lesson.key} className="rounded-2xl border border-white/10 bg-black/20 p-5">
    <p className="text-[10px] font-bold tracking-[.18em] text-violet-300">LESSON · +{lesson.points} NP</p>
    <h3 className="mt-2 text-lg font-bold">{lesson.title}</h3><p className="muted mt-2 text-sm leading-6">{lesson.body}</p>
    <div className="mt-5"><p className="text-sm font-semibold">{lesson.question}</p><div className="mt-3 grid gap-2">{lesson.options.map((option,index)=><button key={option} type="button" onClick={()=>setAnswers(v=>({...v,[lesson.key]:index}))} className={`rounded-xl border px-3 py-3 text-left text-sm transition ${answer===index?"border-violet-300/50 bg-violet-300/10 text-white":"border-white/10 bg-white/[.02] text-slate-300"}`}>{option}</button>)}</div></div>
    {answer!==undefined&&<p role="status" className={`mt-3 text-xs ${correct?"text-emerald-300":"text-amber-200"}`}>{correct?"Correct. You unlocked this lesson reward.":"Not quite. Review the lesson and try again."}</p>}
    <ActivityReward activityKey={lesson.key} points={lesson.points} unlocked={correct}/>
   </article>;
  })}
 </div>;
}
