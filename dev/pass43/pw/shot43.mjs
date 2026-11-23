// Screenshots of the tab bar and its editor on a phone (WebKit). usage: node shot43.mjs <url> <outDir> [theme=dark]
import { webkit } from 'playwright'; import fs from 'node:fs';
const [url, out, theme = 'dark'] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const b = await webkit.launch(); const p = await (await b.newContext({ viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, colorScheme: theme })).newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 160)));
await p.addInitScript(() => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); } catch (_) {} Object.defineProperty(navigator, 'standalone', { get: () => true }); });
await p.goto(url, { waitUntil: 'load' }); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(1200);
await p.evaluate(() => { document.querySelectorAll('#toast').forEach(t => t.classList.remove('show')); });
await p.screenshot({ path: out + '/bar-home.png' });
await p.evaluate(() => hub43Edit()); await p.waitForTimeout(500); await p.screenshot({ path: out + '/editor-top.png' });
await p.evaluate(() => { document.querySelector('[data-iconfor="1"]').click(); }); await p.waitForTimeout(300);
await p.evaluate(() => { const q = document.querySelector('.hub43-q'); q.value = 'code'; q.dispatchEvent(new Event('input', { bubbles: true })); }); await p.waitForTimeout(300);
await p.screenshot({ path: out + '/editor-icons.png' });
await p.evaluate(() => { const m = document.querySelector('.overlay .modal'); m.scrollTop = m.scrollHeight; }); await p.waitForTimeout(300); await p.screenshot({ path: out + '/editor-bottom.png' });
console.log(JSON.stringify({ errs })); await b.close();
