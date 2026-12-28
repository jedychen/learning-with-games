/* Lesson: letter-spacing. An old water tower that is now a gallery runs through the lesson: its door sign, its wall texts, its posters.
   The idea made visible: pour water between two letters. Every gap should hold the same amount.
   Colours: brick, a warm near-black (14:1 on the paper) and the pale blue of the water, which is only ever the white between letters.
   The letters that are spaced one by one are Jost 700, and INK holds their real outlines, so the water is drawn and measured on the true shapes. */
(function (root) {
'use strict';
const G = root.GD || require('./core.js'), K = root.KIT || require('./kit.js'), LS = root.LESSONS || require('./lessons.js'), F = LS.F;
const pl = (id, k, h, p, o) => ({ id, k, h, p: p || [], ...o });
const WHY = ['Why it matters', '为什么重要'], MISS = ['Common mistakes', '常见错误'], LOOK = ['What to look for', '测验前看这几点'];
const PAPER = K.ok(.978, .007, 80), DESK = K.ok(.885, .026, 48), INK = K.ok(.235, .03, 35), BRICK = K.ok(.5, .135, 36), WATER = K.ok(.82, .085, 225), DEEP = K.ok(.45, .09, 238), MUTE = K.ok(.48, .02, 40), HAIR = K.ok(.82, .015, 50), NOTE = K.C.note;
const plate = (h, body, o = {}) => K.fig(480, h + 36, K.sheet(18, 18, 444, h, body, { bg: o.bg || PAPER }), { bg: DESK });
const half = (body, bg = PAPER) => K.fig(336, 436, K.sheet(18, 18, 300, 400, body, { bg }), { bg: DESK });
const lab = (x, y, s, o = {}) => K.t(x, y, s, { size: 12, w: 600, fill: INK, track: 0, ...o });
const say = (x, y, w, s, o = {}) => K.para(x, y, w, s, { size: 12, fill: MUTE, lead: 16, track: 0, ...o });
const n1 = v => Math.round(v * 10) / 10, f2 = v => (v < 0 ? '−' : v > 0 ? '+' : '') + String(Math.abs(Math.round(v * 1000) / 1000));

/* ---------- the letters, measured ---------- Jost 700, thousandths of the type size: [advance width, left edge, right edge] of the ink at 24 heights, from the top of the capitals (.7) down to the baseline */
const RAW = {
  W: [1065, '10 22 34 46 58 69 82 93 105 117 129 141 153 165 177 189 200 212 225 236 248 260 272 284', '1055 1043 1031 1019 1007 995 983 971 959 948 936 924 912 900 888 876 864 852 840 828 816 805 793 781'],
  A: [735, '337 323 309 294 280 266 251 237 222 208 193 179 164 150 136 121 107 93 78 63 49 35 20 6', '397 411 425 440 454 468 483 498 512 526 541 555 570 584 599 613 628 642 657 671 686 700 714 729'],
  T: [561, '4 4 4 4 4 196 196 196 196 196 196 196 196 196 196 196 196 196 196 196 196 196 196 196', '557 557 557 557 557 365 365 365 365 365 365 365 365 365 365 365 365 365 365 365 365 365 365 365'],
  E: [603, '74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74', '539 539 539 539 539 237 237 237 237 519 519 519 519 519 237 237 237 237 237 539 539 539 539 539'],
  R: [647, '74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74', '444 507 543 566 582 592 598 601 600 597 589 577 558 532 489 472 492 512 533 553 573 593 613 633'],
  O: [821, '250 195 156 126 102 83 68 55 46 40 36 34 34 36 40 46 55 66 81 100 122 151 188 238', '572 627 666 696 720 739 754 766 775 781 785 787 787 785 781 774 766 754 739 721 699 670 634 583'],
  L: [528, '74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74', '243 243 243 243 243 243 243 243 243 243 243 243 243 243 243 243 243 243 243 524 524 524 524 524'],
  V: [735, '7 21 35 50 64 78 93 107 122 136 150 165 180 194 208 223 237 251 266 281 295 309 324 338', '728 714 699 685 671 656 641 627 613 598 584 570 555 540 526 512 497 483 468 454 439 425 410 396'],
  Y: [660, '8 25 42 59 76 93 111 128 145 162 179 196 214 231 244 244 244 244 244 244 244 244 244 244', '652 634 617 600 583 566 548 531 514 497 480 463 445 428 416 416 416 416 416 416 416 416 416 416'],
  P: [623, '74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74', '434 497 533 555 571 581 586 589 588 585 578 566 548 522 479 384 243 243 243 243 243 243 243 243'],
  G: [814, '253 196 157 126 102 83 67 55 46 40 36 34 34 36 40 46 55 66 81 100 122 151 189 240', '582 635 672 702 726 719 661 605 231 220 214 775 775 773 770 764 756 745 731 714 694 667 633 585'],
  H: [787, '74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74', '713 713 713 713 713 713 713 713 713 713 713 713 713 713 713 713 713 713 713 713 713 713 713 713'],
  I: [320, '74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74', '246 246 246 246 246 246 246 246 246 246 246 246 246 246 246 246 246 246 246 246 246 246 246 246'],
  N: [793, '74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74 74', '720 720 720 720 720 720 720 720 720 720 720 720 720 720 720 720 720 720 720 720 720 720 720 720'],
  U: [701, '69 69 69 69 69 69 69 69 69 69 69 69 69 69 69 69 69 71 76 84 97 115 140 179', '632 632 632 632 632 632 632 632 632 632 632 632 632 632 632 632 632 630 625 616 604 586 560 522'],
  C: [700, '249 193 154 124 101 82 67 55 46 40 36 34 34 36 40 46 55 67 83 102 125 155 195 252', '574 623 637 637 637 637 637 637 242 229 222 219 219 222 230 243 637 637 637 637 637 637 621 571']
};
const INKS = {}; for (const [c, [w, a, b]] of Object.entries(RAW)) { const L = a.split(' ').map(Number), Rr = b.split(' ').map(Number); INKS[c] = { w, L, R: Rr, l: Math.min(...L), r: Math.max(...Rr) }; }
/* REACH: how far into an open letter the eye still counts the white (195 of 1000, the overhang of the T). FULL: the white an even gap holds, as a mean width */
const REACH = 195, FULL = 200;
const edge = (a, b) => ({ R: INKS[a].R.map(v => Math.max(v, INKS[a].r - REACH)), L: INKS[b].L.map(v => Math.min(v, INKS[b].l + REACH)) });
/* the white between a and b when the ink of the two is `d` apart by the ruler (outermost point to outermost point) */
const white = (a, b, d) => { const e = edge(a, b); return e.L.reduce((s, v, i) => s + (v - INKS[b].l) + (INKS[a].r - e.R[i]), 0) / 24 + d; };
const even = (a, b) => FULL - white(a, b, 0);
/* a word set letter by letter. gaps: ink distances by the ruler, in thousandths. Returns where every letter stands, in units of the picture; x is where the ink begins */
const set = (s, size, gaps) => { const k = size / 1000; let x = 0; const at = [...s].map((c, i) => { if (i) x += gaps[i - 1]; const p = { c, o: (x - INKS[c].l) * k, x0: x * k }; x += INKS[c].r - INKS[c].l; p.x1 = x * k; return p; }); return { at, w: x * k, size, gaps }; };
const evens = s => [...s].slice(1).map((c, i) => even(s[i], c));
const type = (T, x, y, o = {}) => T.at.map(p => K.t(x + p.o, y, p.c, { size: T.size, face: 'geo', w: 700, track: 0, fill: o.fill || INK })).join('');
/* the water in gap i. It is drawn first and runs a little way under the ink, so that the letters themselves give it its edge */
const water = (T, x, y, i, fill = WATER) => { const a = T.at[i], b = T.at[i + 1], e = edge(a.c, b.c), k = T.size / 1000, h = .7 * T.size / 24, top = y - .7 * T.size, A = INKS[a.c], B = INKS[b.c];
  let d = ''; for (let j = 0; j < 24; j++) { const r0 = x + a.o + (e.R[j] - (e.R[j] === A.R[j] ? 60 : 0)) * k, l0 = Math.max(r0, x + b.o + (e.L[j] + (e.L[j] === B.L[j] ? 60 : 0)) * k), t = Math.max(top, top + (j - .5) * h), u = Math.min(y, top + (j + 1.5) * h); d += `M${n1(r0)} ${n1(t)}H${n1(l0)}V${n1(u)}H${n1(r0)}Z`; } return K.p(d, fill); };
const waters = (T, x, y, fill) => T.gaps.map((_, i) => water(T, x, y, i, fill)).join('');
const amount = (T, i) => Math.round(white(T.at[i].c, T.at[i + 1].c, T.gaps[i]) / FULL * 100);
const mid = (T, x, i) => x + (T.at[i].x1 + T.at[i + 1].x0) / 2;

/* ---------- kerning: one word, twice ---------- */
const kernPic = eye => l => { const s = 'WATER', z = 111, T = set(s, z, eye ? evens(s) : [72, 72, 72, 72]), x = 24, y = 156;
  const marks = eye ? T.gaps.map((_, i) => K.t(mid(T, x, i), y + 34, amount(T, i) + '%', { size: 12, w: 600, a: 'middle', fill: DEEP, track: 0 })).join('') :
    T.gaps.map((_, i) => { const a = x + T.at[i].x1, b = x + T.at[i + 1].x0; return K.l(a, y - 104, a, y + 24, NOTE, .6) + K.l(b, y - 104, b, y + 24, NOTE, .6) + K.t((a + b) / 2, y + 40, '8', { size: 12, w: 600, a: 'middle', fill: NOTE, track: 0 }); }).join('');
  return plate(272, K.t(24, 36, (eye ? ['Equal area of white', '空白的面积相等'] : ['Equal distance by ruler', '按尺子等距'])[l], { size: 12, w: 700, fill: INK, track: 0 }) + (eye ? waters(T, x, y) : '') + type(T, x, y) + marks +
    say(24, 238, 396, (eye ? ['Every gap holds the same amount of water, and the word closes up into one.', '每个空隙盛着同样多的水，几个字母合成了一个词。'] : ['Four gaps of 8 units each. Between W, A and T a hole opens, and the word breaks.', '四个空隙都是8个单位。W、A、T之间却空出了洞，词断开了。'])[l])); };

/* ---------- capitals and lower case ---------- the enamel sign beside the door; under it, the outline the eye keeps of the word */
const UP = { a: 0, l: 1, e: 0, r: 0, g: -1, y: -1 };
const capsPic = (caps, tr) => l => { const s = caps ? 'GALLERY' : 'gallery', z = caps ? 58 : 72, o = { size: z, face: 'geo', w: caps ? 600 : 500, track: tr }, w = K.tw(s, o) - tr * z, M = K.M('geo'), x = 24 + (396 - w) / 2, y = 109, y2 = 232, H = { 0: M.x, 1: M.asc };
  let sx = x, d = ''; const k = 1; for (const c of s) { const cw = K.tw(c, { ...o, track: 0 }) * k, zz = z * k, g = caps ? 0 : UP[c], t = caps ? M.cap : g > 0 ? M.asc : M.x, b = !caps && g < 0 ? M.desc * .92 : 0; d += K.r(sx + zz * .03, y2 - t * zz, cw - zz * .02 + (tr ? 0 : zz * .03), (t + b) * zz, WATER); sx += cw + tr * zz; }
  const note = (caps ? (tr ? ['Capitals with 0.1 em: even and calm', '大写字母加0.1em：均匀而平静'] : ['Capitals with no extra space: crowded', '大写字母不加字距：拥挤']) : (tr ? ['Lower case spread out: the word falls apart', '小写字母拉开：单词散了'] : ['Lower case as drawn: one word shape', '小写字母保持原样：一个完整的词形']))[l];
  return plate(300, K.r(0, 0, 444, 162, BRICK) + K.r(24, 36, 396, 104, PAPER, { rx: 6 }) + [[34, 46], [410, 46], [34, 130], [410, 130]].map(([a, b]) => K.c(a, b, 2, BRICK)).join('') + K.t(x, y, s, { ...o, fill: INK }) + d + lab(24, 276, note) ); };

/* ---------- the pairs ---------- what Jost itself carries for each pair, in thousandths of the size; read from the font */
const PAIRS = [['AV', 100, 0], ['LT', 70, 1], ['To', 100, 2], ['Wa', 100, 2], ['LY', 70, 1], ['P.', 70, 3]];
const pairs = on => l => plate(324, PAIRS.map(([s, v], i) => { const x = 24 + (i % 3) * 138, y = 96 + Math.floor(i / 3) * 132, z = 69, o = { size: z, face: 'geo', w: 700, track: 0 }, a = K.tw(s[0], o), gap = on ? v / 1000 * z : 0;
    return K.l(x, y - 72, x + 120, y - 72, HAIR, .7) + (on ? K.r(x + a - gap, y - 60, gap, 70, WATER, { op: .55 }) : '') + K.t(x, y, s[0], { ...o, fill: INK }) + K.t(x + a - gap, y, s[1], { ...o, fill: INK }) + K.t(x, y + 30, on ? f2(-v / 1000) + ' em' : '0', { size: 12, w: 600, fill: on ? DEEP : MUTE, track: 0 }); }).join('') +
  say(24, 300, 396, [['The two letters stand at the widths they were drawn with.', '两个字母按各自的原始宽度排列。'], ['The blue strip is what the kerning in the font takes away.', '蓝色条是字体自带的字偶间距收掉的宽度。']][on][l]));

/* ---------- size ---------- */
const TR = [[9, .03], [12, .015], [16, 0], [24, -.005], [40, -.018], [64, -.03]];
const trackFor = z => { for (let i = 1; i < TR.length; i++) if (z <= TR[i][0]) { const [a, p] = TR[i - 1], [b, q] = TR[i]; return Math.round((p + (q - p) * (z - a) / (b - a)) * 1000) / 1000; } return TR[TR.length - 1][1]; };
const sizePic = (v, l) => { const s = 'Water Tower', t = trackFor(v), o = { size: v, face: 'geo', w: 600, fill: INK }, w0 = K.tw(s, { ...o, track: 0 }) - .28 * v, w1 = w0 + 10 * t * v, y1 = 92, y2 = 182, gx = z => 24 + (z - 9) / 55 * 396, gy = q => 254 - q * 900;
  return plate(324, K.t(24, 30, ['As it comes, 0', '原样，0'][l], { size: 12, fill: MUTE, track: 0 }) + K.t(24, y1, s, { ...o, track: 0 }) + K.t(24, 122, ['Tuned to its size, ', '按字号调整，'][l] + f2(t) + ' em', { size: 12, w: 600, fill: DEEP, track: 0 }) + K.t(24, y2, s, { ...o, track: t }) + (v < 18 ? [[y1, 0], [y2, t]].map(([y, q]) => K.t(150, y, s, { ...o, size: v * 4 > 48 ? 48 : v * 4, track: q }) + K.t(420, y, '× ' + (v * 4 > 48 ? Math.round(480 / v) / 10 : 4), { size: 12, fill: MUTE, a: 'end', track: 0 })).join('') : '') +
    [[y1 + 5, 109], [v < 15 ? y2 : 130, y2 + 14]].map(([a, b]) => K.l(24 + w0, a, 24 + w0, b, NOTE, .6, { dash: '3 2.5' })).join('') + (Math.abs(w1 - w0) > 1.5 ? K.r(Math.min(24 + w0, 24 + w1), y2 + 6, Math.abs(w1 - w0), 5, WATER) : '') +
    K.l(24, gy(0), 420, gy(0), HAIR, .7) + K.p('M' + TR.map(([z, q]) => n1(gx(z)) + ' ' + n1(gy(q))).join('L'), 'none', { stroke: DEEP, sw: 1.6, join: 'round' }) + K.c(gx(v), gy(t), 5, DEEP) + K.t(420, gy(0) - 5, '0', { size: 12, fill: MUTE, a: 'end', track: 0 }) +
    [9, 24, 40, 64].map(z => K.t(gx(z), 306, String(z), { size: 12, fill: MUTE, a: z === 9 ? 'start' : z === 64 ? 'end' : 'middle', track: 0 })).join('') + K.t(gx(9) + 12, gy(.03) + 4, '+0.03 em', { size: 12, fill: MUTE, track: 0 }) + K.t(414, gy(-.03) - 8, '−0.03 em', { size: 12, fill: MUTE, a: 'end', track: 0 })); };

/* ---------- why: the wall text ---------- */
const wordPic = wide => l => { const W = ['The gaps between words', 'must be larger than the', 'gaps between letters.'], z = 24, tr = wide ? .25 : 0, o = { size: z, face: 'geo', w: 500, track: tr, fill: PAPER }, y = i => 108 + i * 44, x1 = 30 + K.tw('The', o) - tr * z, x2 = 30 + K.tw('The ', o), bar = (a, b, c) => K.r(a, y(0) + 8, b - a, 5, c);
  return plate(288, W.map((s, i) => K.t(30, y(i), s, o)).join('') + bar(x1 + .5, x2, WATER) + (wide ? [1, 2].map(i => { const b = 30 + K.tw('The'.slice(0, i), o); return bar(b - tr * z, b, WATER); }).join('') : '') +
    K.t(30, 252, (wide ? ['Spread out: where does a word end?', '拉开以后：一个词在哪里结束？'] : ['As drawn: words stand apart', '保持原样：词与词分得开'])[l], { size: 12, w: 600, fill: WATER, track: 0 }) + K.t(30, 45, 'WATER TOWER GALLERY', { size: 12, w: 600, face: 'geo', track: .1, fill: PAPER }), { bg: BRICK }); };

/* ---------- judging: three letters, two gaps ---------- the A slides between W and T; the water in each gap is poured into the tank under it */
const Z3 = 126, DW = even('W', 'A'), DT = even('A', 'T');
const three = (v, o = {}) => { const T = set('WAT', Z3, [DW + v, DT - v]), x = (444 - T.w) / 2, y = 138, k = (g, i) => Math.round(white(...['WA', 'AT'][i], g) / FULL * 100), tank = i => { const cx = mid(T, x, i) - (i ? 0 : 6) + (i ? 14 : 0), p = k(T.gaps[i], i), h = p / 100 * 42; return K.r(cx - 27, 252 - h, 54, h, WATER) + K.p(`M${n1(cx - 27)} 180V252H${n1(cx + 27)}V180`, 'none', { stroke: INK, sw: 1.4 }) + (o.bare ? '' : K.t(cx, 274, p + '%', { size: 12, w: 600, a: 'middle', fill: DEEP, track: 0 })); };
  return plate(o.dry ? 200 : 294, (o.dry ? '' : waters(T, x, y)) + type(T, x, y) + (o.dry ? '' : tank(0) + tank(1) + K.l(mid(T, x, 0) - 42, 210, mid(T, x, 1) + 50, 210, NOTE, .8, { dash: '3 2.5' }) + K.t(mid(T, x, 1) + 56, 214, ['even', '均匀'][o.l || 0], { size: 12, w: 500, fill: NOTE, track: 0 }))); };

/* ---------- training the eye ---------- the same word and the same flaw, W and E too far apart, seen in three ways */
const flawed = () => { const g = evens('TOWER'); g[2] += 95; return g; };
const train = mode => l => { const T = set('TOWER', 100, flawed()), x = (444 - T.w) / 2, y = 162, w = type(T, x, y);
  const a = x + T.at[1].x0 - 5, b = x + T.at[3].x1 + 5;
  const body = mode === 'cover' ? [1, 2, 3].map(i => K.t(x + T.at[i].o, y, T.at[i].c, { size: T.size, face: 'geo', w: 700, track: 0, fill: INK })).join('') + K.sheet(0, 66, a, 126, '', { bg: DESK }) + K.sheet(b, 66, 444 - b, 126, '', { bg: DESK }) : mode === 'turn' ? K.g(w, { x: 444, y: 2 * y - .7 * T.size, rot: 180 }) : K.g(w, { style: 'filter:blur(5px)' });
  return plate(270, body + K.t(24, 36, { cover: ['Three letters at a time', '每次只看三个字母'], turn: ['Upside down', '倒过来'], blur: ['Out of focus', '看成模糊的'] }[mode][l], { size: 12, w: 700, fill: INK, track: 0 }) +
    say(24, 230, 396, { cover: ['O, W, E: the W does not stand in the middle.', 'O、W、E：W没有站在正中间。'], turn: ['The word stops being a word. Shapes and gaps are left.', '它不再是一个词，只剩下形状和空隙。'], blur: ['A gap that is too wide shows as a light streak.', '太宽的空隙显成一道亮的竖条。'] }[mode][l])); };

/* ---------- the poster ---------- sheet 300 by 400, margin 24; type 10.5, 12 and 60 (Chinese 72); the horizon at 294 */
const tower = (x, y, s, c = BRICK, o = 1) => K.g(K.poly([[-30, -96], [0, -120], [30, -96]], c) + K.r(-30, -94, 60, 40, c) + K.poly([[-24, -52], [24, -52], [15, -42], [-15, -42]], c) + K.poly([[-13, -40], [13, -40], [18, 0], [-18, 0]], c), { x, y, s, op: o });
const poster = (l, o = {}) => { const t = { label: .1, title: -.02, text: 0, ...o }, L = (x, y, s, z, w, tr, c = INK) => K.t(x, y, s, { size: z, w, face: l && /[一-鿿]/.test(s) ? 'hei' : 'geo', track: tr, fill: c });
  return K.r(0, 294, 300, 106, WATER) + tower(228, 294, 1) + K.g(K.g(tower(0, 0, 1, DEEP, .3), { style: 'transform:scaleY(-.8)' }), { x: 228, y: 294 }) + [[196, 312, 70], [204, 330, 52], [190, 348, 82]].map(([x, y, w]) => K.r(x, y, w, 2, WATER)).join('') +
    L(24, 38, 'WATER TOWER GALLERY', 12, 600, t.label) + (l ? L(20, 126, '静水', 78, 700, t.titleZh || 0) : L(21, 104, 'Still', 60, 700, t.title) + L(21, 160, 'Water', 60, 700, t.title)) +
    L(24, l ? 162 : 192, ['Forty photographs', '四十幅湖泊'][l], 13, 500, t.text) + L(24, l ? 180 : 209, ['of lakes and ports', '与港口的照片'][l], 13, 500, t.text) + L(24, 360, ['3 March to 28 May', '3月3日至5月28日'][l], 13, 700, t.text) + L(24, 377, ['Closed on Mondays', '周一闭馆'][l], 13, 500, t.text); };
const missPic = k => l => half(poster(l, { crowd: { label: -.05 }, stretch: { text: l ? .35 : .17 }, wide: { label: l ? .42 : .42 }, right: {} }[k]));

/* ---------- breaking the rule ---------- */
const breakPic = k => l => half(k === 'tight' ? K.t(22, 214, 'tower', { size: 97, w: 900, face: 'grot', track: -.066, fill: PAPER }) + K.r(24, 244, 252, 2, PAPER) + K.t(24, 270, 'Water Tower Gallery', { size: 18, w: 700, fill: PAPER, track: -.03 }) + K.t(24, 376, ['Open every night in July', '七月每晚开放'][l], { size: 12, w: 500, fill: PAPER, track: 0 }) :
  (() => { const o = { size: 40, face: 'geo', w: 500, track: 0, fill: INK }, ws = [...'WATER'].map(c => K.tw(c, o)), gap = (253.5 - ws.reduce((p, q) => p + q)) / 4; let x = 23; return [...'WATER'].map((c, i) => { const s = K.t(x, 156, c, o); x += ws[i] + gap; return s; }).join(''); })() + K.r(0, 262, 300, 138, WATER) + K.r(24, 184, 252, .8, INK) + K.t(24, 206, ['Drawings on paper', '纸上素描'][l], { size: 12, w: 500, face: l ? 'hei' : 'geo', fill: INK, track: 0 }) + K.t(24, 376, 'WATER TOWER GALLERY', { size: 10.5, w: 600, face: 'geo', track: .1, fill: INK }), k === 'tight' ? BRICK : PAPER);

/* ---------- real things ---------- */
/* a motorway sign in the manner of the British system: white on blue, capitals with lower case, and one word taken apart into its tiles */
const ROAD = K.ok(.44, .135, 252);
const transport = l => { const W = '#FFFFFF', o = { face: 'grot', w: 600, track: 0, fill: W }, z = 66, word = 'Leeds', w = K.tw(word, { ...o, size: z }), x0 = 24; let x = x0;
  const tiles = [...word].map((c, i) => { const cw = K.tw(c, { ...o, size: z }), s = K.r(x + (i ? .6 : 0), 254, cw - .6, 70, i % 2 ? K.ok(.5, .13, 252) : ROAD) + K.t(x, 308, c, { ...o, size: z }) + K.t(x + cw / 2, 342, String(Math.round(cw)), { size: 12, w: 600, fill: MUTE, a: 'middle', track: 0 }); x += cw; return s; }).join('');
  return plate(360, K.r(24, 24, 396, 206, ROAD, { rx: 12 }) + K.r(30, 30, 384, 194, 'none', { rx: 8, stroke: W, sw: 3 }) +
    K.p('M88 206V74', 'none', { stroke: W, sw: 13 }) + K.poly([[88, 48], [104, 78], [72, 78]], W) + K.p('M88 178L58 148', 'none', { stroke: W, sw: 8 }) +
    K.t(140, 76, 'The NORTH', { ...o, size: 27 }) + K.t(140, 110, 'Sheffield', { ...o, size: 27 }) + K.t(140, 144, 'Leeds', { ...o, size: 27 }) + K.t(140, 202, 'M 1', { ...o, size: 40 }) + tiles +
    say(x + 24, 268, 420 - x - 24, ['One letter, one tile. The blue around it is part of the tile, and it sets the gap.', '一个字母，一块字砖。字母四周的蓝色也属于字砖，空隙由它决定。'][l])); };

/* four lines of the inscription, each opened to the same width by one amount of space per letter */
const trajan = l => { const LN = [['SENATVS·POPVLVSQVE·ROMANVS', 21, 84], ['IMP·CAESARI·DIVI·NERVAE·F·NERVAE', 19, 122], ['TRAIANO·AVG·GERM·DACICO·PONTIF', 18, 158], ['MAXIMO·TRIB·POT·XVII·IMP·VI·COS·VI·P·P', 16, 192]], stone = K.ok(.86, .012, 85), w = 348;
  return K.fig(480, 318, K.sheet(18, 18, 444, 282, K.r(0, 0, 444, 282, K.grad(K.ok(.9, .012, 85), K.ok(.82, .016, 80), { angle: 60 })) + K.r(24, 36, 396, 184, stone) + K.p('M24 220V36H420', 'none', { stroke: K.ok(.7, .02, 75), sw: 2.5 }) + K.p('M24 220H420V36', 'none', { stroke: K.ok(.96, .008, 85), sw: 2.5 }) +
    LN.map(([s, z, y]) => { const n = K.tw(s, { size: z, face: 'old', w: 500, track: 0 }), tr = (w - n) / (s.length - 1) / z, o = { size: z, face: 'old', w: 500, track: tr, len: w }; return K.t(48.6, y + .8, s, { ...o, fill: '#FFFFFF' }) + K.t(48, y, s, { ...o, fill: K.ok(.33, .03, 55) }); }).join('') +
    K.t(24, 252, ['Capitals only, a dot between the words', '只有大写字母，词与词之间用圆点隔开'][l], { size: 12, w: 600, fill: INK, track: 0 })), { bg: DESK }); };

/* a title page, before and after the rule about capitals: nothing changes but the space between the letters */
const penguin = ruled => l => { const t = ruled ? 1 : 0, c = (y, s, z, tr, w = 400) => K.t(150 + (tr * z * t) / 2, y, s, { size: z, face: 'old', w, a: 'middle', track: tr * t, fill: INK });
  return half(c(74, 'ELEANOR MARSH', 14, .12) + c(126, 'THE', 14, .14) + c(162, 'WATER', 34, .1) + c(200, 'TOWER', 34, .1) + K.t(150, 232, 'a novel', { size: 16, face: 'old', it: 1, a: 'middle', fill: INK, track: 0 }) + K.g(tower(0, 0, .42), { x: 150, y: 306 }) + K.r(120, 306, 60, 1, INK) + c(356, 'HARBOUR EDITIONS', 12, .14) + K.t(150, 374, '1948', { size: 13, face: 'old', feat: "'onum'", a: 'middle', fill: INK, track: 0 })); };

/* ---------- the finished poster with its four decisions ---------- */
const lookPic = l => { const s = .94, X = 24, Y = 18, at = (x, y) => [X + x * s, Y + y * s], N = [[194, 34, 40, ['Capitals: +0.1 em', '大写字母：+0.1em']], [192, 140, 142, ['Title: −0.02 em,', '大标题：−0.02em，'], ['pairs checked by eye', '逐对凭眼睛检查']], [142, 204, 208, ['Lower case: 0', '小写字母：0']], [144, 373, 368, ['Small text: 0', '小字：0']]];
  if (l) { N[0] = [194, 34, 40, N[0][3]]; N[1] = [178, 100, 112, ['', '中文标题：0']]; N[2] = [112, 176, 182, ['', '中文正文：0']]; N[3] = [96, 373, 368, ['', '小字：0']]; }
  return K.fig(480, 412, K.sheet(X, Y, 300, 400, poster(l), { bg: PAPER, s }) + N.map(([x, y, ty, a, b]) => { const [px, py] = at(x, y - 4), yy = py; return K.l(px, yy, 324, yy, NOTE, .7) + K.c(px, yy, 1.8, NOTE) + K.t(328, yy + 4, a[l], { size: 12.5, w: 600, fill: INK, track: 0 }) + (b ? K.t(328, yy + 21, b[l], { size: 12.5, fill: MUTE, track: 0 }) : ''); }).join(''), { bg: DESK }); };

/* ---------- the questions ---------- */
const pick = (R, a) => a[Math.floor(R() * a.length)];
const WORDS = ['WATER', 'TOWER', 'GALLERY', 'VOYAGE', 'CHAPEL', 'CLOTH', 'OPEN'];
const gapPic = (s, g, o = {}) => l => { let z = 100; const w1 = set(s, 1000, g).w; z = Math.min(104, 372 / w1 * 1000); const T = set(s, z, g), x = (444 - T.w) / 2, y = 122; const body = (o.wet ? waters(T, x, y) : '') + type(T, x, y);
  return plate(204, (o.turn ? K.g(body, { x: 444, y: 2 * y - .7 * z, rot: 180 }) : body) + (o.wet ? T.gaps.map((_, i) => K.t(mid(T, x, i), y + 34, amount(T, i) + '%', { size: 12, w: 600, a: 'middle', fill: i === o.bad ? NOTE : DEEP, track: 0 })).join('') : '')); };
const gapCard = turn => R => { const s = pick(R, WORDS), n = s.length - 1, bad = Math.floor(R() * n), g = evens(s); g[bad] += 140;
  const names = [...s].slice(1).map((c, i) => s[i] + c), seen = [bad]; for (let k = 0; k < 40 && seen.length < 4; k++) { const j = Math.floor(R() * n); if (!seen.some(q => names[q] === names[j])) seen.push(j); } seen.sort((a, b) => a - b);
  return { fig: gapPic(s, g, { turn }), after: gapPic(s, g, { wet: 1, bad }), opts: seen.map(j => [`Between ${s[j]} and ${s[j + 1]}`, `${s[j]}和${s[j + 1]}之间`]), a: seen.indexOf(bad),
    q: turn ? ['The word is upside down. Which gap is too wide?', '这个词倒过来了。哪一个空隙太宽？'] : ['One gap is too wide. Which one?', '有一个空隙太宽。是哪一个？'],
    why: [`The other gaps hold the same amount of white. The one between ${s[bad]} and ${s[bad + 1]} holds far more.`, `其他空隙的空白一样多，只有${s[bad]}和${s[bad + 1]}之间多出很多。`] }; };
/* a small sheet for a choice between pictures: 240 by 200, large type */
const small = (body, bg = PAPER, h = 180) => K.fig(264, h + 24, K.sheet(12, 12, 240, h, body, { bg }), { bg: DESK });
const signCard = tr => () => { const o = { size: tr > .3 ? 31 : 31, face: 'geo', w: 600, track: tr }, w = K.tw('GALLERY', o) - tr * o.size; return small(K.r(12, 54, 216, 72, PAPER, { rx: 5 }) + K.t(120 - w / 2, 101, 'GALLERY', { ...o, fill: INK }), BRICK); };
const titleCard = tr => () => small(K.t(16, 86, 'Still', { size: 70, face: 'geo', w: 700, track: tr, fill: INK }) + K.t(15, 148, 'Water', { size: 70, face: 'geo', w: 700, track: tr, fill: INK }));
const capCard = tr => l => { const o = { size: l ? 27 : 28, face: l ? 'song' : 'geo', w: 500, track: tr, fill: INK }, s = l ? ['湖面很静，', '倒影不动，', '直到船来。'] : ['A calm lake,', 'a tower and', 'one boat.']; return small(s.map((t, i) => K.t(18, 62 + i * 38, t, o)).join('')); };
const fourPairs = after => l => plate(228, [['H', 'I', 0], ['L', 'T', 70], ['N', 'E', 0], ['O', 'D', 0]].map(([a, b, v], i) => { const x = 24 + i * 102, o = { size: 60, face: 'geo', w: 700, track: 0, fill: INK }, wa = K.tw(a, o), g = after ? v / 1000 * 60 : 0; return K.l(x, 48, x + 84, 48, HAIR, .7) + (g ? K.r(x + wa - g, 82, g, 64, WATER, { op: .6 }) : '') + K.t(x, 136, a, o) + K.t(x + wa - g, 136, b, o) + (after ? K.t(x, 176, v ? '−0.07 em' : '0', { size: 12, w: 600, fill: v ? DEEP : MUTE, track: 0 }) : ''); }).join('') + (after ? '' : say(24, 190, 396, ['Four pairs at their standard widths', '四对字母，都按标准宽度排列'][l])));
const emPic = after => l => { const o = { size: 40, face: 'geo', w: 600, track: .1, fill: INK }, x = 24 + (396 - K.tw('MUSEUM', o) + 4) / 2, y = 112, a = K.tw('MU', o); return plate(204, K.t(x, y, 'MUSEUM', o) + K.l(x + a - 4, y - 40, x + a - 4, y + 16, NOTE, .6) + K.l(x + a, y - 40, x + a, y + 16, NOTE, .6) + K.t(x + a - 2, y + 34, after ? '40 × 0.1 = 4' : '?', { size: 14, w: 700, a: 'middle', fill: NOTE, track: 0 }) + K.t(24, 34, ['Size 40, tracking +0.1 em', '40号字，字距+0.1em'][l], { size: 14, w: 600, fill: INK, track: 0 })); };
const CARDS = [
  { id: 'gap', at: 'kern', make: gapCard(false) },
  { id: 'turned', at: 'train', make: gapCard(true) },
  { id: 'sign', at: 'caps', q: ['Three door signs, one word in capitals. Which spacing is right?', '三块门牌，同一个全大写的词。哪一种字距合适？'], pics: [signCard(-.03), signCard(.1), signCard(.36)], a: 1,
    why: ['About 0.1 em lets each capital be seen while the word stays one thing.', '大约0.1em，每个大写字母都看得清，整个词又不散。'], wrong: [['The capitals crowd into one dark block.', '大写字母挤成了一块深色的砖。'], null, ['Beyond 0.2 em the word breaks into seven letters.', '超过0.2em，这个词就散成了七个字母。']] },
  { id: 'title', at: 'size', q: ['A large title, size 70. Which tracking suits it?', '一个很大的标题，70号字。哪一种字距适合它？'], pics: [titleCard(.045), titleCard(-.025), titleCard(-.095)], a: 1,
    why: ['Large type wants to be a little tighter than text, here −0.025 em. The letters hold together and still stand free.', '大字要比正文稍微紧一点，这里是−0.025em。字母连成一体，又各自分开。'], wrong: [['Opened up, a title this large looks loose.', '这么大的标题再放宽，就显得松散。'], null, ['Here the letters run into each other.', '这里的字母已经撞在一起了。']] },
  { id: 'wall', at: 'why', q: ['A caption beside a photograph. Which setting reads best?', '照片旁边的一段说明。哪一种排法最好读？'], pics: [capCard(0), l => capCard(l ? .22 : .16)(l), capCard(-.07)], a: 0,
    why: ['Small running text keeps the spacing it was drawn with, so words stay whole and stand apart.', '小号的正文保持原来的字距，词是完整的，彼此也分得开。'], wrong: [null, ['The gaps between letters now compete with the gaps between words.', '字与字之间的空隙太大，词句的界线变得模糊。'], ['The letters press against each other and the text turns dark.', '字挤在一起，文字变成黑黑的一片。']] },
  { id: 'which', at: 'pairs', q: ['Which pair needs kerning?', '哪一对需要调整字偶间距？'], fig: fourPairs(false), after: fourPairs(true), opts: [['H and I', 'H和I'], ['L and T', 'L和T'], ['N and E', 'N和E'], ['O and D', 'O和D']], a: 1,
    why: ['The corner of the L is open and the arm of the T hangs over it, so a hole stands between them. The font closes it by 0.07 em.', 'L的角是敞开的，T的横臂悬在上面，中间就空出一个洞。字体把它收紧了0.07em。'], wrong: [['Two upright stems at the standard distance: nothing to correct.', '两条竖画，标准距离，不需要改。'], null, ['Both sides are upright here.', '这里两边都是竖画。'], ['A curve meets a stem: the white is even already.', '曲线对着竖画：空白已经均匀了。']] },
  { id: 'move', at: 'judge', make: R => { const v = pick(R, [-55, -45, 0, 45, 55]), a = v === 0 ? 2 : v > 0 ? 0 : 1; return { q: ['Which way should the A move?', 'A应该往哪边移？'], fig: l => three(v, { l, dry: 1 }), after: l => three(v, { l }), opts: [['To the left', '往左'], ['To the right', '往右'], ['It stands in the middle', '它已经在正中间']], a, why: v === 0 ? ['Both gaps hold the same amount of white.', '两边空隙的空白一样多。'] : v > 0 ? ['There is more white between W and A than between A and T.', 'W和A之间的空白比A和T之间多。'] : ['There is more white between A and T than between W and A.', 'A和T之间的空白比W和A之间多。'] }; } },
  { id: 'em', at: 'track', q: ['How wide is the space that was added in each gap?', '每个空隙里多加的空白有多宽？'], fig: emPic(false), after: emPic(true), opts: [['0.4 units', '0.4个单位'], ['4 units', '4个单位'], ['10 units', '10个单位'], ['40 units', '40个单位']], a: 1,
    why: ['One em is the size of the type, 40. A tenth of it is 4.', '1em等于字号，也就是40。它的十分之一是4。'], wrong: [['That would be 0.01 em.', '那是0.01em。'], null, ['That would be 0.25 em.', '那是0.25em。'], ['That is a whole em.', '那是整整1em。']] },
  { id: 'wide', at: 'break', q: ['These capitals stand far more than 0.2 em apart. Does the poster hold?', '这些大写字母之间的距离远远超过0.2em。这张海报成立吗？'], fig: breakPic('wide'), opts: [['Yes: one large word with no neighbours', '成立：单独一个大词，没有邻居'], ['Yes: capitals can always be spread this far', '成立：大写字母随时都可以拉这么开'], ['No: anything beyond 0.2 em is a mistake', '不成立：超过0.2em就是错误']], a: 0,
    why: ['The rule protects words that must be told apart from other words. A single large word has no neighbours, so the wide gaps read as a decision.', '这条规则保护的是需要和其他词分开的词。单独一个大词没有邻居，所以宽空隙看起来是有意为之。'], wrong: [null, ['In a line of several words the word gaps would vanish.', '一行有好几个词的时候，词间的空隙就看不出来了。'], ['The rule is for labels and lines of text. This is one word used as an image.', '那条规则适用于标签和文字行。这里是把一个词当作图像来用。']] }
];

LS.add({ id: 'letters', pic: 'kern', n: ['Letter-spacing', '字距'], sum: ['Space out capitals a little, leave lower case alone, and judge the gaps between letters by eye.', '大写字母稍微加宽字距，小写字母保持原样，字母之间的空隙凭眼睛判断。'],
 items: [{ k: 'ab', pool: ['stretch', 'capsTight'] }, { k: 'kern' }, { k: 'tune', rule: 'track' }, { k: 'find', pool: ['stretch', 'capsTight'] }, { k: 'kern' }, { k: 'ab', pool: ['stretch', 'capsTight'] }, { k: 'card' }, { k: 'card' }],
 plates: [
  pl('idea', 'idea', ['The space between letters is designed too', '字母之间的空隙也是设计过的'], [
    ['A type designer draws the white around each letter as carefully as the black. So the default spacing of normal text is already right, and changing it is a decision that needs a reason.', '字体设计师画每个字母周围的空白，和画黑色的笔画一样用心。所以普通文字的默认字距本来就是对的，改动它需要有理由。'],
    ['There are two good reasons: capitals, and very large type. On the weak page, the spacing was stretched with no reason at all.', '好的理由有两个：全大写的词，以及非常大的字。在较差的页面上，字距被毫无理由地拉宽了。']], { fig: { k: 'pair', q: F.ab('stretch', 6) } }),
  pl('track', 'how', ['Tracking: the same amount everywhere', '字距：整体加宽或收紧'], [
    ['Tracking, or letter-spacing, adds the same amount of space between all the letters of a word or line. It is measured in em. One em is the size of the type, so 0.1 em on type of size 20 is 2 units.', '字距调整是在一个词或一行的所有字母之间加上相同的空隙。它用em来计量。1em等于当前的字号，所以20号字的0.1em就是2个单位。'],
    ['Capital letters were designed to sit beside lower-case letters, not beside each other. A word set in capitals needs air: 0.04 to 0.2 em. All other text, including Chinese, gets none.', '大写字母本来是为了和小写字母排在一起而设计的，不是为了彼此相邻。全大写的词需要透气：加宽0.04到0.2em。其他所有文字，包括中文，都不加字距。'],
    ['Drag the slider. In English, find the range in which the line of capitals looks even. In Chinese, find the point where the characters stop drifting apart.', '拖动滑块。英文页面上，找到让那行大写字母显得均匀的范围。中文页面上，找到文字不再散开的那个位置。']], { rule: 'track', fig: { k: 'toy', rule: 'track' } }),
  pl('caps', 'how', ['Capitals want air, lower case does not', '大写字母要透气，小写字母不要'], [
    ['Lower-case letters have parts that rise and fall: ascenders as in d and h, descenders as in p and g. Together they give each word an outline, and their tight spacing holds that outline together.', '小写字母有上伸和下伸的部分：d和h向上伸出，p和g向下伸出。它们合在一起让每个词有了自己的轮廓，紧凑的字距把这个轮廓维系在一起。'],
    ['Capitals are all the same height, so a word in capitals is a plain rectangle. With no extra space it looks like a block. A little space lets each letter be seen.', '大写字母高度都相同，所以全大写的词是一个平平的长方形。不加字距的时候，它像一块实心的砖。加一点空隙，每个字母才看得清。']], { fig: { k: 'flip', states: [{ n: ['CAPS, 0', '大写，0'], svg: capsPic(1, 0) }, { n: ['CAPS, 0.1 em', '大写，0.1em'], svg: capsPic(1, .1) }, { n: ['lower case, 0', '小写，0'], svg: capsPic(0, 0) }, { n: ['lower case, 0.3 em', '小写，0.3em'], svg: capsPic(0, .3) }] } }),
  pl('kern', 'how', ['Kerning: one pair at a time', '字偶间距：一次调一对'], [
    ['Kerning adjusts the space between one pair of letters. Some pairs, such as A and V or L and T, leave a hole when they are set at the standard distance, because their sides slant or stand open.', '字偶间距调整的是某一对字母之间的空隙。有些组合，例如A和V、L和T，按标准距离排列时会空出一个洞，因为它们的侧边是斜的或者敞开的。'],
    ['The rule is: equal area of white between the letters, not equal distance. Good fonts carry kerning for common pairs. In large titles and logos you check it by eye, because every flaw grows with the size.', '规则是：让字母之间空白的面积相等，而不是距离相等。好的字体已经为常见组合设置了字偶间距。在大标题和标志上要凭眼睛检查，因为字越大，瑕疵越明显。'],
    ['Imagine pouring water between the letters. Every gap should hold the same amount, whatever its shape.', '想象往字母之间倒水。不管空隙是什么形状，每一个都应该盛下同样多的水。']], { fig: { k: 'flip', states: [{ n: ['By ruler', '按尺子'], svg: kernPic(0) }, { n: ['By eye', '按眼睛'], svg: kernPic(1) }] } }),
  pl('pairs', 'how', ['The pairs that need it', '哪些组合需要调'], [
    ['Four shapes cause nearly all the trouble. Two slants side by side: A and V. An open corner that faces an arm: L and T, L and Y. An arm with room under it: T and o, W and a. And a full stop after an overhang: P and a point.', '几乎所有麻烦都来自四种形状。两条斜边相邻：A和V。敞开的角对着一条横臂：L和T、L和Y。横臂下面有空位：T和o、W和a。还有悬空的笔画后面跟着句点：P和点。'],
    ['The numbers are the ones the font itself carries, here Jost in bold. At size 60, −0.1 em pulls a letter in by 6 units. Upright neighbours such as H and I, or N and E, need nothing.', '图中的数字是字体自带的，这里用的是Jost粗体。60号字的−0.1em，会把字母拉近6个单位。H和I、N和E这样两边都是竖画的邻居，不需要调。']], { fig: { k: 'flip', states: [{ n: ['Kerning off', '关闭字偶间距'], svg: pairs(0) }, { n: ['Kerning on', '打开字偶间距'], svg: pairs(1) }] } }),
  pl('size', 'how', ['The bigger the type, the tighter', '字越大，字距越紧'], [
    ['A typeface is spaced for one range of sizes, usually that of running text. Enlarge it and the gaps grow with it, until a title looks loose. Shrink it and the gaps close, until small letters run together.', '一款字体的字距是为某个字号范围设计的，通常是正文的字号。把字放大，空隙也跟着变大，标题就显得松散。把字缩小，空隙跟着变窄，小字就粘在一起。'],
    ['A guide for a sans-serif like this one: about +0.03 em at size 9, nothing around 16, −0.02 em at 40, −0.03 em at 64. Some fonts now do this by themselves, so look before you correct.', '像图中这样的无衬线体，可以参考：9号字大约加0.03em，16号左右不动，40号收0.02em，64号收0.03em。有些字体现在会自动这样做，所以先看，再决定要不要改。']], { fig: { k: 'slide', min: 9, max: 64, step: 1, start: 52, label: ['Size of the type', '字号'], svg: sizePic, unit: v => String(v),
      read: (v, l) => { const t = trackFor(v), u = Math.round(Math.abs(t * v) * 10) / 10; return Math.abs(t) < .0015 ? ['Leave it alone: this is the size it was spaced for.', '不用动：它的字距正是为这个字号设计的。'][l] : t > 0 ? [`Open it: ${f2(t)} em, or ${u} units in every gap.`, `放宽：${f2(t)}em，每个空隙多${u}个单位。`][l] : [`Close it: ${f2(t)} em, or ${u} units less in every gap.`, `收紧：${f2(t)}em，每个空隙少${u}个单位。`][l]; } } }),
  pl('why', 'why', WHY, [
    ['Readers recognise familiar words as a whole. That depends on one thing: the gaps between words must be clearly larger than the gaps between letters. Stretch the letter-spacing of a sentence and the two kinds of gap become alike. The words dissolve into single letters, and reading slows to spelling.', '读者是把熟悉的词当作整体来认的。这取决于一件事：词与词之间的空隙必须明显大于字母之间的空隙。把一句话的字距拉宽，两种空隙就变得差不多。词散成一个个字母，阅读变成了拼读。'],
    ['The opposite mistake makes capitals crowd into a dark block that readers skip. A few hundredths of an em is the difference between a label that looks printed and one that looks typed in a hurry.', '相反的错误，是让大写字母挤成一块深色的砖，读者会直接跳过它。百分之几em的差别，决定了一个标签看起来是印出来的，还是匆忙打出来的。']], { fig: { k: 'flip', states: [{ n: ['As drawn', '保持原样'], svg: wordPic(0) }, { n: ['Spread out', '拉开字距'], svg: wordPic(1) }] } }),
  pl('judge', 'measure', ['Is the middle one in the middle?', '中间那个在正中间吗？'], [
    ['A useful trick: look at three letters at a time, and ask whether the middle one stands in the middle.', '一个好用的办法：每次看三个字母，问一问中间那个是不是站在正中间。'],
    ['Slide the A until both tanks are equally full. The water counts the white the eye counts: between the letters, and a little way into the open ones, but not to the bottom of a deep corner. A difference under a tenth is hard to see.', '移动A，直到两个水箱一样满。水量代表眼睛会计入的空白：字母之间的，以及敞开的字母里靠外的一点，但不包括很深的角落。相差不到十分之一时，肉眼很难看出来。']], { fig: { k: 'slide', min: -60, max: 60, step: 5, start: 50, label: ['Position of the A', 'A的位置'], svg: (v, l) => three(v, { l }), unit: v => v === 0 ? '0' : (v < 0 ? '−' : '+') + Math.abs(v),
      read: (v, l) => { const d = Math.round(v / FULL * 200); return Math.abs(d) <= 10 ? [true, ['Even. The A stands in the middle of the white.', '均匀。A站在空白的正中间。'][l]] : v > 0 ? [false, ['More white on the left: the A stands too far right.', '左边的空白更多：A太靠右了。'][l]] : [false, ['More white on the right: the A stands too far left.', '右边的空白更多：A太靠左了。'][l]]; } } }),
  pl('train', 'measure', ['Three ways to train the eye', '训练眼睛的三种办法'], [
    ['A word you can read hides its gaps, because the meaning gets in the way. So stop reading. Cover all but three letters and move along the word one letter at a time.', '一个读得懂的词会把自己的空隙藏起来，因为意思挡在前面。所以先别读。遮住其他字母，只留三个，再一个字母一个字母地往前移。'],
    ['Turn it upside down: letters become shapes. Or squint until it blurs: a gap that is too wide turns into a light streak, one that is too tight into a dark spot. All three show the same flaw here.', '把它倒过来：字母就变成了形状。或者眯起眼睛看到模糊：太宽的空隙变成一道亮条，太窄的变成一个黑点。这里的三种办法，指出的是同一处缺陷。'],
    ['Correct the widest gap first, then look again.', '先改最宽的空隙，然后再看一遍。']], { fig: { k: 'flip', states: [{ n: ['Cover', '遮住'], svg: train('cover') }, { n: ['Upside down', '倒过来'], svg: train('turn') }, { n: ['Squint', '眯眼看'], svg: train('blur') }] } }),
  pl('break', 'break', ['Tight or wide on purpose', '故意收紧，故意拉开'], [
    ['Metal letters sat on metal bodies and could not come closer than the bodies allowed. Phototypesetting removed that limit in the 1960s, and New York designers such as Herb Lubalin set headlines so tight that the letters almost touch. The word becomes one shape.', '金属活字的字母立在金属字身上，字身挡着，就不能再靠近。20世纪60年代，照相排版去掉了这个限制。赫布·卢巴林等纽约设计师把标题排得很紧，字母几乎相碰，一个词变成了一个整体的形状。'],
    ['The other extreme also works: five capitals spread over the whole width of a sheet. It holds because it is one short word in capitals, with nothing beside it to confuse the gaps. Both need large type and few letters. Never try them on a paragraph.', '另一个极端也成立：五个大写字母铺满整张纸的宽度。它不会散，因为只有一个简短的大写单词，旁边没有别的字来混淆空隙。两种做法都需要很大的字和很少的字母。不要用在段落上。']], { fig: { k: 'flip', states: [{ n: ['Tight', '收紧'], svg: breakPic('tight') }, { n: ['Wide', '拉开'], svg: breakPic('wide') }] } }),
  pl('transport', 'real', ['On road signs', '道路标识上'], [
    ['For Britain’s first motorway, opened in 1958, Jock Kinneir and Margaret Calvert designed signs to be read at speed. They drew a new typeface, later named Transport, and used capitals with lower case and not capitals alone, which was the habit on older signs.', '英国第一条高速公路在1958年通车，约克·金尼尔和玛格丽特·卡尔弗特为它设计了要在高速行驶中读懂的标识。他们画了一种新字体，后来叫作Transport，并且使用首字母大写加小写的写法，而不是老式标识习惯用的全大写。'],
    ['Spacing was part of the design. Each letter sits on a tile of a fixed width, and sign makers place the tiles side by side. The gaps come out right on every sign in the country, whoever makes it.', '字距是设计的一部分。每个字母都放在一块固定宽度的字砖上，制作标识的人只要把字砖并排放好。不管是谁做的，全国每一块标识上的空隙都是对的。']], { src: ['After the British road sign system by Jock Kinneir and Margaret Calvert, 1957 to 1967. The picture is the game’s own; its letters are Inter, not Transport.', '参照约克·金尼尔和玛格丽特·卡尔弗特设计的英国道路标识系统（1957至1967年）绘制。图为游戏自绘，图中字体是Inter，不是Transport。'], fig: { k: 'svg', svg: transport } }),
  pl('trajan', 'real', ['On a monument', '一座纪念碑上'], [
    ['The inscription at the base of Trajan’s Column in Rome was cut in AD 113. It uses capitals only, since lower case did not exist yet. The letters stand well apart, and dots separate the words.', '罗马图拉真纪功柱基座上的铭文刻于公元113年。它只用大写字母，因为当时还没有小写字母。字母之间留有充分的空隙，词与词之间用圆点隔开。'],
    ['Its letters became the model for Western capitals, and it still shows how they want to be set: generously, with even white between them.', '这些字母成了西方大写字母的范本。它至今仍在示范大写字母应该怎样排：宽松一些，字母之间的空白均匀。']], { src: ['After the inscription on the base of Trajan’s Column, Rome, AD 113. The picture shows its first four lines, set in EB Garamond.', '参照罗马图拉真纪功柱基座上的铭文（公元113年）绘制。图中是铭文的前四行，用EB Garamond排成。'], fig: { k: 'svg', svg: trajan } }),
  pl('penguin', 'real', ['In a publisher’s rule book', '一家出版社的规则手册里'], [
    ['In 1947 Jan Tschichold joined Penguin Books in England and found hundreds of titles set by many different printers, each in its own way. He wrote four pages of rules, the Penguin Composition Rules, and made every printer follow them.', '1947年，扬·奇肖尔德加入英国的企鹅出版社，发现几百种图书由许多不同的印刷厂排版，各有各的做法。他写了四页规则，也就是《企鹅排版规则》，并要求每一家印刷厂照做。'],
    ['One of the rules: words set in capitals must always be letter-spaced. Text in lower case must not be.', '其中一条是：用大写字母排的词必须加宽字距。小写字母排的文字则不可以。'],
    ['Switch between the two title pages. Only the space between the capitals changes.', '切换看看这两张扉页。变的只有大写字母之间的空隙。']], { src: ['The rule is from the Penguin Composition Rules by Jan Tschichold, 1947. The title page is the game’s own. The title, author and publisher are invented.', '规则出自扬·奇肖尔德1947年制定的《企鹅排版规则》。扉页为游戏自绘，书名、作者和出版社都是虚构的。'], fig: { k: 'flip', states: [{ n: ['As it came', '不加字距'], svg: penguin(0) }, { n: ['By the rule', '按规则'], svg: penguin(1) }] } }),
  pl('miss', 'miss', MISS, [['One poster, one mistake at a time. Look at the line of capitals and at the small text.', '同一张海报，每次只有一处错误。看那行大写字母，再看小字。']], { list: [
    ['Stretching lower-case text or Chinese text to fill a line or to look elegant.', '为了填满一行或者显得优雅，把小写英文或中文的字距拉宽。'],
    ['Capitals with no extra space, so the word becomes a dark block.', '全大写的词不加字距，变成一块深色的砖。'],
    ['Too much space: beyond 0.2 em even capitals fall apart.', '加得太多：超过0.2em，连大写字母也会散开。'],
    ['Trusting the default spacing in a large title. Check pairs with slanted or open sides.', '在大标题上直接相信默认字距。要检查侧边倾斜或敞开的字母组合。']],
    fig: { k: 'flip', states: [{ n: ['Crowded capitals', '大写拥挤'], svg: missPic('crowd') }, { n: ['Stretched text', '小字拉开'], svg: missPic('stretch') }, { n: ['Far too wide', '宽得过头'], svg: missPic('wide') }, { n: ['Right', '合适'], svg: missPic('right') }] } }),
  pl('look', 'look', LOOK, [['The test shows pages with one spacing flaw, and asks you to space the letters of a word by hand.', '测验会出现带一处字距缺陷的页面，还会让你动手调整一个词里各个字母的间距。']], { list: [
    ['Find any line in capitals. Does it have a little air, between 0.04 and 0.2 em?', '找出全大写的行。它有没有一点透气的空隙，在0.04到0.2em之间？'],
    ['Look at the lower-case text and the Chinese text. Is any of it spread out? It should not be.', '看看小写英文和中文。有没有被拉开的？不应该有。'],
    ['When you space letters by hand, compare the white areas, not the distances. Squinting helps.', '动手调字距的时候，比较的是空白的面积，而不是距离。眯起眼睛会有帮助。'],
    ['Look at three letters at a time. Is the middle one in the middle?', '每次看三个字母。中间那个在正中间吗？']], fig: { k: 'svg', svg: lookPic } })
 ],
 cards: CARDS });
})(globalThis);
