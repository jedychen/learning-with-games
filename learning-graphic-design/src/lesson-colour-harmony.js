/* Lesson: harmony. One pottery fair, "Clay Days", and its poster: a wall, a table, a bottle, a bowl and a jug, cut out of flat colour.
   A pot has no colour of its own, so any scheme can be tried on the same sheet.
   THE LADDER every good version keeps, whatever its hues: wall L .90, bowl .75, jug .62, bottle .50, table .36, type .24. Only one of them, the jug, is allowed strong chroma.
   THE SHEET: 300 by 400, margin 24, the table begins at 280 (30 percent of the height). Type: a slab at 60 for the title, 12 for the facts; notes 10.5, 12, 18, 27 (steps of 1.5 from 12 on). */
(function (root) {
'use strict';
const G = root.GD || require('./core.js'), K = root.KIT || require('./kit.js'), LS = root.LESSONS || require('./lessons.js');
const ok = K.ok, NOTE = K.C.note, MUTE = K.C.mute, W = 300, H = 400, INK = ok(.24, .03, 50), CREAM = ok(.97, .012, 80), STAGE = ok(.95, .008, 75), RULE = ok(.84, .012, 70);
const f2 = v => v.toFixed(2), lch = hex => G.toOklch(hex), mod = h => ((h % 360) + 360) % 360, F = (l, f = 'grot') => l ? 'hei' : f;
const n12 = (x, y, s, o = {}) => K.t(x, y, s, { size: 12, fill: INK, track: 0, ...o }), pink = (x, y, s, o = {}) => n12(x, y, s, { fill: NOTE, w: 500, ...o });
const fig = (w, h, body) => K.fig(w, h, body, { bg: STAGE });

/* ---------- the pots ---------- turned on a wheel: a profile is a list of [height from the top, radius] in parts of the pot's height, joined by a smooth curve */
const PROFILE = {
  bottle: [[0, .1], [.03, .1], [.1, .075], [.26, .085], [.4, .17], [.58, .275], [.74, .29], [.9, .23], [1, .17]],
  jug: [[0, .24], [.05, .225], [.2, .2], [.38, .25], [.58, .335], [.76, .33], [.92, .25], [1, .22]],
  bowl: [[0, .96], [.08, .95], [.3, .88], [.55, .7], [.75, .46], [.86, .34], [1, .36]],
  jar: [[0, .2], [.04, .2], [.1, .19], [.18, .26], [.32, .39], [.48, .43], [.66, .4], [.84, .31], [1, .235]],
  cup: [[0, .46], [.1, .45], [.5, .43], [.8, .37], [.93, .28], [1, .27]]
};
const curve = pts => { const out = []; for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2; for (let k = 0; k < 8; k++) { const t = k / 8, q = j => .5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t * t * t); out.push([q(0), q(1)]); } } out.push(pts[pts.length - 1]); return out; };
const SIDE = Object.fromEntries(Object.entries(PROFILE).map(([k, p]) => [k, curve(p)]));
const outline = (kind, cx, base, h) => { const s = SIDE[kind]; return [...s.map(([t, r]) => [cx + r * h, base - h + t * h]), ...s.slice().reverse().map(([t, r]) => [cx - r * h, base - h + t * h])]; };
const dark = (hex, d = .11) => { const [L, C, h] = lch(hex); return ok(Math.max(.1, L - d), C, h); };
const mouth = (kind, cx, base, h, c) => { const r = SIDE[kind][0][1] * h; return K.e(cx, base - h, r, Math.max(1.6, r * .11), dark(c)); };
const handle = (cx, base, h, c) => K.p(`M${cx + h * .2} ${base - h * .86}C${cx + h * .5} ${base - h * .98} ${cx + h * .6} ${base - h * .56} ${cx + h * .3} ${base - h * .4}`, 'none', { stroke: c, sw: h * .075, cap: 'round' });
const pot = (kind, cx, base, h, c, o = {}) => (kind === 'jug' ? handle(cx, base, h, c) : kind === 'cup' && o.ear ? K.p(`M${cx + h * .42} ${base - h * .76}C${cx + h * .78} ${base - h * .82} ${cx + h * .76} ${base - h * .3} ${cx + h * .4} ${base - h * .32}`, 'none', { stroke: c, sw: h * .1 }) : '') + K.poly(outline(kind, cx, base, h), c) + mouth(kind, cx, base, h, c);

/* ---------- the poster ---------- */
const TX = { title: ['Clay', 'Days'], a: ['Pottery fair at the old brickworks', '老砖厂里的陶器市集'], b: ['14 and 15 June, 10 am to 5 pm', '6月14日至15日 10:00至17:00'] };
const POTS = [['bottle', 78, 316, 168, 'v'], ['jug', 168, 322, 126, 'c'], ['bowl', 228, 334, 50, 'b']];   /* from the back to the front */
const title = (l, c) => l ? K.t(22, 78, '陶器市集', { size: 63, w: 800, face: 'hei', fill: c, track: 0 }) : K.tt(21, 64, TX.title, { size: 60, w: 700, face: 'slab', lead: 51, fill: c, track: -.02 });
const facts = (l, c) => n12(24, 364, TX.a[l], { w: 600, fill: c, face: F(l) }) + n12(24, 381, TX.b[l], { fill: c, face: F(l) });
const poster = (l, p) => ({ bg: p.w, p, body: K.r(0, 280, W, 121, p.t) + POTS.map(([k, x, b, h, r]) => pot(k, x, b, h, p[r])).join('') + K.g(title(l, p.ink), { x: 0 }) + facts(l, p.on || CREAM) });
const sheet = (q, x = 18, y = 18, s = 1) => K.sheet(x, y, W, H, q.body, { bg: q.bg, s });
const only = q => fig(336, 436, sheet(q));
const greyOf = hex => ok(lch(hex)[0], 0, 0), grey = q => { const g = s => s.replace(/#[0-9A-Fa-f]{6}/g, greyOf); return { bg: g(q.bg), p: q.p, body: g(q.body) }; };
/* the share of the sheet each colour covers, counted on a net of 3 units. The type is left out. */
let SHARE = null;
const share = () => { if (SHARE) return SHARE; const n = { w: 0, t: 0, v: 0, b: 0, c: 0 }, inside = (P, x, y) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) r = !r; return r; }, S = POTS.map(([k, x, b, h, r]) => [outline(k, x, b, h), r]).reverse(); let all = 0;
  for (let y = 1.5; y < H; y += 3) for (let x = 1.5; x < W; x += 3) { const hit = S.find(([P]) => inside(P, x, y)); n[hit ? hit[1] : y > 280 ? 't' : 'w']++; all++; } SHARE = Object.fromEntries(Object.entries(n).map(([k, v]) => [k, Math.round(v / all * 100)])); return SHARE; };

/* ---------- the schemes ---------- the hue of every part, as an angle from the first hue */
const LAD = { w: [.9, .045], b: [.75, .1], c: [.62, .17], v: [.5, .095], t: [.36, .065], ink: [.24, .04] };
const TURN = { mono: {}, near: { t: -30, v: -30, c: 30, b: 30 }, neutral: {}, comp: { c: 180 }, split: { c: 210, b: 150 }, triad: { c: 240, b: 120, v: 120 }, four: { v: 90, c: 180, b: 270 } };
const pal = (name, h, o = {}) => { const t = TURN[name], q = { name, h }; for (const k of Object.keys(LAD)) { let [L, C] = (o.lad || LAD)[k]; if (name === 'neutral' && k !== 'c') C = .008; q[k] = ok(L, C * (o.k && k !== 'ink' ? o.k : 1), mod(h + (t[k] || 0))); } return q; };
const PARTS = ['w', 'b', 'c', 'v', 't'], PN = { w: ['wall', '墙'], b: ['bowl', '碗'], c: ['jug', '壶'], v: ['bottle', '瓶'], t: ['table', '桌'] };
const NAMES = { mono: ['Monochrome', '单色'], near: ['Analogous', '邻近色'], neutral: ['Neutral and accent', '中性色加强调色'], comp: ['Complementary', '互补色'], split: ['Split complementary', '分裂互补色'], triad: ['Triadic', '三角色'], four: ['Tetradic', '四角色'] };

