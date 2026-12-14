// 9 Dec 2026 (her ask: "it went back to the loading screen in the middle of Taeri's tour, make sure that never happens"):
// when iOS runs short of memory it can restart the page inside the app, which used to replay this whole opening. If the
// app was in use a moment ago (its heartbeat is a few seconds old) or the restart happens while the app is in the
// background, the opening is skipped and she lands straight back where she was.
(function () {
  var b = null; try { b = localStorage.getItem('uts.beat'); } catch (e) {}
  // 13 Dec 2026: a page that iOS prewarms or loads in the background keeps its opening (it starts once she sees it);
  // only a restart within 2 minutes of her using the app skips it
  var hid = b && b.indexOf('h:') === 0, at = hid ? +b.slice(2) : +b;
  var fresh = b && at && (hid ? Date.now() - at < 120000 : Date.now() - at < 5000);
  if (!fresh) return;
  window.__utsResumed = true;
  var el = document.getElementById('splash'); if (el) el.remove();
})();
var t0v = 0, goAt = 0, goQ = [];
function whenSeen(fn) { if (document.visibilityState !== 'hidden') return fn(); var on = function () { if (document.visibilityState === 'hidden') return; document.removeEventListener('visibilitychange', on); fn(); }; document.addEventListener('visibilitychange', on); }
// 14 Dec 2026 (her ask: "still laggy when I open the app, the intro must always be seamless"): the opening rests on the video's
// first frame while the app draws Home and her 3D flower (the busy part), then the lotus and the video play in one smooth go
// with nothing else running. The app calls __utsGo when it is ready; after 1.5 s it plays anyway.
function onGo(f) { if (goAt) f(); else goQ.push(f); }
function goNow() { if (goAt) return; goAt = Date.now(); try { performance.mark('uts-go'); } catch (e) {} var q = goQ; goQ = []; q.forEach(function (f) { f(); }); }
window.__utsGo = function () { whenSeen(goNow); };
whenSeen(function () { setTimeout(goNow, 1500); });
// The opening splash: the lotus animation and when the splash may leave. In its own file so no inline script is needed (30 Nov 2026).
  // The bud rises from the water (0.06 to 0.42 s), then the petals open ring by ring (0.27 to 1.17 s).
  (function () {
    var cv = document.querySelector('#splash .sx-lo'), rf = document.querySelector('#splash .sx-rf'); if (!cv || !cv.getContext || !window.Lotus) return;
    // the mirror canvas is hidden in the video opening: it is no longer drawn every frame for nothing
    var vid = document.getElementById('splash').classList.contains('vid'), L = Lotus(cv, { size: .43 }), R = vid ? null : Lotus(rf, { size: .43 }), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, t0 = 0;
    function frame(now) {
      var ms = calm ? 9999 : now - t0, rise = Lotus.easeOut(Lotus.clamp((ms - 60) / 360)), e = Lotus.clamp((ms - 270) / 900), ee = e * e * (3 - 2 * e);
      cv.style.opacity = Lotus.clamp(rise * 1.6); cv.style.transform = 'translateY(' + ((1 - rise) * 18) + 'px)';
      L.render(ee, ms, { cy: .81 }); if (R) { R.render(ee, ms, { cy: .81 }); rf.style.opacity = .3 * rise; }
      if (!calm && document.getElementById('splash')) requestAnimationFrame(frame);
    }
    onGo(function () { requestAnimationFrame(function (now) { t0 = now; frame(now); }); });
  })();

  // her intro video plays once behind the lotus and holds its last frame; if it can't play (Low Power Mode, reduced
  // motion, no video), the last frame shows as a still picture instead
  (function () {
    var v = document.querySelector('#splash .sx-vid'), st = document.querySelector('#splash .sx-still'); if (!v || !st) return;
    // 10 Dec 2026, later (her ask): back to her pink "Intro Underskin" video with the flowing script wordmark; the three
    // season videos (pixel lettering) are retired, still in git history (commit b17a5d3) if she wants them again.
    st.style.backgroundImage = 'url(images/splash/intro-end.webp)'; v.src = 'images/splash/intro.mp4';
    var still = function () { st.classList.add('on'); }, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calm) { v.remove(); still(); return; }
    var go = function () {
    v.addEventListener('playing', function () { v.classList.add('on'); st.classList.remove('on'); clearTimeout(t); t0v = Date.now(); }, { once: true });
    v.addEventListener('ended', function () { still(); });
    t = setTimeout(still, 900);
    var p = v.play(); if (p && p.catch) p.catch(still);
    }, t = 0;
    onGo(go);
  })();

  // stays until the lotus has opened and the video has played to its end, counted from when they started (not from launch)
  (function () {
    var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, done = false;
    function hide() { if (done) return; if (document.visibilityState === 'hidden') { whenSeen(hide); return; } if (!goAt) { onGo(hide); return; } done = true; var el = document.getElementById('splash'); if (!el) return;
      (function out() { var need = calm ? 250 : 1250; if (t0v) need = Math.max(need, t0v - goAt + 1200); // the intro video is 1.17 s
        var wait = goAt + need - Date.now(); if (wait > 15) return setTimeout(out, wait);
        el.classList.add('out'); try { performance.mark('uts-splash-out'); } catch (e) {} setTimeout(function () { el.remove(); }, 380); })(); }
    window.__appReady = hide;
    whenSeen(function () { setTimeout(hide, 6000); }); // never trap her behind it
  })();
