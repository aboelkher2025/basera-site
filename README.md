# Bassera (بصيرة)

Corporate training, OD consulting and a learning platform for companies in Saudi Arabia.
Bilingual (English / Arabic, RTL), no build step, static front end on GitHub Pages,
Supabase behind it.

Live: https://aboelkher2025.github.io/basera-site/

## Layout

```
public/                 everything that is deployed (GitHub Pages serves this folder)
  index.html            home: opening photograph with the headline, the ten fields as photo cards, ways to train, value proposition, numbers, certifications, testimonials
  categories.html       the ten fields as tiles
  courses.html          catalogue: 59 courses by field or by name (?field=HR, ?level=F, ?cert=1, ?q=, ?view=name, ?city=riyadh, ?when=30|90|999)
  field.html           one page per field (?f=HR): certificates, course finder, ways to attend, questions
  body.html            one page per awarding body (?b=pmi): its exams and the courses that prepare for them
  city.html            one page per training location (?c=riyadh): dates there and the course finder
  course.html           one course (?code=HR-05): tabs for overview, outline, certification, schedule and fees
  find.html             course finder: field, level, topic
  register.html         registration: course, the person registering, participants (?course=, ?date=)
  proposal.html         in-house proposal request (?course=)
  services.html         all services: in-house, open courses, shared cohorts, diagnosis, platform, consulting, trainers
  about.html  methodology.html  team.html  clients.html  testimonials.html  careers.html
  faq.html  calendar.html  downloads.html  sitemap.html  contact.html  verify.html
  privacy.html  terms.html   legal pages, bilingual
  learn.html            learner portal
  admin.html            control panel (staff)
  workforce.html        AI workforce demo (staff, not indexed): AI employees answer enquiries, draft proposals and
                        invoices, meet weekly; quotes come from js/catalogue.js, everything else is sample data
  downloads/            the Course Profile PDF the catalogue was built from
  css/tokens.css        palette, type family and radius set of the portal and the control panel
  brand/                logos (one dark and one light per palette), symbol, share image
  css/site.css          public site: its own palette (:root), the four alternative palettes, and all motion
  css/portal.css        learner portal
  css/admin.css         control panel  (+ admin-nav.css for the role-aware top nav)
  js/config.js          contact details, portal URL and the address and public key of the database - named once,
                        here; every other script reads them from it
  js/session.js         the signed-in session shared by the portal and the control panel: stored session, token
                        refresh, request timeout, sign-in and sign-out calls, text escaping
  js/catalogue.js       the course catalogue, English and Arabic - edit here; every public page reads it
  js/content.js         what only Bassera can supply: team, clients, testimonials, vision/mission/values, timeline, course dates.
                        A section shows once its list has entries; open any page with ?preview=1 to see all of them with marked samples
  js/live.js            live content: puts what the database holds (catalogue, contact details, about, team, clients,
                        quotes, course dates; managed from the Bassera Workforce program) over the three files above.
                        They remain the fallback when the database cannot be reached. See site_public_content() in
                        supabase/migrations/20261220193000_site_content_in_database.sql.
  js/i18n.js            Arabic text for the public site (English lives in the markup and in site.js)
  js/site.js            public site: shared header/menus/search/footer, language, catalogue pages, enquiry form, certificate check
  js/portal.js          learner portal: auth, catalogue, lessons, quizzes, certificates, account
  js/admin/core.js      panel: session, REST, routing, role gating, tables, forms
  js/admin/views.js     panel: dashboard, accounts, companies, courses, lessons, enrolments, progress, certificates, leads
  js/admin/delivery.js  panel: cohorts (sessions, roster, attendance), modules, announcements, learning paths
  js/admin/access.js    panel: Users & access (super admin only)
  js/admin/reports.js   panel: ten reports with CSV export
  js/admin/db.js        panel: generic browser over every table the API exposes
  js/workforce.js       AI workforce demo: roles, sample clients, scripted replies, approvals, meetings (+ css/workforce.css)
supabase/               the backend, synced to the project by Supabase's GitHub integration
  config.toml
  migrations/           full history, one file per applied version, byte-identical to what ran
  functions/admin-users account create / delete / password, service role held server-side
tests/check.mjs         static checks over every page, the catalogue, the Arabic text and the sitemap
tests/unit.mjs          logic tests that run the shipped functions (search, forms, quiz results, exports, paging)
tests/panel-harness.html  the panel on a mock backend, for QA without credentials
docs/gap-analysis.md    the 25-cycle gap analysis: what was found, what was changed, what is still open
docs/qa-report.md       an earlier QA pass
docs/lms-research.md    what an LMS is made of, the gap analysis, and the roadmap this build follows
.github/workflows/      deploys public/ to GitHub Pages on push and on manual dispatch
```

