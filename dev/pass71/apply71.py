#!/usr/bin/env python3
"""Pass 71. GlassBox70.html -> GlassBox71.html. usage: apply71.py <in> <out>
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
    assert c == n, (c, old[:120])
    s = s.replace(old, new)


def before(anchor, new):
    sub(anchor, new + anchor)


def after(anchor, new):
    sub(anchor, anchor + new)


def part(name):
    return (here / 'p71x' / name).read_text(encoding='utf-8')


MODULE = '/* ═══════════════════ ASSISTANT — the front door'
CASES = "  add({id:'theme-text-stays-readable',sub:'appearance'"
SAB = 'const GAUNTLET_SABOTAGE=[\n'
STYLE_END = '</style>\n</head>'

for f in sorted((here / 'steps').glob('*.py')):
    exec(compile(f.read_text(encoding='utf-8'), str(f), 'exec'))

with open(dst, 'w', encoding='utf-8', newline='') as f:
    f.write(s)
print('ok', len(base), '->', len(s))
