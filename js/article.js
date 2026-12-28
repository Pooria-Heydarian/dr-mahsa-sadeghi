window.render = () => {
  const a = ARTICLES.find(x => x.id === qs.get('id')) || ARTICLES[0];
  document.title = `${T(a.title)} | ${L('دکتر مهسا صادقی', 'Dr. Mahsa Sadeghi')}`;
  document.getElementById('app').innerHTML = `${header(false)}<main class="wrap read"><span class="tag">${T(a.tag)}</span><h1>${T(a.title)}</h1><p class="lead">${T(a.lead)}</p>${pic(ART[a.id], 1200, 640).replace('loading="lazy" ', '')}<ol>${a.body.map(b => `<li><h2>${T(b[0])}</h2><p>${T(b[1])}</p></li>`).join('')}</ol><p class="note">${L('این متن آموزشی است و جای معاینه را نمی‌گیرد. برای تب، سختی در نفس کشیدن یا بلعیدن، یا ورم سریع صورت با ۱۱۵ تماس بگیرید.', 'This is general information and does not replace an exam. For fever, trouble breathing or swallowing, or fast facial swelling, call 115.')}</p><div class="cta"><a class="btn" href="book.html?svc=${a.id === 'knocked-out' ? 'trauma' : 'consult'}">${L('رزرو نوبت', 'Book a visit')}</a><a class="btn ghost" href="index.html#learn">${L('مقاله‌های دیگر', 'More articles')}</a></div></main>${footer(false)}`;
  after();
};
render();
