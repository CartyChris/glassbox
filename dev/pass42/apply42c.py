# Pass 42, part c — Upgrade tab, terminal connect code and shared session (exec'd by apply42.py)
css('ui2.css')
module('upgrade.js')
module('core.js')
rep(MOD_ANCHOR,"ICONS36.upgrade=IC40.sparkles;\n"+MOD_ANCHOR)
EXPORTS+=['upIsLocal42','goldPick42','upPrompt42','upParse42','upGate42','upApply42','upUndo42','upPropose42','ctCode42','ctMake42','GOLD42_SEED','get UP42(){return UP42}','get GOLD42(){return GOLD42}',
  'coreProtected42','coreTerms42','coreFind42','coreAskLook42','coreAskPatch42','coreGate42','coreVerdict42','coreEval42','upCore42','corePatchText42','get CORE42(){return CORE42}']
rep('    <button class="tab" data-view="nod">🤖 Nod</button>','    <button class="tab" data-view="nod">🤖 Nod</button>\n    <button class="tab" data-view="upgrade">✨ Upgrade</button>')
rep('    <section class="view" id="view-nod"><div class="wrap"><div id="nod-panel"></div></div></section>','    <section class="view" id="view-nod"><div class="wrap"><div id="nod-panel"></div></div></section>\n    <section class="view" id="view-upgrade"><div class="wrap"><div id="up-panel"></div></div></section>')
rep("views:['customise','settings','help']","views:['upgrade','customise','settings','help']")
rep("  if(view==='home')panelGuard(view,()=>homeRender42());","  if(view==='home')panelGuard(view,()=>homeRender42());\n  if(view==='upgrade')panelGuard(view,()=>upRender42());")
# terminal
rep("const CT38_PRESETS=[",rd('term.js')+"\nconst CT38_PRESETS=[")
rep("&& uv tool install --python 3.12 aider-chat && aider']];","&& uv tool install --python 3.12 aider-chat && aider'],['Shared session (tmux)',CT42_TMUX]];")
rep("""    <details class="dd" style="margin-top:8px"><summary>Connect your own pfterm host</summary><div class="ddb">""",
    """    <div class="ct42"><div class="row" style="gap:8px;flex-wrap:wrap"><input id="ct42-code" class="mono" type="password" autocomplete="off" placeholder="Paste a connect code (gbt1.…)" aria-label="Connect code" style="flex:1 1 240px"><button class="btn small" id="ct42-go">Connect with code</button></div>
    <details class="dd" style="margin-top:6px"><summary>Get a terminal here with nothing installed on this device</summary><div class="ddb">
      <p class="help"><b>Free, in the cloud:</b> <a href="https://codespaces.new/CartyChris/glassbox?quickstart=1" target="_blank" rel="noopener noreferrer">create a GitHub Codespace from this app's repo</a>. It comes with Claude Code, Codex, Gemini CLI, OpenCode and Oh My Pi installed, starts the terminal by itself, and prints a connect code in its first terminal window. Paste that code above. Sign in to each CLI once (<span class="mono">claude</span>, <span class="mono">codex login</span>) or add your keys as Codespace secrets.</p>
      <p class="help"><b>On a machine you have:</b> in Ghostty, Warp, iTerm or any terminal, from a checkout of the repo, run <span class="mono">bash cloud/start-terminal.sh</span>. It prints a connect code.</p>
      <p class="help"><b>Share one session with your terminal app:</b> press “Shared session (tmux)” below, then on that machine run <span class="mono">tmux attach -t glassbox</span> <button type="button" class="btn small ghost" id="ct42-attach">Copy</button> — both show and type into the same shell.</p></div></details></div>
    <details class="dd" style="margin-top:8px"><summary>Connect your own pfterm host</summary><div class="ddb">""")
rep("  $id('ct38-push').onclick=async()=>{","  try{ct42Wire(document.getElementById('term-sbx38'));}catch(_){}\n  $id('ct38-push').onclick=async()=>{")

# the main script is the one that opens with "use strict" — a plugin template later in the file also contains a line
# that is just a script tag, which made the validator compile the wrong text and refuse every build
rep("""  const open=src.lastIndexOf('\\n<script>');
  const close=src.lastIndexOf('<\\/script>');""","""  let open=src.indexOf('\\n<script>\\n"use strict";');if(open<0)open=src.lastIndexOf('\\n<script>');
  const close=src.lastIndexOf('<\\/script>');""")
