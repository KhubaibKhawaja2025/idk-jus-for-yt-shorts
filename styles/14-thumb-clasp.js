// =====================================================================================================
// STYLE: Bio Glow
// Inside the body: glowing tissue on deep red, labels on leader lines, a live HUD.
// Topic: "Which thumb is on top?" (hand clasping: almost everyone has a fixed preference that lasts for life; switching feels
// wrong; worldwide it is close to half left, half right; independent of the writing hand; not a simple one-gene trait:
// in about 4 in 10 identical twin pairs the twins clasp differently).
// =====================================================================================================
const C = { bg: '#3a070b', ink: '#ffffff', accent: '#ff8f7d', L: '#7fd3ff', R: '#ffb45a', bad: '#ff4d5e', ok: '#9ff0c0' };
const HEAD = (px) => `700 ${px}px "Space Grotesk", system-ui, sans-serif`, MONO = (px, w = 500) => `${w} ${px}px "JetBrains Mono", ui-monospace, monospace`;

// ---------- the timeline, set from the narration ----------
// Narration lines start at 0.25, 5.22, 10.14, 14.65, 19.84, 24.41 and 31.56 s.
const TL = {
  D: 36.7,
  title: [0.25, 0.5, 1.0, 1.25], clasp: 0.3, sub: 0.6, thumbOn: 1.71, ask: 3.33, titleOut: 4.95,
  h1: 5.22, sw: [5.5, 6.6], wrong: 8.52, h1Out: 9.85,
  h2: 10.14, back: [10.3, 11.1], life: 12.36, h2Out: 14.35,
  h3: 14.65, coin: 14.9, half: 17.31, h3Out: 19.5,
  h4: 19.84, cards: 20.0, indep: 22.14, h4Out: 24.1,
  h5: 24.41, gene: 24.8, twins: 26.75, differ: 29.59, h5Out: 31.25,
  h6: 31.56, left: 33.0, right: 33.5,
};
// ---------- the clasp: s = 0 -> left thumb on top, s = 1 -> right thumb on top ----------
const hsh = (s) => { s = String(s); let h = 0x9e3779b1; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 0x85ebca6b); h ^= h >>> 13; } return h >>> 0; };
const SLOT0 = 548, GAP = 52, FW = 46;
const swapU = (t) => ez.inout3(span(t, TL.sw[0], TL.sw[1])) - ez.inout3(span(t, TL.back[0], TL.back[1]));
const sepOf = (t) => Math.sin(Math.PI * span(t, TL.sw[0], TL.sw[1])) * 70 + Math.sin(Math.PI * span(t, TL.back[0], TL.back[1])) * 70 + (1 - ez.out3(span(t, TL.clasp, TL.clasp + 1.0))) * 300;
const wobble = (t) => (t > TL.sw[1] && t < TL.back[0] ? Math.min(1, (t - TL.sw[1]) * 2) * Math.min(1, (TL.back[0] - t) * 3) : 0);
const comfort = (t) => clamp(1 - 0.78 * wobble(t) + 0.05 * Math.sin(t * 5) * wobble(t));
const leftTop = (t) => swapU(t) < 0.5;
const dimHands = (t) => inn(t, TL.h3 + 0.1, 0.5) * (1 - span(t, TL.h5Out, TL.h5Out + 0.4));

