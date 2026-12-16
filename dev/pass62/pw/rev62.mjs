// The pass-62 review findings F7-F15, each as a check that fails if it comes back. node pw/rev62.mjs [url]
import { chromium } from 'playwright';
const U = process.argv[2] || 'http://localhost:8839/GlassBox.html'; let bad = 0;
const say = (n, ok, x = '') => { if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + n + ' · ' + (typeof x === 'string' ? x : JSON.stringify(x))); };
const b = await chromium.launch();
const open = async (o, ctx) => { const c = ctx || await b.newContext(o); if (!ctx) await c.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort()); const p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message.slice(0, 200)));
  await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', '{"done":true}'); localStorage.setItem('gb.wos56news', 'true'); } catch (_) {} }); await p.goto(U); await p.waitForFunction(() => window.__gb); await p.waitForTimeout(800); return p; };
{ const p = await open({ viewport: { width: 1280, height: 850 } });
  await p.evaluate(() => go(document.querySelector('#prov-list').closest('.view').id.slice(5))); await p.waitForTimeout(500);
  let r = await p.evaluate(async () => { const el = document.querySelector('#prov-list [data-on]:not(:checked)'), n = el.closest('#prov-list>*').querySelector('b').textContent; el.click(); await new Promise(r => setTimeout(r, 300)); const d = [...document.querySelectorAll('#prov-list>*')].find(x => x.querySelector('b').textContent === n); return [n, !!d.querySelector('[data-key]').offsetParent]; });
  say('F7 switching a provider on shows its key field', r[1], r);
  r = await p.evaluate(async () => { document.querySelector('#prov-add').click(); await new Promise(r => setTimeout(r, 900)); const d = document.querySelector('#prov-list').lastElementChild, q = d.getBoundingClientRect(); return [!!d.querySelector('[data-base]').offsetParent, q.top < innerHeight && q.bottom > 0]; });
  say('F7 a new provider opens and is in view', r[0] && r[1], r);
  r = await p.evaluate(async () => { const L = document.querySelector('#prov-list'), nm = L.lastElementChild.querySelector('b').textContent, f = () => [...L.children].filter(d => !d.classList.contains('ui62-fold')).map(d => d.querySelector('b').textContent); const a = f(); PROVIDERS.splice(PROVIDERS.findIndex(p => !p.on), 1); renderProviders(); await new Promise(r => setTimeout(r, 150)); const z = f(); return [a, z, z.includes(nm)]; });
  say('F7 removing a provider keeps the right ones open', r[2] && r[0].join() === r[1].join(), r);
  r = await p.evaluate(async () => { const w = () => new Promise(r => setTimeout(r, 120)); go(document.querySelector('#skill-list').closest('.view').id.slice(5)); SKILLS[SKILLS.length - 1].on = true; renderSkills(); await w(); const l = () => document.querySelector('#skill-list').lastElementChild, a = !!l().offsetParent; l().querySelector('[data-on]').click(); await w(); return [a, !!l().offsetParent]; });
  say('F8 a skill switched off stays where it was', r[0] && r[1], r);
  await p.evaluate(() => go('settings')); await p.waitForTimeout(700); await p.focus('#toc62'); await p.keyboard.press('Enter'); await p.waitForTimeout(150); for (const k of ['ArrowDown', 'ArrowDown', 'Enter']) await p.keyboard.press(k); await p.waitForTimeout(900);
  r = await p.evaluate(() => [document.activeElement.tagName, document.activeElement.textContent.slice(0, 40), document.querySelector('.view.active').scrollTop]); say('F9 the jump list moves focus to the heading', r[0] !== 'BODY' && r[2] > 0, r);
  r = await p.evaluate(() => { go('office'); const a = document.querySelector('.ofw-page') || Object.assign(document.createElement('div'), { className: 'ofw-page' }); if (!a.parentNode) document.querySelector('#view-office').append(a); const d = document.createElement('p'); d.style.fontSize = '9px'; d.textContent = 'x'; d.setAttribute('style', 'font-size:9px'); a.append(d); const s = getComputedStyle(d).fontSize; d.remove(); return s; }); say('F10 a document keeps its own small text', r === '9px', r);
  r = await p.evaluate(() => { openPalette(); const q = document.querySelector('#pal-q'); q.value = 'webos'; q.oninput(); const row = document.querySelectorAll('#pal-list .palrow')[1]; row.onmouseenter(); const kept = row.isConnected && row.classList.contains('sel') && document.querySelectorAll('#pal-list .sel').length === 1; document.querySelector('#pal-list .palrow').onclick(); return [kept, document.querySelector('.view.active').id]; });
  say('search: touching a result does not rebuild the list (iOS drops the tap), and it opens', r[0] && r[1] === 'view-webos', r);
  say('desktop: no page errors', !p.errs.length, p.errs); await p.context().close(); }
