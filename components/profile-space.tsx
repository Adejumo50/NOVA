"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Copy, UserRound } from "lucide-react";
import { supabase } from "@/lib/supabase";

export function ProfileSpace() {
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [referral, setReferral] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!supabase) { setLoading(false); return; }
      const { data: { user } } = await supabase.auth.getUser();
      if (!active) return;
      if (!user) { setLoading(false); return; }
      setUserId(user.id); setEmail(user.email || "");
      const { data, error } = await supabase.from("profiles").select("username,referral_code").eq("id", user.id).maybeSingle();
      if (!active) return;
      if (error) setNotice("Your profile details could not be loaded. Please refresh.");
      else if (data) { setUsername(data.username || ""); setReferral(data.referral_code || ""); }
      setLoading(false);
    }
    void load();
    return () => { active = false; };
  }, []);

  async function save() {
    if (!supabase || !userId || busy) return;
    const value = username.trim();
    if (!/^[a-zA-Z0-9_]{3,24}$/.test(value)) { setNotice("Use 3–24 letters, numbers or underscores for your username."); return; }
    setBusy(true); setNotice("");
    const { error } = await supabase.from("profiles").update({ username: value }).eq("id", userId);
    setNotice(error ? "We could not save that username. Check whether it is already in use and try again." : "Your profile has been updated.");
    setBusy(false);
  }

  async function copyReferral() {
    if (!referral) return;
    try { await navigator.clipboard.writeText(referral); setCopied(true); setNotice("Referral code copied."); window.setTimeout(() => setCopied(false), 1800); }
    catch { setNotice("Copy was blocked by your browser. Select the referral code and copy it manually."); }
  }

  if (loading) return <p className="muted text-sm">Loading your profile…</p>;
  if (!userId) return <div className="rounded-2xl border border-white/10 bg-black/20 p-5"><p className="text-sm font-semibold">Your NOVA profile</p><p className="muted mt-2 text-sm">Sign in to manage your username and referral details.</p><Link href="/#join-nova" className="primary-btn mt-4 no-underline">Sign in to NOVA</Link></div>;

  return <div className="grid gap-4">
    <div className="flex items-center gap-3 rounded-2xl border border-violet-300/15 bg-violet-300/[.05] p-5"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-violet-300/10 text-violet-200"><UserRound size={22}/></span><div className="min-w-0"><p className="text-sm font-semibold">NOVA member profile</p><p className="muted mt-1 break-all text-xs">{email}</p></div></div>
    <label className="grid gap-2 text-xs font-semibold text-slate-300">NOVA username<input minLength={3} maxLength={24} autoComplete="username" value={username} onChange={e => setUsername(e.target.value)} className="nova-field" placeholder="Choose a public username"/><span className="muted font-normal">3–24 letters, numbers or underscores.</span></label>
    <button type="button" disabled={busy} onClick={save} className="primary-btn w-full sm:w-fit">{busy ? "Saving changes…" : "Save profile"}</button>
    <div className="rounded-2xl border border-white/10 bg-black/20 p-5"><p className="muted text-xs font-semibold tracking-wider">YOUR REFERRAL CODE</p><p className="mt-2 break-all font-mono text-xl font-bold tracking-wider text-cyan-200">{referral || "Not available"}</p><button type="button" disabled={!referral} onClick={copyReferral} className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 px-3 text-xs font-semibold text-slate-200 hover:bg-white/[.05]">{copied ? <Check size={14}/> : <Copy size={14}/>} {copied ? "Copied" : "Copy referral code"}</button></div>
    {notice && <p role="status" aria-live="polite" className="rounded-xl border border-violet-300/20 bg-violet-300/[.06] p-3 text-xs text-violet-100">{notice}</p>}
  </div>;
}
