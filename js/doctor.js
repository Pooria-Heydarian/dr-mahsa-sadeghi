let view = location.hash.slice(1) || 'today', week = weekStart(today()), hide = new Set(), pid = null, chatP = null, q = '';
const requests = () => DB.appts.filter(a => a.status === 'requested' && !isPast(a)).sort(byTime);
const live = a => a.status !== 'cancelled';
const waiting = () => [...new Set(DB.messages.map(m => m.pid))].filter(p => DB.messages.filter(m => m.pid === p).at(-1).from === 'p');
const cl = (id, short) => `<span class="dot" style="--c:${clinic(id).color}"></span>${T(short ? clinic(id).short : clinic(id).name)}`;
const row = a => { const p = patient(a.pid); return `<div class="li slot" style="--c:${clinic(a.clinic).color}"><b>${span(a.at, a.at + a.min)}</b><div class="gr"><b>${esc(T(p.name))}</b><small>${T(svc(a.svc).name)}${L('، ', ', ')}${T(clinic(a.clinic).short)}</small>${p.alerts ? `<small style="color:#A02F1D;font-weight:600">${esc(T(p.alerts))}</small>` : ''}</div>${chip(a.status)}<button class="btn ghost sm" data-a="${a.id}">${L('جزئیات', 'Details')}</button></div>`; };
const V = {
  today() {
    const t = today(), d = DB.appts.filter(a => a.date === t && live(a)).sort(byTime), next = d.find(a => a.status === 'confirmed' && !isPast(a)), rq = requests(), np = next && patient(next.pid);
    const later = DB.appts.filter(a => a.date > t && a.status === 'confirmed').sort(byTime)[0];
    return `<div class="hd"><div><h1>${L('امروز', 'Today')}</h1><p>${fmt(t)}${d.length ? L(`، ${num(d.length)} نوبت در ${num(new Set(d.map(a => a.clinic)).size)} کلینیک`, `, ${d.length} visit${d.length > 1 ? 's' : ''} in ${(n => n + (n > 1 ? ' clinics' : ' clinic'))(new Set(d.map(a => a.clinic)).size)}`) : ''}</p></div><a class="btn coral" href="book.html?by=doctor" data-newv>${ic('plus')}${L('نوبت جدید', 'New visit')}</a></div><div class="g2"><div class="stack"><section class="box next"><h2>${L('بیمار بعدی', 'Next patient')}</h2>${next ? `<p class="big" style="color:#fff">${esc(T(np.name))}${L('، ساعت ', ', ')}${hm(next.at)}</p><p>${T(svc(next.svc).name)}${L('، ', ', ')}${T(clinic(next.clinic).name)}</p>${np.alerts ? `<div class="alert" style="margin-top:12px">${ic('alert')}${esc(T(np.alerts))}</div>` : ''}<div class="row"><button class="btn coral sm" data-p="${np.id}">${L('باز کردن پرونده', 'Open file')}</button></div>` : `<p>${L('امروز بیمار دیگری ندارید.', 'No more patients today.')}${later ? ' ' + L('نوبت بعدی: ', 'Next visit: ') + fmt(later.date) + L('، ', ', ') + hm(later.at) : ''}</p>`}</section><section class="box"><h2>${L('برنامه امروز', 'Today’s schedule')}</h2>${d.map(row).join('') || `<p class="empty">${L('برای امروز نوبتی نیست.', 'Nothing scheduled today.')}</p>`}</section></div>
    <div class="stack"><section class="box"><h2>${L('درخواست‌های نوبت', 'Visit requests')} (${num(rq.length)})</h2>${rq.slice(0, 6).map(a => `<div class="li req"><div class="gr"><b>${esc(T(patient(a.pid).name))}</b><small>${T(svc(a.svc).name)}</small><small>${fmt(a.date)}${L('، ', ', ')}${hm(a.at)}</small><small>${cl(a.clinic, 1)}</small></div><button class="btn sm" data-set="${a.id}:confirmed">${L('تأیید', 'Approve')}</button><button class="btn ghost sm" data-a="${a.id}">${L('بررسی', 'Review')}</button></div>`).join('') || `<p class="empty">${L('درخواست تازه‌ای نیست.', 'No new requests.')}</p>`}</section><section class="box"><h2>${L('پیام‌های بی‌پاسخ', 'Unanswered messages')}</h2>${waiting().map(p => `<div class="li"><div class="gr"><b>${esc(T(patient(p).name))}</b><small>${esc(T(DB.messages.filter(m => m.pid === p).at(-1).text))}</small></div><button class="btn ghost sm" data-chat="${p}">${L('پاسخ', 'Reply')}</button></div>`).join('') || `<p class="empty">${L('همه پیام‌ها پاسخ داده شده‌اند.', 'All messages answered.')}</p>`}</section></div></div>`;
  },
  calendar() {
    const days = [...Array(7)].map((_, i) => addDays(week, i)), H0 = 8, H1 = 21, U = 54, y = m => (m / 60 - H0) * U, vis = c => !hide.has(c);
    const on = d => DB.appts.filter(a => a.date === d && live(a) && vis(a.clinic)).sort(byTime);
    return `<div class="hd"><div><h1>${L('تقویم همه کلینیک‌ها', 'All-clinic calendar')}</h1><p>${fmt(days[0], { day: 'numeric', month: 'long' })} ${L('تا', 'to')} ${fmtY(days[6])}</p></div><a class="btn coral" href="book.html?by=doctor" data-newv>${ic('plus')}${L('نوبت جدید', 'New visit')}</a></div><div class="weekbar"><button class="btn ghost sm" data-w="-7">${L('هفته قبل', 'Previous')}</button><button class="btn ghost sm" data-w="0">${L('این هفته', 'This week')}</button><button class="btn ghost sm" data-w="7">${L('هفته بعد', 'Next')}</button><div class="filt">${DB.clinics.map(c => `<button data-f="${c.id}" aria-pressed="${vis(c.id)}">${cl(c.id, 1)}</button>`).join('')}</div></div>
    <div class="weekx"><div class="week" style="--h:${(H1 - H0) * U}px;--u:${U}px"><div class="h"></div>${days.map(d => `<div class="h ${d === today() ? 'tod' : ''}">${fmt(d, { weekday: 'long' })}<small>${DB.off.includes(d) ? L('تعطیل', 'Day off') : fmt(d, { day: 'numeric', month: 'short' })}</small></div>`).join('')}<div class="hrs">${[...Array(H1 - H0 - 1)].map((_, i) => `<span style="top:${(i + 1) * U}px">${hm((H0 + i + 1) * 60)}</span>`).join('')}</div>${days.map(d => `<div class="col">${DB.off.includes(d) ? '' : DB.clinics.filter(c => vis(c.id) && c.hours[dow(d)]).map(c => `<div class="open" style="--c:${c.color};top:${y(c.hours[dow(d)][0])}px;height:${y(c.hours[dow(d)][1]) - y(c.hours[dow(d)][0])}px"></div>`).join('')}${on(d).map(a => `<button class="ev ${a.status}" data-a="${a.id}" style="--c:${clinic(a.clinic).color};top:${y(a.at) + 1}px;height:${a.min / 60 * U - 3}px">${esc(T(patient(a.pid).name))}${a.min > 40 ? `<small>${hm(a.at)} ${T(svc(a.svc).name)}</small>` : ''}</button>`).join('')}</div>`).join('')}</div></div>
    <div class="agenda">${days.filter(d => on(d).length).map(d => `<h3>${fmt(d)}</h3><section class="box">${on(d).map(row).join('')}</section>`).join('') || `<p class="empty">${L('این هفته نوبتی نیست.', 'No visits this week.')}</p>`}</div>
    <p style="color:var(--mute);margin-top:12px;font-size:.93rem">${L(`خط‌چین یعنی در انتظار تأیید. بین دو کلینیک مختلف ${num(TRAVEL)} دقیقه برای رفت‌وآمد خالی می‌ماند.`, `Dashed means awaiting approval. ${TRAVEL} minutes are kept free for travel between different clinics.`)}</p>`;
  },
  patients() {
    if (pid && patient(pid)) return file(patient(pid));
    return `<div class="hd"><h1>${L('بیماران', 'Patients')}</h1><input class="srch" id="q" type="search" value="${esc(q)}" placeholder="${L('نام یا شماره موبایل', 'Name or mobile number')}" aria-label="${L('جستجوی بیمار', 'Search patients')}"></div><section class="box" id="plist">${plist()}</section>`;
  },
  clinics() {
    const opt = v => { let o = ''; for (let m = 480; m <= 1260; m += 30) o += `<option value="${m}" ${m === v ? 'selected' : ''}>${hm(m)}</option>`; return o; };
    const free = [...Array(45)].map((_, i) => addDays(today(), i)).filter(d => !DB.off.includes(d) && DB.clinics.some(c => c.hours[dow(d)]));
    return `<div class="hd"><div><h1>${L('کلینیک‌ها و ساعت کاری', 'Clinics and hours')}</h1><p>${L('هر تغییر فوراً در صفحه رزرو و سایت دیده می‌شود.', 'Changes show at once on the booking page and website.')}</p></div></div><div class="stack">${DB.clinics.map(c => `<section class="box"><h2>${cl(c.id)} ${c.sample ? `<span class="sample">${L('نمونه', 'Sample')}</span>` : ''}</h2><div class="hours">${WEEK.map(d => { const h = c.hours[d]; return `<div class="hr"><label><input type="checkbox" data-h="${c.id}:${d}:on" ${h ? 'checked' : ''}>${dayName(d)}</label>${h ? `<select data-h="${c.id}:${d}:0" aria-label="${L('شروع', 'Start')}">${opt(h[0])}</select><span>${L('تا', 'to')}</span><select data-h="${c.id}:${d}:1" aria-label="${L('پایان', 'End')}">${opt(h[1])}</select>` : `<span class="cl0">${L('حضور ندارم', 'Not here')}</span>`}</div>`; }).join('')}</div></section>`).join('')}<section class="box"><h2>${L('روزهای تعطیل', 'Days off')}</h2>${DB.off.map(d => `<div class="li"><b class="gr">${fmt(d)}</b><button class="btn ghost sm" data-on="${d}">${L('حذف تعطیلی', 'Remove')}</button></div>`).join('')}<label class="f" style="max-width:340px">${L('افزودن روز تعطیل', 'Add a day off')}<select id="off"><option value="">${L('یک روز انتخاب کنید', 'Choose a day')}</option>${free.map(d => `<option value="${d}">${fmt(d)}</option>`).join('')}</select></label></section></div>`;
  },
  messages() {
    const ids = [...new Set(DB.messages.map(m => m.pid))]; if (chatP && !ids.includes(chatP)) ids.unshift(chatP); if (!chatP) chatP = waiting()[0] || ids[0];
    return `<div class="hd"><h1>${L('پیام‌ها', 'Messages')}</h1></div><div class="g2"><section class="box"><h2>${esc(T(patient(chatP).name))}</h2>${chatHTML(chatP, 'd')}</section><section class="box"><h2>${L('گفت‌وگوها', 'Conversations')}</h2>${ids.map(p => `<button class="li pl" data-chat="${p}" ${p === chatP ? 'aria-current="true"' : ''}><span class="gr"><b>${esc(T(patient(p).name))}</b></span>${waiting().includes(p) ? `<span class="chip requested">${L('منتظر پاسخ', 'Needs reply')}</span>` : ''}</button>`).join('')}</section></div>`;
  },
  referrals() {
    return `<div class="hd"><div><h1>${L('بیماران ارجاعی', 'Referrals')}</h1><p>${L('دندانپزشکان از فرم سایت بیمار معرفی می‌کنند.', 'Dentists send these from the form on your website.')}</p></div></div><section class="box">${DB.referrals.map(r => `<div class="li"><div class="gr"><b>${esc(T(r.patient))}</b> ${r.sample ? `<span class="sample">${L('نمونه', 'Sample')}</span>` : ''}<small>${L('از طرف', 'From')} ${esc(T(r.dentist))}${L('، ', ', ')}<bdi dir="ltr">${num(esc(r.phone))}</bdi></small><p>${L('دندان', 'Tooth')} ${num(esc(r.tooth))}${L('، ', ', ')}${esc(T(r.reason))}</p></div><span class="chip ${r.isNew ? 'requested' : 'done'}">${r.isNew ? L('تازه', 'New') : L('پرونده باز شد', 'File opened')}</span>${r.isNew ? `<button class="btn sm" data-ref="${r.id}">${L('باز کردن پرونده بیمار', 'Create patient file')}</button>` : ''}</div>`).join('') || `<p class="empty">${L('ارجاعی نیست.', 'No referrals.')}</p>`}</section>`;
  },
  feedback() {
    return `<div class="hd"><div><h1>${L('نظر بیماران', 'Patient feedback')}</h1><p>${L('فقط نظرهایی که تأیید کنید در سایت دیده می‌شوند.', 'Only feedback you approve appears on the website.')}</p></div></div><section class="box">${DB.feedback.map(f => `<div class="li"><div class="gr"><b>${esc(T(f.name))}</b> ${f.sample ? `<span class="sample">${L('نمونه', 'Sample')}</span>` : ''}<small>${T(svc(f.svc).name)} ${stars(f.rate)}</small><p>${esc(T(f.text))}</p></div><span class="chip ${f.ok ? 'confirmed' : 'requested'}">${f.ok ? L('در سایت', 'On website') : L('منتشر نشده', 'Not published')}</span><button class="btn ghost sm" data-fb="${f.id}">${f.ok ? L('برداشتن از سایت', 'Take down') : L('انتشار', 'Publish')}</button></div>`).join('')}</section>`;
  },
};
function plist() {
  const s = latin(q).trim().toLowerCase(), r = DB.patients.filter(p => !s || (typeof p.name === 'string' ? p.name : p.name.fa + ' ' + p.name.en).toLowerCase().includes(s) || p.phone.includes(s));
  return r.map(p => { const n = DB.appts.filter(a => a.pid === p.id && a.status === 'confirmed' && !isPast(a)).sort(byTime)[0]; return `<button class="li pl" data-p="${p.id}"><span class="ini">${esc(T(p.name)[0])}</span><span class="gr"><b>${esc(T(p.name))}</b><small>${p.plan ? esc(T(p.plan.title)) : L('بدون برنامه درمان', 'No treatment plan')}</small></span>${p.alerts ? `<span class="chip cancelled">${esc(T(p.alerts))}</span>` : ''}<small>${n ? L('نوبت بعدی: ', 'Next: ') + fmt(n.date, { day: 'numeric', month: 'long' }) : ''}</small></button>`; }).join('') || `<p class="empty">${L('بیماری با این مشخصات پیدا نشد.', 'No matching patients.')}</p>`;
}
function file(p) {
  const v = DB.appts.filter(a => a.pid === p.id && live(a)).sort(byTime).reverse(), act = Object.keys(p.teeth);
  return `<div class="hd"><div><button class="btn ghost sm" data-allp>${L('همه بیماران', 'All patients')}</button><h1 style="margin-top:.4em">${esc(T(p.name))}</h1><p><bdi dir="ltr">${num(esc(p.phone))}</bdi></p></div><div class="row" style="margin:0"><button class="btn ghost" data-chat="${p.id}">${ic('msg')}${L('پیام', 'Message')}</button><a class="btn coral" href="book.html?by=doctor&pid=${p.id}">${ic('plus')}${L('نوبت بعدی', 'Next visit')}</a></div></div><div class="stack">${p.alerts ? `<div class="alert">${ic('alert')}${esc(T(p.alerts))}</div>` : ''}
  <section class="box"><h2>${L('نقشه دندان‌ها', 'Tooth map')}</h2><p style="color:var(--mute);margin-bottom:8px">${L('روی دندان بزنید تا وضعیتش عوض شود. چپ تصویر، سمت راست بیمار است.', 'Tap a tooth to change its status. Left of the image is the patient’s right.')}</p>${toothChart(p, 1)}</section>
  <div class="g2"><div class="stack"><section class="box"><h2>${L('کانال‌ها', 'Canals')}${p.plan ? `، ${L('دندان', 'tooth')} ${num(p.plan.tooth)}`.replace('،', L('،', ',')) : ''}</h2>${p.canals.length ? `<div style="overflow-x:auto"><table><thead><tr><th>${L('کانال', 'Canal')}</th><th>${L('طول (میلی‌متر)', 'Length (mm)')}</th><th>${L('شماره فایل', 'File size')}</th><th>${L('تمیز شد', 'Cleaned')}</th></tr></thead><tbody>${p.canals.map((c, i) => `<tr><td><b>${esc(c.n)}</b></td><td><input dir="ltr" inputmode="decimal" data-c="${i}:len" value="${esc(c.len)}" aria-label="${esc(c.n)} ${L('طول', 'length')}"></td><td><input dir="ltr" inputmode="numeric" data-c="${i}:file" value="${esc(c.file)}" aria-label="${esc(c.n)} ${L('فایل', 'file')}"></td><td><input type="checkbox" data-c="${i}:s" ${c.s ? 'checked' : ''} aria-label="${esc(c.n)} ${L('تمیز شد', 'cleaned')}"></td></tr>`).join('')}</tbody></table></div>` : `<p class="empty">${L('هنوز کانالی ثبت نشده است.', 'No canals recorded yet.')}</p>`}<form class="row" id="canf"><input name="n" required maxlength="6" dir="ltr" placeholder="MB2" aria-label="${L('نام کانال', 'Canal name')}" style="width:110px"><button class="btn ghost sm">${L('افزودن کانال', 'Add canal')}</button></form></section>
  <section class="box"><h2>${L('ثبت شرح درمان', 'Record treatment')}</h2><form class="form" id="hf"><label class="f">${L('شماره دندان', 'Tooth number')}<input name="tooth" required inputmode="numeric" dir="ltr" value="${p.plan?.tooth || act[0] || ''}"></label><label class="f">${L('چه کاری انجام شد؟ (بیمار می‌بیند)', 'What was done? (patient sees this)')}<textarea name="text" required></textarea></label><button class="btn">${L('ثبت در پرونده', 'Add to file')}</button></form>${p.history.map(h => `<div class="li" style="border-top:1px solid var(--line);margin-top:14px;padding-top:14px"><div class="gr"><b>${L('دندان', 'Tooth')} ${num(h.tooth)}</b><small>${fmtY(h.date)}</small><p>${esc(T(h.text))}</p></div></div>`).join('')}</section></div>
  <div class="stack"><section class="box"><h2>${p.plan ? esc(T(p.plan.title)) : L('برنامه درمان', 'Treatment plan')}</h2>${p.plan ? planSteps(p.plan) + `<div class="row"><button class="btn sm" data-step="1" ${p.plan.step >= p.plan.steps.length ? 'disabled' : ''}>${L('مرحله انجام شد', 'Mark step done')}</button><button class="btn ghost sm" data-step="-1" ${p.plan.step ? '' : 'disabled'}>${L('یک مرحله عقب', 'Undo step')}</button></div>` : `<form class="form" id="planf"><label class="f">${L('شماره دندان', 'Tooth number')}<input name="tooth" required inputmode="numeric" dir="ltr" value="${act[0] || ''}"></label><button class="btn sm">${L('ساخت برنامه درمان ریشه', 'Create root canal plan')}</button></form>`}</section><section class="box"><h2>${L('یادداشت خصوصی', 'Private note')}</h2><textarea id="pnote" aria-label="${L('یادداشت خصوصی', 'Private note')}" placeholder="${L('بیمار این را نمی‌بیند', 'The patient does not see this')}">${esc(p.notes)}</textarea></section><section class="box"><h2>${L('نوبت‌ها', 'Visits')}</h2>${v.slice(0, 6).map(a => `<div class="li"><div class="gr"><b>${fmt(a.date)}</b><small>${T(svc(a.svc).name)}${L('، ', ', ')}${T(clinic(a.clinic).short)}</small></div>${chip(a.status)}</div>`).join('') || `<p class="empty">${L('نوبتی ندارد.', 'No visits.')}</p>`}</section></div></div>
  <div class="hd" style="margin:10px 0 0"><h2>${L('مدارک', 'Documents')}</h2><label class="btn ghost" tabindex="0">${ic('up')}${L('افزودن عکس', 'Add an image')}<input type="file" id="up" accept="image/png,image/jpeg,image/webp" hidden></label></div>${docGrid(p)}</div>`;
}
function openAppt(id) {
  const a = DB.appts.find(x => x.id === id), p = patient(a.pid);
  dialog(`<h3>${esc(T(p.name))}</h3><p>${T(svc(a.svc).name)}</p><p>${fmt(a.date)}${L('، ', ', ')}${span(a.at, a.at + a.min)}</p><p>${cl(a.clinic)}</p><p style="margin:.5em 0">${chip(a.status)}</p>${p.alerts ? `<div class="alert">${ic('alert')}${esc(T(p.alerts))}</div>` : ''}${a.note ? `<p style="margin-top:.8em">${L('توضیح بیمار: ', 'Patient’s note: ')}${esc(a.note)}</p>` : ''}<div class="row">${a.status === 'requested' ? `<button class="btn" data-set="${id}:confirmed">${L('تأیید نوبت', 'Approve visit')}</button>` : ''}${a.status === 'confirmed' ? `<button class="btn" data-set="${id}:done">${L('انجام شد', 'Mark completed')}</button>` : ''}<button class="btn ghost" data-p="${p.id}">${L('باز کردن پرونده', 'Open file')}</button>${a.status === 'done' ? '' : `<a class="btn ghost" href="book.html?by=doctor&move=${id}">${L('تغییر زمان', 'Change time')}</a><button class="btn danger" data-set="${id}:cancelled">${L('لغو نوبت', 'Cancel visit')}</button>`}</div>`);
}
const NAV = () => [['today', 'home', L('امروز', 'Today'), requests().length], ['calendar', 'cal', L('تقویم', 'Calendar')], ['patients', 'users', L('بیماران', 'Patients')], ['clinics', 'pin', L('کلینیک‌ها و ساعت‌ها', 'Clinics and hours')], ['messages', 'msg', L('پیام‌ها', 'Messages'), waiting().length], ['referrals', 'doc', L('ارجاع‌ها', 'Referrals'), DB.referrals.filter(r => r.isNew).length], ['feedback', 'star', L('نظر بیماران', 'Feedback'), DB.feedback.filter(f => !f.ok).length]];
window.render = () => {
  document.title = L('پنل دکتر مهسا صادقی', 'Dr. Mahsa Sadeghi’s panel');
  if (!V[view]) view = 'today';
  document.getElementById('app').innerHTML = `${demoBar()}<div class="shell"><aside class="side"><div class="idc">${portrait()}<span><b>${L('دکتر مهسا صادقی', 'Dr. Mahsa Sadeghi')}</b><small>${L('متخصص درمان ریشه', 'Endodontist')}</small></span></div><nav class="tabs">${NAV().map(([k, i, t, n]) => `<button class="nv" data-v="${k}" ${k === view ? 'aria-current="page"' : ''}>${ic(i)}${t}${n ? `<i>${num(n)}</i>` : ''}</button>`).join('')}</nav><div class="foot">${langBtn()}<a class="nv" href="index.html">${L('دیدن سایت', 'View website')}</a></div></aside><main class="main">${V[view]()}</main></div>`;
  const c = document.querySelector('.chat'); if (c) c.scrollTop = 1e6;
  const tab = document.querySelector('.tabs [aria-current]'); if (tab && innerWidth <= 860) { const n = tab.parentNode, a = tab.getBoundingClientRect(), b = n.getBoundingClientRect(); n.scrollLeft += (a.left + a.right - b.left - b.right) / 2; }
};
const goTo = v => { view = v; history.replaceState(0, '', '#' + v); closeDialog(); render(); scrollTo(0, 0); };
document.addEventListener('click', e => {
  const nv = e.target.closest('[data-newv]');
  if (nv) { e.preventDefault(); return dialog(`<h3>${L('نوبت برای کدام بیمار؟', 'Who is the visit for?')}</h3>${DB.patients.map(p => `<a class="li" style="text-decoration:none" href="book.html?by=doctor&pid=${p.id}"><b class="gr">${esc(T(p.name))}</b></a>`).join('')}<div class="row"><a class="btn ghost" href="book.html?by=doctor">${L('بیمار جدید', 'New patient')}</a></div>`); }
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset, p = patient(pid);
  if (d.v) { pid = null; goTo(d.v); }
  else if (d.a) openAppt(d.a);
  else if (d.set) { const [id, s] = d.set.split(':'); DB.appts.find(a => a.id === id).status = s; save(); closeDialog(); render(); toast({ confirmed: L('نوبت تأیید شد', 'Visit approved'), done: L('نوبت انجام شد', 'Visit completed'), cancelled: L('نوبت لغو شد', 'Visit cancelled') }[s]); }
  else if (d.p) { pid = d.p; goTo('patients'); }
  else if ('allp' in d) { pid = null; render(); }
  else if (d.chat) { chatP = d.chat; goTo('messages'); }
  else if (d.w) { week = d.w === '0' ? weekStart(today()) : addDays(week, +d.w); render(); }
  else if (d.f) { hide.has(d.f) ? hide.delete(d.f) : hide.add(d.f); render(); }
  else if (d.fb) { const f = DB.feedback.find(x => x.id === d.fb); f.ok = !f.ok; save(); render(); }
  else if (d.ref) {
    const r = DB.referrals.find(x => x.id === d.ref), id = 'p' + Date.now(); r.isNew = false;
    DB.patients.push({ id, name: r.patient, phone: r.pphone, alerts: null, notes: `${L('ارجاع از', 'Referred by')} ${T(r.dentist)}: ${T(r.reason)}`, teeth: { [r.tooth]: 'watch' }, plan: null, canals: [], history: [], docs: [] });
    save(); pid = id; goTo('patients'); toast(L('پرونده ساخته شد', 'Patient file created'));
  }
  else if (d.on) { DB.off = DB.off.filter(x => x !== d.on); save(); render(); }
  else if (d.t) { const o = [undefined, 'watch', 'active', 'done'], n = o[(o.indexOf(p.teeth[d.t]) + 1) % 4]; n ? p.teeth[d.t] = n : delete p.teeth[d.t]; save(); const x = document.querySelector('.chartwrap').scrollLeft; render(); document.querySelector('.chartwrap').scrollLeft = x; document.querySelector(`[data-t="${d.t}"]`).focus({ preventScroll: true }); }
  else if (d.step) { p.plan.step += +d.step; save(); render(); }
  else if (d.doc) openDoc(p, +d.doc);
});
document.addEventListener('input', e => {
  if (e.target.id === 'q') { q = e.target.value; document.getElementById('plist').innerHTML = plist(); }
  if (e.target.id === 'pnote') { patient(pid).notes = e.target.value; save(); }
});
document.addEventListener('change', e => {
  const t = e.target, d = t.dataset;
  if (t.id === 'up') addImage(patient(pid), t.files[0]);
  if (t.id === 'off' && t.value) {
    const n = DB.appts.filter(a => a.date === t.value && ['requested', 'confirmed'].includes(a.status)).length;
    DB.off.push(t.value); DB.off.sort(); save(); render();
    toast(n ? L(`تعطیل شد. ${num(n)} نوبت این روز هنوز باید جابه‌جا شود.`, `Day off added. ${n} visits that day still need moving.`) : L('روز تعطیل اضافه شد', 'Day off added'));
  }
  if (d.c) { const [i, k] = d.c.split(':'); patient(pid).canals[i][k] = k === 's' ? +t.checked : latin(t.value); save(); }
  if (d.h) {
    const [c, w, k] = d.h.split(':'), h = clinic(c).hours;
    if (k === 'on') t.checked ? h[w] = [600, 960] : delete h[w]; else { h[w][k] = +t.value; if (h[w][1] <= h[w][0]) { h[w] = k === '0' ? [h[w][0], Math.min(1260, h[w][0] + 60)] : [Math.max(480, h[w][1] - 60), h[w][1]]; if (h[w][0] === h[w][1]) h[w] = h[w][0] === 1260 ? [1200, 1260] : [480, 540]; } }
    save(); render(); toast(L('ساعت کاری به‌روز شد', 'Hours updated'));
  }
});
document.addEventListener('submit', e => {
  e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)), p = patient(pid), id = e.target.id;
  const tooth = +latin(f.tooth || ''), okT = TEETH.flat().includes(tooth);
  if (id === 'cf') return sendMsg(chatP, 'd', f.text);
  if ((id === 'hf' || id === 'planf') && !okT) return toast(L('شماره دندان درست نیست. مثلاً ۳۶.', 'That tooth number is not valid. Try 36.'));
  if (id === 'hf') { const last = DB.appts.filter(a => a.pid === pid && a.date <= today() && live(a)).sort(byTime).at(-1); p.history.unshift({ date: today(), tooth, clinic: last?.clinic || 'ariel', text: f.text.trim() }); toast(L('در پرونده ثبت شد', 'Added to file')); }
  if (id === 'planf') { p.plan = { tooth, title: { fa: `درمان ریشه دندان ${String(tooth).replace(/\d/g, x => '۰۱۲۳۴۵۶۷۸۹'[x])}`, en: `Root canal, tooth ${tooth}` }, step: 0, steps: [{ fa: 'معاینه و عکس', en: 'Exam and X-ray' }, { fa: 'تمیز کردن کانال‌ها', en: 'Cleaning the canals' }, { fa: 'پر کردن کانال‌ها', en: 'Filling the canals' }, { fa: 'روکش دندان', en: 'Crown' }, { fa: 'کنترل شش‌ماهه', en: 'Six-month check' }] }; p.teeth[tooth] = 'active'; }
  if (id === 'canf') p.canals.push({ n: f.n.trim(), len: '', file: '', s: 0 });
  save(); render();
});
render();
