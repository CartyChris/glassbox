// Pass 56 end to end: WebOS windows keep running, the dock, the App Store, pop-out in its own window, pointer lock, screensaver,
// Activity Monitor. usage: node p56.mjs <url> [chromium|webkit]
import { chromium, webkit } from 'playwright';
const U = process.argv[2] || 'http://127.0.0.1:8839/GlassBox.html', E = process.argv[3] === 'webkit' ? webkit : chromium;
const b = await E.launch(); const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage();
await ctx.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 200) + ' @ ' + String(e.stack || '').split('\n').slice(0, 3).join(' | ').slice(0, 300)));
await p.goto(U); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active'));
await p.evaluate(() => go('webos')); await p.waitForFunction(() => { const s = document.querySelector('#wos-root .wos-dockb svg'); return s && s.getBoundingClientRect().width > 0; }, null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(300);
const R = {}, ok = {};
// dock icons visible, glass theme by default for a new desktop
R.dock = await p.evaluate(() => { const s = document.querySelector('#wos-root .wos-dockb svg'), r = s && s.getBoundingClientRect();
  return { theme: WOS.theme, glassy: document.querySelector('#wos-root').hasAttribute('data-wglassy'), iconW: r ? Math.round(r.width) : 0,
    first: document.querySelector('#wos-root .wos-dockb').dataset.wicon }; });
ok.dock = R.dock.iconW >= 12 && R.dock.theme === 'liquiddark' && R.dock.glassy && R.dock.first === 'appstore';
// App Store: install a starter app, it opens and runs in a frame that may lock the pointer
R.store = await p.evaluate(async () => { wosOpen('appstore'); await new Promise(r => setTimeout(r, 300));
  document.querySelector('[data-w56tab="apps"]').click(); await new Promise(r => setTimeout(r, 100));
  document.querySelector('[data-w56get="g2048"]').click(); await new Promise(r => setTimeout(r, 300));
  const a = WOS.apps.find(x => x.store56 === 'g2048'); wosOpen(a.id); await new Promise(r => setTimeout(r, 800));
  const f = document.querySelector('#wos-root iframe[data-wapp="' + a.id + '"]');
  return { installed: !!a, frame: !!f, sandbox: f && f.getAttribute('sandbox'), play: !!(f && /data-gb-play56/.test(f.srcdoc)), open: !!(document.querySelector('[data-wopen="' + a.id + '"]')) }; });
ok.store = R.store.installed && R.store.frame && /allow-pointer-lock/.test(R.store.sandbox) && !/allow-same-origin/.test(R.store.sandbox) && R.store.play;
// windows keep running: the same frame element survives opening, minimising and restoring others
R.keep = await p.evaluate(async () => { const a = WOS.apps.find(x => x.store56 === 'g2048'); const f0 = document.querySelector('#wos-root iframe[data-wapp="' + a.id + '"]');
  f0.dataset.mark = 'same'; wosOpen('notes'); wosOpen('calc'); const n = WOS.wins.find(w => w.app === 'notes'); wosMin(n.id); wosMax(n.id); wosClose(n.id);
  const w = WOS.wins.find(x => x.app === a.id); wosMin(w.id); const hidden = document.querySelector('#wos-root [data-w="' + w.id + '"]').hidden;
  w.min = false; saveWos(); wosRender(); await new Promise(r => setTimeout(r, 200));
  const f1 = document.querySelector('#wos-root iframe[data-wapp="' + a.id + '"]'); return { same: f1 && f1.dataset.mark === 'same', hiddenWhenMin: hidden, wins: document.querySelectorAll('#wos-root .wos-win').length }; });
ok.keep = R.keep.same && R.keep.hiddenWhenMin;
// pop-out: a separate window (no opener), and the desktop copy pauses
const before = ctx.pages().length;
const pop = ctx.waitForEvent('page', { timeout: 8000 }).catch(() => null);
await p.evaluate(() => { const a = WOS.apps.find(x => x.store56 === 'g2048'); const w = WOS.wins.find(x => x.app === a.id); document.querySelector('#wos-root [data-wpop="' + w.id + '"]').click(); });
const pp = await pop; await p.waitForTimeout(600);
R.pop = await p.evaluate(() => { const a = WOS.apps.find(x => x.store56 === 'g2048'); const w = WOS.wins.find(x => x.app === a.id);
  return { popped: !!w.popped, frameGone: !document.querySelector('#wos-root iframe[data-wapp="' + a.id + '"]'), placeholder: !!document.querySelector('#wos-root [data-w56back]') }; });
if (pp) { await pp.waitForLoadState('domcontentloaded').catch(() => {}); R.pop.opener = await pp.evaluate(() => window.opener === null).catch(e => 'err ' + e.message);
  R.pop.inner = await pp.evaluate(() => { const f = document.getElementById('fr'); return f ? f.getAttribute('sandbox') : null; }).catch(() => null); R.pop.pages = ctx.pages().length - before; }
ok.pop = R.pop.popped && R.pop.frameGone && R.pop.placeholder && R.pop.opener === true && /allow-pointer-lock/.test(R.pop.inner || '') && !/allow-same-origin/.test(R.pop.inner || '');
await p.evaluate(() => document.querySelector('#wos-root [data-w56back]').click()); await p.waitForTimeout(500);
R.back = await p.evaluate(() => { const a = WOS.apps.find(x => x.store56 === 'g2048'); return !!document.querySelector('#wos-root iframe[data-wapp="' + a.id + '"]'); });
ok.back = R.back;
// dock pin by right-click
R.pin = await p.evaluate(async () => { const icon = document.querySelector('#wos-root .wos-icon[data-wicon="clock"]'); icon.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
  await new Promise(r => setTimeout(r, 100)); [...document.querySelectorAll('.menu59 button')].find(b => /dock/i.test(b.textContent))?.click(); await new Promise(r => setTimeout(r, 150));   // pass 62: a menu, not a silent pin
  return { pinned: (WOS.dock || []).includes('clock'), inDock: !!document.querySelector('#wos-root .wos-dock [data-wicon="clock"]') }; });
ok.pin = R.pin.pinned && R.pin.inDock;
// Linux tab without a session says so
R.linux = await p.evaluate(async () => { document.querySelector('[data-w56tab="linux"]').click(); await new Promise(r => setTimeout(r, 100));
  return { needs: !!document.querySelector('[data-w56lx="htop"]') && /Needs Linux/.test(document.querySelector('[data-w56lx="htop"]').textContent), start: !!document.querySelector('#wos-s56b [data-wopen="linux"]') }; });
ok.linux = R.linux.needs && R.linux.start;
// Activity Monitor measures frames
R.mon = await p.evaluate(async () => { wosOpen('monitor'); await new Promise(r => setTimeout(r, 2300)); return document.getElementById('wos-mfps') && document.getElementById('wos-mfps').textContent; });
ok.mon = /\d+ fps/.test(R.mon || '');
// screensaver preview draws, and stops on the first input
R.saver = await p.evaluate(async () => { wos56SaverStart('bubbles'); await new Promise(r => setTimeout(r, 400)); const on = !!document.querySelector('#wos-root canvas.wos-saver');
  document.querySelector('#wos-root').dispatchEvent(new PointerEvent('pointermove', { bubbles: true })); await new Promise(r => setTimeout(r, 50));
  return { on, off: !document.querySelector('#wos-root canvas.wos-saver') }; });
ok.saver = R.saver.on && R.saver.off;
// glass options apply
R.glass = await p.evaluate(() => { WOS.glass = Object.assign(wos56Glass(), { style: 'frosted', blur: 40, all: true }); WOS.theme = 'win95'; saveWos(); wosRender();
  const r = document.querySelector('#wos-root'); const o = { glassy: r.hasAttribute('data-wglassy'), style: r.getAttribute('data-wgstyle'), blur: r.style.getPropertyValue('--g-blur') };
  WOS.glass.all = false; WOS.theme = 'liquiddark'; saveWos(); wosRender(); return o; });
ok.glass = R.glass.glassy && R.glass.style === 'frosted' && R.glass.blur === '40px';
ok.errors = errs.length === 0;
console.log(JSON.stringify({ R, errs }));
for (const k in ok) console.log((ok[k] ? 'PASS ' : 'FAIL ') + k);
console.log(Object.values(ok).every(Boolean) ? 'PASS p56' : 'FAIL p56');
await b.close();
