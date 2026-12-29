// Everything that is drawn: skin, mehndi, the light of the jaali screen, the watch dial and the cloth.
const make = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
let seed = 7; const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const PX = 100, TAU = Math.PI * 2;                       // pixels per centimetre
const FINGERS = ['index-finger', 'middle-finger', 'ring-finger', 'pinky-finger'];
const inCm = (x, A) => { x.setTransform(PX, 0, 0, -PX, -A.x0 * PX, A.y1 * PX); };
const bone = (J, f, n) => J[`${f}-${n}`];
// draws in a frame that starts at point a and has its y axis pointing to point b
const towards = (x, a, b, fn) => { x.save(); x.translate(a.x, a.y); x.rotate(Math.atan2(b.y - a.y, b.x - a.x) - Math.PI / 2); fn(Math.hypot(b.x - a.x, b.y - a.y)); x.restore(); };
const each = (J, fn) => { for (const f of FINGERS) fn(f, bone(J, f, 'phalanx-proximal'), bone(J, f, 'phalanx-intermediate'), bone(J, f, 'phalanx-distal'), bone(J, f, 'tip')); fn('thumb', bone(J, 'thumb', 'metacarpal'), bone(J, 'thumb', 'phalanx-proximal'), bone(J, 'thumb', 'phalanx-distal'), bone(J, 'thumb', 'tip')); };
const nailPath = (x, y, w, h) => { x.beginPath(); x.moveTo(-w, y); x.bezierCurveTo(-w * 1.02, y - h * .35, -w * .6, y - h * .5, 0, y - h * .5); x.bezierCurveTo(w * .6, y - h * .5, w * 1.02, y - h * .35, w, y); x.bezierCurveTo(w, y + h * .5, w * .5, y + h * .72, 0, y + h * .74); x.bezierCurveTo(-w * .5, y + h * .72, -w, y + h * .5, -w, y); x.closePath(); };
const nails = (x, J, fn) => each(J, (f, a, b, d, t) => towards(x, d, t, (l) => fn(f, l * .72, f === 'pinky-finger' ? .36 : f === 'thumb' ? .56 : .46, f === 'pinky-finger' ? .8 : 1.02)));

