-- NOVA Guild and Council: member opportunities and community proposals.
-- Apply this migration to the NOVA Supabase project.

create table if not exists public.nova_guild_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'NOVA member' check (char_length(display_name) between 2 and 48),
  headline text not null default '' check (char_length(headline) <= 120),
  bio text not null default '' check (char_length(bio) <= 1200),
  skills text[] not null default '{}',
  portfolio_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.nova_guild_jobs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 8 and 100),
  description text not null check (char_length(description) between 30 and 3000),
  category text not null default 'General' check (char_length(category) between 2 and 40),
  budget_label text not null default 'Discuss with client' check (char_length(budget_label) <= 80),
  status text not null default 'open' check (status in ('open','closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.nova_guild_applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.nova_guild_jobs(id) on delete cascade,
  applicant_id uuid not null references auth.users(id) on delete cascade,
  pitch text not null check (char_length(pitch) between 20 and 1200),
  status text not null default 'pending' check (status in ('pending','accepted','declined')),
  created_at timestamptz not null default now(),
  unique (job_id, applicant_id)
);
create table if not exists public.nova_council_proposals (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 8 and 120),
  summary text not null check (char_length(summary) between 20 and 240),
  body text not null check (char_length(body) between 40 and 4000),
  category text not null default 'Ecosystem' check (category in ('Product','Community','Ecosystem')),
  status text not null default 'open' check (status in ('open','closed')),
  voting_ends_at timestamptz not null default (now() + interval '7 days'),
  created_at timestamptz not null default now()
);
create table if not exists public.nova_council_votes (
  id uuid primary key default gen_random_uuid(),
  proposal_id uuid not null references public.nova_council_proposals(id) on delete cascade,
  voter_id uuid not null references auth.users(id) on delete cascade,
  choice text not null check (choice in ('support','oppose')),
  created_at timestamptz not null default now(),
  unique (proposal_id, voter_id)
);
create index if not exists nova_guild_jobs_open_created_idx on public.nova_guild_jobs(status, created_at desc);
create index if not exists nova_guild_applications_job_idx on public.nova_guild_applications(job_id, created_at desc);
create index if not exists nova_council_proposals_created_idx on public.nova_council_proposals(created_at desc);
create index if not exists nova_council_votes_proposal_idx on public.nova_council_votes(proposal_id);
alter table public.nova_guild_profiles enable row level security;
alter table public.nova_guild_jobs enable row level security;
alter table public.nova_guild_applications enable row level security;
alter table public.nova_council_proposals enable row level security;
alter table public.nova_council_votes enable row level security;

drop policy if exists "Members can read guild profiles" on public.nova_guild_profiles;
create policy "Members can read guild profiles" on public.nova_guild_profiles for select to authenticated using (true);
drop policy if exists "Members can create own guild profile" on public.nova_guild_profiles;
create policy "Members can create own guild profile" on public.nova_guild_profiles for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Members can update own guild profile" on public.nova_guild_profiles;
create policy "Members can update own guild profile" on public.nova_guild_profiles for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "Members can read open jobs and own jobs" on public.nova_guild_jobs;
create policy "Members can read open jobs and own jobs" on public.nova_guild_jobs for select to authenticated using (status = 'open' or owner_id = (select auth.uid()));
drop policy if exists "Members can create own jobs" on public.nova_guild_jobs;
create policy "Members can create own jobs" on public.nova_guild_jobs for insert to authenticated with check ((select auth.uid()) = owner_id);
drop policy if exists "Owners can update own jobs" on public.nova_guild_jobs;
create policy "Owners can update own jobs" on public.nova_guild_jobs for update to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
drop policy if exists "Owners can delete own jobs" on public.nova_guild_jobs;
create policy "Owners can delete own jobs" on public.nova_guild_jobs for delete to authenticated using ((select auth.uid()) = owner_id);

