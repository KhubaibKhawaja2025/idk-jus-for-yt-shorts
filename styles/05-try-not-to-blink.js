// =====================================================================================================
// STYLE: Bio Glow
// Inside the body: glossy forms in a warm glowing interior, a travelling camera, labels on leader lines.
// Topic: "Try not to blink" (tear film, dry spots, corneal nerves, 15 blinks a minute, blink suppression).
// =====================================================================================================
const C = { bg: '#3a070b', ink: '#ffffff', accent: '#ff8f7d', film: '#bfe8ff', nerve: '#ffb0a0', lid: '#5a1418' };
const HEAD = (px) => `700 ${px}px "Space Grotesk", system-ui, sans-serif`, MONO = (px, w = 500) => `${w} ${px}px "JetBrains Mono", ui-monospace, monospace`;

// ---------- the timeline, set from the narration ----------
// Narration lines start at 0.25, 5.5, 12.1, 17.35, 21.5, 27.3 and 33.2 s.
const TL = {
  D: 38,
  title: [0.25, 0.45, 0.7], timer0: 2.3, sub: 3.05, titleOut: 5.2,
  h1: 5.5, filmLab: 6.1, dryStart: 9.1, h1Out: 11.8,
  h2: 12.1, spots: [13.8, 17.2], spotLab: 14.0, h2Out: 17.1,
  h3: 17.35, sting: [17.4, 21.2], nerveLab: 18.4, h3Out: 21.2,
  h4: 21.5, rate: 22.3, blackout: 25.6, h4Out: 27.0,
  h5: 27.3, cortex: 29.2, h5Out: 32.9,
  h6: 33.2, last: 33.4, comment: 35.0,
};
// on-screen blinks of the eye we're looking at
const BLINKS = [22.6, 23.3, 25.55, 29.15, 31.6];
const closure = (t) => BLINKS.reduce((a, b) => { const u = t - b; if (u < 0 || u > 0.42) return a; const v = u < 0.12 ? ez.inout3(u / 0.12) : u < 0.2 ? 1 : 1 - ez.inout3((u - 0.2) / 0.22); return Math.max(a, v); }, 0);
const lastBlink = (t) => BLINKS.filter((b) => b + 0.2 <= t).pop();
// tear film thickness: drains from the start of the hold and refills on each on-screen blink
const filmAt = (t) => { const lb = lastBlink(t); if (lb == null) return 1 - 0.85 * ez.inout3(span(t, TL.dryStart, TL.sting[1])); return 1 - 0.2 * span(t, lb + 0.4, lb + 5); };
const dryAt = (t) => { const lb = lastBlink(t); return lb == null ? ez.out3(span(t, TL.spots[0], TL.spots[1] + 2)) : 0; };
const stingAt = (t) => span(t, TL.sting[0], TL.sting[0] + 0.6) * (1 - span(t, BLINKS[0], BLINKS[0] + 0.3));
const viewerHold = (t) => Math.max(0, Math.min(t, TL.D - 2) - TL.timer0);
const NS = 26, NN = 9;
const SPOTS = (() => { const r = rng('spots'); return Array.from({ length: NS }, (_, i) => ({ a: r() * TAU, q: 0.15 + Math.sqrt(r()) * 0.4, s: 0.08 + r() * 0.16, d: i / NS * 0.8 + r() * 0.2, rot: r() * TAU })); })();
const ER = 6, HOLE = Math.asin(3.1 / ER);

