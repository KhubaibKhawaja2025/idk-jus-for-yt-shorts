// =====================================================================================================
// STYLE: Bio Glow
// The screen IS the experiment: a crisp dot and cross the viewer uses to find their own blind spot, then a glowing eyeball
// cross-section, a view with a hole that gets painted over, and an octopus comparison. HUD: phone distance, then a sensor scan.
// Topic: "Make this dot disappear" (blind spot: optic disc has no photoreceptors; ~1 million fibers; filling-in; cephalopods have none).
// Geometry: right eye, cross left / dot right, ~525 px apart (~4.8 cm on a phone) so the dot hits ~15 degrees at ~18 cm.
// Keep the dot crisp, glow-free and still, with nothing moving near it, or the illusion weakens.
// =====================================================================================================
const C = { bg: '#3a070b', ink: '#ffffff', accent: '#ff8f7d', nerve: '#ffe36e', ghost: '#7fd3ff', ok: '#9ff0c0', lock: '#ff4d5e', dot: '#ffe36e' };
const HEAD = (px) => `700 ${px}px "Space Grotesk", system-ui, sans-serif`, MONO = (px, w = 500) => `${w} ${px}px "JetBrains Mono", ui-monospace, monospace`;
// Narration lines start at 0.25, 4.88, 10.1, 13.6, 16.35, 23.2, 27.9 and 33.05 s.
const TL = {
  D: 37.2, title: [0.0, 0.1, 0.5, 0.8], ask: 2.7, titleOut: 4.6,
  h1: 4.88, stare: 6.1, move: 7.5, h2: 10.1, h3: 13.6, found: 14.2, test: 16.0,
  h4: 16.35, fibers: 17.8, nosens: 21.2, h5: 23.2, hole: 23.5, paint: 25.75, h6: 27.9, diag: 29.95, h7: 33.05, yes: 34.65, no: 35.05,
};
const DX = 612, DY = 560, XX = 87, DR = 38;
const vis = (t, a, b) => ez.inout3(span(t, a - 0.1, a + 0.3)) * (1 - span(t, b - 0.15, b + 0.2));
const testA = (t) => Math.max(1 - span(t, TL.test, TL.test + 0.35), ez.inout3(span(t, TL.h7 - 0.1, TL.h7 + 0.3)));

