// 9 Dec 2026 (her ask: "it went back to the loading screen in the middle of Taeri's tour, make sure that never happens"):
// when iOS runs short of memory it can restart the page inside the app, which used to replay this whole opening. If the
// app was in use a moment ago (its heartbeat is a few seconds old) or the restart happens while the app is in the
// background, the opening is skipped and she lands straight back where she was.
(function () {
  var b = null; try { b = localStorage.getItem('uts.beat'); } catch (e) {}
  var fresh = b && b !== 'h' && Date.now() - +b < 5000;
  if (!(fresh || document.visibilityState === 'hidden')) return;
  window.__utsResumed = true;
  var el = document.getElementById('splash'); if (el) el.remove();
})();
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

  // her intro video plays once behind the lotus and holds its last frame; if it can't play (Low Power Mode, reduced
  // motion, no video), the last frame shows as a still picture instead
  (function () {
    var v = document.querySelector('#splash .sx-vid'), st = document.querySelector('#splash .sx-still'); if (!v || !st) return;
    // 10 Dec 2026 (her three loading screens): the one for her phase's inner season, chosen by the app the last time it ran
    // (winter haze for the period, mint for the follicular spring, vintage pink for ovulation and the luteal autumn). First launch: pink.
    var k = 'pink'; try { k = localStorage.getItem('uts.sk') || 'pink'; } catch (e) {}
    if (!/^(pink|mint|haze)$/.test(k)) k = 'pink';
    var sp = document.getElementById('splash'); if (sp) sp.style.backgroundColor = { pink: '#886d74', mint: '#72817c', haze: '#827e88' }[k];
    st.style.backgroundImage = 'url(images/splash/intro-' + k + '-end.webp)'; v.src = 'images/splash/intro-' + k + '.mp4';
    var still = function () { st.classList.add('on'); }, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calm) { v.remove(); still(); return; }
    v.addEventListener('playing', function () { v.classList.add('on'); st.classList.remove('on'); clearTimeout(t); }, { once: true });
    v.addEventListener('ended', function () { still(); });
    var t = setTimeout(still, 450);
    var p = v.play(); if (p && p.catch) p.catch(still);
  })();

  // stays at least until the lotus has opened, and until the app has drawn its first screen
  (function () {
    var t0 = Date.now(), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, min = calm ? 250 : 1650, done = false;
    function hide() { if (done) return; done = true; var el = document.getElementById('splash'); if (!el) return;
      setTimeout(function () { el.classList.add('out'); try { performance.mark('uts-splash-out'); } catch (e) {} setTimeout(function () { el.remove(); }, 380); }, Math.max(0, min - (Date.now() - t0))); }
    window.__appReady = hide;
    setTimeout(hide, 6000); // never trap her behind it
  })();
