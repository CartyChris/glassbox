#!/usr/bin/env python3
"""Pass 72: pass 63 (built 2026-12-18, never shipped) on top of passes 64-71, plus what its test found and the checks pass 71
still needed. usage: apply72.py <pass-71 html> <out>. Needs apply63.py and p63x/ beside it."""
import os, pathlib, subprocess, sys
here = pathlib.Path(__file__).resolve().parent
src, dst = map(os.path.abspath, sys.argv[1:3])
mid = dst + '.63'
subprocess.run([sys.executable, str(here / 'apply63.py')], check=True, env={**os.environ, 'IN': src, 'OUT': mid})
s = open(mid, encoding='utf-8', newline='').read(); os.remove(mid)


def rep(old, new, n=1):
    global s
    c = s.count(old)
    assert c == n, (c, old[:160])
    s = s.replace(old, new)


part = lambda f: (here / 'p72x' / f).read_text(encoding='utf-8')
MOD = '/* ═══════════════════ ASSISTANT — the front door'
rep(MOD, part('p72.js') + '\n' + MOD)
rep("  add({id:'fixture-chat-sweep'", part('cases.js') + "  add({id:'fixture-chat-sweep'")
rep("  {id:'sandbox-noop',", part('sab.js') + "  {id:'sandbox-noop',")
rep('shellMode36,tabPosFor36,tabFace36,', 'shellMode36,tabPosFor36,tabFace36,onDev72,att63Kept,')

# a model on this device is never swapped for a cloud one, by the free route or by the backup
rep('  if(!want||modelRunnable(want))return null;\n', '  if(!want||onDev72(want)||modelRunnable(want))return null;   /* pass 72 */\n')
rep('  if(lc60SameServer(primaryModel,target)){spanEnd(span,acc,err);if(err)throw err;return acc;}\n',
    '  if(lc60SameServer(primaryModel,target)||(onDev72(primaryModel)&&!onDev72(target))){spanEnd(span,acc,err);if(err)throw err;return acc;}   /* pass 72: nor this */\n')

# Ultracode: a plan and a verdict are short by design, so they are not "too thin" and no second model is paid to redo them
rep("'plan',null,{temperature:0.2});", "'plan',null,{temperature:0.2,shortOk:true});")
rep("'skeptic '+(i+1),null,{temperature:0});", "'skeptic '+(i+1),null,{temperature:0,shortOk:true});")
rep("'critic',null,{temperature:0});", "'critic',null,{temperature:0,shortOk:true});")

# ── found by the review of passes 63 and 71 ──
# a group bot on this device had the build model added behind it as a backup
rep("  [settings.buildModel,settings.archModel].forEach(m=>{if(m&&!out.includes(m))out.push(m);});\n  return out.filter(Boolean);\n",
    "  if(!(b&&onDev72(b.model)))[settings.buildModel,settings.archModel].forEach(m=>{if(m&&!out.includes(m))out.push(m);});   /* pass 72: unless it answers on this device */\n  return out.filter(Boolean);\n")
# a picture described for a chat on this device: no backup model, and Scouts' own models decide
rep("kept=!CX59.cloudForLocal&&(team||[cfg.model]).every(cx59Dev),", "kept=att63Kept(asstMode(),team,cfg),")
rep("streamComplete({model,maxTokens:1200,shortOk:true,messages:[{role:'user',content:[{type:'text',text:what}].concat(parts)}]}", "(kept?streamCompleteOnce:streamComplete)({model,maxTokens:1200,shortOk:true,messages:[{role:'user',content:[{type:'text',text:what}].concat(parts)}]}")
# the chip said "Auto · free" for a model that is never swapped
rep("const auto=id===KL45_ID||(id&&!modelRunnable(id)", "const auto=id===KL45_ID||(id&&!onDev72(id)&&!modelRunnable(id)")
rep("(cfg.model&&!modelRunnable(cfg.model)&&FREE.on!==false&&kl45Has())?'Auto · free'", "(cfg.model&&!onDev72(cfg.model)&&!modelRunnable(cfg.model)&&FREE.on!==false&&kl45Has())?'Auto · free'")
# Live design: Save and Change act on the version on screen, and a change that fails puts the page back
rep("  const prev=change&&LD59V[0]?LD59V[0].html:'';\n", "  const base=change?ld63Cur():null,prev=base?base.html:'';\n")
rep("    const ref=prev&&juice63Ref(LD59V[0].gen)?LD59V[0].gen:'';\n", "    const ref=prev&&juice63Ref(base.gen)?base.gen:'';\n")
rep("LD59V.length=Math.min(LD59V.length,8);\n", "LD59V.length=Math.min(LD59V.length,8);LD63_AT=0;\n")
rep("ld59Log(st?'Stopped':'Error: '+String(e.message||e));}\n  finally{LD59_RUN=null;", "ld59Log(st?'Stopped':'Error: '+String(e.message||e));const back=ld63Cur();if(back)ld59Final(back.html);}\n  finally{LD59_RUN=null;")
rep("j=LD59.engine==='juice',cur=LD59V[0];\n", "j=LD59.engine==='juice',cur=ld63Cur();\n")
rep("const v=LD59V[+b.dataset.ld59v];if(v){ld59Final(v.html);ld59Status(", "const v=LD59V[+b.dataset.ld59v];if(v&&!LD59_RUN){LD63_AT=+b.dataset.ld59v;ld59Final(v.html);ld59Render(true);ld59Status(")
rep("if(sv)sv.onclick=()=>{const v=LD59V[0];creationSave(", "if(sv)sv.onclick=()=>{const v=ld63Cur();creationSave(")
# themes: only a page colour says whether a theme is light or dark; a word colour picked on its own was read as one and replaced
rep("  const ink=ct60Rgb(t['--ink']);return ink?ct60Lum(ink)>.4:null;\n}", "  return null;   /* pass 72: a word colour alone is a choice, not a theme */\n}")
# choosing a page colour, importing settings or loading a saved layout is choosing the mode
rep("UI.theme=d?'dark':'light';\n  saveUI();applyUI();\n}", "{const m=d?'dark':'light';if(UI.theme!==m)UI.themeAuto=false;UI.theme=m;}\n  saveUI();applyUI();mode71Render();\n}")
rep("Object.assign(UI,{theme:j.theme||UI.theme,",
    "Object.assign(UI,{themeAuto:false,theme:j.theme||UI.theme,")