function skinBar(c, x0, x1, y, col, a, tipRight) {
  const w = Math.abs(x1 - x0), x = Math.min(x0, x1);
  c.save(); c.globalAlpha *= a;
  c.fillStyle = lg(c, 0, y - FW / 2, 0, y + FW / 2, [[0, '#c98a66'], [0.45, '#f4c6a2'], [1, '#b0704f']]);
  c.shadowColor = col; c.shadowBlur = 14; rr(c, x, y - FW / 2, w, FW, FW / 2); c.fill(); c.shadowBlur = 0;
  c.strokeStyle = col; c.lineWidth = 3; c.stroke();
  // knuckle creases + nail at the tip
  c.strokeStyle = 'rgba(120,60,40,0.5)'; c.lineWidth = 3;
  [0.35, 0.65].forEach((u) => { const xx = tipRight ? x0 + (x1 - x0) * u : x0 - (x0 - x1) * u; c.beginPath(); c.moveTo(xx, y - FW * 0.3); c.quadraticCurveTo(xx + (tipRight ? 5 : -5), y, xx, y + FW * 0.3); c.stroke(); });
  c.fillStyle = 'rgba(255,228,214,0.85)'; const nx = tipRight ? x1 - 36 : x1 + 6; rr(c, nx, y - FW * 0.3, 30, FW * 0.6, 10); c.fill();
  c.restore();
}
function drawThumb(c, side, t, top) {
  const sep = sepOf(t), dir = side === 'L' ? 1 : -1, bx = 360 - dir * (128 + sep), by = 520;
  const tx = 360 + dir * (62 - sep * 0.6), ty = 430, col = side === 'L' ? C.L : C.R;
  const hot = top ? inn(t, TL.thumbOn, 0.4) : 0;
  c.save(); c.lineCap = 'round';
  c.shadowColor = col; c.shadowBlur = top ? 18 + 30 * hot : 8;
  c.strokeStyle = col; c.lineWidth = 58; c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo((bx + tx) / 2, ty - 8, tx, ty); c.stroke(); c.shadowBlur = 0;
  c.strokeStyle = top ? '#f4c6a2' : '#c38663'; c.lineWidth = 52; c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo((bx + tx) / 2, ty - 8, tx, ty); c.stroke();
  c.fillStyle = 'rgba(255,228,214,0.85)'; c.beginPath(); c.ellipse(tx - dir * 10, ty - 2, 15, 11, dir * -0.4, 0, TAU); c.fill();
  if (!top) { c.fillStyle = 'rgba(40,4,8,0.35)'; c.beginPath(); c.ellipse((bx + tx) / 2 + dir * 30, ty + 18, 50, 20, 0, 0, TAU); c.fill(); }
  c.restore();
}
function drawHands(c, t) {
  const u = swapU(t), sep = sepOf(t), jit = Math.sin(t * 40) * 3 * wobble(t) * span(t, TL.wrong - 0.4, TL.wrong);
  c.save(); c.translate(jit, 0);
  // palms
  [['L', 1], ['R', -1]].forEach(([s, dir]) => { const cx = 360 - dir * (190 + sep), col = s === 'L' ? C.L : C.R;
    c.save(); c.fillStyle = rg(c, cx, 720, 20, 190, [[0, '#f2c29e'], [1, '#b77a5a']]); c.shadowColor = 'rgba(0,0,0,0.45)'; c.shadowBlur = 30;
    c.beginPath(); c.ellipse(cx, 725, 118, 190, 0, 0, TAU); c.fill(); c.shadowBlur = 0; c.strokeStyle = col; c.globalAlpha = 0.7; c.lineWidth = 3; c.stroke(); c.restore();
    // wrist
    c.save(); c.fillStyle = lg(c, cx - 80, 0, cx + 80, 0, [[0, '#a86a50'], [0.5, '#d9a27e'], [1, '#a86a50']]); rr(c, cx - 70 - dir * 20, 880, 140, 160, 50); c.fill(); c.restore(); });
  // interlaced fingers: left fingers in slots 0,2,4,6 (+u), right in 1,3,5,7 (-u)
  for (let k = 0; k < 4; k++) {
    const yl = SLOT0 + 80 + (2 * k + u) * GAP, yr = SLOT0 + 80 + (2 * k + 1 - u) * GAP, len = k === 3 ? 170 : 230;
    skinBar(c, 250 - sep, 250 - sep + len, yl, C.L, 1, true);
    skinBar(c, 470 + sep, 470 + sep - len, yr, C.R, 1, false);
  }
  // thumbs: the bottom one first
  const lt = leftTop(t); drawThumb(c, lt ? 'R' : 'L', t, false); drawThumb(c, lt ? 'L' : 'R', t, true);
  c.restore();
}

