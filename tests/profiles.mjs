// Every kind of person who uses the website, doing what the site lets them do.
//   node tests/profiles.mjs            (needs Playwright; it is not part of the deploy checks)
// Nothing reaches the real database: every request to it is answered here, and what a form would have
// sent is read from the request. The signed-in kinds run on the harness pages (tests/README.md).
//   1. Visitor: every public page, English and Arabic, desktop and phone. Search, a course page, the
//      registration form with nothing filled in and with good input, a certificate check, and the site
//      with its database switched off.
//   2. Learner portal as: learner, new, client, lead, partner, trainer, admin, signed out.
//   3. Control panel as: super_admin, admin, trainer, client_admin, learner, partner. Every menu entry.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const { chromium } = createRequire(import.meta.url)("playwright");
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUB = path.join(ROOT, "public");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".ico": "image/x-icon", ".json": "application/json", ".woff2": "font/woff2", ".xml": "application/xml", ".webmanifest": "application/manifest+json", ".txt": "text/plain", ".pdf": "application/pdf" };
// The site is served the way it is published: at the root. The harness pages keep their own addresses.
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const file = path.join(/^\/(tests|public)\//.test(p) ? ROOT : PUB, p.endsWith("/") ? p + "index.html" : p);
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end("not found"); }
  res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});
await new Promise(r => server.listen(0, "127.0.0.1", r));
const BASE = "http://127.0.0.1:" + server.address().port;

const problems = [];
let checks = 0;
const check = (ok, what) => { checks++; if (!ok) problems.push(what); };

// The public content as the database would give it, built from the catalogue the site ships with.
const win = {};
vm.runInNewContext(fs.readFileSync(path.join(PUB, "js/catalogue.js"), "utf8"), { window: win });
const CAT = win.BASERA_CATALOGUE;
const CODE = CAT.courses[0].code;
const CERT = { holder_name: "Noura Saleh", course_title_en: "Strategic HR", course_title_ar: "الموارد البشرية الاستراتيجية", issued_on: "2026-06-01", valid_until: null, status: "valid", is_valid: true };

async function visitorPage(browser, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: opts.width || 1280, height: 900 } });
  const page = await ctx.newPage();
  const seen = { errors: [], leads: [], verify: [], missing: [] };
  page.on("pageerror", e => seen.errors.push(String(e.message).slice(0, 160)));
  page.on("response", r => { if (r.url().startsWith(BASE) && r.status() >= 400) seen.missing.push(r.url().replace(BASE, "")); });
  await page.route(/supabase\.co/, route => {
    const req = route.request(), p = new URL(req.url()).pathname;
    if (opts.databaseOff) return route.abort();
    if (p.endsWith("/rest/v1/leads")) { seen.leads.push(JSON.parse(req.postData() || "{}")); return route.fulfill({ status: 201, body: "" }); }
    if (p.endsWith("/rpc/verify_certificate")) { const code = JSON.parse(req.postData() || "{}").p_code; seen.verify.push(code); return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(code === "BSR-2026-00001" ? [CERT] : []) }); }
    if (p.endsWith("/rpc/site_public_content")) return route.fulfill({ status: 200, contentType: "application/json", body: "null" });
    return route.fulfill({ status: 200, contentType: "application/json", body: "[]" });
  });
  // fonts and anything else outside the site is not part of what is tested
  await page.route(u => !u.href.startsWith(BASE) && !/supabase\.co/.test(u.href), route => route.abort());
  return { ctx, page, seen };
}

const browser = await chromium.launch();

