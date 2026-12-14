// Hormone score (6 Dec 2026): "how optimized are you for your hormones", 0–100.
// No app can see hormones without a blood test, so this scores what research ties to hormone balance:
// what she does (sleep, food, movement, calm) and how her body answers (symptoms, energy, the cycle itself).
// Every point traces to something she logged (or Apple Health, if she connected it). Days she didn't log never count as bad.
// Fair to her phase: day 1 cramps are compared with what's usual for day 1 (her own average once there is enough data).
// It moves slowly: each pillar is a rolling average that drops faster than it rises, so a good streak lifts it gradually.

export const PILLARS = [
  { id: 'sleep', n: 'Sleep', e: '🌙', w: .22 },
  { id: 'nourish', n: 'Nourish', e: '🍳', w: .2 },
  { id: 'move', n: 'Move', e: '🚶‍♀️', w: .13 },
  { id: 'calm', n: 'Calm', e: '🌿', w: .2 },
  { id: 'cycle', n: 'Cycle signs', e: '🌸', w: .25 },
];
// Quick logs the score reads (check-in, "Food, water & movement")
export const EAT = [['Protein breakfast', '🍳', 1], ['Ate for my phase', '🌸', 1], ['Greens & fruit', '🥬', 1], ['Home-cooked', '🍲', 1], ['Plenty of water', '💧', 1], ['Good fats', '🥑', 1],
  ['Skipped a meal', '⏳', -1], ['Lots of sugar', '🍬', -1], ['Mostly packaged food', '📦', -1], ['Late dinner', '🌙', -1]];
export const HABITS = [['Morning daylight', '☀️'], ['Time outdoors', '🌳'], ['Calm moment', '🌬️'], ['No phone the first hour', '🌅'], ['Phone away before bed', '📵']];
export const MOVE = [['Rest', '🛋️'], ['Gentle', '🧘‍♀️'], ['Walk', '🚶‍♀️'], ['Strength', '🏋️'], ['Hard', '🔥']];
// How well each kind of movement fits each phase (100 = ideal). Late luteal = the 5 days before her period.
const MOVE_FIT = {
  menstrual: { Rest: 85, Gentle: 100, Walk: 100, Strength: 70, Hard: 45 },
  follicular: { Rest: 55, Gentle: 75, Walk: 85, Strength: 100, Hard: 100 },
  ovulatory: { Rest: 55, Gentle: 75, Walk: 85, Strength: 100, Hard: 95 },
  luteal: { Rest: 65, Gentle: 90, Walk: 100, Strength: 95, Hard: 65 },
  late: { Rest: 80, Gentle: 100, Walk: 100, Strength: 80, Hard: 50 },
};
const PAIN = ['Cramps', 'Pelvic pain', 'Headache', 'Back pain'];
const GOOD_SYM = ['Energetic', 'Glowing skin'];
// Typical symptom load (weighted count) by phase, used until she has enough days of her own
const LOAD_PRIOR = { m1: 2.2, menstrual: 1.4, follicular: .5, ovulatory: .7, luteal: .8, late: 1.6 };
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const avg = a => { const v = a.filter(x => x != null && !Number.isNaN(x)); return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null; };
const median = a => { const v = a.filter(x => x != null).sort((p, q) => p - q); return v.length ? v[Math.floor(v.length / 2)] : null; };
// bedtime in minutes after 6 pm (the check-in slider); older logs only said before or after midnight
export const bedOf = l => l.bedT != null ? l.bedT : l.bed === 'early' ? 270 : l.bed === 'late' ? 420 : (l.disrupt || []).includes('Late night') ? 420 : null;
// 14 Dec 2026 (her ask: "I'm always asleep after midnight, that can't be a good sleep score"): after midnight falls steeply
const bedScore = t => t == null ? null : t <= 240 ? 100 : t <= 270 ? 97 : t <= 300 ? 90 : t <= 330 ? 78 : t < 360 ? 66 : t <= 390 ? 42 : t <= 420 ? 30 : t <= 480 ? 18 : 8;
const LATE = 360; // midnight, in minutes after 6 pm
const slot = di => di.isPeriod && di.cd <= 2 ? 'm1' : di.phase === 'luteal' && di.daysToPeriod <= 5 ? 'late' : di.phase;
const nearPeriod = di => di.isPeriod || di.daysToPeriod <= 3;

