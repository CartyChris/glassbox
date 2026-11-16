//! GlassBox native kernel 2 — exact set-similarity join (Rust → WebAssembly).
//!
//! The dataset tools ask "which rows are near-duplicates?" (Jaccard over word 5-grams ≥ a threshold) and "does the eval
//! set leak into training?". The JavaScript reference compares every row with every other: n²/2 set intersections, which
//! is minutes at a few thousand rows. This returns the SAME pairs with the AllPairs prefix filter (Bayardo et al., 2007):
//! under one global token order, two sets with Jaccard ≥ t must share a token inside their first |x| − ⌈t·|x|⌉ + 1 tokens,
//! so only rows that share a rare token are ever compared. Exact, not approximate: no MinHash, no missed pairs.
//!
//! Shingling matches the JS (`dsShingles`): split on JavaScript's `\s`, k-word windows joined by one space, a short text is
//! one shingle. The caller lower-cases (JS `toLowerCase`) and passes UTF-8. Shingles are compared by 64-bit FNV-1a hash.
use std::cell::RefCell;

thread_local! { static OUT: RefCell<Vec<u32>> = RefCell::new(Vec::new()); }

/// 8-byte-aligned scratch memory for the caller (so u32 arrays can be read in place).
#[no_mangle]
pub extern "C" fn sj_alloc(n: usize) -> *mut u8 {
    let mut v = Vec::<u64>::with_capacity(n / 8 + 1);
    let p = v.as_mut_ptr();
    std::mem::forget(v);
    p as *mut u8
}
/// # Safety: `p` must come from `sj_alloc(n)` with the same `n`.
#[no_mangle]
pub unsafe extern "C" fn sj_free(p: *mut u8, n: usize) {
    drop(Vec::from_raw_parts(p as *mut u64, 0, n / 8 + 1));
}
#[no_mangle]
pub extern "C" fn sj_out() -> *const u32 {
    OUT.with(|o| o.borrow().as_ptr())
}

/// JavaScript's `\s` (ECMA-262 WhiteSpace + LineTerminator), which is not Unicode White_Space: no U+0085, plus U+FEFF.
fn js_space(c: char) -> bool {
    matches!(c, '\t' | '\n' | '\u{b}' | '\u{c}' | '\r' | ' ' | '\u{a0}' | '\u{1680}' | '\u{2000}'..='\u{200a}'
        | '\u{2028}' | '\u{2029}' | '\u{202f}' | '\u{205f}' | '\u{3000}' | '\u{feff}')
}
const FNV_OFF: u64 = 0xcbf29ce484222325;
const FNV_PRIME: u64 = 0x100000001b3;
#[inline]
fn fnv(mut h: u64, b: &[u8]) -> u64 {
    for &x in b { h ^= x as u64; h = h.wrapping_mul(FNV_PRIME); }
    h
}
/// Sorted, de-duplicated shingle hashes of one text.
fn shingles(text: &str, k: usize) -> Vec<u64> {
    let words: Vec<&str> = text.split(js_space).filter(|w| !w.is_empty()).collect();
    let join = |ws: &[&str]| {
        let mut h = FNV_OFF;
        for (i, w) in ws.iter().enumerate() { if i > 0 { h = fnv(h, b" "); } h = fnv(h, w.as_bytes()); }
        h
    };
    let mut out = Vec::new();
    if words.len() <= k { out.push(join(&words)); }
    else { out.reserve(words.len() - k + 1); for i in 0..=words.len() - k { out.push(join(&words[i..i + k])); } }
    out.sort_unstable();
    out.dedup();
    out
}
fn intersect(a: &[u64], b: &[u64]) -> u32 {
    let (mut i, mut j, mut n) = (0, 0, 0u32);
    while i < a.len() && j < b.len() {
        if a[i] < b[j] { i += 1 } else if a[i] > b[j] { j += 1 } else { n += 1; i += 1; j += 1 }
    }
    n
}

/// Every pair (a < b) of rows whose shingle sets have Jaccard ≥ t_micro/1e6 (minus a rounding margin; the caller applies
/// the exact comparison). `text` is all rows concatenated; `offs` has n+1 byte offsets. Results: 5 u32 per pair —
/// a, b, |A∩B|, |A|, |B| — sorted by (a, b), read from `sj_out()`. Returns the number of pairs.
/// # Safety: the pointers must describe valid memory of the stated sizes.
#[no_mangle]
pub unsafe extern "C" fn sj_join(text: *const u8, len: usize, offs: *const u32, n: usize, k: usize, t_micro: u32) -> u32 {
    let bytes = std::slice::from_raw_parts(text, len);
    let offs = std::slice::from_raw_parts(offs, n + 1);
    let t = (t_micro as f64 / 1e6 - 1e-9).max(1e-6);
    let sets: Vec<Vec<u64>> = (0..n).map(|i| {
        let s = &bytes[offs[i] as usize..(offs[i + 1] as usize).min(len)];
        match std::str::from_utf8(s) { Ok(x) => shingles(x, k.max(1)), Err(_) => shingles(&String::from_utf8_lossy(s), k.max(1)) }
    }).collect();
    // global order: rare tokens first
    let mut all: Vec<u64> = sets.iter().flatten().copied().collect();
    all.sort_unstable();
    let mut uniq: Vec<u64> = Vec::new();
    let mut cnt: Vec<u32> = Vec::new();
    for &h in &all { if uniq.last() == Some(&h) { *cnt.last_mut().unwrap() += 1 } else { uniq.push(h); cnt.push(1) } }
    drop(all);
    let mut order: Vec<u32> = (0..uniq.len() as u32).collect();
    order.sort_unstable_by_key(|&i| (cnt[i as usize], i));
    let mut rank = vec![0u32; uniq.len()];
    for (r, &i) in order.iter().enumerate() { rank[i as usize] = r as u32; }
    drop(order);
    // prefix postings (token rank, row)
    let mut post: Vec<(u32, u32)> = Vec::new();
    let mut ranks: Vec<u32> = Vec::new();
    for (row, s) in sets.iter().enumerate() {
        ranks.clear();
        ranks.extend(s.iter().map(|h| rank[uniq.binary_search(h).unwrap()]));
        ranks.sort_unstable();
        let l = s.len();
        let p = (l - ((t * l as f64).ceil() as usize).min(l) + 1).clamp(1, l);
        post.extend(ranks[..p].iter().map(|&r| (r, row as u32)));
    }
    post.sort_unstable();
    // candidates = rows sharing a prefix token
    let mut cand: Vec<u64> = Vec::new();
    let mut i = 0;
    while i < post.len() {
        let mut j = i + 1;
        while j < post.len() && post[j].0 == post[i].0 { j += 1; }
        for a in i..j { for b in a + 1..j { cand.push(((post[a].1 as u64) << 32) | post[b].1 as u64); } }
        i = j;
    }
    cand.sort_unstable();
    cand.dedup();
    OUT.with(|o| {
        let mut out = o.borrow_mut();
        out.clear();
        for c in cand {
            let (a, b) = ((c >> 32) as usize, (c & 0xffff_ffff) as usize);
            let (la, lb) = (sets[a].len(), sets[b].len());
            if (la.min(lb) as f64) < t * la.max(lb) as f64 { continue; }
            let inter = intersect(&sets[a], &sets[b]);
            if inter as f64 / (la + lb - inter as usize) as f64 >= t {
                out.extend_from_slice(&[a as u32, b as u32, inter, la as u32, lb as u32]);
            }
        }
        (out.len() / 5) as u32
    })
}
