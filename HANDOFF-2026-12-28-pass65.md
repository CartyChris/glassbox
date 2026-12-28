# Pass 65: S1 models

## What was wrong
An S1 decision that failed went to the general backup: often a large reasoning model, on about 200 tokens, told to "continue" the failed reply. It returned nothing or broke the JSON format, and the harness counted an error.

## What changed
- S1 decisions and quick chat calls from the harness try: the S1 model, the S1 list, then fast automatic picks. No free-route swap and no general fallback (`noBackup`).
- "S1 models" card: add, reorder, remove, automatic picks on or off, Test speed, and which model answered.
- A chosen model that cannot run is reported as skipped.
- Automatic picks never send an on-device prompt to a cloud (unless allowed) or a working paid model's prompt to a free one. The person's own list is used as written.
- Decision Lab golden runs use only the chosen model.
- Fixed: an empty failed reply could leave a blank "interrupted answer" record.

## Build and test
- `IN=GlassBox64.html OUT=GlassBox65.html python3 apply65.py` in `~/glassbox-work` (parts in `p65x/`).
- `node pw/p65.mjs <url> chromium|webkit`, then the gauntlet, sabotage and layout gates.

## Limits
- Tested with stubbed models only; no real provider timing yet.
- 38 s in all per decision, because the harness gives up at 45 s. A silent cloud model is left after 12 s, a local one after 25 s.
- Pass 63 is still built locally and not shipped.
