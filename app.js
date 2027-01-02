{
const app = document.getElementById('app');
const S = window.BP;
/* অধ্যায়ের তালিকা থেকে সব অধ্যায় তৈরি */
S.classes.forEach(cls => (S.chapterNames[cls.id] || []).forEach((title, i) => {
  const id = cls.id + '-' + String(i + 1).padStart(2, '0');
  S.chapters[id] = Object.assign({ notes: [], hard: [], tricks: [], drawing: [], cq: [], mcq: [], board: [], admission: [], vocab: [] }, S.chapters[id] || {}, { cls: cls.id, no: i + 1, title });
  cls.chapters.push(id);
}));
['medical', 'university'].forEach(k => (S.admission[k] || []).forEach(set => { set.questions = set.questions.map(S.toQ); }));
const ytId = v => { const m = String(v || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{6,})/); return m ? m[1] : String(v || '').trim(); };
const BN = '০১২৩৪৫৬৭৮৯';
const bn = n => String(n).replace(/\d/g, d => BN[d]);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KEYS = ['ক', 'খ', 'গ', 'ঘ', 'ঙ'];
const clsOf = id => S.classes.find(c => c.id === id);
const chList = cls => cls.chapters.map(id => ({ id, ...S.chapters[id] })).filter(c => c.title);

const CELL = `<svg class="cellfig" viewBox="0 0 720 446" role="img" aria-label="উদ্ভিদকোষের চিত্র: কোষপ্রাচীর, কোষঝিল্লি, নিউক্লিয়াস, ক্লোরোপ্লাস্ট, মাইটোকন্ড্রিয়া ও কোষগহ্বর চিহ্নিত">
<g transform="translate(60 0)">
<ellipse cx="320" cy="380" rx="200" ry="12" fill="#000" opacity=".28"/>
<rect x="110" y="40" width="420" height="320" rx="46" fill="#bfe6cc" stroke="#8fd1a8" stroke-width="10"/>
<rect x="124" y="54" width="392" height="292" rx="36" fill="#eaf7ef" stroke="#5bb784" stroke-width="2.5"/>
<ellipse cx="270" cy="210" rx="95" ry="78" fill="#cfe9f5" stroke="#8cc7e2" stroke-width="2"/>
<ellipse cx="252" cy="185" rx="50" ry="26" fill="#fff" opacity=".45"/>
<circle cx="425" cy="125" r="42" fill="#d94f33"/><circle cx="414" cy="114" r="15" fill="#f07a5f" opacity=".7"/><circle cx="432" cy="132" r="13" fill="#8f2a17"/>
<g fill="#2f9a5a" stroke="#1d6b43" stroke-width="1.5"><ellipse cx="180" cy="110" rx="24" ry="13"/><ellipse cx="160" cy="295" rx="24" ry="13"/><ellipse cx="330" cy="305" rx="24" ry="13"/><ellipse cx="465" cy="230" rx="24" ry="13" transform="rotate(-25 465 230)"/></g>
<path d="M168 104v12M176 102v16M184 102v16M192 104v12M148 289v12M156 287v16M164 287v16M172 289v12M318 299v12M326 297v16M334 297v16M342 299v12" stroke="#bfe6cc" stroke-width="1.6"/>
<ellipse cx="395" cy="220" rx="26" ry="13" fill="#f2a541" stroke="#b86e10" stroke-width="1.5"/>
<path d="M375 220q5-9 10 0t10 0t10 0" fill="none" stroke="#b86e10" stroke-width="1.6"/></g>
<g stroke="#9fd3b3" stroke-width="1.6" fill="none"><path d="M150 62L180 74"/><path d="M134 194H184"/><path d="M152 296H196"/><path d="M598 100L527 118"/><path d="M292 414L314 288"/><path d="M455 414V234"/></g>
<g fill="#e6f2ea" font-size="21" font-family="Hind Siliguri, Noto Sans Bengali, sans-serif" font-weight="600">
<text x="4" y="68">কোষপ্রাচীর</text><text x="4" y="201">কোষঝিল্লি</text><text x="4" y="303">ক্লোরোপ্লাস্ট</text>
<text x="716" y="100" text-anchor="end">নিউক্লিয়াস</text><text x="288" y="438" text-anchor="middle">কোষগহ্বর</text><text x="455" y="438" text-anchor="middle">মাইটোকন্ড্রিয়া</text></g></svg>`;

