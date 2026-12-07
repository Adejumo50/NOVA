import { SpacePage } from "@/components/space-page";
import { MarketTerminal } from "@/components/market-terminal";

export default function Page() {
  return <SpacePage title="NOVA Markets" eyebrow="LIVE SOLANA MARKET TERMINAL" description="Explore token markets, compare reported liquidity and volume, and inspect real on-chain pool candlesticks." status="LIVE DATA · READ ONLY">
    <MarketTerminal />
  </SpacePage>;
}
