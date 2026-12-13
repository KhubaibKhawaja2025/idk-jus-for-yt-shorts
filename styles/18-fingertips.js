// =====================================================================================================
// STYLE: Bio Glow
// Inside the body: glowing tissue on deep red, labels on leader lines, a live HUD.
// Topic: "Eyes closed, arms wide: can you touch your index fingertips together?" (proprioception: muscle spindles inside
// muscles report each muscle's length and how fast it changes; Golgi tendon organs where muscle meets tendon report force;
// the brain fuses these into a sense of where the body is, often called the "sixth sense"; term coined in 1906.)
// =====================================================================================================
const C = { bg: '#3a070b', ink: '#ffffff', accent: '#ff8f7d', sp: '#7fd3ff', gt: '#ffb45a', bad: '#ff4d5e', ok: '#9ff0c0', sig: '#ff6f8f' };
const HEAD = (px) => `700 ${px}px "Space Grotesk", system-ui, sans-serif`, MONO = (px, w = 500) => `${w} ${px}px "JetBrains Mono", ui-monospace, monospace`;

// ---------- the timeline, set from the narration ----------
// Narration lines start at 0.25, 8.25, 11.78, 18.44, 22.33, 28.79 and 31.69 s.
const TL = {
  D: 36.9,
  title: [0.25, 0.45, 0.8, 1.0], eyes: 0.6, wide: 1.4, reach: [2.2, 4.0], meet: 4.05, first: 4.7, ask: 5.9, titleOut: 7.9,
  h1: 8.25, q: 8.9, h1Out: 11.4,
  h2: 11.78, spindle: 13.96, len: 15.6, speed: 17.3, h2Out: 18.1,
  h3: 18.44, gto: 18.8, pull: 20.3, h3Out: 21.95,
  h4: 22.33, map: 22.9, word: 25.43, sixth: 27.19, h4Out: 28.5,
  h5: 28.79, year: 29.7, h5Out: 31.35,
  h6: 31.69, yes: 34.1, no: 34.6,
};
const sceneB = (t) => inn(t, 11.45, 0.5) * (1 - span(t, 21.9, 22.4));
const eyesShut = (t) => inn(t, TL.eyes, 0.3);
// arm pose: 0 = down, 1 = out wide, 2 = fingertips together in front of the chest
const pose = (t) => t < TL.reach[0] ? ez.inout3(span(t, 0.9, TL.wide + 0.5)) : 1 + 2 * ez.inout3(span(t, TL.reach[0], TL.reach[1]));
const SHY = 640, SHX = 78, CX = 360;
function armPts(t, s) {
  const p = pose(t), sx = CX + s * SHX, sy = SHY;
  const P = [ // [elbow, hand] offsets from shoulder for each key pose (s = +1 right side of screen)
    [[18, 140], [26, 270]], [[116, -6], [218, -12]], [[118, 30], [196, 62]], [[70, 108], [-6, 96]]];
  const a = Math.floor(Math.min(p, 2.999)), u = p - a, A = P[a], B = P[a + 1];
  const lift = 0;
  const e = [sx + s * lerp(A[0][0], B[0][0], u), sy + lerp(A[0][1], B[0][1], u) - lift * 0.5];
  const h = [sx + s * lerp(A[1][0], B[1][0], u), sy + lerp(A[1][1], B[1][1], u) - lift];
  // index finger points to the midline; tip ends at CX +/- 3 when together
  const ang = Math.atan2(h[1] - e[1], h[0] - e[0]), tip = p > 2.5 ? [lerp(h[0] + Math.cos(ang) * 40, CX + s * 3, ez.inout3(span(p, 2.5, 3))), lerp(h[1] + Math.sin(ang) * 40, h[1] - 4, ez.inout3(span(p, 2.5, 3)))] : [h[0] + Math.cos(ang) * 40, h[1] + Math.sin(ang) * 40];
  return { s: [sx, sy], e, h, tip };
}
const gapCm = (t) => { const L = armPts(t, -1).tip, R = armPts(t, 1).tip; return Math.max(0, Math.round((R[0] - L[0] - 6) / 4)); };

