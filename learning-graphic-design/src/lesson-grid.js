/* Lesson: the modular grid. One subject runs through it: the catalogue of an exhibition, "Eight Chairs" (invented, and drawn here).
   THE PAGE is 336 by 408, side margins 24, top 24. Text is 9 on 12 (9 on 11 in the pages with 8 and 32 fields). The grid is made from the text: a field is n lines high, measured from the top of the
   capitals of its first line to the baseline of its last, one line stays empty between two fields, and the gutter between columns is as wide as that gap. The capitals of the title are three lines high (42), so that it stands on the third baseline. */
(function (root) {
'use strict';
const G = root.GD || require('./core.js'), K = root.KIT || require('./kit.js'), LS = root.LESSONS || require('./lessons.js');
const PAPER = K.ok(.985, .004, 100), DESK = K.ok(.925, .008, 95), INK = K.ok(.2, .006, 80), HOT = K.ok(.7, .19, 45), MUTE = K.ok(.5, .008, 80), NOTE = K.C.note, NO = K.C.no;
const g0 = v => K.ok(v, .004, 90), W = 336, H = 408, M = 24, TW = W - 2 * M;

/* ---------- eight chairs ---------- each stands in a box 100 by 120 with the floor at 120. o = the tones: d dark, m middle, l light, s shine */
const st = (d, c, sw, o = {}) => K.p(d, 'none', { stroke: c, sw, cap: 'round', join: 'round', ...o });
const tube = (d, t, sw = 4) => st(d, t.d, sw) + st(d, t.s, sw * .3);
const CH = {
  tube: t => tube('M86 118H27Q19 118 19 110V66Q19 57 28 57H71Q79 57 80.500 49L88 7', t, 4.4) + st('M24 52H72', t.d, 6) + st('M24 50.600H72', t.m, 1.4) + st('M83 42L88.500 12', t.d, 7) + st('M81.500 42L87 12', t.m, 1.4),
  shell: t => st('M42 66L27 119M44 66L54 119M64 62L82 119M61 63L70 119', t.d, 2.4) + st('M36 90L72 90', t.d, 1.4) + K.p('M14 50C18 63 32 69 52 67C70 65 79 56 83 41C86 28 89 16 94 7C85 4 78 14 74 27C70 42 65 53 50 55C35 57 25 52 20 46C16 44 13 46 14 50Z', t.m) + K.p('M14 50C18 63 32 69 52 67C70 65 79 56 83 41C86 28 89 16 94 7C90 16 82 33 78 43C73 56 64 62 50 62.500C33 63 20 57 14 50Z', t.d),
  ladder: t => st('M27 4V118M73 4V118', t.d, 4.600) + st('M26 4V118M72 4V118', t.m, 1.2) + [14, 28, 42].map(y => K.p(`M29 ${y}C40 ${y - 4} 60 ${y - 4} 71 ${y}V${y + 6.5}C60 ${y + 2.5} 40 ${y + 2.5} 29 ${y + 6.5}Z`, t.m)).join('') + st('M21 66V118M79 66V118', t.d, 4.800) + st('M22 84H78M22 100H78', t.d, 2.6) + K.poly([[27, 57], [73, 57], [82, 67], [18, 67]], t.l) + Array.from({ length: 7 }, (_, i) => K.l(29 + i * 7, 57.500, 22.500 + i * 9.200, 66.500, t.m, 1)).join('') + K.r(18, 67, 64, 3.4, t.d),
  stool: t => st('M50 56V117', t.d, 4) + st('M33 55L18 118M67 55L82 118', t.d, 4.600) + st('M32 55L17.500 117M66 55L81 117', t.m, 1.2) + K.e(50, 93, 25.500, 5, 'none', { stroke: t.d, sw: 2.2 }) + K.e(50, 54, 33, 7.500, t.d) + K.e(50, 49.500, 33, 7.500, t.l) + K.e(50, 49.500, 25, 5, 'none', { stroke: t.m, sw: .9 }),
  lounge: t => st('M20 117C23 102 28 90 35 78M86 117C80 100 72 82 62 70', t.d, 5) + st('M6 58C20 74 42 82 57 72C70 62 78 34 95 14', t.d, 7) + st('M6 56C20 72 42 79.500 56 70C68 61 76 33 93.500 13', t.l, 2.6) + st('M30 94C44 88 62 88 75 94', t.d, 3.4),
  fold: t => st('M22 118L82 10M80 118L38 56', t.d, 4) + st('M21.500 117L81 11M79 117L38 57', t.m, 1.1) + K.poly([[20, 54], [72, 54], [70, 60.500], [18, 60.500]], t.l) + K.r(18, 60.500, 52, 2.6, t.d) + K.poly([[68, 24], [79, 5], [86, 9], [75, 28]], t.l) + K.poly([[86, 9], [75, 28], [77.500, 29.500], [88.500, 10.500]], t.d),
  cube: t => K.r(14, 46, 72, 40, t.d, { rx: 3 }) + K.r(27, 76, 46, 20, t.m, { rx: 3 }) + K.r(27, 76, 46, 5, t.l, { rx: 2 }) + K.r(27, 96, 46, 12, t.d, { rx: 2 }) + K.r(8, 58, 18, 50, t.m, { rx: 3 }) + K.r(74, 58, 18, 50, t.m, { rx: 3 }) + K.r(8, 58, 18, 5, t.l, { rx: 2 }) + K.r(74, 58, 18, 5, t.l, { rx: 2 }) + tube('M6 119V54.500H28V110H72V54.500H94V119', t, 2.800),
  rocker: t => st('M4 110Q48 128 98 108', t.d, 4.200) + st('M4 109Q48 127 98 107', t.m, 1.2) + st('M28 66L22 115M70 66L76 115M25 92L73 92', t.d, 3.600) + [0, 1, 2, 3, 4].map(i => st(`M${54 + i * 4.500} ${62 - i * .5}L${68 + i * 5.200} ${13 - i * 1.500}`, i === 4 ? t.d : t.m, i === 4 ? 4 : 2)).join('') + st('M65 11L92 5', t.d, 5.600) + K.p('M16 58C30 64 56 66 76 60L77 66C56 72 30 70 15 64Z', t.l) + K.p('M15 63C30 69.500 56 71.500 77 65.500L77 68C56 74 30 73 15 66.500Z', t.d) + st('M24 42H68', t.d, 4) + st('M30 44V62', t.d, 2.800)
};
const KEYS = ['tube', 'shell', 'ladder', 'stool', 'lounge', 'fold', 'cube', 'rocker'];
const NAME = { tube: ['Tube', '钢管椅', 1929], shell: ['Shell', '壳椅', 1951], ladder: ['Ladder', '梯背椅', 1934], stool: ['Stool', '三脚凳', 1938], lounge: ['Lounge', '弯板椅', 1946], fold: ['Folding', '折叠椅', 1932], cube: ['Cube', '方沙发', 1930], rocker: ['Rocker', '摇椅', 1940] };
/* a studio photograph of a chair: wall, floor, a soft shadow. tone: 'light' | 'grey' | 'dark' | 'hot'. zoom and dx, dy crop into it */
const TONES = { light: { a: g0(.93), b: g0(.86), f: g0(.8), sh: g0(.62), t: { d: g0(.24), m: g0(.46), l: g0(.7), s: g0(.88) } }, grey: { a: g0(.8), b: g0(.7), f: g0(.63), sh: g0(.45), t: { d: g0(.2), m: g0(.4), l: g0(.9), s: g0(.95) } }, dark: { a: g0(.36), b: g0(.26), f: g0(.2), sh: g0(.12), t: { d: g0(.72), m: g0(.55), l: g0(.93), s: g0(.98) } }, hot: { a: HOT, b: HOT, f: K.ok(.655, .185, 43), sh: K.ok(.52, .155, 40), t: { d: INK, m: g0(.42), l: g0(.97), s: g0(.95) } } };
let flat = 0; const calm = f => l => { flat = 1; const s = f(l); flat = 0; return s; };   /* calm: the same page without its orange picture, where colour would answer the question */
const shot = (kind, x, y, w, h, o = {}) => { const T = TONES[flat && o.tone === 'hot' ? 'grey' : o.tone || 'light'], s = Math.min(w * .74 / 100, h * .74 / 120) * (o.zoom || 1), fl = y + h * .885 + (o.dy || 0) * h, cx = x + w / 2 + (o.dx || 0) * w;
  return K.clip(x, y, w, h, K.r(x, y, w, h, o.tone === 'hot' ? T.a : K.grad(T.a, T.b, { angle: 90 })) + K.r(x, fl - 11 * s, w, h, T.f) + K.e(cx + 6 * s, fl, 46 * s, 4.2 * s, T.sh, { op: .55 }) + K.g(CH[kind](T.t), { x: cx - 50 * s, y: fl - 119 * s, s: Math.round(s * 1000) / 1000 })); };

/* ---------- the words ---------- */
const EN = 'A chair is the one piece of furniture that has to fit a body. It carries the weight, leaves the legs free and holds the back upright. These eight were made for kitchens, halls and waiting rooms between 1929 and 1951, by makers whose names nobody wrote down. The seat of every one is 45 centimetres from the floor, so the eye can compare them. What changes is the way the load travels from the seat to the ground. A tube bends. A shell spreads. A ladder stacks. A stool leans three ways at once. Look first at the feet, then follow the line upwards. Where it turns, somebody had to decide something: how thick, how round, how cheap to repeat. The oldest chair here is a single steel line that never lifts from the paper. The youngest is a skin with no frame at all. Between them lie twenty-two years and one question: how little is enough to sit on? Try them. The attendants will not mind, and a chair that nobody sits on is only a drawing of a chair. The tube gives a little under you, as a branch does. The ladder does not give at all, and after an hour you sit straighter than before. The rocker wants company, a stove and rain on the window. The lounge holds you half lying, and it is hard to leave. The folding chair waits flat against a wall for the day when everybody comes.';
const ZH = '椅子是必须贴合身体的家具。它承住重量，让双腿自由，又把后背托直。这八把椅子做于1929至1951年间，用在厨房、门厅和候车室里，制作者的名字没有人记下。每一把的椅面离地都是45厘米，眼睛便可以比较：不同的只是重量怎样从椅面传到地上。钢管靠弯曲，壳体靠分散，梯背靠叠加，三脚凳则同时向三个方向倾斜。先看脚，再顺着线条往上看。线条转弯的地方，都有人做过决定：多粗，多圆，怎样才便于重复生产。这里最早的一把，是一根从头到尾没有断开的钢管；最晚的一把，是一层没有骨架的外壳。两者之间隔着二十二年，和同一个问题：最少需要多少东西，人才能坐下？请坐上去试试，管理员不会介意。没有人坐的椅子，只是一张椅子的图画。钢管椅会在身下微微让一让，像一根树枝。梯背椅一点也不让，坐上一个小时，你的背会比先前更直。摇椅需要有人作伴，需要一只炉子，和窗上的雨声。弯板椅让人半躺着，坐下去容易，站起来难。折叠椅平时贴墙立着，等到客人都来的那一天才打开。方沙发最沉，搬进来以后就不再挪动，猫比人更喜欢它。三脚凳最轻，一只手就能提走，客人多的时候，它总是最先被想起。八把椅子排成一行，从左走到右，大约需要两分钟；每一把都坐一坐，却要整整一个下午。出门以前，不妨再回头看一眼：空着的椅子，总像是在等什么人。';
const T0 = l => l ? { size: 9, face: 'hei', fill: INK, track: 0 } : { size: 9, face: 'grot', fill: INK, track: 0 };
/* Chinese lines: n characters each, and a mark such as 。 hangs past the end of its line instead of opening the next one */
const zhLines = (s, w, size) => s.match(new RegExp(`(?:[0-9]+(?:厘米)?|[^，。、：；！？”])[，。、：；！？”]*`, 'g')).reduce((L, tk) => { const len = x => [...x].reduce((a, c) => a + (/[0-9]/.test(c) ? .62 : 1), 0), ln = L[L.length - 1], core = tk.replace(/[，。、：；！？”]+$/, ''); if (len(ln) + len(core) > w / size + .02) L.push(tk); else L[L.length - 1] = ln + tk; return L; }, ['']);
const memo = {}, lines = (l, w) => { const k = l + '|' + Math.round(w); return memo[k] || (memo[k] = l ? zhLines(ZH + ZH, w, 9) : K.wrap(EN + ' ' + EN, w * .97, T0(l))); };

/* ---------- the grid ---------- cols by rows, n lines to a field */
const CAP = 9 * K.M('grot').cap;
const mk = (cols, rows, n, lead = 12) => { const gut = 2 * lead - CAP, cw = (TW - (cols - 1) * gut) / cols, rh = (n - 1) * lead + CAP, x = i => M + i * (cw + gut), y = j => M + j * (n + 1) * lead; return { cols, rows, n, lead, gut, cw, rh, x, y, sp: k => k * cw + (k - 1) * gut, tl: k => k * (n + 1) * lead - 2 * lead + CAP, bot: y(rows - 1) + rh }; };
const Q = mk(4, 5, 5);                       /* the catalogue: 20 fields, 29 lines */
const field = (g, i, j, o = {}) => K.r(g.x(i), g.y(j), g.cw, g.rh, o.c || NOTE, { op: o.op || .13 }) + K.r(g.x(i), g.y(j), g.cw, g.rh, 'none', { stroke: o.c || NOTE, sw: .6, op: .75 });
const net = (g, o) => { let s = ''; for (let i = 0; i < g.cols; i++) for (let j = 0; j < g.rows; j++) s += field(g, i, j, o); return s; };
/* text in the grid: from line a of the story, k lines, starting at line r of row j */
const txt = (g, l, i, j, span, a, k, r = 0) => { const L = lines(l, g.sp(span)); return K.tt(g.x(i), g.y(j) + CAP + r * g.lead, L.slice(a, a + k), { ...T0(l), lead: g.lead }); };
const pic = (g, kind, i, j, cs, rs, o) => shot(kind, g.x(i), g.y(j), g.sp(cs), g.tl(rs), o);
const cap = (g, l, kind, i, j, r = 0, o = {}) => K.t(g.x(i), g.y(j) + CAP + r * g.lead, NAME[kind][l], { ...T0(l), w: 700, ...o }) + K.t(g.x(i), g.y(j) + CAP + (r + 1) * g.lead, String(NAME[kind][2]), { ...T0(0), ...o });
/* the title: capitals (or the Chinese characters) stand on the top of a field */
const title = (g, l, i, j, o = {}) => l ? K.t(g.x(i) - 1.5, g.y(j) + 39, '八把椅子', { size: 46, w: 700, face: 'hei', fill: INK, track: 0, ...o }) : K.t(g.x(i) - 3, g.y(j) + 24 + CAP, 'Eight Chairs', { size: 42, w: 700, fill: INK, track: -.03, ...o });

/* ---------- pages of the catalogue ---------- */
const pgA = l => pic(Q, 'tube', 1, 0, 3, 3, { tone: 'hot' }) + cap(Q, l, 'tube', 0, 0) + title(Q, l, 0, 3) + txt(Q, l, 0, 4, 2, 0, 5) + txt(Q, l, 2, 4, 2, 5, 5);
const pgB = l => txt(Q, l, 0, 0, 2, 0, 11) + pic(Q, 'shell', 2, 0, 2, 3, { tone: 'dark' }) + cap(Q, l, 'shell', 1, 2) + pic(Q, 'stool', 0, 3, 1, 2, { tone: 'light' }) + cap(Q, l, 'stool', 1, 3) + pic(Q, 'ladder', 2, 3, 1, 2, { tone: 'grey' }) + cap(Q, l, 'ladder', 3, 3);
const pgC = l => KEYS.slice(0, 4).map((k, i) => pic(Q, k, i, 0, 1, 1, { tone: 'light' }) + cap(Q, l, k, i, 1)).join('') + KEYS.slice(4).map((k, i) => pic(Q, k, i, 2, 1, 1, { tone: i === 2 ? 'hot' : 'light' }) + cap(Q, l, k, i, 3)).join('') + txt(Q, l, 0, 4, 2, 0, 5) + txt(Q, l, 2, 4, 2, 5, 5);
const pgD = l => pic(Q, 'rocker', 0, 0, 4, 4, { tone: 'grey' }) + cap(Q, l, 'rocker', 0, 4) + txt(Q, l, 2, 4, 2, 0, 5);
/* page A as it comes out without a grid: every block a little on its own */
const pgA0 = l => shot('tube', 108, 17, 204, 187, { tone: 'hot' }) + K.g(cap(Q, l, 'tube', 0, 0), { x: 7, y: 6 }) + K.g(title(Q, l, 0, 3), { x: 12, y: -8 }) + K.g(txt(Q, l, 0, 4, 2, 0, 5), { x: 3, y: -9 }) + K.g(txt(Q, l, 2, 4, 2, 5, 5), { x: 9, y: 2 });
const page = (body, x, y, s) => K.sheet(x, y, W, H, body, { bg: PAPER, s });
const one = (body, over = '', o = {}) => K.fig(480, 432, page(body, o.x == null ? 72 : o.x, 12) + over, { bg: DESK });
const lab = (x, y, s, o = {}) => K.t(x, y, s, { size: 12, w: 600, fill: NOTE, track: 0, ...o });

/* ---------- more grids of the same catalogue ---------- */
const G8 = mk(2, 4, 7, 11), G32 = mk(4, 8, 3, 11);
/* a title in two lines that fills one field exactly: capitals on its top, last baseline on its foot */
const title2 = (g, l, i, j, size) => { const c = (l ? .86 : K.M('grot').cap) * size, L = l ? ['八把', '椅子'] : ['Eight', 'Chairs']; return K.t(g.x(i) - (l ? 1 : 2.4), g.y(j) + c - (l ? 1 : 0), L[0], { size, w: 700, face: l ? 'hei' : 'grot', fill: INK, track: l ? 0 : -.03 }) + K.t(g.x(i) - (l ? 1 : 2.2), g.y(j) + g.rh - (l ? 1 : 0), L[1], { size, w: 700, face: l ? 'hei' : 'grot', fill: INK, track: l ? 0 : -.03 }); };
const pg8 = l => pic(G8, 'tube', 0, 0, 2, 2, { tone: 'hot' }) + title2(G8, l, 0, 2, l ? 36 : 40) + cap(G8, l, 'tube', 1, 2) + txt(G8, l, 0, 3, 1, 0, 7) + txt(G8, l, 1, 3, 1, 7, 7);
const pg32 = l => K.t(G32.x(0) - (l ? 1 : 2.2), G32.y(0) + G32.rh - (l ? 2 : 0), l ? '八把椅子' : 'Eight Chairs', { size: l ? 33 : 39, w: 700, face: l ? 'hei' : 'grot', fill: INK, track: l ? 0 : -.03 }) + pic(G32, 'rocker', 0, 1, 2, 3, { tone: 'dark' }) + cap(G32, l, 'rocker', 0, 4) +
  ['tube', 'shell'].map((k, i) => pic(G32, k, 2 + i, 1, 1, 2, { tone: i ? 'light' : 'hot' }) + cap(G32, l, k, 2 + i, 3)).join('') + txt(G32, l, 2, 4, 2, 0, 3) + ['ladder', 'stool', 'lounge', 'fold'].map((k, i) => pic(G32, k, i, 5, 1, 2, { tone: i % 2 ? 'grey' : 'light' }) + cap(G32, l, k, i, 7)).join('');
/* only columns: the widths agree, the heights are whatever each picture happened to have */
const HT = [50.5, 71, 58, 44, 60, 47, 66, 54];
const pgC0 = l => KEYS.map((k, n) => { const i = n % 4, y0 = n < 4 ? M : M + HT[i] + 58, hh = HT[n]; return shot(k, Q.x(i), y0, Q.cw, hh, { tone: n === 6 ? 'hot' : 'light' }) + K.t(Q.x(i), y0 + hh + 15, NAME[k][l], { ...T0(l), w: 700 }) + K.t(Q.x(i), y0 + hh + 27, String(NAME[k][2]), T0(0)); }).join('') + txt(Q, l, 0, 4, 2, 0, 5) + txt(Q, l, 2, 4, 2, 5, 5);
const cols = g => Array.from({ length: g.cols }, (_, i) => K.r(g.x(i), M, g.cw, g.bot - M, NOTE, { op: .13 }) + K.l(g.x(i), M, g.x(i), g.bot, NOTE, .6, { op: .75 }) + K.l(g.x(i) + g.cw, M, g.x(i) + g.cw, g.bot, NOTE, .6, { op: .75 })).join('');

/* how many picture sizes: one, two, five */
const caps = (l, list) => list.map(([k, i, j]) => cap(Q, l, k, i, j)).join('');
const size2 = l => pic(Q, 'lounge', 0, 0, 3, 3, { tone: 'hot' }) + cap(Q, l, 'lounge', 3, 0) + ['tube', 'shell', 'ladder', 'stool'].map((k, i) => pic(Q, k, i, 3, 1, 1, { tone: 'light' }) + cap(Q, l, k, i, 4)).join('');
const size5 = l => pic(Q, 'lounge', 0, 0, 2, 2, { tone: 'hot' }) + pic(Q, 'ladder', 2, 0, 1, 3, { tone: 'dark' }) + pic(Q, 'stool', 3, 0, 1, 1, { tone: 'light' }) + pic(Q, 'cube', 0, 2, 2, 1, { tone: 'grey' }) + pic(Q, 'shell', 3, 1, 1, 2, { tone: 'light' }) + caps(l, [['lounge', 0, 3], ['cube', 1, 3], ['ladder', 2, 3], ['stool', 3, 3]]) + cap(Q, l, 'shell', 3, 3, 3) + txt(Q, l, 0, 4, 2, 0, 5) + txt(Q, l, 2, 4, 2, 5, 5);
/* fields left empty, and every field filled */
const pgE = l => title(Q, l, 0, 0) + pic(Q, 'fold', 2, 2, 2, 3, { tone: 'hot' }) + cap(Q, l, 'fold', 0, 2) + txt(Q, l, 0, 4, 2, 0, 5);
const pgF = l => title(Q, l, 0, 0) + ['tube', 'shell', 'ladder', 'stool', 'lounge', 'fold', 'cube', 'rocker'].map((k, n) => pic(Q, k, n % 4, 1 + (n >> 2), 1, 1, { tone: ['hot', 'dark', 'light', 'grey'][(n + (n >> 2)) % 4] })).join('') + pic(Q, 'tube', 0, 3, 1, 1, { tone: 'dark', zoom: 2.6, dy: .75, dx: -.3 }) + pic(Q, 'rocker', 3, 3, 1, 1, { tone: 'hot', zoom: 2.4, dy: .1, dx: .2 }) + txt(Q, l, 1, 3, 2, 10, 5) + txt(Q, l, 0, 4, 2, 0, 5) + txt(Q, l, 2, 4, 2, 5, 5);
/* two pictures and a caption that nearly hit their lines */
const pgM = l => KEYS.slice(0, 4).map((k, i) => { const d = i === 1 ? 5 : 0, e = i === 2 ? 5 : 0; return shot(k, Q.x(i) + d, Q.y(0) + e, Q.cw, Q.rh, { tone: 'light' }) + cap(Q, l, k, i, 1); }).join('') + KEYS.slice(4).map((k, i) => pic(Q, k, i, 2, 1, 1, { tone: i === 2 ? 'hot' : 'light' }) + K.g(cap(Q, l, k, i, 3), { x: i === 3 ? -5 : 0 })).join('') + txt(Q, l, 0, 4, 2, 0, 5) + K.g(txt(Q, l, 2, 4, 2, 5, 5), { x: 0, y: -4 });
/* a photograph that leaves the page on three sides and keeps its foot on the grid */
const pgX = l => shot('rocker', 0, 0, W, Q.y(3) + Q.rh, { tone: 'grey', zoom: 1.12 }) + cap(Q, l, 'rocker', 0, 4) + txt(Q, l, 2, 4, 2, 0, 5);

/* ---------- the pictures ---------- */
const WHY = ['Why it matters', '为什么重要'], MISS = ['Common mistakes', '常见错误'], LOOK = ['What to look for', '测验前看这几点'];
/* the parts of the grid, named around the page */
const anat = l => { const g = Q, X = 56, Y = 48, x = v => X + v, y = v => Y + v, N = (a, b, s, o) => K.note(a, b, s, { size: 12, w: 600, ...o }), br = (x1, x2, yy) => K.l(x1, yy, x2, yy, NOTE, 1) + K.l(x1, yy, x1, yy + 6, NOTE, 1) + K.l(x2, yy, x2, yy + 6, NOTE, 1), bv = (y1, y2, xx) => K.l(xx, y1, xx, y2, NOTE, 1) + K.l(xx, y1, xx - 6, y1, NOTE, 1) + K.l(xx, y2, xx - 6, y2, NOTE, 1);
  const T = [['margin', '页边距'], ['column', '栏'], ['gutter', '栏间距'], ['row', '行'], ['module', '单元格'], ['zone', '区域']].map(a => a[l]);
  const body = pic(g, 'shell', 1, 1, 2, 2, { tone: 'hot' }) + cap(g, l, 'shell', 1, 0, 3) + txt(g, l, 0, 4, 2, 0, 5) + net(g, { op: .1 }) + K.r(g.x(1), g.y(1), g.sp(2), g.tl(2), 'none', { stroke: INK, sw: 1.6 }) + K.r(g.x(3), g.y(3), g.cw, g.rh, NOTE, { op: .85 });
  const rx = x(W) + 14;
  return K.fig(480, 480, page(body, X, Y) + br(x(g.x(0)), x(g.x(0) + g.cw), Y - 12) + N(x(g.x(0) + g.cw / 2), Y - 20, T[1], { a: 'middle' }) + br(x(g.x(1) + g.cw), x(g.x(2)), Y - 12) + N(x(g.x(2) - g.gut / 2), Y - 20, T[2], { a: 'middle' }) +
    br(x(g.x(3) + g.cw), x(W), Y - 12) + N(x(W), Y - 20, T[0], { a: 'end' }) + bv(y(g.y(0)), y(g.y(0) + g.rh), rx) + N(rx + 8, y(g.y(0) + g.rh / 2) + 4, T[3]) +
    K.l(x(g.x(3)) - g.gut, y(g.y(2) - 8), rx, y(g.y(2) - 8), INK, .8) + N(rx + 8, y(g.y(2) - 8) + 4, T[5], { fill: INK }) + K.l(x(g.x(3) + g.cw), y(g.y(3) + g.rh / 2), rx, y(g.y(3) + g.rh / 2), NOTE, .8) + N(rx + 8, y(g.y(3) + g.rh / 2) + 4, T[4]), { bg: DESK }); };
/* 29 lines cut into r rows with one empty line between them */
const LINES = 29, nOf = r => (LINES + 1) / r - 1, whole = r => (LINES + 1) % r === 0;
const rowsPic = (r, l) => { const n = nOf(r), ok = whole(r), c = ok ? NOTE : NO, X = 24, Y = 12, fh = (n - 1) * 12 + CAP; let s = txt(Q, l, 0, 0, 2, 0, LINES), out = '';
  for (let j = 0; j < r; j++) { const y0 = M + j * (n + 1) * 12, foot = y0 + fh; s += shot(KEYS[j % 8], Q.x(2), y0, Q.sp(2), fh, { tone: j === 0 ? 'hot' : j % 3 === 1 ? 'light' : 'grey', zoom: r > 5 ? 1.1 : 1 }) + K.l(M - 12, foot, Q.x(2), foot, c, .9);
    if (r < 7 || j % 2 === 0) out += K.dim(X + W + 16, Y + y0, X + W + 16, Y + foot, null, { c }) + K.note(X + W + 26, Y + y0 + fh / 2 + 4, fmtN(n, l), { size: 12, w: 600, fill: c }); }
  return K.fig(480, 432, page(s, X, Y) + out, { bg: DESK }); };
const fmtN = (n, l) => { const f = Math.floor(n), d = n - f, v = d < .02 ? String(f) : n.toFixed(1); return l ? v + '行' : v + (n === 1 ? ' line' : ' lines'); };
/* the same eight pictures with columns only, and with columns and rows */
const half = (body, s = .94) => K.fig(336, 420, page(body, 10, 16, s), { bg: DESK });
/* a contact sheet with one print off its lines: 4 columns, 3 rows, 432 by 336 */
const S4 = { x: i => 24 + i * 99, y: j => 24 + j * 99, w: 87, h: 87 };
const SHEET = [['tube', 0, 0, 1, 1], ['ladder', 1, 0, 1, .7], ['lounge', 2, 0, 2, .84], ['rocker', 0, 1, 2, 1], ['stool', 2, 1, 1, .62], ['shell', 3, 1, 1, 1], ['fold', 0, 2, 1, .8], ['cube', 2, 2, 1, .74], ['tube', 3, 2, 1, .9]];
const contact = (odd, dx, dy, show, l) => { let s = ''; if (show) for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) s += K.r(S4.x(i), S4.y(j), S4.w, S4.h, NOTE, { op: .14 }) + K.r(S4.x(i), S4.y(j), S4.w, S4.h, 'none', { stroke: NOTE, sw: .6, op: .7 });
  SHEET.forEach(([k, i, j, c, h], n) => { const off = n === odd, x0 = S4.x(i) + (off ? dx : 0), y0 = S4.y(j) + (off ? dy : 0), w = c * 87 + (c - 1) * 12, hh = Math.round(87 * h); s += shot(k, x0, y0, w, hh, { tone: n === 3 ? 'dark' : n % 2 ? 'light' : 'grey', zoom: c === 2 ? 1 : 1.05 }) + (show && off ? K.r(x0, y0, w, hh, 'none', { stroke: NO, sw: 2 }) + K.l(S4.x(i), S4.y(j) - 8, S4.x(i), S4.y(j) + hh + 8, NOTE, 1.4) + K.l(x0, y0 + hh + 4, x0, y0 + hh + 12, NO, 1.4) : ''); });
  return K.fig(480, 384, K.sheet(24, 24, 432, 336, s, { bg: PAPER }) + (show ? K.tt(24 + S4.x(1) + 9, 24 + S4.y(2) + 39, [['6 units past', 'its line'], ['偏离网格线', '6个单位']][l], { size: 12, w: 600, lead: 16, fill: NO, face: l ? 'hei' : 'grot', track: 0 }) : ''), { bg: DESK }); };
/* reading a finished page backwards: left edges, tops, fields */
const PX = Q.cw + Q.gut, back = step => l => { const y0 = 12, x0 = 72; let o = '';
  if (step >= 1) o += [0, 1, 2, 3].map(i => K.l(x0 + Q.x(i), y0, x0 + Q.x(i), y0 + H, NOTE, 1.1)).join('');
  if (step === 1) o += [0, 1, 2].map(i => K.r(x0 + Q.x(i) + PX / 2 - 13, y0 + H - 27, 26, 17, PAPER) + K.dim(x0 + Q.x(i), y0 + H - 8, x0 + Q.x(i + 1), y0 + H - 8, null) + K.note(x0 + Q.x(i) + PX / 2, y0 + H - 14, '76', { size: 12, w: 600, a: 'middle' })).join('');
  if (step === 2) o += [0, 2, 3].map(j => K.l(x0, y0 + Q.y(j), x0 + W, y0 + Q.y(j), NOTE, 1.1)).join('') + [[0, 2, '144'], [2, 3, '72']].map(([j, k, n]) => K.dim(x0 + W + 14, y0 + Q.y(j), x0 + W + 14, y0 + Q.y(k), null) + K.note(x0 + W + 24, y0 + (Q.y(j) + Q.y(k)) / 2 + 4, n, { size: 12, w: 600 })).join('');
  return one(pgB(l) + (step === 3 ? net(Q) : ''), o); };
/* blocks like the ones in the test */
const BL = [[0, 0, 1, .8], [1, 0, 2, 1], [3, 0, 1, .6], [0, 1, 2, .7], [2, 1, 1, 1], [3, 1, 1, .85], [1, 2, 1, .9], [2, 2, 2, .6]];
const blocks = l => { const odd = 5; let s = ''; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) s += K.r(S4.x(i), S4.y(j), 87, 87, NOTE, { op: .13 });
  BL.forEach(([i, j, c, h], n) => { const x0 = S4.x(i) + (n === odd ? -7 : 0); s += K.r(x0, S4.y(j), c * 87 + (c - 1) * 12, Math.round(87 * h), n === odd ? NO : INK); }); s += K.l(S4.x(3), 8, S4.x(3), 328, NOTE, 1.2) + K.l(S4.x(3) - 12, S4.y(1) + 87 * .85 + 12, S4.x(3) - 12, S4.y(1) + 87 * .85 + 4, NOTE, 1) + K.l(S4.x(3) - 7, S4.y(1) + 87 * .85 + 12, S4.x(3) - 7, S4.y(1) + 87 * .85 + 4, NOTE, 1);
  return K.fig(480, 384, K.sheet(24, 24, 432, 336, s, { bg: PAPER }) + K.note(24 + S4.x(3) + 4, 24 + S4.y(1) + 87 * .85 + 19, ['gap of 5, not 12', '间距是5，不是12'][l], { size: 11, w: 600 }), { bg: DESK }); };

