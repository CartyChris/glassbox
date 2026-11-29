// Interface: Home, sidebar tools, and every earlier look, theme and layout still selectable. usage: node ui42.mjs <url> [shotsDir]
import { chromium, webkit } from 'playwright'; import fs from 'node:fs';
const [url, shots] = process.argv.slice(2); if (shots) fs.mkdirSync(shots, { recursive: true });
const init = () => { try { if (!localStorage.getItem('gb.onboarding')) localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} };
const out = {}, errs = [];
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  // tests never touch services running on this machine (a real Unsloth Studio on 8888 answers without CORS, which WebKit reports as a page error)
await ctx.route(/:(11434|8791|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort()); const p = await ctx.newPage();
p.on('pageerror', e => errs.push(e.message.slice(0, 200))); await p.addInitScript(init);
const boot = async pg => { await pg.goto(url, { waitUntil: 'load' }); await pg.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await pg.waitForTimeout(900); };
await boot(p);
Object.assign(out, await p.evaluate(async () => {
  const o = {}, sleep = ms => new Promise(r => setTimeout(r, ms)), real = streamComplete;
  o.landing = currentView();
  const h = document.getElementById('home-panel'); o.home = [!!h.querySelector('#home-input'), h.querySelectorAll('.home42-q').length, h.querySelectorAll('.home42-r').length, h.querySelectorAll('[data-homemode]').length];
  // the composer starts real work in the chosen mode
  let asked = null; streamComplete = async o2 => { asked = (asked || '') + JSON.stringify(o2.messages); return { content: 'ok', cost: 0, model: o2.model }; };
  try { h.querySelector('[data-homemode="chat"]').click(); document.getElementById('home-input').value = 'Summarise my week'; document.getElementById('home-send').click(); for (let i = 0; i < 200 && asked === null; i++) await sleep(100); } finally { await sleep(300); streamComplete = real; }
  o.composer = [currentView(), /Summarise my week/.test(String(asked)), ASST.mode];
  // sidebar: filter, pin, recents
  go('home'); await sleep(200);
  const q = document.getElementById('side42-q'), vis = () => [...document.querySelectorAll('#tabs .tab[data-view]')].filter(t => t.offsetParent !== null).length, all = vis();
  q.value = 'term'; q.dispatchEvent(new Event('input', { bubbles: true })); await sleep(150); const few = vis(), names = [...document.querySelectorAll('#tabs .tab[data-view]')].filter(t => t.offsetParent !== null).map(t => t.dataset.view);
  q.value = ''; q.dispatchEvent(new Event('input', { bubbles: true })); await sleep(150); o.filter = [all, few, names.includes('terminal'), vis() === all];
  go('studio'); await sleep(200); document.getElementById('side42-pin').click(); await sleep(150); go('office'); await sleep(200);
  o.pins = [(UI.pins42 || []).join(), !!document.querySelector('#side42-chips [data-side42go="studio"]'), HOME42.recent.slice(0, 2).join()];
  // every effect, every tab position and every built-in theme applies without error and can be put back
  const fx0 = UI.fx, pos0 = UI.tabPos, res = { fx: [], pos: [], skins: 0, skinFail: [] };
  for (const f of Object.keys(UI_FX)) { UI.fx = f; try { applyUI(); res.fx.push(f + ':' + (document.documentElement.getAttribute('data-fx') || '')); } catch (e) { res.fx.push(f + ':ERR ' + e.message); } await sleep(40); }
  UI.fx = fx0; applyUI();
  for (const t of TABPOS) { UI.tabPos = t; try { applyUI(); res.pos.push(t + ':' + shellMode36(innerWidth, t) + ':' + (document.querySelector('#tabs .tab[data-view]') ? 'ok' : 'none')); } catch (e) { res.pos.push(t + ':ERR ' + e.message); } await sleep(60); }
  UI.tabPos = pos0; applyUI();
  for (const [k, s] of Object.entries(SKIN_PRESETS)) { try { skinApply(Object.assign({ name: k }, s), {}); res.skins++; } catch (e) { res.skinFail.push(k + ': ' + e.message); } await sleep(20); }
  const back = (SKIN.history || [])[SKIN.history.length - 1]; if (back) { skinRestore((SKIN.history || [])[0]); }
  o.looks = res; o.fxNames = Object.keys(UI_FX).join(); o.overflow = document.documentElement.scrollWidth > innerWidth + 1;
  return o;
}));
// pins survive a reload
await boot(p); out.pinsAfterReload = await p.evaluate(() => [(UI.pins42 || []).join(), !!document.querySelector('#side42-chips [data-side42go="studio"]')]);
if (shots) { for (const v of ['home', 'upgrade', 'nod', 'assistant', 'models']) { await p.evaluate(v => go(v), v); await p.waitForTimeout(500); await p.screenshot({ path: shots + '/desk-' + v + '.png' }); }
  for (const f of ['jet', 'contrast']) { await p.evaluate(f => { UI.fx = f; applyUI(); go('home'); }, f); await p.waitForTimeout(500); await p.screenshot({ path: shots + '/desk-home-' + f + '.png' }); }
  await p.evaluate(() => { UI.fx = 'glass'; applyUI(); document.documentElement.setAttribute('data-theme', 'light'); settings.theme = 'light'; try { applyTheme && applyTheme(); } catch (_) {} go('home'); }); await p.waitForTimeout(500); await p.screenshot({ path: shots + '/desk-home-light.png' }); }
// phone: tab bar of four hubs and the Classic switch are still there; Home fits
const ph = await (await webkit.launch()).newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }); await ph.route(/:(11434|8791|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort()); const pp = await ph.newPage();
pp.on('pageerror', e => errs.push('phone: ' + e.message.slice(0, 200))); await pp.addInitScript(init); await boot(pp);
out.phone = await pp.evaluate(async () => { const sleep = ms => new Promise(r => setTimeout(r, ms));
  const o = { landing: currentView(), shell: shellMode36(innerWidth, UI.tabPos), hubs: document.querySelectorAll('#hub39 [data-hub], .hub39 [data-hub], [data-hub39]').length, mode: HUB39.mode, overflow: document.documentElement.scrollWidth > innerWidth + 1 };
  const before = HUB39.mode; try { hub39SetMode ? hub39SetMode('classic') : (HUB39.mode = 'classic', applyUI()); } catch (e) { o.classicErr = e.message; } await sleep(300); o.classic = [HUB39.mode, document.documentElement.scrollWidth > innerWidth + 1];
  try { hub39SetMode ? hub39SetMode(before) : (HUB39.mode = before, applyUI()); } catch (_) {} await sleep(200); o.backTo = HUB39.mode; return o; });
if (shots) { for (const v of ['home', 'upgrade', 'nod']) { await pp.evaluate(v => go(v), v); await pp.waitForTimeout(600); await pp.screenshot({ path: shots + '/phone-' + v + '.png' }); } }
await b.close(); await ph.browser().close();
const L = out.looks, ok = out.landing === 'home' && out.home[0] && out.home[1] >= 4 && out.home[2] >= 4 && out.home[3] === 3 && out.composer[0] === 'assistant' && out.composer[1] && out.composer[2] === 'chat' &&
  out.filter[1] > 0 && out.filter[1] < out.filter[0] && out.filter[2] && out.filter[3] && out.pins[0] === 'studio' && out.pins[1] && out.pinsAfterReload[0] === 'studio' && out.pinsAfterReload[1] &&
  ['none', 'living', 'glass', 'frost', 'neon', 'soft', 'aurora', 'crt', 'jet', 'contrast'].every(f => out.fxNames.split(',').includes(f)) && L.fx.every(x => !/ERR/.test(x)) && L.pos.length === 5 && L.pos.every(x => /:ok$/.test(x)) && L.skins >= 6 && !L.skinFail.length &&
  !out.overflow && out.phone.landing === 'home' && out.phone.shell === 'dock' && !out.phone.overflow && out.phone.classic[0] === 'classic' && !out.phone.classic[1] && !errs.length;
out.errs = errs; console.log(JSON.stringify(out));
console.log(ok ? 'PASS ui: Home is the landing page and starts work; sidebar filter and pins (persisting); ' + L.fx.length + ' effects, 5 tab positions, ' + L.skins + ' themes all apply; phone tab bar and Classic still switch' : 'FAIL ui');
