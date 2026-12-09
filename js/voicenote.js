// Voice notes and little drawings for date tickets (5 Dec 2026).
// Everything travels through the 4 KB relay, sealed like every other message, so it has to be tiny:
//  - voice: the mic is recorded as raw sound, brought down to 8 kHz mono and packed as 4-bit IMA ADPCM
//    (4 KB a second, plays the same on every phone because we unpack it ourselves into a WAV)
//  - drawing: only the pen strokes (colour + points on a 0-255 grid), never an image file, so nothing
//    hidden can ride along and the other phone simply redraws the lines
export const VOICE_MAX = 7;          // seconds
const RATE = 8000;

// ---------- IMA ADPCM ----------
const STEP = [7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767];
const IDX = [-1, -1, -1, -1, 2, 4, 6, 8, -1, -1, -1, -1, 2, 4, 6, 8];
function adpcmEncode(pcm) { // Int16Array -> Uint8Array (two samples a byte)
  const out = new Uint8Array(Math.ceil(pcm.length / 2)); let pred = 0, idx = 0;
  for (let i = 0; i < pcm.length; i++) {
    let diff = pcm[i] - pred, code = 0, step = STEP[idx], dq = step >> 3;
    if (diff < 0) { code = 8; diff = -diff; }
    if (diff >= step) { code |= 4; diff -= step; dq += step; } step >>= 1;
    if (diff >= step) { code |= 2; diff -= step; dq += step; } step >>= 1;
    if (diff >= step) { code |= 1; dq += step; }
    pred += code & 8 ? -dq : dq; pred = Math.max(-32768, Math.min(32767, pred));
    idx = Math.max(0, Math.min(88, idx + IDX[code]));
    if (i & 1) out[i >> 1] |= code << 4; else out[i >> 1] = code;
  }
  return out;
}
function adpcmDecode(bytes) { // Uint8Array -> Int16Array
  const pcm = new Int16Array(bytes.length * 2); let pred = 0, idx = 0;
  for (let i = 0; i < pcm.length; i++) {
    const code = i & 1 ? bytes[i >> 1] >> 4 : bytes[i >> 1] & 15, step = STEP[idx];
    let dq = step >> 3; if (code & 4) dq += step; if (code & 2) dq += step >> 1; if (code & 1) dq += step >> 2;
    pred += code & 8 ? -dq : dq; pred = Math.max(-32768, Math.min(32767, pred));
    idx = Math.max(0, Math.min(88, idx + IDX[code])); pcm[i] = pred;
  }
  return pcm;
}
function wavBlob(pcm) {
  const b = new ArrayBuffer(44 + pcm.length * 2), v = new DataView(b), w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + pcm.length * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, RATE, true); v.setUint32(28, RATE * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, pcm.length * 2, true);
  new Int16Array(b, 44).set(pcm); return new Blob([b], { type: 'audio/wav' });
}
export const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000)); return btoa(s); };
export const unb64 = s => { const t = atob(s), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u; };

