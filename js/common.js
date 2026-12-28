/* Shared: language, dates, demo data store, scheduling rules, icons, drawings */
const PHOTO = 'https://arieldental.clinic/wp-content/uploads/2025/03/e1314af5-c813-4978-9663-18f8a191cf99-copy-1024x576.webp';

/* ---------- language ---------- */
const qs = new URLSearchParams(location.search);
let lang = qs.get('lang') || localStorage.getItem('lang') || 'fa';
if (lang !== 'en') lang = 'fa';
const L = (fa, en) => lang === 'fa' ? fa : en;
const T = o => o == null ? '' : typeof o === 'string' ? o : (o[lang] || o.fa || o.en || '');
const num = s => lang === 'fa' ? String(s).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]) : String(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const latin = s => String(s).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
function applyLang() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
}
applyLang();
function setLang(l) { lang = l; localStorage.setItem('lang', l); applyLang(); window.render && window.render(); }

/* ---------- dates (stored as ISO, shown as Jalali in Persian) ---------- */
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const toD = s => new Date(s + 'T12:00:00');
const today = () => iso(new Date());
const addDays = (s, n) => { const d = toD(s); d.setDate(d.getDate() + n); return iso(d); };
const dow = s => toD(s).getDay();
const weekStart = s => addDays(s, -((dow(s) + 1) % 7)); // Saturday
const fmt = (s, o = { weekday: 'long', day: 'numeric', month: 'long' }) =>
  new Intl.DateTimeFormat(lang === 'fa' ? 'fa-IR-u-ca-persian' : 'en-GB', o).format(toD(s));
