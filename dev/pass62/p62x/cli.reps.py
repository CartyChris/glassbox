EXPORTS+=['cli62Line','cli62Run','cli62View']
# a terminal can be drawn in any element, not only the Unkernel tab's
rep("async function uk46NewTerm(cmd,args){","async function uk46NewTerm(cmd,args,into){   /* pass 62: `into` draws it in a WebOS window */")
rep("  const host=$('#uk46-term');if(!host||!window.Terminal)return;","  const host=into||$('#uk46-term');if(!host||!window.Terminal)return;")
rep("name:cmd||'shell '+(UK.terms.length+1)};UK.terms.push(t);uk46Show(UK.terms.length-1);","name:cmd||'shell '+(UK.terms.length+1)};if(!into){UK.terms.push(t);uk46Show(UK.terms.length-1);}")
# the Install buttons use the line that works on this image (apk has no npm package)
rep("""  const line=(deb?'sudo apt-get update -qq && sudo apt-get install -y -qq nodejs npm git >/dev/null':'sudo apk add -q nodejs npm git')+' && sudo npm i -g '+c.pkg+' && echo && echo "'+c.label+' installed — run: '+c.bin+'"\\n';""",
    """  const line=cli62Line(k,deb?'debian':'alpine')+' && echo && echo "'+c.label+' installed — run: '+c.bin+'"\\n';   /* pass 62 */""")
# WebOS: three windows on the desktop's own Linux
rep("  {id:'browser', name:'Browser',    icon:'🌐', kind:'builtin',",
    "  {id:'claudecode',name:'Claude Code',icon:'✳️',kind:'builtin', desc:'Claude Code in a real terminal, in the Linux inside this tab'},\n"
    "  {id:'codexcli',name:'Codex',      icon:'⌘', kind:'builtin', desc:'OpenAI Codex in a real terminal, in the Linux inside this tab'},\n"
    "  {id:'opencode',name:'OpenCode',   icon:'🔳', kind:'builtin', desc:'DeepSeek V4.1 Flash and other free models, no account: OpenCode in the Linux inside this tab'},\n"
    "  {id:'browser', name:'Browser',    icon:'🌐', kind:'builtin',")
rep("    studio:wosStudioView, store:wosStoreView,","    claudecode:()=>cli62View('claude'), codexcli:()=>cli62View('codex'), opencode:()=>cli62View('opencode'), linux:()=>cli62View('shell'),\n    studio:wosStudioView, store:wosStoreView,")
rep("  [...host.children].forEach(el=>{if(!keep.has(el.dataset.w))el.remove();});\n}","  [...host.children].forEach(el=>{if(!keep.has(el.dataset.w))el.remove();});try{cli62Sweep();}catch(_){}\n}")

# three icons had no line drawing and showed as a dot
rep('const EMO39_SVG={"brain":','const EMO39_SVG={"square-code":"<path d=\\"m10 9-3 3 3 3\\" /><path d=\\"m14 15 3-3-3-3\\" /><rect x=\\"3\\" y=\\"3\\" width=\\"18\\" height=\\"18\\" rx=\\"2\\" />","terminal":"<path d=\\"m4 17 6-6-6-6\\" /><path d=\\"M12 19h8\\" />","asterisk":"<path d=\\"M12 5v14\\" /><path d=\\"M18 8.5 6 15.5\\" /><path d=\\"m6 8.5 12 7\\" />","brain":')
rep('const EMO39_MAP={"🧠":"brain",','const EMO39_MAP={"🔳":"square-code","🐧":"terminal","✳":"asterisk","🧠":"brain",')

# the desktop's Linux is a terminal on the one Linux of this tab, not a second copy of the app with its own
rep("icon:'🐧', kind:'builtin', feat:'unkernel', desc:","icon:'🐧', kind:'builtin', desc:")
# an installer left in the image (a link into /usr/lib/kw) is not an installed CLI
rep("UK46_CLIS).map(c=>c.bin).join(' ')+'; do command -v $c >/dev/null 2>&1 && echo $c; done'","UK46_CLIS).map(c=>c.bin).join(' ')+'; do p=$(command -v $c 2>/dev/null) && ! readlink -f \"$p\" | grep -q /usr/lib/kw && echo $c; done'")

