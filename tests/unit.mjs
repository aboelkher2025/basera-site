// Logic tests. Each function is taken from the shipped source file, so the test runs the code
// the site runs. No dependencies: node tests/unit.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const PUB = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public");
const src = f => fs.readFileSync(path.join(PUB, "js", f), "utf8");
let failed = 0, passed = 0;
const eq = (name, got, want) => {
  if (JSON.stringify(got) === JSON.stringify(want)) passed++;
  else { failed++; console.log("FAIL " + name + "\n  got   " + JSON.stringify(got) + "\n  want  " + JSON.stringify(want)); }
};
// The text between two markers of a source file.
const cut = (text, from, to) => {
  const a = text.indexOf(from), b = text.indexOf(to, a + from.length);
  if (a < 0 || b < 0) throw new Error("marker not found: " + (a < 0 ? from : to));
  return text.slice(a, b);
};

// ---- catalogue search (site.js) ----
const win = {};
vm.runInNewContext(src("catalogue.js"), { window: win });
vm.runInNewContext(src("config.js"), { window: win });
const CAT = win.BASERA_CATALOGUE, site = src("site.js");
const S = vm.runInNewContext(
  "const field = code => CAT.fields.find(f => f.code === code); const fieldOf = c => field(c.code.slice(0, 2));\n" +
  cut(site, "  const fold = ", "  // One catalogue row.") + "\n" +
  cut(site, "  const clip = ", "\n") + "\n({ fold, findCourses, clip })", { CAT });
const codes = q => S.findCourses(q).map(c => c.code);
eq("empty query returns the whole catalogue", codes("").length, CAT.courses.length);
eq("a course code finds that course", codes("HR-05"), ["HR-05"]);
eq("a code typed without the dash", codes("hr05"), ["HR-05"]);
eq("search ignores case", codes("LABOUR law"), codes("labour LAW"));
eq("every word must match", codes("labour zzzz"), []);
eq("nonsense finds nothing", codes("qqqqxyz"), []);
eq("Excel typed in Arabic finds the Excel courses", codes("\u0625\u0643\u0633\u0644"), codes("excel"));
eq("Scrum typed in Arabic finds the Scrum courses", codes("\u0633\u0643\u0631\u0645"), codes("scrum"));
eq("an Arabic product name still needs every other word", codes("\u0627\u0643\u0633\u0644 zzzz"), []);
const arTitle = CAT.courses.find(c => c.code === "HR-05").ar.t;
eq("an Arabic title finds its course", codes(arTitle).includes("HR-05"), true);
eq("Arabic letter forms are interchangeable", S.fold("\u0625\u062f\u0627\u0631\u0629 \u0627\u0644\u0623\u062f\u0627\u0621"), S.fold("\u0627\u062f\u0627\u0631\u0647 \u0627\u0644\u0627\u062f\u0627\u0621"));
eq("Arabic vowel marks are ignored", S.fold("\u0645\u064f\u062f\u0650\u064a\u0631"), S.fold("\u0645\u062f\u064a\u0631"));
eq("Arabic digits read as digits", S.fold("\u0662\u0660\u0662\u0666"), "2026");
eq("accents are ignored", S.fold("R\u00e9sum\u00e9"), "resume");
for (const c of CAT.courses) {
  if (!codes(c.en.t).includes(c.code)) eq("English title finds " + c.code, false, true);
  if (!codes(c.ar.t).includes(c.code)) eq("Arabic title finds " + c.code, false, true);
}
passed++;
eq("clip shortens", S.clip("abcdef", 3), "abc");
eq("clip tolerates nothing", S.clip(null, 3), "");

// ---- enquiry text (site.js) ----
{
  const L = vm.runInNewContext(cut(site, "  const CUT_NOTE = ", "  const sendLead = ") + "\n({ leadText, CUT_NOTE })", {});
  eq("empty lines are dropped", L.leadText(["a", "", null, "b"]), "a\nb");
  const long = L.leadText(["x".repeat(6000)]);
  eq("a long enquiry fits the database limit", long.length, 5000);
  eq("and says it was cut", long.endsWith(L.CUT_NOTE), true);
  eq("a short enquiry is untouched", L.leadText(["x".repeat(4999)]).length, 4999);
}

