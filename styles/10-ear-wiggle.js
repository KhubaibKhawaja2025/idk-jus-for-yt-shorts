// =====================================================================================================
// STYLE: Bio Glow
// Inside the body: a glowing side-on head and ear, the three auricular muscles revealed under the skin, the facial nerve wiring them,
// a ghost "ancestor" ear swivelling toward sound, and a live ear-muscle signal trace at the bottom.
// Topic: "Can you wiggle your ears?" (about 1 in 5 can; three auricular muscles; facial nerve; ancestors lost ear swivelling
// ~25 million years ago; the superior auricular muscle still fires during effortful listening).
// =====================================================================================================
const C = { bg: '#3a070b', ink: '#ffffff', accent: '#ff8f7d', skin: '#e8b08a', muscle: '#ff6f7d', nerve: '#ffe36e', ghost: '#7fd3ff', fire: '#fff1a8', ok: '#9ff0c0', lock: '#ff4d5e' };
const HEAD = (px) => `700 ${px}px "Space Grotesk", system-ui, sans-serif`, MONO = (px, w = 500) => `${w} ${px}px "JetBrains Mono", ui-monospace, monospace`;

// ---------- the timeline, set from the narration ----------
// Narration lines start at 0.25, 6.18, 10.39, 15.48, 22.55, 27.89 and 30.72 s.
const TL = {
  D: 35.2,
  title: [0.25, 0.5, 0.8, 1.05], tryW: [0.7, 5.6], sub: 2.45, ask: 3.95, titleOut: 5.9,
  h1: 6.18, icons: 6.4, lit: 7.1, h1Out: 9.95,
  h2: 10.39, xray: 10.45, mSup: 10.7, mAnt: 10.95, mPost: 11.2, nerve: 13.45, h2Out: 15.1,
  h3: 15.48, waves: 15.6, swivel: [16.0, 18.7], lost: 18.95, years: 20.25, h3Out: 22.2,
  h4: 22.55, noise: 23.0, above: 25.6, fire: 27.15, h4Out: 27.6,
  h5: 27.89, twitch: [28.2, 30.3], h5Out: 30.45,
  h6: 30.72, yes: 32.5, no: 32.95,
};
const EX = 400, EY = 700;            // ear pivot (front attachment) in canvas px
const cyc = (t, t0, t1, per = 1) => (t < t0 || t > t1 ? 0 : Math.max(0, Math.sin(Math.PI * ((t - t0) / per % 1))) * Math.min(1, (t1 - t) * 3, (t - t0) * 3));
// how far the ear wiggles (0..1)
const wig = (t) => Math.max(cyc(t, TL.tryW[0], TL.tryW[1], 0.8), 0.35 * cyc(t, TL.twitch[0], TL.twitch[1], 0.7), cyc(t, TL.h6 + 0.3, TL.D, 0.8), 0.25 * cyc(t, TL.fire - 0.1, TL.fire + 0.7, 0.4));
const xr = (t) => ez.inout3(span(t, TL.xray, TL.xray + 0.8));
// muscle activity for the signal trace and the muscle glow (0..1)
function act(t) {
  return clamp(0.06 + 0.55 * wig(t) + 0.25 * span(t, TL.noise, TL.noise + 1.5) * (1 - span(t, TL.h5Out, TL.h5Out + 0.4))
    + 0.85 * pulse(t, TL.fire - 0.1, 1.6) + 0.35 * span(t, TL.fire + 1, TL.fire + 1.5) * (1 - span(t, TL.h5Out, TL.h5Out + 0.4)));
}
const fireGlow = (t) => Math.max(pulse(t, TL.fire - 0.1, 1.4), 0.55 * span(t, TL.fire + 0.6, TL.fire + 1.0) * (1 - span(t, TL.h5Out, TL.h5Out + 0.4)));

