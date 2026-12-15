# Bassera: gap analysis in 25 cycles

14 to 15 December 2026. Each cycle took one area, listed its gaps, fixed what could be fixed
without the owner's input, checked the fix, deployed it, and confirmed the live site matched the
repository. This page records what was found, what changed, how it was checked, and what is still
open.

## Where things stand

- The live site is at cache stamp `20261216v` and matches the repository file for file.
- Two test files run before every deploy: the static suite over every page, and 56 logic tests. A
  failure publishes nothing.
- The database has 15 tables, all with row-level security, 57 access rules, 37 value rules and
  14 migrations, each with a matching file in `supabase/migrations/`.
- The last regression covered 84 page views (21 pages, English and Arabic, desktop and phone),
  the three forms, the certificate check, the portal and panel sign-in screens, and the panel for
  five account types. It found nothing to fix.

## What was not tested

No one signed in to the real portal or panel during this work, because passwords were not handled.
Signed-in behaviour was checked three other ways: database dry-runs inside a transaction that rolls
back, the panel harness on a mock backend, and the portal driven with a fake session over a stubbed
network. The first real sign-in after this work is therefore the first end-to-end test of the
signed-in screens. The "connection lost" screen of the signed-in portal (cycle 13) was checked by
reading the code only.

## Open items

These need a decision or information only the owner has. None was guessed.

| # | Item | Why it matters |
|---|---|---|
| 1 | **Contact details are placeholders.** `hello@basera.sa` and `+966 50 000 0000` are shown on every page. Address, CR number, VAT number, WhatsApp and social links are empty. | A visitor who calls or writes reaches no one, or a stranger. Edit `public/js/config.js`. |
| 2 | **Anyone can sign up and enrol themselves in any published course, free.** Courses carry prices, but nothing ties enrolment to payment or approval. | If courses are sold, enrolment must be granted by staff or a company lead, not taken. This is a business rule to decide. |
| 3 | **The quiz answer key reaches the browser** inside each lesson, and the result screen shows the right answers after any attempt. | Scores can no longer be forged (cycle 20), but a learner who looks can read the answers. Hiding the key means storing it apart from the lesson and changing the panel's lesson editor. |
| 4 | **Team, clients, testimonials and course dates are empty** in `public/js/content.js`. | Those pages say "being prepared" and are hidden from menus, the sitemap and search engines until filled. |
| 5 | **Supabase dashboard settings.** Site URL and redirect allow-list (so password-reset links return to the portal), and leaked-password protection. | Without the first, the reset link added in cycle 9 may land on the wrong address. |
| 6 | **The owner's own password.** Reset it from Supabase: Authentication, Users, Send password recovery. | Passwords were never set or entered during this work. |
| 7 | **Arabic tagline** "البصيرة قبل الأثر" is a translation of "Insight before impact" and has not been confirmed. | It is on the site now. |
| 8 | **Claims from the marketing brief were not added**: TVTC licence, Tabby instalments, WhatsApp assistant, diplomas, own training room. | Each needs confirmation before it is published as fact. |
| 9 | **Legal pages** are plain-language drafts. | Have counsel review `privacy.html` and `terms.html`. |
| 10 | **Naming.** The repository and address still say `basera-site`; browser storage keys keep the old spelling on purpose so nobody is signed out. | A custom domain would settle the address. |
| 11 | **Brand kit open items**: the trademark check against similarly named institutes, and sign-off on the lens mark. | Carried over from the brand kit itself. |

## The cycles

