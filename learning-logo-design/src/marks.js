/* Make Your Mark: the marks themselves. A mark is a small description (a symbol, a container, lettering, colours, extras)
   that can be drawn at any size, in any colour, and measured. Everything is drawn here in code; no real company's mark is in this file.
   No DOM: every function returns numbers or SVG text, so it runs in node. */
(function (root) {
'use strict';
const C = root.MYM || require('./core.js'), MK = {}, INK = '#16181D';
const f1 = v => +(+v).toFixed(2);
const P = (d, c, x = '') => `<path d="${d}" fill="${c}"${x}/>`;
const S = (d, c, w, cap = 'round') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="${cap}" stroke-linejoin="round"/>`;
const O = (cx, cy, r, c) => `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" fill="${c}"/>`;
const R = (cx, cy, r, c, w) => `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" fill="none" stroke="${c}" stroke-width="${f1(w)}"/>`;
const pol = (cx, cy, r, a) => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)];

/* ---------- symbols, each in a 100 by 100 box ----------
   k: pict (a picture of a thing), abs (a shape that pictures nothing), masc (a character with a face)
   sh: separate shapes · thin(w): its thinnest stroke or gap, in units of the box · line: the weight w changes it
   d(w, c, bg): c(i) is the colour of part i, bg is the colour of anything cut out */
