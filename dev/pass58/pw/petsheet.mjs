import { chromium } from 'playwright';
const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1120, height: 1240 } })).newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('http://127.0.0.1:8839/t58/pets.html'); await p.waitForTimeout(300);
await p.screenshot({ path: './petsheet.png' }); console.log('errs', errs); await b.close();
