// Cycle recap (11 Dec 2026, her ask: "a cycle recap, like Spotify"), every 3 months: her last ~3 months of cycles as a story of
// bold full-screen cards, big numbers and soft shapes, tap through or let it play, then share one card.
// Only from what she logged and Apple Health; every slide without data is left out. Pure data + markup here,
// wiring (route, taps, sharing) in app.js.
import { ovFromHealth } from './temp-ov.js';

const SL = { // slide colours: bold but in her palette
  intro: ['#23335a', '#fff', '#f4a9c6'], length: ['#e8679a', '#fff', '#ffd98a'], egg: ['#ffd98a', '#23335a', '#fff'], feel: ['#b9a7f0', '#23335a', '#fff3a8'],
  power: ['#8fd3b8', '#173a35', '#fff'], body: ['#f7b48f', '#3a2318', '#fff'], move: ['#9ec3ef', '#1c2c55', '#fff'], outro: ['#fbe0ec', '#23335a', '#e8679a'],
};

// Every 3 months (her ask, 11 Dec 2026: "it should show every 3 months"): finished cycles are grouped, oldest first, into
// blocks of about three months (at least 84 days; a gap over 90 days starts a new block). Newest block first: [{ to, from, start, end, n }]
export function recapList(stats, C) {
  const P = stats?.periods || [], out = []; let from = null, span = 0;
  for (let i = 0; i <= P.length - 2; i++) {
    const L = C.diffDays(P[i + 1].start, P[i].start);
    if (L < 15 || L > 90) { from = null; span = 0; continue; }
    if (from == null) from = i; span += L;
    if (span >= 84) { out.push({ from, to: i, start: P[from].start, end: C.addDays(P[i + 1].start, -1), n: i - from + 1, days: span }); from = null; span = 0; }
  }
  return out.reverse();
}

// one cycle: length, period, egg day and how it was found
function cycleOf(state, stats, C, i) {
  const P = stats.periods, a = P[i].start, L = C.diffDays(P[i + 1].start, a), per = P[i].length, logs = state.logs || {}, hk = state.hk || {};
  const days = Array.from({ length: L }, (_, k) => C.iso(C.addDays(a, k)));
  let ov = null, how = 'est', temps = null;
  const h = stats.noOv ? null : ovFromHealth(hk, days, per);
  if (h) { ov = h.cd; how = h.how; temps = h.t; }
  if (!ov && !stats.noOv) { const ew = days.map((d, k) => logs[d]?.fluid === 'Egg white' ? k + 1 : 0).filter(k => k > per + 1); if (ew.length) { ov = ew[ew.length - 1] + 1; how = 'fluid'; } }
  if (!ov && !stats.noOv) ov = C.ovulationDay(L, per);
  if (ov && (ov < per + 2 || ov > L - 5)) { ov = C.ovulationDay(L, per); how = 'est'; temps = null; }
  return { i, a, L, per, days, ov, how, temps };
}

