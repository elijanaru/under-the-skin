// Gathers the sentences the app shows in every cycle phase and for every way of eating (1 Dec 2026).
// scripts/i18n-collect.cjs builds its sample cycle on the day it runs, so it always sees cycle day 12: the period,
// ovulation and late-luteal pages, and the animal-based / pescetarian / vegetarian / vegan food pages, never reached it.
// This pass moves the sample cycle so today is day 2, 9, 14 and 23, and walks the app again for each.
// Needs the "rhythm" preview server on 127.0.0.1:5173 (test storage, never her own data).
// Run: node scripts/i18n-collect-phases.cjs [men,fol,ovu,lut] [out.json] [all,animal,pesc,veg,vegan] [months 1-12, or -] [countries, or -] [full|mid|season]
//   →   scripts/i18n/keys-phases.json
// Months: the clock is moved to the 15th of that month, so seasonal food, the season pages and the monthly letter show for the whole year.
// Countries: one per climate region is enough (DE central, DK north, ES med, US, CA, KR, AU, IN, LK tropical, CN east Asia).
// mid = the food pages plus the main pages and what Today links to; season = only the pages that list seasonal food;
// detail = every supplement, nutrient, tea, remedy, relief and tip page (their text is rewritten for other diets).
// then: node scripts/i18n-build.cjs (it reads keys.json and every keys-*.json)
const puppeteer = require('/Users/elijanaru/editing claude/node_modules/puppeteer');
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), DIR = path.join(__dirname, 'i18n');
const PH = { men: 1, fol: 8, ovu: 13, lut: 22 }; // days since her period started
const WANT = (process.argv[2] || 'men,fol,ovu,lut').split(','), OUT = process.argv[3] || path.join(DIR, 'keys-phases.json'), DIETS = (process.argv[4] || 'all,animal,pesc,veg,vegan').split(',');
const pick = v => !v || v === '-' ? [null] : v.split(','), MONTHS = pick(process.argv[5]).map(m => m && +m), LANDS = pick(process.argv[6]), MODE = process.argv[7] || '', LIFE = pick(process.argv[8]);
// life stages (argv 8, e.g. conceive,conceive12,tx,after,loss,menopause,focus): what she told the app about herself changes many pages
const iso = n => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
const STAGE = { conceive: p => { p.purpose = 'conceive'; p.ttc = 'new'; p.ttcSince = iso(40); }, conceive12: p => { p.purpose = 'conceive'; p.ttc = 'year'; p.ttcSince = iso(400); },
  tx: p => { p.purpose = 'conceive'; p.ttc = 'tx'; p.ttcSince = iso(500); }, after: p => { p.purpose = 'after'; p.preg = 'kids'; p.bf = true; p.ppAt = iso(90); },
  loss: p => { p.preg = 'loss'; p.lossAt = iso(12); p.lossCare = true; }, menopause: p => { p.purpose = 'menopause'; },
  focus: p => { p.focus = ['pms', 'skin', 'energy', 'eat', 'tcm', 'hormones', 'body', 'bloat', 'regular']; } };
const MID = ['calendar', 'explore', 'insights', 'guide', 'learn', 'rhythm', 'ground', 'move', 'habits', 'hormones', 'stress', 'breathe', 'manifest', 'profile'];
const SEASON = ['today', 'plan', 'plan/foods', 'grocery', 'season', 'diet', 'nutrients'];
const LIFE_PAGES = ['trying', 'after', 'comeback', 'loss', 'pill', 'supp', 'roadmap', 'partners', 'log', 'relief', 'energy', 'sugar', 'quiet'];
const w = ms => new Promise(r => setTimeout(r, ms));
const NO = /^(nav|back|ac[A-Z]|sound|openLove|sendLove|useGeo|calPick|calSync|calStop|buyUnlock|restoreUnlock|creatorCode|testCode|remPermission|addPartner|openPartner|removePartner|groShare|shareSend|pvDateSend|pvLoveSend|copySay|shareEmail|sharePreview|pastePartner|addPartnerLink|copyText|export|demo|reset|setLang|placeFind|placePick|placeClear|periodStart|togglePeriod|logBleed|calStartCancel|onbEnter|onbNext|onbBack|onbDemo|gateSkip|termsAgree|baDel|evDel|planSave|saveBirthday|hisWakeSave|timer|timerToggle|lemonStart|bzTop|wsClose|loveClose|sigClose|pvLoveClose|fbClose|sfClose|szClose|bzClose|calEdit|setDiet|onbDiet|pickCountry)$/;
const FOOD_TOP = ['today', 'plan', 'plan/foods', 'plan/drinks', 'plan/sugar', 'grocery', 'supp', 'nutrients', 'season', 'diet', 'drink', 'saved', 'sugar', 'energy'];

