import Link from "next/link";
import { NovaNav } from "@/components/nova-nav";

type Props = { title: string; eyebrow?: string; description: string; status?: string; children?: React.ReactNode };
export function SpacePage({title,eyebrow="NOVA ECOSYSTEM",description,status="IN DEVELOPMENT",children}:Props) {
 return <main className="min-h-screen pb-16"><NovaNav/><section className="shell pt-8">
  <div className="mb-7"><p className="mb-2 text-xs font-bold tracking-[.22em] text-violet-300">{eyebrow}</p><h1 className="text-3xl font-black sm:text-5xl">{title}</h1><p className="muted mt-3 max-w-2xl text-sm leading-6">{description}</p></div>
  <div className="panel p-6 sm:p-8"><p className="text-xs font-bold tracking-widest text-cyan-200">{status}</p>{children || <p className="muted mt-3 text-sm">This NOVA space has its own page and URL. Its features will be added and tested here as development continues.</p>}</div>
  <Link href="/" className="mt-6 inline-block text-sm text-violet-300 no-underline">← Back to NOVA home</Link>
 </section></main>;
}
