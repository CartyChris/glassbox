import { chromium } from 'playwright';
const b = await chromium.launch(); const p = await b.newPage(); await p.goto('http://127.0.0.1:8839/base45.html', { waitUntil: 'domcontentloaded' });
console.log(await p.evaluate(() => new Promise(res => { const t = Date.now(); let ws; try { ws = new WebSocket('wss://wisp.unkernel.dev:6680/'); } catch (e) { return res('throw ' + e.message); }
  ws.binaryType = 'arraybuffer'; let first = null;
  ws.onopen = () => { /* wisp server sends CONTINUE (type 3) for stream 0 on connect */ setTimeout(() => res(JSON.stringify({ open: true, ms: Date.now() - t, firstPacketType: first })), 1500); };
  ws.onmessage = e => { if (first == null) first = new Uint8Array(e.data)[0]; };
  ws.onerror = () => res('error after ' + (Date.now() - t) + 'ms'); ws.onclose = e => res('closed ' + e.code + ' ' + e.reason); setTimeout(() => res('timeout'), 15000); })));
await b.close();
