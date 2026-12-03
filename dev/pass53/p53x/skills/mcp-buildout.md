---
name: mcp-buildout
description: Build and consume MCP servers and connectors — stdio vs streamable-HTTP transports, the initialize handshake, SSE-framed replies, tool exposure to a model, and the traps that make an MCP client fail silently. Use when adding MCP support to an app, writing an MCP server, debugging a connector that will not connect, or giving a model real tools like GitHub.
---

# MCP Buildout

MCP is JSON-RPC 2.0 with a mandatory handshake and two transports. Everything hard about
it is the handshake ordering, the transport asymmetry, and the fact that a broken client
looks identical to a server with no tools.

## Two transports, and which one you can actually reach

| Transport | Payload | Who can call it |
|---|---|---|
| **streamable HTTP** | POST JSON-RPC, reply is JSON *or* SSE | anyone — a browser only if the server sends CORS headers |
| **stdio** | newline-delimited JSON over a spawned process | anything that can spawn a process. **Never a browser.** |

A browser cannot spawn a process. There is no flag, no permission, no workaround. If your
client is a web page, stdio servers must be reached through a local companion process —
see [[local-bridge-pattern]]. State this limit in the UI rather than letting the user
discover it as a mysterious failure:

> *"A local MCP server such as `npx -y @modelcontextprotocol/server-filesystem`. Requires
> the bridge — a browser cannot start a process."*

## The handshake, in the only order that works

Most servers reject `tools/list` and `tools/call` before initialization. All three steps,
every time, per connection:

```
→ {"jsonrpc":"2.0","id":1,"method":"initialize","params":{
     "protocolVersion":"2025-06-18","capabilities":{},
     "clientInfo":{"name":"my-client","version":"1"}}}
← {"jsonrpc":"2.0","id":1,"result":{"protocolVersion":"…","serverInfo":{…}}}
→ {"jsonrpc":"2.0","method":"notifications/initialized"}        ← no id: it is a notification
→ {"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}
```

Detect the initialize reply by `msg.result.protocolVersion !== undefined`, not by id
matching — servers are inconsistent about echoing ids, and notifications have none.

## stdio: framing and lifecycle

Newline-delimited JSON, so buffer and drain by line — a single `data` event can carry a
partial message, two messages, or both:

```js
child.stdout.on('data', d => {
  out += d.toString();
  let nl;
  while ((nl = out.indexOf('\n')) >= 0) {
    const line = out.slice(0, nl).trim();
    out = out.slice(nl + 1);
    if (!line) continue;
    let msg; try { msg = JSON.parse(line); } catch { continue; }   // skip log noise
    ...
  }
});
```

Servers print human-readable startup lines to stdout more often than they should — a
parse failure must skip the line, never abort the connection.

**Lifecycle choice.** Spawning per request (initialize → one call → kill) is slower than
holding the process open, but it is stateless and cannot leak a child when the client tab
closes. For a local developer tool that is the right trade. If you hold processes open
instead, you now own reaping them, and a crashed client means orphans.

Guard every path to completion so a reply is sent exactly once:

```js
let done = false;
const finish = (obj, code) => {
  if (done) return;
  done = true;
  try { child.kill(); } catch {}
  reply(obj, code);
};
const timer = setTimeout(() => finish({error:{message:
  `the server did not answer within 20s${err ? ' — it said: ' + err.slice(0,300) : ''}`}}, 504), 20000);
child.on('error', e => { clearTimeout(timer); finish({error:{message:
  `could not run "${exe}": ${e.message}. Is it installed and on PATH?`}}, 500); });
child.on('close', code => { clearTimeout(timer); finish({error:{message:
  `the server exited (code ${code})${err ? ': ' + err.slice(0,400) : ' with no output'}`}}, 502); });
```

Capture stderr and **put it in the error message**. A server that dies on a missing env
var says so on stderr; a client that discards stderr reports "no output" and you debug
blind.

Split the command respecting quotes, or any path with a space breaks:

```js
const parts = cmdline.match(/"[^"]*"|'[^']*'|\S+/g) || [];
const exe = parts.shift();
const args = parts.map(a => a.replace(/^["']|["']$/g, ''));
```

## HTTP: the reply may be SSE

Streamable HTTP servers answer either as plain JSON or as an SSE stream, depending on
mood and `Accept` header. Handle both, and take the **last** data line:

