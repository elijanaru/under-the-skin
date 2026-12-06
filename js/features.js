// Features tab (6 Dec 2026): people vote for what comes next and write wishes straight to us, no email needed.
// Talks only to three database functions (vote_feature, feature_counts, send_wish; SQL in ACCOUNTS.md). The tables
// themselves can't be read or written from the app. Each phone has a random id, so one phone holds one vote it can change.
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

export const FEATURES = [
  { id: 'elements', e: '🌳', t: 'Your five elements', s: 'Wood, fire, earth, metal or water: which one you are and what it needs each phase' },
  { id: 'massage', e: '💆‍♀️', t: 'Self-massage & lymph flow', s: 'Guided massage for bloating and puffiness before your period' },
  { id: 'cuddle', e: '🫂', t: 'Touch & oxytocin', s: 'Cuddle and closeness ideas that calm your hormones' },
];
export const ready = () => !!(SUPABASE_URL && SUPABASE_ANON_KEY);
export function deviceId() {
  try {
    let id = localStorage.getItem('uts.dev');
    if (!/^[0-9a-f-]{36}$/.test(id || '')) { id = crypto.randomUUID(); localStorage.setItem('uts.dev', id); }
    return id;
  } catch { return crypto.randomUUID(); }
}
async function rpc(name, body) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${name}`, {
    method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(12000),
    headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const tx = await r.text().catch(() => '');
  if (!r.ok) throw new Error(/too many/.test(tx) ? 'too many' : 'failed');
  return tx ? JSON.parse(tx) : null;
}
export const vote = id => rpc('vote_feature', { p_device: deviceId(), p_feature: id });
// { elements: 12, massage: 4, cuddle: 9 } with only the known ids and whole numbers
export async function counts() {
  const rows = await rpc('feature_counts', {}), out = {};
  for (const f of FEATURES) out[f.id] = 0;
  for (const r of Array.isArray(rows) ? rows : []) if (r && r.feature in out) out[r.feature] = Math.max(0, Math.floor(+r.n) || 0);
  return out;
}
export const sendWish = msg => rpc('send_wish', { p_device: deviceId(), p_msg: String(msg).trim().slice(0, 1000) });
