// =====================================================================================================
// STYLE: Bio Glow
// The screen IS the test: colour words in clashing ink on a dark card, which the viewer names out loud. Then a race between a fast
// "reading" signal and a slower "colour" signal, a bar chart of Stroop's 1935 result, and a side-view brain with the anterior
// cingulate lighting up to settle the clash. HUD: a stopwatch + word counter during the test, then a conflict-signal trace.
// Topic: "Say the colour, not the word" (Stroop effect: reading is automatic; Stroop 1935 Exp. 2: 110.3 s vs 63.3 s, +74%;
// anterior cingulate cortex involved in resolving the conflict).
// Keep the ink words on the dark card, never on the red background, so red ink stays readable.
// =====================================================================================================
const C = { bg: '#3a070b', ink: '#ffffff', accent: '#ff8f7d', ok: '#9ff0c0', lock: '#ff4d5e', word: '#ffe36e', colr: '#7fd3ff', card: '#12030a' };
const INK = { RED: '#ff4a4a', BLUE: '#4aa8ff', GREEN: '#42e07a', YELLOW: '#ffe14a', PURPLE: '#c58bff' };
const HEAD = (px) => `700 ${px}px "Space Grotesk", system-ui, sans-serif`, MONO = (px, w = 500) => `${w} ${px}px "JetBrains Mono", ui-monospace, monospace`;
// Narration lines start at 0.25, 6.18, 11.0, 14.08, 19.3, 27.26 and 33.21 s.
const TL = {
  D: 37.9, title: [0.0, 0.1, 0.45, 0.6], sayit: 1.0, notit: 1.5, loud: 2.15, ask: 3.65, titleOut: 6.0,
  ready: 6.18, go: 6.7, w0: 7.1, wd: 0.62, stop: 10.9, h2: 11.0, stroop: 12.2, gridOut: 13.9,
  h3: 14.08, fire: 14.6, wordHit: 15.5, colHit: 17.6, h4: 19.3, bar1: 20.3, bar2: 22.5, pct: 24.72, h5: 27.26, acc: 29.42, settle: 31.3,
  h7: 33.21, yes: 34.8, no: 35.2,
};
const GRID = [['GREEN', 'RED'], ['BLUE', 'YELLOW'], ['RED', 'GREEN'], ['YELLOW', 'PURPLE'], ['PURPLE', 'BLUE'], ['RED', 'YELLOW']];
const vis = (t, a, b) => ez.inout3(span(t, a - 0.1, a + 0.3)) * (1 - span(t, b - 0.15, b + 0.2));
const wT = (i) => TL.w0 + i * TL.wd;

// ---------- scene 1: the example card ----------
function drawExample(c, t) {
  const a = vis(t, 0.3, TL.ready + 0.2); if (a <= 0) return; c.save(); c.globalAlpha = a;
  const p = pop(t, 0.35, 0.5), cx = 360, cy = 560; c.save(); c.translate(cx, cy); c.scale(p, p);
  c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = 40; c.fillStyle = C.card; rr(c, -240, -150, 480, 300, 34); c.fill(); c.shadowBlur = 0; c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 3; c.stroke();
  txt(c, 'RED', 0, 52, { f: HEAD(150), c: INK.BLUE, a: 'center', glow: 'rgba(74,168,255,0.45)', gb: 30 }); c.restore();
  // SAY / NOT chips
  const s1 = inn(t, TL.sayit, 0.4), s2 = inn(t, TL.notit, 0.4);
  if (s1 > 0) { c.globalAlpha = a * s1; chip(c, 'SAY: BLUE  ✓', 360, 760 + (1 - s1) * 20, { f: MONO(34, 700), bg: 'rgba(20,90,60,0.92)', fg: '#fff', stroke: C.ok, sw: 3, a: 'center' }); }
  if (s2 > 0) { c.globalAlpha = a * s2; chip(c, 'NOT: RED  ✗', 360, 855 + (1 - s2) * 20, { f: MONO(34, 700), bg: 'rgba(120,20,16,0.92)', fg: '#fff', stroke: C.accent, sw: 3, a: 'center' }); }
  c.restore();
}

