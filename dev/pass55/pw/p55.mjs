// Pass 55 end to end: Ultracode (a stand-in server plays the team), Claude on your plan (a fake Claude Artifact runtime),
// skills that attach themselves, Next.RS only when asked, corrected 3D connectors and new Studio targets.
// usage: node p55.mjs <url> [chromium|webkit]
import http from 'node:http'; import { chromium, webkit } from 'playwright';
const U = process.argv[2] || 'http://127.0.0.1:8839/GlassBox.html', E = process.argv[3] === 'webkit' ? webkit : chromium;
const seen = [];
const sse = (r, text) => { r.writeHead(200, { 'Content-Type': 'text/event-stream' }); r.write('data: ' + JSON.stringify({ choices: [{ delta: { content: text } }] }) + '\n\n');
  r.write('data: ' + JSON.stringify({ choices: [{ delta: {}, finish_reason: 'stop' }], usage: { prompt_tokens: 500, completion_tokens: 80 } }) + '\n\n'); r.end('data: [DONE]\n\n'); };
const srv = http.createServer((q, r) => { r.setHeader('Access-Control-Allow-Origin', '*'); r.setHeader('Access-Control-Allow-Headers', '*'); r.setHeader('Access-Control-Allow-Methods', '*');
  if (q.method === 'OPTIONS') { r.writeHead(204); return r.end(); }
  if (/\/models/.test(q.url)) { r.writeHead(200, { 'Content-Type': 'application/json' }); return r.end('{"data":[{"id":"gpt-6-luna"}]}'); }
  let raw = ''; q.on('data', d => raw += d); q.on('end', () => { const b = JSON.parse(raw || '{}');
    const sys = String((b.messages || []).filter(m => m.role === 'system').map(m => m.content).join('\n')), user = String((b.messages || []).filter(m => m.role === 'user').pop()?.content || '');
    const kind = /You plan work for a small team/.test(sys) ? 'plan' : /You are a skeptical reviewer/.test(sys) ? 'skeptic' : /Several team members/.test(sys) ? 'synthesis'
      : /You have no tools: never write a tool call/.test(sys) ? 'finish' : /Check this answer against the request/.test(sys) ? 'critic' : /You are one member of a team/.test(sys) ? (/A reviewer found these problems/.test(user) ? 'repair' : 'worker') : 'other';
    seen.push(kind);
    if (kind === 'plan') return sse(r, '{"parts":[{"title":"Data model","task":"define the items"},{"title":"Interface","task":"draw the list"}]}');
    if (kind === 'worker') return sse(r, 'PART ' + ((sys.match(/YOUR PART: ([^.—]+)/) || [])[1] || '?').trim());
    if (kind === 'skeptic') return sse(r, /PART: Data model/.test(user) ? '{"ok":false,"problems":["no validation of empty items"]}' : '{"ok":true,"problems":[]}');
    if (kind === 'repair') return sse(r, 'PART Data model, validated');
    if (kind === 'synthesis') return sse(r, 'FINAL ANSWER from the team');
    if (kind === 'critic') return sse(r, '{"ok":true,"problems":[]}');
    sse(r, 'OK'); }); });
