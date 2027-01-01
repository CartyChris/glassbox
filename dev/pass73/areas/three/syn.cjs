const {boot}=require('../../pw/boot.cjs');const fs=require('fs'),cp=require('child_process');
(async()=>{const w=await boot(process.argv[2],{});let bad=0;const docs={ed3:w.eval('ed3Doc()'),i3:w.eval(`i3Preview('function build(THREE){return new THREE.Group();}')`),glb:w.eval(`i3GlbDoc69('function build(THREE){return new THREE.Group();}','k')`)};
 for(const k in docs){let n=0;for(const x of docs[k].matchAll(/<script(?:\s+type="(\w+)")?>([\s\S]*?)<\/script>/g)){if(x[1]==='importmap'){JSON.parse(x[2]);continue;}n++;const f='/tmp/s71_'+k+n+(x[1]==='module'?'.mjs':'.cjs');fs.writeFileSync(f,x[2]);try{cp.execFileSync('node',['--check',f],{stdio:'pipe'});}catch(e){bad++;console.log('FAIL',k,n,String(e.stderr).slice(0,400));}}console.log(k,n,'scripts');}
 process.exit(bad);})();