// ---------- ear shape (local coords, pivot at 0,0 = front attachment; face is to the right) ----------
function earPath(c) {
  c.beginPath(); c.moveTo(10, -150);
  c.bezierCurveTo(-30, -185, -110, -170, -125, -90);
  c.bezierCurveTo(-140, -20, -120, 50, -85, 100);
  c.bezierCurveTo(-65, 130, -55, 165, -20, 168);
  c.bezierCurveTo(10, 170, 22, 140, 12, 110);
  c.bezierCurveTo(28, 80, 34, 40, 22, 10);
  c.bezierCurveTo(30, -40, 30, -110, 10, -150); c.closePath();
}
function drawEar(c, t, o = {}) {
  const x = o.ghost ? 0 : xr(t), w = o.ghost ? 0 : wig(t), ang = o.ang != null ? o.ang : -0.16 * w, lift = o.ghost ? 0 : -12 * w;
  c.save(); c.translate(EX, EY + lift); c.rotate(ang);
  if (o.ghost) {
    c.globalAlpha = o.alpha; c.strokeStyle = C.ghost; c.lineWidth = 4; c.shadowColor = C.ghost; c.shadowBlur = 24; c.setLineDash([12, 10]); earPath(c); c.stroke(); c.setLineDash([]);
    c.fillStyle = 'rgba(127,211,255,0.10)'; earPath(c); c.fill(); c.restore(); return;
  }
  c.globalAlpha = lerp(1, 0.5, x);
  c.fillStyle = 'rgba(10,0,2,0.45)'; c.filter = 'blur(14px)'; c.translate(10, 14); earPath(c); c.fill(); c.translate(-10, -14); c.filter = 'none';
  c.fillStyle = lg(c, -130, -160, 30, 170, [[0, '#f6c9a6'], [0.55, '#e3a57f'], [1, '#b8714f']]);
  c.shadowColor = C.accent; c.shadowBlur = 14 + 30 * w; earPath(c); c.fill(); c.shadowBlur = 0;
  c.strokeStyle = w > 0.25 ? C.ok : C.accent; c.lineWidth = 3; c.stroke();
  // antihelix ridge, concha bowl, canal, tragus
  c.strokeStyle = 'rgba(150,70,50,0.75)'; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-15, -128); c.bezierCurveTo(-80, -110, -95, -20, -60, 50); c.bezierCurveTo(-45, 80, -25, 95, -5, 95); c.stroke();
  c.fillStyle = rg(c, -15, 15, 4, 58, [[0, 'rgba(90,25,20,0.95)'], [1, 'rgba(150,70,50,0.25)']]); c.beginPath(); c.ellipse(-12, 15, 34, 52, 0.15, 0, TAU); c.fill();
  c.fillStyle = 'rgba(40,6,8,0.95)'; c.beginPath(); c.ellipse(6, 22, 11, 15, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgba(246,201,166,0.9)'; c.beginPath(); c.ellipse(22, 36, 10, 18, 0.2, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,240,225,0.35)'; c.beginPath(); c.ellipse(-100, -80, 9, 34, 0.35, 0, TAU); c.fill(); // gloss
  c.restore();
}
function drawHead(c, t) {
  const x = xr(t);
  c.save(); c.globalAlpha = lerp(0.95, 0.55, x);
  // neck
  c.fillStyle = lg(c, 200, 0, 560, 0, [[0, '#8a4a38'], [0.5, '#b8714f'], [1, '#8a4a38']]); c.beginPath(); c.moveTo(220, 900); c.lineTo(180, 1100); c.lineTo(600, 1100); c.lineTo(560, 900); c.closePath(); c.fill();
  // skull / side of the head (no face drawn; the face is off to the right)
  c.fillStyle = rg(c, 420, 600, 40, 420, [[0, '#d9946f'], [0.7, '#b56b4e'], [1, '#7c3a2c']]); c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 40;
  c.beginPath(); c.moveTo(60, 640); c.bezierCurveTo(50, 380, 250, 300, 430, 300); c.bezierCurveTo(620, 300, 760, 420, 760, 600); c.lineTo(760, 940);
  c.bezierCurveTo(640, 980, 520, 960, 470, 930); c.bezierCurveTo(380, 960, 250, 950, 180, 900); c.bezierCurveTo(100, 840, 62, 760, 60, 640); c.closePath(); c.fill(); c.shadowBlur = 0;
  c.strokeStyle = 'rgba(255,143,125,0.55)'; c.lineWidth = 3; c.stroke();
  // hair cap (simple, not a likeness)
  c.fillStyle = 'rgba(60,14,16,0.85)'; c.beginPath(); c.moveTo(70, 600); c.bezierCurveTo(60, 380, 250, 300, 430, 300); c.bezierCurveTo(600, 300, 740, 400, 760, 520); c.bezierCurveTo(640, 430, 470, 420, 300, 470); c.bezierCurveTo(200, 500, 120, 560, 70, 600); c.closePath(); c.fill();
  c.restore();
}