// ---------- the info panels (lines 3-5) ----------
function personDot(c, x, y, r, col, a = 1) { c.save(); c.globalAlpha *= a; c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 10; c.beginPath(); c.arc(x, y - r * 1.1, r * 0.62, 0, TAU); c.fill(); rr(c, x - r * 0.8, y - r * 0.35, r * 1.6, r * 1.2, r * 0.6); c.fill(); c.restore(); }
function panelCoin(c, t) {
  const a = inn(t, TL.coin - 0.2, 0.5) * (1 - span(t, TL.h3Out, TL.h3Out + 0.35)); if (a <= 0) return;
  c.save(); c.globalAlpha = a;
  // spinning coin: L on one face, R on the other
  const spin = Math.cos((t - TL.coin) * 7.5), face = spin > 0 ? 'L' : 'R', sx = Math.max(0.06, Math.abs(spin)), cy = 470 - Math.abs(Math.sin((t - TL.coin) * 3.75)) * 30 * (1 - span(t, TL.half, TL.half + 0.5));
  c.save(); c.translate(360, cy); c.scale(sx, 1); c.fillStyle = rg(c, 0, 0, 10, 92, [[0, face === 'L' ? '#d6f2ff' : '#ffe2b8'], [1, face === 'L' ? '#2f7fae' : '#b0641c']]);
  c.shadowColor = face === 'L' ? C.L : C.R; c.shadowBlur = 30; c.beginPath(); c.arc(0, 0, 92, 0, TAU); c.fill(); c.shadowBlur = 0; c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke();
  txt(c, face, 0, 4, { f: HEAD(96), c: '#fff', a: 'center', b: 'middle' }); c.restore();
  // 60 people, about half each
  const p = inn(t, TL.half, 0.5), cols = 10;
  for (let i = 0; i < 60; i++) { const r = Math.floor(i / cols), q = i % cols, x = 117 + q * 54, y = 650 + r * 62; const isL = hsh('p' + i) % 2 === 0;
    const d = inn(t, TL.coin + 0.5 + i * 0.025, 0.3); personDot(c, x, y, 20, p > 0 ? (isL ? C.L : C.R) : '#d8a3a3', d * (p > 0 ? 1 : 0.55)); }
  if (p > 0) { chip(c, '≈ HALF LEFT', 110, 990, { f: MONO(28, 700), bg: 'rgba(20,60,90,0.9)', fg: '#fff', stroke: C.L, sw: 2, alpha: p });
    chip(c, '≈ HALF RIGHT', 610, 990, { f: MONO(28, 700), bg: 'rgba(100,50,10,0.9)', fg: '#fff', stroke: C.R, sw: 2, a: 'right', alpha: inn(t, TL.half + 0.3, 0.5) }); }
  c.restore();
}
function panelCards(c, t) {
  const a = inn(t, TL.cards, 0.5) * (1 - span(t, TL.h4Out, TL.h4Out + 0.35)); if (a <= 0) return;
  c.save(); c.globalAlpha = a;
  const card = (x, title, icon, per, seed) => { const k = Math.floor((t - TL.cards) / per + seed), v = hsh(title + k) % 2 ? 'L' : 'R', col = v === 'L' ? C.L : C.R, flip = Math.abs(Math.cos(Math.PI * (((t - TL.cards) / per + seed) % 1)));
    c.save(); c.fillStyle = 'rgba(40,4,8,0.82)'; c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 2; rr(c, x - 130, 420, 260, 430, 28); c.fill(); c.stroke();
    txt(c, title, x, 470, { f: MONO(24, 700), c: '#ffd9d0', a: 'center', ls: 2 }); icon(x, 560);
    c.save(); c.translate(x, 730); c.scale(1, Math.max(0.08, flip)); c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 30; rr(c, -80, -80, 160, 160, 26); c.fill(); c.shadowBlur = 0;
    txt(c, v, 0, 6, { f: HEAD(110), c: '#3a070b', a: 'center', b: 'middle' }); c.restore(); c.restore(); };
  card(185, 'WRITING HAND', (x, y) => { c.save(); c.translate(x, y); c.rotate(-0.6); c.fillStyle = '#ffe9dc'; rr(c, -12, -50, 24, 84, 8); c.fill(); c.fillStyle = C.accent; c.beginPath(); c.moveTo(-12, 34); c.lineTo(12, 34); c.lineTo(0, 58); c.fill(); c.restore(); }, 0.9, 0.3);
  card(535, 'TOP THUMB', (x, y) => { c.save(); c.lineCap = 'round'; c.strokeStyle = '#f4c6a2'; c.lineWidth = 26; c.beginPath(); c.moveTo(x - 46, y + 30); c.lineTo(x + 30, y - 30); c.stroke(); c.strokeStyle = '#c38663'; c.beginPath(); c.moveTo(x + 46, y + 30); c.lineTo(x - 30, y - 30); c.stroke(); c.strokeStyle = '#f4c6a2'; c.beginPath(); c.moveTo(x - 46, y + 30); c.lineTo(x + 2, y - 8); c.stroke(); c.restore(); }, 1.17, 0.7);
  txt(c, '≠', 360, 660, { f: HEAD(96), c: '#fff', a: 'center', b: 'middle', glow: 'rgba(255,143,125,0.8)', gb: 24, alpha: inn(t, TL.cards + 0.6, 0.4) });
  const q = inn(t, TL.indep, 0.45); if (q > 0) { c.save(); c.translate(0, (1 - q) * 20); chip(c, 'INDEPENDENT', 360, 900, { f: HEAD(46), bg: 'rgba(120,20,16,0.92)', fg: '#fff', stroke: C.accent, sw: 3, a: 'center', alpha: q, ls: 2 }); c.restore(); }
  c.restore();
}
function panelTwins(c, t) {
  const a = inn(t, TL.gene - 0.2, 0.5) * (1 - span(t, TL.h5Out, TL.h5Out + 0.35)); if (a <= 0) return;
  c.save(); c.globalAlpha = a;
  // a DNA strand with a cross: "not one simple gene"
  const g = 1 - inn(t, TL.twins - 0.3, 0.4) * 0.75;
  c.save(); c.globalAlpha *= g; for (let i = 0; i <= 40; i++) { const x = 140 + i * 11, ph = i * 0.38 + t * 2, y1 = 460 + Math.sin(ph) * 40, y2 = 460 - Math.sin(ph) * 40;
    if (i % 3 === 0) { c.strokeStyle = 'rgba(255,220,212,0.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y1); c.lineTo(x, y2); c.stroke(); }
    c.fillStyle = C.accent; c.beginPath(); c.arc(x, y1, 6, 0, TAU); c.fill(); c.fillStyle = '#ffd9d0'; c.beginPath(); c.arc(x, y2, 6, 0, TAU); c.fill(); }
  const x1 = inn(t, TL.gene + 0.5, 0.35); if (x1 > 0) { c.strokeStyle = C.bad; c.lineWidth = 12; c.lineCap = 'round'; c.shadowColor = C.bad; c.shadowBlur = 20; c.globalAlpha *= x1;
    c.beginPath(); c.moveTo(250, 390); c.lineTo(470, 530); c.moveTo(470, 390); c.lineTo(250, 530); c.stroke(); }
  c.restore();
  // 10 identical twin pairs; 4 do not match
  const mism = [1, 4, 6, 8];
  for (let i = 0; i < 10; i++) { const col = i % 2, row = Math.floor(i / 2), x = col ? 470 : 190, y = 600 + row * 82, d = inn(t, TL.twins + i * 0.12, 0.35); if (d <= 0) continue;
    const bad = mism.includes(i), a1 = hsh('tw' + i) % 2 ? 'L' : 'R', a2 = bad ? (a1 === 'L' ? 'R' : 'L') : a1, rev = inn(t, TL.differ, 0.4);
    const hl = bad ? rev : 0; c.save(); c.globalAlpha *= d * (bad ? 1 : 1 - 0.45 * rev);
    if (hl > 0) { c.fillStyle = `rgba(255,77,94,${0.22 * hl})`; c.strokeStyle = C.bad; c.lineWidth = 2.5; rr(c, x - 115, y - 52, 230, 72, 20); c.fill(); c.stroke(); }
    [[x - 55, a1], [x + 55, a2]].forEach(([px, v]) => { personDot(c, px - 22, y, 22, '#ffd9d0'); chip(c, v, px + 16, y - 46, { f: HEAD(30), bg: v === 'L' ? C.L : C.R, fg: '#3a070b', a: 'center', px: 10 }); });
    c.restore(); }
  const q = inn(t, TL.differ + 0.2, 0.45); if (q > 0) chip(c, '4 IN 10 PAIRS DON\'T MATCH', 360, 992, { f: MONO(27, 700), bg: 'rgba(110,10,20,0.92)', fg: '#fff', stroke: C.bad, sw: 2, a: 'center', alpha: q, ls: 1 });
  c.restore();
}

function overlay(c, t) {
  c.fillStyle = lg(c, 0, 0, 0, 340, [[0, 'rgba(30,2,5,0.9)'], [1, 'rgba(30,2,5,0)']]); c.fillRect(0, 0, W, 340);
  c.fillStyle = lg(c, 0, 1010, 0, H, [[0, 'rgba(30,2,5,0)'], [0.35, 'rgba(30,2,5,0.85)'], [1, 'rgba(30,2,5,0.95)']]); c.fillRect(0, 1010, W, H - 1010);
  // title
  { const o = 1 - span(t, TL.titleOut - 0.3, TL.titleOut); if (o > 0) { c.save(); c.globalAlpha = o; wordLine(c, [['WHICH', TL.title[0]], ['THUMB', TL.title[1]]], 50, 140, HEAD(80), C.ink, t); wordLine(c, [['IS', TL.title[2]], ['ON', TL.title[2] + 0.1], ['TOP?', TL.title[3]]], 50, 228, HEAD(80), C.accent, t);
    const p = inn(t, TL.sub, 0.4) * (1 - span(t, TL.ask - 0.2, TL.ask)); if (p > 0) chip(c, 'CLASP YOUR HANDS. NOW.', 50, 266, { f: MONO(26, 700), bg: 'rgba(120,20,16,0.8)', fg: '#fff', stroke: C.accent, sw: 2, alpha: p, ls: 1 });
    const q = inn(t, TL.ask, 0.4); if (q > 0) chip(c, 'COMMENT LEFT OR RIGHT', 50, 266, { f: MONO(26, 700), bg: 'rgba(120,20,16,0.88)', fg: '#fff', stroke: '#fff', sw: 2, alpha: q, ls: 1 }); c.restore(); } }
  const head = (a, b, t0, tOut) => { const o = 1 - span(t, tOut, tOut + 0.35); if (t < t0 || o <= 0) return; c.save(); c.globalAlpha = o; wordLine(c, a.split(' ').map((w, i) => [w, t0 + i * 0.12]), 50, 132, HEAD(58), C.ink, t); wordLine(c, b.split(' ').map((w, i) => [w, t0 + 0.26 + i * 0.12]), 50, 212, HEAD(72), C.accent, t); c.restore(); };
  head('NOW SWITCH.', 'FEELS WRONG?', TL.h1, TL.h1Out); head('ALMOST EVERYONE', 'PICKS A SIDE', TL.h2, TL.h2Out); head('WORLDWIDE IT\'S', 'A COIN FLIP', TL.h3, TL.h3Out);
  head('IT\'S NOT YOUR', 'WRITING HAND', TL.h4, TL.h4Out); head('NOT ONE', 'SIMPLE GENE', TL.h5, TL.h5Out); head('BE HONEST:', 'WHICH THUMB?', TL.h6, TL.D + 1);
  const lab = (text, sub, x, y, ax, ay, t0, tOut, side = 1, o2 = {}) => { const p = inn(t, t0, 0.55), o = tOut ? 1 - span(t, tOut, tOut + 0.3) : 1; if (p <= 0 || o <= 0) return; c.save(); c.globalAlpha = o;
    if (ax != null) leader(c, ax, ay, side > 0 ? x + 14 : x - 14, y + 24, 'rgba(255,220,212,0.9)', 2.5, p);
    chip(c, text, x, y, { f: MONO(o2.fs || 24, 700), bg: o2.bg || 'rgba(58,7,11,0.85)', fg: '#fff', stroke: o2.stroke || 'rgba(255,255,255,0.7)', sw: 1.5, a: side > 0 ? 'left' : 'right', alpha: p, ls: 1 });
    if (sub) txt(c, sub, side > 0 ? x + 4 : x - 4, y + 76, { f: MONO(22), c: '#ffd9d0', a: side > 0 ? 'left' : 'right', alpha: p, st: 'rgba(40,4,8,0.8)', sw: 6 }); c.restore(); };
  // line 1: which thumb is on top
  lab('LEFT THUMB ON TOP', null, 690, 350, 385, 425, TL.thumbOn, TL.sw[0], -1, { stroke: C.L });
  lab('LEFT HAND', null, 30, 1000, null, null, TL.clasp + 0.8, TL.h1, 1, { stroke: C.L, fs: 22 });
  lab('RIGHT HAND', null, 690, 1000, null, null, TL.clasp + 0.9, TL.h1, -1, { stroke: C.R, fs: 22 });
  // line 2: switched
  lab('RIGHT THUMB ON TOP', null, 30, 350, 335, 425, TL.sw[1] - 0.2, TL.back[0], 1, { stroke: C.R });
  lab('EVERY FINGER SHIFTS ONE', null, 180, 960, null, null, TL.sw[0] + 0.3, TL.wrong - 0.2, 1, { fs: 22 });
  { const p = inn(t, TL.wrong, 0.4) * (1 - span(t, TL.h1Out, TL.h1Out + 0.3)); if (p > 0) chip(c, 'FEELS WRONG', 360, 960, { f: MONO(26, 700), bg: 'rgba(110,10,20,0.92)', fg: '#fff', stroke: C.bad, sw: 2, a: 'center', alpha: p, ls: 2 }); }
  // line 3: favourite for life
  lab('~99% HAVE A FAVOURITE', null, 690, 350, 385, 425, TL.back[1] - 0.1, TL.h2Out, -1, { stroke: C.L, fs: 22 });
  { const p = inn(t, TL.life, 0.5) * (1 - span(t, TL.h2Out, TL.h2Out + 0.3)); if (p > 0) { c.save(); c.globalAlpha = p; const y = 985, x0 = 90, x1 = 630, u = ez.inout3(span(t, TL.life + 0.2, TL.life + 1.6));
    c.fillStyle = 'rgba(40,4,8,0.8)'; rr(c, 40, y - 40, 640, 86, 24); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.25)'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke();
    c.strokeStyle = C.L; c.shadowColor = C.L; c.shadowBlur = 16; c.beginPath(); c.moveTo(x0, y); c.lineTo(lerp(x0, x1, u), y); c.stroke(); c.shadowBlur = 0;
    txt(c, 'CHILD', x0, y + 34, { f: MONO(20, 700), c: '#ffd9d0' }); txt(c, 'OLD AGE', x1, y + 34, { f: MONO(20, 700), c: '#ffd9d0', a: 'right' });
    txt(c, 'SAME SIDE FOR LIFE', 360, y - 14, { f: MONO(22, 700), c: '#fff', a: 'center', alpha: span(t, TL.life + 1.0, TL.life + 1.5) }); c.restore(); } }
  // line 4: coin flip footnote
  { const p = inn(t, TL.half + 0.6, 0.4) * (1 - span(t, TL.h3Out, TL.h3Out + 0.3)); if (p > 0) txt(c, 'MOST COUNTRIES: 40-75% LEFT', 50, 292, { f: MONO(24, 700), c: '#ffd9d0', alpha: p, st: 'rgba(40,4,8,0.8)', sw: 6 }); }
  // HUD: top thumb + comfort; swaps for LEFT / RIGHT at the end
  { const p = inn(t, 0.4, 0.4) * (1 - span(t, TL.h6, TL.h6 + 0.4)); if (p > 0) { c.save(); c.globalAlpha = p; const lt = leftTop(t);
    txt(c, 'TOP THUMB', 54, 1080, { f: MONO(24, 700), c: '#ffc2b8', ls: 3 }); txt(c, lt ? 'LEFT' : 'RIGHT', 50, 1190, { f: HEAD(100), c: '#fff', glow: lt ? 'rgba(127,211,255,0.8)' : 'rgba(255,180,90,0.8)', gb: 30 });
    const cf = comfort(t), col = cf > 0.6 ? C.ok : C.bad;
    txt(c, 'COMFORT', 430, 1080, { f: MONO(22, 700), c: '#ffd9c0', ls: 2 }); txt(c, `${Math.round(cf * 100)}%`, 670, 1080, { f: MONO(22, 700), c: col, a: 'right' });
    c.fillStyle = 'rgba(255,255,255,0.15)'; rr(c, 430, 1105, 240, 26, 13); c.fill(); c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 14; rr(c, 430, 1105, Math.max(26, 240 * cf), 26, 13); c.fill(); c.shadowBlur = 0;
    txt(c, lt ? 'L ▲  R ▼' : 'R ▲  L ▼', 430, 1180, { f: MONO(26, 700), c: lt ? C.L : C.R }); c.restore(); } }
  { const p0 = inn(t, TL.left, 0.4), p1 = inn(t, TL.right, 0.4); if (p0 > 0) { c.save(); c.globalAlpha = p0; c.translate(0, (1 - p0) * 30); chip(c, 'LEFT', 195, 1070, { f: HEAD(76), bg: 'rgba(20,60,90,0.92)', fg: '#fff', stroke: C.L, sw: 3, a: 'center', ls: 2 }); c.restore();
    c.save(); c.globalAlpha = p1; c.translate(0, (1 - p1) * 30); chip(c, 'RIGHT', 525, 1070, { f: HEAD(76), bg: 'rgba(100,50,10,0.92)', fg: '#fff', stroke: C.R, sw: 3, a: 'center', ls: 2 }); c.restore(); } }
}
function explainer(ctx, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
  fillAll(ctx, C.bg);
  ctx.save(); for (let i = 0; i < 12; i++) { const r = 40 + (i * 37) % 70, x = (i * 173) % 720 + Math.sin(t * 0.3 + i) * 20, y = ((i * 311) % 1400 - t * (8 + i * 2) + 1400) % 1400 - 60; ctx.fillStyle = rg(ctx, x, y, 0, r, [[0, 'rgba(201,29,44,0.28)'], [1, 'rgba(201,29,44,0)']]); ctx.fillRect(x - r, y - r, 2 * r, 2 * r); } ctx.restore();
  const dh = dimHands(t), z = 1.0 + 0.02 * Math.sin(t * 0.25) + (punch(t, [TL.thumbOn, TL.wrong, TL.h6], 0.03, 0.4) - 1);
  ctx.save(); cam(ctx, W / 2, 690, z * (1 - 0.08 * dh)); ctx.globalAlpha = 1 - 0.85 * dh; if (dh > 0.01) ctx.filter = `blur(${6 * dh}px)`;
  drawHands(ctx, t); ctx.restore(); ctx.filter = 'none'; ctx.globalAlpha = 1;
  panelCoin(ctx, t); panelCards(ctx, t); panelTwins(ctx, t);
  ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, W * 0.55, H * 0.48, 20, H * 0.5, [[0, 'rgba(255,110,80,0.12)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
  vignette(ctx, 0.6, 0.25, 0.75);
  overlay(ctx, t); grain(ctx, t, 0.04);
}

// =================================== SOUND SCORE ===================================
// Light and curious: a soft pad and pulse, a lock-in click as the hands clasp, a sliding whoosh for each switch, a wobbly
// detuned buzz while it "feels wrong", a coin-spin shimmer, card-flip ticks, a chord for the twins, two stingers for LEFT / RIGHT.
function wob(k, t0, d, g) { k.voice(t0, { type: 'sawtooth', f: [[0, 150], [d * 0.25, 165], [d * 0.5, 145], [d * 0.75, 168], [d, 150]], dur: d, gain: 0.018 * g, filter: 'lowpass', ff: 650, soft: true }); }
function scoreSound(k) {
  const vo = !!k.vo; k = gainKit(k, 2.0);
  padBed(k, 0, TL.D, { bpm: 96, chords: [['D3', 'A3', 'F#4'], ['B2', 'F#3', 'D4'], ['G2', 'D3', 'B3'], ['A2', 'E3', 'C#4']], cut: 1100, gain: 0.8 });
  const beat = 60 / 96; for (let t = 0.05; t < TL.D - 0.3; t += beat) k.voice(t, { f: [[0, 90], [0.06, 50]], dur: 0.14, gain: vo ? 0.12 : 0.3 });
  TL.title.forEach((t) => SND.tick1(k, t, 0, 0.8)); SND.thud(k, TL.clasp + 0.9, 0.7); SND.chime(k, TL.thumbOn, -0.2, 0.8, ['A5', 'E6']); SND.tick1(k, TL.ask, 0, 0.7);
  [TL.h1, TL.h2, TL.h3, TL.h4, TL.h5, TL.h6].forEach((t) => SND.tick1(k, t, 0, 0.7));
  k.play('whoosh', TL.sw[0], { dur: 0.9, gain: 0.25, top: 1400, dir: 1, soft: true }); SND.tap(k, TL.sw[1] - 0.1, 0.2, 0.8, 380);
  for (let t = TL.wrong - 0.4; t < TL.back[0] - 0.4; t += 0.9) wob(k, t, 0.7, vo ? 0.8 : 1.2); SND.beep(k, TL.wrong, 300, 0.18, 0.8);
  k.play('whoosh', TL.back[0], { dur: 0.8, gain: 0.25, top: 1400, dir: -1, soft: true }); SND.pluck(k, TL.back[1], 'A5', 0, 0.9); SND.chord(k, TL.life, ['D5', 'F#5', 'A5'], 0.7, 1.4);
  k.play('shimmer', TL.coin, { gain: 0.5 }); for (let i = 0; i < 8; i++) SND.tap(k, TL.coin + 0.5 + i * 0.19, -0.5 + i * 0.14, 0.4, 600 + i * 40); SND.chime(k, TL.half, 0, 0.8, ['D6', 'A6']);
  for (let t = TL.cards; t < TL.h4Out - 0.3; t += 0.9) SND.tick1(k, t, -0.4, 0.4); for (let t = TL.cards + 0.3; t < TL.h4Out - 0.3; t += 1.17) SND.tick1(k, t, 0.4, 0.4); SND.thud(k, TL.indep, 0.7);
  SND.swipe(k, TL.gene + 0.5, 0, 0.7); for (let i = 0; i < 10; i++) SND.bloop(k, TL.twins + i * 0.12, i % 2 ? 0.3 : -0.3, 0.35, 480 + i * 30); SND.beep(k, TL.differ, 330, 0.18, 0.8);
  SND.swipe(k, TL.left, -0.3, 1); SND.swipe(k, TL.right, 0.3, 1); k.play('shimmer', TL.right + 0.3, { gain: 0.7 });
}
