// One runner for the pass-42 and pass-43 gates. usage: node gates42.mjs <gate>  (expects the dev tree: pw/ holds the pass-42 and pass-43 scripts side by side; GB_URL, GB_REPO override)   → prints "PASS …" or "FAIL …" (plus the deciding numbers)
import { execFileSync, execSync } from 'node:child_process'; import fs from 'node:fs'; import crypto from 'node:crypto'; import path from 'node:path'; import os from 'node:os';
const W = process.env.GB_WORK || path.join(os.homedir(), 'glassbox-work'), URL0 = process.env.GB_URL || 'http://127.0.0.1:8839/GlassBox.html', REPO = process.env.GB_REPO || path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/%20/g, ' ')), '../../..'), LIVE = 'https://glassbox-jet.vercel.app/';
const gate = process.argv[2];
const run = (file, args, env) => { try { return execFileSync('node', [path.join(W, 'pw', file), ...args], { encoding: 'utf8', env: Object.assign({}, process.env, env || {}), timeout: 900000, maxBuffer: 64 << 20 }); } catch (e) { return String(e.stdout || '') + String(e.stderr || '') + '\nEXIT ' + e.status; } };
const say = (ok, msg) => { console.log((ok ? 'PASS ' : 'FAIL ') + msg); process.exit(ok ? 0 : 1); };
const last = (out, re) => (out.split('\n').filter(l => re.test(l)).pop() || '');
/* Old build vs new build measured back to back by ab42.mjs (three alternating runs each, medians). Absolute times swing
   with whatever else the machine is doing; the ratio between two builds measured in the same minutes does not. */
const ab = () => { const f = path.join(W, 'ab42-summary.json'), html = path.join(W, 'GlassBox.html');
  if (!fs.existsSync(f) || fs.statSync(f).mtimeMs < fs.statSync(html).mtimeMs) { execFileSync('node', [path.join(W, 'pw', 'ab42.mjs')], { encoding: 'utf8', timeout: 3600000 }); }
  const j = JSON.parse(fs.readFileSync(f, 'utf8')), cut = k => Math.round(100 * (1 - j[k][1] / j[k][0])), txt = k => `${j[k][0]} → ${j[k][1]} (${cut(k) >= 0 ? "−" + cut(k) : "+" + (-cut(k))}%)`; return { j, cut, txt }; };
const both = (file, extra) => ['chromium', 'webkit'].map(e => last(run(file, [URL0, e, ...(extra || [])]), /^(PASS|FAIL)/));
if (gate === 'boot') { const a = ab(); say(a.cut('boot long tasks ms') >= 25, `boot long tasks ${a.txt('boot long tasks ms')} ms, ready ${a.txt('boot ready ms')} ms — old vs new, back to back, 4× CPU throttle, medians of 3 (needs −25%)`); }
else if (gate === 'tabs') { const a = ab(); say(a.cut('tab p50 first') >= 40 && a.cut('tab p50 second') >= 40 && a.cut('tab p95 first') >= 45 && a.cut('tab p95 second') >= 45, `tab switch p50 ${a.txt('tab p50 first')} first visit, ${a.txt('tab p50 second')} second; p95 ${a.txt('tab p95 first')}, ${a.txt('tab p95 second')}; slowest tab ${a.txt('tab slowest')} ms (needs −40% p50, −45% p95)`); }
else if (gate === 'stream') { const a = ab(), eq = both('stream42.mjs'); say(a.cut('stream render ms') >= 60 && eq.every(l => /^PASS/.test(l)), `streaming render ${a.txt('stream render ms')} ms per 300 updates (needs −60%); ${eq.join(' | ')}`); }
else if (gate === 'thread') { const a = ab(); say(a.cut('thread re-render ms') >= 65 && a.cut('thread per update ms') >= 25, `200-message thread: re-render ${a.txt('thread re-render ms')} ms (needs −65%), per streamed update ${a.txt('thread per update ms')} ms (needs −25%); first full render ${a.txt('thread full render')} ms`); }
else if (gate === 'idle') { const a = ab(); say(a.cut('idle ms / 5 s') >= 60, `idle main-thread work ${a.txt('idle ms / 5 s')} ms per 5 s (needs −60%)`); }
else if (gate === 'gauntlet') { const rows = [];
  for (const [e, w] of [['chromium', '375,420,768,1440'], ['webkit', '390,1024']]) { const o = run('crawl.mjs', [URL0, e, w]); let j; try { j = JSON.parse(o.slice(o.indexOf('{'))); } catch (_) { say(false, 'crawl ' + e + ' did not report: ' + o.slice(-200)); }
    for (const [k, v] of Object.entries(j.out)) rows.push({ k: e + ' ' + k, g: v.gauntlet, ok: /^(\d+)\/\1$/.test(v.gauntlet) && !v.over.length && !v.errors.length && !v.fails.length, views: v.views }); }
  say(rows.length === 6 && rows.every(r => r.ok), rows.map(r => r.k + ': ' + r.g + ', ' + r.views + ' tabs').join('; ') + '; no overflow, no page errors'); }
