/* Make Your Mark: sheets 03 and 04. Form and construction, then lettering and wordmarks.
   The helpers the pictures and the proofs of these two sheets share are kept on LESSONS.F. */
(function (root) {
'use strict';
const C = root.MYM || require('./core.js'), MK = root.MK || require('./marks.js'), K = root.KIT || require('./kit.js'), LZ = root.LESSONS || require('./lessons.js');
const REAL = root.REAL || require('./real.js');
/* the credit of a real case: the real marks when they are shown (see real.js), the study's own credit when they are not */
const rsrc = (ids, old, more) => { if (!REAL.use(...ids)) return old; const x = REAL.src(...ids); return more ? [x[0] + ' ' + more[0], x[1] + more[1]] : x; };
/* is the mark shown from an artwork file (real-swap.js), not from the drawing in code? */
const isArt = id => !!(REAL.M[id] && REAL.M[id].art);

const { B, H } = LZ, T = C.STD, f1 = v => +(+v).toFixed(2), two = v => C.round(v, 2), pct = v => Math.round(v * 100);
const pxf = (spec, n, label, o) => `<figure class="k-pxf">${K.px(spec, n, o)}<figcaption>${label}</figcaption></figure>`, pxs = (...f) => `<div class="k-pxs">${f.join('')}</div>`;
const fit = (s, cx, cy, maxW, maxH, o = {}) => { const [W, Hh] = MK.size(s, o.lay), h = Math.min(maxH, maxW * Hh / W); return K.lock(s, cx, cy - h / 2, h, { ...o, cx: 1 }); };
/* anything drawn in a 100 by 100 box, placed at (x, y) and size px square */
const g100 = (x, y, size, body) => `<svg x="${f1(x)}" y="${f1(y)}" width="${f1(size)}" height="${f1(size)}" viewBox="0 0 100 100" overflow="visible">${body}</svg>`;
const pol = (cx, cy, r, a) => [cx + r * Math.sin(a * Math.PI / 180), cy - r * Math.cos(a * Math.PI / 180)];
const F = {};

/* ---------- marks with a second picture cut out of the first ---------- */
/* the outer shapes: where the cut sits and how large it may be */
F.OUT = {
  drop: { n: MK.G.drop.n, d: c => MK.G.drop.d(10, () => c, '#FFFFFF'), at: [50, 63], k: .38 },
  heart: { n: MK.G.heart.n, d: c => MK.G.heart.d(10, () => c, '#FFFFFF'), at: [50, 47], k: .38 },
  circle: { n: ['disc', '圆片'], d: c => `<path d="${MK.BOXD.circle}" fill="${c}"/>`, at: [50, 50], k: .56 },
  shield: { n: ['shield', '盾牌'], d: c => `<path d="${MK.BOXD.shield}" fill="${c}"/>`, at: [50, 45], k: .5 },
  hex: { n: ['hexagon', '六边形'], d: c => `<path d="${MK.BOXD.hex}" fill="${c}"/>`, at: [50, 50], k: .52 }
};
F.IN = ['leaf', 'bolt', 'spark', 'heart', 'drop', 'moon', 'house', 'flame'];
/* m: { out, in, c, c2, mode: 'cut' (the second picture is paper), 'over' (it is a second ink), 'none' }. o.bg the ground, o.hi a colour to point the cut out with */
F.cut = (m, o = {}) => { const U = F.OUT[m.out], bg = o.bg || '#FFFFFF', [ax, ay] = U.at, k = (m.k || 1) * U.k, col = m.mode === 'over' ? (m.c2 || '#F2B632') : (o.hi || bg);
  return U.d(m.c) + (m.mode === 'none' ? '' : `<g transform="translate(${f1(ax - 50 * k)} ${f1(ay - 50 * k)}) scale(${f1(k)})">${MK.G[m.in].d(12, () => col, m.c)}</g>`); };

/* ---------- marks built to a plan: spokes (strokes at measured angles) and tiles (rounded squares) ---------- */
/* The arms are never three at equal thirds and never a plain upright cross, so no plan here draws a three pointed star or a cross.
   { t: 'spokes', a: [angles clockwise from 12 o'clock], w: [weights], c } or { t: 'tiles', r: [four corner radii], gap, c }. o.hi: the part to point out, o.guides: the plan under it */
F.con = (m, o = {}) => { const hi = (i, c) => (o.hi === i ? K.MAG : c);
  /* four blocks laid like bricks, a wide one beside a narrow one and the other way round below: not a square of four equal panes */
  if (m.t === 'tiles') { const a = (84 - m.gap) / 2, n = 28, W = 84 - n - m.gap; return [[8, 8, W], [8 + W + m.gap, 8, n], [8, 8 + a + m.gap, n], [8 + n + m.gap, 8 + a + m.gap, W]].map(([x, y, w], i) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(a)}" rx="${m.r[i]}" fill="${hi(i, m.c)}"/>`).join(''); }
  const w0 = m.w.slice().sort((x, y) => x - y)[Math.floor(m.w.length / 2)];
  return (o.guides ? Array.from({ length: 24 }, (_, i) => { const [x, y] = pol(50, 50, 48, i * 15); return `<path d="M50 50L${f1(x)} ${f1(y)}" stroke="${K.CY}" stroke-width=".5" stroke-dasharray="2 2"/>`; }).join('') + `<circle cx="50" cy="50" r="48" fill="none" stroke="${K.CY}" stroke-width=".5"/>` : '')
    + m.a.map((a, i) => { const [x, y] = pol(50, 50, 42, a); return `<path d="M50 50L${f1(x)} ${f1(y)}" stroke="${hi(i, m.c)}" stroke-width="${m.w[i]}" fill="none"/>`; }).join('') + `<circle cx="50" cy="50" r="${f1(w0 / 2)}" fill="${m.c}"/>`; };
/* what breaks the plan: every stroke one weight, every angle a multiple of 15 degrees, every corner one radius */
F.conBad = m => { const odd = a => { const n = {}; a.forEach(v => { n[v] = (n[v] || 0) + 1; }); return a.findIndex(v => n[v] === 1 && a.length > 1 && Object.keys(n).length > 1); };
  if (m.t === 'tiles') { const i = odd(m.r); return i < 0 ? null : { what: 'r', i }; }
  const i = odd(m.w); if (i >= 0) return { what: 'w', i }; const j = m.a.findIndex(a => a % T.step !== 0); return j < 0 ? null : { what: 'a', i: j }; };

/* ---------- the white between letters, drawn ---------- */
const ROWS = Array.from({ length: 50 }, (_, i) => i * 2 + 1), EDGE = {};
const edge = ch => EDGE[ch] || (EDGE[ch] = ROWS.map(y => { let lo = Infinity, hi = -Infinity; for (const p of C.GLY[ch].p) for (let i = 0; i < p.length; i++) { const [x1, y1] = p[i], [x2, y2] = p[(i + 1) % p.length]; if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) { const x = x1 + (y - y1) / (y2 - y1) * (x2 - x1); lo = Math.min(lo, x); hi = Math.max(hi, x); } } return lo === Infinity ? null : [lo, hi]; }));
/* the nearest two letters come to each other when set `gap` apart */
F.near = (a, b, gap) => { const A = edge(a), Bb = edge(b), wa = C.GLY[a].w; let m = Infinity; for (let i = 0; i < 50; i++) if (A[i] && Bb[i]) m = Math.min(m, gap + wa - A[i][1] + Bb[i][0]); return m; };
F.nearest = (word, gaps) => Math.min(...gaps.map((g, i) => F.near(word[i], word[i + 1], g)));
F.wordW = (word, gaps) => word.split('').reduce((s, ch, i) => s + C.GLY[ch].w + (i < gaps.length ? gaps[i] : 0), 0);
/* the counted white between each pair, as shaded rows: the same space C.between measures. cols: one colour per space */
F.white = (word, gaps, x, y, h, cols) => { let px = 0, out = '';
  for (let i = 0; i < word.length - 1; i++) { const a = word[i], b = word[i + 1], wa = C.GLY[a].w, A = edge(a), Bb = edge(b), bx = px + wa + gaps[i]; let d = '';
    ROWS.forEach((ry, j) => { const ra = A[j] ? Math.min(C.DEPTH, wa - A[j][1]) : C.DEPTH, lb = Bb[j] ? Math.min(C.DEPTH, Bb[j][0]) : C.DEPTH, xa = px + wa - ra, xb = bx + lb; if (xb > xa) d += `M${f1(xa)} ${ry - 1}H${f1(xb)}V${ry + 1}H${f1(xa)}Z`; });
    out += `<path d="${d}" fill="${cols[i % cols.length]}"/>`; px = bx; }
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(h / 100)})">${out}</g>`; };
/* where the middle of each space is, in px from the left of the word */
F.mids = (word, gaps, h) => { let px = 0; return gaps.map((g, i) => { const m = px + C.GLY[word[i]].w + g / 2; px += C.GLY[word[i]].w + g; return m * h / 100; }); };
/* words whose letters can all be spaced to equal white without touching, and the white each space gets */
F.WORDS = ['NOVA', 'WAVE', 'HOME', 'MOVE', 'TAVO', 'VOLT', 'TOWN', 'HALO', 'MOAT', 'OVEN', 'MAVE', 'NOVI']; F.AREA = 3000;
F.kern = word => C.kernFor(word, F.AREA).map(Math.round);

/* ---------- typefaces: what each family is made of, measured, and what it says ---------- */
F.FACES = ['serif', 'slab', 'geo', 'grot', 'script', 'round', 'mono', 'cond'];
const con = k => C.round(1 / MK.FONT[k].thin, 1);
F.TRAIT = {
  serif: { says: ['tradition, luxury, authority', '传统、奢华、权威'], by: [`Thick strokes about ${con('serif')} times the thin ones, ending in fine serifs.`, `粗笔画大约是细笔画的 ${con('serif')} 倍，笔画末端带着细细的衬线。`] },
  slab: { says: ['sturdy, hand built, honest', '结实、手工、实在'], by: ['Serifs as thick as the stems, like blocks.', '衬线和竖笔一样粗，像一块块方砖。'] },
  geo: { says: ['modern, precise, clean', '现代、精确、干净'], by: ['Built from circles and straight lines. Every stroke has the same weight.', '由圆和直线搭成，所有笔画一样粗。'] },
  grot: { says: ['neutral, clear, official', '中性、清楚、正式'], by: ['No serifs, almost no contrast, no decoration. It adds nothing of its own.', '无衬线，笔画粗细接近，看起来简洁、中性。'] },
  script: { says: ['personal, hand written, festive', '亲切、手写、喜庆'], by: ['Slanted, joined letters, as if written with a pen.', '倾斜、连笔的字，像用笔写出来的。'] },
  round: { says: ['friendly, soft, for children', '友好、柔和、适合孩子'], by: ['Every stroke ends in a half circle.', '每一笔的末端都是一个半圆。'] },
  mono: { says: ['technical, exact, machine made', '技术、精确、机器感'], by: ['Every letter takes the same width, like a typewriter or code.', '每个字母占的宽度都一样，像打字机或代码。'] },
  cond: { says: ['compact, urgent, fits long names', '紧凑、急促、装得下长名字'], by: [`Letters about ${MK.FONT.cond.cw} of their height wide, a quarter narrower than a normal sans.`, `字母的宽度大约是高度的 ${MK.FONT.cond.cw}，比普通无衬线体窄四分之一。`] }
};
F.contrast = con;
/* the thinnest stroke of a wordmark, in hundredths of its height, and the smallest height in px that keeps it 1 px thick */
F.thin = s => MK.facts(s).thin; F.minH = s => Math.ceil(100 * T.minPx / F.thin(s));
/* a logo drawn into a box w by h without keeping its proportions: how a stretched logo comes about */
F.stretch = (spec, x, y, w, h, o = {}) => { const { b, W, H: Hh } = MK.body(spec, o); return `<svg x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="none" overflow="visible">${b}</svg>`; };
LZ.F = F;

const AO = (x, y, h, c) => K.glyph('A', x, y, h, c) + K.glyph('O', x + 104 * h / 100, y, h, c);
const NEG = [
  { out: 'drop', in: 'leaf', c: '#0B6E4F', t: ['A garden watering service. The ink draws a drop. The leaf is not printed at all: it is the paper showing through.', '这家公司为花园提供灌溉服务。水滴是用油墨印出来的。再看看水滴里的叶子，那部分没有印墨，露出的是纸张的本色。'] },
  { out: 'heart', in: 'bolt', c: '#B3261E', t: ['A charity that teaches people to restart a heart. One ink draws the heart, and the paper draws the spark.', '这家慈善机构教人如何进行心脏急救。印刷时只印心形，中间留出一道闪电的形状。'] },
  { out: 'shield', in: 'house', c: '#1F3A93', t: ['A home insurer. The shield is ink and the house is paper. The door of the house is ink again.', '这家保险公司提供房屋保险。盾牌上留出房屋的轮廓，房屋中间再印上一扇门。整个图案只用一种油墨。'] }
];
/* the letters of the arrow study: a capital E whose middle arm stands at the height of the small x, and a small x */
const EX_E = 'M0 0H66V19H20V34H66V54H20V81H66V100H0Z', EX_X = 'M0 34H24L35 49.8L46 34H70L47 67L70 100H46L35 84.2L24 100H0L23 67Z', EX_ARROW = 'M20 54H66V34L89 67L66 100V81H20Z';
/* a play triangle w wide pointing right, with the middle of its box at (cx, cy) */
const tri = (cx, cy, w, c) => { const hh = w / Math.sqrt(3); return `<path d="M${f1(cx - w / 2)} ${f1(cy - hh)}L${f1(cx + w / 2)} ${f1(cy)}L${f1(cx - w / 2)} ${f1(cy + hh)}Z" fill="${c}"/>`; };
F.tri = tri;
const overSays = r => (r < T.over[0] ? 0 : r > T.over[1] ? 2 : 1), cenSays = d => (d < T.centre[0] ? 0 : d > T.centre[1] ? 2 : 1);

/* ================= 03 · form and construction ================= */
LZ.add({ id: 'form', plates: [
  { id: 'ground', k: 'idea', h: ['Every mark is two shapes', '每个标志都是两个形状'],
    p: [['When you draw a mark you draw two things at once. The figure is what the ink makes. The ground is what the paper keeps: the holes inside the letters and the gaps between the parts.', '画标志时，你也在决定留白的形状。印在纸上的图案是“图”，衬托它的空白是“底”。字母内部和图形之间的空隙也属于留白。'],
      ['Beginners look only at the figure. Designers look at the ground just as hard, because a cramped or lumpy ground makes the whole mark look wrong even when every stroke is right.', '试着只看字母之间的空白。如果一处很宽，另一处却挤成一条细缝，即使每个字母单独看都没问题，排在一起也会显得不协调。'],
      ['Press the switch to colour the ground. These two letters leave three shapes of paper: one inside the A, one inside the O, and one between them.', '打开开关，把背景标出来。留意 A 和 O 各自围出的空白，再看看两个字母之间还留出了什么形状。']],
    ctl: [{ id: 'g', k: 't', n: ['Colour the ground', '给底涂上颜色'], v: 0 }],
    fig: (L, s) => K.svg(360, 240, (s.g ? K.rect(60, 44, 240, 132, '#BFE6F4') : K.rect(60, 44, 240, 132, '#FFFFFF', { s: K.LINE })) + AO(82, 60, 100, s.g ? '#C9CDD3' : K.INK)
      + K.cap(180, 28, s.g ? (L ? '底：纸留下的形状' : 'the ground: what the paper keeps') : (L ? '图：油墨画出的形状' : 'the figure: what the ink makes'), { a: 'middle', c: s.g ? K.CYT : K.INK })
      + (s.g ? [[128, 106, 1], [236, 110, 2], [180, 76, 3]].map(([x, y, n]) => K.circ(x, y, 9, K.CYT) + K.t(x, y + 4, n, { a: 'middle', c: '#FFF', w: 700 })).join('') : '')
      + K.t(180, 204, s.g ? (L ? '三块纸：A 的里面，O 的里面，两者之间' : 'three shapes of paper: in the A, in the O, between them') : (L ? '两个字母，一种油墨' : 'two letters, one ink'), { a: 'middle', f: 'sans', sz: 11.5, c: K.INK })) },
  { id: 'neg', k: 'how', h: ['Negative space: a second picture made of paper', '负空间：用纸做出第二幅画'],
    p: [['If the ground is a shape, it can be a picture. Cut a second picture out of the first and the mark says two things with one ink. Designers call the cut out part negative space.', '画一滴水，在中间留出一片叶子的形状。你只印了水滴，顾客却能同时看到水滴和叶子。像这样利用图形内部或周围的留白，就是在设计负空间。'],
      ['The rule this game uses: the second picture has the colour of the paper, and the mark still needs only one ink. A second picture printed on top in another colour is not negative space. It is just two pictures.', '怎么判断叶子是留白还是印上去的？想象一下把标志印在牛皮纸上。如果叶子也变成了牛皮纸的颜色，说明它是留出来的。如果还得另印一种颜色，就不符合本题的要求。'],
      ['It is worth the trouble because it costs nothing to print, it survives one colour, and people who find the second picture remember the mark.', '这样做只需一种油墨，印成单色也能看出两幅图案。顾客自己发现了藏在里面的叶子，往往更容易记住这个标志。']],
    ctl: [{ id: 'm', k: 's', o: [['Drop and leaf', '水滴和叶子'], ['Heart and spark', '心和电火花'], ['Shield and house', '盾牌和房子']], v: 0, n: ['Mark', '标志'] }, { id: 'hi', k: 't', n: ['Point out the paper picture', '指出纸做的那幅画'], v: 0 }],
    fig: (L, s) => { const m = NEG[s.m], U = F.OUT[m.out];
      return K.svg(360, 240, K.crop(24, 30, 170, 170) + g100(34, 40, 150, F.cut({ ...m, mode: 'cut' }, { hi: s.hi ? K.MAG : null }))
        + g100(252, 30, 56, F.cut({ ...m, mode: 'none' })) + K.t(280, 104, (L ? '油墨：' : 'ink: ') + U.n[L], { f: 'sans', sz: 11, c: K.INK, a: 'middle' })
        + K.rect(252, 122, 56, 56, K.SOFT, { r: 4 }) + g100(260, 130, 40, MK.G[m.in].d(12, () => (s.hi ? K.MAG : '#FFFFFF'), K.SOFT)) + K.t(280, 196, (L ? '纸：' : 'paper: ') + MK.G[m.in].n[L], { f: 'sans', sz: 11, c: s.hi ? K.MAG : K.INK, a: 'middle' })
        + K.cap(110, 222, L ? '两幅画，一种油墨' : 'two pictures, one ink', { a: 'middle', c: K.INK })); },
    note: (L, s) => NEG[s.m].t[L] },
  { id: 'arrow', k: 'real', h: ['An arrow nobody printed', '一支没有人印上去的箭头'],
    p: [['In 1994 Lindon Leader, a designer at Landor Associates in San Francisco, drew a new wordmark for the delivery company FedEx. Between the capital E and the small x, the white space forms an arrow pointing to the right.', '1994 年，旧金山朗涛设计公司的林登·利德为联邦快递设计了新字标。看看 FedEx 中的大写 E 和小写 x，你能在这两个字母之间找到一支向右的箭头吗？'],
      ['Nothing was added to make it. The arrow appears only because the two letters were drawn and fitted so that the paper between them has that shape.', '这支箭头没有单独画出来。设计师调整了两个字母的轮廓和间距，让它们之间的空白恰好形成箭头。'],
      REAL.use('fedex') ? ['The picture is the wordmark, redrawn by this game. Press the switch to fill in the arrow.', '这张图是本游戏重画的字标。按下开关，把箭头填上颜色。'] : ['The picture uses letters drawn by this game and an invented word, to show the idea. Press the switch to fill in the arrow.', '这张图用的是游戏自己画的字母和一个编出来的词，只为说明这个想法。按下开关，把箭头填上颜色。']],
    src: rsrc(['fedex'], ['After Lindon Leader at Landor Associates, the FedEx wordmark, 1994. A study of the idea drawn by the game with its own letters, not the trademark.', '仿朗涛设计公司林登·利德 1994 年的联邦快递字标。这是游戏用自己的字母画的示意图，只说明想法，不是商标本身。']),
    ctl: [{ id: 'hi', k: 't', n: ['Fill in the arrow', '把箭头填上颜色'], v: 0 }],
    fig: (L, s) => REAL.use('fedex') ? K.svg(360, 240, REAL.m('fedex', 39, 78, 82, { arrow: s.hi ? K.MAG : null }) + K.cap(180, 30, L ? '林登·利德，1994' : 'Lindon Leader, 1994', { a: 'middle', c: K.MAG }) + K.cap(180, 204, s.hi ? (L ? '箭头是纸，不是油墨' : 'the arrow is paper, not ink') : (L ? '看 E 和 x 之间' : 'look between the E and the x'), { a: 'middle', c: K.INK }))
      : K.svg(360, 240, `<g transform="translate(36 56) scale(1.25)">${K.glyph('H', 0, 0, 100)}<g transform="translate(94 0)"><path d="${EX_E}" fill="${K.INK}"/>${s.hi ? `<path d="${EX_ARROW}" fill="${K.MAG}"/>` : ''}<path d="${EX_X}" transform="translate(66 0)" fill="${K.INK}"/></g></g>`
      + K.cap(180, 30, L ? '仿林登·利德，1994' : 'after Lindon Leader, 1994', { a: 'middle', c: K.MAG }) + K.cap(180, 214, s.hi ? (L ? '箭头是纸，不是油墨' : 'the arrow is paper, not ink') : (L ? '一个编出来的词' : 'an invented word'), { a: 'middle', c: K.INK })) },
  { id: 'build', k: 'how', h: ['Construction: a few parts, repeated', '结构：几样零件，反复使用'],
    p: [['A well made mark is built like a kit. It has one stroke weight, one corner radius, and angles taken from a short list. The eye reads that sameness as care, even without knowing why.', '仔细看一个几何标志，你会发现许多细节反复出现。比如几条线一样粗，几个圆角弯曲的程度也相同。正是这些细节，让各部分看起来协调。'],
      [`The rule here: every stroke has the same weight, every angle is a multiple of ${T.step}° (so 0°, 15°, 30°, 45° and so on), and every corner uses the same radius.`, `这道练习有三个要求。所有笔画要一样粗，所有圆角的半径要相同，线条的角度则要取 ${T.step}° 的倍数，例如 0°、15°、30° 或 45°。`],
      ['This mark starts with one arm that is thinner and slightly turned. Move the two sliders until both readings pass. Notice how small the fault was, and how clearly you felt it.', '图中有一条分支比其他分支略细，角度也偏了一点。拖动两个滑块，试着把粗细和角度都调到合格。再对比修改前后的图形，你能看出区别吗？']],
    ctl: [{ id: 'a', k: 'r', min: 90, max: 150, step: 1, v: 127, n: ['Angle of the magenta arm', '洋红色那条臂的角度'], u: '°' }, { id: 'w', k: 'r', min: 4, max: 16, step: 1, v: 7, n: ['Its weight', '它的粗细'] }],
    fig: (L, s) => { const m = { t: 'spokes', a: [0, s.a, 225], w: [10, s.w, 10], c: K.INK }, okA = s.a % T.step === 0, okW = s.w === 10;
      return K.svg(360, 240, g100(16, 28, 184, F.con(m, { guides: 1, hi: 1 })) + K.cap(108, 226, L ? `青色线：每 ${T.step}° 一条` : `cyan lines: every ${T.step}°`, { a: 'middle', c: K.CYT })
        + K.cap(216, 50, L ? '笔画粗细' : 'stroke weights') + K.t(216, 70, `10 · ${s.w} · 10`, { f: 'sans', sz: 15, c: K.INK, w: 700 }) + H.verdict(216, 90, okW, okW ? (L ? '同一种粗细' : 'one weight') : (L ? '有一条不一样' : 'one is different'))
        + K.cap(216, 130, L ? '角度' : 'angles') + K.t(216, 150, `0° · ${s.a}° · 225°`, { f: 'sans', sz: 15, c: K.INK, w: 700 }) + H.verdict(216, 170, okA, okA ? (L ? `都是 ${T.step}° 的倍数` : `multiples of ${T.step}°`) : (L ? `不是 ${T.step}° 的倍数` : 'not a multiple'))); },
    note: (L, s) => (s.a % T.step === 0 && s.w === 10 ? (L ? '现在三条臂是同一套零件了。' : 'Now the three arms belong to one kit.') : (L ? '还有读数没通过：一条臂和另外两条不是一套。' : 'A reading still fails: one arm does not belong with the other two.')) },
  { id: 'grid', k: 'how', h: ['The grid keeps the gaps equal', '网格让间隔保持相等'],
    p: [['Designers draw marks on a grid of equal units. Every edge sits on a line, so widths and gaps come out as whole units and repeat by themselves.', '在等距网格上画图，像在方格纸上写字。把图形的边缘对准网格线，数一数占了几格，就能检查各处的宽度和间距是否一致。'],
      ['Move the middle bar. On the grid both gaps are 2 units and the three bars read as one rising rhythm. Half a unit off, and the bars look like an accident.', '试着移动中间的柱子。它居中时，左右各空出 2 格，三根柱子从左到右依次升高。只要把它挪开半格，你就会发现一边挤，另一边空。'],
      ['The grid is a tool for drawing, not a thing to show. It is removed before the mark is delivered, and comes back only in the guidelines to explain how the mark is built.', '网格用来辅助绘图。交付标志前，记得隐藏这些辅助线。需要在规范手册里说明标志的结构时，再把网格展示出来。']],
    ctl: [{ id: 'd', k: 'r', min: -3, max: 3, step: 1, v: 3, n: ['Move the middle bar', '移动中间的柱子'], show: v => (v > 0 ? '+' : '') + v / 2 + ' u' }],
    fig: (L, s) => { const u = 15, x0 = 20, y0 = 30, d = s.d / 2, bar = (x, hgt, c) => K.rect(x0 + x * u, y0 + (11 - hgt) * u, 2 * u, hgt * u, c), g1 = 2 + d, g2 = 2 - d, ok = d === 0;
      return K.svg(360, 240, K.grid(x0, y0, 12 * u, 12 * u, u) + bar(1, 4, K.INK) + bar(5 + d, 7, ok ? K.INK : K.MAG) + bar(9, 10, K.INK)
        + K.dim(x0 + 3 * u, y0 + 11.6 * u, x0 + (5 + d) * u, y0 + 11.6 * u, g1 + ' u', { side: 'b' }) + K.dim(x0 + (7 + d) * u, y0 + 11.6 * u, x0 + 9 * u, y0 + 11.6 * u, g2 + ' u', { side: 'b' })
        + K.cap(216, 50, L ? '两个间隔' : 'the two gaps') + K.t(216, 70, `${g1} u · ${g2} u`, { f: 'sans', sz: 15, c: K.INK, w: 700 }) + H.verdict(216, 90, ok, ok ? (L ? '相等，都在线上' : 'equal, on the lines') : (L ? '不相等，偏离网格' : 'unequal, off grid'))
        + K.cap(216, 130, L ? '缩小以后' : 'when small') + g100(216, 140, 44, `<g transform="translate(-13.3 -20) scale(.556)">${K.rect(15, 105, 30, 60, K.INK) + K.rect(75 + d * 15, 60, 30, 105, K.INK) + K.rect(135, 15, 30, 150, K.INK)}</g>`)); },
    note: (L, s) => (s.d === 0 ? (L ? '每条边都在网格线上，两个间隔都是 2 个单位。' : 'Every edge is on a grid line and both gaps are 2 units.') : (L ? `间隔是 ${2 + s.d / 2} 和 ${2 - s.d / 2} 个单位：不相等。` : `The gaps are ${2 + s.d / 2} and ${2 - s.d / 2} units: unequal.`)) },
  { id: 'aicher', k: 'real', h: ['One grid for every sport', '所有运动项目，同一张网格'],
    p: [['Otl Aicher was appointed lead designer of the 1972 Munich Olympic Games in 1966. Visitors would come from all over the world, so the signs for each sport had to work without words.', '1966 年，奥托·艾舍被任命为 1972 年慕尼黑奥运会的首席设计师。观众来自世界各地，所以每个运动项目的标识都必须不靠文字就能看懂。'],
      ['His team built every pictogram on one grid of upright, level and 45 degree lines. Each figure is made of the same few parts: a round head and straight limbs that follow the grid.', '团队画每个图标时都用同样的网格，里面只有横线、竖线和 45 度斜线。运动员的头用圆形表示，四肢则用沿着网格方向的直线来画。'],
      ['Because the parts and the angles repeat, every sport looks like a member of one family. That is the practical use of construction: it lets many drawings, or many designers, speak with one voice.', '反复使用相同的基本形状和角度，各个项目的图标就有了共同的特征。只要遵循同一套结构规则，即使由不同设计师分头绘制，整套图标也能保持统一。']],
    src: rsrc(['munich_run'], ['After Otl Aicher and his team, pictograms for the Munich Olympic Games, 1972. A study of the method drawn by the game, not one of the original pictograms.', '仿奥托·艾舍及其团队为 1972 年慕尼黑奥运会设计的图标。这是游戏为说明方法而画的示意图，不是原图标中的任何一个。'], ['The runner is built from memory on Aicher’s rule and may differ from the original in its details.', '这个跑步的人是凭记忆按艾舍的规则搭出来的，细节可能和原图标不同。']),
    ctl: [{ id: 'g', k: 't', n: ['Show the grid', '显示网格'], v: 1 }],
    fig: (L, s) => { const u = 16, x0 = 40, y0 = 24, P = (x, y) => `${x0 + x * u} ${y0 + y * u}`, st = d => K.path(d, '', { s: K.INK, sw: 13 }); let diag = '';
      for (let i = -11; i <= 11; i++) { const a = Math.max(0, i), b = Math.min(12, 12 + i); diag += `M${P(a, a - i)}L${P(b, b - i)}M${P(a, 12 - a + i)}L${P(b, 12 - b + i)}`; }
      return K.svg(360, 240, (s.g ? K.grid(x0, y0, 12 * u, 12 * u, u) + `<path d="${diag}" stroke="${K.CY}" stroke-width=".4" opacity=".5" fill="none"/>` : '')
        + (REAL.use('munich_run') ? REAL.m('munich_run', x0, y0, 12 * u) : K.circ(x0 + 8 * u, y0 + 1.5 * u, 14, K.INK) + st(`M${P(7, 3)}L${P(5, 5)}L${P(5, 7)}`) + st(`M${P(7, 3)}L${P(9, 3)}L${P(10, 2)}`) + st(`M${P(6, 4)}L${P(4, 4)}L${P(3, 5)}`) + st(`M${P(5, 7)}L${P(7, 7)}L${P(7, 10)}L${P(8, 10)}`) + st(`M${P(5, 7)}L${P(3, 9)}L${P(1, 9)}`))
        + K.cap(250, 60, L ? '零件' : 'the parts') + K.circ(260, 84, 9, K.INK) + K.t(278, 88, L ? '一个圆头' : 'one round head', { f: 'sans', sz: 11, c: K.INK }) + K.path('M252 112H270', '', { s: K.INK, sw: 9 }) + K.t(278, 116, L ? '一种粗细' : 'one weight', { f: 'sans', sz: 11, c: K.INK })
        + K.cap(250, 152, L ? '角度' : 'the angles') + K.path('M254 190V168M254 190H276M254 190L270 174', '', { s: K.CYT, sw: 1.5 }) + K.t(284, 184, '0° · 45° · 90°', { f: 'sans', sz: 11, c: K.INK, w: 700 })
        + K.cap(352, 226, REAL.use('munich_run') ? (L ? '艾舍，1972' : 'Aicher, 1972') : L ? '仿艾舍，1972' : 'after Aicher, 1972', { c: K.MAG, a: 'end' })); } },
  { id: 'over', k: 'how', h: ['A circle must be bigger to look equal', '圆要画大一点，看起来才一样大'],
    p: [['Draw a square and a circle with the same height and the circle looks smaller. It is smaller: it touches the guide lines at four points only, and covers 79% of the square.', '把一个圆和一个正方形画得一样高，为什么圆看起来还是小一点？看看四周的参考线。正方形有四条边贴着线，圆却只有四个点碰到线，面积也只有正方形的约 79%。'],
      [`So designers let round shapes poke past the lines. This is called overshoot. In this game a circle looks as large as a square when it is ${T.over[0]} to ${T.over[1]} times as wide. At 1.13 the two have the same area.`, `要让两者看起来差不多大，可以把圆稍微放大，让它越过参考线。这种视觉补偿叫作“出线”。本题把圆的直径调到正方形边长的 ${T.over[0]} 到 ${T.over[1]} 倍就算合适。放大到约 1.13 倍时，两者的实际面积才相等。`],
      ['Drag the slider and watch the cyan lines. Pointed shapes need the same help: the tip of a triangle also goes past the line.', '拖动滑块，看看圆的边缘超出了青色参考线多少。换成三角形也有类似的现象，尖角往往要超出参考线一点，才显得一样高。']],
    ctl: [{ id: 'd', k: 'r', min: 100, max: 124, step: 1, v: 100, n: ['Circle width', '圆的宽度'], show: v => (v / 100).toFixed(2) + ' ×' }],
    fig: (L, s) => { const S = 96, r = s.d / 100, D = S * r, say = overSays(r);
      return K.svg(360, 240, K.rect(44, 62, S, S, K.INK) + K.circ(248, 110, D / 2, K.INK) + K.gd('M24 62H336M24 158H336', { w: 1 })
        + K.cap(92, 184, L ? '方：100%' : 'square: 100%', { a: 'middle' }) + K.cap(248, 184, (L ? '圆的面积：' : 'circle area: ') + Math.round(Math.PI / 4 * r * r * 100) + '%', { a: 'middle' })
        + (r > 1 ? K.t(248 + D / 2 + 6, 60, '+' + Math.round((r - 1) * 50) + '%', { sz: 9.5, c: K.MAG, w: 700 }) : '')
        + K.rect(92, 204, 176, 24, say === 1 ? '#E3F3EA' : '#FBE9E7', { r: 12 }) + K.t(180, 220, [L ? '圆看起来偏小' : 'the circle looks smaller', L ? '看起来一样大' : 'they look equal', L ? '圆看起来偏大' : 'the circle looks larger'][say], { a: 'middle', f: 'sans', sz: 12, c: say === 1 ? K.OK : K.NO, w: 700 })
        + K.cap(180, 30, (L ? '圆的宽度是方的 ' : 'the circle is ') + r.toFixed(2) + (L ? ' 倍' : ' × the square'), { a: 'middle', c: K.MAG })); },
    note: (L, s) => { const r = s.d / 100, say = overSays(r); return [L ? `${r.toFixed(2)} 倍：不到 ${T.over[0]}，圆显得小。` : `${r.toFixed(2)} times: under ${T.over[0]}, so the circle looks small.`, L ? `${r.toFixed(2)} 倍：在 ${T.over[0]} 到 ${T.over[1]} 之间，两者看起来一样大。` : `${r.toFixed(2)} times: between ${T.over[0]} and ${T.over[1]}, so they look equal.`, L ? `${r.toFixed(2)} 倍：超过 ${T.over[1]}，圆显得大。` : `${r.toFixed(2)} times: over ${T.over[1]}, so the circle looks large.`][say]; } },
  { id: 'centre', k: 'how', h: ['The middle of the box is not the middle', '外框的正中不是真正的中心'],
    p: [['Centre a play triangle in a circle with a ruler and it looks pushed to the left. The ruler centres the box around the triangle, but most of the triangle sits in the left half of that box.', '画播放按钮时，明明用软件把三角形放在了圆心，怎么看着还偏左？软件居中对齐的是三角形的外框。看看朝右的三角形就知道，它左边宽、右边尖，大部分面积都集中在左半边。'],
      [`The eye balances weight, not boxes. Move the triangle toward its point by ${T.centre[0]} to ${T.centre[1]} of its width and it looks centred. At one sixth (0.17) its centre of weight sits exactly on the middle of the circle.`, `试着把三角形往右挪一点。在本题中，向右移动的距离相当于三角形宽度的 ${T.centre[0]} 到 ${T.centre[1]} 时，就算视觉居中。移到约六分之一处（0.17），三角形的重心正好落在圆心上。`],
      ['The magenta dot is the centre of weight of the triangle. The cyan cross is the middle of the circle. Bring them together.', '洋红色的点标出了三角形的重心，青色十字标出了圆心。试着移动三角形，让两个标记重合。']],
    ctl: [{ id: 'd', k: 'r', min: 0, max: 30, step: 1, v: 0, n: ['Move toward the point', '朝尖的方向移动'], show: v => (v / 100).toFixed(2) }],
    fig: (L, s) => { const W = 72, sh = s.d / 100 * W, cx = 106, cy = 118, say = cenSays(s.d / 100), hh = W / Math.sqrt(3);
      return K.svg(360, 240, K.circ(cx, cy, 82, K.INK) + tri(cx + sh, cy, W, '#FFFFFF') + K.rect(cx + sh - W / 2, cy - hh, W, 2 * hh, 'none', { s: K.CY, dash: '3 3' })
        + K.gd(`M${cx - 90} ${cy}H${cx + 90}M${cx} ${cy - 90}V${cy + 90}`, { solid: 1 }) + K.circ(cx + sh - W / 6, cy, 4, K.MAG)
        + K.cap(206, 60, L ? '移动了' : 'moved by') + K.t(206, 82, (s.d / 100).toFixed(2) + (L ? ' 个宽度' : ' of its width'), { f: 'sans', sz: 15, c: K.INK, w: 700 })
        + K.cap(206, 116, L ? '重心离圆心' : 'weight off centre') + K.t(206, 138, Math.abs(Math.round((s.d / 100 - 1 / 6) * 100)) + (L ? '% 宽度' : '% of its width'), { f: 'sans', sz: 15, c: K.INK, w: 700 })
        + H.verdict(206, 172, say === 1, [L ? '看起来偏左' : 'looks pushed left', L ? '看起来居中' : 'looks centred', L ? '看起来偏右' : 'looks pushed right'][say])
        + K.cap(206, 206, L ? '虚线：三角形的外框' : 'dashes: its box', { c: K.CYT })); },
    note: (L, s) => { const d = s.d / 100, say = cenSays(d); return [L ? `移动 ${d.toFixed(2)}：不到 ${T.centre[0]}，看起来还偏左。` : `Moved ${d.toFixed(2)}: under ${T.centre[0]}, so it still looks pushed left.`, L ? `移动 ${d.toFixed(2)}：在 ${T.centre[0]} 到 ${T.centre[1]} 之间，看起来居中。` : `Moved ${d.toFixed(2)}: between ${T.centre[0]} and ${T.centre[1]}, so it looks centred.`, L ? `移动 ${d.toFixed(2)}：超过 ${T.centre[1]}，又偏右了。` : `Moved ${d.toFixed(2)}: over ${T.centre[1]}, so now it looks pushed right.`][say]; } },
  { id: 'use', k: 'why', h: ['Where these corrections are used', '这些修正用在哪里'],
    p: [['These are not tricks for special cases. Every typeface you read has them: the round letters reach a little above and below the flat ones, or the O would look too small beside the H.', '翻开一本书，找找并排的 O 和 H。仔细看，O 的顶端和底端往往会比 H 略微伸出一点。要是上下完全对齐，O 反而显得小了。'],
      ['Icon sets build them into their grids. Google’s Material icons are drawn on a 24 unit grid where a square fills 18 units and a circle fills 20, so the circle is 1.11 times as wide.', '设计整套图标时，可以把这种补偿直接写进网格规范。以谷歌的 Material 图标为例，网格宽 24 个单位，正方形边长占 18 个单位，圆的直径占 20 个单位，约为正方形边长的 1.11 倍。'],
      ['And every play button on every screen has its triangle moved toward the point. Switch the corrections off to see the measured versions, which a ruler calls right and the eye calls wrong.', '播放按钮里的三角形也常常向尖角的方向挪一点。关掉视觉修正，再看看只按外框居中的版本。你觉得哪一个更像是放在了正中间？']],
    ctl: [{ id: 'on', k: 't', n: ['Corrections', '修正'], v: 1 }],
    fig: (L, s) => { const on = s.on, col = (x, label) => H.panel(x, 34, 108, 150, label), o = on ? 1 : 100 / 104;
      return K.svg(360, 240, col(10, L ? '字母' : 'letters') + K.glyph('H', 20, 82, 44) + `<g transform="translate(86 104) scale(.44 ${f1(.44 * o)}) translate(-50 -50)"><path d="${C.glyphPath('O')}" fill="${K.INK}" fill-rule="evenodd"/></g>` + K.gd('M14 82H114M14 126H114', { w: .8 })
        + col(126, L ? '图标网格' : 'icon grid') + K.grid(138, 62, 84, 84, 3.5, { op: .25 }) + K.rect(138 + 10.5, 62 + 10.5, 63, 63, 'none', { s: K.INK, sw: 2 }) + K.circ(180, 104, on ? 35 : 31.5, 'none', { s: K.MAG, sw: 2 }) + K.t(180, 166, on ? (L ? '方 18 · 圆 20' : 'square 18, circle 20') : (L ? '方 18 · 圆 18' : 'square 18, circle 18'), { a: 'middle', sz: 8.5, c: K.INK, w: 700, f: 'sans' })
        + col(242, L ? '播放按钮' : 'play button') + K.circ(296, 104, 40, K.INK) + tri(296 + (on ? 34 / 6 : 0), 104, 34, '#FFFFFF') + K.gd('M296 60V148M252 104H340', { solid: 1, w: .6 })
        + K.cap(180, 20, on ? (L ? '修正过：眼睛说对' : 'corrected: right to the eye') : (L ? '按尺子量：眼睛说不对' : 'measured: right to the ruler only'), { a: 'middle', c: on ? K.OK : K.NO })
        + K.t(64, 204, on ? (L ? 'O 上下各出线 2%' : 'O overshoots 2%') : (L ? 'O 正好碰线' : 'O stops at the lines'), { a: 'middle', sz: 9, c: K.MUT }) + K.t(296, 204, on ? (L ? '移动了 0.17' : 'moved 0.17') : (L ? '没有移动' : 'not moved'), { a: 'middle', sz: 9, c: K.MUT })); } },
  { id: 'hanzi', k: 'real', h: ['Two characters, two pictures, one figure', '两个字，两幅画，一个图形'],
    p: [['A figure can also carry two meanings by itself. In 1949 China’s railways called for an emblem and received over 3,200 entries. The design by Chen Yuchang was ordered into use on 19 January 1950. Its upper part is the Chinese character for people, ren, drawn like the front of a locomotive. Its lower part is the character for work, gong, drawn like a rail seen end on.', '同一个图形，既可以是汉字，也可以是实物。1949 年，中国铁路面向公众征集路徽，收到了三千二百多件作品。1950 年 1 月 19 日，陈玉昶的方案获准启用。看路徽的上半部，既像一个“人”字，又像迎面开来的火车头。再看下半部，既是“工”字，也是钢轨的横截面。'],
      ['In 1980 Kan Tai-keung designed a mark for the Bank of China group in Hong Kong. It joins an old round coin with a square hole to the character zhong, which means middle and is the first character of the word for China. The head office adopted it for the whole bank in 1986.', '1980 年，靳埭强为香港的中银集团设计标志。他用一条竖线贯穿古钱币中央的方孔，让人一眼就能认出“中”字。1986 年，中国银行总行决定统一使用这枚行徽。'],
      ['Both marks are drawn with one weight of line and a handful of parts, so they stay clear when cast in metal or printed very small. Choose a mark to see how the two readings share one figure.', '这两个标志用的基本形状很少，线条粗细也很统一，所以铸成金属或缩小印刷时依然清晰。选一个标志，看看哪些线条既构成了汉字，又勾勒出了实物。']],
    src: rsrc(['chinarailway', 'bankofchina'], ['After Chen Yuchang, the China Railway emblem, 1950, and after Kan Tai-keung, the Bank of China mark, 1980. Studies of the two ideas drawn by the game, not the trademarks.', '仿陈玉昶 1950 年的中国铁路路徽，以及靳埭强 1980 年的中国银行行标。这是游戏为说明两个想法而画的示意图，不是商标本身。']),
    ctl: [{ id: 'm', k: 's', o: [['Railway, 1950', '铁路，1950'], ['Bank, 1980', '银行，1980']], v: 0, n: REAL.use('chinarailway', 'bankofchina') ? ['Mark', '标志'] : ['Study', '示意图'] }],
    fig: (L, s) => { const RL = REAL.use('chinarailway', 'bankofchina'), st = (d, w = 11, c = K.INK) => K.path(d, '', { s: c, sw: w }), zi = (x, y, ch) => K.t(x, y, ch, { f: 'sans', sz: 44, c: K.INK, a: 'middle', w: 600 }), plus = (x, y, ch) => K.t(x, y, ch, { f: 'sans', sz: 20, c: K.MAG, a: 'middle', w: 700 });
      const rail = zi(52, 86, '人') + K.cap(52, 112, L ? '火车头正面' : 'engine front', { a: 'middle', sz: 8.5 }) + plus(52, 136, '+') + zi(52, 186, '工') + K.cap(52, 212, L ? '钢轨截面' : 'rail, end on', { a: 'middle', sz: 8.5 })
        + plus(112, 128, '=') + (RL ? REAL.c('chinarailway', 230, 116, 152) + K.cap(230, 222, L ? '陈玉昶，1950' : 'Chen Yuchang, 1950', { a: 'middle', c: K.MAG }) : st('M230 44C206 60 190 84 186 112M230 44C254 60 270 84 274 112', 15) + st('M206 132H254M230 132V182M190 188H270', 15) + K.cap(230, 222, L ? '仿陈玉昶，1950' : 'after Chen Yuchang, 1950', { a: 'middle', c: K.MAG }));
      const bank = K.circ(52, 70, 28, 'none', { s: K.INK, sw: 9 }) + K.rect(42, 60, 20, 20, 'none', { s: K.INK, sw: 6 }) + K.cap(52, 116, L ? '方孔古钱' : 'old coin', { a: 'middle', sz: 8.5 }) + plus(52, 138, '+') + zi(52, 188, '中') + K.cap(52, 212, L ? '“中”字' : 'the character', { a: 'middle', sz: 8.5 })
        + plus(112, 128, '=') + (RL ? REAL.c('bankofchina', 230, 116, 152) + K.cap(230, 222, L ? '靳埭强，1980' : 'Kan Tai-keung, 1980', { a: 'middle', c: K.MAG }) : K.circ(230, 116, 66, 'none', { s: K.INK, sw: 15 }) + K.rect(204, 94, 52, 44, 'none', { s: K.INK, sw: 13, r: 3 }) + st('M230 52V90M230 142V180', 13) + K.cap(230, 222, L ? '仿靳埭强，1980' : 'after Kan Tai-keung, 1980', { a: 'middle', c: K.MAG }));
      return K.svg(360, 240, K.rect(8, 20, 88, 204, K.SOFT, { r: 4 }) + (s.m ? bank : rail)); } },
  { id: 'fault', k: 'fault', h: ['Three faults of form', '设计图形时常见的三个问题'],
    p: [['Trusting the ruler. The software says the triangle is centred and the circle is as tall as the square. Both look wrong, because software aligns boxes and people see weight.', '只对齐外框。软件显示三角形已经居中、圆和正方形一样高，可肉眼看起来仍有偏差。对齐之后，还要看看各部分的面积和位置是否显得均衡。'],
      ['Almost the same. A stroke of 9 next to strokes of 10, or an arm at 127° among arms at 120°, reads as a slip. Make things exactly equal, or clearly different.', '相似的细节只差一点，容易让人误以为是画错了。比如其他笔画都宽 10，只有一笔宽 9。或是其他分支都成 120° 角，只有一处是 127°。如果差异有意为之，就让它明显些。否则，最好统一起来。'],
      ['A hidden picture too small to survive. Negative space is made of gaps, and a gap closes up at small sizes just as a thin stroke does. Give the cut out picture room.', '藏在留白里的图案太小，标志一缩小就看不清了。狭窄的空隙和纤细的笔画一样容易消失。想让人看出隐藏的图案，就得给它留够空间。']],
    fig: L => K.svg(360, 240, [['by the ruler', '只信尺子'], ['almost equal', '差一点点'], ['too small', '藏得太小']].map((c, i) => K.rect(8 + i * 116, 30, 108, 180, K.SOFT, { r: 4 }) + K.cap(62 + i * 116, 20, c[L], { a: 'middle', c: K.INK })).join('')
      + K.circ(62, 104, 40, K.INK) + tri(62, 104, 36, '#FFFFFF') + K.gd('M62 58V150', { solid: 1, w: .6 }) + K.cap(62, 190, L ? '看起来偏左' : 'looks pushed left', { a: 'middle', sz: 8.5 })
      + g100(134, 60, 88, F.con({ t: 'spokes', a: [0, 127, 225], w: [10, 8, 10], c: K.INK }, { hi: 1 })) + K.cap(178, 176, '10 · 8 · 10', { a: 'middle', sz: 8.5 }) + K.cap(178, 190, '0° · 127° · 225°', { a: 'middle', sz: 8.5 })
      + g100(254, 62, 84, F.cut({ out: 'circle', in: 'spark', c: K.INK, mode: 'cut', k: .34 })) + K.cap(294, 176, L ? '16 像素下' : 'at 16 px the', { a: 'middle', sz: 8.5 }) + K.cap(294, 190, L ? '空隙不到 1 像素' : 'gap is under 1 px', { a: 'middle', sz: 8.5 })) },
  { id: 'look', k: 'look', h: ['What the proofs will ask', '校样会问什么'],
    p: [[`Two proofs are done by eye. You size a circle until it looks as large as a square (${T.over[0]} to ${T.over[1]} times as wide passes), and you place a triangle until it looks centred (moved ${T.centre[0]} to ${T.centre[1]} of its width passes). The numbers stay hidden until you press Check.`, `两道练习需要先目测，按下“检查”后才能看到数值。第一道，调节圆的大小，让直径达到正方形边长的 ${T.over[0]} 到 ${T.over[1]} 倍。第二道，移动三角形，让它看起来居中。移动距离占三角形宽度的 ${T.centre[0]} 到 ${T.centre[1]} 就算合格。`],
      [`One proof shows three marks with their measured strokes, angles and corners, and asks which one breaks its own construction: a stroke of another weight, an angle that is not a multiple of ${T.step}°, or a corner of another radius.`, `另一组题会列出三个标志的笔画粗细、角度和圆角半径。找找哪个标志有一笔粗细不同，有一个角度不是 ${T.step}° 的倍数，或者有一处圆角半径与其他地方不一致。`],
      ['One proof is about negative space: which mark hides a second picture made of paper, with only one ink, and what the paper draws.', '负空间练习会问你两个问题。哪个标志只用一种油墨，就能让人看到两个图案？其中由纸张本色形成的图案是什么？']],
    fig: L => { const cell = (i, n, v, body) => { const x = 8 + (i % 2) * 174, y = 8 + Math.floor(i / 2) * 116; return K.rect(x, y, 170, 108, K.SOFT, { r: 4 }) + `<g transform="translate(${x} ${y})">${body}</g>` + K.cap(x + 72, y + 40, n, { c: K.INK, sz: 9.5 }) + K.t(x + 72, y + 62, v, { f: 'sans', sz: 12, c: K.MAG, w: 700 }); };
      return K.svg(360, 240, cell(0, L ? '圆要出线' : 'overshoot', `${T.over[0]} ${L ? '到' : 'to'} ${T.over[1]} ×`, K.rect(12, 34, 26, 26, K.INK) + K.circ(54, 47, 14.5, K.INK))
        + cell(1, L ? '视觉中心' : 'visual centre', `${T.centre[0]} ${L ? '到' : 'to'} ${T.centre[1]}`, K.circ(38, 54, 28, K.INK) + tri(38 + 4, 54, 24, '#FFFFFF'))
        + cell(2, L ? '结构' : 'construction', L ? `一种粗细 · ${T.step}°` : `one weight · ${T.step}°`, g100(8, 24, 60, F.con({ t: 'spokes', a: [0, 105, 225], w: [10, 10, 10], c: K.INK })))
        + cell(3, L ? '负空间' : 'negative space', L ? '纸 · 一种油墨' : 'paper · one ink', g100(8, 24, 60, F.cut({ out: 'drop', in: 'leaf', c: K.INK, mode: 'cut' })))); } }
] });

root.TEXT && root.TEXT.rules.push(
  { v: [`${T.over[0]} to ${T.over[1]} ×`, `${T.over[0]} 到 ${T.over[1]} 倍`], n: ['Overshoot', '圆要出线'], p: ['A circle looks as large as a square when it is this much wider.', '圆的宽度是方的这么多倍时，两者看起来一样大。'], plate: 'form/over' },
  { v: [`${T.centre[0]} to ${T.centre[1]}`, `${T.centre[0]} 到 ${T.centre[1]}`], n: ['Visual centre', '视觉中心'], p: ['A triangle in a circle looks centred when moved toward its point by this share of its width.', '把三角形朝尖角方向移动。这里的数值表示移动距离占三角形宽度的比例。'], plate: 'form/centre' },
  { v: [`${T.step}°`, `${T.step}°`], n: ['Construction angles', '结构角度'], p: ['Every angle in a mark is a multiple of this.', '标志里的每个角度都是它的倍数。'], plate: 'form/build' },
  { v: ['1 weight, 1 radius', '1 种粗细，1 种圆角'], n: ['One kit of parts', '一套零件'], p: ['Every stroke has the same weight and every corner the same radius.', '每一笔粗细相同，每个圆角半径相同。'], plate: 'form/build' },
  { v: ['1 ink', '1 种油墨'], n: ['Negative space', '负空间'], p: ['A hidden second picture is made of the paper, so the mark still prints in one ink.', '藏着的第二幅画是用纸做的，所以标志仍然只用一种油墨。'], plate: 'form/neg' }
);
/* ================= 04 · lettering and wordmarks ================= */
const FW = k => (k === 'serif' ? 600 : k === 'script' ? 400 : 700), face = (name, k, c = K.INK, x = {}) => ({ k: 'word', name, font: k, wt: FW(k), c, ...x });
F.face = face; F.FW = FW;
const sg = v => (v < 0 ? '\u2212' + -v : '' + v), TINT = ['#BFE6F4', '#FAD3E7', '#FFE9A8', '#D5EFD9'];
/* a word from the spacing alphabet, centred in a sheet W wide, with the counted white shaded and each space labelled with its area and how far it is from the mean */
F.kernFig = (L, word, gaps, o = {}) => { const W = o.W || 360, h = o.h || 64, y = o.y || 50, w = F.wordW(word, gaps) * h / 100, x = (W - w) / 2, a = C.spaces(word, gaps), m = a.reduce((p, q) => p + q, 0) / a.length, mids = F.mids(word, gaps, h);
  return F.white(word, gaps, x, y, h, TINT) + K.setWord(word, gaps, x, y, h, o.c || K.INK)[0]
    + (o.plain ? '' : a.map((v, i) => { const off = (v - m) / m, ok = Math.abs(off) <= T.kern; return K.t(x + mids[i], y + h + 18, Math.round(v), { a: 'middle', sz: 10.5, c: K.INK, w: 700 }) + K.t(x + mids[i], y + h + 32, (pct(off) === 0 ? '' : off > 0 ? '+' : '\u2212') + Math.abs(pct(off)) + '%', { a: 'middle', sz: 10.5, c: ok ? K.OK : K.NO, w: 700 }); }).join('')); };
const PAIRS = ['HI', 'HO', 'OO', 'AV', 'TA', 'LA'], pairNeed = p => Math.round((F.AREA - C.between(p[0], p[1], 0)) / 100);
const PAIRN = [
  ['Two flat sides. The white is simply the gap times the height, so the gap has to do all the work.', '两个字母相邻的边都是直线，中间的留白正好是个长方形。字高不变时，间距越大，留白面积就越大。'],
  ['A round side curves away at the top and bottom and leaves white of its own, so the O must stand closer than a flat letter would.', '看看 O 的右侧。圆弧在上端和下端向内收，旁边自然多出两块空白。要让留白看起来和两个直边字母之间的一样多，可以把 O 向旁边的字母挪近一些。'],
  ['Two round sides leave twice as much white of their own. Round letters stand closest of all the upright letters.', '两个圆弧相对，上下两端留出的空白就更多了。所以在这几组直边和圆边的组合里，两个圆形字母可以靠得最近。'],
  ['Two slanted sides run side by side and leave a wide channel. The gap must go below zero: the V leans over the foot of the A without touching it.', 'A 和 V 的两条斜边之间留了一大片空白。试着把间距调成负值，让 V 的左上角伸到 A 的右下角上方。两个字母的外框虽然重叠，笔画却没有碰到一起。'],
  ['The A tucks in under the arm of the T. The gap is far below zero and the letters still do not touch.', 'T 的横画下方有一大片空白，正好可以容纳 A 的一部分。所以即使把间距调成负值，两个字母的笔画也能彼此分开。'],
  ['The open corner of the L holds too much white. The feet touch long before the white is small enough, so no gap can fix this pair. Designers shorten the foot of the L or loosen the whole word.', 'L 的右上方空了一大块。试着把两个字母往中间靠，你会发现，留白还嫌多，下面的笔画就先碰上了。这时可以把 L 底部的横画缩短，或者把其他字母的间距稍微调宽，让整个词看起来更协调。']
];
const VOLT = F.kern('VOLT');
/* the word VOLT with up to three custom features: a changed letter, a joined pair, a cut */
const volt = (x, y, h, f, c = K.INK) => { const pos = [0, 92 + VOLT[0], 192 + VOLT[0] + VOLT[1], 254 + VOLT[0] + VOLT[1] + VOLT[2]], g = (ch, i) => `<path d="${C.glyphPath(ch)}" transform="translate(${pos[i]} 0)" fill="${c}" fill-rule="evenodd"/>`;
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(h / 100)})">${g('V', 0)}${f.o ? `<ellipse cx="${pos[1] + 50}" cy="50" rx="50" ry="52" fill="${c}"/><g transform="translate(${pos[1] + 22} 22) scale(.56)">${MK.G.bolt.d(10, () => '#FFFFFF', c)}</g>` : g('O', 1)}${g('L', 2)}${g('T', 3)}${f.j ? `<path d="M${pos[2]} 0H${pos[3] + 40}V19H${pos[2]}Z" fill="${c}"/>` : ''}${f.x ? `<path d="M-8 76L${pos[3] + 88} 50" stroke="${f.bg || '#FFFFFF'}" stroke-width="7" fill="none"/>` : ''}</g>`; };
F.volt = volt; F.voltW = 254 + VOLT[0] + VOLT[1] + VOLT[2] + 80;
const OWN = [{}, { o: 1 }, { j: 1 }, { x: 1 }, { o: 1, j: 1, x: 1 }];
const OWNN = [
  ['Plain letters, well spaced. It is correct, and any other company could set the same thing in a minute.', '这个字标的间距很均匀，读起来也很清楚。可只要选用同一款字体，别人也能轻松排出一样的效果。'],
  ['One changed letter. The O carries a spark, which fits the name. The other three letters stay plain so that the one idea is noticed.', '看看 O 里面那道闪电。它呼应了品牌名 VOLT 的含义。其他三个字母保留原样，反倒让人一眼就注意到了这个细节。'],
  ['A joined pair. The arm of the T reaches back to the L and the two become one shape. Joined letters are called a ligature.', '把 T 顶部的横画延长，和旁边的 L 连在一起。像这样把两个字母合成一个字形，就叫连字。'],
  ['A cut. One slanted line of paper runs through all four letters and ties them together.', '四个字母中间有一道斜向的留白。顺着它看过去，原本分开的字母就连成了一个整体。'],
  ['Three ideas at once. Each was fine alone. Together they fight, and the word becomes a puzzle. Choose one and use it once.', '再看看把三种做法都用上的效果。你先注意到的是闪电、连字，还是斜线？如果得花一会儿才能读出品牌名，不妨只保留最有特色的一处。']
];
const SM = [['serif', ['High contrast serif', '高反差衬线']], ['script', ['Script', '手写体']], ['geo', ['Geometric, bold', '几何体，粗']], ['slab', ['Slab, bold', '粗衬线体，粗']]], SMH = [12, 16, 20, 24, 32, 48];
const RED = '#C4221A', BLUE = '#1F3A93';

