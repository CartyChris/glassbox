/* ═══════════════════ PASS 52 — small models (Gemini Nano and friends) that actually get work done ═══════════════════
   A 2–4B model with a window of a few thousand tokens drowns in the Assistant's full prompt: 6,000 characters of skills,
   8,000 of Brain notes and a dozen tool signatures arrive before the question does, and the window trims the question.
   For a small model the Agent prompt is now built small — the four tools that fit the task, one-line signatures, one worked
   example, and short skills and notes — and Chrome's built-in model is held to a JSON schema (its Prompt API's
   responseConstraint), so a tool call from it is always well formed instead of usually malformed. */
/* PURE. Is this a small model: on the device, or a model whose id says it is 4B or smaller, or a local model whose measured
   window is 8k tokens or less. */
function sm52Small(model,known){
  const m=String(model||'');if(!m)return false;
  if(m==='browser/gemini-nano'||/^gguf\//.test(m))return true;
  if(/(^|[\/:_\s-])(0\.\d+|1|1\.5|1\.7|1\.8|2|2\.5|3|3\.8|4)b(\b|[-_:.])/i.test(m)||/(^|[\/:_-])e[24]b(\b|[-_:.])/i.test(m))return true;
  const k=known||{};const win=k.measured||k.limit||k.numCtx||0;
  return !!(win&&win<=8192);
}
let TC52_LAST=[];
/* The tool section for a small model: few tools, one line each, one example, one call per reply. */
function tc52Block(catalog,query){
  const cat=catalog||[];if(!cat.length)return '';
  const {list,hidden}=tc41Select(cat,query,4);TC52_LAST=list.map(t=>t.name);
  const ex=list[0];
  return '\n\nTOOLS (use one only when you need it):\n'+list.map(t=>'- '+tc41Sig(t)+' — '+String(t.description||'').replace(/\s+/g,' ').slice(0,70)).join('\n')+
    '\nTo use a tool, reply with ONLY this block and stop:\n===USE TOOL===\n{"tool":"<name>","args":{...}}\n===END===\n'+
    (ex?'Example:\n===USE TOOL===\n{"tool":"'+ex.name+'","args":{}}\n===END===\n':'')+
    'One tool per reply. When you can answer, answer in plain words with no block.'+(hidden?' (Other tools: call find_tools with {"query":"…"}.)':'');
}
/* PURE. Chrome's model answered within the schema: a tool call becomes the block every loop reads; an answer stays words. */
function sm52FromJson(text){
  let j=null;try{j=JSON.parse(String(text||''));}catch(_){return String(text||'');}
  if(j&&j.tool)return '===USE TOOL===\n'+JSON.stringify({tool:String(j.tool),args:j.args&&typeof j.args==='object'?j.args:{}})+'\n===END===';
  return String(j&&j.answer!=null?j.answer:text||'');
}
const sm52Schema=names=>({type:'object',properties:{tool:names&&names.length?{type:'string',enum:names}:{type:'string'},args:{type:'object'},answer:{type:'string'}},additionalProperties:false});
/* For Chrome's model: one constrained answer. null = this Chrome cannot constrain, so the caller streams as before. */
async function sm52Prompt(sess,text,a,signal){
  try{const out=await sess.prompt(text,Object.assign({responseConstraint:sm52Schema(a._sm52tools)},signal?{signal}:{}));return sm52FromJson(out);}
  catch(e){if(signal&&signal.aborted)throw e;if(/responseConstraint|schema|not supported|NotSupported/i.test(String(e&&e.message||e)))return null;throw e;}
}
/* PURE. A small model's whole prompt: the essentials, each part capped — no style guide, harness notes or generative-UI protocol,
   which a 2B model cannot use and which would push the question out of its window. */
function sm52Compact(parts){return (parts||[]).filter(Boolean).map((x,i)=>String(x).slice(0,i===0?1500:1600)).join('\n\n');}
