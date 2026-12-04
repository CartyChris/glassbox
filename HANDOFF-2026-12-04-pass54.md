# Handoff — pass 54 (2026-12-04)

Build `bd0ceb5dec575859`. Source: `dev/pass54/apply54.py` on top of the pass-53 build (`p54x/` holds the modules).

## What changed
- **Fix the health check with any model, here.** The "Fix N failing case(s)" dialog has four routes: Any model here (new,
  default), Coding harness on this Mac, Cloud terminal, Copy for another agent. Step 1 diagnoses; step 2 fixes.
  - Guided (Agentless-style: candidates at rising temperature plus one repair with feedback) or Agent (a small
    SEARCH / VIEW / PATCH / CHECK / DONE loop that keeps its last 10 observations).
  - Judged by the harness: `coreEval42` on a sandboxed copy, with the failing case's sabotages (a sabotage counts as caught
    only by failures the untouched copy did not already have), `coreGate42` with allow/protect ranges, and `gfx54Weakens`.
  - Weak-model warning (local, on-device, free, small) with "Try it anyway"; spend cap; cost estimate.
  - Save to: this browser (saved build), the file on disk (File System Access), GitHub (Git Data API, pull request or
    commit), the bridge's folder, or a download.
  - Bridge panel inside the dialog with the curl / PowerShell / repo commands, built from the page's own origin.
- **Saved build.** `<script id="alt54">` starts it; it verifies itself on first start, offers official updates and carries
  its patches over (or retires itself when the official build already passes). `?official` escapes; two failed starts turn
  it off.
- **Spill.** Assistant chats and runs over 48 KB keep their newest prefix in localStorage and everything in IndexedDB.
  This was the real bug behind the owner's failing `store-no-bulk-in-localstorage` case.
- **No strobing.** Generative UI apps show a placeholder until the answer is final; `safeSrcdoc54` throttles every live
  preview frame and fades it in; identical Generative UI repaints are skipped.

## Verified
p54 on Chromium and WebKit (13 gates each), gauntlet 572/572, sabotage 421/421, and the full pass-53 battery
(`dev/pass54/pw/run54a.sh`). See `dev/pass54/GATES-RUN.md`.

## Known limits
- The Agent route works best with strong models; small models are warned and usually fail the checks (by design, safely).
- A saved build lives in one browser's storage; clearing site data removes it (the official build then starts).

## Next
Pass 55 (Claude on your plan in the Claude Artifact build, Ultracode, auto-attached design/3D/Next.RS skills) is assembled
in the work tree and not yet tested. Then: WebOS overhaul, pointer lock in every game preview, smooth mouse-look in the
popped-out preview.
