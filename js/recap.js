// Cycle recap (11 Dec 2026, her ask: "a cycle recap, like Spotify"): when a cycle ends, her last cycle as a story of
// bold full-screen cards, big numbers and soft shapes, tap through or let it play, then share one card.
// Only from what she logged and Apple Health; every slide without data is left out. Pure data + markup here,
// wiring (route, taps, sharing) in app.js.
import { ovFromHealth } from './temp-ov.js';

const SL = { // slide colours: bold but in her palette
  intro: ['#23335a', '#fff', '#f4a9c6'], length: ['#e8679a', '#fff', '#ffd98a'], egg: ['#ffd98a', '#23335a', '#fff'], feel: ['#b9a7f0', '#23335a', '#fff3a8'],
  power: ['#8fd3b8', '#173a35', '#fff'], body: ['#f7b48f', '#3a2318', '#fff'], move: ['#9ec3ef', '#1c2c55', '#fff'], outro: ['#fbe0ec', '#23335a', '#e8679a'],
};

// every finished cycle she can replay, newest first: [{ i, start, end, L }]
export function recapList(stats, C) {
  const P = stats?.periods || [], out = [];
  for (let i = P.length - 2; i >= 0; i--) { const L = C.diffDays(P[i + 1].start, P[i].start); if (L >= 15 && L <= 90) out.push({ i, start: P[i].start, end: C.addDays(P[i + 1].start, -1), L }); }
  return out;
}

export function recapData(state, stats, C, i) {
  const P = stats?.periods || []; if (i == null) i = P.length - 2;
  if (i < 0 || !P[i + 1]) return null;
  const a = P[i].start, b = P[i + 1].start, L = C.diffDays(b, a), per = P[i].length, logs = state.logs || {}, hk = state.hk || {};
  if (L < 15 || L > 90) return null;
  const days = Array.from({ length: L }, (_, k) => C.iso(C.addDays(a, k)));
  // how long her cycles usually are (the ones before this one)
  const prev = []; for (let k = Math.max(1, i - 5); k <= i; k++) { const l = C.diffDays(P[k].start, P[k - 1].start); if (l >= 21 && l <= 60) prev.push(l); }
  const usual = prev.length ? Math.round(prev.reduce((s, v) => s + v, 0) / prev.length) : null;
  // egg release: Apple Watch / thermometer, an LH test, her egg-white days, or the usual estimate
  let ov = null, how = 'est', temps = null;
  const h = stats.noOv ? null : ovFromHealth(hk, days, per);
  if (h) { ov = h.cd; how = h.how; temps = h.t; }
  if (!ov && !stats.noOv) { const ew = days.map((d, k) => logs[d]?.fluid === 'Egg white' ? k + 1 : 0).filter(k => k > per + 1); if (ew.length) { ov = ew[ew.length - 1] + 1; how = 'fluid'; } }
  if (!ov && !stats.noOv) ov = C.ovulationDay(L, per);
  if (ov && (ov < per + 2 || ov > L - 5)) { ov = C.ovulationDay(L, per); how = 'est'; }
  // moods, body, energy, sleep, steps
  const cnt = key => { const m = {}; days.forEach(d => (logs[d]?.[key] || []).forEach(x => { if (typeof x === 'string') m[x] = (m[x] || 0) + 1; })); return Object.entries(m).sort((x, y) => y[1] - x[1]); };
  const moods = cnt('moods'), body = cnt('symptoms');
  let prevBody = null; if (i > 0) { const pd = Array.from({ length: C.diffDays(P[i].start, P[i - 1].start) }, (_, k) => C.iso(C.addDays(P[i - 1].start, k))); prevBody = pd.reduce((s, d) => s + ((logs[d]?.symptoms || []).length ? 1 : 0), 0); }
  const bodyDays = days.filter(d => (logs[d]?.symptoms || []).length).length;
  const en = days.map(d => { const v = +logs[d]?.energy; return v >= 1 && v <= 5 ? v : null; });
  let power = null; // her best stretch of 3 days by logged energy (at least 2 of them logged)
  for (let k = 0; k + 3 <= L; k++) { const w = en.slice(k, k + 3).filter(v => v != null); if (w.length < 2) continue; const m = w.reduce((s, v) => s + v, 0) / w.length; if (!power || m > power.m) power = { m, from: k + 1, to: k + 3 }; }
  if (power && power.m < 3.5) power = null;
  const logged = days.filter(d => { const l = logs[d]; return l && Object.keys(l).some(k => k !== 'flow' && k !== 'guess'); }).length;
  const steps = days.reduce((s, d) => s + (+hk[d]?.st || 0), 0), stepDays = days.filter(d => +hk[d]?.st > 0).length;
  const sl = days.map(d => +hk[d]?.sl || +logs[d]?.sleep || 0).filter(v => v > 2 && v < 14);
  const sleep = sl.length >= 5 ? Math.round(sl.reduce((s, v) => s + v, 0) / sl.length * 2) / 2 : null;
  // steps by phase: where she moved most
  let movePh = null; if (stepDays >= 7) { const by = {}; days.forEach((d, k) => { const ph = C.phaseFor(k + 1, L, per), v = +hk[d]?.st; if (v > 0) { by[ph] = by[ph] || [0, 0]; by[ph][0] += v; by[ph][1]++; } }); movePh = Object.entries(by).filter(x => x[1][1] >= 2).sort((x, y) => y[1][0] / y[1][1] - x[1][0] / x[1][1])[0]?.[0] || null; }
  return { i, n: i + 1, a, b, end: C.addDays(b, -1), L, per, usual, ov, how, temps, moods, body, bodyDays, prevBody, power, powerPh: power ? C.phaseFor(power.from + 1, L, per) : null,
    logged, steps, stepDays, sleep, movePh, noOv: !!stats.noOv };
}

