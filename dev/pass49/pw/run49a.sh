#!/bin/zsh
# Pass 49 regression batch A (no bridge pairing needed). Each line: <test> PASS|FAIL plus the deciding numbers.
cd ~/glassbox-work/pw
U=http://127.0.0.1:8839/GlassBox.html
for g in gauntlet sabotage layout tabbar iosbar ui agent platforms trust upgrade core; do
  echo "gates42 $g: $(node gates42.mjs $g 2>&1 | tail -1 | cut -c1-300)"
done
echo "steady44: $(node steady44.mjs $U 2>&1 | tail -1 | cut -c1-300)"
for e in chromium webkit; do for w in 375 390; do
  echo "hscroll47 $e $w: $(node hscroll47.mjs $U $e $w 2>&1 | tail -1 | cut -c1-300)"
done; done
for e in chromium webkit; do
  echo "dev47 $e: $(node dev47.mjs $U $e 2>&1 | tail -1 | cut -c1-300)"
  echo "uk47 $e: $(node uk47.mjs $U $e 2>&1 | tail -1 | cut -c1-300)"
done
for g in g1 g2 g3 g4 g6 g8 g9 g10 g11 g12 g13; do
  echo "gb48 $g: $(node gb48.mjs $U $g 2>&1 | tail -1 | cut -c1-300)"
done
echo "p49 d1+u1: $(node p49.mjs $U all 2>&1 | grep -E '^(PASS|FAIL)' | tr '\n' ' ')"
for e in chromium webkit; do for w in 1280 390; do echo "menu49 $e $w: $(node menu49.mjs $U $e $w 2>&1 | tail -1)"; done; done
echo DONE