// ---------- scene 1: the experiment ----------
function drawTest(c, t) {
  const a = testA(t); if (a <= 0) return; c.save(); c.globalAlpha = a;
  c.strokeStyle = '#fff'; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.moveTo(XX - 34, DY); c.lineTo(XX + 34, DY); c.moveTo(XX, DY - 34); c.lineTo(XX, DY + 34); c.stroke();
  c.fillStyle = C.dot; c.beginPath(); c.arc(DX, DY, DR, 0, TAU); c.fill();
  // label arrows at the start only
  { const p = inn(t, 0.5, 0.4) * (1 - span(t, 4.2, 4.6)); if (p > 0) { c.globalAlpha = a * p; chip(c, 'THIS DOT', 690, 440, { f: MONO(26, 700), bg: 'rgba(58,7,11,0.9)', fg: '#fff', stroke: C.dot, sw: 2, a: 'right', ls: 1 }); c.strokeStyle = C.dot; c.lineWidth = 3; c.beginPath(); c.moveTo(DX, 492); c.lineTo(DX, 514); c.stroke(); } }
  { const p = inn(t, TL.stare, 0.4) * (1 - span(t, TL.h3 - 0.4, TL.h3)); if (p > 0) { c.globalAlpha = a * p; chip(c, 'STARE HERE', 24, 630, { f: MONO(26, 700), bg: 'rgba(58,7,11,0.9)', fg: '#fff', stroke: '#fff', sw: 2, ls: 1 }); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(XX, 628); c.lineTo(XX, 608); c.stroke(); } }
  { const p = t < 20 ? 1 : 0; c.globalAlpha = a; drawEyes(c, t); }
  c.restore();
}
// the viewer's own two eyes, seen from inside: left on the left
function drawEyes(c, t) {
  const cl = t > 20 ? 1 : ez.inout3(span(t, TL.h1 + 0.1, TL.h1 + 0.6)), look = t > 20 ? 1 : ez.inout3(span(t, TL.stare, TL.stare + 0.4));
  const one = (x, k) => { const y = 850, w = 112, h = 68 * (1 - k); c.save(); c.translate(x, y);
    c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 30; c.fillStyle = rg(c, -20, -30, 10, 160, [[0, '#d9825f'], [1, '#8a3c2c']]); c.beginPath(); c.ellipse(0, 0, 140, 110, 0, 0, TAU); c.fill(); c.shadowBlur = 0;
    c.beginPath(); c.moveTo(-w, 0); c.quadraticCurveTo(0, -h * 1.8 + 26 * k, w, 0); c.quadraticCurveTo(0, h * 1.5 + 34 * k, -w, 0); c.closePath();
    if (k < 0.97) { c.save(); c.clip(); c.fillStyle = '#fbeee8'; c.fillRect(-130, -110, 260, 220); const ix = lerp(0, -46, look); c.fillStyle = rg(c, ix, 0, 6, 48, [[0, '#ffb36e'], [0.7, '#c2502f'], [1, '#5a1a12']]); c.beginPath(); c.arc(ix, 0, 46, 0, TAU); c.fill(); c.fillStyle = '#180305'; c.beginPath(); c.arc(ix, 0, 21, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ix - 13, -14, 8, 0, TAU); c.fill(); c.restore(); }
    c.strokeStyle = '#3a0c0a'; c.lineWidth = 7; c.lineCap = 'round';
    if (k < 0.97) c.stroke(); else { c.beginPath(); c.moveTo(-w, 0); c.quadraticCurveTo(0, 40, w, 0); c.stroke(); for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 38, 20 - Math.abs(i) * 5); c.lineTo(i * 46, 42 - Math.abs(i) * 6); c.stroke(); } }
    c.restore(); };
  one(200, cl); one(520, 0);
  if (cl > 0.3) { chip(c, 'LEFT: CLOSED', 200, 978, { f: MONO(22, 700), bg: 'rgba(58,7,11,0.9)', fg: '#fff', stroke: C.accent, sw: 2, a: 'center', alpha: cl }); chip(c, 'RIGHT: OPEN', 520, 978, { f: MONO(22, 700), bg: 'rgba(58,7,11,0.9)', fg: '#fff', stroke: C.ok, sw: 2, a: 'center', alpha: cl }); }
}

