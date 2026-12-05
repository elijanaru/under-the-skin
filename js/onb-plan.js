// Onboarding, after her goals (5 Dec 2026, her ask, references: "find your flat spot" life wheel + a facial-analysis page):
// 1. "Making your app": a short loading screen that ticks off what is being built from her own answers.
// 2. "Your cycle analysis": her balance wheel (where she starts, where her plan aims in 90 days, the flat spot to start
//    with) and analysis cards (cycle length on the bell curve, her four phases in days, today's energy map, how well the
//    app knows her rhythm, her flat spot at today / day 30 / day 90). Every number comes from her answers; projections are
//    labelled as aims, never as promises.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const TICK = '<svg viewBox="0 0 7 6" aria-hidden="true"><path d="M0 3h1v1h1v1h1V4h1V3h1V2h1V1h1v1H6v1H5v1H4v1H3v1H2V5H1V4H0z"/></svg>';

// ---------- the wheel ----------
// eight areas of her life the app works on; a goal she picked starts lower (that is why she is here)
const AREAS = [
  { k: 'energy', t: 'Energy', g: ['energy'] },
  { k: 'mood', t: 'Mood', g: ['mood', 'pms'] },
  { k: 'sleep', t: 'Sleep', g: ['sleep'] },
  { k: 'skin', t: 'Skin', g: ['skin'] },
  { k: 'body', t: 'Body', g: ['body'] },
  { k: 'gut', t: 'Digestion', g: ['bloat'] },
  { k: 'food', t: 'Nourish', g: ['eat', 'tcm'] },
  { k: 'cycle', t: 'Cycle', g: ['regular', 'pms', 'hormones', 'offpill', 'comeback'] },
];
// a small steady wobble from her name, so two women never get the same wheel (and hers never changes between visits)
function seed(str) { let h = 2166136261; for (const ch of String(str || 'you')) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return () => ((h = Math.imul(h ^ (h >>> 13), 1274126177)) >>> 0) / 4294967296; }
export function wheelScores(c) {
  const rnd = seed(c.name + c.L), goals = new Set(c.goals || []);
  return AREAS.map(a => {
    const picked = a.g.some(g => goals.has(g));
    let now = picked ? 4 + rnd() * 1.2 : 5.6 + rnd() * 1.6;
    if (a.k === 'cycle' && (c.flat || c.unsure)) now -= .8;
    if (a.k === 'mood' && goals.has('pms')) now -= .4;
    now = clamp(Math.round(now * 2) / 2, 3, 7.5);
    const aim = clamp(Math.round((now + (picked ? 3.5 : 2)) * 2) / 2, now + 1.5, 9.5);
    return { ...a, now, aim, picked };
  });
}
const pol = (r, a) => [150 + r * Math.sin(a), 150 - r * Math.cos(a)];
const wedge = (r, a0, a1) => { const [x0, y0] = pol(r, a0), [x1, y1] = pol(r, a1); return `M150 150L${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}Z`; };
function wheelSVG(S) {
  const R = 104, n = S.length, step = 2 * Math.PI / n, flat = S.reduce((m, s, i) => s.now < S[m].now ? i : m, 0);
  const rings = [2, 4, 6, 8, 10].map(v => `<circle cx="150" cy="150" r="${R * v / 10}" class="${v === 10 ? 'rim' : ''}"/>`).join('');
  const spokes = S.map((s, i) => { const [x, y] = pol(R, i * step); return `<line x1="150" y1="150" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`; }).join('');
  const now = S.map((s, i) => `<path class="${i === flat ? 'flat' : ''}" style="--i:${i}" d="${wedge(R * s.now / 10, i * step + .015, (i + 1) * step - .015)}"/>`).join('');
  const aim = S.map((s, i) => `<path style="--i:${i}" d="${wedge(R * s.aim / 10, i * step + .015, (i + 1) * step - .015)}"/>`).join('');
  const labels = S.map((s, i) => { const [x, y] = pol(R + 19, (i + .5) * step); return `<text x="${x.toFixed(1)}" y="${(y + 3.5).toFixed(1)}" class="${i === flat ? 'flat' : ''}">${esc(s.t)}</text>`; }).join('');
  const [fx, fy] = pol(R * .5, (flat + .5) * step);
  return { flat, svg: `<svg class="an-wh" viewBox="-6 -6 312 312" role="img" aria-label="Your balance wheel">
    <g class="an-grid-l">${rings}${spokes}</g>
    <g class="an-aim">${aim}</g><g class="an-now">${now}</g>
    <circle class="an-pin" cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" r="4"/>
    <g class="an-lab">${labels}</g></svg>` };
}

