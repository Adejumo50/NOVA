create table if not exists public.nova_community_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 5 and 1000),
  created_at timestamptz not null default now()
);

create index if not exists nova_community_posts_created_at_idx
  on public.nova_community_posts (created_at desc);

alter table public.nova_community_posts enable row level security;

drop policy if exists "Signed-in members can read community posts" on public.nova_community_posts;
create policy "Signed-in members can read community posts"
  on public.nova_community_posts for select to authenticated
  using (true);

drop policy if exists "Members can create their own community posts" on public.nova_community_posts;
create policy "Members can create their own community posts"
  on public.nova_community_posts for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Members can delete their own community posts" on public.nova_community_posts;
create policy "Members can delete their own community posts"
  on public.nova_community_posts for delete to authenticated
  using ((select auth.uid()) = user_id);

grant select, insert, delete on public.nova_community_posts to authenticated;
revoke all on public.nova_community_posts from anon;
