// Cycle math: dates, periods derived from logs, predictions, phases and hormone model.
import { PERIOD_FLOWS } from './data.js';
import { ovFromHealth } from './temp-ov.js';

const DAY = 86400000;

export function startOfDay(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
export function iso(d) {
  const x = startOfDay(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
}
export function parseISO(s) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }
export function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return startOfDay(x); }
export function diffDays(a, b) { return Math.round((startOfDay(a) - startOfDay(b)) / DAY); }
const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// Consecutive period-flow days (gaps of 1 day allowed) form one period.
export function periodsFromLogs(logs) {
  const days = Object.keys(logs).filter(k => PERIOD_FLOWS.includes(logs[k].flow)).sort();
  const out = [];
  let cur = null;
  for (const k of days) {
    const d = parseISO(k);
    if (cur && diffDays(d, cur.end) <= 2) cur.end = d;
    else { cur = { start: d, end: d }; out.push(cur); }
  }
  // one or two days of bleeding less than 21 days after a period started is spotting, not a new cycle: it stays on the
  // calendar but doesn't restart her cycle (unless it is happening right now, when it may be an early period beginning)
  const today = startOfDay(new Date()), kept = [];
  for (const p of out.map(p => ({ ...p, length: diffDays(p.end, p.start) + 1 }))) {
    const prev = kept[kept.length - 1], now = diffDays(today, p.end) <= 1;
    if (prev && p.length <= 2 && diffDays(p.start, prev.start) < 21 && !now) continue;
    kept.push(p);
  }
  return kept;
}

