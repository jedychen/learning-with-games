/* Lesson: figure and ground. One subject runs through it: a small shadow theatre, its posters, its marks and its programme.
   Everything is cut from two flat tones (night and lamplight, contrast about 15 to 1) and one gold, so that every contour has two sides. */
(function (root) {
'use strict';
const G = root.GD || require('./core.js'), K = root.KIT || require('./kit.js'), LS = root.LESSONS || require('./lessons.js');
const NIGHT = K.ok(.23, .045, 278), LAMP = K.ok(.955, .028, 88), GOLD = K.ok(.79, .145, 74), DUSK = K.ok(.4, .05, 278), PALE = K.ok(.89, .014, 88), NOTE = K.C.note;
const F = l => l ? 'song' : 'old';                                                   /* the theatre's face: a warm old-style serif, and Song for Chinese */
const T = (x, y, s, o = {}) => K.t(x, y, s, { fill: NIGHT, ...o }), info = (l, x, y, rows, fill, a) => rows.map(([s, w], i) => K.t(x, y + i * 15, s, { size: 10.5, w: w || 400, fill, face: l ? 'song' : 'old', track: .01, a })).join('');

/* ---------- the cut shapes ---------- */
/* a sitting fox, drawn in a box about 184 wide (−8 to 176) and 232 high, its feet on y = 232 */
const FOX = 'M176 74C164 60 150 50 134 46L132 6C120 14 110 26 105 40L92 12C82 26 78 42 80 60C78 86 66 104 54 126C40 152 38 184 46 212L52 232H150C152 224 146 218 136 217L136 176C142 154 144 132 138 110C142 98 150 90 160 86C168 84 176 82 176 74ZM60 232C22 236 -10 214 -8 176C-6 152 8 136 10 112C32 126 44 148 42 174C41 192 46 206 60 212Z';
const fox = (x, y, s, fill) => K.g(K.p(FOX, fill), { x, y: y - 232 * s, s });          /* x, y: where its box starts and where its feet stand */
/* two foxes face each other, and the light between them is a cup: one contour, drawn once, mirrored (box 400 by 400) */
const CUP = 'M84 -4C82 26 82 48 84 74C122 84 156 108 182 144C192 158 186 170 170 174C150 178 138 188 138 206C138 226 150 240 152 262C156 312 130 356 80 404H320C270 356 244 312 248 262C250 240 262 226 262 206C262 188 250 178 230 174C214 170 208 158 218 144C244 108 278 84 316 74C318 48 318 26 316 -4Z';
const EARS = 'M20 -4C30 16 40 36 50 58C58 34 68 14 83 -4ZM380 -4C370 16 360 36 350 58C342 34 332 14 317 -4Z';
const foxes = (dark, light, s) => K.g(K.r(0, 0, 400, 400, dark) + K.p(CUP, light) + K.p(EARS, light), { x: 0, y: 0, s });

/* ---------- the poster of the lesson: a sheet 300 by 400, margin 24. Type 10.5 and 40 (Latin) or 48 (Chinese) ---------- */
const NAME = [['The Fox', 'and the Moon'], ['狐狸与月亮']], INFO = [[['A shadow play in one act', 700], ['14 to 30 November, 7.30 pm']], [['独幕皮影戏', 700], ['11月14日至30日 19:30']]];
const MOON = [168, 132, 102], HILL = 'M0 222C70 210 150 206 210 211C250 214 280 220 300 226V400H0Z';   /* the hill is as dark as the night: it can only be seen where it covers the moon */
const title = (l, fill) => l ? K.t(23, 318, NAME[1][0], { size: 48, w: 700, face: 'song', fill, track: .02 }) : K.tt(24, 288, NAME[0], { size: 40, w: 700, face: 'old', fill, lead: 40 });
const play = (l, o = {}) => K.c(...MOON, LAMP) + K.p(HILL, NIGHT) + fox(108, 214, .74, NIGHT) + (o.bare ? '' : title(l, LAMP) + info(l, 24, 361, INFO[l], LAMP));
const sheetPic = (body, bg, over = '') => K.fig(336, 436, K.sheet(18, 18, 300, 400, body, { bg: bg || LAMP }) + over);
const poster = l => sheetPic(play(l), NIGHT);
/* the same poster taken apart: first the moon is the figure, then the fox */
const taken = (l, k) => K.fig(336, 436, K.sheet(18, 18, 300, 400, k === 1 ? K.c(...MOON, GOLD) + K.p(HILL, PALE) + K.g(K.p(FOX, 'none', { stroke: NIGHT, sw: 1, dash: '4 3.5' }), { x: 108, y: 214 - 232 * .74, s: .74 }) : K.c(...MOON, LAMP) + K.p(HILL, PALE) + fox(108, 214, .74, GOLD), { bg: PALE }) +
  (k === 1 ? K.t(136, 112, ['figure', '图'][l], { size: 18, w: 700, face: F(l), fill: NIGHT, a: 'middle' }) + K.t(42, 318, ['ground', '底'][l], { size: 18, w: 700, face: F(l), fill: NIGHT }) + K.cap(42, 337, ['the night runs on behind the moon', '夜色在月亮背后继续延伸'][l], { fill: NIGHT, size: 10.5 })
    : K.t(194, 214, ['figure', '图'][l], { size: 18, w: 700, face: F(l), fill: NIGHT, a: 'middle' }) + K.t(110, 112, ['ground', '底'][l], { size: 18, w: 700, face: F(l), fill: NIGHT }) + K.cap(42, 337, ['the moon runs on behind the fox', '月亮在狐狸背后继续延伸'][l], { fill: NIGHT, size: 10.5 })));

/* ---------- six reasons to become a figure ---------- each a plate of 132 by 132 */
const P = 132, scallop = (cx, w, n, b) => { const h = P / n; let d = `M${cx - w} 0`; for (let i = 0; i < n; i++) d += `Q${cx - w - b} ${(i + .5) * h} ${cx - w} ${(i + 1) * h}`; d += `L${cx + w} ${P}`; for (let i = n - 1; i >= 0; i--) d += `Q${cx + w + b} ${(i + .5) * h} ${cx + w} ${i * h}`; return d + 'Z'; };
const column = (cx, f) => { const ys = Array.from({ length: 89 }, (_, i) => i * 1.5), a = ys.map(y => [cx - f(y), y]), b = ys.map(y => [cx + f(y), y]).reverse(); return [...a, ...b]; };
const wave = [y => 12 + 5 * Math.sin(y / 9) + 3 * Math.sin(y / 5 + 1), y => 11 + 6 * Math.sin(y / 14 + 2) + 3 * Math.cos(y / 6), y => 12 + 5 * Math.cos(y / 11) + 3 * Math.sin(y / 4.4)];
const CAUSE = {
  small: () => K.r(0, 0, P, P, NIGHT) + K.c(66, 66, 21, LAMP),
  convex: () => K.r(0, 0, P, P, LAMP) + [22, 66, 110].map(x => K.p(scallop(x, 8, 5, 11), NIGHT)).join(''),
  sym: () => K.r(0, 0, P, P, LAMP) + [22, 66, 110].map((x, i) => K.poly(column(x, wave[i]), NIGHT)).join(''),
  low: () => K.r(0, 0, P, P, NIGHT) + K.p('M0 74C16 64 28 50 42 52C58 54 62 78 78 76C94 74 98 56 112 56C122 56 128 62 132 66V132H0Z', LAMP),
  tone: () => K.r(0, 0, P, P, DUSK) + K.c(38, 66, 18, K.ok(.45, .05, 278)) + K.c(94, 66, 18, LAMP),
  sense: () => K.r(0, 0, P, P, LAMP) + K.g(K.p('M-60 0H132V232H-60Z', LAMP) + K.p(FOX, NIGHT) + K.r(-60, 110, 132, 122, NIGHT, { op: 0 }), { x: -76, y: 6, s: 1.16 }) };
const causes = l => { const N = [['small', ['Small and enclosed', '小而被包围'], ['a disc on a field', '一片底色上的一个圆']], ['convex', ['Convex', '向外凸'], ['the bulging side wins', '鼓出来的一侧胜出']], ['sym', ['Symmetric', '对称'], ['dark columns, not pale gaps', '是深色柱子，不是浅色空隙']], ['low', ['Lower', '位置较低'], ['the land, not the sky', '是大地，不是天空']], ['tone', ['Stronger contrast', '对比更强'], ['same size, one steps forward', '大小相同，一个走到前面']], ['sense', ['With a meaning', '有意义'], ['a known outline is seen first', '认得的轮廓先被看见']]];
  return K.fig(480, 404, N.map(([k, n, s], i) => { const x = 24 + (i % 3) * 150, y = 24 + Math.floor(i / 3) * 192; return K.sheet(x, y, P, P, CAUSE[k]()) + T(x, y + 151, n[l], { size: 12, w: 700 }) + K.cap(x, y + 165, s[l]); }).join('')); };

/* ---------- lantern paper: light discs on a lattice, pitch 60. Their share of the sheet is worked out exactly ---------- */
const share = d => { const r = d / 2, h = .5; if (r <= h) return Math.PI * r * r; const seg = r * r * Math.acos(h / r) - h * Math.sqrt(r * r - h * h); return Math.min(1, Math.PI * r * r - 4 * seg); };
const lantern = (d, o = {}) => { const p = 60, nx = 6, ny = 5; return K.fig(396, 336, K.sheet(18, 18, 360, 300, Array.from({ length: nx * ny }, (_, i) => K.c(30 + (i % nx) * p, 30 + Math.floor(i / nx) * p, d / 100 * p / 2, o.light || LAMP)).join(''), { bg: o.dark || NIGHT })); };

/* ---------- stable, reversible, ambiguous ---------- three squares of 300 */
const sq = (body, bg) => K.fig(336, 336, K.sheet(18, 18, 300, 300, body, { bg }));
const stable = () => sq(K.c(150, 150, 112, LAMP) + K.p('M0 246C70 234 140 229 200 233C240 236 276 242 300 248V300H0Z', NIGHT) + fox(84, 237, .8, NIGHT), NIGHT);
const cup = () => sq(foxes(NIGHT, LAMP, .75), NIGHT);
/* quarter turns on a grid of 50: dark and light cover the same area, and neither encloses the other */
const TURN = '100011001011101100101100101100101001', maze = (n = 6, t = 50) => { let d = ''; const r = t / 2; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const o = TURN[j * n + i] === '1', x = i * t, y = j * t, X = x + t, Y = y + t, dark = ((i + j) % 2 === 1) === o;   /* o: the quarter discs stand at the top left and bottom right, otherwise at the other two corners; dark: the band between them is dark */
  const a = o ? [[x + r, y, x, y + r, x, y], [x + r, Y, X, y + r, X, Y]] : [[x + r, y, X, y + r, X, y], [x + r, Y, x, y + r, x, Y]];
  if (!dark) for (const [x1, y1, x2, y2, cx, cy] of a) { const cw = (x1 - cx) * (y2 - cy) - (y1 - cy) * (x2 - cx) > 0; d += `M${cx} ${cy}L${x1} ${y1}A${r} ${r} 0 0 ${cw ? 1 : 0} ${x2} ${y2}Z`; }
  else d += o ? `M${x + r} ${y}H${X}V${y + r}A${r} ${r} 0 0 0 ${x + r} ${Y}H${x}V${y + r}A${r} ${r} 0 0 0 ${x + r} ${y}Z` : `M${x} ${y}H${x + r}A${r} ${r} 0 0 0 ${X} ${y + r}V${Y}H${x + r}A${r} ${r} 0 0 0 ${x} ${y + r}Z`; } return K.r(0, 0, n * t, n * t, LAMP) + K.p(d, NIGHT); };   /* one path, so no seams between the tiles */

/* ---------- the shapes inside and between letters ---------- the band is exactly as high as the small letters */
const letters = (l, k) => { const word = l ? '月光' : 'moon', size = l ? 180 : 144, w = l ? 384 : 456, x0 = 240, y = l ? 222 : 198, top = l ? y - .8 * size : y - .484 * size, h = l ? .95 * size : .478 * size, bw = l ? 348 : 347;
  const band = K.r(x0 - bw / 2, top, bw, h, GOLD), txt = f => K.t(x0, y, word, { size, w: 700, face: F(l), a: 'middle', fill: f, track: 0 });
  return K.fig(480, 312, K.sheet(24, 24, 432, 264, K.g((k ? band : '') + txt(k === 2 ? LAMP : NIGHT), { x: -24, y: -24 }), { bg: LAMP })); };

/* ---------- marks built on one shared contour ---------- squares of 132 */
const MARK = {
  flame: () => K.r(0, 0, P, P, NIGHT) + K.p('M66 14C70 40 92 54 92 80C92 98 80 108 74 112V132H58V112C52 108 40 98 40 80C40 54 62 40 66 14Z', LAMP),
  fork: (d = NIGHT, p = LAMP) => K.r(0, 0, P, P, p) + K.p('M24 12H108V76C108 92 96 100 80 102L78 132H54L52 102C36 100 24 92 24 76Z', d) + [40, 66, 92].map(x => K.p(`M${x - 2.6} 12H${x + 2.6}V34C${x + 2.6} 42 ${x + 7} 44 ${x + 7} 52V82C${x + 7} 84 ${x + 6} 85 ${x + 4} 85H${x - 4}C${x - 6} 85 ${x - 7} 84 ${x - 7} 82V52C${x - 7} 44 ${x - 2.6} 42 ${x - 2.6} 34Z`, p)).join('')
};
/* two birds in a disc: the dividing line is the same line for both, turned half way round */
MARK.birds = (d = NIGHT, p = LAMP) => { const half = 'M66 12C96 12 104 34 98 50L112 58L92 64C84 66 74 62 66 66C58 70 48 66 40 68L20 74L34 82C28 98 36 120 66 120A54 54 0 0 1 66 12Z'; return K.r(0, 0, P, P, p) + K.p(half, d) + K.c(66, 66, 54, 'none', { stroke: d, sw: 2.6 }) + K.c(80, 37, 4.2, p) + K.c(52, 95, 4.2, d); };
const marks = l => { const N = [['flame', ['The stage', '舞台'], ['two curtains, one flame', '两片幕布，一朵火苗']], ['fork', ['The supper room', '夜宵间'], ['four tines, three bottles', '四根叉齿，三只酒瓶']], ['birds', ['The bird play', '飞鸟之戏'], ['one line, two birds', '一条线，两只鸟']]];
  return K.fig(480, 288, K.t(24, 48, ['Three marks for one theatre', '一座剧院的三个标志'][l], { size: 18, w: 700, face: F(l), fill: NIGHT }) + N.map(([k, n, s], i) => { const x = 24 + i * 150; return K.sheet(x, 78, P, P, MARK[k]()) + T(x, 230, n[l], { size: 12, w: 700 }) + K.cap(x, 245, s[l], { size: 10.5 }); }).join('')); };

/* ---------- the same poster with its ground filled up ---------- */
const full = l => K.c(160, 112, 146, LAMP) + K.p('M0 206C80 194 160 192 220 197C260 200 284 205 300 209V400H0Z', NIGHT) + fox(52, 202, .86, NIGHT) + (l ? K.tt(10, 274, ['狐狸与', '月亮'], { size: 78, w: 700, face: 'song', fill: LAMP, lead: 74 }) : K.tt(10, 252, ['The Fox', 'and the', 'Moon'], { size: 60, w: 700, face: 'old', fill: LAMP, lead: 51 })) + K.tt(12, l ? 378 : 372, INFO[l].map(a => a[0]), { size: 12, w: 700, lead: 16, face: F(l), fill: LAMP, track: 0 });

/* ---------- the programme page, as it is, turned to its negative, and reduced to its ground ---------- light sheet, margin 24 */
const LIST = [[['The Fox and the Moon', '14 November'], ['The Paper Bridge', '3 December'], ['Night Ferry', '9 January'], ['A House of Birds', '6 February']], [['狐狸与月亮', '11月14日'], ['纸桥', '12月3日'], ['夜渡', '1月9日'], ['鸟之屋', '2月6日']]];
const listW = 132;
const programme = (l, v, ink, paper, solid) => { const weak = v === 'weak', head = ['Winter', '冬季'][l], hs = l ? 54 : 60, out = [];
  const disc = weak ? [204, 180, 60] : [216, 316, 60], hx = weak ? 66 : 24, hy = weak ? 104 : 72, lx = weak ? 42 : 24, ly = weak ? 262 : 0;
  if (solid) { const hw = l ? 108 : 171; out.push(K.r(hx, hy - (l ? 47 : 42), hw, l ? 54 : 43, ink)); out.push(K.c(...disc, ink)); }
  else out.push(K.t(hx - (l ? 2 : 0), hy, head, { size: hs, w: 700, face: F(l), fill: ink }), K.c(...disc, ink));
  LIST[l].forEach(([a, b], i) => { const x = weak ? lx + (i % 2) * 126 : 24, y = weak ? ly + Math.floor(i / 2) * 60 : 120 + i * 36; if (solid) out.push(K.r(x, y - 9, weak ? 102 : 108, 26, ink)); else out.push(K.t(x, y, a, { size: 10.5, w: 700, face: F(l), fill: ink, track: 0 }), K.t(x, y + 15, b, { size: 10.5, face: F(l), fill: ink, track: 0 })); });
  return out.join(''); };
const pair = (l, mode) => { const s = .66, one = (x, v) => { const bg = mode === 'page' || mode === 'squint' ? LAMP : NIGHT, ink = bg === LAMP ? NIGHT : LAMP, b = programme(l, v, ink, bg, mode === 'ground'); return K.sheet(x, 30, 300, 400, mode === 'squint' ? K.g(b, { style: 'filter:blur(7px)' }) : b, { bg, s }); };
  return K.fig(480, 324, one(30, 'weak') + one(252, 'good') + K.mark(38, 15, false) + K.mark(260, 15, true)); };
const pageOf = (v, mode) => l => { const bg = mode === 'ground' ? NIGHT : LAMP; return sheetPic(programme(l, v, bg === NIGHT ? LAMP : NIGHT, bg, mode === 'ground'), bg); };

/* ---------- a line of type on a photograph ---------- the same words, size and colour: only the ground under them changes */
const TONE = [K.ok(.84, .1, 78), K.ok(.2, .04, 278)];
const tour = (l, x, y) => K.photo('tower', 0, 0, 300, 400, { tone: TONE, crop: [40, 0, 225, 300] }) + K.tt(x, y, [['Night', 'Tour'], ['夜游', '剧院']][l], { size: l ? 48 : 40, w: 700, face: F(l), fill: LAMP, lead: l ? 54 : 42 }) + info(l, x, y + (l ? 84 : 72), [[['Behind the screen', '走到幕布背后'][l], 700], [['Every Sunday, 5 pm', '每周日 17:00'][l]]], LAMP);
const spots = (l, proof) => sheetPic(K.photo('tower', 0, 0, 300, 400, { tone: TONE, crop: [40, 0, 225, 300] }) + [['A', 24, 30], ['B', 166, 132], ['C', 24, 282]].map(([n, x, y]) => K.r(x, y, 110, 72, 'none', { stroke: proof && n === 'A' ? GOLD : LAMP, sw: proof && n === 'A' ? 2.4 : 1.2 }) + K.c(x, y, 11, proof && n === 'A' ? GOLD : LAMP) + K.t(x, y + 4.2, n, { size: 12, w: 700, a: 'middle', fill: NIGHT })).join(''), NIGHT);

/* ---------- a field that will not settle ---------- bands between two sine curves; part = the dark share of every band */
const waves = (part, w = 300, h = 400, pitch = 25) => { const f = (x, k) => k * pitch + 15 * Math.sin(x / 34 + k * .42) , out = []; for (let k = -2; k < h / pitch + 2; k++) { const a = [], b = []; for (let x = 0; x <= w; x += 6) { a.push([x, f(x, k)]); b.push([x, f(x, k) + pitch * part + 15 * (Math.sin(x / 34 + (k + part) * .42) - Math.sin(x / 34 + k * .42))]); } out.push(K.poly([...a, ...b.reverse()], NIGHT)); } return out.join(''); };
const storm = l => waves(.5) + K.r(0, 246, 222, 154, NIGHT) + (l ? K.t(23, 318, '风暴', { size: 60, w: 700, face: 'song', fill: LAMP, track: .02 }) : K.t(24, 306, 'Storm', { size: 60, w: 700, face: 'old', fill: LAMP })) + info(l, 24, 361, [[['A play for thunder and light', '雷声与灯光之戏'][l], 700], [['From 20 February', '2月20日起'][l]]], LAMP);

/* ---------- Rubin's three observations, on our own foxes ---------- */
const rubin = (l, who) => { const X = 24, Y = 24, s = .72, W = 288, c = who === 'cup', at = (x, y) => [X + x * s, Y + y * s], rows = [[...at(c ? 296 : 286, c ? 44 : 91), 84, c ? [['it looks nearer', 'and solid'], ['它显得更近', '也更实']] : [['the contour belongs', 'to the foxes'], ['轮廓属于', '狐狸']]], [...at(c ? 248 : 330, c ? 262 : 190), 168, c ? [['the contour belongs', 'to the cup'], ['轮廓属于', '杯子']] : [['they look nearer', 'and solid'], ['它们显得更近', '也更实']]], [...at(c ? 340 : 230, 330), 252, [['this runs on behind', 'and has no shape'], ['这一片在背后延伸', '没有形状']]]];
  return K.fig(480, 336, K.sheet(X, Y, W, W, foxes(c ? DUSK : NIGHT, c ? LAMP : PALE, s) + K.g((c ? K.p(CUP, 'none', { stroke: GOLD, sw: 5 }) : K.p('M84 0C82 26 82 48 84 74C122 84 156 108 182 144C192 158 186 170 170 174C150 178 138 188 138 206C138 226 150 240 152 262C156 312 130 356 84 400M316 0C318 26 318 48 316 74C278 84 244 108 218 144C208 158 214 170 230 174C250 178 262 188 262 206C262 226 250 240 248 262C244 312 270 356 316 400', 'none', { stroke: GOLD, sw: 5 }) + K.c(104, 118, 6, GOLD) + K.c(296, 118, 6, GOLD)), { s }), { bg: NIGHT }) +
    rows.map(([x, y, ty, t]) => K.l(x, y, 336, ty - 4, NOTE, .7) + K.c(x, y, 2.2, NOTE) + K.tt(342, ty, t[l], { size: 12, lead: 16, w: 500, fill: NOTE, track: 0 })).join('')); };

/* ---------- in the manner of the Beggarstaffs: flat paper, the figure half given to the ground ---------- */
const TAN = K.ok(.77, .075, 74);
const keeper = l => sheetPic(K.r(0, 0, 300, 400, TAN) + K.p('M0 0H112C112 40 110 60 106 74L172 82C178 83 178 90 172 91L148 92C150 104 156 114 162 124C162 130 156 132 152 132C154 142 152 152 142 154C136 156 132 158 132 164C164 178 182 206 190 240L226 236V248L192 262C200 312 206 360 208 400H0Z', NIGHT) +
  K.p('M146 92C150 104 156 114 162 124C162 130 156 132 152 132C154 142 152 152 142 154C130 152 122 138 122 122C122 110 126 100 130 91Z', LAMP) + K.p('M222 234H234C238 234 240 238 238 242L234 250H222Z', LAMP) + K.l(231, 250, 231, 266, NIGHT, 2) + K.poly([[220, 266], [242, 266], [248, 276], [214, 276]], NIGHT) + K.r(217, 276, 28, 36, LAMP) + K.p('M231 284C236 292 238 296 238 301A7 7 0 0 1 224 301C224 296 226 292 231 284Z', GOLD) + K.r(214, 312, 34, 7, NIGHT) +
  (l ? K.tt(24, 326, ['守灯人'], { size: 48, w: 700, face: 'song', fill: LAMP, track: .02 }) : K.tt(24, 262, ['The', 'Lamp', 'Keeper'], { size: 40, w: 700, face: 'old', fill: LAMP, lead: 40 })) + K.t(24, 376, ['Until 28 March', '演至3月28日'][l], { size: 10.5, face: F(l), fill: LAMP }), TAN);

/* ---------- the disc and the edge ---------- a light workshop sheet; near = slivers, far = room */
const shop = (l, near) => K.c(near ? 170 : 186, near ? (l ? 206 : 196) : 222, near ? 124 : 90, GOLD) + K.t(24, l ? 66 : 63, ['Make a Moon', '做一个月亮'][l], { size: 40, w: 700, face: F(l), fill: NIGHT }) + info(l, 24, 361, [[['A workshop for children', '儿童手工坊'][l], 700], [['Saturday 29 November, 10 am', '11月29日 周六 10:00'][l]]], NIGHT);

/* ---------- a wall of three ---------- */
const wall = l => { const s = .44, a = [[NIGHT, play(l)], [LAMP, storm(l)], [LAMP, shop(l)]]; return K.fig(480, 252, a.map(([bg, b], i) => K.sheet(24 + i * 150, 38, 300, 400, b, { bg, s })).join('')); };

/* ---------- for the questions ---------- */
const bandsPic = (a, b, wa, dir) => { const n = 5, p = 60, out = []; for (let i = 0; i < n; i++) out.push(dir ? K.r(0, i * p + (p - wa) / 2, 300, wa, a) : K.r(i * p + (p - wa) / 2, 0, wa, 300, a)); return sq(out.join(''), b); };
const bottle = (cx, w, d) => K.p(`M${cx - 13} 0H${cx + 13}V60C${cx + 13} 104 ${cx + w} 116 ${cx + w} 168V244C${cx + w} 256 ${cx + w - 10} 262 ${cx + w - 34} 268H${cx - w + 34}C${cx - w + 10} 262 ${cx - w} 256 ${cx - w} 244V168C${cx - w} 116 ${cx - 13} 104 ${cx - 13} 60Z`, d);
const bottles = (tint) => sq(K.r(0, 0, 300, 300, LAMP) + (tint ? K.r(76, 0, 148, 268, GOLD) : '') + bottle(76, 58, NIGHT) + bottle(224, 58, NIGHT) + K.r(0, 268, 300, 32, NIGHT), LAMP);
const spaced = dx => { const size = 108, xs = [0, 98.9, 162.5, 226.2]; return K.fig(396, 204, K.sheet(12, 12, 372, 180, ['m', 'o', 'o', 'n'].map((c, i) => K.t(33 + xs[i] + dx[i], 117, c, { size, w: 700, face: 'old', track: 0, fill: NIGHT })).join(''), { bg: LAMP })); };

LS.add({ id: 'figure', n: ['Figure and ground', '图与底'], pic: 'eye',
  sum: ['Before it reads, the eye splits the page into a thing and what lies behind it. Learn to design both.', '眼睛在阅读之前，先把页面分成一个东西和它背后的一片。学会同时设计这两者。'],
  plates: [
    { id: 'idea', k: 'idea', h: ['A thing, and what lies behind it', '一个东西，和它背后的一片'],
      p: [['The first thing the eye does with any page is to split it. One part becomes a thing with a shape and an edge: the figure. The rest becomes what lies behind it: the ground. This happens before you read, and you cannot switch it off.', '眼睛面对任何页面，做的第一件事是把它分开。一部分成为有形状、有边缘的东西，叫作图；其余部分成为它背后的一片，叫作底。这发生在阅读之前，你也没有办法关掉它。'],
        ['It can happen in layers. On this poster the moon is a figure on the night, and at the same time the ground for the fox. Switch the views to see each layer alone.', '这种划分可以一层一层进行。在这张海报上，月亮是夜色上的图，同时又是狐狸背后的底。切换下面的视图，单独看每一层。']],
      fig: { k: 'flip', states: [{ n: ['The poster', '海报'], key: 'all', svg: poster }, { n: ['Moon on night', '夜上的月'], key: 'moon', svg: l => taken(l, 1) }, { n: ['Fox on moon', '月上的狐'], key: 'fox', svg: l => taken(l, 2) }] } },
    { id: 'causes', k: 'how', h: ['Six reasons to become the figure', '成为图的六个理由'],
      p: [['Which part becomes the figure is not chance. Each plate here has two parts, and most people see the same one in front.', '哪一部分成为图，并不是碰运气。这里每一格都由两部分组成，而大多数人看到走在前面的是同一部分。'],
        ['A region tends to be the figure when it is small and enclosed, when its edge bulges outward, when it is symmetric, when it lies lower in the field, when it differs more strongly from its surroundings, and when it looks like something you know.', '一块区域如果面积小而且被包围，边缘向外鼓，左右对称，位置较低，与周围差别更大，或者像某种你认识的东西，就更容易成为图。'],
        ['These are tendencies, and they add up. The fox on the moon has almost all of them, so nobody has ever doubted which part is the fox.', '这些都是倾向，并且可以叠加。月亮上的狐狸几乎占全了，所以没有人会怀疑哪一部分是狐狸。']],
      fig: { k: 'svg', svg: causes } },
    { id: 'grow', k: 'how', h: ['The moment it turns over', '翻转的那一刻'],
      p: [['This is lantern paper for the theatre: light discs on night blue. While the discs are small there is no question what is in front. Let them grow. They touch when their diameter equals their spacing, and beyond that point the dark parts are cut into four-pointed stars.', '这是剧院用的灯笼纸：深蓝夜色上的浅色圆。圆还小的时候，谁在前面毫无疑问。让它们长大：当直径等于间距，圆与圆刚好相接；再大一些，深色部分就被切成一颗颗四角星。'],
        ['Nothing was added. The part that used to be ground became small and enclosed, so now it is the figure.', '什么都没有添加。原来的底变得又小又被包围，于是它成了图。']],
      fig: { k: 'slide', min: 30, max: 130, step: 2, start: 46, label: ['Diameter of the discs, as a part of their spacing', '圆的直径占间距的比例'], svg: v => lantern(v), unit: v => v + '%',
        read: (v, l) => { const s = Math.round(share(v / 100) * 100); return v < 70 ? [`Light covers ${s}% of the paper. Light discs on a dark ground.`, `浅色占纸面的${s}%。深色底上的浅色圆。`][l] : v <= 100 ? [`Light covers ${s}%. Discs and stars compete, and the paper starts to flicker.`, `浅色占${s}%。圆与星互相争抢，纸面开始闪动。`][l] : [`Light covers ${s}%. Dark stars on a light ground.`, `浅色占${s}%。浅色底上的深色星。`][l]; } } },
    { id: 'kinds', k: 'how', h: ['Stable, reversible, ambiguous', '稳定、可翻转、含混'],
      p: [['A stable relation has one reading: the fox is in front and stays there. Most work needs this, because the reader should not have to decide.', '稳定的关系只有一种读法：狐狸在前面，而且一直在前面。大多数设计需要这一种，因为不该让读者来做决定。'],
        ['A reversible relation has two good readings, and the eye can hold only one at a time. Look at the light and you see a cup. Look at the dark and two foxes face each other.', '可翻转的关系有两种都成立的读法，而眼睛一次只能抓住一种。看浅色，是一只杯子；看深色，是两只面对面的狐狸。'],
        ['An ambiguous relation has none. Dark and light cover the same area, neither encloses the other, and the eye wanders. It makes a pattern, not a picture.', '含混的关系没有确定的读法。深浅面积相等，谁也不包围谁，视线就四处游走。它能成为图案，却成不了画面。']],
      fig: { k: 'flip', states: [{ n: ['Stable', '稳定'], key: 's', svg: stable }, { n: ['Reversible', '可翻转'], key: 'r', svg: cup }, { n: ['Ambiguous', '含混'], key: 'a', svg: () => sq(maze(), LAMP) }] } },
    { id: 'letters', k: 'how', h: ['Letters are half made of ground', '字有一半是底做成的'],
      p: [['A letter is ink around a shape of paper. The enclosed shape is called the counter. Between two letters there is another shape, and between two lines a third. Designers of type draw these shapes with the same care as the strokes.', '一个字是围着一块纸面的墨。被围住的那块形状叫字怀，也叫字腔。两个字之间又有一块形状，两行之间还有一块。字体设计师画这些形状，和画笔画一样用心。'],
        ['Switch to the last view. The paper has been given a colour and the word has lost its ink, yet you can still read it: the spaces alone carry it. When they are even, a word looks calm. When one is too large, the word breaks there.', '切换到最后一个视图。纸面有了颜色，字失去了墨，你却照样能读：只靠空隙就撑起了这个词。空隙均匀，词看上去就平静；有一处过大，词就从那里断开。']],
      fig: { k: 'flip', states: [{ n: ['The ink', '墨'], key: 'ink', svg: l => letters(l, 0) }, { n: ['Ink and spaces', '墨与空隙'], key: 'both', svg: l => letters(l, 1) }, { n: ['Only the spaces', '只有空隙'], key: 'gold', svg: l => letters(l, 2) }] } },
    { id: 'marks', k: 'how', h: ['One contour, two things', '一条轮廓，两样东西'],
      p: [['A contour always has two sides. Usually only one of them is a thing. If the other side is drawn as a thing too, one line does the work of two, and the reader finds a second picture a moment after the first.', '一条轮廓总有两侧。通常只有一侧是东西。如果把另一侧也画成一样东西，一条线就干了两条线的活，读者看到第一个画面，片刻之后又发现第二个。'],
        ['Both readings must be about the subject: the curtain and the flame both belong to a shadow theatre. And one must come first. If both arrive at once, the mark is a puzzle. The delay of half a second is the wit.', '两种读法都要与主题有关：幕布和火苗都属于皮影剧院。而且必须有先后。两者同时出现，标志就成了谜语。那半秒钟的延迟，正是它的机智。']],
      fig: { k: 'svg', svg: marks } },
    { id: 'why', k: 'why', h: ['White space is not empty', '留白并不是空的'],
      p: [['Someone has asked for everything on this poster to be bigger. Every part grew, and the poster became weaker. Moon, fox and title now cover each other’s ground, nothing is small and enclosed any more, and the page has no start.', '有人要求把这张海报上的一切都放大。每一部分都变大了，海报却变弱了。月亮、狐狸和标题互相占掉了对方的底，再没有哪一块是小而被包围的，页面也就没有了起点。'],
        ['On the right the night is not left over. It is the part that makes the moon a moon. A figure is only as strong as the ground around it, so ground is something you spend, not something you save.', '右边的夜色不是剩下来的，正是它让月亮成为月亮。图有多强，取决于它周围的底，所以底是要舍得花的东西，不是要省下来的东西。']],
      fig: { k: 'duo', bad: l => sheetPic(full(l), NIGHT), good: poster } },
    { id: 'negative', k: 'measure', h: ['Look at the page in negative', '看页面的负片'],
      p: [['Two programme pages carry the same words and one disc. To judge the ground, stop looking at the things. Turn the page to its negative, or fill the empty part with one flat tone.', '两张节目单的文字相同，都有一个圆。要判断底，就别再盯着东西看。把页面变成负片，或者用一种颜色把空着的部分填满。'],
        ['Then ask three questions. How many separate pieces of ground are there? Is one of them clearly the largest? Could you name its shape, an L, a band, a tall column? On the right the ground is one clear shape. On the left it is a frame of leftovers, all about equally wide.', '然后问三个问题：底分成了几块？其中有没有一块明显最大？你能不能说出它的形状，比如L形、横带、竖条？右边的底是一个清楚的形状；左边的底只是一圈剩料，宽窄都差不多。']],
      fig: { k: 'flip', states: [{ n: ['The pages', '页面'], key: 'p', svg: l => pair(l, 'page') }, { n: ['Negative', '负片'], key: 'n', svg: l => pair(l, 'neg') }, { n: ['Ground only', '只看底'], key: 'g', svg: l => pair(l, 'ground') }, { n: ['Squint', '眯眼看'], key: 's', svg: l => pair(l, 'squint') }] } },
    { id: 'busy', k: 'break', h: ['When the ground will not stay behind', '底不肯待在后面'],
      p: [['An animal hides by breaking its own outline with patches that match what is behind it. Type on a photograph is camouflaged in the same way: where the picture has edges about as large as the strokes, the letters lose their contour.', '动物隐藏自己的办法，是用与背景相近的斑块打断自己的轮廓。照片上的文字也会这样被伪装起来：凡是画面里的边缘和笔画差不多大小，字就丢了轮廓。'],
        ['The words, their size and their colour are the same on both sheets. Only the ground under them differs. Before you add a shadow or a box, look for the quiet part of the picture. If there is none, choose another crop.', '两张上的文字、字号和颜色完全相同，不同的只是它们下面的底。先别急着加阴影或色块，先在画面里找安静的部分。如果没有，就换一种裁切。']],
      fig: { k: 'duo', bad: l => sheetPic(tour(l, l ? 168 : 170, 176)), good: l => sheetPic(tour(l, 24, 72)) } },
    { id: 'storm', k: 'break', h: ['Flicker on purpose', '故意让它闪动'],
      p: [['Equal bands of dark and light at full contrast have no figure, so the eye keeps starting again. Behind a text this is torture. As a picture of a storm it is exactly right. Painters of the 1960s built a whole movement on it: Bridget Riley’s black and white paintings, and the exhibition The Responsive Eye in New York in 1965.', '面积相等、对比最强的深浅条带没有图，眼睛便不断从头看起。放在文字后面，这是折磨；用来画一场风暴，却正合适。20世纪60年代的画家以此建立了一个流派：布里奇特·赖利的黑白绘画，以及1965年在纽约举办的展览“眼睛的反应”。'],
        ['Notice what the poster does not do. The title stands on a solid field of its own. The flicker is the subject, the words are kept out of it.', '注意这张海报没有做什么。标题站在一块属于自己的实色上。闪动是主题，文字被留在闪动之外。']],
      src: ['The picture is the game’s own, in the manner of Op Art.', '图为游戏自绘，采用欧普艺术的手法。'], fig: { k: 'svg', svg: l => sheetPic(storm(l)) } },
    { id: 'rubin', k: 'real', h: ['Copenhagen, 1915', '哥本哈根，1915年'],
      p: [['The Danish psychologist Edgar Rubin gave this subject its name. In a book of 1915 he studied drawings that turn over, the most famous being a vase between two faces, and described what changes when they do.', '丹麦心理学家埃德加·鲁宾为这个题目命了名。他在1915年的一部著作中研究了会翻转的图画，其中最有名的是两张脸之间的花瓶，并描述了翻转时究竟是什么在变。'],
        ['The line does not change, but its owner does. The figure takes the contour, looks nearer and looks like a thing. The ground loses its edge and seems to go on behind. Every designer’s decision about a page is a decision about who owns the contour.', '线没有变，它的主人变了。图拿走了轮廓，显得更近，也像一件东西；底失去了边缘，好像在后面继续延伸。设计师对页面所做的每个决定，都是在决定轮廓归谁。']],
      src: ['The ideas are from Edgar Rubin, Synsoplevede Figurer, Copenhagen, 1915. The drawing is the game’s own.', '观点出自埃德加·鲁宾《视觉经验中的图形》，哥本哈根，1915年。图为游戏自绘。'], fig: { k: 'flip', states: [{ n: ['See the cup', '看杯子'], key: 'cup', svg: l => rubin(l, 'cup') }, { n: ['See the foxes', '看狐狸'], key: 'fox', svg: l => rubin(l, 'fox') }] } },
    { id: 'beggar', k: 'real', h: ['The outline that is not there', '并不存在的轮廓'],
      p: [['In the 1890s two English painters, William Nicholson and James Pryde, made posters under the name the Beggarstaffs. They cut them from sheets of flat paper, and often gave part of a figure the same colour as the ground.', '19世纪90年代，两位英国画家威廉·尼科尔森和詹姆斯·普赖德以“贝格斯塔夫”之名制作海报。他们用平涂的色纸剪出画面，常常让人物的一部分与底同色。'],
        ['Look for the back of this man’s coat. It is not drawn. Where he meets the dark, figure and ground are one, and you complete him yourself. Losing the contour in one place makes the edges that remain, the hat, the face, the hand, much stronger.', '找一找这个人的后背。它没有画出来。在他与黑暗相接的地方，图和底合成了一片，是你自己把他补全的。轮廓在一处消失，留下来的边缘，帽子、脸和手，反而强烈得多。']],
      src: ['The method is that of the Beggarstaffs, England, 1890s. The picture is the game’s own, in that manner.', '手法来自英国的贝格斯塔夫，19世纪90年代。图为游戏自绘，仅采用其手法。'], fig: { k: 'svg', svg: keeper } },
    { id: 'miss', k: 'miss', h: ['Slivers', '细缝'],
      p: [['A large shape has been placed as large as it will go. It leaves thin strips of paper at the edge and under the title. A strip that thin is not ground any more, it is a small, enclosed, bright shape, and the eye goes to it first.', '一个大图形被放到了能放的最大尺寸，在页边和标题下面留下窄窄的纸条。这么窄的一条已经不再是底，而是一个又小又被包围的亮形，眼睛会先去看它。'],
        ['Either leave real room or let the shape cross the edge. Almost touching is the one position to avoid.', '要么留出真正的空间，要么让图形越过边缘。差一点就碰到，是唯一要避开的位置。']],
      list: [['Everything large, so nothing has a ground.', '什么都放大，结果什么都没有底。'], ['Type across the busiest part of a photograph.', '文字压在照片最杂乱的地方。'], ['Two shapes that almost touch.', '两个图形差一点碰到。'], ['A hidden second picture that has nothing to do with the subject.', '藏着的第二个画面与主题毫无关系。']],
      fig: { k: 'duo', bad: l => sheetPic(shop(l, 1)), good: l => sheetPic(shop(l)) } },
    { id: 'look', k: 'look', h: ['What to look for', '测验时看什么'],
      p: [['In the test you will say which part comes forward and why, find the shape the ground makes, and pick the quiet place for a line of type.', '测验会让你说出哪一部分走到前面以及原因，找出底形成的形状，并为一行字挑选安静的位置。']],
      list: [['Name the figure in one word. If you need two, the page has no start.', '用一个词说出图是什么。如果需要两个，页面就没有起点。'], ['Small, enclosed, convex, symmetric, low, strong in contrast, known: count the reasons.', '小、被包围、外凸、对称、位置低、对比强、认得出：数一数理由。'], ['Fill the ground with one tone. Is it one good shape or a frame of leftovers?', '用一种颜色填满底。它是一个好形状，还是一圈剩料？'], ['Near half and half at full contrast, expect flicker.', '面积接近一半对一半，对比又最强时，会出现闪动。'], ['Look for thin strips between things.', '找一找东西之间的细缝。']],
      fig: { k: 'svg', svg: wall } }
  ],
  cards: [
    { id: 'c1', at: 'causes', q: ['Dark and light cover about the same area here. Which part do most people see as columns standing in front?', '这里深色与浅色的面积差不多。大多数人会把哪一部分看成立在前面的柱子？'], a: 0, fig: () => sq(K.g(CAUSE.sym(), { s: 300 / P }), LAMP), opts: [['The dark parts', '深色部分'], ['The light parts', '浅色部分'], ['Neither, it stays undecided', '都不是，无法确定']],
      why: ['Each dark part is a mirror of itself: its left edge answers its right edge. The light parts have two edges that do not match. Symmetry makes the figure.', '每块深色都左右对称：左边缘与右边缘相互对应。浅色部分的两条边缘却对不上。对称使它成为图。'] },
    { id: 'c2', at: 'grow', make: R => { const sets = [[NIGHT, LAMP, ['dark', '深色']], [LAMP, NIGHT, ['light', '浅色']]], k = Math.floor(R() * 2), eq = R() < .28, w = eq ? 30 : [9, 12, 16, 19][Math.floor(R() * 4)], dir = R() < .5, wide = !eq && R() < .4, a = sets[k][0], b = sets[k][1], ww = wide ? 60 - w : w, dark = (k === 0) !== wide;
      return { fig: () => bandsPic(a, b, ww, dir), after: () => { const f = bandsPic(a, b, ww, dir), p = Math.round(w / 60 * 100); return { w: 336, h: 372, body: `<rect width="336" height="372" fill="${K.C.paper}"/>` + f.body + K.note(168, 350, p + '% : ' + (100 - p) + '%', { a: 'middle', size: 18, w: 700 }) }; }, a: eq ? 2 : dark ? 0 : 1,
        q: ['Look at the bands. Which reads as the figure?', '看这些条带。哪一种读作图？'], opts: [['The dark bands', '深色条带'], ['The light bands', '浅色条带'], ['Neither: the two are equal and compete', '都不是：两者相等，互相争抢']],
        why: eq ? ['Both cover exactly half. Nothing is smaller, so nothing comes forward, and the field flickers.', '两者各占一半。谁也不比谁小，于是谁都不走到前面，画面开始闪动。'] : ['The narrower bands come forward. The wider colour joins up behind them and becomes the ground, whether it is dark or light.', '较窄的条带走到前面。较宽的颜色在它们背后连成一片，成为底，不管它是深是浅。'] }; } },
    { id: 'c3', at: 'grow', q: ['The light discs have grown until they overlap. What reads as the figure now?', '浅色的圆已经大到互相重叠。现在读作图的是什么？'], fig: () => lantern(118), a: 1, opts: [['Light discs', '浅色的圆'], ['Dark stars', '深色的星'], ['The grid of lines', '线组成的网格']],
      why: ['The dark parts are now small and enclosed on all sides, and the light has joined into one field. What used to be ground is the figure.', '深色部分现在很小，四面都被包围，浅色则连成了一片。原来的底成了图。'] },
    { id: 'c4', at: 'kinds', q: ['In which picture can both the dark and the light be read as a thing?', '哪一幅里，深色和浅色都可以读成一样东西？'], a: 2, pics: [stable, () => lantern(46), cup], why: ['The light between the two foxes is a cup. The other two have a single stable reading: something small and enclosed on a plain field.', '两只狐狸之间的浅色是一只杯子。另外两幅只有一种稳定的读法：一片平整的底上，有小而被包围的东西。'] },
    { id: 'c5', at: 'letters', q: ['Compare the spaces inside the letters with the spaces between them. Which setting is even?', '比较字母里面的空隙和字母之间的空隙。哪一种排得均匀？'], a: 1, pics: [() => spaced([0, 15, 15, 15]), () => spaced([7, 7, 7, 7]), () => spaced([0, 0, 15, 15])],
      why: ['In the even setting no shape of paper stands out. In the other two one gap is much larger than the counters, and the word breaks there.', '均匀的那一种里，没有哪块纸面形状特别显眼。另外两种都有一处间隙比字怀大得多，词就从那里断开。'] },
    { id: 'c6', at: 'marks', q: ['Two dark bottles stand on a table. What has the ground between them been drawn as?', '桌上立着两只深色的瓶子。它们之间的底被画成了什么？'], fig: () => bottles(), after: () => bottles(true), a: 0, opts: [['A tall glass', '一只高脚杯'], ['A third bottle', '第三只瓶子'], ['A candle', '一支蜡烛']],
      why: ['The shoulders of the bottles are also the sides of a wide bowl, and their straight bodies leave a narrow stem. One contour draws both.', '瓶肩同时是宽大杯身的两侧，笔直的瓶身之间留下细细的杯脚。一条轮廓画出了两样东西。'] },
    { id: 'c7', at: 'why', q: ['Which poster gives the eye a clear place to start?', '哪一张海报给了眼睛明确的起点？'], a: 1, pics: [l => sheetPic(full(l), NIGHT), poster], why: ['One light shape stands on a wide dark ground and holds the fox. In the other the moon, the fox and the title are equally large and take each other’s ground.', '一块浅色立在宽阔的深色底上，托着狐狸。另一张里，月亮、狐狸和标题一样大，互相抢走了底。'] },
    { id: 'c8', at: 'negative', q: ['Here the pages are reduced to their ground. Which ground was designed, not left over?', '这里只留下了页面的底。哪一个底是设计出来的，而不是剩下来的？'], a: 0, pics: [pageOf('good', 'ground'), pageOf('weak', 'ground')], why: ['One large connected shape turns around the text and the disc, and you could draw it from memory. In the other page the ground is cut into strips of nearly the same width.', '一大块相连的形状绕过文字和圆，你凭记忆就能画出来。另一页的底被切成了宽度差不多的条。'] },
    { id: 'c9', at: 'busy', q: ['The title should be set in light letters. Which place gives it the best ground?', '标题要用浅色字。放在哪里，底最合适？'], fig: l => spots(l), after: l => spots(l, true), a: 0, opts: [['A', 'A'], ['B', 'B'], ['C', 'C']], why: ['At A the picture is one dark, even tone, so every letter keeps its contour. B lies across the lit windows, and C across the edge of a pale house.', 'A处的画面是一片均匀的深色，每个字都能保住轮廓。B压在亮着的窗户上，C跨过浅色房子的边缘。'] },
    { id: 'c10', at: 'storm', q: ['This field flickers. Which single change would calm it and give it a figure?', '这片画面在闪动。只改一处，怎样能让它平静下来，并且有图？'], fig: () => sq(waves(.5, 300, 300), LAMP), after: () => sq(waves(.18, 300, 300), LAMP), a: 2, opts: [['Turn the bands upright', '把条带改成竖向'], ['Make all bands wider by the same amount', '把所有条带同样加宽'], ['Make the dark bands much thinner than the light', '让深色条带比浅色细得多']],
      why: ['The trouble is the equal area. Thin dark lines on a wide light field are clearly figure and ground. Turning the bands or enlarging them all keeps the areas equal.', '问题出在面积相等。宽阔浅色上的细深色线，图与底就清楚了。转动或整体加宽，面积依旧相等。'], wrong: [['The direction changes, the areas do not: it still flickers.', '方向变了，面积没变：依然闪动。'], ['A larger pattern is slower, but dark and light are still equal.', '图案变大会慢一些，但深浅面积仍然相等。'], null] }
  ] });
})(globalThis);