/* ---------- three instruments ---------- the circle (hue and chroma), the ladder (lightness), the bar (areas) */
const at = (cx, cy, r, h) => { const a = h * Math.PI / 180; return [cx + r * Math.sin(a), cy - r * Math.cos(a)]; };
const arcP = (cx, cy, r0, r1, a0, a1) => { const p = [[r1, a0], [r1, a1], [r0, a1], [r0, a0]].map(([r, a]) => at(cx, cy, r, a).map(v => v.toFixed(1)).join(' ')), big = a1 - a0 > 180 ? 1 : 0; return `M${p[0]}A${r1} ${r1} 0 ${big} 1 ${p[1]}L${p[2]}A${r0} ${r0} 0 ${big} 0 ${p[3]}Z`; };
const ring = (cx, cy, R, t = 9, f = h => ok(.74, .115, h)) => Array.from({ length: 72 }, (_, i) => K.p(arcP(cx, cy, R - t, R, i * 5 - 2.7, i * 5 + 2.7), f(i * 5))).join('');
const CMAX = .2;
const circle = (cx, cy, R, p, o = {}) => { const rr = R - 18, dots = PARTS.map(k => { const [, C, h] = lch(p[k]); return [k, ...at(cx, cy, Math.min(1, C / CMAX) * rr, h)]; });
  return ring(cx, cy, R) + (o.ticks ? [0, 90, 180, 270].map(h => { const [x1, y1] = at(cx, cy, R, h), [x2, y2] = at(cx, cy, R + 5, h), [x3, y3] = at(cx, cy, R + 14, h); return K.l(x1, y1, x2, y2, MUTE, .8) + n12(x3, y3 + 4, h + '°', { size: 10.5, fill: MUTE, a: h === 90 ? 'start' : h === 270 ? 'end' : 'middle' }); }).join('') : '') +
    (o.spokes === false ? '' : dots.filter(([k]) => lch(p[k])[1] > .02).map(([, x, y]) => K.l(cx, cy, x, y, INK, .7, { op: .55 })).join('')) + K.c(cx, cy, 1.8, INK) + dots.map(([k, x, y]) => K.c(x, y, k === 'c' ? 8 : 6, p[k], { stroke: '#FFFFFF', sw: 1.6 })).join(''); };
const ladder = (x, y, h, p, o = {}) => { const Y = L => y + h * (1 - (L - .2) / .8), w = o.w || 44; return K.l(x, Y(1), x, Y(.2), INK, .8) + [1, .8, .6, .4, .2].map(L => K.l(x - 4, Y(L), x, Y(L), INK, .8) + n12(x - 8, Y(L) + 4, L === 1 ? '1' : '.' + L * 10, { size: 10.5, fill: MUTE, a: 'end' })).join('') + PARTS.map(k => K.r(x + 6, Y(lch(p[k])[0]) - 5, w, 10, p[k], k === 'w' ? { stroke: RULE, sw: .8 } : {}) + (o.names == null ? '' : n12(x + w + 12, Y(lch(p[k])[0]) + 4, PN[k][o.names], {}))).join(''); };
const bar = (x, y, w, h, p, sh, o = {}) => { let X = x; const all = Object.values(sh).reduce((a, v) => a + v, 0); return ['w', 't', 'v', 'c', 'b'].filter(k => sh[k]).map(k => { const ww = w * sh[k] / all, s = K.r(X, y, ww, h, p[k], k === 'w' ? { stroke: RULE, sw: .8 } : {}) + (o.num ? n12(X + ww / 2, y + h + 15, sh[k] + '', { a: 'middle' }) : ''); X += ww; return s; }).join(''); };
/* ---------- 1 the same hues, with and without a ladder ---------- */
const FLAT = { w: [.74, .045], b: [.7, .1], c: [.66, .17], v: [.62, .095], t: [.6, .065], ink: [.24, .04] };
const BASE = 28, good = () => pal('triad', BASE), flat = () => ({ ...pal('triad', BASE, { lad: FLAT }), on: INK });

/* ---------- 2, 3 a scheme: the sheet, its circle, its angles ---------- */
const ANG = { mono: ['0°', '0°'], near: ['0°, 30° each way', '0°，两侧各30°'], neutral: ['one hue, the rest C 0.01', '一种色相，其余 C 0.01'], comp: ['0°, 180°', '0°、180°'], split: ['0°, 150°, 210°', '0°、150°、210°'], triad: ['0°, 120°, 240°', '0°、120°、240°'], four: ['0°, 90°, 180°, 270°', '0°、90°、180°、270°'] };
const SAY = { mono: [['One hue at five', 'lightnesses.'], ['一种色相，', '五级明度。']], near: [['Neighbours: they', 'already agree.'], ['相邻的色相，', '本来就相近。']], neutral: [['Everything steps', 'back but one.'], ['其余都退后，', '只留一个。']], comp: [['Two sides, one', 'clear answer.'], ['两边相对，', '一呼一应。']], split: [['The same pull,', 'a softer edge.'], ['拉力相同，', '边缘更柔和。']], triad: [['Three corners:', 'let one lead.'], ['三个角，', '让一个领头。']], four: [['Four corners: the', 'hardest to calm.'], ['四个角，', '最难安定。']] };
const beside = (q, right, h = 384) => fig(480, h, sheet(q, 24, 24, .84) + right);
const scheme = (name, h) => l => { const p = pal(name, h); return beside(poster(l, p), circle(378, 102, 78, p) + K.t(300, 222, NAMES[name][l], { size: 18, w: 700, fill: INK, face: F(l, 'slab'), track: 0 }) + pink(300, 243, ANG[name][l], { face: F(l) }) + K.tt(300, 270, SAY[name][l], { size: 12, lead: 18, fill: INK, track: 0, face: F(l) })); };

/* ---------- 4 turn the scheme, keep the ladder ---------- */
const turn = (h, l) => { const q = poster(l, pal('split', h)); return fig(480, 354, sheet(q, 24, 24, .76) + circle(372, 84, 60, q.p) + sheet(grey(q), 318, 168, .36) + n12(372, 330, ['the same, without hue', '同一张，去掉色相'][l], { a: 'middle', fill: MUTE, face: F(l) })); };
const HN = [[12, 'pink', '粉'], [45, 'red', '红'], [75, 'orange', '橙'], [105, 'yellow', '黄'], [130, 'yellow green', '黄绿'], [165, 'green', '绿'], [220, 'blue green', '青'], [275, 'blue', '蓝'], [325, 'violet', '紫'], [361, 'pink', '粉']], hname = (h, l) => HN.find(x => mod(h) < x[0])[l + 1];

/* ---------- 5 what a row of glaze tiles can share ---------- */
const TILES = [
  { n: ['One hue', '同一色相'], s: 'h 250', t: [[.9, .04, 250], [.76, .09, 250], [.62, .13, 250], [.48, .12, 250], [.34, .08, 250]] },
  { n: ['One chroma', '同一彩度'], s: 'C 0.05', t: [[.86, .05, 90], [.58, .05, 20], [.74, .05, 150], [.42, .05, 270], [.66, .05, 330]] },
  { n: ['One lightness', '同一明度'], s: 'L 0.70', t: [[.7, .13, 70], [.7, .05, 150], [.7, .1, 230], [.7, .03, 300], [.7, .15, 20]] },
  { n: ['Nothing shared', '没有共同点'], s: ['three scales, no rule', '三个量都没有规律'], t: [[.88, .17, 105], [.4, .03, 60], [.66, .24, 350], [.8, .06, 200], [.5, .16, 145]] }
];
const tile = (x, y, c, w = 48, h = 66) => K.p(`M${x} ${y}h${w}v${h}h${-w}ZM${x + w / 2 - 3} ${y + 10}a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z`, c, { style: 'fill-rule:evenodd;filter:drop-shadow(0 1px 2px rgba(40,30,20,.25))' });
const tiles = l => fig(480, 414, TILES.map((r, j) => { const y = 24 + j * 96; return K.l(24, y - 3, 456, y - 3, RULE, .8) + K.t(24, y + 24, r.n[l], { size: 18, w: 700, face: F(l, 'slab'), fill: INK, track: 0 }) + pink(24, y + 44, Array.isArray(r.s) ? r.s[l] : r.s, { face: F(l) }) + r.t.map((c, i) => tile(168 + i * 60, y + 9, ok(...c))).join(''); }).join(''));

