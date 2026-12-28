/* Make Your Mark: the marks themselves. A mark is a small description (a symbol, a container, lettering, colours, extras)
   that can be drawn at any size, in any colour, and measured. Everything is drawn here in code; no real company's mark is in this file.
   Every symbol is built from circles, straight lines and one width, so it can be measured.
   No DOM: every function returns numbers or SVG text, so it runs in node. */
(function (root) {
'use strict';
const C = root.MYM || require('./core.js'), D = root.DRAW || require('./draw.js'), MK = {}, INK = '#16181D';
const f1 = v => +(+v).toFixed(2);
const P = (d, c, x = '') => `<path d="${d}" fill="${c}"${x}/>`;
const S = (d, c, w, cap = 'round') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="${cap}" stroke-linejoin="${cap === 'round' ? 'round' : 'miter'}"/>`;
const O = (cx, cy, r, c) => `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" fill="${c}"/>`;
const R = (cx, cy, r, c, w) => `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" fill="none" stroke="${c}" stroke-width="${f1(w)}"/>`;
const pol = (cx, cy, r, a) => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)];

/* ---------- symbols, each in a 100 by 100 box ----------
   k: pict (a picture of a thing), abs (a shape that pictures nothing), masc (a character with a face)
   sh: separate shapes · thin(w): its thinnest stroke or gap, in units of the box · line: the weight w changes it
   d(w, c, bg): c(i) is the colour of part i, bg is the colour of anything cut out */
/* the tea house's mark: two leaves and a bud, three arcs of one circle; g is the gap between them */
const tea = g => { const R = 42, y = 47, hw = 17, r = (R * R + hw * hw) / (2 * hw), bx = 50 + hw - r, k = r + g, d = 50 - bx, a = (d * d + k * k - R * R) / (2 * d), h = Math.sqrt(Math.max(0, k * k - a * a)), qx = f1(100 - bx - a), qy = f1(y + h), xr = f1(100 - bx - k);
  return [`M50 ${y - R}A${f1(r)} ${f1(r)} 0 0 1 50 ${y + R}A${f1(r)} ${f1(r)} 0 0 1 50 ${y - R}Z`, `M${50 - R} ${y}L${xr} ${y}A${f1(k)} ${f1(k)} 0 0 0 ${qx} ${qy}A${R} ${R} 0 0 1 ${50 - R} ${y}Z`, `M${50 + R} ${y}L${f1(100 - xr)} ${y}A${f1(k)} ${f1(k)} 0 0 1 ${f1(100 - qx)} ${qy}A${R} ${R} 0 0 0 ${50 + R} ${y}Z`]; };
