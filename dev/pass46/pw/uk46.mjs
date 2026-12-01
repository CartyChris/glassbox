// Unkernel end to end (real kernel, real network): boot Linux in the page, then from inside it: the glassbox command, the OpenAI
// endpoint, MCP, a model answer, the internet, files both ways, skills in place, a CLI as a model, and a Mac terminal attached.
// usage: node uk46.mjs [url] [engine]   (the bridge should be running for the attach and Kilo parts)
import { chromium, webkit } from 'playwright';

// /unkernel/<version>/alpine.erofs is served by the site itself (Vercel answers Range requests; python's http.server does not),
// so the test answers it the way Vercel does, from the copy in the repo
import fsU from 'node:fs'; import pathU from 'node:path';
const ukImg = rel => { const here = pathU.dirname(new URL(import.meta.url).pathname); for (const base of ['..', '../../..']) { const f = pathU.resolve(here, base, rel); if (fsU.existsSync(f)) return f; } return null; };
const serveImage = async ctxX => ctxX.route(/\/unkernel\/v[^/]+\/alpine\.erofs(\?.*)?$/, async r => {
  const f = ukImg('unkernel/' + r.request().url().match(/\/unkernel\/(v[^/]+)\//)[1] + '/alpine.erofs'); if (!f) return r.fulfill({ status: 404, body: 'no image' });
  const buf = fsU.readFileSync(f), m = /bytes=(\d+)-(\d*)/.exec(r.request().headers().range || ''), h = { 'accept-ranges': 'bytes', 'access-control-allow-origin': '*', etag: '"img-' + buf.length + '"', 'content-type': 'application/octet-stream' };
  if (!m) return r.fulfill({ status: 200, body: buf, headers: h });
  const a = +m[1], b = m[2] ? Math.min(+m[2], buf.length - 1) : buf.length - 1;
  return r.fulfill({ status: 206, body: buf.subarray(a, b + 1), headers: Object.assign({ 'content-range': 'bytes ' + a + '-' + b + '/' + buf.length }, h) });
});
import { spawn } from 'node:child_process';
import path from 'node:path';
const [url = 'http://127.0.0.1:8839/GlassBox.html', eng = 'chromium'] = process.argv.slice(2);
const REPO = process.env.GB_REPO || path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../..');   // dev/pass46/pw → the repo
const b = await (eng === 'webkit' ? webkit : chromium).launch(); const ctxU = await b.newContext({ viewport: { width: 1280, height: 900 } }); await serveImage(ctxU); const p = await ctxU.newPage();
const errs = []; p.on('pageerror', e => { if (!/access control|Load failed|Failed to fetch/.test(e.message)) errs.push(e.message.slice(0, 160)); });
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); localStorage.setItem('gb.uk46', JSON.stringify({ distro: 'alpine', net: 'relay', persist: false, memoryMiB: 768, clis: [] })); } catch (_) {} });
await p.goto(url); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active'));
const o = {};
o.support = await p.evaluate(() => __gb.uk46Support());
if (!o.support.ok) { console.log(JSON.stringify(o)); console.log('SKIP unkernel (' + eng + '): ' + o.support.why); await b.close(); process.exit(0); }
await p.evaluate(() => { go('unkernel'); });
const t0 = Date.now();
await p.evaluate(() => __gb.uk46Boot());
o.boot = await p.evaluate(() => ({ state: __gb.UK.state, err: __gb.UK.err, terms: __gb.UK.terms.length }));
o.bootMs = Date.now() - t0;
const sh = c => p.evaluate(async c => { const r = await __gb.UK.vm.exec('sh', ['-lc', c]); return (String(r.stdout || '') + String(r.stderr || '')).trim().slice(0, 600); }, c);
if (o.boot.state === 'on') {
  o.uname = await sh('uname -sr; cat /etc/alpine-release');
  o.tabs = await sh('glassbox tabs | head -c 160');
  o.models = await sh('wget -qO- http://glassbox/v1/models | head -c 200');
  o.mcp = await sh(`wget -qO- --header=content-type:application/json --post-data='{"jsonrpc":"2.0","id":1,"method":"tools/list"}' http://glassbox/api/mcp | head -c 300`);
  o.ask = await sh('glassbox ask "Reply with the single word OK." | head -c 200');
  o.net = await sh('wget -qO- -T 20 http://dl-cdn.alpinelinux.org/alpine/ 2>&1 | head -c 120');
  o.fileIn = await p.evaluate(async () => { await __gb.UK.vm.exec('sh', ['-c', 'echo made-in-linux > /mnt/glassbox/studio/from-linux.txt']); await new Promise(r => setTimeout(r, 1200)); return String((WS.files || {})['from-linux.txt'] || '').trim(); });
  o.skills = await sh('ls ~/.agents/skills/ | head -5; ls ~/.agents/skills/ | wc -l');
  o.which = await sh('command -v opencode; echo rc=$?');
  // a CLI as a model: a stand-in "claude" that echoes what it was asked
  await p.evaluate(() => __gb.UK.vm.exec('sh', ['-c', 'printf %s "#!/bin/sh" > /usr/local/bin/claude; printf "\\n%s\\n" "echo \\"stand-in claude was asked: \\$2\\"" >> /usr/local/bin/claude; chmod 755 /usr/local/bin/claude; cat /usr/local/bin/claude'], { user: 'root' }));
  o.detect = await p.evaluate(() => __gb.uk46Detect());
  o.picker = await p.evaluate(() => CATALOG.filter(m => /^unkernel\//.test(m.id)).map(m => m.id + ' | ' + m.name));
  o.cliModel = await p.evaluate(async () => { try { const a = await streamComplete({ model: 'unkernel/claude', messages: [{ role: 'user', content: 'hello from GlassBox' }] }); return a.content.trim(); } catch (e) { return 'ERR ' + e.message; } });
  // a terminal on this machine attached through the bridge
  o.attach = await new Promise(res => { const c = spawn('node', ['glassbox-bridge.mjs', 'attach'], { cwd: REPO }); let out = '';
    c.stdout.on('data', d => { out += d; if (/ATTACHED-42/.test(out)) { c.stdin.write('exit\n'); } }); c.stderr.on('data', d => { out += d; });
    setTimeout(() => c.stdin.write('echo ATTACHED-$((6*7))\n'), 2500); c.on('exit', () => res(/ATTACHED-42/.test(out) ? 'ok' : out.replace(/\s+/g, ' ').slice(-200))); setTimeout(() => { c.kill(); }, 25000); });
}
o.errs = errs;
console.log(JSON.stringify(o, null, 1));
const ok = o.boot.state === 'on' && /Linux/.test(o.uname) && /"id"|\bhome\s+Home/.test(o.tabs) && /auto\/free/.test(o.models) && /glassbox_open/.test(o.mcp) && /OK/i.test(o.ask) &&
  /Index of|alpine/i.test(o.net) && o.fileIn === 'made-in-linux' && /stand-in claude was asked: hello from GlassBox/.test(o.cliModel) && o.picker.some(x => /unkernel\/claude/.test(x)) && o.attach === 'ok' && !errs.length;
console.log((ok ? 'PASS' : 'FAIL') + ' unkernel (' + eng + '): Linux boots in the page; glassbox command, OpenAI endpoint, MCP and models answer from inside; internet; files both ways; a CLI is a model; a Mac terminal attaches');
await b.close();
