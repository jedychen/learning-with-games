/* Make Your Mark: real marks, part c. See real.js.
   MUJI, the two MIT Media Lab identities, the New York subway sign and its line bullets, Behrens's AEG honeycomb, and the Song dynasty rabbit plate.
   Everything is built here from grids, arcs and measured proportions. Short words are drawn as paths; only long lines of small type are text. */
(function (root) {
'use strict';
const REAL = root.REAL || require('./real.js');
const f2 = v => +(+v).toFixed(2), HELV = "'Helvetica Neue', Helvetica, Arial, sans-serif";

/* ================= MUJI =================
   Four heavy sans capitals, cap height 100, stems 20, then the four characters at the same height. The dark red is the house colour. */
const MUJI_RED = '#7F0019', GOTHIC = "'Hiragino Sans', 'Hiragino Kaku Gothic ProN', 'Yu Gothic', 'Noto Sans CJK JP', 'Noto Sans JP', 'PingFang SC', 'Microsoft YaHei', sans-serif";
const MUJI_LAT = 'M0 100V0H29L48.500 68L68 0H97V100H78V24L57.500 100H39.500L19 24V100Z'
  + 'M119 0H139V61A21 21 0 0 0 181 61V0H201V61A41 39.500 0 0 1 119 61Z'
  + 'M263 0H283V67A31.500 33.500 0 0 1 220 67V61H239.500V67A11.750 14.500 0 0 0 263 67Z'
  + 'M305 0H325V100H305Z';
const MUJI_BY = ['art direction by Ikko Tanaka from 1980', '田中一光自 1980 年起任艺术指导'];
REAL.add('muji', { w: 7.75, n: ['MUJI logo', '无印良品标志'], by: MUJI_BY,
  d: (o = {}) => { const c = o.mono || MUJI_RED; return `<path d="${MUJI_LAT}" fill="${c}"/><text x="371" y="87.500" font-family="${GOTHIC}" font-size="98" font-weight="800" textLength="404" lengthAdjust="spacing" fill="${c}">無印良品</text>`; } });
/* the Latin word alone, for small places */
REAL.add('muji_latin', { w: 3.25, n: ['MUJI logo', '无印良品标志'], by: MUJI_BY, d: (o = {}) => `<path d="${MUJI_LAT}" fill="${o.mono || MUJI_RED}"/>` });

/* ================= MIT Media Lab, 2011 =================
   A grid of 7 by 7 that is never shown. Three black squares, one cell each. Each throws a beam of colour that opens to a field of 3 by 3 cells;
   where beams cross, the colours mix. o.n picks another arrangement, the way the lab's program gave each person their own. */
const U7 = 100 / 7;
const hull = pts => { const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.slice().reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1)); };
const sqPts = (x, y, s) => [[x, y], [x + s, y], [x + s, y + s], [x, y + s]];
const hsl = (h, s, l) => { const a = s * Math.min(l, 1 - l), f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); };
/* arrangement n: three [source column, source row, field column, field row] and three colours */
const ml11 = n => { if (!n) return { a: [[0, 1, 2, 3], [6, 0, 2, 0], [3, 6, 4, 2]], c: ['#FFB81C', '#F0457B', '#2DB7EE'] };
  let s = (n * 2654435761) >>> 0 || 1; const r = k => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return Math.floor(s / 4294967296 * k); }, a = [];
  for (let t = 0; a.length < 3 && t < 400; t++) { const q = [r(7), r(7), r(5), r(5)], dx = q[2] + 1 - q[0], dy = q[3] + 1 - q[1];
    if (Math.hypot(dx, dy) < 2.8) continue; if (a.some(p => Math.hypot(p[0] - q[0], p[1] - q[1]) < 2.2 || (p[2] === q[2] && p[3] === q[3]))) continue; a.push(q); }
  while (a.length < 3) a.push([[0, 0, 3, 3], [6, 2, 1, 0], [2, 6, 3, 1]][a.length]);
  const h0 = (n * 47) % 360; return { a, c: [0, 1, 2].map(i => hsl((h0 + i * 120) % 360, .9, .6)) }; };
REAL.add('mitml2011', { w: 1, n: ['MIT Media Lab identity', '麻省理工学院媒体实验室识别系统'], by: ['Richard The and E Roon Kang, 2011', '理查德·泰和姜利龙，2011 年'],
  d: (o = {}) => { const { a, c } = ml11(o.n | 0), pt = p => p.map(q => f2(q[0]) + ' ' + f2(q[1])).join('L');
    return `<g style="isolation:isolate">${a.map((q, i) => `<path d="M${pt(hull(sqPts(q[0] * U7, q[1] * U7, U7).concat(sqPts(q[2] * U7, q[3] * U7, 3 * U7))))}Z" fill="${o.mono || c[i]}"${o.mono ? ' opacity=".28"' : ' style="mix-blend-mode:multiply"'}/>`).join('')}</g>`
      + a.map(q => `<rect x="${f2(q[0] * U7)}" y="${f2(q[1] * U7)}" width="${f2(U7)}" height="${f2(U7)}" fill="${o.mono || '#000000'}"/>`).join(''); } });