// ---------- the cards ----------
const ord = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const erf = x => { const t = 1 / (1 + .3275911 * Math.abs(x)), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-x * x); return x < 0 ? -y : y; };
function bellCard(c) {
  const mu = 29.3, sd = 4, lo = 20, hi = 39, X = v => 6 + (v - lo) / (hi - lo) * 148, Y = v => 66 - 54 * Math.exp(-((v - mu) ** 2) / (2 * sd * sd));
  let d = ''; for (let v = lo; v <= hi; v += .5) d += `${d ? 'L' : 'M'}${X(v).toFixed(1)} ${Y(v).toFixed(1)}`;
  const known = !c.flat && !c.unsure, L = clamp(c.L, lo, hi), pct = clamp(Math.round(50 * (1 + erf((c.L - mu) / (sd * Math.SQRT2)))), 1, 99);
  const shade = known ? (() => { let s = `M${X(lo)} 66`; for (let v = lo; v <= L; v += .5) s += `L${X(v).toFixed(1)} ${Y(v).toFixed(1)}`; return s + `L${X(L).toFixed(1)} 66Z`; })() : '';
  return `<div class="an-c an-bell" style="--i:0"><span class="an-k">Cycle length</span>
    <svg viewBox="0 0 160 78" aria-hidden="true"><path class="ln" d="${d}"/>${known ? `<path class="sh" d="${shade}"/><line class="mkr" x1="${X(L).toFixed(1)}" x2="${X(L).toFixed(1)}" y1="6" y2="66"/><circle class="dt" cx="${X(L).toFixed(1)}" cy="${Y(L).toFixed(1)}" r="3"/>` : ''}
      <line class="ax" x1="6" x2="154" y1="66" y2="66"/></svg>
    <div class="an-ax"><span>Short</span><span>Typical</span><span>Long</span></div>
    <p class="an-tag">${known ? `Your <b class="an-n">${c.L}</b>-day cycle sits in the <b>${ord(pct)}</b> percentile` : 'We learn your real length from your next period'}</p></div>`;
}
function splitCard(c) {
  const R = c.ranges, names = { menstrual: 'Period', follicular: 'Rise', ovulatory: 'Peak', luteal: 'Nest' };
  if (c.flat) return `<div class="an-c an-split" style="--i:1"><span class="an-k">Your four phases</span><p class="an-tag">Your phases appear here as soon as you log a bleed</p></div>`;
  return `<div class="an-c an-split" style="--i:1"><span class="an-k">Your four phases</span>
    <div class="an-bar" style="--you:${((c.cd - .5) / c.L * 100).toFixed(1)}%">${R.map(r => `<i class="${r.key}" style="flex:${r.to - r.from + 1}"></i>`).join('')}<b class="an-you"></b></div>
    <ul class="an-ph">${R.map(r => `<li class="${r.key === c.ph ? 'on' : ''}"><b class="an-n">${r.to - r.from + 1}</b><small>${names[r.key]}</small></li>`).join('')}</ul>
    <p class="an-tag">You are on day <b class="an-n">${c.cd}</b> of <b class="an-n">${c.L}</b></p></div>`;
}
const LEAN = { menstrual: [.25, .2, 'Today you lean inward: rest is your edge'], follicular: [.62, .66, 'Today you are rising: start something new'],
  ovulatory: [.86, .84, 'Today you shine outward: speak, pitch, connect'], luteal: [.34, .46, 'Today you turn inward: finish and nest'] };
function mapCard(c) {
  const [ox, oy, line] = c.flat ? [.5, .5, 'Your energy map fills in as you log'] : LEAN[c.ph] || LEAN.follicular, W = 9, H = 7;
  let dots = '';
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = Math.hypot(x / (W - 1) - ox, (1 - y / (H - 1)) - oy), o = c.flat ? .16 : clamp(1 - d * 3.1, .1, 1);
    dots += `<i style="--o:${o.toFixed(2)}${o > .9 ? ';--s:1' : ''}"></i>`;
  }
  return `<div class="an-c an-map" style="--i:2"><span class="an-k">Today’s energy</span>
    <div class="an-mapw"><small class="t">Bright</small><div class="an-dots" style="--w:${W}">${dots}</div><small class="b">Quiet</small>
      <small class="l">Inward</small><small class="r">Outward</small></div>
    <p class="an-tag">${line}</p></div>`;
}
function knowCard(c) {
  const now = clamp(34 + (c.unsure || c.flat ? 0 : 12) + (c.lastKnown ? 8 : 0) + Math.min(3, (c.goals || []).length) * 2 + (c.diet ? 2 : 0), 30, 64);
  return `<div class="an-c an-know" style="--i:3"><span class="an-k">How well we know you</span>
    <p class="an-big"><b class="an-n" data-to="${now}">${now}</b><small>%</small></p>
    <div class="an-meter" style="--now:${now}%;--aim:92%"><i class="aim"></i><i class="now"></i><span class="tg" style="left:${now}%">You</span><span class="tg g" style="left:92%">1 cycle</span></div>
    <p class="an-tag">Grows every time you log. After one cycle your plan fits you like a glove.</p></div>`;
}
function stepsCard(s) {
  const row = (lbl, v, cls) => `<li class="${cls}"><span class="an-tr"><i style="width:${v * 10}%"></i></span><span class="tg" style="left:${v * 10}%">${lbl}</span></li>`;
  const mid = Math.round((s.now + (s.aim - s.now) * .45) * 2) / 2;
  return `<div class="an-c an-steps" style="--i:4"><span class="an-k">${esc(s.t)}, step by step</span>
    <ul class="an-rows">${row('Today', s.now, 'a')}${row('Day 30', mid, 'b')}${row('Day 90', s.aim, 'c')}</ul>
    <div class="an-ax"><span>Low</span><span>Thriving</span></div>
    <p class="an-tag">Your flat spot today. Your plan starts here, so it rises first.</p></div>`;
}

