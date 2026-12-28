/* The invented brands. Every mark here is drawn from a construction (circles, straight lines and one width), as true outlines, and every wordmark is an outline
   of an open-licence typeface, spaced by hand (words.js). None of them is, or stands for, a real company.

   BR.T[id]           a brand: { id, n: name, zh: its Chinese name if it has one, kind: [en, zh], idea: [en, zh], tag: [en, zh], c: { main, deep, tint, second, ink, paper }, face, wt, sym: [paths], box, sw, sg }
   BR.sym(b, x, y, s, o)       the symbol in a box s by s (its drawing board is 100 by 100). o = { c: one colour | [colour for each part], op, rot }
   BR.fit(b, x, y, w, h, o)    the symbol scaled so its own outline fills the box w by h, centred
   BR.word(b, x, y, cap, o)    the wordmark: x left edge, y baseline, cap = height of a capital. o = { c, track (extra space, in hundredths of the cap height), a: 'middle' | 'end' }
   BR.wordW(b, cap, o)         its width
   BR.lock(b, x, y, h, o)      symbol and name together, h = height of the symbol, (x, y) = top left. o = { lay: 'h' | 'v', c, cw, gap, cap }     BR.lockSize(b, h, o) gives [w, h]
   BR.build(b, x, y, s, o)     the construction lines the symbol is drawn on, to lay over it
   BR.pattern(b, x, y, w, h, o)   the brand's own pattern, filling a box. o = { a: ink, bg, s: size of one unit }
   BR.flat(d)                  a path as lists of points (used to measure and to export)     BR.bounds([d, ...])  its outline box
   b may be a brand or its id. */
(function (root) {
'use strict';
const C = root.MYM || require('./core.js'), D = root.DRAW || require('./draw.js'), W = root.WORDS || require('./words.js');
const BR = { T: {}, ORDER: [] }, f = v => +(+v).toFixed(2), rad = a => a * Math.PI / 180;
const P = (...a) => a.map(x => Array.isArray(x) ? x.map(f).join(' ') : typeof x === 'number' ? f(x) : x).join(' ');
const disc = (x, y, r, cw = 1) => P('M', [x - r, y], 'A', r, r, 0, 1, cw, [x + r, y], 'A', r, r, 0, 1, cw, [x - r, y], 'Z');
/* where two circles cross */
const cross = (x0, y0, r0, x1, y1, r1) => { const d = Math.hypot(x1 - x0, y1 - y0), a = (r0 * r0 - r1 * r1 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, r0 * r0 - a * a)), mx = x0 + a * (x1 - x0) / d, my = y0 + a * (y1 - y0) / d; return [[mx + h * (y1 - y0) / d, my - h * (x1 - x0) / d], [mx - h * (y1 - y0) / d, my + h * (x1 - x0) / d]]; };
/* a line moved sideways by d, its corners kept sharp */
const off = (pts, d) => pts.map((p, i) => { const a = pts[i - 1], b = pts[i + 1], n = (u, v) => { const x = v[0] - u[0], y = v[1] - u[1], l = Math.hypot(x, y); return [-y / l, x / l]; }; if (!a || !b) { const q = a ? n(a, p) : n(p, b); return [p[0] + q[0] * d, p[1] + q[1] * d]; } const q = n(a, p), r = n(p, b), mx = q[0] + r[0], my = q[1] + r[1], l = mx * q[0] + my * q[1]; return [p[0] + mx * d / l, p[1] + my * d / l]; });
BR.geo = { P, disc, cross, off, rad };

/* ---------- paths as points ---------- */
const arcPts = (x1, y1, rx, ry, phi, fa, fs, x2, y2, n) => { const s = Math.sin(rad(phi)), c = Math.cos(rad(phi)), dx = (x1 - x2) / 2, dy = (y1 - y2) / 2, x = c * dx + s * dy, y = -s * dx + c * dy; rx = Math.abs(rx); ry = Math.abs(ry); const la = x * x / (rx * rx) + y * y / (ry * ry); if (la > 1) { rx *= Math.sqrt(la); ry *= Math.sqrt(la); }
  const q = Math.max(0, (rx * rx * ry * ry - rx * rx * y * y - ry * ry * x * x) / (rx * rx * y * y + ry * ry * x * x)), k = (fa === fs ? -1 : 1) * Math.sqrt(q), cx = k * rx * y / ry, cy = -k * ry * x / rx, X = c * cx - s * cy + (x1 + x2) / 2, Y = s * cx + c * cy + (y1 + y2) / 2, t0 = Math.atan2((y - cy) / ry, (x - cx) / rx); let dt = Math.atan2((-y - cy) / ry, (-x - cx) / rx) - t0; if (!fs && dt > 0) dt -= 2 * Math.PI; if (fs && dt < 0) dt += 2 * Math.PI;
  const m = Math.max(2, Math.ceil(n * Math.abs(dt) / Math.PI)); return Array.from({ length: m }, (_, i) => { const t = t0 + dt * (i + 1) / m; return [X + rx * Math.cos(t) * c - ry * Math.sin(t) * s, Y + rx * Math.cos(t) * s + ry * Math.sin(t) * c]; }); };
BR.flat = (d, n = 24) => { const out = [], tk = String(d).match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g) || []; let i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0, cur = null, last = null; const N = () => +tk[i++], quad = (a, b, p, q) => { const m = Math.max(4, n >> 1); for (let k = 1; k <= m; k++) { const t = k / m; cur.push([(1 - t) ** 2 * x + 2 * t * (1 - t) * a + t * t * p, (1 - t) ** 2 * y + 2 * t * (1 - t) * b + t * t * q]); } last = ['Q', a, b]; x = p; y = q; }, cube = (a, b, c, e, p, q) => { for (let k = 1; k <= n; k++) { const t = k / n, s = 1 - t; cur.push([s ** 3 * x + 3 * s * s * t * a + 3 * s * t * t * c + t ** 3 * p, s ** 3 * y + 3 * s * s * t * b + 3 * s * t * t * e + t ** 3 * q]); } last = ['C', c, e]; x = p; y = q; };
  while (i < tk.length) { if (/[a-zA-Z]/.test(tk[i])) cmd = tk[i++]; const R = cmd === cmd.toLowerCase(), u = cmd.toUpperCase(), ox = R ? x : 0, oy = R ? y : 0;
    if (u === 'Z') { x = sx; y = sy; cur = null; continue; }
    if (u === 'M') { x = ox + N(); y = oy + N(); sx = x; sy = y; cur = [[x, y]]; out.push(cur); cmd = R ? 'l' : 'L'; continue; }
    if (!cur) { cur = [[x, y]]; out.push(cur); }
    if (u === 'L') { x = ox + N(); y = oy + N(); cur.push([x, y]); } else if (u === 'H') { x = ox + N(); cur.push([x, y]); } else if (u === 'V') { y = oy + N(); cur.push([x, y]); }
    else if (u === 'Q') quad(ox + N(), oy + N(), ox + N(), oy + N());
    else if (u === 'T') { const [a, b] = last && last[0] === 'Q' ? [2 * x - last[1], 2 * y - last[2]] : [x, y]; quad(a, b, ox + N(), oy + N()); }
    else if (u === 'C') cube(ox + N(), oy + N(), ox + N(), oy + N(), ox + N(), oy + N());
    else if (u === 'S') { const [a, b] = last && last[0] === 'C' ? [2 * x - last[1], 2 * y - last[2]] : [x, y]; cube(a, b, ox + N(), oy + N(), ox + N(), oy + N()); }
    else if (u === 'A') { const rx = N(), ry = N(), ph = N(), fa = N(), fs = N(), p = ox + N(), q = oy + N(); cur.push(...arcPts(x, y, rx, ry, ph, fa, fs, p, q, n)); x = p; y = q; }
    else throw new Error('path command ' + cmd);
    if (!'QTCS'.includes(u)) last = null; }
  return out; };