/* ================= MIT Media Lab, 2014 =================
   The ML monogram on the same grid of 7 by 7. Every stroke is one cell thick and every gap is two cells:
   the M steps down from the top left to the bottom right, the L sits in the bottom left corner. */
const ML14 = [[[6, 7], [6, 4], [3, 4], [3, 1], [0, 1], [0, 0], [4, 0], [4, 3], [7, 3], [7, 7]], [[0, 3], [0, 7], [4, 7], [4, 6], [1, 6], [1, 3]]];
REAL.add('mitml2014', { w: 1, n: ['MIT Media Lab logo', '麻省理工学院媒体实验室标志'], by: ['Pentagram (Michael Bierut and Aron Fay), 2014', '五角设计公司（迈克尔·比鲁特和阿龙·费伊），2014 年'],
  d: (o = {}) => `<path d="${ML14.map(p => 'M' + p.map(q => f2(q[0] * U7) + ' ' + f2(q[1] * U7)).join('L') + 'Z').join('')}" fill="${o.mono || '#000000'}"/>` });

/* ================= New York subway =================
   The line bullets: a disc in the colour of the trunk line (the colours in use since 1979) with a white letter or number, black on the yellow lines. */
const SUB = { red: '#EE352E', green: '#00933C', purple: '#B933AD', blue: '#0039A6', orange: '#FF6319', lime: '#6CBE45', brown: '#996633', grey: '#A7A9AC', yellow: '#FCCC0A', dark: '#808183' };
const LINES = { 1: 'red', 2: 'red', 3: 'red', 4: 'green', 5: 'green', 6: 'green', 7: 'purple', A: 'blue', C: 'blue', E: 'blue', B: 'orange', D: 'orange', F: 'orange', M: 'orange', G: 'lime', J: 'brown', Z: 'brown', L: 'grey', N: 'yellow', Q: 'yellow', R: 'yellow', W: 'yellow', S: 'dark' };
const bullet = (ch, cx, cy, r, o = {}) => { const k = LINES[ch], fs = r * 1.42;
  return `<circle cx="${f2(cx)}" cy="${f2(cy)}" r="${f2(r)}" fill="${o.disc || SUB[k]}"/><text x="${f2(cx)}" y="${f2(cy + fs * .358)}" font-family="${HELV}" font-size="${f2(fs)}" font-weight="700" text-anchor="middle" fill="${o.ink || (k === 'yellow' ? '#000000' : '#FFFFFF')}">${ch}</text>`; };
for (const ch of Object.keys(LINES)) REAL.add('subway_' + ch.toLowerCase(), { w: 1, n: [`New York subway bullet of the ${ch} line`, `纽约地铁 ${ch} 线圆标`], by: ['line colours of 1979', '1979 年起的线路颜色'], d: (o = {}) => bullet(ch, 50, 50, 50, o.mono ? { disc: o.mono, ink: '#FFFFFF' } : {}) });
/* The sign: square modules in a row, six for the standard one. A black panel, the thin white band along the top, an arrow in the first module,
   the words in white Helvetica, then the bullets. o.t: the words, o.l: the lines, o.a: 'l', 'r', 'u', 'd' or '' for the arrow.
   o.y70 draws it the way the manual of 1970 did: black letters on a white panel under a black band.
   The words are text, pinned to the width Helvetica Bold gives them (the table below, in thousandths of the type size), so every machine sets them alike. */
const HW = { ' ': 278, '&': 722, A: 722, B: 722, C: 722, D: 722, E: 667, F: 611, G: 778, H: 722, I: 278, J: 556, K: 722, L: 611, M: 833, N: 722, O: 778, P: 667, Q: 778, R: 722, S: 667, T: 611, U: 722, V: 667, W: 944, X: 667, Y: 667, Z: 611,
  a: 556, b: 611, c: 556, d: 611, e: 556, f: 333, g: 611, h: 611, i: 278, j: 278, k: 556, l: 278, m: 889, n: 611, o: 611, p: 611, q: 611, r: 389, s: 556, t: 333, u: 611, v: 556, w: 778, x: 556, y: 556, z: 500 };
