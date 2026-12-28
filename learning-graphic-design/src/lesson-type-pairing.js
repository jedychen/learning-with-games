/* Lesson: pairing typefaces. The specimen is one page of an invented magazine about salt, set again and again in other faces.
   The faces are the game's own embedded ones, named for what they are: Inter, Jost, Cabin, EB Garamond, Libre Baskerville, Bodoni Moda, Rokkitt, League Gothic.
   Every size is found by matching x-heights with K.alike, so no face looks larger than its partner unless that is the fault being shown.
   The specimen stays in Latin type in both languages; the notes are translated. Look: sea-salt white, blue-black ink, one cobalt. */
(function (root) {
'use strict';
const G = root.GD || require('./core.js'), K = root.KIT || require('./kit.js'), LS = root.LESSONS || require('./lessons.js');
/* ---------- colour ---------- ink on paper 15:1, cobalt on paper 6:1 */
const PAPER = K.ok(.985, .004, 230), DESK = K.ok(.915, .014, 240), INK = K.ok(.23, .035, 258), BLUE = K.ok(.48, .16, 258), MUTE = K.ok(.5, .02, 250), RULE = K.ok(.8, .015, 245), BAND = K.ok(.9, .045, 355), NOTE = K.C.note;
const r1 = v => Math.round(v * 10) / 10, sz = (f, z) => r1(K.alike(f, z));   /* the size at which a face looks as large as Inter at z */
const plate = (body, over = '') => K.fig(480, 400, K.sheet(18, 18, 444, 364, body, { bg: PAPER }) + over, { bg: DESK });
const half = (body, over = '') => K.fig(336, 436, K.sheet(18, 18, 300, 400, body, { bg: PAPER }) + over, { bg: DESK });
const small = (x, y, s, o = {}) => K.t(x, y, s, { size: 12, fill: MUTE, track: 0, ...o });
const lab = (x, y, s, o = {}) => K.t(x, y, s, { size: 12, w: 500, fill: NOTE, track: 0, ...o });
const NAME = { grot: 'Inter', geo: 'Jost', hum: 'Cabin', old: 'EB Garamond', trans: 'Libre Baskerville', didone: 'Bodoni Moda', slab: 'Rokkitt', cond: 'League Gothic', mono: 'IBM Plex Mono', script: 'Pinyon Script' };

/* ---------- the page ---------- 300 by 400, margin 24, six columns of 32 with gutters of 12: x = 24, 68, 112, 156, 200, 244. Data in columns 1 and 2, text in 3 to 6.
   P = { d: display, t: text, n: notes and figures }, each [face, weight]; hz, tz = the sizes Inter would have. */
const TONE = [K.ok(.36, .09, 255), K.ok(.96, .015, 220)];
const TEXT = 'Twice a day the sea comes in through the sluice and settles in the clay pans. By August the wind has taken most of it back. What stays is a crust as thin as frost, and it must be lifted before dark.';
const DATA = [['Depth', '2 cm'], ['Season', 'June to Sept.'], ['In the sea', '35 g a litre']];
const page = (P, o = {}) => { const C = o.col || {}, d = P.d, t = P.t, n = P.n || t, k = P.k || n, hz = sz(d[0], o.hz || 31), tz = sz(t[0], 9.8), nz = sz(n[0], 9), dt = { face: d[0], w: d[1], size: hz, fill: C.d || INK, track: d[2] == null ? -.02 : d[2] }, tt = { face: t[0], w: t[1] || 400, size: tz, fill: C.t || INK, track: 0 }, nt = { face: n[0], w: n[1] || 400, size: nz, fill: C.n || INK, track: 0 };
  return K.photo('sea', 0, 0, 300, 132, { tone: TONE, crop: [0, 60, 400, 176] }) + K.t(24, 156, 'Salt', { ...nt, face: k[0], size: sz(k[0], 9), w: Math.max(500, k[1] || 0), fill: C.n || BLUE }) + K.t(276, 156, '12', { ...nt, face: k[0], size: sz(k[0], 9), a: 'end', fill: C.n || BLUE }) + K.l(24, 162, 276, 162, INK, .6) +
    K.tt(d[0] === 'didone' ? 23 : 22.5, 202, ['White fields', 'at low tide'], { ...dt, lead: 34 }) +
    DATA.map(([a, b], i) => K.t(24, 268 + i * 39, a, { ...nt, fill: C.n || MUTE }) + K.t(24, 281 + i * 39, b, { ...nt, w: Math.max(500, n[1] || 0) })).join('') +
    K.para(112, 268, 164, TEXT, { ...tt, lead: 15.6 }) + (o.more || ''); };
const PAIR = {
  one: { d: ['grot', 700], t: ['grot', 400], n: ['grot', 400] },
  two: { d: ['grot', 700], t: ['old', 400], n: ['grot', 400] },
  twin: { d: ['trans', 700], t: ['old', 400], n: ['old', 400] },
  far: { d: ['grot', 700], t: ['old', 400], n: ['old', 400] },
  fashion: { d: ['didone', 400], t: ['grot', 400], n: ['grot', 400] },
  modern: { d: ['geo', 700], t: ['old', 400], n: ['geo', 400] },
  field: { d: ['slab', 700, -.01], t: ['hum', 400], n: ['hum', 400] },
  news: { d: ['cond', 400, 0], t: ['trans', 400], n: ['trans', 400] },
  three: { d: ['didone', 700], t: ['old', 400], n: ['grot', 400] },
  many: { d: ['didone', 700], t: ['trans', 400], n: ['geo', 400], k: ['slab', 600] }
};

/* ---------- three jobs ---------- */
const roles = l => { const z = sz('old', 12.5), n = ['display', 'text', 'data'], says = [['seen in a second', '一眼看到'], ['read for minutes', '连续阅读'], ['looked up', '随时查找']];
  const row = (y, i) => K.t(30, y, [['Display', 'Text', 'Data'], ['标题', '正文', '数据']][l][i], { size: 12, w: 600, fill: NOTE, track: 0 }) + small(30, y + 16, says[i][l]);
  return plate(K.t(147, 82, 'Low tide', { size: 60, w: 700, fill: INK, track: -.03 }) + row(66, 0) + K.l(30, 114, 414, 114, RULE, .8) +
    K.para(150, 146, 246, 'By August the wind has taken most of the water back. What stays is a crust as thin as frost, and it is lifted by hand.', { size: z, face: 'old', lead: 21, fill: INK, track: 0 }) + row(146, 1) + K.l(30, 234, 414, 234, RULE, .8) +
    [['Fine', '0.3 mm', '1.20'], ['Coarse', '2.5 mm', '0.90'], ['Flake', '6.0 mm', '3.40']].map((r, i) => r.map((s, j) => K.t([150, 324, 414][j], 266 + i * 24, s, { size: 12, w: j ? 400 : 600, a: j ? 'end' : 'start', fill: INK, track: 0, feat: "'tnum'" })).join('') + (i < 2 ? K.l(150, 274 + i * 24, 414, 274 + i * 24, RULE, .5) : '')).join('') + row(266, 2)); };

/* ---------- relatives ---------- a humanist sans and an old-style serif, x-heights equal */
const X = 56, kinRow = (l, y, f, w, s, o = {}) => K.t(o.x || 30, y, s, { size: r1(X / K.M(f).x), face: f, w, fill: o.fill || INK, track: -.01, op: o.op });
const band = (x0, x1, y) => K.r(x0, y - X, x1 - x0, X, BAND, { op: .75 }) + K.l(x0, y, x1, y, NOTE, .7) + K.l(x0, y - X, x1, y - X, NOTE, .7);
const relatives = l => plate(band(30, 290, 136) + band(30, 290, 278) + kinRow(l, 136, 'hum', 400, 'great') + kinRow(l, 278, 'old', 500, 'great') +
  K.tt(312, 90, ['Cabin'], { size: 12, w: 700, fill: INK, track: 0 }) + K.tt(312, 108, l ? ['人文主义', '无衬线体'] : ['a humanist', 'sans-serif'], { size: 12, lead: 17, fill: MUTE, track: 0 }) + K.t(312, 232, 'EB Garamond', { size: 12, w: 700, fill: INK, track: 0 }) + K.tt(312, 250, l ? ['旧式', '衬线体'] : ['an old-style', 'serif'], { size: 12, lead: 17, fill: MUTE, track: 0 }) +
  small(30, 344, ['Open a and e, the same rhythm of round and straight', '开放的 a 和 e，圆与直的节奏相同'][l]));

/* ---------- the scale of difference ---------- same, near, far */
const TRIO = [['grot', 700, 'grot', 400], ['grot', 700, 'hum', 700], ['didone', 400, 'grot', 700]];
const duoWord = (y, [a, wa, b, wb], z, x = 30) => { const A = sz(a, z), B = sz(b, z); const o = { size: A, face: a, w: wa, fill: INK, track: -.02 }; return K.t(x, y, 'Tide', o) + K.t(x + K.tw('Tide', o) + z * .24, y, 'table', { size: B, face: b, w: wb, fill: INK, track: -.02 }); };
const middle = l => plate(TRIO.map((p, i) => { const y = 88 + i * 116; return duoWord(y, p, 50) + K.t(306, y - 26, [['One family', 'Near twins', 'Opposites'], ['同一家族', '近似的两种', '相反的两种']][l][i], { size: 12, w: 700, fill: i === 1 ? K.C.no : INK, track: 0 }) +
  K.tt(306, y - 9, [[['concord:', 'one voice'], ['conflict: is this', 'a mistake?'], ['contrast:', 'two clear voices']], [['和谐：', '一种声音'], ['冲突：', '是不是用错了？'], ['对比：', '两种分明的声音']]][l][i], { size: 12, lead: 16, fill: MUTE, track: 0 }) + (i < 2 ? K.l(30, y + 36, 414, y + 36, RULE, .8) : ''); }).join(''));

/* ---------- the slider ---------- the serif grows until its x-height meets the sans */
const GOAL = Math.round(100 * K.M('grot').x / K.M('old').x);
const match = (v, l) => { const z = 42, s = z * v / 100, xh = z * K.M('grot').x, xo = s * K.M('old').x, y = 120, a = { size: z, w: 500, fill: INK, track: -.02 }, b = { size: r1(s), face: 'old', w: 500, fill: BLUE, track: -.01 }, w1 = K.tw('Lift the ', a), w2 = K.tw('salt', b);
  const g = { size: 12, w: 500, fill: INK, track: 0 }, x2 = 'Sea salt, coarse '; 
  return plate(K.r(30, y - xh, 384, xh, BAND, { op: .75 }) + K.t(28, y, 'Lift the', a) + K.t(28 + w1, y, 'salt', b) + K.t(28 + w1 + w2 + 11, y, 'early', a) + K.l(30, y, 414, y, NOTE, .7) + K.l(30, y - xh, 414, y - xh, NOTE, .7) + K.l(28 + w1 - 4, y - xo, 28 + w1 + w2 + 6, y - xo, BLUE, 1.2) +
    K.l(30, 156, 414, 156, RULE, .8) +
    K.t(30, 194, ['Sans-serif', '无衬线体'][l], { size: 12, w: 700, fill: INK, track: 0 }) + K.t(30, 226, r1(xh).toFixed(1), { size: 27, w: 500, fill: INK }) + small(30, 246, ['x-height', 'x字高'][l]) +
    K.t(128, 194, ['Serif', '衬线体'][l], { size: 12, w: 700, fill: BLUE, track: 0 }) + K.t(128, 226, r1(xo).toFixed(1), { size: 27, w: 500, fill: BLUE }) + small(128, 246, ['x-height', 'x字高'][l]) +
    K.t(226, 194, 'Before dusk', { size: 13, w: 600, fill: INK, track: 0 }) + K.para(226, 216, 190, 'The crust is lifted with a wooden rake, slowly, so that the clay beneath it stays where it is.', { size: r1(13 * v / 100), face: 'old', lead: 22, fill: INK, track: 0 }) +
    small(30, 334, ['Sizes: sans 42, serif ', '字号：无衬线体 42，衬线体 '][l] + r1(s))); };

/* ---------- what agrees and what differs ---------- the same two faces, one property at a time */
const agree = m => l => { const z = 78, X2 = z * K.M('grot').x, y = 164, A = { size: z, w: 500, fill: INK, track: -.02 }, B = { size: sz('old', z), face: 'old', w: 500, fill: BLUE, track: -.01 }, wa = K.tw('tides', A), wb = K.tw('tides', B), xb = 414 - wb;
  const box = (x, w) => m === 'x' ? K.r(x, y - X2, w, X2, BAND, { op: .75 }) + K.l(x, y, x + w, y, NOTE, .8) + K.l(x, y - X2, x + w, y - X2, NOTE, .8) : '';
  const says = { x: [['x-height', 'x字高'], ['must agree', '必须一致'], ['The lower-case letters stand equally tall, so neither voice is the louder.', '小写字母同样高，两种声音都不会过大，也不会过小。']], grey: [['Greyness', '灰度'], ['must agree', '必须一致'], ['At text size, both paragraphs make the same grey. No line jumps forward.', '在正文字号下，两段文字形成相同的灰。没有哪一行会突然跳出来。']], form: [['Structure', '结构'], ['must differ', '必须不同'], ['One has serifs and thick and thin strokes. The other has neither. Nobody can take one for the other.', '一种有衬线，笔画有粗有细；另一种两样都没有。谁也不会把它们认错。']] }[m];
  const body = 'The rake is wide and flat. It moves over the clay without cutting it, and the salt gathers in a low white ridge.';
  return plate((m === 'grey' ? K.g(K.para(30, 66, 180, body, { size: 15, fill: INK, lead: 23, track: 0 }) + K.para(234, 66, 180, body, { size: sz('old', 15), face: 'old', fill: INK, lead: 23, track: 0 }), {}) :
    box(27, wa + 4) + box(xb - 3, wb + 3) + K.t(27, y, 'tides', A) + K.t(xb, y, 'tides', B) + (m === 'form' ? K.c(xb + K.tw('t', B) + K.tw('i', B) / 2, y - 3, 15, 'none', { stroke: NOTE, sw: 1 }) + K.c(xb + K.tw('tid', B) + K.tw('e', B) * .42, y - X2 * .62, 15, 'none', { stroke: NOTE, sw: 1 }) + K.c(27 + K.tw('tid', A) + K.tw('e', A) * .45, y - X2 * .5, 15, 'none', { stroke: NOTE, sw: 1 }) + K.c(27 + K.tw('t', A) + K.tw('i', A) / 2, y - 3, 15, 'none', { stroke: NOTE, sw: 1 }) : '')) +
    K.l(30, 256, 414, 256, RULE, .8) + K.t(30, 286, says[0][l], { size: 18, w: 700, fill: INK, track: 0 }) + lab(30, 306, says[1][l]) + K.para(150, 285, 264, says[2][l], { size: 13, lead: 19, fill: INK, track: 0 })); };

/* ---------- the tests ---------- */
const TEST = 'When the wind drops, the water in the last pan turns pink and then grey. That is the evening to bring the rakes, because by morning the damp will have come back.';
const tests = m => l => { const f = m === 'blur' ? { style: 'filter:blur(2.6px)' } : {}, col = (x, face, z, w) => K.g(K.para(x, 104, 180, TEST, { size: z, face, w, fill: INK, lead: 23, track: 0 }), f);
  if (m === 'over') { const z = 118, y = 190, xh = z * K.M('grot').x; return plate(K.l(30, y, 414, y, NOTE, .8) + K.l(30, y - xh, 414, y - xh, NOTE, .8) + `<g style="mix-blend-mode:multiply">` + [...'nose'].map((c, i) => K.t(78 + i * 96, y, c, { size: z, w: 400, a: 'middle', fill: K.ok(.8, .09, 240), track: 0 }) + K.t(78 + i * 96, y, c, { size: sz('old', z), face: 'old', w: 400, a: 'middle', fill: K.ok(.72, .15, 20), track: 0, op: .8 })).join('') + '</g>' + K.l(30, 256, 414, 256, RULE, .8) +
      K.r(30, 280, 12, 12, K.ok(.8, .09, 240)) + small(50, 291, 'Inter') + K.r(110, 280, 12, 12, K.ok(.72, .15, 20)) + small(130, 291, 'EB Garamond') + small(30, 324, ['The tops meet on one line. The insides are where they differ.', '顶部落在同一条线上，不同之处在字母内部。'][l])); }
  return plate(K.t(30, 66, 'Inter', { size: 12, w: 700, fill: INK, track: 0 }) + K.t(234, 66, 'EB Garamond', { size: 12, w: 700, fill: INK, track: 0 }) + K.l(30, 76, 210, 76, INK, .8) + K.l(234, 76, 414, 76, INK, .8) + col(30, 'grot', 15, 400) + col(234, 'old', sz('old', 15), 400) + K.l(30, 298, 414, 298, RULE, .8) + small(30, 326, m === 'blur' ? ['Blurred: two blocks of nearly one grey. The pair holds.', '模糊之后：两块灰度几乎相同。这一对成立。'][l] : ['Sharp: at reading size, neither block looks larger.', '清晰时：在阅读字号下，两块文字看起来一样大。'][l])); };

/* ---------- the interview ---------- two voices */
const QA = [['Do you still rake by hand?', 'Every pan. A machine would cut into the clay, and clay heals slowly.'], ['When is it time?', 'When you can hear it. The crust ticks, very quietly, as it dries.'], ['And when it rains?', 'Then we begin again. The sea is still there in the morning.']];
const talk = two => () => half(K.t(24, 42, 'Salt', { size: 12, w: 600, fill: BLUE, track: 0 }) + K.t(276, 42, '14', { size: 12, w: 600, fill: BLUE, a: 'end', track: 0 }) + K.l(24, 50, 276, 50, INK, .6) + K.t(22.5, 98, 'The rake', { size: 40, w: 700, fill: INK, track: -.025 }) +
  QA.map(([q, a], i) => { const y = 138 + i * 82; return K.t(24, y, q, two ? { size: 12.5, w: 600, fill: INK, track: 0 } : { size: sz('old', 12.5), face: 'old', fill: INK, track: 0 }) + K.para(24, y + 19, 246, a, { size: sz('old', 12.5), face: 'old', lead: 19, fill: INK, track: 0 }); }).join(''));

/* ---------- the bill ---------- every line set to one width (K.fit), six faces, one frame. [words, face, weight, tracking, colour, set width] */
const BILL = [['BY ORDER OF THE HARBOUR MASTER', 'trans', 400, .06], ['SALT FAIR', 'cond', 400, 0, 1], ['& ROWING MATCH', 'slab', 800, 0], ['upon the old quay, for one day only', 'old', 500, 0], ['SATURDAY', 'didone', 800, 0, 1], ['THE TWELFTH OF AUGUST', 'grot', 800, 0], ['A BRASS BAND', 'cond', 400, .02], ['Fifty barrels of the new white salt', 'didone', 500, 0], ['BREAD, BUTTER & RADISHES FREE', 'slab', 600, .02]];
const billRows = (w, gap) => { let y = 0; return BILL.map(([s, f, wt, tr, c]) => { const o = { face: f, w: wt, track: tr }, z = K.fit(s, w + tr * 14, o), low = /[a-z]/.test(s), up = (low && f === 'old' ? K.M(f).asc : K.M(f).cap) * z, base = y + up; y = base + gap + (low ? K.M(f).desc * z * .7 : 0); return { s, f, wt, tr, c, z, base, up }; }); };
const RED = K.ok(.53, .18, 32), CREAM = K.ok(.955, .025, 85);
const bill = (frame, l) => { const W = 240, rows = billRows(W, 13), H = rows[rows.length - 1].base, y0 = 200 - H / 2;
  return K.fig(336, 436, K.sheet(18, 18, 300, 400, K.r(12, 12, 276, 376, 'none', { stroke: INK, sw: 2 }) + K.r(17, 17, 266, 366, 'none', { stroke: INK, sw: .6 }) + rows.map(r => K.t(30, y0 + r.base, r.s, { size: Math.round(r.z * 100) / 100, face: r.f, w: r.wt, track: r.tr, fill: r.c ? RED : INK, len: W })).join('') +
    (frame ? K.l(30, 6, 30, 394, NOTE, 1) + K.l(270, 6, 270, 394, NOTE, 1) + rows.slice(0, -1).map((r, i) => K.r(30, y0 + r.base, W, rows[i + 1].base - rows[i + 1].up - r.base, NOTE, { op: .16 })).join('') : ''), { bg: CREAM }), { bg: DESK }); };
/* four letters, four faces, four equal fields: in the manner of the New York studios of the 1960s */
const tiles = l => { const C = [[K.ok(.82, .14, 85), INK], [K.ok(.62, .17, 35), CREAM], [K.ok(.5, .09, 200), CREAM], [CREAM, K.ok(.5, .16, 25)]], F = [['S', 'didone', 900], ['A', 'slab', 800], ['L', 'geo', 800], ['T', 'trans', 700]], c = 126;
  return K.fig(336, 436, K.sheet(18, 18, 300, 400, F.map(([s, f, w], i) => { const x = 24 + (i % 2) * c, y = 24 + (i > 1 ? c : 0); return K.r(x, y, c, c, C[i][0]) + K.t(x + c / 2, y + c / 2 + 45, s, { size: r1(90 / K.M(f).cap), face: f, w, a: 'middle', fill: C[i][1], track: 0 }); }).join('') +
    K.l(24, 300, 276, 300, INK, 2) + K.t(24, 328, 'Four things to do with a pinch', { size: 16.4, w: 700, fill: INK, track: -.01 }) + K.tt(24, 352, ['Scatter, Age, Lick, Taste.', 'A supper on the quay, 12 August'], { size: 12, lead: 18, fill: INK, track: 0 }), { bg: K.ok(.94, .03, 85) }), { bg: DESK }); };

/* ---------- one skeleton, three dresses ---------- drawn with strokes: h, u, l, l. x-height 110, ascender 180, stroke 24 */
const SK = (() => { const X0 = 110, A = 180, st = d => K.p(d, 'none', { stroke: '@', sw: 24, cap: 'butt' }), h = x => `M${x + 12} 0V${-A}M${x + 12} -56C${x + 12} -84 ${x + 28} -98 ${x + 50} -98C${x + 74} -98 ${x + 86} -84 ${x + 86} -58V0`, u = x => `M${x + 86} 0V${-X0}M${x + 86} -54C${x + 86} -26 ${x + 70} -12 ${x + 48} -12C${x + 24} -12 ${x + 12} -26 ${x + 12} -52V${-X0}`, li = x => `M${x + 12} 0V${-A}`;
  const pos = [0, 138, 276, 340], bones = [h(pos[0]), u(pos[1]), li(pos[2]), li(pos[3])], foot = (cx, a, b) => K.r(cx - a, -14, a + b, 14, '@'), head = (cx, y) => K.r(cx - 26, y, 26, 14, '@');
  const top = head(pos[0] + 12, -A) + head(pos[1] + 12, -X0) + head(pos[1] + 86, -X0) + head(pos[2] + 12, -A) + head(pos[3] + 12, -A), feet = foot(pos[0] + 12, 26, 26) + foot(pos[0] + 86, 24, 26) + foot(pos[1] + 86, 0, 27) + foot(pos[2] + 12, 26, 26) + foot(pos[3] + 12, 26, 26);
  return { sans: bones.map(st).join(''), top, feet, line: bones.map(d => K.p(d, 'none', { stroke: '@', sw: 1.4 })).join('') }; })();
const ink = (s, c) => s.replace(/@/g, c);
const kin = m => l => { const y = 232, g = s => K.g(s, { x: 40, y }), x = { sans: ink(SK.sans, INK), mix: ink(SK.sans + SK.top, INK), serif: ink(SK.sans + SK.top + SK.feet, INK), bones: ink(SK.sans + SK.top + SK.feet, K.ok(.87, .025, 250)) + ink(SK.line, NOTE) }[m];
  const says = { sans: ['No serifs', '没有衬线'], mix: ['Serifs only at the top of the stems', '只在竖画顶端加衬线'], serif: ['Serifs at the top and at the foot', '顶端和脚部都有衬线'], bones: ['One centre line carries all three', '三者共用同一条中心线'] }[m];
  return plate(K.l(24, y, 420, y, NOTE, .7) + K.l(24, y - 110, 420, y - 110, NOTE, .7) + g(x) + K.l(30, 276, 414, 276, RULE, .8) + K.t(30, 308, says[l], { size: 18, w: 700, fill: INK, track: 0 }) + small(30, 330, ['Same x-height, same widths, same spacing', '相同的x字高、字宽和字距'][l])); };

/* ---------- the same habit in Chinese ---------- */
const hanzi = l => plate(K.t(30, 88, '盐田的傍晚', { size: 40, face: 'hei', w: 700, fill: INK, track: 0 }) + lab(330, 80, ['Hei: heading', '标题：黑体'][l]) + K.l(30, 114, 414, 114, RULE, .8) +
  K.tt(30, 148, ['风停以后，最后一块盐田里的水', '先变成粉色，再变成灰色。这样', '的傍晚，就该去取木耙了。'], { size: 18, face: 'song', lead: 30, fill: INK, track: 0 }) + lab(330, 148, ['Song: text', '正文：宋体'][l]) + K.l(30, 236, 414, 236, RULE, .8) +
  K.tt(66, 274, ['“盐会自己告诉你，', '什么时候该收。”'], { size: 18, face: 'kai', lead: 30, fill: BLUE, track: 0 }) + lab(330, 274, ['Kai: quotation', '引文：楷体'][l]) + small(30, 344, ['The neighbours in Latin type: a sans, a serif, an italic', '与之对应的西文：无衬线体、衬线体、意大利体'][l]));

/* ---------- small pictures for the questions ---------- */
const chip = (w, h, body) => K.fig(w + 20, h + 20, K.sheet(10, 10, w, h, body, { bg: PAPER }), { bg: DESK });
const head = (f, w) => chip(220, 230, K.tt(20, f === 'cond' ? 62 : 56, ['Low tide', 'at noon'], { size: sz(f, f === 'cond' ? 44 : 32), face: f, w, lead: f === 'cond' ? 42 : 36, fill: INK, track: f === 'cond' ? 0 : -.02 }) + K.para(20, 134, 184, 'By August the wind has taken most of the water back. What stays is a crust as thin as frost.', { size: sz('old', 12.5), face: 'old', lead: 20, fill: INK, track: 0 }));
const mixed = v => { const a = { size: 33, w: 500, fill: INK, track: -.02 }, b = { size: r1(33 * v / 100), face: 'old', w: 500, fill: INK, track: -.01 }, wa = K.tw('sea', a), t = wa + 12 + K.tw('water', b), x = 120 - t / 2; return chip(240, 130, K.t(x, 78, 'sea', a) + K.t(x + wa + 12, 78, 'water', b)); };
const measured = (a, b, xa, xb, l) => { const z = 100, y = 146, one = (x, f, n, c) => { const h = z * K.M(f).x, w = K.tw('ox', { size: z, face: f, w: 500, track: 0 }); return K.t(x, y, 'ox', { size: z, face: f, w: 500, fill: INK, track: 0 }) + K.guide(x - 8, y - h, x + w + 14, y - h) + K.l(x - 8, y, x + w + 14, y, NOTE, .6) + K.l(x + w + 8, y, x + w + 8, y - h, NOTE, 1.2) + K.t(x, y + 46, NAME[f], { size: 14, w: 600, fill: INK, track: 0 }) + K.t(x, y + 70, ['x-height ', 'x字高 '][l] + n, { size: 14, w: 500, fill: NOTE, track: 0 }); };
  return K.fig(480, 290, K.sheet(18, 18, 444, 254, one(32, a, xa) + one(250, b, xb) + small(32, 44, ['Both at size 100', '字号都是 100'][l], { size: 14 }), { bg: PAPER }), { bg: DESK }); };
const blurred = (w, k) => { const t = 'When the wind drops the water turns pink and then grey. Bring the rakes.', b = (y, o) => K.para(20, y, 190, t, { fill: INK, lead: 19, track: 0, ...o }); return chip(226, 210, K.g(b(42, { size: 13, w }) + b(136, { size: r1(13 * k), face: 'old' }), { style: 'filter:blur(2.2px)' })); };
const story = () => half(K.t(150, 92, 'The Rake', { size: 40, face: 'old', a: 'middle', fill: INK, track: -.01 }) + K.tt(150, 124, ['in which a stranger learns', 'to wait for the evening'], { size: 15, face: 'old', it: 1, a: 'middle', lead: 20, fill: INK, track: 0 }) +
  K.para(42, 186, 216, 'She came in the third week of July, when the pans were still wet and nobody had time to talk. My uncle gave her a rake that was taller than she was. “Hold it,” he said, “and do nothing.” So she stood there until the light went, and she held it, and by then she had begun to hear the crust.', { size: 13, face: 'old', lead: 20, align: 'j', fill: INK, track: 0 }));
const twoDress = lines => { const s = .74, x = 68, g = (y, b) => K.g(ink(b, INK), { x, y, s }); return plate(g(164, SK.sans) + g(334, SK.sans + SK.top + SK.feet) + (lines ? [12, 86, 150, 224, 288, 352].map(v => K.guide(x + v * s, 14, x + v * s, 350)).join('') + [164, 334].map(y => K.l(40, y, 404, y, NOTE, .7) + K.l(40, y - 110 * s, 404, y - 110 * s, NOTE, .7)).join('') : '')); };
const FAM3 = { d: BLUE, t: K.ok(.52, .17, 30), n: K.ok(.48, .1, 155) };
const pairPic = p => K.fig(480, 220, K.sheet(18, 18, 444, 184, duoWord(116, p, 64, 38), { bg: PAPER }), { bg: DESK });

LS.add({ id: 'pairing', pic: 'ab', n: ['Pairing typefaces', '字体搭配'], sum: ['One family is usually enough. When a page needs a second voice, choose a relative or a clear opposite, and match their size by eye.', '多数时候一个字体家族就够了。页面需要第二种声音时，选亲近的，或选截然相反的，并按视觉大小把两者调齐。'],
  plates: [
    { id: 'one', k: 'idea', h: ['Start with one', '先只用一种'],
      p: [['Most pages need one typeface family. Its weights and sizes already give you a heading, a text and a note.', '多数页面只需要一个字体家族。它的字重和字号已经足够区分标题、正文和注释。'],
        ['Add a second family when a second job appears: long text beside short facts, or one speaker beside another. The second face is there to say “this is a different kind of thing”. If you cannot name the job, leave it out.', '当页面出现第二种任务时，再加第二种字体：例如长篇正文旁边有简短的数据，或者有两个人在说话。第二种字体的作用是告诉读者“这是另一类内容”。说不出它的任务，就不要加。'],
        ['Switch between the two pages. Only the running text changes, and with it the way the page speaks.', '切换这两个页面。改变的只有正文，页面说话的语气也随之改变。']],
      fig: { k: 'flip', states: [{ n: ['One family', '一个家族'], svg: () => half(page(PAIR.one)) }, { n: ['Two families', '两个家族'], svg: () => half(page(PAIR.two)) }] } },
    { id: 'roles', k: 'how', h: ['Three jobs for type', '字体的三种任务'],
      p: [['Display type is seen in a second: it may be loud, tight and full of character. Text type is read for minutes: it must be even and must not call attention to itself. Data type is looked up: its figures should be equally wide, so that columns line up.', '标题字一眼就要看到：可以醒目、紧凑、有个性。正文字要连续阅读几分钟：必须均匀，不能抢注意力。数据字供人查找：数字应当等宽，这样各列才能对齐。'],
        ['Choose the text face first, because the reader spends the most time with it. Then find a partner for the other two jobs. Here one sans-serif does both.', '先选正文字体，因为读者与它相处的时间最长。然后再为另外两种任务找搭档。这里由同一种无衬线体承担两者。']],
      fig: { k: 'svg', svg: roles } },
    { id: 'kin', k: 'how', h: ['Safe way one: relatives', '稳妥的做法之一：亲近的'],
      p: [['Two faces are relatives when the same idea lies under both. These two come from writing with a broad pen: open curves in a and e, a small difference between wide and narrow letters. Faces from one period, or made with one tool, often understand each other.', '当两种字体背后是同一种构想时，它们就是亲近的。这两种都来自宽头笔的书写：a 和 e 的弧线开放，宽字母与窄字母的差别不大。来自同一时期，或出自同一种书写工具的字体，往往合得来。'],
        ['One wears serifs, the other does not. That is enough for the reader to tell them apart, and the shared bones keep the page calm.', '一种有衬线，另一种没有。读者凭这一点就能分清它们，而共同的骨架让页面保持平静。'],
        ['The pink band is the x-height, the height of the small letters. Here it is the same for both.', '粉色带是x字高，也就是小写字母的高度。这里两者相同。']],
      fig: { k: 'svg', svg: relatives } },
    { id: 'far', k: 'how', h: ['Safe way two: opposites', '稳妥的做法之二：相反的'],
      p: [['The other safe choice is a face that differs plainly: a bold sans-serif over a book serif. The eye sees the difference at once and understands it as two jobs.', '另一种稳妥的选择是差别明显的字体：粗的无衬线体配书籍衬线体。眼睛立刻看出不同，并把它理解为两种任务。'],
        ['On the left the heading is also a serif, but another serif: Libre Baskerville over EB Garamond. Is it the same face made bold, or not? The reader cannot say, and the page looks slightly wrong without showing why.', '左边的标题也是衬线体，却是另一种衬线体：Libre Baskerville 配 EB Garamond。它是同一种字体的粗体吗？读者说不清，页面看上去有点不对，却找不出原因。']],
      fig: { k: 'duo', bad: () => half(page(PAIR.twin)), good: () => half(page(PAIR.far)) } },
    { id: 'middle', k: 'why', h: ['Why the middle fails', '为什么中间地带会失败'],
      p: [['The eye reads a difference as a message. No difference: one voice. A large difference: two voices. A small difference is noticed but has no meaning, so it reads as an accident, like two nearly equal greys or two nearly aligned edges.', '眼睛把差别当作信息来读。没有差别，是一种声音；差别很大，是两种声音。差别很小时，会被注意到却没有意义，于是像是失误，就像两块几乎相同的灰，或两条几乎对齐的边。'],
        ['Robin Williams gave these three cases names that are easy to keep: concord, conflict and contrast.', '罗宾·威廉姆斯给这三种情况起了好记的名字：和谐、冲突、对比。']],
      src: ['The three names are from Robin Williams, The Non-Designer’s Design Book, 1994.', '三个名称出自罗宾·威廉姆斯《写给大家看的设计书》，1994年。'], fig: { k: 'svg', svg: middle } },
    { id: 'match', k: 'how', h: ['Match the size by eye, not by number', '按视觉大小调齐，不按数字'],
      p: [['Two faces at the same size are rarely equally large. The size measures the whole body of the type; the eye measures the small letters. EB Garamond has a small x-height, so beside Inter it looks a size too small.', '两种字体设成相同字号，看上去很少一样大。字号量的是整个字身，眼睛量的是小写字母。EB Garamond 的x字高较小，放在 Inter 旁边就像小了一号。'],
        ['Drag the slider until the blue line meets the top of the pink band.', '拖动滑块，直到蓝线碰到粉色带的上沿。'],
        ['The number is a simple division: the x-height of the first face by the x-height of the second. Here 55 ÷ 41 gives about 135%.', '这个数字是一次简单的除法：第一种字体的x字高除以第二种的x字高。这里 55 ÷ 41，约为 135%。']],
      fig: { k: 'slide', min: 100, max: 160, step: 5, start: 100, label: ['Size of the serif', '衬线体的字号'], unit: v => v + '%', svg: match, read: (v, l) => v < GOAL - 7 ? [false, ['The serif looks a size too small.', '衬线体看上去小了一号。'][l]] : v > GOAL + 7 ? [false, ['The serif now shouts over the sans.', '衬线体现在盖过了无衬线体。'][l]] : [true, ['The x-heights meet. The line reads as one size.', 'x字高对齐了，这一行读起来是同一种大小。'][l]] } },
    { id: 'four', k: 'how', h: ['One page, four pairs', '同一页，四种搭配'],
      p: [['Nothing changes here but the two faces. Photograph, sizes to the eye, lines and margins stay.', '这里改变的只有两种字体。照片、视觉大小、行距和边距都保持不变。']],
      list: [['Modern serif and neo-grotesque: thin strokes against plain ones. Cool, expensive.', '现代衬线体配新怪诞体：纤细对朴素。冷静、昂贵。'], ['Geometric sans and old-style serif: circles above a book page. Clear, cultured.', '几何无衬线体配旧式衬线体：圆形压在书页之上。清楚、有文化感。'], ['Slab serif and humanist sans: strong and friendly. Outdoors, practical.', '粗衬线体配人文主义无衬线体：结实而亲切。户外、实用。'], ['Condensed sans and transitional serif: a loud line above serious text. News.', '窄无衬线体配过渡衬线体：响亮的标题配严肃的正文。新闻。']],
      fig: { k: 'flip', states: [{ n: ['Fashion', '时尚'], svg: () => half(page(PAIR.fashion)) }, { n: ['Culture', '文化'], svg: () => half(page(PAIR.modern)) }, { n: ['Outdoors', '户外'], svg: () => half(page(PAIR.field)) }, { n: ['News', '新闻'], svg: () => half(page(PAIR.news, { hz: 42 })) }] } },
    { id: 'voices', k: 'why', h: ['A second voice for a second speaker', '第二个说话的人，第二种声音'],
      p: [['An interview shows best what a second face is for. On the left every line looks alike, and the reader must work out who is speaking. On the right the questions have their own face, and the eye finds them without reading.', '访谈最能说明第二种字体的用处。左边每一行都一样，读者得自己判断是谁在说话。右边的提问有自己的字体，眼睛不用读就能找到。'],
        ['The rule was learned by the second question. It holds only as long as the sans never does anything else: one face, one job.', '读到第二个问题，规则就学会了。前提是无衬线体不再承担别的任务：一种字体，一项任务。']],
      fig: { k: 'duo', bad: talk(false), good: talk(true) } },
    { id: 'hanzi', k: 'how', h: ['Chinese pages do the same', '中文页面也是如此'],
      p: [['Chinese books have a settled set of partners: Hei for headings, Song for the text, Kai for quotations and voices. The three differ in structure and share one square, so they can stand side by side at one size.', '中文书籍有一套固定的搭档：标题用黑体，正文用宋体，引文和人物的声音用楷体。三者结构不同，却共用同一个方格，因此可以用相同字号并排。'],
        ['When Latin words appear among the characters, pair by structure: a sans beside Hei, a serif beside Song.', '汉字中间出现西文时，按结构搭配：黑体旁边用无衬线体，宋体旁边用衬线体。']],
      fig: { k: 'svg', svg: hanzi } },
    { id: 'tests', k: 'measure', h: ['Three tests for a pair', '检验搭配的三种方法'],
      p: [['Set both faces in the same paragraph width at the size you will use. Then lay one over the other: the tops of the small letters should meet on one line.', '把两种字体按实际使用的字号排成同样宽的段落。然后把一种叠在另一种上面：小写字母的顶部应当落在同一条线上。'],
        ['Last, squint or step back until the words dissolve. Two good partners make two blocks of one grey. If one block is darker, change its weight or its size, or look for another partner.', '最后眯起眼睛，或者退后几步，直到文字化开。好的搭档会形成两块相同的灰。如果其中一块更深，就调整它的字重或字号，或者另找搭档。']],
      fig: { k: 'flip', states: [{ n: ['Side by side', '并排'], svg: tests('side') }, { n: ['Overlay', '重叠'], svg: tests('over') }, { n: ['Blur', '模糊'], svg: tests('blur') }] } },
    { id: 'bill', k: 'break', h: ['Many faces, one strict frame', '字体很多，框架很严'],
      p: [['Printers of the nineteenth century set bills with a new face on almost every line. This one uses six, and it holds, because the frame is strict: every line is set to one width, every gap is equal, everything hangs on one axis. Switch the frame on to see it.', '十九世纪的印刷工人排告示时，几乎每一行都换一种字体。这一张用了六种，却依然成立，因为框架很严：每一行都排成同样的宽度，每个间隙都相等，一切都挂在同一条轴线上。打开框架就能看到。'],
        ['In the 1950s and 60s the Push Pin Studios in New York brought old and odd letters back on purpose, against the plain style of the time. The rule is the same: when the letters are free, the form must be firm.', '二十世纪五六十年代，纽约的图钉工作室有意重新启用古旧和奇特的字母，与当时朴素的风格相对。道理是一样的：字母越自由，形式就越要牢固。']],
      src: ['Push Pin Studios was founded in New York in 1954 by Seymour Chwast, Milton Glaser and Edward Sorel. The pictures are the game’s own, in the manner of both.', '图钉工作室1954年由西摩·切瓦斯特、米尔顿·格拉泽和爱德华·索雷尔创办于纽约。图为游戏自绘，仅采用两者的手法。'],
      fig: { k: 'flip', states: [{ n: ['The bill', '告示'], svg: l => bill(false, l) }, { n: ['Its frame', '它的框架'], svg: l => bill(true, l) }, { n: ['Four letters', '四个字母'], svg: tiles }] } },
    { id: 'super', k: 'real', h: ['Families built to be paired', '为搭配而生的家族'],
      p: [['Some designers solved the problem at the root: they drew a sans and a serif on one skeleton. In the 1930s Jan van Krimpen planned his Romulus as such a large family. Martin Majoor drew Scala in 1990 and Scala Sans in 1993 from the same bones. Lucas de Groot’s Thesis, of 1994, has a sans, a serif and a mix between them.', '有些设计师从根上解决了这个问题：在同一副骨架上画出无衬线体和衬线体。二十世纪三十年代，扬·范克林彭就把 Romulus 规划成这样的大家族。马丁·马约尔用同一副骨架画出了1990年的 Scala 和1993年的 Scala Sans。卢卡斯·德格罗特1994年的 Thesis 则有无衬线体、衬线体，以及介于两者之间的混合体。'],
        ['Such a superfamily is the safest pair of all.', '这样的超级家族是最稳妥的搭配。']],
      src: ['The letters here are the game’s own, drawn to show the principle. They are not taken from any of these typefaces.', '图中的字母为游戏自绘，用来说明原理，并非取自上述任何一种字体。'],
      fig: { k: 'flip', states: [{ n: ['Sans', '无衬线'], svg: kin('sans') }, { n: ['Mix', '混合'], svg: kin('mix') }, { n: ['Serif', '衬线'], svg: kin('serif') }, { n: ['The skeleton', '骨架'], svg: kin('bones') }] } },
    { id: 'miss', k: 'miss', h: ['A face for every part', '每个部分一种字体'],
      p: [['The left page has four families, each good in itself. Together they cancel out: the reader cannot learn a rule from them.', '左边的页面有四个家族，每一个单独看都不错。放在一起却互相抵消：读者无法从中学到任何规则。']],
      list: [['A third family where a weight or an italic would do.', '用一种字重或意大利体就能解决，却加了第三个家族。'], ['Two faces that are nearly the same.', '两种字体几乎一样。'], ['Equal numbers, unequal looks: the partner set at the same size without checking the x-height.', '数字相同，看上去却不同：没有检查x字高，就给搭档设了同样的字号。'], ['The second face does three different jobs, so it means nothing.', '第二种字体承担三种不同的任务，于是什么也不表示。']],
      fig: { k: 'duo', bad: () => half(page(PAIR.many)), good: () => half(page(PAIR.two)) } },
    { id: 'look', k: 'look', h: ['What to look for', '测验时看什么'],
      p: [['In the test you will judge pairs, count families, match sizes and say what a second face is for. The picture sums it up: two things must agree, one must differ.', '测验会让你判断搭配、数出家族、调齐大小，并说出第二种字体的用处。图中是总结：两项必须一致，一项必须不同。']],
      list: [['Is a second face needed at all? Name its job.', '真的需要第二种字体吗？说出它的任务。'], ['Same or clearly different. Beware of nearly.', '要么相同，要么明显不同。当心“差不多”。'], ['Compare the small letters, not the sizes.', '比较小写字母，不要比较字号。'], ['Divide one x-height by the other to find the percentage.', '用一个x字高除以另一个，就得到百分比。'], ['Many faces need one strict frame.', '字体很多时，需要一个严格的框架。']],
      fig: { k: 'flip', states: [{ n: ['x-height', 'x字高'], svg: agree('x') }, { n: ['Greyness', '灰度'], svg: agree('grey') }, { n: ['Structure', '结构'], svg: agree('form') }] } }
  ],
  cards: [
    { id: 'c1', at: 'middle', q: ['The text below each heading is an old-style serif. Which heading looks like an accident beside it?', '每个标题下面的正文都是旧式衬线体。哪一个标题放在一起像是失误？'], a: 1,
      pics: [['grot', 700], ['trans', 700], ['cond', 400]].map(([f, w]) => () => head(f, w)),
      why: ['It is a serif too, but another one: wider, stiffer, with a larger x-height. Close and not the same, so the difference carries no meaning. The two sans headings differ plainly.', '它也是衬线体，却是另一种：更宽、更硬，x字高更大。相近却不相同，这种差别没有意义。另外两个无衬线标题则差别分明。'] },
    { id: 'c2', at: 'match', q: ['In which line do the two faces look equally large?', '哪一行里的两种字体看上去一样大？'], a: 1, pics: [100, 135, 172].map(v => () => mixed(v)),
      why: ['The small letters of both words end on one line. In the other two lines the serif word is clearly shorter or clearly taller than its neighbour.', '两个词的小写字母顶部落在同一条线上。另外两行里，衬线体的词明显偏矮或偏高。'] },
    { id: 'c3', at: 'match', make: R => { const P = [['grot', 'old'], ['grot', 'geo'], ['trans', 'old'], ['trans', 'geo'], ['grot', 'slab'], ['hum', 'old'], ['trans', 'didone']], [a, b] = P[Math.floor(R() * P.length)], xa = Math.round(K.M(a).x * 100), xb = Math.round(K.M(b).x * 100), v = Math.round(100 * xa / xb), z = v < 125 ? 150 : 175;
      return { q: ['Both words are set at size 100. How large must the second be set to match the first?', '两个词的字号都是100。第二个词要设成多大，才能与第一个一样大？'], fig: l => measured(a, b, xa, xb, l), opts: [[String(v), String(v)], [String(Math.round(100 * xb / xa)), String(Math.round(100 * xb / xa))], [String(z), String(z)]], a: 0,
        why: [`Divide the x-heights: ${xa} ÷ ${xb} is about ${(v / 100).toFixed(2)}, so the second word needs size ${v}.`, `用x字高相除：${xa} ÷ ${xb} 约等于 ${(v / 100).toFixed(2)}，所以第二个词需要字号 ${v}。`], wrong: [null, ['That divides the wrong way round. The second word is the smaller one, so it must grow.', '除反了。第二个词看上去更小，所以它应当放大。'], ['That is too much: its small letters would now stand taller than those of the first.', '放得太大了：它的小写字母会高过第一个词。']] }; } },
    { id: 'c4', at: 'miss', q: ['How many type families are on this page?', '这一页用了几个字体家族？'], fig: () => half(page(PAIR.three)), after: () => half(page(PAIR.three, { col: FAM3, more: [['Bodoni Moda', 'didone', 700, 'd'], ['EB Garamond', 'old', 500, 't'], ['Inter', 'grot', 600, 'n']].map(([n, f, w, k], i) => K.r(24, 24 + i * 27, 126, 23, PAPER) + K.t(32, 40.5 + i * 27, n, { size: sz(f, 12.5), face: f, w, fill: FAM3[k], track: 0 })).join('') })), a: 1, opts: [['Two', '两个'], ['Three', '三个'], ['Four', '四个']],
      why: ['The heading is a high-contrast modern serif, the text an old-style serif, the figures at the side a sans-serif. The two serifs are neither the same nor needed twice.', '标题是粗细反差很大的现代衬线体，正文是旧式衬线体，旁边的数据是无衬线体。两种衬线体既不相同，也没有必要同时出现。'], wrong: [['Look at the heading and the text again: both have serifs, but the heading has hairlines and the text does not.', '再看看标题和正文：两者都有衬线，但标题有极细的笔画，正文没有。'], null, ['Bold and regular of one face are one family.', '同一种字体的粗体和常规体属于同一个家族。']] },
    { id: 'c5', at: 'bill', q: ['This bill changes its typeface on almost every line. What holds it together?', '这张告示几乎每一行都换字体。是什么把它维系在一起？'], fig: l => bill(false, l), after: l => bill(true, l), a: 2, opts: [['The faces are all relatives', '这些字体彼此都很亲近'], ['Red lines and black lines take turns', '红色行与黑色行交替出现'], ['One width and equal gaps', '同一个宽度和相等的间隙']],
      why: ['Every line runs from margin to margin and the spaces between the lines are equal. With so many letters, only the frame can be constant.', '每一行都从左边界排到右边界，行与行之间的空隙相等。字母这么多样，能保持不变的只有框架。'], wrong: [['Compare the narrow sans with the slab serif: they have almost nothing in common.', '比较一下窄无衬线体和粗衬线体：它们几乎没有共同点。'], ['Only two lines are red.', '只有两行是红色。'], null] },
    { id: 'c6', at: 'voices', q: ['What does the sans-serif do on this page?', '无衬线体在这一页上起什么作用？'], fig: talk(true), a: 0, opts: [['It marks one of the two speakers', '标出两位说话者中的一位'], ['It marks the most important sentences', '标出最重要的句子'], ['It keeps the page from looking dull', '让页面不显得单调']],
      why: ['Apart from the title, every sans line is a question and every serif line is an answer. The face tells who is speaking.', '除标题外，每一行无衬线体都是提问，每一行衬线体都是回答。字体告诉你是谁在说话。'], wrong: [null, ['The answers carry the content, and they are in the serif.', '承载内容的是回答，而回答用的是衬线体。'], ['Variety alone is no job. Here the change follows the speakers exactly.', '单纯求变化不算任务。这里的变化严格跟随说话的人。']] },
    { id: 'c7', at: 'tests', q: ['The texts are blurred, as if you squinted. Which pair has the most equal grey?', '文字经过模糊，就像眯起眼睛看。哪一对的灰度最接近？'], a: 2, pics: [['grot', 800, 1.35], ['old', 400, 1], ['old', 400, 1.35]].map(([f, w, k], i) => () => blurred(i === 0 ? 800 : 400, k)),
      why: ['In this pair the two blocks are the same depth and fill the same lines. In the others one block is clearly darker, or one is smaller and paler.', '这一对的两块文字深浅相同，行的疏密也相同。另外两对里，有一块明显更深，或者有一块更小、更浅。'] },
    { id: 'c8', at: 'one', q: ['This is the first page of a short story. An editor asks for a second typeface. What is the best answer?', '这是一篇短篇小说的第一页。编辑希望再加一种字体。最好的回答是什么？'], fig: () => story(), a: 1, opts: [['Add a sans for the title, since every page needs contrast', '标题加一种无衬线体，因为每一页都需要对比'], ['Leave it: size and italic do the work', '不用加：字号和意大利体已经够用'], ['Add a script to make it feel literary', '加一种手写体，让它有文学气息']],
      why: ['There are three jobs here, title, introduction and text, and one family already separates them by size and by italic. A second face would have nothing left to say.', '这里有三项任务：标题、引言和正文，一个家族已经用字号和意大利体把它们分开。第二种字体没有别的话可说。'] },
    { id: 'c9', at: 'super', q: ['These two words belong to one superfamily. What do they share?', '这两个词属于同一个超级家族。它们共有的是什么？'], fig: () => twoDress(false), after: () => twoDress(true), a: 0, opts: [['The skeleton: widths and x-height', '骨架：字宽和x字高'], ['The serifs at the foot', '脚部的衬线'], ['Only the thickness of the strokes', '只有笔画的粗细']],
      why: ['Every stem and every curve stands at the same place in both words. Only the serifs are added, so the two can be mixed freely.', '两个词的每一条竖画、每一道弧线都在同样的位置上。差别只是加了衬线，因此两者可以自由混用。'] },
    { id: 'c10', at: 'middle', make: R => { const S = [[['grot', 800, 'grot', 400], ['old', 700, 'old', 400], ['slab', 800, 'slab', 400]], [['grot', 700, 'hum', 700], ['trans', 400, 'old', 500], ['geo', 600, 'hum', 600]], [['didone', 500, 'grot', 700], ['old', 500, 'cond', 400], ['slab', 700, 'geo', 400]]], k = Math.floor(R() * 3), p = S[k][Math.floor(R() * 3)];
      return { q: ['How do the two faces stand to each other?', '这两种字体之间是什么关系？'], fig: () => pairPic(p), opts: [['One family in two weights', '同一家族的两种字重'], ['Near twins: a conflict', '近似的两种：冲突'], ['Clear opposites', '明显相反']], a: k,
        why: [['The bones of the letters are the same; only the weight changes. One voice, loud and quiet.', '字母的骨架相同，变化的只有字重。一种声音，一响一轻。'], ['Both are of the same kind, yet the shapes and widths differ a little. The reader notices and cannot say why.', '两者属于同一类，但形状和宽度略有不同。读者会注意到，却说不出原因。'], ['The kind of letter changes completely: other serifs or none, another contrast, other widths. Nobody takes one for the other.', '字母的类型完全变了：衬线、粗细反差和宽窄都不同。谁也不会把它们认错。']][k] }; } }
  ] });
})(globalThis);
