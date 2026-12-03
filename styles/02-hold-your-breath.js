// =====================================================================================================
// STYLE: Bio Glow
// Inside the body: glossy red cells flow past a travelling camera in a glowing vessel, with labels on leader lines.
// Topic: "Hold your breath: what your blood does" (oxygen holds, CO2 builds, brainstem alarm, diaphragm spasms).
// =====================================================================================================
const C = { bg: '#3a070b', cell: '#c91d2c', ink: '#ffffff', accent: '#ff8f7d', o2: '#7fd3ff', co2: '#7fe06a' };
const HEAD = (px) => `700 ${px}px "Space Grotesk", system-ui, sans-serif`, MONO = (px, w = 500) => `${w} ${px}px "JetBrains Mono", ui-monospace, monospace`;

// ---------- the timeline, set from the narration ----------
// Narration lines start at 0.25, 4.5, 9.6, 16.3, 22.3, 26.5 and 34.8 s.
const TL = {
  D: 40,
  title: [0.28, 0.55, 0.8], title2: [1.33, 1.6], hold0: 2.0, hud: 1.35, titleOut: 4.1, safety: [2.3, 4.2],
  h1: 4.5, hero: [4.0, 5.6], heroLab: 5.0, heroSub: 7.6, heroOut: 9.4, heroGo: [9.3, 11.0],
  h2: 9.6, co2: [9.6, 34.8], co2Lab: 12.7, co2Out: 16.0,
  h3: 16.3, alarm: 16.3, trig: 18.8, notO2: 20.2, alarmOut: 22.0,
  h4: 22.3, spasmLab: 23.75, spasmOut: 26.2,
  h5: 26.5, stat1: 26.6, stat2: 29.9, statOut: 34.4,
  breathe: 36.2, okay: 34.8, comment: 37.0,
};
const SPASM = [23.75, 24.5, 25.05, 25.6, 26.3, 27.4, 28.6, 30.0, 31.2, 32.3, 33.3, 34.2];
const R0 = 7, NC = 34, NM = 150;
const holdT = (t) => clamp(Math.min(t, TL.breathe) - TL.hold0, 0, 99);
const o2Pct = (t) => t >= TL.breathe + 0.6 ? 98 : Math.round(98 - 1.2 * span(t, 20, 34));
const co2Lvl = (t) => lerp(0.1, 0.92, ez.inout3(span(t, TL.co2[0], TL.co2[1]))) * (1 - 0.8 * ez.inout3(span(t, TL.breathe, TL.breathe + 1.6)));
const alarmLvl = (t) => span(t, TL.alarm, TL.alarm + 1.5) * (0.55 + 0.45 * span(t, TL.alarm, TL.okay)) * (1 - span(t, TL.breathe, TL.breathe + 0.4));
const flushU = (t, i) => span(t, TL.breathe + (i % 10) * 0.05, TL.breathe + 0.9 + (i % 10) * 0.05);

const flowSet = (seed, n, rmin, rmax, avoid) => { const r = rng(seed), out = []; while (out.length < n) { const a = r() * TAU, q = rmin + r() * (rmax - rmin), xn = Math.cos(a) * q, yn = Math.sin(a) * q; if (avoid && Math.abs(xn) < 0.22 && Math.abs(yn) < 0.22) continue; out.push({ xn, yn, d0: r() * 30, sp: 0.8 + r() * 0.7, rx: r() * 3, ry: r() * 3, spin: (r() - 0.5) * 1.4, ph: r() }); } return out; };
const CELLS = flowSet('cells', NC, 0.28, 0.82, false), MOLS = flowSet('co2', NM, 0.08, 0.82, true);
// each molecule's appearance time: the visible count follows the CO2 level
MOLS.forEach((m, i) => { m.t0 = i < 12 ? -1 : lerp(TL.co2[0], TL.co2[1] - 2, Math.pow((i - 12) / (NM - 12), 0.85)); });

