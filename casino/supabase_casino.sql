-- ARNGBECHU CASINO 지갑 표 (로그인한 사람마다 1줄, 가짜 게임머니)
-- LAST HUMAN과 같은 Supabase 프로젝트(cefnwcsriisrznigpsue)에 표만 따로 만들어요.
-- Supabase 대시보드 → SQL Editor 에 붙여넣고 Run 하세요.
-- (LAST HUMAN 때 Authentication → Email 의 "Confirm email" 을 이미 껐다면 더 할 일 없음)

create table if not exists public.cs_wallets (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  name       text not null default '',
  money      bigint not null default 0,
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  constraint cs_wallets_money check (money >= 0 and money <= 1000000000000000),
  constraint cs_wallets_name check (char_length(name) <= 20),
  constraint cs_wallets_size check (octet_length(data::text) < 20000)
);

alter table public.cs_wallets enable row level security;

drop policy if exists cs_wallets_select on public.cs_wallets;
drop policy if exists cs_wallets_insert on public.cs_wallets;
drop policy if exists cs_wallets_update on public.cs_wallets;

-- 자기 지갑만 읽고 쓰기
create policy cs_wallets_select on public.cs_wallets for select to authenticated using (auth.uid() = user_id);
create policy cs_wallets_insert on public.cs_wallets for insert to authenticated with check (auth.uid() = user_id);
create policy cs_wallets_update on public.cs_wallets for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

revoke all on public.cs_wallets from anon;
grant select, insert, update on public.cs_wallets to authenticated;