/* ---------- quiz engine ---------- */
function quiz(el, qs, o = {}) {
  const st = { ans: qs.map(() => null), done: false, neg: !!o.negative, left: (o.minutes || 0) * 60, tick: null };
  const instant = o.instant !== false;
  const mark = 0.25;
  el.innerHTML = `<div class="qbar"><span class="score"></span>
    ${o.allowNeg ? `<label><input type="checkbox" class="negc" ${st.neg ? 'checked' : ''}> নেগেটিভ মার্কিং (প্রতি ভুলে ${bn('0.25')})</label>` : ''}
    ${o.minutes ? `<span class="timer">${clock(st.left)}</span><button class="btn ghost start" type="button">সময় শুরু</button>` : ''}
    <button class="btn submit" type="button">${instant ? 'ফলাফল দেখুন' : 'জমা দিন'}</button></div>
    <div class="qs">${qs.map((q, i) => `<div class="mq" data-i="${i}">
      <div class="meta"><span>প্রশ্ন ${bn(i + 1)}</span><span>· ${esc(q.type || 'সাধারণ')}</span>${q.src ? `<span>· ${esc(q.src)}</span>` : ''}</div>
      ${q.stem ? `<div class="stem">${esc(q.stem)}</div>` : ''}
      <div class="qt">${esc(q.q)}</div>
      <div class="opts">${q.o.map((t, j) => `<button class="opt" type="button" data-j="${j}"><span class="k">${KEYS[j]}</span><span>${esc(t)}</span></button>`).join('')}</div>
      <div class="fbx"></div></div>`).join('')}</div><div class="sum"></div>`;
  const score = el.querySelector('.score');
  const upd = () => {
    const a = st.ans.filter(x => x !== null).length;
    const c = st.ans.filter((x, i) => x === qs[i].a).length;
    score.textContent = instant || st.done ? `সঠিক ${bn(c)} / উত্তর ${bn(a)} / মোট ${bn(qs.length)}` : `উত্তর দেওয়া ${bn(a)} / ${bn(qs.length)}`;
  };
  const reveal = i => {
    const box = el.querySelector(`.mq[data-i="${i}"]`), q = qs[i], a = st.ans[i];
    box.querySelectorAll('.opt').forEach((b, j) => { b.disabled = true; b.classList.remove('sel'); if (j === q.a) b.classList.add('right'); else if (j === a) b.classList.add('wrong'); });
    box.querySelector('.fbx').innerHTML = `<div class="fb">${a === null ? '<b class="no">উত্তর দেওয়া হয়নি।</b>' : a === q.a ? '<b class="ok">সঠিক!</b>' : `<b class="no">ভুল।</b> সঠিক উত্তর: ${KEYS[q.a]}) ${esc(q.o[q.a])}।`} ${esc(q.e || '')}</div>`;
  };
  el.querySelector('.qs').addEventListener('click', ev => {
    const b = ev.target.closest('.opt'); if (!b || st.done) return;
    const i = +b.closest('.mq').dataset.i, j = +b.dataset.j;
    if (instant) { if (st.ans[i] !== null) return; st.ans[i] = j; reveal(i); }
    else { st.ans[i] = j; b.parentNode.querySelectorAll('.opt').forEach(x => x.classList.toggle('sel', x === b)); }
    upd();
  });
  const negc = el.querySelector('.negc'); if (negc) negc.addEventListener('change', () => { st.neg = negc.checked; if (st.done) finish(); });
  const timer = el.querySelector('.timer'), start = el.querySelector('.start');
  if (start) start.addEventListener('click', () => {
    if (st.tick) return; start.disabled = true; start.textContent = 'সময় চলছে';
    st.tick = setInterval(() => { st.left--; timer.textContent = clock(st.left); if (st.left <= 0) finish(); }, 1000);
  });
  function finish() {
    st.done = true; clearInterval(st.tick); st.tick = null;
    qs.forEach((_, i) => reveal(i)); upd();
    const c = st.ans.filter((x, i) => x === qs[i].a).length, w = st.ans.filter((x, i) => x !== null && x !== qs[i].a).length, sk = qs.length - c - w;
    const pts = Math.round((c - (st.neg ? w * mark : 0)) * 100) / 100;
    const sum = el.querySelector('.sum');
    sum.innerHTML = `<div class="summary"><div>আপনার নম্বর</div><div class="big">${bn(pts)} / ${bn(qs.length)}</div>
      <div class="row"><span>সঠিক: ${bn(c)}</span><span>ভুল: ${bn(w)}</span><span>বাদ: ${bn(sk)}</span>${st.neg ? `<span>কাটা গেছে: ${bn(w * mark)}</span>` : ''}</div>
      <div class="btns">${c < qs.length ? '<button class="btn redo" type="button">ভুল ও বাদ পড়া প্রশ্ন আবার</button>' : ''}<button class="btn again" type="button">আবার শুরু</button></div></div>`;
    const redo = sum.querySelector('.redo');
    if (redo) redo.addEventListener('click', () => { const r = qs.filter((q, i) => st.ans[i] !== q.a); quiz(el, r, { ...o, minutes: 0 }); el.scrollIntoView({ behavior: 'smooth' }); });
    sum.querySelector('.again').addEventListener('click', () => { quiz(el, qs, o); el.scrollIntoView({ behavior: 'smooth' }); });
    sum.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  el.querySelector('.submit').addEventListener('click', finish);
  upd();
}
function clock(s) { s = Math.max(0, s); return bn(String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0')); }

const emptyBox = (what, how) => `<div class="empty"><b>${what}</b><br>${how}</div>`;

/* ---------- pages ---------- */
const teacherCard = () => `<div class="teacher">
  <img src="teacher.jpg" width="900" height="900" loading="lazy" alt="ল্যাবরেটরিতে মাইক্রোস্কোপের পাশে শরীফুল ইসলাম মজুমদার">
  <div class="tinfo"><p class="tlabel">শিক্ষক পরিচিতি</p>
    <h2>শরীফুল ইসলাম মজুমদার</h2>
    <ul class="tdeg"><li>সম্মান (প্রাণিবিদ্যা): প্রথম শ্রেণিতে প্রথম<span>•</span>মাস্টার্স - প্রথম শ্রেণি</li>
    <li>পিএইচডি গবেষক, বায়োটেকনোলজি, ইউনিভার্সিটি পুত্রা মালয়েশিয়া</li></ul>
    <ul><li><b>প্রভাষক</b>জুরানপুর আদর্শ ডিগ্রি কলেজ, দাউদকান্দি, কুমিল্লা। (শিক্ষা ছুটি)</li>
    <li><b>প্রাক্তন প্রভাষক</b>কুমিল্লা ক্যাডেট কলেজ, কুমিল্লা।</li></ul>
  </div></div>`;

function home() {
  app.innerHTML = `<section class="band hero"><div class="wrap"><div>
      <h1>${esc(S.site.name)}</h1>
      <p class="lead">${esc(S.site.tagline)}। নোট পড়ুন, ভিডিও দেখুন, তারপর পরীক্ষা দিয়ে নিজেকে যাচাই করুন।</p>
      <form class="search" role="search"><input id="q" type="search" placeholder="অধ্যায় বা শব্দ খুঁজুন, যেমন: কোষ, Mitochondria" aria-label="খুঁজুন"></form>
      <div id="res"></div>
      <div class="btns"><a class="btn" href="#ssc">SSC</a><a class="btn" href="#hsc1">HSC</a><a class="btn alt" href="#admission">ভর্তি প্রস্তুতি</a></div>
    </div><div>${CELL}</div></div></section>
    <section class="band" style="padding-bottom:0"><div class="wrap">${teacherCard()}</div></section>
    <section class="band"><div class="wrap"><h2>কোন শ্রেণি পড়বেন?</h2><div class="grid">
      ${S.classes.map(c => `<a class="card" href="#${c.id}"><h3>${esc(c.name)}</h3><p>${esc(c.sub)} · অধ্যায় ${bn(chList(c).length)}টি</p></a>`).join('')}
      <a class="card" href="#admission"><h3>ভর্তি প্রস্তুতি ও বিগত প্রশ্ন</h3><p>মেডিকেল ও বিশ্ববিদ্যালয়</p></a>
      <a class="card" href="#prev-rb"><h3>রাইবোজোম: প্রাণীবিজ্ঞান (নতুন বই)</h3><p>HSC জীববিজ্ঞান ২য় পত্র, পূর্ণ বই বা অধ্যায়ভিত্তিক শিট: নমুনা পাতা দেখুন</p></a>
      <a class="card" href="#prev-sj1"><h3>সহজে জীববিজ্ঞান, পার্ট ১ (নতুন বই)</h3><p>HSC উদ্ভিদবিজ্ঞানের ১২টি অধ্যায় সহজ ভাষায়, চিত্রসহ: নমুনা পাতা দেখুন</p></a>
      <a class="card" href="#prev-mq"><h3>মেডিকেল ভর্তি প্রশ্ন ব্যাংক (নতুন বই)</h3><p>২৭ বছরের MBBS ভর্তি প্রশ্ন, উত্তর ও টীকাসহ: নমুনা পাতা দেখুন</p></a>
      <a class="card" href="#atlas"><h3>বায়োলজি অ্যাটলাস (নতুন বই)</h3><p>নবম-দশম শ্রেণির জীববিজ্ঞান রঙিন চিত্রে: নমুনা পাতা দেখুন</p></a>
      <a class="card" href="#vocab"><h3>শব্দভান্ডার</h3><p>${bn(S.vocab.length)}টি জীববৈজ্ঞানিক শব্দ, ইংরেজি ও বাংলায়</p></a>
    </div></div></section>`;
  const q = document.getElementById('q'), res = document.getElementById('res');
  q.closest('form').addEventListener('submit', e => e.preventDefault());
  q.addEventListener('input', () => {
    const t = q.value.trim().toLowerCase();
    if (!t) { res.innerHTML = ''; return; }
    const ch = Object.entries(S.chapters).filter(([, c]) => (c.title + c.summary).toLowerCase().includes(t)).map(([id, c]) => `<a href="#ch-${id}">অধ্যায়: ${esc(c.title)}</a>`);
    const vw = S.vocab.filter(v => (v.en + ' ' + v.bn).toLowerCase().includes(t)).slice(0, 6).map(v => `<a href="#vocab" data-w="${esc(v.en)}">শব্দ: ${esc(v.en)} = ${esc(v.bn)}</a>`);
    const all = ch.concat(vw);
    res.innerHTML = `<div class="results">${all.length ? all.join('') : '<p>কিছু পাওয়া যায়নি।</p>'}</div>`;
  });
  res.addEventListener('click', e => { const a = e.target.closest('a[data-w]'); if (a) pendingWord = a.dataset.w; });
}
let pendingWord = '';

function tags(c) {
  const has = [['নোট', c.notes?.length], ['ভিডিও', c.video], ['সৃজনশীল', c.cq?.length], ['MCQ', c.mcq?.length], ['বোর্ড প্রশ্ন', c.board?.length]];
  return `<div class="tags">${has.map(([n, v]) => `<span class="tag ${v ? '' : 'off'}">${n}</span>`).join('')}</div>`;
}

function classPage(cls) {
  const list = chList(cls);
  const board = list.flatMap(c => (c.board || []).map(q => ({ ...q, ch: c.title })));
  const pool = list.flatMap(c => c.mcq || []).sort(() => Math.random() - .5).slice(0, 50);
  app.innerHTML = `<section class="band chhead"><div class="wrap"><div class="crumb"><a href="#home">হোম</a> / ${esc(cls.name)}</div>
    <h1>${esc(cls.name)}</h1><p>${esc(cls.sub)} · ${bn(list.length)}টি অধ্যায়, বইয়ের ক্রমে সাজানো।</p></div></section>
    <section class="band"><div class="wrap"><h2>অধ্যায়সমূহ</h2>
    ${list.length ? `<div class="grid">${list.map(c => `<a class="card" href="#ch-${c.id}"><p class="note">অধ্যায় ${bn(c.no)}</p><h3>${esc(c.title)}</h3><p>${esc(c.summary || (c.notes.length ? '' : 'নোট ও প্রশ্ন শীঘ্রই আসছে'))}</p>${tags(c)}</a>`).join('')}</div>` : emptyBox('এই শ্রেণির অধ্যায় শীঘ্রই যোগ হবে।', 'নোট, ভিডিও ও প্রশ্নসহ অধ্যায়গুলো একে একে এখানে আসবে।')}
    <div class="sec"><h2>বিগত বোর্ড প্রশ্ন</h2>${board.length ? '<div id="bq"></div>' : emptyBox('বিগত বোর্ড প্রশ্ন শীঘ্রই যোগ হবে।', 'প্রতিটি প্রশ্নে বোর্ড ও সাল উল্লেখ থাকবে।')}</div>
    <div class="sec"><h2>মডেল টেস্ট</h2>${pool.length ? `<p class="note">এই শ্রেণির সব অধ্যায়ের MCQ থেকে প্রতিবার এলোমেলোভাবে বাছাই করা সর্বোচ্চ ৫০টি প্রশ্ন। সময়: প্রতি প্রশ্নে ১ মিনিট।</p><div id="mt"></div>` : emptyBox('মডেল টেস্ট শীঘ্রই আসবে।', 'অধ্যায় যোগ হলে এখানে নিজে থেকেই তৈরি হবে।')}</div>
    </div></section>`;
  if (board.length) quiz(document.getElementById('bq'), board, { instant: true });
  if (pool.length) quiz(document.getElementById('mt'), pool, { instant: false, minutes: pool.length, allowNeg: true });
}

function chapter(id) {
  const c = S.chapters[id]; if (!c) return notFound();
  const cls = clsOf(c.cls);
  const words = S.vocab.filter(v => (c.vocab || []).includes(v.en) || v.ch === id);
  const vid = c.video ? `<iframe class="video" src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(ytId(c.video))}" title="${esc(c.title)} ভিডিও" allowfullscreen loading="lazy"></iframe>`
    : `<div class="vidph"><div><b>এই অধ্যায়ের ভিডিও শীঘ্রই যোগ হবে।</b><br>এখন সব ভিডিও দেখুন <a href="${S.site.youtube}">বায়োলজি পাঠশালা ইউটিউব চ্যানেলে</a>।</div></div>`;
  const secs = [['notes', 'নোট'], ['video', 'ভিডিও'], ['hard', 'গুরুত্বপূর্ণ ও কঠিন'], ['exam', 'পরীক্ষা'], ['words', 'শব্দভান্ডার']];
  app.innerHTML = `<section class="band chhead"><div class="wrap"><div class="crumb"><a href="#home">হোম</a> / <a href="#${cls.id}">${esc(cls.name)}</a> / অধ্যায় ${bn(c.no)}</div>
    <h1>${esc(c.title)}</h1><p>${esc(c.summary || '')}</p>${c.sampleNote ? `<p class="note">${esc(c.sampleNote)}</p>` : ''}
    <nav class="toc" aria-label="এই অধ্যায়ে">${secs.map(([k, n], i) => `<a href="#ch-${id}" data-go="${k}">${bn(i + 1)}. ${n}</a>`).join('')}</nav></div></section>
    <section class="band" style="padding-top:8px"><div class="wrap">
    <div class="sec notes" id="s-notes"><h2><span class="num">${bn(1)}</span>নোট</h2>
      ${c.notes.length ? c.notes.map(n => `<h3>${esc(n.h)}</h3>${n.body}`).join('') + '<p><button class="btn ghost" type="button" id="pr">প্রিন্ট বা PDF হিসেবে সংরক্ষণ</button></p>' : emptyBox('এই অধ্যায়ের নোট শীঘ্রই আসছে।', 'ততক্ষণ ইউটিউব চ্যানেলের ভিডিও দেখতে পারেন।')}</div>
    <div class="sec" id="s-video"><h2><span class="num">${bn(2)}</span>ভিডিও</h2>${vid}</div>
    <div class="sec" id="s-hard"><h2><span class="num">${bn(3)}</span>গুরুত্বপূর্ণ ও কঠিন বিষয়</h2>
      ${c.hard.length ? '' : emptyBox('শীঘ্রই যোগ হবে।', '')}${(c.hard || []).map(h => `<div class="hard"><b>${esc(h.h)}</b>${esc(h.body)}</div>`).join('')}
      ${c.tricks?.length ? `<h3>মনে রাখার কৌশল</h3><ul class="list">${c.tricks.map(t => `<li>${t}</li>`).join('')}</ul>` : ''}
      ${c.drawing?.length ? `<h3>চিত্র অনুশীলন</h3><ol class="list">${c.drawing.map(t => `<li>${esc(t)}</li>`).join('')}</ol>` : ''}</div>
    <div class="sec" id="s-exam"><h2><span class="num">${bn(4)}</span>পরীক্ষা</h2>
      <h3>সৃজনশীল প্রশ্ন</h3><p class="note">খাতায় উত্তর লিখুন, তারপর "উত্তর দেখুন" চেপে নমুনা উত্তরের সাথে মিলিয়ে নিন।</p>
      ${(c.cq || []).map(q => `<div class="cq"><div class="src">${esc(q.src || '')}</div><div class="stem">${esc(q.stem)}</div>
        ${q.parts.map((p, i) => `<div class="part"><div class="q"><span>${KEYS[i]}. ${esc(p.q)}</span><span class="m">${bn(p.m)} নম্বর</span></div>
        <details><summary>উত্তর দেখুন</summary><div class="ans">${esc(p.a)}</div></details></div>`).join('')}</div>`).join('') || emptyBox('সৃজনশীল প্রশ্ন শীঘ্রই আসবে।', '')}
      <h3 style="margin-top:28px">বহুনির্বাচনি (MCQ)</h3>${c.mcq.length ? '<p class="note">উত্তর দিলেই সঠিক-ভুল ও ব্যাখ্যা দেখাবে।</p><div id="mcq"></div>' : emptyBox('MCQ শীঘ্রই যোগ হবে।', '')}
      <h3 style="margin-top:28px">বিগত বোর্ড প্রশ্ন</h3>${c.board?.length ? '<div id="bq"></div>' : emptyBox('এই অধ্যায়ের বিগত বোর্ড প্রশ্ন শীঘ্রই যোগ হবে।', 'প্রতিটি প্রশ্নে বোর্ড ও সাল উল্লেখ থাকবে।')}
      <h3 style="margin-top:28px">এই অধ্যায় থেকে ভর্তি পরীক্ষায় আসা প্রশ্ন</h3>${c.admission?.length ? '<div id="aq"></div>' : emptyBox('শীঘ্রই যোগ হবে।', 'মেডিকেল ও বিশ্ববিদ্যালয় ভর্তি পরীক্ষার প্রশ্ন, পরীক্ষার নাম ও সালসহ।')}</div>
    <div class="sec" id="s-words"><h2><span class="num">${bn(5)}</span>শব্দভান্ডার</h2>
      ${words.length ? `<p class="muted">এই অধ্যায়ে ${bn(words.length)}টি শব্দ</p><div class="grid" id="cw">${words.slice(0, 24).map(wordCard).join('')}</div>${words.length > 24 ? `<p style="text-align:center"><button type="button" class="btn" id="cwm">বাকি ${bn(words.length - 24)}টি শব্দ দেখুন</button></p>` : ''}` : emptyBox('এই অধ্যায়ের শব্দ শীঘ্রই যোগ হবে।', '')}<p><a href="#vocab">সব অধ্যায়ের শব্দ দেখুন</a></p></div>
    </div></section>`;
  const cwm = document.getElementById('cwm');
  if (cwm) cwm.addEventListener('click', () => { document.getElementById('cw').insertAdjacentHTML('beforeend', words.slice(24).map(wordCard).join('')); cwm.remove(); });
  if (c.mcq.length) quiz(document.getElementById('mcq'), c.mcq, { instant: true });
  if (c.board?.length) quiz(document.getElementById('bq'), c.board, { instant: true });
  if (c.admission?.length) quiz(document.getElementById('aq'), c.admission, { instant: true, allowNeg: true });
  app.querySelector('.toc').addEventListener('click', e => { const a = e.target.closest('[data-go]'); if (!a) return; e.preventDefault(); document.getElementById('s-' + a.dataset.go).scrollIntoView({ behavior: 'smooth' }); });
  const pr = document.getElementById('pr'); if (pr) pr.addEventListener('click', () => { try { window.print(); } catch (e) { } });
}

const wordCard = v => `<div class="word"><div class="en">${esc(v.en)}</div><div class="bn">${esc(v.bn)}</div><div class="root">${esc(v.root)}</div><div>${esc(v.exp)}</div>
  <div class="tags"><span class="tag">${esc(v.cls)}</span>${S.chapters[v.ch] ? `<a class="tag" href="#ch-${v.ch}">${esc(S.chapters[v.ch].title)}</a>` : ''}</div></div>`;

function vocab() {
  const letters = [...new Set(S.vocab.map(v => v.en[0].toUpperCase()))].sort();
  app.innerHTML = `<section class="band chhead"><div class="wrap"><div class="crumb"><a href="#home">হোম</a> / শব্দভান্ডার</div>
    <h1>শব্দভান্ডার</h1><p>প্রতিটি শব্দের বাংলা পরিভাষা, শব্দের মূল আর সহজ ব্যাখ্যা। ইংরেজি বা বাংলা যেকোনোভাবে খুঁজুন।</p></div></section>
    <section class="band"><div class="wrap"><div class="pdfbox"><div><b>পিডিএফ বই: জীববিজ্ঞানের শব্দমূল ও শব্দার্থ</b><span>পার্ট ১ (নবম-দশম) ৫০ টাকা • পার্ট ২ (একাদশ-দ্বাদশ) ৯৯ টাকা • হার্ড কপিও পাওয়া যায়</span></div><a class="btn" href="#book">বই কিনুন</a></div><input class="vsearch" id="vs" type="search" placeholder="যেমন: Ribosome বা কোষ" aria-label="শব্দ খুঁজুন">
    <div class="letters" id="cf"><button type="button" class="on" data-c="">সব শ্রেণি</button><button type="button" data-c="SSC">SSC</button><button type="button" data-c="HSC">HSC</button></div>
    <div class="letters" id="lt"><button type="button" class="on" data-l="">সব</button>${letters.map(l => `<button type="button" data-l="${l}">${l}</button>`).join('')}</div>
    <p id="wc" class="muted"></p><div class="grid" id="wl"></div>
    <p style="text-align:center"><button type="button" class="btn" id="wm" hidden>আরো দেখুন</button></p></div></section>`;
  const vs = document.getElementById('vs'), wl = document.getElementById('wl'), lt = document.getElementById('lt'), cf = document.getElementById('cf'), wc = document.getElementById('wc'), wm = document.getElementById('wm');
  const PAGE = 60;
  let L = '', C = '', list = [], shown = 0;
  const more = () => { wl.insertAdjacentHTML('beforeend', list.slice(shown, shown + PAGE).map(wordCard).join('')); shown = Math.min(shown + PAGE, list.length); wm.hidden = shown >= list.length; };
  const draw = () => {
    const t = vs.value.trim().toLowerCase();
    list = S.vocab.filter(v => (!L || v.en[0].toUpperCase() === L) && (!C || v.cls === C) && (!t || (v.en + ' ' + v.bn + ' ' + v.exp).toLowerCase().includes(t))).sort((a, b) => a.en.localeCompare(b.en));
    shown = 0; wl.innerHTML = '';
    wc.textContent = list.length ? `${bn(list.length)}টি শব্দ` : '';
    if (!list.length) { wl.innerHTML = '<p>কোনো শব্দ পাওয়া যায়নি।</p>'; wm.hidden = true; return; }
    more();
  };
  vs.addEventListener('input', draw);
  wm.addEventListener('click', more);
  lt.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; L = b.dataset.l; lt.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); draw(); });
  cf.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; C = b.dataset.c; cf.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); draw(); });
  if (pendingWord) { vs.value = pendingWord; pendingWord = ''; }
  draw();
}

