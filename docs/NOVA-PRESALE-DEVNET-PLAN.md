# NOVA Presale and Devnet Implementation Plan

Status: approved product direction; token sale economics and launch conditions remain provisional.

## Confirmed decisions

- Project token: NOVA
- Network: Solana
- Initial planned total supply: 10,000,000,000 NOVA
- Token decimals: 6 (proposed)
- Initial environment: Solana Devnet
- Presale structure: both rounds, private first and public second
- Presale allocation: 10% of planned supply = 1,000,000,000 NOVA (provisional)
- Airdrop allocation: 15% = 1,500,000,000 NOVA (provisional)
- NOVA Points (NP) remain separate from NOVA tokens. No automatic conversion is promised.
- Treasury control: multisignature treasury; critical treasury actions require multiple authorised approvals.
- Development network: Solana Devnet for token, presale, airdrop and transaction testing; Mainnet is a separate launch environment requiring explicit release gates.

## Proposed presale design

### Round 1 — Private presale

Audience:
- Approved early supporters and strategic partners.
- Access controlled by an administrator-managed allowlist.
- Eligibility and participant limits must be published before any real sale.

Proposed controls:
- Round start/end time and pause switch.
- Per-wallet minimum and maximum purchase limits.
- Hard cap and token allocation cap.
- Published price and accepted asset, only after legal and economic review.
- Purchase receipt and transaction signature.
- Vesting schedule and claim dates displayed before confirmation.
- Clear cancellation and refund rules.

### Round 2 — Public presale

Audience:
- Eligible members of the public, subject to applicable jurisdiction restrictions and required authorisations.
- Public round opens only after the private round closes or is formally cancelled and the public-sale conditions are met.

Proposed controls:
- Same published price and sale terms unless a different tier is expressly approved and disclosed.
- Public wallet eligibility checks and per-wallet limits.
- Sale progress based on verified on-chain purchases, not frontend counters.
- Hard cap, end date, pause switch, receipts and vesting claims.
- Refund path if the sale is cancelled or its stated minimum raise is not reached.

### Allocation split between rounds

The 1,000,000,000 NOVA presale pool is reserved for both rounds. Do not hard-code a private/public split yet. A proposed 30% private / 70% public split may be evaluated, but it requires explicit approval after pricing, demand, compliance and fundraising targets are assessed. Unsold private allocation should not silently roll into the public round; any reallocation must be disclosed and approved.

## What must remain undecided

Do not invent or publish any of the following as final:
- Presale token price or valuation.
- Accepted payment asset or currency.
- Private/public round allocation split.
- Minimum raise, hard cap or sale dates.
- Per-wallet minimum/maximum purchase amounts.
- Vesting and unlock schedule.
- Refund trigger, payment custody and responsible legal entity.
- Country eligibility and KYC/AML requirements.

These require a documented tokenomics review, legal advice in relevant jurisdictions (including Nigeria), and a clear operational/custody model before a real-money sale. This document is not legal or investment advice.

## Devnet implementation plan

Devnet is for engineering and user-experience testing only. It must not accept real money, advertise an investment opportunity, or imply that test purchases create enforceable Mainnet entitlements.

### 1. Test token and environment
- Create a separate NOVA Devnet mint; never reuse a Devnet mint as the official Mainnet mint.
- Record mint address, decimals, supply and authority settings.
- Use test SOL and, if required, a clearly labelled test stablecoin only.
- Label every screen, receipt and transaction as DEVNET / TEST ONLY.

### 2. Presale application
Build distinct Private Presale and Public Presale views:
- Round status: upcoming, allowlist-only, open, paused, sold out, ended or cancelled.
- Countdown only when a confirmed schedule exists.
- Published test price, test payment asset, test allocation and simulated progress.
- Connected wallet and eligibility status.
- Wallet purchase limits and remaining test allocation.
- Review screen before wallet signature.
- Transaction result, Explorer link and test receipt.
- Vesting schedule preview and claimable/claimed test balances.
- Admin controls for round creation, pause/resume, cancellation and allowlist management, with role checks and audit logs.

### 3. On-chain test program
Implement and test a Solana program (for example, using Anchor) with:
- Explicit round configuration accounts.
- Separate private/public round states.
- Private-round allowlist verification.
- Per-wallet contribution and allocation accounting.
- Global and per-wallet caps.
- Safe pause and cancellation paths.
- Test-token payment escrow and accounting.
- Purchase receipts/events.
- Vesting schedules and claim accounting.
- Refund path for cancellation and configured minimum-raise failure.
- Checked arithmetic, replay protection and clear authority boundaries.

The program must never rely on frontend-only checks for purchase eligibility or caps. All critical conditions must be verified on-chain. Use audited dependencies and independent security review before Mainnet.

### 4. Wallet connection and signing
- Support Phantom and Solflare through standard Solana wallet adapters.
- Show the network prominently and reject Mainnet wallets while in Devnet test mode.
- Users review transaction details in their own wallet.
- Never request or store seed phrases or private keys.
- Handle rejected signatures, insufficient test funds, network errors and duplicate submissions safely.

### 5. Test cases
- Non-allowlisted wallet cannot participate in the private round.
- Allowlisted wallet can participate within limits.
- Private round closes before public round opens.
- Public round enforces its own limits and cap.
- No round accepts purchases while paused, ended or cancelled.
- Global cap and per-wallet cap cannot be exceeded by concurrent transactions.
- Duplicate/replayed requests cannot create duplicate allocations.
- Failed or cancelled sale refunds are accounted for correctly.
- Vesting prevents early claims and prevents double claims.
- Displayed balances and sale progress reconcile with on-chain state.
- Wallet rejection never records a successful purchase.
- All UI labels clearly say Devnet / Test Only.

## Mainnet launch gates

Do not enable real-money presale until all of these are satisfied:
1. Legal classification, required registrations/approvals, jurisdiction restrictions and KYC/AML obligations have been reviewed by qualified counsel.
2. Sale entity, custody, accepted payment asset, refund process and customer disclosures are documented.
3. Final tokenomics, pricing, allocation split, caps, dates and vesting are approved and publicly disclosed.
4. Independent smart-contract audit and remediation are complete.
5. Multisignature treasury and administrative authority controls are configured, independently tested and documented.
6. Monitoring, incident response, support and accounting are ready.
7. Mainnet token mint and sale program are independently verified and clearly published.

## Website navigation

Add these NOVA spaces:
- NOVA Token — token details, mint address and allocation.
- Private Presale — allowlist status, round terms and test participation.
- Public Presale — public round status, terms and test participation.
- Airdrop — eligibility, campaign rules and claim status.
- NOVA Swap — clearly distinguish quote previews from submitted and confirmed swaps.

Presale and airdrop pages must distinguish NOVA Points from NOVA tokens and must not promise profits, exchange value or guaranteed allocations.

## Current implementation boundary

This is the approved product and engineering plan. It does not mean that a token mint, presale program, airdrop claim contract, Mainnet sale, or real-money payment system has already been deployed. The next engineering milestone is the Devnet-only presale prototype and test program.