rep("    Object.assign(UI,p,{profiles:UI.profiles});saveUI();applyUI();", "    Object.assign(UI,p,{profiles:UI.profiles,themeAuto:!!p.themeAuto});saveUI();applyUI();if(UI.themeAuto)tk71Auto(true);")
rep("saveUI();applyUI();renderCustomise();toast('Settings imported');}", "saveUI();applyUI();if(UI.themeAuto)tk71Auto(true);renderCustomise();toast('Settings imported');}")
# the readability check leaves samples and emoji alone, and puts back the history its own tour wrote
rep("if(el.closest('iframe,svg,canvas,script,style,option,.wos,[data-contrast-sample]'))return;", "if(el.closest('iframe,svg,canvas,script,style,option,.wos,.doc-page,.ds-aprev,#gb-skinbar,[data-contrast-sample]'))return;")
rep("own+=x.nodeValue.trim()+' ';});if(!own)return;\n    const b=el.getBoundingClientRect();", "own+=x.nodeValue.trim()+' ';});if(!own.replace(/[\\u{1F000}-\\u{1FFFF}\\uFE0F\\u200D\\s]/gu,''))return;\n    const b=el.getBoundingClientRect();")

# finishing or continuing an answer about a picture hands the picture over again
rep("const msgs=i=>i===0?[{role:'system',content:FIN64_SYS}].concat(hist,[{role:'user',content:ask(small?1500:6000)}])\n    :[{role:'system',content:'Reply with the answer only.'},{role:'user',content:ask(700,true)}];",
    "const att=o.att||{},msgs=i=>i===0?[{role:'system',content:FIN64_SYS}].concat(hist,[Object.assign({},att,{role:'user',content:ask(small?1500:6000)})])\n    :[{role:'system',content:'Reply with the answer only.'},Object.assign({},att,{role:'user',content:ask(700,true)})];   /* att: pass 72 */")
rep("    r=await fin64Finish({request,history,model,", "    const u72=c.msgs.slice(0,at<0?undefined:at).reverse().find(m=>m.role==='user');\n    r=await fin64Finish({att:u72?att63(u72):null,request,history,model,")
rep(".slice(-(cfg.history||20)).map(m=>({role:m.role,content:fin64Text(m.content)}));", ".slice(-(cfg.history||20)).map(m=>Object.assign(att63(m),{content:fin64Text(m.content)}));")
# Auto · free: when every free model that sees is resting, wait for one of those, not for one that only reads
rep("const soon=kl45Soonest(kl45Cands().filter(x=>!tried.includes(x)||", "const soon=kl45Soonest(kl45Cands().filter(x=>!task.vision||kl45Profile(x).vision).filter(x=>!tried.includes(x)||")
# a skin rule with its own fill and its own words: both sides are mirrored, or white words end up on a pale fill
rep("  return s.replace(/(background(?:-image|-color)?\\s*:)([^;}]*)/gi,(m,p,v)=>p+v.replace(/#[0-9a-f]{6}\\b|#[0-9a-f]{3}\\b/gi,x=>{\n    const c=ct60Rgb(x);if(!c)return x;const [h,sat,l]=ct60Hsl(c);return tk71Hex(ct60FromHsl(h,Math.min(sat,60),100-l*.9));}));\n}",
    "  s=s.replace(/(background(?:-image|-color)?\\s*:)([^;}]*)/gi,(m,p,v)=>p+v.replace(/#[0-9a-f]{6}\\b|#[0-9a-f]{3}\\b|rgba?\\([^()]*\\)/gi,x=>{\n    const c=ct60Rgb(x);if(!c)return x;const n=x[0]==='#'?[]:x.match(/[\\d.]+%?/g),a=n[3]==null?1:parseFloat(n[3])/(/%/.test(n[3])?100:1);\n    if(a<.5)return x;   /* a thin wash or a scan line, not a surface */\n    const [h,sat,l]=ct60Hsl(c),w=ct60FromHsl(h,Math.min(sat,60),100-l*.9);return a===1?tk71Hex(w):'rgba('+w.join(',')+','+a+')';}));\n  /* a fixed text colour in the same rule follows its fill when it no longer reads on it */\n  return s.replace(/\\{[^{}]*\\}/g,r=>{const f=r.match(/background(?:-image|-color)?\\s*:[^;}]*?(#[0-9a-f]{6}\\b|#[0-9a-f]{3}\\b|rgba?\\([^()]*\\))/i);if(!f)return r;\n    return r.replace(/([{;]\\s*color\\s*:\\s*)(#[0-9a-f]{6}|#[0-9a-f]{3}|white|black)\\b/gi,(m,p,c)=>{const k=ct60Rgb(c)||(/white/i.test(c)?[255,255,255]:[0,0,0]);return ct60Ratio(k,ct60Rgb(f[1]))>=4.5?m:p+tk71On(f[1]);});});\n}")
