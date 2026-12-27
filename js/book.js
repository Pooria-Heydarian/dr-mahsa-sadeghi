const B = { step: 0, svc: null, clinic: null, date: null, at: null, note: '', done: null, err: '' };
const move = DB.appts.find(a => a.id === qs.get('move')) || null;   // rescheduling
const byDoctor = qs.get('by') === 'doctor';
const forP = patient(qs.get('pid')) || (move && patient(move.pid)) || (!byDoctor && patient(DB.session)) || null;
if (SERVICES.some(s => s.id === qs.get('svc'))) { B.svc = qs.get('svc'); B.step = 1; }
if (clinic(qs.get('clinic'))) B.clinic = qs.get('clinic');
if (move) { B.svc = move.svc; B.clinic = move.clinic; B.step = 2; }
if (B.svc && B.clinic) B.step = 2;
if (B.svc && B.clinic && !move && /^\d{4}-\d\d-\d\d$/.test(qs.get('d') || '') && slots(DB, B.svc, B.clinic, qs.get('d')).includes(+qs.get('at'))) { B.date = qs.get('d'); B.at = +qs.get('at'); B.step = 3; }
const back = byDoctor ? 'doctor.html' : 'patient.html';
const openDays = () => { const o = []; for (let i = 0; i < 45 && o.length < 14; i++) { const d = addDays(today(), i); if (slots(DB, B.svc, B.clinic, d, move?.id).length) o.push(d); } return o; };
const summary = () => `<div class="sum"><b>${T(svc(B.svc).name)}</b><span>${T(clinic(B.clinic).name)}</span>${B.date && B.at != null ? `<span>${fmt(B.date)}، ${span(B.at, B.at + svc(B.svc).min)}</span>`.replace('،', L('،', ',')) : ''}</div>`;
function body() {
  if (B.done) return `<div class="okb">${ic('check')}</div><h1>${byDoctor ? L('نوبت ثبت شد', 'Visit booked') : L('درخواست شما ثبت شد', 'Your request is in')}</h1><p style="margin:.6em 0 1.3em">${byDoctor ? L('این نوبت در تقویم اضافه شد.', 'It has been added to the calendar.') : L('این زمان برای شما نگه داشته شده است. وقتی دکتر تأیید کند، وضعیت آن در پرونده‌تان عوض می‌شود.', 'This time is being held for you. Its status changes in your account once the doctor approves it.')}</p>${summary()}<div class="row"><a class="btn" href="${back}">${byDoctor ? L('بازگشت به پنل', 'Back to the panel') : L('دیدن پرونده من', 'Open my account')}</a>${byDoctor ? '' : icsBtn(DB.appts.find(a => a.id === B.done), 'btn ghost')}${byDoctor ? '' : `<a class="btn ghost" href="index.html">${L('صفحه اصلی', 'Home page')}</a>`}</div>`;
  if (B.step === 0) return `<h1>${L('برای چه کاری می‌آیید؟', 'What do you need?')}</h1><p style="margin:.4em 0 1.3em;color:var(--mute)">${L('اگر مطمئن نیستید، معاینه را انتخاب کنید.', 'Not sure? Choose the pain check.')}</p><div class="pick">${SERVICES.map(s => `<button data-svc="${s.id}" aria-pressed="${B.svc === s.id}"><b>${T(s.name)}</b><span>${T(s.desc)}</span><span>${L(`حدود ${num(s.min)} دقیقه`, `About ${s.min} minutes`)}</span></button>`).join('')}</div>`;
  if (B.step === 1) return `<h1>${L('کدام کلینیک؟', 'Which clinic?')}</h1><div class="pick" style="margin-top:1.3em">${DB.clinics.map(c => { const f = firstSlots(DB, B.svc, c.id, 1)[0]; return `<button data-cl="${c.id}" aria-pressed="${B.clinic === c.id}" ${f ? '' : 'disabled'}>${c.sample ? `<span class="sample">${L('نمونه', 'Sample')}</span>` : ''}<b>${T(c.name)}</b><span>${T(c.addr)}</span><span style="color:var(--ink);font-weight:600">${f ? L('اولین وقت: ', 'First opening: ') + fmt(f.date) + L('، ', ', ') + hm(f.at) : L('فعلاً وقت خالی ندارد', 'No openings right now')}</span></button>`; }).join('')}</div>`;
  if (B.step === 2) {
    const ds = openDays(); if (!ds.includes(B.date)) { B.date = ds[0] || null; B.at = null; }
    return `<h1>${move ? L('زمان جدید را انتخاب کنید', 'Choose a new time') : L('چه زمانی؟', 'When suits you?')}</h1><p style="margin:.4em 0 1em;color:var(--mute)">${T(svc(B.svc).name)}${L('، ', ', ')}${T(clinic(B.clinic).name)}</p>${ds.length ? `<div class="days">${ds.map(d => `<button data-d="${d}" aria-pressed="${d === B.date}"><small>${fmt(d, { weekday: 'long' })}</small><b>${fmt(d, { day: 'numeric' })}</b><small>${fmt(d, { month: 'long' })}</small></button>`).join('')}</div><div class="times">${slots(DB, B.svc, B.clinic, B.date, move?.id).map(m => `<button data-at="${m}" aria-pressed="${B.at === m}">${hm(m)}</button>`).join('')}</div><div class="row"><button class="btn" data-go="3" ${B.at == null ? 'disabled' : ''}>${L('ادامه', 'Continue')}</button></div>` : `<p>${L('این کلینیک فعلاً وقت خالی ندارد. کلینیک دیگری را امتحان کنید.', 'No openings here right now. Try another clinic.')}</p>`}`;
  }
  return `<h1>${move ? L('تغییر نوبت را تأیید کنید', 'Confirm the change') : L('مشخصات شما', 'Your details')}</h1><div style="height:1em"></div>${summary()}<form class="form" id="bf" novalidate>${forP ? `<p>${L('نوبت برای', 'Booking for')} <b>${esc(T(forP.name))}</b></p>` : `<label class="f">${L('نام و نام خانوادگی', 'Full name')}<input name="name" autocomplete="name" value="${esc(B.name || '')}"></label><label class="f">${L('شماره موبایل', 'Mobile number')}<input name="phone" type="tel" inputmode="tel" dir="ltr" autocomplete="tel" placeholder="0912 000 0000" value="${esc(B.phone || '')}"></label><label class="f">${L('حساسیت دارویی یا بیماری خاص (اختیاری)', 'Allergies or health conditions (optional)')}<input name="alerts" value="${esc(B.alerts || '')}"></label>`}${move ? '' : `<label class="f">${L('مشکلتان را کوتاه بنویسید (اختیاری)', 'Briefly, what is the problem? (optional)')}<textarea name="note">${esc(B.note)}</textarea></label>`}<p class="err" role="alert">${B.err}</p><button class="btn coral">${move ? L('ثبت زمان جدید', 'Save new time') : byDoctor ? L('ثبت نوبت', 'Book visit') : L('ارسال درخواست نوبت', 'Request this visit')}</button></form>`;
}
window.render = () => {
  document.title = L('رزرو نوبت | دکتر مهسا صادقی', 'Book a visit | Dr. Mahsa Sadeghi');
  const names = [L('خدمت', 'Service'), L('کلینیک', 'Clinic'), L('زمان', 'Time'), L('مشخصات', 'Details')];
  const x = document.querySelector('.days')?.scrollLeft;
  document.getElementById('app').innerHTML = `${demoBar()}<div class="bk"><div class="bktop"><a class="idc" href="${byDoctor ? back : 'index.html'}">${portrait()}<span><b>${L('دکتر مهسا صادقی', 'Dr. Mahsa Sadeghi')}</b><small>${L('متخصص درمان ریشه', 'Endodontist')}</small></span></a>${langBtn()}</div>${B.done ? '' : `<div class="prog">${names.map((n, i) => `<button class="${i <= B.step ? 'on' : ''}" data-go="${i}" ${i > B.step || (move && i < 1) ? 'disabled' : ''}>${n}</button>`).join('')}</div>`}<main>${body()}</main></div>`;
  if (x) document.querySelector('.days')?.scrollTo(x, 0);
};
const go = s => { B.step = s; B.err = ''; render(); scrollTo(0, 0); };
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.svc) { B.svc = d.svc; B.at = null; go(B.clinic ? 2 : 1); }
  else if (d.cl) { B.clinic = d.cl; B.at = null; go(2); }
  else if (d.d) { B.date = d.d; B.at = null; render(); }
  else if (d.at) { B.at = +d.at; render(); }
  else if (d.go) go(+d.go);
});
document.addEventListener('submit', e => {
  e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); Object.assign(B, f);
  const fail = m => { B.err = m; render(); };
  if (!slots(DB, B.svc, B.clinic, B.date, move?.id).includes(B.at)) { B.step = 2; B.at = null; render(); return toast(L('این زمان همین الان پر شد. زمان دیگری انتخاب کنید.', 'That time was just taken. Please choose another.')); }
  let p = forP;
  if (!p) {
    const ph = latin(f.phone).replace(/[^\d+]/g, '');
    if (f.name.trim().length < 3) return fail(L('نام و نام خانوادگی را وارد کنید.', 'Enter your full name.'));
    if (!/^(\+98|0098|0)?9\d{9}$/.test(ph)) return fail(L('شماره موبایل را کامل وارد کنید، مثل ۰۹۱۲۰۰۰۰۰۰۰.', 'Enter a full mobile number, like 09120000000.'));
    p = { id: 'p' + Date.now(), name: f.name.trim(), phone: ph, alerts: f.alerts.trim() || null, notes: '', teeth: {}, plan: null, canals: [], history: [], docs: [] };
    DB.patients.push(p);
  }
  const status = byDoctor ? 'confirmed' : 'requested';
  if (move) Object.assign(DB.appts.find(a => a.id === move.id), { clinic: B.clinic, date: B.date, at: B.at, status });
  else DB.appts.push({ id: 'a' + DB.next++, pid: p.id, svc: B.svc, clinic: B.clinic, date: B.date, at: B.at, min: svc(B.svc).min, status, note: (f.note || '').trim() });
  if (!byDoctor) DB.session = p.id;
  B.done = move ? move.id : DB.appts.at(-1).id; save(); render(); scrollTo(0, 0);
});
render();
