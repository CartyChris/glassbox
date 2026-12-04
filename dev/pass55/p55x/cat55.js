/* ═══════════════════ PASS 55 — skills that attach themselves; Next.RS only when asked ═══════════════════ */
/* PURE. Which held-back skills a request calls for. Next.RS: 'use' when the person names it (or chose the Next.RS target),
   'offer' when they only ask for something it does well (one offline file, a self-saving document, Rust-native React). */
const SK55_TRIG={
  'app-ui-ux-craft':[/\b(build|make|create|design|redesign|polish|improve|restyle|style|lay ?out|mock ?up|prototype|fix the look)\b/i,
    /\b(ui|ux|interface|screen|dashboard|landing page|website|web ?app|app|menu|hud|onboarding|form|settings page|component|navbar|tab bar|dark mode|theme)s?\b/i],
  '3d-asset-sources':[/\b(3d|three\.?js|webgl|webgpu|glb|gltf|fbx|mesh(?:es)?|pbr|hdri|skybox|low[- ]poly|game (?:assets?|models?|characters?|props?|levels?|worlds?))\b/i],
  'headless-3d-pipelines':[/\b(blender|unity|unreal|ue5|godot|bevy|wgpu|three-d|fyrox|macroquad|mach engine|raylib|panda3d|ursina|moderngl|g3n|ebiten(?:gine)?|batchmode|render farm)\b/i]};
const NRS55_USE=/\bnext\s*\.?\s*rs\b|\bforge\s+(?:new|dev|build|pack|start)\b|\bforge:(?:ai|game|store|file|realtime|navigation|data|cache)\b/i;
const NRS55_FIT=/\bself[- ]saving\b|\bsaves? (?:a copy of )?itself\b|\brust[- ]native react\b|\b(?:single|one)[- ](?:self[- ]contained )?(?:html )?file\b[^.]{0,60}\b(?:offline|file:\/\/|no server)\b|\b(?:offline|file:\/\/)\b[^.]{0,60}\b(?:single|one)[- ](?:html )?file\b|\bpack (?:this|the|a|my) (?:page|demo|component|prototype)\b/i;
function sk55Want(query){
  const q=String(query||''),out=[];if(!q.trim())return out;
  Object.keys(SK55_TRIG).forEach(n=>{if(SK55_TRIG[n].every(r=>r.test(q)))out.push({name:n,how:'use'});});
  if(NRS55_USE.test(q))out.push({name:'nextrs-forge',how:'use'});else if(NRS55_FIT.test(q))out.push({name:'nextrs-forge',how:'offer'});
  return out;
}
/* The block a prompt gets: matching held-back skills that are switched on, within a budget. */
function sk55Auto(query,budget){
  const want=sk55Want(query);if(!want.length)return '';
  let left=budget||9000;const parts=[];
  for(const w of want){
    const s=(typeof SKILLS!=='undefined'?SKILLS:[]).find(x=>x.name===w.name&&x.on&&x.body);if(!s)continue;
    if(w.how==='offer'){parts.push('NEXT.RS IS AVAILABLE — the person\'s own framework (Rust-native React; `forge build --target single-html` makes one offline file; `forge pack` packs any page). '+
      'Do NOT switch to it. If it would clearly serve this request, mention it in one sentence as an option they can ask for; otherwise say nothing about it.');continue;}
    const chunk='--- SKILL: '+s.name+' ---\n'+s.body;if(chunk.length>left)continue;parts.push(chunk);left-=chunk.length;
  }
  return parts.length?'SKILLS FOR THIS REQUEST — treat these as your own operating rules:\n\n'+parts.join('\n\n'):'';
}
/* Held back from prompts that do not say what they are for (no query). */
function sk55Held(s){return !!s&&typeof SK55_AUTO!=='undefined'&&SK55_AUTO.has(s.name);}
