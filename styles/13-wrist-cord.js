// =====================================================================================================
// STYLE: Bio Glow
// Topic: "Do you have the wrist cord?" (thumb to pinky + bend the wrist = palmaris longus tendon; classic estimate ~15% lack it;
// can differ between arms; no loss of grip strength found; a common donor for tendon grafts).
// =====================================================================================================
const C = { bg: '#3a070b', ink: '#ffffff', accent: '#ff8f7d', tendon: '#fff1d6', extra: '#7fd3ff', band: '#ffb45a', lock: '#ff4d5e', ok: '#9ff0c0' };
const HEAD = (px) => `700 ${px}px "Space Grotesk", system-ui, sans-serif`, MONO = (px, w = 500) => `${w} ${px}px "JetBrains Mono", ui-monospace, monospace`;
// Narration lines start at 0.2, 6.55, 11.15, 16.25, 21.75, 26.1 and 33.9 s.
const TL = {
  D: 38, title: [0.15, 0.35, 0.6, 0.85], touch: 0.35, bend: 1.7, cord: 2.9, ask: 1.6, titleOut: 6.4,
  h1: 6.55, xray: 6.75, name: 8.9, h1Out: 10.9,
  h2: 11.15, muscle: 11.6, run: 13.2, palm: 14.6, h2Out: 15.95,
  h3: 16.25, gone: 18.65, h3Out: 21.45,
  h4: 21.75, notOther: 23.0, both: 24.6, h4Out: 25.8,
  h5: 26.1, grip: 27.5, h5Out: 29.95, h6: 30.2, take: 30.9, fit: 32.2, h6Out: 33.6,
  h7: 33.9, yes: 35.5, no: 35.95,
};
const ss = (t, a, d) => ez.inout3(span(t, a, a + d));
const poly = (c, P) => { c.beginPath(); c.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length - 1; i++) { const mx = i === P.length - 2 ? P[i + 1][0] : (P[i][0] + P[i + 1][0]) / 2, my = i === P.length - 2 ? P[i + 1][1] : (P[i][1] + P[i + 1][1]) / 2; c.quadraticCurveTo(P[i][0], P[i][1], mx, my); } };
const mix = (A, B, u) => A.map((p, i) => [lerp(p[0], B[i][0], u), lerp(p[1], B[i][1], u)]);
function finger(c, P, w) { // a rounded, lit finger along a path
  c.lineCap = 'round'; c.lineJoin = 'round';
  [[w + 6, '#ff8f7d'], [w, '#c98a66'], [w * 0.72, '#dfa581'], [w * 0.4, '#f2c29e']].forEach(([lw, col]) => { c.strokeStyle = col; c.lineWidth = lw; poly(c, P); c.stroke(); });
}
const WY = 740;
// the arm, palm side. o: pose (0 open..1 thumb to pinky), flex (0..1), cord (0..1), x (x-ray 0..1), muscle (0..1), strain glow
function drawArm(c, o) {
  const { pose, flex, cord, x = 0, t = 0 } = o;
  const skin = document.createElement ? ARM_LAYER : null, g = skin.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 720, 1500);
  // forearm
  g.fillStyle = lg(g, 220, 0, 510, 0, [[0, '#a96b4e'], [0.28, '#dda27d'], [0.5, '#f2c29e'], [0.74, '#dda27d'], [1, '#a96b4e']]);
  g.beginPath(); g.moveTo(272, 725); g.bezierCurveTo(268, 860, 222, 960, 205, 1200); g.lineTo(205, 1500); g.lineTo(530, 1500); g.lineTo(530, 1200); g.bezierCurveTo(512, 960, 456, 860, 450, 725); g.closePath(); g.fill(); g.strokeStyle = '#ff8f7d'; g.lineWidth = 3; g.stroke();
  // veins
  g.strokeStyle = 'rgba(90,90,150,0.22)'; g.lineWidth = 6; poly(g, [[315, 780], [300, 880], [275, 960], [280, 1200]]); g.stroke(); poly(g, [[420, 790], [435, 900], [420, 1000], [455, 1250]]); g.stroke();
  // hand
  g.save(); g.translate(0, WY); g.scale(1, lerp(1, 0.86, flex)); g.translate(0, -WY);
  [[[318, 570], [312, 480], [306, 412]], [[382, 565], [383, 460], [385, 388]], [[444, 570], [453, 490], [462, 418]]].forEach((P, i) => { finger(g, P, 56 - i * 0); const [a, , e] = P; g.strokeStyle = 'rgba(120,60,40,0.5)'; g.lineWidth = 3; [0.34, 0.66].forEach((u) => { const px = lerp(a[0], e[0], u), py = lerp(a[1], e[1], u); g.beginPath(); g.moveTo(px - 20, py); g.quadraticCurveTo(px, py + 7, px + 20, py); g.stroke(); }); });
  const pinO = [[258, 600], [240, 510], [229, 455]], pinF = [[258, 600], [222, 490], [312, 560]];
  if (pose < 0.5) finger(g, mix(pinO, pinF, pose), 50);
  g.fillStyle = rg(g, 360, 640, 20, 190, [[0, '#f2c29e'], [0.7, '#dfa581'], [1, '#c08060']]);
  g.beginPath(); g.moveTo(230, 590); g.bezierCurveTo(250, 545, 290, 545, 350, 543); g.bezierCurveTo(420, 540, 460, 545, 478, 575); g.bezierCurveTo(498, 640, 482, 700, 450, 745); g.lineTo(272, 745); g.bezierCurveTo(238, 710, 222, 650, 230, 590); g.closePath(); g.fill();
  g.strokeStyle = '#ff8f7d'; g.lineWidth = 3; g.beginPath(); g.moveTo(230, 590); g.bezierCurveTo(222, 650, 238, 710, 272, 745); g.moveTo(478, 575); g.bezierCurveTo(498, 640, 482, 700, 450, 745); g.stroke();
  // palm lines
  g.strokeStyle = 'rgba(120,60,40,0.45)'; g.lineWidth = 4; poly(g, [[248, 625], [330, 620], [440, 575]]); g.stroke(); poly(g, [[470, 610], [400, 630], [385, 735]]); g.stroke();
  if (pose >= 0.5) finger(g, mix(pinO, pinF, pose), 50);
  // thumb with its base
  g.fillStyle = rg(g, 440, 680, 8, 70, [[0, 'rgba(250,208,175,0.95)'], [1, 'rgba(223,165,129,0)']]); g.beginPath(); g.ellipse(435, 675, 55, 72, 0.4, 0, TAU); g.fill();
  const th = mix([[448, 690], [530, 625], [562, 540]], [[452, 690], [440, 600], [345, 572]], pose); g.save(); g.shadowColor = 'rgba(60,10,5,0.6)'; g.shadowBlur = 14 * pose; g.shadowOffsetX = -2; finger(g, th.slice(0), 60); g.restore();
  // blend the thumb root into the palm
  g.fillStyle = rg(g, 440, 705, 4, 46, [[0, 'rgba(236,184,148,1)'], [0.6, 'rgba(236,184,148,0.9)'], [1, 'rgba(236,184,148,0)']]); g.beginPath(); g.ellipse(438, 706, 46, 44, 0, 0, TAU); g.fill();
  g.restore();
  // wrist creases, deeper when bent
  g.strokeStyle = `rgba(110,50,35,${0.35 + 0.4 * flex})`; g.lineWidth = 3 + 2 * flex; [740, 756].forEach((y, i) => { g.beginPath(); g.moveTo(280 + i * 4, y); g.quadraticCurveTo(361, y + 10, 444 - i * 4, y); g.stroke(); });
  c.save(); c.globalAlpha *= lerp(1, 0.42, x); c.drawImage(skin, 0, 0); c.restore();
  // the cord under the skin: shadowed, lit ridge
  if (cord > 0.01) { c.save(); c.globalAlpha *= cord * (1 - x); c.lineCap = 'round'; const P = [[361, 748], [363, 840], [366, 930], [368, 1010]];
    c.filter = 'blur(5px)'; c.strokeStyle = 'rgba(100,40,25,0.75)'; c.lineWidth = 34; poly(c, P); c.stroke(); c.filter = 'none';
    c.strokeStyle = '#e9b48f'; c.lineWidth = 22; c.shadowColor = C.tendon; c.shadowBlur = o.glow || 0; poly(c, P); c.stroke(); c.shadowBlur = 0; c.filter = 'blur(2px)'; c.strokeStyle = '#fff2e2'; c.lineWidth = 8; poly(c, P); c.stroke(); c.filter = 'none'; c.restore(); }
  if (x > 0.01 && !o.noInside) inside(c, o, x);
}
const TEND = [[362, 730], [363, 840], [368, 940], [378, 1030], [385, 1090]];
function inside(c, o, x) {
  const t = o.t, m = o.muscle == null ? 1 : o.muscle;
  c.save(); c.globalAlpha *= x;
  if (o.taken !== true) {
    // muscle belly
    c.save(); c.globalAlpha *= 0.45 + 0.55 * m; c.translate(392, 1160); c.rotate(-0.06); const s = 1 + 0.05 * Math.sin(t * 4) * m; c.scale(s, 1); c.fillStyle = rg(c, -6, -20, 6, 130, [[0, '#ffb0a0'], [0.6, '#d9505a'], [1, '#8d2030']]); c.shadowColor = C.accent; c.shadowBlur = 20 + 30 * m; c.beginPath(); c.ellipse(0, 0, 42, 118, 0, 0, TAU); c.fill(); c.shadowBlur = 0; c.strokeStyle = 'rgba(255,210,200,0.4)'; c.lineWidth = 2.5; [-22, -8, 8, 22].forEach((k) => { c.beginPath(); c.moveTo(k * 0.3, -105); c.quadraticCurveTo(k * 1.5, 0, k * 0.3, 105); c.stroke(); }); c.restore();
    c.save(); c.strokeStyle = C.tendon; c.lineCap = 'round'; c.lineWidth = 13; c.shadowColor = C.band; c.shadowBlur = 22; poly(c, TEND); c.stroke(); c.restore();
    for (let i = 0; i < 3; i++) { const u = (t * 0.5 + i / 3) % 1, y = lerp(1080, 735, u), px = y > 940 ? lerp(368, 384, (y - 940) / 140) : 362 + (y - 730) / 35; c.fillStyle = '#fff'; c.shadowColor = C.accent; c.shadowBlur = 14; c.globalAlpha = x * Math.sin(Math.PI * u) * m; c.beginPath(); c.arc(px, y, 8, 0, TAU); c.fill(); }
    c.shadowBlur = 0; c.globalAlpha = x;
  }
  // fan into the palm
  const p = o.fan == null ? 0.35 : o.fan; if (p > 0) { c.strokeStyle = C.tendon; c.lineWidth = 6; c.lineCap = 'round'; c.globalAlpha *= p; c.shadowColor = C.band; c.shadowBlur = 16; const k = lerp(1, 0.86, o.flex); [290, 330, 385, 430].forEach((fx, i) => { c.beginPath(); c.moveTo(362, 732); c.quadraticCurveTo(lerp(362, fx, 0.4), 690, fx, WY - (WY - 605 + (i === 1 || i === 2 ? 20 : 0)) * k); c.stroke(); }); }
  c.restore();
}
let ARM_LAYER = null, TILE_YES = null, TILE_NO = null;
function tiles() { if (ARM_LAYER) return; ARM_LAYER = document.createElement('canvas'); ARM_LAYER.width = 720; ARM_LAYER.height = 1500;
  const mk = (cord) => { const k = document.createElement('canvas'); k.width = 440; k.height = 700; const g = k.getContext('2d'); g.translate(-160, -380); drawArm(g, { pose: 1, flex: 1, cord, glow: 20 }); g.globalCompositeOperation = 'destination-in'; g.fillStyle = lg(g, 0, 940, 0, 1080, [[0, '#fff'], [1, 'rgba(255,255,255,0)']]); g.fillRect(0, 0, 720, 1500); return k; };
  TILE_YES = mk(1); TILE_NO = mk(0); }
