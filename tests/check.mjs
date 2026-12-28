// Static checks for the site. No dependencies: `node tests/check.mjs` from the repository root.
// Exits 1 when a check fails. The deploy workflow runs it before publishing.
import fs from "node:fs";
import path from "node:path";

const PUB = "public";
const read = f => fs.readFileSync(f, "utf8");
const failures = [], notes = [];
const fail = (area, msg) => failures.push(area + ": " + msg);
const walk = d => fs.readdirSync(d, { withFileTypes:true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);

const pages = fs.readdirSync(PUB).filter(f => f.endsWith(".html")).sort();
const html = Object.fromEntries(pages.map(p => [p, read(path.join(PUB, p))]));
const PRIVATE = new Set(["learn.html", "admin.html", "404.html", "workforce.html"]);       // not indexed, own chrome

// ---- 1. scripts parse, and the data files load
const win = {};
const scripts = walk(path.join(PUB, "js")).filter(f => f.endsWith(".js"));
for (const f of scripts) { try { new Function(read(f)); } catch (e) { fail("syntax", f + " " + e.message); } }
for (const f of ["config", "catalogue", "content", "i18n"]) {
  try { new Function("window", read(path.join(PUB, "js", f + ".js")))(win); } catch (e) { fail("data", f + ".js does not load: " + e.message); }
}
const CAT = win.BASERA_CATALOGUE || { fields:[], courses:[] }, AR = win.BASERA_AR || {}, CFG = win.BASERA_CONFIG || {};
// Pages that show only "being prepared" until content.js has entries for them. They stay out of the sitemap until then.
const CONTENT = win.BASERA_CONTENT || {}, some = v => Array.isArray(v) && v.length > 0;
const WAITING = new Set([["team.html", some((CONTENT.team || {}).management) || some((CONTENT.team || {}).trainers)],
  ["clients.html", some(CONTENT.clients)], ["testimonials.html", some(CONTENT.testimonials)]].filter(x => !x[1]).map(x => x[0]));

// ---- 2. page basics
const stamps = new Set();
for (const [p, h] of Object.entries(html)) {
  if (!/<html lang="[a-z]{2}" dir="(ltr|rtl)"/.test(h)) fail("page", p + " has no lang/dir on <html>");
  if (!/<meta name="viewport"/.test(h)) fail("page", p + " has no viewport");
  if (!/<title[^>]*>[^<]{5,}<\/title>/.test(h)) fail("page", p + " has no title");
  if (!PRIVATE.has(p)) {
    const d = (h.match(/<meta name="description" content="([^"]*)"/) || [])[1] || "";
    if (d.length < 50 || d.length > 170) fail("seo", p + " description is " + d.length + " characters");
    if (!/<link rel="canonical" href="https:\/\//.test(h)) fail("seo", p + " has no canonical link");
    if (!/property="og:image"/.test(h)) fail("seo", p + " has no share image");
    if ((h.match(/<h1[\s>]/g) || []).length !== (p === "course.html" ? 0 : 1)) fail("page", p + " has " + (h.match(/<h1[\s>]/g) || []).length + " h1 elements");
    if (!/<main id="main"/.test(h)) fail("page", p + " has no <main id=\"main\">");
  }
  for (const m of h.matchAll(/\?v=([0-9a-z]+)/g)) stamps.add(m[1]);
  const ids = [...h.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
  if (dup.length) fail("page", p + " repeats id " + [...new Set(dup)].join(", "));
  for (const m of h.matchAll(/<img\b[^>]*>/g)) if (!/\salt=/.test(m[0])) fail("a11y", p + " image without alt: " + m[0].slice(0, 60));
  for (const m of h.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) if (!/rel="[^"]*noopener/.test(m[0])) fail("security", p + " target=_blank without rel=noopener");
  // local links and assets exist
  for (const m of h.matchAll(/\s(?:href|src)="([^"#?]+)(?:[?#][^"]*)?"/g)) {
    const u = m[1];
    if (/^(https?:|mailto:|tel:|data:|javascript:)/.test(u) || u.startsWith("//")) continue;
    if (!fs.existsSync(path.join(PUB, u))) fail("links", p + " points to missing " + u);
  }
}
if (stamps.size !== 1) fail("cache", "pages carry different cache stamps: " + [...stamps].join(", "));
if (!read("README.md").includes("`" + [...stamps][0] + "`")) fail("cache", "README does not record the current stamp");

// ---- 3. Arabic text exists for every key the pages use
const SCRIPTED = /^(lv_|fm_|lg_)/;
for (const [p, h] of Object.entries(html)) {
  if (PRIVATE.has(p)) continue;
  for (const m of h.matchAll(/data-i18n(?:-[a-z]+)?="([^"]+)"/g)) if (!(m[1] in AR) && !SCRIPTED.test(m[1])) fail("i18n", p + " key without Arabic: " + m[1]);
}
for (const [k, v] of Object.entries(AR)) if (typeof v !== "string" || !v.trim()) fail("i18n", "empty Arabic text for " + k);

// ---- 4. catalogue
const fieldCodes = new Set(CAT.fields.map(f => f.code)), seen = new Set();
if (CAT.courses.length < 1) fail("catalogue", "no courses");
for (const f of CAT.fields) if (!(f.en && f.en[0] && f.ar && f.ar[0])) fail("catalogue", "field " + f.code + " lacks a name in both languages");
for (const c of CAT.courses) {
  if (!/^[A-Z]{2}-\d{2}$/.test(c.code)) fail("catalogue", "bad course code " + c.code);
  if (seen.has(c.code)) fail("catalogue", "duplicate course " + c.code);
  seen.add(c.code);
  if (!fieldCodes.has(c.code.slice(0, 2))) fail("catalogue", c.code + " belongs to no field");
  if (!["F", "P", "A", "E"].includes(c.lv)) fail("catalogue", c.code + " has unknown level " + c.lv);
  if (!(Array.isArray(c.d) ? c.d[0] : c.d)) fail("catalogue", c.code + " has no duration");
  for (const l of ["en", "ar"]) {
    const t = c[l] || {};
    if (!t.t || !t.who || !(t.can || []).length || !(t.covers || []).length) fail("catalogue", c.code + " is incomplete in " + l);
  }
  if ((c.en.can || []).length !== (c.ar.can || []).length || (c.en.covers || []).length !== (c.ar.covers || []).length) fail("catalogue", c.code + " lists differ in length between languages");
}

// ---- 5. sitemap covers every public page and every course
const sm = fs.existsSync(path.join(PUB, "sitemap.xml")) ? read(path.join(PUB, "sitemap.xml")) : "";
for (const p of WAITING) if (sm.includes("/" + p + "<")) fail("seo", "sitemap.xml lists " + p + ", which has no content yet");
for (const p of pages) if (!PRIVATE.has(p) && !WAITING.has(p) && !sm.includes("/" + (p === "index.html" ? "<" : p + "<")) && !sm.includes("/" + p + "<")) { if (p !== "index.html" && p !== "course.html") fail("seo", "sitemap.xml lacks " + p); }
for (const c of CAT.courses) if (!sm.includes("course.html?code=" + c.code + "<")) fail("seo", "sitemap.xml lacks course " + c.code);

if ((sm.match(/<loc>/g) || []).length !== (sm.match(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/g) || []).length) fail("seo", "sitemap.xml has urls without a last-modified date");
if (!/"@type":"Course"/.test(read(path.join(PUB, "js", "site.js")))) fail("seo", "course pages no longer publish structured data");

for (const f of fs.readdirSync(PUB).filter(f => f.endsWith(".html") && !["404.html", "admin.html", "learn.html", "workforce.html"].includes(f))) {
  const k = "md_" + f.replace(".html", "");
  if (!AR[k]) fail("i18n", f + " has no Arabic description (" + k + ")");
  else if (AR[k].length < 40 || AR[k].length > 170) fail("i18n", k + " should be 40 to 170 characters, is " + AR[k].length);
}

// ---- 6. nothing secret, nothing from the old identity
const SECRET = /(service_role|sb_secret_|sk_live_|sk_test_|-----BEGIN [A-Z ]*PRIVATE KEY|password\s*[:=]\s*["'][^"']{4,})/i;
for (const f of walk(PUB).concat(walk("supabase"), ["README.md"])) {
  if (!/\.(js|html|css|json|md|sql|toml|xml|txt|webmanifest)$/.test(f)) continue;
  const t = read(f);
  const m = t.match(SECRET);
  if (m && !/password\s*[:=]\s*["'](password|new-password|current-password)["']/i.test(m[0])) fail("security", f + " looks like it holds a secret: " + m[0].slice(0, 30));
  if (f.startsWith(PUB) && /\bBasera\b/.test(t)) fail("brand", f + " still uses the old spelling Basera");
  if (f.startsWith(PUB) && /fonts\.googleapis\.com|fonts\.gstatic\.com/.test(t)) fail("brand", f + " loads fonts from Google instead of the site");
}

// ---- 7. weights
const big = walk(PUB).map(f => [f, fs.statSync(f).size]).filter(([f, s]) => s > 400 * 1024 && !f.includes("downloads"));
for (const [f, s] of big) fail("weight", f + " is " + Math.round(s / 1024) + " KB");

// ---- 7b. an inline script runs only if its hash is in the page's policy: the two must match
{
  const { createHash } = await import("node:crypto");
  for (const p of pages) {
    const allowed = new Set([...html[p].matchAll(/'sha256-([^']+)'/g)].map(m => m[1]));
    for (const m of html[p].matchAll(/<script>([\s\S]*?)<\/script>/g)) {
      const h = createHash("sha256").update(m[1], "utf8").digest("base64");
      if (!allowed.has(h)) fail("policy", p + " has an inline script whose hash is not in its Content-Security-Policy (expected 'sha256-" + h + "')");
    }
  }
}

// ---- 8. nothing unused is kept, and nothing is written twice
{
  const js = Object.fromEntries(scripts.map(f => [path.relative(path.join(PUB, "js"), f).replace(/\\/g, "/"), read(f)]));
  const everything = Object.values(js).join("\n") + "\n" + Object.values(html).join("\n");
  // Names built at run time ("f-" + format, "lv_" + level): any text ending in - or _ that is joined to a value.
  const built = new Set([...everything.matchAll(/(?<![\w-])([A-Za-z][\w-]*[-_])["'`]\s*\+|(?<![\w-])([A-Za-z][\w-]*[-_])\$\{/g)].map(m => m[1] || m[2]));
  const isBuilt = name => [...built].some(p => name.startsWith(p));
  const named = name => new RegExp("(?<![\\w-])" + name.replace(/[$]/g, "\\$") + "(?![\\w-])").test(everything);
  // a. every style class is named by a page or a script
  for (const f of fs.readdirSync(path.join(PUB, "css")).filter(f => f.endsWith(".css"))) {
    const selectors = read(path.join(PUB, "css", f)).replace(/\/\*[\s\S]*?\*\//g, "").replace(/\{[^{}]*\}/g, "{}");
    const unused = [...new Set([...selectors.matchAll(/\.(-?[A-Za-z_][\w-]*)/g)].map(m => m[1]))].filter(c => !named(c) && !isBuilt(c));
    if (unused.length) fail("unused", "css/" + f + " has classes no page or script names: " + unused.join(" "));
  }
  // b. every text entry is asked for
  const quoted = k => new RegExp("[\"'`]" + k + "[\"'`]").test(everything);
  const block = (text, from) => { const a = text.indexOf(from), b = text.indexOf("\n  };", a); return [text.slice(a + from.length - 1, b + 4), text.slice(0, a) + text.slice(b)]; };
  const lists = [];
  { const [obj] = block(js["site.js"], "  const EN = {"); lists.push(["site.js EN", Object.keys(new Function("return (" + obj + ")")())]); }
  lists.push(["i18n.js", Object.keys(AR)]);
  { const [obj] = block(js["portal.js"], "  var T = {"); const T = new Function("return (" + obj + ")")(); lists.push(["portal.js en", Object.keys(T.en)], ["portal.js ar", Object.keys(T.ar)]); }
  for (const [where, keys] of lists) {
    const unused = keys.filter(k => !quoted(k) && !isBuilt(k));
    if (unused.length) fail("unused", where + " has text no page or script asks for: " + unused.join(" "));
  }
  // c. the database address and its key are written once, in config.js
  for (const [f, text] of Object.entries(js)) if (f !== "config.js" && /supabase\.co|eyJhbGci/.test(text)) fail("twice", "js/" + f + " writes out the database address or key: read it from config.js");
  // d. no helper is declared and then never used
  for (const [f, text] of Object.entries(js)) {
    const names = new Set([...text.matchAll(/(?:^|\n)\s*(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(|(?:^|\n)\s*(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:function\b|\([^)]*\)\s*=>|[A-Za-z_$][\w$]*\s*=>)/g)].map(m => m[1] || m[2]));
    const unused = [...names].filter(n => (everything.match(new RegExp("(?<![\\w$])" + n.replace(/[$]/g, "\\$") + "(?![\\w$])", "g")) || []).length < 2);
    if (unused.length) fail("unused", "js/" + f + " declares and never uses: " + unused.join(" "));
  }
}

// ---- 9. things only the owner can supply: reported, never a failure
if (/TODO/.test(read(path.join(PUB, "js", "config.js")))) notes.push("config.js still has placeholder contact details (the email address and the phone number shown on every page)");
for (const p of WAITING) notes.push(p + " has no content yet (content.js): hidden from menus, search engines and the sitemap");
for (const k of ["whatsapp", "crNumber", "vatNumber"]) if (!CFG[k]) notes.push("config.js: " + k + " is empty");

console.log("pages " + pages.length + ", courses " + CAT.courses.length + ", Arabic keys " + Object.keys(AR).length + ", scripts " + scripts.length);
for (const n of notes) console.log("note: " + n);
if (failures.length) { console.log("FAILED " + failures.length); for (const f of failures.slice(0, 60)) console.log("  " + f); process.exit(1); }
console.log("all checks passed");
