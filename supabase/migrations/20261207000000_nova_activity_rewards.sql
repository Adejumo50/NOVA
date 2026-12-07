create table if not exists public.activity_claims (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  activity_key text not null,
  activity_type text not null check (activity_type in ('academy','trading_simulation','discovery','community')),
  points integer not null check (points > 0),
  created_at timestamptz not null default now(),
  unique (user_id, activity_key)
);

alter table public.activity_claims enable row level security;

drop policy if exists "Members can view their own activity claims" on public.activity_claims;
create policy "Members can view their own activity claims"
on public.activity_claims for select to authenticated
using ((select auth.uid()) = user_id);

alter table public.points_ledger drop constraint if exists points_ledger_reason_check;
alter table public.points_ledger add constraint points_ledger_reason_check
check (reason = any (array['check_in','quest','referral','admin_adjustment','academy','trading_simulation','discovery','community']));

create or replace function public.claim_nova_activity(p_activity_key text)
returns table(claimed boolean, reward integer, new_balance bigint, message text)
language plpgsql
security definer
set search_path = ''
as $function$
declare
  current_user_id uuid := auth.uid();
  activity_kind text;
  reward_amount integer;
  inserted_id uuid;
  balance_now bigint;
begin
  if current_user_id is null then raise exception 'You must be signed in'; end if;

  case p_activity_key
    when 'academy_wallet_safety' then activity_kind := 'academy'; reward_amount := 20;
    when 'academy_solana_basics' then activity_kind := 'academy'; reward_amount := 20;
    when 'paper_trade_first' then activity_kind := 'trading_simulation'; reward_amount := 10;
    when 'discovery_research_checklist' then activity_kind := 'discovery'; reward_amount := 5;
    when 'community_guidelines' then activity_kind := 'community'; reward_amount := 5;
    else raise exception 'This NOVA activity is not eligible for points';
  end case;

  insert into public.activity_claims(user_id, activity_key, activity_type, points)
  values(current_user_id, p_activity_key, activity_kind, reward_amount)
  on conflict (user_id, activity_key) do nothing
  returning id into inserted_id;

  if inserted_id is null then
    select coalesce(sum(amount),0) into balance_now from public.points_ledger where user_id = current_user_id;
    return query select false, 0, balance_now, 'You have already earned points for this activity';
    return;
  end if;

  insert into public.points_ledger(user_id, amount, reason, reference_id)
  values(current_user_id, reward_amount, activity_kind, inserted_id);

  select coalesce(sum(amount),0) into balance_now from public.points_ledger where user_id = current_user_id;
  return query select true, reward_amount, balance_now, 'NOVA Points awarded';
end;
$function$;

revoke all on function public.claim_nova_activity(text) from public;
revoke execute on function public.claim_nova_activity(text) from anon;
grant execute on function public.claim_nova_activity(text) to authenticated;
grant select on public.activity_claims to authenticated;