// ---------- the three auricular muscles + facial nerve (canvas coords) ----------
const MUS = {
  sup: { base: [[EX - 110, EY - 150], [EX - 10, EY - 165]], top: [[EX - 210, EY - 330], [EX + 120, EY - 330]], at: () => TL.mSup },
  ant: { base: [[EX + 25, EY - 100], [EX + 30, EY - 30]], top: [[EX + 170, EY - 150], [EX + 175, EY - 20]], at: () => TL.mAnt },
  post: { base: [[EX - 120, EY - 30], [EX - 105, EY + 40]], top: [[EX - 270, EY - 55], [EX - 265, EY + 50]], at: () => TL.mPost },
};
function drawMuscle(c, m, t, key) {
  const x = xr(t), grow = ez.outExpo(span(t, m.at(), m.at() + 0.6)) * x; if (grow <= 0.01) return;
  const w = wig(t), hot = Math.max(key === 'sup' ? fireGlow(t) : 0, 0.6 * w, key === 'post' ? 0 : 0);
  const [b0, b1] = m.base, [t0, t1] = m.top, T0 = [lerp(b0[0], t0[0], grow), lerp(b0[1], t0[1], grow)], T1 = [lerp(b1[0], t1[0], grow), lerp(b1[1], t1[1], grow)];
  c.save(); c.globalAlpha = 0.9;
  c.fillStyle = lg(c, b0[0], b0[1], t0[0], t0[1], [[0, hot > 0.3 ? '#fff1a8' : '#ff9a8a'], [1, hot > 0.3 ? 'rgba(255,200,90,0.5)' : 'rgba(200,40,60,0.55)']]);
  c.shadowColor = hot > 0.3 ? C.nerve : C.muscle; c.shadowBlur = 18 + 40 * hot;
  c.beginPath(); c.moveTo(b0[0], b0[1]); c.quadraticCurveTo((b0[0] + T0[0]) / 2 - 10, (b0[1] + T0[1]) / 2, T0[0], T0[1]); c.lineTo(T1[0], T1[1]); c.quadraticCurveTo((b1[0] + T1[0]) / 2 + 10, (b1[1] + T1[1]) / 2, b1[0], b1[1]); c.closePath(); c.fill();
  c.shadowBlur = 0; c.strokeStyle = 'rgba(255,230,220,0.35)'; c.lineWidth = 2;
  for (let i = 1; i < 7; i++) { const u = i / 7; c.beginPath(); c.moveTo(lerp(b0[0], b1[0], u), lerp(b0[1], b1[1], u)); c.lineTo(lerp(T0[0], T1[0], u), lerp(T0[1], T1[1], u)); c.stroke(); }
  c.restore();
}
const NERVE = { trunk: [[300, 1000], [318, 900], [338, 815]], post: [[338, 815], [300, 760], [EX - 150, EY - 5]], up: [[338, 815], [430, 790], [470, 720], [EX + 60, EY - 70]], sup: [[EX + 60, EY - 70], [EX + 20, EY - 180], [EX - 60, EY - 230]] };
function polyLen(P) { let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return L; }
function drawNervePart(c, P, p, a, w = 5) { if (p <= 0 || a <= 0) return; c.save(); c.globalAlpha = a; c.strokeStyle = C.nerve; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.shadowColor = C.nerve; c.shadowBlur = 16; polyPart(c, P, p); c.stroke(); c.restore(); }
function dense(P, n = 30) { const out = []; for (let i = 1; i < P.length; i++) for (let k = 0; k < n; k++) out.push([lerp(P[i - 1][0], P[i][0], k / n), lerp(P[i - 1][1], P[i][1], k / n)]); out.push(P[P.length - 1]); return out; }
const NV = { trunk: dense(NERVE.trunk), post: dense(NERVE.post), up: dense(NERVE.up), sup: dense(NERVE.sup) };
function drawNerve(c, t) {
  const x = xr(t), a = x * (0.35 + 0.65 * inn(t, TL.nerve, 0.4)); const d = TL.nerve;
  const p0 = t < d ? 0.0 : ez.out3(span(t, d, d + 0.5)), p1 = ez.out3(span(t, d + 0.4, d + 1.0)), p2 = ez.out3(span(t, d + 0.7, d + 1.4));
  drawNervePart(c, NV.trunk, p0, a, 7); drawNervePart(c, NV.post, p1, a); drawNervePart(c, NV.up, p1, a); drawNervePart(c, NV.sup, p2, a, 4);
  // signal sparks running up to the superior muscle when it fires
  const s = Math.max(pulse(t, TL.fire - 0.6, 1.4), 0.6 * cyc(t, TL.twitch[0], TL.twitch[1], 0.7), span(t, TL.nerve + 1.2, TL.nerve + 1.5) * (1 - span(t, TL.h2Out - 0.4, TL.h2Out)));
  if (s > 0.02 && p2 > 0.9) { const P = NV.trunk.concat(NV.up, NV.sup); for (let i = 0; i < 4; i++) { const u = (t * 0.9 + i / 4) % 1, q = P[Math.floor(u * (P.length - 1))]; c.save(); c.globalAlpha = s * (1 - span(u, 0.85, 1)); c.fillStyle = '#fff'; c.shadowColor = C.nerve; c.shadowBlur = 18; c.beginPath(); c.arc(q[0], q[1], 7, 0, TAU); c.fill(); c.restore(); } }
}