/* ---------- a park folder in the manner of the Unigrid ---------- sheet 444 by 348: a band of 40, then 4 panels of 111 by two rows of 154. Every panel keeps 9 free inside its folds. */
const heron = (x, y, w, h) => { const A = K.ok(.9, .05, 75), B = K.ok(.74, .06, 215), Dk = K.ok(.27, .03, 220), hz = y + h * .56; let reeds = ''; const R = G.rng(8);
  for (let i = 0; i < 46; i++) { const u = R(), bx = x + (u < .5 ? u * w * .56 : w * (.72 + (u - .5) * .56)), t = h * (.2 + R() * .3), lean = (R() - .5) * 12; reeds += K.p(`M${bx.toFixed(1)} ${(y + h).toFixed(1)}Q${bx.toFixed(1)} ${(y + h - t * .6).toFixed(1)} ${(bx + lean).toFixed(1)} ${(y + h - t).toFixed(1)}`, 'none', { stroke: R() < .5 ? Dk : K.ok(.4, .05, 190), sw: 1.1 + R() }); }
  const b = K.p('M30 44C30 40 36 36 44 37C52 38 58 46 64 57C58 56 50 57 43 56C35 55 30 50 30 44Z', Dk) + K.p('M33 46C27 41 27 34 32 29C37 24 36 18 31 15', 'none', { stroke: Dk, sw: 3.2, cap: 'round' }) + K.p('M35 13C32 10 27 11 26 14L8 18.500L27 18C30 19 34 17 35 13Z', Dk) + K.p('M34 12.500L46 17', 'none', { stroke: Dk, sw: 1.2, cap: 'round' }) + K.p('M43 56L42 92M49 56L52 74L49 92', 'none', { stroke: Dk, sw: 1.7, cap: 'round' });
  const ref = K.g(K.g(b, { y: -184, style: 'opacity:.16' }), { style: 'transform:scale(1,-1)' });
  return K.clip(x, y, w, h, K.r(x, y, w, hz - y, K.grad(K.ok(.8, .07, 45), A)) + K.r(x, hz, w, y + h - hz, K.grad(K.ok(.84, .045, 80), B)) + K.c(x + w * .27, hz - 15, 13, K.ok(.97, .05, 90)) + K.p(`M${x} ${hz}V${hz - 9}Q${x + w * .2} ${hz - 17} ${x + w * .42} ${hz - 7}T${x + w} ${hz - 12}V${hz}Z`, K.ok(.6, .05, 210)) + K.g(b, { x: x + w * .5, y: y + h - 122, s: 1.18 }) + reeds); };
