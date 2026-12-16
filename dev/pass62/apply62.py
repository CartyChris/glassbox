# Pass 62 — GlassBox61.html (pass 61 as shipped) → GlassBox.html (or $OUT). Parts live in p62x/<part>.{reps.py,js,css,cases.js,sab.js}
# PARTS=cli,wos,ui (default: all that exist) builds a subset, so each part can be tested alone.
import sys,os
W=os.path.dirname(os.path.abspath(__file__))+'/'
OUT=os.environ.get('OUT',W+'GlassBox.html')
s=open(W+os.environ.get('IN','GlassBox61.html')).read()
def rep(old,new,count=1):
    global s
    n=s.count(old)
    if n!=count: sys.exit('ANCHOR x%d (want %d): %r'%(n,count,old[:200]))
    s=s.replace(old,new)
P=W+'p62x/'
def rd(f): return open(P+f).read() if os.path.exists(P+f) else ''
MOD_ANCHOR="/* ═══════════════════ ASSISTANT — the front door"
EXPORTS=[];css='';cases='';sab=''
for part in [x for x in os.environ.get('PARTS','cli,wos,ui,web').split(',') if x]:
    if os.path.exists(P+part+'.reps.py'): exec(compile(rd(part+'.reps.py'),part+'.reps.py','exec'))   # may call rep() and EXPORTS+=
    if rd(part+'.js'): rep(MOD_ANCHOR,rd(part+'.js')+"\n"+MOD_ANCHOR)
    css+=rd(part+'.css');cases+=rd(part+'.cases.js');sab+=rd(part+'.sab.js')
if css:
    i=s.index('<style id="ds61">');i=s.index('</style>',i)+8
    s=s[:i]+'\n<style id="ds62">\n'+css+'\n</style>'+s[i:]
if cases: rep("  add({id:'fixture-chat-sweep'",cases+"  add({id:'fixture-chat-sweep'")
if sab: rep("  {id:'sandbox-noop',",sab+"  {id:'sandbox-noop',")
if EXPORTS: rep("shellMode36,tabPosFor36,tabFace36,","shellMode36,tabPosFor36,tabFace36,"+",".join(EXPORTS)+",")
open(OUT,'w').write(s);print('wrote',OUT,len(s))
