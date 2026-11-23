# Handoff — pass 43 (23 Nov 2026): a steady iOS tab bar, arranged your way

| | |
|---|---|
| Build | APP_BUILD stamped in `GlassBox.html` (base fe2bf07e28d56ff9 = pass 42, commit e42a5b9, checked live and byte-identical before work began) |
| Gauntlet | 484 cases at Chromium 375/420/768/1440 and WebKit 390/1024; 326 sabotages, all caught |
| New checks | `dev/pass43/pw/iosprobe.mjs` (fails on the pass-42 build on 5 counts, passes now) · `bar43.mjs` (every editor path, WebKit and Chromium, then a reload) |
| Pass-42 gates | ui, upgrade, core, nod, trust, platforms, agent, native, terminal, approval default, streaming — re-run on this build |

## The glitches, each measured before it was fixed (WebKit, phone, Home Screen app emulated)

| What iOS did | Cause found in the code | Fix |
|---|---|---|
| The whole page, bar included, rubber-banded when a list hit its end | no `overscroll-behavior` anywhere; the Home Screen gap fix makes the page taller than the screen | `html,body{overscroll-behavior:none}`, each view `contain` |
| Grey flash on every tap; labels selected on a long press; no press state | no tap-highlight/callout/selection rules; iOS shows `:active` only when the page listens for `touchstart`, and nothing did | native-control rules on the bar, a passive `touchstart` listener |
| The section row under the title rebuilt on every switch, and scrolled with `scrollIntoView` (which may move the page) | its cache key included the open section | built once per tab; the selection is a class; it scrolls itself only |
| Dozens of whole-app restyles while the keyboard slides or the phone turns | every resize rewrote two attributes on `<html>` (60 writes per 30 events) | write only on change (0 writes) |
| The bar floated over the keyboard and jumped when it closed | iOS leaves a fixed bar at the layout viewport's end | the bar steps aside while a field has focus (focus + visual-viewport), the gap correction holds still meanwhile |
| In landscape the bar ran under the notch | no side safe-area insets | `env(safe-area-inset-left/right)` on the bar, title bar and content |

Also undone: pass 42 gave off-screen cards on long pages (Settings, Library, Local, Model Hub, Customise)
`content-visibility:auto` with a 420 px stand-in height. That went in after pass 42's layout audit had passed, and the audit
was not re-run before shipping — so pass 42 shipped with 20 audit failures at 375 px. They were stand-in positions, not
visible overlaps, but the stand-ins also make a long page's height change as you first scroll it (a scroll jump on
phones). Removed; the audit is back to 0 at WebKit 440 and Chromium 375, and tab-switch cost is unchanged within noise.

Also fixed: `native/build.sh` passed Rust flags as one space-separated string, so `--verify` failed in any folder whose
path has a space (this repo's does). It now uses `CARGO_ENCODED_RUSTFLAGS`; the check passes from the repo and from the
dev folder with the same bytes.

Also fixed: a phantom section. The "＋ add sections" button is registered like a section with no id, so since pass 39 every
tab bar carried a `null` section and announced one section too many.

## Arranging the bar
All → **Edit tab bar**. 2–5 tabs plus All (`HUB43_MAX`/`HUB43_MIN`). A tab holds one page or a group; its first page opens
first. Any of 120 icons (section icons, group icons, and the line icons as `l:name`), searchable. Drag the grip to reorder
tabs (the list scrolls itself at the edges) or pages; or use each page's ⋯ menu (move up/down, open this first, move to
another tab, give it its own tab). Labels: always / selected only / off (the name stays in each button's accessible
label). A tab reopens where you left it or at its first page. Presets: from the setup answers, or one tab per section
group. `hub39Complete` still guarantees every switched-on section is in exactly one tab; a tab left empty disappears.

## Final pass-42 numbers (re-measured on the shipped pass-42 build, old vs new back to back, 4× CPU throttle, medians of 3)
Boot long tasks 1,400 → 510 ms · tab switch p50 81 → 41, p95 209 → 95 ms · streaming render 781 → 203 ms · 200-message
re-render 319 → 37 ms · idle 122 → 21 ms per 5 s. (The README now carries these; an earlier run under heavier machine
load gave 1,650 → 775 / 102 → 55 / 1,277 → 472 / 369 → 53 / 271 → 84, the same ratios within noise.)

## Not done / honest notes
- **Not seen on a real iPhone engine yet.** The iOS Simulator was booted but its access request went unanswered twice,
  so the checks ran in Playwright WebKit (the same engine, desktop build). iOS-only behaviour — the real keyboard, the
  bounce, `-webkit-touch-callout`, the glass blur in screenshots — follows from the code and Apple's documented behaviour,
  not from a phone. Grant the simulator panel access (or open the Home Screen app on a phone) to close this.
- Drag-reorder moves within one list; to move a page to another tab use its ⋯ menu.
- The sections row still appears and disappears when you switch between a one-page tab and a group, which shifts the
  content by its height — that is the design (iOS segmented control under the title), not a glitch, but it is a jump.
