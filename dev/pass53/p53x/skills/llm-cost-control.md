---
name: llm-cost-control
description: Cut agent spend without cutting results — prompt-cache-stable message ordering, exact and lexical-similarity response caching, reasoning-token ceilings, hard budget guardrails, and cost-per-completed-task as the metric that decides. Use when an agent loop is expensive, when adding caching or budget limits, or when a cost dashboard says a change was a win.
---

# LLM Cost Control

Four layers, cheapest first. Each one is free to add and none of them changes what the
model is asked to do.

1. **Provider prompt cache** — pay 0.1×–0.5× for the prefix you resend every round
2. **Response cache** — do not send a request you have already answered
3. **Reasoning ceiling** — stop paying for thinking that is not producing answers
4. **Budget guardrail** — a hard stop, so a runaway loop is bounded

And one metric that decides whether any of it worked.

## 1. Prompt caching: the ordering *is* the cache

Every round of an agent loop resends the same system prompt, the same skills, the same
notes, the same project files. Only this round's changes differ. Cached reads bill at
0.1× on Anthropic and DeepSeek and 0.25–0.5× on OpenAI, and production reports put the
saving at 41–80% of input cost.

The catch is that a cache matches on an exact **prefix**. One character early in the
prompt invalidates everything after it. So the rule is absolute: **stable content first,
volatile content last, always in the same order.**

```js
function cacheOrderedMessages({stable, volatile, model, noCache}){
  const prefix = (stable||[]).filter(s => s && s.trim()).join('\n\n');
  const useCache = !noCache && prefix.length >= CACHE_MIN_CHARS && !routeFor(model).local;
  const sys = useCache && CACHE_EXPLICIT.test(model)
    ? [{type:'text', text:prefix, cache_control:{type:'ephemeral', ttl:'1h'}}]  // Anthropic
    : prefix;                                                                   // auto-cachers
  const msgs = [{role:'system', content:sys}];
  (volatile||[]).filter(v => v && v.content).forEach(v => msgs.push(v));
  return msgs;
}
```

Providers split two ways — some cache automatically (OpenAI, DeepSeek, Google, xAI,
Groq, Moonshot, Z.ai), others need an explicit breakpoint (Anthropic-shaped APIs). Put
the breakpoint on the **last stable block**, never in the middle of one.

`CACHE_MIN_CHARS ≈ 4200` (~1k tokens) — below the lowest provider threshold, caching does
nothing and a cache-write may cost extra. Skip local models entirely; there is no bill.

**Then read back what the provider actually did.** Claims about caching are worthless
without this:

```js
const d = u.prompt_tokens_details || {};
const cached = d.cached_tokens || 0, written = d.cache_write_tokens || 0;
```

If `cached_tokens` stays zero, your prefix is not stable — a timestamp, a random id, or a
`Set` iteration order is leaking into it. That is the single most common cause, and it is
invisible without this readback.

## 2. Response caching, exact then similar

Exact first — free, certain, keyed on the full request so it can never answer a different
question. LRU by re-insertion on hit:

```js
const v = RCACHE.get(k);
if(v){ RCACHE.delete(k); RCACHE.set(k, v); /* hit */ return v; }
```

Then, optionally, similarity. Use **lexical** similarity (shingle Jaccard), not
embeddings: an embedding call costs money and latency in order to decide whether to spend
money, which is net negative on cheap prompts.

```js
const sh = shingles(text, 3);
if(sh.size < 12 || text.length < 60) return null;      // too short to judge safely
let best = null, bestSim = 0;
RCACHE.forEach(entry => {
  if(entry.model !== model || !entry.shingles) return;  // model must match exactly
  const sim = jaccard(sh, entry.shingles);
  if(sim > bestSim){ bestSim = sim; best = entry; }
});
if(best && bestSim >= thresh) return {...best, semantic:true, similarity:bestSim};
```

> **Calibrate n-gram size against real prompt lengths.** Six-grams with a 40-shingle floor
> sounds rigorous and is unusable: a 20-word prompt yields ~15 six-grams, so the floor
> rejects every realistic prompt before comparison and the cache can never hit. Trigrams
> with a floor of 12 give enough signal at that length. See [[self-defeating-guards]].

Threshold 0.9, clamped to [0.75, 0.99], and **the model must match exactly**. Serving the
wrong answer is far worse than a cache miss, so bias every ambiguous decision toward miss.

Verify with four cases: exact repeat hits; a one-word-swapped prompt hits with a reported
similarity; an unrelated prompt misses; the same near-miss at threshold 0.99 misses.
That last one is what proves the threshold is a real gate and not decoration.

**Never cache-serve during sampling.** Best-of-N with a response cache returns N identical
replies and silently defeats the entire point — give voting an explicit opt-out.

## 3. Reasoning ceilings

Runaway thinking is the most common way a reasoning model burns a budget with nothing to
show, and a dollar cap only controls it indirectly. Expose an explicit **max reasoning
tokens** setting and map it onto whichever knob the family exposes:

```js
const hardCap = +OPS.maxReasoningTokens || 0;
reasoning = reasoningFamily(model) === 'effort'
  ? {effort: hardCap ? effortForTokens(hardCap) : 'medium'}
  : {max_tokens: hardCap ? Math.max(256, Math.min(hardCap, Math.floor(total*0.9)))
                         : Math.max(1024, Math.min(4096, Math.floor(total*0.2)))};
```

`effortForTokens`: `n<=1500 ? 'low' : n<=6000 ? 'medium' : 'high'`. One user-facing control,
three provider dialects. Family semantics are opposite in a way that will truncate the
thinking if you get it wrong — see [[reasoning-trace-transplant]].

## 4. Budget guardrails

A guardrail is a **hard stop**, not a warning. Check before each call, not after, and
have the stop produce something usable: finish the current step, emit what exists, mark
the task incomplete rather than pretending it succeeded.

Three ceilings worth having: per-call token cap, per-run dollar cap, per-day dollar cap.
Show the remaining budget live. A number that only appears in a post-mortem changes
nothing.

## The metric: cost per completed task

```js
cpct: done.length ? spendAll / done.length : null,      // ALL spend / completed tasks
```

The numerator is **everything spent**, including abandoned tasks. Dividing only
successful spend by successful tasks (`cpctNaive`) flatters the metric into uselessness —
an abandoned task still consumed money.

Track alongside it: `spendWasted` (all − successful), `firstPassYield` (fraction done in
one round), `avgRounds`, `reworkShare`. A change that halves token cost while dropping
first-pass yield by a third is a loss, and it looks like a win on any dashboard that
tracks spend alone.

With enough history, route by it — pick the model with the best measured CPCT for this
*kind* of task, requiring a minimum sample (≥2 completions) before trusting a row.

## Checklist

- [ ] Stable prefix built by one function, in a fixed order
- [ ] Nothing volatile (timestamps, ids, unordered sets) leaks into the prefix
- [ ] `cached_tokens` read back and displayed — non-zero after round two
- [ ] Explicit breakpoint on the last stable block for Anthropic-shaped APIs
- [ ] Caching skipped below the minimum prefix size, and for local models
- [ ] Response cache: exact hit, near hit, unrelated miss, high-threshold miss — all tested
- [ ] Sampling/voting bypasses the response cache
- [ ] Reasoning ceiling exposed and mapped per family
- [ ] Budget stop is hard, checked pre-call, and yields partial output
- [ ] CPCT numerator includes abandoned spend

## Related

[[harness-research]] for gating changes on CPCT; [[llm-observability]] for the token split
that tells you whether the reasoning ceiling is doing anything.
