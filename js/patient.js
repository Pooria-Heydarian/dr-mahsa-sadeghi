let view = location.hash.slice(1) || 'home';
const me = () => patient(DB.session);
const mine = () => DB.appts.filter(a => a.pid === DB.session).sort(byTime);
const apptRow = (a, act) => `<div class="li"><div class="gr"><b>${T(svc(a.svc).name)}</b><small><span class="dot" style="--c:${clinic(a.clinic).color}"></span>${T(clinic(a.clinic).name)}</small><small>${fmt(a.date)}${L('، ', ', ')}${span(a.at, a.at + a.min)}</small></div>${chip(a.status)}${act ? `${icsBtn(a)}<a class="btn ghost sm" href="book.html?move=${a.id}">${L('تغییر زمان', 'Change time')}</a><button class="btn danger sm" data-cancel="${a.id}">${L('لغو', 'Cancel')}</button>` : ''}</div>`;
const V = {
  home() {
    const p = me(), up = mine().filter(a => !isPast(a) && ['requested', 'confirmed'].includes(a.status)), n = up[0], c = n && clinic(n.clinic);
    return `<div class="hd"><h1>${L('سلام', 'Hello')} ${esc(T(p.name))}</h1><a class="btn coral" href="book.html">${ic('plus')}${L('نوبت جدید', 'New visit')}</a></div><div class="g2"><div class="stack"><section class="box next"><h2>${L('نوبت بعدی شما', 'Your next visit')}</h2>${n ? `<p class="big" style="color:#fff">${fmt(n.date)}${L('، ساعت ', ', ')}${hm(n.at)}</p><p>${T(svc(n.svc).name)}${L('، ', ', ')}${T(c.name)}</p><p>${T(c.addr)}</p><div class="row">${chip(n.status)}<a class="btn ghost sm" href="book.html?move=${n.id}">${L('تغییر زمان', 'Change time')}</a></div>` : `<p>${L('نوبتی ندارید. هر وقت لازم بود، یکی بگیرید.', 'Nothing booked. Choose a time whenever you need one.')}</p>`}</section>
    <section class="box"><h2>${L('مراقبت تا جلسه بعد', 'Care until your next visit')}</h2>${p.docs.filter(d => d.kind === 'text').slice(-1).map(d => `<p>${esc(T(d.body))}</p>`).join('') || `<p class="empty">${L('توصیه‌های دکتر بعد از هر جلسه اینجا می‌آید.', 'The doctor’s advice appears here after each visit.')}</p>`}<div class="row"><button class="btn ghost sm" data-v="chat">${ic('msg')}${L('پرسیدن از دکتر', 'Ask the doctor')}</button></div></section></div>
    <section class="box"><h2>${p.plan ? esc(T(p.plan.title)) : L('برنامه درمان', 'Treatment plan')}</h2>${p.plan ? planSteps(p.plan) : `<p class="empty">${L('بعد از معاینه، دکتر برنامه درمان را اینجا می‌گذارد.', 'After your exam, the doctor will add your plan here.')}</p>`}</section></div>`;
  },
  visits() {
    const all = mine(), up = all.filter(a => !isPast(a) && ['requested', 'confirmed'].includes(a.status)), old = all.filter(a => !up.includes(a)).reverse();
    return `<div class="hd"><h1>${L('نوبت‌ها', 'Visits')}</h1><a class="btn coral" href="book.html">${ic('plus')}${L('نوبت جدید', 'New visit')}</a></div><div class="stack"><section class="box"><h2>${L('پیش رو', 'Upcoming')}</h2>${up.map(a => apptRow(a, 1)).join('') || `<p class="empty">${L('نوبتی در پیش نیست.', 'No upcoming visits.')}</p>`}</section>${old.length ? `<section class="box"><h2>${L('گذشته و لغو شده', 'Past and cancelled')}</h2>${old.map(a => apptRow(a)).join('')}</section>` : ''}</div>`;
  },
  care() {
    const p = me();
    return `<div class="hd"><h1>${L('درمان من', 'My treatment')}</h1></div><div class="stack"><section class="box"><h2>${L('نقشه دندان‌ها', 'Tooth map')}</h2>${toothChart(p)}</section><div class="g2"><section class="box"><h2>${L('درمان‌های قبلی', 'Previous treatment')}</h2>${p.history.map(h => `<div class="li"><div class="gr"><b>${L('دندان', 'Tooth')} ${num(h.tooth)}</b><small>${fmtY(h.date)}${L('، ', ', ')}${T(clinic(h.clinic).name)}</small><p>${esc(T(h.text))}</p></div></div>`).join('') || `<p class="empty">${L('هنوز درمانی ثبت نشده است.', 'No treatment recorded yet.')}</p>`}</section><section class="box"><h2>${p.plan ? esc(T(p.plan.title)) : L('برنامه درمان', 'Treatment plan')}</h2>${p.plan ? planSteps(p.plan) : `<p class="empty">${L('هنوز برنامه‌ای ثبت نشده است.', 'No plan yet.')}</p>`}</section></div></div>`;
  },
  docs() {
    return `<div class="hd"><h1>${L('مدارک', 'Documents')}</h1><label class="btn" tabindex="0">${ic('up')}${L('افزودن عکس', 'Add an image')}<input type="file" accept="image/png,image/jpeg,image/webp" hidden id="up"></label></div>${docGrid(me())}`;
  },
  chat() {
    return `<div class="hd"><div><h1>${L('پیام به دکتر', 'Message the doctor')}</h1><p>${L('برای موارد فوری پیام نگذارید؛ با کلینیک تماس بگیرید.', 'For anything urgent, call the clinic instead.')}</p></div></div><section class="box">${chatHTML(DB.session, 'p')}</section>`;
  },
  feedback() {
    return `<div class="hd"><h1>${L('نظر شما', 'Your feedback')}</h1></div><section class="box"><form class="form" id="ff"><label class="f">${L('برای کدام خدمت؟', 'Which service?')}<select name="svc">${SERVICES.map(s => `<option value="${s.id}">${T(s.name)}</option>`).join('')}</select></label><fieldset class="rate"><legend>${L('امتیاز شما', 'Your rating')}</legend>${[5, 4, 3, 2, 1].map(n => `<label><input type="radio" name="rate" value="${n}" required>${num(n)} ★</label>`).join('')}</fieldset><label class="f">${L('تجربه‌تان چطور بود؟', 'How was your experience?')}<textarea name="text" required minlength="5"></textarea></label><label class="f">${L('نامی که نمایش داده شود', 'Name to show')}<input name="name" required value="${esc(T(me().name).split(' ')[0])}"></label><label style="display:flex;gap:10px"><input type="checkbox" name="agree" required style="width:22px;height:22px;flex:none"><span>${L('موافقم این نظر بعد از تأیید دکتر در سایت منتشر شود.', 'I agree to this being published on the website once the doctor approves it.')}</span></label><button class="btn">${L('ارسال نظر', 'Send feedback')}</button></form></section>`;
  },
};
const NAV = () => [['home', 'home', L('خلاصه', 'Overview')], ['visits', 'cal', L('نوبت‌ها', 'Visits')], ['care', 'tooth', L('درمان من', 'My treatment')], ['docs', 'doc', L('مدارک', 'Documents')], ['chat', 'msg', L('پیام‌ها', 'Messages')], ['feedback', 'star', L('نظر شما', 'Feedback')]];
window.render = () => {
  document.title = L('پرونده من | دکتر مهسا صادقی', 'My account | Dr. Mahsa Sadeghi');
  const app = document.getElementById('app'), p = me();
  if (!p) {
    app.innerHTML = `${demoBar()}<div class="bk"><div class="bktop"><a class="idc" href="index.html">${portrait()}<span><b>${L('دکتر مهسا صادقی', 'Dr. Mahsa Sadeghi')}</b><small>${L('متخصص درمان ریشه', 'Endodontist')}</small></span></a>${langBtn()}</div><h1>${L('ورود به پرونده', 'Open your account')}</h1><p style="margin:.6em 0 1.4em;max-width:56ch">${L('در نسخه نهایی با شماره موبایل و کد پیامکی وارد می‌شوید. فعلاً یکی از بیماران ساختگی را انتخاب کنید.', 'In the finished site you will sign in with your mobile number and a texted code. For now, choose a fictional patient.')}</p><div class="pick">${DB.patients.map(x => `<button data-in="${x.id}"><b>${esc(T(x.name))}</b><span>${x.plan ? esc(T(x.plan.title)) : L('بدون برنامه درمان', 'No treatment plan yet')}</span></button>`).join('')}</div><div class="row"><a class="btn ghost" href="book.html">${L('بیمار جدیدم، نوبت می‌خواهم', 'I am new and want a visit')}</a></div></div>`;
    return;
  }
  if (!V[view]) view = 'home';
  app.innerHTML = `${demoBar()}<div class="shell"><aside class="side"><div class="idc"><span class="ini">${esc(T(p.name)[0])}</span><span><b>${esc(T(p.name))}</b><small><bdi dir="ltr">${num(esc(p.phone))}</bdi></small></span></div><nav class="tabs">${NAV().map(([k, i, t]) => `<button class="nv" data-v="${k}" ${k === view ? 'aria-current="page"' : ''}>${ic(i)}${t}</button>`).join('')}</nav><div class="foot">${langBtn()}<a class="nv" href="index.html">${L('سایت دکتر', 'Doctor’s website')}</a><button class="nv" data-out>${ic('out')}${L('خروج', 'Sign out')}</button></div></aside><main class="main">${V[view]()}</main></div>`;
  const c = document.querySelector('.chat'); if (c) c.scrollTop = 1e6;
  const tab = document.querySelector('.tabs [aria-current]'); if (tab && innerWidth <= 860) { const n = tab.parentNode, a = tab.getBoundingClientRect(), b = n.getBoundingClientRect(); n.scrollLeft += (a.left + a.right - b.left - b.right) / 2; }
};
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.in) { DB.session = d.in; save(); view = 'home'; render(); }
  if (d.v) { view = d.v; history.replaceState(0, '', '#' + view); render(); scrollTo(0, 0); }
  if ('out' in d) { DB.session = null; save(); render(); }
  if (d.doc) openDoc(me(), +d.doc);
  if (d.cancel) dialog(`<h3>${L('این نوبت لغو شود؟', 'Cancel this visit?')}</h3><p>${L('این زمان برای بیمار دیگری آزاد می‌شود.', 'The time will open up for someone else.')}</p><div class="row"><button class="btn danger" data-cancelyes="${d.cancel}">${L('بله، لغو شود', 'Yes, cancel it')}</button><button class="btn ghost" data-close>${L('نگه داشتن نوبت', 'Keep my visit')}</button></div>`);
  if (d.cancelyes) { DB.appts.find(a => a.id === d.cancelyes).status = 'cancelled'; save(); closeDialog(); render(); toast(L('نوبت لغو شد', 'Visit cancelled')); }
});
document.addEventListener('submit', e => {
  e.preventDefault(); const f = Object.fromEntries(new FormData(e.target));
  if (e.target.id === 'cf') sendMsg(DB.session, 'p', f.text);
  if (e.target.id === 'ff') { DB.feedback.push({ id: 'f' + Date.now(), ok: false, name: f.name.trim(), svc: f.svc, rate: +f.rate, text: f.text.trim() }); save(); e.target.reset(); toast(L('نظرتان برای دکتر ارسال شد', 'Feedback sent to the doctor')); }
});
document.addEventListener('change', e => { if (e.target.id === 'up') addImage(me(), e.target.files[0]); });
render();
