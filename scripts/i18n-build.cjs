// Checks the translated chunks and writes the dictionaries the app loads.
// Run: node scripts/i18n-build.cjs   (reads scripts/i18n/out/<lang>-*.json, writes js/lang/<lang>.js)
// A translation is kept only if it carries exactly the same placeholders as the English ({0}, <t0>…</t0>, <x1/>).
// It also flags long dashes and, in Korean, 당신 (sounds stiff and foreign; she asked for natural, warm Korean).
const fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, 'i18n'), OUT = path.join(DIR, 'out');
// keys.json (the main crawl) plus every keys-*.json (extra passes, e.g. keys-phases.json: all four phases and every diet)
const keys = [...new Set(fs.readdirSync(DIR).filter(f => f === 'keys.json' || /^keys-.+\.json$/.test(f)).flatMap(f => JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'))))];
// German formal address: Sie/Ihr/Ihnen in the middle of a sentence (at the start of one they mean she, they or her)
const formal = v => { const t = v.replace(/<\/?[tx]\d+\/?>/g, ''); return /\bIhnen\b/.test(t) || /(?<!^|[.!?:…]\s*|\n|\(|\s·\s)\b(Sie|Ihr|Ihre|Ihren|Ihrem|Ihrer)\b/.test(t.trim()); };
const marks = s => (s.match(/<\/?[tx]\d+\/?>|\{\d+\}/g) || []).sort().join(' ');
for (const lang of ['es', 'ko', 'de', 'ro']) {
  const dict = {}, bad = [];
  // the existing dictionary first, then new chunks on top
  const old = path.join(__dirname, '..', 'js', 'lang', `${lang}.js`);
  if (fs.existsSync(old)) { try { Object.assign(dict, JSON.parse(fs.readFileSync(old, 'utf8').replace(/^[^{]*/, '').replace(/;\s*$/, ''))); } catch {} }
  for (const f of fs.existsSync(OUT) ? fs.readdirSync(OUT).filter(f => f.startsWith(lang + '-') && f.endsWith('.json')).sort() : []) {
    let part; try { part = JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf8')); } catch (e) { console.log(`${f}: not valid JSON (${e.message})`); continue; }
    for (const [k, v] of Object.entries(part)) {
      if (typeof v !== 'string' || !v.trim()) continue;
      const why = marks(k) !== marks(v) ? 'placeholders' : /[—–]/.test(v) && !/[—–]/.test(k) ? 'long dash' : lang === 'ko' && /당신/.test(v) ? '당신' : /gottes\s*nahrung/i.test(v) ? 'forbidden name' : lang === 'de' && formal(v) ? 'Sie-form' : '';
      if (why) { bad.push([f, why, k, v]); continue; }
      dict[k] = v;
    }
  }
  // like the app (i18n.js look): a key without capitals also finds its entry through the lower-cased dictionary (dish names)
  const lc = new Set(Object.keys(dict).map(k => k.toLowerCase()));
  const missing = keys.filter(k => !(k in dict) && !(!/[A-Z]/.test(k) && lc.has(k)));
  fs.writeFileSync(old, `// ${({ es: 'Spanish', ko: 'Korean', de: 'German', ro: 'Romanian' })[lang]} dictionary: English sentence → translation. Built by scripts/i18n-build.cjs, do not edit by hand.\nexport default ${JSON.stringify(dict, null, 0).replace(/","/g, '",\n"')};\n`);
  fs.writeFileSync(path.join(DIR, `${lang}-rejected.json`), JSON.stringify(bad, null, 1));
  fs.writeFileSync(path.join(DIR, `${lang}-missing.json`), JSON.stringify(missing, null, 1));
  console.log(`${lang}: ${Object.keys(dict).length} translated, ${bad.length} rejected, ${missing.length} of ${keys.length} still missing`);
}
