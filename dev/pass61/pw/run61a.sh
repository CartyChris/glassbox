#!/bin/zsh
# Pass 61 regression batch A (pass-58 batch plus p59, p59b, ld59 and col59) (no bridge pairing needed). Each line: <test> PASS|FAIL plus the deciding numbers.
cd ~/glassbox-work/pw
export GB_REPO="${GB_REPO:-$HOME/Desktop/All Finished Apps/gb-repo}"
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
for g in L1 L2 S1; do echo "uk50 $g: $(node uk50.mjs http://127.0.0.1:8840 $g 2>&1 | tail -1)"; done
echo "uk50 L3 webkit: $(node uk50.mjs http://127.0.0.1:8840 L3 webkit 2>&1 | tail -1)"
for e in chromium webkit; do echo "pick50 $e: $(node pick50.mjs $e 2>&1 | tail -1)"; done
echo "stream50 plain: $(node stream50.mjs $U 6000 2>&1 | tail -1 | cut -c1-260)"
echo "stream50 rich: $(RICH=1 node stream50.mjs $U 3000 2>&1 | tail -1 | cut -c1-260)"
for e in chromium webkit; do echo "p51 $e: $(node p51.mjs $U $e 2>&1 | tail -1)"; done
for e in chromium webkit; do echo "p52 $e: $(node p52.mjs $U $e 2>&1 | tail -1)"; done
for e in chromium webkit; do echo "p53 $e: $(node p53.mjs $U $e 2>&1 | tail -1)"; done
for e in chromium webkit; do echo "p54 $e: $(node p54.mjs http://127.0.0.1:8839/ $e 2>&1 | tail -1)"; done
for e in chromium webkit; do echo "p55 $e: $(node p55.mjs $U $e 2>&1 | tail -1)"; done
for e in chromium webkit; do echo "p56 $e: $(node p56.mjs $U $e 2>&1 | tail -1)"; done
for e in chromium webkit; do echo "p57 $e: $(node p57.mjs $U $e 2>&1 | tail -1)"; done
for e in chromium webkit; do echo "p58 $e: $(node p58.mjs $U $e 2>&1 | tail -1)"; done
echo "canary58: $(node canary58.mjs $U 2>&1 | tail -1)"

for e in chromium webkit; do echo "p59 $e: $(node p59.mjs $U $e 2>&1 | tail -1)"; done
echo "p59b: $(node p59b.mjs $U 2>&1 | tail -1)"
echo "ld59: $(node ld59.mjs $U 2>&1 | tail -1)"
echo "col59 tabs: $(node col59.mjs $U webkit 320x700,390x844 tabs 2>&1 | tail -1)"
echo "col59 classic: $(node col59.mjs $U webkit 390x844,844x390,956x440 classic 2>&1 | tail -1)"
echo DONE
for e in chromium webkit; do echo "p59 $e (again): $(node p59.mjs $U $e 2>&1 | tail -1)"; done
echo "pl60 local: $(node pl60.mjs $U refused,cap,sampling,prefix,agent 2>&1 | tail -1)"
echo "pl60 slow 70s: $(LOADMS=70000 PO=50 node pl60.mjs $U slow 2>&1 | tail -1)"
echo "pl60 webkit: $(node pl60.mjs $U refused,cap,prefix webkit 2>&1 | tail -1)"
echo "contrast60: $(node contrast60.mjs $U themes=light,dark,paper,sepia,contrast fx=glass,none,living 2>&1 | tail -1)"
for e in chromium webkit; do echo "att61 $e: $(FIX61=${FIX61:-$TMPDIR} node att61.mjs $U $e 2>&1 | tail -1)"; done
for e in chromium webkit; do echo "pl61 $e: $(PO=20 node pl61.mjs $U formatcap,thinkloop,thinkok $e 2>&1 | tail -1)"; done
