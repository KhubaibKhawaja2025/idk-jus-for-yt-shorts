// =====================================================================================================
// STYLE: Bio Glow
// Inside the body: glowing tissue on deep red, travelling tendon signals, labels on leader lines.
// Topic: "Lift your ring finger" (middle finger folded under; extensor tendons from the forearm; index and pinky have extra
// muscles of their own; the ring tendon is tied to its neighbours by juncturae tendinum, so the folded middle finger holds it down).
// =====================================================================================================
const C = { bg: '#3a070b', ink: '#ffffff', accent: '#ff8f7d', skin: '#e8b08a', tendon: '#fff1d6', extra: '#7fd3ff', band: '#ffb45a', lock: '#ff4d5e', ok: '#9ff0c0' };
const HEAD = (px) => `700 ${px}px "Space Grotesk", system-ui, sans-serif`, MONO = (px, w = 500) => `${w} ${px}px "JetBrains Mono", ui-monospace, monospace`;

// ---------- the timeline, set from the narration ----------
// Narration lines start at 0.25, 7.3, 11.43, 15.31, 20.27, 25.74 and 30.66 s.
const TL = {
  D: 35,
  title: [0.25, 0.5, 1.0, 1.25], fold: 1.2, tryRing: [2.6, 6.8], sub: 1.3, ask: 4.9, titleOut: 7.0,
  h1: 7.3, thumb: 7.45, index: 7.9, pinky: 8.4, stuck: 9.6, h1Out: 11.1,
  h2: 11.43, xray: 11.5, pull: 12.3, forearm: 13.4, h2Out: 15.0,
  h3: 15.31, extraI: 15.6, extraP: 16.5, none: 18.1, h3Out: 19.95,
  h4: 20.27, tied: 20.5, bands: 22.75, h4Out: 25.45,
  h5: 25.74, midPull: 26.0, held: 27.9, tryAgain: [28.0, 30.3], h5Out: 30.4,
  h6: 30.66, yes: 31.9, no: 32.4,
};
// finger geometry (back of a right hand, palm down, fingers up; thumb on the left)
const F = {
  thumb: { x: 262, y: 765, len: 165, w: 62, ang: -0.72 },
  index: { x: 282, y: 612, len: 205, w: 58, ang: -0.06 },
  middle: { x: 352, y: 598, len: 225, w: 60, ang: 0 },
  ring: { x: 422, y: 608, len: 210, w: 58, ang: 0.05 },
  pinky: { x: 488, y: 640, len: 160, w: 52, ang: 0.14 },
};
const WRIST = [385, 830];
const cyc = (t, t0, t1, per = 1.4) => (t < t0 || t > t1 ? 0 : Math.max(0, Math.sin(Math.PI * ((t - t0) / per % 1))) * Math.min(1, (t1 - t) * 3));
// how far each finger lifts (0..1). The ring finger only ever strains a little.
const strain = (t) => Math.max(cyc(t, TL.tryRing[0], TL.tryRing[1], 1.3), cyc(t, TL.stuck - 0.1, TL.h1Out, 1.2), cyc(t, TL.tryAgain[0], TL.tryAgain[1], 1.1), cyc(t, TL.h6 + 0.2, TL.D, 1.3));
function lift(name, t) {
  if (name === 'ring') return 0.12 * strain(t);
  if (name === 'middle') return 0;
  const t0 = name === 'thumb' ? TL.thumb : name === 'index' ? TL.index : TL.pinky;
  return cyc(t, t0, TL.h1Out - 0.1, 1.5);
}
const xr = (t) => ez.inout3(span(t, TL.xray, TL.xray + 0.8)); // x-ray: skin fades, tendons show
function tip(f, extra = 0) { return [f.x + Math.sin(f.ang) * (f.len + extra), f.y - Math.cos(f.ang) * (f.len + extra)]; }