BR.bounds = ds => { let a = Infinity, b = Infinity, c = -Infinity, e = -Infinity; for (const d of ds) for (const l of BR.flat(d)) for (const [x, y] of l) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); e = Math.max(e, y); } return [f(a), f(b), f(c), f(e)]; };

/* ---------- the marks ---------- each returns { sym: [paths], build: guide lines on the 100 board }.  sw = its thinnest stroke, sg = its thinnest gap, in hundredths of the board */
const G = { c: (x, y, r) => ['c', x, y, r], l: (a, b, c, d) => ['l', a, b, c, d], r: (x, y, w, h) => ['r', x, y, w, h] };
const add = (id, n, o) => { BR.ORDER.push(id); const b = BR.T[id] = { id, n, ...o }; b.box = b.sym ? BR.bounds(b.sym) : null; b.w = W[id] || null; return b; };

/* Morrowleaf, a tea house: two leaves and a bud, the part of the plant that is picked by hand. Three arcs of one circle. */
{ const R = 42, cy = 47, hh = 42, hw = 17, r = (hh * hh + hw * hw) / (2 * hw), by = 47, g = 5, bx = 50 + hw - r, q = cross(100 - bx, by, r + g, 50, cy, R).sort((a, b) => b[1] - a[1])[0], xr = 100 - bx - (r + g);
  add('morrowleaf', 'Morrowleaf', { kind: ['tea house', '茶馆'], idea: ['Two leaves and a bud: the part of the plant that is picked by hand.', '两叶一芽：采茶时用手摘下的那一小截。'], tag: ['Tea, slowly', '慢慢喝茶'],
    c: { main: '#0B6E4F', deep: '#073F2E', tint: '#DCE9DF', second: '#D8A13A', ink: '#14201B', paper: '#F6F4EC' }, face: 'geo', wt: 500, sw: 6, sg: 5,
    sym: [P('M', [50, by - hh], 'A', r, r, 0, 0, 1, [50, by + hh], 'A', r, r, 0, 0, 1, [50, by - hh], 'Z'), P('M', [50 - R, cy], 'L', [xr, cy], 'A', r + g, r + g, 0, 0, 0, q, 'A', R, R, 0, 0, 1, [50 - R, cy], 'Z'), P('M', [50 + R, cy], 'L', [100 - xr, cy], 'A', r + g, r + g, 0, 0, 1, [100 - q[0], q[1]], 'A', R, R, 0, 0, 0, [50 + R, cy], 'Z')],
    build: [G.c(bx, by, r), G.c(100 - bx, by, r), G.c(50, cy, R), G.l(0, cy, 100, cy), G.l(50, 0, 50, 100)] }); }

