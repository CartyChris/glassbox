// What does the new build no longer have? node preserve73.cjs <old.html> <new.html>   exit 1 when something is missing.
// ids, functions, top-level names, data-* hooks, storage keys, exports on __gb, self-test cases, sabotages, tabs, buttons' words.
const fs=require('fs');const [a,b]=process.argv.slice(2,4).map(f=>fs.readFileSync(f,'utf8'));
const all=(s,rx,g=1)=>{const m=new Map();for(const x of s.matchAll(rx))m.set(x[g],(m.get(x[g])||0)+1);return m;};
const KINDS={
 'element ids':s=>all(s,/\bid="([A-Za-z][\w-]*)"/g),
 'functions':s=>all(s,/(?:^|\n)\s*(?:async )?function\*? ([\w$]+)\s*\(/g),
 'top-level names':s=>all(s,/\n(?:const|let|var) ([\w$]+)\s*=/g),
 'data hooks':s=>all(s,/\b(data-[a-z][\w-]*)=/g),
 'storage keys':s=>all(s,/store\.(?:get|set)\('([\w]+)'/g),
 'IndexedDB keys':s=>all(s,/IDB\.(?:get|set|getStrict)\('([^']+)'/g),
 'self-test cases':s=>all(s,/\badd\(\{id:'([\w-]+)'/g),
 'sabotages':s=>all(s,/\{id:'([\w-]+)',export:/g),
 'tabs':s=>all(s,/id="(view-[\w-]+)"/g),
 'css classes':s=>all(s,/\.(-?[a-zA-Z_][\w-]*)(?=[^{}<>\n]*\{)/g),
 'exports':s=>{const i=s.lastIndexOf('window.__gb=');const m=new Map();for(const x of s.slice(i).matchAll(/(?:^|[,{\s])(?:get |set )?([A-Za-z_$][\w$]*)(?=[,(\s}])/g))m.set(x[1],1);return m;},
 'button words':s=>all(s,/<button\b[^>]*>([^<$`]{2,60})<\/button>/g),
};
let gone=0;for(const [k,f] of Object.entries(KINDS)){const A=f(a),B=f(b),miss=[...A.keys()].filter(x=>!B.has(x)),add=[...B.keys()].filter(x=>!A.has(x)).length;gone+=miss.length;
 console.log(k.padEnd(18),'before',A.size,'after',B.size,'new',add,'missing',miss.length,miss.slice(0,40).join(' | '));}
process.exit(gone?1:0);
