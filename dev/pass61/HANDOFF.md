# Handoff — pass 61 (2026-12-11)

Base: GlassBox60.html (pass 60 as shipped) → `apply61.py` + `p61x/` → GlassBox.html (index.html is a byte copy).
Source and tests: `dev/pass61/`.

## 1. Mac apps, iPhone apps and folders as attachments (`att61*`)
- **Why apps were greyed out.** The "An app or project" picker's `accept` list had no `.app`. When `.app` is allowed, Chrome
  zips the bundle and uploads `Name.app.zip`; Safari does the same. This was checked in Chromium's source:
  `FileSelectHelper::ProcessSelectedFilesMac` → `ZipPackage`. A drop from Finder arrives as a directory entry instead.
- **Reading an app.** `att61FromZip` reads the zip from its central directory (`att61ZipIndex`, zip64 aware). It inflates
  only:
  - `Info.plist` (XML or binary: `att61Plist` / `att61Bplist`, bounded against crafted files);
  - the first 4 KB of the executable (`att61Arch`: thin or universal Mach-O → Apple silicon / Intel);
  - an Electron app's `package.json`, from inside `app.asar` (`att61Asar`, up to 64 MB into the archive).

  A 260 MB app zip is described in ≈15 ms. The 200 MB attachment limit no longer applies to app zips; other zips keep it
  and are read as before.
- **What the model gets** (`att61AppText`):
  - name, bundle id, version and build, and the macOS or iOS version it needs;
  - which chips it runs on and what it is built with (Electron, CEF, Flutter, Qt, Python, Java, Unity, .NET, Tauri,
    Mac Catalyst), and whether it updates itself (Sparkle);
  - its category, whether it is a menu-bar-only app, and the permissions it asks for, with the app's own reason for each;
  - the document types it opens, the links it handles, its frameworks, plug-ins and helper apps, and its languages;
  - whether it is signed (presence of a signature, not verified), Mac App Store receipt, copyright;
  - its size by folder, then the full Info.plist.

  It is labelled "Read, not run". No binary bytes are sent.
- **Other inputs:**
  - `.ipa` files get the same treatment, using the iOS layout `Payload/X.app/Info.plist`.
  - `.dmg`, `.pkg` and an unzipped `.app` that a browser hands over as a file each get a toast saying what to do instead.
- **Folders.** There is a new "A whole folder" row (`att61PickDir`, `webkitdirectory`). Dropping a folder or an app
  walks it (`att61FromEntry`, breadth-first, bounded to 60,000 files, skipping `LX_JUNK`). A folder becomes its layout
  plus its text files, the same way a zip does.
- **Menu.**
  - Files: "documents, sheets, slides, code, Mac apps — anything".
  - An app or project: "a Mac app, .zip, .ipa or .html app — read, never run".
  - A whole folder: "a project folder and every text file in it".
  - The menu now scrolls instead of running off a small screen (`.t40-menu`, `.menu59` max-height).

## 2. Local models
- **No format caps.** `lc60Cap` keeps only a probe's cap of 16 tokens or fewer ("Say OK"). Pass 60 kept caps under 1,500
  as "format" caps. A thinking model given a 300-token verdict cap spent it all thinking and answered nothing; with that
  rule, pass 60 failed `pl61 formatcap`. Free tokens are cheaper than an empty answer. A cap set in Local still wins.
- **Loops inside thinking.** The degeneration guard now also watches the thinking stream (`acc.reasoningPlain`). Its
  threshold is stricter than the answer guard's: the same passage 5 times, 300+ characters in all, checked every 800
  characters. With no cap, a model circling there used to run until Ollama's context filled (pass 60 read all 270,000
  characters in the test).
- **No identical re-send after a loop.** `lr48Run` re-sent an empty local answer once, identically, and that included a
  stream the loop guard had stopped. The model circled a second time and the call cost 4 requests. Now it is 2: the
  original and the guard's own resample at a different temperature.

## Tests
- `pw/att61.mjs` with `pw/fixtures61.py`: real-shaped Foo.app, Bar.ipa, a 260 MB Big.app.zip, a project, a plain zip and a
  .dmg. It runs on Chromium and WebKit. Against pass 60 it fails, timing out on the refused 260 MB app.
- `pw/pl61.mjs`: formatcap, thinkloop, thinkok. Pass 60 fails formatcap and thinkloop.
- Gauntlet: `mac-app-read-not-run`. Sabotages: `mac-app-plist-unread`, `mac-app-arch-blind`.
  `local-models-run-uncapped` was updated for the new cap rule.

## Open items
- **The native macOS picker, checked on a real Mac.** Chrome's own file dialog opened from "An app or project" lists
  .zip and .html as choosable and greys out .csv, .mp4 and .glb, so the new filter is live. Picking an actual `.app` from
  /Applications was not clicked through: computer use may only look at Chrome, not click it. Chromium's source
  (`FileSelectHelper::ProcessSelectedFilesMac` → `ZipPackage`) says the app is zipped on upload; att61 covers that zip.
- **Folder-picking a `.app` (`webkitdirectory`)** depends on AppKit's package handling. The "An app or project" row and
  drag-and-drop are the supported paths.
- **Not done:** `.dmg` (UDIF) and `.pkg` (xar) are not opened. They get a message saying what to do instead.