function drawFinger(c, name, t, a) {
  const f = F[name], L = lift(name, t), x = xr(t), ring = name === 'ring', st = ring ? strain(t) : 0;
  c.save(); c.translate(f.x, f.y); c.rotate(f.ang);
  const dy = -L * 34, sc = 1 + L * 0.07, shake = ring ? Math.sin(t * 60) * 2.2 * st : 0;
  // shadow on the table, left behind when the finger lifts
  c.fillStyle = `rgba(10,0,2,${0.35 + 0.25 * L})`; c.filter = `blur(${6 + 10 * L}px)`; rr(c, -f.w / 2 + 6, -f.len + 10, f.w, f.len, f.w / 2); c.fill(); c.filter = 'none';
  c.translate(shake, dy); c.scale(sc, sc);
  const rim = L > 0.3 ? C.extra : ring && st > 0.05 ? C.lock : C.accent;
  c.globalAlpha = a * lerp(1, 0.45, x);
  c.fillStyle = lg(c, -f.w / 2, 0, f.w / 2, 0, [[0, '#c98a66'], [0.45, '#f2c29e'], [1, '#c98a66']]);
  c.shadowColor = rim; c.shadowBlur = 10 + 26 * Math.max(L, st * 0.8);
  rr(c, -f.w / 2, -f.len, f.w, f.len + 20, f.w / 2); c.fill(); c.shadowBlur = 0;
  c.strokeStyle = rim; c.lineWidth = 3; c.stroke();
  // knuckle creases + nail
  c.strokeStyle = 'rgba(120,60,40,0.5)'; c.lineWidth = 3; [0.38, 0.68].forEach((u) => { c.beginPath(); c.moveTo(-f.w * 0.28, -f.len * u); c.quadraticCurveTo(0, -f.len * u - 6, f.w * 0.28, -f.len * u); c.stroke(); });
  c.fillStyle = 'rgba(255,225,210,0.85)'; rr(c, -f.w * 0.3, -f.len + 8, f.w * 0.6, f.len * 0.17, 10); c.fill();
  c.restore();
}
function drawFolded(c, t, a) {
  // the middle finger, curled under the palm: only a short bent stub shows
  const f = F.middle, x = xr(t); c.save(); c.translate(f.x, f.y); c.globalAlpha = a * lerp(1, 0.5, x);
  c.fillStyle = lg(c, -f.w / 2, 0, f.w / 2, 0, [[0, '#a86a50'], [0.5, '#d9a27e'], [1, '#a86a50']]); c.strokeStyle = C.accent; c.lineWidth = 3;
  rr(c, -f.w / 2, -46, f.w, 66, 26); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(90,40,30,0.6)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-f.w * 0.3, -28); c.quadraticCurveTo(0, -38, f.w * 0.3, -28); c.stroke();
  c.restore();
}
function drawHand(c, t) {
  const x = xr(t);
  // forearm
  c.save(); c.fillStyle = lg(c, 250, 0, 520, 0, [[0, '#b77a5a'], [0.5, '#e8b08a'], [1, '#b77a5a']]); c.globalAlpha = lerp(1, 0.35, x);
  c.beginPath(); c.moveTo(290, 800); c.lineTo(250, 1060); c.lineTo(530, 1060); c.lineTo(485, 800); c.closePath(); c.fill(); c.restore();
  // palm (back of the hand)
  c.save(); c.globalAlpha = lerp(1, 0.45, x); c.fillStyle = rg(c, 385, 690, 20, 200, [[0, '#f2c29e'], [1, '#c98a66']]); c.shadowColor = 'rgba(0,0,0,0.4)'; c.shadowBlur = 30;
  c.beginPath(); c.moveTo(250, 610); c.bezierCurveTo(300, 580, 470, 580, 520, 625); c.bezierCurveTo(540, 700, 510, 790, 485, 830); c.lineTo(290, 830); c.bezierCurveTo(250, 780, 235, 700, 250, 610); c.closePath(); c.fill(); c.shadowBlur = 0;
  c.strokeStyle = 'rgba(255,143,125,0.6)'; c.lineWidth = 3; c.stroke(); c.restore();
  ['thumb', 'index', 'ring', 'pinky'].forEach((n) => drawFinger(c, n, t, 1));
  drawFolded(c, t, 1);
}
// tendon path from the wrist up the back of the hand to a fingertip region
function tendonPts(name, t) { const f = F[name], L = lift(name, t), dy = -L * 34; const [tx, ty] = tip(f, -50); const base = name === 'index' ? [355, 840] : name === 'pinky' ? [418, 840] : [WRIST[0] + (name === 'ring' ? 14 : name === 'middle' ? -4 : -22), 845];
  if (name === 'middle') return [base, [f.x, f.y + 40], [f.x, f.y - 20]];
  return [base, [lerp(base[0], f.x, 0.6), lerp(base[1], f.y, 0.6)], [f.x, f.y], [tx, ty + dy]]; }
