"use client";

import { useEffect } from "react";
import { RefreshCw, Rocket } from "lucide-react";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Keep the recovery UI quiet; details are intentionally not exposed to visitors.
  }, []);

  return (
    <main id="main-content" className="shell flex min-h-screen items-center justify-center py-12">
      <section className="panel w-full max-w-lg p-7 text-center">
        <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-violet-500/15 text-violet-300"><Rocket size={26}/></div>
        <h1 className="text-2xl font-bold">NOVA needs a refresh</h1>
        <p className="muted mt-3 text-sm">The page could not finish loading. Your account data is stored separately. Try loading NOVA again.</p>
        <button onClick={() => reset()} className="primary-btn mt-6 inline-flex items-center gap-2"><RefreshCw size={16}/> Try again</button>
      </section>
    </main>
  );
}