drop policy if exists "Applicants and job owners can read applications" on public.nova_guild_applications;
create policy "Applicants and job owners can read applications" on public.nova_guild_applications for select to authenticated using (
  applicant_id = (select auth.uid()) or exists (
    select 1 from public.nova_guild_jobs j where j.id = job_id and j.owner_id = (select auth.uid())
  )
);
drop policy if exists "Members can apply to open jobs" on public.nova_guild_applications;
create policy "Members can apply to open jobs" on public.nova_guild_applications for insert to authenticated with check (
  applicant_id = (select auth.uid()) and exists (
    select 1 from public.nova_guild_jobs j where j.id = job_id and j.status = 'open' and j.owner_id <> (select auth.uid())
  )
);
drop policy if exists "Job owners can review applications" on public.nova_guild_applications;
create policy "Job owners can review applications" on public.nova_guild_applications for update to authenticated using (
  exists (select 1 from public.nova_guild_jobs j where j.id = job_id and j.owner_id = (select auth.uid()))
) with check (
  exists (select 1 from public.nova_guild_jobs j where j.id = job_id and j.owner_id = (select auth.uid()))
);

drop policy if exists "Members can read council proposals" on public.nova_council_proposals;
create policy "Members can read council proposals" on public.nova_council_proposals for select to authenticated using (true);
drop policy if exists "Members can create proposals" on public.nova_council_proposals;
create policy "Members can create proposals" on public.nova_council_proposals for insert to authenticated with check ((select auth.uid()) = author_id);
drop policy if exists "Authors can update own proposals" on public.nova_council_proposals;
create policy "Authors can update own proposals" on public.nova_council_proposals for update to authenticated using ((select auth.uid()) = author_id and status = 'open') with check ((select auth.uid()) = author_id);

drop policy if exists "Members can read council votes" on public.nova_council_votes;
create policy "Members can read council votes" on public.nova_council_votes for select to authenticated using (true);
drop policy if exists "Members can vote once on open proposals" on public.nova_council_votes;
create policy "Members can vote once on open proposals" on public.nova_council_votes for insert to authenticated with check (
  voter_id = (select auth.uid()) and exists (
    select 1 from public.nova_council_proposals p
    where p.id = proposal_id and p.status = 'open' and p.voting_ends_at > now()
  )
);

grant select, insert, update on public.nova_guild_profiles to authenticated;
grant select, insert, update, delete on public.nova_guild_jobs to authenticated;
grant select, insert, update on public.nova_guild_applications to authenticated;
grant select, insert, update on public.nova_council_proposals to authenticated;
grant select, insert on public.nova_council_votes to authenticated;

-- Restrict the Data API to authenticated members and least-privilege updates.
revoke all on table public.nova_guild_profiles, public.nova_guild_jobs, public.nova_guild_applications, public.nova_council_proposals, public.nova_council_votes from anon, public;
revoke update on table public.nova_guild_jobs from authenticated;
grant update (status) on public.nova_guild_jobs to authenticated;
revoke update on table public.nova_guild_applications from authenticated;
grant update (status) on public.nova_guild_applications to authenticated;
revoke update on table public.nova_council_proposals from authenticated;
grant update (status) on public.nova_council_proposals to authenticated;

-- Restrict insertable columns so clients cannot set ownership-adjacent metadata or lifecycle fields.
revoke insert on table public.nova_guild_jobs from authenticated;
grant insert (owner_id, title, description, category, budget_label) on public.nova_guild_jobs to authenticated;
revoke insert on table public.nova_guild_applications from authenticated;
grant insert (job_id, applicant_id, pitch) on public.nova_guild_applications to authenticated;
revoke insert on table public.nova_council_proposals from authenticated;
grant insert (author_id, title, summary, body, category) on public.nova_council_proposals to authenticated;
revoke insert on table public.nova_council_votes from authenticated;
grant insert (proposal_id, voter_id, choice) on public.nova_council_votes to authenticated;

-- Revoke inherited default table privileges, then grant only what the UI needs.
revoke all on table public.nova_guild_profiles, public.nova_guild_jobs, public.nova_guild_applications, public.nova_council_proposals, public.nova_council_votes from authenticated;
grant select, insert, update on public.nova_guild_profiles to authenticated;
grant select on public.nova_guild_jobs, public.nova_guild_applications, public.nova_council_proposals, public.nova_council_votes to authenticated;
grant insert (owner_id, title, description, category, budget_label) on public.nova_guild_jobs to authenticated;
grant update (status) on public.nova_guild_jobs to authenticated;
grant insert (job_id, applicant_id, pitch) on public.nova_guild_applications to authenticated;
grant update (status) on public.nova_guild_applications to authenticated;
grant insert (author_id, title, summary, body, category) on public.nova_council_proposals to authenticated;
grant update (status) on public.nova_council_proposals to authenticated;
grant insert (proposal_id, voter_id, choice) on public.nova_council_votes to authenticated;
