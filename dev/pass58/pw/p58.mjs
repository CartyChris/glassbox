// Pass 58 end to end: Favorites (menu, drag onto, open, drag out, reload), the on-screen pet reacting, Replay looks / story /
// pet avatars, a described look and a described pet (a stand-in server on 127.0.0.1:8898 plays the model).
// usage: node p58.mjs <url> [chromium|webkit]
import http from 'node:http'; import { chromium, webkit } from 'playwright';
const U = process.argv[2] || 'http://127.0.0.1:8839/GlassBox.html', E = process.argv[3] === 'webkit' ? webkit : chromium;
const sse = (r, text) => { r.writeHead(200, { 'Content-Type': 'text/event-stream' }); r.write('data: ' + JSON.stringify({ choices: [{ delta: { content: text } }] }) + '\n\n');
  r.write('data: ' + JSON.stringify({ choices: [{ delta: {}, finish_reason: 'stop' }], usage: { prompt_tokens: 100, completion_tokens: 60 } }) + '\n\n'); r.end('data: [DONE]\n\n'); };
const srv = http.createServer((q, r) => { r.setHeader('Access-Control-Allow-Origin', '*'); r.setHeader('Access-Control-Allow-Headers', '*'); r.setHeader('Access-Control-Allow-Methods', '*');
  if (q.method === 'OPTIONS') { r.writeHead(204); return r.end(); }
  if (/\/models/.test(q.url)) { r.writeHead(200, { 'Content-Type': 'application/json' }); return r.end('{"data":[{"id":"gpt-6-luna"}]}'); }
  let raw = ''; q.on('data', d => raw += d); q.on('end', () => { const b = JSON.parse(raw || '{}'); const sys = String((b.messages || []).filter(m => m.role === 'system').map(m => m.content).join('\n'));
    if (/You design the look of an animated replay/.test(sys)) return sse(r, 'Here: {"name":"Lo-fi rain","bg":["#1a1530","#0c0a18"],"pal":["#ffb4a2","#e5989b","#b5838d","#ffcdb2","#a2d2ff","#cdb4db","#ffc8dd","#bde0fe"],"fx":"rain","font":"serif","glow":true,"nebula":false,"hills":false,"caption":"bar"}');
    if (/You design a cute pixel pet/.test(sys)) return sse(r, '{"name":"Lavender","species":"dragon","body":"#b8a1e3","accent":"#ffd166","belly":"#f1e8ff","eye":"#2b2d42","acc":"crown"}');
    sse(r, 'OK'); }); });
await new Promise(res => srv.listen(8898, '127.0.0.1', res));
const b = await E.launch(); const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); if (process.env.GB48_LNA) await ctx.grantPermissions(['local-network-access']).catch(() => {}); const p = await ctx.newPage();
await ctx.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
const boot = async () => { await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(500); };
await p.goto(U); await boot();
const R = {}, ok = {};
// 1 · Favorites
await p.click('#tabs .tab[data-view="council"]', { button: 'right' }); await p.waitForTimeout(150);
R.menu = await p.evaluate(() => (document.querySelector('#tabmenu [data-tmfav]') || {}).textContent || '');
await p.click('#tabmenu [data-tmfav]'); await p.waitForTimeout(250);
R.fav1 = await p.evaluate(() => ({ favs: (UI.favs || []).slice(), btn: !!document.querySelector('#tabs .fav58[data-fav58="council"]'), groups: document.querySelectorAll('#tabs .tabgroup').length === TAB_GROUPS.length,
  top: (() => { const c = document.querySelector('#tabs .fav58chip'), h = document.querySelector('#tabs .tabgroup'); return !!c && !!h && c.getBoundingClientRect().top < h.getBoundingClientRect().top; })() }));