function admission() {
  const pool = Object.values(S.chapters).flatMap(c => c.mcq || []).sort(() => Math.random() - .5).slice(0, 50);
  const sets = (arr, name) => arr.length ? `<div class="grid">${arr.map((s, i) => `<button class="card" type="button" data-set="${name}-${i}" style="text-align:start;cursor:pointer;font:inherit"><h3>${esc(s.title)}</h3><p>${esc(s.src || '')} · ${bn(s.questions.length)}টি প্রশ্ন</p></button>`).join('')}</div>`
    : emptyBox('বিগত প্রশ্ন শীঘ্রই যোগ হবে।', 'বছর ধরে সাজানো থাকবে; প্রতিটি প্রশ্নে পরীক্ষার নাম ও সাল উল্লেখ থাকবে।');
  const all = [...S.admission.medical, ...S.admission.university].flatMap(s => s.questions.map(q => ({ ...q, set: s.title })));
  const byCh = {}; all.forEach(q => { if (q.ch) byCh[q.ch] = (byCh[q.ch] || 0) + 1; });
  app.innerHTML = `<section class="band chhead"><div class="wrap"><div class="crumb"><a href="#home">হোম</a> / ভর্তি প্রস্তুতি</div>
    <h1>ভর্তি প্রস্তুতি ও বিগত প্রশ্ন</h1><p>মেডিকেল ও বিশ্ববিদ্যালয় ভর্তি পরীক্ষার জীববিজ্ঞান: বিগত বছরের প্রশ্ন, বিষয়ভিত্তিক অনুশীলন আর সময় বেঁধে মডেল টেস্ট।</p></div></section>
    <section class="band"><div class="wrap">
    <div class="sec" style="padding-top:0"><h2>মেডিকেল ভর্তি: বিগত প্রশ্ন</h2>${sets(S.admission.medical, 'medical')}</div>
    <div class="sec"><h2>বিশ্ববিদ্যালয় ভর্তি: বিগত প্রশ্ন</h2>${sets(S.admission.university, 'university')}</div>
    <div id="setq"></div>
    <div class="sec"><h2>কোন অধ্যায় থেকে বেশি প্রশ্ন আসে</h2>${Object.keys(byCh).length ? `<ul class="list">${Object.entries(byCh).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<li>${esc(S.chapters[k]?.title || k)}: ${bn(n)}টি প্রশ্ন</li>`).join('')}</ul>` : emptyBox('বিগত প্রশ্ন যোগ হলে এই হিসাব নিজে থেকেই তৈরি হবে।', '')}</div>
    <div class="sec"><h2>নমুনা মডেল টেস্ট</h2><p class="note">এটি বিগত বছরের প্রশ্ন নয়; সব অধ্যায়ের অনুশীলনী MCQ থেকে প্রতিবার এলোমেলোভাবে বাছাই করা সর্বোচ্চ ৫০টি প্রশ্ন। ভর্তি পরীক্ষার মতো শেষে একসাথে ফল দেখাবে। সময়: প্রতি প্রশ্নে ১ মিনিট।</p><div id="mt"></div></div>
    </div></section>`;
  quiz(document.getElementById('mt'), pool, { instant: false, minutes: pool.length, allowNeg: true, negative: true });
  app.lastElementChild.addEventListener('click', e => {
    const b = e.target.closest('[data-set]'); if (!b) return;
    const [k, i] = b.dataset.set.split('-'); const s = S.admission[k][+i];
    const box = document.getElementById('setq');
    box.innerHTML = `<div class="sec"><h2>${esc(s.title)}</h2><div id="sq"></div></div>`;
    quiz(document.getElementById('sq'), s.questions.map(q => ({ ...q, src: q.src || s.src })), { instant: false, minutes: s.minutes || s.questions.length, allowNeg: true, negative: true });
    box.scrollIntoView({ behavior: 'smooth' });
  });
}

function about() {
  app.innerHTML = `<section class="band chhead"><div class="wrap"><div class="crumb"><a href="#home">হোম</a> / পরিচিতি</div><h1>পরিচিতি</h1></div></section>
    <section class="band"><div class="wrap">
    ${teacherCard()}
    <p style="margin-top:28px">চেয়ারম্যান, Science and Environment Development Society (SEDS), বাংলাদেশ।</p>
    <p>বায়োলজি পাঠশালা SSC, HSC ও ভর্তি পরীক্ষার্থীদের জন্য বাংলায় জীববিজ্ঞান শেখার একটি বিনামূল্যের উদ্যোগ।</p>
    <div class="btns"><a class="btn" href="${S.site.youtube}">ইউটিউব চ্যানেল</a><a class="btn ghost" href="${S.site.facebook}">ফেসবুক পেজ</a><a class="btn ghost" href="${S.site.portfolio}">পোর্টফোলিও</a></div>
    </div></section>`;
}

function courseInfo(c) {
  const P = S.reg.plan, two = c.papers.length > 0;
  return `<div class="plan">
    <div class="feebox"><div>মোট কোর্স ফি</div><div class="fee">${c.total} টাকা</div>
      <div class="dur">কোর্সের মেয়াদ: <strong>${two ? 'মোট ৮ মাস' : P.duration}</strong></div>
      ${two ? c.papers.map(p => `<div>${p}: ${P.duration}, ১,৫০০ টাকা</div>`).join('') : ''}<b>অগ্রিম কোনো টাকা দিতে হবে না</b></div>
    <h2>ক্লাস ও পরীক্ষা${two ? ' (প্রতি পত্রে)' : ''}</h2>
    <div class="facts">${P.facts.map(([n, l]) => `<div><b>${n}</b><span>${l}</span></div>`).join('')}</div>
    <h2>টাকা কখন, কত দিতে হবে${two ? ' (প্রতি পত্রে)' : ''}</h2>
    <p>ভর্তির সময় <b>কোনো টাকা লাগবে না</b>। ক্লাস শুরু করার পরে ${two ? 'প্রতিটি পত্রের ' : ''}টাকা ৪টি কিস্তিতে দেবে${two ? ' (২য় পত্রেও একই নিয়ম)' : ''}:</p>
    <ol class="pay">${P.payments.map(([n, w, a]) => `<li><div><b>${n}</b><span>${w}</span></div><strong>${a} টাকা</strong></li>`).join('')}</ol>
    <p class="paysum">৬০০ + ৩০০ + ৩০০ + ৩০০ = <b>মোট ১,৫০০ টাকা</b></p>
    </div>`;
}

function register(id) {
  const R = S.reg, course = R.courses.find(c => c.id === id);
  if (id && !course) return notFound();
  app.innerHTML = `<section class="band chhead"><div class="wrap"><div class="crumb"><a href="#home">হোম</a> / <a href="#reg">কোর্স রেজিস্ট্রেশন</a></div>
    <h1>পেইড কোর্স রেজিস্ট্রেশন</h1><p>${course ? esc(course.name + ' · ' + course.sub) : 'আপনার শ্রেণি বেছে নিন।'}</p></div></section>
    <section class="band"><div class="wrap">${course ? `${courseInfo(course)}<h2>রেজিস্ট্রেশন ফর্ম</h2><form class="regform">
      <label>নাম<input name="name" required autocomplete="name"></label>
      <label>শিক্ষা প্রতিষ্ঠানের নাম<input name="school" required></label>
      <label>মোবাইল বা হোয়াটসঅ্যাপ নাম্বার<input name="phone" type="tel" inputmode="tel" required autocomplete="tel" pattern="[0-9+\\- ]{10,16}" title="যেমন: 01XXXXXXXXX"></label>
      <p class="note">আপনার তথ্য শুধু কোর্সের যোগাযোগের জন্য ব্যবহার করা হবে।</p>
      <button class="btn" type="submit">রেজিস্ট্রেশন করুন</button>
      <div id="regmsg" role="status"></div></form>`
      : `<div class="grid">${R.courses.map(c => `<a class="card" href="#reg-${c.id}"><h3>${esc(c.name)}</h3><p>${esc(c.sub)}</p><p><b>কোর্স ফি ${c.total} টাকা</b> · অগ্রিম নেই</p><p>বিস্তারিত দেখুন ও রেজিস্ট্রেশন করুন →</p></a>`).join('')}</div>`}
    </div></section>`;
  if (course) app.querySelector('form').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, btn = f.querySelector('button'), msg = document.getElementById('regmsg'), d = new FormData(f);
    const v = { cls: course.name, name: d.get('name').trim(), school: d.get('school').trim(), phone: d.get('phone').trim() };
    const text = `কোর্স রেজিস্ট্রেশন\nশ্রেণি: ${v.cls}\nনাম: ${v.name}\nপ্রতিষ্ঠান: ${v.school}\nমোবাইল: ${v.phone}`;
    const wa = R.whatsapp ? `https://wa.me/${R.whatsapp}?text=${encodeURIComponent(text)}` : '';
    if (R.formAction) {
      /* Google Form-এ পাঠানো; উত্তর Google Sheet-এ জমা হয় */
      const body = new URLSearchParams();
      Object.entries(R.fields).forEach(([k, entry]) => { if (entry) body.set(entry, v[k]); });
      btn.disabled = true; btn.textContent = 'পাঠানো হচ্ছে…';
      /* একই সাথে হোয়াটসঅ্যাপ খোলে (ক্লিকের সাথে সাথেই খুলতে হয়, নইলে ব্রাউজার আটকে দেয়) */
      if (wa) window.open(wa, '_blank', 'noopener');
      fetch(R.formAction, { method: 'POST', mode: 'no-cors', body, keepalive: true })
        .then(() => {
          f.reset(); btn.textContent = 'রেজিস্ট্রেশন সম্পন্ন';
          msg.innerHTML = `<p class="fb ok">ধন্যবাদ, ${esc(v.name)}! আপনার রেজিস্ট্রেশন জমা হয়েছে।${wa ? ` শেষ ধাপ: খুলে যাওয়া হোয়াটসঅ্যাপে <b>Send</b> চাপুন। হোয়াটসঅ্যাপ না খুললে <a href="${wa}" target="_blank" rel="noopener">এখানে চাপুন</a>।` : ` শিগগিরই ${esc(v.phone)} নাম্বারে যোগাযোগ করা হবে।`}</p>`;
        })
        .catch(() => {
          btn.disabled = false; btn.textContent = 'রেজিস্ট্রেশন করুন';
          msg.innerHTML = `<p class="fb">ইন্টারনেট সংযোগে সমস্যা হয়েছে, তথ্য পাঠানো যায়নি। আবার চেষ্টা করুন${wa ? `, অথবা <a href="${wa}" target="_blank" rel="noopener">হোয়াটসঅ্যাপে পাঠান</a>` : ''}।</p>`;
        });
      return;
    }
    if (!wa) { msg.innerHTML = '<p class="fb">রেজিস্ট্রেশন এখনো চালু হয়নি।</p>'; return; }
    msg.innerHTML = `<p class="fb">শেষ ধাপ: হোয়াটসঅ্যাপে <b>Send</b> চাপুন। হোয়াটসঅ্যাপ না খুললে <a href="${wa}" target="_blank" rel="noopener">এখানে চাপুন</a>।</p>`;
    window.open(wa, '_blank', 'noopener');
  });
}

