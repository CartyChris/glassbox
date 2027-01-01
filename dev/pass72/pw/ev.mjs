// run a JS file's body inside the built page (all outside network blocked) and print its JSON result.
// usage: node pw72/ev.mjs <file.js> [chromium|webkit] [page.html]   the body may use await and must `return` something
import { chromium, webkit } from 'playwright'; import fs from 'fs';
const [f, e = 'chromium', pg = 'GlassBox.html'] = process.argv.slice(2); const b = await (e === 'webkit' ? webkit : chromium).launch();
const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
await c.route(u => !/^127\.0\.0\.1:8839$/.test(u.host), r => r.abort()); const p = await c.newPage(); const errs = []; p.on('pageerror', x => errs.push(x.message));
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} });
await p.goto('http://127.0.0.1:8839/' + pg); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active'), null, { timeout: 60000 }); await p.waitForTimeout(800);
try { console.log(JSON.stringify(await p.evaluate('(async()=>{' + fs.readFileSync(f, 'utf8') + '})()'), null, 1)); } catch (x) { console.log('THREW ' + x.message); } console.log('pageerrors', JSON.stringify(errs.slice(0, 5))); await b.close();