for (const [nm, vp] of [['portrait', { width: 420, height: 912 }], ['landscape', { width: 912, height: 420 }]]) {
  const p = await open({ viewport: vp, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); await p.evaluate(() => go('webos')); await p.waitForTimeout(800);
  const cdp = await p.context().newCDPSession(p), T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
  const e = await p.evaluate(() => { const d = document.querySelector('#wos-desk').getBoundingClientRect(); for (let y = Math.min(d.bottom, innerHeight) - 60; y > d.top + 20; y -= 15) for (let x = d.right - 20; x > d.left + 10; x -= 15) { const el = document.elementFromPoint(x, y); if (el && wos62Empty(el)) return { x, y }; } return null; });
  if (!e) { say(nm + ': there is empty desktop', false); continue; }
  if (nm === 'landscape') { await T('touchStart', [e]); for (let i = 1; i <= 10; i++) { await T('touchMove', [{ x: e.x - 1, y: e.y - i * 18 }]); await p.waitForTimeout(16); } await T('touchEnd', []); await p.waitForTimeout(500);
    const r = await p.evaluate(() => { const v = document.querySelector('#view-webos'); return [v.scrollTop, v.scrollHeight - v.clientHeight]; }); say('F11 landscape: a swipe on the desktop reaches its dock', r[1] < 5 || r[0] > 40, r); }
  else { const ic = await p.evaluate(() => { const q = document.querySelector('.wos-icon[data-wicon="notes"]').getBoundingClientRect(); return [q.left + q.width / 2, q.top + 30]; });
    await T('touchStart', [e]); for (let i = 1; i <= 6; i++) await T('touchMove', [{ x: e.x - i * 6, y: e.y - i * 3 }]); await T('touchEnd', []); await p.waitForTimeout(120); await p.touchscreen.tap(...ic); await p.waitForTimeout(400);
    let r = await p.evaluate(() => WOS.wins.filter(w => !w.closed).map(w => w.app)); say('F12 a tap right after drawing a box still opens', r.includes('notes'), r);
    r = await p.evaluate(async () => { WOS.wins = []; wosRender(); wosOpen('claudecode'); await new Promise(r => setTimeout(r, 400)); const w = document.querySelector('.wos-win').getBoundingClientRect(), d = document.querySelector('#wos-desk').getBoundingClientRect(); return [w.left, w.right, d.left, d.right].map(Math.round); }); say('F14 a terminal window fits the phone', r[0] >= r[2] - 1 && r[1] <= r[3] + 1, r); }
  say(nm + ': no page errors', !p.errs.length, p.errs); await p.context().close(); }
{ const p = await open({ viewport: { width: 1200, height: 800 } }); await p.evaluate(async () => { UK46.persist = true; await uk46Boot(); });
  const q = await open(null, p.context()); await q.evaluate(() => { go('webos'); wosOpen('linux'); document.querySelector('.cli62 [data-cli62=start]').click(); });
  const r = await q.waitForFunction(() => { const w = document.querySelector('.cli62'); return UK.vm && w && /saved disk|not kept|lost/i.test(w.innerText) ? w.innerText.replace(/\s+/g, ' ').slice(0, 200) : null; }, null, { timeout: 60000 }).then(h => h.jsonValue(), () => null);
  say('F15 a second tab says its Linux is not the saved one', !!r, r || await q.evaluate(() => [UK.diskShared, (document.querySelector('.cli62') || {}).innerText])); }
await b.close(); process.exit(bad ? 1 : 0);
