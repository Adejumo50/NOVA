# NOVA First Development Tasks

## Stage A — Project setup
- [ ] Create a Next.js TypeScript application.
- [ ] Add Tailwind CSS and a mobile-first dark theme.
- [ ] Add linting and a production build check.
- [ ] Add a README with local setup instructions.
- [ ] Add an environment example containing placeholder names only.

## Stage B — Authentication and profile
- [ ] Create a Supabase project.
- [ ] Configure email authentication.
- [ ] Add Google OAuth after configuring its provider credentials.
- [ ] Create the profiles table and RLS policies.
- [ ] Build sign-up, sign-in, and profile screens.

## Stage C — Participation
- [ ] Implement server-controlled daily check-in.
- [ ] Add points ledger and balance calculation.
- [ ] Build quest list and quest detail screens.
- [ ] Add quest submission and admin review.
- [ ] Generate referral codes and track valid referrals.
- [ ] Add rate limits, audit logs, and anti-abuse checks.

## Stage D — Testnet
- [ ] Select a testnet and document why it was chosen.
- [ ] Add optional wallet connection.
- [ ] Deploy a test-only token contract after review.
- [ ] Add on-chain quest verification and transaction history.

## Definition of done for the first MVP
- A member can register, sign in, and view a profile.
- A member can claim one daily check-in reward, enforced on the server.
- A member can browse quests and submit completion evidence.
- Points are recorded in an auditable ledger.
- Referral credit is not awarded for self-referrals or unverified activity.
- The app works on a small Android screen.
- No mainnet token, bridge, or Layer 2 is implied to exist.