// ---------- recording ----------
// start() asks for the mic; onLevel(0..1) drives the little ring; resolves stop() with { bytes, sec }
// ctx: a sound engine made inside her tap (the iPhone keeps one made later silent); one is made here if not given
export async function record({ onLevel, onTick, maxSec = VOICE_MAX, ctx: ctx0 = null } = {}) {
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } }); }
  catch (e) { try { ctx0?.close(); } catch {} throw e; }
  try { return start(stream); } catch (e) { stream.getTracks().forEach(t => t.stop()); try { ctx0?.close(); } catch {} throw e; } // the mic never stays open after an error
  function start(stream) {
  const AC = window.AudioContext || window.webkitAudioContext, ctx = ctx0 && ctx0.state !== 'closed' ? ctx0 : new AC();
  const src = ctx.createMediaStreamSource(stream), node = ctx.createScriptProcessor(4096, 1, 1), chunks = [];
  let done = false, resolveStop, t0 = performance.now();
  const finished = new Promise(r => (resolveStop = r));
  node.onaudioprocess = e => {
    if (done) return; const d = e.inputBuffer.getChannelData(0); chunks.push(new Float32Array(d));
    let pk = 0; for (let i = 0; i < d.length; i += 16) pk = Math.max(pk, Math.abs(d[i])); onLevel && onLevel(Math.min(1, pk * 1.6));
    const sec = (performance.now() - t0) / 1000; onTick && onTick(sec); if (sec >= maxSec) stop();
  };
  src.connect(node); node.connect(ctx.destination); try { ctx.resume?.()?.catch?.(() => {}); } catch {}
  // the clock on screen runs even before the first sound arrives, and a sleepy engine is nudged awake
  const tick = setInterval(() => { if (done) return clearInterval(tick); if (!chunks.length) { try { ctx.resume?.()?.catch?.(() => {}); } catch {} onTick && onTick((performance.now() - t0) / 1000); } }, 250);
  // a hard stop too, and when the app goes to the background: the mic never stays on
  const cap = setTimeout(stop, maxSec * 1000 + 400), hide = () => { if (document.hidden) stop(); };
  document.addEventListener('visibilitychange', hide);
  function stop() {
    if (done) return finished; done = true; clearTimeout(cap); clearInterval(tick); document.removeEventListener('visibilitychange', hide);
    try { node.disconnect(); src.disconnect(); } catch {} stream.getTracks().forEach(t => t.stop());
    const sr = ctx.sampleRate; ctx.close().catch(() => {});
    const n = chunks.reduce((a, c) => a + c.length, 0), all = new Float32Array(n); let o = 0; chunks.forEach(c => { all.set(c, o); o += c.length; });
    // down to 8 kHz (averaging each window keeps it soft, no hiss), with a gentle level so quiet voices carry
    const k = sr / RATE, m = Math.min(Math.floor(n / k), RATE * maxSec), pcm = new Int16Array(m); let peak = 0;
    for (let i = 0; i < m; i++) { const a = Math.floor(i * k), b = Math.max(a + 1, Math.floor((i + 1) * k)); let s = 0; for (let j = a; j < b && j < n; j++) s += all[j]; const v = s / (b - a); all[i] = v; peak = Math.max(peak, Math.abs(v)); }
    const g = peak > 0 ? Math.min(4, .9 / peak) : 1; for (let i = 0; i < m; i++) pcm[i] = Math.max(-32768, Math.min(32767, all[i] * g * 32767));
    resolveStop({ bytes: adpcmEncode(pcm), sec: m / RATE }); return finished;
  }
  return { stop, finished };
  }
}
// a voice note (base64 ADPCM) -> a playable URL; only plain base64 of a sane size is accepted
export function voiceUrl(v) {
  if (typeof v !== 'string' || v.length > 40000 || !/^[A-Za-z0-9+/]+=*$/.test(v)) return null;
  try { return URL.createObjectURL(wavBlob(adpcmDecode(unb64(v)))); } catch { return null; }
}
export const voiceSec = v => typeof v === 'string' ? Math.round(v.length * 3 / 4 * 2 / RATE) : 0;