// ---------- sound waves (ancestor) and noise (noisy room) ----------
function drawWaves(c, t) {
  const a = inn(t, TL.waves, 0.4) * (1 - span(t, TL.lost, TL.lost + 0.5)); if (a <= 0) return;
  const sx = 690, sy = 520; c.save(); c.strokeStyle = C.ghost; c.lineCap = 'round';
  for (let i = 0; i < 4; i++) { const u = ((t - TL.waves) * 0.7 + i / 4) % 1, r = 30 + u * 260; c.globalAlpha = a * (1 - u) * 0.9; c.lineWidth = 5; c.shadowColor = C.ghost; c.shadowBlur = 14; c.beginPath(); c.arc(sx, sy, r, Math.PI * 0.72, Math.PI * 1.12); c.stroke(); }
  c.globalAlpha = a; c.fillStyle = C.ghost; c.beginPath(); c.arc(sx, sy, 10, 0, TAU); c.fill(); c.restore();
}
function drawNoise(c, t) {
  const a = inn(t, TL.noise, 0.5) * (1 - span(t, TL.h4Out, TL.h4Out + 0.4)); if (a <= 0) return;
  const r = rng('noise'); c.save(); c.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const bx = [640, 640, 560, 660, 120, 90, 620, 100, 580][i], by = [500, 560, 990, 820, 420, 980, 700, 610, 880][i], ph = r() * 6;
    c.globalAlpha = a * (0.45 + 0.4 * Math.sin(t * 5 + ph)); c.strokeStyle = i % 2 ? '#ffd9d0' : C.accent; c.lineWidth = 4; c.beginPath();
    for (let k = 0; k <= 16; k++) { const xx = bx - 40 + k * 5, yy = by + Math.sin(k * 1.3 + t * 12 + ph) * 9 * (0.6 + 0.4 * Math.sin(t * 3 + ph)); k ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); }
  c.restore();
}

