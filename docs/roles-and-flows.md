# Bassera: roles and user flows

15 to 19 December 2026. The same method as the gap analysis, pointed at people: how each kind of
person uses the platform, what stops them, and what was changed. Each round took one role or flow,
listed gaps, fixed what could be fixed without the owner, checked the fix, deployed it and confirmed
the live site matched the repository.

## The roles

| Who | Account type | Where they work | What they can do |
| --- | --- | --- | --- |
| Owner | `super_admin` | Panel, all pages | Everything, including roles, the Database page and accounts |
| Staff | `admin` | Panel, all but Users & access and Database | Courses, cohorts, enrolments, certificates, enquiries, companies. Cannot touch admin accounts |
| Trainer | `trainer` | Panel: Home, courses, lessons, cohorts, progress | Run their own cohorts: sessions, attendance, announcements |
| Company lead | `client_admin` | Panel: Home, their company's people, enrolments, certificates, cohorts | See and enrol their own company's people |
| Learner | `learner` | Learner portal | Catalogue, courses, lessons, quizzes, live groups, certificates, account |
| Partner | `partner` | Learner portal | Same as a learner. No separate purpose has been defined (see open items) |
| Visitor | none | Public site | Read, enquire, ask for a call back, register interest, request an in-house proposal, check a certificate |

## What changed, by round

| Rounds | Area | Main changes | Live as |
| --- | --- | --- | --- |
| 1 | Access rules | An account can no longer make itself company lead. Signed-in accounts no longer read other companies' cohorts or meeting links. The public form can set only its six fields | `b7a78a4` |
| 2 to 3 | Portal sign-in and sign-out | Sign out ends the session on the server and in other tabs. Expired email links say so and offer a new one. Only invitation and reset links ask for a password. The page asked for opens after sign-in | `89e0a92` |
| 4 to 9 | Learner screens | A course page previews before enrolling. Continue button, modules, one reading order. A quiz result stays on screen with marked answers. Certificates show valid, expired or withdrawn, with a verification link, copy and print. A company code can be added later. Search reads Arabic spelling | `4058443` |
| 10 to 12 | Staff panel | Enquiries are readable, with kind and status filters and a reply button. A "Needs attention" list. Months use local time. Deletes say when nothing was removed. Enrol a whole company in one step. Confirm dialogs focus Cancel. The Database page is owner-only | `16a7155` |
| 11 | Online workshops, live groups, tracks | Learners see open dates on a "Live sessions" page and on each course page, register, release a seat, and start a whole track. Staff mark a cohort as a workshop or course group, see who signed up and who was placed, see upcoming sessions on the dashboard, and enrol people on a whole track. Seat limits, closed groups, other companies' groups, a second group for one course and finished groups are all refused by the database, not the browser | `3a20bad` |
| 13 | Company lead | Hand-issued certificates (no enrolment attached) of their own people are now visible to them | `308073b` |
| 14 | Trainer and company lead landing | A Home page: groups and upcoming sessions for a trainer; people, enrolments, who has not started and upcoming sessions for a company lead | `308073b` |
| 15 | Panel dialogs and phone | Tab stays inside an open dialog. On a phone the panel's page menu has its own row, so several sections show at once | this release |
| 24 | Every signed-in persona (21 December) | Company leads enrol their own people from the panel and take back a place not yet started. Controls a role cannot use are shown as plain values. A trainer answers course room questions on the cohort page and sees the material and the evaluation results. Learners can ask a question only the trainer sees, are told what others can read, and see what is new in their course room since their last visit. The page asked for before sign-in (including Live sessions) opens after it. The panel signs out on the server and follows a sign-out in another tab. Headings in sentence case, no middle dots | this branch |
| 20 | Visitor | Every enquiry shows a reference the sender can quote and writes it into the enquiry text, so staff can search for it | `0819134` |

The database changes are in `supabase/migrations/` as `roles_c1`, `roles_c4`, `roles_c10`, `roles_c11`,
`roles_c12` and `roles_c13`. Each file matches what was applied.

## How it was checked

- `node tests/check.mjs` and `node tests/unit.mjs` before every deploy (120 logic tests now).
- Every database change was first run as a dry run inside a transaction that rolls back, with test
  people in different roles. The dry run for live groups covered: what a visitor sees, joining, joining
  twice, a full group, a draft group, a cancelled group, another company's group, a second group for
  one course, releasing a seat, a seat placed by staff that cannot be released, starting a track
  twice, an unknown track, and a visitor calling the join functions.
- The panel harness (`tests/panel-harness.html?role=...`) and the portal harness
  (`tests/portal-harness.html?as=...`) run each screen on a mock backend. Both now know about live
  groups and tracks.
- Forms were tested with a stubbed network call, so no test row reached the live database.
- The live site was compared file for file with the repository after every deploy.

## What was not tested

- No one signed in to the real portal or panel, because passwords were not handled. Signed-in
  behaviour was checked on the database dry runs and the two harnesses. The first real sign-in is the
  first end-to-end test of the signed-in screens, including live-group sign-up.
- The delete-reports-zero-rows path and the session refresh path of the panel against real access rules.
- The Arabic and phone layouts of the panel Home page and the dashboard's new panel. The live-sessions
  page was checked in Arabic and at phone width.
- The Supabase allowed list for the addresses in sign-in emails.

## Open items

These need a decision or an outside service. None was guessed.

1. **Free sign-up or paid registration.** A signed-in learner can join any open group at no charge.
   Whether a seat should wait for payment or approval is the owner's call.
2. **Email.** Nothing sends email: no confirmation, no reminder before a session, no alert for a new
   enquiry. Enquiries are only seen by opening the panel.
3. **Payment.** There is no payment step. Instalment claims from the marketing brief are not on the site.
4. **Audit log.** The platform does not record who changed what.
5. **Company codes.** Members and trainers of a company can read its join code. A fix needs a change
   to how the panel reads companies, which was left for a later round.
6. **Quiz answers.** The answer key of a quiz still reaches the browser.
7. **Seat limits** apply to cohorts, not to courses.
8. **Public calendar.** The public site lists courses and dates from static files, not from the
   database. Showing the live groups to visitors needs a decision about which source is the truth.
9. **Partner role.** It behaves as a learner. What it is for has not been defined.
10. **Claims to confirm before they appear as fact:** training licence, instalments, diplomas, an own
    training room, a WhatsApp assistant.
11. **Edge Function `admin-users`** was read and not changed.

## Rounds not done

Rounds 16 to 19 and 21 to 23 of the plan were not carried out. Enrol and unenrol for company leads and hiding the
controls a role cannot use were done in round 24. The rest is kept as the next list: a printable summary on
forms; a per-form source on enquiries; reworded promises on the services and FAQ pages; the site
recognising a signed-in person.
