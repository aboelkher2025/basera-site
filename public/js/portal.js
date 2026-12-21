(function(){
  "use strict";

  // ============================================================
  // Config — same project as index.html. The anon key is public
  // by design; row-level security is what protects the data.
  // ============================================================
  var SB_URL = "https://brlhihishoilxyslwubj.supabase.co";
  var SB_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJybGhpaGlzaG9pbHh5c2x3dWJqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODkzMDYyNzEsImV4cCI6MjEwNDg4MjI3MX0.xOcmd_ANs4wN7S5Cy7tTl5-St-iX73q_Ro5wRydaH4I";
  var PASS_MARK = 70;   // percent needed to clear a quiz lesson

  // ============================================================
  // Translations
  // ============================================================
  var T = {
    en: {
      room_dates:"Dates", room_material:"Training material", room_fail:"We could not load the course room. Check your connection and try again.", room_cert:"Your certificate for this course has been issued.", room_material_none:"The trainer has not added material yet.", room_open:"Open",
      mk_file:"File", mk_slides:"Slides", mk_video:"Recording", mk_link:"Link",
      room_eval:"Evaluation", room_eval_done:"Thank you. Your answers were received.", room_eval_send:"Send my answers", room_eval_fail:"Your answers were not sent. Try again.", room_eval_need:"Please answer the rating questions first.",
      room_rate_low:"Poor", room_rate_high:"Excellent",
      room_q:"Questions for the trainer", room_q_ph:"Write your question", room_q_send:"Ask", room_q_wait:"Waiting for the trainer's answer", room_q_you:"You asked", room_q_peer:"A colleague asked", room_q_fail:"Your question was not sent. Try again.", room_q_answer:"Answer",
      room_new:"Your seat is confirmed. Your course is ready below.",
      room_q_private:"Only the trainer sees my question", room_q_hint:"Others in your group can read questions and answers, unless you tick the box.", room_q_sent:"Your question was sent. The answer appears here.",
      room_q_short:"Write your question first.", room_q_only_you:"Only you and the trainer", room_eval_mark:"Answer the highlighted questions, then send.",
      room_new_tag:"New", room_news:"New in your course room:", room_news_item:"{n} new", room_open_course:"Open the course room",
      brand:"Bassera", nav_dash:"My learning", nav_cat:"Catalogue", nav_certs:"Certificates",
      sign_out:"Sign out", back_site:"Back to the main site",
      foot:"Bassera (بصيرة) — corporate training and learning platform, Saudi Arabia.",

      si_title:"Sign in", su_title:"Create an account",
      sp_title:"Set your password", sp_sub:"Choose the password you will use to sign in.", sp_btn:"Save password", sp_done:"Password saved. Welcome.",
      si_kicker:"Learning portal", si_sub:"Your courses, progress and certificates in one place.",
      f_email:"Work email", f_pass:"Password", f_name:"Full name",
      f_dept:"Department", f_join:"Company join code", f_join_hint:"Optional — links your account to your employer.",
      f_pass_hint:"At least 8 characters.",
      do_signin:"Sign in", do_signup:"Create account",
      no_account:"No account yet?", have_account:"Already have an account?",
      err_creds:"Email or password is not correct.",
      err_generic:"Something went wrong. Please try again.",
      err_exists:"An account with this email already exists. Sign in, or reset your password.",
      err_unconfirmed:"This email is not confirmed yet. Open the confirmation message we sent you, then sign in.",
      err_rate:"Too many attempts. Please wait a few minutes and try again.",
      err_offline:"We could not reach the server. Check your connection and try again.",
      forgot:"Forgot your password?", rs_title:"Reset your password", rs_sub:"Enter your work email and we will send you a link to choose a new password.",
      rs_send:"Send the link", rs_sent:"If this email has an account, a reset link is on its way. It can take a few minutes; check the junk folder too.", rs_back:"Back to sign in",
      err_fields:"Please fill in every required field.",
      err_pass_short:"Password must be at least 8 characters.",
      check_email:"Account created. Check your email to confirm it, then sign in.",

      nav_account:"Account", nav_panel:"Control panel",
      su_sub:"It takes a minute. You can enrol in a course straight afterwards.",
      sec_you:"About you", sec_sign:"How you sign in", sec_org:"Your company",
      sec_org_hint:"Leave this empty if you are signing up on your own.",
      optional:"Optional",
      f_pass2:"Confirm password", f_show:"Show", f_hide:"Hide",
      err_name:"Enter your full name.",
      err_email:"Enter a valid email address.",
      err_pass_match:"The two passwords do not match.",

      acc_title:"Account", acc_sub:"Your details and how you sign in.",
      acc_details:"Your details", acc_security:"Password",
      acc_type:"Account type", acc_company:"Company", acc_email_ro:"Sign-in email",
      acc_email_hint:"Contact Bassera if you need this changed.",
      f_lang:"Preferred language",
      acc_save:"Save changes", acc_saved:"Saved.",
      f_pass_new:"New password", acc_pass_btn:"Update password",
      acc_pass_done:"Password updated.",
      acc_panel_p:"Your account can open the control panel.",
      acc_open_panel:"Open the control panel",
      role_super_admin:"Super admin", role_admin:"Admin", role_trainer:"Trainer",
      role_client_admin:"Company lead", role_learner:"Learner", role_partner:"Partner",

      dash_title:"My learning", dash_sub:"Pick up where you left off.",
      st_active:"In progress", st_done:"Completed", st_certs:"Certificates",
      no_courses:"You are not enrolled yet",
      no_courses_p:"Browse the catalogue and enrol in your first course.",
      browse:"Browse the catalogue",
      cat_title:"Catalogue", cat_sub:"Every published Bassera course.",
      paths_title:"Learning paths", paths_sub:"Programmes that take you from one role to the next, one course at a time.", path_courses:"courses",
      next_session:"Next session", sessions:"Sessions", upcoming:"Upcoming sessions", no_sessions:"No sessions scheduled", announcements:"Announcements", ungrouped:"Other lessons", venue:"Venue", join_link:"Join online", trainer:"Trainer", expires:"Valid until", expired:"Expired", revoked:"Revoked", sp_confirm:"Confirm password", err_pass_match:"The two passwords do not match.", cat_search:"Search courses by title, skill or keyword", cat_none:"No course matches that. Try another word.",
      resume:"Continue", start:"Start", enrol:"Enrol", enrolled:"Enrolled", view:"Open",
      enrolling:"Enrolling…",
      complete_label:"complete",
      certs_title:"Certificates", certs_sub:"Issued automatically when you finish a course.",
      no_certs:"No certificates yet",
      no_certs_p:"Finish a course with a certificate to earn your first one.",
      issued:"Issued", score:"Score", holder:"Awarded to",
      lessons:"Lessons", lesson:"Lesson", of:"of",
      mark_done:"Mark as complete", done:"Completed", next:"Next", prev:"Previous",
      back_course:"Back to the course", back_dash:"Back to my learning",
      q_check:"Check answers", q_retry:"Try again", q_pass:"Passed", q_score:"You scored",
      q_need:"You need {n}% to clear this lesson.",
      q_pick:"Answer every question first.",
      course_done:"Course complete",
      course_done_p:"Your certificate has been issued — it is on your certificates page.",
      loading:"Loading…",
      not_found:"That page does not exist.",
      lv_b:"Beginner", lv_i:"Intermediate", lv_a:"Advanced",
      fm_live:"Live online", fm_self:"Self-paced", fm_site:"On site",
      hrs:"hrs", sar:"SAR", cert:"Certificate", min:"min",
      menu:"Menu",
      view_course:"View course", review:"Review", back_cat:"Back to the catalogue", cat_found:"{n} courses shown",
      enrol_now:"Enrol in this course", enrol_fail:"We could not enrol you. Please try again.",
      paid_note:"This is a paid course. Request a place and we will open it for you here as soon as your booking is confirmed.", paid_cta:"Request a place",
      req_q:"Request a place on {what}?", req_people:"How many people", req_send:"Send request", req_cancel:"Cancel", req_sending:"Sending…",
      req_ok:"We received your request for {what}. A coordinator will reply by email within two working days with the offer. Your place is confirmed after payment.",
      req_ok_held:"We received your request for {what}. A seat is held for you on this date while places remain. A coordinator will reply by email within two working days with the offer. Your place is confirmed after payment.",
      req_full_cta:"Ask about the waiting list", req_full_q:"This date is full. Ask about a waiting-list place on {what}?",
      req_ok_full:"We received your request for {what}. This date is full now. A coordinator will reply by email within two working days about a waiting-list place or another date.",
      req_people_bad:"Enter a whole number of people, from 1 to 200.", req_sent:"Request sent",
      req_ref:"Your reference", req_err:"The request did not go through. Check your connection and try again.",
      req_wait:"You have sent several requests in the last hour. Please wait a little before sending another.",
      preview_lessons:"What the course covers", start_with:"Start the course", kind_quiz:"Quiz",
      live_note:"This course is delivered by a trainer on set dates. Bassera confirms your place in a group, and your sessions then appear here.",
      live_cta:"Ask about dates",
      no_lessons:"The lessons for this course are not on the portal yet.",
      course_done_plain:"You have finished every lesson.", see_cert:"See your certificate",
      leave:"Leave this course", leave_q:"Leave this course? It is removed from your learning. You can enrol again later.", leave_yes:"Yes, leave", leave_no:"Keep it",
      closed_note:"This course is no longer offered. Your record of it stays here.", closed_tag:"No longer offered",
      now_live:"Happening now", then_session:"After that", times_local:"Times are shown in your device's time zone.",
      cohort_cancelled:"This group was cancelled. Bassera will contact you about a new date.",
      nav_live:"Live sessions", live_title:"Live workshops and sessions",
      live_sub:"Choose a date and take a seat. Once you are registered, the meeting link or the venue appears on your course page.",
      live_none:"No groups are open for sign-up right now.", live_none_cta:"Ask about the next dates", live_all:"All",
      kind_workshop:"Workshop", kind_course:"Course group",
      register:"Register", registering:"Registering…", registered:"You are registered",
      run_open_seats:"Open seats", seats_n:"{n} seats left", seats_one:"1 seat left", seats_full:"Full",
      trainer_is:"Trainer", date_tbd:"Date to be announced", run_other:"You are in another group of this course.",
      run_release:"Release my seat", run_release_q:"Release your seat? You stay on the course and can pick another date.",
      run_release_yes:"Release seat", run_keep:"Keep it",
      run_joined:"You are registered. Your dates and link are on this page.", run_released:"Your seat is released. You are still on the course.",
      run_err_full:"This group is now full. Pick another date.", run_err_other:"You are already in another group of this course. Release that seat first.",
      run_err_company:"This group is for another company.", run_err_closed:"This group is no longer open for sign-up.",
      run_placed:"Bassera or your company placed you in this group, so only they can move you.",
      runs_for_course:"Dates you can register for", open_course:"Open the course",
      track_start:"Start this track", track_done:"You are on every course of this track", track_err:"We could not start the track. Please try again.",
      open_doc:"Open the document", open_video:"Watch the video", new_tab:"opens in a new tab",
      lesson_fail:"We could not save this. Please try again.",
      q_missing:"Answer the highlighted questions, then check again.", q_right:"Correct", q_wrong:"Not correct",
      q_passed_before:"You have passed this quiz.",
      cert_valid:"Valid", cert_verify:"Verification page", cert_copy:"Copy the link", cert_copied:"Link copied", cert_print:"Print",
      cert_check_at:"Check this certificate at",
      cert_share_hint:"Anyone with a certificate's link or code can check that it is genuine. They see the name, the course and the dates, nothing else.",
      join_h:"Link to your company", join_p:"If your employer gave you a company code, enter it here.", join_btn:"Link my account",
      join_ok:"Your account is now linked to {name}.", join_bad:"No company uses this code. Check it with the person who gave it to you.",
      join_missed:"The company code you entered when signing up was not recognised, so your account is not linked to a company yet. You can enter the right code on the page",
      help_h:"Need help?", help_p:"For a wrong name on a certificate, a different sign-in email, or to have your account deleted, write to Bassera.",
      help_contact:"Contact Bassera", help_faq:"Questions and answers", help_privacy:"Privacy",
      note_ended:"Your session ended. Sign in again to carry on where you were.",
      note_link:"This link has expired or was already used. Enter your email and we will send you a new one.",
      note_confirmed:"Your email is confirmed. Welcome.",
      resend:"Send the confirmation email again",
      resend_done:"Sent. It can take a few minutes; check the junk folder too.",
      err_pass_weak:"Choose a stronger password: at least 8 characters, and not one that is easy to guess.",
      err_pass_same:"The new password must be different from the current one.",
      sp_name_hint:"This is the name printed on your certificates."
    },
    ar: {
      room_dates:"التواريخ", room_material:"المادة التدريبية", room_fail:"تعذّر تحميل غرفة الدورة. تحقق من اتصالك وحاول مجدداً.", room_cert:"صدرت شهادتك لهذه الدورة.", room_material_none:"لم يضف المدرب مادة بعد.", room_open:"فتح",
      mk_file:"ملف", mk_slides:"عرض تقديمي", mk_video:"تسجيل", mk_link:"رابط",
      room_eval:"التقييم", room_eval_done:"شكرًا لك. استلمنا إجاباتك.", room_eval_send:"إرسال إجاباتي", room_eval_fail:"لم تُرسل إجاباتك. حاول مرة أخرى.", room_eval_need:"يرجى الإجابة عن أسئلة التقييم أولًا.",
      room_rate_low:"ضعيف", room_rate_high:"ممتاز",
      room_q:"أسئلة للمدرب", room_q_ph:"اكتب سؤالك", room_q_send:"اسأل", room_q_wait:"بانتظار إجابة المدرب", room_q_you:"سؤالك", room_q_peer:"سؤال من زميل", room_q_fail:"لم يُرسل سؤالك. حاول مرة أخرى.", room_q_answer:"الإجابة",
      room_new:"تم تأكيد مقعدك. دورتك جاهزة أدناه.",
      room_q_private:"لا يرى سؤالي إلا المدرب", room_q_hint:"يستطيع زملاؤك في المجموعة قراءة الأسئلة والإجابات، إلا إذا اخترت المربع.", room_q_sent:"أُرسل سؤالك. ستظهر الإجابة هنا.",
      room_q_short:"اكتب سؤالك أولًا.", room_q_only_you:"أنت والمدرب فقط", room_eval_mark:"أجب عن الأسئلة المظلّلة ثم أرسل.",
      room_new_tag:"جديد", room_news:"جديد في قاعة دورتك:", room_news_item:"{n} جديد", room_open_course:"افتح قاعة الدورة",
      brand:"بصيرة", nav_dash:"تعلّمي", nav_cat:"الدورات", nav_certs:"الشهادات",
      sign_out:"تسجيل الخروج", back_site:"العودة للموقع",
      foot:"بصيرة — تدريب الشركات ومنصة تعلّم، المملكة العربية السعودية.",

      si_title:"تسجيل الدخول", su_title:"إنشاء حساب",
      sp_title:"عيّن كلمة المرور", sp_sub:"اختر كلمة المرور التي ستستخدمها لتسجيل الدخول.", sp_btn:"حفظ كلمة المرور", sp_done:"تم حفظ كلمة المرور. أهلاً بك.",
      si_kicker:"منصة التعلّم", si_sub:"دوراتك وتقدمك وشهاداتك في مكان واحد.",
      f_email:"البريد الإلكتروني", f_pass:"كلمة المرور", f_name:"الاسم الكامل",
      f_dept:"الإدارة", f_join:"رمز انضمام الشركة", f_join_hint:"اختياري — يربط حسابك بجهة عملك.",
      f_pass_hint:"٨ أحرف على الأقل.",
      do_signin:"دخول", do_signup:"إنشاء الحساب",
      no_account:"ليس لديك حساب؟", have_account:"لديك حساب بالفعل؟",
      err_creds:"البريد الإلكتروني أو كلمة المرور غير صحيحة.",
      err_generic:"حدث خطأ. حاول مرة أخرى.",
      err_exists:"يوجد حساب بهذا البريد الإلكتروني. سجّل الدخول أو أعد تعيين كلمة المرور.",
      err_unconfirmed:"لم يتم تأكيد هذا البريد بعد. افتح رسالة التأكيد التي أرسلناها ثم سجّل الدخول.",
      err_rate:"محاولات كثيرة. يرجى الانتظار بضع دقائق ثم المحاولة مجدداً.",
      err_offline:"تعذّر الوصول إلى الخادم. تحقق من اتصالك وحاول مجدداً.",
      forgot:"نسيت كلمة المرور؟", rs_title:"إعادة تعيين كلمة المرور", rs_sub:"أدخل بريد العمل وسنرسل لك رابطاً لاختيار كلمة مرور جديدة.",
      rs_send:"إرسال الرابط", rs_sent:"إن كان لهذا البريد حساب فسيصله رابط إعادة التعيين. قد يستغرق ذلك دقائق؛ تحقق من مجلد الرسائل غير المرغوبة أيضاً.", rs_back:"العودة لتسجيل الدخول",
      err_fields:"يرجى تعبئة جميع الحقول المطلوبة.",
      err_pass_short:"كلمة المرور يجب أن تكون ٨ أحرف على الأقل.",
      check_email:"تم إنشاء الحساب. تحقق من بريدك لتأكيده ثم سجّل الدخول.",

      nav_account:"حسابي", nav_panel:"لوحة التحكم",
      su_sub:"لن يستغرق سوى دقيقة، ويمكنك التسجيل في دورة بعدها مباشرة.",
      sec_you:"بياناتك", sec_sign:"بيانات الدخول", sec_org:"جهة عملك",
      sec_org_hint:"اتركه فارغاً إذا كنت تسجّل بصفتك الشخصية.",
      optional:"اختياري",
      f_pass2:"تأكيد كلمة المرور", f_show:"إظهار", f_hide:"إخفاء",
      err_name:"أدخل اسمك الكامل.",
      err_email:"أدخل بريداً إلكترونياً صحيحاً.",
      err_pass_match:"كلمتا المرور غير متطابقتين.",

      acc_title:"حسابي", acc_sub:"بياناتك وطريقة دخولك.",
      acc_details:"بياناتك", acc_security:"كلمة المرور",
      acc_type:"نوع الحساب", acc_company:"الشركة", acc_email_ro:"بريد الدخول",
      acc_email_hint:"تواصل مع بصيرة إذا احتجت تغييره.",
      f_lang:"اللغة المفضلة",
      acc_save:"حفظ التغييرات", acc_saved:"تم الحفظ.",
      f_pass_new:"كلمة المرور الجديدة", acc_pass_btn:"تحديث كلمة المرور",
      acc_pass_done:"تم تحديث كلمة المرور.",
      acc_panel_p:"يمكن لحسابك فتح لوحة التحكم.",
      acc_open_panel:"افتح لوحة التحكم",
      role_super_admin:"مدير عام", role_admin:"مشرف", role_trainer:"مدرب",
      role_client_admin:"مسؤول الشركة", role_learner:"متدرب", role_partner:"شريك",

      dash_title:"تعلّمي", dash_sub:"أكمل من حيث توقفت.",
      st_active:"قيد التقدم", st_done:"مكتملة", st_certs:"الشهادات",
      no_courses:"لم تسجّل في أي دورة بعد",
      no_courses_p:"تصفح الدورات وسجّل في أول دورة لك.",
      browse:"تصفح الدورات",
      cat_title:"الدورات", cat_sub:"جميع دورات بصيرة المنشورة.",
      paths_title:"المسارات التعليمية", paths_sub:"برامج تنقلك من دور إلى الذي يليه، دورة بعد دورة.", path_courses:"دورات",
      next_session:"الجلسة القادمة", sessions:"الجلسات", upcoming:"الجلسات القادمة", no_sessions:"لا جلسات مجدولة", announcements:"الإعلانات", ungrouped:"دروس أخرى", venue:"المكان", join_link:"انضم عبر الإنترنت", trainer:"المدرب", expires:"صالحة حتى", expired:"منتهية", revoked:"ملغاة", sp_confirm:"تأكيد كلمة المرور", err_pass_match:"كلمتا المرور غير متطابقتين.", cat_search:"ابحث بالعنوان أو المهارة أو الكلمة المفتاحية", cat_none:"لا توجد دورة مطابقة. جرّب كلمة أخرى.",
      resume:"متابعة", start:"ابدأ", enrol:"سجّل", enrolled:"مسجَّل", view:"افتح",
      enrolling:"جارٍ التسجيل…",
      complete_label:"مكتمل",
      certs_title:"الشهادات", certs_sub:"تصدر تلقائياً عند إكمال الدورة.",
      no_certs:"لا توجد شهادات بعد",
      no_certs_p:"أكمل دورة تمنح شهادة لتحصل على أول شهادة.",
      issued:"تاريخ الإصدار", score:"الدرجة", holder:"ممنوحة إلى",
      lessons:"الدروس", lesson:"الدرس", of:"من",
      mark_done:"تحديد كمكتمل", done:"مكتمل", next:"التالي", prev:"السابق",
      back_course:"العودة للدورة", back_dash:"العودة لتعلّمي",
      q_check:"تحقق من الإجابات", q_retry:"حاول مرة أخرى", q_pass:"ناجح", q_score:"درجتك",
      q_need:"تحتاج {n}٪ لاجتياز هذا الدرس.",
      q_pick:"أجب عن جميع الأسئلة أولاً.",
      course_done:"اكتملت الدورة",
      course_done_p:"تم إصدار شهادتك — تجدها في صفحة الشهادات.",
      loading:"جارٍ التحميل…",
      not_found:"هذه الصفحة غير موجودة.",
      lv_b:"مبتدئ", lv_i:"متوسط", lv_a:"متقدم",
      fm_live:"أونلاين مباشر", fm_self:"ذاتي", fm_site:"في الموقع",
      hrs:"ساعة", sar:"ريال", cert:"شهادة", min:"دقيقة",
      menu:"القائمة",
      view_course:"عرض الدورة", review:"مراجعة", back_cat:"العودة إلى الدورات", cat_found:"عدد الدورات المعروضة: {n}",
      enrol_now:"سجّل في هذه الدورة", enrol_fail:"تعذّر تسجيلك. حاول مرة أخرى.",
      paid_note:"هذه دورة مدفوعة. اطلب مقعدك وسنفتحها لك هنا فور تأكيد حجزك.", paid_cta:"اطلب مقعداً",
      req_q:"هل تطلب مقعداً في {what}؟", req_people:"عدد المشاركين", req_send:"أرسل الطلب", req_cancel:"إلغاء", req_sending:"جارٍ الإرسال…",
      req_ok:"استلمنا طلبك: {what}. سيرد عليك أحد المنسقين بالبريد الإلكتروني خلال يومي عمل بالعرض. يُؤكَّد مقعدك بعد السداد.",
      req_ok_held:"استلمنا طلبك: {what}. نحجز لك مقعداً مبدئياً في هذا الموعد ما دامت المقاعد متاحة. سيرد عليك أحد المنسقين بالبريد الإلكتروني خلال يومي عمل بالعرض. يُؤكَّد مقعدك بعد السداد.",
      req_full_cta:"اسأل عن قائمة الانتظار", req_full_q:"هذا الموعد مكتمل. هل تسأل عن مقعد في قائمة الانتظار في {what}؟",
      req_ok_full:"استلمنا طلبك: {what}. هذا الموعد مكتمل حالياً. سيرد عليك أحد المنسقين بالبريد الإلكتروني خلال يومي عمل بخصوص مقعد في قائمة الانتظار أو موعد آخر.",
      req_people_bad:"أدخل عدداً صحيحاً للمشاركين، من 1 إلى 200.", req_sent:"أُرسل الطلب",
      req_ref:"رقمك المرجعي", req_err:"لم يُرسل الطلب. تحقق من اتصالك وحاول مجدداً.",
      req_wait:"أرسلت عدة طلبات خلال الساعة الماضية. انتظر قليلاً قبل إرسال طلب آخر.",
      preview_lessons:"محتوى الدورة", start_with:"ابدأ الدورة", kind_quiz:"اختبار",
      live_note:"يقدّم هذه الدورة مدرب في مواعيد محددة. تؤكد بصيرة مقعدك في مجموعة، ثم تظهر جلساتك هنا.",
      live_cta:"اسأل عن المواعيد",
      no_lessons:"دروس هذه الدورة غير متاحة على المنصة بعد.",
      course_done_plain:"أنهيت جميع الدروس.", see_cert:"اعرض شهادتك",
      leave:"انسحب من هذه الدورة", leave_q:"هل تريد الانسحاب من هذه الدورة؟ ستُحذف من قائمة تعلّمك، ويمكنك التسجيل فيها لاحقاً.", leave_yes:"نعم، انسحب", leave_no:"أبقِها",
      closed_note:"لم تعد هذه الدورة متاحة. سجلّك فيها محفوظ هنا.", closed_tag:"لم تعد متاحة",
      now_live:"تُعقد الآن", then_session:"ثم", times_local:"المواعيد معروضة بتوقيت جهازك.",
      cohort_cancelled:"أُلغيت هذه المجموعة. ستتواصل معك بصيرة لتحديد موعد جديد.",
      nav_live:"الجلسات المباشرة", live_title:"ورش وجلسات مباشرة",
      live_sub:"اختر موعداً واحجز مقعدك. بعد التسجيل يظهر رابط الاجتماع أو مكان الانعقاد في صفحة دورتك.",
      live_none:"لا توجد مجموعات مفتوحة للتسجيل حالياً.", live_none_cta:"اسأل عن المواعيد القادمة", live_all:"الكل",
      kind_workshop:"ورشة", kind_course:"مجموعة دورة",
      register:"سجّل", registering:"جارٍ التسجيل…", registered:"أنت مسجّل",
      run_open_seats:"مقاعد متاحة", seats_n:"متبقٍّ {n} مقاعد", seats_one:"متبقٍّ مقعد واحد", seats_full:"مكتملة",
      trainer_is:"المدرّب", date_tbd:"الموعد يُعلن لاحقاً", run_other:"أنت في مجموعة أخرى من هذه الدورة.",
      run_release:"أتخلّى عن مقعدي", run_release_q:"هل تتخلّى عن مقعدك؟ تبقى في الدورة ويمكنك اختيار موعد آخر.",
      run_release_yes:"تخلَّ عن المقعد", run_keep:"أبقِه",
      run_joined:"تم تسجيلك. المواعيد والرابط في هذه الصفحة.", run_released:"تم التخلّي عن المقعد. ما زلت في الدورة.",
      run_err_full:"اكتملت هذه المجموعة. اختر موعداً آخر.", run_err_other:"أنت في مجموعة أخرى من هذه الدورة. تخلَّ عن ذلك المقعد أولاً.",
      run_err_company:"هذه المجموعة مخصّصة لشركة أخرى.", run_err_closed:"لم تعد هذه المجموعة مفتوحة للتسجيل.",
      run_placed:"وضعتك بصيرة أو شركتك في هذه المجموعة، لذا لا يستطيع نقلك غيرهما.",
      runs_for_course:"مواعيد يمكنك التسجيل فيها", open_course:"افتح الدورة",
      track_start:"ابدأ هذا المسار", track_done:"أنت مسجّل في كل دورات هذا المسار", track_err:"تعذّر بدء المسار. حاول مرة أخرى.",
      open_doc:"افتح المستند", open_video:"شاهد الفيديو", new_tab:"يفتح في تبويب جديد",
      lesson_fail:"تعذّر الحفظ. حاول مرة أخرى.",
      q_missing:"أجب عن الأسئلة المظلّلة ثم تحقق مرة أخرى.", q_right:"صحيح", q_wrong:"غير صحيح",
      q_passed_before:"لقد اجتزت هذا الاختبار.",
      cert_valid:"سارية", cert_verify:"صفحة التحقق", cert_copy:"انسخ الرابط", cert_copied:"تم نسخ الرابط", cert_print:"طباعة",
      cert_check_at:"تحقق من هذه الشهادة على",
      cert_share_hint:"يستطيع أي شخص لديه رابط الشهادة أو رمزها أن يتحقق من صحتها. يرى الاسم والدورة والتواريخ فقط.",
      join_h:"اربط حسابك بشركتك", join_p:"إذا أعطتك جهة عملك رمز الشركة فأدخله هنا.", join_btn:"اربط حسابي",
      join_ok:"تم ربط حسابك بـ {name}.", join_bad:"لا توجد شركة بهذا الرمز. تحقق منه مع من أعطاك إياه.",
      join_missed:"لم نتعرّف على رمز الشركة الذي أدخلته عند إنشاء الحساب، لذا لم يُربط حسابك بشركة بعد. يمكنك إدخال الرمز الصحيح في صفحة",
      help_h:"تحتاج مساعدة؟", help_p:"لتصحيح الاسم على الشهادة، أو تغيير بريد الدخول، أو حذف حسابك، راسل بصيرة.",
      help_contact:"تواصل مع بصيرة", help_faq:"الأسئلة والأجوبة", help_privacy:"الخصوصية",
      note_ended:"انتهت جلستك. سجّل الدخول مرة أخرى لتكمل من حيث توقفت.",
      note_link:"انتهت صلاحية هذا الرابط أو سبق استخدامه. أدخل بريدك الإلكتروني وسنرسل لك رابطاً جديداً.",
      note_confirmed:"تم تأكيد بريدك الإلكتروني. أهلاً بك.",
      resend:"أعد إرسال رسالة التأكيد",
      resend_done:"أُرسلت. قد تستغرق بضع دقائق؛ تحقق من مجلد الرسائل غير المرغوب فيها أيضاً.",
      err_pass_weak:"اختر كلمة مرور أقوى: ٨ أحرف على الأقل، وليست سهلة التخمين.",
      err_pass_same:"يجب أن تختلف كلمة المرور الجديدة عن الحالية.",
      sp_name_hint:"هذا هو الاسم الذي يُطبع على شهاداتك."
    }
  };

  // The language: an address with ?lang=, else what this browser chose before, else English until
  // the account's own preference is known (see applyProfileLang).
  var ASKED = (location.search.match(/[?&]lang=(ar|en)\b/) || [])[1] || "";
  var CHOSEN = ASKED || localStorage.getItem("basera_lang") || "";
  var CUR = CHOSEN || "en";
  function t(k){ return (T[CUR] && T[CUR][k]) || T.en[k] || k; }

  function setLang(lang, keep){
    CUR = lang;
    if (!keep) { CHOSEN = lang; localStorage.setItem("basera_lang", lang); }
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach(function(el){
      var v = T[lang][el.dataset.i18n];
      if (v !== undefined) el.textContent = v;
    });
    document.querySelectorAll("[data-i18n-label]").forEach(function(el){
      var v = T[lang][el.getAttribute("data-i18n-label")];
      if (v !== undefined) { el.setAttribute("aria-label", v); if (el.hasAttribute("title")) el.setAttribute("title", v); }
    });
    document.querySelectorAll(".lang button").forEach(function(b){
      b.classList.toggle("active", b.dataset.lang === lang);
      b.setAttribute("aria-pressed", b.dataset.lang === lang ? "true" : "false");
    });
    render();
  }
  // A browser that has never chosen a language follows the account's preference after sign-in.
  function applyProfileLang(p){
    if (!CHOSEN && p && (p.lang === "ar" || p.lang === "en") && p.lang !== CUR) setLang(p.lang, true);
  }
  // One-off messages that must survive a change of screen (the session ended, the link expired).
  function note(key){ try { if (key) sessionStorage.setItem("basera_note", key); else sessionStorage.removeItem("basera_note"); } catch (e) {} }
  function takeNote(){ var k = ""; try { k = sessionStorage.getItem("basera_note") || ""; sessionStorage.removeItem("basera_note"); } catch (e) {} return k; }

  // ============================================================
  // Small helpers
  // ============================================================
  // A link with a broken %-escape must open the default page, not an error screen.
  function dec(s){ try { return decodeURIComponent(s); } catch(e){ return s; } }
  function esc(s){
    return String(s == null ? "" : s)
      .replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")
      .replace(/"/g,"&quot;").replace(/'/g,"&#39;");
  }
  // Links typed by staff are written into the page only when they are ordinary web links.
  function safeUrl(u){ u = String(u == null ? "" : u).trim(); return /^https?:\/\//i.test(u) ? u : ""; }
  function L(row, field){                    // localised column picker
    return row[field + "_" + CUR] || row[field + "_en"] || "";
  }
  function paras(text){
    return String(text || "").split(/\n{2,}/).filter(Boolean)
      .map(function(p){ return "<p>" + esc(p).replace(/\n/g,"<br>") + "</p>"; }).join("");
  }
  function initials(name){
    var parts = String(name || "?").trim().split(/\s+/);
    return ((parts[0] || "?")[0] + (parts.length > 1 ? parts[parts.length-1][0] : "")).toUpperCase();
  }
  function el(id){ return document.getElementById(id); }
  // Between two facts on one line: the comma of the language on screen.
  function sep(){ return CUR === "ar" ? "، " : ", "; }

  // ============================================================
  // Session — stored locally, refreshed when the token expires
  // ============================================================
  var SESSION_KEY = "basera_session";
  var session = null;
  try { session = JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); } catch(e){ session = null; }

  function saveSession(s){
    session = s;
    if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s));
    else localStorage.removeItem(SESSION_KEY);
  }
  function signedIn(){ return !!(session && session.access_token); }
  // Whose account this is, read from the access token. A session that came from an invitation
  // or a reset link has a token but no user object, and a company lead, a trainer or staff may
  // read other people's rows, so every "my" request names this id.
  function uid(){
    try {
      if (!session) return "";
      var part = String(session.access_token).split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
      return String(JSON.parse(atob(part + "===".slice((part.length + 3) % 4))).sub || "");
    } catch (e) { return String((session && session.user && session.user.id) || ""); }
  }
  function own(column){ return "&" + column + "=eq." + encodeURIComponent(uid()); }

  function authHeaders(){
    var h = { "apikey": SB_KEY, "Content-Type": "application/json" };
    h["Authorization"] = "Bearer " + (signedIn() ? session.access_token : SB_KEY);
    return h;
  }

  async function refreshSession(){
    if (!session || !session.refresh_token) return false;
    var r = await fetchT(SB_URL + "/auth/v1/token?grant_type=refresh_token", {
      method: "POST",
      headers: { "apikey": SB_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: session.refresh_token })
    });
    if (!r.ok) { saveSession(null); return false; }
    saveSession(await r.json());
    return true;
  }

  // Every request is abandoned after 20 seconds, so no screen waits forever on a stalled connection.
  async function fetchT(url, opts){
    var stop = new AbortController(), timer = setTimeout(function(){ stop.abort(); }, 20000);
    try { return await fetch(url, Object.assign({ signal: stop.signal }, opts || {})); }
    catch (e) { var off = new TypeError("Failed to fetch"); off.offline = true; throw off; }
    finally { clearTimeout(timer); }
  }

  // REST call with one automatic retry after a token refresh.
  async function rest(path, opts, retried){
    opts = opts || {};
    var r = await fetchT(SB_URL + "/rest/v1/" + path, {
      method: opts.method || "GET",
      headers: Object.assign(authHeaders(), opts.headers || {}),
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    if (r.status === 401 && !retried && session) {
      if (await refreshSession()) return rest(path, opts, true);
      saveSession(null);
      note("note_ended");
      location.hash = "#/signin";
      throw new Error("signed out");
    }
    if (!r.ok) {
      var detail = await r.text().catch(function(){ return ""; });
      throw new Error("REST " + r.status + " " + detail);
    }
    if (r.status === 204) return null;
    return r.json().catch(function(){ return null; });
  }

  // Change something on the signed-in account (its password). Refreshes an old token once.
  async function putUser(body, retried){
    var r = await fetchT(SB_URL + "/auth/v1/user", { method: "PUT", headers: authHeaders(), body: JSON.stringify(body) });
    if (r.status === 401 && !retried && await refreshSession()) return putUser(body, true);
    var data = await r.json().catch(function(){ return {}; });
    if (!r.ok) {
      var e = new Error(data.error_description || data.msg || data.message || "auth error");
      e.status = r.status; e.code = data.error_code || data.code || "";
      throw e;
    }
    return data;
  }

  async function auth(endpoint, body){
    var r = await fetchT(SB_URL + "/auth/v1/" + endpoint, {
      method: "POST",
      headers: { "apikey": SB_KEY, "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    var data = await r.json().catch(function(){ return {}; });
    if (!r.ok) {
      var e = new Error(data.error_description || data.msg || data.message || "auth error");
      e.status = r.status;
      throw e;
    }
    return data;
  }

  // ============================================================
  // Data access
  // ============================================================
  // Account types with at least one section in the control panel. Kept in
  // step with A.ROUTES in admin.js — a learner or partner has nothing to
  // manage, so the link is not offered to them.
  var PANEL_ROLES = ["super_admin", "admin", "trainer", "client_admin"];
  function roleLabel(role){
    var k = "role_" + String(role || "");
    var s = t(k);
    return s === k ? (role || "—") : s;
  }

  var cache = { profile:null, courses:null };

  function getProfile(){
    if (cache.profile) return Promise.resolve(cache.profile);
    return rest("profiles?select=id,full_name,email,role,org_id,department,lang" + own("id") + "&limit=1")
      .then(function(rows){ cache.profile = (rows && rows[0]) || null; return cache.profile; });
  }
  function getCourses(){
    if (cache.courses) return Promise.resolve(cache.courses);
    // Published courses, plus any course this account is enrolled in (it may have left the catalogue since).
    return rest("courses?select=id,title_en,title_ar,summary_en,summary_ar,keywords,domain,level,format,hours,price_sar,has_certificate,is_published&order=sort_order")
      .then(function(rows){ cache.courses = rows || []; return cache.courses; });
  }
  function getEnrollments(){
    return rest("enrollments?select=id,course_id,cohort_id,org_id,status,progress_pct,score,assigned_by,enrolled_at,completed_at" + own("user_id") + "&order=enrolled_at.desc");
  }
  // Lessons come without their quiz; the questions come from the server without the answers
  // (lesson_quizzes), so the answer key never reaches the browser.
  function getLessons(courseId){
    return Promise.all([
      rest("lesson_outline?select=id,course_id,module_id,title_en,title_ar,kind,body_en,body_ar,media_url,duration_min,sort_order&course_id=eq." +
        encodeURIComponent(courseId) + "&order=sort_order"),
      rest("rpc/lesson_quizzes", { method: "POST", body: { p_course: courseId } }).catch(function(){ return []; })
    ]).then(function(r){
      var quiz = {};
      (r[1] || []).forEach(function(q){ quiz[q.id] = q.quiz; });
      return (r[0] || []).map(function(l){ l.quiz = quiz[l.id] || null; return l; });
    });
  }
  function getProgress(enrollmentId){
    return rest("lesson_progress?select=lesson_id,score,completed_at&enrollment_id=eq." + encodeURIComponent(enrollmentId));
  }
  function getModules(courseId){
    return rest("course_modules?select=*&course_id=eq." + encodeURIComponent(courseId) + "&order=sort_order").catch(function(){ return []; });
  }
  function getCohorts(){
    // The trainer's name comes from my_cohort_trainers(): a learner cannot read other people's profiles.
    return Promise.all([
      rest("cohorts?select=id,course_id,title,format,starts_at,ends_at,location,meeting_url,status&order=starts_at.asc.nullslast").catch(function(){ return []; }),
      rest("rpc/my_cohort_trainers", { method: "POST", body: {} }).catch(function(){ return []; })
    ]).then(function(r){
      var names = {}; (r[1] || []).forEach(function(x){ if (x && x.cohort_id && x.trainer_name) names[x.cohort_id] = x.trainer_name; });
      return (r[0] || []).map(function(k){ if (names[k.id]) k.trainer_name = names[k.id]; return k; });
    });
  }
  function getSessions(){
    return rest("cohort_sessions?select=*&order=starts_at.asc").catch(function(){ return []; });
  }
  function getAnnouncements(){
    return rest("announcements?select=*&order=published_at.desc&limit=10").catch(function(){ return []; });
  }
  // The course room of a group: what the trainer put there for the people enrolled in it.
  function getRoom(cohortId){
    var k = "cohort_id=eq." + encodeURIComponent(cohortId);
    // A part that could not be read comes back as null, so the room can say so instead of looking empty.
    var none = function(){ return []; }, failed = function(){ return null; };
    return Promise.all([
      rest("cohort_materials?select=id,title_en,title_ar,kind,url,note,created_at&" + k + "&order=sort_order").catch(failed),
      rest("cohort_forms?select=id,title_en,title_ar,intro_en,intro_ar,questions&" + k + "&order=created_at").catch(failed),
      rest("cohort_form_responses?select=form_id" + own("user_id")).catch(none),
      rest("cohort_questions?select=id,user_id,body,answer,answered_at,is_public,created_at&" + k + "&order=created_at.desc&limit=100").catch(failed)
    ]);
  }
  // A seat the office gave to this email becomes an enrolment the first time its owner is here.
  var seatsAsked = "";
  async function claimSeats(){
    if (seatsAsked === uid()) return;
    seatsAsked = uid();
    try {
      var n = await rest("rpc/claim_seats", { method: "POST", body: {} });
      if (Number(n) > 0) { cache.courses = null; note("room_new"); }
    } catch (e) { seatsAsked = ""; }   // not reached this time: ask again on the next screen, not only after a reload
  }
  // When this person last opened each course room, so what was added since can be marked as new.
  // Kept in this browser only: it is a reading aid, not a record.
  function roomSeen(cohortId, stamp){
    var key = "basera_room_seen_" + uid(), all = {};
    try { all = JSON.parse(localStorage.getItem(key) || "{}") || {}; } catch (e) { all = {}; }
    if (stamp === undefined) return all[cohortId] || "";
    all[cohortId] = stamp; try { localStorage.setItem(key, JSON.stringify(all)); } catch (e) {}
  }
  // What changed in the person's course rooms since they last looked: new material and new answers to their questions.
  function getRoomNews(cohortIds){
    if (!cohortIds.length) return Promise.resolve({});
    var list = cohortIds.map(encodeURIComponent).join(",");
    return Promise.all([
      rest("cohort_materials?select=cohort_id,created_at&cohort_id=in.(" + list + ")").catch(function(){ return []; }),
      rest("cohort_questions?select=cohort_id,answered_at" + own("user_id") + "&answered_at=not.is.null").catch(function(){ return []; })
    ]).then(function(res){
      var out = {};
      cohortIds.forEach(function(id){
        var seen = roomSeen(id);
        if (!seen) return;                      // never opened: the whole room is new, the course card says so
        var n = (res[0] || []).filter(function(m){ return m.cohort_id === id && m.created_at > seen; }).length +
                (res[1] || []).filter(function(x){ return x.cohort_id === id && x.answered_at > seen; }).length;
        if (n) out[id] = n;
      });
      return out;
    });
  }
  function getPaths(){
    return Promise.all([
      rest("learning_paths?select=*&is_published=eq.true&order=sort_order").catch(function(){ return []; }),
      rest("learning_path_courses?select=*&order=sort_order").catch(function(){ return []; })
    ]);
  }
  function getCertificates(){
    return rest("certificates?select=code,holder_name,course_id,issued_on,score,is_valid,valid_until" + own("user_id") + "&order=issued_on.desc");
  }
  function enrol(courseId){
    return rest("enrollments", {
      method: "POST",
      headers: { "Prefer": "return=representation" },
      body: { user_id: uid(), course_id: courseId }
    });
  }
  // The server records progress. It checks that the enrolment is yours and the
  // lesson belongs to the course, and it marks a quiz itself against the answer
  // key, so a score cannot be written from the browser.
  function submitLesson(enrollmentId, lessonId, answers){
    return rest("rpc/submit_lesson", {
      method: "POST",
      body: { p_enrollment: enrollmentId, p_lesson: lessonId, p_answers: answers == null ? null : answers }
    });
  }
  // The server's reply to a quiz, made safe to paint.
  function quizVerdict(res, fallbackPass){
    res = res || {};
    var need = typeof res.pass_mark === "number" ? res.pass_mark : fallbackPass;
    if (res.done === true && typeof res.score !== "number") return { score: 100, passed: true, need: need, key: [] };
    var score = typeof res.score === "number" ? Math.max(0, Math.min(100, Math.round(res.score))) : 0;
    return { score: score, passed: res.passed === true, need: need, key: Array.isArray(res.correct) ? res.correct : [] };
  }

  // ============================================================
  // Chrome
  // ============================================================
  function paintChrome(){
    var nav = el("nav"), who = el("who"), menuBtn = el("menuBtn");
    nav.hidden = !signedIn();
    who.hidden = !signedIn();
    menuBtn.hidden = !signedIn();
    if (signedIn()) {
      var name = (cache.profile && cache.profile.full_name) ||
                 (session.user && session.user.email) || "?";
      el("avatar").textContent = initials(name);
      el("avatar").title = name;
    }
    // The control panel is only offered to account types that have
    // something to manage there; the panel re-checks this itself, and
    // RLS decides what they can actually see once inside.
    var panel = el("panelLink");
    if (panel) panel.hidden = !(signedIn() && cache.profile && PANEL_ROLES.indexOf(cache.profile.role) >= 0);
    var route = (location.hash || "").split("/")[1] || "";
    document.querySelectorAll("[data-nav]").forEach(function(a){
      a.classList.toggle("on", a.dataset.nav === route);
    });
  }

  // ============================================================
  // Views
  // ============================================================
  var view = el("view");
  function show(html){
    // A view that started before the session was cleared must not paint over
    // the sign-in form that the hash change already drew.
    if (!signedIn() && html.indexOf('id="authForm"') === -1) return;
    view.innerHTML = html; paintChrome();
    // The tab title and the keyboard focus follow the screen, so a screen reader announces each new page.
    var h = view.querySelector("h1"), here = location.hash.replace(/^#\/?/, "");
    document.title = (h ? h.textContent + " — " : "") + t("brand") + " " + t("si_kicker");
    if (h && here !== lastScreen) {
      h.setAttribute("tabindex", "-1");
      if (lastScreen !== null) { try { h.focus({ preventScroll: true }); } catch (e) {} window.scrollTo(0, 0); }
    }
    lastScreen = here;
  }
  var lastScreen = null;
  function busy(){ view.innerHTML = '<div class="loading"><span class="spin"></span></div>'; }

  // ---------- Auth ----------
  function viewAuth(mode){
    var isUp = mode === "signup";
    show(
      '<div class="form">' +
        '<div class="page-head" style="text-align:center">' +
          '<div class="kicker">' + esc(t("si_kicker")) + '</div>' +
          '<h1>' + esc(isUp ? t("su_title") : t("si_title")) + '</h1>' +
          '<p>' + esc(isUp ? t("su_sub") : t("si_sub")) + '</p>' +
        '</div>' +
        '<div id="authMsg"></div>' +
        '<form id="authForm" novalidate>' +
          (isUp
            ? group(t("sec_you"),
                field("name",  t("f_name"),  "text",  "", true) +
                field("email", t("f_email"), "email", "", true) +
                field("dept",  t("f_dept"),  "text",  "", false)) +
              group(t("sec_sign"),
                field("pass",  t("f_pass"),  "password", t("f_pass_hint"), true, "new-password") +
                field("pass2", t("f_pass2"), "password", "", true, "new-password")) +
              group(t("sec_org"),
                field("join", t("f_join"), "text", t("sec_org_hint"), false))
            : field("email", t("f_email"), "email", "", true) +
              field("pass",  t("f_pass"),  "password", "", true)) +
          '<button class="btn btn-primary" style="width:100%;margin-top:6px" type="submit" id="authBtn">' +
            esc(isUp ? t("do_signup") : t("do_signin")) +
          '</button>' +
        '</form>' +
        (isUp ? "" : '<p style="text-align:center;margin-top:14px;font-size:.9rem"><a href="#/reset" style="color:var(--saffron);text-decoration:underline">' + esc(t("forgot")) + '</a></p>') +
        '<p style="text-align:center;margin-top:16px;font-size:.9rem;color:var(--ink-2)">' +
          esc(isUp ? t("have_account") : t("no_account")) + ' ' +
          '<a href="#/' + (isUp ? "signin" : "signup") + '" style="color:var(--petrol);font-weight:500;text-decoration:underline">' +
            esc(isUp ? t("do_signin") : t("do_signup")) +
          '</a>' +
        '</p>' +
      '</div>'
    );

    el("authForm").addEventListener("submit", function(ev){
      ev.preventDefault();
      submitAuth(isUp);
    });
    var k = takeNote(); if (k) authMsg(t(k), k === "note_ended" ? "" : "ok");
  }

  // "Check your email" and "not confirmed yet" both end with a way to get the email again.
  function offerResend(email, text, kind){
    var box = el("authMsg"); if (!box) return;
    box.innerHTML = '<div class="note ' + (kind || "") + '" role="status">' + esc(text) +
      ' <button type="button" class="linkish" id="resendBtn">' + esc(t("resend")) + '</button></div>';
    el("resendBtn").addEventListener("click", async function(){
      var b = el("resendBtn"); b.disabled = true;
      try {
        await auth("resend?redirect_to=" + encodeURIComponent(location.origin + location.pathname), { type: "signup", email: email });
        authMsg(t("resend_done"), "ok");
      } catch (err) { authMsg(authError(err), "bad"); }
    });
  }

  // Ask for a password-reset link. The answer is the same whether or not the address has an
  // account, so the form cannot be used to find out who is registered.
  function viewReset(){
    show(
      '<div class="form">' +
        '<div class="page-head" style="text-align:center">' +
          '<div class="kicker">' + esc(t("si_kicker")) + '</div>' +
          '<h1>' + esc(t("rs_title")) + '</h1>' +
          '<p>' + esc(t("rs_sub")) + '</p>' +
        '</div>' +
        '<div id="authMsg"></div>' +
        '<form id="authForm" data-kind="reset" novalidate>' +
          field("email", t("f_email"), "email", "", true, "email") +
          '<button class="btn btn-primary" style="width:100%;margin-top:6px" type="submit" id="authBtn">' + esc(t("rs_send")) + '</button>' +
        '</form>' +
        '<p style="text-align:center;margin-top:16px;font-size:.9rem"><a href="#/signin" style="color:var(--petrol);font-weight:500;text-decoration:underline">' + esc(t("rs_back")) + '</a></p>' +
      '</div>'
    );
    var k = takeNote(); if (k) authMsg(t(k), "bad");
    el("authForm").addEventListener("submit", async function(ev){
      ev.preventDefault();
      clearErrors();
      var email = (el("f_email").value || "").trim(), btn = el("authBtn");
      if (!email) { fieldErr("email", t("err_fields")); el("f_email").focus(); return; }
      if (!validEmail(email)) { fieldErr("email", t("err_email")); el("f_email").focus(); return; }
      btn.disabled = true;
      var original = btn.textContent;
      btn.innerHTML = '<span class="spin"></span>';
      try {
        await auth("recover?redirect_to=" + encodeURIComponent(location.origin + location.pathname), { email: email });
        authMsg(t("rs_sent"), "ok");
        el("authForm").reset();
      } catch (err) {
        // Only a rate limit or a lost connection is reported; anything else reads as sent.
        var m = authError(err);
        if (m === t("err_rate") || m === t("err_offline")) authMsg(m, "bad"); else authMsg(t("rs_sent"), "ok");
      }
      btn.disabled = false; btn.textContent = original;
    });
  }

  // A titled block of related fields. Sign-up is long enough that one flat
  // column of inputs reads as a wall; grouping says what each part is for.
  function group(title, inner){
    return '<fieldset class="fgroup"><legend>' + esc(title) + '</legend>' + inner + '</fieldset>';
  }

  function field(id, label, type, hint, required, autocomplete){
    var ac = autocomplete ||
      (type === "password" ? "current-password" : (id === "email" ? "email" : (id === "name" ? "name" : "off")));
    return '<div class="field" data-field="' + id + '">' +
      '<label for="f_' + id + '">' + esc(label) +
        (required ? "" : ' <span class="optional">' + esc(t("optional")) + '</span>') + '</label>' +
      '<input id="f_' + id + '" type="' + type + '" autocomplete="' + ac + '"' + (required ? ' aria-required="true"' : "") + '>' +
      (hint ? '<div class="hint">' + esc(hint) + '</div>' : "") +
      '<div class="ferr" hidden></div>' +
    '</div>';
  }

  // Errors sit under the field they belong to. The banner above the form is
  // kept for what the server says, which belongs to no single field.
  function fieldErr(id, msg){
    var w = document.querySelector('[data-field="' + id + '"] .ferr');
    if (!w) return;
    w.textContent = msg || "";
    w.hidden = !msg;
    var input = el("f_" + id);
    if (input) { input.classList.toggle("bad", !!msg); if (msg) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid"); }
    var _in = el("f_" + id), _er = _in && _in.parentNode.querySelector(".ferr");
    if (_er) { _er.setAttribute("role", "alert"); _er.id = _er.id || ("err_" + id); if (_in) _in.setAttribute("aria-describedby", _er.id); }
  }
  function clearErrors(){
    Array.prototype.forEach.call(document.querySelectorAll(".ferr"), function(w){
      w.hidden = true; w.textContent = "";
    });
    Array.prototype.forEach.call(document.querySelectorAll(".field input"), function(i){
      i.classList.remove("bad"); i.removeAttribute("aria-invalid");
    });
    var m = el("authMsg"); if (m) m.innerHTML = "";
  }
  function validEmail(s){ return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s); }

  function authError(err){
    var msg = String((err && err.message) || ""), status = err && err.status;
    if (err instanceof TypeError || /failed to fetch|networkerror|load failed/i.test(msg)) return t("err_offline");
    if (status === 429 || /rate limit|too many/i.test(msg)) return t("err_rate");
    if (/already registered|already exists/i.test(msg)) return t("err_exists");
    if (/same_password|different from the old/i.test(msg + " " + ((err && err.code) || ""))) return t("err_pass_same");
    if (/weak_password|password should|password is too|pwned|at least \d+ char/i.test(msg + " " + ((err && err.code) || ""))) return t("err_pass_weak");
    if (/not confirmed/i.test(msg)) return t("err_unconfirmed");
    if (/invalid|credential|grant/i.test(msg)) return t("err_creds");
    return t("err_generic");
  }
  function authMsg(text, kind){
    el("authMsg").innerHTML = '<div class="note ' + (kind || "") + '" role="' + (kind === "bad" ? "alert" : "status") + '">' + esc(text) + '</div>';
  }

  // Invitation and password-reset links land here with the session in the URL.
  async function viewSetPassword(){
    var invited = false; try { invited = sessionStorage.getItem("basera_link") === "invite"; } catch (e) {}
    var p = invited ? await getProfile().catch(function(){ return null; }) : null;
    show(
      '<div class="form">' +
        '<div class="page-head" style="text-align:center">' +
          '<div class="kicker">' + esc(t("si_kicker")) + '</div>' +
          '<h1>' + esc(t("sp_title")) + '</h1>' +
          '<p>' + esc(t("sp_sub")) + '</p>' +
        '</div>' +
        '<div id="authMsg"></div>' +
        '<form id="authForm" novalidate>' +
          (p ? field("name", t("f_name"), "text", t("sp_name_hint"), true, "name") : "") +
          field("pass", t("f_pass"), "password", t("f_pass_hint"), true) +
          field("pass2", t("sp_confirm"), "password", "", true) +
          '<button class="btn btn-primary" style="width:100%;margin-top:6px" type="submit" id="authBtn">' + esc(t("sp_btn")) + '</button>' +
        '</form>' +
      '</div>');
    el("f_pass").setAttribute("autocomplete", "new-password");
    if (el("f_pass2")) el("f_pass2").setAttribute("autocomplete", "new-password");
    if (p && el("f_name")) el("f_name").value = p.full_name || "";
    el("authForm").addEventListener("submit", async function(ev){
      ev.preventDefault();
      clearErrors();
      var pass = el("f_pass").value || "", nm = el("f_name") ? (el("f_name").value || "").trim() : "";
      if (el("f_name") && !nm) { fieldErr("name", t("err_name")); el("f_name").focus(); return; }
      if (pass.length < 8) { fieldErr("pass", t("err_pass_short")); el("f_pass").focus(); return; }
      if (el("f_pass2") && el("f_pass2").value !== pass) { fieldErr("pass2", t("err_pass_match")); el("f_pass2").focus(); return; }
      var btn = el("authBtn"); btn.disabled = true;
      try {
        await putUser({ password: pass });
        if (nm && p && nm !== p.full_name) {
          await rest("profiles?id=eq." + encodeURIComponent(uid()), { method: "PATCH", body: { full_name: nm } }).catch(function(){});
          cache.profile = null;
        }
        try { sessionStorage.removeItem("basera_link"); } catch (e) {}
        authMsg(t("sp_done"), "ok");
        setTimeout(function(){ go(wanted()); }, 700);
      } catch (err) {
        authMsg(authError(err), "bad"); btn.disabled = false;
      }
    });
  }

  // Supabase puts the tokens of an invite / recovery / magic link in the
  // URL fragment. Capture them into the session and go set a password.
  function captureAuthRedirect(){
    var h = location.hash || "";
    if (!/(^#|&)(access_token|error|error_code)=/.test(h)) return false;
    var p = {};
    h.replace(/^#/, "").split("&").forEach(function(kv){
      var i = kv.indexOf("="); if (i > 0) p[dec(kv.slice(0, i))] = dec(kv.slice(i + 1).replace(/\+/g, " "));
    });
    // A link that has expired or was used before comes back with an error instead of a session.
    if (!p.access_token) {
      if (!p.error && !p.error_code) return false;
      if (!signedIn()) note("note_link");
      history.replaceState(null, "", location.pathname + location.search + (signedIn() ? "#/dashboard" : "#/reset"));
      return true;
    }
    saveSession({ access_token: p.access_token, refresh_token: p.refresh_token || null, token_type: p.token_type || "bearer", expires_in: Number(p.expires_in) || 3600 });
    cache.profile = null;
    // Invitation and reset links choose a password. A confirmation link already has one.
    var needsPassword = p.type === "invite" || p.type === "recovery";
    try { if (needsPassword) sessionStorage.setItem("basera_link", p.type); } catch (e) {}
    if (p.type === "signup") note("note_confirmed");
    history.replaceState(null, "", location.pathname + location.search + (needsPassword ? "#/setpassword" : "#/dashboard"));
    return true;
  }
  // Open a page. The address may already be the one asked for (a course link opened while signed
  // out keeps its address under the sign-in form), and then nothing would redraw by itself.
  function go(hash){ if (location.hash === hash) render(); else location.hash = hash; }
  // Where to go after signing in: the page that was asked for, else the dashboard.
  function wanted(){
    var h = ""; try { h = sessionStorage.getItem("basera_next") || ""; sessionStorage.removeItem("basera_next"); } catch (e) {}
    return /^#\/(dashboard|catalogue|live|certificates|account|course|lesson)(\/|$)/.test(h) ? h : "#/dashboard";
  }

  async function submitAuth(isUp){
    var btn = el("authBtn");
    var email = (el("f_email").value || "").trim();
    var pass  = el("f_pass").value || "";
    var name  = isUp ? (el("f_name").value || "").trim() : "";

    clearErrors();
    var firstBad = null;
    function bad(id, msg){ fieldErr(id, msg); if (!firstBad) firstBad = id; }

    if (isUp && !name) bad("name", t("err_name"));
    if (!email) bad("email", t("err_fields"));
    else if (!validEmail(email)) bad("email", t("err_email"));
    if (!pass) bad("pass", t("err_fields"));
    else if (isUp && pass.length < 8) bad("pass", t("err_pass_short"));
    if (isUp && pass && (el("f_pass2").value || "") !== pass) bad("pass2", t("err_pass_match"));

    if (firstBad) {
      var f = el("f_" + firstBad);
      if (f) f.focus();
      return;
    }

    btn.disabled = true;
    var original = btn.textContent;
    btn.innerHTML = '<span class="spin"></span>';

    try {
      var data;
      if (isUp) {
        var meta = { full_name: name, lang: CUR };
        var dept = (el("f_dept").value || "").trim();
        var join = (el("f_join").value || "").trim();
        if (dept) meta.department = dept;
        if (join) { meta.join_code = join.toUpperCase(); try { localStorage.setItem("basera_join_tried", "1"); } catch (e) {} }
        data = await auth("signup?redirect_to=" + encodeURIComponent(location.origin + location.pathname), { email: email, password: pass, data: meta });
        // With email confirmation on, signup returns a user but no token.
        if (!data.access_token) {
          btn.disabled = false; btn.textContent = original;
          el("authForm").reset();
          return offerResend(email, t("check_email"), "ok");
        }
      } else {
        data = await auth("token?grant_type=password", { email: email, password: pass });
      }
      saveSession(data);
      cache.profile = null;
      applyProfileLang(await getProfile().catch(function(){ return null; }));
      go(wanted());
    } catch (err) {
      btn.disabled = false; btn.textContent = original;
      var said = authError(err);
      if (said === t("err_unconfirmed")) offerResend(email, said, "bad"); else authMsg(said, "bad");
    }
  }

  // ---------- Dashboard ----------
  async function viewDashboard(){
    busy();
    var res = await Promise.all([getEnrollments(), getCourses(), getCertificates(), getAnnouncements(), getCohorts(), getSessions(), getProfile().catch(function(){ return null; })]);
    var enrs = res[0] || [], courses = res[1] || [], certs = res[2] || [], anns = res[3] || [], cohorts = res[4] || [], sessions = res[5] || [], me = res[6];
    var byId = {};
    courses.forEach(function(c){ byId[c.id] = c; });

    var active = enrs.filter(function(e){ return e.status !== "completed"; });
    var done   = enrs.filter(function(e){ return e.status === "completed"; });

    var roomIds = enrs.filter(function(e){ return e.cohort_id; }).map(function(e){ return e.cohort_id; });
    var news = await getRoomNews(roomIds);
    var cards = enrs.map(function(e){
      var c = byId[e.course_id];
      if (!c) return "";
      var pct = e.progress_pct || 0;
      // A course room (a booked course date) is opened, not started: it has dates and material rather than lessons.
      var room = !!e.cohort_id && c.is_published === false;
      return '<article class="card">' +
        '<div class="meta"><span>' + esc(t("lv_" + c.level)) + '</span><span>' + esc(t("fm_" + c.format)) + '</span>' +
          (c.is_published === false && !e.cohort_id ? '<span class="off">' + esc(t("closed_tag")) + '</span>' : "") + '</div>' +
        '<h3>' + esc(L(c, "title")) + '</h3>' +
        (room ? "" : '<div class="prog-row">' +
          '<div class="prog' + (pct >= 100 ? " done" : "") + '"><i style="width:' + pct + '%"></i></div>' +
          '<span>' + pct + '% ' + esc(t("complete_label")) + '</span>' +
        '</div>') +
        '<div class="foot">' +
          '<a class="btn btn-dark btn-sm" href="#/course/' + encodeURIComponent(c.id) + '">' +
            esc(room ? t("room_open_course") : pct >= 100 ? t("review") : pct > 0 ? t("resume") : t("start")) +
          '</a>' +
          (news[e.cohort_id] ? ' <span class="new-tag">' + esc(t("room_news_item").replace("{n}", news[e.cohort_id])) + '</span>' : "") +
        '</div>' +
      '</article>';
    }).join("");
    var body = cards
      ? '<div class="grid g3">' + cards + '</div>'
      : '<div class="empty">' +
          '<h3>' + esc(t("no_courses")) + '</h3>' +
          '<p style="margin-bottom:18px">' + esc(t("no_courses_p")) + '</p>' +
          '<a class="btn btn-primary" href="#/catalogue">' + esc(t("browse")) + '</a>' +
        '</div>';

    // Sessions of my own groups: the one in progress first, then what is next. Cancelled groups are left out.
    var myCohorts = {}; enrs.forEach(function(e){ if (e.cohort_id) myCohorts[e.cohort_id] = e; });
    var open = {}; cohorts.forEach(function(k){ if (k.status !== "cancelled") open[k.id] = k; });
    var now = Date.now();
    var upcoming = sessions.filter(function(s){ return myCohorts[s.cohort_id] && open[s.cohort_id] && sessionEnd(s) >= now; }).slice(0, 4);
    var side = "";
    if (anns.length) side += '<div class="panel-list"><h2>' + esc(t("announcements")) + '</h2>' + anns.slice(0, 5).map(function(a){
      return '<div class="ann"><b>' + esc(L(a, "title")) + '</b>' + (L(a, "body") ? paras(L(a, "body")) : "") + '<small>' + esc(fmtDate(a.published_at)) + '</small></div>';
    }).join("") + '</div>';
    if (upcoming.length) side += '<div class="panel-list"><h2>' + esc(t("upcoming")) + '</h2>' + upcoming.map(function(s, i){
      var k = open[s.cohort_id] || {}, live = new Date(s.starts_at).getTime() <= now;
      return '<div class="ann"><b>' + esc(fmtDate(s.starts_at)) + (live ? ' <span class="live">' + esc(t("now_live")) + '</span>' : "") + '</b>' +
        '<p><a href="#/course/' + encodeURIComponent(k.course_id || "") + '">' + esc(L(byId[k.course_id] || {}, "title") || "") + '</a>' +
          (s.title ? sep() + esc(s.title) : "") + (k.location ? sep() + esc(k.location) : "") + '</p>' +
        ((live || i === 0) && safeUrl(k.meeting_url) ? '<p><a class="btn btn-primary btn-sm" href="' + esc(safeUrl(k.meeting_url)) + '" target="_blank" rel="noopener">' + esc(t("join_link")) + '</a></p>' : "") +
      '</div>';
    }).join("") + '<p class="fine">' + esc(t("times_local")) + ' <a class="linkish" href="#/live">' + esc(t("nav_live")) + '</a></p></div>';

    // A company code typed at sign-up that matched nothing used to be dropped without a word.
    var hello = takeNote(), missed = false;
    try { missed = localStorage.getItem("basera_join_tried") === "1"; localStorage.removeItem("basera_join_tried"); } catch (e) {}
    show(
      '<div class="page-head"><h1>' + esc(t("dash_title")) + '</h1><p>' + esc(t("dash_sub")) + '</p></div>' +
      (hello === "room_new" ? '<div class="note ok" role="status">' + esc(t(hello)) + '</div>' : "") +
      (Object.keys(news).length ? '<div class="note" role="status">' + esc(t("room_news")) + ' ' + enrs.filter(function(e){ return news[e.cohort_id] && byId[e.course_id]; }).map(function(e){
          return '<a class="linkish" href="#/course/' + encodeURIComponent(e.course_id) + '">' + esc(L(byId[e.course_id], "title")) + '</a> (' + esc(t("room_news_item").replace("{n}", news[e.cohort_id])) + ')';
        }).join(", ") + '</div>' : "") +
      (hello === "note_confirmed" ? '<div class="note ok" role="status">' + esc(t(hello)) + '</div>' : "") +
      (missed && me && !me.org_id ? '<div class="note" role="status">' + esc(t("join_missed")) + ' <a class="linkish" href="#/account">' + esc(t("nav_account")) + '</a></div>' : "") +
      '<div class="grid g3" style="margin-bottom:28px">' +
        stat(active.length, t("st_active")) +
        stat(done.length, t("st_done")) +
        stat(certs.length, t("st_certs"), "#/certificates") +
      '</div>' + (side ? '<div class="dash-split"><div>' + body + '</div><aside>' + side + '</aside></div>' : body)
    );
  }
  function stat(n, label, href){
    var inner = '<div class="n">' + n + '</div><div class="l">' + esc(label) + '</div>';
    return href ? '<a class="stat" href="' + href + '">' + inner + '</a>' : '<div class="stat">' + inner + '</div>';
  }
  function sessionEnd(s){
    var end = new Date(s.ends_at || s.starts_at).getTime(), start = new Date(s.starts_at).getTime();
    return isNaN(end) ? start : Math.max(end, start);
  }


  // ---------- Live groups: workshops and course runs ----------
  // The groups a person may sign up to come from open_runs(), which never carries the meeting link:
  // the link is read from the person's own groups only.
  function getRuns(courseId){
    return rest("rpc/open_runs", { method: "POST", body: courseId ? { p_course: courseId } : {} }).catch(function(){ return null; });
  }
  function runError(err){
    var m = String(err && err.message || "");
    if (err && err.offline) return t("err_offline");
    if (/another group/.test(m)) return t("run_err_other");
    if (/full/.test(m)) return t("run_err_full");
    if (/another company/.test(m)) return t("run_err_company");
    if (/placed you/.test(m)) return t("run_placed");
    if (/not open|finished/.test(m)) return t("run_err_closed");
    return t("err_generic");
  }
  function seatsText(r){
    if (r.capacity == null) return t("run_open_seats");
    if (r.seats_left <= 0) return t("seats_full");
    return r.seats_left === 1 ? t("seats_one") : t("seats_n").replace("{n}", r.seats_left);
  }
  function runDates(r){
    if (!r.starts_at) return t("date_tbd");
    var same = !r.ends_at || String(r.ends_at).slice(0, 10) === String(r.starts_at).slice(0, 10);
    return fmtDay(r.starts_at) + (same ? "" : " – " + fmtDay(r.ends_at));
  }
  // ctx: { mine: cohort id -> my enrolment, byCourse: course id -> my enrolment, courses: course id -> course, link: cohort id -> meeting link, showCourse }
  function runCard(r, ctx){
    var inRun = ctx.mine[r.id], mineHere = ctx.byCourse[r.course_id];
    var inOther = !inRun && mineHere && mineHere.cohort_id;
    var own_ = inRun && (!inRun.assigned_by || inRun.assigned_by === uid());
    var link = inRun ? safeUrl(ctx.link[r.id]) : "";
    var full = r.capacity != null && r.seats_left <= 0;
    var course = ctx.courses[r.course_id] || {};
    var sess = (r.sessions || []).slice(0, 3);
    var action;
    if (inRun) {
      action = '<span class="done-tag">✓ ' + esc(t("registered")) + '</span>' +
        (link ? ' <a class="btn btn-primary btn-sm" href="' + esc(link) + '" target="_blank" rel="noopener">' + esc(t("join_link")) + '</a>' : "") +
        (ctx.showCourse ? ' <a class="btn btn-ghost btn-sm" href="#/course/' + encodeURIComponent(r.course_id) + '">' + esc(t("open_course")) + '</a>' : "") +
        (own_ ? ' <button class="linkish fine" type="button" data-leave="' + esc(r.id) + '">' + esc(t("run_release")) + '</button>' : "");
    } else if (inOther) action = '<span class="fine">' + esc(t("run_other")) + '</span>';
    else if (full) action = '<span class="done-tag off">' + esc(t("seats_full")) + '</span>' + (isPaid(course) ? " " + requestLink(r.course_id, "btn-ghost btn-sm", r, course, true) : "");
    else if (isPaid(course)) action = requestLink(r.course_id, "btn-primary btn-sm", r, course);
    else action = '<button class="btn btn-primary btn-sm" type="button" data-join="' + esc(r.id) + '" data-course="' + esc(r.course_id) + '">' + esc(t("register")) + '</button>';
    return '<article class="card run">' +
      '<div class="meta"><span>' + esc(t(r.kind === "workshop" ? "kind_workshop" : "kind_course")) + '</span><span>' + esc(t("fm_" + r.format)) + '</span><span>' + esc(seatsText(r)) + '</span></div>' +
      '<h3>' + (ctx.showCourse ? '<a href="#/course/' + encodeURIComponent(r.course_id) + '">' + esc(L(course, "title") || r.course_id) + '</a>' : esc(r.title || runDates(r))) + '</h3>' +
      (ctx.showCourse && r.title ? '<p>' + esc(r.title) + '</p>' : "") +
      '<p class="run-when"><b>' + esc(runDates(r)) + '</b></p>' +
      (sess.length ? '<ul class="run-sessions">' + sess.map(function(s){ return '<li>' + esc(fmtDate(s.starts_at)) + (s.title ? sep() + esc(s.title) : "") + '</li>'; }).join("") + '</ul>' : "") +
      (r.location ? '<p class="fine">' + esc(r.location) + '</p>' : "") +
      (r.trainer_name ? '<p class="fine">' + esc(t("trainer_is")) + ': ' + esc(r.trainer_name) + '</p>' : "") +
      '<div class="foot">' + action + '</div>' +
    '</article>';
  }
  // A paid course opens only through a confirmed booking (the server refuses self-enrolment too).
  function isPaid(c){ return !!c && Number(c.price_sar) > 0; }
  // The request is sent from here, with the signed-in person's name and email, the course and the date when
  // one was picked. It lands in the enquiries the office works from, so a coordinator answers with the offer.
  function requestLink(courseId, cls, run, course, full){
    var ref = requestsSent[requestKey(courseId, run && run.id)];
    if (ref) return '<span class="done-tag">✓ ' + esc(t("req_sent")) + '</span>';
    return '<button class="btn ' + (cls || "btn-primary") + '" type="button" data-request="' + esc(courseId) + '"' +
      (run ? ' data-run="' + esc(run.id) + '" data-start="' + esc(String(run.starts_at || "").slice(0, 10)) + '" data-when="' + esc(runDates(run)) + '" data-place="' + esc(run.location || "") + '"' : "") +
      (full ? ' data-full="1"' : "") +
      ' data-title="' + esc(L(course || {}, "title") || courseId) + '" data-title-en="' + esc((course || {}).title_en || "") + '">' + esc(t(full ? "req_full_cta" : "paid_cta")) + '</button>';
  }
  // Requests this account sent in this browser session, so a date already asked for says so instead of asking again.
  var requestsSent = {};
  try { requestsSent = JSON.parse(sessionStorage.getItem("basera_requests") || "{}") || {}; } catch (e) { requestsSent = {}; }
  function requestKey(courseId, runId){ return (uid() || "") + "|" + courseId + "|" + (runId || ""); }
  function requestPeople(v){ var s = String(v == null ? "" : v).trim(); if (!/^[0-9]{1,3}$/.test(s)) return 0; var n = parseInt(s, 10); return n >= 1 && n <= 200 ? n : 0; }
  function requestRef(){ return "BSR-" + new Date().toISOString().slice(2, 10).replace(/-/g, "") + "-" + Math.random().toString(36).slice(2, 6).toUpperCase(); }
  // The line the Bassera Workforce program reads: only letters, digits and - _ . : pass.
  function detailsLine(d){
    var parts = ["form", "course", "date", "start", "seats", "kind"].map(function(k){ var v = String(d[k] == null ? "" : d[k]).replace(/[^A-Za-z0-9_.:-]/g, "").slice(0, 40); return v ? k + "=" + v : ""; }).filter(Boolean);
    return "Details: " + parts.join("; ");
  }
  function requestWhat(b){ return b.dataset.title + (b.dataset.when ? sep() + b.dataset.when : ""); }
  async function sendRequest(b, people){
    var p = (await getProfile().catch(function(){ return null; })) || {};
    var company = "";
    if (p.org_id) { try { var rows = await rest("organizations?select=name&id=eq." + encodeURIComponent(p.org_id)); company = (rows && rows[0] && rows[0].name) || ""; } catch (e) { company = ""; } }
    var email = p.email || (session && session.user && session.user.email) || "", ref = requestRef();
    var lead = p.role === "client_admin", n = lead ? requestPeople(people) || 1 : 1;
    var lines = ["Reference: " + ref,
      detailsLine({ form:"portal", course:b.dataset.request, date:b.dataset.run, start:b.dataset.start, seats:n, kind:lead || n > 1 ? "company" : "individual" }),
      "Place request from the learning portal (signed-in account" + (lead ? ", company lead" : "") + ")",
      "Course: " + b.dataset.request + (b.dataset.titleEn ? " " + b.dataset.titleEn : ""),
      b.dataset.start ? "Chosen date: " + b.dataset.start + (b.dataset.place ? ", " + b.dataset.place : "") : "No date chosen",
      "People: " + n];
    await rest("leads", { method: "POST", body: {
      name: String(p.full_name || email || "Portal user").slice(0, 200), company: company ? company.slice(0, 200) : null, email: String(email).slice(0, 320),
      interest: ("Place request: " + b.dataset.request + (b.dataset.titleEn ? " " + b.dataset.titleEn : "")).slice(0, 300),
      message: lines.join("\n"), source: "portal" } });
    requestsSent[requestKey(b.dataset.request, b.dataset.run)] = ref;
    try { sessionStorage.setItem("basera_requests", JSON.stringify(requestsSent)); } catch (e) {}
    // A seat is held only for one person asking for themselves on a date with places; a company gets an offer first.
    return { ref: ref, full: !lead && !!b.dataset.full, held: !lead && !!b.dataset.run && !b.dataset.full && n === 1 };
  }
  function runContext(enrs, cohorts, courses, showCourse){
    var ctx = { mine: {}, byCourse: {}, link: {}, courses: {}, showCourse: showCourse };
    enrs.forEach(function(e){ ctx.byCourse[e.course_id] = e; if (e.cohort_id) ctx.mine[e.cohort_id] = e; });
    cohorts.forEach(function(k){ ctx.link[k.id] = k.meeting_url; });
    courses.forEach(function(c){ ctx.courses[c.id] = c; });
    return ctx;
  }
  function flashNote(){
    var k = takeNote();
    return (k === "run_joined" || k === "run_released" || k === "room_new" || k === "note_confirmed") ? '<div class="note ok" role="status">' + esc(t(k)) + '</div>' : "";
  }
  async function viewLive(){
    busy();
    var res = await Promise.all([getRuns(), getCourses(), getEnrollments(), getCohorts()]);
    if (res[0] === null) throw new Error("runs unavailable");
    var runs = res[0], ctx = runContext(res[2] || [], res[3] || [], res[1] || [], true);
    var kinds = {}; runs.forEach(function(r){ kinds[r.kind] = true; });
    function list(kind){
      var shown = runs.filter(function(r){ return !kind || r.kind === kind; });
      return shown.length ? '<div class="grid g2">' + shown.map(function(r){ return runCard(r, ctx); }).join("") + '</div>'
        : '<div class="empty"><h3>' + esc(t("live_none")) + '</h3><p style="margin-top:14px"><a class="btn btn-primary" href="contact.html">' + esc(t("live_none_cta")) + '</a></p></div>';
    }
    show(
      '<div class="page-head"><h1>' + esc(t("live_title")) + '</h1><p>' + esc(t("live_sub")) + '</p></div>' + flashNote() + '<div id="runMsg"></div>' +
      (Object.keys(kinds).length > 1 ? '<div class="cat-search"><select id="runKind" aria-label="' + esc(t("live_title")) + '"><option value="">' + esc(t("live_all")) +
        '</option><option value="workshop">' + esc(t("kind_workshop")) + '</option><option value="course">' + esc(t("kind_course")) + '</option></select></div>' : "") +
      '<div id="runList">' + list("") + '</div>'
    );
    var sel = el("runKind");
    if (sel) sel.addEventListener("change", function(){ el("runList").innerHTML = list(sel.value); });
  }

  // ---------- Catalogue ----------
  // Search reads Arabic the way people type it: no vowel marks, and the letter forms that are
  // typed interchangeably (أ إ آ / ا, ى / ي, ة / ه) count as the same.
  function fold(s){
    return String(s == null ? "" : s).toLowerCase()
      .replace(/[ً-ٰٟـ]/g, "")
      .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي")
      .replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي");
  }
  function matches(c, term){
    var words = fold(term).split(/\s+/).filter(Boolean);
    if (!words.length) return true;
    var hay = fold([c.title_en, c.title_ar, c.summary_en, c.summary_ar, c.keywords, c.domain].join(" "));
    return words.every(function(w){ return hay.indexOf(w) !== -1; });
  }

  async function viewCatalogue(){
    busy();
    var res = await Promise.all([getCourses(), getEnrollments(), getPaths()]);
    var all = res[0] || [], enrs = res[1] || [], paths = (res[2] && res[2][0]) || [], pathRows = (res[2] && res[2][1]) || [];
    var courses = all.filter(function(c){ return c.is_published !== false; });
    var mine = {};
    enrs.forEach(function(e){ mine[e.course_id] = e; });
    var byCourse = {}; courses.forEach(function(c){ byCourse[c.id] = c; });
    function pathsBlock(){
      if (!paths.length) return "";
      return '<div class="page-head" style="margin-top:8px"><h2 class="kicker">' + esc(t("paths_title")) + '</h2><p>' + esc(t("paths_sub")) + '</p></div>' +
        '<div class="grid g2" style="margin-bottom:34px">' + paths.map(function(p){
          var cs = pathRows.filter(function(r){ return r.path_id === p.id; }).map(function(r){ return byCourse[r.course_id]; }).filter(Boolean);
          var doneN = cs.filter(function(c){ return mine[c.id] && mine[c.id].status === "completed"; }).length;
          var notIn = cs.filter(function(c){ return !mine[c.id]; }).length;
          return '<article class="card path"><h3>' + esc(L(p, "title")) + '</h3>' + (L(p, "summary") ? '<p>' + esc(L(p, "summary")) + '</p>' : "") +
            '<ol class="path-steps">' + cs.map(function(c){ var e = mine[c.id]; return '<li class="' + (e && e.status === "completed" ? "done" : e ? "active" : "") + '"><a href="#/course/' + encodeURIComponent(c.id) + '">' + esc(L(c, "title")) + '</a></li>'; }).join("") + '</ol>' +
            '<div class="prog-row"><div class="prog' + (cs.length && doneN === cs.length ? " done" : "") + '"><i style="width:' + (cs.length ? Math.round(doneN * 100 / cs.length) : 0) + '%"></i></div><span>' + doneN + ' / ' + cs.length + ' ' + esc(t("path_courses")) + '</span></div>' +
            (cs.length ? '<p style="margin-top:14px">' + (notIn ? '<button class="btn btn-primary btn-sm" type="button" data-track="' + esc(p.id) + '">' + esc(t("track_start")) + '</button>' : '<span class="done-tag">' + esc(t("track_done")) + '</span>') + '</p>' : "") + '</article>';
        }).join("") + '</div>';
    }

    // A card opens the course page. Enrolling is a decision taken there, after seeing what the course holds.
    function card(c){
      var e = mine[c.id], pct = e ? (e.progress_pct || 0) : 0;
      return '<article class="card">' +
        '<div class="meta">' +
          '<span>' + esc(t("lv_" + c.level)) + '</span>' +
          '<span>' + esc(t("fm_" + c.format)) + '</span>' +
          '<span>' + c.hours + " " + esc(t("hrs")) + '</span>' +
          (c.has_certificate ? '<span>' + esc(t("cert")) + '</span>' : "") +
        '</div>' +
        '<h3>' + esc(L(c, "title")) + '</h3>' +
        '<p>' + esc(L(c, "summary")) + '</p>' +
        '<div class="foot">' +
          (e
            ? '<a class="btn btn-ghost btn-sm" href="#/course/' + encodeURIComponent(c.id) + '">' + esc(pct >= 100 ? t("review") : pct > 0 ? t("resume") : t("start")) + '</a>' +
              '<span class="fine">' + esc(t("enrolled")) + '</span>'
            : '<a class="btn btn-primary btn-sm" href="#/course/' + encodeURIComponent(c.id) + '">' + esc(t("view_course")) + '</a>') +
        '</div>' +
      '</article>';
    }
    function grid(term){
      var list = courses.filter(function(c){ return matches(c, term); });
      return { n: list.length, html: list.length
        ? '<div class="grid g3">' + list.map(card).join("") + '</div>'
        : '<div class="empty"><h3>' + esc(t("cat_none")) + '</h3></div>' };
    }

    var first = grid("");
    show(
      '<div class="page-head"><h1>' + esc(t("cat_title")) + '</h1><p>' + esc(t("cat_sub")) + '</p></div>' +
      '<div id="runMsg"></div>' + pathsBlock() +
      '<div class="cat-search"><input type="search" id="catSearch" placeholder="' + esc(t("cat_search")) + '" aria-label="' + esc(t("cat_search")) + '"></div>' +
      '<p class="sr" id="catCount" role="status" aria-live="polite"></p>' +
      '<div id="catGrid">' + first.html + '</div>'
    );
    el("catSearch").addEventListener("input", function(){
      var g = grid(el("catSearch").value);
      el("catGrid").innerHTML = g.html;
      el("catCount").textContent = t("cat_found").replace("{n}", g.n);
    });
  }

  // ---------- Course ----------
  // The order lessons are read in: by module, then by their own order; lessons outside any module last.
  // The outline, the lesson numbers and Previous / Next all follow this one order.
  function ordered(lessons, modules){
    var out = [], seen = {};
    (modules || []).slice().sort(function(a, b){ return a.sort_order - b.sort_order; }).forEach(function(m){
      lessons.forEach(function(l){ if (l.module_id === m.id && !seen[l.id]) { out.push(l); seen[l.id] = true; } });
    });
    lessons.forEach(function(l){ if (!seen[l.id]) out.push(l); });
    return out;
  }
  function facts(c){
    return '<div class="meta" style="margin-bottom:20px">' +
      '<span>' + esc(t("lv_" + c.level)) + '</span>' +
      '<span>' + esc(t("fm_" + c.format)) + '</span>' +
      '<span>' + c.hours + " " + esc(t("hrs")) + '</span>' +
      (c.has_certificate ? '<span>' + esc(t("cert")) + '</span>' : "") +
    '</div>';
  }
  function certLine(course){
    return course.has_certificate
      ? esc(t("course_done_p")) + ' <a class="linkish" href="#/certificates">' + esc(t("see_cert")) + '</a>'
      : esc(t("course_done_plain"));
  }

  async function viewCourse(courseId){
    busy();
    var res = await Promise.all([getCourses(), getEnrollments(), getLessons(courseId), getModules(courseId), getCohorts(), getSessions()]);
    var courses = res[0] || [], enrs = res[1] || [], modules = res[3] || [], cohorts = res[4] || [], sessions = res[5] || [];
    var lessons = ordered(res[2] || [], modules);
    var course = courses.filter(function(c){ return c.id === courseId; })[0];
    var e = enrs.filter(function(x){ return x.course_id === courseId; })[0];
    var closed = !!course && course.is_published === false;
    if (!course || (closed && !e)) {
      return show('<div class="empty"><h1 style="font-size:1.1rem;font-weight:600;color:var(--ink);margin-bottom:14px">' + esc(t("not_found")) + '</h1>' +
        '<a class="btn btn-primary" href="#/catalogue">' + esc(t("browse")) + '</a></div>');
    }
    var withTrainer = course.format !== "self";
    var flashHtml = flashNote();
    var runs = withTrainer && !closed ? (await getRuns(courseId)) || [] : [];
    function runsBlock(){
      var ctx = runContext(enrs, cohorts, courses, false);
      return '<h2 class="kicker" style="margin:6px 0 12px">' + esc(t("runs_for_course")) + '</h2><div id="runMsg"></div>' +
        '<div class="grid g2" style="margin-bottom:26px">' + runs.map(function(r){ return runCard(r, ctx); }).join("") + '</div>';
    }
    var head = function(back, label){
      return '<div class="page-head">' +
        '<div class="kicker"><a href="' + back + '" style="text-decoration:underline">' + esc(label) + '</a></div>' +
        '<h1>' + esc(L(course, "title")) + '</h1>' +
        '<p>' + esc(L(course, "summary")) + '</p>' +
      '</div>';
    };

    // Not enrolled yet: show what the course holds and let the reader decide.
    if (!e) {
      show(
        head("#/catalogue", t("back_cat")) + facts(course) +
        flashHtml + (withTrainer ? (runs.length ? runsBlock() : '<div class="note">' + esc(t("live_note")) + ' <a class="linkish" href="contact.html">' + esc(t("live_cta")) + '</a></div>') : "") +
        '<div id="courseMsg"></div>' +
        (isPaid(course)
          ? '<div class="note" style="margin-bottom:14px">' + esc(t("paid_note")) + '</div><p style="margin-bottom:26px">' + requestLink(courseId, "", null, course) + '</p>'
          : '<p style="margin-bottom:26px"><button class="btn btn-primary" type="button" id="enrolBtn">' + esc(t("enrol_now")) + '</button></p>') +
        (lessons.length
          ? '<div class="toc" style="max-width:640px;position:static"><h2>' + esc(t("preview_lessons")) + ' (' + lessons.length + ')</h2>' + outline(courseId, lessons, modules, {}, true) + '</div>'
          : "")
      );
      if (el("enrolBtn")) el("enrolBtn").addEventListener("click", async function(){
        var b = el("enrolBtn"); b.disabled = true; b.textContent = t("enrolling");
        try { await enrol(courseId); render(); }
        catch (err) {
          b.disabled = false; b.textContent = t("enrol_now");
          el("courseMsg").innerHTML = '<div class="note bad" role="alert">' + esc(err && err.offline ? t("err_offline") : t("enrol_fail")) + '</div>';
        }
      });
      return;
    }

    var prog = await getProgress(e.id) || [];
    // A course room has no lessons to finish: its certificate is issued by Bassera, so say when it is there.
    var roomCert = e.cohort_id && (e.progress_pct || 0) < 100
      ? ((await getCertificates().catch(function(){ return []; })) || []).some(function(c){ return c.course_id === courseId && c.is_valid !== false; }) : false;
    var doneSet = {};
    prog.forEach(function(p){ doneSet[p.lesson_id] = true; });
    var pct = e.progress_pct || 0;
    var nextUp = lessons.filter(function(l){ return !doneSet[l.id]; })[0];
    var canLeave = !closed && !pct && !prog.length && !e.cohort_id && !e.assigned_by;
    var lessonUrl = function(l){ return "#/lesson/" + encodeURIComponent(courseId) + "/" + encodeURIComponent(l.id); };

    show(
      head("#/dashboard", t("back_dash")) + facts(course) + flashHtml +
      (pct >= 100 ? '<div class="note ok"><b>' + esc(t("course_done")) + '.</b> ' + certLine(course) + '</div>' : "") +
      (roomCert ? '<div class="note ok">' + esc(t("room_cert")) + ' <a class="linkish" href="#/certificates">' + esc(t("see_cert")) + '</a></div>' : "") +
      (closed && !e.cohort_id ? '<div class="note">' + esc(t("closed_note")) + '</div>' : "") +
      (lessons.length || pct ? '<div class="prog-row" style="margin-bottom:22px;max-width:460px">' +
        '<div class="prog' + (pct >= 100 ? " done" : "") + '"><i style="width:' + pct + '%"></i></div>' +
        '<span>' + pct + '% ' + esc(t("complete_label")) + '</span>' +
      '</div>' : "") +
      sessionBlock(e, cohorts, sessions) +
      (e.cohort_id ? '<div id="room"></div>' : "") +
      (!e.cohort_id && !closed && runs.length ? runsBlock() : "") +
      (nextUp
        ? '<p style="margin-bottom:24px"><a class="btn btn-primary" id="resumeBtn" href="' + lessonUrl(nextUp) + '">' +
            esc(prog.length ? t("resume") : t("start_with")) + '<span class="btn-sub">' + esc(L(nextUp, "title")) + '</span></a></p>'
        : "") +
      (lessons.length
        ? '<div class="toc" style="max-width:640px;position:static"><h2>' + esc(t("lessons")) + ' (' + lessons.length + ')</h2>' + outline(courseId, lessons, modules, doneSet) + '</div>'
        : (closed || e.cohort_id ? "" : '<div class="empty" style="max-width:640px">' +
            (withTrainer
              ? '<p style="margin-bottom:16px">' + esc(t("live_note")) + '</p><a class="btn btn-primary" href="contact.html">' + esc(t("live_cta")) + '</a>'
              : '<p>' + esc(t("no_lessons")) + '</p>') + '</div>')) +
      (canLeave ? '<div id="courseMsg" style="margin-top:22px"><button class="linkish fine" type="button" id="leaveBtn">' + esc(t("leave")) + '</button></div>' : "")
    );

    if (e.cohort_id && !cohorts.some(function(k){ return k.id === e.cohort_id && k.status === "cancelled"; })) paintRoom(e.cohort_id);

    if (canLeave) el("leaveBtn").addEventListener("click", function(){
      el("courseMsg").innerHTML = '<div class="note" role="alertdialog" aria-label="' + esc(t("leave")) + '">' + esc(t("leave_q")) +
        '<div class="row-btns"><button class="btn btn-dark btn-sm" type="button" id="leaveYes">' + esc(t("leave_yes")) + '</button>' +
        '<button class="btn btn-ghost btn-sm" type="button" id="leaveNo">' + esc(t("leave_no")) + '</button></div></div>';
      el("leaveNo").focus();
      el("leaveNo").addEventListener("click", function(){ render(); });
      el("leaveYes").addEventListener("click", async function(){
        el("leaveYes").disabled = true;
        try { await rest("rpc/withdraw_enrolment", { method: "POST", body: { p_enrollment: e.id } }); location.hash = "#/dashboard"; }
        catch (err) { el("courseMsg").innerHTML = '<div class="note bad" role="alert">' + esc(err && err.offline ? t("err_offline") : t("err_generic")) + '</div>'; }
      });
    });
  }

  // The course room under the dates: material, the evaluation forms that are open, and questions for the trainer.
  // flash: a line to show at the top of the questions after the room was repainted (a question was sent).
  // focusSel: what to move the keyboard to after a repaint, so the confirmation is read out and not lost.
  async function paintRoom(cohortId, flash, focusSel){
    var res = await getRoom(cohortId), host = el("room");
    if (!host) return;
    if (res[0] === null || res[1] === null || res[3] === null) {
      host.innerHTML = '<section class="room-part"><div class="note bad" role="alert">' + esc(t("room_fail")) + '</div>' +
        '<p><button class="btn btn-dark btn-sm" type="button" id="roomAgain">' + esc(t("q_retry")) + '</button></p></section>';
      el("roomAgain").addEventListener("click", function(){ this.disabled = true; paintRoom(cohortId, flash, "#room h2"); });
      return;
    }
    var materials = (res[0] || []).filter(function(m){ return safeUrl(m.url); }), forms = res[1] || [], mine = {}, questions = res[3] || [];
    (res[2] || []).forEach(function(r){ mine[r.form_id] = true; });
    // What was added since the last visit is marked; this visit then counts as seen.
    var seen = roomSeen(cohortId), now = new Date().toISOString();
    function fresh(stamp){ return !!(seen && stamp && stamp > seen); }
    var newTag = '<span class="new-tag">' + esc(t("room_new_tag")) + '</span>';
    // A device clock behind the server's must not leave items "new" after they were seen: take the latest stamp too.
    materials.forEach(function(m){ if (m.created_at > now) now = m.created_at; });
    questions.forEach(function(x){ if (x.answered_at && x.answered_at > now) now = x.answered_at; });
    if (!flash) roomSeen(cohortId, now);

    var mat = '<section class="room-part"><h2>' + esc(t("room_material")) + '</h2>' +
      (materials.length
        ? '<ul class="room-list">' + materials.map(function(m){
            return '<li><span><b>' + esc(L(m, "title")) + '</b>' + (fresh(m.created_at) ? " " + newTag : "") + '<small>' + esc(t("mk_" + m.kind)) + (m.note ? sep() + '<bdi>' + esc(m.note) + '</bdi>' : "") + '</small></span>' +
              '<a class="btn btn-dark btn-sm" href="' + esc(safeUrl(m.url)) + '" target="_blank" rel="noopener">' + esc(t("room_open")) +
                '<span class="sr"> ' + esc(L(m, "title")) + ' (' + esc(t("new_tab")) + ')</span></a></li>';
          }).join("") + '</ul>'
        : '<p class="fine">' + esc(t("room_material_none")) + '</p>') + '</section>';

    var ev = forms.map(function(f){
      var qs = Array.isArray(f.questions) ? f.questions : [];
      if (mine[f.id]) return '<section class="room-part"><h2>' + esc(L(f, "title")) + '</h2><div class="note ok" role="status" tabindex="-1" data-done="' + esc(f.id) + '">' + esc(t("room_eval_done")) + '</div></section>';
      return '<section class="room-part"><h2>' + esc(L(f, "title")) + '</h2>' + (L(f, "intro") ? paras(L(f, "intro")) : "") +
        '<form class="room-form" data-form="' + esc(f.id) + '" novalidate>' + qs.map(function(q, i){
          var name = "q_" + i, label = esc((CUR === "ar" && q.ar) || q.en || q.ar || "");
          if (q.type === "text") return '<label class="room-q"><span>' + label + '</span><textarea name="' + name + '" rows="3" maxlength="1000" dir="auto"></textarea></label>';
          var opts = q.type === "choice" ? (q.options || []) : ["1", "2", "3", "4", "5"];
          // A choice may carry Arabic labels (options_ar); the answer saved is always the first list's value, so results add up.
          var shown = q.type === "choice" && CUR === "ar" && Array.isArray(q.options_ar) && q.options_ar.length === opts.length ? q.options_ar : opts;
          return '<fieldset class="room-q" data-q="' + name + '"><legend>' + label + '</legend><div class="room-opts">' +
            (q.type === "rating" ? '<small aria-hidden="true">' + esc(t("room_rate_low")) + '</small>' : "") +
            opts.map(function(o, oi){
              var aria = q.type === "rating" && (oi === 0 || oi === 4) ? ' aria-label="' + esc(o + " (" + t(oi === 0 ? "room_rate_low" : "room_rate_high") + ")") + '"' : "";
              return '<label><input type="radio" name="' + name + '" value="' + esc(o) + '"' + aria + '><span>' + esc(shown[oi]) + '</span></label>';
            }).join("") +
            (q.type === "rating" ? '<small aria-hidden="true">' + esc(t("room_rate_high")) + '</small>' : "") + '</div></fieldset>';
        }).join("") +
        '<div class="room-msg" role="alert"></div><button class="btn btn-primary" type="submit">' + esc(t("room_eval_send")) + '</button></form></section>';
    }).join("");

    var me = uid();
    var qa = '<section class="room-part"><h2>' + esc(t("room_q")) + '</h2>' +
      (flash ? '<div class="note ok" role="status" tabindex="-1" id="askDone">' + esc(t(flash)) + '</div>' : "") +
      '<form class="room-form" id="askForm" novalidate><label class="sr" for="askBody">' + esc(t("room_q_ph")) + '</label>' +
        '<textarea id="askBody" rows="2" maxlength="2000" dir="auto" placeholder="' + esc(t("room_q_ph")) + '" aria-describedby="askHint"></textarea>' +
        '<p class="fine" id="askHint">' + esc(t("room_q_hint")) + '</p>' +
        '<label class="room-check"><input type="checkbox" id="askPrivate"> <span>' + esc(t("room_q_private")) + '</span></label>' +
        '<div class="room-msg" role="alert"></div><button class="btn btn-dark btn-sm" type="submit">' + esc(t("room_q_send")) + '</button></form>' +
      (questions.length ? '<ul class="room-qa">' + questions.map(function(item){
        var who = item.user_id === me ? t("room_q_you") : t("room_q_peer");
        return '<li><small>' + esc(who) + sep() + esc(fmtDay(item.created_at)) + (item.is_public === false ? sep() + esc(t("room_q_only_you")) : "") + '</small><div dir="auto">' + paras(item.body) + '</div>' +
          (item.answer ? '<div class="room-answer"><small>' + esc(t("room_q_answer")) + (fresh(item.answered_at) ? " " + newTag : "") + '</small><div dir="auto">' + paras(item.answer) + '</div></div>' : '<p class="fine">' + esc(t("room_q_wait")) + '</p>') + '</li>';
      }).join("") + '</ul>' : "") + '</section>';

    host.innerHTML = mat + ev + qa;
    var toFocus = focusSel && host.querySelector(focusSel);
    if (toFocus) { if (!toFocus.hasAttribute("tabindex")) toFocus.setAttribute("tabindex", "-1"); toFocus.focus(); }

    host.querySelectorAll("form[data-form]").forEach(function(form){
      form.addEventListener("submit", async function(evn){
        evn.preventDefault();
        if (form.querySelector("button[type=submit]").disabled) return;   // already on its way
        var f = forms.filter(function(x){ return x.id === form.dataset.form; })[0], msg = form.querySelector(".room-msg"), answers = {}, firstMissing = null;
        form.querySelectorAll(".room-q.need").forEach(function(x){ x.classList.remove("need"); });
        (f.questions || []).forEach(function(q, i){
          var name = "q_" + i, v = "";
          if (q.type === "text") v = (form.elements[name].value || "").trim();
          else {
            var on = form.querySelector('input[name="' + name + '"]:checked'); v = on ? on.value : "";
            if (!v && q.type === "rating") { var box = form.querySelector('[data-q="' + name + '"]'); if (box) { box.classList.add("need"); if (!firstMissing) firstMissing = box; } }
          }
          if (v) answers[q.id || name] = q.type === "rating" ? Number(v) : v;
        });
        if (firstMissing) {
          msg.innerHTML = '<div class="note bad">' + esc(t("room_eval_mark")) + '</div>';
          firstMissing.scrollIntoView({ block: "center", behavior: "smooth" });
          var first = firstMissing.querySelector("input"); if (first) first.focus({ preventScroll: true });
          return;
        }
        var b = form.querySelector("button[type=submit]"); b.disabled = true;
        try {
          await rest("cohort_form_responses", { method: "POST", body: { form_id: f.id, answers: answers } });
          paintRoom(cohortId, "", '[data-done="' + f.id + '"]');
        } catch (err) {
          // Sent twice (another tab, a double tap): the first one counts, so say thank you.
          if (/duplicate|23505|409/.test(String(err && err.message))) return paintRoom(cohortId, "", '[data-done="' + f.id + '"]');
          b.disabled = false;
          msg.innerHTML = '<div class="note bad">' + esc(err && err.offline ? t("err_offline") : t("room_eval_fail")) + '</div>';
        }
      });
    });
    var ask = el("askForm");
    if (ask) ask.addEventListener("submit", async function(evn){
      evn.preventDefault();
      if (ask.querySelector("button").disabled) return;   // already on its way: one question, not two
      var body = (el("askBody").value || "").trim(), msg = ask.querySelector(".room-msg");
      msg.innerHTML = "";
      if (body.length < 2) { msg.innerHTML = '<div class="note bad">' + esc(t("room_q_short")) + '</div>'; el("askBody").focus(); return; }
      var b = ask.querySelector("button"); b.disabled = true;
      try {
        var row = { cohort_id: cohortId, body: body };
        if (el("askPrivate") && el("askPrivate").checked) row.is_public = false;
        await rest("cohort_questions", { method: "POST", body: row });
        await paintRoom(cohortId, "room_q_sent", "#askDone");
      } catch (err) {
        b.disabled = false;
        msg.innerHTML = '<div class="note bad">' + esc(err && err.offline ? t("err_offline") : t("room_q_fail")) + '</div>';
      }
    });
  }

  // Lessons grouped by module, in reading order. As a preview the titles are plain text, not links.
  function outline(courseId, lessons, modules, doneSet, preview){
    var groups = (modules || []).slice().sort(function(a,b){ return a.sort_order - b.sort_order; })
      .map(function(m){ return { title: L(m, "title"), items: lessons.filter(function(l){ return l.module_id === m.id; }) }; })
      .filter(function(g){ return g.items.length; });
    var rest_ = lessons.filter(function(l){ return !l.module_id || !(modules || []).some(function(m){ return m.id === l.module_id; }); });
    if (rest_.length) groups.push({ title: groups.length ? t("ungrouped") : "", items: rest_ });
    var n = 0;
    return groups.map(function(g){
      var done = g.items.filter(function(l){ return doneSet[l.id]; }).length;
      return (g.title ? '<div class="toc-group"><span>' + esc(g.title) + '</span>' + (preview ? "" : '<span>' + done + " / " + g.items.length + '</span>') + '</div>' : "") +
        g.items.map(function(l){
          n++;
          var inner = '<span class="tick' + (doneSet[l.id] ? " done" : "") + '">' + (doneSet[l.id] ? "✓" : "") + '</span>' +
            '<span style="flex:1">' + esc(L(l, "title")) + (doneSet[l.id] ? '<span class="sr"> (' + esc(t("done")) + ')</span>' : "") +
              '<span style="display:block;color:var(--ink-2);font-size:.8rem">' + n + " " + esc(t("of")) + " " + lessons.length + sep() +
                (l.kind === "quiz" ? esc(t("kind_quiz")) : (l.duration_min + " " + esc(t("min")))) + '</span></span>';
          return preview
            ? '<div class="toc-row">' + inner + '</div>'
            : '<a href="#/lesson/' + encodeURIComponent(courseId) + '/' + encodeURIComponent(l.id) + '">' + inner + '</a>';
        }).join("");
    }).join("");
  }
  // The group this enrolment sits in: the session in progress or the next ones, the place and the link.
  function sessionBlock(e, cohorts, sessions){
    var k = e && e.cohort_id ? cohorts.filter(function(x){ return x.id === e.cohort_id; })[0] : null;
    if (!k) return "";
    if (k.status === "cancelled") return '<div class="session-card"><div class="kicker">' + esc(k.title || t("sessions")) + '</div><p>' + esc(t("cohort_cancelled")) + '</p></div>';
    var now = Date.now();
    var ahead = sessions.filter(function(s){ return s.cohort_id === k.id && sessionEnd(s) >= now; }).slice(0, 5);
    return '<div class="session-card">' +
      '<div class="kicker">' + esc(k.title || t("sessions")) + '</div>' +
      (ahead.length
        ? ahead.map(function(s, i){
            var live = new Date(s.starts_at).getTime() <= now;
            return '<div class="session-row"><b>' + esc(live ? t("now_live") : i === 0 ? t("next_session") : t("then_session")) + '</b><span>' + esc(fmtDate(s.starts_at)) + (s.title ? sep() + esc(s.title) : "") + '</span></div>';
          }).join("")
        : (k.starts_at
            ? '<div class="session-row"><b>' + esc(t("room_dates")) + '</b><span>' + esc(fmtDay(k.starts_at)) +
                (k.ends_at && fmtDay(k.ends_at) !== fmtDay(k.starts_at) ? " – " + esc(fmtDay(k.ends_at)) : "") + '</span></div>'
            : '<div class="session-row"><b>' + esc(t("next_session")) + '</b><span>' + esc(t("no_sessions")) + '</span></div>')) +
      (k.location ? '<div class="session-row"><b>' + esc(t("venue")) + '</b><span>' + esc(k.location) + '</span></div>' : "") +
      (k.trainer_name ? '<div class="session-row"><b>' + esc(t("trainer")) + '</b><span>' + esc(k.trainer_name) + '</span></div>' : "") +
      (safeUrl(k.meeting_url) ? '<a class="btn btn-primary btn-sm" href="' + esc(safeUrl(k.meeting_url)) + '" target="_blank" rel="noopener">' + esc(t("join_link")) + '</a>' : "") +
      (ahead.length ? '<p class="fine">' + esc(t("times_local")) + '</p>' : "") +
    '</div>';
  }
  // Dates follow the calendar the training is booked in (Gregorian), in the reader's language.
  function locale(){ return CUR === "ar" ? "ar-SA-u-ca-gregory" : "en-GB"; }
  function fmtDate(s){
    var d = new Date(s); if (isNaN(d.getTime())) return "";
    try { return d.toLocaleString(locale(), { weekday:"short", day:"numeric", month:"short", hour:"2-digit", minute:"2-digit" }); } catch(e){ return d.toISOString().slice(0,16).replace("T"," "); }
  }
  function fmtDay(s){
    var d = new Date(String(s || "").length === 10 ? s + "T12:00:00" : s); if (isNaN(d.getTime())) return String(s || "");
    try { return d.toLocaleDateString(locale(), { day:"numeric", month:"long", year:"numeric" }); } catch(e){ return String(s); }
  }

  // ---------- Lesson ----------
  async function viewLesson(courseId, lessonId){
    busy();
    var res = await Promise.all([getCourses(), getEnrollments(), getLessons(courseId), getModules(courseId)]);
    var courses = res[0] || [], enrs = res[1] || [], lessons = ordered(res[2] || [], res[3] || []);
    var course = courses.filter(function(c){ return c.id === courseId; })[0];
    var e = enrs.filter(function(x){ return x.course_id === courseId; })[0];
    var idx = lessons.map(function(l){ return l.id; }).indexOf(lessonId);
    if (course && !e) { location.hash = "#/course/" + encodeURIComponent(courseId); return; }   // the course page offers to enrol
    if (!course || idx < 0) {
      return show('<div class="empty"><h1 style="font-size:1.1rem;font-weight:600;color:var(--ink);margin-bottom:14px">' + esc(t("not_found")) + '</h1>' +
        '<a class="btn btn-primary" href="#/dashboard">' + esc(t("back_dash")) + '</a></div>');
    }

    var lesson = lessons[idx];
    var prog = await getProgress(e.id) || [];
    var doneSet = {}, scores = {};
    prog.forEach(function(p){ doneSet[p.lesson_id] = true; scores[p.lesson_id] = p.score; });

    var toc = '<nav class="toc" aria-label="' + esc(t("lessons")) + '">' +
      '<h2>' + esc(L(course, "title")) + '</h2>' +
      lessons.map(function(l){
        return '<a class="' + (l.id === lessonId ? "on" : "") + '"' + (l.id === lessonId ? ' aria-current="page"' : "") + ' href="#/lesson/' +
            encodeURIComponent(courseId) + '/' + encodeURIComponent(l.id) + '">' +
          '<span class="tick' + (doneSet[l.id] ? " done" : "") + '">' + (doneSet[l.id] ? "✓" : "") + '</span>' +
          '<span style="flex:1">' + esc(L(l, "title")) + (doneSet[l.id] ? '<span class="sr"> (' + esc(t("done")) + ')</span>' : "") + '</span>' +
        '</a>';
      }).join("") +
    '</nav>';

    var main =
      '<div class="kicker">' +
        esc(t("lesson")) + " " + (idx + 1) + " " + esc(t("of")) + " " + lessons.length +
        ' <a href="#/course/' + encodeURIComponent(courseId) + '" style="text-decoration:underline;margin-inline-start:14px">' +
          esc(t("back_course")) + '</a>' +
      '</div>' +
      '<h1 style="font-size:1.6rem;font-weight:600;margin-bottom:18px">' + esc(L(lesson, "title")) + '</h1>' +
      '<div id="lessonMsg"></div>' +
      '<div id="lessonMain"></div>';

    show('<div class="split lesson-split">' + toc + '<div>' + main + '</div></div>');

    var host = el("lessonMain"), ctx = { course: course, enrollment: e, lessons: lessons, idx: idx, doneSet: doneSet, scores: scores };
    if (lesson.kind === "quiz") renderQuiz(host, lesson, ctx);
    else renderText(host, lesson, ctx);
  }

  function navRow(lessons, idx, courseId, primaryNext){
    var prev = idx > 0 ? lessons[idx-1] : null;
    var next = idx < lessons.length - 1 ? lessons[idx+1] : null;
    var back = CUR === "ar" ? "→" : "←", fwd = CUR === "ar" ? "←" : "→", cls = primaryNext ? "btn-primary" : "btn-ghost";
    return '<div class="lesson-nav">' +
      (prev
        ? '<a class="btn btn-ghost btn-sm" href="#/lesson/' + encodeURIComponent(courseId) + '/' + encodeURIComponent(prev.id) + '"><span aria-hidden="true">' + back + '</span> ' + esc(t("prev")) + '</a>'
        : '<span></span>') +
      (next
        ? '<a class="btn ' + cls + ' btn-sm next" href="#/lesson/' + encodeURIComponent(courseId) + '/' + encodeURIComponent(next.id) + '">' + esc(t("next")) + ' <span aria-hidden="true">' + fwd + '</span></a>'
        : '<a class="btn ' + cls + ' btn-sm next" href="#/course/' + encodeURIComponent(courseId) + '">' + esc(t("back_course")) + '</a>') +
    '</div>';
  }
  // A lesson was just completed: tick it, make "Next" the obvious step, and say so if the course is now finished.
  async function lessonCleared(ctx){
    var tick = view.querySelector('.toc a[aria-current="page"] .tick');
    if (tick) { tick.classList.add("done"); tick.textContent = "✓"; }
    var nx = view.querySelector(".lesson-nav .next");
    if (nx) { nx.classList.remove("btn-ghost"); nx.classList.add("btn-primary"); }
    try {
      var mine = (await getEnrollments() || []).filter(function(x){ return x.id === ctx.enrollment.id; })[0];
      if (mine && (mine.progress_pct || 0) >= 100 && el("lessonMsg")) {
        el("lessonMsg").innerHTML = '<div class="note ok" role="status"><b>' + esc(t("course_done")) + '.</b> ' + certLine(ctx.course) + '</div>';
      }
    } catch (err) { /* the tick is already shown; the course page has the full picture */ }
  }
  // A film the browser can play is shown in the page; a link to a video site opens in a new tab.
  function isVideoFile(u){ return /\.(mp4|webm|m4v|mov|ogv|ogg)(\?|#|$)/i.test(String(u || "")); }
  function media(lesson){
    var u = safeUrl(lesson.media_url);
    if (!u) return "";
    if (lesson.kind === "video" && isVideoFile(u))
      return '<div style="margin-bottom:20px"><video controls preload="metadata" style="width:100%;border-radius:var(--radius)" src="' + esc(u) + '"></video></div>';
    return '<p style="margin-bottom:18px"><a class="btn btn-ghost btn-sm" href="' + esc(u) + '" target="_blank" rel="noopener">' +
      esc(lesson.kind === "video" ? t("open_video") : t("open_doc")) + ' <span aria-hidden="true">↗</span><span class="sr"> (' + esc(t("new_tab")) + ')</span></a></p>';
  }

  function renderText(host, lesson, ctx){
    var isDone = !!ctx.doneSet[lesson.id];
    host.innerHTML =
      media(lesson) +
      '<div class="lesson-body">' + paras(L(lesson, "body")) + '</div>' +
      '<div style="margin-top:28px" id="doneWrap">' +
        (isDone
          ? '<span class="done-tag">✓ ' + esc(t("done")) + '</span>'
          : '<button class="btn btn-primary" type="button" id="doneBtn">' + esc(t("mark_done")) + '</button>') +
      '</div>' +
      navRow(ctx.lessons, ctx.idx, lesson.course_id, isDone);

    if (!isDone) {
      el("doneBtn").addEventListener("click", async function(){
        var b = el("doneBtn");
        b.disabled = true;
        b.innerHTML = '<span class="spin"></span>';
        el("lessonMsg").innerHTML = "";
        try {
          await submitLesson(ctx.enrollment.id, lesson.id, null);
          ctx.doneSet[lesson.id] = true;
          el("doneWrap").innerHTML = '<span class="done-tag" role="status">✓ ' + esc(t("done")) + '</span>';
          await lessonCleared(ctx);
          var nx = view.querySelector(".lesson-nav .next"); if (nx) nx.focus();
        } catch (err) {
          b.disabled = false;
          b.textContent = t("mark_done");
          el("lessonMsg").innerHTML = '<div class="note bad" role="alert">' + esc(err && err.offline ? t("err_offline") : t("lesson_fail")) + '</div>';
        }
      });
    }
  }

  function renderQuiz(host, lesson, ctx){
    var qs = Array.isArray(lesson.quiz) ? lesson.quiz : [];
    var isDone = !!ctx.doneSet[lesson.id], before = ctx.scores[lesson.id], again = false;

    host.innerHTML =
      (isDone ? '<div class="note ok">' + esc(t("q_passed_before")) + (typeof before === "number" ? " " + esc(t("q_score")) + " " + before + "%." : "") + '</div>' : "") +
      '<div id="quizMsg" tabindex="-1"></div>' +
      '<form id="quizForm" novalidate>' +
        qs.map(function(q, qi){
          var opts = q["options_" + CUR] || q.options_en || [];
          return '<fieldset class="q" data-q="' + qi + '">' +
            '<legend>' + (qi + 1) + '. ' + esc(q["q_" + CUR] || q.q_en) + '</legend>' +
            opts.map(function(o, oi){
              return '<label class="opt" data-opt="' + oi + '">' +
                '<input type="radio" name="q' + qi + '" value="' + oi + '">' +
                '<span>' + esc(o) + '</span>' +
              '</label>';
            }).join("") +
          '</fieldset>';
        }).join("") +
        '<div id="quizNeed"></div>' +
        '<button class="btn btn-primary" type="submit" id="quizBtn">' + esc(t("q_check")) + '</button>' +
      '</form>' +
      navRow(ctx.lessons, ctx.idx, lesson.course_id, isDone);

    function clearMarks(){
      host.querySelectorAll(".opt").forEach(function(o){
        o.classList.remove("right", "wrong");
        var m = o.querySelector(".mark"); if (m) m.parentNode.removeChild(m);
      });
      host.querySelectorAll(".q").forEach(function(b){ b.classList.remove("need"); });
    }

    el("quizForm").addEventListener("submit", async function(ev){
      ev.preventDefault();
      var b = el("quizBtn");
      if (again) {                                   // "Try again" clears the sheet first
        again = false; clearMarks();
        host.querySelectorAll("input[type=radio]").forEach(function(i){ i.checked = false; });
        el("quizMsg").innerHTML = ""; b.textContent = t("q_check");
        var top = host.querySelector(".q"); if (top) { top.scrollIntoView({ block: "start", behavior: "smooth" }); var f = top.querySelector("input"); if (f) f.focus({ preventScroll: true }); }
        return;
      }
      var answers = [], firstMissing = null;
      qs.forEach(function(q, qi){
        var block = host.querySelector('[data-q="' + qi + '"]'), picked = block.querySelector("input:checked");
        block.classList.toggle("need", !picked);
        if (!picked && !firstMissing) firstMissing = block;
        answers.push(picked ? parseInt(picked.value, 10) : -1);
      });
      if (firstMissing) {
        el("quizNeed").innerHTML = '<div class="note bad" role="alert">' + esc(t("q_missing")) + '</div>';
        firstMissing.scrollIntoView({ block: "center", behavior: "smooth" });
        var first = firstMissing.querySelector("input"); if (first) first.focus({ preventScroll: true });
        return;
      }
      el("quizNeed").innerHTML = "";

      // The server marks the quiz and records a pass.
      var res;
      b.disabled = true;
      b.innerHTML = '<span class="spin"></span>';
      try {
        res = await submitLesson(ctx.enrollment.id, lesson.id, answers);
      } catch (err) {
        b.disabled = false;
        b.textContent = t("q_check");
        el("quizNeed").innerHTML = '<div class="note bad" role="alert">' +
          esc(err && (err.offline || err instanceof TypeError) ? t("err_offline") : t("lesson_fail")) + '</div>';
        return;
      }
      var v = quizVerdict(res, PASS_MARK);

      // After a pass every right answer is shown. After a miss the server sends only the score, not the
      // answer key, so a second try is still a test.
      clearMarks();
      if (v.passed) qs.forEach(function(q, qi){
        var block = host.querySelector('[data-q="' + qi + '"]');
        var correct = v.key[qi];
        block.querySelectorAll(".opt").forEach(function(o){
          var oi = parseInt(o.dataset.opt, 10), mine = oi === answers[qi], right = oi === correct;
          if (!(mine || (v.passed && right))) return;
          o.classList.add(right ? "right" : "wrong");
          o.insertAdjacentHTML("beforeend", '<span class="mark">' + (right ? "✓ " + esc(t("q_right")) : "✗ " + esc(t("q_wrong"))) + '</span>');
        });
      });

      el("quizMsg").innerHTML =
        '<div class="note ' + (v.passed ? "ok" : "bad") + '" role="status">' +
          '<b>' + esc(t("q_score")) + " " + v.score + '%</b>' +
          (v.passed ? " — " + esc(t("q_pass")) + "." : " — " + esc(t("q_need").replace("{n}", v.need))) +
        '</div>';
      el("quizMsg").scrollIntoView({ block: "start", behavior: "smooth" });
      try { el("quizMsg").focus({ preventScroll: true }); } catch (e2) {}

      if (v.passed) {
        // The result stays on screen. The reader moves on when ready.
        ctx.doneSet[lesson.id] = true;
        host.querySelectorAll("input[type=radio]").forEach(function(i){ i.disabled = true; });
        b.hidden = true;
        lessonCleared(ctx);
      } else {
        again = true;
        b.disabled = false;
        b.textContent = t("q_retry");
      }
    });
  }

  // ---------- Certificates ----------
  // A certificate is valid, expired (past its "valid until" date) or withdrawn by Bassera.
  function certState(c, today){
    if (c.is_valid === false) return "revoked";
    return c.valid_until && String(c.valid_until).slice(0, 10) < String(today).slice(0, 10) ? "expired" : "valid";
  }
  function verifyUrl(code){
    try { return new URL("verify.html?code=" + encodeURIComponent(code), location.href.split("#")[0]).href; }
    catch (e) { return "verify.html?code=" + encodeURIComponent(code); }
  }
  function copyText(text){
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    return new Promise(function(ok, no){
      var i = document.createElement("textarea"); i.value = text; i.setAttribute("readonly", ""); i.style.position = "fixed"; i.style.opacity = "0";
      document.body.appendChild(i); i.select();
      try { document.execCommand("copy") ? ok() : no(); } catch (e) { no(e); }
      i.parentNode.removeChild(i);
    });
  }

  async function viewCertificates(){
    busy();
    var res = await Promise.all([getCertificates(), getCourses()]);
    var certs = res[0] || [], courses = res[1] || [];
    var byId = {};
    courses.forEach(function(c){ byId[c.id] = c; });
    var today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

    show(
      '<div class="page-head"><h1>' + esc(t("certs_title")) + '</h1><p>' + esc(t("certs_sub")) + '</p></div>' +
      (certs.length
        ? '<div class="grid g2">' + certs.map(function(c){
            var course = byId[c.course_id], state = certState(c, today), link = verifyUrl(c.code);
            var label = state === "revoked" ? t("revoked") : state === "expired" ? t("expired") + (c.valid_until ? " " + fmtDay(c.valid_until) : "") : t("cert_valid");
            return '<div class="cert' + (state === "valid" ? "" : " off") + '">' +
              '<div class="kicker">' + esc(t("cert")) + ': <span class="cert-state ' + state + '">' + esc(label) + '</span></div>' +
              '<div class="code">' + esc(c.code) + '</div>' +
              '<h2>' + esc(course ? L(course, "title") : c.course_id) + '</h2>' +
              '<p class="cert-line">' + esc(t("holder")) + ": " + esc(c.holder_name) + '</p>' +
              '<p class="cert-line">' + esc(t("issued")) + ": " + esc(fmtDay(c.issued_on)) +
                (c.score != null ? sep() + esc(t("score")) + ": " + c.score + "%" : "") + '</p>' +
              (state === "valid" && c.valid_until ? '<p class="cert-line">' + esc(t("expires")) + " " + esc(fmtDay(c.valid_until)) + '</p>' : "") +
              '<p class="cert-line print-only">' + esc(t("cert_check_at")) + " " + esc(link) + '</p>' +
              '<div class="cert-actions">' +
                '<a class="btn btn-ghost btn-sm" href="' + esc(link) + '" target="_blank" rel="noopener">' + esc(t("cert_verify")) + '</a>' +
                '<button class="btn btn-ghost btn-sm" type="button" data-copy="' + esc(link) + '">' + esc(t("cert_copy")) + '</button>' +
                '<button class="btn btn-ghost btn-sm" type="button" data-print>' + esc(t("cert_print")) + '</button>' +
              '</div>' +
            '</div>';
          }).join("") + '</div>' +
          '<p class="fine" style="margin-top:16px">' + esc(t("cert_share_hint")) + '</p>'
        : '<div class="empty">' +
            '<h2 style="font-size:1.1rem;font-weight:600;color:var(--ink);margin-bottom:6px">' + esc(t("no_certs")) + '</h2>' +
            '<p style="margin-bottom:18px">' + esc(t("no_certs_p")) + '</p>' +
            '<a class="btn btn-primary" href="#/catalogue">' + esc(t("browse")) + '</a>' +
          '</div>')
    );
    view.querySelectorAll("[data-copy]").forEach(function(b){
      b.addEventListener("click", function(){
        copyText(b.getAttribute("data-copy")).then(function(){
          b.textContent = t("cert_copied");
          setTimeout(function(){ b.textContent = t("cert_copy"); }, 2200);
        }, function(){ window.prompt(t("cert_copy"), b.getAttribute("data-copy")); });
      });
    });
    view.querySelectorAll("[data-print]").forEach(function(b){
      b.addEventListener("click", function(){
        var card = b.closest(".cert");
        document.body.classList.add("print-cert"); card.classList.add("print-me");
        var undo = function(){ document.body.classList.remove("print-cert"); card.classList.remove("print-me"); window.removeEventListener("afterprint", undo); };
        window.addEventListener("afterprint", undo);
        window.print();
      });
    });
  }

  // ---------- Account ----------
  function accMsg(text, kind){
    var w = el("accMsg");
    if (w) w.innerHTML = '<div class="note ' + (kind || "") + '" role="' + (kind === "bad" ? "alert" : "status") + '">' + esc(text) + '</div>';
  }

  async function viewAccount(){
    busy();
    var p = (await getProfile()) || {};
    // Only staff and company leads can read organizations under RLS, so a
    // plain learner simply gets nothing back and the row is left out.
    var company = "";
    if (p.org_id) {
      try {
        var rows = await rest("organizations?select=name&id=eq." + encodeURIComponent(p.org_id));
        company = (rows && rows[0] && rows[0].name) || "";
      } catch (e) { company = ""; }
    }

    function ro(label, value, hint){
      return '<div class="ro"><span>' + esc(label) + '</span><b>' + esc(value || "—") + '</b>' +
             (hint ? '<div class="hint">' + esc(hint) + '</div>' : "") + '</div>';
    }

    show(
      '<div class="form">' +
        '<div class="page-head">' +
          '<h1>' + esc(t("acc_title")) + '</h1>' +
          '<p>' + esc(t("acc_sub")) + '</p>' +
        '</div>' +
        '<div id="accMsg"></div>' +
        '<form id="accForm" novalidate>' +
          group(t("acc_details"),
            field("fullname", t("f_name"), "text", "", true, "name") +
            field("department", t("f_dept"), "text", "", false) +
            '<div class="field"><label for="f_lang">' + esc(t("f_lang")) + '</label>' +
              '<select id="f_lang"><option value="en">English</option><option value="ar">العربية</option></select>' +
            '</div>' +
            ro(t("acc_email_ro"), p.email, t("acc_email_hint")) +
            ro(t("acc_type"), roleLabel(p.role)) +
            (company ? ro(t("acc_company"), company) : "")) +
          '<button class="btn btn-primary" style="width:100%" type="submit" id="accBtn">' + esc(t("acc_save")) + '</button>' +
        '</form>' +
        '<form id="pwForm" novalidate style="margin-top:26px">' +
          group(t("acc_security"),
            field("npass",  t("f_pass_new"), "password", t("f_pass_hint"), true, "new-password") +
            field("npass2", t("f_pass2"),    "password", "", true, "new-password")) +
          '<button class="btn" style="width:100%" type="submit" id="pwBtn">' + esc(t("acc_pass_btn")) + '</button>' +
        '</form>' +
        (!p.org_id && p.role === "learner"
          ? '<form id="joinForm" novalidate style="margin-top:26px">' +
              group(t("join_h"), '<p class="fine" style="margin-bottom:12px">' + esc(t("join_p")) + '</p>' + field("joincode", t("f_join"), "text", "", true)) +
              '<button class="btn" style="width:100%" type="submit" id="joinBtn">' + esc(t("join_btn")) + '</button>' +
            '</form>'
          : "") +
        '<div class="note" style="margin-top:26px"><b>' + esc(t("help_h")) + '</b> ' + esc(t("help_p")) +
          '<div class="row-btns"><a class="linkish" href="contact.html">' + esc(t("help_contact")) + '</a>' +
          '<a class="linkish" href="faq.html">' + esc(t("help_faq")) + '</a>' +
          '<a class="linkish" href="privacy.html">' + esc(t("help_privacy")) + '</a></div></div>' +
        (PANEL_ROLES.indexOf(p.role) >= 0
          ? '<div class="note" style="margin-top:26px">' + esc(t("acc_panel_p")) + ' ' +
            '<a href="admin.html" style="color:var(--petrol);font-weight:500;text-decoration:underline">' +
              esc(t("acc_open_panel")) + '</a></div>'
          : "") +
      '</div>'
    );

    el("f_fullname").value   = p.full_name  || "";
    el("f_department").value = p.department || "";
    el("f_lang").value       = CUR;      // the language on screen; saving keeps it

    el("accForm").addEventListener("submit", async function(ev){
      ev.preventDefault();
      clearErrors();
      var nm = (el("f_fullname").value || "").trim();
      if (!nm) { fieldErr("fullname", t("err_name")); el("f_fullname").focus(); return; }
      var btn = el("accBtn"); btn.disabled = true;
      try {
        var lang = el("f_lang").value === "ar" ? "ar" : "en";
        var changedLang = lang !== CUR;
        await rest("profiles?id=eq." + encodeURIComponent(uid()), {
          method: "PATCH",
          headers: { "Prefer": "return=representation" },
          body: {
            full_name: nm,
            department: (el("f_department").value || "").trim() || null,
            lang: lang
          }
        });
        cache.profile = null;
        await getProfile().catch(function(){});
        if (changedLang) {
          // Repaint the whole screen so the new language applies everywhere,
          // not just to the header labels.
          setLang(lang);
          await viewAccount();
        }
        accMsg(t("acc_saved"), "ok");
        paintChrome();
      } catch (err) {
        accMsg(err.offline ? t("err_offline") : t("err_generic"), "bad");
      }
      var b2 = el("accBtn"); if (b2) b2.disabled = false;
    });

    if (el("joinForm")) el("joinForm").addEventListener("submit", async function(ev){
      ev.preventDefault();
      clearErrors();
      var code = (el("f_joincode").value || "").trim();
      if (!code) { fieldErr("joincode", t("err_fields")); el("f_joincode").focus(); return; }
      var btn = el("joinBtn"); btn.disabled = true;
      try {
        var name = await rest("rpc/join_company", { method: "POST", body: { p_code: code } });
        cache.profile = null;
        await viewAccount();
        accMsg(t("join_ok").replace("{name}", String(name || "")), "ok");
      } catch (err) {
        btn.disabled = false;
        if (/No company uses/.test(String(err && err.message))) { fieldErr("joincode", t("join_bad")); el("f_joincode").focus(); }
        else accMsg(err && err.offline ? t("err_offline") : t("err_generic"), "bad");
      }
    });

    el("pwForm").addEventListener("submit", async function(ev){
      ev.preventDefault();
      clearErrors();
      var a = el("f_npass").value || "", b = el("f_npass2").value || "";
      if (a.length < 8) { fieldErr("npass", t("err_pass_short")); el("f_npass").focus(); return; }
      if (a !== b) { fieldErr("npass2", t("err_pass_match")); el("f_npass2").focus(); return; }
      var btn = el("pwBtn"); btn.disabled = true;
      try {
        await putUser({ password: a });
        el("f_npass").value = ""; el("f_npass2").value = "";
        accMsg(t("acc_pass_done"), "ok");
      } catch (err) {
        accMsg(authError(err), "bad");
      }
      btn.disabled = false;
    });
  }

  // ============================================================
  // Router
  // ============================================================
  async function render(){
    var parts = (location.hash || "").replace(/^#\/?/, "").split("/").map(dec);
    var route = parts[0] || "";

    if (!signedIn()) {
      if (/^(dashboard|catalogue|live|certificates|account|course|lesson)$/.test(route)) {
        try { sessionStorage.setItem("basera_next", location.hash); } catch (e) {}
      }
      if (route === "reset") return viewReset();
      if (route !== "signup") route = "signin";
      return route === "signup" ? viewAuth("signup") : viewAuth("signin");
    }
    if (route === "setpassword") return viewSetPassword();
    if (route === "signin" || route === "signup" || route === "reset" || route === "") {
      location.hash = "#/dashboard";
      return;
    }

    try {
      applyProfileLang(await getProfile().catch(function(){ return null; }));
      await claimSeats();
      if (route === "dashboard")         await viewDashboard();
      else if (route === "catalogue")    await viewCatalogue();
      else if (route === "live")         await viewLive();
      else if (route === "certificates") await viewCertificates();
      else if (route === "account")      await viewAccount();
      else if (route === "course")       await viewCourse(parts[1]);
      else if (route === "lesson")       await viewLesson(parts[1], parts[2]);
      else show('<div class="empty"><h1 style="font-size:1.1rem;font-weight:600;color:var(--ink);margin-bottom:14px">' + esc(t("not_found")) + '</h1>' +
        '<a class="btn btn-primary" href="#/dashboard">' + esc(t("nav_dash")) + '</a></div>');
    } catch (err) {
      if (String(err.message) !== "signed out") {
        // The technical detail goes to the console; the learner gets a sentence and a way to retry.
        if (window.console) console.error(err);
        show('<div class="empty"><h1 role="alert" style="font-size:1.1rem;font-weight:600;color:var(--ink);margin-bottom:6px">' + esc(err.offline ? t("err_offline") : t("err_generic")) + '</h1>' +
             '<p style="margin-top:14px"><button class="btn btn-primary" type="button" id="againBtn">' + esc(t("q_retry")) + '</button></p></div>');
        var again = el("againBtn"); if (again) again.addEventListener("click", function(){ busy(); render(); });
      }
    }
  }

  // ============================================================
  // Wiring
  // ============================================================
  document.querySelectorAll(".lang button").forEach(function(b){
    b.addEventListener("click", function(){
      setLang(b.dataset.lang);
      if (signedIn() && cache.profile && cache.profile.lang !== b.dataset.lang) {
        cache.profile.lang = b.dataset.lang;
        rest("profiles?id=eq." + encodeURIComponent(uid()), { method: "PATCH", body: { lang: b.dataset.lang } }).catch(function(){});
      }
    });
  });
  var requestAsked = null, requestBoxEl = null;   // the "Request a place" button whose question is open, and where it is shown
  function requestBox(b){
    var card = b.closest(".run");
    if (!card) return el("courseMsg") || el("runMsg");
    var x = card.querySelector(".req-box");
    if (!x) { x = document.createElement("div"); x.className = "req-box"; card.appendChild(x); }
    return x;
  }
  // Keyboard: Escape closes an open question (request or release), Enter in "How many people" sends it.
  view.addEventListener("keydown", function(ev){
    var q = ev.target.closest && ev.target.closest(".note");
    if (!q) return;
    var no = q.querySelector("[data-request-no], [data-leave-no]"), yes = q.querySelector("[data-request-yes]");
    if (ev.key === "Escape" && no) { ev.preventDefault(); no.click(); }
    else if (ev.key === "Enter" && ev.target.id === "reqPeople" && yes) { ev.preventDefault(); yes.click(); }
  });
  // One listener serves every register, release and track button, whichever screen drew them.
  view.addEventListener("click", async function(ev){
    var j = ev.target.closest("[data-join]"), lv = ev.target.closest("[data-leave]"), ly = ev.target.closest("[data-leave-yes]");
    var ln = ev.target.closest("[data-leave-no]"), tk = ev.target.closest("[data-track]");
    var msg = el("runMsg");
    function say(html){ if (msg) msg.innerHTML = html; }
    var rq = ev.target.closest("[data-request]"), ry = ev.target.closest("[data-request-yes]"), rn = ev.target.closest("[data-request-no]");
    if (rq || ry || rn) {
      // A request made on a date speaks inside that date's card; one made on the course speaks under the course.
      var b = rq || requestAsked, box = rq ? requestBox(rq) : requestBoxEl;
      if (!b || !box) return;
      if (rq) {
        // One question at a time: a second button closes the first question, so Send always means what it says.
        Array.prototype.forEach.call(view.querySelectorAll("[data-request-yes]"), function(y){ var n = y.closest(".note"); if (n) n.remove(); });
        requestAsked = rq; requestBoxEl = box;
        var lead = cache.profile && cache.profile.role === "client_admin";
        box.innerHTML = '<div class="note" role="group" aria-labelledby="reqAsk"><span id="reqAsk">' + esc(t(rq.dataset.full ? "req_full_q" : "req_q").replace("{what}", requestWhat(rq))) + '</span>' +
          (lead ? '<label class="req-people"><span>' + esc(t("req_people")) + '</span><input type="number" id="reqPeople" min="1" max="200" step="1" value="1" inputmode="numeric" aria-describedby="reqErr"></label>' : "") +
          '<div id="reqErr" class="req-err" role="alert"></div>' +
          '<div class="row-btns"><button class="btn btn-dark btn-sm" type="button" data-request-yes>' + esc(t("req_send")) + '</button>' +
          '<button class="btn btn-ghost btn-sm" type="button" data-request-no>' + esc(t("req_cancel")) + '</button></div></div>';
        var first = box.querySelector(lead ? "#reqPeople" : "[data-request-yes]"); if (first) { first.focus(); if (first.select) first.select(); }
        box.scrollIntoView({ block: "nearest" });
      } else if (rn) { box.innerHTML = ""; requestAsked = null; if (b.isConnected) b.focus(); }
      else {
        if (ry.disabled) return;
        var pin = el("reqPeople"), bad = el("reqErr");
        if (pin && !requestPeople(pin.value)) {
          pin.setAttribute("aria-invalid", "true"); if (bad) bad.textContent = t("req_people_bad"); pin.focus(); return;
        }
        if (pin) pin.removeAttribute("aria-invalid");
        if (bad) bad.textContent = "";
        ry.disabled = true; ry.textContent = t("req_sending");
        try {
          var sent = await sendRequest(b, pin ? pin.value : 1);
          box.innerHTML = '<div class="note ok" role="status" tabindex="-1">' + esc(t(sent.full ? "req_ok_full" : sent.held ? "req_ok_held" : "req_ok").replace("{what}", requestWhat(b))) +
            '<b class="req-ref">' + esc(t("req_ref")) + ': <span dir="ltr">' + esc(sent.ref) + '</span></b></div>';
          requestAsked = null;
          if (b.isConnected) { var tag = document.createElement("span"); tag.className = "done-tag"; tag.textContent = "✓ " + t("req_sent"); b.replaceWith(tag); }
          box.firstChild.focus();
        } catch (err) {
          // The question stays open with the reason, so the person can press Send again.
          var m = String(err && err.message || "");
          if (!ry.isConnected) return;   // the session ended and the sign-in page took over
          ry.disabled = false; ry.textContent = t("req_send");
          if (bad) bad.textContent = err && err.offline ? t("err_offline") : /54000|Too many|many messages/.test(m) ? t("req_wait") : t("req_err");
          ry.focus();
        }
      }
      return;
    }
    if (j) {
      var was = j.textContent; j.disabled = true; j.textContent = t("registering");
      try { await rest("rpc/join_run", { method: "POST", body: { p_cohort: j.dataset.join } }); note("run_joined"); go("#/course/" + encodeURIComponent(j.dataset.course)); }
      catch (err) { j.disabled = false; j.textContent = was; say('<div class="note bad" role="alert">' + esc(runError(err)) + '</div>'); }
    } else if (lv) {
      say('<div class="note" role="alertdialog" aria-label="' + esc(t("run_release")) + '">' + esc(t("run_release_q")) +
        '<div class="row-btns"><button class="btn btn-dark btn-sm" type="button" data-leave-yes="' + esc(lv.dataset.leave) + '">' + esc(t("run_release_yes")) + '</button>' +
        '<button class="btn btn-ghost btn-sm" type="button" data-leave-no>' + esc(t("run_keep")) + '</button></div></div>');
      var no = view.querySelector("[data-leave-no]"); if (no) no.focus();
    } else if (ln) { say(""); }
    else if (ly) {
      ly.disabled = true;
      try { await rest("rpc/leave_run", { method: "POST", body: { p_cohort: ly.dataset.leaveYes } }); note("run_released"); render(); }
      catch (err) { ly.disabled = false; say('<div class="note bad" role="alert">' + esc(runError(err)) + '</div>'); }
    } else if (tk) {
      tk.disabled = true;
      try { await rest("rpc/enrol_track", { method: "POST", body: { p_path: tk.dataset.track } }); render(); }
      catch (err) { tk.disabled = false; say('<div class="note bad" role="alert">' + esc(err && err.offline ? t("err_offline") : t("track_err")) + '</div>'); }
    }
  });
  // Signing out ends the session on the server as well, so a copied token stops working, and
  // other open tabs (the control panel shares this sign-in) follow through the storage event.
  function signOut(){
    if (signedIn()) fetchT(SB_URL + "/auth/v1/logout?scope=local", { method: "POST", headers: authHeaders() }).catch(function(){});
    saveSession(null);
    cache.profile = null; cache.courses = null;
    try { sessionStorage.removeItem("basera_next"); } catch (e) {}
    el("nav").classList.remove("open");
    location.hash = "#/signin";
    render();
  }
  el("signOut").addEventListener("click", signOut);
  if (el("navOut")) el("navOut").addEventListener("click", signOut);
  window.addEventListener("storage", function(ev){
    if (ev.key !== SESSION_KEY) return;
    var was = uid();
    try { session = JSON.parse(ev.newValue || "null"); } catch (e) { session = null; }
    if (uid() !== was) { cache.profile = null; cache.courses = null; render(); }
  });
  el("menuBtn").addEventListener("click", function(){
    el("menuBtn").setAttribute("aria-expanded", el("nav").classList.toggle("open") ? "true" : "false");
  });
  view.addEventListener("click", function(ev){
    var a = ev.target.closest && ev.target.closest("a[href^='#/']");
    if (a) el("nav").classList.remove("open");
  });
  window.addEventListener("hashchange", function(){
    el("nav").classList.remove("open");
    // An invite or reset link followed while the portal is already open
    // only changes the fragment, so catch it here as well as at boot.
    captureAuthRedirect();
    render();
  });

  // Boot: pick up an invite / reset link if there is one, apply saved language, then route.
  captureAuthRedirect();
  document.documentElement.lang = CUR;
  document.documentElement.dir = CUR === "ar" ? "rtl" : "ltr";
  setLang(CUR);
})();
