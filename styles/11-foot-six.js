// =====================================================================================================
// STYLE: Bio Glow
// Inside the body: glowing limbs on deep red, motion trails, signal lines from the brain, labels on leader lines.
// Topic: "Circle your foot, draw a 6" (right foot clockwise + right hand drawing a 6, which goes anticlockwise; same-side limbs
// prefer moving in the same direction (Baldissera et al. 1982); opposite directions take attention and snap back in step at speed;
// right hand and right foot are both run mainly by the left hemisphere; the left foot is usually easier).
// =====================================================================================================
const C = { bg: '#3a070b', ink: '#ffffff', accent: '#ff8f7d', skin: '#e8b08a', foot: '#7fd3ff', hand: '#ffb45a', bad: '#ff4d5e', ok: '#9ff0c0', brain: '#ffc6d9' };
const HEAD = (px) => `700 ${px}px "Space Grotesk", system-ui, sans-serif`, MONO = (px, w = 500) => `${w} ${px}px "JetBrains Mono", ui-monospace, monospace`;

// ---------- the timeline, set from the narration ----------
// Narration lines start at 0.25, 6.97, 12.04, 17.43, 22.92, 28.8 and 31.45 s.
const TL = {
  D: 37.9,
  title: [0.25, 0.45, 1.5, 1.7], sub: 0.6, handOn: 2.2, flip0: 3.5, ask: 4.2, titleOut: 6.7,
  h1: 6.97, flip1: 8.6, broken: 10.1, h1Out: 11.6,
  h2: 12.04, arrows: 12.4, opp: 13.9, h2Out: 17.0,
  h3: 17.43, brain: 17.6, wires: 18.6, h3Out: 22.5,
  h4: 22.92, same: 23.1, oppo: 26.3, focus: 26.5, h4Out: 28.45,
  h5: 28.8, fast: 28.9, snap: 30.2, h5Out: 31.1,
  h6: 31.45, left: 31.6, easy: 32.6, ask2: 33.9, yes: 35.2, no: 35.6,
};
// foot direction (+1 = clockwise on screen, -1 = anticlockwise) and speed, keyframed
const DIRK = [[0, 1], [TL.flip0, 1], [TL.flip0 + 0.35, -1], [TL.h1 - 0.15, -1], [TL.h1 + 0.1, 1], [TL.flip1, 1], [TL.flip1 + 0.35, -1], [TL.h2 - 0.1, -1], [TL.h2 + 0.2, 1],
  [TL.same, 1], [TL.same + 0.35, -1], [TL.oppo, -1], [TL.oppo + 0.35, 1], [TL.snap, 1], [TL.snap + 0.25, -1], [TL.h6, -1], [TL.h6 + 0.3, 1], [TL.D, 1]];
const SPK = [[0, 1], [TL.fast, 1], [TL.snap, 2.3], [TL.h6, 2.3], [TL.h6 + 0.4, 1], [TL.D, 1]];
const dirAt = (t) => track(DIRK, t)[0], speedAt = (t) => track(SPK, t)[0];
const PER = 1.5; // seconds per foot circle at speed 1
function footPhi(t) { let p = -Math.PI / 2; const dt = 1 / 120; for (let s = 0; s < t; s += dt) p += dirAt(s) * speedAt(s) * TAU / PER * Math.min(dt, t - s); return p; }
// is the foot currently going the same way as the hand (anticlockwise)?
const flipped = (t) => dirAt(t) < 0 && !(t > TL.same && t < TL.oppo + 0.4);

