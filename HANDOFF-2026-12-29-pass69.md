# GlassBox Jet handoff, passes 67 to 69 (2026-12-29)

Released together on top of pass 66.

## What changed

**Pass 67, 3D Printer tuning.** Plate checks are cached (always recomputed before a print). AI repair rounds now include the
code that failed. A failed model call no longer replaces the real problem being fixed.

**Pass 68, "Send to 3D Printer".** 3D Editor File menu (directly under Send to Studio), Foundry library rows, Image → 3D,
PlayCanvas, Sculta, Artifacts (3D models, the editor scene, stored STL/3MF/OBJ/GLB), Create Studio media library, the 3D
"Assets" sub-tab (opens the printer's file picker), "Your own models", Dreaming, and the Launcher file viewer. None of
them starts a print.

**Pass 69, hand-offs and the 3D Editor** (written by an Opus subagent, then reviewed, corrected and verified):
- The editor scene autosaves in the browser and comes back after a reload. File → New scene clears it.
- Copies own their colours. Open scene can be undone and restores background and fog. Added Whole object and Duplicate.
- Send to 3D Editor, Design → Paint send, Launcher Send to, and Own window now work.
- Image → 3D: Place in the 3D Editor, Keep in Creations.
- Assistant tools scene3d_status / scene3d_build / scene3d_edit (no delete; one Undo per call).
- Creations: Run, Undo delete, unsaved Studio work kept before it is replaced.

## Behaviour that is different from pass 66
- The editor is no longer empty after a reload.
- React / R3F embeds that saved scene (new "my editor scene" checkbox, on by default).
- Build a game gets the whole scene file, or a list of objects if it is long, instead of a file cut at 6000 characters.
- Build a game and Creations → Open keep unsaved Studio work first; with Creations full they ask.
- Opening a scene file whose root is one object adds that object (before: only its children).
- Copies of an object no longer share its material.

## Checks on the released build
check.py OK (71 tabs, lint clean) · gauntlet 659/659 at six widths · sabotage 508/508 · layout 0 · upgrade PASS ·
iosbar PASS · printer tab 68/68 and 37/37 · print-request phrases 32, 0 wrong · bridge 17/17 · printer hand-offs 20/20
(Chromium, WebKit) · hand-off and editor tests 109/109 (Chromium, WebKit).

One WebKit run of the slow-storage test failed once: the test allowed 3.5 s for a save that can wait on the stubbed 9 s
read. Forcing that case shows the save lands about 6.9 s later with nothing lost; the test now waits for it.

## Please audit (not verified, or known limits)
1. A real iPhone and Safari: editor autosave and restore, the new buttons, phone layout.
2. Real models: the scene3d Assistant tools, Image → 3D into the editor and printer, Build a game with a large scene.
   All model replies were stubbed.
3. A real printer. No printer has been contacted.
4. A reload within about 1.5 s of an edit loses that edit (heavy scenes can wait up to 60 s; the label says "Unsaved
   changes"). Consider a leave-page warning.
5. Scenes over 150k vertices or 6M texture pixels are not autosaved.
6. Two windows: the older one pauses autosave and offers "Keep this one instead".
7. The Claude Artifact edition: the new features are untested there, and if confirm() is refused, the full-Creations
   question behaves as "No".
8. Code worth a second reader: ed3Write69 (two keys, one transaction), conn3dPlan69 and farLinks69 (no remote requests
   from Assistant-sent models), load69 (restore only adds).

## Known and left alone
- "Send to Studio" (Image → 3D and the editor File menu) still replaces Studio's index.html without keeping a copy.
  studioKeep69() could be called there.
- Sending an image or page to Create Studio or Design Studio still drops it.
- At exactly 200 creations, saving still drops the oldest (older behaviour).
- wosCompose inserts scripts with String.replace, so code containing $& would be altered.

## Where the work is
Patches in ~/glassbox-work: apply67.py, apply68.py, p69x/ (apply69.py and parts). Tests: pw/p68.mjs, pw/p69.mjs.
preserve.py lists every token one build removes from another and any lost id, function, export or storage key.
