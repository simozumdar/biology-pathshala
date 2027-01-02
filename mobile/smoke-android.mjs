/* আসল Android WebView-এর ভেতরে অ্যাপ ঠিকমতো চলছে কি না দেখে (ইন্টারনেট বন্ধ রেখে)।
   uiautomator সব সময় WebView-এর লেখা পায় না, তাই ডিবাগ বিল্ডের DevTools সংযোগ দিয়ে দেখা হয়। */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
const adb = (...a) => execFileSync('adb', a, { encoding: 'utf8' }).trim();
const wait = ms => new Promise(r => setTimeout(r, ms));
const until = async (what, fn, n = 40) => { let last; for (let i = 0; i < n; i++) { try { const v = await fn(); if (v) return v; } catch (e) { last = e; } await wait(1000); } throw new Error(`${what} হয়নি ${last?.message || ''}`); };

const socket = await until('WebView চালু', () => adb('shell', 'cat /proc/net/unix').match(/webview_devtools_remote_\d+/)?.[0]);
adb('forward', 'tcp:9333', `localabstract:${socket}`);
const page = await until('পাতা', async () => (await (await fetch('http://localhost:9333/json')).json()).find(t => t.type === 'page' && t.url.startsWith('https://localhost')));
const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
let n = 0; const waiting = {}, errors = [];
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errors.push(JSON.stringify(m.params.exceptionDetails).slice(0, 400)); waiting[m.id]?.(m); };
const cdp = (method, params = {}) => new Promise((ok, no) => { waiting[++n] = ok; setTimeout(() => no(new Error('সময় শেষ: ' + method)), 20000); ws.send(JSON.stringify({ id: n, method, params })); });
/* userGesture: আঙুলের চাপ ছাড়া খোলা পাতা Chrome ব্যাক বোতামে বাদ দেয় */
const js = async x => { const r = await cdp('Runtime.evaluate', { userGesture: true, expression: x, returnByValue: true, awaitPromise: true }); assert(!r.result.exceptionDetails, JSON.stringify(r.result.exceptionDetails)); return r.result.result.value; };
const shot = async name => { const r = await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 35 }); fs.writeFileSync(`screens/${name}.jpg`, Buffer.from(r.result.data, 'base64')); console.log(`SHOT ${name} ${r.result.data}`); };

await cdp('Runtime.enable');
await until('অ্যাপ আঁকা', () => js(`document.querySelectorAll('.tabs a').length === 5`));
const info = await js(`(() => { const css = (s, p) => getComputedStyle(document.querySelector(s))[p]; return { ua: navigator.userAgent.match(/Chrome\\/[\\d.]+/)[0], native: Capacitor.isNativePlatform(), h1: document.querySelector('h1').textContent, hero: css('.hero', 'backgroundColor'), top: css('.top', 'paddingTop'), tabs: css('.tabs', 'paddingBottom'), chapters: Object.keys(BP.chapters).length, wide: document.documentElement.scrollWidth > innerWidth }; })()`);
console.log(info);
assert(info.native && info.h1 === 'বায়োলজি পাঠশালা' && info.chapters === 38 && !info.wide);
assert.notEqual(info.hero, 'rgba(0, 0, 0, 0)', 'রং আসেনি');
await wait(1500); await shot('home');
for (const h of ['ch-hsc1-01', 'book']) { await js(`(() => { const a = document.createElement('a'); a.href = '#${h}'; document.body.append(a); a.click(); a.remove(); })()`); await wait(1500); assert.notEqual(await js(`document.querySelector('h1').textContent`), info.h1); await shot(h); }
/* ব্যাক চাপার আগে অ্যাপের জানালাই সামনে আছে কি না দেখে; সদ্য চালু এমুলেটরে সিস্টেমের জানালা সামনে থাকলে চাপ অ্যাপে পৌঁছায় না */
const focus = () => adb('shell', 'dumpsys', 'window').match(/mCurrentFocus=.*/)?.[0] || 'mCurrentFocus নেই';
const back = async () => { await until('অ্যাপ সামনে', () => { const f = focus(); if (!f.includes('com.biologypathshala.app')) throw new Error(f); return true; }, 20); adb('shell', 'input', 'keyevent', '4'); };
assert(await js(`document.images.length > 0 && [...document.images].slice(0, 2).every(i => i.naturalWidth > 0)`), 'ছবি আসেনি');
await back(); await until('ব্যাক বোতামে আগের পাতা', () => js(`location.hash === '#ch-hsc1-01'`), 10);
await back(); await until('ব্যাক বোতামে হোম', () => js(`['', '#home'].includes(location.hash)`), 10);
assert.deepEqual(errors, []);
await back(); await until('হোমে ব্যাক চাপলে অ্যাপ বন্ধ', () => !/ResumedActivity.*biologypathshala/.test(adb('shell', 'dumpsys', 'activity', 'activities')), 10);
if (!process.exitCode) console.log('Android-এ অ্যাপ ঠিকমতো চলেছে'); process.exit(0);
