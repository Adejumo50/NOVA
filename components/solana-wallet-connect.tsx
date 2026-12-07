"use client";

import { useEffect, useState } from "react";
import { Check, Copy, ExternalLink, Wallet } from "lucide-react";

type PublicKeyLike = { toString(): string };
type SolanaProvider = {
  isPhantom?: boolean;
  isSolflare?: boolean;
  publicKey?: PublicKeyLike | null;
  connect: (options?: { onlyIfTrusted?: boolean }) => Promise<{ publicKey?: PublicKeyLike } | undefined>;
  disconnect: () => Promise<void>;
};
declare global {
  interface Window {
    solana?: SolanaProvider;
    phantom?: { solana?: SolanaProvider };
    solflare?: SolanaProvider;
  }
}

export function SolanaWalletConnect() {
  const [address, setAddress] = useState("");
  const [walletName, setWalletName] = useState("");
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);\n  const [networkStatus, setNetworkStatus] = useState<"checking" | "online" | "offline">("checking");\n\n  useEffect(() => {\n    let active = true;\n    fetch("/api/solana/status", { cache: "no-store" }).then(async response => {\n      const data = await response.json();\n      if (active) setNetworkStatus(response.ok && data.healthy ? "online" : "offline");\n    }).catch(() => { if (active) setNetworkStatus("offline"); });\n    return () => { active = false; };\n  }, []);

  async function connect(name: "Phantom" | "Solflare") {
    setBusy(name); setNotice("");
    try {
      const provider = name === "Phantom"
        ? (window.phantom?.solana || (window.solana?.isPhantom ? window.solana : undefined))
        : (window.solflare || (window.solana?.isSolflare ? window.solana : undefined));
      if (!provider) {
        const url = name === "Phantom" ? "https://phantom.app/" : "https://solflare.com/";
        setNotice(name + " wallet was not detected. Install or open its official app/browser, then return to NOVA.");
        window.open(url, "_blank", "noopener,noreferrer");
        return;
      }
      const result = await provider.connect();
      const key = result?.publicKey || provider.publicKey;
      if (!key) throw new Error("The wallet connected but did not return a public address. Please try again.");
      setAddress(key.toString());
      setWalletName(name);
      setNotice("Wallet connected. NOVA has access to your public address only.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Wallet connection was not completed.";
      setNotice(message);
    } finally {
      setBusy("");
    }
  }

  async function disconnect() {
    try {
      const provider = walletName === "Phantom"
        ? (window.phantom?.solana || window.solana)
        : (window.solflare || window.solana);
      await provider?.disconnect();
    } catch { /* The local NOVA session is still cleared below. */ }
    setAddress(""); setWalletName(""); setNotice("Wallet disconnected from this NOVA page.");
  }

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch { setNotice("Could not copy automatically. You can select the address to copy it."); }
  }

  return <div className="mt-5">\n    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-300/15 bg-cyan-300/[.04] px-4 py-3"><div><p className="text-[10px] font-bold tracking-[.15em] text-cyan-200">NOVA DEVELOPMENT NETWORK</p><p className="mt-1 text-xs text-slate-300">Solana Devnet · Test assets only</p></div><span className={"rounded-full px-3 py-1 text-[10px] font-bold "+(networkStatus==="online"?"bg-emerald-400/10 text-emerald-300":networkStatus==="offline"?"bg-amber-400/10 text-amber-200":"bg-white/10 text-slate-300")}>{networkStatus==="online"?"RPC ONLINE":networkStatus==="offline"?"RPC CHECK FAILED":"CHECKING RPC"}</span></div>
    {address ? <div className="rounded-2xl border border-cyan-300/20 bg-cyan-300/5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3"><span className="text-sm font-semibold text-cyan-100">{walletName} connected</span><span className="text-xs text-cyan-200">Public address</span></div>
      <p className="mt-3 break-all font-mono text-xs leading-6 text-slate-200">{address}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button onClick={copyAddress} className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-xs font-semibold text-white">{copied ? <Check size={15}/> : <Copy size={15}/>} {copied ? "Copied" : "Copy address"}</button>
        <a href={"https://explorer.solana.com/address/"+address+"?cluster=devnet"} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-xs font-semibold text-white no-underline">View on Solana Explorer <ExternalLink size={14}/></a>
        <button onClick={disconnect} className="rounded-xl border border-rose-300/20 px-4 py-2 text-xs font-semibold text-rose-200">Disconnect</button>
      </div>
    </div> : <div className="grid gap-3 sm:grid-cols-2">
      <button disabled={!!busy} onClick={()=>connect("Phantom")} className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/20 p-5 text-left text-sm font-semibold text-white hover:border-violet-300/40 disabled:opacity-50"><span className="flex items-center gap-3"><Wallet size={20} className="text-violet-300"/> Phantom</span><span className="text-xs text-slate-400">{busy==="Phantom" ? "Connecting…" : "Connect"}</span></button>
      <button disabled={!!busy} onClick={()=>connect("Solflare")} className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/20 p-5 text-left text-sm font-semibold text-white hover:border-orange-300/40 disabled:opacity-50"><span className="flex items-center gap-3"><Wallet size={20} className="text-orange-300"/> Solflare</span><span className="text-xs text-slate-400">{busy==="Solflare" ? "Connecting…" : "Connect"}</span></button>
    </div>}
    {notice && <p role="status" className="mt-4 rounded-xl border border-violet-300/20 bg-violet-300/10 p-3 text-xs leading-5 text-violet-100">{notice}</p>}
    <p className="muted mt-5 text-xs leading-5">NOVA is currently configured for Devnet testing. Set your Phantom or Solflare wallet to Solana Devnet before using test features. The connection button reads your public address only; it does not independently verify the wallet app network or request signatures, token approvals or transactions. Never type or share your recovery phrase or private key.</p>
  </div>;
}