// ---------- drawing ----------
export const INKS = ['#23335a', '#e2537f', '#6f9ddb', '#e8a23c', '#5f9e6e'];
// strokes: [{ c: ink index, p: [x, y, x, y, ...] on 0-255 }]  <->  "c:base64,c:base64"
export function packStrokes(strokes) { return strokes.filter(s => s.p.length >= 2).map(s => `${s.c}:${b64(Uint8Array.from(s.p))}`).join(','); }
export function unpackStrokes(t) {
  if (typeof t !== 'string' || t.length > 6000 || !/^([0-4]:[A-Za-z0-9+/]+=*)(,[0-4]:[A-Za-z0-9+/]+=*)*$/.test(t)) return null;
  try { return t.split(',').slice(0, 120).map(x => { const [c, d] = x.split(':'); return { c: +c, p: [...unb64(d)].slice(0, 2000) }; }); } catch { return null; }
}
export const strokeBytes = strokes => strokes.reduce((a, s) => a + s.p.length, 0);
function line(g, s, W, H, upto = Infinity) {
  const p = s.p; if (p.length < 2) return; g.strokeStyle = INKS[s.c] || INKS[0]; g.beginPath(); g.moveTo(p[0] / 255 * W, p[1] / 255 * H);
  if (p.length === 2) g.lineTo(p[0] / 255 * W + .1, p[1] / 255 * H);
  for (let i = 2; i < p.length && i / 2 < upto; i += 2) g.lineTo(p[i] / 255 * W, p[i + 1] / 255 * H); g.stroke();
}
function prep(cv) { const r = cv.getBoundingClientRect(), d = Math.min(3, devicePixelRatio || 1); cv.width = Math.max(1, r.width * d); cv.height = Math.max(1, r.height * d); const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.lineCap = g.lineJoin = 'round'; g.lineWidth = Math.max(2.5, r.width / 90); return [g, r.width, r.height]; }
// draws them, stroke by stroke like a hand, unless reduced motion
export function paint(cv, strokes, animate = true) {
  const [g, W, H] = prep(cv); if (!strokes) return;
  if (!animate || matchMedia('(prefers-reduced-motion: reduce)').matches) { strokes.forEach(s => line(g, s, W, H)); return; }
  let si = 0, pi = 0; const step = () => { if (si >= strokes.length) return; g.clearRect(0, 0, W, H); strokes.slice(0, si).forEach(s => line(g, s, W, H)); line(g, strokes[si], W, H, pi += 3);
    if (pi * 2 >= strokes[si].p.length) { si++; pi = 0; } requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
// a little notepad on a canvas: pick an ink, draw with a finger
// Only the new bit of line is drawn as the finger moves (no redraw of the whole picture on every move), every point the
// screen saw is used (coalesced events), and the page underneath can never scroll or move while she draws.
export function pad(cv, { max = 2400, onChange } = {}) {
  let [g, W, H] = prep(cv), r = cv.getBoundingClientRect(); const strokes = []; let cur = null, ink = 0, id = null;
  const pt = e => [Math.max(0, Math.min(255, Math.round((e.clientX - r.left) / r.width * 255))), Math.max(0, Math.min(255, Math.round((e.clientY - r.top) / r.height * 255)))];
  const redraw = () => { g.clearRect(0, 0, W, H); strokes.forEach(s => line(g, s, W, H)); };
  const seg = (x0, y0, x1, y1) => { g.strokeStyle = INKS[cur.c] || INKS[0]; g.beginPath(); g.moveTo(x0 / 255 * W, y0 / 255 * H); g.lineTo(x1 / 255 * W, y1 / 255 * H); g.stroke(); };
  cv.style.touchAction = 'none';
  const hold = e => { if (e.cancelable) e.preventDefault(); }; // iOS: the sheet, the page and the rubber band stay still
  const paper = cv.parentElement || cv; // 9 Dec 2026 (her bug): a line that starts on the paper's edge must not move the page either
  paper.addEventListener('touchstart', hold, { passive: false }); paper.addEventListener('touchmove', hold, { passive: false });
  // and while a line is drawn, whatever scrolls around the pad is frozen, so nothing drags down with her finger
  let frozen = null; const freeze = on => { if (on) { const sc = cv.closest('.ws-in, .ws-sh'); if (sc) { frozen = [sc, sc.style.overflow]; sc.style.overflow = 'hidden'; } } else if (frozen) { frozen[0].style.overflow = frozen[1]; frozen = null; } };
  cv.addEventListener('pointerdown', e => { if (cur) return; freeze(true); if (strokeBytes(strokes) >= max) { onChange && onChange(strokes, true); return; }
    r = cv.getBoundingClientRect(); id = e.pointerId; try { cv.setPointerCapture(id); } catch {} cur = { c: ink, p: pt(e) }; strokes.push(cur); seg(cur.p[0], cur.p[1], cur.p[0] + .4, cur.p[1]); });
  cv.addEventListener('pointermove', e => { if (!cur || e.pointerId !== id) return;
    for (const ev of (e.getCoalescedEvents?.() || []).concat(e.getCoalescedEvents?.()?.length ? [] : [e])) {
      const [x, y] = pt(ev), p = cur.p, lx = p[p.length - 2], ly = p[p.length - 1]; if (Math.hypot(x - lx, y - ly) < 2) continue;
      if (strokeBytes(strokes) >= max) { cur = null; onChange && onChange(strokes, true); return; } p.push(x, y); seg(lx, ly, x, y); } });
  const end = e => { freeze(false); if (!cur || (e && e.pointerId !== id)) return; cur = null; id = null; redraw(); onChange && onChange(strokes); };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end); cv.addEventListener('lostpointercapture', end);
  return { strokes, ink: i => { ink = i; }, undo: () => { strokes.pop(); redraw(); onChange && onChange(strokes); }, clear: () => { strokes.length = 0; redraw(); onChange && onChange(strokes); }, resize: () => { [g, W, H] = prep(cv); redraw(); } };
}

// ---------- sending in pieces ----------
export const PART = 2600; // sealed, a piece stays under the relay's 3900-byte cap
export const split = s => { const out = []; for (let i = 0; i < s.length; i += PART) out.push(s.slice(i, i + PART)); return out; };
