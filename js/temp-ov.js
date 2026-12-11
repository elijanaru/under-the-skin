// Egg release confirmed by temperature (11 Dec 2026, her ask: "connect it with Apple Watch").
// After egg release, progesterone lifts resting body temperature by about 0.2 to 0.5 °C until the next period.
// The classic "three over six" rule (fertility awareness methods): three days in a row warmer than all of the six days
// before them, the third clearly warmer, confirm that egg release has happened. Egg release is taken as the last cool day,
// the day before the first warm day. Apple Watch wrist temperature is noisier than a thermometer under the tongue, so
// for it the rule compares averages and asks for a clear, held rise.
// Pure functions: t is an array indexed by cycle day (t[1] = day 1), with null where she has no reading.

const avg = a => a.reduce((s, v) => s + v, 0) / a.length;

// first warm cycle day, or null. kind: 'bbt' (thermometer) or 'wt' (Apple Watch). from: earliest day a shift may start.
export function firstWarmDay(t, kind, from) {
  const n = t.length - 1;
  for (let i = Math.max(from, 7); i <= n - 2; i++) {
    if (t[i] == null) continue;
    const pre = t.slice(Math.max(1, i - 6), i).filter(v => v != null);
    // the first warm day and the next readings after it (one missed night is allowed inside the run)
    const run = []; for (let j = i; j <= Math.min(n, i + 4) && run.length < 4; j++) if (t[j] != null) run.push(t[j]);
    if (pre.length < 4 || run.length < 3) continue;
    const post = run.slice(0, 3), cover = Math.max(...pre), base = avg(pre), fourth = run[3];
    if (kind === 'bbt') {
      // three over six: three readings above the highest of the six before, the third at least 0.2 °C above it,
      // or, when the third is not that high, a fourth reading above it too
      if (post.every(v => v > cover) && (post[2] >= cover + 0.2 || (fourth != null && fourth > cover && avg(run) >= cover + 0.1))) return { day: i, cover, base };
    } else {
      // wrist: three readings averaging at least 0.2 °C over the six before, each above that average,
      // and the warmth holds (the next reading, if there is one, stays above the old average too)
      if (avg(post) - base >= 0.2 && post.every(v => v > base + 0.05) && (fourth == null || fourth > base + 0.05)) return { day: i, cover: base + 0.1, base };
    }
  }
  return null;
}

// One cycle's temperature reading from her Health days. hk: { 'YYYY-MM-DD': { wt, bbt } }; days: list of ISO dates for
// cycle days 1..n. A thermometer wins when she has enough of those readings, otherwise the watch.
export function cycleTemps(hk, days) {
  const pick = k => [null, ...days.map(d => { const v = hk?.[d]?.[k]; return typeof v === 'number' && Number.isFinite(v) ? v : null; })];
  const bbt = pick('bbt'), wt = pick('wt'), cnt = a => a.filter(v => v != null).length;
  if (cnt(bbt) >= 10 && cnt(bbt) >= cnt(wt) * .6) return { kind: 'bbt', t: bbt };
  if (cnt(wt) >= 8) return { kind: 'wt', t: wt };
  return null;
}

// Egg release for one cycle from temperature (confirmed) or a positive LH test (expected the next day).
// Returns { cd, how: 'temp'|'lh', kind, warm, t } or null. P: her period length (a shift never starts inside it).
export function ovFromHealth(hk, days, P) {
  if (!hk || !days.length) return null;
  const T = cycleTemps(hk, days);
  if (T) {
    const w = firstWarmDay(T.t, T.kind, P + 3);
    if (w) return { cd: w.day - 1, how: 'temp', kind: T.kind, warm: w.day, cover: w.cover, t: T.t };
  }
  // a positive LH test: the surge comes about a day before egg release (first positive day of the cycle)
  for (let i = P + 2; i <= days.length; i++) if (hk[days[i - 1]]?.lh === 1) return { cd: i + 1, how: 'lh', t: T ? T.t : null, kind: T?.kind };
  return null;
}
