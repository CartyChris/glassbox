// The ⋯ menu: opening it must show the real controls (desktop and phone, both engines), close again, and reopen.
import { chromium, webkit } from 'playwright';
const [url = 'http://127.0.0.1:8839/GlassBox.html', eng = 'chromium', w = '1280'] = process.argv.slice(2);
const b = await (eng === 'webkit' ? webkit : chromium).launch(); const ctx = await b.newContext({ viewport: { width: +w, height: 860 } });
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => { if (!/access control|Load failed|Failed to fetch/.test(e.message)) errs.push(e.message.slice(0, 200)); });   // the app probes local servers; those refusals are expected
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
await p.goto(url); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(1500);
const r = await p.evaluate(async () => { const out = {}; const head = document.querySelector('header.top');
  out.head = [...head.children].map(x => (x.id || x.className || x.tagName) + (x.offsetParent ? '' : '(hidden)'));
  const more = document.getElementById('tb-more'); out.more = !!more; if (!more) return out;
  const open = async () => { more.click(); await new Promise(r => setTimeout(r, 300)); const s = document.getElementById('tb-sheet'), rc = s.getBoundingClientRect();
    return { on: s.classList.contains('on'), kids: [...s.children].map(x => x.id || x.className), h: Math.round(rc.height), visibleKids: [...s.children].filter(x => x.getBoundingClientRect().height > 0).length }; };
  out.first = await open();
  document.body.click(); await new Promise(r => setTimeout(r, 300)); out.closed = !document.getElementById('tb-sheet').classList.contains('on');
  out.second = await open();
  // the owner's sequence: Run the gauntlet from inside the menu, then open the menu again
  window.gauntletQuickRun = () => { window.__ranGauntlet = true; };
  document.getElementById('gauntBtn').click(); await new Promise(r => setTimeout(r, 300));
  out.ran = !!window.__ranGauntlet; out.closedAfterRun = !document.getElementById('tb-sheet').classList.contains('on');
  out.gauntInHeader = !!document.querySelector('header.top > #gauntBtn') && document.getElementById('gauntBtn').getBoundingClientRect().width > 0;
  out.third = await open();
  document.body.click(); await new Promise(r => setTimeout(r, 300));
  // and leaving immersive mode while the sheet is open
  out.fourth = await open(); immersiveSet(true); immersiveSet(false); await new Promise(r => setTimeout(r, 300)); out.fifth = await open();
  return out; });
console.log(JSON.stringify(r)); console.log('errs', JSON.stringify(errs));
const ok = r.first && r.first.on && r.first.visibleKids >= 3 && r.first.h > 60 && r.closed && r.second.visibleKids >= 3 && r.ran && r.closedAfterRun && (+w < 641 || !r.gauntInHeader) && r.third.visibleKids >= 3 && r.fifth.visibleKids >= 3 && !errs.length;
await p.screenshot({ path: process.env.SHOT || '/dev/null' }).catch(() => {});
console.log((ok ? 'PASS' : 'FAIL') + ' menu (' + eng + ' ' + w + ')'); await b.close();
