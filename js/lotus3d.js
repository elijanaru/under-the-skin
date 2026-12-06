// Home hero: her cycle lotus on a living pond (4 Dec 2026, her asks: "the lotus and the surrounding water animating", no
// bubble, a realistic watery background, sharp and polished). The lotus is real: five photos of the same flower turned into
// 3D in Tripo (2K textures). Slim bud on her period, opening as estrogen rises, full bloom around ovulation, closing again
// before her next period. Behind it a photo-real dusk pond (images/pond-dusk.webp, made in Gemini) that moves: the water
// sways gently. Only when she opens the app, one real ripple rolls out from the stem while yesterday's flower opens
// (or closes) into today's (her ask 4 Dec 2026: no constant 2D circles). The flower glows from inside (light through the petals, a gold
// heart, a soft halo), rim light catches the petal edges, it turns slowly, and the light and water shift as she tilts her phone
// (the pointer on a computer). The hero photo stays if 3D can't run.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const STAGES = ['stage1-slim-bud', 'stage2-green-bud', 'stage3-pink-bud', 'stage4-swelling-bud', 'stage5-full-bloom'];
const SIZE = [0.84, 0.9, 0.94, 1, 1.04];
const HEAD = 0.68, MAXR = 0.41; // 5 Dec 2026, her ask: the whole flower a little bigger
const cached = {};
let played = false; // the opening transition plays once per app launch, not on every visit to Home

// one loader for the whole app, and a way to start fetching and decoding today's flower early (during the splash),
// so Home never waits on a 3 MB model (her ask 4 Dec 2026: "it has to load very fast")
let LOADER = null;
const loaderOf = () => { if (!LOADER) { LOADER = new GLTFLoader(); LOADER.setMeshoptDecoder(MeshoptDecoder); } return LOADER; };
const pending = {};
function getStage(i) {
  const url = `models/lotus/${STAGES[i]}.glb`;
  if (cached[url]) return Promise.resolve(cached[url]);
  return pending[url] || (pending[url] = new Promise((res, rej) => loaderOf().load(url, gl => { cached[url] = gl; delete pending[url]; res(gl); }, undefined, e => { delete pending[url]; rej(e); })));
}
export function preload(cd, L, P, ov, fixed) { try { return getStage(fixed != null ? fixed : stageOf(openness(cd, L, P, ov))).catch(() => {}); } catch { return Promise.resolve(); } }

export function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

// 0 = tight bud, 1 = full bloom (the maths lives in cycle.js, so Home knows the stage before 3D has loaded)
import { lotusOpen as openness, lotusStage as stageOf } from './cycle.js';
export { openness, stageOf };

function canvasTex(size, draw) {
  const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const softDot = (inner, outer) => canvasTex(64, (g, n) => { const r = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); r.addColorStop(0, inner); r.addColorStop(1, outer); g.fillStyle = r; g.fillRect(0, 0, n, n); });

