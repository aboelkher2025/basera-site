-- A company lead also sees the certificates staff issued by hand (no enrolment attached) to people in the lead's own company.
drop policy if exists cert_org on public.certificates;
create policy cert_org on public.certificates for select to authenticated
using (
  (select public.my_role()) = 'client_admin'
  and (select public.my_org()) is not null
  and (
    exists (select 1 from public.enrollments e where e.id = certificates.enrollment_id and e.org_id = (select public.my_org()))
    or (
      certificates.enrollment_id is null
      and exists (select 1 from public.profiles p where p.id = certificates.user_id and p.org_id = (select public.my_org()))
    )
  )
);