await p.click('#tabs .fav58[data-fav58="council"]'); await p.waitForTimeout(300);
R.open = await p.evaluate(() => ({ view: currentView(), active: document.querySelector('#tabs .fav58[data-fav58="council"]').classList.contains('active') }));
const pos = async sel => p.evaluate(sel => { const r = document.querySelector(sel).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel);
const orderBefore = await p.evaluate(() => [...document.querySelectorAll('#tabs .tab[data-view]')].map(t => t.dataset.view).join(','));
let a = await pos('#tabs .tab[data-view="lab"]'), z = await pos('#tabs .fav58[data-fav58="council"]');
await p.mouse.move(a.x, a.y); await p.mouse.down(); await p.mouse.move(a.x, a.y - 10, { steps: 3 }); await p.mouse.move(z.x, z.y + 6, { steps: 14 }); await p.waitForTimeout(120);
R.over = await p.evaluate(() => document.getElementById('tabs').classList.contains('fav58-over'));
await p.mouse.up(); await p.waitForTimeout(400);
R.fav2 = await p.evaluate(ob => ({ favs: (UI.favs || []).slice(), sameOrder: [...document.querySelectorAll('#tabs .tab[data-view]')].map(t => t.dataset.view).join(',') === ob, ghost: !document.querySelector('.tab-ghost') }), orderBefore);
a = await pos('#tabs .fav58[data-fav58="lab"]');
await p.mouse.move(a.x, a.y); await p.mouse.down(); await p.mouse.move(a.x + 10, a.y, { steps: 3 }); await p.mouse.move(a.x + 500, a.y + 300, { steps: 12 }); await p.mouse.up(); await p.waitForTimeout(400);
R.fav3 = await p.evaluate(() => (UI.favs || []).slice());
await p.reload(); await boot();
R.fav4 = await p.evaluate(() => ({ favs: (UI.favs || []).slice(), btn: !!document.querySelector('#tabs .fav58[data-fav58="council"]') }));
ok.favorites = /Add to Favorites/.test(R.menu) && R.fav1.btn && R.fav1.groups && R.fav1.top && R.open.view === 'council' && R.open.active && R.over &&
  R.fav2.favs.includes('lab') && R.fav2.sameOrder && R.fav2.ghost && !R.fav3.includes('lab') && R.fav3.includes('council') && R.fav4.btn;
// 2 · Replay: looks, avatars, story; then the pets card and the on-screen pet
await p.evaluate(() => { const o = PROVIDERS.find(x => x.id === 'openai'); Object.assign(o, { base: 'http://127.0.0.1:8898/v1', key: 'sk-test', on: true, viaBridge: false, models: ['gpt-6-luna'] });
  try { rebuildProviderModels(); } catch (_) {} setPrimaryModel('openai/gpt-6-luna'); go('replay'); });
await p.waitForTimeout(600);
await p.click('#rp53-demo'); await p.waitForTimeout(300);
await p.selectOption('#rp58-theme', 'neon'); await p.selectOption('#rp58-av', 'mixed'); await p.check('#rp58-story'); await p.waitForTimeout(2200);
R.replay = await p.evaluate(() => { const c = document.getElementById('rp53-cv'), g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height).data; const seen = new Set();
  for (let i = 0; i < d.length; i += 4 * 97) seen.add(d[i] >> 4 << 8 | d[i + 1] >> 4 << 4 | d[i + 2] >> 4);
  return { colours: seen.size, theme: REPLAY58.theme, av: PET58.avatar, story: REPLAY58.story, pal0: RP53_PAL[0], chapters: (RP53_SCENE && RP53_SCENE._ch || []).length }; });
await p.screenshot({ path: './shot58-replay.png' });
await p.fill('#rp58-desc', 'cozy lo-fi rainy night'); await p.click('#rp58-make'); await p.waitForFunction(() => REPLAY58.theme !== 'neon', null, { timeout: 15000 }).catch(() => {});
R.look = await p.evaluate(() => ({ theme: REPLAY58.theme, name: (replay58Theme() || {}).name, fx: (replay58Theme() || {}).fx }));
await p.evaluate(() => document.getElementById('rp58-pets').scrollIntoView());
await p.evaluate(() => { document.querySelector('#rp58-pets details').open = true; }); await p.fill('#pet58-desc', 'a sleepy lavender dragon with a crown'); await p.click('#pet58-ai');
await p.waitForFunction(() => PET58_EDIT && PET58_EDIT.name === 'Lavender', null, { timeout: 15000 }).catch(() => {});
await p.click('#pet58-save'); await p.waitForTimeout(300);
R.pet = await p.evaluate(() => ({ mine: (PET58.pets || []).map(x => x.name + ':' + x.species + ':' + x.acc), cells: document.querySelectorAll('#pet58-grid .pet58-cell').length, inAvatars: !!document.querySelector('#rp58-av option[value^="pet:p"]') }));
await p.check('#pet58-on'); await p.selectOption('#pet58-pick', { label: 'Lavender' }); await p.waitForTimeout(300);
R.overlay = await p.evaluate(async () => { const el = document.getElementById('pet58-overlay'), c = el && el.querySelector('canvas'), w = ms => new Promise(r => setTimeout(r, ms)); const o = { on: !!el, name: c && c._pet.spec.name };
  pet58Busy(1, { _view: 'studio' }); await w(350); o.code = c._pet.state; o.say = el.querySelector('.pet58-say').textContent; pet58Busy(-1, {});
  pet58Busy(1, { _view: 'assistant' }); await w(350); o.think = c._pet.state; pet58Busy(-1, {});
  pet58Flash('tool', 'Using web_search', 1500); await w(350); o.tool = c._pet.state; return o; });
await p.screenshot({ path: './shot58-pets.png' });
ok.replay = R.replay.colours > 12 && R.replay.theme === 'neon' && R.replay.av === 'mixed' && R.replay.story && R.replay.pal0 === '#ff2bd6' && R.replay.chapters >= 2 && R.look.name === 'Lo-fi rain' && R.look.fx === 'rain';
ok.pets = R.pet.mine.includes('Lavender:dragon:crown') && R.pet.cells >= 13 && R.pet.inAvatars && R.overlay.on && R.overlay.name === 'Lavender' && R.overlay.code === 'code' && /code/i.test(R.overlay.say) && R.overlay.think === 'think' && R.overlay.tool === 'tool';
await p.evaluate(() => go('home')); await p.waitForTimeout(300);
await p.screenshot({ path: './shot58-side.png', clip: { x: 0, y: 0, width: 520, height: 520 } });
ok.errors = errs.filter(e => !/access control|Load failed|Failed to fetch|NetworkError/.test(e)).length === 0;
console.log(JSON.stringify({ R, errs }));
for (const k in ok) console.log((ok[k] ? 'PASS ' : 'FAIL ') + k);
console.log(Object.values(ok).every(Boolean) ? 'PASS p58' : 'FAIL p58');
await b.close(); srv.close();