const helvW = (t, sz) => [...t].reduce((a, ch) => a + (HW[ch] || 556), 0) * sz / 1000;
const ARROW = { l: 0, u: 90, r: 180, d: 270 }, SUBT = 'Uptown & The Bronx';
const subGeo = (o = {}) => { const t = o.t || SUBT, l = o.l == null ? '456' : o.l, a = o.a == null ? 'l' : o.a, tl = helvW(t, 35), x0 = a ? 100 : 24, bx = x0 + tl + 34;
  return { t, l, a, tl, x0, bx, W: l ? bx + (l.length - 1) * 45 + 20.500 + 9.840 : x0 + tl + 24 }; };
const subW = o => f2(subGeo(o).W / 100);
const subSign = (o = {}) => { const g = subGeo(o), y70 = !!o.y70, ground = y70 ? '#FFFFFF' : o.mono || '#000000', ink = y70 ? o.mono || '#000000' : '#FFFFFF', W = f2(g.W);
  return (y70 ? `<rect x=".750" y=".750" width="${f2(g.W - 1.500)}" height="98.500" fill="#FFFFFF" stroke="${ink}" stroke-width="1.500"/><rect width="${W}" height="10" fill="${ink}"/>` : `<rect width="${W}" height="100" fill="${ground}"/><rect y="9" width="${W}" height="2.600" fill="#FFFFFF"/>`)
    + (g.a ? `<path d="M76 57H27M49 35L27 57L49 79" fill="none" stroke="${ink}" stroke-width="8.500" stroke-linejoin="miter" stroke-miterlimit="6" transform="rotate(${ARROW[g.a] || 0} 50 57)"/>` : '')
    + `<text x="${g.x0}" y="69.600" font-family="${HELV}" font-size="35" font-weight="700" textLength="${f2(g.tl)}" lengthAdjust="spacingAndGlyphs" fill="${ink}">${g.t.replace(/&/g, '&amp;')}</text>`
    + [...g.l].map((ch, i) => bullet(ch, g.bx + i * 45, 57, 20.500, o.mono ? { disc: ink, ink: ground } : {})).join(''); };
REAL.add('subway_sign', { w: subW(), n: ['New York subway sign', '纽约地铁指示牌'],
  by: ['after the sign system of Massimo Vignelli and Bob Noorda, manual of 1970, in the white on black form and the line colours used today', '依照马西莫·维涅里和鲍勃·诺达的指示牌系统（1970 年手册），采用今天的黑底白字和线路颜色'], d: subSign, sign: subSign, signW: subW, bullet });

/* ================= AEG, about 1908 =================
   One hexagon standing on its point. Inside it three hexagon cells of half its size, packed like a honeycomb: A and E above, G below.
   The cells touch the outer hexagon at three of its corners and at the middle of every side. The letters are roman capitals with small serifs. */
const hexD = (cx, cy, r) => 'M' + [0, 1, 2, 3, 4, 5].map(i => { const t = (i * 60 - 90) * Math.PI / 180; return f2(cx + r * Math.cos(t)) + ' ' + f2(cy + r * Math.sin(t)); }).join('L') + 'Z';
const AEG_A = 'M40 0H58L88.700 96H100V100H61V96H70L62.600 72H25.500L17 96H26V100H0V96H9ZM44.500 12L27.300 67H61Z';
const AEG_E = 'M0 0H66L68 24H63.500Q61 6 46 5H29V46H40Q49 45.500 50 36H54.500V62H50Q49 51.500 40 51H29V95H47Q63 94 66.500 74H71L68 100H0V96H10V4H0Z';
const AEG_G = 'M86 0V31H81.500L77 27.800A30 44.500 0 1 0 69 85.600V60H59V56H96V60H87V81.200A48 51 0 1 1 82 13L82.500 0Z';
REAL.add('aeg', { w: .866, n: ['AEG trademark', 'AEG 商标'], by: ['Peter Behrens, about 1908', '彼得·贝伦斯，约 1908 年'],
  d: (o = {}) => { const c = o.mono || '#1A1A1A', cx = 43.300, cy = 50, r = 25, cell = (t, d, wd) => { const x = cx + r * Math.cos(t * Math.PI / 180), y = cy - r * Math.sin(t * Math.PI / 180), k = .215;
      return `<path d="${hexD(x, y, r - 2.600)}" fill="none" stroke="${c}" stroke-width="1.500" stroke-linejoin="miter"/><path d="${d}" fill="${c}" fill-rule="evenodd" transform="translate(${f2(x - wd * k / 2)} ${f2(y - 50 * k)}) scale(${k})"/>`; };
    return `<path d="${hexD(cx, cy, 48.300)}" fill="none" stroke="${c}" stroke-width="3.200" stroke-linejoin="miter"/>` + cell(150, AEG_A, 100) + cell(30, AEG_E, 71) + cell(270, AEG_G, 96); } });

