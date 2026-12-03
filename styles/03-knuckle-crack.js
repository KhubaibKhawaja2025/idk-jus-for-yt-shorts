// =====================================================================================================
// STYLE: Bio Glow
// Inside the body: glossy forms in a warm glowing interior, a travelling camera, labels on leader lines.
// Topic: "Why your knuckles pop" (capsule, tribonucleation, gas cavity, 20-minute refractory, the arthritis myth).
// =====================================================================================================
const C = { bg: '#3a070b', cell: '#c91d2c', ink: '#ffffff', accent: '#ff8f7d', gas: '#bfe8ff', bone: '#d9c3a3', cart: '#c9d6e2' };
const HEAD = (px) => `700 ${px}px "Space Grotesk", system-ui, sans-serif`, MONO = (px, w = 500) => `${w} ${px}px "JetBrains Mono", ui-monospace, monospace`;

// ---------- the timeline, set from the narration ----------
// Narration lines start at 0.25, 4.6, 8.95, 14.0, 18.6, 24.25 and 30.8 s.
const TL = {
  D: 36,
  title: [0.25, 0.5], hookCrack: 1.27, title2: [1.49, 1.75], titleOut: 4.2,
  h1: 4.6, boneLab: 5.0, capLab: 6.9, h1Out: 8.6,
  h2: 8.95, pull: [9.0, 11.4], snap: 11.45, press: [11.5, 13.4], h2Out: 13.7,
  h3: 14.0, rip: [14.1, 14.6], gasLab: 14.4, popLab: 16.7, h3Out: 18.3,
  h4: 18.6, pull2: [18.7, 19.5], noPop: 19.6, clock: [20.95, 23.6], h4Out: 24.0,
  h5: 24.25, cards: 25.0, years: [25.6, 28.4], verdict: 29.1, h5Out: 30.5,
  team: [30.85, 31.7], comment: 33.1,
};
const NF = 70, NB = 16;
// gap between the two bone ends
function gapAt(t) {
  if (t < TL.pull[0]) return 0.14;
  if (t < TL.snap) { const u = span(t, TL.pull[0], TL.pull[1]); return 0.14 + 0.08 * ez.inout3(u) + Math.sin(t * 70) * 0.012 * u; }
  let g = lerp(0.22, 0.9, ez.back(span(t, TL.snap, TL.snap + 0.16), 2.2));
  g += 0.12 * Math.sin(Math.PI * span(t, TL.pull2[0], TL.pull2[1]));
  return lerp(g, 0.16, ez.inout3(span(t, TL.clock[0], TL.clock[1])));
}
// radius of the gas cavity
function bubbleAt(t) { if (t < TL.snap) return 0; const a = ez.back(span(t, TL.snap, TL.snap + 0.14), 2.4) * 0.42, b = 0.2 * ez.out3(span(t, TL.rip[0], TL.rip[1])); return (a + b) * (1 - ez.in3(span(t, TL.clock[0], TL.clock[1]))) + 0.015 * Math.sin(t * 5); }
const pressure = (t) => 1 - 0.85 * ez.out3(span(t, TL.snap, TL.press[1])) * (1 - span(t, TL.clock[0], TL.clock[1]));
const clockLeft = (t) => 1200 * (1 - span(t, TL.clock[0], TL.clock[1]));
const FLUID = (() => { const r = rng('fluid'); return Array.from({ length: NF }, () => { const a = r() * TAU, q = Math.sqrt(r()); return { y: Math.cos(a) * q * 1.05, z: Math.sin(a) * q * 1.05, x: (r() - 0.5) * 1.6, ph: r() * TAU, sp: 0.4 + r() }; }); })();
const BGC = (() => { const r = rng('bg'); return Array.from({ length: NB }, (_, i) => ({ x: (r() - 0.5) * 22, y: (r() - 0.5) * 30, z: -7 - r() * 12, rx: r() * 3, ry: r() * 3, sp: 0.15 + r() * 0.3, s: 0.8 + r() * 0.8 })); })();

