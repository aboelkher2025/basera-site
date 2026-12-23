-- Enquiries sent by anyone who is not staff: the database, not the browser, sets when the row was made and its
-- status, so a signed-in caller cannot backdate a row to slip under the rate limit. A request sent from the
-- portal carries the signed-in account's own email, so a learner cannot pose as another company's lead.
create or replace function public.leads_rate_limit()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.is_staff() then return new; end if;
  new.created_at := now();
  new.status := 'new';
  if auth.uid() is not null and new.source = 'portal' then
    new.email := coalesce((select u.email from auth.users u where u.id = auth.uid()), new.email);
  end if;
  if (select count(*) from public.leads where lower(email) = lower(coalesce(new.email, ''))
                                       and created_at > now() - interval '1 hour') >= 3 then
    raise exception 'Too many messages from this address. Please try again later.' using errcode = '54000';
  end if;
  if (select count(*) from public.leads where created_at > now() - interval '10 minutes') >= 40 then
    raise exception 'We are receiving many messages right now. Please try again in a few minutes.' using errcode = '54000';
  end if;
  return new;
end $$;