await new Promise(res => srv.listen(8897, '127.0.0.1', res));
const b = await E.launch(); const R = {}, ok = {}, errs = [];
async function page(fake) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } }); if (process.env.GB48_LNA) await ctx.grantPermissions(['local-network-access']).catch(() => {}); const p = await ctx.newPage();
  await ctx.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
  await p.addInitScript(fake => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {}
    if (fake) { window.__cs55calls = []; const sample = async (input, opts) => { window.__cs55calls.push({ input, opts: Object.assign({}, opts, { onText: !!opts.onText, signal: !!opts.signal }) });
        opts.onText && opts.onText({ text: 'Hello', delta: 'Hello' }); await new Promise(r => setTimeout(r, 20)); opts.onText && opts.onText({ text: 'Hello from Claude', delta: ' from Claude' });
        return { text: 'Hello from Claude', truncated: false, modelTierApplied: opts.modelTier || 'default', modelApplied: opts.model }; };
      window.claude = { use: async n => n === 'sample' ? sample : null }; } }, fake);
  p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
  await p.goto(U); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(600);
  return { ctx, p };
}
// ── Ultracode in the Assistant ──
{ const { ctx, p } = await page(false);
  await p.evaluate(() => { const o = PROVIDERS.find(x => x.id === 'openai'); Object.assign(o, { base: 'http://127.0.0.1:8897/v1', key: 'sk-test', on: true, viaBridge: false, models: ['gpt-6-luna'] });
    try { rebuildProviderModels(); } catch (_) {} setPrimaryModel('openai/gpt-6-luna'); out51Set('assistant', 'ultra', true); go('assistant'); });
  R.uc = await p.evaluate(async () => { const slot = await asstSend('Build a small todo app'); const c = achat(); const last = c.msgs[c.msgs.length - 1];
    return { content: last.content, tools: (last.tools || []).map(t => t.name), mode: last.mode || '', err: last.error || '', studioOff: !uc55On('studio'),
      chip: !!document.querySelector('[data-t40s="ultra"]') }; });
  R.uc.calls = seen.slice();
  ok.ultracode = R.uc.content === 'FINAL ANSWER from the team' && R.uc.calls.join(',') === 'plan,worker,worker,skeptic,skeptic,repair,synthesis,critic,finish' /* finish: pass 64 asks once more when something was to be built and was only described */
    && R.uc.tools.some(t => /plan/.test(t)) && R.uc.tools.some(t => /skeptic/.test(t)) && R.uc.tools.some(t => /repair/.test(t)) && R.uc.studioOff && R.uc.chip && !R.uc.err;
  // the settings popup shows the switch where it works
  R.ucPop = await p.evaluate(() => { const b = document.querySelector('[data-t40s="out51"]'); if (b) b.click(); const pop = document.querySelector('.out51-pop');
    const o = { box: !!(pop && pop.querySelector('[data-k="ultra"]')), workers: !!(pop && pop.querySelector('[data-uc55="workers"]')) }; try { out51Close(); } catch (_) {} return o; });
  ok.ultraSettings = R.ucPop.box && R.ucPop.workers;
  // skills attach only when asked; Next.RS only when named
  R.sk = await p.evaluate(() => ({ ui: /SKILL: app-ui-ux-craft/.test(skillsBlock(6000, 'build a dashboard app with dark mode')),
    none: !/app-ui-ux-craft|nextrs-forge|3d-asset/.test(skillsBlock(6000, 'which AI model is best for writing?')),
    noQuery: !/app-ui-ux-craft|nextrs-forge/.test(skillsBlock()), nrsUse: /SKILL: nextrs-forge/.test(skillsBlock(9000, 'build the todo app with Next.RS')),
    nrsOffer: /NEXT\.RS IS AVAILABLE/.test(skillsBlock(9000, 'one html file that works offline')) && !/SKILL: nextrs-forge/.test(skillsBlock(9000, 'one html file that works offline')),
    off: (() => { const s = SKILLS.find(x => x.name === 'app-ui-ux-craft'); s.on = false; const r = !/app-ui-ux-craft/.test(skillsBlock(6000, 'build a dashboard app')); s.on = true; return r; })() }));
  ok.skills = Object.values(R.sk).every(Boolean);
  R.cat = await p.evaluate(() => { const c = id => (CONNECTOR_PRESETS.find(x => x.id === id) || {}).cmd || '';
    return { blender: c('blender'), unity: c('unity'), unreal: c('unreal'), godot: c('godot'), headless: c('blender-headless'), three: c('threejs-devtools'),
      langs: ['bevy', 'wgpu', 'zig-mach', 'panda3d', 'g3n', 'nextrs', 'bpy'].every(k => LANG52.some(x => x[0] === k)) }; });
  ok.catalog = /mcp-for-blender/.test(R.cat.blender) && /mcpforunityserver/.test(R.cat.unity) && /@runreal\/unreal-mcp/.test(R.cat.unreal) && /@coding-solo\/godot-mcp/.test(R.cat.godot) && R.cat.headless && R.cat.three && R.cat.langs;
  R.outside = await p.evaluate(async () => { try { await streamChat({ model: 'claudeai/claude-opus-5-5', messages: [{ role: 'user', content: 'hi' }] }); return 'answered'; } catch (e) { return String(e.message); } });
  ok.outsideSaysWhere = /Claude Artifact build/.test(R.outside);
  await ctx.close(); }
// ── Claude on your plan, in a fake Artifact runtime ──
{ const { ctx, p } = await page(true);
  R.cs = await p.evaluate(async () => { OUT51.all.effort = 'xhigh'; OUT51.all.fast = false; saveOut51();
    const rows = CATALOG.filter(m => /^claudeai\//.test(m.id)).map(m => m.id);
    const acc = await streamChat({ model: 'claudeai/claude-opus-5-5', system: 'Be brief.', messages: [{ role: 'assistant', content: 'earlier' }, { role: 'user', content: 'hi' }] }, () => {}, null, 'test');
    const c = window.__cs55calls[0] || {}; const t = c.input || [];
    return { rows, runnable: modelRunnable('claudeai/claude-haiku-5-5'), text: acc.content, model: c.opts && c.opts.model, tier: c.opts && c.opts.modelTier, effort: c.opts && c.opts.effort,
      fast: c.opts && c.opts.fast, cache: c.opts && c.opts.cache, first: t[0] && t[0].role, standing: t[0] && /STANDING INSTRUCTIONS/.test(t[0].content) && /Be brief/.test(t[0].content), last: t[t.length - 1] && t[t.length - 1].role,
      primary: primaryModel(), caps: out51Caps('claudeai/claude-opus-5-5').effort }; });
  ok.claudePlan = R.cs.rows.length === 4 && R.cs.runnable && R.cs.text === 'Hello from Claude' && R.cs.model === 'claude-opus-5-5' && R.cs.tier === 'complex' && R.cs.effort === 'high'
    && R.cs.fast === false && R.cs.cache === false && R.cs.first === 'user' && R.cs.standing && R.cs.last === 'user' && /low, medium or high/.test(R.cs.caps) && modelOk(R.cs.primary);
  await ctx.close(); }
function modelOk(m) { return typeof m === 'string' && m.length > 0; }
ok.errors = errs.filter(e => !/access control|Load failed|Failed to fetch|NetworkError/.test(e)).length === 0;
console.log(JSON.stringify({ R, errs }));
for (const k in ok) console.log((ok[k] ? 'PASS ' : 'FAIL ') + k);
console.log(Object.values(ok).every(Boolean) ? 'PASS p55' : 'FAIL p55');
await b.close(); srv.close();
