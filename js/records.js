/* Pieces used by both the patient and the doctor panels */
function docGrid(p) {
  return p.docs.length ? `<div class="docs">${p.docs.map((d, i) => `<button data-doc="${i}"><span class="th">${d.kind === 'xray' ? xray(d.step, T(d.name)) : d.kind === 'img' ? `<img src="${d.src}" alt="">` : ic('doc')}</span><span class="nm">${esc(T(d.name))}<small>${fmtY(d.date)}</small></span></button>`).join('')}</div>` : `<section class="box"><p class="empty">${L('هنوز مدرکی اضافه نشده است.', 'No documents yet.')}</p></section>`;
}
function openDoc(p, i) {
  const d = p.docs[i];
  dialog(`<h3>${esc(T(d.name))}</h3><p style="color:var(--mute);margin-bottom:1em">${fmtY(d.date)}${d.kind === 'xray' ? L('، تصویر نمونه', ', illustrated sample') : ''}</p>${d.kind === 'xray' ? xray(d.step, T(d.name)) : d.kind === 'img' ? `<img src="${d.src}" alt="${esc(T(d.name))}" style="width:100%;border-radius:12px">` : `<p>${esc(T(d.body))}</p>`}`);
}
function addImage(p, file) {
  if (!file || !/^image\/(png|jpeg|webp)$/.test(file.type)) return;
  const url = URL.createObjectURL(file), im = new Image();
  im.onerror = () => toast(L('این تصویر باز نشد', 'That image could not be opened'));
  im.onload = () => {
    const k = Math.min(1, 900 / Math.max(im.width, im.height)), c = document.createElement('canvas');
    c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
    p.docs.push({ kind: 'img', src: c.toDataURL('image/jpeg', .75), name: file.name, date: today() });
    if (save()) toast(L('تصویر اضافه شد', 'Image added')); else { p.docs.pop(); toast(L('فضای نسخه نمایشی پر است', 'Demo storage is full')); }
    render();
  };
  im.src = url;
}
function chatHTML(pid, who) {
  const m = DB.messages.filter(x => x.pid === pid);
  return `<div class="chat">${m.map(x => `<div class="bub ${x.from === who ? 'me' : ''}">${esc(T(x.text))}<small>${fmt(iso(new Date(x.at)), { day: 'numeric', month: 'long' })}</small></div>`).join('') || `<p class="empty">${L('هنوز پیامی نیست. اولین پیام را بنویسید.', 'No messages yet. Write the first one.')}</p>`}</div><form class="send" id="cf"><input name="text" required aria-label="${L('پیام', 'Message')}" placeholder="${L('پیامتان را بنویسید', 'Write a message')}" autocomplete="off"><button class="btn">${L('ارسال', 'Send')}</button></form>`;
}
function sendMsg(pid, from, text) { if (!text.trim()) return; DB.messages.push({ pid, from, at: Date.now(), text: text.trim() }); save(); render(); }
