// Onboarding, after her goals (5 Dec 2026, her asks):
// 1. "Making your app": a cute watering can waters a little pot, a sprout grows, buds and blooms into her pink lotus while
//    the app is built from her answers (status lines say what is being made, a progress bar counts to 100).
// 2. "Your glow-up forecast": one simple before/after. Grey is her today, pink is her on day 90 with her plan, on a radar
//    of eight areas; a slider (it plays once by itself) morphs one into the other and her glow score counts up. Then her
//    three biggest glow-ups. Every "today" comes from her answers; day 90 is shown as her plan's aim.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- her areas ----------
const AREAS = [
  { k: 'energy', t: 'Energy', e: '⚡', g: ['energy'], w: 'steady energy, no afternoon crash' },
  { k: 'mood', t: 'Mood', e: '☁️', g: ['mood', 'pms'], w: 'calmer, kinder days' },
  { k: 'sleep', t: 'Sleep', e: '🌙', g: ['sleep'], w: 'deeper, easier sleep' },
  { k: 'skin', t: 'Skin', e: '✨', g: ['skin'], w: 'clearer, calmer skin' },
  { k: 'body', t: 'Body', e: '💪', g: ['body'], w: 'toned with your cycle' },
  { k: 'gut', t: 'Digestion', e: '🫧', g: ['bloat'], w: 'less bloating' },
  { k: 'food', t: 'Nourish', e: '🥗', g: ['eat', 'tcm'], w: 'meals that love you back' },
  { k: 'cycle', t: 'Cycle', e: '🌸', g: ['regular', 'pms', 'hormones', 'offpill', 'comeback'], w: 'a cycle you can read' },
];
// a small steady wobble from her name, so two women never get the same chart (and hers never changes between visits)
function seed(str) { let h = 2166136261; for (const ch of String(str || 'you')) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return () => ((h = Math.imul(h ^ (h >>> 13), 1274126177)) >>> 0) / 4294967296; }
export function areaScores(c) {
  const rnd = seed(c.name + c.L), goals = new Set(c.goals || []);
  return AREAS.map(a => {
    const picked = a.g.some(g => goals.has(g));
    let now = picked ? 3.6 + rnd() * 1.2 : 5 + rnd() * 1.6;
    if (a.k === 'cycle' && (c.flat || c.unsure)) now -= .8;
    if (a.k === 'mood' && goals.has('pms')) now -= .4;
    now = clamp(Math.round(now * 2) / 2, 3, 7);
    const aim = clamp(Math.round((now + (picked ? 4.5 : 3)) * 2) / 2, now + 2, 9.5);
    return { ...a, now, aim, picked };
  });
}

