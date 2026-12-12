// =====================================================================================================
// STYLE: Bio Glow
// The screen IS the test: a vivid red dot with a fixation cross on a dark field, held still for ~15 s while a countdown runs.
// Then the field flips to pale grey and the viewer sees a blue-green ghost dot (negative afterimage). HUD: the three cone types as
// live bars; the red (L) cone bar drains during the stare, then the reveal shows red quiet + green/blue strong = blue-green.
// Topic: "Stare at the cross, see a ghost" (colour afterimage: L cones adapt; ~6 million cones in three types).
// Keep the centre of the frame calm during the stare: nothing moves near the dot, only the top band and the HUD change.
// =====================================================================================================
const C = { bg: '#3a070b', ink: '#ffffff', accent: '#ff8f7d', ok: '#9ff0c0', dot: '#ff2e2e', field: '#0d0306', pale: '#e9e7e4', L: '#ff4a4a', M: '#42e07a', S: '#4aa8ff', ghost: '#5fe3d6' };
const HEAD = (px) => `700 ${px}px "Space Grotesk", system-ui, sans-serif`, MONO = (px, w = 500) => `${w} ${px}px "JetBrains Mono", ui-monospace, monospace`;
// Narration lines start at 0.25, 7.08, 12.27, 18.68, 23.73, 25.39 and 32.13 s.
const TL = {
  D: 37.0, title: [0.0, 0.15, 0.5, 0.65], ask: 4.0, dotIn: 0.9, h1: 7.08, cd0: 8.73, h2: 12.27, h3: 18.68, flip: 23.73,
  h5: 25.39, show: 27.4, back: 29.0, h7: 32.13, yes: 33.4, no: 33.8,
};
const CX = 360, CY = 670, R = 170;
// how "white" the field is (0 = dark stare field, 1 = pale test field)
const paleAmt = (t) => span(t, TL.flip - 0.05, TL.flip + 0.08) * (1 - ez.inout3(span(t, TL.back, TL.back + 0.6)));
const stareAmt = (t) => ez.inout3(span(t, TL.dotIn - 0.4, TL.dotIn + 0.2)) * (1 - span(t, TL.flip - 0.05, TL.flip + 0.05));
// L cone signal level 0..1 (drains during the stare, recovers slowly after)
const Llev = (t) => t < TL.dotIn ? 0.55 : t < TL.flip ? 1 - 0.75 * ez.out3(span(t, TL.dotIn + 1.5, TL.flip)) : 0.25 + 0.3 * span(t, TL.flip + 4, TL.D);

function cross(c, x, y, col, s = 26, lw = 6) { c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - s, y); c.lineTo(x + s, y); c.moveTo(x, y - s); c.lineTo(x, y + s); c.stroke(); }

