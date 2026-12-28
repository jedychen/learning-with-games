/* Lesson: breaking the grid. One subject runs through it: the poster of a kite day on a beach. The kite is a square of the grid that got away.
   THE SHEET is 300 by 432, margins 24, a grid of 4 by 6 square fields of 54 with gutters of 12 (4 x 54 + 3 x 12 = 252; 6 x 54 + 5 x 12 = 384).
   The capitals of the title are exactly one field high (54), and four lines of text fill one field, from the top of the first capitals to the last baseline (leading 15.55). Type: 10.5 and the title.
   Four tones: sky, night blue, and a kite of two reds. */
(function (root) {
'use strict';
const G = root.GD || require('./core.js'), K = root.KIT || require('./kit.js'), LS = root.LESSONS || require('./lessons.js');
const SKY = K.ok(.935, .026, 218), INK = K.ok(.26, .075, 262), RED = K.ok(.6, .215, 30), DEEP = K.ok(.49, .185, 27), SUN = K.ok(.87, .15, 92), WHITE = K.ok(.985, .008, 218), NOTE = K.C.note, BLUE = K.C.blue;
const W = 300, H = 432, M = 24, F = 54, S = 66, X = i => M + i * S, Y = j => M + j * S, SP = n => n * S - 12;
const TS = F / K.M('geo').cap, f = l => l ? 'hei' : 'geo', body = l => ({ size: 10.5, face: f(l), fill: INK, track: l ? 0 : .01, lead: L }), cap = 10.5 * K.M('geo').cap, L = (F - cap) / 3;
const FW = W + 36, FH = H + 36, on = b => K.g(b, { x: 18, y: 18 });
const sheetPic = (b, over = '', o = {}) => K.fig(o.w || FW, FH, K.sheet(18, 18, W, H, b, { bg: o.bg || SKY }) + on(over));
const grid = K.grid({ w: W, h: H, m: M, cols: 4, gut: 12, rows: 6 });
const fields = (c = NOTE, fill = .07) => { let s = ''; for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) s += K.r(X(i), Y(j), F, F, c, { op: fill }) + K.r(X(i), Y(j), F, F, 'none', { stroke: c, sw: .5, op: .7 }); return s; };

/* ---------- words ---------- */
const TT = [['Kite', 'Day'], ['风筝', '节']];
const WHEN = [[['Sunday 12 April', 1], ['from 10 in the morning', 0], ['North Beach', 0]], [['4月12日 星期日', 1], ['上午10点开始', 0], ['北海滩', 0]]];
const PROG = [['10.00', ['Build a kite', '动手做风筝']], ['12.00', ['Small kites', '小风筝']], ['14.00', ['Large kites', '大风筝']], ['16.00', ['All at once', '一起放飞']]];
/* the first capital, or the top of the first Chinese character, touches y */
const title = (l, x, y, o = {}) => { const { dy = [0, 0], dx = [0, 0], s = 1, ...rest } = o; return TT[l].map((t, i) => l ? K.t(x - 3 * s + dx[i], y + (F - 5 + i * S) * s + dy[i], t, { size: 64 * s, w: 700, face: 'hei', fill: INK, track: 0, ...rest }) : K.t(x - (i ? 6 : 6) * s + dx[i], y + (F + i * S) * s + dy[i], t, { size: Math.round(TS * s * 10) / 10, w: 700, face: 'geo', fill: INK, track: -.025, ...rest })).join(''); };
const when = (l, x, y, o = {}) => WHEN[l].map(([t, b], i) => K.t(x, y + cap + i * L, t, { ...body(l), w: b ? 700 : 400, ...o })).join('');
const prog = (l, x, y, o = {}) => PROG.map(([h, t], i) => K.t(x, y + cap + i * L, h, { ...body(0), w: 700, ...o }) + K.t(x + (o.col || 36), y + cap + i * L, t[l], { ...body(l), ...o })).join('');

/* ---------- the kite ---------- a square of side s about (0, 0), folded along its diagonals */
const kite = (cx, cy, s, rot, o = {}) => { const h = s / 2, a = o.a || RED, b = o.b || DEEP; return `<g transform="translate(${Math.round(cx * 10) / 10} ${Math.round(cy * 10) / 10}) rotate(${Math.round(rot * 10) / 10})">` + K.r(-h, -h, s, s, a) + K.poly([[-h, -h], [h, -h], [0, 0]], b) + K.poly([[-h, h], [h, h], [0, 0]], b) + (o.plain ? '' : K.l(-h, -h, h, h, SKY, Math.max(.6, s / 150)) + K.l(h, -h, -h, h, SKY, Math.max(.6, s / 150))) + '</g>'; };
/* the corner of the kite the string is tied to (the lower left one of the square) */
const knot = (cx, cy, s, rot) => { const a = rot * Math.PI / 180, x = -s / 2, y = s / 2; return [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)]; };
const string = (p, x = M, y = Y(4) + F, sag = 1) => { const d = Math.max(0, y - p[1]); return K.p(`M${p[0].toFixed(1)} ${p[1].toFixed(1)}Q${(p[0] - (p[0] - x) * .22).toFixed(1)} ${(y - d * .12 * sag).toFixed(1)} ${x} ${y}`, 'none', { stroke: INK, sw: 1 }); };
/* v = how far the kite has left its fields (columns 3 and 4, rows 4 and 5): 0 to 192. It rises, drifts to the right and turns */
const flight = v => ({ x: 216 + v * .16, y: 282 - v * .987, rot: v * .19 });
const fly = v => { const k = flight(v), p = knot(k.x, k.y, 120, k.rot); return string(p) + kite(k.x, k.y, 120, k.rot); };
const words = l => title(l, X(0), Y(0)) + when(l, X(0), Y(5)) + prog(l, X(2), Y(5));
const FAR = 184, poster = (l, v = FAR) => fly(v) + words(l);