rep("  const here=currentView(),views=all?", "  const was=all?[JSON.stringify(HOME42.recent),JSON.stringify(HUB39.last)]:null,still=all?document.head.appendChild(Object.assign(document.createElement('style'),{textContent:'*,*::before,*::after{transition:none!important;animation:none!important}'})):null,here=currentView(),views=all?")
rep("  if(all)go(here);\n  const words=", "  if(all){still.remove();   /* a label caught halfway through a fade or an entrance read as hard to read on a slow device */go(here);HOME42.recent=JSON.parse(was[0]);store.set('recent42',HOME42.recent);HUB39.last=JSON.parse(was[1]);hub39Save();try{side42Sync();}catch(_){}}\n  const words=")

# a follow-up question about a picture sent earlier: the history of a finishing call carries it too
rep("(o.history||[]).slice(-12).map(m=>({role:m.role,content:fin64Strip(m.content).slice(0,12000)})).filter(m=>m.content);",
    "(o.history||[]).slice(-12).map(m=>Object.assign(att63(m),{content:fin64Strip(m.content).slice(0,12000)})).filter(m=>m.content);")
# the pill and the toast promised the free route for a model that is never swapped
rep("(b&&b.runnable===false?' (cannot run without a key — the free route answers for it)':'')", "(b&&b.runnable===false?(onDev72(id)?' (not ready on this device yet)':' (cannot run without a key — the free route answers for it)'):'')")
rep("(run?'':' — it needs a key; until then the free route answers for it')", "(run?'':onDev72(id)?' — it is not ready on this device yet':' — it needs a key; until then the free route answers for it')")
# the one-letter decider posts to a web address: an on-device model has none, and was sent to OpenRouter; "auto/free" is a router, not a model
rep("    if(!modelRunnable(model)){const f=freeModelFor(model);if(!f)return{error:'That model cannot run (no key) and no free model is available — see Settings → Free models.'};model=f;free=true;}",
    "    if(onDev72(model)||cs55Id(model)||/^unkernel\\//.test(model))return{error:model+' runs inside this page and has no address, which the one-letter decider needs — pick a model from Ollama, LM Studio or a provider.'};   /* pass 72 */\n    if(model===KL45_ID||model===SR59_ID||!modelRunnable(model)){const fc=freeCandidates(),f=(model===SR59_ID?sr59Pool():[]).concat(fc).find(m=>m!==KL45_ID&&m!==SR59_ID&&!onDev72(m)&&!cs55Id(m)&&!routeFor(m).viaBridge);if(!f)return{error:'That model cannot run (no key) and no free model is available — see Settings → Free models.'};model=f;free=fc.includes(f);}")

# a server that answered was not blocked by CORS: say what it answered
rep("else if(/^HTTP 4\\d\\d\\b/.test(st)&&!BRIDGE_INFO)throw e;", "else if(/^(HTTP \\d|the MCP session expired|MCP )/.test(st)&&!BRIDGE_INFO)throw e;")
# moving a slider of the theme builder keeps the side you are on, built theme or not
rep("pop:70,contrast:1},UI.seed||{},seed||{});",
    "pop:70,contrast:1},UI.seed||{},{mode:UI.theme==='light'?'light':'dark'},seed||{});")
rep("pop:70,contrast:1},UI.seed||{});",
    "pop:70,contrast:1},UI.seed||{},{mode:UI.theme==='light'?'light':'dark'});")

open(dst, 'w', encoding='utf-8', newline='').write(s)
print('ok', dst, len(s))
