// Terminal: the real start script prints a connect code; pasting it in the Terminal tab opens a real shell. usage: node term42.mjs <url> <dirWithStartScriptAndPfterm>
import { chromium } from 'playwright'; import { spawn, execSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const [url, dir] = process.argv.slice(2);
const home = fs.mkdtempSync(path.join(os.tmpdir(), 'gbhome-')), root = fs.mkdtempSync(path.join(os.tmpdir(), 'gbroot-'));
const child = spawn('bash', [path.join(dir, 'start-terminal.sh')], { cwd: root, env: Object.assign({}, process.env, { HOME: home, GLASSBOX_TERM_PORT: '8852', CODESPACE_NAME: '' }) });
let printed = ''; child.stdout.on('data', d => printed += d); child.stderr.on('data', d => printed += d);
for (let i = 0; i < 60 && !/connect code : gbt1\./.test(printed); i++) await new Promise(r => setTimeout(r, 200));
const code = (printed.match(/connect code : (gbt1\.[A-Za-z0-9_-]+)/) || [])[1] || '';
for (let i = 0; i < 40; i++) { try { if ((await fetch('http://127.0.0.1:8852/health')).ok) break; } catch (_) {} await new Promise(r => setTimeout(r, 150)); }
const tokenMode = fs.existsSync(path.join(home, '.glassbox/term-token')) ? (fs.statSync(path.join(home, '.glassbox/term-token')).mode & 0o777).toString(8) : 'missing';
let hasTmux = false; try { execSync('command -v tmux', { stdio: 'ignore' }); hasTmux = true; } catch (_) {}
const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
let r = {};
try {
  await p.goto(url, { waitUntil: 'load' }); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(600);
  r = await p.evaluate(async ({ code }) => {
    const sleep = ms => new Promise(r => setTimeout(r, ms)), out = {};
    go('terminal'); await sleep(600);
    const inp = document.getElementById('ct42-code'), btn = document.getElementById('ct42-go'); out.field = [!!inp, inp && inp.type, !!btn];
    const parsed = ctCode42(code); out.parsed = [parsed.url, parsed.local, (parsed.token || '').length >= 16];
    const noAuth = await fetch(parsed.url + '/fs/list'); out.noToken = noAuth.status;
    inp.closest('details') && (inp.closest('details').open = true);
    inp.value = 'not a code'; btn.click(); await sleep(200); out.badRefused = !CT38.sess;
    inp.value = 'here it is: ' + code; btn.click();
    for (let i = 0; i < 60 && !(CT38.io && CT38.term); i++) await sleep(150);
    out.connected = [!!CT38.io, CT38.io && CT38.io.transport, inp.value === ''];
    if (!CT38.io) return out;
    await sleep(1200);
    const text = () => { const buf = CT38.term.buffer.active; let t = ''; for (let i = 0; i < buf.length; i++) t += (buf.getLine(i)?.translateToString(true) || '') + '\n'; return t.replace(/\x1b\[[0-9;?]*[a-zA-Z]/g, ''); };
    CT38.io.send('echo $((6*7)); pwd; echo DONE-$((1+1))\r'); await sleep(1800);
    const t = text(); out.ran = [/\n42\n/.test('\n' + t), /DONE-2/.test(t), /gbroot-/.test(t)];
    // the shared-session preset: with tmux it opens the session named glassbox; without it, it says what to install
    CT38.io.send(CT42_TMUX + '\r'); await sleep(2200); const t2 = text(); out.tmux = /tmux is not installed/.test(t2) ? 'not-installed-message' : /glassbox/.test(t2) ? 'session' : 'unknown';
    CT38.io.close(); return out;
  }, { code });
} finally { await b.close(); child.kill(); try { execSync("pkill -f 'pfterm.py --port 8852'", { stdio: 'ignore' }); } catch (_) {} fs.rmSync(home, { recursive: true, force: true }); fs.rmSync(root, { recursive: true, force: true }); }
r.printed = /GlassBox terminal host/.test(printed) && /address      : http:\/\/127\.0\.0\.1:8852/.test(printed); r.tokenMode = tokenMode; r.hasTmux = hasTmux; r.errs = errs;
const ok = r.printed && code && tokenMode === '600' && r.field[0] && r.field[1] === 'password' && r.parsed[0] === 'http://127.0.0.1:8852' && r.parsed[1] === true && r.parsed[2] && r.noToken === 401 && r.badRefused &&
  r.connected[0] && r.connected[2] && r.ran.every(Boolean) && (hasTmux ? r.tmux === 'session' : r.tmux === 'not-installed-message') && !errs.length;
console.log(JSON.stringify(r));
console.log(ok ? 'PASS terminal: start-terminal.sh prints a code, pasting it opens a real shell (' + r.connected[1] + '); token file is 0600; no token → 401; tmux preset ' + r.tmux : 'FAIL terminal');
