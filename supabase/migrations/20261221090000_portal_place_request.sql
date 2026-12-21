-- Not applied yet: for the lead to apply to the Supabase project "basera".
-- The learning portal's "Request a place" button sends an enquiry (a row in leads) as the signed-in person, so the
-- request reaches the office and the Bassera Workforce program like any website form. A signed-in account may fill
-- the same six fields a visitor may; the existing rule still forces status = 'new', and the existing rate limit
-- (3 an hour per email) still applies. Nothing is removed and no column is added: it is safe to run twice.
grant insert (name, company, email, interest, message, source) on public.leads to authenticated;
