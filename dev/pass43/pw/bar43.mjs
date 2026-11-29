// The tab bar, arranged by hand on a phone (WebKit): every editor path, then a reload. usage: node bar43.mjs <url>
import { webkit, chromium } from 'playwright';
const [url, eng = 'webkit'] = process.argv.slice(2);
const b = await (eng === 'chromium' ? chromium : webkit).launch(); const ctx = await b.newContext({ viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true });
  // tests never touch services running on this machine (a real Unsloth Studio on 8888 answers without CORS, which WebKit reports as a page error)
await ctx.route(/:(11434|8791|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 160)));
await p.addInitScript(() => { try { if (!localStorage.getItem('gb.onboarding')) localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
const boot = async () => { await p.goto(url, { waitUntil: 'load' }); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(700); };
await boot();
const O = {};
const H = () => p.evaluate(() => ({ tabs: [...document.querySelectorAll('#dock36 [data-hub39]')].map(x => x.textContent.trim()), slots: hub39Slots().map(s => s.label + ':' + s.views.length) }));
const pick = (sel, val) => p.evaluate(([sel, val]) => { const s = document.querySelector(sel); if (!s) throw new Error('missing ' + sel + ' — hubs: ' + hub39Slots().map(x => x.label + ':' + x.views.length).join(',')); s.value = val; s.dispatchEvent(new Event('change', { bubbles: true })); }, [sel, val]);
const click = sel => p.evaluate(sel => document.querySelector(sel).click(), sel);
// every switched-on section in exactly one tab, and nothing that is not a section
const whole = () => p.evaluate(() => { const vis = hub39Visible(), all = hub39Slots().flatMap(s => s.views); return vis.every(v => all.filter(x => x === v).length === 1) && all.length === vis.length && all.every(Boolean); });
O.start = await H(); O.startWhole = await whole();
await p.evaluate(() => hub43Edit()); await p.waitForTimeout(250);
// 1. a page gets its own tab → 5 tabs, it opens that page directly (no sections row)
await pick('[data-newtab]', 'studio'); await p.waitForTimeout(150);
O.own = await H(); O.ownWhole = await whole();
O.full = await p.evaluate(() => [!document.querySelector('[data-newtab]'), hub43Add(hub39Slots(), 'gen').error || '']);
// 2. rename, and a new icon found by searching
await p.evaluate(() => { const i = document.querySelector('[data-name="0"]'); i.value = 'Talk'; i.dispatchEvent(new Event('change', { bubbles: true })); }); await p.waitForTimeout(120);
await click('[data-iconfor="0"]'); await p.evaluate(() => { const q = document.querySelector('.hub43-q'); q.value = 'pin'; q.dispatchEvent(new Event('input', { bubbles: true })); }); await p.waitForTimeout(150);
O.search = await p.evaluate(() => document.querySelectorAll('[data-seticon]').length);
await click('[data-seticon="0|l:pin"]'); await p.waitForTimeout(150);
O.named = await p.evaluate(() => { const b0 = document.querySelector('#dock36 [data-hub39]'), tp = document.createElement('template'); tp.innerHTML = hub39Ic('l:pin'); return [b0.textContent.trim(), b0.querySelector('svg').innerHTML === tp.content.firstElementChild.innerHTML && tp.content.firstElementChild.innerHTML.length > 20, hub39Slots()[0].icon]; });
// 3. drag the new Studio tab (last) to the front with a real pointer drag on its grip
/* the last card starts below the fold: bring it into view, press its grip, hold it at the top edge until the list has
   scrolled up to the first card, then let go over the first card */
const grip = await p.evaluate(() => { const g = [...document.querySelectorAll('.hub43-card [data-drag-hub]')], last = g[g.length - 1]; last.scrollIntoView({ block: 'end' });
  const a = last.getBoundingClientRect(), m = document.querySelector('.overlay .modal').getBoundingClientRect(); return { x: a.x + a.width / 2, y: a.y + a.height / 2, top: m.top + 20 }; });
await p.mouse.move(grip.x, grip.y); await p.mouse.down();
for (let i = 1; i <= 10; i++) await p.mouse.move(grip.x, grip.y + (grip.top - grip.y) * i / 10);
for (let i = 0; i < 80 && await p.evaluate(() => document.querySelector('.overlay .modal').scrollTop > 0); i++) await p.waitForTimeout(30);
/* let go in the gap that opened at the top (the other cards have slid down to make room) */
const gapY = await p.evaluate(() => { const l = document.querySelector('.hub43-list').getBoundingClientRect(); return l.top + 24; });
await p.mouse.move(grip.x, gapY, { steps: 3 }); await p.mouse.up(); await p.waitForTimeout(200);
O.stillOpen = await p.evaluate(() => !!document.getElementById('hub43'));
O.dragged = await H();
// 4. a page's actions: open first, move to another tab
O.firstBefore = await p.evaluate(() => hub39Slots()[1].views.slice(0, 3));
await pick('[data-vact="1|2"]', 'first'); await p.waitForTimeout(120);
O.firstAfter = await p.evaluate(() => hub39Slots()[1].views.slice(0, 3));
const moved = O.firstAfter[1];
await pick('[data-vact="1|1"]', 'to:2'); await p.waitForTimeout(120);
O.movedTo = await p.evaluate(v => [hub39Slots()[2].views.slice(-1)[0] === v, !hub39Slots()[1].views.includes(v)], moved);
// 5. remove a tab: its pages go next door, nothing lost
await click('[data-hubdel="2"]'); await p.waitForTimeout(150); O.removed = await H(); O.removedWhole = await whole();
// 6. labels: off / selected only
await click('[data-hublabels="none"]'); await p.waitForTimeout(100);
O.labelsOff = await p.evaluate(() => [...document.querySelectorAll('#dock36 button span')].every(s => getComputedStyle(s).display === 'none') && [...document.querySelectorAll('#dock36 button')].every(b => b.getAttribute('aria-label')));
await click('[data-hublabels="active"]'); await p.waitForTimeout(100);
O.labelsActive = await p.evaluate(() => [...document.querySelectorAll('#dock36 button')].map(b => getComputedStyle(b.querySelector('span')).display !== 'none' ? (b.classList.contains('on') ? 'on' : 'SHOWN-OFF') : '-').join(' '));
// 7. what a tab opens: first page, or where you left off
await click('[data-hubopen="first"]'); await p.evaluate(() => closeModal());
O.open = await p.evaluate(async () => { const raf = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  const s = hub39Slots(), h = s.find(x => x.views.length > 2), other = s.find(x => x !== h);
  go(h.views[2]); await raf(); dock39Tap(other.id); await raf(); dock39Tap(h.id); await raf(); const first = currentView();
  HUB39.open = 'last'; go(h.views[2]); await raf(); dock39Tap(other.id); await raf(); dock39Tap(h.id); await raf(); const last = currentView(); HUB39.open = 'first'; hub39Save();
  return [first === h.views[0], last === h.views[2]]; });
// 8. a single-page tab opens its page, with no sections row
O.single = await p.evaluate(async () => { const s = hub39Slots().find(x => x.id === 'p:studio'); if (!s) return 'no studio tab'; dock39Tap(s.id); await new Promise(r => setTimeout(r, 120));
  return [currentView(), document.documentElement.getAttribute('data-sub39')]; });
// 9. it all survives a reload
const saved = await H(); await boot(); O.reload = { before: saved, after: await H(), labels: await p.evaluate(() => [HUB39.labels, HUB39.open, document.documentElement.getAttribute('data-hublabels')]), whole: await whole() };
// 10. presets: section groups, then back to the setup answers
await p.evaluate(() => hub43Edit()); await p.waitForTimeout(200); await click('[data-preset="groups"]'); await p.waitForTimeout(150); O.groups = await H(); O.groupsWhole = await whole();
await click('[data-preset="setup"]'); await p.waitForTimeout(150); O.setup = [await p.evaluate(() => HUB39.auto), await H()];
await b.close(); O.errs = errs;
const ok = O.startWhole && O.own.tabs.length === 5 && O.own.tabs.includes('Studio') && O.ownWhole && O.full[0] && /holds 5 tabs/.test(O.full[1]) &&
  O.search >= 1 && O.named[0] === 'Talk' && O.named[1] && O.named[2] === 'l:pin' && O.dragged.tabs[0] === 'Studio' && O.dragged.tabs[1] === 'Talk' &&
  O.stillOpen && O.firstAfter[0] === O.firstBefore[2] && O.movedTo.every(Boolean) && O.removed.tabs.length === 4 && O.removedWhole && O.labelsOff && O.labelsActive.split(' ').filter(x => x === 'on').length === 1 && !/SHOWN-OFF/.test(O.labelsActive) &&
  O.open.every(Boolean) && O.single[0] === 'studio' && O.single[1] === '0' && JSON.stringify(O.reload.before) === JSON.stringify(O.reload.after) && O.reload.labels.join() === 'active,first,active' && O.reload.whole &&
  O.groups.tabs.length >= 2 && O.groupsWhole && O.setup[0] === true && !errs.length;
console.log(JSON.stringify(O));
console.log(ok ? 'PASS bar (' + eng + '): own-page tab, full at 5, rename, icon search, drag reorder, open-first, move page, remove tab, labels off/selected, open first/last, survives reload, group and setup presets — every section in exactly one tab throughout' : 'FAIL bar');
