// =====================================================================================================
// STYLE: Bio Glow
// Inside the body: glowing tissue on deep red, flowing particles, labels on leader lines.
// Topic: "Pinch your nose and try to hum" (vocal folds need airflow, the nose is the only exit, block it and the hum dies).
// =====================================================================================================
const C = { bg: '#3a070b', ink: '#ffffff', accent: '#ff8f7d', air: '#bfe8ff', fold: '#ffe8d8', skin: '#e8b08a', tissue: '#7a1c24' };
const HEAD = (px) => `700 ${px}px "Space Grotesk", system-ui, sans-serif`, MONO = (px, w = 500) => `${w} ${px}px "JetBrains Mono", ui-monospace, monospace`;

// ---------- the timeline, set from the narration ----------
// Narration lines start at 0.25, 5.2, 13.95, 21.1, 27.85 and 32.55 s.
const TL = {
  D: 37,
  title: [0.25, 0.45, 0.65, 0.9], hookHum: [0.3, 1.25], hookPinch: [1.05, 4.6], sub: 3.35, titleOut: 4.9,
  h1: 5.2, larynx: 5.6, flowOn: 7.7, foldLab: 8.0, rate: 11.1, h1Out: 13.6,
  h2: 13.95, mouth: 15.0, palate: [17.2, 18.4], nose: 18.7, h2Out: 20.8,
  h3: 21.1, pinch: [21.25, 32.3], blocked: 21.9, stop: 23.8, freeze: 25.4, h3Out: 27.6,
  h4: 27.85, puff: [28.5, 29.9], silence: 30.75, h4Out: 32.3,
  h5: 32.55, yes: 33.85, no: 34.25,
};
const flowAt = (t) => {
  if (t >= TL.hookHum[0] && t < TL.hookPinch[0] + 0.15) return 1;
  if (t >= TL.flowOn && t < TL.pinch[0] + 0.2) return ez.out3(span(t, TL.flowOn, TL.flowOn + 0.6)) * (1 - span(t, TL.pinch[0], TL.pinch[0] + 0.25));
  if (t >= TL.puff[0] && t < TL.puff[1]) return 0.55 * Math.sin(Math.PI * span(t, TL.puff[0], TL.puff[1]));
  return 0;
};
const vibAt = (t) => flowAt(t - 0.05);
const pinchAt = (t) => Math.max(ez.out3(span(t, TL.hookPinch[0], TL.hookPinch[0] + 0.25)) * (1 - ez.inout3(span(t, TL.hookPinch[1] - 0.3, TL.hookPinch[1]))), ez.out3(span(t, TL.pinch[0], TL.pinch[0] + 0.25)) * (1 - ez.inout3(span(t, TL.pinch[1] - 0.3, TL.pinch[1]))));
const palateAt = (t) => ez.inout3(span(t, TL.palate[0], TL.palate[1])); // 0 = raised (nose closed off), 1 = dropped (nose open)
const puffAt = (t) => Math.sin(Math.PI * span(t, TL.puff[0], TL.puff[1]));
// integrated flow, so particles move with the air and stop dead when it stops
const PH = (() => { const dt = 1 / 120, n = Math.ceil(TL.D / dt) + 2, a = new Float32Array(n); let s = 0; for (let i = 0; i < n; i++) { a[i] = s; s += flowAt(i * dt) * dt * 0.16; } return (t) => a[clamp(Math.floor(t / dt), 0, n - 1)]; })();

// the airway, from the windpipe up through the throat and nose and out
const PATH = [[330, 1010], [334, 900], [336, 815], [340, 720], [346, 620], [352, 560], [368, 510], [420, 470], [500, 462], [570, 478], [620, 505], [648, 524], [700, 548], [760, 570]];
const ARC = (() => { const L = [0]; for (let i = 1; i < PATH.length; i++) L.push(L[i - 1] + Math.hypot(PATH[i][0] - PATH[i - 1][0], PATH[i][1] - PATH[i - 1][1])); return L; })();
const NOSTRIL_S = ARC[11] / ARC[ARC.length - 1];
function along(s) { const L = ARC[ARC.length - 1] * clamp(s, 0, 1); let i = 1; while (i < ARC.length - 1 && ARC[i] < L) i++; const u = (L - ARC[i - 1]) / (ARC[i] - ARC[i - 1]); return [lerp(PATH[i - 1][0], PATH[i][0], u), lerp(PATH[i - 1][1], PATH[i][1], u)]; }
const NP = 56, PARTS = (() => { const r = rng('air'); return Array.from({ length: NP }, (_, i) => ({ u: i / NP, off: (r() - 0.5) * 16, sz: 3 + r() * 3 })); })();
const BLOBS = (() => { const r = rng('blobs'); return Array.from({ length: 14 }, () => ({ x: r() * 720, y: r() * 1280, r: 30 + r() * 70, sp: 0.1 + r() * 0.25, ph: r() * TAU })); })();