/* ---------- the whole grid turned ---------- the sheet stays, the grid under it turns by 45 degrees. Inside, nothing is loose: steps of 59.4 (nine tenths of 66), all left edges on one line */
const T = { s: .9, u: -126, v: -62 }, TX = i => T.u + i * S * T.s, TY = j => T.v + j * S * T.s;
const turned = (l, show) => `<g transform="translate(${W / 2} ${H / 2}) rotate(-45)">` + title(l, TX(0), TY(0), { s: T.s, fill: WHITE }) + when(l, TX(0), TY(2), { fill: WHITE }) + prog(l, TX(2), TY(2), { fill: WHITE }) + kite(TX(3) + 60 * T.s, TY(-1) + 60 * T.s, 120 * T.s, 0, { a: WHITE, b: INK, plain: 1 }) +
  (show ? Array.from({ length: 100 }, (_, n) => K.r(TX(n % 10 - 3), TY(Math.floor(n / 10) - 4), F * T.s, F * T.s, 'none', { stroke: SUN, sw: .8 })).join('') : '') + '</g>';

/* ---------- three more ways out ---------- */
const flown = (cx, cy, s, rot, o) => string(knot(cx, cy, s, rot)) + kite(cx, cy, s, rot, o);
const LIGHT = { a: K.ok(.76, .15, 48), b: RED };   /* a lighter kite wherever dark letters lie on it */
const overlap = l => flown(165, 164, 168, 24, LIGHT) + words(l);
const bleed = l => flown(276, 200, 220, 33) + words(l);
const huge = l => kite(206, 58, 450, 21) + title(l, X(0), Y(0), { fill: WHITE }) + when(l, X(0), Y(5), { fill: INK }) + prog(l, X(2), Y(5), { fill: INK });

/* ---------- no columns, one axis ---------- the string is the only line, and every line of text begins on it */
const AX = y => 72 + (408 - y) * .24, axisPage = (l, show) => { const a = Math.atan(.24) * 180 / Math.PI, b = K.l(AX(130), 130, AX(414), 414, INK, 1) + kite(AX(84), 84, 96, a + 45) + TT[l].map((t, i) => { const y = 211 + i * 59, sz = l ? 58 : 66; return K.t(AX(y - sz * .35) + 12 - (l ? 2 : 4), y, t, { size: sz, w: 700, face: f(l), fill: INK, track: l ? 0 : -.025 }); }).join('') +
  WHEN[l].map(([t, w], i) => { const y = 301 + i * L; return K.t(AX(y - 4) + 12, y, t, { ...body(l), w: w ? 700 : 400 }); }).join('') + PROG.map(([h, t], i) => { const y = 301 + (i + 3) * L; return K.t(AX(y - 4) + 12, y, h, { ...body(0), w: 700 }) + K.t(AX(y - 4) + 48, y, t[l], body(l)); }).join('');
  return b + (show ? K.guide(AX(-10), -10, AX(442), 442, { sw: 1.4 }) + K.guide(AX(-10) + 12, -10, AX(442) + 12, 442, { sw: .7 }) : ''); };

/* ---------- too many breaks ---------- */
const loud = l => fly(FAR) + `<g transform="rotate(-9 90 90)">${title(l, X(0) + 4, Y(0) + 18)}</g>` + `<g transform="rotate(11 80 370)">${when(l, X(0) + 6, Y(5) + 2)}</g>` + `<g transform="rotate(-12 210 370)">${prog(l, X(2) + 12, Y(5) - 8)}</g>`;
const sloppy = l => { const k = flight(7), p = knot(k.x + 3, k.y, 120, 2.2); return string(p) + kite(k.x + 3, k.y, 120, 2.2) + title(l, X(0), Y(0), { dx: [0, 6], dy: [0, -3] }) + when(l, X(0) + 5, Y(5) + 4) + prog(l, X(2) - 6, Y(5) - 3); };

/* ---------- the cover test ---------- one break that carries the message, one that carries nothing */
const plain = l => words(l), tilt = (l, deg, v = 0) => fly(v) + title(l, X(0), Y(0)) + `<g transform="translate(0 15) rotate(${deg} ${X(0)} ${Y(5)})">${when(l, X(0), Y(5))}</g>` + prog(l, X(2), Y(5));

/* ---------- the programme of the day: a page to look things up in ---------- */
const DAY = [['10.00', ['Build a kite', '动手做风筝'], ['Tent', '帐篷']], ['10.30', ['Knots and lines', '绳结与放线'], ['Tent', '帐篷']], ['11.15', ['First flight', '第一次试飞'], ['Dune', '沙丘']], ['12.00', ['Small kites', '小风筝'], ['Beach', '沙滩']], ['13.00', ['Soup and bread', '热汤与面包'], ['Pier', '码头']], ['14.00', ['Large kites', '大风筝'], ['Beach', '沙滩']], ['15.00', ['Kites with tails', '长尾风筝'], ['Dune', '沙丘']], ['16.00', ['All at once', '一起放飞'], ['Beach', '沙滩']]];
const table = l => DAY.map(([h, a, b], i) => { const y = Y(2) + i * 33; return K.l(M, y - 9, W - M, y - 9, INK, i ? .5 : 1.4) + K.t(X(0), y + cap, h, { ...body(0), w: 700 }) + K.t(X(1), y + cap, a[l], body(l)) + K.t(X(3), y + cap, b[l], body(l)); }).join('') + K.l(M, Y(2) + 8 * 33 - 9, W - M, Y(2) + 8 * 33 - 9, INK, .5);
const programme = (l, deg = 0) => (l ? K.t(X(0) - 2, Y(0) + F - 5, '全天安排', { size: 58, w: 700, face: 'hei', fill: INK, track: 0 }) : K.t(X(0) - 3, Y(0) + F, 'The day', { size: Math.floor(K.fit('The day', 255, { w: 700, face: 'geo', track: -.025 })), w: 700, face: 'geo', fill: INK, track: -.025 })) + (deg ? `<g transform="rotate(${deg} ${W / 2} ${Y(4) - 6})">${table(l)}</g>` : table(l));