// ---------- the figure (an original, faceless glowing body) ----------
function drawBody(c, t, mapA) {
  c.save();
  // torso
  c.fillStyle = lg(c, 250, 0, 470, 0, [[0, '#5a1015'], [0.45, '#7a1d22'], [1, '#2a0407']]); c.shadowColor = 'rgba(255,111,100,0.5)'; c.shadowBlur = 36;
  c.beginPath(); c.moveTo(CX - 96, SHY - 18); c.quadraticCurveTo(CX, SHY - 40, CX + 96, SHY - 18); c.quadraticCurveTo(CX + 112, 820, CX + 84, 1010); c.lineTo(CX - 84, 1010); c.quadraticCurveTo(CX - 112, 820, CX - 96, SHY - 18); c.closePath(); c.fill(); c.shadowBlur = 0;
  c.strokeStyle = C.accent; c.lineWidth = 3.5; c.globalAlpha = 0.85; c.stroke(); c.globalAlpha = 1;
  // neck + head
  c.fillStyle = '#5a1015'; rr(c, CX - 24, 520, 48, 80, 14); c.fill();
  c.fillStyle = rg(c, CX - 22, 440, 8, 90, [[0, '#8a2a2e'], [0.7, '#5a1015'], [1, '#2a0407']]); c.shadowColor = 'rgba(255,111,100,0.55)'; c.shadowBlur = 34;
  c.beginPath(); c.ellipse(CX, 470, 64, 78, 0, 0, TAU); c.fill(); c.shadowBlur = 0; c.strokeStyle = C.accent; c.lineWidth = 3.5; c.stroke();
  // gloss
  c.fillStyle = rg(c, CX - 26, 432, 2, 40, [[0, 'rgba(255,210,200,0.35)'], [1, 'rgba(255,210,200,0)']]); c.fillRect(CX - 70, 390, 90, 90);
  // eyes: open -> closed
  const s = eyesShut(t);
  [-1, 1].forEach((k) => { const ex = CX + k * 26, ey = 474; c.save(); c.translate(ex, ey);
    if (s < 1) { c.globalAlpha = 1 - s; c.fillStyle = '#ffe9e2'; c.beginPath(); c.ellipse(0, 0, 14, 8 * (1 - s) + 0.1, 0, 0, TAU); c.fill(); c.fillStyle = '#2a0407'; c.beginPath(); c.arc(0, 0, 5 * (1 - s) + 0.1, 0, TAU); c.fill(); c.globalAlpha = 1; }
    if (s > 0) { c.globalAlpha = s; c.strokeStyle = '#ffd9d0'; c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-14, -1); c.quadraticCurveTo(0, 8, 14, -1); c.stroke(); }
    c.restore(); });
  // the brain inside the head glows when it builds the map
  const bA = Math.max(inn(t, TL.h1, 0.5) * (1 - span(t, 11.2, 11.6)), mapA);
  if (bA > 0.01) { c.save(); c.globalAlpha = bA; c.fillStyle = rg(c, CX, 448, 4, 52, [[0, 'rgba(255,190,190,0.95)'], [0.6, 'rgba(255,111,143,0.6)'], [1, 'rgba(255,111,143,0)']]); blob(c, CX, 448, 44, 'brn', 0.08, 20, 0.75); c.fill();
    c.strokeStyle = 'rgba(110,20,30,0.6)'; c.lineWidth = 3; c.beginPath(); c.moveTo(CX, 418); c.lineTo(CX, 478); c.stroke(); c.restore(); }
  // arms (behind the hands, in front of the torso)
  [-1, 1].forEach((k) => { const A = armPts(t, k);
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = C.accent; c.lineWidth = 50; c.shadowColor = 'rgba(255,111,100,0.6)'; c.shadowBlur = 20; c.beginPath(); c.moveTo(...A.s); c.lineTo(...A.e); c.lineTo(...A.h); c.stroke(); c.shadowBlur = 0;
    c.strokeStyle = lg(c, A.s[0], A.s[1] - 30, A.s[0], A.s[1] + 30, [[0, '#8a2a2e'], [0.5, '#6a161c'], [1, '#3a070b']]); c.lineWidth = 44; c.beginPath(); c.moveTo(...A.s); c.lineTo(...A.e); c.lineTo(...A.h); c.stroke();
    // hand + index finger
    c.fillStyle = rg(c, A.h[0] - 6, A.h[1] - 6, 3, 34, [[0, '#f6cfae'], [1, '#b0704f']]); c.beginPath(); c.arc(A.h[0], A.h[1], 28, 0, TAU); c.fill();
    c.strokeStyle = '#e8b18e'; c.lineWidth = 17; c.beginPath(); c.moveTo(...A.h); c.lineTo(...A.tip); c.stroke();
    c.fillStyle = 'rgba(255,236,226,0.95)'; c.beginPath(); c.arc(A.tip[0], A.tip[1], 9, 0, TAU); c.fill();
    c.restore(); });
  // spark when the fingertips meet
  const m = pulse(t, TL.meet, 0.9); if (m > 0) { const y = armPts(t, 1).tip[1]; c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = rg(c, CX, y, 0, 90, [[0, `rgba(255,255,255,${0.95 * m})`], [0.3, `rgba(255,180,150,${0.6 * m})`], [1, 'rgba(255,111,143,0)']]); c.fillRect(CX - 90, y - 90, 180, 180); c.restore(); }
  c.restore();
}
// nerve signals from the arms to the brain (line 1 and the body map)
function signals(c, t, a, nodes) {
  if (a <= 0.01) return; c.save(); c.globalAlpha = a;
  nodes.forEach(([x, y], i) => { const cx = (x + CX) / 2 + (x < CX ? -40 : 40), cy = (y + 440) / 2;
    c.strokeStyle = 'rgba(255,111,143,0.5)'; c.lineWidth = 3; c.setLineDash([5, 9]); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(cx, cy, CX, 448); c.stroke(); c.setLineDash([]);
    for (let k = 0; k < 2; k++) { const u = ((t * 0.8 + k / 2 + i * 0.17) % 1), px = (1 - u) * (1 - u) * x + 2 * u * (1 - u) * cx + u * u * CX, py = (1 - u) * (1 - u) * y + 2 * u * (1 - u) * cy + u * u * 448;
      c.fillStyle = rg(c, px, py, 0, 14, [[0, 'rgba(255,255,255,1)'], [1, 'rgba(255,111,143,0)']]); c.fillRect(px - 14, py - 14, 28, 28); }
    c.fillStyle = rg(c, x, y, 0, 20, [[0, 'rgba(255,240,230,1)'], [0.4, 'rgba(255,111,143,0.8)'], [1, 'rgba(255,111,143,0)']]); c.fillRect(x - 20, y - 20, 40, 40); });
  c.restore();
}
const mapNodes = (t) => { const L = armPts(t, -1), R = armPts(t, 1); return [L.s, L.e, L.h, R.s, R.e, R.h, [CX - 60, 990], [CX + 60, 990]]; };

