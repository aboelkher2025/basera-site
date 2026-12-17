/* Bassera Workforce: a clickable demo of AI employees running Bassera's own operations.
   Reads the live course catalogue (js/catalogue.js) so every price, level and duration the
   AI employees quote comes from the same file the public site uses. Everything else here
   (clients, enquiries, certificates, dates) is sample data, and the AI replies are scripted:
   nothing leaves the browser. State is kept in localStorage under "bassera-workforce". */
(function () {
"use strict";
const CAT = window.BASERA_CATALOGUE || { fields: [], courses: [] };
const CFG = window.BASERA_CONFIG || {};
const OWNER = { name: "Abuelkher", title: "Managing Director" };
const VAT = 0.15;

const IC={dash:'<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
inbox:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-5.4A8 8 0 1 1 21 12z"/>',
appr:'<path d="M12 3 4 6v6c0 5 3.4 8 8 9 4.6-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
tasks:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 8v6M12 8v9M16 8v4"/>',
meet:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
emp:'<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-7 7-7s7 3 7 7"/><path d="M17 4a4 4 0 0 1 0 8M22 21c0-3-2-5.5-4.5-6.5"/>',
org:'<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-4h12v4"/>',
kn:'<path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-6a3 3 0 0 0-3 3"/><path d="M20 4v14h-7"/>',
jr:'<path d="M8 3h11v18H8a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3z"/><path d="M9 8h6M9 12h6M9 16h4"/>',
runs:'<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 6H15a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h6.5"/>',
audit:'<path d="M3 12h4l3-8 4 16 3-8h4"/>',
sys:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><path d="M10 6.5h4a3 3 0 0 1 3 3V14M14 17.5h-4a3 3 0 0 1-3-3V10"/>',
plus:'<path d="M12 5v14M5 12h14"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',chk:'<path d="m5 12 5 5 9-10"/>',send:'<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>',
play:'<path d="M7 4v16l13-8z"/>',shield:'<path d="M12 3 4 6v6c0 5 3.4 8 8 9 4.6-1 8-4 8-9V6z"/>',hand:'<path d="M8 13V5a1.5 1.5 0 0 1 3 0v6M11 10V3.5a1.5 1.5 0 0 1 3 0V10M14 10V5a1.5 1.5 0 0 1 3 0v8c0 4-3 8-7 8s-6-2-7-5l-1.5-4a1.5 1.5 0 0 1 2.6-1.4L6 13"/>'};
const LOGO='<svg viewBox="15 15 96 60" aria-hidden="true"><path d="M45 18 C 59 33, 59 57, 45 72 C 31 57, 31 33, 45 18 Z" fill="currentColor"/><path d="M17 31 H34 M17 45 H32 M17 59 H34 M56 32 L99 45 M58 45 H99 M56 58 L99 45" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="103" cy="45" r="5.5" fill="#FF8A1F"/></svg>';
const ic=(k,s)=>`<svg class="i" viewBox="0 0 24 24"${s?` style="width:${s}px;height:${s}px"`:''}>${IC[k]}</svg>`;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=s=>document.querySelector(s);
const isAr=s=>/[\u0600-\u06FF]/.test(s);
const now=()=>new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
const sar=n=>'SAR '+Math.round(n).toLocaleString('en-US');
const arNum=n=>Math.round(n).toLocaleString('ar-SA');
const norm=s=>String(s).toLowerCase().replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));

/* ---------- the catalogue, as the AI employees read it ---------- */
const LV={F:'Foundation',P:'Practitioner',A:'Advanced',E:'Executive'};
const LVAR={F:'تأسيسي',P:'ممارس',A:'متقدم',E:'تنفيذي'};
const course=code=>CAT.courses.find(c=>c.code===code);
const dur=c=>Array.isArray(c.d)?(c.d[0]===c.d[1]?c.d[0]+' day'+(c.d[0]>1?'s':''):c.d[0]+' to '+c.d[1]+' days'):c.d==='h35'?'35 contact hours':c.d==='qual'?'by qualification route':'by arrangement';
const durAr=c=>Array.isArray(c.d)?(c.d[0]===c.d[1]?(c.d[0]===1?'يوم واحد':c.d[0]===2?'يومان':arNum(c.d[0])+' أيام'):'من '+arNum(c.d[0])+' إلى '+arNum(c.d[1])+' أيام'):c.d==='h35'?'٣٥ ساعة تدريبية':c.d==='qual'?'حسب مسار الشهادة':'حسب الاتفاق';
const days=c=>Array.isArray(c.d)?c.d[1]:c.d==='h35'?5:3;
const dayRate=c=>Math.round((c.ih[0]+c.ih[1])/2/500)*500;
const STOP=new Set(['the','and','for','with','course','courses','training','دوره','دورات','تدريب','في','من','على','عن','هل','عندكم','عندك','لدي','نحتاج','نبغي','ابغي','ابي','to','a','an','of','in','i','we','you','do','have','is','for','your','our','my','skills','مهارات','and','لـ','ل','need','needs','want','like','team','teams','please','hi','hello','what','does','seat','cost','price','register','new','would','can','about','training','اريد','ممكن','لدينا','نريد','كم','التكلفه','السعر','الجدد']);
function findCourses(text,max=3){
  const code=(text.match(/\b([A-Z]{2})-?(\d{2})\b/i)||[]);
  if(code[1]){const c=course(code[1].toUpperCase()+'-'+code[2]);if(c)return [c]}
  const words=norm(text).replace(/\d+\s+(?:[a-z\u0600-\u06ff-]+\s+){0,2}?(?:people|participants|staff|employees|managers|supervisors|engineers|members|موظف\S*|شخص|متدرب\S*)/g,' ').replace(/[^\p{L}\p{N}\s]/gu,' ').split(/\s+/).map(w=>w.replace(/^(?:وال|بال|لل|ال)(?=..)/,'')).filter(w=>w.length>1&&!STOP.has(w)&&!STOP.has('ال'+w)).map(w=>/^[a-z]{7,}$/.test(w)?w.slice(0,-3):/^[\u0600-\u06ff]{5,}$/.test(w)?w.replace(/(?:ين|ون|ات|ه)$/,''):w);
  if(!words.length)return [];
  const alias={pmp:'PM-01',shrm:'HR-01',cipd:'HR-06',cissp:'AI-01',ceh:'AI-01',ifrs:'FN-02',cips:'SC-01',scrum:'PM-03',agile:'PM-03','power':'AI-03','الذكاء':'AI-02','ذكاء':'AI-02','ai':'AI-02'};
  const T=CAT.courses.map(c=>[norm(c.en.t+' '+c.ar.t),norm(c.en.who+' '+c.ar.who)]);
  const idf=w=>Math.log((CAT.courses.length+1)/(1+T.filter(([t,h])=>t.includes(w)||h.includes(w)).length));
  const scored=CAT.courses.map((c,i)=>{const [t,h]=T[i];let n=0;for(const w of words){if(alias[w]===c.code)n+=12;if(t.includes(w))n+=3*idf(w);else if(h.includes(w))n+=idf(w)}return {c,n}}).filter(x=>x.n>=4).sort((a,b)=>b.n-a.n);
  return scored.filter(x=>x.n>=scored[0].n*.5).slice(0,max).map(x=>x.c);
}

/* ---------- roles, tools, sample records ---------- */
const TEAMS=[
{k:'sales',n:'Sales',lead:'faisal',color:'#f0468a',mission:'Turn enquiries and accounts into signed programmes',kpi:[['Enquiry reply time','4 min','under 15 min'],['Proposal win rate','38%','40%'],['Booked this quarter','SAR 412,000','SAR 500,000']]},
{k:'ops',n:'Operations',lead:'reem',color:'#0f766e',mission:'Deliver every cohort on time and prove the result',kpi:[['Cohorts on schedule','11 of 12','all'],['Score gain, last 5 cohorts','+24 points','+20 points'],['Certificates within 2 days','94%','95%']]},
{k:'finance',n:'Finance',lead:'majed',color:'#c2410c',mission:'Bill, collect, pay and plan the money',kpi:[['Days sales outstanding','34 days','30 days'],['Gross margin per cohort','46%','45%'],['Forecast accuracy','91%','90%']]},
{k:'marketing',n:'Marketing',lead:'lama',color:'#7c3aed',mission:'Fill the pipeline and keep the brand consistent',kpi:[['Qualified leads this month','58','70'],['Cost per lead','SAR 96','SAR 90'],['Website enquiry conversion','3.1%','3.5%']]},
{k:'product',n:'Product',lead:'ghada',color:'#2d5bff',mission:'Keep the catalogue and the learning platform worth buying',kpi:[['Courses refreshed this quarter','9','15'],['Learner completion','78%','80%'],['Platform uptime','99.9%','99.5%']]},
{k:'innovation',n:'Innovation',lead:'sultan',color:'#0e7490',mission:'Find, test and launch what Bassera sells next',kpi:[['Experiments this quarter','4','6'],['Pilots turned into offers','1','2'],['Funding applications','2','3']]}];
const teamOf=k=>TEAMS.find(t=>t.k===k)||{k:'hq',n:'Office of the MD',color:'#1b2580',lead:'rakan',mission:'Coordinate the six teams for the Managing Director',kpi:[]};
const R=(k,team,t,d,tools)=>({k,team,t,d,tools});
const ROLES=[
R('cos','hq','Chief of Staff','Writes the daily digest, runs the leadership review, watches the AI budget and routes work no team owns.',['kb_search','create_task','delegate','schedule_meeting','write_report']),
R('saleslead','sales','Sales Lead & Proposals','Owns the pipeline, prices in-house programmes from the catalogue and sends proposals once approved.',['catalogue','crm','kb_search','send_proposal','create_task','delegate']),
R('enquiry','sales','Enquiries & Inside Sales','Answers WhatsApp and website enquiries in Arabic and English, books seats, qualifies company leads.',['wa_reply','lead_inbox','catalogue','kb_search','create_task']),
R('account','sales','Account Manager','Looks after signed clients, sells annual calendars and shared-cohort seats, runs renewals.',['crm','catalogue','send_proposal','create_task']),
R('tenders','sales','Tenders & Bids','Watches tender portals and prepares bid documents for human sign-off.',['tenders','catalogue','kb_search','write_report']),
R('coord','ops','Training Coordinator (lead)','Plans cohorts, sends joining instructions, tracks attendance, publishes confirmed dates to the website.',['roster','send_joining','create_task','delegate']),
R('trainers','ops','Trainers & Venues','Books trainers from the bench and venues, within a SAR 5,000 limit per booking.',['roster','book_trainer','create_task']),
R('quality','ops','Quality & Assessment','Runs the pre and post assessments and writes each client\'s results report.',['assess','roster','write_report']),
R('certs','ops','Certificates & Learner Support','Helps learners on the portal, checks certificate codes, issues certificates when the rules are met.',['verify_cert','roster','issue_cert','kb_search']),
R('finlead','finance','Finance Manager (lead)','Owns the budget, monthly accounts and VAT returns, and prices exceptions.',['ledger','payments','write_report','delegate']),
R('billing','finance','Billing & Collections','Issues VAT e-invoices, sends payment links, follows up overdue invoices.',['payments','crm','invoice','create_task']),
R('payables','finance','Payables & Trainer Payouts','Pays suppliers and pays each trainer\'s revenue share per cohort.',['ledger','roster','pay']),
R('fpa','finance','Planning & Analysis','Forecasts revenue and cash, tracks margin per course and AI running costs.',['ledger','payments','write_report']),
R('mktlead','marketing','Marketing Lead','Owns the marketing plan, the brand voice and the yearly training-calendar campaign.',['kb_search','catalogue','draft_post','delegate']),
R('content','marketing','Content & Social','Writes LinkedIn posts, course announcements and case studies, in Arabic and English.',['catalogue','kb_search','draft_post']),
R('campaigns','marketing','Campaigns & Search','Runs paid campaigns and SEO for the website\'s course pages.',['analytics','ads','catalogue']),
R('mktanalyst','marketing','Marketing Analyst','Reports the funnel from first visit to booked seat, and which channel each lead came from.',['analytics','lead_inbox','write_report']),
R('prodlead','product','Product Lead','Owns the catalogue and platform roadmap and decides what is built next with the owner.',['catalogue','kb_search','edit_catalogue','delegate']),
R('od','product','OD & Learning Design','Runs skills-gap diagnoses and designs in-house programmes around them.',['catalogue','kb_search','survey','write_report']),
R('curriculum','product','Curriculum Developer','Writes course outlines, exercises and quizzes, keeps Arabic and English materials in step.',['catalogue','kb_search','edit_catalogue']),
R('platform','product','Platform Product Manager','Looks after the learner portal and the control panel: requests, bugs, release notes.',['lms','kb_search','create_task']),
R('innlead','innovation','Innovation Lead','Keeps the portfolio of ideas, runs the quarterly demo day, proposes which pilots become offers.',['kb_search','web_research','write_report','delegate']),
R('research','innovation','Market & Technology Research','Tracks the Saudi training market, competitors, regulation and new AI tools.',['web_research','kb_search','write_report']),
R('prototype','innovation','Prototype Builder','Builds pilots, such as an AI learning coach or the digital-employee offer for clients.',['prototype','kb_search','lms']),
R('partners','innovation','Partnerships & Funding','Finds partners, awarding bodies and training subsidies Bassera and its clients can use.',['web_research','crm','write_report'])];
const TOOLS={wa_reply:['Reply on WhatsApp','A'],lead_inbox:['Read website enquiries','A'],catalogue:['Search the course catalogue',''],kb_search:['Search knowledge',''],create_task:['Create tasks',''],
crm:['Read client records','B'],send_proposal:['Send proposals to clients','C'],roster:['Read cohort rosters','B'],book_trainer:['Book trainers and venues','C'],send_joining:['Send joining instructions','C'],
survey:['Send diagnosis surveys','C'],verify_cert:['Verify certificate codes',''],issue_cert:['Issue certificates','C'],payments:['Read payments and receivables','B'],invoice:['Issue VAT e-invoices','C'],
delegate:['Delegate to other employees',''],schedule_meeting:['Schedule meetings',''],write_report:['Publish reports',''],draft_post:['Draft posts',''],
tenders:['Read tender portals','A'],assess:['Run assessments','B'],ledger:['Read the ledger','B'],pay:['Pay suppliers and trainers','C'],analytics:['Read site analytics',''],ads:['Run ad campaigns','C'],
edit_catalogue:['Edit the catalogue','C'],lms:['Manage the learner portal','B'],web_research:['Research the web','A'],prototype:['Build prototypes','']};
const CERTS={'BSR-2026-00417':['Abdullah Al-Shehri','عبدالله الشهري','SS-03','12 November 2026'],'BSR-2026-00388':['Nada Al-Otaibi','ندى العتيبي','LD-02','2 October 2026'],'BSR-2026-00352':['Saad Al-Dossari','سعد الدوسري','HR-05','18 September 2026']};
const COHORTS={'PM-01':['Live online · Sun & Tue evenings','8 March 2027','٨ مارس ٢٠٢٧'],'HR-05':['Classroom · Riyadh','7 February 2027','٧ فبراير ٢٠٢٧'],'LD-02':['Classroom · Riyadh','21 January 2027','٢١ يناير ٢٠٢٧'],'AI-02':['Blended · Riyadh','14 February 2027','١٤ فبراير ٢٠٢٧'],'SS-02':['Live online','3 February 2027','٣ فبراير ٢٠٢٧']};

