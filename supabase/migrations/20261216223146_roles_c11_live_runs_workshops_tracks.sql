-- Online workshops, live sessions and course tracks.
--   * a group (cohort) can be a normal course run or a workshop
--   * open_runs(): the upcoming groups a person may sign up to, with seats left, trainer name and
--     the next sessions - never the meeting link, which only members of the group can read
--   * join_run / leave_run: a learner takes or releases a seat themselves
--   * enrol_track: start every course of a published track in one step

alter table public.cohorts add column if not exists kind text not null default 'course';
alter table public.cohorts drop constraint if exists cohorts_kind_check;
alter table public.cohorts add constraint cohorts_kind_check check (kind in ('course', 'workshop'));

create or replace function public.open_runs(p_course text default null)
returns table (
  id uuid, course_id text, kind text, title text, format text,
  starts_at timestamptz, ends_at timestamptz, location text, status text,
  trainer_name text, capacity int, seats_left int, sessions jsonb)
language sql stable security definer set search_path = public
as $$
  select k.id, k.course_id, k.kind, k.title, k.format, k.starts_at, k.ends_at, k.location, k.status,
         (select p.full_name from public.profiles p where p.id = k.trainer_id),
         k.capacity,
         case when k.capacity is null then null
              else greatest(0, k.capacity - (select count(*)::int from public.enrollments e where e.cohort_id = k.id)) end,
         coalesce((
           select jsonb_agg(jsonb_build_object('title', s.title, 'starts_at', s.starts_at, 'ends_at', s.ends_at) order by s.starts_at)
             from (select x.title, x.starts_at, x.ends_at from public.cohort_sessions x
                    where x.cohort_id = k.id and coalesce(x.ends_at, x.starts_at + interval '2 hours') >= now()
                    order by x.starts_at limit 6) s), '[]'::jsonb)
    from public.cohorts k
    join public.courses c on c.id = k.course_id and c.is_published
   where k.status in ('scheduled', 'running')
     and (k.status = 'running' or coalesce(k.ends_at, k.starts_at) is null or coalesce(k.ends_at, k.starts_at) >= now())
     and (k.org_id is null or k.org_id = (select pr.org_id from public.profiles pr where pr.id = auth.uid()))
     and (p_course is null or k.course_id = p_course)
   order by k.starts_at nulls last, k.created_at
$$;

create or replace function public.join_run(p_cohort uuid) returns text
language plpgsql security definer set search_path = public
as $$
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
  if k.org_id is not null and k.org_id is distinct from me.org_id then
    raise exception 'This group is for another company' using errcode = '42501';
  end if;
  select * into c from public.courses where id = k.course_id;
  if not found or not c.is_published then
    raise exception 'This course is not open for enrolment' using errcode = '22023';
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
    insert into public.enrollments (user_id, course_id) values (me.id, k.course_id) returning id into v_id;
  end if;
  update public.enrollments set cohort_id = k.id where id = v_id;
  return 'joined';
end $$;

create or replace function public.leave_run(p_cohort uuid) returns boolean
language plpgsql security definer set search_path = public
as $$
declare e record;
begin
  if auth.uid() is null then raise exception 'Sign in first' using errcode = '42501'; end if;
  select * into e from public.enrollments where user_id = auth.uid() and cohort_id = p_cohort;
  if not found then raise exception 'You are not in this group' using errcode = '22023'; end if;
  if e.assigned_by is not null and e.assigned_by <> e.user_id then
    raise exception 'Bassera or your company placed you in this group. Ask them to move you.' using errcode = '22023';
  end if;
  if exists (select 1 from public.attendance a join public.cohort_sessions s on s.id = a.session_id
              where s.cohort_id = p_cohort and a.user_id = auth.uid()) then
    raise exception 'Your attendance in this group is already recorded' using errcode = '22023';
  end if;
  update public.enrollments set cohort_id = null where id = e.id;
  return true;
end $$;

create or replace function public.enrol_track(p_path uuid) returns int
language plpgsql set search_path = public
as $$
declare n int := 0; r record;
begin
  if auth.uid() is null then raise exception 'Sign in first' using errcode = '42501'; end if;
  if not exists (select 1 from public.learning_paths where id = p_path and is_published) then
    raise exception 'This track is not open' using errcode = '22023';
  end if;
  for r in
    select lpc.course_id from public.learning_path_courses lpc
      join public.courses c on c.id = lpc.course_id and c.is_published
     where lpc.path_id = p_path order by lpc.sort_order, lpc.course_id
  loop
    insert into public.enrollments (user_id, course_id) values (auth.uid(), r.course_id)
      on conflict (user_id, course_id) do nothing;
    if found then n := n + 1; end if;
  end loop;
  return n;
end $$;

revoke execute on function public.open_runs(text) from public;
revoke execute on function public.join_run(uuid) from public, anon;
revoke execute on function public.leave_run(uuid) from public, anon;
revoke execute on function public.enrol_track(uuid) from public, anon;
grant execute on function public.open_runs(text) to anon, authenticated;
grant execute on function public.join_run(uuid) to authenticated;
grant execute on function public.leave_run(uuid) to authenticated;
grant execute on function public.enrol_track(uuid) to authenticated;
