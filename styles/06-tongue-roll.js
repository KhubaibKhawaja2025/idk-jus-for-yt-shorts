// =====================================================================================================
// STYLE: Bio Glow
// Inside the body: glossy forms in a warm glowing interior, a travelling camera, labels on leader lines.
// Topic: "Can you roll your tongue?" (intrinsic muscles, how the curl works, ~2 in 3, the one-gene myth, twins, practice).
// =====================================================================================================
const C = { bg: '#3a070b', ink: '#ffffff', accent: '#ff8f7d', sl: '#ffb45a', il: '#d88a4a', tr: '#7fd3ff', ve: '#9fe08a', face: '#ffd08a', tongue: '#e86a78' };
const HEAD = (px) => `700 ${px}px "Space Grotesk", system-ui, sans-serif`, MONO = (px, w = 500) => `${w} ${px}px "JetBrains Mono", ui-monospace, monospace`;

// ---------- the timeline, set from the narration ----------
// Narration lines start at 0.25, 4.6, 11.1, 18.05, 24.3, 32.45 and 38.4 s.
const TL = {
  D: 45,
  title: [0.25, 0.45, 0.7, 0.9], sub: 1.85, tryCurl: [2.0, 3.9], titleOut: 4.3,
  h1: 4.6, fibers: [5.0, 6.6], musLab: 5.4, noBone: 6.4, shape: [8.3, 10.6], h1Out: 10.9,
  h2: 11.1, slHi: 12.0, curl1: [12.6, 14.5], slLab: 12.3, trHi: 15.0, trLab: 15.2, squeeze: [15.4, 17.4], front: [14.8, 16.6], h2Out: 17.9,
  h3: 18.05, people: 18.3, school: 20.7, gene: 22.4, h3Out: 24.0,
  h4: 24.3, twins: 25.4, stat: 26.2, same: 29.8, diff: 31.0, h4Out: 32.2,
  h5: 32.45, idea: 32.6, myth: 35.0, h5Out: 38.1,
  h6: 38.4, practice: [38.6, 40.2], can: 40.5, yes: 41.7, no: 42.1,
};
// curl (0 flat, 1 full U) and narrowing over time
function curlAt(t) {
  const tryC = 0.55 * Math.sin(Math.PI * span(t, TL.tryCurl[0], TL.tryCurl[1]));
  const c1 = 0.7 * ez.inout3(span(t, TL.curl1[0], TL.curl1[1])), c2 = 0.3 * ez.inout3(span(t, TL.squeeze[0], TL.squeeze[1]));
  const off = 1 - ez.inout3(span(t, TL.h3 - 0.2, TL.h3 + 0.8));
  const prac = t > TL.h6 - 0.5 ? ez.inout3(span(t, TL.practice[0], TL.practice[1])) * (0.85 + 0.15 * Math.sin(t * 3)) * (1 - 0.0) : 0;
  const wig = 0.08 * Math.sin(Math.PI * span(t, TL.shape[0], TL.shape[1]) * 3);
  return Math.max(0, tryC + (c1 + c2) * off + prac + Math.max(0, wig));
}
const narrowAt = (t) => 0.2 * ez.inout3(span(t, TL.squeeze[0], TL.squeeze[1])) * (1 - ez.inout3(span(t, TL.h3 - 0.2, TL.h3 + 0.8))) + 0.12 * Math.sin(Math.PI * span(t, TL.shape[0], TL.shape[1])) + 0.18 * ez.inout3(span(t, TL.practice[0], TL.practice[1]));
const flatAt = (t) => 0.25 * Math.sin(Math.PI * span(t, TL.shape[0] + 0.6, TL.shape[1]));
const sstep = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
// shape a raw ellipsoid point into the tongue at time t
function deform(x, y, z, t, out) {
  if (y < 0) y *= 0.6;
  const taper = 1 - 0.4 * sstep(0.4, 2.5, z), k = 1 - narrowAt(t), c = curlAt(t);
  x *= taper * k * (1 + 0.15 * flatAt(t)); y *= (1 - 0.3 * sstep(1.2, 2.5, z)) * (1 - 0.35 * flatAt(t));
  if (y > 0) y -= 0.07 * Math.exp(-Math.pow(x / 0.2, 2));
  const R = 1.15 / (c * 1.35 + 1e-4), X = (R - y) * Math.sin(x / R), Y = R - (R - y) * Math.cos(x / R);
  return (out || new THREE.Vector3()).set(X, Y - 0.04 * c, z + 0.1 * narrowAt(t));
}
const FIB = (() => { const f = { sl: [], il: [], tr: [], ve: [] }, line = (fn, n) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));
  [-0.6, -0.3, 0, 0.3, 0.6].forEach((x) => { f.sl.push(line((u) => [x * (1 - 0.15 * Math.abs(x)), 0.26, -1.8 + u * 3.9], 24)); f.il.push(line((u) => [x * 0.85, -0.12, -1.6 + u * 3.5], 24)); });
  [-1.3, -0.7, -0.1, 0.5, 1.1, 1.7].forEach((z) => { const w = 1.05 * Math.sqrt(Math.max(0.05, 1 - Math.pow(z / 2.5, 2))); f.tr.push(line((u) => [(-1 + 2 * u) * w * 0.92, 0.06, z], 18)); });
  [-1.0, 0.0, 1.0].forEach((z) => [-0.55, 0, 0.55].forEach((x) => f.ve.push(line((u) => [x, -0.1 + u * 0.32, z + 0.3], 4))));
  return f; })();

