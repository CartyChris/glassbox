// Pass 62: Claude Code and Codex open as WebOS windows with real terminals in the in-tab Linux. node pw/cli62.mjs [url] [shotdir]
import { createRequire } from 'module'; const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8839/GlassBox.html', D = process.argv[3];
const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 1300, height: 850 } }); await c.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
await p.goto(U); await p.waitForFunction(() => window.__gb); await p.waitForTimeout(600); await p.evaluate(() => { UK46.distro = 'alpine'; UK46.persist = true; go('webos'); }); await p.waitForTimeout(600);
const text = k => p.evaluate(k => { const w = document.querySelector(`[data-cli62w="${k}"]`), t = w && CLI62.T.get(w); if (!t) return 'no terminal: ' + (w && w.querySelector('.cli62-st').textContent); const B = t.x.buffer.active; let s = ''; for (let i = 0; i < B.length; i++) s += B.getLine(i).translateToString(true) + '\n'; return s.replace(/\n{2,}/g, '\n'); }, k);
const wait = async (k, re, s) => { for (let i = 0; i < s; i++) { const t = await text(k); if (re.test(t)) return [true, i, t]; await p.waitForTimeout(1000); } return [false, s, await text(k)]; };
let bad = 0; const say = (n, ok, x) => { if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + n + ' · ' + x); };
for (const [app, k, mode, re] of [['claudecode', 'claude', 'gb', /text style|Welcome|trust|Try "/i], ['codexcli', 'codex', 'start', /Sign in with ChatGPT/i]]) {
  await p.evaluate(a => wosOpen(a), app); await p.waitForTimeout(400);
  await p.click(`[data-cli62w="${k}"] [data-cli62="${mode}"]`); const [ok, s, t] = await wait(k, re, 150); await p.waitForTimeout(5000);
  const full = await text(k); say(k + ' runs in its window', ok && !/Install failed|not found/.test(full), s + 's · ' + full.trim().split('\n').slice(-12).join(' ⏎ ').slice(0, 600)); if (D) await p.screenshot({ path: D + '/cli-' + k + '.png' }); }
// the desktop's Linux icon is a terminal on the same Linux, and an installer stub does not count as an installed CLI
await p.evaluate(() => wosOpen('linux')); await p.waitForTimeout(400); await p.click('[data-cli62w="shell"] [data-cli62="start"]'); await p.waitForTimeout(2500);
await p.evaluate(() => CLI62.T.get(document.querySelector('[data-cli62w="shell"]')).x.input('ls ~/.local/bin | tr "\\n" "," ; echo same-linux\r', true)); const [sh, , st] = await wait('shell', /,same-linux/, 20); say('the Linux window shares that Linux', sh && /codex/.test(st), st.trim().split('\n').slice(-2).join(' ⏎ '));
const det = await p.evaluate(() => uk46Detect()); say('only installed CLIs are listed as models', det.includes('codex') && !det.includes('opencode'), det.join());
const n = await p.evaluate(() => { WOS.wins.filter(w => !w.closed).forEach(w => wosClose(w.id)); return CLI62.T.size; }); say('closing the windows ends the terminals', n === 0, n + ' left');
say('no page errors', !errs.length, errs.join(' | ').slice(0, 300)); await b.close(); process.exit(bad ? 1 : 0);
