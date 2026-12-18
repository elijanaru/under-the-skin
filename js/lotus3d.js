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
const POND = { src: 'images/pond-dusk.webp', flip: 'images/pond-dusk-flip.webp', aspect: 896 / 1200, ring: [0.497, 0.492] };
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

// Pond visitors (13 Dec 2026, her ask: "the butterfly even cuter, show how it lands on the flower; it always comes the first
// time; other animals like a bee on different days, not all the time"). Each is built here from simple shapes, head facing +z,
// and has its own little visit: where it lands is found on the real petals, not guessed.
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .55, metalness: 0, ...o });
function ball(r, mat, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); return m; }
function eyes(g, r, x, y, z) { // big shiny eyes, each with a white glint, so it looks back at her
  const blk = std(0x1f1a2e, { roughness: .15 }), wh = new THREE.MeshBasicMaterial({ color: 0xffffff });
  [-1, 1].forEach(s => { g.add(ball(r, blk, s * x, y, z)); g.add(ball(r * .36, wh, s * (x + r * .2), y + r * .5, z + r * .72)); });
}
function antennae(g, x, y, z, len, color, tip, tipR) { // curly, with a little ball on each end
  const mat = std(color), arr = [];
  [-1, 1].forEach(s => { const piv = new THREE.Group(); piv.position.set(s * x, y, z);
    const c = new THREE.CatmullRomCurve3([V3(0, 0, 0), V3(s * len * .22, len * .5, len * .35), V3(s * len * .45, len * .88, len * .62), V3(s * len * .6, len * .98, len * .5)]);
    piv.add(new THREE.Mesh(new THREE.TubeGeometry(c, 14, len * .035, 5), mat));
    const e = c.getPoint(1); piv.add(ball(tipR, std(tip, { roughness: .35 }), e.x, e.y, e.z)); g.add(piv); arr.push(piv); });
  return arr;
}
// a flat wing hinged on the body: the canvas's left middle is the hinge, canvas "up" points to the head (+z)
function wingGeo(S, hinge = 8 / 256) { const geo = new THREE.PlaneGeometry(S, S); geo.translate(S / 2 - S * hinge, 0, 0); geo.rotateX(Math.PI / 2); return geo; }
function hinge(mesh, side) { const h = new THREE.Group(); mesh.scale.x = side; h.add(mesh); h.userData.side = side; return h; }

// the butterfly: rounder pastel wings (pink at the body, lilac, then sky blue), pearl polka dots and a tiny heart, a soft
// round body, big eyes and curly antennae
function makeButterfly(aniso, gold = false) { // gold: her gift for unlocking every Steps sticker
  const tex = fore => canvasTex(256, (g, n) => {
    g.save(); g.translate(8, n / 2);
    const p = new Path2D();
    if (fore) { p.moveTo(0, -4); p.bezierCurveTo(26, -112, 196, -124, 218, -66); p.bezierCurveTo(238, -18, 168, 6, 100, 8); p.bezierCurveTo(48, 10, 12, 6, 0, 2); }
    else { p.moveTo(0, 2); p.bezierCurveTo(44, 4, 156, 8, 170, 62); p.bezierCurveTo(182, 108, 116, 126, 82, 102); p.bezierCurveTo(44, 78, 10, 34, 0, 8); }
    const gr = g.createRadialGradient(0, 0, 6, 0, 0, fore ? 236 : 190);
    (gold ? [[0, '#e9a93a'], [.3, '#f6c95c'], [.58, '#ffe08a'], [.82, '#fff0b8'], [1, '#fffaf0']] : [[0, '#ec6fa6'], [.3, '#f39cc6'], [.58, '#c0a6f0'], [.82, '#8fb6f0'], [1, '#dcebff']]).forEach(([o, c]) => gr.addColorStop(o, c));
    g.fillStyle = gr; g.fill(p); g.clip(p);
    g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 2.4;                         // soft pale veins
    for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(0, 0); const a = (fore ? -1.15 : .2) + i * .3; g.quadraticCurveTo(Math.cos(a) * 80, Math.sin(a) * 60, Math.cos(a) * 240, Math.sin(a) * 190); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.92)';                                               // polka dots along the edge
    (fore ? [[196, -82, 7], [214, -54, 6], [200, -28, 5], [172, -98, 5]] : [[150, 76, 6], [128, 98, 5], [160, 50, 4]]).forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
    if (fore) { g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.moveTo(128, -40); g.bezierCurveTo(128, -52, 112, -54, 112, -42); g.bezierCurveTo(112, -32, 128, -24, 128, -18); g.bezierCurveTo(128, -24, 144, -32, 144, -42); g.bezierCurveTo(144, -54, 128, -52, 128, -40); g.fill(); } // a tiny heart
    g.strokeStyle = gold ? 'rgba(176,116,30,.85)' : 'rgba(122,96,168,.8)'; g.lineWidth = 7; g.stroke(p);
    g.restore();
  });
  const mat = t => { t.anisotropy = aniso; return new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: .4, side: THREE.DoubleSide, roughness: .5, emissive: new THREE.Color(gold ? 0xffd27a : 0xf6c6e0), emissiveMap: t, emissiveIntensity: gold ? .45 : .3, metalness: gold ? .35 : 0 }); };
  const S = .085, geo = wingGeo(S), fore = mat(tex(true)), hind = mat(tex(false)), g = new THREE.Group(), wings = [];
  [[fore, 1, 0], [fore, -1, 0], [hind, 1, 1], [hind, -1, 1]].forEach(([m, sd, back]) => { const w = new THREE.Mesh(geo, m); w.position.z = back ? -.006 : .004; w.rotation.y = sd * (back ? -.28 : .12);
    const h = hinge(w, sd); h.userData.back = back; wings.push(h); g.add(h); });
  const fuzz = std(0x7a68a8, { roughness: .95 });
  g.add(ball(.0075, fuzz, 0, 0, 0));                         // thorax
  g.add(ball(.006, fuzz, 0, -.001, -.022, 1, 1, 3.2));     // a soft tapering tail
  g.add(ball(.0072, std(0x8a78b8, { roughness: .9 }), 0, .001, .013)); // round head
  eyes(g, .0028, .0042, .0035, .018);
  const ants = antennae(g, .002, .006, .017, .03, 0x6a5a98, 0xf4a6c8, .0028);
  const o = new THREE.Group(); o.add(g); o.userData = { kind: 'butterfly', body: g, ants,
    flap(v) { wings.forEach(w => { w.rotation.z = w.userData.side * v * (w.userData.back ? .93 : 1); }); } };
  o.visible = false; return o;
}

