/* Make Your Mark: the tables and drawings that the proofs, the brand book and the stories share.
   LESSONS.F letters and construction · LESSONS.COL colour · LESSONS.BRAND strategy and system · LESSONS.W applications and protection. No DOM. */
(function (root) {
'use strict';
/* ================= form ================= */
(function () {
const C = root.MYM || require('./core.js'), MK = root.MK || require('./marks.js'), K = root.KIT || require('./kit.js'), LZ = root.LESSONS || require('./lessons.js');
const { B, H } = LZ, T = C.STD, f1 = v => +(+v).toFixed(2), two = v => C.round(v, 2), pct = v => Math.round(v * 100);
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
  cond: { says: ['compact, urgent, fits long names', '紧凑、急促、装得下长名字'], by: [`Letters about ${MK.FONT.cond.cw} of their height wide, about half the width of a normal sans.`, `字母的宽度大约是高度的 ${MK.FONT.cond.cw}，大约只有普通无衬线体的一半。`] }
};
F.contrast = con;
/* the thinnest stroke of a wordmark, in hundredths of its height, and the smallest height in px that keeps it 1 px thick */
F.thin = s => MK.facts(s).thin; F.minH = s => Math.ceil(100 * T.minPx / F.thin(s));
/* a logo drawn into a box w by h without keeping its proportions: how a stretched logo comes about */
F.stretch = (spec, x, y, w, h, o = {}) => { const { b, W, H: Hh } = MK.body(spec, o); return `<svg x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="none" overflow="visible">${b}</svg>`; };
LZ.F = F;
/* a play triangle w wide pointing right, with the middle of its box at (cx, cy) */
const tri = (cx, cy, w, c) => { const hh = w / Math.sqrt(3); return `<path d="M${f1(cx - w / 2)} ${f1(cy - hh)}L${f1(cx + w / 2)} ${f1(cy)}L${f1(cx - w / 2)} ${f1(cy + hh)}Z" fill="${c}"/>`; };
F.tri = tri;
/* ================= 04 · lettering and wordmarks ================= */
const FW = k => (k === 'serif' ? 600 : k === 'script' ? 400 : 700), face = (name, k, c = K.INK, x = {}) => ({ k: 'word', name, font: k, wt: FW(k), c, ...x });
F.face = face; F.FW = FW;
const sg = v => (v < 0 ? '\u2212' + -v : '' + v), TINT = ['#BFE6F4', '#FAD3E7', '#FFE9A8', '#D5EFD9'];
/* a word from the spacing alphabet, centred in a sheet W wide, with the counted white shaded and each space labelled with its area and how far it is from the mean */
F.kernFig = (L, word, gaps, o = {}) => { const W = o.W || 360, h = o.h || 64, y = o.y || 50, w = F.wordW(word, gaps) * h / 100, x = (W - w) / 2, a = C.spaces(word, gaps), m = a.reduce((p, q) => p + q, 0) / a.length, mids = F.mids(word, gaps, h);
  return F.white(word, gaps, x, y, h, TINT) + K.setWord(word, gaps, x, y, h, o.c || K.INK)[0]
    + (o.plain ? '' : a.map((v, i) => { const off = (v - m) / m, ok = Math.abs(off) <= T.kern; return K.t(x + mids[i], y + h + 18, Math.round(v), { a: 'middle', sz: 10.5, c: K.INK, w: 700 }) + K.t(x + mids[i], y + h + 32, (pct(off) === 0 ? '' : off > 0 ? '+' : '\u2212') + Math.abs(pct(off)) + '%', { a: 'middle', sz: 10.5, c: ok ? K.OK : K.NO, w: 700 }); }).join('')); };
const VOLT = F.kern('VOLT');
})();
/* ================= colour ================= */
(function () {
const C = root.MYM || require('./core.js'), MK = root.MK || require('./marks.js'), K = root.KIT || require('./kit.js'), LZ = root.LESSONS || require('./lessons.js');
const { B, H } = LZ, T = C.STD, G = '#0B6E4F', INK = K.INK, f1 = v => +(+v).toFixed(1), one = v => C.round(v, 1);
/* ---------- helpers shared with the proofs ---------- */
const COL = {};
const pol = (cx, cy, r, a) => [cx + r * Math.sin(a * Math.PI / 180), cy - r * Math.cos(a * Math.PI / 180)];
const arc = (cx, cy, r1, r2, a0, a1) => { const [x1, y1] = pol(cx, cy, r2, a0), [x2, y2] = pol(cx, cy, r2, a1), [x3, y3] = pol(cx, cy, r1, a1), [x4, y4] = pol(cx, cy, r1, a0), big = a1 - a0 > 180 ? 1 : 0;
  return `M${f1(x1)} ${f1(y1)}A${f1(r2)} ${f1(r2)} 0 ${big} 1 ${f1(x2)} ${f1(y2)}L${f1(x3)} ${f1(y3)}A${f1(r1)} ${f1(r1)} 0 ${big} 0 ${f1(x4)} ${f1(y4)}Z`; };
COL.pol = pol;
/* the hue wheel: 0° (red) at the top, turning clockwise */
COL.wheel = (cx, cy, r, o = {}) => { let out = ''; for (let a = 0; a < 360; a += 10) out += K.path(arc(cx, cy, r * .66, r, a - 5, a + 5.5), C.hsl(a, o.s || .75, o.l || .5)); return out; };
/* a rival on the wheel: a dot, and the 30° on each side of it that are taken */
COL.rival = (cx, cy, r, h, label) => { const [x, y] = pol(cx, cy, r * .83, h); return K.path(arc(cx, cy, r + 3, r + 8, h - T.hue, h + T.hue), '#8A8F98') + K.circ(x, y, 6.5, '#FFFFFF', { s: INK, sw: 1.5 }) + (label == null ? '' : K.t(x, y + 3, label, { a: 'middle', sz: 8.5, c: INK, w: 700 })); };
/* the brand's own hand on the wheel */
COL.hand = (cx, cy, r, h, col) => { const [x, y] = pol(cx, cy, r * .83, h); return K.line(cx, cy, x, y, INK, 2) + K.circ(cx, cy, 3, INK) + K.circ(x, y, 9, col, { s: INK, sw: 2 }); };
COL.hueName = h => { h = ((h % 360) + 360) % 360; return h < 15 || h >= 345 ? ['red', '红'] : h < 45 ? ['orange', '橙'] : h < 70 ? ['yellow', '黄'] : h < 170 ? ['green', '绿'] : h < 200 ? ['teal', '青'] : h < 260 ? ['blue', '蓝'] : h < 300 ? ['purple', '紫'] : ['pink', '粉红']; };
/* a pouch on a shelf, in one colour, with the mark reversed out of it */
COL.pack = (x, y, w, h, c, spec, o = {}) => { const on = C.on(c), D = root.DRAW || require('./draw.js'), k = w / 100, H = h / k, b = H - 4, pouch = `M7 4H93C95 4 96 5 96 7V15C96 22 98 28 98.500 38L99.500 ${f1(b - 16)}C99.500 ${f1(b - 6)} 98 ${f1(b)} 92 ${f1(b)}H8C2 ${f1(b)} .5 ${f1(b - 6)} .5 ${f1(b - 16)}L1.500 38C2 28 4 22 4 15V7C4 5 5 4 7 4Z`, id = D.id('p'), clip = D.id('p');
  D.def(`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".24"/><stop offset=".1" stop-color="#FFF" stop-opacity=".22"/><stop offset=".26" stop-color="#FFF" stop-opacity="0"/><stop offset=".78" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".26"/></linearGradient><clipPath id="${clip}"><path d="${pouch}"/></clipPath>`);
  return `${o.hl ? K.rect(x - 5, y - 5, w + 10, h + 9, 'none', { s: K.CYT, sw: 1.5, r: 4 }) : ''}<g transform="translate(${f1(x)} ${f1(y)}) scale(${+k.toFixed(4)})"><ellipse cx="50" cy="${f1(H - 3)}" rx="50" ry="3.500" fill="#16181D" opacity=".22"/><path d="${pouch}" fill="${c}"/>${spec ? K.m({ ...K.icon(spec), box: 'none', pc: null, ex: [] }, 25, H * .27, 50, { mono: on, bg: c }) : [K.circ(50, H * .42, 21, on), K.rect(29, H * .42 - 21, 42, 42, on), K.path(`M50 ${f1(H * .42 - 23)}L74 ${f1(H * .42 + 19)}H26Z`, on), K.path(`M26 ${f1(H * .42 - 12)}h48v24h-48Z`, on)][(o.i || 0) % 4]}<rect x="22" y="${f1(H * .73)}" width="56" height="4.600" fill="${on}"/><rect x="31" y="${f1(H * .73 + 9)}" width="38" height="3" fill="${on}" opacity=".6"/><g clip-path="url(#${clip})"><rect width="100" height="${f1(H)}" fill="url(#${id})"/><path d="M0 15H100M0 19H100" stroke="#000" stroke-opacity=".18" stroke-width="1"/><path d="M0 16H100M0 20H100" stroke="#fff" stroke-opacity=".22" stroke-width="1"/></g></g>`; };
/* how much of a space sw by sh a version of a logo fills when it is scaled to fit */
COL.fill = (spec, lay, sw, sh) => { const [W, Hh] = MK.size(spec, lay), k = Math.min(sw / W, sh / Hh); return W * k * Hh * k / (sw * sh); };
/* the ink for a ground by the game's rule: the colour if it reaches 3 : 1, if not black or white, whichever is higher */
COL.onGround = (c, g) => { const rc = C.ratio(c, g), rb = C.ratio(INK, g), rw = C.ratio('#FFFFFF', g); return { rc, rb, rw, use: rc >= T.con ? 'colour' : rb >= rw ? 'black' : 'white' }; };
COL.VN = { colour: ['Colour', '彩色'], black: ['Black', '黑色'], white: ['White', '白色'] };
LZ.COL = COL;
})();
/* ================= brand ================= */
(function () {
const C = root.MYM || require('./core.js'), MK = root.MK || require('./marks.js'), K = root.KIT || require('./kit.js'), LZ = root.LESSONS || require('./lessons.js'), TX = root.TEXT || require('./text.js'), REAL = root.REAL || require('./real.js');
const { B, H } = LZ, T = C.STD, INK = K.INK, X = {};
const esc = t => String(t).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch])), f1 = v => +(+v).toFixed(2);
const fit = (s, cx, cy, maxW, maxH, o = {}) => { const [W, Hh] = MK.size(s, o.lay), h = Math.min(maxH, maxW * Hh / W); return K.lock(s, cx, cy - h / 2, h, { ...o, cx: 1 }); };
/* ================= the trait table: how a personality becomes a drawing =================
   Jennifer Aaker named the five dimensions (1997). Turning each into shape, weight, typeface and colour is this game's own rule of thumb. */
