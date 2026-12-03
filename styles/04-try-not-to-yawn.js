// =====================================================================================================
// STYLE: Bio Glow
// Inside the body: glossy red cells flow past a travelling camera in a glowing vessel, with labels on leader lines.
// Topic: "Try not to yawn" (jaw stretch, cool air, warm blood out / cool blood in, brain-cooling theory, contagion).
// =====================================================================================================
const C = { bg: '#3a070b', cell: '#c91d2c', ink: '#ffffff', accent: '#ff8f7d', cool: '#7fd3ff', warm: '#ffb45a', face: '#ffd08a' };
const HEAD = (px) => `700 ${px}px "Space Grotesk", system-ui, sans-serif`, MONO = (px, w = 500) => `${w} ${px}px "JetBrains Mono", ui-monospace, monospace`;

// ---------- the timeline, set from the narration ----------
// Narration lines start at 0.25, 4.6, 10.3, 15.0, 20.15, 26.1 and 28.6 s.
const TL = {
  D: 33.5,
  title: [0.25, 0.45, 0.7], sub: 2.45, hookFace: [0.3, 3.6], titleOut: 4.3,
  h1: 4.6, jaw: [5.4, 6.9], air: [7.5, 10.0], airLab: 7.9,
  h2: 10.3, push: [10.4, 12.4], cool: [12.9, 15.2], warmLab: 10.8, coolLab: 13.0,
  h3: 15.0, notO2: 15.3, strike: 15.9, theory: 16.8, h3Out: 19.9,
  h4: 20.15, stat: 21.5, row: [22.2, 24.6], h4Out: 25.9,
  h5: 26.1, trap: 26.3,
  h6: 28.6, yes: 29.9, no: 30.4,
};
// every yawning face that appears on screen: [start, x, y, radius, hold]
const FACES = [[0.3, 360, 600, 150, 3.3], [5.7, 590, 430, 62, 1.8], [11.6, 130, 440, 62, 1.8], [17.4, 590, 430, 62, 1.8], [20.4, 130, 440, 62, 1.6]];
const ROW = Array.from({ length: 10 }, (_, i) => ({ x: 82 + i * 62, y: 610, on: [1, 3, 4, 7, 8].includes(i), t0: TL.row[0] + [0, 0, 0.5, 0, 1.0, 0, 0, 1.5, 2.0, 0][i] }));
const yawnsShown = (t) => FACES.filter((f) => t >= f[0] + 0.4).length + ROW.filter((r) => r.on && t >= r.t0 + 0.4).length;
const R0 = 7, NC = 36, NA = 40;
const flowBoost = (t) => 1 + 1.6 * Math.sin(Math.PI * span(t, TL.jaw[0], TL.jaw[1])) + 2.2 * Math.sin(Math.PI * span(t, TL.push[0], TL.push[1]));
const brainTemp = (t) => 1 - 0.35 * ez.inout3(span(t, TL.cool[0], TL.cool[1] + 3));
const flowSet = (seed, n) => { const r = rng(seed), out = []; while (out.length < n) { const a = r() * TAU, q = 0.28 + r() * 0.55; out.push({ xn: Math.cos(a) * q, yn: Math.sin(a) * q, d0: r() * 30, sp: 0.8 + r() * 0.7, rx: r() * 3, ry: r() * 3, spin: (r() - 0.5) * 1.4, k: r() }); } return out; };
const CELLS = flowSet('cells', NC), AIR = flowSet('air', NA);

