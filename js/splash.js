// The opening splash: the lotus animation and when the splash may leave. In its own file so no inline script is needed (30 Nov 2026).
  // The bud rises from the water (0.06 to 0.42 s), then the petals open ring by ring (0.27 to 1.17 s).
  (function () {
    var cv = document.querySelector('#splash .sx-lo'), rf = document.querySelector('#splash .sx-rf'); if (!cv || !cv.getContext || !window.Lotus) return;
    var L = Lotus(cv, { size: .43 }), R = Lotus(rf, { size: .43 }), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, t0 = performance.now();
    function frame(now) {
      var ms = calm ? 9999 : now - t0, rise = Lotus.easeOut(Lotus.clamp((ms - 60) / 360)), e = Lotus.clamp((ms - 270) / 900), ee = e * e * (3 - 2 * e);
      cv.style.opacity = Lotus.clamp(rise * 1.6); cv.style.transform = 'translateY(' + ((1 - rise) * 18) + 'px)';
      L.render(ee, ms, { cy: .81 }); R.render(ee, ms, { cy: .81 }); rf.style.opacity = .3 * rise;
      if (!calm && document.getElementById('splash')) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  })();

  // stays at least until the lotus has opened, and until the app has drawn its first screen
  (function () {
    var t0 = Date.now(), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, min = calm ? 250 : 1650, done = false;
    function hide() { if (done) return; done = true; var el = document.getElementById('splash'); if (!el) return;
      setTimeout(function () { el.classList.add('out'); try { performance.mark('uts-splash-out'); } catch (e) {} setTimeout(function () { el.remove(); }, 380); }, Math.max(0, min - (Date.now() - t0))); }
    window.__appReady = hide;
    setTimeout(hide, 6000); // never trap her behind it
  })();