MK.G = {
  tea: { n: ['tea leaves', '茶叶'], k: 'pict', sh: 3, line: 1, thin: w => w, d: (w, c) => tea(w).map(p => P(p, c(0))).join('') },
  /* a square with two opposite corners rounded; the vein is cut on its diagonal */
  leaf: { n: ['leaf', '叶子'], k: 'pict', sh: 2, line: 1, thin: w => w, d: (w, c, bg) => P('M10 90V48A38 38 0 0 1 48 10H90V52A38 38 0 0 1 52 90Z', c(0)) + S('M6 94L62 38', bg, w, 'butt') },
  /* a circle and its two tangents from one point */
  drop: { n: ['drop', '水滴'], k: 'pict', sh: 1, thin: () => 30, d: (w, c) => { const R0 = 31, y = 63, h = y - 5, a = Math.asin(R0 / h), tx = R0 * Math.cos(a), ty = y - R0 * Math.sin(a); return P(`M50 5L${f1(50 + tx)} ${f1(ty)}A${R0} ${R0} 0 1 1 ${f1(50 - tx)} ${f1(ty)}Z`, c(0)); } },
  /* the same drawing when turned half round */
  bolt: { n: ['lightning bolt', '闪电'], k: 'pict', sh: 1, thin: () => 16, d: (w, c) => P('M62 4L14 56H45L38 96L86 44H55Z', c(0)) },
  wave: { n: ['waves', '波浪'], k: 'pict', sh: 3, line: 1, thin: w => Math.min(w, 22 - w), d: (w, c) => [26, 50, 74].map((y, i) => S(`M10 ${y}C24 ${y - 17} 36 ${y - 17} 50 ${y}S76 ${y + 17} 90 ${y}`, c(i), w, 'butt')).join('') },
  /* a low sun and its light on the water */
  sun: { n: ['sun', '太阳'], k: 'pict', sh: 3, line: 1, thin: w => Math.min(w, 20 - w), d: (w, c) => P('M12 50A38 38 0 0 1 88 50Z', c(0)) + [0, 1].map(i => P(`M${20 + 14 * i} ${f1(70 - w + 20 * i)}H${80 - 14 * i}V${70 + 20 * i}H${20 + 14 * i}Z`, c(i + 1))).join('') },
  /* two peaks with one slope; the gap runs parallel to the front one */
  peak: { n: ['mountain', '山峰'], k: 'pict', sh: 2, thin: () => 9.8, d: (w, c) => P('M33.500 34L61.500 90H5.500Z', c(0)) + P('M55.500 12L94.500 90H72.500L44.500 34Z', c(1)) },
  /* a swift from below: a crescent for the wings, a body with a forked tail */
  bird: { n: ['bird', '飞鸟'], k: 'pict', sh: 1, thin: () => 12, d: (w, c) => P('M2 64A50.500 50.500 0 0 1 98 64A82 82 0 0 0 2 64Z', c(0)) + P('M50 10C60 26 61 46 56 64L65 92L50 80L35 92L44 64C39 46 40 26 50 10Z', c(0)) },
  fish: { n: ['fish', '鱼'], k: 'pict', sh: 2, thin: () => 10, d: (w, c, bg) => P('M4 50A46 46 0 0 1 72 43L94 24V76L72 57A46 46 0 0 1 4 50Z', c(0)) + O(26, 45, 5.5, bg) },
  flame: { n: ['flame', '火焰'], k: 'pict', sh: 2, thin: () => 9, d: (w, c, bg) => P('M54 4C58 26 84 38 84 63A33 33 0 0 1 18 63C18 48 27 41 31 28C38 33 42 38 44 44C54 34 54 18 54 4Z', c(0)) + P('M51 54C56 62 63 67 63 75A12 12 0 0 1 39 75C39 67 46 62 51 54Z', bg) },
  /* four circles on the sides of a square */
  spark: { n: ['flower', '花朵'], k: 'pict', sh: 2, thin: () => 12, d: (w, c, bg) => P('M50 50V28A22.500 22.500 0 1 1 72 50A22.500 22.500 0 1 1 50 72A22.500 22.500 0 1 1 28 50A22.500 22.500 0 1 1 50 28Z', c(0)) + O(50, 50, 10, bg) },
  arrow: { n: ['arrow', '箭头'], k: 'pict', sh: 2, line: 1, thin: w => w, d: (w, c) => S('M18 82L78 22', c(0), w, 'butt') + S(`M30 ${f1(16 + w / 2)}H${f1(84 - w / 2)}V70`, c(1), w, 'butt') },
  house: { n: ['house', '房子'], k: 'pict', sh: 2, thin: () => 16, d: (w, c, bg) => P('M50 6L92 42V92H8V42Z', c(0)) + P('M39 92V67A11 11 0 0 1 61 67V92Z', bg) },
  cup: { n: ['cup', '杯子'], k: 'pict', sh: 3, line: 1, thin: w => w, d: (w, c) => P('M12 18H70V46A29 29 0 0 1 12 46Z', c(0)) + S('M66 26h10a13 13 0 0 1 0 26h-12', c(1), w, 'butt') + P(`M8 ${f1(90 - w)}H74V90H8Z`, c(2)) },
  book: { n: ['book', '书'], k: 'pict', sh: 2, line: 1, thin: w => w, d: (w, c) => P(`M${f1(50 - w / 2)} 30L6 14V72L${f1(50 - w / 2)} 88Z`, c(0)) + P(`M${f1(50 + w / 2)} 30L94 14V72L${f1(50 + w / 2)} 88Z`, c(1)) },
  /* a cycle wheel: rim, hub and three full diameters, so six spokes and none of them pointing straight up */
  wheel: { n: ['wheel', '车轮'], k: 'pict', sh: 5, line: 1, thin: w => w, d: (w, c) => R(50, 50, 38, c(0), w) + O(50, 50, 10, c(1)) + [0, 60, 120].map((a, i) => { const [x1, y1] = pol(50, 50, 38, a), [x2, y2] = pol(50, 50, 38, a + 180); return S(`M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}`, c(i + 2), w, 'butt'); }).join('') },
  /* two arcs of one circle, a ring of white, a pupil */
  eye: { n: ['eye', '眼睛'], k: 'pict', sh: 3, thin: () => 9, d: (w, c, bg) => P('M3 50A56 56 0 0 1 97 50A56 56 0 0 1 3 50Z', c(0)) + O(50, 50, 20, bg) + O(50, 50, 11, c(1)) },
  /* a square standing on its corner with half a circle on two of its sides */
  heart: { n: ['heart', '心'], k: 'pict', sh: 1, thin: () => 30, d: (w, c) => P('M50 91L15.350 56.350A24.500 24.500 0 0 1 50 21.700A24.500 24.500 0 0 1 84.650 56.350Z', c(0)) },
  tree: { n: ['tree', '树'], k: 'pict', sh: 1, thin: () => 14, d: (w, c) => P('M50 4L75 38H63L86 70H57V94H43V70H14L37 38H25Z', c(0)) },
  /* a moon in its phase: a full disc with the edge of the shadow cut through it. (A crescent alone, printed in red, is a protected emblem, so the game does not draw one.) */
  moon: { n: ['moon', '月亮'], k: 'pict', sh: 2, line: 1, thin: w => w, d: (w, c, bg) => O(50, 50, 43, c(0)) + S('M66 2A54 54 0 0 0 66 98', bg, w, 'butt') },
  crown: { n: ['crown', '王冠'], k: 'pict', sh: 2, line: 1, thin: w => w, d: (w, c, bg) => P('M7 24L30 44L50 12L70 44L93 24V86H7Z', c(0)) + S('M7 66H93', bg, w, 'butt') },
  anchor: { n: ['anchor', '船锚'], k: 'pict', sh: 4, line: 1, thin: w => w, d: (w, c) => R(50, 17, 10, c(0), w) + S('M50 27V92', c(1), w, 'butt') + S('M30 43H70', c(2), w, 'butt') + S('M14 54A36 36 0 0 0 86 54', c(3), w, 'butt') },
  pin: { n: ['quartered disc', '四分圆'], k: 'abs', sh: 4, line: 1, thin: w => w, d: (w, c) => [0, 1, 2, 3].map(i => `<path transform="rotate(${45 + i * 90} 50 50)" d="M${f1(50 + w / 2)} ${f1(50 - w / 2)}V7A${f1(43 - w / 2)} ${f1(43 - w / 2)} 0 0 1 93 ${f1(50 - w / 2)}Z" fill="${c(i)}"/>`).join('') },
  steps: { n: ['three rising bars', '三级台阶'], k: 'abs', sh: 3, line: 1, thin: w => Math.min(w, 30 - w), d: (w, c) => [0, 1, 2].map(i => { const x = 5 + i * 30 + w / 2, b = 30 - w, y = 62 - i * 27 + b; return P(`M${f1(x)} 92V${f1(y)}A${f1(b)} ${f1(b)} 0 0 1 ${f1(x + b)} ${f1(y - b)}V92Z`, c(i)); }).join('') },
  link: { n: ['two chain links', '链环'], k: 'abs', sh: 2, line: 1, thin: w => w, d: (w, c) => [[36, 36], [64, 64]].map(([x, y], i) => `<rect x="-30" y="-15" width="60" height="30" rx="15" transform="translate(${x} ${y}) rotate(45)" fill="none" stroke="${c(i)}" stroke-width="${f1(w)}"/>`).join('') },
  /* a ring, and a small body that sits on it in a bite of its own */
  orbit: { n: ['orbit', '轨道形'], k: 'abs', sh: 2, line: 1, thin: w => Math.min(w, 7), d: (w, c, bg) => R(48, 52, 36, c(0), w) + O(73.5, 26.500, 21, bg) + O(73.5, 26.500, 14, c(1)) },
  /* a disc cut on its diagonal, the halves slid along the cut */
  split: { n: ['split disc', '对开圆'], k: 'abs', sh: 2, line: 1, thin: w => w, d: (w, c) => `<g transform="rotate(-45 50 50)">${P(`M${50 - 38 - 7} ${f1(50 - w / 2)}A38 38 0 0 1 ${50 + 38 - 7} ${f1(50 - w / 2)}Z`, c(0))}${P(`M${50 - 38 + 7} ${f1(50 + w / 2)}A38 38 0 0 0 ${50 + 38 + 7} ${f1(50 + w / 2)}Z`, c(1))}</g>` },
  tiles: { n: ['four blocks', '四块'], k: 'abs', sh: 4, line: 1, thin: w => w, d: (w, c) => { const b = (84 - 2 * w) / 3, h1 = 84 - w - b, y2 = 8 + h1 + w; return P(`M8 8h84v${f1(h1)}h-84Z`, c(0)) + P(`M8 ${f1(y2)}h${f1(b)}v${f1(b)}h${f1(-b)}Z`, c(1)) + O(8 + b + w + b / 2, y2 + b / 2, b / 2, c(2)) + P(`M${f1(92 - b)} ${f1(y2)}h${f1(b)}v${f1(b)}h${f1(-b)}Z`, c(3)); } },
  fan: { n: ['three arcs', '三道弧'], k: 'abs', sh: 3, line: 1, thin: w => Math.min(w, 16 - w), d: (w, c) => [12, 28, 44].map((r, i) => S(`M${50 - r} 76A${r} ${r} 0 0 1 ${50 + r} 76`, c(i), w, 'butt')).join('') },
  chev: { n: ['three chevrons', '三折线'], k: 'abs', sh: 3, line: 1, thin: w => Math.min(w, 19.7 - w), d: (w, c) => { const k = w * 1.32; return [0, 1, 2].map(i => { const x = 8 + 26 * i; return P(`M${f1(x)} 16H${f1(x + k)}L${f1(x + k + 30)} 50L${f1(x + k)} 84H${f1(x)}L${f1(x + 30)} 50Z`, c(i)); }).map(g => `<g transform="translate(${f1((26 - k) / 2 - 7)} 0)">${g}</g>`).join(''); } },
  bear: { n: ['bear', '小熊'], k: 'masc', sh: 7, thin: () => 7, d: (w, c, bg) => O(23, 27, 14, c(0)) + O(77, 27, 14, c(0)) + `<ellipse cx="50" cy="55" rx="40" ry="37" fill="${c(0)}"/>` + O(34, 48, 4.6, bg) + O(66, 48, 4.6, bg) + `<ellipse cx="50" cy="69" rx="17" ry="13" fill="${bg}"/>` + P('M42 62.500A8 6 0 0 1 58 62.500C58 67 53.500 70.500 50 72C46.500 70.500 42 67 42 62.500Z', c(0)) },
  owl: { n: ['owl', '猫头鹰'], k: 'masc', sh: 6, thin: () => 8, d: (w, c, bg) => P('M14 5C24 15 37 17 50 17C63 17 76 15 86 5V59A36 36 0 0 1 14 59Z', c(0)) + O(33, 43, 14.5, bg) + O(67, 43, 14.5, bg) + O(35, 43, 6, c(0)) + O(65, 43, 6, c(0)) + P('M50 54L58 66L50 78L42 66Z', bg) },
  fox: { n: ['fox', '狐狸'], k: 'masc', sh: 5, thin: () => 8, d: (w, c, bg) => P('M6 8L36 28H64L94 8L89 48L61 62L50 94L39 62L11 48Z', c(0)) + O(33, 43, 5, bg) + O(67, 43, 5, bg) + P('M10 57L32.500 68.500L42 95Z', c(0)) + P('M90 57L67.500 68.500L58 95Z', c(0)) }
};
MK.GLYPHS = Object.keys(MK.G);

