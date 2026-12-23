-- Who can reach what in the website's database, checked against the database itself.
-- Read only: every block runs in a read-only transaction that is rolled back, so nothing is written.
-- Run each block on its own (SQL editor, or the Supabase connector). A block that returns no rows passed.
-- The account kinds: a visitor (anon), a stranger (signed in, no enrolment, no company, no staff role).
-- Staff, trainers, company leads and learners are covered by the panel and portal harness pages (tests/README.md).

-- ===== Block 1: the rules as they are written (tables, grants, functions) =====
with t as (
  select c.oid, c.relname, c.relkind, c.relrowsecurity from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and c.relkind in ('r', 'p', 'v', 'm')
), anon_may_read as (select unnest(array[
  'catalogue_courses', 'catalogue_fields', 'courses', 'cohort_sessions', 'learning_paths', 'learning_path_courses',
  -- the Workforce program's own tables: readable by grant, closed by having no rule at all (see block 2)
  'bw_config', 'bw_kv', 'bw_snapshots', 'bw_wa_outbox']) relname
), anon_may_call as (select unnest(array[
  'is_staff', 'is_super', 'my_role', 'my_org', 'open_runs', 'site_public_content', 'verify_certificate']) proname
)
select 'table without row rules' problem, relname what from t where relkind in ('r', 'p') and not relrowsecurity
union all
select 'a visitor may read this table', relname from t
 where has_table_privilege('anon', oid, 'SELECT') and relname not in (select relname from anon_may_read)
union all
select 'a visitor may change this table', relname from t
 where has_table_privilege('anon', oid, 'INSERT') or has_table_privilege('anon', oid, 'UPDATE') or has_table_privilege('anon', oid, 'DELETE')
    or has_table_privilege('anon', oid, 'TRUNCATE')
union all
select 'a visitor may write a column outside the enquiry form', table_name || '.' || column_name from information_schema.column_privileges
 where table_schema = 'public' and grantee = 'anon' and privilege_type in ('INSERT', 'UPDATE')
   and not (table_name = 'leads' and privilege_type = 'INSERT' and column_name in ('name', 'company', 'email', 'interest', 'message', 'source'))
union all
select 'a visitor may call this function', p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.prokind = 'f' and has_function_privilege('anon', p.oid, 'EXECUTE')
   and p.proname not in (select proname from anon_may_call)
   -- the program's functions take a secret as their first argument and answer nothing without it (block 2 tries one)
   and not (p.proname like 'bw\_%' and pg_get_function_identity_arguments(p.oid) like 'p_secret text%')
union all
select 'function runs with the owner''s rights and no fixed search path', p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.prosecdef and not exists (select 1 from unnest(coalesce(p.proconfig, '{}')) c where c like 'search_path=%')
union all
select 'a signed-in account may change this table with no rule that lets anyone', c.relname from t c
 where c.relkind = 'r' and c.relname not like 'bw\_%' and not exists (select 1 from pg_policy p where p.polrelid = c.oid)
   and (has_table_privilege('authenticated', c.oid, 'INSERT') or has_table_privilege('authenticated', c.oid, 'SELECT'));

-- ===== Block 2: what a visitor really gets =====
begin read only;
set local role anon;
select problem, what, n from (
  select 'a visitor sees rows of the program''s storage' problem, 'bw_config' what, (select count(*) from bw_config) n union all
  select 'a visitor sees rows of the program''s storage', 'bw_kv', (select count(*) from bw_kv) union all
  select 'a visitor sees rows of the program''s storage', 'bw_snapshots', (select count(*) from bw_snapshots) union all
  select 'a visitor sees rows of the program''s storage', 'bw_wa_outbox', (select count(*) from bw_wa_outbox) union all
  select 'a visitor sees a course that is not published', 'courses', (select count(*) from courses where not is_published) union all
  select 'a visitor counts as staff', 'is_staff', (select count(*) where is_staff() or is_super()) union all
  select 'a visitor has a role', 'my_role', (select count(*) where my_role() is not null) union all
  select 'a made-up certificate code is confirmed', 'verify_certificate', (select count(*) from verify_certificate('BSR-0000-XXXX')) union all
  select 'the public content is empty', 'site_public_content', (select count(*) where site_public_content() is null)
) x where n > 0;
rollback;

-- ===== Block 3: what a stranger (signed in, nothing else) really gets =====
begin read only;
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000001","role":"authenticated","email":"stranger@example.com"}';
select problem, what, n from (
  select 'a stranger sees other people''s rows' problem, 'profiles' what, (select count(*) from profiles) n union all
  select 'a stranger sees other people''s rows', 'enrollments', (select count(*) from enrollments) union all
  select 'a stranger sees other people''s rows', 'certificates', (select count(*) from certificates) union all
  select 'a stranger sees other people''s rows', 'leads', (select count(*) from leads) union all
  select 'a stranger sees other people''s rows', 'organizations', (select count(*) from organizations) union all
  select 'a stranger sees other people''s rows', 'lesson_progress', (select count(*) from lesson_progress) union all
  select 'a stranger sees other people''s rows', 'attendance', (select count(*) from attendance) union all
  select 'a stranger sees other people''s rows', 'cohorts', (select count(*) from cohorts) union all
  select 'a stranger sees other people''s rows', 'cohort_form_responses', (select count(*) from cohort_form_responses) union all
  select 'a stranger sees other people''s rows', 'cohort_questions', (select count(*) from cohort_questions) union all
  select 'a stranger sees course room material', 'cohort_materials', (select count(*) from cohort_materials) union all
  select 'a stranger sees rows of the program''s storage', 'bw_snapshots', (select count(*) from bw_snapshots) union all
  select 'a stranger reads the lessons table itself (answers are in it)', 'lessons', (select count(*) from lessons) union all
  select 'a stranger gets quiz questions without being enrolled', 'lesson_quizzes', (select count(*) from courses c, lesson_quizzes(c.id::text)) union all
  select 'a stranger reads the text or media of a paid course without a place on it', 'lesson_outline',
         (select count(*) from lesson_outline o join courses c on c.id = o.course_id
           where coalesce(c.price_sar, 0) > 0 and (coalesce(o.body_en, '') <> '' or coalesce(o.body_ar, '') <> '' or coalesce(o.media_url, '') <> '')) union all
  select 'a stranger counts as staff', 'is_staff', (select count(*) where is_staff() or is_super())
) x where n > 0;
rollback;
