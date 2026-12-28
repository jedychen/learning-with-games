/* Lesson: image and type, and who leads. One subject runs through it: a heron that does not move, in a nature magazine called Fen.
   The photograph is a frame of 1200 by 800 units, a grey morning on still water; the bird can also be lifted out of it as a cut-out.
   Titles in League Gothic, tall and narrow like the bird (Chinese: Song); text in EB Garamond. Pages are 300 by 400, margin 24, six columns of 32 with gutters of 12. */
(function (root) {
'use strict';
const G = root.GD || require('./core.js'), K = root.KIT || require('./kit.js'), LS = root.LESSONS || require('./lessons.js');
/* paper .97, ink .25 (13:1 on paper), beak .74: the one warm colour; rust .52 is the same hue, dark enough for text (5.5:1) */
const PAPER = K.ok(.97, .008, 130), INK = K.ok(.25, .035, 215), BEAK = K.ok(.76, .14, 72), RUST = K.ok(.52, .12, 55), MUTE = K.ok(.48, .025, 215), DESK = K.ok(.9, .012, 190), WHITE = K.ok(.985, .006, 130), MIST = K.ok(.87, .02, 195), NOTE = K.C.note;
const f1 = v => Math.round(v * 10) / 10;

/* ---------- the photograph ---------- one tone scale, from deep pond green through a blue grey to a pale warm sky */
const T = v => { v = Math.max(0, Math.min(1, v)); return K.ok(.2 + .76 * v, .03 + .012 * Math.sin(v * Math.PI) - .014 * v, 215 - 110 * v * v); };
const blob = (pts, fill, o) => { const n = pts.length, P = i => pts[(i + n) % n]; let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`; for (let i = 0; i < n; i++) { const [a, b, c, e] = [P(i - 1), P(i), P(i + 1), P(i + 2)], k = 1 / 6; d += `C${f1(b[0] + (c[0] - a[0]) * k)} ${f1(b[1] + (c[1] - a[1]) * k)} ${f1(c[0] - (e[0] - b[0]) * k)} ${f1(c[1] - (e[1] - b[1]) * k)} ${f1(c[0])} ${f1(c[1])}`; } return K.p(d + 'Z', fill, o); };
/* a smooth line through points, each with its own half width: neck, legs, reeds */
const limb = (cs, fill, o) => { const n = cs.length, P = i => cs[Math.max(0, Math.min(n - 1, i))], pts = []; for (let i = 0; i < n - 1; i++) for (let k = 0; k < 6; k++) { const t = k / 6, h = j => { const [a, b, c, d] = [P(i - 1)[j], P(i)[j], P(i + 1)[j], P(i + 2)[j]]; return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); }; pts.push([h(0), h(1), h(2)]); } pts.push(cs[n - 1]);
  const m = pts.length, side = q => pts.map(([x, y, r], i) => { const u = pts[Math.max(0, i - 1)], v = pts[Math.min(m - 1, i + 1)], L = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return [x - q * r * (v[1] - u[1]) / L, y + q * r * (v[0] - u[0]) / L]; }), l = side(1), r = side(-1).reverse(), J = q => q.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L'), e = f1(cs[n - 1][2]), b = f1(cs[0][2]);
  return K.p(`M${J(l)}A${e} ${e} 0 0 0 ${J(r)}A${b} ${b} 0 0 0 ${f1(l[0][0])} ${f1(l[0][1])}Z`, fill, o); };
/* the heron, drawn from its feet at 0,0; 400 units tall; the point of the beak is at 132, -371 */
const NECK = [[24, -214, 21], [42, -244, 17], [45, -272, 12.5], [30, -300, 10], [17, -326, 9], [21, -352, 9], [36, -371, 10]];
const heron = flat => { const c = v => flat || T(v), a = flat ? flat : null;
  return limb([[-14, -156, 7], [-20, -112, 3.6], [-15, -84, 4.2], [-19, -40, 2.6], [-17, 0, 2.4]], c(.2)) + limb([[8, -158, 7], [10, -112, 3.6], [17, -86, 4.2], [12, -40, 2.6], [15, 0, 2.4]], c(.3)) +
    blob([[-132, -128], [-108, -152], [-86, -178], [-56, -210], [-18, -234], [22, -246], [50, -234], [54, -206], [40, -176], [12, -154], [-26, -146], [-66, -142], [-98, -132]], a || K.grad(T(.62), T(.34), { angle: 90 })) +
    (flat ? '' : blob([[-134, -127], [-96, -146], [-58, -160], [-18, -166], [16, -162], [-16, -148], [-62, -140], [-100, -130]], T(.14)) + ['M-92 -176C-70 -170 -36 -172 -2 -186', 'M-76 -192C-52 -186 -20 -188 12 -202', 'M-56 -207C-34 -202 -6 -204 22 -216', 'M-106 -158C-80 -156 -44 -158 -8 -170'].map(d => K.p(d, 'none', { stroke: T(.24), sw: 1.6, op: .7, cap: 'round' })).join('') + blob([[28, -224], [44, -232], [54, -214], [46, -190], [34, -196]], T(.12))) +
    limb(NECK, a || K.grad(T(.74), T(1), { angle: 0 })) +
    (flat ? '' : [[30, -214], [35, -204], [40, -196]].map(([x, y], i) => K.p(`M${x + 4} ${y - 14}C${x + 8} ${y + 8} ${x + 2} ${y + 26} ${x - 5} ${y + 44 - i * 6}`, 'none', { stroke: T(.93), sw: 3.4, cap: 'round' })).join('') + [[52, -250], [54, -262], [53, -274], [47, -287], [39, -299], [31, -311], [26, -323]].map(([x, y], i) => K.l(x - 3, y, x - 5 - i * .2, y - 7, T(.2), 2.4, { cap: 'round' })).join('')) +
    limb([[24, -373, 7], [40, -378, 10.5], [56, -375, 8], [66, -372, 5]], a || T(.96)) +
    K.p('M58 -380C80 -379 108 -375 132 -371C108 -368.500 82 -366 58 -366.500Z', a || K.grad(BEAK, K.ok(.66, .13, 62), { angle: 90 })) + (flat ? '' : K.p('M60 -372.500C84 -372.500 108 -372 128 -371', 'none', { stroke: K.ok(.42, .08, 55), sw: .9 })) +
    limb([[52, -383, 2], [38, -386, 4.4], [20, -381, 4], [2, -371, 2.6], [-22, -356, .8]], c(.08)) + (flat ? '' : K.c(52, -376.500, 3.3, BEAK) + K.c(52.400, -376.500, 1.7, T(0))); };
const HX = 430, HY = 640, WL = 500, PX = 940;   /* where the bird stands; the water line; the left edge of the mooring post */
const reed = (x, y, h, lean, v, head) => limb([[x, y, 2.6], [x + lean * .2, y - h * .5, 2], [x + lean, y - h, .7]], T(v)) + (head ? limb([[x + lean * .62, y - h * .8, 2.4], [x + lean * .84, y - h * .92, 5.4], [x + lean * 1.12, y - h * 1.04, 1.2]], T(v)) : '');
const scene = (o = {}) => { const R = G.rng(7), far = Array.from({ length: 34 }, (_, i) => [i * 38 - 20, WL - 26 - 22 * R() - 26 * Math.exp(-Math.pow((i - 25) / 5, 2))]);
  const sky = K.r(0, 0, 1200, WL + 4, K.grad(T(.6), T(.84), { angle: 90 })) + [[260, 130, 420, 26, .7], [900, 90, 380, 20, .54], [820, 250, 520, 30, .82], [160, 300, 320, 22, .8]].map(([x, y, a, b, v]) => K.e(x, y, a, b, T(v), { op: .6, style: 'filter:blur(14px)' })).join('');
  const bank = K.p(`M-20 ${WL}L${far.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L')}L1240 ${WL}Z`, T(.7)) + Array.from({ length: 90 }, () => { const x = R() * 1200, h = 14 + 30 * R(); return K.l(x, WL, x + 6 * (R() - .5), WL - h, T(.58), 1.6, { op: .7 }); }).join('') + K.e(600, WL - 6, 900, 16, T(.96), { op: .5, style: 'filter:blur(8px)' });
  const shore = K.r(0, WL - 2, 1200, 3.4, T(.34), { op: .75 });
  const water = K.r(0, WL, 1200, 300, K.grad(T(.88), T(.44), { angle: 90 })) + K.g(K.p(`M-20 0L${far.map(p => f1(p[0]) + ' ' + f1((WL - p[1]) * .9)).join('L')}L1240 0Z`, T(.68)), { y: WL, op: .5 }) + Array.from({ length: 40 }, (_, i) => { const u = (i + 1) / 40, x = R() * 1200; return K.r(x, WL + 6 + 280 * u * u, 50 + 170 * R(), .8 + 1.4 * u, T(R() < .5 ? .97 : .4), { op: .35, rx: 1 }); }).join('');
  const post = K.poly([[PX, 372], [PX + 30, 372], [PX + 30, 612], [PX, 612]], K.grad(T(.42), T(.16), { angle: 0 })) + K.e(PX + 15, 372, 15, 4, T(.56)) + [[8, 380, 600], [19, 390, 560], [25, 420, 610]].map(([x, a, b]) => K.l(PX + x, a, PX + x, b, T(.14), 1)).join('') + K.r(PX, 440, 30, 7, T(.6)) + K.r(PX, 612, 30, 120, K.grad(T(.24), T(.5), { angle: 90 }), { op: .55 });
  const bird = K.g(`<g transform="scale(1 -.62)">${heron(T(.3))}</g>`, { x: HX, y: HY, op: .34, style: 'filter:blur(2.500px)' }) + [[HX - 2, HY, 74, 9], [HX - 2, HY, 44, 5.4], [HX - 2, HY, 112, 14]].map(([x, y, a, b]) => K.e(x, y, a, b, 'none', { stroke: T(.95), sw: 1.4, op: .7 })).join('') + K.g(heron(), { x: HX, y: HY });
  const near = Array.from({ length: 26 }, (_, i) => reed(-30 + i * 8.5 + 10 * R(), 830, 300 + 330 * R() * (1 - i / 40), 16 + 60 * R(), .1 + .12 * R(), i % 3 === 0)).join('') + Array.from({ length: 8 }, () => reed(1120 + 90 * R(), 830, 150 + 200 * R(), -30 - 40 * R(), .16, 0)).join('');
  return sky + bank + water + shore + (o.nopost ? '' : post) + (o.empty ? '' : bird) + (o.noreeds ? '' : near); };
/* a cut from the frame, [x, y, w, h] in its own units, printed in a box of the same shape */
const shot = (x, y, w, h, c, o = {}) => K.clip(x, y, w, h, K.r(x, y, w, h, T(.7)) + K.g(scene(o), { x: x - c[0] * w / c[2], y: y - c[1] * w / c[2], s: Math.round(w / c[2] * 1e4) / 1e4 }));
/* ---------- type ---------- */
const F = l => ({ face: l ? 'song' : 'cond', w: l ? 700 : 400, track: l ? .02 : 0, fill: INK });
const ttl = (l, x, y, s, o = {}) => K.tt(x, y, [].concat(s[l]), { ...F(l), size: 40, lead: l ? 1.12 : .88, ...o });
const para = (x, y, w, s, o) => K.tt(x, y, wrap(s, w, o).slice(0, o.max || 99), o);
/* lines of a paragraph; in Chinese a comma or full stop never starts a line, it hangs at the end of the one before */
const wrap = (s, w, o) => { const out = []; for (let rest = s; rest;) { let ln = K.wrap(rest, w, o)[0]; while (/^[，。；：、]/.test(rest.slice(ln.length))) ln += rest[ln.length]; out.push(ln); rest = rest.slice(ln.length).trim(); } return out; };
const txt = (l, x, y, w, s, o = {}) => para(x, y, w, s[l], { size: l ? 10.5 : 12, face: l ? 'song' : 'old', lead: l ? 17 : 15, fill: INK, track: 0, ...o });
const lab = (l, x, y, s, o = {}) => K.t(x, y, s[l], { size: 12, face: l ? 'hei' : 'grot', w: 500, fill: MUTE, ...o });
const sheetPic = (body, over = '', bg = PAPER) => K.fig(336, 436, K.sheet(18, 18, 300, 400, body, { bg }) + over, { bg: DESK });
const STILL = [['STAND', 'STILL'], ['一动', '不动']], ONE = ['STAND STILL', '一动不动'];
const fitAll = (l, w) => Math.min(...STILL[l].map(s => K.fit(s, w, F(l))));
const LEAD = ['A grey heron can wait in cold water for an hour. We waited with one, and counted what moved.', '一只苍鹭可以在冷水里等上一个小时。我们陪它一起等，数了数有什么在动。'];

/* ---------- the page whose picture grows ---------- the picture takes `share` of the sheet from the top; two lines of title fill what is left above two lines of text */
const capH = l => l ? .84 : K.M('cond').cap;
const pageAt = (l, share) => { const h = Math.round(400 * share / 2) * 2, ch = 60 + (h - 40) * 1.8, cw = ch * 300 / h, c = [430 - cw * .42, Math.max(0, 254 - ch * .15), cw, ch], lead = l ? 1.12 : .88, rest = 400 - h - 24 - 24 - 48, block = capH(l) + lead + (l ? .14 : 0);
  let size, lines = STILL[l], text = true; if (rest / block < 27) { size = 27; lines = [ONE[l]]; if (400 - h < 118) text = false; } else size = Math.min(fitAll(l, 252), rest / block); size = f1(size);
  const y = h + 24 + size * capH(l), tw = Math.max(...lines.map(s => K.tw(s, { ...F(l), size }))), th = size * (capH(l) + (lines.length - 1) * lead);
  return { h, size, title: tw * th / 120000, box: [24, h + 24, tw, th], body: shot(0, 0, 300, h, c) + K.tt(l ? 24 : 23, text ? y : h + (400 - h) / 2 + size * capH(l) / 2, lines, { ...F(l), size, lead: lead * size }) + (text ? txt(l, 24, 361, 252, LEAD, { max: 2 }) : '') }; };
const ratioOf = (l, s) => { const p = pageAt(l, s); return s / p.title; };

/* ---------- the three relations ---------- */
const TALL = [170, 0, 600, 800];
const imageLeads = l => shot(0, 0, 300, 400, TALL) + ttl(l, 24, l ? 48 : 46, [ONE[0], ONE[1]], { size: 27 }) + txt(l, 24, l ? 66 : 63, 170, ['An hour with a grey heron', '与一只苍鹭共度的一小时']);
const typeLeads = l => { const z = f1(fitAll(l, 252)), y1 = 24 + z * capH(l), y2 = y1 + z * (l ? 1.04 : .82), b = y2 + (l ? 30 : 18); return K.tt(l ? 24 : 22, y1, STILL[l], { ...F(l), size: z, lead: y2 - y1 }) + shot(24, b, 120, 376 - b, [296, 228, 300, 300 * (376 - b) / 120]) + txt(l, 156, b + 10, 120, LEAD); };
const locked = l => { const z1 = f1(K.fit(STILL[l][0], 276, F(l))), z2 = f1(K.fit(STILL[l][1], 276, F(l))), x = l ? 14 : 11, y1 = 24 + z1 * capH(l), y2 = l ? 364 : 376, bird = K.g(heron(), { x: l ? 140 : 136, y: 388, s: .93 });
  return K.t(x, y1, STILL[l][0], { ...F(l), size: z1 }) + bird + K.t(x, y2, STILL[l][1], { ...F(l), size: z2 }); };

/* ---------- lines inside the picture ---------- the picture is 432 by 288 */
const SEA = [196, 180, 738, 492], POSTC = [180, 120, 1020, 680];
const lineBody = (l, m, guide) => { const c = m === 'edge' ? POSTC : SEA, k = 432 / c[2], X = x => (x - c[0]) * k, Y = y => (y - c[1]) * k, H = Y(WL), z = f1(Math.min(60, K.fit(ONE[l], 176, F(l)))), cap = capH(l) * z, x0 = X(596), onH = H - (l ? 1 + z * .13 : 0);
  const word = m === 'edge' ? ttl(l, X(PX) - (l ? 0 : 1), l ? 52 : 50, STILL, { size: 40 }) : K.t(x0 + (m === 'loose' ? 9 : 0), m === 'horizon' ? onH : m === 'gaze' ? Y(269) + cap / 2 - (l ? z * .06 : 0) : m === 'low' ? H + cap * .4 : H - 60, ONE[l], { ...F(l), size: z });
  const g = !guide ? '' : m === 'horizon' ? K.guide(0, H, 432, H, { sw: 1 }) : m === 'gaze' ? K.guide(X(562), Y(269), x0 - 3, Y(269), { sw: 1 }) : m === 'edge' ? K.guide(X(PX), 0, X(PX), 288, { sw: 1 }) : '';
  return shot(0, 0, 432, 288, c) + word + g; };
const LINE = { loose: ['Adrift: the title belongs to no line in the picture.', '漂着：标题不属于画面里的任何一条线。'], horizon: ['On the horizon: the letters stand on the water line.', '落在水平线上：字就站在水面的线上。'], gaze: ['In the gaze: the beak points at the first letter.', '落在视线上：鸟喙正指着第一个字。'], edge: ['On an edge: the title hangs from the side of the post.', '落在边线上：标题沿着木桩的侧边排列。'] };
const lines = (l, m) => K.fig(480, 360, K.clip(24, 24, 432, 288, K.g(lineBody(l, m, 1), { x: 24, y: 24 })) + txt(l, 24, 338, 432, LINE[m], { size: l ? 12 : 14 }), { bg: PAPER });

/* ---------- one page, two titles ---------- */
const titled = (l, s, o = {}) => shot(0, 0, 300, 250, [180, 150, 600, 500]) + ttl(l, l ? 24 : 23, l ? 306 : 309, s, { size: l ? 40 : 54, lead: l ? 46 : 48, ...o });
const SAME = [['A HERON', 'IN THE WATER'], ['水中的', '一只苍鹭']], MORE = [['NOTHING', 'IS HAPPENING'], ['什么也', '没有发生']];

/* ---------- colour from the picture ---------- */
const GRD = T(.86);
const coloured = (l, bg, fill) => K.r(0, 0, 300, 400, bg) + shot(0, 0, 300, 250, [180, 150, 600, 500]) + ttl(l, l ? 24 : 23, l ? 306 : 309, STILL, { size: l ? 40 : 54, lead: l ? 46 : 48, fill }) + txt(l, 156, l ? 303 : 301, 120, ['An hour with a grey heron on the north pool.', '在北塘边，与一只苍鹭共度一小时。'], { fill: INK });
const picks = () => [[T(.5), 372, 440, 222], [RUST, 516, 267, 252], [T(.72), 660, 400, 282]].map(([c, x, y, sx]) => { const X = 18 + (x - 180) / 2, Y = 18 + (y - 150) / 2; return K.l(X, Y, sx + 11, 234, NOTE, .8) + K.c(X, Y, 4, 'none', { stroke: NOTE, sw: 1.4 }) + K.r(sx, 234, 22, 22, c, { stroke: WHITE, sw: 1.5 }); }).join('');

/* ---------- three voices for one bird ---------- */
const VOICE = [
  { n: ['Tall', '修长'], o: l => ({ ...F(l), size: l ? 60 : f1(K.fit(ONE[0], 252, F(0))) }), s: ['League Gothic: tall, narrow and upright, like the bird.', '宋体：横细竖直，清瘦安静，像这只鸟。'] },
  { n: ['Heavy', '厚重'], o: l => ({ ...F(l), face: l ? 'hei' : 'slab', w: 800, size: l ? 60 : f1(K.fit(ONE[0], 252, { face: 'slab', w: 800 })) }), s: ['Rokkitt, extra bold: it stands like a crate.', '特粗黑体：站得像一只木箱。'] },
  { n: ['Playful', '活泼'], o: l => ({ ...F(l), face: l ? 'kai' : 'script', w: 400, size: l ? 60 : f1(K.fit('Stand still', 214, { face: 'script' })) }), s: ['Pinyon Script: it curls and moves while the bird is still.', '楷体：笔画带着手的动作，而鸟却静止不动。'] }];
const voiceBody = (l, i, note) => { const v = VOICE[i], o = v.o(l), s = i === 2 && !l ? 'Stand still' : ONE[l]; return shot(0, 0, 300, 268, [180, 130, 600, 536]) + K.t(24, l ? 334 : 336, s, o) + (note ? txt(l, 24, 362, 252, v.s) : ''); };
const voice = (l, i) => sheetPic(voiceBody(l, i, 1));

/* ---------- three shapes of picture ---------- */
const right = y => y < -384 ? 60 : y < -360 ? 134 : y < -340 ? 48 : y < -290 ? 46 : y < -236 ? 62 : y < -150 ? 60 : 24;   /* how far the bird reaches to the right of its feet, by height */
const cutout = l => { const k = .8, fx = 124, fy = 382, size = l ? 10.5 : 12, lead = l ? 17 : 15, o = { size, face: l ? 'song' : 'old', track: 0 }, src = ['A grey heron can wait in cold water for an hour. It does not shift its weight. It does not look round. The frost climbs the reeds, the light comes up, and the bird is a line drawn on the pool. Then the neck is a spring, and a fish is gone, and the line is back where it was.', '一只苍鹭可以在冷水里等上一个小时。它不挪动重心，也不回头看。霜爬上芦苇，天亮起来，它只是画在水面上的一条线。忽然脖子像弹簧一样弹出，一条鱼不见了，那条线又回到原来的地方。'][l];
  let rest = src, y = 204, out = ''; while (rest && y < 380) { const x = fx + right((y - fy) / k) * k + 14, ln = wrap(rest, 276 - x, o)[0]; out += K.t(x, y, ln, { ...o, fill: INK }); rest = rest.slice(ln.length).trim(); y += lead; }
  return K.g(heron(), { x: fx, y: fy, s: k }) + ttl(l, 176, l ? 130 : 134, STILL, { size: l ? 40 : 54, lead: l ? 46 : 48 }) + out; };
const framed = l => shot(24, 24, 252, 252, [190, 170, 500, 500]) + ttl(l, l ? 24 : 23, l ? 326 : 326, ONE, { size: 40 }) + txt(l, 24, 350, 252, LEAD, { max: 2 });
const bleed = l => shot(0, 0, 300, 400, [150, 40, 570, 760]) + ttl(l, l ? 24 : 23, l ? 60 : 60, ONE, { size: 40 }) + txt(l, 24, l ? 80 : 78, 180, ['An hour with a grey heron', '与一只苍鹭共度的一小时']);

/* ---------- the order of reading ---------- */
const loop = l => { const S = 24, dot = (x, y, n) => K.c(x, y, 11, NOTE) + K.t(x, y + 4.5, n, { size: 12, w: 700, a: 'middle', fill: '#fff' }), row = (y, n, a, b) => dot(350, y - 4, n) + lab(l, 370, y, a, { fill: INK, w: 700, size: 14 }) + para(370, y + 19, 100, b[l], { size: 12, face: l ? 'hei' : 'grot', fill: MUTE, lead: 16 });
  return K.fig(480, 448, K.sheet(S, S, 300, 400, titled(l, MORE), { bg: PAPER }) + K.p('M214 116C262 170 262 262 200 300', 'none', { stroke: NOTE, sw: 1.4 }) + K.p('M40 318C22 260 40 150 128 104', 'none', { stroke: NOTE, sw: 1.4, dash: '4 3' }) + dot(214, 108, '1') + dot(196, 306, '2') + dot(136, 100, '3') +
    row(72, '1', ['Picture', '图片'], ['at one glance, before any word', '一眼看完，先于任何文字']) + row(196, '2', ['Title', '标题'], ['a second later, word by word', '一秒之后，一个字一个字地读']) + row(320, '3', ['Picture again', '再看图片'], ['now with a question in mind', '这一次带着问题']), { bg: DESK }); };

/* ---------- counting fields ---------- 6 by 8 fields of 50 units: 48 on a page */
const fieldsOf = (l, share) => { const p = pageAt(l, share), n = Math.round(p.title * 48); return { p, img: Math.round(share * 48), ttl: Math.max(1, n) }; };
const fields = (l, share, x, s = .68) => { const { p, img, ttl: n } = fieldsOf(l, share), g = Array.from({ length: 5 }, (_, i) => K.l((i + 1) * 50, 0, (i + 1) * 50, 400, NOTE, .8, { op: .8 })).join('') + Array.from({ length: 7 }, (_, i) => K.l(0, (i + 1) * 50, 300, (i + 1) * 50, NOTE, .8, { op: .8 })).join('');
  return K.sheet(x, 24, 300, 400, p.body + g, { bg: PAPER, s }) + K.t(x, 24 + 400 * s + 30, `${img} : ${n}`, { size: 27, w: 600, fill: INK }) + lab(l, x, 24 + 400 * s + 52, ['fields of picture to title', '图片与标题各占的格数']); };
const count = l => K.fig(480, 368, fields(l, .5, 24) + fields(l, .125, 252), { bg: DESK });

/* ---------- a tie on purpose: the photograph inside the letters ---------- */
let cid = 0;
const inside = l => { const HV = l ? { face: 'hei', w: 900 } : {}, z = f1(Math.min(...STILL[l].map(s => K.fit(s, 262, { ...F(l), ...HV })))), id = 'imgtype' + (++cid), lead = l ? z * 1.06 : z * .82, y1 = l ? 24 + z * .84 : 60 + z * capH(0), o = { ...F(l), ...HV, size: z }, body = K.tt(l ? 19 : 18, y1, STILL[l], { ...o, lead }).replace(/<text /g, `<text clip-rule="nonzero" `);
  return `<clipPath id="${id}">${body}</clipPath><g clip-path="url(#${id})">${shot(0, 0, 300, 400, l ? [225, 178, 390, 520] : [235, 133, 390, 520], { nopost: 1 })}</g>` + txt(l, 24, 349, 252, LEAD, { fill: WHITE, max: 2 }); };

/* ---------- picture above, headline in the middle, three columns below ---------- */
const krone = l => { const copy = ['You will not see much. A pool, some reeds, a grey bird that has not moved since you sat down. Give it an hour. The bird is doing nothing at all, and doing it better than anyone you know. Our field glasses weigh less than a pear, so your arms can do nothing too.', '你看不到多少东西。一片水塘，一些芦苇，一只从你坐下起就没有动过的灰鸟。给它一个小时。它什么也没有做，而且做得比你认识的任何人都好。我们的望远镜比一只梨还轻，所以你的手臂也可以什么都不做。'][l], o = { size: 9, face: l ? 'song' : 'old', track: 0 }, w = 90, ls = wrap(copy, w, o), n = Math.ceil(ls.length / 3), lead = l ? 14 : 11.5;
  return K.fig(396, 476, K.sheet(24, 24, 348, 428, shot(0, 0, 348, 285, [0, 20, 903, 739.5]) + K.t(174, 328, ['Do nothing.', '什么也别做。'][l], { size: 27, face: l ? 'hei' : 'geo', w: l ? 500 : 500, a: 'middle', fill: INK }) + [0, 1, 2].map(c => K.tt(24 + c * 105, 354, ls.slice(c * n, c * n + n), { ...o, lead, fill: INK })).join(''), { bg: PAPER }), { bg: DESK }); };

/* ---------- captions ---------- one large picture and two small ones on six columns of 32 with gutters of 12 */
const CAPS = [['Six in the morning. Nothing.', '早上六点，没有动静。'], ['Seven. Nothing.', '七点，没有动静。'], ['Eight. A fish.', '八点，一条鱼。']];
const captions = (l, near) => { const o = { size: l ? 10.5 : 12, max: 1 }, a = shot(24, 24, 252, 168, FULL_), b = shot(24, near ? 222 : 204, 120, 80, [560, 330, 480, 320]), c = shot(156, near ? 222 : 204, 120, 80, [420, 230, 180, 120]);
  return a + b + c + (near ? txt(l, 24, 207, 252, CAPS[0], o) + txt(l, 24, 317, 120, CAPS[1], o) + txt(l, 156, 317, 120, CAPS[2], o) + ttl(l, l ? 24 : 23, 372, ONE, { size: 40 }) :
    txt(l, 24, 306, 252, ['Top: six in the morning, nothing. Below, from left: seven, nothing; eight, a fish.', '上图：早上六点，没有动静。下排从左起：七点，没有动静；八点，一条鱼。'], { ...o, max: 2 }) + ttl(l, l ? 24 : 23, 372, ONE, { size: 40 })); };
const FULL_ = [0, 0, 1200, 800];

/* ---------- three small pages side by side ---------- */
const three = l => { const s = .44, W = 132, n = [['Image leads', '图像主导'], ['Type leads', '文字主导'], ['Locked', '互相咬合']], say = [['big picture, quiet title', '大图，安静的标题'], ['big title, small picture', '大标题，小图'], ['neither works alone', '缺一不可']];
  return K.fig(480, 312, [imageLeads(l), typeLeads(l), locked(l)].map((b, i) => K.sheet(24 + i * 150, 30, 300, 400, b, { bg: i === 2 ? MIST : PAPER, s }) + lab(l, 24 + i * 150, 232, n[i], { size: 14, w: 700, fill: INK }) + para(24 + i * 150, 252, W, say[i][l], { size: 12, face: l ? 'hei' : 'grot', fill: MUTE, lead: 16 })).join(''), { bg: DESK }); };

/* ---------- small pictures for the questions ---------- */
const mini = (body, bg = PAPER) => K.fig(204, 264, K.sheet(12, 12, 300, 400, body, { bg, s: .6 }), { bg: DESK });
const wide = (l, m) => K.fig(312, 216, K.sheet(12, 12, 432, 288, lineBody(l, m, 0), { s: 2 / 3 }), { bg: DESK });
const counted = (l, share) => K.fig(336, 420, fields(l, share, 48, .8), { bg: DESK });
const say = (l, v) => { const r = ratioOf(l, v / 100), a = Math.round(v), b = Math.round(pageAt(l, v / 100).title * 100); return r >= 2 ? [true, [`The picture leads: ${a}% of the page against ${b}% for the title.`, `图片主导：占页面${a}%，标题占${b}%。`][l]] : r <= .5 ? [true, [`The title leads: ${b}% of the page against ${a}% for the picture.`, `标题主导：占页面${b}%，图片占${a}%。`][l]] : [false, [`Nobody leads: ${a}% picture, ${b}% title. Decide.`, `没有主导：图片${a}%，标题${b}%。请做决定。`][l]]; };

LS.add({ id: 'imgtype', n: ['Image and type: who leads', '图与文：谁来主导'], pic: 'ab',
  sum: ['A picture and a title compete for the first look. Decide who leads, by how much, and what ties them together.', '图片和标题都在争夺第一眼。决定由谁主导、主导多少，以及用什么把两者连在一起。'],
  plates: [
    { id: 'idea', k: 'idea', h: ['One of them has to lead', '总要有一个来主导'],
      p: [['A page with a picture and a title has two loud voices. If both speak at the same strength, the reader hears neither: the eye jumps from one to the other and settles nowhere.', '一页上有图片又有标题，就有两个响亮的声音。如果两者一样响，读者哪个也听不清：视线在它们之间跳来跳去，停不下来。'],
        ['Both pages hold the same bird, the same words and the same typefaces. On the left picture and title take about the same area. On the right the picture has been given the lead, and the title can afford to be quiet.', '两页用的是同一只鸟、同样的文字、同样的字体。左边，图片和标题的面积差不多。右边把主导权交给了图片，标题就可以安静下来。']],
      fig: { k: 'duo', bad: l => sheetPic(pageAt(l, .32).body), good: l => sheetPic(pageAt(l, .66).body) } },
    { id: 'three', k: 'how', h: ['Three good relations', '三种好的关系'],
      p: [['Image leads: the picture fills the page and the title is a small, clear label. Use it when the picture is strong enough to stop someone.', '图像主导：图片占满页面，标题是一个小而清楚的标签。当图片本身足以让人停下时，用这一种。'],
        ['Type leads: the title is the picture, and the photograph is evidence. Use it when the idea is in the words, or when the picture is weak.', '文字主导：标题就是画面，照片只是佐证。当想法在文字里，或者图片不够强时，用这一种。'],
        ['Locked: letters and image are built into each other, over and under. Take one away and the other falls apart. It is the hardest, and the one people remember.', '互相咬合：字和图嵌在一起，有前有后。拿掉一个，另一个也散了。这一种最难，也最让人记得住。']],
      fig: { k: 'flip', states: [{ n: ['Image leads', '图像主导'], key: 'image', svg: l => sheetPic(imageLeads(l)) }, { n: ['Type leads', '文字主导'], key: 'type', svg: l => sheetPic(typeLeads(l)) }, { n: ['Locked', '互相咬合'], key: 'lock', svg: l => sheetPic(locked(l), '', MIST) }] } },
    { id: 'share', k: 'how', h: ['How much is enough?', '差多少才够？'],
      p: [['Who leads is a matter of area. As a working rule, give the leader at least twice the area of the other. Below that the difference looks like an accident.', '主导靠的是面积。实用的经验是：主导者的面积至少是另一个的两倍。低于这个差距，看上去就像是碰巧。'],
        ['Move the slider. The picture grows from the top, the title fills what is left. There is a stretch in the middle where nobody leads. Get out of it, in either direction.', '拖动滑块。图片从上方长大，标题填满剩下的地方。中间有一段，谁也不主导。往哪个方向都行，只要离开那里。']],
      fig: { k: 'slide', min: 10, max: 86, step: 2, start: 32, label: ['Share of the page given to the picture', '图片占页面的比例'], svg: (v, l) => sheetPic(pageAt(l, v / 100).body), unit: v => v + '%', read: (v, l) => say(l, v) } },
    { id: 'align', k: 'how', h: ['Find a line in the picture', '在图片里找一条线'],
      p: [['Type that stands in or beside a picture needs a reason for its place. The picture usually offers one: a horizon to stand on, the edge of a post or a wall to hang from, the direction in which a face, or a beak, is looking.', '放在图片里或图片旁的文字，需要一个待在那里的理由。图片本身往往就能给出：可以站上去的地平线，可以沿着排列的木桩或墙边，一张脸（或者一只鸟喙）所朝的方向。'],
        ['Switch between the four. The title has the same words and colour each time. In the first it floats. In the others it has been built into the scene.', '在四种状态之间切换。标题的文字和颜色始终不变。第一种里它是漂着的，后面三种里它成了场景的一部分。']],
      fig: { k: 'flip', states: [['loose', 'Adrift', '漂着'], ['horizon', 'Horizon', '水平线'], ['gaze', 'Gaze', '视线'], ['edge', 'Edge', '边线']].map(([m, a, b]) => ({ n: [a, b], key: m, svg: l => lines(l, m) })) } },
    { id: 'complete', k: 'how', h: ['Complete, do not repeat', '互相补全，不要重复'],
      p: [['The left title names what we already see. It wastes its one chance to speak. The right title says something the picture cannot say, and the picture proves it. Together they make a small joke that neither makes alone.', '左边的标题说出了我们已经看到的东西，白白浪费了开口的唯一机会。右边的标题说了图片说不出的话，而图片又证明了它。两者合在一起，成了一个单靠哪一方都讲不出来的小笑话。'],
        ['A test: cover the picture and read the title. Then cover the title and look at the picture. If either one still says everything, the other has nothing to do.', '检验方法：遮住图片，只读标题；再遮住标题，只看图片。如果其中一个已经说完了一切，另一个就无事可做。']],
      fig: { k: 'duo', bad: l => sheetPic(titled(l, SAME)), good: l => sheetPic(titled(l, MORE)) } },
    { id: 'colour', k: 'how', h: ['Take the colour from the picture', '从图片里取颜色'],
      p: [['A colour that already lives in the picture ties the type to it at once. Sample two or three: one large quiet tone for the ground, one small bright one for the title. Small accents work best, because the eye then finds the echo.', '图片里已有的颜色，能立刻把文字和图片连起来。取两三种：一种大面积的安静色调做底，一种小面积的鲜明颜色做标题。取自小面积的点缀色效果最好，因为眼睛会找到那个呼应。'],
        ['On the right the title takes the orange of the beak, made darker until it can be read on the ground (contrast above 4.5 to 1). On the left the colours are pleasant enough, but they come from another story.', '右边的标题取自鸟喙的橙色，并把它加深，直到在底色上读得清（对比度高于4.5:1）。左边的颜色本身并不难看，只是来自另一个故事。']],
      fig: { k: 'duo', bad: l => sheetPic(coloured(l, K.ok(.92, .03, 350), K.ok(.45, .13, 300))), good: l => sheetPic(coloured(l, GRD, RUST), picks()) } },
    { id: 'voice', k: 'how', h: ['A typeface with the same character', '性格相同的字体'],
      p: [['Look at the picture and note its shapes: tall or wide, thick or thin, hard or soft, still or moving. Then look for a typeface with the same words on its list. A heron is tall, narrow and upright, and so is a condensed gothic.', '看着图片，记下它的形状特点：高还是宽，粗还是细，硬还是软，静还是动。再去找一款符合同样描述的字体。苍鹭清瘦、挺拔、安静，横细竖直的宋体也是如此。'],
        ['Contrast can work too, but it must be a decision: a rough picture with a very fine letter, for example. What fails is a typeface that simply came first in the menu.', '反差也可以成立，但必须是有意的决定，比如粗粝的图片配极细的字。行不通的，是随手用了菜单里的第一款字体。']],
      fig: { k: 'flip', states: VOICE.map((v, i) => ({ n: v.n, key: 'v' + i, svg: l => voice(l, i) })) } },
    { id: 'shapes', k: 'how', h: ['Three shapes of picture', '图片的三种形状'],
      p: [['A rectangle with margins is a window: calm, factual, easy to put on a grid.', '四周留边的矩形像一扇窗：平静、客观，容易放进网格。'],
        ['A full bleed runs off the paper on every side. The page stops being paper and becomes the place. Printers add 3 mm beyond the trim, so that no white sliver is left after cutting.', '满版出血的图片从四边冲出纸面。页面不再是纸，而成了那个地方。印刷时要在裁切线外多留3毫米，这样裁完不会露出白边。'],
        ['A cut-out has no frame at all. The outline itself becomes a shape on the page, and text can follow it. It needs a subject with a clear silhouette and a clean edge.', '去底图完全没有画框。轮廓本身成了页面上的形状，文字可以沿着它排。它需要剪影清楚、边缘干净的主体。']],
      fig: { k: 'flip', states: [{ n: ['Rectangle', '矩形'], key: 'rect', svg: l => sheetPic(framed(l)) }, { n: ['Full bleed', '满版出血'], key: 'bleed', svg: l => sheetPic(bleed(l)) }, { n: ['Cut-out', '去底图'], key: 'cut', svg: l => sheetPic(cutout(l), '', MIST) }] } },
    { id: 'why', k: 'why', h: ['Two kinds of reading', '两种阅读'],
      p: [['A picture is taken in at one glance, all at once. Words come one after another. So on most pages the reader sees the picture, reads the title, then goes back to the picture to check. That second look is where the idea lands.', '图片是一眼整个看完的，文字则是一个接一个读的。所以在大多数页面上，读者先看到图片，再读标题，然后回到图片去核对。想法就是在这第二眼里落地的。'],
        ['The psychologist Allan Paivio argued from the 1970s on that we store pictures and words in two linked ways, and remember best what is stored in both. A page works hardest when each half holds what the other lacks.', '心理学家艾伦·佩维奥从20世纪70年代起提出，我们用两种相互关联的方式储存图像和文字，两边都存下的内容记得最牢。当图和文各自拿着对方缺少的那一半时，页面最有力量。']],
      fig: { k: 'svg', svg: loop } },
    { id: 'count', k: 'measure', h: ['Count the fields', '数一数格子'],
      p: [['Divide the page into equal fields, here 6 by 8, which makes 48. Count the fields the picture covers and those the title block covers. More than two to one: there is a leader. Close to one to one: there is a quarrel.', '把页面分成相等的格子，这里是6乘8，共48格。数一数图片盖住几格，标题的整块盖住几格。超过二比一，就有主导；接近一比一，就是在争吵。'],
        ['No ruler at hand? Step back three metres, or shrink the page to the size of a stamp. What you can still name is what leads.', '手边没有尺？后退三米，或者把页面缩到邮票大小。这时还说得出是什么的那个，就是主导者。']],
      fig: { k: 'svg', svg: count } },
    { id: 'tie', k: 'break', h: ['A tie on purpose', '故意打成平手'],
      p: [['Equal strength is a fault while the two stand side by side. It stops being one when they are the same thing. Here the photograph exists only inside the letters: read the words and you have seen the bird.', '图文并排时，势均力敌是毛病。当两者合为一体，它就不再是了。这里的照片只存在于字的内部：读完这几个字，你也就看见了鸟。'],
        ['It needs heavy letters, few words and a picture that survives being cut up. László Moholy-Nagy had a word for the union of type and photograph in one message: typophoto. He set it out in his book of 1925.', '它需要粗重的字、很少的词，以及一张被切碎后仍然认得出的图。拉斯洛·莫霍利·纳吉给文字与照片合成同一条信息的做法起了个名字：“字图”（Typophoto），写在他1925年的书里。']],
      fig: { k: 'svg', svg: l => sheetPic(inside(l), '', INK) } },
    { id: 'krone', k: 'real', h: ['Two thirds picture, a few words', '三分之二的图，几个字'],
      p: [['In 1959 the New York agency Doyle Dane Bernbach began its campaign for the Volkswagen. The art director Helmut Krone kept a plain, familiar layout: a picture on the upper two thirds, a short centred headline, three columns of text. Julian Koenig wrote the words.', '1959年，纽约的恒美广告公司（DDB）开始为大众汽车做广告。艺术总监赫尔穆特·克朗沿用了一种朴素而常见的版式：上面三分之二是图，中间一行居中的短标题，下面三栏文字。文案由朱利安·凯尼格撰写。'],
        ['What was new lay in the relation. A tiny car stood in a large empty field, and the headline advised the reader to think small. The picture made the claim visible, the words made the emptiness funny. Who leads? The picture. Who finishes? The words.', '新鲜的是图与文的关系。一辆小小的车停在一大片空白里，标题劝读者往小处想。图片让主张看得见，文字让空白变得好笑。谁主导？图片。谁收尾？文字。']],
      src: ['The layout is that of the Volkswagen campaign by Doyle Dane Bernbach, New York, from 1959. The picture and its text are the game’s own, in that manner.', '版式出自恒美广告公司（DDB）的大众汽车广告，纽约，1959年起。图与文字均为游戏自创，仅采用其手法。'], fig: { k: 'svg', svg: krone } },
    { id: 'miss', k: 'miss', h: ['Captions that make you search', '让人四处寻找的图注'],
      p: [['Captions are among the most read words on a page. On the left one block explains all three pictures, and the reader has to match them up. On the right each caption lies close under its own picture, starts on the same edge and is no wider.', '图注是页面上最常被读的文字之一。左边用一段话解释三张图，读者得自己去对号。右边的每条图注都紧贴在自己的图片下方，与图片左边缘对齐，也不比图片宽。']],
      list: [['Picture and title of about equal size.', '图片和标题大小差不多。'], ['A title that only names what we see.', '标题只是说出我们看到的东西。'], ['Type placed near a line of the picture, but not on it.', '文字靠近图片里的某条线，却没有对上。'], ['A subject that looks out of the page, away from the text.', '主体面朝页面外侧，背对文字。']],
      fig: { k: 'duo', bad: l => sheetPic(captions(l, 0)), good: l => sheetPic(captions(l, 1)) } },
    { id: 'look', k: 'look', h: ['What to look for', '测验时看什么'],
      p: [['In the test you will say who leads, judge whether a title belongs to its picture, and tell a decided tie from an undecided one.', '测验会让你说出由谁主导，判断标题是否属于它的图片，并分清有意的平手和犹豫的平手。']],
      list: [['Which one do you see first? Is it at least twice as large as the other?', '你先看到哪一个？它至少是另一个的两倍大吗？'], ['Does the type stand on a line of the picture?', '文字有没有落在图片里的某条线上？'], ['Does the title say something the picture does not?', '标题有没有说出图片没说的事？'], ['Do colour and typeface come from the picture?', '颜色和字体是不是从图片里来的？'], ['Can you match each caption to its picture without searching?', '不用寻找，就能把每条图注和图片对上吗？']],
      fig: { k: 'svg', svg: three } }
  ],
  cards: [
    { id: 'c1', at: 'idea', q: ['On which page is it clear at a glance who leads?', '哪一页一眼就能看出由谁主导？'], a: 2, pics: [.3, .33, .68].map(s => l => mini(pageAt(l, s).body)),
      why: ['The picture takes about two thirds of the sheet and the title is small. On the other two, picture and title are of nearly the same size and pull against each other.', '图片占了页面约三分之二，标题很小。另外两页里，图片和标题几乎一样大，互相拉扯。'] },
    { id: 'c2', at: 'three', q: ['How do picture and title work together here?', '这里的图片和标题是怎样配合的？'], fig: l => sheetPic(locked(l), '', MIST), a: 2, opts: [['The image leads', '图像主导'], ['The type leads', '文字主导'], ['They are locked together', '两者互相咬合']],
      why: ['The neck passes in front of the upper word and the legs stand among the letters below. Neither would hold up without the other.', '脖子从上面的字前方穿过，双腿站在下面的字之间。少了哪一个，另一个都站不住。'], wrong: [['The bird is large, but the letters are just as large and hold it in place.', '鸟很大，但字同样大，而且把它固定住了。'], ['The letters are large, but the bird covers part of them and joins the two lines.', '字很大，但鸟挡住了其中一部分，并把两行连在一起。'], null] },
    { id: 'c3', at: 'count', make: R => { const s = [.125, .25, .5, .625][Math.floor(R() * 4)], [i0, t0] = [0, 1].map(l => { const f = fieldsOf(l, s); return [f.img, f.ttl]; }), a = i0[0] >= 2 * i0[1] ? 0 : i0[1] >= 2 * i0[0] ? 1 : 2; return { q: ['The numbers count the fields of picture and title. By the rule of twice the area, who leads?', '数字是图片与标题各占的格数。按“两倍面积”的经验，谁在主导？'], fig: l => counted(l, s), a, opts: [['The picture', '图片'], ['The title', '标题'], ['Neither of them', '都不是']],
      why: a === 2 ? [`${Math.max(...i0)} to ${Math.min(...i0)} is less than two to one, so the page has not decided.`, `${Math.max(...t0)}比${Math.min(...t0)}不到二比一，页面还没有做出决定。`] : a === 1 ? [`${i0[1]} fields of title against ${i0[0]} of picture: more than twice as much.`, `标题${t0[1]}格，图片${t0[0]}格：超过两倍。`] : [`${i0[0]} fields of picture against ${i0[1]} of title: more than twice as much.`, `图片${t0[0]}格，标题${t0[1]}格：超过两倍。`] }; } },
    { id: 'c4', at: 'align', q: ['In which one does the title use a line of the picture?', '哪一张的标题用上了图片里的线？'], a: 1, pics: ['loose', 'horizon', 'low'].map(m => l => wide(l, m)),
      why: ['The letters stand on the far edge of the water as if on a floor. In the others the title is a little above that edge or cut through by it, and belongs to nothing.', '字站在水面的远端边缘上，像站在地板上。另外两张里，标题不是悬在这条线上方，就是被它穿过，哪里都不属于。'] },
    { id: 'c5', at: 'complete', q: ['Which title adds something this picture does not already say?', '哪个标题补充了这张图没有说出的内容？'], fig: () => K.fig(480, 336, shot(24, 24, 432, 288, [180, 180, 738, 492]), { bg: PAPER }), a: 1,
      opts: [['A heron in the water', '水中的一只苍鹭'], ['Nothing is happening', '什么也没有发生'], ['Grey bird, orange beak', '灰色的鸟，橙色的喙']],
      why: ['It turns a quiet picture into a claim, and the picture proves it. The other two read out what everyone can see.', '它把一张安静的图变成了一个主张，而图片证明了它。另外两个只是念出人人都看得见的东西。'], wrong: [['True, but the picture has said it already.', '没错，但图片已经说过了。'], null, ['A description helps those who cannot see the picture. As a title it adds nothing.', '描述对看不见图片的人有用，但作为标题什么也没有补充。']] },
    { id: 'c6', at: 'colour', q: ['Which page takes its colours from its picture?', '哪一页的颜色取自它的图片？'], a: 0, pics: [[GRD, RUST], [K.ok(.92, .03, 350), K.ok(.45, .13, 300)], [K.ok(.93, .06, 100), K.ok(.47, .16, 262)]].map(([a, b]) => l => mini(coloured(l, a, b))),
      why: ['The ground is the tone of the misty sky, the title the orange of the beak made darker. The other pairs of colours appear nowhere in the photograph.', '底色是雾天的色调，标题是加深后的鸟喙橙色。另外两组颜色在照片里都找不到。'] },
    { id: 'c7', at: 'voice', q: ['The story is about standing upright and waiting. Which lettering has the same character as the picture?', '故事讲的是笔直地站着等待。哪一种字与图片性格相同？'], a: 0, pics: [0, 1, 2].map(i => l => mini(voiceBody(l, i, 0))),
      why: ['Upright, narrow and calm, like the neck and legs of the bird. One of the others is broad and heavy, the other is full of movement.', '挺拔、清瘦、安静，像鸟的脖子和腿。另外两种，一种又宽又重，一种充满动感。'] },
    { id: 'c8', at: 'miss', q: ['On which page do the captions do their job?', '哪一页的图注尽到了职责？'], a: 1, pics: [0, 1].map(n => l => mini(captions(l, n))),
      why: ['Each caption lies close under its own picture and starts on the same edge. On the other page one block has to be matched to three pictures.', '每条图注都紧贴在自己的图片下方，并与它左边缘对齐。另一页上，一段文字要读者自己去对应三张图。'] },
    { id: 'c9', at: 'tie', q: ['Picture and title cover exactly the same area here. Why does the page not look undecided?', '这里图片和标题的面积完全相同。为什么页面不显得犹豫？'], fig: l => sheetPic(inside(l), '', INK), a: 0,
      opts: [['Picture and letters are one shape', '图片和字是同一个形状'], ['The dark ground hides the quarrel', '深色底掩盖了争吵'], ['A title of two lines always leads', '两行的标题总能主导']],
      why: ['There are not two voices here. The photograph can only be seen through the words, so there is nothing to choose between.', '这里没有两个声音。照片只能透过字看到，所以无需在两者之间选择。'], wrong: [null, ['On a pale ground it would work the same way, with a darker picture.', '换成浅色底，配一张更深的图，同样成立。'], ['The number of lines does not decide who leads. Area does.', '行数不决定谁主导，面积才决定。']] },
    { id: 'c10', at: 'shapes', q: ['What can this shape of picture do that a rectangle cannot?', '这种形状的图片能做到什么矩形做不到的事？'], fig: l => sheetPic(cutout(l), '', MIST), a: 2,
      opts: [['Show the place where the bird stands', '交代鸟站在什么地方'], ['Run off the paper on all four sides', '从四边冲出纸面'], ['Let the text follow its outline', '让文字沿着轮廓排']],
      why: ['The first lines start farther right because of the breast, the lower ones move in beside the legs. The bird itself makes the margin.', '前几行因为胸部而靠右，下面几行移到腿边。鸟本身就成了页边。'], wrong: [['The place is exactly what a cut-out gives up.', '去底图放弃的恰恰就是地点。'], ['That is a full bleed, and it needs a background.', '那是满版出血，需要有背景。'], null] }
  ] });
})(globalThis);
