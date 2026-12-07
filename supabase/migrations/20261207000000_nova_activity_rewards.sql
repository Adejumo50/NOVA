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

create table if not exists public.nova_paper_trades (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  side text not null check (side in ('buy','sell')),
  quantity integer not null check (quantity between 1 and 10),
  example_price integer not null default 100 check (example_price > 0),
  created_at timestamptz not null default now()
);
alter table public.nova_paper_trades enable row level security;
drop policy if exists "Members can view their own paper trades" on public.nova_paper_trades;
create policy "Members can view their own paper trades"
on public.nova_paper_trades for select to authenticated
using ((select auth.uid())=user_id);
grant select on public.nova_paper_trades to authenticated;

create or replace function public.record_nova_paper_trade(p_side text,p_quantity integer)
returns table(recorded boolean,reward_awarded integer,new_balance bigint,message text)
language plpgsql
security definer
set search_path = ''
as $function$
declare
 current_user_id uuid := auth.uid();
 trade_id uuid;
 claim_id uuid;
 reward_amount integer := 0;
 balance_now bigint;
begin
 if current_user_id is null then raise exception 'You must be signed in'; end if;
 if p_side not in ('buy','sell') then raise exception 'Choose buy or sell'; end if;
 if p_quantity is null or p_quantity < 1 or p_quantity > 10 then raise exception 'Practice quantity must be between 1 and 10'; end if;
 insert into public.nova_paper_trades(user_id,side,quantity,example_price)
 values(current_user_id,p_side,p_quantity,100) returning id into trade_id;
 insert into public.activity_claims(user_id,activity_key,activity_type,points)
 values(current_user_id,'paper_trade_first','trading_simulation',10)
 on conflict(user_id,activity_key) do nothing returning id into claim_id;
 if claim_id is not null then
   insert into public.points_ledger(user_id,amount,reason,reference_id)
   values(current_user_id,10,'trading_simulation',claim_id);
   reward_amount := 10;
 end if;
 select coalesce(sum(amount),0) into balance_now from public.points_ledger where user_id=current_user_id;
 return query select true,reward_amount,balance_now,
   case when reward_amount>0 then 'Practice trade recorded. 10 NOVA Points awarded.'
   else 'Practice trade recorded. First-trade reward already claimed.' end;
end;
$function$;
revoke all on function public.record_nova_paper_trade(text,integer) from public;
revoke execute on function public.record_nova_paper_trade(text,integer) from anon;
grant execute on function public.record_nova_paper_trade(text,integer) to authenticated;
