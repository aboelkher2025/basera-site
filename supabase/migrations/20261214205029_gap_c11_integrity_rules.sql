-- Gap analysis, cycle 11: integrity rules the application assumed but the database did not enforce.

-- Scores and progress are percentages.
alter table public.enrollments
  add constraint enrollments_progress_range check (progress_pct between 0 and 100),
  add constraint enrollments_score_range check (score is null or score between 0 and 100);
alter table public.lesson_progress
  add constraint lesson_progress_score_range check (score is null or score between 0 and 100);
alter table public.certificates
  add constraint certificates_score_range check (score is null or score between 0 and 100),
  add constraint certificates_validity_order check (valid_until is null or valid_until >= issued_on),
  add constraint certificates_holder_len check (char_length(holder_name) between 1 and 200);

-- Quantities cannot be negative or zero where zero has no meaning.
alter table public.courses
  add constraint courses_hours_positive check (hours > 0),
  add constraint courses_price_not_negative check (price_sar >= 0),
  add constraint courses_validity_positive check (valid_for_months is null or valid_for_months > 0);
alter table public.lessons
  add constraint lessons_duration_not_negative check (duration_min >= 0);
alter table public.cohorts
  add constraint cohorts_capacity_positive check (capacity is null or capacity > 0);

-- A thing cannot end before it starts.
alter table public.cohorts
  add constraint cohorts_dates_order check (starts_at is null or ends_at is null or ends_at >= starts_at);
alter table public.cohort_sessions
  add constraint cohort_sessions_dates_order check (ends_at is null or ends_at >= starts_at);
alter table public.announcements
  add constraint announcements_dates_order check (expires_at is null or expires_at > published_at);

-- Links shown to learners must be web addresses. The portal already refuses anything else;
-- this stops such a value from being stored in the first place.
alter table public.cohorts
  add constraint cohorts_meeting_url_http check (meeting_url is null or meeting_url ~* '^https?://');
alter table public.lessons
  add constraint lessons_media_url_http check (media_url is null or media_url = '' or media_url ~* '^https?://');

-- Profile fields a person types about themselves.
alter table public.profiles
  add constraint profiles_lang_check check (lang in ('en', 'ar')),
  add constraint profiles_name_len check (full_name is null or char_length(full_name) <= 200),
  add constraint profiles_department_len check (department is null or char_length(department) <= 200);

-- Sign-up: values arriving from the sign-up form are trimmed to those limits rather than
-- failing the whole sign-up, and a new account is always a learner. The first-account
-- bootstrap ("no admin exists, so this one becomes super admin") is removed now that the
-- owner's account exists: it would hand the platform to the next stranger if the admin
-- accounts were ever deleted. To promote an account, run in the SQL editor:
--   update public.profiles set role = 'super_admin' where email = '<address>';
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
declare v_org uuid; v_lang text;
begin
  if coalesce(new.raw_user_meta_data->>'join_code','') <> '' then
    select id into v_org from public.organizations
      where join_code = upper(left(new.raw_user_meta_data->>'join_code', 64));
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

revoke execute on function public.handle_new_user() from public, anon, authenticated;