const sheetItems = b => !b.sheets ? [] : b.sheets.list.flatMap(([name], i) => [['pdf', 'PDF'], ['hard', 'হার্ড কপি']].map(([k, kind]) =>
  ({ id: `${b.id}-s${i + 1}-${k}`, kind, price: b.sheets[k], book: { part: `${b.sheets.name} শিট ${bn(i + 1)}: ${name}`, grade: b.grade } })));

const sheetPicker = b => !b.sheets ? '' : `<details class="sheets" id="sheets-${b.id}"><summary>${esc(b.sheets.name)}: আলাদা অধ্যায়ের শিট (${bn(b.sheets.list.length)}টি), প্রতিটি PDF ${bn(b.sheets.pdf)}, হার্ড কপি ${bn(b.sheets.hard)} টাকা</summary>
  ${b.sheets.list.map(([name, pages], i) => `<div class="sheet"><span><b>${bn(i + 1)}. ${esc(name)}</b> <small>${bn(pages)} পৃষ্ঠা</small></span>${[['pdf', 'PDF'], ['hard', 'হার্ড কপি']].map(([k, kind]) => `<label class="chk"><input type="checkbox" name="it" value="${b.id}-s${i + 1}-${k}" aria-label="শিট ${bn(i + 1)} ${esc(name)}: ${kind}, ${bn(b.sheets[k])} টাকা"><span>${kind}</span></label>`).join('')}</div>`).join('')}</details>`;

