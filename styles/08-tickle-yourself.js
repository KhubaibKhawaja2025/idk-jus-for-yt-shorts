// =====================================================================================================
// STYLE: Bio Glow
// Inside the body: glowing tissue on deep red, travelling nerve signals, labels on leader lines.
// Topic: "Try to tickle yourself" (unpredictable touch hits full strength; the cerebellum predicts your own touch and cancels it; robots with a delay).
// =====================================================================================================
const C = { bg: '#3a070b', ink: '#ffffff', accent: '#ff8f7d', sense: '#bfe8ff', pred: '#ffb45a', skin: '#e8b08a', other: '#7fd3ff', brain: '#e88a94' };
const HEAD = (px) => `700 ${px}px "Space Grotesk", system-ui, sans-serif`, MONO = (px, w = 500) => `${w} ${px}px "JetBrains Mono", ui-monospace, monospace`;

// ---------- the timeline, set from the narration ----------
// Narration lines start at 0.25, 4.68, 10.62, 17.25, 22.31 and 29.59 s.
const TL = {
  D: 34,
  title: [0.25, 0.45, 0.7], selfTry: [1.75, 4.2], sub: 2.77, titleOut: 4.5,
  h1: 4.68, other: [4.9, 10.3], noPredict: 6.34, full: 8.62, h1Out: 10.45,
  h2: 10.62, you: [10.7, 29.5], motor: 11.0, cereb: 14.0, predict: 14.8, h2Out: 17.05,
  h3: 17.25, scope: 17.4, cancel: 18.3, barely: 19.85, h3Out: 22.1,
  h4: 22.31, robots: 22.6, delay: [24.81, 27.47], more: 27.79, h4Out: 29.4,
  h5: 29.59, yes: 30.85, no: 31.2,
};
const felt = (t) => {
  if (t < TL.h1) return 0.15 * Math.sin(Math.PI * span(t, TL.selfTry[0], TL.selfTry[1]));
  if (t < TL.h2) return ez.out3(span(t, TL.other[0] + 0.5, TL.full)) * (1 - span(t, TL.h1Out, TL.h2 + 0.3)) * (0.92 + 0.08 * Math.sin(t * 13));
  if (t < TL.h4) return lerp(lerp(0.45, 0.28, predAt(t)), 0.1, ez.inout3(span(t, TL.cancel - 0.4, TL.barely + 0.3))) * (0.9 + 0.1 * Math.sin(t * 9)) * ez.out3(span(t, TL.h2 + 0.2, TL.h2 + 0.8));
  if (t < TL.h5) return lerp(0.1, 0.7, ez.inout3(span(t, TL.delay[0], TL.more + 0.3))) * (0.92 + 0.08 * Math.sin(t * 11));
  return 0.12;
};
const delayMs = (t) => Math.round(200 * ez.inout3(span(t, TL.delay[0], TL.delay[1])));
const predAt = (t) => span(t, TL.cereb - 0.3, TL.predict) * (1 - span(t, TL.h4, TL.h4 + 0.4)) + (t < TL.h1 ? 0.8 * Math.sin(Math.PI * span(t, TL.selfTry[0], TL.selfTry[1])) : 0);
const isYou = (t) => t < TL.h1 || t >= TL.you[0];
const handOn = (t) => (t < TL.h1 ? Math.sin(Math.PI * span(t, TL.selfTry[0] - 0.4, TL.selfTry[1] + 0.2)) > 0.05 : t < TL.h4 + 0.2 ? 1 : 0) ? 1 : 0;

// paths: sensory nerve from the arm up to the brain, motor command from the brain down to the hand, and its copy to the cerebellum
const SENS = [[430, 900], [452, 850], [430, 790], [370, 745], [338, 712]];
const MOTOR = [[455, 470], [520, 520], [560, 610], [575, 700], [580, 790]];
const COPY = [[525, 535], [450, 600], [360, 640], [292, 640]];
function poly(P) { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return (s) => { const d = L[L.length - 1] * clamp(s, 0, 1); let i = 1; while (i < L.length - 1 && L[i] < d) i++; const u = (d - L[i - 1]) / (L[i] - L[i - 1]); return [lerp(P[i - 1][0], P[i][0], u), lerp(P[i - 1][1], P[i][1], u)]; }; }
const S = poly(SENS), M = poly(MOTOR), CP = poly(COPY);
function strokePath(c, P, col, w, a) { c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.shadowColor = col; c.shadowBlur = 12; c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.restore(); }
function pulses(c, fn, t, rate, col, a, n = 6, fadeTop = 0) { if (a <= 0.02) return; c.save(); for (let i = 0; i < n; i++) { const s = ((t * rate + i / n) % 1), [x, y] = fn(s); const k = fadeTop > 0 ? 1 - fadeTop * span(s, 0.55, 0.95) : 1; c.globalAlpha = a * k; c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 16; c.beginPath(); c.arc(x, y, 7, 0, TAU); c.fill(); } c.restore(); }

