"use client";

import { useState } from "react";
import { Activity, ArrowUpRight, Check, ChevronRight, CircleHelp, Coins, Flame, Gift, Menu, Rocket, ShieldCheck, Sparkles, Target, Users, Wallet, Zap } from "lucide-react";

const tasks = [
  { title: "Explore the NOVA dashboard", detail: "Get familiar with your member space", points: 20, icon: Sparkles },
  { title: "Read the community guidelines", detail: "Help keep NOVA safe for everyone", points: 30, icon: ShieldCheck },
  { title: "Invite a friend", detail: "Referral rewards activate after verification", points: 50, icon: Users }
];

export default function Home() {
  const [claimed, setClaimed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const points = claimed ? 120 : 100;

  return (
    <main className="min-h-screen pb-12">
      <header className="shell flex items-center justify-between py-5">
        <a href="#" className="flex items-center gap-3 no-underline text-white">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-violet-500/20 text-violet-300"><Rocket size={22}/></span>
          <span className="text-xl font-black tracking-[.18em]">NOVA</span>
        </a>
        <nav className="hidden items-center gap-7 sm:flex">
          <a className="nav-link" href="#dashboard">Dashboard</a>
          <a className="nav-link" href="#quests">Quests</a>
          <a className="nav-link" href="#referrals">Referrals</a>
        </nav>
        <button aria-label="Toggle menu" onClick={() => setMenuOpen(!menuOpen)} className="rounded-xl border border-white/10 p-2 text-white sm:hidden"><Menu size={20}/></button>
        <div className="hidden rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-300 sm:block">PREVIEW MODE</div>
      </header>
      {menuOpen && <nav className="shell mb-4 flex gap-5 rounded-xl border border-white/10 bg-slate-900 p-4 sm:hidden"><a className="nav-link" href="#dashboard">Dashboard</a><a className="nav-link" href="#quests">Quests</a><a className="nav-link" href="#referrals">Referrals</a></nav>}

      <section id="dashboard" className="shell pt-7">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div><p className="mb-2 text-xs font-bold tracking-[.22em] text-violet-300">WELCOME TO YOUR NEXT CHAPTER</p><h1 className="text-3xl font-black sm:text-4xl">Your journey starts <span className="gradient-text">here.</span></h1><p className="muted mt-2 text-sm">Build your momentum in the NOVA ecosystem.</p></div>
          <span className="rounded-full border border-amber-300/20 bg-amber-300/10 px-3 py-2 text-xs text-amber-200">● Demo account</span>
        </div>

        <div className="panel relative overflow-hidden p-6 sm:p-8">
          <div className="absolute -right-12 -top-16 h-56 w-56 rounded-full bg-violet-500/10 blur-3xl"/>
          <div className="relative grid gap-7 sm:grid-cols-[1.3fr_.7fr] sm:items-center">
            <div>
              <div className="flex items-center gap-2 text-sm text-slate-300"><Coins size={17} className="text-cyan-300"/> NOVA POINTS <span className="rounded-md bg-white/5 px-2 py-1 text-[10px] tracking-wider">PREVIEW</span></div>
              <div className="my-3 text-5xl font-black tracking-tight sm:text-6xl">{points.toLocaleString()} <span className="text-lg font-semibold text-slate-400">NP</span></div>
              <p className="muted text-sm">Demo balance · points have no cash or token value.</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/20 p-5">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold"><Flame size={18} className="text-orange-300"/> Daily check-in</div>
              <p className="muted mb-4 text-xs">Come back daily and keep your participation streak going.</p>
              <button className="primary-btn w-full" disabled={claimed} onClick={() => setClaimed(true)}>{claimed ? <span className="inline-flex items-center gap-2"><Check size={16}/> Demo claimed</span> : "Try demo check-in · +20 NP"}</button>
              <p className="mt-3 text-center text-[10px] text-slate-500">Preview only — not saved to an account.</p>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[{label:"Current streak",value:claimed ? "1 day" : "0 days",icon:Flame},{label:"Quests available",value:"3",icon:Target},{label:"Referral invites",value:"0",icon:Users},{label:"Account status",value:"Preview",icon:Activity}].map((item) => <div className="panel p-4" key={item.label}><item.icon size={18} className="mb-3 text-violet-300"/><div className="text-lg font-bold">{item.value}</div><div className="muted mt-1 text-xs">{item.label}</div></div>)}
        </div>
      </section>

      <section id="quests" className="shell mt-10">
        <div className="mb-4 flex items-center justify-between"><div><p className="text-xs font-bold tracking-[.2em] text-cyan-300">TAKE ACTION</p><h2 className="mt-1 text-2xl font-bold">Starter quests</h2></div><a href="#quests" className="flex items-center gap-1 text-xs text-violet-300">View all <ChevronRight size={15}/></a></div>
        <div className="grid gap-3">
          {tasks.map((task) => <div key={task.title} className="panel flex items-center gap-4 p-4"><div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-violet-500/10 text-violet-300"><task.icon size={20}/></div><div className="min-w-0 flex-1"><h3 className="text-sm font-semibold">{task.title}</h3><p className="muted mt-1 text-xs">{task.detail}</p></div><div className="whitespace-nowrap text-right"><div className="text-sm font-bold text-cyan-200">+{task.points}</div><div className="text-[10px] text-slate-500">demo NP</div></div><ArrowUpRight size={16} className="text-slate-500"/></div>)}
        </div>
      </section>

      <section id="referrals" className="shell mt-8">
        <div className="panel flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="flex gap-3"><div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-cyan-400/10 text-cyan-200"><Gift size={21}/></div><div><h2 className="font-bold">Grow with your community</h2><p className="muted mt-1 text-xs">Referral tracking will be enabled after account setup.</p></div></div>
          <button disabled className="rounded-xl border border-white/10 px-4 py-3 text-xs font-semibold text-slate-400">Coming soon</button>
        </div>
      </section>

      <footer className="shell mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-xs text-slate-500"><span>© 2026 NOVA Network · Early preview</span><span className="flex items-center gap-2"><CircleHelp size={14}/> Points are not cryptocurrency.</span></footer>
    </main>
  );
}
