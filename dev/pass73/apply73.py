#!/usr/bin/env python3
"""Pass 73. Pass 72's GlassBox.html -> pass 73. usage: apply73.py <in> <out>
One step per area of the app, each in areas/<area>/: step.py with its module, styles, self-test cases and sabotage.
Every anchor must match exactly once (or the count given)."""
import pathlib, sys
here = pathlib.Path(__file__).resolve().parent
src, dst = sys.argv[1], sys.argv[2]
with open(src, encoding='utf-8', newline='') as f:
    s = f.read()
base = s


def sub(old, new, n=1):
    global s
    c = s.count(old)
    assert c == n, (c, old[:160])
    s = s.replace(old, new)


def before(anchor, new):
    sub(anchor, new + anchor)


def after(anchor, new):
    sub(anchor, anchor + new)


MODULE = '/* ═══════════════════ ASSISTANT — the front door'
CASES = "  add({id:'theme-text-stays-readable',sub:'appearance'"
SAB = 'const GAUNTLET_SABOTAGE=[\n'
STYLE_END = '</style>\n</head>'

for area in ['keep', 'core', 'chat', 'brain', 'agents', 'create', 'three', 'webos', 'layout']:
    d = here / 'areas' / area
    if not (d / 'step.py').exists():
        continue

    def part(name, d=d):
        return (d / name).read_text(encoding='utf-8')

    exec(compile((d / 'step.py').read_text(encoding='utf-8'), str(d / 'step.py'), 'exec'))

with open(dst, 'w', encoding='utf-8', newline='') as f:
    f.write(s)
print('ok', len(base), '->', len(s))