function seed(){
const P=(id,name,role,mgr,auto)=>{const r=ROLES.find(x=>x.k===role);return {id,name,role,title:r.t.replace(' (lead)',''),team:r.team,mgr,auto}};
const E=[P('rakan','Rakan','cos','owner','Act with limits'),
P('faisal','Faisal','saleslead','rakan','Supervised'),P('noura','Noura','enquiry','faisal','Act with limits'),P('turki','Turki','account','faisal','Supervised'),P('mishal','Mishal','tenders','faisal','Draft only'),
P('reem','Reem','coord','rakan','Supervised'),P('hamad','Hamad','trainers','reem','Supervised'),P('nada','Nada','quality','reem','Act with limits'),P('sara','Sara','certs','reem','Supervised'),
P('majed','Majed','finlead','rakan','Supervised'),P('abeer','Abeer','billing','majed','Supervised'),P('yasser','Yasser','payables','majed','Supervised'),P('dana','Dana','fpa','majed','Act with limits'),
P('lama','Lama','mktlead','rakan','Draft only'),P('hessa','Hessa','content','lama','Draft only'),P('ziyad','Ziyad','campaigns','lama','Supervised'),P('rawan','Rawan','mktanalyst','lama','Act with limits'),
P('ghada','Ghada','prodlead','rakan','Supervised'),P('khalid','Khalid','od','ghada','Act with limits'),P('layan','Layan','curriculum','ghada','Draft only'),P('bader','Bader','platform','ghada','Supervised'),
P('sultan','Sultan','innlead','rakan','Act with limits'),P('jana','Jana','research','sultan','Act with limits'),P('fahd','Fahd','prototype','sultan','Supervised'),P('nawaf','Nawaf','partners','sultan','Draft only')];
const q=proposalQuote(course('HR-05'),15,2,11000);
return {v:3,emp:E,seq:226,
conv:[
{id:'c1',name:'Huda Al-Qahtani',org:'Sadeem Retail · HR Manager',ch:'WhatsApp',phone:'+966 55 214 7730',status:'open',lang:'Arabic',msgs:[
{d:'in',t:'السلام عليكم، نبغى دورة نظام العمل السعودي HR-05 لـ ١٥ موظف في الرياض شهر فبراير. كم التكلفة؟',tm:'09:12'},
{d:'out',t:'وعليكم السلام يا Huda، حياكم الله. دورة «نظام العمل السعودي والامتثال في الموارد البشرية» (HR-05) مستواها تأسيسي ومدتها من يوم إلى يومين. للتدريب الداخلي لشركة واحدة يبدأ السعر من ٨٬٠٠٠ إلى ١٤٬٠٠٠ ريال لليوم التدريبي للمجموعة قبل الضريبة. رفعت طلب عرض سعر رسمي برقم #210، وسيصلك العرض خلال يومي عمل.',tm:'09:12',by:'Noura'}]},
{id:'c2',name:'Omar Al-Harbi',org:'Individual',ch:'Website',phone:'omar.h@example.com',status:'open',lang:'English',msgs:[
{d:'in',t:'Registration: PM-01 PMP exam preparation. I would like a seat in the online cohort in March.',tm:'08:40'},
{d:'out',t:'Hi Omar, thanks for registering. PMP exam preparation (PM-01) is 35 contact hours, and an open seat is SAR 1,500 before VAT (SAR 1,725 with VAT). The next live online cohort starts on 8 March 2027. I have asked Finance to send your invoice (task #211); your seat is confirmed once it is paid. Exam fees are paid to PMI separately.',tm:'08:41',by:'Noura'}]},
{id:'c3',name:'Fahad Al-Mutairi',org:'Masar Contracting · Training Lead',ch:'Website',phone:'f.mutairi@example.com',status:'open',lang:'English',msgs:[
{d:'in',t:'In-house proposal: topic to be agreed. We have 25 site supervisors who were promoted this year and struggle to lead their crews. What would you suggest?',tm:'Yesterday'},
{d:'out',t:'Hi Fahad, thank you. For newly promoted supervisors we usually start with a short skills-gap diagnosis, then build the programme around it. The likely core is First-time manager and supervisory skills (LD-02). Khalid from our OD team will send you a five-question survey for the supervisors and their managers today (task #213). The diagnosis fee is credited against the first programme.',tm:'Yesterday',by:'Noura'}]},
{id:'c4',name:'Abdullah Al-Shehri',org:'Individual',ch:'WhatsApp',phone:'+966 50 771 0384',status:'resolved',lang:'Arabizi',msgs:[
{d:'in',t:'salam, el sharika tabi tatakad min shahadti BSR-2026-00417',tm:'Yesterday'},
{d:'out',t:'وعليكم السلام يا Abdullah. الشهادة BSR-2026-00417 صالحة: صادرة باسم عبدالله الشهري لدورة «التميز في خدمة العملاء» (SS-03) بتاريخ ١٢ نوفمبر ٢٠٢٦. تقدر جهة العمل تتحقق منها بنفسها من صفحة «التحقق من الشهادة» في موقعنا.',tm:'Yesterday',by:'Sara'}]}],
tasks:[
{id:210,title:'In-house proposal: HR-05 for Sadeem Retail',status:'waiting',who:'faisal',taint:1,type:'proposal.v1',payload:q,from:'Noura · WhatsApp · Huda Al-Qahtani',depth:1,conv:'c1'},
{id:211,title:'Invoice a PM-01 seat for Omar Al-Harbi',status:'waiting',who:'abeer',taint:1,type:'invoice.v1',payload:seatInvoice(course('PM-01'),'Omar Al-Harbi'),from:'Noura · Website enquiry · Omar Al-Harbi',depth:1,conv:'c2'},
{id:212,title:'Book the trainer for LD-02, Najd Logistics, 21 to 23 January',status:'waiting',who:'hamad',taint:0,type:'trainer_booking.v1',payload:{course:'LD-02',client:'Najd Logistics',dates:'2027-01-21 to 2027-01-23',city:'Riyadh',trainer:'Trainer bench · LD-02 lead',fee:{amount:13500,currency:'SAR'}},from:'Reem',depth:2},
{id:213,title:'Skills-gap diagnosis for Masar Contracting site supervisors',status:'progress',who:'khalid',taint:1,type:'diagnosis.v1',payload:{client:'Masar Contracting',group:'25 site supervisors',candidate_courses:['LD-02','SS-05','HR-04'],survey:'5 questions, supervisors and their managers'},from:'Noura · Website enquiry · Fahad Al-Mutairi',depth:1,conv:'c3'},
{id:214,title:'Issue 18 certificates: SS-03, Waha Health Clinics',status:'blocked',who:'sara',taint:0,type:'certificate_batch.v1',payload:{course:'SS-03',client:'Waha Health Clinics',participants:20,eligible:18,held:2},from:'Reem',depth:1,block:'Two participants attended less than 80% and have not passed the quiz. Needs a decision on make-up sessions.'},
{id:215,title:'LinkedIn post: the 2027 training calendar',status:'progress',who:'hessa',taint:0,type:'content_request.v1',payload:{channel:'linkedin',languages:['ar','en'],link:'courses.html'},from:'Lama',depth:1},
{id:216,title:'Daily digest for the Managing Director',status:'todo',who:'rakan',taint:0,type:'report_request.v1',payload:{report:'daily_digest'},from:'Schedule · daily 09:00',depth:0},
{id:217,title:'Sign the agreement with the new PMP trainer',status:'todo',who:'human',taint:0,type:'human',payload:{owner:OWNER.name},from:'Reem',depth:0},
{id:205,title:'Results report: SL-01 for Najd Logistics',status:'done',who:'nada',taint:0,type:'results_report.v1',payload:{course:'SL-01',pre_score:54,post_score:81,participants:14},from:'Reem',depth:1},
{id:218,title:'Cash forecast, January to March 2027',status:'progress',who:'dana',taint:0,type:'report_request.v1',payload:{period:'2027-Q1',inputs:['open proposals','unpaid invoices','cohort calendar']},from:'Majed',depth:1},
{id:219,title:'Trainer payout: SL-01 cohort, Najd Logistics',status:'waiting',who:'yasser',taint:0,type:'payout.v1',payload:{trainer:'SL-01 trainer (bench)',cohort:'SL-01 · Najd Logistics',revenue_share:'35%',total:8400,currency:'SAR',attendance_proof:'RPT-2026-118'},from:'Reem',depth:2},
{id:220,title:'Refresh HR-05 case studies for 2027',status:'todo',who:'layan',taint:0,type:'course_update.v1',payload:{course:'HR-05',change:'new case studies and quiz items',languages:['ar','en']},from:'Ghada',depth:1},
{id:221,title:'Funnel report for November',status:'done',who:'rawan',taint:0,type:'report_request.v1',payload:{visits:'website analytics',enquiries:'leads table',seats:'enrolments'},from:'Lama',depth:1},
{id:222,title:'Pilot: AI learning coach inside the learner portal',status:'progress',who:'fahd',taint:0,type:'pilot.v1',payload:{hypothesis:'Learners who can ask a coach finish more often',measure:'completion rate',cohorts:2,budget:{amount:3000,currency:'SAR'}},from:'Sultan',depth:1},
{id:223,title:'List training-subsidy programmes our clients can use',status:'todo',who:'nawaf',taint:0,type:'research.v1',payload:{question:'Which public training subsidies cover in-house courses for Saudi companies?'},from:'Sultan',depth:1},
{id:224,title:'Watch tender portals for training contracts',status:'progress',who:'mishal',taint:1,type:'tender_watch.v1',payload:{fields:['HR','Leadership','Project Management'],min_value:{amount:100000,currency:'SAR'}},from:'Faisal',depth:1},
{id:225,title:'Renewal: Najd Logistics 2027 training calendar',status:'todo',who:'turki',taint:0,type:'renewal.v1',payload:{client:'Najd Logistics',based_on:'RPT-2026-118 (+27 points)'},from:'Faisal',depth:1},
{id:226,title:'Competitor scan: AI skills courses in Riyadh',status:'done',who:'jana',taint:0,type:'research.v1',payload:{sources:'public course listings',output:'RES-2026-031'},from:'Sultan',depth:1}],
appr:[
{id:'a210',task:210,who:'faisal',title:'Send the HR-05 proposal to Sadeem Retail: '+sar(q.total),why:'Came from a WhatsApp message (untrusted) and commits Bassera to a price outside the company. Needs a human.'},
{id:'a211',task:211,who:'abeer',title:'Issue e-invoice '+sar(1725)+' to Omar Al-Harbi',why:'Came from the website form (untrusted) and creates a tax invoice. Needs a human.'},
{id:'a212',task:212,who:'hamad',title:'Book the LD-02 trainer for '+sar(13500),why:'Above the SAR 5,000 booking limit an AI employee may commit alone.'},
{id:'a219',task:219,who:'yasser',title:'Pay the SL-01 trainer '+sar(8400),why:'Every payment out of Bassera needs a human.'}],
journal:[
{id:'case:205:step:publish_report',task:205,op:'write_report',state:'VERIFIED',doc:'RPT-2026-118',tm:'Yesterday'},
{id:'case:198:step:invoice',task:198,op:'invoice '+sar(6900),state:'VERIFIED',doc:'INV-2026-0412',tm:'2 days ago'},
{id:'case:196:step:issue_cert',task:196,op:'issue_cert × 12 (LD-02)',state:'VERIFIED',doc:'BSR-2026-00388 …',tm:'3 days ago'}],
runs:[
{who:'noura',what:'Reply to Huda Al-Qahtani',tok:2310,ms:2410,cost:.0066,steps:['catalogue("HR-05")','kb_search("in-house pricing")','policy: a price for a company is a proposal, not a promise','create_task(proposal.v1) → #210','wa_reply']},
{who:'faisal',what:'Draft proposal #210',tok:4120,ms:5230,cost:.0118,steps:['crm("Sadeem Retail") → new client','catalogue("HR-05") → SAR 8,000–14,000 a day','quote 2 days × SAR 11,000 + 15% VAT','policy: tainted + C → approval','request_approval']},
{who:'noura',what:'Reply to Omar Al-Harbi',tok:1850,ms:1990,cost:.0052,steps:['lead_inbox(new: Registration PM-01)','catalogue("PM-01") → SAR 1,500','create_task(invoice.v1) → #211','email_reply']},
{who:'sara',what:'Verify BSR-2026-00417',tok:980,ms:1210,cost:.0027,steps:['verify_cert(BSR-2026-00417) → valid','wa_reply']},
{who:'khalid',what:'Results report for Najd Logistics',tok:6380,ms:8810,cost:.0181,steps:['roster(SL-01, Najd Logistics)','pre/post scores → +27 points','write_report → RPT-2026-118']}],
audit:[
{tm:'09:13',who:'Faisal',what:'Requested approval to send the HR-05 proposal to Sadeem Retail ('+sar(q.total)+')'},
{tm:'09:12',who:'Noura',what:'Created task #210 from WhatsApp (tainted)'},
{tm:'08:41',who:'Noura',what:'Created task #211 from a website enquiry (tainted)'},
{tm:'Yesterday',who:'Sara',what:'Verified certificate BSR-2026-00417 for an employer'},
{tm:'Yesterday',who:'Khalid',what:'Published RPT-2026-118: SL-01 results for Najd Logistics'}],
rooms:{
hq:[{who:'rakan',t:'Daily digest sent at 09:00: 4 decisions waiting, 1 blocker, 3 new enquiries.',tm:'09:00'}],
sales:[{who:'noura',t:'Two company requests overnight (Sadeem Retail, Masar Contracting). Both are with Faisal and Khalid.',tm:'08:31'},{who:'faisal',t:'HR-05 proposal for Sadeem Retail is priced and waiting for approval.',tm:'09:14'}],
ops:[{who:'reem',t:'LD-02 for Najd Logistics needs the trainer booked by Sunday; Hamad has asked for approval.',tm:'08:30'},{who:'sara',t:'SS-03 certificates on hold for two learners below 80% attendance.',tm:'08:45'}],
finance:[{who:'majed',t:'Q1 cash forecast due Thursday. Dana is pulling open proposals and the cohort calendar.',tm:'08:30'}],
marketing:[{who:'lama',t:'Calendar campaign: Hessa drafts the LinkedIn post today; Rawan\'s November funnel is in the reports.',tm:'08:30'}],
product:[{who:'ghada',t:'HR-05 refresh starts this week. Khalid is on the Masar diagnosis.',tm:'08:30'}],
innovation:[{who:'sultan',t:'AI coach pilot runs with two cohorts. Jana\'s competitor scan is published as RES-2026-031.',tm:'08:30'}]},
team:'all',selTeam:'sales',reports:[],
meetings:[],tour:{msg:0,appr:0,meet:0,hire:0},sel:'c1'};
}
function proposalQuote(c,people,d,rate){const sub=d*rate;return {client:'Sadeem Retail',course:c.code,title:c.en.t,participants:people,days:d,format:'classroom',city:'Riyadh',month:'2027-02',rate_per_day:rate,subtotal:sub,vat:Math.round(sub*VAT),total:Math.round(sub*(1+VAT)),currency:'SAR',includes:['pre and post assessment','results report','bilingual materials'],valid_days:30}}
function seatInvoice(c,who){return {customer:who,course:c.code,seat_price:c.p,vat:Math.round(c.p*VAT),total:Math.round(c.p*(1+VAT)),currency:'SAR',cohort:(COHORTS[c.code]||['next open cohort','to be confirmed'])[1]}}

