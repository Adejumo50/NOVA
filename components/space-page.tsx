import Link from "next/link";
import { ArrowLeft, ArrowUpRight, CircleHelp } from "lucide-react";
import { NovaNav } from "@/components/nova-nav";

type Props = {
  title: string;
  eyebrow?: string;
  description: string;
  status?: string;
  children?: React.ReactNode;
};

export function SpacePage({
  title,
  eyebrow = "NOVA ECOSYSTEM",
  description,
  status = "AVAILABLE",
  children
}: Props) {
  return (
    <main id="main-content" className="min-h-screen pb-12">
      <NovaNav />
      <section className="shell pt-7 sm:pt-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="inline-flex min-h-9 items-center gap-2 text-xs font-medium text-slate-400 no-underline transition hover:text-white"><ArrowLeft size={14}/> Back to overview</Link>
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan-300/15 bg-cyan-300/[.05] px-3 py-1.5 text-[9px] font-bold tracking-[.16em] text-cyan-200"><span className="h-1.5 w-1.5 rounded-full bg-cyan-300"/>{status}</span>
        </div>
        <div className="mb-7 max-w-3xl">
          <p className="nova-eyebrow">{eyebrow}</p>
          <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-5xl">{title}</h1>
          <p className="muted mt-3 max-w-2xl text-sm leading-7 sm:text-base">{description}</p>
        </div>
        <div className="panel p-4 sm:p-7 lg:p-8">
          {children || <p className="muted text-sm">This NOVA space is being prepared.</p>}
        </div>
        <div className="mt-6 grid gap-3 rounded-2xl border border-white/[.07] bg-white/[.02] p-4 sm:grid-cols-[1fr_auto] sm:items-center sm:px-5">
          <div className="flex items-start gap-3"><CircleHelp size={17} className="mt-0.5 shrink-0 text-violet-300"/><p className="muted text-xs leading-5">Need help? Keep your wallet recovery phrase and private keys private. NOVA Points are participation points, not cash or cryptocurrency.</p></div>
          <Link href="/community" className="inline-flex items-center gap-1 text-xs font-semibold text-violet-200 no-underline hover:text-white">Community support <ArrowUpRight size={14}/></Link>
        </div>
      </section>
      <footer className="shell mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/[.07] pt-5 text-[11px] text-slate-500"><span>© 2026 NOVA Network</span><span>Learn · Explore · Participate · Build</span></footer>
    </main>
  );
}
