"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, ChevronRight, Compass, LayoutDashboard, LogOut, Menu, Rocket, X } from "lucide-react";
import { supabase } from "@/lib/supabase";

const links = [
  { label: "Home", href: "/", icon: Rocket },
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Earn & Quests", href: "/earn" },
  { label: "Trade", href: "/trade" },
  { label: "Discover Tokens", href: "/discover" },
  { label: "Wallet", href: "/wallet" },
  { label: "Academy", href: "/academy" },
  { label: "Community", href: "/community" },
  { label: "Profile", href: "/profile" }
] as const;

export function NovaNav() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [authMessage, setAuthMessage] = useState("");
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!supabase) { setAuthReady(true); return; }
    let mounted = true;
    supabase.auth.getUser().then(({ data }) => {
      if (mounted) { setEmail(data.user?.email ?? null); setAuthReady(true); }
    }).catch(() => { if (mounted) setAuthReady(true); });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) setEmail(session?.user.email ?? null);
    });
    return () => { mounted = false; data.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    if (!open) return;
    function handlePointer(event: PointerEvent) {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) setOpen(false);
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") { setOpen(false); triggerRef.current?.focus(); }
    }
    document.addEventListener("pointerdown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("pointerdown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  async function signOut() {
    if (!supabase || signingOut) return;
    setSigningOut(true); setAuthMessage("");
    const { error } = await supabase.auth.signOut();
    setAuthMessage(error ? "Could not sign out. Please try again." : "You have signed out.");
    setSigningOut(false); setOpen(false);
  }

  return (
    <header ref={headerRef} className="shell relative z-50 flex min-h-[76px] items-center justify-between gap-3 border-b border-white/[.06] py-3">
      <Link href="/" aria-label="NOVA home" className="flex shrink-0 items-center gap-3 no-underline text-white" onClick={() => setOpen(false)}>
        <span className="grid h-10 w-10 place-items-center rounded-2xl border border-violet-300/25 bg-violet-400/10 text-violet-200 shadow-lg shadow-violet-950/20"><Rocket size={21}/></span>
        <span><span className="block text-lg font-black tracking-[.2em]">NOVA</span><span className="block text-[9px] font-semibold tracking-[.18em] text-slate-500">ONE CONNECTED ECOSYSTEM</span></span>
      </Link>

      <div className="flex items-center gap-2 sm:gap-3">
        {authReady && (email
          ? <Link href="/dashboard" className="hidden min-h-10 items-center gap-2 rounded-xl border border-cyan-300/20 bg-cyan-300/[.06] px-3 text-xs font-semibold text-cyan-100 no-underline sm:inline-flex"><span className="h-1.5 w-1.5 rounded-full bg-emerald-300"/>{email.length > 22 ? email.slice(0, 19) + "…" : email}</Link>
          : <Link href="/#join-nova" className="hidden min-h-10 items-center rounded-xl border border-white/10 px-3 text-xs font-semibold text-slate-200 no-underline transition hover:bg-white/[.06] sm:inline-flex">Sign in</Link>)}
        <button ref={triggerRef} type="button" aria-label={open ? "Close NOVA navigation" : "Open NOVA navigation"} aria-expanded={open} aria-controls="nova-navigation" onClick={() => setOpen(value => !value)}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/[.06] px-3.5 py-2.5 text-sm font-semibold text-white transition hover:border-violet-300/40 hover:bg-violet-400/10">
          {open ? <X size={18}/> : <Compass size={18}/>}<span>{open ? "Close" : "Explore"}</span><ChevronDown size={14} className={open ? "rotate-180 transition-transform" : "transition-transform"}/>
        </button>
      </div>

      {open && <nav id="nova-navigation" aria-label="NOVA navigation" className="absolute right-0 top-[calc(100%-1px)] grid max-h-[calc(100dvh-6rem)] w-[min(94vw,390px)] gap-1 overflow-y-auto rounded-2xl border border-white/10 bg-[#0e1729] p-3 shadow-2xl shadow-black/70 ring-1 ring-white/[.04]">
        <div className="flex items-center justify-between px-3 pb-2 pt-1"><div><p className="text-[10px] font-extrabold tracking-[.2em] text-violet-300">EXPLORE NOVA</p><p className="muted mt-1 text-[11px]">Choose a space to continue</p></div><span className="rounded-full border border-white/10 px-2 py-1 text-[9px] text-slate-500">9 SPACES</span></div>
        <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
          {links.map(({label,href}) => {
            const active = pathname === href;
            return <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={active ? "page" : undefined}
              className={`flex min-h-11 items-center justify-between gap-2 rounded-xl px-3 py-3 text-sm no-underline transition ${active ? "bg-violet-400/15 font-semibold text-violet-100 ring-1 ring-violet-300/15" : "text-slate-200 hover:bg-white/[.07]"}`}>
              <span>{label}</span>{active ? <span className="text-[9px] font-bold tracking-wider text-violet-300">CURRENT</span> : <ChevronRight size={14} className="text-slate-600"/>}
            </Link>;
          })}
        </div>
        <div className="mt-2 border-t border-white/[.08] pt-2">
          {email ? <button type="button" onClick={signOut} disabled={signingOut} className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-left text-sm text-rose-200 transition hover:bg-rose-400/[.08]"><LogOut size={16}/>{signingOut ? "Signing out…" : "Sign out"}</button> : <Link href="/#join-nova" onClick={() => setOpen(false)} className="primary-btn flex w-full no-underline">Sign in or create account</Link>}
          {authMessage && <p role="status" className="muted px-3 py-2 text-xs">{authMessage}</p>}
        </div>
      </nav>}
    </header>
  );
}
