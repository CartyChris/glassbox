#!/usr/bin/env bash
# Build GlassBox's native kernel (Rust) to WebAssembly and embed it (base64) for the single-file app.
#   bash native/build.sh            build, write p42/native-data.js (dev tree) or print sizes
#   bash native/build.sh --verify   rebuild and check the bytes equal the ones inside ../GlassBox.html
# Needs: Rust with `rustup target add wasm32-unknown-unknown`. Nothing else has to be installed.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; OUT="$HERE/out"; mkdir -p "$OUT"

# Rust: exact set-similarity join (the linker is Rust's own rust-lld)
# CARGO_ENCODED_RUSTFLAGS (0x1f-separated), not RUSTFLAGS: a folder name with spaces would split a flag in two
( cd "$HERE/rust/simjoin" && CARGO_TARGET_DIR="$HERE/target" \
  CARGO_ENCODED_RUSTFLAGS="$(printf -- '-Cstrip=symbols\037--remap-path-prefix=%s=.\037--remap-path-prefix=%s=~' "$HERE" "$HOME")" \
  cargo build --release --target wasm32-unknown-unknown --quiet )
cp "$HERE/target/wasm32-unknown-unknown/release/gb_simjoin.wasm" "$OUT/simjoin.wasm"
# Rust: word-trigram similarity kernel (pass 53) — the semantic cache and repeat detectors
( cd "$HERE/rust/sim53" && CARGO_TARGET_DIR="$HERE/target" \
  CARGO_ENCODED_RUSTFLAGS="$(printf -- '-Cstrip=symbols\037--remap-path-prefix=%s=.\037--remap-path-prefix=%s=~' "$HERE" "$HOME")" \
  cargo build --release --target wasm32-unknown-unknown --quiet )
cp "$HERE/target/wasm32-unknown-unknown/release/gbsim.wasm" "$OUT/sim53.wasm"

b64(){ base64 < "$1" | tr -d '\n'; }
sha(){ shasum -a 256 "$1" | cut -d' ' -f1; }
if [ "${1:-}" = "--verify" ]; then
  HTML="${2:-$HERE/../GlassBox.html}"; [ -f "$HTML" ] || HTML="$HERE/../../GlassBox.html"
  ok=1
  for pair in "NAT42_SJ_B64:simjoin.wasm" "SIM53_WASM_B64:sim53.wasm"; do
    name="${pair%%:*}"; file="${pair##*:}"
    emb="$(grep -o "const $name='[A-Za-z0-9+/=]*'" "$HTML" | head -1 | sed "s/const $name='//; s/'$//")"
    if [ -n "$emb" ] && [ "$emb" = "$(b64 "$OUT/$file")" ]; then echo "same  $file  $(wc -c < "$OUT/$file" | tr -d ' ') bytes  sha256 $(sha "$OUT/$file" | cut -c1-16)";
    else echo "DIFF  $file (embedded bytes differ from a fresh build)"; ok=0; fi
  done
  [ "$ok" = 1 ] && echo "PASS: the WebAssembly in the build is byte-identical to a fresh build from source" || { echo "FAIL"; exit 1; }
  exit 0
fi
DATA="$HERE/../p42/native-data.js"
if [ -d "$(dirname "$DATA")" ]; then
  { echo "/* Native kernel, built by native/build.sh from native/rust/simjoin (source is in the repo). */"
    echo "const NAT42_SJ_B64='$(b64 "$OUT/simjoin.wasm")';"; } > "$DATA"
  echo "wrote $DATA"
fi
echo "simjoin.wasm $(wc -c < "$OUT/simjoin.wasm" | tr -d ' ') bytes"
echo "sim53.wasm $(wc -c < "$OUT/sim53.wasm" | tr -d ' ') bytes (embedded by dev/pass53/apply53.py)"