// ---------- scene 2: the test grid ----------
function drawGrid(c, t) {
  const a = vis(t, TL.w0 - 0.25, TL.gridOut) || 0, b = ez.inout3(span(t, TL.h7 - 0.05, TL.h7 + 0.4)) * 0.9, A = Math.max(a, b); if (A <= 0) return;
  c.save(); c.globalAlpha = A; const y0 = b > a ? 340 : 350;
  c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = 40; c.fillStyle = C.card; rr(c, 30, y0, 660, 640, 36); c.fill(); c.shadowBlur = 0; c.strokeStyle = 'rgba(255,255,255,0.16)'; c.lineWidth = 3; c.stroke();
  GRID.forEach(([w, ink], i) => { const col = i % 2, row = Math.floor(i / 2), x = col ? 525 : 195, y = y0 + 145 + row * 195;
    const p = b > a ? 1 : pop(t, wT(i), 0.4); if (p <= 0) return; let f = 100; while (textW(c, w, HEAD(f)) > 290) f -= 4;
    const live = b > a ? 0 : pulse(t, wT(i), 0.6);
    txt(c, w, x, y + f * 0.35, { f: HEAD(f), c: INK[ink], a: 'center', s: p * (1 + 0.06 * live), glow: INK[ink] + '66', gb: 26 });
    // after the test: each word gets its ink answer underneath
    const r = inn(t, TL.stroop + i * 0.1, 0.35) * (b > a ? 0 : 1); if (r > 0) txt(c, '→ ' + ink, x, y + f * 0.35 + 46, { f: MONO(24, 700), c: '#ffffffcc', a: 'center', alpha: r, ls: 1 }); });
  c.restore();
}

// ---------- scene 3: the race ----------
const EYE = [110, 640], SAY = [610, 640];
const PW = [[EYE[0] + 60, 640], [250, 545], [470, 545], [SAY[0] - 70, 640]];
const PC = [[EYE[0] + 60, 640], [180, 830], [300, 930], [420, 780], [500, 900], [SAY[0] - 70, 640]];
function along(P, u) { let L = 0; const s = []; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); s.push(d); L += d; } let left = clamp(u) * L; for (let i = 1; i < P.length; i++) { if (left <= s[i - 1]) { const v = left / s[i - 1]; return [lerp(P[i - 1][0], P[i][0], v), lerp(P[i - 1][1], P[i][1], v)]; } left -= s[i - 1]; } return P[P.length - 1]; }
function smoothPts(P, n = 60) { const out = []; for (let i = 0; i <= n; i++) { const u = i / n, k = u * (P.length - 1), j = Math.min(P.length - 2, Math.floor(k)), v = k - j, e = ez.inout3(v); out.push([lerp(P[j][0], P[j + 1][0], v), lerp(P[j][1], P[j + 1][1], e)]); } return out; }
function drawRace(c, t) {
  const a = vis(t, TL.h3, TL.h4); if (a <= 0) return; c.save(); c.globalAlpha = a;
  // stimulus at the top
  c.fillStyle = C.card; rr(c, 230, 350, 260, 110, 24); c.fill(); c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 2; c.stroke(); txt(c, 'RED', 360, 437, { f: HEAD(84), c: INK.BLUE, a: 'center' });
  // eye
  c.save(); c.translate(...EYE); c.fillStyle = '#fbeee8'; c.beginPath(); c.moveTo(-60, 0); c.quadraticCurveTo(0, -62, 60, 0); c.quadraticCurveTo(0, 62, -60, 0); c.fill(); c.fillStyle = rg(c, 6, 0, 4, 30, [[0, '#7fd3ff'], [1, '#1f5c8a']]); c.beginPath(); c.arc(8, 0, 28, 0, TAU); c.fill(); c.fillStyle = '#100308'; c.beginPath(); c.arc(8, 0, 13, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -9, 6, 0, TAU); c.fill(); c.strokeStyle = '#3a0c0a'; c.lineWidth = 5; c.beginPath(); c.moveTo(-60, 0); c.quadraticCurveTo(0, -62, 60, 0); c.quadraticCurveTo(0, 62, -60, 0); c.stroke(); c.restore();
  // mouth / speech output
  const wh = span(t, TL.wordHit, TL.wordHit + 0.01), ch = span(t, TL.colHit, TL.colHit + 0.01);
  c.save(); c.translate(...SAY); c.shadowColor = ch ? C.ok : wh ? C.lock : C.accent; c.shadowBlur = 30; c.fillStyle = 'rgba(40,4,8,0.95)'; c.beginPath(); c.arc(0, 0, 66, 0, TAU); c.fill(); c.shadowBlur = 0; c.strokeStyle = ch ? C.ok : wh ? C.lock : C.accent; c.lineWidth = 5; c.stroke();
  txt(c, ch ? 'BLUE' : wh ? 'RED?!' : 'SAY…', 0, 12, { f: HEAD(ch ? 34 : 32), c: ch ? INK.BLUE : wh ? INK.RED : '#fff', a: 'center' }); c.restore();
  // paths
  const pw = smoothPts(PW), pc = smoothPts(PC), dw = ez.inout3(span(t, TL.h3 + 0.2, TL.h3 + 0.8));
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = 'rgba(255,227,110,0.35)'; c.lineWidth = 16; polyPart(c, pw, dw); c.stroke(); c.strokeStyle = C.word; c.lineWidth = 4; polyPart(c, pw, dw); c.stroke();
  c.strokeStyle = 'rgba(127,211,255,0.3)'; c.lineWidth = 16; polyPart(c, pc, dw); c.stroke(); c.strokeStyle = C.colr; c.lineWidth = 4; polyPart(c, pc, dw); c.stroke();
  // pulses
  const uw = span(t, TL.fire, TL.wordHit), uc = span(t, TL.fire, TL.colHit);
  const dot = (P, u, col) => { if (u <= 0 || u >= 1) return; const [x, y] = along(P, u); c.fillStyle = rg(c, x, y, 2, 34, [[0, '#fff'], [0.35, col], [1, 'rgba(0,0,0,0)']]); c.beginPath(); c.arc(x, y, 34, 0, TAU); c.fill(); };
  dot(pw, uw, C.word); dot(pc, uc, C.colr);
  // tags on the paths
  const g1 = inn(t, TL.fire + 0.2, 0.4), g2 = inn(t, TL.fire + 0.6, 0.4);
  if (g1 > 0) chip(c, 'READ THE WORD: FAST', 360, 482, { f: MONO(24, 700), bg: 'rgba(40,4,8,0.94)', fg: C.word, stroke: C.word, sw: 2, a: 'center', alpha: g1 });
  if (g2 > 0) chip(c, 'NAME THE INK: SLOWER', 360, 960, { f: MONO(24, 700), bg: 'rgba(40,4,8,0.94)', fg: C.colr, stroke: C.colr, sw: 2, a: 'center', alpha: g2 });
  c.restore();
}