const parkMap = (x, y, w, h, l) => { const land = K.ok(.93, .035, 125), wood = K.ok(.84, .07, 140), wat = K.ok(.8, .06, 230), con = K.ok(.72, .06, 100), dk = K.ok(.3, .04, 230), t = (a, b, s, o) => K.t(x + a, y + b, s, { size: 9, fill: dk, w: 600, ...o });
  return K.clip(x, y, w, h, K.r(x, y, w, h, land) + K.g(K.p('M-10 -10H70C82 26 58 52 30 60C12 65 0 60 -10 62ZM140 200C162 188 190 192 214 206V300H128C120 262 118 214 140 200Z', wood) + [0, 9, 18, 27].map(k => K.p(`M${150 + k} ${-6}C${142 + k} ${26 - k * .3} ${166 + k * .6} ${48 - k * .7} ${212} ${44 - k}`, 'none', { stroke: con, sw: .8 })).join('') +
    K.p('M212 78C178 70 166 100 134 100C98 100 92 74 62 90C30 108 44 146 74 150C104 154 112 176 96 204C82 228 40 222 26 250C18 268 24 290 30 300H-10V330H60C58 292 70 268 96 256C132 240 152 214 140 176C132 150 158 142 180 140C196 138 206 144 214 148Z', wat) + K.p('M58 112C70 100 88 108 86 122C84 134 62 136 56 128C52 122 53 116 58 112Z', wood) +
    K.p('M-4 176C20 178 26 190 52 184C70 180 78 172 84 160', 'none', { stroke: K.C.white, sw: 5 }) + K.p('M-4 176C20 178 26 190 52 184C70 180 78 172 84 160', 'none', { stroke: dk, sw: 1.4 }) + K.p('M52 184C46 150 20 130 26 100C32 76 60 74 88 66C120 58 132 40 128 -4', 'none', { stroke: K.ok(.52, .17, 35), sw: 1.6, dash: '4 3' }), { x, y }) +
    K.r(x + 46, y + 178, 12, 12, INK) + t(52, 187.5, 'i', { fill: '#fff', a: 'middle', w: 700 }) + t(62, 200, ['Visitor centre', '游客中心'][l]) + K.poly([[x + 120, y + 58], [x + 128, y + 44], [x + 136, y + 58]], INK) + t(140, 58, ['Camp', '营地'][l]) + K.t(x + 112, y + 128, ['Heron Lake', '苍鹭湖'][l], { size: l ? 11 : 12, face: l ? 'song' : 'old', it: l ? 0 : 1, fill: K.ok(.42, .1, 245) }) + K.l(x + 12, y + h - 14, x + 60, y + h - 14, INK, 1.4) + t(12, h - 19, ['1 km', '1公里'][l])); };
