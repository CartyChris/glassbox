# Pass 55 — gate results (2026-12-04)

Passes 55 and 56 shipped together as build `9367091aa1a8cab8`; the battery is in `dev/pass56/GATES-RUN.md`.

## Pass 55 gates (`pw/p55.mjs`)
- Chromium: PASS on all 8 (ultracode, ultraSettings, skills, catalog, outsideSaysWhere, claudePlan, errors).
  - Ultracode called the stand-in exactly plan, worker, worker, skeptic, skeptic, repair, synthesis, critic; the answer was
    the synthesis; the Assistant showed 8 step rows ("ultracode · 8 calls").
  - Claude on your plan: Opus sent as `claude-opus-5-5` with tier complex, effort xhigh → high, fast false, cache false,
    instructions first as a standing user turn, last turn user, streamed answer.
- WebKit: PASS on all 8.
- 3 new gauntlet cases, 5 new sabotages.
