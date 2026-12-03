---
name: glassbox-plugin-development
description: How to write a GlassBox plugin — the manifest, on(event, matcher, hook) with next, the $ interface, permissions and the audit. Use when making, changing or reviewing a GlassBox plugin, or turning a skill, prompt, flow or MCP server into one.
---

# GlassBox plugin development

A plugin is a manifest plus JavaScript that runs alone in an opaque-origin sandbox with its own
Content-Security-Policy. The code is the body of `async function(on, $, config) { … }`.

## Hooks
`on(event, matcher?, async ($, e, next) => …)`
- `next(e2)` runs the plugins beneath and then GlassBox itself, and resolves to the event's result.
  Call it once, unless the plugin exists to answer by itself — then set `"answers": true`.
- Only some fields may change: prompt.submit → `text`; model.call → `model, messages, maxTokens,
  temperature`; tool.call → `args`. Return `{deny: "why"}` to stop a prompt or a tool call.
- `matcher` such as `{tool: "web_search"}` or `{view: "/studio|games/"}`.

| Event | Permission | e |
|---|---|---|
| session.start | — | {view} |
| prompt.submit | prompts | {text, view} |
| model.call | prompts | {model, messages, maxTokens, temperature, view, label}; next resolves to {content, model, usage} |
| tool.call | tools | {tool, args, source} |
| command.run | — | {name, args, text} — return {text} |
| tool.run | — | {name, args} — return the result |
| flow.node | — | {type, node, input} — return the output |

## $
`$.ui.toast(text)`, `$.ui.status(text)`, `$.ui.panel(html)` (static HTML on the plugin's card) ·
`$.store.get/set` (100 KB, this plugin only) · `$.model.ask({prompt, system, model, maxTokens})` [model, daily
limit] · `$.read("docs"|"creations"|"brain"|"history"|"runs")` [read] · `$.write.note(title, text)` [write] ·
`$.go(tabId)` [route] · `$.command.register({name, description})` · `$.tool.register({name, description,
schema, readOnly})` (a tool that changes anything asks the person first; mark `readOnly: true` only if it truly only reads) · `$.flow.node({type, label, params})` · `fetch` only with [net].

## Permissions — ask for the fewest
prompts, tools, model, read, write, route, net. The audit flags any permission asked for and never used,
and any use without the permission. `net` together with `prompts` or `tools` is a high finding: the plugin
could send what it sees elsewhere.

## The audit (runs before anything AI-made is switched on)
Static rules, then a test run in a throwaway frame: every hook is fired with sample data, must answer
within 4 s, must not throw, and (unless `answers`) must call `next`. Optional AI review. A plugin that faults
three times in use is switched off.

## Manifest
```json
{"glassbox":"plugin/1","id":"word-count","name":"Word count","version":"0.1.0","icon":"🔢",
 "description":"/wordcount counts words","caps":[],"answers":false,"config":{},"budget":0.25}
```

## Example
```js
$.command.register({name: 'wordcount', description: 'Count the words after the command'});
on('command.run', {name: 'wordcount'}, async ($, e) => ({text: (e.args.match(/\S+/g) || []).length + ' words'}));
```
