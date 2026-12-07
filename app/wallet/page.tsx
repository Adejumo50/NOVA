import { SpacePage } from "@/components/space-page";
import { SolanaWalletConnect } from "@/components/solana-wallet-connect";
export default function Page(){
 return <SpacePage title="NOVA Wallet" eyebrow="SOLANA WALLET CONNECTION" description="Connect your Phantom or Solflare wallet to NOVA. You stay in control of your wallet and approve every future transaction yourself." status="WALLET CONNECTION PREVIEW">
  <SolanaWalletConnect/>
 </SpacePage>;
}
