#!/usr/bin/env python3
"""One self-contained page: the check page plus two builds of the app, compressed. For a browser that cannot reach a local
server. usage: lab71.py <base.html> <next.html> <out.html>"""
import base64, gzip, json, pathlib, sys
here = pathlib.Path(__file__).resolve().parent
b, n, out = sys.argv[1:4]
z = lambda p: base64.b64encode(gzip.compress(pathlib.Path(p).read_bytes(), 9)).decode()
page = (here / 'audit71.html').read_text()
core = (here / 'pw/audit71-core.js').read_text()
boot = ('<script>const LABZ=' + json.dumps({'base': z(b), 'next': z(n)}) + ';window.LABCORE=' + json.dumps(core).replace('</', '<\\/') + ';'
        'window.LAB=async k=>{const r=await fetch("data:application/octet-stream;base64,"+LABZ[k],{signal:AbortSignal.timeout(30000)});'
        'return new Blob([await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).blob()],{type:"text/html"});};</script>\n<script>')
assert page.count('<script>') == 1
page = page.replace('<script>', boot)
pathlib.Path(out).write_text(page)
print(len(page))