// ---------- scene 4: the 1935 result ----------
function drawBars(c, t) {
  const a = vis(t, TL.h4, TL.h5); if (a <= 0) return; c.save(); c.globalAlpha = a;
  c.fillStyle = 'rgba(25,2,8,0.7)'; rr(c, 30, 345, 660, 670, 30); c.fill(); c.strokeStyle = 'rgba(255,143,125,0.45)'; c.lineWidth = 3; c.stroke();
  txt(c, 'TIME TO NAME THE COLOURS', 360, 400, { f: MONO(24, 700), c: '#ffc2b8', a: 'center', ls: 1 });
  const base = 930, maxH = 440, sc = maxH / 110.3;
  const bar = (x, v, t0, label, col, sub) => { const u = ez.out3(span(t, t0, t0 + 1.4)); const h = v * sc * u; if (span(t, t0 - 0.2, t0) <= 0) return;
    c.save(); c.shadowColor = col; c.shadowBlur = 26; c.fillStyle = lg(c, 0, base - h, 0, base, [[0, col], [1, 'rgba(255,255,255,0.15)']]); rr(c, x - 90, base - h, 180, h, 18); c.fill(); c.restore();
    txt(c, (v * u).toFixed(0) + ' s', x, base - h - 22, { f: HEAD(54), c: '#fff', a: 'center', alpha: clamp(u * 4) });
    label(x); txt(c, sub, x, base + 82, { f: MONO(20, 500), c: '#ffc2b8', a: 'center' }); };
  bar(205, 63.3, TL.bar1, (x) => { [['#ff4a4a', -54], ['#4aa8ff', -18], ['#42e07a', 18], ['#ffe14a', 54]].forEach(([col, dx]) => { c.fillStyle = col; rr(c, x + dx - 14, base + 22, 28, 28, 6); c.fill(); }); }, C.colr, 'PLAIN PATCHES');
  bar(515, 110.3, TL.bar2, (x) => { txt(c, 'GREEN', x - 44, base + 48, { f: HEAD(30), c: INK.RED, a: 'center' }); txt(c, 'BLUE', x + 58, base + 48, { f: HEAD(30), c: INK.YELLOW, a: 'center' }); }, C.lock, 'CLASHING WORDS');
  const q = pop(t, TL.pct, 0.5); if (q > 0) { c.save(); c.translate(205, 515); c.scale(q, q); chip(c, '+74% LONGER', 0, -30, { f: HEAD(40), bg: 'rgba(120,20,16,0.95)', fg: '#fff', stroke: C.accent, sw: 3, a: 'center', shadow: 'rgba(255,77,94,0.6)' }); c.restore(); }
  c.restore();
}

