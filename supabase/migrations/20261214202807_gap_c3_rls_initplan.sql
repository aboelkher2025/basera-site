-- Gap analysis, cycle 3: row-level-security policies that scale.
-- A policy that calls auth.uid() or a helper such as is_staff() directly is evaluated
-- once for every row. Wrapped in a sub-select, Postgres evaluates it once per query.
-- This rewrites every policy in place; the rules themselves do not change.

do $$
declare
  p record;
  q text;
  c text;
  f text;
begin
  for p in
    select schemaname, tablename, policyname, qual, with_check
    from pg_policies
    where schemaname = 'public'
  loop
    q := p.qual;
    c := p.with_check;
    foreach f in array array['auth.uid()', 'is_staff()', 'is_super()', 'my_org()', 'my_role()'] loop
      if q is not null then
        q := replace(replace(replace(q, 'SELECT ' || f, '@@KEEP@@'), f, '( SELECT ' || f || ')'), '@@KEEP@@', 'SELECT ' || f);
      end if;
      if c is not null then
        c := replace(replace(replace(c, 'SELECT ' || f, '@@KEEP@@'), f, '( SELECT ' || f || ')'), '@@KEEP@@', 'SELECT ' || f);
      end if;
    end loop;
    if q is distinct from p.qual or c is distinct from p.with_check then
      execute format('alter policy %I on %I.%I', p.policyname, p.schemaname, p.tablename)
        || coalesce(' using (' || q || ')', '')
        || coalesce(' with check (' || c || ')', '');
    end if;
  end loop;
end $$;