let G = null;
function init3() {
  const r = makeGL(); if (!r) return null; r.shadowMap.enabled = false;
  const s = new THREE.Scene(); s.background = new THREE.Color(C.bg); s.fog = new THREE.Fog(C.bg, 6, 24);
  const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 100);
  lights3(s, { hemi: ['#ff9d8c', '#2a0000', 0.7], dir: ['#ffe4d2', 0.75, -3, 5, 6] });
  const lamp = new THREE.PointLight('#ff6a50', 0.9, 20); s.add(lamp);
  const core = new THREE.PointLight('#cfeeff', 0, 6); s.add(core);
  // background red cells, far and slow, to keep the world of the channel
  const cg = new THREE.TorusGeometry(0.55, 0.38, 20, 40), cm = new THREE.MeshStandardMaterial({ color: C.cell, roughness: 0.35, emissive: '#3d0006' });
  const bg = BGC.map((b) => { const m = new THREE.Mesh(cg, cm); m.scale.set(b.s, b.s, b.s * 0.62); s.add(m); return m; });
  // two bones: a shaft and a rounded cartilage-capped head, facing each other along x
  const boneM = new THREE.MeshStandardMaterial({ color: C.bone, roughness: 0.55, emissive: '#2a160a', emissiveIntensity: 0.25 });
  const cartM = new THREE.MeshStandardMaterial({ color: C.cart, roughness: 0.22, emissive: '#34485c', emissiveIntensity: 0.2 });
  const bone = (dir) => { const g = new THREE.Group(); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.78, 6, 40), boneM); sh.rotation.z = Math.PI / 2; sh.position.x = dir * 3.6; g.add(sh);
    const hd = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), cartM); hd.scale.set(0.62, 1.0, 1.0); hd.position.x = dir * 0.62; g.add(hd);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.98, 40, 28), boneM); fl.scale.set(0.5, 0.98, 0.98); fl.position.x = dir * 0.85; g.add(fl); s.add(g); return g; };
  const L = bone(-1), R = bone(1);
  // the capsule: a translucent sleeve around the joint
  const capM = new THREE.MeshStandardMaterial({ color: '#ff9a8a', transparent: true, opacity: 0.24, roughness: 0.3, side: THREE.DoubleSide, depthWrite: false, emissive: '#6a1a14', emissiveIntensity: 0.5 });
  const cap = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), capM); s.add(cap);
  const rimM = new THREE.MeshBasicMaterial({ color: '#ffc2b0', transparent: true, opacity: 0.12, wireframe: true, depthWrite: false });
  const rim = new THREE.Mesh(new THREE.SphereGeometry(1.01, 24, 12), rimM); s.add(rim);
  // synovial fluid: tiny glowing droplets
  const fG = new THREE.SphereGeometry(0.045, 8, 6), fM = new THREE.MeshBasicMaterial({ color: '#ffe8c8', transparent: true, opacity: 0.85 });
  const fluid = FLUID.map(() => { const m = new THREE.Mesh(fG, fM); s.add(m); return m; });
  // the gas cavity
  const gasM = new THREE.MeshStandardMaterial({ color: C.gas, transparent: true, opacity: 0.55, roughness: 0.05, emissive: '#5fb0e0', emissiveIntensity: 0.9, depthWrite: false });
  const gas = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), gasM); s.add(gas);
  const minis = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), gasM); s.add(m); return m; });
  return { r, s, camera, lamp, core, bg, L, R, cap, rim, fluid, gas, gasM, minis };
}
function camAt(t) {
  const push = ez.inout3(span(t, TL.h3 - 0.6, TL.rip[1])) - ez.inout3(span(t, TL.h4Out - 0.4, TL.h5 + 0.8)), wide = ez.inout3(span(t, TL.h5, TL.h5 + 1.2));
  const rad = lerp(15, 9.5, push) + 2.5 * wide, a = -0.55 + t * 0.03, el = 0.35 + 0.1 * Math.sin(t * 0.2);
  return [Math.sin(a) * rad * Math.cos(el), rad * Math.sin(el) + 0.6 * wide, Math.cos(a) * rad * Math.cos(el)];
}
function pose(t) {
  const cam = G.camera, [x, y, z] = camAt(t); cam.position.set(x + Math.sin(t * 0.4) * 0.1, y, z); cam.lookAt(0, -0.2 - 0.9 * ez.inout3(span(t, TL.h5, TL.h5 + 1.2)) * (1 - span(t, TL.team[0] + 2, TL.D)), 0); cam.updateMatrixWorld();
  G.lamp.position.set(cam.position.x * 0.6, cam.position.y + 2, cam.position.z * 0.6);
  const g = gapAt(t), b = bubbleAt(t);
  G.L.position.x = -g / 2; G.R.position.x = g / 2;
  const cx = 1.75 + g * 0.5; G.cap.scale.set(cx, 1.32, 1.32); G.rim.scale.set(cx, 1.32, 1.32);
  G.bg.forEach((m, i) => { const c = BGC[i]; m.position.set(c.x, ((c.y + t * c.sp * 2 + 15) % 30) - 15, c.z); m.rotation.set(c.rx + t * 0.2, c.ry + t * 0.15, 0); });
  const burst = ez.out3(span(t, TL.snap, TL.snap + 0.6)) * (1 - span(t, TL.snap + 0.6, TL.snap + 2.5));
  G.fluid.forEach((m, i) => { const f = FLUID[i], k = 1 + 0.55 * burst; m.position.set(f.x * (0.4 + g * 0.6) + Math.sin(t * f.sp + f.ph) * 0.08, f.y * k + Math.cos(t * f.sp + f.ph) * 0.05, f.z * k); });
  G.gas.visible = b > 0.005; G.gas.scale.setScalar(Math.max(0.001, b)); G.gasM.emissiveIntensity = 0.9 + 2.5 * pulse(t, TL.snap, 0.5) + 1.2 * pulse(t, TL.rip[0], 0.8) + 1.2 * pulse(t, TL.popLab, 0.6);
  G.core.intensity = 1.2 * b + 2.5 * pulse(t, TL.snap, 0.6); G.core.position.set(0, 0, 0);
  // as the gas dissolves, small bubbles break off and fade into the fluid
  G.minis.forEach((m, i) => { const t0 = TL.clock[0] + i * 0.22, u = span(t, t0, t0 + 1.4); m.visible = u > 0 && u < 1; if (!m.visible) return; const a = i * 2.4;
    m.position.set(Math.cos(a) * 0.25 * g, Math.sin(a) * (0.3 + u * 0.7), Math.cos(a * 1.3) * (0.3 + u * 0.6)); m.scale.setScalar(0.09 * (1 - u)); });
}
function overlay(c, t) {
  c.fillStyle = lg(c, 0, 0, 0, 340, [[0, 'rgba(30,2,5,0.8)'], [1, 'rgba(30,2,5,0)']]); c.fillRect(0, 0, W, 340);
  c.fillStyle = lg(c, 0, 930, 0, H, [[0, 'rgba(30,2,5,0)'], [0.5, 'rgba(30,2,5,0.62)'], [1, 'rgba(30,2,5,0.82)']]); c.fillRect(0, 930, W, H - 930);
  // hook
  { const o = 1 - span(t, TL.titleOut - 0.3, TL.titleOut); if (o > 0) { c.save(); c.globalAlpha = o; wordLine(c, [['CRACK', TL.title[0]], ['YOUR', TL.title[1]]], 50, 150, HEAD(84), C.ink, t); wordLine(c, [['KNUCKLES.', TL.title[1] + 0.3]], 50, 240, HEAD(84), C.accent, t); wordLine(c, [['RIGHT', TL.title2[0]], ['NOW.', TL.title2[1]]], 50, 318, HEAD(58), C.ink, t); c.restore(); } }
  const head = (a, b, t0, tOut) => { const o = 1 - span(t, tOut, tOut + 0.35); if (t < t0 || o <= 0) return; c.save(); c.globalAlpha = o; wordLine(c, a.split(' ').map((w, i) => [w, t0 + i * 0.12]), 50, 132, HEAD(58), C.ink, t); wordLine(c, b.split(' ').map((w, i) => [w, t0 + 0.26 + i * 0.12]), 50, 208, HEAD(72), C.accent, t); c.restore(); };
  head('INSIDE YOUR', 'KNUCKLE', TL.h1, TL.h1Out); head('PULL...', 'AND SNAP', TL.h2, TL.h2Out); head('THE REAL', 'POP', TL.h3, TL.h3Out); head('TRY', 'AGAIN?', TL.h4, TL.h4Out); head('DOES IT CAUSE', 'ARTHRITIS?', TL.h5, TL.h5Out);
  const lab = (text, sub, x, y, ax, ay, t0, tOut, side = 1, o2 = {}) => { const p = inn(t, t0, 0.55), o = tOut ? 1 - span(t, tOut, tOut + 0.3) : 1; if (p <= 0 || o <= 0) return; c.save(); c.globalAlpha = o;
    if (ax != null) leader(c, ax, ay, x + (side > 0 ? 14 : -14), y + 22, 'rgba(255,220,212,0.9)', 2.5, p);
    chip(c, text, x, y, { f: MONO(26, 700), bg: o2.bg || 'rgba(58,7,11,0.66)', fg: '#fff', stroke: o2.stroke || 'rgba(255,255,255,0.7)', sw: 1.5, a: side > 0 ? 'left' : side < 0 ? 'right' : 'center', alpha: p, ls: 1 });
    if (sub) txt(c, sub, side > 0 ? x + 4 : side < 0 ? x - 4 : x, y + 86, { f: MONO(23), c: '#ffd9d0', a: side > 0 ? 'left' : side < 0 ? 'right' : 'center', alpha: p, st: 'rgba(40,4,8,0.75)', sw: 6 }); c.restore(); };
  if (G) { const P = (x, y, z) => proj3(G.camera, new THREE.Vector3(x, y, z));
    { const [ax, ay] = P(-2.6, 0.7, 0); lab('FINGER BONES', 'cartilage caps where they meet', 60, 360, ax, ay, TL.boneLab, TL.h1Out, 1); }
    { const [ax, ay] = P(0.3, -1.25, 0.3); lab('JOINT CAPSULE', 'full of slippery fluid', 670, 900, ax, ay, TL.capLab, TL.h1Out, -1); }
    { const [ax, ay] = P(0, -bubbleAt(t) * 0.9, 0.2); lab('GAS CAVITY', 'opens in a split second', 670, 900, ax, ay, TL.gasLab, TL.h3Out, -1); }
    // pull arrows on each bone during the pulls
    const arrows = (t0, t1) => { const p = inn(t, t0, 0.4) * (1 - span(t, t1, t1 + 0.3)); if (p <= 0) return; const g = gapAt(t);
      const [cx0, cy0] = P(0, 1.7, 0), cy = Math.max(300, cy0 - 40); [-1, 1].forEach((d) => { const x0 = cx0 + d * (70 + g * 90), y0 = cy, x1 = cx0 + d * (230 + g * 90), y1 = cy; c.save(); c.globalAlpha = p; c.strokeStyle = '#fff'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); arrowHead(c, x1, y1, Math.atan2(y1 - y0, x1 - x0), 22, '#fff'); c.restore(); }); };
    arrows(TL.pull[0], TL.snap); arrows(TL.pull2[0], TL.pull2[1]); }
  // snap: burst word and shockwave
  { const p = pulse(t, TL.snap, 0.9), s = ez.back(span(t, TL.snap, TL.snap + 0.25), 2.5); if (p > 0) txt(c, 'SNAP!', W / 2, 700, { f: HEAD(130), c: '#fff', a: 'center', alpha: Math.min(1, p * 1.6), glow: 'rgba(191,232,255,0.95)', gb: 40, s, r: -0.06 }); }
  { const p = inn(t, TL.popLab, 0.4) * (1 - span(t, TL.h3Out - 0.3, TL.h3Out)); if (p > 0) chip(c, 'THAT OPENING = THE POP', W / 2, 1000, { f: MONO(30, 700), bg: 'rgba(20,60,90,0.8)', fg: '#eaf7ff', stroke: C.gas, sw: 2, a: 'center', alpha: p, ls: 1 }); }
  // pressure gauge
  { const p = inn(t, TL.pull[0] + 0.3, 0.4) * (1 - span(t, TL.h2Out, TL.h2Out + 0.3)); if (p > 0) { c.save(); c.globalAlpha = p; txt(c, 'PRESSURE IN THE JOINT', 54, 1080, { f: MONO(24, 700), c: '#ffc2b8', ls: 2 });
    const v = pressure(t); c.fillStyle = 'rgba(255,255,255,0.15)'; rr(c, 54, 1102, 612, 26, 13); c.fill(); c.fillStyle = v > 0.5 ? '#ff8f7d' : C.gas; rr(c, 54, 1102, Math.max(26, 612 * v), 26, 13); c.fill();
    txt(c, v > 0.5 ? 'normal' : 'drops fast', 54, 1172, { f: HEAD(44), c: v > 0.5 ? '#fff' : C.gas }); c.restore(); } }
  // no pop
  { const p = inn(t, TL.noPop, 0.35) * (1 - span(t, TL.clock[0] - 0.2, TL.clock[0] + 0.2)); if (p > 0) { chip(c, 'NO POP', W / 2, 640, { f: MONO(44, 700), bg: 'rgba(120,10,16,0.8)', fg: '#fff', stroke: '#ff5a4a', sw: 3, a: 'center', alpha: p, ls: 3 }); } }
  // 20-minute clock
  { const p = inn(t, TL.clock[0] - 0.4, 0.4) * (1 - span(t, TL.h4Out, TL.h4Out + 0.3)); if (p > 0) { c.save(); c.globalAlpha = p; const s = Math.ceil(clockLeft(t)), str = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    txt(c, 'UNTIL IT CAN CRACK AGAIN', 54, 1060, { f: MONO(24, 700), c: '#cfeeff', ls: 2 }); txt(c, str, 50, 1180, { f: HEAD(124), c: '#fff', glow: 'rgba(95,176,224,0.9)', gb: 30, s: 1 + 0.08 * pulse(t, TL.clock[1], 0.4) });
    txt(c, 'fast-forward', 420, 1176, { f: MONO(24), c: '#cfeeff', alpha: 0.8 }); c.restore(); } }
  // myth cards
  { const o = 1 - span(t, TL.h5Out, TL.h5Out + 0.35); if (t > TL.cards && o > 0) { c.save(); c.globalAlpha = o;
    const card = (x, title, sub, t0, col) => { const p = inn(t, t0, 0.5); if (p <= 0) return; c.save(); c.globalAlpha *= p; c.translate(0, (1 - p) * 40);
      c.fillStyle = 'rgba(40,4,8,0.78)'; rr(c, x, 400, 300, 360, 26); c.fill(); c.strokeStyle = col; c.lineWidth = 2.5; c.stroke();
      txt(c, title, x + 150, 470, { f: MONO(28, 700), c: col, a: 'center', ls: 2 }); txt(c, sub, x + 150, 512, { f: MONO(22), c: '#ffd9d0', a: 'center' });
      const yrs = Math.round(60 * ez.out3(span(t, TL.years[0], TL.years[1]))); txt(c, String(yrs), x + 150, 640, { f: HEAD(120), c: '#fff', a: 'center' }); txt(c, 'YEARS', x + 150, 690, { f: MONO(24, 700), c: '#ffc2b8', a: 'center', ls: 3 });
      const v = inn(t, TL.verdict, 0.35); if (v > 0) chip(c, 'NO ARTHRITIS', x + 150, 776, { f: MONO(26, 700), bg: '#1f5a14', fg: '#eaffdf', stroke: '#7fe06a', sw: 2, a: 'center', alpha: v, ls: 1 }); c.restore(); };
    card(50, 'LEFT HAND', 'cracked daily', TL.cards, C.accent); card(370, 'RIGHT HAND', 'never cracked', TL.cards + 0.25, C.gas);
    { const p = inn(t, TL.years[0], 0.4); txt(c, 'one doctor tested it on himself', W / 2, 370, { f: MONO(24), c: '#ffc2b8', a: 'center', alpha: p }); }
    c.restore(); } }
  // team crack vs team cringe
  { const p0 = inn(t, TL.team[0], 0.45), p1 = inn(t, TL.team[1], 0.45); if (p0 > 0) {
    c.save(); c.globalAlpha = p0; c.translate(0, (1 - p0) * 30); chip(c, 'TEAM CRACK', W / 2, 420, { f: HEAD(64), bg: 'rgba(120,20,16,0.85)', fg: '#fff', stroke: C.accent, sw: 3, a: 'center', ls: 1 }); c.restore();
    txt(c, 'or', W / 2, 600, { f: MONO(34, 700), c: '#ffc2b8', a: 'center', alpha: p1 });
    c.save(); c.globalAlpha = p1; c.translate(0, (1 - p1) * 30); chip(c, 'TEAM CRINGE', W / 2, 640, { f: HEAD(64), bg: 'rgba(20,60,90,0.85)', fg: '#fff', stroke: C.gas, sw: 3, a: 'center', ls: 1 }); c.restore(); } }
  wordLine(c, [['Tell', TL.comment, C.accent], ['me', TL.comment + 0.12, C.accent], ['in', TL.comment + 0.24, C.accent], ['the', TL.comment + 0.36, C.accent], ['comments', TL.comment + 0.48, C.accent]], 50, 1130, HEAD(56), '#fff', t);
}
function explainer(ctx, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
  if (!G) G = init3();
  ctx.save(); shake(ctx, t, [TL.snap, TL.hookCrack], 18, 0.35);
  if (G) { pose(t); G.r.render(G.s, G.camera); const z = punch(t, [TL.snap, TL.hookCrack, TL.rip[0]], 0.05, 0.45); ctx.save(); cam(ctx, W / 2, H / 2, z * 1.02); ctx.drawImage(G.r.domElement, 0, 0); ctx.restore(); } else fillAll(ctx, C.bg);
  ctx.restore();
  ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, W * 0.5, H * 0.5, 20, H * 0.55, [[0, 'rgba(255,110,80,0.16)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, H);
  // shockwave rings at the crack moments
  if (G) [TL.hookCrack, TL.snap].forEach((h) => { const u = span(t, h, h + 0.7); if (u <= 0 || u >= 1) return; const [x, y] = proj3(G.camera, new THREE.Vector3(0, 0, 0)); ctx.strokeStyle = `rgba(210,240,255,${0.8 * (1 - u)})`; ctx.lineWidth = 10 * (1 - u) + 2; ctx.beginPath(); ctx.arc(x, y, 40 + u * 420, 0, TAU); ctx.stroke(); });
  { const f = 1 - span(t, TL.snap, TL.snap + 0.35); if (t >= TL.snap && f > 0) { ctx.fillStyle = `rgba(200,236,255,${0.4 * f * f})`; ctx.fillRect(0, 0, W, H); } }
  ctx.globalCompositeOperation = 'source-over';
  // darken the joint behind the myth cards and the team chips
  { const d = 0.45 * ez.inout3(span(t, TL.cards - 0.3, TL.cards + 0.5)); if (d > 0) { ctx.fillStyle = `rgba(20,2,4,${d})`; ctx.fillRect(0, 0, W, H); } }
  vignette(ctx, 0.6, 0.25, 0.75);
  overlay(ctx, t); grain(ctx, t, 0.04);
}

// =================================== SOUND SCORE ===================================
// Tight and tactile: a low pad and heartbeat, creaking tension during the pull, a sharp crack with a glassy ring on the snap,
// a dull "nothing" on the failed retry, clock ticks for the countdown, a stamp for the verdict and two bright stingers for the teams.
function crack(k, t, g = 1) { k.hiss(t, { dur: 0.035, filter: 'highpass', ff: 2200, gain: 0.55 * g }); k.voice(t, { f: [[0, 260], [0.05, 70]], dur: 0.12, gain: 0.5 * g }); SND.thud(k, t, 0.6 * g); }
function scoreSound(k) {
  const vo = !!k.vo; k = gainKit(k, 2.0);
  padBed(k, 0, TL.D, { bpm: 72, chords: [['E2', 'B2', 'G3'], ['C2', 'G2', 'E3'], ['A2', 'E3', 'C4'], ['B2', 'F#3', 'D#4']], cut: 850, gain: 0.85 });
  const beat = 60 / 72; for (let t = 0.05; t < TL.D - 0.3; t += beat) { const g = vo ? 0.3 : 0.7; k.voice(t, { f: [[0, 72], [0.08, 42]], dur: 0.2, gain: 0.4 * g }); k.voice(t + 0.26, { f: [[0, 64], [0.08, 40]], dur: 0.18, gain: 0.25 * g }); }
  k.hiss(0, { color: 'pink', dur: TL.D, filter: 'lowpass', ff: 600, gain: 0.045, a: 1, hold: TL.D - 2, bus: 'amb' });
  [TL.title[0], TL.title[1], TL.title2[0], TL.title2[1]].forEach((t) => SND.tick1(k, t, 0, 0.8));
  crack(k, TL.hookCrack, 0.8);
  [TL.h1, TL.h2, TL.h3, TL.h4, TL.h5].forEach((t) => SND.tick1(k, t, 0, 0.7));
  SND.tick1(k, TL.boneLab, 0.4); SND.tick1(k, TL.capLab, -0.4); SND.tick1(k, TL.gasLab, -0.4);
  // tension: a rising creak while the bones resist
  k.voice(TL.pull[0], { type: 'sawtooth', f: [[0, 55], [TL.snap - TL.pull[0], 95]], dur: TL.snap - TL.pull[0], gain: 0.05, a: 0.8, filter: 'lowpass', ff: 420, soft: true });
  SND.scratch(k, TL.pull[0] + 0.6, 1.2, 0, 0.35);
  crack(k, TL.snap, 1.2); k.play('pop', TL.snap + 0.02, { f: 1200, gain: 0.5 });
  k.voice(TL.snap + 0.03, { f: 'E6', dur: 1.1, gain: 0.06, a: 0.002, verb: 0.5 });
  k.voice(TL.press[0], { f: [[0, 320], [1.8, 110]], dur: 1.9, gain: 0.07, a: 0.05, filter: 'lowpass', ff: 900, soft: true });
  k.play('whoosh', TL.rip[0] - 0.2, { dur: 0.8, gain: 0.3, top: 2200, soft: true });
  SND.chime(k, TL.popLab, 0, 0.8, ['E6', 'B6']);
  // the retry: strain, then a dull nothing
  SND.scratch(k, TL.pull2[0], 0.6, 0, 0.3); SND.tap(k, TL.noPop, 0, 0.9, 180); SND.beep(k, TL.noPop + 0.08, 220, 0.18, 1.2);
  for (let i = 0; i <= 20; i++) k.play('tick', lerp(TL.clock[0], TL.clock[1], i / 20), { f: 2000 + i * 30, gain: 0.22, soft: true });
  k.play('pop', TL.clock[1], { f: 880, gain: 0.45, soft: true });
  SND.paper(k, TL.cards, -0.3, 1); SND.paper(k, TL.cards + 0.25, 0.3, 1);
  { let last = -1; for (let t = TL.years[0]; t <= TL.years[1]; t += 1 / 60) { const v = Math.floor(60 * ez.out3(span(t, TL.years[0], TL.years[1])) / 5); if (v !== last) { k.play('tick', t, { f: 2400 + v * 60, gain: 0.25, soft: true }); last = v; } } }
  SND.thud(k, TL.verdict, 0.7); SND.chord(k, TL.verdict + 0.05, ['E4', 'G#4', 'B4'], 0.9, 1.4);
  SND.swipe(k, TL.team[0], -0.3, 1); crack(k, TL.team[0] + 0.05, 0.5); SND.swipe(k, TL.team[1], 0.3, 1);
  k.play('shimmer', TL.comment, { gain: 0.8 });
}
