// =====================================================================================================
// STYLE: Bio Glow
// Inside the body: glossy red cells flow past a travelling camera in a glowing vessel, with labels on leader lines.
// Topic: "What happens when you get a cut" (vessel spasm, platelet plug, fibrin mesh).
// =====================================================================================================
const C = { bg: '#3a070b', cell: '#c91d2c', ink: '#ffffff', accent: '#ff8f7d', o2: '#7fd3ff', plt: '#f4e6d2', fib: '#ffe2b0' };
const HEAD = (px) => `700 ${px}px "Space Grotesk", system-ui, sans-serif`, MONO = (px, w = 500) => `${w} ${px}px "JetBrains Mono", ui-monospace, monospace`;

// ---------- the timeline: picture and sound both read these (set from the narration) ----------
// Narration lines start at 0.25, 3.75, 8.05, 13.6, 17.65, 23.1 and 29.3 s.
const TL = {
  D: 35,
  title: [0.25, 0.42, 0.59, 0.78, 0.94], cut: 1.0, titleSwap: 1.7, title2: [1.85, 2.05, 2.25, 2.45, 2.65], titleOut: 3.4,
  step1: 3.8, squeeze: [5.3, 7.0], wallLab: 5.0, wallOut: 7.7,
  step2: 8.1, hero: [8.05, 9.0], label: 8.8, labelSub: 11.2, labOut: 13.3, heroGo: [13.7, 14.75],
  plug: [15.3, 22.0], fly: 1.3, plugLab: 16.6, plugOut: 18.4,
  countIn: 19.6, count: [19.9, 22.15], countOut: 23.0,
  step3: 23.2, fibrin: [24.0, 27.3], fibLab: 25.3, fibOut: 29.0, trap: [27.1, 28.5], stepOut: 29.1,
  seal: [29.6, 30.85], clotLab: 30.3,
  take: [31.4, 32.1, 32.5],
};
const R0 = 7, NP = 46, NF = 24;
const squeeze = (t) => lerp(1, 0.6, ez.inout3(span(t, TL.squeeze[0], TL.squeeze[1])));
// background flow: red cells and resting platelets, kept clear of the line of sight to the wound
const flowSet = (seed, n) => { const r = rng(seed), out = []; while (out.length < n) { const a = r() * TAU, q = 0.25 + r() * 0.57, xn = Math.cos(a) * q, yn = Math.sin(a) * q; if (Math.abs(yn) < 0.3 && xn > -0.5) continue; out.push({ xn, yn, d0: r() * 30, rx: r() * 3, ry: r() * 3, sp: 0.8 + r() * 0.7, spin: (r() - 0.5) * 1.4 }); } return out; };
const CELLS = flowSet('cells', 34), DRIFT = flowSet('drift', 16);
// red cells that escape through the tear until it is plugged
const LEAK = (() => { const r = rng('leak'); return Array.from({ length: 8 }, (_, i) => ({ ph: i * 0.3, xn: -0.1 + r() * 0.5, y: (r() - 0.5) * 3, zs: -11 - r() * 3, yv: (r() - 0.5) * 1.5, rx: r() * 3, ry: r() * 3 })); })();
const LEAK_P = 2.4;
// platelets: index 0 is the hero. Each has a slot on the wound, an arrival time and a start point upstream
const PLT = (() => { const r = rng('plt'); return Array.from({ length: NP }, (_, i) => { const a = r() * TAU, q = Math.sqrt(r()) * (i < 10 ? 0.6 : 1);
  return { ya: Math.sin(a) * q * 1.55, z: Math.cos(a) * q * 0.72, lift: 0.1 + r() * 0.2 + 0.25 * i / NP, t1: i === 0 ? TL.heroGo[1] : lerp(TL.plug[0], TL.plug[1], Math.pow(i / (NP - 1), 1.25)),
    sx: -0.5 + r() * 3, sy: (r() - 0.5) * 4, sz: -10 - r() * 4, rx: r() * 6, ry: r() * 6, rz: r() * 6, spin: 1.5 + r() * 2 }; }); })();