export function skin(J, A, colour, bride) {
  const [c, x] = make((A.x1 - A.x0) * PX, (A.y1 - A.y0) * PX); x.fillStyle = colour; x.fillRect(0, 0, c.width, c.height); inCm(x, A);
  const blush = (px, py, r, s) => { const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, s); g.addColorStop(1, s.replace(/[\d.]+\)$/, '0)')); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); };
  each(J, (f, a, b, d, t) => { blush(a.x, a.y, 1.5, 'rgba(176,70,44,.17)'); blush(b.x, b.y, 1, 'rgba(160,60,40,.22)'); blush(d.x, d.y, .8, 'rgba(160,60,40,.17)'); blush(t.x, t.y, 1.2, 'rgba(196,74,60,.2)'); });
  for (let i = 0; i < 1500; i++) blush(A.x0 + R() * 18, A.y0 + R() * 22.5, .05 + R() * .35, R() < .5 ? 'rgba(120,50,20,.025)' : 'rgba(255,225,200,.035)');
  nails(x, J, (f, y, w, h) => { nailPath(x, y, w, h); x.fillStyle = bride ? '#d98f83' : '#d3a48c'; x.fill(); x.lineWidth = .035; x.strokeStyle = 'rgba(110,45,30,.4)'; x.stroke(); x.save(); x.clip(); x.fillStyle = 'rgba(255,238,226,.75)'; x.beginPath(); x.ellipse(0, y + h * .98, w * 1.2, h * .42, 0, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,255,255,.16)'; x.fillRect(-w * .55, y - h, w * .35, h * 2); x.restore(); });
  return c;
}
export function creases(J, A) {
  const [c, x] = make((A.x1 - A.x0) * PX / 2, (A.y1 - A.y0) * PX / 2); x.fillStyle = '#808080'; x.fillRect(0, 0, c.width, c.height); x.setTransform(PX / 2, 0, 0, -PX / 2, -A.x0 * PX / 2, A.y1 * PX / 2); x.lineCap = 'round';
  each(J, (f, a, b, d, t) => { for (const [p, q, n] of [[b, d, 5], [d, t, 3]]) towards(x, p, q, () => { for (let i = 0; i < n; i++) { const y = (i - (n - 1) / 2) * .13, w = .55 - Math.abs(y) * .55; x.strokeStyle = `rgba(40,40,40,${.5 - Math.abs(y) * .6})`; x.lineWidth = .045; x.beginPath(); x.moveTo(-w, y - .04); x.quadraticCurveTo(0, y + (y > 0 ? .1 : -.1), w, y - .04); x.stroke(); } }); });
  nails(x, J, (f, y, w, h) => { nailPath(x, y, w, h); x.lineWidth = .09; x.strokeStyle = '#4a4a4a'; x.stroke(); x.fillStyle = '#9a9a9a'; x.fill(); }); return c;
}

export function mehndi(canvas, J, A) {
  const [c, x] = make(canvas.width, canvas.height), ink = '#6e2113'; inCm(x, A); x.strokeStyle = x.fillStyle = ink; x.lineCap = x.lineJoin = 'round';
  const line = (w, fn) => { x.lineWidth = w; x.beginPath(); fn(); x.stroke(); }, dot = (px, py, r) => { x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); };
  const petal = (l, w, y = 0) => { x.moveTo(0, y); x.bezierCurveTo(w, y + l * .3, w * .8, y + l * .75, 0, y + l); x.bezierCurveTo(-w * .8, y + l * .75, -w, y + l * .3, 0, y); };
  const spin = (n, off, fn) => { for (let i = 0; i < n; i++) { x.save(); x.rotate((i + off) / n * TAU); fn(i); x.restore(); } };
  const leafAt = (px, py, ang, l) => { x.save(); x.translate(px, py); x.rotate(ang); x.beginPath(); petal(l, l * .34); x.fill(); x.globalCompositeOperation = 'destination-out'; line(.028, () => { x.moveTo(0, l * .15); x.lineTo(0, l * .75); }); x.restore(); };
  const vine = (pts, l = .42) => { line(.05, () => { x.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) x.quadraticCurveTo(...pts[i], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); x.lineTo(...pts.at(-1)); });
    for (let i = 1; i < pts.length; i++) { const a = Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]) - Math.PI / 2; for (const s of [-1, 1]) leafAt((pts[i][0] + pts[i - 1][0]) / 2, (pts[i][1] + pts[i - 1][1]) / 2, a + s * .85, l * (1 - .35 * i / pts.length)); } };
  const band = (y, w, kind) => {                          // a strip across a finger or the wrist
    if (kind === 'lines') { line(.075, () => { x.moveTo(-w, y); x.lineTo(w, y); }); line(.03, () => { x.moveTo(-w, y + .1); x.lineTo(w, y + .1); }); }
    if (kind === 'dots') for (let i = -w; i <= w; i += .17) dot(i, y, .048);
    if (kind === 'leaves') for (let i = -w; i <= w; i += .27) { x.save(); x.translate(i, y); x.beginPath(); petal(.36, .13); x.fill(); x.restore(); }
    if (kind === 'net') { line(.028, () => { for (let i = -w - .5; i <= w; i += .2) { x.moveTo(i, y); x.lineTo(i + .5, y + .5); x.moveTo(i + .5, y); x.lineTo(i, y + .5); } }); }
    if (kind === 'scallop') for (let i = -w; i <= w; i += .36) { line(.05, () => x.arc(i, y, .18, 0, Math.PI)); dot(i, y + .06, .045); }
  };
  const mandala = (px, py, r, turn = 0) => { x.save(); x.translate(px, py); x.rotate(turn); dot(0, 0, r * .07); line(.035, () => x.arc(0, 0, r * .13, 0, TAU));
    spin(8, 0, () => { x.beginPath(); petal(r * .2, r * .07, r * .15); x.fill(); }); line(.075, () => x.arc(0, 0, r * .4, 0, TAU)); line(.025, () => x.arc(0, 0, r * .45, 0, TAU));
    spin(12, 0, () => { line(.06, () => petal(r * .27, r * .13, r * .46)); x.beginPath(); petal(r * .16, r * .055, r * .49); x.fill(); }); spin(12, .5, () => dot(0, r * .64, .045)); line(.055, () => x.arc(0, 0, r * .75, 0, TAU));
    spin(24, 0, () => { line(.045, () => x.arc(0, r * .77, r * .1, 0, Math.PI)); dot(0, r * .8, .035); }); spin(24, .5, () => { x.beginPath(); petal(r * .14, r * .04, r * .87); x.fill(); }); spin(24, 0, () => dot(0, r * .96, .04)); x.restore(); };

  each(J, (f, a, b, d, t) => {
    const thumb = f === 'thumb', w = f === 'pinky-finger' ? .72 : .92;
    towards(x, d, t, (l) => { x.beginPath(); x.moveTo(-1.2, .02); for (let i = -1.2; i < 1.15; i += .3) x.quadraticCurveTo(i + .15, -.2, i + .3, .02); x.lineTo(1.2, l + 1.4); x.lineTo(-1.2, l + 1.4); x.fill(); band(-.3, w, 'dots'); });   // stained fingertips
    towards(x, b, d, (l) => { band(l * .56, w, 'lines'); band(l * .3, w, 'leaves'); band(l * .2, w, 'lines'); if (l > 2.2) band(l * .08, w, 'dots'); });
    if (f === 'index-finger') towards(x, a, b, (l) => { vine([[0, l * .22], [.16, l * .4], [-.14, l * .56], [.1, l * .72], [0, l * .9]], .5); });
    else if (f === 'middle-finger' || f === 'pinky-finger') towards(x, a, b, (l) => { band(l * .82, w, 'scallop'); band(l * .74, w, 'lines'); band(l * .6, w, f === 'middle-finger' ? 'net' : 'leaves'); band(l * .55, w, 'lines'); });
    else if (thumb) towards(x, a, b, (l) => { vine([[0, l * .2], [.2, l * .5], [0, l * .95]], .5); });       // the ring finger stays bare here: that place is for the ring
  });
  const k = (f) => bone(J, f, 'phalanx-proximal'), m = k('middle-finger'), r = k('ring-finger'), i1 = k('index-finger'), pk = k('pinky-finger'), w = J.wrist, cx = (m.x + r.x) / 2 + .35, cy = -.5, big = 2.55;
  mandala(cx, cy, big, .13);
  for (const q of [m, r, pk]) { const s = [cx + (q.x - cx) * .55, cy + big + (q === pk ? -.75 : .02)]; line(.03, () => { x.moveTo(...s); x.quadraticCurveTo(q.x, (s[1] + q.y) / 2, q.x, q.y + .25); }); for (let j = 1; j < 6; j++) dot(s[0] + (q.x - s[0]) * j / 6, s[1] + (q.y + .25 - s[1]) * j / 6, .055); x.save(); x.translate(q.x, q.y + .3); spin(6, 0, () => { x.beginPath(); petal(.34, .1); x.fill(); }); x.restore(); }
  vine([[cx + big * .92, cy + .55], [i1.x - .35, cy + 1.6], [i1.x + .2, i1.y - 1], [i1.x - .1, i1.y + .2], [i1.x, i1.y + .95]], .55); vine([[cx + big * .98, cy - .1], [2.3, -1.1], [3, -.7]], .5);
  vine([[cx - big * .9, cy + .9], [pk.x - .1, pk.y - 1], [pk.x - .15, pk.y - .1]], .42); vine([[cx - big * .8, cy - 1.5], [cx - 1.3, -3.1], [cx - .3, -3.45]], .42); vine([[cx + big * .85, cy - 1.4], [cx + 1.6, -3], [cx + .5, -3.45]], .42);
  for (const [px, py, s] of [[i1.x - .75, i1.y + .1, .45], [(m.x + r.x) / 2, m.y + .2, .3], [i1.x + .75, -.2, .42]]) { x.save(); x.translate(px, py); spin(8, 0, () => { x.beginPath(); petal(s, s * .3); x.fill(); }); x.restore(); }
  x.save(); x.translate(w.x + .05, 0); const W = 3.1; for (const [y, kind] of [[-3.75, 'leaves'], [-3.88, 'lines'], [-4.2, 'dots'], [-4.95, 'net'], [-5.08, 'lines'], [-5.45, 'scallop'], [-5.6, 'lines'], [-5.95, 'dots'], [-6.6, 'leaves'], [-6.75, 'lines']]) band(y, W, kind); x.restore();

  const o = canvas.getContext('2d'); o.save(); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'multiply'; o.globalAlpha = .3; o.filter = 'blur(5px)'; o.drawImage(c, 0, 0); o.filter = 'none'; o.globalCompositeOperation = 'source-over'; o.globalAlpha = .93; o.drawImage(c, 0, 0); o.restore();
  inCm(o, A); nails(o, J, (f, y, w2, h) => { nailPath(o, y, w2, h); o.fillStyle = '#a65a3e'; o.fill(); o.save(); o.clip(); o.fillStyle = 'rgba(255,225,210,.28)'; o.fillRect(-w2 * .55, y - h, w2 * .35, h * 2); o.restore(); });
}

