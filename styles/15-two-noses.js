// =====================================================================================================
// STYLE: Bio Glow
// Inside the body: glowing tissue on deep red, labels on leader lines, a live HUD.
// Topic: "Do you feel two noses?" (Aristotle's illusion: cross the middle finger over the index finger, close your eyes and
// rub your nose tip in the gap; most people feel two nose tips. Aristotle recorded it in the 4th century BC. Crossing puts
// the fingers' outer edges facing each other; those edges are normally never touched by one object, so the brain, which
// does not take the crossed posture into account, reports two objects. People born blind feel it too.)
// =====================================================================================================
const C = { bg: '#3a070b', ink: '#ffffff', accent: '#ff8f7d', L: '#7fd3ff', R: '#ffb45a', bad: '#ff4d5e', ok: '#9ff0c0', edge: '#ff6f8f' };
const HEAD = (px) => `700 ${px}px "Space Grotesk", system-ui, sans-serif`, MONO = (px, w = 500) => `${w} ${px}px "JetBrains Mono", ui-monospace, monospace`;

// ---------- the timeline, set from the narration ----------
// Narration lines start at 0.25, 6.84, 11.61, 17.48, 21.97, 27.12 and 29.65 s.
const TL = {
  D: 34.8,
  title: [0.25, 0.5, 0.95, 1.2], handIn: 0.3, cross: [0.8, 1.6], eyes: 1.75, touch: 2.5, two: 3.57, ask: 4.61, titleOut: 6.55,
  h1: 6.84, fingers: 7.2, rub: 9.16, h1Out: 11.3,
  h2: 11.61, split: 12.2, aris: 13.95, h2Out: 17.1,
  h3: 17.48, swap: [18.3, 19.2], edges: 19.38, h3Out: 21.65,
  h4: 21.97, normal: 22.3, brain2: 24.57, h4Out: 26.85,
  h5: 27.12, blind: 27.4, h5Out: 29.35,
  h6: 29.65, yes: 32.07, no: 32.57,
};
const NX = 392, NY = 640, TH = 0.591, CT = Math.cos(TH), ST = Math.sin(TH), FW = 40;
const sceneB = (t) => inn(t, 17.2, 0.5) * (1 - span(t, 29.3, 29.8));
const zoomA = (t) => 1 + 0.35 * ez.inout3(span(t, 6.9, 7.8)) * (1 - ez.inout3(span(t, 11.2, 12.0)));
const toWorld = (lx, ly) => [NX + CT * lx - ST * ly, NY + ST * lx + CT * ly];
const onScreen = (t, x, y) => { const z = zoomA(t); return [360 + z * (x - 360), 700 + z * (y - 700)]; };
const crossU = (t) => ez.inout3(span(t, TL.cross[0], TL.cross[1]));
const eyesShut = (t) => inn(t, TL.eyes, 0.3);
const touching = (t) => (t > TL.touch - 0.05 ? 1 : 0);
const ghostSep = (t) => Math.max(pulse(t, TL.two - 0.1, 0.9) * 0.6, inn(t, TL.split, 0.7));

