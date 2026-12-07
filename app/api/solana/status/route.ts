import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const configured = process.env.SOLANA_DEVNET_RPC_URL;
  const rpcUrl = configured || "https://api.devnet.solana.com";
  let host = "";
  try {
    const parsed = new URL(rpcUrl);
    if (parsed.protocol !== "https:" || !parsed.hostname) throw new Error("RPC must use HTTPS.");
    host = parsed.hostname;
    if (/mainnet|api\.mainnet/i.test(host)) {
      return NextResponse.json({ network: "DEVNET", configured: false, healthy: false, provider: "Rejected Mainnet RPC", error: "The configured Devnet RPC points to a Mainnet host. Configure a dedicated Devnet endpoint." }, { status: 503 });
    }
    const response = await fetch(rpcUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "getGenesisHash" }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000)
    });
    const result = await response.json();
    if (!response.ok || typeof result?.result !== "string" || result?.error) {
      return NextResponse.json({ network: "DEVNET", configured: !!configured, healthy: false, provider: configured ? "Configured RPC" : "Shared public RPC", error: "Devnet RPC health check failed." }, { status: 502 });
    }
    return NextResponse.json({
      network: "DEVNET",
      configured: !!configured,
      healthy: true,
      provider: configured ? "Configured RPC" : "Shared public RPC",
      genesisHash: result.result,
      checkedAt: new Date().toISOString()
    }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ network: "DEVNET", configured: !!configured, healthy: false, provider: configured ? "Configured RPC" : "Shared public RPC", error: "Devnet RPC is unreachable or misconfigured." }, { status: 502 });
  }
}
