/* Live content. The catalogue, the contact details and Bassera's own content (about, team, clients, quotes, course
   dates) are kept in the database and managed from the Bassera Workforce program. This file runs before site.js:

   1. at once, it puts the copy saved from the last visit over the bundled files (config.js, catalogue.js, content.js),
      so the page is drawn with the latest known content and without waiting for the network;
   2. then it asks the database for the current content. When that differs from what the page was drawn with, it saves
      it and redraws the page once.

   The bundled files stay as the fallback: with the database unreachable the site shows them, as before. */
(function () {
  "use strict";
  var BACKEND = (window.BASERA_CONFIG || {}).backend || {}, SB_URL = BACKEND.url, SB_KEY = BACKEND.key;
  var STORE = "basera_live_v1", RELOADED = "basera_live_reloaded";

  var lines = function (s) { return String(s || "").split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean); };
  var both = function (o) { o = o || {}; var en = String(o.en || "").trim(), ar = String(o.ar || "").trim(); return { en: en, ar: ar || en }; };
  /* What the database sends is checked again here, because the page also draws from the copy saved in the browser:
     a link must be an https address, and a code, a level or a date must have the form the pages write into markup. */
  var web = function (u) { u = String(u || "").trim(); return /^https:\/\/[^\s"'<>]+$/i.test(u) ? u : ""; };
  var FIELD_CODE = /^[A-Z]{2,4}$/, COURSE_CODE = /^[A-Z]{2,4}-[0-9]{2,3}$/, LEVEL = /^[FPAE]$/, DAY = /^\d{4}-\d{2}-\d{2}$/;
  var dated = function (x) { return x && DAY.test(String(x.start || "")) && (!x.end || DAY.test(String(x.end))); };
  var duration = function (d) {
    var m = /^(\d{1,2})(?:-(\d{1,2}))?$/.exec(String(d || ""));
    return m ? [Number(m[1]), Number(m[2] || m[1])] : String(d || "arr");
  };

  /* Database rows in the shapes site.js reads. */
  function shape(d) {
    var s = d.settings || {}, val = function (k) { return String((s[k] || {}).en || "").trim(); };
    var out = {};
    if (Array.isArray(d.fields) && d.fields.length && Array.isArray(d.courses) && d.courses.length) {
      out.fields = d.fields.filter(function (f) { return f && FIELD_CODE.test(String(f.code || "")); }).map(function (f) {
        return { code: f.code, en: [f.name_en, f.about_en || ""], ar: [f.name_ar || f.name_en, f.about_ar || f.about_en || ""] };
      });
      var known = {};
      out.fields.forEach(function (f) { known[f.code] = 1; });
      out.courses = d.courses.filter(function (c) { return c && known[c.field_code] && COURSE_CODE.test(String(c.code || "")) && LEVEL.test(String(c.level || "")); }).map(function (c) {
        var o = { code: c.code, f: c.field_code, lv: c.level, d: duration(c.duration), p: Number(c.price_sar) || 0, ih: [Number(c.inhouse_min_sar) || 0, Number(c.inhouse_max_sar) || 0] };
        if (c.exam_prep) o.cert = true;
        o.en = { t: c.title_en, who: c.who_en || "", can: lines(c.can_en), covers: lines(c.covers_en) };
        o.ar = { t: c.title_ar || c.title_en, who: c.who_ar || c.who_en || "", can: lines(c.can_ar).length ? lines(c.can_ar) : lines(c.can_en), covers: lines(c.covers_ar).length ? lines(c.covers_ar) : lines(c.covers_en) };
        return o;
      });
      if (!out.fields.length || !out.courses.length) { delete out.fields; delete out.courses; }   // nothing usable: the bundled catalogue stays
    }
    if (d.settings) {
      var phone = val("contact_phone");
      out.config = {
        contactEmail: val("contact_email"), contactPhone: phone, contactPhoneHref: phone.replace(/[^\d+]/g, ""),
        whatsapp: val("whatsapp").replace(/\D/g, ""), address: both(s.address), crNumber: val("cr_number"), vatNumber: val("vat_number"),
        social: { linkedin: web(val("linkedin")), x: web(val("x")), youtube: web(val("youtube")), instagram: web(val("instagram")) }
      };
      var person = function (p) { var o = { name: both(p.name), role: both(p.role), bio: both(p.bio) }; var photo = web(p.photo) || (/^img\/[\w.\/-]+$/.test(String(p.photo || "")) ? p.photo : ""); if (photo) o.photo = photo; return o; };
      var team = d.team || [];
      out.content = {
        about: {
          vision: val("vision") ? both(s.vision) : null,
          mission: val("mission") ? both(s.mission) : null,
          values: (d.values || []).map(both),
          timeline: (d.timeline || []).map(function (x) { return { year: String(x.year || ""), text: both(x.text) }; })
        },
        team: {
          management: team.filter(function (p) { return p.grp === "management"; }).map(person),
          trainers: team.filter(function (p) { return p.grp === "trainers"; }).map(person)
        },
        clients: (d.clients || []).map(function (c) { return { industry: both(c.industry), names: lines(c.names) }; }).filter(function (c) { return c.names.length; }),
        testimonials: (d.testimonials || []).map(function (q) { return { quote: both(q.quote), name: both(q.name), company: both(q.company) }; }),
        sessions: (d.sessions || []).filter(function (x) { return dated(x) && COURSE_CODE.test(String(x.course || "")); }).map(function (x) { return { id: x.id, course: x.course, start: x.start, end: x.end || x.start, format: x.format, lang: x.lang, place: both(x.place) }; }),
        events: (d.events || []).filter(dated).map(function (x) { return { id: x.id, title: both(x.title), about: both(x.about), start: x.start, end: x.end || x.start, from: x.from || "", to: x.to || "", place: both(x.place) }; })
      };
    }
    return out;
  }

  /* Puts shaped content over the bundled objects. Things the database does not hold (home photographs, the edition)
     stay as bundled. */
  function apply(x) {
    var CAT = window.BASERA_CATALOGUE, CFG = window.BASERA_CONFIG, CON = window.BASERA_CONTENT;
    if (CAT && x.courses) { CAT.fields = x.fields; CAT.courses = x.courses; }
    if (CFG && x.config) Object.keys(x.config).forEach(function (k) { CFG[k] = x.config[k]; });
    if (CON && x.content) Object.keys(x.content).forEach(function (k) { CON[k] = x.content[k]; });
  }

  /* What the page is drawn with, as text, to tell whether fresh content changes anything. */
  function drawn() {
    var CAT = window.BASERA_CATALOGUE || {}, CFG = window.BASERA_CONFIG || {}, CON = window.BASERA_CONTENT || {};
    var pick = function (o, keys) { var r = {}; keys.forEach(function (k) { r[k] = o[k]; }); return r; };
    return JSON.stringify([CAT.fields, (CAT.courses || []).map(function (c) { return [c.code, c.f, c.lv, c.d, c.p, c.ih, !!c.cert, c.en, c.ar]; }),
      pick(CFG, ["contactEmail", "contactPhone", "whatsapp", "address", "crNumber", "vatNumber", "social"]),
      pick(CON, ["about", "team", "clients", "testimonials", "sessions", "events"])]);
  }

  var saved = null;
  try { saved = JSON.parse(localStorage.getItem(STORE) || "null"); } catch (e) {}
  if (saved && saved.data) { try { apply(shape(saved.data)); } catch (e) {} }
  var before = drawn();

  if (!window.fetch) return;
  var ctl = window.AbortController ? new AbortController() : null;
  var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 8000);
  fetch(SB_URL + "/rest/v1/rpc/site_public_content", {
    method: "POST",
    headers: { "apikey": SB_KEY, "Authorization": "Bearer " + SB_KEY, "Content-Type": "application/json" },
    body: "{}",
    signal: ctl ? ctl.signal : undefined
  }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
    clearTimeout(timer);
    if (!d || typeof d !== "object") return;
    try { localStorage.setItem(STORE, JSON.stringify({ at: Date.now(), data: d })); } catch (e) { return; }   // without storage a redraw would loop
    apply(shape(d));
    if (drawn() === before) { try { sessionStorage.removeItem(RELOADED); } catch (e) {} return; }
    // the content changed: draw the page again, once, unless someone is already typing in a form
    var typing = document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
    var last = 0;
    try { last = Number(sessionStorage.getItem(RELOADED) || 0); } catch (e) {}
    if (typing || Date.now() - last < 15000) return;
    try { sessionStorage.setItem(RELOADED, String(Date.now())); } catch (e) { return; }
    location.reload();
  }).catch(function () { clearTimeout(timer); });
})();