## Design

**Palette.** The default palette is *Dawn*: indigo for structure, azure for links and actions, a
cool near-white ground, sun orange for the one primary action on a screen, rose as the second
colour of the glow. It lives as CSS variables in `css/site.css` (`:root`) for the public site and
in `css/tokens.css` for the portal and the control panel. The variable names are older than the
palette (`--navy`, `--petrol`, `--saffron` and so on): read the comment beside each.

**Alternatives.** `css/site.css` ends with four more palettes that reuse the same variable names:
`oasis` (green), `orchid` (violet), `ember` (slate and orange) and `classic` (the burgundy and
ivory of the original brand kit).

| Address | What it does |
| --- | --- |
| `?theme=oasis` (or `orchid`, `ember`, `classic`, `dawn`) | Shows that palette and remembers it in this browser |
| `?palette=1` | Shows a small palette picker at the bottom corner, for comparing them on any page |
| `?palette=0` | Hides the picker again |

A visitor who has never used those addresses gets Dawn. To make another palette the default for
everyone, change `let THEME = "dawn"` in `js/site.js`, and copy that palette's values into
`css/tokens.css` so the portal and the panel follow. Each palette has its own logo files in
`brand/` (`logo-horizontal-<name>.svg`, and `-light` for dark bands).

**Page structure.** The header is one line: logo, four menus, search, language, learner sign-in
and an outlined Contact button. On the home page it sits clear over the opening photograph until
the page is scrolled or a panel opens (`paintHead` in `js/site.js`, class `over`). The home page
opens with one full-screen photograph, the headline at the bottom, three facts and one button.
Sections are rounded sheets that slide over each other (`.strip`, with `--lap` as the overlap);
the brochure band and the footer do the same on every page. The ten fields are photo cards in a
grid; each card's picture is
`img/fields/<field code>.webp`, 640 by 800. A course page opens with a facts strip (duration,
level, language, format, city, next date, price). The brochure band above the footer takes a name
and an email, records the request in the leads list and starts the PDF download; it is left off
the pages that are already a form and the legal pages (`NO_BROCHURE`). The help button offers a
few ready-made questions (`HELP_Q`), answered with the words of the FAQ page.

**Photographs.** Stock photographs from Unsplash under its free licence, listed with their
sources in `img/home/CREDITS.md` and `img/fields/CREDITS.md`. They are stand-ins for Bassera's own.

**Motion.** Timing and easing are variables too (`--t-fast`, `--t`, `--t-slow`, `--ease`,
`--ease-out`). What moves: the opening photograph, which drifts slowly; the glow behind banners and footer; sections that rise
in as they are scrolled to; figures that count up; the carousel dot that fills until the next
slide; the header that tightens on scroll with a reading line; menus, drawer, tabs, the FAQ
accordion and form messages; and a fade between pages where the browser supports it. Rules that
keep it cheap and polite:

- keyframes only move or fade (transform, opacity), so the page is never laid out again mid-animation;
- a glow that drifts for ever is paused while its band is off screen;
- with "reduce motion" switched on in the operating system, none of it runs;
- in a forced-colours (high contrast) mode, gradient figures and buttons fall back to system colours.

**Guards.** `tests/unit.mjs` fails if any palette (or the portal tokens) drops a text pairing below
WCAG AA contrast, or if a keyframe animates anything but transform and opacity. `tests/check.mjs`
fails if an inline script no longer matches the hash in its page's Content-Security-Policy
(`404.html` is the one page with an inline script).

## How the code is organised

Three surfaces, each with its own scripts and styles, and one rule for what they share.

| Surface | Pages | Scripts, in load order | Styles |
| --- | --- | --- | --- |
| Public site | every page except the two below | `config` `catalogue` `content` `live` `i18n` `site` | `site.css` |
| Learner portal | `learn.html` | `frame-guard` `config` `session` `portal` | `tokens.css` `portal.css` |
| Control panel | `admin.html` | `frame-guard` `config` `session` `admin/core` then the views, `admin/start` last | `tokens.css` `admin.css` `admin-nav.css` |

- **Data files hold data, script files hold behaviour.** `config.js`, `catalogue.js`, `content.js` and `i18n.js` only
  set one `window.BASERA_*` object each. Nothing else may set a global.
- **One copy of anything two surfaces need.** The database address lives in `config.js`; the session lives in
  `session.js`. A helper that only one surface uses stays in that surface's file. The one deliberate exception is
  `detailsLine` (the line the program reads from an enquiry), which the public site and the portal each carry
  because they share no script; `tests/unit.mjs` runs both copies against the same cases.
- **Each script is one closed function** with its sections in the same order: variables and text, helpers, backend
  calls, views or pages, wiring. Nothing runs at load time above the wiring section except reading stored state.
- **Everything written into the page goes through `esc`**, and links typed by staff through `safeUrl` (portal) or
  the checks in `live.js` (public site). Content from the database is checked for its form in `live.js` before any
  page sees it.
