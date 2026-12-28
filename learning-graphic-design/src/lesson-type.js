/* Lesson: typefaces. One night train runs through the lesson: its cities, its board, its novel, its poster, its menu.
   Colours: midnight blue ink (15:1 on the paper) and the yellow of a carriage lamp, which marks what the text speaks of.
   The letters are the game's embedded typefaces, and every picture names the one it draws: EB Garamond, Libre Baskerville, Bodoni Moda, Rokkitt, Inter, Jost, Cabin, IBM Plex Mono, Pinyon Script, League Gothic.
   Faces that stand side by side are set to equal x-heights (K.alike), so that the eye compares shapes and not sizes. */
(function (root) {
'use strict';
const G = root.GD || require('./core.js'), K = root.KIT || require('./kit.js'), LS = root.LESSONS || require('./lessons.js'), F = LS.F;
const pl = (id, k, h, p, o) => ({ id, k, h, p: p || [], ...o });
const WHY = ['Why it matters', '为什么重要'], MISS = ['Common mistakes', '常见错误'], LOOK = ['What to look for', '测验前看这几点'];
const INK = K.ok(.23, .05, 265), PAPER = K.ok(.975, .01, 88), DESK = K.ok(.9, .014, 262), LAMP = K.ok(.84, .14, 82), GLOW = K.ok(.93, .065, 88), MUTE = K.ok(.47, .025, 262), HAIR = K.ok(.8, .015, 262), NOTE = K.C.note;
const DRAWN = { old: 'EB Garamond', trans: 'Libre Baskerville', didone: 'Bodoni Moda', slab: 'Rokkitt', grot: 'Inter', geo: 'Jost', hum: 'Cabin', mono: 'IBM Plex Mono', script: 'Pinyon Script', cond: 'League Gothic' };

/* the plate: a sheet 444 wide, margin 24, on the blue desk */
const plate = (h, body) => K.fig(480, h + 36, K.sheet(18, 18, 444, h, body, { bg: PAPER }), { bg: DESK });
const half = (body, bg = PAPER) => K.fig(336, 436, K.sheet(18, 18, 300, 400, body, { bg }), { bg: DESK });
const lab = (x, y, s, o = {}) => K.t(x, y, s, { size: 12, w: 600, fill: INK, track: 0, ...o });
const say = (x, y, w, s, o = {}) => K.para(x, y, w, s, { size: 12, fill: MUTE, lead: 16, track: 0, ...o });
const drawn = (l, f, x = 420, y = 36) => K.t(x, y, (l ? '图中字体：' : 'Drawn: ') + DRAWN[f], { size: 10.5, fill: MUTE, a: 'end', track: 0 });
/* where letter i of a word begins, for a word that starts at x */
const at = (x, s, i, o) => x + K.tw(s.slice(0, i), { track: 0, ...o });

/* ---------- four families ---------- the same word, the same places marked */
const famWord = (k, x, y, z, q = 1) => { const f = { serif: 'old', sans: 'grot', mono: 'mono', script: 'script' }[k], o = { size: z, face: f, track: 0 }, W = 'Milan', step = K.tw(W, o) / 5;
  const feet = { serif: [[0, .17], [0, .75], [1, .5], [2, .5], [4, .27], [4, .77]], sans: [[0, .17], [0, .83], [1, .5], [2, .5], [4, .22], [4, .8]] }[k];
  return (feet ? feet.map(([i, p]) => { const a = at(x, W, i, o), b = at(x, W, i + 1, o); return K.c(a + (b - a) * p, y - q, 11 * q, LAMP); }).join('')
    : k === 'mono' ? [0, 1].map(i => K.r(x + i * step, y - 104 * q, step, 128 * q, i ? LAMP : GLOW)).join('') + [0, 1, 2, 3, 4, 5].map(i => K.l(x + i * step, y - 110 * q, x + i * step, y + 30 * q, NOTE, .6)).join('') : '') + K.t(x, y, W, { ...o, fill: INK }); };
const famPic = k => l => { const f = { serif: 'old', sans: 'grot', mono: 'mono', script: 'script' }[k], z = k === 'script' ? 132 : K.alike(f, k === 'mono' ? 104 : 112);
  const zh = { serif: ['song', '宋体', 'Songti'], sans: ['hei', '黑体', 'Heiti'], script: ['kai', '楷体', 'Kaiti'] }[k];
  const tell = { serif: ['Look at the feet: each stem ends in a small stroke, and the strokes swell and thin.', '看笔画的脚：每一竖的末端都有一道小笔画，线条有粗有细。'], sans: ['The same places: each stem simply stops, and the strokes keep one thickness.', '还是这些位置：竖画直接收住，线条粗细几乎不变。'], mono: ['M and i stand in cells of equal width, so columns of figures line up by themselves.', 'M和i站在同样宽的格子里，所以一列列数字会自动对齐。'], script: ['The strokes flow from letter to letter, as if a pen had never left the paper.', '笔画从一个字母流向下一个，好像笔没有离开过纸。'] }[k];
  return plate(324, drawn(l, f) + K.t(24, 36, { serif: ['Serif', '衬线体'], sans: ['Sans-serif', '无衬线体'], mono: ['Monospace', '等宽字体'], script: ['Script', '手写体'] }[k][l], { size: 12, w: 700, fill: INK }) + famWord(k, 24, 168, z) + K.l(24, 210, 420, 210, HAIR, .7) + say(24, 234, 186, tell[l]) +
    (zh ? K.t(420, 286, '夜车', { size: 66, face: zh[0], a: 'end', fill: INK, track: 0 }) + K.t(276, 234, l ? zh[1] : zh[2], { size: 10.5, w: 600, a: 'end', fill: INK, track: 0 }) : K.tt(420, 246, ['21:05', '23:10', '11:41'], { size: 27, face: 'mono', a: 'end', lead: 30, fill: INK, track: 0 }))); };

/* ---------- the classes ---------- one word large, three signs under it */
const SER = {
  old: { w: ['Old style', '旧体（人文与加拉尔德）'], from: ['Venice 1470, Paris 1530s', '威尼斯1470年，巴黎1530年代'], ax: -13, a: ['Leans to the left, like a broad pen held at an angle', '向左倾斜，像斜握的笔'], c: ['Moderate: thick parts melt into thin ones', '适中，由粗慢慢变细'], s: ['A soft wedge that curves into the stem', '柔和的楔形，弧线相连'] },
  trans: { w: ['Transitional', '过渡体'], from: ['Birmingham, 1757', '伯明翰，1757年'], ax: 0, a: ['Almost upright', '几乎竖直'], c: ['Clear and even: drawn, not written', '清楚均匀，像画的，不像写的'], s: ['Sharper and flatter, still with a curve', '更尖更平，仍带弧线'] },
  didone: { w: ['Didone, or modern', '迪多体（现代体）'], from: ['Paris and Parma, 1780s to 1790s', '巴黎与帕尔马，1780至1790年代'], ax: 0, a: ['Exactly upright', '完全竖直'], c: ['Extreme: full stems beside hairlines', '极强：粗竖画旁边是发丝一样的细线'], s: ['A flat hairline, with no curve to the stem', '一条平直的细线，和竖画之间没有弧线'] },
  slab: { w: ['Slab serif', '粗衬线体'], from: ['London, about 1815', '伦敦，约1815年'], ax: null, a: ['None to see: the o is an even ring', '看不出，o是均匀圆环'], c: ['Almost none', '几乎没有'], s: ['A block as thick as the stem', '和竖画一样厚的方块'] }
};
const facts = (l, y, list) => list.map(([h, s], i) => { const x = 24 + i * 136; return K.l(x, y - 18, x + 124, y - 18, INK, .8) + lab(x, y, h[l]) + say(x, y + 18, 122, s[l]); }).join('');
const serPic = f => l => { const d = SER[f], z = K.alike(f, 118), o = { size: z, face: f, track: 0 }, x = 24, y = 186, W = 'Rome', cx = (at(x, W, 1, o) + at(x, W, 2, o)) / 2, xh = K.M(f).x * z, cy = y - xh / 2, r = xh / 2 + 30, a = (d.ax || 0) * Math.PI / 180, dx = r * Math.sin(a), dy = r * Math.cos(a);
  return plate(342, K.t(24, 36, d.w[l], { size: 14, w: 700, fill: INK }) + K.t(24, 54, d.from[l], { size: 12, fill: MUTE, track: 0 }) + drawn(l, f) + K.c(cx, cy, xh / 2 + 9, GLOW) + K.t(x, y, W, { ...o, fill: INK }) + (d.ax == null ? '' : K.l(cx + dx, cy - dy, cx - dx, cy + dy, NOTE, 1)) +
    facts(l, 264, [[['Axis', '轴线'], d.a], [['Contrast', '粗细对比'], d.c], [['Serif', '衬线'], d.s]])); };

const SAN = {
  grot: { w: ['Grotesque and neo-grotesque', '怪诞体与新怪诞体'], from: ['London 1816, Berlin 1890s, Basel 1957', '伦敦1816年，柏林1890年代，巴塞尔1957年'], a: ['An oval o, taller than it is wide', 'o是椭圆，高大于宽'], c: ['Cut level, so a and e close up a little', '水平切断，所以a和e的开口偏小'], s: ['Signs and small print: plain, dense, neutral', '招牌和小字印刷，朴素而中性'], n: [2, 5] },
  geo: { w: ['Geometric', '几何体'], from: ['Frankfurt, 1927', '法兰克福，1927年'], a: ['A circle for the o, and for the bowl of g', 'o是正圆，g里也是'], c: ['Cut across the stroke, with wide openings', '垂直切断，开口较大'], s: ['Compass and ruler, corrected by eye', '圆规直尺，再用眼修正'], n: [3, 5] },
  hum: { w: ['Humanist sans', '人文无衬线体'], from: ['London, 1916 and 1928', '伦敦，1916年与1928年'], a: ['Wide and narrow letters differ, as in a book face', '字母有宽有窄，和书籍字体一样'], c: ['Open, with a trace of the pen. The g has two storeys', '开口大，带一点笔意。g是双层的'], s: ['Roman capitals and handwriting', '罗马大写字母与手写'], n: [3, 5] }
};
const sanPic = f => l => { const d = SAN[f], z = K.alike(f, 114), o = { size: z, face: f, track: -.01 }, x = 22, y = 178, W = 'Prague', xh = K.M(f).x * z;
  return plate(342, K.t(24, 36, d.w[l], { size: 14, w: 700, fill: INK }) + K.t(24, 54, d.from[l], { size: 12, fill: MUTE, track: 0 }) + drawn(l, f) + d.n.map(i => { const a = at(x, W, i, o), b = at(x, W, i + 1, o); return K.r(a, y - xh - 12, b - a, xh + (i === 3 ? 54 : 24), GLOW, { rx: 3 }); }).join('') + K.t(x, y, W, { ...o, fill: INK }) +
    facts(l, 264, [[['Round letters', '圆形字母'], d.a], [['Stroke ends', '笔画末端'], d.c], [['Model', '来源'], d.s]])); };

/* ---------- the Chinese classes ---------- one character in its square, three ways */
const hanPic = l => { const col = (i, f, n, s) => { const x = 24 + i * 136, y = 60; return K.r(x, y, 124, 124, 'none', { stroke: HAIR, sw: .8 }) + K.l(x + 62, y, x + 62, y + 124, HAIR, .6, { dash: '3 3' }) + K.l(x, y + 62, x + 124, y + 62, HAIR, .6, { dash: '3 3' }) + K.t(x + 62, y + 104, '夜', { size: 118, face: f, a: 'middle', fill: INK, track: 0 }) + K.t(x, 214, n[l], { size: 18, w: 600, fill: INK, track: 0 }) + say(x, 236, 122, s[l]); };
  return plate(324, K.t(24, 36, ['One character, three hands', '同一个字，三种写法'][l], { size: 12, w: 700, fill: INK }) + col(0, 'song', ['Songti', '宋体'], ['Thin level strokes, thick upright ones, and a small triangle where a level stroke ends', '横细竖粗，横画末端有一个小三角']) + col(1, 'hei', ['Heiti', '黑体'], ['One thickness everywhere, and square ends', '处处等粗，末端是方的']) + col(2, 'kai', ['Kaiti', '楷体'], ['The brush shows: strokes rise to the right and swell', '看得出毛笔：横画向右上扬，笔画有轻重'])); };
/* ---------- a class is a tool ---------- four pieces of one journey, each in the class that does the work */
const board = l => K.fig(480, 400, K.sheet(18, 18, 444, 364, K.t(24, 44, ['Departures', '出发'][l], { size: 18, w: 700, fill: PAPER }) + [['Time', '时间', 24], ['To', '开往', 150], ['Platform', '站台', 420]].map(([a, b, x]) => K.t(x, 78, l ? b : a, { size: 10.5, a: x === 420 ? 'end' : 'start', fill: K.ok(.76, .03, 262), track: 0 })).join('') +
  [['21:05', 'Milan', '米兰', ' 4'], ['21:40', 'Prague', '布拉格', '11'], ['22:15', 'Rome', '罗马', ' 7'], ['23:10', 'Vienna', '维也纳', ' 2'], ['23:55', 'Lisbon', '里斯本', ' 9']].map(([t, a, b, p], i) => { const y = 120 + i * 51; return K.l(24, y - 32, 420, y - 32, K.ok(.42, .05, 262), .8) + K.t(24, y, t, { size: 27, face: 'mono', w: 500, fill: LAMP, track: 0 }) + K.t(150, y, l ? b : a, { size: 27, w: 600, fill: PAPER, track: 0 }) + K.t(420, y, p.trim(), { size: 27, face: 'mono', w: 500, a: 'end', fill: LAMP, track: 0 }); }).join(''), { bg: INK }), { bg: DESK });
const TALE = [['The train left the coast a little after nine. Nobody on the platform waved. In the third carriage a porter went from door to door, turning down the lamps, and behind him the corridor filled with blue dark.', 'Clara had the window. She watched the last houses go by, each with one yellow room, until there were no more houses, only the line of the hills and, now and then, a signal burning green over nothing.'],
  ['海边的站台上没有人挥手。九点刚过，列车开动了。第三节车厢里，乘务员一扇门一扇门地走过去，把灯调暗，柔和的蓝色夜晚就在他身后漫进走廊。', '克拉拉坐在窗边。最后几座房子从眼前过去，每一座都亮着一间黄色的屋子。后来房子也没有了，只剩下山的轮廓，偶尔有一盏绿色的信号灯亮着。']];
const novel = l => { const f = l ? 'song' : 'old', o = l ? { size: 11.5, face: f, lead: 20, fill: INK, track: 0 } : { size: 12.5, face: f, lead: 17, fill: INK, track: 0 }, n = K.wrap(TALE[l][0], 164, o).length;
  return K.fig(480, 400, K.sheet(18, 18, 444, 364, K.r(0, 0, 222, 364, K.grad(PAPER, K.ok(.93, .012, 85), { angle: 0 })) + K.l(222, 0, 222, 364, HAIR, .6) +
    (l ? K.tt(34, 150, ['第三章', '九点以后'], { size: 27, face: f, lead: 38, fill: INK, track: 0 }) : K.t(34, 132, 'Three', { size: 18, face: f, it: 1, fill: MUTE }) + K.tt(33, 168, ['After nine', 'o’clock'], { size: 36, face: f, lead: 38, fill: INK, track: -.01 })) + K.t(34, 334, '30', { size: 10.5, face: 'old', feat: "'onum'", fill: MUTE, track: 0 }) +
    K.para(246, 60, 170, TALE[l][0], o) + K.para(246, 60 + n * o.lead, 170, (l ? '　　' : '\u2003') + TALE[l][1], o) + K.t(410, 334, '31', { size: 10.5, face: 'old', feat: "'onum'", fill: MUTE, a: 'end', track: 0 }), { bg: PAPER }), { bg: DESK }); };
const bill = l => { const o = l ? { face: 'hei', w: 800, track: -.02 } : { face: 'cond', track: 0 }, z = l ? K.fit('夜行', 316, o) : K.fit('NIGHT', 324, o), z2 = l ? z : K.fit('TRAIN', 324, o), cap = l ? .86 : K.M('cond').cap, h = 324;
  const y2 = 340, y1 = y2 - z2 * cap - 14;
  return K.fig(480, 400, K.sheet(18, 18, 444, 364, (l ? K.t(20, 168, '夜行', { size: z, ...o, fill: LAMP }) + K.t(20, 326, '列车', { size: z, ...o, fill: LAMP }) : K.t(24, y1, 'NIGHT', { size: z, ...o, fill: LAMP }) + K.t(24, y2, 'TRAIN', { size: z2, ...o, fill: LAMP })) +
    K.c(390, (l ? 34 : y1 - z * cap) + 30, 30, PAPER) + K.tt(362, y2 - 75, l ? ['', '每晚发车', '周日除外', '', '中央车站', '21:05'] : ['Every night', 'but Sunday', '', 'Central', 'Station', '21:05'], { size: 10.5, w: 600, lead: 15, fill: PAPER, track: 0 }), { bg: INK }), { bg: DESK }); };
const menu = l => { const dish = [['Onion soup', '洋葱汤', '6'], ['River trout, brown butter', '焦黄油煎鳟鱼', '14'], ['Plum tart', '李子挞', '7']];
  return K.fig(480, 400, K.sheet(18, 18, 444, 364, K.t(222, l ? 134 : 128, l ? '餐车' : 'Dining Car', { size: l ? 66 : 72, face: l ? 'kai' : 'script', a: 'middle', fill: INK, track: l ? .1 : 0 }) + K.l(198, 168, 246, 168, K.ok(.72, .14, 75), 1.6) +
    dish.map(([a, b, p], i) => K.t(96, 214 + i * 30, l ? b : a, { size: 18, face: l ? 'song' : 'old', fill: INK, track: 0 }) + K.t(348, 214 + i * 30, p, { size: 18, face: 'old', feat: "'onum'", a: 'end', fill: INK, track: 0 })).join('') + K.t(222, 324, l ? '晚餐供应至午夜' : 'Served until midnight', { size: 12, face: l ? 'song' : 'old', it: !l, a: 'middle', fill: MUTE, track: 0 }), { bg: PAPER }), { bg: DESK }); };

/* ---------- pairing ---------- one article, three pairs. Text faces are set to equal x-heights. The specimen stays English: the pairs are Latin ones. */
const pairPic = k => l => { const [f, w, g] = { near: ['grot', 500, 'hum'], clear: ['old', 500, 'grot'], one: ['grot', 800, 'grot'] }[k], z = K.alike(f, 45, 'grot', 'cap');
  return plate(342, K.photo('sea', 292, 0, 152, 342, { tone: [K.ok(.2, .06, 265), K.ok(.86, .06, 85)], crop: [60, 20, 130, 280] }) + K.tt(24, 72, ['The night', 'train'], { size: z, face: f, w, lead: 48, fill: INK, track: -.02 }) + K.r(24, 144, 36, 3, K.ok(.72, .14, 75)) +
    K.para(24, 180, 240, 'Sleeper services return to the coast this spring after an absence of eleven years. The first train leaves at five past nine and reaches the sea at dawn.', { size: K.alike(g, 12), face: g, lead: 18, fill: INK, track: 0 }) +
    lab(24, 298, { near: ['Two that are almost alike: it looks like a mistake', '两种几乎一样：看起来像是失误'], clear: ['Serif title, sans text: a clear difference', '衬线标题配无衬线正文：差别清楚'], one: ['One family in two weights: the safest choice', '同一个字体家族的两种粗细：最稳妥'] }[k][l], { size: 10.5 }) +
    K.t(24, 314, [`Title ${DRAWN[f]}, text ${DRAWN[g]}`, `标题${DRAWN[f]}，正文${DRAWN[g]}`][l], { size: 10.5, fill: MUTE, track: 0 })); };

/* ---------- the o as a measuring instrument ---------- walls and axis were measured on the letter o of each face, set to one x-height of 164 units: [face, class, thick, thin, width, axis in degrees] */
const OS = [['geo', ['Geometric sans', '几何无衬线体'], 28.9, 26.6, 170], ['grot', ['Neo-grotesque', '新怪诞体'], 25.3, 22.5, 143], ['slab', ['Slab serif', '粗衬线体'], 29.6, 24.6, 173], ['trans', ['Transitional', '过渡体'], 34.9, 15.4, 172, 0], ['old', ['Old style', '旧体'], 34.2, 11.1, 172, 13], ['didone', ['Didone', '迪多体'], 37.4, 1, 163, 0]];
const ratio = o => o[0] === 'didone' ? null : (o[2] / o[3]).toFixed(1), oPos = o => 24 + 396 * Math.log(o[0] === 'didone' ? 40 : o[2] / o[3]) / Math.log(40);
const ohPic = (v, l) => { const d = OS[v], [f, n, thick, thin, w, ax] = d, z = K.alike(f, 300), adv = K.tw('o', { size: z, face: f, track: 0 }), cx = 124, base = 214, cy = base - K.M(f).x * z / 2, a = (ax || 0) * Math.PI / 180, R = 108, r = ratio(d);
  return plate(324, K.t(cx - adv / 2, base, 'o', { size: z, face: f, track: 0, fill: INK }) + (ax == null ? '' : K.guide(cx - R * Math.sin(a), cy - R * Math.cos(a), cx + R * Math.sin(a), cy + R * Math.cos(a), { sw: 1 })) +
    K.t(252, 58, DRAWN[f], { size: 18, w: 700, fill: INK, track: 0 }) + K.t(252, 76, n[l], { size: 10.5, fill: MUTE, track: 0 }) + K.t(252, 132, r ? `${r} : 1` : ['30 : 1 or more', '30 : 1 以上'][l], { size: r ? 40 : 24, w: 600, fill: INK, track: r ? 0 : -.01 }) +
    K.r(252, 158, thick * 3, 9, INK) + K.t(252, 182, ['thick', '粗'][l], { size: 10.5, fill: MUTE, track: 0 }) + K.r(252, 194, Math.max(1.2, thin * 3), 9, INK) + K.t(252, 218, ['thin, both three times enlarged', '细（两条均放大三倍）'][l], { size: 10.5, fill: MUTE, track: 0 }) +
    lab(24, 270, ['Contrast, from an even ring to a hairline', '粗细对比：从均匀的圆环到发丝细线'][l]) + K.l(24, 294, 420, 294, HAIR, 1) + OS.map((o, i) => i === v ? '' : K.c(oPos(o), 294, 4, HAIR)).join('') + K.c(oPos(d), 294, 7, LAMP, { stroke: INK, sw: 1.4 })); };
/* ---------- many typefaces on purpose ---------- a playbill in the manner of the 1800s. Held: every line is set to the same 252 units (K.fit). Loose: the same faces and lines, at sizes that share nothing. */
const BILL = [[['MIDNIGHT', 'cond', 400, 116], ['Excursion', 'slab', 800, 176], ['to the Coast', 'didone', 700, 236], ['SATURDAY 14 JUNE', 'grot', 800, 276], ['Leaves Central Station at 23.10', 'old', 500, 308], ['Return fare 12, children half price', 'mono', 400, 354]], [['午夜列车', 'hei', 900, 98], ['开往海边', 'song', 700, 176], ['仅此一晚的特别班次', 'kai', 400, 228], ['6月14日 星期六', 'hei', 700, 272], ['中央车站二十三点发车', 'song', 400, 310], ['往返票价12元，儿童半价', 'hei', 400, 356]]];
const playbill = (held, over) => l => half(K.r(24, 24, 252, 4, INK) + BILL[l].map(([s, f, w, y], i) => { const z = K.fit(s, 252, { face: f, w, track: 0 }) * (held ? 1 : [.62, .9, .74, .56, .93, .8][i]); return K.t(150, y, s, { size: z, face: f, w, a: 'middle', fill: INK, track: 0 }); }).join('') +
  K.r(24, 328, 252, 1.2, INK) + K.r(24, 372, 252, 4, INK) + (over ? K.guide(24, 8, 24, 392, { sw: 1 }) + K.guide(276, 8, 276, 392, { sw: 1 }) + K.guide(150, 8, 150, 392, { sw: 1 }) : ''), K.ok(.95, .035, 88));

/* ---------- Johnston ---------- three letters built from his proportions: the stem is one seventh of the height */
const johnston = l => { const H = 154, t = 22, y = 44, b = y + H, ey = y + H / 2;
  return plate(336, K.r(24, y, H, H, 'none', { stroke: HAIR, sw: .8 }) + K.r(214, y, H / 2, H, 'none', { stroke: HAIR, sw: .8 }) + K.l(24, b, 420, b, HAIR, .8) + K.l(24, y, 420, y, HAIR, .8) + K.c(24 + H / 2, ey, H / 2 - t / 2, 'none', { stroke: INK, sw: t }) +
    K.r(214, y, t, H, INK) + K.r(214, y, H / 2, t, INK) + K.r(214, ey - t / 2, H / 2 - 5, t, INK) + K.r(214, b - t, H / 2, t, INK) + K.r(372, b - 100, t, 100, INK) + K.r(383 - 11, y + 17 - 11, 22, 22, LAMP, { rot: 45 }) +
    [[24, ['A true circle', '一个正圆']], [214, ['Half a square', '半个正方形']], [356, ['A diamond', '一个菱形']]].map(([x, s]) => lab(x, 220, s[l])).join('') +
    K.r(0, 246, 444, 90, INK) + K.t(24, 304, 'HARBOUR', { size: 40, face: 'hum', w: 600, fill: PAPER, track: .06 }) + K.t(420, 303, ['The sign is set in Cabin', '标牌用Cabin排成'][l], { size: 10.5, a: 'end', fill: K.ok(.76, .03, 262), track: 0 })); };

/* ---------- Univers ---------- each of the 21 styles as a drawn H: its row gives the weight, its column the width, an even number the slant */
const univers = l => { const st = [39, 45, 46, 47, 48, 49, 53, 55, 56, 57, 58, 59, 63, 65, 66, 67, 68, 73, 75, 76, 83], cx = { 3: 116, 5: 194, 6: 250, 7: 304, 8: 352, 9: 398 }, w = { 3: 34, 5: 23, 6: 23, 7: 16, 8: 16, 9: 10 }, sw = { 3: 1.4, 4: 2.6, 5: 4, 6: 6, 7: 8, 8: 10.5 }, rowY = a => 62 + (a - 3) * 50;
  const cell = n => { const a = Math.floor(n / 10), b = n % 10, x = cx[b], y = rowY(a), W = w[b], s = sw[a] * (W < 20 ? .72 : 1), h = 24;
    return (n === 55 ? K.r(x - 26, y - 7, 52, 48, LAMP, { rx: 3 }) : '') + `<g transform="translate(${x} ${y + h})${b % 2 ? '' : ' skewX(-12)'}">` + K.r(-W / 2, -h, s, h, INK) + K.r(W / 2 - s, -h, s, h, INK) + K.r(-W / 2, -h / 2 - Math.min(s, 6) / 2, W, Math.min(s, 6), INK) + '</g>' + K.t(x - (b % 2 ? 0 : 2), y + h + 13, String(n), { size: 10.5, a: 'middle', w: n === 55 ? 700 : 400, fill: n === 55 ? INK : MUTE, track: 0 }); };
  return plate(364, [[116, ['wide', '宽']], [222, ['regular', '常规']], [328, ['condensed', '窄']], [398, ['narrowest', '最窄']]].map(([x, s]) => lab(x === 398 ? 420 : x, 32, s[l], { size: 10.5, a: x === 398 ? 'end' : 'middle' })).join('') + K.l(24, 42, 420, 42, INK, .8) + [['thin', '极细'], ['light', '细'], ['regular', '常规'], ['bold', '粗'], ['black', '特粗'], ['heaviest', '最粗']].map((s, i) => lab(24, rowY(i + 3) + 17, s[l])).join('') + st.map(cell).join('')); };

/* ---------- the mistake: a script for a paragraph ---------- the specimen stays English, since the point is a Latin script */
const card = f => () => half(K.t(150, 104, 'Good evening', { size: 48, face: 'script', a: 'middle', fill: INK, track: 0 }) + K.r(132, 134, 36, 2, K.ok(.72, .14, 75)) + K.para(42, 178, 216, 'Your berth is made up. Breakfast comes to the door at six, with coffee or tea. The bar stays open until one. To call the porter, press the brass button.', { size: K.alike(f, 13.5, 'old'), face: f, lead: 22, align: 'c', fill: INK, track: 0 }) + K.t(150, 352, 'Carriage 3, berth 14', { size: 12, face: 'old', it: 1, a: 'middle', fill: MUTE, track: 0 }));

/* ---------- the four families once more ---------- small, side by side, with the sign that gives each away */
const look4 = l => plate(324, K.l(222, 24, 222, 300, HAIR, .7) + K.l(24, 162, 420, 162, HAIR, .7) + ['serif', 'sans', 'mono', 'script'].map((k, i) => { const x = 24 + (i % 2) * 222, y = 100 + Math.floor(i / 2) * 146, z = k === 'script' ? 66 : K.alike({ serif: 'old', sans: 'grot', mono: 'mono' }[k], k === 'mono' ? 50 : 54);
  return famWord(k, x, y, z, .5) + lab(x, y + 42, { serif: ['Serif: feet at the stems', '衬线体：竖画有脚'], sans: ['Sans-serif: the stems just stop', '无衬线体：竖画直接收住'], mono: ['Monospace: M as wide as i', '等宽字体：M和i一样宽'], script: ['Script: written, letters join', '手写体：写出来的，字母相连'] }[k][l]); }).join(''));
/* ---------- the questions ---------- small sheets with large letters */
const small = (body, w = 212, h = 164) => K.fig(w + 16, h + 16, K.sheet(8, 8, w, h, body, { bg: PAPER }), { bg: DESK });
const wordC = (W, f, ref) => () => small(K.t(106, 100, W, { size: K.alike(f, ref), face: f, a: 'middle', fill: INK, track: 0 }));
const ohC = f => () => small(K.t(106, 82 + K.M(f).x * K.alike(f, 190) / 2, 'o', { size: K.alike(f, 190), face: f, a: 'middle', fill: INK, track: 0 }));
const hanC = f => () => small(K.t(106, 112, '夜车', { size: 84, face: f, a: 'middle', fill: INK, track: 0 }));
const pairC = (f, w, g) => () => small(K.tt(18, 50, ['The night', 'train'], { size: K.alike(f, 34, 'grot', 'cap'), face: f, w, lead: 36, fill: INK, track: -.01 }) + K.para(18, 122, 180, 'Sleeper services return to the coast this spring after an absence of eleven years.', { size: K.alike(g, 12), face: g, lead: 18, fill: INK, track: 0 }), 212, 184);
const timesC = k => () => small(['21:05', '9:40', '11:11', '7:58'].map((s, i) => K.t(150, 44 + i * 34, s, { size: k === 'script' ? 36 : K.alike(k, 27, 'grot', 'cap'), face: k, a: 'end', fill: INK, track: 0 })).join(''));
/* a programme for one evening. The faces differ each time; Inter appears in two weights, which still counts once. */
const count = R => { const pick = a => a[Math.floor(R() * a.length)], t = pick(['old', 'didone', 'slab', 'cond']), sub = pick(['grot', 'script']), foot = pick(['grot', 'mono']), n = new Set([t, sub, foot, 'grot']).size;
  const line = [[86, 'Night Train', t, 700, t === 'cond' ? 66 : K.fit('Night Train', 244, { face: t, w: 700, track: 0 })], [140, 'Stories told between stations', sub, 400, sub === 'script' ? 23 : 15], [214, 'Friday, 9 pm', 'grot', 700, 18], [240, 'Platform 4', 'grot', 400, 15], [352, 'Tickets 12, soup included', foot, 400, 13]];
  const draw = over => () => half(line.map(([y, s, f, w, z]) => K.t(28, y, s, { size: z, face: f, w, fill: INK, track: 0 }) + (over ? K.note(y === 214 || y === 240 ? 272 : 28, y === 86 ? 112 : y === 214 || y === 240 ? y : y + 17, DRAWN[f] + (f === 'grot' ? (w === 700 ? ' Bold' : ' Regular') : ''), { size: 10.5, a: y === 214 || y === 240 ? 'end' : 'start' }) : '')).join('') + K.r(28, 176, 36, 3, K.ok(.72, .14, 75)));
  return { q: ['How many typefaces are on this page?', '这个页面上有几种字体？'], fig: draw(0), after: draw(1), opts: [['Two', '两种'], ['Three', '三种'], ['Four', '四种']], a: n - 2, why: ['Inter in bold and in regular counts once, since both are one family. The names under the lines show the rest.', 'Inter的粗体和常规体属于同一个家族，只算一种。各行下方的名称标出了其余的字体。'] }; };
/* ---------- the lesson ---------- */
LS.add({ id: 'type', pic: 'quiz_font', n: ['Typefaces', '字体'], sum: ['Know the four families by sight, and build a page from two typefaces at most.', '一眼认出四大类字体，一个页面最多用两种字体。'],
 items: [{ k: 'quiz', kind: 'font' }, { k: 'ab', pool: ['manyFonts'] }, { k: 'quiz', kind: 'font' }, { k: 'quiz', kind: 'font' }, { k: 'ab', pool: ['manyFonts'] }, { k: 'quiz', kind: 'font' }, { k: 'card' }, { k: 'card' }],
 plates: [
  pl('idea', 'idea', ['A typeface is a voice', '字体是一种声音'], [
    ['A typeface is one designed set of letters, such as Helvetica or Georgia. Every typeface has a tone, the way a voice has: formal, plain, technical, personal. The reader hears that tone before reading a word.', '一种字体是一整套经过设计的字符，例如Helvetica或Georgia。每种字体都有自己的语气，就像人的嗓音：正式、朴素、技术感、亲切。读者还没读到字，就先听到了这种语气。'],
    ['One or two voices make a conversation. Four make noise. Compare the two pages.', '一两种声音是对话，四种就成了噪音。比较这两个页面。']], { fig: { k: 'pair', q: F.ab('manyFonts', 4) } }),
  pl('families', 'how', ['Four families', '四大类字体'], [
    ['Thousands of typefaces sort into a few families. Learn four and you can describe almost anything you see.', '成千上万种字体可以归入少数几个大类。认识其中四类，就能描述你看到的几乎所有字体。'],
    ['Serif: the strokes end in small finishing strokes called serifs, and they change between thick and thin. In Chinese type this family is Songti. It feels traditional and bookish. Sans-serif: no serifs, strokes of almost even thickness. In Chinese this is Heiti. It feels plain and modern.', '衬线体：笔画末端有小的装饰笔画，叫作衬线，笔画有粗细变化。中文里这一类是宋体，感觉传统、有书卷气。无衬线体：没有衬线，笔画粗细几乎一致。中文里这一类是黑体，感觉朴素、现代。'],
    ['Monospace: every character has the same width, so an i takes as much room as an m. It comes from typewriters and is used for code. Script: letters that look written by hand, with a pen or a brush. In Chinese this is Kaiti. Use it for a few words only.', '等宽字体：每个字符宽度相同，所以i和m占的位置一样大。它来自打字机，现在用于代码。手写体：看起来像用笔或毛笔写出来的字。中文里这一类是楷体，只适合用在少数几个字上。'],
    ['A fifth name you will meet is the slab serif: a serif typeface whose serifs are thick blocks.', '你还会遇到第五个名字，粗衬线体：衬线像厚实方块的衬线字体。']],
    { fig: { k: 'flip', states: [{ n: ['Serif', '衬线体'], svg: famPic('serif') }, { n: ['Sans-serif', '无衬线体'], svg: famPic('sans') }, { n: ['Monospace', '等宽字体'], svg: famPic('mono') }, { n: ['Script', '手写体'], svg: famPic('script') }] } }),
  pl('serifs', 'how', ['Four kinds of serif', '四种衬线体'], [
    ['Serif typefaces fall into four classes, and each has a date. Three signs tell them apart. The axis is the line through the thinnest parts of an o. Contrast is the difference between thick and thin. The third is the shape of the serif itself.', '衬线体分为四类，每一类都有自己的年代。用三个特征就能分清。轴线是穿过o最细处的那条线，粗细对比是粗笔画和细笔画的差别，第三个是衬线本身的形状。'],
    ['Old style begins with the roman type of Nicolas Jenson in Venice in 1470 and Claude Garamont in Paris: letters that still remember the pen. John Baskerville’s book of 1757 stands for the transitional class. Didot in Paris and Bodoni in Parma took contrast to its limit. Slab serifs were made for the posters of industrial London.', '旧体始于1470年尼古拉·詹森在威尼斯所用的罗马体，以及巴黎的克洛德·加拉蒙：字母还记得笔的样子。约翰·巴斯克维尔1757年的书代表过渡体。巴黎的迪多和帕尔马的博多尼把粗细对比推到极限。粗衬线体则是为工业时代伦敦的海报而生。']],
    { fig: { k: 'flip', states: [{ n: ['Old style', '旧体'], svg: serPic('old') }, { n: ['Transitional', '过渡体'], svg: serPic('trans') }, { n: ['Didone', '迪多体'], svg: serPic('didone') }, { n: ['Slab', '粗衬线体'], svg: serPic('slab') }] } }),
  pl('sans', 'how', ['Three kinds of sans-serif', '三种无衬线体'], [
    ['William Caslon IV showed the first printed sans-serif in London in 1816. Printers called such faces grotesques. Akzidenz-Grotesk followed in Berlin in the 1890s, and in 1957 Swiss designers refined the type into the neo-grotesque: Helvetica and its relatives.', '1816年，威廉·卡斯隆四世在伦敦展示了第一款印刷用的无衬线体。印刷工人把这类字体叫作怪诞体。1890年代柏林出现了Akzidenz-Grotesk，1957年瑞士设计师又把它提炼成新怪诞体，也就是Helvetica和它的近亲。'],
    ['Two other roads lead away from it. Paul Renner’s Futura of 1927 starts from circle and line: the geometric class. Edward Johnston’s letters of 1916 and Eric Gill’s Gill Sans of 1928 start from Roman capitals and the pen: the humanist class, the easiest of the three to read in long text.', '还有两条不同的路。保罗·伦纳1927年的Futura从圆和直线出发，这是几何体。爱德华·约翰斯顿1916年的字母和埃里克·吉尔1928年的Gill Sans从罗马大写字母和笔出发，这是人文无衬线体，三类之中最适合长文。']],
    { fig: { k: 'flip', states: [{ n: ['Neo-grotesque', '新怪诞体'], svg: sanPic('grot') }, { n: ['Geometric', '几何体'], svg: sanPic('geo') }, { n: ['Humanist', '人文体'], svg: sanPic('hum') }] } }),
  pl('hanzi', 'how', ['The Chinese classes', '中文字体的类别'], [
    ['Chinese type has its own families. Songti grew out of woodblock printing and took its fixed form in the Ming dynasty: the knife made level strokes thin and upright ones thick. It is the face of books. Heiti came with the Western sans-serif around 1900 and serves titles, signs and screens.', '中文字体有自己的分类。宋体从雕版印刷中长出来，在明代定型：刻刀让横画变细、竖画变粗。它是书籍的字体。黑体在1900年前后随西方的无衬线体出现，用于标题、标识和屏幕。'],
    ['Kaiti follows the regular script of the brush and suits school books, quotations and invitations. A fourth class, Fangsong, not drawn here, was cut in the 1910s after the printed books of the Song: slender, with strokes of even weight. Chinese official documents use it for their text.', '楷体依照毛笔楷书，适合课本、引文和请柬。第四类是仿宋，图中没有画出。它在1910年代仿照宋代刻本刻成：字形修长，横竖粗细接近。中国的公文用它排正文。']],
    { fig: { k: 'svg', svg: hanPic } }),
  pl('jobs', 'how', ['A class is a tool', '每一类都是工具'], [
    ['Each class grew up doing a job, and it still does that job best. Ask what the reader will do with the words, then choose. Here is one journey in four pieces.', '每一类字体都在某项工作中长大，今天仍然最擅长那项工作。先问读者要拿这些字做什么，再选择。这里是同一趟旅程的四件东西。']], { list: [
    ['Find a time: sans-serif for the cities, monospaced figures for the hours, so the columns can be compared.', '查时间：城市名用无衬线体，时刻用等宽数字，一列列可以上下比较。'],
    ['Read for an hour: old style. Its uneven rhythm keeps the eye moving along the line.', '读一个小时：旧体。它有起伏的节奏，带着眼睛沿一行走下去。'],
    ['Catch an eye across the street: a condensed display face, very large.', '隔着街吸引目光：窄长的标题字体，放得很大。'],
    ['Set a mood: script for two words, and a serif for everything that must be read.', '营造气氛：手写体只写两个词，需要阅读的内容仍用衬线体。']],
    fig: { k: 'flip', states: [{ n: ['Board', '时刻牌'], svg: board }, { n: ['Novel', '小说'], svg: novel }, { n: ['Poster', '海报'], svg: bill }, { n: ['Menu', '菜单'], svg: menu }] } }),
  pl('few', 'how', ['Two at most', '最多两种'], [
    ['A typeface comes as a family of styles: regular, italic, bold and more. Designers call one style at one size a font. A whole family counts as one typeface, so bold and regular together are still one.', '一种字体通常是一个家族，包含常规体、斜体、粗体等样式。设计师把某一种样式在某一个字号下的形态叫作字型。整个家族算作一种字体，所以粗体和常规体放在一起，仍然只算一种。'],
    ['The working rule is two typefaces at most: often one for titles and one for text. Get variety from size and weight inside the family, not from more typefaces.', '实用的规则是最多两种字体：通常一种用于标题，一种用于正文。需要变化的时候，在家族内部改变字号和粗细，而不是再加字体。'],
    ['Add typefaces with the slider and watch the page lose its voice.', '用滑块增加字体，看着页面一点点失去自己的声音。']], { rule: 'fonts', fig: { k: 'toy', rule: 'fonts' } }),
  pl('pairing', 'how', ['Pairing: clearly different, or the same', '搭配：要么差别清楚，要么完全相同'], [
    ['Two typefaces work together when they are clearly different, such as a serif for the title and a sans-serif for the text. Two that are almost the same, such as two similar sans-serifs, look like a mistake. It is the near miss again, the same trap as in alignment and in sizes.', '两种字体在差别明显的时候才搭配得好，例如标题用衬线体、正文用无衬线体。两种几乎一样的字体，例如两种相似的无衬线体，看起来像是失误。这又是差一点的问题，和对齐、字号里的陷阱一样。'],
    ['When in doubt, use one family in two weights. It cannot clash.', '拿不准的时候，就用同一个家族的两种粗细。这样不会冲突。']], { fig: { k: 'flip', states: [{ n: ['Almost alike', '几乎一样'], svg: pairPic('near') }, { n: ['Clearly different', '差别清楚'], svg: pairPic('clear') }, { n: ['One family', '同一个家族'], svg: pairPic('one') }] } }),
  pl('why', 'why', WHY, [
    ['Every extra typeface is a new voice that the reader must place: is this a new kind of information, or only decoration? With one or two, a change of typeface means something. With five, it means nothing.', '每多一种字体，读者就要判断一个新的声音：这是另一类信息，还是只是装饰？只有一两种字体的时候，换字体是有含义的。有五种的时候，就什么含义也没有了。'],
    ['Few typefaces also make a page look like the work of one hand. That is why a brand usually keeps one typeface for decades.', '字体少，页面看起来也像出自一人之手。这就是为什么一个品牌往往几十年只用一种字体。'],
    ['Switch between the invitation with five typefaces and the same one with two.', '切换看看用了五种字体的请柬，以及只用两种的同一张请柬。']], { fig: { k: 'flip', states: [{ n: ['Five typefaces', '五种字体'], doc: F.job('invite', 'bad') }, { n: ['Two typefaces', '两种字体'], doc: F.job('invite', 'fix') }] } }),
  pl('measure', 'measure', ['Measure the o', '量一量字母o'], [
    ['To name a typeface, start with the o. Compare its thickest wall with its thinnest, then draw a line through the two thin places. Below about 1.3 to 1 it reads as an even ring, as in sans-serifs and slabs. Between 2 and 4 to 1 it is a book face. Far above that it is a Didone.', '要判断一种字体，先看o。比较它最粗和最细的地方，再穿过两处最细的位置画一条线。低于约1.3比1，看起来就是均匀的圆环，无衬线体和粗衬线体都是这样。2比1到4比1之间是书籍字体。远远超过这个数，就是迪多体。'],
    ['One number is not enough. Libre Baskerville, made for small text on screens, has less contrast here than EB Garamond, although its class usually has more. The axis settles it: upright in one, tilted 13 degrees in the other.', '只看一个数字还不够。Libre Baskerville是为屏幕小字设计的，这里它的对比低于EB Garamond，虽然过渡体通常对比更强。决定答案的是轴线：一个竖直，一个倾斜13度。']],
    { fig: { k: 'slide', min: 0, max: 5, step: 1, start: 4, label: ['Typeface, by contrast', '字体（按粗细对比排列）'], svg: ohPic, read: (v, l) => `${DRAWN[OS[v][0]]}, ${OS[v][1][l]}`.replace(', ', l ? '，' : ', ') } }),
  pl('break', 'break', ['Many voices, on purpose', '故意用很多种'], [
    ['The rule of two is for pages people read. A playbill of the 1800s mixed five, eight or ten typefaces, partly because a printer had too few letters of one size, and partly to shout. It still holds together, because everything else is strict: one colour, one axis, and every line spread to the same width.', '最多两种的规则，是给用来阅读的页面定的。十九世纪的剧场海报会混用五种、八种甚至十种字体，一是因为印刷工人手里同一字号的字母不够，二是为了吆喝。它仍然站得住，因为其他方面都很严格：一种颜色，一条轴线，每一行都撑到同样的宽度。'],
    ['Switch to the second state: the same lines in the same typefaces, but the shared width is gone. If you mix many, give each typeface a line or two, keep it to titles, and let one strong rule hold them all.', '切换到第二种状态：同样的文字，同样的字体，只是没有了共同的宽度。要混用很多种，就让每种字体只负责一两行，只用在标题上，并且让一条严格的规则把它们全部管住。']],
    { fig: { k: 'flip', states: [{ n: ['One width', '同一宽度'], svg: playbill(1) }, { n: ['No shared width', '没有共同宽度'], svg: playbill(0) }] } }),
  pl('johnston', 'real', ['One typeface for a whole city', '整座城市用一种字体'], [
    ['In 1913 Frank Pick, who ran publicity for London’s Underground, asked the calligrapher Edward Johnston for a typeface that would make the railway’s signs and posters belong together. It was introduced in 1916: a sans-serif built on the proportions of Roman capitals, with an O that is a true circle and a diamond for the dot of the i.', '1913年，负责伦敦地铁宣传的弗兰克·皮克请书法家爱德华·约翰斯顿设计一种字体，让铁路的标识和海报看起来属于同一个系统。这种字体在1916年启用：它是一种无衬线体，以罗马大写字母的比例为基础，O是一个正圆，i上面的点是一个菱形。'],
    ['More than a century later, in a revised form, it is still the typeface of the whole network. One voice across hundreds of stations is what makes it recognisable from across a street.', '一百多年以后，经过修订的版本仍然是整个地铁网络使用的字体。几百个车站只用一种声音，所以隔着一条街就能认出它。']], { src: ['After the Johnston typeface by Edward Johnston for London’s Underground, introduced in 1916. The three letters are the game’s own construction, and the sign is set in Cabin, a later open typeface in the same tradition.', '参照爱德华·约翰斯顿为伦敦地铁设计的Johnston字体（1916年启用）绘制。三个字母由游戏自行构造，标牌用的是Cabin，一款延续同一传统的后来的开源字体。'], fig: { k: 'svg', svg: johnston } }),
  pl('univers', 'real', ['One family, twenty-one styles', '一个家族，二十一种样式'], [
    ['When Adrian Frutiger designed Univers, released in 1957, he drew the whole family at once as a system: 21 styles, from light to heavy and from wide to narrow, all sharing the same letter shapes.', '阿德里安·弗鲁提格设计Univers（1957年发布）的时候，把整个家族当作一个系统一次画成：21种样式，从细到粗、从宽到窄，全部共用相同的字形。'],
    ['He gave them numbers and not names. The first digit is the weight and the second is the width. 55 is the regular style in the middle. A designer could now get all the variety a job needs without leaving one typeface.', '他给这些样式编号，而不是起名字。第一位数字表示粗细，第二位表示宽窄。55是位于中间的常规体。从此设计师不必离开这一种字体，就能得到一项工作需要的所有变化。']], { src: ['After the diagram of the 21 styles of Univers by Adrian Frutiger, released by the foundry Deberny & Peignot, Paris, 1957. The letters are the game’s own drawing.', '参照阿德里安·弗鲁提格设计的Univers字体21种样式图表绘制。德贝尔尼与佩尼奥铸字厂，巴黎，1957年发布。图中字母为游戏自绘。'], fig: { k: 'svg', svg: univers } }),
  pl('miss', 'miss', MISS, [['Most mistakes with typefaces come from choosing by looks and forgetting the reader. This card welcomes a passenger. A script suits its greeting, but not the instructions.', '字体上的失误，多半是只看样子、忘了读者。这张卡片欢迎一位乘客。手写体适合问候语，不适合下面的说明。']], { list: [
    ['A new typeface for every line, to make each one special. Nothing is special then.', '每一行换一种字体，想让每一行都特别。结果没有一行特别。'],
    ['Two typefaces that are almost the same.', '两种几乎一样的字体。'],
    ['A script or display typeface for a whole paragraph. They are made for a few words.', '整段文字都用手写体或标题字体。它们是为少数几个字设计的。'],
    ['Choosing by taste alone. A playful typeface on a legal notice says the wrong thing.', '只凭喜好选择。在法律告示上用俏皮的字体，语气就错了。']],
    fig: { k: 'duo', bad: card('script'), good: card('old') } }),
  pl('look', 'look', LOOK, [['The test shows single words and asks for the family, and shows pairs of pages where one uses too many typefaces.', '测验会出示单个词语，让你说出它属于哪一类字体；还会出示成对的页面，其中一个用了太多字体。']], { list: [
    ['Look at the ends of the strokes. Small finishing strokes mean serif. None means sans-serif.', '看笔画的末端。有小的装饰笔画是衬线体，没有就是无衬线体。'],
    ['Compare a narrow letter with a wide one. If i and m are equally wide, it is monospace.', '比较一个窄字母和一个宽字母。如果i和m一样宽，就是等宽字体。'],
    ['Does it look written with a pen or brush? Then it is script.', '看起来像用笔或毛笔写的吗？那就是手写体。'],
    ['On a page, count the typefaces. Bold and regular of one family count once. More than two is a flaw.', '在页面上数一数字体。同一个家族的粗体和常规体只算一种。超过两种就是问题。']], fig: { k: 'svg', svg: look4 } })
 ],
 cards: [
  { id: 'c1', at: 'serifs', q: ['Which word is set in a Didone?', '哪个词用的是迪多体？'], pics: [wordC('Rome', 'trans', 60), wordC('Rome', 'didone', 60), wordC('Rome', 'slab', 56)], a: 1,
    why: ['Heavy stems stand beside hairlines, and the serifs are flat thin lines without a curve. That is a Didone. The other two are a transitional face and a slab.', '粗重的竖画旁边是发丝般的细线，衬线是没有弧度的平直细线，这就是迪多体。另外两个是过渡体和粗衬线体。'] },
  { id: 'c2', at: 'sans', q: ['Which of these is the humanist sans-serif?', '哪一个是人文无衬线体？'], pics: [wordC('Prague', 'grot', 56), wordC('Prague', 'geo', 50), wordC('Prague', 'hum', 54)], a: 2,
    why: ['Look at the g: it has two storeys, as in a book face, and the ends of the strokes keep a trace of the pen. The other two have a simple g with one storey.', '看g：它是双层的，和书籍字体一样，笔画末端也带着一点笔意。另外两个的g是简单的单层结构。'] },
  { id: 'c3', at: 'measure', q: ['Which o remembers a broad pen held at an angle?', '哪一个o还记得斜握的扁头笔？'], pics: [ohC('old'), ohC('trans'), ohC('slab')], a: 0,
    why: ['Draw a line through its two thinnest places: it leans to the left. That tilted axis belongs to the old style. In the transitional o the thin places are exactly above each other, and the slab o is an even ring.', '穿过它最细的两处画一条线，这条线向左倾斜。倾斜的轴线属于旧体。过渡体的o最细的两处正好上下相对，粗衬线体的o是均匀的圆环。'] },
  { id: 'c4', at: 'pairing', q: ['On which page do title and text make a clear pair?', '哪一页的标题和正文搭配得清楚？'], pics: [pairC('grot', 500, 'hum'), pairC('trans', 400, 'old'), pairC('old', 600, 'grot')], a: 2,
    why: ['A serif title over sans-serif text: nobody can take the difference for an accident. The other pages pair two sans-serifs and two serifs that are nearly alike.', '衬线标题配无衬线正文，没有人会把这种差别当成意外。另外两页分别用了两种相近的无衬线体和两种相近的衬线体。'] },
  { id: 'c5', at: 'jobs', q: ['A traveller has to compare these times in a second. Which setting serves best?', '旅客要在一秒钟内比较这些时刻。哪一种排法最合适？'], pics: [timesC('grot'), timesC('mono'), timesC('script')], a: 1,
    why: ['Every figure has the same width, so hours stand under hours and minutes under minutes. In the other two the 1 is narrower than the other figures, and the colons wander from line to line.', '每个数字一样宽，所以小时对着小时，分钟对着分钟。另外两种的1比其他数字窄，冒号在每一行都会换位置。'] },
  { id: 'c6', at: 'few', make: count },
  { id: 'c7', at: 'hanzi', q: ['Which of these is Songti, the Chinese face of books?', '哪一个是宋体，也就是中文书籍常用的字体？'], pics: [hanC('kai'), hanC('hei'), hanC('song')], a: 2,
    why: ['Its level strokes are thin, its upright strokes are thick, and a small triangle sits at the end of each level stroke. The other two are Kaiti, with the movement of the brush, and Heiti, with one thickness throughout.', '它横细竖粗，每一横的末端有一个小三角。另外两个是楷体和黑体：楷体带着毛笔的动势，黑体处处一样粗。'] },
  { id: 'c8', at: 'break', q: ['This playbill mixes typefaces freely, yet it holds together. What holds it?', '这张海报随意混用字体，却仍然站得住。是什么把它撑住的？'], fig: l => playbill(1)(l), after: l => playbill(1, 1)(l), a: 1,
    opts: [['The typefaces are nearly alike', '这些字体彼此很相似'], ['All lines share one width and axis', '每一行共用同一宽度和轴线'], ['Every line has the same type size', '每一行的字号都相同']],
    why: ['The guides show it: each line runs from the same left edge to the same right edge, around one axis. That strict frame lets the voices differ.', '辅助线说明了这一点：每一行都从同一条左边线走到同一条右边线，围绕同一条轴线。有了这个严格的框架，各种声音才可以不同。'],
    wrong: [['Compare the first three lines: they could hardly differ more.', '比较前三行：它们的差别大得不能再大。'], null, ['The first line is several times taller than the last.', '第一行比最后一行高出好几倍。']] }
 ] });

})(globalThis);
