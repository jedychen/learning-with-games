/* Make Your Mark: real marks, part a. See real.js. The marks of sheets 01, 02 and 05: the Michelin tyre man of 1898 and a later one,
   the IBM letters of 1956 and their eight stripes of 1972, the Tokyo 1964 emblem, the Tiffany box and the Lufthansa crane.
   The IBM letters and the emblem are built from their construction. The tyre man, the box and the crane are drawn by hand in code. */
(function (root) {
'use strict';
const REAL = root.REAL || require('./real.js');
const f = v => +(+v).toFixed(2);
const P = (d, fill, o = '') => `<path d="${d}" fill="${fill}"${o}/>`;
const HELV = "'Helvetica Neue', Helvetica, Arial, sans-serif";

/* ---------- IBM: three slab serif letters, 1956. In 1972 the same letters were cut into 8 stripes with 7 gaps. ---------- */
const IBM_BLUE = '#1F70C1', BAR = 7.9, GAP = (100 - 8 * BAR) / 7, SERIF = 2 * BAR + GAP, FOOT = 100 - SERIF;
const IBM_D = `M0 0H49V${f(SERIF)}H35V${f(FOOT)}H49V100H0V${f(FOOT)}H14V${f(SERIF)}H0Z`
  + `M57 0H110C120 0 125 6 125 17V30C125 38 122 44 117 49.5C123 54 127 61 127 70V83C127 94 121 100 110 100H57V${f(FOOT)}H71V${f(SERIF)}H57ZM92 ${f(SERIF)}V39.4H101C105 39.4 106.5 35.5 106.5 30.2C106.5 25 105 ${f(SERIF)} 101 ${f(SERIF)}ZM92 60.6V${f(FOOT)}H102C106.5 ${f(FOOT)} 108.5 75 108.5 69.8C108.5 64.5 106.5 60.6 102 60.6Z`
  + `M135 0H182L192.5 38.7L203 0H250V${f(SERIF)}H236V${f(FOOT)}H250V100H201V${f(FOOT)}H215V25.8L202 73.7H183L170 25.8V${f(FOOT)}H184V100H135V${f(FOOT)}H149V${f(SERIF)}H135Z`;
REAL.add('ibm1956', { w: 2.5, n: ['IBM logo', 'IBM 标志'], by: ['Paul Rand, 1956', '保罗·兰德，1956 年'], d: (o = {}) => P(IBM_D, o.mono || '#1D1D1B', ' fill-rule="evenodd"') });
REAL.add('ibm1972', { w: 2.5, n: ['IBM logo with 8 stripes', 'IBM 八道条纹标志'], by: ['Paul Rand, 1972', '保罗·兰德，1972 年'],
  d: (o = {}) => { const body = P(IBM_D, o.mono || IBM_BLUE, ' fill-rule="evenodd"'); return Array.from({ length: 8 }, (_, i) => { const y = f(i * (BAR + GAP)); return `<svg x="0" y="${y}" width="250" height="${BAR}" viewBox="0 ${y} 250 ${BAR}">${body}</svg>`; }).join(''); } });

/* ---------- Tokyo 1964: a red disc, the five rings and the words, all on one axis ---------- */
const T64 = { red: '#C8102E', gold: '#B08D3C', D: 64.5 };
REAL.add('tokyo1964', { w: T64.D / 100, n: ['Emblem of the Tokyo 1964 Olympic Games', '1964 年东京奥运会会徽'], by: ['Yusaku Kamekura, 1960', '龟仓雄策，1960 年'],
  d: (o = {}) => { const r = T64.D / 2, R = 5.75, g = o.mono || T64.gold, ring = (dx, dy) => `<circle cx="${f(r + dx)}" cy="${f(75.2 + dy)}" r="${R}" fill="none" stroke="${g}" stroke-width="1.25"/>`;
    return `<circle cx="${r}" cy="${r}" r="${r}" fill="${o.mono || T64.red}"/>` + ring(-2.25 * R, 0) + ring(0, 0) + ring(2.25 * R, 0) + ring(-1.125 * R, R) + ring(1.125 * R, R)
      + `<text x="${f(r - 21)}" y="99.4" font-family="${HELV}" font-weight="700" font-size="9.6" textLength="42" lengthAdjust="spacingAndGlyphs" fill="${g}">TOKYO 1964</text>`; } });

/* ---------- Tiffany: the blue box with its white ribbon, and the name in wide serif capitals. o.word: the name as ready SVG, in place of the typed one ---------- */
const TIFF = '#81D8D0';
REAL.add('tiffany', { w: 1, n: ['Tiffany blue boxes', '蒂芙尼蓝盒子'], by: ['Tiffany & Co., blue in use since 1845', '蒂芙尼公司，这种蓝色自 1845 年起使用'],
  d: (o = {}) => { const c = o.mono || TIFF, wh = '#FFFFFF', sh = 'rgba(0,0,0,.14)';
    return `<rect x="10" y="38" width="80" height="44" fill="${c}"/><rect x="10" y="38" width="80" height="4" fill="${sh}"/><rect x="7" y="22" width="86" height="17" fill="${c}"/>`
      + `<rect x="44.5" y="22" width="11" height="60" fill="${wh}"/><rect x="10" y="55" width="80" height="9" fill="${wh}"/><rect x="44.5" y="38" width="11" height="3" fill="${sh}"/>`
      + P('M50 20C40 6 26 4 24 11C22 18 36 22 50 21ZM50 20C60 6 74 4 76 11C78 18 64 22 50 21Z', wh, ` stroke="${c}" stroke-width="1.2"`) + P('M47 19L36 33L42 32L44 37L51 22ZM53 19L64 33L58 32L56 37L49 22Z', wh, ` stroke="${c}" stroke-width="1"`) + `<rect x="45.5" y="16.5" width="9" height="7" rx="2" fill="${wh}" stroke="${c}" stroke-width="1"/>`
      + (o.word != null ? o.word : `<text x="50" y="97" font-family="Baskerville, 'Baskerville Old Face', 'Times New Roman', Times, serif" font-size="10.4" letter-spacing="1.3" text-anchor="middle" fill="${o.mono || '#16181D'}">TIFFANY &amp; CO.</text>`); } });

/* ---------- Lufthansa: the crane in a ring. The bird is Otto Firle's of 1918; the thin ring and deep blue are the 2018 version. ---------- */
const LH = { blue: '#05164D', yellow: '#FFAD00' };
REAL.add('lufthansa', { w: 1, n: ['Lufthansa crane', '汉莎航空的鹤'], by: ['Otto Firle, 1918, in the version of 2018', '奥托·菲尔勒，1918 年；图为 2018 年的版本'],
  d: (o = {}) => { const c = o.mono || LH.blue;
    return `<circle cx="50" cy="50" r="46.6" fill="none" stroke="${c}" stroke-width="3.6"/>`
      + P('M10.5 70.5L31 60.8C40.5 56 50 51.6 58.5 47.4L90.5 31.6L61.5 51.4C54.5 55.6 47.6 59.4 40.5 63C34.5 66 28 68.6 21.6 70.2Z', c)
      + P('M36.6 58.6C31.6 44.6 32.6 27.4 43.6 12.4C45.6 26.6 51.4 38.6 57.6 47.8Z', c) + P('M39.5 63.4L27 82.6L33.4 70.6L18.6 81.6L31.6 67.4Z', c); } });

/* ---------- The Michelin tyre man. O'Galop's poster of 1898 shows a broad man built of many thin tyres, with pince-nez, a cigar
   and a goblet raised in a toast. Later drawings have fewer, fatter rings and a wave. Drawn by hand in code: the idea and the build, not the poster's lines. ---------- */
const tyreMan = (o = {}) => { const ink = o.mono || '#1F1A17', wh = '#FFFFFF', el = (cx, cy, rx, ry, rot) => `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${wh}" stroke="${ink}" stroke-width="${o.sw}"${rot ? ` transform="rotate(${f(rot)} ${f(cx)} ${f(cy)})"` : ''}/>`;
  const stack = (cx, y0, y1, n, rx) => Array.from({ length: n }, (_, i) => el(cx, y0 + (y1 - y0) * (i + .5) / n, rx(i / Math.max(1, n - 1)), (y1 - y0) / n * .62)).join('');
  const chain = (pts, n, r) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1), k = Math.min(pts.length - 2, Math.floor(t * (pts.length - 1))), u = t * (pts.length - 1) - k, a = pts[k], b = pts[k + 1]; return el(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, r * .62, r, Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI); }).join('');
  const legs = stack(31, 70, 95, o.leg, () => 9.5) + stack(51, 70, 95, o.leg, () => 9.5) + el(28, 96.4, 11, 3) + el(54, 96.4, 11, 3);
  const armL = chain([[25, 38], [13, 46], [9, 60]], o.arm, 5.6) + `<circle cx="9" cy="65" r="4.6" fill="${wh}" stroke="${ink}" stroke-width="${o.sw}"/>`;
  const armR = chain([[57, 38], [68, 31], [72, 17]], o.arm, 5.6) + `<circle cx="72.4" cy="12.4" r="4.6" fill="${wh}" stroke="${ink}" stroke-width="${o.sw}"/>`;
  const torso = stack(41, 31, 72, o.n, t => 15 + 8 * Math.sin(Math.PI * Math.min(1, t * 1.15)));
  const head = o.old ? stack(41, 9, 31, 4, t => [7.5, 10, 10.5, 9][Math.round(t * 3)]) + `<circle cx="37" cy="17.6" r="2.6" fill="${wh}" stroke="${ink}" stroke-width="1"/><circle cx="45" cy="17.6" r="2.6" fill="${wh}" stroke="${ink}" stroke-width="1"/><path d="M39.6 17.6h2.8M47.6 17.4L52 15.6" stroke="${ink}" stroke-width=".8" fill="none"/><rect x="44" y="24.4" width="12" height="2.4" rx="1" fill="${ink}" transform="rotate(14 44 25.6)"/>`
    : el(41, 24, 11, 5) + `<circle cx="41" cy="16" r="11" fill="${wh}" stroke="${ink}" stroke-width="${o.sw}"/><circle cx="37" cy="14.6" r="1.7" fill="${ink}"/><circle cx="45" cy="14.6" r="1.7" fill="${ink}"/><path d="M36 19.6Q41 24 46 19.6" stroke="${ink}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
  const cup = o.old ? `<path d="M65.4 1.2H79.4C79.4 6.6 76.4 8.8 72.4 8.8C68.4 8.8 65.4 6.6 65.4 1.2Z" fill="${wh}" stroke="${ink}" stroke-width="1.1"/><path d="M67 1.2l1.4-1.2l1.6 1.2l1.6-1.2l1.6 1.2l1.6-1.2l1.4 1.2" stroke="${ink}" stroke-width=".8" fill="none"/>` : '';
  return legs + armL + armR + torso + head + cup; };
REAL.add('bibendum1898', { w: .82, n: ['The Michelin tyre man (Bibendum)', '米其林轮胎人（必比登）'], by: ['O’Galop (Marius Rossillon), 1898', '奥加洛普（马里于斯·罗西永），1898 年'], d: (o = {}) => tyreMan({ ...o, old: 1, n: 11, leg: 6, arm: 6, sw: 1.15 }) });
REAL.add('bibendum_later', { w: .82, n: ['The Michelin tyre man, a later drawing', '米其林轮胎人，后来的画法'], by: ['Michelin, late twentieth century', '米其林，二十世纪后期'], d: (o = {}) => tyreMan({ ...o, old: 0, n: 5, leg: 3, arm: 4, sw: 1.5 }) });
})(typeof window !== 'undefined' ? window : globalThis);
