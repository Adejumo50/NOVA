"use client";
import { useState } from "react";
import { ActivityReward } from "@/components/activity-reward";
const rules=["Respect other members. No harassment, threats or hate speech.","Never share recovery phrases, private keys, passwords or OTPs.","Do not post fake giveaways, referral spam or guaranteed-profit claims.","Verify links and token details before connecting a wallet."];
export function CommunitySpace(){
 const [accepted,setAccepted]=useState(false);
 return <div className="grid gap-4">
  <div className="rounded-2xl border border-violet-300/15 bg-violet-300/[.05] p-5"><p className="font-semibold">Welcome to the NOVA community</p><p className="muted mt-2 text-sm leading-6">Start with the community safety guide. We will add member discussions, announcements and community events in later releases.</p></div>
  <div className="rounded-2xl border border-white/10 bg-black/20 p-5"><h3 className="font-semibold">Community guidelines</h3><ul className="mt-3 grid gap-3">{rules.map(rule=><li key={rule} className="flex gap-3 text-sm leading-6 text-slate-300"><span className="text-cyan-300">•</span>{rule}</li>)}</ul><label className="mt-5 flex items-start gap-3 border-t border-white/10 pt-4 text-sm text-slate-200"><input type="checkbox" checked={accepted} onChange={e=>setAccepted(e.target.checked)} className="mt-1 h-4 w-4 accent-violet-400"/>I have read and agree to follow these community guidelines.</label><ActivityReward activityKey="community_guidelines" points={5} unlocked={accepted} label="Claim welcome reward"/></div>
 </div>;
}
