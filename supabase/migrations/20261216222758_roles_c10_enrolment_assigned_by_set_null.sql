-- Deleting the account of a staff member who once enrolled people must not be blocked
-- by those enrolments: the enrolments stay, the "assigned by" link is cleared.
alter table public.enrollments drop constraint if exists enrollments_assigned_by_fkey;
alter table public.enrollments
  add constraint enrollments_assigned_by_fkey
  foreign key (assigned_by) references public.profiles(id) on delete set null;
