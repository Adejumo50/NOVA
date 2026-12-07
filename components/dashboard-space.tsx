"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Clock3, Coins, Flame, RefreshCw, Sparkles } from "lucide-react";
import { supabase } from "@/lib/supabase";

type Ledger = { id: string; amount: number; reason: string; created_at: string };

export function DashboardSpace() {
  const [signedIn, setSignedIn] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [balance, setBalance] = useState(0);
  const [ledger, setLedger] = useState<Ledger[]>([]);
  const [claimed, setClaimed] = useState(false);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async (userId: string) => {
    if (!supabase) return;
    setRefreshing(true);
    const [balanceRows, recentRows, checkin] = await Promise.all([
      supabase.from("points_ledger").select("amount").eq("user_id", userId),
      supabase.from("points_ledger").select("id,amount,reason,created_at").eq("user_id", userId).order("created_at", { ascending: false }).limit(20),
      supabase.from("check_ins").select("id").eq("user_id", userId).eq("claimed_on", new Date().toISOString().slice(0, 10)).maybeSingle()
    ]);
    if (balanceRows.error || recentRows.error) setNotice("We could not load your points history. Please refresh.");
    else {
      const rows = (recentRows.data || []) as Ledger[];
      setLedger(rows);
      setBalance((balanceRows.data || []).reduce((sum, row) => sum + Number(row.amount || 0), 0));
    }
    if (checkin.error) setNotice("Your check-in status could not be confirmed. Refresh before claiming again.");
    else setClaimed(!!checkin.data);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    let active = true;
    async function start() {
      if (!supabase) { setConfigured(false); setLoading(false); return; }
      try {
        const { data, error } = await supabase.auth.getUser();
        if (!active) return;
        if (error || !data.user) { setLoading(false); return; }
        setSignedIn(true);
        await refresh(data.user.id);
      } catch {
        if (active) setNotice("We could not connect to your NOVA account. Please refresh.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void start();
    return () => { active = false; };
  }, [refresh]);

  async function claim() {
    if (!supabase || busy || claimed) return;
    setBusy(true); setNotice("");
    const { data, error } = await supabase.rpc("claim_daily_check_in");
    if (error) {
      setNotice("Your daily reward could not be claimed. Please try again.");
    } else {
      const row = Array.isArray(data) ? data[0] : data;
      setNotice(row?.message || "Daily check-in updated.");
      const { data: userData } = await supabase.auth.getUser();
      if (userData.user) await refresh(userData.user.id);
    }
    setBusy(false);
  }

  if (loading) return <div className="muted flex items-center gap-3 text-sm"><span className="h-4 w-4 animate-spin rounded-full border-2 border-violet-300/20 border-t-violet-300"/> Loading your dashboard…</div>;
  if (!configured) return <p className="muted text-sm">The NOVA account service is not configured. Please contact the team.</p>;
  if (!signedIn) return <div className="rounded-2xl border border-white/10 bg-black/20 p-5"><h3 className="font-semibold">Your member dashboard</h3><p className="muted mt-2 text-sm">Sign in to view your points balance and activity history.</p><Link href="/#join-nova" className="primary-btn mt-4 no-underline">Sign in to NOVA <ArrowUpRight size={15}/></Link></div>;

  return <div className="grid gap-4">
    <section className="relative overflow-hidden rounded-2xl border border-violet-300/20 bg-gradient-to-br from-violet-400/[.10] to-cyan-300/[.04] p-5 sm:p-7">
      <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-violet-400/10 blur-3xl"/>
      <div className="relative flex flex-wrap items-start justify-between gap-3"><div><p className="muted flex items-center gap-2 text-xs font-semibold tracking-wider"><Coins size={15} className="text-cyan-200"/> YOUR NOVA POINTS</p><p className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">{balance.toLocaleString()} <span className="text-base font-semibold text-slate-400">NP</span></p><p className="muted mt-2 text-xs">Participation points only. Not cryptocurrency or cash.</p></div><button type="button" onClick={() => {void supabase?.auth.getUser().then(({data}) => data.user && refresh(data.user.id));}} disabled={refreshing} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 px-3 text-xs font-semibold text-slate-300 hover:bg-white/[.05]"><RefreshCw size={14} className={refreshing ? "animate-spin" : ""}/> Refresh</button></div>
    </section>

    <section className="rounded-2xl border border-white/10 bg-black/20 p-5">
      <div className="flex flex-wrap items-center justify-between gap-4"><div className="flex items-start gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-orange-300/10 text-orange-200"><Flame size={19}/></span><div><h3 className="font-semibold">Daily check-in</h3><p className="muted mt-1 text-xs">One participation reward per UTC day.</p></div></div><button type="button" onClick={claim} disabled={claimed || busy || refreshing} className="primary-btn w-full sm:w-auto">{busy ? "Saving…" : claimed ? <><CheckCircle2 size={15}/> Claimed today</> : "Claim daily reward · +20 NP"}</button></div>
    </section>

    {notice && <p role="status" aria-live="polite" className="rounded-xl border border-violet-300/20 bg-violet-300/[.06] p-3 text-xs text-violet-100">{notice}</p>}

    <section><div className="mb-3 flex items-center justify-between gap-3"><div><h3 className="font-semibold">Recent points activity</h3><p className="muted mt-1 text-xs">Your latest recorded rewards and adjustments</p></div><span className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] text-slate-400">LAST 20</span></div>
      {ledger.length === 0 ? <div className="rounded-2xl border border-dashed border-white/10 p-5"><Sparkles size={18} className="text-violet-300"/><p className="mt-3 text-sm font-semibold">Your journey starts here</p><p className="muted mt-1 text-xs">Complete a lesson, join a quest or check in to start building your points history.</p><Link href="/earn" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-violet-200 no-underline">Explore quests <ArrowUpRight size={14}/></Link></div> : <div className="grid gap-2">{ledger.map(row => <article key={row.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/20 p-3.5"><div className="flex min-w-0 items-center gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/[.04] text-violet-200"><Clock3 size={16}/></span><div className="min-w-0"><p className="truncate text-sm font-medium capitalize">{row.reason.replaceAll("_", " ")}</p><p className="muted mt-1 text-[10px]">{new Date(row.created_at).toLocaleString()}</p></div></div><span className={row.amount > 0 ? "whitespace-nowrap text-sm font-bold text-emerald-300" : "whitespace-nowrap text-sm font-bold text-rose-300"}>{row.amount > 0 ? "+" : ""}{row.amount} NP</span></article>)}</div>}
    </section>
  </div>;
}