/* Pedalo, bicycle hire: p and d on one stem, two pedals half a turn apart */
add('pedalo', 'pedalo', { kind: ['bicycle hire', '单车租赁'], idea: ['A p and a d share one stem, like two pedals on one crank. Turned half round it is the same.', '字母 p 和 d 共用一竖，像一根曲柄两头的脚踏。转半圈，图形不变。'], tag: ['Half a turn from anywhere', '转半圈，就到了'],
  c: { main: '#E0431B', deep: '#7D1F08', tint: '#FBE3D8', second: '#1C3A5E', ink: '#1A1614', paper: '#FFF9F3' }, face: 'geo', wt: 700, sw: 15, sg: 20,
  sym: [P('M', [41.5, 4], 'L', [66, 4], 'A', 25, 25, 0, 0, 1, [66, 54], 'L', [58.5, 54], 'L', [58.5, 96], 'L', [34, 96], 'A', 25, 25, 0, 0, 1, [34, 46], 'L', [41.5, 46], 'Z') + disc(66, 29, 10, 0) + disc(34, 71, 10, 0)],
  build: [G.c(66, 29, 25), G.c(66, 29, 10), G.c(34, 71, 25), G.c(34, 71, 10), G.l(41.5, 0, 41.5, 100), G.l(58.5, 0, 58.5, 100), G.l(34, 71, 66, 29)] });

/* Tidewell, a swimming club: a disc of water, each line of the tide fuller than the last */
{ const R = 46, a = 5, wave = x => a * Math.sin((x - 50) / 92 * Math.PI * 3), band = (y0, y1) => { const N = 96, up = [], dn = []; for (let i = 0; i <= N; i++) { const x = 50 - R * Math.cos(Math.PI * i / N), s = Math.sqrt(Math.max(0, R * R - (x - 50) ** 2)), t = Math.max(50 - s, y0 + wave(x)), b = Math.min(50 + s, y1 + wave(x)); if (b > t + .01) { up.push([x, t]); dn.unshift([x, b]); } } return 'M' + [...up, ...dn].map(p => p.map(f).join(' ')).join('L') + 'Z'; };
  add('tidewell', 'Tidewell', { kind: ['swimming club', '游泳俱乐部'], idea: ['The tide comes in: five lines of water, each fuller than the last, in one disc.', '涨潮：一个圆里五道水纹，一道比一道厚。'], tag: ['Swim before breakfast', '早饭前，先游一圈'],
    c: { main: '#0B6E8F', deep: '#06384A', tint: '#D9EBF0', second: '#F0B429', ink: '#0E1C22', paper: '#F4F9FA' }, face: 'hum', wt: 600, sw: 3.5, sg: 5.5, sym: [band(14, 18), band(24, 30), band(36, 44.5), band(50.5, 62.5), band(68.5, 130)], build: [G.c(50, 50, 46), ...[14, 24, 36, 50.5, 68.5].map(y => G.l(0, y, 100, y))] }); }

/* Halden, a mountain hut association: an H whose two notches are a peak and its reflection */
add('halden', 'Halden', { kind: ['mountain huts', '山间小屋'], idea: ['The white inside the H is a valley above and a peak below.', 'H 中间的白，上面是山谷，下面是山峰。'], tag: ['A bed at 2,400 metres', '海拔 2400 米的一张床'],
  c: { main: '#1F3A93', deep: '#101F52', tint: '#DEE4F4', second: '#E8563A', ink: '#12151F', paper: '#F6F7FB' }, face: 'grot', wt: 680, sw: 14, sg: 22,
  sym: ['M6 6H28L50 43L72 6H94V94H72L50 57L28 94H6Z'], build: [G.r(6, 6, 88, 88), G.l(28, 6, 72, 80), G.l(72, 6, 28, 80), G.l(28, 94, 72, 20), G.l(72, 94, 28, 20), G.l(0, 50, 100, 50)] });

/* Lumby, wooden toys: a bear cut from one block */
add('lumby', 'lumby', { kind: ['wooden toys', '木制玩具'], idea: ['A bear cut from one block with one arch between its legs, the way a saw would do it.', '一整块木头锯出的小熊，腿间只留一道拱。'], tag: ['Made to be dropped', '不怕摔'],
  c: { main: '#5B2A86', deep: '#341250', tint: '#EADFF2', second: '#F2A33A', ink: '#1C1422', paper: '#FBF8F3' }, face: 'geo', wt: 800, sw: 20, sg: 32,
  sym: [P('M', [4, 88], 'L', [4, 52], 'A', 34, 34, 0, 0, 1, [38, 18], 'L', [55, 18], 'A', 9, 9, 0, 0, 1, [72.5, 20], 'A', 24, 24, 0, 0, 1, [90, 38], 'L', [95, 42], 'A', 8, 8, 0, 0, 1, [90, 56], 'L', [76, 58], 'L', [76, 88], 'L', [56, 88], 'L', [56, 76], 'A', 16, 16, 0, 0, 0, [24, 76], 'L', [24, 88], 'Z') + disc(77, 36, 3.6, 0)],
  build: [G.c(38, 52, 34), G.c(40, 76, 16), G.c(64, 17, 9), G.c(68, 43, 24), G.l(0, 88, 100, 88), G.l(24, 60, 24, 100), G.l(56, 60, 56, 100), G.l(76, 50, 76, 100)] });