MK.G = {
  leaf: { n: ['leaf', '叶子'], k: 'pict', sh: 2, line: 1, thin: w => w, d: (w, c, bg) => P('M50 92C14 74 12 34 50 6C88 34 86 74 50 92Z', c(0)) + S('M50 92V40', bg, w, 'butt') },
  drop: { n: ['drop', '水滴'], k: 'pict', sh: 1, thin: () => 30, d: (w, c) => P('M50 6C50 6 18 46 18 62A32 32 0 0 0 82 62C82 46 50 6 50 6Z', c(0)) },
  bolt: { n: ['lightning bolt', '闪电'], k: 'pict', sh: 1, thin: () => 16, d: (w, c) => P('M60 4L18 56H45L38 96L82 40H55Z', c(0)) },
  wave: { n: ['waves', '波浪'], k: 'pict', sh: 3, line: 1, thin: w => Math.min(w, 24 - w), d: (w, c) => [26, 50, 74].map((y, i) => S(`M10 ${y + 4}q10-16 20 0t20 0t20 0t20 0`, c(i), w)).join('') },
  sun: { n: ['sun', '太阳'], k: 'pict', sh: 7, line: 1, thin: w => w, d: (w, c) => O(50, 50, 17, c(0)) + [0, 60, 120, 180, 240, 300].map((a, i) => { const [x1, y1] = pol(50, 50, 28, a - 90), [x2, y2] = pol(50, 50, 42, a - 90); return S(`M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}`, c(i + 1), w); }).join('') },
  peak: { n: ['mountain', '山峰'], k: 'pict', sh: 2, thin: () => 16, d: (w, c) => P('M4 86L36 28L52 54L64 38L96 86Z', c(0)) + O(78, 22, 9, c(1)) },
  bird: { n: ['bird', '飞鸟'], k: 'pict', sh: 1, line: 1, thin: w => w, d: (w, c) => S('M10 58Q28 26 50 56Q72 26 90 58', c(0), w) },
  fish: { n: ['fish', '鱼'], k: 'pict', sh: 3, thin: () => 10, d: (w, c, bg) => P('M8 50C26 22 58 22 74 50C58 78 26 78 8 50Z', c(0)) + P('M68 50L94 28V72Z', c(1)) + O(28, 45, 5, bg) },
  flame: { n: ['flame', '火焰'], k: 'pict', sh: 2, thin: () => 12, d: (w, c, bg) => P('M52 4C60 26 82 38 82 62A32 32 0 0 1 18 62C18 46 28 38 32 26C36 38 42 42 46 42C42 28 46 14 52 4Z', c(0)) + P('M50 58C56 66 62 70 62 78A12 12 0 0 1 38 78C38 70 46 66 50 58Z', bg) },
  spark: { n: ['two sparks', '星芒'], k: 'pict', sh: 2, thin: () => 10, d: (w, c) => { const st = (x, y, r) => `M${x} ${y - r}Q${f1(x + .14 * r)} ${f1(y - .14 * r)} ${x + r} ${y}Q${f1(x + .14 * r)} ${f1(y + .14 * r)} ${x} ${y + r}Q${f1(x - .14 * r)} ${f1(y + .14 * r)} ${x - r} ${y}Q${f1(x - .14 * r)} ${f1(y - .14 * r)} ${x} ${y - r}Z`; return P(st(42, 58, 38), c(0)) + P(st(80, 20, 16), c(1)); } },
  arrow: { n: ['arrow', '箭头'], k: 'pict', sh: 2, line: 1, thin: w => w, d: (w, c) => S('M24 76L74 26', c(0), w) + S('M36 26H74V64', c(1), w) },
  house: { n: ['house', '房子'], k: 'pict', sh: 2, thin: () => 16, d: (w, c, bg) => P('M50 8L94 46H80V90H20V46H6Z', c(0)) + P('M42 60H58V90H42Z', bg) },
  cup: { n: ['cup', '杯子'], k: 'pict', sh: 4, line: 1, thin: w => .7 * w, d: (w, c) => P('M18 38H68V60A25 25 0 0 1 18 60Z', c(0)) + S('M68 44h7a9 9 0 0 1 0 18h-7', c(1), w) + S('M34 28q-6-8 0-16', c(2), .7 * w) + S('M52 28q-6-8 0-16', c(3), .7 * w) },
  book: { n: ['book', '书'], k: 'pict', sh: 2, line: 1, thin: w => w, d: (w, c) => P(`M${f1(50 - w / 2)} 26C38 18 22 18 8 22V78C22 74 38 74 ${f1(50 - w / 2)} 84Z`, c(0)) + P(`M${f1(50 + w / 2)} 26C62 18 78 18 92 22V78C78 74 62 74 ${f1(50 + w / 2)} 84Z`, c(1)) },
  /* a cycle wheel: rim, hub and three full diameters, so six spokes and none of them pointing straight up */
  wheel: { n: ['wheel', '车轮'], k: 'pict', sh: 5, line: 1, thin: w => w, d: (w, c) => R(50, 50, 36, c(0), w) + O(50, 50, 9, c(1)) + [0, 60, 120].map((a, i) => { const [x1, y1] = pol(50, 50, 36, a), [x2, y2] = pol(50, 50, 36, a + 180); return S(`M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}`, c(i + 2), w, 'butt'); }).join('') },
  eye: { n: ['eye', '眼睛'], k: 'pict', sh: 5, line: 1, thin: w => w, d: (w, c) => S('M8 58Q50 22 92 58Q50 94 8 58Z', c(0), w) + O(50, 58, 12, c(1)) + S('M50 27V12', c(2), w) + S('M27 36L20 23', c(3), w) + S('M73 36L80 23', c(4), w) },
  heart: { n: ['heart', '心'], k: 'pict', sh: 1, thin: () => 30, d: (w, c) => P('M50 90C6 60 10 18 34 18C44 18 50 26 50 32C50 26 56 18 66 18C90 18 94 60 50 90Z', c(0)) },
  tree: { n: ['tree', '树'], k: 'pict', sh: 2, thin: () => 12, d: (w, c) => O(50, 38, 31, c(0)) + P('M44 64H56V94H44Z', c(1)) },
  /* a moon in its phase: a full disc with the edge of the shadow cut through it. (A crescent alone, printed in red, is a protected emblem, so the game does not draw one.) */
  moon: { n: ['moon', '月亮'], k: 'pict', sh: 2, line: 1, thin: w => w, d: (w, c, bg) => O(50, 50, 40, c(0)) + S('M62 10A47 47 0 0 0 62 90', bg, w, 'butt') },
  crown: { n: ['crown', '王冠'], k: 'pict', sh: 2, line: 1, thin: w => w, d: (w, c, bg) => P('M8 80V30L30 52L50 18L70 52L92 30V80Z', c(0)) + S('M8 66H92', bg, w, 'butt') },
  anchor: { n: ['anchor', '船锚'], k: 'pict', sh: 4, line: 1, thin: w => w, d: (w, c) => R(50, 18, 9, c(0), w) + S('M50 28V88', c(1), w) + S('M32 44H68', c(2), w) + S('M16 60Q20 88 50 88Q80 88 84 60', c(3), w) },
  pin: { n: ['quartered disc', '四分圆'], k: 'abs', sh: 4, line: 1, thin: w => w, d: (w, c) => [0, 1, 2, 3].map(i => `<path transform="rotate(${45 + i * 90} 50 50)" d="M${f1(50 + w / 2)} ${f1(50 - w / 2)}V12A${f1(38 - w / 2)} ${f1(38 - w / 2)} 0 0 1 88 ${f1(50 - w / 2)}Z" fill="${c(i)}"/>`).join('') },
  steps: { n: ['three rising bars', '三级台阶'], k: 'abs', sh: 3, line: 1, thin: w => Math.min(w, 26 - w), d: (w, c) => [0, 1, 2].map(i => P(`M${f1(11 + i * 26 + w / 2)} 88V${64 - i * 24}h${f1(26 - w)}V88Z`, c(i))).join('') },
  link: { n: ['two chain links', '链环'], k: 'abs', sh: 2, line: 1, thin: w => w, d: (w, c) => [[36, 36], [64, 64]].map(([x, y], i) => `<rect x="-27" y="-14" width="54" height="28" rx="14" transform="translate(${x} ${y}) rotate(45)" fill="none" stroke="${c(i)}" stroke-width="${f1(w)}"/>`).join('') },
  orbit: { n: ['orbit', '轨道形'], k: 'abs', sh: 2, line: 1, thin: w => w, d: (w, c) => O(50, 50, 15, c(0)) + `<ellipse cx="50" cy="50" rx="42" ry="17" transform="rotate(-28 50 50)" fill="none" stroke="${c(1)}" stroke-width="${f1(w)}"/>` },
  split: { n: ['split disc', '对开圆'], k: 'abs', sh: 2, line: 1, thin: w => w, d: (w, c, bg) => O(50, 50, 40, c(0)) + S('M14 86L86 14', bg, w, 'butt') },
  tiles: { n: ['four blocks', '四块'], k: 'abs', sh: 4, line: 1, thin: w => w, d: (w, c) => { const b = (76 - 2 * w) / 3, h1 = 76 - w - b, y2 = 12 + h1 + w; return P(`M12 12h76v${f1(h1)}h-76Z`, c(0)) + P(`M12 ${f1(y2)}h${f1(b)}v${f1(b)}h${f1(-b)}Z`, c(1)) + O(12 + b + w + b / 2, y2 + b / 2, b / 2, c(2)) + P(`M${f1(88 - b)} ${f1(y2)}h${f1(b)}v${f1(b)}h${f1(-b)}Z`, c(3)); } },
  fan: { n: ['three arcs', '三道弧'], k: 'abs', sh: 3, line: 1, thin: w => Math.min(w, 16 - w), d: (w, c) => [12, 28, 44].map((r, i) => S(`M${50 - r} 76A${r} ${r} 0 0 1 ${50 + r} 76`, c(i), w, 'butt')).join('') },
  chev: { n: ['three chevrons', '三折线'], k: 'abs', sh: 3, line: 1, thin: w => Math.min(w, 19.7 - w), d: (w, c) => [0, 1, 2].map(i => S(`M${12 + 26 * i} 22L${36 + 26 * i} 50L${12 + 26 * i} 78`, c(i), w)).join('') },
  bear: { n: ['bear', '小熊'], k: 'masc', sh: 7, thin: () => 7, d: (w, c, bg) => O(24, 26, 13, c(0)) + O(76, 26, 13, c(0)) + O(50, 54, 34, c(0)) + O(37, 48, 4.5, bg) + O(63, 48, 4.5, bg) + `<ellipse cx="50" cy="66" rx="13" ry="10" fill="${bg}"/>` + O(50, 62.5, 3.6, c(0)) },
  owl: { n: ['owl', '猫头鹰'], k: 'masc', sh: 6, thin: () => 9, d: (w, c, bg) => `<ellipse cx="50" cy="56" rx="32" ry="38" fill="${c(0)}"/>` + P('M20 40L22 6L46 24Z', c(0)) + P('M80 40L78 6L54 24Z', c(0)) + O(37, 44, 12, bg) + O(63, 44, 12, bg) + O(37, 44, 4.5, c(0)) + O(63, 44, 4.5, c(0)) + P('M44 58H56L50 69Z', bg) },
  fox: { n: ['fox', '狐狸'], k: 'masc', sh: 4, thin: () => 8, d: (w, c, bg) => P('M8 12L34 34H66L92 12L86 56L50 94L14 56Z', c(0)) + P('M28 50L42 54L32 60Z', bg) + P('M72 50L58 54L68 60Z', bg) + O(50, 82, 4, bg) }
};
MK.GLYPHS = Object.keys(MK.G);

