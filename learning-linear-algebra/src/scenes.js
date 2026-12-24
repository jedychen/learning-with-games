/* Scenes: the moving picture beside every real-life story.
   A story has four paragraphs; a scene has four beats, one for each paragraph, and follows the text.
   A scene is { act: [[key, [English, 中文]]], on: { key: [beats] }, drag: true, tip: [English, 中文], th: [beat, seconds], draw(k, b, t, S) }:
     on  the beats in which a button changes the picture; the button is shown only there (not given: all four).
         For a scene with drag, on.drag lists the beats in which the pointer does something.
         scripts/check-scenes.js presses everything and fails when this list is wrong.
     k   the drawing kit below (k.c is the canvas context, k.P the colours of the page)
     b   the beat, 0 to 3;  t  seconds since the beat began
     S   what the scene remembers: S.fresh (first frame of a beat), S.dt, S.now, S.fire (a button pressed this frame),
         S.n[key] (how often a button was pressed), S.px, S.py (the pointer, in scene units), S.tap ([x, y] on the frame of a tap), S.live (seconds since the pointer last moved)
   The picture is 640 by 460 units whatever the size on the page. */
(function (root) {
'use strict';
const W = 640, H = 460, TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, f) => a + (b - a) * f, ease = f => { f = clamp(f); return f * f * (3 - 2 * f); };
const seg = (t, a, b) => clamp((t - a) / (b - a));
const rnd = s => { let x = (s >>> 0) || 1; return () => (x = (x * 1664525 + 1013904223) >>> 0) / 4294967296; };
const hex = c => { const m = /^#?([0-9a-f]{6})$/i.exec((c || '').trim()), n = m ? parseInt(m[1], 16) : 0x888888; return [n >> 16, n >> 8 & 255, n & 255]; };
const rgb = a => `rgb(${a.map(x => Math.round(clamp(x, 0, 255))).join(',')})`;
const mix = (c1, c2, f) => { const a = hex(c1), b = hex(c2); return rgb(a.map((x, i) => lerp(x, b[i], clamp(f)))); };
const fmt = (x, d = 2) => { const p = 10 ** d, r = Math.round(x * p) / p; return (r === 0 ? 0 : r).toString().replace('-', '−'); };
const rot = a => [[Math.cos(a), -Math.sin(a)], [Math.sin(a), Math.cos(a)]], I2 = [[1, 0], [0, 1]];
const mm = (A, B) => [[A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]], [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]]];
const ap = (m, p) => [m[0][0] * p[0] + m[0][1] * p[1], m[1][0] * p[0] + m[1][1] * p[1]];
const det = m => m[0][0] * m[1][1] - m[0][1] * m[1][0], mlerp = (A, B, f) => A.map((r, i) => r.map((x, j) => lerp(x, B[i][j], f)));
const ring = (cx, cy, r, n = 20) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos(i / n * TAU), cy + r * Math.sin(i / n * TAU)]);