// geometry
const FT = { cx: 232, cy: 905, r: 70, ankle: [232, 770] };
const SIX = { cx: 520, cy: 585, sx: 95, sy: 120 };
// the "6": starts top right, down the left side, round the bottom, up and back = anticlockwise on screen
const SIXP = [[0.55, -1.0], [0.05, -0.95], [-0.45, -0.55], [-0.62, 0.1], [-0.45, 0.72], [0.0, 0.98], [0.48, 0.72], [0.6, 0.3], [0.38, -0.05], [0.0, -0.12], [-0.38, 0.05], [-0.58, 0.32]];
function sixPt(u) { // Catmull-Rom along SIXP, u in 0..1
  const n = SIXP.length - 1, f = clamp(u) * n, i = Math.min(n - 1, Math.floor(f)), s = f - i, P = (k) => SIXP[Math.max(0, Math.min(n, k))];
  const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2), cr = (a, b, c2, d) => 0.5 * (2 * b + (-a + c2) * s + (2 * a - 5 * b + 4 * c2 - d) * s * s + (-a + 3 * b - 3 * c2 + d) * s * s * s);
  return [SIX.cx + cr(p0[0], p1[0], p2[0], p3[0]) * SIX.sx, SIX.cy + cr(p0[1], p1[1], p2[1], p3[1]) * SIX.sy];
}
const SIXPER = 1.9;
const handU = (t) => { if (t < TL.handOn) return 0; const sp = speedAt(t), local = ((t - TL.handOn) * (0.85 + 0.15 * sp)) / SIXPER; return local % 1; };

function stroke(c, P, col, w, a, blur = 12) { if (a <= 0.01 || P.length < 2) return; c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.shadowColor = col; c.shadowBlur = blur; c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.restore(); }
// a curved arrow on a circle: dir +1 clockwise, -1 anticlockwise
function circArrow(c, x, y, r, a0, sweep, dir, col, w, a) {
  if (a <= 0.01) return; c.save(); c.globalAlpha = a; c.strokeStyle = col; c.fillStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.shadowColor = col; c.shadowBlur = 12;
  const a1 = a0 + dir * sweep; c.beginPath(); c.arc(x, y, r, a0, a1, dir < 0); c.stroke();
  const hx = x + Math.cos(a1) * r, hy = y + Math.sin(a1) * r, tang = a1 + dir * Math.PI / 2, s = w * 2.6;
  c.beginPath(); c.moveTo(hx + Math.cos(tang) * s, hy + Math.sin(tang) * s); c.lineTo(hx + Math.cos(tang + 2.4) * s, hy + Math.sin(tang + 2.4) * s); c.lineTo(hx + Math.cos(tang - 2.4) * s, hy + Math.sin(tang - 2.4) * s); c.closePath(); c.fill(); c.restore();
}

