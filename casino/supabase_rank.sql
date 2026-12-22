-- ARNGBECHU CASINO 닉네임 + 자산 순위 (2026-12-22)
-- supabase_casino.sql 을 먼저 실행한 뒤, 이 파일 전체를 SQL Editor 에 붙여넣고 Run 하세요.
-- 여러 번 실행해도 괜찮아요.

-- 1) 닉네임 칸 (2~12자, 같은 닉네임은 한 명만)
alter table public.cs_wallets add column if not exists nick text not null default '';
alter table public.cs_wallets drop constraint if exists cs_wallets_nick;
alter table public.cs_wallets add constraint cs_wallets_nick check (char_length(nick) <= 12);
create unique index if not exists cs_wallets_nick_uq on public.cs_wallets (lower(nick)) where nick <> '';

-- 2) 내 닉네임 바꾸기 (검사는 서버에서)
create or replace function public.cs_set_nick(n text) returns text
language plpgsql security definer set search_path = public as $$
declare t text := btrim(coalesce(n, ''));
begin
  if auth.uid() is null then return 'login'; end if;
  if char_length(t) < 2 or char_length(t) > 12 then return 'len'; end if;
  if t ~ '[<>&"''`\\[:cntrl:]]' then return 'bad'; end if;
  if t ~* '(시발|씨발|씨빨|ㅅㅂ|ㅆㅂ|병신|ㅂㅅ|좆|존나|지랄|fuck|shit|bitch)' then return 'bad'; end if;
  if exists (select 1 from cs_wallets where lower(nick) = lower(t) and user_id <> auth.uid()) then return 'taken'; end if;
  update cs_wallets set nick = t where user_id = auth.uid();
  if not found then return 'nowallet'; end if;
  return 'ok';
exception when unique_violation then return 'taken';
end $$;
revoke all on function public.cs_set_nick(text) from public, anon;
grant execute on function public.cs_set_nick(text) to authenticated;

-- 3) 자산 순위 (닉네임 정한 사람만, 위에서 50명 + 내 자리). 다른 사람 지갑 내용은 안 보이고 닉네임·돈만.
create or replace function public.cs_rank() returns table (rk bigint, nick text, money bigint, me boolean)
language sql stable security definer set search_path = public as $$
  with r as (select user_id, w.nick, w.money, rank() over (order by w.money desc) as rk
             from cs_wallets w where w.nick <> '')
  select r.rk, r.nick, r.money, coalesce(r.user_id = auth.uid(), false)
  from r where r.rk <= 50 or r.user_id = auth.uid()
  order by r.rk limit 51;
$$;
revoke all on function public.cs_rank() from public;
grant execute on function public.cs_rank() to anon, authenticated;

-- 4) 내 닉네임 읽기
create or replace function public.cs_my_nick() returns text
language sql stable security definer set search_path = public as $$
  select coalesce((select nick from cs_wallets where user_id = auth.uid()), '');
$$;
revoke all on function public.cs_my_nick() from public, anon;
grant execute on function public.cs_my_nick() to authenticated;
