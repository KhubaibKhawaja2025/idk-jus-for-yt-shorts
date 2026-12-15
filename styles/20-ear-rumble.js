// =====================================================================================================
// STYLE: Bio Glow
// Inside the body: glowing tissue on deep red, flowing particles, labels on leader lines.
// Topic: "Squeeze your eyes shut: hear a rumble?" (tensor tympani: tiny middle-ear muscle on the hammer bone; tightening pulls
// the eardrum inward; working muscles vibrate ~25 times a second = distant-thunder rumble; it muffles loud sounds like chewing;
// a big yawn sets it off; a few people can do it on command).
// =====================================================================================================
const C = { bg: '#3a070b', ink: '#ffffff', accent: '#ff8f7d', snd: '#bfe8ff', bone: '#f3e2cf', mus: '#ff5a5f', skin: '#e8b08a' };
const HEAD = (px) => `700 ${px}px "Space Grotesk", system-ui, sans-serif`, MONO = (px, w = 500) => `${w} ${px}px "JetBrains Mono", ui-monospace, monospace`;

// ---------- the timeline, set from the narration ----------
// Narration lines start at 0.25, 6.4, 11.42, 16.44, 21.98, 26.44 and 31.68 s.
const TL = {
  D: 36.8,
  title: [0.25, 0.45, 0.65, 0.95], squeeze: 0.4, sub: 3.0, ask: 4.1, titleOut: 6.1,
  h1: 6.4, muscle: 7.3, tensor: 9.5, h1Out: 11.1,
  h2: 11.42, hammer: 12.0, drum: 13.5, pull: [13.6, 15.8], h2Out: 16.1,
  h3: 16.44, hz: 17.4, thunder: 20.3, h3Out: 21.7,
  h4: 21.98, loud: 23.6, chew: [24.5, 26.0], h4Out: 26.2,
  h5: 26.44, yawn: [26.6, 28.3], command: 28.8, h5Out: 31.4,
  h6: 31.68, yes: 32.7, no: 33.05,
};
// how hard the muscle is pulling (0..1)
const ON = [[2.3, 5.9], [7.3, 8.9], [13.6, 15.8], [16.6, 21.5], [28.8, 31.0], [32.0, 35.6]];
const musAt = (t) => {
  let m = 0; ON.forEach(([a, b]) => { m = Math.max(m, ez.out3(span(t, a, a + 0.3)) * (1 - ez.inout3(span(t, b - 0.3, b)))); });
  if (t > TL.chew[0] && t < TL.chew[1]) m = Math.max(m, 0.8 * Math.max(0, Math.sin((t - TL.chew[0]) * Math.PI * 2.4)));
  if (t > TL.yawn[0] && t < TL.yawn[1]) m = Math.max(m, Math.sin(Math.PI * span(t, TL.yawn[0], TL.yawn[1])));
  return m;
};
const BLOBS = (() => { const r = rng('blobs'); return Array.from({ length: 14 }, () => ({ x: r() * 720, y: r() * 1280, r: 30 + r() * 70, sp: 0.1 + r() * 0.25, ph: r() * TAU })); })();