export function symLoad(l, goodFeel) {
  const s = l.symptoms || [];
  return s.reduce((t, x) => t + (GOOD_SYM.includes(x) ? -.7 : goodFeel.includes(x) ? 0 : PAIN.includes(x) ? 1.3 : 1), 0);
}

// ctx: { logs, hk, breathLog, stats, dayInfo(date), energyAt(cd, L, P), parseISO, iso, addDays, today, goodFeel }
export function hormoneScore(ctx) {
  const { logs = {}, hk = {}, breathLog = {}, stats, today } = ctx;
  const days = [];
  for (let i = 59; i >= 0; i--) days.push(ctx.iso(ctx.addDays(today, -i)));
  const infoOf = k => ctx.dayInfo(ctx.parseISO(k));

  // her own usual symptom load per phase slot (all her history), once there are 6+ logged days in that slot
  const own = {};
  for (const k in logs) { const l = logs[k]; if (!l.symptoms) continue; const di = infoOf(k); if (!di) continue; (own[slot(di)] = own[slot(di)] || []).push(symLoad(l, ctx.goodFeel)); }
  const expLoad = s => own[s] && own[s].length >= 6 ? avg(own[s]) : LOAD_PRIOR[s] ?? 1;
  // her own resting heart rate and HRV baseline (Apple Health)
  const hkv = Object.values(hk), rhrMed = median(hkv.map(h => h.rhr)), hrvMed = median(hkv.map(h => h.hrv));

  const raw = {}; // raw[pillar][iso] = 0–100 for that day, or nothing
  PILLARS.forEach(p => { raw[p.id] = {}; });
  for (const k of days) {
    const l = logs[k] || {}, h = hk[k] || {}, di = infoOf(k), br = breathLog[k] || 0;
    // Sleep: 7–9 hours, asleep before midnight, morning daylight sets the body clock
    const hrs = l.sleep ?? h.sl, bt = bedOf(l), hb = l.habits || [];
    // a habit counts more than one night: the last 7 nights she logged decide how far a pattern pulls or lifts
    const ix = days.indexOf(k), wk = days.slice(Math.max(0, ix - 6), ix + 1).map(d => bedOf(logs[d] || {})).filter(x => x != null);
    const late = wk.filter(x => x >= LATE).length, early = wk.length - late;
    let bs = bedScore(bt);
    if (bs != null && wk.length >= 3 && late >= 3 && late / wk.length >= .5) bs = Math.min(bs, clamp(58 - 9 * (late - 2), 10)); // 3 late nights: 49 at most, 7: 13
    // when she fell asleep weighs most, then how long, then whether she woke up rested
    const sl = [[bs, .55], [hrs == null ? null : hrs >= 7 && hrs <= 9 ? 100 : hrs < 7 ? clamp(100 - (7 - hrs) * 28, 10) : clamp(100 - (hrs - 9) * 15, 60), .3],
      [l.rested === 'yes' ? 100 : l.rested === 'no' ? 35 : null, .15]].filter(x => x[0] != null);
    let sv = sl.length ? sl.reduce((t, x) => t + x[0] * x[1], 0) / sl.reduce((t, x) => t + x[1], 0) : null;
    if (sv != null) sv = clamp(sv + (hb.includes('Morning daylight') ? 5 : 0) + (hb.includes('Phone away before bed') ? 4 : 0) + (hb.includes('No phone the first hour') ? 2 : 0) + (bt != null && early >= 5 ? 6 : 0));
    // a bedtime that jumps around (over an hour of spread) unsettles the body clock, and with it the cycle
    if (sv != null && bt != null && wk.length >= 4) { const m = avg(wk), sd = Math.sqrt(avg(wk.map(x => (x - m) ** 2))); if (sd > 60) sv = clamp(sv - Math.min(15, (sd - 60) / 6)); }
    if (sv != null) raw.sleep[k] = sv;
    // Nourish: water, protein first, eating for the phase; skipped meals, sugar and late dinners pull it down; raw and cold food around the period too
    const eat = l.eat || [], pos = eat.filter(x => (EAT.find(e => e[0] === x) || [])[2] > 0).length, neg = eat.length - pos;
    const coldNear = di && nearPeriod(di) && (l.intake || []).includes('Raw & cold food');
    // water: one tap now ("Plenty of water" in Food today); older logs kept a glass count
    const nv = avg([l.water == null ? null : l.water >= 7 ? (l.water > 12 ? 90 : 100) : 20 + l.water * 80 / 7,
      eat.length || coldNear ? clamp(55 + pos * 15 - neg * 15 - (coldNear ? 15 : 0)) : null]);
    if (nv != null) raw.nourish[k] = nv;
    // Move: the right movement for her phase, steps from Apple Health; hard training on her period or just before it is a strain
    const fit = di && l.move ? (MOVE_FIT[slot(di) === 'm1' ? 'menstrual' : slot(di)] || MOVE_FIT.follicular)[l.move] : null;
    let mv = avg([fit, h.st == null ? null : clamp(30 + h.st / 8000 * 70)]);
    if (mv != null && di && (l.disrupt || []).includes('Hard training') && (di.isPeriod || slot(di) === 'late')) mv = clamp(mv - 15);
    if (mv != null) raw.move[k] = mv;
    // Calm: light vs heavy feelings, stressors, a calm moment or breathing; Apple Health HRV and resting pulse vs her own normal
    const moods = l.moods || [], g = moods.filter(m => ctx.goodFeel.includes(m)).length, hv = moods.length - g;
    const dis = l.disrupt || [], pen = (dis.includes('Alcohol') ? 20 : 0) + (dis.includes('Big stress') ? 20 : 0) + (dis.includes('Late night') ? 15 : 0) + (dis.includes('Shock or loss') ? 10 : 0);
    const calmTap = br || hb.includes('Calm moment') || hb.includes('No phone the first hour'), outside = hb.includes('Time outdoors');
    const cv = avg([moods.length ? 25 + 75 * g / moods.length : (pen || calmTap || outside ? 80 : null),
      l.stress ? [100, 85, 65, 40, 20][l.stress - 1] : null,
      h.hrv != null && hrvMed ? clamp(60 + (h.hrv / hrvMed - .8) * 200) : null,
      h.rhr != null && rhrMed ? clamp(100 - Math.max(0, h.rhr - rhrMed) * 8) : null]);
    if (cv != null) raw.calm[k] = clamp(cv - pen + (calmTap ? 8 : 0) + (outside ? 5 : 0));
    // Cycle signs: symptom load against what's usual for this point in her cycle, energy against the expected energy today
    if (di) {
      const ld = l.symptoms ? symLoad(l, ctx.goodFeel) : null, s = slot(di);
      const e0 = 1 + 4 * ctx.energyAt(di.cd, stats.avgCycle, stats.avgPeriod);
      const yv = avg([ld == null ? null : clamp(80 - 20 * (ld - expLoad(s)), 5), l.energy ? clamp(75 + 15 * (l.energy - e0), 10) : null]);
      if (yv != null) raw.cycle[k] = yv;
    }
  }

  // Cycle markers doctors look at: length, how regular, period length, days from egg release to period
  const mk = [];
  if (!stats.noOv && stats.lengths?.length) {
    const L = stats.avgCycle; mk.push(['Cycle length', L >= 26 && L <= 32 ? 100 : L >= 24 && L <= 35 ? 85 : 55, `${L} days on average`]);
    if (stats.lengths.length >= 3) { const v = stats.variation; mk.push(['Regularity', v <= 4 ? 100 : v <= 7 ? 80 : v <= 9 ? 65 : 45, v <= 4 ? 'Very regular' : `Varies by ${v} days`]); }
    const P = stats.avgPeriod; mk.push(['Period length', P >= 3 && P <= 7 ? 100 : P === 2 || P === 8 ? 75 : 55, `${P} days`]);
    const lu = stats.ovSeen?.luteal ?? ctx.lutealHK; if (lu) mk.push(['After egg release', lu >= 11 ? 100 : lu >= 10 ? 75 : 45, `${lu} days to your period`]);
  }
  const markers = avg(mk.map(m => m[1]));

  // Rolling score per pillar: starts at 70, falls faster than it rises
  const out = {};
  for (const p of PILLARS) {
    // starts at her first answer, then falls faster than it rises
    let s = null, n = 0, n28 = 0, last7 = [];
    days.forEach((k, i) => { const x = raw[p.id][k]; if (x == null) return; s = s == null ? x : s + (x < s ? .4 : .22) * (x - s); n++; if (i >= 32) n28++; if (i >= 53) last7.push(x); });
    let v = n ? s : null;
    if (p.id === 'cycle' && markers != null) v = v == null ? markers : v * .6 + markers * .4;
    out[p.id] = { ...p, v: v == null ? null : Math.round(v), days: n28, week: avg(last7) };
  }
  // a pillar counts fully once it has 4 days in the last 4 weeks (cycle markers count as known)
  const used = PILLARS.filter(p => out[p.id].v != null);
  const wOf = p => p.w * (p.id === 'cycle' && markers != null ? 1 : Math.min(1, Math.max(out[p.id].days, 1) / 4));
  const wsum = used.reduce((t, p) => t + wOf(p), 0);
  const logged = days.slice(-28).filter(k => PILLARS.some(p => raw[p.id][k] != null)).length;
  // fewer than 3 logged days: a gentle start at 70, moving toward her data as it comes
  let pct = wsum ? used.reduce((t, p) => t + wOf(p) * out[p.id].v, 0) / wsum : 70;
  if (logged < 3) pct = (pct * logged + 70 * (3 - logged)) / 3;
  return { pct: Math.round(clamp(pct, 1, 99)), pillars: out, markers: mk, logged, raw, ...factors(ctx, days.slice(-7), infoOf), watch: watchList(ctx, days.slice(-7), infoOf), links: links(ctx, infoOf) };
}