// ---------- scene 2: eyeball cross-section ----------
const EX = 330, EY = 660, ER = 245, DA = 0.3, PX = EX + (ER - 6) * Math.cos(DA), PY = EY + (ER - 6) * Math.sin(DA);
function drawEyeball(c, t) {
  const a = vis(t, TL.h4, TL.h5); if (a <= 0) return; const z = lerp(1, 1.75, ez.inout3(span(t, TL.nosens - 0.5, TL.nosens + 0.4)));
  c.save(); c.globalAlpha = a; const u = ez.inout3(span(t, TL.nosens - 0.5, TL.nosens + 0.4)); rr(c, 30 * u, 330, W - 60 * u, 700, 40 * u); if (u > 0) { c.save(); c.globalAlpha = a * u; c.strokeStyle = 'rgba(255,143,125,0.7)'; c.lineWidth = 4; c.stroke(); c.restore(); } c.clip();
  c.translate(lerp(0, 380 - PX, u), lerp(0, 690 - PY, u)); cam(c, PX, PY, z);
  // optic nerve stalk
  c.lineCap = 'round'; c.strokeStyle = '#b8642f'; c.lineWidth = 96; c.beginPath(); c.moveTo(PX - 8, PY - 3); c.quadraticCurveTo(PX + 90, PY + 30, 860, PY + 120); c.stroke(); c.strokeStyle = '#e2a04c'; c.lineWidth = 74; c.stroke();
  // wall + jelly + cornea
  c.fillStyle = 'rgba(160,225,255,0.22)'; c.strokeStyle = '#bfe8ff'; c.lineWidth = 6; c.beginPath(); c.ellipse(EX - ER + 22, EY, 60, 100, 0, Math.PI / 2, Math.PI * 1.5); c.fill(); c.stroke();
  c.shadowColor = C.accent; c.shadowBlur = 40; c.fillStyle = rg(c, EX - 60, EY - 80, 30, ER, [[0, '#a83238'], [0.75, '#7a161f'], [1, '#540b13']]); c.beginPath(); c.arc(EX, EY, ER, 0, TAU); c.fill(); c.shadowBlur = 0;
  c.strokeStyle = '#f7dccf'; c.lineWidth = 16; c.beginPath(); c.arc(EX, EY, ER, -Math.PI + 0.42, Math.PI - 0.42); c.stroke();
  // light beam + lens
  c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = lg(c, 80, 0, PX, 0, [[0, 'rgba(255,240,190,0.5)'], [1, 'rgba(255,240,190,0.16)']]); c.beginPath(); c.moveTo(40, EY - 60); c.lineTo(40, EY + 60); c.lineTo(EX - ER + 50, EY + 64); c.lineTo(EX + ER - 40, EY - 30); c.lineTo(EX - ER + 50, EY - 64); c.closePath(); c.fill(); c.restore();
  c.fillStyle = lg(c, EX - ER + 20, 0, EX - ER + 90, 0, [[0, 'rgba(230,248,255,0.95)'], [1, 'rgba(120,190,230,0.65)']]); c.beginPath(); c.ellipse(EX - ER + 56, EY, 32, 88, 0, 0, TAU); c.fill();
  // light sensors along the retina, with the gap at the disc
  for (let i = -48; i <= 48; i++) { const an = i * 0.043; if (Math.abs(an - DA) < 0.175) continue; const g = 0.65 + 0.35 * Math.sin(t * 5 + i * 0.7); c.strokeStyle = `rgba(127,211,255,${g})`; c.lineWidth = 6; c.beginPath(); c.moveTo(EX + (ER - 12) * Math.cos(an), EY + (ER - 12) * Math.sin(an)); c.lineTo(EX + (ER - 32) * Math.cos(an), EY + (ER - 32) * Math.sin(an)); c.stroke(); }
  // nerve fibers: run over the retina, dive out at the disc
  const p = ez.inout3(span(t, TL.fibers - 0.3, TL.fibers + 1.3));
  for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, k = Math.floor(i / 2), a0 = DA + s * (0.22 + k * 0.125), r = ER - 40 - (k % 4) * 5, end = DA + s * (0.02 + 0.009 * (12 - k)); const P = []; const off = s * (3 + (12 - k) * 2.2);
    for (let q = 0; q <= 24; q++) { const aa = lerp(a0, end, q / 24); P.push([EX + r * Math.cos(aa), EY + r * Math.sin(aa)]); }
    for (let q = 0; q <= 20; q++) { const v = q / 20; P.push([lerp(PX - 30, 860, v * v * 0.5 + v * 0.5) , lerp(PY - 10, PY + 120, v) + off * (1 - 0.1 * v)]); }
    c.strokeStyle = 'rgba(255,227,110,0.85)'; c.lineWidth = 2.4; c.lineJoin = 'round'; polyPart(c, P, p); c.stroke();
    if (p >= 1) { const q = P[Math.floor(((t * 0.55 + i * 0.37) % 1) * (P.length - 1))]; c.fillStyle = '#fff'; c.beginPath(); c.arc(q[0], q[1], 3.6, 0, TAU); c.fill(); } }
  { const h = inn(t, TL.nosens, 0.4); if (h > 0) { c.globalAlpha = a * h; c.strokeStyle = C.lock; c.lineWidth = 5; c.shadowColor = C.lock; c.shadowBlur = 24; c.beginPath(); c.arc(PX - 12, PY - 4, 60 + 3 * Math.sin(t * 6), 0, TAU); c.stroke(); } }
  c.restore();
}