// ---------- the foot: shin from above, foot swinging so the toes trace a circle ----------
function drawFoot(c, t) {
  const phi = footPhi(t), mir = inn(t, TL.left, 0.5) > 0.5 ? -1 : 1, fl = flipped(t);
  const tx = FT.cx + Math.cos(phi) * FT.r, ty = FT.cy + Math.sin(phi) * FT.r * 0.75;
  // toe-circle trail (last ~0.9 turn)
  const trail = []; for (let i = 0; i <= 40; i++) { const s = t - i * 0.022; const p = footPhi(Math.max(0, s)); trail.push([FT.cx + Math.cos(p) * FT.r, FT.cy + Math.sin(p) * FT.r * 0.75]); }
  c.save(); c.globalAlpha = 0.25; c.strokeStyle = C.foot; c.setLineDash([6, 10]); c.lineWidth = 2; c.beginPath(); c.ellipse(FT.cx, FT.cy, FT.r, FT.r * 0.75, 0, 0, TAU); c.stroke(); c.restore();
  for (let i = 0; i < trail.length - 1; i++) stroke(c, [trail[i], trail[i + 1]], fl ? C.bad : C.foot, 10 * (1 - i / 40) + 2, 0.9 * (1 - i / 40), 18);
  // shin
  c.save(); c.translate(FT.cx, 0); c.scale(mir, 1); c.translate(-FT.cx, 0);
  c.fillStyle = lg(c, FT.cx - 50, 0, FT.cx + 50, 0, [[0, '#b77a5a'], [0.5, '#e8b08a'], [1, '#b77a5a']]);
  c.beginPath(); c.moveTo(FT.cx - 48, 560); c.lineTo(FT.cx + 48, 560); c.lineTo(FT.cx + 34, FT.ankle[1]); c.lineTo(FT.cx - 34, FT.ankle[1]); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(255,143,125,0.55)'; c.lineWidth = 3; c.stroke(); c.restore();
  // foot: tapered shape from ankle to toes
  const [ax, ay] = FT.ankle, ang = Math.atan2(ty - ay, tx - ax), len = Math.hypot(tx - ax, ty - ay);
  c.save(); c.translate(ax, ay); c.rotate(ang);
  c.fillStyle = lg(c, 0, -40, 0, 40, [[0, '#c98a66'], [0.5, '#f2c29e'], [1, '#c98a66']]); c.shadowColor = fl ? C.bad : C.foot; c.shadowBlur = 24;
  c.beginPath(); c.moveTo(-10, -34); c.bezierCurveTo(len * 0.5, -46, len + 10, -40, len + 28, -6); c.bezierCurveTo(len + 34, 20, len * 0.6, 44, -10, 34); c.bezierCurveTo(-40, 20, -40, -20, -10, -34); c.closePath(); c.fill(); c.shadowBlur = 0;
  c.strokeStyle = fl ? C.bad : C.foot; c.lineWidth = 3; c.stroke();
  c.fillStyle = 'rgba(255,225,210,0.8)'; [[-26, 9], [-12, 7], [2, 7], [15, 6], [27, 5]].forEach(([dy, r], i) => { c.beginPath(); c.arc(len + 22 - Math.abs(dy) * 0.35, dy, r, 0, TAU); c.fill(); });
  c.restore();
  // ankle joint glow
  c.save(); c.fillStyle = rg(c, ax, ay, 2, 34, [[0, 'rgba(255,255,255,0.9)'], [1, 'rgba(255,143,125,0)']]); c.fillRect(ax - 34, ay - 34, 68, 68); c.restore();
  return [tx, ty];
}
// ---------- the hand: a pointing fist whose fingertip draws the 6 ----------
function drawHand(c, t) {
  const on = inn(t, TL.handOn - 0.4, 0.5); if (on <= 0) return [SIX.cx, SIX.cy];
  const u = handU(t), [fx, fy] = sixPt(u);
  // faint full 6 guide + glowing trail up to the fingertip
  const G = []; for (let i = 0; i <= 60; i++) G.push(sixPt(i / 60));
  c.save(); c.globalAlpha = 0.18 * on; c.setLineDash([6, 10]); stroke(c, G, C.hand, 3, 1, 0); c.restore();
  const T = []; const n = Math.max(2, Math.round(u * 60)); for (let i = 0; i <= n; i++) T.push(sixPt((i / n) * u));
  stroke(c, T, C.hand, 12, on * 0.95, 22); stroke(c, T, '#fff6e0', 4, on * 0.9, 6);
  // fist + finger, coming in from the lower right
  c.save(); c.globalAlpha = on; c.translate(fx, fy); c.rotate(-0.55);
  c.fillStyle = lg(c, -20, 0, 20, 0, [[0, '#c98a66'], [0.5, '#f2c29e'], [1, '#c98a66']]); c.shadowColor = C.hand; c.shadowBlur = 20;
  rr(c, -15, -6, 30, 120, 15); c.fill(); c.shadowBlur = 0; c.strokeStyle = C.hand; c.lineWidth = 3; c.stroke();
  c.fillStyle = lg(c, -50, 0, 50, 0, [[0, '#b77a5a'], [0.5, '#e8b08a'], [1, '#b77a5a']]); rr(c, -42, 96, 84, 96, 30); c.fill(); c.strokeStyle = 'rgba(255,180,90,0.7)'; c.stroke();
  c.strokeStyle = 'rgba(120,60,40,0.5)'; c.lineWidth = 3; [122, 146, 170].forEach((y) => { c.beginPath(); c.moveTo(-30, y); c.lineTo(28, y); c.stroke(); });
  c.fillStyle = 'rgba(255,225,210,0.85)'; rr(c, -9, -2, 18, 22, 8); c.fill();
  c.restore();
  // fingertip spark
  c.save(); c.globalAlpha = on; c.fillStyle = '#fff'; c.shadowColor = C.hand; c.shadowBlur = 24; c.beginPath(); c.arc(fx, fy, 7, 0, TAU); c.fill(); c.restore();
  return [fx, fy];
}
// ---------- the brain (seen from above, front at the top) ----------
const BR = { x: 330, y: 440, rx: 120, ry: 70 };
function drawBrain(c, t, ftip, htip) {
  const p = inn(t, TL.brain, 0.6); if (p <= 0) return;
  const lit = 0.5 + 0.5 * Math.sin(t * 5), leftFoot = span(t, TL.left, TL.left + 0.5);
  c.save(); c.globalAlpha = p;
  [-1, 1].forEach((side) => { // side -1 = the brain's left half (viewer's left, seen from above)
    const hot = side < 0 ? 1 : leftFoot, cx = BR.x + side * (BR.rx * 0.5 + 3);
    c.fillStyle = rg(c, cx, BR.y, 8, BR.rx, [[0, hot > 0.5 ? '#ffe3ec' : '#d79aa9'], [1, hot > 0.5 ? '#d45a78' : '#6e2a38']]); c.shadowColor = hot > 0.5 ? C.brain : 'transparent'; c.shadowBlur = 20 + 20 * lit * hot;
    c.beginPath(); c.ellipse(cx, BR.y, BR.rx * 0.5, BR.ry, 0, 0, TAU); c.fill(); c.shadowBlur = 0;
    c.strokeStyle = 'rgba(90,20,40,0.45)'; c.lineWidth = 3; for (let k = 0; k < 5; k++) { const yy = BR.y - BR.ry * 0.7 + k * BR.ry * 0.35; c.beginPath(); c.moveTo(cx - side * 30, yy); c.bezierCurveTo(cx, yy - 18, cx + side * 10, yy + 18, cx + side * 36, yy + 4); c.stroke(); }
  });
  c.restore();
  // wires: left half -> right hand and right foot (curving across), pulses travelling
  const w = inn(t, TL.wires, 0.7) * p; if (w <= 0) return;
  const src = [BR.x - BR.rx * 0.45, BR.y + 20];
  const wire = (to, col, k, from = src) => { const mid = [lerp(from[0], to[0], 0.5) + 40, Math.min(from[1], to[1]) - 30 + k * 60]; const P = []; for (let i = 0; i <= 24; i++) { const s = i / 24; P.push([(1 - s) * (1 - s) * from[0] + 2 * (1 - s) * s * mid[0] + s * s * to[0], (1 - s) * (1 - s) * from[1] + 2 * (1 - s) * s * mid[1] + s * s * to[1]]); }
    stroke(c, P.slice(0, Math.max(2, Math.round(25 * w))), col, 4, 0.75, 14);
    for (let i = 0; i < 3; i++) { const s = (t * 0.9 + i / 3 + k * 0.2) % 1, idx = Math.floor(s * 24); if (idx / 24 > w) continue; const [px, py] = P[idx]; c.save(); c.globalAlpha = 1 - span(s, 0.85, 1); c.fillStyle = '#fff'; c.shadowColor = col; c.shadowBlur = 16; c.beginPath(); c.arc(px, py, 6, 0, TAU); c.fill(); c.restore(); } };
  if (leftFoot < 0.5) { wire([htip[0] - 30, htip[1] + 60], C.hand, 0); wire([FT.ankle[0], FT.ankle[1] - 80], C.foot, 1); }
  else { wire([htip[0] - 30, htip[1] + 60], C.hand, 0); wire([FT.ankle[0], FT.ankle[1] - 80], C.ok, 1, [BR.x + BR.rx * 0.45, BR.y + 40]); }
}

