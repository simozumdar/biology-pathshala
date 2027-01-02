/* ফোনের মাপে অ্যাপের মূল কাজগুলো পরীক্ষা। চালানো: npm run build && npm test
   ফর্মের কোনো অনুরোধ বাইরে যায় না, পরীক্ষায় আটকে দেওয়া হয়। */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(import.meta.dirname, 'www'), shots = process.env.SHOTS;
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', jpg: 'image/jpeg', woff2: 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': T[f.split('.').pop()] || 'text/plain' }); r.end(b); }); }).listen(0);
await new Promise(r => srv.once('listening', r));
const base = `http://localhost:${srv.address().port}/`;
const br = await chromium.launch(), ctx = await br.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const outside = [], errors = [];
await ctx.route(u => !u.href.startsWith(base), r => { outside.push({ url: r.request().url(), body: r.request().postData() }); r.fulfill({ status: 200, body: 'ok' }); });
const p = await ctx.newPage(); p.on('pageerror', e => errors.push(e.message)); p.on('response', r => r.status() === 404 && errors.push('404 ' + r.url()));
const go = async h => { await p.goto(base + '#' + h); await p.waitForTimeout(150); };
const shot = async n => { if (shots) await p.screenshot({ path: `${shots}/${n}.png` }); };
const text = () => p.locator('#app').innerText();
await go('home'); await shot('1-home');
const cssText = fs.readFileSync(path.join(root, 'style.css'), 'utf8').split('@supports (color:light-dark')[0];
assert(!cssText.includes('light-dark(') && cssText.includes('--leaf:#1d6b43'), 'পুরনো WebView-এর রং');
assert.equal(outside.length, 0, 'শুরুতে ইন্টারনেট লাগে না');
const hashes = await p.evaluate(() => ['home', ...BP.classes.map(c => c.id), ...Object.keys(BP.chapters).map(k => 'ch-' + k), 'admission', 'vocab', 'about', 'book', 'atlas', ...Object.keys(BP.previews).map(k => 'prev-' + k), 'reg', 'reg-910', 'reg-1112', 'my', 'privacy']);
for (const h of hashes) {
  await go(h); const t = await text();
  assert(!t.includes('পেজটি পাওয়া যায়নি'), h);
  assert(!/PDF|পিডিএফ/.test(await p.locator('#app').textContent()), `${h}: PDF-এর উল্লেখ`); // textContent: বন্ধ থাকা শিটের তালিকাসহ
  if (h.startsWith('reg')) assert(!t.includes('টাকা') || t.includes('কোনো টাকা নেওয়া হয় না'), h);
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${h}: পাশে বেরিয়ে গেছে`);
}
await go('ch-ssc-02'); await p.click('.savech'); await shot('2-chapter');
const mcq = p.locator('#mcq'); await mcq.locator('.mq').first().locator('.opt').first().click(); await mcq.locator('.submit').click();
await go('my'); await shot('3-my'); let t = await text(); assert(t.includes('জীবকোষ ও টিস্যু') && /\/ [০-৯]+/.test(t), 'ফল জমা');
await go('prev-sj1'); await p.locator('.gal a').first().click(); assert(await p.locator('.zoom img').isVisible()); await p.click('.zoom button'); assert.equal(await p.locator('.zoom').count(), 0);
await go('book'); await shot('4-book');
const [nb, ns] = await p.evaluate(() => [BP.shop.books.length, BP.shop.books.reduce((a, b) => a + (b.sheets?.list.length || 0), 0)]);
assert(nb > 0); assert.equal(await p.locator('input[name=it]').count(), nb + ns); assert.equal(await p.locator('input[name=it][value$=pdf]').count(), 0);
await p.click('[data-sheets=rb]'); await p.waitForTimeout(300); await shot('4b-sheets'); await p.check('input[value=rb-s1-hard]'); assert.equal(await p.locator('#tot').textContent(), '১০০ টাকা'); await p.uncheck('input[value=rb-s1-hard]');
await p.check('input[value=sj1hard]'); assert(await p.locator('textarea[name=address]').isVisible());
for (const [k, v] of Object.entries({ name: 'পরীক্ষা', phone: '01700000000', from: '01700000000', trx: 'TEST123456' })) await p.fill(`#of [name=${k}]`, v);
await p.fill('#of textarea', 'ঢাকা'); await p.click('#of button[type=submit]'); await p.waitForSelector('#ordmsg .ok');
await go('reg-910'); await shot('5-course'); await p.fill('[name=name]', 'পরীক্ষা'); await p.fill('[name=school]', 'স্কুল'); await p.fill('[name=phone]', '01700000000'); await p.click('.regform button'); await p.waitForSelector('#regmsg .ok');
const forms = outside.filter(o => o.url.includes('docs.google.com')); assert.equal(forms.length, 2); assert(forms.every(f => f.url.endsWith('/formResponse')));
assert.equal(outside.filter(o => o.url.includes('wa.me')).length, 2);
assert.deepEqual(errors, []);
await br.close(); srv.close(); console.log(`ঠিক আছে: ${hashes.length}টি পাতা, পরীক্ষা, দুটি ফর্ম`);