function drawHead(c, t) {
  c.save();
  const head = [[520, 330], [585, 390], [612, 440], [655, 500], [662, 515], [640, 538], [602, 545], [612, 575], [626, 605], [618, 628], [626, 648], [612, 672], [600, 730], [560, 770], [470, 790], [452, 880], [450, 1060], [215, 1060], [215, 860], [170, 720], [150, 560], [190, 420], [300, 320], [420, 300]];
  c.beginPath(); head.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath();
  c.fillStyle = lg(c, 150, 300, 660, 1060, [[0, '#8a2430'], [0.5, '#6a1620'], [1, '#3e0a10']]); c.shadowColor = 'rgba(255,120,100,0.55)'; c.shadowBlur = 40; c.fill(); c.shadowBlur = 0;
  c.strokeStyle = 'rgba(255,160,140,0.55)'; c.lineWidth = 3; c.stroke();
  // eye, eyebrow and ear so the profile reads as a head
  c.strokeStyle = 'rgba(255,200,190,0.75)'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.arc(540, 410, 20, 0.2, Math.PI - 0.2); c.stroke(); c.beginPath(); c.moveTo(512, 378); c.quadraticCurveTo(540, 368, 570, 380); c.stroke();
  c.fillStyle = '#7a1c26'; c.beginPath(); c.ellipse(250, 560, 34, 56, 0.1, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,160,140,0.5)'; c.lineWidth = 3; c.stroke();
  // tongue and hard palate
  c.fillStyle = '#c4505e'; c.beginPath(); c.moveTo(380, 640); c.bezierCurveTo(420, 585, 530, 585, 595, 628); c.bezierCurveTo(560, 660, 440, 690, 380, 700); c.closePath(); c.fill();
  c.strokeStyle = '#e4c0b0'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(420, 552); c.quadraticCurveTo(500, 540, 590, 566); c.stroke();
  // lips (closed), puffing cheek bulge
  const pf = puffAt(t); if (pf > 0) { c.fillStyle = `rgba(255,150,140,${0.35 * pf})`; c.beginPath(); c.ellipse(590, 625, 40 + 28 * pf, 34 + 18 * pf, 0, 0, TAU); c.fill(); }
  c.fillStyle = '#d06070'; c.beginPath(); c.ellipse(620, 612, 14 + 6 * pf, 10, 0.2, 0, TAU); c.fill(); c.beginPath(); c.ellipse(620, 640, 14 + 6 * pf, 10, -0.2, 0, TAU); c.fill();
  c.restore();
}
function drawAirway(c, t) {
  const path = () => { c.beginPath(); PATH.slice(0, 12).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); };
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  path(); c.strokeStyle = 'rgba(255,120,100,0.35)'; c.lineWidth = 46; c.shadowColor = 'rgba(255,110,90,0.8)'; c.shadowBlur = 24; c.stroke(); c.shadowBlur = 0;
  path(); c.strokeStyle = '#d9606a'; c.lineWidth = 38; c.stroke();
  path(); c.strokeStyle = '#250407'; c.lineWidth = 28; c.stroke();
  // soft palate flap: raised blocks the route to the nose, dropped opens it
  const pa = palateAt(t), ang = lerp(-0.9, 0.55, pa); c.save(); c.translate(418, 552); c.rotate(Math.PI + ang); c.fillStyle = '#e07a84'; c.beginPath(); c.ellipse(34, 0, 40, 11, 0, 0, TAU); c.fill(); c.restore();
  // larynx: the vocal folds seen from the side
  const v = vibAt(t), j = v * Math.sin(t * 52) * 3; c.strokeStyle = C.fold; c.lineWidth = 5; c.beginPath(); c.moveTo(316, 812 + j); c.lineTo(334, 816); c.moveTo(356, 812 - j); c.lineTo(338, 816); c.stroke();
  c.restore();
}
function drawAir(c, t) {
  const ph = PH(t), blocked = pinchAt(t) > 0.5, glow = 0.35 + 0.65 * Math.min(1, flowAt(t) + (t > TL.flowOn && t < TL.pinch[1] ? 0.6 : 0) + (t < TL.titleOut ? 0.6 : 0));
  c.save();
  PARTS.forEach((p) => { let s = (p.u + ph) % 1; if (blocked && s > NOSTRIL_S - 0.01) s = NOSTRIL_S - 0.01 - (1 - s) * 0.02; const [x, y] = along(s), fade = s > NOSTRIL_S ? 1 - span(s, NOSTRIL_S, 1) : 1;
    const a = glow * fade * (t < TL.flowOn && !(t < TL.titleOut) ? 0.25 : 1); if (a <= 0.02) return; c.fillStyle = `rgba(191,232,255,${a})`; c.shadowColor = 'rgba(127,211,255,0.9)'; c.shadowBlur = 10; c.beginPath(); c.arc(x + p.off * 0.5, y + p.off * 0.3, p.sz, 0, TAU); c.fill(); });
  c.restore();
}
function drawFingers(c, t) {
  const p = pinchAt(t); if (p <= 0.01) return; c.save(); c.globalAlpha = Math.min(1, p * 1.5);
  const top = lerp(400, 484, p), bot = lerp(640, 560, p);
  [[top, -1], [bot, 1]].forEach(([y, d]) => { c.save(); c.translate(lerp(760, 662, p), y); c.rotate(d * 0.18); c.fillStyle = C.skin; c.shadowColor = 'rgba(0,0,0,0.4)'; c.shadowBlur = 16; rr(c, -10, -26, 150, 52, 26); c.fill(); c.shadowBlur = 0; c.fillStyle = 'rgba(255,235,220,0.8)'; rr(c, -2, d < 0 ? 4 : -22, 34, 18, 9); c.fill(); c.restore(); });
  c.restore();
}
function drawInset(c, t) {
  const p = inn(t, TL.foldLab - 0.2, 0.5) * (1 - span(t, TL.h3Out, TL.h3Out + 0.3)); if (p <= 0) return; const x = 590, y = 820, r = 92;
  c.save(); c.globalAlpha = p; leader(c, 345, 815, x - r + 6, y - 20, 'rgba(255,220,212,0.9)', 2.5, p);
  c.fillStyle = '#250407'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,200,190,0.8)'; c.lineWidth = 3; c.stroke();
  c.save(); c.beginPath(); c.arc(x, y, r - 3, 0, TAU); c.clip(); const v = vibAt(t), open = 0.12 + v * (0.5 + 0.5 * Math.sin(t * 47)) * 0.9;
  c.fillStyle = '#9a3040'; c.fillRect(x - r, y - r, 2 * r, 2 * r);
  [-1, 1].forEach((d) => { c.fillStyle = C.fold; c.beginPath(); c.moveTo(x, y - 62); c.quadraticCurveTo(x + d * (10 + open * 34), y, x + d * (6 + open * 20), y + 64); c.lineTo(x + d * 70, y + 64); c.lineTo(x + d * 46, y - 62); c.closePath(); c.fill(); });
  c.fillStyle = '#0a0102'; c.beginPath(); c.moveTo(x, y - 60); c.quadraticCurveTo(x + (10 + open * 34) - 6, y, x + (6 + open * 20) - 4, y + 62); c.lineTo(x - (6 + open * 20) + 4, y + 62); c.quadraticCurveTo(x - (10 + open * 34) + 6, y, x, y - 60); c.fill(); c.restore();
  txt(c, 'VOCAL FOLDS', x, y + r + 34, { f: MONO(22, 700), c: '#fff', a: 'center', ls: 2 }); txt(c, 'seen from above', x, y + r + 62, { f: MONO(20), c: '#ffd9d0', a: 'center' }); c.restore();
}
function overlay(c, t) {
  c.fillStyle = lg(c, 0, 0, 0, 330, [[0, 'rgba(30,2,5,0.85)'], [1, 'rgba(30,2,5,0)']]); c.fillRect(0, 0, W, 330);
  c.fillStyle = lg(c, 0, 1010, 0, H, [[0, 'rgba(30,2,5,0)'], [0.4, 'rgba(30,2,5,0.8)'], [1, 'rgba(30,2,5,0.9)']]); c.fillRect(0, 1010, W, H - 1010);
  { const o = 1 - span(t, TL.titleOut - 0.3, TL.titleOut); if (o > 0) { c.save(); c.globalAlpha = o; wordLine(c, [['PINCH', TL.title[0]], ['YOUR', TL.title[1]], ['NOSE', TL.title[2]]], 50, 150, HEAD(74), C.ink, t); wordLine(c, [['&', TL.title[3]], ['HUM.', TL.title[3] + 0.15]], 50, 240, HEAD(80), C.accent, t);
    const p = inn(t, TL.sub, 0.4); if (p > 0) chip(c, 'THEN COMMENT IF YOU COULD', 50, 292, { f: MONO(26, 700), bg: 'rgba(120,20,16,0.8)', fg: '#fff', stroke: C.accent, sw: 2, alpha: p, ls: 1 }); c.restore(); } }
  const head = (a, b, t0, tOut) => { const o = 1 - span(t, tOut, tOut + 0.35); if (t < t0 || o <= 0) return; c.save(); c.globalAlpha = o; wordLine(c, a.split(' ').map((w, i) => [w, t0 + i * 0.12]), 50, 132, HEAD(58), C.ink, t); wordLine(c, b.split(' ').map((w, i) => [w, t0 + 0.26 + i * 0.12]), 50, 208, HEAD(72), C.accent, t); c.restore(); };
  head('IT STARTS IN', 'YOUR VOICE BOX', TL.h1, TL.h1Out); head('ONLY ONE', 'WAY OUT', TL.h2, TL.h2Out); head('BLOCK', 'THE EXIT', TL.h3, TL.h3Out); head('THE CHEEK', 'TRICK', TL.h4, TL.h4Out); head('COULD YOU', 'DO IT?', TL.h5, TL.D + 1);
  const lab = (text, sub, x, y, ax, ay, t0, tOut, side = 1, o2 = {}) => { const p = inn(t, t0, 0.55), o = tOut ? 1 - span(t, tOut, tOut + 0.3) : 1; if (p <= 0 || o <= 0) return; c.save(); c.globalAlpha = o;
    if (ax != null) leader(c, ax, ay, x + (side > 0 ? 14 : -14), y + 22, 'rgba(255,220,212,0.9)', 2.5, p);
    chip(c, text, x, y, { f: MONO(26, 700), bg: o2.bg || 'rgba(58,7,11,0.75)', fg: '#fff', stroke: o2.stroke || 'rgba(255,255,255,0.7)', sw: 1.5, a: side > 0 ? 'left' : side < 0 ? 'right' : 'center', alpha: p, ls: 1 });
    if (sub) txt(c, sub, side > 0 ? x + 4 : side < 0 ? x - 4 : x, y + 86, { f: MONO(23), c: '#ffd9d0', a: side > 0 ? 'left' : side < 0 ? 'right' : 'center', alpha: p, st: 'rgba(40,4,8,0.75)', sw: 6 }); c.restore(); };
  lab('VOICE BOX', 'air from your lungs', 40, 860, 330, 815, TL.larynx, TL.h1Out, 1);
  { const p = inn(t, TL.rate, 0.4) * (1 - span(t, TL.h1Out, TL.h1Out + 0.3)); if (p > 0) chip(c, 'BUZZ: 100+ TIMES / SEC', 40, 360, { f: MONO(28, 700), bg: 'rgba(15,55,95,0.85)', fg: '#fff', stroke: C.air, sw: 2, alpha: p, ls: 1 }); }
  lab('MOUTH: CLOSED', null, 700, 680, 628, 626, TL.mouth, TL.h2Out, -1);
  lab('SOFT PALATE', 'drops to open the nose', 40, 360, 430, 560, TL.palate[0], TL.h2Out, 1);
  lab('OUT THROUGH YOUR NOSE', null, 700, 380, 650, 520, TL.nose, TL.h2Out, -1, { stroke: C.air });
  lab('EXIT BLOCKED', null, 700, 380, 655, 522, TL.blocked, TL.h3Out, -1, { stroke: '#ff5a4a', bg: 'rgba(120,10,16,0.8)' });
  { const p = inn(t, TL.stop, 0.4) * (1 - span(t, TL.h3Out, TL.h3Out + 0.3)); if (p > 0) chip(c, 'NO AIRFLOW = NO BUZZ', 40, 360, { f: MONO(28, 700), bg: 'rgba(120,10,16,0.85)', fg: '#fff', stroke: '#ff5a4a', sw: 2, alpha: p, ls: 1 }); }
  lab('PUFFED CHEEKS', 'a tiny bit of room for air', 700, 720, 640, 640, TL.puff[0] + 0.1, TL.silence, -1);
  { const p = inn(t, TL.silence, 0.3) * (1 - span(t, TL.h4Out, TL.h4Out + 0.3)); if (p > 0) txt(c, 'SILENCE.', W / 2, 400, { f: HEAD(110), c: '#fff', a: 'center', alpha: p, glow: 'rgba(255,255,255,0.4)', gb: 30 }); }
  { const p0 = inn(t, TL.yes, 0.4), p1 = inn(t, TL.no, 0.4); if (p0 > 0) { c.save(); c.globalAlpha = p0; c.translate(0, (1 - p0) * 30); chip(c, 'YES', 200, 300, { f: HEAD(80), bg: 'rgba(120,20,16,0.88)', fg: '#fff', stroke: C.accent, sw: 3, a: 'center', ls: 2 }); c.restore();
    c.save(); c.globalAlpha = p1; c.translate(0, (1 - p1) * 30); chip(c, 'NO', 520, 300, { f: HEAD(80), bg: 'rgba(15,55,95,0.88)', fg: '#fff', stroke: C.air, sw: 3, a: 'center', ls: 2 }); c.restore(); } }
  // HUD: the hum, as a live waveform
  { const p = inn(t, 0.2, 0.4); c.save(); c.globalAlpha = p; const v = vibAt(t), on = v > 0.05;
    txt(c, 'YOUR HUM', 54, 1072, { f: MONO(24, 700), c: '#ffc2b8', ls: 3 }); txt(c, on ? 'humming' : pinchAt(t) > 0.5 ? 'blocked' : 'quiet', 666, 1072, { f: MONO(24, 700), c: on ? C.air : pinchAt(t) > 0.5 ? '#ff8f7d' : '#ffd9d0', a: 'right', ls: 2 });
    c.strokeStyle = on ? C.air : 'rgba(255,255,255,0.4)'; c.lineWidth = 4; c.shadowColor = C.air; c.shadowBlur = on ? 14 : 0; c.beginPath();
    for (let i = 0; i <= 120; i++) { const x = 54 + i / 120 * 612, u = i / 120, y = 1150 + v * 46 * Math.sin(u * 38 + t * 30) * (0.6 + 0.4 * Math.sin(u * 7 - t * 4)) * Math.sin(Math.PI * u); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.restore(); }
}
function explainer(ctx, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
  fillAll(ctx, C.bg);
  // soft drifting background glow, so the frame never feels static
  ctx.save(); BLOBS.forEach((b) => { const y = (b.y - t * b.sp * 40 + 1400) % 1400 - 60, x = b.x + Math.sin(t * 0.3 + b.ph) * 20; ctx.fillStyle = rg(ctx, x, y, 0, b.r, [[0, 'rgba(201,29,44,0.28)'], [1, 'rgba(201,29,44,0)']]); ctx.fillRect(x - b.r, y - b.r, b.r * 2, b.r * 2); }); ctx.restore();
  const z = 1 + 0.03 * Math.sin(t * 0.25) + punch(t, [TL.pinch[0] + 0.2, TL.hookPinch[0] + 0.2], 0.03, 0.4) - 1, zoom = 1 + 0.06 * ez.inout3(span(t, TL.h1, TL.h1 + 1)) * (1 - ez.inout3(span(t, TL.h2, TL.h2 + 1)));
  ctx.save(); shake(ctx, t, [TL.pinch[0] + 0.2], 10, 0.3); cam(ctx, W / 2, 680, z * zoom); drawHead(ctx, t); drawAirway(ctx, t); drawAir(ctx, t); drawFingers(ctx, t); ctx.restore();
  drawInset(ctx, t);
  ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, W * 0.6, H * 0.42, 20, H * 0.5, [[0, 'rgba(255,110,80,0.14)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
  { const d = 0.55 * span(t, TL.silence, TL.silence + 0.3) * (1 - span(t, TL.h5 - 0.2, TL.h5 + 0.4)); if (d > 0) { ctx.fillStyle = `rgba(10,1,2,${d})`; ctx.fillRect(0, 0, W, H); } }
  vignette(ctx, 0.6, 0.25, 0.75);
  overlay(ctx, t); grain(ctx, t, 0.04);
}

// =================================== SOUND SCORE ===================================
// Warm and close: a soft pad and pulse, a real synthesized hum whenever air flows, a breathy airflow hiss, a squeak and thud when the nose is pinched,
// the hum cutting dead, a strained little cheek-puff hum, a true drop to silence, then two stingers for YES / NO.
function hum(k, t0, t1, g) { const d = t1 - t0; if (d <= 0.05) return; k.voice(t0, { type: 'triangle', f: 'C3', dur: d, gain: 0.09 * g, a: 0.06, filter: 'lowpass', ff: 900, soft: true }); k.voice(t0, { type: 'sine', f: 'C4', dur: d, gain: 0.035 * g, a: 0.06, soft: true }); k.hiss(t0, { color: 'pink', dur: d, filter: 'lowpass', ff: 700, gain: 0.03 * g, a: 0.1 }); }
function scoreSound(k) {
  const vo = !!k.vo; k = gainKit(k, 2.0);
  padBed(k, 0, TL.silence - 0.1, { bpm: 76, chords: [['C3', 'G3', 'E4'], ['A2', 'E3', 'C4'], ['F2', 'C3', 'A3'], ['G2', 'D3', 'B3']], cut: 900, gain: 0.8 });
  padBed(k, TL.h5 - 0.1, TL.D, { bpm: 76, chords: [['C3', 'G3', 'E4'], ['F3', 'C4', 'A4']], cut: 1400, gain: 0.8 });
  const beat = 60 / 76; for (let t = 0.05; t < TL.D - 0.3; t += beat) { if (t > TL.silence - 0.2 && t < TL.h5) continue; k.voice(t, { f: [[0, 80], [0.07, 44]], dur: 0.17, gain: vo ? 0.15 : 0.35 }); }
  TL.title.forEach((t) => SND.tick1(k, t, 0, 0.8)); SND.tick1(k, TL.sub, 0, 0.6);
  hum(k, TL.hookHum[0], TL.hookPinch[0] + 0.15, 1.3); SND.tap(k, TL.hookPinch[0] + 0.15, 0.3, 0.8, 500); SND.thud(k, TL.hookPinch[0] + 0.2, 0.4);
  [TL.h1, TL.h2, TL.h3, TL.h4, TL.h5].forEach((t) => SND.tick1(k, t, 0, 0.7));
  SND.tick1(k, TL.larynx, -0.4); hum(k, TL.flowOn, TL.pinch[0] + 0.2, vo ? 0.55 : 1); k.hiss(TL.flowOn, { color: 'pink', dur: TL.pinch[0] - TL.flowOn, filter: 'bandpass', ff: 1800, q: 0.6, gain: 0.025, a: 0.5 });
  SND.tick1(k, TL.foldLab, 0.4); SND.tick1(k, TL.rate, 0, 0.8); SND.tick1(k, TL.mouth, 0.4);
  k.voice(TL.palate[0], { f: [[0, 520], [1.1, 300]], dur: 1.2, gain: 0.05, a: 0.05, filter: 'lowpass', ff: 1200, soft: true }); k.play('whoosh', TL.nose, { dur: 1.0, gain: 0.25, top: 2000, dir: 1, soft: true });
  SND.tap(k, TL.pinch[0] + 0.2, 0.3, 1, 500); SND.thud(k, TL.pinch[0] + 0.25, 0.6); SND.beep(k, TL.blocked, 220, 0.2, 1);
  SND.tick1(k, TL.stop, 0, 0.8); SND.tick1(k, TL.freeze, 0, 0.6);
  hum(k, TL.puff[0], TL.puff[1] - 0.2, vo ? 0.45 : 0.8); k.voice(TL.puff[0], { f: [[0, 300], [1.2, 520]], dur: 1.2, gain: 0.03, a: 0.1, filter: 'lowpass', ff: 1200, soft: true });
  SND.swipe(k, TL.yes, -0.3, 1); SND.swipe(k, TL.no, 0.3, 1); k.play('shimmer', TL.no + 0.3, { gain: 0.7 });
}