export function cycleStats(state) {
  const logs = state.logs;
  const periods = periodsFromLogs(logs);
  const lengths = [], sure = [];
  for (let i = 1; i < periods.length; i++) {
    const l = diffDays(periods[i].start, periods[i - 1].start);
    // under 21 days is usually spotting or a one-off, not a cycle: keep it out of the average so one early bleed doesn't halve every prediction
    // a cycle where she tapped "Not started yet" really was that long (no period went unlogged), so it always counts
    if (logs[iso(periods[i - 1].start)]?.guess || logs[iso(periods[i].start)]?.guess) continue; // a period she never gave us ("I don't know" in setup) only anchors today, it is never a real cycle
    if (l >= 21 && l <= 60) { const a = iso(periods[i - 1].start), b = iso(periods[i].start); lengths.push(l); sure.push(Object.keys(logs).some(k => logs[k].ny && k > a && k < b)); }
  }
  // a cycle about twice her usual length almost always means one period went unlogged, so with at least two
  // other cycles to compare, it stays out of the average (her real cycles are still counted)
  const med = a => { const b = [...a].sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
  const clean = lengths.filter((l, i) => { const rest = lengths.filter((_, j) => j !== i); return sure[i] || rest.length < 2 || l < 1.75 * med(rest); });
  const recent = clean.slice(-6);
  // "I'm not sure" in onboarding: start from 28 days, and her first full logged cycle replaces it straight away
  const avgCycle = recent.length ? Math.round(mean(recent)) : (+state.profile.cycleLength || 28);
  const learning = !recent.length && !!state.profile.cycleUnsure;
  const plens = periods.slice(0, -1).concat(periods.slice(-1).filter(p => diffDays(new Date(), p.end) > 1))
    .filter(p => p.length <= 10).slice(-6).map(p => p.length);
  const avgPeriod = plens.length ? Math.round(mean(plens)) : (+state.profile.periodLength || 5);
  const variation = recent.length > 1 ? Math.max(...recent) - Math.min(...recent) : 0;
  const ovSeen = learnLuteal(logs, periods, avgCycle, state.hk);
  // On the pill (19 Nov 2026): the pill stops egg release, and the bleed comes in the pill break, so it is predicted from
  // her pack (21 + 7: bleed about day 23 to 27; 24 + 4: about day 26 to 28), not from her past cycles. Implant, shot,
  // ring and patch also stop egg release. A hormonal IUD usually doesn't, and coming off the pill brings it back.
  const pr = state.profile || {}, onPill = pr.bc === 'pill' && pr.bcPlan !== 'stop';
  const pill = onPill && /^\d{4}-\d\d-\d\d$/.test(pr.pillStart || '') && pr.pillKind !== 'cont'
    ? { start: parseISO(pr.pillStart), kind: pr.pillKind === '24' ? '24' : '21', from: pr.pillKind === '24' ? 26 : 23, to: pr.pillKind === '24' ? 28 : 27 } : null;
  const noOv = onPill || (pr.bc === 'other' && pr.bcPlan !== 'stop');
  // on a no-break or mini pill, or before her pack is set, there is no bleed the app can honestly predict
  const noPred = onPill && !pill;
  return { logs, periods, lengths: clean, learning, avgCycle: pill ? 28 : avgCycle, avgPeriod: pill ? pill.to - pill.from + 1 : avgPeriod, variation, ovSeen, pill, noOv, noPred };
}

// Egg-white discharge is the peak fertile sign. Her last egg-white day in a cycle is the "peak day", and egg release
// most often follows within a day of it, so egg release is taken as the day after (6 Dec 2026 audit; it was the peak day).
// From past cycles we learn her own luteal length (the days from the day after egg release up to her next period,
// 13 by default: large cycle studies find about 12 to 13). In the current cycle the peak only counts once it is over:
// a drier day logged after it, or 3 days without egg-white since. Then this cycle's egg release and next period move
// to her real body, and only this cycle: past and future cycles keep her usual pattern.
let LUTEAL = 13;
export const luteal = () => LUTEAL;
// 11 Dec 2026: Apple Health comes first. A temperature rise (Apple Watch wrist temperature or a thermometer, js/temp-ov.js)
// confirms egg release; a positive LH test means it comes the next day. Her egg-white days are used when neither is there.
function learnLuteal(logs, periods, L, hk) {
  const egg = Object.keys(logs).filter(k => logs[k].fluid === 'Egg white').sort().map(parseISO);
  const seen = [], past = [], today = startOfDay(new Date());
  periods.forEach((p, i) => {
    const next = periods[i + 1], end = next ? next.start : addDays(p.start, 60);
    const n = next ? diffDays(next.start, p.start) : Math.min(60, diffDays(today, p.start) + 1);
    const hv = hk && n > 0 ? ovFromHealth(hk, Array.from({ length: n }, (_, k) => iso(addDays(p.start, k))), p.length) : null;
    let cd = null, how = null;
    if (hv && hv.cd > p.length && (!next || hv.cd < n)) { cd = hv.cd; how = hv.how; }
    else {
      const ds = egg.filter(d => d >= addDays(p.start, p.length + 2) && d < end);
      if (!ds.length) return;
      const peak = ds[ds.length - 1];
      cd = diffDays(peak, p.start) + 2; how = 'fluid'; // egg release: the day after the peak day
      if (!next) { const drier = Object.keys(logs).some(k => logs[k].fluid && logs[k].fluid !== 'Egg white' && parseISO(k) > peak); if (!drier && diffDays(today, peak) < 3) return; }
    }
    if (next) { const lut = diffDays(next.start, p.start) - cd; if (lut >= 9 && lut <= 18) past.push(lut); seen.push({ start: p.start, cd, how, current: false }); return; }
    seen.push({ start: p.start, cd, how, current: true });
  });
  const cur = seen.find(x => x.current);
  const learned = past.length ? Math.round(mean(past.slice(-4))) : null;
  LUTEAL = learned || 13;
  // this cycle's length from her own egg release, kept to a real cycle (21 to 60 days)
  const curL = cur ? clamp(cur.cd + LUTEAL, 21, 60) : null;
  return { cycles: seen.length, cd: cur ? cur.cd : null, how: cur ? cur.how : null, luteal: learned, curL, past: seen.filter(x => !x.current) };
}

export function ovulationDay(L, P) { return clamp(L - LUTEAL, P + 3, L - 5); }
// the same, with someone else's luteal length (her partner's phone draws her cycle with hers, not its own)
export function ovDayWith(L, P, lu) { return clamp(L - (lu >= 9 && lu <= 18 ? lu : 13), P + 3, L - 5); }
// when her current period is due: her own egg release this cycle (if known) or her usual length
export function dueDate(stats) { const last = stats?.periods?.[stats.periods.length - 1]; if (!last) return null; return addDays(last.start, !stats.noOv && stats.ovSeen?.curL ? stats.ovSeen.curL : stats.avgCycle); }

// the phase of a day from a known egg day (her partner's phone uses her own)
export function phaseAt(cd, P, ov) { return cd <= P ? 'menstrual' : cd < ov - 1 ? 'follicular' : cd <= ov + 1 ? 'ovulatory' : 'luteal'; }
export function phaseFor(cd, L, P) {
  const ov = ovulationDay(L, P);
  if (cd <= P) return 'menstrual';
  if (cd < ov - 1) return 'follicular';
  if (cd <= ov + 1) return 'ovulatory';
  return 'luteal';
}

// Day ranges for each phase, for charts.
export function phaseRanges(L, P) {
  const ov = ovulationDay(L, P);
  return [
    { key: 'menstrual', from: 1, to: P },
    { key: 'follicular', from: P + 1, to: ov - 2 },
    { key: 'ovulatory', from: ov - 1, to: ov + 1 },
    { key: 'luteal', from: ov + 2, to: L },
  ].filter(r => r.to >= r.from);
}

// Two weeks past her expected day the app stops counting "days late" and stops drawing a period that keeps not coming:
// her period is "taking a break" until she logs one (2 Dec 2026, her call). The day number keeps counting.
export const AWAY_AFTER = 14;
// now: the day it is seen from (default today). The widget passes each future day, so every entry says what the app
// itself will say on that day if nothing new is logged (11 Dec 2026 audit: it used to state predicted bleeding as fact).
export function dayInfo(date, stats, now) {
  const { periods, avgCycle: L, avgPeriod: P, logs } = stats;
  if (!periods.length) return null;
  const d = startOfDay(date);
  const today = startOfDay(now || new Date());
  let startP = null;
  for (const p of periods) { if (p.start <= d) startP = p; else break; }
  if (!startP) return null;

  const last = periods[periods.length - 1];
  // the current cycle: her own egg release this cycle (if she logged it) sets when the next period is due
  const Lcur = !stats.noOv && stats.ovSeen?.curL ? stats.ovSeen.curL : L;
  const nextRaw = addDays(last.start, Lcur);
  const lateBy = diffDays(today, nextRaw); // >0 → late, 0 → due today
  const anchor = lateBy >= 0 ? addDays(today, 1) : nextRaw;
  const away = !stats.pill && !stats.noPred && lateBy >= AWAY_AFTER; // also on an implant, shot, ring or patch (it said 'in 1 day' forever)

  let start = startP.start, predicted = false;
  if (startP === last && d >= anchor && d > today && !away) {
    const k = Math.floor(diffDays(d, anchor) / L);
    start = addDays(anchor, k * L);
    predicted = true;
  }
  let cd = diffDays(d, start) + 1;
  // a finished cycle is placed by when her next period really came, not by the average: egg release sits a luteal
  // length before that bleed. Under 21 days was most likely spotting or an early bleed, so no fertile days are drawn.
  const nextP = predicted ? null : periods[periods.indexOf(startP) + 1];
  const Lc = nextP ? diffDays(nextP.start, startP.start) : 0;
  const Lx = Lc >= 21 && Lc <= 60 ? Lc : startP === last && !predicted ? Lcur : L, tooShort = Lc > 0 && Lc < 21;
  const ov = ovulationDay(Lx, P);
  let phase = cd > Lx ? 'luteal' : tooShort && cd > P ? 'follicular' : phaseFor(cd, Lx, P);
  // on the pill her "cycle day" counts from the start of the last pill-break bleed (pack day `from`), so the ring,
  // the phase and the countdown to the next bleed always add up to her 28-day pack
  const pk0 = stats.pill;
  if (pk0 && d >= addDays(pk0.start, -28)) {
    const pdd = ((diffDays(d, pk0.start) % 28) + 28) % 28 + 1;
    cd = ((pdd - pk0.from) % 28 + 28) % 28 + 1; start = addDays(d, 1 - cd);
    // no egg release on the pill, so no ovulatory days: bleed, then a rising half, then a quieter half before the break
    phase = cd <= pk0.to - pk0.from + 1 ? 'menstrual' : cd <= 14 ? 'follicular' : 'luteal';
  }
  const log = logs[iso(d)] || {};
  const periodActual = PERIOD_FLOWS.includes(log.flow);
  // a day she marked as no bleeding ends this period: it is not a period day, and the days after it are not predicted either
  let dry = false;
  if (startP === last && !predicted) for (let k = 1; k < P && !dry; k++) { const x = addDays(start, k); if (x > d) break; if (logs[iso(x)]?.flow === 'none') dry = true; }
  // today counts too: on day 2 of her period before she has logged today, she is still on her period
  const periodPredicted = !stats.noPred && !away && !periodActual && !dry && d >= today && cd <= P;
  const nextStart = (startP === last && !predicted) ? anchor : nextP ? nextP.start : addDays(start, L);
  const isToday = d.getTime() === today.getTime();
  // pill: the next bleed is the next pill break she hasn't bled in yet
  const pk = stats.pill; let pillDay = null, pillPred = periodPredicted, pillNext = nextStart;
  if (pk) {
    const pd = x => ((diffDays(x, pk.start) % 28) + 28) % 28 + 1, pt = pd(today);
    let nb = addDays(today, pk.from - pt); if (pt > pk.to) nb = addDays(nb, 28);
    if (nb <= today && last.start >= addDays(nb, -3)) nb = addDays(nb, 28); // this break's bleed is already logged
    pillDay = pd(d); const ws = addDays(d, pk.from - pillDay);
    // a break that is still to come, or the one she is bleeding in now (its first day already logged)
    pillPred = !periodActual && d >= today && pillDay >= pk.from && pillDay <= pk.to && (ws >= nb || last.start >= addDays(ws, -3));
    // a later day looks to its own next break (11 Dec 2026 audit: every day after the next break said 'in 0 days')
    let nd = addDays(d, pk.from - pillDay); if (pillDay > pk.to) nd = addDays(nd, 28);
    pillNext = d <= today || nd < nb ? nb : nd;
  }
  const noOv = !!stats.noOv;
  return {
    date: d, cd, L: Lx, P, ov, phase, predicted,
    // the fertile window: the 5 days before egg release and the day itself (sperm live up to 5 days, the egg about a day)
    fertile: !noOv && !tooShort && cd >= ov - 5 && cd <= ov,
    isOvulation: !noOv && !tooShort && cd === ov,
    isPeriod: periodActual || (pk ? pillPred : periodPredicted), periodActual, periodPredicted: pk ? pillPred : periodPredicted,
    // while the app is still guessing her length ("I'm not sure"), passing day 28 is not "late": the period is simply due any day
    // 28 Nov 2026 (her day 33 showed nothing): once she is past day 31, a period is late even while the length is a guess
    away: away && startP === last,
    // 'not sure' users: past day 31 of a guessed 28 it is late (lateBy 3 = day 32)
    late: !pk && !noOv && !stats.noPred && isToday && startP === last && lateBy > (stats.learning ? 2 : 0) ? lateBy : 0,
    // on an implant, shot, ring or patch a bleed comes when it comes: past the usual date it is 'any day', never 'late'
    anyDay: !pk && !stats.noPred && isToday && startP === last && !away && ((!!stats.learning && lateBy >= 0 && lateBy <= 2) || (noOv && lateBy >= 1)),
    dueToday: !pk && isToday && startP === last && lateBy === 0,
    daysToPeriod: Math.max(0, diffDays(pk ? pillNext : nextStart, d)),
    // after egg release, the next one is in the next cycle: from her next period date with her usual length (it went negative while late)
    daysToOv: noOv ? 999 : cd < ov ? ov - cd : cd === ov ? 0 : diffDays(nextStart, d) + ovulationDay(L, P) - 1,
    due: nextRaw,
    cycleStart: start, nextStart: pk ? pillNext : nextStart, noOv, pillDay, noPred: !!stats.noPred,
  };
}

// ---- Hormone model ----
// One shared scale, shaped on the standard textbook curves (28-day reference charts, scaled to her cycle):
// LH surge is the tallest spike, estrogen peaks ~1–2 days before ovulation, dips but stays above period levels, then a
// second luteal hump about half the height of the first (estradiol ~40 pg/mL early, ~250 at the peak, ~140 mid-luteal);
// progesterone rises after ovulation and peaks ~7 days later; FSH has an early-follicular hump and a small
// mid-cycle spike; testosterone stays low with only a gentle rise around ovulation.
const g = (x, mu, s) => Math.exp(-((x - mu) ** 2) / (2 * s * s));
const ga = (x, mu, sl, sr) => g(x, mu, x < mu ? sl : sr); // asymmetric bell
function raw(cd, L, P) {
  // A long or short cycle is mostly a longer or shorter quiet start: the leading follicle grows over about the same
  // week before egg release in any cycle, and FSH rises right as the period begins. So these shapes keep their width
  // and sit relative to egg release (estrogen) or day 1 (early FSH and LH), never stretched with her cycle length.
  const ov = ovulationDay(L, P);
  return {
    estrogen: 0.12 + 0.83 * ga(cd, ov - 1.6, 3.4, 1.6) + 0.42 * ga(cd, ov + 7, 3.6, 2.6),
    progesterone: 0.07 + 0.78 * ga(cd, ov + 7.5, 3.4, 2.7),
    lh: 0.1 + 0.04 * g(cd, 3, 3) + 1.15 * ga(cd, ov - 0.8, 0.7, 1.15) + 0.03 * g(cd, ov + 5, 4),
    fsh: 0.08 + 0.17 * g(cd, 3, 2.8) + 0.27 * ga(cd, ov - 0.7, 0.8, 1.3) + 0.12 * g(cd, L + 1.5, 1.8),
    testosterone: 0.06 + 0.07 * g(cd, ov - 0.5, 2.2),
  };
}
// Shared-scale levels for drawing the curves (estrogen peak ≈ 0.95, LH surge ≈ 1.25).
// flat: a method that stops egg release (combined pill, ring, patch, implant, shot). Her own estrogen and progesterone
// stay at early-follicular levels, LH and FSH are held down with no surge, testosterone is a little lower
// (more SHBG binds it): low and steady all month, whatever her pack day.
const FLAT = { estrogen: .15, progesterone: .09, lh: .09, fsh: .1, testosterone: .05 };
export function hormonesAt(cd, L, P, flat) { return flat ? { ...FLAT } : raw(clamp(cd, 1, L + 1), L, P); }
const cache = {};
function range(L, P) {
  const k = L + ':' + P;
  if (!cache[k]) {
    const lo = {}, hi = {};
    for (let x = 1; x <= L; x += 0.1) { const r = raw(x, L, P); for (const h in r) { lo[h] = Math.min(lo[h] ?? 9, r[h]); hi[h] = Math.max(hi[h] ?? 0, r[h]); } }
    cache[k] = { lo, hi };
  }
  return cache[k];
}
// 0–1 position of each hormone within its own monthly range — used for labels, bars and energy.
export function hormonesRel(cd, L, P, flat) {
  const r = hormonesAt(cd, L, P, flat), { lo, hi } = range(L, P), out = {};
  for (const h in r) out[h] = clamp((r[h] - lo[h]) / (hi[h] - lo[h]), 0, 1);
  return out;
}
export function hormoneLevel(r) { return r < 0.2 ? 'Low' : r < 0.45 ? 'Moderate' : r < 0.8 ? 'High' : 'Peak'; }
// Which way a hormone is heading. On its top or bottom day (higher or lower than both neighbours) it is
// "steady": the day of the estrogen peak must not show a falling arrow next to "Peak".
export function trendOf(prev, today, next) {
  if ((today >= prev && today >= next) || (today <= prev && today <= next)) return 'steady';
  return next - today > 0.03 ? 'rising' : today - next > 0.03 ? 'falling' : 'steady';
}
export function hormoneTrend(cd, L, P, h, flat) {
  if (flat) return 'steady';
  const r = d => hormonesRel(d, L, P)[h];
  return trendOf(r(cd - 1), r(cd), r(cd + 1));
}
// Typical energy (0–1). Changes across the cycle are real but moderate: lowest in the days before and the first
// days of the period, rising with estrogen, highest around ovulation, steady in the early/mid luteal phase.
export function energyAt(cd, L, P, flat) {
  if (flat) return 0.62; // steady hormones, steady energy: no cycle swing to draw
  const h = hormonesRel(cd, L, P), late = cd > L - 4;
  let e = 0.48 + 0.34 * h.estrogen + 0.08 * h.testosterone + (late ? 0 : 0.06 * h.progesterone);
  if (cd <= 2) e -= 0.06;       // heaviest bleeding days
  if (late) e -= 0.06 * (cd - (L - 4)) / 4 + 0.04; // premenstrual dip
  return clamp(e, 0.35, 0.92);
}

// ---- Home lotus: how open her flower is today (used by js/lotus3d.js and the instant Home picture) ----
// 0 = tight bud, 1 = full bloom. cd = cycle day, L = cycle length, P = period length, ov = ovulation day.
export function lotusOpen(cd, L, P, ov) {
  if (!(cd > 0) || !(L > 0)) return 0;
  if (cd <= P) return 0;
  if (cd >= ov - 1 && cd <= ov + 1) return 1;
  if (cd < ov - 1) { const a = P + 1, b = Math.max(a + 1, ov - 2); return Math.min(.85, .15 + .7 * (cd - a) / (b - a)); }
  const a = ov + 2, b = Math.max(a, L); return Math.max(0, 1 - (cd - a + 1) / (b - a + 1)) * .85;
}
export const lotusStage = o => o >= .95 ? 4 : o >= .62 ? 3 : o >= .38 ? 2 : o >= .12 ? 1 : 0;
