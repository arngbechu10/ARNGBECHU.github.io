-- HELIX WORKS (공장 + 유전자 게임) 저장 · 플레이어 배틀장
-- LAST HUMAN · 카지노와 같은 Supabase 프로젝트(cefnwcsriisrznigpsue)에 표만 따로 만들어요.
-- Supabase 대시보드 → SQL Editor 에 전체를 붙여넣고 Run 하세요. 여러 번 실행해도 괜찮아요.

-- 1) 저장 (사람마다 1줄)
create table if not exists public.hx_saves (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  name       text not null default '',
  lv         int not null default 1,
  earned     bigint not null default 0,
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  constraint hx_saves_name check (char_length(name) <= 20),
  constraint hx_saves_lv check (lv between 1 and 100),
  constraint hx_saves_earned check (earned >= 0),
  constraint hx_saves_size check (octet_length(data::text) < 200000)
);
alter table public.hx_saves enable row level security;
drop policy if exists hx_saves_select on public.hx_saves;
drop policy if exists hx_saves_insert on public.hx_saves;
drop policy if exists hx_saves_update on public.hx_saves;
create policy hx_saves_select on public.hx_saves for select to authenticated using (auth.uid() = user_id);
create policy hx_saves_insert on public.hx_saves for insert to authenticated with check (auth.uid() = user_id);
create policy hx_saves_update on public.hx_saves for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
revoke all on public.hx_saves from anon;
grant select, insert, update on public.hx_saves to authenticated;

-- 2) 배틀장 (사람마다 1개) · 도전 기록. 표는 직접 못 만지고 아래 함수로만 써요.
create table if not exists public.hx_arenas (
  owner    uuid primary key references auth.users(id) on delete cascade,
  id       uuid not null unique default gen_random_uuid(),
  nick     text not null,
  title    text not null,
  prize    bigint not null,          -- 걸린 상금 (도전자가 질수록 커짐)
  fee      bigint not null,          -- 참가비 (상금의 5%, 열 때 정해짐)
  earn     bigint not null default 0,-- 주인 몫 참가비
  defended int not null default 0,
  is_open  boolean not null default true,
  winner   text,
  team     jsonb not null,
  created_at timestamptz not null default now()
);
create table if not exists public.hx_fights (
  id     uuid primary key default gen_random_uuid(),
  arena  uuid not null,
  who    uuid not null references auth.users(id) on delete cascade,
  nick   text not null,
  t0     timestamptz not null default now(),
  done   boolean not null default false
);
create index if not exists hx_fights_who on public.hx_fights (who, t0 desc);
alter table public.hx_arenas enable row level security;
alter table public.hx_fights enable row level security;
revoke all on public.hx_arenas, public.hx_fights from anon, authenticated;

create or replace function public.hx_name_ok(t text, a int, b int) returns boolean language sql immutable as $$
  select t is not null and char_length(btrim(t)) between a and b and t !~ '[<>&"''`\\[:cntrl:]]'
     and t !~* '(시발|씨발|씨빨|ㅅㅂ|ㅆㅂ|병신|ㅂㅅ|좆|존나|지랄|fuck|shit|bitch)';
$$;

-- 배틀장 열기: 'ok' 또는 이유
create or replace function public.hx_open(p_nick text, p_title text, p_prize bigint, p_team jsonb) returns text
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return 'login'; end if;
  if not hx_name_ok(p_nick, 2, 12) then return 'nick'; end if;
  if not hx_name_ok(p_title, 2, 16) then return 'title'; end if;
  if p_prize is null or p_prize < 1000 or p_prize > 1000000000 then return 'prize'; end if;
  if p_team is null or jsonb_typeof(p_team) <> 'array' then return 'team'; end if;
  if jsonb_array_length(p_team) not between 1 and 3 or octet_length(p_team::text) > 4000 then return 'team'; end if;
  insert into hx_arenas(owner, nick, title, prize, fee, team)
    values (auth.uid(), btrim(p_nick), btrim(p_title), p_prize, greatest(50, p_prize / 20), p_team)
    on conflict (owner) do nothing;
  if not found then return 'have'; end if;
  return 'ok';
end $$;

-- 열려 있는 배틀장 목록 (내 것 빼고, 상금 큰 순 30개)
create or replace function public.hx_list() returns table (id uuid, nick text, title text, prize bigint, fee bigint, defended int, team jsonb)
language sql stable security definer set search_path = public as $$
  select a.id, a.nick, a.title, a.prize, a.fee, a.defended, a.team from hx_arenas a
  where a.is_open and a.owner is distinct from auth.uid() order by a.prize desc limit 30;
