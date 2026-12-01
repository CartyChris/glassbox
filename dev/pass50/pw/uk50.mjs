// Pass 50 end to end. usage: node uk50.mjs <base> <L1|L2|L3|S1|H1|all> [engine]
//   base: a GlassBox server that serves /linux isolated (glassbox-serve.py), e.g. http://127.0.0.1:8840
// L1: /linux is isolated; Linux boots on 4 cores (nproc 4, four loops take about as long as one), http://glassbox answers on several
//     cores (status, tabs, ask with a piped file, chat with history, put), the terminal works, the internet works, the saved disk
//     keeps a file across a power-off and a 1-core boot (where the page answers glassbox again), a second tab gets an unsaved copy,
//     and the unkernel.dev desktop is a credentialless, isolated frame with cpus=4.
// L2: the usual tab is not isolated: 1 core, the offer to open /linux on several cores, the desktop frame is not credentialless.
// L3: (webkit) /linux is not isolated where COEP credentialless is unknown: 1 core and it says why.
// S1: safety levels in Settings: Locked down makes a model's `ls` wait for the person; Full trust runs it without asking.
// H1: (bridge on 8791 running this pass's code) the glassbox command on this computer: status, tabs, ask streams, pipes, exit codes.
import { chromium, webkit } from 'playwright';
import http from 'node:http';
import { spawn } from 'node:child_process';
import path from 'node:path';
const [base = 'http://127.0.0.1:8840', which = 'all', eng = 'chromium'] = process.argv.slice(2);
const REPO = process.env.GB_REPO || path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../..');
const want = g => which === 'all' || which === g;
const APP = /^https:/.test(base) ? base + '/' : base + '/GlassBox.html';   // the live site serves GlassBox.html as a download
const results = {};
// a fake OpenAI-compatible model: echoes how many user turns it saw and the last one, a word at a time
const srv = http.createServer((q, r) => { r.setHeader('Access-Control-Allow-Origin', '*'); r.setHeader('Access-Control-Allow-Headers', '*'); r.setHeader('Access-Control-Allow-Methods', '*');
  if (q.method === 'OPTIONS') { r.writeHead(204); return r.end(); }
  if (/\/models/.test(q.url)) { r.writeHead(200, { 'Content-Type': 'application/json' }); return r.end('{"data":[{"id":"echo"},{"id":"shell"}]}'); }
  let body = ''; q.on('data', d => body += d); q.on('end', () => { const j = JSON.parse(body || '{}'), msgs = j.messages || [], users = msgs.filter(m => m.role === 'user');
    const last = String(users.length ? users[users.length - 1].content : '');
    let text = /shell/.test(j.model) ? (msgs.some(m => m.role === 'assistant') ? 'DONE: listed it' : '```sh\nls /\n```') : 'turns=' + users.length + ' last=' + last.replace(/\s+/g, ' ').slice(0, 200) + ' END';
    r.writeHead(200, { 'Content-Type': 'text/event-stream' }); const parts = text.match(/\S+\s*/g) || [text]; let i = 0;
    const t = setInterval(() => { if (r.destroyed) return clearInterval(t); if (i >= parts.length) { clearInterval(t); r.write('data: [DONE]\n\n'); return r.end(); }
      r.write('data: ' + JSON.stringify({ choices: [{ delta: { content: parts[i++] } }] }) + '\n\n'); }, 120); }); });
