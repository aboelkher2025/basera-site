-- Applied to the Supabase project "basera" as migration course_rooms.
-- The course room: what a client who booked and paid gets on the website portal (learn.html), managed from
-- the Bassera Workforce program.
--   1. Every course date (catalogue_sessions) gets a learning group (cohorts) with the same id.
--   2. A seat (cohort_seats) holds a place for an email. The person is enrolled the moment an account with that
--      confirmed email exists, or when they next sign in.
--   3. Training material, evaluation forms with their answers, and questions with answers, per group.

-- 1. A course date is a learning group -------------------------------------------------------------------------
alter table public.courses drop constraint if exists courses_domain_check;
alter table public.courses add constraint courses_domain_len check (char_length(domain) between 1 and 20);

create or replace function public.room_sync() returns trigger
language plpgsql security definer set search_path to 'public' as $$
declare c record; v_days integer; v_format text;
begin
  if tg_op = 'DELETE' then
    update public.cohorts set status = 'cancelled' where id = old.id and status <> 'completed';
    return old;
  end if;
  select * into c from public.catalogue_courses where code = new.course_code;
  if not found then return new; end if;
  v_days := greatest(1, coalesce(nullif(substring(c.duration from '[0-9]+'), '')::integer, 1));
  v_format := case when new.format = 'online' then 'live' else 'site' end;
  -- the catalogue course as a learning course: not published, so nobody enrols without a seat
  insert into public.courses (id, domain, level, format, hours, price_sar, title_en, title_ar, summary_en, summary_ar, is_published, sort_order)
  values (c.code, left(lower(c.field_code), 20), case when c.level in ('b','i','a') then c.level else 'i' end, v_format, v_days * 6,
          greatest(0, coalesce(new.price_sar, c.price_sar, 0)), c.title_en, coalesce(nullif(c.title_ar, ''), c.title_en),
          coalesce(c.who_en, ''), coalesce(c.who_ar, ''), false, coalesce(c.sort_order, 100))
  on conflict (id) do update set title_en = excluded.title_en, title_ar = excluded.title_ar;
  insert into public.cohorts (id, course_id, format, starts_at, ends_at, location, capacity, status, kind)
  values (new.id, c.code, v_format,
          (new.starts_on + time '09:00') at time zone 'Asia/Riyadh',
          (coalesce(new.ends_on, new.starts_on) + time '17:00') at time zone 'Asia/Riyadh',
          new.place_en, nullif(new.seats, 0),
          case new.status when 'done' then 'completed' when 'cancelled' then 'cancelled' else 'scheduled' end, 'course')
  on conflict (id) do update set course_id = excluded.course_id, format = excluded.format, starts_at = excluded.starts_at, ends_at = excluded.ends_at,
    location = excluded.location, capacity = excluded.capacity,
    status = case when excluded.status = 'scheduled' and public.cohorts.status = 'running' then 'running' else excluded.status end;
  return new;
end $$;
revoke execute on function public.room_sync() from public, anon, authenticated;
drop trigger if exists catalogue_sessions_room on public.catalogue_sessions;
create trigger catalogue_sessions_room after insert or update or delete on public.catalogue_sessions
  for each row execute function public.room_sync();

-- 2. Seats ---------------------------------------------------------------------------------------------------
create table if not exists public.cohort_seats (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts(id) on delete cascade,
  email text not null check (email = lower(email) and email like '%_@_%'),
  full_name text not null default '',
  organisation text not null default '',
  phone text not null default '',
  status text not null default 'invited' check (status in ('invited','claimed','cancelled')),
  user_id uuid references auth.users(id) on delete set null,
  source_ref text unique,
  created_at timestamptz not null default now(),
  claimed_at timestamptz,
  unique (cohort_id, email)
);
alter table public.cohort_seats enable row level security;
revoke all on public.cohort_seats from anon, authenticated;

-- Enrolling through a seat skips the self-enrolment rules (published course, no group of your own choosing).
create or replace function public.set_enrollment_org()
 returns trigger language plpgsql security definer set search_path to 'public' as $function$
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
        new.user_id := auth.uid(); new.org_id := v_org; new.assigned_by := null; new.cohort_id := null;
      end if;
      return new;
    end if;
  end if;
  if new.org_id is null then select org_id into new.org_id from public.profiles where id = new.user_id; end if;
  return new;
end $function$;