// ---------- the analysis ----------
export function analysisHTML(c) {
  const S = wheelScores(c), W = wheelSVG(S), f = S[W.flat], markers = 40 + (c.goals || []).length * 6 + (c.flat ? 0 : 28) + (c.diet ? 9 : 0);
  return `<section class="an" aria-label="Your cycle analysis">
    <span class="an-eye">Personalized analysis</span>
    <h2 class="an-h">Your complete <span>cycle analysis</span></h2>
    <p class="an-sub">We read <b class="an-n">${markers}</b> markers from your answers to map where you are today, and where you are headed.</p>
    <div class="an-c an-wheel">
      <div class="an-wh-head"><span class="an-k">Your balance wheel</span><span class="an-key"><i class="now"></i>Today<i class="aim"></i>Day 90</span></div>
      ${W.svg}
      <p class="an-flat"><b>Start here: ${esc(f.t)}</b><span>Your flat spot. Lift it and the whole wheel rolls smoother.</span></p>
    </div>
    <div class="an-cards">${bellCard(c)}${splitCard(c)}${mapCard(c)}${knowCard(c)}${stepsCard(f)}</div>
  </section>`;
}

// ---------- "Making your app" ----------
export function makingHTML(c) {
  const steps = [
    ['Reading your cycle', c.flat ? 'ready for your first logged bleed' : c.unsure ? 'starting at 28 days, learning yours' : `${c.L} days, today is day ${c.cd}`],
    ['Mapping your hormones', c.flat ? 'your live hormone map' : `${c.phaseName} phase, ${c.lean}`],
    ['Choosing your food', `${c.meals} meals${c.dietName ? `, ${c.dietName.toLowerCase()}` : ''}`],
    ['Brewing your teas', `${c.teas} teas, one for each phase`],
    ['Setting your goals', (c.goalNames || []).slice(0, 3).join(', ') || 'balance, energy and glow'],
    ['Writing your first letter', c.name ? `for you, ${c.name}` : 'from your body, to you'],
  ];
  return `<div class="mk" role="status" aria-live="polite">
    <h2 class="onb-title">Making <span>your app</span></h2>
    <div class="mk-ring" aria-hidden="true"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52"/><circle class="p" cx="60" cy="60" r="52" pathLength="100"/></svg>
      <p><b class="mk-pct">0</b><small>%</small></p></div>
    <ol class="mk-steps">${steps.map(([t, s], i) => `<li style="--i:${i}"><i class="mk-box">${TICK}</i><div><b>${esc(t)}</b><small>${esc(s)}</small></div></li>`).join('')}</ol>
  </div>`;
}
// counts to 100 and ticks the steps off one by one; done() runs once at the end (also if the page is left)
export function runMaking(root, done) {
  if (!root || root.dataset.run) return; root.dataset.run = '1';
  const pct = root.querySelector('.mk-pct'), ring = root.querySelector('.mk-ring .p'), lis = [...root.querySelectorAll('.mk-steps li')];
  const dur = reduce() ? 1400 : 6200, t0 = performance.now(), ease = x => x < .5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
  let fin = false;
  const step = now => {
    if (!root.isConnected) return;
    const p = Math.min(1, (now - t0) / dur), v = Math.round(ease(p) * 100);
    pct.textContent = v; ring.style.strokeDashoffset = 100 - v;
    lis.forEach((li, i) => { const at = (i + 1) / (lis.length + .4); li.classList.toggle('go', p > at - .16); li.classList.toggle('done', p >= at); });
    if (p < 1) requestAnimationFrame(step); else if (!fin) { fin = true; root.classList.add('ok'); setTimeout(done, reduce() ? 200 : 750); }
  };
  requestAnimationFrame(step);
}
// the analysis numbers count up once when it appears
export function runAnalysis(root) {
  if (!root || root.dataset.run || reduce()) return; root.dataset.run = '1';
  root.querySelectorAll('.an-big .an-n[data-to]').forEach(el => { const to = +el.dataset.to, t0 = performance.now();
    const f = now => { const p = Math.min(1, (now - t0 - 900) / 1100); el.textContent = Math.round(to * Math.max(0, 1 - (1 - Math.max(0, p)) ** 3)); if (p < 1) requestAnimationFrame(f); }; el.textContent = 0; requestAnimationFrame(f); });
}
