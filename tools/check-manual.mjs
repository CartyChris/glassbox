#!/usr/bin/env node
/* Does MANUAL.md still describe the code? Every inline `code` span that looks like a code symbol (camelCase, digits,
   underscores or ALL CAPS) must occur in the app or the repo's tooling, and every repo path it names must exist.
   usage: node tools/check-manual.mjs [MANUAL.md]   → exit 0 when everything named exists, 1 with a list of what is missing. */
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/%20/g, ' ')), '..');
const file = process.argv[2] || path.join(ROOT, 'MANUAL.md');
const md = fs.readFileSync(file, 'utf8').replace(/```[\s\S]*?```/g, '');     // code blocks are examples, not claims
const read = p => { try { return fs.readFileSync(path.join(ROOT, p), 'utf8'); } catch (_) { return ''; } };
const list = d => { try { return fs.readdirSync(path.join(ROOT, d)).map(f => path.join(d, f)); } catch (_) { return []; } };
const corpus = ['GlassBox.html', 'glassbox-bridge.mjs', 'glassbox-serve.py', 'check.py', 'gb-lint.mjs', 'vercel.json', 'native/build.sh', 'sw.js']
  .concat(list('tools'), list('dev/pass53/p53x'), list('dev/pass53/pw'), list('dev/pass42/pw'), list('dev/pass47/pw'), list('dev/pass52/p52x'))
  .filter(p => /\.(html|mjs|js|py|sh|json)$/.test(p)).map(read).join('\n');
const IGNORE = new Set(['APP_BUILD', 'TDZ', 'CSP', 'JSON', 'YAML', 'PASS', 'FAIL', 'OK', 'COOP', 'COEP', 'GB_WORK', 'HANDOFF', 'GATES']);
const missing = [], checked = { symbols: 0, paths: 0 };
/* a relative name (rust/simjoin, uk46.mjs, GATES-RUN.md) is found anywhere under these folders */
const walk = (d, out) => { for (const f of fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })) { if (/^(node_modules|target|out|\.git)$/.test(f.name)) continue; const r = path.join(d, f.name); out.push(r); if (f.isDirectory()) walk(r, out); } return out; };
const ALL = ['dev', 'native', 'tools', 'api', 'docs'].flatMap(d => { try { return walk(d, []); } catch (_) { return []; } });
const exists = p => fs.existsSync(path.join(ROOT, p)) || ALL.some(f => f === p || f.endsWith('/' + p));
/* placeholders a recipe uses on purpose */
const PLACEHOLDER = w => /NN|^my[A-Z_]|^my$|N$|^renderFn$|^saveX$/.test(w);
for (const m of md.matchAll(/`([^`\n]+)`/g)) {
  const span = m[1].trim();
  const isPath = /^[\w.-]+(\/[\w.<>*-]+)+\/?$|^[\w-]+\.(md|mjs|js|py|sh|json|html|webmanifest|svg|ts)$/.test(span);
  if (/^(plugin|auto)\/[\w]+$/.test(span)) continue;                              // formats and model ids, not paths
  if (isPath && !/[<>*]|NN|YYYY/.test(span)) {
    checked.paths++; if (!exists(span.replace(/\/$/, ''))) missing.push('path ' + span);
    continue;
  }
  for (const t of span.matchAll(/[A-Za-z_$][\w$]*/g)) {
    const w = t[0];
    if (IGNORE.has(w) || w.length < 4 || PLACEHOLDER(w)) continue;
    if (!(/[a-z][A-Z]/.test(w) || /\d/.test(w) || /_/.test(w) || /^[A-Z]{4,}$/.test(w))) continue;
    if (/^(pass|base|dev|apply|run|p)\d+[a-z]*$/i.test(w) && !/^[a-z]+\d+[A-Z]/.test(w)) continue;   // pass numbers and file stems
    checked.symbols++;
    const glob = span.includes(w + '*'), re = new RegExp('(^|[^\\w$])' + w.replace(/\$/g, '\\$') + (glob ? '' : '([^\\w$]|$)'));
    if (!re.test(corpus)) missing.push('symbol ' + w + '  (in `' + span + '`)');
  }
}
const uniq = [...new Set(missing)];
if (uniq.length) { console.log('FAIL check-manual: ' + uniq.length + ' name(s) in ' + path.basename(file) + ' are not in the code:\n  ' + uniq.join('\n  ')); process.exit(1); }
console.log(`OK  check-manual: ${checked.symbols} code names and ${checked.paths} paths in ${path.basename(file)} all exist`);
