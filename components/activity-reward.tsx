"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Props = { activityKey: string; points: number; unlocked: boolean; label?: string };

export function ActivityReward({activityKey,points,unlocked,label="Claim NOVA Points"}:Props) {
  const [userId,setUserId] = useState<string|null>(null);
  const [claimed,setClaimed] = useState(false);
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      if (!supabase) return;
      const {data} = await supabase.auth.getUser();
      if (!active || !data.user) return;
      setUserId(data.user.id);
      const {data:claim} = await supabase.from("activity_claims").select("id").eq("user_id",data.user.id).eq("activity_key",activityKey).maybeSingle();
      if (active && claim) setClaimed(true);
    }
    load();
    return () => { active = false; };
  },[activityKey]);

  async function claim() {
    if (!supabase || !userId) { setMessage("Sign in to save your progress and earn points."); return; }
    if (!unlocked || claimed || busy) return;
    setBusy(true); setMessage("");
    const {data,error} = await supabase.rpc("claim_nova_activity",{p_activity_key:activityKey});
    if (error) setMessage(error.message);
    else {
      const result = Array.isArray(data) ? data[0] : data;
      setClaimed(!result?.claimed ? claimed : true);
      setMessage(result?.message || "Your activity has been recorded.");
    }
    setBusy(false);
  }

  return <div className="mt-4">
    <button type="button" onClick={claim} disabled={!unlocked || claimed || busy} className="primary-btn w-full sm:w-auto">
      {busy ? "Saving…" : claimed ? "Points already claimed" : label + " · +" + points + " NP"}
    </button>
    {message && <p role="status" className="muted mt-2 text-xs">{message}</p>}
    {!unlocked && !claimed && <p className="muted mt-2 text-xs">Complete the activity above to unlock this reward.</p>}
  </div>;
}