function drawBrain(c, t) {
  const f = felt(t), pr = predAt(t);
  c.save();
  // cerebrum
  c.fillStyle = rg(c, 380, 500, 20, 230, [[0, '#f0a0a8'], [1, '#b04a58']]); c.shadowColor = `rgba(255,${Math.round(lerp(140, 230, f))},${Math.round(lerp(120, 255, f))},${0.4 + 0.5 * f})`; c.shadowBlur = 30 + 50 * f;
  c.beginPath(); c.moveTo(200, 560); c.bezierCurveTo(170, 430, 280, 350, 390, 352); c.bezierCurveTo(520, 352, 585, 430, 570, 530); c.bezierCurveTo(560, 600, 480, 630, 400, 620); c.bezierCurveTo(330, 612, 270, 610, 230, 600); c.closePath(); c.fill(); c.shadowBlur = 0;
  c.strokeStyle = 'rgba(120,30,45,0.55)'; c.lineWidth = 4; c.lineCap = 'round';
  [[250, 430, 310, 470, 280, 520], [330, 380, 360, 440, 330, 500], [410, 375, 430, 450, 400, 520], [480, 400, 500, 470, 470, 540], [530, 460, 520, 520, 540, 570], [260, 560, 320, 540, 380, 575], [420, 570, 470, 560, 520, 590]].forEach(([a, b, cx, cy, d, e]) => { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(cx, cy, d, e); c.stroke(); });
  // flash when a tickle hits full strength
  if (f > 0.3) { c.globalCompositeOperation = 'screen'; c.fillStyle = rg(c, 390, 480, 10, 240, [[0, `rgba(191,232,255,${0.5 * f * (0.7 + 0.3 * Math.sin(t * 14))})`], [1, 'rgba(0,0,0,0)']]); c.fillRect(140, 240, 500, 480); c.globalCompositeOperation = 'source-over'; }
  // brainstem
  c.fillStyle = '#c86a76'; rr(c, 312, 600, 44, 120, 20); c.fill();
  // cerebellum, glowing amber while it predicts
  c.save(); c.translate(262, 640); c.fillStyle = `rgb(${Math.round(lerp(200, 255, pr))},${Math.round(lerp(110, 180, pr))},${Math.round(lerp(120, 90, pr))})`; c.shadowColor = `rgba(255,180,90,${0.9 * pr})`; c.shadowBlur = 50 * pr; c.beginPath(); c.ellipse(0, 0, 68, 44, -0.15, 0, TAU); c.fill(); c.shadowBlur = 0;
  c.strokeStyle = 'rgba(110,40,30,0.55)'; c.lineWidth = 3; for (let i = -3; i <= 3; i++) { c.beginPath(); c.ellipse(0, i * 10, 60 - Math.abs(i) * 6, 6, -0.15, 0, Math.PI); c.stroke(); } c.restore();
  c.restore();
}
function drawArm(c, t) {
  c.save(); c.fillStyle = lg(c, 0, 870, 0, 950, [[0, '#f2c29e'], [1, '#c98a66']]); c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 20; rr(c, 40, 880, 640, 70, 35); c.fill(); c.shadowBlur = 0;
  const f = felt(t); for (let i = 0; i < 11; i++) { const x = 300 + i * 26, y = 905 + (i % 2) * 14; c.fillStyle = `rgba(191,232,255,${0.25 + 0.75 * f * (0.6 + 0.4 * Math.sin(t * 17 + i))})`; c.shadowColor = C.sense; c.shadowBlur = 14 * f; c.beginPath(); c.arc(x, y, 5, 0, TAU); c.fill(); }
  c.restore();
}
function drawHand(c, t, you, a) {
  if (a <= 0.01) return; const wig = Math.sin(t * 18) * 0.12; c.save(); c.globalAlpha = a; c.translate(590, 800); c.rotate(0.5);
  const col = you ? C.skin : '#9fd0ec', rim = you ? C.accent : C.other;
  c.fillStyle = col; c.strokeStyle = rim; c.lineWidth = 4; c.shadowColor = rim; c.shadowBlur = 18; rr(c, -46, -120, 92, 110, 30); c.fill(); c.stroke(); c.shadowBlur = 0;
  for (let i = 0; i < 4; i++) { c.save(); c.translate(-33 + i * 22, -14); c.rotate(wig * (i % 2 ? 1 : -1)); rr(c, -9, 0, 18, 58 - Math.abs(i - 1.5) * 6, 9); c.fillStyle = col; c.fill(); c.stroke(); c.restore(); }
  c.restore();
}
function overlay(c, t) {
  c.fillStyle = lg(c, 0, 0, 0, 330, [[0, 'rgba(30,2,5,0.85)'], [1, 'rgba(30,2,5,0)']]); c.fillRect(0, 0, W, 330);
  c.fillStyle = lg(c, 0, 1000, 0, H, [[0, 'rgba(30,2,5,0)'], [0.4, 'rgba(30,2,5,0.8)'], [1, 'rgba(30,2,5,0.9)']]); c.fillRect(0, 1000, W, H - 1000);
  { const o = 1 - span(t, TL.titleOut - 0.3, TL.titleOut); if (o > 0) { c.save(); c.globalAlpha = o; wordLine(c, [['TRY', TL.title[0]], ['TO', TL.title[1]], ['TICKLE', TL.title[2]]], 50, 150, HEAD(80), C.ink, t); wordLine(c, [['YOURSELF.', TL.title[2] + 0.3]], 50, 240, HEAD(80), C.accent, t);
    const p = inn(t, TL.sub, 0.4); if (p > 0) chip(c, 'THEN COMMENT IF IT WORKED', 50, 292, { f: MONO(26, 700), bg: 'rgba(120,20,16,0.8)', fg: '#fff', stroke: C.accent, sw: 2, alpha: p, ls: 1 }); c.restore(); } }
  const head = (a, b, t0, tOut) => { const o = 1 - span(t, tOut, tOut + 0.35); if (t < t0 || o <= 0) return; c.save(); c.globalAlpha = o; wordLine(c, a.split(' ').map((w, i) => [w, t0 + i * 0.12]), 50, 132, HEAD(58), C.ink, t); wordLine(c, b.split(' ').map((w, i) => [w, t0 + 0.26 + i * 0.12]), 50, 208, HEAD(72), C.accent, t); c.restore(); };
  head('SOMEONE', 'ELSE: FULL HIT', TL.h1, TL.h1Out); head('YOU: YOUR BRAIN', 'SEES IT COMING', TL.h2, TL.h2Out); head('THE TICKLE', 'GETS CANCELLED', TL.h3, TL.h3Out); head('HACK IT', 'WITH ROBOTS', TL.h4, TL.h4Out); head('DID IT', 'WORK?', TL.h5, TL.D + 1);
  const lab = (text, sub, x, y, ax, ay, t0, tOut, side = 1, o2 = {}) => { const p = inn(t, t0, 0.55), o = tOut ? 1 - span(t, tOut, tOut + 0.3) : 1; if (p <= 0 || o <= 0) return; c.save(); c.globalAlpha = o;
    if (ax != null) leader(c, ax, ay, x + (side > 0 ? 14 : -14), y + 22, 'rgba(255,220,212,0.9)', 2.5, p);
    chip(c, text, x, y, { f: MONO(26, 700), bg: o2.bg || 'rgba(58,7,11,0.78)', fg: '#fff', stroke: o2.stroke || 'rgba(255,255,255,0.7)', sw: 1.5, a: side > 0 ? 'left' : side < 0 ? 'right' : 'center', alpha: p, ls: 1 });
    if (sub) txt(c, sub, side > 0 ? x + 4 : side < 0 ? x - 4 : x, y + 86, { f: MONO(23), c: '#ffd9d0', a: side > 0 ? 'left' : side < 0 ? 'right' : 'center', alpha: p, st: 'rgba(40,4,8,0.75)', sw: 6 }); c.restore(); };
  lab('SOMEONE ELSE', 'touch you can\'t predict', 690, 560, 610, 690, TL.other[0] + 0.2, TL.h1Out, -1, { stroke: C.other });
  { const p = inn(t, TL.full, 0.3) * (1 - span(t, TL.h1Out, TL.h1Out + 0.3)); if (p > 0) chip(c, 'FULL STRENGTH', 40, 300, { f: MONO(30, 700), bg: 'rgba(15,55,95,0.88)', fg: '#fff', stroke: C.sense, sw: 2, alpha: p, ls: 2 }); }
  lab('YOUR OWN HAND', null, 690, 560, 610, 690, TL.h2 + 0.1, TL.cereb - 0.2, -1, { stroke: C.accent });
  lab('CEREBELLUM', 'predicts what you\'ll feel', 30, 740, 230, 660, TL.cereb, TL.h2Out, 1, { stroke: C.pred });
  { const p = inn(t, TL.motor + 0.4, 0.4) * (1 - span(t, TL.cereb - 0.3, TL.cereb)); if (p > 0) chip(c, 'MOVE COMMAND', 690, 300, { f: MONO(24, 700), bg: 'rgba(58,7,11,0.8)', fg: '#fff', stroke: C.accent, sw: 1.5, a: 'right', alpha: p, ls: 1 }); }
  // scope: touch + prediction = almost nothing
  { const o = 1 - span(t, TL.h3Out, TL.h3Out + 0.35); if (t > TL.scope && o > 0) { c.save(); c.globalAlpha = o; const p = inn(t, TL.scope, 0.4);
    const rows = [['TOUCH SIGNAL', C.sense, 1, 0], ['PREDICTION', C.pred, -1, TL.cancel - 0.6], ['WHAT YOU FEEL', '#ffffff', 0, TL.cancel]];
    rows.forEach(([name, col, sg, t0], r) => { const y0 = 420 + r * 150, a = r === 0 ? p : inn(t, t0, 0.4); if (a <= 0) return; c.save(); c.globalAlpha *= a;
      c.fillStyle = 'rgba(25,3,6,0.82)'; rr(c, 40, y0 - 60, 640, 120, 20); c.fill(); c.strokeStyle = 'rgba(255,255,255,0.15)'; c.lineWidth = 2; c.stroke();
      txt(c, name, 60, y0 - 28, { f: MONO(22, 700), c: col, ls: 2 });
      const amp = r === 2 ? lerp(38, 4, ez.inout3(span(t, TL.cancel, TL.barely + 0.2))) : 38;
      c.strokeStyle = col; c.lineWidth = 4; c.shadowColor = col; c.shadowBlur = 10; c.beginPath(); for (let i = 0; i <= 100; i++) { const x = 60 + i * 6, u = i / 100, w = Math.sin(u * 24 - t * 6) * Math.sin(Math.PI * u); const y = y0 + 18 + (r === 1 ? -1 : 1) * amp * w; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.restore(); });
    txt(c, '+', 360, 565, { f: HEAD(44), c: '#fff', a: 'center', alpha: inn(t, TL.cancel - 0.6, 0.3) }); txt(c, '=', 360, 715, { f: HEAD(44), c: '#fff', a: 'center', alpha: inn(t, TL.cancel, 0.3) });
    c.restore(); } }
  // robots with a delay
  { const o = 1 - span(t, TL.h4Out, TL.h4Out + 0.35); if (t > TL.robots && o > 0) { c.save(); c.globalAlpha = o * inn(t, TL.robots, 0.45);
    c.fillStyle = 'rgba(25,3,6,0.85)'; rr(c, 40, 330, 640, 460, 26); c.fill(); c.strokeStyle = 'rgba(255,255,255,0.15)'; c.lineWidth = 2; c.stroke();
    const arm = (x, y, ang, col) => { c.save(); c.translate(x, y); c.fillStyle = '#5a6a78'; rr(c, -40, 60, 80, 34, 8); c.fill(); c.strokeStyle = col; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 60); c.lineTo(Math.sin(ang) * 70, 60 - Math.cos(ang) * 70); c.lineTo(Math.sin(ang) * 70 + 60, 60 - Math.cos(ang) * 70 - 10); c.stroke(); c.fillStyle = '#cfd8e0'; c.beginPath(); c.arc(0, 60, 12, 0, TAU); c.arc(Math.sin(ang) * 70, 60 - Math.cos(ang) * 70, 10, 0, TAU); c.fill(); c.restore(); };
    const lag = delayMs(t) / 1000, m1 = 0.5 * Math.sin(t * 5), m2 = 0.5 * Math.sin((t - lag * 4) * 5);
    arm(180, 470, m1, C.accent); arm(520, 470, m2, C.other);
    txt(c, 'YOUR MOVE', 180, 610, { f: MONO(22, 700), c: C.accent, a: 'center', ls: 2 }); txt(c, 'THE TOUCH', 520, 610, { f: MONO(22, 700), c: C.other, a: 'center', ls: 2 });
    c.strokeStyle = 'rgba(255,255,255,0.6)'; c.setLineDash([10, 10]); c.lineWidth = 3; c.beginPath(); c.moveTo(250, 500); c.lineTo(450, 500); c.stroke(); c.setLineDash([]);
    txt(c, 'DELAY', 360, 680, { f: MONO(24, 700), c: '#ffd9c0', a: 'center', ls: 3 }); txt(c, `${delayMs(t)} ms`, 360, 750, { f: HEAD(64), c: '#fff', a: 'center', glow: 'rgba(127,211,255,0.7)', gb: 20 });
    c.restore(); } }
  { const p0 = inn(t, TL.yes, 0.4), p1 = inn(t, TL.no, 0.4); if (p0 > 0) { c.save(); c.globalAlpha = p0; c.translate(0, (1 - p0) * 30); chip(c, 'YES', 200, 300, { f: HEAD(80), bg: 'rgba(120,20,16,0.88)', fg: '#fff', stroke: C.accent, sw: 3, a: 'center', ls: 2 }); c.restore();
    c.save(); c.globalAlpha = p1; c.translate(0, (1 - p1) * 30); chip(c, 'NO', 520, 300, { f: HEAD(80), bg: 'rgba(15,55,95,0.88)', fg: '#fff', stroke: C.other, sw: 3, a: 'center', ls: 2 }); c.restore(); } }
  // HUD: how tickly it feels
  { const p = inn(t, 0.3, 0.4); c.save(); c.globalAlpha = p; const v = clamp(felt(t), 0, 1);
    txt(c, 'TICKLE FELT', 54, 1062, { f: MONO(24, 700), c: '#ffc2b8', ls: 3 }); txt(c, `${Math.round(v * 100)}%`, 50, 1180, { f: HEAD(124), c: '#fff', glow: 'rgba(191,232,255,0.8)', gb: 30 });
    c.fillStyle = 'rgba(255,255,255,0.15)'; rr(c, 380, 1130, 290, 26, 13); c.fill(); c.fillStyle = v > 0.6 ? C.sense : C.accent; rr(c, 380, 1130, Math.max(26, 290 * v), 26, 13); c.fill();
    txt(c, v > 0.6 ? 'ticklish!' : v > 0.3 ? 'a bit' : 'barely', 380, 1104, { f: MONO(24, 700), c: v > 0.6 ? C.sense : '#ffd9c0' }); c.restore(); }
}
function explainer(ctx, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
  fillAll(ctx, C.bg);
  ctx.save(); for (let i = 0; i < 12; i++) { const r = 40 + (i * 37) % 70, x = (i * 173) % 720 + Math.sin(t * 0.3 + i) * 20, y = ((i * 311) % 1400 - t * (8 + i * 2) + 1400) % 1400 - 60; ctx.fillStyle = rg(ctx, x, y, 0, r, [[0, 'rgba(201,29,44,0.28)'], [1, 'rgba(201,29,44,0)']]); ctx.fillRect(x - r, y - r, 2 * r, 2 * r); } ctx.restore();
  const z = 1 + 0.025 * Math.sin(t * 0.25) + (punch(t, [TL.full, TL.cancel, TL.more], 0.03, 0.4) - 1);
  ctx.save(); cam(ctx, W / 2, 640, z);
  drawArm(ctx, t);
  const f = felt(t), you = isYou(t), handA = t < TL.h1 ? Math.min(1, Math.sin(Math.PI * span(t, TL.selfTry[0] - 0.5, TL.selfTry[1] + 0.3)) * 2) : inn(t, TL.other[0], 0.4) * (1 - span(t, TL.h4 - 0.2, TL.h4 + 0.2)) * (t > TL.h1Out && t < TL.h2 ? 0 : 1);
  strokePath(ctx, SENS, C.sense, 6, 0.35 + 0.4 * f); pulses(ctx, S, t, 0.9, C.sense, (t < TL.h1 ? 0.5 : 0.25 + 0.75 * Math.max(f, t > TL.h2 && t < TL.h4 ? 0.6 : 0)) * (handA > 0.1 ? 1 : 0.2), 6, t > TL.cancel - 0.3 && t < TL.h4 ? 0.85 : 0);
  if (you) { const ma = handA * (t < TL.h1 ? 0.8 : inn(t, TL.motor, 0.4)); strokePath(ctx, MOTOR, C.accent, 6, 0.2 + 0.5 * ma); pulses(ctx, M, t, 0.8, C.accent, ma, 5);
    const pa = predAt(t); strokePath(ctx, COPY, C.pred, 6, 0.15 + 0.6 * pa); pulses(ctx, CP, t, 0.9, C.pred, pa, 4); }
  drawBrain(ctx, t); drawHand(ctx, t, you, handA);
  ctx.restore();
  ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, W * 0.55, H * 0.42, 20, H * 0.5, [[0, 'rgba(255,110,80,0.14)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
  { const d = 0.5 * Math.max(span(t, TL.scope - 0.2, TL.scope + 0.3) * (1 - span(t, TL.h3Out, TL.h3Out + 0.3)), span(t, TL.robots - 0.2, TL.robots + 0.3) * (1 - span(t, TL.h4Out, TL.h4Out + 0.3))); if (d > 0) { ctx.fillStyle = `rgba(20,2,4,${d})`; ctx.fillRect(0, 0, W, H); } }
  vignette(ctx, 0.6, 0.25, 0.75);
  overlay(ctx, t); grain(ctx, t, 0.04);
}

// =================================== SOUND SCORE ===================================
// Light and giggly: a bouncy pad and soft pulse, fluttery high trills while a tickle lands (strong for someone else, faint for you),
// an amber "ping" as the cerebellum predicts, a soft cancelling whoosh, mechanical servo whirs for the robots, two stingers for YES / NO.
function trill(k, t0, d, g) { for (let t = t0; t < t0 + d; t += 0.11) k.voice(t, { f: ['E6', 'G6', 'A6', 'C7'][Math.floor((t - t0) / 0.11) % 4], dur: 0.09, gain: 0.035 * g, a: 0.005, soft: true }); }
function scoreSound(k) {
  const vo = !!k.vo; k = gainKit(k, 2.0);
  padBed(k, 0, TL.D, { bpm: 88, chords: [['D3', 'A3', 'F#4'], ['B2', 'F#3', 'D4'], ['G2', 'D3', 'B3'], ['A2', 'E3', 'C#4']], cut: 1100, gain: 0.8 });
  const beat = 60 / 88; for (let t = 0.05; t < TL.D - 0.3; t += beat) k.voice(t, { f: [[0, 90], [0.06, 50]], dur: 0.14, gain: vo ? 0.12 : 0.3 });
  TL.title.forEach((t) => SND.tick1(k, t, 0, 0.8)); SND.tick1(k, TL.sub, 0, 0.6);
  trill(k, TL.selfTry[0], TL.selfTry[1] - TL.selfTry[0], 0.35);
  [TL.h1, TL.h2, TL.h3, TL.h4, TL.h5].forEach((t) => SND.tick1(k, t, 0, 0.7));
  trill(k, TL.other[0] + 0.4, TL.other[1] - TL.other[0] - 0.6, vo ? 0.8 : 1.3); SND.chord(k, TL.full, ['D5', 'F#5', 'A5'], 0.8, 1.2);
  SND.tick1(k, TL.motor, 0.3); k.play('pop', TL.cereb, { f: 660, gain: 0.35, soft: true }); SND.chime(k, TL.predict, -0.3, 0.7, ['A5', 'E6']);
  SND.tick1(k, TL.scope, 0); k.play('whoosh', TL.cancel, { dur: 1.2, gain: 0.3, top: 1500, dir: -1, soft: true }); trill(k, TL.h3 + 0.2, 1.8, 0.4);
  for (let t = TL.robots; t < TL.h4Out - 0.3; t += 0.9) k.voice(t, { type: 'sawtooth', f: [[0, 180], [0.35, 260], [0.6, 180]], dur: 0.6, gain: 0.025, filter: 'lowpass', ff: 900, soft: true });
  trill(k, TL.delay[0] + 0.5, TL.h4Out - TL.delay[0] - 0.8, vo ? 0.6 : 1); SND.chord(k, TL.more, ['D5', 'F#5', 'A5'], 0.7, 1.2);
  SND.swipe(k, TL.yes, -0.3, 1); SND.swipe(k, TL.no, 0.3, 1); k.play('shimmer', TL.no + 0.3, { gain: 0.7 });
}