const PH_NAME = { menstrual: 'period', follicular: 'follicular', ovulatory: 'ovulation', luteal: 'luteal' };
const PH_SEASON = { menstrual: 'inner winter', follicular: 'inner spring', ovulatory: 'inner summer', luteal: 'inner autumn' };

// the story slides: [key, html]. H = { emoRaw, esc, fmt, plural, EMO }
export function recapSlides(d, H) {
  const { emoRaw, esc, fmt, plural, EMO } = H, md = x => fmt(x, { day: 'numeric', month: 'short' }), S = [];
  const big = (n, s) => `<p class="wrp-big"><b class="dotnum">${n}</b>${s ? `<small>${s}</small>` : ''}</p>`;
  S.push(['intro', `<div class="wrp-sh wrp-sh-intro" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <p class="wrp-eb">cycle ${d.n}</p><h2 class="wrp-h">Your cycle,<br>wrapped</h2><p class="wrp-s">${md(d.a)} to ${md(d.end)}</p>`]);
  const diff = d.usual != null ? d.L - d.usual : null;
  S.push(['length', `<div class="wrp-ring" aria-hidden="true">${Array.from({ length: d.L }, (_, k) => `<i style="--k:${k};--n:${d.L}" class="${k < d.per ? 'p' : ''}${d.ov && k + 1 === d.ov ? ' o' : ''}"></i>`).join('')}</div>
    <p class="wrp-eb">your rhythm</p>${big(d.L, 'days')}
    <p class="wrp-s">${diff == null ? 'Your first full cycle in the app.' : diff === 0 ? 'Right on your usual rhythm.' : Math.abs(diff) <= 2 ? `${plural(Math.abs(diff), 'day')} ${diff > 0 ? 'longer' : 'shorter'} than usual. Perfectly normal.` : `${plural(Math.abs(diff), 'day')} ${diff > 0 ? 'longer' : 'shorter'} than your usual ${d.usual}.`}<br>Your period: ${plural(d.per, 'day')}.</p>`]);
  if (d.ov && !d.noOv) {
    const tl = d.temps ? d.temps.slice(1).map(v => v) : null, vals = tl ? tl.filter(v => v != null) : [];
    let chart = '';
    if (vals.length >= 8) { const lo = Math.min(...vals), hi = Math.max(...vals), r = Math.max(.3, hi - lo), W = 300, Hh = 110;
      chart = `<svg class="wrp-temp" viewBox="0 0 ${W} ${Hh}" aria-hidden="true">${tl.map((v, k) => v == null ? '' : `<circle cx="${(8 + k / Math.max(1, tl.length - 1) * (W - 16)).toFixed(1)}" cy="${(Hh - 10 - (v - lo) / r * (Hh - 24)).toFixed(1)}" r="${k + 1 > d.ov ? 5.5 : 4.5}" class="${k + 1 > d.ov ? 'w' : 'c'}"/>`).join('')}
        <line x1="${(8 + (d.ov - 1) / Math.max(1, tl.length - 1) * (W - 16)).toFixed(1)}" x2="${(8 + (d.ov - 1) / Math.max(1, tl.length - 1) * (W - 16)).toFixed(1)}" y1="4" y2="${Hh - 4}"/></svg>`; }
    const src = { temp: 'Confirmed by your temperature', lh: 'From your positive LH test', fluid: 'From your egg-white days', est: 'Estimated from your cycle length' }[d.how];
    S.push(['egg', `<div class="wrp-egg" aria-hidden="true"><i></i></div><p class="wrp-eb">your egg day</p>${big(d.ov, 'day')}
      <p class="wrp-s">${md(new Date(d.a.getFullYear(), d.a.getMonth(), d.a.getDate() + d.ov - 1))}. ${src}.</p>${chart}${d.how === 'temp' ? '<p class="wrp-fine">The warm days after it are progesterone at work.</p>' : ''}`]);
  }
  if (d.moods.length) { const [m, c] = d.moods[0], more = d.moods.slice(1, 3);
    S.push(['feel', `<div class="wrp-blob" aria-hidden="true">${emoRaw(EMO[m] || '✨')}</div><p class="wrp-eb">you felt most</p><h2 class="wrp-h">${esc(m)}</h2>
      <p class="wrp-s">on ${plural(c, 'day')}${more.length ? `, then ${more.map(([x]) => esc(x).toLowerCase()).join(' and ')}` : ''}.</p>`]); }
  if (d.power) S.push(['power', `<div class="wrp-stars" aria-hidden="true"><i></i><i></i><i></i></div><p class="wrp-eb">your power days</p><p class="wrp-big wrp-rng"><small>days</small><b class="dotnum">${d.power.from}</b><small>to</small><b class="dotnum">${d.power.to}</b></p>
    <p class="wrp-s">Your highest energy came in your ${PH_SEASON[d.powerPh] || 'cycle'}. Plan your big things there next time.</p>`]);
  if (d.body.length) { const top = d.body.slice(0, 3), less = d.prevBody != null && d.bodyDays < d.prevBody;
    S.push(['body', `<p class="wrp-eb">your body said</p><div class="wrp-bub">${top.map(([n, c], k) => `<span style="--k:${k}">${emoRaw(EMO[n] || '•')}<b>${esc(n)}</b><small>${plural(c, 'day')}</small></span>`).join('')}</div>
      <p class="wrp-s">${less ? `Fewer symptom days than last cycle (${d.bodyDays} vs ${d.prevBody}). Something is working.` : `${plural(d.bodyDays, 'day')} with symptoms. Your log shows what helps.`}</p>`]); }
  if (d.stepDays >= 5 || d.sleep) S.push(['move', `<div class="wrp-sh wrp-sh-move" aria-hidden="true"><i></i><i></i></div><p class="wrp-eb">you moved</p>
    ${d.stepDays >= 5 ? big(d.steps >= 10000 ? `${Math.round(d.steps / 1000)}k` : d.steps, 'steps') : ''}
    <p class="wrp-s">${d.movePh ? `Most of them in your ${PH_SEASON[d.movePh]}.` : ''}${d.sleep ? `${d.movePh ? '<br>' : ''}You slept about ${d.sleep} hours a night.` : ''}</p>`]);
  S.push(['outro', `<div class="wrp-sh wrp-sh-outro" aria-hidden="true"><i></i><i></i><i></i></div><p class="wrp-eb">that was cycle ${d.n}</p><h2 class="wrp-h">${plural(d.logged, 'day')}<br>you checked in</h2>
    <p class="wrp-s">Every log makes your next cycle clearer.</p><div class="wrp-acts"><button class="wrp-share" data-action="rcShare">Share my cycle</button><button class="wrp-done" data-action="rcClose">Done</button></div>`]);
  return S.map(([k, h]) => ({ k, h, c: SL[k] }));
}