/* ================= The rabbit plate, Northern Song =================
   The bronze plate is 13.2 cm high and 12.4 cm wide. The shop name runs across the top, read from the right. In the middle the white rabbit
   pounds with its pestle, between two columns that tell the buyer to look for it. Below, seven columns of four characters, read from the right. */
const KAI = "'Kaiti SC', STKaiti, KaiTi, 'Kaiti TC', 'Songti SC', SimSun, 'PingFang SC', 'Microsoft YaHei', serif";
const col = (s, x, y0, sz, pitch, c) => `<text font-family="${KAI}" font-size="${sz}" font-weight="700" text-anchor="middle" fill="${c}" x="${[...s].map(() => f2(x)).join(' ')}" y="${[...s].map((_, i) => f2(y0 + i * pitch)).join(' ')}">${s}</text>`;
REAL.add('rabbit', { w: .939, n: ['Printing plate of the Liu family fine needle shop in Jinan', '济南刘家功夫针铺铜版'], by: ['Northern Song dynasty, National Museum of China', '北宋，中国国家博物馆藏'],
  d: (o = {}) => { const ink = o.mono || '#33240F', ground = o.mono ? '#FFFFFF' : '#B7935A', pale = o.mono ? '#FFFFFF' : '#C7A771', W = 93.900, low = '收買上等鋼條造功夫細針不誤宅院使用轉賣興販別有加饒請記白';
    const shapes = (fill, st) => { const a = st ? ` fill="${fill}" stroke="${fill}" stroke-width="${st}" stroke-linejoin="round"` : ` fill="${fill}"`;
      return `<ellipse cx="33" cy="35.200" rx="5.800" ry="7.600" transform="rotate(14 33 35.200)"${a}/><ellipse cx="36.500" cy="40.500" rx="5.600" ry="4.400"${a}/><ellipse cx="32" cy="45.300" rx="5.200" ry="1.500"${a}/><circle cx="41.800" cy="40" r="1.700"${a}/>`
        + `<ellipse cx="28.800" cy="26.800" rx="4.600" ry="3.700" transform="rotate(-18 28.800 26.800)"${a}/><ellipse cx="32.200" cy="21.200" rx="1.350" ry="5" transform="rotate(24 32.200 21.200)"${a}/><ellipse cx="35" cy="22.600" rx="1.350" ry="5" transform="rotate(44 35 22.600)"${a}/>`
        + `<path d="M31.500 31.500L22.200 30.500L21.700 33L30.800 35.200Z"${a}/><path d="M32 34.500L22.300 34.800L22.300 37.200L31.500 37.800Z"${a}/>`; };
    return `<rect width="${W}" height="100" fill="${ground}"/><rect x="1.600" y="1.600" width="${f2(W - 3.200)}" height="96.800" fill="none" stroke="${ink}" stroke-width="1.300"/>`
      + `<path d="M3.500 17H${f2(W - 3.500)}M3.500 61.500H${f2(W - 3.500)}M18.500 17V61.500M${f2(W - 18.500)} 17V61.500" fill="none" stroke="${ink}" stroke-width=".800"/>`
      + `<text x="${f2(W / 2)}" y="13.200" font-family="${KAI}" font-size="9.800" font-weight="700" text-anchor="middle" textLength="84" lengthAdjust="spacing" fill="${ink}">鋪針夫功家劉南濟</text>`
      + col('認門前白', W - 11, 28.200, 9.200, 10.300, ink) + col('兔兒為記', 11, 28.200, 9.200, 10.300, ink)
      + `<rect x="20.500" y="19" width="${f2(W - 41)}" height="40.500" fill="${pale}"/>`
      + `<g transform="translate(${f2(W / 2 - 31.500)} 3.500)">`
      + `<path d="M16 39.800H28L26.300 46.600H17.700Z" fill="${pale}" stroke="${ink}" stroke-width="1"/><path d="M21.200 21.500H22.800L23.400 41H20.600Z" fill="${ink}"/>`
      + shapes(ink, 1.300) + shapes('#FFFFFF') + `<circle cx="27.300" cy="26.200" r=".650" fill="${ink}"/><path d="M14 46.800H46" stroke="${ink}" stroke-width=".800" fill="none"/></g>`
      + [0, 1, 2, 3, 4, 5, 6].map(i => col(low.slice(i * 4, i * 4 + 4), W - 9.700 - i * 12.420, 70.600, 7.800, 8.700, ink)).join(''); } });
})(typeof window !== 'undefined' ? window : globalThis);