// ---------- scene 3: a view with a hole ----------
function landscape(c, t) {
  c.fillStyle = lg(c, 0, 400, 0, 1000, [[0, '#ff9c6b'], [0.5, '#ffd08a'], [1, '#ffe9b8']]); c.fillRect(0, 340, W, 700);
  c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(215, 540, 58, 0, TAU); c.fill();
  [['#c9576a', 690, 40, 0.011, 0], ['#8f2f5a', 770, 34, 0.014, 2], ['#551c48', 860, 26, 0.018, 4]].forEach(([col, y, A, f, ph]) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, 1060); for (let x = 0; x <= W; x += 8) c.lineTo(x, y + A * Math.sin(x * f + ph)); c.lineTo(W, 1060); c.fill(); });
}
function drawView(c, t) {
  const a = vis(t, TL.h5, TL.h6); if (a <= 0) return; const cx = 360, cy = 690, R = 305, hx = 525, hy = 690, hr = 78;
  c.save(); c.globalAlpha = a; c.save(); c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.clip(); landscape(c, t);
  const h = pop(t, TL.hole, 0.5), pt = ez.inout3(span(t, TL.paint, TL.paint + 1.3));
  if (h > 0) { c.fillStyle = '#12020a'; c.beginPath(); c.ellipse(hx, hy, hr * 0.85 * h, hr * h, 0, 0, TAU); c.fill(); }
  if (pt > 0) { c.save(); c.beginPath(); c.ellipse(hx, hy, hr * 0.85 + 2, hr + 2, 0, 0, TAU); c.clip(); c.beginPath(); c.rect(hx - 90, hy - 100, 180 * pt, 200); c.clip(); landscape(c, t); c.restore(); }
  c.restore();
  c.strokeStyle = C.accent; c.lineWidth = 5; c.shadowColor = C.accent; c.shadowBlur = 24; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.stroke(); c.shadowBlur = 0;
  if (h > 0) { c.save(); c.globalAlpha = a * h; c.setLineDash([10, 9]); c.strokeStyle = pt > 0.95 ? C.ok : '#fff'; c.lineWidth = 3.5; c.beginPath(); c.ellipse(hx, hy, hr * 0.85 + 5, hr + 5, 0, 0, TAU); c.stroke(); c.restore(); }
  // brush
  if (pt > 0 && pt < 1) { const bx = hx - 78 + 156 * pt, by = hy + 45 * Math.sin(t * 16); c.save(); c.translate(bx, by); c.rotate(0.6); c.fillStyle = '#ffd9a8'; c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(0, 46, 14, 0); c.closePath(); c.fill(); c.fillStyle = '#c9b7b0'; c.fillRect(-14, -26, 28, 28); c.fillStyle = '#e0584a'; rr(c, -10, -150, 20, 126, 10); c.fill(); c.restore(); }
  c.restore();
}

