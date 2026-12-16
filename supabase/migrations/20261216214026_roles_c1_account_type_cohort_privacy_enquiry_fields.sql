-- Roles and flows, cycle 1: three places where an ordinary account could do or see too much.

-- 1. Account type. A member of a company could make themselves its company lead: the rule that
--    lets a company lead edit their people checked the new row but never who was asking, and
--    Postgres accepts a change when any one rule passes each half. The rule now names the caller,
--    and the guard trigger refuses any change of account type that is not made by staff or by a
--    company lead inside their own company.
alter policy prof_org_update on public.profiles
  using ((select public.my_role()) = 'client_admin'
         and org_id = (select public.my_org())
         and role in ('learner', 'client_admin'))
  with check ((select public.my_role()) = 'client_admin'
              and org_id = (select public.my_org())
              and role in ('learner', 'client_admin'));

create or replace function public.guard_profile_roles()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
declare v_actor text; v_actor_org uuid;
begin
  if auth.uid() is null then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  select role, org_id into v_actor, v_actor_org from public.profiles where id = auth.uid();
  if tg_op = 'UPDATE' and new.role is distinct from old.role then
    if (new.role in ('admin','super_admin') or old.role in ('admin','super_admin'))
       and v_actor is distinct from 'super_admin' then
      raise exception 'Only a super admin can grant or remove admin roles';
    end if;
    if old.role = 'super_admin' and new.role <> 'super_admin'
       and (select count(*) from public.profiles where role = 'super_admin') <= 1 then
      raise exception 'Cannot remove the last super admin';
    end if;
    if coalesce(v_actor, 'learner') not in ('admin', 'super_admin')
       and not (v_actor = 'client_admin' and v_actor_org is not null
                and old.org_id is not distinct from v_actor_org
                and old.role in ('learner', 'client_admin')
                and new.role in ('learner', 'client_admin')) then
      raise exception 'Your account cannot change an account type' using errcode = '42501';
    end if;
    return new;
  end if;
  if tg_op = 'DELETE' then
    if old.role in ('admin','super_admin') and v_actor is distinct from 'super_admin' then
      raise exception 'Only a super admin can remove an admin account';
    end if;
    if old.role = 'super_admin'
       and (select count(*) from public.profiles where role = 'super_admin') <= 1 then
      raise exception 'Cannot delete the last super admin';
    end if;
    return old;
  end if;
  return new;
end $function$;

revoke execute on function public.guard_profile_roles() from public, anon, authenticated;

-- 2. Cohorts. Every signed-in account could read every scheduled cohort in full: the private
--    run of another company, its staff notes and its meeting link. The open listing is now for
--    visitors only (who are limited to the public columns) and leaves out company runs. A
--    signed-in account sees a cohort through its own rule: enrolled in it, training it, leading
--    the company it belongs to, or staff.
drop policy if exists cohort_public_read on public.cohorts;
create policy cohort_public_read on public.cohorts
  for select to anon
  using (org_id is null
         and status in ('scheduled', 'running')
         and exists (select 1 from public.courses c where c.id = cohorts.course_id and c.is_published));

-- 3. Enquiries. The public form could set the handling status, the date and the id of the row
--    it adds. A visitor may now fill only the six fields the form has, and an enquiry added by
--    anyone who is not staff starts as new.
revoke insert on public.leads from anon;
grant insert (name, company, email, interest, message, source) on public.leads to anon;
alter policy "public insert leads" on public.leads with check (status = 'new');