// ---------- overlay: headers, labels, icons, HUD ----------
function earIcon(c, x, y, s, on, a) {
  c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s);
  chip(c, ' ', 0, -58, { f: HEAD(44), bg: on ? 'rgba(20,90,60,0.9)' : 'rgba(70,14,18,0.85)', stroke: on ? C.ok : 'rgba(255,255,255,0.35)', sw: 3, a: 'center', px: 38 });
  c.translate(8, -4); c.scale(0.24, 0.24); c.fillStyle = on ? '#f6c9a6' : 'rgba(200,150,130,0.45)'; earPath(c); c.fill(); c.restore();
}
function overlay(c, t) {
  c.fillStyle = lg(c, 0, 0, 0, 340, [[0, 'rgba(30,2,5,0.92)'], [1, 'rgba(30,2,5,0)']]); c.fillRect(0, 0, W, 340);
  c.fillStyle = lg(c, 0, 1010, 0, H, [[0, 'rgba(30,2,5,0)'], [0.35, 'rgba(30,2,5,0.88)'], [1, 'rgba(30,2,5,0.96)']]); c.fillRect(0, 1010, W, H - 1010);
  // title
  { const o = 1 - span(t, TL.titleOut - 0.3, TL.titleOut); if (o > 0) { c.save(); c.globalAlpha = o; wordLine(c, [['WIGGLE', TL.title[0]], ['YOUR', TL.title[1]]], 50, 140, HEAD(80), C.ink, t); wordLine(c, [['EARS.', TL.title[2]], ['NOW.', TL.title[3]]], 50, 228, HEAD(80), C.accent, t);
    const p = inn(t, TL.sub, 0.4) * (1 - span(t, TL.ask - 0.2, TL.ask)); if (p > 0) chip(c, 'NO HANDS ALLOWED', 50, 262, { f: MONO(26, 700), bg: 'rgba(120,20,16,0.8)', fg: '#fff', stroke: C.accent, sw: 2, alpha: p, ls: 1 });
    const q = inn(t, TL.ask, 0.4); if (q > 0) chip(c, 'CAN YOU? COMMENT YES OR NO', 50, 262, { f: MONO(26, 700), bg: 'rgba(120,20,16,0.88)', fg: '#fff', stroke: '#fff', sw: 2, alpha: q, ls: 1 }); c.restore(); } }
  const head = (a, b, t0, tOut) => { const o = 1 - span(t, tOut, tOut + 0.35); if (t < t0 || o <= 0) return; c.save(); c.globalAlpha = o; wordLine(c, a.split(' ').map((w, i) => [w, t0 + i * 0.12]), 50, 132, HEAD(58), C.ink, t); wordLine(c, b.split(' ').map((w, i) => [w, t0 + 0.26 + i * 0.12]), 50, 212, HEAD(72), C.accent, t); c.restore(); };
  head('ONLY ABOUT', '1 IN 5 CAN', TL.h1, TL.h1Out); head('3 MUSCLES TIE', 'EAR TO SKULL', TL.h2, TL.h2Out); head('ANCESTORS COULD', 'SWIVEL THEM', TL.h3, TL.h3Out);
  head('STRAIN TO HEAR?', 'ONE STILL FIRES', TL.h4, TL.h4Out); head('YOUR BRAIN STILL', 'TRIES TO TURN', TL.h5, TL.h5Out); head('BE HONEST:', 'CAN YOU DO IT?', TL.h6, TL.D + 1);
  const lab = (text, sub, x, y, ax, ay, t0, tOut, side = 1, o2 = {}) => { const p = inn(t, t0, 0.55), o = tOut ? 1 - span(t, tOut, tOut + 0.3) : 1; if (p <= 0 || o <= 0) return; c.save(); c.globalAlpha = o;
    if (ax != null) leader(c, ax, ay, side > 0 ? x + 14 : x - 14, y + 24, 'rgba(255,220,212,0.9)', 2.5, p);
    chip(c, text, x, y, { f: MONO(o2.fs || 24, 700), bg: o2.bg || 'rgba(58,7,11,0.88)', fg: '#fff', stroke: o2.stroke || 'rgba(255,255,255,0.7)', sw: 1.5, a: side > 0 ? 'left' : 'right', alpha: p, ls: 1 });
    if (sub) txt(c, sub, side > 0 ? x + 4 : x - 4, y + 76, { f: MONO(22), c: '#ffd9d0', a: side > 0 ? 'left' : 'right', alpha: p, st: 'rgba(40,4,8,0.85)', sw: 6 }); c.restore(); };
  // line 1: one in five
  { const o = 1 - span(t, TL.h1Out - 0.2, TL.h1Out + 0.2); if (o > 0 && t > TL.icons) { const xs = [120, 240, 360, 480, 600]; xs.forEach((x, i) => { const p = pop(t, TL.icons + i * 0.12, 0.4); if (p <= 0) return; const on = i === 2 && t >= TL.lit;
      earIcon(c, x, 430 + (on ? -10 * Math.sin(t * 9) * inn(t, TL.lit, 0.3) : 0), p, on, o); });
    lab('CAN WIGGLE', null, 360, 470, null, null, TL.lit + 0.1, TL.h1Out - 0.2, 1, { stroke: C.ok, bg: 'rgba(20,70,50,0.92)', fs: 22 }); } }
  // line 2: muscles + nerve
  lab('SUPERIOR', 'lifts', 700, 400, EX + 70, EY - 300, TL.mSup + 0.2, TL.h2Out, -1, { stroke: C.muscle });
  lab('ANTERIOR', 'pulls forward', 700, 745, EX + 150, EY - 70, TL.mAnt + 0.2, TL.h2Out, -1, { stroke: C.muscle });
  lab('POSTERIOR', 'pulls back', 20, 770, EX - 230, EY + 10, TL.mPost + 0.2, TL.h2Out, 1, { stroke: C.muscle });
  lab('FACIAL NERVE', null, 20, 900, 318, 900, TL.nerve + 0.3, TL.h2Out, 1, { stroke: C.nerve });
  // line 3: ancestors
  lab('ANCESTOR EAR', 'aimed at sounds', 20, 860, EX - 110, EY + 85, TL.swivel[0], TL.lost, 1, { stroke: C.ghost });
  { const p = inn(t, TL.lost, 0.35) * (1 - span(t, TL.h3Out, TL.h3Out + 0.3)); if (p > 0) { c.save(); c.globalAlpha = p; chip(c, 'LOST', 700, 380, { f: HEAD(40), bg: 'rgba(110,10,20,0.92)', fg: '#fff', stroke: C.lock, sw: 2, a: 'right', s: 1 }); c.restore(); } }
  // line 4: noisy room + superior fires
  lab('NOISY ROOM', null, 700, 380, null, null, TL.noise, TL.h4Out, -1, { stroke: C.accent });
  lab('ABOVE YOUR EAR', null, 20, 520, EX - 70, EY - 240, TL.above, TL.h5Out, 1, { stroke: C.nerve, fs: 23 });
  // HUD: ear muscle signal; swaps for YES / NO at the end
  { const p = inn(t, 0.3, 0.4) * (1 - span(t, TL.h6, TL.h6 + 0.4)); if (p > 0) { c.save(); c.globalAlpha = p;
    txt(c, 'EAR MUSCLE SIGNAL', 50, 1078, { f: MONO(24, 700), c: '#ffc2b8', ls: 3 });
    const st = t < TL.h1 ? 'TRYING…' : t < TL.h2 ? '≈ 20% OF PEOPLE' : t < TL.h3 ? '3 MUSCLES' : t < TL.h4 ? (t < TL.years ? 'SWIVEL' : '~25 MILLION YRS') : t < TL.fire - 0.15 ? 'LISTENING HARD…' : t < TL.h5 ? 'FIRING!' : 'STILL TRYING';
    const hotS = t >= TL.fire - 0.15 && t < TL.h5;
    txt(c, st, 670, 1078, { f: MONO(24, 700), c: hotS ? C.fire : '#fff', a: 'right', ls: 1, glow: hotS ? 'rgba(255,227,110,0.8)' : null, gb: 18 });
    c.fillStyle = 'rgba(255,255,255,0.08)'; rr(c, 50, 1098, 620, 108, 18); c.fill(); c.strokeStyle = 'rgba(255,143,125,0.4)'; c.lineWidth = 1.5; c.stroke();
    c.beginPath(); const N = 140; for (let i = 0; i <= N; i++) { const tt = t - (1 - i / N) * 2.2, A = act(tt), n = Math.sin(tt * 97) * Math.sin(tt * 41 + 1.3) + 0.5 * Math.sin(tt * 173 + 0.4);
      const y = 1152 - n * 44 * A, xx = 60 + i / N * 600; i ? c.lineTo(xx, y) : c.moveTo(xx, y); }
    const hot = act(t); c.strokeStyle = hot > 0.6 ? C.fire : C.accent; c.lineWidth = 3; c.shadowColor = hot > 0.6 ? C.nerve : C.accent; c.shadowBlur = 10 + 20 * hot; c.stroke(); c.restore(); } }
  { const p0 = inn(t, TL.yes, 0.4), p1 = inn(t, TL.no, 0.4); if (p0 > 0) { c.save(); c.globalAlpha = p0; c.translate(0, (1 - p0) * 30); chip(c, 'YES', 200, 1060, { f: HEAD(80), bg: 'rgba(20,90,60,0.9)', fg: '#fff', stroke: C.ok, sw: 3, a: 'center', ls: 2 }); c.restore();
    c.save(); c.globalAlpha = p1; c.translate(0, (1 - p1) * 30); chip(c, 'NO', 520, 1060, { f: HEAD(80), bg: 'rgba(120,20,16,0.9)', fg: '#fff', stroke: C.accent, sw: 3, a: 'center', ls: 2 }); c.restore(); } }
}
function explainer(ctx, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
  fillAll(ctx, C.bg);
  ctx.save(); for (let i = 0; i < 12; i++) { const r = 40 + (i * 37) % 70, x = (i * 173) % 720 + Math.sin(t * 0.3 + i) * 20, y = ((i * 311) % 1400 - t * (8 + i * 2) + 1400) % 1400 - 60; ctx.fillStyle = rg(ctx, x, y, 0, r, [[0, 'rgba(201,29,44,0.28)'], [1, 'rgba(201,29,44,0)']]); ctx.fillRect(x - r, y - r, 2 * r, 2 * r); } ctx.restore();
  const z = 1.0 + 0.02 * Math.sin(t * 0.25) + (punch(t, [TL.lit, TL.lost, TL.fire], 0.03, 0.4) - 1);
  ctx.save(); cam(ctx, W / 2, 680, z);
  drawHead(ctx, t);
  ['post', 'ant', 'sup'].forEach((k) => drawMuscle(ctx, MUS[k], t, k));
  drawNerve(ctx, t);
  // ghost ancestor ear swivelling toward the sound
  const ga = inn(t, TL.swivel[0] - 0.3, 0.5) * (1 - span(t, TL.lost, TL.lost + 0.8));
  if (ga > 0) drawEar(ctx, t, { ghost: true, alpha: ga, ang: 0.42 * Math.sin(Math.PI * clamp((t - TL.swivel[0]) / 1.2 % 1)) * (t < TL.swivel[1] ? 1 : 0.4) - 0.1 });
  drawEar(ctx, t);
  drawWaves(ctx, t); drawNoise(ctx, t);
  ctx.restore();
  ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, W * 0.55, H * 0.48, 20, H * 0.5, [[0, 'rgba(255,110,80,0.12)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
  vignette(ctx, 0.6, 0.25, 0.75);
  overlay(ctx, t); grain(ctx, t, 0.04);
}

// =================================== SOUND SCORE ===================================
// Playful and curious: light pad and pulse, rubbery "boing" wiggles, plucks for the 1-in-5 icons, chimes as muscles appear,
// a buzzing zap along the nerve, sonar pings for the ancestor's sound, a low thud for "lost", room chatter hiss, a bright zap when it fires.
function boing(k, t, g = 1) { k.voice(t, { type: 'triangle', f: [[0, 220], [0.08, 330], [0.22, 260]], dur: 0.28, gain: 0.06 * g, soft: true }); }
function scoreSound(k) {
  const vo = !!k.vo; k = gainKit(k, 2.0);
  padBed(k, 0, TL.D, { bpm: 96, chords: [['D3', 'A3', 'F4'], ['Bb2', 'F3', 'D4'], ['F3', 'C4', 'A4'], ['C3', 'G3', 'E4']], cut: 1150, gain: 0.8 });
  const beat = 60 / 96; for (let t = 0.05; t < TL.D - 0.3; t += beat) k.voice(t, { f: [[0, 90], [0.06, 50]], dur: 0.14, gain: vo ? 0.12 : 0.3 });
  TL.title.forEach((t) => SND.tick1(k, t, 0, 0.8)); SND.tick1(k, TL.sub, 0, 0.7); SND.tick1(k, TL.ask, 0, 0.7);
  for (let t = TL.tryW[0] + 0.3; t < TL.tryW[1] - 0.4; t += 0.8) boing(k, t, vo ? 0.8 : 1.2);
  [TL.h1, TL.h2, TL.h3, TL.h4, TL.h5, TL.h6].forEach((t) => SND.tick1(k, t, 0, 0.7));
  for (let i = 0; i < 5; i++) SND.tap(k, TL.icons + i * 0.12, -0.5 + i * 0.25, 0.5, 480 + i * 40); SND.pluck(k, TL.lit, 'A5', 0, 1);
  SND.swipe(k, TL.xray, 0, 0.6); SND.chime(k, TL.mSup, 0, 0.6, ['D6', 'A6']); SND.chime(k, TL.mAnt, 0.4, 0.6, ['F6', 'C7']); SND.chime(k, TL.mPost, -0.4, 0.6, ['A5', 'E6']);
  k.voice(TL.nerve, { type: 'sawtooth', f: [[0, 180], [0.8, 520]], dur: 0.9, gain: 0.02, filter: 'lowpass', ff: 1600, soft: true });
  for (let i = 0; i < 5; i++) k.voice(TL.waves + 0.2 + i * 0.9, { f: 'E6', dur: 0.5, gain: 0.04, verb: 0.5, pan: 0.5, soft: true });
  for (let t = TL.swivel[0]; t < TL.swivel[1] - 0.3; t += 1.2) k.play('whoosh', t, { dur: 0.6, gain: 0.18, top: 1400, dir: 1, soft: true });
  SND.thud(k, TL.lost, 0.8); SND.beep(k, TL.years, 440, 0.16, 0.8);
  k.hiss(TL.noise, { color: 'pink', dur: TL.h4Out - TL.noise, filter: 'bandpass', ff: 900, q: 0.7, gain: 0.035, a: 0.6, soft: true });
  k.voice(TL.fire - 0.05, { type: 'square', f: [[0, 300], [0.25, 900]], dur: 0.35, gain: 0.04, filter: 'lowpass', ff: 3200 }); k.play('shimmer', TL.fire, { gain: 0.5 });
  for (let t = TL.twitch[0]; t < TL.twitch[1] - 0.3; t += 0.7) boing(k, t, 0.5);
  SND.swipe(k, TL.yes, -0.3, 1); SND.swipe(k, TL.no, 0.3, 1); k.play('shimmer', TL.no + 0.3, { gain: 0.7 });
}