// ---------- the glow-up forecast ----------
const CX = 160, CY = 150, R = 96;
const pt = (i, n, v) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n, r = R * v / 10; return [CX + r * Math.cos(a), CY + r * Math.sin(a)]; };
const poly = (S, t) => S.map((s, i) => pt(i, S.length, s.now + (s.aim - s.now) * t).map(x => x.toFixed(1)).join(',')).join(' ');
const score = (S, t) => Math.round(S.reduce((a, s) => a + s.now + (s.aim - s.now) * t, 0) / S.length * 10);
function radar(S) {
  const n = S.length, rings = [2.5, 5, 7.5, 10].map(v => `<polygon class="ring" points="${S.map((_, i) => pt(i, n, v).join(',')).join(' ')}"/>`).join('');
  const axes = S.map((_, i) => { const [x, y] = pt(i, n, 10); return `<line x1="${CX}" y1="${CY}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`; }).join('');
  const labels = S.map((s, i) => { const [x, y] = pt(i, n, 12.6); return `<g class="lb" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><text class="em" y="-3">${s.e}</text><text y="11">${esc(s.t)}</text></g>`; }).join('');
  const dots = S.map((s, i) => { const [x, y] = pt(i, n, s.now); return `<circle class="gf-dot" data-i="${i}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.6"/>`; }).join('');
  return `<svg class="gf-radar" viewBox="0 0 320 300" role="img" aria-label="Your areas today in grey and on day 90 in pink">
    <defs><linearGradient id="gfG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9fc2"/><stop offset=".55" stop-color="#ffb59a"/><stop offset="1" stop-color="#c9a8ff"/></linearGradient>
      <radialGradient id="gfBg"><stop offset="0" stop-color="#fff4f8"/><stop offset="1" stop-color="#fde6ef"/></radialGradient></defs>
    <polygon class="bg" points="${S.map((_, i) => pt(i, n, 10).join(',')).join(' ')}" fill="url(#gfBg)"/>
    <g class="grid">${rings}${axes}</g>
    <polygon class="gf-today" points="${poly(S, 0)}"/>
    <polygon class="gf-you" points="${poly(S, 0)}" fill="url(#gfG)" style="opacity:0"/>
    <polygon class="gf-line" points="${poly(S, 0)}"/>
    <g class="gf-dots">${dots}</g>
    <g class="gf-lbs">${labels}</g></svg>`;
}
// 13 Dec 2026 (her ask: "more benefits she actually needs, not just food; what she ticked, personalised: pregnant,
// Chinese medicine..."): one tile per thing she asked for, most important first (trying for a baby, coming off the pill,
// then her goals in the order she cares about most), up to six. Each chip is a real number or day from her answers.
const GOAL_ORDER = ['pms', 'tcm', 'regular', 'skin', 'energy', 'body', 'bloat', 'hormones', 'eat', 'mood', 'sleep'];
function benefit(k, c) {
  const r = key => (c.ranges || []).find(x => x.key === key), fol = r('follicular'), ov = r('ovulatory'), lut = r('luteal'), L = c.L;
  const days = !c.flat && fol && ov && lut, hi = days ? `Days ${fol.from}–${ov.to}` : 'Daily', lo = days ? `Days ${Math.max(lut.from, L - 5)}–${L}` : 'Daily';
  const next = c.flat || c.unsure ? 'Learns yours' : `Next: ${c.nextMon.charAt(0) + c.nextMon.slice(1).toLowerCase()} ${c.nextDay}`;
  return {
    conceive: ['🥚', 'Your best days to try', c.fert ? c.fert.label : 'From your 1st period', '#fff3d9'],
    offpill: ['🌱', c.offPill === 'think' ? 'Off the pill, if you choose' : 'Off the pill, step by step', '3 months', '#e9f7ef'],
    pms: ['🌷', 'Gentler PMS & cramps', lo, '#ffeef3'],
    tcm: ['🍵', 'Chinese medicine for your phase', c.organ ? `${c.organ} care` : 'Teas & points', '#f1ecff'],
    regular: ['🗓️', 'Your period, predicted', next, '#ffeef3'],
    skin: ['💧', 'Clearer skin', '4 phases', '#eaf4ff'],
    energy: ['⚡', 'Your big days, marked', hi, '#fff4d6'],
    body: ['💪', 'Move with your energy', 'Lift & walk', '#e9f7ef'],
    bloat: ['🫧', 'A happier belly', 'Warm meals', '#eaf6fb'],
    hormones: ['🧬', 'Your live hormone map', 'Day by day', '#ece6ff'],
    eat: ['🥗', 'Meals for your phase', `${c.meals} meals`, '#eef8e6'],
    mood: ['💌', 'A letter every morning', 'Daily', '#eef0ff'],
    sleep: ['🌙', 'Deeper sleep', '1 tap', '#e9efff'],
  }[k];
}
export function glowUpsHTML(c) {
  const goals = new Set(c.goals || []), keys = [];
  if (c.purpose === 'conceive') keys.push('conceive');
  if (c.offPill) keys.push('offpill');
  GOAL_ORDER.forEach(k => goals.has(k) && keys.push(k));
  for (const k of ['regular', 'energy', 'mood']) if (keys.length < 3 && !keys.includes(k)) keys.push(k); // she ticked little: the basics
  const T = keys.slice(0, 6).map(k => ({ k, b: benefit(k, c) })).filter(t => t.b), n = T.length;
  return `<section class="gf gf-only" aria-label="What your plan does for you">
    <div class="gf-card gw">
      <small class="gw-eye">made from your answers</small>
      <h3 class="gw-h">What’s waiting for <em>you</em></h3>
      <ul class="gw-tiles gw-n${n}">${T.map(({ k, b: [e, t, chip, tint] }, i) =>
        `<li class="gw-${k}" style="--i:${i % 3};--t:${tint}"><span class="gw-ic">${e}</span><b>${esc(t)}</b><span class="gw-chip">${esc(chip)}</span></li>`).join('')}</ul>
      <div class="gw-nums"><span><b>${c.meals}</b><small>recipes</small></span><span><b>${c.teas}</b><small>teas</small></span><span><b>${c.L}</b><small>days mapped</small></span></div>
    </div>
  </section>`;
}
export function analysisHTML(c) {
  const S = areaScores(c), top = [...S].sort((a, b) => (b.aim - b.now) / b.now - (a.aim - a.now) / a.now).slice(0, 3);
  return `<section class="gf" aria-label="Your glow-up forecast" data-s='${esc(JSON.stringify(S.map(s => [s.now, s.aim])))}'>
    <span class="gf-eye">✿ your glow-up forecast ✿</span>
    <h2 class="gf-h">${c.name ? `${esc(c.name)}, this` : 'This'} is you <em>with Underskin</em></h2>
    <div class="gf-card">
      <div class="gf-score"><span class="gf-lbl">Glow score</span><b class="gf-num">${score(S, 0)}</b><span class="gf-was">today <b>${score(S, 0)}</b></span></div>
      ${radar(S)}
      <div class="gf-key"><span><i class="g"></i>You today</span><span><i class="p"></i>You on day 90</span></div>
      <label class="gf-slide"><span class="gf-end">Today</span>
        <input class="gf-range" type="range" min="0" max="100" value="0" aria-label="Slide from today to day 90">
        <span class="gf-end p">Day 90 ✿</span></label>
      <p class="gf-hint">Slide to see your glow-up</p>
    </div>
  </section>`;
}
// the slider morphs grey today into pink day 90; it plays once by itself when the page appears
export function runAnalysis(root) {
  if (!root || root.dataset.run) return; root.dataset.run = '1';
  let S; try { S = JSON.parse(root.dataset.s).map(([now, aim]) => ({ now, aim })); } catch { return; }
  const you = root.querySelector('.gf-you'), line = root.querySelector('.gf-line'), dots = [...root.querySelectorAll('.gf-dot')], num = root.querySelector('.gf-num'),
    range = root.querySelector('.gf-range'), card = root.querySelector('.gf-card');
  const set = t => { const p = poly(S, t); you.setAttribute('points', p); line.setAttribute('points', p); you.style.opacity = (.25 + .75 * t).toFixed(2);
    line.style.stroke = t > .5 ? '#ec6f9c' : '#a7a6b4'; card.style.setProperty('--t', t.toFixed(3)); card.classList.toggle('glow', t > .98);
    dots.forEach((d, i) => { const [x, y] = pt(i, S.length, S[i].now + (S[i].aim - S[i].now) * t); d.setAttribute('cx', x.toFixed(1)); d.setAttribute('cy', y.toFixed(1)); });
    num.textContent = score(S, t); range.value = Math.round(t * 100); };
  let raf = 0, user = false;
  range.addEventListener('input', () => { user = true; cancelAnimationFrame(raf); set(range.value / 100); });
  if (reduce()) { set(1); return; }
  set(0);
  setTimeout(() => { if (user || !root.isConnected) return; const t0 = performance.now(), dur = 2400, ease = x => x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
    const f = now => { if (user || !root.isConnected) return; const p = Math.min(1, (now - t0) / dur); set(ease(p)); if (p < 1) raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f); }, 1100);
}

