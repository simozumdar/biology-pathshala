/* ওয়েবসাইটের ফাইল (এক ফোল্ডার উপরে) থেকে অ্যাপের www/ তৈরি করে।
   সাইটের কনটেন্ট বদলালে এটি আবার চালালেই অ্যাপেও বদলে যায়।
   swap() হুবহু লেখা খুঁজে বদলায়; সাইটে সেই লেখা না পেলে বিল্ড থেমে যায়, যাতে ভুল অ্যাপ তৈরি না হয়। */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSync } from 'esbuild';

const here = path.dirname(fileURLToPath(import.meta.url)), site = path.dirname(here), www = path.join(here, 'www');
const read = f => fs.readFileSync(path.join(site, f), 'utf8');
const write = (f, s) => fs.writeFileSync(path.join(www, f), s);
const swap = (s, from, to, name) => {
  const n = s.split(from).length - 1;
  if (n !== 1) throw new Error(`${name}: ১ বার পাওয়ার কথা, পাওয়া গেছে ${n} বার:\n${from.slice(0, 160)}`);
  return s.replace(from, () => to);
};
fs.rmSync(www, { recursive: true, force: true });
fs.mkdirSync(path.join(www, 'fonts'), { recursive: true });

/* অপরিবর্তিত কনটেন্ট ও ছবি। নমুনা PDF নেওয়া হয় না: শেষ পাতায় PDF বইয়ের দাম ও বিকাশ নম্বর আছে (স্টোরের নিয়ম)। */
for (const f of ['ssc.js', 'hsc1.js', 'hsc2.js', 'words.js', 'words2.js', 'content.js']) fs.copyFileSync(path.join(site, f), path.join(www, f));
for (const f of fs.readdirSync(site)) if (f.endsWith('.jpg')) fs.copyFileSync(path.join(site, f), path.join(www, f));

/* পুরনো ফোনের WebView (Chrome 123-এর আগে) light-dark() বোঝে না, তখন কোনো রং আসে না।
   তাই প্রতিটি নিয়মে আগে হালকা রঙের মান বসানো হয়; নতুন ফোনে পরের light-dark() কাজ করে। */
const ld = /light-dark\(((?:[^(),]|\((?:[^()]|\([^()]*\))*\))+),((?:[^(),]|\((?:[^()]|\([^()]*\))*\))+)\)/g;
let css = read('style.css');
const light = css.replace(ld, (_, a) => a).replace('color-scheme:light dark', 'color-scheme:light');
if (light.includes('light-dark(')) throw new Error('style.css: light-dark() বদলানো যায়নি');
css = light + '\n@supports (color:light-dark(#fff,#000)){\n' + css + '\n}\n';
write('style.css', css);

/* ফন্ট অ্যাপের ভেতরেই, যাতে ইন্টারনেট ছাড়া চলে */
let fonts = '';
for (const [fam, ws] of [['hind-siliguri', [500, 600, 700]], ['noto-sans-bengali', [400, 500, 600]]]) for (const w of ws) {
  const dir = path.join(here, 'node_modules/@fontsource', fam);
  fonts += fs.readFileSync(path.join(dir, `${w}.css`), 'utf8').replace(/,\s*url\([^)]*\.woff\)\s*format\(['"]woff['"]\)/g, '').replace(/url\(\.\/files\/([^)]+)\)/g, (_, f) => {
    fs.copyFileSync(path.join(dir, 'files', f), path.join(www, 'fonts', f)); return `url(fonts/${f})`;
  });
}
write('fonts.css', fonts);

/* app.js: স্টোরের নিয়মে ডিজিটাল পণ্য (PDF, অনলাইন কোর্স) অ্যাপের ভেতরে বিকাশে বিক্রি করা যায় না।
   তাই অ্যাপে শুধু ছাপা বইয়ের অর্ডার, আর কোর্সে শুধু রেজিস্ট্রেশন ফর্ম। */
