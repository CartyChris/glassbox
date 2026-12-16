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
    "  {id:'browser', name:'Browser',    icon:'🌐', kind:'builtin',")
rep("    studio:wosStudioView, store:wosStoreView,","    claudecode:()=>cli62View('claude'), codexcli:()=>cli62View('codex'), linux:()=>cli62View('shell'),\n    studio:wosStudioView, store:wosStoreView,")
rep("  [...host.children].forEach(el=>{if(!keep.has(el.dataset.w))el.remove();});\n}","  [...host.children].forEach(el=>{if(!keep.has(el.dataset.w))el.remove();});try{cli62Sweep();}catch(_){}\n}")

# three icons had no line drawing and showed as a dot
rep('const EMO39_SVG={"brain":','const EMO39_SVG={"terminal":"<path d=\\"m4 17 6-6-6-6\\" /><path d=\\"M12 19h8\\" />","asterisk":"<path d=\\"M12 5v14\\" /><path d=\\"M18 8.5 6 15.5\\" /><path d=\\"m6 8.5 12 7\\" />","brain":')
rep('const EMO39_MAP={"🧠":"brain",','const EMO39_MAP={"🐧":"terminal","✳":"asterisk","🧠":"brain",')

# the desktop's Linux is a terminal on the one Linux of this tab, not a second copy of the app with its own
rep("icon:'🐧', kind:'builtin', feat:'unkernel', desc:","icon:'🐧', kind:'builtin', desc:")
# an installer left in the image (a link into /usr/lib/kw) is not an installed CLI
rep("UK46_CLIS).map(c=>c.bin).join(' ')+'; do command -v $c >/dev/null 2>&1 && echo $c; done'","UK46_CLIS).map(c=>c.bin).join(' ')+'; do p=$(command -v $c 2>/dev/null) && ! readlink -f \"$p\" | grep -q /usr/lib/kw && echo $c; done'")

rep("if(!UK.vm)await uk46Boot();if(!UK.vm)return;\n  const deb=","if(!UK.vm)await uk46Boot();if(!UK.vm)return;\n  try{if(await cli62Pull(k,t=>{UK.msg=t;uk46Render();})){UK.msg='';await uk46Detect();toast(c.label+' is installed — run: '+c.bin,3000);return;}}catch(e){console.warn('cli62',e);}UK.msg='';uk46Render();\n  const deb=")
EXPORTS+=['cli62Pkg']
