/* Lesson: continuity, closure, common fate, good form. One subject runs through it: a small sailing regatta, Long Reach, its posters, its programme, its ferry map and its lighthouse mark.
   Type: Jost (Hei for Chinese) in 10.5, 12, 18, 27, 40, and one numeral at 456 (the same scale, times 1.5 each step). Palette: cool paper, deep navy ink (contrast about 13 to 1), one buoy orange, two sea blues. */
(function (root) {
'use strict';
const G = root.GD || require('./core.js'), K = root.KIT || require('./kit.js'), LS = root.LESSONS || require('./lessons.js');
const PAPER = K.ok(.972, .009, 215), INK = K.ok(.27, .075, 254), BUOY = K.ok(.67, .2, 42), SEA = K.ok(.87, .036, 222), BLUE = K.ok(.6, .11, 235), MUTE = K.ok(.5, .035, 245), NOTE = K.C.note;
const F = l => l ? 'hei' : 'geo';
const tx = (l, x, y, s, o = {}) => K.t(x, y, s, { size: 12, face: F(l), fill: INK, track: 0, ...o });
const hd = (l, x, y, s, size, o = {}) => K.t(x, y, s, { size, w: 700, face: F(l), fill: INK, track: l ? 0 : size >= 40 ? -.02 : -.005, ...o });
const sheetPic = (body, over = '') => K.fig(336, 436, K.sheet(18, 18, 300, 400, body, { bg: PAPER }) + over);
const wide = (h, body, over = '') => K.fig(480, h + 48, K.sheet(24, 24, 432, h, body, { bg: PAPER }) + over);
const small = (body, w = 200, h = 200) => K.fig(w + 24, h + 24, K.sheet(12, 12, w, h, body, { bg: PAPER }));
const NAME = [['Long Reach', 'Regatta'], ['长湾', '帆船赛']], WHEN = ['5 to 8 June', '6月5日至8日'], WHERE = ['Long Reach Harbour', '长湾港'];
/* the foot of every poster: name in 27 on y = 352, date and place in 12 on y = 376 */
const foot = (l, fill = INK) => hd(l, 24 - (l ? 0 : 1), 352, NAME[l].join(l ? '' : ' '), 27, { fill }) + tx(l, 24, 376, WHEN[l], { w: 600, fill }) + tx(l, 276, 376, WHERE[l], { a: 'end', fill });

/* ---------- a boat of three parts, about 40 wide and 56 high round its own centre ---------- */
const MAIN = 'M2 -30C13 -16 18 0 18 13H2Z', JIB = 'M-2 -23V13H-16C-13 1 -8 -11 -2 -23Z', HULL = 'M-19 17H21L15 25H-13Z';
const boat = (x, y, s = 1, rot = 0, c = INK) => K.g(K.p(MAIN, c) + K.p(JIB, c) + K.p(HULL, c), { x, y, s, rot });

/* ---------- 1. the same strokes, heaped and in place ---------- pitch 6, stroke 3.4; the mast stands at x = 168 */
const STROKES = (() => { const a = []; for (let i = 0; i < 41; i++) { const y = 36 + i * 6, t = (i + 1) / 41; a.push({ x: 168, w: 108 * Math.pow(t, .72), y, c: 0 }); if (i > 5) { const u = (i - 5) / 35, w = 136 * Math.pow(u, 1.25); a.push({ x: 160 - w, w, y, c: 1 }); } }
  for (let i = 0; i < 4; i++) a.push({ x: 24 + i * 9, w: 252 - i * 21, y: 288 + i * 6, c: 0 }); return a; })();
const HEAP = (() => { const R = G.rng(11), rest = STROKES.map((s, i) => i), slots = STROKES.map(s => s.y), out = []; for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
  /* two strokes to a row at the most: a long one gets a short partner, so nothing overlaps */
  const byW = rest.map(i => STROKES[i]), rows = [...new Set(slots)], cells = rows.map(y => ({ y, used: 0, list: [] })); for (const s of byW.slice().sort((a, b) => b.w - a.w)) { const free = cells.filter(c => c.used + s.w + (c.list.length ? 8 : 0) <= 252), c = free[Math.floor(R() * free.length)]; c.list.push(s); c.used += s.w + 8; }
  for (const c of cells) { let left = 252 - c.used + 8, x = 24; if (R() < .5) c.list.reverse(); for (const s of c.list) { const gap = left * R(); x += gap; left -= gap; out.push({ ...s, x, y: c.y }); x += s.w + 8; } } return out; })();
const strokes = a => a.map(s => K.r(s.x, s.y - 1.7, s.w, 3.4, s.c ? BUOY : INK)).join('');
const whole = (l, heap) => sheetPic(strokes(heap ? HEAP : STROKES) + foot(l));

/* ---------- 2. two courses that cross ---------- four half curves meeting at the middle (216, 156) */
const X = { a1: 'M54 66C114 66 165 111 216 156', a2: 'M216 156C267 201 318 246 378 246', b1: 'M54 246C114 246 165 201 216 156', b2: 'M216 156C267 111 318 66 378 66' };
const cross = (l, how) => { const st = (d, c, dy = 0) => K.g(K.p(d, 'none', { stroke: c, sw: 5, cap: 'round', join: 'round' }), { y: dy }), up = how === 'sharp' ? -9 : 0, dn = -up, names = [['West Pier', '西码头'], ['Rock Light', '礁石灯塔'], ['Sand Buoy', '沙洲浮标'], ['Harbour', '港口']];
  const lines = how === 'ink' ? st(X.a1, INK) + st(X.a2, INK) + st(X.b1, INK) + st(X.b2, INK) : how === 'smooth' ? st(X.b1 + X.b2.slice(8), INK) + st(X.a1 + X.a2.slice(8), BUOY) : st(X.a1 + X.b2.slice(8), BUOY, up) + st(X.b1 + X.a2.slice(8), INK, dn);
  const ends = [[54, 66 + up, 0], [378, 66 + up, 1], [54, 246 + dn, 2], [378, 246 + dn, 3]].map(([x, y, i]) => K.c(x, y, 9, PAPER, { stroke: INK, sw: 3 }) + tx(l, i % 2 ? 387 : 45, y + (i < 2 ? -20 : 29), names[i][l], { a: i % 2 ? 'end' : 'start', w: 600 })).join('');
  return wide(312, lines + ends); };

/* ---------- 3. a sail that nobody drew ---------- three discs with the corner of a sail cut from each. The share of the edge that is drawn = 6r / perimeter */
const TRI = [[156, 90], [156, 258], [300, 258]], PERI = 168 + 144 + Math.hypot(144, 168), share = r => Math.round(600 * r / PERI);
const unseen = (r, P = TRI, turn = [0, 0, 0], c = INK) => P.map(([x, y], i) => { const [a, b] = P.filter((_, j) => j !== i), far = ([u, v]) => { const d = Math.hypot(u - x, v - y), k = (r + 2) * 1.6 / d; return [x + (u - x) * k, y + (v - y) * k]; };
  return K.c(x, y, r, c) + K.poly([[x, y], far(a), far(b)], PAPER, { rot: turn[i], cx: x, cy: y }); }).join('');
const kanizsa = r => wide(348, unseen(r));

/* ---------- 4. a fleet that turns together ---------- seven by five boats; nine of them answer the slider */
const TURN = new Set([9, 10, 11, 16, 17, 18, 19, 25, 26]);
const fleet = (deg, l) => wide(336, Array.from({ length: 35 }, (_, i) => boat(48 + (i % 7) * 56, 51 + Math.floor(i / 7) * 59, .76, TURN.has(i) ? deg || 0 : 0)).join(''));

/* ---------- 5. three rings, seven pieces ---------- the pieces are found by cutting each circle where it meets the others */
const rings = (R, d, cx, cy) => [[0, -d], [d * .866, d / 2], [-d * .866, d / 2]].map(([x, y]) => [cx + x, cy + y, R]);
const pieces = C => { const inside = (p, c) => Math.hypot(p[0] - c[0], p[1] - c[1]) < c[2], arcs = []; C.forEach((c, i) => { const cuts = []; C.forEach((e, j) => { if (i === j) return; const D = Math.hypot(e[0] - c[0], e[1] - c[1]), base = Math.atan2(e[1] - c[1], e[0] - c[0]), h = Math.acos(D / 2 / c[2]); cuts.push(base - h, base + h); });
    const s = cuts.map(a => (a + 4 * Math.PI) % (2 * Math.PI)).sort((a, b) => a - b); s.forEach((a, k) => { const b = k + 1 < s.length ? s[k + 1] : s[0] + 2 * Math.PI, m = (a + b) / 2, at = t => [c[0] + c[2] * Math.cos(t), c[1] + c[2] * Math.sin(t)]; arcs.push({ i, big: b - a > Math.PI, p: at(a), q: at(b), sig: C.map((e, j) => j === i ? null : inside(at(m), e)) }); }); });
  const out = []; for (let bits = 1; bits < 8; bits++) { const S = [bits & 1, bits >> 1 & 1, bits >> 2 & 1].map(Boolean), mine = arcs.filter(a => a.sig.every((v, j) => v === null || v === S[j])).map(a => S[a.i] ? { from: a.p, to: a.q, sweep: 1, big: a.big } : { from: a.q, to: a.p, sweep: 0, big: a.big }), near = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1]) < .5;
    let cur = mine.shift(), d = `M${cur.from.map(v => v.toFixed(1))}`; const mid = [0, 0]; let n = 0; const R = C[0][2]; while (cur) { const chord = Math.hypot(cur.to[0] - cur.from[0], cur.to[1] - cur.from[1]); d += `A${R} ${R} 0 ${cur.big ? 1 : 0} ${cur.sweep} ${cur.to.map(v => v.toFixed(1))}`; mid[0] += cur.to[0]; mid[1] += cur.to[1]; n++; const k = mine.findIndex(a => near(a.from, cur.to)); cur = k < 0 ? null : mine.splice(k, 1)[0]; if (chord < .1) break; }
    out.push({ S, d: d + 'Z', n: S.filter(Boolean).length }); } return out; };
