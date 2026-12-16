  add({id:'cli-install-line-fits-the-image',sub:'unkernel',uses:['cli62Line','cli62Run','cli62View'],
    what:'Claude Code, Codex and the other CLIs install with a line the served Linux image can run (it has no npm package), and open as WebOS windows',
    run:()=>{const a=g.cli62Line('claude','alpine'),x=g.cli62Line('codex','alpine'),q=g.cli62Line('qwen','alpine'),d=g.cli62Line('qwen','debian');
      return [a,/linux-musl\.tar\.gz/.test(x),/apk add[^;&]*npm/.test(a+x+q),/npm i -g --prefix ~\/\.local @qwen-code/.test(q),/apt-get/.test(d),/ANTHROPIC_BASE_URL=http:\/\/glassbox/.test(g.cli62Run('claude','gb')),g.cli62Run('codex'),/data-cli62w="codex"/.test(g.cli62View('codex'))].join('|');},
    expect:v=>v==='claude --version|true|false|true|true|true|codex|true',
    antiWhat:'and an unknown CLI gives no command at all',anti:()=>g.cli62Line('rm -rf','alpine')+g.cli62Run('nope'),antiExpect:v=>v===''});