const DEF = { ink: '#1B2547', paper: '#FDFEFF', mut: '#55607F', line: '#C3D2EA', soft: '#EDF2FB', grid: '#DAE5F6', axis: '#94A9CF', i: '#E0492B', j: '#0B9480', u: '#2F5FE0', v: '#8A3FD1', t: '#B97E00', y: '#FFD84D', g: '#8D99B3', hi: '#FFF2B3', good: '#0A7F58', bad: '#C8322F' };
const VARS = { ink: '--ink', paper: '--paper', mut: '--mut', line: '--line', soft: '--soft', grid: '--grid', axis: '--axis', i: '--ci', j: '--cj', u: '--cu', v: '--cv', t: '--ct', y: '--cy', g: '--cg', hi: '--hi', good: '--good', bad: '--bad' };
function pal(el) { const P = { ...DEF }; if (typeof getComputedStyle === 'undefined' || !el) return P; const cs = getComputedStyle(el); for (const [k, v] of Object.entries(VARS)) { const x = cs.getPropertyValue(v).trim(); if (/^#[0-9a-f]{6}$/i.test(x)) P[k] = x; } return P; }

/* ---------- the drawing kit ---------- */
function kit(c, P, lang, font) { const k = { c, P, W, H, lang, T: p => (Array.isArray(p) ? p[lang] : String(p)) };
  k.clear = () => { c.fillStyle = P.paper; c.fillRect(0, 0, W, H); c.beginPath(); for (let x = 0; x <= W; x += 32) { c.moveTo(x, 0); c.lineTo(x, H); } for (let y = 12; y <= H; y += 32) { c.moveTo(0, y); c.lineTo(W, y); } c.strokeStyle = P.grid; c.lineWidth = 1; c.stroke(); };
  k.line = (x1, y1, x2, y2, col = P.ink, w = 2, dash) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.setLineDash(dash || []); c.stroke(); c.setLineDash([]); };
  k.circle = (x, y, r, fill, stroke, lw = 2) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } };
  k.rect = (x, y, w, h, fill, stroke, r = 0, lw = 2) => { c.beginPath(); if (r && c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); } };
  k.poly = (pts, fill, stroke, lw = 2, open) => { if (!pts.length) return; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); if (!open) c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); } };
  /* on a narrow screen the small labels are drawn a little larger, so they can still be read */
  const fz = z => (font.small && z < 16 ? z + (16 - z) * .5 : z);
  k.text = (s, x, y, o = {}) => { s = k.T(s); c.font = `${o.w || 600} ${fz(o.size || 15)}px ${o.mono ? font.mono : font.sans}`; c.textAlign = o.align || 'left'; c.textBaseline = o.base || 'alphabetic'; if (o.halo) { c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = P.paper; c.strokeText(s, x, y); } c.fillStyle = o.col || P.ink; c.fillText(s, x, y); };
  k.width = (s, o = {}) => { c.font = `${o.w || 600} ${fz(o.size || 15)}px ${o.mono ? font.mono : font.sans}`; return c.measureText(k.T(s)).width || 0; };
  /* a headline for the beat, top left */
  k.cap = (s, o = {}) => k.text(s, o.x == null ? 22 : o.x, o.y || 34, { size: 17, w: 700, halo: true, ...o });
  k.note = (s, x, y, o = {}) => k.text(s, x, y, { size: 14, col: P.mut, halo: true, ...o });
  /* a small label on a coloured pill */
  k.tag = (s, x, y, col = P.ink, o = {}) => { const w = k.width(s, { size: 13, w: 700 }) + 16, x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x; k.rect(x0, y - 16, w, 22, col, null, 11); k.text(s, x0 + 8, y, { size: 13, w: 700, col: o.ink || P.paper }); return w; };
  k.arrow = (x1, y1, x2, y2, col = P.ink, w = 5, o = {}) => { const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy); if (d < 2.5) { k.circle(x2, y2, w * .7, col); return; } const ux = dx / d, uy = dy / d, h = Math.min(w * 3.2, d * .62), bx = x2 - ux * h, by = y2 - uy * h, hw = h * .5;
    k.line(x1, y1, bx, by, col, w, o.dash); c.beginPath(); c.moveTo(x2, y2); c.lineTo(bx - uy * hw, by + ux * hw); c.lineTo(bx + uy * hw, by - ux * hw); c.closePath(); c.fillStyle = col; c.fill();
    /* the label sits past the tip, or beside the middle when o.side is 1 or −1, and is lined up so that it grows away from the arrow */
    if (o.lab) { const side = o.side || 0, nx = side ? -uy * side : ux, ny = side ? ux * side : uy, lx = (side ? (x1 + x2) / 2 : x2) + nx * 14, ly = (side ? (y1 + y2) / 2 : y2) + ny * 14; k.text(o.lab, lx, ly + 5, { col, align: nx > .35 ? 'left' : nx < -.35 ? 'right' : 'center', size: o.size || 14, w: 700, halo: true }); } };
  /* a 2 by 2 matrix with its brackets; the first column in red and the second in green, like î and ĵ everywhere else */
  k.mat = (x, y, m, o = {}) => { const s = o.s || 1, str = m.map(r => r.map(v => (typeof v === 'string' ? v : fmt(v, o.d == null ? 2 : o.d)))), cw = (o.cw || Math.max(72, Math.max(...str.flat().map(v => v.length)) * 11.6 + 14)) * s, rh = 30 * s, w = cw * m[0].length + 14 * s, h = rh * m.length + 8 * s, cols = o.cols || [P.i, P.j, P.u];
    c.strokeStyle = P.ink; c.lineWidth = 2.5 * s; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x + 8 * s, y); c.lineTo(x, y); c.lineTo(x, y + h); c.lineTo(x + 8 * s, y + h); c.moveTo(x + w - 8 * s, y); c.lineTo(x + w, y); c.lineTo(x + w, y + h); c.lineTo(x + w - 8 * s, y + h); c.stroke();
    str.forEach((r, i) => r.forEach((v, j) => k.text(v, x + 7 * s + cw * (j + .5), y + 4 * s + rh * (i + .5), { size: 19 * s, mono: true, w: 700, align: 'center', base: 'middle', col: o.plain ? P.ink : cols[j] || P.ink }))); return w; };
  /* a meter: a bar from 0 to 1 */
  k.bar = (x, y, w, h, f, col = P.u, back = P.soft) => { k.rect(x, y, w, h, back, P.line, h / 2, 1.5); if (f > .005) k.rect(x, y, Math.max(h, w * clamp(f)), h, col, null, h / 2); };
  /* from maths (x to the right, y up, in steps of u) to the picture, through a matrix */
  k.map = (m, cx, cy, u) => p => [cx + u * (m[0][0] * p[0] + m[0][1] * p[1]), cy - u * (m[1][0] * p[0] + m[1][1] * p[1])];
  k.tick = (x, y, ok, s = 1) => { k.circle(x, y, 13 * s, ok ? P.good : P.bad); c.strokeStyle = P.paper; c.lineWidth = 3 * s; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); if (ok) { c.moveTo(x - 6 * s, y); c.lineTo(x - 1.5 * s, y + 5 * s); c.lineTo(x + 6.5 * s, y - 5 * s); } else { c.moveTo(x - 5 * s, y - 5 * s); c.lineTo(x + 5 * s, y + 5 * s); c.moveTo(x + 5 * s, y - 5 * s); c.lineTo(x - 5 * s, y + 5 * s); } c.stroke(); };
  return k; }

