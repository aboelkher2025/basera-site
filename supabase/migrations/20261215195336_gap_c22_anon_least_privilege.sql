-- Gap analysis, cycle 22: a visitor without an account keeps no rights on tables that no rule lets
-- them read. Row-level security already returned nothing from these; now the request is refused
-- outright, so a rule added by mistake later cannot open them to the public.
-- Still open to visitors: the published catalogue (courses, scheduled cohorts and their sessions,
-- learning paths), sending an enquiry, and checking a certificate code.
revoke select on public.announcements, public.attendance, public.certificates, public.course_modules,
  public.enrollments, public.leads, public.lesson_progress, public.lessons, public.organizations,
  public.profiles from anon;
