//! GlassBox similarity kernel (pass 53).
//!
//! Word-trigram shingles as sorted, de-duplicated u32 hashes, and Jaccard similarity by a linear merge.
//! A word is a run of ASCII [a-z0-9] after ASCII lower-casing; every other byte (including all non-ASCII bytes)
//! separates words. The JS fallback in GlassBox (sim53HashJs) computes bit-identical output, so a cache entry
//! made by either one compares correctly with the other.
#![no_std]

use core::panic::PanicInfo;

#[panic_handler]
fn panic(_: &PanicInfo) -> ! {
    core::arch::wasm32::unreachable()
}

const IN_CAP: usize = 1 << 21; // 2 MiB of text per call (the caller truncates beyond that)
const OUT_CAP: usize = 1 << 18; // up to 262,144 shingles

static mut IN: [u8; IN_CAP] = [0; IN_CAP];
static mut OUT: [u32; OUT_CAP] = [0; OUT_CAP];
static mut B: [u32; OUT_CAP] = [0; OUT_CAP];

#[no_mangle]
pub extern "C" fn in_ptr() -> *mut u8 {
    core::ptr::addr_of_mut!(IN) as *mut u8
}
#[no_mangle]
pub extern "C" fn in_cap() -> usize {
    IN_CAP
}
#[no_mangle]
pub extern "C" fn out_ptr() -> *mut u32 {
    core::ptr::addr_of_mut!(OUT) as *mut u32
}
#[no_mangle]
pub extern "C" fn b_ptr() -> *mut u32 {
    core::ptr::addr_of_mut!(B) as *mut u32
}

#[inline(always)]
fn fmix(mut h: u32) -> u32 {
    h ^= h >> 16;
    h = h.wrapping_mul(0x85eb_ca6b);
    h ^= h >> 13;
    h = h.wrapping_mul(0xc2b2_ae35);
    h ^= h >> 16;
    h
}
#[inline(always)]
fn tri(a: u32, b: u32, c: u32) -> u32 {
    fmix(a.wrapping_mul(0x9e37_79b1) ^ b.rotate_left(13).wrapping_mul(0x85eb_ca77) ^ c.rotate_left(26))
}

/// Shingle the first `len` bytes of IN. Writes sorted unique trigram hashes to OUT and returns how many.
#[no_mangle]
pub extern "C" fn shingle3(len: usize) -> usize {
    let len = if len > IN_CAP { IN_CAP } else { len };
    let inp = unsafe { &*core::ptr::addr_of!(IN) };
    let out = unsafe { &mut *core::ptr::addr_of_mut!(OUT) };
    let (mut w0, mut w1) = (0u32, 0u32);
    let mut words = 0usize;
    let mut n = 0usize;
    let mut h: u32 = 0x811c_9dc5;
    let mut inword = false;
    let mut i = 0usize;
    while i <= len {
        let mut c = if i < len { inp[i] } else { b' ' };
        if c.is_ascii_uppercase() {
            c += 32;
        }
        let wc = c.is_ascii_lowercase() || c.is_ascii_digit();
        if wc {
            h = (h ^ c as u32).wrapping_mul(0x0100_0193);
            inword = true;
        } else if inword {
            let w2 = h;
            if words >= 2 && n < OUT_CAP {
                out[n] = tri(w0, w1, w2);
                n += 1;
            }
            w0 = w1;
            w1 = w2;
            words += 1;
            h = 0x811c_9dc5;
            inword = false;
        }
        i += 1;
    }
    let s = &mut out[..n];
    s.sort_unstable();
    let mut k = 0usize;
    for j in 0..n {
        if j == 0 || s[j] != s[k - 1] {
            s[k] = s[j];
            k += 1;
        }
    }
    k
}

/// Jaccard of OUT[..na] and B[..nb], both sorted and unique.
#[no_mangle]
pub extern "C" fn jaccard(na: usize, nb: usize) -> f64 {
    if na == 0 || nb == 0 {
        return 0.0;
    }
    let a = unsafe { &(&*core::ptr::addr_of!(OUT))[..na] };
    let b = unsafe { &(&*core::ptr::addr_of!(B))[..nb] };
    let (mut i, mut j, mut inter) = (0usize, 0usize, 0usize);
    while i < na && j < nb {
        let (x, y) = (a[i], b[j]);
        if x == y {
            inter += 1;
            i += 1;
            j += 1;
        } else if x < y {
            i += 1;
        } else {
            j += 1;
        }
    }
    inter as f64 / (na + nb - inter) as f64
}
