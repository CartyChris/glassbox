# Handoff — pass 49 (1 Dec 2026): a deadline that measures silence, a model for Upgrade, the ⋯ menu

The requests:
- "no answer within 240s — the model accepted the request and never replied" (seen across GlassBox): diagnose and fix;
- a model selector for Studio's Upgrade with AI (one model, or several), defaulting to the top-right model;
- the ⋯ menu at the top right opened an empty box.

## The 240-second message
`callDeadline` (every model call passes it, via `streamCompleteOnce`) was a **240-second stopwatch**. A model still
streaming a long answer was killed at 240 s, its text was thrown away, and the message said it had never replied. Upgrade
with AI asks for a whole app back; a free model writes about 20 tokens a second, so that alone passes 240 s. Auto · free's
hand-offs between free models also ran inside the same 240 s.
- The default limit is now **silence**: 240 s (`settings.callTimeout`) with nothing arriving. Every piece of answer or
  reasoning resets it. A 30-minute ceiling (`settings.callCap`) stops a runaway. A feature that passes its own `timeout`
  keeps a total limit, as before.
- The message says what happened (`callDeadlineMsg`): never replied, stopped mid-answer after N characters, or hit the
  ceiling. The error carries `stalled` and the `partial` text.
- Auto · free calls `a._alive()` at each hand-off, so hopping between free models is not silence. On the free route, a
  model that never replied is a reason to try the next free model (as a 401/402/429/503 already was). Only that model cools.

## Upgrade with AI
- A model pill under the description: **Top-right model · …** by default (it follows `primaryModel()`), any model from the
  usual model menu, or **Several at once**. That one runs each Mixture-of-Agents member, writing a full candidate each,
  in parallel (`pooled`), with a switcher above the candidate card. MoA itself was not used: its members are capped at
  3,000 tokens, too small for a whole app. The choice is stored in `stx49`.
- While it works the button is **■ Stop**, and the status line counts the characters arriving from each model.
- `parseFiles` drops a closing `===END===` line, which a model following GlassBox's other formats may add.

## The ⋯ menu
Pass 48's Run-the-gauntlet item closed the sheet by removing its class, without moving the header controls back. The next
⋯ click ran `sheet.innerHTML=''`, which destroyed those controls, and every later open was an empty 12-pixel box until a
reload. Opening now moves anything left in the sheet back to the header first. `window.tbClose` (the existing `tbRestore`)
is the one way to close it, used by the gauntlet item and by leaving immersive mode. `#gauntBtn` joins the controls kept
out of the desktop header.

## Checks
`dev/pass49/GATES.md` and `dev/pass49/GATES-RUN.md`. New tests:
- `dev/pass49/pw/p49.mjs` d1 (deadline) and u1 (Upgrade picker), against a fake OpenAI-compatible server registered as a
  provider, so the local-model stall handling stays out of it;
- `dev/pass49/pw/menu49.mjs`, which replays the owner's sequence (open ⋯, Run the gauntlet, open ⋯ again). The pass-48
  build fails it with an empty sheet, as in the screenshot.