function stroke(c, P, col, w, a, blur = 12) { if (a <= 0.01) return; c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.shadowColor = col; c.shadowBlur = blur; c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.restore(); }
function along(P, s) { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const d = L[L.length - 1] * clamp(s); let i = 1; while (i < L.length - 1 && L[i] < d) i++; const u = (d - L[i - 1]) / (L[i] - L[i - 1] || 1); return [lerp(P[i - 1][0], P[i][0], u), lerp(P[i - 1][1], P[i][1], u)]; }
function drawTendons(c, t) {
  const x = xr(t), base = 0.12 + 0.88 * x;
  // forearm muscle (shared extensor) + the two extra muscles
  const m = inn(t, TL.forearm - 0.3, 0.6) * x;
  c.save(); c.globalAlpha = 0.25 + 0.75 * m; c.fillStyle = rg(c, 385, 960, 10, 110, [[0, '#ff9a8a'], [1, '#a8323e']]); c.shadowColor = C.accent; c.shadowBlur = 30 * m; c.beginPath(); c.ellipse(388, 965, 62, 105, 0, 0, TAU); c.fill(); c.restore();
  const eI = inn(t, TL.extraI, 0.5) * (1 - 0.6 * span(t, TL.h4, TL.h4 + 0.5)), eP = inn(t, TL.extraP, 0.5) * (1 - 0.6 * span(t, TL.h4, TL.h4 + 0.5));
  [[300, 985, eI, 'index'], [478, 985, eP, 'pinky']].forEach(([mx, my, e, n]) => { if (e <= 0) return; c.save(); c.globalAlpha = e; c.fillStyle = rg(c, mx, my, 5, 50, [[0, '#d4f1ff'], [1, '#2f7fae']]); c.shadowColor = C.extra; c.shadowBlur = 30; c.beginPath(); c.ellipse(mx, my, 26, 62, n === 'index' ? 0.25 : -0.25, 0, TAU); c.fill(); c.restore();
    const P = tendonPts(n, t), f = F[n]; stroke(c, [[mx, my - 50], [lerp(mx, f.x, 0.5) + (n === 'index' ? -14 : 14), 760], [f.x + (n === 'index' ? -12 : 10), f.y], P[3]], C.extra, 5, e * 0.95, 16); });
  // the shared tendons
  ['index', 'middle', 'ring', 'pinky'].forEach((n) => { const P = tendonPts(n, t), hot = n === 'ring' ? Math.max(strain(t), span(t, TL.held - 0.4, TL.held) * (1 - span(t, TL.h5Out, TL.h5Out + 0.3))) : 0;
    stroke(c, [[388, 900], ...P], hot > 0.1 ? C.lock : C.tendon, 6, base * (0.75 + 0.25 * hot), 10 + 14 * hot); });
  // pulses travelling up from the forearm
  const pa = inn(t, TL.pull, 0.5) * x * (1 - span(t, TL.h3, TL.h3 + 0.4)) + 0.6 * x * span(t, TL.h5, TL.h5 + 0.5);
  if (pa > 0.02) ['index', 'ring', 'pinky'].forEach((n, k) => { const P = [[388, 900], ...tendonPts(n, t)]; for (let i = 0; i < 3; i++) { const s = (t * 0.7 + i / 3 + k * 0.17) % 1, [px, py] = along(P, s); c.save(); c.globalAlpha = pa * (1 - span(s, 0.8, 1)); c.fillStyle = '#fff'; c.shadowColor = C.accent; c.shadowBlur = 16; c.beginPath(); c.arc(px, py, 6, 0, TAU); c.fill(); c.restore(); } });
  // middle tendon pulled down when folded (line 5)
  const mp = span(t, TL.midPull, TL.midPull + 0.6) * (1 - span(t, TL.h5Out, TL.h5Out + 0.3));
  if (mp > 0) { const yy = 700 + 60 * ((t * 0.8) % 1); c.save(); c.globalAlpha = mp; c.strokeStyle = C.band; c.fillStyle = C.band; c.lineWidth = 5; c.shadowColor = C.band; c.shadowBlur = 16; c.beginPath(); c.moveTo(352, yy - 50); c.lineTo(352, yy); c.stroke(); c.beginPath(); c.moveTo(340, yy - 6); c.lineTo(352, yy + 12); c.lineTo(364, yy - 6); c.fill(); c.restore(); }
  // juncturae tendinum: bands between middle-ring and ring-pinky tendons
  const b = inn(t, TL.bands - 0.1, 0.5), bh = Math.max(pulse(t, TL.bands, 1.0), span(t, TL.midPull, TL.midPull + 0.6) * (1 - span(t, TL.h5Out, TL.h5Out + 0.3)));
  const bandA = Math.max(b, 0.35 * inn(t, TL.tied, 0.6)) * x;
  if (bandA > 0) { c.save(); c.globalAlpha = bandA; c.strokeStyle = C.band; c.shadowColor = C.band; c.shadowBlur = 14 + 26 * bh; c.lineWidth = 9 + 4 * bh; c.lineCap = 'round';
    [[[362, 690], [410, 668]], [[364, 720], [412, 700]], [[432, 676], [474, 700]], [[430, 708], [470, 728]]].forEach(([p, q]) => { c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); }); c.restore(); }
}