const PARK = [['Forty kinds of water bird breed here. The herons are the first to come back, at the end of February, when the ice still holds along the northern shore.', 'Keep to the boards. The ground beside them looks firm and is not. Dogs stay on the lead until August, because the nests lie on the open bank.'], ['有四十种水鸟在这里繁殖。苍鹭最先回来，那是二月底，北岸的冰还没有化。它们把巢筑在水边的老柳树上，一住就是半年。', '请走木板路。两旁的地面看起来结实，其实不然。八月以前，狗要一直拴着，因为鸟巢就在没有遮挡的岸边。']];
const uni = folds => l => { const X = 18, Y = 18, o = { size: l ? 9 : 9, face: l ? 'hei' : 'grot', fill: INK, track: 0 }, col = (s, i) => { const L = l ? zhLines(s, 90, 9) : K.wrap(s, 90, o); return K.tt(9 + i * 111, 40 + 154 + 9 + 30, L, { ...o, lead: 12 }); }, hd = (s, i) => K.t(9 + i * 111, 40 + 154 + 9 + 9, s, { ...o, size: 12, w: 700 });
  const s = K.r(0, 0, 444, 40, K.C.black) + K.t(9, 28, ['Heron Marsh', '苍鹭湿地'][l], { size: 27, w: 700, face: l ? 'hei' : 'grot', fill: '#fff', track: l ? 0 : -.02 }) + K.t(231, 17, ['National Park', '国家公园'][l], { size: 9, w: 600, fill: '#fff' }) + K.t(231, 28, ['Guide and map', '导览与地图'][l], { size: 9, fill: '#fff' }) +
    heron(9, 49, 204, 136) + hd(['The birds', '鸟'][l], 0) + col(PARK[l][0], 0) + hd(['The boards', '木板路'][l], 1) + col(PARK[l][1], 1) + parkMap(231, 49, 204, 290, l) +
    (folds ? [1, 2, 3].map(i => K.l(i * 111, 40, i * 111, 348, NOTE, 1.3, { dash: '6 4' })).join('') + K.l(0, 194, 444, 194, NOTE, 1.3, { dash: '6 4' }) + K.l(0, 40, 444, 40, NOTE, 1.3) : '');
  return K.fig(480, 384, K.sheet(X, Y, 444, 348, s, { bg: PAPER }), { bg: DESK }); };

