// Her calendar cover, set like an iPhone wallpaper (9 Dec 2026, her ask: "preview the colour of the calendar with my pic,
// crop or move the image, the system from Apple when changing background, add a depth effect, seamless").
// 10 Dec 2026 (her ask: moving, colour, depth and preview were "very bad"): rebuilt.
// - Moving feels like Photos: the picture follows her finger 1:1 on the GPU, stretches softly past an edge and springs
//   back, keeps a little glide after a flick, pinch zooms around her fingers, double tap zooms in or back, plus a zoom
//   slider and Fit for one hand. While she moves it the panel steps back so she sees the whole photo.
// - The ink colours the big date, the cycle pill and two weeks of her own calendar, so a colour change is visible at once.
// - Depth effect: Apple's cut-out of the subject stands in front of the big number (not the month or the pill), with no
//   fade line, and we tell her when the subject hides too much of the date.
// Cancel keeps everything as it was; Done hands back where the picture sits, the ink and the depth choice. Nothing is saved here.

// where the picture sits on a W x H screen: filling it (cover), zoomed by s, the point (cx, cy) of the picture in the middle
export function geo(nw, nh, W, H, f) {
  const s = Math.max(1, Math.min(4, +f?.s || 1)), base = Math.max(W / nw, H / nh), w = nw * base * s, h = nh * base * s;
  const cx = Number.isFinite(+f?.cx) ? +f.cx : .5, cy = Number.isFinite(+f?.cy) ? +f.cy : .5;
  return { x: Math.min(0, Math.max(W - w, W / 2 - cx * w)), y: Math.min(0, Math.max(H - h, H / 2 - cy * h)), w, h };
}
export function place(img, f) {
  if (!img) return;
  if (!img.naturalWidth) { img.addEventListener('load', () => place(img, f), { once: true }); return; }
  const g = geo(img.naturalWidth, img.naturalHeight, innerWidth, innerHeight, f);
  img.style.cssText += `;left:${g.x.toFixed(1)}px;top:${g.y.toFixed(1)}px;width:${g.w.toFixed(1)}px;height:${g.h.toFixed(1)}px`;
}

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* opts: { src, fit, ink, inks: [[key, colour, name]], depth, fg (url), depthOk, cutout: async () => url|null,
           hero: { y, m, wd, n, cy }, week: [{ n, k: 'p'|'f'|'o'|'t'|'' }] (7 or 14), tr: text => text, toast } */