// What lifted and what pulled her score in the last 7 days, in plain words with counts
function factors(ctx, week, infoOf) {
  const L = week.map(k => [k, ctx.logs[k] || {}, ctx.hk?.[k] || {}]);
  const cnt = f => L.filter(f).length, up = [], down = [];
  const add = (arr, n, t, min = 1) => { if (n >= min) arr.push({ n, t }); };
  add(up, cnt(([, l]) => bedOf(l) != null && bedOf(l) < LATE), n => `Asleep before midnight ${n} ${n === 1 ? 'night' : 'nights'}`);
  add(down, cnt(([, l]) => bedOf(l) != null && bedOf(l) >= LATE), n => `Asleep after midnight ${n} ${n === 1 ? 'night' : 'nights'}`);
  add(up, cnt(([, l, h]) => (l.sleep ?? h.sl) >= 7), n => `7+ hours of sleep on ${n} ${n === 1 ? 'day' : 'days'}`);
  add(down, cnt(([, l, h]) => (l.sleep ?? h.sl) != null && (l.sleep ?? h.sl) < 6.5), n => `Short sleep on ${n} ${n === 1 ? 'day' : 'days'}`);
  add(up, cnt(([, l]) => l.water >= 7 || (l.eat || []).includes('Plenty of water')), n => `Plenty of water on ${n} ${n === 1 ? 'day' : 'days'}`);
  add(up, cnt(([, l]) => (l.eat || []).includes('Home-cooked')), n => `Home-cooked food ${n}×`);
  add(up, cnt(([, l]) => (l.eat || []).includes('Protein breakfast')), n => `Protein breakfast ${n}×`);
  add(up, cnt(([, l]) => (l.eat || []).includes('Ate for my phase')), n => `Ate for your phase ${n}×`);
  add(down, cnt(([, l]) => (l.eat || []).some(x => ['Skipped a meal', 'Lots of sugar', 'Late dinner', 'Mostly packaged food'].includes(x))), n => `Skipped meals, sugar, packaged food or late dinners on ${n} ${n === 1 ? 'day' : 'days'}`);
  add(down, cnt(([k, l]) => { const di = infoOf(k); return di && nearPeriod(di) && (l.intake || []).includes('Raw & cold food'); }), n => `Raw and cold food around your period ${n}×`);
  add(up, cnt(([k, l]) => { const di = infoOf(k); return di && l.move && (MOVE_FIT[slot(di) === 'm1' ? 'menstrual' : slot(di)] || {})[l.move] >= 90; }), n => `Moved the right way for your phase ${n}×`);
  add(up, cnt(([k, l]) => (ctx.breathLog?.[k] || 0) > 0 || (l.habits || []).includes('Calm moment')), n => `A calm moment on ${n} ${n === 1 ? 'day' : 'days'}`);
  add(up, cnt(([, l]) => (l.habits || []).includes('Morning daylight')), n => `Morning daylight ${n}×`);
  add(up, cnt(([, l]) => (l.habits || []).some(x => x === 'No phone the first hour' || x === 'Phone away before bed')), n => `Screen-free mornings or evenings ${n}×`);
  add(up, cnt(([, l]) => l.rested === 'yes'), n => `Woke up rested ${n}×`);
  add(up, cnt(([, l]) => l.stress && l.stress <= 2), n => `Low stress on ${n} ${n === 1 ? 'day' : 'days'}`);
  add(down, cnt(([, l]) => l.stress >= 4), n => `High stress on ${n} ${n === 1 ? 'day' : 'days'}`);
  add(down, cnt(([, l]) => (l.disrupt || []).includes('Alcohol')), n => `Alcohol on ${n} ${n === 1 ? 'day' : 'days'}`);
  add(down, cnt(([, l]) => (l.disrupt || []).includes('Big stress')), n => `Big stress on ${n} ${n === 1 ? 'day' : 'days'}`);
  return { up: up.sort((a, b) => b.n - a.n).slice(0, 4).map(x => x.t(x.n)), down: down.sort((a, b) => b.n - a.n).slice(0, 4).map(x => x.t(x.n)) };
}

