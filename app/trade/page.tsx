import { SpacePage } from "@/components/space-page";
import { TradePractice } from "@/components/trade-practice";

export default function Page() {
  return (
    <SpacePage
      title="NOVA Swap"
      eyebrow="SOLANA SWAP EXPERIENCE"
      description="Review live SOL-to-USDC quotes. Real swaps will use your connected wallet and require your explicit approval."
      status="LIVE QUOTES · EXECUTION IN DEVELOPMENT"
    >
      <TradePractice />
      <p className="muted mt-5 text-xs leading-5">
        Real transaction signing and execution are not enabled yet. NOVA will not display fictional balances or claim a swap succeeded unless the transaction is confirmed on Solana. Never share your recovery phrase or private key.
      </p>
    </SpacePage>
  );
}
