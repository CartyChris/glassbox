// Platforms + OpenRouter sign-in (PKCE). usage: node plat42.mjs <url>
import { chromium } from 'playwright'; import crypto from 'node:crypto'; import { fakePlatform } from './srv42.mjs';
const [url] = process.argv.slice(2), KEY = 'plat-test-key-123';
const srv = await fakePlatform(8843, KEY);
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
const init = () => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} };
const out = {}; const errs = [];
try {
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message.slice(0, 200))); await p.addInitScript(init);
  await p.goto(url, { waitUntil: 'load' }); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(600);
  Object.assign(out, await p.evaluate(async ({ KEY }) => {
    const o = {}, m = providerById('meta');
    o.preset = [!!m, m && m.base, m && m.on, m && m.key === ''];
    o.noKeyRoute = !!providerFor('meta/muse-spark-1.1');
    m.base = 'http://127.0.0.1:8843/v1'; m.on = true; m.key = 'wrong';
    const bad = await syncProviderModels(m, { quiet: true }); o.wrongKey = bad.ok;
    m.key = KEY; const good = await syncProviderModels(m, { quiet: true }); o.sync = [good.ok, (m.models || []).join('+')];
    o.route = !!providerFor('meta/muse-spark-1.1');
    const acc = await streamComplete({ model: 'meta/muse-spark-1.1', maxTokens: 40, messages: [{ role: 'user', content: 'hi' }] }, null, null, 'plat test'); o.answer = acc.content;
    o.seen = await (await fetch('http://127.0.0.1:8843/_seen')).json();
    o.rfc7636 = await pkceChallenge42('dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk');
    go('models'); await new Promise(r => setTimeout(r, 400));
    const host = document.getElementById('plat42'); o.card = [!!host, host ? /Muse/.test(host.innerText) : false, host ? /OpenRouter/.test(host.innerText) : false, host ? [...host.querySelectorAll('input')].every(i => i.type === 'password' || !/key/i.test(i.id + i.placeholder)) : false];
    return o;
  }, { KEY }));
  // sign-in, step 1: the browser is sent to OpenRouter with a hashed challenge and this page as the callback
  let authUrl = ''; await p.route('https://openrouter.ai/auth**', route => { authUrl = route.request().url(); route.fulfill({ status: 200, contentType: 'text/html', body: '<title>auth</title>' }); });
  await Promise.all([p.waitForURL(/openrouter\.ai\/auth/), p.evaluate(() => { orSignIn42(); })]);
  const au = new URL(authUrl); out.auth = [au.searchParams.get('callback_url'), au.searchParams.get('code_challenge_method'), (au.searchParams.get('code_challenge') || '').length, [...au.searchParams.keys()].sort().join('+')];
  // step 2: OpenRouter sends the browser back with ?code=…; the page exchanges it (with the verifier it kept) for a key
  let exchange = null; await p.route('https://openrouter.ai/api/v1/auth/keys', route => { exchange = JSON.parse(route.request().postData() || '{}'); route.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ key: 'sk-or-v1-test-from-signin' }) }); });
  await p.goto(url + '?code=abc123', { waitUntil: 'load' }); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(1500);
  out.exchange = exchange ? [exchange.code, exchange.code_challenge_method, crypto.createHash('sha256').update(exchange.code_verifier || '').digest('base64url') === au.searchParams.get('code_challenge'), (exchange.code_verifier || '').length >= 43] : null;
  out.after = await p.evaluate(() => [JSON.parse(localStorage.getItem('gb.key') || '""') === 'sk-or-v1-test-from-signin', location.search, sessionStorage.getItem('or42v'), canRunAnything({ apiKey: JSON.parse(localStorage.getItem('gb.key') || '""'), providers: [] }).how]);
  // a code with no verifier in this tab is ignored (someone else's link cannot plant a key)
  const p2 = await ctx.newPage(); await p2.addInitScript(init); let hit = false; await p2.route('https://openrouter.ai/api/v1/auth/keys', r => { hit = true; r.abort(); });
  await p2.evaluate(() => 0).catch(() => {}); await p2.goto(url + '?code=planted', { waitUntil: 'load' }); await p2.waitForTimeout(1500); out.planted = hit;
} finally { await b.close(); srv.close(); }
const ok = out.preset[0] && out.preset[1] === 'https://api.meta.ai/v1' && out.preset[3] && out.noKeyRoute === false && out.wrongKey === false && out.sync[0] === true && /muse-spark-1\.1/.test(out.sync[1]) && out.route &&
  out.answer === 'hello from muse' && out.seen.some(s => s.model === 'muse-spark-1.1') && out.rfc7636 === 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM' && out.card[0] && out.card[1] && out.card[2] &&
  out.auth[0] === url && out.auth[1] === 'S256' && out.auth[2] === 43 && out.auth[3] === 'callback_url+code_challenge+code_challenge_method' &&
  out.exchange && out.exchange[0] === 'abc123' && out.exchange[1] === 'S256' && out.exchange[2] && out.exchange[3] && out.after[0] && out.after[1] === '' && out.after[2] === null && out.planted === false;
out.errs = errs; console.log(JSON.stringify(out));
console.log(ok ? 'PASS platforms: Meta-shaped provider syncs and answers; PKCE vector, sign-in round trip and planted-code refusal' : 'FAIL platforms');