/* Dovetail, a furniture maker: a D sawn in two and joined again */
{ const c = [[42, 0], [42, 34], [63, 24], [63, 76], [42, 66], [42, 100]], l = off(c, 3), r = off(c, -3), L = l[1][0] < r[1][0] ? l : r, Q = L === l ? r : l; L[0][1] = Q[0][1] = 6; L[5][1] = Q[5][1] = 94;
  add('dovetail', 'Dovetail', { kind: ['furniture maker', '家具工坊'], idea: ['A D sawn in two along the line of the joint it is named after.', '一个 D，沿燕尾榫的线锯成两块，再合起来。'], tag: ['No screws, no glue', '不用钉，不用胶'],
    c: { main: '#7A3B1E', deep: '#41200F', tint: '#F0E2D6', second: '#2F5D50', ink: '#1E1611', paper: '#FAF6F0' }, face: 'slab', wt: 640, sw: 14, sg: 6, sym: ['M6 6L' + L.map(p => p.map(f).join(' ')).join('L') + 'L6 94Z', 'M' + Q.map(p => p.map(f).join(' ')).join('L') + 'L50 94A44 44 0 0 0 50 6Z'],
    build: [G.c(50, 50, 44), G.r(6, 6, 44, 88), G.l(42, 0, 42, 100), G.l(42, 34, 80, 16), G.l(42, 66, 80, 84)] }); }

/* Kilnhouse, tableware: the bottle kiln and its fire door */
add('kilnhouse', 'Kilnhouse', { kind: ['tableware', '餐具陶坊'], idea: ['A bottle kiln with its fire door open: also a vase, seen from the side.', '一座瓶形窑，开着火门；换个角度看，也是一只瓶。'], tag: ['Fired twice', '两次入窑'],
  c: { main: '#B4472B', deep: '#5E2112', tint: '#F4E3DA', second: '#3F5F73', ink: '#211714', paper: '#FAF5F0' }, face: 'trans', wt: 400, sw: 24, sg: 28,
  sym: ['M8 96C8 60 37 58 37 22V4H63V22C63 58 92 60 92 96H64V78A14 14 0 0 0 36 78V96Z'], build: [G.c(50, 78, 14), G.l(37, 0, 37, 100), G.l(63, 0, 63, 100), G.l(50, 0, 50, 100), G.l(0, 96, 100, 96), G.l(0, 22, 100, 22)] });

/* Wrenfield, a seed merchant: a wren with its tail up */
add('wrenfield', 'Wrenfield', { kind: ['seed merchant', '种子商行'], idea: ['A wren is known by its tail. Round body, straight tail, nothing else.', '认鹪鹩，就认那条翘起的尾巴。圆身直尾，别的都不要。'], tag: ['Sown in spring, sung by June', '春天播种，六月听鸟'],
  c: { main: '#8A5A00', deep: '#4A3000', tint: '#F4EAD2', second: '#3E6B3A', ink: '#1F1A10', paper: '#FBF8EF' }, face: 'old', wt: 600, sw: 18, sg: 8,
  sym: [P('M', [2, 42], 'L', [15, 35], 'A', 20, 20, 0, 0, 1, [53, 37], 'A', 22, 22, 0, 0, 0, [66, 46], 'L', [74, 10], 'L', [92, 14], 'L', [84, 58], 'A', 37, 37, 0, 0, 1, [48, 92], 'A', 37, 37, 0, 0, 1, [14, 47], 'Z') + disc(33, 38, 4, 0)], build: [G.c(48.5, 55, 37), G.c(34, 40, 20), G.l(66, 46, 74, 10), G.l(84, 58, 92, 14)] });

/* Orbita, hearing aids: a ring, and the small thing that sits in its own width */
{ const R = 41, r = 22, m = 31.5, sx = 50 + m * Math.SQRT1_2, sy = 50 - m * Math.SQRT1_2, s = 9.5, g = 6, o = cross(50, 50, R, sx, sy, s + g).sort((p, q) => p[0] - q[0]), i = cross(50, 50, r, sx, sy, s + g).sort((p, q) => p[0] - q[0]);
  add('orbita', 'Orbita', { kind: ['hearing aids', '助听器'], idea: ['An ear as a ring, with the small device sitting inside the width of the ring.', '耳朵化成一个环，小小的机器正好坐在环的宽度里。'], tag: ['Hear the room', '听见整个房间'],
    c: { main: '#16181D', deep: '#000000', tint: '#E6E8EC', second: '#FF6A3D', ink: '#16181D', paper: '#F7F7F8' }, face: 'geo', wt: 500, sw: 19, sg: 6,
    sym: [P('M', o[1], 'A', R, R, 0, 1, 1, o[0], 'A', s + g, s + g, 0, 0, 0, i[0], 'A', r, r, 0, 1, 0, i[1], 'A', s + g, s + g, 0, 0, 0, o[1], 'Z'), disc(sx, sy, s)], build: [G.c(50, 50, R), G.c(50, 50, r), G.c(50, 50, m), G.c(sx, sy, s), G.c(sx, sy, s + g), G.l(50, 50, 100, 0)] }); }