X.TR = [
  { id: 'sinc', n: ['Sincerity', '真诚'], adj: ['honest, warm, down to earth', '诚实、温暖、踏实'], box: 'round', wt: 600, font: 'round', c: '#D97706' },
  { id: 'exci', n: ['Excitement', '兴奋'], adj: ['daring, lively, young', '大胆、活泼、年轻'], box: 'hex', wt: 800, font: 'geo', c: '#C4161C' },
  { id: 'comp', n: ['Competence', '能干'], adj: ['reliable, clever, successful', '可靠、聪明、成功'], box: 'square', wt: 600, font: 'grot', c: '#1F4E9C' },
  { id: 'soph', n: ['Sophistication', '精致'], adj: ['elegant, charming, refined', '优雅、迷人、讲究'], box: 'circle', wt: 300, font: 'serif', c: '#16181D' },
  { id: 'rugg', n: ['Ruggedness', '粗犷'], adj: ['tough, outdoors, strong', '结实、户外、有力'], box: 'shield', wt: 800, font: 'slab', c: '#3F5B2A' }
];
X.SHN = { round: ['soft square', '圆角方形'], hex: ['hexagon', '六边形'], square: ['square', '方形'], circle: ['circle', '圆形'], shield: ['shield', '盾形'] };
X.WEN = { 300: ['light weight', '细笔画'], 600: ['medium weight', '中等笔画'], 800: ['heavy weight', '粗笔画'] };
X.CON = { '#D97706': ['warm orange', '暖橙色'], '#C4161C': ['hot red', '热烈的红色'], '#1F4E9C': ['cool blue', '冷静的蓝色'], '#16181D': ['black', '黑色'], '#3F5B2A': ['earth green', '大地绿'] };
X.FEATN = [['shape', '形状'], ['weight', '粗细'], ['typeface', '字体'], ['colour', '颜色']];
X.feat = t => ({ box: t.box, wt: t.wt, font: t.font, c: t.c });
X.featN = (f, L) => [X.SHN[f.box][L], X.WEN[f.wt][L], MK.FONT[f.font].n[L], X.CON[f.c][L]];
X.row = (t, L) => X.featN(X.feat(t), L).join(L ? '、' : ', ');
X.mark = (f, name, g) => ({ k: 'combo', g, w: f.wt <= 300 ? 8 : f.wt <= 600 ? 11 : 13, box: f.box, c: f.c, name, font: f.font, wt: f.wt, lay: 'h', cw: INK });
const mx = u => 34 + u * 1.9, my = v => 208 - v * 1.9;
X.mapU = (x, y) => [(x - 34) / 1.9, (208 - y) / 1.9];
X.mapXY = (u, v) => [mx(u), my(v)];
X.mapFacts = o => { const d = o.rivals.map(q => Math.hypot(q.u - o.me.u, q.v - o.me.v)), ni = d.indexOf(Math.min(...d)), z = o.zone, dz = Math.hypot(Math.max(z.u0 - o.me.u, 0, o.me.u - z.u1), Math.max(z.v0 - o.me.v, 0, o.me.v - z.v1));
  return { near: o.rivals[ni], ni, dist: d[ni], d: Math.floor(d[ni]), far: d[ni] >= T.pos, inz: dz === 0, dz }; };