const fmtY = s => fmt(s, { day: 'numeric', month: 'long', year: 'numeric' });
const hm = m => num(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`);
const span = (a, b) => L(`${hm(a)} تا ${hm(b)}`, `${hm(a)}–${hm(b)}`);
const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const WEEK = [6, 0, 1, 2, 3, 4, 5];
const dayName = (d, w = 'long') => fmt(addDays('2026-01-04', d), { weekday: w });

/* ---------- services ---------- */
const SERVICES = [
  { id: 'consult', min: 30, name: { fa: 'معاینه و تشخیص درد', en: 'Pain check and diagnosis' }, desc: { fa: 'پیدا کردن دندانِ منشأ درد با معاینه، تست و عکس رادیوگرافی. اگر نمی‌دانید چه درمانی لازم دارید، از اینجا شروع کنید.', en: 'Finding which tooth is causing the pain, with an exam, tests and X-rays. Start here if you are not sure what you need.' } },
  { id: 'rct', min: 90, name: { fa: 'درمان ریشه', en: 'Root canal treatment' }, desc: { fa: 'بافت عفونی داخل دندان برداشته می‌شود، کانال‌ها تمیز و پر می‌شوند و دندان خودتان سر جایش می‌ماند.', en: 'The infected tissue is removed, the canals are cleaned and filled, and your own tooth stays in place.' } },
  { id: 'retreat', min: 120, name: { fa: 'درمان مجدد ریشه', en: 'Root canal retreatment' }, desc: { fa: 'برای دندانی که قبلاً عصب‌کشی شده اما دوباره درد یا عفونت دارد.', en: 'For a tooth that has had a root canal before but hurts or is infected again.' } },
  { id: 'file', min: 120, name: { fa: 'خارج کردن فایل شکسته', en: 'Broken file removal' }, desc: { fa: 'بررسی و در صورت امکان خارج کردن ابزاری که در درمان قبلی داخل کانال مانده است.', en: 'Assessing and, where possible, removing an instrument left in a canal during earlier treatment.' } },
  { id: 'surgery', min: 90, name: { fa: 'جراحی انتهای ریشه', en: 'Endodontic surgery' }, desc: { fa: 'وقتی عفونت نوک ریشه با درمان معمول برطرف نمی‌شود.', en: 'When infection at the root tip does not clear with standard treatment.' } },
  { id: 'trauma', min: 60, name: { fa: 'آسیب و ضربه دندان', en: 'Dental injuries' }, desc: { fa: 'دندانی که شکسته، لق شده یا از جایش بیرون آمده است. در این مورد زمان مهم است.', en: 'A tooth that is broken, loose or knocked out. Time matters here.' } },
];
const svc = id => SERVICES.find(s => s.id === id) || SERVICES[0];

/* ---------- demo store ---------- */
const KEY = 'mahsa-demo-v2';
const TRAVEL = 45; // minutes kept free between two different clinics
function seed() {
  const t = today();
  const clinics = [
    { id: 'ariel', color: '#2F6FDE', name: { fa: 'کلینیک دندانپزشکی دیجیتال آریل', en: 'Ariel Digital Dental Clinic' }, short: { fa: 'آریل', en: 'Ariel' }, addr: { fa: 'تهران، نیاوران، خیابان باهنر، بعد از سه‌راه یاسر، پلاک ۲۸۴، طبقه همکف', en: 'Ground floor, No. 284, Bahonar St., after Yaser junction, Niavaran, Tehran' }, phone: '02191004488', hours: { 6: [840, 1200], 1: [840, 1200], 3: [600, 960] } },
    { id: 'two', sample: true, color: '#0E8F83', name: { fa: 'کلینیک دوم', en: 'Second clinic' }, short: { fa: 'کلینیک دوم', en: 'Clinic 2' }, addr: { fa: 'نشانی این کلینیک اینجا می‌آید', en: 'This clinic’s address goes here' }, phone: '', hours: { 0: [600, 1020], 2: [600, 1020] } },
    { id: 'three', sample: true, color: '#B26A00', name: { fa: 'کلینیک سوم', en: 'Third clinic' }, short: { fa: 'کلینیک سوم', en: 'Clinic 3' }, addr: { fa: 'نشانی این کلینیک اینجا می‌آید', en: 'This clinic’s address goes here' }, phone: '', hours: { 1: [540, 750], 4: [540, 780] } },
  ];
  const P = (id, fa, en, x) => ({ id, name: { fa, en }, phone: '0912000000' + id.slice(1), alerts: null, notes: '', teeth: {}, plan: null, canals: [], history: [], docs: [], ...x });
  const patients = [
    P('p1', 'نگار رضایی', 'Negar Rezaei', {
      alerts: { fa: 'حساسیت به پنی‌سیلین', en: 'Penicillin allergy' },
      teeth: { 36: 'active', 46: 'done', 16: 'watch' },
      plan: { tooth: 36, title: { fa: 'درمان ریشه دندان ۳۶', en: 'Root canal, tooth 36' }, step: 2, steps: [{ fa: 'معاینه و عکس', en: 'Exam and X-ray' }, { fa: 'تمیز کردن کانال‌ها', en: 'Cleaning the canals' }, { fa: 'پر کردن کانال‌ها', en: 'Filling the canals' }, { fa: 'روکش دندان', en: 'Crown' }, { fa: 'کنترل شش‌ماهه', en: 'Six-month check' }] },
      canals: [{ n: 'MB', len: 20.5, file: 30, s: 1 }, { n: 'ML', len: 20, file: 30, s: 1 }, { n: 'D', len: 21, file: 40, s: 1 }],
      history: [{ date: addDays(t, -14), tooth: 36, clinic: 'ariel', text: { fa: 'کانال‌ها تمیز و پانسمان موقت گذاشته شد.', en: 'Canals cleaned, temporary filling placed.' } }, { date: addDays(t, -400), tooth: 46, clinic: 'ariel', text: { fa: 'درمان ریشه کامل شد.', en: 'Root canal completed.' } }],
      docs: [{ kind: 'xray', step: 0, date: addDays(t, -21), name: { fa: 'رادیوگرافی دندان ۳۶، پیش از درمان', en: 'X-ray of tooth 36, before treatment' } }, { kind: 'xray', step: 1, date: addDays(t, -14), name: { fa: 'رادیوگرافی دندان ۳۶، حین درمان', en: 'X-ray of tooth 36, during treatment' } }, { kind: 'text', date: addDays(t, -14), name: { fa: 'مراقبت بعد از جلسه دوم', en: 'Aftercare for visit two' }, body: { fa: 'تا رفع کامل بی‌حسی چیزی نخورید. تا جلسه بعد با این دندان چیز سفت نجوید. اگر پانسمان افتاد یا تورم داشتید، تماس بگیرید.', en: 'Do not eat until the numbness has fully gone. Avoid chewing anything hard on this tooth until the next visit. Call if the filling comes out or you notice swelling.' } }] }),
    P('p2', 'امیر کاظمی', 'Amir Kazemi', { teeth: { 26: 'active' }, plan: { tooth: 26, title: { fa: 'درمان مجدد دندان ۲۶', en: 'Retreatment, tooth 26' }, step: 1, steps: [{ fa: 'معاینه و عکس', en: 'Exam and X-ray' }, { fa: 'برداشتن مواد قبلی', en: 'Removing old filling' }, { fa: 'پر کردن کانال‌ها', en: 'Filling the canals' }, { fa: 'کنترل شش‌ماهه', en: 'Six-month check' }] }, canals: [{ n: 'MB1', len: 19.5, file: 25, s: 0 }, { n: 'MB2', len: 19, file: 20, s: 0 }, { n: 'DB', len: 20, file: 25, s: 0 }, { n: 'P', len: 21.5, file: 40, s: 0 }] }),
    P('p3', 'لیلا احمدی', 'Leila Ahmadi', { alerts: { fa: 'داروی رقیق‌کننده خون', en: 'Takes blood thinners' }, teeth: { 11: 'watch' } }),
    P('p4', 'پویا نوری', 'Pouya Nouri', { teeth: { 47: 'done' } }),
    P('p5', 'مریم شریفی', 'Maryam Sharifi', { teeth: { 14: 'active' } }),
  ];
  const appts = []; let k = 0, n = 1;
  const kinds = ['rct', 'consult', 'retreat', 'consult', 'trauma', 'rct'];
  for (let i = -7; i <= 12; i++) {
    const d = addDays(t, i);
    clinics.filter(c => c.hours[dow(d)]).forEach(c => {
      let at = c.hours[dow(d)][0];
      for (let j = 0; j < 3; j++) {
        const s = kinds[(k + j) % 6], pid = 'p' + (2 + (k + j) % 4);
        if (at + svc(s).min > c.hours[dow(d)][1]) break;
        appts.push({ id: 'a' + n++, pid, svc: s, clinic: c.id, date: d, at, min: svc(s).min, status: i < 0 ? 'done' : (i > 0 && j === 2 && n % 2) ? 'requested' : 'confirmed', note: '' });
        at += svc(s).min + (j ? 60 : 0);
      }
      k++;
    });
  }
  const st = { clinics, patients, appts, off: [], session: null, next: n,
    messages: [{ pid: 'p1', from: 'p', at: Date.now() - 864e5, text: { fa: 'سلام خانم دکتر، دندانم موقع جویدن کمی حساس است. طبیعی است؟', en: 'Hello doctor, my tooth is a little sore when I chew. Is that normal?' } }, { pid: 'p1', from: 'd', at: Date.now() - 8e7, text: { fa: 'سلام. حساسیت خفیف تا چند روز معمول است. اگر بیشتر شد یا ورم کرد، همان روز خبر بدهید.', en: 'Hello. Mild soreness for a few days is common. If it gets worse or swells, tell me the same day.' } }, { pid: 'p3', from: 'p', at: Date.now() - 4e6, text: { fa: 'قبل از جلسه باید داروی رقیق‌کننده خونم را ادامه بدهم؟', en: 'Should I keep taking my blood thinner before the visit?' } }],
    referrals: [{ id: 'r1', sample: true, isNew: true, at: t, dentist: { fa: 'دکتر نمونه', en: 'Sample dentist' }, phone: '09120000010', patient: { fa: 'بیمار ارجاعی نمونه', en: 'Sample referred patient' }, pphone: '09120000011', tooth: 17, reason: { fa: 'درد مداوم بعد از ترمیم عمیق', en: 'Ongoing pain after a deep filling' } }],
    feedback: [
      { id: 'f1', sample: true, ok: true, name: { fa: 'نگار، بیمار نمونه', en: 'Negar, sample patient' }, svc: 'rct', text: { fa: 'وقتی هر مرحله را از قبل می‌دانستم، دیگر از درمان نمی‌ترسیدم.', en: 'Once I knew each step in advance, I stopped being afraid of the treatment.' }, story: [{ fa: 'درد شبانه در دندان ۳۶ و ترس از عصب‌کشی.', en: 'Night pain in tooth 36 and a fear of root canals.' }, { fa: 'درمان ریشه در دو جلسه، با توضیح هر مرحله.', en: 'Root canal in two visits, with each step explained.' }] },
      { id: 'f2', sample: true, ok: true, name: { fa: 'پویا، بیمار نمونه', en: 'Pouya, sample patient' }, svc: 'retreat', text: { fa: 'فکر می‌کردم این دندان را باید بکشم. هنوز با آن غذا می‌خورم.', en: 'I thought this tooth had to come out. I still eat with it.' }, story: [{ fa: 'درد دوباره در دندانی که سال‌ها قبل درمان شده بود.', en: 'New pain in a tooth treated years earlier.' }, { fa: 'درمان مجدد کانال‌ها و پیگیری شش‌ماهه.', en: 'Canals retreated, with a six-month follow-up.' }] },
      { id: 'f3', sample: true, ok: true, name: { fa: 'مریم، بیمار نمونه', en: 'Maryam, sample patient' }, svc: 'trauma', text: { fa: 'از راهنمای سایت فهمیدم دندان را در شیر بگذارم و سریع بیایم.', en: 'The website told me to put the tooth in milk and come quickly.' }, story: [{ fa: 'بیرون افتادن دندان جلو در ورزش.', en: 'A front tooth knocked out during sport.' }, { fa: 'برگرداندن دندان، ثابت کردن آن و درمان ریشه.', en: 'Tooth put back, splinted, then root canal treated.' }] },
      { id: 'f4', sample: true, ok: false, name: { fa: 'امیر ک.', en: 'Amir K.' }, svc: 'retreat', rate: 5, text: { fa: 'همه مراحل را قبل از شروع برایم توضیح دادند.', en: 'Every step was explained before we started.' } }] };
  // Give the sample patient a next visit in the first free slot
  const s = firstSlots(st, 'rct', 'ariel', 1)[0];
  if (s) st.appts.push({ id: 'a' + st.next++, pid: 'p1', svc: 'rct', clinic: 'ariel', date: s.date, at: s.at, min: 90, status: 'confirmed', note: '' });
  return st;
}
/* A slot is free only if Mahsa is free everywhere, with travel time between clinics */
function slots(st, svcId, clinicId, date, ignore) {
  const c = st.clinics.find(x => x.id === clinicId), h = c && c.hours[dow(date)], out = [];
  if (!h || st.off.includes(date) || date < today()) return out;
  const len = svc(svcId).min;
  const busy = st.appts.filter(a => a.date === date && a.status !== 'cancelled' && a.id !== ignore);
  for (let at = h[0]; at + len <= h[1]; at += 30) {
    if (date === today() && at < nowMin() + 60) continue;
    if (busy.every(a => { const g = a.clinic === clinicId ? 0 : TRAVEL; return at + len + g <= a.at || at >= a.at + a.min + g; })) out.push(at);
  }
  return out;
}
function firstSlots(st, s, c, count) {
  const out = [];
  for (let i = 0; i < 45 && out.length < count; i++) { const d = addDays(today(), i), x = slots(st, s, c, d); if (x.length) out.push({ date: d, at: x[0] }); }
  return out;
}
let DB;
try { DB = JSON.parse(localStorage.getItem(KEY)); } catch (e) { DB = null; }
if (!DB || !DB.clinics) { DB = seed(); save(); }
function save() { try { localStorage.setItem(KEY, JSON.stringify(DB)); return true; } catch (e) { return false; } }
function resetDemo() { localStorage.removeItem(KEY); location.reload(); }
addEventListener('storage', e => { if (e.key === KEY && e.newValue) { DB = JSON.parse(e.newValue); window.render && window.render(); } });
const clinic = id => DB.clinics.find(c => c.id === id);
const patient = id => DB.patients.find(p => p.id === id);
const STATUS = { requested: { fa: 'در انتظار تأیید', en: 'Awaiting approval' }, confirmed: { fa: 'تأیید شده', en: 'Confirmed' }, done: { fa: 'انجام شده', en: 'Completed' }, cancelled: { fa: 'لغو شده', en: 'Cancelled' } };
const chip = s => `<span class="chip ${s}">${T(STATUS[s])}</span>`;
const byTime = (a, b) => a.date === b.date ? a.at - b.at : a.date < b.date ? -1 : 1;
const isPast = a => a.date < today() || (a.date === today() && a.at + a.min <= nowMin());

/* ---------- icons ---------- */
const I = {
  cal: '<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>', home: '<path d="M4 11l8-7 8 7v9H4zM10 20v-6h4v6"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.7-4.5 3-6 6.500-6s5.800 1.500 6.500 6M16 5a3.500 3.500 0 010 6.500M18 14.500c2 .8 3 2.500 3.500 5.500"/>',
  doc: '<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 13h6M9 17h6"/>', msg: '<path d="M4 5h16v11H10l-5 4v-4H4z"/>', star: '<path d="M12 4l2.500 5.200 5.500.8-4 4 1 5.600-5-2.700-5 2.700 1-5.600-4-4 5.500-.8z"/>',
  tooth: '<path d="M7 4c-3 0-4 3-3 6 1 2 1 4 1.500 7 .4 2.500 2 4 2.800 1 .5-2 1-5 3.700-5s3.200 3 3.700 5c.8 3 2.400 1.500 2.800-1 .5-3 .5-5 1.500-7 1-3 0-6-3-6-2 0-3 1.200-5 1.200S9 4 7 4z"/>',
  pin: '<path d="M12 21c5-6 7-8.500 7-12A7 7 0 005 9c0 3.500 2 6 7 12z"/><circle cx="12" cy="9" r="2.500"/>', phone: '<path d="M6 3l3 1 1 4-2 2c1 3 3 5 6 6l2-2 4 1 1 3c-1 3-4 3-7 2C8 18 5 14 4 9c-.5-3 0-5 2-6z"/>',
  next: '<path d="M9 5l7 7-7 7"/>', prev: '<path d="M15 5l-7 7 7 7"/>', play: '<path d="M8 5l11 7-11 7z"/>', plus: '<path d="M12 5v14M5 12h14"/>', out: '<path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', up: '<path d="M12 19V6M6 11l6-6 6 6"/>', alert: '<path d="M12 4l9 16H3zM12 10v5M12 17.500v.5"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>' };
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const portrait = () => `<span class="ava" style="background-image:url('${PHOTO}')"></span>`;
const langSeg = () => `<div class="seg" role="group" aria-label="${L('زبان', 'Language')}"><button onclick="setLang('fa')" lang="fa" aria-pressed="${lang === 'fa'}">فارسی</button><button onclick="setLang('en')" lang="en" aria-pressed="${lang === 'en'}">English</button></div>`;
const stars = n => n ? `<span class="stars" role="img" aria-label="${L(num(n) + ' از ۵', n + ' out of 5')}">${'★'.repeat(n)}<i>${'★'.repeat(5 - n)}</i></span>` : '';
/* Calendar file for a visit (Tehran is UTC+3:30, no daylight saving) */
function icsLink(a) {
  const z = m => new Date(Date.parse(a.date + 'T00:00:00Z') + (m - 210) * 6e4).toISOString().replace(/[-:]|\.\d+/g, ''), c = clinic(a.clinic);
  const e = v => String(v).replace(/[\\;,]/g, x => '\\' + x);
  return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Mahsa Sadeghi//Visits//EN', 'BEGIN:VEVENT', 'UID:' + a.id + a.date + '@mahsa', 'DTSTAMP:' + z(0), 'DTSTART:' + z(a.at), 'DTEND:' + z(a.at + a.min), 'SUMMARY:' + e(T(svc(a.svc).name) + L('، دکتر مهسا صادقی', ', Dr. Mahsa Sadeghi')), 'LOCATION:' + e(T(c.name) + L('، ', ', ') + T(c.addr)), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + e(T(svc(a.svc).name)), 'TRIGGER:-P1D', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n'));
}
const icsBtn = (a, k = 'btn ghost sm') => `<a class="${k}" download="visit.ics" href="${icsLink(a)}">${ic('cal')}${L('افزودن به تقویم', 'Add to calendar')}</a>`;
const langBtn = () => `<button class="lang" onclick="setLang('${L('en', 'fa')}')" lang="${L('en', 'fa')}">${L('English', 'فارسی')}</button>`;
const demoBar = () => `<div class="demobar"><p>${L('نسخه نمایشی: اطلاعات بیماران ساختگی است و فقط در همین مرورگر می‌ماند. اطلاعات واقعی وارد نکنید.', 'Demo: patients are fictional and data stays in this browser. Do not enter real details.')}</p><button onclick="resetDemo()">${L('شروع دوباره', 'Reset demo')}</button></div>`;

/* ---------- drawings ---------- */
const OUT = 'M70 130C60 70 100 40 130 55C150 65 170 65 190 55C220 40 260 70 250 130C246 165 240 190 236 220C230 290 222 360 202 398C190 415 181 400 180 380C178 320 175 270 160 250C145 270 142 320 140 380C139 400 130 415 118 398C98 360 90 290 84 220C80 190 74 165 70 130Z';
const PULP = 'M116 148C114 126 140 140 160 140C180 140 206 126 204 148C208 180 208 200 206 222C204 285 200 335 194 388L189 388C190 325 190 262 181 226C174 212 146 212 139 226C130 262 130 325 131 388L126 388C120 335 116 285 114 222C112 200 112 180 116 148Z';
let uid = 0;
function toothSVG(step, extra = '') {
  const u = 'c' + uid++;
  return `<svg class="tooth" data-step="${step}" viewBox="0 0 320 440" aria-hidden="true"><defs><clipPath id="${u}"><path d="${PULP}"/></clipPath></defs>
  <rect class="bone" x="-700" y="236" width="1720" height="260"/><rect class="gum" x="-700" y="212" width="701" height="36"/><rect class="gum" x="319" y="212" width="701" height="36"/>
  <path class="bone" d="M0 236C40 222 60 222 84 232C100 340 104 400 118 408C132 412 138 400 141 380C143 320 146 275 160 256C174 275 177 320 179 380C182 400 190 412 202 406C222 380 230 300 236 232C262 222 282 222 320 236V440H0Z"/>
  <path class="gum" d="M0 212C36 196 62 200 84 224L86 246C60 232 40 232 0 248ZM320 212C284 196 258 200 236 224L234 246C260 232 280 232 320 248Z"/>
  <g class="lesion"><circle cx="124" cy="404" r="24"/><circle cx="196" cy="404" r="24"/></g>
  <path class="outer" d="${OUT}"/><path class="hole" d="M132 57C150 65 170 65 188 57L180 146H140Z"/>
  <path class="pulp" d="${PULP}"/><g clip-path="url(#${u})"><rect class="fill" x="100" y="120" width="120" height="280"/></g>
  <path class="decay" d="M196 56C226 50 236 76 226 100C214 112 196 100 192 84Z"/>
  <g class="file"><path d="M128 20V376"/><rect x="121" y="4" width="14" height="38" rx="4"/></g>
  <path class="crown" d="M64 138C52 62 98 32 130 47C150 57 170 57 190 47C222 32 268 62 256 138C254 158 250 172 247 184C200 172 120 172 73 184C70 172 66 158 64 138Z"/>${extra}</svg>`;
}
function xray(step, label) {
  const f = step >= 2, u = ++uid;
  const tooth = (x, i) => `<g transform="translate(${x + 24} 0) scale(.8 .74)"><path d="${OUT}" fill="url(#d${u})" stroke="#8d989f" stroke-width="5"/><path d="M70 130C60 70 100 40 130 55C150 65 170 65 190 55C220 40 260 70 250 130C240 150 226 128 204 126C180 122 140 122 116 126C94 128 80 150 70 130Z" fill="#dfe4e6" opacity=".85"/><path d="${PULP}" fill="${i === 1 && f ? '#f6f9fa' : '#4c565d'}" opacity="${i === 1 && f ? 1 : .8}"/>${i === 1 && step === 3 ? '<path d="M66 138C54 66 98 36 130 50C150 59 170 59 190 50C222 36 266 66 254 138C250 160 240 172 226 172C200 166 120 166 94 172C80 172 70 160 66 138Z" fill="#f4f7f8"/>' : ''}${i === 1 && step === 0 ? '<path d="M196 52C226 48 242 76 231 108C216 128 198 112 190 90Z" fill="#20272c"/>' : ''}</g>`;
  return `<svg class="xray" viewBox="0 0 420 330" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(label || '')}"><defs><filter id="b${u}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter><filter id="s${u}"><feGaussianBlur stdDeviation="1.700"/></filter><filter id="n${u}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".09 .06" numOctaves="4" seed="4"/><feColorMatrix values="0 0 0 0 .78 0 0 0 0 .82 0 0 0 0 .85 1.600 0 0 0 -.62"/></filter><filter id="g${u}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 .9 0 0 0 -.38"/></filter><linearGradient id="d${u}" y1="0" y2="1" x2="0"><stop stop-color="#b9c1c6"/><stop offset=".5" stop-color="#8f9aa1"/><stop offset="1" stop-color="#6d7880"/></linearGradient><linearGradient id="k${u}" y1="0" y2="1" x2="0"><stop stop-color="#1a2126"/><stop offset=".14" stop-color="#434d54"/><stop offset="1" stop-color="#363f46"/></linearGradient><radialGradient id="v${u}" r=".75"><stop offset=".55" stop-color="#05080a" stop-opacity="0"/><stop offset="1" stop-color="#05080a" stop-opacity=".75"/></radialGradient></defs>
  <rect width="420" height="330" fill="#0b0f12"/><rect y="128" width="420" height="202" fill="url(#k${u})"/><rect y="140" width="420" height="190" filter="url(#n${u})" opacity=".5"/>
  ${step < 3 ? `<g filter="url(#b${u})" fill="#080c0f" opacity="${step ? .55 : .92}"><circle cx="176" cy="294" r="${step ? 17 : 24}"/><circle cx="236" cy="292" r="${step ? 15 : 21}"/></g>` : ''}
  <g filter="url(#s${u})">${[-150, 50, 250].map(tooth).join('')}</g><rect width="420" height="330" filter="url(#g${u})" opacity=".22"/><rect width="420" height="330" fill="url(#v${u})"/></svg>`;
}
const TEETH = [[18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28], [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38]];
const TS = { active: { fa: 'در حال درمان', en: 'In treatment' }, done: { fa: 'درمان شده', en: 'Treated' }, watch: { fa: 'زیر نظر', en: 'Watching' } };
function toothChart(p, edit) {
  const W = n => n % 10 > 5 ? 34 : n % 10 > 3 ? 27 : 24;
  return `<div class="chartwrap"><div class="chart" dir="ltr">${TEETH.map((r, i) => `<div class="arch ${i ? 'low' : ''}">${r.map(n => {
    const s = p.teeth[n], lab = `${L('دندان', 'Tooth')} ${num(n)}${s ? ', ' + T(TS[s]) : ''}`;
    const g = `<svg viewBox="0 0 24 34" style="width:${W(n)}px"><path d="${n % 10 > 5 ? 'M5 3C1 5 2 12 4 16C5 22 5 32 8 32C10 32 10 23 12 23C14 23 14 32 16 32C19 32 19 22 20 16C22 12 23 5 19 3C16 2 14 4 12 4C10 4 8 2 5 3Z' : 'M7 3C3 5 4 12 6 16C8 22 9 32 12 32C15 32 16 22 18 16C20 12 21 5 17 3C14 2 10 2 7 3Z'}"/></svg>`;
    return edit ? `<button class="tt ${s || ''}" data-t="${n}" aria-label="${lab}" title="${lab}">${g}<i>${num(n)}</i></button>` : `<span class="tt ${s || ''}" title="${lab}">${g}<i>${num(n)}</i></span>`;
  }).join('')}</div>`).join('')}</div></div><ul class="legend">${Object.entries(TS).map(([k, v]) => `<li class="${k}">${T(v)}</li>`).join('')}</ul>`;
}
function planSteps(pl) {
  return `<ol class="canal">${pl.steps.map((s, i) => `<li class="${i < pl.step ? 'ok' : i === pl.step ? 'now' : ''}"><b>${T(s)}</b><span>${i < pl.step ? L('انجام شد', 'Done') : i === pl.step ? L('مرحله بعدی شما', 'Up next') : L('در ادامه', 'Later')}</span></li>`).join('')}</ol>`;
}

/* ---------- dialog + toast ---------- */
function dialog(html) {
  let d = document.getElementById('dlg');
  if (!d) { d = document.createElement('dialog'); d.id = 'dlg'; document.body.append(d); d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); }); }
  d.innerHTML = `<div class="dlg"><button class="dx" data-close aria-label="${L('بستن', 'Close')}">${ic('x')}</button>${html}</div>`;
  if (!d.open) d.showModal();
  return d;
}
const closeDialog = () => document.getElementById('dlg')?.close();
function toast(m) {
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
  t.textContent = m; t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), 3200);
}