// the bee: round and fuzzy, honey and cocoa stripes, pink cheeks, glassy wings that buzz
function makeBee(aniso) {
  const stripes = canvasTex(128, (g, n) => { for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#4a3a3e' : '#ffd25e'; g.fillRect(0, i * n / 6, n, n / 6 + 1); } });
  const body = new THREE.SphereGeometry(.012, 26, 18); body.rotateX(Math.PI / 2);
  const g = new THREE.Group();
  const b = new THREE.Mesh(body, new THREE.MeshStandardMaterial({ map: stripes, roughness: .85 })); b.scale.set(1, .95, 1.35); b.position.z = -.004; g.add(b);
  g.add(ball(.0085, std(0x4a3a3e, { roughness: .8 }), 0, .001, .014));         // head
  eyes(g, .0032, .0042, .0032, .019);
  [-1, 1].forEach(s => g.add(ball(.0018, new THREE.MeshBasicMaterial({ color: 0xf7a8c4 }), s * .0058, -.0015, .0205)));
  const sting = new THREE.Mesh(new THREE.ConeGeometry(.002, .006, 8), std(0x4a3a3e)); sting.rotation.x = -Math.PI / 2; sting.position.z = -.022; g.add(sting);
  const ants = antennae(g, .003, .007, .017, .018, 0x4a3a3e, 0x4a3a3e, .0018);
  const wt = canvasTex(128, (gg, n) => { gg.translate(4, n / 2); gg.beginPath(); gg.ellipse(56, 0, 54, 34, 0, 0, 7); gg.fillStyle = 'rgba(236,246,255,.75)'; gg.fill(); gg.strokeStyle = 'rgba(120,140,190,.7)'; gg.lineWidth = 4; gg.stroke(); });
  wt.anisotropy = aniso;
  const wm = new THREE.MeshStandardMaterial({ map: wt, transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: .2, emissive: 0xdfeeff, emissiveMap: wt, emissiveIntensity: .35 });
  const wings = [];
  [[1, 0], [-1, 0], [1, 1], [-1, 1]].forEach(([sd, back]) => { const w = new THREE.Mesh(wingGeo(back ? .022 : .028, 4 / 128), wm); w.rotation.y = sd * (back ? -.9 : -.55);
    const h = hinge(w, sd); h.position.set(0, .009, back ? -.006 : 0); h.userData.back = back; wings.push(h); g.add(h); });
  const o = new THREE.Group(); o.add(g); o.scale.setScalar(1.25);
  let ph = 0;
  o.userData = { kind: 'bee', body: g, ants, flap(v) { ph += 1.9; wings.forEach(w => { w.rotation.z = w.userData.side * (.25 + v * (.45 + .45 * Math.sin(ph + (w.userData.back ? .6 : 0)))); }); } };
  o.visible = false; return o;
}

// the dragonfly: a slim sky-to-lilac body, big round eyes, four long glassy wings with a pearly shimmer
function makeDragonfly(aniso) {
  const g = new THREE.Group(), seg = std(0x84cfe0, { roughness: .35, emissive: 0x3f8fb0, emissiveIntensity: .15 });
  for (let i = 0; i < 9; i++) { const k = i / 8; const m = std(new THREE.Color().setHSL(.53 + k * .22, .55, .72 - k * .06), { roughness: .35 }); g.add(ball(.0034 - k * .0011, m, 0, 0, -.012 - i * .0072, 1, 1, 1.5)); }
  g.add(ball(.0058, seg, 0, 0, 0, 1, 1, 1.3));
  eyes(g, .0045, .0042, .002, .009);
  const wt = canvasTex(256, (gg, n) => { gg.translate(6, n / 2); const gr = gg.createLinearGradient(0, 0, 240, 0); gr.addColorStop(0, 'rgba(210,236,255,.75)'); gr.addColorStop(.5, 'rgba(240,222,255,.6)'); gr.addColorStop(1, 'rgba(255,236,246,.7)');
    gg.beginPath(); gg.ellipse(120, 0, 118, 26, 0, 0, 7); gg.fillStyle = gr; gg.fill(); gg.strokeStyle = 'rgba(110,130,180,.55)'; gg.lineWidth = 3; gg.stroke();
    gg.lineWidth = 1.4; for (let x = 24; x < 230; x += 22) { gg.beginPath(); gg.moveTo(x, -22); gg.lineTo(x + 6, 22); gg.stroke(); } gg.beginPath(); gg.moveTo(0, 0); gg.lineTo(236, 0); gg.stroke(); });
  wt.anisotropy = aniso;
  const wm = new THREE.MeshStandardMaterial({ map: wt, transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: .15, metalness: .2, emissive: 0xe8f0ff, emissiveMap: wt, emissiveIntensity: .3 });
  const wings = [];
  [[1, 0], [-1, 0], [1, 1], [-1, 1]].forEach(([sd, back]) => { const w = new THREE.Mesh(wingGeo(.062, 6 / 256), wm); w.rotation.y = sd * (back ? .18 : -.12);
    const h = hinge(w, sd); h.position.set(0, .003, back ? -.006 : .002); h.userData.back = back; wings.push(h); g.add(h); });
  const o = new THREE.Group(); o.add(g); o.scale.setScalar(1.15);
  let ph = 0;
  o.userData = { kind: 'dragonfly', body: g, ants: [], flap(v) { ph += 1.6; wings.forEach(w => { w.rotation.z = w.userData.side * v * .4 * Math.sin(ph + (w.userData.back ? 1.6 : 0)); }); } };
  o.visible = false; return o;
}

// the ladybug: a shiny red dome with black dots that opens in two halves to fly, a little black head with white spots
function makeLadybug(aniso) {
  const spots = canvasTex(128, (g, n) => { g.fillStyle = '#ef4a5c'; g.fillRect(0, 0, n, n); g.fillStyle = '#2a2130'; [[30, 40, 11], [80, 28, 9], [58, 82, 12], [100, 76, 8], [20, 96, 7]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); });
  spots.anisotropy = aniso;
  const shell = new THREE.MeshStandardMaterial({ map: spots, roughness: .25, metalness: .05 });
  const g = new THREE.Group(), halves = [];
  [-1, 1].forEach(s => { const geo = new THREE.SphereGeometry(.013, 22, 12, s > 0 ? Math.PI / 2 : -Math.PI / 2, Math.PI, 0, Math.PI / 2);
    const m = new THREE.Mesh(geo, shell); m.scale.set(1, .75, 1.2); const h = new THREE.Group(); h.add(m); h.userData.side = s; halves.push(h); g.add(h); });
  const under = ball(.012, std(0x2a2130), 0, 0, 0, 1, .3, 1.15); g.add(under);
  const head = ball(.0065, std(0x2a2130, { roughness: .4 }), 0, .001, .015, 1, .85, 1); g.add(head);
  [-1, 1].forEach(s => g.add(ball(.0018, new THREE.MeshBasicMaterial({ color: 0xffffff }), s * .0035, .0045, .018)));
  eyes(g, .0018, .003, .003, .02);
  const ants = antennae(g, .002, .004, .019, .012, 0x2a2130, 0x2a2130, .0013);
  const legs = []; [-1, 1].forEach(s => [-.007, 0, .007].forEach(z => { const l = new THREE.Mesh(new THREE.CylinderGeometry(.0007, .0007, .008, 5), std(0x2a2130)); l.position.set(s * .011, -.003, z); l.rotation.z = s * 1.1; g.add(l); legs.push(l); }));
  const wt = canvasTex(128, (gg, n) => { gg.translate(4, n / 2); gg.beginPath(); gg.ellipse(56, 0, 54, 22, 0, 0, 7); gg.fillStyle = 'rgba(236,240,255,.7)'; gg.fill(); });
  const wm = new THREE.MeshStandardMaterial({ map: wt, transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: .2 });
  const wings = [-1, 1].map(sd => { const w = new THREE.Mesh(wingGeo(.03, 4 / 128), wm); w.rotation.y = sd * -.7; const h = hinge(w, sd); h.position.set(0, .006, -.002); g.add(h); return h; });
  const o = new THREE.Group(); o.add(g); o.scale.setScalar(1.3);
  let ph = 0;
  o.userData = { kind: 'ladybug', body: g, ants, legs,
    flap(v, open = 1) { ph += 1.7; halves.forEach(h => { h.rotation.z = h.userData.side * open * 1.05; h.rotation.x = -open * .25; });
      wings.forEach(w => { w.visible = open > .3; w.rotation.z = w.userData.side * (.2 + v * (.4 + .4 * Math.sin(ph))); }); } };
  o.visible = false; return o;
}
const VISITORS = { gold: a => makeButterfly(a, true), butterfly: makeButterfly, bee: makeBee, dragonfly: makeDragonfly, ladybug: makeLadybug };

// poster: { t0, el } when a saved picture of this very scene already lies over the canvas (it is removed once the live 3D
// has drawn the same frame). onPoster(blob, t): called once with a picture of the finished scene, for the next visit.
export function mountPond(canvas, { cd, L, P, ov, fixed = null, onReady, onFail, start, butterfly, onButterfly, visitor = null, onVisitor = null, poster = null, onPoster = null, onFirst = null, motion = null, onTap = null, wilt = null } = {}) { // start: a promise, the flower waits for it (the opening splash)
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
  // 14 Dec 2026: no stand-in studio light any more: the flower only shows once the pond photo lights it, so that first
  // light pass (and its shaders) was work at launch for a picture nobody saw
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
  const vKind = visitor || (butterfly ? 'butterfly' : null); if (!onVisitor && onButterfly) onVisitor = () => onButterfly();
  let vis = vKind && VISITORS[vKind] && !reduce ? VISITORS[vKind](renderer.capabilities.getMaxAnisotropy()) : null; if (vis) { vis.scale.multiplyScalar(1.5); flower.add(vis); } // rides with the flower's slow turn, so it stays on its petal
  let alive = true, raf = 0, visible = true, fade = 0, born = 0, headY = HEAD * .45, pondOK = false, lined = false;
  const get = getStage;
  const dryU = { value: wilt && wilt.dir < 0 ? 1 : 0 }; // how dried out the petals are (0 fresh, 1 dry), shared by every petal's shader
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
      m.envMapIntensity = .7; m.roughness = Math.max(m.roughness ?? .6, .62); m.side = THREE.DoubleSide; m.clippingPlanes = above; m.transparent = true; m.opacity = 0; o.renderOrder = 2;
      if (wilt) { m.customProgramCacheKey = () => 'dry'; // the pink drains to a pale, papery tan as it dries (compiled with the flower, so no stutter later)
        m.onBeforeCompile = sh => { sh.uniforms.uDry = dryU; sh.fragmentShader = 'uniform float uDry;\n' + sh.fragmentShader.replace('#include <map_fragment>',
          '#include <map_fragment>\n{ float g = dot(diffuseColor.rgb, vec3(.299, .587, .114)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(g) * vec3(1.1, .86, .6), uDry); }'); }; } });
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
  let cW = 1, cH = 1; // the canvas's size, measured only when it changes (reading it every frame made the phone redo the page layout)
  function resize() {
    const r = canvas.getBoundingClientRect(), w = Math.max(1, r.width), h = Math.max(1, r.height), ext = parseFloat(getComputedStyle(canvas).getPropertyValue('--pond-ext')) || 0;
    cW = canvas.clientWidth || w; cH = canvas.clientHeight || h;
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
  // a tap on the flower (6 Dec 2026, her ask: "just slowly pop out"): it swells evenly from its base and settles back
  // (scaled from the water line, so flower and reflection stay joined), glows softly. 7 Dec 2026, her ask: no ripple on the water when she taps (it read as flat 2D waves)
  let tapAt = 0; const TAP_S = 1.6, tapHead = new THREE.Vector3(), tapBase = new THREE.Vector3();
  const onTapFlower = e => {
    if (!alive || !visible || !born || oldG || !newG || e.button > 0 || e.target.closest?.('button, a, input, [data-action]')) return;
    const r = canvas.getBoundingClientRect(); camera.updateMatrixWorld();
    tapHead.set(0, newG.userData.h, 0).project(camera); tapBase.set(0, 0, 0).project(camera);
    const sx = v => r.left + (v.x * .5 + .5) * r.width, sy = v => r.top + (.5 - v.y * .5) * r.height;
    const yt = sy(tapHead), yb = sy(tapBase), half = Math.max(36, (yb - yt) * .6);
    if (e.clientX < sx(tapBase) - half || e.clientX > sx(tapBase) + half || e.clientY < yt - 24 || e.clientY > yb + 14) return;
    const now = performance.now(); if (tapAt && now - tapAt < TAP_S * 1000) return; // one pop at a time, never restarted halfway
    tapAt = now; onTap && onTap();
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
    // 13 Dec 2026 (her ask: "a blurred line under 'when did you sleep'"): the photo's bottom edge sat behind that pill. Below
    // the photo comes its mirror image, exactly as the shader mirrors the water, so there is no edge anywhere
    const bw = W / kx, bh = H / ky, bx = (.5 - (.5 + ox) / kx) * W, by = (1 - (.5 + (.5 - oy) / ky)) * H;
    canvas.style.backgroundImage = `url(${POND.src}), url(${POND.flip})`; canvas.style.backgroundRepeat = 'no-repeat';
    canvas.style.backgroundSize = `${bw}px ${bh}px, ${bw}px ${bh}px`;
    canvas.style.backgroundPosition = `${bx}px ${by}px, ${bx}px ${by + bh - 1}px`;
    lined = true;
  }
  const scroller = canvas.closest('.view'); let zp = 0, sT = scroller ? scroller.scrollTop : 0;
  const onScroll = () => { sT = scroller.scrollTop; }; scroller?.addEventListener('scroll', onScroll, { passive: true });
  // its visit, a few seconds after the flower has settled (never behind the splash). Where it lands is found on the real
  // petals: a ray from above onto today's flower, so it sits on a petal (or in the flower's heart), tilted with it.
  const ray = new THREE.Raycaster(), Y = V3(0, 1, 0), ease = x => x * x * (3 - 2 * x), easeOut = x => 1 - (1 - x) ** 3;
  function spot(cands, minUp = .35) { // only the upper part of the flower, where she can see it (never low behind the bud)
    const top = newG && newG.children[0]; if (!top) return null; flower.updateMatrixWorld(true); const minY = newG.userData.h * .55;
    const inv = flower.quaternion.clone().invert();
    for (const [x, z] of cands) {
      ray.set(flower.localToWorld(V3(x, 3, z)), V3(0, -1, 0));
      const hit = ray.intersectObject(top, true)[0]; if (!hit || hit.point.y < minY) continue;
      const n = hit.face ? hit.face.normal.clone().transformDirection(hit.object.matrixWorld) : Y.clone(); if (n.y < 0) n.negate();
      if (n.y < minUp) continue;
      const nl = n.applyQuaternion(inv).normalize(); return { p: flower.worldToLocal(hit.point.clone()).addScaledVector(nl, .006), n: nl }; // feet just on the petal
    }
    return null;
  }
  function tipTop(side) { // a dragonfly perches on the highest petal tip on its side of the flower
    let best = null;
    for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) { const s = spot([[side * (.03 + i * .028), -.06 + j * .06]], .0); if (s && (!best || s.p.y > best.p.y)) best = s; }
    return best;
  }
  const restQ = (n, yaw) => new THREE.Quaternion().setFromUnitVectors(Y, n).slerp(new THREE.Quaternion(), .3).multiply(new THREE.Quaternion().setFromAxisAngle(Y, yaw));
  const curve = pts => new THREE.CatmullRomCurve3(pts);
  const wpt = p => flower.localToWorld(p.clone());
  function along(c, u, o) { u = Math.min(.995, Math.max(0, u)); const a = c.getPointAt(u), b = c.getPointAt(Math.min(1, u + .01)); o.position.copy(a); const w = wpt(b); w.y = wpt(a).y; o.lookAt(w); }
  function hoverAt(p, o, look) { o.position.copy(p); if (look) { const w = wpt(look); w.y = wpt(p).y; o.lookAt(w); } }
  const twitch = (o, e) => o.userData.ants.forEach((a, i) => { a.rotation.x = Math.sin(e * 3.1 + i) * .18 * (Math.sin(e * .9) > .6 ? 1 : .2); });
  // pollen: a few golden specks that drift up when the bee works the flower's heart
  const dust = !reduce ? Array.from({ length: 10 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDot('rgba(255,222,120,1)', 'rgba(255,200,90,0)'), transparent: true, depthWrite: false, opacity: 0 })); s.scale.setScalar(.018); s.userData.t = -1; flower.add(s); return s; }) : [];
  let dustAt = 0;
  function puff(p, e) { if (e - dustAt < .18) return; dustAt = e; const s = dust.find(d => d.userData.t < 0); if (!s) return; s.userData = { t: e, p: p.clone().add(V3((Math.random() - .5) * .03, .01, (Math.random() - .5) * .03)), v: V3((Math.random() - .5) * .02, .03 + Math.random() * .02, (Math.random() - .5) * .02) }; }
  function dustStep(e) { dust.forEach(s => { const u = s.userData; if (u.t < 0) return; const k = (e - u.t) / 1.4; if (k >= 1) { u.t = -1; s.material.opacity = 0; return; } s.position.copy(u.p).addScaledVector(u.v, k * 1.4); s.material.opacity = .9 * Math.sin(Math.PI * k); }); }

  function choreo(o, h) {
    const side = Math.random() < .5 ? -1 : 1, kind = o.userData.kind, F = (v, ...a) => o.userData.flap(v, ...a);
    const fallback = { p: V3(.03, h * .92, .06), n: Y.clone() };
    if (kind === 'butterfly') {
      // flutters in on a lazy wave, hovers just above a front petal, lowers itself feet first, touches down with a tiny
      // bounce and folds its wings up; then it rests, slowly opening and closing them, and hops off
      const s = spot(side > 0 ? [[.12, .15], [.16, .1], [.06, .18], [.2, .05], [.06, .08], [.03, .05]] : [[-.12, .15], [-.16, .1], [-.06, .18], [-.2, .05], [-.06, .08], [-.03, .05]]) || fallback;
      const L = s.p, hov = L.clone().add(V3(side * .06, .1, .05)), qR = restQ(s.n, -side * 1.15);
      const inC = curve([V3(side * 1.5, h + .6, .7), V3(side * .9, h + .42, .6), V3(side * .4, h + .3, .4), hov]);
      const outC = curve([L.clone().add(V3(0, .03, 0)), L.clone().add(V3(-side * .08, .16, .08)), V3(-side * .5, h + .55, .35), V3(-side * 1.6, h + 1, .2)]);
      let q0 = null;
      return [
        [5, (k, e) => { const u = 1 - (1 - k) ** 2; along(inC, u, o); o.position.y += Math.sin(e * 6.5) * .02 * (1 - u); F(.2 + 1.05 * Math.abs(Math.sin(e * 18))); }],
        [1.8, (k, e) => { q0 = q0 || o.quaternion.clone(); const u = ease(k); o.position.lerpVectors(hov, L, u); o.position.y += Math.sin(e * 6) * .004 * (1 - u);
          o.quaternion.copy(q0).slerp(qR, ease(Math.min(1, k * 1.3))); F((.5 + .7 * Math.abs(Math.sin(e * 24))) * (1 - .25 * u)); }],
        [.8, k => { o.quaternion.copy(qR); o.position.copy(L).addScaledVector(s.n, -.005 * Math.sin(Math.PI * Math.min(1, k * 1.6)) * (1 - k)); F(.9 + .5 * ease(k)); o.userData.body.scale.set(1, 1 - .08 * Math.sin(Math.PI * Math.min(1, k * 1.6)), 1); }],
        [6, (k, e) => { o.position.copy(L); o.quaternion.copy(qR).multiply(new THREE.Quaternion().setFromAxisAngle(Y, Math.sin(e * .6) * .06)); o.userData.body.scale.set(1, 1, 1);
          F(1.1 - .75 * (.5 - .5 * Math.cos((e - 7.6) * 1.1))); twitch(o, e); }], // slowly opens its wings wide (her colours and the little heart show) and folds them again
        [.45, k => { o.position.copy(L).addScaledVector(s.n, -.004 * Math.sin(Math.PI * k)); F(1.4 - 1.1 * ease(k)); }],
        [3.6, (k, e) => { along(outC, k * k * .4 + k * .6, o); F(.2 + 1.05 * Math.abs(Math.sin(e * 20))); }],
      ];
    }
    if (kind === 'bee') {
      // buzzes in on a zigzag, circles the flower once, hovers looking at her, dips into the flower's heart and wiggles in
      // the pollen (golden specks rise), then zips off
      const s = spot([[0, 0], [.015, .01], [-.015, .01], [0, .025], [.02, -.02]], .2) || fallback, C = s.p, qR = restQ(s.n, 0);
      const R = .15, Oy = C.y + .07, o0 = V3(side * R, Oy, 0);
      const inC = curve([V3(side * 1.4, h + .5, .7), V3(side * .7, h + .3, .5), V3(-side * .05, h + .34, .35), V3(side * .35, h + .18, .25), o0]);
      const outC = curve([C.clone().add(V3(0, .02, 0)), C.clone().add(V3(0, .14, .05)), V3(-side * .6, h + .45, .4), V3(-side * 1.6, h + .8, .5)]);
      let q0 = null;
      return [
        [3.4, (k, e) => { along(inC, easeOut(k) * .95 + k * .05, o); o.position.y += Math.sin(e * 11) * .006; F(1); }],
        [3.2, (k, e) => { const a = (side > 0 ? 0 : Math.PI) + side * k * Math.PI * 2, p = V3(C.x + Math.cos(a) * R, Oy + Math.sin(k * Math.PI * 2) * .025, C.z + Math.sin(a) * R);
          const nx = V3(C.x + Math.cos(a + side * .2) * R, Oy, C.z + Math.sin(a + side * .2) * R); hoverAt(p, o, nx); F(1); }],
        [1, (k, e) => { q0 = q0 || o.quaternion.clone(); const p = C.clone().lerp(o0, 0).add(V3(0, .075, 0)); o.position.lerpVectors(o.position, p, .12); o.position.y += Math.sin(e * 13) * .003;
          o.quaternion.copy(q0).slerp(qR, ease(k)); F(1); }],
        [.7, (k, e) => { o.position.lerpVectors(C.clone().add(V3(0, .075, 0)), C, ease(k)); o.quaternion.copy(qR); F(.9); }],
        [3.2, (k, e) => { o.position.copy(C).addScaledVector(s.n, Math.abs(Math.sin(e * 9)) * .002); o.quaternion.copy(qR).multiply(new THREE.Quaternion().setFromAxisAngle(Y, Math.sin(e * 7) * .3));
          F(.45); twitch(o, e); puff(C, e); }],
        [2.4, (k, e) => { along(outC, k * k * .5 + k * .5, o); F(1); }],
      ];
    }
    if (kind === 'dragonfly') {
      // darts in, stops dead in the air and hovers, darts again, then settles on a petal tip with its wings flat, shimmering
      const s = tipTop(side) || fallback;
      const L = s.p.clone().add(V3(0, .012, 0)), qR = restQ(Y, -side * 1.35); // level on the tip, its long body clear of the petals
      const P = [V3(side * 1.7, h + .35, .9), V3(side * .75, h + .28, .55), V3(-side * .1, h + .2, .45), L.clone().add(V3(side * .02, .08, .04)), L];
      const dart = (a, b) => (k, e) => { const u = easeOut(k); o.position.lerpVectors(a, b, u); const w = wpt(b); w.y = wpt(o.position).y; if (k < .7) o.lookAt(w); F(1); };
      const hov = (p, d) => (k, e) => { o.position.copy(p); o.position.y += Math.sin(e * 5) * .004; F(1); };
      let q0 = null;
      return [
        [.6, dart(P[0], P[1])], [.9, hov(P[1])], [.5, dart(P[1], P[2])], [.8, hov(P[2])], [.45, dart(P[2], P[3])],
        [.9, (k, e) => { q0 = q0 || o.quaternion.clone(); o.position.lerpVectors(P[3], L, ease(k)); o.quaternion.copy(q0).slerp(qR, ease(k)); F(1 - .6 * k); }],
        [5, (k, e) => { o.position.copy(L); o.quaternion.copy(qR); F(Math.sin(e * 1.3) > .85 ? .5 : 0); }],
        [.5, dart(L, L.clone().add(V3(-side * .05, .2, .1)))],
        [.7, dart(L.clone().add(V3(-side * .05, .2, .1)), V3(-side * 1.7, h + .7, .6))],
      ];
    }
    // the ladybug: flies in with its red shell open, lands on a petal, closes the shell, then walks a little way along it
    // toward the flower's heart before it opens up and flies away
    const s1 = spot(side > 0 ? [[.14, .14], [.1, .17], [.17, .08], [.07, .09], [.05, .07]] : [[-.14, .14], [-.1, .17], [-.17, .08], [-.07, .09], [-.05, .07]]) || fallback;
    const s2 = spot([[s1.p.x * .6, s1.p.z * .6], [s1.p.x * .75, s1.p.z * .75]], .2) || s1;
    const L1 = s1.p, L2 = s2.p, dir = Math.atan2(L2.x - L1.x, L2.z - L1.z), q1 = restQ(s1.n, dir), q2 = restQ(s2.n, dir);
    const inC = curve([V3(side * 1.5, h + .5, .8), V3(side * .7, h + .32, .55), V3(side * .25, h + .22, .35), L1.clone().add(V3(0, .07, .03))]);
    const outC = curve([L2.clone().add(V3(0, .02, 0)), L2.clone().add(V3(-side * .06, .14, .06)), V3(-side * .6, h + .5, .4), V3(-side * 1.6, h + .85, .4)]);
    let q0 = null;
    return [
      [4.2, (k, e) => { along(inC, 1 - (1 - k) ** 2, o); o.position.y += Math.sin(e * 8) * .008 * (1 - k); F(1, 1); }],
      [.9, (k, e) => { q0 = q0 || o.quaternion.clone(); o.position.lerpVectors(inC.getPointAt(1), L1, ease(k)); o.quaternion.copy(q0).slerp(q1, ease(k)); F(1, 1); }],
      [.7, k => { o.position.copy(L1); o.quaternion.copy(q1); F(0, 1 - ease(k)); }],
      [3.4, (k, e) => { o.position.lerpVectors(L1, L2, ease(k)).addScaledVector(s1.n, Math.abs(Math.sin(e * 14)) * .0012); o.quaternion.copy(q1).slerp(q2, k);
        o.userData.legs.forEach((l, i) => { l.rotation.x = Math.sin(e * 14 + i * 2.1) * .5; }); F(0, 0); twitch(o, e); }],
      [1.4, (k, e) => { o.position.copy(L2); o.quaternion.copy(q2); twitch(o, e); F(0, 0); }],
      [.6, k => { o.position.copy(L2); F(1, ease(k)); }],
      [3.2, (k, e) => { along(outC, k * k * .45 + k * .55, o); F(1, 1); }],
    ];
  }
  let vT = -1, vSeg = null;
  function flyVisitor() {
    const now = performance.now() / 1000;
    if (vT < 0) {
      if (!newG || !lifted || (performance.now() - Math.max(born, liftedAt)) / 1000 < 3) return;
      flower.updateMatrixWorld(true); vSeg = choreo(vis, newG.userData.h);
      vT = now; vis.visible = true; onVisitor && onVisitor(vis.userData.kind);
    }
    flower.updateMatrixWorld(true);
    const e0 = now - vT; let e = e0; dustStep(e0);
    for (const [d, run] of vSeg) { if (e < d) { run(e / d, e0); return; } e -= d; }
    vis.visible = false; if (!dust.some(s => s.userData.t >= 0)) vis = null;
  }
  // 18 Dec 2026 (her ask): when the free month is over, today's flower dries out on Home (wilt.dir 1), and after she
  // subscribes it comes back to life (wilt.dir -1). Petals brown and lose their glow, the flower shrinks a little from the
  // water line (never tilts, so it stays joined to its reflection), the warm light and the sparkles go out.
  let dryW = wilt && wilt.dir < 0 ? 1 : 0, wiltT0 = 0, wiltDone = false, wiltPrep = null;
  const DRY = new THREE.Color(0xb39a80), DRY_DOWN = new THREE.Color(0x4f4c4a);
  function applyDry(w) {
    if (!newG) return; dryU.value = w;
    if (wiltPrep !== newG) { wiltPrep = newG; newG.traverse(o => { if (!o.isMesh) return; const m = o.material; o.userData.c0 = m.color.clone(); o.userData.e0 = m.emissiveIntensity; o.userData.r0 = m.roughness; }); }
    newG.traverse(o => { if (!o.isMesh || !o.userData.c0) return; const m = o.material, down = o.renderOrder === 1;
      m.color.copy(o.userData.c0).lerp(down ? DRY_DOWN : DRY, w * (down ? .7 : .6));
      m.emissiveIntensity = o.userData.e0 * (1 - w); m.roughness = o.userData.r0 + (1 - o.userData.r0) * w * .8; });
    newG.scale.set(1 - .13 * w, 1 - .32 * w, 1 - .13 * w);
  }
  function wiltStep() {
    if (!wilt || !born || !newG || wiltDone) return;
    if (!wiltT0 && wilt.hold && wilt.hold()) { applyDry(dryW); return; } // waits (e.g. behind her receipt) so she sees it happen
    if (!wiltT0) wiltT0 = Math.max(born, performance.now() - 16) + (reduce ? 0 : (wilt.delay || 0) * 1000);
    const raw = reduce ? 1 : Math.min(1, Math.max(0, (performance.now() - wiltT0) / ((wilt.dur || 3) * 1000)));
    const e = raw * raw * (3 - 2 * raw); dryW = wilt.dir < 0 ? 1 - e : e; applyDry(dryW);
    if (raw >= 1) { wiltDone = true; wilt.onDone && setTimeout(wilt.onDone, 0); }
  }
  const T0 = poster ? poster.t0 || 0 : 0; let shot = false, drawn = false, heldAt = 0;
  const fadeIn = (g, k) => g.traverse(o => { if (o.isMesh) { o.material.opacity = k * (o.renderOrder === 2 ? 1 : .26); o.material.transparent = k < .999 || o.renderOrder !== 2; } });
  function frame() {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    if (!visible || document.hidden) return;
    // 17 Dec 2026: while she swipes between pages the pond holds still (the page slides as one finished picture), then carries on from the same moment
    if (drawn && born && document.documentElement.classList.contains('sw-on')) { if (!heldAt) heldAt = performance.now(); return; }
    // 14 Dec 2026: once the flower is drawn, the pond rests behind the opening (the phone is free for the intro's animation)
    // and carries on from the very same moment as the opening fades, so nothing jumps
    if (!lifted && drawn) { const sp = document.getElementById('splash'); if (sp && !sp.classList.contains('out')) { if (!heldAt) heldAt = performance.now(); return; } }
    if (heldAt) { const d = performance.now() - heldAt; heldAt = 0; born += d; if (tapAt) tapAt += d; }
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
    if (!oldG) wiltStep();
    if (!oldG && pond.material.uniforms.burst.value >= 0) { pond.material.uniforms.burst.value = (performance.now() - born - 2000) / 1000; if (pond.material.uniforms.burst.value > 9) pond.material.uniforms.burst.value = -1; }
    // the tap spring: squashed first, then a soft overshoot that settles, keeping its volume
    let tk = -1;
    if (tapAt) { tk = (performance.now() - tapAt) / 1000; if (tk > TAP_S) { tapAt = 0; tk = -1; flower.scale.set(1, 1, 1); }
      else if (!reduce) { // 6 Dec 2026, her ask: no jump, it just pops out slowly like the app's buttons, then settles back
        const k = tk < .6 ? 1 - Math.pow(1 - tk / .6, 3) : (u => 1 - u * u * (3 - 2 * u))((tk - .6) / (TAP_S - .6)); flower.scale.setScalar(1 + .09 * k); } }
    const tapGlow = tk >= 0 ? 1 + .5 * Math.sin(Math.PI * Math.min(1, tk / TAP_S)) : 1; // a soft glow that rises and fades with the pop
    ax += (tx - ax) * .05; ay += (ty - ay) * .05;
    const bob = 0; // no bobbing or side tilt: they cut the petals at the water line and tilted the reflection the wrong way
    flower.rotation.y = Math.sin(t * .2) * .14 + ax * .15; // turning slowly keeps flower and reflection in step (a tap no longer adds a turn)
    // scroll-linked zoom (her ask 4 Dec 2026): as she swipes up, only the water behind the lotus drifts a tiny bit closer;
    // the lotus and camera stay put. Eased every frame, so it follows her finger smoothly and settles softly.
    const goal = reduce ? 0 : Math.min(1, Math.max(0, sT / Math.max(1, cH * .8)));
    zp += (goal - zp) * .14; if (Math.abs(goal - zp) < .0004) zp = goal;
    const zq = zp * zp * (3 - 2 * zp);                                         // gentle start and finish
    camera.position.set(ax * .42, 1.25 - ay * .2, 2.1); camera.lookAt(0, .05, 0); // depth: the camera swings round the lotus as she turns her phone
    rim.position.set(.6 + ax * 1.5, 1 - ay * .5, -1.7);       // the rim light slides across the petals as she tilts
    camera.updateMatrixWorld(); base.set(0, 0, 0).project(camera);              // where the stem meets the water, on screen
    const U = pond.material.uniforms; U.t.value = t; U.Z.value = 1.12 * (1 + .07 * zq); U.sc.value.set(base.x * .5 + .5, base.y * .5 + .5); U.tilt.value.set(ax, -ay);
    if (hub && (Math.abs(ax - lx) > .004 || Math.abs(ay - ly) > .004)) { lx = ax; ly = ay; hub.style.setProperty('--tx', ax.toFixed(3)); hub.style.setProperty('--ty', ay.toFixed(3)); }
    U.A.value = cW / h0; U.ex.value = ex;
    if (!lined) lineUp(U);
    if (!pondOK) return;
    gold.position.set(0, headY + bob, 0); gold.intensity = (.25 + .7 * open) * fade * (1 + Math.sin(t * 1.3) * .08) * tapGlow * (1 - dryW);
    halo.material.opacity = Math.min(.9, (.16 + .32 * open) * fade * (1 + Math.sin(t * .8) * .06) * (1 + (tapGlow - 1) * .7)) * (1 - dryW);
    if (N) {
      seeds.forEach(([x, y0, z, s], i) => { const y = (y0 + t * s * .12) % 1; sp[i * 3] = x + Math.sin(t * .5 + i) * .05; sp[i * 3 + 1] = .05 + y * 1.4; sp[i * 3 + 2] = z; });
      sGeo.attributes.position.needsUpdate = true; sparkles.material.opacity = .85 * fade * (.75 + Math.sin(t * 2.1) * .25) * (1 - dryW);
    }
    if (vis && born && !oldG) flyVisitor();
    renderer.render(scene, camera);
    if (born && fade >= 1 && !drawn) { drawn = true; onFirst && onFirst(); }
    // the first finished frame becomes the picture shown instantly on her next visit (copied now, encoded later)
    if (born && fade >= 1 && !shot && onPoster && !oldG) { shot = true;
      try { const c2 = document.createElement('canvas'); c2.width = canvas.width; c2.height = canvas.height; c2.getContext('2d').drawImage(canvas, 0, 0);
        const tt = t; Promise.resolve(start).then(() => setTimeout(() => c2.toBlob(b => { if (b) onPoster(b, tt); }, 'image/jpeg', .9), 3000)); } catch {} } // saved once Home has settled, never during the opening
  }
  frame();

  return function destroy() {
    document.removeEventListener('pointerdown', onTapFlower); scroller?.removeEventListener('scroll', onScroll); natSet(false); alive = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', natVis);
    document.removeEventListener('pointerdown', askTilt); window.removeEventListener('pointermove', onPointer); window.removeEventListener('deviceorientation', onTilt);
    const free = () => { scene.traverse(o => { o.geometry?.dispose?.(); if (o.material) [].concat(o.material).forEach(m => { if (m.map && m.map.isCanvasTexture) m.map.dispose(); m.dispose(); }); });
      pmrem.dispose(); renderer.dispose(); renderer.forceContextLoss?.(); };
    if (compiling) compiling.then(free, free); else free(); // a running shader compile would read the freed renderer
  };
}