export function jaali() {                                  // eight-pointed stars and crosses, as light
  const n = 1024, [c, x] = make(n, n), s = n / 13; x.fillStyle = '#77746a'; x.fillRect(0, 0, n, n); x.filter = 'blur(2.5px)'; x.fillStyle = '#fff';
  const star = (px, py, r) => { x.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + Math.PI / 8 * 0, q = i % 2 ? r * .765 : r; x[i ? 'lineTo' : 'moveTo'](px + Math.cos(a) * q, py + Math.sin(a) * q); } x.closePath(); x.fill(); };
  for (let i = -1; i < 15; i++) for (let j = -1; j < 15; j++) { star(i * s, j * s, s * .455); x.save(); x.translate((i + .5) * s, (j + .5) * s); x.beginPath(); const a = s * .36, b = s * .085; for (let k = 0; k < 4; k++) { x.lineTo(b, b); x.lineTo(a * .72, b * 1.25); x.lineTo(a, 0); x.lineTo(a * .72, -b * 1.25); x.rotate(-Math.PI / 2); } x.closePath(); x.fill(); x.restore(); }
  return c;
}
export function dial() {
  const n = 512, [c, x] = make(n, n), h = n / 2, g = x.createRadialGradient(h * .8, h * .7, 10, h, h, h); g.addColorStop(0, '#5d7a4c'); g.addColorStop(1, '#22361c'); x.fillStyle = g; x.fillRect(0, 0, n, n); x.translate(h, h);
  for (let i = 0; i < 60; i++) { x.save(); x.rotate(i / 60 * TAU); x.fillStyle = '#eef1ee'; if (i % 5) x.fillRect(-1.2, -h * .93, 2.4, 11); else x.fillRect(i % 15 ? -5 : -8, -h * .9, i % 15 ? 10 : 16, 48); x.restore(); }
  x.beginPath(); x.arc(0, h * .42, 50, 0, TAU); x.fillStyle = '#101a2c'; x.fill(); x.lineWidth = 3; x.strokeStyle = '#dfe4e0'; x.stroke(); x.beginPath(); x.arc(-4, h * .42, 28, 0, TAU); x.fillStyle = '#f0ead2'; x.fill(); x.beginPath(); x.arc(9, h * .42 - 5, 25, 0, TAU); x.fillStyle = '#101a2c'; x.fill(); return c;      // a crescent moon phase
}
export function brocade(base, accent, motif) {
  const n = 512, [c, x] = make(n, n); x.fillStyle = base; x.fillRect(0, 0, n, n); x.globalAlpha = .06; for (let i = 0; i < n; i += 3) { x.fillStyle = i % 2 ? '#fff' : '#000'; x.fillRect(i, 0, 1, n); x.fillRect(0, i, n, 1); } x.globalAlpha = 1; x.fillStyle = x.strokeStyle = accent;
  const bloom = (px, py, r, k) => { x.save(); x.translate(px, py); for (let i = 0; i < k; i++) { x.rotate(TAU / k); x.beginPath(); x.moveTo(0, r * .15); x.quadraticCurveTo(r * .42, r * .6, 0, r); x.quadraticCurveTo(-r * .42, r * .6, 0, r * .15); x.fill(); } x.beginPath(); x.arc(0, 0, r * .13, 0, TAU); x.fill(); x.restore(); };
  if (motif === 'band') for (let i = 0; i < 4; i++) { bloom(64 + i * 128, 256, 88, 8); bloom(i * 128, 256, 34, 4); bloom(i * 128, 90, 34, 6); bloom(i * 128, 422, 34, 6); }
  else for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1], [.5, .5]]) { bloom(i * n, j * n, 62, 8); bloom((i + .5) * n, j * n, 26, 6); bloom(i * n, (j + .5) * n, 26, 6); } return c;
}