let G = null;
function capPoint(a, q, rad, out) { const th = q * HOLE * 1.35, v = out || new THREE.Vector3(); return v.set(Math.sin(th) * Math.cos(a), Math.sin(th) * Math.sin(a), Math.cos(th)).multiplyScalar(rad); }
function irisTexture() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 512; const x = cv.getContext('2d'), c = 256;
  const g = x.createRadialGradient(c, c, 60, c, c, 256); g.addColorStop(0, '#1a3a2a'); g.addColorStop(0.35, '#2f6e58'); g.addColorStop(0.7, '#3f8a8a'); g.addColorStop(0.92, '#204a52'); g.addColorStop(1, '#0e1e24'); x.fillStyle = g; x.beginPath(); x.arc(c, c, 256, 0, TAU); x.fill();
  const r = rng('iris'); for (let i = 0; i < 420; i++) { const a = r() * TAU, r0 = 90 + r() * 30, r1 = 180 + r() * 76; x.strokeStyle = `rgba(${r() < 0.5 ? '190,230,200' : '20,50,40'},${0.12 + r() * 0.2})`; x.lineWidth = 1 + r() * 2.5; x.beginPath(); x.moveTo(c + Math.cos(a) * r0, c + Math.sin(a) * r0); x.quadraticCurveTo(c + Math.cos(a + 0.1) * (r0 + r1) / 2, c + Math.sin(a + 0.1) * (r0 + r1) / 2, c + Math.cos(a) * r1, c + Math.sin(a) * r1); x.stroke(); }
  x.fillStyle = '#7a4a22'; x.globalAlpha = 0.35; x.beginPath(); x.arc(c, c, 120, 0, TAU); x.fill(); x.globalAlpha = 1;
  x.fillStyle = '#050505'; x.beginPath(); x.arc(c, c, 92, 0, TAU); x.fill();
  const t = new THREE.CanvasTexture(cv); return t;
}
function init3() {
  const r = makeGL(); if (!r) return null; r.shadowMap.enabled = false;
  const s = new THREE.Scene(); s.background = new THREE.Color(C.bg); s.fog = new THREE.Fog(C.bg, 30, 75);
  const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 100);
  lights3(s, { hemi: ['#ffb0a0', '#2a0000', 0.5], dir: ['#fff0e6', 0.65, -4, 6, 10] });
  const key = new THREE.PointLight('#ffffff', 0.9, 40); key.position.set(-5, 7, 14); s.add(key);
  const rim = new THREE.PointLight('#ff6a50', 1.0, 30); rim.position.set(7, -4, 8); s.add(rim);
  const eye = new THREE.Group(); s.add(eye);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(ER, 72, 48, 0, TAU, HOLE, Math.PI - HOLE), new THREE.MeshStandardMaterial({ color: '#d9b9b0', roughness: 0.45, emissive: '#2a0a08', emissiveIntensity: 0.2 })); ball.rotation.x = Math.PI / 2; eye.add(ball);
  // a few fine red vessels on the white of the eye
  const vM = new THREE.MeshBasicMaterial({ color: '#c23a3a', transparent: true, opacity: 0.55 }); const vr = rng('veins');
  for (let i = 0; i < 9; i++) { const a = vr() * TAU, pts = []; for (let k = 0; k < 6; k++) { const q = 1.05 + k * 0.14, aa = a + (vr() - 0.5) * 0.25 * k; pts.push(capPoint(aa, q, ER + 0.01)); } eye.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.025, 5), vM)); }
  const iris = new THREE.Mesh(new THREE.CircleGeometry(3.1, 64), new THREE.MeshStandardMaterial({ map: irisTexture(), roughness: 0.6 })); iris.position.z = Math.cos(HOLE) * ER - 0.05; eye.add(iris);
  const capG = (rad) => { const g = new THREE.SphereGeometry(rad, 72, 32, 0, TAU, 0, HOLE * 1.45); return g; };
  const cornea = new THREE.Mesh(capG(ER + 0.12), new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.12, roughness: 0.02, metalness: 0.1, depthWrite: false })); cornea.rotation.x = Math.PI / 2; eye.add(cornea);
  const filmM = new THREE.MeshStandardMaterial({ color: C.film, transparent: true, opacity: 0.2, roughness: 0.0, emissive: '#2a6a90', emissiveIntensity: 0.4, depthWrite: false });
  const film = new THREE.Mesh(capG(ER + 0.2), filmM); film.rotation.x = Math.PI / 2; eye.add(film);
  // dry spots: dull patches where the film breaks up
  const spotG = new THREE.CircleGeometry(1, 28); const spots = SPOTS.map(() => { const m = new THREE.Mesh(spotG, new THREE.MeshBasicMaterial({ color: '#3a2020', transparent: true, opacity: 0, depthWrite: false })); eye.add(m); return m; });
  SPOTS.forEach((sp, i) => { const p = capPoint(sp.a, sp.q, ER + 0.23); spots[i].position.copy(p); spots[i].lookAt(p.clone().multiplyScalar(2)); spots[i].rotateZ(sp.rot); });
  // corneal nerve endings: fine branching lines just under the surface
  const nM = new THREE.MeshStandardMaterial({ color: '#ff7a6a', emissive: '#ff3020', emissiveIntensity: 0.4, transparent: true, opacity: 0.0 }); const nr = rng('nerves');
  for (let i = 0; i < NN; i++) { const a = i / NN * TAU + nr() * 0.4, pts = []; for (let k = 0; k < 7; k++) pts.push(capPoint(a + Math.sin(k * 1.3 + i) * 0.18, 1.32 - k * 0.17, ER + 0.15)); eye.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.022, 5), nM));
    const b = []; const a2 = a + 0.35; for (let k = 0; k < 4; k++) b.push(capPoint(a + 0.05 + k * 0.1, 0.95 - k * 0.12, ER + 0.15)); eye.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(b), 20, 0.025, 5), nM)); }
  return { r, s, camera, eye, film, filmM, spots, nM, key };
}
function pose(t) {
  const push = ez.inout3(span(t, TL.h1 + 0.5, TL.spots[0])), back = ez.inout3(span(t, TL.h4 - 0.3, TL.h4 + 1.4)), dist = lerp(36, 24, push) + 9 * back * (1 - 0.3 * span(t, TL.h6, TL.D));
  const a = 0.18 * Math.sin(t * 0.22) - 0.1, el = 0.08 * Math.sin(t * 0.17) + 0.05, sh = stingAt(t) * (0.08 * Math.sin(t * 61) + 0.05 * Math.sin(t * 37));
  G.camera.position.set(Math.sin(a) * dist + sh, Math.sin(el) * dist + 1.0 * (1 - push) + sh, Math.cos(a) * dist); G.camera.lookAt(0.4 * push, -0.2 + 0.6 * push * (1 - back), 0); G.camera.updateMatrixWorld();
  G.eye.rotation.set(0.05 * Math.sin(t * 0.5), 0.07 * Math.sin(t * 0.37), 0);
  const f = filmAt(t), shimmer = 0.04 * Math.sin(t * 3.1);
  G.filmM.opacity = 0.03 + 0.2 * f + shimmer * f; G.filmM.emissiveIntensity = 0.1 + 0.4 * f;
  const dry = dryAt(t); G.spots.forEach((m, i) => { const sp = SPOTS[i], u = ez.out3(span(dry, sp.d * 0.7, sp.d * 0.7 + 0.35)); m.material.opacity = 0.55 * u; m.scale.set(Math.max(0.001, sp.s * 1.5 * (0.3 + 0.7 * u)), Math.max(0.001, sp.s * 0.8 * (0.3 + 0.7 * u)), 1); if (0) m.scale.setScalar(Math.max(0.001, sp.s * (0.3 + 0.7 * u) * (1 + 0.2 * span(t, TL.sting[0], TL.sting[1])))); });
  const st = stingAt(t), beat = 0.5 + 0.5 * Math.sin(t * 9); G.nM.opacity = Math.max(0.0, 0.85 * span(t, TL.nerveLab - 1.2, TL.nerveLab) * (1 - span(t, BLINKS[0], BLINKS[0] + 0.4)), 0); G.nM.emissiveIntensity = 0.9 + 2.2 * st * beat;
}
function lids(c, k) {
  if (k <= 0.001) return; const yTop = (H / 2) * k, yBot = H - (H / 2) * k;
  c.save(); const gt = lg(c, 0, 0, 0, yTop + 40, [[0, '#2a0508'], [0.85, C.lid], [1, '#7a2a2a']]); c.fillStyle = gt; c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); c.lineTo(W, yTop - 30 * k); c.quadraticCurveTo(W / 2, yTop + 50 * k, 0, yTop - 30 * k); c.closePath(); c.fill();
  const gb = lg(c, 0, yBot - 40, 0, H, [[0, '#7a2a2a'], [0.15, C.lid], [1, '#2a0508']]); c.fillStyle = gb; c.beginPath(); c.moveTo(0, H); c.lineTo(W, H); c.lineTo(W, yBot + 30 * k); c.quadraticCurveTo(W / 2, yBot - 50 * k, 0, yBot + 30 * k); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(20,4,6,0.9)'; c.lineWidth = 3; c.lineCap = 'round'; for (let i = 0; i <= 26; i++) { const x = i / 26 * W, u = x / W, y = (yTop - 30 * k) + (1 - Math.pow(2 * u - 1, 2)) * 80 * k * 0.5 + 10 * k; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (u - 0.5) * 14, y + 26 * k); c.stroke(); }
  c.restore();
}
function overlay(c, t) {
  c.fillStyle = lg(c, 0, 0, 0, 340, [[0, 'rgba(30,2,5,0.8)'], [1, 'rgba(30,2,5,0)']]); c.fillRect(0, 0, W, 340);
  c.fillStyle = lg(c, 0, 930, 0, H, [[0, 'rgba(30,2,5,0)'], [0.5, 'rgba(30,2,5,0.62)'], [1, 'rgba(30,2,5,0.82)']]); c.fillRect(0, 930, W, H - 930);
  { const o = 1 - span(t, TL.titleOut - 0.3, TL.titleOut); if (o > 0) { c.save(); c.globalAlpha = o; wordLine(c, [['TRY', TL.title[0]], ['NOT', TL.title[1]]], 50, 150, HEAD(88), C.ink, t); wordLine(c, [['TO', TL.title[2]], ['BLINK.', TL.title[2] + 0.15]], 50, 244, HEAD(88), C.accent, t);
    const p = inn(t, TL.sub, 0.4); if (p > 0) chip(c, 'THEN COMMENT YOUR TIME', 50, 296, { f: MONO(26, 700), bg: 'rgba(120,20,16,0.8)', fg: '#fff', stroke: C.accent, sw: 2, alpha: p, ls: 1 }); c.restore(); } }
  const head = (a, b, t0, tOut) => { const o = 1 - span(t, tOut, tOut + 0.35); if (t < t0 || o <= 0) return; c.save(); c.globalAlpha = o; wordLine(c, a.split(' ').map((w, i) => [w, t0 + i * 0.12]), 50, 132, HEAD(58), C.ink, t); wordLine(c, b.split(' ').map((w, i) => [w, t0 + 0.26 + i * 0.12]), 50, 208, HEAD(72), C.accent, t); c.restore(); };
  head("YOUR EYE'S", 'TEAR FILM', TL.h1, TL.h1Out); head('10 SECONDS:', 'DRY SPOTS', TL.h2, TL.h2Out); head('THE', 'STING', TL.h3, TL.h3Out); head('15 BLINKS', 'A MINUTE', TL.h4, TL.h4Out); head('WHY YOU', 'NEVER NOTICE', TL.h5, TL.h5Out); head('HOW LONG', 'DID YOU LAST?', TL.h6, TL.D + 1);
  const lab = (text, sub, x, y, ax, ay, t0, tOut, side = 1, o2 = {}) => { const p = inn(t, t0, 0.55), o = tOut ? 1 - span(t, tOut, tOut + 0.3) : 1; if (p <= 0 || o <= 0) return; c.save(); c.globalAlpha = o;
    if (ax != null) leader(c, ax, ay, x + (side > 0 ? 14 : -14), y + 22, 'rgba(255,220,212,0.9)', 2.5, p);
    chip(c, text, x, y, { f: MONO(26, 700), bg: o2.bg || 'rgba(58,7,11,0.66)', fg: '#fff', stroke: o2.stroke || 'rgba(255,255,255,0.7)', sw: 1.5, a: side > 0 ? 'left' : side < 0 ? 'right' : 'center', alpha: p, ls: 1 });
    if (sub) txt(c, sub, side > 0 ? x + 4 : side < 0 ? x - 4 : x, y + 86, { f: MONO(23), c: '#ffd9d0', a: side > 0 ? 'left' : side < 0 ? 'right' : 'center', alpha: p, st: 'rgba(40,4,8,0.75)', sw: 6 }); c.restore(); };
  if (G) { const P = (v) => { const w = v.clone().applyMatrix4(G.eye.matrixWorld); return proj3(G.camera, w); };
    { const [ax, ay] = P(capPoint(2.1, 1.05, ER + 0.2)); lab('TEAR FILM', 'thinner than a hair', 670, 380, ax, ay, TL.filmLab, TL.h1Out, -1, { stroke: C.film }); }
    { const sp = SPOTS[1], [ax, ay] = P(capPoint(sp.a, sp.q, ER + 0.23)); lab('DRY SPOTS', 'the film breaks apart', 60, 880, ax, ay, TL.spotLab, TL.h2Out, 1); }
    { const [ax, ay] = P(capPoint(0.3, 1.0, ER + 0.15)); lab('NERVE ENDINGS', 'in your cornea', 670, 880, ax, ay, TL.nerveLab, TL.h3Out, -1, { stroke: C.nerve }); } }
  // sting text
  { const p = inn(t, TL.sting[0] + 1.0, 0.35) * (1 - span(t, TL.h3Out - 0.3, TL.h3Out)); if (p > 0) txt(c, 'BLINK!', W / 2, 640, { f: HEAD(110), c: '#fff', a: 'center', alpha: p * (0.75 + 0.25 * Math.sin(t * 9)), glow: 'rgba(255,60,50,0.9)', gb: 36, r: -0.04 }); }
  // blink rate
  { const p = inn(t, TL.rate, 0.4) * (1 - span(t, TL.h4Out, TL.h4Out + 0.3)); if (p > 0) { txt(c, '~15', W / 2, 560, { f: HEAD(150), c: '#fff', a: 'center', alpha: p, glow: 'rgba(191,232,255,0.8)', gb: 30 }); txt(c, 'BLINKS PER MINUTE', W / 2, 612, { f: MONO(28, 700), c: '#cfeeff', a: 'center', alpha: p, ls: 3 }); } }
  { const p = inn(t, TL.blackout + 0.25, 0.3) * (1 - span(t, TL.h4Out, TL.h4Out + 0.3)); if (p > 0) chip(c, 'EVERY BLINK = BLACKOUT', W / 2, 700, { f: MONO(30, 700), bg: 'rgba(10,10,14,0.9)', fg: '#fff', stroke: '#fff', sw: 2, a: 'center', alpha: p, ls: 1 }); }
}
function topLayer(c, t) {
  // drawn over the lids so it shows while the eye is closed
  { const p = inn(t, TL.cortex - 0.05, 0.12) * (1 - span(t, TL.h5Out, TL.h5Out + 0.3)); if (p > 0) { const on = closure(t) > 0.5; chip(c, on ? 'VISUAL CORTEX: OFF' : 'VISUAL CORTEX: ON', W / 2, 620, { f: MONO(34, 700), bg: on ? 'rgba(10,10,14,0.92)' : 'rgba(15,55,95,0.85)', fg: '#fff', stroke: on ? '#ff5a4a' : C.film, sw: 2.5, a: 'center', alpha: p, ls: 2 });
    txt(c, 'your brain hides the dark', W / 2, 726, { f: MONO(26), c: '#ffd9d0', a: 'center', alpha: inn(t, TL.cortex + 0.9, 0.4) * (1 - span(t, TL.h5Out, TL.h5Out + 0.3)), st: 'rgba(40,4,8,0.75)', sw: 6 }); } }
  // HUD: the viewer's own no-blink timer and the on-screen eye's tear film
  { const p = inn(t, TL.timer0 - 0.3, 0.4); if (p > 0) { c.save(); c.globalAlpha = p; const ht = viewerHold(t), str = `0:${String(Math.floor(ht)).padStart(2, '0')}`;
    txt(c, t >= TL.last ? 'YOU LASTED' : 'NO BLINK', 54, 1062, { f: MONO(24, 700), c: '#ffc2b8', ls: 3 }); txt(c, str, 50, 1180, { f: HEAD(124), c: '#fff', glow: 'rgba(255,90,70,0.85)', gb: 30, s: 1 + 0.08 * pulse(t, TL.last, 0.5) });
    if (t > TL.h1 - 0.3) { const q = inn(t, TL.h1 - 0.3, 0.4), v = filmAt(t); c.globalAlpha = p * q; txt(c, 'TEAR FILM', 410, 1062, { f: MONO(22, 700), c: '#cfeeff', ls: 2 });
      c.fillStyle = 'rgba(255,255,255,0.15)'; rr(c, 410, 1086, 260, 24, 12); c.fill(); c.fillStyle = v > 0.45 ? C.film : '#ff8f7d'; rr(c, 410, 1086, Math.max(24, 260 * v), 24, 12); c.fill();
      txt(c, v > 0.75 ? 'wet' : v > 0.45 ? 'drying' : 'dry', 410, 1162, { f: HEAD(48), c: v > 0.45 ? C.film : '#ff8f7d' }); } c.restore(); } }
  wordLine(c, [['Comment', TL.comment, C.accent], ['your', TL.comment + 0.15, C.accent], ['time', TL.comment + 0.3, C.accent]], 50, 980, HEAD(64), '#fff', t);
}
function explainer(ctx, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
  if (!G) G = init3();
  if (G) { pose(t); G.r.render(G.s, G.camera); const z = punch(t, [TL.sting[0], TL.blackout], 0.04, 0.5); ctx.save(); cam(ctx, W / 2, H / 2, z * 1.02); ctx.drawImage(G.r.domElement, 0, 0); ctx.restore(); } else fillAll(ctx, C.bg);
  ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, W * 0.5, H * 0.45, 20, H * 0.55, [[0, 'rgba(255,110,80,0.12)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
  // the sting: red throbbing edges
  { const a = stingAt(t); if (a > 0) { const th = 0.6 + 0.4 * Math.sin(t * 9); ctx.fillStyle = rg(ctx, W / 2, H / 2, H * 0.3, H * 0.7, [[0, 'rgba(255,0,0,0)'], [1, `rgba(255,30,20,${0.45 * a * th})`]]); ctx.fillRect(0, 0, W, H); } }
  { const d = 0.5 * Math.max(span(t, TL.rate - 0.3, TL.rate + 0.2) * (1 - span(t, TL.h4Out, TL.h4Out + 0.3)), span(t, TL.h5, TL.h5 + 0.4) * (1 - span(t, TL.h5Out, TL.h5Out + 0.3)), span(t, TL.h6, TL.h6 + 0.4)); if (d > 0) { ctx.fillStyle = `rgba(20,2,4,${d})`; ctx.fillRect(0, 0, W, H); } }
  vignette(ctx, 0.6, 0.25, 0.75);
  overlay(ctx, t);
  const k = closure(t); lids(ctx, k); if (k > 0.85) { ctx.fillStyle = `rgba(0,0,0,${(k - 0.85) / 0.15 * 0.85})`; ctx.fillRect(0, 0, W, H); }
  topLayer(ctx, t); grain(ctx, t, 0.04);
}

// =================================== SOUND SCORE ===================================
// Close and tense: a soft pad and heartbeat, a clock tick each second of the hold, a watery shimmer for the tear film,
// small dry crackles as spots appear, a rising whine and throb for the sting, a soft "thup" on each on-screen blink,
// a hard cut to silence on the blackout, and a bright chime for the final ask.
function scoreSound(k) {
  const vo = !!k.vo; k = gainKit(k, 2.0);
  padBed(k, 0, TL.D, { bpm: 68, chords: [['A2', 'E3', 'C4'], ['F2', 'C3', 'A3'], ['C3', 'G3', 'E4'], ['G2', 'D3', 'B3']], cut: 850, gain: 0.85 });
  const beat = 60 / 68; for (let t = 0.05; t < TL.D - 0.3; t += beat) { const g = (vo ? 0.3 : 0.7) * (0.6 + 0.6 * stingAt(t)); k.voice(t, { f: [[0, 72], [0.08, 42]], dur: 0.2, gain: 0.4 * g }); k.voice(t + 0.26, { f: [[0, 64], [0.08, 40]], dur: 0.18, gain: 0.25 * g }); }
  k.hiss(0, { color: 'pink', dur: TL.D, filter: 'lowpass', ff: 650, gain: 0.045, a: 1, hold: TL.D - 2, bus: 'amb' });
  TL.title.forEach((t) => SND.tick1(k, t, 0, 0.8)); SND.tick1(k, TL.sub, 0, 0.6);
  for (let s = 1; s <= Math.floor(viewerHold(TL.D)); s++) k.play('tick', TL.timer0 + s, { f: 1800, gain: 0.14, soft: true });
  [TL.h1, TL.h2, TL.h3, TL.h4, TL.h5, TL.h6].forEach((t) => SND.tick1(k, t, 0, 0.7));
  SND.chime(k, TL.filmLab, 0, 0.6, ['E6', 'B6']); SND.tick1(k, TL.spotLab, -0.4); SND.tick1(k, TL.nerveLab, 0.4);
  SPOTS.forEach((sp, i) => { if (i % 2) return; const t0 = TL.spots[0] + sp.d * 0.7 * (TL.spots[1] + 2 - TL.spots[0]); k.hiss(t0, { dur: 0.05, filter: 'bandpass', ff: 3000 + i * 150, q: 2, gain: 0.08, pan: (sp.q - 0.3) * 1.5 }); });
  k.voice(TL.sting[0], { f: [[0, 880], [3.5, 1180]], dur: 3.6, gain: 0.025, a: 0.6, filter: 'lowpass', ff: 3000, soft: true });
  SND.thud(k, TL.sting[0], 0.6);
  BLINKS.forEach((b) => { k.voice(b + 0.1, { f: [[0, 140], [0.08, 60]], dur: 0.14, gain: 0.35 }); k.hiss(b, { dur: 0.15, filter: 'lowpass', ff: 900, gain: 0.08 }); });
  SND.tick1(k, TL.rate, 0, 0.8); k.play('pop', TL.rate + 0.05, { f: 880, gain: 0.35, soft: true });
  SND.thud(k, TL.blackout + 0.1, 0.8);
  SND.beep(k, TL.cortex + 0.1, 220, 0.25, 1.0); SND.chime(k, TL.cortex + 0.45, 0, 0.6, ['A5', 'E6']);
  SND.chord(k, TL.last, ['A4', 'C#5', 'E5'], 0.9, 1.8); k.play('shimmer', TL.comment, { gain: 0.8 });
}
