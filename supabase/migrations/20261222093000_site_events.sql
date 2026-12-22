-- Events for the public website (open days, talks, visits to exhibitions). The program's calendar is where they
-- are written; the team chooses per event whether the website shows it, and only then a copy is kept here.
create table if not exists public.site_events (
  id uuid primary key default gen_random_uuid(),
  title_en text not null,
  title_ar text not null default '',
  about_en text not null default '',
  about_ar text not null default '',
  starts_on date not null,
  ends_on date check (ends_on is null or ends_on >= starts_on),
  start_time text check (start_time is null or start_time ~ '^[0-2][0-9]:[0-5][0-9]$'),
  end_time text check (end_time is null or end_time ~ '^[0-2][0-9]:[0-5][0-9]$'),
  place_en text not null default '',
  place_ar text not null default '',
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists site_events_starts on public.site_events(starts_on);
alter table public.site_events enable row level security;
revoke all on public.site_events from anon, authenticated;

-- The program may read, write and remove them, with its secret, as it does the other public parts.
create or replace function public.bw_site_can(p_table text, p_write boolean)
returns boolean language sql immutable set search_path to 'public' as $$
  select case
    when p_table in ('courses','lessons','course_modules','cohorts','cohort_sessions','announcements','learning_paths','learning_path_courses','leads','certificates','organizations','catalogue_courses','catalogue_fields','catalogue_sessions','site_settings','site_about_items','site_team','site_clients','site_testimonials','site_events','cohort_seats','cohort_materials','cohort_forms','cohort_questions') then true
    when p_table in ('profiles','enrollments','attendance','lesson_progress','cohort_form_responses') then not p_write
    else false end;
$$;
revoke execute on function public.bw_site_can(text, boolean) from public, anon, authenticated;

create or replace function public.bw_site_delete(p_secret text, p_table text, p_key jsonb)
returns integer language plpgsql security definer set search_path to 'public' as $$
declare v_where text := 'true'; k text; v jsonb; v_n integer;
begin
  if not public.bw_ok(p_secret) then raise exception 'not allowed' using errcode = '42501'; end if;
  if p_table not in ('lessons','course_modules','cohorts','cohort_sessions','announcements','learning_paths','learning_path_courses','leads','catalogue_sessions','site_about_items','site_team','site_clients','site_testimonials','site_events','cohort_seats','cohort_materials','cohort_forms','cohort_questions') then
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

-- The public website's one call now carries the events still ahead.
create or replace function public.site_public_content()
returns jsonb language sql stable security definer set search_path to 'public' as $$
  select jsonb_build_object(
    'settings', coalesce((select jsonb_object_agg(key, jsonb_build_object('en', value, 'ar', value_ar)) from site_settings), '{}'::jsonb),
    'fields', coalesce((select jsonb_agg(to_jsonb(f) - 'updated_at' order by f.sort_order, f.code) from catalogue_fields f), '[]'::jsonb),
    'courses', coalesce((select jsonb_agg(to_jsonb(c) - 'updated_at' - 'created_at' - 'is_published' order by c.sort_order, c.code) from catalogue_courses c where c.is_published), '[]'::jsonb),
    'sessions', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'course', course_code, 'start', starts_on, 'end', coalesce(ends_on, starts_on), 'format', format, 'lang', lang, 'place', jsonb_build_object('en', place_en, 'ar', place_ar)) order by starts_on) from catalogue_sessions where is_published and status = 'open' and coalesce(ends_on, starts_on) >= current_date), '[]'::jsonb),
    'events', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'title', jsonb_build_object('en', title_en, 'ar', title_ar), 'about', jsonb_build_object('en', about_en, 'ar', about_ar), 'start', starts_on, 'end', coalesce(ends_on, starts_on), 'from', start_time, 'to', end_time, 'place', jsonb_build_object('en', place_en, 'ar', place_ar)) order by starts_on, start_time) from site_events where is_published and coalesce(ends_on, starts_on) >= current_date), '[]'::jsonb),
    'values', coalesce((select jsonb_agg(jsonb_build_object('en', text_en, 'ar', text_ar) order by sort_order, created_at) from site_about_items where is_published and kind = 'value'), '[]'::jsonb),
    'timeline', coalesce((select jsonb_agg(jsonb_build_object('year', year, 'text', jsonb_build_object('en', text_en, 'ar', text_ar)) order by year desc, sort_order) from site_about_items where is_published and kind = 'timeline'), '[]'::jsonb),
    'team', coalesce((select jsonb_agg(jsonb_build_object('grp', grp, 'name', jsonb_build_object('en', name_en, 'ar', name_ar), 'role', jsonb_build_object('en', role_en, 'ar', role_ar), 'bio', jsonb_build_object('en', bio_en, 'ar', bio_ar), 'photo', photo_url) order by sort_order, created_at) from site_team where is_published), '[]'::jsonb),
    'clients', coalesce((select jsonb_agg(jsonb_build_object('industry', jsonb_build_object('en', industry_en, 'ar', industry_ar), 'names', names) order by sort_order, created_at) from site_clients where is_published), '[]'::jsonb),
    'testimonials', coalesce((select jsonb_agg(jsonb_build_object('quote', jsonb_build_object('en', quote_en, 'ar', quote_ar), 'name', jsonb_build_object('en', name_en, 'ar', name_ar), 'company', jsonb_build_object('en', company_en, 'ar', company_ar)) order by sort_order, created_at) from site_testimonials where is_published), '[]'::jsonb)
  );
$$;
revoke execute on function public.site_public_content() from public;
grant execute on function public.site_public_content() to anon, authenticated;
