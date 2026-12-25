/* Make Your Mark: real marks, part b. See real.js. The marks of sheets 03 and 04: the FedEx wordmark with its arrow, a Munich 1972
   pictogram, the China Railway emblem, the Bank of China mark, the Coca-Cola script, the American Airlines wordmark of 1967 and the two Uniqlo squares.
   The letters are built as shapes so that they look the same on every machine. The script and the pictogram are drawn by hand in code:
   close in idea, colour and build, not line for line. */
(function (root) {
'use strict';
const REAL = root.REAL || require('./real.js');
const f = v => +(+v).toFixed(2), rad = a => a * Math.PI / 180;
const P = (d, fill, o = '') => `<path d="${d}" fill="${fill}"${o}/>`;
const S = (d, c, sw, o = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${sw}"${o}/>`;
const HELV = "'Helvetica Neue', Helvetica, Arial, sans-serif";

/* ---------- FedEx, 1994. Cap height 100, x height 66, strokes 20. The E and the x touch, and the white between them is an arrow:
   its shaft lies between the lower arms of the E, its head between the two left strokes of the x. o.arrow fills it with a colour. ---------- */
const FX = { p: '#4D148C', o: '#FF6600' };
const FX_E = 'M0 0H66V19H20V34H66V54H20V81H66V100H0Z', FX_X = 'M0 34H24L35 49.8L46 34H70L47 67L70 100H46L35 84.2L24 100H0L23 67Z', FX_ARROW = 'M20 54H66V34L89 67L66 100V81H20Z';
REAL.add('fedex', { w: 3.44, n: ['FedEx wordmark', '联邦快递字标'], by: ['Lindon Leader at Landor Associates, 1994', '林登·利德，朗涛设计公司，1994 年'], arrow: FX_ARROW, ex: 208,
  d: (o = {}) => { const p = o.mono || FX.p, or = o.mono || FX.o, a = rad(36), ec = 99, dc = 169;
    return P('M0 0H62V19H21V39H56V58H21V100H0Z', p)
      + S(`M${ec - 24} 67H${ec + 24}A24 24 0 1 0 ${f(ec + 24 * Math.cos(a))} ${f(67 + 24 * Math.sin(a))}`, p, 20)
      + `<circle cx="${dc}" cy="67" r="24" fill="none" stroke="${p}" stroke-width="20"/><rect x="183" y="0" width="20" height="100" fill="${p}"/>`
      + `<g transform="translate(208 0)">${P(FX_E, or)}${o.arrow ? P(FX_ARROW, o.arrow) : ''}<g transform="translate(66 0)">${P(FX_X, or)}</g></g>`; } });

/* ---------- A Munich 1972 pictogram: the runner. Aicher's rule is the mark here: a square field of 12 by 12 units, lines only upright,
   level or at 45 degrees, one stroke weight, one round head. The box of this drawing is that field. Built on the rule from memory. ---------- */
REAL.add('munich_run', { w: 1, n: ['Sport pictogram for running, Munich Olympic Games', '慕尼黑奥运会跑步项目图标'], by: ['Otl Aicher and his team, 1972', '奥托·艾舍及其团队，1972 年'],
  d: (o = {}) => { const c = o.mono || '#16181D', u = 100 / 12, pt = (x, y) => `${f(x * u)} ${f(y * u)}`, st = a => S('M' + a.map(p => pt(p[0], p[1])).join('L'), c, f(u * .82), ' stroke-linejoin="miter"');
    return `<circle cx="${f(8 * u)}" cy="${f(1.5 * u)}" r="${f(u * .9)}" fill="${c}"/>` + st([[7, 3], [5, 5], [5, 7]]) + st([[7, 3], [9, 3], [10, 2]]) + st([[6, 4], [4, 4], [3, 5]]) + st([[5, 7], [7, 7], [7, 10], [8, 10]]) + st([[5, 7], [3, 9], [1, 9]]); } });

/* ---------- China Railway emblem, 1950: the character 人 drawn as the round front of a locomotive, over 工 drawn as a rail seen end on ---------- */
const CR_RED = '#E60012';
REAL.add('chinarailway', { w: 1, n: ['China Railway emblem', '中国铁路路徽'], by: ['Chen Yuchang, 1950', '陈玉昶，1950 年'],
  d: (o = {}) => { const c = o.mono || CR_RED, R = 41, a = rad(38), x1 = 50 - R * Math.sin(a), x2 = 50 + R * Math.sin(a), y = 48 + R * Math.cos(a);
    return S(`M${f(x1)} ${f(y)}A${R} ${R} 0 1 1 ${f(x2)} ${f(y)}`, c, 14) + P('M50 0L60 9H40Z', c)
      + P('M35 33H65C68 33 69 35 69 38V43C69 46 68 47 65 47H56V76H70L80 86V96H20V86L30 76H44V47H35C32 47 31 46 31 43V38C31 35 32 33 35 33Z', c); } });

/* ---------- Bank of China, 1980: an old coin with a square hole, and through it the upright stroke of 中 ---------- */
const BOC_RED = '#B10A32';
REAL.add('bankofchina', { w: 1, n: ['Bank of China mark', '中国银行行标'], by: ['Kan Tai-keung, 1980', '靳埭强，1980 年'],
  d: (o = {}) => { const c = o.mono || BOC_RED; return `<circle cx="50" cy="50" r="43.5" fill="none" stroke="${c}" stroke-width="13"/><rect x="29.5" y="35.5" width="41" height="29" rx="3" fill="none" stroke="${c}" stroke-width="11"/><rect x="44.5" y="10" width="11" height="24" fill="${c}"/><rect x="44.5" y="66" width="11" height="24" fill="${c}"/>`; } });

/* ---------- Coca-Cola, 1886: the name in the Spencerian hand of its day. A hand cannot be built from a rule, so this is written again
   in code: thin upstrokes, swelling downstrokes, the tail of the first C running under the word, the cap of the second C running over it. ---------- */
const COKE_RED = '#E41E2B';
REAL.add('cocacola', { w: 3.1, n: ['Coca-Cola script', '可口可乐手写字标'], by: ['Frank Mason Robinson, 1886', '弗兰克·梅森·鲁宾逊，1886 年'],
  d: (o = {}) => { const c = o.mono || COKE_RED, thin = d => S(d, c, 3, ' stroke-linecap="round" stroke-linejoin="round"'), fat = d => S(d, c, 7.4, ' stroke-linecap="round"'), oval = (cx, cy) => `<ellipse cx="${cx}" cy="${cy}" rx="8.6" ry="13" fill="none" stroke="${c}" stroke-width="3.2" transform="rotate(24 ${cx} ${cy})"/>` + fat(`M${cx - 7.4} ${cy + 6}C${cx - 9} ${cy - 1} ${cx - 5} ${cy - 9} ${cx - 1} ${cy - 12}`);
    return thin('M52 27C56 15 44 5 30 12C15 20 6 42 11 58C16 74 38 80 60 70C80 61 104 68 124 84C130 88 136 86 136 82')
      + fat('M22 18C12 28 8 44 11 58C13 66 18 71 26 73') + fat('M96 70C106 73 116 79 124 84')
      + oval(74, 55) + thin('M82 46C90 40 96 44 94 50') + thin('M108 46C103 40 94 44 92 55C90 65 98 71 108 63') + fat('M93 50C91 57 93 64 98 66')
      + oval(126, 56) + thin('M135 44C133 54 131 66 137 68C141 69 146 64 148 59') + fat('M135 45C134 53 133 61 135 66')
      + S('M152 47L168 43', c, 6, ' stroke-linecap="round"')
      + thin('M216 27C220 15 208 5 194 12C179 20 170 42 175 58C180 73 198 75 214 64') + fat('M186 18C176 28 172 44 175 58C177 66 182 70 189 71')
      + thin('M194 12C214 -2 250 2 268 14C276 19 284 18 288 12') + fat('M228 6C242 5 256 8 268 14')
      + oval(230, 55) + thin('M238 46C244 42 248 44 248 48')
      + thin('M248 66C256 50 266 28 262 18C259 11 252 18 251 30C250 46 252 62 260 68C264 70 268 66 270 62') + fat('M251 30C250 42 251 56 256 65')
      + oval(284, 56) + thin('M293 44C291 54 289 66 295 68C299 69 304 64 306 59') + fat('M293 45C292 53 291 61 293 66'); } });

/* ---------- American Airlines, 1967: two words set as one in Helvetica, told apart by colour alone. o.sp puts the space back, o.one sets both in one colour. ---------- */
const AA = { r: '#D6001C', b: '#0033A0', em: 139.3, w1: 632, w2: 508, sp: 39 };
const aaW = (o = {}) => (AA.w1 + AA.w2 + (o.sp ? AA.sp : 0)) / 100;
const aaD = (o = {}) => { const t = (x, w, c, s) => `<text x="${x}" y="100" font-family="${HELV}" font-weight="700" font-size="${AA.em}" textLength="${w}" lengthAdjust="spacingAndGlyphs" fill="${c}">${s}</text>`;
  return t(0, AA.w1, o.mono || o.one || AA.r, 'American') + t(AA.w1 + (o.sp ? AA.sp : 0), AA.w2, o.mono || o.one || AA.b, 'Airlines'); };
REAL.add('aa1967', { w: aaW(), n: ['American Airlines wordmark', '美国航空字标'], by: ['Massimo Vignelli, 1967', '马西莫·维涅里，1967 年'], d: aaD, width: aaW });

/* ---------- Uniqlo, 2006: one red square in katakana and one in Latin letters, the letters white and of one weight, in two rows ---------- */
const UQ_RED = '#FF0000';
const uq = (rows, o = {}) => { const wh = o.mono ? '#FFFFFF' : '#FFFFFF', sw = 6.6, h = 30, ys = [17.5, 52.5], out = [];
  const G = { U: (x, y, w) => { const r = (w - sw) / 2; return `M${f(x + sw / 2)} ${y}V${f(y + h - sw / 2 - r)}a${f(r)} ${f(r)} 0 0 0 ${f(2 * r)} 0V${y}`; },
    N: (x, y, w) => `M${f(x + sw / 2)} ${y + h}V${y}L${f(x + w - sw / 2)} ${y + h}V${y}`,
    I: (x, y, w) => `M${f(x + w / 2)} ${y}V${y + h}`,
    O: (x, y, w) => { const rx = (w - sw) / 2, ry = (h - sw) / 2, cx = x + w / 2, cy = y + h / 2; return `M${f(cx - rx)} ${f(cy)}a${f(rx)} ${f(ry)} 0 1 0 ${f(2 * rx)} 0a${f(rx)} ${f(ry)} 0 1 0 ${f(-2 * rx)} 0Z`; },
    Q: (x, y, w) => G.O(x, y, w) + `M${f(x + w / 2 + 1.5)} ${f(y + h - 11)}L${f(x + w - 1)} ${f(y + h + 1.2)}`,
    L: (x, y, w) => `M${f(x + sw / 2)} ${y}V${f(y + h - sw / 2)}H${f(x + w)}`,
    'ユ': (x, y, w) => `M${f(x + 3)} ${f(y + 5.5)}H${f(x + w - 6.5)}V${f(y + h - sw / 2)}M${x} ${f(y + h - sw / 2)}H${f(x + w)}`,
    'ニ': (x, y, w) => `M${f(x + 4)} ${f(y + 6.5)}H${f(x + w - 4)}M${x} ${f(y + h - sw / 2)}H${f(x + w)}`,
    'ク': (x, y, w) => `M${f(x + 11)} ${y}L${f(x + 2.5)} ${f(y + 13.5)}M${f(x + 8.5)} ${f(y + 5.5)}H${f(x + w - sw / 2)}C${f(x + w - sw / 2)} ${f(y + 17)} ${f(x + w - 12)} ${f(y + 26)} ${f(x + 5)} ${f(y + h)}`,
    'ロ': (x, y, w) => `M${f(x + sw / 2)} ${f(y + 3 + sw / 2)}H${f(x + w - sw / 2)}V${f(y + h - sw / 2)}H${f(x + sw / 2)}Z` };
  rows.forEach((row, i) => { const n = row.length, w = n === 2 ? 30 : 21, gap = n === 2 ? 8 : 4.5, x0 = 50 - (n * w + (n - 1) * gap) / 2; [...row].forEach((ch, k) => out.push(G[ch](x0 + k * (w + gap), ys[i], w))); });
  return `<rect width="100" height="100" fill="${o.mono || UQ_RED}"/>` + S(out.join(''), wh, sw, ' stroke-linejoin="miter" stroke-miterlimit="8"'); };
REAL.add('uniqlo_kana', { w: 1, n: ['Uniqlo logo in katakana', '优衣库片假名标志'], by: ['Kashiwa Sato, 2006', '佐藤可士和，2006 年'], d: o => uq(['ユニ', 'クロ'], o) });
REAL.add('uniqlo_latin', { w: 1, n: ['Uniqlo logo in Latin letters', '优衣库拉丁字母标志'], by: ['Kashiwa Sato, 2006', '佐藤可士和，2006 年'], d: o => uq(['UNI', 'QLO'], o) });
})(typeof window !== 'undefined' ? window : globalThis);
