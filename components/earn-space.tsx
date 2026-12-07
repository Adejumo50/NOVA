"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, RefreshCw, Target } from "lucide-react";
import { supabase } from "@/lib/supabase";

type Quest = { id: string; title: string; description: string; reward_points: number };
type Submission = { quest_id: string; status: string };

export function EarnSpace() {
  const [quests, setQuests] = useState<Quest[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [evidence, setEvidence] = useState<Record<string, string>>({});
  const [signedIn, setSignedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [loadError, setLoadError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!supabase) { setLoadError("The NOVA account service is not configured."); setLoading(false); return; }
    setRefreshing(true); setLoadError("");
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!user) { setSignedIn(false); setQuests([]); setSubmissions([]); return; }
      setSignedIn(true);
      const [questResult, submissionResult] = await Promise.all([
        supabase.from("quests").select("id,title,description,reward_points").eq("status", "active").order("created_at", { ascending: false }),
        supabase.from("quest_completions").select("quest_id,status").eq("user_id", user.id)
      ]);
      if (questResult.error || submissionResult.error) throw new Error("Quest information is temporarily unavailable. Please refresh.");
      setQuests((questResult.data || []) as Quest[]);
      setSubmissions((submissionResult.data || []) as Submission[]);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "We could not load quests. Please try again.");
    } finally {
      setRefreshing(false); setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function submit(id: string) {
    if (!supabase || busy) return;
    const proof = (evidence[id] || "").trim();
    if (proof.length < 5) { setNotice("Please describe what you completed or add an evidence link."); return; }
    setBusy(id); setNotice("");
    const { data, error } = await supabase.rpc("submit_nova_quest", { p_quest_id: id, p_evidence: proof });
    if (error) setNotice("We could not submit this quest. Please check your evidence and try again.");
    else {
      const row = Array.isArray(data) ? data[0] : data;
      setSubmissions(rows => [...rows.filter(item => item.quest_id !== id), { quest_id: id, status: row.completion_status }]);
      setNotice(row.message || "Quest submitted for review.");
    }
    setBusy(null);
  }

  if (loading) return <div className="muted flex items-center gap-3 text-sm"><span className="h-4 w-4 animate-spin rounded-full border-2 border-violet-300/20 border-t-violet-300"/> Loading available quests…</div>;
  if (!signedIn) return <div className="rounded-2xl border border-white/10 bg-black/20 p-5"><Target size={20} className="text-violet-200"/><h3 className="mt-3 font-semibold">Join the NOVA missions</h3><p className="muted mt-2 text-sm">Sign in to view active quests, submit evidence and collect approved NOVA Points.</p><Link href="/#join-nova" className="primary-btn mt-4 no-underline">Sign in to NOVA <ArrowUpRight size={15}/></Link>{loadError && <p className="muted mt-3 text-xs">{loadError}</p>}</div>;

  return <div className="grid gap-4">
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-violet-300/15 bg-violet-300/[.05] p-4"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-violet-300/10 text-violet-200"><Target size={19}/></span><div><p className="text-sm font-semibold">Community missions</p><p className="muted mt-1 text-xs">{quests.length} active {quests.length === 1 ? "quest" : "quests"} available</p></div></div><button type="button" onClick={() => void load()} disabled={refreshing} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 px-3 text-xs font-semibold text-slate-300 hover:bg-white/[.05]"><RefreshCw size={14} className={refreshing ? "animate-spin" : ""}/> Refresh</button></div>
    {notice && <p role="status" aria-live="polite" className="rounded-xl border border-violet-300/20 bg-violet-300/10 p-3 text-sm text-violet-100">{notice}</p>}
    {loadError && <p role="alert" className="rounded-xl border border-rose-300/20 bg-rose-300/[.05] p-3 text-xs text-rose-100">{loadError}</p>}
    {quests.length === 0 ? <div className="rounded-2xl border border-dashed border-white/10 p-6"><h3 className="font-semibold">No active quests right now</h3><p className="muted mt-2 text-sm">New tasks will appear here when the NOVA team publishes them.</p></div> : quests.map(quest => {
      const submission = submissions.find(item => item.quest_id === quest.id);
      return <article key={quest.id} className="rounded-2xl border border-white/10 bg-black/20 p-5 transition hover:border-white/15">
        <div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><h3 className="font-bold">{quest.title}</h3><p className="muted mt-2 text-sm leading-6">{quest.description}</p></div><span className="whitespace-nowrap rounded-full border border-emerald-300/15 bg-emerald-300/[.05] px-3 py-1.5 text-xs font-bold text-emerald-200">+{quest.reward_points} NP</span></div>
        {submission ? <p className="mt-4 rounded-xl border border-white/10 bg-white/[.04] p-3 text-xs text-slate-300">Submission status: <strong className="capitalize text-white">{submission.status}</strong>{submission.status === "pending" ? " · Waiting for NOVA review" : submission.status === "approved" ? " · Points approved" : " · Contact the NOVA team if you need help"}</p> : <div className="mt-4 grid gap-3"><label className="grid gap-2 text-xs font-medium text-slate-300">Describe your completed task or provide evidence<textarea rows={3} maxLength={2000} value={evidence[quest.id] || ""} onChange={event => setEvidence(current => ({ ...current, [quest.id]: event.target.value }))} placeholder="Add a short description or evidence link…" className="nova-field min-h-[100px] resize-y"/></label><button type="button" disabled={!!busy || (evidence[quest.id] || "").trim().length < 5} onClick={() => void submit(quest.id)} className="primary-btn w-full sm:w-fit">{busy === quest.id ? "Submitting…" : "Submit for review"}</button></div>}
      </article>;
    })}
    <p className="muted text-[10px] leading-5">Quest rewards are added only after the NOVA review process approves your submission. NOVA Points are not cash or cryptocurrency.</p>
  </div>;
}