if (PLT[0]) { PLT[0].ya = 0.15; PLT[0].z = 0.05; PLT[0].lift = 0.12; }
// fibrin threads: chords across the plug between anchors on the wall around it
const FIB = (() => { const r = rng('fib'); return Array.from({ length: NF }, (_, j) => { const a = j / NF * TAU * 3.3 + r() * 0.6, b = a + Math.PI * (0.5 + r() * 0.75), q = 0.8 + r() * 0.3;
  return { a: [Math.sin(a) * 1.95 * q, Math.cos(a) * 1.35 * q], b: [Math.sin(b) * 1.95, Math.cos(b) * 1.35], t0: lerp(TL.fibrin[0], TL.fibrin[1], j / (NF - 1)) }; }); })();
const TRAP = [{ ya: -1.5, z: 0.75, t1: TL.trap[0] + 0.5 }, { ya: 1.45, z: -0.8, t1: TL.trap[0] + 1.0 }, { ya: 0.5, z: 1.15, t1: TL.trap[1] }];
const plateletCount = (t) => Math.round(450000 * ez.out3(span(t, TL.count[0], TL.count[1])) / 1000) * 1000;
// how open the tear is (0 closed, 1 wide open) and how much light still gets through it
const tearOpen = (t) => ez.back(span(t, TL.cut, TL.cut + 0.45), 1.4);
const leakGlow = (t) => span(t, TL.cut, TL.cut + 0.2) * (1 - 0.5 * ez.inout3(span(t, TL.plug[0] - 0.3, TL.plug[1])) - 0.2 * span(t, TL.fibrin[0], TL.fibrin[1]) - 0.3 * ez.inout3(span(t, TL.seal[0], TL.seal[1])));

// smooth camera path: [t, px, py, pz, lookX, lookY, lookZ], Catmull-Rom between keys
const CAMK = [
  [0, -0.5, 0.0, 19.0, 4.6, 0, 0],
  [3.5, -0.6, 0.1, 14.5, 5.0, 0, 0],
  [7.6, -1.2, 0.2, 9.6, 3.8, 0, 0],
  [13.4, -1.6, 0.3, 7.2, 3.9, 0, 0],
  [16.6, -1.2, 0.2, 4.6, 4.2, 0, 0],
  [23, -1.9, 0.25, 4.0, 4.2, 0, 0],
  [29, -2.0, 0.3, 3.6, 4.2, 0, 0],
  [35, -2.8, 0.3, 4.9, 4.2, 0, 0],
];
function trackS(K, t) {
  const n = K.length; if (t <= K[0][0]) return K[0].slice(1); if (t >= K[n - 1][0]) return K[n - 1].slice(1);
  let i = 0; while (i < n - 2 && t > K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], p = K[Math.max(0, i - 1)], q = K[Math.min(n - 1, i + 2)], h = b[0] - a[0], u = (t - a[0]) / h, u2 = u * u, u3 = u2 * u;
  return a.slice(1).map((v, j) => { const k = j + 1, m0 = (b[k] - p[k]) / Math.max(1e-6, b[0] - p[0]) * h, m1 = (q[k] - a[k]) / Math.max(1e-6, q[0] - a[0]) * h;
    return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * b[k] + (u3 - u2) * m1; });
}
// a point on the vessel wall near the wound: yArc along the tear, z along the vessel, lift toward the middle
const wallPt = (t, yArc, z, lift = 0, out) => { const R = R0 * squeeze(t), th = yArc / R, rho = R - lift; return (out || new THREE.Vector3()).set(rho * Math.cos(th), rho * Math.sin(th), z); };
// a lens-shaped patch bent onto the wall (the tear)
function slitGeo(hh, hw, inset, seed, jag) {
  const n = 30, r = rng(seed), pos = [], idx = [];
  for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, w = hw * Math.pow(Math.max(0, 1 - u * u), 0.7), th = u * hh / R0, rho = R0 - inset, zc = Math.sin(u * 4.2) * 0.07;
    pos.push(rho * Math.cos(th), rho * Math.sin(th), zc - w * (1 + (r() - 0.5) * jag), rho * Math.cos(th), rho * Math.sin(th), zc + w * (1 + (r() - 0.5) * jag)); }
  for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g;
}