// What pulls hormones off balance, checked against her last 7 days (14 Dec 2026, her ask: "all the bad things to keep check on").
// n = days it showed up; null = nothing logged this week, so we can't say yet. Never coffee or tea.
const WATCH = [
  ['late', '🌙', 'Late nights', l => bedOf(l) != null ? bedOf(l) >= LATE : null],
  ['short', '😴', 'Short sleep', (l, h) => (l.sleep ?? h.sl) != null ? (l.sleep ?? h.sl) < 6.5 : null],
  ['stress', '🌪️', 'High stress', l => l.stress || l.disrupt ? (l.stress >= 4 || (l.disrupt || []).includes('Big stress')) : null],
  ['sugar', '🍬', 'Lots of sugar', l => l.eat ? l.eat.includes('Lots of sugar') : null],
  ['skip', '🍽️', 'Skipped meals', l => l.eat ? l.eat.includes('Skipped a meal') : null],
  ['dinner', '🕙', 'Late dinners', l => l.eat ? l.eat.includes('Late dinner') : null],
  ['pack', '📦', 'Packaged food', l => l.eat ? l.eat.includes('Mostly packaged food') : null],
  ['alc', '🍷', 'Alcohol', l => l.disrupt || l.eat ? (l.disrupt || []).includes('Alcohol') : null],
  ['cold', '🧊', 'Cold food near your period', (l, h, di) => di && nearPeriod(di) ? (l.intake ? l.intake.includes('Raw & cold food') : null) : false],
];
function watchList(ctx, week, infoOf) {
  return WATCH.map(([id, e, t, f]) => {
    let n = 0, seen = 0;
    for (const k of week) { const l = ctx.logs[k]; if (!l) continue; const v = f(l, ctx.hk?.[k] || {}, infoOf(k)); if (v === null || v === undefined) continue; seen++; if (v) n++; }
    return { id, e, t, n: seen ? n : null };
  }).sort((a, b) => (b.n ?? -1) - (a.n ?? -1));
}