// ---------- scene B: inside a muscle ----------
const stretch = (t) => 0.5 + 0.5 * Math.sin((t - 11.5) * 1.9);
function muscle(c, t, a) {
  c.save(); c.globalAlpha = a;
  const st = stretch(t), x0 = 70, x1 = 520 + st * 40, cy = 700, r = 120 - st * 22;
  // bone at the right
  c.fillStyle = lg(c, 0, 600, 0, 800, [[0, '#f3e4d8'], [1, '#bfa596']]); rr(c, 640, 560, 70, 280, 30); c.fill();
  // tendon
  c.fillStyle = lg(c, 0, cy - 26, 0, cy + 26, [[0, '#ffffff'], [0.5, '#e9d6cc'], [1, '#bca49a']]); c.beginPath(); c.moveTo(x1 - 30, cy - 34); c.lineTo(650, cy - 22); c.lineTo(650, cy + 22); c.lineTo(x1 - 30, cy + 34); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(150,120,110,0.6)'; c.lineWidth = 2; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(x1 - 20, cy + i * 11); c.lineTo(650, cy + i * 8); c.stroke(); }
  // muscle belly
  c.beginPath(); c.moveTo(x0, cy - 34); c.bezierCurveTo(x0 + 110, cy - r - 10, x1 - 110, cy - r - 10, x1, cy - 34); c.lineTo(x1, cy + 34); c.bezierCurveTo(x1 - 110, cy + r + 10, x0 + 110, cy + r + 10, x0, cy + 34); c.closePath();
  c.fillStyle = lg(c, 0, cy - r, 0, cy + r, [[0, '#d0485a'], [0.45, '#9a1f2c'], [1, '#4a0a12']]); c.shadowColor = 'rgba(255,111,100,0.6)'; c.shadowBlur = 40; c.fill(); c.shadowBlur = 0;
  c.strokeStyle = C.accent; c.lineWidth = 3; c.stroke();
  c.save(); c.clip(); c.strokeStyle = 'rgba(255,190,180,0.22)'; c.lineWidth = 3;
  for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(x0, cy + i * 6); c.quadraticCurveTo((x0 + x1) / 2, cy + i * (r / 6.5), x1, cy + i * 6); c.stroke(); }
  c.fillStyle = rg(c, (x0 + x1) / 2 - 60, cy - r * 0.55, 4, 120, [[0, 'rgba(255,220,210,0.35)'], [1, 'rgba(255,220,210,0)']]); c.fillRect(x0, cy - r - 20, x1 - x0, r);
  c.restore();
  // muscle spindles (capsule + coiled nerve ending)
  const spA = inn(t, 12.3, 0.5);
  spindles(t).forEach(([sx, sy, sl], i) => { c.save(); c.globalAlpha = a * spA;
    c.fillStyle = 'rgba(255,235,230,0.35)'; c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 2; c.beginPath(); c.ellipse(sx, sy, sl, 13, 0, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = C.sp; c.shadowColor = C.sp; c.shadowBlur = 14 + 10 * Math.sin(t * 8 + i); c.lineWidth = 3; c.beginPath();
    for (let k = 0; k <= 40; k++) { const u = k / 40, x = sx - sl * 0.5 + u * sl, y = sy + Math.sin(u * Math.PI * 10) * 9; k ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    c.beginPath(); c.moveTo(sx, sy - 8); c.quadraticCurveTo(sx + 10, sy - 60, sx + 30, 520); c.stroke(); c.shadowBlur = 0; c.restore(); });
  // Golgi tendon organ at the muscle-tendon junction
  const gA = inn(t, TL.gto, 0.5); if (gA > 0) { const gx = x1 - 6; c.save(); c.globalAlpha = a * gA; c.strokeStyle = C.gt; c.shadowColor = C.gt; c.shadowBlur = 18 + 18 * stretch(t) * inn(t, TL.pull, 0.4); c.lineWidth = 3;
    for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(gx - 22, cy - 20 + k * 8); c.bezierCurveTo(gx - 6, cy - 30 + k * 10, gx + 6, cy - 10 + k * 6, gx + 24, cy - 20 + k * 8); c.stroke(); }
    c.beginPath(); c.moveTo(gx, cy - 26); c.quadraticCurveTo(gx - 10, cy - 90, gx + 20, 520); c.stroke(); c.shadowBlur = 0; c.restore(); }
  c.restore();
}
const spindles = (t) => { const st = stretch(t), x1 = 520 + st * 40, x0 = 70; return [[x0 + (x1 - x0) * 0.32, 676, 46 + st * 12], [x0 + (x1 - x0) * 0.58, 728, 46 + st * 12]]; };