LZ.add({ id: 'letter', plates: [
  { id: 'voice', k: 'idea', h: ['Letters speak before they are read', '还没读出品牌名，字体就给人留下了印象'],
    p: [['The same name can whisper, shout, joke or give orders, and it does so before anyone has read a single letter. The shapes of the letters carry a tone of their own.', '同样一个名字，用圆润的字写出来，可能让人觉得亲切。换成粗重、棱角分明的字，看起来就严肃多了。即使还没看清写的是什么，人们也会从字形中感受到品牌的个性。'],
      ['Choose a family of typefaces and watch Morrowleaf change character. Nothing about the tea house has changed. Only the letters have.', '试着给 Morrowleaf 换几款字体。假如你是第一次路过这家茶馆，看到不同的招牌，会觉得店里的气氛有什么不同？'],
      ['For many brands the name in letters is the whole logo. Even when there is a symbol, the name is read far more often than the symbol is seen alone, so the letters deserve as much care.', '许多品牌直接把名字设计成标志。即使品牌另有图形，顾客也经常会在招牌、包装或网页上读到它的名字。因此，名字用什么字体、字母怎样排列，都值得仔细推敲。']],
    ctl: [{ id: 'f', k: 's', o: F.FACES.map(k => MK.FONT[k].n), v: 0, n: ['Typeface family', '字体类别'] }],
    fig: (L, s) => { const k = F.FACES[s.f], sp = face('Morrowleaf', k), size = Math.min(48, 300 / (MK.wordW(sp, 1)));
      return K.svg(360, 240, K.crop(20, 34, 320, 110) + MK.word(sp, 180, 104, size, K.INK, 'middle') + K.cap(180, 22, MK.FONT[k].n[L], { a: 'middle', c: K.MAG, sz: 11 })
        + K.t(180, 170, F.TRAIT[k].says[L], { a: 'middle', f: 'sans', sz: 13, c: K.INK, w: 600 })
        + F.FACES.map((x, i) => { const cx = 30 + i * 43; return MK.word(face('Ag', x), cx, 216, 20, x === k ? K.INK : '#A9AEB6', 'middle') + (x === k ? K.line(cx - 14, 226, cx + 14, 226, K.MAG, 2) : ''); }).join('')); },
    note: (L, s) => F.TRAIT[F.FACES[s.f]].by[L] },
  { id: 'traits', k: 'how', h: ['What makes each family, measured', '怎样看出两款字体的区别？'],
    p: [['Tone is not magic. Each family is defined by a few features you can measure: how much thicker the thick strokes are than the thin ones, how wide a letter is for its height, and how the strokes end.', '比较两款字体，可以从三个地方看起。最粗的笔画是最细笔画的几倍？同样的字高，哪款字体的字母更宽？笔画末端是平的、圆的，还是带着衬线？'],
      ['A brief asks for a tone, and the tone points to a family. Tradition and luxury point to a high contrast serif. Sturdy and honest points to a slab. Friendly points to rounded ends. Technical points to equal widths. A long name on a narrow label points to a condensed face.', '选字体时，先想想客户希望给人什么印象。传统、高雅的品牌可以试试笔画粗细对比鲜明的衬线体。想突出结实耐用，可以用粗衬线体。圆体显得亲切，等宽体容易让人联想到代码。还得考虑字标用在哪里，比如要在窄标签上排下很长的名字，就可以试试窄体。'],
      ['Choose a row to read what defines the family and what it says. These eight rules are the ones the proofs use.', '点选表格中的一行，对照字形看看这类字体有什么特点，适合哪些需求。后面的练习就从这八类字体里选。']],
    ctl: [{ id: 'f', k: 's', o: F.FACES.map(k => MK.FONT[k].n), v: 0, n: ['Typeface family', '字体类别'] }],
    fig: (L, s) => K.svg(360, 240, K.cap(14, 16, L ? '字体' : 'face') + K.cap(112, 16, L ? '粗 ÷ 细' : 'thick ÷ thin') + K.cap(222, 16, L ? '宽 ÷ 高' : 'width ÷ height')
      + F.FACES.map((k, i) => { const y = 24 + i * 26.5, c = con(k), cw = MK.FONT[k].cw, on = i === s.f;
        return K.rect(6, y, 348, 24, on ? '#FDE7F2' : i % 2 ? K.PAPER : K.SOFT, { r: 3 }) + MK.word(face('Rag', k), 14, y + 18, 17, K.INK) + K.rect(112, y + 4, 9, 16, K.INK) + K.rect(126, y + 4, Math.max(1.2, 9 / c), 16, K.INK) + K.t(146, y + 16, c + ' : 1', { sz: 10.5, c: on ? K.MAG : K.INK, w: 700 })
          + K.rect(222, y + 7, cw * 110, 10, on ? K.MAG : K.MUT) + K.t(222 + cw * 110 + 6, y + 16, cw.toFixed(2), { sz: 10.5, c: on ? K.MAG : K.INK, w: 700 }); }).join('')),
    note: (L, s) => { const k = F.FACES[s.f], t = F.TRAIT[k]; return (L ? `${MK.FONT[k].n[1]}：${t.by[1]}它说的是：${t.says[1]}。` : `${MK.FONT[k].n[0][0].toUpperCase() + MK.FONT[k].n[0].slice(1)}: ${t.by[0]} It says: ${t.says[0]}.`); } },
  { id: 'kern', k: 'how', h: ['Space letters by equal white, not equal distance', '调字距，要让留白看起来均匀'],
    p: [['Type a word and the computer puts the same distance between every pair of letters. The word still looks uneven, because letters have different sides. A flat side fills its edge, while a slanted or round side leaves white of its own.', '试着把相邻字母之间的距离设成一样大。为什么有的地方看着挤，有的地方却很空？因为字母的轮廓不同。直边能填满一侧的空间，斜边和圆弧旁边却会多留下一块空白。'],
      [`So designers adjust each gap by eye until the white between every pair looks equal. This is called kerning. The rule here: measure the area of white in each space, and every space must be within ${pct(T.kern)}% of their mean.`, `设计师会根据字形，逐对调整相邻字母的间距，让各处留白看起来均匀。这叫字偶间距调整。本题会计算每一处留白的面积。只要各处面积与平均值相差都不超过 ${pct(T.kern)}%，就符合要求。`],
      ['The tinted patches are the white that is counted. White deeper than a third of a letter’s height inside a letter is left out, because the eye does not read it as part of the gap.', '图中用浅色标出了计算间距时计入的留白。如果空白往字母内部延伸，超过字高三分之一的部分就不再计入，因为人眼通常不会把那里看成字母之间的间隔。']],
    ctl: [{ id: 'w', k: 's', o: [['WAVE', 'WAVE'], ['HOME', 'HOME'], ['VOLT', 'VOLT']], v: 0, n: ['Word', '词'] }, { id: 'eq', k: 't', n: ['Equal white', '让留白均匀'], v: 0 }],
    fig: (L, s) => { const word = ['WAVE', 'HOME', 'VOLT'][s.w], gaps = s.eq ? F.kern(word) : [14, 14, 14], off = C.kernOff(word, gaps), ok = off <= T.kern;
      return K.svg(360, 240, K.cap(180, 24, (s.eq ? (L ? '留白均匀 · 间距 ' : 'equal white · gaps ') : (L ? '间距相等 · 间距 ' : 'equal distance · gaps ')) + gaps.map(sg).join(' · '), { a: 'middle', c: K.MAG }) + F.kernFig(L, word, gaps, { y: 50, h: 64 })
        + K.cap(180, 172, L ? '每处留白的面积及其与平均值的差距' : 'white in each space, and how far from the mean', { a: 'middle', sz: 8.5 })
        + K.rect(60, 190, 240, 26, ok ? '#E3F3EA' : '#FBE9E7', { r: 13 }) + K.t(180, 207, (L ? `留白最大偏差 ${pct(off)}%（上限 ${pct(T.kern)}%）` : `worst space is ${pct(off)}% off (limit ${pct(T.kern)}%)`), { a: 'middle', f: 'sans', sz: 12, c: ok ? K.OK : K.NO, w: 700 })); },
    note: (L, s) => (s.eq ? (L ? '各处间距并不相同，有的甚至是负值。这样调过以后，留白反而均匀了，整个词看起来也更协调。' : 'The gaps are all different, some below zero, and the white is equal. Now the word reads evenly.') : (L ? '三处间距完全相等，留白面积却相差很大。' : 'The three gaps are identical, and the white is far from equal.')) },
  { id: 'pairs', k: 'how', h: ['Every pair of letters is its own problem', '为什么每对字母的间距都要单独调？'],
    p: [['The gap a pair needs depends on the two sides that meet. Choose a pair and move the slider until the white reaches 3000, the amount two flat letters have when they stand 30 apart.', '两个字母该挨多近，要看它们相邻的两条边是什么形状。选一对字母，拖动滑块，试着把中间的留白面积调到 3000。这个数值是怎么来的？在图中，两个直边字母相距 30 时，中间的留白面积正好是 3000。'],
      ['Flat against flat needs the widest gap. Round against round needs much less. Slanted pairs such as A and V, and overhanging pairs such as T and A, need a gap below zero: one letter moves into the box of the other.', '要留出同样多的空白，两个直边字母得分得远些，两个圆形字母却可以挨得近些。遇到 AV 或 TA 这样的组合，间距甚至可以是负数。也就是说，两个字母的外框可以重叠，只要笔画没有碰在一起就行。'],
      ['This is why a wordmark is spaced by hand, pair by pair. In a logo there are only a few pairs, and each is seen millions of times.', '一个字标往往只有几个字母。逐对检查花不了多少时间，却能让顾客每次看到这个名字时，都觉得字母排列得自然、均匀。']],
    ctl: [{ id: 'p', k: 's', o: PAIRS.map(p => [p[0] + ' ' + p[1], p[0] + ' ' + p[1]]), v: 0, n: ['Pair', '字母组合'] }, { id: 'g', k: 'r', min: -30, max: 40, step: 1, v: 14, n: ['Gap', '间距'], show: sg }],
    fig: (L, s) => { const p = PAIRS[s.p], h = 80, w = F.wordW(p, [s.g]) * h / 100, x = 112 - w / 2, a = C.between(p[0], p[1], s.g), near = F.near(p[0], p[1], s.g), ok = Math.abs(a - F.AREA) / F.AREA <= T.kern && near > 1;
      return K.svg(360, 240, F.white(p, [s.g], x, 70, h, TINT) + K.setWord(p, [s.g], x, 70, h)[0] + K.line(16, 150, 208, 150, K.LINE)
        + K.cap(226, 60, L ? '两字母之间的留白面积' : 'white in this space') + K.t(226, 84, Math.round(a), { f: 'sans', sz: 20, c: K.INK, w: 700 }) + K.t(286, 84, L ? '目标 3000' : 'target 3000', { sz: 10, c: K.MUT })
        + K.rect(226, 96, 120, 8, K.SOFT, { r: 4 }) + K.rect(226, 96, C.clamp(a / 6000, 0, 1) * 120, 8, ok ? K.OK : K.MAG, { r: 4 }) + K.line(286, 92, 286, 108, K.INK, 1.5)
        + K.cap(226, 136, L ? '最近处相距' : 'nearest point') + K.t(226, 158, near <= 0 ? (L ? '碰上了' : 'touching') : Math.round(near), { f: 'sans', sz: 17, c: near <= 1 ? K.NO : K.INK, w: 700 })
        + H.verdict(226, 196, ok, ok ? (L ? '白够数了' : 'the white is right') : near <= 1 ? (L ? '字母撞在一起' : 'letters collide') : a > F.AREA ? (L ? '白太多' : 'too much white') : (L ? '白太少' : 'too little white'))
        + K.cap(112, 180, (L ? '间距 ' : 'gap ') + sg(s.g), { a: 'middle', c: K.MAG })); },
    note: (L, s) => { const p = PAIRS[s.p], need = pairNeed(p), can = F.near(p[0], p[1], need) > 1; return PAIRN[s.p][L] + (can ? (L ? `要让留白面积达到 3000，间距应调到 ${sg(need)}。` : ` This pair reaches 3000 at a gap of ${sg(need)}.`) : ''); } },
  { id: 'own', k: 'how', h: ['Make the word your own, once', '只改一处，怎样让人记住你的字标？'],
    p: [['A typeface can be bought by anyone, so a name that is only typed belongs to nobody. Designers change something so that the word could not be mistaken for plain type.', '如果两家店用同一款现成字体排招牌，除了店名不同，字形看起来可能一模一样。设计师常会挑一处细节重新设计，让顾客只看字形也能认出品牌。'],
      ['Three moves do most of the work: change one letter, join two letters, or make one cut through the word. Choose each in turn.', '试试下面三种做法。可以改一个字母的形状，把两个相邻的字母连起来，或者用一道斜线贯穿整个词。'],
      ['The rule this game uses is one custom feature, used once. The last choice shows why: three clever ideas in four letters leave nothing calm to compare them with.', '这道练习只要求你改一处。点开最后一个选项看看，如果四个字母里同时出现三处变化，你还能一眼读出这个词吗？']],
    ctl: [{ id: 'o', k: 's', o: [['Plain', '原样'], ['Changed letter', '改一个字母'], ['Joined pair', '连两个字母'], ['A cut', '切一刀'], ['All three', '三招全上']], v: 1, n: ['Custom feature', '定制'] }],
    fig: (L, s) => { const h = 78, w = F.voltW * h / 100, n = s.o === 0 ? 0 : s.o === 4 ? 3 : 1;
      return K.svg(360, 240, K.crop(30, 40, 300, 120) + volt(180 - w / 2, 62, h, OWN[s.o]) + K.cap(180, 24, L ? '一个编出来的名字' : 'an invented name', { a: 'middle' })
        + K.rect(70, 186, 220, 26, n === 1 ? '#E3F3EA' : n ? '#FBE9E7' : K.SOFT, { r: 13 }) + K.t(180, 203, [L ? '0 处定制：谁都排得出来' : '0 custom features: anyone can set this', L ? '1 处定制：一个想法，用一次' : '1 custom feature: one idea, once', '', L ? '3 处定制：成了谜题' : '3 custom features: a puzzle'][n], { a: 'middle', f: 'sans', sz: 12, c: n === 1 ? K.OK : n ? K.NO : K.MUT, w: 700 })); },
    note: (L, s) => OWNN[s.o][L] },
  { id: 'small', k: 'why', h: ['Why weight matters: the name must survive small', '字体粗细为什么重要？字标缩小后也要看得清'],
    p: [['A wordmark is used at 12 pixels in a page footer and on a clothing label as often as on a shop front. What gives way first is the thinnest stroke.', '同一个字标，挂在店面招牌上，隔着马路都能看清。可把它印在衣服的领标上，或是放在网页底部，缩到只有 12 像素高，最细的那一笔就可能看不见了。'],
      [`The rule is the same as for symbols: at the size it is used, no stroke is thinner than ${T.minPx} px. A stroke that is n hundredths of the wordmark’s height is n × height ÷ 100 px thick, so the smallest safe height is 100 ÷ n px.`, `和图形标志一样，本游戏要求字标在实际显示时，最细的笔画至少有 ${T.minPx} 像素宽。拿 12 像素高的字标来说，如果最细的笔画占字高的 5%，它就只有 0.6 像素宽。换成占字高 10% 的笔画，宽度就有 1.2 像素，能通过测试。如果字高固定为 k 像素，最细的笔画占字高的 n%，那么 n 至少要达到 100 ÷ k。反过来，选好字体、知道 n 的值后，用 100 ÷ n 就能算出最小字高，单位是像素。`],
      ['Hairline serifs and thin scripts are beautiful large and vanish small. That is why luxury brands keep their fine wordmark for the shop and use a heavier one, or initials, on small things.', '有些衬线细得像发丝，放在大招牌上很精致，缩小后却容易断开。纤细的手写体也有这个问题。所以有些奢侈品牌会为领标等小尺寸应用另做一版字标，把细笔画加粗，或者只保留首字母。']],
    ctl: [{ id: 'f', k: 's', o: SM.map(x => x[1]), v: 0, n: ['Typeface', '字体'] }, { id: 'n', k: 'r', min: 0, max: 5, step: 1, v: 1, n: ['Height', '高度'], show: v => SMH[v] + ' px' }],
    fig: (L, s) => { const sp = face('Morrowleaf', SM[s.f][0]), n = SMH[s.n], th = F.thin(sp), px = two(th * n / 100), ok = px >= T.minPx, [W, Hh] = MK.size(sp, 'word'), w = Math.max(1, Math.round(n * W / Hh));
      return K.svg(360, 130, fit(sp, 180, 44, 300, 56) + K.cap(180, 92, (L ? '最细笔画占字高的比例：' : 'thinnest stroke: ') + th + (L ? '%' : ' / 100 of the height'), { a: 'middle' })
        + H.verdict(180 - (L ? 76 : 92), 118, ok, `${th} × ${n} ÷ 100 = ${px} px`)) + pxs(pxf(sp, n, (L ? `${n} 像素高，放大显示` : `${n} px tall, enlarged`), { lay: 'word', mag: 240 / w })); },
    note: (L, s) => { const sp = face('Morrowleaf', SM[s.f][0]), n = SMH[s.n], ok = F.thin(sp) * n / 100 >= T.minPx, mh = F.minH(sp); return ok ? (L ? `最细的笔画也达标了。这个字标至少要有 ${mh} 像素高。` : `Thick enough. The minimum height of this wordmark is ${mh} px.`) : (L ? `最细的笔画不到 1 像素宽，可能会断开。这个字标至少要 ${mh} 像素高。` : `Under 1 px, so the thin strokes break up. This wordmark needs at least ${mh} px.`); } },
  { id: 'stretch', k: 'how', h: ['Scale it, never stretch it', '缩放标志时，宽和高要按同一比例调整'],
    p: [['Sooner or later a logo has to fit a space that is the wrong shape, and someone drags one side of it. The letters fatten or thin, round shapes turn into ovals, and the spacing you set by eye is gone.', '假设你要把横向的字标放进一块窄招牌。只把左右两边往里拖，名字倒是放下了，可字母也被压瘦了。原本的圆变成了椭圆，仔细调过的字距也跟着变了。'],
      ['The rule has no tolerance: width and height always change by the same amount. You can check any copy with a ruler. Divide its width by its height, and the answer must equal the original’s.', '想知道标志有没有变形，可以分别量出原稿和缩放后标志的宽度与高度。用宽度除以高度，两次算出的结果应该相同。'],
      ['The dashed box shows the true shape at the current height. Bring the two sliders to the same value and the logo fills it exactly. If the space is the wrong shape, change the layout or use another version of the logo. Never change the logo.', '虚线框表示标志等比例缩放后应有的轮廓。把两个滑块调到相同的数值，看看图形能不能对齐虚线框。要是等比例缩放后仍然放不下，可以调整版式，或换用另一种标志组合。']],
    ctl: [{ id: 'w', k: 'r', min: 60, max: 160, step: 5, v: 135, n: ['Width', '宽度'], u: '%' }, { id: 'h', k: 'r', min: 60, max: 160, step: 5, v: 100, n: ['Height', '高度'], u: '%' }],
    fig: (L, s) => { const sp = B.pedalo, [W, Hh] = MK.size(sp, 'h'), h0 = 40, w0 = h0 * W / Hh, w = w0 * s.w / 100, h = h0 * s.h / 100, r0 = W / Hh, r = r0 * s.w / s.h, ok = s.w === s.h, st = s.w / s.h - 1;
      return K.svg(360, 240, K.rect(180 - w0 * s.h / 200, 100 - h / 2, w0 * s.h / 100, h, 'none', { s: K.CY, dash: '4 3' }) + F.stretch(sp, 180 - w / 2, 100 - h / 2, w, h, { lay: 'h' })
        + K.cap(180, 24, L ? '虚线：正确的形状' : 'dashes: the true shape', { a: 'middle', c: K.CYT })
        + K.t(180, 176, (L ? '宽 ÷ 高 = ' : 'width ÷ height = ') + r.toFixed(2) + (L ? `（原稿 ${r0.toFixed(2)}）` : ` (original ${r0.toFixed(2)})`), { a: 'middle', f: 'sans', sz: 12.5, c: K.INK, w: 600 })
        + K.rect(70, 192, 220, 26, ok ? '#E3F3EA' : '#FBE9E7', { r: 13 }) + K.t(180, 209, ok ? (L ? '缩放，没有拉伸' : 'scaled, not stretched') : st > 0 ? (L ? `横向拉宽了 ${pct(st)}%` : `stretched ${pct(st)}% wider`) : (L ? `纵向拉高了 ${pct(1 / (1 + st) - 1)}%` : `stretched ${pct(1 / (1 + st) - 1)}% taller`), { a: 'middle', f: 'sans', sz: 12, c: ok ? K.OK : K.NO, w: 700 })); },
    note: (L, s) => (s.w === s.h ? (L ? '宽和高按同样的比例变化，比值没有变。' : 'Width and height changed by the same amount, so the ratio is unchanged.') : (L ? '宽和高变化的比例不同：车轮成了椭圆，字母也变了形。' : 'Width and height changed by different amounts: the wheel is an oval and the letters are deformed.')) },
  { id: 'coke', k: 'real', h: ['A name written by a bookkeeper', '一位记账员写下的名字'],
    p: [['In 1886 a bookkeeper named Frank Mason Robinson gave a new drink its name, Coca-Cola, and wrote the name out in Spencerian script, a flowing style of handwriting.', '1886 年，一位名叫弗兰克·梅森·鲁宾逊的记账员给一种新饮料起了名字：可口可乐，并且用斯宾塞体把这个名字写了出来。斯宾塞体是一种流畅的手写字体。'],
      ['The trademark was registered at the United States Patent Office on 31 January 1893. The script is still the company’s mark today.', '1893 年 1 月 31 日，这个商标在美国专利局注册。直到今天，这手字仍然是这家公司的标志。'],
      ['Handwriting is the oldest way to own a word. Nobody else has exactly those letters, because they were never a typeface. Switch between the typed name and the written one to see how much more a drawn word belongs to its owner.', '手写的字标往往能保留书写者独特的笔迹。切换下面两个版本，看看同一个名字，用现成字体排出来和专门为它设计一套写法，给你的印象有什么不同。']],
    src: rsrc(['cocacola'], ['After Frank Mason Robinson’s script for Coca-Cola, 1886. A study of the idea with an invented name and a system script, not the trademark.', '仿弗兰克·梅森·鲁宾逊 1886 年为可口可乐写的字。这是用一个编出来的名字和系统自带的手写字体画的示意图，只说明想法，不是商标本身。'], isArt('cocacola') ? null : ['A hand cannot be built from a rule: the script is written again in code and is like the mark, not the same as it.', '手写的字没法照规则搭出来：这里是用代码重新写了一遍，像那个标志，但不是一模一样。']),
    ctl: [{ id: 'h', k: 't', n: ['Written by hand', '手写'], v: 1 }],
    fig: (L, s) => { let g = ''; for (let x = 20; x < 380; x += 26) g += `M${x} 150L${x + 46} 70`;
      if (REAL.use('cocacola')) return K.svg(360, 240, (s.h ? K.gd(g, { w: .6 }) + K.gd('M20 132H340M20 104H340', { solid: 1, w: .6 }) + REAL.m('cocacola', 34, 71.5, 94) : K.gd('M20 132H340M20 92H340', { solid: 1, w: .6 }) + MK.word(face('Coca-Cola', 'grot', '#E41E2B'), 180, 132, 46, '#E41E2B', 'middle'))
        + K.cap(180, 30, L ? '鲁宾逊的手写体，1886' : 'Robinson’s script, 1886', { a: 'middle', c: K.MAG }) + K.cap(180, 196, s.h ? (L ? '写出来的：只属于这个名字' : 'written: it belongs to this name only') : (L ? '打出来的：谁都能排' : 'typed: anyone can set it'), { a: 'middle', c: K.INK }));
      return K.svg(360, 240, (s.h ? K.gd(g, { w: .6 }) + K.gd('M20 132H340M20 104H340', { solid: 1, w: .6 }) : K.gd('M20 132H340M20 92H340', { solid: 1, w: .6 })) + MK.word(face('Morrowleaf', s.h ? 'script' : 'grot', RED), 180, 132, s.h ? 62 : 46, RED, 'middle')
        + K.cap(180, 30, L ? '仿鲁宾逊的手写体，1886' : 'after Robinson’s script, 1886', { a: 'middle', c: K.MAG }) + K.cap(180, 196, s.h ? (L ? '写出来的：只属于这个名字' : 'written: it belongs to this name only') : (L ? '打出来的：谁都能排' : 'typed: anyone can set it'), { a: 'middle', c: K.INK })
        + K.cap(180, 214, L ? '一个编出来的名字' : 'an invented name', { a: 'middle', sz: 8.5 })); } },
  { id: 'aa', k: 'real', h: ['Two words, no space', '两个词，中间没有空格'],
    p: [['In 1967 Massimo Vignelli designed the identity of American Airlines. He set the two words of the name in Helvetica, a plain sans, one word in red and one in blue, with no space between them. The identity stayed in use until 2013.', '1967 年，马西莫·维涅里设计了美国航空公司的形象。他用朴素的无衬线体 Helvetica 排出名字里的两个词，一个红色，一个蓝色，两个词之间不留空格。这套形象一直用到 2013 年。'],
      ['The colour does the work of the space. The name becomes one compact unit, shorter on the side of an aircraft and easier to take in at a glance.', '去掉空格后，你还能分清两个词吗？前一个词是红色，后一个词是蓝色，颜色变化已经标出了分界。这样排出来的名字更紧凑，印在机身上也更容易一眼读完。'],
      ['A wordmark needs very little: a plain typeface, careful spacing and one decision. Here the decision was a missing space, and it lasted forty six years.', '做字标有时只需要一款简洁的字体，仔细调好字距，再改一个细节。这个例子里，设计师去掉了两个词之间的空格。改完的字标沿用了四十六年。']],
    src: rsrc(['aa1967'], ['After Massimo Vignelli, the American Airlines wordmark, 1967. A study of the idea with an invented name, not the trademark.', '仿马西莫·维涅里 1967 年的美国航空字标。这是用一个编出来的名字画的示意图，只说明想法，不是商标本身。'], isArt('aa1967') ? null : ['The letters are the Helvetica of the machine you read this on, or the nearest face it has.', '字母用的是你这台机器上的 Helvetica，没有的话就用最接近的字体。']),
    ctl: [{ id: 'sp', k: 't', n: ['Put the space back', '把空格放回去'], v: 0 }],
    fig: (L, s) => { const col = s.sp ? [K.INK, K.INK] : [RED, BLUE];
      return K.svg(360, 240, K.path('M0 60H360V150H0Z', '#F4F5F7') + K.path('M0 150H360', '', { s: K.LINE, sw: 1 }) + [36, 76, 284, 324].map(cx => K.rect(cx - 9, 72, 18, 22, '#DCEAF2', { r: 7 })).join('')
        + (REAL.use('aa1967') ? `<g transform="translate(${(180 - REAL.M.aa1967.width({ sp: s.sp }) * 14).toFixed(1)} 104) scale(.28)">${REAL.M.aa1967.d({ sp: s.sp, one: s.sp ? K.INK : null })}</g>` : `<text x="180" y="132" font-family="${MK.FONT.grot.f}" font-weight="700" font-size="36" text-anchor="middle"><tspan fill="${col[0]}">Tidewell</tspan>${s.sp ? ' ' : ''}<tspan fill="${col[1]}">Ferries</tspan></text>`)
        + K.cap(180, 30, REAL.use('aa1967') ? (L ? '维涅里，1967' : 'Vignelli, 1967') : L ? '仿维涅里，1967' : 'after Vignelli, 1967', { a: 'middle', c: K.MAG }) + K.cap(180, 184, s.sp ? (L ? '空格分开两个词' : 'a space divides the words') : (L ? '颜色分开两个词' : 'colour divides the words'), { a: 'middle', c: K.INK })
        + (REAL.use('aa1967') ? '' : K.cap(180, 214, L ? '一个编出来的名字' : 'an invented name', { a: 'middle', sz: 8.5 }))); } },
  { id: 'uniqlo', k: 'real', h: ['Two scripts, one square', '两种文字，同一个方块'],
    p: [['From 2006 Kashiwa Sato was creative director of the global brand strategy of the Japanese clothing company Uniqlo, which opened its global flagship store in SoHo, New York, in November 2006.', '从 2006 年起，佐藤可士和担任日本服装公司优衣库全球品牌战略的创意总监。2006 年 11 月，优衣库在纽约苏豪区开出了全球旗舰店。'],
      ['The logo has two versions, one in Japanese katakana and one in Latin letters. Each sets heavy letters in a red square, and the two squares are used side by side.', '标志有两个版本，一个用日文片假名，一个用拉丁字母。每个版本都把粗重的字放在一个红色方块里，两个方块并排使用。'],
      ['Because the square, the red and the weight of the letters are shared, a shopper who reads only one script still sees that the other belongs to the same brand. A brand that crosses scripts needs a shared construction, not just a translation.', '即使你只读得懂其中一种文字，也很容易看出两个方块属于同一品牌。它们用了相同的红色、方形外框和相近的笔画粗细。为不同语言设计字标时，这些共同特征和译名一样重要。']],
    src: rsrc(['uniqlo_kana', 'uniqlo_latin'], ['After Kashiwa Sato, the Uniqlo logo in katakana and Latin letters, 2006. A study of the idea with an invented name, not the trademark.', '仿佐藤可士和 2006 年的优衣库片假名与拉丁字母标志。这是用一个编出来的名字画的示意图，只说明想法，不是商标本身。']),
    ctl: [{ id: 'g', k: 't', n: ['Show the shared grid', '显示共用的网格'], v: 0 }],
    fig: (L, s) => { const sq = (x, rows, sz, ls) => K.rect(x, 52, 124, 124, RED) + rows.map((r, i) => `<text x="${x + 62}" y="${52 + 54 + i * 50}" font-family="${K.SANS}" font-size="${sz}" font-weight="800" text-anchor="middle" fill="#FFFFFF" letter-spacing="${ls}">${r}</text>`).join('') + (s.g ? K.grid(x, 52, 124, 124, 62, { c: '#FFFFFF', op: .9, w: 1 }) + K.rect(x + 12, 52 + 12, 100, 100, 'none', { s: '#FFFFFF', dash: '3 3' }) : '');
      if (REAL.use('uniqlo_kana', 'uniqlo_latin')) { const gr = x => (s.g ? K.grid(x, 52, 124, 124, 62, { c: '#FFFFFF', op: .9, w: 1 }) + K.rect(x + 12, 52 + 12, 100, 100, 'none', { s: '#FFFFFF', dash: '3 3' }) : '');
        return K.svg(360, 240, REAL.m('uniqlo_kana', 46, 52, 124) + gr(46) + REAL.m('uniqlo_latin', 190, 52, 124) + gr(190) + K.cap(108, 196, L ? '片假名' : 'katakana', { a: 'middle' }) + K.cap(252, 196, L ? '拉丁字母' : 'latin letters', { a: 'middle' }) + K.cap(180, 30, L ? '佐藤可士和，2006' : 'Kashiwa Sato, 2006', { a: 'middle', c: K.MAG })); }
      return K.svg(360, 240, sq(46, ['オル', 'ビタ'], 44, 2) + sq(190, ['ORB', 'ITA'], 40, 3) + K.cap(108, 196, L ? '片假名' : 'katakana', { a: 'middle' }) + K.cap(252, 196, L ? '拉丁字母' : 'latin letters', { a: 'middle' })
        + K.cap(180, 30, L ? '仿佐藤可士和，2006' : 'after Kashiwa Sato, 2006', { a: 'middle', c: K.MAG }) + K.cap(180, 220, L ? '一个编出来的名字：Orbita' : 'an invented name: Orbita', { a: 'middle', sz: 8.5 })); } },
  { id: 'fault', k: 'fault', h: ['Three faults of lettering', '设计字标时常见的三个问题'],
    p: [['Typed and left alone. The default spacing of a typeface is made for paragraphs, not for one word at the size of a building. In a wordmark the holes around A, V, T and L show at once.', '直接沿用默认字距。在一段正文里不太显眼的空隙，放大到店面招牌上就格外明显。尤其要留意 A、V、T、L 这几个字母旁边的留白。'],
      ['Stretched to fit. A wordmark squeezed into a narrow space or pulled across a wide one is no longer the wordmark. Its ratio of width to height has changed.', '为了填满版面，单独拉宽或压窄字标。这样会改变字母原来的比例。空间不合适时，可以先试试其他排列方式。'],
      ['Too many ideas. A changed letter, a ligature and a cut in one short word. Each asks to be noticed and none is.', '在同一个短词里，既改变字形，又加连字，还用斜线贯穿整个词。每个细节都很抢眼，顾客反而不知道先看哪里。']],
    fig: L => { const g0 = [14, 14, 14], sp = face('Tidewell', 'geo', K.INK), [W, Hh] = MK.size(sp, 'word');
      return K.svg(360, 240, [['not spaced', '打完不调'], ['stretched', '被拉伸'], ['three ideas', '三个想法']].map((c, i) => K.rect(8 + i * 116, 30, 108, 180, K.SOFT, { r: 4 }) + K.cap(62 + i * 116, 20, c[L], { a: 'middle', c: K.INK })).join('')
        + F.white('WAVE', g0, 62 - F.wordW('WAVE', g0) * .115, 92, 23, ['#F7B5D5']) + K.setWord('WAVE', g0, 62 - F.wordW('WAVE', g0) * .115, 92, 23)[0] + K.cap(62, 150, L ? '间距 14 · 14 · 14' : 'gaps 14 · 14 · 14', { a: 'middle', sz: 8.5 }) + K.cap(62, 190, L ? '白差了 24%' : 'white 24% apart', { a: 'middle', sz: 8.5 })
        + F.stretch(sp, 136, 78, 84, 46, { lay: 'word' }) + K.cap(178, 150, (L ? '宽 ÷ 高 ' : 'ratio ') + (84 / 46).toFixed(2), { a: 'middle', sz: 8.5 }) + K.cap(178, 190, (L ? '原稿 ' : 'original ') + (W / Hh).toFixed(2), { a: 'middle', sz: 8.5 })
        + volt(294 - F.voltW * .14, 96, 28, { ...OWN[4], bg: K.SOFT }) + K.cap(294, 150, L ? '3 处定制' : '3 custom features', { a: 'middle', sz: 8.5 }) + K.cap(294, 190, L ? '只能有 1 处' : 'one is the limit', { a: 'middle', sz: 8.5 })); } },
  { id: 'look', k: 'look', h: ['What the proofs will ask', '校样会问什么'],
    p: [[`The spacing proof gives you a word and one slider for each space. The meters show the white in every space. You pass when every space is within ${pct(T.kern)}% of the mean and no letters touch.`, `字距练习中，每个滑块控制一对相邻字母的间距。拖动滑块时，观察下方的留白面积。所有字母都不相碰，且每处留白面积与平均值相差不超过 ${pct(T.kern)}%，就能通过。`],
      ['The typeface proof gives a brief and four families. One fits by the rules of the measured table: contrast and serifs for tradition, slabs for sturdy, round ends for friendly, equal widths for technical, narrow letters for long names.', '选字体时，你会看到一份设计需求和四款字体。可以对照前面的表格来判断。比如，客户想要传统感，就留意粗细对比明显的衬线体。想要结实、亲切或有技术感的效果，可以分别考虑粗衬线体、圆体或等宽体。长名字要排进窄标签时，别忘了窄体。'],
      [`The last proof mixes two checks. Which wordmark keeps every stroke at ${T.minPx} px at the height given, shown with its thinnest stroke. And which copy of a logo was stretched, shown with each copy’s width and height.`, `最后一组练习有两种题型。一种给出字标的使用高度和最细笔画所占的比例，请你判断哪个字标缩小后，最细的笔画仍有 ${T.minPx} 像素宽。另一种给出几个标志的宽度和高度，请你比较宽高比，找出被拉伸的那个。`]],
    fig: L => { const cell = (i, n, v, body) => { const x = 8 + (i % 2) * 174, y = 8 + Math.floor(i / 2) * 116; return K.rect(x, y, 170, 108, K.SOFT, { r: 4 }) + body(x, y) + K.cap(x + 85, y + 78, n, { c: K.INK, sz: 9.5, a: 'middle' }) + K.t(x + 85, y + 96, v, { f: 'sans', sz: 12, c: K.MAG, w: 700, a: 'middle' }); };
      return K.svg(360, 240, cell(0, L ? '字距' : 'spacing', L ? `留白偏差不超过 ${pct(T.kern)}%` : `white within ${pct(T.kern)}%`, (x, y) => F.kernFig(L, 'WAVE', F.kern('WAVE'), { W: 170, y: 20, h: 36, plain: 1 }).replace(/^/, `<g transform="translate(${x} ${y})">`) + '</g>')
        + cell(1, L ? '字体' : 'typeface', L ? '由需求决定' : 'chosen by the brief', (x, y) => ['serif', 'slab', 'round', 'mono'].map((k, j) => MK.word(face('Ag', k), x + 28 + j * 38, y + 48, 21, K.INK, 'middle')).join(''))
        + cell(2, L ? '最小尺寸' : 'smallest size', L ? `每一笔至少 ${T.minPx} 像素` : `every stroke ${T.minPx} px`, (x, y) => fit(face('Morrowleaf', 'serif'), x + 85, y + 38, 130, 40))
        + cell(3, L ? '拉伸' : 'stretching', L ? '宽 ÷ 高不变' : 'width ÷ height unchanged', (x, y) => F.stretch(B.pedalo, x + 20, y + 24, 130, 26, { lay: 'h' }))); } }
] });

