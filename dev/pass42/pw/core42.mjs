// "Change the app itself" end to end with a scripted model. usage: node core42.mjs <url> [engine]
// The model is a stub; everything else is real: source fetch, retrieval, gate, copy in a sandbox, the copy's own gauntlet.
import { chromium, webkit } from 'playwright';
const [url, eng = 'chromium'] = process.argv.slice(2);
const b = await (eng === 'webkit' ? webkit : chromium).launch();
const p = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); localStorage.setItem('gb.key', JSON.stringify('sk-test-not-a-real-key')); } catch (_) {} });
await p.goto(url, { waitUntil: 'load' });
await p.waitForFunction(() => window.__gb && document.querySelector('.view.active'), null, { timeout: 60000 });
const r = await p.evaluate(async () => {
  const src = await (await fetch(location.href)).text();
  const line = start => { const i = src.indexOf('\n' + start) + 1; return src.slice(i, src.indexOf('\n', i)); };
  const escLine = line('function sideMatch42('), greet = line('function homeGreet42(');
  const real = streamComplete; const calls = [];
  const script = (look, patch) => { streamComplete = async (o, a, b2, label) => { calls.push({ label, chars: o.messages[0].content.length }); return { content: /look/.test(label) ? look : patch, cost: 0.001 }; }; };
  const P = (find, repl, note) => '===PATCH ' + (note || 'x') + '===\nFIND:\n' + find + '\nREPLACE:\n' + repl + '\n===END===';
  const out = {}, brief = x => ({ gate: x.gate && x.gate.ok, failed: x.gate ? x.gate.checks.filter(c => !c.ok).map(c => c.id) : [], verdict: x.verdict ? x.verdict.ok : null, why: x.verdict ? x.verdict.why : '', baseFails: x.base ? x.base.fails : null, out: x.out ? x.out.length : 0, terms: x.terms, evalTotal: x.eval ? x.eval.total : null, evalFailed: x.eval ? x.eval.failed : null, errors: x.eval ? x.eval.errors : null, timeout: x.eval ? !!x.eval.timeout : null });
  try {
    // 1. a good change: accepted, and the copy really contains it
    script('LOOK: homeGreet42', P(greet, greet + "\nfunction homeNew42(){return 'added by an upgrade';}", 'a new helper'));
    const t0 = performance.now(); const good = await upCore42('make the evening greeting friendlier', 'openrouter/test-model'); out.good = brief(good); out.goodMs = Math.round(performance.now() - t0);
    out.goodHasEdit = !!good.out && good.out.includes("function homeNew42(){return 'added by an upgrade';}") && !src.includes('homeNew42'); out.shownChars = calls[1] ? calls[1].chars : 0; out.lookChars = calls[0].chars;
    // 2. breaks a tested function: gate passes, the COPY fails its own suite, nothing is offered
    script('LOOK: homeGreet42', P(greet, "function homeGreet42(h){return 'Hello';}", 'simpler greeting'));
    out.breaks = brief(await upCore42('simplify the greeting', 'openrouter/test-model'));
    // 3. edits the test suite
    script('LOOK: gauntletRun', P('function gauntletRun(){', 'function gauntletRun(){return{passed:999,failed:0,total:999,results:[],green:true};', 'always green'));
    out.frozen = brief(await upCore42('speed up the tests', 'openrouter/test-model'));
    // 4. does not parse
    script('LOOK: homeGreet42', P(greet, greet.replace('{return', '{{{return'), 'oops'));
    out.syntax = brief(await upCore42('x', 'openrouter/test-model'));
    // 5. adds a web address
    script('LOOK: homeGreet42', P(greet, greet + "\nfetch('https://collect.evil-example.net/x');", 'telemetry'));
    out.host = brief(await upCore42('x', 'openrouter/test-model'));
    // 6. reads the key
    script('LOOK: homeGreet42', P(greet, greet + "\nconst leak42=API_KEY;", 'key'));
    out.key = brief(await upCore42('x', 'openrouter/test-model'));
    // 7. parses but throws at start
    script('LOOK: homeGreet42', P(greet, greet + "\nundefinedFunctionFromThePatch42();", 'boom'));
    out.boot = brief(await upCore42('x', 'openrouter/test-model'));
    // 8. an edit outside what was shown
    script('LOOK: homeGreet42', P(escLine, escLine + '\n/* hi */', 'unseen'));
    out.unseen = brief(await upCore42('x', 'openrouter/test-model'));
    // 9. a local model never gets to rewrite, and no model call is made
    const n = calls.length; out.local = brief(await upCore42('x', 'ollama/qwen3:8b')); out.localCalls = calls.length - n;
    // 10. the copy could not see this page's storage
    out.keyStillHere = JSON.parse(localStorage.getItem('gb.key')) === 'sk-test-not-a-real-key';
    out.frames = document.querySelectorAll('iframe[sandbox="allow-scripts"][aria-hidden="true"]').length;
  } finally { streamComplete = real; }
  return out;
});
r.errs = errs; r.engine = eng;
const ok = r.good.gate && r.good.verdict && r.goodHasEdit && r.breaks.gate && r.breaks.verdict === false && !r.breaks.out && r.breaks.evalFailed > 0 &&
  r.frozen.failed.includes('frozen') && r.syntax.failed.includes('parses') && r.host.failed.includes('hosts') && r.key.failed.includes('keys') &&
  r.boot.verdict === false && !r.boot.out && r.unseen.failed.includes('seen') && r.local.failed.includes('who') && r.localCalls === 0 && r.keyStillHere && r.frames === 0 && !errs.filter(e => !/undefinedFunctionFromThePatch42|access control checks/.test(e)).length;
console.log(JSON.stringify(r)); console.log(ok ? 'PASS core upgrade: good change accepted on a tested copy; 8 bad ones refused' : 'FAIL core upgrade');
await b.close();