const good = (l, how) => { const C = rings(78, 52, 216, 174), ring = (c, col) => K.c(c[0], c[1], c[2], 'none', { stroke: col, sw: 7 });
  if (how === 'drawn') return wide(324, C.map(c => ring(c, INK)).join(''));
  if (how === 'rings') return wide(324, C.map((c, i) => ring(c, [INK, BUOY, BLUE][i])).join(''));
  const col = [null, INK, SEA, BUOY]; return wide(324, pieces(C).map(p => { let vx = 0, vy = 0; p.S.forEach((s, i) => { if (s) { vx += C[i][0] - 216; vy += C[i][1] - 174; } }); const k = Math.hypot(vx, vy) || 1, far = p.n === 1 ? 24 : p.n === 2 ? 16 : 0; return K.g(K.p(p.d, col[p.n]), { x: far ? vx / k * far : .01, y: far ? vy / k * far : 0 }); }).join('')); };

/* ---------- 6. two curves, three relations ---------- */
const PAIRS = [['M30 24C78 66 -6 118 42 164', 'M66 24C114 66 30 118 78 164', 42], ['M56 24C14 70 14 118 56 164', 'M76 24C118 70 118 118 76 164', 0], ['M24 40C66 24 84 76 50 100', 'M40 164C52 128 104 150 108 84', 0]];
const pairs = l => K.fig(480, 336, PAIRS.map(([a, b], i) => K.sheet(24 + i * 150, 36, 132, 228, K.g([a, b].map(d => K.p(d, 'none', { stroke: INK, sw: 5, cap: 'round' })).join(''), { x: -7, y: 10, s: 1.1 }), { bg: PAPER }) + tx(l, 24 + i * 150, 288, [['Parallel', '平行'], ['Mirrored', '镜像'], ['Neither', '都不是']][i][l], { w: 700 }) + tx(l, 24 + i * 150, 306, [['one band, a rope', '一条带子，像绳子'], ['one body, a hull', '一个整体，像船身'], ['two loose lines', '两条散开的线']][i][l], { fill: MUTE })).join(''));

/* ---------- 7. the poster with a sun behind the sail ---------- sun r = 54. TOUCH: the disc just meets the sail; OVER: it goes behind it */
const TOUCH = [227.4, 129.5], OVER = [172, 114], WAVE = 'M0 266C25 258 50 258 75 266S125 274 150 266S200 258 225 266S275 274 300 266V400H0Z', big = (c, parts = 'sh') => K.g((parts.includes('s') ? K.p(MAIN, c) + K.p(JIB, c) : '') + (parts.includes('h') ? K.p(HULL, c) : ''), { x: 120, y: 180, s: 4 });
const poster = (l, sun) => K.c(sun[0], sun[1], 54, BUOY) + big(INK) + K.p(WAVE, SEA) + foot(l);
let cut = 0; const within = (shape, body) => { const id = 'gestalt' + (++cut); return `<clipPath id="${id}">${shape}</clipPath><g clip-path="url(#${id})">${body}</g>`; };   /* body cut to a shape */
const behind = (l, how) => how === 'lifted' ? sheetPic(K.g(K.c(OVER[0], OVER[1], 54, BUOY) + big(PAPER, 's'), { x: 36, y: -18 }) + K.g(big(INK, 's'), { x: -12, y: 54 }) + K.g(K.clip(0, 240, 300, 60, big(INK, 'h') + K.p(WAVE, PAPER)), { x: -12, y: 66 }) + K.g(K.clip(0, 250, 300, 40, K.p(WAVE, SEA)), { x: 0, y: 92 }))
  : sheetPic(poster(l, OVER) + (how === 'added' ? within(`<path d="${MAIN}" transform="translate(120 180) scale(4)"/>`, K.c(OVER[0], OVER[1], 53, 'none', { stroke: PAPER, sw: 1.8, dash: '5 4' })) + within(`<path d="${WAVE}"/>`, K.g(K.p(HULL, 'none', { stroke: INK, sw: .45, dash: '1.25 1' }), { x: 120, y: 180, s: 4 })) : ''));