// ---------- the stare stimulus ----------
function drawStare(c, t) {
  const a = stareAmt(t); if (a <= 0) return; c.save(); c.globalAlpha = a;
  c.fillStyle = C.field; c.fillRect(0, 300, W, 760);
  const p = pop(t, TL.dotIn, 0.5);
  c.save(); c.translate(CX, CY); c.scale(p, p); c.shadowColor = 'rgba(255,46,46,0.55)'; c.shadowBlur = 30; c.fillStyle = C.dot; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); c.restore();
  cross(c, CX, CY, '#ffffff', 22, 6);
  c.restore();
}
// ---------- the pale test field + the ghost reveal ----------
function drawPale(c, t) {
  const a = paleAmt(t); if (a <= 0) return; c.save(); c.globalAlpha = a;
  c.fillStyle = C.pale; c.fillRect(0, 0, W, H);
  cross(c, CX, CY, '#2a2a2a', 22, 6);
  // after a few seconds, show what they (probably) saw
  const s = inn(t, TL.show, 0.6); if (s > 0) {
    c.globalAlpha = a * s * 0.55; c.fillStyle = C.ghost; c.beginPath(); c.arc(CX, CY, R, 0, TAU); c.fill();
    c.globalAlpha = a * s; c.setLineDash([16, 12]); c.strokeStyle = '#1b6f69'; c.lineWidth = 4; c.beginPath(); c.arc(CX, CY, R, 0, TAU); c.stroke(); c.setLineDash([]);
    cross(c, CX, CY, '#2a2a2a', 22, 6);
    chip(c, 'WHAT YOU SAW: MADE BY YOUR EYE', CX, CY + R + 70, { f: MONO(24, 700), bg: 'rgba(25,40,40,0.92)', fg: '#fff', stroke: '#1b6f69', sw: 2, a: 'center' });
  }
  c.restore();
}
// ---------- the explanation: three cones, red quiet ----------
function drawCones(c, t) {
  const a = ez.inout3(span(t, TL.back, TL.back + 0.6)); if (a <= 0) return; c.save(); c.globalAlpha = a;
  c.fillStyle = 'rgba(25,2,8,0.72)'; rr(c, 40, 360, 640, 640, 30); c.fill(); c.strokeStyle = 'rgba(255,143,125,0.45)'; c.lineWidth = 3; c.stroke();
  txt(c, 'WHAT YOUR CONES REPORT ON WHITE', 360, 412, { f: MONO(23, 700), c: '#ffc2b8', a: 'center', ls: 0 });
  const base = 800, maxH = 300;
  [['RED', C.L, 0.25, 'TIRED'], ['GREEN', C.M, 1, 'FRESH'], ['BLUE', C.S, 1, 'FRESH']].forEach(([n, col, v, tag], i) => {
    const x = 170 + i * 190, u = ez.out3(span(t, TL.back + 0.3 + i * 0.25, TL.back + 1.3 + i * 0.25)), h = maxH * v * u;
    // cone shape icon
    c.fillStyle = col; c.beginPath(); c.moveTo(x - 26, base + 40); c.lineTo(x + 26, base + 40); c.lineTo(x, base + 100); c.closePath(); c.fill(); c.beginPath(); c.arc(x, base + 40, 26, Math.PI, 0); c.fill();
    c.save(); c.shadowColor = col; c.shadowBlur = 24; c.fillStyle = lg(c, 0, base - h, 0, base, [[0, col], [1, 'rgba(255,255,255,0.12)']]); rr(c, x - 60, base - h, 120, Math.max(h, 2), 16); c.fill(); c.restore();
    txt(c, n, x, base + 140, { f: MONO(24, 700), c: '#fff', a: 'center' });
    if (u > 0.5) txt(c, tag, x, base - h - 18, { f: MONO(22, 700), c: i ? C.ok : C.accent, a: 'center', alpha: clamp((u - 0.5) * 2) });
  });
  const q = pop(t, TL.back + 1.9, 0.5); if (q > 0) { c.save(); c.translate(360, 975); c.scale(q, q); chip(c, 'GREEN + BLUE WIN = BLUE-GREEN', 0, 0, { f: MONO(26, 700), bg: 'rgba(20,70,70,0.95)', fg: '#fff', stroke: C.ghost, sw: 3, a: 'center' }); c.restore(); }
  c.restore();
}

