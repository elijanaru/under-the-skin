// Copies the web app into www/ for the iPhone and Android apps (Capacitor). Run: npm run build
// The app copy is minified (25 Nov 2026) so the phone has less to read at launch; the source files stay as they are.
import { cpSync, rmSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
const FILES = ['index.html', 'styles.css', 'manifest.json', 'sw.js', 'icon.svg', 'js', 'images', 'icons', 'models', 'vendor', 'sounds', 'fonts', 'uts_chime.wav'];
rmSync('www', { recursive: true, force: true });
mkdirSync('www');
for (const f of FILES) cpSync(f, `www/${f}`, { recursive: true, filter: src => !src.includes('stk-src') && !src.includes('/bg/exp') }); // her raw drawings and background experiments stay out of the app

// Security policy check (30 Nov 2026): the page allows no inline script. The only inline block is the import map, allowed by its exact fingerprint.
{ const { createHash } = await import('node:crypto'), html = readFileSync('index.html', 'utf8');
  const inline = [...html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)];
  const bad = inline.filter(m => !/type="importmap"/.test(m[1])), map = inline.find(m => /type="importmap"/.test(m[1]));
  const want = map && `'sha256-${createHash('sha256').update(map[2]).digest('base64')}'`;
  if (bad.length || /script-src[^;]*'unsafe-inline'/.test(html) || (map && !html.includes(want)) || / on[a-z]+="/.test(html)) {
    console.error(`index.html breaks the security policy: ${bad.length} inline script(s)${map && !html.includes(want) ? `, import map fingerprint should be ${want}` : ''}`); process.exit(1); } }

// App Store submission (11 Dec 2026): STORE=1 npm run testflight turns the test-only extras off in the app copy
// (the onboarding test button, the GEMMA creator code, test-build shortcuts). Plain TestFlight builds keep them.
if (process.env.STORE === '1') {
  let js = readFileSync('www/js/app.js', 'utf8');
  for (const [a, b] of [['const STORE_RELEASE = false;', 'const STORE_RELEASE = true;'], ["const CREATOR_CODES = ['GEMMA'];", 'const CREATOR_CODES = [];']]) {
    if (!js.includes(a)) { console.error(`STORE build: "${a}" not found in js/app.js`); process.exit(1); } js = js.replace(a, b); }
  writeFileSync('www/js/app.js', js); console.log('App Store build: test-only extras off');
}

let esbuild = null;
try { esbuild = await import('esbuild'); } catch { console.log('esbuild not found: www/ left unminified'); }
if (esbuild) {
  const opt = { minify: true, target: 'esnext', charset: 'utf8', legalComments: 'none' };
  let before = 0, after = 0;
  const squeeze = async (path, loader) => { const src = readFileSync(path, 'utf8'); const out = (await esbuild.transform(src, { ...opt, loader })).code;
    before += src.length; after += out.length; writeFileSync(path, out); };
  for (const f of readdirSync('www/js')) if (f.endsWith('.js')) await squeeze(`www/js/${f}`, 'js');
  await squeeze('www/styles.css', 'css');
  // the language dictionaries are plain data: JSON.parse reads a big table much faster than a JS object literal
  for (const f of readdirSync('www/js/lang')) if (f.endsWith('.js')) {
    const src = readFileSync(`www/js/lang/${f}`, 'utf8'), obj = (await import(new URL(`../js/lang/${f}`, import.meta.url))).default;
    const out = `export default JSON.parse(${JSON.stringify(JSON.stringify(obj))});`; before += src.length; after += out.length; writeFileSync(`www/js/lang/${f}`, out);
  }
  console.log(`minified: ${(before / 1e6).toFixed(1)} MB → ${(after / 1e6).toFixed(1)} MB`);
}
console.log('www/ ready');