// ---------- "Making your app": water → sprout → bud → lotus ----------
const CAN = `<g class="mk-can"><g class="mk-can-in">
    <path class="cb" d="M150 40 h44 a6 6 0 0 1 6 6 v34 a10 10 0 0 1 -10 10 h-36 a10 10 0 0 1 -10 -10 v-34 a6 6 0 0 1 6 -6z"/>
    <path class="ch" d="M158 40 c0 -20 34 -20 34 0" fill="none"/>
    <path class="cs" d="M146 66 L112 52 l-4 -8 l10 -3 l3 6 l29 9z"/>
    <ellipse class="cr" cx="113" cy="46" rx="6" ry="9" transform="rotate(-25 113 46)"/>
    <path class="cbl" d="M156 54 h30"/><circle class="ce" cx="166" cy="64" r="2.2"/><circle class="ce" cx="182" cy="64" r="2.2"/>
    <path class="cm" d="M170 70 q4 4 8 0" fill="none"/><ellipse class="ck" cx="160" cy="71" rx="4" ry="2.5"/><ellipse class="ck" cx="188" cy="71" rx="4" ry="2.5"/>
  </g></g>`;
const DROPS = [0, 1, 2, 3, 4, 5].map(i => `<path class="mk-drop" style="--i:${i};--x:${[-8, 2, -2, 8, -5, 5][i]}px" d="M110 58 q-3 5 0 7 q3 -2 0 -7z"/>`).join('');
const SPARK = [[70, 64], [176, 112], [84, 132], [160, 52], [118, 40]].map(([x, y], i) => `<path class="mk-spark" style="--i:${i}" transform="translate(${x} ${y})" d="M0 -7 Q1 -1 7 0 Q1 1 0 7 Q-1 1 -7 0 Q-1 -1 0 -7z"/>`).join('');
function plantSVG() {
  return `<svg class="mk-art" viewBox="0 0 240 240" aria-hidden="true">
    <ellipse class="mk-sh" cx="118" cy="226" rx="48" ry="6"/>
    ${SPARK}
    <g class="mk-plant">
      <path class="mk-stem" d="M118 186 C116 168 122 150 118 128 C116 116 118 108 118 100" pathLength="100"/>
      <path class="mk-leaf l" d="M118 160 C104 150 92 154 88 162 C98 168 110 166 118 160z"/>
      <path class="mk-leaf r" d="M119 146 C132 134 146 136 150 144 C140 152 128 152 119 146z"/>
      <ellipse class="mk-bud" cx="118" cy="98" rx="9" ry="13"/>
      <image class="mk-lotus" href="images/lotus-logo.webp" x="78" y="56" width="80" height="80"/>
    </g>
    <g class="mk-pot">
      <path class="pt" d="M84 186 h68 l-8 40 h-52z"/><rect class="pr" x="80" y="178" width="76" height="12" rx="6"/>
      <ellipse class="ps" cx="118" cy="180" rx="32" ry="4"/>
      <g class="pf"><path class="pe c" d="M104 204 q3 -3 6 0 M126 204 q3 -3 6 0" fill="none"/><path class="pe o" d="M104 202 q3 4 6 0 M126 202 q3 4 6 0" fill="none"/>
        <ellipse class="pk" cx="100" cy="210" rx="4.5" ry="2.6"/><ellipse class="pk" cx="136" cy="210" rx="4.5" ry="2.6"/><path class="pm" d="M114 209 q4 4 8 0" fill="none"/></g>
    </g>
    <g class="mk-drops">${DROPS}</g>
    ${CAN}
  </svg>`;
}
// 6 Dec 2026 (her ask: more contrast, real and professional, still cute): one pearl card on the photo with dark ink,
// the little plant growing inside, a thin progress bar and a setup checklist that ticks off what is being made from her answers.
export function makingHTML(c) {
  const steps = [
    [0, '🌱', 'Your cycle', c.flat ? 'ready for your first logged bleed' : c.unsure ? 'starts at 28 days, then learns yours' : `${c.L} days · today is day ${c.cd}`],
    [17, '🧬', 'Your hormones', c.flat ? 'your live hormone map' : `${c.phaseName} phase · ${c.lean}`],
    [34, '🥗', 'Your meals', `${c.meals} recipes${c.dietName ? ` · ${c.dietName.toLowerCase()}` : ''}`],
    [50, '🍵', 'Your teas', `${c.teas} teas for each phase`],
    [66, '🎯', 'Your goals', (c.goalNames || []).slice(0, 2).join(' · ') || 'your plan'],
    [82, '💌', 'Your first letter', 'from your body, to you'],
  ];
  return `<div class="mk" role="status" aria-live="polite">
    <div class="mk-card">
      <div class="mk-stage">${plantSVG()}</div>
      <h2 class="onb-title">Making <span>your app</span></h2>
      <p class="mk-sub">Just for you, ${esc(c.name || 'lovely')}</p>
      <div class="mk-prog"><div class="mk-bar"><i></i></div><b class="mk-pct">0%</b></div>
      <ul class="mk-list">${steps.map(([at, e, t, d], i) => `<li data-at="${at}" data-end="${steps[i + 1] ? steps[i + 1][0] : 98}"><span class="mk-ic">${e}</span><div><b>${esc(t)}</b><small>${esc(d)}</small></div><i class="mk-st" aria-hidden="true"></i></li>`).join('')}</ul>
    </div>
  </div>`;
}
// grows the plant in step with the bar and ticks the checklist; done() runs once at the end
export function runMaking(root, done) {
  if (!root || root.dataset.run) return; root.dataset.run = '1';
  const pct = root.querySelector('.mk-pct'), bar = root.querySelector('.mk-bar'), sub = root.querySelector('.mk-sub'), rows = [...root.querySelectorAll('.mk-list li')];
  const STAGES = [[4, 'water'], [24, 'sprout'], [42, 'leaves'], [62, 'bud'], [86, 'bloom'], [99, 'ready']];
  const dur = reduce() ? 1600 : 7800, t0 = performance.now(), ease = x => 1 - Math.pow(1 - x, 1.7);
  let fin = false;
  const step = now => {
    if (!root.isConnected) return;
    const p = Math.min(1, (now - t0) / dur), v = Math.round(ease(p) * 100);
    pct.textContent = v + '%'; bar.style.setProperty('--p', v + '%');
    STAGES.forEach(([at, k]) => root.classList.toggle(k, v >= at));
    rows.forEach(li => { const on = v >= +li.dataset.at, ok = v >= +li.dataset.end; li.classList.toggle('on', on && !ok); li.classList.toggle('ok', ok); });
    if (v >= 100 && sub.dataset.done !== '1') { sub.dataset.done = '1'; sub.textContent = 'Your app is ready ✿'; }
    if (p < 1) requestAnimationFrame(step); else if (!fin) { fin = true; setTimeout(done, reduce() ? 300 : 1300); }
  };
  requestAnimationFrame(step);
}