const ZC = 280, zoomOf = (t) => 1 - 0.277 * ss(t, TL.h2, 0.9) * (1 - ss(t, TL.h7 - 0.2, 0.6));
const flexOf = (t) => { if (t > TL.h7) return ss(t, TL.h7 + 0.5, 0.7); if (t > TL.h6 - 0.3) return 0; return ss(t, TL.bend, 0.9) * (1 + 0.06 * Math.sin(t * 3)); };
const poseOf = (t) => { if (t > TL.h7) return ss(t, TL.h7 + 0.05, 0.6); if (t > TL.h6 - 0.3) return 0; return ss(t, TL.touch, 0.8); };
const cordOf = (t) => (t > TL.h7 ? ss(t, TL.h7 + 0.9, 0.5) : ss(t, TL.cord, 0.5));
const win = (t, a, b, f = 0.35) => span(t, a, a + f) * (1 - span(t, b, b + f));

function sceneArm(c, t) {
  const a = 1 - win(t, TL.h3 - 0.15, TL.h6 - 0.35); if (a <= 0.01) return;
  const surg = t > TL.h6 - 0.4 && t < TL.h7 - 0.1, z = zoomOf(t);
  c.save(); c.globalAlpha = a; cam(c, 360, ZC, z * (1 + punch(t, [TL.cord, TL.fit], 0.03, 0.4) - 1));
  const x = t > TL.h7 - 0.15 ? 1 - ss(t, TL.h7 - 0.15, 0.4) : Math.max(0, ss(t, TL.xray, 0.8));
  drawArm(c, { pose: poseOf(t), flex: flexOf(t), cord: cordOf(t), x, t, glow: 10 + 14 * (0.5 + 0.5 * Math.sin(t * 5)), muscle: t > TL.h2 ? ss(t, TL.muscle, 0.5) : 0.4, fan: t > TL.h2 ? 0.25 + 0.75 * ss(t, TL.palm, 0.5) : 0.25, noInside: surg });
  if (surg) {
    const u = ss(t, TL.take, 1.2), ok = ss(t, TL.fit, 0.4);
    c.save(); c.lineCap = 'round'; c.shadowBlur = 16;
    // a finger tendon with a gap in it (middle finger)
    c.strokeStyle = C.extra; c.shadowColor = C.extra; c.lineWidth = 13; c.beginPath(); c.moveTo(385, 400); c.lineTo(383, 500); c.moveTo(378, 690); c.lineTo(372, 900); c.lineTo(340, 1040); c.stroke();
    if (ok < 1) { c.globalAlpha = 1 - ok; c.setLineDash([4, 18]); c.strokeStyle = C.lock; c.lineWidth = 8; c.beginPath(); c.moveTo(383, 525); c.lineTo(379, 670); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; }
    c.globalAlpha = 0.6; c.fillStyle = '#b03a48'; c.shadowBlur = 0; c.beginPath(); c.ellipse(440, 1160, 36, 110, -0.06, 0, TAU); c.fill(); c.globalAlpha = 1;
    // the spare cord travels up and bridges it
    const arc = Math.sin(Math.PI * u) * 130, x0 = lerp(430, 381, u) + arc, y0 = lerp(820, 500, u), y1 = lerp(1030, 690, u); c.strokeStyle = C.tendon; c.shadowColor = C.band; c.shadowBlur = 26; c.lineWidth = 15; c.beginPath(); c.moveTo(x0 + 2, y0); c.quadraticCurveTo(x0 + arc * 0.2, (y0 + y1) / 2, x0 - 2, y1); c.stroke();
    if (ok > 0) { c.globalAlpha = ok; c.fillStyle = C.ok; c.shadowColor = C.ok; [500, 690].forEach((y) => { c.beginPath(); c.arc(y === 500 ? 383 : 378, y, 13, 0, TAU); c.fill(); }); }
    c.restore();
  }
  c.restore();
}
const GONE = [3, 11, 17];
function sceneCrowd(c, t) {
  const a = win(t, TL.h3, TL.h3Out, 0.3); if (a <= 0) return;
  for (let i = 0; i < 20; i++) { const col = i % 5, row = Math.floor(i / 5), p = inn(t, TL.h3 + 0.05 + i * 0.05, 0.4); if (p <= 0) continue; const x = 32 + col * 133, y = 290 + row * 180, gi = GONE.indexOf(i), g = gi < 0 ? 0 : ss(t, TL.gone + gi * 0.35, 0.35), dim = gi < 0 ? 1 - 0.45 * ss(t, TL.gone, 0.6) : 1;
    c.save(); c.globalAlpha = a * p * dim; c.translate(x + 61, y + 90); c.scale(p * (1 + 0.08 * g), p * (1 + 0.08 * g));
    if (g > 0) { c.fillStyle = `rgba(30,100,150,${0.55 * g})`; c.strokeStyle = C.extra; c.lineWidth = 4 * g; c.shadowColor = C.extra; c.shadowBlur = 24 * g; rr(c, -59, -82, 118, 166, 18); c.fill(); c.stroke(); c.shadowBlur = 0; }
    c.drawImage(TILE_YES, -51, -78, 102, 162); if (g > 0) { c.globalAlpha = a * g; c.drawImage(TILE_NO, -51, -78, 102, 162); }
    c.restore(); }
}
function sceneTwo(c, t) {
  const a = win(t, TL.h4, TL.h5Out, 0.3); if (a <= 0) return;
  const p = inn(t, TL.h4, 0.6), b = 1 + 0.03 * pulse(t, TL.both, 0.7), grip = ss(t, TL.h5, 0.4);
  [[-1, 190, TILE_YES], [1, 530, TILE_NO]].forEach(([s, x, im]) => { c.save(); c.globalAlpha = a; c.translate(x + s * (1 - p) * 200, 600); c.scale(-s * 0.84 * b, 0.84 * b); c.drawImage(im, -220 , -320); c.restore(); });
}
function overlay(c, t) {
  c.fillStyle = lg(c, 0, 0, 0, 340, [[0, 'rgba(30,2,5,0.9)'], [1, 'rgba(30,2,5,0)']]); c.fillRect(0, 0, W, 340);
  c.fillStyle = lg(c, 0, 1000, 0, H, [[0, 'rgba(30,2,5,0)'], [0.2, 'rgba(30,2,5,0.88)'], [1, 'rgba(30,2,5,0.97)']]); c.fillRect(0, 1000, W, H - 1000);
  { const o = 1 - span(t, TL.titleOut - 0.3, TL.titleOut); if (o > 0) { c.save(); c.globalAlpha = o; wordLine(c, [['DO', TL.title[0] - 0.1], ['YOU', TL.title[0]], ['HAVE', TL.title[1]]], 50, 140, HEAD(80), C.ink, t); wordLine(c, [['THIS', TL.title[2]], ['CORD?', TL.title[3]]], 50, 228, HEAD(88), C.accent, t);
    const q = inn(t, TL.ask, 0.4); if (q > 0) chip(c, 'COMMENT YES OR NO', 50, 262, { f: MONO(30, 700), bg: 'rgba(120,20,16,0.9)', fg: '#fff', stroke: '#fff', sw: 2, alpha: q, ls: 1 }); c.restore(); } }
  const head = (a, b, t0, tOut) => { const o = 1 - span(t, tOut, tOut + 0.25); if (t < t0 || o <= 0) return; c.save(); c.globalAlpha = o; wordLine(c, a.split(' ').map((w, i) => [w, t0 + i * 0.1]), 50, 132, HEAD(56), C.ink, t); wordLine(c, b.split(' ').map((w, i) => [w, t0 + 0.22 + i * 0.1]), 50, 212, HEAD(68), C.accent, t); c.restore(); };
  head("IT'S A TENDON:", 'PALMARIS LONGUS', TL.h1, TL.h1Out); head('FROM FOREARM', 'TO YOUR PALM', TL.h2, TL.h2Out); head('SOME PEOPLE ARE', 'BORN WITHOUT IT', TL.h3, TL.h3Out); head('ONE ARM CAN HAVE IT', 'CHECK BOTH!', TL.h4, TL.h4Out);
  head('MISSING YOURS?', 'SAME GRIP', TL.h5, TL.h5Out); head('SURGEONS USE IT', 'AS A SPARE PART', TL.h6, TL.h6Out); head('BE HONEST:', 'DID IT SHOW UP?', TL.h7, TL.D + 1);
  const z = zoomOf(t), S = (x, y) => [360 + (x - 360) * z, ZC + (y - ZC) * z];
  const lab = (text, sub, x, y, A, t0, tOut, side = 1, o2 = {}) => { const p = inn(t, t0, 0.5), o = 1 - span(t, tOut, tOut + 0.25); if (p <= 0 || o <= 0) return; c.save(); c.globalAlpha = o; if (A) leader(c, A[0], A[1], side > 0 ? x + 14 : x - 14, y + 24, 'rgba(255,220,212,0.95)', 2.5, p);
    chip(c, text, x, y, { f: MONO(o2.fs || 26, 700), bg: o2.bg || 'rgba(58,7,11,0.88)', fg: '#fff', stroke: o2.stroke || '#fff', sw: 2, a: side > 0 ? 'left' : 'right', alpha: p, ls: 1 });
    if (sub) txt(c, sub, side > 0 ? x + 4 : x - 4, y + 82, { f: MONO(22), c: '#ffd9d0', a: side > 0 ? 'left' : 'right', alpha: p, st: 'rgba(40,4,8,0.85)', sw: 6 }); c.restore(); };
  lab('1 THUMB TO PINKY', null, 16, 334, S(312, 580), TL.touch + 0.1, TL.h1 - 0.3, 1, { fs: 23, stroke: C.accent });
  lab('2 BEND WRIST', null, 700, 690, S(440, 745), TL.bend, TL.h1 - 0.3, -1, { fs: 23, stroke: C.accent });
  lab('CORD?', null, 24, 860, S(358, 880), TL.cord + 0.2, TL.h1 - 0.3, 1, { fs: 32, stroke: C.band });
  lab('TENDON', null, 24, 800, S(358, 880), TL.xray + 0.3, TL.h1Out, 1, { stroke: C.tendon });
  lab('MUSCLE', null, 24, 760, S(370, 1160), TL.muscle, TL.h2Out, 1, { stroke: C.accent });
  lab('TENDON', null, 700, 720, S(370, 900), TL.run, TL.h2Out, -1, { stroke: C.tendon });
  lab('PALM', null, 700, 470, S(400, 630), TL.palm, TL.h2Out, -1, { stroke: C.band });
  lab('CORD ✓', null, 120, 890, null, TL.h4 + 0.3, TL.h5Out, 1, { fs: 28, stroke: C.ok, bg: 'rgba(20,90,60,0.9)' });
  lab('NO CORD', null, 610, 890, null, TL.notOther, TL.h5Out, -1, { fs: 28, stroke: C.extra, bg: 'rgba(20,70,110,0.9)' });
  lab('TORN TENDON', null, 24, 560, S(380, 600), TL.h6 + 0.2, TL.fit - 0.2, 1, { stroke: C.lock, fs: 24 });
  lab('YOUR SPARE', null, 700, 800, null, TL.take - 0.4, TL.fit, -1, { stroke: C.band, fs: 24 });
  lab('REPAIRED', null, 24, 560, S(380, 600), TL.fit + 0.1, TL.h6Out, 1, { stroke: C.ok, bg: 'rgba(20,90,60,0.9)' });
  // ---- HUD
  const hud = (a, b, f) => { const p = win(t, a, b, 0.3); if (p > 0) { c.save(); c.globalAlpha = p; f(p); c.restore(); } };
  const lbl = (s, x = 54, y = 1080) => txt(c, s, x, y, { f: MONO(24, 700), c: '#ffc2b8', ls: 2 }), big = (s, x = 50, y = 1190, px = 108) => txt(c, s, x, y, { f: HEAD(px), c: '#fff', glow: 'rgba(255,77,94,0.7)', gb: 30 });
  const bar = (x, y, w, v, col) => { c.fillStyle = 'rgba(255,255,255,0.15)'; rr(c, x, y, w, 26, 13); c.fill(); c.fillStyle = col; rr(c, x, y, Math.max(26, w * v), 26, 13); c.fill(); };
  hud(0.1, TL.h2 - 0.3, () => { lbl('WRIST BEND'); big(`${Math.round(60 * flexOf(t))}°`); lbl('CORD POP', 360); bar(360, 1120, 300, cordOf(t) * (0.92 + 0.05 * Math.sin(t * 5)), C.band); });
  hud(TL.h2, TL.h2Out, () => { lbl('MUSCLE'); lbl('PALM', 590); bar(54, 1120, 610, ss(t, TL.run - 1, 2.4), C.band); });
  hud(TL.h3, TL.h3Out, () => { lbl('BORN WITHOUT IT'); big(t < TL.gone ? '?' : `~${Math.round(15 * ss(t, TL.gone, 1.6))}%`); txt(c, 'classic estimate', 340, 1140, { f: MONO(26, 700), c: '#ffd9d0' }); txt(c, 'varies by population', 340, 1180, { f: MONO(24), c: '#ffd9d0' }); });
  hud(TL.h4, TL.h4Out, () => { const q = 1 + 0.06 * pulse(t, TL.both, 0.7); c.translate(360, 1110); c.scale(q, q); chip(c, 'CHECK BOTH ARMS', 0, -30, { f: HEAD(48), bg: 'rgba(120,20,16,0.9)', fg: '#fff', stroke: C.accent, sw: 3, a: 'center', ls: 1 }); });
  hud(TL.h5, TL.h5Out, () => { const v = ss(t, TL.grip, 0.9) * (0.88 + 0.02 * Math.sin(t * 8)); lbl('GRIP: WITH CORD', 54, 1070); bar(54, 1088, 610, v, C.ok); lbl('GRIP: WITHOUT', 54, 1160); bar(54, 1178, 610, v, C.extra); });
  hud(TL.h6, TL.h6Out, () => { lbl('TENDON GRAFT'); big(t < TL.fit ? 'SPARE' : 'REUSED', 50, 1180, 84); bar(440, 1140, 225, ss(t, TL.take, 1.4), C.ok); });
  { const p0 = inn(t, TL.yes, 0.4), p1 = inn(t, TL.no, 0.4); [[p0, 'YES', 200, 'rgba(20,90,60,0.92)', C.ok], [p1, 'NO', 520, 'rgba(120,20,16,0.92)', C.accent]].forEach(([p, s, x, bg, st]) => { if (p <= 0) return; c.save(); c.globalAlpha = p; c.translate(0, (1 - p) * 30); chip(c, s, x, 1060, { f: HEAD(80), bg, fg: '#fff', stroke: st, sw: 3, a: 'center', ls: 2 }); c.restore(); }); }
}
function explainer(ctx, t) {
  tiles(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; fillAll(ctx, C.bg);
  for (let i = 0; i < 12; i++) { const r = 40 + (i * 37) % 70, x = (i * 173) % 720 + Math.sin(t * 0.3 + i) * 20, y = ((i * 311) % 1400 - t * (8 + i * 2) + 1400) % 1400 - 60; ctx.fillStyle = rg(ctx, x, y, 0, r, [[0, 'rgba(201,29,44,0.28)'], [1, 'rgba(201,29,44,0)']]); ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }
  sceneArm(ctx, t); sceneCrowd(ctx, t); sceneTwo(ctx, t);
  ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, W * 0.55, H * 0.48, 20, H * 0.5, [[0, 'rgba(255,110,80,0.10)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
  vignette(ctx, 0.55, 0.25, 0.75); overlay(ctx, t); grain(ctx, t, 0.04);
}
// =================================== SOUND SCORE ===================================
function scoreSound(k) {
  const vo = !!k.vo; k = gainKit(k, 2.0);
  padBed(k, 0, TL.D, { bpm: 96, chords: [['A2', 'E3', 'C4'], ['F3', 'C4', 'A4'], ['C3', 'G3', 'E4'], ['G2', 'D3', 'B3']], cut: 1100, gain: 0.8 });
  const beat = 60 / 96; for (let t = 0.05; t < TL.D - 0.3; t += beat) k.voice(t, { f: [[0, 90], [0.06, 50]], dur: 0.14, gain: vo ? 0.12 : 0.3 });
  TL.title.forEach((t) => SND.tick1(k, t, 0, 0.8)); SND.tap(k, TL.touch + 0.7); k.play('whoosh', TL.bend, { dur: 0.7, gain: 0.25, top: 1200, soft: true }); SND.chord(k, TL.cord, ['A4', 'E5', 'A5'], 0.9); SND.thud(k, TL.cord, 0.4);
  [TL.h1, TL.h2, TL.h3, TL.h4, TL.h5, TL.h6, TL.h7].forEach((t) => SND.tick1(k, t, 0, 0.7));
  SND.swipe(k, TL.xray, 0, 0.7); SND.bloop(k, TL.name); SND.thud(k, TL.muscle, 0.5); SND.pluck(k, TL.run, 'E5', 0.1); SND.chime(k, TL.palm, 0.3, 0.8);
  for (let i = 0; i < 20; i++) SND.tick1(k, TL.h3 + 0.1 + i * 0.05, (i % 5 - 2) * 0.2, 0.35); [0, 1, 2].forEach((i) => SND.pluck(k, TL.gone + i * 0.35, ['C5', 'A4', 'F4'][i], 0));
  SND.chime(k, TL.h4 + 0.3, -0.4, 0.7); SND.beep(k, TL.notOther, 330, 0.18, 0.7, 0.4); SND.tap(k, TL.both, -0.4); SND.tap(k, TL.both + 0.2, 0.4);
  SND.chord(k, TL.grip + 0.6, ['C5', 'E5', 'G5'], 0.7); k.play('whoosh', TL.take, { dur: 1.1, gain: 0.3, top: 1600, soft: true }); SND.chime(k, TL.fit, 0, 1, ['E6', 'A6']);
  SND.swipe(k, TL.yes, -0.3, 1); SND.swipe(k, TL.no, 0.3, 1); k.play('shimmer', TL.no + 0.3, { gain: 0.7 });
}
