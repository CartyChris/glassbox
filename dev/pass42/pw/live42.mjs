// LIVE: real models propose upgrades; the harness gates them. usage: node live42.mjs <url> [hostedModel] [localModel]
// No scripted replies. Reports what happened, pass or fail — a model may legitimately produce something the gate refuses.
import { chromium } from 'playwright';
const [url, hosted = 'ovh/gpt-oss-20b', local = 'ollama/spark:latest'] = process.argv.slice(2);
const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
await p.goto(url, { waitUntil: 'load' }); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(2500);
const r = await p.evaluate(async ({ hosted, local }) => {
  const out = {}, brief = x => ({ kind: x.proposal.kind, name: x.proposal.name, ok: x.gate.ok, strict: x.strict, needsPerson: x.gate.needsPerson, failed: x.gate.checks.filter(c => !c.ok && c.block).map(c => c.id + ': ' + c.label.slice(0, 70)), bodyChars: x.proposal.body.length, caps: x.gate.payload && x.gate.payload.caps });
  const tryIt = async (k, f) => { const t0 = Date.now(); try { out[k] = await f(); } catch (e) { out[k] = { error: String(e.message || e).slice(0, 200) }; } out[k].ms = Date.now() - t0; };
  await tryIt('theme', async () => brief(await upPropose42('a calm dark green theme that is easy to read at night', hosted)));
  await tryIt('plugin', async () => { const x = await upPropose42('a panel with a text box that counts the words and characters I type', hosted); const o = brief(x);
    if (x.gate.ok) { const n = PLUG.items.length; const rec = await upApply42(x); o.installed = PLUG.items.length - n; o.tab = !!document.querySelector('.tab[data-view="' + rec.open + '"]'); upUndo42(rec.id); o.undone = PLUG.items.length === n; } return o; });
  await tryIt('localPlugin', async () => brief(await upPropose42('a panel that shows the current time and date', local)));
  await tryIt('core', async () => { const x = await upCore42('On the Home screen, give the send button (id home-send) a title attribute that says "Start working on it".', hosted);
    return { terms: x.terms, patches: x.patches.length, gate: x.gate && x.gate.ok, failed: x.gate ? x.gate.checks.filter(c => !c.ok).map(c => c.id + ': ' + c.label.slice(0, 80)) : [], verdict: x.verdict, hasEdit: !!x.out && /Start working on it/.test(x.out), notes: x.notes, raw: x.out ? '' : String(x.raw || '').slice(0, 300), cost: x.cost }; });
  return out;
}, { hosted, local });
await b.close(); r.errs = errs; console.log(JSON.stringify(r, null, 1));