let G = null;
function init3() {
  const r = makeGL(); if (!r) return null; r.shadowMap.enabled = false;
  const s = new THREE.Scene(); s.background = new THREE.Color(C.bg); s.fog = new THREE.Fog(C.bg, 5, 26);
  const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 100);
  lights3(s, { hemi: ['#ff9d8c', '#2a0000', 0.65], dir: ['#ffd9c4', 0.9, -3, 5, 6] });
  const lamp = new THREE.PointLight('#ff6a50', 1.0, 22); s.add(lamp);
  const coolLamp = new THREE.PointLight('#7fd3ff', 0, 18); s.add(coolLamp);
  const vessel = new THREE.Group(); s.add(vessel);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(R0, R0, 140, 48, 1, true), new THREE.MeshStandardMaterial({ color: '#6b1218', side: THREE.BackSide, roughness: 0.6 })); tube.rotation.x = Math.PI / 2; vessel.add(tube);
  const ribG = new THREE.TorusGeometry(R0 - 0.02, 0.2, 10, 64), ribM = new THREE.MeshStandardMaterial({ color: '#7d1820', roughness: 0.55 });
  for (let i = 0; i < 34; i++) { const m = new THREE.Mesh(ribG, ribM); m.position.z = -100 + i * 4; vessel.add(m); }
  const geo = new THREE.TorusGeometry(0.55, 0.38, 24, 48);
  const cells = CELLS.map(() => { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: C.cell, roughness: 0.32, emissive: '#5a1800', emissiveIntensity: 0.8 })); m.scale.set(1, 1, 0.62); s.add(m); return m; });
  const aG = new THREE.SphereGeometry(0.15, 12, 8), aM = new THREE.MeshBasicMaterial({ color: '#e6f7ff', transparent: true, opacity: 1 });
  const air = AIR.map(() => { const m = new THREE.Mesh(aG, aM); s.add(m); return m; });
  return { r, s, camera, lamp, coolLamp, vessel, cells, air, aM };
}
const WARM = new THREE.Color('#6a2000'), COOL = new THREE.Color('#0d3a78');
function pose(t) {
  const cam = G.camera, cz = 10 - t * 0.6, sq = 1 - 0.12 * Math.sin(Math.PI * span(t, TL.jaw[0], TL.jaw[1])) - 0.16 * Math.sin(Math.PI * span(t, TL.push[0], TL.push[1]));
  cam.position.set(Math.sin(t * 0.4) * 0.25, Math.cos(t * 0.33) * 0.22, cz); cam.lookAt(Math.sin(t * 0.2) * 0.4, Math.sin(t * 0.27) * 0.15, cz - 10); cam.updateMatrixWorld();
  G.lamp.position.set(cam.position.x - 1.5, cam.position.y - 1.5, cz - 1); G.vessel.scale.set(sq, sq, 1);
  G.coolLamp.position.set(0, 2, cz - 4); G.coolLamp.intensity = 1.6 * ez.inout3(span(t, TL.cool[0], TL.cool[1])) + 1.2 * Math.sin(Math.PI * span(t, TL.air[0], TL.air[1]));
  // integrated flow distance, so speed-ups don't make cells jump
  const ft = t + 1.6 * (TL.jaw[1] - TL.jaw[0]) * (1 - Math.cos(Math.PI * span(t, TL.jaw[0], TL.jaw[1]))) / Math.PI + 2.2 * (TL.push[1] - TL.push[0]) * (1 - Math.cos(Math.PI * span(t, TL.push[0], TL.push[1]))) / Math.PI;
  const R = R0 * sq;
  G.cells.forEach((m, i) => { const c = CELLS[i], dist = 2.5 + (30 - ((c.d0 + ft * c.sp * 1.8) % 30)); m.position.set(c.xn * R, c.yn * R, cz - dist); m.rotation.set(c.rx + t * c.spin, c.ry + t * c.spin * 0.7, 0);
    const u = span(t, TL.cool[0] + c.k * 0.9, TL.cool[0] + c.k * 0.9 + 0.5); m.userData.cool = u; m.material.emissive.copy(WARM).lerp(COOL, u); m.material.emissiveIntensity = lerp(0.8, 1.1, u); });
  // cool air streaming in during the deep breath
  const aIn = Math.sin(Math.PI * span(t, TL.air[0], TL.air[1])); G.aM.opacity = aIn;
  G.air.forEach((m, i) => { const c = AIR[i], dist = 1.5 + (24 - ((c.d0 * 0.8 + t * 9 * c.sp) % 24)); m.visible = aIn > 0.02; m.position.set(c.xn * R * 0.8, c.yn * R * 0.8, cz - dist); m.scale.set(1, 1, 3.5); });
}
function face(c, x, y, r, open, alpha = 1, glow = 0) {
  if (alpha <= 0) return; c.save(); c.globalAlpha = alpha; c.translate(x, y);
  if (glow > 0) { c.shadowColor = `rgba(255,190,110,${glow})`; c.shadowBlur = r * 0.6; }
  c.fillStyle = C.face; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.shadowBlur = 0;
  c.strokeStyle = '#4a1a08'; c.lineWidth = Math.max(2, r * 0.07); c.lineCap = 'round';
  const ey = -r * 0.22 - open * r * 0.08; [-1, 1].forEach((d) => { c.beginPath(); if (open > 0.15) { c.moveTo(d * r * 0.5, ey); c.quadraticCurveTo(d * r * 0.33, ey - r * 0.1 * open, d * r * 0.16, ey); } else c.arc(d * r * 0.33, ey, r * 0.1, Math.PI * 0.15, Math.PI * 0.85); c.stroke(); });
  const mh = r * (0.06 + 0.5 * open), mw = r * (0.22 + 0.12 * open); c.fillStyle = '#3a070b'; c.beginPath(); c.ellipse(0, r * 0.32, mw, mh, 0, 0, TAU); c.fill();
  if (open > 0.4) { c.fillStyle = '#e0566a'; c.beginPath(); c.ellipse(0, r * 0.32 + mh * 0.55, mw * 0.6, mh * 0.35, 0, 0, TAU); c.fill(); }
  c.restore();
}
const yawnOpen = (t, t0, hold) => { const u = span(t, t0, t0 + hold); return Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.15)), 1.4); };
function overlay(c, t) {
  c.fillStyle = lg(c, 0, 0, 0, 340, [[0, 'rgba(30,2,5,0.8)'], [1, 'rgba(30,2,5,0)']]); c.fillRect(0, 0, W, 340);
  c.fillStyle = lg(c, 0, 930, 0, H, [[0, 'rgba(30,2,5,0)'], [0.5, 'rgba(30,2,5,0.62)'], [1, 'rgba(30,2,5,0.82)']]); c.fillRect(0, 930, W, H - 930);
  // hook
  { const o = 1 - span(t, TL.titleOut - 0.3, TL.titleOut); if (o > 0) { c.save(); c.globalAlpha = o; wordLine(c, [['TRY', TL.title[0]], ['NOT', TL.title[1]]], 50, 150, HEAD(88), C.ink, t); wordLine(c, [['TO', TL.title[2]], ['YAWN.', TL.title[2] + 0.15]], 50, 244, HEAD(88), C.accent, t);
    const p = inn(t, TL.sub, 0.4); if (p > 0) chip(c, 'YAWNED? COMMENT "YES"', 50, 296, { f: MONO(26, 700), bg: 'rgba(120,20,16,0.8)', fg: '#fff', stroke: C.accent, sw: 2, alpha: p, ls: 1 }); c.restore(); } }
  const head = (a, b, t0, tOut) => { const o = 1 - span(t, tOut, tOut + 0.35); if (t < t0 || o <= 0) return; c.save(); c.globalAlpha = o; wordLine(c, a.split(' ').map((w, i) => [w, t0 + i * 0.12]), 50, 132, HEAD(58), C.ink, t); wordLine(c, b.split(' ').map((w, i) => [w, t0 + 0.26 + i * 0.12]), 50, 208, HEAD(72), C.accent, t); c.restore(); };
  head('INSIDE', 'A YAWN', TL.h1, TL.h2 - 0.35); head('WARM OUT,', 'COOL IN', TL.h2, TL.h3 - 0.35); head('NOT FOR', 'OXYGEN', TL.h3, TL.h3Out); head("IT'S", 'CONTAGIOUS', TL.h4, TL.h4Out); head('IT WAS', 'A TRAP', TL.h5, TL.h6 - 0.3); head('DID YOU', 'YAWN?', TL.h6, TL.D + 1);
  // the yawning faces
  FACES.forEach(([t0, x, y, r, hold], i) => { const a = inn(t, t0, 0.3) * (1 - span(t, t0 + hold, t0 + hold + 0.3)); if (a <= 0) return; const pop = ez.back(span(t, t0, t0 + 0.35), 2); face(c, x, y, r * (0.6 + 0.4 * pop), yawnOpen(t, t0 + 0.2, hold - 0.2), a, 0.5); });
  const lab = (text, sub, x, y, ax, ay, t0, tOut, side = 1, o2 = {}) => { const p = inn(t, t0, 0.55), o = tOut ? 1 - span(t, tOut, tOut + 0.3) : 1; if (p <= 0 || o <= 0) return; c.save(); c.globalAlpha = o;
    if (ax != null) leader(c, ax, ay, x + (side > 0 ? 14 : -14), y + 22, 'rgba(255,220,212,0.9)', 2.5, p);
    chip(c, text, x, y, { f: MONO(26, 700), bg: o2.bg || 'rgba(58,7,11,0.66)', fg: '#fff', stroke: o2.stroke || 'rgba(255,255,255,0.7)', sw: 1.5, a: side > 0 ? 'left' : side < 0 ? 'right' : 'center', alpha: p, ls: 1 });
    if (sub) txt(c, sub, side > 0 ? x + 4 : side < 0 ? x - 4 : x, y + 86, { f: MONO(23), c: '#ffd9d0', a: side > 0 ? 'left' : side < 0 ? 'right' : 'center', alpha: p, st: 'rgba(40,4,8,0.75)', sw: 6 }); c.restore(); };
  if (G) { const P = (v) => proj3(G.camera, v);
    { let best = [W / 2, 640]; G.air.forEach((m) => { const [x, y] = P(m.position); if (x > 330 && x < 640 && y > 380 && y < 820) best = [x, y]; }); const [ax, ay] = best; lab('COOL AIR', 'one deep breath in', 60, 560, ax, ay, TL.airLab, TL.h2 - 0.2, 1, { stroke: C.cool }); }
    { const pick = (side) => { let best = null, bd = 1e9; G.cells.forEach((m) => { const d = G.camera.position.z - m.position.z; if (d < 3 || d > 22 || (side < 0 && !(m.userData.cool > 0.6))) return; const [x, y] = P(m.position); if (x < 90 || x > 630 || y < 400 || y > 950 || (x - W / 2) * side < 30) return; if (d < bd) { bd = d; best = [x, y]; } }); return best; };
      if (t > TL.warmLab - 0.6 && t < TL.coolLab) { const w = pick(1); if (w) lab('WARM BLOOD', 'pushed out', 670, 330, w[0], w[1], TL.warmLab, TL.coolLab - 0.3, -1, { stroke: C.warm }); }
      if (t > TL.coolLab - 0.6 && t < TL.h3 + 0.3) { const k = pick(-1); if (k) lab('COOLER BLOOD', 'pulled in', 60, 900, k[0], k[1], TL.coolLab, TL.h3 - 0.1, 1, { stroke: C.cool }); } } }
  // not oxygen / brain cooling
  { const o = 1 - span(t, TL.h3Out, TL.h3Out + 0.35); if (o > 0 && t > TL.notO2) { c.save(); c.globalAlpha = o;
    const p1 = inn(t, TL.notO2, 0.4); chip(c, 'MORE OXYGEN', W / 2, 470, { f: MONO(34, 700), bg: 'rgba(58,7,11,0.75)', fg: '#fff', stroke: 'rgba(255,255,255,0.6)', sw: 2, a: 'center', alpha: p1, ls: 2 });
    const sk = ez.out3(span(t, TL.strike, TL.strike + 0.35)); if (sk > 0) { c.strokeStyle = '#ff5a4a'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(W / 2 - 160, 496); c.lineTo(W / 2 - 160 + 320 * sk, 496); c.stroke(); }
    const p2 = inn(t, TL.theory, 0.45); chip(c, 'BRAIN COOLING', W / 2, 600, { f: MONO(40, 700), bg: 'rgba(15,55,95,0.85)', fg: '#eaf7ff', stroke: C.cool, sw: 2.5, a: 'center', alpha: p2, ls: 2 });
    txt(c, 'leading theory, still debated', W / 2, 700, { f: MONO(24), c: '#cfeeff', a: 'center', alpha: p2 }); c.restore(); } }
  // contagion stat and the row of faces
  { const o = 1 - span(t, TL.h4Out, TL.h4Out + 0.35); if (o > 0 && t > TL.stat) { c.save(); c.globalAlpha = o; const p = inn(t, TL.stat, 0.45);
    txt(c, '~50%', 50, 470, { f: HEAD(120), c: '#fff', alpha: p, glow: 'rgba(255,180,90,0.8)', gb: 28 }); txt(c, 'of adults catch yawns', 54, 516, { f: MONO(26), c: '#ffd9c0', alpha: p });
    ROW.forEach((f, i) => { const a = inn(t, TL.row[0] - 0.3 + i * 0.04, 0.3); face(c, f.x, f.y, 26, f.on ? yawnOpen(t, f.t0, 1.4) : 0, a * (f.on && t > f.t0 ? 1 : 0.55), f.on && t > f.t0 ? 0.6 : 0); });
    txt(c, 'seeing · hearing · reading about one', 54, 700, { f: MONO(23), c: '#ffd9c0', alpha: inn(t, TL.row[0] + 1.2, 0.4) }); c.restore(); } }
  // the trap: every face comes back at once
  { const p = inn(t, TL.trap, 0.35) * (1 - span(t, TL.h6 - 0.3, TL.h6)); if (p > 0) { const n = yawnsShown(t); for (let i = 0; i < n; i++) { const x = 110 + (i % 5) * 125, y = 450 + Math.floor(i / 5) * 140; face(c, x, y, 48 * ez.back(span(t, TL.trap + i * 0.06, TL.trap + i * 0.06 + 0.3), 2), yawnOpen(t, TL.trap + 0.3 + i * 0.08, 1.5), p, 0.5); } } }
  // HUD: yawns shown and brain temperature
  { const p = inn(t, TL.hookFace[0] + 0.5, 0.4); if (p > 0) { c.save(); c.globalAlpha = p; const n = yawnsShown(t), bump = FACES.concat(ROW.filter((r) => r.on).map((r) => [r.t0])).reduce((a, f) => a + pulse(t, f[0] + 0.4, 0.35), 0) + 1.5 * pulse(t, TL.trap, 0.5);
    txt(c, 'YAWNS SHOWN', 54, 1062, { f: MONO(24, 700), c: '#ffd9c0', ls: 3 }); txt(c, String(n), 50, 1180, { f: HEAD(124), c: '#fff', glow: 'rgba(255,180,90,0.85)', gb: 30, s: 1 + 0.1 * Math.min(1, bump) });
    if (t > TL.h1 - 0.3) { const q = inn(t, TL.h1 - 0.3, 0.4), v = brainTemp(t); c.globalAlpha = p * q; txt(c, 'BRAIN TEMP', 400, 1062, { f: MONO(22, 700), c: '#ffd9c0', ls: 2 });
      c.fillStyle = 'rgba(255,255,255,0.15)'; rr(c, 400, 1086, 270, 24, 12); c.fill(); const col = `rgb(${Math.round(lerp(127, 255, v))},${Math.round(lerp(211, 180, v))},${Math.round(lerp(255, 90, v))})`; c.fillStyle = col; rr(c, 400, 1086, 270 * lerp(0.35, 0.85, v), 24, 12); c.fill();
      txt(c, v > 0.8 ? 'warm' : 'cooling', 400, 1162, { f: HEAD(48), c: col }); } c.restore(); } }
  // final ask
  { const p0 = inn(t, TL.yes, 0.4), p1 = inn(t, TL.no, 0.4); if (p0 > 0) { c.save(); c.globalAlpha = p0; c.translate(0, (1 - p0) * 30); chip(c, 'YES', 200, 560, { f: HEAD(80), bg: 'rgba(120,20,16,0.88)', fg: '#fff', stroke: C.accent, sw: 3, a: 'center', ls: 2 }); c.restore();
    c.save(); c.globalAlpha = p1; c.translate(0, (1 - p1) * 30); chip(c, 'NO', 520, 560, { f: HEAD(80), bg: 'rgba(15,55,95,0.88)', fg: '#fff', stroke: C.cool, sw: 3, a: 'center', ls: 2 }); c.restore();
    txt(c, 'comment below · be honest', W / 2, 760, { f: MONO(28, 700), c: '#ffd9c0', a: 'center', alpha: inn(t, TL.no + 0.5, 0.4) }); } }
}
function explainer(ctx, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
  if (!G) G = init3();
  if (G) { pose(t); G.r.render(G.s, G.camera); const z = punch(t, [TL.jaw[0] + 0.3, TL.push[0] + 0.3, TL.trap], 0.04, 0.6); ctx.save(); cam(ctx, W / 2, H / 2, z * 1.02); ctx.drawImage(G.r.domElement, 0, 0); ctx.restore(); } else fillAll(ctx, C.bg);
  ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, W * 0.55, H * 0.45, 20, H * 0.55, [[0, 'rgba(255,110,80,0.16)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, H);
  { const a = Math.sin(Math.PI * span(t, TL.air[0], TL.air[1])) * 0.22 + 0.12 * ez.inout3(span(t, TL.cool[0], TL.cool[1])) * (1 - span(t, TL.h4, TL.h4 + 1)); if (a > 0) { ctx.fillStyle = rg(ctx, W / 2, 0, 20, H * 0.9, [[0, `rgba(127,211,255,${a})`], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, H); } }
  ctx.globalCompositeOperation = 'source-over';
  { const d = 0.35 * Math.max(span(t, TL.h3 - 0.2, TL.h3 + 0.4) * (1 - span(t, TL.h3Out, TL.h3Out + 0.4)), span(t, TL.stat - 0.3, TL.stat + 0.3) * (1 - span(t, TL.h4Out, TL.h4Out + 0.3)), span(t, TL.trap - 0.2, TL.trap + 0.3)); if (d > 0) { ctx.fillStyle = `rgba(20,2,4,${d})`; ctx.fillRect(0, 0, W, H); } }
  vignette(ctx, 0.6, 0.25, 0.75);
  overlay(ctx, t); grain(ctx, t, 0.04);
}

// =================================== SOUND SCORE ===================================
// Sleepy and warm: a slow pad and soft heartbeat, a breathy rising "inhale" swell on each on-screen yawn and on the deep breath,
// a whoosh as warm blood is pushed out, a cool chime as cooler blood arrives, a stamp on the strike-through, pops for the face row,
// and a bright sting for the trap reveal.
function inhale(k, t, d = 1.4, g = 1) { k.hiss(t, { color: 'pink', dur: d, filter: 'bandpass', ff: [[0, 300], [d * 0.7, 1400], [d, 700]], q: 0.8, gain: 0.22 * g, a: d * 0.5 }); k.voice(t + d * 0.4, { f: [[0, 220], [d * 0.6, 150]], dur: d * 0.7, gain: 0.035 * g, a: 0.3, filter: 'lowpass', ff: 500, soft: true }); }
function scoreSound(k) {
  const vo = !!k.vo; k = gainKit(k, 2.0);
  padBed(k, 0, TL.D, { bpm: 64, chords: [['F2', 'C3', 'A3'], ['D2', 'A2', 'F3'], ['Bb1', 'F2', 'D3'], ['C2', 'G2', 'E3']], cut: 800, gain: 0.85 });
  const beat = 60 / 64; for (let t = 0.05; t < TL.D - 0.3; t += beat) { const g = vo ? 0.3 : 0.7; k.voice(t, { f: [[0, 70], [0.08, 42]], dur: 0.2, gain: 0.38 * g }); k.voice(t + 0.27, { f: [[0, 62], [0.08, 40]], dur: 0.18, gain: 0.24 * g }); }
  k.hiss(0, { color: 'pink', dur: TL.D, filter: 'lowpass', ff: [[0, 550], [TL.cool[1], 900], [TL.D, 600]], gain: 0.045, a: 1, hold: TL.D - 2, bus: 'amb' });
  TL.title.forEach((t) => SND.tick1(k, t, 0, 0.8)); SND.tick1(k, TL.sub, 0, 0.6);
  FACES.forEach(([t0, , , r, hold]) => { k.play('pop', t0, { f: 700, gain: 0.3, soft: true }); inhale(k, t0 + 0.25, Math.min(1.6, hold * 0.6), r > 100 ? 1.2 : 0.7); });
  [TL.h1, TL.h2, TL.h3, TL.h4, TL.h5, TL.h6].forEach((t) => SND.tick1(k, t, 0, 0.7));
  inhale(k, TL.air[0], 2.2, 1.3);
  k.play('whoosh', TL.push[0] + 0.2, { dur: 1.4, gain: 0.32, top: 1300, dir: 1, soft: true });
  SND.chime(k, TL.cool[0] + 0.2, 0, 0.7, ['E6', 'B6']);
  SND.tick1(k, TL.airLab, -0.4); SND.tick1(k, TL.warmLab, 0.4); SND.tick1(k, TL.coolLab, -0.4);
  SND.tick1(k, TL.notO2, 0); SND.scratch(k, TL.strike, 0.3, 0, 0.6); SND.thud(k, TL.strike + 0.05, 0.4); SND.chord(k, TL.theory, ['E4', 'G#4', 'B4'], 0.8, 1.6);
  SND.tick1(k, TL.stat, -0.3); ROW.forEach((f, i) => { k.play('tick', TL.row[0] - 0.3 + i * 0.04, { f: 2600, gain: 0.15, soft: true }); if (f.on) k.play('pop', f.t0, { f: 800 + i * 40, gain: 0.3, soft: true }); });
  SND.thud(k, TL.trap, 0.6); k.play('shimmer', TL.trap + 0.05, { gain: 0.8 }); for (let i = 0; i < 10; i++) k.play('pop', TL.trap + i * 0.06, { f: 600 + i * 70, gain: 0.18, soft: true });
  SND.swipe(k, TL.yes, -0.3, 1); SND.swipe(k, TL.no, 0.3, 1);
}
