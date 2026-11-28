# Handoff — pass 45 (28 Nov 2026): Auto · free, the keyless auto-router

The report: with no key, an Agent-mode thread died on `HTTP 404: The model Mistral-Nemo-Instruct-2407 does not exist`. The
free route had a model list typed in September; OVH had since removed the model, and a 404 was not one of the errors it
handed on. Now:

- **Live lists.** `kl45Sync` reads every free provider's own `/models` at start and every six hours and keeps only chat models
  that answer without a key (`kl45Rows`); a model that answers "does not exist" is dropped at once (`kl45Verdict`).
- **Auto · free** (`auto/free`, the first row of every model list, the default with no key) picks per task — code, reasoning,
  quick, long, vision (`kl45Task`, `kl45Profile`, `kl45Score`) — and hands on through up to 8 models on any failure: removed,
  paid only, wants a key, rate limited (as long as the provider asked), refused, silent (25 s), quiet (30 s), empty. Text written
  before a failure is continued by the next model, with the restated words merged at the seam (`kl45Continue`, `kl45Join`).
  When everything is resting it waits up to 45 s for the first one free (`kl45Soonest`).
- It lives in `streamChat`, so every feature uses it, including the 12 that call `streamChat` directly. The native
  function-calling path (`nt41Eligible`) and Agent mode now name the model that actually answered.
- Providers checked by real calls on 28 Nov 2026: Kilo free routes (9, via the hosted gateway or bridge), OVHcloud (18 listed,
  13 called), LLM7 (3), Pollinations' anonymous endpoint (`pollen`, GPT-6 Luna; the gen gateway now needs a key), Vexa (community
  gateway, off by default), AI Horde (volunteers, off by default, `hordeChat45`). Hack Club AI, DeepInfra and mlvoca now refuse.
  NVIDIA and SambaNova starter lists were stale and now match their live lists.
- Agent mode: an unlabelled code fence (a file tree) was run as JavaScript ("Invalid or unexpected token"); `swe45IsCode`.

Checks: `dev/pass45/pw/kl45.mjs` (real answers for 4 task kinds, 404→429→silence hand-off, half an answer continued, both
engines), `ui45.mjs` (what a no-key user sees), `agent45.mjs` (a real Agent build with no key), gauntlet 503/503, 350 sabotages.

Not done: the WebKit crawl logs one page error on this machine because a local process answers on port 8888 without CORS
(the old build logs it too). The free tiers are per network; heavy testing exhausts OVH/LLM7 for an hour.
