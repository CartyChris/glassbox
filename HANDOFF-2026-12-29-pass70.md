# GlassBox Jet handoff, pass 70 (2026-12-29)

## What changed
Auto · smart no longer treats a paid model as free just because its provider lists no price for it.

- `rebuildProviderModels` marks a row `_unpriced` when the provider gave no pricing (the 0/0 on it is a placeholder).
- `sr70Billed(row, provider)` says whether that placeholder sits on a provider that bills.
- `sr59Row` then ranks the model by a typical price for its strength tier (`SR70_GUESS`) and does not call it free.

Still counted as free: providers that need no key, providers marked free-key (even if you pay on that account), and
servers on your own machine or network.

## Also fixed
`dev/pass59/pw/p59.mjs` failed its `smart` scenario about 1 run in 3 on WebKit. It was the test: live model lists
arrived mid-run, rebuilt the catalog and wiped the prices the test had set. Prices now go on the provider, and every
host other than the test page and this machine is blocked.

## Known traps
- Serve the router tests from a folder without `sw.js`. In WebKit the service worker gets past the test's request
  stubs, and every model call reads "Load failed".

## Please audit (not verified, or known limits)
1. A real iPhone or Safari. Nothing was tried on a device or a simulator.
2. A real paid key whose provider lists no prices. All model replies were stubbed.
3. `modelBilling` / `billingBadge` would still label an unpriced keyed model "free", but nothing calls `billingBadge`.

## Where the work is
`dev/pass70/` (apply70.py, p70x, pw/p70.mjs). Run `node p70.mjs <url> [chromium|webkit]`.
