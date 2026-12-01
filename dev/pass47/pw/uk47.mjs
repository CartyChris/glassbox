// The bridge inside Unkernel's Linux, as a phone would use it: no bridge on any computer is reachable, the page is served
// from the live site's origin (so the relay choice is the real one), and from the page:
//   the bridge starts in Linux and GlassBox pairs with it; an MCP server over stdio answers tools/list through it (a tiny
//   node server written into Linux, and a real npx package when the network allows); the proxy fetches a site; the
//   glassbox command works with the internet off (no curl to install); sign-in links and codes printed in a terminal become
//   buttons; Grok Build is one of the CLIs.
// usage: node uk47.mjs [build url] [engine]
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
const [src = 'http://127.0.0.1:8839/GB47.html', eng = 'chromium'] = process.argv.slice(2);
const LIVE = 'https://glassbox-jet.vercel.app/uk47-probe.html';
const b = await (eng === 'webkit' ? webkit : chromium).launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
const html = await (await fetch(src)).text();
await ctx.route(LIVE, r => r.fulfill({ status: 200, contentType: 'text/html', body: html }));
await serveImage(ctx);
await ctx.route('https://glassbox-jet.vercel.app/glassbox-bridge.mjs', async r => { const t = await (await fetch(src.replace(/[^/]*$/, '') + 'glassbox-bridge.mjs')).text(); r.fulfill({ status: 200, contentType: 'text/javascript', body: t }); });
await ctx.route(/:(11434|8791|8792|8890|9137|8787|8000|8888|1234|11435|8080|8321)\//, r => r.abort());   // a phone: no computer bridge
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => { if (!/access control|Load failed|Failed to fetch/.test(e.message)) errs.push(e.message.slice(0, 160)); });
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); localStorage.setItem('gb.uk46', JSON.stringify({ distro: 'alpine', net: 'relay', persist: false, memoryMiB: 1024, clis: [] })); } catch (_) {} });
await p.goto(LIVE); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active'));
const o = { origin: await p.evaluate(() => location.origin), relay: await p.evaluate(() => __gb.uk47Relay(location.origin)) };
o.bridgeBefore = await p.evaluate(() => !!BRIDGE_INFO);
await p.evaluate(() => go('unkernel'));
const t0 = Date.now(); o.started = await p.evaluate(() => __gb.uk47BridgeStart()); o.startMs = Date.now() - t0;
o.state = await p.evaluate(() => ({ src: __gb.UK47R.src, on: __gb.UK47R.on, err: __gb.UK47R.err, active: BRIDGE_ACTIVE, kind: BRIDGE_KIND, saved: settings.bridge, log: __gb.UK47R.log.slice(-300) }));
const sh = c => p.evaluate(async c => { const r = await __gb.UK.vm.exec('sh', ['-lc', c]); return (String(r.stdout || '') + String(r.stderr || '')).trim().slice(0, 400); }, c);
if (o.started) {
  // a stdio MCP server, the way the Unreal/Godot/Playwright connectors are run
  await p.evaluate(() => __gb.UK.mem.writeFile('/bin/echo-mcp.mjs', `import readline from 'node:readline';const rl=readline.createInterface({input:process.stdin});
rl.on('line',l=>{let m;try{m=JSON.parse(l);}catch{return;}if(m.id==null)return;const r=m.method==='initialize'?{protocolVersion:'2025-06-18',capabilities:{tools:{}},serverInfo:{name:'echo',version:'1'}}
:m.method==='tools/list'?{tools:[{name:'echo_from_linux',description:'echo',inputSchema:{type:'object'}}]}:{};process.stdout.write(JSON.stringify({jsonrpc:'2.0',id:m.id,result:r})+'\\n');});`, { mode: 0o644 }));
  o.stdio = await p.evaluate(async () => { try { const r = await bridgePost('/mcp', { cmd: 'node /mnt/glassbox/bin/echo-mcp.mjs', rpc: { jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} } }); return JSON.stringify(r).slice(0, 200); } catch (e) { return 'ERR ' + e.message; } });
  o.proxy = await p.evaluate(async () => { try { const r = await bridgePost('/proxy', { url: 'https://registry.npmjs.org/-/package/playwright/dist-tags', method: 'GET' }); return JSON.stringify(r).slice(0, 160); } catch (e) { return 'ERR ' + e.message; } });
  o.npx = await p.evaluate(async () => { try { const r = await bridgePost('/mcp', { cmd: 'npx -y @modelcontextprotocol/server-everything', rpc: { jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} } }); const t = JSON.stringify(r); return (t.match(/"name"/g) || []).length + ' tools · ' + t.slice(0, 80); } catch (e) { return 'ERR ' + e.message; } });
}
try {
o.internet = await sh('wget -qO- -T 20 https://api.github.com/zen 2>&1 | head -c 120');
// sign-in links and codes become buttons
await p.evaluate(async () => { const t = __gb.UK.terms[0]; t.pty.write('printf "Open https://auth.example.com/device and enter the code ABCD-EFGH\\n"\n'); });
await p.waitForTimeout(2500);
o.links = await p.evaluate(() => [...document.querySelectorAll('#uk47-links a, #uk47-links button')].map(x => x.textContent.trim()));
o.grok = await p.evaluate(() => !!(window.__gb && __gb.UK47_LOGIN.grok) && /grok login --device-auth/.test(__gb.UK47_LOGIN.grok.cmd));
// stop: GlassBox drops the Linux bridge
await p.evaluate(() => __gb.uk47BridgeStop()); o.afterStop = await p.evaluate(() => ({ on: __gb.UK47R.on, active: BRIDGE_ACTIVE }));
// the glassbox command with the internet off: the curl stand-in cannot POST and cannot be replaced, node answers instead
await p.evaluate(async () => { __gb.UK.vm.stop(); await new Promise(r => setTimeout(r, 1500)); localStorage.setItem('gb.uk46', JSON.stringify({ distro: 'alpine', net: 'off', persist: false, memoryMiB: 768, clis: [] })); });
await p.reload(); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.evaluate(() => go('unkernel'));
await p.evaluate(() => __gb.uk46Boot());
o.offlineTool = await sh('glassbox open studio; echo; glassbox tabs | head -c 60');
} catch (e) { o.crash = String(e && e.message || e).slice(0, 300); }   // report, do not die
o.errs = errs;
console.log(JSON.stringify(o, null, 1));
const ok = !o.crash && o.relay === 'wss://wisp.mercurywork.shop/' && !o.bridgeBefore && o.started && o.state.kind === 'local' && /glassbox-linux\.invalid/.test(o.state.active) && !/invalid/.test(o.state.saved || '') &&
  /echo_from_linux/.test(o.stdio || '') && /"latest"/.test(o.proxy || '') && !/^ERR/.test(o.proxy || 'ERR') && /[A-Za-z]{4,}/.test(o.internet) &&
  o.links.some(x => /auth\.example\.com/.test(x)) && o.links.some(x => /ABCD-EFGH/.test(x)) && o.grok && !o.afterStop.on && !/glassbox-linux/.test(o.afterStop.active || '') &&
  /"id"|\bhome\s+Home/.test(o.offlineTool) && !errs.length;
console.log((ok ? 'PASS' : 'FAIL') + ' bridge in Linux (' + eng + ', as a phone, from the live origin): starts and pairs, an MCP server over stdio answers, the proxy works, internet through the open relay, sign-in links and codes become buttons, the glassbox command works offline; npx MCP server: ' + (o.npx || 'not run'));
await b.close();