let G = null;
function papillaeTex() { const cv = document.createElement('canvas'); cv.width = cv.height = 512; const x = cv.getContext('2d'); x.fillStyle = '#e86a78'; x.fillRect(0, 0, 512, 512); const r = rng('pap');
  for (let i = 0; i < 2600; i++) { const px = r() * 512, py = r() * 512, s = 1 + r() * 2.4; x.fillStyle = r() < 0.6 ? `rgba(255,190,195,${0.25 + r() * 0.35})` : `rgba(150,30,50,${0.2 + r() * 0.3})`; x.beginPath(); x.arc(px, py, s, 0, TAU); x.fill(); }
  return new THREE.CanvasTexture(cv); }
function init3() {
  const r = makeGL(); if (!r) return null; r.shadowMap.enabled = false;
  const s = new THREE.Scene(); s.background = new THREE.Color(C.bg); s.fog = new THREE.Fog(C.bg, 10, 30);
  const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 100);
  lights3(s, { hemi: ['#ffb0a0', '#2a0000', 0.6], dir: ['#fff0e6', 0.85, -3, 6, 5] });
  const rimA = new THREE.PointLight('#ff7a60', 1.4, 20); rimA.position.set(4, 2, -3); s.add(rimA);
  const rimB = new THREE.PointLight('#9fd8ff', 0.6, 20); rimB.position.set(-4, 3, 4); s.add(rimB);
  const geo = new THREE.SphereGeometry(1, 72, 48); geo.scale(1.15, 0.38, 2.5); const base = geo.attributes.position.array.slice();
  const mat = new THREE.MeshStandardMaterial({ color: '#ffffff', map: papillaeTex(), roughness: 0.42, emissive: '#4a0a10', emissiveIntensity: 0.35, transparent: true, opacity: 1 });
  const tongue = new THREE.Mesh(geo, mat); s.add(tongue);
  // soft floor of the mouth beneath it
  const floor = new THREE.Mesh(new THREE.CircleGeometry(7, 48), new THREE.MeshStandardMaterial({ color: '#6b1218', roughness: 0.7 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -0.5; s.add(floor);
  return { r, s, camera, tongue, geo, base, mat };
}
const V = new THREE.Vector3();
function pose(t) {
  const pos = G.geo.attributes.position, b = G.base;
  for (let i = 0; i < pos.count; i++) { deform(b[i * 3], b[i * 3 + 1], b[i * 3 + 2], t, V); pos.setXYZ(i, V.x, V.y, V.z); }
  pos.needsUpdate = true; G.geo.computeVertexNormals();
  const fr = ez.inout3(span(t, TL.front[0], TL.front[1])) * (1 - ez.inout3(span(t, TL.h3 - 0.4, TL.h3 + 0.6))) + ez.inout3(span(t, TL.practice[0] - 0.6, TL.practice[0] + 0.6));
  const a = lerp(0.55 + 0.12 * Math.sin(t * 0.25), 0.0, clamp(fr, 0, 1)), dist = lerp(7.8, 7.0, clamp(fr, 0, 1)), el = lerp(0.42, 0.14, clamp(fr, 0, 1));
  G.camera.position.set(Math.sin(a) * dist, 0.2 + Math.sin(el) * dist, 0.8 + Math.cos(a) * dist * Math.cos(el)); G.camera.lookAt(0, 0.15, 0.7); G.camera.updateMatrixWorld();
  const xr = span(t, TL.fibers[0] - 0.3, TL.fibers[0] + 0.5) * (1 - span(t, TL.h2Out - 0.2, TL.h2Out + 0.4)); G.mat.opacity = 1 - 0.45 * xr;
}
function drawFibers(c, t) {
  const show = span(t, TL.fibers[0], TL.fibers[1]) * (1 - span(t, TL.h2Out - 0.2, TL.h2Out + 0.4)); if (show <= 0) return;
  const sel = (key) => { if (t < TL.slHi) return 1; if (t < TL.trHi) return key === 'sl' ? 1.3 : 0.25; return key === 'tr' ? 1.3 : key === 'sl' ? 0.6 : 0.25; };
  const draw = (lines, col, key, w) => { const a = Math.min(1, show * sel(key)); if (a <= 0.02) return; c.save(); c.strokeStyle = col; c.lineWidth = w * (sel(key) > 1 ? 1.5 : 1); c.lineCap = 'round'; c.globalAlpha = Math.min(1, a); c.shadowColor = col; c.shadowBlur = sel(key) > 1 ? 14 : 6;
    lines.forEach((ln, li) => { const grow = span(t, TL.fibers[0] + li * 0.08, TL.fibers[0] + 0.9 + li * 0.08), n = Math.max(2, Math.ceil(ln.length * grow)); c.beginPath(); for (let i = 0; i < n; i++) { const p = deform(ln[i][0], ln[i][1], ln[i][2], t, V), [x, y] = proj3(G.camera, p); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }); c.restore(); };
  draw(FIB.il, C.il, 'il', 3); draw(FIB.ve, C.ve, 've', 3); draw(FIB.tr, C.tr, 'tr', 3.5); draw(FIB.sl, C.sl, 'sl', 3.5);
}
function face(c, x, y, r, roll, alpha = 1) {
  if (alpha <= 0) return; c.save(); c.globalAlpha = alpha; c.translate(x, y);
  c.fillStyle = C.face; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
  c.fillStyle = '#3a1a08'; [-1, 1].forEach((d) => { c.beginPath(); c.arc(d * r * 0.33, -r * 0.2, r * 0.08, 0, TAU); c.fill(); });
  c.fillStyle = '#3a070b'; c.beginPath(); c.ellipse(0, r * 0.38, r * 0.34, r * 0.22, 0, 0, TAU); c.fill();
  // tongue sticking out: rolled into a U or flat
  const tw = r * (roll ? 0.3 : 0.5), th = r * 0.5, ty = r * 0.42; c.fillStyle = C.tongue; c.beginPath(); c.moveTo(-tw, ty); c.lineTo(-tw, ty + th * 0.6); c.quadraticCurveTo(0, ty + th * 1.25, tw, ty + th * 0.6); c.lineTo(tw, ty); c.closePath(); c.fill();
  if (roll) { c.strokeStyle = '#ffb3bd'; c.lineWidth = r * 0.07; [-1, 1].forEach((d) => { c.beginPath(); c.moveTo(d * tw * 0.8, ty); c.lineTo(d * tw * 0.8, ty + th * 0.65); c.stroke(); }); c.fillStyle = '#8a2030'; c.beginPath(); c.ellipse(0, ty + th * 0.05, tw * 0.45, th * 0.18, 0, 0, TAU); c.fill(); }
  else { c.strokeStyle = '#b03848'; c.lineWidth = r * 0.04; c.beginPath(); c.moveTo(0, ty + th * 0.1); c.lineTo(0, ty + th * 0.7); c.stroke(); }
  c.restore();
}
function person(c, x, y, s, on, alpha) { c.save(); c.globalAlpha = alpha; c.fillStyle = on ? C.accent : 'rgba(255,255,255,0.25)'; c.beginPath(); c.arc(x, y - s * 0.9, s * 0.42, 0, TAU); c.fill(); rr(c, x - s * 0.5, y - s * 0.38, s, s * 1.1, s * 0.4); c.fill(); c.restore(); }
function helix(c, t, y0, a) { if (a <= 0) return; c.save(); c.globalAlpha = a; const ph = t * 1.6;
  for (let i = 0; i <= 28; i++) { const x = 80 + i * 20, s1 = Math.sin(i * 0.45 + ph), y1 = y0 + s1 * 55, y2 = y0 - s1 * 55; c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y1); c.lineTo(x, y2); c.stroke(); }
  [[1, C.tr], [-1, C.accent]].forEach(([d, col]) => { c.strokeStyle = col; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 56; i++) { const x = 80 + i * 10, y = y0 + d * Math.sin(i * 0.225 + ph) * 55; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); });
  c.restore(); }
function overlay(c, t) {
  c.fillStyle = lg(c, 0, 0, 0, 340, [[0, 'rgba(30,2,5,0.8)'], [1, 'rgba(30,2,5,0)']]); c.fillRect(0, 0, W, 340);
  c.fillStyle = lg(c, 0, 930, 0, H, [[0, 'rgba(30,2,5,0)'], [0.5, 'rgba(30,2,5,0.62)'], [1, 'rgba(30,2,5,0.82)']]); c.fillRect(0, 930, W, H - 930);
  { const o = 1 - span(t, TL.titleOut - 0.3, TL.titleOut); if (o > 0) { c.save(); c.globalAlpha = o; wordLine(c, [['CAN', TL.title[0]], ['YOU', TL.title[1]], ['ROLL', TL.title[2]]], 50, 150, HEAD(80), C.ink, t); wordLine(c, [['YOUR', TL.title[3]], ['TONGUE?', TL.title[3] + 0.15]], 50, 240, HEAD(80), C.accent, t);
    const p = inn(t, TL.sub, 0.4); if (p > 0) chip(c, 'TRY IT · COMMENT YES OR NO', 50, 292, { f: MONO(26, 700), bg: 'rgba(120,20,16,0.8)', fg: '#fff', stroke: C.accent, sw: 2, alpha: p, ls: 1 }); c.restore(); } }
  const head = (a, b, t0, tOut) => { const o = 1 - span(t, tOut, tOut + 0.35); if (t < t0 || o <= 0) return; c.save(); c.globalAlpha = o; wordLine(c, a.split(' ').map((w, i) => [w, t0 + i * 0.12]), 50, 132, HEAD(58), C.ink, t); wordLine(c, b.split(' ').map((w, i) => [w, t0 + 0.26 + i * 0.12]), 50, 208, HEAD(72), C.accent, t); c.restore(); };
  head('4 MUSCLES,', 'ZERO BONES', TL.h1, TL.h1Out); head('HOW THE', 'ROLL WORKS', TL.h2, TL.h2Out); head('SCHOOL', 'SAID GENES', TL.h3, TL.h3Out); head('THEN CAME', 'THE TWINS', TL.h4, TL.h4Out); head('EVEN ITS', 'CREATOR QUIT', TL.h5, TL.h5Out); head('SO...', 'CAN YOU?', TL.h6, TL.D + 1);
  const lab = (text, sub, x, y, ax, ay, t0, tOut, side = 1, o2 = {}) => { const p = inn(t, t0, 0.55), o = tOut ? 1 - span(t, tOut, tOut + 0.3) : 1; if (p <= 0 || o <= 0) return; c.save(); c.globalAlpha = o;
    if (ax != null) leader(c, ax, ay, x + (side > 0 ? 14 : -14), y + 22, 'rgba(255,220,212,0.9)', 2.5, p);
    chip(c, text, x, y, { f: MONO(26, 700), bg: o2.bg || 'rgba(58,7,11,0.7)', fg: '#fff', stroke: o2.stroke || 'rgba(255,255,255,0.7)', sw: 1.5, a: side > 0 ? 'left' : side < 0 ? 'right' : 'center', alpha: p, ls: 1 });
    if (sub) txt(c, sub, side > 0 ? x + 4 : side < 0 ? x - 4 : x, y + 86, { f: MONO(23), c: '#ffd9d0', a: side > 0 ? 'left' : side < 0 ? 'right' : 'center', alpha: o2.subAt ? inn(t, o2.subAt, 0.4) : p, st: 'rgba(40,4,8,0.75)', sw: 6 }); c.restore(); };
  if (G) { const P = (x, y, z) => proj3(G.camera, deform(x, y, z, t));
    { const [ax, ay] = P(0.3, 0.06, 0.5); lab('INTRINSIC MUSCLES', 'not attached to any bone', 60, 360, ax, ay, TL.musLab, TL.h1Out, 1, { subAt: TL.noBone }); }
    { const [ax, ay] = P(0.6, 0.26, 0.9); lab('TOP LONGITUDINAL', 'curls the edges up', 670, 360, ax, ay, TL.slLab, TL.trHi - 0.2, -1, { stroke: C.sl }); }
    { const [ax, ay] = P(-0.7, 0.06, 1.1); lab('TRANSVERSE', 'squeezes it narrow', 670, 360, ax, ay, TL.trLab, TL.h2Out, -1, { stroke: C.tr }); } }
  // ~2 in 3
  { const o = 1 - span(t, TL.school - 0.3, TL.school); if (t > TL.people && o > 0) { c.save(); c.globalAlpha = o; const p = inn(t, TL.people, 0.4);
    txt(c, '~2 in 3', W / 2, 480, { f: HEAD(120), c: '#fff', a: 'center', alpha: p, glow: 'rgba(255,140,120,0.8)', gb: 28 }); txt(c, 'people can roll their tongue', W / 2, 530, { f: MONO(26), c: '#ffd9d0', a: 'center', alpha: p });
    for (let i = 0; i < 9; i++) person(c, 96 + i * 66, 690, 30, i < 6, inn(t, TL.people + 0.3 + i * 0.08, 0.25)); c.restore(); } }
  // school: one dominant gene
  { const o = 1 - span(t, TL.h3Out, TL.h3Out + 0.35); if (t > TL.school && o > 0) { c.save(); c.globalAlpha = o; helix(c, t, 560, inn(t, TL.school, 0.5)); const p = inn(t, TL.gene, 0.4);
    chip(c, 'ONE DOMINANT GENE', W / 2, 700, { f: MONO(36, 700), bg: 'rgba(15,55,95,0.85)', fg: '#fff', stroke: C.tr, sw: 2.5, a: 'center', alpha: p, ls: 2 }); txt(c, 'what biology classes taught for decades', W / 2, 800, { f: MONO(23), c: '#cfeeff', a: 'center', alpha: p }); c.restore(); } }
  // twins
  { const o = 1 - span(t, TL.h4Out, TL.h4Out + 0.35); if (t > TL.twins && o > 0) { c.save(); c.globalAlpha = o; const p = inn(t, TL.twins, 0.45);
    face(c, 200, 480, 105, true, p); face(c, 520, 480, 105, t < TL.diff ? true : false, p);
    const s = inn(t, TL.stat, 0.4); txt(c, '7 of 33', W / 2, 760, { f: HEAD(96), c: '#fff', a: 'center', alpha: s, glow: 'rgba(255,140,120,0.8)', gb: 26 }); txt(c, 'identical twin pairs didn\'t match', W / 2, 806, { f: MONO(25), c: '#ffd9d0', a: 'center', alpha: s });
    const a1 = inn(t, TL.same, 0.35); chip(c, 'SAME DNA', W / 2, 296, { f: MONO(30, 700), bg: 'rgba(15,55,95,0.85)', fg: '#fff', stroke: C.tr, sw: 2, a: 'center', alpha: a1, ls: 2 });
    const a2 = inn(t, TL.diff, 0.35); txt(c, 'CAN', 200, 640, { f: MONO(30, 700), c: '#9fe08a', a: 'center', alpha: a2, ls: 2 }); txt(c, "CAN'T", 520, 640, { f: MONO(30, 700), c: '#ff8f7d', a: 'center', alpha: a2, ls: 2 }); chip(c, 'DIFFERENT TONGUES', W / 2, 880, { f: MONO(30, 700), bg: 'rgba(120,20,16,0.85)', fg: '#fff', stroke: C.accent, sw: 2, a: 'center', alpha: a2, ls: 2, }); c.restore(); } }
  // myth stamp
  { const o = 1 - span(t, TL.h5Out, TL.h5Out + 0.35); if (t > TL.idea && o > 0) { c.save(); c.globalAlpha = o; const p = inn(t, TL.idea, 0.4);
    chip(c, 'ONE DOMINANT GENE', W / 2, 520, { f: MONO(36, 700), bg: 'rgba(15,55,95,0.85)', fg: '#fff', stroke: C.tr, sw: 2.5, a: 'center', alpha: p, ls: 2 });
    const m = ez.back(span(t, TL.myth, TL.myth + 0.3), 2.5); if (m > 0) { c.save(); c.translate(W / 2, 650); c.rotate(-0.12); c.scale(lerp(2, 1, Math.min(1, m)), lerp(2, 1, Math.min(1, m))); c.globalAlpha *= Math.min(1, m * 1.5); c.strokeStyle = '#ff4a3a'; c.lineWidth = 8; rr(c, -170, -62, 340, 124, 16); c.stroke(); txt(c, 'MYTH', 0, 40, { f: HEAD(112), c: '#ff4a3a', a: 'center' }); c.restore(); }
    txt(c, 'its creator said he was embarrassed', W / 2, 790, { f: MONO(25), c: '#ffd9d0', a: 'center', alpha: inn(t, TL.myth + 0.4, 0.4) }); txt(c, 'it was still being taught', W / 2, 828, { f: MONO(25), c: '#ffd9d0', a: 'center', alpha: inn(t, TL.myth + 0.6, 0.4) }); c.restore(); } }
  // practice
  { const p = inn(t, TL.practice[0], 0.3) * (1 - span(t, TL.can, TL.can + 0.3)); if (p > 0) { const d = 1 + Math.floor(6 * span(t, TL.practice[0], TL.practice[1] - 0.2)); chip(c, `PRACTICE · DAY ${d}`, W / 2, 300, { f: MONO(30, 700), bg: 'rgba(58,7,11,0.8)', fg: '#fff', stroke: C.accent, sw: 2, a: 'center', alpha: p, ls: 2 }); } }
  { const p0 = inn(t, TL.yes, 0.4), p1 = inn(t, TL.no, 0.4); if (p0 > 0) { c.save(); c.globalAlpha = p0; c.translate(0, (1 - p0) * 30); chip(c, 'YES', 200, 300, { f: HEAD(80), bg: 'rgba(120,20,16,0.88)', fg: '#fff', stroke: C.accent, sw: 3, a: 'center', ls: 2 }); c.restore();
    c.save(); c.globalAlpha = p1; c.translate(0, (1 - p1) * 30); chip(c, 'NO', 520, 300, { f: HEAD(80), bg: 'rgba(15,55,95,0.88)', fg: '#fff', stroke: C.tr, sw: 3, a: 'center', ls: 2 }); c.restore();
    txt(c, 'comment below', W / 2, 980, { f: MONO(30, 700), c: '#ffd9c0', a: 'center', alpha: inn(t, TL.no + 0.4, 0.4) }); } }
  // HUD: curl meter
  { const p = inn(t, TL.tryCurl[0] - 0.3, 0.4) * (1 - span(t, TL.h3 - 0.3, TL.h3 + 0.2)) + inn(t, TL.practice[0] - 0.3, 0.4); if (p > 0) { c.save(); c.globalAlpha = Math.min(1, p); const v = clamp(curlAt(t), 0, 1);
    txt(c, 'TONGUE CURL', 54, 1062, { f: MONO(24, 700), c: '#ffc2b8', ls: 3 }); txt(c, `${Math.round(v * 100)}%`, 50, 1180, { f: HEAD(124), c: '#fff', glow: 'rgba(255,90,70,0.85)', gb: 30 });
    c.fillStyle = 'rgba(255,255,255,0.15)'; rr(c, 380, 1130, 290, 26, 13); c.fill(); c.fillStyle = v > 0.9 ? '#9fe08a' : C.accent; rr(c, 380, 1130, Math.max(26, 290 * v), 26, 13); c.fill();
    txt(c, v > 0.9 ? 'full U' : v > 0.4 ? 'curling' : 'flat', 380, 1104, { f: MONO(24, 700), c: v > 0.9 ? '#9fe08a' : '#ffd9c0' }); c.restore(); } }
}
function explainer(ctx, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
  if (!G) G = init3();
  if (G) { pose(t); G.r.render(G.s, G.camera); const z = punch(t, [TL.myth, TL.diff], 0.04, 0.45); ctx.save(); cam(ctx, W / 2, H / 2, z * 1.02); ctx.drawImage(G.r.domElement, 0, 0); drawFibers(ctx, t); ctx.restore(); } else fillAll(ctx, C.bg);
  ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, W * 0.5, H * 0.45, 20, H * 0.55, [[0, 'rgba(255,110,80,0.14)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
  { const d = 0.72 * span(t, TL.h3 - 0.1, TL.h3 + 0.5) * (1 - span(t, TL.h5Out - 0.2, TL.h6 + 0.3)); if (d > 0) { ctx.fillStyle = `rgba(30,3,6,${d})`; ctx.fillRect(0, 0, W, H); } }
  vignette(ctx, 0.6, 0.25, 0.75);
  overlay(ctx, t); grain(ctx, t, 0.04);
}

// =================================== SOUND SCORE ===================================
// Playful and bouncy: a light pad and soft pulse, squishy rising glides when the tongue curls, glowing ticks as muscle fibres draw in,
// a DNA "zip" shimmer, two pops for the twins, a hard stamp for MYTH, a ticking day counter and two stingers for YES / NO.
function squish(k, t, d, up = 1, g = 1) { k.voice(t, { type: 'triangle', f: up > 0 ? [[0, 180], [d, 420]] : [[0, 420], [d, 180]], dur: d, gain: 0.08 * g, a: 0.05, filter: 'lowpass', ff: 1200, soft: true }); k.hiss(t, { dur: d * 0.8, filter: 'bandpass', ff: [[0, 600], [d, 1400]], q: 1.5, gain: 0.05 * g }); }
function scoreSound(k) {
  const vo = !!k.vo; k = gainKit(k, 2.0);
  padBed(k, 0, TL.D, { bpm: 84, chords: [['C3', 'G3', 'E4'], ['A2', 'E3', 'C4'], ['F2', 'C3', 'A3'], ['G2', 'D3', 'B3']], cut: 1100, gain: 0.8 });
  const beat = 60 / 84; for (let t = 0.05; t < TL.D - 0.3; t += beat) k.voice(t, { f: [[0, 90], [0.06, 50]], dur: 0.15, gain: vo ? 0.12 : 0.3 });
  k.hiss(0, { color: 'pink', dur: TL.D, filter: 'lowpass', ff: 700, gain: 0.04, a: 1, hold: TL.D - 2, bus: 'amb' });
  TL.title.forEach((t) => SND.tick1(k, t, 0, 0.8)); SND.tick1(k, TL.sub, 0, 0.6);
  squish(k, TL.tryCurl[0], 0.9, 1); squish(k, TL.tryCurl[0] + 1.0, 0.8, -1);
  [TL.h1, TL.h2, TL.h3, TL.h4, TL.h5, TL.h6].forEach((t) => SND.tick1(k, t, 0, 0.7));
  for (let i = 0; i < 8; i++) k.play('tick', TL.fibers[0] + i * 0.18, { f: 1800 + i * 120, gain: 0.18, soft: true });
  SND.tick1(k, TL.musLab, 0.4); squish(k, TL.shape[0], 0.6, 1, 0.7); squish(k, TL.shape[0] + 0.8, 0.6, -1, 0.7); squish(k, TL.shape[0] + 1.6, 0.6, 1, 0.7);
  SND.tick1(k, TL.slLab, -0.4); squish(k, TL.curl1[0], 1.8, 1, 1.1); SND.tick1(k, TL.trLab, -0.4); squish(k, TL.squeeze[0], 1.6, 1, 1.1); SND.chime(k, TL.squeeze[1], 0, 0.8, ['C6', 'G6']);
  SND.tick1(k, TL.people, 0); for (let i = 0; i < 9; i++) k.play('pop', TL.people + 0.3 + i * 0.08, { f: i < 6 ? 900 + i * 60 : 400, gain: 0.2, soft: true });
  k.play('whoosh', TL.school, { dur: 0.9, gain: 0.25, top: 2400, soft: true }); k.play('shimmer', TL.school + 0.2, { gain: 0.5 }); SND.tick1(k, TL.gene, 0, 0.9);
  k.play('pop', TL.twins, { f: 700, gain: 0.35 }); k.play('pop', TL.twins + 0.12, { f: 760, gain: 0.35 }); SND.tick1(k, TL.stat, 0, 0.9); SND.tick1(k, TL.same, 0, 0.7); SND.beep(k, TL.diff, 300, 0.2, 1.0);
  SND.tick1(k, TL.idea, 0, 0.7); SND.thud(k, TL.myth, 0.9); k.hiss(TL.myth, { dur: 0.08, filter: 'highpass', ff: 2000, gain: 0.3 });
  for (let d = 0; d < 7; d++) k.play('tick', lerp(TL.practice[0], TL.practice[1] - 0.2, d / 6), { f: 2000 + d * 140, gain: 0.25, soft: true });
  squish(k, TL.practice[0] + 0.2, 1.4, 1, 1); SND.chord(k, TL.practice[1], ['C5', 'E5', 'G5'], 0.8, 1.4);
  SND.swipe(k, TL.yes, -0.3, 1); SND.swipe(k, TL.no, 0.3, 1); k.play('shimmer', TL.no + 0.4, { gain: 0.7 });
}
