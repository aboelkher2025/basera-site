-- Roles and flows, learner portal.
-- 1. The public certificate check tells a valid certificate from an expired or a withdrawn one.
--    is_valid is now false for an expired certificate as well (it used to stay true for ever).
drop function if exists public.verify_certificate(text);
create function public.verify_certificate(p_code text)
returns table(holder_name text, course_title_en text, course_title_ar text, issued_on date, is_valid boolean, valid_until date, status text)
language sql
stable security definer
set search_path to 'public'
as $function$
  select c.holder_name, k.title_en, k.title_ar, c.issued_on,
         c.is_valid and (c.valid_until is null or c.valid_until >= current_date),
         c.valid_until,
         case when not c.is_valid then 'revoked'
              when c.valid_until is not null and c.valid_until < current_date then 'expired'
              else 'valid' end
  from public.certificates c join public.courses k on k.id = c.course_id
  where upper(c.code) = upper(trim(p_code));
$function$;
revoke execute on function public.verify_certificate(text) from public;
grant execute on function public.verify_certificate(text) to anon, authenticated;

-- 2. An announcement with a future "publish at" time stays hidden until then.
alter policy ann_read on public.announcements
  using (published_at <= now()
         and (expires_at is null or expires_at > now())
         and (audience = 'all'
              or (audience = 'org' and org_id = (select public.my_org()))
              or (audience = 'cohort' and exists (select 1 from public.enrollments e
                                                   where e.cohort_id = announcements.cohort_id and e.user_id = (select auth.uid())))
              or (audience = 'cohort' and exists (select 1 from public.cohorts k
                                                   where k.id = announcements.cohort_id and k.trainer_id = (select auth.uid())))));

-- 3. A learner keeps the title of a course they are enrolled in after it is taken out of the catalogue
--    (their record and certificate used to lose the course name).
create or replace function public.enrolled_in(p_course text)
returns boolean
language sql
stable security definer
set search_path to 'public'
as $function$
  select exists (select 1 from public.enrollments e where e.course_id = p_course and e.user_id = auth.uid());
$function$;
revoke execute on function public.enrolled_in(text) from public, anon;
grant execute on function public.enrolled_in(text) to authenticated;
drop policy if exists course_enrolled_read on public.courses;
create policy course_enrolled_read on public.courses
  for select to authenticated
  using (public.enrolled_in(id));

-- 4. A learner who signed up without a company code, or with a wrong one, can link the account later.
create or replace function public.join_company(p_code text)
returns text
language plpgsql
security definer
set search_path to 'public'
as $function$
declare v_me record; v_org record;
begin
  if auth.uid() is null then raise exception 'Sign in first' using errcode = '42501'; end if;
  select id, role, org_id into v_me from public.profiles where id = auth.uid();
  if not found then raise exception 'Sign in first' using errcode = '42501'; end if;
  if v_me.org_id is not null then
    raise exception 'This account already belongs to a company' using errcode = '22023';
  end if;
  if v_me.role <> 'learner' then
    raise exception 'Only a learner account can join a company with a code' using errcode = '42501';
  end if;
  select id, name into v_org from public.organizations
   where join_code is not null and join_code <> ''
     and join_code = upper(left(btrim(coalesce(p_code, '')), 64));
  if not found then
    perform pg_sleep(0.5);                       -- slows down guessing
    raise exception 'No company uses this code' using errcode = '22023';
  end if;
  update public.profiles set org_id = v_org.id where id = v_me.id;
  return v_org.name;
end $function$;
revoke execute on function public.join_company(text) from public, anon;
grant execute on function public.join_company(text) to authenticated;

-- 5. A learner can leave a course they enrolled in themselves and have not started.
create or replace function public.withdraw_enrolment(p_enrollment uuid)
returns boolean
language plpgsql
security definer
set search_path to 'public'
as $function$
declare e record;
begin
  if auth.uid() is null then raise exception 'Sign in first' using errcode = '42501'; end if;
  select * into e from public.enrollments where id = p_enrollment and user_id = auth.uid();
  if not found then raise exception 'This enrolment is not yours' using errcode = '42501'; end if;
  if e.assigned_by is not null or e.cohort_id is not null then
    raise exception 'This course was assigned to you' using errcode = '22023';
  end if;
  if e.progress_pct > 0
     or exists (select 1 from public.lesson_progress where enrollment_id = e.id)
     or exists (select 1 from public.certificates where enrollment_id = e.id) then
    raise exception 'A course you have started stays on your record' using errcode = '22023';
  end if;
  delete from public.enrollments where id = e.id;
  return true;
end $function$;
revoke execute on function public.withdraw_enrolment(uuid) from public, anon;
grant execute on function public.withdraw_enrolment(uuid) to authenticated;