/* Northwick Building Society: an N that is a house */
add('northwick', 'Northwick', { kind: ['building society', '住房互助会'], idea: ['Draw an N under a roof and the white becomes a door and a window.', '给 N 加一个屋顶，留白就成了门和窗。'], tag: ['Since 1874, for members', '1874 年起，为会员而设'],
  c: { main: '#1D4B8F', deep: '#0E2850', tint: '#DDE7F3', second: '#E3A72F', ink: '#131A24', paper: '#F5F7FA' }, face: 'grot', wt: 600, sw: 20, sg: 20,
  sym: ['M50 4L94 40V96H52L26 56V96H6V40ZM74 84V46H49Z'], build: [G.l(50, 4, 6, 40), G.l(50, 4, 94, 40), G.l(26, 56, 52, 96), G.l(49, 46, 74, 84), G.l(26, 30, 26, 100), G.l(74, 30, 74, 100), G.l(6, 96, 94, 96)] });

/* Arcway, a railway: an A that is the arch of a station */
add('arcway', 'Arcway', { kind: ['city railway', '城市铁路'], idea: ['An A that is the arch you walk through to the trains.', 'A 就是你走向站台时穿过的那道拱门。'], tag: ['Every eight minutes', '每八分钟一班'],
  c: { main: '#14161B', deep: '#000000', tint: '#E4E6EA', second: '#FFC400', ink: '#14161B', paper: '#F5F5F3' }, face: 'grot', wt: 740, sw: 18, sg: 16,
  sym: ['M8 94V48A42 42 0 0 1 92 48V94H71V78H29V94ZM29 60H71V48A21 21 0 0 0 29 48Z'], build: [G.c(50, 48, 42), G.c(50, 48, 21), G.l(8, 0, 8, 100), G.l(29, 0, 29, 100), G.l(71, 0, 71, 100), G.l(92, 0, 92, 100), G.l(0, 60, 100, 60), G.l(0, 78, 100, 78)] });

/* Rook Press, a publisher */
add('rook', 'Rook Press', { kind: ['publisher', '出版社'], idea: ['The rook moves in straight lines and stands at the corner, like a well-made book.', '车走直线，守在角上，像一本做得扎实的书。'], tag: ['Books that stand', '立得住的书'],
  c: { main: '#7D1D3F', deep: '#430C20', tint: '#F1DEE4', second: '#C79A3B', ink: '#1F1217', paper: '#FAF6F2' }, face: 'old', wt: 500, sw: 11, sg: 11,
  sym: ['M12 8H30V26H41V8H59V26H70V8H88V40H76L80 80H90V94H10V80H20L24 40H12Z'], build: [G.r(12, 8, 76, 32), G.r(10, 80, 80, 14), G.l(24, 40, 20, 80), G.l(76, 40, 80, 80), G.l(50, 0, 50, 100)] });

/* Gnomon, solar power: the hours of one day, each with more light than the last. The heavy end follows the clock. */
{ const ray = (a, half, r0, r1) => { const A = rad(a - half), B = rad(a + half), q = (r, t) => [50 + r * Math.cos(t), 78 + r * Math.sin(t)]; return P('M', q(r0, A), 'L', q(r1, A), 'A', r1, r1, 0, 0, 1, q(r1, B), 'L', q(r0, B), 'A', r0, r0, 0, 0, 0, q(r0, A), 'Z'); };
  /* n rays over the half circle; at = where the day stands, 0 to 1 */
  const dial = (n = 7, at = 1) => { const w = Array.from({ length: n }, (_, i) => 1.4 + 9 * Math.max(0, 1 - Math.abs(i / (n - 1) - at) * 1.05)), gap = 3.4, sum = w.reduce((s, v) => s + 2 * v, 0), k = (180 - gap * (n - 1)) / sum; let a = -180; return w.map(v => { const h = v * k, m = a + h; a += 2 * h + gap; return ray(m, h, 17, 46); }); };
  add('gnomon', 'gnomon', { kind: ['solar power', '太阳能供电'], idea: ['Seven hours on a sundial, each with more light than the last.', '日晷上的七个时辰，一个比一个亮。'], tag: ['Power from this morning', '今早的阳光，现在的电'],
    c: { main: '#E09A00', deep: '#6B4500', tint: '#FCEFCB', second: '#1E3A44', ink: '#1C1A14', paper: '#FFFBF0' }, face: 'grot', wt: 500, sw: 3, sg: 1.6, sym: dial(), dial, build: [G.c(50, 78, 46), G.c(50, 78, 17), G.l(0, 78, 100, 78), G.l(50, 20, 50, 100)] }); }

