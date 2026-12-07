# NOVA Initial Architecture

## Release 1: mobile-first participation app

### Frontend
- Next.js with TypeScript.
- Tailwind CSS for responsive styling.
- Dark, futuristic visual direction.
- Designed for small Android screens first.

### Backend
- Supabase Auth for email authentication and later Google OAuth.
- PostgreSQL for profiles, referrals, quests, check-ins, and points ledger.
- Server-side functions for reward claims and quest verification.
- Row Level Security (RLS) so members can only access permitted records.

### Blockchain integration (later phase)
- Wallet connection is optional.
- Use a supported EVM testnet first.
- Use Solidity and audited OpenZeppelin components for test contracts.
- Use wagmi/viem for wallet and chain interactions.
- Do not deploy a mainnet token or bridge as part of the MVP.

## Initial data model

### profiles
- id: UUID, references the authenticated user.
- username: unique public handle.
- referral_code: unique code.
- referred_by: nullable profile reference.
- created_at: timestamp.

### check_ins
- id: UUID.
- user_id: profile reference.
- claimed_at: server timestamp.
- reward_points: integer.
- Unique daily claim rule enforced server-side, not by the client.

### quests
- id: UUID.
- title and description.
- reward_points: integer.
- status: draft, active, or archived.
- verification_type: manual, automatic, or on_chain.
- starts_at and ends_at: nullable timestamps.

### quest_completions
- id: UUID.
- quest_id and user_id.
- status: pending, approved, or rejected.
- submitted_at and reviewed_at.
- Evidence reference where appropriate; do not store secrets.

### points_ledger
- id: UUID.
- user_id.
- amount: signed integer.
- reason: check_in, quest, referral, or admin_adjustment.
- reference_id: nullable source record.
- created_at.
- Ledger entries should be append-only; corrections use compensating entries.

## Security and integrity
- Never trust reward amounts or claim timestamps supplied by the browser.
- Enforce daily check-in limits on the server using UTC dates.
- Add rate limits and abuse monitoring to claims and referrals.
- Prevent self-referrals and duplicate referral credit.
- Require verification before awarding quest or referral points.
- Keep an audit trail for administrative actions.
- Store secrets only in server-side environment variables.
- Never collect or store wallet seed phrases or private keys.

## Environment configuration
The application will eventually need:
- Supabase project URL.
- Supabase publishable/anon key.
- Supabase service role key (server-side only; never expose in browser).
- OAuth credentials if Google sign-in is enabled.
- Testnet RPC endpoint for blockchain features.

Do not commit real credentials to Git. Use local environment files excluded by gitignore and deployment environment settings.
