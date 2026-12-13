-- D11: kg.work_log.category 에 'webtoon' 을 더한다. c2w 게시 이력 기록용. 여러 번 실행해도 안전.
-- 공용 테이블의 CHECK 를 바꾸므로 c2w-schema.sql 과 따로 둔다. 적용: npm run db:c2w -- --worklog
do $$
declare c text;
begin
  select conname into c from pg_constraint
   where conrelid = 'kg.work_log'::regclass and contype = 'c' and pg_get_constraintdef(oid) like '%category%';
  if c is not null and not exists (
    select 1 from pg_constraint where conname = c and pg_get_constraintdef(oid) like '%webtoon%'
  ) then
    execute format('alter table kg.work_log drop constraint %I', c);
    alter table kg.work_log add constraint work_log_category_check check (category = any (array[
      'concept','problem','book_index','dictionary','flashcard','quiz','descriptive_quiz','baseline','webtoon']));
  end if;
end $$;
