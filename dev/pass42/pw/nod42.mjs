// Nod + approvals end to end. usage: node nod42.mjs <url> <repoDir>
// Real bridge, fake Nod that enforces Nod's rules (bearer token, no browser Origin). Prints JSON, then PASS/FAIL lines.
import { chromium } from 'playwright'; import { fakeNod, realBridge } from './srv42.mjs';
const [url, repo] = process.argv.slice(2), origin = new URL(url).origin, NT = 'nod-test-token-0123456789';
const nod = await fakeNod(4311, NT), br = await realBridge(repo, 8851, origin);
const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
await p.addInitScript(([base, tok]) => { try { localStorage.setItem('gb.onboarding', JSON.stringify({ done: true })); localStorage.setItem('gb.bridgeToken', JSON.stringify(tok));
  const s = JSON.parse(localStorage.getItem('gb.settings') || '{}'); s.bridge = base; localStorage.setItem('gb.settings', JSON.stringify(s)); } catch (_) {} }, [br.base, br.token]);
await p.goto(url, { waitUntil: 'load' }); await p.waitForFunction(() => window.__gb && document.querySelector('.view.active')); await p.waitForTimeout(800);
let r;
try {
  r = await p.evaluate(async ({ NT }) => {
    const out = {}, sleep = ms => new Promise(r => setTimeout(r, ms));
    const card = async (answer, ms) => { const t0 = Date.now(); for (;;) { const c = document.querySelector('#trust42 .trust42-card'); if (c) { const txt = c.innerText.replace(/\s+/g, ' ').slice(0, 160); c.querySelector('[data-tr="' + answer + '"]').click(); return txt; } if (Date.now() - t0 > (ms || 2500)) return null; await sleep(50); } };
    // 0. a browser cannot talk to Nod directly — that is why the bridge is needed
    try { const d = await fetch('http://127.0.0.1:4311/api/health', { headers: { Authorization: 'Bearer ' + NT } }); out.direct = d.status; } catch (e) { out.direct = 'blocked'; }
    await probeBridge(true); out.bridge = !!BRIDGE_INFO;
    // 1. wrong token is refused, with the reason shown
    NOD42.base = 'http://127.0.0.1:4311'; NOD42.auth = 'bearer'; NOD42.token = 'wrong'; go('nod'); await sleep(200);
    out.wrong = [await nodConnect42(), NODS42.err.slice(0, 60)];
    // 2. connect
    NOD42.token = NT; out.connect = [await nodConnect42(), NODS42.status, NODS42.llmReady];
    // 3. send an errand, read the reply
    await nodSend42('tidy my desktop'); out.reply = NODS42.messages.map(m => m.role + ':' + m.text).join(' | ');
    // 4. an approval: shown as a card with its fields, answered from here
    await nodSend42('send an email to Ana'); await sleep(100);
    const yes = document.querySelector('#nod-panel [data-nodyes]'); out.approvalShown = [!!yes, /Send email/.test(document.querySelector('#nod-panel').innerText), /ana@example\.com/.test(document.querySelector('#nod-panel').innerText), /approve to send/.test(document.querySelector('#nod-panel').innerText)];
    if (yes) yes.click(); await sleep(900);
    out.afterApprove = [NODS42.messages.find(m => m.approval).approval.state, NODS42.messages[NODS42.messages.length - 1].text, !!document.querySelector('#nod-panel [data-nodyes]')];
    // 5. the nod_errand tool: offered to models only while connected, and it WAITS for a yes (it changes things)
    trustSet42('changes');
    out.tool = toolCatalog().some(t => t.name === 'nod_errand');
    const pNo = toolInvoke('nod_errand', { task: 'archive old files', wait_seconds: 10 }); out.declineCard = await card('no'); const rNo = await pNo;
    out.declined = [rNo.ok, String(rNo.error || rNo.result || '').slice(0, 70)];
    const sentBefore = (await (await fetch('http://127.0.0.1:4311/_log')).json()).filter(x => x.body && /archive old files/.test(x.body.text || '')).length;
    const pYes = toolInvoke('nod_errand', { task: 'archive old files', wait_seconds: 10 }); out.approveCard = await card('yes'); const rYes = await pYes;
    out.approved = [rYes.ok, String(typeof rYes.result === 'string' ? rYes.result : JSON.stringify(rYes.result)).slice(0, 80)]; out.sentBeforeApproval = sentBefore;
    // 6. approvals for the rest of the tools: a read runs, 'ask' asks even for reads, 'auto' asks nothing, "always allow" sticks
    APP42.mode = 'on';
    const pr = toolInvoke('app_tabs', {}); const c1 = await card('yes', 900); const r1 = await pr; out.readInChanges = [c1 === null, r1.ok];
    trustSet42('ask'); const pa = toolInvoke('app_tabs', {}); const c2 = await card('always', 2500); const r2 = await pa; out.readInAsk = [c2 !== null, r2.ok];
    const pb = toolInvoke('app_tabs', {}); const c3 = await card('no', 900); const r3 = await pb; out.alwaysSticks = [c3 === null, r3.ok];
    trustSet42('auto'); const pc = toolInvoke('app_send', { to: 'nope', content: 'x' }); const c4 = await card('no', 900); const r4 = await pc; out.autoNoCard = [c4 === null, r4.ok];
    trustSet42('changes'); const pd = toolInvoke('app_act', { index: 0, action: 'click' }); const c5 = await card('no', 2500); const r5 = await pd; out.changeAsks = [c5 !== null, r5.ok];
    // 7. disconnecting withdraws the tool
    NODS42.ok = false; out.toolAfter = toolCatalog().some(t => t.name === 'nod_errand');
    APP42.mode = 'off'; out.appToolsOff = toolCatalog().filter(t => t.source === 'app').length;
    return out;
  }, { NT });
  r.log = (await (await fetch('http://127.0.0.1:4311/_log')).json()).map(x => ({ p: x.p, r: x.r, origin: !!x.origin, auth: x.auth, approval: x.body && x.body.approvalAnswer ? x.body.approvalAnswer : undefined }));
} finally { await b.close(); nod.close(); br.child.kill(); }
const viaBridge = r.log.filter(x => x.r === 200), ans = r.log.find(x => x.approval);
const nodOk = r.direct !== 200 && r.bridge && r.wrong[0] === false && r.connect[0] === true && /Done: tidy my desktop/.test(r.reply) && r.approvalShown.every(Boolean) &&
  r.afterApprove[0] === 'done' && r.afterApprove[1] === 'Sent.' && r.afterApprove[2] === false && ans && ans.approval.approved === true && viaBridge.length >= 6 && viaBridge.every(x => !x.origin && x.auth === 'Bearer nod-t');
const trustOk = r.tool && r.declineCard && r.declined[0] === false && r.sentBeforeApproval === 0 && r.approveCard && r.approved[0] === true && /Nod replied/.test(r.approved[1]) &&
  r.readInChanges.every(Boolean) && r.readInAsk.every(Boolean) && r.alwaysSticks.every(Boolean) && r.autoNoCard[0] && r.changeAsks[0] && r.changeAsks[1] === false && r.toolAfter === false && r.appToolsOff === 0;
r.log = r.log.length + ' requests'; r.errs = errs;
console.log(JSON.stringify(r));
console.log(nodOk ? 'PASS nod: connect, errand, approval answered, all through the bridge with the bearer token and no Origin' : 'FAIL nod');
console.log(trustOk ? 'PASS trust: reads run, changes wait, decline blocks, approve runs, always-allow sticks, auto asks nothing' : 'FAIL trust');