// ---------- scene 5: the brain ----------
function brainPath(c) { c.beginPath(); c.moveTo(130, 700); c.bezierCurveTo(90, 560, 170, 420, 330, 400); c.bezierCurveTo(470, 380, 610, 450, 630, 590); c.bezierCurveTo(650, 690, 600, 760, 530, 790); c.bezierCurveTo(470, 815, 430, 800, 390, 820); c.bezierCurveTo(330, 850, 240, 840, 200, 800); c.bezierCurveTo(160, 770, 140, 740, 130, 700); c.closePath(); }
function drawBrain(c, t) {
  const a = vis(t, TL.h5, TL.h7); if (a <= 0) return; c.save(); c.globalAlpha = a; c.translate(0, 40);
  c.shadowColor = C.accent; c.shadowBlur = 40; c.fillStyle = rg(c, 300, 520, 30, 380, [[0, '#f2a3a0'], [0.6, '#d76d78'], [1, '#9a3448']]); brainPath(c); c.fill(); c.shadowBlur = 0;
  c.save(); brainPath(c); c.clip(); c.strokeStyle = 'rgba(110,20,40,0.45)'; c.lineWidth = 5; c.lineCap = 'round';
  for (let i = 0; i < 9; i++) { c.beginPath(); const y = 430 + i * 45; for (let x = 100; x <= 660; x += 12) { const yy = y + 16 * Math.sin(x * 0.045 + i * 1.7) + 8 * Math.sin(x * 0.11 + i); x === 100 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.stroke(); } c.restore();
  // inner arc (corpus callosum) and the cingulate band around its front
  c.fillStyle = 'rgba(255,240,230,0.85)'; c.beginPath(); c.moveTo(250, 660); c.bezierCurveTo(250, 560, 480, 540, 520, 640); c.bezierCurveTo(470, 600, 300, 600, 285, 670); c.closePath(); c.fill();
  const g = inn(t, TL.acc - 0.1, 0.5), fl = 0.75 + 0.25 * Math.sin(t * 7) + 0.5 * pulse(t, TL.settle - 0.2, 1.2);
  c.save(); c.lineCap = 'round'; c.strokeStyle = `rgba(255,227,110,${0.25 + 0.75 * g})`; c.lineWidth = 26; c.shadowColor = C.word; c.shadowBlur = 50 * g * fl; c.beginPath(); c.moveTo(205, 690); c.bezierCurveTo(200, 560, 330, 520, 400, 545); c.stroke(); c.restore();
  // FRONT arrow
  c.globalAlpha = a; txt(c, '← FRONT', 120, 395, { f: MONO(24, 700), c: '#ffc2b8' });
  // the clash: WORD vs INK arrows meeting at the band, then the answer
  const cl = inn(t, TL.h5 + 0.6, 0.5) * (1 - span(t, TL.settle - 0.35, TL.settle - 0.05)), s = inn(t, TL.settle, 0.5);
  if (cl > 0) { c.globalAlpha = a * cl; chip(c, 'WORD SAYS: RED', 40, 905, { f: MONO(24, 700), bg: 'rgba(40,4,8,0.94)', fg: C.word, stroke: C.word, sw: 2 }); chip(c, 'INK SAYS: BLUE', 680, 905, { f: MONO(24, 700), bg: 'rgba(40,4,8,0.94)', fg: C.colr, stroke: C.colr, sw: 2, a: 'right' });
    txt(c, '⚡', 360, 960, { f: HEAD(54), c: C.lock, a: 'center', s: 1 + 0.15 * Math.sin(t * 14) }); }
  if (s > 0) { c.globalAlpha = a * s; chip(c, 'CLASH SETTLED → SAY BLUE', 360, 905 + (1 - s) * 20, { f: MONO(28, 700), bg: 'rgba(20,90,60,0.94)', fg: '#fff', stroke: C.ok, sw: 3, a: 'center' }); }
  c.restore();
}

// ---------- text + HUD ----------
function overlay(c, t) {
  c.fillStyle = lg(c, 0, 0, 0, 340, [[0, 'rgba(30,2,5,0.92)'], [1, 'rgba(30,2,5,0)']]); c.fillRect(0, 0, W, 340);
  c.fillStyle = lg(c, 0, 1030, 0, H, [[0, 'rgba(30,2,5,0)'], [0.35, 'rgba(30,2,5,0.88)'], [1, 'rgba(30,2,5,0.96)']]); c.fillRect(0, 1030, W, H - 1030);
  { const o = 1 - span(t, TL.ready - 0.2, TL.ready); if (o > 0) { c.save(); c.globalAlpha = o; const tt = t + 0.5; wordLine(c, [['SAY', TL.title[0]], ['THE', TL.title[1]], ['COLOUR', TL.title[1]]], 50, 140, HEAD(72), C.ink, tt); wordLine(c, [['NOT', TL.title[2]], ['THE', TL.title[3]], ['WORD', TL.title[3]]], 50, 226, HEAD(84), C.accent, tt);
    const q = inn(t, TL.ask, 0.4); if (q > 0) chip(c, 'OUT LOUD → COMMENT YES IF YOU SLIP', 50, 266, { f: MONO(24, 700), bg: 'rgba(120,20,16,0.88)', fg: '#fff', stroke: '#fff', sw: 2, alpha: q, ls: 0 }); c.restore(); } }
  const head = (a, b, t0, tOut) => { const o = 1 - span(t, tOut - 0.25, tOut); if (t < t0 || o <= 0) return; c.save(); c.globalAlpha = o; let fb = 72; while (textW(c, b, HEAD(fb)) > 625) fb -= 2; let fa = 54; while (textW(c, a, HEAD(fa)) > 625) fa -= 2; wordLine(c, a.split(' ').map((w, i) => [w, t0 + i * 0.1]), 50, 132, HEAD(fa), C.ink, t); wordLine(c, b.split(' ').map((w, i) => [w, t0 + 0.2 + i * 0.1]), 50, 212, HEAD(fb), C.accent, t); c.restore(); };
  head('READY?', 'NAME EACH INK', TL.ready, TL.go); head('GO! OUT LOUD,', 'AS FAST AS YOU CAN', TL.go, TL.h2);
  head('HARDER THAN IT LOOKS?', 'THE STROOP EFFECT', TL.h2, TL.h3); head('READING IS', 'ON AUTOPILOT', TL.h3, TL.h4);
  head('STROOP’S TEST, 1935:', 'CLASHING = SLOWER', TL.h4, TL.h5); head('YOUR BRAIN’S REFEREE:', 'ANTERIOR CINGULATE', TL.h5, TL.h7); head('SO BE HONEST:', 'DID YOU SLIP UP?', TL.h7, TL.D + 2);
  // big GO flash
  { const p = pulse(t, TL.go, 0.5); if (p > 0) txt(c, 'GO!', 360, 720, { f: HEAD(220), c: '#fff', a: 'center', alpha: p, s: 0.8 + 0.4 * p, glow: C.ok, gb: 40 }); }
  // label on the brain band
  { const p = inn(t, TL.acc, 0.45) * (1 - span(t, TL.h7 - 0.2, TL.h7)); if (p > 0) { c.save(); c.globalAlpha = p; leader(c, 240, 600, 470, 445, 'rgba(255,220,212,0.95)', 2.5, p); chip(c, 'ANTERIOR CINGULATE', 680, 400, { f: MONO(24, 700), bg: 'rgba(40,4,8,0.94)', fg: '#fff', stroke: C.word, sw: 2, a: 'right' }); c.restore(); } }
  // HUD A: stopwatch + counter
  { const p = inn(t, 0.1, 0.3) * (1 - span(t, TL.h3 - 0.1, TL.h3 + 0.2)); if (p > 0) { c.save(); c.globalAlpha = p;
    const n = GRID.filter((_, i) => t >= wT(i)).length, sw = clamp((Math.min(t, TL.stop) - TL.w0) / 100, 0, 1) * 100;
    txt(c, 'YOUR TIME', 50, 1088, { f: MONO(24, 700), c: '#ffc2b8', ls: 2 }); txt(c, t < TL.w0 ? 'GET READY' : t < TL.stop ? 'NAMING…' : 'DONE?', 670, 1088, { f: MONO(24, 700), c: t < TL.stop && t >= TL.w0 ? C.word : '#fff', a: 'right' });
    txt(c, sw.toFixed(1) + ' s', 50, 1170, { f: HEAD(66), c: '#fff' });
    for (let i = 0; i < 6; i++) { const on = i < n, x = 330 + i * 56; c.fillStyle = on ? INK[GRID[i][1]] : 'rgba(255,255,255,0.14)'; rr(c, x, 1124, 44, 44, 10); c.fill(); }
    txt(c, `WORDS ${n}/6`, 666, 1204, { f: MONO(20, 700), c: '#ffc2b8', a: 'right' }); c.restore(); } }
  // HUD B: conflict trace
  { const p = inn(t, TL.h3 + 0.1, 0.4) * (1 - span(t, TL.h7 - 0.1, TL.h7 + 0.2)); if (p > 0) { c.save(); c.globalAlpha = p;
    const spikes = [TL.wordHit, TL.bar2 + 0.6, TL.h5 + 0.7, TL.acc + 0.3], settled = t > TL.settle;
    txt(c, 'CONFLICT SIGNAL', 50, 1088, { f: MONO(24, 700), c: '#ffc2b8', ls: 1 }); txt(c, settled ? 'SETTLED' : 'WORD vs INK', 670, 1088, { f: MONO(24, 700), c: settled ? C.ok : C.word, a: 'right' });
    c.fillStyle = 'rgba(255,255,255,0.08)'; rr(c, 50, 1106, 620, 104, 18); c.fill();
    c.strokeStyle = settled ? C.ok : C.lock; c.lineWidth = 3.5; c.lineJoin = 'round'; c.beginPath();
    for (let i = 0; i <= 120; i++) { const tx = t - 3 + i * 0.025, x = 62 + i * 4.95; let v = 0.12 * Math.sin(tx * 9) + 0.08 * Math.sin(tx * 23); spikes.forEach((s) => { v += 1.6 * Math.exp(-Math.pow((tx - s) * 3.2, 2)) * Math.sin(tx * 30); }); if (tx > TL.settle) v *= 0.35; if (tx > t) v = 0; const y = 1158 - 38 * clamp(v, -1.2, 1.2); i ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.stroke(); c.restore(); } }
  [['YES', 200, TL.yes, 'rgba(20,90,60,0.9)', C.ok], ['NO', 520, TL.no, 'rgba(120,20,16,0.9)', C.accent]].forEach(([s, x, t0, bg, st]) => { const p = inn(t, t0, 0.4); if (p <= 0) return; c.save(); c.globalAlpha = p; c.translate(0, (1 - p) * 30); chip(c, s, x, 1060, { f: HEAD(80), bg, fg: '#fff', stroke: st, sw: 3, a: 'center', ls: 2 }); c.restore(); });
}
function explainer(ctx, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; fillAll(ctx, C.bg);
  for (let i = 0; i < 12; i++) { const r = 40 + (i * 37) % 70, x = (i * 173) % 720 + Math.sin(t * 0.3 + i) * 20, y = ((i * 311) % 1400 - t * (8 + i * 2) + 2800) % 1400 - 60; ctx.fillStyle = rg(ctx, x, y, 0, r, [[0, 'rgba(201,29,44,0.28)'], [1, 'rgba(201,29,44,0)']]); ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }
  ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, W * 0.5, H * 0.55, 20, H * 0.5, [[0, 'rgba(255,110,80,0.10)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
  vignette(ctx, 0.5, 0.3, 0.8);
  drawExample(ctx, t); drawGrid(ctx, t); drawRace(ctx, t); drawBars(ctx, t); drawBrain(ctx, t);
  overlay(ctx, t); grain(ctx, t, 0.03);
}

// =================================== SOUND SCORE ===================================
// Tense pad + heartbeat; a 3-beep countdown into GO, a pluck per test word, clock ticks while naming; zips for the signal race,
// a buzz for the wrong answer and a chime for the right one; rising plucks for the bars, a thud on +74%; shimmer on YES/NO.
function scoreSound(k) {
  const vo = !!k.vo; k = gainKit(k, 2.0);
  padBed(k, 0, TL.D, { bpm: 96, chords: [['E3', 'B3', 'G4'], ['C3', 'G3', 'E4'], ['A2', 'E3', 'C4'], ['B2', 'F#3', 'D4']], cut: 1050, gain: 0.8 });
  const beat = 60 / 96; for (let t = 0.05; t < TL.D - 0.3; t += beat) { if (t > TL.w0 - 0.2 && t < TL.stop) continue; k.voice(t, { f: [[0, 88], [0.06, 48]], dur: 0.14, gain: vo ? 0.12 : 0.3 }); }
  SND.tick1(k, 0.3); SND.tick1(k, 0.6); SND.swipe(k, 0.4, 0, 0.6); SND.tick1(k, TL.sayit, -0.3, 0.8); SND.tick1(k, TL.notit, 0.3, 0.8); SND.tick1(k, TL.ask, 0, 0.7);
  SND.beep(k, TL.ready, 660, 0.1, 0.8); SND.beep(k, TL.ready + 0.25, 660, 0.1, 0.8); SND.beep(k, TL.go, 990, 0.22, 1);
  GRID.forEach((_, i) => SND.pluck(k, wT(i), ['E5', 'G5', 'B5', 'D6', 'E6', 'G6'][i], i % 2 ? 0.3 : -0.3, 0.7));
  for (let t = TL.w0; t < TL.stop; t += 0.31) SND.tap(k, t, 0, 0.25, 900);
  SND.chime(k, TL.stop, 0, 0.6); k.play('whoosh', TL.gridOut - 0.3, { dur: 0.5, gain: 0.25, soft: true });
  [TL.h2, TL.h3, TL.h4, TL.h5, TL.h7].forEach((t) => SND.tick1(k, t, 0, 0.7)); for (let i = 0; i < 6; i++) SND.tick1(k, TL.stroop + i * 0.1, -0.5 + i * 0.2, 0.5);
  k.voice(TL.fire, { f: [[0, 500], [0.9, 1400]], dur: 0.9, gain: 0.05, soft: true }); k.voice(TL.fire, { f: [[0, 300], [3.0, 700]], dur: 3.0, gain: 0.04, soft: true });
  SND.beep(k, TL.wordHit, 180, 0.25, 1.2); SND.chime(k, TL.colHit, 0.2, 0.8);
  SND.pluck(k, TL.bar1, 'C5', -0.3, 0.6); SND.pluck(k, TL.bar1 + 0.3, 'E5', -0.3, 0.5); for (let i = 0; i < 5; i++) SND.pluck(k, TL.bar2 + i * 0.25, ['C5', 'E5', 'G5', 'B5', 'D6'][i], 0.3, 0.55);
  SND.thud(k, TL.pct, 0.8); k.play('whoosh', TL.h5, { dur: 0.6, gain: 0.25, soft: true }); SND.beep(k, TL.h5 + 0.7, 200, 0.2, 0.8);
  k.play('riser', TL.acc - 0.6, { dur: 1.0, gain: 0.3, soft: true }); SND.chime(k, TL.acc, 0, 0.6); SND.chord(k, TL.settle, ['E5', 'G5', 'B5'], 0.8, 1.4);
  SND.swipe(k, TL.yes, -0.3, 1); SND.swipe(k, TL.no, 0.3, 1); k.play('shimmer', TL.no + 0.3, { gain: 0.7 });
}
