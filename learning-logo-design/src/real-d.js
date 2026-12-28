/* Make Your Mark: real marks, part d. See real.js. The marks of sheets 09 and 10: the NASA logotype, the British Rail symbol,
   three steps of the Shell pecten, two of the Starbucks siren, and the Mastercard circles.
   The letters and the geometric marks are built from their construction. The shells and the siren are drawn by hand in code:
   close in colour, layout and idea, not line for line. */
(function (root) {
'use strict';
const REAL = root.REAL || require('./real.js');
const f = v => +(+v).toFixed(2), rad = a => a * Math.PI / 180;
const P = (d, fill, o = '') => `<path d="${d}" fill="${fill}"${o}/>`;
const S = (d, c, sw, o = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${sw}"${o}/>`;
/* a window w wide and 100 high that cuts off whatever is drawn outside it */
const win = (w, body) => `<svg x="0" y="0" width="${f(w)}" height="100" viewBox="0 0 ${f(w)} 100">${body}</svg>`;
/* a line through the points with every corner rounded to radius r */
const fillet = (pts, r) => { let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) { const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]], ul = Math.hypot(a[0] - b[0], a[1] - b[1]), vl = Math.hypot(c[0] - b[0], c[1] - b[1]), u = [(a[0] - b[0]) / ul, (a[1] - b[1]) / ul], v = [(c[0] - b[0]) / vl, (c[1] - b[1]) / vl];
    const t = r / Math.tan(Math.acos(u[0] * v[0] + u[1] * v[1]) / 2), cw = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) > 0 ? 1 : 0;
    d += `L${f(b[0] + u[0] * t)} ${f(b[1] + u[1] * t)}A${r} ${r} 0 0 ${cw} ${f(b[0] + v[0] * t)} ${f(b[1] + v[1] * t)}`; }
  return d + `L${f(pts[pts.length - 1][0])} ${f(pts[pts.length - 1][1])}`; };

/* ---------- NASA logotype, 1975: four letters in one stroke weight, every corner a curve, the A without a crossbar ---------- */
const NASA_RED = '#FC3D21', NW = 19, NH = NW / 2;
const wormN = (x, w) => { const r = 12, x1 = x + NH, x2 = x + w - NH; let cy = -10; for (let i = 0; i < 12; i++) { const vx = x2 - x1, vy = 100 - 2 * cy, th = Math.acos(vy / Math.hypot(vx, vy)); cy = r + NH - r / Math.tan(th / 2); }
  return fillet([[x1, 130], [x1, cy], [x2, 100 - cy], [x2, -30]], r); };
const wormA = (x, w) => { const r = 11; let ay = 0, hb = w / 2 - NH; for (let i = 0; i < 12; i++) { const half = Math.atan(hb / (100 - ay)); hb = w / 2 - NH / Math.cos(half); ay = NH - (r / Math.sin(half) - r); }
  const k = (130 - ay) / (100 - ay), cx = x + w / 2; return fillet([[cx - hb * k, 130], [cx, ay], [cx + hb * k, 130]], r); };
const wormS = (x, w) => { const R = (100 - NW) / 4; return `M${f(x + w)} ${NH}H${f(x + NH + R)}A${R} ${R} 0 0 0 ${f(x + NH + R)} 50H${f(x + w - NH - R)}A${R} ${R} 0 0 1 ${f(x + w - NH - R)} ${100 - NH}H${f(x)}`; };
const NASA_W = { n: 84, a: 94, s: 80, gap: 6 }, NASA_T = NASA_W.n + NASA_W.a * 2 + NASA_W.s + NASA_W.gap * 3;
REAL.add('nasa', { w: NASA_T / 100, n: ['NASA logotype', 'NASA 字标'], by: ['Richard Danne and Bruce Blackburn, 1975', '理查德·丹尼与布鲁斯·布莱克本，1975 年'],
  d: (o = {}) => { const c = o.mono || NASA_RED, g = NASA_W.gap, xa = NASA_W.n + g, xs = xa + NASA_W.a + g, xa2 = xs + NASA_W.s + g;
    return win(NASA_T, S(wormN(0, NASA_W.n) + wormA(xa, NASA_W.a) + wormS(xs, NASA_W.s) + wormA(xa2, NASA_W.a), c, NW)); } });

/* ---------- British Rail symbol, 1964: two level bars, and a zigzag that is the head of both arrows.
   The upper arrow points right, the lower one left. Drawn the other way round it is wrong, as it once was on a ship's funnel. ---------- */