```js
headers['Accept'] = 'application/json, text/event-stream';
const txt = await res.text();
if (/^\s*event:|^\s*data:/m.test(txt)) {
  const lines = txt.split('\n').filter(l => l.startsWith('data:'));
  return JSON.parse(lines[lines.length - 1].slice(5).trim());
}
return JSON.parse(txt);
```

For a browser client, try direct first and fall back to the bridge — direct is faster and
works whenever the server is CORS-friendly:

```js
let j; try { j = await send(false); } catch(e) { j = await send(true); }
```

## Exposing tools to a model

Give the model a compact catalogue and one exact syntax. Reuse a delimiter convention the
model has already seen elsewhere in your prompt — a model that knows one convention
applies the second one correctly.

```
TOOLS YOU CAN USE. To call one, stop and emit exactly:
===USE TOOL===
{"tool":"<name>","args":{...}}
===END===
You will be given the result and can continue. Use them for facts you cannot otherwise
know — never guess at a file you could read.
```

Parsing back: cap the number of calls per turn (8 is generous), tolerate malformed JSON
by skipping that block rather than failing the turn, and resolve tool → connector by
searching which connector *declares* that tool.

```js
const re = /===USE TOOL===\s*([\s\S]*?)===END===/gi;
while ((m = re.exec(text)) && out.length < 8) {
  let req; try { req = JSON.parse(m[1].trim()); } catch(e) { continue; }
  const c = on.find(x => (x.tools||[]).some(t => t.name === req.tool));
  if (!c) { out.push({req, error:'no connector provides ' + req.tool}); continue; }
  try { out.push({req, result: await connectorCall(c, req.tool, req.args||{})}); }
  catch(e) { out.push({req, error: e.message}); }
}
```

Errors go **back to the model as results**, not thrown. A model that is told "that tool
does not exist" recovers; a model whose turn dies cannot.

## Not everything needs to be MCP

A plain REST connector with a hand-written tool list is often better than an MCP server
for a well-known API. GitHub needs no handshake — so probe it instead, and make
"connected" mean something verifiable:

```js
const r = await fetch('https://api.github.com/rate_limit', {headers: c.token ? {…} : {}});
c.status = `connected · ${j.rate.remaining} API calls left this hour`;
```

Expose a **read-heavy** surface by default — repo metadata, list files, read file, search
code, list issues. Do not expose destructive operations to an autonomous loop because the
API happens to offer them.

## Testing: write a real server

An MCP client that has only been tested against mocks is untested. Write a throwaway
server — twenty lines, two tools, one of which does arithmetic so the answer is
unambiguous — and drive the whole stack against it.

Verify, with commands, not by reading code:

1. `tools/list` returns real schemas
2. `tools/call` on `add(40,2)` returns `42` — a wrong answer proves argument marshalling
   is broken, which a string-echo tool would hide
3. a nonexistent binary produces an actionable message, not a stack trace
4. `pgrep` after the run shows **no orphaned child processes**
5. the same calls work through the UI, not just through curl

## Traps that cost real time

- **Double-parsing the body.** If your HTTP router already parses JSON before dispatch,
  a handler that parses again fails *every* request with a confusing validation error.
  Read the router before writing the handler: `const cfg = body || {};` not
  `JSON.parse(body || '{}')`.
- **Wrong auth header in your own test script.** A bridge using `x-glassbox-token` will
  401 an `Authorization: Bearer` probe, and the failure looks like a code bug. Confirm
  the header by reading the auth check, not by assuming the convention.
- **An old server version answering plain text.** `unknown endpoint` is not JSON, so the
  client reports a parse error. Detect it and say the real thing:

```js
if (/unknown endpoint|not valid JSON|Unexpected token/i.test(String(e.message)))
  throw new Error('Your bridge is too old for MCP — restart it to pick up the new version.');
```

## Checklist

- [ ] initialize → notifications/initialized → request, every connection
- [ ] initialize detected by `result.protocolVersion`, not id matching
- [ ] stdio output drained by line; unparseable lines skipped
- [ ] stderr captured and surfaced in errors
- [ ] Every exit path guarded by a `done` flag; timer cleared
- [ ] No orphaned processes after a run — checked with `pgrep`
- [ ] SSE-framed HTTP replies handled
- [ ] Browser client tries direct, falls back to bridge, explains CORS honestly
- [ ] Tool errors returned to the model, not thrown
- [ ] Tested against a real server, including a wrong-binary case

## Related

[[local-bridge-pattern]] for the companion process; [[llm-observability]] to wrap tool
calls in spans so a failing tool is visible in the trace.