// ---------- 1. Visitor ----------
const PAGES = fs.readdirSync(PUB).filter(f => f.endsWith(".html") && !["admin.html", "learn.html"].includes(f));
for (const width of [1280, 375]) for (const lang of ["en", "ar"]) {
  const { ctx, page, seen } = await visitorPage(browser, { width });
  for (const f of PAGES) {
    seen.errors.length = 0; seen.missing.length = 0;
    const q = [f === "course.html" ? "code=" + CODE : "", lang === "ar" ? "lang=ar" : ""].filter(Boolean).join("&");
    await page.goto(`${BASE}/${f}${q ? "?" + q : ""}`, { waitUntil: "load" }).catch(e => seen.errors.push("did not load: " + e.message.split("\n")[0]));
    await page.waitForTimeout(150);
    const r = await page.evaluate(lang => {
      const de = document.documentElement, out = [];
      if (de.scrollWidth > de.clientWidth + 1) out.push("the page scrolls sideways");
      if (document.querySelectorAll("h1").length !== 1) out.push("not exactly one main heading");
      if (!location.pathname.endsWith("404.html")) {
        if (de.lang !== lang) out.push("language is " + de.lang);
        if (de.dir !== (lang === "ar" ? "rtl" : "ltr")) out.push("direction is " + de.dir);
      }
      return out;
    }, lang);
    const where = `visitor, ${f} ${lang} ${width}px`;
    check(!seen.errors.length, `${where}: ${seen.errors.join(" | ")}`);
    check(!seen.missing.length, `${where}: missing files ${seen.missing.join(", ")}`);
    check(!r.length, `${where}: ${r.join("; ")}`);
  }
  await ctx.close();
}

for (const lang of ["en", "ar"]) {
  const L = u => u + (lang === "ar" ? (u.includes("?") ? "&" : "?") + "lang=ar" : "");
  // search the catalogue
  {
    const { ctx, page } = await visitorPage(browser);
    await page.goto(BASE + "/" + L("courses.html"), { waitUntil: "load" });
    const all = await page.$$eval("#courseList a.crow", a => a.length);
    check(all === CAT.courses.length, `visitor ${lang}: the catalogue lists ${all} courses, the site has ${CAT.courses.length}`);
    await page.fill("#fQuery", lang === "ar" ? "اكسل" : "excel"); await page.waitForTimeout(150);
    const hits = await page.$$eval("#courseList a.crow", a => a.length);
    check(hits > 0 && hits < all, `visitor ${lang}: searching for Excel gives ${hits} of ${all}`);
    await page.fill("#fQuery", "zzzzqqq"); await page.waitForTimeout(150);
    check((await page.$$eval("#courseList a.crow", a => a.length)) === 0, `visitor ${lang}: nonsense still finds courses`);
    await ctx.close();
  }
  // a course that does not exist
  {
    const { ctx, page, seen } = await visitorPage(browser);
    await page.goto(BASE + "/" + L("course.html?code=ZZ-99"), { waitUntil: "load" });
    check((await page.$("h1")) !== null && !seen.errors.length, `visitor ${lang}: an unknown course code breaks the page ${seen.errors.join("|")}`);
    await ctx.close();
  }
  // the registration form: nothing filled in, then good input
  {
    const { ctx, page, seen } = await visitorPage(browser);
    await page.goto(BASE + "/" + L("register.html?course=" + CODE), { waitUntil: "load" });
    await page.click("#regForm button[type=submit]");
    const errs = await page.$$eval("#regForm .field-err", e => e.length);
    check(errs >= 3 && seen.leads.length === 0, `visitor ${lang}: an empty registration shows ${errs} field errors and sent ${seen.leads.length} enquiries`);
    await page.fill("#regForm [name=first]", "Huda"); await page.fill("#regForm [name=last]", "Saleh");
    await page.fill("#regForm [name=email]", "not-an-email"); await page.fill("#regForm [name=phone]", "0501234567");
    await page.check("#regForm [name=terms]").catch(() => {});
    await page.click("#regForm button[type=submit]"); await page.waitForTimeout(200);
    check(seen.leads.length === 0, `visitor ${lang}: a registration with a broken email was sent`);
    await page.fill("#regForm [name=email]", "huda@example.com");
    await page.click("#regForm button[type=submit]"); await page.waitForTimeout(600);
    check(seen.leads.length === 1, `visitor ${lang}: a complete registration sent ${seen.leads.length} enquiries`);
    const sent = seen.leads[0] || {};
    check(sent.email === "huda@example.com" && /Huda/.test(sent.name || "") && Object.keys(sent).every(k => ["name", "company", "email", "interest", "message", "source"].includes(k)),
      `visitor ${lang}: the enquiry carries fields the database does not take from a visitor: ${Object.keys(sent).join(",")}`);
    check(!seen.errors.length, `visitor ${lang}: registration page errors ${seen.errors.join("|")}`);
    await ctx.close();
  }
  // checking a certificate
  {
    const { ctx, page, seen } = await visitorPage(browser);
    await page.goto(BASE + "/" + L("verify.html?code=BSR-2026-00001"), { waitUntil: "load" }); await page.waitForTimeout(500);
    check(seen.verify.includes("BSR-2026-00001") && /Noura Saleh/.test(await page.textContent("main")), `visitor ${lang}: a real certificate code does not show its holder`);
    await page.goto(BASE + "/" + L("verify.html?code=BSR-0000-NOPE"), { waitUntil: "load" }); await page.waitForTimeout(500);
    check(!/Noura Saleh/.test(await page.textContent("main")) && !seen.errors.length, `visitor ${lang}: an unknown certificate code is not turned away cleanly`);
    await ctx.close();
  }
  // the database switched off: the site still shows its courses
  {
    const { ctx, page, seen } = await visitorPage(browser, { databaseOff: true });
    for (const f of ["index.html", "courses.html", "course.html?code=" + CODE, "calendar.html", "register.html", "contact.html"]) {
      seen.errors.length = 0;
      await page.goto(BASE + "/" + L(f), { waitUntil: "load" }); await page.waitForTimeout(250);
      check(!seen.errors.length && (await page.$("h1")) !== null, `visitor ${lang}, database off: ${f} ${seen.errors.join("|")}`);
    }
    await ctx.close();
  }
}