let js = read('app.js');
js = swap(js, ' PDF হোয়াটসঅ্যাপে পাঠানো হয়, হার্ড কপি ঠিকানায় পৌঁছে যায়।</p>', ' ছাপা বই আপনার ঠিকানায় পৌঁছে যায়।</p>', 'shop');
js = swap(js, 'টাকা মিলিয়ে দেখে আপনার হোয়াটসঅ্যাপে PDF পাঠিয়ে দেওয়া হবে।', 'টাকা মিলিয়ে দেখে বই আপনার ঠিকানায় পাঠানো হবে।', 'shop');
js = swap(js, 'হোয়াটসঅ্যাপ নাম্বার (এই নাম্বারে বই পাঠানো হবে)', 'হোয়াটসঅ্যাপ নাম্বার', 'shop');
js = swap(js, 'টাকা মিলিয়ে দেখে ${esc(v.phone)} নাম্বারের হোয়াটসঅ্যাপে বই পাঠানো হবে।', 'টাকা মিলিয়ে দেখে বই আপনার ঠিকানায় পাঠানো হবে।', 'shop');
js = swap(js, '<b>পিডিএফ বই: জীববিজ্ঞানের শব্দমূল ও শব্দার্থ</b><span>পার্ট ১ (নবম-দশম) ৫০ টাকা • পার্ট ২ (একাদশ-দ্বাদশ) ৯৯ টাকা • হার্ড কপিও পাওয়া যায়</span>', '<b>ছাপা বই: জীববিজ্ঞানের শব্দমূল ও শব্দার্থ</b><span>পার্ট ১ (নবম-দশম) • পার্ট ২ (একাদশ-দ্বাদশ) • সম্পূর্ণ সংস্করণ</span>', 'vocab');
js = swap(js, '<a class="btn alt" href="${P.pdf}" target="_blank" rel="noopener">নমুনা PDF ডাউনলোড</a>', '', 'preview');
js = swap(js, '<p><b>কোর্স ফি ${c.total} টাকা</b> · অগ্রিম নেই</p>', '', 'reg');
js = swap(js, `'<p><button class="btn ghost" type="button" id="pr">প্রিন্ট বা PDF হিসেবে সংরক্ষণ</button></p>'`, `''`, 'print'); // অ্যাপে প্রিন্ট চলে না
/* রাইবোজোমের অধ্যায়ভিত্তিক শিট: শুধু হার্ড কপি */
const both = "[['pdf', 'PDF'], ['hard', 'হার্ড কপি']]";
if (js.split(both).length !== 3) throw new Error('শিটের PDF/হার্ড কপির তালিকা ২ বার পাওয়ার কথা');
js = js.replaceAll(both, "[['hard', 'হার্ড কপি']]");
js = swap(js, 'প্রতিটি PDF ${bn(b.sheets.pdf)}, হার্ড কপি', 'প্রতিটি হার্ড কপি', 'sheets');
js = swap(js, '<li><span>শিট PDF</span><b>${bn(b.sheets.pdf)} টাকা</b></li>', '', 'sheets');
js = swap(js, 'প্রতিটি শিট PDF ${bn(b.sheets.pdf)}, হার্ড কপি', 'প্রতিটি শিট হার্ড কপি', 'sheets');
const a = js.indexOf('function courseInfo(c) {'), z = js.indexOf('function register(id) {');
if (a < 0 || z < a) throw new Error('courseInfo পাওয়া যায়নি');
js = js.slice(0, a) + `function courseInfo(c) {
  const P = S.reg.plan, two = c.papers.length > 0;
  return \`<div class="plan"><h2>ক্লাস ও পরীক্ষা\${two ? ' (প্রতি পত্রে)' : ''}</h2>
    <div class="facts">\${P.facts.map(([n, l]) => \`<div><b>\${n}</b><span>\${l}</span></div>\`).join('')}</div>
    <p>কোর্সের মেয়াদ: <b>\${two ? 'মোট ৮ মাস (প্রতি পত্র ' + P.duration + ')' : P.duration}</b></p>
    <p class="note">এটি পেইড কোর্স। রেজিস্ট্রেশনের পর শিক্ষক ফোন বা হোয়াটসঅ্যাপে বিস্তারিত জানাবেন। কোর্সের জন্য অ্যাপে কোনো টাকা নেওয়া হয় না।</p></div>\`;
}

` + js.slice(z);
js = swap(js, `<a class="btn ghost" href="\${S.site.portfolio}">পোর্টফোলিও</a>`, '<a class="btn ghost" href="#privacy">গোপনীয়তা নীতি</a>', 'about');
write('app.js', js);

/* index.html */
let html = read('index.html');
html = html.replace(/<meta (property="og:|name="twitter:|name="description")[^>]*>\n/g, '').replace(/<link rel="(canonical|preconnect)"[^>]*>\n/g, '')
  .replace(/<script type="application\/ld\+json">.*?<\/script>\n/s, '').replace(/<link href="https:\/\/fonts[^>]*>/, '<link rel="stylesheet" href="fonts.css">').replace(/\?v=\d+/g, '');
html = swap(html, 'initial-scale=1"', 'initial-scale=1, viewport-fit=cover"', 'index');
html = swap(html, '<link rel="stylesheet" href="style.css">', '<link rel="stylesheet" href="style.css">\n<link rel="stylesheet" href="app.css">', 'index');
html = swap(html, '      <a href="https://simozumdar.github.io">পোর্টফোলিও</a>', '      <a href="#privacy">গোপনীয়তা নীতি</a>', 'index');
html = swap(html, '<script src="app.js"></script>', '<script src="before.js"></script>\n<script src="app.js"></script>\n<script src="after.js"></script>', 'index');
if (/https?:\/\/(?!www\.(youtube|facebook)\.com)/.test(html)) throw new Error('index.html-এ অপ্রত্যাশিত বাইরের লিংক');
write('index.html', html);

fs.copyFileSync(path.join(here, 'src/app.css'), path.join(www, 'app.css'));
fs.copyFileSync(path.join(here, 'src/before.js'), path.join(www, 'before.js'));
const privacy = read('privacy.html').match(/<main>([\s\S]*?)<\/main>/)[1];
buildSync({ entryPoints: [path.join(here, 'src/after.js')], outfile: path.join(www, 'after.js'), bundle: true, format: 'iife', target: 'es2020', define: { PRIVACY_HTML: JSON.stringify(privacy) } });
console.log('www তৈরি হয়েছে');
