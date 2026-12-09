-- 드리프트 점수 열 추가 (2026-12-09)
-- 개인 랩타임·오토바이 기록에 "그 바퀴의 드리프트 점수"를 같이 저장해요.
-- Supabase → SQL Editor에 붙여 넣고 Run 한 번만 누르면 돼요. (여러 번 눌러도 괜찮아요)
alter table scores add column if not exists drift int;
alter table scores drop constraint if exists scores_drift_ok;
alter table scores add constraint scores_drift_ok check (drift is null or drift between 0 and 10000000);
-- 순위표가 바로 새 열을 보게 (스키마 캐시 새로 고침)
notify pgrst, 'reload schema';