/* ---------- 8. how much of a word can go ---------- */
const WORD = 'course', WZ = Math.round(K.fit(WORD, 360, { face: 'geo', w: 700, track: 0 })), XH = WZ * K.M('geo').x;
const word = (x, y, from, v, o = {}) => { const h = XH + 6, cut = h * v / 100, z = o.z || 1; return K.g(K.t(0, 0, WORD, { size: WZ, face: 'geo', w: 700, fill: INK, track: 0 }) + (v ? from === 'below' ? K.r(-60, 3 - cut, 480, cut + 1, SEA) : K.r(-60, -XH - 4, 480, cut + 1, SEA) : ''), { x, y, s: z === 1 ? 0 : z }); };
const half = (v, l) => wide(312, tx(l, 36, 48, ['Covered from below', '从下面盖住'][l], { w: 600 }) + word(36, 132, 'below', v) + tx(l, 36, 192, ['Covered from above', '从上面盖住'][l], { w: 600 }) + word(36, 276, 'above', v));

/* ---------- 9. a spread and the lines it suggests ---------- 420 by 300, page margin 18, three columns of 48 with gutters of 15: x = 18, 81, 144 and 228, 291, 354; text on every 18th unit */
const RACES = [[['Thu', '周四'], ['Inner bay', '内湾'], '10.00'], [['Fri', '周五'], ['Outer buoy', '外海浮标'], '11.30'], [['Sat', '周六'], ['Rock Light', '礁石灯塔'], '09.30'], [['Sun', '周日'], ['The long one', '长距离'], '08.00']];
const shot = (x, w, sky, sea, inner) => K.clip(x, 96, w, 96, K.r(x, 96, w, 54, sky) + K.r(x, 150, w, 42, sea) + inner);
const spread = (l, o = {}) => { const W = K.ok(.9, .05, 72), off = o.off || [0, 0], strip = shot(18, 111, SEA, INK, K.c(92, 126, 13, PAPER) + boat(50, 138, .9, 0, INK)) + shot(144, 195, W, BLUE, boat(177, 143, .5, 6) + boat(212, 146, .34, 6) + boat(236, 144, .42, 6) + boat(296, 132, 1.15, 6, BUOY)) + shot(354, 48, INK, SEA, K.c(378, 150, 14, BUOY) + K.r(354, 150, 48, 42, SEA));
  return hd(l, 17, 42, ['Four days', '水上'][l], 27) + hd(l, 17, 72, ['on the water', '四天'][l], 27) + tx(l, 291, 72, WHEN[l], { size: 10.5, w: 600 }) + strip + K.para(18, 216, 111, ['The bay is sheltered, the reach is not. Bring a jacket and stay for the last race.', '湾内风平，湾外风大。带一件外套，留下来看完最后一场比赛。'][l], { size: 10.5, face: F(l), fill: INK, track: 0, lead: 18, max: 4 }) + tx(l, 144, 216, ['Day two,', '第二天'][l], { size: 10.5, fill: MUTE }) + tx(l, 144, 234, ['light wind', '微风'][l], { size: 10.5, fill: MUTE }) +
    K.g(RACES.map(([d, n, t], i) => tx(l, 228, 216 + i * 18, d[l], { size: 10.5, w: 700 }) + tx(l, 291, 216 + i * 18, n[l], { size: 10.5 }) + tx(l, 402, 216 + i * 18, t, { size: 10.5, a: 'end' })).join(''), { x: off[0] || .01, y: off[1] }) + K.l(210, 0, 210, 300, SEA, .8) + (o.lines ? [18, 144, 228, 291, 354, 402].map(x => K.guide(x, 0, x, 300, { sw: .8 })).join('') + [72, 150, 216].map(y => K.guide(0, y, 420, y, { sw: .8 })).join('') : ''); };
const trace = (l, o) => K.fig(480, 360, K.sheet(30, 30, 420, 300, spread(l, o), { bg: PAPER }));

/* ---------- 10. a numeral pushed off the sheet ---------- the same 5 in 456, moved up and to the right by `push` */
const FIVE = K.tw('5', { size: 456, face: 'geo', w: 700, track: 0 });
const cropped = (l, over, up) => sheetPic(K.t(300 + over - FIVE, 313 - up, '5', { size: 456, face: 'geo', w: 700, fill: BUOY, track: 0 }) + hd(l, 24, 352, ['The fifth race', '第五场比赛'][l], 27) + tx(l, 24, 376, ['8 June, 8 am', '6月8日 8:00'][l], { w: 600 }) + tx(l, 276, 376, WHERE[l], { a: 'end' }));

/* ---------- 11. the lighthouse mark ---------- 100 high, feet on y = 0. n dark bands; the white bands between them are not drawn */
const light = (x, y, h, n, gap = 1, c = INK) => { const H = 66, u = H / (n + (n - 1) * gap), half = v => 20 - 8 * v / H, out = []; for (let i = 0; i < n; i++) { const a = i * u * (1 + gap), b = a + u; out.push(K.poly([[-half(a), -a], [half(a), -a], [half(b), -b], [-half(b), -b]], c)); } const g = n > 3 ? 5 : 8;
  return K.g(out.join('') + K.r(-8, -H - g - 12, 16, 12, BUOY) + K.p(`M-12 ${-H - g - 12}A12 12 0 0 1 12 ${-H - g - 12}Z`, c), { x, y, s: h / 100 }); };
const mark = l => wide(336, light(114, 282, 234, 5) + [[252, 5, ['Only made', '只是'], ['smaller', '缩小']], [348, 2, ['Redrawn', '重画'], ['for small use', '小尺寸版']]].map(([x, n, a, b]) => tx(l, x - 24, 54, a[l], { w: 700 }) + tx(l, x - 24, 70, b[l], { fill: MUTE }) + light(x, 174, 72, n) + light(x, 234, 36, n) + light(x, 282, 21, n)).join(''));

