// =====================================================================================================
// STYLE: Bio Glow
// Inside the body: glowing tissue on deep red, labels on leader lines, a live HUD.
// Topic: "Pat your head, rub your belly, now switch. Can you?" (bimanual coupling: the two brain halves' motor areas
// talk across the corpus callosum, so each hand's plan leaks to the other; Franz et al. 1996: callosotomy patients drew
// two different shapes at once with much less spatial interference; swapping the hands' roles makes it harder;
// Schlaffke et al. 2019: professional drummers have fewer but thicker fibres in the corpus callosum.)
// =====================================================================================================
const C = { bg: '#3a070b', ink: '#ffffff', accent: '#ff8f7d', pat: '#7fd3ff', rub: '#ffb45a', bad: '#ff4d5e', ok: '#9ff0c0', sig: '#ff6f8f' };
const HEAD = (px) => `700 ${px}px "Space Grotesk", system-ui, sans-serif`, MONO = (px, w = 500) => `${w} ${px}px "JetBrains Mono", ui-monospace, monospace`;

// ---------- the timeline, set from the narration ----------
// Narration lines start at 0.25, 5.58, 10.84, 16.28, 24.28, 28.36 and 32.36 s.
const TL = {
  D: 37.05,
  title: [0.25, 0.55, 1.05, 1.35], sw: 2.55, ask: 3.35, titleOut: 5.3,
  h1: 5.58, leak: 7.76, h1Out: 10.4,
  h2: 10.84, cc: 11.9, bridge: 13.52, h2Out: 15.9,
  h3: 16.28, split: 18.14, shapes: 19.6, less: 22.56, h3Out: 23.9,
  h4: 24.28, swap: 24.7, clash: 25.6, h4Out: 27.95,
  h5: 28.36, drum: 29.56, thick: 30.3, h5Out: 31.95,
  h6: 32.36, yes: 34.35, no: 34.75,
};
// scene B = top view of the brain (lines 2-3, and again for the drummers)
const sceneB = (t) => Math.max(inn(t, 10.5, 0.5) * (1 - span(t, 23.9, 24.35)), inn(t, 28.1, 0.45) * (1 - span(t, 31.95, 32.4)));
const drummer = (t) => t > 26;
// ---------- hand motion ----------
const CX = 360, SHY = 640;
const swapped = (t) => ez.inout3(span(t, TL.sw, TL.sw + 0.35)) * (1 - ez.inout3(span(t, TL.swap, TL.swap + 0.35)));
// how much each hand's plan leaks into the other (illustrative)
const leakK = (t) => 0.12 * span(t, TL.sw, TL.sw + 0.6) + 0.33 * inn(t, TL.leak, 0.8) * (1 - span(t, 10.2, 10.8)) + 0.55 * inn(t, TL.swap + 0.2, 0.5) * (1 - span(t, 27.6, 28.2)) + 0.12 * span(t, 32.2, 32.8);
const patM = (t) => [0, -Math.abs(Math.sin(t * Math.PI * 2.4)) * 24];
const rubM = (t) => [Math.cos(t * 7.2) * 26, Math.sin(t * 7.2) * 16];
function handOffsets(t) {
  const s = swapped(t), k = leakK(t);
  const head = [lerp(patM(t)[0], rubM(t)[0], s), lerp(patM(t)[1], rubM(t)[1], s)];
  const belly = [lerp(rubM(t)[0], patM(t)[0], s), lerp(rubM(t)[1], patM(t)[1], s)];
  return { head: [lerp(head[0], belly[0], k), lerp(head[1], belly[1], k)], belly: [lerp(belly[0], head[0], k * 0.8), lerp(belly[1], head[1], k * 0.8)] };
}
const HEADP = [CX - 10, 380], BELLYP = [CX + 14, 845];
const handPos = (t, which) => { const o = handOffsets(t)[which], b = which === 'head' ? HEADP : BELLYP; return [b[0] + o[0], b[1] + o[1]]; };