function overlay(c, t, ftip, htip) {
  c.fillStyle = lg(c, 0, 0, 0, 340, [[0, 'rgba(30,2,5,0.9)'], [1, 'rgba(30,2,5,0)']]); c.fillRect(0, 0, W, 340);
  c.fillStyle = lg(c, 0, 1010, 0, H, [[0, 'rgba(30,2,5,0)'], [0.35, 'rgba(30,2,5,0.85)'], [1, 'rgba(30,2,5,0.95)']]); c.fillRect(0, 1010, W, H - 1010);
  // title
  { const o = 1 - span(t, TL.titleOut - 0.3, TL.titleOut); if (o > 0) { c.save(); c.globalAlpha = o; wordLine(c, [['CIRCLE', TL.title[0]], ['YOUR', TL.title[1]], ['FOOT,', TL.title[1] + 0.15]], 50, 132, HEAD(64), C.ink, t); wordLine(c, [['NOW', TL.title[2]], ['DRAW', TL.title[2] + 0.12], ['A', TL.title[3]], ['6', TL.title[3] + 0.1]], 50, 220, HEAD(80), C.accent, t);
    const p = inn(t, TL.sub, 0.4) * (1 - span(t, TL.ask - 0.2, TL.ask)); if (p > 0) chip(c, 'SIT DOWN · RIGHT FOOT + RIGHT HAND', 50, 258, { f: MONO(24, 700), bg: 'rgba(120,20,16,0.8)', fg: '#fff', stroke: C.accent, sw: 2, alpha: p, ls: 1 });
    const q = inn(t, TL.ask, 0.4); if (q > 0) chip(c, 'DID IT FLIP? COMMENT YES OR NO', 50, 258, { f: MONO(25, 700), bg: 'rgba(120,20,16,0.88)', fg: '#fff', stroke: '#fff', sw: 2, alpha: q, ls: 1 }); c.restore(); } }
  const head = (a, b, t0, tOut) => { const o = 1 - span(t, tOut, tOut + 0.35); if (t < t0 || o <= 0) return; c.save(); c.globalAlpha = o; wordLine(c, a.split(' ').map((w, i) => [w, t0 + i * 0.12]), 50, 132, HEAD(58), C.ink, t); wordLine(c, b.split(' ').map((w, i) => [w, t0 + 0.26 + i * 0.12]), 50, 212, HEAD(68), C.accent, t); c.restore(); };
  head('MOST FEET', 'FLIP BY THEMSELVES', TL.h1, TL.h1Out); head('A 6 IS DRAWN', 'ANTICLOCKWISE', TL.h2, TL.h2Out); head('BOTH ARE RUN BY', 'ONE BRAIN HALF', TL.h3, TL.h3Out);
  head('SAME WAY: EASY', 'OPPOSITE: HARD', TL.h4, TL.h4Out); head('SPEED UP AND', 'IT SNAPS BACK', TL.h5, TL.h5Out); head('TRY YOUR LEFT FOOT.', 'DID IT FLIP?', TL.h6, TL.D + 1);
  const lab = (text, sub, x, y, ax, ay, t0, tOut, side = 1, o2 = {}) => { const p = inn(t, t0, 0.55), o = tOut ? 1 - span(t, tOut, tOut + 0.3) : 1; if (p <= 0 || o <= 0) return; c.save(); c.globalAlpha = o;
    if (ax != null) leader(c, ax, ay, side > 0 ? x + 14 : x - 14, y + 24, 'rgba(255,220,212,0.9)', 2.5, p);
    chip(c, text, x, y, { f: MONO(o2.fs || 24, 700), bg: o2.bg || 'rgba(58,7,11,0.85)', fg: '#fff', stroke: o2.stroke || 'rgba(255,255,255,0.7)', sw: 1.5, a: side > 0 ? 'left' : 'right', alpha: p, ls: 1 });
    if (sub) txt(c, sub, side > 0 ? x + 4 : x - 4, y + 76, { f: MONO(22), c: '#ffd9d0', a: side > 0 ? 'left' : 'right', alpha: p, st: 'rgba(40,4,8,0.8)', sw: 6 }); c.restore(); };
  // intro labels
  lab('FOOT: CLOCKWISE', null, 360, 800, 300, 870, 0.9, TL.flip0, 1, { stroke: C.foot });
  lab('HAND: DRAW A 6', null, 690, 380, 560, 455, TL.handOn, TL.h2, -1, { stroke: C.hand });
  // flip flashes
  const flipLab = (t0, tOut) => { const q = inn(t, t0, 0.3) * (1 - span(t, tOut, tOut + 0.3)); if (q <= 0) return; c.save(); c.globalAlpha = q; const s = 1 + 0.25 * pulse(t, t0, 0.5);
    c.translate(400, 860); c.scale(s, s); chip(c, 'FLIPPED!', 0, -30, { f: HEAD(46), bg: 'rgba(110,10,20,0.92)', fg: '#fff', stroke: C.bad, sw: 3, a: 'left', ls: 1 }); c.restore(); };
  flipLab(TL.flip0 + 0.2, TL.h1 - 0.2); flipLab(TL.flip1 + 0.2, TL.h1Out);
  { const q = inn(t, TL.broken, 0.4) * (1 - span(t, TL.h1Out, TL.h1Out + 0.3)); if (q > 0) chip(c, 'OR THE 6 FALLS APART', 690, 760, { f: MONO(22, 700), bg: 'rgba(58,7,11,0.88)', fg: '#ffd9d0', stroke: C.hand, sw: 1.5, a: 'right', alpha: q, ls: 1 }); }
  // line 2: direction arrows on both limbs
  { const q = inn(t, TL.arrows, 0.5) * (1 - span(t, TL.h2Out, TL.h2Out + 0.3)); if (q > 0) {
    circArrow(c, SIX.cx, SIX.cy + 30, 150, -2.2, 3.6, -1, C.hand, 7, q); circArrow(c, FT.cx, FT.cy, 118, -1.0, 3.6, 1, C.foot, 7, q);
    chip(c, 'HAND ↺', 690, 790, { f: MONO(26, 700), bg: 'rgba(58,7,11,0.88)', fg: '#fff', stroke: C.hand, sw: 2, a: 'right', alpha: q, ls: 1 });
    chip(c, 'FOOT ↻', 390, 960, { f: MONO(26, 700), bg: 'rgba(58,7,11,0.88)', fg: '#fff', stroke: C.foot, sw: 2, a: 'left', alpha: q, ls: 1 }); } }
  { const q = inn(t, TL.opp, 0.4) * (1 - span(t, TL.h2Out, TL.h2Out + 0.3)); if (q > 0) { c.save(); c.globalAlpha = q; const s = 1 + 0.2 * pulse(t, TL.opp, 0.5); c.translate(360, 395); c.scale(s, s); chip(c, 'SAME SIDE · OPPOSITE WAYS', 0, -10, { f: MONO(26, 700), bg: 'rgba(110,10,20,0.92)', fg: '#fff', stroke: C.bad, sw: 2, a: 'center', ls: 1 }); c.restore(); } }
  // line 3: brain labels
  lab('LEFT HALF', null, 20, 360, BR.x - 80, BR.y - 10, TL.brain + 0.3, TL.h3Out, 1, { stroke: C.brain });
  lab('RIGHT HAND', null, 690, 820, htip[0] + 10, htip[1] + 40, TL.wires + 0.4, TL.h3Out, -1, { stroke: C.hand, fs: 22 });
  lab('RIGHT FOOT', null, 390, 980, FT.ankle[0] + 40, FT.ankle[1] + 10, TL.wires + 0.8, TL.h3Out, 1, { stroke: C.foot, fs: 22 });
  // line 4: same way vs opposite
  { const q = inn(t, TL.same + 0.2, 0.4) * (1 - span(t, TL.oppo - 0.1, TL.oppo + 0.2)); if (q > 0) chip(c, 'BOTH ↺  ✓ EASY', 390, 965, { f: MONO(26, 700), bg: 'rgba(20,70,50,0.92)', fg: C.ok, stroke: C.ok, sw: 2, a: 'left', alpha: q, ls: 1 }); }
  { const q = inn(t, TL.focus, 0.4) * (1 - span(t, TL.h4Out, TL.h4Out + 0.3)); if (q > 0) { chip(c, 'OPPOSITE = HUGE FOCUS', 690, 940, { f: MONO(24, 700), bg: 'rgba(110,10,20,0.92)', fg: '#fff', stroke: C.bad, sw: 2, a: 'right', alpha: q, ls: 1 }); } }
  lab('SAME-SIDE LIMBS', 'like to turn together', 690, 820, 560, 720, TL.same + 0.4, TL.oppo - 0.1, -1, { stroke: C.ok, fs: 22 });
  // line 5: snap
  { const q = inn(t, TL.snap, 0.3) * (1 - span(t, TL.h5Out, TL.h5Out + 0.3)); if (q > 0) { c.save(); c.globalAlpha = q; const s = 1 + 0.3 * pulse(t, TL.snap, 0.5); c.translate(400, 860); c.scale(s, s); chip(c, 'SNAP!', 0, -30, { f: HEAD(50), bg: 'rgba(110,10,20,0.92)', fg: '#fff', stroke: C.bad, sw: 3, a: 'left', ls: 1 }); c.restore(); } }
  // line 6: left foot
  lab('LEFT FOOT', 'other brain half', 390, 800, 300, 860, TL.left + 0.2, TL.ask2, 1, { stroke: C.ok });
  { const q = inn(t, TL.easy, 0.4) * (1 - span(t, TL.ask2, TL.ask2 + 0.3)); if (q > 0) chip(c, 'USUALLY EASIER ✓', 690, 940, { f: MONO(24, 700), bg: 'rgba(20,70,50,0.92)', fg: C.ok, stroke: C.ok, sw: 2, a: 'right', alpha: q, ls: 1 }); }

  // HUD: two direction dials + speed; swaps for YES / NO at the end
  { const p = inn(t, 0.3, 0.4) * (1 - span(t, TL.ask2, TL.ask2 + 0.4)); if (p > 0) { c.save(); c.globalAlpha = p;
    const fd = dirAt(t), phi = footPhi(t), fl = fd < 0, flr = flipped(t);
    // foot dial
    txt(c, 'FOOT', 54, 1080, { f: MONO(24, 700), c: '#bfe8ff', ls: 3 });
    c.save(); c.strokeStyle = 'rgba(255,255,255,0.2)'; c.lineWidth = 6; c.beginPath(); c.arc(100, 1150, 40, 0, TAU); c.stroke(); c.restore();
    circArrow(c, 100, 1150, 40, phi - (fd > 0 ? 2.6 : -2.6), 2.6, fd > 0 ? 1 : -1, flr ? C.bad : fl ? C.ok : C.foot, 6, 1);
    txt(c, fl ? 'ANTI' : 'CLOCK', 160, 1145, { f: HEAD(40), c: flr ? C.bad : fl ? C.ok : '#fff' }); txt(c, fl ? 'CLOCKWISE' : 'WISE', 160, 1182, { f: MONO(20, 700), c: '#ffd9d0', ls: 2 });
    // hand dial (always anticlockwise)
    const hp = -t * TAU / SIXPER;
    txt(c, 'HAND', 400, 1080, { f: MONO(24, 700), c: '#ffe0b0', ls: 3 });
    c.save(); c.strokeStyle = 'rgba(255,255,255,0.2)'; c.lineWidth = 6; c.beginPath(); c.arc(446, 1150, 40, 0, TAU); c.stroke(); c.restore();
    circArrow(c, 446, 1150, 40, hp + 2.6, 2.6, -1, C.hand, 6, t > TL.handOn ? 1 : 0.3);
    txt(c, 'ANTI', 506, 1145, { f: HEAD(40), c: '#fff' }); txt(c, 'CLOCKWISE', 506, 1182, { f: MONO(20, 700), c: '#ffd9d0', ls: 2 });
    const sp = speedAt(t); if (sp > 1.05) txt(c, `SPEED ×${sp.toFixed(1)}`, 666, 1080, { f: MONO(22, 700), c: '#fff', a: 'right', ls: 1 });
    c.restore(); } }
  { const p0 = inn(t, TL.yes, 0.4), p1 = inn(t, TL.no, 0.4); if (p0 > 0) { c.save(); c.globalAlpha = p0; c.translate(0, (1 - p0) * 30); chip(c, 'YES', 200, 1070, { f: HEAD(80), bg: 'rgba(20,90,60,0.9)', fg: '#fff', stroke: C.ok, sw: 3, a: 'center', ls: 2 }); c.restore();
    c.save(); c.globalAlpha = p1; c.translate(0, (1 - p1) * 30); chip(c, 'NO', 520, 1070, { f: HEAD(80), bg: 'rgba(120,20,16,0.9)', fg: '#fff', stroke: C.accent, sw: 3, a: 'center', ls: 2 }); c.restore(); } }
}
function explainer(ctx, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
  fillAll(ctx, C.bg);
  ctx.save(); for (let i = 0; i < 12; i++) { const r = 40 + (i * 37) % 70, x = (i * 173) % 720 + Math.sin(t * 0.3 + i) * 20, y = ((i * 311) % 1400 - t * (8 + i * 2) + 1400) % 1400 - 60; ctx.fillStyle = rg(ctx, x, y, 0, r, [[0, 'rgba(201,29,44,0.28)'], [1, 'rgba(201,29,44,0)']]); ctx.fillRect(x - r, y - r, 2 * r, 2 * r); } ctx.restore();
  const z = 1 + 0.015 * Math.sin(t * 0.25) + (punch(t, [TL.flip0 + 0.2, TL.flip1 + 0.2, TL.opp, TL.snap], 0.03, 0.4) - 1);
  ctx.save(); cam(ctx, W / 2, 680, z);
  const ftip = drawFoot(ctx, t), htip = drawHand(ctx, t); drawBrain(ctx, t, ftip, htip);
  ctx.restore();
  ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, W * 0.55, H * 0.48, 20, H * 0.5, [[0, 'rgba(255,110,80,0.12)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
  vignette(ctx, 0.6, 0.25, 0.75);
  overlay(ctx, t, ftip, htip); grain(ctx, t, 0.04);
}

// =================================== SOUND SCORE ===================================
// Playful and a little dizzy: a light pad and pulse, soft whirls each foot circle, a scratchy pen line for each 6,
// a wobble + thud when the foot flips, a warm chord for the brain, rising whirls for the speed-up, YES / NO stingers.
function whirl(k, t0, d, g, up = 1) { k.hiss(t0, { dur: d, filter: 'bandpass', ff: [[0, 900], [d * 0.5, 1500 * up], [d, 900]], q: 2, gain: 0.05 * g, a: d * 0.3, soft: true }); }
function scoreSound(k) {
  const vo = !!k.vo; k = gainKit(k, 2.0);
  padBed(k, 0, TL.D, { bpm: 96, chords: [['D3', 'A3', 'F4'], ['Bb2', 'F3', 'D4'], ['G2', 'D3', 'Bb3'], ['A2', 'E3', 'C#4']], cut: 1100, gain: 0.8 });
  const beat = 60 / 96; for (let t = 0.05; t < TL.D - 0.3; t += beat) k.voice(t, { f: [[0, 90], [0.06, 50]], dur: 0.14, gain: vo ? 0.12 : 0.3 });
  for (let t = 0.2; t < TL.D - 1; ) { const sp = speedAt(t), d = PER / sp; whirl(k, t, Math.min(d, 1.2), vo ? 0.7 : 1.1, sp); t += d; }
  for (let t = TL.handOn; t < TL.D - 1; t += SIXPER) SND.scratch(k, t, 0.5, 0.3, vo ? 0.35 : 0.6);
  TL.title.forEach((t) => SND.tick1(k, t, 0, 0.8)); SND.tick1(k, TL.ask, 0, 0.7);
  [TL.flip0, TL.flip1, TL.snap].forEach((t) => { k.voice(t, { type: 'triangle', f: [[0, 520], [0.12, 680], [0.24, 420], [0.36, 600]], dur: 0.4, gain: 0.07 }); SND.thud(k, t + 0.2, 0.6); });
  [TL.h1, TL.h2, TL.h3, TL.h4, TL.h5, TL.h6].forEach((t) => SND.tick1(k, t, 0, 0.7));
  SND.swipe(k, TL.arrows, -0.3, 0.7); SND.beep(k, TL.opp, 330, 0.18, 0.8);
  k.play('whoosh', TL.brain, { dur: 0.8, gain: 0.25, top: 1500, dir: 1, soft: true }); SND.chord(k, TL.wires, ['D5', 'F5', 'A5'], 0.8, 1.4);
  SND.chime(k, TL.same + 0.2, -0.3, 0.7, ['A5', 'D6']); SND.beep(k, TL.focus, 300, 0.2, 0.8);
  for (let i = 0; i < 5; i++) SND.tap(k, TL.fast + i * 0.26, -0.3 + i * 0.15, 0.5, 500 + i * 90);
  SND.bloop(k, TL.left, 0, 0.8); SND.chime(k, TL.easy, 0.3, 0.8, ['D6', 'A6']); SND.tick1(k, TL.ask2, 0, 0.8);
  SND.swipe(k, TL.yes, -0.3, 1); SND.swipe(k, TL.no, 0.3, 1); k.play('shimmer', TL.no + 0.3, { gain: 0.7 });
}