/* ---------- the same catalogue on a screen ---------- a window of 336 by 324 with 4 columns, a phone of 90 with 2; rows of 66, gaps of 12 */
const web = show => l => { const bar = (w, r) => K.r(0, 0, w, 18, K.ok(.9, .005, 90)) + [0, 1, 2].map(i => K.c(10 + i * 9, 9, 2.6, K.ok(.75, .01, 90))).join(''), n9 = { size: 9, face: l ? 'hei' : 'grot', fill: INK, track: 0 };
  const cell = (k, x, y, w, h, tone) => shot(k, x, y, w, h, { tone }), nm = (k, x, y) => K.t(x, y, NAME[k][l], { ...n9, w: 700 }), f = (x, y, w, h) => show ? K.r(x, y, w, h, NOTE, { op: .14 }) + K.r(x, y, w, h, 'none', { stroke: NOTE, sw: .7, op: .8 }) : '';
  const cx = i => 18 + i * 78, cy = j => 60 + j * 66; let a = K.t(18, 45, l ? '八把椅子' : 'Eight Chairs', { size: 18, w: 700, face: l ? 'hei' : 'grot', fill: INK }) + K.t(318, 45, ['Hall 2, until 9 May', '2号厅，至5月9日'][l], { ...n9, a: 'end' }) + cell('lounge', cx(0), cy(0), 144, 120, 'hot') + ['tube', 'shell', 'ladder', 'stool'].map((k, i) => cell(k, cx(2 + i % 2), cy(i >> 1), 66, 54, i % 3 ? 'grey' : 'light')).join('') + ['fold', 'cube', 'rocker'].map((k, i) => cell(k, cx(i), cy(2), 66, 54, 'light')).join('') + K.tt(cx(3), cy(2) + 8, l ? ['八把椅子，', '二十二年，', '同一个问题。'] : ['Eight chairs,', 'twenty-two', 'years, one', 'question.'], { ...n9, lead: 12 });
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) a += f(cx(i), cy(j), 66, 54);
  let b = K.t(9, 39, l ? '八把椅子' : 'Eight Chairs', { size: 12, w: 700, face: l ? 'hei' : 'grot', fill: INK }); const px = i => 9 + i * 45, py = j => 51 + j * 45; b += cell('lounge', px(0), py(0), 81, 81, 'hot') + ['tube', 'shell', 'ladder', 'stool'].map((k, i) => cell(k, px(i % 2), py(2 + (i >> 1)), 36, 36, i % 3 ? 'grey' : 'light')).join(''); for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) b += f(px(i), py(j), 36, 36);
  const code = ['grid-template-columns: repeat(4, 1fr);', 'grid-template-rows: repeat(3, 54px);', 'gap: 12px;'];
  return K.fig(480, 384, K.sheet(18, 24, 336, 264, K.r(0, 0, 336, 264, PAPER) + bar(336) + a, { bg: PAPER }) + K.g(K.r(-4, -10, 107, 268, K.ok(.25, .005, 90), { rx: 12 }) + K.clip(0, 0, 99, 246, K.r(0, 0, 99, 246, PAPER) + K.r(0, 0, 99, 14, K.ok(.9, .005, 90)) + b, { rx: 4 }), { x: 369, y: 34 }) + (show ? K.tt(18, 318, code, { size: 11, face: 'mono', lead: 18, fill: INK, track: 0 }) : ''), { bg: DESK }); };

/* ---------- four kinds of grid ---------- the same story on the same sheet */
const TB = { size: 12, face: 'old', fill: INK, track: 0 }, G3 = mk(3, 5, 5);
const pageOf = (l, w, o, a, k) => (l ? zhLines(ZH + ZH, w, o.size) : K.wrap(EN + ' ' + EN, w * .98, o)).slice(a, a + k);
const kinds = k => l => { let s = '';
  if (k === 'one') { const o = l ? { ...TB, face: 'song' } : TB, x = 66, w = 204, top = 78, L = pageOf(l, w, o, 0, 17); s = K.t(x, 54, ['The chairs', '椅子'][l], { ...o, size: 18 }) + K.tt(x, top + 9, L, { ...o, lead: 16 }) + K.t(x, 378, '7', { ...TB }) + K.r(x, top, w, 16 * 16 + 9, NOTE, { op: .13 }) + K.r(x, top, w, 16 * 16 + 9, 'none', { stroke: NOTE, sw: .6, op: .75 }); }
  if (k === 'cols') { const L = pageOf(l, G3.cw, T0(l), 0, 72); s = title(G3, l, 0, 0) + K.l(M, 74, W - M, 74, INK, 1) + [0, 1, 2].map(i => K.tt(G3.x(i), G3.y(1) + CAP, L.slice(i * 23, i * 23 + (i < 2 ? 23 : 12)), { ...T0(l), lead: 12 })).join('') + shot('rocker', G3.x(2), M + 19 * 12, G3.cw, 9 * 12 + CAP, { tone: 'grey', zoom: 1.1 }) + cols(G3); }
  if (k === 'mod') s = pgB(l) + net(Q);
  if (k === 'base') { s = title(Q, l, 0, 0) + txt(Q, l, 0, 1, 2, 0, 23) + pic(Q, 'fold', 2, 1, 2, 2, { tone: 'grey' }) + txt(Q, l, 2, 3, 2, 23, 11); for (let i = 0; i < 29; i++) s += K.l(12, M + CAP + i * 12, W - 12, M + CAP + i * 12, NOTE, .8, { op: .8 }); }
  return one(s); };

/* ---------- the grid of 58 units ---------- unit 6, so the text area is 348 wide and every gutter 12 */
const cap58 = n => l => { const U = 6, X = 66, Y = 54, w = (58 - (n - 1) * 2) / n * U, x = i => 18 + i * (w + 12), nm = { ...T0(l), w: 700 }, yr = (k, i, y) => K.t(x(i), y, NAME[k][l], nm) + K.t(x(i), y + 12, String(NAME[k][2]), T0(0)), tx = (i, y, a, m, ww = w) => K.tt(x(i), y + CAP, pageOf(l, ww, T0(l), a, m), { ...T0(l), lead: 12 });
  const big = l ? '八把椅子' : 'Eight Chairs', bo = { w: 700, face: l ? 'hei' : 'grot', fill: INK, track: l ? 0 : -.03 }; let s = '';
  if (n === 1) { const z = K.fit(big, 348, bo); s = l ? K.t(18, 18 + 60 * .86, big, { ...bo, size: 60 }) + shot('lounge', 18, 90, 348, 192, { tone: 'hot' }) : K.t(14.5, 18 + z * CAP / 9, big, { ...bo, size: z }) + shot('lounge', 18, 90, 348, 192, { tone: 'hot' }); }
  if (n === 2) s = shot('shell', x(0), 18, w, 252 + CAP, { tone: 'dark' }) + K.t(x(1) - 1, 18 + 27 * CAP / 9, ['The shell', '壳椅'][l], { ...bo, size: 27, track: l ? 0 : -.02 }) + tx(1, 66, 0, 18);
  if (n === 3) s = shot('rocker', x(0), 18, 2 * w + 12, 156, { tone: 'grey' }) + yr('rocker', 0, 186 + CAP) + tx(1, 186, 0, 8) + tx(2, 18, 8, 22);
  if (n === 4) s = KEYS.map((k, i) => shot(k, x(i % 4), 18 + (i >> 2) * 138, w, 96, { tone: i === 5 ? 'hot' : 'light' }) + yr(k, i % 4, 128 + (i >> 2) * 138)).join('');
  if (n === 5) s = K.t(17, 18 + 27 * CAP / 9, ['Kitchens', '厨房里的'][l], { ...bo, size: 27, track: l ? 0 : -.02 }) + ['tube', 'fold', 'ladder', 'stool', 'rocker'].map((k, i) => shot(k, x(i), 66, w, 192, { tone: ['light', 'grey', 'dark', 'grey', 'light'][i], zoom: 1.12 }) + yr(k, i, 271)).join('');
  if (n === 6) s = ['tube', 'cube', 'fold', 'ladder', 'stool', 'rocker'].map((k, i) => shot(k, x(i), 18, w, 60, { tone: i === 1 ? 'hot' : 'light', zoom: 1.1 }) + yr(k, i, 93)).join('') + shot('lounge', x(0), 126, 4 * w + 36, 144 + CAP, { tone: 'dark' }) + tx(4, 126, 0, 13, 2 * w + 12);
  let r = ''; for (let i = 0; i < n; i++) r += K.r(X + x(i), Y - 14, w, 8, NOTE) + K.r(X + x(i), Y, w, 300, NOTE, { op: .07 }) + (i && n < 7 ? '' : '') + K.t(X + x(i) + w / 2, Y - 20, String(w / U), { size: 12, w: 600, fill: NOTE, a: 'middle', track: 0 });
  let tick = ''; for (let u = 0; u <= 58; u++) tick += K.l(X + 18 + u * U, Y + 310, X + 18 + u * U, Y + 310 + (u % 2 ? 4 : 8), MUTE, .7);
  return K.fig(516, 408, r + K.sheet(X, Y, 384, 300, s, { bg: PAPER }) + tick + K.t(X + 192, Y + 338, n + ' × ' + w / U + (n > 1 ? ' + ' + (n - 1) + ' × 2' : '') + ' = 58', { size: 14, w: 600, a: 'middle', fill: INK, track: 0 }), { bg: DESK }); };