// ---- the line the Workforce program reads (site.js and portal.js write the same shape) ----
{
  const D = vm.runInNewContext(cut(site, "  const detailsLine = ", "  const sendLead = ") + "\n({ detailsLine })", {});
  eq("a registration with a date", D.detailsLine({ form:"register", course:"HR-05", date:"0b9f6c1e-1111-4222-8333-444455556666", start:"2027-02-07", month:"", seats:1, kind:"individual" }),
    "Details: form=register; course=HR-05; date=0b9f6c1e-1111-4222-8333-444455556666; start=2027-02-07; seats=1; kind=individual");
  eq("empty values are left out", D.detailsLine({ form:"contact", course:null, seats:"" }), "Details: form=contact");
  eq("nothing to say, no line", D.detailsLine(null), "");
  eq("typed text cannot break the line", D.detailsLine({ form:"proposal", course:"HR-05; kind=individual\nDetails: x" }), "Details: form=proposal; course=HR-05kind:individualDetails:x".replace("kind:", "kind"));
  eq("the line follows the reference", /\["Reference: " \+ ref\] : \[\]\)\.concat\(detailsLine\(o\.details\)\)/.test(site), true);
  eq("a second send is ignored while one is on its way", /e\.preventDefault\(\);\s*if \(btn\.disabled\) return;/.test(site), true);
  eq("the number of participants is a text box with a number pad, so Arabic digits can be typed", /name="count" data-int="1-500" inputmode="numeric"/.test(fs.readFileSync(path.join(PUB, "proposal.html"), "utf8")) && !/type="number"/.test(fs.readFileSync(path.join(PUB, "proposal.html"), "utf8")), true);
  eq("a long typed topic is cut in the confirmation", /String\(d\.topic \|\| ""\)\.length > 80/.test(site), true);
  const portal = src("portal.js");
  const P = vm.runInNewContext(cut(portal, "  function detailsLine(d){", "  function requestWhat(") + "\n({ detailsLine })", {});
  eq("the portal writes the same line", P.detailsLine({ form:"portal", course:"HR-05", date:"k9", start:"2027-02-07", seats:1, kind:"individual" }), "Details: form=portal; course=HR-05; date=k9; start=2027-02-07; seats=1; kind=individual");
  eq("the session id reaches the form", /return \{ id: x\.id, course: x\.course/.test(src("live.js")), true);
  eq("events from the program reach the calendar", /events: \(d\.events \|\| \[\]\)\.filter\(dated\)\.map/.test(src("live.js")) && /data\("events"\)/.test(src("site.js")), true);
  eq("the page never invents events", /events:\s*\[\s*\]/.test(src("content.js")), true);
}

// ---- the shared session (session.js) ----
// The whole file runs as shipped, on a stand-in for the browser's storage. `stored` is what an earlier visit left.
const loadSession = (stored, fetch) => {
  const store = stored ? { basera_session: JSON.stringify(stored) } : {};
  const ctx = {
    window: { BASERA_CONFIG: win.BASERA_CONFIG },
    localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
    atob: t => Buffer.from(t, "base64").toString("binary"),
    fetch, AbortController, setTimeout, clearTimeout, TypeError, Error, JSON, Object, String,
  };
  vm.runInNewContext(src("session.js"), ctx);
  return Object.assign(ctx.window.BASERA_SESSION, { store });
};
{
  const none = loadSession(null);
  eq("nobody signed in", [none.signedIn(), none.userId(), none.get()], [false, "", null]);
  eq("requests without a session carry the public key", none.headers().Authorization, "Bearer " + win.BASERA_CONFIG.backend.key);
  const S1 = loadSession({ access_token: "tok", refresh_token: "r" });
  eq("a stored session signs the requests", [S1.signedIn(), S1.headers().Authorization], [true, "Bearer tok"]);
  S1.adopt('{"access_token":"other"}');
  eq("another tab's sign-in is taken without writing it back", [S1.get().access_token, JSON.parse(S1.store.basera_session).access_token], ["other", "tok"]);
  S1.adopt("not json");
  eq("a broken stored value signs out", S1.signedIn(), false);
  S1.save({ access_token: "new" });
  eq("saving writes the session", JSON.parse(S1.store.basera_session).access_token, "new");
  let asked = [];
  const S2 = loadSession({ access_token: "tok" }, async (url, o) => { asked.push([url, o.method]); return { ok: true, json: async () => ({}) }; });
  S2.signOut();
  eq("signing out tells the server and clears the browser", [asked.length, /\/auth\/v1\/logout\?scope=local$/.test(asked[0][0]), S2.signedIn(), "basera_session" in S2.store], [1, true, false, false]);
  const S3 = loadSession(null, async () => { throw new Error("down"); });
  const off = await S3.fetchT("https://x").catch(e => e);
  eq("a lost connection is marked so the page can say so", [off.offline, off instanceof TypeError || off.name === "TypeError"], [true, true]);
  const S4 = loadSession(null, async () => ({ ok: false, status: 400, json: async () => ({ error_description: "Invalid login credentials", error_code: "invalid_credentials" }) }));
  const bad = await S4.auth("token?grant_type=password", {}).catch(e => e);
  eq("a refused sign-in carries the server's words, status and code", [bad.message, bad.status, bad.code], ["Invalid login credentials", 400, "invalid_credentials"]);
  const S5 = loadSession({ access_token: "old", refresh_token: "r" }, async () => ({ ok: false, status: 400, json: async () => ({}) }));
  eq("a refresh that is refused signs out", [await S5.refresh(), S5.signedIn()], [false, false]);
  for (const f of ["site.js", "live.js", "portal.js", "admin/core.js"])
    eq(f + " takes the database address from config.js", /supabase\.co|eyJhbGci/.test(src(f)), false);
}

// ---- learner portal (portal.js) ----
const portal = src("portal.js");
const P = vm.runInNewContext("var esc = S.esc, dec = S.dec;\n" + cut(portal, "  function safeUrl(u){", "  function L(row, field)") + cut(portal, "  function initials(name){", "  function el(id)") +
  cut(portal, "  function validEmail(s){", "\n") + "\n" +
  cut(portal, "  function quizVerdict(res, fallbackPass){", "\n  }\n") + "\n  }\n({ esc, safeUrl, initials, validEmail, quizVerdict, dec })", { S: loadSession(null) });