// Her own links: does a habit come before more symptoms the next day? Needs 4+ days with and without it.
function links(ctx, infoOf) {
  const keys = Object.keys(ctx.logs).sort(), rows = [];
  const flags = [
    ['late', 'After a late night', l => bedOf(l) != null && bedOf(l) >= LATE, l => bedOf(l) != null && bedOf(l) < LATE],
    ['short', 'After short sleep', l => l.sleep != null && l.sleep < 6.5, l => l.sleep >= 7],
    ['alc', 'After alcohol', l => (l.disrupt || []).includes('Alcohol'), l => !!l.symptoms && !(l.disrupt || []).includes('Alcohol')],
    ['stress', 'After a very stressful day', l => l.stress >= 4, l => l.stress && l.stress <= 2],
    ['sugar', 'After a sugary day', l => (l.eat || []).includes('Lots of sugar'), l => !!l.eat && !(l.eat || []).includes('Lots of sugar')],
  ];
  for (const [id, t, yes, no] of flags) {
    const a = [], b = [];
    for (const k of keys) {
      const nk = ctx.iso(ctx.addDays(ctx.parseISO(k), 1)), nl = ctx.logs[nk]; if (!nl || !nl.symptoms) continue;
      const di = infoOf(nk); if (!di) continue;
      const d = symLoad(nl, ctx.goodFeel) - (LOAD_PRIOR[slot(di)] ?? 1); // remove the phase effect
      if (yes(ctx.logs[k])) a.push(d); else if (no(ctx.logs[k])) b.push(d);
    }
    if (a.length >= 4 && b.length >= 4) { const diff = avg(a) - avg(b); if (diff >= .6) rows.push({ id, t: `${t}, you log more symptoms the next day`, diff }); }
  }
  return rows.sort((x, y) => y.diff - x.diff).slice(0, 3);
}

