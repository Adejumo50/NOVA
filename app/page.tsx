"use client";

import { FormEvent, useEffect, useState } from "react";
import { Activity, ArrowUpRight, BookOpen, BriefcaseBusiness, Check, ChevronRight, CircleHelp, Coins, Code2, Flame, Gift, LogOut, Menu, MessageCircle, Rocket, ShieldCheck, Sparkles, Target, Users, WalletCards } from "lucide-react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

type Quest = { id: string; title: string; description: string; reward_points: number };
type QuestSubmission = { quest_id: string; status: string };
type AdminSubmission = { id: string; quest_id: string; user_id: string; status: string; evidence: string | null; submitted_at: string; quests?: { title: string; reward_points: number } | null };
type ReferralRow = { id: string; referrer_id: string; referred_user_id: string; status: string; created_at: string; reward_points: number };

export default function Home() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [balance, setBalance] = useState(0);
  const [claimedToday, setClaimedToday] = useState(false);
  const [quests, setQuests] = useState<Quest[]>([]);
  const [submissions, setSubmissions] = useState<QuestSubmission[]>([]);
  const [evidence, setEvidence] = useState<Record<string, string>>({});
  const [refCode, setRefCode] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [adminSubmissions, setAdminSubmissions] = useState<AdminSubmission[]>([]);
  const [adminReferrals, setAdminReferrals] = useState<ReferralRow[]>([]);
  const [newQuestTitle, setNewQuestTitle] = useState("");
  const [newQuestDescription, setNewQuestDescription] = useState("");
  const [newQuestReward, setNewQuestReward] = useState("50");
  const [newQuestStatus, setNewQuestStatus] = useState("draft");
  const [referralReward, setReferralReward] = useState("100");
  const [walletAddress, setWalletAddress] = useState("");
  const [walletNetwork, setWalletNetwork] = useState("");

  useEffect(() => {
    if (!supabase) { setLoading(false); return; }
    let mounted = true;
    let subscription: { unsubscribe: () => void } | null = null;
    try {
      const { data } = supabase.auth.onAuthStateChange((_event, next) => {
        if (mounted) setSession(next);
      });
      subscription = data.subscription;
      supabase.auth.getSession()
        .then(({ data: sessionData, error }) => {
          if (!mounted) return;
          if (error) setNotice("Could not restore your session. Please sign in again.");
          setSession(sessionData.session);
          setLoading(false);
        })
        .catch(() => {
          if (!mounted) return;
          setNotice("Could not connect to your saved session. Please refresh or sign in again.");
          setLoading(false);
        });
    } catch {
      setNotice("NOVA could not start its sign-in service in this browser. Please refresh or try Chrome.");
      setLoading(false);
    }
    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!supabase || !session?.user) return;
    let active = true;
    async function loadMemberData() {
      if (!supabase || !session) return;
      const userId = session.user.id;
      const [ledger, checkins, profile, questRows, submissionRows] = await Promise.all([
        supabase.from("points_ledger").select("amount").eq("user_id", userId),
        supabase.from("check_ins").select("id").eq("user_id", userId).eq("claimed_on", new Date().toISOString().slice(0,10)).maybeSingle(),
        supabase.from("profiles").select("referral_code").eq("id", userId).maybeSingle(),
        supabase.from("quests").select("id,title,description,reward_points").eq("status","active").order("created_at",{ascending:false}),
        supabase.from("quest_completions").select("quest_id,status").eq("user_id", userId)
      ]);
      if (!active) return;
      setBalance((ledger.data || []).reduce((sum, row) => sum + row.amount, 0));
      setClaimedToday(!!checkins.data);
      setRefCode(profile.data?.referral_code || "");
      setQuests((questRows.data || []) as Quest[]);
      setSubmissions((submissionRows.data || []) as QuestSubmission[]);
      if (session?.user.app_metadata?.role === "admin") {
        const [pending, referrals] = await Promise.all([
          supabase.from("quest_completions").select("id,quest_id,user_id,status,evidence,submitted_at,quests(title,reward_points)").eq("status","pending").order("submitted_at",{ascending:true}),
          supabase.from("referral_rewards").select("id,referrer_id,referred_user_id,status,created_at,reward_points").eq("status","pending").order("created_at",{ascending:true})
        ]);
        if (!active) return;
        setAdminSubmissions((pending.data || []) as unknown as AdminSubmission[]);
        setAdminReferrals((referrals.data || []) as ReferralRow[]);
      }
    }
    loadMemberData();
    return () => { active = false; };
  }, [session]);

  async function submitAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true); setNotice("");
    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email, password,
        options: { data: { username: username.trim(), referral_code: referralCode.trim().toUpperCase() } }
      });
      if (error) setNotice(error.message);
      else if (data.session) setNotice("Your NOVA account is ready.");
      else setNotice("Check your email for the confirmation link, then sign in.");
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setNotice(error.message);
    }
    setBusy(false);
  }

  async function claimCheckIn() {
    if (!supabase) return;
    setBusy(true); setNotice("");
    const { data, error } = await supabase.rpc("claim_daily_check_in");
    if (error) setNotice(error.message);
    else {
      const result = Array.isArray(data) ? data[0] : data;
      setNotice(result?.message || "Check-in updated.");
      setBalance(Number(result?.new_balance ?? balance));
      if (result?.claimed) setClaimedToday(true);
    }
    setBusy(false);
  }

  async function submitQuest(questId: string) {
    if (!supabase) return;
    const proof = (evidence[questId] || "").trim();
    if (proof.length < 5) { setNotice("Please add a short description or link as evidence."); return; }
    setBusy(true); setNotice("");
    const { data, error } = await supabase.rpc("submit_nova_quest", {
      p_quest_id: questId,
      p_evidence: proof
    });
    if (error) setNotice(error.message);
    else {
      const result = Array.isArray(data) ? data[0] : data;
      setNotice(result?.message || "Quest submitted.");
      if (result?.completion_id) {
        setSubmissions(current => [...current.filter(item => item.quest_id !== questId), { quest_id: questId, status: result.completion_status }]);
      }
    }
    setBusy(false);
  }

  async function signInWithGoogle() {
    if (!supabase) return;
    setBusy(true); setNotice("");
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin }
    });
    if (error) setNotice(error.message);
    setBusy(false);
  }

  async function createQuest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true); setNotice("");
    const { data, error } = await supabase.rpc("admin_create_quest", {
      p_title: newQuestTitle,
      p_description: newQuestDescription,
      p_reward: Number(newQuestReward),
      p_status: newQuestStatus
    });
    if (error) setNotice(error.message);
    else {
      setNotice("Quest created successfully.");
      setNewQuestTitle(""); setNewQuestDescription("");
      const { data: rows } = await supabase.from("quests").select("id,title,description,reward_points").eq("status","active").order("created_at",{ascending:false});
      setQuests((rows || []) as Quest[]);
    }
    setBusy(false);
  }

  async function reviewQuest(id: string, decision: "approved" | "rejected") {
    if (!supabase) return;
    setBusy(true); setNotice("");
    const { error } = await supabase.rpc("admin_review_quest", { p_completion_id: id, p_decision: decision });
    if (error) setNotice(error.message);
    else {
      setNotice("Quest submission " + decision + ".");
      setAdminSubmissions(rows => rows.filter(row => row.id !== id));
      if (decision === "approved") {
        const { data } = await supabase.from("points_ledger").select("amount").eq("user_id", session?.user.id);
        setBalance((data || []).reduce((sum, row) => sum + row.amount, 0));
      }
    }
    setBusy(false);
  }

  async function reviewReferral(id: string, decision: "approved" | "rejected") {
    if (!supabase) return;
    setBusy(true); setNotice("");
    const { error } = await supabase.rpc("admin_review_referral", {
      p_referral_id: id, p_decision: decision,
      p_reward_points: decision === "approved" ? Number(referralReward) : 0
    });
    if (error) setNotice(error.message);
    else {
      setNotice("Referral " + decision + ".");
      setAdminReferrals(rows => rows.filter(row => row.id !== id));
    }
    setBusy(false);
  }

  async function connectWallet() {
    type EthereumProvider = { request: (args: { method: string; params?: unknown[] }) => Promise<unknown> };
    const provider = (window as Window & { ethereum?: EthereumProvider }).ethereum;
    if (!provider) { setNotice("No EVM wallet detected. Install MetaMask or another compatible wallet first."); return; }
    try {
      const accounts = await provider.request({ method: "eth_requestAccounts" }) as string[];
      const chain = await provider.request({ method: "eth_chainId" }) as string;
      setWalletAddress(accounts?.[0] || "");
      setWalletNetwork(chain === "0x14a34" ? "Base Sepolia" : "Other network");
      if (chain !== "0x14a34") {
        await provider.request({ method: "wallet_addEthereumChain", params: [{
          chainId: "0x14a34", chainName: "Base Sepolia",
          nativeCurrency: { name: "ETH", symbol: "ETH", decimals: 18 },
          rpcUrls: ["https://sepolia.base.org"],
          blockExplorerUrls: ["https://sepolia.basescan.org"]
        }]});
        await provider.request({ method: "wallet_switchEthereumChain", params: [{ chainId: "0x14a34" }] });
        setWalletNetwork("Base Sepolia");
      }
      setNotice("Wallet connected. This is a testnet connection only; no transaction has been sent.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Wallet connection was cancelled or failed.");
    }
  }

  async function signOut() {
    if (!supabase) return;
    await supabase.auth.signOut();
    setBalance(0); setRefCode(""); setClaimedToday(false); setQuests([]); setSubmissions([]); setEvidence({});
  }

  const configured = !!supabase;
  const emailLabel = session?.user.email || "NOVA member";

  return (
    <main className="min-h-screen pb-12">
      <header className="shell flex items-center justify-between py-5">
        <a href="#" className="flex items-center gap-3 no-underline text-white">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-violet-500/20 text-violet-300"><Rocket size={22}/></span>
          <span className="text-xl font-black tracking-[.18em]">NOVA</span>
        </a>
        <nav className="hidden items-center gap-7 sm:flex"><a className="nav-link" href="#nova-products">Ecosystem</a><a className="nav-link" href="#dashboard">Dashboard</a><a className="nav-link" href="#quests">Missions</a><a className="nav-link" href="#referrals">Referrals</a></nav>
        <div className="flex items-center gap-2">
          {session && <button onClick={signOut} aria-label="Sign out" className="rounded-xl border border-white/10 p-2 text-slate-300"><LogOut size={18}/></button>}
          <button aria-label="Toggle menu" onClick={() => setMenuOpen(!menuOpen)} className="rounded-xl border border-white/10 p-2 text-white sm:hidden"><Menu size={20}/></button>
          <span className="hidden rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-300 sm:block">{session ? "MEMBER AREA" : "NOVA"}</span>
        </div>
      </header>
      {menuOpen && <nav className="shell mb-4 flex gap-5 rounded-xl border border-white/10 bg-slate-900 p-4 sm:hidden"><a className="nav-link" href="#dashboard">Dashboard</a><a className="nav-link" href="#quests">Quests</a><a className="nav-link" href="#referrals">Referrals</a></nav>}


      <section className="shell pt-8 sm:pt-14">
        <div className="relative overflow-hidden rounded-[30px] border border-violet-300/20 bg-gradient-to-br from-[#171b38] via-[#11162a] to-[#0d2635] p-6 sm:p-10">
          <div className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full bg-violet-500/20 blur-3xl"/>
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl"/>
          <div className="relative max-w-2xl">
            <p className="mb-3 text-xs font-bold tracking-[.24em] text-cyan-200">ONE ECOSYSTEM. MANY POSSIBILITIES.</p>
            <h1 className="text-4xl font-black leading-tight sm:text-6xl">Learn. Create.<br/><span className="gradient-text">Earn. Build.</span></h1>
            <p className="muted mt-4 max-w-xl text-sm leading-6 sm:text-base">NOVA connects learning, digital opportunities, community contributions and Web3 tools in one place. Build skills, prove what you can do and grow your reputation.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={session ? "#dashboard" : "#join-nova"} className="primary-btn inline-flex items-center gap-2 no-underline"> {session ? "Open my dashboard" : "Join NOVA"} <ArrowUpRight size={17}/></a>
              <a href="#nova-products" className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-5 py-3 text-sm font-semibold text-white no-underline">Explore the ecosystem <ChevronRight size={17}/></a>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-400"><span className="inline-flex items-center gap-2"><ShieldCheck size={14} className="text-cyan-300"/> Progress you can verify</span><span className="inline-flex items-center gap-2"><Users size={14} className="text-violet-300"/> Community-powered</span><span className="inline-flex items-center gap-2"><Code2 size={14} className="text-cyan-300"/> Built for Web3</span></div>
          </div>
        </div>
      </section>
      <section id="nova-products" className="shell mt-12">
        <div className="mb-5"><p className="text-xs font-bold tracking-[.2em] text-violet-300">THE NOVA NETWORK</p><h2 className="mt-2 text-2xl font-black sm:text-3xl">Explore the ecosystem</h2><p className="muted mt-2 max-w-2xl text-sm">Six connected spaces. Start with what interests you and build towards more.</p></div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <a href="#academy" className="panel group p-5 no-underline transition hover:border-violet-300/40"><div className="mb-4 grid h-11 w-11 place-items-center rounded-2xl bg-violet-400/10 text-violet-200"><BookOpen size={22}/></div><div className="flex items-center justify-between"><h3 className="font-bold text-white">NOVA Academy</h3><ArrowUpRight size={17} className="text-slate-500"/></div><p className="muted mt-2 text-sm leading-6">Learn blockchain, AI and digital skills through guided lessons and practical challenges.</p><span className="mt-4 inline-block text-xs font-semibold text-violet-200">Learning hub · Coming in stages</span></a>
          <a href="#talent" className="panel group p-5 no-underline transition hover:border-cyan-300/40"><div className="mb-4 grid h-11 w-11 place-items-center rounded-2xl bg-cyan-400/10 text-cyan-200"><BriefcaseBusiness size={22}/></div><div className="flex items-center justify-between"><h3 className="font-bold text-white">NOVA Talent</h3><ArrowUpRight size={17} className="text-slate-500"/></div><p className="muted mt-2 text-sm leading-6">Showcase skills, build a portfolio and discover genuine work and collaboration opportunities.</p><span className="mt-4 inline-block text-xs font-semibold text-cyan-200">Skills & opportunities · Planned</span></a>
          <a href="#community" className="panel group p-5 no-underline transition hover:border-fuchsia-300/40"><div className="mb-4 grid h-11 w-11 place-items-center rounded-2xl bg-fuchsia-400/10 text-fuchsia-200"><MessageCircle size={22}/></div><div className="flex items-center justify-between"><h3 className="font-bold text-white">NOVA Community</h3><ArrowUpRight size={17} className="text-slate-500"/></div><p className="muted mt-2 text-sm leading-6">Join discussions, contribute ideas, take part in community challenges and grow together.</p><span className="mt-4 inline-block text-xs font-semibold text-fuchsia-200">Community · Planned</span></a>
          <a href="#wallet" className="panel group p-5 no-underline transition hover:border-emerald-300/40"><div className="mb-4 grid h-11 w-11 place-items-center rounded-2xl bg-emerald-400/10 text-emerald-200"><WalletCards size={22}/></div><div className="flex items-center justify-between"><h3 className="font-bold text-white">NOVA Wallet</h3><ArrowUpRight size={17} className="text-slate-500"/></div><p className="muted mt-2 text-sm leading-6">Connect an EVM wallet and explore supported testnet activities. No seed phrase is ever requested.</p><span className="mt-4 inline-block text-xs font-semibold text-emerald-200">Wallet connection · Early access</span></a>
          <a href="#explorer" className="panel group p-5 no-underline transition hover:border-blue-300/40"><div className="mb-4 grid h-11 w-11 place-items-center rounded-2xl bg-blue-400/10 text-blue-200"><Activity size={22}/></div><div className="flex items-center justify-between"><h3 className="font-bold text-white">NOVA Explorer</h3><ArrowUpRight size={17} className="text-slate-500"/></div><p className="muted mt-2 text-sm leading-6">A home for transparent transaction lookups, token activity and network statistics.</p><span className="mt-4 inline-block text-xs font-semibold text-blue-200">Network explorer · Planned</span></a>
          <a href="#builder" className="panel group p-5 no-underline transition hover:border-orange-300/40"><div className="mb-4 grid h-11 w-11 place-items-center rounded-2xl bg-orange-400/10 text-orange-200"><Code2 size={22}/></div><div className="flex items-center justify-between"><h3 className="font-bold text-white">NOVA Builder</h3><ArrowUpRight size={17} className="text-slate-500"/></div><p className="muted mt-2 text-sm leading-6">Developer missions, smart-contract experiments, project demos and future bounties.</p><span className="mt-4 inline-block text-xs font-semibold text-orange-200">Developer hub · Planned</span></a>
        </div>
      </section>
\n      {!configured ? <section id="join-nova" className="shell mt-12 max-w-xl"><div className="panel p-6"><h1 className="text-2xl font-bold">NOVA setup required</h1><p className="muted mt-3 text-sm">The Supabase environment variables have not been added to this deployment yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in Vercel, then redeploy.</p></div></section>
      : loading ? <section className="shell mt-16 text-center muted">Loading your NOVA space…</section>
      : !session ? <section id="join-nova" className="shell mt-8 max-w-xl">
        <div className="mb-6"><p className="mb-2 text-xs font-bold tracking-[.22em] text-violet-300">WELCOME TO YOUR NEXT CHAPTER</p><h1 className="text-3xl font-black sm:text-4xl">Join the <span className="gradient-text">NOVA</span> ecosystem.</h1><p className="muted mt-2 text-sm">Create an account to track your participation and quests.</p></div>
        <div className="panel p-6 sm:p-8">
          <div className="mb-5 flex gap-2"><button onClick={() => {setMode("signup");setNotice("");}} className={mode==="signup"?"primary-btn flex-1":"flex-1 rounded-xl border border-white/10 py-3 text-sm text-slate-300"}>Create account</button><button onClick={() => {setMode("signin");setNotice("");}} className={mode==="signin"?"primary-btn flex-1":"flex-1 rounded-xl border border-white/10 py-3 text-sm text-slate-300"}>Sign in</button></div>
          <form onSubmit={submitAuth} className="grid gap-4">
            {mode==="signup" && <label className="grid gap-2 text-sm text-slate-300">Username<input required minLength={3} maxLength={24} value={username} onChange={e=>setUsername(e.target.value)} className="rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none focus:border-violet-400" placeholder="Your NOVA username"/></label>}
            <label className="grid gap-2 text-sm text-slate-300">Email<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} className="rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none focus:border-violet-400" placeholder="you@example.com"/></label>
            <label className="grid gap-2 text-sm text-slate-300">Password<input required minLength={8} type="password" value={password} onChange={e=>setPassword(e.target.value)} className="rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none focus:border-violet-400" placeholder="At least 8 characters"/></label>
            {mode==="signup" && <label className="grid gap-2 text-sm text-slate-300">Referral code <span className="muted inline text-xs">(optional)</span><input value={referralCode} onChange={e=>setReferralCode(e.target.value)} className="rounded-xl border border-white/10 bg-black/20 px-4 py-3 uppercase text-white outline-none focus:border-violet-400" placeholder="Enter a friend's code"/></label>}
            <button disabled={busy} className="primary-btn w-full">{busy?"Please wait…":mode==="signup"?"Create my NOVA account":"Sign in to NOVA"}</button>
          </form>
          {notice && <p role="status" className="mt-4 rounded-xl border border-violet-300/20 bg-violet-300/10 p-3 text-sm text-violet-100">{notice}</p>}
          <button type="button" disabled={busy} onClick={signInWithGoogle} className="mt-3 w-full rounded-xl border border-white/15 py-3 text-sm font-semibold text-white">Continue with Google</button><p className="muted mt-4 text-xs">Google sign-in requires the NOVA Google OAuth credentials to be configured in Supabase.</p>
        </div>
      </section>
      : <div><section id="dashboard" className="shell pt-7">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="mb-2 text-xs font-bold tracking-[.22em] text-violet-300">WELCOME BACK</p><h1 className="text-3xl font-black sm:text-4xl">Your journey <span className="gradient-text">continues.</span></h1><p className="muted mt-2 text-sm">{emailLabel}</p></div><span className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-2 text-xs text-cyan-200">● Signed in</span></div>
        <div className="panel relative overflow-hidden p-6 sm:p-8"><div className="absolute -right-12 -top-16 h-56 w-56 rounded-full bg-violet-500/10 blur-3xl"/><div className="relative grid gap-7 sm:grid-cols-[1.3fr_.7fr] sm:items-center"><div><div className="flex items-center gap-2 text-sm text-slate-300"><Coins size={17} className="text-cyan-300"/> NOVA POINTS <span className="rounded-md bg-white/5 px-2 py-1 text-[10px] tracking-wider">ACCOUNT</span></div><div className="my-3 text-5xl font-black tracking-tight sm:text-6xl">{balance.toLocaleString()} <span className="text-lg font-semibold text-slate-400">NP</span></div><p className="muted text-sm">Your recorded participation points. Not cryptocurrency or cash.</p></div>
          <div className="rounded-2xl border border-white/10 bg-black/20 p-5"><div className="mb-3 flex items-center gap-2 text-sm font-semibold"><Flame size={18} className="text-orange-300"/> Daily check-in</div><p className="muted mb-4 text-xs">One participation reward per UTC day.</p><button className="primary-btn w-full" disabled={busy||claimedToday} onClick={claimCheckIn}>{claimedToday?<span className="inline-flex items-center gap-2"><Check size={16}/> Claimed today</span>:busy?"Please wait…":"Claim daily reward · +20 NP"}</button></div></div></div>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">{[{label:"Daily check-in",value:claimedToday?"Claimed":"Available",icon:Flame},{label:"Active quests",value:String(quests.length),icon:Target},{label:"Referral code",value:refCode||"Loading",icon:Users},{label:"Account status",value:"Active",icon:Activity}].map(item=><div className="panel p-4" key={item.label}><item.icon size={18} className="mb-3 text-violet-300"/><div className="break-all text-lg font-bold">{item.value}</div><div className="muted mt-1 text-xs">{item.label}</div></div>)}</div>
        {notice && <p role="status" className="mt-4 rounded-xl border border-violet-300/20 bg-violet-300/10 p-3 text-sm text-violet-100">{notice}</p>}
      </section>
      <section id="quests" className="shell mt-10"><div className="mb-4 flex items-center justify-between"><div><p className="text-xs font-bold tracking-[.2em] text-cyan-300">TAKE ACTION</p><h2 className="mt-1 text-2xl font-bold">Available quests</h2></div><span className="text-xs text-violet-300">NOVA tasks</span></div>
        {quests.length===0?<div className="panel p-5"><p className="text-sm font-semibold">No active quests yet</p><p className="muted mt-1 text-xs">New quests will appear here when the NOVA team publishes them.</p></div>:<div className="grid gap-3">{quests.map(q=>{const submitted=submissions.find(item=>item.quest_id===q.id);return <div key={q.id} className="panel p-5"><div className="flex items-start gap-3"><div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-violet-500/10 text-violet-300"><Sparkles size={20}/></div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-semibold">{q.title}</h3><span className="text-sm font-bold text-cyan-200">+{q.reward_points} NP</span></div><p className="muted mt-1 text-xs">{q.description}</p></div></div>{submitted?<p className="mt-4 rounded-xl border border-cyan-300/20 bg-cyan-300/10 p-3 text-xs text-cyan-100">Submission status: {submitted.status}. {submitted.status==="pending"?"Waiting for NOVA review.":submitted.status==="approved"?"Quest approved.":"Please contact the NOVA team for next steps."}</p>:<div className="mt-4 grid gap-3"><label className="grid gap-2 text-xs text-slate-300">Describe what you completed or paste an evidence link<textarea value={evidence[q.id]||""} onChange={e=>setEvidence(current=>({...current,[q.id]:e.target.value}))} maxLength={2000} rows={3} placeholder="Add your task evidence here…" className="w-full rounded-xl border border-white/10 bg-black/20 px-3 py-3 text-sm text-white outline-none focus:border-violet-400"/></label><button disabled={busy} onClick={()=>submitQuest(q.id)} className="primary-btn w-full sm:w-auto">{busy?"Submitting…":"Submit quest for review"}</button></div>}</div>})}</div>}
      </section>
      <section id="referrals" className="shell mt-8"><div className="panel flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6"><div className="flex gap-3"><div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-cyan-400/10 text-cyan-200"><Gift size={21}/></div><div><h2 className="font-bold">Your referral code</h2><p className="muted mt-1 text-xs">Share this code with friends. Rewards require verification.</p><p className="mt-2 font-mono text-lg font-bold tracking-widest text-cyan-200">{refCode||"Loading…"}</p></div></div><button onClick={()=>{if(refCode) navigator.clipboard?.writeText(refCode);}} disabled={!refCode} className="rounded-xl border border-white/10 px-4 py-3 text-xs font-semibold text-slate-200">Copy code</button></div></section>
      <section id="wallet" className="shell mt-8"><div className="panel flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="font-bold">Testnet wallet</h2><p className="muted mt-1 text-xs">Connect an EVM wallet to Base Sepolia. Never share your recovery phrase.</p>{walletAddress && <p className="mt-2 break-all font-mono text-xs text-cyan-200">{walletAddress} · {walletNetwork}</p>}</div><button onClick={connectWallet} className="primary-btn">{walletAddress?"Reconnect wallet":"Connect wallet"}</button></div></section>
      {session?.user.app_metadata?.role === "admin" && <section id="admin" className="shell mt-10"><div className="mb-4"><p className="text-xs font-bold tracking-[.2em] text-violet-300">OWNER CONTROLS</p><h2 className="mt-1 text-2xl font-bold">NOVA admin dashboard</h2><p className="muted mt-1 text-xs">Publish quests and review member submissions. All approvals are recorded.</p></div>
        <div className="panel p-5"><h3 className="font-bold">Create a quest</h3><form onSubmit={createQuest} className="mt-4 grid gap-3"><input required minLength={3} maxLength={100} value={newQuestTitle} onChange={e=>setNewQuestTitle(e.target.value)} placeholder="Quest title" className="rounded-xl border border-white/10 bg-black/20 px-3 py-3 text-sm text-white"/><textarea value={newQuestDescription} onChange={e=>setNewQuestDescription(e.target.value)} maxLength={2000} rows={3} placeholder="Describe what members need to do" className="rounded-xl border border-white/10 bg-black/20 px-3 py-3 text-sm text-white"/><div className="grid grid-cols-2 gap-3"><input type="number" min="0" max="100000" required value={newQuestReward} onChange={e=>setNewQuestReward(e.target.value)} placeholder="Reward NP" className="min-w-0 rounded-xl border border-white/10 bg-black/20 px-3 py-3 text-sm text-white"/><select value={newQuestStatus} onChange={e=>setNewQuestStatus(e.target.value)} className="min-w-0 rounded-xl border border-white/10 bg-slate-900 px-3 py-3 text-sm text-white"><option value="draft">Save as draft</option><option value="active">Publish now</option></select></div><button disabled={busy} className="primary-btn">Create quest</button></form></div>
        <div className="mt-5 grid gap-3"><h3 className="font-bold">Pending quest submissions ({adminSubmissions.length})</h3>{adminSubmissions.length===0?<div className="panel p-4 text-sm muted">No submissions waiting for review.</div>:adminSubmissions.map(row=><div className="panel p-4" key={row.id}><div className="font-semibold text-sm">{row.quests?.title || "Quest"}</div><p className="muted mt-1 text-xs">Member: {row.user_id}</p><p className="mt-3 whitespace-pre-wrap break-words text-sm">{row.evidence || "No evidence provided"}</p><div className="mt-4 flex gap-2"><button disabled={busy} onClick={()=>reviewQuest(row.id,"approved")} className="primary-btn flex-1">Approve</button><button disabled={busy} onClick={()=>reviewQuest(row.id,"rejected")} className="flex-1 rounded-xl border border-white/15 py-3 text-sm">Reject</button></div></div>)}</div>
        <div className="mt-6 grid gap-3"><h3 className="font-bold">Pending referrals ({adminReferrals.length})</h3><div className="panel p-4"><label className="grid gap-2 text-xs text-slate-300">Reward for verified inviter (NP)<input type="number" min="0" max="100000" value={referralReward} onChange={e=>setReferralReward(e.target.value)} className="rounded-xl border border-white/10 bg-black/20 px-3 py-3 text-sm text-white"/></label></div>{adminReferrals.length===0?<div className="panel p-4 text-sm muted">No referrals waiting for review.</div>:adminReferrals.map(row=><div className="panel p-4" key={row.id}><p className="text-xs muted">Inviter: {row.referrer_id}</p><p className="mt-1 break-all text-xs muted">New member: {row.referred_user_id}</p><div className="mt-3 flex gap-2"><button disabled={busy} onClick={()=>reviewReferral(row.id,"approved")} className="primary-btn flex-1">Verify & reward</button><button disabled={busy} onClick={()=>reviewReferral(row.id,"rejected")} className="flex-1 rounded-xl border border-white/15 py-3 text-sm">Reject</button></div></div>)}</div>
      </section>}
      </div>}
      <footer className="shell mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-xs text-slate-500"><span>© 2026 NOVA Network</span><span className="flex items-center gap-2"><CircleHelp size={14}/> NOVA Points are not cryptocurrency.</span></footer>
    </main>
  );
}
