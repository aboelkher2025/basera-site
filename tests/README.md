# Tests

`panel-harness.html` runs the control panel on a mock backend with fixture data so every
view and every account type can be exercised without credentials. Serve the repository
root and open `/tests/panel-harness.html?role=super_admin` (roles: super_admin, admin,
trainer, client_admin, learner, partner). It is never deployed.

`check.mjs` is the static test suite: `node tests/check.mjs` from the repository root. It checks that
every script parses, every page has its basics (title, description, one h1, canonical, share image),
every local link and asset exists, every text key has Arabic, the catalogue is complete in both
languages, the sitemap lists every page and course, and that no secret or old brand spelling is in
the published files. The deploy workflow runs it first and does not publish when it fails.

## Logic tests

`node tests/unit.mjs` runs the catalogue search, the link and text safety helpers of the
portal, and the CSV export and error wording of the control panel. Each function is read
out of the shipped source file, so the test exercises the code the site runs. Both test
files run before every deploy; a failure stops the deploy.