/* ---------- twelve columns in a browser window ---------- content 432 wide: twelve columns of 25 with gaps of 12 */
const boot = spans => l => { const c = 25, g = 12, x = i => 24 + i * (c + g), sp = k => k * c + (k - 1) * g, ks = ['lounge', 'shell', 'tube', 'stool'], n = spans.length, y0 = 96, h = n === 1 ? 216 : n === 4 ? 150 : 186; let a = '', s = '';
  s += K.r(0, 0, 480, 24, K.ok(.9, .005, 90)) + [0, 1, 2].map(i => K.c(14 + i * 12, 12, 3.4, K.ok(.76, .01, 90))).join('') + K.t(24, 66, l ? '八把椅子' : 'Eight Chairs', { size: 24, w: 700, face: l ? 'hei' : 'grot', fill: INK, track: l ? 0 : -.02 }) + K.t(456, 66, ['Hall 2, until 9 May', '2号厅，至5月9日'][l], { size: 12, face: l ? 'hei' : 'grot', a: 'end', fill: INK });
  for (let i = 0; i < 12; i++) s += K.r(x(i), y0 - 12, c, 264, NOTE, { op: .1 });
  spans.forEach((k, i) => { const X = x(a.length), W2 = sp(k), list = n === 2 && spans[0] === 3 && i === 0; a += '.'.repeat(k);
    s += list ? KEYS.map((q, j) => K.t(X, y0 + 9 + j * 24, NAME[q][l], { size: 12, w: j ? 400 : 700, face: l ? 'hei' : 'grot', fill: INK, track: 0 })).join('') : shot(ks[i], X, y0, W2, h, { tone: i ? (i === 2 ? 'grey' : 'light') : 'hot' }) + K.t(X, y0 + h + 20, NAME[ks[i]][l], { size: 12, w: 700, face: l ? 'hei' : 'grot', fill: INK, track: 0 });
    s += K.l(X + .5, 352, X + W2 - .5, 352, NOTE, 1) + K.l(X + .5, 347, X + .5, 357, NOTE, 1) + K.l(X + W2 - .5, 347, X + W2 - .5, 357, NOTE, 1) + K.r(X + W2 / 2 - 11, 343, 22, 18, PAPER) + K.t(X + W2 / 2, 357, String(k), { size: 13, w: 700, fill: NOTE, a: 'middle', track: 0 }); });
  return K.fig(516, 408, K.sheet(18, 18, 480, 372, s, { bg: PAPER }), { bg: DESK }); };

/* the near misses, circled by a thin frame where a piece left its line */
const missMarks = l => { const fr = (x, y, w, h) => K.r(x - 3, y - 3, w + 6, h + 6, 'none', { stroke: NO, sw: 1.4 }); return net(Q, { op: .1 }) + fr(Q.x(1) + 5, Q.y(0), Q.cw, Q.rh) + fr(Q.x(2), Q.y(0) + 5, Q.cw, Q.rh) + fr(Q.x(3) - 5, Q.y(3), 42, 20) + fr(Q.x(2), Q.y(4) - 4, Q.sp(2), Q.rh); };

/* ---------- pictures for the questions ---------- */
/* a picture lying on the net, so that its modules have to be counted from its neighbours */
const ZN = [['rocker', 1, 0, 3, 2], ['shell', 2, 1, 2, 3], ['tube', 0, 0, 3, 3], ['ladder', 0, 0, 2, 4], ['lounge', 0, 1, 4, 3]];
const zone = ([k, i, j, c, h], over) => l => one(net(Q) + pic(Q, k, i, j, c, h, { tone: 'dark' }) + (over ? net(Q, { c: K.ok(.75, .17, 355), op: .3 }) : ''));
/* a text area of n lines, counted at the side; cut = the rows it is divided into */
const area = (n, cut) => l => { let s = txt(Q, l, 0, 0, 2, 0, n) + txt(Q, l, 2, 0, 2, n > 23 ? 5 : 11, n); for (let i = 1; i <= n; i++) if (i === 1 || i % 5 === 0 || i === n) if (i === n || n - i > 1) s += K.t(M - 6, M + CAP + (i - 1) * 12, String(i), { size: 9, w: 600, fill: NOTE, a: 'end', track: 0 });
  if (cut) { const m = (n + 1) / cut - 1; for (let j = 0; j < cut; j++) s += [0, 2].map(i => K.r(Q.x(i), M + j * (m + 1) * 12, Q.sp(2), (m - 1) * 12 + CAP, NOTE, { op: .16 }) + K.r(Q.x(i), M + j * (m + 1) * 12, Q.sp(2), (m - 1) * 12 + CAP, 'none', { stroke: NOTE, sw: .8 })).join(''); }
  return one(s); };
const bare = g => () => half(net(g, { op: .3 }));
/* a page on three columns: every left edge is there to be found */
const pgK = l => pic(G3, 'cube', 1, 0, 2, 3, { tone: 'dark' }) + cap(G3, l, 'cube', 0, 0) + txt(G3, l, 0, 3, 1, 0, 11) + txt(G3, l, 1, 3, 1, 11, 11) + pic(G3, 'fold', 2, 3, 1, 2, { tone: 'light' });