// ---------- "Your blueprint" (her ask, 5 Dec 2026): super simple and playful, a taste of the app before she is in it ----------
// The patterns the best plan-reveal screens share (Flo's cycle forecast, Finch's cute companion, Noom's "you by day X"):
// one fact per card, her own numbers big, something to touch on every card, no paragraphs.
const PH = {
  menstrual: { n: 'Period', e: '🩸', c: '#f4a7bf', s: 'Rest is your superpower. Warm food, slow days.' },
  follicular: { n: 'Follicular', e: '🌱', c: '#a8d5a2', s: 'Energy rising. Start new things, try new plans.' },
  ovulatory: { n: 'Ovulation', e: '☀️', c: '#ffd27a', s: 'You glow. Talk, pitch, connect, be seen.' },
  luteal: { n: 'Luteal', e: '🌙', c: '#c8b5f0', s: 'Turn inward. Finish, nest, be gentle with you.' },
};
const MOODS = [[.75, '🤩', 'sparkly'], [.55, '😊', 'bright'], [.38, '🙂', 'steady'], [.22, '😌', 'soft'], [0, '🥱', 'cosy']];
// the five hormones on her live map: s = drawn height, so the two big ones lead and the rest stay simple lines underneath
const HORM = [
  { k: 'e', n: 'Estrogen', c: '#ff8fb3', s: 1, w: 'glow, mood and energy' },
  { k: 'p', n: 'Progesterone', c: '#a68be8', s: 1, w: 'calm, sleep and cosiness' },
  { k: 't', n: 'Testosterone', c: '#f0a04b', s: .5, w: 'drive, confidence and desire' },
  { k: 'lh', n: 'LH', c: '#4fbf9a', s: .9, w: 'the spark that releases your egg' },
  { k: 'fsh', n: 'FSH', c: '#6fa8e0', s: .55, w: 'wakes up a new egg' },
];
const lvl = r => r < .2 ? 'low' : r < .45 ? 'moderate' : r < .8 ? 'high' : 'at its peak';
const hy = (v, k) => 78 - v * HORM[k].s * 66;
// a soft wave through the daily points (Catmull-Rom as cubic curves), so the hormones flow instead of zig-zag
const smooth = P => P.map((p, i) => { if (!i) return `M${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  const a = P[i - 2] || P[i - 1], b = P[i - 1], d = P[i + 1] || p, f = x => x.toFixed(1);
  return `C${f(b[0] + (p[0] - a[0]) / 6)} ${f(b[1] + (p[1] - a[1]) / 6)} ${f(p[0] - (d[0] - b[0]) / 6)} ${f(p[1] - (d[1] - b[1]) / 6)} ${f(p[0])} ${f(p[1])}`; }).join('');
// 13 Dec 2026 (her ask: "show if fertile, and this graph thing more creative, whimsical and cute"): her cycle as a soft wavy
// ribbon in the four phase colours, a little sticker under each phase, her fertile days as a sparkly band with a tiny egg on
// egg day, and "today" as a pearl pin with a lotus in it. Trying for a baby: the fertile days are the star ("best days to try").
const RW = 300, WAVE = x => 21 + 4.2 * Math.sin(x / 300 * Math.PI * 2 * 3.5);
function ribbon(c) {
  const L = c.L, x = d => 8 + (d - .5) / L * (RW - 16), f = c.fert, star = c.purpose === 'conceive';
  const seg = (a, b) => { const pts = []; for (let X = a; X <= b + .01; X += 2.5) pts.push(`${X.toFixed(1)} ${WAVE(X).toFixed(2)}`); return 'M' + pts.join(' L'); };
  const parts = c.ranges.map(r => `<path class="rb-ph" d="${seg(x(r.from - .5) + 3, x(r.to + .5) - 3)}" stroke="${PH[r.key].c}"/>`).join('');
  const icons = c.ranges.map(r => `<text class="rb-ic" x="${x((r.from + r.to) / 2).toFixed(1)}" y="45">${PH[r.key].e}</text>`).join('');
  let band = '';
  if (f) {
    const a = x(f.fs - .5), b = x(f.fe + .5), ex = x(f.ov), ey = WAVE(ex) - 7.5;
    const sp = [[a + 4, 6], [(a + b) / 2 - 6, 4.5], [b - 5, 7.5], [a + (b - a) * .3, 35.5]].map(([sx, sy], i) =>
      `<path class="rb-sp" style="--i:${i}" d="M${sx.toFixed(1)} ${sy - 3.4}Q${sx.toFixed(1)} ${sy} ${(sx + 3.4).toFixed(1)} ${sy}Q${sx.toFixed(1)} ${sy} ${sx.toFixed(1)} ${sy + 3.4}Q${sx.toFixed(1)} ${sy} ${(sx - 3.4).toFixed(1)} ${sy}Q${sx.toFixed(1)} ${sy} ${sx.toFixed(1)} ${sy - 3.4}Z"/>`).join('');
    band = `<rect class="rb-band${star ? ' star' : ''}" x="${a.toFixed(1)}" y="5" width="${(b - a).toFixed(1)}" height="31" rx="12"/>${sp}
      <g class="rb-egg" style="transform-origin:${ex.toFixed(1)}px ${(ey + 7).toFixed(1)}px"><ellipse cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" rx="5.4" ry="7" fill="#fff8ea" stroke="#e3b45f" stroke-width="1.4"/>
        <ellipse cx="${(ex - 1.8).toFixed(1)}" cy="${(ey - 2.6).toFixed(1)}" rx="1.4" ry="2.2" fill="#fff"/><circle cx="${(ex - 2.4).toFixed(1)}" cy="${(ey + 2).toFixed(1)}" r="1.1" fill="#f6b3c8"/><circle cx="${(ex + 2.4).toFixed(1)}" cy="${(ey + 2).toFixed(1)}" r="1.1" fill="#f6b3c8"/></g>`;
  }
  const px = x(c.cd), py = WAVE(px);
  return `<svg class="phx-rb" viewBox="0 0 ${RW} 50" role="img" aria-label="Your cycle: day ${c.cd} of ${L}${f ? `, fertile days ${f.label}` : ''}">
    <defs><linearGradient id="rbF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".95"/><stop offset="1" stop-color="#ffc9dc" stop-opacity=".85"/></linearGradient></defs>
    ${band}<g class="rb-wave">${parts}</g>${icons}
    <g class="rb-pin" style="transform-origin:${px.toFixed(1)}px ${py.toFixed(1)}px"><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="8.6" fill="#fff" stroke="#23335a" stroke-width="2.4"/>
      <path d="M${px.toFixed(1)} ${(py - 4.6).toFixed(1)}c1.9 1.6 2.2 3.6 0 6c-2.2-2.4-1.9-4.4 0-6zM${(px - 1).toFixed(1)} ${(py + 1.6).toFixed(1)}c-1.6-.2-3.4-1.2-3.8-3.2c1.8-.1 3.2.6 3.8 1.6zM${(px + 1).toFixed(1)} ${(py + 1.6).toFixed(1)}c1.6-.2 3.4-1.2 3.8-3.2c-1.8-.1-3.2.6-3.8 1.6z" fill="#ea7aa3"/></g>
  </svg>`;
}
function fertChip(c) {
  const f = c.fert; if (!f) return '';
  if (c.purpose === 'conceive') return `<p class="phx-fert star"><span aria-hidden="true">💗</span>${f.now ? 'Best days to try: now,' : 'Best days to try'} <b>${esc(f.label)}</b></p>`;
  return `<p class="phx-fert"><span aria-hidden="true">🥚</span>${f.now ? (c.unsure ? 'Likely fertile now,' : 'Fertile now,') : c.unsure ? 'Likely fertile' : 'Fertile days'} <b>${esc(f.label)}</b></p>`;
}
// 10 Dec 2026 (her ask: "a big picture in the front that catches me, made for me; then superfood, tea, the hormone map; less text,
// more cute"): the page opens on her own lotus for today on the pond, with her name and day on it. The cycle card is folded into it.
export function blueprintHTML(c) {
  const R = c.ranges, L = c.L, ph = PH[c.ph] || PH.follicular, nm = c.name ? esc(c.name) : '';
  const nextP = c.flat ? '' : `${esc(c.nextMon.charAt(0) + c.nextMon.slice(1).toLowerCase())} ${c.nextDay}`;
  return `<section class="bp2" aria-label="Your plan" data-h='${JSON.stringify(c.horm.map(h => h.map(v => +v.toFixed(2))))}' data-r='${JSON.stringify(R.map(r => [r.key, r.from, r.to]))}' data-cd="${c.cd}">
    <div class="phx" style="--c:${ph.c}">
      <div class="phx-scene"><img class="phx-bg" src="images/pond-dusk.webp" alt="" decoding="async"><img class="phx-fl" src="images/lotus-${c.flat ? 'follicular' : c.ph}.webp" alt="" decoding="async">
        <canvas class="pond3d" data-guest="1" data-cd="${c.cd}" data-l="${L}" data-p="${c.P}" data-ov="${c.ov}"${c.flat ? ' data-stage="2"' : ''} role="img" aria-label="Your lotus for day ${c.cd}"></canvas></div>
      <div class="phx-top"><span class="phx-eye">made just for ${nm || 'you'}</span>
        <h2 class="phx-h">${nm ? `${nm}, your` : 'Your'} plan is <em>ready</em></h2>
        <p class="phx-sub">This lotus is yours. It opens and closes with your cycle.</p></div>
      <div class="phx-glass">
        ${c.flat ? `<p class="phx-one"><b>Day 1</b> of your plan</p><p class="phx-say">Your lotus grows with you, every day.</p>` : `
        <div class="phx-row"><span class="phx-day"><small>Day</small><b>${c.cd}</b></span>
          <span class="phx-mid"><span class="phx-ph">${ph.e} ${ph.n}</span><span class="phx-say">${esc(c.lean.charAt(0).toUpperCase() + c.lean.slice(1))}</span></span>
          <span class="phx-nx"><small>Next period</small><b>${nextP}</b></span></div>
        ${ribbon(c)}
        ${fertChip(c)}`}
      </div>
    </div>

    <div class="bp-row">
      ${c.sf ? `<div class="gf-card bp-sf">
        <span class="bp-tag">✨ your superfood</span>
        <span class="bp-sfp"><img src="${esc(c.sf.img)}" alt="" decoding="async"></span>
        <b class="bp-tn">${esc(c.sf.n)}</b><small class="bp-tw">${esc(c.sf.why || c.sf.does)}</small>
      </div>` : ''}
      <div class="gf-card bp-tea">
        <span class="bp-tag">🍵 your tea today</span>
        <span class="cup3d-w bp-3d"><img src="${esc(c.tea.img)}" alt="" decoding="async">${c.tea.model ? `<canvas class="teacup3d" data-model="models/${esc(c.tea.model)}.glb" data-fit="1.25" aria-label="${esc(c.tea.n)}, turning slowly"></canvas>` : ''}</span>
        <b class="bp-tn">${esc(c.tea.n)}</b><small class="bp-tw">${esc(c.tea.w)}</small>
      </div>
    </div>

    <div class="gf-card bp-map">
      <span class="bp-tag">🧬 your live hormone map</span>
      ${hormoneMapHTML(c)}
    </div>
  </section>`;
}
export function runBlueprint(root, tick = () => {}) {
  if (!root || root.dataset.run) return; root.dataset.run = '1';
  let H = [], R = []; try { H = JSON.parse(root.dataset.h); R = JSON.parse(root.dataset.r); } catch { return; }
  const say = root.querySelector('.bp-here .bp-say'), chips = [...root.querySelectorAll('.bp-chip')], segs = [...root.querySelectorAll('.bp-seg')];
  const pick = k => { chips.forEach(b => b.classList.toggle('on', b.dataset.k === k)); segs.forEach(s => s.classList.toggle('dim', s.dataset.k !== k)); if (say && PH[k]) say.textContent = PH[k].s; };
  chips.forEach(b => b.addEventListener('click', () => pick(b.dataset.k)));
  segs.forEach(s => s.addEventListener('click', () => pick(s.dataset.k)));
  runHormoneMap(root.querySelector('.hm'), tick);
}
// ---------- the live hormone map (9 Dec 2026, her ask) ----------
// One map for the Hormones page and the onboarding: drag through the cycle and it says, in plain words, how she
// usually feels that day, what her hormones are doing and why, and what she may notice (the Do and Eat tips were removed, her ask 9 Dec 2026).
// Simple on top (a feeling and a day), the nuance underneath. A tick for every day, a firmer tap for each new stretch
// of the cycle and a soft double pulse on egg-release day.
const HM_LINES = [
  { k: 'e', n: 'Estrogen', c: '#e8679a', w: 'glow, mood, energy', fill: 1 },
  { k: 'p', n: 'Progesterone', c: '#9a7fe0', w: 'calm, warmth, sleep', fill: 1 },
  { k: 't', n: 'Testosterone', c: '#ee9a3f', w: 'drive, desire, courage' },
];
// the stretches of a cycle, each with how she usually feels and why (food stays warm and cooked from the days before the
// period through the period, as Chinese medicine asks; nothing tells her to cut tea or coffee)
const HM_SEG = {
  p1: { e: '😴', f: 'tender and tired', what: 'Estrogen and progesterone are at their lowest, so your body turns its energy inward to shed the lining.', see: 'Cramps, low energy, wanting quiet.', doE: '🛌', doT: 'Rest, a warm bath and slow stretching. The hard workout can wait.', eatE: '🍲', eatT: 'Warm soups and stews, and iron-rich food to refill what you lose.' },
  p2: { e: '🌤️', f: 'lighter every day', what: 'Bleeding eases and estrogen starts to climb again, slowly lifting your mood.', see: 'A clearer head, energy coming back bit by bit.', doE: '🚶‍♀️', doT: 'A slow walk in daylight or easy yoga.', eatE: '🥣', eatT: 'Keep meals warm and cooked, with beets, greens and broth.' },
  f1: { e: '😊', f: 'fresh and curious', what: 'Estrogen rises day by day while FSH wakes a new egg. Your brain learns faster and feels more social.', see: 'More ideas, more patience, calmer skin.', doE: '🌱', doT: 'Start something new: a plan, a class, a fresh routine.', eatE: '🥗', eatT: 'Light, fresh food feels good now: sprouts, crisp vegetables, fruit.' },
  f2: { e: '🤩', f: 'bright and confident', what: 'Estrogen nears its peak and testosterone climbs, so confidence, drive and desire go up.', see: 'Feeling chatty, brave and attractive.', doE: '💪', doT: 'Your strongest days: lift heavier, run faster, ask for the big thing.', eatE: '🥑', eatT: 'Protein and good fats at every meal carry this energy.' },
  ov: { e: '✨', f: 'magnetic', what: 'A surge of LH releases your egg. Estrogen peaks and testosterone adds a little extra spark.', see: 'Glowing skin, a softer voice, more desire.', doE: '🗣️', doT: 'Pitch, present, go on the date. People hear you best now.', eatE: '🥦', eatT: 'Fibre-rich vegetables help your body clear the extra estrogen.' },
  l1: { e: '😌', f: 'calm and steady', what: 'Progesterone rises after ovulation and smooths everything out. Estrogen gets a small second lift.', see: 'Calmer focus, a warmer body, deeper sleep.', doE: '📋', doT: 'Finish projects and tie up loose ends. Steady pilates or strength.', eatE: '🍠', eatT: 'Regular meals with slow carbs keep your energy even.' },
  l2: { e: '🙂', f: 'cosy and inward', what: 'Progesterone is at its highest. Your body runs a little warmer and burns a little more.', see: 'More hunger, more sleepiness, wanting home.', doE: '🧘‍♀️', doT: 'Swap intensity for walks, yoga and earlier nights.', eatE: '🥔', eatT: 'A warm, filling snack is no weakness. Your body really needs a bit more now.' },
  l3: { e: '🥺', f: 'sensitive', what: 'Estrogen and progesterone both fall fast. That drop is what brings PMS.', see: 'Mood dips, bloating, cravings, tender breasts.', doE: '🫶', doT: 'Lower the bar, say no, go to bed earlier. Be gentle with you.', eatE: '🫖', eatT: 'Only warm, cooked food now, with magnesium: seeds, greens, dark chocolate.' },
};
const HM_PH = { menstrual: ['🩸', 'Period'], follicular: ['🌱', 'Follicular'], ovulatory: ['☀️', 'Ovulation'], luteal: ['🌙', 'Luteal'] };
const hmLvl = r => r < .2 ? 'Low' : r < .45 ? 'Medium' : r < .8 ? 'High' : 'Peak';
function hmSegs(H, R) {
  const L = H.length, pe = (R.find(r => r[0] === 'menstrual') || ['', 1, 5])[2];
  let ov = 1; H.forEach((h, i) => { if ((h[3] ?? 0) > (H[ov - 1][3] ?? 0)) ov = i + 1; }); ov = Math.min(L, ov + 1); // egg release: the day after the LH peak
  return d => d <= Math.min(2, pe) ? 'p1' : d <= pe ? 'p2' : d < ov - 4 ? 'f1' : d < ov - 1 ? 'f2' : d <= ov + 1 ? 'ov' : d <= ov + 6 ? 'l1' : d <= L - 5 ? 'l2' : 'l3';
}
const HM_W = 300, HM_H = 112, hmY = v => (HM_H - 8) - Math.max(0, Math.min(1, v)) * (HM_H - 22);
export function hormoneMapHTML(c, { who = 'you' } = {}) {
  const L = c.L, cd = Math.max(1, Math.min(L, c.cd)), R = c.ranges.map(r => [r.key, r.from, r.to]);
  const X = d => (d - 1) / Math.max(1, L - 1) * HM_W, bx = d => (d - 1.5) / Math.max(1, L - 1) * HM_W;
  const LI = { e: 0, p: 1, t: 2, lh: 3 };
  const tY = v => .14 + v * .26; // testosterone stays near its usual level and only rises gently around ovulation
  const path = k => smooth(c.horm.map((h, i) => [X(i + 1), hmY(k === 't' ? tY(h[2] ?? 0) : (h[LI[k]] ?? 0) * (k === 'lh' ? .9 : 1))]));
  // 10 Dec 2026 (her ask): each phase is its own soft rounded block with a hairline gap, like the cycle chart
  const bands = R.map(([k, a, b]) => { const x0 = Math.max(0, bx(a)) + 1.5, x1 = Math.min(HM_W, bx(b + 1)) - 1.5;
    return `<rect class="hm-band ${k}" x="${x0.toFixed(1)}" y="0" width="${Math.max(2, x1 - x0).toFixed(1)}" height="${HM_H}" rx="${Math.min(10, (x1 - x0) / 2).toFixed(1)}"/>`; }).join('');
  let ov = 1; c.horm.forEach((h, i) => { if (h[3] > c.horm[ov - 1][3]) ov = i + 1; }); ov = Math.min(L, ov + 1); // the day after the LH peak, as in the rest of the app
  const pct = d => (X(d) / HM_W * 100).toFixed(2);
  return `<div class="hm" data-h='${JSON.stringify(c.horm.map(h => h.slice(0, 4).map(v => +(+v).toFixed(2))))}' data-r='${JSON.stringify(R)}' data-cd="${cd}" data-who="${esc(who)}">
    <div class="hm-read" aria-live="polite">
      <span class="hm-emo" aria-hidden="true">🙂</span>
      <div class="hm-rt"><p class="hm-top"><b class="hm-day">Day ${cd}</b><span class="hm-ph"></span></p>
        <p class="hm-feel">${who === 'you' ? 'You usually feel' : 'She usually feels'} <em>steady</em></p></div>
      <button type="button" class="hm-back" hidden>Today</button>
    </div>
    <div class="hm-plot" role="slider" tabindex="0" aria-label="Move through the cycle" aria-valuemin="1" aria-valuemax="${L}" aria-valuenow="${cd}">
      <svg viewBox="0 0 ${HM_W} ${HM_H}" preserveAspectRatio="none" aria-hidden="true">
        <defs>${HM_LINES.filter(h => h.fill).map(h => `<linearGradient id="hmg-${h.k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${h.c}" stop-opacity=".26"/><stop offset="1" stop-color="${h.c}" stop-opacity="0"/></linearGradient>`).join('')}</defs>
        <g class="hm-bands">${bands}</g>
        ${HM_LINES.map(h => `<g class="hm-l ${h.k}" data-k="${h.k}">${h.fill ? `<path class="hm-fill" d="${path(h.k)}L${HM_W} ${HM_H}L0 ${HM_H}Z" fill="url(#hmg-${h.k})"/>` : ''}<path class="hm-line${h.dash ? ' dash' : ''}" d="${path(h.k)}" stroke="${h.c}"/></g>`).join('')}
      </svg>
      <i class="hm-cur" aria-hidden="true"></i>
      ${HM_LINES.slice(0, 3).map(h => `<i class="hm-dot" data-k="${h.k}" style="--c:${h.c}" aria-hidden="true"></i>`).join('')}
      <span class="hm-egg" style="left:${pct(ov)}%" aria-hidden="true">🥚</span>
    </div>
    <div class="hm-axis"><span>Day 1</span><span class="hm-tmark" style="left:${pct(cd)}%">Today</span><span>Day ${L}</span></div>
    <p class="hm-hint">Drag along your cycle 👆</p>
    <div class="hm-rows">${HM_LINES.slice(0, 3).map(h => `<button type="button" class="hm-row" data-k="${h.k}" aria-pressed="false" style="--c:${h.c}">
      <span class="hm-rn"><i></i>${h.n}</span><span class="hm-rb"><b></b></span><span class="hm-rl"><em class="hm-lv">Low</em><small class="hm-tr">steady</small></span></button>`).join('')}</div>
    <div class="hm-why"><p class="hm-what"></p><p class="hm-see"><b>You may notice</b> <span></span></p></div>
  </div>`;
}
export function runHormoneMap(root, buzz = () => {}) {
  if (!root || root.dataset.run) return; root.dataset.run = '1';
  let H = [], R = []; try { H = JSON.parse(root.dataset.h); R = JSON.parse(root.dataset.r); } catch { return; }
  const L = H.length, today = +root.dataset.cd, segOf = hmSegs(H, R), you = root.dataset.who === 'you';
  const $ = q => root.querySelector(q), plot = $('.hm-plot'), cur = $('.hm-cur'), emo = $('.hm-emo');
  const dots = [...root.querySelectorAll('.hm-dot')], rows = [...root.querySelectorAll('.hm-row')], lines = [...root.querySelectorAll('.hm-l')];
  const back = $('.hm-back');
  let d = 0, seg = '', focus = '';
  const KI = { e: 0, p: 1, t: 2 }, SC = { e: 1, p: 1, t: .55 };
  const why = $('.hm-why'), RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let drag = false, W = plot.clientWidth, Hh = plot.clientHeight;
  // where the line and dots sit for a day position (whole or in between): transforms only, so moving them never re-lays the page
  const place = pos => {
    if (!W) { W = plot.clientWidth; Hh = plot.clientHeight; } if (!W) return;
    const i = Math.max(0, Math.min(L - 1, pos - 1)), a = Math.floor(i), b = Math.min(L - 1, a + 1), t = i - a, x = i / Math.max(1, L - 1) * W;
    cur.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
    dots.forEach(el => { const k = el.dataset.k, val = j => { const v = H[j]; return k === 't' ? .14 + v[2] * .26 : v[KI[k]] * SC[k]; };
      const y = hmY(val(a) + (val(b) - val(a)) * t) / HM_H * Hh; el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`; });
  };
  new ResizeObserver(() => { W = plot.clientWidth; Hh = plot.clientHeight; if (!drag && d) place(d); }).observe(plot);
  const show = (n, user) => {
    n = Math.max(1, Math.min(L, n)); if (n === d) return;
    const prev = d; d = n;
    const v = H[d - 1], ph = (R.find(r => d >= r[1] && d <= r[2]) || R[0])[0], sg = segOf(d), S = HM_SEG[sg];
    if (root.dataset.ph !== ph) root.dataset.ph = ph;
    if (!drag) place(d);
    plot.setAttribute('aria-valuenow', d); plot.setAttribute('aria-valuetext', `Day ${d}, ${S.f}`);
    $('.hm-day').textContent = 'Day ' + d; const P = HM_PH[ph] || HM_PH.follicular; $('.hm-ph').textContent = `${P[0]} ${P[1]}`;
    $('.hm-feel em').textContent = S.f; back.hidden = d === today;
    rows.forEach(b => { const k = b.dataset.k, i = KI[k], now = v[i], nx = (H[Math.min(L - 1, d)] || v)[i], pv = (H[Math.max(0, d - 2)] || v)[i], dl = nx - pv;
      b.querySelector('.hm-rb b').style.width = Math.max(5, Math.round((k === 't' ? .3 + now * .5 : now) * 100)) + '%';
      b.querySelector('.hm-lv').textContent = k === 't' ? (now < .3 ? 'Usual' : now < .7 ? 'A bit up' : 'Highest') : hmLvl(now); b.querySelector('.hm-tr').textContent = dl > .03 ? '↑ rising' : dl < -.03 ? '↓ falling' : '→ steady'; });
    if (sg !== seg) {
      seg = sg; emo.textContent = S.e; if (!RM) emo.animate([{ transform: 'scale(.6)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(.3,1.6,.5,1)' });
      const her = t => you ? t : t.replace(/\bYour\b/g, 'Her').replace(/\byour\b/g, 'her');
      $('.hm-what').textContent = her(S.what); $('.hm-see span').textContent = S.see;
      if (!RM && prev) why.animate([{ opacity: .35, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'ease-out' });
    }
    if (user && prev) { const ovNow = sg === 'ov' && segOf(prev) !== 'ov'; buzz(ovNow ? 'done' : segOf(prev) !== sg ? 'firm' : 'tick'); }
  };
  root.querySelector('.hm-feel').firstChild.textContent = you ? 'You usually feel ' : 'She usually feels ';
  if (!you) { $('.hm-see b').textContent = 'She may notice'; $('.hm-hint').textContent = 'Drag along her cycle 👆'; }
  // 10 Dec 2026 (her ask: "make the sliding more seamless, it's a little laggy"): the line and dots follow the finger
  // continuously on the GPU (transform, no layout), once per frame; only the words and bars step day by day,
  // and on release it settles softly onto the nearest day
  let rect = null, raf = 0, px = 0;
  const frame = () => { raf = 0; if (!rect) return; const f = Math.max(0, Math.min(1, (px - rect.left) / rect.width)), pos = 1 + f * (L - 1);
    place(pos); show(Math.round(pos), true); };
  const at = e => { px = e.clientX; if (!raf) raf = requestAnimationFrame(frame); };
  // 10 Dec 2026 (her ask): 2 seconds after she lets go, the line glides back to today by itself
  let homeT = 0, homeR = 0;
  const stopHome = () => { clearTimeout(homeT); cancelAnimationFrame(homeR); homeT = homeR = 0; };
  const goHome = () => { stopHome(); if (d === today) return;
    homeT = setTimeout(() => { if (drag || !root.isConnected) return; const from = d, t0 = performance.now(), dur = RM ? 0 : 900;
      const step = now => { const k = dur ? Math.min(1, (now - t0) / dur) : 1, e = 1 - Math.pow(1 - k, 3), pos = from + (today - from) * e;
        show(Math.round(pos)); place(pos); if (k < 1) homeR = requestAnimationFrame(step); else { homeR = 0; place(today); } };
      homeR = requestAnimationFrame(step); }, 2000); };
  plot.addEventListener('pointerdown', e => { stopHome(); drag = true; rect = plot.getBoundingClientRect(); W = rect.width; Hh = rect.height; plot.setPointerCapture?.(e.pointerId); root.classList.add('used', 'drag'); at(e); });
  plot.addEventListener('pointermove', e => { if (drag) at(e); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => plot.addEventListener(ev, () => { if (!drag) return; if (raf) { cancelAnimationFrame(raf); frame(); } drag = false; rect = null; root.classList.remove('drag'); place(d); goHome(); }));
  plot.addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (k) { e.preventDefault(); root.classList.add('used'); show(d + k, true); goHome(); } else if (e.key === 'Home') show(1, true); else if (e.key === 'End') show(L, true); });
  back.addEventListener('click', () => { stopHome(); show(today, true); });
  rows.forEach(b => b.addEventListener('click', () => { focus = focus === b.dataset.k ? '' : b.dataset.k;
    rows.forEach(r => { const on = r.dataset.k === focus; r.classList.toggle('on', on); r.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    lines.forEach(l => l.classList.toggle('dim', !!focus && l.dataset.k !== focus && l.dataset.k !== 'lh'));
    dots.forEach(t => t.classList.toggle('dim', !!focus && t.dataset.k !== focus)); }));
  show(today);
}
