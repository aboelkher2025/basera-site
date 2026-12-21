-- Security hardening (2026-12-21). Applied to the live project through the connector.
-- 1. Nobody can join Bassera's own (platform) organisation with a code.
-- 2. New certificate codes are random, so the verify page cannot be used to list every holder.
-- 3. A failed quiz no longer returns the answer key.
-- 4. Quiz questions reach learners only without their answers: the portal reads lesson_outline (no quiz column)
--    and lesson_quizzes (answers stripped unless staff or trainer). The follow-up migration then limits direct
--    reads of the lessons table to staff and trainers.
-- 5. The public enquiry form has a server-side limit.
-- 6. A learner or company lead cannot change the email on a profile (staff views and resets trust it).

-- 1 -------------------------------------------------------------------------------------------------------------
update public.organizations set join_code = null where type = 'platform';

create or replace function public.join_company(p_code text)
 returns text language plpgsql security definer set search_path to 'public'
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
   where join_code is not null and join_code <> '' and type <> 'platform'
     and join_code = upper(left(btrim(coalesce(p_code, '')), 64));
  if not found then
    perform pg_sleep(0.5);                       -- slows down guessing
    raise exception 'No company uses this code' using errcode = '22023';
  end if;
  update public.profiles set org_id = v_org.id where id = v_me.id;
  return v_org.name;
end $function$;

create or replace function public.handle_new_user()
 returns trigger language plpgsql security definer set search_path to 'public'
as $function$
declare v_org uuid; v_lang text;
begin
  if coalesce(new.raw_user_meta_data->>'join_code','') <> '' then
    select id into v_org from public.organizations
      where type <> 'platform' and join_code is not null and join_code <> ''
        and join_code = upper(left(new.raw_user_meta_data->>'join_code', 64));
  end if;
  v_lang := case when new.raw_user_meta_data->>'lang' in ('en','ar') then new.raw_user_meta_data->>'lang' else 'en' end;
  insert into public.profiles (id, email, full_name, role, org_id, department, lang)
  values (new.id, new.email,
          left(coalesce(nullif(btrim(new.raw_user_meta_data->>'full_name'), ''), split_part(new.email,'@',1)), 200),
          'learner', v_org,
          left(nullif(btrim(new.raw_user_meta_data->>'department'), ''), 200),
          v_lang);
  return new;
end $function$;

-- 2 -------------------------------------------------------------------------------------------------------------
-- BSR-<year>-<8 characters>, no 0/O or 1/I/L so it can be read off paper (about 39 random bits).
create or replace function public.new_cert_code(p_on date default current_date)
 returns text language plpgsql volatile set search_path to 'public'
as $function$
declare a constant text := '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; v text; i int; b bytea;
begin
  loop
    b := extensions.gen_random_bytes(8); v := '';
    for i in 0..7 loop v := v || substr(a, (get_byte(b, i) % length(a)) + 1, 1); end loop;
    v := 'BSR-' || to_char(coalesce(p_on, current_date), 'YYYY') || '-' || v;
    exit when not exists (select 1 from public.certificates where code = v);
  end loop;
  return v;
end $function$;
revoke all on function public.new_cert_code(date) from public, anon, authenticated;

create or replace function public.bw_site_issue_certificate(p_secret text, p_holder text, p_course text, p_issued date default current_date, p_score integer default null::integer, p_valid_until date default null::date)
 returns jsonb language plpgsql security definer set search_path to 'public'
as $function$
declare v_code text; v_out jsonb;
begin
  if not public.bw_ok(p_secret) then raise exception 'not allowed' using errcode = '42501'; end if;
  v_code := public.new_cert_code(coalesce(p_issued, current_date));
  insert into public.certificates as t (code, holder_name, course_id, issued_on, score, valid_until)
  values (v_code, p_holder, p_course, coalesce(p_issued, current_date), p_score, p_valid_until)
  returning to_jsonb(t) into v_out;
  return v_out;
end $function$;

create or replace function public.recompute_progress()
 returns trigger language plpgsql security definer set search_path to 'public'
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
      v_code := public.new_cert_code(current_date);
      insert into public.certificates (code, holder_name, course_id, issued_on, user_id, enrollment_id, score, valid_until)
      select v_code, p.full_name, e.course_id, current_date, e.user_id, e.id, v_score,
             case when c.valid_for_months is not null then (current_date + (c.valid_for_months || ' months')::interval)::date end
        from public.profiles p where p.id = e.user_id;
    end if;
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end $function$;

