# Pass 66: the 3D Printer tab (2026-12-28)

## What shipped
- New tab `printlab` ("3D Printer"), next to the 3D Editor. Store key `print3d`; IndexedDB keys `print3d:project` and `print3d:mesh:<id>`.
- Objects are code (`build(M,p)` returning a manifold solid, run in a sandboxed worker) or imported meshes. Print plates are sized to the printer profile (Bambu Lab A1 mini by default).
- Checks before export or print (solid, fits the plate, no floating pieces). Exports 3MF and STL.
- AI operation: planner, designers, optional reviewer, any provider or local model. An object counts as ready only if the app ran it and it passed the checks. A manual change pauses the run; Resume sends the change as before/after.
- Assistant tools: `print3d_design`, `print3d_status`, `print3d_arrange`, `print3d_print`, `glassbox_send`.
- "Get the tools" download links inside the tab.
- Bridge (`bridge/glassbox-bridge.mjs`): `/print3d/*` for slicing (installed OrcaSlicer, Bambu Studio or PrusaSlicer) and sending to Bambu (LAN), Moonraker, OctoPrint and PrusaLink.
- Fixed: "Send to Relay" wrote into a results div, so the text was lost.

## Print safety rules (do not weaken)
- From the Assistant, a print starts only while the user's own message is being answered, and only if that message asked to print (`p3dAsksToPrint`; `pw/p66ask.mjs`). One start per message, 10 s cancellable countdown.
- Checks pass, printer idle, plate marked occupied after a start until the user presses "Plate is clear".
- The bridge refuses a file sliced for a different printer and talks only to private LAN or `.local` addresses.

## Slicer presets
OrcaSlicer 2.5.5 packs vendor presets into `<vendor>.opc`, which the bridge cannot read. It fetches the same JSON presets from OrcaSlicer's GitHub at the installed version's tag on first use and caches them under the GlassBox home folder.

## Not verified on real hardware
All Bambu MQTT/FTPS behaviour; real Moonraker, OctoPrint and PrusaLink; any physical print. Real slicing with OrcaSlicer 2.5.5 is verified (`pw/p66slice.mjs`).

For a Bambu printer: turn on LAN Only mode and Developer Mode. This disconnects it from Bambu Cloud. The user types the access code into the tab.

## Source and tests
`apply66.py` (GlassBox65 to GlassBox66), parts in `p66x/`, tests `pw/p66.mjs`, `pw/p66ai.mjs`, `pw/p66ask.mjs`, `p66x/bridge/test-print3d.mjs`.

## Ideas for later
Drag handles for rotate and scale; 0.12 mm in the layer menu; real-printer shakedown.