function shop() {
  const B = S.shop, full = B.books.flatMap(b => b.items.map(it => ({ ...it, book: b }))), items = [...full, ...B.books.flatMap(sheetItems)];
  app.innerHTML = `<section class="band chhead"><div class="wrap"><div class="crumb"><a href="#home">হোম</a> / বই কিনুন</div>
    <h1>বই কিনুন</h1><p>রাইবোজোম (প্রাণীবিজ্ঞান), সহজে জীববিজ্ঞান (উদ্ভিদবিজ্ঞান), মেডিকেল ভর্তি পরীক্ষার প্রশ্ন ব্যাংক, বায়োলজি অ্যাটলাস (চিত্রে জীববিজ্ঞান) এবং জীববিজ্ঞানের শব্দমূল ও শব্দার্থ (Biological Etymology)। PDF হোয়াটসঅ্যাপে পাঠানো হয়, হার্ড কপি ঠিকানায় পৌঁছে যায়।</p></div></section>
    <section class="band"><div class="wrap">
    <div class="books">${B.books.map(b => `<div class="book"><img src="${b.cover}" alt="${esc(b.part)} বইয়ের প্রচ্ছদ" loading="lazy" width="300" height="425">
      <div><h2>${esc(b.part)} <small>${esc(b.grade)}</small></h2><p class="muted">${esc(b.info)}</p>
      <ul class="prices">${b.items.map(it => `<li><span>${esc(it.kind)}</span><b>${bn(it.price)} টাকা</b></li>`).join('')}${b.sheets ? `<li><span>শিট PDF</span><b>${bn(b.sheets.pdf)} টাকা</b></li><li><span>শিট হার্ড কপি</span><b>${bn(b.sheets.hard)} টাকা</b></li>` : ''}</ul>${b.preview ? `<a class="btn alt prev" href="${b.preview}">নমুনা পাতা দেখুন</a>` : ''}${b.sheets ? `<button type="button" class="btn ghost prev" data-sheets="${b.id}">শিট বেছে নিন</button>` : ''}</div></div>`).join('')}</div>
    <h2>কীভাবে কিনবেন</h2>
    <ol class="steps">
      <li>নিচের ফর্মে কোন বই চান তা বেছে নিন। মোট টাকা নিজে থেকেই দেখাবে।</li>
      <li>বিকাশ অ্যাপ থেকে <b>Send Money</b> করুন এই নাম্বারে: <b class="bk">${esc(B.bkash)}</b> (${esc(B.bkashType)}) <button type="button" class="copy" id="cpy">নাম্বার কপি</button></li>
      <li>টাকা পাঠানোর পর বিকাশ যে <b>ট্রানজ্যাকশন আইডি (TrxID)</b> দেবে, সেটা ফর্মে লিখে জমা দিন।</li>
      <li>হোয়াটসঅ্যাপ খুলে যাবে, সেখানে <b>Send</b> চাপুন। টাকা মিলিয়ে দেখে আপনার হোয়াটসঅ্যাপে PDF পাঠিয়ে দেওয়া হবে।</li>
    </ol>
    <h2 id="order">অর্ডার ফর্ম</h2>
    <form class="regform orderbox" id="of">
      <fieldset class="pick"><legend>বই বেছে নিন</legend>${full.map(it => `<label class="chk"><input type="checkbox" name="it" value="${it.id}"><span>${esc(it.book.part)} (${esc(it.book.grade.replace('র জন্য', ''))}): ${esc(it.kind)}</span><b>${bn(it.price)} টাকা</b></label>`).join('')}${B.books.map(sheetPicker).join('')}</fieldset>
      <p class="total">মোট: <b id="tot">০ টাকা</b></p>
      <label>নাম<input name="name" required autocomplete="name"></label>
      <label>হোয়াটসঅ্যাপ নাম্বার (এই নাম্বারে বই পাঠানো হবে)<input name="phone" type="tel" inputmode="tel" required pattern="[0-9+\\- ]{10,16}" title="যেমন: 01XXXXXXXXX"></label>
      <label>যে বিকাশ নাম্বার থেকে টাকা পাঠিয়েছেন<input name="from" type="tel" inputmode="tel" required pattern="[0-9+\\- ]{10,16}" title="যেমন: 01XXXXXXXXX"></label>
      <label>বিকাশ ট্রানজ্যাকশন আইডি (TrxID)<input name="trx" required autocapitalize="characters" spellcheck="false" pattern="[A-Za-z0-9]{6,14}" title="বিকাশের মেসেজে থাকা TrxID, যেমন: BKA1X2Y3Z4"></label>
      <label id="adl" hidden>হার্ড কপির ডেলিভারি ঠিকানা<textarea name="address" rows="3" placeholder="বাসা/রোড, এলাকা, উপজেলা, জেলা"></textarea></label>
      <p class="note" id="adn" hidden>বায়োলজি অ্যাটলাসের হার্ড কপিতে ডেলিভারি ফ্রি। অন্য বইয়ের হার্ড কপির ডেলিভারি চার্জ ও সময় হোয়াটসঅ্যাপে জানিয়ে দেওয়া হবে।</p>
      <button class="btn" type="submit">অর্ডার জমা দিন</button>
      <div id="ordmsg" role="status"></div></form>
    </div></section>`;
  const f = document.getElementById('of'), tot = document.getElementById('tot'), adl = document.getElementById('adl'), adn = document.getElementById('adn'), msg = document.getElementById('ordmsg');
  const picked = () => [...f.querySelectorAll('input[name=it]:checked')].map(i => items.find(x => x.id === i.value));
  const upd = () => {
    const p = picked(), hard = p.some(x => x.id.endsWith('hard'));
    tot.textContent = bn(p.reduce((a, x) => a + x.price, 0)) + ' টাকা';
    adl.hidden = adn.hidden = !hard; f.address.required = hard;
  };
  f.addEventListener('change', upd);
  app.querySelectorAll('[data-sheets]').forEach(b => b.addEventListener('click', () => {
    const d = document.getElementById('sheets-' + b.dataset.sheets);
    d.open = true; d.scrollIntoView(); d.querySelector('summary').focus({ preventScroll: true });
  }));
  document.getElementById('cpy').addEventListener('click', e => {
    (navigator.clipboard ? navigator.clipboard.writeText(B.bkash) : Promise.reject()).then(() => { e.target.textContent = 'কপি হয়েছে'; }, () => { e.target.textContent = B.bkash; });
  });
  f.addEventListener('submit', e => {
    e.preventDefault();
    const p = picked(), btn = f.querySelector('button[type=submit]');
    if (!p.length) { msg.innerHTML = '<p class="fb">অন্তত একটি বই বেছে নিন।</p>'; return; }
    const d = new FormData(f), total = p.reduce((a, x) => a + x.price, 0);
    const v = { name: d.get('name').trim(), phone: d.get('phone').trim(), from: d.get('from').trim(), trx: d.get('trx').trim().toUpperCase(),
      order: p.map(x => `${x.book.part} ${x.kind} (${x.price} টাকা)`).join(', '), total: String(total), address: (d.get('address') || '').trim() };
    const text = `বই অর্ডার\nনাম: ${v.name}\nহোয়াটসঅ্যাপ: ${v.phone}\nঅর্ডার: ${v.order}\nমোট: ${v.total} টাকা\nবিকাশ নাম্বার (যেখান থেকে): ${v.from}\nTrxID: ${v.trx}${v.address ? `\nঠিকানা: ${v.address}` : ''}`;
    const wa = `https://wa.me/${B.whatsapp}?text=${encodeURIComponent(text)}`;
    const body = new URLSearchParams();
    Object.entries(B.fields).forEach(([k, entry]) => body.set(entry, v[k]));
    btn.disabled = true; btn.textContent = 'পাঠানো হচ্ছে…';
    /* ক্লিকের সাথে সাথেই হোয়াটসঅ্যাপ খুলতে হয়, নইলে ব্রাউজার আটকে দেয় */
    window.open(wa, '_blank', 'noopener');
    fetch(B.formAction, { method: 'POST', mode: 'no-cors', body, keepalive: true })
      .then(() => {
        f.reset(); upd(); btn.textContent = 'অর্ডার জমা হয়েছে';
        msg.innerHTML = `<p class="fb ok">ধন্যবাদ, ${esc(v.name)}! আপনার অর্ডার জমা হয়েছে (TrxID: ${esc(v.trx)})। শেষ ধাপ: খুলে যাওয়া হোয়াটসঅ্যাপে <b>Send</b> চাপুন। হোয়াটসঅ্যাপ না খুললে <a href="${wa}" target="_blank" rel="noopener">এখানে চাপুন</a>। টাকা মিলিয়ে দেখে ${esc(v.phone)} নাম্বারের হোয়াটসঅ্যাপে বই পাঠানো হবে।</p>`;
      })
      .catch(() => {
        btn.disabled = false; btn.textContent = 'অর্ডার জমা দিন';
        msg.innerHTML = `<p class="fb">ইন্টারনেট সংযোগে সমস্যা হয়েছে। আবার চেষ্টা করুন, অথবা <a href="${wa}" target="_blank" rel="noopener">হোয়াটসঅ্যাপে অর্ডার পাঠান</a>।</p>`;
      });
  });
}

