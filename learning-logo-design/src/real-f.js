/* Make Your Mark: real marks, part f. See real.js.
   Gap 1988 and 2010, the Tropicana carton before and after 2009, the two Tokyo 2020 emblems, the Bass red triangle.
   Everything here is built from the marks' known geometry and colours. Nothing is downloaded or traced. */
(function (root) {
'use strict';
const REAL = root.REAL || require('./real.js');
const f2 = v => +(+v).toFixed(2), D = Math.PI / 180;
const pts = a => a.map(p => f2(p[0]) + ',' + f2(p[1])).join(' ');
const poly = (a, c, x = '') => `<polygon points="${pts(a)}" fill="${c}"${x}/>`;
const rect = (x, y, w, h, c, x2 = '') => `<rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}" fill="${c}"${x2}/>`;
const HEL = "'Helvetica Neue', Helvetica, Arial, sans-serif", SER = "Georgia, 'Times New Roman', Times, serif";
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
/* a line of small type. o: sz size, w weight, c colour, a anchor, ls letter spacing, len forced length, f family, x extra attributes */
const txt = (x, y, s, o = {}) => `<text x="${f2(x)}" y="${f2(y)}" font-family="${o.f || HEL}" font-size="${o.sz || 4}" font-weight="${o.w || 400}" text-anchor="${o.a || 'middle'}" fill="${o.c || '#000'}"${o.ls ? ` letter-spacing="${o.ls}"` : ''}${o.len ? ` textLength="${o.len}" lengthAdjust="spacingAndGlyphs"` : ''}${o.x || ''}>${esc(s)}</text>`;
/* a bar with flat top and bottom from (x1, y1) down to (x2, y2), t thick across the stroke */
const bar = (x1, y1, x2, y2, t) => { const k = t * Math.hypot(1, (x2 - x1) / (y2 - y1)) / 2; return [[x1 - k, y1], [x1 + k, y1], [x2 + k, y2], [x2 - k, y2]]; };

/* ------------------------------------------------------------------ Gap, 1988
   A navy square (Pantone 655), the three capitals in white: tall, narrow, high contrast serif letters set wide apart.
   The letters are drawn as shapes: thick stems, hairline serifs and joins. */
const GAP_BLUE = '#002554';
function gapLetters(c) {
  /* each letter in its own box, 34 high */
  const G = `<path d="M10.68 3.75A6.5 17.3 0 1 0 12.94 19.41L9.97 19.3A2.9 16.5 0 1 1 8.96 4.36C10.9 5.6 11.3 8 11.4 10.8h.7V2.7Z"/><path d="M9 18.6h4V23c0 5-1.1 8.2-4 9.7zM6.7 18.2h8.2v.85H6.7z"/>`;
  const A = `<path d="M5.4 0h4.1l5.8 33.3h-4.1zM6.4 0h.85L1.15 33.3H.3zM2.7 22.6h6.9v.85H2.7zM-1.7 33.15h4.9V34h-4.9zM8.8 33.15h8.9V34H8.8z"/>`;
  const P = `<path d="M2.1.5h4.2v33H2.1zM0 0h7v.85H0zM-.2 33.15h8.8V34h-8.8zM6 0h1.8c3.6 0 5 4 5 9.5s-1.4 9.5-5 9.5H6v-.85h1.2c1.1 0 1.4-4.2 1.4-8.65S8.3.85 7.2.85H6z"/>`;
  return `<g fill="${c}" transform="translate(50 50) scale(1.1) translate(-50 -50)"><g transform="translate(21 33)">${G}</g><g transform="translate(42.2 33)">${A}</g><g transform="translate(66.2 33)">${P}</g></g>`;
}
REAL.add('gap1986', { w: 1, n: ['Gap blue box logo', 'Gap 蓝盒标志'], by: ['Gap Inc., 1988', 'Gap 公司，1988 年'],
  d: o => rect(0, 0, 100, 100, o.mono || GAP_BLUE) + gapLetters('#FFFFFF') });

/* ------------------------------------------------------------------ Gap, October 2010 (withdrawn after a week)
   The name in bold black Helvetica, capital and lower case, with a small blue square, shaded from light to dark, behind the top right of the p.
   The word is type, so the stack starts with Helvetica; its length is pinned so the square stays in place on any machine. */
function clip(P, a, b, c) { /* keep the part of polygon P where a·x + b·y <= c */
  const out = []; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], dp = a * p[0] + b * p[1] - c, dq = a * q[0] + b * q[1] - c; if (dp <= 0) out.push(p); if (dp * dq < 0) { const t = dp / (dp - dq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } return out;
}
const mix = (a, b, t) => '#' + [0, 1, 2].map(i => Math.round(a[i] + (b[i] - a[i]) * t).toString(16).padStart(2, '0')).join('');
function gapSquare(x, y, s, mono) {
  if (mono) return rect(x, y, s, s, mono, ' opacity="0.3"');
  /* shaded along the diagonal, light at the lower left, dark at the upper right, in 40 flat steps (no gradient ids to clash) */
  const sq = [[x, y], [x + s, y], [x + s, y + s], [x, y + s]], n = 40, lo = [0x5B, 0x92, 0xD2], hi = [0x16, 0x3E, 0x82]; let h = rect(x, y, s, s, mix(lo, hi, .5));
  for (let i = 0; i < n; i++) { const c0 = -s + (2 * s * i) / n, c1 = -s + (2 * s * (i + 1)) / n + .2; /* u = (px - x) - (py - y) runs from -s to s */
    const part = clip(clip(sq, 1, -1, x - y + c1), -1, 1, -(x - y + c0)); if (part.length > 2) h += poly(part, mix(lo, hi, (i + .5) / n)); }
  return h;
}
REAL.add('gap2010', { w: 1.92, n: ['Gap logo of October 2010', 'Gap 2010 年 10 月的标志'], by: ['Laird and Partners, 2010', 'Laird and Partners 公司，2010 年'],
  d: o => gapSquare(155.5, 1.5, 35, o.mono) + txt(1, 76.5, 'Gap', { sz: 96, w: 700, a: 'start', c: o.mono || '#000000', len: 182 }) });

/* ------------------------------------------------------------------ the carton both Tropicana designs sit on
   A gable top carton seen from the front, 50 wide and 100 high: fin, roof panel, body. */
const carton = (roof, body) => `<rect x="1" y="15" width="48" height="84.4" fill="#FFFFFF" stroke="#C5CAD1" stroke-width=".6"/>${body}<path d="M1 15 3 4.6H47L49 15Z" fill="#F1F2F4" stroke="#C5CAD1" stroke-width=".6" stroke-linejoin="round"/><rect x="3" y=".6" width="44" height="4" fill="#FAFAFB" stroke="#C5CAD1" stroke-width=".6"/>${roof}`;
/* The carton as an object: the front is printed on the rendered carton of mock.js, which stands in the same light as every other mockup.
   side: bands [y, height, colour] that run on round the corner. Without the renders (a check that loads this file alone) the flat drawing is used. */
const stand = (name, front, side) => { const M = root.MOCK; if (!M || !M.A[name]) return front(); const k = 100 / 700, G = '#8A9097';
  return M.on(name, -205 * k, -140 * k, 820 * k, { side: (W, H) => { const s = H / 84.4; return `<rect width="${W}" height="${f2(H)}" fill="#FFFFFF"/>` + side.map(([y, h, c]) => `<rect y="${f2((y - 15) * s)}" width="${W}" height="${f2(h * s)}" fill="${c}"/>`).join('')
      + `<rect x="46" y="${f2(H * .16)}" width="148" height="${f2(H * .42)}" fill="none" stroke="${G}" stroke-width="2"/>` + Array.from({ length: 9 }, (_, i) => `<rect x="56" y="${f2(H * .2 + i * H * .04)}" width="${[128, 90, 118, 104, 128, 84, 112, 98, 128][i]}" height="${i ? 3.2 : 9}" fill="${G}"/>`).join(''); },
    front: (W, H) => `<rect width="${W}" height="${f2(H)}" fill="#FFFFFF"/><g transform="scale(${f2(W / 48)}) translate(-1 -15)">${front(1)}</g>` }, { gloss: .25 }); };
/* one word bent over an arch: every glyph keeps its own advance, dy lifts it along the arch and rotate turns it */
function arch(x, y, s, o) { const n = s.length, rot = [], dy = []; let prev = 0;
  for (let i = 0; i < n; i++) { const u = (i + .5) / n * 2 - 1, yy = o.rise * u * u; rot.push(f2(o.turn * u)); dy.push(f2(yy - prev)); prev = yy; }
  return `<text x="${f2(x)}" y="${f2(y)}" dy="${dy.join(' ')}" rotate="${rot.join(' ')}" font-family="${o.f}" font-size="${o.sz}" font-weight="${o.w}" fill="${o.c}" textLength="${o.len}" lengthAdjust="spacingAndGlyphs"${o.x || ''}>${esc(s)}</text>`; }

/* ------------------------------------------------------------------ Tropicana Pure Premium, the carton before 2009
   The orange with a red and white straw pushed into it, the name arched above in dark green with a leaf over the i. An illustration: close in kind, not traced. */
function tropOld(part) {
  const G = '#00693C', O1 = '#F08A1C', O2 = '#F7A01E', O3 = '#FBB73C';
  /* the straw, drawn upright then turned: white tube, red stripes that slant like a twist */
  let straw = `<rect x="-1.5" y="-16" width="3" height="16" fill="#FFFFFF" stroke="#B9131B" stroke-width=".35"/>`;
  for (let i = 0; i < 4; i++) { const y = -15.6 + i * 3.9; straw += poly([[-1.5, y + 1.5], [1.5, y], [1.5, y + 1.9], [-1.5, y + 3.4]], '#D2232A'); }
  const leaf = (x, y, r, a, c) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M0 0C${f2(r * .25)} ${f2(-r * .42)} ${f2(r * .75)} ${f2(-r * .42)} ${r} 0C${f2(r * .75)} ${f2(r * .42)} ${f2(r * .25)} ${f2(r * .42)} 0 0Z" fill="${c}"/>`;
  const body =
    /* a warm glow rising from the foot of the carton */
    `<path d="M1.3 99.1V80C13 74 37 74 48.7 80V99.1Z" fill="#FCD489"/><path d="M1.3 99.1V86C13 81 37 81 48.7 86V99.1Z" fill="#F9B347"/>` +
    /* the name, arched, with its leaf */
    arch(4.6, 27.2, 'Trop\u0131cana', { rise: 3.6, turn: 15, sz: 9.6, w: 700, c: G, len: 40.8, f: SER, x: ` stroke="${G}" stroke-width=".25"` }) + leaf(29.3, 21.2, 4.2, -52, '#3FA535') +
    `<path d="M9.5 34.2H16.5M33.5 34.2H40.5" stroke="${G}" stroke-width=".35"/>` + txt(25, 35.3, 'PURE PREMIUM', { sz: 3.1, w: 700, c: G, len: 15.4 }) +
    /* leaves, the orange, the straw going into it */
    leaf(19.5, 48.5, 10, -152, '#2E8B2E') + leaf(20.5, 48, 9, -108, '#46A83A') +
    `<circle cx="23.5" cy="60" r="13.6" fill="${O1}"/><circle cx="21.9" cy="58.2" r="11.3" fill="${O2}"/><circle cx="19.8" cy="55.6" r="5.8" fill="${O3}"/><ellipse cx="27.2" cy="52.6" rx="2.5" ry="1.25" transform="rotate(-28 27.2 52.6)" fill="#C8610F"/>` +
    `<g transform="translate(27.2 52.8) rotate(31)">${straw}</g>` +
    /* the flavour band and the claim */
    `<path d="M1.3 76.2C13 73.4 37 73.4 48.7 76.2V83C37 80.2 13 80.2 1.3 83Z" fill="${G}"/>` + txt(25, 80.3, 'ORIGINAL', { sz: 4.3, w: 700, c: '#FFFFFF', len: 21 }) +
    txt(25, 87.6, 'NO PULP', { sz: 3.3, w: 700, c: G, len: 13 }) + txt(25, 92.2, '100% PURE FLORIDA ORANGE JUICE', { sz: 2.2, w: 700, c: G, len: 37 }) + txt(25, 95.6, 'NOT FROM CONCENTRATE', { sz: 2, w: 400, c: G, len: 25 });
  if (part) return body;
  return carton(`<ellipse cx="25" cy="10.4" rx="6.4" ry="3.3" fill="#1F7A3A"/><ellipse cx="25" cy="9.5" rx="6.4" ry="3.3" fill="#2E9B4C"/>`, body);
}
REAL.add('tropicana_old', { w: .557, n: ['Tropicana Pure Premium carton', '纯果乐 Pure Premium 纸盒'], by: ['in use until 2009', '沿用至 2009 年'], d: () => stand('carton', tropOld, [[76.2, 6.8, '#00693C'], [83, 3, '#FCD489'], [86, 14, '#F9B347']]) });

/* ------------------------------------------------------------------ Tropicana Pure Premium, the carton of January 2009
   A tall glass of juice running off the edge, the name stood on its side in a thin green sans, the cap made as half an orange. */
function tropNew(part) {
  const G = '#0B8043', J = '#F9A11B', E = 48.7; /* E: the edge of the carton, where the glass is cut off */
  /* the glass: rim ellipse centred at 38, 57 (rx 17, ry 3.4), foot at y 96; everything right of the edge is cut by building the shapes up to E only */
  const cx = 38, ry = 3.4, rx = 17, yr = 57, xe = E - cx, ye = ry * Math.sqrt(1 - (xe / rx) * (xe / rx)), ys = yr + 6.5, se = 3.1 * Math.sqrt(1 - (xe / (rx - .9)) * (xe / (rx - .9))); /* where the rim and the juice meet the edge */
  const glass =
    `<path d="M${cx - rx} ${yr}C${cx - rx + .6} 74 ${cx - 13.5} 89 ${cx - 12} 95.4C${cx - 8} 97.6 ${cx + 4} 98 ${E} 97.6V${yr}Z" fill="#E9EEF2"/>` +
    `<path d="M${f2(cx - rx + .9)} ${ys}C${cx - rx + 1.6} 76 ${cx - 13} 89 ${cx - 11.4} 94.6C${cx - 7.5} 96.6 ${cx + 4} 97 ${E} 96.7V${ys}Z" fill="${J}"/>` +
    `<path d="M${f2(cx - rx + .9)} ${ys}A${f2(rx - .9)} 3.1 0 0 1 ${E} ${f2(ys - se)}V${f2(ys + se)}A${f2(rx - .9)} 3.1 0 0 1 ${f2(cx - rx + .9)} ${ys}Z" fill="#FCC04A"/>` +
    `<path d="M${cx - rx} ${yr}A${rx} ${ry} 0 0 1 ${E} ${f2(yr - ye)}M${E} ${f2(yr + ye)}A${rx} ${ry} 0 0 1 ${cx - rx} ${yr}" fill="none" stroke="#B8C2CB" stroke-width=".5"/>` +
    `<path d="M${cx - rx + 3.4} 68C${cx - rx + 4} 77 ${cx - 12} 86 ${cx - 10.4} 91.4" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" opacity=".75"/>`;
  const body = glass +
    /* the name, on its side, reading upward */
    txt(0, 0, 'Tropicana', { sz: 8.6, w: 300, c: G, a: 'start', len: 32, x: ' transform="translate(45.4 52) rotate(-90)"' }) +
    txt(0, 0, 'PURE PREMIUM', { sz: 1.9, w: 500, c: G, a: 'start', len: 13.5, x: ' transform="translate(36.8 52) rotate(-90)"' }) +
    txt(4.6, 29.4, '100%', { sz: 11, w: 300, c: G, a: 'start', len: 26 }) + txt(4.6, 39.2, 'orange', { sz: 11, w: 300, c: G, a: 'start', len: 28.5 }) +
    txt(4.8, 44.4, 'pure & natural', { sz: 3, w: 400, c: G, a: 'start', len: 17.5 }) +
    txt(4.8, 76, 'no pulp', { sz: 3.4, w: 500, c: '#E8780F', a: 'start', len: 11 }) + txt(4.8, 80, 'original', { sz: 2.6, w: 400, c: G, a: 'start', len: 8.6 });
  if (part) return body;
  /* the cap: half an orange, with the pores of the peel */
  let cap = `<ellipse cx="25" cy="12" rx="7.6" ry="2.2" fill="#D9DCE0"/><path d="M17.8 11.6A7.2 7.2 0 0 1 32.2 11.6Z" fill="#F7941D"/><path d="M19.6 11.6A5.6 5.4 0 0 1 28.4 6.6A7.2 7.2 0 0 0 19.6 11.6Z" fill="#FBB040"/>`;
  for (const [x, y] of [[21.2, 9.6], [23.4, 7.6], [25.6, 9.2], [27.8, 7.9], [29.8, 10], [23.2, 10.4], [27.4, 10.6], [25.4, 6.4]]) cap += `<circle cx="${x}" cy="${y}" r=".32" fill="#D9770F"/>`;
  return carton(cap, body);
}
REAL.add('tropicana_new', { w: .557, n: ['Tropicana Pure Premium carton', '纯果乐 Pure Premium 纸盒'], by: ['Arnell Group, 2009', 'Arnell Group 公司，2009 年'], d: () => stand('carton2', tropNew, []) });

/* ------------------------------------------------------------------ Tokyo 2020, the emblem of July 2015 (withdrawn that September)
   A square of nine equal cells with the circle that fits the whole square. The middle column is the black bar; the gold and the silver
   pieces are the corner cells at the top left and the bottom right with that circle cut away; the red disc fills the top right cell.
   TOKYO 2020 below is a Clarendon, drawn here as plain slab serif shapes. */
function slab(s, x0, y0, H, c) { /* letters of TOKYO 2020 in a unit box, cap height 1 */
  const o = (w, rx2) => `M${f2(w / 2)} -.02A${f2(w / 2)} .52 0 1 0 ${f2(w / 2)} 1.02A${f2(w / 2)} .52 0 1 0 ${f2(w / 2)} -.02ZM${f2(w / 2)} .12A${rx2} .38 0 1 1 ${f2(w / 2)} .88A${rx2} .38 0 1 1 ${f2(w / 2)} .12Z`;
  const R = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}z`, P = a => 'M' + a.map(p => f2(p[0]) + ' ' + f2(p[1])).join('L') + 'Z';
  const GL = {
    T: [.8, R(0, 0, .8, .13) + R(0, 0, .1, .33) + R(.7, 0, .1, .33) + R(.305, 0, .19, 1) + R(.16, .89, .48, .11)],
    O: [.86, o(.86, .22)],
    K: [.9, R(.1, 0, .19, 1) + R(0, 0, .4, .11) + R(0, .89, .4, .11) + P(bar(.72, .08, .34, .58, .11)) + R(.52, 0, .36, .11) + P(bar(.42, .42, .72, .95, .2)) + R(.5, .89, .4, .11)],
    Y: [.88, P(bar(.16, .08, .44, .58, .2)) + P(bar(.73, .08, .46, .58, .11)) + R(.345, .54, .19, .46) + R(0, 0, .36, .11) + R(.56, 0, .32, .11) + R(.2, .89, .48, .11)],
    2: [.72, `M.2 .38A.115 .115 0 1 1 .2 .15A.115 .115 0 1 1 .2 .38Z` + `M.1 .2C.14 .04 .26 -.02 .38 -.02C.56 -.02 .68 .1 .68 .28C.68 .5 .44 .62 .3 .8H.56V.68H.68V1H.04V.9C.2 .62 .48 .5 .48 .28C.48 .17 .43 .11 .36 .11C.28 .11 .24 .16 .22 .26Z`],
    0: [.72, o(.72, .16)], ' ': [.38, '']
  };
  const gap = .1; let w = 0; for (const ch of s) w += GL[ch][0] + gap; w -= gap;
  let h = '', x = 0; for (const ch of s) { if (GL[ch][1]) h += `<path transform="translate(${f2(x0 + (x - w / 2) * H)} ${f2(y0)}) scale(${f2(H)})" d="${GL[ch][1]}"${/[O0]/.test(ch) ? ' fill-rule="evenodd"' : ''}/>`; x += GL[ch][0] + gap; }
  return `<g fill="${c}">${h}</g>`;
}
REAL.add('tokyo2020_sano', { w: .8, n: ['Tokyo 2020 emblem, withdrawn', '东京 2020 会徽（已撤回）'], by: ['Kenjiro Sano, 2015', '佐野研二郎，2015 年'],
  d: o => { const S = 80, c = S / 3, r = S / 2, m = o.mono, k = f2(r - Math.sqrt(r * r - (r - c) * (r - c))); /* where the big circle crosses the cell lines */
    return `<path d="M0 0H${f2(c)}V${k}A${r} ${r} 0 0 0 ${k} ${f2(c)}H0Z" fill="${m || '#B59A57'}"/>` +
      `<path d="M${S} ${S}H${f2(2 * c)}V${f2(S - k)}A${r} ${r} 0 0 0 ${f2(S - k)} ${f2(2 * c)}H${S}Z" fill="${m || '#A5A8AB'}"/>` +
      rect(c, 0, c, S, m || '#111111') + `<circle cx="${f2(S - c / 2)}" cy="${f2(c / 2)}" r="${f2(c / 2)}" fill="${m || '#E60012'}"/>` + slab('TOKYO 2020', S / 2, 91.6, 8.2, m || '#111111'); } });

/* ------------------------------------------------------------------ Tokyo 2020, the Harmonized Chequered Emblem of April 2016
   The true construction: a regular twelve sided figure with sides two long is tiled with 60 unit rhombuses of three kinds (corners of 30,
   60 and 90 degrees); the 15 in the middle, a twelve sided figure with sides one long, are left out; each of the 45 that remain is replaced
   by the rectangle that joins the middles of its sides. That gives 18 thin rectangles, 18 wide ones and 9 squares, touching at their corners.
   The tiling is the one with a turn of 120 degrees and no mirror. It is made here from its dual: twelve straight lines, two for each of the six
   edge directions, six passing around the middle (three and three, as two triangles) and six through it; every crossing is one rhombus. */
let RING = null;
function ring() { if (RING) return RING;
  const U = c => [Math.cos((15 + 30 * c) * D), Math.sin((15 + 30 * c) * D)], N = c => [Math.cos(30 * c * D), Math.sin(30 * c * D)];
  /* [edge direction 0 to 5, distance from the middle, goes around the middle?] */
  const L = [[0, 1, 1], [4, 1, 1], [2, -1, 1], [1, 1, 1], [5, 1, 1], [3, -1, 1], [2, .3, 0], [0, -.3, 0], [4, -.3, 0], [3, .02, 0], [1, -.02, 0], [5, -.02, 0]];
  RING = [];
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) { const A = L[i], B = L[j]; if (A[0] === B[0] || (!A[2] && !B[2])) continue;
    const n1 = N(A[0]), n2 = N(B[0]), det = n1[0] * n2[1] - n1[1] * n2[0], x = (A[1] * n2[1] - B[1] * n1[1]) / det, y = (n1[0] * B[1] - n2[0] * A[1]) / det;
    let vx = 0, vy = 0; /* the corner of this rhombus: one step along every line this crossing lies beyond, less half of all twelve to centre it */
    for (let k = 0; k < 12; k++) { const u = U(L[k][0]), n = N(L[k][0]), on = k !== i && k !== j && x * n[0] + y * n[1] > L[k][1] ? 1 : 0; vx += (on - .5) * u[0]; vy += (on - .5) * u[1]; }
    const a = U(A[0]), b = U(B[0]); vx += (a[0] + b[0]) / 2; vy += (a[1] + b[1]) / 2; /* now the middle of the rhombus; the rectangle joins the middles of its sides */
    RING.push([[vx - a[0] / 2, -(vy - a[1] / 2)], [vx + b[0] / 2, -(vy + b[1] / 2)], [vx + a[0] / 2, -(vy + a[1] / 2)], [vx - b[0] / 2, -(vy - b[1] / 2)]]); }
  return RING;
}
/* TOKYO 2020 in a plain engineering sans of one stroke width, drawn as strokes and bars, cap height 1 */
function mono1(s, x0, y0, H, c) {
  const t = .135, h = t / 2, P = a => `<polygon points="${pts(a)}"/>`, S = d => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${t}" stroke-miterlimit="6"/>`;
  const O = w => `<rect x="${h}" y="${h}" width="${f2(w - t)}" height="${1 - t}" rx="${f2((w - t) / 2)}" ry=".34" fill="none" stroke="${c}" stroke-width="${t}"/>`;
  const GL = {
    T: [.62, S(`M0 ${h}H.62M.31 ${h}V1`)], O: [.68, O(.68)], 0: [.6, O(.6)],
    K: [.66, S(`M${h} 0V1`) + P(bar(.6, 0, .13, .6, t)) + P(bar(.27, .4, .6, 1, t))],
    Y: [.66, P(bar(.08, 0, .33, .58, t)) + P(bar(.58, 0, .33, .58, t)) + S(`M.33 .5V1`)],
    2: [.6, S(`M.07 .3C.07 .14 .16 ${h} .3 ${h}C.44 ${h} .53 .14 .53 .28C.53 .4 .47 .47 .38 .57L.13 ${f2(1 - h)}H.58`)], ' ': [.34, '']
  };
  const gap = .17; let w = 0; for (const ch of s) w += GL[ch][0] + gap; w -= gap;
  let g = '', x = 0; for (const ch of s) { if (GL[ch][1]) g += `<g transform="translate(${f2(x0 + (x - w / 2) * H)} ${f2(y0)}) scale(${f2(H)})">${GL[ch][1]}</g>`; x += GL[ch][0] + gap; }
  return `<g fill="${c}">${g}</g>`;
}
const INDIGO = '#002063'; /* the emblem blue of the usage guide: Pantone 281, R0 G32 B99 */
REAL.add('tokyo2020_tokolo', { w: .85, n: ['Tokyo 2020 emblem', '东京 2020 会徽'], by: ['Asao Tokolo, 2016', '野老朝雄，2016 年'],
  d: o => { const c = o.mono || INDIGO, k = 42.5 / 3.7345; /* the ring is 85 across */
    return `<g fill="${c}">${ring().map(q => `<polygon points="${pts(q.map(p => [42.5 + p[0] * k, 42.5 + p[1] * k]))}"/>`).join('')}</g>` + mono1('TOKYO 2020', 42.5, 92.6, 7.4, c); } });

/* ------------------------------------------------------------------ Bass, the red triangle
   United Kingdom trade mark number 1, entered on 1 January 1876: a plain red triangle with three equal sides, point up. */
REAL.add('bass', { w: 1.1547, n: ['Bass red triangle', '巴斯红三角'], by: ['Bass and Co., registered 1876', '巴斯公司，1876 年注册'],
  d: o => poly([[57.735, 0], [115.47, 100], [0, 100]], o.mono || '#DA291C') });
})(typeof window !== 'undefined' ? window : globalThis);
