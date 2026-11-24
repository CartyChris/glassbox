// Instrumented server for the iOS simulator: serves the app with a probe injected, collects its log, hands it commands.
// usage: node simsrv.mjs <file.html> <port> <logfile>
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const [file, port, log] = process.argv.slice(2); const dir = path.dirname(file); const probe = path.join(path.dirname(new URL(import.meta.url).pathname), 'simprobe.js');
let q = [], waiters = [];
const send = (res, code, body, type = 'text/plain') => { res.writeHead(code, { 'content-type': type, 'cache-control': 'no-store' }); res.end(body); };
const body = req => new Promise(r => { let s = ''; req.on('data', d => s += d); req.on('end', () => r(s)); });
http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/__log') { const t = await body(req); fs.appendFileSync(log, t + '\n'); return send(res, 200, 'ok'); }
  if (u.pathname === '/__cmd') {   // the page long-polls; commands come from /__do
    const c = q.shift(); if (c) return send(res, 200, c);
    req.on('close', () => { waiters = waiters.filter(w => w.res !== res); });
    const t = setTimeout(() => { waiters = waiters.filter(w => w.res !== res); send(res, 204, ''); }, 20000); waiters.push({ res, t }); return; }
  if (u.pathname === '/__do') { const c = await body(req); const w = waiters.shift(); if (w) { clearTimeout(w.t); send(w.res, 200, c); } else q.push(c); return send(res, 200, w ? 'sent' : 'queued'); }
  if (u.pathname === '/' || u.pathname === '/index.html') {
    const f2 = fs.existsSync(path.join(path.dirname(probe), 'BUILD')) ? fs.readFileSync(path.join(path.dirname(probe), 'BUILD'), 'utf8').trim() : file; let h = fs.readFileSync(f2 || file, 'utf8'); const p = fs.readFileSync(probe, 'utf8');
    h = h.replace(/<head>/, '<head><scr' + 'ipt>' + p + '</scr' + 'ipt>'); return send(res, 200, h, 'text/html; charset=utf-8'); }
  if (u.pathname === '/manifest.webmanifest' || /icon.*\.(svg|png)$/.test(u.pathname)) {
    const f = path.join(process.env.GBREPO || dir, u.pathname); if (fs.existsSync(f)) return send(res, 200, fs.readFileSync(f), u.pathname.endsWith('svg') ? 'image/svg+xml' : u.pathname.endsWith('png') ? 'image/png' : 'application/manifest+json'); }
  send(res, 404, 'no');
}).listen(+port, '127.0.0.1', () => console.log('sim server on', port));
