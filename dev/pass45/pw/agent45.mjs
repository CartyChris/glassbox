// Agent mode with no key, real free models: does a small build task finish, and does the card name the model that answered?
import { chromium } from 'playwright';
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } }); const p = await ctx.newPage(); const errs = [];
p.on('pageerror', e => errs.push(e.message.slice(0, 150))); await ctx.route(/:(11434|8000|8888|1234|11435|8080)\//, r => r.abort());
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
await p.goto('http://127.0.0.1:8839/GlassBox.html'); await p.waitForFunction(() => window.__gb && __gb.KL45.syncedAt > 0, null, { timeout: 60000 });
const r = await p.evaluate(async () => { const t = Date.now(); const steps = [];
  const out = await swe41Run({ prompt: 'Create a file dist/index.html containing a minimal HTML page whose <h1> says "Hello Linux". Show the project layout in your notes, then submit the string "done".', files: {}, domain: 'chat' },
    { onStep: rec => steps.push((rec.kind || '') + (rec.formatError ? ':format' : '') + (rec.ok === false ? ':err' : '') + (rec.lang ? ':' + rec.lang : '')), signal: new AbortController().signal });
  return { status: out.status, answer: out.answer, by: out.answeredBy, files: Object.keys(out.vfs || {}), html: String((out.vfs || {})['dist/index.html'] || '').slice(0, 120), htmlFull: String((out.vfs || {})['dist/index.html'] || ''), steps, ms: Date.now() - t }; });
console.log(JSON.stringify(r, null, 1), errs);
console.log(r.status === 'submitted' && /Hello Linux/.test(String(r.htmlFull||'')) && r.by && !r.steps.some(s => /:err/.test(s)) ? 'PASS agent no key' : 'FAIL agent no key');
await b.close();
