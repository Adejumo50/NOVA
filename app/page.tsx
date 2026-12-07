"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Session } from "@supabase/supabase-js";
import { ArrowRight, ArrowUpRight, BookOpen, BriefcaseBusiness, CheckCircle2, Compass, GraduationCap, ShieldCheck, Sparkles, Target, Users, Vote, Wallet, Zap } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { NovaNav } from "@/components/nova-nav";

const spaces = [
  { title: "Earn & quests", description: "Take part in community missions, submit evidence and track reviewed points.", href: "/earn", icon: Target, tone: "text-emerald-200 bg-emerald-300/10", tag: "PARTICIPATE" },
  { title: "Discover tokens", description: "Search Solana markets and review prices, liquidity and trading activity.", href: "/discover", icon: Compass, tone: "text-cyan-200 bg-cyan-300/10", tag: "EXPLORE" },
  { title: "NOVA Trade", description: "Preview swap quotes and practise with fictional demo balances.", href: "/trade", icon: Zap, tone: "text-violet-200 bg-violet-300/10", tag: "QUOTE + PRACTICE" },
  { title: "NOVA Academy", description: "Build practical knowledge about wallets, blockchain and online safety.", href: "/academy", icon: GraduationCap, tone: "text-amber-200 bg-amber-300/10", tag: "LEARN" },
  { title: "Wallet", description: "Connect Phantom or Solflare to view your public Solana address.", href: "/wallet", icon: Wallet, tone: "text-sky-200 bg-sky-300/10", tag: "CONNECT" },
  { title: "NOVA Pulse", description: "Share updates, join discussions and participate in community challenges.", href: "/community", icon: Users, tone: "text-pink-200 bg-pink-300/10", tag: "CONNECT" },
  { title: "NOVA Guild", description: "Publish opportunities, discover work and collaborate with NOVA members.", href: "/guild", icon: BriefcaseBusiness, tone: "text-orange-200 bg-orange-300/10", tag: "BUILD TOGETHER" },
  { title: "NOVA Council", description: "Propose ideas and vote on community priorities.", href: "/council", icon: Vote, tone: "text-indigo-200 bg-indigo-300/10", tag: "GOVERN" }
];

