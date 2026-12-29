#!/usr/bin/env python3
"""Pass 70: Auto · smart no longer treats a model with no listed price as free.

GlassBox69.html -> GlassBox70.html. Every anchor must match exactly once.
"""
import pathlib

here = pathlib.Path(__file__).resolve().parent
with open(here / 'GlassBox69.html', encoding='utf-8', newline='') as f:
    s = f.read()


def sub(old, new):
    global s
    n = s.count(old)
    assert n == 1, (n, old[:90])
    s = s.replace(old, new)


# 1. Remember that the zero price on a provider row is only a placeholder.
sub("        pricing:meta.pricing||{prompt:'0',completion:'0'},\n",
    "        pricing:meta.pricing||{prompt:'0',completion:'0'},\n"
    "        _unpriced:!meta.pricing,   /* pass 70: the 0 above is a placeholder, not a price */\n")

# 2. The router: an unknown price is free only where the provider itself is free.
sub("""function sr59Row(id){
  const m=CATMAP.get(id)||{},local=lr48Local(id),free=id===KL45_ID||local||!!m._device||(!priceIn(id)&&!priceOut(id)&&!!(m.pricing||PROVIDERS.some(p=>p&&p.anonymous&&id.startsWith(p.id+'/'))));
""", """/* Pass 70. A model whose provider lists no price is not free: it is ranked by what its tier usually costs
   ($ per token, in and out). The exception is a provider that is itself free (no key, or a free key). */
const SR70_GUESS={frontier:[5e-6,25e-6],strong:[3e-6,15e-6],mid:[8e-7,3e-6],weak:[1e-7,4e-7]};
/* PURE. Is this row's zero price only a placeholder on a provider that bills? Not for a free provider, nor a server on this machine or network. */
function sr70Billed(m,p){return !!(m&&m._unpriced&&!(p&&(p.anonymous||p.freeTier||/^https?:\/\/(localhost|127\.|\[::1\]|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|[^\/:]+\.local(?=[:\/]|$))/i.test(p.base||''))));}
function sr59Row(id){
  const m=CATMAP.get(id)||{},local=lr48Local(id),
    unknown=!local&&sr70Billed(m,m._unpriced&&PROVIDERS.find(p=>p&&p.id===m._provider)),
    free=id===KL45_ID||local||!!m._device||(!unknown&&!priceIn(id)&&!priceOut(id)&&!!(m.pricing||PROVIDERS.some(p=>p&&p.anonymous&&id.startsWith(p.id+'/'))));
""")
sub("  const row={id,tier:cs||(local?'weak':modelTier(id)),pin:priceIn(id),pout:priceOut(id),ctx:",
    "  const tier=cs||(local?'weak':modelTier(id)),[pin,pout]=unknown?SR70_GUESS[tier]||SR70_GUESS.mid:[priceIn(id),priceOut(id)];\n"
    "  const row={id,tier,pin,pout,ctx:")

# 3. Its self-test, the fault that test must catch, and the exports they call.
part = lambda n: (here / 'p70x' / n).read_text(encoding='utf-8')
for anchor, name in (("  add({id:'fixture-chat-sweep'", 'cases70.js'), ("  {id:'sandbox-noop',", 'sab70.js')):
    sub(anchor, part(name) + anchor)
sub("s1Fast65,s1Chain65,", "s1Fast65,s1Chain65,sr59Row,sr70Billed,")

with open(here / 'GlassBox70.html', 'w', encoding='utf-8', newline='') as f:
    f.write(s)
print('wrote GlassBox70.html')
