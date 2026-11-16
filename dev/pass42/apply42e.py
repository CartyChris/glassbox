# Pass 42, part e — open-source projects verified on 16 Nov 2026 (gh api: licence, not archived, pushed this month;
# npm view / PyPI: the package exists). exec'd by apply42.py.

# Kimi: MoonshotAI/kimi-cli (the Python CLI) was archived in September 2026 — "will stop working" — and replaced by
# MoonshotAI/kimi-code (MIT, npm @moonshot-ai/kimi-code 2.6.2). `kimi -p <prompt>` is still the non-interactive form
# (apps/kimi-code/src/cli/commands.ts).
rep("""['Kimi','curl -LsSf https://astral.sh/uv/install.sh | sh && . $HOME/.local/bin/env && uv tool install --python 3.13 kimi-cli && kimi'],""",
    """['Kimi Code','npm i -g @moonshot-ai/kimi-code && kimi'],['Cline','npm i -g cline && cline'],""")
rep("""run:'kimi -p {task}',install:'pip install kimi-cli',verified:'bridge',notes:'-p prints the answer.',src:'https://github.com/MoonshotAI/kimi-cli'}""",
    """run:'kimi -p {task}',install:'npm install -g @moonshot-ai/kimi-code',verified:'bridge',notes:'-p prints the answer. The older Python kimi-cli was archived in September 2026; this is its replacement.',src:'https://github.com/MoonshotAI/kimi-code'}""")

# connector presets that were never pre-filled: the command or address a preset carries now lands in the form
rep("""'<label class="field" style="margin-top:8px">Server URL<input type="text" id="cx-url" placeholder="https://example.com/mcp"></label>'""",
    """'<label class="field" style="margin-top:8px">Server URL<input type="text" id="cx-url" value="'+esc(pre.url||'')+'" placeholder="https://example.com/mcp"></label>'""")
rep("""'<label class="field" style="margin-top:8px">Command<input type="text" id="cx-cmd" placeholder="npx -y @modelcontextprotocol/server-filesystem /path"></label>'""",
    """'<label class="field" style="margin-top:8px">Command<input type="text" id="cx-cmd" value="'+esc(pre.cmd||'')+'" placeholder="npx -y @modelcontextprotocol/server-filesystem /path"></label>'""")
rep("""  {id:'mcp-stdio',label:'MCP server (local command)',kind:'mcp-stdio',icon:'⌨️',""",
    """  {id:'context7',label:'Context7 — current library docs',kind:'mcp-http',icon:'📚',url:'https://mcp.context7.com/mcp',
   hint:'Up-to-date documentation and code examples for libraries, fetched when a model asks (upstash/context7, MIT). Works without a key at a lower rate limit; a free key raises it.',
   authLabel:'Context7 API key (optional)'},
  {id:'github-mcp',label:'GitHub — official MCP server',kind:'mcp-http',icon:'🐙',url:'https://api.githubcopilot.com/mcp/',
   hint:'GitHub\\'s own hosted MCP server (github/github-mcp-server, MIT): repositories, issues, pull requests, Actions and code search as tools. Needs a personal access token. Writes wait for your approval unless you turned that off.',
   authLabel:'GitHub personal access token'},
  {id:'playwright-mcp',label:'Playwright — a real browser',kind:'mcp-stdio',icon:'🎭',cmd:'npx -y @playwright/mcp@latest',
   hint:'Lets a model drive a real browser on your machine by the page\\'s accessibility tree — click, type, read, screenshot (microsoft/playwright-mcp, Apache-2.0). Runs through the bridge.',
   authLabel:''},
  {id:'mcp-stdio',label:'MCP server (local command)',kind:'mcp-stdio',icon:'⌨️',""")

