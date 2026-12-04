# Native code ledger (pass 42)

Rule: a native kernel ships only if it is **at least 3× faster than the JavaScript it replaces on the path people
actually use, and returns identical results**. Everything here was measured in headless Chromium and WebKit on the
build itself (`dev/pass42/pw/nat42.mjs`), not estimated.

## Shipped

### Rust → WebAssembly: exact set-similarity join (`native/rust/simjoin`, 58,992 bytes)

Replaces the all-pairs loop behind **Datasets → near-duplicates** and **train/eval leak check**.
Same pairs (AllPairs prefix filter, exact — no MinHash), compared with `JSON.stringify` equality against the JS reference
at thresholds 0.5 / 0.85 / 0.95, with planted exact copies, near copies, rows shorter than one shingle, tabs, NBSP,
U+2028 and mixed case.

| Rows | JS (Chromium) | Rust/WASM | Speed-up | JS (WebKit) | Rust/WASM | Speed-up | Identical |
|---|---|---|---|---|---|---|---|
| 300, t=0.85 | 81 ms | 9.9 ms | 8× | 52 ms | 10 ms | 5× | yes |
| 1,000, t=0.85 | 831 ms | 11 ms | 74× | 530 ms | 10 ms | 53× | yes |
| 2,000, t=0.85 | 3,318 ms | 22 ms | 148× | 2,337 ms | 21 ms | 111× | yes |
| leak check, 1,600 train / 400 eval | 1,061 ms | 30 ms | 35× | 970 ms | 25 ms | 39× | yes |

Below 200 rows (`NAT42.rows`), before the module loads, or without WebAssembly, the JavaScript runs (`dsNearDupesJS`,
`dsLeakCheckJS`). Known limit: shingles are compared by 64-bit FNV-1a hash, so two different 5-word windows could in
principle collide (about 1 in 10¹⁹ per pair); a lone UTF-16 surrogate becomes U+FFFD before hashing.

Rebuild and prove the shipped bytes came from this source: `bash native/build.sh --verify`.

### Rust → WebAssembly: word-trigram similarity (`native/rust/sim53`, 5,064 bytes, pass 53)

Replaces the Set-of-strings shingling behind the **semantic response cache**, bullet ranking, task de-duplication and drift
checks (`shingles(text,3)` + `jaccard`). Shingles become sorted, unique u32 hashes, and Jaccard becomes a merge. The JS path
`sim53HashJs` is bit-identical and runs until the module compiles or when WebAssembly is missing; `sim53Boot` refuses a kernel
whose output differs from it. Measured on the build (`dev/pass53/pw/nat53.mjs`): one query shingled, then compared with 60
cached entries.

| Prompt | Old JS (Chromium) | Rust/WASM | Speed-up | Old JS (WebKit) | Rust/WASM | Speed-up | Identical |
|---|---|---|---|---|---|---|---|
| 300 words | 0.073 ms | 0.020 ms | 3.7× | 0.067 ms | <1 ms timer | — | yes |
| 4,000 words | 0.387 ms | 0.053 ms | 7.2× | 0.4 ms | 0.067 ms | 6× | yes |
| 40,000 words | 3.5 ms | 0.43 ms | 8.1× | 3.3 ms | 0.67 ms | 5× | yes |

Honest note: a hashed JS version alone gets about half of this (0.04 / 0.08 / 0.8 ms in Chromium). Both ship, because the
JS hash is the fallback and the reference. Known limit: 32-bit hashes, so two different trigrams could collide (about 1 in 4
billion per pair); the similarity changes only by that pair.

## Measured and not shipped

### C + WebAssembly SIMD: byte scanner for Reverse (strings + entropy) — deleted

Output was identical on a 64 MB buffer (runs planted across chunk edges, UTF-16LE, head and tail runs), but:

| Path | JS | C/WASM | Speed-up |
|---|---|---|---|
| strings, default cap of 4,000 (what the tab uses) | 5.0 ms | 11.3 ms | **0.44×** (slower) |
| strings, no cap, 314,142 results | 541 ms | 201 ms | 2.7× |
| strings, min length 8, no cap | 461 ms | 189 ms | 2.4× |
| strings, text-like 8 MB | 74 ms | 61 ms | 1.2× |
| entropy, 64 MB | 34 ms | 20 ms | 1.7× |

Why it lost: the scan was never the cost. Building the JavaScript strings for the results and copying the file into
WebAssembly memory dominate, and with the default cap JavaScript stops after about 1 MB. Source kept out of the app;
the experiment is in `dev/pass42/native-dropped/c/scan.c` for anyone who wants to try reading files straight into
WebAssembly memory.

### Not attempted, because profiling showed no compute to move

Measured with a 4× CPU throttle before any native work: Markdown rendering, chat streaming, tab switching, search,
tool-call parsing and prompt similarity were all DOM and layout cost (repeated full re-renders, forced layout, hidden
animation loops). Those were fixed in JavaScript and CSS — see the performance table in the README — and a native
rewrite would not have changed them.
