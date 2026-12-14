-- Gap analysis, cycle 2: structure and least privilege.
-- 1. Every foreign key gets a covering index (17 had none), so joins, cascades and
--    the row-level-security checks that follow these keys stay fast as tables grow.
-- 2. Roles used by the public API lose privileges they can never need: TRUNCATE,
--    TRIGGER and REFERENCES for both, and all writes for visitors except sending an
--    enquiry. Row-level security already blocked these; this is the second lock.
-- 3. Trigger functions are not callable through the API.
-- 4. Enquiries are bounded in size, so the open form cannot be used to store
--    arbitrary amounts of text.

create index if not exists announcements_org_idx on public.announcements (org_id);
create index if not exists announcements_cohort_idx on public.announcements (cohort_id);
create index if not exists announcements_created_by_idx on public.announcements (created_by);
create index if not exists attendance_user_idx on public.attendance (user_id);
create index if not exists attendance_marked_by_idx on public.attendance (marked_by);
create index if not exists certificates_course_idx on public.certificates (course_id);
create index if not exists certificates_user_idx on public.certificates (user_id);
create index if not exists certificates_enrollment_idx on public.certificates (enrollment_id);
create index if not exists cohorts_org_idx on public.cohorts (org_id);
create index if not exists course_modules_course_idx on public.course_modules (course_id);
create index if not exists enrollments_course_idx on public.enrollments (course_id);
create index if not exists enrollments_org_idx on public.enrollments (org_id);
create index if not exists enrollments_assigned_by_idx on public.enrollments (assigned_by);
create index if not exists learning_path_courses_course_idx on public.learning_path_courses (course_id);
create index if not exists lesson_progress_lesson_idx on public.lesson_progress (lesson_id);
create index if not exists lessons_course_idx on public.lessons (course_id);
create index if not exists profiles_org_idx on public.profiles (org_id);
create index if not exists leads_created_idx on public.leads (created_at desc);

revoke truncate, trigger, references on all tables in schema public from anon, authenticated;
revoke insert, update, delete on all tables in schema public from anon;
grant insert on public.leads to anon;
alter default privileges in schema public revoke truncate, trigger, references on tables from anon, authenticated;
alter default privileges in schema public revoke insert, update, delete on tables from anon;

revoke execute on function public.guard_profile_roles() from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.recompute_progress() from public, anon, authenticated;
revoke execute on function public.set_enrollment_org() from public, anon, authenticated;

alter table public.leads
  add constraint leads_name_len check (char_length(name) between 1 and 200),
  add constraint leads_email_len check (char_length(email) <= 320),
  add constraint leads_company_len check (company is null or char_length(company) <= 200),
  add constraint leads_interest_len check (interest is null or char_length(interest) <= 300),
  add constraint leads_message_len check (message is null or char_length(message) <= 5000),
  add constraint leads_source_len check (source is null or char_length(source) <= 120);