// ---------- scene 4: octopus ----------
function drawOcto(c, t) {
  const a = vis(t, TL.h6, TL.h7); if (a <= 0) return; const d = ez.inout3(span(t, TL.diag - 0.3, TL.diag + 0.3));
  c.save(); c.globalAlpha = a; c.save(); c.translate(360, lerp(640, 475, d)); const s = lerp(1.2, 0.72, d); c.scale(s, s); c.translate(0, 8 * Math.sin(t * 2.2));
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (let i = 0; i < 8; i++) { const k = i - 3.5, P = []; for (let q = 0; q <= 22; q++) { const v = q / 22; P.push([k * (22 + 46 * v) + 22 * v * Math.sin(t * 2.4 + i * 1.3 + v * 5), 60 + 150 * v - Math.abs(k) * 22 * v * v]); }
    for (let q = 0; q < 22; q++) { c.strokeStyle = i % 2 ? '#c24a6e' : '#d95f7d'; c.lineWidth = 34 * (1 - q / 26); c.beginPath(); c.moveTo(...P[q]); c.lineTo(...P[q + 1]); c.stroke(); } }
  c.shadowColor = '#ff7d9a'; c.shadowBlur = 34; c.fillStyle = rg(c, -35, -110, 10, 220, [[0, '#ffb3bd'], [0.5, '#e8688a'], [1, '#9a2f5a']]); c.beginPath(); c.moveTo(-95, 80); c.bezierCurveTo(-80, 30, -145, -60, -90, -140); c.bezierCurveTo(-50, -190, 50, -190, 90, -140); c.bezierCurveTo(145, -60, 80, 30, 95, 80); c.quadraticCurveTo(0, 120, -95, 80); c.fill(); c.shadowBlur = 0;
  [[-40, -120, 14], [20, -140, 10], [55, -95, 12], [-70, -75, 9]].forEach(([x, y, r]) => { c.fillStyle = 'rgba(255,220,225,0.35)'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); });
  [-48, 48].forEach((x) => { c.fillStyle = '#ffe9c2'; c.beginPath(); c.ellipse(x, 28, 33, 30, 0, 0, TAU); c.fill(); c.fillStyle = '#230510'; rr(c, x - 22, 21, 44, 15, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x - 10, 18, 5, 0, TAU); c.fill(); });
  c.restore();
  if (d > 0) { c.globalAlpha = a * d; [['YOU', 30, 0], ['OCTOPUS', 370, 1]].forEach(([n, x, oc]) => {
    c.fillStyle = 'rgba(25,2,8,0.75)'; rr(c, x, 660, 320, 360, 22); c.fill(); c.strokeStyle = oc ? C.ok : C.accent; c.lineWidth = 3; c.stroke();
    txt(c, n, x + 160, 704, { f: HEAD(32), c: '#fff', a: 'center' });
    for (let k = 0; k < 4; k++) { const lx = x + 62 + k * 65, u = (t * 0.9 + k * 0.2) % 1; c.strokeStyle = 'rgba(255,240,190,0.8)'; c.lineWidth = 3; c.beginPath(); c.moveTo(lx, 722); c.lineTo(lx, 722 + 14 + 12 * u); c.stroke(); arrowHead(c, lx, 742 + 12 * u, Math.PI / 2, 13, 'rgba(255,240,190,0.9)'); }
    const ys = oc ? 800 : 840, yn = oc ? 900 : 805; // sensors, nerve layer
    for (let k = 0; k < 13; k++) { const sx = x + 28 + k * 22; if (!oc && k > 4 && k < 8) continue; c.fillStyle = C.ghost; rr(c, sx - 6, ys, 12, 62, 6); c.fill(); c.strokeStyle = 'rgba(255,227,110,0.8)'; c.lineWidth = 2.5; c.beginPath(); if (oc) { c.moveTo(sx, ys + 62); c.lineTo(sx, yn); } else { c.moveTo(sx, ys); c.lineTo(sx, yn); } c.stroke(); }
    c.strokeStyle = C.nerve; c.lineWidth = 5; c.lineCap = 'round'; for (let q = 0; q < 3; q++) { const mx = x + 160 + (q - 1) * 10, e0 = x + 26, e1 = x + 294, y = yn - q * 7; c.beginPath(); c.moveTo(e0, y); c.lineTo(mx - 18, y); c.quadraticCurveTo(mx, y, mx, y + 25); c.lineTo(mx, 950); c.moveTo(e1, y); c.lineTo(mx + 18, y); c.quadraticCurveTo(mx, y, mx, y + 25); c.stroke(); }
    txt(c, oc ? 'NO GAP' : 'GAP = BLIND SPOT', x + 160, 998, { f: MONO(25, 700), c: oc ? C.ok : C.accent, a: 'center' }); }); }
  c.restore();
}

