// Anonymous error reports (5 Dec 2026, instead of an outside crash service).
// When something breaks inside the app, a tiny note goes to our own Supabase table `app_errors` (EU, Frankfurt):
// only the error text, where in the code it happened, the app version and the phone system. Never what she logged,
// never the page she was on, never her account, email or name. Numbers that could be dates or ids are blanked out.
// The table can only be written to, nobody can read it through the app. She can switch it off (Profile → Your data).
// Imported first by app.js, so it also catches errors while the rest of the app starts.
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

const OFF_KEY = 'uts.noerr', MAX = 5; // at most 5 reports per app start, each different
const seen = new Set(); let sent = 0, queue = [], timer = null;

export const errOn = () => { try { return localStorage.getItem(OFF_KEY) !== '1'; } catch { return false; } };
export const errSet = on => { try { on ? localStorage.removeItem(OFF_KEY) : localStorage.setItem(OFF_KEY, '1'); } catch {} };

// real phones and the real website only: never from a computer test page
const live = () => {
  const C = window.Capacitor; if (C?.isNativePlatform?.()) return true;
  return location.protocol === 'https:' && !/^(localhost|127\.|\[::1\]|.*\.local$)/.test(location.hostname);
};

// keeps the error, drops anything that could say something about her
function clean(s, n) {
  return String(s || '')
    .replace(/(https?|capacitor|file|blob|data):\/*[^\s)'"]*/gi, '')   // addresses
    .replace(/#\/[^\s)'"]*/g, '')                                    // app pages (#/log/2026-…)
    .replace(/\S+@\S+/g, '@')                                        // emails
    .replace(/\d{4}-\d{2}-\d{2}(T[\d:.]+Z?)?/g, '#date')             // dates
    .replace(/\d{3,}/g, '#')                                         // longer numbers (ids, amounts)
    .replace(/"[^"]*"|`[^`]*`|[“‘«][^”’»]*[”’»]/g, '"…"').replace(/'[^']*'/g, '"…"') // any quoted text (could be her words or name)
    .replace(/["'`“”‘’«»].*$/, '…')                                  // and everything after a quote left open
    .replace(/\s+/g, ' ').trim().slice(0, n);
}
const where = (file, line, col) => { const f = String(file || '').split(/[/?#]/).filter(Boolean).find(x => /\.m?js$/.test(x)) || ''; return f ? `${f}:${line | 0}:${col | 0}`.slice(0, 120) : ''; };
const osName = () => { const u = navigator.userAgent, m = u.match(/OS (\d+)_/) || u.match(/Android (\d+)/); return ((/iPhone|iPad|iPod/.test(u) ? 'iOS ' : /Android/.test(u) ? 'Android ' : 'web ') + (m ? m[1] : '')).trim(); };
async function version() {
  try { const i = await window.Capacitor?.Plugins?.App?.getInfo?.(); if (i?.version) return clean(`${i.version} (${i.build || ''})`, 16); } catch {}
  return 'web';
}

function report(msg, src) {
  if (!errOn() || !live() || sent >= MAX) return;
  const m = clean(msg, 300); if (!m || /^Script error\.?$/i.test(m) || /ResizeObserver loop/i.test(m)) return; // the browser's own harmless noise
  const k = m + '|' + src; if (seen.has(k)) return; seen.add(k); sent++;
  queue.push({ msg: m, src: clean(src, 120) });
  clearTimeout(timer); timer = setTimeout(flush, 3000); // a few seconds later, all together, never in her way
}
async function flush() {
  const rows = queue.splice(0); if (!rows.length || !SUPABASE_URL || !SUPABASE_ANON_KEY) return;
  const v = await version(), os = osName();
  try {
    await fetch(`${SUPABASE_URL}/rest/v1/app_errors`, {
      method: 'POST', keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(8000),
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify(rows.map(r => ({ v, os, msg: r.msg, src: r.src }))),
    });
  } catch {} // no connection: the report is simply dropped
}

addEventListener('error', e => { if (e.error || e.message) report(`${e.error?.name ? e.error.name + ': ' : ''}${e.error?.message || e.message}`, where(e.filename, e.lineno, e.colno)); });
addEventListener('unhandledrejection', e => {
  const r = e.reason; if (r?.name === 'AbortError' || r?.cancelled) return; // a wait she cancelled or that timed out on purpose
  const st = String(r?.stack || '').match(/([\w.-]+\.m?js):(\d+):(\d+)/);
  report(`Unhandled: ${r?.name ? r.name + ': ' : ''}${r?.message ?? r}`, st ? `${st[1]}:${st[2]}:${st[3]}` : '');
});
