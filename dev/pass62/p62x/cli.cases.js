  add({id:'cli-install-line-fits-the-image',sub:'unkernel',uses:['cli62Line','cli62Run','cli62View','cli62Pkg'],
    what:'Claude Code, Codex and the other CLIs install with a line the served Linux image can run (it has no npm package), and open as WebOS windows',
    run:()=>{const a=g.cli62Line('claude','alpine'),x=g.cli62Line('codex','alpine'),q=g.cli62Line('qwen','alpine'),d=g.cli62Line('qwen','debian');
      return [a,/linux-musl\.tar\.gz/.test(x),/apk add[^;&]*npm/.test(a+x+q),/npm i -g --prefix ~\/\.local @qwen-code/.test(q),/^npm -v/.test(d),/ANTHROPIC_BASE_URL=http:\/\/glassbox/.test(g.cli62Run('claude','gb')),g.cli62Run('codex'),/data-cli62w="codex"/.test(g.cli62View('codex')),/arm64-musl\/latest$/.test(g.cli62Pkg('claude','alpine').meta),/codex\/1\.2-linux-arm64$/.test(g.cli62Pkg('codex','alpine','1.2').meta)].join('|');},
    expect:v=>v==='claude --version|true|false|true|true|true|codex|true|true|true',
    antiWhat:'and an unknown CLI gives no command at all',anti:()=>g.cli62Line('rm -rf','alpine')+g.cli62Run('nope'),antiExpect:v=>v===''});
  add({id:'opencode-free-models',sub:'unkernel',uses:['oc62Parse','oc62Pick'],
    what:'OpenCode opens on a free model with no account: only free ids are listed, and only a listed id reaches the shell',
    run:()=>[g.oc62Parse({data:['big-pickle','claude-opus-5-5','deepseek-v4.1-flash-free','x;rm-free','jev-1.13-free'].map(id=>({id}))}).join(),g.cli62Run('opencode','start','deepseek-v4.1-flash-free'),/data-oc62/.test(g.cli62View('opencode'))||!/Start free/.test(g.cli62View('opencode'))].join('|'),
    expect:v=>v==='big-pickle,deepseek-v4.1-flash-free|opencode mini -m opencode/deepseek-v4.1-flash-free|true',
    antiWhat:'and a made-up id falls back to a listed one',anti:()=>String(/;|rm/.test(g.cli62Run('opencode','start','x; rm -rf ~'))),antiExpect:v=>v==='false'});