/* ---------- pictures that several scenes share ---------- */
/* a small photo in the square from −1 to 1: sky, sun top left, a hill, a red house on the right. f turns maths into picture points. */
function photo(k, f, o = {}) { const P = k.P, q = pts => pts.map(f), sky = mix(P.u, P.paper, .74);
  k.poly(q([[-1, -1], [1, -1], [1, 1], [-1, 1]]), sky); k.poly(q(ring(-.52, .58, .22)), P.y, P.ink, 1.5); k.poly(q([[-.95, -.45], [-.25, .4], [.35, -.45]]), mix(P.ink, P.paper, .52), P.ink, 1.5);
  k.poly(q([[-1, -1], [1, -1], [1, -.45], [-1, -.45]]), mix(P.j, P.paper, .5)); k.poly(q([[.38, -.45], [.38, -.02], [.6, .2], [.82, -.02], [.82, -.45]]), P.i, P.ink, 1.5); k.poly(q([[.54, -.45], [.54, -.2], [.66, -.2], [.66, -.45]]), P.paper, P.ink, 1.2);
  if (o.grid) for (let i = 1; i < o.grid; i++) { const v = -1 + 2 * i / o.grid, a = f([v, -1]), b = f([v, 1]), a2 = f([-1, v]), b2 = f([1, v]); k.line(a[0], a[1], b[0], b[1], P.paper, .8); k.line(a2[0], a2[1], b2[0], b2[1], P.paper, .8); }
  k.poly(q([[-1, -1], [1, -1], [1, 1], [-1, 1]]), null, P.ink, o.lw || 2.5); }
/* the colour of that photo at a point, for pictures made of large pixels */
function photoAt(P, x, y) { if (Math.hypot(x + .52, y - .58) < .22) return P.y; if (x > .38 && x < .82 && y > -.45 && (y < -.02 || y < .2 - Math.abs(x - .6))) return x > .54 && x < .66 && y < -.2 ? P.paper : P.i; if (y < -.45) return mix(P.j, P.paper, .5); if (y < .4 && y > -.45 && x > -.95 + (y + .45) * .7 / .85 && x < .35 - (y + .45) * .6 / .85) return mix(P.ink, P.paper, .52); return mix(P.u, P.paper, .74); }
/* a block letter R in the box 0 to 1 across and 0 to 1.4 up: the outline, then the hole */
const R_OUT = [[0, 0], [0, 1.4], [.6, 1.4], [.9, 1.2], [.9, .85], [.65, .65], [.95, 0], [.68, 0], [.42, .6], [.25, .6], [.25, 0]], R_IN = [[.25, .82], [.25, 1.18], [.55, 1.18], [.65, 1.1], [.65, .92], [.55, .82]];
function letterR(k, f, fill, stroke, lw = 2.5) { const c = k.c, a = R_OUT.map(f), b = R_IN.map(f); c.beginPath(); a.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); b.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath();
  if (fill) { c.fillStyle = fill; c.fill('evenodd'); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); } }

/* ---------- the list of scenes ---------- */
const SC = {};
const add = (id, sc) => { SC[id] = sc; };
/* is this button (or 'drag') of use in this beat? */
const shown = (sc, key, b) => !sc.on || !sc.on[key] || sc.on[key].includes(b);