function overlay(c, t) {
  c.fillStyle = lg(c, 0, 0, 0, 340, [[0, 'rgba(30,2,5,0.9)'], [1, 'rgba(30,2,5,0)']]); c.fillRect(0, 0, W, 340);
  c.fillStyle = lg(c, 0, 1010, 0, H, [[0, 'rgba(30,2,5,0)'], [0.35, 'rgba(30,2,5,0.85)'], [1, 'rgba(30,2,5,0.95)']]); c.fillRect(0, 1010, W, H - 1010);
  // title
  { const o = 1 - span(t, TL.titleOut - 0.3, TL.titleOut); if (o > 0) { c.save(); c.globalAlpha = o; wordLine(c, [['LIFT', TL.title[0]], ['YOUR', TL.title[1]]], 50, 140, HEAD(80), C.ink, t); wordLine(c, [['RING', TL.title[2]], ['FINGER.', TL.title[3]]], 50, 228, HEAD(80), C.accent, t);
    const p = inn(t, TL.sub, 0.4) * (1 - span(t, TL.ask - 0.2, TL.ask)); if (p > 0) chip(c, 'MIDDLE FINGER FOLDED UNDER', 50, 266, { f: MONO(26, 700), bg: 'rgba(120,20,16,0.8)', fg: '#fff', stroke: C.accent, sw: 2, alpha: p, ls: 1 });
    const q = inn(t, TL.ask, 0.4); if (q > 0) chip(c, 'CAN YOU? COMMENT YES OR NO', 50, 266, { f: MONO(26, 700), bg: 'rgba(120,20,16,0.88)', fg: '#fff', stroke: '#fff', sw: 2, alpha: q, ls: 1 }); c.restore(); } }
  const head = (a, b, t0, tOut) => { const o = 1 - span(t, tOut, tOut + 0.35); if (t < t0 || o <= 0) return; c.save(); c.globalAlpha = o; wordLine(c, a.split(' ').map((w, i) => [w, t0 + i * 0.12]), 50, 132, HEAD(58), C.ink, t); wordLine(c, b.split(' ').map((w, i) => [w, t0 + 0.26 + i * 0.12]), 50, 212, HEAD(72), C.accent, t); c.restore(); };
  head('THE OTHERS LIFT.', 'RING IS STUCK', TL.h1, TL.h1Out); head('FINGERS ARE PULLED', 'BY TENDONS', TL.h2, TL.h2Out); head('INDEX + PINKY:', 'EXTRA MUSCLES', TL.h3, TL.h3Out);
  head('AND THE RING', 'TENDON IS TIED', TL.h4, TL.h4Out); head('MIDDLE FOLDED =', 'RING HELD DOWN', TL.h5, TL.h5Out); head('BE HONEST:', 'DID IT LIFT?', TL.h6, TL.D + 1);
  const lab = (text, sub, x, y, ax, ay, t0, tOut, side = 1, o2 = {}) => { const p = inn(t, t0, 0.55), o = tOut ? 1 - span(t, tOut, tOut + 0.3) : 1; if (p <= 0 || o <= 0) return; c.save(); c.globalAlpha = o;
    if (ax != null) leader(c, ax, ay, side > 0 ? x + 14 : x - 14, y + 24, 'rgba(255,220,212,0.9)', 2.5, p);
    chip(c, text, x, y, { f: MONO(o2.fs || 24, 700), bg: o2.bg || 'rgba(58,7,11,0.85)', fg: '#fff', stroke: o2.stroke || 'rgba(255,255,255,0.7)', sw: 1.5, a: side > 0 ? 'left' : 'right', alpha: p, ls: 1 });
    if (sub) txt(c, sub, side > 0 ? x + 4 : x - 4, y + 76, { f: MONO(22), c: '#ffd9d0', a: side > 0 ? 'left' : 'right', alpha: p, st: 'rgba(40,4,8,0.8)', sw: 6 }); c.restore(); };
  // intro + line 1 labels
  lab('FOLDED UNDER', null, 700, 520, 360, 565, TL.fold, TL.h2, -1, { stroke: C.accent });
  { const p = inn(t, TL.thumb, 0.3) * (1 - span(t, TL.h1Out, TL.h1Out + 0.3)); if (p > 0) { [['thumb', TL.thumb], ['index', TL.index], ['pinky', TL.pinky]].forEach(([n, t0]) => { const q = inn(t, t0, 0.3) * (1 - span(t, TL.h1Out, TL.h1Out + 0.3)); if (q <= 0) return; const f = F[n], [tx, ty] = tip(f, 50);
    chip(c, '✓', tx, ty - 34 - lift(n, t) * 34, { f: HEAD(34), bg: 'rgba(20,70,50,0.9)', fg: C.ok, stroke: C.ok, sw: 2, a: 'center', alpha: q }); }); } }
  { const q = inn(t, TL.stuck, 0.35) * (1 - span(t, TL.h1Out, TL.h1Out + 0.3)); if (q > 0) { const [tx, ty] = tip(F.ring, 50); chip(c, '✗', tx, ty - 34, { f: HEAD(34), bg: 'rgba(110,10,20,0.92)', fg: '#fff', stroke: C.lock, sw: 2, a: 'center', alpha: q }); } }
  // line 2
  lab('TENDONS', 'up the back of the hand', 20, 640, 282, 700, TL.pull, TL.h2Out, 1, { stroke: C.tendon });
  lab('FOREARM MUSCLE', 'does the pulling', 700, 880, 440, 960, TL.forearm, TL.h2Out, -1, { stroke: C.accent });
  // line 3
  lab('OWN EXTRA MUSCLE', null, 20, 880, 290, 960, TL.extraI, TL.h3Out, 1, { stroke: C.extra, fs: 22 });
  lab('OWN EXTRA MUSCLE', null, 700, 880, 492, 960, TL.extraP, TL.h3Out, -1, { stroke: C.extra, fs: 22 });
  lab('RING: NONE', null, 700, 360, 440, 430, TL.none, TL.h3Out, -1, { stroke: C.lock, bg: 'rgba(110,10,20,0.9)' });
  // line 4
  lab('JUNCTURAE TENDINUM', 'bands between tendons', 700, 820, 452, 705, TL.bands, TL.h4Out, -1, { stroke: C.band, fs: 23 });
  // line 5
  lab('MIDDLE: PULLED DOWN', null, 20, 400, 345, 700, TL.midPull + 0.2, TL.h5Out, 1, { stroke: C.band, fs: 22 });
  lab('RING: HELD DOWN', null, 700, 860, 425, 740, TL.held, TL.h5Out, -1, { stroke: C.lock, bg: 'rgba(110,10,20,0.9)' });
  // HUD: ring finger lift meter; swaps for YES / NO at the end
  { const p = inn(t, 0.3, 0.4) * (1 - span(t, TL.h6, TL.h6 + 0.4)); if (p > 0) { c.save(); c.globalAlpha = p; const v = Math.round(lift('ring', t) * 100 + 0.4 * Math.sin(t * 7));
    txt(c, 'RING FINGER LIFT', 54, 1080, { f: MONO(24, 700), c: '#ffc2b8', ls: 3 }); txt(c, `${Math.max(0, v)}%`, 50, 1196, { f: HEAD(118), c: '#fff', glow: 'rgba(255,77,94,0.7)', gb: 30 });
    const others = Math.max(lift('index', t), lift('pinky', t), lift('thumb', t));
    txt(c, 'OTHERS', 400, 1080, { f: MONO(22, 700), c: '#ffd9c0', ls: 2 }); c.fillStyle = 'rgba(255,255,255,0.15)'; rr(c, 400, 1100, 270, 24, 12); c.fill(); c.fillStyle = C.extra; rr(c, 400, 1100, Math.max(24, 270 * others), 24, 12); c.fill();
    txt(c, 'RING', 400, 1158, { f: MONO(22, 700), c: '#ffd9c0', ls: 2 }); c.fillStyle = 'rgba(255,255,255,0.15)'; rr(c, 400, 1170, 270, 24, 12); c.fill(); c.fillStyle = C.lock; rr(c, 400, 1170, Math.max(24, 270 * lift('ring', t)), 24, 12); c.fill(); c.restore(); } }
  { const p0 = inn(t, TL.yes, 0.4), p1 = inn(t, TL.no, 0.4); if (p0 > 0) { c.save(); c.globalAlpha = p0; c.translate(0, (1 - p0) * 30); chip(c, 'YES', 200, 1060, { f: HEAD(80), bg: 'rgba(20,90,60,0.9)', fg: '#fff', stroke: C.ok, sw: 3, a: 'center', ls: 2 }); c.restore();
    c.save(); c.globalAlpha = p1; c.translate(0, (1 - p1) * 30); chip(c, 'NO', 520, 1060, { f: HEAD(80), bg: 'rgba(120,20,16,0.9)', fg: '#fff', stroke: C.accent, sw: 3, a: 'center', ls: 2 }); c.restore(); } }
}
function explainer(ctx, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
  fillAll(ctx, C.bg);
  ctx.save(); for (let i = 0; i < 12; i++) { const r = 40 + (i * 37) % 70, x = (i * 173) % 720 + Math.sin(t * 0.3 + i) * 20, y = ((i * 311) % 1400 - t * (8 + i * 2) + 1400) % 1400 - 60; ctx.fillStyle = rg(ctx, x, y, 0, r, [[0, 'rgba(201,29,44,0.28)'], [1, 'rgba(201,29,44,0)']]); ctx.fillRect(x - r, y - r, 2 * r, 2 * r); } ctx.restore();
  // table surface
  ctx.fillStyle = lg(ctx, 0, 330, 0, 1100, [[0, 'rgba(90,20,26,0)'], [0.3, 'rgba(90,20,26,0.35)'], [1, 'rgba(60,10,16,0.5)']]); ctx.fillRect(0, 330, W, 770);
  const z = 1.1 + 0.02 * Math.sin(t * 0.25) + (punch(t, [TL.stuck, TL.bands, TL.held], 0.03, 0.4) - 1);
  ctx.save(); cam(ctx, W / 2, 680, z);
  drawHand(ctx, t); drawTendons(ctx, t);
  ctx.restore();
  ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, W * 0.55, H * 0.48, 20, H * 0.5, [[0, 'rgba(255,110,80,0.12)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
  vignette(ctx, 0.6, 0.25, 0.75);
  overlay(ctx, t); grain(ctx, t, 0.04);
}

// =================================== SOUND SCORE ===================================
// Playful and tense: a light pad and pulse, rising "lift" plucks for the fingers that work, a strained creak for the ring finger,
// soft taps as tendons light up, a warm chord for the bands, a thud as the ring is held down, two stingers for YES / NO.
function creak(k, t0, d, g) { k.voice(t0, { type: 'sawtooth', f: [[0, 150], [d * 0.5, 175], [d, 140]], dur: d, gain: 0.02 * g, filter: 'lowpass', ff: 700, soft: true }); }
function scoreSound(k) {
  const vo = !!k.vo; k = gainKit(k, 2.0);
  padBed(k, 0, TL.D, { bpm: 92, chords: [['E3', 'B3', 'G4'], ['C3', 'G3', 'E4'], ['A2', 'E3', 'C4'], ['B2', 'F#3', 'D4']], cut: 1100, gain: 0.8 });
  const beat = 60 / 92; for (let t = 0.05; t < TL.D - 0.3; t += beat) k.voice(t, { f: [[0, 90], [0.06, 50]], dur: 0.14, gain: vo ? 0.12 : 0.3 });
  TL.title.forEach((t) => SND.tick1(k, t, 0, 0.8)); SND.tap(k, TL.fold, 0, 0.8); SND.tick1(k, TL.ask, 0, 0.7);
  for (let t = TL.tryRing[0]; t < TL.tryRing[1] - 0.5; t += 1.3) creak(k, t, 0.6, vo ? 0.8 : 1.2);
  [TL.h1, TL.h2, TL.h3, TL.h4, TL.h5, TL.h6].forEach((t) => SND.tick1(k, t, 0, 0.7));
  SND.pluck(k, TL.thumb, 'E5', -0.3); SND.pluck(k, TL.index, 'G5', -0.1); SND.pluck(k, TL.pinky, 'B5', 0.3); SND.thud(k, TL.stuck, 0.6);
  SND.swipe(k, TL.xray, 0, 0.7); for (let i = 0; i < 4; i++) SND.tap(k, TL.pull + i * 0.18, -0.3 + i * 0.2, 0.5, 500 + i * 80); SND.bloop(k, TL.forearm, 0, 0.8);
  SND.chime(k, TL.extraI, -0.4, 0.7, ['B5', 'E6']); SND.chime(k, TL.extraP, 0.4, 0.7, ['D6', 'A6']); SND.beep(k, TL.none, 330, 0.18, 0.8);
  SND.tick1(k, TL.tied, 0.2); SND.chord(k, TL.bands, ['E5', 'G5', 'B5'], 0.8, 1.4);
  k.play('whoosh', TL.midPull, { dur: 0.8, gain: 0.25, top: 1200, dir: -1, soft: true }); SND.thud(k, TL.held, 0.8);
  for (let t = TL.tryAgain[0]; t < TL.tryAgain[1] - 0.4; t += 1.1) creak(k, t, 0.5, vo ? 0.7 : 1);
  SND.swipe(k, TL.yes, -0.3, 1); SND.swipe(k, TL.no, 0.3, 1); k.play('shimmer', TL.no + 0.3, { gain: 0.7 });
}