-- 3 -------------------------------------------------------------------------------------------------------------
create or replace function public.submit_lesson(p_enrollment uuid, p_lesson uuid, p_answers jsonb default null::jsonb)
 returns jsonb language plpgsql security definer set search_path to 'public'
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
      return jsonb_build_object('score', v_score, 'passed', true, 'pass_mark', c_pass, 'correct', v_key);
    end if;
    -- a failed attempt shows only the score: the answer key would make the next attempt a formality
    return jsonb_build_object('score', v_score, 'passed', false, 'pass_mark', c_pass);
  end if;

  insert into public.lesson_progress (enrollment_id, lesson_id, score) values (e.id, l.id, null)
  on conflict (enrollment_id, lesson_id) do nothing;
  return jsonb_build_object('done', true);
end $function$;

-- 4 -------------------------------------------------------------------------------------------------------------
-- Quiz questions of a course (or of every course the caller may see, when p_course is null). Staff and the course's trainers get the answers; an enrolled learner gets the
-- questions and options only; anyone else gets nothing. The lessons table's quiz column is closed to browsers
-- in the follow-up migration once both the portal and the control panel read quizzes from here.
create or replace function public.lesson_quizzes(p_course text default null)
 returns table(id uuid, quiz jsonb) language sql stable security definer set search_path to 'public'
as $function$
  select l.id,
         case when public.is_staff() or public.trains_course(l.course_id)
                   or exists (select 1 from public.courses c where c.id = l.course_id and c.trainer_id = auth.uid())
              then l.quiz
              else coalesce((select jsonb_agg(q - 'answer' order by n) from jsonb_array_elements(l.quiz) with ordinality as x(q, n)), '[]'::jsonb)
         end
    from public.lessons l
   where (p_course is null or l.course_id = p_course) and l.kind = 'quiz' and jsonb_typeof(l.quiz) = 'array'
     and auth.uid() is not null
     and (public.is_staff() or public.trains_course(l.course_id) or public.enrolled_in(l.course_id)
          or exists (select 1 from public.courses c where c.id = l.course_id and c.trainer_id = auth.uid()));
$function$;
revoke all on function public.lesson_quizzes(text) from public, anon;
grant execute on function public.lesson_quizzes(text) to authenticated;

create or replace view public.lesson_outline with (security_invoker = false) as
  select l.id, l.course_id, l.module_id, l.title_en, l.title_ar, l.kind, l.body_en, l.body_ar, l.media_url,
         l.duration_min, l.sort_order
    from public.lessons l
    join public.courses c on c.id = l.course_id
   where auth.uid() is not null
     and (c.is_published or c.trainer_id = auth.uid() or public.is_staff()
          or public.trains_course(l.course_id) or public.enrolled_in(l.course_id));
revoke all on public.lesson_outline from public, anon, authenticated;
grant select on public.lesson_outline to authenticated;

-- 5 -------------------------------------------------------------------------------------------------------------
-- The browser form already brakes itself; this is the limit a script cannot skip: 3 enquiries per email an hour,
-- 40 in all per 10 minutes. Staff and the Workforce app are not limited.
create or replace function public.leads_rate_limit()
 returns trigger language plpgsql security definer set search_path to 'public'
as $function$
begin
  if public.is_staff() then return new; end if;
  if (select count(*) from public.leads where lower(email) = lower(coalesce(new.email, ''))
                                       and created_at > now() - interval '1 hour') >= 3 then
    raise exception 'Too many messages from this address. Please try again later.' using errcode = '54000';
  end if;
  if (select count(*) from public.leads where created_at > now() - interval '10 minutes') >= 40 then
    raise exception 'We are receiving many messages right now. Please try again in a few minutes.' using errcode = '54000';
  end if;
  return new;
end $function$;
revoke all on function public.leads_rate_limit() from public, anon, authenticated;
drop trigger if exists leads_rate_limit on public.leads;
create trigger leads_rate_limit before insert on public.leads for each row execute function public.leads_rate_limit();
create index if not exists leads_email_created_idx on public.leads (lower(email), created_at desc);

-- 6 -------------------------------------------------------------------------------------------------------------
create or replace function public.guard_profile_email()
 returns trigger language plpgsql security definer set search_path to 'public'
as $function$
begin
  if auth.uid() is not null and new.email is distinct from old.email and not public.is_staff() then
    new.email := old.email;   -- the sign-in email is changed through Auth, which keeps this column in step
  end if;
  return new;
end $function$;
revoke all on function public.guard_profile_email() from public, anon, authenticated;
drop trigger if exists profiles_guard_email on public.profiles;
create trigger profiles_guard_email before update on public.profiles for each row execute function public.guard_profile_email();

