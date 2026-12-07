# NOVA Integrated Ecosystem Architecture

Status: approved architecture and implementation roadmap. This document does not claim that unbuilt programs or integrations are deployed.

## 1. Governing decisions

- Chain: Solana.
- Development environment: Solana Devnet.
- Mainnet: separate production environment; disabled until all release gates pass.
- Treasury: multisignature control. No single-person hot-wallet custody for project treasury.
- NOVA Points (NP): separate internal reward points, not NOVA tokens, not cash, and not automatically convertible.
- Presale: private round followed by public round, subject to legal eligibility and approval.
- Proposed token: NOVA / NOVA; 10,000,000,000 supply and 6 decimals remain proposed pending token authority and mint verification.
- Proposed presale reserve: 10% (1,000,000,000 NOVA), provisional.
- Proposed airdrop reserve: 15% (1,500,000,000 NOVA), provisional.

## 2. System architecture

### Website and delivery
- Next.js application in GitHub repository Adejumo50/NOVA.
- Vercel production hosting and preview deployments.
- Responsive mobile-first experience with a desktop market terminal.
- Every route must have a real action or clearly state that it is coming soon; no decorative controls presented as working.

### Identity and application database
- Supabase Auth for accounts and sessions.
- Supabase Postgres for profiles, quests, evidence, referrals, points ledger, activity claims, audit events and application settings.
- Row Level Security on user-owned records.
- Server-side role checks for admin operations.
- Service-role credentials must never be exposed to browser code.
- NOVA Points remain a separate ledger from token balances and on-chain token allocations.

### Solana connectivity
- Solana wallet adapter integration for Phantom and Solflare.
- Explicit network indicator; Devnet transactions must reject Mainnet endpoints and vice versa.
- Configurable RPC endpoint; use a reliable provider for production rather than relying indefinitely on public shared RPC.
- Read-only public market data can reference Solana Mainnet markets, but this must be visibly labelled MAINNET MARKET DATA and must never be confused with Devnet balances or test transactions.
- Devnet token, presale and airdrop transactions use Devnet RPC and test assets only.
- Helius or equivalent can be evaluated for enhanced transaction parsing, webhooks and indexing.
- Wallet signatures prove wallet control; never request seed phrases or private keys.

## 3. Product modules and dependencies

### NOVA Markets
Current foundation: DEX Screener Solana pair search and GeckoTerminal OHLCV endpoint have been added to the repository. Market data is informational and does not certify token safety.
Next: provider error handling, refresh cadence, pair selection, token metadata verification, watchlists, alerts, volume/liquidity views and mobile/desktop QA.

### NOVA Swap
Current foundation: Jupiter quote preview is present; selected token can be passed from Markets to the quote page.
Not yet implemented: wallet-signed swap execution, transaction submission, confirmation, retry/failure handling, balance refresh and verified transaction history.
Next: validate current Jupiter V2 order/execute API, add explicit network selection and a safe transaction review flow, sign only through the connected wallet, verify confirmed signatures on-chain, and log results. Never award NOVA Points merely for spending or raw trade volume.

### NOVA Wallet
Current foundation: injected Phantom/Solflare connection, public address display, copy, explorer link and disconnect.
Next: explicit network badge, actual token-account balances from the selected cluster, transaction history from verified chain data, token metadata and clear empty/error/loading states. Do not display fictional balances.

### NOVA Token
Next: Devnet-only SPL mint creation, Metaplex metadata, supply and authority verification, mint-address record, explorer links, token transfer tests and authority custody documentation. Mainnet mint must be created separately after legal, tokenomics, security and multisig approvals. Do not claim a mint exists until its address and on-chain state are verified.

### Presale
Both private and public rounds are required, private first. Implement Devnet-only prototype with distinct round state, allowlist, eligibility, wallet/global caps, test payment asset, receipts, vesting preview, pause/cancel and refunds. Critical checks must be enforced in the on-chain program, not only in the UI. Economics remain undecided: private/public split, price, payment asset, caps, sale dates, vesting, refund trigger and jurisdiction rules.

### Airdrop
Implement campaign rules, eligibility snapshot, anti-Sybil controls, allocation review, claim proof, claim status and distribution reconciliation. Prefer a Merkle-proof claim design for scalable verification. Devnet tests only until audit and launch approval. Airdrop reserve remains provisional.

### Earn and Academy
Continue using the existing points ledger, quests, evidence review, referral records and activity claims. Keep NP independent from token mint and token allocation tables. Add idempotency, abuse monitoring and auditable admin actions.