function overlay(c, t) {
  c.fillStyle = lg(c, 0, 0, 0, 340, [[0, 'rgba(30,2,5,0.9)'], [1, 'rgba(30,2,5,0)']]); c.fillRect(0, 0, W, 340);
  c.fillStyle = lg(c, 0, 1010, 0, H, [[0, 'rgba(30,2,5,0)'], [0.35, 'rgba(30,2,5,0.85)'], [1, 'rgba(30,2,5,0.95)']]); c.fillRect(0, 1010, W, H - 1010);
  // title
  { const o = 1 - span(t, TL.titleOut - 0.3, TL.titleOut); if (o > 0) { c.save(); c.globalAlpha = o;
    wordLine(c, [['TOUCH', TL.title[0]], ['YOUR', TL.title[1]]], 50, 140, HEAD(80), C.ink, t); wordLine(c, [['FINGERTIPS?', TL.title[2]]], 50, 228, HEAD(80), C.accent, t);
    const p = inn(t, 0.6, 0.4) * (1 - span(t, TL.ask - 0.2, TL.ask)); if (p > 0) chip(c, 'EYES CLOSED. ARMS WIDE.', 50, 266, { f: MONO(26, 700), bg: 'rgba(120,20,16,0.8)', fg: '#fff', stroke: C.accent, sw: 2, alpha: p, ls: 1 });
    const q = inn(t, TL.ask, 0.4); if (q > 0) chip(c, 'FIRST TRY? COMMENT YES OR NO', 50, 266, { f: MONO(26, 700), bg: 'rgba(120,20,16,0.88)', fg: '#fff', stroke: '#fff', sw: 2, alpha: q, ls: 1 }); c.restore(); } }
  const head = (a, b, t0, tOut) => { const o = 1 - span(t, tOut, tOut + 0.35); if (t < t0 || o <= 0) return; c.save(); c.globalAlpha = o; wordLine(c, a.split(' ').map((w, i) => [w, t0 + i * 0.12]), 50, 132, HEAD(58), C.ink, t); wordLine(c, b.split(' ').map((w, i) => [w, t0 + 0.26 + i * 0.12]), 50, 212, HEAD(72), C.accent, t); c.restore(); };
  head('EYES SHUT, SO HOW', 'DOES IT KNOW?', TL.h1, TL.h1Out); head('STRETCH SENSORS', 'IN EVERY MUSCLE', TL.h2, TL.h2Out); head('TENDON SENSORS', 'FEEL THE PULL', TL.h3, TL.h3Out);
  head('YOUR BRAIN DRAWS', 'A LIVE BODY MAP', TL.h4, TL.h4Out); head('THE NAME DATES', 'BACK TO 1906', TL.h5, TL.h5Out); head('BE HONEST:', 'DID THEY MEET?', TL.h6, TL.D + 1);
  const lab = (text, x, y, ax, ay, t0, tOut, side = 1, o2 = {}) => { const p = inn(t, t0, 0.55), o = tOut ? 1 - span(t, tOut, tOut + 0.3) : 1; if (p <= 0 || o <= 0) return; c.save(); c.globalAlpha = o;
    if (ax != null) leader(c, ax, ay, o2.lx != null ? o2.lx : side > 0 ? x + 14 : x - 14, y + (o2.ly != null ? o2.ly : 24), 'rgba(255,220,212,0.9)', 2.5, p);
    chip(c, text, x, y, { f: MONO(o2.fs || 24, 700), bg: o2.bg || 'rgba(58,7,11,0.88)', fg: '#fff', stroke: o2.stroke || 'rgba(255,255,255,0.7)', sw: 1.5, a: o2.a || (side > 0 ? 'left' : 'right'), alpha: p, ls: 1 }); c.restore(); };
  const A = 1 - sceneB(t);
  if (A > 0.02) { c.save(); c.globalAlpha = A;
    lab('EYES CLOSED', 690, 360, CX + 30, 476, TL.eyes, TL.h1, -1, { stroke: C.ok, lx: 560, ly: 46 });
    { const tp = armPts(t, 1).tip; lab('FINGERTIPS MEET?', 690, 860, CX + 4, tp[1] + 10, TL.meet, TL.h1, -1, { stroke: C.accent, lx: 560, ly: 0 }); }
    { const p = inn(t, TL.q, 0.4) * (1 - span(t, 11.1, 11.4)); if (p > 0) txt(c, '?', CX + 110, 420, { f: HEAD(110), c: '#fff', alpha: p * (0.7 + 0.3 * Math.sin(t * 6)), st: 'rgba(58,7,11,0.7)', sw: 10, glow: 'rgba(255,111,143,0.9)', gb: 30 }); }
    lab('BRAIN', 40, 360, CX - 40, 448, TL.h1 + 0.4, 11.1, 1, { stroke: C.sig, lx: 150, ly: 46 });
    // body map
    lab('PROPRIOCEPTION', 360, 880, null, null, TL.word, TL.h5, 1, { fs: 34, a: 'center', stroke: C.sig, bg: 'rgba(110,10,20,0.92)' });
    lab('YOUR "SIXTH SENSE"', 360, 950, null, null, TL.sixth, TL.h5, 1, { fs: 26, a: 'center', stroke: C.ok });
    { const p = inn(t, TL.year, 0.3); if (p > 0 && t < TL.h5Out + 0.3) { const o = 1 - span(t, TL.h5Out, TL.h5Out + 0.3); txt(c, '1906', 360, 950, { f: HEAD(130), c: '#fff', a: 'center', alpha: o * p, s: 0.6 + 0.4 * pop(t, TL.year, 0.5), glow: 'rgba(255,111,143,0.95)', gb: 40, st: 'rgba(58,7,11,0.75)', sw: 10 }); } }
    c.restore(); }
  const B = sceneB(t);
  if (B > 0.02) { c.save(); c.globalAlpha = B; const sp = spindles(t);
    lab('MUSCLE SPINDLE', 40, 380, sp[0][0], sp[0][1] - 14, TL.spindle, TL.h2Out, 1, { stroke: C.sp, lx: 120, ly: 46 });
    lab('LENGTH', 40, 900, sp[1][0] - 20, sp[1][1] + 14, TL.len, TL.h2Out, 1, { stroke: C.sp, lx: 120, ly: 0 });
    lab('+ SPEED', 200, 900, null, null, TL.speed, TL.h2Out, 1, { stroke: C.sp });
    lab('MUSCLE', 40, 560, 140, 640, 11.9, TL.h2, 1, { lx: 110, ly: 46 }); lab('TENDON', 690, 880, 610, 712, 12.1, TL.h3Out, -1, { lx: 610, ly: 0 });
    { const gx = 520 + stretch(t) * 40 - 6; lab('TENDON SENSOR', 690, 380, gx, 670, TL.gto, TL.h3Out, -1, { stroke: C.gt, lx: 560, ly: 46 }); }
    lab('= FORCE', 690, 950, null, null, TL.pull, TL.h3Out, -1, { stroke: C.gt });
    c.restore(); }
  // HUD
  { const p = inn(t, 0.4, 0.4) * (1 - span(t, TL.h6 + 1.6, TL.h6 + 2.0)); if (p > 0) { c.save(); c.globalAlpha = p;
    const inB = sceneB(t) > 0.5;
    if (!inB) { const g = gapCm(t); txt(c, 'FINGERTIP GAP', 54, 1080, { f: MONO(24, 700), c: '#ffc2b8', ls: 3 });
      txt(c, String(g), 50, 1192, { f: HEAD(100), c: '#fff', glow: g === 0 ? 'rgba(159,240,192,0.9)' : 'rgba(255,200,190,0.6)', gb: 30, s: 1 + 0.25 * pulse(t, TL.meet, 0.4) });
      txt(c, 'CM', 50 + textW(c, String(g), HEAD(100)) + 14, 1180, { f: MONO(26, 700), c: '#ffd9d0' }); }
    else { const st = stretch(t), pull = 1 - st; txt(c, 'MUSCLE', 54, 1080, { f: MONO(24, 700), c: '#ffc2b8', ls: 3 });
      [['LENGTH', st, C.sp, 1120], ['PULL', t > TL.gto ? pull : 0, C.gt, 1170]].forEach(([nm, v, col, y]) => { txt(c, nm, 54, y + 8, { f: MONO(20, 700), c: col }); c.fillStyle = 'rgba(255,255,255,0.15)'; rr(c, 150, y - 12, 210, 22, 11); c.fill();
        c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 12; rr(c, 150, y - 12, 20 + 190 * v, 22, 11); c.fill(); c.shadowBlur = 0; }); }
    txt(c, 'SIGNALS TO BRAIN', 410, 1080, { f: MONO(22, 700), c: '#ffd9c0', ls: 2 });
    const on = t > TL.h1;
    c.strokeStyle = C.sig; c.lineWidth = 3; c.shadowColor = C.sig; c.shadowBlur = 10; c.beginPath();
    for (let i = 0; i <= 80; i++) { const x = 410 + i * 3.3, tt = t * 7 - i * 0.2, amp = on ? 26 * Math.abs(Math.sin(tt * 1.1)) * (0.5 + 0.5 * Math.sin(tt * 2.7)) : 2;
      const y = 1150 - amp * Math.sin(tt * 4.3 + i * 0.6); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.shadowBlur = 0;
    c.restore(); } }
  { const p0 = inn(t, TL.yes, 0.4), p1 = inn(t, TL.no, 0.4); if (p0 > 0) { c.save(); c.globalAlpha = p0; c.translate(0, (1 - p0) * 30); chip(c, 'YES', 195, 1070, { f: HEAD(76), bg: 'rgba(20,90,60,0.92)', fg: '#fff', stroke: C.ok, sw: 3, a: 'center', ls: 2 }); c.restore();
    c.save(); c.globalAlpha = p1; c.translate(0, (1 - p1) * 30); chip(c, 'NO', 525, 1070, { f: HEAD(76), bg: 'rgba(110,10,20,0.92)', fg: '#fff', stroke: C.bad, sw: 3, a: 'center', ls: 2 }); c.restore(); } }
}
function explainer(ctx, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
  fillAll(ctx, C.bg);
  ctx.save(); for (let i = 0; i < 12; i++) { const r = 40 + (i * 37) % 70, x = (i * 173) % 720 + Math.sin(t * 0.3 + i) * 20, y = ((i * 311) % 1400 - t * (8 + i * 2) + 1400) % 1400 - 60; ctx.fillStyle = rg(ctx, x, y, 0, r, [[0, 'rgba(201,29,44,0.28)'], [1, 'rgba(201,29,44,0)']]); ctx.fillRect(x - r, y - r, 2 * r, 2 * r); } ctx.restore();
  const b = sceneB(t), z = punch(t, [TL.meet, TL.word, TL.year, TL.h6], 0.03, 0.4);
  if (b < 0.99) { ctx.save(); cam(ctx, 360, 700, z * (1 - 0.08 * b)); ctx.globalAlpha = 1 - b; if (b > 0.01) ctx.filter = `blur(${8 * b}px)`;
    const mapA = inn(t, TL.map, 0.5) * (1 - span(t, TL.h5Out, TL.h5Out + 0.4));
    drawBody(ctx, t, mapA);
    const L = armPts(t, -1), R = armPts(t, 1);
    signals(ctx, t, inn(t, TL.h1 + 0.2, 0.5) * (1 - span(t, 11.1, 11.5)), [L.h, R.h]);
    signals(ctx, t, mapA, mapNodes(t));
    ctx.restore(); ctx.filter = 'none'; ctx.globalAlpha = 1; }
  if (b > 0.01) { ctx.save(); cam(ctx, 360, 700, 0.94 + 0.06 * b); muscle(ctx, t, b); ctx.restore(); }
  ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, W * 0.55, H * 0.48, 20, H * 0.5, [[0, 'rgba(255,110,80,0.12)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
  vignette(ctx, 0.6, 0.25, 0.75);
  overlay(ctx, t); grain(ctx, t, 0.04);
}

// =================================== SOUND SCORE ===================================
// Curious and calm: soft pad and pulse, a whoosh as the arms open and sweep in, a tap + chime as the fingertips meet,
// stretchy hiss with the muscle, bloops for nerve signals, a chord for the body map, a slam on 1906.
function scoreSound(k) {
  const vo = !!k.vo; k = gainKit(k, 2.0);
  padBed(k, 0, TL.D, { bpm: 90, chords: [['D3', 'A3', 'F4'], ['Bb2', 'F3', 'D4'], ['G2', 'D3', 'Bb3'], ['A2', 'E3', 'C#4']], cut: 1100, gain: 0.8 });
  const beat = 60 / 90; for (let t = 0.05; t < TL.D - 0.3; t += beat) k.voice(t, { f: [[0, 90], [0.06, 50]], dur: 0.14, gain: vo ? 0.12 : 0.3 });
  TL.title.forEach((t) => SND.tick1(k, t, 0, 0.8)); SND.tick1(k, TL.eyes, 0.3, 0.6);
  k.play('whoosh', 1.0, { dur: 0.9, gain: 0.22, top: 1400, dir: 1, soft: true }); k.play('whoosh', TL.reach[0], { dur: 1.6, gain: 0.2, top: 1200, dir: -1, soft: true });
  SND.tap(k, TL.meet, 0, 0.9, 520); SND.chime(k, TL.meet + 0.05, 0, 0.7, ['D6', 'A6']); SND.tick1(k, TL.first, 0, 0.6); SND.tick1(k, TL.ask, 0, 0.7);
  [TL.h1, TL.h2, TL.h3, TL.h4, TL.h5, TL.h6].forEach((t) => SND.tick1(k, t, 0, 0.7));
  for (let i = 0; i < 6; i++) SND.bloop(k, TL.q + i * 0.3, i % 2 ? 0.4 : -0.4, 0.35, 440 + i * 30);
  k.play('whoosh', 11.4, { dur: 0.8, gain: 0.22, top: 1500, dir: 1, soft: true });
  for (let t = 12.0; t < 21.6; t += 1.65) SND.paper(k, t, -0.2, 0.4, 0.6);
  SND.pluck(k, TL.spindle, 'A5', -0.3, 0.7); SND.chime(k, TL.len, -0.2, 0.5, ['F5', 'A5']); SND.chime(k, TL.speed, 0.2, 0.5, ['A5', 'D6']);
  SND.pluck(k, TL.gto, 'D6', 0.3, 0.7); SND.thud(k, TL.pull, 0.5);
  k.play('whoosh', 21.9, { dur: 0.8, gain: 0.22, top: 1500, dir: -1, soft: true });
  for (let i = 0; i < 8; i++) SND.bloop(k, TL.map + i * 0.16, i % 2 ? 0.4 : -0.4, 0.35, 480 + i * 30);
  SND.chord(k, TL.word, ['D5', 'F#5', 'A5'], 0.8, 1.6); SND.chime(k, TL.sixth, 0, 0.7, ['A5', 'D6']);
  SND.thud(k, TL.year, 0.8); SND.chime(k, TL.year + 0.05, 0, 0.6, ['F#5', 'D6']);
  SND.swipe(k, TL.yes, -0.3, 1); SND.swipe(k, TL.no, 0.3, 1); k.play('shimmer', TL.no + 0.3, { gain: 0.7 });
}