create or replace function public.seat_apply(p_seat uuid) returns boolean
language plpgsql security definer set search_path to 'public' as $$
declare s record; v_user uuid; v_course text;
begin
  select * into s from public.cohort_seats where id = p_seat and status = 'invited' for update;
  if not found then return false; end if;
  select u.id into v_user from auth.users u where lower(u.email) = s.email and u.email_confirmed_at is not null limit 1;
  if v_user is null then return false; end if;
  select course_id into v_course from public.cohorts where id = s.cohort_id;
  perform set_config('basera.seat', '1', true);
  insert into public.enrollments (user_id, course_id, cohort_id) values (v_user, v_course, s.cohort_id)
    on conflict (user_id, course_id) do update set cohort_id = excluded.cohort_id;
  perform set_config('basera.seat', '', true);
  update public.cohort_seats set status = 'claimed', user_id = v_user, claimed_at = now() where id = p_seat;
  return true;
end $$;
revoke execute on function public.seat_apply(uuid) from public, anon, authenticated;

create or replace function public.seat_changed() returns trigger
language plpgsql security definer set search_path to 'public' as $$
begin
  if tg_op = 'INSERT' or (new.status = 'invited' and old.status <> 'invited') then
    perform public.seat_apply(new.id);
  elsif new.status = 'cancelled' and old.status = 'claimed' and old.user_id is not null then
    update public.enrollments set cohort_id = null where user_id = old.user_id and cohort_id = old.cohort_id;
  end if;
  return null;
end $$;
revoke execute on function public.seat_changed() from public, anon, authenticated;
drop trigger if exists cohort_seats_changed on public.cohort_seats;
create trigger cohort_seats_changed after insert or update of status on public.cohort_seats
  for each row execute function public.seat_changed();

-- Called by the portal after sign-in: takes every seat waiting for this account's confirmed email.
create or replace function public.claim_seats() returns integer
language plpgsql security definer set search_path to 'public' as $$
declare v_email text; r record; n integer := 0;
begin
  if auth.uid() is null then return 0; end if;
  select lower(email) into v_email from auth.users where id = auth.uid() and email_confirmed_at is not null;
  if v_email is null then return 0; end if;
  for r in select id from public.cohort_seats where email = v_email and status = 'invited' loop
    if public.seat_apply(r.id) then n := n + 1; end if;
  end loop;
  return n;
end $$;
revoke execute on function public.claim_seats() from public, anon;
grant execute on function public.claim_seats() to authenticated;

create or replace function public.member_of_cohort(kid uuid) returns boolean
language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from public.enrollments e where e.cohort_id = kid and e.user_id = auth.uid())
$$;
revoke execute on function public.member_of_cohort(uuid) from public, anon;
grant execute on function public.member_of_cohort(uuid) to authenticated;