// the pond photo as living water: cover-fit to the hero, its ripple centre pinned under the flower, gently swaying,
// and, only on the opening transition, one ripple that rolls out from the stem and dies away (lit like real water)
const POND = { src: 'images/pond-dusk.webp', aspect: 896 / 1200, ring: [0.497, 0.492] };
function pondMat(tex) {
  return new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false,
    uniforms: { map: { value: tex }, t: { value: 0 }, burst: { value: -1 }, Z: { value: 1.12 }, A: { value: 1 }, I: { value: POND.aspect }, sc: { value: new THREE.Vector2(.5, .5) }, ring: { value: new THREE.Vector2(...POND.ring) }, ex: { value: 1 }, tilt: { value: new THREE.Vector2() } },
    vertexShader: 'varying vec2 vS; void main(){ vS = position.xy * .5 + .5; gl_Position = vec4(position.xy, .9999, 1.); }',
    fragmentShader: `
      uniform sampler2D map; uniform float t, burst, Z, A, I, ex; uniform vec2 sc, ring, tilt; varying vec2 vS;
      vec2 o(vec2 s){ return vec2(s.x, 1. - (1. - s.y) * ex); }                   // the hero box, when the canvas runs on below it
      vec2 cover(vec2 s){ vec2 d = s - .5; float z = Z; if (A < I) d.x *= A / I; else d.y *= I / A; return d / z + .5; }
      void main(){
        vec2 uv = cover(o(vS)) + (ring - cover(o(sc))) + tilt * .03;                 // the photo's rings sit right under the flower
        vec2 d = (uv - ring) * vec2(I, 1.); float r = length(d);
        float f = burst * .1, x = r - f;                                           // the ripple's front moves outward
        float env = burst < 0. ? 0. : exp(-x * x / .0022) * exp(-burst * .55) * smoothstep(.0, .3, burst) * smoothstep(.0, .03, r);
        float waves = sin(x * 180.) * env, slope = cos(x * 180.) * env;            // height and slope of the water
        uv += normalize(d + 1e-5) * waves * .0035 / vec2(I, 1.);                     // refraction
        uv += vec2(sin(uv.y * 38. + t * .8), cos(uv.x * 31. - t * .6)) * .0011; // the whole pond sways a little
        vec3 c = texture2D(map, clamp(vec2(uv.x, abs(uv.y)), .001, .999)).rgb; // past the photo's lower edge the water is mirrored, so it runs on seamlessly
        c *= 1. + slope * .16; c += vec3(1., .94, .97) * pow(max(0., slope), 3.) * .2; // lit side bright, far side in shade
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  });
}

function measure(root) { // where the stem meets the flower head, so every stage sits on the water the same way
  root.updateMatrixWorld(true);
  const v = new THREE.Vector3(), pts = [];
  root.traverse(o => { if (o.isMesh) { const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i += 2) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); pts.push(v.x, v.y, v.z); } } });
  let minY = Infinity, maxY = -Infinity; for (let i = 1; i < pts.length; i += 3) { minY = Math.min(minY, pts[i]); maxY = Math.max(maxY, pts[i]); }
  const H = maxY - minY, N = 60; let cx = 0, cz = 0, cn = 0;
  for (let i = 0; i < pts.length; i += 3) if (pts[i + 1] > maxY - H * .25) { cx += pts[i]; cz += pts[i + 2]; cn++; }
  cx /= cn || 1; cz /= cn || 1;
  const x0 = new Float32Array(N).fill(Infinity), x1 = new Float32Array(N).fill(-Infinity), z0 = new Float32Array(N).fill(Infinity), z1 = new Float32Array(N).fill(-Infinity), w = new Float32Array(N);
  for (let i = 0; i < pts.length; i += 3) { const s = Math.min(N - 1, Math.floor((pts[i + 1] - minY) / H * N));
    x0[s] = Math.min(x0[s], pts[i]); x1[s] = Math.max(x1[s], pts[i]); z0[s] = Math.min(z0[s], pts[i + 2]); z1[s] = Math.max(z1[s], pts[i + 2]); }
  for (let s = 0; s < N; s++) w[s] = x1[s] > x0[s] ? Math.max(x1[s] - x0[s], z1[s] - z0[s]) / 2 : 0;
  let m = 0; for (let s = 1; s < N; s++) if (w[s] > w[m]) m = s;
  let s = m; while (s > 0 && w[s - 1] > w[m] * .16) s--;
  return { base: minY + s / N * H, top: maxY, cx, cz, width: w[m] };
}

// The monthly butterfly (her Easter egg, 4 Dec 2026): pastel blue wings with a lilac blush and pearl dots, painted once
// on a canvas, on a slim dark body. Each wing is hinged on the body so it can flap and fold.
function makeButterfly(aniso) {
  const wingTex = (upper) => canvasTex(256, (g, n) => {
    g.save(); g.translate(8, n / 2);
    const path = new Path2D();
    if (upper) { path.moveTo(0, -6); path.bezierCurveTo(60, -120, 210, -118, 236, -70); path.bezierCurveTo(250, -40, 200, 0, 120, 10); path.bezierCurveTo(60, 14, 10, 8, 0, 4); }
    else { path.moveTo(0, -2); path.bezierCurveTo(70, -6, 170, 10, 190, 60); path.bezierCurveTo(205, 104, 150, 122, 110, 104); path.bezierCurveTo(60, 80, 14, 30, 0, 6); }
    const gr = g.createRadialGradient(0, 0, 4, 0, 0, upper ? 240 : 200);
    gr.addColorStop(0, '#5b78b8'); gr.addColorStop(.35, '#8fb0e6'); gr.addColorStop(.7, '#c9d8f6'); gr.addColorStop(.9, '#e9c6e2'); gr.addColorStop(1, '#f6e2f0');
    g.fillStyle = gr; g.fill(path);
    g.clip(path); g.strokeStyle = 'rgba(40,52,96,.35)'; g.lineWidth = 2.2;              // a few fine veins
    for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(0, 0); const a = (upper ? -1.25 : .05) + i * (upper ? .28 : .3); g.quadraticCurveTo(Math.cos(a) * 90, Math.sin(a) * 70, Math.cos(a) * 260, Math.sin(a) * 200); g.stroke(); }
    g.strokeStyle = 'rgba(46,58,104,.85)'; g.lineWidth = 9; g.stroke(path);            // dark edge with pearl dots
    g.fillStyle = 'rgba(255,255,255,.9)';
    const dots = upper ? [[214, -78], [226, -58], [222, -38], [196, -20]] : [[176, 66], [164, 92], [136, 104]];
    dots.forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 5, 0, Math.PI * 2); g.fill(); });
    g.restore();
  });
  const mat = tex => { tex.anisotropy = aniso; return new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: .4, side: THREE.DoubleSide, roughness: .55, metalness: .1, emissive: new THREE.Color(0x8fb0e6), emissiveMap: tex, emissiveIntensity: .25 }); };
  const up = mat(wingTex(true)), lo = mat(wingTex(false));
  const S = .075; // one wing ~7.5 cm in scene units: small next to the flower head
  const geo = new THREE.PlaneGeometry(S, S); geo.translate(S / 2 - S * .03, 0, 0); geo.rotateX(-Math.PI / 2); // hinge on the body (x = 0), lying flat
  const wing = (m, side, back) => { const w = new THREE.Mesh(geo, m); w.scale.set(side, 1, back ? .9 : 1); w.position.z = back ? .012 : -.01; w.rotation.y = side * (back ? -.35 : .25); const h = new THREE.Group(); h.add(w); return h; };
  const g = new THREE.Group(), wings = [];
  [[up, 1, 0], [up, -1, 0], [lo, 1, 1], [lo, -1, 1]].forEach(([m, sd, b]) => { const h = wing(m, sd, b); h.userData.side = sd; wings.push(h); g.add(h); });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(.0045, .04, 4, 8), new THREE.MeshStandardMaterial({ color: 0x2a2f48, roughness: .6 }));
  body.rotation.x = Math.PI / 2; g.add(body);
  const ant = new THREE.LineBasicMaterial({ color: 0x2a2f48 });
  [-1, 1].forEach(sd => g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, -.022), new THREE.Vector3(sd * .012, .012, -.042)]), ant)));
  g.rotation.y = Math.PI; // head forward: lookAt points +z where it flies
  const o = new THREE.Group(); o.add(g); o.userData.wings = wings; o.visible = false; return o;
}

// poster: { t0, el } when a saved picture of this very scene already lies over the canvas (it is removed once the live 3D
// has drawn the same frame). onPoster(blob, t): called once with a picture of the finished scene, for the next visit.
export function mountPond(canvas, { cd, L, P, ov, fixed = null, onReady, onFail, start, butterfly, onButterfly, poster = null, onPoster = null, onFirst = null, motion = null, onTap = null } = {}) { // start: a promise, the flower waits for it (the opening splash)
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('lowpower');
  const stage = fixed != null ? fixed : stageOf(openness(cd, L, P, ov)), open = stage / 4; // fixed: on the pill without a pack, a calm pink bud
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setClearColor(0x000000, 0); // see-through until the pond photo is loaded: the same photo shows as the canvas's CSS background
  renderer.setPixelRatio(Math.min(2.5, window.devicePixelRatio || 1)); // sharp on iPhone screens, a third less work than 3x so scrolling stays smooth
  renderer.toneMapping = THREE.AgXToneMapping; renderer.toneMappingExposure = 1.05; // soft, photographic highlights like the pond photo
  const aniso = renderer.capabilities.getMaxAnisotropy();
  renderer.localClippingEnabled = true;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.45;
  const camera = new THREE.PerspectiveCamera(34, 1, 0.05, 40);

  // the photo's dusk light: the bright pink-lavender sky behind the flower shines through the petals (backlight),
  // the pale sky above fills softly, the dark teal water bounces cool light up from below, a warm gold heart inside
  scene.add(new THREE.HemisphereLight(0xeadff0, 0x3e5866, 0.75));
  const key = new THREE.DirectionalLight(0xf6e6f0, .55); key.position.set(-.8, 2.2, 1.4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffd6e6, 2.6); rim.position.set(.3, 1.3, -2); scene.add(rim);
  const moon = new THREE.DirectionalLight(0xa9bfd6, .35); moon.position.set(1.8, .4, .6); scene.add(moon);
  const gold = new THREE.PointLight(0xffd7a8, 0, .9, 2); scene.add(gold);

  let pondIn = null; const pondReady = new Promise(r => { pondIn = r; });
  const pondTex = new THREE.TextureLoader().load(POND.src, tx => { // the flower is lit by the pond photo itself, so its colours match
    if (!alive) return; pondIn(); const e = new THREE.Texture(tx.image); e.mapping = THREE.EquirectangularReflectionMapping; e.colorSpace = THREE.SRGBColorSpace; e.needsUpdate = true;
    const old = scene.environment; scene.environment = pmrem.fromEquirectangular(e).texture; scene.environmentIntensity = .9; old?.dispose?.(); e.dispose();
  }); pondTex.colorSpace = THREE.SRGBColorSpace; pondTex.anisotropy = aniso;
  pondTex.minFilter = THREE.LinearFilter; pondTex.generateMipmaps = false;
  const pond = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), pondMat(pondTex)); pond.frustumCulled = false; pond.renderOrder = -1; scene.add(pond);
  const base = new THREE.Vector3();

  // the halo behind the flower, brighter the more it opens
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDot('rgba(255,214,150,.95)', 'rgba(255,170,190,0)'), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 }));
  halo.position.set(0, HEAD * .5, -.25); halo.scale.setScalar(.7 + .7 * open); scene.add(halo);
  // warm sparkles drifting up through the air
  const N = reduce ? 0 : 22, sp = new Float32Array(N * 3), seeds = [];
  for (let i = 0; i < N; i++) seeds.push([(Math.random() - .5) * 3.4, Math.random(), (Math.random() - .5) * 3 - .4, .15 + Math.random() * .25]);
  const sGeo = new THREE.BufferGeometry(); sGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const sparkles = new THREE.Points(sGeo, new THREE.PointsMaterial({ map: softDot('rgba(255,236,190,1)', 'rgba(255,220,170,0)'), size: .035, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  scene.add(sparkles);

  const flower = new THREE.Group(); scene.add(flower);
  const bfly = butterfly && !reduce ? makeButterfly(renderer.capabilities.getMaxAnisotropy()) : null; if (bfly) flower.add(bfly); // rides with the flower's slow turn, so it stays on its petal
  let bT = -1, bPath = null;
  let alive = true, raf = 0, visible = true, fade = 0, born = 0, headY = HEAD * .45, pondOK = false, lined = false;
  const get = getStage;
  const above = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -.004)], below = [new THREE.Plane(new THREE.Vector3(0, -1, 0), 0)];
  // one lotus standing on the water with its reflection; size 1 = the main flower
  function plant(gl, i, size, dim) {
    const inner = gl.scene.clone(true), box = measure(inner);
    const k = Math.min(HEAD * SIZE[i] / (box.top - box.base), MAXR * SIZE[i] / box.width) * size;
    inner.scale.setScalar(k); inner.position.set(-box.cx * k, -box.base * k - .02, -box.cz * k);
    inner.traverse(o => { if (!o.isMesh) return;
      const m = o.material = o.material.clone();
      [m.map, m.normalMap, m.roughnessMap].forEach(tx => { if (tx) tx.anisotropy = aniso; }); // crisp petals at an angle
      m.emissive = new THREE.Color(0xffc6de); m.emissiveMap = m.map; m.emissiveIntensity = .26 * dim; // light seems to pass through the petals
      m.envMapIntensity = .7; m.roughness = Math.max(m.roughness ?? .6, .62); m.side = THREE.DoubleSide; m.clippingPlanes = above; m.transparent = true; m.opacity = 0; o.renderOrder = 2; });
    const up = new THREE.Group(); up.add(inner);
    const down = up.clone(true); down.scale.y = -1; // its reflection, softer and darker
    down.traverse(o => { if (!o.isMesh) return; const m = o.material = o.material.clone(); m.clippingPlanes = below; m.color = new THREE.Color(0x6f7f95); m.emissiveIntensity = .02; o.renderOrder = 1; });
    const g = new THREE.Group(); g.add(up, down); g.userData.h = (box.top - box.base) * k; return g;
  }
  // 4 Dec 2026 (her ask: "make it seamless, more like fade in", no 2D circles): only today's flower, no ripple. It is
  // compiled and its textures sent to the GPU before it shows, so it never stutters.
  // Later on 4 Dec 2026, her ask: when the app opens the flower is simply there. It loads behind the opening splash and is whole
  // the moment the splash lifts; only if the phone was slower than the splash does it take a short, soft fade.
  const from = -1;
  let compiling = null, oldG = null, newG = null, lifted = !start, liftedAt = start ? 0 : performance.now(), quick = false;
  if (start) Promise.resolve(start).then(() => { lifted = true; liftedAt = performance.now(); });
  get(stage).then(gl => {
    if (!alive) return;
    newG = plant(gl, stage, 1, 1); flower.add(newG); headY = newG.userData.h * .45;
    return pondReady.then(async () => {
      if (!alive) return;
      try { fadeIn(newG, .001); newG.traverse(o => { if (o.isMesh) [o.material.map, o.material.normalMap, o.material.roughnessMap, o.material.emissiveMap].forEach(t => t && renderer.initTexture(t)); });
        if (renderer.compileAsync) await (compiling = renderer.compileAsync(scene, camera)); else renderer.compile(scene, camera); } catch {}
      compiling = null;
      if (alive) { born = performance.now(); quick = lifted && !reduce && !played && !poster; played = true; }
    });
  }).catch(() => { if (alive) onFail && onFail(); });

  // Home's water runs on below the hero (--pond-ext, 4 Dec 2026, her ask: down to the meditating woman); the lotus,
  // camera and photo stay framed to the hero box (h0), the extra rows are simply more of the same view below it
  let h0 = 1, ex = 1;
  function resize() {
    const r = canvas.getBoundingClientRect(), w = Math.max(1, r.width), h = Math.max(1, r.height), ext = parseFloat(getComputedStyle(canvas).getPropertyValue('--pond-ext')) || 0;
    h0 = Math.max(1, h - ext); ex = h / h0;
    renderer.setSize(w, h, false); camera.aspect = w / h0; lined = false;
    camera.fov = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(43) / 2) / camera.aspect) * 180 / Math.PI; // always about the same width of pond, on any phone
    // the lotus sits in the upper third of the hero, the day and numbers float over the water below it
    camera.setViewOffset(w, h0, 0, -h0 * .05, w, h); camera.updateProjectionMatrix();
  }
  resize();
  const ro = new ResizeObserver(resize); ro.observe(canvas);
  // it only lives while the lotus itself is on screen (5 Dec 2026, her ask: no lag, the immersive part only at the top);
  // scrolled further down, the last frame simply stays as the water picture and nothing moves with the phone
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting && e.boundingClientRect.top > -h0 * .5; natVis?.(); },
    { threshold: Array.from({ length: 21 }, (_, i) => i / 20) }); io.observe(canvas);

  // tilt: the phone's angle (asks once on iPhone, on her first tap), or the pointer on a computer
  let tx = 0, ty = 0, ax = 0, ay = 0, tiltOn = false;
  // the resting angle follows how she holds the phone (slow drift), so only turning it moves the scene
  let g0 = null, b0 = null;
  const onTilt = e => { if (!visible || e.gamma == null || e.beta == null) return; if (g0 == null) { g0 = e.gamma; b0 = e.beta; } g0 += (e.gamma - g0) * .012; b0 += (e.beta - b0) * .012;
    tx = Math.max(-1, Math.min(1, (e.gamma - g0) / 22)); ty = Math.max(-1, Math.min(1, (e.beta - b0) / 22)); };
  const onPointer = e => { const r = canvas.getBoundingClientRect(); tx = Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width * 2 - 1)); ty = Math.max(-1, Math.min(1, (e.clientY - r.top) / r.height * 2 - 1)); };
  const DOE = window.DeviceOrientationEvent;
  const startTilt = () => { if (tiltOn || reduce || motion) return; tiltOn = true; window.addEventListener('deviceorientation', onTilt); };
  const askTilt = () => { if (tiltOn || reduce || motion || !DOE || typeof DOE.requestPermission !== 'function') return; DOE.requestPermission().then(s => { if (s === 'granted') startTilt(); }).catch(() => {}); };
  if (DOE && typeof DOE.requestPermission !== 'function') startTilt();
  const host = canvas.parentElement; document.addEventListener('pointerdown', askTilt, { once: true });
  // in the app: the phone's own motion sensor (gravity direction), turned into the same angles the web gives, and only
  // running while the lotus is on screen and the app is open
  let natOn = false;
  const natTilt = d => { const gx = Math.max(-1, Math.min(1, +d.x || 0)); onTilt({ gamma: Math.asin(gx) * 57.3, beta: Math.atan2(-(+d.y || 0), -(+d.z || 0)) * 57.3 }); };
  const natSet = on => { on = !!on && !reduce && alive; if (!motion || on === natOn) return; natOn = on; try { if (on) motion.start(natTilt); else motion.stop(); } catch {} };
  const natVis = () => natSet(visible && !document.hidden);
  document.addEventListener('visibilitychange', natVis);
  // a tap on the flower (6 Dec 2026, her ask: "a little jump, not crazy"): it squashes and springs up from the water line
  // (scaled from its base, so flower and reflection stay joined: no lifting off the water), turns a little further,
  // glows brighter for a moment and sends one ripple out from its stem
  let tapAt = 0, rippleAt = 0, spinAcc = 0; const TAP_S = 1.6, tapHead = new THREE.Vector3(), tapBase = new THREE.Vector3();
  const onTapFlower = e => {
    if (!alive || !visible || !born || oldG || !newG || e.button > 0 || e.target.closest?.('button, a, input, [data-action]')) return;
    const r = canvas.getBoundingClientRect(); camera.updateMatrixWorld();
    tapHead.set(0, newG.userData.h, 0).project(camera); tapBase.set(0, 0, 0).project(camera);
    const sx = v => r.left + (v.x * .5 + .5) * r.width, sy = v => r.top + (.5 - v.y * .5) * r.height;
    const yt = sy(tapHead), yb = sy(tapBase), half = Math.max(36, (yb - yt) * .6);
    if (e.clientX < sx(tapBase) - half || e.clientX > sx(tapBase) + half || e.clientY < yt - 24 || e.clientY > yb + 14) return;
    const now = performance.now(); if (now - tapAt < 450) return;
    if (tapAt) spinAcc += .7 * (1 - Math.exp(-3 * Math.min(TAP_S, (now - tapAt) / 1000)));
    tapAt = now; rippleAt = now; pond.material.uniforms.burst.value = 0; onTap && onTap();
  };
  document.addEventListener('pointerdown', onTapFlower);
  const hub = canvas.closest('.stage-scene') || canvas.closest('.hub'); let lx = 9, ly = 9; // only the hero's own labels float with the tilt
  if (matchMedia('(hover: hover)').matches && !reduce) window.addEventListener('pointermove', onPointer);

  pondReady.then(() => { pondOK = true; requestAnimationFrame(() => alive && onReady && onReady()); });
  // the canvas's CSS background is the same pond photo, placed exactly where the shader draws it, so nothing changes
  // when the 3D takes over (and Home never flashes the old picture when she switches back to it)
  function lineUp(U) {
    const W = canvas.clientWidth, H = h0; if (!W || !H) return;
    const A = W / H, I = POND.aspect, z = 1.12, kx = (A < I ? A / I : 1) / z, ky = (A < I ? 1 : I / A) / z;
    const cv = v => ({ x: (v.x - .5) * kx + .5, y: (v.y - .5) * ky + .5 }), c = cv({ x: U.sc.value.x, y: 1 - (1 - U.sc.value.y) * ex });
    const ox = POND.ring[0] - c.x, oy = POND.ring[1] - c.y;
    canvas.style.backgroundImage = `url(${POND.src})`; canvas.style.backgroundRepeat = 'no-repeat';
    canvas.style.backgroundSize = `${W / kx}px ${H / ky}px`;
    canvas.style.backgroundPosition = `${(.5 - (.5 + ox) / kx) * W}px ${(1 - (.5 + (.5 - oy) / ky)) * H}px`;
    lined = true;
  }
  const scroller = canvas.closest('.view'); let zp = 0;
  // its visit: flutters in from the side, lands on the lotus, rests with slow wingbeats, then flies off (about 13 s)
  function flyButterfly(t) {
    const now = performance.now() / 1000;
    if (bT < 0) { // starts a few seconds after the flower has settled
      if (!lifted || (performance.now() - Math.max(born, liftedAt)) / 1000 < 3) return; // never behind the splash
      const h = newG ? newG.userData.h : HEAD, land = new THREE.Vector3(.03, h * .92, .06), side = Math.random() < .5 ? -1 : 1;
      bPath = { land,
        inC: new THREE.CatmullRomCurve3([new THREE.Vector3(side * 1.5, h + .55, .5), new THREE.Vector3(side * .7, h + .35, .45), new THREE.Vector3(side * .18, h + .22, .25), land.clone().add(new THREE.Vector3(0, .06, 0)), land]),
        outC: new THREE.CatmullRomCurve3([land, land.clone().add(new THREE.Vector3(-side * .05, .12, .05)), new THREE.Vector3(-side * .45, h + .5, .3), new THREE.Vector3(-side * 1.6, h + .9, .1)]) };
      bT = now; bfly.visible = true; onButterfly && onButterfly();
    }
    const e = now - bT, IN = 5, REST = 4.5, OUT = 3.5, W = bfly.userData.wings;
    const ease = x => x * x * (3 - 2 * x), look = (c, u) => { const a = c.getPointAt(Math.min(.999, u)), b = c.getPointAt(Math.min(1, u + .01)); bfly.position.copy(a); bfly.lookAt(b.x, a.y, b.z); };
    let flap;
    if (e < IN) { const u = 1 - (1 - e / IN) ** 2; look(bPath.inC, u); bfly.position.y += Math.sin(e * 9) * .01 * (1 - u); flap = .25 + .95 * Math.abs(Math.sin(e * 22)); }
    else if (e < IN + REST) { const r = e - IN; bfly.position.copy(bPath.land); bfly.rotation.set(0, .6 + Math.sin(r * .5) * .08, 0); flap = 1.15 + .3 * Math.sin(r * 2.2); }  // resting: wings mostly up, slowly opening and closing
    else if (e < IN + REST + OUT) { const u = ease((e - IN - REST) / OUT); look(bPath.outC, u); flap = .25 + .95 * Math.abs(Math.sin(e * 24)); }
    else { bfly.visible = false; return; }
    W.forEach(w => { w.rotation.z = w.userData.side * flap; });
  }
  const T0 = poster ? poster.t0 || 0 : 0; let shot = false, drawn = false;
  const fadeIn = (g, k) => g.traverse(o => { if (o.isMesh) { o.material.opacity = k * (o.renderOrder === 2 ? 1 : .26); o.material.transparent = k < .999 || o.renderOrder !== 2; } });
  function frame() {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    if (!visible || document.hidden) return;
    const t = reduce ? 0 : born ? T0 + (performance.now() - born) / 1000 : T0; // by the flower's own clock, so a saved picture and the live scene match
    if (born && (fade < 1 || oldG)) { // by the clock, so a busy phone never leaves it half faded
      const s = (performance.now() - born) / 1000;
      if (!oldG) { const k = quick ? Math.min(1, s / .4) : 1; fade = k * k * (3 - 2 * k); fadeIn(newG, fade); newG.scale.setScalar(.985 + .015 * fade); } // whole at once; a short fade only if it came after the splash; back on Home it is simply there
      else { // 0–0.9 s yesterday's flower appears, 2 s the ripple starts, 2.2–4.2 s it fades and grows into today's
        const k = Math.min(1, Math.max(0, (s - 2.2) / 2)), e = k * k * (3 - 2 * k);
        fade = Math.min(1, s / .9); fadeIn(oldG, fade * (1 - e)); fadeIn(newG, e);
        const g0 = SIZE[from] / SIZE[stage]; newG.scale.setScalar(g0 + (1 - g0) * e); oldG.scale.setScalar(1 + (1 / g0 - 1) * e * .5);
        pond.material.uniforms.burst.value = s - 2;
        if (k >= 1) { flower.remove(oldG); oldG.traverse(o => o.material?.dispose?.()); oldG = null; }
      }
    }
    if (!oldG && pond.material.uniforms.burst.value >= 0) { pond.material.uniforms.burst.value = (performance.now() - (rippleAt || born + 2000)) / 1000; if (pond.material.uniforms.burst.value > 9) pond.material.uniforms.burst.value = -1; }
    // the tap spring: squashed first, then a soft overshoot that settles, keeping its volume
    let tk = -1;
    if (tapAt) { tk = (performance.now() - tapAt) / 1000; if (tk > TAP_S) { spinAcc += .7 * (1 - Math.exp(-3 * TAP_S)); tapAt = 0; tk = -1; flower.scale.set(1, 1, 1); }
      else if (!reduce) { const q = .085 * Math.exp(-4 * tk) * Math.cos(2 * Math.PI * 1.8 * tk); flower.scale.set(1 + q * .5, 1 - q, 1 + q * .5); } }
    const tapGlow = tk >= 0 ? 1 + 1.1 * Math.exp(-2.6 * tk) * Math.min(1, tk * 12) : 1;
    ax += (tx - ax) * .05; ay += (ty - ay) * .05;
    const bob = 0; // no bobbing or side tilt: they cut the petals at the water line and tilted the reflection the wrong way
    flower.rotation.y = Math.sin(t * .2) * .14 + ax * .15 + (reduce ? 0 : spinAcc + (tk >= 0 ? .7 * (1 - Math.exp(-3 * tk)) : 0)); // turning slowly keeps flower and reflection in step; a tap adds a little turn
    // scroll-linked zoom (her ask 4 Dec 2026): as she swipes up, only the water behind the lotus drifts a tiny bit closer;
    // the lotus and camera stay put. Eased every frame, so it follows her finger smoothly and settles softly.
    const st = scroller ? scroller.scrollTop : 0, goal = reduce ? 0 : Math.min(1, Math.max(0, st / Math.max(1, canvas.clientHeight * .8)));
    zp += (goal - zp) * .14; if (Math.abs(goal - zp) < .0004) zp = goal;
    const zq = zp * zp * (3 - 2 * zp);                                         // gentle start and finish
    camera.position.set(ax * .42, 1.25 - ay * .2, 2.1); camera.lookAt(0, .05, 0); // depth: the camera swings round the lotus as she turns her phone
    rim.position.set(.6 + ax * 1.5, 1 - ay * .5, -1.7);       // the rim light slides across the petals as she tilts
    camera.updateMatrixWorld(); base.set(0, 0, 0).project(camera);              // where the stem meets the water, on screen
    const U = pond.material.uniforms; U.t.value = t; U.Z.value = 1.12 * (1 + .07 * zq); U.sc.value.set(base.x * .5 + .5, base.y * .5 + .5); U.tilt.value.set(ax, -ay);
    if (hub && (Math.abs(ax - lx) > .004 || Math.abs(ay - ly) > .004)) { lx = ax; ly = ay; hub.style.setProperty('--tx', ax.toFixed(3)); hub.style.setProperty('--ty', ay.toFixed(3)); }
    U.A.value = canvas.clientWidth / h0; U.ex.value = ex;
    if (!lined) lineUp(U);
    if (!pondOK) return;
    gold.position.set(0, headY + bob, 0); gold.intensity = (.25 + .7 * open) * fade * (1 + Math.sin(t * 1.3) * .08) * tapGlow;
    halo.material.opacity = Math.min(.9, (.16 + .32 * open) * fade * (1 + Math.sin(t * .8) * .06) * (1 + (tapGlow - 1) * .7));
    if (N) {
      seeds.forEach(([x, y0, z, s], i) => { const y = (y0 + t * s * .12) % 1; sp[i * 3] = x + Math.sin(t * .5 + i) * .05; sp[i * 3 + 1] = .05 + y * 1.4; sp[i * 3 + 2] = z; });
      sGeo.attributes.position.needsUpdate = true; sparkles.material.opacity = .85 * fade * (.75 + Math.sin(t * 2.1) * .25);
    }
    if (bfly && born && !oldG) flyButterfly(t);
    renderer.render(scene, camera);
    if (born && fade >= 1 && !drawn) { drawn = true; onFirst && onFirst(); }
    // the first finished frame becomes the picture shown instantly on her next visit (copied now, encoded later)
    if (born && fade >= 1 && !shot && onPoster && !oldG) { shot = true;
      try { const c2 = document.createElement('canvas'); c2.width = canvas.width; c2.height = canvas.height; c2.getContext('2d').drawImage(canvas, 0, 0);
        const tt = t; setTimeout(() => c2.toBlob(b => { if (b) onPoster(b, tt); }, 'image/jpeg', .9), 1200); } catch {} }
  }
  frame();

  return function destroy() {
    document.removeEventListener('pointerdown', onTapFlower); natSet(false); alive = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', natVis);
    document.removeEventListener('pointerdown', askTilt); window.removeEventListener('pointermove', onPointer); window.removeEventListener('deviceorientation', onTilt);
    const free = () => { scene.traverse(o => { o.geometry?.dispose?.(); if (o.material) [].concat(o.material).forEach(m => { if (m.map && m.map.isCanvasTexture) m.map.dispose(); m.dispose(); }); });
      pmrem.dispose(); renderer.dispose(); };
    if (compiling) compiling.then(free, free); else free(); // a running shader compile would read the freed renderer
  };
}
