"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell, BriefcaseBusiness, Coins, GraduationCap, House, LogOut, Menu,
  MessageCircle, Search, Sparkles, UserRound, Users, Vote, Wallet, X,
  ArrowLeftRight
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { NovaLogo } from "@/components/nova-logo";

const groups = [
  { title: "FINANCE", items: [
    { label: "NOVA Points", detail: "Your participation balance", href: "/dashboard", icon: Coins },
    { label: "Markets", detail: "Live charts and token markets", href: "/markets", icon: Search },
    { label: "NOVA Swap", detail: "Live quote preview", href: "/trade", icon: ArrowLeftRight },
    { label: "Wallet", detail: "Connect Phantom or Solflare", href: "/wallet", icon: Wallet },
    { label: "Discover", detail: "Explore Solana tokens", href: "/discover", icon: Search }
  ]},
  { title: "EARN", items: [
    { label: "Quests", detail: "Complete community missions", href: "/earn", icon: Sparkles },
    { label: "NOVA Academy", detail: "Learn Web3 step by step", href: "/academy", icon: GraduationCap }
  ]},
  { title: "COMMUNITY", items: [
    { label: "NOVA Pulse", detail: "Member posts and discussions", href: "/community", icon: MessageCircle },
    { label: "NOVA Guild", detail: "Opportunities and collaboration", href: "/guild", icon: BriefcaseBusiness },
    { label: "NOVA Council", detail: "Proposals and member votes", href: "/council", icon: Vote }
  ]},
  { title: "INFORMATION", items: [
    { label: "Profile", detail: "Your account and preferences", href: "/profile", icon: UserRound }
  ]}
];

const bottom = [
  { label: "Home", href: "/", icon: House },
  { label: "Finance", href: "/trade", icon: Wallet },
  { label: "Earn", href: "/earn", icon: Sparkles },
  { label: "Community", href: "/community", icon: Users }
];

export function NovaNav() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const pathname = usePathname();
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => { setOpen(false); }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  useEffect(() => {
    if (!supabase) { setReady(true); return; }
    let active = true;
    supabase.auth.getUser().then(({ data }) => {
      if (active) { setEmail(data.user?.email ?? null); setReady(true); }
    }).catch(() => { if (active) setReady(true); });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setEmail(session?.user.email ?? null);
    });
    return () => { active = false; data.subscription.unsubscribe(); };
  }, []);

  async function signOut() {
    if (!supabase || busy) return;
    setBusy(true);
    await supabase.auth.signOut();
    setEmail(null);
    setBusy(false);
    setOpen(false);
  }

  return (
    <>
      <header className="nova-topbar">
        <div className="nova-topbar-inner">
          <button ref={trigger} className="nova-menu-trigger" aria-label="Open NOVA navigation menu" aria-expanded={open} onClick={() => setOpen(value => !value)}>
            <Menu size={23} />
          </button>
          <NovaLogo />
          <div className="nova-topbar-actions">
            <Link href="/dashboard" className="nova-notification" aria-label="Notifications"><Bell size={20} /></Link>
            {ready && (email
              ? <Link href="/profile" className="nova-profile-chip"><span>{email[0].toUpperCase()}</span><b>{email.split("@")[0]}</b></Link>
              : <Link href="/#join-nova" className="nova-login-link">Sign in</Link>)}
          </div>
        </div>
      </header>

      {open && (
        <div className="nova-menu-layer" role="presentation">
          <button className="nova-menu-backdrop" aria-label="Close menu" onClick={() => setOpen(false)} />
          <section className="nova-menu-sheet" role="dialog" aria-modal="true" aria-label="NOVA menu">
            <header className="nova-menu-header">
              <NovaLogo />
              <button className="nova-close-button" onClick={() => setOpen(false)}><X size={19} /> Close</button>
            </header>
            <div className="nova-menu-intro"><b>EXPLORE NOVA</b><p>Choose a space to continue.</p></div>
            <div className="nova-menu-scroll">
              {groups.map(group => (
                <section className="nova-menu-group" key={group.title}>
                  <h2>{group.title}</h2>
                  <div className="nova-menu-grid">
                    {group.items.map(item => {
                      const Icon = item.icon;
                      const active = pathname === item.href;
                      return (
                        <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className={active ? "nova-menu-tile is-active" : "nova-menu-tile"}>
                          <Icon size={20} />
                          <span><strong>{item.label}</strong><small>{item.detail}</small></span>
                          <i>›</i>
                        </Link>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
            <footer className="nova-menu-footer">
              {ready && (email
                ? <><span>{email}</span><button onClick={signOut} disabled={busy}><LogOut size={15} />{busy ? "Signing out…" : "Sign out"}</button></>
                : <Link href="/#join-nova" onClick={() => setOpen(false)}>Sign in or create account</Link>)}
            </footer>
          </section>
        </div>
      )}

      <nav className="nova-bottom-nav" aria-label="Main navigation">
        {bottom.map(item => {
          const Icon = item.icon;
          const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
          return <Link key={item.href} href={item.href} className={active ? "active" : ""} aria-current={active ? "page" : undefined}><Icon size={19} /><span>{item.label}</span></Link>;
        })}
      </nav>
    </>
  );
}