function mergeGeos(parts) {
  const pos = [], nor = [], col = [];
  parts.forEach(([g, c]) => { const n = g.index ? g.toNonIndexed() : g, p = n.attributes.position.array, q = n.attributes.normal.array, cc = new THREE.Color(c);
    for (let i = 0; i < p.length; i++) { pos.push(p[i]); nor.push(q[i]); } for (let i = 0; i < p.length / 3; i++) col.push(cc.r, cc.g, cc.b); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
}

let G = null;
function init3() {
  const r = makeGL(); if (!r) return null; r.shadowMap.enabled = false;
  const s = new THREE.Scene(); s.background = new THREE.Color(C.bg); s.fog = new THREE.Fog(C.bg, 5, 26);
  const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 100);
  lights3(s, { hemi: ['#ff9d8c', '#2a0000', 0.65], dir: ['#ffd9c4', 0.9, -3, 5, 6] });
  const lamp = new THREE.PointLight('#ff6a50', 1.0, 22); s.add(lamp);
  const vessel = new THREE.Group(); s.add(vessel);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(R0, R0, 120, 48, 1, true), new THREE.MeshStandardMaterial({ color: '#6b1218', side: THREE.BackSide, roughness: 0.6 })); tube.rotation.x = Math.PI / 2; vessel.add(tube);
  const ribG = new THREE.TorusGeometry(R0 - 0.02, 0.2, 10, 64), ribM = new THREE.MeshStandardMaterial({ color: '#7d1820', roughness: 0.55 });
  for (let i = 0; i < 30; i++) { const m = new THREE.Mesh(ribG, ribM); m.position.z = -80 + i * 4; vessel.add(m); }
  // red cell with four oxygen molecules riding on it
  const geo = new THREE.TorusGeometry(0.55, 0.38, 24, 48), mat = new THREE.MeshStandardMaterial({ color: C.cell, roughness: 0.32, emissive: '#3d0006' });
  const o2G = new THREE.SphereGeometry(0.15, 18, 12), o2M = new THREE.MeshStandardMaterial({ color: C.o2, roughness: 0.25, emissive: '#2a7fb0', emissiveIntensity: 0.6 });
  const cell = () => { const g = new THREE.Group(), m = new THREE.Mesh(geo, mat); m.scale.set(1, 1, 0.62); g.add(m); const o2 = [];
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4, sp = new THREE.Mesh(o2G, o2M); sp.position.set(Math.cos(a) * 0.62, Math.sin(a) * 0.62, (k % 2 ? 1 : -1) * 0.27); g.add(sp); o2.push(sp); }
    s.add(g); return { g, o2 }; };
  const cells = CELLS.map(cell), hero = cell();
  // CO2: a dark carbon between two pale-green oxygens
  const mg = mergeGeos([[new THREE.SphereGeometry(0.12, 16, 12), '#2f4a2a'], [new THREE.SphereGeometry(0.1, 16, 12).translate(0.19, 0, 0), C.co2], [new THREE.SphereGeometry(0.1, 16, 12).translate(-0.19, 0, 0), C.co2]]);
  const molM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, emissive: '#1f5a14', emissiveIntensity: 0.55 });
  const mols = MOLS.map(() => { const m = new THREE.Mesh(mg, molM); s.add(m); return m; });
  return { r, s, camera, lamp, vessel, cells, hero, mols, o2M };
}
const V = {};
const heroCam = (t) => { const a = ez.out3(span(t, TL.hero[0], TL.hero[1])), b = ez.inout3(span(t, TL.heroGo[0], TL.heroGo[1]));
  return [lerp(1.0, -0.75, a) - b * 1.6 + Math.sin(t * 0.9) * 0.03, lerp(0.6, -0.7, a) - b * 1.0 + Math.sin(t * 1.3) * 0.03, -lerp(16, 5.6, a) + b * 5.8]; };