const BR_RED = '#D7141A';
REAL.add('britishrail', { w: 1.6, n: ['British Rail double arrow', '英国铁路双箭头'], by: ['Gerry Barney, Design Research Unit, 1964', '格里·巴尼，设计研究所，1964 年'],
  d: (o = {}) => { const c = o.mono || BR_RED, t = 14, y1 = 28, y2 = 72, hw = t * Math.SQRT2, x1 = 80 + (y2 - y1) / 2, x2 = 80 - (y2 - y1) / 2;
    /* the zigzag, cut level at the top and the bottom: down to the right, back down to the left, down to the right again */
    const zig = `M${f(x1 - y1 - hw / 2)} 0h${f(hw)}L${f(x1 + hw / 2 + .01)} ${y1}L${f(x2 + hw / 2)} ${y2}L${f(x2 + 100 - y2 + hw / 2)} 100h${f(-hw)}L${f(x2 - hw / 2)} ${y2}L${f(x1 - hw / 2)} ${y1}Z`;
    return `<rect x="0" y="${y1 - t / 2}" width="160" height="${t}" fill="${c}"/><rect x="0" y="${y2 - t / 2}" width="160" height="${t}" fill="${c}"/>` + P(zig, c); } });

/* ---------- Shell ---------- */
const SH_Y = '#FBCE07', SH_R = '#DD1D21';
/* the outline of a fan with n lobes round a circle, coming in to a flat foot: O is where the ribs meet */
const fanPts = (n, bump) => { const C = [50, 48], R = 45.5, half = 126, step = 2 * half / n, pts = [];
  for (let a = -half; a <= half + .01; a += 1) { const r = R + bump * Math.pow(Math.abs(Math.sin(Math.PI * (a + half) / step)), .6); pts.push([C[0] + r * Math.sin(rad(a)), C[1] - r * Math.cos(rad(a))]); }
  const notch = Array.from({ length: n - 1 }, (_, i) => { const a = -half + (i + 1) * step; return [C[0] + R * Math.sin(rad(a)), C[1] - R * Math.cos(rad(a))]; });
  return { pts, notch }; };