let G = null;
function init3() {
  const r = makeGL(); if (!r) return null; r.shadowMap.enabled = false;
  const s = new THREE.Scene(); s.background = new THREE.Color(C.bg); s.fog = new THREE.Fog(C.bg, 5, 26);
  const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 100);
  lights3(s, { hemi: ['#ff9d8c', '#2a0000', 0.65], dir: ['#ffd9c4', 0.9, -3, 5, 6] });
  const lamp = new THREE.PointLight('#ff6a50', 0.9, 22); s.add(lamp);
  const wlight = new THREE.PointLight('#ffe2cf', 0, 13); s.add(wlight);
  // the vessel: inside-out tube with soft ribs so its squeeze and the travel read
  const vessel = new THREE.Group(); s.add(vessel);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(R0, R0, 120, 48, 1, true), new THREE.MeshStandardMaterial({ color: '#6b1218', side: THREE.BackSide, roughness: 0.6 })); tube.rotation.x = Math.PI / 2; vessel.add(tube);
  const ribG = new THREE.TorusGeometry(R0 - 0.02, 0.2, 10, 64), ribM = new THREE.MeshStandardMaterial({ color: '#7d1820', roughness: 0.55 });
  for (let i = 0; i < 22; i++) { if (i === 12) continue; const m = new THREE.Mesh(ribG, ribM); m.position.z = -48 + i * 4; vessel.add(m); }
  // the tear: dark torn rim, a salmon edge and the bright gap
  const rimM = new THREE.MeshBasicMaterial({ color: '#1c0205', side: THREE.DoubleSide }), edgeM = new THREE.MeshBasicMaterial({ color: '#ff9a80', side: THREE.DoubleSide, fog: false }), gapM = new THREE.MeshBasicMaterial({ color: '#fff3e6', side: THREE.DoubleSide, fog: false });
  const tear = new THREE.Group(); tear.add(new THREE.Mesh(slitGeo(2.75, 0.85, 0.04, 'rim', 0.35), rimM), new THREE.Mesh(slitGeo(2.55, 0.66, 0.07, 'edge', 0.3), edgeM), new THREE.Mesh(slitGeo(2.4, 0.5, 0.1, 'gap', 0.25), gapM)); vessel.add(tear);
  // red cells
  const geo = new THREE.TorusGeometry(0.55, 0.38, 24, 48), mat = new THREE.MeshStandardMaterial({ color: C.cell, roughness: 0.32, emissive: '#3d0006' });
  const cell = () => { const m = new THREE.Mesh(geo, mat); m.scale.set(1, 1, 0.62); s.add(m); return m; };
  const cells = CELLS.map(cell), leak = LEAK.map(cell), trap = TRAP.map(cell);
  // platelets: a smooth disc while resting, a spiky ball once activated
  const discG = new THREE.SphereGeometry(0.3, 28, 18), discM = new THREE.MeshStandardMaterial({ color: '#ecd8b8', roughness: 0.4, emissive: '#6b3a28', emissiveIntensity: 0.3 });
  const spG = new THREE.IcosahedronGeometry(0.24, 1), sp = spG.attributes.position, v = new THREE.Vector3(), ico = new THREE.IcosahedronGeometry(1, 0).attributes.position, tips = [];
  for (let i = 0; i < ico.count; i++) tips.push(new THREE.Vector3().fromBufferAttribute(ico, i).normalize());
  for (let i = 0; i < sp.count; i++) { v.fromBufferAttribute(sp, i); const d = v.clone().normalize(); if (tips.some((q) => q.distanceTo(d) < 0.05)) v.multiplyScalar(1.55); sp.setXYZ(i, v.x, v.y, v.z); } spG.computeVertexNormals();
  const spM = new THREE.MeshStandardMaterial({ color: '#e6cfae', roughness: 0.6, emissive: '#5a2a1c', emissiveIntensity: 0.35, flatShading: true });
  const drift = DRIFT.map(() => { const m = new THREE.Mesh(discG, discM); m.scale.set(1, 1, 0.4); s.add(m); return m; });
  const plts = PLT.map(() => { const g = new THREE.Group(), d = new THREE.Mesh(discG, discM), k = new THREE.Mesh(spG, spM); d.scale.set(1, 1, 0.4); g.add(d, k); s.add(g); return { g, d, k }; });
  // fibrin threads
  const fibG = new THREE.CylinderGeometry(0.024, 0.024, 1, 6); fibG.translate(0, 0.5, 0);
  const fibM = new THREE.MeshStandardMaterial({ color: C.fib, roughness: 0.4, emissive: '#c9803a', emissiveIntensity: 0.7 });
  const fib = FIB.map(() => { const m = new THREE.Mesh(fibG, fibM); s.add(m); return m; });
  return { r, s, camera, lamp, wlight, vessel, tear, edgeM, gapM, cells, leak, trap, drift, plts, fib };
}
const V = { a: null, b: null, c: null, up: null };
// hero platelet in camera space: swims in from ahead and holds low on the left
function heroCam(t) { const a = ez.out3(span(t, TL.hero[0], TL.hero[1])); return [lerp(0.9, -0.2, a) + Math.sin(t * 0.9) * 0.02, lerp(0.5, -0.4, a) + Math.sin(t * 1.3) * 0.03, -lerp(15, 2.6, a)]; }
function plateletPos(i, t, out) {
  const p = PLT[i], slot = wallPt(t, p.ya, p.z, p.lift, V.b);
  if (i === 0) { const [x, y, z] = heroCam(t); out.set(x, y, z); G.camera.localToWorld(out); const u = ez.inout3(span(t, TL.heroGo[0], TL.heroGo[1])); return out.lerp(slot, u); }
  const u = span(t, p.t1 - TL.fly, p.t1), e = ez.inout3(u); out.set(p.sx, p.sy, p.sz).lerp(slot, e); out.x -= Math.sin(Math.PI * u) * 0.9; return out;
}
function pose(t) {
  if (!V.a) { V.a = new THREE.Vector3(); V.b = new THREE.Vector3(); V.c = new THREE.Vector3(); V.up = new THREE.Vector3(0, 1, 0); }
  const sq = squeeze(t), R = R0 * sq, k = trackS(CAMK, t), cam = G.camera;
  cam.position.set(k[0] + Math.sin(t * 0.4) * 0.22, k[1] + Math.cos(t * 0.33) * 0.22, k[2]); cam.lookAt(k[3], k[4] + Math.sin(t * 0.27) * 0.12, k[5]); cam.updateMatrixWorld();
  const cz = cam.position.z; G.lamp.position.set(cam.position.x - 1.5, cam.position.y - 1.5, cz - 1);
  G.vessel.scale.set(sq, sq, 1);
  const open = tearOpen(t), glow = leakGlow(t);
  G.tear.visible = t >= TL.cut; G.tear.children.forEach((m) => m.scale.set(1, 1, Math.max(0.001, open)));
  G.gapM.color.set('#3d080c').lerp(V.col || (V.col = new THREE.Color('#fff3e6')), glow); G.edgeM.color.set('#5a1016').lerp(V.col2 || (V.col2 = new THREE.Color('#ff9a80')), glow);
  G.wlight.position.set(R - 1.3, 0.2, 0.9); G.wlight.intensity = t < TL.cut ? 0 : 0.4 + 1.0 * glow;
  const flow = (m, c, zs) => { const dist = 2.5 + (30 - ((c.d0 + t * c.sp * 1.8) % 30)); m.position.set(c.xn * R, c.yn * R, cz - dist); m.rotation.set(c.rx + t * c.spin, c.ry + t * c.spin * 0.7, 0); };
  G.cells.forEach((m, i) => flow(m, CELLS[i])); G.drift.forEach((m, i) => flow(m, DRIFT[i]));
  // cells pulled out through the tear; the leak thins after the squeeze and stops once the plug holds
  G.leak.forEach((m, i) => { const c = LEAK[i], n = Math.floor((t - c.ph) / LEAK_P), tn = c.ph + n * LEAK_P, u = (t - tn) / LEAK_P, stop = i % 2 ? TL.squeeze[1] : TL.plug[0] + 1.2;
    m.visible = tn >= TL.cut - 0.2 && tn + LEAK_P * 0.75 < stop; if (!m.visible) return;
    const e = Math.pow(u, 1.7); V.a.set(c.xn * R, c.y, c.zs); wallPt(t, c.yv, 0, -0.3, V.c); m.position.copy(V.a.lerp(V.c, e)); const sc = lerp(1, 0.2, span(u, 0.72, 1)) * span(u, 0, 0.08);
    m.scale.set(sc, sc, sc * 0.62); m.rotation.set(c.rx + t * 1.1, c.ry + t * 0.8, 0); });
  // platelets fly in, land on their slot, then turn spiky
  G.plts.forEach((o, i) => { const p = PLT[i], t0 = i === 0 ? TL.hero[0] : p.t1 - TL.fly; o.g.visible = t >= t0; if (!o.g.visible) return;
    plateletPos(i, t, o.g.position); const act = ez.back(span(t, p.t1, p.t1 + 0.4), 2.2), rest = 1 - span(t, p.t1, p.t1 + 0.25), sp = Math.min(t, p.t1), appear = span(t, t0, t0 + 0.3);
    if (i === 0) o.g.rotation.set(1.05 + Math.sin(sp * 0.7) * 0.25, 0.5 + sp * 0.35, 0.2); else o.g.rotation.set(p.rx + sp * p.spin, p.ry + sp * p.spin * 0.6, p.rz);
    o.d.scale.set(rest * appear, rest * appear, 0.4 * rest * appear); o.d.visible = rest > 0; o.k.scale.setScalar(Math.max(0.001, act)); o.k.visible = act > 0; });
  // fibrin threads grow from one anchor to the other
  G.fib.forEach((m, j) => { const f = FIB[j], p = ez.out3(span(t, f.t0, f.t0 + 0.7)); m.visible = p > 0; if (!m.visible) return;
    wallPt(t, f.a[0], f.a[1], 0.42 + (j % 3) * 0.1, V.a); wallPt(t, f.b[0], f.b[1], 0.42 + (j % 4) * 0.08, V.c); const len = V.a.distanceTo(V.c); m.position.copy(V.a); V.c.sub(V.a).normalize(); m.quaternion.setFromUnitVectors(V.up, V.c); m.scale.set(1, len * p, 1); });
  // red cells caught on the mesh
  G.trap.forEach((m, i) => { const c = TRAP[i], u = span(t, c.t1 - 1.4, c.t1), e = ez.out3(u); m.visible = u > 0; if (!m.visible) return;
    wallPt(t, c.ya, c.z, 0.24, V.c); V.a.set(1.2 - i, (i - 1) * 2.5, -11).lerp(V.c, e); m.position.copy(V.a); m.lookAt(0, 0, V.a.z); m.rotateX((1 - e) * 3 + 0.12 * (i - 1)); m.scale.set(0.66, 0.66, 0.41); });
}
function overlay(c, t) {
  // soft shade behind the headline and the counter so type stays readable over the bright tear
  c.fillStyle = lg(c, 0, 0, 0, 330, [[0, 'rgba(30,2,5,0.78)'], [1, 'rgba(30,2,5,0)']]); c.fillRect(0, 0, W, 330);
  c.fillStyle = lg(c, 0, 960, 0, H, [[0, 'rgba(30,2,5,0)'], [1, 'rgba(30,2,5,0.6)']]); c.fillRect(0, 960, W, H - 960);
  // hook
  { const o = 1 - span(t, TL.titleSwap - 0.25, TL.titleSwap); if (o > 0) { c.save(); c.globalAlpha = o; wordLine(c, [['YOU', TL.title[0]], ['JUST', TL.title[1]], ['GOT', TL.title[2]]], 50, 150, HEAD(82), C.ink, t); wordLine(c, [['A', TL.title[3]], ['CUT.', TL.title[4]]], 50, 240, HEAD(82), C.accent, t); c.restore(); } }
  { const o = 1 - span(t, TL.titleOut, TL.titleOut + 0.35); if (o > 0 && t > TL.titleSwap) { c.save(); c.globalAlpha = o; wordLine(c, [["HERE'S", TL.title2[0]], ['WHAT', TL.title2[1]], ['YOUR', TL.title2[2]]], 50, 140, HEAD(64), C.ink, t); wordLine(c, [['BLOOD', TL.title2[3]], ['DOES', TL.title2[4]], ['NEXT', TL.title2[4] + 0.18]], 50, 214, HEAD(64), C.accent, t); c.restore(); } }
  // step headers
  const step = (n, word, t0, tOut) => { const o = 1 - span(t, tOut, tOut + 0.35); if (t < t0 || o <= 0) return; c.save(); c.globalAlpha = o; wordLine(c, [['STEP', t0], [String(n), t0 + 0.12]], 50, 132, HEAD(58), C.ink, t); wordLine(c, word.split(' ').map((w, i) => [w, t0 + 0.26 + i * 0.12]), 50, 208, HEAD(72), C.accent, t); c.restore(); };
  step(1, 'THE SQUEEZE', TL.step1, TL.wallOut); step(2, 'THE PLUG', TL.step2, TL.countOut - 0.1); step(3, 'THE MESH', TL.step3, TL.stepOut);
  const lab = (text, sub, x, y, ax, ay, t0, tOut, side = 1, tSub) => { const p = inn(t, t0, 0.55), o = tOut ? 1 - span(t, tOut, tOut + 0.3) : 1; if (p <= 0 || o <= 0) return; c.save(); c.globalAlpha = o;
    leader(c, ax, ay, x + (side > 0 ? 14 : -14), y + 22, 'rgba(255,220,212,0.9)', 2.5, p);
    chip(c, text, x, y, { f: MONO(26, 700), bg: 'rgba(58,7,11,0.66)', fg: '#fff', stroke: 'rgba(255,255,255,0.7)', sw: 1.5, a: side > 0 ? 'left' : 'right', alpha: p, ls: 1 });
    if (sub) { const ps = tSub ? inn(t, tSub, 0.5) : p; txt(c, sub, side > 0 ? x + 4 : x - 4, y + 86, { f: MONO(23), c: '#ffd9d0', a: side > 0 ? 'left' : 'right', alpha: ps, st: 'rgba(40,4,8,0.75)', sw: 6 }); } c.restore(); };
  if (G) { const P = (v) => proj3(G.camera, v);
    { const [ax, ay] = P(wallPt(t, -1.15, 0.1, 0.05)); lab('TORN VESSEL WALL', 'tightens within seconds', 660, 930, ax, ay, TL.wallLab, TL.wallOut, -1); }
    { const hp = G.plts[0].g.position.clone(); hp.y += 0.24; const [ax, ay] = P(hp); lab('PLATELET', '2–3 µm · a cell fragment', 60, 330, ax, ay, TL.label, TL.labOut, 1, TL.labelSub); }
    { const [ax, ay] = P(wallPt(t, -1.0, 0.35, 0.5)); lab('PLATELET PLUG', 'activated = sticky', 660, 930, ax, ay, TL.plugLab, TL.plugOut, -1); }
    { const [ax, ay] = P(wallPt(t, 1.3, -0.5, 0.7)); lab('FIBRIN THREADS', 'a protein mesh', 60, 300, ax, ay, TL.fibLab, TL.fibOut); }
    { const [ax, ay] = P(wallPt(t, 1.1, -0.2, 0.8)); lab('STABLE CLOT', 'sealed within minutes', 60, 240, ax, ay, TL.clotLab); } }
  { const o = 1 - span(t, TL.countOut, TL.countOut + 0.4), p = inn(t, TL.countIn, 0.4); if (p > 0 && o > 0) { c.save(); c.globalAlpha = o * p;
    txt(c, plateletCount(t).toLocaleString('en-US'), 50, 1110, { f: HEAD(104), c: '#fff', glow: 'rgba(255,90,70,0.85)', gb: 30, s: 1 + 0.06 * pulse(t, TL.count[1], 0.35) });
    txt(c, 'PLATELETS PER MICROLITRE', 54, 1158, { f: MONO(26), c: '#ffc2b8', ls: 2 }); txt(c, 'healthy upper limit · a pinhead-sized drop', 54, 1194, { f: MONO(22), c: '#ffc2b8', alpha: 0.85 }); c.restore(); } }
  wordLine(c, [['Your', TL.take[0]], ['blood', TL.take[0] + 0.1], ['just', TL.take[0] + 0.2]], 50, 1080, HEAD(68), '#fff', t);
  wordLine(c, [['patched', TL.take[1] + 0.1, C.accent], ['itself.', TL.take[2] + 0.1, C.accent]], 50, 1160, HEAD(68), '#fff', t);
}
function explainer(ctx, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
  if (!G) G = init3();
  if (G) { pose(t); G.r.render(G.s, G.camera); const z = punch(t, [TL.cut], 0.05, 0.5); ctx.save(); cam(ctx, W / 2, H / 2, z); ctx.drawImage(G.r.domElement, 0, 0); ctx.restore(); } else fillAll(ctx, C.bg);
  ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, W * 0.6, H * 0.45, 20, H * 0.55, [[0, 'rgba(255,110,80,0.18)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, H);
  // warm bloom where light leaks in through the tear, and a flash on the cut
  if (G && t >= TL.cut) { const [bx, by] = proj3(G.camera, wallPt(t, 0, 0, 0.2)), g = leakGlow(t), d = G.camera.position.distanceTo(wallPt(t, 0, 0, 0)), r = 2600 / d;
    if (g > 0.01) { ctx.fillStyle = rg(ctx, bx, by, 4, r, [[0, `rgba(255,214,190,${0.5 * g})`], [0.35, `rgba(255,120,90,${0.2 * g})`], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, H); }
    const f = 1 - span(t, TL.cut, TL.cut + 0.4); if (f > 0) { ctx.fillStyle = `rgba(255,225,205,${0.5 * f * f})`; ctx.fillRect(0, 0, W, H); } }
  ctx.globalCompositeOperation = 'source-over';
  vignette(ctx, 0.6, 0.25, 0.75);
  overlay(ctx, t); grain(ctx, t, 0.04);
}

// =================================== SOUND SCORE ===================================
// Organic and close: a slow heartbeat under a dark pad and a flowing hiss, a tear on the cut, a low swell for the squeeze,
// glassy pings that climb as platelets stick, soft ticks for labels and the counter, plucks for fibrin, shimmer for the takeaway.
function scoreSound(k) {
  const vo = !!k.vo; k = gainKit(k, 2.0);
  padBed(k, 0, TL.D, { bpm: 72, chords: [['A2', 'E3', 'C4'], ['F2', 'C3', 'A3'], ['D3', 'A3', 'F4'], ['E3', 'B3', 'G#4']], cut: 900, gain: 0.9 });
  const beat = 60 / 72, hb = vo ? 0.4 : 1; for (let t = 0.05; t < TL.D - 0.3; t += beat) { if (Math.abs(t - (TL.count[1] - 0.4)) < beat * 0.5) continue; k.voice(t, { f: [[0, 72], [0.08, 42]], dur: 0.2, gain: 0.45 * hb }); k.voice(t + 0.26, { f: [[0, 64], [0.08, 40]], dur: 0.18, gain: 0.28 * hb }); }
  k.hiss(0, { color: 'pink', dur: TL.D, filter: 'lowpass', ff: [[0, 500], [TL.D / 2, 900], [TL.D, 500]], gain: 0.05, a: 1, hold: TL.D - 2, bus: 'amb' });
  TL.title.forEach((t) => SND.tick1(k, t, 0, 0.8)); TL.title2.forEach((t) => SND.tick1(k, t, 0, 0.6));
  // the cut: a short tear and a low thud
  k.hiss(TL.cut, { dur: 0.22, filter: 'bandpass', ff: [[0, 3800], [0.2, 900]], q: 1.1, gain: 0.3, pan: 0.3 }); SND.thud(k, TL.cut, 0.7);
  // the squeeze: a low swell that tightens
  k.voice(TL.squeeze[0], { f: [[0, 80], [1.9, 122]], dur: 2.2, gain: 0.13, a: 0.9, filter: 'lowpass', ff: 600, soft: true });
  k.play('whoosh', TL.hero[0], { dur: 1.3, gain: 0.3, top: 1400, dir: -1, soft: true });
  [TL.step1, TL.step2, TL.step3].forEach((t) => SND.tick1(k, t, 0, 0.7));
  SND.tick1(k, TL.wallLab, 0.4); SND.tick1(k, TL.label, -0.4); SND.tick1(k, TL.plugLab, 0.4); SND.tick1(k, TL.fibLab, -0.4); SND.tick1(k, TL.clotLab, -0.4);
  // platelets sticking: glassy pings that climb, thinned out once the plug is forming
  { const notes = ['E6', 'G6', 'A6', 'C7', 'D7', 'E7', 'G7']; let n = 0; PLT.forEach((p, i) => { if (i > 9 && i % 3) return; k.voice(p.t1, { f: notes[Math.min(n, notes.length - 1 - (n % 2))], dur: 0.35, gain: 0.07, a: 0.002, verb: 0.35, pan: p.ya * 0.3, soft: true }); n++; }); }
  { let last = -1; for (let t = TL.count[0]; t <= TL.count[1]; t += 1 / 60) { const v = Math.floor(plateletCount(t) / 25000); if (v !== last && v > 0) { k.play('tick', t, { f: 2400 + v * 80, gain: 0.3, soft: true }); last = v; } } }
  k.play('pop', TL.count[1], { f: 880, gain: 0.5, soft: true });
  // fibrin: a low swell as the new player arrives, then soft plucks as threads cross
  k.voice(TL.fibrin[0] - 0.3, { f: [[0, 90], [2, 130]], dur: 2.2, gain: 0.12, a: 0.8, filter: 'lowpass', ff: 600, soft: true });
  { const notes = ['A4', 'C5', 'E5', 'G5', 'A5', 'C6', 'E6']; FIB.forEach((f, j) => { if (j % 2) return; SND.pluck(k, f.t0 + 0.1, notes[(j / 2) % notes.length], (j % 4 ? 0.3 : -0.3), vo ? 0.45 : 0.8); }); }
  TRAP.forEach((c) => SND.tap(k, c.t1, 0.2, 0.6, 300));
  SND.thud(k, TL.seal[1], 0.45);
  k.play('shimmer', TL.take[2] + 0.1, { gain: 0.9 });
}