/* a fresh memory for a scene */
const mem = () => ({ now: 0, dt: 0, t: 0, b: -1, fresh: true, fire: null, n: {}, px: null, py: null, tap: null, live: 1e9, down: false });
/* draws one frame; returns nothing */
function frame(k, sc, b, S, dt) { S.dt = dt; S.now += dt; S.fresh = S.b !== b; if (S.fresh) S.t = 0; else S.t += dt; S.live += dt; k.clear(); sc.draw(k, b, S.t, S); S.b = b; S.fire = null; S.tap = null; }

/* Puts a live scene on a canvas. Returns { beat(n), act(key), stop() }. */
function mount(cv, id, lang, o = {}) { const sc = SC[id]; if (!sc || !cv.getContext) return null; const c = cv.getContext('2d'), cs = getComputedStyle(cv), font = { sans: cs.getPropertyValue('--sans').trim() || 'sans-serif', mono: cs.getPropertyValue('--mono').trim() || 'monospace' };
  let k = kit(c, pal(cv), lang, font), b = 0, last = 0, raf = 0, dead = false, wake = 0; const S = mem();
  const size = () => { const w = cv.clientWidth || 640, r = Math.min(2, root.devicePixelRatio || 1); font.small = w < 480; if (cv.width !== Math.round(w * r)) { cv.width = Math.round(w * r); cv.height = Math.round(w * r * H / W); } c.setTransform(cv.width / W, 0, 0, cv.width / W, 0, 0); };
  const tick = ts => { raf = 0; if (dead) return; if (!cv.isConnected) { dead = true; return; } const dt = last ? Math.min(.05, (ts - last) / 1000) : 1 / 60; last = ts; size(); frame(k, sc, b, S, dt); if (!o.calm || S.now < wake) raf = requestAnimationFrame(tick); else last = 0; };
  /* with reduced motion the picture moves for a few seconds after each page turn or touch, then rests */
  const go = () => { wake = S.now + 5; if (!raf && !dead) raf = requestAnimationFrame(tick); };
  const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
  cv.addEventListener('pointerdown', e => { const p = at(e); S.px = p[0]; S.py = p[1]; S.tap = p; S.down = true; S.live = 0; if (sc.drag) { try { cv.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } e.preventDefault(); } else if (sc.act && shown(sc, sc.act[0][0], b)) api.act(sc.act[0][0]); go(); });
  cv.addEventListener('pointermove', e => { if (!sc.drag || (e.pointerType !== 'mouse' && !S.down)) return; const p = at(e); S.px = p[0]; S.py = p[1]; S.live = 0; go(); });
  const up = () => { S.down = false; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', () => { if (!S.down) S.live = Math.max(S.live, 1.2); });
  if (sc.drag) cv.style.touchAction = 'none';
  const api = { beat: n => { b = clamp(n, 0, 3); go(); }, act: key => { S.fire = key; S.n[key] = (S.n[key] || 0) + 1; if (o.onAct) o.onAct(key); go(); }, stop: () => { dead = true; if (raf) cancelAnimationFrame(raf); }, repaint: () => { k = kit(c, pal(cv), lang, font); go(); } };
  go(); return api; }

/* One frame of a scene as a still picture: for the cards. o.beat and o.sec pick another moment, o.loud keeps the captions (used when checking the scenes). */
function still(cv, id, lang, o = {}) { const sc = SC[id]; if (!sc || !cv.getContext) return; const c = cv.getContext('2d'), cs = getComputedStyle(cv), font = { sans: cs.getPropertyValue('--sans').trim() || 'sans-serif', mono: cs.getPropertyValue('--mono').trim() || 'monospace' }; font.small = !!o.small;
  const w = cv.clientWidth || 240, r = Math.min(2, root.devicePixelRatio || 1); cv.width = Math.round(w * r); cv.height = Math.round(w * r * H / W); c.setTransform(cv.width / W, 0, 0, cv.width / W, 0, 0);
  const k = kit(c, pal(cv), lang, font), S = mem(), th = sc.th || [1, 1.5], b = o.beat == null ? th[0] : o.beat, sec = o.sec == null ? th[1] : o.sec; if (!o.loud) k.cap = k.note = () => {}; /* too small to read on a card */ for (let i = 0, n = Math.round(sec * 20); i <= n; i++) frame(k, sc, b, S, .05); }

root.SCENES = { add, shown, mount, still, list: SC, kit, mem, frame, W, H, h: { W, H, TAU, clamp, lerp, ease, seg, rnd, mix, fmt, rot, mm, ap, det, mlerp, I2, ring, photo, photoAt, letterR, R_OUT, R_IN } };
if (typeof module !== 'undefined') module.exports = root.SCENES;
})(typeof globalThis !== 'undefined' ? globalThis : this);