/* ---------- 6 the dipped jar ---------- the jar covers exactly 40 percent of the sheet; the glaze runs down from its lip */
const JS = SIDE.jar, unit = JS.reduce((a, [t, r], i) => i ? a + (t - JS[i - 1][0]) * (r + JS[i - 1][1]) : 0, 0), JH = Math.sqrt(48000 / unit), JB = 378, JX = 150;
const dipTo = v => { const want = v * 1200; let a = 0; for (let i = 1; i < JS.length; i++) { const d = (JS[i][0] - JS[i - 1][0]) * (JS[i][1] + JS[i - 1][1]) * JH * JH; if (a + d >= want) return JB - JH + (JS[i - 1][0] + (JS[i][0] - JS[i - 1][0]) * (want - a) / d) * JH; a += d; } return JB; };
let uid = 0;
const cutTo = (pts, body) => { const id = 'ha' + (++uid); return `<defs><clipPath id="${id}"><polygon points="${pts.map(q => q.map(v => v.toFixed(1)).join(',')).join(' ')}"/></clipPath></defs><g clip-path="url(#${id})">${body}</g>`; };
const JAR = { bg: ok(.9, .035, 70), body: ok(.42, .07, 45), glaze: ok(.66, .13, 215) };
const jarSheet = (v, l) => { const y = dipTo(v), P = outline('jar', JX, JB, JH), amp = Math.min(7, v * .6); let d = `M0 0H300V${y.toFixed(1)}`; for (let x = 300; x >= 0; x -= 3) d += `L${x} ${(y + amp * Math.sin(x / 300 * Math.PI * 14) * (1 + .5 * Math.sin(x / 300 * Math.PI * 4))).toFixed(1)}`;
  return { bg: JAR.bg, body: K.poly(P, JAR.body) + (v ? cutTo(P, K.p(d + 'Z', JAR.glaze)) : '') + mouth('jar', JX, JB, JH, v ? JAR.glaze : JAR.body) + K.t(l ? 24 : 22, 54, l ? '陶器市集' : 'Clay Days', { size: 40, w: l ? 800 : 700, face: F(l, 'slab'), fill: INK, track: l ? 0 : -.02 }) + n12(24, 76, ['14 and 15 June', '6月14日至15日'][l], { face: F(l) }) }; };
const jarFig = (v, l) => { const H0 = 336, seg = [[60, JAR.bg, ['wall', '墙']], [40 - v, JAR.body, ['clay', '陶土']], [v, JAR.glaze, ['glaze', '釉']]]; let y = 24; return beside(jarSheet(v, l), seg.map(([s, c, n]) => { const h = H0 * s / 100, yy = y; y += h; return K.r(300, yy, 54, h, c, c === JAR.bg ? { stroke: RULE, sw: .8 } : {}) + (() => { const by = Math.min(360, yy + h / 2 + 9), num = { size: 27, w: 700, fill: c === JAR.glaze ? NOTE : INK }; return K.t(366, by, s + '', num) + n12(372 + K.tw(s + '', num), by, n[l], { fill: MUTE, face: F(l) }); })(); }).join('')); };
/* ---------- 7 two circles, two complements ---------- the painter's circle (red, yellow, blue) as OKLCH hues every 30 degrees, and the measured one */
const RYB = [28, 42, 58, 78, 102, 124, 148, 196, 258, 284, 306, 350], rybHue = a => { const i = Math.floor(mod(a) / 30), t = mod(a) / 30 - i, x = RYB[i], y = RYB[(i + 1) % 12] + (i === 11 ? 360 : 0); return mod(x + (y - x) * t); };
const mixHalf = (a, b) => { const v = [a, b].map(([L, C, h]) => [L, C * Math.cos(h * Math.PI / 180), C * Math.sin(h * Math.PI / 180)]), m = v[0].map((x, i) => (x + v[1][i]) / 2); return ok(m[0], Math.hypot(m[1], m[2]), mod(Math.atan2(m[2], m[1]) * 180 / Math.PI)); };
const PAIR = { red: { n: ['red', '红'], h: 28, a: 0, s: [.66, .11], p: ['green', '绿'], q: ['blue green', '青'] }, yellow: { n: ['yellow', '黄'], h: 102, a: 120, s: [.8, .09], p: ['violet', '紫'], q: ['violet blue', '蓝紫'] }, blue: { n: ['blue', '蓝'], h: 258, a: 240, s: [.66, .11], p: ['orange', '橙'], q: ['amber', '琥珀黄'] } };
const two = k => l => { const D = PAIR[k], R = 90, half = (x, name, hf, a, h2, n2, start) => { const cx = x + R, cy = 150, [x1, y1] = at(cx, cy, R - 24, a), [x2, y2] = at(cx, cy, R - 24, a + 180), A = [...D.s, D.h], B = [...D.s, h2], m = mixHalf(A, B), c = lch(m)[1];
    return K.t(x, 40, name, { size: 18, w: 700, face: F(l, 'slab'), fill: INK, track: 0 }) + ring(cx, cy, R, 12, d => ok(.7, .12, hf(d))) + K.l(x1, y1, x2, y2, INK, .8) + K.c(x1, y1, 12, ok(D.s[0], .15, D.h), { stroke: '#FFFFFF', sw: 1.8 }) + K.c(x2, y2, 12, ok(.66, .15, h2), { stroke: '#FFFFFF', sw: 1.8 }) +
      [ok(...A), m, ok(...B)].map((c, i) => K.r(x + i * 60, 264, 60, 48, c)).join('') + n12(x, 330, D.n[l], { w: 600, face: F(l) }) + n12(x + 90, 330, ['mixed', '混合'][l], { a: 'middle', fill: MUTE, face: F(l) }) + n12(x + 180, 330, n2[l], { w: 600, a: 'end', face: F(l) }) + pink(x + 90, 348, c < .012 ? ['C 0.00, grey', 'C 0.00，灰'][l] : 'C ' + f2(c), { a: 'middle', face: F(l) }); };
  return fig(480, 372, half(24, ['The painter’s circle', '画家的色环'][l], rybHue, D.a, rybHue(D.a + 180), D.p) + half(276, ['The measured circle', '测量得到的色环'][l], d => mod(d + 28), mod(D.h - 28), mod(D.h + 180), D.q)); };

/* ---------- 8 twelve cups, shuffled and sorted ---------- four hues in three lightnesses */
const CUPH = [28, 85, 155, 250], CUPL = [[.82, .075], [.63, .11], [.42, .085]], MESS = [7, 0, 9, 6, 2, 11, 4, 1, 10, 5, 3, 8];
const shelf = (l, order, o = {}) => fig(480, 378, [0, 1, 2].map(r => [0, 1, 2, 3].map(c => { const k = order[r * 4 + c], j = k % 4, i = Math.floor(k / 4); return pot('cup', 78 + c * 105, 108 + r * 114, 72, ok(CUPL[i][0], CUPL[i][1], CUPH[j]), { ear: 1 }); }).join('') + K.r(24, 108 + r * 114, 432, 6, ok(.55, .05, 60))).join('') + (o.over || '') + (o.cap ? n12(24, 366, o.cap[l], { size: 12, fill: MUTE, face: F(l) }) : ''));
const SORTED = Array.from({ length: 12 }, (_, i) => i);