let S;
const KEY='bassera-workforce';
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const load=()=>{try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&x.v===3&&x.emp)return x}catch(e){}return null};
const emp=id=>S.emp.find(e=>e.id===id)||{name:OWNER.name,title:OWNER.title,role:'',human:1};
const roleOf=e=>ROLES.find(r=>r.k===e.role)||{tools:[],team:'hq'};
const tcol=e=>teamOf(e.team||roleOf(e).team).color;
const post=(team,who,t)=>{(S.rooms[team]=S.rooms[team]||[]).push({who,t,tm:now()})};
const avatar=(e,cls='')=>`<span class="av ${cls}" style="background:${e.human?'#1b2580':tcol(e)}">${esc(e.name.split(' ').map(w=>w[0]).join('').slice(0,2))}</span>`;
const audit=(who,what)=>{S.audit.unshift({tm:now(),who,what})};
const toast=m=>{const t=document.createElement('div');t.className='toast fadein';t.setAttribute('role','status');t.textContent=m;document.body.append(t);setTimeout(()=>t.remove(),3000)};
const busy=on=>{$('#engdot').className='dot'+(on?' busy':'');$('#engtxt').textContent=on?'Agent working…':'Engine live'};
const chTag=c=>`<span class="ch ${c.ch==='WhatsApp'?'wa-ch':'web'}">${esc(c.ch)}</span>`;

const NAV=[['Operate',[['dashboard','Dashboard','dash'],['inbox','Enquiries','inbox'],['approvals','Approvals','appr'],['tasks','Tasks','tasks'],['meetings','Meetings','meet'],['reports','Reports','runs']]],
['Workforce',[['teams','Teams and rooms','org'],['employees','Employees','emp'],['org','Org chart','org']]],
['Knowledge and systems',[['knowledge','Knowledge','kn'],['systems','Website and systems','sys'],['journal','Action journal','jr']]],
['Govern',[['runs','Runs and traces','runs'],['audit','Activity and audit','audit']]]];
function side(v){
const cnt={inbox:S.conv.filter(c=>c.status==='open').length,approvals:S.appr.length,tasks:S.tasks.filter(t=>t.status!=='done').length};
$('#side').innerHTML=`<div class="co"><span class="logo" style="color:light-dark(#1b2580,#c9d4ff)">${LOGO}</span><div><b>Bassera</b><small>Training · OD · SAR</small></div></div>`+
NAV.map(([g,items])=>`<div class="grp">${g}</div>`+items.map(([k,l,i])=>`<a class="nl ${v===k?'on':''}" href="#${k}">${ic(i)}${l}${cnt[k]?`<span class="ct ${k==='approvals'?'hot':''}">${cnt[k]}</span>`:''}</a>`).join('')).join('')+
`<div class="me"><span class="av" style="background:#1b2580">${esc(OWNER.name.slice(0,2))}</span><div><b>${esc(OWNER.name)}</b><small>${esc(OWNER.title)}</small></div></div>`;
}