const keyMolCam = (t) => { const a = ez.out3(span(t, TL.co2Lab - 1.0, TL.co2Lab + 0.2)), b = ez.inout3(span(t, TL.co2Out, TL.co2Out + 1.5)); return [lerp(1.2, 0.55, a) + b * 1.5, lerp(0.4, 0.15, a) + b * 0.6, -lerp(12, 4.2, a) + b * 3.6]; };
function pose(t) {
  if (!V.v) { V.v = new THREE.Vector3(); }
  const cam = G.camera, cz = 10 - t * 0.6, sq = 1 - 0.025 * SPASM.reduce((a, h) => a + pulse(t, h, 0.4), 0);
  cam.position.set(Math.sin(t * 0.4) * 0.25, Math.cos(t * 0.33) * 0.22, cz); cam.lookAt(Math.sin(t * 0.2) * 0.4, Math.sin(t * 0.27) * 0.15, cz - 10); cam.updateMatrixWorld();
  G.lamp.position.set(cam.position.x - 1.5, cam.position.y - 1.5, cz - 1); G.vessel.scale.set(sq, sq, 1);
  const R = R0 * sq, glow = 1 + 1.6 * pulse(t, TL.breathe, 1.4);
  G.o2M.emissiveIntensity = 0.6 * glow;
  const flow = (o, c, k = 1) => { const dist = 2.5 + (30 - ((c.d0 + t * c.sp * 1.8 * k) % 30)); o.position.set(c.xn * R, c.yn * R, cz - dist); o.rotation.set(c.rx + t * c.spin, c.ry + t * c.spin * 0.7, 0); };
  G.cells.forEach((o, i) => flow(o.g, CELLS[i]));
  { const [x, y, z] = heroCam(t); G.hero.g.visible = t >= TL.hero[0] && t < TL.heroGo[1]; V.v.set(x, y, z); cam.localToWorld(V.v); G.hero.g.position.copy(V.v); G.hero.g.lookAt(cam.position); G.hero.g.rotateX(0.55); G.hero.g.rotateZ(t * 0.25); }
  G.mols.forEach((m, i) => { const c = MOLS[i], app = c.t0 < 0 ? 1 : ez.back(span(t, c.t0, c.t0 + 0.35), 1.8), fl = flushU(t, i), sc = Math.max(0.001, app * (1 - fl));
    m.visible = sc > 0.002; if (!m.visible) return;
    if (i === 0 && t > TL.co2Lab - 1.0 && t < TL.co2Out + 1.5) { const [x, y, z] = keyMolCam(t); V.v.set(x, y, z); cam.localToWorld(V.v); m.position.copy(V.v); m.rotation.set(0.3, t * 0.6, 0.2); m.scale.setScalar(1.05); return; }
    flow(m, c, 1.1); m.position.z -= fl * 6; m.scale.setScalar(sc); });
}
function overlay(c, t) {
  c.fillStyle = lg(c, 0, 0, 0, 330, [[0, 'rgba(30,2,5,0.78)'], [1, 'rgba(30,2,5,0)']]); c.fillRect(0, 0, W, 330);
  c.fillStyle = lg(c, 0, 930, 0, H, [[0, 'rgba(30,2,5,0)'], [0.45, 'rgba(30,2,5,0.62)'], [1, 'rgba(30,2,5,0.82)']]); c.fillRect(0, 930, W, H - 930);
  // hook
  { const o = 1 - span(t, TL.titleOut - 0.3, TL.titleOut); if (o > 0) { c.save(); c.globalAlpha = o; wordLine(c, [['HOLD', TL.title[0]], ['YOUR', TL.title[1]]], 50, 150, HEAD(84), C.ink, t); wordLine(c, [['BREATH.', TL.title[2]]], 50, 240, HEAD(84), C.accent, t); wordLine(c, [['RIGHT', TL.title2[0]], ['NOW.', TL.title2[1]]], 50, 318, HEAD(58), C.ink, t); c.restore(); } }
  { const p = inn(t, TL.safety[0], 0.4) * (1 - span(t, TL.safety[1], TL.safety[1] + 0.3)); if (p > 0) txt(c, 'safe on dry land only, never in water', 54, 372, { f: MONO(21), c: '#ffc2b8', alpha: p * 0.9 }); }
  // section headers
  const head = (a, b, t0, tOut) => { const o = 1 - span(t, tOut, tOut + 0.35); if (t < t0 || o <= 0) return; c.save(); c.globalAlpha = o; wordLine(c, a.split(' ').map((w, i) => [w, t0 + i * 0.12]), 50, 132, HEAD(58), C.ink, t); wordLine(c, b.split(' ').map((w, i) => [w, t0 + 0.26 + i * 0.12]), 50, 208, HEAD(72), C.accent, t); c.restore(); };
  head('OXYGEN?', 'STILL FULL', TL.h1, TL.h2 - 0.4); head('THE REAL', 'PROBLEM: CO2', TL.h2, TL.h3 - 0.4); head('YOUR BRAIN', 'SOUNDS ALARM', TL.h3, TL.h4 - 0.4); head('THEN THE', 'SPASMS', TL.h4, TL.h5 - 0.4); head('THE', 'PLOT TWIST', TL.h5, TL.okay - 0.3);
  const lab = (text, sub, x, y, ax, ay, t0, tOut, side = 1, tSub) => { const p = inn(t, t0, 0.55), o = tOut ? 1 - span(t, tOut, tOut + 0.3) : 1; if (p <= 0 || o <= 0) return; c.save(); c.globalAlpha = o;
    if (ax != null) leader(c, ax, ay, x + (side > 0 ? 14 : -14), y + 22, 'rgba(255,220,212,0.9)', 2.5, p);
    chip(c, text, x, y, { f: MONO(26, 700), bg: 'rgba(58,7,11,0.66)', fg: '#fff', stroke: 'rgba(255,255,255,0.7)', sw: 1.5, a: side > 0 ? 'left' : 'right', alpha: p, ls: 1 });
    if (sub) { const ps = tSub ? inn(t, tSub, 0.5) : p; txt(c, sub, side > 0 ? x + 4 : x - 4, y + 86, { f: MONO(23), c: '#ffd9d0', a: side > 0 ? 'left' : 'right', alpha: ps, st: 'rgba(40,4,8,0.75)', sw: 6 }); } c.restore(); };
  if (G) { const P = (v) => proj3(G.camera, v);
    if (G.hero.g.visible) { const hp = G.hero.g.position.clone(); hp.y += 0.5; const [ax, ay] = P(hp); lab('RED BLOOD CELL', 'blue = oxygen, still on board', 670, 380, ax, ay, TL.heroLab, TL.heroOut, -1, TL.heroLab + 0.9); }
    { const mp = G.mols[0].position.clone(); mp.y += 0.12; const [ax, ay] = P(mp); lab('CARBON DIOXIDE', 'waste your cells keep making', 60, 360, ax, ay, TL.co2Lab, TL.co2Out); } }
  { const p = inn(t, TL.heroSub, 0.5) * (1 - span(t, TL.heroOut, TL.heroOut + 0.3)); if (p > 0) chip(c, 'O2 LEVEL: BARELY MOVES', 50, 300, { f: MONO(24, 700), bg: 'rgba(20,60,90,0.7)', fg: '#dff4ff', stroke: C.o2, sw: 1.5, alpha: p, ls: 1 }); }
  // alarm beat: what triggers the urge
  { const o = 1 - span(t, TL.alarmOut, TL.alarmOut + 0.35); if (o > 0 && t > TL.alarm) { c.save(); c.globalAlpha = o;
    const p0 = inn(t, TL.alarm + 0.3, 0.5); chip(c, 'CO2 SENSORS · BRAINSTEM', W / 2, 470, { f: MONO(28, 700), bg: 'rgba(120,10,16,0.75)', fg: '#fff', stroke: '#ff5a4a', sw: 2, a: 'center', alpha: p0, ls: 1 });
    const p1 = inn(t, TL.trig, 0.5); chip(c, 'TRIGGER: HIGH CO2', W / 2, 590, { f: MONO(30, 700), bg: 'rgba(40,70,30,0.8)', fg: '#eaffdf', stroke: C.co2, sw: 2, a: 'center', alpha: p1, ls: 1, s: 1 + 0.08 * pulse(t, TL.trig, 0.4) });
    const p2 = inn(t, TL.notO2, 0.5); if (p2 > 0) { chip(c, 'NOT LOW O2', W / 2, 700, { f: MONO(30, 700), bg: 'rgba(20,50,80,0.7)', fg: '#dff4ff', stroke: C.o2, sw: 2, a: 'center', alpha: p2 * 0.85, ls: 1 });
      const sk = ez.out3(span(t, TL.notO2 + 0.35, TL.notO2 + 0.75)); if (sk > 0) { c.strokeStyle = '#ff5a4a'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(W / 2 - 130, 724); c.lineTo(W / 2 - 130 + 260 * sk, 724); c.stroke(); } }
    c.restore(); } }
  lab('DIAPHRAGM SPASMS', 'involuntary, you can\'t stop them', 60, 470, null, null, TL.spasmLab, TL.spasmOut, 1);
  // plot twist stats
  { const o = 1 - span(t, TL.statOut, TL.statOut + 0.35); if (o > 0 && t > TL.stat1) { c.save(); c.globalAlpha = o;
    const s1 = inn(t, TL.stat1, 0.45); txt(c, '30–90 s', 50, 480, { f: HEAD(110), c: '#fff', alpha: s1, glow: 'rgba(255,90,70,0.8)', gb: 26 }); txt(c, 'where most people quit', 54, 528, { f: MONO(26), c: '#ffc2b8', alpha: s1 });
    const s2 = inn(t, TL.stat2, 0.45); txt(c, '~4 min', 50, 700, { f: HEAD(110), c: C.o2, alpha: s2, glow: 'rgba(80,180,255,0.7)', gb: 26, s: 1 + 0.06 * pulse(t, TL.stat2 + 2.0, 0.5) }); txt(c, 'oxygen stored in your lungs', 54, 748, { f: MONO(26), c: '#cfeeff', alpha: s2 });
    c.restore(); } }
  // HUD: hold timer, oxygen and CO2
  { const p = inn(t, TL.hud, 0.5), o = 1 - span(t, TL.comment + 1.2, TL.comment + 1.6); if (p > 0 && o > 0) { c.save(); c.globalAlpha = p * o;
    const ht = holdT(t), str = `0:${String(Math.floor(ht)).padStart(2, '0')}`, done = t >= TL.breathe;
    txt(c, done ? 'YOU HELD' : 'YOUR HOLD', 54, 1062, { f: MONO(24, 700), c: '#ffc2b8', ls: 3 });
    txt(c, str, 50, 1180, { f: HEAD(124), c: '#fff', glow: 'rgba(255,90,70,0.85)', gb: 30, s: 1 + 0.08 * pulse(t, TL.breathe, 0.5) });
    txt(c, 'O2 IN BLOOD', 440, 1062, { f: MONO(22, 700), c: '#cfeeff', ls: 2 }); txt(c, `${o2Pct(t)}%`, 440, 1124, { f: HEAD(60), c: C.o2 });
    const lv = co2Lvl(t), hot = span(lv, 0.5, 0.9); txt(c, 'CO2', 440, 1166, { f: MONO(22, 700), c: '#e2ffd6', ls: 2 });
    c.fillStyle = 'rgba(255,255,255,0.15)'; rr(c, 500, 1150, 170, 20, 10); c.fill(); c.fillStyle = `rgb(${Math.round(lerp(168, 255, hot))},${Math.round(lerp(224, 80, hot))},${Math.round(lerp(143, 70, hot))})`; rr(c, 500, 1150, Math.max(20, 170 * lv), 20, 10); c.fill();
    c.restore(); } }
  // breathe
  { const p = inn(t, TL.breathe, 0.35); if (p > 0) { const s = 1 + 0.1 * pulse(t, TL.breathe, 0.5); txt(c, 'BREATHE.', W / 2, 600, { f: HEAD(104), c: '#fff', a: 'center', alpha: p, glow: 'rgba(127,211,255,0.9)', gb: 40, s }); } }
  wordLine(c, [['Comment', TL.comment, C.accent], ['your', TL.comment + 0.15, C.accent], ['time', TL.comment + 0.3, C.accent]], 50, 720, HEAD(58), '#fff', t);
}
function explainer(ctx, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
  if (!G) G = init3();
  ctx.save(); shake(ctx, t, SPASM.slice(0, 5), 16, 0.35); shake(ctx, t, SPASM.slice(5), 7, 0.3);
  if (G) { pose(t); G.r.render(G.s, G.camera); const z = punch(t, [TL.breathe, ...SPASM.slice(0, 5)], 0.04, 0.45); ctx.save(); cam(ctx, W / 2, H / 2, z * 1.02); ctx.drawImage(G.r.domElement, 0, 0); ctx.restore(); } else fillAll(ctx, C.bg);
  ctx.restore();
  ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, W * 0.55, H * 0.45, 20, H * 0.55, [[0, 'rgba(255,110,80,0.16)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, H);
  // breathe: a cool flash of fresh air
  { const f = 1 - span(t, TL.breathe, TL.breathe + 0.7); if (t >= TL.breathe && f > 0) { ctx.fillStyle = `rgba(190,235,255,${0.45 * f * f})`; ctx.fillRect(0, 0, W, H); } }
  ctx.globalCompositeOperation = 'source-over';
  // the alarm: red edges that throb with the heartbeat
  { const a = alarmLvl(t); if (a > 0) { const beat = 60 / 66, u = ((t - 0.05) % beat) / beat, th = Math.exp(-u * 5) * 0.6 + 0.4; ctx.fillStyle = rg(ctx, W / 2, H / 2, H * 0.32, H * 0.72, [[0, 'rgba(255,0,0,0)'], [1, `rgba(255,20,20,${0.42 * a * th})`]]); ctx.fillRect(0, 0, W, H); } }
  vignette(ctx, 0.6, 0.25, 0.75);
  overlay(ctx, t); grain(ctx, t, 0.04);
}

// =================================== SOUND SCORE ===================================
// Tense and close: a heartbeat that grows louder through the hold, soft clock ticks each second, small bubbles as CO2 piles up,
// a low alarm drone from the brainstem beat, thuds on each spasm, then a big inhale and a bright shimmer on "breathe".
function scoreSound(k) {
  const vo = !!k.vo; k = gainKit(k, 2.0);
  padBed(k, 0, TL.breathe, { bpm: 66, chords: [['D2', 'A2', 'F3'], ['Bb1', 'F2', 'D3'], ['G2', 'D3', 'Bb3'], ['A2', 'E3', 'C#4']], cut: 750, gain: 0.85 });
  padBed(k, TL.breathe, TL.D, { bpm: 66, chords: [['D3', 'A3', 'F#4'], ['G3', 'D4', 'B4']], cut: 1600, gain: 0.8 });
  const beat = 60 / 66; for (let t = 0.05; t < TL.D - 0.3; t += beat) { const g = (vo ? 0.35 : 0.8) * (0.5 + 0.9 * span(t, 4, TL.breathe)) * (t > TL.breathe ? 0.5 : 1); k.voice(t, { f: [[0, 72], [0.08, 42]], dur: 0.2, gain: 0.45 * g }); k.voice(t + 0.26, { f: [[0, 64], [0.08, 40]], dur: 0.18, gain: 0.28 * g }); }
  k.hiss(0, { color: 'pink', dur: TL.D, filter: 'lowpass', ff: [[0, 500], [TL.breathe, 380], [TL.breathe + 0.5, 1200], [TL.D, 700]], gain: 0.05, a: 1, hold: TL.D - 2, bus: 'amb' });
  [...TL.title, ...TL.title2].forEach((t) => SND.tick1(k, t, 0, 0.8));
  for (let s = 1; s <= Math.floor(TL.breathe - TL.hold0); s++) k.play('tick', TL.hold0 + s, { f: 1800, gain: 0.16, soft: true });
  k.play('whoosh', TL.hero[0], { dur: 1.3, gain: 0.28, top: 1400, dir: -1, soft: true });
  [TL.h1, TL.h2, TL.h3, TL.h4, TL.h5].forEach((t) => SND.tick1(k, t, 0, 0.7));
  SND.tick1(k, TL.heroLab, 0.4); SND.tick1(k, TL.co2Lab, -0.4); SND.tick1(k, TL.trig, 0); SND.tick1(k, TL.notO2, 0); SND.tick1(k, TL.stat1, -0.3); SND.tick1(k, TL.stat2, -0.3);
  MOLS.forEach((m, i) => { if (m.t0 > 0 && i % 6 === 0) SND.bloop(k, m.t0, (m.xn) * 0.6, 0.35, 380 + (i % 5) * 60); });
  // brainstem alarm: a low, pulsing drone that climbs until the breath
  k.voice(TL.alarm, { f: [[0, 98], [TL.breathe - TL.alarm, 147]], dur: TL.breathe - TL.alarm, gain: 0.09, a: 1.2, filter: 'lowpass', ff: 500, soft: true });
  k.play('pop', TL.trig, { f: 660, gain: 0.35, soft: true });
  SND.scratch(k, TL.notO2 + 0.35, 0.3, 0, 0.6);
  SPASM.forEach((h, i) => SND.thud(k, h, i < 5 ? 0.75 : 0.4));
  // the breath: a rising inhale, a bright chord and shimmer
  k.hiss(TL.breathe - 0.15, { color: 'pink', dur: 1.3, filter: 'bandpass', ff: [[0, 400], [1.0, 2600], [1.3, 1400]], q: 0.7, gain: 0.32, a: 0.8 });
  SND.chord(k, TL.breathe + 0.1, ['D4', 'F#4', 'A4', 'D5'], vo ? 0.8 : 1.2, 2.2);
  k.play('shimmer', TL.breathe + 0.2, { gain: 0.9 });
  SND.chime(k, TL.comment, 0, 0.8, ['A5', 'D6']);
}