-- 7 -------------------------------------------------------------------------------------------------------------
-- Paid courses open only through a confirmed booking (a seat from the program) or a company lead / staff
-- placing someone. A learner cannot enrol themselves, join a live group or start a track that includes one.
create or replace function public.set_enrollment_org()
 returns trigger language plpgsql security definer set search_path to 'public'
as $function$
declare v_role text; v_org uuid; v_target_org uuid;
begin
  if current_setting('basera.seat', true) = '1' then
    if new.org_id is null then select org_id into new.org_id from public.profiles where id = new.user_id; end if;
    return new;
  end if;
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
        if exists (select 1 from public.courses c where c.id = new.course_id and coalesce(c.price_sar, 0) > 0) then
          raise exception 'This is a paid course. Request a place and it opens once your booking is confirmed.' using errcode = '42501';
        end if;
        new.user_id := auth.uid(); new.org_id := v_org; new.assigned_by := null; new.cohort_id := null;
      end if;
      return new;
    end if;
  end if;
  if new.org_id is null then select org_id into new.org_id from public.profiles where id = new.user_id; end if;
  return new;
end $function$;

create or replace function public.enrol_track(p_path uuid)
 returns integer language plpgsql set search_path to 'public'
as $function$
declare n int := 0; r record;
begin
  if auth.uid() is null then raise exception 'Sign in first' using errcode = '42501'; end if;
  if not exists (select 1 from public.learning_paths where id = p_path and is_published) then
    raise exception 'This track is not open' using errcode = '22023';
  end if;
  for r in
    select lpc.course_id from public.learning_path_courses lpc
      join public.courses c on c.id = lpc.course_id and c.is_published and coalesce(c.price_sar, 0) = 0
     where lpc.path_id = p_path order by lpc.sort_order, lpc.course_id
  loop
    insert into public.enrollments (user_id, course_id) values (auth.uid(), r.course_id)
      on conflict (user_id, course_id) do nothing;
    if found then n := n + 1; end if;
  end loop;
  return n;
end $function$;

create or replace function public.join_run(p_cohort uuid)
 returns text language plpgsql security definer set search_path to 'public'
as $function$
declare me record; k record; c record; e record; v_has boolean := false; v_id uuid; taken int;
begin
  if auth.uid() is null then raise exception 'Sign in first' using errcode = '42501'; end if;
  select id, role, org_id into me from public.profiles where id = auth.uid();
  if not found then raise exception 'Sign in first' using errcode = '42501'; end if;
  if me.role in ('admin', 'super_admin') then
    raise exception 'Staff add people to a group from the control panel' using errcode = '42501';
  end if;
  select * into k from public.cohorts where id = p_cohort for update;
  if not found or k.status not in ('scheduled', 'running') then
    raise exception 'This group is not open for sign-up' using errcode = '22023';
  end if;
  if k.status = 'scheduled' and coalesce(k.ends_at, k.starts_at) is not null and coalesce(k.ends_at, k.starts_at) < now() then
    raise exception 'This group has already finished' using errcode = '22023';
  end if;
  if k.org_id is not null and k.org_id is distinct from me.org_id then
    raise exception 'This group is for another company' using errcode = '42501';
  end if;
  select * into c from public.courses where id = k.course_id;
  if not found or not c.is_published then
    raise exception 'This course is not open for enrolment' using errcode = '22023';
  end if;
  if coalesce(c.price_sar, 0) > 0 and k.org_id is null then
    raise exception 'This is a paid course. Request a place and it opens once your booking is confirmed.' using errcode = '42501';
  end if;
  select * into e from public.enrollments where user_id = me.id and course_id = k.course_id;
  if found then
    v_has := true;
    if e.cohort_id = k.id then return 'already'; end if;
    if e.cohort_id is not null then
      raise exception 'You are already in another group for this course. Leave it first.' using errcode = '22023';
    end if;
  end if;
  select count(*) into taken from public.enrollments where cohort_id = k.id;
  if k.capacity is not null and taken >= k.capacity then
    raise exception 'This group is full' using errcode = '22023';
  end if;
  if v_has then
    v_id := e.id;
  else
    perform set_config('basera.seat', '1', true);   -- a company's own group: placement already agreed
    insert into public.enrollments (user_id, course_id) values (me.id, k.course_id) returning id into v_id;
    perform set_config('basera.seat', '', true);
  end if;
  update public.enrollments set cohort_id = k.id where id = v_id;
  return 'joined';
end $function$;
