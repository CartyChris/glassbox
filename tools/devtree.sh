#!/usr/bin/env bash
# Build a flat "dev tree" from this repo, so every check in dev/pass*/pw runs from a fresh clone.
#
#   bash tools/devtree.sh [dir] [--no-install]        default dir: ~/glassbox-devtree
#
# The pass scripts were written in one working folder where pw/ held every test side by side, next to GlassBox.html and
# the older builds the A/B gates compare against (baseNN.html = the build pass NN started from). This recreates that:
#   <dir>/GlassBox.html            the repo's build
#   <dir>/baseNN.html              rebuilt from git history (the last "Pass NN-1:" commit)
#   <dir>/pw/*                     every dev/pass*/pw script, later passes winning on a name clash
#   <dir>/native/LEDGER.md         read by the native gate
# Then serve it and point the gates at it:
#   python3 glassbox-serve.py 8839 <dir>          (from the repo root; any free port works with GB_URL)
#   GB_WORK=<dir> node <dir>/pw/gates42.mjs gauntlet
# It refuses a folder it did not create (no .devtree marker), so it can never overwrite someone's working copy.
set -euo pipefail
REPO="$(cd "$(dirname "$0")/.." && pwd)"
DIR="${1:-$HOME/glassbox-devtree}"; [ "${DIR:-}" = "--no-install" ] && DIR="$HOME/glassbox-devtree"
INSTALL=1; for a in "$@"; do [ "$a" = "--no-install" ] && INSTALL=0; done
if [ -e "$DIR" ] && [ -n "$(ls -A "$DIR" 2>/dev/null)" ] && [ ! -f "$DIR/.devtree" ]; then
  echo "✗ $DIR exists and was not made by this script — choose another folder"; exit 1; fi
mkdir -p "$DIR/pw" "$DIR/native"; touch "$DIR/.devtree"
for n in $(ls "$REPO/dev" | sed -n 's/^pass\([0-9]*\)$/\1/p' | sort -n); do
  d="$REPO/dev/pass$n/pw"; if [ -d "$d" ]; then cp -p "$d"/* "$DIR/pw/" 2>/dev/null || true; fi
done
cp -p "$REPO/GlassBox.html" "$DIR/GlassBox.html"; cp -p "$REPO/native/LEDGER.md" "$DIR/native/LEDGER.md"
last=$(ls "$REPO"/dev | sed -n 's/^pass\([0-9]*\)$/\1/p' | sort -n | tail -1)
for n in $(seq 42 "$last"); do
  p=$((n-1)); c=$(git -C "$REPO" log --format=%h -1 --grep="^Pass $p:" 2>/dev/null || true)
  if [ -n "$c" ]; then git -C "$REPO" show "$c:GlassBox.html" > "$DIR/base$n.html"; echo "base$n.html  ← $c"; fi
done
if [ ! -d "$DIR/node_modules/playwright" ]; then
  if [ "$INSTALL" = 1 ]; then ( cd "$DIR" && npm init -y >/dev/null && npm i --no-audit --no-fund playwright@1.63.0 && npx playwright install chromium webkit )
  else echo "• Playwright not installed: cd $DIR && npm i playwright@1.63.0 && npx playwright install chromium webkit"; fi
fi
echo "✓ dev tree at $DIR ($(ls "$DIR/pw" | wc -l | tr -d ' ') scripts)"
echo "  serve:  python3 \"$REPO/glassbox-serve.py\" 8839 \"$DIR\""
echo "  check:  GB_WORK=\"$DIR\" node \"$DIR/pw/gates42.mjs\" gauntlet"
