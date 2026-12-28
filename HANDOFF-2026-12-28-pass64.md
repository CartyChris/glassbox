# Handoff — pass 64 (2026-12-28)

Base: GlassBox62.html → `apply64.py` + `p64x/{p64,cases,sab}.js` → GlassBox64.html. Source is in `~/glassbox-work`.
Pass 63 (`~/glassbox-work/p63x`, `apply63.py`) is built locally, never shipped; apply64 applies on top of it.

## 1. The finish line (`fin64*`)
- An Assistant turn that ends empty, on a tool call or on "let me…" is asked again with tools off, and the reply says so.
- Other tabs: a net under `streamCompleteInner` re-asks once.
- Cut-off replies auto-continue in every tab; with Auto-continue off, the Assistant shows a Continue button.

## 2. Research and search
- After a web search, result pages are read and gaps searched (Research passes 0-4, default 2).
- `web_search` results are checked for relevance to the query (`web64Relevant`).

## 3. Model loops (`loops64*`)
- A per-model loop count sent in the request. NVIDIA Dory on vLLM: `vllm_xargs.num_loops`.
  GLM-5.4 and Grok 4.8 publish no setting yet.

## Rebuild
`python3 ~/glassbox-work/apply64.py`. `IN` and `OUT` override the file names (inside `~/glassbox-work`);
defaults are GlassBox62.html and GlassBox64.html. To include pass 63, set `IN` to its build and `OUT=GlassBox64-on63.html`.

## Checks
`node pw/p64.mjs <url> <chromium|webkit>` (from `~/glassbox-work`; models and sites are stubbed).

## Limits
- Research and the Continue button are in the Assistant; other tabs re-ask and auto-continue only.
- No real Gemini Nano run: the Mac has too little free disk.
