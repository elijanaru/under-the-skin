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
// What her plan does for her (6 Dec 2026, her ask: "very professional, very specific, what you can do"): her three areas,
// each with one real thing the app does and her own cycle days. No made-up percentages.
const TINT = { energy: '#fff4d6', mood: '#eef0ff', sleep: '#e9efff', skin: '#fff0f6', body: '#e9f7ef', gut: '#eaf6fb', food: '#eef8e6', cycle: '#ffeef3' };
function planDoes(k, c) {
  const r = key => (c.ranges || []).find(x => x.key === key), fol = r('follicular'), ov = r('ovulatory'), lut = r('luteal'), L = c.L;
  const days = !c.flat && fol && ov && lut, hi = days ? `${fol.from}–${ov.to}` : '', lo = days ? `${Math.max(lut.from, L - 5)}–${L}` : '';
  switch (k) {
    case 'energy': return days ? ['Plan your big days', 'Your energy runs highest on these days. Slower days are marked before they come.', 'Days ' + hi]
      : ['A steady plan every day', 'Sleep, food and movement tuned to you, so your energy stays even.', 'Daily'];
    case 'mood': return days ? ['A heads-up before tender days', 'A letter each morning says what to expect, with calming food and tea.', 'Days ' + lo]
      : ['A letter every morning', 'What to expect today, with calming food and tea.', 'Daily'];
    case 'sleep': return ['Sleep you can see', 'Log your night in one tap and see what helps you rest. An evening tea for your phase.', '1 tap'];
    case 'skin': return days ? ['Skin care for each phase', `Extra care on days ${lo}, when breakouts are most likely.`, '4 phases']
      : ['Skin care that fits you', 'Simple daily care and foods for calmer, clearer skin.', 'Daily'];
    case 'body': return days ? ['Movement that fits your energy', `Strength when it’s high (days ${hi}), walks and stretching on days ${lo}.`, 'Days ' + hi]
      : ['Movement that fits your day', 'Strength, walks and stretching, picked for how you feel.', 'Daily'];
    case 'gut': return ['Easier digestion', `Warm, gentle meals in the days before your period, from ${c.meals} recipes.`, c.meals + ' meals'];
    case 'food': return ['Meals made for your phase', `${c.meals} meals and ${c.teas} teas, picked for your phase${c.dietName ? ' and ' + c.dietName.toLowerCase() : ''}.`, c.meals + ' meals'];
    default: return c.flat ? ['Your cycle map', 'It fills in from your first logged bleed.', 'Day 1']
      : c.unsure ? ['Your real cycle length', 'It starts at 28 days, then learns yours from what you log.', 'Learns']
      : [`Next period: ${c.nextMon.charAt(0) + c.nextMon.slice(1).toLowerCase()} ${c.nextDay}`, 'Predicted from your answers, and sharper with every cycle you log.', `in ${c.inDays} days`];
  }
}
export function glowUpsHTML(c) {
  const S = areaScores(c), picked = S.filter(s => s.picked), rest = ['energy', 'cycle', 'mood'].map(k => S.find(s => s.k === k));
  const top = [...picked, ...rest].filter((s, i, a) => a.indexOf(s) === i).slice(0, 3);
  return `<section class="gf gf-only" aria-label="What your plan does for you">
    <div class="gf-card gf-ups">
      <small class="gu-eye">Built from your answers</small>
      <h3>Your biggest levers</h3>
      <ul>${top.map((s, i) => { const [t, line, chip] = planDoes(s.k, c);
        return `<li style="--i:${i}"><span class="gf-ic" style="background:${TINT[s.k] || '#fff0f5'}">${s.e}</span><div><b>${esc(t)}</b><small>${esc(line)}</small></div><span class="gf-up">${esc(chip)}</span></li>`; }).join('')}</ul>
      <p class="gf-note">Every check-in makes it more yours.</p>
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
export function blueprintHTML(c) {
  const R = c.ranges, L = c.L, ring = (() => { let a0 = -90, out = '';
    for (const r of R) { const n = r.to - r.from + 1, a1 = a0 + n / L * 360, big = a1 - a0 > 180 ? 1 : 0, p = a => [60 + 46 * Math.cos(a * Math.PI / 180), 60 + 46 * Math.sin(a * Math.PI / 180)].map(x => x.toFixed(1));
      const [x0, y0] = p(a0 + 1.5), [x1, y1] = p(a1 - 1.5); out += `<path class="bp-seg ${r.key}" data-k="${r.key}" d="M${x0} ${y0} A46 46 0 ${big} 1 ${x1} ${y1}" stroke="${PH[r.key].c}"/>`; a0 = a1; }
    const ay = -90 + (c.cd - .5) / L * 360, [yx, yy] = [60 + 46 * Math.cos(ay * Math.PI / 180), 60 + 46 * Math.sin(ay * Math.PI / 180)];
    return `${out}<circle class="bp-you" cx="${yx.toFixed(1)}" cy="${yy.toFixed(1)}" r="7"/>`; })();
  const hormPath = k => smooth(c.horm.map((h, i) => [i / (L - 1) * 280, hy(h[k], k)]));
  const ph = PH[c.ph] || PH.follicular;
  return `<section class="bp2" aria-label="Your blueprint" data-h='${JSON.stringify(c.horm.map(h => h.map(v => +v.toFixed(2))))}' data-r='${JSON.stringify(R.map(r => [r.key, r.from, r.to]))}' data-cd="${c.cd}">
    <h2 class="gf-h">${c.name ? `${esc(c.name)}, your` : 'Your'} plan is <em>ready</em></h2>

    <div class="gf-card bp-here">
      ${c.flat ? `<span class="bp-k">Your cycle</span><p class="bp-big">Day 1 of your plan</p><p class="bp-say">Log your next bleed and your cycle map fills in.</p>` : `
      <div class="bp-top"><div><span class="bp-k">Your cycle today</span><p class="bp-dayof">Day <b>${c.cd}</b> of ${L}</p></div>
        <span class="bp-ph" style="--c:${ph.c}">${ph.e} ${ph.n}</span></div>
      <div class="bp-track" style="--you:${((c.cd - .5) / L * 100).toFixed(2)}%">
        ${R.map(r => `<button type="button" class="bp-seg ${r.key}" data-k="${r.key}" style="flex:${r.to - r.from + 1};--c:${PH[r.key].c}" aria-label="${PH[r.key].n}, days ${r.from} to ${r.to}"></button>`).join('')}
        <span class="bp-pin" aria-hidden="true"><b>Today</b></span></div>
      <div class="bp-ends"><span>Day 1</span><span>🩸 Next period ${esc(c.nextMon.charAt(0) + c.nextMon.slice(1).toLowerCase())} ${c.nextDay} · in ${c.inDays} days</span></div>
      <div class="bp-chips" role="tablist">${R.map(r => `<button class="bp-chip ${r.key === c.ph ? 'on' : ''}" data-k="${r.key}" role="tab" style="--c:${PH[r.key].c}"><i></i>${PH[r.key].n}<small>${r.from}–${r.to}</small></button>`).join('')}</div>
      <p class="bp-say" aria-live="polite">${ph.s}</p>`}
      ${c.doNow ? `<div class="bp-do"><span class="bp-do-ic">✅</span><div><small>Do this today</small><b>${esc(c.doNow.t)}</b><p>${esc(c.doNow.s)}</p></div></div>` : ''}
    </div>

    <div class="bp-row">
      <div class="gf-card bp-tea">
        <span class="bp-k">🍵 Your tea today</span>
        <span class="cup3d-w bp-3d"><img src="${esc(c.tea.img)}" alt="" decoding="async">${c.tea.model ? `<canvas class="teacup3d" data-model="models/${esc(c.tea.model)}.glb" data-fit="1.25" aria-label="${esc(c.tea.n)}, turning slowly"></canvas>` : ''}</span>
        <b class="bp-tn">${esc(c.tea.n)}</b><small class="bp-tw">${esc(c.tea.w)}</small>
      </div>
      ${c.sf ? `<div class="gf-card bp-sf">
        <span class="bp-k">✨ Your superfood</span>
        <span class="bp-sfp"><img src="${esc(c.sf.img)}" alt="" decoding="async"></span>
        <b class="bp-tn">${esc(c.sf.n)}</b><small class="bp-tw">${esc(c.sf.why || c.sf.does)}</small>
      </div>` : ''}
    </div>

    <div class="gf-card bp-map">
      <span class="bp-k">🧬 Your live hormone map</span>
      <div class="bp-read"><span class="bp-mood">🙂</span><b><span class="bp-day">Day ${c.cd}</span> · <span class="bp-ph">${ph.n}</span></b><small class="bp-feel">you feel steady</small></div>
      <div class="bp-chart"><div class="bp-plot"><svg viewBox="0 0 280 84" preserveAspectRatio="none" aria-hidden="true">
        <defs>${HORM.filter(x => x.s === 1).map(x => `<linearGradient id="bpg-${x.k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${x.c}" stop-opacity=".34"/><stop offset="1" stop-color="${x.c}" stop-opacity="0"/></linearGradient>`).join('')}</defs>
        <line class="bp-base" x1="0" x2="280" y1="80" y2="80"/>
        ${HORM.map((x, k) => `<g class="bp-h ${x.k}" data-i="${k}">${x.s === 1 ? `<path class="bp-fill" d="${hormPath(k)}L280 84L0 84Z" fill="url(#bpg-${x.k})"/>` : ''}<path class="bp-line" d="${hormPath(k)}" stroke="${x.c}"/></g>`).join('')}
        <line class="bp-cur" x1="0" x2="0" y1="0" y2="84"/></svg>
        ${HORM.map((x, k) => `<i class="bp-dot" data-i="${k}" style="--c:${x.c}"></i>`).join('')}</div>
        <input class="bp-scrub" type="range" min="1" max="${L}" value="${c.cd}" aria-label="Move through your cycle"></div>
      <div class="bp-hks">${[[0, 1], [2, 3, 4]].map(row => `<div>${row.map(k => `<button type="button" class="bp-hk" data-i="${k}" aria-pressed="false"><i style="background:${HORM[k].c}"></i>${HORM[k].n}</button>`).join('')}</div>`).join('')}</div>
      <p class="bp-hsay" aria-live="polite">Tap a hormone, drag through your cycle 👆</p>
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
  const scrub = root.querySelector('.bp-scrub'); if (!scrub) return;
  const L = H.length, cur = root.querySelector('.bp-cur'), day = root.querySelector('.bp-day'), phn = root.querySelector('.bp-map .bp-ph'), mood = root.querySelector('.bp-mood'), feel = root.querySelector('.bp-feel');
  const hks = [...root.querySelectorAll('.bp-hk')], hps = [...root.querySelectorAll('.bp-h')], hsay = root.querySelector('.bp-hsay'), dots = [...root.querySelectorAll('.bp-dot')];
  let focus = -1, last = 0;
  const show = d => { const v = H[d - 1] || [0, 0], [e, p] = v, x = ((d - 1) / Math.max(1, L - 1) * 280).toFixed(1); cur.setAttribute('x1', x); cur.setAttribute('x2', x);
    dots.forEach(dt => { const k = +dt.dataset.i; dt.style.left = (x / 2.8) + '%'; dt.style.top = (hy(v[k] ?? 0, k) / .84) + '%'; dt.classList.toggle('dim', focus >= 0 && k !== focus); });
    if (last && d !== last) tick(); last = d;
    const k = (R.find(r => d >= r[1] && d <= r[2]) || R[0])[0], m = MOODS.find(([w]) => e - p * .35 >= w) || MOODS[MOODS.length - 1];
    day.textContent = 'Day ' + d; phn.textContent = PH[k].n; mood.textContent = m[1]; feel.textContent = 'you feel ' + m[2];
    if (hsay && focus >= 0) { const h = HORM[focus]; hsay.innerHTML = `<b style="color:${h.c}">${h.n}</b> ${lvl(v[focus] ?? 0)} · ${h.w}`; } };
  const pickH = i => { focus = focus === i ? -1 : i;
    hks.forEach(b => { const on = +b.dataset.i === focus; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    hps.forEach(pth => pth.classList.toggle('dim', focus >= 0 && +pth.dataset.i !== focus));
    if (focus < 0 && hsay) hsay.textContent = 'Tap a hormone, drag through your cycle 👆'; show(+scrub.value); };
  hks.forEach(b => b.addEventListener('click', () => pickH(+b.dataset.i)));
  scrub.addEventListener('input', () => show(+scrub.value)); show(+scrub.value);
  // the chart itself follows her finger too, so she can run along the line (her ask, 7 Dec 2026)
  const plot = root.querySelector('.bp-plot');
  if (plot) { const at = e => { const r = plot.getBoundingClientRect(), d = Math.max(1, Math.min(L, Math.round((e.clientX - r.left) / r.width * (L - 1)) + 1)); if (+scrub.value !== d) { scrub.value = d; show(d); } };
    plot.addEventListener('pointerdown', e => { plot.setPointerCapture?.(e.pointerId); at(e); });
    plot.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') at(e); }); }
}
