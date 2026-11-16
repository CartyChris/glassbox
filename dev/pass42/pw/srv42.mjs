// Test doubles for pass 42. Each enforces the real service's contract so a wrong client fails here, not in production.
import http from 'node:http'; import { spawn } from 'node:child_process'; import crypto from 'node:crypto'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const json = (res, code, obj, extra) => { res.writeHead(code, Object.assign({ 'Content-Type': 'application/json' }, extra || {})); res.end(JSON.stringify(obj)); };
const read = req => new Promise(r => { let b = ''; req.on('data', c => b += c); req.on('end', () => r(b)); });

/* Nod (n8n-io/nod): bearer token, refuses any request that carries a browser Origin or is cross-site. */
export function fakeNod(port, token) {
  const log = [], msgs = [], turns = []; let n = 0;
  const say = (role, text, extra) => { const m = Object.assign({ id: 'm' + (++n), role, text, createdAt: new Date().toISOString() }, extra || {}); msgs.push(m); return m; };
  const srv = http.createServer(async (req, res) => {
    const u = new URL(req.url, 'http://x');
    if (u.pathname === '/_log') return json(res, 200, log, { 'Access-Control-Allow-Origin': '*' });
    const entry = { m: req.method, p: u.pathname, origin: req.headers.origin || '', site: req.headers['sec-fetch-site'] || '', auth: (req.headers.authorization || '').slice(0, 12), cookie: req.headers.cookie || '' };
    if (req.headers.origin || req.headers['sec-fetch-site'] === 'cross-site') { entry.r = 403; log.push(entry); return json(res, 403, { error: 'forbidden origin' }); }
    if (req.headers.authorization !== 'Bearer ' + token) { entry.r = 401; log.push(entry); return json(res, 401, { error: 'unauthorized' }); }
    const body = req.method === 'POST' ? JSON.parse((await read(req)) || '{}') : null; entry.body = body; entry.r = 200; log.push(entry);
    if (u.pathname === '/api/health') return json(res, 200, { ok: true });
    if (u.pathname === '/api/configuration') return json(res, 200, { llmReady: true });
    if (u.pathname === '/api/state' || (u.pathname === '/api/messages' && req.method === 'GET')) return json(res, 200, { thread: { id: 'th1' }, messages: msgs, turns });
    if (u.pathname === '/api/thread/stop') { turns.forEach(t => t.status = 'stopped'); return json(res, 200, { ok: true }); }
    if (u.pathname === '/api/messages' && req.method === 'POST') {
      if (!body.clientMessageId || typeof body.text !== 'string') return json(res, 400, { error: 'text and clientMessageId are required' });
      const turnId = 't' + (turns.length + 1); turns.push({ id: turnId, status: 'done' });
      if (body.approvalAnswer) {
        const m = msgs.find(x => x.approval && x.approval.id === body.approvalAnswer.approvalId);
        if (!m) return json(res, 404, { error: 'no such approval' });
        m.approval.state = body.approvalAnswer.approved ? 'done' : 'declined';
        say('user', body.text, { turnId }); say('assistant', body.approvalAnswer.approved ? 'Sent.' : 'Okay, I will not send it.', { turnId: m.turnId });
        return json(res, 200, { ok: true, turnId, threadId: 'th1' });
      }
      say('user', body.text, { turnId });
      if (/email/i.test(body.text)) say('assistant', 'I drafted it. Shall I send?', { turnId, displayText: 'I drafted the email — approve to send.', approval: { id: 'ap' + n, state: 'pending', title: 'Send email', app: 'Gmail', fields: [{ label: 'To', value: 'ana@example.com' }], body: 'Hi Ana' } });
      else say('assistant', 'Done: ' + body.text, { turnId });
      return json(res, 200, { ok: true, turnId, threadId: 'th1' });
    }
    json(res, 404, { error: 'not found' });
  });
  return new Promise(r => srv.listen(port, '127.0.0.1', () => r(srv)));
}

/* An OpenAI-compatible platform shaped like Meta's Model API: key required, CORS open, streaming chat. */
export function fakePlatform(port, key) {
  const seen = [];
  const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS' };
  const srv = http.createServer(async (req, res) => {
    if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end(); }
    if (req.url === '/_seen') return json(res, 200, seen, cors);
    if (req.headers.authorization !== 'Bearer ' + key) return json(res, 401, { error: { message: 'Incorrect API key provided', code: 'invalid_api_key' } }, cors);
    if (req.url === '/v1/models') return json(res, 200, { object: 'list', data: [{ id: 'muse-spark-1.1' }, { id: 'muse-spark-1.1-mini' }] }, cors);
    if (req.url === '/v1/chat/completions') {
      const b = JSON.parse(await read(req)); seen.push({ model: b.model, stream: !!b.stream, n: b.messages.length });
      if (!b.stream) return json(res, 200, { choices: [{ message: { role: 'assistant', content: 'hello from muse' }, finish_reason: 'stop' }], usage: { prompt_tokens: 5, completion_tokens: 3 } }, cors);
      res.writeHead(200, Object.assign({ 'Content-Type': 'text/event-stream' }, cors));
      for (const t of ['hello ', 'from ', 'muse']) res.write('data: ' + JSON.stringify({ choices: [{ delta: { content: t } }] }) + '\n\n');
      res.write('data: ' + JSON.stringify({ choices: [{ delta: {}, finish_reason: 'stop' }], usage: { prompt_tokens: 5, completion_tokens: 3 } }) + '\n\n'); res.write('data: [DONE]\n\n'); return res.end();
    }
    json(res, 404, { error: { message: 'not found' } }, cors);
  });
  return new Promise(r => srv.listen(port, '127.0.0.1', () => r(srv)));
}

const waitUp = async (url, ms) => { const t0 = Date.now(); for (;;) { try { const r = await fetch(url); if (r.status < 500) return true; } catch (_) {} if (Date.now() - t0 > ms) return false; await new Promise(r => setTimeout(r, 150)); } };
/* The REAL bridge from the repo, on a test port. */
export async function realBridge(repo, port, origin) {
  const token = crypto.randomBytes(24).toString('base64url');
  const child = spawn('node', [path.join(repo, 'glassbox-bridge.mjs')], { env: Object.assign({}, process.env, { GLASSBOX_BRIDGE_PORT: String(port), GLASSBOX_TOKEN: token, GLASSBOX_ORIGINS: origin }), stdio: 'ignore' });
  const up = await waitUp('http://127.0.0.1:' + port + '/whoami', 8000);
  return { child, token, up, base: 'http://127.0.0.1:' + port };
}
/* The REAL terminal host from the repo. */
export async function realPfterm(repo, port) {
  const token = crypto.randomBytes(18).toString('base64url'), root = fs.mkdtempSync(path.join(os.tmpdir(), 'gbterm-'));
  const child = spawn('python3', [path.join(repo, 'cloud', 'pfterm.py'), '--port', String(port), '--root', root], { env: Object.assign({}, process.env, { PFTERM_TOKEN: token }), stdio: 'ignore' });
  const up = await waitUp('http://127.0.0.1:' + port + '/health', 8000);
  return { child, token, up, root, base: 'http://127.0.0.1:' + port };
}
