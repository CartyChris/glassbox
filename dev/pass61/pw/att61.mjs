// Attaching Mac apps, iPhone apps, folders and big app zips through the + menu and by drop. usage: node att61.mjs <url> [chromium|webkit]
import { chromium, webkit } from 'playwright';
import { execFileSync } from 'child_process';
import os from 'os'; import path from 'path';
const U = process.argv[2] || 'http://127.0.0.1:8839/GlassBox.html', E = process.argv[3] === 'webkit' ? webkit : chromium;
const D = path.join(process.env.FIX61 || os.tmpdir(), 'fix61');
execFileSync('python3', [path.join(path.dirname(new URL(import.meta.url).pathname), 'fixtures61.py'), D]);
const b = await E.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 860 } });
await ctx.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
await p.goto(U); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(500);
await p.evaluate(() => go('assistant'));
const R = {}, ok = {};
const done = () => p.waitForFunction(() => T40.ctx.length && !T40.ctx.some(a => a.kind === 'busy'), null, { timeout: 60e3 });
const take = () => p.evaluate(() => { const a = T40.ctx.slice(); T40.ctx.length = 0; ctx40Render(); return a.map(x => ({ name: x.name, kind: x.kind, text: x.text })); });
async function pick(row, files) {   // open the + menu row, answer its file chooser
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.evaluate(r => att59Items().find(i => i.l === r).run(), row)]);
  const acc = await fc.element().getAttribute('accept'); await fc.setFiles(files); return acc;
}
// 1. the app row accepts .app, and the menu words say what each row takes
R.words = await p.evaluate(() => att59Items().map(i => i.l + ': ' + i.d));
R.accept = await pick('An app or project', path.join(D, 'Foo.app.zip')); await done(); R.foo = (await take())[0];
const ft = R.foo.text;
ok.menu = /\.app/.test(R.accept) && R.words.some(w => /^Files: .*Mac apps/.test(w)) && R.words.some(w => /^A whole folder:/.test(w));
ok.mac = R.foo.kind === 'app' && R.foo.name === 'Foo.app' && /Mac app: Foo Studio/.test(ft) && /com\.example\.foo/.test(ft) && /3\.4\.1 · build 3401/.test(ft)
  && /macOS 12\.0 or later/.test(ft) && /Apple silicon \+ Intel \(universal\)/.test(ft) && /Electron/.test(ft) && /Sparkle/.test(ft)
  && /Microphone — “Foo listens/.test(ft) && /Apple Events/.test(ft) && /fooproj/.test(ft) && /foo:\/\//.test(ft) && /developer tools/.test(ft)
  && /Foo Helper\.app/.test(ft) && /en, fr, de|de, en, fr|en, de, fr|fr, en, de|fr, de, en|de, fr, en/.test(ft) && /carries a code signature/.test(ft)
  && /electron-updater/.test(ft) && /Read, not run/.test(ft) && !/Base/.test((ft.match(/Languages: .*/) || [''])[0]);
// 2. an iPhone app (.ipa, XML plist)
await pick('An app or project', path.join(D, 'Bar.ipa')); await done(); R.bar = (await take())[0];
ok.ios = R.bar.kind === 'app' && /iPhone\/iPad app: Bar/.test(R.bar.text) && /iOS 17\.0 or later/.test(R.bar.text) && /Runs on: Apple silicon/.test(R.bar.text) && /Camera — “Scan codes/.test(R.bar.text);
// 3. a 260 MB app zip: read from the index (the old 200 MB limit would refuse it), fast
let t0 = Date.now(); await pick('An app or project', path.join(D, 'Big.app.zip')); await done(); R.bigMs = Date.now() - t0; R.big = (await take())[0];
ok.big = R.big.kind === 'app' && /Mac app: Big/.test(R.big.text) && /Runs on: Intel/.test(R.big.text) && /260\.0 MB|26\d\.\d MB/.test(R.big.text) && R.bigMs < 8000;
// 4. an ordinary zip is read as before; a disk image says what to do
await pick('An app or project', path.join(D, 'plain.zip')); await done(); R.plain = (await take())[0];
ok.plain = R.plain.kind === 'zip' && /Files \(/.test(R.plain.text) && /answer = 42/.test(R.plain.text);
await pick('An app or project', path.join(D, 'disk.dmg')); await p.waitForTimeout(800);
R.dmg = await p.evaluate(() => ({ n: T40.ctx.length, toast: (document.getElementById('toast') || {}).textContent || '' }));
ok.dmg = R.dmg.n === 0 && /disk image/.test(R.dmg.toast);
// 5. a whole folder, and an app folder, through the folder row
await pick('A whole folder', path.join(D, 'proj')); await done(); R.proj = (await take())[0];
ok.folder = R.proj.kind === 'folder' && R.proj.name === 'proj' && /README\.md/.test(R.proj.text) && /answer = 42/.test(R.proj.text) && !/node_modules/.test(R.proj.text);
await pick('A whole folder', path.join(D, 'Foo.app')); await done(); R.appDir = (await take())[0];
ok.appFolder = R.appDir.kind === 'app' && /Apple silicon \+ Intel/.test(R.appDir.text) && /Size: /.test(R.appDir.text);
// 6. a drop from Finder arrives as a directory entry: walked, described; plain files still go the usual way
R.drop = await p.evaluate(async () => {
  const mk = (name, t) => typeof t === 'string' ? { isDirectory: false, isFile: true, name, file: (a) => a(new File([t], name)) }
    : { isDirectory: true, isFile: false, name, createReader: () => { let d = false; return { readEntries: cb => { if (d) return cb([]); d = true; cb(Object.entries(t).map(([n, x]) => mk(n, x))); } }; } };
  const dir = mk('Dropped', { 'notes.md': '# hello drop', src: { 'a.py': 'print(7)' }, node_modules: { 'j.js': 'junk' } });
  const used = att61Drop({ items: [{ webkitGetAsEntry: () => dir }] }), plain = att61Drop({ items: [{ webkitGetAsEntry: () => mk('x.txt', 'x') }] });
  await new Promise(r => { const t = setInterval(() => { if (T40.ctx.length && !T40.ctx.some(a => a.kind === 'busy')) { clearInterval(t); r(); } }, 50); });
  const a = T40.ctx.slice(); T40.ctx.length = 0; ctx40Render(); return { used, plain, kind: a[0].kind, text: a[0].text };
});
ok.drop = R.drop.used === true && R.drop.plain === false && R.drop.kind === 'folder' && /hello drop/.test(R.drop.text) && /print\(7\)/.test(R.drop.text) && !/junk/.test(R.drop.text);
ok.clean = !errs.length;
await b.close();
console.log(JSON.stringify({ R: { ...R, foo: R.foo && R.foo.text.slice(0, 900), bar: R.bar && R.bar.text.slice(0, 300), big: R.big && R.big.text.slice(0, 300), proj: undefined, appDir: undefined, plain: undefined }, ok, errs }, null, 1));
const bad = Object.entries(ok).filter(([, v]) => !v).map(([k]) => k);
console.log((bad.length ? 'FAIL att61 ' + bad.join(',') : 'PASS att61') + ' ' + (process.argv[3] || 'chromium'));