### Community and governance
Community posts and moderation remain app features. NOVA Council/Guild links must not imply functioning governance until pages, permissions and any voting contracts are implemented and tested. Multisig treasury approvals are distinct from token-holder governance.

## 4. Required service connections

- GitHub: source code and review workflow.
- Vercel: previews, production deployment and environment configuration.
- Supabase: Auth, Postgres, RLS and server-side RPCs.
- Solana RPC provider: Devnet and Mainnet endpoints kept separate.
- Phantom and Solflare: user-controlled wallet signing.
- Jupiter: quotes and, after implementation, swap execution.
- DEX Screener and GeckoTerminal: read-only market discovery and OHLCV.
- Helius or equivalent: optional enhanced transaction indexing/webhooks.
- Metaplex: token metadata.
- Anchor toolchain and Solana program deployment pipeline: presale/vesting/airdrop program development.
- Multisig wallet such as Squads: treasury authority and program-admin custody, subject to compatibility and operational review.
- Email provider: account verification and transactional notices.
- Bot protection and monitoring: rate limiting, abuse prevention, alerts and incident response.
- KYC/AML and compliance providers: only after counsel defines applicable obligations and eligible jurisdictions.

No API key, seed phrase, private key or secret should be placed in client-side code or committed to GitHub.

## 5. Delivery phases and acceptance criteria

### Phase 0 — Environment and safety baseline
- Inventory Vercel environment variables and Supabase configuration.
- Define explicit DEVNET and MAINNET environment settings.
- Confirm browser code cannot access server secrets.
- Add visible network labels to every wallet/transaction screen.
- Verify no fake account, market activity, portfolio balance or trade state is rendered.

Acceptance: automated build passes; Devnet and Mainnet configurations cannot be mixed accidentally.

### Phase 1 — Core application
- Finish responsive navigation, accounts, profile, dashboard, admin roles and RLS.
- Verify all existing quest, points and evidence workflows.
- Add audit logging for privileged actions.

Acceptance: end-to-end account and points workflows pass; user data is isolated.

### Phase 2 — Markets and wallet
- Finish real market-data display and OHLCV chart behavior.
- Add token details, wallet balances and verified transaction history.

Acceptance: market values are provider-sourced; balances and history reconcile with the selected Solana cluster.

### Phase 3 — Real swap execution
- Integrate Jupiter V2 transaction order/execute flow with wallet signing.
- Simulate/review, show route and fees, handle rejection/failure, verify signature and refresh balances.

Acceptance: Devnet-compatible transaction path is tested; no UI reports success before chain confirmation.

### Phase 4 — Devnet NOVA token
- Create a distinct Devnet mint and metadata.
- Verify total supply, decimals and authority configuration.
- Test mint/transfer behavior and publish the Devnet explorer record.

Acceptance: independently verified on-chain mint and supply.

### Phase 5 — Presale, vesting and airdrop programs
- Build audited Anchor programs or equivalent Solana programs.
- Test allowlist, caps, accounting, receipts, pause/cancel, refunds, vesting and claims.
- Build private/public presale and airdrop UI against Devnet state.

Acceptance: automated tests include adversarial, concurrency, replay and authority cases; accounting reconciles with chain state.

### Phase 6 — Mainnet readiness
- Final legal and regulatory analysis, eligible-jurisdiction controls and disclosures.
- Final tokenomics and sale terms.
- Independent smart-contract audit and remediation.
- Multisig setup, signer recovery procedures and authority review.
- Incident response, monitoring, support and accounting.
- Separate Mainnet deployment and verified release checklist.

Acceptance: all launch gates signed off. No automatic switch from Devnet to Mainnet.

## 6. Explicitly undecided

Do not invent final values for:
- Private/public presale allocation split.
- Token sale price, valuation, payment asset, minimum raise, hard cap or sale dates.
- Wallet contribution limits.
- Vesting/unlock schedule and refund triggers.
- Airdrop eligibility, snapshot date and claim deadline.
- Mainnet mint address and launch date.
- Multisig signer identities and threshold.
- KYC/AML provider and eligible jurisdictions.

These require explicit approval and appropriate legal, security and operational review.

## 7. Current honest implementation boundary

Existing repository foundation includes Supabase-based accounts/points/quests, wallet connection UI, market search, a read-only OHLCV endpoint and Jupiter quote preview. Real swap execution, deployed NOVA token mint, presale program, airdrop claim program, multisig treasury configuration and Mainnet fundraising are not established by this document. Track each as incomplete until implementation and verification evidence exists.