root.TEXT && root.TEXT.rules.push(
  { v: [`within ${pct(T.kern)}%`, `相差 ${pct(T.kern)}% 以内`], n: ['Equal white between letters', '字母之间的留白均匀'], p: ['The white in every space of a word is within this share of the mean.', '先算出所有相邻字母之间的平均留白面积，再检查每一处留白与平均值相差的百分比是否在规定范围内。'], plate: 'letter/kern' },
  { v: ['8 families', '8 类字体'], n: ['The brief picks the typeface', '由需求来选字体'], p: ['Each family has measured features and a tone. The tone the brief asks for decides the family.', '先看客户想给人什么印象，再比较笔画粗细、末端形状和字母宽度，选出最合适的字体。'], plate: 'letter/traits' },
  { v: ['1 feature', '1 处定制'], n: ['One custom feature', '只做一处定制'], p: ['A wordmark changes one thing, once: a letter, a joined pair or a cut.', '选一种做法就好。可以改一个字母，设计一组连字，或用一道留白贯穿整个字标。'], plate: 'letter/own' },
  { v: ['100 ÷ n px', '100 ÷ n 像素'], n: ['Minimum height of a wordmark', '字标的最小高度'], p: [`A wordmark whose thinnest stroke is n hundredths of its height keeps ${T.minPx} px strokes down to this height.`, `如果最细的笔画占字高的 n%，字标高度就至少要有 100 ÷ n 像素，才能保证笔画宽度达到 ${T.minPx} 像素。例如，最细的笔画占字高的 5%，字标就至少要有 20 像素高。`], plate: 'letter/small' },
  { v: ['0 stretch', '拉伸为 0'], n: ['Never stretch', '绝不拉伸'], p: ['Width divided by height is the same in every copy of a logo.', '无论放大还是缩小，标志的宽高比都应和原稿一致。'], plate: 'letter/stretch' }
);
})(typeof globalThis !== 'undefined' ? globalThis : this);