// ear geometry (cross-section, outside world on the left, inner ear on the right)
const DRUM = { x: 250, y: 700 }, HAM_TOP = [292, 585], HAM_TIP = [262, 705];
function drawEar(c, t) {
  const m = musAt(t), buzz = m * Math.sin(t * 2 * Math.PI * 9) * 2.2; // shown slower than 25 Hz so it reads on screen
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  // skull tissue block
  c.fillStyle = lg(c, 0, 470, 720, 960, [[0, '#7a1c26'], [0.5, '#5e121b'], [1, '#3e0a10']]); c.shadowColor = 'rgba(255,120,100,0.5)'; c.shadowBlur = 40;
  rr(c, 30, 470, 660, 480, 60); c.fill(); c.shadowBlur = 0; c.strokeStyle = 'rgba(255,160,140,0.45)'; c.lineWidth = 3; c.stroke();
  // ear canal
  c.fillStyle = '#250407'; c.beginPath(); c.moveTo(30, 640); c.bezierCurveTo(120, 650, 200, 655, 246, 630); c.lineTo(246, 770); c.bezierCurveTo(200, 745, 120, 750, 30, 760); c.closePath(); c.fill();
  // middle ear cavity
  c.fillStyle = '#300509'; c.beginPath(); c.ellipse(350, 690, 100, 130, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,150,130,0.35)'; c.lineWidth = 2; c.stroke();
  // eardrum: bows inward when the muscle pulls
  const bow = 6 + 20 * m;
  c.strokeStyle = '#ffd2c4'; c.lineWidth = 6; c.shadowColor = 'rgba(255,200,180,0.9)'; c.shadowBlur = 12 + 14 * m; c.beginPath(); c.moveTo(DRUM.x - 4, 625); c.quadraticCurveTo(DRUM.x + bow + buzz, 700, DRUM.x - 4, 775); c.stroke(); c.shadowBlur = 0;
  // cochlea spiral
  c.save(); c.translate(545, 705); c.strokeStyle = 'rgba(255,220,200,0.85)'; c.lineWidth = 10; c.shadowColor = 'rgba(255,170,150,0.7)'; c.shadowBlur = 16; c.beginPath();
  for (let i = 0; i <= 120; i++) { const a = i / 120 * TAU * 2.3, r = 78 - i * 0.55; const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.restore();
  // ossicles: hammer, anvil, stirrup
  const tipX = HAM_TIP[0] + bow * 0.55 + buzz * 0.5;
  c.fillStyle = C.bone; c.strokeStyle = C.bone; c.shadowColor = 'rgba(255,240,220,0.6)'; c.shadowBlur = 10;
  c.lineWidth = 12; c.beginPath(); c.moveTo(HAM_TOP[0], HAM_TOP[1] + 20); c.lineTo(tipX, HAM_TIP[1]); c.stroke();
  c.beginPath(); c.ellipse(HAM_TOP[0], HAM_TOP[1], 24, 30, -0.3, 0, TAU); c.fill();
  c.beginPath(); c.ellipse(340, 600, 26, 20, 0.2, 0, TAU); c.fill(); c.lineWidth = 11; c.beginPath(); c.moveTo(350, 612); c.lineTo(372, 690); c.stroke();
  c.lineWidth = 7; c.beginPath(); c.moveTo(372, 690); c.lineTo(440, 690); c.moveTo(372, 690); c.lineTo(392, 712); c.lineTo(440, 712); c.stroke(); c.lineWidth = 6; c.beginPath(); c.moveTo(440, 684); c.lineTo(440, 718); c.stroke();
  c.shadowBlur = 0;
  // tensor tympani: muscle belly on the right, tendon hooks to the hammer handle
  const mx0 = 300 + bow * 0.3, my0 = 650, mx1 = 470, my1 = 560, sq = 1 - 0.18 * m;
  c.strokeStyle = 'rgba(255,230,220,0.9)'; c.lineWidth = 4; c.beginPath(); c.moveTo(tipX + 18, my0); c.lineTo(mx0 + 40, my0 - 10); c.stroke();
  c.save(); c.translate((mx0 + 40 + mx1) / 2 + buzz, (my0 - 10 + my1) / 2); c.rotate(Math.atan2(my1 - my0 + 10, mx1 - mx0 - 40));
  const len = Math.hypot(mx1 - mx0 - 40, my1 - my0 + 10) * sq, th = 22 + 10 * m;
  c.fillStyle = lg(c, 0, -th, 0, th, [[0, '#ff8a8a'], [0.5, m > 0.1 ? '#ff4d57' : '#d0404c'], [1, '#8a1a24']]); c.shadowColor = `rgba(255,80,90,${0.4 + 0.6 * m})`; c.shadowBlur = 10 + 30 * m;
  c.beginPath(); c.ellipse(0, 0, len / 2, th, 0, 0, TAU); c.fill(); c.shadowBlur = 0;
  c.strokeStyle = 'rgba(255,220,215,0.45)'; c.lineWidth = 2; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(-len / 2 + 14, k * th * 0.32); c.quadraticCurveTo(0, k * th * 0.42, len / 2 - 14, k * th * 0.32); c.stroke(); }
  c.restore();
  c.restore();
}
// low rumble rings spreading from the muscle
function drawRumble(c, t) {
  const m = musAt(t); if (m < 0.05) return; c.save();
  for (let i = 0; i < 4; i++) { const u = ((t * 0.9 + i / 4) % 1), r = 40 + u * 260, a = (1 - u) * 0.5 * m; c.strokeStyle = `rgba(255,170,150,${a})`; c.lineWidth = 5 * (1 - u) + 1; c.beginPath(); c.arc(400, 620, r, 0, TAU); c.stroke(); }
  c.restore();
}
// outside sound arriving down the canal (loud waves get muffled when the muscle pulls)
function drawIncoming(c, t) {
  const p = span(t, TL.loud - 0.4, TL.loud) * (1 - span(t, TL.h4Out, TL.h4Out + 0.3)); if (p <= 0) return; const m = musAt(t);
  c.save(); c.strokeStyle = C.snd; c.lineWidth = 4; c.shadowColor = C.snd; c.shadowBlur = 10; c.globalAlpha = p;
  for (let i = 0; i < 4; i++) { const u = (t * 0.8 + i / 4) % 1, x = 40 + u * 200, amp = 46 * (1 - 0.75 * m * span(u, 0.5, 1)); c.globalAlpha = p * (1 - u * 0.5); c.beginPath(); c.arc(x - 30, 700, amp, -0.9, 0.9); c.stroke(); }
  c.restore();
}
// trigger insets: squeezed eyes, chewing jaw, big yawn
function drawInset(c, t) {
  const x = 560, y = 900, r = 82;
  const inEye = inn(t, TL.squeeze, 0.5) * (1 - span(t, TL.titleOut - 0.3, TL.titleOut));
  const inChew = inn(t, TL.chew[0] - 0.4, 0.4) * (1 - span(t, TL.h4Out - 0.2, TL.h4Out + 0.1));
  const inYawn = inn(t, TL.yawn[0] - 0.2, 0.4) * (1 - span(t, TL.command - 0.3, TL.command));
  const p = Math.max(inEye, inChew, inYawn); if (p <= 0) return;
  c.save(); c.globalAlpha = p; c.fillStyle = '#250407'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,200,190,0.8)'; c.lineWidth = 3; c.stroke();
  c.save(); c.beginPath(); c.arc(x, y, r - 3, 0, TAU); c.clip(); c.fillStyle = '#b8705c'; c.fillRect(x - r, y - r, 2 * r, 2 * r);
  c.strokeStyle = '#3a0a0c'; c.lineCap = 'round';
  if (inEye >= inChew && inEye >= inYawn) {
    const s = 0.5 + 0.5 * Math.sin(t * 9); // squeezed eyes with crease lines
    [-36, 36].forEach((dx) => { c.lineWidth = 6; c.beginPath(); c.moveTo(x + dx - 24, y + 2); c.quadraticCurveTo(x + dx, y + 12 + s * 2, x + dx + 24, y + 2); c.stroke();
      c.lineWidth = 3; for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(x + dx + (dx > 0 ? 28 : -28), y - 4 + k * 10); c.lineTo(x + dx + (dx > 0 ? 40 : -40), y - 8 + k * 14); c.stroke(); }
      c.lineWidth = 5; c.beginPath(); c.moveTo(x + dx - 22, y - 22 + s * 3); c.quadraticCurveTo(x + dx, y - 16 + s * 3, x + dx + 22, y - 20 + s * 3); c.stroke(); });
  } else if (inChew >= inYawn) {
    const o = 8 + 10 * Math.max(0, Math.sin((t - TL.chew[0]) * Math.PI * 2.4));
    c.fillStyle = '#5a0f16'; rr(c, x - 40, y - o / 2, 80, o, o / 2); c.fill(); c.fillStyle = '#fff4ea'; for (let k = 0; k < 5; k++) { rr(c, x - 34 + k * 14, y - o / 2 - 6, 11, 9, 3); c.fill(); rr(c, x - 34 + k * 14, y + o / 2 - 3, 11, 9, 3); c.fill(); }
  } else {
    const o = 10 + 46 * Math.sin(Math.PI * span(t, TL.yawn[0], TL.yawn[1]));
    c.fillStyle = '#3a070b'; c.beginPath(); c.ellipse(x, y + 10, 30, o / 2, 0, 0, TAU); c.fill(); c.fillStyle = '#e0707c'; c.beginPath(); c.ellipse(x, y + 10 + o * 0.28, 18, o * 0.14, 0, 0, TAU); c.fill();
    c.lineWidth = 5; [-36, 36].forEach((dx) => { c.beginPath(); c.moveTo(x + dx - 18, y - 36); c.quadraticCurveTo(x + dx, y - 28, x + dx + 18, y - 36); c.stroke(); });
  }
  c.restore();
  const lbl = inEye >= inChew && inEye >= inYawn ? 'SQUEEZE TIGHT' : inChew >= inYawn ? 'CHEWING' : 'BIG YAWN';
  txt(c, lbl, x, y + r + 32, { f: MONO(22, 700), c: '#fff', a: 'center', ls: 2, st: 'rgba(40,4,8,0.8)', sw: 6 }); c.restore();
}
function overlay(c, t) {
  c.fillStyle = lg(c, 0, 0, 0, 330, [[0, 'rgba(30,2,5,0.85)'], [1, 'rgba(30,2,5,0)']]); c.fillRect(0, 0, W, 330);
  c.fillStyle = lg(c, 0, 1010, 0, H, [[0, 'rgba(30,2,5,0)'], [0.4, 'rgba(30,2,5,0.8)'], [1, 'rgba(30,2,5,0.9)']]); c.fillRect(0, 1010, W, H - 1010);
  { const o = 1 - span(t, TL.titleOut - 0.3, TL.titleOut); if (o > 0) { c.save(); c.globalAlpha = o; wordLine(c, [['SQUEEZE', TL.title[0]], ['YOUR', TL.title[1]]], 50, 150, HEAD(74), C.ink, t); wordLine(c, [['EYES', TL.title[2]], ['SHUT.', TL.title[3]]], 50, 240, HEAD(80), C.accent, t);
    const p = inn(t, TL.sub, 0.4); if (p > 0) chip(c, 'HEAR A LOW RUMBLE?', 50, 292, { f: MONO(28, 700), bg: 'rgba(120,20,16,0.8)', fg: '#fff', stroke: C.accent, sw: 2, alpha: p, ls: 1 });
    const q = inn(t, TL.ask, 0.4); if (q > 0) chip(c, 'COMMENT: YES OR NO', 50, 362, { f: MONO(28, 700), bg: 'rgba(15,55,95,0.85)', fg: '#fff', stroke: C.snd, sw: 2, alpha: q, ls: 1 }); c.restore(); } }
  const head = (a, b, t0, tOut) => { const o = 1 - span(t, tOut, tOut + 0.35); if (t < t0 || o <= 0) return; c.save(); c.globalAlpha = o; wordLine(c, a.split(' ').map((w, i) => [w, t0 + i * 0.12]), 50, 132, HEAD(58), C.ink, t); wordLine(c, b.split(' ').map((w, i) => [w, t0 + 0.26 + i * 0.12]), 50, 208, HEAD(72), C.accent, t); c.restore(); };
  head('THAT RUMBLE IS', 'A MUSCLE', TL.h1, TL.h1Out); head('IT PULLS ON', 'YOUR EARDRUM', TL.h2, TL.h2Out); head('IT VIBRATES', 'AS IT WORKS', TL.h3, TL.h3Out); head('THE DAY JOB:', 'MUFFLING', TL.h4, TL.h4Out); head('WHAT SETS', 'IT OFF', TL.h5, TL.h5Out); head('DID YOU', 'HEAR IT?', TL.h6, TL.D + 1);
  const lab = (text, sub, x, y, ax, ay, t0, tOut, side = 1, o2 = {}) => { const p = inn(t, t0, 0.55), o = tOut ? 1 - span(t, tOut, tOut + 0.3) : 1; if (p <= 0 || o <= 0) return; c.save(); c.globalAlpha = o;
    if (ax != null) leader(c, ax, ay, x + (side > 0 ? 14 : -14), y + 22, 'rgba(255,220,212,0.9)', 2.5, p);
    chip(c, text, x, y, { f: MONO(26, 700), bg: o2.bg || 'rgba(58,7,11,0.75)', fg: '#fff', stroke: o2.stroke || 'rgba(255,255,255,0.7)', sw: 1.5, a: side > 0 ? 'left' : side < 0 ? 'right' : 'center', alpha: p, ls: 1 });
    if (sub) txt(c, sub, side > 0 ? x + 4 : side < 0 ? x - 4 : x, y + 74, { f: MONO(23), c: '#ffd9d0', a: side > 0 ? 'left' : side < 0 ? 'right' : 'center', alpha: p, st: 'rgba(40,4,8,0.75)', sw: 6 }); c.restore(); };
  lab('A TINY MUSCLE', null, 680, 400, 470, 560, TL.muscle, TL.tensor - 0.1, -1, { stroke: C.mus });
  lab('TENSOR TYMPANI', 'inside your middle ear', 680, 400, 470, 560, TL.tensor, TL.h2Out, -1, { stroke: C.mus });
  lab('HAMMER BONE', null, 40, 400, 290, 560, TL.hammer, TL.h2Out, 1);
  lab('EARDRUM', 'pulled inward', 40, 830, 252, 760, TL.drum, TL.h2Out, 1, { stroke: C.accent });
  { const p = inn(t, TL.hz, 0.4) * (1 - span(t, TL.h3Out, TL.h3Out + 0.3)); if (p > 0) chip(c, '~25 TIMES A SECOND', 360, 380, { f: MONO(30, 700), bg: 'rgba(120,10,16,0.85)', fg: '#fff', stroke: C.mus, sw: 2, a: 'center', alpha: p, ls: 1 }); }
  { const p = inn(t, TL.thunder, 0.3) * (1 - span(t, TL.h3Out, TL.h3Out + 0.3)); if (p > 0) txt(c, 'DISTANT THUNDER', W / 2, 1000, { f: HEAD(62), c: '#fff', a: 'center', alpha: p, glow: 'rgba(255,200,190,0.5)', gb: 30, st: 'rgba(40,4,8,0.7)', sw: 8 }); }
  lab('LOUD SOUNDS', 'come down the canal', 40, 400, 120, 650, TL.loud, TL.h4Out, 1, { stroke: C.snd });
  lab('EVEN YOUR CHEWING', null, 680, 400, 470, 560, TL.chew[0], TL.h4Out, -1, { stroke: C.mus });
  { const p = inn(t, TL.command, 0.4) * (1 - span(t, TL.h5Out, TL.h5Out + 0.3)); if (p > 0) { chip(c, 'A FEW PEOPLE', 360, 370, { f: MONO(30, 700), bg: 'rgba(15,55,95,0.88)', fg: '#fff', stroke: C.snd, sw: 2, a: 'center', alpha: p, ls: 1 }); txt(c, 'CAN DO IT ON COMMAND', W / 2, 1000, { f: HEAD(46), c: '#fff', a: 'center', alpha: p, st: 'rgba(40,4,8,0.7)', sw: 8 }); } }
  { const p0 = inn(t, TL.yes, 0.4), p1 = inn(t, TL.no, 0.4); if (p0 > 0) { c.save(); c.globalAlpha = p0; c.translate(0, (1 - p0) * 30); chip(c, 'YES', 200, 300, { f: HEAD(80), bg: 'rgba(120,20,16,0.88)', fg: '#fff', stroke: C.accent, sw: 3, a: 'center', ls: 2 }); c.restore();
    c.save(); c.globalAlpha = p1; c.translate(0, (1 - p1) * 30); chip(c, 'NO', 520, 300, { f: HEAD(80), bg: 'rgba(15,55,95,0.88)', fg: '#fff', stroke: C.snd, sw: 3, a: 'center', ls: 2 }); c.restore(); } }
  // HUD: the rumble, as a live low-frequency waveform
  { const p = inn(t, 0.2, 0.4); c.save(); c.globalAlpha = p; const m = musAt(t), on = m > 0.08;
    txt(c, 'EAR RUMBLE', 54, 1072, { f: MONO(24, 700), c: '#ffc2b8', ls: 3 }); txt(c, on ? '~25 Hz' : 'quiet', 666, 1072, { f: MONO(24, 700), c: on ? C.mus : '#ffd9d0', a: 'right', ls: 2 });
    c.strokeStyle = on ? '#ff8f7d' : 'rgba(255,255,255,0.4)'; c.lineWidth = 5; c.shadowColor = '#ff5a5f'; c.shadowBlur = on ? 16 : 0; c.beginPath();
    for (let i = 0; i <= 140; i++) { const x = 54 + i / 140 * 612, u = i / 140, y = 1150 + m * 48 * Math.sin(u * 16 - t * 9) * (0.75 + 0.25 * Math.sin(u * 5 + t * 3)) * Math.sin(Math.PI * u); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.restore(); }
}
function explainer(ctx, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
  fillAll(ctx, C.bg);
  ctx.save(); BLOBS.forEach((b) => { const y = (b.y - t * b.sp * 40 + 1400) % 1400 - 60, x = b.x + Math.sin(t * 0.3 + b.ph) * 20; ctx.fillStyle = rg(ctx, x, y, 0, b.r, [[0, 'rgba(201,29,44,0.28)'], [1, 'rgba(201,29,44,0)']]); ctx.fillRect(x - b.r, y - b.r, b.r * 2, b.r * 2); }); ctx.restore();
  const z = 1 + 0.03 * Math.sin(t * 0.25) + punch(t, [2.4, TL.pull[0]], 0.03, 0.4) - 1, zoom = 1 + 0.07 * ez.inout3(span(t, TL.h2, TL.h2 + 1)) * (1 - ez.inout3(span(t, TL.h3, TL.h3 + 1)));
  ctx.save(); shake(ctx, t, [2.4, TL.thunder], 6, 0.4); cam(ctx, W / 2, 700, z * zoom); drawEar(ctx, t); drawRumble(ctx, t); drawIncoming(ctx, t); ctx.restore();
  drawInset(ctx, t);
  ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, W * 0.55, H * 0.5, 20, H * 0.5, [[0, 'rgba(255,110,80,0.14)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
  vignette(ctx, 0.6, 0.25, 0.75);
  overlay(ctx, t); grain(ctx, t, 0.04);
}

// =================================== SOUND SCORE ===================================
// Warm pad and soft pulse; a deep filtered rumble whenever the muscle pulls; a thunder roll at "distant thunder";
// soft crunches for chewing; ticks on labels; two stingers for YES / NO.
function rumble(k, t0, t1, g) { const d = t1 - t0; if (d <= 0.05) return; k.voice(t0, { type: 'sine', f: 52, dur: d, gain: 0.12 * g, a: 0.2, soft: true }); k.voice(t0, { type: 'triangle', f: 78, dur: d, gain: 0.04 * g, a: 0.2, filter: 'lowpass', ff: 200, soft: true }); k.hiss(t0, { color: 'brown', dur: d, filter: 'lowpass', ff: 220, gain: 0.12 * g, a: 0.2 }); }
function scoreSound(k) {
  const vo = !!k.vo; k = gainKit(k, 2.0);
  padBed(k, 0, TL.D, { bpm: 72, chords: [['D3', 'A3', 'F4'], ['Bb2', 'F3', 'D4'], ['G2', 'D3', 'Bb3'], ['A2', 'E3', 'C#4']], cut: 900, gain: 0.75 });
  const beat = 60 / 72; for (let t = 0.05; t < TL.D - 0.3; t += beat) k.voice(t, { f: [[0, 80], [0.07, 44]], dur: 0.17, gain: vo ? 0.14 : 0.32 });
  TL.title.forEach((t) => SND.tick1(k, t, 0, 0.8)); SND.tick1(k, TL.sub, 0, 0.6); SND.tick1(k, TL.ask, 0, 0.6);
  ON.forEach(([a, b]) => rumble(k, a, b, vo ? 0.7 : 1));
  rumble(k, TL.yawn[0], TL.yawn[1], vo ? 0.6 : 0.9);
  [TL.h1, TL.h2, TL.h3, TL.h4, TL.h5, TL.h6].forEach((t) => SND.tick1(k, t, 0, 0.7));
  [TL.muscle, TL.tensor, TL.hammer, TL.drum, TL.hz, TL.loud, TL.command].forEach((t, i) => SND.tick1(k, t, i % 2 ? 0.4 : -0.4, 0.7));
  SND.thud(k, 2.4, 0.5); SND.thud(k, TL.pull[0] + 0.1, 0.4);
  k.hiss(TL.thunder, { color: 'brown', dur: 1.6, filter: 'lowpass', ff: [[0, 300], [1.6, 120]], gain: 0.25, a: 0.15 });
  k.play('whoosh', TL.loud - 0.2, { dur: 0.9, gain: 0.25, top: 2400, dir: 1, soft: true });
  for (let t = TL.chew[0]; t < TL.chew[1]; t += 1 / 1.2) SND.tap(k, t + 0.2, 0, 0.5, 900);
  SND.swipe(k, TL.yes, -0.3, 1); SND.swipe(k, TL.no, 0.3, 1); k.play('shimmer', TL.no + 0.3, { gain: 0.7 });
}
