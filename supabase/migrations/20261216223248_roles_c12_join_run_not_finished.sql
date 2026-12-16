-- A group whose dates are over is no longer open for sign-up, even if nobody marked it completed.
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