/* Kestrel, parcels by air: a stem and two wings */
add('kestrel', 'Kestrel', { kind: ['air parcels', '航空快递'], idea: ['The two arms of the K are the wings of a bird that can stand still in the air.', 'K 的两臂是一对翅膀，属于能在空中停住的鸟：红隼。'], tag: ['There by noon', '中午前送到'],
  c: { main: '#C2172D', deep: '#650A16', tint: '#F9DFE2', second: '#22405C', ink: '#1C1215', paper: '#FAF7F6' }, face: 'hum', wt: 660, sw: 20, sg: 4,
  sym: ['M8 4H28V96H8Z', P('M', [34, 48], 'A', 62, 62, 0, 0, 0, [94, 4], 'L', [66, 4], 'A', 40, 40, 0, 0, 1, [34, 28], 'Z'), P('M', [34, 52], 'A', 62, 62, 0, 0, 1, [94, 96], 'L', [66, 96], 'A', 40, 40, 0, 0, 0, [34, 72], 'Z')], build: [G.r(8, 4, 20, 92), G.l(0, 50, 100, 50), G.l(34, 0, 34, 100), G.l(94, 0, 94, 100)] });

/* Solenne, perfume: letters alone */
add('solenne', 'SOLENNE', { kind: ['perfume', '香水'], idea: ['No symbol. Thin and thick strokes at the same height, with a lot of air.', '没有图形。粗细相间的笔画，留足空气。'], tag: ['One scent a year', '一年只做一支香'],
  c: { main: '#1B1A1E', deep: '#000000', tint: '#EFEAE6', second: '#B08D57', ink: '#1B1A1E', paper: '#F7F3EF' }, face: 'didone', wt: 420, sw: 1.6, sg: 8 });