| # | Area | Gaps found | What changed | How it was checked |
|---|---|---|---|---|
| 1 | Structure and tests | No automated checks; broken basics could ship unnoticed. | `tests/check.mjs`, run before every deploy; fixed what it found. | Suite passes; deploy refuses on failure. |
| 2 | Database: indexes and privilege | Foreign keys without indexes; wider grants than needed; enquiries unbounded. | Indexes, narrower grants, length limits on enquiries. | Migration file equals the applied SQL. |
| 3 | Database: rule performance | Access rules re-evaluated the caller for every row. | Rules evaluate the caller once per query. | Rules read back from the database; migration file equals the applied SQL. |
| 4 | Front-end security | No content security policy; spreadsheet export could carry formulas from the public form; unchecked links. | A policy on every page; exports neutralise formulas; links checked; forms bounded and trapped against scripts. | Export tests in `tests/unit.mjs`; no console error in the final regression. |
| 5 | Accessibility | Keyboard focus invisible in places; faint placeholders; silent status messages. | Visible focus everywhere, readable placeholders, announced messages. | Checked in the browser at the time; not measured again in the final regression. |
| 6 | Performance | An unused stylesheet on 21 pages; the home banner photograph loaded late. | Stylesheet removed; banner preloaded. | Live pages load four font files; page weight 185 to 292 KB. |
| 7 | Search engines | No structured data; sitemap without dates; one description for every course. | Organisation, course and FAQ data; dated sitemap; a description per course; unknown course codes not indexed. | Structured data read back per page type. |
| 8 | Form experience | Browser-default error bubbles in the wrong language; no phone check. | Errors under each field in the page language; focus moves to the first problem. | Empty and invalid submits on each form. |
| 9 | Portal sign-in | No way to ask for a password reset; raw error text. | "Forgot your password?" screen; plain errors in both languages; the same answer whether or not the account exists. | Screen driven with valid, invalid and empty input. |
| 10 | Deploy pipeline | Two runs could cancel each other and leave the site stale (it happened three times in cycle 9). | Runs queue, retry once, and check that the live site shows the new stamp. | Every deploy since then confirmed the live stamp; cycle 23 needed a second run. |
| 11 | Database integrity and sign-up | No rules on ranges, date order or link schemes; the first account to sign up became super admin. | Value rules on the affected tables; every new account is a learner; the owner is promoted by one SQL line. | Bad values refused in a transaction that was rolled back. |
| 12 | Logic tests and search | No tests of behaviour; Arabic search missed spelling variants. | `tests/unit.mjs`; search folds Arabic letter variants, accents and codes. | Every course found by its English and Arabic title. |
| 13 | Resilience | A stalled connection left screens waiting forever. | Every request times out; portal and panel say the connection was lost and offer a retry. | Stalled-request stub on the public site; signed-in screen by code review. |
| 14 | Scale | The panel silently stopped at 1,000 rows per table. | Tables are read in pages, completely, and a cut-off is reported. | 2,300-row and endless-table tests. |
| 15 | Desktop layout | 11-pixel text on home tiles; small click targets. | Sizes raised. | 84-view sweep: no overflow, broken image or heading skip. |
| 16 | Phone layout | Tap targets of 29 to 40 pixels in the header, forms, footer and share bar. | 44 pixels minimum on phones. | Measured on ten pages at two widths. |
| 17 | Arabic | Page descriptions, share text and screen-reader labels stayed English; a shared Arabic link opened in English. | Translated; `?lang=ar` opens Arabic and stays in the address; language links for search engines. | Hidden-text audit of every page in Arabic. |
| 18 | Not-found page | A mistyped address dead-ended. | Guessed page names and typed course codes go to the right page; the page carries the brand. | Live: `/finder.html`, `/hr05`, a deep missing path. |
| 19 | Registration logic | The sender's note was lost; no limit on participants; a past month was accepted; long text cut silently. | Note kept; 20 participants, then a pointer to the in-house form; past months refused; a visible note when text is cut. | Form driven with a stubbed network. |
| 20 | Portal integrity | **A learner could write their own progress with any score for any lesson, which issued a real certificate.** Self-enrolment accepted forged status, organisation and cohort. | The database marks quizzes and records progress (`submit_lesson`); learners can only read their progress; self-enrolment always starts at zero in a published course. | 13 attack and normal cases in a rolled-back transaction; portal driven with a fake session and stubbed network. |
| 21 | Panel and portal routing | A link with a broken escape sequence showed an error screen. | Such a link opens the normal page. | Both pages locally; the panel harness for five account types. |
| 22 | Visitor privilege | Visitors without an account held read rights on ten tables that no rule let them read. | Rights removed, so a rule added by mistake later cannot expose those tables. | Enquiry, certificate check and catalogue still work as a visitor; the ten tables refuse. |
| 23 | Content and documentation | Three "being prepared" pages were in the sitemap and open to search engines; the README still said the first account becomes super admin. | Those pages are not indexed and left the sitemap until they have content; README corrected. | Live sweep; tests enforce the sitemap rule both ways. |
| 24 | Full regression | Nothing to fix. The fill-every-field test script was stopped by the forms' own trap, as intended. | Regression steps written into `tests/README.md`. | See "Where things stand". |
| 25 | This report | The findings lived only in commit messages. | This page. | Figures here were read from the repository and the database on 15 December 2026. |

## Changes to the live database

Five migrations were applied during this work: `gap_c2_indexes_least_privilege`,
`gap_c3_rls_initplan`, `gap_c11_integrity_rules`, `gap_c20_server_side_progress` and
`gap_c22_anon_least_privilege`. Each has a file in `supabase/migrations/` that is byte-identical to
what ran. No test row was left behind: every database test ran inside a transaction that was
rolled back, and the form tests used a stubbed network.