// ---------- the figure (an original, faceless glowing body) ----------
function drawBody(c, t, brainA) {
  c.save();
  c.fillStyle = lg(c, 250, 0, 470, 0, [[0, '#5a1015'], [0.45, '#7a1d22'], [1, '#2a0407']]); c.shadowColor = 'rgba(255,111,100,0.5)'; c.shadowBlur = 36;
  c.beginPath(); c.moveTo(CX - 96, SHY - 18); c.quadraticCurveTo(CX, SHY - 40, CX + 96, SHY - 18); c.quadraticCurveTo(CX + 118, 820, CX + 88, 1010); c.lineTo(CX - 88, 1010); c.quadraticCurveTo(CX - 118, 820, CX - 96, SHY - 18); c.closePath(); c.fill(); c.shadowBlur = 0;
  c.strokeStyle = C.accent; c.lineWidth = 3.5; c.globalAlpha = 0.85; c.stroke(); c.globalAlpha = 1;
  // belly glow where it is rubbed / patted
  c.fillStyle = rg(c, BELLYP[0], BELLYP[1], 4, 90, [[0, 'rgba(255,180,90,0.25)'], [1, 'rgba(255,180,90,0)']]); c.fillRect(BELLYP[0] - 90, BELLYP[1] - 90, 180, 180);
  c.fillStyle = '#5a1015'; rr(c, CX - 24, 520, 48, 80, 14); c.fill();
  c.fillStyle = rg(c, CX - 22, 440, 8, 90, [[0, '#8a2a2e'], [0.7, '#5a1015'], [1, '#2a0407']]); c.shadowColor = 'rgba(255,111,100,0.55)'; c.shadowBlur = 34;
  c.beginPath(); c.ellipse(CX, 470, 64, 78, 0, 0, TAU); c.fill(); c.shadowBlur = 0; c.strokeStyle = C.accent; c.lineWidth = 3.5; c.stroke();
  c.fillStyle = rg(c, CX - 26, 432, 2, 40, [[0, 'rgba(255,210,200,0.35)'], [1, 'rgba(255,210,200,0)']]); c.fillRect(CX - 70, 390, 90, 90);
  // eyes (focused)
  [-1, 1].forEach((k) => { c.fillStyle = '#ffe9e2'; c.beginPath(); c.ellipse(CX + k * 26, 482, 13, 8, 0, 0, TAU); c.fill(); c.fillStyle = '#2a0407'; c.beginPath(); c.arc(CX + k * 26 + Math.sin(t * 1.3) * 2, 482, 5, 0, TAU); c.fill(); });
  // the two brain halves glow and leak signals to each other
  if (brainA > 0.01) { c.save(); c.globalAlpha = brainA;
    [-1, 1].forEach((k) => { c.fillStyle = rg(c, CX + k * 20, 448, 4, 40, [[0, 'rgba(255,200,200,0.95)'], [0.6, k < 0 ? 'rgba(127,211,255,0.6)' : 'rgba(255,180,90,0.6)'], [1, 'rgba(255,111,143,0)']]); c.beginPath(); c.ellipse(CX + k * 22, 448, 24, 32, 0, 0, TAU); c.fill(); });
    for (let i = 0; i < 3; i++) { const u = ((t * 1.2 + i / 3) % 1), dir = i % 2 ? 1 : -1, x = CX + dir * (-22 + 44 * u), y = 448 - Math.sin(u * Math.PI) * 18;
      c.fillStyle = rg(c, x, y, 0, 12, [[0, 'rgba(255,255,255,1)'], [1, 'rgba(255,111,143,0)']]); c.fillRect(x - 12, y - 12, 24, 24); }
    c.restore(); }
  // arms: left arm up to the head, right arm down to the belly
  const arm = (sx, ex, ey, hp) => { c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = C.accent; c.lineWidth = 50; c.shadowColor = 'rgba(255,111,100,0.6)'; c.shadowBlur = 20; c.beginPath(); c.moveTo(sx, SHY); c.lineTo(ex, ey); c.lineTo(...hp); c.stroke(); c.shadowBlur = 0;
    c.strokeStyle = lg(c, sx, SHY - 30, sx, SHY + 30, [[0, '#8a2a2e'], [0.5, '#6a161c'], [1, '#3a070b']]); c.lineWidth = 44; c.beginPath(); c.moveTo(sx, SHY); c.lineTo(ex, ey); c.lineTo(...hp); c.stroke();
    c.fillStyle = rg(c, hp[0] - 8, hp[1] - 8, 3, 40, [[0, '#f6cfae'], [1, '#b0704f']]); c.beginPath(); c.ellipse(hp[0], hp[1], 40, 26, 0, 0, TAU); c.fill(); c.restore(); };
  const hh = handPos(t, 'head'), bh = handPos(t, 'belly');
  arm(CX - 82, CX - 178 + (hh[0] - HEADP[0]) * 0.4, 470 + (hh[1] - HEADP[1]) * 0.5, hh);
  arm(CX + 82, CX + 182 + (bh[0] - BELLYP[0]) * 0.4, 770 + (bh[1] - BELLYP[1]) * 0.5, bh);
  c.restore();
}
// fading trail of each hand's recent path, so the clash is visible
function trail(c, t, which, col, a) {
  if (a <= 0.01) return; c.save(); c.lineCap = 'round';
  for (let i = 0; i < 30; i++) { const t0 = t - (i + 1) * 0.03, t1 = t - i * 0.03; if (t0 < 0) break; const p0 = handPos(t0, which), p1 = handPos(t1, which), dy = which === 'head' ? -46 : 0;
    c.globalAlpha = a * (1 - i / 30); c.strokeStyle = col; c.shadowColor = col; c.shadowBlur = 10; c.lineWidth = 6; c.beginPath(); c.moveTo(p0[0], p0[1] + dy); c.lineTo(p1[0], p1[1] + dy); c.stroke(); }
  c.restore();
}