await new Promise(res => srv.listen(8897, '127.0.0.1', res));
const BLOCK = /:(11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//;
const boot = async (u, opts = {}) => {
  const b = opts.browser || await (eng === 'webkit' ? webkit : chromium).launch(); const ctx = opts.ctx || await b.newContext({ viewport: { width: 1280, height: 900 } });
  if (!opts.ctx) { await ctx.route(opts.bridge ? BLOCK : /:(8791|11434|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());
    if (process.env.GB48_LNA) await ctx.grantPermissions(['local-network-access']).catch(() => {}); }
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => { if (!/access control|Load failed|Failed to fetch|NetworkError/.test(e.message)) errs.push(e.message.slice(0, 160)); });
  await p.addInitScript(o => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true }));
    if (!o.keepUk) localStorage.setItem('gb.uk46', JSON.stringify({ distro: 'alpine', net: o.net || 'relay', persist: o.persist !== false, memoryMiB: 768, clis: [], cores: o.cores || 4 })); } catch (_) {} }, opts);
  await p.goto(u); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active'), null, { timeout: 60000 });
  await p.evaluate(() => { PROVIDERS.push({ id: 'fake50', label: 'Fake 50', base: 'http://127.0.0.1:8897/v1', key: 'test', on: true, viaBridge: false, models: ['echo', 'shell'], custom: [], synced: [], meta: {} });
    try { rebuildProviderModels(); } catch (_) {} });
  return { b, ctx, p, errs };
};
const sh = (p, c, user) => p.evaluate(async ([c, user]) => { const r = await __gb.UK.vm.exec('sh', ['-lc', c], user ? { user } : {}); return (String(r.stdout || '') + String(r.stderr || '')).trim().slice(0, 900); }, [c, user]);
const ukBoot = p => p.evaluate(async () => { go('unkernel'); await __gb.uk46Boot(); return { state: __gb.UK.state, err: __gb.UK.err, cores: __gb.UK.cores, multi: !!__gb.UK.multi, via: __gb.UK.gbVia, shared: !!__gb.UK.diskShared, terms: __gb.UK.terms.length }; });
const powerOff = p => p.evaluate(async () => { const vm = __gb.UK.vm; if (!vm) return; await vm.exec('sh', ['-c', 'sync; poweroff -f'], { user: 'root' }).catch(() => {});
  await Promise.race([vm.exited, new Promise(r => setTimeout(r, 8000))]); try { vm.stop(); } catch (_) {} await new Promise(r => setTimeout(r, 500)); });

