import { chromium } from 'playwright';
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 860 } }); const p = await ctx.newPage();
await ctx.route(/:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
await p.addInitScript(() => { window.__saved = []; window.claude = { use: async n => n === 'sample' ? (async (i, o) => { o.onText && o.onText({ text: 'Hi from Claude', delta: 'Hi from Claude' }); return { text: 'Hi from Claude', truncated: false, modelTierApplied: o.modelTier, modelApplied: o.model }; })
  : n === 'downloads' ? { save: async r => { window.__saved.push({ name: r.filename, size: r.data && r.data.size }); return { status: 'saved' }; } } : null }; });
const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 160)));
await p.goto('http://127.0.0.1:8839/GlassBox-artifact.html'); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active'), null, { timeout: 30000 });
await p.waitForTimeout(800);
const r = await p.evaluate(async () => { const o = { artifact: window.__GB_ARTIFACT, primary: primaryModel(), title: document.title };
  o.c1 = confirm('Delete this?'); o.c2 = confirm('Delete this?'); o.p1 = prompt('Name it', 'x');
  const inp = document.body.lastElementChild.querySelector('form input'); inp.value = 'My name'; inp.form.requestSubmit(); o.p2 = prompt('Name it', 'x');
  downloadText('notes.txt', 'hello'); await new Promise(r => setTimeout(r, 400)); o.saved = window.__saved;
  const acc = await streamChat({ model: primaryModel(), messages: [{ role: 'user', content: 'hi' }] }); o.answer = acc.content; return o; });
console.log(JSON.stringify({ r, errs }));
await p.screenshot({ path: './art56.png' }); await b.close();
