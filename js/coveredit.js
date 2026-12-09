// Her calendar cover, set like an iPhone wallpaper (9 Dec 2026, her ask: "preview the colour of the calendar with my pic,
// crop or move the image, the system from Apple when changing background, add a depth effect, seamless").
// Full screen: her photo fills the phone exactly as it will on the calendar, with the real date on top and a week of her
// own calendar in each ink colour underneath. One finger moves it, two fingers zoom (never smaller than the screen),
// Depth effect lifts the subject in front of the big date (Apple's subject lift on the phone, see UTSDepth). Cancel keeps
// everything as it was; Done hands back where the picture sits, the ink and the depth choice. Nothing is saved here.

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

/* opts: { src, fit, ink, inks: [[key, colour, name]], depth, fg (url), depthOk, cutout: async () => url|null,
           hero: { y, m, wd, n, cy }, heroH, week: [{ n, k: 'p'|'f'|'o'|'' }], tr: text => text, toast } */
export function coverEditor(o) {
  return new Promise(done => {
    const T = o.tr || (x => x), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let ink = o.ink, depth = !!(o.depth && o.fg), fg = o.fg || null, busy = false;
    const el = document.createElement('div'); el.className = 'cve'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', T('Adjust your cover'));
    el.style.setProperty('--ck', ink); el.style.setProperty('--hh', `${Math.round(o.heroH || innerHeight * .56)}px`);
    const h = o.hero || {};
    el.innerHTML = `<div class="cve-stage"><img class="cve-img" alt="" draggable="false"></div><i class="cve-veil" aria-hidden="true"></i>
      <div class="cve-hd" aria-hidden="true"><b class="cve-y">${esc(h.y)}</b><b class="cve-m">${esc(h.m)}</b><small class="cve-doy">${esc(h.wd)}</small><b class="cve-n">${esc(h.n)}</b>${h.cy ? `<span class="cve-cy">${esc(h.cy)}</span>` : ''}</div>
      <div class="cve-fgw" aria-hidden="true"><img class="cve-fg" alt="" draggable="false" hidden></div>
      <div class="cve-top"><button class="cve-btn" data-k="no">${esc(T('Cancel'))}</button><button class="cve-btn go" data-k="ok">${esc(T('Done'))}</button></div>
      <p class="cve-hint" aria-live="polite">${esc(T('Pinch to zoom, drag to move'))}</p>
      <div class="cve-bot">
        <div class="cve-card"><div class="cve-wk">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(d => `<span>${T(d)}</span>`).join('')}</div>
          <div class="cve-days">${(o.week || []).map(d => `<i class="${d.k ? 'k-' + d.k : ''}">${d.n ? esc(d.n) : ''}</i>`).join('')}</div></div>
        <div class="cve-inks" role="radiogroup" aria-label="${esc(T('Ink colour'))}">${o.inks.map(([k, c, n]) => `<button class="cve-ink ${c === ink ? 'on' : ''}" role="radio" aria-checked="${c === ink}" data-c="${c}" style="--c:${c}" aria-label="${esc(T(n))}"><i></i></button>`).join('')}</div>
        ${o.depthOk ? `<button class="cve-depth ${depth ? 'on' : ''}" aria-pressed="${depth}"><span class="cve-dic" aria-hidden="true"><i></i><i></i></span><b>${esc(T('Depth effect'))}</b></button>` : ''}
      </div>`;
    const img = el.querySelector('.cve-img'), fgi = el.querySelector('.cve-fg'), stage = el.querySelector('.cve-stage'), hint = el.querySelector('.cve-hint');
    // the editor starts where the picture already sits; f is kept as (cx, cy, s) so it fits any screen later
    let f = { cx: .5, cy: .5, s: 1, ...(o.fit || {}) }, g = null, raf = 0;
    const draw = () => { raf = 0; if (!g) return; const st = `left:${g.x.toFixed(1)}px;top:${g.y.toFixed(1)}px;width:${g.w.toFixed(1)}px;height:${g.h.toFixed(1)}px`; img.style.cssText = st; fgi.style.cssText = st; };
    const out = () => { if (!raf) raf = requestAnimationFrame(draw); };
    const toFit = () => { const W = innerWidth, H = innerHeight, base = Math.max(W / img.naturalWidth, H / img.naturalHeight); f = { cx: (W / 2 - g.x) / g.w, cy: (H / 2 - g.y) / g.h, s: g.w / (img.naturalWidth * base) }; };
    const fresh = () => { g = geo(img.naturalWidth, img.naturalHeight, innerWidth, innerHeight, f); out(); };
    img.onload = () => { fresh(); el.classList.add('ready'); };
    img.onerror = () => { close(null); o.toast?.(T('Couldn’t read that photo')); };
    img.src = o.src;
    const showFg = () => { fgi.hidden = !(depth && fg); if (fg && fgi.getAttribute('src') !== fg) fgi.src = fg; };
    showFg();

    // one finger moves, two zoom around the point between them; the picture always covers the screen
    const P = new Map(); let c0 = null, d0 = 0;
    const centre = () => { const a = [...P.values()]; const x = a.reduce((s, p) => s + p[0], 0) / a.length, y = a.reduce((s, p) => s + p[1], 0) / a.length;
      return [x, y, a.length > 1 ? a.reduce((s, p) => s + Math.hypot(p[0] - x, p[1] - y), 0) / a.length : 0]; };
    const reset = () => { if (!P.size) { c0 = null; return; } const [x, y, d] = centre(); c0 = [x, y]; d0 = d; };
    stage.addEventListener('pointerdown', e => { if (!g) return; try { stage.setPointerCapture(e.pointerId); } catch {} P.set(e.pointerId, [e.clientX, e.clientY]); reset(); hint.classList.add('off'); });
    stage.addEventListener('pointermove', e => {
      if (!P.has(e.pointerId) || !c0) return; P.set(e.pointerId, [e.clientX, e.clientY]);
      const [x, y, d] = centre(), W = innerWidth, H = innerHeight, base = Math.max(W / img.naturalWidth, H / img.naturalHeight), w0 = img.naturalWidth * base;
      let k = P.size > 1 && d0 > 4 ? d / d0 : 1; k = Math.max(w0 / g.w, Math.min(w0 * 4 / g.w, k));
      const nx = x - (c0[0] - g.x) * k, ny = y - (c0[1] - g.y) * k, nw = g.w * k, nh = g.h * k;
      g = { x: Math.min(0, Math.max(W - nw, nx)), y: Math.min(0, Math.max(H - nh, ny)), w: nw, h: nh }; c0 = [x, y]; d0 = d; out();
    });
    const up = e => { if (!P.delete(e.pointerId)) return; reset(); if (g) toFit(); };
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up); stage.addEventListener('lostpointercapture', up);
    // iOS: no page scroll, no rubber band, no pinch-zoom of the whole page while she moves her photo
    const hold = e => { if (e.cancelable) e.preventDefault(); };
    stage.addEventListener('touchstart', hold, { passive: false }); stage.addEventListener('touchmove', hold, { passive: false });
    ['gesturestart', 'gesturechange'].forEach(t => el.addEventListener(t, hold, { passive: false }));
    const onResize = () => { if (g) fresh(); }; addEventListener('resize', onResize);

    el.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.classList.contains('cve-ink')) { ink = b.dataset.c; el.style.setProperty('--ck', ink); el.querySelectorAll('.cve-ink').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); }); return; }
      if (b.classList.contains('cve-depth')) {
        if (busy) return;
        if (depth) { depth = false; } else if (fg) { depth = true; } else {
          busy = true; b.classList.add('busy'); b.querySelector('b').textContent = T('Finding the subject…');
          let u = null; try { u = await o.cutout(); } catch {} busy = false; b.classList.remove('busy'); b.querySelector('b').textContent = T('Depth effect');
          if (!el.isConnected) return;
          if (!u) { o.toast?.(T('No clear subject in this photo for the depth effect')); return; }
          fg = u; depth = true;
        }
        b.classList.toggle('on', depth); b.setAttribute('aria-pressed', depth); showFg(); return;
      }
      if (b.dataset.k === 'no') close(null);
      if (b.dataset.k === 'ok') { if (g) toFit(); close({ fit: { cx: +f.cx.toFixed(4), cy: +f.cy.toFixed(4), s: +f.s.toFixed(3) }, ink, depth: !!(depth && fg), fg }); }
    });
    const key = e => { if (e.key === 'Escape') close(null); }; addEventListener('keydown', key);
    function close(r) {
      removeEventListener('resize', onResize); removeEventListener('keydown', key);
      if (calm) el.remove(); else { el.classList.add('out'); setTimeout(() => el.remove(), 280); }
      done(r);
    }
    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add('in'));
    setTimeout(() => el.querySelector('.cve-btn.go')?.focus({ preventScroll: true }), 300);
  });
}
