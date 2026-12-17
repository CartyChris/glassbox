// Pass 62: OpenCode's free models with no account, in its window and in the Assistant; its own sign-in. node pw/oc62.mjs [url] [shotdir]   (needs the internet)
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
const U = process.argv[2] || 'http://localhost:8839/GlassBox.html', D = process.argv[3]; const b = await chromium.launch(); let bad = 0; const say = (n, ok, x = '') => { if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + n + ' · ' + String(x).replace(/\s+/g, ' ').replace(/[A-Z0-9]{4}-[A-Z0-9]{4}/g, 'XXXX-XXXX').slice(0, 260)); };
const W = '[data-cli62w="opencode"]';
for (const [name, vp] of [['desktop', { viewport: { width: 1300, height: 850 } }], ['phone', { viewport: { width: 420, height: 912 }, hasTouch: true, isMobile: true }]]) {
  const c = await b.newContext(vp); await c.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort()); const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', '{"done":true}'); } catch (_) {} }); await p.goto(U); await p.waitForFunction(() => window.__gb); await p.waitForTimeout(800);
  const text = () => p.evaluate(W => { const t = CLI62.T.get(document.querySelector(W)); if (!t) return ''; const B = t.x.buffer.active; let s = ''; for (let i = 0; i < B.length; i++) s += B.getLine(i).translateToString(true) + '\n'; return s.trim(); }, W);
  const wait = async (f, s) => { const t0 = Date.now(); while (Date.now() - t0 < s * 1000) { if (await f()) return Math.round((Date.now() - t0) / 1000); await p.waitForTimeout(1000); } return 0; };
  await p.evaluate(() => { UK46.distro = 'alpine'; go('home'); homeRender42(); }); await p.click('[data-homefn="oc62"]'); await p.waitForSelector(W);
  say(name + ': Home opens it on DeepSeek V4.1 Flash', await p.$eval(W + ' select', s => s.value) === 'deepseek-v4.1-flash-free');
  say(name + ': the bar fits', await p.$eval(W, w => [...w.querySelectorAll('.cli62-bar>*')].every(e => e.getBoundingClientRect().right <= innerWidth + 1)));
  await p.click(W + ' [data-cli62="start"]'); let s = await wait(async () => /Ask anything/.test(await text()), 240); say(name + ': starts with no account', s, s + ' s');
  await p.evaluate(W => { CLI62.T.get(document.querySelector(W)).x.input('What is 6 times 7? Answer with the number only.', true); }, W); await wait(async () => /Free · OpenCode/.test(await text()), 60); await p.evaluate(W => CLI62.T.get(document.querySelector(W)).x.input('\r', true), W);
  s = await wait(async () => /only\.[\s\S]*42/.test(await text()), 120); say(name + ': answers in its window', s, s + ' s' + (s ? '' : (await text()).slice(-600))); if (D) await p.screenshot({ path: D + '/oc-' + name + '.png' });
  await p.click(W + ' [data-cli62="login"]'); s = await wait(() => p.$(W + ' .cli62-link'), 150); const h = s && await p.$eval(W + ' .cli62-link', a => a.href);
  say(name + ': sign-in gives a button to OpenCode’s own page', /^https:\/\/opencode\.ai\/console\/device\?user_code=[A-Z0-9-]+&client_id=opencode-cli$/.test(h), s + ' s' + (s ? '' : (await text()).slice(-400) + ' | ' + await p.evaluate(W => JSON.stringify([CLI62.T.get(document.querySelector(W))._enter, document.querySelector(W + ' .cli62-st').textContent]), W))); if (D) await p.screenshot({ path: D + '/oc-login-' + name + '.png' });
  if (name === 'desktop') { await p.click(W + ' [data-cli62="chat"]'); await wait(() => p.evaluate(() => !!document.querySelector('#view-assistant.active')), 60); await p.evaluate(() => { asstSend('What is 6 times 7? Answer with the number only.'); });
    s = await wait(() => p.evaluate(() => { const m = achat().msgs; return m.length > 1 && /42/.test(m[m.length - 1].content) && m[m.length - 1].role === 'assistant'; }), 180); say('the Assistant answers with it', s, s + ' s · ' + await p.evaluate(() => achat().model + ' · ' + JSON.stringify(achat().msgs.slice(-1)[0]).slice(0, 300)));
    say('the free models are in the model lists', await p.evaluate(() => CATALOG.filter(m => /^unkernel\/opencode:/.test(m.id)).length) >= 5); }
  say(name + ': no page errors', !errs.length, errs.join(' | ')); await c.close(); }
await b.close(); process.exit(bad ? 1 : 0);
