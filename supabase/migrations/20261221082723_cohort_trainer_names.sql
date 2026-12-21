-- Applied to the Supabase project "basera" as migration cohort_trainer_names.
-- A learner in a group (course room) sees the name of the group's trainer. Learners cannot read other
-- people's profiles, so the portal asks this function, which returns names only for groups the caller is in.
create or replace function public.my_cohort_trainers()
returns table (cohort_id uuid, trainer_name text)
language sql stable security definer set search_path = public as $$
  select k.id, p.full_name
    from public.cohorts k
    join public.profiles p on p.id = k.trainer_id
   where exists (select 1 from public.enrollments e where e.cohort_id = k.id and e.user_id = auth.uid())
     and coalesce(p.full_name, '') <> ''
$$;
revoke execute on function public.my_cohort_trainers() from public, anon;
grant execute on function public.my_cohort_trainers() to authenticated;