/* ---------- the same planes upright and turned ---------- an original composition in the manner of De Stijl; the frame stays, the grid under it turns */
const planes = deg => { const N = K.ok(.2, .01, 60), P = K.ok(.96, .012, 90), R1 = K.ok(.57, .2, 29), Bl = K.ok(.42, .15, 262), Ye = K.ok(.86, .16, 92), Gr = K.ok(.86, .008, 90), v = [-360, -96, -24, 78, 360], h = [-360, -120, 36, 108, 360], fill = [[P, Gr, P, Bl], [P, P, R1, P], [Ye, P, P, Gr], [P, N, P, P]];
  const b = fill.map((row, j) => row.map((c, i) => K.r(v[i], h[j], v[i + 1] - v[i], h[j + 1] - h[j], c)).join('')).join('') + v.slice(1, 4).map((x, i) => K.r(x - [5, 3, 5][i], -360, [10, 6, 10][i], 720, N)).join('') + h.slice(1, 4).map((y, i) => K.r(-360, y - [4, 6, 3][i], 720, [8, 12, 6][i], N)).join('');
  return K.fig(420, 420, K.r(0, 0, 420, 420, K.ok(.93, .006, 90)) + K.sheet(45, 45, 330, 330, `<g transform="translate(165 165) rotate(${deg})">${b}</g>`, { bg: P })); };

/* ---------- two grids in collision ---------- an original page in the manner of the Basel experiments: steps, bars, screens of dots, letters set apart */
const DOT = (x, y, w, h, g, r0, r1, c) => { let s = ''; for (let j = 0; j * g < h; j++) for (let i = 0; i * g < w; i++) s += K.c(x + (i + (j % 2 ? .5 : 0)) * g, y + j * g, r0 + (r1 - r0) * (j * g / h), c); return s; };
const collide = (l, show) => { const A = 14, B2 = b => `<g transform="translate(168 236) rotate(${-A})">${b}</g>`, spaced = l ? '一起放飞' : 'ALL AT ONCE';
  const stairs = [0, 1, 2, 3, 4].map(i => K.r(X(0) + i * 33, Y(5) - i * 33 + 21, i ? 312 - i * 33 : 123, 33, i % 2 ? WHITE : INK)).join('');
  return K.clip(0, 0, W, H, DOT(0, 0, 306, 200, 6, 2.5, .5, INK)) + stairs + B2(K.r(-240, -66, 480, 54, RED) + K.r(-240, 0, 480, 6, INK) + K.r(66, -198, 54, 120, WHITE) + kite(-6, -138, 120, 0) + (l ? K.t(-132 - 2, -20, '风筝节', { size: 50, w: 700, face: 'hei', fill: WHITE, track: 0 }) : K.t(-132 - 4, -24, 'Kite Day', { size: 52, w: 700, face: 'geo', fill: WHITE, track: -.025 })) + K.t(-132, 24, spaced, { size: l ? 12 : 10.5, w: 700, face: f(l), fill: INK, track: l ? .8 : .24 })) +
    K.r(0, Y(0) - 9, X(1) + F + 9, F + 6, WHITE) + when(l, X(0), Y(0)) + K.r(X(2) - 9, Y(5) - 9, 170, F + 40, WHITE) + prog(l, X(2), Y(5)) + (show ? fields(BLUE, 0) + B2(Array.from({ length: 60 }, (_, n) => K.r(-198 + (n % 6) * 66, -264 + Math.floor(n / 6) * 66, 54, 54, 'none', { stroke: SUN, sw: 1 })).join('')) : ''); };

/* ---------- the poster with its reasons ---------- */
const reasons = l => { const k = flight(FAR), q = knot(k.x, k.y, 120, k.rot), d = 396 - q[1], MID = [.25 * q[0] + .5 * (q[0] - (q[0] - M) * .22) + .25 * M, .25 * q[1] + .5 * (396 - 54 - (d - 54) * .12) + .25 * 342], x = W + 12, n = (px, py, y, a) => K.l(px, py, x, y, NOTE, .6) + K.c(px, py, 1.8, NOTE) + K.tt(x + 5, y + 4 - (a.length - 1) * 7, a, { size: 12, lead: 14, w: 500, face: l ? 'hei' : 'grot', fill: NOTE, track: 0 });
  return K.fig(462, FH, K.sheet(18, 18, W, H, poster(l), { bg: SKY }) + on(fields(NOTE, .04) + n(284, 132, 132, [['one break,', 'and large'], ['只有一处，', '而且很大']][l]) + n(MID[0], MID[1], 250, [['a reason:', 'it flies'], ['有理由：', '它在飞']][l]) + n(X(3) + 24, Y(5) + 24, Y(5) + 16, [['all the rest', 'in its fields'], ['其余都在', '各自的区域']][l]))); };

/* ---------- the exception needs a rule ---------- sixteen kites; the same one has left on both sheets, by the same amount. Only the other fifteen differ */
const AWAY = 6, JIT = [[7, -9, 21], [-8, 6, -34], [9, 8, 12], [-4, -9, 40], [-3, 9, -15], [6, 5, 33], [0, 0, 0], [6, -7, -26], [5, 6, -41], [-9, -5, 17], [9, -8, 29], [-6, 7, -20], [-2, -9, 36], [9, 4, -12], [-5, 6, 24], [3, -6, -38]];
const lone = (x, y, s, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})">${K.r(-s / 2 - 2, -s / 2 - 2, s + 4, s + 4, SKY)}</g>` + kite(x, y, s, rot);   /* a rim of sky, so that it flies over its neighbours */
const flock = (l, order) => { let s = '', last = ''; for (let n = 0; n < 16; n++) { const x = M + 21 + (n % 4) * 70, y = M + 21 + Math.floor(n / 4) * 70, j = JIT[n]; if (n === AWAY) last = lone(x + 30, y - 32, 42, 30); else s += order ? kite(x, y, 42, 0) : kite(x + j[0], y + j[1], 42, j[2]); } s += last;
  return s + K.t(X(0) - (l ? 1 : 2), Y(5) + (l ? 22 : 19), ['All at once', '一起放飞'][l], { size: 27, w: 700, face: f(l), fill: INK, track: l ? 0 : -.01 }) + K.t(X(0), Y(5) + F, ['Sunday 12 April, 16.00', '4月12日 星期日 16.00'][l], body(l)); };

