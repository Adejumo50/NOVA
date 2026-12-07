import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return <main id="main-content" className="shell flex min-h-screen items-center justify-center py-12">
    <div className="panel w-full max-w-lg p-7 text-center sm:p-10">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-violet-400/10 text-violet-200"><Compass size={25}/></div>
      <p className="nova-eyebrow mt-5">404 · SPACE NOT FOUND</p>
      <h1 className="mt-3 text-3xl font-black">This page isn't here.</h1>
      <p className="muted mt-3 text-sm leading-6">The link may be outdated or the page may have moved. Head back to the NOVA overview and choose another space.</p>
      <Link href="/" className="primary-btn mt-6 no-underline"><ArrowLeft size={16}/> Back to NOVA</Link>
    </div>
  </main>;
}
