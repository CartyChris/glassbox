# Pass 61 — GlassBox60.html (pass 60 as shipped) → GlassBox.html (or $OUT)
# Mac apps and folders can be attached (read, never run); local models keep no cap but a probe's, and a model that
# circles inside its thinking is stopped by detection instead of by a cap.
import sys,os
W=os.path.dirname(os.path.abspath(__file__))+'/'
OUT=os.environ.get('OUT',W+'GlassBox.html')
s=open(W+os.environ.get('IN','GlassBox60.html')).read()
def rep(old,new,count=1):
    global s
    n=s.count(old)
    if n!=count: sys.exit('ANCHOR x%d (want %d): %r'%(n,count,old[:200]))
    s=s.replace(old,new)
rd=lambda f:open(W+'p61x/'+f).read()
MOD_ANCHOR="/* ═══════════════════ ASSISTANT — the front door"
def module(f): rep(MOD_ANCHOR,rd(f)+"\n"+MOD_ANCHOR)
EXPORTS=[]
module('att61.js')
EXPORTS+=['att61Plist','att61Bplist','att61Arch','att61ZipIndex','att61FromFiles','att61FromEntry','att61Describe','att61FromZip','att61Add','att61PickDir','att61Drop']

# ── the + menu: Mac apps are pickable, the words say what each row takes, and a whole folder is one row ──
rep("  const it=[{ic:'paperclip',l:'Files',d:'documents, sheets, slides, code — anything',run:()=>att59Pick('')},",
    "  const it=[{ic:'paperclip',l:'Files',d:'documents, sheets, slides, code, Mac apps — anything',run:()=>att59Pick('')},")
rep("    {ic:'code',l:'An app or project',d:'a .zip, an .html app, source files',run:()=>att59Pick('.zip,.html,.htm,.js,.ts,.jsx,.tsx,.py,.json,.apk,.ipa,.jar')});",
    "    {ic:'code',l:'An app or project',d:'a Mac app, .zip, .ipa or .html app — read, never run',run:()=>att59Pick('.app,.zip,.ipa,.html,.htm,.js,.ts,.jsx,.tsx,.py,.json,.apk,.jar,.dmg,.pkg')},\n"
    "    {ic:'layers',l:'A whole folder',d:'a project folder and every text file in it',run:att61PickDir});   /* pass 61 */")
rep("const ATT59_IC={video:'zap',","const ATT59_IC={app:'code',folder:'layers',video:'zap',")
# a zip that holds an app (Chrome and Safari zip an .app when it is picked; an .ipa) is read from its index — no 200 MB limit,
# nothing loaded whole; a disk image or installer says what to do instead
rep("  const kind=att59Kind(f.name,f.type);let r;\n  if(f.size>ATT59_MAX.file)throw new Error('over '+lxBytes(ATT59_MAX.file));",
    "  const kind=att59Kind(f.name,f.type);let r;\n"
    "  if(kind==='zip'){const app=await att61FromZip(f);if(app)return {id:uid(),name:f.name.replace(/\\.app\\.zip$/i,'.app'),size:f.size,kind:app.kind,text:String(app.text).slice(0,ATT59_MAX.text)};}   /* pass 61 */\n"
    "  {const e=att59Ext(f.name),why={app:'it is a Mac app, which is a folder — drag it from Finder onto the message box, or use + → An app or project',"
    "dmg:'it is a disk image — open it, then drag the app inside onto the message box',pkg:'it is an installer — install it (or open it), then attach the app it installs',"
    "mpkg:'it is an installer — install it (or open it), then attach the app it installs'}[e];if(why)throw new Error(why);}\n"
    "  if(f.size>ATT59_MAX.file)throw new Error('over '+lxBytes(ATT59_MAX.file));")
# a drop: folders and apps from Finder are walked (they arrive as directories, not files)
rep("if(!box(e))return;const fs=[...(e.dataTransfer&&e.dataTransfer.files||[])];if(!fs.length)return;e.preventDefault();att59Add(fs);});",
    "if(!box(e))return;if(att61Drop(e.dataTransfer)){e.preventDefault();return;}const fs=[...(e.dataTransfer&&e.dataTransfer.files||[])];if(!fs.length)return;e.preventDefault();att59Add(fs);});")