const V={};
V.dashboard=()=>{
const open=S.conv.filter(c=>c.status==='open').length,act=S.tasks.filter(t=>t.status!=='done').length,cost=S.runs.reduce((a,r)=>a+r.cost,0);
const stake=S.appr.reduce((a,x)=>{const p=(S.tasks.find(t=>t.id===x.task)||{}).payload||{};return a+(p.total||(p.fee&&p.fee.amount)||0)},0);
const T=S.tour,steps=[['msg','inbox','Send a client enquiry','Ask for a course in Arabic or English, as a company or as one person.'],['appr','approvals','Approve a proposal','Faisal sends it only after you approve the frozen price.'],['meet','meetings','Run the leadership review','The six team leads report, then you confirm action items.'],['hire','employees','Hire an AI employee','Pick a team, a role, tools and limits.']];
const bars=[5,7,6,9,8,10,7,11,9,12,10,13,11,8+S.runs.length];
return `<div class="page-h"><div><div class="sub">${new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})}</div><h1>Good day, ${esc(OWNER.name)}</h1>
<div class="sub">${S.emp.length} AI employees in six teams are on shift at Bassera. ${S.appr.length?`<b class="warn">${S.appr.length} decisions need you.</b>`:'Nothing needs you right now.'}</div></div>
<div class="r"><a class="btn" href="#inbox">${ic('inbox')}Simulate an enquiry</a><button class="btn pri" data-a="hire">${ic('plus')}Hire AI employee</button></div></div>
<div class="card" style="margin-bottom:16px"><div class="hd"><h2>Try the demo in four steps</h2><span class="r sub">${Object.values(T).filter(Boolean).length} of 4 done</span></div>
<div class="tour">${steps.map(([k,h,t,d],i)=>`<a class="step ${T[k]?'done':''}" href="#${h}"><span class="n">${T[k]?'✓':i+1}</span><span><b>${t}</b><br><span class="sub">${d}</span></span></a>`).join('')}</div></div>
<div class="kpis">${[['Open enquiries',open,`${S.conv.length} this week · WhatsApp and website`],['Active tasks',act,`${S.tasks.filter(t=>t.status==='blocked').length} blocked`],['Pending approvals',S.appr.length,sar(stake)+' at stake'],['Actions executed',S.journal.length,'All verified by read-back'],['AI spend this month','$'+(cost+0.34).toFixed(2),`of $300 budget · ${S.runs.length+41} runs`]].map(([l,v,s])=>`<div class="card kpi"><div class="sub">${l}</div><div class="v">${v}</div><div class="sub">${s}</div></div>`).join('')}</div>
<div class="g2"><div class="stack-v">
<div class="card"><div class="hd"><h2>Needs your attention</h2><span class="r tag wa">${S.appr.length+S.tasks.filter(t=>t.status==='blocked').length} open</span></div>
${S.appr.map(apprRow).join('')}${S.tasks.filter(t=>t.status==='blocked').map(t=>`<div class="row"><span class="av" style="background:var(--dgs);color:var(--dg)">!</span><div class="grow"><b>#${t.id} ${esc(t.title)}</b><div class="sub">Blocked · ${esc(emp(t.who).name)} · ${esc(t.block||'')}</div></div><button class="btn sm" data-task="${t.id}">Open</button></div>`).join('')}
${!S.appr.length&&!S.tasks.some(t=>t.status==='blocked')?'<div class="empty">All clear.</div>':''}</div>
<div class="card"><div class="hd"><h2>Throughput, last 14 days</h2><span class="r sub">enquiries answered and tasks closed</span></div>
<div class="bars">${bars.map((v,i)=>`<div><span style="height:${v*6}px;background:var(--ac)"></span><span style="height:${Math.round(v*2.5)}px;background:#ff8a1f"></span><i>${i===13?'Today':''}</i></div>`).join('')}</div></div></div>
<div class="stack-v"><div class="card"><div class="hd"><h2>Teams now</h2><a class="r sub" href="#teams">Teams and rooms</a></div>
${TEAMS.map(t=>{const m=S.emp.filter(e=>e.team===t.k),o=S.tasks.filter(x=>m.some(e=>e.id===x.who)&&x.status!=='done'),w=o.filter(x=>x.status==='waiting'||x.status==='blocked').length;return `<a class="row" href="#teams" data-team="${t.k}" style="text-decoration:none;color:inherit"><span class="av" style="background:${t.color}">${t.n.slice(0,2)}</span><div class="grow"><b>${t.n}</b><div class="sub">${m.length} employees · lead ${esc(emp(t.lead).name)}</div></div><span class="sub">${o.length} open${w?` · <b class="warn">${w} stuck</b>`:''}</span></a>`}).join('')}</div>
<div class="card"><div class="hd"><h2>Meetings</h2><a class="r sub" href="#meetings">All</a></div><div class="row"><div class="grow"><b>Leadership review</b><div class="sub">Sundays at 09:30 · Rakan facilitates · six team leads</div></div><button class="btn sm" data-a="runmeet">${ic('play')}Run now</button></div><div class="row"><div class="grow"><b>Team stand-ups</b><div class="sub">Daily 08:30 in each team room, written, no tokens spent on talk</div></div><a class="btn sm" href="#teams">Open</a></div></div></div></div>`;
};
function apprRow(a){const e=emp(a.who);return `<div class="row">${avatar(e)}<div class="grow"><b>${esc(a.title)}</b><div class="sub">${esc(e.name)} · <span class="warn">${esc(a.why)}</span></div></div>
<button class="btn sm" data-rej="${a.id}">${ic('x')}Reject</button><button class="btn sm pri" data-ok="${a.id}">${ic('chk')}Approve</button></div>`}

V.inbox=()=>{
const c=S.conv.find(x=>x.id===S.sel)||S.conv[0];S.sel=c.id;
const tasks=S.tasks.filter(t=>t.conv===c.id);
const codes=[...new Set(c.msgs.map(m=>m.t.match(/\b[A-Z]{2}-\d{2}\b/g)||[]).flat())].filter(course);
const certs=[...new Set(c.msgs.map(m=>m.t.match(/BSR-\d{4}-\d{5}/g)||[]).flat())];
const samples=['السلام عليكم، نحتاج دورة إدارة الأداء HR-03 لـ ٢٠ موظف في جدة. كم التكلفة؟','Hi, I want to register for PMP exam preparation. What does a seat cost?','هل عندكم دورة في الذكاء الاصطناعي للمدراء؟','abgha atakad min shahadat BSR-2026-00352','We need negotiation skills training for our 12 account managers'];
return `<div class="inbox"><div class="clist"><div style="padding:14px"><h2>Enquiries</h2><div class="sub">WhatsApp and the website forms · ${S.conv.length} conversations</div><div style="display:flex;gap:6px;margin-top:10px"><button class="btn sm pri" data-a="newconv" data-ch="WhatsApp">${ic('plus')}WhatsApp</button><button class="btn sm" data-a="newconv" data-ch="Website">${ic('plus')}Website form</button></div></div>
${S.conv.map(x=>{const l=x.msgs[x.msgs.length-1]||{t:''};return `<div class="ci ${x.id===c.id?'on':''}" data-conv="${x.id}"><span class="av" style="background:#8a91b8">${esc(x.name.split(' ').map(w=>w[0]).join('').slice(0,2))}</span><div class="grow" style="min-width:0"><b>${esc(x.name)}</b> ${chTag(x)}<div class="pv" dir="auto">${l.d==='out'?'AI: ':''}${esc(l.t)}</div><span class="tag ${x.status==='resolved'?'ok':x.human?'wa':''}">${x.status==='resolved'?'Resolved':x.human?'Human':(l.by||'Noura')}</span></div></div>`}).join('')}</div>
<div class="chat"><div class="hd"><span class="av" style="background:#8a91b8">${esc(c.name.split(' ').map(w=>w[0]).join('').slice(0,2))}</span><div class="grow"><b>${esc(c.name)}</b> ${chTag(c)} <span class="tag">${esc(c.lang)}</span><div class="sub">${esc(c.org||'')} · ${esc(c.phone)} · ${c.human?OWNER.name+' has taken over':'Handled by Noura (AI)'}</div></div>
<button class="btn sm" data-a="takeover">${ic('hand')}${c.human?'Hand back to AI':'Take over'}</button><button class="btn sm" data-a="resolve">${c.status==='resolved'?'Reopen':'Resolve'}</button></div>
<div class="msgs" id="msgs"><div class="bub sys">Client messages are untrusted input. Anything an AI employee derives from them is marked tainted, and a price, an invoice or any message on Bassera's behalf beyond the reply needs a human approval.</div>
${c.msgs.map(m=>`<div class="bub ${m.d} fadein" dir="auto">${m.by?`<div class="who">${esc(m.by)}${m.by===OWNER.name?'':' · AI'}</div>`:''}${esc(m.t)}<div class="tm">${esc(m.tm)}</div></div>`).join('')}
${c.typing?`<div class="typing">${esc(c.typing)} is typing…</div>`:''}</div>
<form class="compose" id="cform"><div class="chips">${samples.map(s=>`<button type="button" class="chip" data-chip="${esc(s)}" dir="auto">${esc(s)}</button>`).join('')}</div>
<div class="cbox"><textarea id="cmsg" dir="auto" aria-label="Message" placeholder="${c.human?'Reply as '+esc(OWNER.name)+'…':'Type as the client, in Arabic or English…'}"></textarea><button class="btn pri">${ic('send')}${c.human?'Reply':'Send'}</button></div>
<div class="note">${c.human?'You are replying as a human. The AI stays quiet until you hand back.':'Tap a sample or write your own. Name a course (HR-05, PMP, negotiation…), say how many people, ask to register, or give a certificate code.'}</div></form></div>
<div class="side-info"><h3>Client</h3><div>${esc(c.org||c.name)}</div><div class="sub">${esc(c.phone)} · ${esc(c.lang)}</div>
<h3>Courses mentioned</h3>${codes.length?codes.map(k=>{const x=course(k);return `<div class="box"><b>${k}</b> <span class="tag">${LV[x.lv]}</span><div>${esc(x.en.t)}</div><div class="sub price">${esc(dur(x))} · seat ${sar(x.p)} · in-house ${sar(x.ih[0])}–${x.ih[1].toLocaleString('en-US')} a day</div></div>`}).join(''):'<div class="sub">None yet</div>'}
${certs.length?'<h3>Certificates</h3>'+certs.map(k=>{const r=CERTS[k];return `<div class="box"><b>${k}</b><div class="sub">${r?'Valid · '+esc(r[0])+' · '+r[2]:'No certificate with this code'}</div></div>`}).join(''):''}
<h3>Back-office tasks</h3>${tasks.length?tasks.map(t=>`<div class="box" data-task="${t.id}" style="cursor:pointer"><span class="sub">#${t.id}</span> ${t.taint?'<span class="tag wa">Tainted</span>':''} <span class="tag ${t.status==='done'?'ok':''}">${LBL[t.status]}</span><div>${esc(t.title)}</div></div>`).join(''):'<div class="sub">None</div>'}</div></div>`;
};

const LBL={todo:'To do',progress:'In progress',waiting:'Waiting approval',blocked:'Blocked',done:'Done'};
V.tasks=()=>`<div class="page-h"><div><h1>Task board</h1><div class="sub">One shared board for people and AI employees. Drag cards between columns, or open one to see its typed payload, taint and history.</div></div><div class="r"><button class="btn pri" data-a="newtask">${ic('plus')}New task</button></div></div>
<div class="kb">${Object.keys(LBL).map(s=>`<div class="col" data-col="${s}"><h3>${LBL[s]} <span class="tag">${S.tasks.filter(t=>t.status===s).length}</span></h3>${S.tasks.filter(t=>t.status===s).map(t=>{const e=emp(t.who);return `<div class="tc fadein" draggable="true" data-drag="${t.id}" data-task="${t.id}"><span class="sub">#${t.id}</span> ${t.taint?'<span class="tag wa">'+ic('shield',12)+'Tainted</span>':''}<div class="t">${esc(t.title)}</div><div class="m">${t.who==='human'?'<span class="tag">Human</span>':avatar(e,'xs')}<span class="sub">${esc(t.who==='human'?t.payload.owner:e.name)}</span></div></div>`}).join('')}</div>`).join('')}</div>`;

V.approvals=()=>`<div class="page-h"><div><h1>Approvals</h1><div class="sub">AI employees stop here before a price leaves Bassera, a tax invoice is issued or money is committed on untrusted input. You approve the frozen payload the action will run with, not the agent's own words.</div></div></div>
<div class="card">${S.appr.length?S.appr.map(a=>{const t=S.tasks.find(x=>x.id===a.task);return apprRow(a)+`<div style="padding:0 16px 14px 62px"><pre class="pl">${esc(JSON.stringify({task:'#'+t.id,type:t.type,...t.payload},null,2))}</pre></div>`}).join(''):'<div class="empty">No pending approvals. Send an enquiry from a company or a registration from the Enquiries page to create one.</div>'}</div>`;

V.journal=()=>`<div class="page-h"><div><h1>Action journal</h1><div class="sub">Every side effect gets a fixed action ID that is written into the target system. On a timeout the system looks the ID up before it retries, so a proposal is never sent twice and an invoice is never issued twice.</div></div></div>
<div class="card scroll"><table class="stack"><thead><tr><th>Action ID</th><th>Operation</th><th>State</th><th>Document</th><th>When</th></tr></thead><tbody>
${S.journal.map(j=>`<tr><td><code>${esc(j.id)}</code></td><td>${esc(j.op)}</td><td><div class="tl">${['PENDING','EXECUTING','VERIFIED'].map((s,i,A)=>`<span class="st ${s===j.state?'cur':(i<A.indexOf(j.state)?'on':'')}">${s}</span>`).join('')}</div></td><td>${esc(j.doc||'…')}</td><td class="sub">${esc(j.tm)}</td></tr>`).join('')}</tbody></table></div>`;

V.runs=()=>`<div class="page-h"><div><h1>Runs and traces</h1><div class="sub">Each AI employee run with its tool calls, policy checks, tokens, cost and time.</div></div></div>
<div class="stack-v">${S.runs.map(r=>{const e=emp(r.who);return `<div class="card fadein"><div class="hd">${avatar(e)}<div><b>${esc(r.what)}</b><div class="sub">${esc(e.name)} · ${r.tok.toLocaleString()} tokens · ${(r.ms/1000).toFixed(1)} s · $${r.cost.toFixed(4)}</div></div></div><div style="padding:12px 16px"><div class="tl">${r.steps.map((s,i)=>`<span class="st ${s.startsWith('policy')?'cur':'on'}">${i+1}. ${esc(s)}</span>`).join('')}</div></div></div>`}).join('')}</div>`;

V.audit=()=>`<div class="page-h"><div><h1>Activity and audit</h1><div class="sub">Append-only log of everything people and AI employees did.</div></div></div>
<div class="card scroll"><table class="stack"><thead><tr><th>Time</th><th>Who</th><th>What</th></tr></thead><tbody>${S.audit.map(a=>`<tr class="fadein"><td class="sub">${esc(a.tm)}</td><td>${esc(a.who)}</td><td>${esc(a.what)}</td></tr>`).join('')}</tbody></table></div>`;

const empFlags=e=>[...new Set((e.tools||roleOf(e).tools).map(t=>TOOLS[t][1]).join(''))].sort().join('');
V.employees=()=>{const f=S.team||'all',list=S.emp.filter(e=>f==='all'||e.team===f);
return `<div class="page-h"><div><h1>Employees</h1><div class="sub">${S.emp.length} AI employees in six teams, built from role templates: a job, tools, limits and an autonomy level. A, B and C mark the Rule of Two: untrusted input, sensitive data, outside actions. No employee gets all three without a human.</div></div><div class="r"><button class="btn pri" data-a="hire">${ic('plus')}Hire AI employee</button></div></div>
<div class="chips" style="margin-bottom:14px">${[['all','All teams']].concat(TEAMS.map(t=>[t.k,t.n]),[['hq','Office of the MD']]).map(([k,n])=>`<button class="chip ${f===k?'on':''}" data-tf="${k}">${n} · ${S.emp.filter(e=>k==='all'||e.team===k).length}</button>`).join('')}</div>
<div class="eg">${list.map(e=>{const r=roleOf(e),fl=empFlags(e),t=teamOf(e.team);return `<div class="card ec fadein" data-emp="${e.id}" style="border-top:3px solid ${t.color}"><div style="display:flex;gap:12px;align-items:center">${avatar(e,'lg')}<div class="grow"><b style="font-size:16px">${esc(e.name)}</b> <span class="tag ai">AI</span>${t.lead===e.id?' <span class="tag in">Lead</span>':''}<div class="sub">${esc(e.title)} · ${esc(t.n)}</div></div></div>
<div style="display:flex;justify-content:space-between;align-items:center"><span class="tag">${esc(e.auto)}</span><span class="flags">${['A','B','C'].map(x=>`<span class="flag ${fl.includes(x)?'on':''}" title="${{A:'Untrusted input',B:'Sensitive data',C:'Outside actions'}[x]}">${x}</span>`).join('')}</span></div>
<div class="sub">${(e.tools||r.tools).map(t=>TOOLS[t][0]).join(' · ')}</div></div>`}).join('')}</div>`};

V.org=()=>{const rk=emp('rakan');
const node=(e,cls='')=>`<div class="onode ${cls}" data-emp="${e.id}">${avatar(e)}<div><b>${esc(e.name)}</b> <span class="tag ai">AI</span><div class="sub">${esc(e.title)}</div></div></div>`;
return `<div class="page-h"><div><h1>Org chart</h1><div class="sub">${esc(OWNER.name)} sets direction and approves. Rakan, Chief of Staff, coordinates six teams. Each lead delegates inside the team; work that crosses teams goes as a typed handoff, never as chat. Delegation is at most five levels deep.</div></div></div>
<div class="card org"><div class="onode"><span class="av" style="background:#1b2580">${esc(OWNER.name.slice(0,2))}</span><div><b>${esc(OWNER.name)}</b><div class="sub">${esc(OWNER.title)} · human</div></div></div><div class="ovl"></div>${node(rk)}<div class="ovl"></div>
<div class="org6">${TEAMS.map(t=>{const lead=emp(t.lead);return `<div class="ot" style="--tc:${t.color}"><div class="oth">${t.n}</div>${node(lead,'lead')}<div class="otm">${S.emp.filter(e=>e.mgr===t.lead).map(e=>node(e)).join('')}</div></div>`}).join('')}</div></div>`};

/* Teams: mission, KPIs, members, a written room and a stand-up. */
V.teams=()=>{const t=TEAMS.find(x=>x.k===S.selTeam)||TEAMS[0],m=S.emp.filter(e=>e.team===t.k),room=(S.rooms[t.k]||[]).slice(-12);
const mine=S.tasks.filter(x=>m.some(e=>e.id===x.who));
const hand=HANDOFFS.filter(h=>h[0]===t.k||h[1]===t.k);
return `<div class="page-h"><div><h1>Teams and rooms</h1><div class="sub">Six teams, one lead each. Every team has a written room for status, a daily stand-up at 08:30 and three numbers it owns. Work between teams moves as typed handoffs on the task board.</div></div></div>
<div class="tgrid">${TEAMS.map(x=>`<button class="tcard ${x.k===t.k?'on':''}" data-team="${x.k}" style="--tc:${x.color}"><b>${x.n}</b><span class="sub">${S.emp.filter(e=>e.team===x.k).length} AI · lead ${esc(emp(x.lead).name)}</span></button>`).join('')}</div>
<div class="g2"><div class="stack-v">
<div class="card" style="border-top:3px solid ${t.color}"><div class="hd"><h2>${t.n}</h2><span class="r sub">${esc(t.mission)}</span></div>
<div class="kpis" style="padding:14px 16px 4px;margin:0">${t.kpi.map(([l,v,g])=>`<div><div class="sub">${l}</div><div class="v" style="font-size:22px;font-weight:700">${v}</div><div class="sub">target ${g}</div></div>`).join('')}</div>
${m.map(e=>{const o=S.tasks.filter(x=>x.who===e.id&&x.status!=='done');return `<div class="row" data-emp="${e.id}" style="cursor:pointer">${avatar(e)}<div class="grow"><b>${esc(e.name)}</b>${t.lead===e.id?' <span class="tag in">Lead</span>':''}<div class="sub">${esc(e.title)} · ${esc(e.auto)}</div></div><span class="sub">${o.length?o.length+' open':'Idle'}</span></div>`}).join('')}</div>
<div class="card"><div class="hd"><h2>Handoffs in and out</h2><span class="r sub">typed contracts</span></div>${hand.map(([a,b,ty,d])=>`<div class="row"><span class="tag" style="background:${teamOf(a).color};color:#fff">${teamOf(a).n}</span><span>→</span><span class="tag" style="background:${teamOf(b).color};color:#fff">${teamOf(b).n}</span><div class="grow"><code>${ty}</code><div class="sub">${d}</div></div></div>`).join('')}</div>
<div class="card"><div class="hd"><h2>Team tasks</h2><a class="r sub" href="#tasks">Board</a></div>${mine.map(x=>`<div class="row" data-task="${x.id}" style="cursor:pointer"><div class="grow"><b>#${x.id} ${esc(x.title)}</b><div class="sub">${esc(emp(x.who).name)} · ${LBL[x.status]}${x.taint?' · tainted':''}</div></div></div>`).join('')||'<div class="empty">No tasks.</div>'}</div></div>
<div class="stack-v"><div class="card"><div class="hd"><h2># ${t.k}-room</h2><button class="r btn sm" data-standup="${t.k}">${ic('play')}Run stand-up</button></div>
<div class="room">${room.map(p=>{const e=emp(p.who);return `<div class="turn fadein">${avatar(e)}<div class="grow"><b>${esc(e.name)}</b> <span class="sub">${esc(p.tm)}</span><div class="body" dir="auto">${p.h||esc(p.t)}</div></div></div>`}).join('')||'<div class="empty">Quiet.</div>'}</div>
<div class="sub" style="padding:0 16px 14px">Rooms are for status and questions. Anything that needs work from another team is a handoff with a typed payload, so it can be tracked, approved and audited.</div></div>
<div class="card"><div class="hd"><h2># leadership</h2><span class="r sub">Rakan and the six leads</span></div><div class="room">${(S.rooms.hq||[]).slice(-6).map(p=>{const e=emp(p.who);return `<div class="turn">${avatar(e)}<div class="grow"><b>${esc(e.name)}</b> <span class="sub">${esc(p.tm)}</span><div class="body">${p.h||esc(p.t)}</div></div></div>`}).join('')}</div></div></div></div>`};
const HANDOFFS=[['sales','product','diagnosis.v1','A company wants training: Product runs the skills-gap diagnosis.'],['product','sales','programme_design.v1','The designed programme comes back for pricing and the proposal.'],['sales','finance','invoice.v1','Seat bookings and signed proposals become VAT e-invoices.'],['finance','ops','payment_confirmed.v1','Paid invoices release the seat; Ops adds the learner to the cohort.'],['sales','ops','cohort_request.v1','A signed programme becomes a cohort to plan and staff.'],['ops','finance','payout.v1','Delivered cohorts trigger the trainer revenue share.'],['ops','sales','results_report.v1','Score gains go to the account manager for the renewal.'],['ops','product','course_feedback.v1','Learner and trainer feedback feeds course updates.'],['product','marketing','course_launch.v1','New or refreshed courses get an announcement and a page.'],['marketing','sales','qualified_lead.v1','Campaign leads arrive scored and with their source.'],['innovation','product','pilot_result.v1','A pilot that worked is handed over to become an offer.']];

/* Reports: generated from the live state, not typed by hand. */
V.reports=()=>{const open=S.tasks.filter(t=>t.status!=='done'),stuck=open.filter(t=>t.status==='waiting'||t.status==='blocked');
const props=S.tasks.filter(t=>t.type==='proposal.v1'),inv=S.tasks.filter(t=>t.type==='invoice.v1'),pay=S.tasks.filter(t=>t.type==='payout.v1');
const tot=a=>a.reduce((s,t)=>s+(t.payload.total||0),0),cost=S.runs.reduce((a,r)=>a+r.cost,0)+0.34;
const R=[['Daily digest','Rakan · every day 09:00 · to '+OWNER.name,`<b>${stuck.length} items need you</b>: ${stuck.map(t=>'#'+t.id+' '+esc(t.title)).join('; ')||'none'}.<br>${S.conv.filter(c=>c.status==='open').length} open enquiries, ${open.length} open tasks across ${TEAMS.length} teams, ${S.journal.length} actions executed and verified.`],
['Sales pipeline','Faisal · weekly · Sales and leadership',`Proposals ${props.length} worth ${sar(tot(props))} incl. VAT (${props.filter(t=>t.status==='done').length} sent). Seat invoices ${inv.length} worth ${sar(tot(inv))}. Win rate 38% against a 40% target. Renewal open: Najd Logistics.`],
['Cash and receivables','Dana · weekly · Finance and '+OWNER.name,`Invoiced and waiting: ${sar(tot(inv.filter(t=>t.status!=='done')))}. Trainer payouts pending ${sar(pay.filter(t=>t.status!=='done').reduce((a,t)=>a+t.payload.total,0))}. Q1 forecast in progress (#218). Days sales outstanding 34 against 30.`],
['Delivery and results','Nada · per cohort · Ops, Sales, the client',`SL-01 for Najd Logistics: 54 → 81 average score, 14 participants (#205). SS-03 certificates: 18 issued, 2 held (#214). 11 of 12 cohorts on schedule.`],
['Marketing funnel','Rawan · monthly · Marketing and leadership',`November: 58 qualified leads at SAR 96 each; website enquiry conversion 3.1%. WhatsApp brings 46% of enquiries, the website forms 38%, LinkedIn 16%.`],
['Innovation portfolio','Sultan · monthly · leadership',`4 experiments this quarter. AI learning coach pilot running with 2 cohorts (#222). Competitor scan published (#226). Training-subsidy scan queued (#223).`],
['AI workforce','Rakan · weekly · '+OWNER.name,`${S.emp.length} AI employees, ${S.runs.length+41} runs this month, $${cost.toFixed(2)} of a $300 budget. ${S.appr.length} actions waiting for a human. 0 actions ran twice: every side effect has a fixed action ID.`]];
return `<div class="page-h"><div><h1>Reports</h1><div class="sub">Every report is written by its owner from the task board, the journal and the website's tables, on a schedule. Numbers you see here change as you use the demo.</div></div></div>
<div class="eg">${R.map(([h,w,b])=>`<div class="card ec" style="align-content:start;cursor:default"><b style="font-size:16px">${h}</b><div class="sub">${w}</div><div style="font-size:14px;line-height:1.55">${b}</div></div>`).join('')}</div>`};

/* Knowledge: the company's own rules (taken from the public site), internal SOPs (samples), and the catalogue. */
const DOCS=[
{sp:'Company',t:'How clients book',b:'Individuals choose a course in the catalogue and register for a seat. Small companies buy seats in a shared cohort. Companies start with a skills-gap diagnosis that produces the programme plan. In every case a person answers within two working days.'},
{sp:'Company',t:'كيف يحجز العملاء',b:'يختار الأفراد الدورة من الكتالوج ويسجلون في مقعد. تشتري الشركات الصغيرة مقاعد في دفعة مشتركة. وتبدأ الشركات بتشخيص فجوة المهارات الذي يُنتج خطة البرنامج.'},
{sp:'Company',t:'Prices and VAT',b:'Prices are in Saudi riyals before 15% VAT. Open-seat prices are per person, from SAR 900 to 6,500. In-house prices are per training day for one group, from SAR 6,000 to 25,000, and are confirmed after the diagnosis. Prices shown are indicative for 2027.'},
{sp:'Company',t:'Certificates',b:'A Bassera certificate is issued when every lesson is completed and any quiz is passed. Each carries a code (BSR-YYYY-NNNNN) that anyone can check on the Verify a certificate page. Professional certificates such as PMP or SHRM are issued by the awarding body; exam and membership fees are separate.'},
{sp:'Company',t:'الشهادات والتحقق',b:'تحمل كل شهادة من بصيرة رمزاً يمكن لأي جهة التحقق منه من صفحة التحقق من الشهادة دون حساب. الشهادات المهنية مثل PMP و SHRM تصدرها الجهة المانحة.'},
{sp:'Company',t:'Proposals are offers, not contracts',b:'A proposal sent in reply to an enquiry is an offer to discuss, not a contract. Commercial terms for in-house programmes, consulting and platform licences are agreed in writing for each engagement.'},
{sp:'Delivery',t:'Training methodology',b:'Every course closes a measured gap: a short assessment before the first day and after the last, and a results report for the client. Classroom, live online or blended, in Arabic or English, with bilingual materials.'},
{sp:'Delivery',t:'Skills-gap diagnosis',b:'A paid analysis of the skills teams have against the skills the work needs. Its fee is credited against the first programme. Scoping takes about a week: a short call, then a written outline.'},
{sp:'Internal SOP',t:'Approval rules for AI employees (sample)',b:'Any proposal, invoice or booking that starts from a WhatsApp message or a website form needs a human approval. Trainer and venue bookings above SAR 5,000 need a human approval. In-house quotes use the catalogue range; a discount beyond 10% goes to the Managing Director.'},
{sp:'Internal SOP',t:'دليل الرد على الاستفسارات (نموذج)',b:'رد خلال ساعة عمل بلغة العميل. إذا كتب العميل بالحروف اللاتينية فرد بالعربية. لا تعد بسعر نهائي لشركة قبل العرض الرسمي. أي طلب مقعد يتحول إلى فاتورة، والمقعد يتأكد بعد السداد.'},
{sp:'Handoffs',t:'How work moves between teams',b:'Rooms are for status and questions. Work for another team is a handoff with a typed payload (for example invoice.v1 from Sales to Finance, payment_confirmed.v1 from Finance to Operations). The receiving lead accepts it within one working day or sends it back with a reason.'},
{sp:'Meetings',t:'Meeting rhythm',b:'Daily written stand-up at 08:30 in each team room. Leadership review on Sundays at 09:30 with the six leads. Pipeline and delivery on Wednesdays. Monthly results review on the first Sunday. Innovation demo day every quarter. Action items become tasks only after a person confirms them.'},
{sp:'Data',t:'Who may read what',b:'Client records: Sales, Finance and Operations. Payments and the ledger: Finance only. Learner scores and attendance: Operations and Product. Site analytics: Marketing. Innovation reads public sources only and never takes client data outside Bassera.'},
{sp:'Internal SOP',t:'Certificate issue rules (sample)',b:'Issue a certificate only when attendance is at least 80% and the quiz is passed. Hold the rest and raise a make-up session with the Training Coordinator.'}];
V.knowledge=()=>`<div class="page-h"><div><h1>Knowledge</h1><div class="sub">Shared spaces every employee reads from, scoped by team and role. The Company and Delivery spaces are taken from Bassera's own website; the catalogue is the live file with all ${CAT.courses.length} courses. Search folds Arabic spelling variants, so إدارة and اداره both match.</div></div></div>
<div class="card" style="padding:14px 16px;margin-bottom:16px"><label class="f" style="margin:0">Search the company knowledge and the catalogue<input id="kq" dir="auto" placeholder="Try: شهادة, VAT, diagnosis, القيادة, negotiation, PMP" value="${esc(S.kq||'')}"></label></div>
<div class="eg" id="kres"></div>`;
function kres(){const q=norm((S.kq||'').trim());const words=q.split(/\s+/).filter(Boolean);
const all=DOCS.concat(CAT.courses.map(c=>({sp:'Catalogue · '+c.code,t:c.en.t+' · '+c.ar.t,b:c.en.who+'. '+LV[c.lv]+', '+dur(c)+'. Seat '+sar(c.p)+'; in-house '+sar(c.ih[0])+' to '+c.ih[1].toLocaleString('en-US')+' a day. Covers: '+c.en.covers.join(', ')+'.'})));
const hits=all.map(d=>({d,n:words.reduce((a,w)=>a+(norm(d.t+' '+d.b).split(w).length-1),0)})).filter(x=>words.length?x.n:!x.d.sp.startsWith('Catalogue')).sort((a,b)=>b.n-a.n).slice(0,24);
const hl=s=>{if(!words.length)return esc(s);const src=norm(s);const marks=[];words.forEach(w=>{let i=-1;while((i=src.indexOf(w,i+1))>-1)marks.push([i,i+w.length])});
if(!marks.length)return esc(s);marks.sort((a,b)=>a[0]-b[0]);let r='',p=0;marks.forEach(([a,b])=>{if(a<p)return;r+=esc(s.slice(p,a))+'<mark>'+esc(s.slice(a,b))+'</mark>';p=b});return r+esc(s.slice(p))};
$('#kres').innerHTML=hits.length?hits.map(({d,n})=>`<div class="card ec"><div style="display:flex;gap:8px"><span class="tag in">${esc(d.sp)}</span>${words.length?`<span class="tag">${n} match${n>1?'es':''}</span>`:''}</div><b dir="auto">${hl(d.t)}</b><div class="sub" dir="auto">${hl(d.b)}</div></div>`).join(''):'<div class="empty">No documents match.</div>'}

V.systems=()=>{const site='https://aboelkher2025.github.io/basera-site/';const L=[
['Course catalogue','Live',`<code>js/catalogue.js</code> · ${CAT.courses.length} courses in ${CAT.fields.length} fields, ${CAT.edition} edition. Every price, level and duration an AI employee quotes is read from this file, the same one the public site shows.`,'Sales, Product and Marketing','catalogue'],
['Website enquiry forms','Next','Register, In-house proposal, Contact and Call me back all write a row to the <code>leads</code> table in Supabase, with the interest prefixed (“Registration:”, “In-house proposal:”). Noura reads new rows instead of a person checking the panel.','Noura · Sales; Rawan · Marketing reports on it','lead_inbox'],
['WhatsApp Business','Next',`Cloud API webhook into the enquiries inbox. The site's WhatsApp number goes in <code>js/config.js</code> (it is empty today).`,'Noura, Sara','wa_reply'],
['Learner portal and certificates','Next','Enrolments, progress, attendance and <code>verify_certificate()</code> in Supabase. Sara verifies codes and issues certificates when the rules are met.','Sara · Operations; Bader · Product looks after the portal','verify_cert'],
['Course dates','Next','Confirmed cohorts are published to <code>sessions</code> in <code>js/content.js</code>, so the course page and the registration form show them.','Reem','roster'],
['ZATCA e-invoicing','Planned','VAT e-invoices through an accredited e-invoicing provider. Needs the VAT number in <code>js/config.js</code>.','Abeer · Finance','invoice'],
['Email','Planned','Proposals and joining instructions from a shared mailbox, with every message logged against the client.','Sales and Operations','send_proposal'],
['Model provider','Simulated','This demo runs scripted replies. The working prototype calls Claude when an API key is set.','All','kb_search']];
return `<div class="page-h"><div><h1>Website and systems</h1><div class="sub">How the AI employees plug into Bassera's website and back office. “Live” is connected in this demo; “Next” uses something the website already has; “Planned” needs a new account.</div></div><div class="r"><a class="btn" href="https://claude.ai/artifact/64iRmH35P2mcGhuucVXjip" target="_blank" rel="noopener">Organization design</a><a class="btn" href="${site}" target="_blank" rel="noopener">Open the website</a></div></div>
<div class="sys-grid">${L.map(([n,s,d,w,t])=>`<div class="card"><div style="display:flex;gap:8px;align-items:center"><b class="grow">${n}</b><span class="tag ${s==='Live'?'ok':s==='Next'?'in':''}">${s}</span></div><div class="sub">${d}</div><div class="sub">Used by ${esc(w)} · tool <code>${t}</code>${TOOLS[t][1]?' · flag '+TOOLS[t][1]:''}</div></div>`).join('')}</div>`};

V.meetings=()=>{const m=S.meetings[0];
return `<div class="page-h"><div><h1>Meetings</h1><div class="sub">AI employees meet on a schedule. Each one reports from the task board, with limits on tokens, turns and time. Minutes produce action items that only become tasks once a person confirms them.</div></div><div class="r"><button class="btn pri" data-a="runmeet" ${m&&m.live?'disabled':''}>${ic('play')}Run leadership review</button></div></div>
<div class="card" style="margin-bottom:16px">${[['Team stand-ups','Daily 08:30 · in each team room · written: done, next, blocked','Active'],['Leadership review','Sundays 09:30 · Rakan facilitates · the six leads · '+esc(OWNER.name)+' decides','Active'],['Pipeline and delivery','Wednesdays 10:00 · Sales, Ops and Finance leads','Active'],['Monthly results review','First Sunday 11:00 · '+esc(OWNER.name)+' chairs · KPIs of all six teams','Active'],['Innovation demo day','Last Thursday of the quarter · Innovation shows pilots; Product and Sales decide','Active']].map(([n,d,s])=>`<div class="row"><div class="grow"><b>${n}</b><div class="sub">${d}</div></div><span class="tag ok">${s}</span></div>`).join('')}</div>
${m?meetView(m):'<div class="card empty">No meeting has run in this demo yet. Press Run leadership review.</div>'}`};
function meetView(m){const tok=m.turns.reduce((a,t)=>a+t.tok,0);
return `<div class="card"><div class="hd"><h2>Leadership review, today</h2><span class="tag ${m.live?'in':'ok'}">${m.live?'Live':'Closed'}</span>${m.taint?'<span class="tag wa">Tainted context</span>':''}</div>
<div class="kpis" style="padding:14px 16px 0;margin:0">${[['Token budget',tok.toLocaleString()+' / 60,000',tok/600],['Turns',m.turns.length+' / 10',m.turns.length/10*100],['Timebox',m.live?'running':'6 / 20 min',30]].map(([l,v,p])=>`<div><div class="sub">${l} <b style="float:right;color:var(--ink)">${v}</b></div><div class="meter"><i style="width:${Math.min(100,p)}%"></i></div></div>`).join('')}</div>
<div class="g2" style="padding:6px 16px 16px"><div>${m.turns.map(t=>{const e=emp(t.who);return `<div class="turn fadein ${t.min?'min':''}">${avatar(e)}<div class="grow"><b>${esc(e.name)}</b> <span class="tag ai">AI</span> ${t.min?'<span class="tag in">Minutes</span>':''} <span class="sub">${t.tok} tokens</span><div class="body" dir="auto">${t.html}</div></div></div>`}).join('')}${m.live?'<div class="sub" style="padding:12px 0">Next speaker is preparing…</div>':''}</div>
<div><h2 style="margin:14px 0 8px">Action items</h2>${m.items.length?m.items.map((it,i)=>`<div class="box fadein"><b>${esc(it.t)}</b><div class="sub">Owner: ${esc(it.o)}</div><div style="display:flex;gap:6px;margin-top:8px;justify-content:flex-end">${it.s?`<span class="tag ${it.s==='ok'?'ok':''}">${it.s==='ok'?'Confirmed → task #'+it.task:'Dismissed'}</span>`:`<button class="btn sm" data-dis="${i}">Dismiss</button><button class="btn sm ok" data-conf="${i}">${ic('chk')}Confirm</button>`}</div></div>`).join(''):'<div class="sub">Items appear when the minutes are written.</div>'}</div></div></div>`}

/* ---------- actions ---------- */
function render(){const v=(location.hash||'#dashboard').slice(1);const view=V[v]?v:'dashboard';side(view);$('#main').innerHTML=V[view]();if(view==='knowledge')kres();const m=$('#msgs');if(m)m.scrollTop=m.scrollHeight;labelCells();save()}
function labelCells(){for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while((p=p.previousElementSibling))i+=p.colSpan;c.dataset.l=(c.closest('table').rows[0].cells[i]||{}).textContent||''}}

function clientSays(text){
const c=S.conv.find(x=>x.id===S.sel);if(!text.trim())return;
if(c.human){c.msgs.push({d:'out',t:text,tm:now(),by:OWNER.name});audit(OWNER.name,'Replied to '+c.name);render();return}
c.msgs.push({d:'in',t:text,tm:now()});c.status='open';c.lang=isAr(text)?'Arabic':/\b(abgha|abi|ana|shahad|dawra|kam|salam|ahjez|sajel|ebgha)/i.test(text)?'Arabizi':'English';
const who=/BSR-\d{4}-\d{5}/i.test(text)?'Sara':'Noura';
S.tour.msg=1;c.typing=who;busy(1);render();
setTimeout(()=>{c.typing=0;busy(0);agentReply(c,text);render()},1700);
}
function people(n){const m=n.match(/(\d{1,4})\s*(?:-|ل)?\s*(?:people|participants|staff|employees|موظف|موظفين|موظفه|شخص|متدرب|account|managers|supervisors|sales|engineers|members)/)||n.match(/(?:ل|for|of|our)\s*(\d{1,4})\b/);return m?+m[1]:0}
function agentReply(c,text){
const n=norm(text),first=c.name.split(' ')[0],ar=c.lang!=='English';
const cert=(text.match(/BSR-\d{4}-\d{5}/i)||[''])[0].toUpperCase();
const found=findCourses(text),k=found[0],ppl=people(n);
const company=ppl>2||/شركه|شركتنا|فريق|موظف|in-house|inhouse|our team|our staff|employees|company|نحتاج|نبغي/.test(n);
const register=/سجل|تسجيل|مقعد|احجز|register|registration|book a seat|seat|sajel|ahjez/.test(n);
let reply,by='Noura',steps=[],toastMsg='';
if(cert){by='Sara';const r=CERTS[cert];steps=['verify_cert('+cert+') → '+(r?'valid':'not found')];
  reply=r?(ar?`أهلاً ${first}. الشهادة ${cert} صالحة: صادرة باسم ${r[1]} لدورة «${course(r[2]).ar.t}» (${r[2]}). وتقدر جهة العمل تتحقق منها بنفسها من صفحة «التحقق من الشهادة» في موقعنا.`:`Hi ${first}. Certificate ${cert} is valid: issued to ${r[0]} for ${course(r[2]).en.t} (${r[2]}) on ${r[3]}. An employer can check it any time on the Verify a certificate page of our website.`)
  :(ar?`أهلاً ${first}. ما وجدت شهادة بالرمز ${cert}. تأكد من الرمز كما هو مطبوع على الشهادة، وإذا كانت شهادة مهنية مثل PMP فالتحقق يكون عند الجهة المانحة.`:`Hi ${first}. I could not find a certificate with the code ${cert}. Please check it against the printed certificate; professional certificates such as PMP are verified with the awarding body.`);
  audit('Sara','Checked certificate '+cert+' ('+(r?'valid':'not found')+')');toastMsg='Sara checked the certificate code.';}
else if(k&&company){const rate=dayRate(k),q=proposalQuote(k,ppl||12,Math.min(days(k),3),rate);
  q.client=c.org&&c.org!=='New contact'?c.org.split(' · ')[0]:c.name;q.city=/جده|jeddah/.test(n)?'Jeddah':/دمام|خبر|dammam|khobar/.test(n)?'Eastern Province':'Riyadh';q.month='to be agreed';
  const id=++S.seq;S.tasks.push({id,title:'In-house proposal: '+k.code+' for '+q.client,status:'waiting',who:'faisal',taint:1,type:'proposal.v1',payload:q,from:c.ch+' · '+c.name,depth:1,conv:c.id});
  S.appr.unshift({id:'a'+id,task:id,who:'faisal',title:'Send the '+k.code+' proposal to '+q.client+': '+sar(q.total),why:'Came from '+(c.ch==='WhatsApp'?'a WhatsApp message':'the website form')+' (untrusted) and commits Bassera to a price outside the company. Needs a human.'});
  reply=ar?`أهلاً ${first}، حياكم الله. دورة «${k.ar.t}» (${k.code}) مستواها ${LVAR[k.lv]} ومدتها ${durAr(k)}. للتدريب الداخلي لشركة واحدة يبدأ السعر من ${arNum(k.ih[0])} إلى ${arNum(k.ih[1])} ريال لليوم التدريبي للمجموعة قبل الضريبة، ويشمل تقييماً قبل الدورة وبعدها وتقرير نتائج. رفعت طلب عرض سعر رسمي برقم #${id}، وسيصلك العرض خلال يومي عمل.`
  :`Hi ${first}, thank you. ${k.en.t} (${k.code}) is a ${LV[k.lv]} course, ${dur(k)}. In-house for one company it is SAR ${k.ih[0].toLocaleString('en-US')} to ${k.ih[1].toLocaleString('en-US')} per training day for the group, before VAT, and includes a short assessment before and after and a results report. I have asked Faisal to prepare a formal proposal (#${id}); you will have it within two working days.`;
  steps=['catalogue("'+k.code+'") → '+sar(k.ih[0])+'–'+k.ih[1].toLocaleString('en-US')+' a day','kb_search("in-house pricing")','policy: a price for a company is a proposal, not a promise','create_task(proposal.v1) → #'+id,c.ch==='WhatsApp'?'wa_reply':'email_reply'];
  S.runs.unshift({who:'faisal',what:'Draft proposal #'+id,tok:3800+Math.round(Math.random()*900),ms:4600+Math.round(Math.random()*900),cost:.011+Math.random()*.002,steps:['crm("'+q.client+'")','catalogue("'+k.code+'")','quote '+q.days+' days × '+sar(rate)+' + 15% VAT = '+sar(q.total),'policy: tainted + C → approval','request_approval']});
  audit('Noura','Created task #'+id+' from '+c.ch+' (tainted)');audit('Faisal','Requested approval to send a proposal for '+sar(q.total));post('sales','faisal','Proposal #'+id+' for '+q.client+' ('+k.code+', '+sar(q.total)+') is priced and waiting for approval.');toastMsg='Noura replied, and Faisal drafted proposal #'+id+'. It is waiting for your approval.';}
else if(k&&(register||!company)&&(register||/(?:^|\s)(?:كم|بكم)(?:\s|$)|سعر|تكلف|price|cost|how much|fee/.test(n))){const inv=seatInvoice(k,c.name),co=COHORTS[k.code];
  const id=++S.seq;S.tasks.push({id,title:'Invoice a '+k.code+' seat for '+c.name,status:'waiting',who:'abeer',taint:1,type:'invoice.v1',payload:inv,from:c.ch+' · '+c.name,depth:1,conv:c.id});
  S.appr.unshift({id:'a'+id,task:id,who:'abeer',title:'Issue e-invoice '+sar(inv.total)+' to '+c.name,why:'Came from '+(c.ch==='WhatsApp'?'a WhatsApp message':'the website form')+' (untrusted) and creates a tax invoice. Needs a human.'});
  reply=ar?`أهلاً ${first}. دورة «${k.ar.t}» (${k.code}) مدتها ${durAr(k)}، وسعر المقعد ${arNum(k.p)} ريال قبل الضريبة (${arNum(inv.total)} ريال مع الضريبة). ${co?'أقرب دفعة تبدأ '+co[2]+'.':'سنرسل لك موعد أقرب دفعة.'} طلبت من المالية إصدار فاتورتك (#${id})، ويتأكد مقعدك بعد السداد.${k.cert?' رسوم الاختبار تُدفع للجهة المانحة بشكل منفصل.':''}`
  :`Hi ${first}. ${k.en.t} (${k.code}) is ${dur(k)}, and an open seat is SAR ${k.p.toLocaleString('en-US')} before VAT (SAR ${inv.total.toLocaleString('en-US')} with VAT). ${co?'The next cohort starts on '+co[1]+' ('+co[0]+').':'I will send you the date of the next cohort.'} I have asked Finance to issue your invoice (#${id}); your seat is confirmed once it is paid.${k.cert?' Exam fees are paid to the awarding body separately.':''}`;
  steps=['catalogue("'+k.code+'") → seat '+sar(k.p),'kb_search("prices and VAT")','create_task(invoice.v1) → #'+id,c.ch==='WhatsApp'?'wa_reply':'email_reply'];
  audit('Noura','Created task #'+id+' from '+c.ch+' (tainted)');audit('Abeer','Requested approval to issue an e-invoice of '+sar(inv.total));post('sales','noura','Seat request from '+c.name+' for '+k.code+'. Handed to Finance as invoice #'+id+'.');post('finance','abeer','Invoice #'+id+' ('+sar(inv.total)+') from Sales is waiting for approval.');toastMsg='Noura replied and handed invoice #'+id+' to Abeer in Finance. It is waiting for your approval.';}
else if(found.length){reply=ar?`أهلاً ${first}! عندنا ${found.length>1?'أكثر من دورة تناسب طلبك':'دورة تناسب طلبك'}:\n`+found.map(x=>`• ${x.ar.t} (${x.code}) · ${LVAR[x.lv]} · ${durAr(x)} · المقعد ${arNum(x.p)} ريال`).join('\n')+`\nهل الطلب لك شخصياً أم لفريق في شركتك؟ وكم عدد المشاركين؟`
  :`Hi ${first}! ${found.length>1?'These courses fit':'This course fits'}:\n`+found.map(x=>`• ${x.en.t} (${x.code}) · ${LV[x.lv]} · ${dur(x)} · seat SAR ${x.p.toLocaleString('en-US')}`).join('\n')+`\nIs this for you, or for a team at your company? How many people?`;
  steps=['catalogue("'+text.slice(0,40)+'") → '+found.map(x=>x.code).join(', '),'wa_reply (asked who it is for)'];toastMsg='Noura suggested courses from the catalogue.';}
else{reply=ar?`أهلاً ${first}، شكراً لتواصلك مع بصيرة. ممكن توضح لي الموضوع أو المهارة اللي تبحث عنها، وهل التدريب لك أو لفريق في شركتك؟ وتقدر تتصفح الدورات العشر مجالات في موقعنا.`:`Hi ${first}, thank you for contacting Bassera. Could you tell me the topic or skill you are looking for, and whether the training is for you or for a team at your company? You can also browse all ten fields on our website.`;steps=['catalogue → no match','wa_reply (asked a clarifying question)']}
c.msgs.push({d:'out',t:reply,tm:now(),by});
S.runs.unshift({who:by==='Sara'?'sara':'noura',what:'Reply to '+c.name,tok:1500+Math.round(Math.random()*900),ms:1700+Math.round(Math.random()*900),cost:.004+Math.random()*.003,steps});
if(toastMsg)toast(toastMsg);
}
const ACT={'proposal.v1':['send_proposal','PRP-2027-',140],'invoice.v1':['invoice','INV-2027-0',30],'trainer_booking.v1':['book_trainer','TRN-BK-',700],'payout.v1':['pay','PAY-2027-0',100]};
function approve(id,ok){
const a=S.appr.find(x=>x.id===id);if(!a)return;S.appr=S.appr.filter(x=>x!==a);const t=S.tasks.find(x=>x.id===a.task);const c=S.conv.find(x=>x.id===t.conv);const f=c?c.name.split(' ')[0]:'',ar=c&&c.lang!=='English';
if(!ok){t.status='done';t.note='Rejected by '+OWNER.name;audit(OWNER.name,'Rejected: '+a.title);
if(c&&!c.human)c.msgs.push({d:'out',t:ar?`أهلاً ${f}، راجعنا طلبك وسيتواصل معك أحد زملائنا اليوم ليتفق معك على الخطوة التالية.`:`Hi ${f}, we have reviewed your request and a colleague will call you today to agree the next step.`,tm:now(),by:'Noura'});toast('Rejected. The client is told a person will follow up.');render();return}
S.tour.appr=1;audit(OWNER.name,'Approved: '+a.title);t.status='progress';
const [op,pre,base]=ACT[t.type]||['action','DOC-',0];const p=t.payload;
const j={id:`case:${t.id}:step:${op}`,task:t.id,op:op+' '+(p.total?sar(p.total):p.fee?sar(p.fee.amount):''),state:'PENDING',doc:'',tm:now()};
S.journal.unshift(j);busy(1);render();toast('Approved. '+emp(a.who).name+' is running the action now.');
setTimeout(()=>{j.state='EXECUTING';render()},800);
setTimeout(()=>{j.doc=pre+(base+t.id);j.state='VERIFIED';t.status='done';busy(0);
const what=t.type==='proposal.v1'?'Sent proposal '+j.doc+' to '+p.client:t.type==='invoice.v1'?'Issued e-invoice '+j.doc+' (cleared)':t.type==='payout.v1'?'Paid '+p.trainer+' '+sar(p.total)+', transfer '+j.doc:'Booked the trainer, confirmation '+j.doc;
const tm=emp(a.who).team;post(tm,a.who,what+'. Verified by read-back.');
audit(emp(a.who).name,what+' and verified it by reading it back');
S.runs.unshift({who:a.who,what:(t.type==='proposal.v1'?'Send proposal #':t.type==='invoice.v1'?'Issue invoice #':t.type==='payout.v1'?'Pay trainer #':'Book trainer #')+t.id,tok:1200,ms:2100,cost:.0034,steps:['lookup('+j.id+') → not found','execute (action ID written to the target system)','read_back → '+j.doc,'task → done']});
if(t.type==='invoice.v1')S.tasks.push({id:++S.seq,title:'Add '+p.customer+' to the '+p.course+' cohort once paid',status:'todo',who:'reem',taint:1,type:'roster_add.v1',payload:{course:p.course,learner:p.customer,cohort:p.cohort,after:j.doc+' paid'},from:'Abeer · handoff payment_confirmed.v1',depth:2,conv:t.conv});if(t.type==='invoice.v1')post('ops','reem','Handoff from Finance: add '+p.customer+' to '+p.course+' once '+j.doc+' is paid.');
if(c&&!c.human&&t.type!=='payout.v1')c.msgs.push({d:'out',t:t.type==='proposal.v1'?(ar?`أهلاً ${f}، أرسلنا العرض ${j.doc} إلى بريدك: ${p.days} يوم تدريبي لمجموعة من ${p.participants} مشاركاً، بإجمالي ${arNum(p.total)} ريال شامل الضريبة، وصالح ٣٠ يوماً. يسعدنا ترتيب اتصال قصير لمراجعته.`:`Hi ${f}, proposal ${j.doc} is in your inbox: ${p.days} training days for a group of ${p.participants}, SAR ${p.total.toLocaleString('en-US')} including VAT, valid for 30 days. Happy to set up a short call to go through it.`)
:(ar?`أهلاً ${f}، أرسلنا فاتورتك ${j.doc} بمبلغ ${arNum(p.total)} ريال شامل الضريبة مع رابط السداد. يتأكد مقعدك فور السداد.`:`Hi ${f}, your invoice ${j.doc} for SAR ${p.total.toLocaleString('en-US')} including VAT is on its way with a payment link. Your seat is confirmed as soon as it is paid.`),tm:now(),by:'Noura'});
render();toast('Done: '+j.doc+'.'+(c?' The client was updated.':''))},2200);
}
function runMeeting(){
const m={live:1,turns:[],items:[],taint:S.tasks.some(t=>t.taint&&t.status!=='done')};S.meetings=[m];S.tour.meet=1;busy(1);location.hash='#meetings';render();
const W=S.tasks.filter(t=>t.status==='waiting'),B=S.tasks.filter(t=>t.status==='blocked');
const rep=id=>{const mine=S.tasks.filter(t=>t.who===id);const d=mine.filter(t=>t.status==='done'),w=mine.filter(t=>t.status==='waiting'||t.status==='blocked'),p=mine.filter(t=>t.status==='progress'||t.status==='todo');
return `<b>Done:</b> ${d.length?d.map(t=>'#'+t.id+' '+esc(t.title)).join('; '):'nothing since last week'}<br><b>Working on:</b> ${p.length?p.map(t=>'#'+t.id+' '+esc(t.title)).join('; '):'no open work'}<br><b>Blockers:</b> ${w.length?w.map(t=>'#'+t.id+' '+(t.status==='waiting'?'waiting for approval':esc(t.block))).join('; '):'none'}`};
const pipe=S.tasks.filter(t=>t.type==='proposal.v1').reduce((a,t)=>a+t.payload.total,0);
const trep=k=>{const ids=S.emp.filter(e=>e.team===k).map(e=>e.id);const mine=S.tasks.filter(t=>ids.includes(t.who));const d=mine.filter(t=>t.status==='done'),w=mine.filter(t=>t.status==='waiting'||t.status==='blocked'),p=mine.filter(t=>t.status==='progress'||t.status==='todo');const T=teamOf(k);
return `<b>KPIs:</b> ${T.kpi.map(x=>x[0]+' '+x[1]+' (target '+x[2]+')').join('; ')}<br><b>Done:</b> ${d.length?d.map(t=>'#'+t.id+' '+esc(t.title)).join('; '):'nothing since last week'}<br><b>Working on:</b> ${p.length?p.map(t=>'#'+t.id+' '+esc(t.title)+' ('+esc(emp(t.who).name)+')').join('; '):'no open work'}<br><b>Needs a decision:</b> ${w.length?w.map(t=>'#'+t.id+' '+(t.status==='waiting'?'waiting for approval':esc(t.block))).join('; '):'none'}`};
const seq=TEAMS.map(T=>({who:T.lead,html:trep(T.k)+(T.k==='sales'?'<br><b>Pipeline:</b> '+sar(pipe)+' in proposals':''),tok:480+T.kpi.length*60+Math.round(Math.random()*120)}));
let i=0;const step=()=>{if(i<seq.length){m.turns.push(seq[i++]);render();setTimeout(step,1100);return}
m.turns.push({who:'rakan',min:1,tok:900,html:`<b>Minutes.</b> ${seq.length} updates. ${W.length} task(s) wait for a human approval, ${B.length} blocked.<ul style="margin:6px 0 0;padding-left:18px">${W.map(t=>`<li>#${t.id} ${esc(t.title)}: needs ${esc(OWNER.name)}'s decision.</li>`).join('')}${B.map(t=>`<li>#${t.id} ${esc(t.title)}: ${esc(t.block)}</li>`).join('')}</ul>`});
m.items=[...W.slice(0,2).map(t=>({t:'Decide pending approval: #'+t.id+' '+t.title,o:OWNER.name,who:'human'})),...B.map(t=>({t:'Decide make-up sessions for the two held SS-03 certificates (#'+t.id+')',o:OWNER.name,who:'human'})),{t:'Publish the confirmed February and March cohorts on the website course pages',o:'Reem · Operations',who:'reem'},{t:'Campaign for the February open courses, with Sales follow-up on every lead',o:'Lama · Marketing',who:'lama'},{t:'Decide if the AI learning coach pilot becomes a paid add-on',o:'Sultan · Innovation, with Ghada · Product',who:'sultan'}];
m.live=0;busy(0);audit('Rakan','Closed the leadership review with '+m.items.length+' proposed action items');post('hq','rakan','Leadership review closed: '+m.items.length+' action items for '+OWNER.name+' to confirm.');render()};setTimeout(step,700);
}
function confirmItem(i,ok){const m=S.meetings[0],it=m.items[i];if(ok){const id=++S.seq;S.tasks.push({id,title:it.t,status:'todo',who:it.who,taint:m.taint?1:0,type:'generic.v1',payload:{from_meeting:'Leadership review',owner:it.o},from:'Meeting minutes',depth:1});it.s='ok';it.task=id;audit(OWNER.name,'Confirmed action item → task #'+id);toast('Task #'+id+' added to the board.')}else{it.s='no';audit(OWNER.name,'Dismissed action item: '+it.t)}render()}

function standup(k){const T=teamOf(k),m=S.emp.filter(e=>e.team===k);busy(1);let i=0;
const say=()=>{if(i<m.length){const e=m[i++],mine=S.tasks.filter(t=>t.who===e.id);const d=mine.filter(t=>t.status==='done').slice(-1)[0],n=mine.find(t=>t.status==='progress'||t.status==='todo'),b=mine.find(t=>t.status==='waiting'||t.status==='blocked');
(S.rooms[k]=S.rooms[k]||[]).push({who:e.id,tm:now(),h:`<b>Done:</b> ${d?'#'+d.id+' '+esc(d.title):'nothing new'}<br><b>Next:</b> ${n?'#'+n.id+' '+esc(n.title):'available for work'}<br><b>Blocked:</b> ${b?'#'+b.id+' '+(b.status==='waiting'?'waiting for approval':esc(b.block)):'no'}`});render();setTimeout(say,450);return}
const stuck=S.tasks.filter(t=>m.some(e=>e.id===t.who)&&(t.status==='waiting'||t.status==='blocked')).length;
post(k,T.lead,'Stand-up done. '+m.length+' updates, '+stuck+' item(s) need a decision. Summary sent to Rakan for the daily digest.');post('hq',T.lead,T.n+' stand-up: '+stuck+' item(s) need a decision.');
S.runs.unshift({who:T.lead,what:T.n+' stand-up',tok:900+m.length*220,ms:3100,cost:.003+m.length*.001,steps:m.map(e=>'read_tasks('+e.name+')').concat(['post #'+k+'-room','post #leadership'])});
audit(emp(T.lead).name,'Ran the '+T.n+' stand-up');busy(0);render();toast(T.n+' stand-up posted.')};setTimeout(say,300)}

/* ---------- overlays ---------- */
const layer=$('#layer');const close=()=>{layer.innerHTML=''};
function taskDrawer(id){const t=S.tasks.find(x=>x.id===+id);if(!t)return;const e=emp(t.who),j=S.journal.filter(x=>x.task===t.id);
layer.innerHTML=`<div class="scrim" data-close><div class="drawer fadein" role="dialog" aria-label="Task ${t.id}"><div style="display:flex;align-items:center;gap:8px"><span class="sub">Task #${t.id}</span><button class="btn gh sm" style="margin-left:auto" data-close aria-label="Close">${ic('x')}</button></div>
<h1 style="font-size:21px;margin:6px 0 12px">${esc(t.title)}</h1>
<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px"><span class="tag">${LBL[t.status]}</span>${t.taint?'<span class="tag wa">Tainted: came from untrusted input</span>':'<span class="tag ok">Trusted origin</span>'}</div>
<dl class="kv"><dt>Assignee</dt><dd>${esc(t.who==='human'?t.payload.owner:e.name+' · '+e.title)}</dd><dt>Created by</dt><dd>${esc(t.from)}</dd><dt>Delegation depth</dt><dd>${t.depth} of 5</dd><dt>Type</dt><dd><code>${esc(t.type)}</code></dd>${t.block?`<dt>Blocker</dt><dd class="warn">${esc(t.block)}</dd>`:''}${t.note?`<dt>Note</dt><dd>${esc(t.note)}</dd>`:''}</dl>
<h2 style="margin:18px 0 0">Typed payload</h2><pre class="pl">${esc(JSON.stringify(t.payload,null,2))}</pre>
<label class="f" style="margin-top:14px">Move to<select id="tmove">${Object.keys(LBL).map(s=>`<option value="${s}" ${s===t.status?'selected':''}>${LBL[s]}</option>`).join('')}</select></label>
<h2 style="margin:6px 0 8px">Actions</h2>${j.length?j.map(x=>`<div class="box"><code>${esc(x.id)}</code><div class="sub">${esc(x.op)} · ${x.state} · ${esc(x.doc)}</div></div>`).join(''):'<div class="sub">No side effects yet.</div>'}</div></div>`;
$('#tmove').onchange=ev=>{t.status=ev.target.value;audit(OWNER.name,'Moved #'+t.id+' to '+LBL[t.status]);render();close()};}
const LIMIT={cos:'Coordinates and reports; no money actions; can reassign work between teams',saleslead:'Proposals that start from outside messages need approval; discounts up to 10%',enquiry:'No money actions; quotes only from the catalogue',account:'Renewal proposals need approval',tenders:'Drafts bids; a person signs and submits',coord:'Publishes confirmed dates; no money actions',trainers:'Bookings up to SAR 5,000 without approval',quality:'Results reports go to the client only after the coordinator checks them',certs:'Issues certificates only when attendance is at least 80% and the quiz is passed',finlead:'Can approve nothing alone; prepares VAT returns for a person',billing:'Invoices from outside messages need approval',payables:'Every payment needs a person',fpa:'Read-only on money',mktlead:'Drafts only; a person publishes',content:'Drafts only; a person publishes',campaigns:'Ad spend up to SAR 1,500 a week; above that needs approval',mktanalyst:'Read-only',prodlead:'Catalogue changes need a person before they go live',od:'No money actions; surveys go out after Sales agrees',curriculum:'Drafts only until the Product Lead approves',platform:'Portal releases need a person',innlead:'Pilots up to SAR 5,000 with approval',research:'Public sources only; no client data leaves Bassera',prototype:'Runs pilots only on cohorts that opted in',partners:'Drafts applications; a person signs'};
function empDrawer(id){const e=S.emp.find(x=>x.id===id);if(!e)return;const r=roleOf(e),f=empFlags(e),mine=S.tasks.filter(t=>t.who===id);
layer.innerHTML=`<div class="scrim" data-close><div class="drawer fadein" role="dialog" aria-label="${esc(e.name)}"><div style="display:flex;gap:12px;align-items:center">${avatar(e,'lg')}<div class="grow"><h1 style="font-size:21px">${esc(e.name)} <span class="tag ai">AI</span></h1><div class="sub">${esc(e.title)} · ${esc(teamOf(e.team).n)} · reports to ${esc(e.mgr==='owner'?OWNER.name:emp(e.mgr).name)}</div></div><button class="btn gh sm" data-close aria-label="Close">${ic('x')}</button></div>
<p>${esc(r.d)}</p><dl class="kv"><dt>Autonomy</dt><dd>${esc(e.auto)}</dd><dt>Limits</dt><dd>${esc(LIMIT[e.role]||'Set in the wizard')}</dd><dt>Model budget</dt><dd>$40 a month</dd><dt>Languages</dt><dd>${esc(e.lang||'Arabic and English')}</dd><dt>Knowledge</dt><dd>${esc((e.kn||['Company','Catalogue',teamOf(e.team).n+' playbook',e.team==='finance'||e.team==='sales'?'Clients':'Delivery']).join(', '))}</dd></dl>
<h2 style="margin:18px 0 8px">Rule of Two</h2><div class="stack-v" style="gap:6px">${[['A','Reads untrusted input'],['B','Touches sensitive data'],['C','Acts outside the company']].map(([k,l])=>`<div class="box" style="display:flex;gap:10px;align-items:center;margin:0"><span class="flag ${f.includes(k)?'on':''}">${k}</span>${l}<span class="sub" style="margin-left:auto">${f.includes(k)?'Yes':'No'}</span></div>`).join('')}</div>
<p class="sub">${f.length>=2?'This employee holds two of the three. If its task is tainted, the third step is blocked until a person approves.':'Low risk: fewer than two flags.'}</p>
<h2 style="margin:18px 0 8px">Tools</h2><div class="tl">${(e.tools||r.tools).map(t=>`<span class="st on">${TOOLS[t][0]}</span>`).join('')}</div>
<h2 style="margin:18px 0 8px">Tasks</h2>${mine.length?mine.map(t=>`<div class="box" data-task="${t.id}" style="cursor:pointer">#${t.id} ${esc(t.title)} <span class="tag">${LBL[t.status]}</span></div>`).join(''):'<div class="sub">No tasks yet.</div>'}</div></div>`}

let W;
function hire(){W={step:0,team:'sales',role:'enquiry',name:'',lang:'Arabic and English',auto:'Supervised',tools:null,kn:['Company','Catalogue']};wiz()}
function wiz(){const r=ROLES.find(x=>x.k===W.role);if(!W.tools)W.tools=[...r.tools];
const f=[...new Set(W.tools.map(t=>TOOLS[t][1]).join(''))].sort().join('');
const names=['Choose a role','Identity','Tools and autonomy','Knowledge','Review'];
const extra=['catalogue','kb_search','create_task','wa_reply','crm','invoice','send_proposal'];
const body=[
`<div class="chips" style="margin-bottom:12px;flex-wrap:wrap">${TEAMS.map(t=>`<button class="chip ${W.team===t.k?'on':''}" data-wteam="${t.k}">${t.n}</button>`).join('')}</div><div class="opts">${ROLES.filter(x=>x.team===W.team).map(x=>`<button class="opt ${x.k===W.role?'on':''}" data-role="${x.k}"><b>${x.t.replace(' (lead)','')}</b><span class="sub">${x.d}</span></button>`).join('')}</div>`,
`<label class="f">Name<input id="wname" value="${esc(W.name)}" placeholder="For example: Hessa"></label><label class="f">Languages<select id="wlang">${['Arabic and English','Arabic only','English only'].map(l=>`<option ${l===W.lang?'selected':''}>${l}</option>`).join('')}</select></label><div class="sub">Joins ${esc(teamOf(W.team).n)} and reports to ${esc(emp(teamOf(W.team).lead).name)}, the team lead.</div>`,
`${Object.keys(TOOLS).filter(k=>r.tools.includes(k)||extra.includes(k)).map(k=>`<label class="ck"><input type="checkbox" data-tool="${k}" ${W.tools.includes(k)?'checked':''}><span><b>${TOOLS[k][0]}</b>${TOOLS[k][1]?` <span class="flag on" style="display:inline-grid;width:20px;height:20px">${TOOLS[k][1]}</span>`:''}</span></label>`).join('')}
<div class="box" style="background:${f.length===3?'var(--dgs)':'var(--sf2)'}">Rule of Two flags: <b>${f||'none'}</b>. ${f.length===3?'<span style="color:var(--dg)">This employee would hold all three. Every outside action will need a person, whatever the source.</span>':f.length===2?'Tainted tasks will need a person before the third step.':'Low risk.'}</div>
<label class="f">Autonomy<select id="wauto">${['Draft only','Supervised','Act with limits'].map(l=>`<option ${l===W.auto?'selected':''}>${l}</option>`).join('')}</select></label>`,
`${[['Company','Booking, prices, certificates, terms: everyone reads it'],['Catalogue','All '+CAT.courses.length+' courses, from js/catalogue.js'],['Delivery','Methodology, diagnosis, trainer bench'],['Internal SOP','Approval rules and playbooks'],['Clients','CRM notes and past proposals; only roles you allow']].map(([k,d])=>`<label class="ck"><input type="checkbox" data-kn="${k}" ${W.kn.includes(k)?'checked':''}><span><b>${k}</b><br><span class="sub">${d}</span></span></label>`).join('')}`,
`<dl class="kv"><dt>Name</dt><dd>${esc(W.name||'(not set)')}</dd><dt>Team</dt><dd>${esc(teamOf(W.team).n)}</dd><dt>Role</dt><dd>${r.t}</dd><dt>Languages</dt><dd>${esc(W.lang)}</dd><dt>Autonomy</dt><dd>${esc(W.auto)}</dd><dt>Tools</dt><dd>${W.tools.map(t=>TOOLS[t][0]).join(', ')}</dd><dt>Flags</dt><dd>${f||'none'}</dd><dt>Knowledge</dt><dd>${W.kn.join(', ')}</dd></dl>`][W.step];
layer.innerHTML=`<div class="scrim" style="justify-content:center" data-close><div class="modal fadein" role="dialog" aria-label="Hire an AI employee"><div class="mh"><h2>Hire an AI employee</h2><button class="btn gh sm" style="margin-left:auto" data-close aria-label="Close">${ic('x')}</button></div>
<div class="mb"><div class="steps">${names.map((n,i)=>`<span class="${i===W.step?'on':''}">${i+1}. ${n}</span>`).join('')}</div>${body}</div>
<div class="mf">${W.step?'<button class="btn" data-w="-1">Back</button>':''}${W.step<4?'<button class="btn pri" data-w="1">Next</button>':`<button class="btn pri" data-w="hire" ${W.name.trim()?'':'disabled'}>${ic('chk')}Hire ${esc(W.name)}</button>`}</div></div></div>`;
const nm=$('#wname');if(nm){nm.focus();nm.oninput=()=>{W.name=nm.value}}
const l=$('#wlang');if(l)l.onchange=()=>{W.lang=l.value};const a=$('#wauto');if(a)a.onchange=()=>{W.auto=a.value};
}

/* ---------- events ---------- */
document.addEventListener('click',ev=>{const g=s=>ev.target.closest(s);let el;
if(ev.target.matches('[data-close]')){close();return}
if((el=g('[data-ok]')))return approve(el.dataset.ok,1);
if((el=g('[data-rej]')))return approve(el.dataset.rej,0);
if((el=g('[data-conv]'))){S.sel=el.dataset.conv;return render()}
if((el=g('[data-chip]'))){$('#cmsg').value=el.dataset.chip;$('#cmsg').focus();return}
if((el=g('[data-task]'))){close();return taskDrawer(el.dataset.task)}
if((el=g('[data-emp]')))return empDrawer(el.dataset.emp);
if((el=g('[data-conf]')))return confirmItem(+el.dataset.conf,1);
if((el=g('[data-dis]')))return confirmItem(+el.dataset.dis,0);
if((el=g('[data-role]'))){W.role=el.dataset.role;W.tools=null;return wiz()}
if((el=g('[data-wteam]'))){W.team=el.dataset.wteam;W.role=ROLES.find(x=>x.team===W.team&&!/lead/.test(x.k)&&x.k!=='coord')?.k||ROLES.find(x=>x.team===W.team).k;W.tools=null;return wiz()}
if((el=g('[data-tf]'))){S.team=el.dataset.tf;return render()}
if((el=g('[data-standup]')))return standup(el.dataset.standup);
if((el=g('[data-team]'))){S.selTeam=el.dataset.team;if(location.hash!=='#teams'){location.hash='#teams';return}return render()}
if((el=g('[data-tool]'))){const k=el.dataset.tool;W.tools=el.checked?[...W.tools,k]:W.tools.filter(x=>x!==k);return wiz()}
if((el=g('[data-kn]'))){const k=el.dataset.kn;W.kn=el.checked?[...W.kn,k]:W.kn.filter(x=>x!==k);return}
if((el=g('[data-w]'))){const w=el.dataset.w;if(w==='hire'){const r=ROLES.find(x=>x.k===W.role);const id='e'+Date.now();const T=teamOf(r.team);S.emp.push({id,name:W.name.trim(),role:W.role,title:r.t.replace(' (lead)',''),team:r.team,mgr:T.lead,auto:W.auto,tools:W.tools,kn:W.kn,lang:W.lang});S.tour.hire=1;audit(OWNER.name,'Hired '+W.name.trim()+' as '+r.t);post(r.team,T.lead,'Welcome '+W.name.trim()+', who joins us as '+r.t.replace(' (lead)','')+'.');close();location.hash='#employees';render();toast(W.name.trim()+' has joined and is on shift.');return}
W.step+=+w;return wiz()}
if((el=g('[data-a]'))){const a=el.dataset.a;const c=S.conv.find(x=>x.id===S.sel);
if(a==='hire')hire();
if(a==='runmeet')runMeeting();
if(a==='takeover'){c.human=!c.human;audit(OWNER.name,(c.human?'Took over ':'Handed back ')+'the conversation with '+c.name);render()}
if(a==='resolve'){c.status=c.status==='resolved'?'open':'resolved';render()}
if(a==='newconv'){const P=[['Reem Al-Zahrani','+966 54 318 2290'],['Turki Al-Ghamdi','t.ghamdi@example.com'],['Maha Al-Subaie','+966 56 902 1147'],['Yousef Al-Anazi','y.anazi@example.com']];const p=P[S.conv.length%4],ch=el.dataset.ch||'WhatsApp';const id='c'+Date.now();S.conv.unshift({id,name:p[0],org:'New contact',ch,phone:ch==='WhatsApp'?'+966 5'+Math.floor(10000000+Math.random()*89999999):p[0].split(' ')[0].toLowerCase()+'@example.com',status:'open',lang:'Arabic',msgs:[]});S.sel=id;render();$('#cmsg').focus()}
if(a==='newtask'){const id=++S.seq;S.tasks.push({id,title:'Draft the 2027 shared-cohort calendar for small companies',status:'todo',who:'reem',taint:0,type:'generic.v1',payload:{instructions:'One cohort a month for SS-02, SS-03, HR-04 and FN-04; Riyadh and live online.'},from:OWNER.name,depth:0});audit(OWNER.name,'Created task #'+id);render();taskDrawer(id)}
return}
});
document.addEventListener('submit',ev=>{if(ev.target.id==='cform'){ev.preventDefault();const t=$('#cmsg').value;$('#cmsg').value='';clientSays(t)}});
document.addEventListener('keydown',ev=>{if(ev.target.id==='cmsg'&&ev.key==='Enter'&&!ev.shiftKey){ev.preventDefault();const t=ev.target.value;ev.target.value='';clientSays(t)}if(ev.key==='Escape')close()});
document.addEventListener('input',ev=>{if(ev.target.id==='kq'){S.kq=ev.target.value;kres();save()}});
document.addEventListener('dragstart',ev=>{const el=ev.target.closest&&ev.target.closest('[data-drag]');if(el)ev.dataTransfer.setData('text/plain',el.dataset.drag)});
document.addEventListener('dragover',ev=>{const c=ev.target.closest&&ev.target.closest('[data-col]');if(c){ev.preventDefault();c.classList.add('over')}});
document.addEventListener('dragleave',ev=>{const c=ev.target.closest&&ev.target.closest('[data-col]');if(c)c.classList.remove('over')});
document.addEventListener('drop',ev=>{const c=ev.target.closest&&ev.target.closest('[data-col]');if(!c)return;ev.preventDefault();const t=S.tasks.find(x=>x.id===+ev.dataTransfer.getData('text/plain'));if(t&&t.status!==c.dataset.col){t.status=c.dataset.col;audit(OWNER.name,'Moved #'+t.id+' to '+LBL[t.status])}render()});
$('#reset').onclick=()=>{S=seed();close();location.hash='#dashboard';render();toast('Demo reset.')};
addEventListener('hashchange',()=>{close();render()});
const hot=window.claude&&window.claude.hot;
const start=d=>{S=(d&&d.v===3&&d.emp)?d:(load()||seed());S.conv.forEach(c=>c.typing=0);S.meetings.forEach(m=>{if(m.live)m.live=0});render()};
if(hot&&hot.snapshot)hot.snapshot(()=>S);
if(hot&&hot.ready)hot.ready(start);else start(hot&&hot.data);
})();
