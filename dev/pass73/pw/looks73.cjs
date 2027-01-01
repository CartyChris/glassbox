// The self-test in every look, as an update runs it: node looks73.cjs <page> <shard> <shards>
const {boot,newIdb}=require('./boot.cjs');const [,,f,i,n]=process.argv;(async()=>{const w=await boot(f,{idb:newIdb(),width:1280});const g=w.__gb;
const base=new Set(g.gauntletRun().results.filter(x=>!x.ok).map(x=>x.id));
const L=w.eval(`JSON.stringify([].concat(Object.keys(SKIN_PRESETS).flatMap(k=>[[k,0,0],[k,0,1]]),Object.keys(UI_THEMES).flatMap(k=>[[0,k,0],[0,k,1]])))`);
for(const [k,c] of JSON.parse(L).entries()){if(k%n!=i)continue;w.__c=c;w.eval(`skinStock();skinDisarmBar();if(__c[0])skinApply(SKIN_PRESETS[__c[0]],{confirm:false});else applyThemePreset(__c[1]);if(__c[2])UI.theme=UI.theme==='dark'?'light':'dark';applyUI();`);
const b=g.gauntletRun().results.filter(x=>!x.ok&&!base.has(x.id)).map(x=>x.id);console.log(c.join('/'),b.join()||'ok');}process.exit(0)})();