/* ---------- containers ---------- */
MK.BOXD = { circle: 'M50 2A48 48 0 1 0 50 98A48 48 0 1 0 50 2Z', square: 'M4 4H96V96H4Z', round: 'M26 4H74A22 22 0 0 1 96 26V74A22 22 0 0 1 74 96H26A22 22 0 0 1 4 74V26A22 22 0 0 1 26 4Z',
  shield: 'M8 6H92V50C92 74 74 89 50 97C26 89 8 74 8 50Z', hex: 'M50 2L92 26V74L50 98L8 74V26Z' };
MK.BOXN = { none: ['no container', '无外框'], circle: ['circle', '圆形'], square: ['square', '方形'], round: ['rounded square', '圆角方形'], shield: ['shield', '盾形'], hex: ['hexagon', '六边形'] };

/* ---------- lettering: the typefaces packed with the game (see draw.js), so every width is measured, never guessed ----------
   thin: the thinnest stroke as a share of the main one */
const ff = k => D.T.face(k).replace(/"/g, "'");
MK.FONT = {
  geo: { k: 'geo', thin: .95, n: ['geometric sans', '几何无衬线'] }, grot: { k: 'grot', thin: .85, n: ['plain sans', '朴素无衬线'] },
  serif: { k: 'didone', thin: .22, n: ['high contrast serif', '高反差衬线'] }, slab: { k: 'slab', thin: .7, n: ['slab serif', '粗衬线'] },
  script: { k: 'script', thin: .2, n: ['script', '手写体'] }, round: { k: 'round', thin: 1, n: ['rounded sans', '圆体'] },
  mono: { k: 'mono', thin: .9, n: ['monospace', '等宽体'] }, cond: { k: 'cond', thin: .85, n: ['condensed sans', '窄体无衬线'] }
};
for (const F of Object.values(MK.FONT)) F.f = ff(F.k);
/* how wide its capitals are, on average, as a part of their height: measured */
for (const F of Object.values(MK.FONT)) F.cw = Math.round([...'HOENRSAT'].reduce((a, c) => a + D.tw(c, { size: 100, face: F.k, w: 700, track: 0 }), 0) / 8 / D.M(F.k).cap) / 100;
/* the main stroke of a letter as a share of its cap height, by weight */
MK.stroke = wt => (wt <= 300 ? 6 : wt <= 400 ? 9 : wt <= 500 ? 11 : wt <= 600 ? 13 : wt <= 700 ? 15 : 18);
const shown = s => (s.caps ? String(s.name).toUpperCase() : String(s.name)), trk = s => (s.tr != null ? s.tr : s.caps ? .06 : -.015), wtOf = s => (['script', 'cond'].includes(s.font) ? 400 : s.wt || 600);
const tw = (t, k, w, size, tr) => D.tw(t, { face: k, w, size, track: tr });
MK.wordW = (s, size) => tw(shown(s), MK.FONT[s.font || 'geo'].k, wtOf(s), size, trk(s));
MK.word = (s, x, y, size, c, anchor = 'start') => D.t(x, y, shown(s), { size: f1(size), face: MK.FONT[s.font || 'geo'].k, w: wtOf(s), fill: c, a: anchor, track: trk(s) });
const esc = t => String(t).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

/* ---------- extras: the things people add to a mark, and what each one costs ----------
   sh: shapes added · thin: its thinnest part · col: which colour it brings (c3, c4, tint) · merge: it is told apart only by colour · out: it sits outside, so the mark itself shrinks */
MK.EX = {
  ring: { sh: 1, thin: 1.5, col: 'c3', out: 1, n: ['a hairline ring', '一圈细线'] },
  rays: { sh: 12, thin: 1.2, col: 'c3', out: 1, n: ['twelve fine rays', '十二道细射线'] },
  beads: { sh: 10, thin: 8.4, col: 'c', out: 1, n: ['ten beads', '十颗圆珠'] },
  halo: { sh: 1, thin: 6.5, col: 'c3', out: 1, n: ['a second ring', '第二个圆环'] },
  banner: { sh: 2, thin: 1, col: 'c3', merge: 1, n: ['a ribbon with small words', '带小字的飘带'] },
  shade: { sh: 1, thin: 20, col: 'tint', merge: 1, n: ['a highlight', '一块高光'] },
  shadow: { sh: 1, thin: 4, col: 'c4', merge: 1, n: ['a drop shadow', '投影'] },
  est: { sh: 1, thin: .9, col: 'c', n: ['a line of tiny text', '一行小字'] }
};
const OUTER = .74, INBOX = .6;
const has = (s, k) => (s.ex || []).includes(k);
const outer = s => (s.ex || []).some(k => MK.EX[k].out);
const isSym = s => s.k !== 'word';
const glyph = s => MK.G[s.g];
/* initials fill the box: at most 74 high, at most 92 wide (52 and 62 inside a container) */
const letterSize2 = (t, F, wt, boxed) => Math.min((boxed ? 52 : 74) / .71, (boxed ? 62 : 92) * 100 / tw(t, F.k, wt, 100, -.02));
MK.tint = c => C.mix(c, '#FFFFFF', .45);
let uid = 0;

/* ---------- drawing the symbol: SVG for a 100 by 100 box ----------
   o.bg: the ground it stands on · o.mono: one colour for everything · o.guides: construction lines over it */
MK.sym = (s, o = {}) => { const bg = o.bg || '#FFFFFF', M = o.mono, ink = c => M || c, c = s.c || INK, boxed = s.box && s.box !== 'none', solid = boxed && s.solid !== 0;
  let core = '', pre = '', post = '', defs = '';
  if (boxed) { const d = MK.BOXD[s.box]; let fill = ink(c);
    if (s.grad && !M) { const id = 'mkg' + (++uid); defs = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${MK.tint(c)}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs>`; fill = `url(#${id})`; }
    if (has(s, 'shadow')) core += `<path d="${d}" fill="${ink(s.c4 || '#9AA0A6')}" transform="translate(5 5)"/>`;
    core += solid ? `<path d="${d}" fill="${fill}"/>` : `<path d="${d}" fill="none" stroke="${ink(c)}" stroke-width="${f1(s.bw || 7)}" transform="translate(50 50) scale(${f1(1 - (s.bw || 7) / 100)}) translate(-50 -50)"/>`;
    if (has(s, 'shade') && solid) core += `<path d="M50 6A44 44 0 0 0 8 40Q30 22 60 20Q54 10 50 6Z" fill="${ink(MK.tint(c))}"/>`; }
  const gc = solid ? (s.knock === 0 ? ink(s.c2 || '#F2B632') : bg) : ink(c), gbg = solid ? ink(c) : bg, pc = i => (!solid && s.pc && s.pc[i] && !M ? s.pc[i] : gc);
  let inner = '';
  if (s.k === 'emb') { const G = glyph(s), tc = solid ? bg : ink(c), nm = esc(shown(s));
    inner = `<g transform="translate(${s.box === 'circle' ? 30 : 29} ${s.box === 'circle' ? 20 : 15}) scale(${s.box === 'circle' ? .4 : .42})">${G.d(s.w || 10, () => tc, gbg)}</g>`;
    const fz = 11.5, W0 = tw(nm, 'grot', 700, fz, .1);
    if (s.box === 'circle') { const id = 'mka' + (++uid), rr = 33.5, k = Math.min(1, 92 / W0); inner += `<path id="${id}" d="M${50 - rr} 50A${rr} ${rr} 0 0 0 ${50 + rr} 50" fill="none"/><text font-family="${ff('grot')}" font-weight="700" font-size="${f1(fz * k)}" fill="${tc}" letter-spacing=".1em"><textPath href="#${id}" startOffset="50%" text-anchor="middle">${nm}</textPath></text>`; }
    else inner += D.t(50, 72, shown(s), { size: f1(fz * Math.min(1, 68 / W0)), face: 'grot', w: 700, fill: tc, a: 'middle', track: .1 });
  } else if (s.k === 'letter') { const t = String(s.ini).toUpperCase(), F = MK.FONT[s.font || 'geo'], wt = wtOf({ ...s, wt: s.wt || 700 }), size = letterSize2(t, F, wt, boxed);
    inner = D.t(50, f1(50 + size * .355), t, { size: f1(size), face: F.k, w: wt, fill: gc, a: 'middle', track: -.02 });
  } else if (glyph(s)) { const G = glyph(s), g = G.d(s.w || 8, pc, gbg); inner = boxed ? `<g transform="translate(${50 - 50 * INBOX} ${50 - 50 * INBOX + (s.box === 'shield' ? -3 : 0)}) scale(${INBOX})">${g}</g>` : g; }
  core += inner;
  if (has(s, 'banner')) core += `<path d="M2 66H98L92 75L98 84H2L8 75Z" fill="${ink(s.c3 || '#C2261E')}"/><text data-print="1" x="50" y="78.500" font-family="${ff('grot')}" font-size="7" font-weight="700" text-anchor="middle" fill="${M ? ink(c) : '#FFFFFF'}" letter-spacing=".6">${esc(s.tagS || 'SINCE 1998')}</text>`;
  if (has(s, 'est')) post += `<text x="50" y="98" font-family="${ff('grot')}" font-size="6.500" font-weight="600" text-anchor="middle" fill="${ink(c)}" letter-spacing=".8">${esc(s.tagS || 'EST. 2019')}</text>`;
  if (has(s, 'ring')) pre += R(50, 50, 48.5, ink(s.c3 || c), 1.5);
  if (has(s, 'halo')) pre += R(50, 50, 45.5, ink(s.c3 || c), 6.5);
  if (has(s, 'rays')) pre += Array.from({ length: 12 }, (_, i) => { const [x1, y1] = pol(50, 50, 41, i * 30), [x2, y2] = pol(50, 50, 48.5, i * 30); return `<path d="M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}" stroke="${ink(s.c3 || c)}" stroke-width="1.2"/>`; }).join('');
  if (has(s, 'beads')) pre += Array.from({ length: 10 }, (_, i) => { const [x, y] = pol(50, 50, 45, i * 36 - 90); return O(x, y, 4.2, ink(c)); }).join('');
  const body = outer(s) ? `<g transform="translate(${50 - 50 * OUTER} ${50 - 50 * OUTER}) scale(${OUTER})">${core}</g>` : core;
  return defs + pre + body + post + (o.guides ? MK.guides(s) : ''); };

/* construction lines: the box, its centre lines and the keyline circle */
MK.guides = () => `<g fill="none" stroke="#00A3D9" stroke-width=".5"><path d="M0 0H100V100H0ZM50 0V100M0 50H100M0 0L100 100M100 0L0 100" stroke-dasharray="2 2"/><circle cx="50" cy="50" r="48"/><circle cx="50" cy="50" r="30"/></g>`;

/* ---------- the whole logo: lay 'icon' (symbol alone), 'word' (name alone), 'h' (side by side), 'v' (stacked), 'full' (side by side with the line under the name) ---------- */
MK.size = (s, lay) => { lay = MK.lay(s, lay);
  if (lay === 'icon') return [100, 100]; if (lay === 'word') return [f1(MK.wordW(s, 72) + 8), 100];
  if (lay === 'v') return [f1(Math.max(100, MK.wordW(s, 30) + 8)), 146];
  return [f1(122 + Math.max(MK.wordW(s, lay === 'full' ? 40 : 46), lay === 'full' && s.tag ? String(s.tag).length * 7.2 : 0) + 6), 100]; };
MK.lay = (s, lay) => { lay = lay || s.lay || (s.k === 'word' ? 'word' : s.k === 'combo' || (s.k === 'masc' && s.name && s.lay) ? 'h' : 'icon'); if (s.k === 'word') return 'word'; if ((s.k === 'emb' || !s.name) && lay !== 'icon') return 'icon'; return lay; };
MK.body = (s, o = {}) => { const lay = MK.lay(s, o.lay), [W, H] = MK.size(s, lay), M = o.mono, cw = M || s.cw || INK; let b = '';
  if (lay === 'icon') b = MK.sym(s, o);
  else if (lay === 'word') b = MK.word(s, W / 2, 76, 72, M || s.c || INK, 'middle');
  else if (lay === 'v') b = `<g transform="translate(${f1((W - 100) / 2)} 0)">${MK.sym(s, o)}</g>` + MK.word(s, W / 2, 138, 30, cw, 'middle');
  else if (lay === 'full') b = MK.sym(s, o) + MK.word(s, 122, 56, 40, cw) + (s.tag ? `<text x="122" y="80" font-family="${ff('grot')}" font-size="13" fill="${cw}" letter-spacing=".4">${esc(s.tag)}</text>` : '');
  else b = MK.sym(s, o) + MK.word(s, 122, 66, 46, cw);
  return { b, W, H, lay }; };
/* o.h or o.w: size in px · o.cls · o.x, o.y: place it inside another drawing (then no xmlns) */
MK.svg = (s, o = {}) => { const { b, W, H } = MK.body(s, o), h = o.h || (o.w ? o.w * H / W : null), w = o.w || (h ? h * W / H : null);
  return `<svg${o.nest ? '' : ' xmlns="http://www.w3.org/2000/svg"'} viewBox="0 0 ${W} ${H}"${w ? ` width="${f1(w)}" height="${f1(h)}"` : ''}${o.x != null ? ` x="${f1(o.x)}" y="${f1(o.y)}"` : ''}${o.cls ? ` class="${o.cls}"` : ''}${o.nest ? '' : ' role="img" aria-hidden="true"'} overflow="visible">${o.ground ? `<rect x="-400" y="-400" width="${W + 800}" height="${H + 800}" fill="${o.ground}"/>` : ''}${b}</svg>`; };

/* ---------- measuring a mark ---------- */
MK.facts = s => { const boxed = s.box && s.box !== 'none', solid = boxed && s.solid !== 0, sc = (outer(s) ? OUTER : 1), cols = new Set(), ex = s.ex || [];
  let shapes = 0, thin = 99, merge = 0, what = 'none';
  const see = (v, w) => { if (v < thin) { thin = v; what = w; } };
  if (s.k === 'word') { const F = MK.FONT[s.font || 'geo']; shapes = 1; see(MK.stroke(s.wt || 600) * F.thin, 'letter'); cols.add(s.c || INK); return { shapes, thin: f1(thin), px: f1(thin * C.STD.px / 100), cols: cols.size, merge, what, colList: [...cols] }; }
  if (boxed) { shapes++; cols.add(s.c || INK); if (!solid) see((s.bw || 7) * sc, 'box'); }
  const gsc = sc * (boxed ? INBOX : 1);
  if (s.k === 'emb') { const G = glyph(s); shapes += G.sh + 1; see(G.thin(s.w || 10) * .38 * sc, 'glyph'); see(MK.stroke(700) * 11.5 * .72 / 100 * sc, 'text'); if (!solid) cols.add(s.c || INK); }
  else if (s.k === 'letter') { const n = String(s.ini).length, F = MK.FONT[s.font || 'geo'], cap = letterSize2(String(s.ini).toUpperCase(), F, wtOf({ ...s, wt: s.wt || 700 }), boxed) * .71; shapes += n; see(MK.stroke(s.wt || 700) * F.thin * cap / 100 * sc, 'letter'); if (!solid) cols.add(s.c || INK); else if (s.knock === 0) cols.add(s.c2 || '#F2B632'); }
  else if (glyph(s)) { const G = glyph(s); shapes += G.sh; see(G.thin(s.w || 8) * gsc, 'glyph');
    if (solid) { if (s.knock === 0) cols.add(s.c2 || '#F2B632'); } else { cols.add(s.c || INK); if (s.pc) s.pc.slice(0, G.sh).forEach(x => x && cols.add(x)); } }
  if (solid && s.knock === 0 && s.k !== 'emb') merge++;
  if (s.grad && solid) { merge++; cols.add(MK.tint(s.c || INK)); }
  for (const k of ex) { const E = MK.EX[k]; if ((k === 'shade' || k === 'shadow') && !boxed) continue; if (k === 'shade' && !solid) continue; shapes += E.sh; see(E.thin * (E.out || k === 'banner' || k === 'est' ? 1 : sc), k); if (E.merge) merge++;
    cols.add(E.col === 'c' ? (s.c || INK) : E.col === 'c3' ? (s.c3 || (k === 'banner' ? '#C2261E' : s.c || INK)) : E.col === 'c4' ? (s.c4 || '#9AA0A6') : MK.tint(s.c || INK)); if (k === 'banner') cols.add('#FFFFFF'); }
  cols.delete('#FFFFFF');
  return { shapes, thin: f1(thin), px: f1(thin * C.STD.px / 100), cols: cols.size, merge, what, colList: [...cols] }; };
/* the four checks of the symbol, each with its number */
MK.check = s => { const f = MK.facts(s), T = C.STD; return { small: { ok: f.px >= T.minPx, v: f.px, what: f.what }, simple: { ok: f.shapes <= T.shapes, v: f.shapes }, cols: { ok: f.cols <= T.cols, v: f.cols }, mono: { ok: f.merge === 0, v: f.merge } }; };
MK.CHECKS = ['small', 'simple', 'cols', 'mono'];
MK.fails = s => { const k = MK.check(s); return MK.CHECKS.filter(x => !k[x].ok); };
/* the smallest height in px at which every part is still 1 px: a mark's minimum size */
MK.minSize = s => Math.ceil(100 * C.STD.minPx / MK.facts(s).thin);

/* ---------- which kind of mark is this? decided by what it is made of ---------- */
MK.KINDS = ['word', 'letter', 'pict', 'abs', 'masc', 'emb', 'combo'];
MK.kindOf = s => s.k;

/* ---------- invented brands ---------- */
MK.NAMES = ['Quillo', 'Fennel', 'Sablewood', 'Brackwater', 'Tamsin', 'Juniper Lane', 'Voltana', 'Nimbu', 'Ostrel', 'Calloway', 'Mossa', 'Pippin', 'Arlow', 'Zephra', 'Oakmere', 'Larkspur', 'Hearthly', 'Marlo', 'Sundry', 'Tessel', 'Yarrow', 'Bellweather'];
MK.SECTORS = [['bakery', '面包店'], ['bike courier', '自行车快递'], ['tea house', '茶馆'], ['swim school', '游泳学校'], ['savings bank', '储蓄银行'], ['children’s museum', '儿童博物馆'], ['stationery shop', '文具店'], ['space camp', '太空营'], ['greengrocer', '蔬果店'], ['furniture maker', '家具作坊'], ['ferry line', '渡轮公司'], ['flower shop', '花店'], ['bookshop', '书店'], ['solar installer', '太阳能安装商'], ['juice bar', '果汁店'], ['coffee roaster', '咖啡烘焙店']];
/* colour pairs that read well: main colour, second colour */
MK.PAL = [['#0B6E4F', '#F2B632'], ['#1F3A93', '#F26B38'], ['#B3261E', '#F4D35E'], ['#5B2A86', '#F2A3B3'], ['#0F6E8C', '#F5C04A'], ['#C2410C', '#1F2A44'], ['#14532D', '#EFE6D5'], ['#9D174D', '#FDE68A'], ['#1E293B', '#38BDF8'], ['#7C2D12', '#FBBF24'], ['#0E7490', '#FCA5A5'], ['#3F6212', '#FDE047'], ['#16181D', '#E6007E'], ['#1D4ED8', '#FDE68A']];
/* initials that are already somebody's well known lettermark: a random name never gets a second word that makes one of these */
MK.TAKEN = ['AA', 'AC', 'BP', 'BW', 'CC', 'CG', 'CK', 'DC', 'DG', 'EA', 'FC', 'GE', 'GM', 'HB', 'HM', 'HP', 'HS', 'KC', 'LG', 'LV', 'MG', 'MS', 'NB', 'NS', 'PG', 'PS', 'SS', 'TB', 'TC', 'UB', 'VS', 'VW', 'WB', 'WC', 'WW', 'YS'];
MK.initials = name => name.split(/\s+/).map(w => w[0]).join('').toUpperCase().slice(0, 3);
const LINES = MK.GLYPHS.filter(g => MK.G[g].line), FONTS = Object.keys(MK.FONT);
/* a clean mark of a kind: it passes all four checks. opt can fix g, box, name, pal */
MK.make = (r, kind, opt = {}) => { const pal = opt.pal || C.pick(r, MK.PAL), name = opt.name || C.pick(r, MK.NAMES), by = k => MK.GLYPHS.filter(g => MK.G[g].k === k);
  for (let n = 0; n < 60; n++) { let s;
    const font = opt.font || C.pick(r, ['geo', 'grot', 'round', 'slab', 'cond', 'geo']);
    if (kind === 'word') s = { k: 'word', name, font: opt.font || C.pick(r, ['geo', 'grot', 'round', 'slab', 'mono']), wt: C.pick(r, [600, 700, 800]), caps: +(r() < .4), c: pal[0] };
    else if (kind === 'letter') s = { k: 'letter', ini: opt.ini || MK.initials(name.length > 9 || /\s/.test(name) ? name : name + ' ' + (C.shuffle(r, ['Co', 'Studio', 'Group', 'Works', 'Bureau', 'Union']).find(x => !MK.TAKEN.includes((name[0] + x[0]).toUpperCase())) || 'Union')), name, font: C.pick(r, ['geo', 'grot', 'slab', 'round']), wt: 800, box: C.pick(r, ['none', 'circle', 'round', 'square']), c: pal[0] };
    else if (kind === 'emb') s = { k: 'emb', name: (opt.name || C.pick(r, MK.NAMES.filter(x => x.length <= 8))), caps: 1, g: opt.g || C.pick(r, by('pict')), box: C.pick(r, ['circle', 'shield']), font: 'grot', w: 10, c: pal[0] };
    else { const k2 = kind === 'combo' ? C.pick(r, ['pict', 'abs']) : kind, g = opt.g || C.pick(r, by(k2)), box = opt.box || (kind === 'masc' ? 'none' : C.pick(r, ['none', 'none', 'circle', 'round', 'square', 'hex']));
      s = { k: kind, g, w: box === 'none' ? C.pick(r, [8, 9, 10, 11]) : 12, box, c: pal[0] }; if (kind === 'combo') Object.assign(s, { name, font, wt: 700, caps: +(r() < .3), lay: 'h', cw: INK }); }
    if (!MK.fails(s).length || (kind === 'emb' && MK.fails(s).join() === 'small')) return s; }
  return { k: 'pict', g: 'drop', box: 'none', c: pal[0] }; };
/* the same mark with exactly one check failing: thin (small), busy (simple), rainbow (cols), blob (mono) */
MK.FLAWS = { thin: 'small', busy: 'simple', rainbow: 'cols', blob: 'mono' };
MK.flawed = (r, flaw, opt = {}) => { for (let n = 0; n < 200; n++) { const pal = opt.pal || C.pick(r, MK.PAL); let s;
    if (flaw === 'thin') { const g = C.pick(r, LINES.filter(x => MK.G[x].k !== 'masc')), box = C.pick(r, ['none', 'circle', 'round']); s = { k: MK.G[g].k, g, box, w: box === 'none' ? C.pick(r, [2, 3]) : C.pick(r, [3, 4, 5]), c: pal[0] }; }
    else if (flaw === 'busy') { const g = C.pick(r, MK.GLYPHS.filter(x => MK.G[x].k === 'pict' && MK.G[x].thin(12) >= 10)); s = { k: 'pict', g, box: 'none', w: 12, c: pal[0], ex: ['beads'] }; }
    else if (flaw === 'rainbow') { const g = C.pick(r, ['wheel', 'anchor', 'pin']); s = { k: MK.G[g].k, g, box: 'none', w: 10, c: pal[0], pc: C.sample(r, ['#B3261E', '#F2B632', '#1F3A93', '#0B6E4F', '#E6007E', '#F26B38'], 5) }; }
    else { const g = C.pick(r, MK.GLYPHS.filter(x => MK.G[x].k !== 'masc')), box = C.pick(r, ['circle', 'round', 'square', 'hex']); s = { k: MK.G[g].k, g, box, w: 12, knock: 0, c: pal[0], c2: pal[1] }; }
    const f = MK.fails(s); if (f.length === 1 && f[0] === MK.FLAWS[flaw]) return s; }
  throw new Error('no flawed mark for ' + flaw); };

root.MK = MK; if (typeof module !== 'undefined') module.exports = MK;
})(typeof globalThis !== 'undefined' ? globalThis : this);
