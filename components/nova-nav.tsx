"use client";
import { useState } from "react";
import Link from "next/link";
import { Menu, X, Rocket } from "lucide-react";

const links = [
  ["Home", "/"], ["Dashboard", "/dashboard"], ["Earn & Tasks", "/earn"],
  ["Trade", "/trade"], ["Discover Tokens", "/discover"], ["Wallet", "/wallet"],
  ["Academy", "/academy"], ["Community", "/community"], ["Profile", "/profile"]
];

export function NovaNav() {
  const [open, setOpen] = useState(false);
  return <header className="shell flex items-center justify-between py-5">
    <Link href="/" className="flex items-center gap-3 no-underline text-white" onClick={()=>setOpen(false)}>
      <span className="grid h-10 w-10 place-items-center rounded-2xl bg-violet-500/20 text-violet-300"><Rocket size={22}/></span>
      <span className="text-xl font-black tracking-[.18em]">NOVA</span>
    </Link>
    <button aria-label={open ? "Close NOVA menu" : "Open NOVA menu"} aria-expanded={open} onClick={()=>setOpen(!open)} className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-semibold text-white">
      {open ? <X size={19}/> : <Menu size={19}/>} Menu
    </button>
    {open && <nav aria-label="NOVA navigation" className="absolute right-4 top-20 z-30 grid w-[min(90vw,340px)] gap-1 rounded-2xl border border-violet-300/20 bg-[#11182b] p-3 shadow-2xl">
      {links.map(([label,href])=><Link key={href} href={href} onClick={()=>setOpen(false)} className="rounded-xl px-4 py-3 text-sm text-slate-200 no-underline hover:bg-white/10">{label}{href==="/trade" ? <span className="ml-2 text-[10px] text-cyan-300">CORE PRODUCT</span> : null}</Link>)}
    </nav>}
  </header>;
}