/* Nanbei, a noodle house: two characters on one square grid */
{ const r = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`, s = 9;
  BR.HAN = { nan: r(7, 13, 86, s) + r(45.5, 2, s, 32) + r(7, 32, 86, s) + r(7, 32, s, 65) + r(84, 32, s, 65) + r(74, 88, 19, s) + r(25, 58, 50, s) + r(21, 74, 58, s) + r(45.5, 58, s, 39) + 'M29 44h10l5 11h-10Z' + 'M71 44h-10l-5 11h10Z', bei: r(35, 5, s, 90) + r(7, 29, 30, s) + 'M4 78L36 65V75L4 88Z' + r(56, 5, s, 90) + r(56, 86, 39, s) + r(86, 69, s, 26) + 'M62 38L92 21V31L62 48Z' };
  add('nanbei', 'NANBEI', { zh: '南北', kind: ['noodle house', '面馆'], idea: ['Two characters drawn on one square grid with one width of stroke, read as a seal or as a line.', '两个字画在同一个方格里，笔画一样粗，可作印，也可成行。'], tag: ['Noodles from both ends of the country', '南北两地的面'],
    c: { main: '#C4221A', deep: '#6E100B', tint: '#F8E0DC', second: '#1D1D1B', ink: '#1D1D1B', paper: '#F8F3EA' }, face: 'cond', wt: 400, sw: 9, sg: 6.5,
    sym: ['M4 4H96V96H4Z', ''], han: 1, build: [G.r(4, 4, 92, 92), G.l(50, 0, 50, 100), G.l(0, 50, 100, 50)] }); }

/* ---------- drawing ---------- */
const B = b => (typeof b === 'string' ? BR.T[b] : b), rule = b => (b.id === 'nanbei' ? '' : ' fill-rule="evenodd"');
/* the two characters, side by side or stacked, in a box: used by the seal and by the wordmark */
BR.han = (x, y, s, c, o = {}) => ['nan', 'bei'].map((k, i) => `<path transform="translate(${f(x + (o.v ? 0 : i * s * 1.06))} ${f(y + (o.v ? i * s * 1.04 : 0))}) scale(${f(s / 100)})" d="${BR.HAN[k]}" fill="${c}"/>`).join('');
const parts = (b, o = {}) => { const col = o.c || b.c.main, at = i => Array.isArray(col) ? col[i % col.length] : col; if (b.han) return `<path d="M10 4H90A6 6 0 0 1 96 10V90A6 6 0 0 1 90 96H10A6 6 0 0 1 4 90V10A6 6 0 0 1 10 4Z" fill="${at(0)}"/>` + `<path transform="translate(14 32.500) scale(.35)" d="${BR.HAN.nan}" fill="${o.k || '#FFFFFF'}"/><path transform="translate(51 32.500) scale(.35)" d="${BR.HAN.bei}" fill="${o.k || '#FFFFFF'}"/>`;
  return (o.sym || b.sym).map((d, i) => `<path d="${d}" fill="${at(i)}"${rule(b)}/>`).join(''); };
BR.sym = (b, x, y, s, o = {}) => { b = B(b); return b.sym ? `<g transform="translate(${f(x)} ${f(y)})${o.rot ? ` rotate(${o.rot} ${f(s / 2)} ${f(s / 2)})` : ''} scale(${+(s / 100).toFixed(4)})"${o.op != null ? ` opacity="${o.op}"` : ''}>${parts(b, o)}</g>` : ''; };
/* a brand of letters alone is known in a small square by its first letter */
const first = (b, x, y, w, h, o) => { const d = b.w.g[0][3], [a, c, e, g] = BR.bounds([d]), k = Math.min(w / (e - a), h / (g - c)); return `<path transform="translate(${f(x + (w - (e - a) * k) / 2 - a * k)} ${f(y + (h - (g - c) * k) / 2 - c * k)}) scale(${+k.toFixed(4)})" d="${d}" fill="${o.c || b.c.main}"/>`; };
BR.fit = (b, x, y, w, h, o = {}) => { b = B(b); if (!b.sym) return first(b, x, y, w, h, o); const [a, c, e, g] = b.han ? [4, 4, 96, 96] : b.box, k = Math.min(w / (e - a), h / (g - c)); return BR.sym(b, x + (w - (e - a) * k) / 2 - a * k, y + (h - (g - c) * k) / 2 - c * k, 100 * k, o); };
BR.wordW = (b, cap, o = {}) => { b = B(b); const g = b.w.g; return (g[g.length - 1][1] + g[g.length - 1][2] + (o.track || 0) * (g.length - 1)) * cap / 100; };
BR.word = (b, x, y, cap, o = {}) => { b = B(b); const k = cap / 100, w = BR.wordW(b, cap, o), x0 = o.a === 'middle' ? x - w / 2 : o.a === 'end' ? x - w : x, gs = b.w.g; const cc = o.c || b.c.ink;
  return `<g transform="translate(${f(x0)} ${f(y)}) scale(${+k.toFixed(4)})"${o.op != null ? ` opacity="${o.op}"` : ''}>${o.track || Array.isArray(cc) ? gs.map((g, i) => `<path transform="translate(${f((o.track || 0) * i)} 0)" d="${g[3]}" fill="${Array.isArray(cc) ? cc[i % cc.length] : cc}"/>`).join('') : `<path d="${gs.map(g => g[3]).join('')}" fill="${cc}"/>`}</g>`; };
/* the lockup. Beside the symbol the capitals stand .42 of its height and share its centre; under it they stand .26 */
const has = b => !!b.sym;
BR.cap = (b, h, o = {}) => (o.cap || (o.lay === 'v' ? .26 : .44)) * h;
BR.lockSize = (b, h, o = {}) => { b = B(b); const cap = BR.cap(b, h, o), ww = BR.wordW(b, cap, o); if (!has(b)) return [ww, cap]; const bx = b.han ? [4, 4, 96, 96] : b.box, k = h / (bx[3] - bx[1]), sw = (bx[2] - bx[0]) * k, gap = (o.gap == null ? .3 : o.gap) * h; return o.lay === 'v' ? [Math.max(sw, ww), h + gap + cap] : [sw + gap + ww, h]; };
BR.lock = (b, x, y, h, o = {}) => { b = B(b); const cap = BR.cap(b, h, o), [w] = BR.lockSize(b, h, o), cw = o.cw || (o.c && !Array.isArray(o.c) ? o.c : b.c.ink); if (!has(b)) return BR.word(b, x, y + cap, cap, { ...o, c: cw });
  const bx = b.han ? [4, 4, 96, 96] : b.box, k = h / (bx[3] - bx[1]), sw = (bx[2] - bx[0]) * k, gap = (o.gap == null ? .3 : o.gap) * h, lower = b.n === b.n.toLowerCase(), xh = (b.w.x || 70) / 100 * cap, mid = lower ? xh / 2 : cap / 2;
  return o.lay === 'v' ? BR.fit(b, x + (w - sw) / 2, y, sw, h, o) + BR.word(b, x + w / 2, y + h + gap + cap, cap, { track: o.track, c: cw, a: 'middle' }) : BR.fit(b, x, y, sw, h, o) + BR.word(b, x + sw + gap, y + h / 2 + mid, cap, { track: o.track, c: cw }); };
BR.build = (b, x, y, s, o = {}) => { b = B(b); const c = o.c || D.C.note, k = s / 100, w = o.sw || .7; return (b.build || []).map(g => g[0] === 'c' ? D.c(x + g[1] * k, y + g[2] * k, g[3] * k, 'none', { stroke: c, sw: w, op: o.op }) : g[0] === 'r' ? D.r(x + g[1] * k, y + g[2] * k, g[3] * k, g[4] * k, 'none', { stroke: c, sw: w, op: o.op }) : D.l(x + g[1] * k, y + g[2] * k, x + g[3] * k, y + g[4] * k, c, w, { op: o.op })).join(''); };

/* ---------- patterns ---------- each one is made from a piece of the brand's own mark */
const tile = (x, y, w, h, s, fn, dy = 0) => { let t = ''; for (let j = 0, Y = y; Y < y + h; j++, Y += s) for (let i = -1, X = x - s; X < x + w + s; i++, X += s) t += fn(X + (j % 2 ? dy * s : 0), Y, i, j); return D.clip(x, y, w, h, t); };
BR.pattern = (b, x, y, w, h, o = {}) => { b = B(b); const a = o.a || b.c.main, bg = o.bg || b.c.tint, s = o.s || 48, ground = bg === 'none' ? '' : D.r(x, y, w, h, bg), one = (X, Y, p = {}) => BR.fit(b, X + s * .16, Y + s * .16, s * .68, s * .68, { c: a, ...p });
  const F = { morrowleaf: () => tile(x, y, w, h, s, (X, Y, i, j) => `<g transform="translate(${f(X)} ${f(Y)}) scale(${f(s / 100)}) translate(8 6)"><path d="${b.sym[0]}" fill="${a}" transform="rotate(${(i + j) % 2 ? 90 : 0} 42 44)"/></g>`),
    pedalo: () => tile(x, y, w, h, s, (X, Y, i, j) => D.c(X + s / 2, Y + s / 2, s * .4, (i + j) % 2 ? a : 'none', { stroke: a, sw: s * .1 }) + D.c(X + s / 2, Y + s / 2, s * .13, (i + j) % 2 ? bg === 'none' ? '#FFFFFF' : bg : a)),
    tidewell: () => tile(x, y, w, h, s, (X, Y, i, j) => `<path d="M${f(X)} ${f(Y + s * .5)}q${f(s * .25)} ${f(-s * .3)} ${f(s * .5)} 0t${f(s * .5)} 0" fill="none" stroke="${a}" stroke-width="${f(s * (.05 + .22 * (Y - y) / h))}"/>`),
    halden: () => tile(x, y, w, h, s, (X, Y, i, j) => D.poly([[X, Y + s], [X + s / 2, Y + s * .16], [X + s, Y + s]], (i + j) % 2 ? a : 'none', { stroke: a, sw: s * .03 })),
    lumby: () => tile(x, y, w, h, s, (X, Y) => one(X, Y), .5), dovetail: () => tile(x, y, w, h, s, (X, Y, i, j) => D.poly([[X, Y + s * .3], [X + s * .5, Y + s * .14], [X + s * .5, Y + s * .86], [X, Y + s * .7]], a) + D.poly([[X + s, Y + s * .3], [X + s * .56, Y + s * .14], [X + s * .56, Y + s * .86], [X + s, Y + s * .7]], a, { op: .35 })),
    kilnhouse: () => tile(x, y, w, h, s, (X, Y, i, j) => one(X, Y, { rot: (i + j) % 2 ? 180 : 0 })), wrenfield: () => tile(x, y, w, h, s, (X, Y, i, j) => (i * 7 + j * 3) % 5 === 0 ? one(X, Y) : D.e(X + s / 2, Y + s / 2, s * .09, s * .16, a, { rot: 35 }), .5),
    orbita: () => tile(x, y, w, h, s, (X, Y, i, j) => D.c(X + s / 2, Y + s / 2, s * .36, 'none', { stroke: a, sw: s * .15 }) + ((i + 2 * j) % 3 ? '' : D.c(X + s / 2, Y + s / 2, s * .1, o.a2 || b.c.second))), northwick: () => tile(x, y, w, h, s, (X, Y, i, j) => D.poly([[X + s * .06, Y + s], [X + s * .06, Y + s * .42], [X + s * .5, Y + s * .08], [X + s * .94, Y + s * .42], [X + s * .94, Y + s]], (i + j) % 2 ? a : 'none', { stroke: a, sw: s * .03 }), .5),
    arcway: () => tile(x, y, w, h, s, (X, Y) => [.46, .32, .18].map(k => `<path d="M${f(X + s / 2 - s * k)} ${f(Y + s)}V${f(Y + s * .52)}a${f(s * k)} ${f(s * k)} 0 0 1 ${f(2 * s * k)} 0V${f(Y + s)}" fill="none" stroke="${a}" stroke-width="${f(s * .065)}"/>`).join('')), rook: () => tile(x, y, w, h, s, (X, Y, i, j) => (i + j) % 2 ? D.r(X, Y, s, s, a) : ''),
    gnomon: () => tile(x, y, w, h, s, (X, Y, i, j) => `<g transform="translate(${f(X)} ${f(Y + s * .06)}) scale(${f(s / 100)})">${b.dial(7, ((i + j * 2) % 7 + 7) % 7 / 6).map(d => `<path d="${d}" fill="${a}"/>`).join('')}</g>`), kestrel: () => tile(x, y, w, h, s, (X, Y) => `<path transform="translate(${f(X - s * .3)} ${f(Y + s * .1)}) scale(${f(s / 78)})" d="${b.sym[1]}" fill="${a}"/>`, .5),
    solenne: () => { let t = ''; for (let X = x; X < x + w; X += s * .5) t += D.r(X, y, s * (.02 + .16 * (Math.round((X - x) / (s * .5)) % 2)), h, a); return t; }, nanbei: () => tile(x, y, w, h, s, (X, Y, i, j) => `<path transform="translate(${f(X + s * .1)} ${f(Y + s * .1)}) scale(${f(s * .008)})" d="${BR.HAN[(i + j) % 2 ? 'nan' : 'bei']}" fill="${a}"/>`) };
  return ground + F[b.id](); };

root.BRANDS = BR; if (typeof module !== 'undefined') module.exports = BR;
})(typeof window !== 'undefined' ? window : globalThis);