export function coverEditor(o) {
  return new Promise(done => {
    const T = o.tr || (x => x), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let ink = o.ink, depth = !!(o.depth && o.fg), fg = o.fg || null, busy = false;
    const inkName = c => T((o.inks.find(x => x[1] === c) || [])[2] || '');
    const el = document.createElement('div'); el.className = 'cve'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', T('Adjust your cover'));
    el.style.setProperty('--ck', ink);
    const h = o.hero || {}, wk = (o.week || []).slice(0, 14);
    el.innerHTML = `<div class="cve-stage"><img class="cve-img" alt="" draggable="false"></div><i class="cve-veil" aria-hidden="true"></i>
      <div class="cve-hd" aria-hidden="true"><b class="cve-y">${esc(h.y)}</b><b class="cve-m">${esc(h.m)}</b><small class="cve-doy">${esc(h.wd)}</small><b class="cve-n" data-f="${esc(h.nf || '')}" style="--ns:${+h.ns || 1}">${/^<svg class="pxn" viewBox="[\d .]+" aria-hidden="true"><path d="[MhvzZ\d .-]+"\/><\/svg>$/.test(h.nHtml || '') ? h.nHtml : esc(h.n)}</b>${h.cy ? `<span class="cve-cy">${esc(h.cy)}</span>` : ''}</div>
      <div class="cve-fgw" aria-hidden="true"><img class="cve-fg" alt="" draggable="false" hidden></div>
      <div class="cve-top"><button class="cve-btn" data-k="no">${esc(T('Cancel'))}</button><button class="cve-btn go" data-k="ok">${esc(T('Done'))}</button></div>
      <p class="cve-hint" aria-live="polite">${esc(T('Drag to move, pinch to zoom'))}</p>
      <div class="cve-bot">
        <div class="cve-card"><div class="cve-wk">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(d => `<span>${esc(T(d))}</span>`).join('')}</div>
          <div class="cve-days">${wk.map(d => `<i class="${d.k ? 'k-' + d.k : ''}">${d.n ? esc(d.n) : ''}</i>`).join('')}</div></div>
        <div class="cve-il"><small>${esc(T('Ink'))}</small><b class="cve-inkn">${esc(inkName(ink))}</b></div>
        <div class="cve-inks" role="radiogroup" aria-label="${esc(T('Ink colour'))}">${o.inks.map(([k, c, n]) => `<button class="cve-ink ${c === ink ? 'on' : ''}" role="radio" aria-checked="${c === ink}" data-c="${c}" style="--c:${c}" aria-label="${esc(T(n))}"><i></i></button>`).join('')}</div>
        <div class="cve-tools">
          <button class="cve-fit"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg><span>${esc(T('Fit'))}</span></button>
          <label class="cve-zoom"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/></svg><input type="range" min="100" max="400" step="1" value="100" aria-label="${esc(T('Zoom'))}"></label>
          ${o.depthOk ? `<button class="cve-depth ${depth ? 'on' : ''}" aria-pressed="${depth}"><span class="cve-dic" aria-hidden="true"><i></i><i></i></span><b>${esc(T('Depth'))}</b></button>` : ''}
        </div>
      </div>`;
    const img = el.querySelector('.cve-img'), fgi = el.querySelector('.cve-fg'), stage = el.querySelector('.cve-stage'), hint = el.querySelector('.cve-hint'), zoom = el.querySelector('.cve-zoom input');
    const W = () => innerWidth, H = () => innerHeight;
    let f = { cx: .5, cy: .5, s: 1, ...(o.fit || {}) }, base = 1, g = null, raf = 0, anim = 0;
    const w0 = () => img.naturalWidth * base, h0 = () => img.naturalHeight * base;
    // the picture is laid out once at its "fill" size and moved and scaled on the GPU, so it follows her finger smoothly
    const draw = () => { raf = 0; if (!g) return; const k = g.w / w0(), t = `translate3d(${g.x.toFixed(2)}px,${g.y.toFixed(2)}px,0) scale(${k.toFixed(5)})`; img.style.transform = t; fgi.style.transform = t; };
    const out = () => { if (!raf) raf = requestAnimationFrame(draw); };
    const layout = () => { base = Math.max(W() / img.naturalWidth, H() / img.naturalHeight); const st = `width:${w0().toFixed(1)}px;height:${h0().toFixed(1)}px`; img.style.cssText = st; fgi.style.cssText = st; };
    const bound = q => ({ x: clamp(q.x, W() - q.w, 0), y: clamp(q.y, H() - q.h, 0), w: q.w, h: q.h });
    const toFit = () => { f = { cx: (W() / 2 - g.x) / g.w, cy: (H() / 2 - g.y) / g.h, s: g.w / w0() }; zoom.value = Math.round(f.s * 100); };
    const fresh = () => { layout(); g = geo(img.naturalWidth, img.naturalHeight, W(), H(), f); zoom.value = Math.round(g.w / w0() * 100); draw(); };
    // soft stretch past an edge (like iOS): the further she pulls, the less it follows
    const rub = (d, dim) => (1 - 1 / (d * .55 / dim + 1)) * dim;
    const soft = q => { let { x, y } = q;
      if (x > 0) x = rub(x, W()); else if (x < W() - q.w) x = W() - q.w - rub(W() - q.w - x, W());
      if (y > 0) y = rub(y, H()); else if (y < H() - q.h) y = H() - q.h - rub(H() - q.h - y, H());
      return { x, y, w: q.w, h: q.h }; };
    const glide = (to, ms = 380) => { cancelAnimationFrame(anim); if (calm) { g = to; draw(); return settle(); }
      const from = { ...g }, t0 = performance.now(), ease = t => 1 - (1 - t) ** 3;
      const step = now => { const t = Math.min(1, (now - t0) / ms), e = ease(t); g = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, w: from.w + (to.w - from.w) * e, h: from.h + (to.h - from.h) * e }; draw();
        if (t < 1) anim = requestAnimationFrame(step); else { anim = 0; settle(); } };
      anim = requestAnimationFrame(step); };
    // zoom to scale s around a screen point
    const zoomTo = (s, px, py) => { s = clamp(s, 1, 4); const k = s * w0() / g.w; return bound({ x: px - (px - g.x) * k, y: py - (py - g.y) * k, w: g.w * k, h: g.h * k }); };
    img.onload = () => { fresh(); el.classList.add('ready'); settle(); };
    img.onerror = () => { close(null); o.toast?.(T('Couldn’t read that photo')); };
    img.src = o.src;

    // depth: how much of the big number the subject would hide (Apple steps back the same way when it covers the time)
    let A = null; const alphaMap = () => { if (A || !fg || !fgi.naturalWidth) return A; try {
      const c = document.createElement('canvas'), k = 160 / Math.max(fgi.naturalWidth, fgi.naturalHeight); c.width = Math.max(1, Math.round(fgi.naturalWidth * k)); c.height = Math.max(1, Math.round(fgi.naturalHeight * k));
      const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(fgi, 0, 0, c.width, c.height); A = { w: c.width, h: c.height, d: x.getImageData(0, 0, c.width, c.height).data }; } catch {} return A; };
    const covered = () => { const a = alphaMap(), n = el.querySelector('.cve-n'); if (!a || !g || !n) return 0; const r = n.getBoundingClientRect(); let hit = 0, all = 0;
      for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) { const sx = r.left + r.width * (i + .5) / 9, sy = r.top + r.height * (j + .5) / 5, u = (sx - g.x) / g.w, v = (sy - g.y) / g.h; all++;
        if (u >= 0 && u < 1 && v >= 0 && v < 1 && a.d[(Math.floor(v * a.h) * a.w + Math.floor(u * a.w)) * 4 + 3] > 128) hit++; }
      return all ? hit / all : 0; };
    let hintT = 0; const say = (t, ms = 2600) => { hint.textContent = t; hint.classList.remove('off'); clearTimeout(hintT); if (ms) hintT = setTimeout(() => hint.classList.add('off'), ms); };
    function settle() { if (!g) return; toFit(); if (depth && fg) { const c = covered(); el.classList.toggle('hides', c > .5); if (c > .5) say(T('The subject hides most of the date. Move the photo a little.'), 3200); } else el.classList.remove('hides'); }
    const showFg = () => { fgi.hidden = !(depth && fg); el.classList.toggle('has-fg', !!(depth && fg)); if (fg && fgi.getAttribute('src') !== fg) { A = null; fgi.onload = settle; fgi.src = fg; } };
    showFg(); hintT = setTimeout(() => hint.classList.add('off'), 2600);

    // one finger moves, two zoom around the point between them
    const P = new Map(); let c0 = null, d0 = 0, raw = null, vel = [0, 0], last = 0, tapT = 0, tapP = null, moved = 0;
    const centre = () => { const a = [...P.values()]; const x = a.reduce((s, p) => s + p[0], 0) / a.length, y = a.reduce((s, p) => s + p[1], 0) / a.length;
      return [x, y, a.length > 1 ? a.reduce((s, p) => s + Math.hypot(p[0] - x, p[1] - y), 0) / a.length : 0]; };
    const reset = () => { if (!P.size) { c0 = null; return; } const [x, y, d] = centre(); c0 = [x, y]; d0 = d; };
    stage.addEventListener('pointerdown', e => { if (!g) return; cancelAnimationFrame(anim); anim = 0; try { stage.setPointerCapture(e.pointerId); } catch {}
      P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 1) { raw = { ...g }; moved = 0; vel = [0, 0]; last = performance.now(); } reset(); el.classList.add('drag'); hint.classList.add('off'); });
    stage.addEventListener('pointermove', e => {
      if (!P.has(e.pointerId) || !c0) return; P.set(e.pointerId, [e.clientX, e.clientY]);
      const [x, y, d] = centre(), k = P.size > 1 && d0 > 4 ? clamp(d / d0, w0() * .8 / raw.w, w0() * 4.4 / raw.w) : 1;
      const nx = x - (c0[0] - raw.x) * k, ny = y - (c0[1] - raw.y) * k, now = performance.now(), dt = Math.max(1, now - last);
      vel = [.8 * (nx - raw.x) / dt + .2 * vel[0], .8 * (ny - raw.y) / dt + .2 * vel[1]]; last = now; moved += Math.hypot(nx - raw.x, ny - raw.y);
      raw = { x: nx, y: ny, w: raw.w * k, h: raw.h * k }; c0 = [x, y]; d0 = d;
      // zooming out past "fill" stretches back too
      const sw = raw.w < w0() ? w0() - rub(w0() - raw.w, w0()) * .5 : raw.w, sc = sw / raw.w;
      g = soft({ x: x - (x - raw.x) * sc, y: y - (y - raw.y) * sc, w: raw.w * sc, h: raw.h * sc }); out();
    });
    const up = e => { if (!P.delete(e.pointerId)) return; if (P.size) { raw = { ...g }; reset(); return; } c0 = null; el.classList.remove('drag'); if (!g) return;
      // two quick taps: zoom in where she tapped, or back to fit
      const now = performance.now();
      if (moved < 8) { if (now - tapT < 320 && tapP && Math.hypot(e.clientX - tapP[0], e.clientY - tapP[1]) < 30) { tapT = 0; glide(g.w / w0() > 1.3 ? zoomTo(1, W() / 2, H() / 2) : zoomTo(2.2, e.clientX, e.clientY)); return; } tapT = now; tapP = [e.clientX, e.clientY]; }
      // a little glide after a flick, then home inside the edges
      let to = { ...g }; if (g.w >= w0() && now - last < 90) { to.x += vel[0] * 160; to.y += vel[1] * 160; }
      if (to.w < w0()) to = zoomTo(1, W() / 2, H() / 2); glide(bound(to), 420); };
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up); stage.addEventListener('lostpointercapture', up);
    // iOS: no page scroll, no rubber band, no pinch-zoom of the whole page while she moves her photo
    const hold = e => { if (e.cancelable) e.preventDefault(); };
    stage.addEventListener('touchstart', hold, { passive: false }); stage.addEventListener('touchmove', hold, { passive: false });
    ['gesturestart', 'gesturechange'].forEach(t => el.addEventListener(t, hold, { passive: false }));
    zoom.addEventListener('input', () => { if (!g) return; cancelAnimationFrame(anim); g = zoomTo(+zoom.value / 100, W() / 2, H() / 2); draw(); });
    zoom.addEventListener('change', settle);
    const onResize = () => { if (g) { toFit(); fresh(); } }; addEventListener('resize', onResize);

    el.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.classList.contains('cve-ink')) { ink = b.dataset.c; el.style.setProperty('--ck', ink); el.querySelector('.cve-inkn').textContent = inkName(ink);
        el.querySelectorAll('.cve-ink').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); });
        el.classList.remove('inked'); void el.offsetWidth; el.classList.add('inked'); return; }
      if (b.classList.contains('cve-fit')) { if (g) glide(geo(img.naturalWidth, img.naturalHeight, W(), H(), { cx: .5, cy: .5, s: 1 })); return; }
      if (b.classList.contains('cve-depth')) {
        if (busy) return;
        if (depth) { depth = false; } else if (fg) { depth = true; } else {
          busy = true; b.classList.add('busy'); b.querySelector('b').textContent = T('Finding the subject…');
          let u = null; try { u = await o.cutout(); } catch {} busy = false; b.classList.remove('busy'); b.querySelector('b').textContent = T('Depth');
          if (!el.isConnected) return;
          if (!u) { say(T('No clear subject in this photo for the depth effect')); return; }
          fg = u; depth = true;
        }
        b.classList.toggle('on', depth); b.setAttribute('aria-pressed', depth); showFg(); settle(); return;
      }
      if (b.dataset.k === 'no') close(null);
      if (b.dataset.k === 'ok') { if (g) { cancelAnimationFrame(anim); g = bound(g); toFit(); } close({ fit: { cx: +f.cx.toFixed(4), cy: +f.cy.toFixed(4), s: +clamp(f.s, 1, 4).toFixed(3) }, ink, depth: !!(depth && fg), fg }); }
    });
    const key = e => { if (e.key === 'Escape') close(null); }; addEventListener('keydown', key);
    function close(r) {
      removeEventListener('resize', onResize); removeEventListener('keydown', key); cancelAnimationFrame(anim); clearTimeout(hintT);
      if (calm) el.remove(); else { el.classList.add('out'); setTimeout(() => el.remove(), 280); }
      done(r);
    }
    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add('in'));
    setTimeout(() => el.querySelector('.cve-btn.go')?.focus({ preventScroll: true }), 300);
  });
}