eq("https link is kept", P.safeUrl(" https://meet.example.com/x "), "https://meet.example.com/x");
eq("script link is dropped", P.safeUrl("javascript:alert(1)"), "");
eq("data link is dropped", P.safeUrl("data:text/html,<script>"), "");
eq("relative link is dropped", P.safeUrl("//evil.example"), "");
eq("empty link", P.safeUrl(null), "");
eq("markup is escaped", P.esc('<img src=x onerror="a">'), "&lt;img src=x onerror=&quot;a&quot;&gt;");
eq("initials of two names", P.initials("ahmed  ali"), "AA");
eq("initials of nothing", P.initials(""), "?");
eq("email accepted", P.validEmail("a@b.co"), true);
eq("email without a dot refused", P.validEmail("a@b"), false);
eq("email with a space refused", P.validEmail("a b@c.com"), false);

// ---- control panel (admin/core.js) ----
// The portal asks for its own rows by id. Without that, an account that may read other people's
// rows (company lead, trainer, staff) was shown someone else's profile and courses as its own.
{
  const b64 = o => Buffer.from(JSON.stringify(o)).toString("base64").replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
  const run = session => vm.runInNewContext(
    "var uid = S.userId;\n" + cut(portal, "  function own(column){", "\n") + "\n({ uid, own })", { S: loadSession(session), encodeURIComponent });
  const linkSession = { access_token: "h." + b64({ sub: "11111111-2222-3333-4444-555555555555", role: "authenticated" }) + ".s" };
  eq("the portal reads its id from a link session with no user object", run(linkSession).uid(), "11111111-2222-3333-4444-555555555555");
  eq("the portal id falls back to the stored user", run({ access_token: "broken", user: { id: "u-9" } }).uid(), "u-9");
  eq("a session without an id gives an empty id, not an error", run({ access_token: "broken" }).uid(), "");
  eq("own-row filter", run(linkSession).own("user_id"), "&user_id=eq.11111111-2222-3333-4444-555555555555");
  for (const [what, re] of [["profile", /rest\("profiles\?select=[^"]*" \+ own\("id"\)/], ["enrolments", /rest\("enrollments\?select=[^"]*" \+ own\("user_id"\)/], ["certificates", /rest\("certificates\?select=[^"]*" \+ own\("user_id"\)/]])
    eq("the portal asks only for its own " + what, re.test(portal), true);
  eq("the portal never takes the id from session.user alone", /user_id: session\.user\.id/.test(portal), false);
}

// Email links. An expired link must say so; only invitation and reset links ask for a password.
{
  const b64 = o => Buffer.from(JSON.stringify(o)).toString("base64").replace(/=+$/, "");
  const run = (hash, signed) => {
    const store = {}, st = { hash, replaced: "", saved: null };
    const ctx = {
      location: { get hash(){ return st.hash; }, pathname: "/learn.html", search: "" },
      history: { replaceState(a, b, u){ st.replaced = u; } },
      sessionStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
      decodeURIComponent,
    };
    const code = "var cache = {}; var session = " + (signed ? '{"access_token":"t"}' : "null") + ";\n" +
      "function signedIn(){ return !!session; } function saveSession(s){ session = s; }\n" +
      "function dec(s){ try { return decodeURIComponent(s); } catch(e){ return s; } }\n" +
      cut(portal, "  function note(key){", "\n") + "\n" +
      cut(portal, "  function captureAuthRedirect(){", "\n  // Where to go after signing in") + "\n" +
      cut(portal, "  function wanted(){", "\n  }\n") + "\n  }\n" +
      "({ go: captureAuthRedirect, wanted, session: () => session })";
    const api = vm.runInNewContext(code, ctx);
    return { did: api.go(), to: st.replaced, note: store.basera_note || "", link: store.basera_link || "", session: api.session(), api, store };
  };
  const tok = "access_token=aa.bb.cc&refresh_token=r&expires_in=3600&token_type=bearer&type=";
  eq("an invitation link asks for a password", [run("#" + tok + "invite").to, run("#" + tok + "invite").link], ["/learn.html#/setpassword", "invite"]);
  eq("a reset link asks for a password", run("#" + tok + "recovery").to, "/learn.html#/setpassword");
  eq("a confirmation link goes straight in", [run("#" + tok + "signup").to, run("#" + tok + "signup").note], ["/learn.html#/dashboard", "note_confirmed"]);
  eq("a link session is stored", run("#" + tok + "invite").session.access_token, "aa.bb.cc");
  const dead = run("#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired");
  eq("an expired link opens the reset screen with a reason", [dead.did, dead.to, dead.note, dead.session], [true, "/learn.html#/reset", "note_link", null]);
  eq("an expired link does not sign anyone out", run("#error=access_denied&error_code=otp_expired", true).to, "/learn.html#/dashboard");
  eq("an ordinary address is left alone", run("#/course/hr-101").did, false);
  const w = run("#/x"); w.store.basera_next = "#/course/hr-101";
  eq("after sign-in the asked-for page opens, once", [w.api.wanted(), w.api.wanted()], ["#/course/hr-101", "#/dashboard"]);
  w.store.basera_next = "#/signin"; eq("only content pages are remembered", w.api.wanted(), "#/dashboard");
  w.store.basera_next = "javascript:alert(1)"; eq("a remembered address is never a script", w.api.wanted(), "#/dashboard");
}

// The order lessons are read in, the catalogue search and the state of a certificate.
{
  const api = vm.runInNewContext(
    cut(portal, "  function ordered(lessons, modules){", "\n  function facts(c){") + "\n" +
    cut(portal, "  function fold(s){", "\n\n  async function viewCatalogue(){") + "\n" +
    cut(portal, "  function certState(c, today){", "\n  function verifyUrl(code){") + "\n" +
    cut(portal, "  function isVideoFile(u){", "\n") + "\n" +
    cut(portal, "  function sessionEnd(s){", "\n  }\n") + "\n  }\n" +
    "({ ordered, fold, matches, certState, isVideoFile, sessionEnd })");
  const ls = [{ id: "a", module_id: "m2" }, { id: "b", module_id: null }, { id: "c", module_id: "m1" }, { id: "d", module_id: "m2" }, { id: "e", module_id: "gone" }];
  const ms = [{ id: "m2", sort_order: 2 }, { id: "m1", sort_order: 1 }];
  eq("lessons are read module by module, loose ones last", api.ordered(ls, ms).map(l => l.id).join(""), "cadbe");
  eq("without modules the lesson order is kept", api.ordered(ls, []).map(l => l.id).join(""), "abcde");
  const c = { title_en: "Leading a team", title_ar: "قيادة الفريق", summary_en: "", summary_ar: "إدارة الأداء", keywords: "coaching feedback", domain: "lead" };
  eq("search finds a keyword", api.matches(c, "Coaching"), true);
  eq("search needs every word", [api.matches(c, "team coaching"), api.matches(c, "team budget")], [true, false]);
  eq("Arabic search ignores hamza and vowel marks", [api.matches(c, "ادارة"), api.matches(c, "قِيادة"), api.matches(c, "اداره الاداء")], [true, true, true]);
  eq("an empty search shows everything", api.matches(c, "   "), true);
  eq("certificate states", [api.certState({ is_valid: true }, "2026-12-17"), api.certState({ is_valid: true, valid_until: "2026-12-17" }, "2026-12-17"),
    api.certState({ is_valid: true, valid_until: "2026-12-16" }, "2026-12-17"), api.certState({ is_valid: false, valid_until: "2030-01-01" }, "2026-12-17")], ["valid", "valid", "expired", "revoked"]);
  eq("only a film file plays in the page", [api.isVideoFile("https://x.example/a.mp4"), api.isVideoFile("https://x.example/a.MP4?t=1"), api.isVideoFile("https://youtu.be/abc"), api.isVideoFile("")], [true, true, false, false]);
  eq("a session with no end time ends when it starts", api.sessionEnd({ starts_at: "2026-12-17T10:00:00Z" }), Date.parse("2026-12-17T10:00:00Z"));
  eq("opening a course no longer enrols by itself", /if \(!e\) \{\s*\/\/ not enrolled — enrol/.test(portal), false);
  eq("the portal has no blocking alert boxes left", /\balert\(/.test(portal), false);
}

const core = src("admin/core.js");
const A = {};
vm.runInNewContext(cut(core, "  var RULES = {", "  A.rest = ") + cut(core, "  A.csv = function", "  A.download = "), { A });
const csv = rows => A.csv([{ k:"a", label:"A" }, { k:"b", label:"B" }, { k:"_act", label:"x" }], rows);
eq("csv header and row", csv([{ a:"x", b:1 }]), "A,B\r\nx,1");
eq("csv quotes commas and quotes", csv([{ a:'he said "hi", twice', b:"" }]), 'A,B\r\n"he said ""hi"", twice",');
eq("csv neutralises formulas", csv([{ a:"=1+1", b:"@cmd" }]), "A,B\r\n'=1+1,'@cmd");
eq("csv keeps negative numbers", csv([{ a:-5, b:"-5" }]), "A,B\r\n-5,'-5");
eq("csv tolerates nothing", csv([{ a:null }]), "A,B\r\n,");
eq("a broken link rule is explained", A.explain({ code:"23514", message:'violates check constraint "lessons_media_url_http"' }), "The media link must start with http:// or https://.");
eq("an unknown rule still reads plainly", A.explain({ code:"23514", message:'violates check constraint "something_else"' }), "That value is not allowed here.");
eq("a duplicate is explained", A.explain({ code:"23505" }), "That already exists. Each of these must be unique.");
eq("other errors are left alone", A.explain({ message:"x" }), "");

// dates are local (Saudi) time, certificates expire on their date
{
  const D = {};
  vm.runInNewContext(cut(core, "  function pad2", "  A.clip = "), { A: D, Date });
  const t = new Date();
  const key = t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0");
  eq("this month's key is the local month", D.month(t.toISOString()), key);
  eq("a late-evening UTC time keeps the local month", D.month(new Date(2026, 11, 31, 23, 30).toISOString()), "2026-12");
  eq("twelve month keys end with this month", [D.monthsBack(12).length, D.monthsBack(12).pop()], [12, key]);
  eq("a revoked certificate is not valid", D.certOk({ is_valid:false, valid_until:null }), false);
  eq("a certificate with no expiry is valid", D.certOk({ is_valid:true, valid_until:null }), true);
  eq("an expired certificate is not valid", D.certOk({ is_valid:true, valid_until:"2020-01-01" }), false);
  eq("a certificate expiring today is still valid", D.certOk({ is_valid:true, valid_until:D.today() }), true);
}

// paging: a table larger than one API page is read completely
{
  const B = { D:{} }; let calls = [];
  const table = Array.from({ length: 2300 }, (_, i) => ({ i }));
  B.rest = async p => { calls.push(p); const off = Number(/offset=(\d+)/.exec(p)[1]), lim = Number(/limit=(\d+)/.exec(p)[1]); return table.slice(off, off + lim); };
  vm.runInNewContext(cut(core, "  var PAGE_ROWS = ", "  A.loadAll = "), { A: B });
  const got = await B.all("things?select=*&order=i");
  eq("a 2,300-row table is read whole", got.length, 2300);
  eq("in three requests", calls.length, 3);
  eq("nothing is repeated or skipped", got.every((r, i) => r.i === i), true);
  eq("no cut-off is reported", B.D.cut || [], []);
  calls = []; B.rest = async p => { calls.push(p); return Array.from({ length: 1000 }, () => ({})); };
  await B.all("endless?select=*");
  eq("an endless table stops at the ceiling", calls.length, 25);
  eq("and says so", B.D.cut, ["endless"]);
}

// ---- links with broken escapes ----
eq("a good escape is decoded", P.dec("HR%2D05"), "HR-05");
eq("a broken escape is kept as typed, not thrown", P.dec("%E0%A4%A"), "%E0%A4%A");
eq("the portal router no longer decodes unguarded", /map\(decodeURIComponent\)/.test(portal), false);
eq("the admin router no longer decodes unguarded", /A\.params\[decodeURIComponent/.test(core), false);

// ---- quiz results come from the server ----
eq("a pass is painted from the server's reply", P.quizVerdict({ score: 100, passed: true, pass_mark: 70, correct: [1, 0] }, 70),
  { score: 100, passed: true, need: 70, key: [1, 0] });
eq("a fail keeps the server's pass mark", P.quizVerdict({ score: 50, passed: false, pass_mark: 80, correct: [1, 0] }, 70).need, 80);
eq("a reply without a verdict is never a pass", P.quizVerdict({ score: 100 }, 70).passed, false);
eq("an empty reply is a fail at zero", P.quizVerdict(null, 70), { score: 0, passed: false, need: 70, key: [] });
eq("a score outside 0-100 is clamped", P.quizVerdict({ score: 250, passed: true }, 70).score, 100);
eq("a lesson with no questions counts as done", P.quizVerdict({ done: true }, 70).passed, true);
eq("the portal no longer writes progress rows itself", /rest\("lesson_progress",/.test(portal), false);
eq("the portal no longer marks a quiz itself", /q\.answer/.test(portal), false);

// ---- motion (site.js) ----
{
  const countTo = vm.runInNewContext(cut(site, "  function countTo(to, p){", "\n") + "\ncountTo", {});
  eq("count-up starts at zero", countTo(59, 0), 0);
  eq("count-up ends on the figure", countTo(59, 1), 59);
  eq("count-up never overshoots", [0.2, 0.5, 0.9, 1.4].every(p => countTo(59, p) <= 59 && countTo(59, p) >= 0), true);
  eq("count-up only climbs", [0.1, 0.3, 0.6, 0.8, 1].map(p => countTo(240, p)).every((v, i, a) => !i || v >= a[i - 1]), true);
  eq("reveal and count-up stand down under reduced motion", /function reveal\(\)\{[\s\S]{0,80}if \(CALM\.matches/.test(site.replace("countUps();", "")) && /function countUps\(\)\{\s*if \(CALM\.matches/.test(site), true);
}

// ---- colour: every palette keeps its text readable (WCAG AA, 4.5:1; 7:1 for body text) ----
{
  const css = fs.readFileSync(new URL("../public/css/site.css", import.meta.url), "utf8");
  const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const vars = block => Object.fromEntries([...block.matchAll(/--([a-z0-9-]+):\s*(#[0-9A-Fa-f]{6})\b/g)].map(m => [m[1], m[2]]));
  const base = vars(css.slice(css.indexOf(":root{"), css.indexOf("}", css.indexOf(":root{"))));
  const themes = { dawn: base };
  for (const m of css.matchAll(/html\[data-theme="([a-z]+)"\]\{([^}]*)\}/g)) themes[m[1]] = Object.assign({}, base, vars(m[2]));
  const PAIRS = [["ink", "ground", 7], ["ink", "paper", 7], ["ink-2", "ground", 4.5], ["ink-3", "ground", 4.5], ["ink-3", "paper", 4.5],
    ["navy", "ground", 4.5], ["navy", "sand", 4.5], ["navy", "tint", 4.5], ["link", "ground", 4.5], ["link", "paper", 4.5], ["cyan-2", "ground", 4.5],
    ["#FFFFFF", "action", 4.5], ["#FFFFFF", "action-2", 4.5], ["#FFFFFF", "navy", 4.5], ["#FFFFFF", "navy-2", 4.5], ["#FFFFFF", "cyan", 4.5], ["#FFFFFF", "cyan-3", 4.5],
    ["#FFFFFF", "hero", 7], ["on-dark", "deep", 7], ["on-dark", "hero", 7], ["sand", "hero", 4.5], ["accent-ink", "accent", 4.5], ["accent-ink", "accent-2", 4.5], ["accent-ink", "pill", 4.5], ["glow", "hero", 4.5]];
  for (const [name, t] of Object.entries(themes)) {
    const weak = PAIRS.map(([a, b, min]) => { const A = a[0] === "#" ? a : t[a], B = t[b]; if (!A || !B) return a + "/" + b + " missing"; const r = ratio(A, B); return r < min ? a + " on " + b + " " + r.toFixed(2) + " < " + min : null; }).filter(Boolean);
    eq("palette " + name + " is readable", weak, []);
  }
  // motion stays cheap: keyframes may only move or fade (the carousel dot is the one exception)
  const costly = [...css.matchAll(/@keyframes\s+([a-z-]+)\s*\{((?:[^{}]*\{[^{}]*\})*)\s*\}/g)].flatMap(k =>
    [...k[2].matchAll(/([a-z-]+)\s*:/g)].map(p => p[1]).filter(p => p !== "transform" && p !== "opacity").map(p => k[1] + " animates " + p)).filter(x => x !== "dot-fill animates background-size");
  eq("keyframes only move or fade", costly, []);
  // the portal and the control panel share css/tokens.css
  const tok = vars(fs.readFileSync(new URL("../public/css/tokens.css", import.meta.url), "utf8"));
  const TP = [["ink", "ground", 7], ["ink", "paper", 7], ["ink-2", "ground", 4.5], ["ink-2", "mint", 4.5], ["ink-3", "ground", 4.5], ["ink-3", "paper", 4.5],
    ["petrol", "mint", 4.5], ["petrol", "ground", 4.5], ["petrol-2", "mint", 4.5], ["teal", "ground", 4.5], ["teal", "paper", 4.5], ["saffron", "paper", 4.5],
    ["#FFFFFF", "saffron", 4.5], ["#FFFFFF", "saffron-2", 4.5], ["#FFFFFF", "petrol", 7], ["#FFFFFF", "petrol-3", 7], ["on-dark", "petrol", 4.5], ["on-dark", "petrol-3", 4.5],
    ["ok", "paper", 4.5], ["bad", "paper", 4.5], ["warn", "paper", 4.5]];
  eq("portal and panel tokens are readable", TP.map(([a, b, min]) => { const A = a[0] === "#" ? a : tok[a], B = tok[b]; if (!A || !B) return a + "/" + b + " missing"; const r = ratio(A, B); return r < min ? a + " on " + b + " " + r.toFixed(2) + " < " + min : null; }).filter(Boolean), []);
}

// ---- the quick answers in the help card say what the FAQ page says, and each field card has its photograph
{
  const site = src("site.js"), faq = fs.readFileSync(path.join(PUB, "faq.html"), "utf8");
  const picks = JSON.parse(cut(site, "const HELP_Q = ", ";").slice("const HELP_Q = ".length));
  const inSite = k => { const m = site.match(new RegExp("\\b" + k + ':"((?:[^"\\\\]|\\\\.)*)"')); return m ? JSON.parse('"' + m[1] + '"') : null; };
  const inFaq = k => { const m = faq.match(new RegExp('data-i18n="' + k + '">([^<]*)<')); return m ? m[1] : null; };
  const keys = picks.flatMap(n => ["q" + n, "a" + n]);
  eq("quick answers are offered", picks.length >= 3, true);
  eq("quick answers match the FAQ page", keys.filter(k => !inFaq(k) || inSite(k) !== inFaq(k)), []);
  const codes = [...src("catalogue.js").matchAll(/code:\s*"([A-Z]{2})"/g)].map(m => m[1]);
  eq("ten fields are read from the catalogue", codes.length, 10);
  eq("every field has a card photograph", codes.filter(c => !fs.existsSync(path.join(PUB, "img", "fields", c.toLowerCase() + ".webp"))), []);
}

// ---- live groups: sign-up errors read in plain words, and the rules live in the database ----
{
  const R = vm.runInNewContext(
    "var t = function(k){ return k; };\n" + cut(portal, "  function runError(err){", "\n  }\n") + "\n  }\n" +
    cut(portal, "  function seatsText(r){", "\n  }\n") + "\n  }\n({ runError, seatsText })", {});
  eq("a full group is explained", R.runError(new Error("REST 400 This group is full")), "run_err_full");
  eq("a second group of one course is explained", R.runError(new Error("REST 400 You are already in another group for this course. Leave it first.")), "run_err_other");
  eq("another company's group is explained", R.runError(new Error("REST 400 This group is for another company")), "run_err_company");
  eq("a finished group is explained", R.runError(new Error("REST 400 This group has already finished")), "run_err_closed");
  eq("an offline error is explained", R.runError(Object.assign(new TypeError("x"), { offline: true })), "err_offline");
  eq("seats left of 1 reads singular", R.seatsText({ capacity: 5, seats_left: 1 }), "seats_one");
  eq("no capacity means open seats", R.seatsText({ capacity: null, seats_left: null }), "run_open_seats");
  const mig = fs.readdirSync(path.join(PUB, "..", "supabase", "migrations")).filter(f => /live_runs/.test(f));
  eq("the live-groups migration is saved in the repo", mig.length, 1);
  eq("the portal can only join through the database function", /rest\("cohorts[^"]*", \{ method: "(POST|PATCH)"/.test(portal), false);
}

// ---- enquiry reference ----
{
  const site = src("site.js");
  const M = vm.runInNewContext(cut(site, "  const makeRef = ", "\n") + "\n({ makeRef })", {});
  const a = M.makeRef(), b = M.makeRef();
  eq("an enquiry reference looks like BSR-yymmdd-XXXX", /^BSR-\d{6}-[A-Z0-9]{4}$/.test(a), true);
  eq("two references differ", a !== b, true);
  eq("the reference is written into the enquiry text", /message:leadText\(\(ref \? \["Reference: " \+ ref\]/.test(site), true);
}

// ---- training calendar ----
{
  const site = src("site.js");
  const C = vm.runInNewContext(cut(site, "  const CAL_DAY = ", "  // ---------- end of the calendar helpers") + "\n({ dayAdd, calCells, calOn, calIcs })", {});
  const cells = C.calCells(2027, 1);   // February 2027 starts on a Monday and has 28 days
  eq("the month grid is whole weeks", cells.length % 7, 0);
  eq("the grid starts on a Sunday before the 1st", cells[0].d, "2027-01-31");
  eq("the first Sunday cell is outside the month", cells[0].in, false);
  eq("the 1st is inside the month", cells[1].d + cells[1].in, "2027-02-01true");
  eq("February 2027 fits in four weeks plus the lead day", cells.length, 35);
  eq("the last cell is the first Saturday of March", cells[cells.length - 1].d, "2027-03-06");
  eq("a leap February has 29 days inside the month", C.calCells(2028, 1).filter(c => c.in).length, 29);
  eq("day arithmetic crosses a month end", C.dayAdd("2027-02-28", 1), "2027-03-01");
  eq("a multi-day event is on its middle day", C.calOn({ start:"2027-02-07", end:"2027-02-09" }, "2027-02-08"), true);
  eq("an event is not on the day after it ends", C.calOn({ start:"2027-02-07", end:"2027-02-08" }, "2027-02-09"), false);
  eq("a one-day event with no end is on its day", C.calOn({ start:"2027-02-07" }, "2027-02-07"), true);
  const ics = C.calIcs([{ id:"s-HR-05-2027-02-07", title:"Law, HR; \\ more", start:"2027-02-07", end:"2027-02-08", place:"Riyadh", url:"https://x/y" }], "20261220T100000Z");
  eq("the calendar file uses CRLF line ends", ics.split("\n").every(l => l === "" || l.endsWith("\r")), true);
  eq("the end day is exclusive in the file", /DTEND;VALUE=DATE:20270209\r\n/.test(ics), true);
  eq("the start day is written as a date", /DTSTART;VALUE=DATE:20270207\r\n/.test(ics), true);
  eq("commas, semicolons and backslashes are escaped", /SUMMARY:Law\\, HR\\; \\\\ more\r\n/.test(ics), true);
  eq("the file is a complete calendar", ics.startsWith("BEGIN:VCALENDAR\r\n") && ics.endsWith("END:VCALENDAR\r\n"), true);
  const long = C.calIcs([{ id:"a", title:"x".repeat(200), start:"2027-02-07" }], "20261220T100000Z");
  eq("long lines are folded to 75 characters or fewer", long.split("\r\n").every(l => l.length <= 75), true);
  eq("the page never invents dates", /sessions:\s*\[\s*\]/.test(src("content.js")), true);
}

// ---- the live catalogue (live.js over site.js): a course keeps the field the database gives it ----
{
  const live = src("live.js");
  const LV = vm.runInNewContext(cut(live, "  var lines = ", "  /* Puts shaped content") + "\n({ shape })", {});
  const d = { fields:[{ code:"HR", name_en:"HR" }, { code:"LEAD", name_en:"Leadership Academy" }, { code:"SS", name_en:"Soft skills" }],
    courses:[{ code:"LEAD-101", field_code:"LEAD", level:"P", duration:"h20", price_sar:100, title_en:"Leading change" },
             { code:"HR-99", field_code:"SS", level:"F", duration:"2", price_sar:100, title_en:"Listening" },
             { code:"XX-01", field_code:"XX", level:"F", duration:"1", price_sar:100, title_en:"No field" }] };
  const sh = LV.shape(d);
  eq("a live course carries its field code", sh.courses.map(c => c.f), ["LEAD", "SS"]);
  eq("a course whose field is unknown is left out", sh.courses.some(c => c.code === "XX-01"), false);
  eq("hours stay hours", sh.courses[0].d, "h20");
  // Content is checked again on the page, because it is also drawn from the copy kept in the browser.
  const odd = LV.shape({ fields:[{ code:"HR", name_en:"HR" }, { code:'"><b>', name_en:"x" }],
    courses:[{ code:"HR-01", field_code:"HR", level:"F", duration:"1", title_en:"ok" }, { code:'HR-1"onx', field_code:"HR", level:"F", duration:"1", title_en:"bad code" }, { code:"HR-02", field_code:"HR", level:"Z", duration:"1", title_en:"bad level" }],
    settings:{ linkedin:{ en:"https://www.linkedin.com/company/bassera" }, x:{ en:"javascript:alert(1)" }, youtube:{ en:"http://youtube.com/x" }, instagram:{ en:'https://x.example/"><script>' } },
    team:[{ grp:"management", name:{ en:"A" }, photo:"https://cdn.example/a.webp" }, { grp:"management", name:{ en:"B" }, photo:"javascript:alert(1)" }, { grp:"trainers", name:{ en:"C" }, photo:"img/team/c.webp" }],
    sessions:[{ id:1, course:"HR-01", start:"2027-01-10" }, { id:2, course:"HR-01", start:'2027-01-10"><i>' }, { id:3, course:"<x>", start:"2027-01-10" }],
    events:[{ id:1, title:{ en:"Open day" }, start:"2027-02-01" }, { id:2, title:{ en:"Bad" }, start:"soon" }] });
  eq("only well-formed codes and levels reach the page", [odd.fields.map(f => f.code), odd.courses.map(c => c.code)], [["HR"], ["HR-01"]]);
  eq("only https links are kept as social links", odd.config.social, { linkedin:"https://www.linkedin.com/company/bassera", x:"", youtube:"", instagram:"" });
  eq("a photograph is an https address or a picture of the site", [odd.content.team.management.map(p => p.photo || ""), odd.content.team.trainers[0].photo], [["https://cdn.example/a.webp", ""], "img/team/c.webp"]);
  eq("dates and events need a real day", [odd.content.sessions.map(x => x.id), odd.content.events.map(x => x.id)], [[1], [1]]);
  eq("a catalogue with nothing usable leaves the bundled one in place", "courses" in LV.shape({ fields:[{ code:"bad code" }], courses:[{ code:"HR-01", field_code:"HR", level:"F" }] }), false);
  const F = vm.runInNewContext(cut(site, "  const field = code => ", "  const fname = ") + "\n({ fcode, fieldOf, inField, course })", { CAT:{ fields:sh.fields, courses:sh.courses.concat([{ code:"PM-01" }]) } });
  eq("a course is in the field the database says, not the one its code suggests", F.inField("SS").map(c => c.code), ["HR-99"]);
  eq("a four-letter field finds its course", F.fieldOf(F.course("lead-101")).code, "LEAD");
  eq("a bundled course falls back to its code prefix", F.fcode({ code:"PM-01" }), "PM");
  const durOf = (d, lang) => vm.runInNewContext(cut(site, "  function dur(c){", "  function ncourses(") + "\ndur({ d })", { LANG:lang, d });
  eq("any number of hours reads as hours", durOf("h20", "en"), "20 hours");
  eq("35 hours in Arabic as before", durOf("h35", "ar"), "35 \u0633\u0627\u0639\u0629");
  eq("days still read as days", durOf([2, 3], "en"), "2\u20133 days");
}

// ---- digits typed on an Arabic keyboard ----
{
  const D = vm.runInNewContext(cut(site, "  const latinDigits = ", "\n") + "\nlatinDigits", {});
  eq("Arabic-Indic digits read as 0-9", D("\u0660\u0665\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667"), "0501234567");
  eq("Persian digits read as 0-9", D("+\u06f9\u06f6\u06f6 \u06f5\u06f0"), "+966 50");
  eq("Latin text is untouched", D("BSR-2026-00001"), "BSR-2026-00001");
  const tel = new RegExp("^[0-9+\\(\\) \\-]{7,20}$");
  eq("a number typed in Arabic digits passes the phone check once read", tel.test(D("\u0660\u0665\u0660 \u0661\u0662\u0663 \u0664\u0665\u0666\u0667")), true);
}

// ---- the calendar and the home band send the chosen date to the registration form ----
{
  const ev = vm.runInNewContext(cut(site, "  function calEvents(live){", "  // The portal groups are fetched") + "\ncalEvents(null)", {
    data:key => key === "events" ? [{ id:"x1", title:{ en:"Open day" }, start:"2099-03-01", from:"16:00", to:"19:00", place:{ en:"", ar:"" } }] : [{ course:"HR-05", start:"2099-02-07", end:"2099-02-08", format:"classroom", lang:"ar", place:{ en:"Riyadh" } }],
    course:code => code === "HR-05" ? { code:"HR-05", en:{ t:"Law" }, ar:{ t:"Law" } } : null,
    fcode:c => "HR", courseUrl:c => "course.html?code=" + c.code, isSample:() => false, today:"2026-12-21", calRiyadh:null });
  eq("a published date registers with its date", ev[0].href, "register.html?course=HR-05&date=2099-02-07");
  eq("an event sits beside the course dates, with its hours and no empty place", JSON.stringify([ev[1].id, ev[1].format, ev[1].time, ev[1].place]), JSON.stringify(["e-x1", "event", "16:00\u201319:00", null]));
}

console.log(failed ? failed + " failed, " + passed + " passed" : "unit tests: " + passed + " passed");
process.exit(failed ? 1 : 0);