// ---------- the head (an original, generic profile) ----------
function headPath(c) {
  c.beginPath(); c.moveTo(780, 380); c.bezierCurveTo(640, 380, 545, 410, 520, 470); c.bezierCurveTo(505, 505, 508, 530, 496, 548);
  c.bezierCurveTo(470, 585, 420, 610, 394, 628); c.bezierCurveTo(378, 640, 384, 662, 404, 666); c.bezierCurveTo(425, 670, 440, 668, 452, 674);
  c.bezierCurveTo(452, 690, 444, 702, 440, 716); c.bezierCurveTo(436, 726, 448, 734, 452, 740); c.bezierCurveTo(448, 748, 438, 754, 442, 766);
  c.bezierCurveTo(446, 790, 452, 820, 476, 834); c.bezierCurveTo(505, 852, 550, 860, 570, 880); c.lineTo(590, 1320); c.lineTo(780, 1320); c.lineTo(780, 380); c.closePath();
}
function drawHead(c, t) {
  c.save(); headPath(c);
  c.fillStyle = lg(c, 380, 0, 720, 0, [[0, '#7a1d22'], [0.35, '#5a1015'], [1, '#2a0407']]); c.shadowColor = 'rgba(255,111,100,0.55)'; c.shadowBlur = 40; c.fill(); c.shadowBlur = 0;
  c.strokeStyle = C.accent; c.lineWidth = 4; c.globalAlpha = 0.9; c.stroke(); c.globalAlpha = 1;
  // gloss highlight down the nose
  c.save(); headPath(c); c.clip(); c.fillStyle = rg(c, 430, 610, 5, 90, [[0, 'rgba(255,200,190,0.35)'], [1, 'rgba(255,200,190,0)']]); c.fillRect(330, 520, 200, 180); c.restore();
  // the nose tip glows once it is touched
  const g = inn(t, TL.touch, 0.4); if (g > 0) { c.fillStyle = rg(c, 395, 648, 2, 46, [[0, `rgba(255,170,150,${0.7 * g})`], [1, 'rgba(255,170,150,0)']]); c.fillRect(340, 595, 110, 110); }
  // eye: open -> closed
  const s = eyesShut(t), ex = 528, ey = 566;
  c.save(); c.translate(ex, ey);
  if (s < 1) { c.globalAlpha = 1 - s; c.fillStyle = '#ffe9e2'; c.beginPath(); c.ellipse(0, 0, 26, 13 * (1 - s), 0, 0, TAU); c.fill(); c.fillStyle = '#2a0407'; c.beginPath(); c.arc(-9, 0, 9 * (1 - s) + 0.1, 0, TAU); c.fill(); c.globalAlpha = 1; }
  if (s > 0) { c.globalAlpha = s; c.strokeStyle = '#ffd9d0'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-26, -2); c.quadraticCurveTo(0, 14, 24, -2); c.stroke();
    for (let i = 0; i < 4; i++) { const x = -18 + i * 12; c.beginPath(); c.moveTo(x, 7 - Math.abs(x) * 0.1); c.lineTo(x - 3, 17); c.stroke(); } }
  c.restore(); c.restore();
}
// ---------- the hand: local frame, fingertips near (0,0), wrist toward +y ----------
function finger(c, bx, by, tx, ty, col) {
  c.save(); c.lineCap = 'round';
  c.strokeStyle = col; c.lineWidth = FW + 6; c.shadowColor = col; c.shadowBlur = 16; c.beginPath(); c.moveTo(bx, by); c.lineTo(tx, ty); c.stroke(); c.shadowBlur = 0;
  c.strokeStyle = lg(c, bx - 30, 0, bx + 30, 0, [[0, '#c98a66'], [0.5, '#f4c6a2'], [1, '#b0704f']]); c.lineWidth = FW; c.beginPath(); c.moveTo(bx, by); c.lineTo(tx, ty); c.stroke();
  const a = Math.atan2(ty - by, tx - bx); c.save(); c.translate(tx - Math.cos(a) * 14, ty - Math.sin(a) * 14); c.rotate(a); c.fillStyle = 'rgba(255,228,214,0.9)'; rr(c, -14, -11, 24, 22, 9); c.fill(); c.restore();
  c.strokeStyle = 'rgba(120,60,40,0.5)'; c.lineWidth = 3; [0.38, 0.66].forEach((u) => { const x = lerp(bx, tx, u), y = lerp(by, ty, u); c.beginPath(); c.moveTo(x - Math.sin(a) * -12 - 0, y + Math.cos(a) * -12); c.lineTo(x + Math.sin(a) * -12, y - Math.cos(a) * -12); c.stroke(); });
  c.restore();
}
function drawHand(c, t) {
  const u = crossU(t), off = 520 * (1 - ez.out3(span(t, TL.handIn, 1.5))) + 120 * (1 - ez.inout3(span(t, 1.9, TL.touch)));
  const rub = t > TL.rub && t < 11.2 ? Math.sin((t - TL.rub) * 13) * 7 * Math.min(1, (t - TL.rub) * 3) * Math.min(1, (11.2 - t) * 3) : 0;
  c.save(); c.translate(NX, NY); c.rotate(TH); c.translate(rub, off);
  // palm with folded fingers and thumb
  c.save(); c.fillStyle = rg(c, -10, 380, 20, 140, [[0, '#f2c29e'], [1, '#b77a5a']]); c.shadowColor = 'rgba(0,0,0,0.45)'; c.shadowBlur = 30; c.beginPath(); c.ellipse(0, 385, 112, 100, 0, 0, TAU); c.fill(); c.shadowBlur = 0;
  c.strokeStyle = 'rgba(255,143,125,0.7)'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#d9a27e'; [[60, 300], [96, 326]].forEach(([x, y]) => { c.beginPath(); c.ellipse(x, y, 24, 30, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(120,60,40,0.45)'; c.stroke(); });
  c.lineCap = 'round'; c.strokeStyle = '#e8b18e'; c.lineWidth = 38; c.beginPath(); c.moveTo(-90, 420); c.quadraticCurveTo(-40, 330, 40, 330); c.stroke(); c.restore();
  // index first (blue rim), middle on top (orange rim)
  const iTip = [lerp(-34, 21, u), 34], mTip = [lerp(34, -21, u), 34];
  finger(c, -50, 300, iTip[0], iTip[1], C.L); finger(c, 50, 300, mTip[0], mTip[1], C.R);
  c.restore();
}
function drawGhosts(c, t) {
  const g = ghostSep(t); if (g <= 0.01) return;
  [-1, 1].forEach((s, i) => { const d = 58 * g, x = NX + 8 + s * CT * d, y = NY + 6 + s * ST * d - 4;
    c.save(); c.globalAlpha = 0.85 * Math.min(1, g * 1.6); c.fillStyle = rg(c, x, y, 2, 40, [[0, 'rgba(255,214,200,0.95)'], [0.6, 'rgba(255,111,143,0.55)'], [1, 'rgba(255,111,143,0)']]);
    c.shadowColor = C.edge; c.shadowBlur = 30; c.beginPath(); c.ellipse(x, y, 34, 26, TH, 0, TAU); c.fill(); c.restore(); });
}