/* ---------- 12. a ferry map in straight lines ---------- only level, upright and 45 degree strokes */
const seg = (d, c) => K.p(d, 'none', { stroke: c, sw: 8, join: 'round', cap: 'round' });
const stop = (x, y, n, o = {}) => K.c(x, y, o.big ? 9 : 6, PAPER, { stroke: INK, sw: o.big ? 3.5 : 2.5 }) + n;
const ferry = l => wide(336, hd(l, 24, 42, ['Ferries on race days', '比赛日渡轮'][l], 18) + seg('M342 96V300', BLUE) + seg('M42 96H138L258 216H408', BUOY) + seg('M42 252H102L258 96H408', INK) +
  [[42, 96, ['West Pier', '西码头'], 0, -16, 'start'], [120, 96, ['Old Quay', '旧埠头'], 0, 22, 'middle'], [276, 216, ['Rock Light', '礁石灯塔'], 0, 22, 'middle'], [408, 216, ['Head', '岬角'], 6, 22, 'end'], [42, 252, ['Harbour', '港口'], 0, 24, 'start'], [150, 204, ['Mill', '磨坊'], -12, -4, 'end'], [276, 96, ['Sands', '沙洲'], 0, -14, 'middle'], [408, 96, ['North Bay', '北湾'], 6, 22, 'end'], [342, 300, ['Camp', '营地'], 14, 4, 'start']].map(([x, y, n, dx, dy, a]) => stop(x, y, tx(l, x + dx - (a === 'start' && !dx ? 6 : 0), y + dy, n[l], { a }))).join('') + stop(342, 96, '', { big: 1 }) + stop(342, 216, '', { big: 1 }));

/* ---------- 14. the four laws on one plate ---------- */
const four = l => { const cell = (i, body, n) => { const x = 24 + (i % 2) * 222, y = 24 + Math.floor(i / 2) * 192; return K.sheet(x, y, 210, 156, body, { bg: PAPER }) + tx(l, x, y + 174, n[l], { w: 700 }); };
  return K.fig(480, 408, cell(0, K.g(K.p(X.b1 + X.b2.slice(8), 'none', { stroke: INK, sw: 9, cap: 'round' }) + K.p(X.a1 + X.a2.slice(8), 'none', { stroke: BUOY, sw: 9, cap: 'round' }), { x: 6, y: 5, s: .46 }), ['Continuity: two courses', '连续：两条航线']) + cell(1, unseen(26, [[72, 38], [72, 116], [138, 116]]), ['Closure: a sail not drawn', '闭合：没有画出的帆']) +
    cell(2, Array.from({ length: 12 }, (_, i) => boat(33 + (i % 4) * 48, 34 + Math.floor(i / 4) * 44, .6, [1, 2, 6, 7].includes(i) ? 32 : 0)).join(''), ['Common fate: one fleet turns', '共同命运：一支船队转向']) + cell(3, rings(37, 25, 105, 84).map((c, i) => K.c(c[0], c[1], c[2], 'none', { stroke: [INK, BUOY, BLUE][i], sw: 5 })).join(''), ['Good form: three rings', '良好形式：三个圆环'])); };

/* ---------- small pictures for the questions ---------- */
/* three courses that change places with a neighbour at each of the three stages: `swaps` = the upper line of each exchange */
const run = swaps => { const at = [0, 1, 2], way = [[0], [1], [2]]; swaps.forEach(k => { const a = at.indexOf(k), b = at.indexOf(k + 1); at[a] = k + 1; at[b] = k; at.forEach((row, i) => way[i].push(row)); }); return way; };
const tangle = (l, swaps, s, names, proof) => { const ys = [54, 144, 234], w = 98, d = run(swaps).map(rows => `M45 ${ys[rows[0]]}` + rows.slice(1).map((r, i) => `C${45 + i * w + 48} ${ys[rows[i]]} ${45 + i * w + 50} ${ys[r]} ${45 + (i + 1) * w} ${ys[r]}`).join('')); return wide(288, d.map((p, i) => i === s && proof ? '' : K.p(p, 'none', { stroke: INK, sw: 5, cap: 'round' })).join('') + (proof ? K.p(d[s], 'none', { stroke: BUOY, sw: 7, cap: 'round' }) : '') + ys.map((y, i) => K.c(45, y, 9, i === s ? BUOY : PAPER, { stroke: INK, sw: 3 }) + K.c(339, y, 9, PAPER, { stroke: INK, sw: 3 }) + tx(l, 357, y + 6, names[i][l], { size: 18, w: 600 })).join('')); };
const LEAN = [1, 0, 0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 0, 1, 0, 0, 1, 0, 1, 1];
const tack = proof => wide(300, LEAN.map((v, i) => boat(66 + (i % 5) * 75, 54 + Math.floor(i / 5) * 64, .84, v ? 24 : -24, proof && v ? BUOY : INK)).join(''));
const CO = i => small(K.p(['M24 48L100 100L176 152', 'M24 48H76L100 94L124 48H176', 'M24 60C90 60 60 97 100 97S110 60 176 60'][i], 'none', { stroke: INK, sw: 7, join: 'round', cap: 'round' }) + K.p(['M24 152L100 100L176 48', 'M24 152H76L100 106L124 152H176', 'M24 140C90 140 60 103 100 103S110 140 176 140'][i], 'none', { stroke: INK, sw: 7, join: 'round', cap: 'round' }));
const overlap = c => wide(276, K.r(108, 60, 132, 132, 'none', { stroke: INK, sw: 7 }) + K.c(258, 168, 72, 'none', { stroke: c || INK, sw: 7 }));
const tiny = (n, gap) => l => small(light(30, 82, 40, n, gap) + hd(l, 56, 62, ['Day ticket', '单日票'][l], 27) + tx(l, 57, 82, WHEN[l], { w: 600 }), 200, 120);   /* a ticket */

