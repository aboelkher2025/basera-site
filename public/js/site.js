/* Basera public site.
   One script for every public page: the shared chrome (utility bar, header with
   its menus and search, footer), language switching, and the page behaviours.
   Each page declares itself with <body data-page="…">. Course data comes from
   js/catalogue.js, Arabic text from js/i18n.js, contact details from js/config.js. */
(function(){
  "use strict";

  const CAT = window.BASERA_CATALOGUE, CFG = window.BASERA_CONFIG || {}, AR = window.BASERA_AR || {};
  const SB_URL = "https://brlhihishoilxyslwubj.supabase.co";
  const SB_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJybGhpaGlzaG9pbHh5c2x3dWJqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODkzMDYyNzEsImV4cCI6MjEwNDg4MjI3MX0.xOcmd_ANs4wN7S5Cy7tTl5-St-iX73q_Ro5wRydaH4I"; // public anon key; row-level security protects the data
  const PROFILE_PDF = "downloads/Bassera_Course_Profile.pdf";
  const PAGE = document.body.dataset.page || "";

  // ---------------------------------------------------------------
  // Language. English for scripted text lives here; English for static
  // text lives in the markup and is captured the first time it is replaced.
  // ---------------------------------------------------------------
  const EN = {
    brand:"Basera", brand_sub:"Training and consulting", skip:"Skip to content",
    util_tag:"The 2027 course profile is out: 59 courses in ten fields.",
    u_profile:"Course profile (PDF)", u_faq:"FAQ", u_verify:"Verify a certificate", u_lms:"Learner sign in",
    n_home:"Home", n_courses:"Courses", n_services:"Services", n_about:"About", n_faq:"FAQ", n_contact:"Contact",
    n_search:"Search", n_menu:"Menu",
    m_fields:"Course fields", m_browse:"Browse", m_all:"All courses", m_cert:"Certification preparation",
    m_levels:"By level", m_profile:"Download the 2027 course profile",
    s_inhouse:"In-house training", s_open:"Open courses", s_cohort:"Shared cohorts for small companies",
    s_diag:"Skills-gap diagnosis", s_platform:"Learning platform", s_od:"Organisation development consulting", s_trainers:"For trainers",
    lv_F:"Foundation", lv_P:"Practitioner", lv_A:"Advanced", lv_E:"Executive",
    sr_ph:"Search courses, for example Power BI, labour law or negotiation", sr_go:"Search",
    sr_none:"No course matches that. Try another word, or browse the ten fields.", sr_all:"See all results",
    ft_blurb:"Training and consulting for companies and individuals in Saudi Arabia. Arabic or English, in the classroom, live online or blended.",
    ft_office:"Riyadh office", ft_city:"Riyadh, Saudi Arabia", ft_courses:"Courses", ft_services:"Services", ft_company:"Basera",
    ft_privacy:"Privacy", ft_terms:"Terms", ft_rights:"© 2026 Basera. All rights reserved.",
    ft_marks:"Trademarks of awarding bodies belong to their owners. Basera offers exam preparation and is not the awarding body.",
    h_code:"Code", h_course:"Course", h_dur:"Duration", h_level:"Level", h_price:"Open seat from",
    l_all:"All courses", l_all_p:"59 courses in ten core fields. Each profile says who the course is for, what participants will be able to do afterwards, what it covers, how long it runs and what it costs.",
    l_cert:"Certification preparation", l_cert_p:"Courses that prepare participants for an external exam. The certificate is issued by the awarding body, and its exam and membership fees are separate.",
    l_results:"Search results", l_none:"No course matches these filters.", l_clear:"Clear filters",
    f_allfields:"All fields", f_anylevel:"Any level",
    bc_home:"Home", bc_courses:"Courses",
    c_who:"Who it is for", c_can:"You will be able to", c_covers:"What it covers", c_fees:"Fees and formats",
    c_overview:"Overview", c_outline:"Course outline", c_measure_h:"How it is measured",
    c_measure:"A short assessment before and after the course, and a results report for the client.",
    c_dur:"Duration", c_level:"Level", c_lang:"Language", c_lang_v:"Arabic or English, with bilingual materials",
    c_format:"Format", c_format_v:"Classroom, live online or blended",
    c_open:"Open seat", c_open_v:"from SAR {p} per person",
    c_ih:"In-house, one group", c_ih_v:"SAR {a} to {b} per training day",
    c_cohort:"Shared cohort", c_cohort_v:"A seat in a cohort shared by small companies, with an annual training calendar",
    c_note:"Prices are indicative for 2027 and exclude VAT. In-house prices are confirmed after the diagnosis, and durations may be adjusted to the group.",
    c_cert_note:"Basera prepares participants for the exam. The certificate is issued by the awarding body, and its exam and membership fees are separate.",
    c_cert_tag:"Exam preparation",
    a_book:"Book a seat", a_inhouse:"Request an in-house proposal", a_enquiry:"Quick enquiry", a_callback:"Ask for a call back", a_profile:"Download the course profile",
    c_more:"More in this field", c_team_h:"Training a whole team?", c_team_p:"In-house delivery starts with a diagnosis, so the course is fitted to your group before the first day.",
    c_missing_h:"That course code is not in the catalogue", c_missing_p:"It may have been retired or mistyped. The full list is on the courses page.", c_missing_a:"See all courses",
    ct_any:"No particular course",
    v_ok:"Certificate is valid", v_no:"No certificate found with that code. Check it and try again.", v_empty:"Enter a certificate code first.", v_err:"Could not check right now. Try again in a moment."
  };
  let LANG = "en";
  try { LANG = localStorage.getItem("basera_lang") === "ar" ? "ar" : "en"; } catch(e){}
  const t = k => (LANG === "ar" && AR[k] !== undefined) ? AR[k] : (EN[k] !== undefined ? EN[k] : k);
  const fill = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => o[k]);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const qs = new URLSearchParams(location.search);

  const EN_DOM = {}, EN_PH = {};
  function applyStatic(){
    document.documentElement.lang = LANG;
    document.documentElement.dir = LANG === "ar" ? "rtl" : "ltr";
    $$("[data-i18n]").forEach(el => {
      const k = el.getAttribute("data-i18n");
      if (!(k in EN_DOM)) EN_DOM[k] = el.innerHTML;
      el.innerHTML = (LANG === "ar" && AR[k] !== undefined) ? AR[k] : EN_DOM[k];
    });
    $$("[data-i18n-ph]").forEach(el => {
      const k = el.getAttribute("data-i18n-ph");
      if (!(k in EN_PH)) EN_PH[k] = el.placeholder;
      el.placeholder = (LANG === "ar" && AR[k] !== undefined) ? AR[k] : EN_PH[k];
    });
    $$("[data-l]").forEach(el => { el.hidden = el.getAttribute("data-l") !== LANG; });   // long bilingual blocks (legal pages)
  }
  function setLang(lang){
    LANG = lang; try { localStorage.setItem("basera_lang", lang); } catch(e){}
    applyStatic(); renderChrome(); renderPage();
  }

  // ---------------------------------------------------------------
  // Catalogue helpers
  // ---------------------------------------------------------------
  const field = code => CAT.fields.find(f => f.code === code);
  const fieldOf = c => field(c.code.slice(0, 2));
  const inField = code => CAT.courses.filter(c => c.code.slice(0, 2) === code);
  const fname = f => f[LANG][0], fblurb = f => f[LANG][1];
  const LV = { F:1, P:2, A:3, E:4 };
  const money = n => n.toLocaleString("en-US");
  const price = n => LANG === "ar" ? money(n) + " ريال" : "SAR " + money(n);
  function dur(c){
    const d = c.d, ar = LANG === "ar";
    if (d === "h35") return ar ? "35 ساعة" : "35 hours";
    if (d === "arr") return ar ? "حسب الاتفاق" : "By arrangement";
    if (d === "qual") return ar ? "حسب مسار المؤهل" : "By qualification route";
    const a = d[0], b = d[1];
    if (a === b) return ar ? (a === 1 ? "يوم واحد" : a === 2 ? "يومان" : a + " أيام") : (a === 1 ? "1 day" : a + " days");
    return ar ? (b === 2 ? "يوم إلى يومين" : a + "–" + b + " أيام") : a + "–" + b + " days";
  }
  function ncourses(n){
    if (LANG !== "ar") return n === 1 ? "1 course" : n + " courses";
    return n === 1 ? "دورة واحدة" : n === 2 ? "دورتان" : n <= 10 ? n + " دورات" : n + " دورة";
  }
  const level = c => '<span class="lvl" aria-hidden="true">' + [1,2,3,4].map(i => '<i' + (i <= LV[c.lv] ? ' class="on"' : "") + "></i>").join("") + "</span>" + esc(t("lv_" + c.lv));
  const courseUrl = c => "course.html?code=" + c.code;
  const hayCache = {};
  const hay = c => hayCache[c.code] || (hayCache[c.code] = [c.code, c.en.t, c.en.who, c.en.covers.join(" "), c.en.can.join(" "), c.ar.t, c.ar.who, c.ar.covers.join(" "), fieldOf(c).en[0], fieldOf(c).ar[0]].join(" ").toLowerCase());
  function findCourses(q){
    const terms = String(q || "").toLowerCase().split(/\s+/).filter(Boolean);
    return terms.length ? CAT.courses.filter(c => terms.every(x => hay(c).includes(x))) : CAT.courses.slice();
  }
  // One catalogue row. The whole row is the link, so it is one large target on a phone.
  function row(c){
    const x = c[LANG];
    return '<a class="crow" href="' + courseUrl(c) + '">' +
      '<span class="code">' + c.code + "</span>" +
      '<span class="ct"><b>' + esc(x.t) + "</b><small>" + esc(x.who) + "</small></span>" +
      '<span class="cd"><em>' + esc(t("h_dur")) + "</em>" + esc(dur(c)) + "</span>" +
      '<span class="cl"><em>' + esc(t("h_level")) + "</em>" + level(c) + "</span>" +
      '<span class="cp"><em>' + esc(t("h_price")) + "</em>" + esc(price(c.p)) + "</span></a>";
  }
  const rowHead = () => '<div class="crow crow-head" aria-hidden="true"><span>' + [t("h_code"), t("h_course"), t("h_dur"), t("h_level"), t("h_price")].map(esc).join("</span><span>") + "</span></div>";

  // ---------------------------------------------------------------
  // Chrome
  // ---------------------------------------------------------------
  const ICON = {
    search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
    user:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg>',
    down:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
    logo:'<svg class="logo-mark" viewBox="0 0 30 30" fill="none" aria-hidden="true"><path d="M15 3 L27 10 V20 L15 27 L3 20 V10 Z" stroke="#D9942E" stroke-width="2.2"/><path d="M9 19 L15 9 L21 19" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  const SERVICES = [["s_inhouse","in-house"],["s_open","open"],["s_cohort","cohort"],["s_diag","diagnosis"],["s_platform","platform"],["s_od","consulting"],["s_trainers","trainers"]];
  const here = p => (PAGE === p ? ' class="on" aria-current="page"' : "");

  function renderChrome(){
    const top = $("#chrome-top"), foot = $("#chrome-foot");
    const fieldLinks = CAT.fields.map(f => '<a href="courses.html?field=' + f.code + '"><span class="code">' + f.code + "</span>" + esc(fname(f)) + "<small>" + inField(f.code).length + "</small></a>").join("");
    if (top) top.innerHTML =
      '<a class="skip" href="#main">' + esc(t("skip")) + "</a>" +
      '<div class="util"><div class="wrap">' +
        '<p class="util-tag">' + esc(t("util_tag")) + "</p>" +
        '<nav class="util-links" aria-label="Resources"><a href="' + PROFILE_PDF + '">' + esc(t("u_profile")) + '</a><a href="faq.html">' + esc(t("u_faq")) + '</a><a href="verify.html">' + esc(t("u_verify")) + "</a></nav>" +
        '<a class="util-lms" href="learn.html">' + ICON.user + esc(t("u_lms")) + "</a>" +
      "</div></div>" +
      '<header class="head"><div class="wrap">' +
        '<a class="logo" href="index.html">' + ICON.logo + "<span><b>" + esc(t("brand")) + "</b><small>" + esc(t("brand_sub")) + "</small></span></a>" +
        '<nav class="main" id="mainNav" aria-label="Main">' +
          '<a href="index.html"' + here("home") + ">" + esc(t("n_home")) + "</a>" +
          '<div class="has-menu"><button type="button" aria-expanded="false" aria-controls="menuCourses"' + (PAGE === "courses" || PAGE === "course" ? ' class="on"' : "") + ">" + esc(t("n_courses")) + ICON.down + "</button>" +
            '<div class="menu mega" id="menuCourses"><div class="mega-fields"><h2>' + esc(t("m_fields")) + '</h2><div class="mega-list">' + fieldLinks + "</div></div>" +
            '<div class="mega-side"><h2>' + esc(t("m_browse")) + '</h2><a href="courses.html">' + esc(t("m_all")) + '</a><a href="courses.html?cert=1">' + esc(t("m_cert")) + "</a>" +
            "<h2>" + esc(t("m_levels")) + "</h2>" + ["F","P","A","E"].map(l => '<a href="courses.html?level=' + l + '">' + esc(t("lv_" + l)) + "</a>").join("") +
            '<a class="mega-pdf" href="' + PROFILE_PDF + '">' + esc(t("m_profile")) + "</a></div></div></div>" +
          '<div class="has-menu"><button type="button" aria-expanded="false" aria-controls="menuServices"' + (PAGE === "services" ? ' class="on"' : "") + ">" + esc(t("n_services")) + ICON.down + "</button>" +
            '<div class="menu" id="menuServices">' + SERVICES.map(s => '<a href="services.html#' + s[1] + '">' + esc(t(s[0])) + "</a>").join("") + "</div></div>" +
          '<a href="about.html"' + here("about") + ">" + esc(t("n_about")) + "</a>" +
          '<a href="faq.html"' + here("faq") + ">" + esc(t("n_faq")) + "</a>" +
          '<a href="contact.html"' + here("contact") + ">" + esc(t("n_contact")) + "</a>" +
          '<a class="nav-lms" href="learn.html">' + esc(t("u_lms")) + "</a>" +
        "</nav>" +
        '<div class="head-tools">' +
          '<button class="search-btn" id="searchBtn" type="button" aria-expanded="false" aria-controls="searchBar"><span>' + esc(t("n_search")) + "</span>" + ICON.search + "</button>" +
          '<button class="lang-btn" id="langBtn" type="button" lang="' + (LANG === "ar" ? "en" : "ar") + '">' + (LANG === "ar" ? "English" : "عربي") + "</button>" +
          '<button class="menu-btn" id="menuBtn" type="button" aria-label="' + esc(t("n_menu")) + '" aria-expanded="false" aria-controls="mainNav"><span></span></button>' +
        "</div>" +
      "</div>" +
      '<div class="searchbar" id="searchBar" hidden><div class="wrap"><form id="searchForm" role="search" action="courses.html">' +
        '<input id="searchInput" name="q" type="search" autocomplete="off" placeholder="' + esc(t("sr_ph")) + '" aria-label="' + esc(t("n_search")) + '">' +
        '<button class="btn btn-dark" type="submit">' + esc(t("sr_go")) + '</button></form><div class="search-results" id="searchResults" aria-live="polite"></div></div></div>' +
      "</header>";

    if (foot) foot.innerHTML =
      '<footer class="foot"><div class="wrap foot-grid">' +
        '<div class="foot-brand"><a class="logo" href="index.html">' + ICON.logo + "<span><b>" + esc(t("brand")) + "</b><small>" + esc(t("brand_sub")) + "</small></span></a>" +
          "<p>" + esc(t("ft_blurb")) + "</p>" +
          "<h2>" + esc(t("ft_office")) + "</h2><ul>" +
          (CFG.contactEmail ? '<li><a href="mailto:' + esc(CFG.contactEmail) + '">' + esc(CFG.contactEmail) + "</a></li>" : "") +
          (CFG.contactPhone ? '<li><a href="tel:' + esc(CFG.contactPhoneHref || CFG.contactPhone) + '" dir="ltr">' + esc(CFG.contactPhone) + "</a></li>" : "") +
          "<li>" + esc(t("ft_city")) + "</li></ul></div>" +
        '<div class="foot-courses"><h2>' + esc(t("ft_courses")) + "</h2><ul>" + CAT.fields.map(f => '<li><a href="courses.html?field=' + f.code + '">' + esc(fname(f)) + "</a></li>").join("") + "</ul></div>" +
        "<div><h2>" + esc(t("ft_services")) + "</h2><ul>" + SERVICES.map(s => '<li><a href="services.html#' + s[1] + '">' + esc(t(s[0])) + "</a></li>").join("") + "</ul></div>" +
        "<div><h2>" + esc(t("ft_company")) + '</h2><ul><li><a href="about.html">' + esc(t("n_about")) + '</a></li><li><a href="faq.html">' + esc(t("n_faq")) + '</a></li><li><a href="contact.html">' + esc(t("n_contact")) + '</a></li><li><a href="verify.html">' + esc(t("u_verify")) + '</a></li><li><a href="learn.html">' + esc(t("u_lms")) + '</a></li><li><a href="' + PROFILE_PDF + '">' + esc(t("u_profile")) + "</a></li></ul></div>" +
      "</div>" +
      '<div class="wrap foot-bottom"><span>' + esc(t("ft_rights")) + '</span><span class="foot-marks">' + esc(t("ft_marks")) + '</span><span><a href="privacy.html">' + esc(t("ft_privacy")) + '</a><a href="terms.html">' + esc(t("ft_terms")) + "</a></span></div></footer>";
    wireChrome();
  }

  function closeMenus(except){
    $$(".has-menu button[aria-expanded=true]").forEach(b => { if (b !== except) b.setAttribute("aria-expanded", "false"); });
  }
  function setDrawer(open){
    const nav = $("#mainNav"), btn = $("#menuBtn");
    nav.classList.toggle("open", open); btn.classList.toggle("open", open); btn.setAttribute("aria-expanded", open);
    document.body.classList.toggle("menu-open", open);
    if (!open) closeMenus();
  }
  function setSearch(open){
    const bar = $("#searchBar"), btn = $("#searchBtn");
    bar.hidden = !open; btn.setAttribute("aria-expanded", open);
    if (open) { closeMenus(); setDrawer(false); $("#searchInput").focus(); }
  }
  function wireChrome(){
    $("#langBtn").addEventListener("click", () => setLang(LANG === "ar" ? "en" : "ar"));
    $("#menuBtn").addEventListener("click", () => setDrawer(!$("#mainNav").classList.contains("open")));
    $("#searchBtn").addEventListener("click", () => setSearch($("#searchBar").hidden));
    $$(".has-menu button").forEach(b => b.addEventListener("click", () => {
      const open = b.getAttribute("aria-expanded") !== "true";
      closeMenus(b); b.setAttribute("aria-expanded", open);
    }));
    const input = $("#searchInput"), box = $("#searchResults");
    input.addEventListener("input", () => {
      const q = input.value.trim();
      if (q.length < 2) { box.innerHTML = ""; return; }
      const hits = findCourses(q);
      box.innerHTML = hits.length
        ? hits.slice(0, 6).map(row).join("") + (hits.length > 6 ? '<a class="search-all" href="courses.html?q=' + encodeURIComponent(q) + '">' + esc(t("sr_all")) + " (" + hits.length + ")</a>" : "")
        : '<p class="search-none">' + esc(t("sr_none")) + "</p>";
    });
  }
  document.addEventListener("click", e => { if (!e.target.closest(".has-menu")) closeMenus(); });
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    closeMenus(); if ($("#searchBar") && !$("#searchBar").hidden) { setSearch(false); $("#searchBtn").focus(); }
    if ($("#mainNav") && $("#mainNav").classList.contains("open")) setDrawer(false);
  });
  matchMedia("(min-width:1021px)").addEventListener("change", e => { if (e.matches && $("#mainNav")) setDrawer(false); });

  // ---------------------------------------------------------------
  // Backend calls: enquiries and certificate checks
  // ---------------------------------------------------------------
  async function sbPost(path, body){
    const r = await fetch(SB_URL + "/rest/v1/" + path, { method:"POST", headers:{ "apikey":SB_KEY, "Authorization":"Bearer " + SB_KEY, "Content-Type":"application/json" }, body:JSON.stringify(body) });
    if (!r.ok) throw new Error(r.status);
    return r.status === 201 ? null : r.json().catch(() => null);
  }

  // ---------------------------------------------------------------
  // Pages
  // ---------------------------------------------------------------
  const pages = {};

  pages.home = function(){
    const idx = $("#fieldIndex");
    if (idx) idx.innerHTML = CAT.fields.map(f => '<a href="courses.html?field=' + f.code + '"><span class="code">' + f.code + "</span><b>" + esc(fname(f)) + "</b><small>" + esc(ncourses(inField(f.code).length)) + "</small></a>").join("");
    const sel = $("#heroField");
    if (sel) { const v = sel.value; sel.innerHTML = '<option value="">' + esc(t("f_allfields")) + "</option>" + CAT.fields.map(f => '<option value="' + f.code + '">' + esc(fname(f)) + "</option>").join(""); sel.value = v; }
    const certs = $("#certList");
    if (certs) certs.innerHTML = rowHead() + CAT.courses.filter(c => c.cert).map(row).join("");
  };

  pages.courses = function(){
    const state = pages.courses.state || (pages.courses.state = { q:qs.get("q") || "", field:qs.get("field") || "", level:qs.get("level") || "", cert:qs.get("cert") === "1" });
    if (state.field && !field(state.field)) state.field = "";
    if (!LV[state.level]) state.level = "";
    const f = state.field ? field(state.field) : null;

    $("#listTitle").textContent = state.q ? t("l_results") : f ? fname(f) : state.cert ? t("l_cert") : t("l_all");
    $("#listLead").textContent = f ? fblurb(f) : state.cert ? t("l_cert_p") : t("l_all_p");
    $("#crumbHere").textContent = f ? fname(f) : state.cert ? t("l_cert") : t("l_all");
    document.title = (f ? fname(f) : t("l_all")) + " | " + t("brand");

    $("#fieldNav").innerHTML = '<a href="courses.html"' + (!f ? ' class="on"' : "") + ' data-field=""><span class="code">59</span>' + esc(t("l_all")) + "</a>" +
      CAT.fields.map(x => '<a href="courses.html?field=' + x.code + '" data-field="' + x.code + '"' + (f === x ? ' class="on"' : "") + '><span class="code">' + x.code + "</span>" + esc(fname(x)) + "<small>" + inField(x.code).length + "</small></a>").join("");
    const fs = $("#fField"), ls = $("#fLevel"), q = $("#fQuery"), cb = $("#fCert");
    fs.innerHTML = '<option value="">' + esc(t("f_allfields")) + "</option>" + CAT.fields.map(x => '<option value="' + x.code + '">' + esc(fname(x)) + "</option>").join("");
    ls.innerHTML = '<option value="">' + esc(t("f_anylevel")) + "</option>" + ["F","P","A","E"].map(l => '<option value="' + l + '">' + esc(t("lv_" + l)) + "</option>").join("");
    fs.value = state.field; ls.value = state.level; cb.checked = state.cert; if (document.activeElement !== q) q.value = state.q;

    const list = findCourses(state.q).filter(c => (!f || c.code.slice(0, 2) === f.code) && (!state.level || c.lv === state.level) && (!state.cert || c.cert));
    $("#listCount").textContent = ncourses(list.length);
    let html = "";
    if (!list.length) html = '<div class="empty"><p>' + esc(t("l_none")) + '</p><button class="btn btn-line" type="button" id="clearFilters">' + esc(t("l_clear")) + "</button></div>";
    else if (f || state.q) html = rowHead() + list.map(row).join("");
    else html = CAT.fields.map(x => {
      const rows = list.filter(c => c.code.slice(0, 2) === x.code);
      return rows.length ? '<section class="group"><h2><span class="code">' + x.code + '</span><a href="courses.html?field=' + x.code + '">' + esc(fname(x)) + "</a><small>" + esc(ncourses(rows.length)) + "</small></h2>" + rowHead() + rows.map(row).join("") + "</section>" : "";
    }).join("");
    $("#courseList").innerHTML = html;

    if (pages.courses.wired) return;
    pages.courses.wired = true;
    const sync = () => {
      const p = new URLSearchParams();
      if (state.q) p.set("q", state.q); if (state.field) p.set("field", state.field); if (state.level) p.set("level", state.level); if (state.cert) p.set("cert", "1");
      history.replaceState(null, "", "courses.html" + (p.toString() ? "?" + p : ""));
      pages.courses();
    };
    q.addEventListener("input", () => { state.q = q.value.trim(); if (state.q) state.field = ""; sync(); });   // a search looks across every field
    fs.addEventListener("change", () => { state.field = fs.value; sync(); });
    ls.addEventListener("change", () => { state.level = ls.value; sync(); });
    cb.addEventListener("change", () => { state.cert = cb.checked; sync(); });
    $("#filters").addEventListener("submit", e => e.preventDefault());
    $("#fieldNav").addEventListener("click", e => {
      const a = e.target.closest("a[data-field]"); if (!a) return;
      e.preventDefault(); state.field = a.dataset.field; state.q = ""; q.value = ""; sync();
      $("#listTitle").scrollIntoView({ block:"start" });
    });
    $("#courseList").addEventListener("click", e => {
      if (!e.target.closest("#clearFilters")) return;
      state.q = ""; state.field = ""; state.level = ""; state.cert = false; q.value = ""; sync();
    });
  };

  pages.course = function(){
    const out = $("#coursePage"), c = CAT.courses.find(x => x.code === String(qs.get("code") || "").toUpperCase());
    if (!c) {
      out.innerHTML = '<div class="panel empty"><h1>' + esc(t("c_missing_h")) + "</h1><p>" + esc(t("c_missing_p")) + '</p><a class="btn btn-dark" href="courses.html">' + esc(t("c_missing_a")) + "</a></div>";
      return;
    }
    const x = c[LANG], f = fieldOf(c), sibs = inField(f.code).filter(s => s !== c);
    const ask = type => "contact.html?type=" + type + "&course=" + c.code;
    document.title = c.code + " " + x.t + " | " + t("brand");
    const li = a => a.map(s => "<li>" + esc(s) + "</li>").join("");
    out.innerHTML =
      '<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">' + esc(t("bc_home")) + '</a><a href="courses.html">' + esc(t("bc_courses")) + '</a><a href="courses.html?field=' + f.code + '">' + esc(fname(f)) + '</a><span aria-current="page">' + c.code + "</span></nav>" +
      '<header class="banner course-banner">' +
        '<p class="banner-code"><span class="code">' + c.code + "</span>" + esc(fname(f)) + (c.cert ? '<span class="tag">' + esc(t("c_cert_tag")) + "</span>" : "") + "</p>" +
        "<h1>" + esc(x.t) + "</h1>" +
        '<p class="banner-lead"><b>' + esc(t("c_who")) + "</b> " + esc(x.who) + ".</p>" +
        '<dl class="facts"><div><dt>' + esc(t("c_dur")) + "</dt><dd>" + esc(dur(c)) + "</dd></div><div><dt>" + esc(t("c_level")) + "</dt><dd>" + level(c) + "</dd></div><div><dt>" + esc(t("h_price")) + "</dt><dd>" + esc(price(c.p)) + "</dd></div><div><dt>" + esc(t("c_lang")) + "</dt><dd>" + esc(t("c_lang_v")) + "</dd></div></dl>" +
      "</header>" +
      '<div class="actions panel"><a class="btn btn-line" href="' + ask("inhouse") + '">' + esc(t("a_inhouse")) + '</a><a class="btn btn-line" href="' + ask("enquiry") + '">' + esc(t("a_enquiry")) + '</a><a class="btn btn-line" href="' + ask("callback") + '">' + esc(t("a_callback")) + '</a><a class="btn btn-line" href="' + PROFILE_PDF + '">' + esc(t("a_profile")) + '</a><a class="btn btn-primary" href="' + ask("seat") + '">' + esc(t("a_book")) + "</a></div>" +
      '<nav class="tabs" aria-label="' + esc(x.t) + '"><a href="#overview">' + esc(t("c_overview")) + '</a><a href="#outline">' + esc(t("c_outline")) + '</a><a href="#fees">' + esc(t("c_fees")) + "</a></nav>" +
      '<div class="course-grid"><div>' +
        '<section class="panel" id="overview"><h2>' + esc(t("c_can")) + '</h2><ol class="outcomes">' + li(x.can) + "</ol>" +
          "<h2>" + esc(t("c_who")) + "</h2><p>" + esc(x.who) + ".</p>" +
          "<h2>" + esc(t("c_measure_h")) + "</h2><p>" + esc(t("c_measure")) + "</p></section>" +
        '<section class="panel" id="outline"><h2>' + esc(t("c_covers")) + '</h2><ul class="topics">' + li(x.covers) + "</ul></section>" +
        '<section class="panel" id="fees"><h2>' + esc(t("c_fees")) + '</h2><dl class="fees">' +
          "<div><dt>" + esc(t("c_open")) + "</dt><dd>" + esc(fill(t("c_open_v"), { p:money(c.p) })) + "</dd></div>" +
          "<div><dt>" + esc(t("c_ih")) + "</dt><dd>" + esc(fill(t("c_ih_v"), { a:money(c.ih[0]), b:money(c.ih[1]) })) + "</dd></div>" +
          "<div><dt>" + esc(t("c_cohort")) + "</dt><dd>" + esc(t("c_cohort_v")) + "</dd></div>" +
          "<div><dt>" + esc(t("c_format")) + "</dt><dd>" + esc(t("c_format_v")) + "</dd></div>" +
          "<div><dt>" + esc(t("c_dur")) + "</dt><dd>" + esc(dur(c)) + "</dd></div></dl>" +
          '<p class="note">' + esc(t("c_note")) + "</p>" + (c.cert ? '<p class="note">' + esc(t("c_cert_note")) + "</p>" : "") + "</section>" +
      "</div><aside>" +
        '<section class="panel team"><h2>' + esc(t("c_team_h")) + "</h2><p>" + esc(t("c_team_p")) + '</p><a class="btn btn-dark" href="' + ask("inhouse") + '">' + esc(t("a_inhouse")) + "</a></section>" +
        '<section class="panel more"><h2>' + esc(t("c_more")) + '</h2><div class="more-list">' + sibs.map(s => '<a href="' + courseUrl(s) + '"><span class="code">' + s.code + "</span>" + esc(s[LANG].t) + "</a>").join("") + "</div></section>" +
      "</aside></div>" +
      '<div class="cta-bar"><a class="btn btn-line" href="' + ask("enquiry") + '">' + esc(t("a_enquiry")) + '</a><a class="btn btn-primary" href="' + ask("seat") + '">' + esc(t("a_book")) + "</a></div>";
    document.body.classList.add("has-cta-bar");
  };

  pages.contact = function(){
    const sel = $("#cCourse"), keep = sel.dataset.ready ? sel.value : String(qs.get("course") || "").toUpperCase();
    sel.innerHTML = '<option value="">' + esc(t("ct_any")) + "</option>" + CAT.fields.map(f => '<optgroup label="' + esc(fname(f)) + '">' + inField(f.code).map(c => '<option value="' + c.code + '">' + c.code + " " + esc(c[LANG].t) + "</option>").join("") + "</optgroup>").join("");
    sel.value = CAT.courses.some(c => c.code === keep) ? keep : ""; sel.dataset.ready = "1";
    if (pages.contact.wired) return;
    pages.contact.wired = true;
    const type = $("#cType"), want = qs.get("type");
    if (want && $('option[value="' + want.replace(/[^a-z]/g, "") + '"]', type)) type.value = want;
    const form = $("#leadForm"), btn = $("button[type=submit]", form), ok = $("#formOk"), err = $("#formErr");
    form.addEventListener("submit", e => {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const c = CAT.courses.find(x => x.code === sel.value);
      const opt = type.options[type.selectedIndex];          // staff read enquiries in English, whatever the visitor's language
      const interest = (EN_DOM[opt.getAttribute("data-i18n")] || opt.textContent) + (c ? ": " + c.code + " " + c.en.t : "");
      const message = [form.msg.value.trim(), form.phone.value.trim() ? "Phone: " + form.phone.value.trim() : ""].filter(Boolean).join("\n");
      ok.classList.remove("show"); err.classList.remove("show"); btn.disabled = true;
      sbPost("leads", { name:form.name.value.trim(), company:form.company.value.trim() || null, email:form.email.value.trim(), interest:interest, message:message, source:"site" })
        .then(() => { ok.classList.add("show"); form.reset(); sel.value = ""; ok.focus(); })
        .catch(() => { err.classList.add("show"); })       // keep what they typed; say it did not go through
        .finally(() => { btn.disabled = false; });
    });
  };

  pages.verify = function(){
    if (pages.verify.wired) return;
    pages.verify.wired = true;
    const input = $("#certCode"), box = $("#certResult");
    async function check(){
      const code = input.value.trim().toUpperCase();
      box.className = "verify-result";
      if (!code) { box.textContent = t("v_empty"); box.classList.add("no"); return; }
      try {
        const rows = await sbPost("rpc/verify_certificate", { p_code:code }), c = rows && rows[0];
        if (c && c.is_valid) { box.innerHTML = "<b>" + esc(t("v_ok")) + "</b>" + esc(c.holder_name) + ", " + esc(LANG === "ar" ? c.course_title_ar : c.course_title_en) + ", " + esc(c.issued_on); box.classList.add("ok"); }
        else { box.textContent = t("v_no"); box.classList.add("no"); }
      } catch(e) { box.textContent = t("v_err"); box.classList.add("no"); }
    }
    $("#certBtn").addEventListener("click", check);
    input.addEventListener("keydown", e => { if (e.key === "Enter") check(); });
    const m = location.hash.match(/verify=([A-Za-z0-9-]+)/), given = qs.get("code") || (m && m[1]);
    if (given) { input.value = given; check(); }
  };

  // Contact details come from js/config.js wherever a page shows them.
  function fillContacts(){
    $$("#contactEmail, #contactEmailAr").forEach(a => { if (CFG.contactEmail) { a.textContent = CFG.contactEmail; a.href = "mailto:" + CFG.contactEmail; } });
    const ph = $("#contactPhone");
    if (ph && CFG.contactPhone) { ph.textContent = CFG.contactPhone; ph.href = "tel:" + (CFG.contactPhoneHref || CFG.contactPhone.replace(/\s+/g, "")); }
  }
  function renderPage(){ fillContacts(); if (pages[PAGE]) pages[PAGE](); }

  // Links that pointed at sections of the old one-page site still land somewhere sensible.
  if (PAGE === "home" && location.hash) {
    const m = location.hash.match(/verify=([A-Za-z0-9-]+)/);
    const moved = { "#contact":"contact.html", "#courses":"courses.html", "#faq":"faq.html", "#verify":"verify.html", "#platform":"services.html#platform", "#partners":"services.html#trainers", "#offers":"services.html", "#domains":"courses.html" };
    if (m) location.replace("verify.html?code=" + encodeURIComponent(m[1]));
    else if (moved[location.hash]) location.replace(moved[location.hash]);
  }

  applyStatic(); renderChrome(); renderPage();
  const heroForm = $("#heroSearch");
  if (heroForm) heroForm.addEventListener("submit", e => {
    e.preventDefault();
    const p = new URLSearchParams(); if (heroForm.q.value.trim()) p.set("q", heroForm.q.value.trim()); if (heroForm.field.value) p.set("field", heroForm.field.value);
    location.href = "courses.html" + (p.toString() ? "?" + p : "");
  });
})();