/* o: { ax: { x: [[lo], [hi]], y: [[lo], [hi]] }, rivals: [{ n, u, v }], zone: { u0, u1, v0, v1, who: [en, zh] }, me: { u, v, n } } */
X.mapFig = (L, o) => { const { ax, rivals, zone, me } = o, k = X.mapFacts(o), tone = k.far ? K.OK : K.NO, zw = (zone.u1 - zone.u0) * 1.9, zh = (zone.v1 - zone.v0) * 1.9;
  return K.svg(360, 240, K.rect(34, 18, 190, 190, K.SOFT) + K.grid(34, 18, 190, 190, 47.5, { c: K.LINE, op: 1, w: .6 })
    + K.rect(mx(zone.u0), my(zone.v1), zw, zh, K.CY, { op: .16 }) + K.rect(mx(zone.u0), my(zone.v1), zw, zh, 'none', { s: K.CY, dash: '4 3' })
    + K.circ(mx(me.u), my(me.v), T.pos * 1.9, 'none', { s: tone, dash: '3 3' }) + K.line(mx(me.u), my(me.v), mx(k.near.u), my(k.near.v), tone, 1.2)
    + K.rect(0, 0, 34, 240, K.PAPER) + K.rect(224, 0, 136, 240, K.PAPER) + K.rect(0, 0, 360, 18, K.PAPER) + K.rect(0, 208, 360, 32, K.PAPER) + K.rect(34, 18, 190, 190, 'none', { s: '#9AA1AB', sw: .8 })
    + (() => { /* the label sits in whichever corner of the zone is farthest from the rivals' names */ const best = [[zone.u0, zone.v1, 1, 11], [zone.u0, zone.v0, 1, -4], [zone.u1, zone.v1, -1, 11], [zone.u1, zone.v0, -1, -4]].map(([u, v, dir, dy]) => { const x = mx(u) + 3 * dir, y = my(v) + dy; return { x, y, dir, far: Math.min(...rivals.map(q => Math.hypot((x + 22 * dir) - (mx(q.u) + (q.u > 60 ? -28 : 28)), (y - 3) - my(q.v)))) }; }).sort((p, q) => q.far - p.far)[0]; return K.t(best.x, best.y, L ? '顾客在这里' : 'audience', { sz: 8.5, c: K.CYT, w: 700, a: best.dir > 0 ? 'start' : 'end' }); })()
    + rivals.map((q, i) => K.circ(mx(q.u), my(q.v), 5, i === k.ni && !k.far ? K.NO : K.MUT) + K.t(mx(q.u) + (q.u > 60 ? -8 : 8), my(q.v) + 3.5, q.n, { sz: 10, a: q.u > 60 ? 'end' : 'start', c: INK, w: 500, halo: K.SOFT })).join('')
    + K.circ(mx(me.u), my(me.v), 7, K.MAG, { s: '#FFFFFF', sw: 2 })
    + K.t(34, 222, '← ' + ax.x[0][L], { sz: 9.5 }) + K.t(224, 222, ax.x[1][L] + ' →', { sz: 9.5, a: 'end' }) + K.t(27, 208, '← ' + ax.y[0][L], { sz: 9.5, rot: -90 }) + K.t(27, 18, ax.y[1][L] + ' →', { sz: 9.5, rot: -90, a: 'end' })
    + K.cap(236, 34, L ? '最近的对手' : 'nearest rival') + K.t(236, 52, k.near.n, { f: 'sans', sz: 13, c: INK, w: 700 }) + K.t(236, 70, (L ? '距离 ' : 'distance ') + k.d, { sz: 11, c: tone, w: 700 }) + K.t(236, 84, L ? `需要 ${T.pos}` : `needs ${T.pos}`, { sz: 9.5 }) + K.badge(340, 62, k.far, 9)
    + K.cap(236, 122, L ? '顾客' : 'the audience') + K.t(236, 140, zone.who[L], { f: 'sans', sz: 12, c: INK, w: 700 }) + K.t(236, 157, k.inz ? (L ? '在这一角里' : 'inside it') : (L ? '不在这一角里' : 'outside it'), { sz: 10, c: k.inz ? K.OK : K.NO, w: 700 }) + K.badge(340, 146, k.inz, 9)
    + K.circ(242, 198, 6, K.MAG) + K.t(254, 202, me.n, { f: 'sans', sz: 12, c: INK, w: 700 })); };
