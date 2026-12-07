export default function Loading() {
  return <main id="main-content" className="shell flex min-h-[70vh] items-center justify-center" aria-live="polite">
    <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#10182b]/80 p-6 text-center">
      <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-violet-300/20 border-t-violet-300"/>
      <p className="mt-4 text-sm font-semibold">Preparing your NOVA space</p>
      <p className="muted mt-2 text-xs">Loading the page securely…</p>
    </div>
  </main>;
}
