-- Applied to the Supabase project "basera" as migration catalogue_in_database.
-- The course catalogue (the brochure courses given in person or live) lives in the database, so the website
-- and the Bassera Workforce app read one list. Anyone may read published courses; changes go through the
-- app's bw_site_* functions only.
create table if not exists public.catalogue_fields (
  code text primary key check (code ~ '^[A-Z]{2,4}$'),
  name_en text not null,
  about_en text not null default '',
  name_ar text not null default '',
  about_ar text not null default '',
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);
create table if not exists public.catalogue_courses (
  code text primary key check (code ~ '^[A-Z]{2,4}-[0-9]{2,3}$'),
  field_code text not null references public.catalogue_fields(code) on update cascade,
  level text not null check (level in ('F','P','A','E')),
  -- "3-5" days, "2" days, "h35" contact hours, "qual" qualification route, "arr" by arrangement
  duration text not null check (duration ~ '^([0-9]{1,2}(-[0-9]{1,2})?|h[0-9]{1,3}|qual|arr)$'),
  price_sar integer not null check (price_sar >= 0),
  inhouse_min_sar integer not null default 0 check (inhouse_min_sar >= 0),
  inhouse_max_sar integer not null default 0 check (inhouse_max_sar >= 0),
  exam_prep boolean not null default false,
  title_en text not null,
  title_ar text not null default '',
  who_en text not null default '',
  who_ar text not null default '',
  -- one item per line
  can_en text not null default '',
  can_ar text not null default '',
  covers_en text not null default '',
  covers_ar text not null default '',
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists catalogue_courses_field on public.catalogue_courses(field_code, sort_order);

alter table public.catalogue_fields enable row level security;
alter table public.catalogue_courses enable row level security;
drop policy if exists catalogue_fields_read on public.catalogue_fields;
create policy catalogue_fields_read on public.catalogue_fields for select to anon, authenticated using (true);
drop policy if exists catalogue_courses_read on public.catalogue_courses;
create policy catalogue_courses_read on public.catalogue_courses for select to anon, authenticated using (is_published);
revoke all on public.catalogue_fields, public.catalogue_courses from anon, authenticated;
grant select on public.catalogue_fields, public.catalogue_courses to anon, authenticated;

create or replace function public.bw_site_can(p_table text, p_write boolean)
returns boolean language sql immutable set search_path to 'public' as $$
  select case
    when p_table in ('courses','lessons','course_modules','cohorts','cohort_sessions','announcements','learning_paths','learning_path_courses','leads','certificates','organizations','catalogue_courses','catalogue_fields') then true
    when p_table in ('profiles','enrollments','attendance','lesson_progress') then not p_write
    else false end;
$$;
revoke execute on function public.bw_site_can(text, boolean) from public, anon, authenticated;
