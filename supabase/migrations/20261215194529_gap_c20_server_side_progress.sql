-- Gap analysis, cycle 20: progress, scores and certificates are recorded by the server.
-- Before this, a signed-in learner could write their own lesson progress with any score, for
-- any lesson, and enrol with any status, organisation or cohort. Completing a course that
-- way issued a real certificate.

-- 1. Enrolment. Whoever is not staff starts at zero, in their own organisation, in a
--    published course. A client admin enrols only people of their own organisation.
create or replace function public.set_enrollment_org()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
declare v_role text; v_org uuid; v_target_org uuid;
begin
  if auth.uid() is not null then
    select role, org_id into v_role, v_org from public.profiles where id = auth.uid();
    if coalesce(v_role, 'learner') not in ('super_admin', 'admin') then
      if not exists (select 1 from public.courses c where c.id = new.course_id and c.is_published) then
        raise exception 'This course is not open for enrolment' using errcode = '42501';
      end if;
      new.status := 'active'; new.progress_pct := 0; new.score := null;
      new.completed_at := null; new.enrolled_at := now();
      if v_role = 'client_admin' then
        select org_id into v_target_org from public.profiles where id = new.user_id;
        if v_org is null or v_target_org is distinct from v_org then
          raise exception 'You can enrol only people of your own organisation' using errcode = '42501';
        end if;
        new.org_id := v_org; new.assigned_by := auth.uid();
        if new.cohort_id is not null and not exists (
          select 1 from public.cohorts k
           where k.id = new.cohort_id and k.course_id = new.course_id and (k.org_id is null or k.org_id = v_org)) then
          new.cohort_id := null;
        end if;
      else
        new.user_id := auth.uid(); new.org_id := v_org; new.assigned_by := null; new.cohort_id := null;
      end if;
      return new;
    end if;
  end if;
  if new.org_id is null then select org_id into new.org_id from public.profiles where id = new.user_id; end if;
  return new;
end $function$;

revoke execute on function public.set_enrollment_org() from public, anon, authenticated;

-- 2. Lesson progress is read-only for the learner. It is written by submit_lesson below.
drop policy if exists lp_self on public.lesson_progress;
create policy lp_self_read on public.lesson_progress
  for select to authenticated
  using (exists (select 1 from public.enrollments e
                  where e.id = lesson_progress.enrollment_id and e.user_id = (select auth.uid())));

-- 3. Completing a lesson. A quiz is marked here, against the answer key held in the lesson;
--    the pass mark (70) is the one the portal shows. A retake never lowers a recorded score.
create or replace function public.submit_lesson(p_enrollment uuid, p_lesson uuid, p_answers jsonb default null)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare e record; l record; v_total int; v_right int := 0; v_score int; v_key jsonb := '[]'::jsonb; i int;
        c_pass constant int := 70;
begin
  if auth.uid() is null then raise exception 'Sign in first' using errcode = '42501'; end if;
  select * into e from public.enrollments where id = p_enrollment and user_id = auth.uid();
  if not found then raise exception 'This enrolment is not yours' using errcode = '42501'; end if;
  select * into l from public.lessons where id = p_lesson and course_id = e.course_id;
  if not found then raise exception 'This lesson is not part of the course' using errcode = '22023'; end if;

  if l.kind = 'quiz' and jsonb_typeof(l.quiz) = 'array' and jsonb_array_length(l.quiz) > 0 then
    v_total := jsonb_array_length(l.quiz);
    if p_answers is null or jsonb_typeof(p_answers) <> 'array' or jsonb_array_length(p_answers) <> v_total then
      raise exception 'Answer every question' using errcode = '22023';
    end if;
    for i in 0 .. v_total - 1 loop
      v_key := v_key || jsonb_build_array(l.quiz -> i -> 'answer');
      if (p_answers ->> i) is not null and (p_answers ->> i) = (l.quiz -> i ->> 'answer') then
        v_right := v_right + 1;
      end if;
    end loop;
    v_score := round(v_right * 100.0 / v_total);
    if v_score >= c_pass then
      insert into public.lesson_progress (enrollment_id, lesson_id, score) values (e.id, l.id, v_score)
      on conflict (enrollment_id, lesson_id)
      do update set score = greatest(coalesce(lesson_progress.score, 0), excluded.score);
    end if;
    return jsonb_build_object('score', v_score, 'passed', v_score >= c_pass, 'pass_mark', c_pass, 'correct', v_key);
  end if;

  insert into public.lesson_progress (enrollment_id, lesson_id, score) values (e.id, l.id, null)
  on conflict (enrollment_id, lesson_id) do nothing;
  return jsonb_build_object('done', true);
end $function$;

revoke execute on function public.submit_lesson(uuid, uuid, jsonb) from public, anon;
grant execute on function public.submit_lesson(uuid, uuid, jsonb) to authenticated;

-- 4. Progress counts only lessons that belong to the course, whoever wrote the row.
create or replace function public.recompute_progress()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
declare v_eid uuid; v_total int; v_done int; v_pct int; v_score int; e record; c record; v_code text;
begin
  v_eid := case when tg_op = 'DELETE' then old.enrollment_id else new.enrollment_id end;
  select * into e from public.enrollments where id = v_eid;
  if not found then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  select count(*) into v_total from public.lessons where course_id = e.course_id;
  select count(*), round(avg(lp.score)) into v_done, v_score
    from public.lesson_progress lp
    join public.lessons ls on ls.id = lp.lesson_id and ls.course_id = e.course_id
   where lp.enrollment_id = e.id;
  v_pct := case when v_total = 0 then 0 else least(100, (v_done * 100) / v_total) end;
  update public.enrollments set
    progress_pct = v_pct, score = v_score,
    status = case when v_pct = 100 then 'completed' else 'active' end,
    completed_at = case when v_pct = 100 then coalesce(completed_at, now()) else null end
  where id = e.id;
  if v_pct = 100 and not exists (select 1 from public.certificates where enrollment_id = e.id) then
    select * into c from public.courses where id = e.course_id;
    if c.has_certificate then
      v_code := 'BSR-' || to_char(now(),'YYYY') || '-' || lpad(nextval('public.cert_seq')::text, 5, '0');
      insert into public.certificates (code, holder_name, course_id, issued_on, user_id, enrollment_id, score, valid_until)
      select v_code, p.full_name, e.course_id, current_date, e.user_id, e.id, v_score,
             case when c.valid_for_months is not null then (current_date + (c.valid_for_months || ' months')::interval)::date end
        from public.profiles p where p.id = e.user_id;
    end if;
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end $function$;

revoke execute on function public.recompute_progress() from public, anon, authenticated;