// her last ~3 months as one story. to = index of the block's last cycle (default: the newest block)
export function recapData(state, stats, C, to) {
  const B = recapList(stats, C), blk = to == null ? B[0] : B.find(x => x.to === to);
  if (!blk) return null;
  const P = stats.periods, logs = state.logs || {}, hk = state.hk || {};
  const cs = []; for (let i = blk.from; i <= blk.to; i++) cs.push(cycleOf(state, stats, C, i));
  const days = cs.flatMap(c => c.days), Ls = cs.map(c => c.L), avg = v => Math.round(v.reduce((s, x) => s + x, 0) / v.length);
  const L = avg(Ls), per = avg(cs.map(c => c.per));
  // how long her cycles usually are (the six before this block)
  const prev = []; for (let k = Math.max(1, blk.from - 6); k <= blk.from - 1; k++) { const l = C.diffDays(P[k].start, P[k - 1].start); if (l >= 21 && l <= 60) prev.push(l); }
  const usual = prev.length ? avg(prev) : null;
  const ovs = stats.noOv ? [] : cs.map(c => ({ ov: c.ov, how: c.how })).filter(x => x.ov), last = cs[cs.length - 1];
  // moods, body, energy, sleep, steps over all the block's days
  const cnt = key => { const m = {}; days.forEach(d => (logs[d]?.[key] || []).forEach(x => { if (typeof x === 'string') m[x] = (m[x] || 0) + 1; })); return Object.entries(m).sort((x, y) => y[1] - x[1]); };
  const moods = cnt('moods'), body = cnt('symptoms');
  const bodyDays = days.filter(d => (logs[d]?.symptoms || []).length).length;
  let prevBody = null; if (blk.from > 0) { const pd = Array.from({ length: days.length }, (_, k) => C.iso(C.addDays(blk.start, -1 - k))); if (pd.some(d => logs[d] && Object.keys(logs[d]).some(k => k !== 'flow' && k !== 'guess'))) prevBody = pd.filter(d => (logs[d]?.symptoms || []).length).length; }
  // energy by cycle day, averaged over her cycles: her best stretch of 3 days (at least 2 of them logged)
  const en = Array.from({ length: Math.min(...Ls) }, (_, k) => { const v = cs.map(c => +logs[c.days[k]]?.energy).filter(v => v >= 1 && v <= 5); return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null; });
  let power = null;
  for (let k = 0; k + 3 <= en.length; k++) { const w = en.slice(k, k + 3).filter(v => v != null); if (w.length < 2) continue; const m = w.reduce((s, v) => s + v, 0) / w.length; if (!power || m > power.m) power = { m, from: k + 1, to: k + 3 }; }
  if (power && power.m < 3.5) power = null;
  const logged = days.filter(d => { const l = logs[d]; return l && Object.keys(l).some(k => k !== 'flow' && k !== 'guess'); }).length;
  const steps = days.reduce((s, d) => s + (+hk[d]?.st || 0), 0), stepDays = days.filter(d => +hk[d]?.st > 0).length;
  const sl = days.map(d => +hk[d]?.sl || +logs[d]?.sleep || 0).filter(v => v > 2 && v < 14);
  const sleep = sl.length >= 5 ? Math.round(sl.reduce((s, v) => s + v, 0) / sl.length * 2) / 2 : null;
  let movePh = null; if (stepDays >= 7) { const by = {}; cs.forEach(c => c.days.forEach((d, k) => { const ph = C.phaseFor(k + 1, c.L, c.per), v = +hk[d]?.st; if (v > 0) { by[ph] = by[ph] || [0, 0]; by[ph][0] += v; by[ph][1]++; } })); movePh = Object.entries(by).filter(x => x[1][1] >= 2).sort((x, y) => y[1][0] / y[1][1] - x[1][0] / x[1][1])[0]?.[0] || null; }
  return { to: blk.to, n: cs.length, months: Math.max(2, Math.round(days.length / 30.4)), a: blk.start, end: blk.end, Ls, L, per, usual, ovs, last, moods, body, bodyDays, prevBody,
    power, powerPh: power ? C.phaseFor(power.from + 1, L, per) : null, logged, steps, stepDays, sleep, movePh, noOv: !!stats.noOv };
}

const PH_NAME = { menstrual: 'period', follicular: 'follicular', ovulatory: 'ovulation', luteal: 'luteal' };
const PH_SEASON = { menstrual: 'inner winter', follicular: 'inner spring', ovulatory: 'inner summer', luteal: 'inner autumn' };