/* ---------- small sheets for the questions ---------- 200 by 260, margin 16, fields of 48, gutters of 12: large parts only */
const mini = (l, v, o = {}) => { const m = i => 16 + i * 60, k = { x: 130 + v * .22, y: 190 - v * .75, rot: v * .3 }, sz = l ? 58 : Math.round(48 / K.M('geo').cap * 10) / 10, tl = l ? '风筝' : 'Kite', g = (b, r, x, y) => r ? `<g transform="rotate(${r} ${x} ${y})">${b}</g>` : b;
  return K.fig(224, 284, K.sheet(12, 12, 200, 260, kite(k.x, k.y, 108, k.rot) + g(K.t(m(0) - (l ? 3 : 5) + (o.dx || 0), m(0) + 48 - (l ? 5 : 0), tl, { size: sz, w: 700, face: f(l), fill: INK, track: l ? 0 : -.025 }), o.r1, 70, 40) + g(K.tt(m(0), m(3) + 27, l ? ['4月', '12日'] : ['12', 'April'], { size: 18, w: 700, lead: 21, face: f(l), fill: INK, track: 0 }), o.r2, 36, 220), { bg: SKY })); };

/* ---------- a made question: four rows of kites, one that has slipped and one that has flown ---------- */
const rows = (slip, away, sg, cs, ca, proof) => K.fig(312, 312, K.sheet(12, 12, 288, 288, Array.from({ length: 16 }, (_, n) => { const i = n % 4, j = Math.floor(n / 4), x = 45 + i * 66, y = 45 + j * 66, s = j === slip && i === cs, a = j === away && i === ca; return a ? '' : s ? kite(x + 3 * sg, y + 6, 46, 5 * sg) : kite(x, y, 46, 0); }).join('') + lone(45 + ca * 66 + 17 * sg, 45 + away * 66 - 24, 46, 38 * sg), { bg: SKY }) +
  (proof ? K.guide(4, 12 + 45 + slip * 66 + 23, 308, 12 + 45 + slip * 66 + 23) + K.r(12 + 45 + cs * 66 - 31, 12 + 45 + slip * 66 - 28, 62, 66, 'none', { stroke: NOTE, sw: 1.2 }) : ''));

