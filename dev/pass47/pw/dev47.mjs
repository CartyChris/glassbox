// Models on this device, for real where a test can be real:
//  · a .gguf file picked from disk is kept (OPFS), runs with wllama, answers, is still there after a reload and answers again;
//  · Chrome's built-in model path, through a stand-in LanguageModel (headless browsers do not ship Gemini Nano): it appears
//    in the model lists, gets the conversation the Prompt API way, says plainly when it must be downloaded first, and the
//    keyless router falls back to it when every cloud model is unreachable.
// usage: node dev47.mjs <url> [engine] [gguf path]
import { chromium, webkit } from 'playwright';
import path from 'node:path';
const [url = 'http://127.0.0.1:8839/GB47.html', eng = 'chromium', gguf = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../models/SmolLM2-135M-Instruct-Q4_K_M.gguf')] = process.argv.slice(2);
const NAME = path.basename(gguf).replace(/\.gguf$/i, '');
import fsx from 'node:fs';
if (!fsx.existsSync(gguf)) {   // the 105 MB test model is not kept in the repo: fetch it once
  fsx.mkdirSync(path.dirname(gguf), { recursive: true });
  const r = await fetch('https://huggingface.co/unsloth/SmolLM2-135M-Instruct-GGUF/resolve/main/SmolLM2-135M-Instruct-Q4_K_M.gguf');
  if (!r.ok) throw new Error('could not fetch the test model: ' + r.status); fsx.writeFileSync(gguf, Buffer.from(await r.arrayBuffer()));
}
import fs from 'node:fs'; import os from 'node:os';
// a real profile (WebKit keeps no private storage in a throwaway context, Safari does in a real one)
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'dev47-'));
const ctx = await (eng === 'webkit' ? webkit : chromium).launchPersistentContext(prof, { viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' /* routes cannot see what a service worker fetches */ }); const b = { close: async () => { await ctx.close(); fs.rmSync(prof, { recursive: true, force: true }); } };
await ctx.route(/:(11434|8791|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
const p = ctx.pages()[0] || await ctx.newPage(); const errs = []; p.on('pageerror', e => { if (!/access control|Load failed|Failed to fetch|Failed to read the 'serviceWorker' property|Service ?Worker is disabled because the context is sandboxed/i.test(e.message)) errs.push(e.message.slice(0, 160)); });   // the last one is the serviceWorkers:'block' option itself
const stub = mode => () => {
  window.__nano = { prompts: [], initial: null };
  window.LanguageModel = {
    availability: async () => localStorage.getItem('nano.mode') || 'available',
    create: async (o) => { window.__nano.initial = (o && o.initialPrompts) || []; return { contextWindow: 6144,
      promptStreaming(prompt) { window.__nano.prompts.push(prompt); const parts = ['stand-in nano', ' heard: ', String(prompt).slice(0, 60)];
        return new ReadableStream({ start(c) { parts.forEach(x => c.enqueue(x)); c.close(); } }); }, destroy() {} }; } };
};
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
const o = {};
await p.goto(url); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active'));
// ── the .gguf
await p.evaluate(() => go('local')); await p.waitForSelector('#gg47-pick', { state: 'attached', timeout: 20000 });
const t0 = Date.now();
await p.setInputFiles('#gg47-pick', gguf);
await p.waitForFunction(n => (__gb.GG47.models || []).some(m => m.name === n), NAME, { timeout: 120000 });
o.addMs = Date.now() - t0;
o.stored = await p.evaluate(n => (__gb.GG47.models.find(m => m.name === n) || {}).stored, NAME);
o.picker = await p.evaluate(() => CATALOG.filter(m => m._device).map(m => m.id));
const ask = (model, q) => p.evaluate(async ([model, q]) => { const t = performance.now(); try { const a = await streamComplete({ model, messages: [{ role: 'user', content: q }], maxTokens: 40 }); return { ok: true, text: a.content.trim().slice(0, 120), ms: Math.round(performance.now() - t) }; } catch (e) { return { ok: false, text: 'ERR ' + (e && e.message || e).slice(0, 240) }; } }, [model, q]);
if (eng === 'webkit') { const p2 = await ctx.newPage(); await p2.goto(url); await p2.waitForFunction(() => window.__gb && document.querySelector('.view.active'));
  o.gpuTab = await p2.evaluate(async n => { try { const a = await streamComplete({ model: 'gguf/' + n, messages: [{ role: 'user', content: 'Say hi.' }], maxTokens: 20 }); return { text: a.content.trim().slice(0, 60), info: __gb.GG.info }; } catch (e) { return { err: String(e.message || e).slice(0, 200) }; } }, NAME);
  await p2.close(); await p.evaluate(() => { __gb.GG47.gpu = 'cpu'; }); }
o.answer1 = await ask('gguf/' + NAME, 'Say hello in one short sentence.');
o.info = await p.evaluate(() => __gb.GG.info); 
await p.reload(); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active'));
if (eng === 'webkit') await p.evaluate(() => { __gb.GG47.gpu = 'cpu'; });
o.afterReload = await p.evaluate(n => ({ has: __gb.gg47Has(n), stored: (__gb.GG47.models.find(m => m.name === n) || {}).stored }), NAME);
o.answer2 = await ask('gguf/' + NAME, 'Name one colour.');
o.badge = await p.evaluate(n => modelBadge('gguf/' + n), NAME);
// ── Chrome's built-in model, through a stand-in
await p.addInitScript(stub()); await p.reload(); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active'));
await p.waitForFunction(() => __gb.BAI47.avail === 'available', null, { timeout: 15000 }).catch(() => {});
o.nanoRow = await p.evaluate(() => CATALOG.some(m => m.id === 'browser/gemini-nano'));
o.nano = await p.evaluate(async () => { const a = await streamComplete({ model: 'browser/gemini-nano', system: 'Be brief.', messages: [{ role: 'user', content: 'first question' }, { role: 'assistant', content: 'first answer' }, { role: 'user', content: 'second question' }] });
  return { text: a.content, initial: window.__nano.initial.map(m => m.role).join(','), prompt: window.__nano.prompts.slice(-1)[0] }; });
// the router: every cloud model unreachable → the model on this device answers
const here = new URL(url).host, offline = u => { const x = u.toString(); return !((x.includes(here) && !/\/api\//.test(x)) || /jsdelivr|unpkg/.test(x)); };   // everything but this site's own files and the CDNs (its /api gateway reaches cloud models)
await ctx.route(offline, r => r.abort());
o.router = await p.evaluate(async () => { const t = performance.now(); try { const a = await streamComplete({ model: 'auto/free', messages: [{ role: 'user', content: 'router question' }] }); return { by: a.freeModel || a.model, text: a.content.slice(0, 80), s: Math.round((performance.now() - t) / 1000) }; } catch (e) { return { err: String(e && e.message || e).slice(0, 200) }; } });
await ctx.unroute(offline);
// not downloaded yet: a plain sentence, and the button on the Local page
await p.evaluate(() => { localStorage.setItem('nano.mode', 'downloadable'); }); await p.reload(); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active'));
await p.evaluate(() => __gb.bai47Check());
o.notYet = await p.evaluate(async () => { try { await __gb.bai47Chat({ model: 'browser/gemini-nano', messages: [{ role: 'user', content: 'x' }] }); return 'answered?'; } catch (e) { return e.message; } });
await p.evaluate(() => go('local')); await p.waitForTimeout(600);
o.getButton = await p.evaluate(() => !!document.getElementById('bai47-get'));
await p.evaluate(() => localStorage.removeItem('nano.mode'));
o.errs = errs;
console.log(JSON.stringify(o, null, 1));
const ok = (eng !== 'webkit' || (o.gpuTab && /\w/.test(o.gpuTab.text || ''))) && o.stored === 'opfs' && o.picker.includes('gguf/' + NAME) && o.answer1.ok && o.answer1.text.length > 1 && o.afterReload.has && o.answer2.ok && o.answer2.text.length > 0 && o.badge.label === 'ON DEVICE' &&
  o.nanoRow && /stand-in nano heard: second question/.test(o.nano.text) && o.nano.initial === 'system,user,assistant' &&
  o.router.by === 'browser/gemini-nano' && /router question/.test(o.router.text || '') && /not downloaded yet/i.test(o.notYet) && o.getButton && !errs.length;
console.log((ok ? 'PASS' : 'FAIL') + ' on this device (' + eng + '): a .gguf is kept, runs, answers and survives a reload' + (o.info ? ' (' + (o.info.gpu ? 'WebGPU' : 'CPU') + ')' : '') + '; Chrome\'s model path lists, answers, says when to download, and is the router\'s last resort');
await b.close();
