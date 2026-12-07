"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Rocket, ChevronRight } from "lucide-react";

const links = [
  ["Home", "/"], ["Dashboard", "/dashboard"], ["Earn & Tasks", "/earn"],
  ["Trade", "/trade"], ["Discover Tokens", "/discover"], ["Wallet", "/wallet"],
  ["Academy", "/academy"], ["Community", "/community"], ["Profile", "/profile"]
] as const;

export function NovaNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const menuRef = useRef<HTMLElement>(null);

  useEffect(() => { setOpen(false); }, [pathname]);

  useEffect(() => {
    if (!open) return;
    function handlePointer(event: PointerEvent) {
      if (event.target instanceof Node && !menuRef.current?.contains(event.target)) setOpen(false);
    }
    function handleKey(event: KeyboardEvent) { if (event.key === "Escape") setOpen(false); }
    document.addEventListener("pointerdown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("pointerdown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  return (
    <header className="shell relative z-50 flex items-center justify-between py-4 sm:py-5">
      <Link href="/" className="flex items-center gap-3 no-underline text-white" onClick={() => setOpen(false)}>
        <span className="grid h-10 w-10 place-items-center rounded-2xl border border-violet-300/20 bg-violet-400/10 text-violet-200"><Rocket size={21}/></span>
        <span className="text-xl font-black tracking-[.18em]">NOVA</span>
      </Link>
      <div className="flex items-center gap-3">
        <span className="hidden text-[11px] font-semibold tracking-[.18em] text-slate-500 sm:block">THE NOVA ECOSYSTEM</span>
        <button type="button" aria-label={open ? "Close NOVA navigation" : "Open NOVA navigation"} aria-expanded={open} aria-controls="nova-navigation" onClick={() => setOpen(value => !value)}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/[.06] px-4 py-2.5 text-sm font-semibold text-white transition hover:border-violet-300/40 hover:bg-violet-400/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-300">
          {open ? <X size={18}/> : <Menu size={18}/>} {open ? "Close" : "Explore"}
        </button>
      </div>
      {open && <nav ref={menuRef} id="nova-navigation" aria-label="NOVA navigation" className="absolute right-0 top-[calc(100%-2px)] grid w-[min(92vw,360px)] gap-1 rounded-2xl border border-white/10 bg-[#101729] p-3 shadow-2xl shadow-black/60">
        <p className="px-3 pb-2 pt-1 text-[10px] font-bold tracking-[.2em] text-slate-500">EXPLORE NOVA</p>
        {links.map(([label, href]) => {
          const active = pathname === href;
          return <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={active ? "page" : undefined}
            className={`flex min-h-11 items-center justify-between rounded-xl px-3 py-3 text-sm no-underline transition ${active ? "bg-violet-400/15 font-semibold text-violet-100" : "text-slate-200 hover:bg-white/[.07]"}`}>
            {label}{active ? <span className="text-[10px] font-semibold tracking-wider text-violet-300">YOU ARE HERE</span> : <ChevronRight size={15} className="text-slate-600"/>}
          </Link>;
        })}
      </nav>}
    </header>
  );
}