export default function Home() {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [mode, setMode] = useState<"signup" | "signin">("signup");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [referral, setReferral] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"info" | "error" | "success">("info");

  useEffect(() => {
    if (!supabase) { setAuthReady(true); return; }
    let active = true;
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      if (active) setSession(next);
    });
    supabase.auth.getSession().then(({ data: result }) => {
      if (active) { setSession(result.session); setAuthReady(true); }
    }).catch(() => {
      if (active) { setNotice("We could not restore your session. Please refresh and try again."); setNoticeType("error"); setAuthReady(true); }
    });
    return () => { active = false; data.subscription.unsubscribe(); };
  }, []);

  async function submitAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || busy) return;
    setBusy(true); setNotice("");
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { username: username.trim(), referral_code: referral.trim().toUpperCase() } }
        });
        if (error) throw error;
        if (data.session) {
          setNotice("Your NOVA account is ready. Welcome aboard.");
          setNoticeType("success");
          router.push("/dashboard");
        } else {
          setNotice("Account created. Check your email for the confirmation link, then sign in.");
          setNoticeType("success");
          setMode("signin");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        router.push("/dashboard");
      }
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "We could not complete that request. Please try again.");
      setNoticeType("error");
    } finally {
      setBusy(false);
    }
  }

  async function googleSignIn() {
    if (!supabase || busy) return;
    setBusy(true); setNotice("");
    const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.origin } });
    if (error) { setNotice(error.message); setNoticeType("error"); }
    setBusy(false);
  }

  return (
    <main id="main-content" className="min-h-screen pb-12">
      <NovaNav />
      <section className="shell pt-6 sm:pt-10">
        <div className="relative isolate overflow-hidden rounded-[28px] border border-violet-300/15 bg-[#0d172a]/90 px-5 py-8 shadow-2xl shadow-violet-950/15 sm:px-9 sm:py-12 lg:px-12 lg:py-14">
          <div className="pointer-events-none absolute -right-20 -top-24 -z-10 h-80 w-80 rounded-full bg-violet-500/20 blur-3xl"/>
          <div className="pointer-events-none absolute -bottom-32 right-1/3 -z-10 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl"/>
          <div className="grid gap-9 lg:grid-cols-[1.2fr_.8fr] lg:items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/[.06] px-3 py-1.5 text-[9px] font-extrabold tracking-[.18em] text-cyan-100"><span className="h-1.5 w-1.5 rounded-full bg-emerald-300"/> THE NOVA ECOSYSTEM</span>
              <h1 className="mt-5 max-w-2xl text-4xl font-black leading-[1.06] tracking-tight sm:text-6xl">One place to <span className="gradient-text">learn, explore</span> and build in Web3.</h1>
              <p className="muted mt-5 max-w-xl text-sm leading-7 sm:text-base">Discover the Solana ecosystem, grow your skills, complete community quests and follow your NOVA Points — with clear tools and safety at every step.</p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <a href={session ? "/dashboard" : "#join-nova"} className="primary-btn min-h-12 no-underline">{session ? "Open your dashboard" : "Join NOVA"} <ArrowRight size={17}/></a>
                <Link href="/discover" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[.03] px-5 py-3 text-sm font-semibold text-white no-underline transition hover:bg-white/[.07]">Explore ecosystem <ArrowUpRight size={16}/></Link>
              </div>
              <div className="mt-8 flex flex-wrap gap-x-5 gap-y-3 border-t border-white/10 pt-5 text-[11px] text-slate-400">
                <span className="inline-flex items-center gap-2"><ShieldCheck size={15} className="text-cyan-300"/> Wallet-first safety</span>
                <span className="inline-flex items-center gap-2"><Users size={15} className="text-violet-300"/> Community-led</span>
                <span className="inline-flex items-center gap-2"><Sparkles size={15} className="text-cyan-300"/> Built for learning</span>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#080f1e]/80 p-5 shadow-xl shadow-black/20 sm:p-6">
              {session ? <div>
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-200"><CheckCircle2 size={16}/> YOU'RE SIGNED IN</span>
                <h2 className="mt-3 text-2xl font-bold">Welcome to NOVA.</h2>
                <p className="muted mt-2 break-all text-sm">{session.user.email}</p>
                <p className="muted mt-4 text-sm leading-6">Your member spaces are ready. Open your dashboard to view points and recent activity.</p>
                <Link href="/dashboard" className="primary-btn mt-5 w-full no-underline">Go to dashboard <ArrowRight size={16}/></Link>
                <Link href="/profile" className="mt-4 inline-flex text-xs font-semibold text-violet-200 no-underline hover:text-white">Manage your profile</Link>
              </div> : <div id="join-nova">
                <p className="nova-eyebrow">YOUR NOVA ACCOUNT</p>
                <h2 className="mt-2 text-2xl font-bold">{mode === "signup" ? "Create your account" : "Welcome back"}</h2>
                <p className="muted mt-2 text-xs leading-5">{mode === "signup" ? "Join the ecosystem. It takes only a moment." : "Sign in to continue your NOVA journey."}</p>
                {!authReady ? <div className="muted mt-6 rounded-xl border border-white/10 p-4 text-sm">Checking your account…</div> : !supabase ? <div className="mt-5 rounded-xl border border-amber-300/20 bg-amber-300/[.05] p-4 text-sm text-amber-100">Account service is not configured. Please contact the NOVA team.</div> : <>
                  <div className="mt-5 grid grid-cols-2 gap-2 rounded-xl bg-white/[.04] p-1">
                    <button type="button" onClick={() => {setMode("signup");setNotice("");}} className={`min-h-10 rounded-lg text-xs font-semibold transition ${mode === "signup" ? "bg-violet-400/20 text-white" : "text-slate-400"}`}>Create account</button>
                    <button type="button" onClick={() => {setMode("signin");setNotice("");}} className={`min-h-10 rounded-lg text-xs font-semibold transition ${mode === "signin" ? "bg-violet-400/20 text-white" : "text-slate-400"}`}>Sign in</button>
                  </div>
                  <form onSubmit={submitAuth} className="mt-4 grid gap-3">
                    {mode === "signup" && <label className="grid gap-1.5 text-xs font-medium text-slate-300">Username<input className="nova-field" required minLength={3} maxLength={24} autoComplete="username" value={username} onChange={e => setUsername(e.target.value)} placeholder="Choose a username"/></label>}
                    <label className="grid gap-1.5 text-xs font-medium text-slate-300">Email address<input className="nova-field" required type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com"/></label>
                    <label className="grid gap-1.5 text-xs font-medium text-slate-300">Password<input className="nova-field" required minLength={8} type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters"/></label>
                    {mode === "signup" && <label className="grid gap-1.5 text-xs font-medium text-slate-300">Referral code <span className="muted inline font-normal">(optional)</span><input className="nova-field uppercase" autoComplete="off" value={referral} onChange={e => setReferral(e.target.value)} placeholder="Enter a friend's code"/></label>}
                    <button type="submit" disabled={busy} className="primary-btn mt-1 w-full">{busy ? "Please wait…" : mode === "signup" ? "Create my NOVA account" : "Sign in securely"}</button>
                  </form>
                  <div className="my-4 flex items-center gap-3"><span className="nova-divider flex-1"/><span className="muted text-[10px]">OR</span><span className="nova-divider flex-1"/></div>
                  <button type="button" disabled={busy} onClick={googleSignIn} className="min-h-11 w-full rounded-xl border border-white/10 bg-white/[.03] text-xs font-semibold text-slate-200 transition hover:bg-white/[.07]">Continue with Google</button>
                  {notice && <p role="status" aria-live="polite" className={`mt-3 rounded-xl border p-3 text-xs leading-5 ${noticeType === "error" ? "border-rose-300/20 bg-rose-300/[.06] text-rose-100" : noticeType === "success" ? "border-emerald-300/20 bg-emerald-300/[.06] text-emerald-100" : "border-violet-300/20 bg-violet-300/[.06] text-violet-100"}`}>{notice}</p>}
                  <p className="muted mt-4 text-[10px] leading-5">By continuing, you agree to use NOVA responsibly. Never share your password, wallet recovery phrase or private keys.</p>
                </>}
              </div>}
            </div>
          </div>
        </div>
      </section>

      <section className="shell mt-12 sm:mt-16">
        <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="nova-eyebrow">ONE CONNECTED ECOSYSTEM</p><h2 className="mt-2 text-2xl font-black sm:text-3xl">Everything has its own space.</h2><p className="muted mt-2 max-w-xl text-sm leading-6">Move between learning, earning, discovery and community without losing your place.</p></div><span className="hidden items-center gap-2 text-xs text-slate-500 sm:inline-flex"><BookOpen size={15}/> Built to grow with you</span></div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {spaces.map(({title,description,href,icon:Icon,tone,tag}) => <Link key={href} href={href} className="group rounded-2xl border border-white/[.08] bg-[#0d1526]/75 p-5 no-underline transition duration-200 hover:-translate-y-0.5 hover:border-violet-300/25 hover:bg-[#111d33]">
            <div className="flex items-start justify-between gap-3"><span className={`grid h-11 w-11 place-items-center rounded-xl ${tone}`}><Icon size={20}/></span><span className="rounded-full border border-white/[.08] px-2.5 py-1 text-[9px] font-bold tracking-wider text-slate-500">{tag}</span></div>
            <h3 className="mt-4 font-bold text-white">{title}</h3><p className="muted mt-2 min-h-[48px] text-xs leading-6">{description}</p><span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-violet-200 transition group-hover:text-white">Open space <ArrowUpRight size={14}/></span>
          </Link>)}
        </div>
      </section>

      <section className="shell mt-12 grid gap-3 sm:mt-16 sm:grid-cols-3">
        <div className="nova-card p-5"><ShieldCheck size={20} className="text-cyan-200"/><h3 className="mt-3 text-sm font-bold">You stay in control</h3><p className="muted mt-2 text-xs leading-6">Wallet connections show your public address. NOVA never needs your recovery phrase or private key.</p></div>
        <div className="nova-card p-5"><Sparkles size={20} className="text-violet-200"/><h3 className="mt-3 text-sm font-bold">Points are participation rewards</h3><p className="muted mt-2 text-xs leading-6">NOVA Points track learning and approved activities. They are not cash, a token or a promise of future value.</p></div>
        <div className="nova-card p-5"><Users size={20} className="text-pink-200"/><h3 className="mt-3 text-sm font-bold">Built with the community</h3><p className="muted mt-2 text-xs leading-6">Share useful ideas, ask questions and help create a respectful learning environment.</p></div>
      </section>

      <footer className="shell mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-white/[.07] pt-5 text-[11px] text-slate-500"><span>© 2026 NOVA Network</span><span>Learn · Explore · Participate · Build</span></footer>
    </main>
  );
}
