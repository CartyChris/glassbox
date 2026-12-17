  {id:'cli-installs-with-a-missing-package',export:'cli62Line',why:'Install Claude Code fails on the Linux image the live site serves',broken:()=>(k)=>'sudo apk add -q nodejs npm git && sudo npm i -g '+k},
  {id:'opencode-lists-paid-models',export:'oc62Parse',why:'The free list offers models that need a paid account',broken:()=>o=>o.data.map(m=>m.id)},