function preview(id) {
  const P = S.previews[id]; if (!P) return notFound();
  const b = S.shop.books.find(x => x.id === P.book), pg = n => `${P.img}-${String(n).padStart(2, '0')}.jpg`;
  const others = Object.entries(S.previews).filter(([k]) => k !== id);
  app.innerHTML = `<section class="band chhead"><div class="wrap"><div class="crumb"><a href="#home">হোম</a> / <a href="#book">বই কিনুন</a> / ${esc(P.title)}: নমুনা</div>
    <h1>${esc(P.title)}: নমুনা পাতা</h1><p>${esc(P.intro)} নিচে বই থেকে বাছাই করা কয়েকটি পাতা; ছবিতে চাপ দিলে বড় করে দেখা যাবে।</p>
    <div class="btns"><a class="btn" href="#book">পূর্ণ বই কিনুন</a><a class="btn alt" href="${P.pdf}" target="_blank" rel="noopener">নমুনা PDF ডাউনলোড</a></div></div></section>
    <section class="band"><div class="wrap"><div class="gal">${P.captions.map((c, i) => `<a href="${pg(i + 1)}" target="_blank" rel="noopener"><img src="${pg(i + 1)}" alt="নমুনা পাতা: ${esc(c)}" loading="lazy" width="900" height="1273"><span>${esc(c)}</span></a>`).join('')}</div>
    <div class="pdfbox" style="margin-top:22px"><div><b>পূর্ণ বই: ${b.items.map(it => `${esc(it.kind)} ${bn(it.price)} টাকা`).join(' • ')}${b.sheets ? ` • প্রতিটি শিট PDF ${bn(b.sheets.pdf)}, হার্ড কপি ${bn(b.sheets.hard)} টাকা` : ''}</b><span>বিকাশে Send Money করে অর্ডার ফর্ম পূরণ করুন</span></div><a class="btn" href="#book">বই কিনুন</a></div>
    <h2 style="margin-top:28px">অন্য বইয়ের নমুনা</h2><div class="grid">${others.map(([k, o]) => `<a class="card" href="${k === 'atlas' ? '#atlas' : '#prev-' + k}"><h3>${esc(o.title)}</h3><p>নমুনা পাতা দেখুন</p></a>`).join('')}</div></div></section>`;
}

