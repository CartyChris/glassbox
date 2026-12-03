# Handoff — pass 52 (3 Dec 2026): Studio in any language, references, small models that work, the S1 Harness and Decision Lab, settings that survive updates

The requests:
- Install as app from HTML pasted over a file ("Studio has no HTML file to install");
- a better AI experience in Studio, for every kind of file;
- Gemini Nano and other small models much more useful in Agent mode;
- choose the language or stack to generate in, and convert existing files into any language or stack, with a price limit;
- integrate S1 Harness Mobile, with a Decision Lab of golden traces for S1 decisions and LLMs able to act as S1 models;
- every user setting and upgrade (Upgrade, Harness², Customise …) carried over on every update, with a health check right
  after it;
- reference GitHub repos and other sources when building.

## Studio (`p52x/studio52.js`)
- **Install as app.** A file is a web page by its content (doctype, `<html>`, `<head>`/`<body>`) as well as its name.
  - The app is named after the page's `<title>`.
  - A project starts on the open page, or the entry page, or the first page found.
  - The old check (`/\.html?$/` on the name only) refused exactly the case in the screenshot: a file called
    "RelayAstraGlassboxHarness" holding a whole HTML document.
- **Build or convert in any language** (a new card under Upgrade with AI):
  - 60 targets (`LANG52`): web stacks, game engines, Python/Rust/Go/Zig/C#/Swift/Kotlin and more, desktop and mobile
    frameworks, or "Other — type it".
  - **Convert files** takes files from Studio or from this device, one file per request with the project's file list (so
    small models and small windows cope). **Build something new** takes a description.
  - Spending: a limit in dollars, checked before every request (it stops before the file that would pass it), plus most
    tokens per file. The estimate shows before running.
  - Results can be added to Studio in a folder, replace Studio's files, or download as a .zip.
- **References**, used by Build, Convert and Upgrade with AI (`refs52Block`, within a size you set):
  - a GitHub repository brings its description, file list, README and up to eight main source files (no node_modules, lock
    files or minified files);
  - a web page is read through the keyless reader;
  - anything else is kept as text.
- **Upgrade with AI** now says "an existing project — a web app, a game, a script, a document or any other kind of file",
  not "a web app".

## Small models (`p52x/sm52.js`)
`sm52Small` covers Chrome's built-in model, .gguf models, ids that say 4B or smaller (including Gemma "e2b/e4b"), and local
models whose measured window is 8k tokens or less. For these, the Agent prompt is built small:
- the mode's instructions (capped), the persona, 1,200 characters of skills and 1,500 of Brain notes;
- only the four tools that fit the task, one line each, one example, one call per reply;
- no style guide, harness notes or generative-UI protocol.

Measured: Nano's prompt went from 23,085 characters to 909. Chrome's built-in model answers within a JSON schema (its Prompt
API's `responseConstraint`: tool from an enum, args, or answer), so its tool calls are always well formed. A Chrome without
that falls back to streaming as before.

## The S1 Harness, LLMs as S1 models, the Decision Lab (`p52x/s1h52.js`)
- **S1 Harness tab.** S1 Harness Mobile (`p52x/s1-harness-mobile.html`) runs whole, in a srcdoc frame with an opaque origin
  (sandboxed without `allow-same-origin`), so it cannot read GlassBox's storage, keys or page.
  - Its settings live under `s1m.*`. The frame gets a stand-in localStorage seeded with those keys, and each change is posted
    back; GlassBox keeps only `s1m.*` keys under 2 MB (`s1hKeyOk52`).
  - The first build had the frame on GlassBox's origin; the gauntlet's frame check caught it in the regression run.
  - It gains two providers: **GlassBox** (chat, for its S1 and S2 roles) and **GlassBox as an S1** (its `/v1/decisions`
    protocol).
  - A shim in the frame hands every request to `https://glassbox.invalid/` to this page. The page answers chat completions
    with `streamComplete` and decisions with `s1Decide52`; no network is involved.
  - On first open the harness's roles point at GlassBox, unless they were already set.
- **LLMs as S1 models.**
  - `s1Decide52` gives any model the S1 contract in `S1H52.sys`: one label per question, a calibrated confidence, JSON
    only. The text is editable in the Decision Lab.
  - `s1Parse52` holds the reply to the question: a choice must be one of its options (by name, letter or number), a score
    one of its levels, yes/no a probability. Anything else is left unanswered, never invented.
- **Decision Lab tab.** Every decision a GlassBox model makes in the harness is recorded.
  - A starred decision becomes golden, and its expected answer can be corrected.
  - Running the golden set against a model scores agreement, calibration (confidence when right versus when wrong),
    latency and cost.
  - It compares with the last run on the same items using a noise band: a drop of 5 or more points in agreement is worse
    whatever it saved; 40% dearer for no gain is worse.
  - The set can be exported and imported.

## Settings that survive updates (`p52x/upd52.js`)
Everything a person sets lives in this browser's storage, which a new build reads as it is.
- **Snapshot.** User settings are kept in IndexedDB (`snap52`), refreshed on leaving the tab and every five minutes. Caches
  and logs are skipped, and anything over 400 KB.
- **Restore.** The first time a new build opens, any setting the snapshot had that is now missing or unreadable is put back
  (then one reload).
- **Health check.** The full gauntlet runs once, in idle time. The result says what was carried over (upgrades, themes,
  Harness² libraries, providers, skills, saved settings).
  - If anything fails, a dialog names the failing checks and offers to put every setting back as it was before the update
    (`snap52prev`).
  - If nothing fails, a short notice says so.

## Checks
`dev/pass52/GATES.md`, `dev/pass52/GATES-RUN.md`. New test: `dev/pass52/pw/p52.mjs`, run in Chromium and WebKit.
- A stand-in model server answers decision and conversion prompts.
- GitHub is answered from fixtures.
- Chrome's built-in model is a stub that records its schema.

## Notes
- The harness's own direct providers (OpenRouter, Anthropic, Gemini …) still work inside it, with its own keys.
- New tab ids must be letters and hyphens only: check.py (and tab discovery) ignore ids with digits, which is why the
  harness tab is `sharness`.