const fanPath = (pts, foot) => `M${f(50 - foot)} 96L${pts.map(p => `${f(p[0])} ${f(p[1])}`).join('L')}L${f(50 + foot)} 96Z`;
REAL.add('shell1971', { w: 1, n: ['Shell pecten', '壳牌扇贝'], by: ['Raymond Loewy, 1971', '雷蒙德·洛伊，1971 年'],
  d: (o = {}) => { const { pts, notch } = fanPts(7, 3), red = o.mono || SH_R, O = [50, 99];
    const ray = p => { const dx = p[0] - O[0], dy = p[1] - O[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, a = [O[0] + dx * .2, O[1] + dy * .2], w0 = .9, w1 = 2.7;
      return P(`M${f(a[0] + nx * w0)} ${f(a[1] + ny * w0)}L${f(p[0] + nx * w1)} ${f(p[1] + ny * w1)}L${f(p[0] - nx * w1)} ${f(p[1] - ny * w1)}L${f(a[0] - nx * w0)} ${f(a[1] - ny * w0)}Z`, red); };
    return P(fanPath(pts, 19), o.mono ? 'none' : SH_Y, ` stroke="${red}" stroke-width="6" stroke-linejoin="round"`) + notch.map(ray).join(''); } });
REAL.add('shell1904', { w: 1, n: ['Shell scallop', '壳牌扇贝（早期）'], by: ['Shell, 1904', '壳牌，1904 年'],
  d: (o = {}) => { const { pts } = fanPts(13, 2.4), c = o.mono || '#16181D', O = [50, 95], ribs = [];
    for (let i = 1; i < 26; i++) { const a = rad(-126 + i * 252 / 26), p = [50 + 44 * Math.sin(a), 48 - 44 * Math.cos(a)]; ribs.push(`M${f(O[0] + (p[0] - O[0]) * .12)} ${f(O[1] + (p[1] - O[1]) * .12)}L${f(p[0])} ${f(p[1])}`); }
    return P('M33 88L14 84L22 98H78L86 84L67 88Z', '#FFFFFF', ` stroke="${c}" stroke-width="1.6" stroke-linejoin="round"`) + S('M24 92H76M30 88L34 97M70 88L66 97', c, .8)
      + P(fanPath(pts, 16), '#FFFFFF', ` stroke="${c}" stroke-width="1.8" stroke-linejoin="round"`) + S(ribs.join(''), c, .9, ' stroke-linecap="round"')
      + [.45, .62, .78, .9].map(k => S(`M${f(50 - 42 * k)} ${f(95 - 47 * k * .55)}Q50 ${f(95 - 96 * k)} ${f(50 + 42 * k)} ${f(95 - 47 * k * .55)}`, c, .45, ' opacity=".55"')).join(''); } });
REAL.add('shell1900', { w: 1.5, n: ['Shell mussel shell', '壳牌贻贝壳'], by: ['Shell, 1900', '壳牌，1900 年'],
  d: (o = {}) => { const c = o.mono || '#16181D';
    return P('M6 66C8 44 40 16 92 20C122 22 142 36 145 52C142 72 104 88 62 86C36 85 12 80 6 66Z', '#FFFFFF', ` stroke="${c}" stroke-width="2" stroke-linejoin="round"`)
      + S('M12 66C22 48 52 30 92 30C116 30 132 40 138 52M16 68C30 54 58 40 92 40C110 40 124 46 132 56M20 70C36 60 62 50 92 50C106 50 118 54 126 60M24 72C42 66 66 60 92 60C102 60 112 62 120 66M30 75C48 72 70 69 92 70C100 70 108 71 114 73', c, 1, ' stroke-linecap="round"')
      + S('M6 66C10 70 18 72 26 72M40 22L46 31M60 18L64 30M82 18L83 29M104 21L102 31M124 30L118 37M138 42L130 46M70 86L72 76M96 85L96 75M118 78L114 70M134 68L128 62', c, .7, ' stroke-linecap="round" opacity=".7"'); } });

/* ---------- Starbucks: the siren with two tails. Drawn by hand in code: the layout and colours are the mark's, the lines are not. ---------- */
const SB_GREEN = '#00704A', SB_BROWN = '#4A2C1A';
/* the figure in a box 100 by 100, white on g: crown and star, face, hair in waves, body, and a tail raised on each side */
const siren = (wh, g, o = {}) => { const star = Array.from({ length: 10 }, (_, i) => { const a = rad(-90 + i * 36), r = i % 2 ? 2.3 : 5.6; return `${f(50 + r * Math.cos(a))} ${f(10.5 + r * Math.sin(a))}`; }).join('L');
  const half = S('M39 28.5C34 34 39 40 36.4 46C34 52 39 57 37 63C36 67 38.5 70.5 42 71.5', wh, 3.4, ' stroke-linecap="round"') + S('M35.4 27C29.5 33 34.5 40 31.5 46C28.5 52 33.5 58 31 64C29.6 68 31 72.5 34.5 75.5', wh, 3.4, ' stroke-linecap="round"') + S('M31.6 25.5C24.5 32 29.6 40 26.6 46C23.6 52 28 58 25.6 65C24.2 69.5 25.4 74 28.4 78', wh, 3.4, ' stroke-linecap="round"')
    + S('M20.5 61C19.5 73 27.5 84.5 42.5 90', wh, 2.8, ' stroke-linecap="round"') + S('M15.8 62C14.8 76.5 24.5 89.5 41 94.6', wh, 2.8, ' stroke-linecap="round"') + S('M11.2 63C10.8 70.5 13.2 78.5 18.4 84.4', wh, 2.8, ' stroke-linecap="round"')
    + P('M9 58.5H23.2L24.6 43.5L20 47.6L16.2 38.4L12.4 47.6L7.6 43.5Z', wh) + S('M16.2 57V43M13 57L11.4 48M19.4 57L21 48', g, 1) + `<circle cx="22.6" cy="60.6" r="2.7" fill="${wh}"/>`;
  return `<path d="M${star}Z" fill="${wh}"/>` + P('M36.6 26.6L34.6 15L41.6 21.4L50 16.6L58.4 21.4L65.4 15L63.4 26.6Q50 23.6 36.6 26.6Z', wh)
    + half + `<g transform="translate(100 0) scale(-1 1)">${half}</g>`
    + P('M45 50.5H55C56 59 59.4 66 58.8 73C58.2 79.4 55 83.4 50 84.4C45 83.4 41.8 79.4 41.2 73C40.6 66 44 59 45 50.5Z', wh) + S('M44.6 88.6Q50 91 55.4 88.6M45.4 93.4Q50 95.6 54.6 93.4', wh, 2.6, ' stroke-linecap="round"')
    + P('M40.4 28.2C39.4 38 43 49.4 50 51C57 49.4 60.6 38 59.6 28.2Q50 26 40.4 28.2Z', wh)
    + S('M43.4 36.8q2.1-1.7 4.2 0M52.4 36.8q2.1-1.7 4.2 0M47.4 46.4q2.6 1.5 5.2 0', g, .9, ' stroke-linecap="round"') + S('M50.5 36.6v6.6h-1.7', g, .8) + P('M50.9 36.2L52.3 43.6H50.9Z', g)
    + (o.full ? `<circle cx="50" cy="79" r="1.1" fill="${g}"/>` + S('M45.6 61q2 2.4 4 0M50.4 61q2 2.4 4 0', g, .8) : ''); };
REAL.add('starbucks2011', { w: 1, n: ['Starbucks siren', '星巴克海妖'], by: ['Starbucks and Lippincott, 2011', '星巴克与 Lippincott，2011 年'],
  d: (o = {}) => { const g = o.mono || SB_GREEN; return `<circle cx="50" cy="50" r="50" fill="${g}"/>` + siren('#FFFFFF', g); } });
const ring = (txt, R, a0, a1, top, c, sz) => [...txt].map((ch, i) => { const a = a0 + (a1 - a0) * i / (txt.length - 1); return ch === ' ' ? '' : `<text transform="rotate(${f(a)} 50 50) translate(50 ${f(top ? 50 - R : 50 + R)})" text-anchor="middle" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-weight="700" font-size="${sz}" fill="${c}">${ch === '.' ? '•' : ch}</text>`; }).join('');
REAL.add('starbucks1971', { w: 1, n: ['Starbucks siren', '星巴克海妖'], by: ['Terry Heckler, 1971, in the window of the shop at Pike Place, Seattle', '特里·赫克勒，1971 年；图为西雅图派克市场店的橱窗'],
  d: (o = {}) => { const b = o.mono || SB_BROWN, wh = '#FFFFFF';
    return `<circle cx="50" cy="50" r="50" fill="${b}"/><circle cx="50" cy="50" r="47.6" fill="none" stroke="${wh}" stroke-width="1"/><circle cx="50" cy="50" r="31.4" fill="none" stroke="${wh}" stroke-width="1"/>`
      + ring('STARBUCKS', 36.2, -56, 56, true, wh, 9.6) + ring('COFFEE . TEA . SPICES', 43.4, 78, -78, false, wh, 7.4)
      + `<g transform="translate(50 50) scale(.6) translate(-50 -51)">${siren(wh, b, { full: 1 })}</g>`; } });

/* ---------- Mastercard, 2016: two circles whose centres stand 0.618 of a diameter apart, and the name in small round letters ---------- */
const MC = { r: '#EB001B', y: '#F79E1B', o: '#FF5F00' };
const mcSym = (x, y, D, o = {}) => { const r = D / 2, s = D * .618, h = Math.sqrt(r * r - s * s / 4), c1 = x + r, c2 = x + r + s, cy = y + r, mx = (c1 + c2) / 2;
  if (o.mono) return `<circle cx="${f(c1)}" cy="${f(cy)}" r="${f(r)}" fill="none" stroke="${o.mono}" stroke-width="${f(D * .04)}"/><circle cx="${f(c2)}" cy="${f(cy)}" r="${f(r)}" fill="none" stroke="${o.mono}" stroke-width="${f(D * .04)}"/>`;
  return `<circle cx="${f(c1)}" cy="${f(cy)}" r="${f(r)}" fill="${MC.r}"/><circle cx="${f(c2)}" cy="${f(cy)}" r="${f(r)}" fill="${MC.y}"/>` + P(`M${f(mx)} ${f(cy - h)}A${f(r)} ${f(r)} 0 0 1 ${f(mx)} ${f(cy + h)}A${f(r)} ${f(r)} 0 0 1 ${f(mx)} ${f(cy - h)}Z`, MC.o); };
/* the word mastercard in round lower case letters: x height 40, stroke 8.4, drawn as strokes on a baseline at y = 0 */
const mcWord = () => { const X = 40, t = 8.4, top = -X + t / 2, rb = (X - t) / 2, cy = -X / 2, gap = 4.6; let x = 0; const d = [];
  const L = { m: () => { const rc = 9.6; d.push(`M${f(x + t / 2)} 0V${f(top)}M${f(x + t / 2)} ${f(top + rc)}A${rc} ${rc} 0 0 1 ${f(x + t / 2 + 2 * rc)} ${f(top + rc)}V0M${f(x + t / 2 + 2 * rc)} ${f(top + rc)}A${rc} ${rc} 0 0 1 ${f(x + t / 2 + 4 * rc)} ${f(top + rc)}V0`); x += 4 * rc + t; },
    a: () => { const cx = x + t / 2 + rb; d.push(`M${f(cx + rb)} ${f(cy)}A${rb} ${rb} 0 1 1 ${f(cx - rb)} ${f(cy)}A${rb} ${rb} 0 1 1 ${f(cx + rb)} ${f(cy)}M${f(cx + rb)} ${f(top - t / 2)}V0`); x += 2 * rb + t; },
    d: () => { const cx = x + t / 2 + rb; d.push(`M${f(cx + rb)} ${f(cy)}A${rb} ${rb} 0 1 1 ${f(cx - rb)} ${f(cy)}A${rb} ${rb} 0 1 1 ${f(cx + rb)} ${f(cy)}M${f(cx + rb)} ${-X - 16}V0`); x += 2 * rb + t; },
    s: () => { const rx = 9.4, ry = (X - t) / 4, cx = x + t / 2 + rx, yT = top + ry, yB = -t / 2 - ry, k = Math.cos(rad(38)), q = Math.sin(rad(38)); d.push(`M${f(cx + rx * k)} ${f(yT - ry * q)}A${rx} ${f(ry)} 0 1 0 ${f(cx)} ${f(yT + ry)}A${rx} ${f(ry)} 0 1 1 ${f(cx - rx * k)} ${f(yB + ry * q)}`); x += 2 * rx + t; },
    t: () => { const sx = x + 6 + t / 2; d.push(`M${f(sx)} ${-X - 9}V${-t / 2 - 6}a6 6 0 0 0 6 6h4M${f(x)} ${f(top)}H${f(sx + 12)}`); x += 6 + t / 2 + 12; },
    e: () => { const cx = x + t / 2 + rb, a = rad(36); d.push(`M${f(cx - rb)} ${f(cy)}H${f(cx + rb)}A${rb} ${rb} 0 1 0 ${f(cx + rb * Math.cos(a))} ${f(cy + rb * Math.sin(a))}`); x += 2 * rb + t; },
    c: () => { const cx = x + t / 2 + rb, a = rad(42); d.push(`M${f(cx + rb * Math.cos(a))} ${f(cy - rb * Math.sin(a))}A${rb} ${rb} 0 1 0 ${f(cx + rb * Math.cos(a))} ${f(cy + rb * Math.sin(a))}`); x += rb + rb * Math.cos(a) + t; },
    r: () => { const rc = 10.5, a = rad(62); d.push(`M${f(x + t / 2)} 0V${f(top - t / 2)}M${f(x + t / 2)} ${f(top + rc)}A${rc} ${rc} 0 0 1 ${f(x + t / 2 + rc + rc * Math.sin(a) * .0 + rc * Math.cos(rad(90) - a))} ${f(top + rc - rc * Math.cos(rad(90) - a) * 0 - rc * Math.sin(rad(90) - a))}`); x += t / 2 + rc + rc * Math.cos(rad(90) - a) + t / 2 - 1; } };
  for (const ch of 'mastercard') { L[ch](); x += gap; } return { d: d.join(''), w: x - gap, t, asc: X + 16 }; };
const MCW = mcWord(), MCD = 70, MCSW = MCD * 1.618;
REAL.add('mastercard2016', { w: MCSW / 100, n: ['Mastercard logo', '万事达卡标志'], by: ['Pentagram, 2016', '五角设计，2016 年'],
  d: (o = {}) => { const k = MCSW * .96 / MCW.w; return mcSym(0, 0, MCD, o) + `<g transform="translate(${f(MCSW * .02)} ${f(100 - .6)}) scale(${f(k)})">${S(MCW.d, o.mono || '#141413', MCW.t)}</g>`; } });
REAL.add('mastercard2019', { w: 1.618, n: ['Mastercard symbol', '万事达卡图形'], by: ['Pentagram, 2016, used without the name from 2019', '五角设计，2016 年；2019 年起可不带名字使用'], d: (o = {}) => mcSym(0, 0, 100, o) });
})(typeof window !== 'undefined' ? window : globalThis);