/* ================= names ================= */
X.KN = { desc: ['descriptive', '描述型'], sugg: ['suggestive', '暗示型'], inv: ['invented', '自造词'], found: ['founder’s name', '创始人的名字'], arb: ['arbitrary', '借用的词'] };
X.letters = n => String(n).replace(/[^A-Za-z]/g, '').length;
/* a sign board with a name on it */
X.sign = (name, x, y, w, h, c = INK) => { const D = root.DRAW || require('./draw.js'), k = Math.min(h * .44, (w - 24) * 10 / D.tw(name, { size: 10, face: 'geo', w: 600, track: .01 })); return `<rect x="${f1(x)}" y="${f1(y + 2)}" width="${f1(w)}" height="${f1(h)}" rx="1" fill="#16181D" opacity=".18"/>` + K.rect(x, y, w, h, c, { r: 1 }) + K.rect(x + 3, y + 3, w - 6, h - 6, 'none', { s: C.mix(c, '#FFFFFF', .45), sw: .7 }) + D.t(x + w / 2, y + h / 2 + k * .35, name, { size: f1(k), face: 'geo', w: 600, a: 'middle', fill: '#FFFFFF', track: .01 }); };
/* ================= voice: rules that can be checked ================= */
const cjk = s => (s.match(/[\u4e00-\u9fff]/g) || []).length;
/* English counts words. Chinese counts characters; a number counts as one, punctuation as none. */
X.count = (s, L) => (L ? cjk(s) + (s.match(/[A-Za-z0-9]+/g) || []).length : (s.match(/[A-Za-z0-9’']+/g) || []).length);
X.VLIM = [T.voice, T.voiceZh]; X.VSHORT = [6, 10];
X.VR = {
  you: { n: ['Speaks to “you”.', '对“你”说话。'], no: ['does not speak to “you”', '没有对“你”说话'], ok: (s, L) => (L ? /[你您]/.test(s) : /\byou(r|rs)?\b/i.test(s)) },
  noex: { n: ['No exclamation marks.', '不用感叹号。'], no: ['has an exclamation mark', '用了感叹号'], ok: s => !/[!！]/.test(s) },
  ex: { n: ['Ends with an exclamation mark.', '以感叹号结尾。'], no: ['does not end with an exclamation mark', '没有以感叹号结尾'], ok: s => /[!！]$/.test(s) },
  num: { n: ['Gives a number.', '给出一个数字。'], no: ['gives no number', '没有给出数字'], ok: s => /\d/.test(s) },
  short: { n: [`At most ${X.VSHORT[0]} words.`, `不超过 ${X.VSHORT[1]} 个字。`], no: [`more than ${X.VSHORT[0]} words`, `超过 ${X.VSHORT[1]} 个字`], ok: (s, L) => X.count(s, L) <= X.VSHORT[L] },
  plain: { n: ['No praise words (best, amazing, perfect).', '不用夸赞的词（最好、惊艳、完美）。'], no: ['uses a praise word', '用了夸赞的词'], ok: s => !/best|amazing|perfect|最好|惊艳|完美/i.test(s) }
};
X.VCARD = { sinc: ['you', 'noex'], exci: ['you', 'ex'], comp: ['num', 'noex'], soph: ['short', 'noex'], rugg: ['plain', 'noex'] };
/* what a line breaks on a card: [] when it is in voice */
X.voiceFails = (line, card, L) => { const n = X.count(line, L), out = []; if (n > X.VLIM[L]) out.push('len'); for (const k of card) if (!X.VR[k].ok(line, L)) out.push(k); return out; };
LZ.BRAND = X;
/* ================= 08 · the identity system: shared drawings ================= */
/* An icon of a set, on a 24 unit grid drawn `size` px wide: a body with corner radius rx and a chevron whose arms stand at ang degrees. sw, rx in grid units. */
X.ICONS = ['home', 'mail', 'image', 'check', 'down', 'chart'];
X.icon = (kind, x, y, size, sw, rx, ang, c = INK) => { const a = ang * Math.PI / 180, cs = Math.cos(a), sn = Math.sin(a), rr = (bx, by, bw, bh) => `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="${Math.min(rx, bw / 2, bh / 2)}"/>`, pl = pts => `<path d="M${pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L')}"/>`;
  const q = 9 * cs, u = 9 * sn, ry = 4 + u, cr = Math.min(rx, q / 2), b = kind === 'home' ? pl([[12 - q, ry], [12, 4], [12 + q, ry]]) + `<path d="M${f1(12 - q + 1.5)} ${f1(ry - 1)}V${f1(21 - cr)}q0 ${cr} ${cr} ${cr}H${f1(12 + q - 1.5 - cr)}q${cr} 0 ${cr} ${-cr}V${f1(ry - 1)}"/>`
    : kind === 'mail' ? rr(3, 5.5, 18, 13) + pl([[12 - 7 * cs, 6.5], [12, 6.5 + 7 * sn], [12 + 7 * cs, 6.5]])
    : kind === 'image' ? rr(3, 4, 18, 16) + pl([[11 - 7 * cs, 17], [11, 17 - 7 * sn], [11 + 7 * cs, 17]])
    : kind === 'check' ? rr(4, 4, 16, 16) + pl([[8, 12], [8 + 3 * cs, 12 + 3 * sn], [8 + 10 * cs, 12 - 4 * sn]])
    : kind === 'down' ? rr(4, 15, 16, 6) + pl([[12, 3], [12, 11.5]]) + pl([[12 - 5 * cs, 11.5 - 5 * sn], [12, 11.5], [12 + 5 * cs, 11.5 - 5 * sn]])
    : rr(3, 3, 18, 18) + pl([[6.5, 15.5], [6.5 + 4.5 * cs, 15.5 - 4.5 * sn], [6.5 + 7 * cs, 15.5 - 2 * sn], [6.5 + 11.5 * cs, 15.5 - 6.5 * sn]]);
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(size / 24)})" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linejoin="${rx > 0 ? 'round' : 'miter'}" stroke-linecap="${rx > 0 ? 'round' : 'butt'}">${b}</g>`; };
X.iconLine = (sw, rx, ang, L) => (L ? `线粗 ${sw} · 圆角 ${rx} · ${ang}°` : `stroke ${sw} · radius ${rx} · ${ang}°`);
/* The pack the palette is judged on: 1 wide, 1.25 high. A band of the second colour a percent high, a round badge of the accent d percent of the width across. */
X.shares = (a, d) => { const acc = Math.PI * d * d / 4 / 1.25 / 100; return [100 - a - acc, a, acc].map(Math.round); };
X.shareOk = v => v.map((x, i) => Math.abs(x - T.share[i]) <= 5);
X.SHN3 = [['main', '主色'], ['second', '辅色'], ['accent', '点缀色']];
X.packFig = (L, s, cols, spec) => { const [m, se, ac] = cols, x0 = 22, y0 = 28, w = 140, h = 175, bh = h * s.a / 100, r = w * s.d / 200, cy = y0 + (h - bh) / 2, v = X.shares(s.a, s.d), ok = X.shareOk(v), D = root.DRAW || require('./draw.js'), id = D.id('p');
  D.def(`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2=".25"><stop offset="0" stop-color="#FFF" stop-opacity=".12"/><stop offset=".5" stop-color="#FFF" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".1"/></linearGradient>`);
  return K.svg(360, 240, D.sheet(x0, y0, w, h, K.rect(0, 0, w, h, m) + K.rect(0, h - bh, w, bh, se)) + K.circ(x0 + w / 2, cy, r, ac) + K.m({ ...K.icon(spec), box: 'none', ex: [] }, x0 + w / 2 - r * .6, cy - r * .6, r * 1.2, { mono: m, bg: ac })
    + (bh >= 24 ? fit({ k: 'word', name: spec.name, font: spec.font || 'geo', wt: 700, c: m }, x0 + w / 2, y0 + h - bh / 2, w - 28, Math.min(22, bh - 8)) : '') + `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="url(#${id})"/>` + K.dim(x0 + w + 9, y0 + h - bh, x0 + w + 9, y0 + h, null) + K.cap(x0, 18, L ? '包装盒正面' : 'Front of the pack')
    + X.SHN3.map((n, i) => { const y = 46 + i * 64, t = T.share[i], tone = ok[i] ? K.OK : K.NO, u = 1.48; return K.circ(202, y - 4, 6, cols[i], { s: K.LINE }) + K.t(214, y, n[L], { c: INK, sz: 11.5, w: 500 }) + K.t(344, y, v[i] + '%', { a: 'end', sz: 14, c: tone, w: 600 })
      + K.rect(196 + (t - 5) * u, y + 7, 10 * u, 14, K.CY, { op: .22 }) + K.line(196, y + 14, 344, y + 14, K.LINE, 1) + K.rect(196, y + 12, Math.max(0, Math.min(100, v[i])) * u, 4, cols[i] === se ? '#8A919C' : cols[i])
      + K.circ(196 + Math.max(0, Math.min(100, v[i])) * u, y + 14, 5, tone, { s: '#FFFFFF', sw: 1.5 }) + K.t(196, y + 33, L ? `目标 ${t - 5} 到 ${t + 5}` : `target ${t - 5} to ${t + 5}`, { sz: 9.5, c: K.CYT }); }).join('')); };
/* a page set in three faces: heading, subhead, body. k scales it. */
X.typePage = (x, y, w, h, fs, name, k = 1) => { const [fh, fsu, fb] = fs, D = root.DRAW || require('./draw.js'), wt = (f, v) => (['script', 'cond'].includes(f) ? 400 : v), set = (yy, s, f, sz, v, c = INK) => D.t(x + 11 * k, y + yy * k, s, { size: f1(sz * k), face: MK.FONT[f].k, w: wt(f, v), fill: c });
  return D.sheet(x, y, w, h, '') + set(33, name, fh, fh === 'script' ? 27 : 23, 700) + set(51, 'Open from eight', fsu, fsu === 'cond' ? 13 : 11.5, 600, K.MUT)
    + ['Come in from eight', 'until six. The kettle', 'is on, the door open.'].map((t, i) => set(72 + i * 14.5, t, fb, fb === 'script' ? 12.5 : fb === 'cond' ? 12.5 : 10.5, 400)).join(''); };
X.typeCheck = fs => { const fam = new Set(fs).size; return { fam, famOk: fam <= 2, bodyOk: !['script', 'cond'].includes(fs[2]) }; };
X.faces = (fs, L) => (L ? `标题：${MK.FONT[fs[0]].n[1]} · 副题：${MK.FONT[fs[1]].n[1]} · 正文：${MK.FONT[fs[2]].n[1]}` : `heading: ${MK.FONT[fs[0]].n[0]} · subhead: ${MK.FONT[fs[1]].n[0]} · body: ${MK.FONT[fs[2]].n[0]}`);
/* a piece of a system, 130 by 150: a block of colour with square or round corners, a heading in a typeface, the symbol in one corner */
X.SYSC = [['#0B6E4F', ['green', '绿色']], ['#1F3A93', ['blue', '蓝色']], ['#B3261E', ['red', '红色']], ['#5B2A86', ['purple', '紫色']], ['#E08A00', ['orange', '橙色']], ['#16181D', ['black', '黑色']]];
X.SYSF = ['geo', 'slab', 'serif', 'round', 'cond'];
X.POSN = { tl: ['top left', '左上'], tr: ['top right', '右上'], bl: ['bottom left', '左下'], br: ['bottom right', '右下'] };
X.sysN = (f, L) => { const col = X.SYSC.find(c => c[0] === f.c)[1][L]; return L ? [col, MK.FONT[f.font].n[1], f.round ? '圆角' : '直角', '标志在' + X.POSN[f.pos][1]] : [col, MK.FONT[f.font].n[0], f.round ? 'round corners' : 'square corners', 'logo ' + X.POSN[f.pos][0]]; };
X.SYSK = [['colour', '颜色'], ['typeface', '字体'], ['corners', '边角'], ['logo corner', '标志位置']];
X.piece = (f, name, g, o = {}) => { const top = f.pos[0] === 't', left = f.pos[1] === 'l', by = top ? 38 : 40, W = 130, Hh = 150, D = root.DRAW || require('./draw.js'), F0 = MK.FONT[f.font], sz = Math.min(18, 84 * 10 / D.tw(name, { size: 10, face: F0.k, w: 700 }));
  return K.svg(W, Hh, K.rect(12, by, 106, 72, f.c, { r: f.round ? 18 : 0 }) + D.clip(12, by, 106, 72, K.m({ k: MK.G[g].k, g, w: 11, box: 'none', c: '#FFFFFF' }, 58, by + 2, 92, { mono: C.mix(f.c, '#FFFFFF', .28), bg: f.c }) + K.m({ k: MK.G[g].k, g, w: 11, box: 'none', c: '#FFFFFF' }, 22, by + 22, 28, { mono: '#FFFFFF', bg: f.c }), { rx: f.round ? 18 : 0 })
    + K.m({ k: MK.G[g].k, g, w: 11, box: 'none', c: f.c }, left ? 12 : 98, top ? 10 : 120, 20) + D.t(left ? 118 : 12, top ? 134 : 27, name, { size: f1(sz), face: F0.k, w: f.font === 'cond' ? 400 : 700, fill: K.INK, a: left ? 'end' : 'start', track: -.01 }), { bg: '#FFFFFF' }); };
X.sysMatch = (a, b) => [a.c === b.c, a.font === b.font, a.round === b.round, a.pos === b.pos];
})();
/* ================= world ================= */
(function () {
const C = root.MYM || require('./core.js'), MK = root.MK || require('./marks.js'), K = root.KIT || require('./kit.js'), LZ = root.LESSONS || require('./lessons.js');
const { B, H } = LZ, T = C.STD, f1 = v => +(+v).toFixed(2), r1 = v => C.round(v, 1);
/* a logo fitted into a box and centred on (cx, cy) */
const fit = (s, cx, cy, maxW, maxH, o = {}) => { const [W, Hh] = MK.size(s, o.lay), h = Math.min(maxH, maxW * Hh / W); return K.lock(s, cx, cy - h / 2, h, { ...o, cx: 1 }); };
const g = (x, y, body, sc = 1) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${sc})">${body}</g>`;
/* the numbers of these two sheets that are not in the standards of core.js */
const W = { SIGN: { mm: 25, per: 3 },           // a sign maker's rule of thumb: 25 mm of letter height for every 3 m of viewing distance (1 inch per 10 feet)
  KEY: { grid: 24, sq: 18, ci: 20 },             // Material Design system icons: a 24 dp grid, an 18 dp square keyline, a 20 dp circle keyline
  MINH: T.px };                                  // the symbol in a logo is never used under 16 px high
/* things a logo is put on, beyond those in the kit */
const letter = (s, x, y, w, h) => K.rect(x + 2, y + 3, w, h, '#000000', { op: .1 }) + K.rect(x, y, w, h, '#FFFFFF', { s: K.LINE }) + K.lock(s, x + w * .1, y + h * .08, h * .11) + K.textRows(x + w * .1, y + h * .32, w * .8, 6, K.LINE, h * .09, 3);
/* ================= 09 · applications and guidelines ================= */
/* ================= 10 · architecture, rebrands and trademarks ================= */
/* Halden, an invented company with three things to sell */
const PAR = { k: 'combo', g: 'peak', w: 10, box: 'none', c: '#1F3A93', name: 'Halden', font: 'grot', wt: 700, lay: 'h', cw: '#1F3A93' }, KIDS = [B.pedalo, B.tide, B.orbita], TAGS = [['Bank', '银行'], ['Travel', '旅行'], ['Energy', '能源']];
const ARCH = [
  { n: ['branded house', '单一品牌'], by: ['Every product carries the parent’s name and mark. Only a describing word changes.', '每个产品都用母公司的名字和标志，只有一个说明用的词不同。'], sh: ['shared: the name and the mark', '共用：名字和标志'] },
  { n: ['endorsed brands', '背书品牌'], by: ['Each product has its own name and mark, and the parent is named beside it in small.', '每个产品有自己的名字和标志，旁边用小字写着母公司的名字。'], sh: ['shared: one small line of words', '共用：一行小字'] },
  { n: ['house of brands', '多品牌'], by: ['Each product has its own name and mark, and nothing shows who owns it.', '每个产品有自己的名字和标志，看不出它属于谁。'], sh: ['shared: nothing you can see', '共用：看得见的什么都没有'] }];
const warp = (s, x, y, w, h, o = {}) => { const { b, W, H: Hh } = MK.body(s, o); return `<g${o.rot ? ` transform="rotate(${o.rot} ${f1(x + w / 2)} ${f1(y + h / 2)})"` : ''}><svg x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="none" overflow="visible">${b}</svg></g>`; };
W.fit = fit; W.warp = warp;
W.ARCH = ARCH; W.PAR = PAR;
/* a family tree: parent on top, three products below. kind 0, 1, 2 as in ARCH. o.par, o.kids, o.tags swap in another family; o.W, o.H another size. */
const tree = (L, kind, o = {}) => { const par = o.par || PAR, kids = o.kids || KIDS, tags = o.tags || TAGS, xs = [62, 180, 298], hid = kind === 2;
  return K.rect(104, 6, 152, 54, '#FFFFFF', { s: K.LINE, dash: '4 3', r: 4 }) + K.cap(180, 19, L ? (hid ? '公司（买家看不到）' : '公司') : (hid ? 'the company (unseen)' : 'the company'), { a: 'middle', sz: 9 }) + fit(par, 180, 39, 120, 22, { mono: hid ? '#A9AEB6' : null })
    + `<path d="M180 60V76M62 76H298M62 76V90M180 76V90M298 76V90" fill="none" stroke="${K.LINE}" stroke-width="1.5"${hid ? ' stroke-dasharray="3 4"' : ''}/>`
    + xs.map((x, i) => (kind === 0 ? fit(par, x, 116, 104, 26) + K.cap(x, 146, tags[i][L], { a: 'middle', c: par.c, sz: 10.5, ls: '.14em' }) : fit(kids[i], x, kind === 1 ? 116 : 124, 106, 30) + (kind === 1 ? K.t(x, 150, L ? par.name + ' 旗下' : 'by ' + par.name, { a: 'middle', sz: 10, c: par.c, w: 700 }) : ''))).join(''); };
W.tree = tree;
/* the five steps of a name's strength, for a bakery */
const STEPS = [
  { n: ['generic', '通用名称'], ex: 'BREAD', gl: ['the word for the goods', '就是这种东西的名字'], ok: 0, v: ['Nobody can own it', '谁也不能独占'] },
  { n: ['descriptive', '描述性'], ex: 'FRESH LOAF', gl: ['says what the goods are', '直接说出东西是什么'], ok: 0, v: ['Only after buyers learn it', '要等买家认熟了才行'] },
  { n: ['suggestive', '暗示性'], ex: 'MORNING RISE', gl: ['hints, one step to think', '只是暗示，要想一步'], ok: 1, v: ['Protected from the first day', '从第一天起就受保护'] },
  { n: ['arbitrary', '任意性'], ex: 'THIMBLE', gl: ['a real word, no link to bread', '真有这个词，但和面包无关'], ok: 1, v: ['Protected from the first day', '从第一天起就受保护'] },
  { n: ['fanciful', '臆造词'], ex: 'ZOLVY', gl: ['a made-up word', '生造的词'], ok: 1, v: ['Protected from the first day', '从第一天起就受保护'] }];
W.STEPS = STEPS;
/* two marks for the same goods compared on picture, outer shape and the name said aloud */
const vmark = (gl, box, c, name, font) => ({ k: 'combo', g: gl, box, w: 12, c, name, font: font || 'geo', wt: 700, lay: 'v', cw: '#16181D' });
const matches = (a, b) => [a.g === b.g, a.box === b.box, C.soundsLike(a.name, b.name)];
W.vmark = vmark; W.matches = matches;
const M3 = [['picture', '图画'], ['shape', '外形'], ['sound', '读音']];
W.M3 = M3;
/* 100 buyers as dots, the first n of them filled */
const dots = (x, y, n, step, o = {}) => { let b = ''; const per = o.per || 10, tot = o.tot || 100; for (let i = 0; i < tot; i++) b += K.circ(x + (i % per) * step, y + Math.floor(i / per) * step, step * .32, i < n ? (o.c || K.MAG) : K.LINE); return b; };
W.dots = dots;
LZ.W = W;
})();

if (typeof module !== 'undefined') module.exports = root.LESSONS || require('./lessons.js');
})(typeof globalThis !== 'undefined' ? globalThis : this);
