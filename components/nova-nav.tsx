"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, ChevronRight, Compass, LayoutDashboard, LogOut, Rocket, X, BriefcaseBusiness, Vote } from "lucide-react";
import { supabase } from "@/lib/supabase";

const links = [
  { label: "Home", href: "/", icon: Rocket, group: "OVERVIEW" },
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, group: "OVERVIEW" },
  { label: "Earn & Quests", href: "/earn", group: "PARTICIPATE" },
  { label: "Trade", href: "/trade", group: "PARTICIPATE" },
  { label: "Discover Tokens", href: "/discover", group: "EXPLORE" },
  { label: "Wallet", href: "/wallet", group: "EXPLORE" },
  { label: "Academy", href: "/academy", group: "LEARN" },
  { label: "NOVA Pulse", href: "/community", group: "COMMUNITY" },
  { label: "NOVA Guild", href: "/guild", icon: BriefcaseBusiness, group: "COMMUNITY" },
  { label: "NOVA Council", href: "/council", icon: Vote, group: "COMMUNITY" },
  { label: "Profile", href: "/profile", group: "ACCOUNT" }
] as const;

const groups = ["OVERVIEW", "PARTICIPATE", "EXPLORE", "LEARN", "COMMUNITY", "ACCOUNT"] as const;

export function NovaNav() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [authMessage, setAuthMessage] = useState("");
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  useEffect(() => {
    if (!supabase) { setAuthReady(true); return; }
    let active = true;
    supabase.auth.getUser().then(({ data }) => {
      if (active) { setEmail(data.user?.email ?? null); setAuthReady(true); }
    }).catch(() => { if (active) setAuthReady(true); });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setEmail(session?.user.email ?? null);
    });
    return () => { active = false; data.subscription.unsubscribe(); };
  }, []);

  async function signOut() {
    if (!supabase || signingOut) return;
    setSigningOut(true);
    setAuthMessage("");
    const { error } = await supabase.auth.signOut();
    setAuthMessage(error ? "Could not sign out. Please try again." : "You have signed out.");
    setSigningOut(false);
    setOpen(false);
  }

  const menu = open && mounted ? createPortal(
    <div className="fixed inset-0 z-[9999] flex h-[100dvh] w-screen justify-end overflow-hidden text-white" role="presentation">
      <button type="button" aria-label="Close navigation menu" onClick={() => setOpen(false)} className="absolute inset-0 h-full w-full cursor-default bg-[#020617]/80 backdrop-blur-sm" />
      <section id="nova-navigation" role="dialog" aria-modal="true" aria-label="Explore NOVA" className="relative z-10 flex h-full w-full max-w-[480px] flex-col overflow-hidden border-l border-white/10 bg-[#0b1324] shadow-2xl shadow-black/60">
        <div className="flex shrink-0 items-center justify-between border-b border-white/[.08] px-5 pb-5 pt-[max(1.25rem,env(safe-area-inset-top))]">
          <Link href="/" onClick={() => setOpen(false)} className="flex items-center gap-3 no-underline text-white">
            <span className="grid h-11 w-11 place-items-center rounded-2xl border border-violet-300/25 bg-violet-400/10 text-violet-200"><Rocket size={21}/></span>
            <span><span className="block text-lg font-black tracking-[.18em]">NOVA</span><span className="block text-[9px] font-semibold tracking-[.16em] text-slate-500">ONE CONNECTED ECOSYSTEM</span></span>
          </Link>
          <button type="button" onClick={() => { setOpen(false); triggerRef.current?.focus(); }} aria-label="Close menu" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/[.06] px-4 text-sm font-semibold text-white transition hover:bg-white/10"><X size={17}/> Close</button>
        </div>

        <div className="shrink-0 px-5 pb-4 pt-5">
          <p className="text-[10px] font-extrabold tracking-[.22em] text-violet-300">YOUR NOVA ECOSYSTEM</p>
          <p className="mt-1 text-sm text-slate-400">Choose a space. Every section has its own tools and activities.</p>
        </div>

        <nav aria-label="NOVA sections" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-6">
          <div className="space-y-5">
            {groups.map(group => {
              const items = links.filter(item => item.group === group);
              if (!items.length) return null;
              return <div key={group}>
                <p className="mb-2 px-1 text-[9px] font-bold tracking-[.2em] text-slate-500">{group}</p>
                <div className="grid grid-cols-1 gap-2">
                  {items.map(({ label, href, icon: Icon }) => {
                    const active = pathname === href || (href !== "/" && pathname.startsWith(href + "/"));
                    return <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={active ? "page" : undefined}
                      className={`flex min-h-[58px] items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm no-underline transition ${active ? "border-violet-300/40 bg-violet-400/15 font-semibold text-white" : "border-white/[.07] bg-white/[.025] text-slate-200 hover:border-violet-300/25 hover:bg-white/[.06]"}`}>
                      <span className="flex items-center gap-3">{Icon ? <Icon size={17} className={active ? "text-violet-200" : "text-slate-400"}/> : <span className="h-[17px] w-[17px]"/>}<span>{label}</span></span>
                      {active ? <span className="rounded-full bg-violet-300/10 px-2.5 py-1 text-[9px] font-bold tracking-wider text-violet-200">YOU ARE HERE</span> : <ChevronRight size={16} className="text-slate-500"/>}
                    </Link>;
                  })}
                </div>
              </div>;
            })}
          </div>
        </nav>

        <div className="shrink-0 border-t border-white/[.08] bg-[#080f1e] px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
          {authReady && (email
            ? <div className="space-y-2"><p className="truncate px-1 text-xs text-slate-400">Signed in as <span className="text-slate-200">{email}</span></p><button type="button" onClick={signOut} disabled={signingOut} className="flex min-h-12 w-full items-center gap-2 rounded-xl border border-rose-300/15 px-4 text-left text-sm font-semibold text-rose-200 transition hover:bg-rose-400/[.08]"><LogOut size={16}/>{signingOut ? "Signing out…" : "Sign out"}</button></div>
            : <Link href="/#join-nova" onClick={() => setOpen(false)} className="primary-btn flex w-full no-underline">Sign in or create account</Link>)}
          {authMessage && <p role="status" className="muted px-3 py-2 text-xs">{authMessage}</p>}
        </div>
      </section>
    </div>,
    document.body
  ) : null;

  return (
    <>
      <header className="shell relative z-50 flex min-h-[76px] items-center justify-between gap-3 border-b border-white/[.06] py-3">
        <Link href="/" aria-label="NOVA home" className="flex min-w-0 shrink items-center gap-3 no-underline text-white">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-violet-300/25 bg-violet-400/10 text-violet-200 shadow-lg shadow-violet-950/20"><Rocket size={21}/></span>
          <span className="min-w-0"><span className="block text-lg font-black tracking-[.2em]">NOVA</span><span className="block whitespace-nowrap text-[9px] font-semibold tracking-[.14em] text-slate-500">ONE CONNECTED ECOSYSTEM</span></span>
        </Link>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {authReady && (email
            ? <Link href="/dashboard" className="hidden min-h-10 items-center gap-2 rounded-xl border border-cyan-300/20 bg-cyan-300/[.06] px-3 text-xs font-semibold text-cyan-100 no-underline sm:inline-flex"><span className="h-1.5 w-1.5 rounded-full bg-emerald-300"/>{email.length > 22 ? email.slice(0, 19) + "…" : email}</Link>
            : <Link href="/#join-nova" className="hidden min-h-10 items-center rounded-xl border border-white/10 px-3 text-xs font-semibold text-slate-200 no-underline transition hover:bg-white/[.06] sm:inline-flex">Sign in</Link>)}
          <button ref={triggerRef} type="button" aria-label={open ? "Close NOVA navigation" : "Open NOVA navigation"} aria-expanded={open} aria-controls="nova-navigation" onClick={() => setOpen(value => !value)}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/[.06] px-3.5 py-2.5 text-sm font-semibold text-white transition hover:border-violet-300/40 hover:bg-violet-400/10">
            {open ? <X size={18}/> : <Compass size={18}/>}<span>Explore</span><ChevronDown size={14} className={open ? "rotate-180 transition-transform" : "transition-transform"}/>
          </button>
        </div>
      </header>
      {menu}
    </>
  );
}
