// The paywall, the paid page and the receipt in every state (both plans, locked, code box, paying), for the dictionaries.
// The main crawl runs as a paying user, so it never sees these. Needs the "rhythm" preview on 127.0.0.1:5173.
// Run: node scripts/i18n-collect-paywall.cjs   →   scripts/i18n/keys-paywall.json
const puppeteer = require('/Users/elijanaru/editing claude/node_modules/puppeteer');
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), w = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ headless: 'new', executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
  const p = await b.newPage(); await p.setViewport({ width: 402, height: 874, isMobile: true, hasTouch: true });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.setBypassServiceWorker(true); await p.setCacheEnabled(false); await p.setRequestInterception(true);
  p.on('request', r => {
    if (/\/js\/app\.js/.test(r.url())) r.respond({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(path.join(ROOT, 'js/app.js'), 'utf8') +
      `\nwindow.__app = { ui, render, demoState, receiptShow, viewProfile, get state() { return state; }, setState(v) { state = v; save(); } };\n` });
    else if (/\.(jpe?g|png|webp|mp4|woff2?)(\?|$)/.test(r.url()) || !/127\.0\.0\.1/.test(r.url())) r.respond({ status: 204, body: '' });
    else r.continue();
  });
  await p.evaluateOnNewDocument(() => { if (location.hostname !== '127.0.0.1') return; localStorage.clear(); localStorage.setItem('uts.i18nCollect', '1'); localStorage.setItem('uts.lang', 'en');
    localStorage.setItem('uts.termsAt', String(Date.now())); localStorage.setItem('uts.consentAt', String(Date.now())); Object.defineProperty(window, '__splashOff', { value: 1 }); });
  await p.goto('http://127.0.0.1:5173/?nosw=1&paywall=1', { waitUntil: 'load' }).catch(() => {});
  await p.waitForFunction(() => window.__app && window.__app.ui, { timeout: 30000 });
  await w(2000); await p.evaluate(() => document.getElementById('splash')?.remove());
  // the onboarding promise page
  await p.evaluate(() => { const u = window.__app.ui; u.onbStep = 10; u.onbGateDone = true; u.onb.name = 'Mia'; window.__app.render(); }); await w(500);
  const step = async (fn, ms = 400) => { await p.evaluate(fn); await w(ms); };
  await step(() => { const a = window.__app, s = a.demoState('Mia'); s.onboarded = true; delete s.paid; a.setState(s); location.hash = '#/unlock'; a.render(); }, 800);
  for (const v of ['life', 'month']) await step(v => { const a = window.__app; a.ui.pwPlan = v; a.ui.pw = 3; a.render(); }, 300);
  await step(() => { const a = window.__app; a.ui.codeOpen = true; a.render(); });
  await step(() => { const a = window.__app; a.ui.codeOpen = false; a.ui.paying = true; a.render(); });
  await step(() => { const a = window.__app; a.ui.paying = false; const s = a.state; s.trialStart = '2020-01-01'; a.setState(s); a.render(); }); // locked: free cycle over
  for (const pl of ['month', 'life']) {
    await step(pl => { const a = window.__app, s = a.state; s.paid = { at: '2026-12-05', ref: 'x', plan: pl }; a.setState(s); location.hash = '#/unlock'; a.render(); }, 600);
    await step(() => { try { window.__app.receiptShow(); } catch {} }, 900);
    await step(() => document.querySelector('.rcpt, .tk-wrap, [class*="rcpt"]')?.remove?.(), 200);
  }
  await step(() => { const a = window.__app, s = a.state; delete s.paid; s.trialStart = new Date().toISOString().slice(0, 10); a.setState(s); location.hash = '#/profile'; a.render(); }, 800);
  const keys = await p.evaluate(() => [...window.__i18nKeys]);
  fs.writeFileSync(path.join(__dirname, 'i18n', 'keys-paywall.json'), JSON.stringify(keys.sort(), null, 1));
  console.log(keys.length, 'sentences');
  await b.close();
})();