// one 1080x1920 story card to share: only her rhythm, top feeling, power days and steps (never symptoms or her egg day)
export function recapCard(d, H) {
  const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1920; const x = cv.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, '#fbe0ec'); g.addColorStop(.55, '#f4c7da'); g.addColorStop(1, '#c9d6f2'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  const blob = (cx, cy, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); };
  blob(900, 260, 220, 'rgba(255,217,138,.75)'); blob(140, 1600, 260, 'rgba(185,167,240,.55)'); blob(960, 1500, 140, 'rgba(143,211,184,.6)');
  x.fillStyle = '#23335a'; x.textAlign = 'left';
  const f = (w, s) => `${w} ${s}px Outfit, system-ui, sans-serif`;
  x.font = f(500, 46); x.fillText(`CYCLE ${d.n}`, 96, 300);
  x.font = f(400, 120); x.fillText('My cycle,', 96, 450); x.fillText('wrapped', 96, 580);
  const rows = [[`${d.L}`, 'day cycle'], d.power ? [`${d.power.from}–${d.power.to}`, 'power days'] : null, d.moods[0] ? [d.moods[0][0].toLowerCase(), 'felt most'] : null, d.stepDays >= 5 ? [d.steps >= 10000 ? `${Math.round(d.steps / 1000)}k` : `${d.steps}`, 'steps'] : null].filter(Boolean);
  rows.forEach(([v, l], k) => { const y = 820 + k * 230; x.fillStyle = 'rgba(255,255,255,.78)'; x.beginPath(); x.roundRect(80, y - 130, 920, 190, 95); x.fill();
    x.fillStyle = '#e8679a'; x.font = f(500, 96); x.fillText(v, 140, y + 2); const w = x.measureText(v).width; x.fillStyle = '#23335a'; x.font = f(400, 52); x.fillText(l, 140 + w + 30, y - 4); });
  x.font = f(400, 40); x.fillStyle = 'rgba(35,51,90,.7)'; x.fillText('underskin', 96, 1820);
  return cv;
}
