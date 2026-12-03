# Pass 52 — gates

Requests (3 Dec 2026):
1. install as app from pasted HTML;
2. a better Studio AI for every kind of file;
3. small models (Gemini Nano) useful in Agent mode;
4. choose the language or stack, and convert files into any language, with a price limit;
5. S1 Harness Mobile integrated, LLMs as S1, and a Decision Lab of golden traces;
6. settings and upgrades carried over on every update, with a health check;
7. GitHub and other references for building.

`node pw/p52.mjs <url> chromium|webkit` prints PASS per gate, then PASS p52.

- [x] G1 A file with no .html that holds an HTML document installs as an app named after its `<title>`; a Python file is
  not a page. EXPECT: PASS install
- [x] G2 References: a GitHub repo adds its README and main source (node_modules not fetched); pasted text is kept; Build,
  Convert and Upgrade prompts carry them. EXPECT: PASS references, PASS upgradeRefs
- [x] G3 Convert and Build: two files converted to Python, one request each, targeting Python, and added to Studio in a
  folder; Build makes a project with a README; a priced model stops before the file that would pass the limit.
  EXPECT: PASS convert, PASS build, PASS spendingLimit
- [x] G4 Small models: Nano's Agent prompt is under 70% of the full one (measured 909 vs 23,085 characters) and lists the
  four relevant tools; Chrome's model is asked with a JSON schema whose tool names are an enum, and its answer becomes a
  tool block. EXPECT: PASS smallModel
- [x] G5 S1 Harness: the tab loads the app in a frame that cannot read GlassBox (opaque origin; only s1m.* settings come back) with both roles pointed at GlassBox and GlassBox's two providers in its list; a
  decision and a chat completion from inside the frame are answered by a GlassBox model.
  EXPECT: PASS s1Wall, PASS s1Harness
- [x] G6 Decision Lab: decisions are recorded; a starred one becomes golden; a run agrees 100% ("first"); after its
  expected answer is corrected, the next run agrees 0% and is "worse". EXPECT: PASS decisionLab
- [x] G7 Updates: a setting the "previous build" had and the new one lost is put back; the health check runs once after the
  update (549/549 at the time) and is reported. EXPECT: PASS update
- [x] G8 Every earlier gate passes, it is pushed, and the live file equals the repo. EVIDENCE: GATES-RUN.md (live c810d3fb0cd17d54, 556/556)