/* ---------- the lesson ---------- */
const pl = (id, k, h, p, o) => ({ id, k, h, p, ...o });
const state = (n, svg) => ({ n, svg });
LS.add({ id: 'grid', pic: 'spot', n: ['The grid', '网格'], sum: ['An invisible frame of columns and rows that decides where everything may start.', '由栏和行组成的隐形骨架，决定每样东西可以从哪里开始。'],
 items: [{ k: 'eye', task: 'spot' }, { k: 'eye', task: 'spot' }, { k: 'eye', task: 'spot' }, { k: 'eye', task: 'spot' }, { k: 'eye', task: 'spot' }, { k: 'eye', task: 'spot' }, { k: 'card' }, { k: 'card' }],
 plates: [
  pl('idea', 'idea', ['A frame you decide on first', '先定下来的一副骨架'], [
    ['A grid is a set of invisible lines that divides a page into columns and rows. You draw it before you place anything. Then every text and picture starts on one of its lines.', '网格是一组看不见的线，把页面分成栏和行。在摆放任何东西之前先把它画好，之后每一段文字、每一张图都从其中一条线开始。'],
    ['It is alignment taken one step further: not only do things line up with each other, they line up with a plan. This page opens the catalogue of an exhibition. Switch from the page placed by feel to the one on the grid, then show the grid as pink fields.', '它是对齐的进一步：内容不只是彼此对齐，而是和一个计划对齐。这是一本展览图录的开篇。先看凭感觉摆放的一页，再切换到放在网格上的一页，最后让网格以粉色区域显示出来。']],
    { fig: { k: 'flip', states: [state(['Placed by feel', '凭感觉摆放'], l => one(pgA0(l))), state(['Placed on the grid', '放在网格上'], l => one(pgA(l))), state(['Show the grid', '显示网格'], l => one(pgA(l) + net(Q)))] } }),
  pl('parts', 'how', ['The parts of a grid', '网格的组成部分'], [
    ['Margins are the empty bands around the edge. Columns are the upright strips that hold content. Gutters are the gaps between columns and between rows. Rows divide the page from top to bottom.', '页边距是边缘的那一圈空白。栏是承载内容的竖条。栏间距是栏与栏、行与行之间的空隙。行把页面从上到下分开。'],
    ['Where a column crosses a row you get a module, the smallest field of the grid. Several modules joined together make a zone, and a zone is where a picture or a block of text goes.', '栏和行相交的地方是一个单元格，它是网格里最小的区域。几个单元格连在一起成为一个区域，图片或者一块文字就放在区域里。'],
    ['The posters in this game use a grid of 4 columns and 6 rows.', '这个游戏里的海报使用4栏6行的网格。'],
    ['The catalogue in this lesson uses 4 columns and 5 rows, which makes 20 modules.', '这一课的图录使用4栏5行，一共20个单元格。']], { fig: { k: 'svg', svg: anat } }),
  pl('on', 'how', ['On the grid, or off it', '在网格上，还是偏离网格'], [
    ['The rule is simple. Every block of text starts on a column line and a row line: its left edge on the left edge of a column, its top on the top of a row. Lines that follow directly under a block are part of that block.', '规则很简单。每一块文字都从一条列线和一条行线开始：它的左边缘落在某一栏的左边缘上，顶部落在某一行的顶部。紧跟在一块文字下面的行，算作这一块的一部分。'],
    ['A block may be as wide as one column or span several. What it may not do is start between lines. Drag the slider and watch the blocks leave their lines.', '一块内容可以只占一栏，也可以跨好几栏。它不可以做的，是从两条线之间开始。拖动滑块，看着这些内容离开它们的线。']], { rule: 'grid', fig: { k: 'toy', rule: 'grid' } }),
  pl('kinds', 'how', ['Four kinds of grid', '四种网格'], [
    ['A manuscript grid is one block of text inside margins, as in a novel. A column grid divides the page into upright strips, as in a newspaper. A modular grid adds rows, so that pictures can be sized and placed as exactly as text.', '单栏网格是页边距之内的一个文字块，例如小说的内页。分栏网格把页面分成竖条，例如报纸。模块网格再加上行，于是图片的大小和位置可以像文字一样精确。'],
    ['A baseline grid is a set of level lines, one line of text apart. All text sits on it, so that lines in neighbouring columns stand at the same height.', '基线网格是一组水平线，彼此相隔一行文字的距离。所有文字都落在上面，于是相邻两栏的文字行高度一致。'],
    ['They have lessons of their own. This one stays with the modular grid.', '其他几种网格各有自己的课。这一课专讲模块网格。']],
    { fig: { k: 'flip', states: [state(['Manuscript', '单栏'], kinds('one')), state(['Columns', '分栏'], kinds('cols')), state(['Modular', '模块'], kinds('mod')), state(['Baseline', '基线'], kinds('base'))] } }),
  pl('lines', 'how', ['A module is made of lines', '单元格由文字行组成'], [
    ['How tall is a module? Not a round number of millimetres, but a whole number of text lines. One line stays empty between two modules. Then a picture and the text beside it begin together and end together, whichever modules they stand in.', '一个单元格应该多高？不是取一个毫米的整数，而是取整数行文字。两个单元格之间空一行。这样，无论放在哪几个单元格里，图片都会和旁边的文字同时开始，同时结束。'],
    ['This page holds 29 lines. Cut it into 5 rows and each has 5 lines, with 4 empty lines between them. Cut it into 4 and a module gets six and a half: the first picture ends in the middle of a line. Drag, and look where the foot of each picture meets the text.', '这一页有29行文字。分成5行单元格，每个正好5行文字，中间共有4个空行。分成4行，每个单元格就是六行半，第一张图片会在一行字的中间结束。拖动滑块，看每张图片的底边落在文字的什么位置。']],
    { fig: { k: 'slide', min: 2, max: 7, step: 1, start: 4, label: ['Rows of modules', '单元格的行数'], svg: rowsPic, read: (r, l) => [whole(r), whole(r) ? [`${r} × ${nOf(r)} lines and ${r - 1} empty ${r > 2 ? 'ones' : 'one'} make 29. Every picture ends on a line.`, `${r} × ${nOf(r)}行，加${r - 1}个空行，正好29行。每张图片都在一行字的底部结束。`][l] : [`Each module would hold ${nOf(r).toFixed(1)} lines. Some pictures end inside a line.`, `每个单元格是${nOf(r).toFixed(1)}行。有的图片会在一行字的中间结束。`][l]] } }),
  pl('fields', 'how', ['8, 20 or 32 modules', '8个、20个还是32个单元格'], [
    ['How many modules does a page need? The Swiss designer Josef Müller-Brockmann sorted his examples by this number. His book of 1981 works through grids of 8, 20 and 32.', '一页需要多少个单元格？瑞士设计师约瑟夫·米勒-布罗克曼就按这个数目来整理范例。他1981年的书依次讲解了8个、20个和32个单元格的网格。'],
    ['With 8 there is little to decide: large pictures, few sizes, a calm page. With 20 one page can hold a main picture, small ones and captions. With 32 even many small items find a place, but there are also many more ways to go wrong.', '8个单元格，要做的决定很少：图大，尺寸少，页面安静。20个单元格，一页里可以有主图、小图和图注。32个单元格，再多的小内容也有位置，但出错的可能也多得多。'],
    ['Take the smallest number that still gives every kind of content its place.', '在每一类内容都有位置的前提下，选最小的那个数。']],
    { fig: { k: 'flip', states: [state(['8 modules', '8个'], l => one(pg8(l) + net(G8, { op: .1 }))), state(['20 modules', '20个'], l => one(pgB(l) + net(Q, { op: .1 }))), state(['32 modules', '32个'], l => one(pg32(l) + net(G32, { op: .1 })))] } }),
  pl('sizes', 'how', ['Few picture sizes', '图片尺寸要少'], [
    ['A picture may take any rectangle of modules. On this grid of 4 by 5 that already gives 20 different sizes. Using many of them on one page is the first temptation.', '图片可以占据由单元格组成的任何一个矩形。在这套4乘5的网格上，这就已经有20种尺寸。最先遇到的诱惑，就是在一页上用掉很多种。'],
    ['Size speaks. Eight equal pictures say: compare us. One large and four small say: this one first. Five different sizes say nothing clear, although every edge is on a line. Müller-Brockmann gives the same advice: the fewer the sizes, the quieter the page.', '大小会说话。八张一样大的图在说：请比较我们。一张大图和四张小图在说：先看这一张。五种不同的尺寸什么也没说清楚，虽然每条边都落在线上。米勒-布罗克曼给过同样的建议：尺寸越少，页面越安静。']],
    { fig: { k: 'flip', states: [state(['One size', '一种尺寸'], l => one(pgC(l))), state(['Two sizes', '两种尺寸'], l => one(size2(l))), state(['Five sizes', '五种尺寸'], l => one(size5(l)))] } }),
  pl('spot', 'how', ['Seeing what has left the grid', '看出什么离开了网格'], [
    ['A trained eye finds the block that is off without seeing the grid. Look along the left edges of blocks that sit above each other: they should form one straight line. Then look along the tops of blocks that sit side by side.', '训练过的眼睛不用看到网格，也能找出偏离的那一块。沿着上下排列的各块内容的左边缘看过去：它们应该连成一条直线。然后沿着左右并排的各块内容的顶部看过去。'],
    ['The one that breaks a line by a few units is the one that left the grid. In the test it is off by 5 to 8 units, which is small but visible.', '有一块偏了几个单位、破坏了一条线，它就是离开网格的那一块。测验里的偏差是5到8个单位，很小，但看得出来。']],
    { fig: { k: 'flip', states: [state(['Without the grid', '不显示网格'], l => contact(7, 6, 0, 0, l)), state(['With the grid', '显示网格'], l => contact(7, 6, 0, 1, l))] } }),
  pl('why', 'why', WHY, [
    ['A grid makes hundreds of small decisions at once. Without one, every element needs a fresh decision about where it goes, and no two decisions quite agree. With one, there are only a few places anything can start, and they all agree.', '网格一次做完几百个小决定。没有它，每个元素放在哪里都要重新决定，而任何两个决定都不会完全一致。有了它，任何东西只有少数几个位置可以开始，而且这些位置彼此一致。'],
    ['It also makes pages belong together. The three pages here are different, yet they are clearly from one publication, because they share one grid. That is why magazines, websites and apps are all built on grids, and why a team of ten designers can produce work that looks like one hand.', '它还让页面彼此相属。这里的三个页面各不相同，却明显出自同一份出版物，因为它们共用一套网格。这就是为什么杂志、网站和应用都建立在网格上，也是为什么十个设计师的团队能做出像出自一人之手的作品。'],
    ['A grid is a help, not a cage. It leaves the content free and takes the guessing away.', '网格是帮手，不是笼子。内容仍然自由，被拿走的只是猜测。']],
    { fig: { k: 'flip', states: [state(['Page 1', '第1页'], l => one(pgB(l) + net(Q, { op: .07 }))), state(['Page 2', '第2页'], l => one(pgC(l) + net(Q, { op: .07 }))), state(['Page 3', '第3页'], l => one(pgD(l) + net(Q, { op: .07 })))] } }),
  pl('back', 'measure', ['Read a page backwards', '从成品倒推网格'], [
    ['A good page can be measured until its grid appears. Take any page you admire, tracing paper and a ruler, and go in this order.', '一张好的页面，量一量就能找回它的网格。找一页你欣赏的作品，一张描图纸，一把尺子，按这个顺序来做。'],
    ['First draw a line down every left edge. If the distances between them are equal, here 76, you have found the columns. Then draw a line along every top. Here the steps are 144 and 72. The largest number that divides them all, 72, is the step of the rows.', '先沿每一条左边缘画竖线。如果线与线的距离相等，这里是76，就找到了栏。再沿每一条顶边画横线，这里的距离是144和72。能同时除尽它们的最大的数是72，这就是行的步子。'],
    ['One last test: 72 is six lines of 12, five for the module and one for the gap. When the sums come out this clean, you are reading the designer’s plan.', '最后检验一次：72正好是6行，每行12，其中5行属于单元格，1行是空隙。算式这样干净，说明你读到的就是设计师的计划。']],
    { fig: { k: 'flip', states: [state(['The page', '页面'], back(0)), state(['Left edges', '左边缘'], back(1)), state(['Tops', '顶边'], back(2)), state(['The grid', '网格'], back(3))] } }),
  pl('bleed', 'break', ['One element may leave', '可以有一样东西离开'], [
    ['Designers do leave the grid, but not by a little and not with everything. Here one photograph runs over the margins and off the paper on three sides. That is called a bleed.', '设计师确实会离开网格，但不是只偏一点，也不是样样都偏。这里有一张照片越过页边距，从三面伸出纸外。这叫作出血。'],
    ['The page still holds, because the rest stays put. The foot of the photograph stands on the end of the fourth row, and the name and the text begin on their columns below it. The strict part makes the free part look intended.', '页面依然成立，因为其余的东西没有动。照片的底边停在第四行的末端，下面的名称和文字仍从各自的栏开始。严格的部分，让自由的部分看起来是有意的。'],
    ['A test: could you say in one sentence why it leaves? “The chair should be larger than the page” is a reason. “It did not fit” is not.', '检验的办法：你能用一句话说出它为什么离开吗？“这把椅子应该比页面还大”是理由，“放不下”不是。']],
    { fig: { k: 'flip', states: [state(['Inside the grid', '在网格之内'], l => one(pgD(l))), state(['Past the margins', '越过页边距'], l => one(pgX(l))), state(['What stays', '没有动的部分'], l => one(pgX(l) + net(Q)))] } }),
  pl('capital', 'real', ['One grid, six layouts', '一套网格，六种版面'], [
    ['In 1962 the Swiss designer Karl Gerstner designed the business magazine Capital. He wanted a grid that would allow many different layouts and still keep them related.', '1962年，瑞士设计师卡尔·格斯特纳设计了商业杂志《Capital》。他想要一套既允许多种不同版面、又能让它们彼此关联的网格。'],
    ['His answer was a page width of 58 units. That number can be divided into 1, 2, 3, 4, 5 or 6 columns, always with a gutter of exactly 2 units. Step through the six and check the sums.', '他的答案是把版面宽度定为58个单位。这个数可以分成1、2、3、4、5或6栏，而栏间距永远正好是2个单位。依次看这六种分法，核对一下算式。']], { src: ['After the grid by Karl Gerstner for the magazine Capital, 1962. The pages are the game’s own.', '参照卡尔·格斯特纳为《Capital》杂志设计的网格（1962年）绘制。图中的页面为游戏自绘。'],
    fig: { k: 'flip', states: [1, 2, 3, 4, 5, 6].map(n => state([n + (n > 1 ? ' columns' : ' column'), n + '栏'], cap58(n))) } }),
  pl('unigrid', 'real', ['Every park, one system', '所有公园，一套系统'], [
    ['The United States National Park Service prints a folded brochure for each of its parks. In 1977 Massimo Vignelli gave them all one system, the Unigrid.', '美国国家公园管理局为每一座公园印制一份折叠的导览册。1977年，马西莫·维涅里为它们设计了统一的系统，叫作Unigrid。'],
    ['Each brochure is one sheet whose folds are grid lines. A black band across the top carries the name of the park, and maps, photographs and text fill the fields below. Hundreds of parks have used it, and you can recognise one of these brochures from across a room.', '每一份导览册是一张纸，折线就是网格线。顶部横贯一条黑带，放公园的名称，地图、照片和文字填在下面的区域里。几百座公园使用过这套系统，隔着一个房间就能认出这种导览册。']], { src: ['After the Unigrid system by Massimo Vignelli for the United States National Park Service, 1977. The park named here is invented.', '参照马西莫·维涅里为美国国家公园管理局设计的Unigrid系统（1977年）绘制。图中的公园名称是虚构的。'],
    fig: { k: 'flip', states: [state(['The sheet', '整张纸'], uni(0)), state(['Its folds', '折线'], uni(1))] } }),
  pl('twelve', 'real', ['Twelve columns on the web', '网页上的十二栏'], [
    ['In 2011 Mark Otto and Jacob Thornton, who worked at Twitter, published Bootstrap, a free kit for building web pages. At its centre is a grid of 12 columns.', '2011年，在推特工作的马克·奥托和雅各布·桑顿发布了Bootstrap，一套用来搭建网页的免费工具。它的核心是一套12栏的网格。'],
    ['Why 12? It divides evenly by 2, 3, 4 and 6, so one grid gives halves, thirds, quarters and uneven pairs such as 3 and 9. On a narrow phone the same blocks simply stack. A very large share of websites have been built on this grid or on one like it.', '为什么是12？它能被2、3、4和6整除，所以一套网格就能给出二等分、三等分、四等分，以及3加9这样的不等分。在窄窄的手机上，同样的内容块只要上下叠放就行。非常多的网站建立在这套网格或类似的网格上。'],
    ['These are columns only. Since 2017 the common browsers also understand CSS Grid, which knows rows. The last picture is a modular grid on a screen: four columns there, two on a phone.', '这还只有栏。2017年起，常用的浏览器都支持CSS Grid，它也有行。最后一张图就是屏幕上的模块网格：宽屏四栏，手机两栏。']], { src: ['After the 12-column grid of Bootstrap by Mark Otto and Jacob Thornton, 2011.', '参照马克·奥托和雅各布·桑顿开发的Bootstrap（2011年）的12栏网格绘制。'],
    fig: { k: 'flip', states: [...[[12], [6, 6], [4, 4, 4], [3, 9], [3, 3, 3, 3]].map(a => state([a.length > 1 ? a.join(' + ') : '12 columns', a.length > 1 ? a.join(' + ') + ' 栏' : '12栏'], boot(a))), state(['With rows', '加上行'], web(1))] } }),
  pl('miss', 'miss', MISS, [['This page has a grid, and four things that nearly keep to it.', '这一页有网格，也有四样东西差一点就守住了它。']], { list: [
    ['Drawing a grid and then placing things by feel.', '画好了网格，却仍然凭感觉摆放。'],
    ['Almost on the line. A block that starts a few units off looks like an error.', '差一点落在线上。偏了几个单位的内容块，看起来像个错误。'],
    ['Lining up the left edges and forgetting the rows, so the tops do not agree.', '只对齐了左边缘，忘了行，于是各块的顶部对不上。'],
    ['Too many columns for a small page. Four are plenty for a poster.', '小小的页面用了太多栏。海报用四栏就足够了。'],
    ['Filling every module. Empty modules are part of the design.', '把每一个单元格都填满。空着的单元格也是设计的一部分。']],
    fig: { k: 'flip', states: [state(['Almost', '差一点'], l => one(pgM(l))), state(['The four errors', '四处错误'], l => one(pgM(l) + missMarks(l))), state(['On the grid', '落在网格上'], l => one(pgC(l)))] } }),
  pl('look', 'look', LOOK, [['The test shows blocks on a hidden grid. One of them has left it. Click that one.', '测验里，一些色块排在一套隐藏的网格上，其中一块离开了网格。点出那一块。']], { list: [
    ['Find blocks that sit above each other. Do their left edges make one straight line?', '找出上下排列的色块。它们的左边缘连成一条直线吗？'],
    ['Find blocks that sit side by side. Do their tops agree?', '找出左右并排的色块。它们的顶部对得上吗？'],
    ['Compare the gutters. A gap that is narrower or wider than the others gives the block away.', '比较栏间距。比别处窄或宽的那个空隙，会暴露出那一块。'],
    ['The height of a block tells you nothing. Blocks may be as tall as they like.', '色块的高度说明不了什么。它们可以有任意的高度。'],
    ['Two more questions show whole pages. Count modules, and ask what each page wants you to see first.', '另有两道题给出完整的页面。数一数单元格，再问一问：这一页想让你先看什么。']], fig: { k: 'svg', svg: blocks } })
 ],
 cards: [
  { id: 'c1', at: 'parts', make: R => { const z = ZN[Math.floor(R() * ZN.length)], n = z[3] * z[4], o = { 6: [5, 6, 8], 9: [6, 9, 12], 8: [6, 8, 10], 12: [7, 12, 16] }[n]; return { q: ['How many modules does this picture take up?', '这张图片占了几个单元格？'], fig: zone(z), after: zone(z, 1), opts: o.map(v => [v + ' modules', v + '个']), a: o.indexOf(n), why: [`It is ${z[3]} columns wide and ${z[4]} rows high: ${z[3]} × ${z[4]} is ${n}. The gutters in between belong to the picture too.`, `它宽${z[3]}栏，高${z[4]}行：${z[3]} × ${z[4]}等于${n}。中间的间距也归图片所有。`] }; } },
  { id: 'c2', at: 'lines', make: R => { const [n, ok, o] = [[29, 5, [4, 5, 7]], [27, 4, [3, 4, 5]], [23, 4, [4, 5, 7]], [20, 3, [2, 3, 4]], [24, 5, [3, 4, 5]]][Math.floor(R() * 5)], m = (n + 1) / ok - 1; return { q: [`This text area holds ${n} lines, and one line stays empty between two rows of modules. Which number of rows gives modules of whole lines?`, `这个版心有${n}行文字，两行单元格之间空一行。分成几行单元格，每个单元格正好是整数行文字？`], fig: area(n), after: area(n, ok), opts: o.map(v => [v + ' rows', v + '行单元格']), a: o.indexOf(ok), why: [`Add 1 to the lines: ${n + 1}. Of the three numbers only ${ok} divides it. Each module gets ${m} lines, and the empty lines come out as well.`, `把行数加1，得到${n + 1}。三个数里只有${ok}能整除它。每个单元格是${m}行，空行也正好对上。`] }; } },
  { id: 'c3', at: 'fields', q: ['A page must hold twelve small pictures, and each caption needs a module of its own. Which of these grids has enough modules?', '一页要放十二张小图，每条图注单独占一个单元格。哪套网格的单元格够用？'], pics: [bare(G8), bare(Q), bare(G32)], a: 2, why: ['Twelve pictures and twelve captions need 24 modules. This grid has 32, and the 8 that remain can hold a title or stay empty.', '十二张图加十二条图注，需要24个单元格。这套网格有32个，余下的8个可以放标题，也可以空着。'], wrong: [['Eight modules do not even hold the pictures.', '8个单元格连图片都放不下。'], ['Twenty modules hold the pictures, but only eight of the captions.', '20个单元格放得下图片，但只放得下八条图注。'], null] },
  { id: 'c4', at: 'sizes', q: ['Which page tells you most clearly which chair to look at first?', '哪一页最清楚地告诉你，应该先看哪一把椅子？'], pics: [calm(l => half(pgC(l))), calm(l => half(size5(l))), calm(l => half(size2(l)))], a: 2, why: ['One large picture against four equal small ones: the order needs no explaining.', '一张大图对四张同样大的小图：先后次序不用解释。'], wrong: [['Equal sizes ask you to compare. No chair comes first here.', '一样大的图请你比较，这里没有哪一把排在最前。'], ['Five sizes compete. The wide one, the tall one and the dark one all ask for the first look.', '五种尺寸互相竞争。宽的、高的、深色的，都想让你先看。'], null] },
  { id: 'c5', at: 'back', q: ['Read this page backwards. How many columns does its grid have?', '从这一页倒推回去，它的网格有几栏？'], fig: l => one(pgK(l)), after: l => one(pgK(l) + cols(G3)), opts: [2, 3, 4].map(v => [v + ' columns', v + '栏']), a: 1, why: ['Draw a line down every left edge and you get three, at equal distances. The large picture covers two columns.', '沿每一条左边缘画竖线，一共得到三条，距离相等。大图占了两栏。'], wrong: [['The top half shows two parts of unequal width. The lower half shows why: the wide part is two columns.', '上半页分成宽窄不同的两部分。看下半页就明白：宽的那部分是两栏。'], null, ['No left edge asks for a fourth line.', '没有哪一条左边缘需要第四条线。']] },
  { id: 'c6', at: 'kinds', q: ['Both pages have four columns. Which one also has rows?', '两页都有四栏。哪一页还有行？'], pics: [l => half(pgC0(l)), l => half(pgC(l))], a: 1, why: ['Look across the page. The pictures share a top and a foot, and the names stand level.', '横着看过去：图片的顶边和底边都对齐，名称也在同一高度。'], wrong: [['The left edges agree, but every picture stops at another height, and the names go up and down.', '左边缘是对齐的，但每张图片的底边高度都不同，名称也忽高忽低。'], null] },
  { id: 'c7', at: 'miss', q: ['Every edge on this page is on a line, and still it feels crowded. What helps most?', '这一页的每条边都落在线上，却仍然显得拥挤。怎样改最有效？'], fig: l => one(pgF(l)), after: l => one(pgE(l) + net(Q, { op: .06 })), opts: [['Leave some modules empty', '让一些单元格空着'], ['Make all the gutters narrower', '把所有间距都改窄'], ['Divide the page more finely', '把页面分得更细']], a: 0, why: ['19 of the 20 modules are full, so nothing can stand out. With one picture and eight empty modules the title has air and the chair has weight.', '20个单元格里有19个是满的，没有什么能突出。只留一张图片，空出八个单元格，标题有了余地，椅子也有了分量。'], wrong: [null, ['Then the pictures would stand even closer together.', '那样图片只会挨得更近。'], ['Smaller modules make room for still more pieces, and there are too many already.', '单元格更小，能塞进的东西就更多，而现在已经太多了。']] },
  { id: 'c8', at: 'bleed', q: ['The photograph runs off the paper on three sides. What still ties this page to its grid?', '照片从三面伸出纸外。是什么让这一页仍然和网格连在一起？'], fig: l => one(pgX(l)), after: l => one(pgX(l) + net(Q)), opts: [['The chair stands in the middle of the photograph', '椅子站在照片的正中间'], ['The foot of the photograph and the text below it', '照片的底边和它下面的文字'], ['The photograph is as wide as the paper', '照片和纸一样宽']], a: 1, why: ['The photograph stops at the end of a row, and name and text start on two of the four columns.', '照片在一行单元格的末端结束，名称和文字从四栏中的两栏开始。'], wrong: [['A chair can stand in the middle of any picture. That says nothing about the grid.', '任何照片里，椅子都可以站在中间。这和网格没有关系。'], null, ['Paper edges are not grid lines. The grid begins inside the margins.', '纸的边缘不是网格线。网格从页边距以内开始。']] }
 ] });
})(globalThis);
