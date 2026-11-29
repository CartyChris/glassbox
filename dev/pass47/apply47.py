# Pass 47 — base47.html (= pass 46) → GlassBox.html (or $OUT)
# Nothing can be scrolled off a phone screen; the bridge runs inside Unkernel's Linux; Chrome's built-in model as a
# keyless model; subscription sign-in through the official CLIs; a .gguf file as a local model on any device with WebGPU.
import sys,os,re
W=os.path.dirname(os.path.abspath(__file__))+'/'
s=open(W+'base47.html').read()
def rep(old,new,count=1):
    global s
    n=s.count(old)
    if n!=count: sys.exit('ANCHOR x%d (want %d): %r'%(n,count,old[:200]))
    s=s.replace(old,new)
rd=lambda f:open(W+'p47x/'+f).read()
MOD_ANCHOR="/* ═══════════════════ ASSISTANT — the front door"
def module(f): rep(MOD_ANCHOR,rd(f)+"\n"+MOD_ANCHOR)
EXPORTS=[]

# ── nothing leaves the screen sideways ─────────────────────────────────────────────────────────────────────────────
rep('@media (pointer:coarse){:root[data-fx="aurora"] body{animation:none}}\n</style>\n</head>',
    '@media (pointer:coarse){:root[data-fx="aurora"] body{animation:none}}\n</style>\n'+rd('layout47.css')+'</head>')
module('layout47.js')
# the Unkernel crib sheet is code: it scrolls inside its own box rather than wrap its two columns into a jumble
rep('<pre class="mono" style="white-space:pre-wrap;font-size:12px">glassbox help ','<pre class="mono" style="white-space:pre;overflow-x:auto;font-size:12px">glassbox help ')
EXPORTS+=['lay47Phone','lay47Reset','LAY47_Q']

for part in ['apply47b.py','apply47c.py','apply47d.py','apply47e.py']:
    if os.path.exists(W+part): exec(open(W+part).read())

rep('shellMode36,tabPosFor36,tabFace36,',','.join(EXPORTS)+',shellMode36,tabPosFor36,tabFace36,')
if os.path.exists(W+'p47x/cases.js'): rep("  add({id:'fixture-chat-sweep',",rd('cases.js')+"\n  add({id:'fixture-chat-sweep',")
if os.path.exists(W+'p47x/sab.js'): rep("  {id:'sandbox-noop',",rd('sab.js')+"\n  {id:'sandbox-noop',")
out=os.environ.get('OUT','GlassBox.html')
open(W+out,'w').write(s)
print('wrote',out,len(s))
