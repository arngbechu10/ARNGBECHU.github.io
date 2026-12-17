-- LAST HUMAN 저장 표 (로그인한 사람마다 저장 1줄)
-- Supabase 대시보드 → SQL Editor 에 붙여넣고 Run 하세요.
-- 그리고 Authentication → Sign In / Providers → Email 에서 "Confirm email" 을 꺼 주세요
-- (게임 아이디는 가짜 이메일(아이디@lasthuman.example.com)로 만들어서 확인 메일을 받을 수 없어요).

create table if not exists public.lh_saves (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  constraint lh_saves_size check (octet_length(data::text) < 200000)
);

alter table public.lh_saves enable row level security;

drop policy if exists lh_saves_select on public.lh_saves;
drop policy if exists lh_saves_insert on public.lh_saves;
drop policy if exists lh_saves_update on public.lh_saves;

-- 자기 저장만 읽고 쓰기
create policy lh_saves_select on public.lh_saves for select to authenticated using (auth.uid() = user_id);
create policy lh_saves_insert on public.lh_saves for insert to authenticated with check (auth.uid() = user_id);
create policy lh_saves_update on public.lh_saves for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

revoke all on public.lh_saves from anon;
grant select, insert, update on public.lh_saves to authenticated;
