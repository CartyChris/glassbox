// Old build vs new build, measured back to back (three alternating runs each, 4x CPU throttle), medians.
// usage: node ab42.mjs [baseUrl] [newUrl]   → writes ../ab42-summary.json and prints the table
import { execFileSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
const W = process.env.GB_WORK || path.join(os.homedir(), 'glassbox-work'), [base = 'http://127.0.0.1:8839/base42.html', neu = 'http://127.0.0.1:8839/GlassBox.html'] = process.argv.slice(2);
const one = u => JSON.parse(execFileSync('node', [path.join(W, 'pw', 'perf42.mjs'), u, '4'], { encoding: 'utf8', timeout: 600000, maxBuffer: 64 << 20 }));
const B = [], N = []; for (let i = 0; i < 3; i++) { B.push(one(base)); N.push(one(neu)); }
const med = a => [...a].sort((x, y) => x - y)[1];
const rows = { 'boot long tasks ms': r => r.boot.longTaskMs, 'boot ready ms': r => r.boot.readyMs, 'idle ms / 5 s': r => r.idle.taskMsPer5s, 'tab p50 first': r => r.tabs.first.p50, 'tab p50 second': r => r.tabs.second.p50,
  'tab p95 first': r => r.tabs.first.p95, 'tab p95 second': r => r.tabs.second.p95, 'tab slowest': r => r.tabs.first.max, 'stream render ms': r => r.stream.renderMs, 'thread re-render ms': r => r.thread.reRenderMs,
  'thread per update ms': r => r.thread.perStreamUpdateMs, 'thread full render': r => r.thread.fullRenderMs, 'dom nodes': r => r.boot.domNodes };
const out = {}; for (const [k, f] of Object.entries(rows)) { out[k] = [med(B.map(f)), med(N.map(f))]; console.log(k.padEnd(22), 'old', String(out[k][0]).padStart(8), ' new', String(out[k][1]).padStart(8), ' -' + Math.round(100 * (1 - out[k][1] / out[k][0])) + '%'); }
fs.writeFileSync(path.join(W, 'ab42-summary.json'), JSON.stringify(out));