LS.add({ id: 'breakit', n: ['Breaking the grid', '打破网格'], pic: 'find',
  sum: ['How to leave the grid on purpose, so that it reads as a decision and carries the message.', '怎样有意离开网格，让人看出这是决定，并且让它传达信息。'],
  plates: [
    { id: 'idea', k: 'idea', h: ['The kite that got away', '飞走的风筝'],
      p: [['Both posters use the same grid of square fields. On the left everything sits in it: the title, the times, and the kite, which is a square of 2 by 2 fields. It is correct, and nothing happens.', '两张海报用的是同一套方形网格。左边的一切都待在格子里：标题、时间，还有风筝，它正好占2 × 2个区域。没有错，也没有事情发生。'],
        ['On the right one thing has left. The kite has risen, turned, and flown past the edge of the paper. Every word is still exactly where it was. That is what breaking the grid means: one part leaves, for a reason, while the rest stays and makes the leaving visible.', '右边有一样东西离开了。风筝升起来，转了个角度，飞出了纸边。每一个字都还在原来的位置。打破网格就是这个意思：一个部分因为某个理由离开，其余的都留下，让人看得见它的离开。']],
      fig: { k: 'duo', a: l => sheetPic(poster(l, 0)), b: l => sheetPic(poster(l)), cap: [['Every part in its field', '每一部分都在格子里'], ['One part leaves', '一个部分离开']] } },
    { id: 'one', k: 'how', h: ['One element leaves', '一个元素离开'],
      p: [['The simplest break is a single element off the grid. The eye looks for the exception in any pattern, so the element that leaves becomes the focal point, without being larger or brighter than the rest.', '最简单的打破方式，是让一个元素离开网格。眼睛会在任何规律中寻找例外，所以离开的那个元素自然成为焦点，不需要比别的更大或更亮。'],
        ['Switch the grid on. The capitals of the title are exactly one field high. The four lines of the programme fill the last row, from its top edge to its bottom edge. Because these edges are so exact, the kite needs only to ignore them.', '打开网格看看。标题的大写字母正好一个区域高，节目单的四行字从上边到下边，正好填满最后一行。正因为这些边线如此准确，风筝只要不理会它们就够了。']],
      fig: { k: 'flip', states: [{ n: ['The poster', '海报'], key: 'page', svg: l => sheetPic(poster(l)) }, { n: ['Its grid', '它的网格'], key: 'grid', svg: l => sheetPic(poster(l), fields()) }] } },
    { id: 'turned', k: 'how', h: ['The whole grid turns', '整个网格一起转'],
      p: [['Another way is to turn everything at once. Here title, times and kite are all set on one grid, and that grid lies at 45 degrees to the paper. Swiss posters of the 1950s and 1960s sometimes tilt their type like this.', '另一种做法是让一切同时转动。这里的标题、时间和风筝都排在同一套网格上，而这套网格与纸张成45度。五六十年代的瑞士海报有时会这样倾斜文字。'],
        ['The page moves, yet it is not disorder. Inside the turned grid the left edges still agree and the steps are still equal. The break is between the grid and the paper, not between the parts. Reading at 45 degrees is harder, so this suits a few words, never a long text.', '页面动了起来，却没有乱。在转动的网格内部，左边线仍然对齐，步距仍然相等。打破的是网格与纸张的关系，不是各部分之间的关系。斜着读比较费力，所以只适合很少的字，绝不适合长文。']],
      fig: { k: 'flip', states: [{ n: ['The poster', '海报'], key: 'page', svg: l => sheetPic(turned(l), '', { bg: RED }) }, { n: ['The inner grid', '内部的网格'], key: 'grid', svg: l => sheetPic(turned(l, 1), '', { bg: RED }) }] } },
    { id: 'ways', k: 'how', h: ['Overlap, bleed, scale', '重叠、出血、放大'],
      p: [['Three more ways, tried on the same kite. The words do not move by one unit.', '再来三种做法，都用同一只风筝来试。文字一个单位也没有移动。'],
        ['Overlap: the kite slides behind the title, and the flat page gains a front and a back. Keep the letters darker or lighter than whatever lies behind them. Bleed: the kite runs over the margin and is cut by the edge, so the page seems larger than the paper. Scale: it grows until no column can hold it. It is no longer a thing on the page, it is the space the words stand in.', '重叠：风筝滑到标题后面，平面有了前和后。文字与它背后的东西，深浅一定要拉开。出血：风筝越过边距，被纸边切掉，画面于是显得比纸张更大。放大：它大到没有一栏装得下，不再是页面上的一个东西，而是文字所在的空间。']],
      fig: { k: 'flip', states: [{ n: ['Overlap', '重叠'], key: 'overlap', svg: l => sheetPic(overlap(l)) }, { n: ['Bleed', '出血'], key: 'bleed', svg: l => sheetPic(bleed(l)) }, { n: ['Scale', '放大'], key: 'scale', svg: l => sheetPic(huge(l)) }] } },
    { id: 'axis', k: 'how', h: ['No columns, one axis', '没有分栏，只有一条轴线'],
      p: [['A page can give up its columns completely if something else takes their place. Here it is the string of the kite. It is the only line of order on the page, and every line of text begins at the same small distance from it.', '页面也可以完全放弃分栏，只要有别的东西来代替。这里代替它的是风筝线。它是页面上唯一的秩序线，每一行文字都从离它同样近的地方开始。'],
        ['This is the loosest break that still holds. Without the axis the lines would drift. The price is that every line starts somewhere new, so the eye has to look for it. Seven short lines can afford that. A page of reading cannot.', '这是仍然站得住的、最松的一种打破。没有这条轴线，文字就会散开。代价是每一行的起点都不同，眼睛得重新去找。七行短字负担得起，整页的正文负担不起。']],
      fig: { k: 'flip', states: [{ n: ['The poster', '海报'], key: 'page', svg: l => sheetPic(axisPage(l)) }, { n: ['Its axis', '它的轴线'], key: 'axis', svg: l => sheetPic(axisPage(l, 1)) }] } },
    { id: 'why', k: 'why', h: ['The ones that stay make the break', '留下来的，才让打破成立'],
      p: [['On both sheets the same kite has left its place, by the same distance and the same angle. On the left you have to hunt for it. On the right you see it at once.', '两张纸上离开的是同一只风筝，距离和角度都一样。在左边你得费力去找，在右边你一眼就看见。'],
        ['The eye learns the rule of a pattern in a moment, and from then on it notices what does not follow. Such a single exception is called an anomaly.', '眼睛很快就学会一个图案的规律，之后它注意到的是不守规律的地方。这种单独的例外叫作“特异”。'],
        ['So a break is not made by the part that leaves. It is made by all the parts that stay. If you want a stronger break, first make the rest stricter.', '所以，让打破成立的不是离开的那一个，而是留下来的所有部分。想让打破更有力，先让其余部分更严格。']],
      fig: { k: 'duo', a: l => sheetPic(flock(l, 0)), b: l => sheetPic(flock(l, 1)), cap: [['No rule, so no exception', '没有规律，就没有例外'], ['Fifteen stay, one leaves', '十五只留下，一只离开']] } },
    { id: 'far', k: 'measure', h: ['How far is far enough?', '离多远才算够？'],
      p: [['Move the kite away from its place, which is marked by the thin square. The first few steps are the dangerous ones: the kite is neither in line nor free, and it looks as if someone let go of the mouse too early.', '把风筝从原位移开，细线方框标的就是原位。最初几步最危险：风筝既没有对齐，也没有自由，看上去像是有人松鼠标松早了。'],
        ['A rule of thumb: move it by at least one whole field (here 54), or do not move it. The same goes for angles. Two degrees look like a mistake, ten or more look like a choice.', '一条经验：要么至少移开一整个区域（这里是54），要么就别动。角度也一样。两度像是失误，十度以上才像是选择。'],
        ['A quick test: if you need a ruler to be sure that something is off the grid, it is not far enough off.', '一个快速的检验：如果要用尺子量才能确定它离开了网格，那就离得还不够。']],
      fig: { k: 'slide', min: 0, max: 192, step: 6, start: 0, label: ['How far the kite has moved', '风筝移开的距离'], unit: v => String(v), svg: (v, l) => sheetPic(poster(l, v), K.r(X(2), Y(3), 120, 120, 'none', { stroke: NOTE, sw: .8 })),
        read: (v, l) => v === 0 ? [true, ['On the grid: correct, and quiet.', '在网格上：正确，安静。'][l]] : v < 30 ? [false, ['A few units and degrees: it looks like a slip.', '只差几个单位、几度：看上去像失误。'][l]] : v < 54 ? [false, ['Still less than one field: neither in line nor free.', '还不到一个区域：既没对齐，也不自由。'][l]] : v < 120 ? [true, ['More than one field: it looks decided.', '超过一个区域：看得出是决定。'][l]] : [true, ['Far away, turned, and leaving the paper: it flies.', '离得很远，转了方向，正在飞出纸面：它飞起来了。'][l]] } },
    { id: 'cover', k: 'measure', h: ['Put it back and look again', '放回去，再看一眼'],
      p: [['A break has to earn its place. To test one, cover it with your hand, or put the part back in line, and look at the page again. If the page loses its point, the break was doing work. If the page gets better, it was only decoration.', '打破网格要有它的用处。检验的办法是用手把它遮住，或者把那个部分放回原位，再看一次页面。如果页面失去了重点，说明这处打破在起作用；如果页面反而更好，说明它只是装饰。'],
        ['Try it on two breaks. The kite in flight says what the day is about: put back, it is only a red square. The tilted date says nothing about the date and is harder to read: put back, the page improves.', '拿两处打破来试。飞起来的风筝说出了这一天的主题，放回去就只是一个红方块。倾斜的日期没有说出任何关于日期的事，还更难读，放回去页面反而更好。']],
      fig: { k: 'flip', states: [{ n: ['The kite breaks out', '风筝离开'], key: 'kite', svg: l => sheetPic(poster(l)) }, { n: ['The date breaks out', '日期离开'], key: 'date', svg: l => sheetPic(tilt(l, -12)) }, { n: ['Both put back', '都放回去'], key: 'back', svg: l => sheetPic(poster(l, 0)) }] } },
    { id: 'keep', k: 'break', h: ['Pages that should stay in line', '不该打破的页面'],
      p: [['This is the timetable of the same day. People come to it with a question: what happens at three? Their eye runs down the times, then across to the place. When the table is tilted, both paths slope, and the page is harder to use without saying anything new.', '这是同一天的时间表。人们带着问题来看它：三点有什么活动？视线先沿时间往下走，再横着找到地点。表格一倾斜，两条路线都歪了，页面更难用，却没有多说出任何东西。'],
        ['Timetables, forms, price lists, instructions, long texts: whatever people look things up in keeps its grid. Spend the break on the cover, the poster or the opening page, where one glance has to be won.', '时间表、表格、价目单、说明书、长文章：凡是供人查找的内容，都保留网格。把打破留给封面、海报或开篇页，那里需要赢得的是第一眼。']],
      fig: { k: 'duo', bad: l => sheetPic(programme(l, -8)), good: l => sheetPic(programme(l)) } },
    { id: 'diagonal', k: 'real', h: ['The quarrel about the diagonal', '关于斜线的争论'],
      p: [['The painters around the Dutch magazine De Stijl, founded in 1917, built pictures from upright and level lines only. From 1924 Theo van Doesburg turned that structure by 45 degrees in his Counter-Compositions, to bring movement into it. Piet Mondrian held on to the upright, and soon left the group.', '荷兰杂志《风格》创办于1917年，围绕它的画家只用垂直线和水平线构成画面。从1924年起，特奥·凡·杜斯堡在他的《反构成》系列里把这套结构转了45度，为它带来动感。皮特·蒙德里安坚持垂直与水平，不久便离开了这个团体。'],
        ['Switch between the two. Not one plane or line has changed inside: the angles between them are still right angles. Only the relation to the frame is new. That is why a turned grid reads as one decision, not as many.', '在两种状态之间切换。内部的色块和线条一个也没有变，它们之间仍然是直角，变的只是与画框的关系。所以转动整个网格看起来是一个决定，而不是许多个。']],
      src: ['Theo van Doesburg, Counter-Compositions, from 1924. The picture is the game’s own, in that manner.', '特奥·凡·杜斯堡，《反构成》系列，始于1924年。图为本游戏按这种方式自绘。'],
      fig: { k: 'flip', states: [{ n: ['Upright', '端正'], key: 'up', svg: () => planes(0) }, { n: ['Turned by 45 degrees', '转45度'], key: 'turn', svg: () => planes(45) }] } },
    { id: 'basel', k: 'real', h: ['Basel, 1968: a second grid', '巴塞尔，1968年：第二套网格'],
      p: [['Wolfgang Weingart, a trained typesetter, began to teach typography at the school in Basel in 1968. He asked which of the Swiss rules were really needed, and tested them in lead type and later in layers of film: stepped blocks, widely spaced words, enlarged dots, two directions on one sheet.', '沃尔夫冈·魏因加特受过排字训练，1968年开始在巴塞尔的设计学校教字体排印。他追问瑞士的规则里哪些真正必要，先用铅字，后来用层层胶片来试验：阶梯形色块、拉得很开的字距、放大的网点、同一张纸上的两个方向。'],
        ['It looks wild, but it is not without order. In this picture one grid is upright and the other is tilted by 14 degrees, and each part belongs to one of them. April Greiman and Dan Friedman, who had studied in Basel, carried the approach to the United States, where it became known as New Wave.', '它看上去很狂放，却并非没有秩序。这张图里一套网格是端正的，另一套倾斜14度，每个部分都属于其中一套。曾在巴塞尔学习的阿普丽尔·格雷曼和丹·弗里德曼把这种做法带到美国，它在那里被称为“新浪潮”。']],
      src: ['Wolfgang Weingart, teaching in Basel from 1968. The picture is the game’s own, in that manner.', '沃尔夫冈·魏因加特，1968年起在巴塞尔任教。图为本游戏按这种方式自绘。'],
      fig: { k: 'flip', states: [{ n: ['The poster', '海报'], key: 'page', svg: l => sheetPic(collide(l)) }, { n: ['Two grids', '两套网格'], key: 'grids', svg: l => sheetPic(collide(l, 1)) }] } },
    { id: 'slips', k: 'miss', h: ['Many small slips', '许多小偏差'],
      p: [['The most common broken grid was never meant to be one. On the left the second line of the title sits 6 units too far right, the date 5 too far right and 4 too low, the programme 6 too far left and 3 too high, and the kite is turned by 2 degrees.', '最常见的“打破网格”，其实根本不是有意的。左边标题的第二行偏右6个单位，日期偏右5、偏低4，节目单偏左6、偏高3，风筝转了2度。'],
        ['No single slip is worth a word. Together they make the page look careless, and nobody can say why. They come from placing things by eye, or from copying parts out of another file. The cure is dull and quick: switch the grid on and put everything back. Then break one thing, properly.', '单看哪一处都不值一提，合在一起却让页面显得马虎，而且没人说得出原因。它们往往来自凭感觉摆放，或者从别的文件里复制。解决办法很枯燥，也很快：打开网格，把一切放回去，然后好好地打破一处。']],
      fig: { k: 'duo', bad: l => sheetPic(sloppy(l)), good: l => sheetPic(poster(l)) } },
    { id: 'loud', k: 'miss', h: ['Everything breaks at once', '一切都同时打破'],
      p: [['The opposite mistake: if one break is lively, four must be livelier. On the left the title, the date and the programme are tilted too, each at its own angle.', '相反的错误是：既然打破一处很生动，打破四处就更生动。左边的标题、日期和节目单也都斜了，而且各有各的角度。'],
        ['The kite has not moved, yet it no longer flies. Nothing on the page is calm enough for it to fly away from. One break has a contrast, four breaks are only a new and messier rule.', '风筝的位置没有变，却不再像在飞，因为页面上没有任何平静的东西让它飞离。一处打破有对比，四处打破只是一条更乱的新规则。']],
      fig: { k: 'duo', bad: l => sheetPic(loud(l)), good: l => sheetPic(poster(l)) } },
    { id: 'look', k: 'look', h: ['What to look for', '测验时看什么'],
      p: [['When something on a page is out of line, ask these questions in this order.', '看到页面上有东西不在线上，按这个顺序问自己。']],
      list: [['Is it far enough off to be meant? At least a field, or ten degrees.', '它离得够远，看得出是有意的吗？至少一个区域，或者十度。'], ['Is it the only one? Everything else should sit exactly on the grid.', '它是唯一的一处吗？其余部分都应该准确地在网格上。'], ['Does it say something? Put it back in your mind: the page should lose its point.', '它说明了什么吗？在心里把它放回去，页面应该会失去重点。'], ['If several parts are turned, do they share one angle and one inner grid?', '如果有几个部分都转了方向，它们是不是同一个角度、同一套内部网格？'], ['Is it a page for looking things up? Then it should stay in line.', '这是供人查找的页面吗？那就应该保持整齐。']],
      fig: { k: 'svg', svg: reasons } }
  ],
  cards: [
    { id: 'c1', at: 'far', q: ['On which poster has the kite left the grid on purpose?', '哪张海报上的风筝是有意离开网格的？'], a: 1, pics: [l => mini(l, 9), l => mini(l, 130), l => mini(l, 0)],
      wrong: [['It is off by a few units and a few degrees. That looks like a slip, not a choice.', '它只偏了几个单位、几度，看上去像失误，不像选择。'], null, ['Here it has not left: it stands exactly in line with the date and the margin.', '这里它没有离开：它与日期、页边距正好对齐。']],
      why: ['It has moved by more than a field, turned clearly, and it leaves the paper. Nobody will take that for an accident.', '它移开了超过一个区域，角度明显，还飞出了纸边。没有人会把这当成意外。'] },
    { id: 'c2', at: 'far', make: R => { const p = n => Math.floor(R() * n), slip = p(4), away = (slip + 1 + p(3)) % 4, sg = R() < .5 ? -1 : 1, ca = sg < 0 ? 1 + p(3) : p(3); let cs = p(4); if (away === slip + 1 && (cs === ca || cs === ca + sg)) cs = (ca + 2) % 4; if (cs === ca + sg && away === slip + 1) cs = (ca + 3) % 4;
        return { q: ['One kite has clearly flown off. Another has only slipped, and should be put back in line. In which row is the slip?', '有一只风筝明显飞走了，另一只只是滑偏了，应该放回原位。滑偏的那只在哪一行？'], fig: () => rows(slip, away, sg, cs, ca, 0), after: () => rows(slip, away, sg, cs, ca, 1), opts: [['The first row', '第一行'], ['The second row', '第二行'], ['The third row', '第三行'], ['The fourth row', '第四行']], a: slip,
          why: ['It is about 6 units low and turned by 5 degrees: too little to be a choice, enough to disturb the row. The other one has left so clearly that nobody will want to correct it.', '它低了大约6个单位，转了5度：不足以算作选择，却足以打乱这一行。另一只离开得很明显，没有人会想去纠正它。'] }; } },
    { id: 'c3', at: 'turned', q: ['Every word on this poster runs uphill. Why does it still look orderly?', '这张海报上每个字都往上斜，为什么看起来仍然有秩序？'], fig: l => sheetPic(turned(l), '', { bg: RED }), after: l => sheetPic(turned(l, 1), '', { bg: RED }), a: 0,
      opts: [['All parts share one turned grid', '所有部分共用一套转动的网格'], ['The poster has only three colours', '海报只用了三种颜色'], ['The kite is centred on the sheet', '风筝位于纸张的正中央']],
      wrong: [null, ['Few colours help, but words at several angles would look untidy in any colour.', '颜色少有帮助，但文字如果有好几个角度，用什么颜色都会显得乱。'], ['It is not: it stands in the upper half, to the right.', '并没有：它在上半部分，而且偏右。']],
      why: ['There is one angle for everything, and the left edges and steps still agree inside it. The break is between the grid and the paper.', '所有内容只有一个角度，内部的左边线和步距仍然一致。被打破的是网格与纸张的关系。'] },
    { id: 'c4', at: 'ways', q: ['How does the kite break the grid here?', '这里的风筝用哪种方式打破了网格？'], fig: l => sheetPic(bleed(l)), after: l => sheetPic(bleed(l), fields()), a: 1,
      opts: [['It overlaps the title', '它与标题重叠'], ['It runs off the paper', '它冲出了纸边'], ['It turns the whole grid', '它让整套网格转动']],
      wrong: [['The kite and the title do not touch.', '风筝和标题没有碰到。'], null, ['Title and text are still upright and in their fields. Only the kite has turned.', '标题和文字仍然端正地待在各自的区域里，转动的只有风筝。']],
      why: ['The kite ignores the margin and is cut by the edge. This is called a bleed, and it makes the scene seem larger than the sheet.', '风筝不理会页边距，被纸边切掉。这叫作出血，它让画面显得比纸张更大。'] },
    { id: 'c5', at: 'axis', q: ['This poster has no columns. What holds its lines of text together?', '这张海报没有分栏。是什么把这些文字行组织在一起？'], fig: l => sheetPic(axisPage(l)), after: l => sheetPic(axisPage(l, 1)), a: 2,
      opts: [['A centre line: every line is centred on it', '一条中线：每一行都以它居中'], ['The right margin: every line ends there', '右边距：每一行都在那里结束'], ['The string: every line begins beside it', '风筝线：每一行都从它旁边开始']],
      wrong: [['Hold a ruler upright through the middle of the title: the lines are not centred on it.', '把尺子竖着穿过标题中间：各行并没有以它居中。'], ['The right ends are all different.', '各行的右端都不一样。'], null],
      why: ['Lay a ruler along the string: each line starts at the same distance from it. One clear axis can replace columns when there are only a few lines.', '把尺子沿着风筝线放：每一行的起点到它的距离都相同。行数不多时，一条清楚的轴线可以代替分栏。'] },
    { id: 'c6', at: 'cover', q: ['Imagine the tilted date put back in line. What happens to this poster?', '想象把倾斜的日期放回原位，这张海报会怎样？'], fig: l => sheetPic(tilt(l, -12)), after: l => sheetPic(poster(l, 0)), a: 0,
      opts: [['It gets better, so the tilt should go', '变得更好，所以不该倾斜'], ['It loses its point, so the tilt should stay', '失去重点，所以应该保留倾斜'], ['It needs a second tilted part as a balance', '还需要再斜一个部分来平衡']],
      wrong: [null, ['The point of the poster is a day of kites. The tilt of a date says nothing about it.', '海报的重点是风筝节，日期倾斜与此无关。'], ['A second tilt would only add another break without a reason.', '再斜一处，只会多出一个没有理由的打破。']],
      why: ['The tilt carries no message and makes the smallest text harder to read. A break that nobody would miss is decoration.', '这处倾斜没有传达任何信息，还让最小的文字更难读。去掉也没人惋惜的打破，只是装饰。'] },
    { id: 'c7', at: 'keep', q: ['The organiser wants the timetable tilted, to match the poster. What do you answer?', '主办方希望时间表也倾斜，好与海报一致。你怎么回答？'], fig: l => sheetPic(programme(l, -8)), after: l => sheetPic(programme(l)), a: 1,
      opts: [['Yes, a series should repeat every effect', '可以，同一系列应该重复每种效果'], ['No, people need to look things up in it', '不行，人们要在里面查找内容'], ['Yes, but tilt it by two degrees only', '可以，但只倾斜两度']],
      wrong: [['The series can share type, colour and the kite. It need not share the break.', '同一系列可以共用字体、颜色和风筝，不必共用打破的方式。'], null, ['Two degrees would look like a printing error.', '两度看上去就像印歪了。']],
      why: ['Readers run down the times and across to the place. Both paths need straight lines, so the break belongs on the poster, not here.', '读者先沿时间往下看，再横着看地点。两条路线都需要直线，所以打破应该留给海报，而不是这里。'] },
    { id: 'c8', at: 'slips', q: ['Something about this poster looks careless. What is it?', '这张海报看上去有点马虎，问题在哪里？'], fig: l => sheetPic(sloppy(l)), after: l => sheetPic(sloppy(l), fields()), a: 2,
      opts: [['The kite is too large for the sheet', '风筝对这张纸来说太大'], ['The sheet has too much empty space', '纸上空白太多'], ['Several parts are slightly out of line', '有几个部分稍微没有对齐']],
      wrong: [['A larger kite could work. It fills two fields by two, or nearly: that is the trouble.', '更大的风筝也可以成立。它几乎正好占2 × 2个区域，问题就在“几乎”。'], ['The empty space is fine. It gives the kite room to fly.', '空白没有问题，它给风筝留出了飞的余地。'], null],
      why: ['Title, date, programme and kite are each off by a few units. The same sheet with everything in its field looks calm, and has the same kite and the same space.', '标题、日期、节目单和风筝都偏了几个单位。同一张纸，只要各部分回到自己的区域，就会显得安静，而风筝和空白都没有变。'] },
    { id: 'c9', at: 'loud', q: ['The kite is in the same place on all three sheets. On which one does it seem to fly most freely?', '三张纸上风筝的位置相同。哪一张上它飞得最自由？'], a: 0, pics: [l => mini(l, 130), l => mini(l, 130, { r1: -13, r2: 16 }), l => mini(l, 130, { r2: 24 })],
      wrong: [null, ['Title and date are tilted too, so the kite has nothing calm to leave.', '标题和日期也斜了，风筝没有平静的东西可以离开。'], ['The tilted date competes with the kite, and it has no reason to be tilted.', '倾斜的日期在与风筝争抢注意力，而且它没有倾斜的理由。']],
      why: ['The words stand still, so the kite is the only thing that moves. One break has a contrast.', '文字都静止不动，只有风筝在动。只打破一处，才有对比。'] },
    { id: 'c10', at: 'basel', q: ['This page looks wild. How many directions do its bars and words follow?', '这个页面看上去很狂放。它的色条和文字一共有几个方向？'], fig: l => sheetPic(collide(l)), after: l => sheetPic(collide(l, 1)), a: 1,
      opts: [['One: everything is level', '一个：全部水平'], ['Two: one level, one tilted', '两个：一个水平，一个倾斜'], ['More than four, chosen freely', '四个以上，随意选择']],
      wrong: [['The red band and the title on it clearly climb.', '红色色带和上面的标题明显是往上斜的。'], null, ['Compare the edges with a ruler: every tilted part has the same angle.', '用尺子比较各条边：所有倾斜部分的角度都相同。']],
      why: ['There are two grids, one upright and one tilted, and every part belongs to one of them. That is what separates a collision from a heap.', '这里有两套网格，一套端正，一套倾斜，每个部分都属于其中一套。这就是碰撞与杂乱堆放的区别。'] }
  ] });
})(globalThis);