rep("if(!UK.vm)await uk46Boot();if(!UK.vm)return;\n  const deb=","if(!UK.vm)await uk46Boot();if(!UK.vm)return;\n  try{if(await cli62Pull(k,t=>{UK.msg=t;uk46Render();})){UK.msg='';await uk46Detect();toast(c.label+' is installed — run: '+c.bin,3000);return;}}catch(e){console.warn('cli62',e);}UK.msg='';uk46Render();\n  const deb=")
EXPORTS+=['cli62Pkg']

# OpenCode: free models with no account, in its window and in every model list
EXPORTS+=['oc62Parse','oc62Pick']
rep("run:p=>['opencode',['run',p]]","run:(p,m)=>['opencode',['run',...(m?['-m','opencode/'+m]:[]),p]]")
rep("opencode:{cmd:'opencode auth login',say:'pick a provider and follow its sign-in'}","opencode:{cmd:'opencode auth login opencode',say:'In about a minute a button opens OpenCode’s own page: sign in or create an account there, and check the code matches.'}")
rep("  UK46_MODELS=(UK46.clis||[]).map(k=>({id:'unkernel/'+k,name:UK46_CLIS[k].label+' · in Linux (unkernel)',","  UK46_MODELS=(UK46.clis||[]).flatMap(k=>[[k,UK46_CLIS[k].label]].concat(k==='opencode'?oc62List().map(x=>[k+':'+x[0],x[1]+' · free · OpenCode']):[])).map(([k,l])=>({id:'unkernel/'+k,name:l+' · in Linux (unkernel)',")
rep("const k=String(a.model).slice('unkernel/'.length),c=UK46_CLIS[k];if(!c)throw new Error('unknown CLI: '+k);","const [k,om]=String(a.model).slice('unkernel/'.length).split(':'),c=UK46_CLIS[k];if(!c)throw new Error('unknown CLI: '+k);")
rep("  const [cmd,args]=c.run(uk46Prompt(chatWithSystem(a.messages||[],a.system)));","  if(k==='opencode')await cli62Pull(k,t=>toast(t,3000));   /* a Linux that was not kept has lost it */\n  const [cmd,args]=c.run(uk46Prompt(chatWithSystem(a.messages||[],a.system)),om&&oc62Pick(om));")
rep("    const f=uk47FindLinks(t._tail);let ch=false;","    if(t._enter&&/Select login method[\\s\\S]*OpenCode account/.test(t._tail)){t._enter=0;setTimeout(()=>t.pty.write('\\r'),300);}   /* OpenCode account is the choice already marked */\n    cli62Link(t);const f=uk47FindLinks(t._tail);let ch=false;")
# Home offers it while there is no key
rep("  rows.push({id:'bridge',ok:!!x.bridge,","  if(x.oc&&(!cr.ok||cr.limited))rows.push({id:'opencode',ok:true,text:'DeepSeek V4.1 Flash and other OpenCode models: free, no account',act:{label:'Start free',fn:'oc62'}});\n  rows.push({id:'bridge',ok:!!x.bridge,")
rep("const ready=homeReady42({run:","const ready=homeReady42({oc:uk46Support().ok,run:")
rep("if(b.dataset.homefn==='trust')trustCycle42();","if(b.dataset.homefn==='oc62')return oc62Open();if(b.dataset.homefn==='trust')trustCycle42();")
rep("<p>With a free sign-up key: Groq,","<p><b>OpenCode</b> has free models too (DeepSeek V4.1 Flash and others), with no account: open <b>OpenCode</b> on the WebOS desktop. It runs in this tab's Linux, so it needs Chrome or Edge 137+, Firefox 153+, or Safari / iOS 27+.</p>\n        <p>With a free sign-up key: Groq,")
rep("(UK46.clis||[]).includes(model.slice(9))","(UK46.clis||[]).includes(model.slice(9).split(':')[0])")