# the stack catalogue
rep("""  {g:'Coding agents',n:'Aider',r:'Aider-AI/aider',""",
    """  {g:'Coding agents',n:'Kimi Code',r:'MoonshotAI/kimi-code',cmd:'npm install -g @moonshot-ai/kimi-code',why:'Moonshot\\'s terminal agent (MIT). Replaces the archived Python kimi-cli; `kimi -p "task"` runs one prompt.'},
  {g:'Coding agents',n:'Cline',r:'cline/cline',cmd:'npm install -g cline',why:'Plan-then-act coding agent with a CLI (Apache-2.0).'},
  {g:'Coding agents',n:'mini-swe-agent',r:'SWE-agent/mini-swe-agent',cmd:'pip install pipx && pipx ensurepath && pipx run mini-swe-agent',why:'The 100-line agent GlassBox\\'s Agent mode is modelled on (MIT): one action per step, bash only, a linear history.'},
  {g:'Coding agents',n:'Goose',r:'aaif-goose/goose',cmd:'',why:'Extensible local agent, desktop app and CLI (Apache-2.0). Install from its docs; the bridge already recognises `goose/` models.'},
  {g:'Personal agents',n:'Nod',r:'n8n-io/nod',cmd:'git clone https://github.com/n8n-io/nod.git && cd nod/deployment/self-host && sh setup.sh && docker compose up -d --build --wait',why:'n8n\\'s personal agent with its own computer and browser (Apache-2.0). Already wired in: the Nod tab sends it errands and answers its approvals.'},
  {g:'Tools for every model (MCP)',n:'Context7',r:'upstash/context7',cmd:'',why:'Current library docs as a tool (MIT). One tap in Connect → Add Context7.'},
  {g:'Tools for every model (MCP)',n:'Playwright MCP',r:'microsoft/playwright-mcp',cmd:'npx -y @playwright/mcp@latest',why:'A real browser as tools (Apache-2.0). One tap in Connect → Add Playwright; needs the bridge.'},
  {g:'Tools for every model (MCP)',n:'GitHub MCP server',r:'github/github-mcp-server',cmd:'',why:'GitHub\\'s official tools (MIT). One tap in Connect → Add GitHub — official MCP server.'},
  {g:'Tools for every model (MCP)',n:'browser-use',r:'browser-use/browser-use',cmd:'',why:'The most-used open browser agent (MIT). A Python library — run it in the Terminal, or use Nod or Playwright MCP from here.'},
  {g:'Tools for every model (MCP)',n:'MarkItDown',r:'microsoft/markitdown',cmd:'pipx install markitdown',why:'Turns PDF, Office files and pages into Markdown a model can read (MIT).'},
  {g:'Better prompts, measured',n:'GEPA',r:'gepa-ai/gepa',cmd:'',why:'Reflective prompt evolution (MIT): the idea behind Agent mode\\'s self-improvement loop — propose an edit, score it on held-out tasks, keep it only if it wins.'},
  {g:'Better prompts, measured',n:'DSPy',r:'stanfordnlp/dspy',cmd:'',why:'Programs instead of prompts, with optimisers (MIT).'},
  {g:'Agent SDKs',n:'OpenAI Agents SDK',r:'openai/openai-agents-python',cmd:'',why:'Handoffs, guardrails and tracing in a small library (MIT).'},
  {g:'Agent SDKs',n:'Pydantic AI',r:'pydantic/pydantic-ai',cmd:'',why:'Typed agents with structured outputs (MIT).'},
  {g:'Agent SDKs',n:'Google ADK',r:'google/adk-python',cmd:'',why:'Google\\'s agent development kit (Apache-2.0).'},
  {g:'Terminals that share a session with this one',n:'tmux',r:'tmux/tmux',cmd:'tmux new-session -A -s glassbox',why:'Terminal → Shared session opens the session named glassbox; attach to it from any terminal app on that machine and both type into the same shell.'},
  {g:'Terminals that share a session with this one',n:'Ghostty',r:'ghostty-org/ghostty',cmd:'tmux attach -t glassbox',why:'Fast native terminal (MIT). Run the command in it to join the shared session.'},
  {g:'Terminals that share a session with this one',n:'Zellij',r:'zellij-org/zellij',cmd:'',why:'A terminal workspace with panes and sessions (MIT) — an alternative to tmux on the host.'},
  {g:'Fine-tuning',n:'Unsloth',r:'unslothai/unsloth',cmd:'',why:'Fast LoRA fine-tuning and GGUF export (Apache-2.0); Model Forge writes its training scripts.'},
  {g:'Coding agents',n:'Aider',r:'Aider-AI/aider',""")