// ---------- 2 and 3. Signed-in kinds, on the harness pages ----------
async function harness(url, where, walk) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(String(e.message).slice(0, 160)));
  await page.route(u => !u.href.startsWith(BASE), route => route.abort());
  await page.goto(BASE + url, { waitUntil: "load" }).catch(e => errors.push("did not load: " + e.message.split("\n")[0]));
  await page.waitForTimeout(700);
  const text = (await page.textContent("body").catch(() => "")) || "";
  check(text.replace(/\s+/g, " ").length > 200, `${where}: the page is empty`);
  if (walk) await walk(page, errors);
  check(!errors.length, `${where}: ${[...new Set(errors)].join(" | ")}`);
  await ctx.close();
}
for (const who of ["learner", "new", "client", "lead", "partner", "trainer", "admin", "out"]) {
  for (const lang of ["en", "ar"]) await harness(`/tests/portal-harness.html?as=${who}${lang === "ar" ? "&lang=ar" : ""}`, `portal as ${who} (${lang})`, async (page, errors) => {
    // every place the portal's own menu leads to
    const links = await page.$$eval("a[href^='#']", as => [...new Set(as.map(a => a.getAttribute("href")))].filter(h => h.length > 1).slice(0, 14));
    for (const h of links) {
      await page.evaluate(x => { location.hash = x; }, h); await page.waitForTimeout(250);
      const shown = ((await page.textContent("body").catch(() => "")) || "").replace(/\s+/g, " ").length;
      if (shown < 200) errors.push(`${h} shows nothing`);
    }
  });
}
for (const role of ["super_admin", "admin", "trainer", "client_admin", "learner", "partner"]) {
  await harness(`/tests/panel-harness.html?role=${role}`, `panel as ${role}`, async (page, errors) => {
    const menu = await page.$$eval("a[href^='#/']", as => [...new Set(as.map(a => a.getAttribute("href")))]);
    if (["super_admin", "admin", "trainer", "client_admin"].includes(role) && !menu.length) errors.push("no menu entries");
    for (const h of menu) {
      await page.evaluate(x => { location.hash = x; }, h); await page.waitForTimeout(300);
      const body = ((await page.textContent("body").catch(() => "")) || "");
      if (/No view registered/.test(body)) errors.push(`${h} has no view`);
    }
  });
}

await browser.close();
server.close();
if (problems.length) { console.log(problems.join("\n")); console.log(`\n${problems.length} problems in ${checks} checks`); process.exit(1); }
console.log(`profiles: ${checks} checks passed`);
