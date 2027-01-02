/* অ্যাপের বাড়তি অংশ: নিচের মেনু, আমার পড়া, ছবি বড় করে দেখা, ব্যাক বোতাম। */
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';

const S = window.BP, app = document.getElementById('app'), KEY = 'bp-my-v1';
const bn = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hash = () => location.hash.slice(1) || 'home';
const load = () => { try { return { saved: [], last: '', results: [], ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return { saved: [], last: '', results: [] }; } };
const store = m => { try { localStorage.setItem(KEY, JSON.stringify(m)); } catch { /* জায়গা না থাকলে শুধু সংরক্ষণ হবে না */ } };

const ICON = {
  home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', vocab: '<path d="M4 5h7a2 2 0 012 2v13a2 2 0 00-2-2H4zM20 5h-5a2 2 0 00-2 2v13a2 2 0 012-2h5z"/>',
  reg: '<path d="M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5"/>', book: '<path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 016 0v2"/>', my: '<path d="M6 3h12v18l-6-4-6 4z"/>'
};
const bar = document.createElement('nav');
bar.className = 'tabs'; bar.setAttribute('aria-label', 'অ্যাপের মেনু');
bar.innerHTML = [['home', 'হোম'], ['vocab', 'শব্দ'], ['reg', 'কোর্স'], ['book', 'বই'], ['my', 'আমার পড়া']].map(([k, n]) =>
  `<a href="#${k}" data-k="${k}"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg><span>${n}</span></a>`).join('');
document.body.append(bar);

const head = (t, p) => `<section class="band chhead"><div class="wrap"><div class="crumb"><a href="#home">হোম</a> / ${t}</div><h1>${t}</h1>${p ? `<p>${p}</p>` : ''}</div></section>`;
function my() {
  const m = load(), card = id => { const c = S.chapters[id]; return c ? `<a class="card" href="#ch-${id}"><p class="note">${esc(S.classes.find(k => k.id === c.cls).name)} · অধ্যায় ${bn(c.no)}</p><h3>${esc(c.title)}</h3></a>` : ''; };
  app.innerHTML = head('আমার পড়া', 'এই তথ্য শুধু আপনার ফোনেই থাকে।') + `<section class="band"><div class="wrap">
    ${m.last ? `<h2>যেখানে ছিলেন</h2><div class="grid">${card(m.last)}</div>` : ''}
    <div class="sec"><h2>সংরক্ষিত অধ্যায়</h2>${m.saved.length ? `<div class="grid">${m.saved.map(card).join('')}</div>` : '<div class="empty"><b>এখনো কোনো অধ্যায় সংরক্ষণ করেননি।</b><br>অধ্যায়ের পাতায় "সংরক্ষণ করুন" চাপলে এখানে আসবে।</div>'}</div>
    <div class="sec"><h2>পরীক্ষার ফল</h2>${m.results.length ? `<ul class="myres">${m.results.map(r => `<li><a href="#${esc(r.h)}"><span>${esc(r.t)}<small>${esc(r.d)}</small></span><b>${esc(r.s)}</b></a></li>`).join('')}</ul><p><button class="btn ghost" id="myclr" type="button">ফল মুছে ফেলুন</button></p>` : '<div class="empty"><b>এখনো কোনো পরীক্ষা দেননি।</b><br>MCQ পরীক্ষা শেষ করলে ফল এখানে জমা থাকবে।</div>'}</div></div></section>`;
  document.getElementById('myclr')?.addEventListener('click', () => { store({ ...load(), results: [] }); my(); });
}
function saveButton(id) {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'btn ghost savech';
  const draw = () => { const on = load().saved.includes(id); b.textContent = on ? '★ সংরক্ষিত' : '☆ সংরক্ষণ করুন'; b.setAttribute('aria-pressed', on); };
  b.addEventListener('click', () => { const m = load(); m.saved = m.saved.includes(id) ? m.saved.filter(x => x !== id) : [id, ...m.saved]; store(m); draw(); });
  draw(); app.querySelector('.chhead h1').after(b);
}
function page() {
  const h = hash(), id = h.startsWith('ch-') ? h.slice(3) : '';
  document.querySelector('.zoom')?.remove();
  if (h === 'my') my();
  else if (h === 'privacy') app.innerHTML = head('গোপনীয়তা নীতি') + `<section class="band"><div class="wrap">${PRIVACY_HTML}</div></section>`;
  else if (S.chapters[id]) { store({ ...load(), last: id }); saveButton(id); }
  const tab = h === 'atlas' || h.startsWith('prev-') ? 'book' : h.startsWith('reg') ? 'reg' : ['vocab', 'book', 'my'].includes(h) ? h : 'home';
  bar.querySelectorAll('a').forEach(a => a.dataset.k === tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  window.scrollTo(0, 0);
}
/* app.js-এর hashchange আগে বসানো, তাই আগে সেটি পাতা আঁকে, পরে এটি */
window.addEventListener('hashchange', page);
page();

/* পরীক্ষা শেষ হলে ফল জমা */
new MutationObserver(list => list.forEach(r => r.addedNodes.forEach(n => {
  if (n.nodeType !== 1 || !n.classList.contains('summary')) return;
  const m = load(), h = hash();
  m.results = [{ h, t: app.querySelector('h1')?.textContent || '', s: n.querySelector('.big').textContent.trim(), d: new Date().toLocaleDateString('bn-BD') }, ...m.results].slice(0, 50);
  store(m);
}))).observe(app, { childList: true, subtree: true });

/* নমুনা পাতার ছবি অ্যাপের ভেতরেই বড় করে দেখানো */
const closeZoom = () => { const z = document.querySelector('.zoom'); z?.remove(); return !!z; };
app.addEventListener('click', e => {
  const a = e.target.closest('.gal a'); if (!a) return;
  e.preventDefault();
  const z = document.createElement('div');
  z.className = 'zoom'; z.setAttribute('role', 'dialog'); z.setAttribute('aria-label', 'বড় ছবি');
  z.innerHTML = `<button type="button" class="btn">বন্ধ করুন</button><div><img src="${esc(a.getAttribute('href'))}" alt="${esc(a.querySelector('img').alt)}"></div>`;
  z.querySelector('button').addEventListener('click', closeZoom);
  z.querySelector('img').addEventListener('click', ev => ev.target.classList.toggle('big'));
  document.body.append(z); z.querySelector('button').focus();
});

if (Capacitor.getPlatform() === 'android') App.addListener('backButton', ({ canGoBack }) => {
  if (closeZoom()) return;
  if (hash() === 'home') App.exitApp(); else if (canGoBack) history.back(); else location.hash = 'home';
});
