-- Applied to the Supabase project "basera" as migration site_content_in_database.
-- Everything the public website shows that used to live in code files (contact details, the About page, team,
-- clients, testimonials, course dates) now lives in the database. The website reads it with one call to
-- site_public_content(); the Bassera Workforce app changes it through the bw_site_* functions.
create table if not exists public.site_settings (
  key text primary key,
  label text not null,
  value text not null default '',
  value_ar text not null default '',
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);
create table if not exists public.site_about_items (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('value','timeline')),
  year text not null default '',
  text_en text not null,
  text_ar text not null default '',
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.site_team (
  id uuid primary key default gen_random_uuid(),
  grp text not null check (grp in ('management','trainers')),
  name_en text not null,
  name_ar text not null default '',
  role_en text not null default '',
  role_ar text not null default '',
  bio_en text not null default '',
  bio_ar text not null default '',
  photo_url text,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.site_clients (
  id uuid primary key default gen_random_uuid(),
  industry_en text not null,
  industry_ar text not null default '',
  names text not null default '',
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.site_testimonials (
  id uuid primary key default gen_random_uuid(),
  quote_en text not null,
  quote_ar text not null default '',
  name_en text not null default '',
  name_ar text not null default '',
  company_en text not null default '',
  company_ar text not null default '',
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.catalogue_sessions (
  id uuid primary key default gen_random_uuid(),
  course_code text not null references public.catalogue_courses(code) on update cascade,
  starts_on date not null,
  ends_on date,
  format text not null default 'classroom' check (format in ('classroom','online','blended')),
  lang text not null default 'ar' check (lang in ('ar','en')),
  place_en text not null default 'Riyadh',
  place_ar text not null default 'الرياض',
  seats integer not null default 20 check (seats >= 0),
  price_sar integer check (price_sar >= 0),
  status text not null default 'open' check (status in ('open','closed','done','cancelled')),
  notes text not null default '',
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists catalogue_sessions_course on public.catalogue_sessions(course_code, starts_on);

alter table public.site_settings enable row level security;
alter table public.site_about_items enable row level security;
alter table public.site_team enable row level security;
alter table public.site_clients enable row level security;
alter table public.site_testimonials enable row level security;
alter table public.catalogue_sessions enable row level security;
revoke all on public.site_settings, public.site_about_items, public.site_team, public.site_clients, public.site_testimonials, public.catalogue_sessions from anon, authenticated;

insert into public.site_settings(key, label, value, value_ar, sort_order) values
  ('contact_email', 'Contact email', 'hello@basera.sa', '', 10),
  ('contact_phone', 'Phone number as people read it', '+966 50 000 0000', '', 20),
  ('whatsapp', 'WhatsApp number, digits only with country code', '', '', 30),
  ('address', 'Office address', '', '', 40),
  ('cr_number', 'Commercial registration number', '', '', 50),
  ('vat_number', 'VAT registration number', '', '', 60),
  ('linkedin', 'LinkedIn page link', '', '', 70),
  ('x', 'X (Twitter) page link', '', '', 80),
  ('youtube', 'YouTube channel link', '', '', 90),
  ('instagram', 'Instagram page link', '', '', 100),
  ('vision', 'Vision, one sentence', '', '', 110),
  ('mission', 'Mission, one sentence', '', '', 120)
on conflict (key) do nothing;

-- One call for the public website: everything published, in the shapes the site's scripts use.
create or replace function public.site_public_content()
returns jsonb language sql stable security definer set search_path to 'public' as $$
  select jsonb_build_object(
    'settings', coalesce((select jsonb_object_agg(key, jsonb_build_object('en', value, 'ar', value_ar)) from site_settings), '{}'::jsonb),
    'fields', coalesce((select jsonb_agg(to_jsonb(f) - 'updated_at' order by f.sort_order, f.code) from catalogue_fields f), '[]'::jsonb),
    'courses', coalesce((select jsonb_agg(to_jsonb(c) - 'updated_at' - 'created_at' - 'is_published' order by c.sort_order, c.code) from catalogue_courses c where c.is_published), '[]'::jsonb),
    'sessions', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'course', course_code, 'start', starts_on, 'end', coalesce(ends_on, starts_on), 'format', format, 'lang', lang, 'place', jsonb_build_object('en', place_en, 'ar', place_ar)) order by starts_on) from catalogue_sessions where is_published and status = 'open' and coalesce(ends_on, starts_on) >= current_date), '[]'::jsonb),
    'values', coalesce((select jsonb_agg(jsonb_build_object('en', text_en, 'ar', text_ar) order by sort_order, created_at) from site_about_items where is_published and kind = 'value'), '[]'::jsonb),
    'timeline', coalesce((select jsonb_agg(jsonb_build_object('year', year, 'text', jsonb_build_object('en', text_en, 'ar', text_ar)) order by year desc, sort_order) from site_about_items where is_published and kind = 'timeline'), '[]'::jsonb),
    'team', coalesce((select jsonb_agg(jsonb_build_object('grp', grp, 'name', jsonb_build_object('en', name_en, 'ar', name_ar), 'role', jsonb_build_object('en', role_en, 'ar', role_ar), 'bio', jsonb_build_object('en', bio_en, 'ar', bio_ar), 'photo', photo_url) order by sort_order, created_at) from site_team where is_published), '[]'::jsonb),
    'clients', coalesce((select jsonb_agg(jsonb_build_object('industry', jsonb_build_object('en', industry_en, 'ar', industry_ar), 'names', names) order by sort_order, created_at) from site_clients where is_published), '[]'::jsonb),
    'testimonials', coalesce((select jsonb_agg(jsonb_build_object('quote', jsonb_build_object('en', quote_en, 'ar', quote_ar), 'name', jsonb_build_object('en', name_en, 'ar', name_ar), 'company', jsonb_build_object('en', company_en, 'ar', company_ar)) order by sort_order, created_at) from site_testimonials where is_published), '[]'::jsonb)
  );
$$;
revoke execute on function public.site_public_content() from public;
grant execute on function public.site_public_content() to anon, authenticated;

create or replace function public.bw_site_can(p_table text, p_write boolean)
returns boolean language sql immutable set search_path to 'public' as $$
  select case
    when p_table in ('courses','lessons','course_modules','cohorts','cohort_sessions','announcements','learning_paths','learning_path_courses','leads','certificates','organizations','catalogue_courses','catalogue_fields','catalogue_sessions','site_settings','site_about_items','site_team','site_clients','site_testimonials') then true
    when p_table in ('profiles','enrollments','attendance','lesson_progress') then not p_write
    else false end;
$$;
revoke execute on function public.bw_site_can(text, boolean) from public, anon, authenticated;

create or replace function public.bw_site_delete(p_secret text, p_table text, p_key jsonb)
returns integer language plpgsql security definer set search_path to 'public' as $$
declare v_where text := 'true'; k text; v jsonb; v_n integer;
begin
  if not public.bw_ok(p_secret) then raise exception 'not allowed' using errcode = '42501'; end if;
  if p_table not in ('lessons','course_modules','cohorts','cohort_sessions','announcements','learning_paths','learning_path_courses','leads','catalogue_sessions','site_about_items','site_team','site_clients','site_testimonials') then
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