export const scoreWord = p => p >= 85 ? 'Thriving' : p >= 72 ? 'In balance' : p >= 58 ? 'Finding balance' : p >= 45 ? 'Needs care' : 'Off balance';
// the single best next step for her weakest pillar
export const NEXT_STEP = {
  sleep: 'Aim to be asleep before midnight, and get 10 minutes of morning daylight.',
  nourish: 'Start with protein at breakfast and keep water close all day.',
  move: 'Move the way your phase likes: gentle on your period, stronger in the first half.',
  calm: 'Five slow breaths with a long exhale, twice a day. Your hormones notice.',
  cycle: 'Keep logging how you feel. Your pattern shows what helps you most.',
};

// Egg release confirmed by Apple Watch wrist temperature: after it, temperature stays about 0.2 °C higher until the period.
// Takes her last complete cycle: the first day the 3-day average sits 0.2 °C above the 6 days before it.
export function lutealFromTemp(hk, periods, C) {
  if (!hk || !periods || periods.length < 2) return null;
  const a = periods[periods.length - 2].start, b = periods[periods.length - 1].start, L = C.diffDays(b, a);
  if (L < 20 || L > 45) return null;
  const t = Array.from({ length: L }, (_, i) => hk[C.iso(C.addDays(a, i))]?.wt ?? null);
  if (t.filter(x => x != null).length < L * .6) return null;
  const m = (i, j) => avg(t.slice(i, j));
  for (let i = 8; i <= L - 5; i++) { const pre = m(i - 6, i), post = m(i, i + 3); if (pre != null && post != null && post - pre >= .2) { const lu = L - i; return lu >= 9 && lu <= 18 ? lu : null; } } // first warm day is about a day after egg release (cycle day i), same count as cycle.js
  return null;
}