function notFound() { app.innerHTML = `<section class="band"><div class="wrap"><h1>পেজটি পাওয়া যায়নি</h1><p><a href="#home">হোমে ফিরে যান</a></p></div></section>`; }

function route() {
  const h = (location.hash || '#home').slice(1) || 'home';
  const cls = clsOf(h);
  if (h === 'home') home();
  else if (cls) classPage(cls);
  else if (h.startsWith('ch-')) chapter(h.slice(3));
  else if (h === 'admission') admission();
  else if (h === 'vocab') vocab();
  else if (h === 'about') about();
  else if (h === 'book') shop();
  else if (h === 'atlas') preview('atlas');
  else if (h === 'prev-sj2') location.replace('#prev-rb'); // পুরনো পার্ট ২-এর জায়গায় রাইবোজোম
  else if (h.startsWith('prev-')) preview(h.slice(5));
  else if (h === 'reg' || h.startsWith('reg-')) register(h.slice(4));
  else notFound();
  const navKey = h.startsWith('ch-') ? (S.chapters[h.slice(3)]?.cls || '') : h;
  document.querySelectorAll('#nav a').forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + navKey));
  document.querySelectorAll('#nav a[aria-current]').forEach(a => a.setAttribute('aria-current', 'page'));
  document.querySelector('.regbtn').toggleAttribute('aria-current', h.startsWith('reg'));
  document.querySelector('.bookbtn').toggleAttribute('aria-current', h === 'book' || h === 'atlas' || h.startsWith('prev-'));
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
route();
}