- **No build step, on purpose.** Files are served as written, so splitting a script into many small files would cost
  a request each on the first visit. A surface is split only where a page can skip the part it does not need (the
  panel's views are the example).
- **Nothing unused is kept.** `tests/check.mjs` fails when a style class, a text entry or a helper is no longer
  named by any page or script.

## Run locally

Serve the repository root and open `/public/index.html`:

```
python3 -m http.server 8099
```

The panel harness is at `/tests/panel-harness.html?role=super_admin`, and the learner portal harness at
`/tests/portal-harness.html?as=learner`. `docs/roles-and-flows.md` records how each kind of person uses the
platform, what changed and what is still open.

## Tests

```
node tests/check.mjs && node tests/unit.mjs
```

Both need only Node, no packages. The deploy workflow runs them first and publishes nothing if
either fails. `tests/README.md` lists what each one covers.

## Deploy

**Front end.** Push to `main`. The workflow runs the tests, uploads `public/`, deploys (one
deploy at a time, with one retry) and then checks that the live home page shows the new cache
stamp. If a run fails, re-run it from the Actions tab or with
`gh workflow run "Deploy to GitHub Pages"`.

**Cache stamps.** GitHub Pages caches every file for ten minutes. Every `<link>` and `<script>`
tag in the pages carries `?v=<stamp>` so a page and its assets always change together. When you
change any CSS or JS, bump the stamp in the pages that use it (one value, currently
`20261228a`, used everywhere).

**Backend.** The project is connected to this repository through Supabase's GitHub integration,
which runs `supabase db push` and deploys `supabase/functions/` on each push to `main`.
`supabase/migrations/` must therefore contain every version the database has, named
`<version>_<name>.sql` exactly as `supabase_migrations.schema_migrations` records them. Never
edit or rename an applied file; add a new one. Applying SQL from the dashboard still works, but
add the same SQL as a migration file afterwards so the two stay in step. Secrets are never in
the repo.

## What the platform models

Following the structure every LMS shares (see `docs/lms-research.md`):

- **Learning path** → **Course** → **Module** → **Lesson** (text, video, PDF or quiz). Modules
  group lessons; the learner's course page shows the outline with progress per module.
- **Cohort** — a scheduled run of a course: dates, venue or meeting link, trainer, company,
  capacity, status, with **sessions** and **attendance** per session. A learner's enrolment
  can be seated in a cohort; the portal shows the next session and a join link.
- **Announcements** — to everyone, one company, or one cohort; shown on the learner dashboard.
- **Certificates** carry an optional `valid_until`, set from the course's
  `valid_for_months`, so recertification is a report away.

Staff add, edit and delete all of it from the panel; trainers run their own cohorts
(sessions, attendance, cohort announcements); company leads see their company's cohorts
and attendance. The Database page still gives staff raw access to every table.

## Account types

| Type | `profiles.role` | Can |
|---|---|---|
| Super admin | `super_admin` | Everything, including creating, promoting and deleting admins. |
| Admin | `admin` | Everything except managing admin accounts. |
| Trainer | `trainer` | Read their assigned courses, the learners on them, and those learners' progress. |
| Company lead | `client_admin` | See their own company's learners, enrolments, progress and certificates. |
| Learner | `learner` | Enrol, learn, earn certificates. |
| Partner | `partner` | External partner account. |

**Every new account starts as a learner**, whatever it sends at sign-up. To make the first
owner, run this once in the Supabase SQL editor, with the real address:

```sql
update public.profiles set role = 'super_admin' where email = '<address>';
```

After that, a super admin promotes others from Users & access. Every page in the panel declares
which types may open it; the top nav shows only those, and a forbidden address is rewritten
to the account's first page. The database enforces the same rules through row-level security
and a guard trigger: only a super admin can grant or remove admin roles, and the last super
admin can be neither demoted nor deleted.

## How the pieces talk

Every request from every page carries the signed-in user's own token (or the public anon
key), so row-level security decides what comes back. No page holds a service key. The one
thing the browser cannot do - create or delete an auth user - goes through the `admin-users`
Edge Function, which re-checks the caller's role on every call.

Progress, completion, quiz marks and certificate issue are decided by the database, not the
browser. The portal calls `submit_lesson(enrolment, lesson, answers)`; the function checks that
the enrolment belongs to the caller and the lesson to the course, marks a quiz against the
answer key (pass mark 70), and writes the `lesson_progress` row. The `recompute_progress`
trigger then updates the enrolment and issues the certificate. A learner cannot write
`lesson_progress` directly, and a self-enrolment always starts at zero in a published course.
Still true: the quiz answer key travels to the browser inside the lesson, so a quiz is a
learning check, not a proctored exam (see `docs/gap-analysis.md`).

Invitation and password-reset links land on `learn.html`, which reads the tokens from the
URL fragment and shows a set-password screen. For those emails to point at the right place,
set **Authentication → URL configuration → Site URL** in the Supabase dashboard to the portal
URL.

## Before going live

- Real contact details in `public/js/config.js`. The email address and phone number shown on
  every page are placeholders; the address, CR number, VAT number, WhatsApp and social links are
  empty and therefore not shown.
- Team, clients and testimonials in `public/js/content.js`. Until a list has entries its page says
  "being prepared" and is kept out of the menus, the sitemap and search engines. When you fill
  one, add its page back to `public/sitemap.xml` (the tests tell you).
- In the Supabase dashboard: set Authentication → URL configuration (Site URL and the redirect
  allow-list) to the portal address so password-reset links return to it, and switch on leaked
  password protection.
- The open items in `docs/gap-analysis.md`.
- Have `privacy.html` and `terms.html` reviewed by counsel; they are plain-language drafts.
- The "Completion by department" panel on the site is labelled as a sample report; replace it
  with a real one when there is data to show.
