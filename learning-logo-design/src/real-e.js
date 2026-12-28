/* Make Your Mark: real marks, part e. See real.js.
   The marks the designers' stories are about: the NeXT cube, the striped globe, two bank emblems, the bid emblem, the superellipse,
   the two Underground signs, the swoosh and the heart. Each is built here from what is known of its geometry. Nothing is traced. */
(function (root) {
'use strict';
const REAL = root.REAL || require('./real.js');
const f = v => +(+v).toFixed(2), f1 = v => +(+v).toFixed(1), f3 = v => +(+v).toFixed(4), PI = Math.PI, rad = d => d * PI / 180;
const poly = pts => 'M' + pts.map(p => f(p[0]) + ' ' + f(p[1])).join('L') + 'Z';

/* ---------- lettering ----------
   Capitals drawn with a flat pen t wide in a box 1 high and w wide: s is the pen's centre line, p is a filled outline.
   Round letters are true circles when w is 1 (Johnston's O) and ovals when it is less (a plain grotesque). */
const cap = (ch, w, t) => { const a = t / 2, b = 1 - a, rx = (w - t) / 2, ry = (1 - t) / 2, cx = w / 2, d = t * 1.14, pt = (deg, k = 1) => f3(cx + rx * k * Math.cos(rad(deg))) + ' ' + f3(.5 + ry * Math.sin(rad(deg)));
  switch (ch) {
    case 'U': return { s: `M${f3(a)} 0V${f3(b - rx)}A${f3(rx)} ${f3(rx)} 0 0 0 ${f3(w - a)} ${f3(b - rx)}V0` };
    case 'N': return { p: `M0 0h${f3(t)}v1h${f3(-t)}ZM${f3(w - t)} 0h${f3(t)}v1h${f3(-t)}ZM0 0h${f3(d)}L${f3(w)} 1h${f3(-d)}Z` };
    case 'D': return { s: `M${f3(a)} ${f3(a)}H${f3(w - a - ry)}A${f3(ry)} ${f3(ry)} 0 0 1 ${f3(w - a - ry)} ${f3(b)}H${f3(a)}Z` };
    case 'E': return { s: `M${f3(w)} ${f3(a)}H${f3(a)}V${f3(b)}H${f3(w)}M${f3(a)} .49H${f3(w * .9)}` };
    case 'R': { const yb = .55, r = (yb - a) / 2; return { s: `M${f3(a)} 1V${f3(a)}H${f3(w - a - r)}A${f3(r)} ${f3(r)} 0 0 1 ${f3(w - a - r)} ${f3(yb)}H${f3(a)}`, p: `M${f3(w * .4)} ${f3(yb)}h${f3(d)}L${f3(w)} 1h${f3(-d)}Z` }; }
    case 'G': return { s: `M${pt(-44)}A${f3(rx)} ${f3(ry)} 0 1 0 ${f3(w - a)} .5`, p: `M${f3(cx + rx * .1)} .5H${f3(w)}v${f3(t)}H${f3(cx + rx * .1)}Z` };
    case 'O': return { s: `M${f3(a)} .5A${f3(rx)} ${f3(ry)} 0 1 0 ${f3(w - a)} .5A${f3(rx)} ${f3(ry)} 0 1 0 ${f3(a)} .5Z` };
    case 'C': return { s: `M${pt(-46)}A${f3(rx)} ${f3(ry)} 0 1 0 ${pt(46)}` };
    case 'V': return { p: `M0 0h${f3(d)}L${f3(cx)} ${f3((cx - d) / (cx - d / 2))}L${f3(w - d)} 0h${f3(d)}L${f3(cx + d / 2)} 1h${f3(-d)}Z` };
    case 'A': return { p: `M0 1h${f3(d)}L${f3(cx)} ${f3(1 - (cx - d) / (cx - d / 2))}L${f3(w - d)} 1h${f3(d)}L${f3(cx + d / 2)} 0h${f3(-d)}ZM${f3(w * .2)} .6v${f3(t * .9)}h${f3(w * .6)}v${f3(-t * .9)}Z` };
    case 'T': return { p: `M0 0h${f3(w)}v${f3(t)}h${f3(-w)}ZM${f3(cx - a)} 0h${f3(t)}v1h${f3(-t)}Z` };
    default: return {};
  } };
/* a word of such capitals, h high, starting at x with its top at y; returns [svg, width] */
const word = (str, x, y, h, t, W, gap, c) => { let out = '', px = 0; for (const ch of str) { if (ch === ' ') { px += W[' '] || .4; continue; } const g = cap(ch, W[ch], t);
  out += `<g transform="translate(${f(x + px * h)} ${f(y)}) scale(${f3(h)})">${g.s ? `<path d="${g.s}" fill="none" stroke="${c}" stroke-width="${t}"/>` : ''}${g.p ? `<path d="${g.p}" fill="${c}"/>` : ''}</g>`; px += W[ch] + gap; } return [out, (px - gap) * h]; };
const wordW = (str, W, gap) => [...str].reduce((s, ch) => s + (ch === ' ' ? (W[' '] || .4) : W[ch] + gap), 0) - gap;
/* Johnston's capitals keep the widths of Roman inscriptions: O a circle, N and U wide, E and R about half as wide */
const JOHNSTON = { U: .8, N: .83, D: .84, E: .56, R: .64, G: .96, O: 1 }, GROT = { C: .72, O: .76, V: .78, E: .58, N: .74, T: .66, G: .76, A: .8, R: .68, D: .72, ' ': .42 };

/* ---------- NeXT, Paul Rand, 1986 ----------
   A black cube seen a little from above and from the left, turned 28 degrees. On its front face the name in two rows,
   N in vermilion, e in yellow, X in green, T in pink. Drawn on the face (a square of 100) and then turned. */
(() => { const A = 28, ca = Math.cos(rad(A)), sa = Math.sin(rad(A)), D = 13, rot = ([x, y]) => [x * ca + y * sa, -x * sa + y * ca];
  const pts = [[0, 0], [100, 0], [100, 100], [0, 100], [-D, -D], [100 - D, -D], [-D, 100 - D]].map(rot), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys), H = Math.max(...ys) - y0, Wd = Math.max(...xs) - x0, k = 100 / H;
  REAL.add('next1986', { w: +(Wd / H).toFixed(3), n: ['NeXT logo', 'NeXT 标志'], by: ['Paul Rand, 1986', '保罗·兰德，1986 年'], d: (o = {}) => { const m = o.mono, c = h => m ? '#FFFFFF' : h;
    return `<g transform="translate(${f(-x0 * k)} ${f(-y0 * k)}) scale(${f3(k)}) rotate(${-A})">`
      + `<path d="M0 0L${-D} ${-D}H${100 - D}L100 0Z" fill="${m || '#3B3B3D'}"${m ? ' opacity=".72"' : ''}/><path d="M0 0L${-D} ${-D}V${100 - D}L0 100Z" fill="${m || '#1E1E20'}"${m ? ' opacity=".86"' : ''}/>`
      + `<rect width="100" height="100" fill="${m || '#000000'}"/>`
      + `<g transform="translate(50 50) scale(1.13) translate(-50 -50)">`
      /* N */ + `<path d="M19 16.5h9.2l9.6 15.2V16.5H47v31h-9.2l-9.6-15.2V47.5H19Z" fill="${c('#EF4130')}"/>`
      /* e */ + `<path d="M77.6 35.5A11.4 9.3 0 1 0 73.4 42.7" fill="none" stroke="${c('#FFD400')}" stroke-width="7.2"/><path d="M55 34.9H79" fill="none" stroke="${c('#FFD400')}" stroke-width="5.4"/>`
      /* X */ + `<path d="M19 52.5h10.6l5.2 9l5.2-9H50.6l-10.4 15.3L51 83.5H40.4l-5.6-9.6l-5.6 9.6H18.6l10.8-15.7Z" fill="${c('#3FA535')}"/>`
      /* T */ + `<path d="M53 52.5H81v8.2H71.4v22.8H62.6V60.7H53Z" fill="${c('#E6007E')}"/></g></g>`; } }); })();

/* ---------- AT&T globe, Saul Bass, 1983 ----------
   A blue disc cut by twelve level white lines. Each line swells where light would fall on a ball lit from the upper left
   and thins to a hair on the far side, so the eye reads a sphere though nothing but lines is drawn. */
(() => { const N = 12, R = 50, P = 100 / (N + .9), LX = -.52, LY = -.46, LZ = Math.sqrt(1 - LX * LX - LY * LY);
  const th = (x, y) => { const z2 = 1 - (x * x + y * y) / (R * R), z = z2 > 0 ? Math.sqrt(z2) : 0, b = Math.max(0, (x / R) * LX + (y / R) * LY + z * LZ); return P * (.1 + .7 * Math.pow(b, 2.2)); };
  let d = '';
  for (let i = 0; i < N; i++) { const yc = (i - (N - 1) / 2) * P, top = [], bot = []; for (let x = -R + 2; x < R; x += 4) { const t = th(x, yc) / 2; if (x * x + (yc - t) * (yc - t) <= R * R) top.push([x, yc - t]); if (x * x + (yc + t) * (yc + t) <= R * R) bot.push([x, yc + t]); }
    /* the ends lie on the circle itself */
    const end = (sgn, s) => { let lo = 0, hi = R; for (let n = 0; n < 30; n++) { const x = (lo + hi) / 2, y = yc + s * th(sgn * x, yc) / 2; if (x * x + y * y <= R * R) lo = x; else hi = x; } return [sgn * lo, yc + s * th(sgn * lo, yc) / 2]; };
    const arc = (p, q) => { const a0 = Math.atan2(p[1], p[0]), a1 = Math.atan2(q[1], q[0]); return [1, 2, 3, 4].map(n => [R * Math.cos(a0 + (a1 - a0) * n / 5), R * Math.sin(a0 + (a1 - a0) * n / 5)]); };
    const tl = end(-1, -1), tr = end(1, -1), br = end(1, 1), bl = end(-1, 1), pts = [tl, ...top, tr, ...arc(tr, br), br, ...bot.reverse(), bl, ...arc(bl, tl)]; d += 'M' + pts.map(p => f1(p[0] + 50) + ' ' + f1(p[1] + 50)).join('L') + 'Z'; }
  REAL.add('att1983', { w: 1, n: ['AT&T globe', 'AT&T 地球标志'], by: ['Saul Bass, 1983', '索尔·巴斯，1983 年'], d: (o = {}) => `<circle cx="50" cy="50" r="50" fill="${o.mono || '#0085CA'}"/><path d="${d}" fill="#FFFFFF"/>` }); })();

/* ---------- Industrial and Commercial Bank of China, Chen Hanmin, in use from 1989 ----------
   A ring like the rim of an old coin. Inside it the character for industry, cut down the middle into two halves that mirror each other. */
REAL.add('icbc', { w: 1, n: ['ICBC emblem', '中国工商银行行徽'], by: ['Chen Hanmin, in use from 1989', '陈汉民，1989 年起使用'], d: (o = {}) => { const c = o.mono || '#C7000B', half = 'M26.5 26.5H48V73.5H26.5V57H38V43H26.5Z';
  return `<circle cx="50" cy="50" r="44.25" fill="none" stroke="${c}" stroke-width="11.5"/><path d="${half}" fill="${c}"/><path d="${half}" fill="${c}" transform="translate(100 0) scale(-1 1)"/>`; } });

/* ---------- HSBC hexagon, Henry Steiner, 1983 ----------
   A square cut by its two diagonals: the top and bottom quarters red, the side quarters white. One red triangle the size of a quarter
   is added on each side, so the figure is exactly twice as wide as it is high. */
REAL.add('hsbc', { w: 2, n: ['HSBC hexagon', '汇丰银行六边形标志'], by: ['Henry Steiner, 1983', '石汉瑞，1983 年'], d: (o = {}) => { const c = o.mono || '#DB0011';
  return `<path d="M50 0H150V100H50Z" fill="#FFFFFF"/><path d="M50 0H150L100 50ZM50 100H150L100 50ZM0 50L50 0V100ZM200 50L150 0V100Z" fill="${c}"/>`; } });

/* ---------- Beijing 2008 bid emblem, Chen Shaohua, 2000 ----------
   Five brush strokes in the five Olympic colours, each one loop of a five pointed knot, each passing over one neighbour and under the other.
   The loops are the head, arms and legs of a figure in motion. The brushwork of the original is by hand: this is the construction only. */
(() => { const AMP = .66, LOBE = [.74, 1.16, 1.04, 1.04, 1.16], COL = ['#16181D', '#009F3D', '#0085C7', '#DF0024', '#F4C300'], S = 26.2, TILT = rad(-9), W = 8.2;
  const at = (th, k) => { const c = Math.cos(2.5 * (th - k * 4 * PI / 5)), r = 1 + AMP * c * (c > 0 ? LOBE[k] : 1), a = th - PI / 2 + TILT; return [50 + S * r * Math.cos(a), 52 + S * r * Math.sin(a)]; };
  /* one stroke from u0 to u1 of its loop (0 is where it starts, near the middle; .5 is the tip): the brush is pressed hard at first and lifted at the end,
     so it is drawn as short pieces of a round pen, each a little thinner than the one before */
  const stroke = (k, u0, u1) => { const t0 = k * 4 * PI / 5 - 2 * PI / 5 - .16, t1 = k * 4 * PI / 5 + 2 * PI / 5 + .14, n = Math.round(22 * (u1 - u0)); let out = '';
    for (let i = 0; i < n; i++) { const ua = u0 + (u1 - u0) * i / n, ub = u0 + (u1 - u0) * (i + 1) / n, um = (ua + ub) / 2, w = W * (um < .05 ? .7 + .3 * um / .05 : 1 - .72 * Math.pow((um - .05) / .95, 1.5));
      const [A, M, B] = [ua, um, ub].map(u => at(t0 + (t1 - t0) * u, k)), Q = [2 * M[0] - (A[0] + B[0]) / 2, 2 * M[1] - (A[1] + B[1]) / 2];
      out += `<path d="M${A.map(f1).join(' ')}Q${Q.map(f1).join(' ')} ${B.map(f1).join(' ')}" stroke-width="${f1(w)}"/>`; }
    return out; };
  const parts = [0, 1, 2, 3, 4].map(k => [stroke(k, 0, 1), stroke(k, 0, .5)]);
  REAL.add('beijing2008bid', { w: 1, n: ['Beijing 2008 bid emblem', '北京申办 2008 年奥运会标志'], by: ['Chen Shaohua, 2000', '陈绍华，2000 年'], d: (o = {}) => { const g = (k, i) => `<g stroke="${o.mono || COL[k]}">${parts[k][i]}</g>`;
    return `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${[0, 1, 2, 3, 4].map(k => g(k, 0)).join('')}${[0, 1, 2, 3, 4].map(k => g(k, 1)).join('')}</g>`; } }); })();

/* ---------- Xiaomi, with Kenya Hara, 2021 ----------
   The outline is the curve |x|^3 + |y|^3 = 1, a superellipse, which sits between a square and a circle. The letterform is unchanged in idea:
   an arch with one round shoulder, a bar standing inside it, and a bar beside it. */
(() => { const sup = (cx, cy, r, n, m = 120) => 'M' + Array.from({ length: m }, (_, i) => { const a = i / m * 2 * PI, c = Math.cos(a), s = Math.sin(a); return f(cx + r * Math.sign(c) * Math.abs(c) ** (2 / n)) + ' ' + f(cy + r * Math.sign(s) * Math.abs(s) ** (2 / n)); }).join('L') + 'Z';
  const body = sup(50, 50, 50, 3), T = 8.4, X0 = 20.6, Y0 = 29.5, Y1 = 70.5, RO = 15.6, XR = X0 + 5 * T, RI = RO - T;
  const mi = `M${X0} ${Y0}H${f(XR - RO)}A${RO} ${RO} 0 0 1 ${f(XR)} ${f(Y0 + RO)}V${Y1}h${-T}V${f(Y0 + RO)}A${f(RI)} ${f(RI)} 0 0 0 ${f(XR - RO)} ${f(Y0 + T)}H${f(X0 + T)}V${Y1}h${-T}Z`
    + `M${f(X0 + 2 * T)} ${f(Y0 + 2 * T)}h${T}V${Y1}h${-T}ZM${f(X0 + 6 * T)} ${Y0}h${T}V${Y1}h${-T}Z`;
  REAL.add('xiaomi2021', { w: 1, n: ['Xiaomi logo', '小米标志'], by: ['Xiaomi with Kenya Hara, 2021', '小米与原研哉，2021 年'], d: (o = {}) => `<path d="${body}" fill="${o.mono || '#FF6900'}"/><path d="${mi}" fill="#FFFFFF"/>` }); })();

/* ---------- London Underground ----------
   1908: a solid red disc behind a blue bar that carries the station's name in plain white capitals.
   1917: Edward Johnston opens the disc into a ring and sets the name of the railway in his own capitals, the first and last letter larger,
   the letters between them held by a rule above and below. Bar 123 long and 20 high on a ring 100 across and 19 thick. */
const LU_RED = '#DC241F', LU_BLUE = '#0019A8';
REAL.add('underground1908', { w: 1.4, n: ['Underground station sign', '伦敦地铁站名牌'], by: ['London, the form used from 1908; a sign at Ealing Broadway, where some of the signs are later copies', '伦敦，1908 年起使用的式样；图为伊灵百老汇站的站牌，该站部分站牌是后来的复制品'], d: (o = {}) => { const name = 'COVENT GARDEN', t = .17, gap = .15, h = 11.6, wd = wordW(name, GROT, gap) * h;
  return `<circle cx="70" cy="50" r="50" fill="${o.mono || LU_RED}"/><rect x="0" y="37.5" width="140" height="25" fill="${o.mono ? '#FFFFFF' : LU_BLUE}"${o.mono ? ` stroke="${o.mono}" stroke-width="2"` : ''}/>` + word(name, 70 - wd / 2, 50 - h / 2, h, t, GROT, gap, o.mono || '#FFFFFF')[0]; } });
REAL.add('underground1917', { w: 1.23, n: ['Underground roundel', '伦敦地铁圆标'], by: ['Edward Johnston, 1917', '爱德华·约翰斯顿，1917 年'], d: (o = {}) => { const ink = o.mono || '#FFFFFF', t = .15, gap = .2, hb = 13, hs = 7.9, mid = 'NDERGROUN';
  const wU = JOHNSTON.U * hb, wD = JOHNSTON.D * hb, wm = wordW(mid, JOHNSTON, gap) * hs, sp = 2.1, tot = wU + sp + wm + sp + wD, x = 61.5 - tot / 2, y = 50 - hb / 2, rule = 1.15;
  return `<circle cx="61.5" cy="50" r="40.5" fill="none" stroke="${o.mono || LU_RED}" stroke-width="19"/><rect x="0" y="40" width="123" height="20" fill="${o.mono ? '#FFFFFF' : LU_BLUE}"${o.mono ? ` stroke="${o.mono}" stroke-width="2"` : ''}/>`
    + word('U', x, y, hb, t * .92, JOHNSTON, 0, ink)[0] + word(mid, x + wU + sp, 50 - hs / 2, hs, t, JOHNSTON, gap, ink)[0] + word('D', x + wU + sp + wm + sp, y, hb, t * .92, JOHNSTON, 0, ink)[0]
    + `<path d="M${f(x + wU + sp)} ${f(y)}h${f(wm)}v${rule}h${f(-wm)}ZM${f(x + wU + sp)} ${f(y + hb - rule)}h${f(wm)}v${rule}h${f(-wm)}Z" fill="${ink}"/>`; } });

/* ---------- Nike swoosh, Carolyn Davidson, 1971 ----------
   One shape: a hook at the left whose point is level with the tip of the tail, a full belly, and a tail with two almost straight edges
   that meet in a point far to the right. About 2.86 times as wide as it is high. */
REAL.add('nike', { w: 2.86, n: ['Nike swoosh', '耐克的钩形标志'], by: ['Carolyn Davidson, 1971', '卡罗琳·戴维森，1971 年'], d: (o = {}) =>
  `<path d="M286 0L78 88.5C61 96 46 100 33.5 100C20 100 10.5 95.5 4.5 86C0.6 79.6 -0.6 72 1 62.6C2.6 53.4 6.6 43.6 13.2 33.2C19 24.6 28 13.6 40.6 0.2C35.6 8 32.6 15.4 31.2 22.2C28 36.4 31 46.8 40.2 53.4C44.6 56.4 50.8 58 58.4 58C64.6 58 71.6 57 79.4 55Z" fill="${o.mono || '#111111'}"/>` });

/* ---------- I love New York, Milton Glaser, 1977 ----------
   A rebus in two rows: the letter I and a red heart above, N and Y below, in a rounded slab face of the typewriter kind.
   The letters are drawn as pen lines with round ends, as that face is. */
REAL.add('ilny', { w: 1.05, n: ['I Love New York logo', '“我爱纽约”标志'], by: ['Milton Glaser, 1977', '米尔顿·格拉泽，1977 年'], d: (o = {}) => { const k = o.mono || '#111111', st = `fill="none" stroke="${k}" stroke-linejoin="round"`;
  return `<g ${st} stroke-width="7.6"><path d="M23 6V42M19 58V94M19 58L43 92.6V58M60.5 58L76.5 77L92.5 58M76.5 77V94"/></g>`
    + `<g ${st} stroke-width="5.8" stroke-linecap="round"><path d="M11.5 4.9H34.5M11.5 43.1H34.5M8 56.9H21M8 95.1H30M33 56.9H52M52.5 56.9H68.5M84.5 56.9H100.5M66 95.1H87"/></g>`
    + `<path d="M74.5 46C62 36.5 50 28 50 16C50 7.6 56.4 2 63.4 2C68.2 2 72.4 4.8 74.5 9.2C76.6 4.8 80.8 2 85.6 2C92.6 2 99 7.6 99 16C99 28 87 36.5 74.5 46Z" fill="${o.mono || '#E4002B'}"/>`; } });
})(typeof window !== 'undefined' ? window : globalThis);
