// readability of every look, both modes. usage: node aud72.mjs <page.html> <shard>/<of>  (shards are independent)
import { chromium } from 'playwright'; import fs from 'fs';
const [pg = 'GlassBox.html', sh = '0/1'] = process.argv.slice(2), [I, N] = sh.split('/').map(Number), dir = new URL('.', import.meta.url).pathname;
const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
await c.route(u => u.host !== '127.0.0.1:8839', r => r.abort()); const p = await c.newPage();
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
await p.goto('http://127.0.0.1:8839/' + pg); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active'), null, { timeout: 60000 }); await p.waitForTimeout(900);
await p.evaluate(fs.readFileSync(dir + 'audit71-core.js', 'utf8'));
const r = await p.evaluate(async ([I, N]) => {
  const wait = ms => new Promise(r => setTimeout(r, ms)), tabs = [...new Set([...document.querySelectorAll('section.view[id^="view-"]')].map(s => s.id.slice(5)))];
  for (const t of tabs) { try { go(t); } catch (_) {} await wait(25); }
  const s = document.createElement('style'); s.textContent = '*,*::before,*::after{transition:none!important;animation:none!important}'; document.head.appendChild(s);
  const all = []; for (const k of Object.keys(SKIN_PRESETS)) for (const f of [0, 1]) all.push({ skin: k, flip: f }); for (const k of Object.keys(UI_THEMES)) for (const f of [0, 1]) all.push({ theme: k, flip: f });
  const mine = all.filter((_, i) => i % N === I), by = {}; let total = 0;
  for (const o of mine) { skinStock(); skinDisarmBar(); if (o.skin) skinApply(SKIN_PRESETS[o.skin], { confirm: false }); else applyThemePreset(o.theme); if (o.flip) UI.theme = UI.theme === 'dark' ? 'light' : 'dark'; applyUI(); await wait(40);
    const nm = (o.skin || o.theme) + (o.flip ? ' (other side)' : ''); for (const x of [...__audit71({ min: 4.5 }), ...__auditStates71({ min: 4 })].filter(x => !x.dis)) { total++; const k = (x.state || 'rest') + ' ' + x.sig; (by[k] = by[k] || Object.assign({ n: 0, nm }, x)).n++; } }
  return { looks: mine.length, tabs: tabs.length, total, worst: Object.entries(by).sort((a, b) => a[1].ratio - b[1].ratio).slice(0, 14).map(([k, x]) => x.ratio + ' x' + x.n + ' ' + k.slice(-90) + ' "' + x.text + '" ' + x.fg + ' on ' + x.bg + ' @' + x.nm) };
}, [I, N]);
console.log(JSON.stringify(r, null, 1)); await b.close();