/* ---------- containers ---------- */
MK.BOXD = { circle: 'M50 2A48 48 0 1 0 50 98A48 48 0 1 0 50 2Z', square: 'M4 4H96V96H4Z', round: 'M26 4H74A22 22 0 0 1 96 26V74A22 22 0 0 1 74 96H26A22 22 0 0 1 4 74V26A22 22 0 0 1 26 4Z',
  shield: 'M50 3L92 14V52C92 76 72 90 50 97C28 90 8 76 8 52V14Z', hex: 'M50 2L92 26V74L50 98L8 74V26Z' };
MK.BOXN = { none: ['no container', '无外框'], circle: ['circle', '圆形'], square: ['square', '方形'], round: ['rounded square', '圆角方形'], shield: ['shield', '盾形'], hex: ['hexagon', '六边形'] };

/* ---------- lettering: system typefaces by family, so nothing is downloaded ---------- */
MK.FONT = {
  geo: { f: "Futura, 'Century Gothic', 'Avenir Next', 'Trebuchet MS', sans-serif", cw: .58, thin: 1, n: ['geometric sans', '几何无衬线'] },
  grot: { f: "'Helvetica Neue', Helvetica, Arial, 'PingFang SC', sans-serif", cw: .56, thin: .85, n: ['plain sans', '朴素无衬线'] },
  serif: { f: "Didot, 'Bodoni 72', 'Bodoni MT', Georgia, 'Times New Roman', 'Songti SC', serif", cw: .52, thin: .22, n: ['high contrast serif', '高反差衬线'] },
  slab: { f: "Rockwell, 'Rockwell Nova', 'Roboto Slab', 'American Typewriter', Georgia, serif", cw: .6, thin: .7, n: ['slab serif', '粗衬线'] },
  script: { f: "'Snell Roundhand', 'Savoye LET', 'Brush Script MT', 'Segoe Script', 'Kaiti SC', cursive", cw: .44, thin: .2, n: ['script', '手写体'] },
  round: { f: "ui-rounded, 'SF Pro Rounded', 'Arial Rounded MT Bold', 'Varela Round', Nunito, 'Yuanti SC', sans-serif", cw: .6, thin: 1, n: ['rounded sans', '圆体'] },
  mono: { f: "ui-monospace, 'SF Mono', Menlo, Consolas, monospace", cw: .61, thin: .9, n: ['monospace', '等宽体'] },
  cond: { f: "'Avenir Next Condensed', 'DIN Condensed', 'Arial Narrow', 'Roboto Condensed', sans-serif", cw: .42, thin: .85, n: ['condensed sans', '窄体无衬线'] }
};
/* the main stroke of a letter as a share of its cap height, by weight */
MK.stroke = wt => (wt <= 300 ? 6 : wt <= 400 ? 9 : wt <= 500 ? 11 : wt <= 600 ? 13 : wt <= 700 ? 15 : 18);
const shown = s => (s.caps ? String(s.name).toUpperCase() : String(s.name));
MK.wordW = (s, size) => { const F = MK.FONT[s.font || 'geo'], t = shown(s), n = t.length; return size * n * (F.cw * (s.caps ? 1.2 : 1) * ((s.wt || 600) >= 700 ? 1.06 : 1) + (s.tr || 0)); };
MK.word = (s, x, y, size, c, anchor = 'start') => { const F = MK.FONT[s.font || 'geo'], w = MK.wordW(s, size);
  return `<text x="${f1(x)}" y="${f1(y)}" font-family="${F.f}" font-weight="${s.wt || 600}" font-size="${f1(size)}" textLength="${f1(w)}" lengthAdjust="spacing" text-anchor="${anchor}" fill="${c}"${s.font === 'script' || s.ital ? ' font-style="italic"' : ''}>${esc(shown(s))}</text>`; };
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
const letterSize = n => (n <= 1 ? 80 : n === 2 ? 56 : 40);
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
  if (s.k === 'emb') { const G = glyph(s), tc = solid ? bg : ink(c), nm = esc(shown(s)), F = MK.FONT[s.font || 'geo'];
    inner = `<g transform="translate(31 ${s.box === 'circle' ? 22 : 16}) scale(.38)">${G.d(s.w || 10, () => tc, gbg)}</g>`;
    if (s.box === 'circle') { const id = 'mka' + (++uid); inner += `<path id="${id}" d="M19 54A31 31 0 0 0 81 54" fill="none"/><text font-family="${F.f}" font-weight="700" font-size="11" fill="${tc}" letter-spacing="1.2"><textPath href="#${id}" startOffset="50%" text-anchor="middle">${nm}</textPath></text>`; }
    else inner += `<text x="50" y="72" font-family="${F.f}" font-weight="700" font-size="11" fill="${tc}" text-anchor="middle" letter-spacing="1" textLength="${f1(Math.min(62, nm.length * 8.4))}" lengthAdjust="spacingAndGlyphs">${nm}</text>`;
  } else if (s.k === 'letter') { const n = String(s.ini).length, size = letterSize(n) * (boxed ? INBOX * 1.25 : 1), F = MK.FONT[s.font || 'geo'], tw = size * n * (F.cw * 1.24);
    inner = `<text x="50" y="${f1(50 + size * .355)}" font-family="${F.f}" font-weight="${s.wt || 700}" font-size="${f1(size)}" text-anchor="middle" fill="${gc}" textLength="${f1(tw)}" lengthAdjust="spacingAndGlyphs"${s.font === 'script' ? ' font-style="italic"' : ''}>${esc(String(s.ini).toUpperCase())}</text>`;
  } else if (glyph(s)) { const G = glyph(s), g = G.d(s.w || 8, pc, gbg); inner = boxed ? `<g transform="translate(${50 - 50 * INBOX} ${50 - 50 * INBOX + (s.box === 'shield' ? -3 : 0)}) scale(${INBOX})">${g}</g>` : g; }
  core += inner;
  if (has(s, 'banner')) core += `<path d="M2 66H98L92 75L98 84H2L8 75Z" fill="${ink(s.c3 || '#C2261E')}"/><text x="50" y="78.500" font-family="${MK.FONT.grot.f}" font-size="7" font-weight="700" text-anchor="middle" fill="${M ? ink(c) : '#FFFFFF'}" letter-spacing=".6">${esc(s.tagS || 'SINCE 1998')}</text>`;
  if (has(s, 'est')) post += `<text x="50" y="98" font-family="${MK.FONT.grot.f}" font-size="6.500" font-weight="600" text-anchor="middle" fill="${ink(c)}" letter-spacing=".8">${esc(s.tagS || 'EST. 2019')}</text>`;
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
  else if (lay === 'full') b = MK.sym(s, o) + MK.word(s, 122, 56, 40, cw) + (s.tag ? `<text x="122" y="80" font-family="${MK.FONT.grot.f}" font-size="13" fill="${cw}" letter-spacing=".4">${esc(s.tag)}</text>` : '');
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
  if (s.k === 'emb') { const G = glyph(s); shapes += G.sh + 1; see(G.thin(s.w || 10) * .38 * sc, 'glyph'); see(MK.stroke(700) * 11 * .72 / 100 * sc, 'text'); if (!solid) cols.add(s.c || INK); }
  else if (s.k === 'letter') { const n = String(s.ini).length, F = MK.FONT[s.font || 'geo'], cap = letterSize(n) * (boxed ? INBOX * 1.25 : 1) * .72; shapes += n; see(MK.stroke(s.wt || 700) * F.thin * cap / 100 * sc, 'letter'); if (!solid) cols.add(s.c || INK); else if (s.knock === 0) cols.add(s.c2 || '#F2B632'); }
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
MK.NAMES = ['Kilnhouse', 'Pedalo', 'Morrowleaf', 'Tidewell', 'Halden', 'Lumby', 'Quillo', 'Orbita', 'Fennel', 'Sablewood', 'Brackwater', 'Tamsin', 'Juniper Lane', 'Voltana', 'Nimbu', 'Ostrel', 'Wrenfield', 'Calloway', 'Mossa', 'Pippin', 'Arlow', 'Zephra', 'Oakmere', 'Larkspur', 'Dovetail', 'Hearthly', 'Northwick', 'Marlo', 'Sundry', 'Tessel', 'Yarrow', 'Bellweather'];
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
    else if (flaw === 'rainbow') { const g = C.pick(r, ['wave', 'cup', 'anchor', 'pin', 'tiles', 'wheel']); s = { k: MK.G[g].k, g, box: 'none', w: 10, c: pal[0], pc: C.sample(r, ['#B3261E', '#F2B632', '#1F3A93', '#0B6E4F', '#E6007E', '#F26B38'], 5) }; }
    else { const g = C.pick(r, MK.GLYPHS.filter(x => MK.G[x].k !== 'masc')), box = C.pick(r, ['circle', 'round', 'square', 'hex']); s = { k: MK.G[g].k, g, box, w: 12, knock: 0, c: pal[0], c2: pal[1] }; }
    const f = MK.fails(s); if (f.length === 1 && f[0] === MK.FLAWS[flaw]) return s; }
  throw new Error('no flawed mark for ' + flaw); };

root.MK = MK; if (typeof module !== 'undefined') module.exports = MK;
})(typeof globalThis !== 'undefined' ? globalThis : this);