// ---------- scene B: why ----------
function crossSection(c, t, a) {
  const u = ez.inout3(span(t, TL.swap[0], TL.swap[1])), lift = Math.sin(Math.PI * u), y = 850;
  const ix = lerp(290, 455, u), mx = lerp(430, 265, u), iy = y + lift * 22, my = y - lift * 40, ms = 1 + lift * 0.12;
  const fing = (x, yy, s, col, name, outerAng) => { c.save(); c.translate(x, yy); c.scale(s, s);
    c.fillStyle = rg(c, -20, -20, 8, 80, [[0, '#f6cfae'], [1, '#a86a50']]); c.shadowColor = col; c.shadowBlur = 24; c.beginPath(); c.arc(0, 0, 68, 0, TAU); c.fill(); c.shadowBlur = 0;
    c.strokeStyle = col; c.lineWidth = 4; c.stroke();
    c.fillStyle = 'rgba(255,240,230,0.55)'; c.beginPath(); c.ellipse(0, -40, 34, 14, 0, 0, TAU); c.fill(); // nail
    const hot = inn(t, TL.h3 + 0.2, 0.5); c.strokeStyle = C.edge; c.lineWidth = 12; c.lineCap = 'round'; c.shadowColor = C.edge; c.shadowBlur = 22; c.globalAlpha = hot;
    c.beginPath(); c.arc(0, 0, 70, outerAng - 0.75, outerAng + 0.75); c.stroke(); c.globalAlpha = 1; c.shadowBlur = 0;
    txt(c, name, 0, 12, { f: MONO(22, 700), c: '#3a070b', a: 'center' }); c.restore(); };
  c.save(); c.globalAlpha = a;
  fing(ix, iy, 1, C.L, 'INDEX', Math.PI); fing(mx, my, ms, C.R, 'MIDDLE', 0);
  // the nose tip slides into the gap
  const b = inn(t, TL.edges, 0.5); if (b > 0) { const by = lerp(760, 850, ez.out3(span(t, TL.edges, TL.edges + 0.5)));
    c.save(); c.globalAlpha *= b; c.fillStyle = rg(c, 355, by - 8, 2, 30, [[0, '#ffd9cc'], [1, '#c4505a']]); c.shadowColor = C.accent; c.shadowBlur = 24; c.beginPath(); c.arc(360, by, 26, 0, TAU); c.fill(); c.restore();
    const sp = pulse(t, TL.edges + 0.45, 0.5); if (sp > 0) [333, 387].forEach((x) => { c.save(); c.globalAlpha *= sp; c.fillStyle = rg(c, x, 850, 0, 40, [[0, 'rgba(255,255,255,0.9)'], [1, 'rgba(255,111,143,0)']]); c.fillRect(x - 40, 810, 80, 80); c.restore(); }); }
  c.restore();
}
function brain(c, t, a) {
  c.save(); c.globalAlpha = a; const cx = 360, cy = 470, hot = inn(t, TL.brain2, 0.4);
  c.fillStyle = rg(c, cx - 30, cy - 30, 10, 140, [[0, '#ffb3b0'], [0.6, '#c9545e'], [1, '#6e1820']]); c.shadowColor = hot > 0 ? C.edge : 'rgba(255,111,100,0.6)'; c.shadowBlur = 30 + 30 * hot;
  blob(c, cx, cy, 118, 'brain', 0.06, 24, 0.78); c.fill(); c.shadowBlur = 0; c.strokeStyle = 'rgba(255,220,212,0.8)'; c.lineWidth = 3; c.stroke();
  c.strokeStyle = 'rgba(110,20,30,0.55)'; c.lineWidth = 5; c.lineCap = 'round';
  [[-90, -30, -50, -60, -10, -40], [-80, 20, -40, 0, 0, 30], [10, -60, 50, -30, 90, -50], [20, 10, 60, 40, 95, 10], [-40, 50, 0, 70, 40, 55]].forEach(([a1, b1, a2, b2, a3, b3]) => { c.beginPath(); c.moveTo(cx + a1, cy + b1); c.quadraticCurveTo(cx + a2, cy + b2, cx + a3, cy + b3); c.stroke(); });
  c.beginPath(); c.moveTo(cx, cy - 88); c.lineTo(cx, cy + 88); c.strokeStyle = 'rgba(110,20,30,0.35)'; c.stroke();
  const q = inn(t, TL.edges + 0.3, 0.4);
  if (hot > 0) { const s = 0.6 + 0.4 * pop(t, TL.brain2, 0.5); txt(c, '2', cx, cy + 40, { f: HEAD(130), c: '#fff', a: 'center', s, glow: 'rgba(255,111,143,0.95)', gb: 40, st: 'rgba(58,7,11,0.7)', sw: 10 }); }
  else if (q > 0) txt(c, '?', cx, cy + 36, { f: HEAD(110), c: '#fff', a: 'center', alpha: q * (0.6 + 0.4 * Math.sin(t * 6)), st: 'rgba(58,7,11,0.7)', sw: 10 });
  c.restore();
}
function signals(c, t, a) {
  const p = inn(t, TL.brain2 - 0.3, 0.3); if (p <= 0) return;
  const paths = [[333, 850, 90, 700, 312, 548], [387, 850, 630, 700, 408, 548]];
  c.save(); c.globalAlpha = a * p;
  paths.forEach(([x0, y0, cx, cy, x1, y1], i) => { c.strokeStyle = 'rgba(255,111,143,0.45)'; c.lineWidth = 4; c.setLineDash([6, 10]); c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(cx, cy, x1, y1); c.stroke(); c.setLineDash([]);
    for (let k = 0; k < 3; k++) { const u = ((t - TL.brain2 + 0.3) * 0.9 + k / 3 + i * 0.15) % 1, x = (1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * cx + u * u * x1, y = (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * cy + u * u * y1;
      c.fillStyle = rg(c, x, y, 0, 16, [[0, 'rgba(255,255,255,1)'], [1, 'rgba(255,111,143,0)']]); c.fillRect(x - 16, y - 16, 32, 32); } });
  c.restore();
}
function miniNormal(c, t, a) {
  const p = inn(t, TL.normal, 0.45) * (1 - span(t, TL.brain2 - 0.45, TL.brain2 - 0.1)); if (p <= 0) return;
  c.save(); c.globalAlpha = a * p; const y = 645;
  c.fillStyle = 'rgba(40,4,8,0.8)'; rr(c, 200, 595, 320, 160, 26); c.fill(); c.strokeStyle = 'rgba(255,255,255,0.3)'; c.lineWidth = 2; c.stroke();
  [[332, C.L, Math.PI], [388, C.R, 0]].forEach(([x, col, oa]) => { c.fillStyle = '#e8b18e'; c.beginPath(); c.arc(x, y, 28, 0, TAU); c.fill(); c.strokeStyle = col; c.lineWidth = 3; c.stroke();
    c.strokeStyle = C.edge; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, 30, oa - 0.7, oa + 0.7); c.stroke(); });
  const bb = inn(t, TL.normal + 0.4, 0.4); [[288, -1], [432, 1]].forEach(([x, s]) => { c.save(); c.globalAlpha *= bb; c.fillStyle = '#ffd9cc'; c.shadowColor = C.accent; c.shadowBlur = 14; c.beginPath(); c.arc(x + s * (1 - bb) * 20, y, 14, 0, TAU); c.fill(); c.restore(); });
  txt(c, 'NORMALLY = 2 THINGS', 360, 728, { f: MONO(24, 700), c: '#fff', a: 'center', ls: 1 });
  c.restore();
}
function blindPanel(c, t, a) {
  const p = inn(t, TL.blind, 0.45); if (p <= 0) return;
  c.save(); c.globalAlpha = a * p; c.translate(0, (1 - p) * 20);
  c.fillStyle = 'rgba(40,4,8,0.85)'; rr(c, 150, 610, 420, 140, 26); c.fill(); c.strokeStyle = C.ok; c.lineWidth = 2.5; c.stroke();
  c.strokeStyle = '#ffd9d0'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(310, 650); c.quadraticCurveTo(360, 680, 410, 650); c.stroke();
  for (let i = 0; i < 5; i++) { const x = 322 + i * 19; c.beginPath(); c.moveTo(x, 662 + (i === 2 ? 4 : 0)); c.lineTo(x - 3, 680); c.stroke(); }
  txt(c, 'BORN BLIND? STILL 2', 360, 728, { f: MONO(26, 700), c: C.ok, a: 'center', ls: 1 });
  c.restore();
}

function overlay(c, t) {
  c.fillStyle = lg(c, 0, 0, 0, 340, [[0, 'rgba(30,2,5,0.9)'], [1, 'rgba(30,2,5,0)']]); c.fillRect(0, 0, W, 340);
  c.fillStyle = lg(c, 0, 1010, 0, H, [[0, 'rgba(30,2,5,0)'], [0.35, 'rgba(30,2,5,0.85)'], [1, 'rgba(30,2,5,0.95)']]); c.fillRect(0, 1010, W, H - 1010);
  // title
  { const o = 1 - span(t, TL.titleOut - 0.3, TL.titleOut); if (o > 0) { c.save(); c.globalAlpha = o; wordLine(c, [['DO', TL.title[0]], ['YOU', TL.title[0] + 0.1], ['FEEL', TL.title[1]]], 50, 140, HEAD(80), C.ink, t); wordLine(c, [['TWO', TL.title[2]], ['NOSES?', TL.title[3]]], 50, 228, HEAD(80), C.accent, t);
    const p = inn(t, 0.6, 0.4) * (1 - span(t, TL.ask - 0.2, TL.ask)); if (p > 0) chip(c, 'CROSS FINGERS. EYES CLOSED.', 50, 266, { f: MONO(26, 700), bg: 'rgba(120,20,16,0.8)', fg: '#fff', stroke: C.accent, sw: 2, alpha: p, ls: 1 });
    const q = inn(t, TL.ask, 0.4); if (q > 0) chip(c, 'COMMENT YES OR NO', 50, 266, { f: MONO(26, 700), bg: 'rgba(120,20,16,0.88)', fg: '#fff', stroke: '#fff', sw: 2, alpha: q, ls: 1 }); c.restore(); } }
  const head = (a, b, t0, tOut) => { const o = 1 - span(t, tOut, tOut + 0.35); if (t < t0 || o <= 0) return; c.save(); c.globalAlpha = o; wordLine(c, a.split(' ').map((w, i) => [w, t0 + i * 0.12]), 50, 132, HEAD(58), C.ink, t); wordLine(c, b.split(' ').map((w, i) => [w, t0 + 0.26 + i * 0.12]), 50, 212, HEAD(72), C.accent, t); c.restore(); };
  head('MIDDLE OVER INDEX,', 'RUB THE GAP', TL.h1, TL.h1Out); head('MOST PEOPLE FEEL', 'TWO NOSES', TL.h2, TL.h2Out); head('CROSSING FLIPS', 'YOUR FINGERS', TL.h3, TL.h3Out);
  head('THE EDGES NEVER', 'SHARE AN OBJECT', TL.h4, TL.h4Out); head('EVEN PEOPLE', 'BORN BLIND', TL.h5, TL.h5Out); head('BE HONEST:', 'TWO NOSES?', TL.h6, TL.D + 1);
  const lab = (text, x, y, ax, ay, t0, tOut, side = 1, o2 = {}) => { const p = inn(t, t0, 0.55), o = tOut ? 1 - span(t, tOut, tOut + 0.3) : 1; if (p <= 0 || o <= 0) return; c.save(); c.globalAlpha = o;
    if (ax != null) leader(c, ax, ay, o2.lx != null ? o2.lx : side > 0 ? x + 14 : x - 14, y + (o2.ly != null ? o2.ly : 24), 'rgba(255,220,212,0.9)', 2.5, p);
    chip(c, text, x, y, { f: MONO(o2.fs || 24, 700), bg: o2.bg || 'rgba(58,7,11,0.88)', fg: '#fff', stroke: o2.stroke || 'rgba(255,255,255,0.7)', sw: 1.5, a: o2.a || (side > 0 ? 'left' : 'right'), alpha: p, ls: 1 }); c.restore(); };
  const A = 1 - sceneB(t);
  if (A > 0.02) { c.save(); c.globalAlpha = A;
    // line 1: eyes closed, the touch
    lab('EYES CLOSED', 690, 420, 528, 566, TL.eyes, TL.h1, -1, { stroke: C.ok, lx: 600, ly: 46 });
    { const [x, y] = onScreen(t, NX, NY + 10); lab('TOUCH HERE', 40, 420, x - 6, y + 4, TL.touch, TL.two - 0.1, 1, { lx: 200, ly: 46 }); }
    // line 2: which finger is which, rub
    { const [ix, iy] = onScreen(t, ...toWorld(-30, 240)), [mx, my] = onScreen(t, ...toWorld(30, 240));
      lab('INDEX', 30, 975, ix, iy, TL.fingers, TL.h1Out, 1, { stroke: C.L, lx: 90, ly: 0 });
      lab('MIDDLE ON TOP', 690, 975, mx, my, TL.fingers + 0.35, TL.h1Out, -1, { stroke: C.R, lx: 560, ly: 0 }); }
    { const [x, y] = onScreen(t, NX, NY + 12); lab('RUB IN THE GAP', 40, 420, x - 8, y, TL.rub, TL.h1Out, 1, { lx: 200, ly: 46, stroke: C.accent }); }
    // line 3: two noses
    { const g = ghostSep(t), d = 58 * g; if (t > TL.split) { const pts = [-1, 1].map((s) => onScreen(t, NX + 8 + s * CT * d, NY + 2 + s * ST * d));
      lab('NOSE #1', 40, 420, pts[0][0], pts[0][1] - 20, TL.split + 0.3, TL.h2Out, 1, { lx: 150, ly: 46, stroke: C.edge });
      lab('NOSE #2', 690, 420, pts[1][0] + 10, pts[1][1] - 10, TL.split + 0.6, TL.h2Out, -1, { lx: 600, ly: 46, stroke: C.edge }); } }
    { const p = inn(t, TL.aris, 0.4) * (1 - span(t, TL.h2Out, TL.h2Out + 0.3)); if (p > 0) txt(c, 'FIRST WRITTEN UP BY ARISTOTLE, 4TH C. BC', 50, 292, { f: MONO(22, 700), c: '#ffd9d0', alpha: p, st: 'rgba(40,4,8,0.8)', sw: 6 }); }
    c.restore(); }
  // scene B labels
  const B = sceneB(t);
  if (B > 0.02) { c.save(); c.globalAlpha = B;
    lab('OUTER EDGE', 40, 960, 230, 830, 17.6, TL.swap[0] - 0.1, 1, { stroke: C.edge, lx: 120, ly: 0 });
    lab('OUTER EDGE', 680, 960, 502, 830, 17.75, TL.swap[0] - 0.1, -1, { stroke: C.edge, lx: 600, ly: 0 });
    { const p = inn(t, TL.edges + 0.4, 0.45) * (1 - span(t, TL.h4Out, TL.h4Out + 0.3)); if (p > 0) { leader(c, 333, 856, 300, 955, 'rgba(255,220,212,0.9)', 2.5, p); leader(c, 387, 856, 420, 955, 'rgba(255,220,212,0.9)', 2.5, p);
      chip(c, 'ONE NOSE, BOTH OUTER EDGES', 360, 955, { f: MONO(24, 700), bg: 'rgba(58,7,11,0.9)', fg: '#fff', stroke: C.edge, sw: 2, a: 'center', alpha: p, ls: 1 }); } }
    { const p = inn(t, TL.brain2 + 0.4, 0.45) * (1 - span(t, TL.h5, TL.h5 + 0.3)); if (p > 0) chip(c, 'BRAIN: TWO NOSES', 360, 600, { f: MONO(26, 700), bg: 'rgba(110,10,20,0.92)', fg: '#fff', stroke: C.edge, sw: 2, a: 'center', alpha: p, ls: 1 }); }
    c.restore(); }
  // HUD: noses felt + touch signal; swaps for YES / NO at the end
  { const p = inn(t, 0.4, 0.4) * (1 - span(t, TL.h6 + 1.6, TL.h6 + 2.0)); if (p > 0) { c.save(); c.globalAlpha = p; const n = t < TL.split ? 1 : 2, nc = n === 2 ? 'rgba(255,111,143,0.9)' : 'rgba(255,200,190,0.6)';
    txt(c, 'NOSES FELT', 54, 1080, { f: MONO(24, 700), c: '#ffc2b8', ls: 3 }); txt(c, String(n), 50, 1192, { f: HEAD(100), c: '#fff', glow: nc, gb: 30, s: 1 + 0.25 * pulse(t, TL.split, 0.4) });
    txt(c, n === 2 ? '(YOU HAVE 1)' : 'SO FAR', 130, 1180, { f: MONO(22, 700), c: '#ffd9d0' });
    txt(c, 'TOUCH SIGNAL', 430, 1080, { f: MONO(22, 700), c: '#ffd9c0', ls: 2 });
    const on = (t > TL.touch && t < 17.3) || (t > TL.edges + 0.4 && t < 29.3) || t > 29.6;
    [['IDX', C.L, 1112, 0], ['MID', C.R, 1162, 1.7]].forEach(([nm, col, y, ph]) => { txt(c, nm, 430, y + 8, { f: MONO(20, 700), c: col });
      c.strokeStyle = col; c.lineWidth = 3; c.shadowColor = col; c.shadowBlur = 10; c.beginPath();
      for (let i = 0; i <= 60; i++) { const x = 480 + i * 3.3, tt = t * 6 - i * 0.18 + ph, amp = on ? 14 * Math.abs(Math.sin(tt * 1.3)) * (0.6 + 0.4 * Math.sin(tt * 3.1)) : 1.5;
        const yy = y - amp * Math.sin(tt * 4.7 + i * 0.5); i ? c.lineTo(x, yy) : c.moveTo(x, yy); } c.stroke(); c.shadowBlur = 0; });
    c.restore(); } }
  { const p0 = inn(t, TL.yes, 0.4), p1 = inn(t, TL.no, 0.4); if (p0 > 0) { c.save(); c.globalAlpha = p0; c.translate(0, (1 - p0) * 30); chip(c, 'YES', 195, 1070, { f: HEAD(76), bg: 'rgba(20,90,60,0.92)', fg: '#fff', stroke: C.ok, sw: 3, a: 'center', ls: 2 }); c.restore();
    c.save(); c.globalAlpha = p1; c.translate(0, (1 - p1) * 30); chip(c, 'NO', 525, 1070, { f: HEAD(76), bg: 'rgba(110,10,20,0.92)', fg: '#fff', stroke: C.bad, sw: 3, a: 'center', ls: 2 }); c.restore(); } }
}
function explainer(ctx, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
  fillAll(ctx, C.bg);
  ctx.save(); for (let i = 0; i < 12; i++) { const r = 40 + (i * 37) % 70, x = (i * 173) % 720 + Math.sin(t * 0.3 + i) * 20, y = ((i * 311) % 1400 - t * (8 + i * 2) + 1400) % 1400 - 60; ctx.fillStyle = rg(ctx, x, y, 0, r, [[0, 'rgba(201,29,44,0.28)'], [1, 'rgba(201,29,44,0)']]); ctx.fillRect(x - r, y - r, 2 * r, 2 * r); } ctx.restore();
  const b = sceneB(t), z = zoomA(t) * (punch(t, [TL.touch, TL.split, TL.h6], 0.03, 0.4));
  if (b < 0.99) { ctx.save(); cam(ctx, 360, 700, z * (1 - 0.08 * b)); ctx.globalAlpha = 1 - b; if (b > 0.01) ctx.filter = `blur(${8 * b}px)`;
    drawHead(ctx, t); drawHand(ctx, t); drawGhosts(ctx, t); ctx.restore(); ctx.filter = 'none'; ctx.globalAlpha = 1; }
  if (b > 0.01) { const zb = 0.94 + 0.06 * b; ctx.save(); cam(ctx, 360, 700, zb); signals(ctx, t, b); brain(ctx, t, b); miniNormal(ctx, t, b); blindPanel(ctx, t, b); crossSection(ctx, t, b); ctx.restore(); }
  ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, W * 0.55, H * 0.48, 20, H * 0.5, [[0, 'rgba(255,110,80,0.12)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
  vignette(ctx, 0.6, 0.25, 0.75);
  overlay(ctx, t); grain(ctx, t, 0.04);
}

// =================================== SOUND SCORE ===================================
// Curious and light: soft pad and pulse, a skin-slide as the fingers cross, a soft thud on the touch, a doubled chime for
// "two noses", a whoosh as the fingers swap, sparks on the outer edges, bloops for the nerve signals, a chord as the brain says 2.
function scoreSound(k) {
  const vo = !!k.vo; k = gainKit(k, 2.0);
  padBed(k, 0, TL.D, { bpm: 92, chords: [['E3', 'B3', 'G4'], ['C3', 'G3', 'E4'], ['A2', 'E3', 'C4'], ['B2', 'F#3', 'D#4']], cut: 1100, gain: 0.8 });
  const beat = 60 / 92; for (let t = 0.05; t < TL.D - 0.3; t += beat) k.voice(t, { f: [[0, 90], [0.06, 50]], dur: 0.14, gain: vo ? 0.12 : 0.3 });
  TL.title.forEach((t) => SND.tick1(k, t, 0, 0.8)); SND.paper(k, TL.cross[0], -0.2, 0.8, 0.5); SND.tick1(k, TL.eyes, 0.3, 0.6); SND.thud(k, TL.touch, 0.6);
  SND.chime(k, TL.two, -0.3, 0.7, ['E6', 'B6']); SND.chime(k, TL.two + 0.12, 0.3, 0.6, ['E6', 'B6']); SND.tick1(k, TL.ask, 0, 0.7);
  [TL.h1, TL.h2, TL.h3, TL.h4, TL.h5, TL.h6].forEach((t) => SND.tick1(k, t, 0, 0.7));
  SND.tap(k, TL.fingers, -0.3, 0.5, 520); SND.tap(k, TL.fingers + 0.35, 0.3, 0.5, 620);
  for (let t = TL.rub; t < 11.0; t += 0.48) SND.paper(k, t, Math.sin(t * 5) * 0.4, 0.5, 0.2);
  SND.chord(k, TL.split, ['E5', 'G5', 'B5'], 0.6, 1.2); SND.pluck(k, TL.split + 0.3, 'E6', -0.4, 0.7); SND.pluck(k, TL.split + 0.6, 'E6', 0.4, 0.7); SND.chime(k, TL.aris, 0, 0.6, ['B5', 'E6']);
  k.play('whoosh', 17.2, { dur: 0.8, gain: 0.22, top: 1500, dir: 1, soft: true }); k.play('whoosh', TL.swap[0], { dur: 1.0, gain: 0.25, top: 1300, dir: -1, soft: true }); SND.tap(k, TL.swap[1], 0, 0.8, 380);
  SND.swipe(k, TL.edges, 0, 0.6); k.play('sparkle', TL.edges + 0.45, { gain: 0.5 });
  SND.bloop(k, TL.normal + 0.4, -0.4, 0.5, 500); SND.bloop(k, TL.normal + 0.55, 0.4, 0.5, 560);
  for (let i = 0; i < 6; i++) SND.bloop(k, TL.brain2 - 0.3 + i * 0.18, i % 2 ? 0.4 : -0.4, 0.35, 440 + i * 40); SND.chord(k, TL.brain2, ['E5', 'G#5', 'B5'], 0.8, 1.6);
  SND.chime(k, TL.blind, 0, 0.7, ['G#5', 'E6']);
  k.play('whoosh', 29.3, { dur: 0.8, gain: 0.22, top: 1500, dir: -1, soft: true });
  SND.swipe(k, TL.yes, -0.3, 1); SND.swipe(k, TL.no, 0.3, 1); k.play('shimmer', TL.no + 0.3, { gain: 0.7 });
}