else if (gate === 'sabotage') { const o = run('sabasync.mjs', [URL0]); let j = {}; try { j = JSON.parse(last(o, /^\{/)); } catch (_) {} say(j.n > 300 && j.caught === j.n && j.green === true, `${j.caught}/${j.n} sabotages caught, suite green again afterwards, ${j.sec} s, longest pause ${j.maxGapMs} ms; uncaught: ${JSON.stringify(j.uncaught || '?')}`); }
else if (gate === 'layout') { const a = last(run('overlap39.mjs', [URL0, '440'], { OPEN: '1' }), /^TOTAL/), b = last(run('overlap39.mjs', [URL0, '375'], { OPEN: '1', ENG: 'chromium' }), /^TOTAL/), e = last(run('emoleft39.mjs', [URL0]), /^LEFT/);
  say(/^TOTAL 0 /.test(a) && /^TOTAL 0 /.test(b) && /^LEFT 0/.test(e), `WebKit 440: ${a}; Chromium 375: ${b}; emoji drawn in the interface: ${e}`); }
else if (gate === 'nod' || gate === 'trust') { const o = run('nod42.mjs', [URL0, REPO]); const l = last(o, new RegExp('^(PASS|FAIL) ' + gate)); say(/^PASS/.test(l), l.replace(/^(PASS|FAIL) /, '')); }
else if (gate === 'platforms') { const l = last(run('plat42.mjs', [URL0]), /^(PASS|FAIL)/); say(/^PASS/.test(l), l.replace(/^(PASS|FAIL) /, '')); }
else if (gate === 'agent') { const l = last(run('agent42.mjs', [URL0]), /^(PASS|FAIL)/); say(/^PASS/.test(l), l.replace(/^(PASS|FAIL) /, '')); }
else if (gate === 'native') { const res = ['chromium', 'webkit'].map(e => { const o = run('nat42.mjs', [URL0, e, '0', '2000']); try { return JSON.parse(o.slice(o.indexOf('{'))); } catch (_) { return null; } });
  const ok = res.every(j => j && j.init && Object.values(j.ds).every(v => v === true || v.same === true) && j.ds.smallSame && !j.errs.length), x = res.map(j => j ? Math.min(...Object.entries(j.ds).filter(([k, v]) => v.x && !/^300|leak300/.test(k)).map(([k, v]) => v.x)) : 0), x300 = res.map(j => j ? j.ds['300@0.85'].x : 0);
  const led = fs.existsSync(path.join(W, 'native/LEDGER.md')) && /not shipped/i.test(fs.readFileSync(path.join(W, 'native/LEDGER.md'), 'utf8'));
  say(ok && x.every(v => v >= 3) && x300.every(v => v >= 3) && led, `Rust join identical to the JavaScript reference in Chromium and WebKit at 300/1000/2000 rows and three thresholds; speed-up at 300 rows ${x300.join('× / ')}×, at 1,000+ rows at least ${x.join('× / ')}×; JS path below 200 rows agrees; ledger lists the C scanner as measured and not shipped`); }
else if (gate === 'ui') { const l = last(run('ui42.mjs', [URL0]), /^(PASS|FAIL)/); say(/^PASS/.test(l), l.replace(/^(PASS|FAIL) /, '')); }
else if (gate === 'upgrade') { const l = both('up42.mjs'); say(l.every(x => /^PASS/.test(x)), 'Chromium and WebKit: ' + l[0].replace(/^(PASS|FAIL) /, '')); }
else if (gate === 'core') { const l = both('core42.mjs'); say(l.every(x => /^PASS/.test(x)), 'Chromium and WebKit: ' + l[0].replace(/^(PASS|FAIL) /, '')); }
else if (gate === 'terminal') { const l = last(run('term42.mjs', [URL0, path.join(REPO, 'cloud')]), /^(PASS|FAIL)/); say(/^PASS/.test(l), l.replace(/^(PASS|FAIL) /, '')); }
else if (gate === 'iosbar') { const now = last(run('iosprobe.mjs', [URL0]), /^(PASS|FAIL)/), was = last(run(fs.existsSync(path.join(W, 'pw', '../../pass43/pw/iosprobe.mjs')) ? '../../pass43/pw/iosprobe.mjs' : 'iosprobe.mjs', [URL0.replace(/GlassBox\.html$/, 'base43.html')]), /^(PASS|FAIL)/);
  say(/^PASS/.test(now) && /^FAIL/.test(was), 'new build: ' + now + ' | pass-42 build: ' + was); }
else if (gate === 'tabbar') { const l = ['webkit', 'chromium'].map(e => last(run('bar43.mjs', [URL0, e]), /^(PASS|FAIL)/)); say(l.every(x => /^PASS/.test(x)), l.map(x => x.slice(0, 60)).join(' | ') + ' — ' + l[0].replace(/^(PASS|FAIL) bar \(\w+\): /, '')); }
else if (gate === 'trustboot') { const l = last(run('trustboot42.mjs', [URL0]), /^(PASS|FAIL)/); say(/^PASS/.test(l), l.replace(/^(PASS|FAIL) /, '')); }
else if (gate === 'live') { const sha = b => crypto.createHash('sha256').update(b).digest('hex');
  const local = fs.readFileSync(path.join(REPO, 'GlassBox.html')), build = (String(local).match(/const APP_BUILD='([0-9a-f]+)'/) || [])[1];
  const res = await fetch(LIVE + '?t=' + Date.now(), { cache: 'no-store' }); const live = Buffer.from(await res.arrayBuffer());
  const same = sha(live) === sha(local), idx = sha(fs.readFileSync(path.join(REPO, 'index.html'))) === sha(local);
  let head = ''; try { head = execSync('git -C "' + REPO + '" status -sb | head -1', { encoding: 'utf8' }).trim(); } catch (_) {}
  const g = ['420', '1440'].map(w => { const o = run('g42.mjs', [LIVE, 'chromium', w]); try { const j = JSON.parse(o.slice(o.indexOf('{'))); return j.passed + '/' + j.total + (j.errs.length ? ' errors:' + j.errs.length : ''); } catch (_) { return 'no report'; } });
  let dmg = ''; try { dmg = execSync('cd "' + REPO + '" && bash desktop/build-desktop.sh --check 2>&1 | tail -1', { encoding: 'utf8' }).trim(); } catch (e) { dmg = String(e.stdout || e.message).trim().split('\n').pop(); }
  say(same && idx && g.every(x => /^(\d+)\/\1$/.test(x)) && !/ahead|behind/.test(head), `live build ${build}: ${same ? 'same bytes as the repo file' : 'DIFFERENT bytes'} (sha256 ${sha(live).slice(0, 16)}), index.html ${idx ? 'identical' : 'DIFFERS'}; live gauntlet at 420 and 1440: ${g.join(', ')}; git: ${head}; desktop: ${dmg}`); }
else say(false, 'unknown gate ' + gate);
