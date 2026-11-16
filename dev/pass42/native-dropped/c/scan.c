/* GlassBox native kernel 1 — byte scanning (C, WebAssembly SIMD128, freestanding).
   Used by the Reverse / REA tabs on large files (binaries, model weights): printable-run finding and byte histograms.
   Built with: clang --target=wasm32 -O3 -msimd128 -mbulk-memory -nostdlib (see native/build.sh). No libc, no imports.

   The file is fed in chunks; a run that crosses a chunk boundary is carried by its length (`carry`), and the run's start
   is reported relative to the chunk, so it may be negative. Results are (int32 start, int32 length) pairs. */
#include <stdint.h>
#include <wasm_simd128.h>
#define EXPORT(n) __attribute__((export_name(#n)))
extern unsigned char __heap_base;
static uint32_t open_len;

/* first usable byte of linear memory, 16-aligned */
EXPORT(gb_buf) uint32_t gb_buf(void){ return ((uint32_t)&__heap_base + 15u) & ~15u; }
EXPORT(gb_open) uint32_t gb_open(void){ return open_len; }

/* 256-bin histogram, ADDED to out. Four tables break the store-to-load dependency between neighbouring bytes. */
EXPORT(gb_hist) void gb_hist(const uint8_t *p, uint32_t n, uint32_t *out){
  static uint32_t h[4][256];
  for(int i = 0; i < 4; i++) for(int j = 0; j < 256; j++) h[i][j] = 0;
  uint32_t i = 0;
  for(; i + 4 <= n; i += 4){ h[0][p[i]]++; h[1][p[i+1]]++; h[2][p[i+2]]++; h[3][p[i+3]]++; }
  for(; i < n; i++) h[0][p[i]]++;
  for(int j = 0; j < 256; j++) out[j] += h[0][j] + h[1][j] + h[2][j] + h[3][j];
}

/* bit k set = byte k is printable ASCII (0x20..0x7e) or TAB */
static inline uint32_t okmask(v128_t v){
  v128_t pr = wasm_v128_and(wasm_u8x16_ge(v, wasm_u8x16_splat(0x20)), wasm_u8x16_lt(v, wasm_u8x16_splat(0x7f)));
  return (uint32_t)wasm_i8x16_bitmask(wasm_v128_or(pr, wasm_i8x16_eq(v, wasm_u8x16_splat(9))));
}
static inline int ok1(uint8_t c){ return (c >= 0x20 && c < 0x7f) || c == 9; }

#define CLOSE(e) do{ if(have){ uint32_t len = (uint32_t)((int32_t)(e) - st); \
  if(len >= min){ if(cnt < cap){ out[2*cnt] = st; out[2*cnt+1] = (int32_t)len; } cnt++; } have = 0; } }while(0)

/* Printable ASCII runs of at least `min` bytes that END inside this chunk. Returns how many (may exceed cap: truncated). */
EXPORT(gb_runs) uint32_t gb_runs(const uint8_t *p, uint32_t n, uint32_t min, int32_t *out, uint32_t cap, uint32_t carry){
  uint32_t cnt = 0, i = 0; int have = carry > 0; int32_t st = -(int32_t)carry;
  for(; i + 16 <= n; i += 16){
    uint32_t m = okmask(wasm_v128_load(p + i));
    if(m == 0xFFFFu){ if(!have){ have = 1; st = (int32_t)i; } continue; }
    if(m == 0){ CLOSE(i); continue; }
    for(uint32_t b = 0; b < 16; b++){
      if((m >> b) & 1u){ if(!have){ have = 1; st = (int32_t)(i + b); } }
      else CLOSE(i + b);
    }
  }
  for(; i < n; i++){ if(ok1(p[i])){ if(!have){ have = 1; st = (int32_t)i; } } else CLOSE(i); }
  open_len = have ? (uint32_t)((int32_t)n - st) : 0;
  return cnt;
}

#define CLOSE16(e) do{ if(have){ uint32_t len = (uint32_t)((int32_t)(e) - st) / 2u; \
  if(len >= min){ if(cnt < cap){ out[2*cnt] = st; out[2*cnt+1] = (int32_t)len; } cnt++; } have = 0; } }while(0)

/* UTF-16LE runs: printable byte followed by 0x00, at even offsets, at least `min` units, ENDING inside this chunk.
   `carry` is in units. The reported length is in units; the start is a byte offset relative to the chunk. */
EXPORT(gb_runs16) uint32_t gb_runs16(const uint8_t *p, uint32_t n, uint32_t min, int32_t *out, uint32_t cap, uint32_t carry){
  uint32_t cnt = 0, i = 0; int have = carry > 0; int32_t st = -(int32_t)(carry * 2u);
  const v128_t zero = wasm_i8x16_splat(0);
  for(; i + 16 <= n; i += 16){
    v128_t v = wasm_v128_load(p + i);
    uint32_t pm = okmask(v), zm = (uint32_t)wasm_i8x16_bitmask(wasm_i8x16_eq(v, zero));
    uint32_t u = (pm & 0x5555u) & ((zm >> 1) & 0x5555u);          /* bit 2k set = unit k is a printable char */
    if(u == 0x5555u){ if(!have){ have = 1; st = (int32_t)i; } continue; }
    if(u == 0){ CLOSE16(i); continue; }
    for(uint32_t k = 0; k < 8; k++){
      if((u >> (2*k)) & 1u){ if(!have){ have = 1; st = (int32_t)(i + 2*k); } }
      else CLOSE16(i + 2*k);
    }
  }
  for(; i + 1 < n; i += 2){ if(ok1(p[i]) && p[i+1] == 0){ if(!have){ have = 1; st = (int32_t)i; } } else CLOSE16(i); }
  open_len = have ? (uint32_t)((int32_t)i - st) / 2u : 0;
  return cnt;
}