LS.add({ id: 'gestalt', n: ['Gestalt 2: continuity, closure, common fate', '格式塔（二）：连续、闭合、共同命运'], pic: 'eye',
  sum: ['The eye follows the smooth path, finishes what is cut, groups what moves together and picks the simplest reading. Use it to draw less and say more.', '眼睛会沿着平滑的路径走，补全被切掉的部分，把一起运动的东西看成一组，并选择最简单的解释。利用它，可以画得更少，说得更多。'],
  plates: [
    { id: 'whole', k: 'idea', h: ['The whole arrives first', '整体先出现'],
      p: [['This boat is made of 80 strokes in two colours. Heap the same strokes and it is gone. Put each one back and it appears, all at once. You did not add up strokes until they made a sail.', '这艘帆船由80条短线组成，只有两种颜色。把同样的线打散，船就不见了；把每条线放回原位，它又出现了，而且是一下子出现的。你并没有把线条一根根加起来，拼成一面帆。'],
        ['Psychologists call this emergence. No single stroke contains a sail: the sail lies in how the strokes stand to each other. The German word for such an organised whole is Gestalt, meaning form or shape. Kurt Koffka, one of the founders of the school, stressed that the whole is something different from the sum of its parts, not something more.', '心理学家把这叫作涌现。任何一条线里都没有帆：帆存在于线条之间的关系中。这种有组织的整体，德语叫 Gestalt（格式塔），意思是形式、形状。这一学派的创始人之一库尔特·考夫卡强调，整体不同于部分之和，而不是多于部分之和。']],
      fig: { k: 'flip', states: [{ n: ['In place', '放回原位'], key: 'whole', svg: l => whole(l, false) }, { n: ['The same strokes, heaped', '同样的线，打散'], key: 'heap', svg: l => whole(l, true) }] } },
    { id: 'cross', k: 'how', h: ['Continuity: the eye takes the smoothest road', '连续：眼睛走最平滑的路'],
      p: [['Four ends meet at one point. Nothing on the sheet says which belongs to which. Yet you see two courses that cross, because each one keeps its direction through the meeting point.', '四条线在一点相遇，纸上没有任何东西说明哪条接哪条。但你看到的是两条互相穿过的航线，因为每一条在经过交点时都保持了自己的方向。'],
        ['The other answer, two bent courses that only touch, fits the same ink just as well. The eye refuses it: a sudden corner is a worse guess than a smooth line. This is continuity.', '另一种解释是两条弯折的航线碰了一下，它与同样的墨线完全相符，眼睛却不接受：突然的转角不如平滑的线可信。这就是连续。']],
      fig: { k: 'flip', states: [{ n: ['As drawn', '原图'], key: 'ink', svg: l => cross(l, 'ink') }, { n: ['What you see', '你看到的'], key: 'smooth', svg: l => cross(l, 'smooth') }, { n: ['Also possible', '另一种可能'], key: 'sharp', svg: l => cross(l, 'sharp') }] } },
    { id: 'closure', k: 'how', h: ['Closure: a sail that nobody drew', '闭合：一面没有画出的帆'],
      p: [['There are three discs here, each with a corner cut out. As they grow you begin to see a sail lying on top of them, with sharp edges, even where the paper is empty. We complete what is nearly complete: closure.', '这里只有三个圆，每个都切去了一角。圆变大时，你会看到一面帆盖在它们上面，边缘清晰，哪怕那里只是空白的纸。我们会把接近完整的东西补完整，这就是闭合。'],
        ['The Italian psychologist Gaetano Kanizsa published a famous triangle of this kind in 1955. Later studies measured it: the unseen edge gets clearer as a larger share of it is really drawn. Give the eye the corners and enough of each side, and it will do the rest.', '意大利心理学家盖塔诺·卡尼萨在1955年发表了一个著名的此类三角形。后来的研究做了测量：边缘真正画出的比例越大，看不见的那部分就越清晰。给出转角和每条边足够的长度，剩下的眼睛会完成。']],
      fig: { k: 'slide', min: 12, max: 60, step: 2, start: 20, label: ['Size of the three discs', '三个圆的大小'], svg: v => kanizsa(v), unit: v => String(v),
        read: (v, l) => { const s = share(v); return s < 30 ? [false, [`${s} percent of the edge is drawn: three discs with a bite taken out.`, `边缘画出了${s}%：看到的是三个缺了一角的圆。`][l]] : s < 45 ? [true, [`${s} percent of the edge is drawn: the sail begins to show.`, `边缘画出了${s}%：帆开始显现。`][l]] : [true, [`${s} percent of the edge is drawn: the sail lies clearly on top.`, `边缘画出了${s}%：帆清楚地盖在上面。`][l]]; } } },
    { id: 'fate', k: 'how', h: ['Common fate: what turns together belongs together', '共同命运：一起转向的就是一组'],
      p: [['All 35 boats have one size, one colour and one distance. Move the slider: nine of them turn, and in that moment they are a fleet. Things that move together are seen as one thing. Max Wertheimer named this common fate in 1923.', '35艘船大小相同、颜色相同、间距相同。拖动滑块，其中九艘开始转向，就在这一刻它们成了一支船队。一起运动的东西会被看成一个整体。马克斯·韦特海默在1923年把它命名为共同命运。'],
        ['Print cannot move, but it can point. Stop the slider and the shared direction still holds the group. A turn of 2 or 3 degrees looks like bad printing. From about 15 degrees the group stands out at a glance.', '印刷品不会动，但可以有方向。停下滑块，共同的方向仍然维持着这个组。只转两三度，看起来像印歪了；大约从15度起，一眼就能看出这一组。']],
      fig: { k: 'slide', min: 0, max: 45, step: 1, start: 4, label: ['Turn of the nine boats', '九艘船的转角'], svg: (v, l) => fleet(v, l), unit: v => v + '°',
        read: (v, l) => v < 1 ? [false, ['No group: 35 equal boats.', '没有分组：35艘一样的船。'][l]] : v < 8 ? [false, ['It looks like a slip, not a fleet.', '看起来像失误，不像船队。'][l]] : v < 15 ? [true, ['The group can be found, if you look for it.', '仔细找，可以看出这一组。'][l]] : [true, ['One fleet turns away from the rest.', '一支船队转离了其余的船。'][l]] } },
    { id: 'form', k: 'how', h: ['Good form: the simplest reading wins', '良好形式：最简单的解释胜出'],
      p: [['The committee’s mark: three rings. But are there three? The same outline also cuts the sheet into seven pieces: three outer pieces, three lenses and a rounded triangle. Nobody sees the seven until someone takes them apart.', '这是组委会的标志：三个圆环。真的是三个吗？同样的轮廓也把画面切成七块：三块外侧的形状、三块透镜形，还有一个圆边三角形。没有人会看到这七块，除非把它们拆开。'],
        ['Among all readings that fit, we see the simplest, the most regular and the most even one. Wertheimer called this tendency Prägnanz, often translated as good form. For a designer it is a rule of economy: build a mark from whole, regular shapes, and the reader remembers three things and not seven.', '在所有说得通的解释中，我们看到的是最简单、最规则、最匀称的那一个。韦特海默把这种倾向称为 Prägnanz，常译为良好形式。对设计师来说，这是一条节约的原则：用完整、规则的形状组成标志，读者要记住的就是三样东西，而不是七样。']],
      fig: { k: 'flip', states: [{ n: ['As drawn', '原图'], key: 'drawn', svg: l => good(l, 'drawn') }, { n: ['Three rings', '三个圆环'], key: 'rings', svg: l => good(l, 'rings') }, { n: ['Seven pieces', '七块碎片'], key: 'pieces', svg: l => good(l, 'pieces') }] } },
    { id: 'pair', k: 'how', h: ['Parallel and mirrored lines pair up', '平行和镜像的线会结成一对'],
      p: [['Two curves on each sheet, drawn with the same pen. When they run side by side at a constant distance, they become the two edges of one band: a rope, a river, a road. When one mirrors the other, they enclose a body, even though both ends stay open. When neither is true, they are two separate lines.', '每张纸上有两条曲线，用同样的笔画成。它们以固定的距离并行时，就成了同一条带子的两条边：绳子、河流或道路。它们互为镜像时，就围出一个形体，哪怕两端没有封口。两者都不成立时，就只是两条各自的线。'],
        ['So columns of text with parallel edges read as columns without any rule between them, and a symmetric mark holds together with its outline half open.', '所以，边缘平行的文字栏不需要分隔线也能看出是栏；对称的标志即使轮廓半开，也不会散。']],
      fig: { k: 'svg', svg: pairs } },
    { id: 'behind', k: 'why', h: ['Why the eye finishes things', '眼睛为什么会补全'],
      p: [['In the world, things stand in front of other things. A boat hides part of the sun, a wave hides part of the hull. An eye that saw only the visible pieces would see a world of scraps. So it assumes that edges go on behind whatever covers them.', '在现实世界里，东西总是互相遮挡。船挡住一部分太阳，浪挡住一部分船身。如果眼睛只看到露出来的碎片，世界就是一堆残片。所以它会假定：边缘在遮挡物后面继续延伸。'],
        ['The poster relies on that. Lift the pieces off: the sun is bitten, the hull is a strip. On the sheet you never notice, and you get depth for nothing: whatever is completed must lie behind.', '这张海报正是利用了这一点。把各块拿下来看：太阳缺了口，船身只剩一条。放在画面里你却不会察觉，还白得了一层纵深：被补全的东西，一定在后面。']],
      fig: { k: 'flip', states: [{ n: ['The poster', '海报'], key: 'poster', svg: l => behind(l, 'poster') }, { n: ['What is really there', '实际画出的'], key: 'lifted', svg: l => behind(l, 'lifted') }, { n: ['What you add', '你补上的'], key: 'added', svg: l => behind(l, 'added') }] } },
    { id: 'half', k: 'measure', h: ['Measure: how much can you hide?', '衡量：可以遮住多少？'],
      p: [['Closure has a limit, and you can find it. Cover a form step by step and note where a fresh reader fails. Here the water rises over one word and comes down over the other.', '闭合是有限度的，而且可以测出来。一步一步遮住一个形状，记下没看过它的人在哪里认不出。这里的水面从下面淹没一个词，从上面盖住另一个。'],
        ['At 50 percent the upper halves still say “course”, while in the lower halves the r could be an i and the e a c. The tops of Latin letters differ more than their feet. Edmund Huey reported this in a book on reading in 1908.', '遮到50%时，上半截仍能读出 course（航线），下半截里的 r 却可能是 i，e 也可能是 c。拉丁字母的顶部比底部差别更大。埃德蒙·休伊在1908年一本关于阅读的书里就提到过这一点。'],
        ['So hide what carries little and keep what carries much. Past experience helps too: you finish this word because you know it.', '所以，遮住信息少的部分，留下信息多的部分。以往的经验也在帮忙：你能补全这个词，是因为你认识它。']],
      fig: { k: 'slide', min: 0, max: 80, step: 5, start: 25, label: ['Hidden share of the letters', '字母被遮住的比例'], svg: (v, l) => half(v, l), unit: v => v + '%',
        read: (v, l) => v <= 30 ? [true, ['Both words are easy to read.', '两个词都很容易读。'][l]] : v <= 55 ? [true, ['The upper word holds. The lower one starts to guess.', '上面的词还能读，下面的开始要猜。'][l]] : [false, ['Too much is gone: closure fails.', '遮得太多：闭合失效了。'][l]] } },
    { id: 'trace', k: 'measure', h: ['Trace the lines a page suggests', '描出页面暗示的线'],
      p: [['Alignment is continuity with gaps in it. When edges share one position, the eye joins them into a line that is not printed. Lay tracing paper over a layout and draw every such line. Few long lines mean order; many short ones mean noise.', '对齐就是带有间断的连续。当几条边处在同一个位置时，眼睛会把它们连成一条没有印出来的线。把描图纸盖在版面上，画出所有这样的线：线少而长，说明有秩序；线多而短，说明杂乱。'],
        ['On this spread, six upright lines carry everything. Three photographs share one horizon, so they read as a strip that runs through the fold. The text starts on one baseline on both pages.', '这个跨页只用六条竖线就承载了全部内容。三张照片共用一条地平线，所以看起来是一条穿过订口的长带。左右两页的文字从同一条基线开始。']],
      fig: { k: 'flip', states: [{ n: ['The spread', '跨页'], key: 'page', svg: l => trace(l) }, { n: ['Its lines', '它的线'], key: 'lines', svg: l => trace(l, { lines: 1 }) }] } },
    { id: 'crop', k: 'break', h: ['Cut it, and mean it', '要切，就切得果断'],
      p: [['A form cut by the edge of the sheet is closure used as drama. The reader finishes the numeral outside the paper, so the poster seems larger than it is.', '被纸边切断的形状，是用闭合制造戏剧感。读者会在纸张之外把数字补完，于是海报显得比实际更大。'],
        ['The cut has to be decided. On the left only a sliver is missing: it looks like a trimming error. On the right about a quarter of the width is gone and the 5 is still a 5, because its flag, stem and bowl are all there. Cut deep, but keep the parts that tell this form from its neighbours. A 5 without its flag is close to a 3.', '切口必须果断。左边只切掉一点点，看起来像裁切失误。右边切掉了大约四分之一的宽度，5仍然是5，因为横旗、竖笔和圆弧都还在。可以切得很深，但要留下让它区别于相似形状的部分。没有了横旗，5就很像3。']],
      fig: { k: 'duo', bad: l => cropped(l, 23, 3), good: l => cropped(l, 82, 36) } },
    { id: 'mark', k: 'real', h: ['Marks drawn with the fewest parts', '用最少的部分画标志'],
      p: [['The panda of WWF was first drawn by Peter Scott in 1961 and simplified over the years to a few black patches. No line closes the white head and back: the paper does it. This lighthouse works the same way. Its white bands are not drawn, yet the tower stands whole.', '世界自然基金会（WWF）的熊猫标志最初由彼得·斯科特在1961年绘制，后来逐步简化成几块黑色。白色的头部和背部没有线条封口，由纸张来完成。这座灯塔用的是同样的办法：白色条带并没有画出来，塔身却是完整的。'],
        ['Closure needs gaps the eye can see. Shrink the mark and the gaps close up: ink spreads, pixels blur. Good marks therefore come in a second drawing for small sizes, with fewer parts and wider gaps.', '闭合需要看得见的空隙。标志缩小后，空隙会糊在一起：油墨会扩散，像素会模糊。所以好的标志会为小尺寸另画一版，部分更少，空隙更宽。']],
      src: ['The panda is the mark of WWF, founded as the World Wildlife Fund in 1961. The lighthouse is the game’s own.', '熊猫是世界自然基金会（WWF）的标志，该机构成立于1961年。灯塔为游戏自绘。'], fig: { k: 'svg', svg: mark } },
    { id: 'ferry', k: 'real', h: ['A map made of continuity', '一张靠连续性成立的地图'],
      p: [['The lesson before this one showed Harry Beck’s diagram of the London Underground, published in 1933. Look now at what such lines do where they meet. They run level, upright or at 45 degrees, they bend rarely, and through a crossing they go straight on.', '上一课讲过哈里·贝克的伦敦地铁线路图，出版于1933年。现在来看这样的线在相遇的地方怎么走：它们只取水平、垂直或45度方向，很少转弯，穿过交叉点时始终笔直向前。'],
        ['That is continuity at work: the eye never has to choose. On this ferry map the orange and the dark line cross without a stop, and nobody changes boats there. Where you can change, a large ring interrupts the lines on purpose.', '这正是连续在起作用：眼睛从不需要做选择。在这张渡轮图上，橙线与深色线交叉处没有停靠点，没有人会在那里换船。可以换乘的地方，则用大圆环有意把线打断。']],
      src: ['The idea is from Harry Beck’s Underground diagram, London, 1933. The map here is the game’s own, in that manner.', '方法出自哈里·贝克的伦敦地铁线路图，1933年。此图为游戏自绘，仅采用其手法。'], fig: { k: 'svg', svg: ferry } },
    { id: 'miss', k: 'miss', h: ['When things just touch', '刚好碰上的时候'],
      p: [['On the left the sun meets the edge of the sail at one point. Such a tangent is the worst of all distances: the two outlines run into one another, the eye cannot tell which is in front, and the spot pulls like a magnet. Overlap clearly or leave a clear gap.', '左边的太阳与帆的边缘只在一点相碰。这种相切是所有距离中最糟的：两条轮廓连到一起，眼睛分不清谁在前面，那一点还会像磁铁一样吸引视线。要么明确地重叠，要么留出明确的间隔。']],
      list: [['A rule halfway between two lines of text: it seems to underline the wrong one.', '横线正好在两行字中间：看起来像给错误的那一行画了下划线。'], ['An edge in a photograph that happens to continue the edge of a text block.', '照片里的某条边碰巧接上了文字块的边缘。'], ['A mark with hairline gaps, used at the size of a fingernail.', '空隙细如发丝的标志，用在指甲盖大小的地方。'], ['One arrow or one figure that faces against the group it belongs to.', '某个箭头或人物的朝向，与它所属的那一组相反。']],
      fig: { k: 'duo', bad: l => sheetPic(poster(l, TOUCH)), good: l => sheetPic(poster(l, OVER)) } },
    { id: 'look', k: 'look', h: ['What to look for', '测验时看什么'],
      p: [['In the test you will follow lines, judge cut and unfinished forms, find what holds a group together and spot the place where two things touch by accident.', '测验会让你跟随线条，判断被切断和未画完的形状，找出一组东西靠什么结合，并发现两样东西意外相碰的地方。']],
      list: [['At a crossing, follow the path that keeps its direction.', '在交叉处，跟着保持方向的那条路走。'], ['For a cut form, ask what is still there: are the telling parts left?', '对被切断的形状，看还留下什么：最能说明身份的部分还在吗？'], ['If size, colour and distance are equal, compare directions.', '如果大小、颜色、间距都相同，就比较方向。'], ['Name the simplest set of whole shapes that would give this outline.', '说出能构成这个轮廓的最简单的一组完整形状。'], ['Lay a ruler along the edges. Which block steps out of line?', '用尺子比一比各条边。哪一块离开了那条线？']],
      fig: { k: 'svg', svg: four } }
  ],
  cards: [
    { id: 'c1', at: 'cross', make: R => { const swaps = [[0, 1, 0], [1, 0, 1], [0, 1, 1], [1, 0, 0]][Math.floor(R() * 4)], P = [['Pier', '码头'], ['Sands', '沙洲'], ['Light', '灯塔'], ['Camp', '营地'], ['Quay', '埠头']].map(n => [R(), n]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(n => n[1]), s = Math.floor(R() * 3);
        return { q: ['A boat leaves the orange buoy. Where does the eye take it?', '一艘船从橙色浮标出发。眼睛会把它带到哪里？'], fig: l => tangle(l, swaps, s, P, false), after: l => tangle(l, swaps, s, P, true), opts: P, a: run(swaps)[s][3],
          why: ['At each crossing the eye stays on the line that keeps its direction. That is continuity: nothing else in the picture tells the courses apart.', '在每个交叉点，眼睛都会留在保持方向的那条线上。这就是连续：图中没有别的东西能区分这些航线。'] }; } },
    { id: 'c2', at: 'closure', q: ['In which picture do you see a sail that nobody drew?', '哪一张图里能看到一面没有画出的帆？'], a: 1,
      pics: [() => small(unseen(36, [[58, 52], [58, 148], [142, 148]], [150, 200, 120])), () => small(unseen(36, [[58, 52], [58, 148], [142, 148]])), () => small([[58, 52], [58, 148], [142, 148]].map(([x, y]) => K.c(x, y, 36, INK)).join(''))],
      why: ['The three cuts point at each other, so their edges can be joined into three straight sides. Turn the cuts away, or leave the discs whole, and there is nothing to complete.', '三个切口彼此相对，边缘可以连成三条直边。把切口转开，或让圆保持完整，就没有东西可以补全。'] },
    { id: 'c3', at: 'fate', q: ['What sorts these twenty boats into two fleets?', '是什么把这二十艘船分成了两支船队？'], fig: () => tack(false), after: () => tack(true), a: 2,
      opts: [['Their size', '它们的大小'], ['The distance between them', '它们之间的距离'], ['The way they lean', '它们倾斜的方向']],
      why: ['Size, colour and spacing are equal everywhere. Half of the boats lean one way and half the other, and a shared direction is enough to make a group, even when its members are scattered.', '大小、颜色、间距处处相同。一半船向一边倾斜，另一半向另一边。共同的方向足以形成一组，哪怕成员是分散的。'] },
    { id: 'c4', at: 'form', q: ['What does the eye take this outline to be?', '眼睛会把这个轮廓看成什么？'], fig: () => overlap(), after: () => overlap(BUOY), a: 1,
      opts: [['Three odd pieces that fit together', '三块拼在一起的不规则碎片'], ['A square and a ring that overlap', '一个方框和一个圆环重叠'], ['One shape with a dented corner', '一个缺了角的形状']],
      why: ['Two whole, regular shapes explain every line with the least effort. The three pieces are there as well, but they are irregular, so the eye passes them over.', '两个完整、规则的形状就能以最省力的方式解释所有线条。那三块碎片同样存在，但它们不规则，所以眼睛会略过。'] },
    { id: 'c5', at: 'pair', q: ['Which two lines are read as the edges of one band?', '哪一组的两条线会被看成同一条带子的两边？'], a: 2,
      pics: [2, 1, 0].map(i => () => small(K.g(PAIRS[i].slice(0, 2).map(d => K.p(d, 'none', { stroke: INK, sw: 6, cap: 'round' })).join(''), { x: [46, 34, 34][i], y: 6 }))),
      why: ['They bend together and stay the same distance apart from top to bottom. Parallel lines pair up, so you see a rope or a river and not two strokes.', '它们一起弯曲，从上到下保持相同的距离。平行的线会结成一对，所以你看到的是绳子或河流，而不是两笔。'], wrong: [['These two run in different directions and share nothing.', '这两条走向不同，没有共同之处。'], ['These mirror each other, so they enclose a body and not a band.', '这两条互为镜像，围出的是一个形体，而不是一条带子。'], null] },
    { id: 'c6', at: 'half', q: ['Half of the letters’ height is under water. Which word is easier to read?', '字母有一半高度淹在水里。哪一个词更容易读？'], a: 0, pics: [() => small(word(14, 78, 'below', 50, { z: .478 }), 200, 120), () => small(word(14, 78, 'above', 50, { z: .478 }), 200, 120)],
      why: ['The tops of Latin letters carry more of the difference. With the feet hidden you still tell c from e and u from r; with the tops hidden the r could be an i and the e a c.', '拉丁字母的顶部包含更多差别。遮住底部，仍能分清 c 与 e、u 与 r；遮住顶部，r 就可能是 i，e 就可能是 c。'] },
    { id: 'c7', at: 'crop', q: ['Which poster cuts its numeral with decision and still says 5?', '哪一张海报把数字切得果断，而且仍然能看出是5？'], a: 1, pics: [l => cropped(l, 23, 3), l => cropped(l, 82, 36), l => cropped(l, 200, 36)],
      why: ['About a quarter of the numeral is gone, clearly on purpose, and its flag, stem and bowl remain. A sliver looks like an accident, and with most of the width gone the numeral can no longer be named.', '数字被切掉了大约四分之一，显然是有意的，而横旗、竖笔和圆弧都还在。只切一丝像是意外，而大半宽度都没有了，就认不出是什么数字。'] },
    { id: 'c8', at: 'miss', q: ['What should the designer of this poster correct first?', '这张海报的设计师应该先改哪里？'], fig: l => sheetPic(poster(l, TOUCH)), after: l => sheetPic(poster(l, TOUCH), K.c(194.5, 165.6, 15, 'none', { stroke: NOTE, sw: 1.4 })), a: 0,
      opts: [['The sun and the sail, which just touch', '刚好碰在一起的太阳和帆'], ['The hull, which is partly hidden by the sea', '被海水挡住一部分的船身'], ['The name, which stands on the water', '放在水面上的名称']],
      why: ['The disc meets the sail at a single point. Such a tangent joins two outlines and flattens the space. Slide the sun behind the sail or pull it clearly away.', '圆形与帆只在一点相碰。这种相切把两条轮廓粘在一起，也压平了空间。把太阳移到帆后面，或者明显地拉开。'], wrong: [null, ['A clear overlap is good: the eye completes the hull and reads the water as nearer.', '明确的重叠是好事：眼睛会补全船身，并看出水在更前面。'], ['The type sits on an even field with strong contrast.', '文字放在均匀的底色上，对比也足够强。']] },
    { id: 'c9', at: 'trace', q: ['One block of this spread steps out of the lines that the others share. Which one?', '这个跨页里有一块内容离开了其他内容共用的线。是哪一块？'], fig: l => trace(l, { off: [9, 8] }), after: l => trace(l, { off: [9, 8], lines: 1 }), a: 2,
      opts: [['The title', '标题'], ['The three photographs', '三张照片'], ['The list of races', '比赛列表']],
      why: ['With the lines drawn in, the list stands to the right of its columns and below the baseline that the text on the left page begins with. Every other edge lies on a line.', '画出这些线就能看到，列表偏到了各栏的右边，也低于左页文字开始的那条基线。其他所有边都落在线上。'] },
    { id: 'c10', at: 'mark', q: ['The mark is printed this small on a ticket. Which drawing still shows a tower with white bands?', '标志在门票上只印这么小。哪一版仍能看出带白色条带的塔？'], a: 1, pics: [tiny(7, .3), tiny(2, 1), tiny(5, .3)],
      why: ['Fewer parts and a wide gap survive the small size. Thin gaps close up, and with them goes the closure that made the tower.', '部分更少、空隙更宽的画法经得起缩小。细空隙会糊住，靠它们成立的闭合也随之消失。'] },
    { id: 'c11', at: 'ferry', q: ['Two ferry lines pass each other without a stop. Which drawing says so most clearly?', '两条渡轮线路互相穿过，中间不停靠。哪一种画法最清楚？'], a: 0, pics: [0, 1, 2].map(i => () => CO(i)),
      why: ['Both lines go straight through the crossing, so each can be followed without a thought. In the other two the lines bend towards each other and turn back: they seem to meet, or to swap.', '两条线都笔直穿过交叉点，不用想就能跟住。另外两种画法里，线条互相靠拢又折回：看起来像是相接，或者互换了。'] }
  ] });
})(globalThis);