$$;

-- 내 배틀장
create or replace function public.hx_mine() returns table (title text, prize bigint, fee bigint, earn bigint, defended int, is_open boolean, winner text, team jsonb)
language sql stable security definer set search_path = public as $$
  select a.title, a.prize, a.fee, a.earn, a.defended, a.is_open, a.winner, a.team from hx_arenas a where a.owner = auth.uid();
$$;

-- 도전 시작: 참가비 절반은 상금에, 절반은 주인 몫으로 (도중에 나가도 진 걸로 처리되게 먼저 넣어요)
create or replace function public.hx_enter(p_arena uuid, p_nick text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a hx_arenas; f uuid;
begin
  if auth.uid() is null then return '{"e":"login"}'; end if;
  if not hx_name_ok(p_nick, 2, 12) then return '{"e":"nick"}'; end if;
  perform pg_advisory_xact_lock(hashtext(auth.uid()::text));
  if exists (select 1 from hx_fights where who = auth.uid() and t0 > now() - interval '10 seconds')
     or exists (select 1 from hx_fights where who = auth.uid() and arena = p_arena and t0 > now() - interval '60 seconds') then return '{"e":"wait"}'; end if;
  select * into a from hx_arenas where id = p_arena for update;
  if not found or not a.is_open then return '{"e":"closed"}'; end if;
  if a.owner = auth.uid() then return '{"e":"own"}'; end if;
  update hx_arenas set prize = least(prize + a.fee / 2, 2000000000), earn = earn + a.fee / 2 where id = p_arena;
  delete from hx_fights where who = auth.uid() and t0 < now() - interval '1 day';
  insert into hx_fights(arena, who, nick) values (p_arena, auth.uid(), btrim(p_nick)) returning id into f;
  return jsonb_build_object('fight', f, 'fee', a.fee, 'team', a.team);
end $$;

-- 결과: 이기면 받을 상금, 졌거나 늦었으면 0
create or replace function public.hx_result(p_fight uuid, p_win boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
declare f hx_fights; a hx_arenas;
begin
  if auth.uid() is null then return '{"e":"login"}'; end if;
  select * into f from hx_fights where id = p_fight and who = auth.uid() for update;
  if not found or f.done or f.t0 < now() - interval '20 minutes' then return '{"e":"old"}'; end if;
  if f.t0 > now() - interval '4 seconds' then return '{"e":"fast"}'; end if;
  update hx_fights set done = true where id = p_fight;
  select * into a from hx_arenas where id = f.arena for update;
  if not found or not a.is_open then return '{"prize":0,"late":true}'; end if;
  if p_win is true then
    update hx_arenas set is_open = false, winner = f.nick where id = a.id;
    return jsonb_build_object('prize', a.prize);
  end if;
  update hx_arenas set defended = defended + 1 where id = a.id;
  return '{"prize":0}';
end $$;

-- 내 배틀장 닫기·정산: 받을 돈 (안 뺏겼으면 상금 + 참가비, 뺏겼으면 참가비만)
create or replace function public.hx_close() returns bigint
language plpgsql security definer set search_path = public as $$
declare v bigint;
begin
  if auth.uid() is null then return 0; end if;
  delete from hx_arenas where owner = auth.uid() returning (case when is_open then prize else 0 end) + earn into v;
  return coalesce(v, 0);
end $$;

-- 회사 순위 (번 돈 순, 배틀장 닉네임 대신 저장된 회사 이름)
create or replace function public.hx_rank() returns table (rk bigint, name text, lv int, earned bigint, me boolean)
language sql stable security definer set search_path = public as $$
  with r as (select s.user_id, btrim(s.data->>'name') as nm, s.lv, s.earned, rank() over (order by s.earned desc) as rk
             from hx_saves s where hx_name_ok(s.data->>'name', 2, 12))
  select r.rk, r.nm, r.lv, r.earned, r.user_id = auth.uid() from r where r.rk <= 50 or r.user_id = auth.uid() order by r.rk limit 51;
$$;

do $$ declare f text; begin
  foreach f in array array['hx_open(text,text,bigint,jsonb)','hx_list()','hx_mine()','hx_enter(uuid,text)','hx_result(uuid,boolean)','hx_close()','hx_rank()'] loop
    execute 'revoke all on function public.'||f||' from public, anon';
    execute 'grant execute on function public.'||f||' to authenticated';
  end loop; end $$;