// the story slides: [key, html]. H = { emoRaw, esc, fmt, plural, EMO }
export function recapSlides(d, H) {
  const { emoRaw, esc, fmt, plural, EMO } = H, md = x => fmt(x, { day: 'numeric', month: 'short' }), S = [];
  const big = (n, s) => `<p class="wrp-big"><b class="dotnum">${n}</b>${s ? `<small>${s}</small>` : ''}</p>`;
  S.push(['intro', `<div class="wrp-sh wrp-sh-intro" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <p class="wrp-eb">${plural(d.n, 'cycle')}</p><h2 class="wrp-h">Your ${d.months} months,<br>wrapped</h2><p class="wrp-s">${md(d.a)} to ${md(d.end)}</p>`]);
  const diff = d.usual != null ? d.L - d.usual : null, spread = Math.max(...d.Ls) - Math.min(...d.Ls), ovL = d.ovs.length ? d.ovs[d.ovs.length - 1].ov : null;
  const list = v => v.length > 1 ? `${v.slice(0, -1).join(', ')} and ${v[v.length - 1]}` : `${v[0]}`;
  S.push(['length', `<div class="wrp-ring" aria-hidden="true">${Array.from({ length: d.L }, (_, k) => `<i style="--k:${k};--n:${d.L}" class="${k < d.per ? 'p' : ''}${ovL && k + 1 === ovL ? ' o' : ''}"></i>`).join('')}</div>
    <p class="wrp-eb">your rhythm</p>${big(d.L, 'days on average')}
    <p class="wrp-s">Your cycles: ${list(d.Ls)} days. ${spread <= 3 ? 'Nice and steady.' : spread <= 7 ? 'A little up and down, which is normal.' : 'They moved around a bit. Stress and travel can do that.'}${diff != null && Math.abs(diff) >= 3 ? ` That is ${plural(Math.abs(diff), 'day')} ${diff > 0 ? 'longer' : 'shorter'} than before.` : ''}<br>Your period: about ${plural(d.per, 'day')}.</p>`]);
  if (d.ovs.length && !d.noOv) {
    const tl = d.last.temps ? d.last.temps.slice(1) : null, vals = tl ? tl.filter(v => v != null) : [], ov = d.last.ov;
    let chart = '';
    if (vals.length >= 8 && ov) { const lo = Math.min(...vals), hi = Math.max(...vals), r = Math.max(.3, hi - lo), W = 300, Hh = 110, X = k => (8 + k / Math.max(1, tl.length - 1) * (W - 16)).toFixed(1);
      chart = `<svg class="wrp-temp" viewBox="0 0 ${W} ${Hh}" aria-hidden="true">${tl.map((v, k) => v == null ? '' : `<circle cx="${X(k)}" cy="${(Hh - 10 - (v - lo) / r * (Hh - 24)).toFixed(1)}" r="${k + 1 > ov ? 5.5 : 4.5}" class="${k + 1 > ov ? 'w' : 'c'}"/>`).join('')}
        <line x1="${X(ov - 1)}" x2="${X(ov - 1)}" y1="4" y2="${Hh - 4}"/></svg>`; }
    const hw = d.ovs.map(x => x.how), real = hw.filter(h => h !== 'est').length;
    const src = !real ? 'Estimated from your cycle lengths.' : hw.includes('temp') ? `Spotted by your temperature in ${real} of ${d.ovs.length}.` : hw.includes('lh') ? `From your LH tests in ${real} of ${d.ovs.length}.` : `From your egg-white days in ${real} of ${d.ovs.length}.`;
    S.push(['egg', `<div class="wrp-egg" aria-hidden="true"><i></i></div><p class="wrp-eb">your egg days</p>
      <p class="wrp-big wrp-rng"><small>day</small>${d.ovs.map(x => `<b class="dotnum">${x.ov}</b>`).join('<small class="wrp-dot">·</small>')}</p>
      <p class="wrp-s">One for each cycle. ${src}</p>${chart}${chart ? '<p class="wrp-fine">Your last cycle: the warm days after it are progesterone at work.</p>' : ''}`]);
  }
  if (d.moods.length) { const [m, c] = d.moods[0], more = d.moods.slice(1, 3);
    S.push(['feel', `<div class="wrp-blob" aria-hidden="true">${emoRaw(Object.hasOwn(EMO, m) ? EMO[m] : '✨')}</div><p class="wrp-eb">you felt most</p><h2 class="wrp-h">${esc(m)}</h2>
      <p class="wrp-s">on ${plural(c, 'day')}${more.length ? `, then ${more.map(([x]) => esc(x).toLowerCase()).join(' and ')}` : ''}.</p>`]); }
  if (d.power) S.push(['power', `<div class="wrp-stars" aria-hidden="true"><i></i><i></i><i></i></div><p class="wrp-eb">your power days</p><p class="wrp-big wrp-rng"><small>days</small><b class="dotnum">${d.power.from}</b><small>to</small><b class="dotnum">${d.power.to}</b></p>
    <p class="wrp-s">Your highest energy came in your ${PH_SEASON[d.powerPh] || 'cycle'}. Plan your big things there.</p>`]);
  if (d.body.length) { const top = d.body.slice(0, 3), less = d.prevBody != null && d.bodyDays < d.prevBody;
    S.push(['body', `<p class="wrp-eb">your body said</p><div class="wrp-bub">${top.map(([n, c], k) => `<span style="--k:${k}">${emoRaw(Object.hasOwn(EMO, n) ? EMO[n] : '•')}<b>${esc(n)}</b><small>${plural(c, 'day')}</small></span>`).join('')}</div>
      <p class="wrp-s">${less ? `Fewer symptom days than the ${d.months} months before (${d.bodyDays} vs ${d.prevBody}). Something is working.` : `${plural(d.bodyDays, 'day')} with symptoms. Your log shows what helps.`}</p>`]); }
  if (d.stepDays >= 5 || d.sleep) S.push(['move', `<div class="wrp-sh wrp-sh-move" aria-hidden="true"><i></i><i></i></div><p class="wrp-eb">you moved</p>
    ${d.stepDays >= 5 ? big(d.steps >= 10000 ? `${Math.round(d.steps / 1000)}k` : d.steps, 'steps') : ''}
    <p class="wrp-s">${d.movePh ? `Most of them in your ${PH_SEASON[d.movePh]}.` : ''}${d.sleep ? `${d.movePh ? '<br>' : ''}You slept about ${d.sleep} hours a night.` : ''}</p>`]);
  S.push(['outro', `<div class="wrp-sh wrp-sh-outro" aria-hidden="true"><i></i><i></i><i></i></div><p class="wrp-eb">that was ${d.months} months</p><h2 class="wrp-h">${plural(d.logged, 'day')}<br>you checked in</h2>
    <p class="wrp-s">Every log makes your next months clearer. See you in 3 months.</p><div class="wrp-acts"><button class="wrp-share" data-action="rcShare">Share my months</button><button class="wrp-done" data-action="rcClose">Done</button></div>`]);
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
  x.font = f(500, 46); x.fillText(`${d.n} CYCLES`, 96, 300);
  x.font = f(400, 120); x.fillText(`My ${d.months} months,`, 96, 450); x.fillText('wrapped', 96, 580);
  const rows = [[`${d.L}`, 'day cycles'], d.power ? [`${d.power.from}–${d.power.to}`, 'power days'] : null, d.moods[0] ? [d.moods[0][0].toLowerCase(), 'felt most'] : null, d.stepDays >= 5 ? [d.steps >= 10000 ? `${Math.round(d.steps / 1000)}k` : `${d.steps}`, 'steps'] : null].filter(Boolean);
  rows.forEach(([v, l], k) => { const y = 820 + k * 230; x.fillStyle = 'rgba(255,255,255,.78)'; x.beginPath(); x.roundRect(80, y - 130, 920, 190, 95); x.fill();
    x.fillStyle = '#e8679a'; x.font = f(500, 96); x.fillText(v, 140, y + 2); const w = x.measureText(v).width; x.fillStyle = '#23335a'; x.font = f(400, 52); x.fillText(l, 140 + w + 30, y - 4); });
  x.font = f(400, 40); x.fillStyle = 'rgba(35,51,90,.7)'; x.fillText('underskin', 96, 1820);
  return cv;
}
