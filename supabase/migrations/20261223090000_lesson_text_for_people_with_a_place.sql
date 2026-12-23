-- 2026-12-23. Found by tests/access-check.sql (block 3).
-- Every published course is a paid one, yet any account that signed up could read the text and the media address of
-- all its lessons through lesson_outline, without a place on the course. The list of lessons (titles, kind, length)
-- stays visible so the portal can show what a course holds; the text and the media now come only to someone
-- enrolled, the course's trainers and staff, or to anyone signed in when the course is free.
create or replace view public.lesson_outline with (security_invoker = false) as
  select l.id, l.course_id, l.module_id, l.title_en, l.title_ar, l.kind,
         case when x.whole then l.body_en end as body_en,
         case when x.whole then l.body_ar end as body_ar,
         case when x.whole then l.media_url end as media_url,
         l.duration_min, l.sort_order
    from public.lessons l
    join public.courses c on c.id = l.course_id
    cross join lateral (
      select (c.trainer_id = auth.uid() or public.is_staff() or public.trains_course(l.course_id)
              or public.enrolled_in(l.course_id) or (c.is_published and coalesce(c.price_sar, 0) = 0)) as whole
    ) x
   where auth.uid() is not null and (c.is_published or x.whole);
revoke all on public.lesson_outline from public, anon, authenticated;
grant select on public.lesson_outline to authenticated;