// ---------- text + HUD ----------
function overlay(c, t) {
  c.fillStyle = lg(c, 0, 0, 0, 340, [[0, 'rgba(30,2,5,0.92)'], [1, 'rgba(30,2,5,0)']]); c.fillRect(0, 0, W, 340);
  c.fillStyle = lg(c, 0, 1030, 0, H, [[0, 'rgba(30,2,5,0)'], [0.35, 'rgba(30,2,5,0.88)'], [1, 'rgba(30,2,5,0.96)']]); c.fillRect(0, 1030, W, H - 1030);
  { const o = 1 - span(t, TL.titleOut - 0.2, TL.titleOut); if (o > 0) { c.save(); c.globalAlpha = o; const tt = t + 0.5; wordLine(c, [['MAKE', TL.title[0]], ['THIS', TL.title[1]], ['DOT', TL.title[1]]], 50, 140, HEAD(76), C.ink, tt); wordLine(c, [['DISAPPEAR', TL.title[2]]], 50, 228, HEAD(88), C.accent, tt);
    const q = inn(t, TL.ask, 0.4); if (q > 0) chip(c, 'TRY IT → COMMENT YES OR NO', 50, 268, { f: MONO(26, 700), bg: 'rgba(120,20,16,0.88)', fg: '#fff', stroke: '#fff', sw: 2, alpha: q, ls: 0 }); c.restore(); } }
  const head = (a, b, t0, tOut) => { const o = 1 - span(t, tOut - 0.25, tOut); if (t < t0 || o <= 0) return; c.save(); c.globalAlpha = o; let fb = 72; while (textW(c, b, HEAD(fb)) > 625) fb -= 2; wordLine(c, a.split(' ').map((w, i) => [w, t0 + i * 0.1]), 50, 132, HEAD(54), C.ink, t); wordLine(c, b.split(' ').map((w, i) => [w, t0 + 0.2 + i * 0.1]), 50, 212, HEAD(fb), C.accent, t); c.restore(); };
  head('CLOSE LEFT EYE', 'STARE AT THE CROSS', TL.h1, TL.move - 0.05); head('NOW SLOWLY', 'COME CLOSER', TL.move, TL.h2); head('EYES ON THE CROSS', 'NOT THE DOT', TL.h2, TL.h3); head('GONE? YOU FOUND', 'YOUR BLIND SPOT', TL.h3, TL.h4);
  head('1 MILLION FIBERS', 'LEAVE BY ONE EXIT', TL.h4, TL.nosens - 0.1); head('AT THAT EXIT:', 'NO LIGHT SENSORS', TL.nosens - 0.1, TL.h5); head('EACH EYE HAS', 'A HOLE IN ITS VIEW', TL.h5, TL.paint); head('YOUR BRAIN', 'PAINTS OVER IT', TL.paint, TL.h6); head('AN OCTOPUS', 'DOESN’T HAVE ONE', TL.h6, TL.h7); head('SO BE HONEST:', 'DID IT VANISH?', TL.h7, TL.D + 2);
  const lab = (s, x, y, ax, ay, t0, tOut, al, st) => { const p = inn(t, t0, 0.45) * (1 - span(t, tOut - 0.2, tOut)); if (p <= 0) return; c.save(); c.globalAlpha = p; leader(c, ax, ay, al === 'right' ? x - 40 : x + 40, ay < y ? y : y + 46, 'rgba(255,220,212,0.95)', 2.5, p); chip(c, s, x, y, { f: MONO(25, 700), bg: 'rgba(40,4,8,0.94)', fg: '#fff', stroke: st, sw: 2, a: al, ls: 0 }); c.restore(); };
  lab('RETINA', 60, 365, EX + 40, EY - ER + 22, TL.h4 + 0.4, TL.nosens - 0.6, 'left', C.ghost);
  lab('OPTIC NERVE', 690, 890, 655, PY + 40, TL.fibers + 0.6, TL.nosens - 0.6, 'right', C.nerve);
  lab('LIGHT SENSORS', 660, 370, 362, 470, TL.nosens + 0.2, TL.h5, 'right', C.ghost);
  lab('YOUR BLIND SPOT', 660, 930, 400, 780, TL.nosens + 0.4, TL.h5, 'right', C.lock);
  lab('HOLE', 690, 400, 540, 615, TL.hole + 0.3, TL.paint, 'right', '#fff'); lab('FILLED IN BY YOUR BRAIN', 690, 1000, 525, 770, TL.paint + 1.2, TL.h6, 'right', C.ok);
  // HUD A: phone distance
  { const p = inn(t, 0.1, 0.3) * (1 - span(t, TL.test, TL.test + 0.3)); if (p > 0) { c.save(); c.globalAlpha = p; txt(c, 'PHONE DISTANCE', 50, 1088, { f: MONO(24, 700), c: '#ffc2b8', ls: 2 });
    const u = ez.inout3(span(t, TL.move, 14.5)); txt(c, t < TL.h1 ? 'GET READY' : t < TL.move ? 'ARM’S LENGTH' : u < 0.55 ? 'CLOSER…' : 'SLOWLY…', 670, 1088, { f: MONO(24, 700), c: '#fff', a: 'right' });
    c.strokeStyle = 'rgba(255,255,255,0.2)'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(140, 1156); c.lineTo(650, 1156); c.stroke();
    // zone where it vanishes
    c.strokeStyle = 'rgba(159,240,192,0.75)'; c.beginPath(); c.moveTo(240, 1156); c.lineTo(340, 1156); c.stroke(); txt(c, 'VANISH ZONE', 290, 1204, { f: MONO(18, 700), c: C.ok, a: 'center' });
    c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.moveTo(50, 1156); c.quadraticCurveTo(85, 1122, 120, 1156); c.quadraticCurveTo(85, 1190, 50, 1156); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(85, 1156, 12, 0, TAU); c.fill();
    const x = lerp(625, 290, u); c.fillStyle = '#23060a'; rr(c, x - 18, 1124, 36, 64, 8); c.fill(); c.strokeStyle = C.dot; c.lineWidth = 4; c.stroke(); c.restore(); } }
  // HUD B: sensor scan
  { const p = inn(t, TL.h4 + 0.1, 0.4) * (1 - span(t, TL.h7 - 0.1, TL.h7 + 0.2)); if (p > 0) { c.save(); c.globalAlpha = p; const oc = t > TL.h6, fill = ez.inout3(span(t, TL.paint, TL.paint + 1.3)) * (oc ? 0 : 1);
    txt(c, oc ? 'OCTOPUS RETINA SCAN' : 'YOUR RETINA SCAN', 50, 1088, { f: MONO(24, 700), c: '#ffc2b8', ls: 1 }); txt(c, oc ? 'NO GAP' : fill > 0.8 ? 'FAKED' : t > TL.nosens ? '0 SIGNAL' : 'SCANNING', 670, 1088, { f: MONO(24, 700), c: oc || fill > 0.8 ? C.ok : C.nerve, a: 'right' });
    c.fillStyle = 'rgba(255,255,255,0.08)'; rr(c, 50, 1106, 620, 104, 18); c.fill(); const sc = ((t * 0.45) % 1) * 46;
    for (let i = 0; i < 46; i++) { const gap = !oc && i > 27 && i < 34, hh = 38 + 22 * Math.sin(i * 0.5 + t * 3) + 18 * Math.exp(-Math.pow(i - sc, 2) / 6), f = gap ? fill : 1; const x = 66 + i * 13.1; c.fillStyle = gap ? (f > 0.1 ? C.ok : C.lock) : C.ghost; c.globalAlpha = p * (gap ? 0.8 : 0.9); const g = Math.max(5, hh * f); rr(c, x - 4, 1158 - g / 2, 8, g, 4); c.fill(); } c.restore(); } }
  [['YES', 200, TL.yes, 'rgba(20,90,60,0.9)', C.ok], ['NO', 520, TL.no, 'rgba(120,20,16,0.9)', C.accent]].forEach(([s, x, t0, bg, st]) => { const p = inn(t, t0, 0.4); if (p <= 0) return; c.save(); c.globalAlpha = p; c.translate(0, (1 - p) * 30); chip(c, s, x, 1060, { f: HEAD(80), bg, fg: '#fff', stroke: st, sw: 3, a: 'center', ls: 2 }); c.restore(); });
}
function explainer(ctx, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; fillAll(ctx, C.bg); const ta = testA(t);
  ctx.save(); ctx.globalAlpha = 1 - ta; if (ta < 1) for (let i = 0; i < 12; i++) { const r = 40 + (i * 37) % 70, x = (i * 173) % 720 + Math.sin(t * 0.3 + i) * 20, y = ((i * 311) % 1400 - t * (8 + i * 2) + 2800) % 1400 - 60; ctx.fillStyle = rg(ctx, x, y, 0, r, [[0, 'rgba(201,29,44,0.28)'], [1, 'rgba(201,29,44,0)']]); ctx.fillRect(x - r, y - r, 2 * r, 2 * r); } ctx.restore();
  drawEyeball(ctx, t); drawView(ctx, t); drawOcto(ctx, t);
  ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, W * 0.5, H * 0.55, 20, H * 0.5, [[0, 'rgba(255,110,80,0.10)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
  vignette(ctx, 0.5, 0.3, 0.8); drawTest(ctx, t);
  overlay(ctx, t); grain(ctx, t, 0.03);
}

// =================================== SOUND SCORE ===================================
// Hushed and suspenseful during the test (soft heartbeat, slow riser to the vanish), then brighter; fiber shimmer, thud for the gap,
// brush swishes, watery bloops for the octopus, shimmer on YES/NO.
function scoreSound(k) {
  const vo = !!k.vo; k = gainKit(k, 2.0);
  padBed(k, 0, TL.D, { bpm: 92, chords: [['D3', 'A3', 'F4'], ['Bb2', 'F3', 'D4'], ['G3', 'D4', 'Bb4'], ['A3', 'E4', 'C4']], cut: 1050, gain: 0.8 });
  const beat = 60 / 92; for (let t = 0.05; t < TL.D - 0.3; t += beat) k.voice(t, { f: [[0, 88], [0.06, 48]], dur: 0.14, gain: vo ? 0.12 : 0.3 });
  SND.tick1(k, 0.3); SND.tick1(k, 0.6); SND.tick1(k, TL.ask, 0, 0.7);
  [TL.h1, TL.stare, TL.move, TL.h2, TL.h4, TL.h5, TL.h6, TL.h7].forEach((t) => SND.tick1(k, t, 0, 0.7));
  for (let t = TL.move; t < TL.h3 - 0.5; t += 0.85) SND.tap(k, t, 0, 0.35, 340 + (t - TL.move) * 30);
  k.play('riser', TL.h2 + 1.4, { dur: 1.9, gain: 0.35, soft: true }); k.play('shimmer', TL.found, { gain: 0.6 });
  k.play('whoosh', TL.test, { dur: 0.5, gain: 0.25, soft: true }); for (let i = 0; i < 6; i++) SND.pluck(k, TL.fibers + i * 0.2, ['D5', 'F5', 'A5', 'C6', 'D6', 'F6'][i], -0.4 + i * 0.16, 0.45);
  SND.thud(k, TL.nosens, 0.8); SND.bloop(k, TL.hole, 0.3, 0.8, 320); for (let i = 0; i < 4; i++) SND.paper(k, TL.paint + i * 0.32, 0.3, 0.8, 0.26); SND.chime(k, TL.paint + 1.4, 0, 0.6);
  for (let i = 0; i < 5; i++) SND.bloop(k, TL.h6 + 0.1 + i * 0.35, -0.4 + i * 0.2, 0.4, 300 + i * 60); SND.swipe(k, TL.diag, 0, 0.7);
  SND.swipe(k, TL.yes, -0.3, 1); SND.swipe(k, TL.no, 0.3, 1); k.play('shimmer', TL.no + 0.3, { gain: 0.7 });
}