# ── local models: only a probe's tiny cap is kept. A thinking model spends a 300-token "format" cap thinking and
#    answers nothing; free tokens are cheaper than an empty answer. ──
rep("  if(body.max_tokens!=null&&+body.max_tokens>=1500)delete body.max_tokens;",
    "  if(body.max_tokens!=null&&+body.max_tokens>16)delete body.max_tokens;   // pass 61: only a probe's cap (\"Say OK\") stays — a thinking model spent a format cap thinking and answered nothing")
rep("  if(body.max_completion_tokens!=null&&+body.max_completion_tokens>=1500)delete body.max_completion_tokens;",
    "  if(body.max_completion_tokens!=null&&+body.max_completion_tokens>16)delete body.max_completion_tokens;")
rep("    run:()=>{const a=g.lc60Cap({max_tokens:4000},{outCap:0}),b=g.lc60Cap({max_tokens:200},{outCap:0}),",
    "    run:()=>{const a=g.lc60Cap({max_tokens:4000},{outCap:0}),b=g.lc60Cap({max_tokens:200},{outCap:0}),e=g.lc60Cap({max_tokens:4},{outCap:0}),")
rep("      return [a.max_tokens===undefined,b.max_tokens,c.max_tokens,",
    "      return [a.max_tokens===undefined,b.max_tokens===undefined,e.max_tokens,c.max_tokens,")
rep("    expect:v=>v==='true|200|4000|1024|0|30|40|12|30',","    expect:v=>v==='true|true|4|4000|1024|0|30|40|12|30',")
rep("    what:'a local model gets no output cap, no time limit and a long step budget unless Local sets them; a short format cap a feature asked for is kept',",
    "    what:'a local model gets no output cap, no time limit and a long step budget unless Local sets them; only a probe\\'s tiny cap is kept',")

# ── a thinking model circling inside its thinking is stopped by detection, now that no cap stops it ──
rep("  let lastTokenAt=performance.now(),loopCheckedAt=0,watchdog=null;","  let lastTokenAt=performance.now(),loopCheckedAt=0,loopThAt=0,watchdog=null;")
rep("        if(route.local)splitThinkTags(acc);\n        const el=performance.now()-startAt;",
    """        /* pass 61: the answer guard does not look inside thinking, and with no cap a model circling there ran until
           Ollama's context filled. Stricter than the answer guard — the same passage five times, 300+ characters in
           all — so reasoning that revisits a step is never stopped. */
        if(route.local&&LOCALCFG.loopGuard&&String(acc.reasoningPlain||'').length-loopThAt>800){
          loopThAt=String(acc.reasoningPlain||'').length;
          const sc=loopScan(acc.reasoningPlain,{minReps:5,minSpan:300});
          if(sc.loop){
            acc.degenerated=sc;acc.finishReason='loop';
            acc.intervention=loopIntervention(sc,route.runtime,body);acc.intervention.reason='It was repeating itself while thinking. '+acc.intervention.reason;
            logEvent('guard',{reason:'degeneration',msg:acc.intervention.reason});
            notify2('guard','Local model was circling',acc.intervention.reason,{view:'local'});
            try{reader.cancel();}catch(_){}
            return finish();
          }
        }
        if(route.local)splitThinkTags(acc);
        const el=performance.now()-startAt;""")

# a stream the loop guard stopped is not "ended empty": the guard resamples it itself, and re-sending the identical
# request just made the model circle a second time
rep("    if(!local||!String(text).trim()){if(!err&&empty&&attempt<1&&local){continue;}break;}",
    "    if(!local||!String(text).trim()){if(!err&&empty&&attempt<1&&local&&!(acc&&acc.degenerated)){continue;}break;}   /* pass 61 */")

# the + menu never runs off a small screen: it scrolls instead
i=s.index('<style id="ds60">');i=s.index('</style>',i)+8
s=s[:i]+'\n<style id="ds61">\n.t40-menu,.menu59{max-height:calc(100dvh - 16px);overflow-y:auto;overscroll-behavior:contain}\n</style>'+s[i:]

# ── tests, exports ──
rep("  add({id:'fixture-chat-sweep'",rd('cases.js')+"  add({id:'fixture-chat-sweep'")
rep("  {id:'sandbox-noop',",rd('sab.js')+"  {id:'sandbox-noop',")
rep("shellMode36,tabPosFor36,tabFace36,","shellMode36,tabPosFor36,tabFace36,"+",".join(EXPORTS)+",")
open(OUT,'w').write(s);print('wrote',OUT,len(s))