(async () => {
  const b = await puppeteer.launch({ headless: 'new', executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
  const all = new Set(fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : []);
  const dump = () => fs.writeFileSync(OUT, JSON.stringify([...all].filter(k => /\p{L}{2}/u.test(k.replace(/<\/?[tx]\d+\/?>|\{\d+\}/g, ''))).sort(), null, 1));
  for (const life of LIFE) for (const month of MONTHS) for (const land of LANDS) for (const ph of WANT) for (const diet of DIETS) {
    const p = await b.newPage(); await p.setViewport({ width: 402, height: 874, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    p.on('dialog', d => d.dismiss().catch(() => {}));
    await p.setBypassServiceWorker(true); await p.setCacheEnabled(false); await p.setRequestInterception(true);
    p.on('request', r => {
      if (/\/js\/app\.js/.test(r.url())) {
        const src = fs.readFileSync(path.join(ROOT, 'js/app.js'), 'utf8') + `\nwindow.__app = { ui, render, actions, demoState, go, get state() { return state; }, setState(v) { state = v; save(); } };\n`;
        r.respond({ status: 200, contentType: 'text/javascript', body: src });
      } else if (/\.(jpe?g|png|webp|mp4|woff2?|glb)(\?|$)/.test(r.url()) || !/127\.0\.0\.1/.test(r.url())) r.respond({ status: 204, body: '' });
      else r.continue();
    });
    // days from today to the 15th of the wanted month (this year or next)
    const shift = month ? (() => { const n = new Date(), t = new Date(n.getFullYear() + (month - 1 < n.getMonth() ? 1 : 0), month - 1, 15, 12); return Math.round((t - n) / 864e5); })() : 0;
    await p.evaluateOnNewDocument(sh => {
      if (location.hostname !== '127.0.0.1') return;
      localStorage.clear(); localStorage.setItem('uts.i18nCollect', '1'); localStorage.setItem('uts.lang', 'en');
      localStorage.setItem('uts.termsAt', String(Date.now())); localStorage.setItem('uts.consentAt', String(Date.now()));
      Object.defineProperty(window, '__splashOff', { value: 1 });
      if (sh) { const D = Date, off = sh * 864e5; class FD extends D { constructor(...a) { super(...(a.length ? a : [D.now() + off])); } static now() { return D.now() + off; } } window.Date = FD; }
    }, shift);
    let ok = false;
    for (let t = 0; t < 3 && !ok; t++) {
      await p.goto('http://127.0.0.1:5173/?nosw=1', { waitUntil: 'networkidle2' }).catch(() => {});
      ok = await p.waitForFunction(() => window.__app && window.__app.ui, { timeout: 30000 }).then(() => true, () => false);
    }
    if (!ok) { console.log(`${month || ''} ${land || ''} ${ph}/${diet}: app not ready, skipped`); await p.close().catch(() => {}); continue; }
    await w(2000);
    await p.evaluate(() => document.getElementById('splash')?.remove());
    // the sample cycle, moved so today is the day this phase needs
    const day = await p.evaluate((k, diet, land, stage) => {
      const a = window.__app, s = a.demoState('Mia'), move = 11 - k, today = new Date().toISOString().slice(0, 10), logs = {};
      for (const [d, v] of Object.entries(s.logs || {})) { const t = new Date(d + 'T12:00:00'); t.setDate(t.getDate() + move); const iso = t.toISOString().slice(0, 10); if (iso <= today) logs[iso] = v; }
      s.logs = logs; s.onboarded = true; s.paid = true; s.profile.diet = diet; if (land) s.profile.country = land; if (stage) new Function('p', 'iso', 'return (' + stage + ')(p)')(s.profile, n => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10)); a.setState(s); a.render();
      return document.querySelector('.stage-day')?.textContent || '?';
    }, PH[ph], diet, land, life && STAGE[life] ? STAGE[life].toString() : ''); await w(700);
    const full = MODE ? MODE === 'full' : diet === 'all', mid = MODE === 'mid', season = MODE === 'season', detail = MODE === 'detail';
    const seeds = full ? await p.evaluate(async top => {
      const D = await import('./js/data.js'), ids = v => Array.isArray(v) ? v.map(x => x && x.id).filter(Boolean) : v ? Object.keys(v) : [];
      const fam = { recipe: ids(D.RECIPES), tea: ids(D.TEA_PROFILES), supp: ids(D.SUPP_LIB), nutrients: ids(D.NUTRIENTS), remedy: ids(D.REMEDIES), relief: ids(D.RELIEF).map(encodeURIComponent), do: ids(D.TIPS), hormones: ['0', '1', '2', '3', '4', '5', '6'] };
      const more = ['calendar', 'explore', 'log', 'guide', 'hormones', 'move', 'stress', 'rhythm', 'manifest', 'ground', 'breathe', 'habits', 'roadmap', 'insights', 'trying', 'learn', 'relief', 'profile', 'partners', 'brain', 'quiet'];
      return [...top, ...more, ...Object.entries(fam).flatMap(([f, l]) => l.map(i => `${f}/${i}`))];
    }, FOOD_TOP).catch(() => FOOD_TOP)
      : detail ? await p.evaluate(async () => { const D = await import('./js/data.js'), ids = v => Array.isArray(v) ? v.map(x => x && x.id).filter(Boolean) : v ? Object.keys(v) : [];
          const fam = { supp: ids(D.SUPP_LIB), nutrients: ids(D.NUTRIENTS), tea: ids(D.TEA_PROFILES), remedy: ids(D.REMEDIES), relief: ids(D.RELIEF).map(encodeURIComponent), do: ids(D.TIPS) };
          return ['relief', 'learn', 'explore', ...Object.entries(fam).flatMap(([f, l]) => l.map(i => `${f}/${i}`))]; }).catch(() => [])
      : season ? SEASON : mid ? [...FOOD_TOP, ...MID, ...(life ? LIFE_PAGES : [])]
      : await p.evaluate(async top => { const D = await import('./js/data.js'); return [...top, ...D.RECIPES.map(r => 'recipe/' + r.id)]; }, FOOD_TOP).catch(() => FOOD_TOP);
    const queue = [...seeds], done = new Set(), queued = new Set(queue), cap = full ? 330 : detail ? 260 : mid ? (life ? 110 : 75) : 70, t0 = Date.now(), first = new Set(['today', 'learn', 'season', 'trying', 'after', 'loss', 'comeback']);
    while (queue.length && done.size < cap) {
      const h = queue.shift(); done.add(h);
      const navs = await p.evaluate(async (h, no, capTap) => {
        const sleep = ms => new Promise(r => setTimeout(r, ms)), re = new RegExp(no), navs = new Set();
        const open = async () => { if (location.hash !== '#/' + h) { location.hash = '#/' + h; await sleep(220); } };
        const grab = () => document.querySelectorAll('[data-action=nav][data-to]').forEach(e => navs.add(e.dataset.to));
        await open(); grab();
        const seen = new Set(), list = [];
        document.querySelectorAll('#view [data-action]').forEach(e => { const d = e.dataset; if (re.test(d.action)) return; const k = JSON.stringify(d); if (!seen.has(k)) { seen.add(k); list.push(k); } });
        for (const k of list.slice(0, capTap)) {
          await open();
          const e = [...document.querySelectorAll('#view [data-action]')].find(x => JSON.stringify(x.dataset) === k); if (!e) continue;
          try { e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); } catch {}
          await sleep(90); grab();
          document.querySelectorAll('.ws').forEach(x => x.remove());
        }
        return [...navs];
      }, h, NO.source, full ? (h.includes('/') ? 8 : 26) : mid || season ? (h.includes('/') && !h.startsWith('plan/') ? 8 : 40) : (h.startsWith('recipe/') ? 8 : 70)).catch(() => []);
      // mid: one step further from Today, the reading list and the season page (the monthly letter, this month's articles and foods)
      if (full || ((mid || season) && first.has(h))) for (const n of navs) if (!queued.has(n)) { queued.add(n); queue.push(n); }
    }
    const keys = await p.evaluate(() => [...window.__i18nKeys]).catch(() => []);
    keys.forEach(k => all.add(k)); dump();
    console.log(`${life ? life + ' ' : ''}${month ? 'm' + month + ' ' : ''}${land ? land + ' ' : ''}${ph}/${diet}: "${day}", ${done.size} pages, ${all.size} sentences so far, ${Math.round((Date.now() - t0) / 1000)}s`);
    await p.close().catch(() => {});
  }
  await b.close().catch(() => {});
  console.log('DONE', all.size);
})();
