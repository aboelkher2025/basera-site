# Tests

`panel-harness.html` runs the control panel on a mock backend with fixture data so every
view and every account type can be exercised without credentials. Serve the repository
root and open `/tests/panel-harness.html?role=super_admin` (roles: super_admin, admin,
trainer, client_admin, learner, partner). It is never deployed.

`portal-harness.html` does the same for the learner portal: `/tests/portal-harness.html?as=learner` (also
`new`, `client`, `partner`, `lead`, `trainer`, `admin`, `out`; add `&link=...` for an email-link sign-in). It mocks sign-in,
enrolments, quizzes, certificates, company codes, open live groups (`open_runs`, `join_run`,
`leave_run`), tracks (`enrol_track`) and the course room: seats (`claim_seats`), material, evaluation forms and
answers, and questions. `as=client` is a paid client whose seat is claimed on the first sign-in.
`window.__calls` lists the requests it saw.

In the panel harness a trainer and a company lead read and write only what the database rules allow them
(an emulation of the access rules, not the rules themselves), so a control shown to a role that cannot use
it shows up as a refusal. The cohort page of a trainer's own group shows its course room.

`check.mjs` is the static test suite: `node tests/check.mjs` from the repository root. It checks that
every script parses, every page has its basics (title, description, one h1, canonical, share image),
every local link and asset exists, every text key has Arabic, the catalogue is complete in both
languages, the sitemap lists every page and course, and that no secret or old brand spelling is in
the published files, and that every inline script matches the hash in its page's
Content-Security-Policy. The deploy workflow runs it first and does not publish when it fails.

## Logic tests

`node tests/unit.mjs` runs the catalogue search (including Arabic spelling variants), the
enquiry text builder, the link and text safety helpers of the portal, how the portal reads the
server's quiz result, link decoding in the portal and the panel, and the panel's CSV export,
error wording and table paging. It also fails if the portal ever again marks a quiz or writes a
progress row itself. Each function is read
out of the shipped source file, so the test exercises the code the site runs. Both test
files run before every deploy; a failure stops the deploy.

Design guards in the same file: every palette in `css/site.css`, and the portal tokens in
`css/tokens.css`, must keep their text pairings at WCAG AA contrast; count-up figures must land on
their value; and keyframes may only animate transform and opacity. The quick answers in the help
card must match the words of `faq.html`, and every field must have its card photograph.

## Regression on the live site

Run after a change that touches many pages. None of it needs an account, and none of it writes to
the database.

1. Every public page, in English and Arabic (`?lang=ar`), at 1280 and 375 pixels wide: no sideways
   scroll, no broken image, one `h1`, header and footer present, one cache stamp on every asset,
   the right language and direction on `<html>`, a canonical address that carries the language, and
   `noindex` only on pages that still say "being prepared". On the phone width, buttons and inputs
   at least 44 pixels high. (21 pages, 84 views.)
2. The three forms (contact, register, proposal) with `fetch` replaced by a stub: an empty submit
   shows an error under each required field and sends nothing; a filled form sends exactly one
   `POST /rest/v1/leads` and shows the success line. A script that fills every field, including the
   hidden one, sends nothing.
3. The certificate check with a code that does not exist: "No certificate found".
4. `learn.html` and `admin.html` open on their sign-in screens with no console error.
5. The panel harness for each account type: the menu shows only that type's pages and a forbidden
   address falls back to the first allowed page.
6. In the database: every table has row-level security, and `supabase/migrations/` has one file per
   applied version.

Signed-in flows on the real backend are not covered by any of this. They were checked with
database dry-runs that roll back, with the harness, and with a fake session over a stubbed network.

`check.mjs` also keeps the code tidy: it fails when a style class, a text entry or a helper is no longer named by any page or script, and when the database address or key is written anywhere but `js/config.js`.

## Every kind of person

`node tests/profiles.mjs` plays every kind of person who uses the site (it needs Playwright, so it is run by hand
and is not part of the deploy checks). A visitor opens every public page in both languages on a desktop and a
phone, searches, opens a course, sends the registration form empty, with a broken email and complete, checks a
certificate, and uses the site with its database switched off. Then the learner portal is opened as a learner, a
new account, a paid client, a company lead, a partner, a trainer, staff and signed out, and the control panel as
each of its six roles, following every menu entry. No request reaches the real database; what a form would have
sent is read from the request and compared with what the database accepts from a visitor.

`tests/access-check.sql` asks the database itself who can reach what. It has three blocks, each read only: the
rules as written (every table has row rules, a visitor can read and call only what is listed, a visitor can write
only the six fields of the enquiry form), what a visitor really gets, and what a signed-in account with no
enrolment really gets. Run each block in the SQL editor; a block that returns no rows passed. Add a table or a
function a visitor should reach to the lists at the top of block 1, or the check reports it.