/* ---------- 9 the three instruments ---------- */
const judge = mode => l => { const p = pal('comp', 62), q = poster(l, p), S = share(), head = (t, s) => K.t(300, 42, t[l], { size: 18, w: 700, face: F(l, 'slab'), fill: INK, track: 0 }) + pink(300, 350, s[0][l], { face: F(l) }) + pink(300, 367, s[1][l], { face: F(l) });
  if (mode === 'hue') return beside(q, head(['Hues', '色相'], [['two directions:', '两个方向：'], ['62° and 242°', '62° 和 242°']]) + circle(380, 174, 50, p, { ticks: 1 }));
  if (mode === 'light') return beside(q, head(['Lightness', '明度'], [['five steps, none', '五级台阶，'], ['closer than 0.12', '间隔不小于0.12']]) + ladder(330, 72, 246, p, { names: l }));
  if (mode === 'grey') { const g = grey(q), gp = Object.fromEntries(Object.entries(p).map(([k, v]) => [k, /^#/.test(v) ? greyOf(v) : v])); return beside(g, head(['Grey test', '灰度测试'], [['every part can', '每个部分'], ['still be told apart', '仍然分得清']]) + ladder(330, 72, 246, gp, { names: l })); }
  return beside(q, head(['Areas', '面积'], [['wall and table lead,', '墙和桌占主导，'], ['the jug is the accent', '壶是强调色']]) + ['w', 't', 'v', 'c', 'b'].map((k, i) => { const y = 72 + i * 48; return n12(300, y + 6, PN[k][l], { face: F(l) }) + n12(456, y + 6, S[k] + '%', { w: 600, a: 'end' }) + K.r(300, y + 12, Math.max(3, 156 * S[k] / 60), 15, p[k], k === 'w' ? { stroke: RULE, sw: .8 } : {}); }).join('')); };

/* ---------- 10 discord ---------- the same four hues; only the lightness of yellow and violet changes places */
const DIS = { nat: { w: [.91, .1, 92], b: [.78, .13, 62], c: [.6, .19, 28], v: [.42, .12, 318], t: [.33, .1, 318], ink: [.24, .07, 318] }, rev: { w: [.82, .1, 318], b: [.8, .09, 350], c: [.6, .19, 28], v: [.5, .1, 92], t: [.36, .07, 92], ink: [.24, .05, 70] } };
const dis = k => Object.fromEntries(Object.entries(DIS[k]).map(([r, v]) => [r, ok(...v)]));
const discord = k => l => { const p = dis(k), Y = L => 60 + 246 * (1 - (L - .2) / .8), y = Y(k === 'nat' ? .91 : .5), v = Y(k === 'nat' ? .42 : .82), row = (yy, c, n, L) => K.r(336, yy - 9, 48, 18, c) + n12(390, yy + 4, n + ' ' + f2(L), { face: F(l) }); return beside(poster(l, p), K.l(330, Y(1), 330, Y(.2), INK, .8) + [1, .8, .6, .4, .2].map(L => K.l(326, Y(L), 330, Y(L), INK, .8) + n12(322, Y(L) + 4, L === 1 ? '1' : '.' + L * 10, { size: 10.5, fill: MUTE, a: 'end' })).join('') +
  row(y, k === 'nat' ? p.w : p.v, ['yellow', '黄'][l], k === 'nat' ? .91 : .5) + row(v, k === 'nat' ? p.v : p.w, ['violet', '紫'][l], k === 'nat' ? .42 : .82) + pink(300, 342, (k === 'nat' ? ['yellow is lighter:', '黄比紫亮：'] : ['violet is lighter:', '紫比黄亮：'])[l], { face: F(l) }) + pink(300, 359, (k === 'nat' ? ['as nature has it', '符合自然次序'] : ['turned over', '次序颠倒'])[l], { face: F(l) })); };
/* ---------- 11 one pigment, five strengths ---------- a dish 312 across: cobalt blue on white, thinned in steps */
const CO = [[.34, .13], [.47, .15], [.6, .125], [.73, .08], [.86, .04]].map(([L, C]) => ok(L, C, 264)), GLAZE = ok(.965, .008, 240);
const dish = (cx, cy) => { const petal = Array.from({ length: 24 }, (_, i) => K.g(K.p('M-15 -122C-15 -136 -7 -144 0 -149C7 -144 15 -136 15 -122Z', i % 2 ? CO[3] : CO[2]) + K.p('M-7 -122C-7 -131 -3 -136 0 -139C3 -136 7 -131 7 -122Z', GLAZE), { rot: i * 15 || .001 })).join('');
  const pine = (x, y, s) => K.g(K.r(-1, -4, 2, 10, CO[0]) + [0, 1, 2].map(i => K.poly([[-9 + i * 2, -4 - i * 8], [9 - i * 2, -4 - i * 8], [0, -17 - i * 8]], CO[0])).join(''), { x, y, s });
  const land = K.r(-112, -112, 224, 224, GLAZE) + K.c(46, -56, 15, CO[4]) + K.p('M-112 -8C-90 -20 -76 -52 -58 -56C-42 -58 -34 -30 -16 -24C2 -18 12 -38 28 -36C48 -34 66 -10 112 -12V40H-112Z', CO[4]) + K.p('M-112 14C-86 10 -70 -20 -50 -22C-28 -24 -14 8 10 8C36 8 54 -14 76 -12C92 -10 102 0 112 4V50H-112Z', CO[3]) + K.p('M-112 44C-84 40 -64 16 -40 16C-16 16 -6 36 20 38C44 40 70 26 112 30V70H-112Z', CO[2]) + K.r(-112, 56, 224, 60, GLAZE) +
    [66, 74, 82, 90].map((y, i) => K.l(-62 + i * 9, y, -10 + i * 6, y, CO[3], 1.6, { cap: 'round' }) + K.l(16 - i * 4, y + 3, 64 - i * 12, y + 3, CO[4], 1.6, { cap: 'round' })).join('') + K.p('M-112 70C-86 56 -62 58 -48 72C-40 80 -52 96 -70 112H-112Z', CO[1]) + pine(-72, 62, 1.15) + pine(-56, 70, .85) + K.p('M22 62C32 68 46 68 56 62C52 71 26 71 22 62Z', CO[0]) + K.l(38, 63, 38, 42, CO[0], 1.4) + K.poly([[40, 43], [40, 60], [54, 60]], CO[1]);
  return K.g(K.c(0, 0, 156, GLAZE, { style: 'filter:drop-shadow(0 3px 7px rgba(40,30,20,.28))' }) + K.c(0, 0, 153, 'none', { stroke: CO[0], sw: 2.4 }) + petal + K.c(0, 0, 119, 'none', { stroke: CO[1], sw: 3 }) + K.c(0, 0, 112, 'none', { stroke: CO[0], sw: 1.2 }) + cutTo(Array.from({ length: 72 }, (_, i) => at(0, 0, 110, i * 5)), land), { x: cx, y: cy }); };
const cobalt = l => fig(480, 372, dish(186, 186) + K.t(372, 48, ['One hue', '一种色相'][l], { size: 18, w: 700, face: F(l, 'slab'), fill: INK, track: 0 }) + pink(372, 68, 'h 264') + CO.map((c, i) => K.r(372, 90 + i * 51, 84, 30, c) + n12(372, 133 + i * 51, 'L ' + f2(lch(c)[0]), { size: 10.5, fill: MUTE })).join(''));

/* ---------- 12 a quiet still life ---------- every colour below C .05, neighbours close in lightness; each pot turns from .025 lighter to .075 darker */
const QUIET = { wall: ok(.83, .018, 85), table: ok(.74, .028, 70), a: ok(.92, .014, 90), b: ok(.68, .045, 45), c: ok(.78, .035, 220), d: ok(.86, .04, 80), e: ok(.6, .03, 300) };
const calm = (kind, cx, base, h, c, o = {}) => { const P = outline(kind, cx, base, h); const [L, C, hh] = lch(c); return pot(kind, cx, base, h, c, o) + K.poly(P, K.grad(ok(Math.min(.97, L + .025), C, hh), ok(L - .075, C, hh), { angle: 0, mid: c })) + mouth(kind, cx, base, h, c); };
const box = (x, base, w, h, c) => K.r(x, base - h, w, h, c) + K.r(x + w * .66, base - h, w * .34, h, dark(c, .045));
const still = () => K.sheet(24, 24, 432, 300, K.r(0, 186, 432, 114, QUIET.table) + K.p('M96 236C140 246 330 246 392 232L330 226H110Z', dark(QUIET.table, .06)) + calm('bottle', 178, 226, 176, QUIET.a) + calm('jar', 246, 230, 118, QUIET.e) + box(272, 232, 48, 92, QUIET.d) + calm('jug', 132, 236, 96, QUIET.b) + calm('cup', 206, 240, 52, QUIET.c) + box(228, 242, 54, 34, QUIET.a), { bg: QUIET.wall });
const quiet = l => fig(480, 384, still() + [QUIET.wall, QUIET.table, QUIET.a, QUIET.b, QUIET.c, QUIET.d, QUIET.e].map((c, i) => K.r(24 + i * 30, 342, 24, 24, c)).join('') + n12(456, 352, ['strongest chroma', '最高彩度'][l], { a: 'end', fill: MUTE, face: F(l) }) + pink(456, 368, 'C 0.05', { a: 'end' }));

/* ---------- 13 a triad at full strength, and one that has a leader ---------- hue and lightness are the same in both */
const TRI = 95;
const triad = loud => pal('triad', TRI, loud ? { lad: { w: [.9, .185], b: [.75, .135], c: [.62, .26], v: [.5, .1], t: [.36, .08], ink: [.24, .04] } } : {});

/* ---------- 14 the whole reading ---------- */
const reading = l => { const p = pal('split', 28), S = share(), cap = (x, y, t, s) => n12(x, y, t[l], { w: 700, face: F(l) }) + pink(x, y + 16, s[l], { face: F(l) }); return fig(480, 384, sheet(poster(l, p), 24, 24, .64) + circle(300, 108, 60, p) + ladder(402, 48, 120, p, { w: 48 }) + bar(240, 216, 216, 36, p, S) + cap(24, 312, ['1  Hues', '1  色相'], ['How many directions?', '有几个方向？']) + cap(174, 312, ['2  Lightness', '2  明度'], ['Is there a ladder?', '有没有台阶？']) + cap(324, 312, ['3  Areas', '3  面积'], ['Does one lead?', '有没有主角？']) + K.l(24, 288, 456, 288, RULE, .8) + n12(24, 360, ['Then take the colour away and look again.', '最后去掉颜色，再看一次。'][l], { fill: MUTE, face: F(l) })); };

/* ---------- small pieces for the questions ---------- */
const POTSAME = { ...LAD, b: [.62, .1], v: [.62, .095] }, plain = p => l => only(poster(l, p));
const which = (name, h, proof) => l => { const p = pal(name, h); return fig(480, 336, sheet(poster(l, p), 24, 24, .72) + circle(366, 168, 72, p, { ticks: 1, spokes: proof })); };
const five = (cols, proof) => l => fig(480, 252, cols.map((c, i) => { const x = 24 + i * 88.5, hex = ok(...c); return tile(x, 24, hex, 78, 108) + K.r(x, 144, 78, 30, greyOf(hex)) + (proof ? [`L ${f2(lch(hex)[0])}`, `C ${f2(lch(hex)[1])}`, `h ${c[2]}`].map((s, j) => pink(x, 192 + j * 16, s)).join('') : ''); }).join('') + (proof ? '' : n12(24, 198, ['Below each tile: the same colour without its hue.', '每块釉片下面：去掉色相后的同一种颜色。'][l], { fill: MUTE, face: F(l) })));
const spots = [['A', 148], ['B', 208], ['C', 262], ['D', 312]], opposite = proof => l => { const cx = 240, cy = 180, R = 132, q = h => at(cx, cy, R - 38, h - 28), [rx, ry] = q(28); return fig(480, 360, ring(cx, cy, R, 16, d => ok(.7, .12, mod(d + 28))) + (proof ? K.l(rx, ry, ...q(208), NOTE, 1.4) : '') + K.c(cx, cy, 2.4, INK) + K.c(rx, ry, 17, ok(.62, .2, 28), { stroke: '#FFFFFF', sw: 2 }) + spots.map(([n, h]) => { const [x, y] = q(h); return K.c(x, y, 17, ok(.62, .13, h), { stroke: '#FFFFFF', sw: 2 }) + K.t(x, y + 6, n + '', { size: 18, w: 700, a: 'middle', fill: '#FFFFFF', track: 0 }); }).join('') + (proof ? pink(cx + 10, cy - 6, '180°') : '')); };
const pairOf = (a, b, g) => l => { const m = p => g ? grey(poster(l, p)) : poster(l, p); return fig(480, 336, sheet(m(a), 24, 24, .7) + sheet(m(b), 246, 24, .7)); };
const FOURN = ['near', 'comp', 'triad', 'four'], COLN = [['First', '第一列'], ['Second', '第二列'], ['Third', '第三列'], ['Fourth', '第四列']];

LS.add({ id: 'harmony', n: ['Harmony schemes and why they work', '配色方案，以及它们为什么成立'], pic: 'tune',
  sum: ['Angles on the hue circle give you candidates. Order in lightness, chroma and area makes them a harmony.', '色相环上的角度只给出候选的颜色。明度、彩度和面积上的秩序，才让它们和谐。'],
  plates: [
    { id: 'idea', k: 'idea', h: ['Harmony is order you can see', '和谐是看得见的秩序'],
      p: [['Colours are in harmony when the eye can find a relation between them. It is not a matter of pretty colours: any hue can belong or not belong, depending on its neighbours.', '当眼睛能在几种颜色之间找到关系，它们就是和谐的。这与颜色本身漂亮不漂亮无关：任何色相都可能合群或不合群，取决于它的邻居。'],
        ['These two posters use the same three hues at the same chroma. On the left every colour is about equally light, so the pots, the wall and the table press forward together. On the right each has its own step of lightness: a pale wall, a dark table, the pots in between.', '这两张海报用的是同样三种色相，彩度也相同。左边所有颜色差不多一样亮，陶器、墙和桌子挤在一起往前涌。右边每样东西各占一级明度：墙浅，桌深，陶器在中间。'],
        ['So a harmony has two parts: which hues you choose, and how you order them. Most lessons stop at the first. The second does more of the work.', '所以和谐有两部分：选哪些色相，以及怎样安排它们。多数教程只讲到第一部分，而第二部分起的作用更大。']],
      fig: { k: 'duo', bad: l => only(poster(l, flat())), good: l => only(poster(l, good())) } },
    { id: 'near', k: 'how', h: ['Schemes that stay close', '靠近的方案'],
      p: [['A scheme names hues by their angle from a first hue, on a circle of 360°. Three schemes hardly leave home.', '配色方案用角度来指定色相：在360°的色相环上，从第一种色相量起。有三种方案几乎不离开原地。'],
        ['Monochrome stays at 0° and lets lightness do everything. Analogous takes the neighbours, up to about 30° on each side. Neutral and accent drains the chroma from all parts but one, so a single strong colour has the sheet to itself.', '单色停在0°，一切交给明度。邻近色取两侧的邻居，各不超过约30°。中性色加强调色把其余部分的彩度都抽掉，只留一种强烈的颜色独占画面。'],
        ['They are calm and hard to spoil. Their danger is dullness, so give them wide steps of lightness.', '它们安静，也不容易出错。危险在于沉闷，所以明度的台阶要拉大。']],
      fig: { k: 'flip', states: ['mono', 'near', 'neutral'].map(k => ({ n: NAMES[k], key: k, svg: scheme(k, 28) })) } },
    { id: 'far', k: 'how', h: ['Schemes that reach across', '跨越圆环的方案'],
      p: [['Complementary: two hues at 180°, the widest step there is. Split complementary: 150° and 210°, the two neighbours of the opposite, so the pull stays but the edge is softer. Triadic: three hues at 120°. Tetradic: four hues at 90°.', '互补色：两种色相相隔180°，这是最大的距离。分裂互补色：取对面色相的两个邻居，150°和210°，拉力还在，边缘更柔和。三角色：三种色相各隔120°。四角色：四种色相各隔90°。'],
        ['The more corners, the more colours ask to lead. That is why the dots in the circle do not sit at one distance from the centre: the jug is far out and vivid, and the others stay nearer in.', '角越多，想当主角的颜色就越多。所以圆环里的点到中心的距离并不相同：壶在外侧，比较鲜艳，其他颜色靠里。']],
      fig: { k: 'flip', states: ['comp', 'split', 'triad', 'four'].map(k => ({ n: NAMES[k], key: k, svg: scheme(k, 60) })) } },
    { id: 'turn', k: 'how', h: ['Turn the circle, keep the ladder', '转动圆环，保留台阶'],
      p: [['Drag the slider. A split complementary scheme turns around the whole circle and repaints the poster. Pink and blue, sand and violet, mint and red: the mood changes completely, and at no point does the poster fall apart.', '拖动滑块。一组分裂互补色绕圆环转一整圈，海报随之重新上色。粉与蓝、沙与紫、薄荷与红：气氛完全变了，海报却始终没有散架。'],
        ['Look at the small grey copy. It barely moves. The lightness of each part was fixed first: 0.90, 0.75, 0.62, 0.50 and 0.36. The hue is painted over that skeleton, and any hue will do.', '看那张灰色小图，它几乎没有变化。每个部分的明度早已定好：0.90、0.75、0.62、0.50、0.36。色相只是涂在这副骨架上，换哪种都行。']],
      fig: { k: 'slide', min: 0, max: 355, step: 5, start: 60, label: ['First hue of the scheme', '方案的第一种色相'], svg: (v, l) => turn(v, l), unit: v => v + '°', read: (v, l) => [`Mostly ${hname(v, 0)}, with a jug in ${hname(v + 210, 0)}.`, `以${hname(v, 1)}为主，壶是${hname(v + 210, 1)}色。`][l] } },
    { id: 'common', k: 'how', h: ['Something in common', '找一个共同点'],
      p: [['A potter fires small test tiles to compare glazes. Four rows hang here. In each of the first three, one of the numbers is held still and the others are free.', '陶艺师会烧制小试片来比较釉色。这里挂着四排。前三排各有一个数值保持不变，其余自由变化。'],
        ['Shared hue reads as one material in different light. Shared chroma reads as one climate: five hues, all equally muted. Shared lightness reads as one level: nothing jumps forward, which suits a map or the bars of a chart.', '色相相同，像同一种材料处在不同光线下。彩度相同，像同一种气候：五种色相，一样低调。明度相同，像站在同一层上：没有谁跳出来，适合地图或图表。'],
        ['The last row shares nothing. Each tile is fine alone, and together they are a heap. When a palette feels random, hold one number still.', '最后一排没有任何共同点。单看每块都不错，放在一起却是一堆杂物。配色显得杂乱时，就让一个数值固定下来。']],
      fig: { k: 'svg', svg: tiles } },
    { id: 'area', k: 'how', h: ['Unequal shares', '份额要不相等'],
      p: [['A jar is dipped upside down in glaze. The wall takes 60 percent of the sheet and the jar 40. How far should the glaze run?', '把一只罐子倒过来浸进釉里。墙占画面的60%，罐子占40%。釉应该盖到哪里？'],
        ['At 10 percent there are three clear ranks: 60 leads, 30 supports, 10 calls. Decorators know this as the 60, 30, 10 rule. Push the slider to 20, and clay and glaze are equal: now they argue. Beyond that the glaze is simply the new main colour of the jar.', '占10%时有三个清楚的等级：60主导，30支持，10呼唤。装饰行业称之为60、30、10法则。把滑块推到20，陶土与釉相等，两者就争执起来。再往上，釉干脆成了罐子的主色。'],
        ['The numbers are a guide, not a law. What matters is that no two shares are equal. The more vivid a colour is, the less of it you need.', '这些数字是参考，不是定律。关键是任何两份都不要相等。颜色越鲜艳，需要的面积就越小。']],
      fig: { k: 'slide', min: 2, max: 36, step: 1, start: 20, label: ['Share of the glaze', '釉所占的面积'], svg: (v, l) => jarFig(v, l), unit: v => v + '%', read: (v, l) => v < 6 ? ['A rim of colour: an accent, but a thin one.', '只有一圈颜色：是强调，但偏弱。'][l] : v <= 13 ? [true, ['Three ranks: one leads, one supports, one calls.', '三个等级：一个主导，一个支持，一个呼唤。'][l]] : v < 17 ? ['The accent is growing into a rival.', '强调色正在变成对手。'][l] : v <= 23 ? [false, ['Clay and glaze are nearly equal: neither leads.', '陶土与釉几乎相等：谁也不领头。'][l]] : ['The ranks have changed places: now the clay is the accent.', '等级互换了：现在陶土成了强调色。'][l] } },
    { id: 'wheels', k: 'why', h: ['Which colour is opposite?', '对面到底是哪种颜色？'],
      p: [['Books disagree about complements, because they use different circles. The painter’s circle puts red, yellow and blue at equal distances. Its opposites are red and green, yellow and violet, blue and orange.', '各种书对补色的说法不同，因为它们用的圆环不同。画家的色环把红、黄、蓝等距摆放，对面的颜色是红与绿、黄与紫、蓝与橙。'],
        ['The measured circle (here OKLCH) is built from how people judge colours. Opposite red stands a blue green, opposite yellow a violet blue, opposite blue an amber.', '测量得到的色环（这里是 OKLCH）根据人对颜色的判断建立。红的对面是青，黄的对面是蓝紫，蓝的对面是琥珀黄。'],
        ['The test is the mixture. True opposites of equal chroma cancel to a plain grey. The painter’s pairs leave a tint behind. They still look good together: the scheme needs a wide angle, not a perfect one.', '检验方法是混合。彩度相等的真正补色会抵消成纯灰，画家的配对会留下一点色彩。它们放在一起仍然好看：方案需要的是大角度，而不是精确的角度。']],
      src: ['The painter’s circle here follows Johannes Itten, The Art of Color, 1961. The measured one is the OKLCH hue circle.', '画家的色环参照约翰内斯·伊顿《色彩艺术》，1961年。测量得到的色环是 OKLCH 的色相环。'], fig: { k: 'flip', states: ['red', 'yellow', 'blue'].map(k => ({ n: [PAIR[k].n[0][0].toUpperCase() + PAIR[k].n[0].slice(1), PAIR[k].n[1] + '色'], key: k, svg: two(k) })) } },
    { id: 'why', k: 'why', h: ['Why order pleases', '秩序为什么让人舒服'],
      p: [['Twelve cups in twelve colours. Shuffled, they are twelve separate facts. Sort them and nothing is added, yet the shelf falls into place: hue changes from left to right, lightness from top to bottom.', '十二只杯子，十二种颜色。打乱时，它们是十二件互不相干的事。排好之后什么也没有增加，架子却一下子顺了：色相从左到右变，明度从上到下变。'],
        ['The eye groups what is alike and follows a difference that changes in even steps. Once it finds the rule it can guess the next cup, and that ease is what we feel as harmony.', '眼睛会把相似的东西归为一组，也会跟随均匀变化的差别。一旦找到规律，它就能猜出下一只杯子。这种轻松，就是我们感到的和谐。'],
        ['Contrast pleases for another reason. After looking at one hue the eye tires of it and turns towards its opposite, so a touch of the opposite feels like rest. In 1839 the chemist Michel Eugène Chevreul already sorted harmonies into these two families: likeness and contrast.', '对比令人舒服则另有原因。眼睛看久了一种色相会疲劳，并偏向它的对面，所以一点相反的颜色像是休息。1839年，化学家米歇尔·欧仁·谢弗勒尔就已把和谐分成这两大类：相似与对比。']],
      src: ['The two families are from M. E. Chevreul, De la loi du contraste simultané des couleurs, Paris, 1839.', '两大类的划分出自谢弗勒尔《论色彩的同时对比规律》，巴黎，1839年。'], fig: { k: 'flip', states: [{ n: ['Shuffled', '打乱'], key: 'mess', svg: l => shelf(l, MESS, { cap: ['Twelve colours in no order.', '十二种颜色，没有次序。'] }) }, { n: ['Sorted', '排好'], key: 'sorted', svg: l => shelf(l, SORTED, { cap: ['The same twelve: one hue to a column, one lightness to a row.', '同样十二种：每列一种色相，每排一级明度。'] }) }] } },
    { id: 'judge', k: 'measure', h: ['Four readings of a palette', '给配色做四次测量'],
      p: [['Pick the colours of a design with an eyedropper and convert them to OKLCH. Then take four readings.', '用吸管工具取出一件设计的颜色，换算成 OKLCH，然后测量四次。']],
      list: [['Hues: plot the angles. Two or three directions make a scheme. Dots all round the circle make a crowd.', '色相：标出角度。两三个方向是一种方案，圆环上到处是点就成了人群。'], ['Lightness: stack the L values. Parts that must be told apart need a step of about 0.1 or more.', '明度：把 L 值叠成梯子。需要分清的部分，至少相差约0.1。'], ['Areas: estimate each share. One colour should clearly lead.', '面积：估计每种颜色的份额。应该有一种明显领头。'], ['Grey test: remove the hue. If the parts are still clear, the order is real, and it also holds for a reader who cannot tell red from green.', '灰度测试：去掉色相。各部分仍然清楚，说明秩序是真的，分不清红绿的读者也能看懂。']],
      fig: { k: 'flip', states: [{ n: ['Hues', '色相'], key: 'hue', svg: judge('hue') }, { n: ['Lightness', '明度'], key: 'light', svg: judge('light') }, { n: ['Areas', '面积'], key: 'area', svg: judge('area') }, { n: ['Grey test', '灰度测试'], key: 'grey', svg: judge('grey') }] } },
    { id: 'discord', k: 'break', h: ['Discord on purpose', '故意的不和谐'],
      p: [['At full strength yellow is the lightest hue and violet the darkest. When a palette keeps that order, light yellows and deep violets, it looks natural, as in sunlight and shadow. The physicist Ogden Rood described this in 1879.', '在最鲜艳的状态下，黄色是最亮的色相，紫色是最暗的。配色若保持这个次序，黄浅紫深，看起来就很自然，像阳光与阴影。物理学家奥格登·鲁德在1879年描述过这一点。'],
        ['Turn it over, with pale violet and dark mustard, and the sheet becomes sour and strange. This is discord, and designers use it when a thing must not look like everybody else’s: fashion, music, a gallery.', '把次序颠倒过来，用浅紫配深芥末黄，画面就变得酸涩而奇怪。这就是不和谐。当一样东西不该看起来和别人一样时，设计师会用它：时装、音乐、画廊。'],
        ['It works because everything else stays in order. The ladder still has clear steps, and one colour still leads.', '它能成立，是因为其余一切仍有秩序：明度的台阶依然清楚，仍然有一种颜色领头。']],
      src: ['The natural order of hues is from Ogden N. Rood, Modern Chromatics, New York, 1879.', '色相的自然次序出自奥格登·鲁德《现代色彩学》，纽约，1879年。'], fig: { k: 'flip', states: [{ n: ['Natural order', '自然次序'], key: 'nat', svg: discord('nat') }, { n: ['Turned over', '次序颠倒'], key: 'rev', svg: discord('rev') }] } },
    { id: 'cobalt', k: 'real', h: ['One hue for centuries', '一种色相，用了几百年'],
      p: [['Blue and white porcelain from Jingdezhen, made in quantity since the fourteenth century, is the most famous monochrome palette in the world. There is one pigment, cobalt, under a clear glaze.', '景德镇的青花瓷从十四世纪起大量生产，是世界上最有名的单色配色。颜料只有一种：钴蓝，盖在透明的釉下面。'],
        ['The painters thinned it with water into several strengths. In this dish the far hills are the weakest wash, and the trees on the near shore the strongest. Five steps of lightness do the work of five hues: they give depth, order and an accent.', '画工用水把它调成几种浓淡。这只盘子里，远山是最淡的一层，近岸的树最浓。五级明度做了五种色相的工作：有纵深，有次序，也有重点。'],
        ['The white counts too. It covers more than half of the dish and leads.', '白色也算在内。它占了盘面的一大半，是主角。']],
      src: ['The dish is the game’s own drawing, in the manner of blue and white porcelain.', '盘子为游戏自绘，仅采用青花瓷的手法。'], fig: { k: 'svg', svg: cobalt } },
    { id: 'quiet', k: 'real', h: ['Harmony by restraint', '克制带来的和谐'],
      p: [['Giorgio Morandi (1890 to 1964) painted the same bottles, jars and boxes in Bologna for decades. His mature still lifes hold many hues, a rose, a grey blue, a violet, and none of them raises its voice.', '乔治·莫兰迪（1890年至1964年）在博洛尼亚几十年如一日地画同样的瓶子、罐子和盒子。他成熟期的静物里有许多色相：玫瑰色、灰蓝、紫色，但没有一种高声说话。'],
        ['The common element is low chroma. In this picture no colour goes above C 0.05, so hues from all around the circle live together without a scheme. The lightness steps are small as well, which is why the group looks quiet.', '共同点是低彩度。这幅图里没有一种颜色的彩度超过0.05，所以来自圆环各处的色相无须方案也能共处。明度的台阶也很小，因此整组显得安静。'],
        ['Brands borrow this for paint, ceramics and cosmetics. The price is weak signals: a button in such a palette would not be found.', '涂料、陶瓷和化妆品品牌常借用这种做法。代价是信号微弱：这样的配色里，按钮会没人找得到。']],
      src: ['After the still lifes of Giorgio Morandi, Bologna. The picture is the game’s own, in that manner.', '参照乔治·莫兰迪的静物画，博洛尼亚。图为游戏自绘，仅采用其手法。'], fig: { k: 'svg', svg: quiet } },
    { id: 'tame', k: 'miss', h: ['A right scheme, played too loud', '方案没错，声音太大'],
      p: [['Both posters are triads with the same three angles and the same lightness. On the left yellow, magenta and cyan all run at full chroma, and the sheet looks like a toy shop. On the right the wall has given up most of its chroma, and the jug can lead.', '两张海报都是三角色，三个角度相同，明度也相同。左边的黄、品红和青都开到最大彩度，看起来像玩具店。右边的墙让出了大部分彩度，壶才能领头。']],
      list: [['All hues at full chroma. Keep one vivid and quiet the rest.', '所有色相都开到最鲜艳。留一种鲜艳，其余调低。'], ['Two vivid complements in equal areas: their shared edge flickers.', '两种鲜艳的补色面积相等：交界处会闪动。'], ['Trusting the angle and forgetting the ladder.', '只相信角度，忘了明度的台阶。'], ['Adding a fifth hue to repair a palette of four. Take one away instead.', '四种颜色不好看，就加第五种来补救。应该拿掉一种。']],
      fig: { k: 'duo', bad: l => only(poster(l, triad(1))), good: l => only(poster(l, triad(0))) } },
    { id: 'look', k: 'look', h: ['What to look for', '测验时看什么'],
      p: [['In the test you will name schemes from their dots on the circle, find what a row of colours has in common, and say which palette will hold together.', '测验会让你根据圆环上的点说出方案，找出一排颜色的共同点，并判断哪组配色站得住。']],
      list: [['Read the angles first: 30, 90, 120, 150 or 180.', '先读角度：30、90、120、150，还是180。'], ['Then ignore the hue. Are there clear steps of lightness?', '再忽略色相。明度有没有清楚的台阶？'], ['Which colour is the most vivid? It should be the one with a small area.', '哪种颜色最鲜艳？它的面积应该较小。'], ['If something looks strange, ask whether the rest is in order. If so, it is meant.', '如果有什么看着奇怪，就问其余部分有没有秩序。有，那就是故意的。']],
      fig: { k: 'svg', svg: reading } }
  ],
  cards: [
    { id: 'c1', at: 'far', make: R => { const a = Math.floor(R() * 4), k = FOURN[a], h = Math.round(R() * 35) * 10; return { q: ['The dots show the hues of this poster. Which scheme is it?', '圆点标出了这张海报的色相。这是哪种方案？'], fig: which(k, h, false), after: which(k, h, true), opts: FOURN.map(n => NAMES[n]), a,
      why: [['All hues stand within about 30° of the first one, so the dots form one cluster.', '所有色相都在第一种的约30°以内，圆点聚成一簇。'], ['Two directions, exactly opposite each other: 180°.', '两个方向，正好相对：180°。'], ['Three directions at equal angles of 120°.', '三个方向，角度相等，各隔120°。'], ['Four directions, a quarter turn apart: 90°.', '四个方向，各隔四分之一圈：90°。']][a] }; } },
    { id: 'c2', at: 'judge', q: ['The poster will be printed in black only. In which version can every pot still be told apart?', '海报只用黑色印刷。哪个版本里的每件陶器仍然分得清？'], a: 2, pics: [plain(pal('split', 28, { lad: POTSAME })), plain({ ...pal('split', 28, { lad: FLAT }), on: INK }), plain(pal('split', 28))],
      why: ['Hue is lost in black ink and only lightness is left. Here bottle, jug and bowl stand at 0.50, 0.62 and 0.75. In the other two the pots share almost one lightness and would melt into each other.', '黑色油墨会丢掉色相，只剩下明度。这里瓶、壶、碗分别是0.50、0.62和0.75。另外两张里，陶器的明度几乎相同，会融成一团。'] },
    { id: 'c3', at: 'area', q: ['Which jar gives three clear ranks: one colour leads, one supports, one calls?', '哪只罐子有三个清楚的等级：一种颜色主导，一种支持，一种呼唤？'], a: 0, pics: [10, 20, 0].map(v => l => only(jarSheet(v, l))),
      why: ['Wall 60, clay 30, glaze 10: every share is clearly different, and the most vivid colour is the smallest. At 20 to 20 clay and glaze compete. Without glaze there are only two ranks, and nothing calls.', '墙60，陶土30，釉10：每份都明显不同，最鲜艳的颜色最少。20比20时，陶土与釉互相竞争。没有釉时只剩两个等级，没有谁来呼唤。'] },
    { id: 'c4', at: 'tame', q: ['The three hues must stay. What would calm this poster most?', '三种色相都必须保留。怎样做最能让这张海报安静下来？'], fig: l => only(poster(l, triad(1))), after: l => only(poster(l, triad(0))), a: 1,
      opts: [['Make all three hues lighter by the same amount', '把三种色相同等地调亮'], ['Lower the chroma of the wall and leave the jug vivid', '降低墙的彩度，让壶保持鲜艳'], ['Add a fourth hue between two of them', '在其中两种之间再加一种色相']],
      why: ['The largest area is also shouting. Once the wall is quiet, one vivid colour is left on a small area, and it leads.', '面积最大的部分也在喊叫。墙安静下来之后，只剩一种鲜艳的颜色占着小面积，它就成了主角。'], wrong: [['Then they are equally loud at another level.', '那只是在另一个亮度上一样吵。'], null, ['One more voice does not make a room quieter.', '多一个声音不会让房间更安静。']] },
    { id: 'c5', at: 'common', make: R => { const a = Math.floor(R() * 3), h = Math.round(R() * 35) * 10, hs = [0, 80, 150, 215, 290].map(d => (h + d) % 360), Ls = [.86, .56, .74, .42, .65], mild = [.03, .09, .05, .1, .07], cols = a === 0 ? [[.88, .03, h], [.6, .11, h], [.74, .07, h], [.36, .06, h], [.5, .1, h]] : a === 1 ? hs.map((x, i) => [Ls[i], .045, x]) : hs.map((x, i) => [.7, mild[i], x]);
      return { q: ['Five glaze tiles. What do they have in common?', '五块釉片。它们的共同点是什么？'], fig: five(cols, false), after: five(cols, true), opts: [['The same hue', '色相相同'], ['The same chroma', '彩度相同'], ['The same lightness', '明度相同']], a,
        why: [['One hue throughout. Lightness and chroma both change.', '从头到尾是同一种色相，明度和彩度都在变。'], ['The hues differ and the greys below differ, but all five are equally muted: C 0.05 or a little less.', '色相不同，下面的灰也不同，但五块一样低调：彩度约0.05。'], ['The greys below are all the same, so the lightness is equal. Hue and chroma are free.', '下面的灰完全一样，所以明度相等。色相和彩度是自由的。']][a] }; } },
    { id: 'c6', at: 'why', make: R => { const a = Math.floor(R() * 4), [r1, r2] = [[0, 1], [1, 2], [0, 2]][Math.floor(R() * 3)], o = [...SORTED], i = r1 * 4 + a, j = r2 * 4 + a; [o[i], o[j]] = [o[j], o[i]]; const rings = [r1, r2].map(r => K.r(78 + a * 105 - 39, 108 + r * 114 - 84, 90, 90, 'none', { stroke: NOTE, sw: 1.8, rx: 6 })).join('');
      return { q: ['Two cups on this shelf have changed places. In which column?', '架子上有两只杯子放错了位置。在哪一列？'], fig: l => shelf(l, o), after: l => shelf(l, o, { over: rings }), opts: COLN, a, why: ['Each row has one lightness and each column one hue. In this column the steps from light to dark are out of order, and the eye stumbles there.', '每排一级明度，每列一种色相。这一列由浅到深的次序乱了，眼睛就在那里绊了一下。'] }; } },
    { id: 'c7', at: 'wheels', q: ['This is the measured circle, with red at the top. Which dot is the complement of red?', '这是测量得到的色环，红在最上方。哪个点是红色的补色？'], fig: opposite(false), after: opposite(true), opts: ['A', 'B', 'C', 'D'].map(c => [c, c]), a: 1,
      why: ['A complement stands at 180°. Opposite red on this circle is a blue green, and equal parts of the two mix to grey.', '补色在180°处。这个圆环上红的对面是青，两者等量混合得到灰。'], wrong: [['Green is the answer of the painter’s circle. Here it stands 120° away.', '绿是画家色环的答案。在这里它只隔120°。'], null, null, null] },
    { id: 'c8', at: 'discord', q: ['A record label wants a poster with a deliberate discord. Which one has it?', '一家唱片公司想要一张故意不和谐的海报。是哪一张？'], a: 1, pics: [plain(dis('nat')), plain(dis('rev'))],
      why: ['Violet is pale and yellow is dark: the natural order of the two is turned over. The other keeps yellow light and violet deep, as in sun and shadow.', '紫浅而黄深：两者的自然次序颠倒了。另一张保持黄浅紫深，像阳光与阴影。'] },
    { id: 'c9', at: 'near', q: ['The client asks for a calm sheet with one loud point. Which one is it?', '客户想要一张安静的海报，只有一处响亮。是哪一张？'], a: 0, pics: [plain(pal('neutral', 28)), plain(pal('mono', 28, { k: .35 })), plain(triad(1))],
      why: ['Neutral and accent: everything has a chroma near 0 except the jug. One sheet has no loud point at all, and on the other the wall, the jug and the bowl are all loud.', '中性色加强调色：除了壶，一切彩度都接近0。有一张没有任何响亮的地方，另一张的墙、壶和碗全都响亮。'] },
    { id: 'c10', at: 'turn', q: ['From the left poster to the right one, what has changed?', '从左边的海报到右边的海报，改变了什么？'], fig: pairOf(pal('split', 28), pal('split', 160), false), after: pairOf(pal('split', 28), pal('split', 160), true), a: 2,
      opts: [['The areas of the colours', '各种颜色的面积'], ['The steps of lightness', '明度的台阶'], ['The hues of the parts', '各部分的色相']],
      why: ['Every hue moved by the same angle. Without hue the two sheets are almost the same picture: ladder and areas stayed where they were.', '每种色相都转了相同的角度。去掉色相后，两张几乎是同一幅画：明度的台阶和面积都没有动。'], wrong: [['Every shape has the same size in both.', '两张里每个形状都一样大。'], ['Take the colour away and the greys are the same.', '去掉颜色，灰度是一样的。'], null] }
  ] });
})(globalThis);
