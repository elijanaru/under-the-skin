// End-to-end encryption for everything that travels through the relay (29 Nov 2026).
// The relay (ntfy.sh) only ever sees scrambled text and random-looking channel names.
//
// - Every invite link carries its own random key `e`. Channel names and the key for her shared rhythm come from it,
//   so one link is one relationship: switching a link off cuts off exactly the people who hold it.
// - Every app has an identity key pair (ECDH P-256). Messages to a person are sealed to their public key, so someone
//   else holding the same link can't read them, and a message sealed with a known person's key can't be faked.
// Built on WebCrypto only: AES-256-GCM, ECDH P-256, SHA-256.
const te = new TextEncoder(), td = new TextDecoder();
const subtle = () => globalThis.crypto.subtle;
export const b64u = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
export const ub64 = s => { const b = atob(String(s).replace(/-/g, '+').replace(/_/g, '/')); const a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
const cat = (...parts) => { const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out; };
const sha = async (...parts) => new Uint8Array(await subtle().digest('SHA-256', cat(...parts)));
const hex = b => [...b].map(x => x.toString(16).padStart(2, '0')).join('');
const rand = n => globalThis.crypto.getRandomValues(new Uint8Array(n));
// exactly one spelling per value: atob forgives spaces and loose endings, which would let the same message pass as new
const canon = x => typeof x === 'string' && /^[A-Za-z0-9_-]+$/.test(x) && b64u(ub64(x)) === x;

export const KEY_RE = /^[A-Za-z0-9_-]{22}$/;   // a link key: 16 random bytes
export const PUB_RE = /^[A-Za-z0-9_-]{44}$/;   // an identity public key: 33 bytes, compressed point
export const newKey = () => b64u(rand(16));

// ---- P-256 point compression, so a public key fits in 44 characters of a link ----
const P = 2n ** 256n - 2n ** 224n + 2n ** 192n + 2n ** 96n - 1n, B = 0x5ac635d8aa3a93e7b3ebbd55769886bc651d06b0cc53b0f63bce3c3e27d2604bn;
const big = b => BigInt('0x' + hex(b));
const b32 = n => { const h = n.toString(16).padStart(64, '0'); const a = new Uint8Array(32); for (let i = 0; i < 32; i++) a[i] = parseInt(h.slice(i * 2, i * 2 + 2), 16); return a; };
const powmod = (b, e, m) => { let r = 1n; b %= m; while (e > 0n) { if (e & 1n) r = r * b % m; b = b * b % m; e >>= 1n; } return r; };
const compress = (x, y) => b64u(cat(new Uint8Array([2 + (ub64(y)[31] & 1)]), ub64(x)));
function expand(pb) {
  if (!PUB_RE.test(pb)) throw new Error('bad key');
  const raw = ub64(pb); if (raw.length !== 33 || (raw[0] !== 2 && raw[0] !== 3)) throw new Error('bad key');
  const x = big(raw.subarray(1)); if (x >= P) throw new Error('bad key');
  const rhs = (x * x % P * x + P - 3n * x % P + B) % P;
  let y = powmod(rhs, (P + 1n) / 4n, P); if (y * y % P !== rhs) throw new Error('bad key');
  if (Number(y & 1n) !== (raw[0] & 1)) y = P - y;
  return { x: b64u(raw.subarray(1)), y: b64u(b32(y)) };
}
const EC = { name: 'ECDH', namedCurve: 'P-256' };
const pubKey = pb => subtle().importKey('jwk', { kty: 'EC', crv: 'P-256', ...expand(pb), ext: true }, EC, false, []);
const privKey = k => subtle().importKey('jwk', { kty: 'EC', crv: 'P-256', d: k.d, x: k.x, y: k.y, ext: true }, EC, false, ['deriveBits']);

// a new identity: { d, x, y } is the private key (stays on her phone and in her own account), pb is public
export async function newIdentity() {
  const kp = await subtle().generateKey(EC, true, ['deriveBits']), j = await subtle().exportKey('jwk', kp.privateKey);
  return { d: j.d, x: j.x, y: j.y, pb: compress(j.x, j.y) };
}
export const okIdentity = k => !!k && typeof k === 'object' && [k.d, k.x, k.y].every(v => typeof v === 'string' && /^[A-Za-z0-9_-]{43}$/.test(v)) && PUB_RE.test(k.pb || '');

// ---- what one link key unlocks: two channel names and the key for her shared rhythm ----
const TOP = new Map();
export async function topics(e) {
  if (!KEY_RE.test(e || '')) throw new Error('bad link key');
  if (!TOP.has(e)) { const k = ub64(e); TOP.set(e, { live: 'uts2' + hex(await sha(te.encode('uts2 live topic'), k)).slice(0, 30), inb: 'uts2' + hex(await sha(te.encode('uts2 inbox topic'), k)).slice(0, 30) }); }
  return TOP.get(e);
}
const aes = (raw, use) => subtle().importKey('raw', raw, 'AES-GCM', false, use);
async function enc(keyBytes, obj) {
  const iv = rand(12), ct = new Uint8Array(await subtle().encrypt({ name: 'AES-GCM', iv }, await aes(keyBytes, ['encrypt']), te.encode(JSON.stringify(obj))));
  return `${b64u(iv)}.${b64u(ct)}`;
}
async function dec(keyBytes, iv, ct) {
  if (!canon(iv) || !canon(ct)) throw new Error('bad text');
  const a = ub64(iv); if (a.length !== 12) throw new Error('bad iv');
  return JSON.parse(td.decode(await subtle().decrypt({ name: 'AES-GCM', iv: a }, await aes(keyBytes, ['decrypt']), ub64(ct))));
}
const liveKey = e => sha(te.encode('uts2 live key'), ub64(e));

// her shared rhythm: readable by whoever holds this link, and by nobody else. It is signed with her identity key,
// so someone who holds the link can read it but can't publish a fake one in her name.
const DSA = { name: 'ECDSA', namedCurve: 'P-256' }, SIG = { name: 'ECDSA', hash: 'SHA-256' };
const sigText = (e, body) => te.encode(`uts2 live sig.${e}.${body}`);
export async function sealLive(e, obj, me) {
  if (!okIdentity(me)) throw new Error('no identity');
  const body = await enc(await liveKey(e), obj), key = await subtle().importKey('jwk', { kty: 'EC', crv: 'P-256', d: me.d, x: me.x, y: me.y, ext: true }, DSA, false, ['sign']);
  return `L2.${body}.${b64u(new Uint8Array(await subtle().sign(SIG, key, sigText(e, body))))}`;
}
export async function openLive(e, text, pb) {
  try {
    const [v, iv, ct, sig, more] = String(text).split('.'); if (v !== 'L2' || !sig || more !== undefined || !canon(sig)) return null;
    const key = await subtle().importKey('jwk', { kty: 'EC', crv: 'P-256', ...expand(pb), ext: true }, DSA, false, ['verify']);
    if (!await subtle().verify(SIG, key, ub64(sig), sigText(e, `${iv}.${ct}`))) return null;
    const o = await dec(await liveKey(e), iv, ct); return o && typeof o === 'object' ? o : null;
  } catch { return null; }
}

// a message to one person: only the owner of `toPb` can open it, and it proves the sender holds the link.
// With `me` (an identity) it also proves who sent it; without, a throwaway key is used (someone who only views a link).
async function sealKey(shared, e, fromPb, toPb) { return sha(te.encode('uts2 seal'), shared, ub64(e), ub64(fromPb), ub64(toPb)); }
export async function seal(e, toPb, obj, me) {
  const id = okIdentity(me) ? me : await newIdentity();
  const shared = new Uint8Array(await subtle().deriveBits({ name: 'ECDH', public: await pubKey(toPb) }, await privKey(id), 256));
  return `S2.${id.pb}.` + await enc(await sealKey(shared, e, id.pb, toPb), obj);
}
// returns { from: sender's public key, data } or null (wrong link, wrong person, tampered, or not ours at all)
export async function open(e, me, text) {
  try {
    const [v, from, iv, ct, more] = String(text).split('.'); if (v !== 'S2' || !ct || more !== undefined || !PUB_RE.test(from) || !okIdentity(me)) return null;
    const shared = new Uint8Array(await subtle().deriveBits({ name: 'ECDH', public: await pubKey(from) }, await privKey(me), 256));
    const data = await dec(await sealKey(shared, e, from, me.pb), iv, ct);
    return data && typeof data === 'object' ? { from, data } : null;
  } catch { return null; }
}
// a short fingerprint of a message, to notice the same message arriving twice (a replay)
export async function mark(text) { return hex(await sha(te.encode(String(text)))).slice(0, 20); }