// ---------- scene B: top view of the brain and its bridge ----------
const BX = CX, BY = 600;
function brain(c, t, a) {
  c.save(); c.globalAlpha = a;
  const dr = drummer(t), split = dr ? 0 : ez.inout3(span(t, TL.split + 0.4, TL.split + 1.2)), gap = split * 55;
  // hemispheres
  [-1, 1].forEach((k) => { c.save(); c.translate(BX + k * (118 + gap), BY);
    c.fillStyle = rg(c, -k * 20, -60, 10, 230, [[0, '#d0606a'], [0.5, '#9a2a36'], [1, '#4a0a12']]); c.shadowColor = k < 0 ? 'rgba(127,211,255,0.55)' : 'rgba(255,180,90,0.55)'; c.shadowBlur = 40;
    c.beginPath(); c.ellipse(0, 0, 132, 210, 0, 0, TAU); c.fill(); c.shadowBlur = 0; c.strokeStyle = C.accent; c.lineWidth = 3; c.stroke();
    c.save(); c.beginPath(); c.ellipse(0, 0, 132, 210, 0, 0, TAU); c.clip(); c.strokeStyle = 'rgba(255,200,190,0.22)'; c.lineWidth = 5;
    for (let i = 0; i < 9; i++) { c.beginPath(); const y = -190 + i * 46; c.moveTo(-140, y); for (let x = -140; x <= 140; x += 20) c.lineTo(x, y + Math.sin(x * 0.06 + i * 1.7) * 12); c.stroke(); } c.restore();
    c.fillStyle = rg(c, -k * 30, -90, 2, 70, [[0, 'rgba(255,230,220,0.35)'], [1, 'rgba(255,230,220,0)']]); c.fillRect(-150, -210, 300, 200);
    c.restore(); });
  // the bridge: horizontal fibres joining the halves
  const thick = dr ? 1 + 0.9 * inn(t, TL.thick, 0.6) : 1, n = dr ? Math.round(lerp(9, 6, inn(t, TL.thick, 0.6))) : 9;
  const bA = inn(t, 10.9, 0.5);
  for (let i = 0; i < n; i++) { const y = BY - 70 + i * (140 / (n - 1)), w = 4 * thick;
    c.globalAlpha = a * bA; c.strokeStyle = '#ffe2d8'; c.shadowColor = C.sig; c.shadowBlur = 12 * thick; c.lineWidth = w; c.lineCap = 'round';
    if (split < 0.01) { c.beginPath(); c.moveTo(BX - 70, y); c.quadraticCurveTo(BX, y + 8, BX + 70, y); c.stroke(); }
    else { const L = 66 * (1 - split * 0.75); c.beginPath(); c.moveTo(BX - 70 - gap, y); c.lineTo(BX - 70 - gap + L, y); c.stroke(); c.beginPath(); c.moveTo(BX + 70 + gap, y); c.lineTo(BX + 70 + gap - L, y); c.stroke(); }
    c.shadowBlur = 0;
    // signals crossing (only while the bridge is intact)
    if (split < 0.5) for (let j = 0; j < 2; j++) { const u = ((t * (dr ? 1.4 : 0.9) + j / 2 + i * 0.13) % 1), dir = (i + j) % 2 ? 1 : -1, x = BX + dir * (-70 + 140 * u);
      c.globalAlpha = a * bA * (1 - split * 2); c.fillStyle = rg(c, x, y, 0, 12 + 4 * thick, [[0, 'rgba(255,255,255,1)'], [1, 'rgba(255,111,143,0)']]); c.fillRect(x - 18, y - 18, 36, 36); }
  }
  c.globalAlpha = a;
  if (split > 0.01) { c.strokeStyle = C.bad; c.lineWidth = 3; c.setLineDash([10, 10]); c.globalAlpha = a * split; c.beginPath(); c.moveTo(BX, BY - 120); c.lineTo(BX, BY + 120); c.stroke(); c.setLineDash([]); }
  c.restore();
}
// two hands drawing two different shapes at once (line 3)
function shapes(c, t, a) {
  const p = inn(t, TL.shapes, 0.4) * a; if (p <= 0.01 || drummer(t)) return; c.save(); c.globalAlpha = p;
  const u = span(t, TL.shapes + 0.2, TL.shapes + 2.6), y0 = 900;
  [[200, 'circle', C.pat], [520, 'square', C.rub]].forEach(([x, kind, col]) => {
    c.fillStyle = 'rgba(255,240,232,0.1)'; c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 2; rr(c, x - 95, y0 - 85, 190, 170, 18); c.fill(); c.stroke();
    c.strokeStyle = col; c.shadowColor = col; c.shadowBlur = 14; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); let pen;
    if (kind === 'circle') { c.arc(x, y0, 55, -Math.PI / 2, -Math.PI / 2 + TAU * u); pen = [x + 55 * Math.cos(-Math.PI / 2 + TAU * u), y0 + 55 * Math.sin(-Math.PI / 2 + TAU * u)]; }
    else { const P = [[x - 55, y0 - 55], [x + 55, y0 - 55], [x + 55, y0 + 55], [x - 55, y0 + 55], [x - 55, y0 - 55]], L = u * 4; c.moveTo(...P[0]); for (let i = 0; i < 4; i++) { if (L <= i) break; const f = Math.min(1, L - i); c.lineTo(lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f)); pen = [lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f)]; } if (!pen) pen = P[0]; }
    c.stroke(); c.shadowBlur = 0; c.fillStyle = '#fff'; c.beginPath(); c.arc(pen[0], pen[1], 8, 0, TAU); c.fill(); });
  c.restore();
}
// generic drumsticks tapping a practice pad (line 5)
function sticks(c, t, a) {
  const p = inn(t, TL.drum, 0.4) * a; if (p <= 0.01 || !drummer(t)) return; c.save(); c.globalAlpha = p;
  const y0 = 940; c.fillStyle = rg(c, CX, y0, 10, 120, [[0, '#6a6470'], [1, '#2a2430']]); c.beginPath(); c.ellipse(CX, y0, 140, 34, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 2; c.stroke();
  [-1, 1].forEach((k) => { const ang = 0.5 + 0.35 * Math.abs(Math.sin(t * Math.PI * (k < 0 ? 4 : 2.67))); c.save(); c.translate(CX + k * 170, y0 - 30); c.rotate(k < 0 ? -ang : Math.PI + ang);
    c.strokeStyle = '#f3dcb8'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(130, 0); c.stroke(); c.fillStyle = '#fff5e6'; c.beginPath(); c.arc(130, 0, 9, 0, TAU); c.fill(); c.restore(); });
  c.restore();
}

// ---------- titles, labels, HUD ----------
function fitFont(c, s, px, maxW) { let f = px; while (f > 30 && textW(c, s, HEAD(f)) > maxW) f -= 2; return f; }
function overlay(c, t) {
  c.fillStyle = lg(c, 0, 0, 0, 340, [[0, 'rgba(30,2,5,0.9)'], [1, 'rgba(30,2,5,0)']]); c.fillRect(0, 0, W, 340);
  c.fillStyle = lg(c, 0, 1010, 0, H, [[0, 'rgba(30,2,5,0)'], [0.35, 'rgba(30,2,5,0.85)'], [1, 'rgba(30,2,5,0.95)']]); c.fillRect(0, 1010, W, H - 1010);
  { const o = 1 - span(t, TL.titleOut - 0.3, TL.titleOut); if (o > 0) { c.save(); c.globalAlpha = o;
    wordLine(c, [['PAT', TL.title[0]], ['YOUR', TL.title[0] + 0.12], ['HEAD,', TL.title[1]]], 50, 132, HEAD(fitFont(c, 'PAT YOUR HEAD,', 66, 620)), C.ink, t);
    wordLine(c, [['RUB', TL.title[2]], ['YOUR', TL.title[2] + 0.12], ['BELLY', TL.title[3]]], 50, 218, HEAD(fitFont(c, 'RUB YOUR BELLY', 78, 620)), C.accent, t);
    const p = inn(t, TL.sw, 0.3) * (1 - span(t, TL.ask - 0.2, TL.ask)); if (p > 0) chip(c, 'NOW SWITCH HANDS!', 50, 262, { f: MONO(28, 700), bg: 'rgba(120,20,16,0.85)', fg: '#fff', stroke: C.accent, sw: 2, alpha: p, ls: 1, s: 0.8 + 0.2 * pop(t, TL.sw, 0.4) });
    const q = inn(t, TL.ask, 0.4); if (q > 0) chip(c, 'CAN YOU? COMMENT YES OR NO', 50, 262, { f: MONO(28, 700), bg: 'rgba(120,20,16,0.9)', fg: '#fff', stroke: '#fff', sw: 2, alpha: q, ls: 1 }); c.restore(); } }
  const head = (a, b, t0, tOut) => { const o = 1 - span(t, tOut, tOut + 0.35); if (t < t0 || o <= 0) return; c.save(); c.globalAlpha = o;
    wordLine(c, a.split(' ').map((w, i) => [w, t0 + i * 0.12]), 50, 132, HEAD(fitFont(c, a, 58, 620)), C.ink, t);
    wordLine(c, b.split(' ').map((w, i) => [w, t0 + 0.26 + i * 0.12]), 50, 214, HEAD(fitFont(c, b, 72, 620)), C.accent, t); c.restore(); };
  head('YOUR TWO HANDS', 'COPY EACH OTHER', TL.h1, TL.h1Out); head('THE BRAIN BRIDGE:', 'CORPUS CALLOSUM', TL.h2, TL.h2Out); head('1996: BRIDGE SPLIT,', 'FAR LESS PULL', TL.h3, TL.h3Out);
  head('SWAP THE JOBS?', 'EVEN MORE CLASH', TL.h4, TL.h4Out); head('PRACTICE HELPS:', 'DRUMMER BRAINS', TL.h5, TL.h5Out); head('BE HONEST:', 'COULD YOU SWITCH?', TL.h6, TL.D + 1);
  const lab = (text, x, y, ax, ay, t0, tOut, side = 1, o2 = {}) => { const p = inn(t, t0, 0.55), o = tOut ? 1 - span(t, tOut, tOut + 0.3) : 1; if (p <= 0 || o <= 0) return; c.save(); c.globalAlpha = o;
    if (ax != null) leader(c, ax, ay, o2.lx != null ? o2.lx : side > 0 ? x + 14 : x - 14, y + (o2.ly != null ? o2.ly : 24), 'rgba(255,220,212,0.9)', 2.5, p);
    chip(c, text, x, y, { f: MONO(o2.fs || 24, 700), bg: o2.bg || 'rgba(58,7,11,0.88)', fg: '#fff', stroke: o2.stroke || 'rgba(255,255,255,0.7)', sw: 1.5, a: o2.a || (side > 0 ? 'left' : 'right'), alpha: p, ls: 1 }); c.restore(); };
  const A = 1 - sceneB(t);
  if (A > 0.02) { c.save(); c.globalAlpha = A; const s = swapped(t);
    const hh = handPos(t, 'head'), bh = handPos(t, 'belly');
    lab(s > 0.5 ? 'RUB' : 'PAT', 40, 360, hh[0] - 40, hh[1], 0.5, null, 1, { stroke: s > 0.5 ? C.rub : C.pat, lx: 120, ly: 46, fs: 30 });
    lab(s > 0.5 ? 'PAT' : 'RUB', 690, 700, bh[0] + 40, bh[1], 1.1, null, -1, { stroke: s > 0.5 ? C.pat : C.rub, lx: 600, ly: 46, fs: 30 });
    lab('LEFT HALF', 40, 520, CX - 22, 448, TL.leak, TL.h1Out, 1, { stroke: C.pat, lx: 170, ly: 24 });
    lab('RIGHT HALF', 690, 520, CX + 22, 448, TL.leak + 0.2, TL.h1Out, -1, { stroke: C.rub, lx: 560, ly: 24 });
    lab('HANDS DRIFT IN SYNC', 360, 960, null, null, TL.leak + 1.0, TL.h1Out, 1, { a: 'center', stroke: C.sig, fs: 26 });
    { const p = pop(t, TL.clash, 0.6), o = inn(t, TL.clash, 0.3) * (1 - span(t, TL.h4Out, TL.h4Out + 0.3)); if (o > 0) txt(c, 'CLASH!', 360, 975, { f: HEAD(110), c: '#fff', a: 'center', alpha: o, s: 0.6 + 0.4 * p, glow: 'rgba(255,77,94,0.95)', gb: 40, st: 'rgba(58,7,11,0.75)', sw: 10 }); }
    c.restore(); }
  const B = sceneB(t);
  if (B > 0.02) { c.save(); c.globalAlpha = B; const dr = drummer(t);
    if (!dr) { lab('LEFT HALF', 40, 360, BX - 150, BY - 150, 11.0, TL.h3, 1, { stroke: C.pat, lx: 110, ly: 46 }); lab('RIGHT HALF', 690, 360, BX + 150, BY - 150, 11.2, TL.h3, -1, { stroke: C.rub, lx: 610, ly: 46 });
      lab('CORPUS CALLOSUM', 360, 860, BX, BY + 72, TL.cc, TL.h3, 1, { a: 'center', stroke: C.sig, fs: 28, lx: 360, ly: 0 });
      lab('NERVE-FIBRE BRIDGE', 360, 920, null, null, TL.bridge, TL.h3, 1, { a: 'center', stroke: C.ok });
      lab('BRIDGE CUT (SURGERY)', 360, 360, BX, BY - 120, TL.split + 0.5, TL.shapes - 0.35, 1, { a: 'center', stroke: C.bad, lx: 360, ly: 46 });
      lab('TWO SHAPES AT ONCE', 360, 360, null, null, TL.shapes + 0.05, TL.less - 0.3, 1, { a: 'center', stroke: C.ok });
      lab('FAR LESS PULL', 360, 360, null, null, TL.less, TL.h3Out, 1, { a: 'center', stroke: C.ok, fs: 30, bg: 'rgba(20,90,60,0.92)' }); }
    else { lab('PRO DRUMMERS', 40, 360, BX - 150, BY - 150, TL.drum, null, 1, { stroke: C.rub, lx: 110, ly: 46 });
      lab('THICKER FIBRES', 360, 770, BX, BY + 72, TL.thick, null, 1, { a: 'center', stroke: C.ok, fs: 28, lx: 360, ly: 0 }); }
    c.restore(); }
  // HUD: each hand's up-down motion as a live trace + a clash meter
  { const p = inn(t, 0.4, 0.4) * (1 - span(t, TL.h6 + 1.6, TL.h6 + 2.0)); if (p > 0) { c.save(); c.globalAlpha = p;
    txt(c, 'HAND CLASH', 54, 1080, { f: MONO(24, 700), c: '#ffc2b8', ls: 3 });
    const k = Math.min(1, leakK(t) / 0.67), col = k > 0.75 ? C.bad : k > 0.3 ? C.rub : C.ok;
    c.fillStyle = 'rgba(255,255,255,0.15)'; rr(c, 54, 1120, 280, 30, 15); c.fill(); c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 14; rr(c, 54, 1120, 24 + 256 * k, 30, 15); c.fill(); c.shadowBlur = 0;
    txt(c, k > 0.75 ? 'HIGH' : k > 0.3 ? 'RISING' : 'LOW', 54, 1196, { f: MONO(26, 700), c: col });
    txt(c, 'HAND MOTION', 410, 1080, { f: MONO(22, 700), c: '#ffd9c0', ls: 2 });
    [['head', C.pat, 1128], ['belly', C.rub, 1178]].forEach(([w, cl, y]) => { c.strokeStyle = cl; c.lineWidth = 3; c.shadowColor = cl; c.shadowBlur = 8; c.beginPath();
      for (let i = 0; i <= 80; i++) { const tt = t - (80 - i) * 0.02, v = handOffsets(Math.max(0, tt))[w][1]; const x = 410 + i * 3.3, yy = y + v * 0.8; i ? c.lineTo(x, yy) : c.moveTo(x, yy); } c.stroke(); c.shadowBlur = 0; });
    c.restore(); } }
  { const p0 = inn(t, TL.yes, 0.4), p1 = inn(t, TL.no, 0.4); if (p0 > 0) { c.save(); c.globalAlpha = p0; c.translate(0, (1 - p0) * 30); chip(c, 'YES', 195, 1070, { f: HEAD(76), bg: 'rgba(20,90,60,0.92)', fg: '#fff', stroke: C.ok, sw: 3, a: 'center', ls: 2 }); c.restore();
    c.save(); c.globalAlpha = p1; c.translate(0, (1 - p1) * 30); chip(c, 'NO', 525, 1070, { f: HEAD(76), bg: 'rgba(110,10,20,0.92)', fg: '#fff', stroke: C.bad, sw: 3, a: 'center', ls: 2 }); c.restore(); } }
}
function explainer(ctx, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
  fillAll(ctx, C.bg);
  ctx.save(); for (let i = 0; i < 12; i++) { const r = 40 + (i * 37) % 70, x = (i * 173) % 720 + Math.sin(t * 0.3 + i) * 20, y = ((i * 311) % 1400 - t * (8 + i * 2) + 1400) % 1400 - 60; ctx.fillStyle = rg(ctx, x, y, 0, r, [[0, 'rgba(201,29,44,0.28)'], [1, 'rgba(201,29,44,0)']]); ctx.fillRect(x - r, y - r, 2 * r, 2 * r); } ctx.restore();
  const b = sceneB(t), z = punch(t, [TL.sw, TL.split + 0.6, TL.clash, TL.thick, TL.h6], 0.03, 0.4);
  if (b < 0.99) { ctx.save(); cam(ctx, 360, 700, z * (1 - 0.08 * b)); ctx.globalAlpha = 1 - b; if (b > 0.01) ctx.filter = `blur(${8 * b}px)`;
    const brainA = Math.max(inn(t, TL.leak - 0.3, 0.5) * (1 - span(t, 10.2, 10.6)), inn(t, TL.swap, 0.4) * (1 - span(t, 27.8, 28.2)));
    drawBody(ctx, t, brainA);
    const s = swapped(t); trail(ctx, t, 'head', s > 0.5 ? C.rub : C.pat, 0.9); trail(ctx, t, 'belly', s > 0.5 ? C.pat : C.rub, 0.9);
    ctx.restore(); ctx.filter = 'none'; ctx.globalAlpha = 1; }
  if (b > 0.01) { ctx.save(); cam(ctx, 360, 700, 0.94 + 0.06 * b); brain(ctx, t, b); shapes(ctx, t, b); sticks(ctx, t, b); ctx.restore(); }
  ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, W * 0.55, H * 0.48, 20, H * 0.5, [[0, 'rgba(255,110,80,0.12)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
  vignette(ctx, 0.6, 0.25, 0.75);
  overlay(ctx, t); grain(ctx, t, 0.04);
}

// =================================== SOUND SCORE ===================================
// Playful: soft pad, taps on every pat, a swirl for the rub, a switch swipe, bloops crossing the bridge,
// a thud when the bridge is cut, a clash hit, quick stick taps for the drummers, YES/NO swipes.
function scoreSound(k) {
  const vo = !!k.vo; k = gainKit(k, 2.0);
  padBed(k, 0, TL.D, { bpm: 96, chords: [['C3', 'G3', 'E4'], ['A2', 'E3', 'C4'], ['F2', 'C3', 'A3'], ['G2', 'D3', 'B3']], cut: 1100, gain: 0.8 });
  const beat = 60 / 96; for (let t = 0.05; t < TL.D - 0.3; t += beat) k.voice(t, { f: [[0, 90], [0.06, 50]], dur: 0.14, gain: vo ? 0.12 : 0.3 });
  for (let t = 0.3; t < 5.2; t += 1 / 2.4) SND.tap(k, t, -0.3, 0.45, 380);
  TL.title.forEach((t) => SND.tick1(k, t, 0, 0.8)); SND.swipe(k, TL.sw, 0, 0.9); SND.tick1(k, TL.ask, 0, 0.7);
  [TL.h1, TL.h2, TL.h3, TL.h4, TL.h5, TL.h6].forEach((t) => SND.tick1(k, t, 0, 0.7));
  for (let i = 0; i < 6; i++) SND.bloop(k, TL.leak + i * 0.25, i % 2 ? 0.4 : -0.4, 0.35, 440 + i * 30);
  k.play('whoosh', 10.5, { dur: 0.8, gain: 0.22, top: 1500, dir: 1, soft: true });
  SND.chord(k, TL.cc, ['C5', 'E5', 'G5'], 0.7, 1.4); for (let i = 0; i < 8; i++) SND.bloop(k, TL.bridge + i * 0.18, i % 2 ? 0.5 : -0.5, 0.3, 500 + i * 20);
  SND.thud(k, TL.split + 0.6, 0.8); SND.scratch(k, TL.shapes + 0.2, 2.2, 0, 0.35); SND.chime(k, TL.less, 0, 0.7, ['E5', 'C6']);
  k.play('whoosh', 23.9, { dur: 0.8, gain: 0.22, top: 1500, dir: -1, soft: true });
  SND.swipe(k, TL.swap, 0, 0.8); SND.thud(k, TL.clash, 0.9); SND.beep(k, TL.clash + 0.1, 330, 0.18, 0.8);
  k.play('whoosh', 28.1, { dur: 0.8, gain: 0.22, top: 1500, dir: 1, soft: true });
  for (let t = TL.drum; t < 31.9; t += 0.125) SND.tap(k, t, (Math.round(t * 8) % 2) ? 0.4 : -0.4, 0.4, 600);
  SND.chime(k, TL.thick, 0, 0.7, ['G5', 'D6']);
  SND.swipe(k, TL.yes, -0.3, 1); SND.swipe(k, TL.no, 0.3, 1); k.play('shimmer', TL.no + 0.3, { gain: 0.7 });
}