-- 3. Material, evaluation forms, questions ---------------------------------------------------------------------
create table if not exists public.cohort_materials (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts(id) on delete cascade,
  title_en text not null,
  title_ar text not null default '',
  kind text not null default 'file' check (kind in ('file','slides','video','link')),
  url text not null check (url ~* '^https?://'),
  note text not null default '',
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists cohort_materials_cohort on public.cohort_materials(cohort_id, sort_order);

create table if not exists public.cohort_forms (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts(id) on delete cascade,
  title_en text not null,
  title_ar text not null default '',
  intro_en text not null default '',
  intro_ar text not null default '',
  -- [{ "id": "q1", "type": "rating" | "text" | "choice", "en": "...", "ar": "...", "options": ["..."] }]
  questions jsonb not null default '[]'::jsonb check (jsonb_typeof(questions) = 'array'),
  is_open boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists cohort_forms_cohort on public.cohort_forms(cohort_id);

create table if not exists public.cohort_form_responses (
  id uuid primary key default gen_random_uuid(),
  form_id uuid not null references public.cohort_forms(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  answers jsonb not null check (jsonb_typeof(answers) = 'object' and pg_column_size(answers) < 20000),
  submitted_at timestamptz not null default now(),
  unique (form_id, user_id)
);

create table if not exists public.cohort_questions (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts(id) on delete cascade,
  user_id uuid default auth.uid() references auth.users(id) on delete set null,
  body text not null check (char_length(body) between 2 and 2000),
  answer text not null default '',
  answered_at timestamptz,
  is_public boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists cohort_questions_cohort on public.cohort_questions(cohort_id, created_at);

alter table public.cohort_materials enable row level security;
alter table public.cohort_forms enable row level security;
alter table public.cohort_form_responses enable row level security;
alter table public.cohort_questions enable row level security;
revoke all on public.cohort_materials, public.cohort_forms, public.cohort_form_responses, public.cohort_questions from anon, authenticated;
grant select, insert, update, delete on public.cohort_materials, public.cohort_forms to authenticated;
grant select, insert on public.cohort_form_responses to authenticated;
grant select, insert, update (answer, answered_at, is_public), delete on public.cohort_questions to authenticated;

drop policy if exists material_read on public.cohort_materials;
create policy material_read on public.cohort_materials for select to authenticated
  using (is_published and public.member_of_cohort(cohort_id));
drop policy if exists material_manage on public.cohort_materials;
create policy material_manage on public.cohort_materials for all to authenticated
  using ((select public.is_staff()) or public.trains_cohort(cohort_id)) with check ((select public.is_staff()) or public.trains_cohort(cohort_id));

drop policy if exists form_read on public.cohort_forms;
create policy form_read on public.cohort_forms for select to authenticated
  using (is_open and public.member_of_cohort(cohort_id));
drop policy if exists form_manage on public.cohort_forms;
create policy form_manage on public.cohort_forms for all to authenticated
  using ((select public.is_staff()) or public.trains_cohort(cohort_id)) with check ((select public.is_staff()) or public.trains_cohort(cohort_id));

drop policy if exists response_own_read on public.cohort_form_responses;
create policy response_own_read on public.cohort_form_responses for select to authenticated
  using (user_id = (select auth.uid()));
drop policy if exists response_own_insert on public.cohort_form_responses;
create policy response_own_insert on public.cohort_form_responses for insert to authenticated
  with check (user_id = (select auth.uid()) and exists (select 1 from public.cohort_forms f where f.id = form_id and f.is_open and public.member_of_cohort(f.cohort_id)));
drop policy if exists response_manage_read on public.cohort_form_responses;
create policy response_manage_read on public.cohort_form_responses for select to authenticated
  using ((select public.is_staff()) or exists (select 1 from public.cohort_forms f where f.id = form_id and public.trains_cohort(f.cohort_id)));

drop policy if exists question_read on public.cohort_questions;
create policy question_read on public.cohort_questions for select to authenticated
  using (public.member_of_cohort(cohort_id) and (is_public or user_id = (select auth.uid())));
drop policy if exists question_ask on public.cohort_questions;
create policy question_ask on public.cohort_questions for insert to authenticated
  with check (user_id = (select auth.uid()) and answer = '' and answered_at is null and public.member_of_cohort(cohort_id));
drop policy if exists question_manage on public.cohort_questions;
create policy question_manage on public.cohort_questions for all to authenticated
  using ((select public.is_staff()) or public.trains_cohort(cohort_id)) with check ((select public.is_staff()) or public.trains_cohort(cohort_id));

-- 4. Managed from the program ---------------------------------------------------------------------------------
create or replace function public.bw_site_can(p_table text, p_write boolean)
returns boolean language sql immutable set search_path to 'public' as $$
  select case
    when p_table in ('courses','lessons','course_modules','cohorts','cohort_sessions','announcements','learning_paths','learning_path_courses','leads','certificates','organizations','catalogue_courses','catalogue_fields','catalogue_sessions','site_settings','site_about_items','site_team','site_clients','site_testimonials','cohort_seats','cohort_materials','cohort_forms','cohort_questions') then true
    when p_table in ('profiles','enrollments','attendance','lesson_progress','cohort_form_responses') then not p_write
    else false end;
$$;
revoke execute on function public.bw_site_can(text, boolean) from public, anon, authenticated;

create or replace function public.bw_site_delete(p_secret text, p_table text, p_key jsonb)
returns integer language plpgsql security definer set search_path to 'public' as $$
declare v_where text := 'true'; k text; v jsonb; v_n integer;
begin
  if not public.bw_ok(p_secret) then raise exception 'not allowed' using errcode = '42501'; end if;
  if p_table not in ('lessons','course_modules','cohorts','cohort_sessions','announcements','learning_paths','learning_path_courses','leads','catalogue_sessions','site_about_items','site_team','site_clients','site_testimonials','cohort_seats','cohort_materials','cohort_forms','cohort_questions') then
    raise exception 'rows of % cannot be deleted from the app', p_table using errcode = '42501';
  end if;
  if p_key is null or p_key = '{}'::jsonb then raise exception 'a key is needed to delete a row'; end if;
  for k, v in select * from jsonb_each(p_key) loop
    v_where := v_where || format(' and (to_jsonb(t)->>%L) is not distinct from %L', k, v #>> '{}');
  end loop;
  execute format('delete from public.%I t where %s', p_table, v_where);
  get diagnostics v_n = row_count;
  return v_n;
end $$;

-- Course dates that already exist get their group
update public.catalogue_sessions set id = id;