if (want('L1')) {
  const { b, ctx, p, errs } = await boot(base + '/linux#pop=unkernel');
  const o = { iso: await p.evaluate(() => crossOriginIsolated) };
  await p.evaluate(async () => { const m = await import(UK46_SDK); await m.resetDataDisk({ name: 'glassbox-unkernel' }).catch(() => {}); });
  o.boot = await ukBoot(p);
  if (o.boot.state === 'on') {
    o.nproc = await sh(p, 'nproc');
    o.oneMs = await p.evaluate(async () => { const t = performance.now(); await __gb.UK.vm.exec('sh', ['-c', 'i=0; while [ $i -lt 60000 ]; do i=$((i+1)); done']); return Math.round(performance.now() - t); });
    o.fourMs = await p.evaluate(async () => { const t = performance.now(); await __gb.UK.vm.exec('sh', ['-c', 'for k in 1 2 3 4; do (i=0; while [ $i -lt 60000 ]; do i=$((i+1)); done) & done; wait']); return Math.round(performance.now() - t); });
    o.status = await sh(p, 'glassbox status');
    o.tabs = await sh(p, 'glassbox tabs | head -3');
    o.ask = await sh(p, 'printf "PIPED-LINE one\\nline two" | glassbox ask -m fake50/echo "QUESTION-A"');
    o.chat = await sh(p, 'printf "first\\nsecond\\n" | glassbox chat -m fake50/echo 2>/dev/null');
    o.put = await sh(p, 'printf "tab\\there \\"quoted\\"\\n" | glassbox put notes/p50.txt && glassbox get notes/p50.txt');
    o.putWs = await p.evaluate(() => String((WS.files || {})['notes/p50.txt'] || ''));
    o.badCmd = await sh(p, 'glassbox nope; echo rc=$?');
    o.badOpen = await sh(p, 'glassbox open no-such-tab; echo rc=$?');
    o.mount = await p.evaluate(async () => { await __gb.UK.vm.exec('sh', ['-c', 'echo made-on-4-cores > /mnt/glassbox/studio/l50.txt']); await new Promise(r => setTimeout(r, 1200)); return String((WS.files || {})['l50.txt'] || '').trim(); });
    o.net = await sh(p, 'wget -qO- -T 20 http://dl-cdn.alpinelinux.org/alpine/ 2>&1 | head -c 80');
    o.term = await p.evaluate(async () => { const t = __gb.UK.terms[0]; if (!t) return 'no terminal'; t.pty.write('echo TERM-$((40+2))\n'); await new Promise(r => setTimeout(r, 1500));
      const buf = t.x.buffer.active; let s = ''; for (let i = 0; i < buf.length; i++) s += buf.getLine(i).translateToString(true) + '\n'; return /TERM-42/.test(s) ? 'TERM-42' : s.slice(-200); });
    o.note = await p.evaluate(() => (document.getElementById('uk50-note') || {}).textContent || '');
    await sh(p, 'echo kept-on-disk > /root/p50.txt; sync', 'root');
    // a second tab while this one holds the disk
    const p2 = await ctx.newPage(); await p2.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
    await p2.goto(base + '/linux#pop=unkernel'); await p2.waitForFunction(() => window.__gb && document.querySelector('.view.active'), null, { timeout: 60000 });
    o.second = await ukBoot(p2); o.secondNote = await p2.evaluate(() => (document.getElementById('uk50-note') || {}).textContent || '');
    await powerOff(p2); await p2.close();
    await powerOff(p);
    // the same disk on one core: the file is there, and glassbox is answered by the page again
    await p.evaluate(() => { __gb.UK.cores = 0; UK46.cores = 1; saveUk46(); });
    o.boot1 = await ukBoot(p);
    if (o.boot1.state === 'on') { o.kept = await sh(p, 'cat /root/p50.txt', 'root'); o.hosts = await sh(p, 'grep -c glassbox /etc/hosts; true'); o.status1 = await sh(p, 'glassbox status | grep linux'); }
    await powerOff(p);
  }
  // the desktop in the isolated tab
  await p.evaluate(() => { UK46.cores = 4; saveUk46(); go('linuxdesk'); document.getElementById('uk48-start').click(); });
  await p.waitForTimeout(9000);
  o.desk = await p.evaluate(() => { const f = document.getElementById('uk48-frame'); return f ? { credentialless: f.hasAttribute('credentialless'), src: f.src } : null; });
  const fr = p.frames().find(f => /unkernel\.dev/.test(f.url()));
  o.deskIso = fr ? await fr.evaluate(() => crossOriginIsolated).catch(e => 'eval: ' + e.message.slice(0, 80)) : 'no frame';
  await p.evaluate(async () => { const m = await import(UK46_SDK); await m.resetDataDisk({ name: 'glassbox-unkernel' }).catch(() => {}); });
  const B = o.boot, ok = o.iso && B.state === 'on' && B.cores === 4 && B.multi && B.via === 'nc' && o.nproc === '4' && o.fourMs < o.oneMs * 2 &&
    /4 cores/.test(o.status) && /\n/.test(o.tabs) && /turns=1 last=QUESTION-A PIPED-LINE one line two END/.test(o.ask) && /turns=1 last=first/.test(o.chat) && /turns=2 last=second/.test(o.chat) &&
    o.putWs === 'tab\there "quoted"\n' && /rc=2/.test(o.badCmd) && /no such section/.test(o.badOpen) && /rc=[1-9]/.test(o.badOpen) && o.mount === 'made-on-4-cores' && /Index of|alpine/i.test(o.net) &&
    o.term === 'TERM-42' && /4 cores/.test(o.note) && o.second.state === 'on' && o.second.shared && /will not be kept/.test(o.secondNote) &&
    o.boot1 && o.boot1.state === 'on' && o.boot1.cores === 1 && o.kept === 'kept-on-disk' && o.hosts === '0' && /1 core/.test(o.status1 || '') &&
    o.desk && o.desk.credentialless && /cpus=4/.test(o.desk.src) && o.deskIso === true && !errs.length;
  results.L1 = { pass: ok, o, errs };
  await b.close();
}
if (want('L2')) {
  const { b, p, errs } = await boot(APP, { persist: false });
  const o = { iso: await p.evaluate(() => crossOriginIsolated) };
  await p.evaluate(() => { go('unkernel'); uk46Render(); });
  o.offer = await p.evaluate(() => { const a = document.getElementById('uk50-iso'); return a ? { href: a.getAttribute('href'), text: a.textContent } : null; });
  o.boot = await ukBoot(p);
  if (o.boot.state === 'on') { o.nproc = await sh(p, 'nproc'); o.status = await sh(p, 'glassbox status | grep linux'); o.ask = await sh(p, 'echo piped | glassbox ask -m fake50/echo hi'); await powerOff(p); }
  await p.evaluate(() => { go('linuxdesk'); document.getElementById('uk48-start').click(); }); await p.waitForTimeout(1500);
  o.desk = await p.evaluate(() => { const f = document.getElementById('uk48-frame'); return f ? { credentialless: f.hasAttribute('credentialless'), src: f.src } : null; });
  results.L2 = { pass: o.iso === false && o.offer && /\/linux#pop=unkernel$/.test(o.offer.href) && /4 cores/.test(o.offer.text) && o.boot.state === 'on' && o.boot.cores === 1 && o.nproc === '1' &&
    /1 core/.test(o.status || '') && /turns=1 last=hi piped/.test(o.ask || '') && o.desk && !o.desk.credentialless && /cpus=4/.test(o.desk.src) && !errs.length, o, errs };
  await b.close();
}
if (want('L3')) {
  const { b, p, errs } = await boot(base + '/linux#pop=unkernel', { persist: false });
  const o = { iso: await p.evaluate(() => crossOriginIsolated) };
  await p.evaluate(() => { go('unkernel'); uk46Render(); });
  o.note = await p.evaluate(() => (document.getElementById('uk50-note') || {}).textContent || '');
  o.boot = await ukBoot(p);
  if (o.boot.state === 'on') { o.nproc = await sh(p, 'nproc'); o.tabs = await sh(p, 'glassbox tabs | head -2'); await powerOff(p); }
  results.L3 = { pass: !o.iso && /cannot isolate/.test(o.note) && o.boot.state === 'on' && o.boot.cores === 1 && o.nproc === '1' && /\n/.test(o.tabs || '') && !errs.length, o, errs };
  await b.close();
}
if (want('S1')) {
  const { b, p, errs } = await boot(APP, { persist: false, net: 'off' });
  const o = {}; let dialogs = 0; p.on('dialog', d => { dialogs++; d.dismiss(); });
  await p.evaluate(() => go('settings')); await p.waitForTimeout(400);
  o.start = await p.evaluate(() => __gb.safe50Level(__gb.safe50Now()));
  o.buttons = await p.$$eval('[data-safe50]', bs => bs.map(x => x.textContent.trim()));
  await p.click('[data-safe50="locked"]'); await p.waitForTimeout(200);
  o.locked = await p.evaluate(() => ({ lvl: __gb.safe50Level(__gb.safe50Now()), trust: ASST.trust, tri: TRI.mode, net: UK46.net, now: document.getElementById('safe50-now').textContent }));
  const run = () => p.evaluate(async () => { const r = await uk48ShellRun({ goal: 'list the root folder', model: 'fake50/shell', maxSteps: 3 }); return r.steps.map(s => s.verdict).join(',') + '|' + r.status; });
  o.lockedRun = await run(); o.lockedDialogs = dialogs;
  await p.click('[data-safe50="open"]'); await p.waitForTimeout(200); dialogs = 0;
  o.open = await p.evaluate(() => ({ lvl: __gb.safe50Level(__gb.safe50Now()), trust: ASST.trust, net: UK46.net }));
  o.openRun = await run(); o.openDialogs = dialogs;
  await p.click('[data-safe50="balanced"]'); await p.waitForTimeout(200);
  o.back = await p.evaluate(() => ({ lvl: __gb.safe50Level(__gb.safe50Now()), trust: ASST.trust, net: UK46.net }));
  await p.evaluate(() => { ASST.trust = 'auto'; saveASST(); safe50Render(); }); o.custom = await p.evaluate(() => document.getElementById('safe50-now').textContent);
  await powerOff(p);
  results.S1 = { pass: o.buttons.length === 3 && o.locked.lvl === 'locked' && o.locked.trust === 'ask' && o.locked.tri === 'block' && /Locked down/.test(o.locked.now) &&
    /refused/.test(o.lockedRun) && o.lockedDialogs >= 1 && o.open.lvl === 'open' && o.open.trust === 'auto' && /^ran,done\|done$/.test(o.openRun) && o.openDialogs === 0 &&
    o.back.lvl === 'balanced' && o.back.trust === 'changes' && o.back.net === 'off' && /Custom/.test(o.custom) && /tool approvals/.test(o.custom) && !errs.length, o, errs };
  await b.close();
}
if (want('H1')) {
  const { b, p, errs } = await boot(APP, { bridge: true, persist: false });
  const o = {};
  o.paired = await p.waitForFunction(() => typeof UK48_GB !== 'undefined' && UK48_GB.on, null, { timeout: 30000 }).then(() => true, () => false);
  const cli = (args, input) => new Promise(res => { const c = spawn('node', ['glassbox-bridge.mjs', ...args], { cwd: REPO }); let out = '', err = ''; const t0 = Date.now(), stamps = [];
    c.stdout.on('data', d => { out += d; stamps.push(Date.now() - t0); }); c.stderr.on('data', d => err += d);
    if (input != null) c.stdin.end(input); else c.stdin.end();
    c.on('exit', code => res({ code, out: out.trim().slice(0, 3000), err: err.trim().slice(0, 300), first: stamps[0], last: stamps[stamps.length - 1], chunks: stamps.length })); });
  o.status = await cli(['status']);
  o.tabs = await cli(['tabs']);
  o.ask = await cli(['ask', '-m', 'fake50/echo', 'HOST-QUESTION'], 'piped from the mac');
  o.bad = await cli(['open', 'no-such-tab']);
  o.put = await cli(['put', 'host/p50.txt'], 'from the host terminal\n');
  o.putWs = await p.evaluate(() => String((WS.files || {})['host/p50.txt'] || ''));
  o.help = await cli(['help']);
  results.H1 = { pass: o.paired && o.status.code === 0 && /bridge\s+http:\/\/127\.0\.0\.1:8791/.test(o.status.out) && /model /.test(o.status.out) && o.tabs.code === 0 && o.tabs.out.split('\n').length > 5 &&
    o.ask.code === 0 && /turns=1 last=HOST-QUESTION piped from the mac END/.test(o.ask.out) && o.ask.chunks >= 3 && o.ask.last - o.ask.first > 400 &&
    o.bad.code === 1 && /^glassbox: no such section: no-such-tab$/.test(o.bad.err) && o.put.code === 0 && o.putWs === 'from the host terminal\n' && /alias glassbox=/.test(o.help.out) && !errs.length, o, errs };
  await b.close();
}
srv.close();
for (const [g, r] of Object.entries(results)) { console.log(JSON.stringify({ [g]: r }).slice(0, 2600)); console.log((r.pass ? 'PASS ' : 'FAIL ') + g); }
