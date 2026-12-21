-- Security hardening, step 2 (2026-12-21), after the portal moved to lesson_outline / lesson_quizzes.
-- Learners no longer read the lessons table directly (it holds the quiz answers); staff and trainers still do.
-- A company lead can remove only an enrolment nobody has started.
drop policy if exists lesson_read on public.lessons;
create policy lesson_read on public.lessons for select to authenticated
  using (exists (select 1 from public.courses c
                  where c.id = lessons.course_id
                    and (c.trainer_id = (select auth.uid()) or (select public.is_staff()))));

drop policy if exists enr_org_delete on public.enrollments;
create policy enr_org_delete on public.enrollments for delete to authenticated
  using ((select public.my_role()) = 'client_admin' and org_id = (select public.my_org())
         and progress_pct = 0 and completed_at is null and status = 'active'
         and not exists (select 1 from public.lesson_progress lp where lp.enrollment_id = enrollments.id)
         and not exists (select 1 from public.certificates ct where ct.enrollment_id = enrollments.id));
