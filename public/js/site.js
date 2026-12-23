/* Bassera public site.
   One script for every public page: the shared chrome (utility bar, header with its
   menus and search, footer, the pop-up forms and the help card), language switching,
   and the page behaviours. Each page declares itself with <body data-page="…">.
   Course data comes from js/catalogue.js, Bassera's own content (people, clients, quotes,
   dates) from js/content.js, Arabic text from js/i18n.js, contact details from js/config.js. */
(function(){
  "use strict";

  const CAT = window.BASERA_CATALOGUE, CFG = window.BASERA_CONFIG || {}, AR = window.BASERA_AR || {}, CONTENT = window.BASERA_CONTENT || {};
  const SB_URL = CFG.backend.url, SB_KEY = CFG.backend.key;
  const PROFILE_PDF = "downloads/Bassera_Course_Profile.pdf";
  const PAGE = document.body.dataset.page || "";
  const qs = new URLSearchParams(location.search);

  // ---------------------------------------------------------------
  // Language. English for scripted text lives here; English for static
  // text lives in the markup and is captured the first time it is replaced.
  // ---------------------------------------------------------------
  const EN = {
    m_bodies:"By awarding body", m_cities:"By location", f_field:"Field", f_level:"Level", f_when:"Dates",
    lp_field:"Course fields", lp_body:"Awarding bodies", lp_city:"Training locations",
    lpl_field:"Ten fields. Choose one to see its courses, the certificates it prepares for and the ways to attend.",
    lpl_body:"Bassera prepares participants for the exams of these awarding bodies. Each body examines and issues its own certificate, and its exam and membership fees are separate.",
    lpl_city:"Open classroom courses run in Riyadh. Live online courses can be joined from anywhere, and in-house courses run at your premises across Saudi Arabia.",
    lp_a1:"Explore the courses", lp_a2:"Build a company programme", lp_a3:"Speak to an adviser",
    lp_body_h:"{b} exam preparation", lp_body_lead:"Courses that prepare for {x}. Bassera prepares participants for the exam; the awarding body examines and issues the certificate, and its exam and membership fees are separate.",
    lp_city_h:"Training courses in {c}", lp_online_h:"Live online training courses",
    lp_city_open:"Open classroom courses in {c}, with live online and in-house options. Every course starts from a measured gap and ends with a measured result.",
    lp_city_ih:"In-house courses for companies in {c}, delivered at your premises, and live online courses that can be joined from {c}.",
    lp_online_lead:"Courses led live by the trainer and joined from anywhere, in Arabic or English.",
    lp_tile_open:"Open classroom courses", lp_tile_ih:"In-house for companies", lp_tile_online:"Join from anywhere",
    lp_exams:"Certificates in this field", lp_exams_b:"Exams this page covers", lp_exam_by:"awarded by {b}",
    lp_find:"Find your course", lp_all:"View all {n}", lp_when_any:"Any time", lp_when_30:"In the next 30 days", lp_when_90:"In the next 3 months", lp_when_999:"With a published date", lp_where_any:"Anywhere",
    lp_dates:"Upcoming dates in {c}", lp_dates_online:"Upcoming live online dates", lp_dates_none:"No date is published here right now. Tell us what you need and we will send the next dates.",
    lp_formats:"Ways to attend",
    lfh_1:"Classroom", lfp_1:"Face to face with the trainer and the group, in Riyadh.",
    lfh_2:"Live online", lfp_2:"The same course led live by the trainer, joined from anywhere.",
    lfh_3:"Blended", lfp_3:"Classroom days joined with live online sessions.",
    lfh_4:"In-house", lfp_4:"For one company, at your premises, fitted to your group after a diagnosis.",
    lp_steps:"For companies", lp_steps_p:"A company programme follows four steps.",
    lsh_1:"Diagnose", lsp_1:"A skills-gap analysis shows what the group needs.",
    lsh_2:"Design", lsp_2:"The programme is fitted to your policies, systems and vocabulary.",
    lsh_3:"Deliver", lsp_3:"Practitioners teach it in Arabic or English, in the classroom, live online or blended.",
    lsh_4:"Measure", lsp_4:"A short assessment before and after, and a results report for the client.",
    lp_qs:"Common questions", lp_more_q:"All questions and answers",
    lpo_field:"Other fields", lpo_body:"Other awarding bodies", lpo_city:"Other locations",
    c_modes:"How would you like to attend?", c_mode_all:"All dates", c_mode_none:"No date in this format is published for this course yet.",
    c_suggest:"Suggest a date and location", c_suggest_msg:"I would like to suggest a date and a city for this course: ",
    a_brochure:"Course brochure (PDF)", c_qs:"Questions",
    cq1:"Who is this course for?", cq2:"How long is it and what does it cost?", ca2:"{d}. An open seat costs from SAR {p} per person, before VAT.",
    cq3:"How is it delivered?", cq4:"Will I receive a certificate?", ca4:"Each Bassera certificate carries a code that anyone can check on the Verify a certificate page of this site.", cq5:"Can this course run for my company only?",
    cq6:"How do I register?", ca6:"Use Register now on this page. A coordinator replies within two working days with the dates and the offer, and your seat is confirmed after payment.",
    c_reviews:"Reviews", c_reviews_h:"What participants say", c_rating:"Rating", c_rating_v:"{r} out of 5", c_rating_n:"{r} out of 5, from {n} reviews",
    c_adv_h:"Your course adviser", c_adv_p:"Ask about dates, prices or which level fits you.", c_adv_wa:"Chat on WhatsApp", c_adv_wa_msg:"Hello, I have a question about the course {c}.",
    hf3_v:"Arabic or English", br_h:"The 2027 course profile", br_p:"All 59 courses in one PDF, with the duration, level and open-seat price of each. Leave your details and the download starts straight away.", br_ok:"Thank you. Your download has started. Nothing else is needed: write to us when you would like dates or an offer.", br_open:"Open the PDF", hq_title:"Quick answers", hq_all:"All questions and answers", hq_back:"Other questions", cf_format:"Format", cf_format_v:"Classroom or live online", cf_city:"City", cf_next:"Next date", cf_ask:"On request",
    // The quick answers in the help card: the same words as faq.html (tests/unit.mjs compares them).
    q1:"How do I book a course?", a1:"Individuals choose a course in the catalogue and use Register now on its page. Small companies buy seats in a shared cohort. Companies start with a diagnosis, a skills-gap analysis that produces the programme plan. In every case the contact form reaches a person.", q2:"How is training delivered?", a2:"In the classroom, live online or blended. In-house courses run for one company, open courses are for individuals, and shared cohorts bring small companies together.", q4:"How are prices set?", a4:"Prices are in Saudi riyals, before VAT. Open-seat prices are per person. In-house prices are per training day for one group and are confirmed after the diagnosis. The prices shown are indicative for 2027.", q9:"How long are the courses?", a9:"From one day to five. Exam-preparation courses follow the qualification route, and the PMP course is 35 contact hours. Each course page gives the duration.", q11:"Do you tailor courses for one company?", a11:"Yes. After the diagnosis we adapt the course to your policies, systems and vocabulary, and durations may be adjusted to the group.",
    brand:"Bassera", skip:"Skip to content",
    u_downloads:"Downloads", u_verify:"Verify a certificate", u_lms:"Learner sign in",
    n_home:"Home", n_courses:"Courses", n_services:"Services", n_about:"About Us", n_more:"More", n_faq:"FAQ", n_contact:"Contact Us",
    n_search:"Search", n_menu:"Menu",
    m_fields:"Course fields", m_browse:"Browse", m_cats:"All categories", m_all:"All courses", m_cert:"Certification preparation",
    m_levels:"By level", m_profile:"Download the 2027 course profile",
    s_all:"All services", s_inhouse:"In-house training", s_open:"Open courses", s_cohort:"Shared cohorts for small companies",
    s_diag:"Skills-gap diagnosis", s_platform:"Learning platform", s_od:"Organisation development consulting", s_trainers:"For trainers",
    s_find:"Find my course",
    ab_about:"About Bassera", ab_method:"Training methodology", ab_team:"Our team", ab_clients:"Clients", ab_testimonials:"Testimonials", ab_careers:"Careers",
    mo_sitemap:"Site map",
    lv_F:"Foundation", lv_P:"Practitioner", lv_A:"Advanced", lv_E:"Executive",
    sr_title:"Search here", sr_ph:"Search for your course", sr_go:"Search",
    sr_none:"No course matches that. Try another word, or browse the ten fields.", sr_all:"See all results",
    f_allfields:"All fields", f_anylevel:"Any level", f_cert:"Exam preparation only",
    ft_office:"Riyadh office", ft_head:"Head office", ft_riyadh:"Riyadh", ft_explore:"Explore", ft_city:"Riyadh, Saudi Arabia", sh_label:"Share this page", ft_courses:"Courses", ft_services:"Services", ft_company:"Bassera",
    ft_cr:"Commercial registration", ft_vat:"VAT registration number", ft_other:"Other links",
    ft_privacy:"Privacy policy", ft_terms:"Terms and conditions", ft_rights:"© 2026 Bassera. All rights reserved.",
    ft_marks:"Trademarks of awarding bodies belong to their owners. Bassera offers exam preparation and is not the awarding body.",
    top:"Back to top", fq_open:"Open all answers", fq_close:"Close all answers", pal_btn:"Colours", pal_title:"Colour palette", pal_dawn:"Dawn", pal_oasis:"Oasis", pal_orchid:"Orchid", pal_ember:"Ember", pal_classic:"Burgundy", help_btn:"Have a question?", help_wa:"WhatsApp", help_p:"A person answers, usually within two working days.",
    pv_note:"Preview: the marked sections show sample content. They stay hidden on the live site until js/content.js is filled in.", pv_leave:"Leave preview", pv_tag:"Sample",
    h_code:"Code", h_course:"Course", h_dur:"Duration", h_level:"Level", h_price:"Open seat from",
    l_all:"All courses", l_all_p:"{n} courses in ten core fields. Each profile says who the course is for, what participants will be able to do afterwards, what it covers, how long it runs and what it costs.",
    l_cert:"Certification preparation", l_cert_p:"Courses that prepare participants for an external exam. The certificate is issued by the awarding body, and its exam and membership fees are separate.",
    l_results:"Search results", l_none:"No course matches these filters.", l_clear:"Clear filters",
    bc_home:"Home", bc_courses:"Courses",
    c_who:"Target audience", c_why:"Who it is for", c_can:"Course objectives", c_can_p:"By the end of the course, participants will be able to:",
    c_covers:"Course outline", c_fees:"Schedule and fees", c_overview:"Overview", c_cert:"Certification",
    c_method_h:"Course methodology", c_method:"Classroom, live online or blended, in Arabic or English with bilingual materials. A short assessment before and after the course shows what changed, and the client receives a results report.",
    c_dur:"Duration", c_level:"Level", c_lang:"Language",
    c_format:"Format", c_format_v:"Classroom, live online or blended",
    c_open:"Open seat", c_open_v:"from SAR {p} per person",
    c_ih:"In-house, one group", c_ih_v:"SAR {a} to {b} per training day",
    c_cohort:"Shared cohort", c_cohort_v:"A seat in a cohort shared by small companies, with an annual training calendar",
    c_note:"Prices are indicative for 2027 and exclude VAT. In-house prices are confirmed after the diagnosis, and durations may be adjusted to the group.",
    c_cert_note:"Bassera prepares participants for the exam. The certificate is issued by the awarding body, and its exam and membership fees are separate. Trademarks of awarding bodies belong to their owners.",
    c_cert_tag:"Exam preparation",
    c_dates:"Upcoming dates", c_nodates:"No dates are published for this course yet. Register your interest and we will send you the next one.",
    fm_classroom:"Classroom", fm_online:"Live online", fm_blended:"Blended", fm_event:"Event", cal_ask:"Ask about this event", cal_time:"Time", lg_ar:"Arabic", lg_en:"English",
    n_calendar:"Training calendar", cal_lead:"Open dates for classroom, live online and blended courses. Filter by field, format and language, then register or add a date to your calendar.",
    cb_h:"Upcoming training dates", cb_p:"The next open dates for classroom, live online and blended courses.", cb_all:"Open the full calendar",
    cal_prev:"Previous month", cal_next:"Next month", cal_today:"Today", cal_month:"Month", cal_list:"List", cal_view:"View",
    cal_f_format:"All formats", cal_f_lang:"All languages", cal_print:"Print or save as PDF", cal_ics:"Add to calendar", cal_ics_all:"Add all to calendar",
    cal_register:"Register", cal_portal:"Register in the portal", cal_course:"Course details", cal_more:"+{n} more",
    cal_none_h:"Dates are being scheduled", cal_none_p:"No open dates are published right now. Tell us what you need and we will send the next dates, or ask for a private programme for your team.",
    cal_none_a:"Ask for dates", cal_none_b:"Request an in-house programme", cal_nomatch:"Nothing matches these filters.",
    cal_seats_h:"Seats", cal_seats:"{n} seats left", cal_seat1:"1 seat left", cal_full:"Full", cal_workshop:"Workshop", cal_venue:"Venue", cal_language:"Language", cal_format:"Format", cal_dates:"Dates",
    cal_close:"Close", cal_on:"Sessions on {d}", cal_note:"Dates are Gregorian. Groups that open for sign-up in the learner portal appear here automatically.",
    a_book:"Register Now", a_inhouse:"Request an In-House Proposal", a_enquiry:"Quick Enquiry", a_callback:"Call Me Back", a_profile:"Download Brochure",
    c_more:"More in this field", c_team_h:"Training a whole team?", c_team_p:"In-house delivery starts with a diagnosis, so the course is fitted to your group before the first day.",
    c_missing_h:"That course code is not in the catalogue", c_missing_p:"It may have been retired or mistyped. The full list is on the courses page.", c_missing_a:"See all courses",
    ct_any:"No particular course",
    q_name:"Your name", q_company:"Company", q_phone:"Phone number", q_email:"Email", q_msg:"Your enquiry", q_send:"Send", q_close:"Close",
    q_terms:"I accept the <a href=\"terms.html\" target=\"_blank\" rel=\"noopener\">terms and conditions</a>",
    v_month:"Choose this month or a later one, in the form YYYY-MM.", rg_max:"You can list up to 20 participants here. For a larger group, ask for an in-house course:",
    v_need:"This field is needed.", v_check:"Please tick this box to continue.", v_email:"Enter an email address like name@company.com.", v_phone:"Enter a phone number, digits only, with the country code if outside Saudi Arabia.",
    v_number:"Enter a number in the allowed range.", v_int:"Enter a whole number from {a} to {b}.", v_fix:"Please check this field.", l_ref:"Your reference", l_wait:"You have sent several enquiries in the last hour. Please wait a little before sending another.",
    q_ok:"Sent. A coordinator will reply within two working days.",
    nx_enq:"We received your enquiry. A coordinator will reply by email within two working days.",
    nx_enq_about:"We received your enquiry about {what}. A coordinator will reply by email within two working days.",
    nx_call:"We received your request. A coordinator will call you within two working days, Sunday to Thursday.",
    nx_reg:"We received your registration for {what}. A coordinator will reply within two working days with the next dates and the offer. Your seat is confirmed after payment.",
    nx_reg_held:"We received your registration for {what}. A seat is held for you on this date while places remain. A coordinator will reply within two working days with the offer. Your seat is confirmed after payment.",
    nx_reg_many:"We received your registration of {n} people for {what}. A coordinator will reply within two working days with the offer for your group. Seats are confirmed after payment.",
    nx_prop:"We received your in-house request for {what}. A coordinator will reply within two working days to agree the details, then send the written proposal.", q_err:"It did not go through. Check your connection and try again, or email us directly.",
    r_first:"First name", r_last:"Last name", r_title:"Job title", r_email:"Email", r_remove:"Remove", r_participant:"Participant",
    r_pick:"Choose a course", r_other:"A topic that is not in the catalogue",
    nm_courses:"Courses in the catalogue", nm_fields:"Core fields", nm_cert:"Exam-preparation courses", nm_levels:"Levels, Foundation to Executive", nm_formats:"Ways to attend", nm_langs:"Languages of delivery",
    t_mgmt:"Management", t_trainers:"Trainers and consultants", empty_h:"This page is being prepared", empty_p:"It will appear here soon. In the meantime, ask us anything directly.",
    a_vision:"Vision", a_mission:"Mission", a_values:"Values", a_timeline:"Bassera timeline",
    sm_pages:"Pages", sm_courses:"Courses by field",
    fd_prompt:"Choose a field, a level or a topic, then search.", v_ok:"Certificate is valid", v_issued:"issued", v_until:"valid until", v_expired:"This certificate has expired", v_expired_on:"expired on", v_revoked:"This certificate has been withdrawn and is no longer valid", v_no:"No certificate found with that code. Check it and try again.", v_empty:"Enter a certificate code first.", v_err:"Could not check right now. Try again in a moment."
  };
  let LANG = "en";
  try { LANG = localStorage.getItem("basera_lang") === "ar" ? "ar" : "en"; } catch(e){}
  // A link can carry its language (?lang=ar), so a page shared from the Arabic site opens in Arabic.
  if (qs.get("lang") === "ar" || qs.get("lang") === "en") { LANG = qs.get("lang"); try { localStorage.setItem("basera_lang", LANG); } catch(e){} }
  // Colour theme. Dawn is the default; the others are alternates to compare. A link can carry one (?theme=oasis),
  // and ?palette=1 shows the picker in the corner (?palette=0 hides it again).
  const THEMES = ["dawn", "oasis", "orchid", "ember", "classic"];
  const THEME_BAR = { dawn:"#101750", oasis:"#083B34", orchid:"#2A0E4D", ember:"#101B2D", classic:"#5E1B2B" };
  let THEME = "dawn", PICKER = false;
  try { const s = localStorage.getItem("basera_theme"); if (THEMES.includes(s)) THEME = s; PICKER = localStorage.getItem("basera_palette") === "1"; } catch(e){}
  if (THEMES.includes(qs.get("theme"))) { THEME = qs.get("theme"); try { localStorage.setItem("basera_theme", THEME); } catch(e){} }
  if (qs.get("palette") === "1" || qs.get("palette") === "0") { PICKER = qs.get("palette") === "1"; try { localStorage.setItem("basera_palette", PICKER ? "1" : "0"); } catch(e){} }
  function paintTheme(){
    const h = document.documentElement;
    if (THEME === "dawn") h.removeAttribute("data-theme"); else h.setAttribute("data-theme", THEME);
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = THEME_BAR[THEME];
    document.querySelectorAll("img[data-logo]").forEach(i => { i.src = "brand/logo-horizontal-" + THEME + ".svg"; });
    document.querySelectorAll("img[data-logo-light]").forEach(i => { i.src = "brand/logo-horizontal-" + THEME + "-light.svg"; });
    document.querySelectorAll("[data-theme-pick]").forEach(b => b.setAttribute("aria-pressed", b.dataset.themePick === THEME));
  }
  function setTheme(name){ if (!THEMES.includes(name)) return; THEME = name; try { localStorage.setItem("basera_theme", name); } catch(e){} paintTheme(); }
  paintTheme();
  const t = k => (LANG === "ar" && AR[k] !== undefined) ? AR[k] : (EN[k] !== undefined ? EN[k] : k);
  const fill = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => o[k]);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const sep = () => LANG === "ar" ? "، " : ", ";   // between items written on one line
  const loc = x => x == null ? "" : typeof x === "string" ? x : (x[LANG] || x.en || "");   // a { en, ar } value in the current language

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
  // The English wording of a translated control, for what staff read in the panel.
  const enOf = el => EN_DOM[el.getAttribute("data-i18n")] || el.textContent;
  // The address bar says which language is showing, so a copied or shared link opens the same way.
  function addressLang(){
    try {
      const u = new URL(location.href);
      if (LANG === "ar") u.searchParams.set("lang", "ar"); else u.searchParams.delete("lang");
      if (u.href !== location.href) history.replaceState(null, "", u);
    } catch(e){}
  }
  function setLang(lang){
    LANG = lang; try { localStorage.setItem("basera_lang", lang); } catch(e){}
    addressLang(); applyStatic(); renderChrome(); renderPage();
  }

  // ---------------------------------------------------------------
  // Bassera's own content, and the preview that fills empty sections with marked samples
  // ---------------------------------------------------------------
  let PREVIEW = false;
  try {
    if (qs.get("preview") === "1") sessionStorage.setItem("basera_preview", "1");
    if (qs.get("preview") === "0") sessionStorage.removeItem("basera_preview");
    PREVIEW = sessionStorage.getItem("basera_preview") === "1";
  } catch(e){}
  const S = (en, ar) => ({ en:en, ar:ar });
  const SAMPLE = {
    about: {
      vision:  S("Sample vision: one sentence on where Bassera is heading.", "رؤية نموذجية: جملة واحدة عن وجهة بصيرة."),
      mission: S("Sample mission: one sentence on what Bassera does, for whom, and how.", "رسالة نموذجية: جملة واحدة عمّا تقدمه بصيرة ولمن وكيف."),
      values:  [S("Sample value one", "قيمة نموذجية أولى"), S("Sample value two", "قيمة نموذجية ثانية"), S("Sample value three", "قيمة نموذجية ثالثة"), S("Sample value four", "قيمة نموذجية رابعة")],
      timeline: [{ year:"2027", text:S("Sample milestone, newest first.", "محطة نموذجية، الأحدث أولاً.") }, { year:"2026", text:S("Sample milestone.", "محطة نموذجية.") }]
    },
    team: {
      management: [1, 2, 3].map(i => ({ name:S("Sample name " + i, "اسم نموذجي " + i), role:S("Sample role", "منصب نموذجي"), bio:S("Two lines on this person's experience go here.", "سطران عن خبرة هذا الشخص يوضعان هنا.") })),
      trainers:   [1, 2, 3, 4].map(i => ({ name:S("Sample trainer " + i, "مدرب نموذجي " + i), role:S("Sample field", "مجال نموذجي"), bio:S("Two lines on this trainer's practice go here.", "سطران عن ممارسة هذا المدرب يوضعان هنا.") }))
    },
    clients: [
      { industry:S("Sample industry one", "قطاع نموذجي أول"), names:["Sample client A", "Sample client B", "Sample client C"] },
      { industry:S("Sample industry two", "قطاع نموذجي ثانٍ"), names:["Sample client D", "Sample client E"] },
      { industry:S("Sample industry three", "قطاع نموذجي ثالث"), names:["Sample client F"] }
    ],
    testimonials: [1, 2, 3].map(i => ({ quote:S("Sample testimonial " + i + ". Replace it with a client's own words, published with their permission.", "شهادة نموذجية " + i + ". استبدلها بكلمات العميل نفسه، وتُنشر بإذنه."), name:S("Sample name", "اسم نموذجي"), company:S("Sample company", "شركة نموذجية") })),
    reviews: [5, 5, 4].map((n, i) => ({ course:"", stars:n, quote:S("Sample review " + (i + 1) + ". Replace it with a participant's own words, published with their permission.", "تقييم نموذجي " + (i + 1) + ". استبدله بكلمات المشارك نفسه، ويُنشر بإذنه."), name:S("Sample name", "اسم نموذجي"), company:S("Sample company", "شركة نموذجية") })),
    sessions: [
      { course:"HR-05", start:"2027-02-07", end:"2027-02-08", format:"classroom", lang:"ar", place:S("Riyadh", "الرياض") },
      { course:"HR-05", start:"2027-04-11", end:"2027-04-12", format:"online", lang:"en", place:S("Live online", "مباشر عن بُعد") },
      { course:"PM-01", start:"2027-03-07", end:"2027-03-11", format:"classroom", lang:"en", place:S("Riyadh", "الرياض") }
    ]
  };
  const filled = v => Array.isArray(v) ? v.length > 0 : !!v;
  function data(path){                      // data("team.management"): real content, or the sample when previewing an empty one
    const dig = o => path.split(".").reduce((x, k) => (x == null ? x : x[k]), o);
    const real = dig(CONTENT);
    return filled(real) ? real : (PREVIEW ? dig(SAMPLE) : (Array.isArray(dig(SAMPLE)) ? [] : null));
  }
  const isSample = path => PREVIEW && !filled(path.split(".").reduce((x, k) => (x == null ? x : x[k]), CONTENT));
  const sampleTag = path => isSample(path) ? ' <span class="sample">' + esc(t("pv_tag")) + "</span>" : "";
  const hasTeam = () => filled(data("team.management")) || filled(data("team.trainers"));

  // ---------------------------------------------------------------
  // Catalogue helpers
  // ---------------------------------------------------------------
  const field = code => CAT.fields.find(f => f.code === code);
  // The field a course belongs to. The live catalogue says it (f, from field_code); the bundled one leaves it to the code's prefix.
  const fcode = c => c.f || String(c.code).split("-")[0];
  const fieldOf = c => field(fcode(c));
  const inField = code => CAT.courses.filter(c => fcode(c) === code);
  const course = code => CAT.courses.find(c => c.code === String(code || "").toUpperCase());
  const fname = f => f[LANG][0], fblurb = f => f[LANG][1];
  const LV = { F:1, P:2, A:3, E:4 };
  const money = n => n.toLocaleString("en-US");
  const price = n => LANG === "ar" ? money(n) + " ريال" : "SAR " + money(n);
  function dur(c){
    const d = c.d, ar = LANG === "ar";
    const h = /^h(\d{1,3})$/.exec(d);
    if (h) { const n = Number(h[1]); return ar ? (n === 1 ? "ساعة واحدة" : n === 2 ? "ساعتان" : n + (n <= 10 ? " ساعات" : " ساعة")) : (n === 1 ? "1 hour" : n + " hours"); }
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
  // Search compares folded text: case, accents, Arabic vowel marks and the letter forms people
  // type interchangeably (\u0623 \u0625 \u0622 as \u0627, \u0629 as \u0647, \u0649 as \u064a) do not have to match exactly.
  const fold = s => String(s == null ? "" : s).toLowerCase().normalize("NFKD")
    .replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g, "")
    .replace(/[\u0622\u0623\u0625\u0671]/g, "\u0627").replace(/\u0649/g, "\u064a").replace(/\u0629/g, "\u0647")
    .replace(/\u0624/g, "\u0648").replace(/\u0626/g, "\u064a")
    .replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x660));
  // Arabic-Indic and Persian digits, as an Arabic keyboard types them, read as 0-9 (phone numbers, certificate codes).
  const latinDigits = s => String(s == null ? "" : s).replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x660)).replace(/[\u06f0-\u06f9]/g, d => String(d.charCodeAt(0) - 0x6f0));
  const hayCache = {};
  const hay = c => hayCache[c.code] || (hayCache[c.code] = fold([c.code, c.code.replace("-", ""), c.en.t, c.en.who, c.en.covers.join(" "), c.en.can.join(" "), c.ar.t, c.ar.who, c.ar.covers.join(" "), c.ar.can.join(" "), (fieldOf(c) || { en:[""] }).en[0], (fieldOf(c) || { ar:[""] }).ar[0]].join(" ")));
  // Product and certificate names the catalogue writes in Latin letters, as people type them in Arabic
  // (Excel, Power BI, Scrum, Azure, DevOps, Google, SEO, PRINCE2): the Arabic spelling finds the same courses.
  const SPOKEN = { "\u0627\u0643\u0633\u0644":"excel", "\u0627\u0643\u0633\u064a\u0644":"excel", "\u0628\u0627\u0648\u0631":"power", "\u0633\u0643\u0631\u0645":"scrum", "\u0633\u0643\u0631\u0627\u0645":"scrum", "\u0627\u0632\u0648\u0631":"azure", "\u062f\u064a\u0641\u0648\u0628\u0633":"devops", "\u062c\u0648\u062c\u0644":"google", "\u0642\u0648\u0642\u0644":"google", "\u0633\u064a\u0648":"seo", "\u0628\u0631\u0646\u0633":"prince2" };
  function findCourses(q){
    const terms = fold(q).split(/\s+/).filter(Boolean);
    return terms.length ? CAT.courses.filter(c => terms.every(x => hay(c).includes(x) || (SPOKEN[x] && hay(c).includes(SPOKEN[x])))) : CAT.courses.slice();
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
  // The card form of a course, with its own Register button.
  function card(c){
    const x = c[LANG];
    return '<article class="ccard"><a class="ccard-main" href="' + courseUrl(c) + '"><span class="code">' + c.code + "</span><h3>" + esc(x.t) + "</h3>" +
      "<dl><div><dt>" + esc(t("h_dur")) + "</dt><dd>" + esc(dur(c)) + "</dd></div><div><dt>" + esc(t("h_level")) + "</dt><dd>" + level(c) + "</dd></div><div><dt>" + esc(t("h_price")) + "</dt><dd>" + esc(price(c.p)) + "</dd></div></dl></a>" +
      '<a class="btn btn-dark" href="register.html?course=' + c.code + '">' + esc(t("a_book")) + "</a></article>";
  }
  const fieldOptions = () => '<option value="">' + esc(t("f_allfields")) + "</option>" + CAT.fields.map(f => '<option value="' + f.code + '">' + esc(fname(f)) + "</option>").join("");
  const levelOptions = () => '<option value="">' + esc(t("f_anylevel")) + "</option>" + ["F","P","A","E"].map(l => '<option value="' + l + '">' + esc(t("lv_" + l)) + "</option>").join("");
  const courseOptions = (first, only) => '<option value="">' + esc(first) + "</option>" + CAT.fields.filter(f => !only || f.code === only).map(f => '<optgroup label="' + esc(fname(f)) + '">' + inField(f.code).map(c => '<option value="' + c.code + '">' + c.code + " " + esc(c[LANG].t) + "</option>").join("") + "</optgroup>").join("");

  // Course dates
  const venue = s => { const p = loc(s.place); return fold(p) === fold(t("fm_" + s.format)) ? "" : p; };   // "Live online" is the format, not a place
  const today = new Date().toISOString().slice(0, 10);
  const sessionsFor = code => (data("sessions") || []).filter(s => s.course === code && (s.end || s.start) >= today).sort((a, b) => a.start < b.start ? -1 : 1);
  const upcoming = () => (data("sessions") || []).filter(s => (s.end || s.start) >= today && course(s.course));
  // Awarding bodies whose exams the catalogue prepares for, each exam with its course. Names only: a logo needs its owner's permission.
  const BODIES = [
    { id:"pmi", name:"PMI", full:"Project Management Institute", exams:[["PMP","PM-01"],["PgMP","PM-02"],["PfMP","PM-02"]] },
    { id:"shrm", name:"SHRM", full:"Society for Human Resource Management", exams:[["SHRM-CP","HR-01"],["SHRM-SCP","HR-01"]] },
    { id:"cipd", name:"CIPD", full:"Chartered Institute of Personnel and Development", exams:[["CIPD","HR-06"]] },
    { id:"hrci", name:"HRCI", full:"HR Certification Institute", exams:[["aPHRi","HR-06"]] },
    { id:"isc2", name:"ISC2", full:"International Information System Security Certification Consortium", exams:[["CISSP","AI-01"]] },
    { id:"ec-council", name:"EC-Council", full:"International Council of E-Commerce Consultants", exams:[["CEH","AI-01"]] },
    { id:"aws", name:"AWS", full:"Amazon Web Services", exams:[["AWS","AI-04"]] },
    { id:"microsoft", name:"Microsoft", full:"Microsoft Azure", exams:[["Azure","AI-04"]] },
    { id:"scrum", name:"Scrum", full:"Scrum Alliance, Scrum.org", exams:[["Scrum","PM-03"]] },
    { id:"peoplecert", name:"PeopleCert", full:"PeopleCert", exams:[["PRINCE2","PM-03"]] },
    { id:"garp", name:"GARP", full:"Global Association of Risk Professionals", exams:[["FRM","FN-01"]] },
    { id:"acams", name:"ACAMS", full:"Association of Certified Anti-Money Laundering Specialists", exams:[["CAMS","FN-01"]] },
    { id:"cips", name:"CIPS", full:"Chartered Institute of Procurement & Supply", exams:[["CIPS","SC-01"]] }
  ];
  // The catalogue is managed live: a course taken out of it drops its exams, and a body left with none drops out.
  const liveBodies = () => BODIES.map(b => Object.assign({}, b, { exams:b.exams.filter(x => course(x[1])) })).filter(b => b.exams.length);
  const bodyCourses = b => Array.from(new Set(b.exams.map(x => x[1]))).map(course);
  // Where training runs. Open classroom courses are in Riyadh; the other cities are served in-house and live online.
  const CITIES = [
    { id:"riyadh", en:"Riyadh", ar:"الرياض", open:true },
    { id:"jeddah", en:"Jeddah", ar:"جدة" },
    { id:"dammam", en:"Dammam", ar:"الدمام" },
    { id:"khobar", en:"Khobar", ar:"الخبر" },
    { id:"online", en:"Live online", ar:"مباشر عن بُعد", online:true }
  ];
  // A date belongs to a city when its place names it. A classroom date with no place is in Riyadh.
  const inCity = (s, c) => {
    if (c.online) return s.format === "online";
    if (s.format === "online") return false;
    const p = fold([(s.place || {}).en, (s.place || {}).ar].filter(Boolean).join(" "));
    return p ? p.includes(fold(c.en)) || p.includes(fold(c.ar)) : !!c.open;
  };
  // Courses of a list that pass the level, and that have a date in the chosen city and period when one is chosen.
  function pickCourses(list, f){
    const city = CITIES.find(c => c.id === f.city), need = city || f.when;
    const ses = need ? upcoming().filter(s => (!city || inCity(s, city)) && (!f.when || s.start <= dayAdd(today, Number(f.when)))) : null;
    return list.filter(c => (!f.level || c.lv === f.level) && (!ses || ses.some(s => s.course === c.code)));
  }
  const cityOptions = () => '<option value="">' + esc(t("lp_where_any")) + "</option>" + CITIES.map(c => '<option value="' + c.id + '">' + esc(loc(c)) + "</option>").join("");
  const whenOptions = () => '<option value="">' + esc(t("lp_when_any")) + "</option>" + ["30", "90", "999"].map(w => '<option value="' + w + '">' + esc(t("lp_when_" + w)) + "</option>").join("");
  const bodyTiles = list => (list || liveBodies()).map(b => '<a class="wtile" href="body.html?b=' + b.id + '"><b dir="ltr">' + esc(b.name) + '</b><small dir="ltr">' + esc(b.exams.map(x => x[0]).join(", ")) + "</small></a>").join("");
  const cityTiles = () => CITIES.map(c => '<a class="ctile' + (c.open ? " ctile-main" : "") + '" href="city.html?c=' + c.id + '"><span class="ctile-ico" aria-hidden="true">' + (c.online ? ICON.globe : ICON.pin) + "</span><b>" + esc(loc(c)) + "</b><small>" + esc(t(c.online ? "lp_tile_online" : c.open ? "lp_tile_open" : "lp_tile_ih")) + "</small>" + ICON.arr + "</a>").join("");
  const fieldCats = () => CAT.fields.map(f => '<a class="cat" href="field.html?f=' + f.code + '"><span class="code">' + f.code + "</span><h2>" + esc(fname(f)) + "</h2><p>" + esc(fblurb(f)) + "</p><small>" + esc(ncourses(inField(f.code).length)) + "</small></a>").join("");
  // The average of the stars in a course's real reviews, or null when it has none: { r:"4.7", n:3 }.
  function courseRating(c){
    const list = isSample("reviews") ? [] : (data("reviews") || []).filter(r => r.course === c.code && r.stars >= 1 && r.stars <= 5);
    return list.length ? { r:(list.reduce((a, r) => a + r.stars, 0) / list.length).toFixed(1), n:list.length } : null;
  }
  function dateRange(s){
    const f = new Intl.DateTimeFormat(LANG === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-GB", { day:"numeric", month:"short", year:"numeric", timeZone:"UTC" });
    const a = new Date(s.start + "T00:00:00Z"), b = s.end && s.end !== s.start ? new Date(s.end + "T00:00:00Z") : null;
    return !b ? f.format(a) : f.formatRange ? f.formatRange(a, b) : f.format(a) + " – " + f.format(b);
  }

  // ---------------------------------------------------------------
  // Chrome
  // ---------------------------------------------------------------
  // ---------- Training calendar helpers (pure, so the tests can run them) ----------
  const CAL_DAY = 864e5;
  const dayAdd = (ymd, n) => new Date(Date.parse(ymd + "T00:00:00Z") + n * CAL_DAY).toISOString().slice(0, 10);
  // The days shown for one month, Sunday first, whole weeks: { d:"YYYY-MM-DD", in:true when inside the month, wk:0 (Sun) to 6 (Sat) }.
  function calCells(y, m){
    const first = Date.UTC(y, m, 1), lead = new Date(first).getUTCDay(), n = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    const out = [];
    for (let i = 0; i < Math.ceil((lead + n) / 7) * 7; i++) { const d = new Date(first + (i - lead) * CAL_DAY); out.push({ d:d.toISOString().slice(0, 10), in:d.getUTCMonth() === m, wk:i % 7 }); }
    return out;
  }
  // An event that is on a given day.
  const calOn = (e, d) => e.start <= d && (e.end || e.start) >= d;
  // The .ics text for a list of { id, title, start, end, place, desc, url }: whole-day events (the end day is exclusive in the format).
  function calIcs(list, stamp){
    const esc_ = s => String(s == null ? "" : s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
    const fold = line => { const w = /[^\x00-\x7f]/.test(line) ? 24 : 72; let out = "", rest = line; while (rest.length > w) { out += rest.slice(0, w) + "\r\n "; rest = rest.slice(w); } return out + rest; };
    const day = s => s.replace(/-/g, "");
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Bassera//Training calendar//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
    list.forEach(e => {
      lines.push("BEGIN:VEVENT", "UID:" + String(e.id).replace(/[^A-Za-z0-9:._-]/g, "") + "@bassera", "DTSTAMP:" + stamp,
        "DTSTART;VALUE=DATE:" + day(e.start), "DTEND;VALUE=DATE:" + day(dayAdd(e.end || e.start, 1)), "SUMMARY:" + esc_(e.title));
      if (e.place) lines.push("LOCATION:" + esc_(e.place));
      if (e.desc) lines.push("DESCRIPTION:" + esc_(e.desc));
      if (e.url) lines.push("URL:" + e.url);
      lines.push("END:VEVENT");
    });
    lines.push("END:VCALENDAR");
    return lines.map(fold).join("\r\n") + "\r\n";
  }
  // ---------- end of the calendar helpers ----------

  const svg = (d, extra) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (extra || "") + ">" + d + "</svg>";
  const glyph = d => '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' + d + "</svg>";
  const ICON = {
    search: svg('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'),
    user:   svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>'),
    down:   glyph('<path d="M6 9h12l-6 7z"/>'),
    up:     svg('<path d="M12 19V5M5 12l7-7 7 7"/>'),
    arr:    svg('<path d="M5 12h14M13 6l6 6-6 6"/>', ' class="arr"'),
    prev:   svg('<path d="M15 5l-7 7 7 7"/>'),
    next:   svg('<path d="M9 5l7 7-7 7"/>'),
    help:   svg('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7M12 17h.01"/>'),
    pin:    glyph('<path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/>'),
    phone:  glyph('<path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25c1.1.37 2.3.57 3.6.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.3.2 2.5.57 3.6a1 1 0 0 1-.25 1z"/>'),
    mail:   glyph('<path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm9 8.2L20 7.5V7l-8 5.2L4 7v.5z"/>'),
    globe:  svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'),
    grid:   svg('<rect x="4" y="4" width="6" height="6"/><rect x="14" y="4" width="6" height="6"/><rect x="4" y="14" width="6" height="6"/><rect x="14" y="14" width="6" height="6"/>'),
    quote:  glyph('<path d="M4 17v-5a6 6 0 0 1 6-6v3a3 3 0 0 0-3 3h3v5zm10 0v-5a6 6 0 0 1 6-6v3a3 3 0 0 0-3 3h3v5z"/>'),
    facebook: glyph('<path d="M13.5 21v-7.5H16l.5-3h-3V8.6c0-.9.3-1.6 1.6-1.6h1.6V4.3A21 21 0 0 0 14.400 4.200C12 4.200 10.400 5.600 10.400 8.300v2.200H8v3h2.400V21z"/>'),
    x:      glyph('<path d="M17.500 3h3l-6.600 7.600L21.700 21h-6l-4.700-6.200L5.600 21h-3l7-8.100L2.300 3h6.200l4.200 5.600zm-1 16.200h1.700L7.600 4.700H5.800z"/>'),
    linkedin: glyph('<path d="M6.500 8.800H3.400V20h3.100zM5 7.300a1.800 1.800 0 1 0 0-3.600 1.800 1.800 0 0 0 0 3.600zM20.600 20h-3.100v-5.500c0-1.300 0-3-1.800-3s-2.100 1.400-2.100 2.900V20h-3.100V8.800h3v1.500c.4-.8 1.400-1.700 3-1.700 3.200 0 3.800 2.100 3.800 4.800z"/>'),
    youtube: glyph('<path d="M21.600 7.200a2.500 2.500 0 0 0-1.800-1.800C18.200 5 12 5 12 5s-6.200 0-7.800.4A2.500 2.500 0 0 0 2.400 7.200 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.800 2.500 2.500 0 0 0 1.800 1.800C5.800 19 12 19 12 19s6.200 0 7.800-.4a2.500 2.500 0 0 0 1.800-1.800A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.800zM10 15V9l5.200 3z"/>'),
    instagram: svg('<rect x="3.500" y="3.500" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.500 6.500h.01"/>'),
    palette: svg('<path d="M12 3a9 9 0 1 0 0 18c1.100 0 2-.900 2-2 0-.500-.200-1-.500-1.300-.300-.400-.500-.800-.500-1.300 0-1.100.900-2 2-2h2.300A4.700 4.700 0 0 0 22 9.700C22 6 17.500 3 12 3z"/><path d="M7.500 11.500h.01M10.500 7.500h.01M15 7.500h.01"/>'),
    get logo(){ return '<img data-logo src="brand/logo-horizontal-' + THEME + '.svg" width="440" height="72" alt="Bassera">'; },
    get logoLight(){ return '<img data-logo-light src="brand/logo-horizontal-' + THEME + '-light.svg" width="440" height="72" alt="Bassera" loading="lazy" decoding="async">'; }
  };
  const SERVICES = [["s_inhouse","in-house"],["s_open","open"],["s_cohort","cohort"],["s_diag","diagnosis"],["s_platform","platform"],["s_od","consulting"],["s_trainers","trainers"]];
  const ABOUT_PAGES = ["about", "methodology", "team", "clients", "testimonials", "careers"];
  const MORE_PAGES = ["faq", "downloads", "sitemap", "contact"];
  const here = p => (PAGE === p ? ' class="on" aria-current="page"' : "");
  const link = (href, key, extra) => '<a href="' + href + '"' + (extra || "") + ">" + esc(t(key)) + "</a>";
  // The About menu lists a people page only once that page has something real to show.
  const aboutLinks = () => [["about.html","ab_about",1], ["methodology.html","ab_method",1], ["team.html","ab_team",hasTeam()], ["clients.html","ab_clients",filled(data("clients"))], ["testimonials.html","ab_testimonials",filled(data("testimonials"))], ["careers.html","ab_careers",1]].filter(x => x[2]);
  const moreLinks = () => [["faq.html","n_faq"], ["downloads.html","u_downloads"], ["sitemap.html","mo_sitemap"], ["contact.html","n_contact"]];
  const menu = (id, key, on, inner, cls) => '<div class="has-menu"><button type="button" aria-expanded="false" aria-controls="' + id + '"' + (on ? ' class="on"' : "") + ">" + esc(t(key)) + ICON.down + '</button><div class="menu' + (cls || "") + '" id="' + id + '">' + inner + "</div></div>";
  const socialLinks = () => Object.keys(CFG.social || {}).filter(k => CFG.social[k] && ICON[k]).map(k => '<a href="' + esc(CFG.social[k]) + '" target="_blank" rel="noopener" aria-label="' + (k === "x" ? "X" : k.charAt(0).toUpperCase() + k.slice(1)) + '">' + ICON[k] + "</a>").join("");

  const NO_BROCHURE = ["register", "proposal", "contact", "verify", "legal"];   // pages that are already a form, and the legal pages
  const HELP_Q = [1, 2, 4, 9, 11];                                    // the FAQ answers offered as quick answers
  function renderChrome(){
    const top = $("#chrome-top"), foot = $("#chrome-foot");
    const fieldLinks = CAT.fields.map(f => '<a href="courses.html?field=' + f.code + '"><span class="code">' + f.code + "</span>" + esc(fname(f)) + "<small>" + inField(f.code).length + "</small></a>").join("");
    const social = socialLinks();
    if (top) top.innerHTML =
      '<a class="skip" href="#main">' + esc(t("skip")) + "</a>" +
      (PREVIEW ? '<div class="preview-bar"><div class="wrap"><span>' + esc(t("pv_note")) + '</span><a href="' + location.pathname.split("/").pop() + '?preview=0">' + esc(t("pv_leave")) + "</a></div></div>" : "") +
      '<header class="head' + (PAGE === "home" && scrollY <= 80 ? " over" : "") + '"><div class="wrap">' +
        '<a class="logo" href="index.html">' + ICON.logo + ICON.logoLight + "</a>" +
        '<nav class="main" id="mainNav" aria-label="Main">' +
          '<a href="index.html" class="nav-home' + (PAGE === "home" ? ' on" aria-current="page' : "") + '">' + esc(t("n_home")) + "</a>" +
          menu("menuCourses", "n_courses", ["courses","course","categories","find","register","field","body","city"].includes(PAGE),
            '<div class="mega-fields"><h2>' + esc(t("m_fields")) + '</h2><div class="mega-list">' + fieldLinks + "</div></div>" +
            '<div class="mega-side"><h2>' + esc(t("m_browse")) + "</h2>" + link("categories.html", "m_cats") + link("courses.html", "m_all") + link("courses.html?cert=1", "m_cert") + link("body.html", "m_bodies") + link("city.html", "m_cities") + link("find.html", "s_find") + link("calendar.html", "n_calendar") +
            "<h2>" + esc(t("m_levels")) + "</h2>" + ["F","P","A","E"].map(l => '<a href="courses.html?level=' + l + '">' + esc(t("lv_" + l)) + "</a>").join("") +
            '<a class="mega-pdf" href="' + PROFILE_PDF + '">' + esc(t("m_profile")) + "</a></div>", " mega") +
          menu("menuServices", "n_services", ["services","proposal","verify"].includes(PAGE),
            link("services.html", "s_all") + SERVICES.map(s => '<a href="services.html#' + s[1] + '">' + esc(t(s[0])) + "</a>").join("") + '<hr>' + link("find.html", "s_find") + link("verify.html", "u_verify")) +
          '<a href="calendar.html" class="nav-cal' + (PAGE === "calendar" ? ' on" aria-current="page' : "") + '">' + esc(t("n_calendar")) + "</a>" +
          menu("menuAbout", "n_about", ABOUT_PAGES.includes(PAGE), aboutLinks().map(x => link(x[0], x[1])).join("")) +
          menu("menuMore", "n_more", MORE_PAGES.includes(PAGE), moreLinks().map(x => link(x[0], x[1])).join("")) +
          '<a class="nav-contact" href="contact.html">' + esc(t("n_contact")) + "</a>" +
          '<a class="nav-lms" href="learn.html">' + esc(t("u_lms")) + "</a>" +
        "</nav>" +
        '<div class="head-tools">' +
          '<button class="search-btn" id="searchBtn" type="button" aria-expanded="false" aria-controls="searchBar" aria-label="' + esc(t("n_search")) + '">' + ICON.search + "</button>" +
          '<button class="lang-btn" id="langBtn" type="button" lang="' + (LANG === "ar" ? "en" : "ar") + '">' + (LANG === "ar" ? "English" : "عربي") + "</button>" +
          '<a class="head-lms" href="learn.html" aria-label="' + esc(t("u_lms")) + '" title="' + esc(t("u_lms")) + '">' + ICON.user + "</a>" +
          '<a class="head-cta" href="contact.html">' + esc(t("n_contact")) + "</a>" +
          '<button class="menu-btn" id="menuBtn" type="button" aria-label="' + esc(t("n_menu")) + '" aria-expanded="false" aria-controls="mainNav"><span></span></button>' +
        "</div>" +
      "</div>" +
      '<div class="searchbar" id="searchBar" hidden><div class="wrap"><h2>' + esc(t("sr_title")) + '</h2><form id="searchForm" role="search" action="courses.html">' +
        '<input id="searchInput" name="q" type="search" autocomplete="off" placeholder="' + esc(t("sr_ph")) + '" aria-label="' + esc(t("sr_ph")) + '">' +
        '<select name="field" aria-label="' + esc(t("m_fields")) + '">' + fieldOptions() + '</select><select name="level" aria-label="' + esc(t("h_level")) + '">' + levelOptions() + "</select>" +
        '<label class="check"><input type="checkbox" name="cert" value="1"><span>' + esc(t("f_cert")) + "</span></label>" +
        '<button class="btn" type="submit">' + esc(t("sr_go")) + '</button></form><div class="search-results" id="searchResults" aria-live="polite"></div></div></div>' +
      "</header>";

    const line = (icon, html) => "<li>" + icon + "<span>" + html + "</span></li>";
    const url = encodeURIComponent(location.href.split("#")[0].replace(/[?&]preview=\d/, "")), title = encodeURIComponent(document.title);
    const brochure = NO_BROCHURE.includes(PAGE) ? "" :
      '<section class="brochure" id="brochure" aria-labelledby="brochureTitle"><div class="wrap">' +
        '<div class="brochure-text"><h2 id="brochureTitle">' + esc(t("br_h")) + "</h2><p>" + esc(t("br_p")) + "</p></div>" +
        '<form class="form brochure-form" id="brochureForm" novalidate>' +
          "<label><span>" + esc(t("q_name")) + ' *</span><input name="name" type="text" autocomplete="name" required></label>' +
          '<div class="frow"><label><span>' + esc(t("q_email")) + ' *</span><input name="email" type="email" autocomplete="email" required></label>' +
          "<label><span>" + esc(t("q_phone")) + '</span><input name="phone" type="tel" dir="ltr" autocomplete="tel"></label></div>' +
          '<label class="check"><input type="checkbox" name="terms" required><span>' + t("q_terms") + " *</span></label>" +
          '<button class="btn btn-primary" type="submit">' + esc(t("a_profile")) + "</button>" +
          '<div class="form-ok" role="status" tabindex="-1">' + esc(t("br_ok")) + ' <a href="' + PROFILE_PDF + '" download>' + esc(t("br_open")) + '</a></div><div class="form-err" role="alert">' + esc(t("q_err")) + "</div>" +
        "</form></div></section>";
    if (foot) foot.innerHTML = brochure +
      '<footer class="foot"><div class="wrap">' +
        '<a class="foot-logo" href="index.html">' + ICON.logoLight + "</a>" +
        '<h2 class="foot-head"><span class="foot-ico">' + ICON.globe + "</span>" + esc(t("ft_head")) + "</h2>" +
        '<div class="foot-cols"><div><h3>' + esc(t("ft_riyadh")) + "</h3><ul>" +
          line(ICON.pin, esc(loc(CFG.address) || t("ft_city"))) +
          (CFG.contactPhone ? line(ICON.phone, '<a href="tel:' + esc(CFG.contactPhoneHref || CFG.contactPhone) + '" dir="ltr">' + esc(CFG.contactPhone) + "</a>") : "") +
          (CFG.contactEmail ? line(ICON.mail, '<a href="mailto:' + esc(CFG.contactEmail) + '">' + esc(CFG.contactEmail) + "</a>") : "") +
          "</ul>" +
          (CFG.crNumber ? '<p class="tax"><b>' + esc(t("ft_cr")) + '</b><span dir="ltr">' + esc(CFG.crNumber) + "</span></p>" : "") +
          (CFG.vatNumber ? '<p class="tax"><b>' + esc(t("ft_vat")) + '</b><span dir="ltr">' + esc(CFG.vatNumber) + "</span></p>" : "") +
        "</div></div>" +
        '<h2 class="foot-head"><span class="foot-ico">' + ICON.grid + "</span>" + esc(t("ft_explore")) + "</h2>" +
        '<div class="foot-cols">' +
          "<div><h3>" + esc(t("ft_courses")) + '</h3><ul class="two-col">' + CAT.fields.map(f => '<li><a href="field.html?f=' + f.code + '">' + esc(fname(f)) + "</a></li>").join("") + "</ul></div>" +
          "<div><h3>" + esc(t("ft_services")) + '</h3><ul class="two-col">' + SERVICES.map(s => '<li><a href="services.html#' + s[1] + '">' + esc(t(s[0])) + "</a></li>").join("") + "<li>" + link("find.html", "s_find") + "</li></ul></div>" +
          "<div><h3>" + esc(t("ft_company")) + '</h3><ul class="two-col">' + aboutLinks().concat([["contact.html","n_contact"], ["verify.html","u_verify"], ["learn.html","u_lms"]]).map(x => "<li>" + link(x[0], x[1]) + "</li>").join("") + "</ul></div>" +
        "</div>" +
      "</div>" +
      '<div class="wrap foot-other"><b>' + esc(t("ft_other")) + "</b>" + link("faq.html", "n_faq") + link("calendar.html", "n_calendar") + link("body.html", "lp_body") + link("city.html", "lp_city") + link("downloads.html", "u_downloads") + link("sitemap.html", "mo_sitemap") + link("privacy.html", "ft_privacy") + link("terms.html", "ft_terms") + "</div>" +
      '<div class="foot-bar"><div class="wrap"><span>' + esc(t("ft_rights")) + "</span><span>" + esc(t("ft_marks")) + "</span>" + (social ? '<span class="foot-social">' + social + "</span>" : "") + "</div></div></footer>" +
      // floating: share this page, back to top, and the help card
      '<div class="share" role="group" aria-label="' + esc(t("sh_label")) + '">' +
        '<a class="fb" href="https://www.facebook.com/sharer/sharer.php?u=' + url + '" target="_blank" rel="noopener" aria-label="Facebook">' + ICON.facebook + "</a>" +
        '<a class="tw" href="https://twitter.com/intent/tweet?url=' + url + "&text=" + title + '" target="_blank" rel="noopener" aria-label="X">' + ICON.x + "</a>" +
        '<a class="li" href="https://www.linkedin.com/sharing/share-offsite/?url=' + url + '" target="_blank" rel="noopener" aria-label="LinkedIn">' + ICON.linkedin + "</a></div>" +
      '<a class="totop" id="totop" href="#main" aria-label="' + esc(t("top")) + '">' + ICON.up + "</a>" +
      (PICKER ? '<div class="palette" id="palette"><button type="button" id="paletteBtn" aria-expanded="false" aria-controls="paletteCard" aria-label="' + esc(t("pal_btn")) + '">' + ICON.palette + "</button>" +
        '<div class="palette-card" id="paletteCard" hidden><b>' + esc(t("pal_title")) + "</b>" +
        THEMES.map(n => '<button type="button" data-theme-pick="' + n + '" aria-pressed="' + (n === THEME) + '"><i class="sw sw-' + n + '"></i>' + esc(t("pal_" + n)) + "</button>").join("") + "</div></div>" : "") +
      '<div class="help" id="help"><button type="button" id="helpBtn" aria-expanded="false" aria-controls="helpCard">' + ICON.help + "<span>" + esc(t("help_btn")) + "</span></button>" +
        '<div class="help-card" id="helpCard" hidden>' +
        '<div class="help-quick" id="helpQuick"><b>' + esc(t("hq_title")) + '</b><div class="help-qs">' + HELP_Q.map(n => '<button type="button" data-q="' + n + '">' + esc(t("q" + n)) + "</button>").join("") + '</div><div class="help-a" id="helpA" tabindex="-1" hidden></div></div>' +
        "<p>" + esc(t("help_p")) + "</p><ul>" +
        (CFG.contactPhone ? '<li><a href="tel:' + esc(CFG.contactPhoneHref || CFG.contactPhone) + '" dir="ltr">' + esc(CFG.contactPhone) + "</a></li>" : "") +
        (CFG.whatsapp ? '<li><a href="https://wa.me/' + esc(CFG.whatsapp) + '" target="_blank" rel="noopener">' + esc(t("help_wa")) + "</a></li>" : "") +
        (CFG.contactEmail ? '<li><a href="mailto:' + esc(CFG.contactEmail) + '">' + esc(CFG.contactEmail) + "</a></li>" : "") +
        '</ul><a class="btn" href="contact.html" data-open="enquiry">' + esc(t("a_enquiry")) + '</a><a class="btn btn-line" href="contact.html?type=callback" data-open="callback">' + esc(t("a_callback")) + "</a></div></div>" +
      '<dialog class="quick" id="quick" aria-labelledby="quickTitle"></dialog>';
    wireChrome();
  }

  function closeMenus(except){
    $$(".has-menu button[aria-expanded=true]").forEach(b => { if (b !== except) b.setAttribute("aria-expanded", "false"); });
  }
  function setDrawer(open){
    const nav = $("#mainNav"), btn = $("#menuBtn");
    nav.classList.toggle("open", open); btn.classList.toggle("open", open); btn.setAttribute("aria-expanded", open);
    document.body.classList.toggle("menu-open", open);
    document.documentElement.classList.toggle("menu-open", open);   // the page itself must stop scrolling: locking only <body> un-sticks the header
    if (!open) closeMenus();
    paintHead();
  }
  function setSearch(open){
    const bar = $("#searchBar"), btn = $("#searchBtn");
    bar.hidden = !open; btn.setAttribute("aria-expanded", open);
    if (open) { closeMenus(); setDrawer(false); $("#searchInput").focus(); }
    paintHead();
  }
  function setHelp(open){ $("#helpCard").hidden = !open; $("#helpBtn").setAttribute("aria-expanded", open); }
  function wireChrome(){
    $("#langBtn").addEventListener("click", () => setLang(LANG === "ar" ? "en" : "ar"));
    $("#menuBtn").addEventListener("click", () => setDrawer(!$("#mainNav").classList.contains("open")));
    $("#searchBtn").addEventListener("click", () => setSearch($("#searchBar").hidden));
    $("#helpBtn").addEventListener("click", () => setHelp($("#helpCard").hidden));
    const hq = $("#helpQuick"), ha = $("#helpA");
    hq.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      const back = !b.dataset.q;
      if (!back) ha.innerHTML = "<h3>" + esc(t("q" + b.dataset.q)) + "</h3><p>" + esc(t("a" + b.dataset.q)) + '</p><p class="help-a-links"><button type="button">' + esc(t("hq_back")) + '</button><a href="faq.html">' + esc(t("hq_all")) + "</a></p>";
      ha.hidden = back; $(".help-qs", hq).hidden = !back;
      if (back) $(".help-qs button", hq).focus(); else ha.focus();
    });
    const bf = $("#brochureForm");
    if (bf) wireForm(bf, () => ({
      name:val(bf, "name"), email:val(bf, "email"), interest:"Brochure: 2027 Course Profile", details:{ form:"brochure" }, done:{ k:"brochure" },
      lines:[val(bf, "phone") && "Phone: " + val(bf, "phone"), "Asked for on the page: " + (PAGE || "home")]
    }), () => { const a = document.createElement("a"); a.href = PROFILE_PDF; a.download = ""; a.hidden = true; document.body.appendChild(a); a.click(); document.body.removeChild(a); });
    if ($("#paletteBtn")) {
      const pb = $("#paletteBtn"), pc = $("#paletteCard");
      pb.addEventListener("click", () => { pc.hidden = !pc.hidden; pb.setAttribute("aria-expanded", !pc.hidden); });
      $$("[data-theme-pick]", pc).forEach(b => b.addEventListener("click", () => setTheme(b.dataset.themePick)));
    }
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
    $("#searchForm").addEventListener("submit", e => {       // drop the empty fields so the address stays readable
      e.preventDefault();
      const p = new URLSearchParams();
      new FormData(e.target).forEach((v, k) => { if (String(v).trim()) p.set(k, String(v).trim()); });
      location.href = "courses.html" + (p.toString() ? "?" + p : "");
    });
    onScroll();
  }
  function paintHead(){
    const h = $(".head"), bar = $("#searchBar"), nav = $("#mainNav"); if (!h) return;
    const down = scrollY > 80;
    h.classList.toggle("scrolled", down);
    h.classList.toggle("over", PAGE === "home" && !down && (!bar || bar.hidden) && !(nav && nav.classList.contains("open")));
  }
  function onScroll(){ const b = $("#totop"); if (b) b.classList.toggle("show", scrollY > 600); paintHead(); }
  addEventListener("scroll", onScroll, { passive:true });
  document.addEventListener("click", e => {
    if (!e.target.closest(".has-menu")) closeMenus();
    if (!e.target.closest("#help") && $("#helpCard") && !$("#helpCard").hidden) setHelp(false);
    const opener = e.target.closest("[data-open]");
    if (opener) { e.preventDefault(); setHelp(false); openQuick(opener.dataset.open, opener.dataset.course || "", opener.dataset.note ? t(opener.dataset.note) : ""); }
    if (e.target.closest("[data-print]")) print();
  });
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    closeMenus(); if ($("#searchBar") && !$("#searchBar").hidden) { setSearch(false); $("#searchBtn").focus(); }
    if ($("#mainNav") && $("#mainNav").classList.contains("open")) setDrawer(false);
    if ($("#helpCard") && !$("#helpCard").hidden) setHelp(false);
  });
  matchMedia("(min-width:1021px)").addEventListener("change", e => { if (e.matches && $("#mainNav")) setDrawer(false); });

  // ---------------------------------------------------------------
  // Backend calls: enquiries, registrations and certificate checks
  // ---------------------------------------------------------------
  async function sbPost(path, body){
    // A request that gets no answer in 15 seconds is abandoned, so a form never waits forever.
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 15000);
    let r;
    try { r = await fetch(SB_URL + "/rest/v1/" + path, { signal:stop.signal, method:"POST", headers:{ "apikey":SB_KEY, "Authorization":"Bearer " + SB_KEY, "Content-Type":"application/json" }, body:JSON.stringify(body) }); }
    finally { clearTimeout(timer); }
    if (!r.ok) throw new Error(r.status);
    return r.status === 201 ? null : r.json().catch(() => null);
  }
  // Every form on the site lands in the same enquiries table, written in English for the staff who read it.
  // The lengths match the limits the database enforces on the enquiries table.
  const clip = (s, n) => String(s == null ? "" : s).slice(0, n);
  const CUT_NOTE = "\n[Cut short here: the full text was longer than 5,000 characters. Ask the sender for the rest.]";
  const leadText = lines => { const s = (lines || []).filter(Boolean).join("\n"); return s.length > 5000 ? s.slice(0, 5000 - CUT_NOTE.length) + CUT_NOTE : s; };
  // A short reference the sender can quote when they follow up. It is written into the enquiry text, so staff can search for it.
  const makeRef = () => "BSR-" + new Date().toISOString().slice(2, 10).replace(/-/g, "") + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
  // One line the Bassera Workforce program reads, so the enquiry opens with the course, the date, the number of people and
  // company or individual already filled in. Only letters, digits and - _ . : pass, so nothing typed can break the line.
  const detailsLine = d => {
    if (!d) return "";
    const parts = ["form", "course", "date", "start", "month", "seats", "kind"].map(k => { const v = String(d[k] == null ? "" : d[k]).replace(/[^A-Za-z0-9_.:-]/g, "").slice(0, 40); return v ? k + "=" + v : ""; }).filter(Boolean);
    return parts.length ? "Details: " + parts.join("; ") : "";
  };
  const sendLead = (o, ref) => sbPost("leads", { name:clip(o.name, 200), company:o.company ? clip(o.company, 200) : null, email:clip(o.email, 320), interest:clip(o.interest, 300), message:leadText((ref ? ["Reference: " + ref] : []).concat(detailsLine(o.details)).concat(o.lines || [])), source:"site" });
  // What happens next, said after a form is sent: what was received, who replies and when, and what confirms a seat.
  // Written again after a language switch. d: { k, course, date (a session), n, topic }
  function nextText(d){
    const c = d.course && course(d.course), name = c ? c[LANG].t : (String(d.topic || "").length > 80 ? String(d.topic).slice(0, 80).trim() + "…" : d.topic || ""), when = d.date ? dateRange(d.date) : "";
    const what = [name, when].filter(Boolean).join(sep());
    if (d.k === "register") return fill(t(d.n > 1 ? "nx_reg_many" : when ? "nx_reg_held" : "nx_reg"), { what:what, n:d.n });
    if (d.k === "proposal") return fill(t("nx_prop"), { what:what });
    if (d.k === "callback") return t("nx_call");
    if (d.k === "brochure") return t("br_ok");
    return what ? fill(t("nx_enq_about"), { what:what }) : t("nx_enq");
  }
  function sayDone(form){
    const ok = $(".form-ok", form), d = form._done; if (!ok) return;
    if (d && d.k !== "brochure") ok.textContent = nextText(d);
    if (form.dataset.ref) refTag(ok, form.dataset.ref);
  }
  const LIMIT = { name:120, company:160, email:254, phone:24, msg:2000 };
  // At most five enquiries an hour from one browser: enough for a person, not for a script left running.
  const mayType = () => { try { const now = Date.now(), log = JSON.parse(localStorage.getItem("basera_sent") || "[]").filter(x => now - x < 36e5); return log.length < 5 ? log : null; } catch(e){ return []; } };
  const noteSent = log => { try { localStorage.setItem("basera_sent", JSON.stringify(log.concat(Date.now()))); } catch(e){} };
  const val = (form, name) => (form.elements[name] && form.elements[name].value || "").trim();
  // Shared submit handling: validate, send, show the outcome, keep what was typed on failure.
  function wireForm(form, build, after){
    const btn = $("button[type=submit]", form), ok = $(".form-ok", form), err = $(".form-err", form);
    $$("input:not([type=checkbox]):not([type=radio]):not([type=hidden]),textarea", form).forEach(el => { if (!el.maxLength || el.maxLength < 0) el.maxLength = LIMIT[el.name] || (el.tagName === "TEXTAREA" ? 2000 : 200); });
    // A field people never see or reach. Only a script that fills every field writes in it.
    const trap = document.createElement("input");
    trap.type = "text"; trap.name = "website"; trap.tabIndex = -1; trap.autocomplete = "off"; trap.className = "trap"; trap.setAttribute("aria-hidden", "true");
    form.appendChild(trap);
    // Validation messages are written under the field, in the page's language, instead of the browser's own bubbles.
    form.noValidate = true;
    const tels = $$("input[type=tel]", form);
    tels.forEach(el => { el.pattern = "[0-9+\\(\\) \\-]{7,20}"; el.inputMode = "tel"; });
    // Whole numbers are typed in a text box with a number pad: a number box drops digits typed on an Arabic keyboard.
    const ints = $$("input[data-int]", form), mon = form.elements.month;
    ints.forEach(el => { el.inputMode = "numeric"; });
    const digits = () => {
      tels.concat(ints, mon && mon.type === "text" ? [mon] : []).forEach(el => { const v = latinDigits(el.value); if (v !== el.value) el.value = v; });
      ints.forEach(el => { const v = el.value.trim(), n = Number(v), r = el.dataset.int.split("-"); el.setCustomValidity(!v || (/^\d+$/.test(v) && n >= +r[0] && n <= +r[1]) ? "" : "range"); });
    };
    form.addEventListener("change", digits);
    const why = el => { const v = el.validity;
      if (el.name === "month" && !v.valueMissing) return t("v_month");
      if (el.dataset.int && !v.valueMissing) return fill(t("v_int"), { a:el.dataset.int.split("-")[0], b:el.dataset.int.split("-")[1] });
      return t(v.valueMissing ? (el.type === "checkbox" ? "v_check" : "v_need") : v.typeMismatch && el.type === "email" ? "v_email" : v.patternMismatch && el.type === "tel" ? "v_phone" : (v.rangeUnderflow || v.rangeOverflow || v.badInput || v.stepMismatch || v.customError) ? "v_number" : "v_fix"); };
    const mark = el => {
      const bad = !el.checkValidity(), lab = el.closest("label");
      el.setAttribute("aria-invalid", bad ? "true" : "false");
      if (bad && lab) {
        if (!el._err) { el._err = document.createElement("small"); el._err.className = "field-err"; el._err.id = "e" + Math.random().toString(36).slice(2, 8); el.setAttribute("aria-describedby", el._err.id);
          if (lab.classList.contains("check")) lab.insertAdjacentElement("afterend", el._err); else lab.appendChild(el._err); }
        el._err.textContent = why(el);
      } else if (el._err) { el._err.remove(); el._err = null; el.removeAttribute("aria-describedby"); }
      return bad;
    };
    const fields = () => $$("input,select,textarea", form).filter(el => el !== trap && el.willValidate);
    form.addEventListener("input", e => { if (e.target.getAttribute && e.target.getAttribute("aria-invalid") === "true") { digits(); mark(e.target); } });
    form.addEventListener("change", e => { if (e.target.getAttribute && e.target.getAttribute("aria-invalid") === "true") mark(e.target); });
    form.addEventListener("reset", () => fields().forEach(el => { el.removeAttribute("aria-invalid"); if (el._err) { el._err.remove(); el._err = null; } }));
    const wait = document.createElement("div"); wait.className = "form-err"; wait.setAttribute("role", "alert"); err.insertAdjacentElement("afterend", wait);
    form.addEventListener("submit", e => {
      e.preventDefault();
      if (btn.disabled) return;   // one is already on its way
      digits();
      const bad = fields().filter(mark);
      if (bad.length) { bad[0].focus(); return; }
      ok.classList.remove("show"); err.classList.remove("show"); wait.classList.remove("show");
      const log = mayType();
      if (trap.value) { ok.classList.add("show"); form.reset(); return; }
      if (!log) { wait.textContent = t("l_wait"); wait.classList.add("show"); return; }
      btn.disabled = true; btn.classList.add("busy");
      const ref = makeRef(), o = build();
      sendLead(o, ref)
        .then(() => {
          noteSent(log);
          form.dataset.ref = ref; form._done = o.done || null; sayDone(form);
          ok.classList.add("show"); form.reset(); digits();
          if (after) after();
          // The page is not left gliding somewhere else: the confirmation is put in view at once, and again when the page has settled.
          const show = () => ok.scrollIntoView({ block:"nearest", behavior:"instant" });
          ok.focus({ preventScroll:true }); show(); setTimeout(show, 250);
        })
        .catch(() => { err.classList.add("show"); err.scrollIntoView({ block:"nearest", behavior:"instant" }); })
        .finally(() => { btn.disabled = false; btn.classList.remove("busy"); });
    });
  }

  // The reference under a success line. Written again after a language switch, which redraws the line.
  function refTag(ok, ref){
    const old = $(".form-ref", ok); if (old) old.remove();
    const tag = document.createElement("small"); tag.className = "form-ref"; tag.textContent = t("l_ref") + ": " + ref; ok.appendChild(tag);
  }
  const keepRefs = () => $$("form[data-ref]").forEach(f => { const ok = $(".form-ok", f); if (ok && ok.classList.contains("show")) sayDone(f); });

  // The two pop-up forms: a call back, and a quick enquiry. Opened by any [data-open] link.
  // The call-back and quick-enquiry form. head is the pop-up's title row; a form on a page has its own heading beside it.
  function quickForm(box, kind, c, head, note){
    const cb = kind === "callback";
    const f = (name, key, type, req) => "<label><span>" + esc(t(key)) + (req ? " *" : "") + '</span><input name="' + name + '" type="' + type + '"' + (req ? " required" : "") + (type === "tel" ? ' dir="ltr" autocomplete="tel"' : "") + "></label>";
    box.innerHTML = '<form class="form" novalidate>' + (head || "") +
      (c ? '<p class="quick-course"><span class="code">' + c.code + "</span>" + esc(c[LANG].t) + "</p>" : "") +
      f("name", "q_name", "text", true) + f("company", "q_company", "text", false) + f("phone", "q_phone", "tel", cb) + f("email", "q_email", "email", !cb) +
      (cb ? "" : "<label><span>" + esc(t("q_msg")) + ' *</span><textarea name="msg" rows="4" required>' + esc(note || "") + "</textarea></label>") +
      '<label class="check"><input type="checkbox" name="terms" required><span>' + t("q_terms") + " *</span></label>" +
      '<button class="btn btn-primary" type="submit">' + esc(t("q_send")) + "</button>" +
      '<div class="form-ok" role="status" tabindex="-1">' + esc(t("q_ok")) + '</div><div class="form-err" role="alert">' + esc(t("q_err")) + "</div></form>";
    const form = $("form", box);
    wireForm(form, () => ({
      name:val(form, "name"), company:val(form, "company"), email:val(form, "email"),
      interest:(cb ? "Call me back" : "Quick enquiry") + (c ? ": " + c.code + " " + c.en.t : ""),
      details:{ form:cb ? "callback" : "enquiry", course:c && c.code }, done:{ k:cb ? "callback" : "enquiry", course:c && c.code },
      lines:[val(form, "msg"), val(form, "phone") && "Phone: " + val(form, "phone")]
    }));
    return form;
  }
  // The two pop-up forms: a call back, and a quick enquiry. Opened by any [data-open] link; note starts the message.
  function openQuick(kind, code, note){
    const d = $("#quick"), c = course(code), cb = kind === "callback";
    if (!d || !d.showModal) { location.href = "contact.html?type=" + (cb ? "callback" : "enquiry") + (c ? "&course=" + c.code : ""); return; }
    quickForm(d, kind, c, '<header><h2 id="quickTitle">' + esc(t(cb ? "a_callback" : "a_enquiry")) + '</h2><button type="button" class="x" data-close aria-label="' + esc(t("q_close")) + '">&times;</button></header>', note);
    d.onclick = e => { if (e.target === d || e.target.closest("[data-close]")) d.close(); };
    d.showModal();
  }

  // ---------------------------------------------------------------
  // Pages
  // ---------------------------------------------------------------
  const pages = {};
  const quoteCards = list => list.map(q => '<figure class="quote"><blockquote>' + esc(loc(q.quote)) + '</blockquote><span class="quote-ico" aria-hidden="true">' + ICON.quote + "</span><figcaption><b>" + esc(loc(q.name)) + "</b>" + esc(loc(q.company)) + "</figcaption></figure>").join("");

  // A scroll-snap carousel: one page per view, dots to jump, optional autoplay.
  // Safe to call again after a re-render; the listeners are attached once.
  function slider(root, auto){
    const track = $(".slides", root), dots = $(".dots", root), n = track.children.length;
    const rtl = () => document.documentElement.dir === "rtl";
    const at = () => Math.round(Math.abs(track.scrollLeft) / (track.clientWidth || 1));
    const go = i => track.scrollTo({ left:(rtl() ? -1 : 1) * i * track.clientWidth });
    const mark = () => { const k = at();
      $$("button", dots).forEach((b, i) => { if (b.getAttribute("aria-current") !== String(i === k)) b.setAttribute("aria-current", i === k); });
      Array.from(track.children).forEach((sl, i) => sl.classList.toggle("on", i === k)); };
    dots.innerHTML = n > 1 ? Array.from({ length:n }, (x, i) => '<button type="button" aria-label="' + (i + 1) + " / " + n + '"></button>').join("") : "";
    $$("button", dots).forEach((b, i) => b.addEventListener("click", () => go(i)));
    root.setAttribute("data-live", "");
    track.scrollLeft = 0; mark();
    // Auto-advance is driven by the progress animation on the current dot (CSS, dot-fill): when it
    // ends the next slide comes in. CSS pauses it on hover and focus and drops it under reduced
    // motion, so the bar the visitor sees and the timing can never disagree.
    if (auto && n > 1) { root.setAttribute("data-auto", ""); root.style.setProperty("--auto", auto + "ms"); }
    if (root._wired) return;
    root._wired = true;
    dots.addEventListener("animationend", e => { if (e.animationName === "dot-fill" && root.hasAttribute("data-auto")) go((at() + 1) % track.children.length); });
    track.addEventListener("scroll", mark, { passive:true });
  }

  pages.home = function(){
    $("#fieldGrid").innerHTML = CAT.fields.map(f => '<a class="fcard" href="field.html?f=' + f.code + '" draggable="false"><img src="img/fields/' + f.code.toLowerCase() + '.webp" alt="" width="640" height="800" loading="lazy" decoding="async">' +
      '<span class="fcard-code" aria-hidden="true">' + f.code + '</span><span class="fcard-text"><b>' + esc(fname(f)) + "</b><small>" + esc(ncourses(inField(f.code).length)) + '</small></span><span class="fcard-go" aria-hidden="true">' + svg('<path d="M5 12h14M13 6l6 6-6 6"/>') + "</span></a>").join("");
    calLoad().then(calBand);

    $("#numbers").innerHTML = [[CAT.courses.length, "nm_courses"], [CAT.fields.length, "nm_fields"], [CAT.courses.filter(c => c.cert).length, "nm_cert"], [4, "nm_levels"], [3, "nm_formats"], [2, "nm_langs"]]
      .map(n => '<div class="num"><b>' + n[0] + "</b><span>" + esc(t(n[1])) + "</span></div>").join("");
    if (CFG.homeImage) $("#numbersArt").innerHTML = '<img src="' + esc(CFG.homeImage) + '" alt="" width="438" height="900" loading="lazy" decoding="async">';

    $("#bodyWall").innerHTML = bodyTiles();
    $("#cityGrid").innerHTML = cityTiles();
    // The banners at the top: the slider turns them, and the photograph behind follows the banner in view.
    const stage = $("#stageSlider"), photos = $$("#stagePhotos img");
    slider(stage, 7000);
    const paint = () => { const k = $$(".stage-banner", stage).findIndex(b => b.classList.contains("on")); photos.forEach((im, i) => im.classList.toggle("on", i === Math.max(0, k))); };
    paint();
    // The call-back form on the page. It is left alone once someone has typed in it or sent it.
    const box = $("#callbackBox"), old = $("form", box);
    if (!old || (!old.dataset.ref && !$$("input:not([type=checkbox])", old).some(el => el.value))) quickForm(box, "callback", null, "", "");

    const qt = data("testimonials") || [], track = $("#homeQuotes");
    $("#homeTestimonials").hidden = !qt.length;
    track.innerHTML = quoteCards(qt);
    $("#homeQuotesTag").innerHTML = sampleTag("testimonials");
    if (pages.home.wired) return;
    pages.home.wired = true;
    $(".slides", stage).addEventListener("scroll", paint, { passive:true });
    const step = dir => track.scrollBy({ left:dir * (document.documentElement.dir === "rtl" ? -1 : 1) * track.clientWidth });
    $("#quotesPrev").addEventListener("click", () => step(-1));
    $("#quotesNext").addEventListener("click", () => step(1));
  };

  pages.courses = function(){
    const state = pages.courses.state || (pages.courses.state = { q:qs.get("q") || "", field:qs.get("field") || "", level:qs.get("level") || "", cert:qs.get("cert") === "1", view:qs.get("view") === "name" ? "name" : "field", city:qs.get("city") || "", when:qs.get("when") || "" });
    if (!CITIES.some(c => c.id === state.city)) state.city = "";
    if (!["30", "90", "999"].includes(state.when)) state.when = "";
    if (state.field && !field(state.field)) state.field = "";
    if (!LV[state.level]) state.level = "";
    const f = state.field ? field(state.field) : null;

    $("#listTitle").textContent = state.q ? t("l_results") : f ? fname(f) : state.cert ? t("l_cert") : t("l_all");
    $("#listLead").textContent = f ? fblurb(f) : state.cert ? t("l_cert_p") : fill(t("l_all_p"), { n:CAT.courses.length });
    $("#crumbHere").textContent = f ? fname(f) : state.cert ? t("l_cert") : t("l_all");
    document.title = (f ? fname(f) : t("l_all")) + " | " + t("brand");

    $("#fieldNav").innerHTML = '<a href="courses.html"' + (!f ? ' class="on"' : "") + ' data-field=""><span class="code">' + CAT.courses.length + "</span>" + esc(t("l_all")) + "</a>" +
      CAT.fields.map(x => '<a href="courses.html?field=' + x.code + '" data-field="' + x.code + '"' + (f === x ? ' class="on"' : "") + '><span class="code">' + x.code + "</span>" + esc(fname(x)) + "<small>" + inField(x.code).length + "</small></a>").join("");
    const fs = $("#fField"), ls = $("#fLevel"), q = $("#fQuery"), cb = $("#fCert");
    fs.innerHTML = fieldOptions(); ls.innerHTML = levelOptions();
    // Location and dates filter on published dates, so they show only while there are some.
    const cs = $("#fCity"), ws = $("#fWhen"), dated = upcoming().length > 0;
    cs.innerHTML = cityOptions(); ws.innerHTML = whenOptions(); cs.value = state.city; ws.value = state.when;
    $("#fCityBox").hidden = $("#fWhenBox").hidden = !dated && !state.city && !state.when;
    fs.value = state.field; ls.value = state.level; cb.checked = state.cert; if (document.activeElement !== q) q.value = state.q;
    $$("input[name=view]").forEach(r => { r.checked = r.value === state.view; });

    const list = pickCourses(findCourses(state.q), state).filter(c => (!f || fcode(c) === f.code) && (!state.cert || c.cert));
    $("#listCount").textContent = ncourses(list.length);
    let html = "";
    if (!list.length) html = '<div class="empty"><p>' + esc(t("l_none")) + '</p><button class="btn btn-line" type="button" id="clearFilters">' + esc(t("l_clear")) + "</button></div>";
    else if (state.view === "name") html = '<div class="ccards">' + list.slice().sort((a, b) => a[LANG].t.localeCompare(b[LANG].t, LANG)).map(card).join("") + "</div>";
    else if (f || state.q) html = rowHead() + list.map(row).join("");
    else html = CAT.fields.map(x => {
      const rows = list.filter(c => fcode(c) === x.code);
      return rows.length ? '<section class="group"><h2><span class="code">' + x.code + '</span><a href="courses.html?field=' + x.code + '">' + esc(fname(x)) + "</a><small>" + esc(ncourses(rows.length)) + "</small></h2>" + rowHead() + rows.map(row).join("") + "</section>" : "";
    }).join("");
    $("#courseList").innerHTML = html;

    if (pages.courses.wired) return;
    pages.courses.wired = true;
    const sync = () => {
      const p = new URLSearchParams();
      if (state.q) p.set("q", state.q); if (state.field) p.set("field", state.field); if (state.level) p.set("level", state.level); if (state.cert) p.set("cert", "1"); if (state.view === "name") p.set("view", "name"); if (state.city) p.set("city", state.city); if (state.when) p.set("when", state.when);
      history.replaceState(null, "", "courses.html" + (p.toString() ? "?" + p : ""));
      pages.courses();
    };
    q.addEventListener("input", () => { state.q = q.value.trim(); if (state.q) state.field = ""; sync(); });   // a search looks across every field
    fs.addEventListener("change", () => { state.field = fs.value; sync(); });
    ls.addEventListener("change", () => { state.level = ls.value; sync(); });
    cb.addEventListener("change", () => { state.cert = cb.checked; sync(); });
    cs.addEventListener("change", () => { state.city = cs.value; sync(); });
    ws.addEventListener("change", () => { state.when = ws.value; sync(); });
    $$("input[name=view]").forEach(r => r.addEventListener("change", () => { state.view = r.value; sync(); }));
    $("#filters").addEventListener("submit", e => e.preventDefault());
    $("#fieldNav").addEventListener("click", e => {
      const a = e.target.closest("a[data-field]"); if (!a) return;
      e.preventDefault(); state.field = a.dataset.field; state.q = ""; q.value = ""; sync();
      $("#listTitle").scrollIntoView({ block:"start" });
    });
    $("#courseList").addEventListener("click", e => {
      if (!e.target.closest("#clearFilters")) return;
      state.q = ""; state.field = ""; state.level = ""; state.cert = false; state.city = ""; state.when = ""; q.value = ""; sync();
    });
  };

  pages.categories = function(){
    $("#catGrid").innerHTML = fieldCats();
  };

  pages.course = function(){
    const out = $("#coursePage"), c = course(qs.get("code"));
    if (!c) {
      out.innerHTML = '<div class="panel empty"><h1>' + esc(t("c_missing_h")) + "</h1><p>" + esc(t("c_missing_p")) + '</p><a class="btn btn-dark" href="courses.html">' + esc(t("c_missing_a")) + "</a></div>";
      return;
    }
    const x = c[LANG], f = fieldOf(c), sibs = inField(f.code).filter(s => s !== c), dates = sessionsFor(c.code);
    // Reviews are shown once Bassera has entered some for this course; the rating is their average.
    const reviews = (data("reviews") || []).filter(r => isSample("reviews") || r.course === c.code), stars = courseRating(c);
    const active = pages.course.tab || ({ "#outline":"outline", "#certification":"certification", "#fees":"fees", "#questions":"questions", "#reviews":"reviews" }[location.hash]) || "overview";
    const wa = CFG.whatsapp ? "https://wa.me/" + esc(CFG.whatsapp) + "?text=" + encodeURIComponent(fill(t("c_adv_wa_msg"), { c:c.code + " " + x.t })) : "";
    const adviser = CFG.adviser && loc(CFG.adviser.name) ? "<p><b>" + esc(loc(CFG.adviser.name)) + "</b>" + (loc(CFG.adviser.role) ? "<br>" + esc(loc(CFG.adviser.role)) : "") + "</p>" : "";
    document.title = c.code + " " + x.t + " | " + t("brand");
    const canon = document.querySelector('link[rel="canonical"]');
    if (canon) canon.href = canon.href.split("?")[0] + "?code=" + c.code;
    const li = a => a.map(s => "<li>" + esc(s) + "</li>").join("");
    const tabs = [["overview", "c_overview"], ["outline", "c_covers"]].concat(c.cert ? [["certification", "c_cert"]] : [], [["fees", "c_fees"], ["questions", "c_qs"]], reviews.length ? [["reviews", "c_reviews"]] : []);
    const panel = (id, body) => '<section class="panel tabpanel" id="' + id + '" role="tabpanel" aria-labelledby="tab-' + id + '"' + (id === active ? "" : " hidden") + ">" + body + "</section>";
    out.innerHTML =
      '<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">' + esc(t("bc_home")) + '</a><a href="courses.html">' + esc(t("bc_courses")) + '</a><a href="courses.html?field=' + f.code + '">' + esc(fname(f)) + '</a><span aria-current="page">' + c.code + "</span></nav>" +
      '<header class="banner course-banner">' +
        '<p class="banner-code"><span class="code">' + c.code + "</span>" + esc(fname(f)) + (c.cert ? '<span class="tag">' + esc(t("c_cert_tag")) + "</span>" : "") + "</p>" +
        "<h1>" + esc(x.t) + "</h1>" +
        '<p class="banner-lead"><b>' + esc(t("c_why")) + "</b> " + esc(x.who) + ".</p>" +
        '<dl class="facts wide">' + [[t("c_dur"), esc(dur(c))], [t("c_level"), level(c)], [t("c_lang"), esc(t("hf3_v"))], [t("cf_format"), esc(t("cf_format_v"))], [t("cf_city"), esc(t("ft_riyadh"))],
          [t("cf_next"), esc(dates.length ? dateRange(dates[0]) : t("cf_ask"))], [t("h_price"), esc(price(c.p))]].concat(stars ? [[t("c_rating"), '<span class="stars" aria-hidden="true">★</span> ' + esc(fill(t("c_rating_v"), { r:stars.r }))]] : []).map(x => "<div><dt>" + esc(x[0]) + "</dt><dd>" + x[1] + "</dd></div>").join("") + "</dl>" +
      "</header>" +
      '<div class="actions panel"><a class="btn btn-line" href="proposal.html?course=' + c.code + '">' + esc(t("a_inhouse")) + '</a><a class="btn btn-line" href="contact.html?course=' + c.code + '" data-open="enquiry" data-course="' + c.code + '">' + esc(t("a_enquiry")) + '</a><button class="btn btn-line" type="button" data-print>' + esc(t("a_brochure")) + '</button><a class="btn btn-line" href="contact.html?type=callback&course=' + c.code + '" data-open="callback" data-course="' + c.code + '">' + esc(t("a_callback")) + '</a><a class="btn btn-primary" href="register.html?course=' + c.code + '">' + esc(t("a_book")) + "</a></div>" +
      '<div class="tabs" role="tablist" aria-label="' + esc(x.t) + '">' + tabs.map(tb => '<button type="button" role="tab" id="tab-' + tb[0] + '" aria-controls="' + tb[0] + '" aria-selected="' + (tb[0] === active) + '"' + (tb[0] === active ? "" : ' tabindex="-1"') + ">" + esc(t(tb[1])) + "</button>").join("") + "</div>" +
      '<div class="course-grid"><div>' +
        panel("overview", "<h2>" + esc(t("c_method_h")) + "</h2><p>" + esc(t("c_method")) + "</p>" +
          "<h2>" + esc(t("c_can")) + "</h2><p>" + esc(t("c_can_p")) + '</p><ol class="outcomes">' + li(x.can) + "</ol>" +
          "<h2>" + esc(t("c_who")) + "</h2><p>" + esc(x.who) + ".</p>") +
        panel("outline", "<h2>" + esc(t("c_covers")) + '</h2><ul class="topics">' + li(x.covers) + "</ul>") +
        (c.cert ? panel("certification", "<h2>" + esc(t("c_cert")) + "</h2><p>" + esc(t("c_cert_note")) + "</p>") : "") +
        panel("fees", "<h2>" + esc(t("c_fees")) + '</h2><dl class="fees">' +
          "<div><dt>" + esc(t("c_open")) + "</dt><dd>" + esc(fill(t("c_open_v"), { p:money(c.p) })) + "</dd></div>" +
          "<div><dt>" + esc(t("c_ih")) + "</dt><dd>" + esc(fill(t("c_ih_v"), { a:money(c.ih[0]), b:money(c.ih[1]) })) + "</dd></div>" +
          "<div><dt>" + esc(t("c_cohort")) + "</dt><dd>" + esc(t("c_cohort_v")) + "</dd></div>" +
          "<div><dt>" + esc(t("c_format")) + "</dt><dd>" + esc(t("c_format_v")) + "</dd></div>" +
          "<div><dt>" + esc(t("c_dur")) + "</dt><dd>" + esc(dur(c)) + "</dd></div></dl>" +
          "<h2>" + esc(t("c_dates")) + sampleTag("sessions") + "</h2>" +
          (dates.length
            ? '<div class="modes" role="group" aria-label="' + esc(t("c_modes")) + '">' + [["all", "c_mode_all"], ["classroom", "fm_classroom"], ["online", "fm_online"], ["blended", "fm_blended"], ["inhouse", "lfh_4"]].map((m, i) => '<button type="button" data-mode="' + m[0] + '" aria-pressed="' + (i === 0) + '">' + esc(t(m[1])) + "</button>").join("") + "</div>" +
              '<div class="dates" id="courseDates">' + dates.map(s => dateRow(s, false)).join("") + "</div>" +
              '<p class="mode-note" id="modeNone" hidden>' + esc(t("c_mode_none")) + "</p>" +
              '<div class="mode-note" id="modeInhouse" hidden><p>' + esc(t("c_team_p")) + '</p><a class="btn btn-dark" href="proposal.html?course=' + c.code + '">' + esc(t("a_inhouse")) + "</a></div>"
            : "<p>" + esc(t("c_nodates")) + '</p><a class="btn btn-dark" href="register.html?course=' + c.code + '">' + esc(t("a_book")) + "</a>") +
          '<p class="suggest"><a href="contact.html?course=' + c.code + '" data-open="enquiry" data-course="' + c.code + '" data-note="c_suggest_msg">' + esc(t("c_suggest")) + "</a></p>" +
          '<p class="note">' + esc(t("c_note")) + "</p>") +
        panel("questions", "<h2>" + esc(t("c_qs")) + "</h2>" + qaList([[t("cq1"), x.who + "."], [t("cq2"), fill(t("ca2"), { d:dur(c), p:money(c.p) })], [t("cq3"), t("c_method")], [t("cq4"), c.cert ? t("c_cert_note") : t("ca4")], [t("cq5"), t("c_team_p")], [t("cq6"), t("ca6")]])) +
        (reviews.length ? panel("reviews", "<h2>" + esc(t("c_reviews_h")) + sampleTag("reviews") + "</h2>" + (stars ? '<p class="rating"><span class="stars" aria-hidden="true">★</span> ' + esc(fill(t("c_rating_n"), { r:stars.r, n:stars.n })) + "</p>" : "") + '<div class="quotes">' + quoteCards(reviews) + "</div>") : "") +
      "</div><aside>" +
        '<section class="panel adviser"><h2>' + esc(t("c_adv_h")) + "</h2>" + adviser + "<p>" + esc(t("c_adv_p")) + "</p><ul>" +
          (CFG.contactPhone ? '<li><a href="tel:' + esc(CFG.contactPhoneHref || CFG.contactPhone) + '" dir="ltr">' + esc(CFG.contactPhone) + "</a></li>" : "") +
          (CFG.contactEmail ? '<li><a href="mailto:' + esc(CFG.contactEmail) + '">' + esc(CFG.contactEmail) + "</a></li>" : "") + "</ul>" +
          (wa ? '<a class="btn btn-dark" href="' + wa + '" target="_blank" rel="noopener">' + esc(t("c_adv_wa")) + "</a>" : "") +
          '<a class="btn btn-line" href="contact.html?type=callback&course=' + c.code + '" data-open="callback" data-course="' + c.code + '">' + esc(t("a_callback")) + "</a></section>" +
        '<section class="panel team"><h2>' + esc(t("c_team_h")) + "</h2><p>" + esc(t("c_team_p")) + '</p><a class="btn btn-dark" href="proposal.html?course=' + c.code + '">' + esc(t("a_inhouse")) + "</a></section>" +
        '<section class="panel more"><h2>' + esc(t("c_more")) + '</h2><div class="more-list">' + sibs.map(s => '<a href="' + courseUrl(s) + '"><span class="code">' + s.code + "</span>" + esc(s[LANG].t) + "</a>").join("") + "</div></section>" +
      "</aside></div>" +
      '<div class="cta-bar"><a class="btn btn-line" href="contact.html?course=' + c.code + '" data-open="enquiry" data-course="' + c.code + '">' + esc(t("a_enquiry")) + '</a><a class="btn btn-primary" href="register.html?course=' + c.code + '">' + esc(t("a_book")) + "</a></div>";
    document.body.classList.add("has-cta-bar");

    // Choosing how to attend narrows the dates to that format; in-house has no dates, so it shows the way to ask.
    const modes = $$("[data-mode]", out), rows = $$("#courseDates .date", out);
    modes.forEach(b => b.addEventListener("click", () => {
      const m = b.dataset.mode; let n = 0;
      modes.forEach(o => o.setAttribute("aria-pressed", o === b));
      rows.forEach(r => { r.hidden = m !== "all" && r.dataset.format !== m; if (!r.hidden) n++; });
      $("#modeInhouse").hidden = m !== "inhouse"; $("#modeNone").hidden = m === "inhouse" || n > 0;
    }));
    const btns = $$("[role=tab]", out);
    const select = (id, focus) => {
      pages.course.tab = id;
      btns.forEach(b => { const on = b.getAttribute("aria-controls") === id; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
      $$(".tabpanel", out).forEach(p => { p.hidden = p.id !== id; });
    };
    btns.forEach((b, i) => {
      b.addEventListener("click", () => select(b.getAttribute("aria-controls")));
      b.addEventListener("keydown", e => {
        const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!step) return;
        const next = btns[(i + (LANG === "ar" ? -step : step) + btns.length) % btns.length];
        select(next.getAttribute("aria-controls"), true);
      });
    });
  };

  // Questions that open and close: a question with its answer under it.
  const qaList = pairs => pairs.map(x => '<details class="cq"><summary>' + esc(x[0]) + "</summary><p>" + esc(x[1]) + "</p></details>").join("");
  // One published date as a row: when, what or how, where, and the way to register.
  const dateRow = (s, withCourse) => { const c = course(s.course);
    return '<div class="date" data-format="' + esc(s.format) + '"><b>' + esc(dateRange(s)) + "</b>" + (withCourse ? '<a class="date-course" href="' + courseUrl(c) + '">' + esc(c[LANG].t) + "</a>" : "") + "<span>" + esc(t("fm_" + s.format)) + "</span><span>" + esc(t("lg_" + s.lang)) + "</span>" + (withCourse ? "" : "<span>" + esc(venue(s)) + "</span>") +
      '<a class="btn btn-dark" href="register.html?course=' + c.code + "&date=" + s.start + '">' + esc(t("a_book")) + "</a></div>"; };

  // Landing pages: one field, one awarding body or one location. With no choice in the address the page lists them all.
  const LP_KEY = { field:"f", body:"b", city:"c" };
  function landing(kind){
    const out = $("#lpOut"), page = kind + ".html", id = (qs.get(LP_KEY[kind]) || "").trim();
    const item = !id ? null : kind === "field" ? field(id.toUpperCase()) : kind === "body" ? liveBodies().find(b => b.id === id.toLowerCase()) : CITIES.find(c => c.id === id.toLowerCase());
    if (id && !item) { location.replace(page); return; }
    const all = t("lp_" + kind), home = '<a href="index.html">' + esc(t("bc_home")) + "</a>";
    if (!item) {
      $("#lpCrumbs").innerHTML = home + '<span aria-current="page">' + esc(all) + "</span>";
      $("#lpTitle").textContent = all; $("#lpLead").textContent = t("lpl_" + kind); $("#lpCta").innerHTML = "";
      document.title = all + " | " + t("brand");
      out.innerHTML = kind === "field" ? '<div class="cats">' + fieldCats() + "</div>" : kind === "body" ? '<div class="wall">' + bodyTiles() + "</div>" : '<div class="citygrid">' + cityTiles() + "</div>";
      return;
    }
    const st = landing.state || (landing.state = { level:"", when:"", field:"", all:false });
    const name = kind === "field" ? fname(item) : kind === "body" ? item.name : loc(item);
    const title = kind === "field" ? name : kind === "body" ? fill(t("lp_body_h"), { b:name }) : item.online ? t("lp_online_h") : fill(t("lp_city_h"), { c:name });
    const lead = kind === "field" ? fblurb(item) : kind === "body" ? fill(t("lp_body_lead"), { x:item.exams.map(x => x[0]).join(sep()) }) : item.online ? t("lp_online_lead") : fill(t(item.open ? "lp_city_open" : "lp_city_ih"), { c:name });
    const scope = kind === "field" ? inField(item.code) : kind === "body" ? bodyCourses(item) : CAT.courses;
    $("#lpCrumbs").innerHTML = home + '<a href="' + page + '">' + esc(all) + '</a><span aria-current="page">' + esc(name) + "</span>";
    $("#lpTitle").textContent = title; $("#lpLead").textContent = lead;
    document.title = title + " | " + t("brand");
    const canon = document.querySelector('link[rel="canonical"]');
    if (canon) canon.href = canon.href.split("?")[0] + "?" + LP_KEY[kind] + "=" + (kind === "field" ? item.code : item.id);
    $("#lpCta").innerHTML = '<a class="btn btn-primary" href="#lpFinder">' + esc(t("lp_a1")) + '</a><a class="btn btn-light" href="proposal.html">' + esc(t("lp_a2")) + '</a><a class="btn btn-light" href="contact.html?type=callback" data-open="callback">' + esc(t("lp_a3")) + "</a>";

    // The certificates: a field shows the bodies that examine in it, a body shows its exams with the course for each.
    const bodies = kind === "field" ? liveBodies().filter(b => bodyCourses(b).some(c => fcode(c) === item.code)) : [];
    const exams = kind === "field"
      ? (bodies.length ? '<section class="panel"><h2>' + esc(t("lp_exams")) + '</h2><div class="wall">' + bodyTiles(bodies) + "</div></section>" : "")
      : kind === "body" ? '<section class="panel"><h2>' + esc(t("lp_exams_b")) + '</h2><ul class="lp-exams">' + item.exams.map(x => '<li><b dir="ltr">' + esc(x[0]) + "</b><span>" + esc(fill(t("lp_exam_by"), { b:item.full })) + '</span><a href="' + courseUrl(course(x[1])) + '">' + esc(course(x[1])[LANG].t) + "</a></li>").join("") + '</ul><p class="note">' + esc(t("c_cert_note")) + "</p></section>" : "";

    // A location shows its published dates first.
    const here = kind === "city" ? upcoming().filter(s => inCity(s, item)).sort((a, b) => a.start < b.start ? -1 : 1).slice(0, 12) : [];
    const dates = kind !== "city" ? "" : '<section class="panel"><h2>' + esc(item.online ? t("lp_dates_online") : fill(t("lp_dates"), { c:name })) + sampleTag("sessions") + "</h2>" +
      (here.length ? '<div class="dates lp-dates">' + here.map(s => dateRow(s, true)).join("") + '</div><p class="lp-more"><a class="btn btn-line" href="calendar.html">' + esc(t("cb_all")) + "</a></p>"
        : "<p>" + esc(t("lp_dates_none")) + '</p><p class="lp-more"><a class="btn btn-dark" href="contact.html" data-open="enquiry">' + esc(t("cal_none_a")) + '</a><a class="btn btn-line" href="proposal.html">' + esc(t("cal_none_b")) + "</a></p>") + "</section>";

    // The finder: the courses of this page, narrowed by field, level and date where that helps.
    const list = pickCourses(scope, { level:st.level, when:kind === "city" ? "" : st.when, city:"" }).filter(c => !st.field || fcode(c) === st.field);
    const shown = st.all ? list : list.slice(0, 8);
    const sel = (key, label, options) => "<label><span>" + esc(t(label)) + '</span><select data-lp="' + key + '">' + options + "</select></label>";
    const filters = scope.length > 4 ? '<form class="filters lp-filters">' + (kind === "city" ? sel("field", "f_field", fieldOptions()) : "") + sel("level", "f_level", levelOptions()) + (kind !== "city" && upcoming().some(s => scope.some(c => c.code === s.course)) ? sel("when", "f_when", whenOptions()) : "") + "</form>" : "";
    const finder = '<section class="panel" id="lpFinder"><div class="panel-head"><h2>' + esc(t("lp_find")) + '</h2><p class="muted">' + esc(ncourses(list.length)) + "</p></div>" + filters +
      (list.length ? '<div class="ccards">' + shown.map(card).join("") + "</div>" : '<div class="empty"><p>' + esc(t("l_none")) + '</p><button class="btn btn-line" type="button" data-lp-clear>' + esc(t("l_clear")) + "</button></div>") +
      (list.length > shown.length ? '<p class="lp-more"><button class="btn btn-line" type="button" data-lp-all>' + esc(fill(t("lp_all"), { n:ncourses(list.length) })) + "</button></p>" : "") + "</section>";

    const formats = '<section class="panel"><h2>' + esc(t("lp_formats")) + '</h2><div class="lp-cards">' + [1, 2, 3, 4].map(i => "<div><h3>" + esc(t("lfh_" + i)) + "</h3><p>" + esc(t("lfp_" + i)) + "</p></div>").join("") + "</div></section>";
    const steps = '<section class="panel"><h2>' + esc(t("lp_steps")) + "</h2><p>" + esc(t("lp_steps_p")) + '</p><ol class="lp-steps">' + [1, 2, 3, 4].map(i => "<li><b>" + esc(t("lsh_" + i)) + "</b><span>" + esc(t("lsp_" + i)) + "</span></li>").join("") + '</ol><a class="btn btn-dark" href="proposal.html">' + esc(t("a_inhouse")) + "</a></section>";
    const questions = '<section class="panel"><h2>' + esc(t("lp_qs")) + "</h2>" + qaList(HELP_Q.map(n => [t("q" + n), t("a" + n)])) + '<p class="lp-more"><a class="btn btn-line" href="faq.html">' + esc(t("lp_more_q")) + "</a></p></section>";
    const others = kind === "field" ? CAT.fields.filter(f => f !== item).map(f => ["field.html?f=" + f.code, fname(f)]) : kind === "body" ? liveBodies().filter(b => b.id !== item.id).map(b => ["body.html?b=" + b.id, b.name]) : CITIES.filter(c => c !== item).map(c => ["city.html?c=" + c.id, loc(c)]);
    const more = '<section class="panel"><h2>' + esc(t("lpo_" + kind)) + '</h2><div class="lp-links">' + others.map(o => '<a href="' + o[0] + '">' + esc(o[1]) + "</a>").join("") + "</div></section>";
    out.innerHTML = exams + dates + finder + formats + steps + questions + more;
    $$("[data-lp]", out).forEach(el => { el.value = st[el.dataset.lp]; });

    if (landing.wired) return;
    landing.wired = true;
    const again = () => { const y = scrollY; landing(kind); scrollTo({ top:y, behavior:"instant" }); };
    out.addEventListener("change", e => { const k = e.target.dataset && e.target.dataset.lp; if (!k) return; st[k] = e.target.value; again(); const el = $('[data-lp="' + k + '"]', out); if (el) el.focus(); });
    out.addEventListener("submit", e => e.preventDefault());
    out.addEventListener("click", e => {
      if (e.target.closest("[data-lp-all]")) { st.all = true; again(); }
      if (e.target.closest("[data-lp-clear]")) { st.level = ""; st.when = ""; st.field = ""; again(); }
    });
  }
  pages.field = () => landing("field");
  pages.body = () => landing("body");
  pages.city = () => landing("city");

  pages.find = function(){
    const fs = $("#fdField"), ls = $("#fdLevel"), keepF = fs.value, keepL = ls.value;
    fs.innerHTML = fieldOptions(); ls.innerHTML = levelOptions(); fs.value = keepF; ls.value = keepL;
    const run = () => {
      const q = $("#fdTopic").value.trim(), cert = $("#fdCert").checked, out = $("#fdOut");
      if (!fs.value && !ls.value && !q && !cert) { out.innerHTML = '<p class="empty">' + esc(t("fd_prompt")) + "</p>"; return; }
      const list = findCourses(q).filter(c => (!fs.value || fcode(c) === fs.value) && (!ls.value || c.lv === ls.value) && (!cert || c.cert));
      out.innerHTML = '<div class="panel-head"><h2>' + esc(ncourses(list.length)) + "</h2></div>" + (list.length ? rowHead() + list.map(row).join("") : '<p class="empty">' + esc(t("l_none")) + "</p>");
    };
    if (pages.find.ran) run();
    if (pages.find.wired) return;
    pages.find.wired = true;
    $("#fdForm").addEventListener("submit", e => { e.preventDefault(); pages.find.ran = true; run(); $("#fdOut").scrollIntoView({ block:"nearest" }); });
  };

  // The registration form: a course, then the person registering and the participants.
  pages.register = function(){
    const fs = $("#rField"), cs = $("#rCourse"), sum = $("#rSummary"), people = $("#rPeople");
    const wanted = pages.register.wired ? cs.value : String(qs.get("course") || "").toUpperCase();
    const start = course(wanted);
    const keepField = pages.register.wired ? fs.value : (start ? fcode(start) : "");
    fs.innerHTML = fieldOptions(); fs.value = keepField;
    const fillCourses = keep => { cs.innerHTML = courseOptions(t("r_pick"), fs.value); cs.value = course(keep) && (!fs.value || fcode(course(keep)) === fs.value) ? course(keep).code : ""; };
    const summary = () => {
      const c = course(cs.value);
      if (!c) { sum.innerHTML = ""; return; }
      const dates = sessionsFor(c.code), pick = qs.get("date");
      sum.innerHTML = '<dl class="facts light"><div><dt>' + esc(t("c_dur")) + "</dt><dd>" + esc(dur(c)) + "</dd></div><div><dt>" + esc(t("c_level")) + "</dt><dd>" + level(c) + "</dd></div><div><dt>" + esc(t("h_price")) + "</dt><dd>" + esc(price(c.p)) + "</dd></div></dl>" +
        (dates.length ? "<h3>" + esc(t("c_dates")) + sampleTag("sessions") + '</h3><div class="dates pick">' + dates.map(s => '<label class="date"><input type="radio" name="session" value="' + esc(sessionLabelEn(s)) + '" data-id="' + esc(s.id || "") + '" data-start="' + esc(s.start) + '"' + (s.start === pick ? " checked" : "") + "><b>" + esc(dateRange(s)) + "</b><span>" + esc(t("fm_" + s.format)) + "</span><span>" + esc(t("lg_" + s.lang)) + "</span>" + "<span>" + esc(venue(s)) + "</span>" + "</label>").join("") + "</div>" : '<p class="muted">' + esc(t("c_nodates")) + "</p>");
    };
    fillCourses(wanted); summary();
    $$(".person", people).forEach((p, i) => relabel(p, i));
    if (pages.register.wired) { pages.register.room(); return; }
    pages.register.wired = true;
    fs.addEventListener("change", () => { fillCourses(cs.value); summary(); });
    cs.addEventListener("change", summary);
    // Past this many names the list would not fit in one enquiry, and a group that size is an in-house course.
    const MAX_PEOPLE = 20, add = $("#rAdd");
    const room = () => {
      const full = people.children.length >= MAX_PEOPLE;
      add.hidden = full;
      let note = $("#rFull");
      if (full && !note) { note = document.createElement("p"); note.id = "rFull"; note.className = "muted"; add.insertAdjacentElement("afterend", note); }
      if (note) { note.hidden = !full; note.innerHTML = esc(t("rg_max")) + ' <a href="proposal.html">' + esc(t("a_inhouse")) + "</a>"; }
    };
    pages.register.room = room;
    add.addEventListener("click", () => {
      if (people.children.length >= MAX_PEOPLE) return;
      const p = document.createElement("fieldset"); p.className = "person"; people.appendChild(p); relabel(p, people.children.length - 1);
      $("input", p).focus(); room();
    });
    people.addEventListener("click", e => { const b = e.target.closest("[data-remove]"); if (b) { b.closest(".person").remove(); $$(".person", people).forEach((p, i) => relabel(p, i)); room(); add.focus(); } });
    const form = $("#regForm");
    // The preferred month cannot be in the past. Browsers without a month picker show a text box, so the form is spelled out.
    const mon = form.elements.month, now = new Date();
    if (mon) { mon.min = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0"); mon.pattern = "\\d{4}-(0[1-9]|1[0-2])"; mon.placeholder = "YYYY-MM"; }
    wireForm(form, () => {
      const c = course(cs.value), chosen = $("input[name=session]:checked", form);
      const ps = $$(".person", people).map(p => $$("input", p).map(i => i.value.trim())).filter(p => p[0] || p[1]);
      const fmt = form.elements.format, seats = ps.length || 1;
      const picked = chosen && sessionsFor(c.code).find(s => s.start === chosen.dataset.start && (s.id || "") === chosen.dataset.id);
      return {
        // One person on a public date is an individual booking; a group gets an offer for the company.
        details:{ form:"register", course:c.code, date:chosen && chosen.dataset.id, start:chosen && chosen.dataset.start, month:chosen ? "" : val(form, "month"), seats:seats, kind:seats > 1 ? "company" : "individual" },
        done:{ k:"register", course:c.code, date:picked || (chosen ? { start:chosen.dataset.start } : null), n:seats },
        name:val(form, "first") + " " + val(form, "last"), company:val(form, "company"), email:val(form, "email"),
        interest:"Registration: " + c.code + " " + c.en.t,
        lines:["Attendance: " + enOf(fmt.options[fmt.selectedIndex]), val(form, "month") && "Preferred month: " + val(form, "month"), chosen && "Chosen date: " + chosen.value,
          "Registered by: " + [val(form, "jobtitle"), val(form, "phone"), val(form, "city")].filter(Boolean).join(", "),
          val(form, "msg") && "Note: " + val(form, "msg"),
          ps.length ? "Participants (" + ps.length + "):" : "Participants: the person registering"].concat(ps.map((p, i) => (i + 1) + ". " + p[0] + " " + p[1] + (p[2] ? ", " + p[2] : "") + (p[3] ? ", " + p[3] : "")))
      };
    }, () => { people.innerHTML = ""; fillCourses(""); summary(); room(); });
  };
  const sessionLabelEn = s => [s.start + (s.end && s.end !== s.start ? " to " + s.end : ""), EN["fm_" + s.format], EN["lg_" + s.lang], s.place && s.place.en !== EN["fm_" + s.format] ? s.place.en : ""].filter(Boolean).join(", ");
  function relabel(p, i){
    const old = $$("input", p).map(x => x.value);
    const f = (key, type, n) => "<label><span>" + esc(t(key)) + '</span><input type="' + type + '" value="' + esc(old[n] || "") + '"' + (n < 2 ? " required" : "") + ' maxlength="' + [40, 40, 60, 120][n] + '"></label>';
    p.innerHTML = "<legend>" + esc(t("r_participant")) + " " + (i + 1) + '</legend><div class="frow">' + f("r_first", "text", 0) + f("r_last", "text", 1) + '</div><div class="frow">' + f("r_title", "text", 2) + f("r_email", "email", 3) + '</div><button type="button" class="linkish" data-remove>' + esc(t("r_remove")) + "</button>";
  }

  pages.proposal = function(){
    const cs = $("#pCourse"), keep = pages.proposal.wired ? cs.value : String(qs.get("course") || "").toUpperCase();
    cs.innerHTML = courseOptions(t("r_other")); cs.value = course(keep) ? keep : "";
    // Without a catalogue course the request must still say what the training is about.
    const topic = () => need($("#propForm").elements.topic, !cs.value);
    topic();
    if (pages.proposal.wired) return;
    pages.proposal.wired = true;
    cs.addEventListener("change", topic);
    const form = $("#propForm"), pick = name => { const s = form.elements[name]; return enOf(s.options[s.selectedIndex]); };
    wireForm(form, () => {
      const c = course(cs.value);
      return {
        name:val(form, "first") + " " + val(form, "last"), company:val(form, "company"), email:val(form, "email"),
        interest:"In-house proposal: " + (c ? c.code + " " + c.en.t : val(form, "topic") || "topic to be agreed"),
        details:{ form:"proposal", course:c && c.code, seats:parseInt(latinDigits(val(form, "count")), 10) || "", kind:"company" }, done:{ k:"proposal", course:c && c.code, topic:val(form, "topic") },
        lines:[val(form, "topic") && "Topic: " + val(form, "topic"), "Location: " + val(form, "location"), "Days: " + pick("days"), "Participants: " + val(form, "count"), "Language: " + pick("language"), "Audience: " + pick("audience"),
          "Requested by: " + [val(form, "jobtitle"), val(form, "phone"), val(form, "city")].filter(Boolean).join(", "), val(form, "msg")]
      };
    }, topic);
  };

  // Makes a field required or optional, with the star on its label and no stale error left under it.
  function need(el, on){
    if (!el) return;
    el.required = on;
    const span = el.closest("label") && el.closest("label").querySelector("span");
    if (span) span.textContent = span.textContent.replace(/\s*\*\s*$/, "") + (on ? " *" : "");
    if (!on && el._err) { el._err.remove(); el._err = null; el.removeAttribute("aria-describedby"); el.removeAttribute("aria-invalid"); }
  }

  pages.contact = function(){
    const sel = $("#cCourse"), keep = sel.dataset.ready ? sel.value : String(qs.get("course") || "").toUpperCase();
    sel.innerHTML = courseOptions(t("ct_any")); sel.value = course(keep) ? keep : ""; sel.dataset.ready = "1";
    const type = $("#cType"), form = $("#leadForm");
    // A call back needs a number to call, and no written enquiry; everything else needs the enquiry.
    const callback = () => { const cb = type.value === "callback"; need(form.elements.phone, cb); need(form.elements.msg, !cb); };
    if (pages.contact.wired) { callback(); return; }
    pages.contact.wired = true;
    const want = String(qs.get("type") || "").replace(/[^a-z]/g, "");
    if (want && $('option[value="' + want + '"]', type)) type.value = want;
    callback();
    type.addEventListener("change", callback);
    wireForm(form, () => {
      const c = course(sel.value);
      return { name:val(form, "name"), company:val(form, "company"), email:val(form, "email"),
        interest:enOf(type.options[type.selectedIndex]) + (c ? ": " + c.code + " " + c.en.t : ""),
        details:{ form:type.value === "callback" ? "callback" : "contact", course:c && c.code }, done:{ k:type.value === "callback" ? "callback" : "enquiry", course:c && c.code },
        lines:[val(form, "msg"), val(form, "phone") && "Phone: " + val(form, "phone")] };
    }, () => { sel.value = ""; callback(); });
  };

  pages.verify = function(){
    if (pages.verify.wired) { if (pages.verify.last) pages.verify.check(); return; }   // a language switch writes the answer again in the new language
    pages.verify.wired = true;
    const input = $("#certCode"), box = $("#certResult");
    async function check(){
      const code = latinDigits(input.value).trim().toUpperCase();
      box.className = "verify-result";
      if (!code) { box.textContent = t("v_empty"); box.classList.add("no"); return; }
      pages.verify.last = code;
      // The address carries the code, so the answer can be shared or opened again.
      try { const u = new URL(location.href); u.searchParams.set("code", code); u.hash = ""; history.replaceState(null, "", u); } catch(e){}
      try {
        const rows = await sbPost("rpc/verify_certificate", { p_code:code }), c = rows && rows[0];
        // Dates as people read them, in the page language; anything that is not a plain date is shown as it came.
        const day = d => /^\d{4}-\d{2}-\d{2}/.test(String(d || "")) ? dateRange({ start:String(d).slice(0, 10) }) : String(d || "");
        const who = c ? [esc(c.holder_name), esc(LANG === "ar" ? c.course_title_ar || c.course_title_en : c.course_title_en), esc(t("v_issued")) + " " + esc(day(c.issued_on))] : [];
        const state = !c ? "" : c.status || (c.is_valid ? "valid" : "revoked");
        const say = (head, extra) => "<b>" + esc(t(head)) + "</b><span>" + who.concat(extra || []).join(esc(sep())) + "</span>";
        if (state === "valid") { box.innerHTML = say("v_ok", c.valid_until ? [esc(t("v_until")) + " " + esc(day(c.valid_until))] : []); box.classList.add("ok"); }
        else if (state === "expired") { box.innerHTML = say("v_expired", c.valid_until ? [esc(t("v_expired_on")) + " " + esc(day(c.valid_until))] : []); box.classList.add("no"); }
        else if (state === "revoked") { box.innerHTML = say("v_revoked"); box.classList.add("no"); }
        else { box.textContent = t("v_no"); box.classList.add("no"); }
      } catch(e) { box.textContent = t("v_err"); box.classList.add("no"); }
    }
    pages.verify.check = check;
    $("#certBtn").addEventListener("click", check);
    input.addEventListener("keydown", e => { if (e.key === "Enter") check(); });
    const m = location.hash.match(/verify=([A-Za-z0-9-]+)/), given = qs.get("code") || (m && m[1]);
    if (given) { input.value = given; check(); }
  };

  // Pages fed by js/content.js. With nothing in it they say so instead of inventing people or clients.
  const emptyPanel = () => '<div class="panel empty"><h2>' + esc(t("empty_h")) + "</h2><p>" + esc(t("empty_p")) + '</p><a class="btn btn-dark" href="contact.html">' + esc(t("n_contact")) + "</a></div>";
  const initials = n => String(n).trim().split(/\s+/).slice(0, 2).map(w => w.charAt(0)).join("");
  pages.team = function(){
    const group = (path, key) => { const list = data(path) || []; return list.length ? "<h2>" + esc(t(key)) + sampleTag(path) + '</h2><div class="people">' + list.map(p => '<article class="person-card">' + (p.photo ? '<img src="' + esc(p.photo) + '" alt="" loading="lazy">' : '<span class="avatar" aria-hidden="true">' + esc(initials(loc(p.name))) + "</span>") + "<h3>" + esc(loc(p.name)) + '</h3><p class="role">' + esc(loc(p.role)) + "</p><p>" + esc(loc(p.bio)) + "</p></article>").join("") + "</div>" : ""; };
    $("#teamOut").innerHTML = group("team.management", "t_mgmt") + group("team.trainers", "t_trainers") || emptyPanel();
  };
  pages.clients = function(){
    const list = data("clients") || [];
    $("#clientsOut").innerHTML = list.length ? '<div class="industries">' + list.map(g => '<section class="panel"><h2>' + esc(loc(g.industry)) + sampleTag("clients") + "</h2><ul>" + g.names.map(n => "<li>" + esc(loc(n)) + "</li>").join("") + "</ul></section>").join("") + "</div>" : emptyPanel();
  };
  pages.testimonials = function(){
    const list = data("testimonials") || [];
    $("#quotesOut").innerHTML = list.length ? (isSample("testimonials") ? '<p class="muted">' + sampleTag("testimonials") + "</p>" : "") + '<div class="quotes">' + quoteCards(list) + "</div>" : emptyPanel();
  };
  pages.about = function(){
    const a = { vision:data("about.vision"), mission:data("about.mission"), values:data("about.values") || [], timeline:data("about.timeline") || [] };
    const block = (key, path, body) => '<section class="panel"><h2>' + esc(t(key)) + sampleTag(path) + "</h2>" + body + "</section>";
    $("#aboutExtra").innerHTML =
      (a.vision || a.mission ? '<div class="two">' + (a.vision ? block("a_vision", "about.vision", "<p>" + esc(loc(a.vision)) + "</p>") : "") + (a.mission ? block("a_mission", "about.mission", "<p>" + esc(loc(a.mission)) + "</p>") : "") + "</div>" : "") +
      (a.values.length ? block("a_values", "about.values", '<ul class="ticks cols">' + a.values.map(v => "<li>" + esc(loc(v)) + "</li>").join("") + "</ul>") : "") +
      (a.timeline.length ? block("a_timeline", "about.timeline", '<ol class="timeline">' + a.timeline.map(e => "<li><b>" + esc(e.year) + "</b><span>" + esc(loc(e.text)) + "</span></li>").join("") + "</ol>") : "");
  };
  // The training calendar: dates published in content.js plus groups open for sign-up in the learner portal.
  pages.calendar = function(){
    const root = $("#calRoot"), dlg = $("#calDlg");
    if (!root) return;
    const st = pages.calendar.st || (pages.calendar.st = { view:matchMedia("(max-width:760px)").matches ? "list" : "month", field:"", format:"", lang:"", live:null, y:null, m:null, asked:false });
    const L = LANG === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-GB";
    const fMonth = new Intl.DateTimeFormat(L, { month:"long", year:"numeric", timeZone:"UTC" });
    const fDay = new Intl.DateTimeFormat(L, { weekday:"long", day:"numeric", month:"long", year:"numeric", timeZone:"UTC" });
    const fWeek = new Intl.DateTimeFormat(L, { weekday:"short", timeZone:"UTC" });
    const fWeekLong = new Intl.DateTimeFormat(L, { weekday:"long", timeZone:"UTC" });
    const fMon = new Intl.DateTimeFormat(L, { month:"short", timeZone:"UTC" });
    const riyadh = new Intl.DateTimeFormat("en-CA", { timeZone:"Asia/Riyadh" });

    if (!st.asked) {
      st.asked = true;
      calLoad().then(r => { st.live = r; if (PAGE === "calendar") pages.calendar(); });
    }

    const all = calEvents(st.live);
    if (st.y == null) { const d = new Date((all[0] ? all[0].start : today) + "T00:00:00Z"); st.y = d.getUTCFullYear(); st.m = d.getUTCMonth(); }
    const shown = all.filter(e => (!st.field || e.field === st.field) && (!st.format || e.format === st.format) && (!st.lang || !e.lang || e.lang === st.lang));
    const byId = {}; all.forEach(e => { byId[e.id] = e; });
    const title = e => loc(e.title) || e.sub || e.code;
    const label = e => e.code || title(e);
    const range = e => dateRange(e);
    const place = e => { const p = loc(e.place); return fold(p) === fold(t("fm_" + e.format)) ? "" : p; };   // the format is shown on its own, so "Live online" is not repeated as a venue
    const seatText = e => e.seats == null ? "" : e.seats <= 0 ? t("cal_full") : e.seats === 1 ? t("cal_seat1") : t("cal_seats").replace("{n}", e.seats);
    const FORMATS = ["classroom", "online", "blended", "event"], LANGS = ["ar", "en"];

    const chip = e => '<button type="button" class="cev f-' + esc(e.format) + (e.sample ? " smp" : "") + '" data-ev="' + esc(e.id) + '" title="' + esc(title(e) + sep() + range(e)) + '">' + esc(label(e)) + "</button>";
    function grid(){
      const cells = calCells(st.y, st.m), wk = cells.slice(0, 7).map(c => c.d);
      let rows = "";
      for (let i = 0; i < cells.length; i += 7) {
        rows += "<tr>" + cells.slice(i, i + 7).map(c => {
          const on = shown.filter(e => calOn(e, c.d)), more = on.length - 3;
          return '<td class="cd' + (c.wk >= 5 ? " wkend" : "") + (c.in ? "" : " out") + (c.d === today ? " now" : "") + '"' + (c.d === today ? ' aria-current="date"' : "") + ' data-d="' + c.d + '"><span class="dn">' + Number(c.d.slice(8)) + "</span>" +
            on.slice(0, 3).map(chip).join("") + (more > 0 ? '<button type="button" class="cmore" data-day="' + c.d + '">' + esc(t("cal_more").replace("{n}", more)) + "</button>" : "") + "</td>";
        }).join("") + "</tr>";
      }
      return '<div class="cal-grid"><table><caption class="sr">' + esc(fMonth.format(new Date(Date.UTC(st.y, st.m, 1)))) + "</caption><thead><tr>" +
        wk.map((d, i) => '<th scope="col" class="' + (i >= 5 ? "wkend" : "") + '"><abbr title="' + esc(fWeekLong.format(new Date(d + "T00:00:00Z"))) + '">' + esc(fWeek.format(new Date(d + "T00:00:00Z"))) + "</abbr></th>").join("") + "</tr></thead><tbody>" + rows + "</tbody></table></div>";
    }
    function list(){
      if (!shown.length) return '<div class="cal-list"><p class="cal-empty">' + esc(all.length ? t("cal_nomatch") : t("cal_none_h")) + "</p></div>";
      let out = "", mon = "";
      shown.forEach(e => {
        const m = e.start.slice(0, 7);
        if (m !== mon) { if (mon) out += "</div></section>"; mon = m; out += '<section class="cal-mon"><h3>' + esc(fMonth.format(new Date(e.start.slice(0, 7) + "-01T00:00:00Z"))) + '</h3><div class="cal-rows">'; }
        const d = new Date(e.start + "T00:00:00Z"), seats = seatText(e);
        out += '<article class="cal-row f-' + esc(e.format) + '"><div class="cal-date"><b>' + Number(e.start.slice(8)) + "</b><span>" + esc(fMon.format(d)) + "</span><small>" + esc(fWeek.format(d)) + "</small></div>" +
          '<div class="cal-main"><h4>' + (e.code ? '<span class="code">' + esc(e.code) + "</span>" : "") + '<button type="button" class="linkish" data-ev="' + esc(e.id) + '">' + esc(title(e)) + "</button>" + (e.sample ? sampleTag("sessions") : "") + "</h4>" +
          '<p class="cal-meta"><span>' + esc(range(e)) + "</span>" + (e.time ? '<span><bdi dir="ltr">' + esc(e.time) + "</bdi></span>" : "") + "<span>" + esc(t("fm_" + e.format)) + "</span>" + (e.lang ? "<span>" + esc(t("lg_" + e.lang)) + "</span>" : "") + (place(e) ? "<span>" + esc(place(e)) + "</span>" : "") +
          (e.kind === "workshop" ? '<span class="pill-w">' + esc(t("cal_workshop")) + "</span>" : "") + (seats ? '<span class="' + (e.seats <= 0 ? "full" : "") + '">' + esc(seats) + "</span>" : "") + "</p></div>" +
          '<div class="cal-act"><a class="btn btn-primary" href="' + esc(e.href) + '">' + esc(t(e.hrefKey)) + '</a><button type="button" class="btn btn-ghost" data-ics="' + esc(e.id) + '">' + esc(t("cal_ics")) + "</button></div></article>";
      });
      return '<div class="cal-list">' + out + "</div></section></div>";
    }
    function none(){
      return all.length ? "" : '<div class="cal-none"><div><h2>' + esc(t("cal_none_h")) + "</h2><p>" + esc(t("cal_none_p")) + '</p></div><div class="cal-none-act"><a class="btn btn-primary" href="contact.html">' + esc(t("cal_none_a")) +
        '</a><a class="btn btn-ghost" href="proposal.html">' + esc(t("cal_none_b")) + "</a></div></div>";
    }
    const sel = (name, first, opts, val) => '<select data-f="' + name + '" aria-label="' + esc(first) + '"><option value="">' + esc(first) + "</option>" + opts.map(o => '<option value="' + o[0] + '"' + (o[0] === val ? " selected" : "") + ">" + esc(o[1]) + "</option>").join("") + "</select>";
    const month = fMonth.format(new Date(Date.UTC(st.y, st.m, 1)));
    const canBack = (st.y * 12 + st.m) > (Number(today.slice(0, 4)) * 12 + Number(today.slice(5, 7)) - 1);
    root.innerHTML = none() +
      '<div class="cal-bar"><div class="cal-nav"><button type="button" class="cal-step" data-cal="prev" aria-label="' + esc(t("cal_prev")) + '"' + (canBack ? "" : " disabled") + ">" + svg('<path d="M15 6l-6 6 6 6"/>') + "</button>" +
        '<h2 class="cal-title" aria-live="polite">' + esc(month) + '</h2><button type="button" class="cal-step" data-cal="next" aria-label="' + esc(t("cal_next")) + '">' + svg('<path d="M9 6l6 6-6 6"/>') + "</button>" +
        '<button type="button" class="btn btn-ghost" data-cal="today">' + esc(t("cal_today")) + "</button></div>" +
        '<div class="cal-tools">' + sel("field", t("f_allfields"), CAT.fields.map(f => [f.code, fname(f)]), st.field) + sel("format", t("cal_f_format"), FORMATS.map(f => [f, t("fm_" + f)]), st.format) + sel("lang", t("cal_f_lang"), LANGS.map(l => [l, t("lg_" + l)]), st.lang) +
        '<div class="cal-view" role="group" aria-label="' + esc(t("cal_view")) + '"><button type="button" data-view="month" aria-pressed="' + (st.view === "month") + '">' + esc(t("cal_month")) + '</button><button type="button" data-view="list" aria-pressed="' + (st.view === "list") + '">' + esc(t("cal_list")) + "</button></div>" +
        '<button type="button" class="btn btn-ghost" data-cal="print">' + esc(t("cal_print")) + "</button>" + (shown.length ? '<button type="button" class="btn btn-ghost" data-ics-all="1">' + esc(t("cal_ics_all")) + "</button>" : "") + "</div></div>" +
      '<div class="cal-body ' + (st.view === "list" ? "is-list" : "is-month") + '">' + grid() + list() + "</div>" +
      '<p class="fine cal-note">' + esc(t("cal_note")) + (all.some(e => e.sample) ? sampleTag("sessions") : "") + "</p>";

    // The helpers of this draw (language, filters) are kept where the one-time listeners below read them.
    pages.calendar.cur = { byId, shown, title, place, seatText, range, fDay };
    // One set of listeners per page load; the content above is redrawn, the root stays.
    if (root.dataset.wired) return;
    root.dataset.wired = "1";
    const redraw = () => pages.calendar();
    const H = () => pages.calendar.cur;
    function download(name, evs){
      const { title, place } = H();
      const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
      const blob = new Blob([calIcs(evs.map(e => ({ id:e.id, title:(e.code ? e.code + " " : "") + title(e), start:e.start, end:e.end, place:place(e), desc:(e.sub || "") + (e.sub ? "\n" : "") + SITE + (e.course || e.href), url:SITE + (e.course || e.href) })), stamp)], { type:"text/calendar;charset=utf-8" });
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    }
    function open(html){
      if (!dlg.showModal) return;
      dlg.innerHTML = html; if (!dlg.open) dlg.showModal();
    }
    function eventDialog(e){
      const { title, place, seatText, range } = H(), seats = seatText(e);
      return '<div class="cal-dlg-in"><button type="button" class="x" data-cal="close" aria-label="' + esc(t("cal_close")) + '">&times;</button>' +
        (e.code ? '<span class="code">' + esc(e.code) + "</span>" : "") + '<h2 id="calDlgTitle">' + esc(title(e)) + "</h2>" + (e.sub && e.sub !== title(e) ? "<p>" + esc(e.sub) + "</p>" : "") + (loc(e.about) ? "<p>" + esc(loc(e.about)) + "</p>" : "") +
        "<dl><div><dt>" + esc(t("cal_dates")) + "</dt><dd>" + esc(range(e)) + "</dd></div>" + (e.time ? "<div><dt>" + esc(t("cal_time")) + '</dt><dd><span dir="ltr">' + esc(e.time) + "</span></dd></div>" : "") + "<div><dt>" + esc(t("cal_format")) + "</dt><dd>" + esc(t("fm_" + e.format)) + "</dd></div>" +
        (e.lang ? "<div><dt>" + esc(t("cal_language")) + "</dt><dd>" + esc(t("lg_" + e.lang)) + "</dd></div>" : "") + (place(e) ? "<div><dt>" + esc(t("cal_venue")) + "</dt><dd>" + esc(place(e)) + "</dd></div>" : "") +
        (seats ? "<div><dt>" + esc(t("cal_seats_h")) + "</dt><dd>" + esc(seats) + "</dd></div>" : "") + "</dl>" +
        '<div class="cal-dlg-act"><a class="btn btn-primary" href="' + esc(e.href) + '">' + esc(t(e.hrefKey)) + '</a><button type="button" class="btn btn-ghost" data-ics="' + esc(e.id) + '">' + esc(t("cal_ics")) + "</button>" +
        (e.course ? '<a class="btn btn-ghost" href="' + esc(e.course) + '">' + esc(t("cal_course")) + "</a>" : "") + "</div></div>";
    }
    function dayDialog(d){
      const { shown, title, fDay } = H(), on = shown.filter(e => calOn(e, d));
      return '<div class="cal-dlg-in"><button type="button" class="x" data-cal="close" aria-label="' + esc(t("cal_close")) + '">&times;</button><h2 id="calDlgTitle">' + esc(t("cal_on").replace("{d}", fDay.format(new Date(d + "T00:00:00Z")))) + "</h2><ul class=\"cal-daylist\">" +
        on.map(e => '<li><button type="button" class="linkish" data-ev="' + esc(e.id) + '">' + (e.code ? '<span class="code">' + esc(e.code) + "</span> " : "") + esc(title(e)) + "</button></li>").join("") + "</ul></div>";
    }
    root.addEventListener("click", ev => {
      const cur = pages.calendar.cur, s = ev.target.closest("[data-ev]"), dd = ev.target.closest("[data-day]"), c = ev.target.closest("[data-cal]"), v = ev.target.closest("[data-view]");
      const one = ev.target.closest("[data-ics]"), every = ev.target.closest("[data-ics-all]");
      if (s && cur.byId[s.dataset.ev]) open(eventDialog(cur.byId[s.dataset.ev]));
      else if (dd) open(dayDialog(dd.dataset.day));
      else if (v) { st.view = v.dataset.view; redraw(); }
      else if (one && cur.byId[one.dataset.ics]) download("bassera-" + cur.byId[one.dataset.ics].start + ".ics", [cur.byId[one.dataset.ics]]);
      else if (every) download("bassera-training-calendar.ics", cur.shown);
      else if (c) {
        const k = c.dataset.cal;
        if (k === "prev" || k === "next") { const n = st.y * 12 + st.m + (k === "next" ? 1 : -1); st.y = Math.floor(n / 12); st.m = n % 12; redraw(); }
        else if (k === "today") { st.y = Number(today.slice(0, 4)); st.m = Number(today.slice(5, 7)) - 1; redraw(); }
        else if (k === "print") window.print();
      }
    });
    root.addEventListener("change", ev => { const f = ev.target.closest("[data-f]"); if (f) { st[f.dataset.f] = f.value; redraw(); } });
    dlg.addEventListener("click", ev => {
      if (ev.target === dlg || ev.target.closest('[data-cal="close"]')) { dlg.close(); return; }
      const s = ev.target.closest("[data-ev]"), one = ev.target.closest("[data-ics]"), cur = pages.calendar.cur;
      if (s && cur.byId[s.dataset.ev]) dlg.innerHTML = eventDialog(cur.byId[s.dataset.ev]);
      else if (one && cur.byId[one.dataset.ics]) download("bassera-" + cur.byId[one.dataset.ics].start + ".ics", [cur.byId[one.dataset.ics]]);
    });
  };
  // Every upcoming date the site can show: the dates published in content.js and the groups open for sign-up in the portal.
  const calRiyadh = new Intl.DateTimeFormat("en-CA", { timeZone:"Asia/Riyadh" });
  function calEvents(live){
    const out = [];
    (data("sessions") || []).forEach(s => {
      const c = course(s.course); if (!c) return;
      out.push({ id:"s-" + s.course + "-" + s.start, code:c.code, field:fcode(c), title:{ en:c.en.t, ar:c.ar.t }, start:s.start, end:s.end || s.start, format:s.format, lang:s.lang, place:s.place || null,
        href:"register.html?course=" + c.code + "&date=" + s.start, hrefKey:"cal_register", course:courseUrl(c), sample:isSample("sessions") });
    });
    // Open days, talks and other events the team chose to show here from its own calendar.
    (data("events") || []).forEach(x => {
      out.push({ id:"e-" + x.id, code:"", field:"", title:x.title, start:x.start, end:x.end || x.start, format:"event", lang:null, place:x.place && (x.place.en || x.place.ar) ? x.place : null,
        time:x.from ? x.from + (x.to ? "–" + x.to : "") : "", about:x.about || null, href:"contact.html", hrefKey:"cal_ask", course:"" });
    });
    if (live) live.runs.forEach(r => {
      if (!r.starts_at) return;
      const co = live.courses[r.course_id] || {};
      out.push({ id:"r-" + r.id, code:"", field:"", title:{ en:co.title_en || r.title || "", ar:co.title_ar || co.title_en || r.title || "" }, sub:r.title || "", start:calRiyadh.format(new Date(r.starts_at)), end:calRiyadh.format(new Date(r.ends_at || r.starts_at)),
        format:r.format === "live" ? "online" : "classroom", lang:null, place:r.location ? { en:r.location, ar:r.location } : null, seats:r.capacity == null ? null : r.seats_left, kind:r.kind,
        href:"learn.html#/course/" + encodeURIComponent(r.course_id), hrefKey:"cal_portal", course:"" });
    });
    return out.filter(e => e.end >= today).sort((a, b) => a.start < b.start ? -1 : a.start > b.start ? 1 : (a.id < b.id ? -1 : 1));
  }
  // The portal groups are fetched once per page load and shared by the home band and the calendar page.
  let calPromise = null;
  const calLoad = () => calPromise || (calPromise = calLive());
  // The next dates, on the home page: four cards, or an invitation to ask when nothing is published.
  function calBand(live){
    const box = $("#calBandList"); if (!box) return;
    const list = calEvents(live).slice(0, 4);
    const fD = new Intl.DateTimeFormat(LANG === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-GB", { day:"numeric", month:"short", timeZone:"UTC" });
    const fW = new Intl.DateTimeFormat(LANG === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-GB", { weekday:"short", timeZone:"UTC" });
    if (!list.length) {
      box.className = "calband-list is-empty";
      box.innerHTML = '<div class="calband-none"><div><h3>' + esc(t("cal_none_h")) + "</h3><p>" + esc(t("cal_none_p")) + '</p></div><div class="cal-none-act"><a class="btn btn-primary" href="contact.html">' + esc(t("cal_none_a")) +
        '</a><a class="btn btn-ghost" href="proposal.html">' + esc(t("cal_none_b")) + "</a></div></div>";
      return;
    }
    box.className = "calband-list";
    box.innerHTML = list.map(e => {
      const d = new Date(e.start + "T00:00:00Z"), title = loc(e.title) || e.sub || e.code, venue = loc(e.place), seats = e.seats == null ? "" : e.seats <= 0 ? t("cal_full") : e.seats === 1 ? t("cal_seat1") : t("cal_seats").replace("{n}", e.seats);
      return '<a class="cb f-' + esc(e.format) + '" href="' + esc(e.href) + '"><span class="cb-date"><b>' + Number(e.start.slice(8)) + "</b><span>" + esc(fD.format(d).replace(/[\d\s]+/g, "")) + "</span><small>" + esc(fW.format(d)) + "</small></span>" +
        '<span class="cb-body">' + (e.code ? '<span class="code">' + esc(e.code) + "</span>" : "") + "<b>" + esc(title) + (e.sample ? sampleTag("sessions") : "") + "</b><small>" + esc([dateRange(e), e.time || "", t("fm_" + e.format), fold(venue) !== fold(t("fm_" + e.format)) ? venue : ""].filter(Boolean).join(sep())) + "</small>" +
        (seats ? '<small class="' + (e.seats <= 0 ? "full" : "") + '">' + esc(seats) + "</small>" : "") + "</span></a>";
    }).join("");
  }

  // Groups that are open for sign-up in the learner portal. They are public by design (no link, no notes), and a failure only means the calendar shows the published dates.
  async function calLive(){
    try {
      const runs = await sbPost("rpc/open_runs", {});
      if (!Array.isArray(runs) || !runs.length) return { runs:[], courses:{} };
      const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 10000);
      let rows = [];
      try {
        const r = await fetch(SB_URL + "/rest/v1/courses?select=id,title_en,title_ar&is_published=eq.true", { signal:stop.signal, headers:{ "apikey":SB_KEY, "Authorization":"Bearer " + SB_KEY } });
        rows = r.ok ? await r.json() : [];
      } finally { clearTimeout(timer); }
      const courses = {}; rows.forEach(c => { courses[c.id] = c; });
      return { runs, courses };
    } catch (e) { return { runs:[], courses:{} }; }
  }

  pages.sitemap = function(){
    const pagesList = [["index.html","n_home"], ["categories.html","m_cats"], ["courses.html","m_all"], ["courses.html?cert=1","m_cert"], ["field.html","lp_field"], ["body.html","lp_body"], ["city.html","lp_city"], ["find.html","s_find"], ["calendar.html","n_calendar"], ["register.html","a_book"], ["proposal.html","a_inhouse"], ["services.html","n_services"]]
      .concat(aboutLinks(), moreLinks(), [["verify.html","u_verify"], ["learn.html","u_lms"], ["privacy.html","ft_privacy"], ["terms.html","ft_terms"]]);
    $("#sitemapOut").innerHTML = '<section class="panel"><h2>' + esc(t("sm_pages")) + '</h2><ul class="sm-list">' + pagesList.map(p => "<li>" + link(p[0], p[1]) + "</li>").join("") + "</ul></section>" +
      '<section class="panel"><h2>' + esc(t("sm_courses")) + '</h2><div class="sm-fields">' + CAT.fields.map(f => '<div><h3><a href="courses.html?field=' + f.code + '">' + esc(fname(f)) + "</a></h3><ul>" + inField(f.code).map(c => '<li><a href="' + courseUrl(c) + '">' + esc(c[LANG].t) + "</a></li>").join("") + "</ul></div>").join("") + "</div></section>";
  };

  // Contact details come from js/config.js wherever a page shows them.
  function fillContacts(){
    $$("#contactEmail, #contactEmailAr").forEach(a => { if (CFG.contactEmail) { a.textContent = CFG.contactEmail; a.href = "mailto:" + CFG.contactEmail; } });
    const ph = $("#contactPhone");
    if (ph && CFG.contactPhone) { ph.textContent = CFG.contactPhone; ph.href = "tel:" + (CFG.contactPhoneHref || CFG.contactPhone.replace(/\s+/g, "")); }
    const ad = $("#contactAddress"); if (ad && loc(CFG.address)) ad.textContent = loc(CFG.address);
  }
  // ---------- What search engines read ----------
  // Structured data is written from the same catalogue and text the page shows, so the two cannot drift.
  const SITE = "https://aboelkher2025.github.io/basera-site/";
  const ORG = { "@type":"EducationalOrganization", "@id":SITE + "#org", name:"Bassera", alternateName:"\u0628\u0635\u064a\u0631\u0629", url:SITE, logo:SITE + "icon-512.png",
    slogan:"Insight before impact", address:{ "@type":"PostalAddress", addressLocality:"Riyadh", addressCountry:"SA" }, areaServed:"SA" };
  function ld(id, obj){
    let s = document.getElementById(id);
    if (!obj) { if (s) s.remove(); return; }
    if (!s) { s = document.createElement("script"); s.type = "application/ld+json"; s.id = id; document.head.appendChild(s); }
    s.textContent = JSON.stringify(Object.assign({ "@context":"https://schema.org" }, obj));
  }
  function describe(text){
    const d = clip(String(text || "").replace(/\s+/g, " ").trim(), 160);
    if (!d) return;
    ['meta[name="description"]', 'meta[property="og:description"]'].forEach(q => { const m = document.querySelector(q); if (m) m.content = d; });
    const ot = document.querySelector('meta[property="og:title"]'); if (ot) ot.content = document.title;
  }
  function noindex(on){
    let m = document.querySelector('meta[name="robots"]');
    if (on && !m) { m = document.createElement("meta"); m.name = "robots"; m.content = "noindex"; document.head.appendChild(m); }
    if (!on && m) m.remove();
  }
  function structured(){
    if (PAGE === "home") ld("ld-org", Object.assign({}, ORG, { description:document.querySelector('meta[name="description"]').content }));
    if (PAGE === "faq") {
      const qa = $$(".qa").map(q => ({ "@type":"Question", name:$("h3 span:last-child", q).textContent.trim(), acceptedAnswer:{ "@type":"Answer", text:$("p", q).textContent.trim() } }));
      ld("ld-faq", qa.length ? { "@type":"FAQPage", inLanguage:LANG, mainEntity:qa } : null);
    }
    // A page that still only says "being prepared" stays out of search results until it has content.
    if (PAGE === "team" || PAGE === "clients" || PAGE === "testimonials") noindex(!!document.querySelector("main .panel.empty"));
    if (PAGE === "course") {
      const c = course(qs.get("code"));
      noindex(!c);
      if (!c) { ld("ld-course", null); ld("ld-crumbs", null); return; }
      const x = c[LANG], f = fieldOf(c), url = SITE + "course.html?code=" + c.code;
      describe(x.t + ". " + x.who + ". " + (x.can || []).slice(0, 2).join(". ") + ".");
      ld("ld-course", Object.assign({ "@type":"Course", "@id":url, url, name:x.t, description:x.who, courseCode:c.code, inLanguage:["en", "ar"],
        provider:{ "@type":"EducationalOrganization", "@id":SITE + "#org", name:"Bassera", url:SITE }, teaches:x.can, about:f ? fname(f) : undefined },
        typeof c.p === "number" ? { offers:{ "@type":"Offer", price:c.p, priceCurrency:"SAR", category:"Paid", url } } : {},
        courseRating(c) ? { aggregateRating:{ "@type":"AggregateRating", ratingValue:courseRating(c).r, reviewCount:courseRating(c).n, bestRating:5 } } : {}));
      ld("ld-crumbs", { "@type":"BreadcrumbList", itemListElement:[
        { "@type":"ListItem", position:1, name:t("bc_home"), item:SITE },
        { "@type":"ListItem", position:2, name:f ? fname(f) : t("l_all"), item:SITE + "courses.html" + (f ? "?field=" + f.code : "") },
        { "@type":"ListItem", position:3, name:x.t, item:url }] });
    }
  }
  // What is not on the page but is still read: the description, the share card, the address of
  // each language version, and the names screen readers announce for regions and icon buttons.
  const ARIA_AR = { "Breadcrumb":"مسار التنقل", "Main":"القائمة الرئيسية", "Resources":"روابط مساعدة", "Search":"بحث", "Menu":"القائمة", "Pages":"الصفحات", "Previous":"السابق", "Next":"التالي", "Where to go next":"إلى أين بعد ذلك", "View":"طريقة العرض", "Highlights":"أبرز العروض", "Find your training course":"ابحث عن دورتك التدريبية", "Course fields":"مجالات الدورات", "Certifications":"الشهادات المهنية" };
  const PAGE_FILE = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "") || "index";
  let EN_DESC = null;
  function applyHead(){
    $$("[aria-label]").forEach(el => {
      if (!el.dataset.al) el.dataset.al = el.getAttribute("aria-label");
      el.setAttribute("aria-label", LANG === "ar" && ARIA_AR[el.dataset.al] ? ARIA_AR[el.dataset.al] : el.dataset.al);
    });
    const md = $('meta[name="description"]');
    if (md) {
      if (EN_DESC === null) EN_DESC = md.content;
      md.content = LANG === "ar" && AR["md_" + PAGE_FILE] ? AR["md_" + PAGE_FILE] : EN_DESC;
      const od = $('meta[property="og:description"]'); if (od) od.content = md.content;
    }
    const ot = $('meta[property="og:title"]'); if (ot) ot.content = document.title;
    const canon = $('link[rel="canonical"]');
    if (canon) {
      const u = new URL(canon.href); u.searchParams.delete("lang");
      const en = u.href; u.searchParams.set("lang", "ar"); const ar = u.href;
      canon.href = LANG === "ar" ? ar : en;
      [["en", en], ["ar", ar], ["x-default", en]].forEach(([h, href]) => {
        let l = $('link[rel="alternate"][hreflang="' + h + '"]');
        if (!l) { l = document.createElement("link"); l.rel = "alternate"; l.hreflang = h; document.head.appendChild(l); }
        l.href = href;
      });
      const ou = $('meta[property="og:url"]'); if (ou) ou.content = canon.href;
    }
  }
  // The FAQ page is written out in full in the HTML. Here its questions become buttons that open
  // and close their answers; the first one starts open, and one control opens or closes them all.
  function accordion(){
    const box = $("main .faq"); if (!box) return;
    $$(".qa", box).forEach((qa, i) => {
      if (qa.classList.contains("acc")) return;
      const h = $("h3", qa), p = $("p", qa); if (!h || !p) return;
      const b = document.createElement("button"), wrap = document.createElement("div");
      b.type = "button"; while (h.firstChild) b.appendChild(h.firstChild); h.appendChild(b);
      wrap.className = "qa-a"; wrap.id = "qa-a" + i; p.parentNode.insertBefore(wrap, p); wrap.appendChild(p);
      b.setAttribute("aria-controls", wrap.id);
      const set = open => { qa.classList.toggle("open", open); b.setAttribute("aria-expanded", open); sync(); };
      qa._set = set; b.addEventListener("click", () => set(!qa.classList.contains("open")));
      qa.classList.add("acc"); qa.classList.toggle("open", i === 0); b.setAttribute("aria-expanded", i === 0);
    });
    let all = $("#qaAll", box);
    if (!all) {
      all = document.createElement("button"); all.type = "button"; all.id = "qaAll"; all.className = "btn btn-line qa-all";
      box.insertBefore(all, box.firstChild);
      all.addEventListener("click", () => { const open = !$$(".qa.acc", box).every(q => q.classList.contains("open")); $$(".qa.acc", box).forEach(q => q._set(open)); });
    }
    function sync(){ const a = $("#qaAll", box); if (a) a.textContent = t($$(".qa.acc", box).every(q => q.classList.contains("open")) ? "fq_close" : "fq_open"); }
    sync();
  }
  function renderPage(){ fillContacts(); keepRefs(); if (pages[PAGE]) pages[PAGE](); if (PAGE === "faq") accordion(); try { applyHead(); structured(); } catch(e){} }

  // Links that pointed at sections of the old one-page site, or at the old all-in-one
  // contact form, still land somewhere sensible.
  if (PAGE === "home" && location.hash) {
    const m = location.hash.match(/verify=([A-Za-z0-9-]+)/);
    const moved = { "#contact":"contact.html", "#courses":"courses.html", "#faq":"faq.html", "#verify":"verify.html", "#platform":"services.html#platform", "#partners":"services.html#trainers", "#offers":"services.html", "#domains":"categories.html" };
    if (m) location.replace("verify.html?code=" + encodeURIComponent(m[1]));
    else if (moved[location.hash]) location.replace(moved[location.hash]);
  }
  if (PAGE === "contact" && (qs.get("type") === "seat" || qs.get("type") === "inhouse")) {
    location.replace((qs.get("type") === "seat" ? "register.html" : "proposal.html") + (course(qs.get("course")) ? "?course=" + course(qs.get("course")).code : ""));
  }

  // ---------------------------------------------------------------
  // Motion. Blocks below the fold rise into place the first time they are scrolled to.
  // Nothing is ever hidden unless this script is running, the browser can observe scrolling,
  // and the visitor has not asked for reduced motion. What is already on screen is left alone.
  // ---------------------------------------------------------------
  const CALM = matchMedia("(prefers-reduced-motion: reduce)");
  const RV = "main .panel, main .tile, main .num, main .value-points li, main .cat, main .ccard, main .quote, main .steps li, main .assoc-page a, main .download, main .person-card, main .numbers-head, main .section-head, main .strip-head, main .cta-band, .foot-cols>div";
  let rvWatch = null, rvQueued = false;
  function reveal(){
    rvQueued = false; countUps(); idleGlows();
    if (CALM.matches || typeof IntersectionObserver === "undefined") return;
    if (!rvWatch) rvWatch = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target; rvWatch.unobserve(el); el.classList.add("in");
      setTimeout(() => { el.classList.toggle("rv", false); el.classList.toggle("in", false); }, 1500);   // hand the element back to its own hover transitions
    }), { rootMargin:"0px 0px -6% 0px" });
    const edge = innerHeight * 0.92, count = new Map();
    $$(RV).forEach(el => {
      if (el._rv) return; el._rv = true;
      if (el.getBoundingClientRect().top < edge) return;                 // on screen already, or not laid out (a hidden tab)
      if (el.parentNode.closest(".rv")) return;                          // its container is already animating
      const k = count.get(el.parentNode) || 0; count.set(el.parentNode, k + 1);
      el.style.setProperty("--i", Math.min(k, 5)); el.classList.add("rv"); rvWatch.observe(el);
    });
  }
  // Whole-number figures count up from zero the first time they are scrolled to. countTo is the
  // easing on its own (pure, tested): where the count stands after a share p of the time.
  function countTo(to, p){ return Math.round(to * (1 - Math.pow(1 - Math.min(1, Math.max(0, p)), 3))); }
  let numWatch = null;
  function countUps(){
    if (CALM.matches || typeof IntersectionObserver === "undefined") return;
    if (!numWatch) numWatch = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target, to = +el.dataset.to, t0 = performance.now(), dur = 900 + Math.min(to, 60) * 12;
      numWatch.unobserve(el);
      const step = now => { const p = (now - t0) / dur; el.firstChild.nodeValue = countTo(to, p); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }), { threshold:0.6 });
    $$("main .num b").forEach(b => {
      const v = b.textContent.trim();
      if (b._n || !/^\d{1,6}$/.test(v) || !b.firstChild) return;
      b._n = true; b.dataset.to = v; b.setAttribute("aria-label", v); numWatch.observe(b);
    });
  }
  // The glows behind the hero, the banners and the footer drift for ever, so they are paused
  // whenever their band is off screen (css: [data-off]).
  let glowWatch = null;
  function idleGlows(){
    if (typeof IntersectionObserver === "undefined") return;
    if (!glowWatch) glowWatch = new IntersectionObserver(es => es.forEach(e => e.target.toggleAttribute("data-off", !e.isIntersecting)), { rootMargin:"80px" });
    $$(".stage, .foot, .promise, .banner").forEach(el => { if (!el._glow) { el._glow = true; glowWatch.observe(el); } });
  }
  function queueReveal(){ if (!rvQueued) { rvQueued = true; requestAnimationFrame(reveal); } }

  addressLang(); applyStatic(); renderChrome(); renderPage();
  queueReveal();
  if (typeof MutationObserver !== "undefined") new MutationObserver(queueReveal).observe(document.body, { childList:true, subtree:true });
})();