// ---------- text + HUD ----------
function overlay(c, t) {
  const pa = paleAmt(t);
  c.fillStyle = lg(c, 0, 0, 0, 340, [[0, 'rgba(30,2,5,0.95)'], [0.75, 'rgba(30,2,5,0.9)'], [1, 'rgba(30,2,5,0)']]); c.fillRect(0, 0, W, 340);
  c.fillStyle = lg(c, 0, 1030, 0, H, [[0, 'rgba(30,2,5,0)'], [0.3, 'rgba(30,2,5,0.9)'], [1, 'rgba(30,2,5,0.97)']]); c.fillRect(0, 1030, W, H - 1030);
  { const o = 1 - span(t, TL.h1 - 0.2, TL.h1); if (o > 0) { c.save(); c.globalAlpha = o; const tt = t + 0.5; wordLine(c, [['STARE', TL.title[0]], ['AT', TL.title[1]], ['THE', TL.title[1]], ['CROSS', TL.title[1]]], 50, 132, HEAD(64), C.ink, tt); wordLine(c, [['SEE', TL.title[2]], ['A', TL.title[3]], ['GHOST?', TL.title[3]]], 50, 216, HEAD(84), C.accent, tt);
    const q = inn(t, TL.ask, 0.4); if (q > 0) chip(c, 'DON’T LOOK AWAY → COMMENT YES / NO', 50, 262, { f: MONO(23, 700), bg: 'rgba(120,20,16,0.88)', fg: '#fff', stroke: '#fff', sw: 2, alpha: q, ls: 0 }); c.restore(); } }
  const head = (a, b, t0, tOut) => { const o = 1 - span(t, tOut - 0.25, tOut); if (t < t0 || o <= 0) return; c.save(); c.globalAlpha = o; let fb = 72; while (textW(c, b, HEAD(fb)) > 625) fb -= 2; let fa = 54; while (textW(c, a, HEAD(fa)) > 625) fa -= 2; wordLine(c, a.split(' ').map((w, i) => [w, t0 + i * 0.1]), 50, 132, HEAD(fa), C.ink, t); wordLine(c, b.split(' ').map((w, i) => [w, t0 + 0.2 + i * 0.1]), 50, 212, HEAD(fb), C.accent, t); c.restore(); };
  head('KEEP YOUR EYES ON THE +', 'RED CONES: FLAT OUT', TL.h1, TL.h2); head('COLOUR SENSORS:', '~6 MILLION CONES', TL.h2, TL.h3);
  head('KEEP STARING…', 'RED CONES TIRING', TL.h3, TL.flip); head('NOW LOOK AT', 'THE WHITE', TL.flip, TL.h5);
  head('THAT GHOST IS', 'NOT REALLY THERE', TL.h5, TL.back); head('TIRED RED CONES GO QUIET', 'THE OTHERS WIN', TL.back, TL.h7); head('BE HONEST:', 'DID YOU SEE IT?', TL.h7, TL.D + 2);
  // HUD: countdown + live cone bars (stare phase), then cone bars stay
  { const p = inn(t, 0.2, 0.3) * (1 - span(t, TL.h7 - 0.2, TL.h7 + 0.1)); if (p > 0) { c.save(); c.globalAlpha = p;
    const rem = t < TL.cd0 ? 15 : Math.max(0, Math.ceil(15 - (t - TL.cd0) - 1e-6)), staring = t < TL.flip;
    txt(c, staring ? 'STARE TIMER' : 'TEST', 50, 1088, { f: MONO(24, 700), c: '#ffc2b8', ls: 2 });
    txt(c, staring ? `${rem} s` : 'LOOK!', 50, 1172, { f: HEAD(70), c: staring ? '#fff' : C.ghost });
    txt(c, 'CONE SIGNAL', 670, 1088, { f: MONO(24, 700), c: '#ffc2b8', a: 'right', ls: 1 });
    const lv = [Llev(t), 1, 1]; [[C.L, 'R'], [C.M, 'G'], [C.S, 'B']].forEach(([col, n], i) => { const y = 1112 + i * 34, x0 = 360, w = 270;
      c.fillStyle = 'rgba(255,255,255,0.1)'; rr(c, x0, y, w, 22, 11); c.fill(); c.fillStyle = col; rr(c, x0, y, Math.max(22, w * lv[i] * (i ? 0.92 + 0.04 * Math.sin(t * 5 + i) : 1)), 22, 11); c.fill();
      txt(c, n, x0 - 16, y + 19, { f: MONO(20, 700), c: '#fff', a: 'right' }); });
    // label pointing at the draining red bar
    const lb = inn(t, TL.h3 + 0.8, 0.4) * (1 - span(t, TL.flip - 0.2, TL.flip)); if (lb > 0) { c.globalAlpha = p * lb; chip(c, 'TIRING →', 250, 1128, { f: MONO(22, 700), bg: 'rgba(120,20,16,0.92)', fg: '#fff', stroke: C.accent, sw: 2, a: 'center' }); }
    c.restore(); } }
  [['YES', 200, TL.yes, 'rgba(20,90,60,0.9)', C.ok], ['NO', 520, TL.no, 'rgba(120,20,16,0.9)', C.accent]].forEach(([s, x, t0, bg, st]) => { const p = inn(t, t0, 0.4); if (p <= 0) return; c.save(); c.globalAlpha = p; c.translate(0, (1 - p) * 30); chip(c, s, x, 1150, { f: HEAD(84), bg, fg: '#fff', stroke: st, sw: 3, a: 'center', ls: 2 }); c.restore(); });
}
function explainer(ctx, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; fillAll(ctx, C.bg);
  for (let i = 0; i < 12; i++) { const r = 40 + (i * 37) % 70, x = (i * 173) % 720 + Math.sin(t * 0.3 + i) * 20, y = ((i * 311) % 1400 - t * (8 + i * 2) + 2800) % 1400 - 60; ctx.fillStyle = rg(ctx, x, y, 0, r, [[0, 'rgba(201,29,44,0.28)'], [1, 'rgba(201,29,44,0)']]); ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }
  ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, W * 0.5, H * 0.55, 20, H * 0.5, [[0, 'rgba(255,110,80,0.10)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
  vignette(ctx, 0.5, 0.3, 0.8);
  drawStare(ctx, t); drawCones(ctx, t); drawPale(ctx, t);
  overlay(ctx, t); grain(ctx, t, paleAmt(t) > 0.5 ? 0.015 : 0.03);
}

// =================================== SOUND SCORE ===================================
// Low tense pad + slow heartbeat; a soft clock tick each second of the countdown; a bright "flip" sting when the field turns
// white, a shimmer when the ghost is outlined, rising plucks for the cone bars, a chord on the answer; swipes for YES/NO.
function scoreSound(k) {
  const vo = !!k.vo; k = gainKit(k, 2.0);
  padBed(k, 0, TL.D, { bpm: 80, chords: [['D3', 'A3', 'F4'], ['A#2', 'F3', 'D4'], ['G2', 'D3', 'A#3'], ['A2', 'E3', 'C#4']], cut: 950, gain: 0.8 });
  const beat = 60 / 80; for (let t = 0.05; t < TL.D - 0.3; t += beat) k.voice(t, { f: [[0, 84], [0.06, 46]], dur: 0.14, gain: vo ? 0.12 : 0.3 });
  SND.tick1(k, 0.3); SND.swipe(k, 0.4, 0, 0.6); SND.thud(k, TL.dotIn, 0.6); SND.tick1(k, TL.ask, 0, 0.7);
  for (let i = 0; i < 15; i++) SND.tap(k, TL.cd0 + i, i % 2 ? 0.2 : -0.2, 0.3, 1000);
  k.play('riser', TL.flip - 1.2, { dur: 1.2, gain: 0.3, soft: true }); SND.beep(k, TL.flip, 1320, 0.2, 0.9); SND.chime(k, TL.flip + 0.05, 0, 0.6);
  [TL.h1, TL.h2, TL.h3, TL.h5].forEach((t) => SND.tick1(k, t, 0, 0.6));
  k.play('shimmer', TL.show, { gain: 0.6 }); k.play('whoosh', TL.back - 0.2, { dur: 0.6, gain: 0.25, soft: true });
  for (let i = 0; i < 3; i++) SND.pluck(k, TL.back + 0.3 + i * 0.25, ['D5', 'F5', 'A5'][i], -0.3 + i * 0.3, 0.6);
  SND.chord(k, TL.back + 1.9, ['D5', 'F5', 'A5'], 0.8, 1.4); SND.tick1(k, TL.h7, 0, 0.7);
  SND.swipe(k, TL.yes, -0.3, 1); SND.swipe(k, TL.no, 0.3, 1); k.play('shimmer', TL.no + 0.3, { gain: 0.7 });
}
