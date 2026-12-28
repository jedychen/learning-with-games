/* Lesson: visual weight. The subject is a museum show about stones: pebbles are cut to an exact area, so that "same size" and "same weight" can be checked.
   Face: a humanist sans (hum), Chinese in hei. Sheet 300 by 400, margin 24. Type: 10.5, 18, 27 and 90 (Latin title) or 126 (Chinese title, two characters fill the measure of 252). */
(function (root) {
'use strict';
const G = root.GD || require('./core.js'), K = root.KIT || require('./kit.js'), LS = root.LESSONS || require('./lessons.js');
const LP = .958, LI = .24;   /* lightness of paper and ink: "darkness" in this lesson is the way from one to the other, 0 to 1 */
const PAPER = K.ok(LP, .009, 105), INK = K.ok(LI, .018, 165), RUST = K.ok(.54, .165, 38), SAND = K.ok(.8, .055, 82), MOSS = K.ok(.56, .05, 150), SLATE = K.ok(.42, .035, 235), NOTE = K.C.note;
const tone = d => K.ok(LP - (LP - LI) * d, .009 + .009 * d, 105 + 60 * d), F = l => l ? 'hei' : 'hum';
const t = (l, x, y, s, o = {}) => K.t(x, y, s, { face: F(l), fill: INK, track: o.size >= 60 ? (l ? 0 : -.025) : 0, ...o });

/* ---------- a stone: a smooth closed curve. Give it a box (w, h) or an exact area ---------- */
const curve = pts => { const n = pts.length, seg = []; for (let i = 0; i < n; i++) { const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n], d = pts[(i + 2) % n]; seg.push([b, [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], [c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6], c]); } return seg; };
const sample = seg => seg.flatMap(([a, b, c, d]) => Array.from({ length: 12 }, (_, i) => { const u = i / 12, v = 1 - u; return [0, 1].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]); }));
const areaOf = p => Math.abs(p.reduce((s, [x, y], i) => { const [x2, y2] = p[(i + 1) % p.length]; return s + x * y2 - x2 * y; }, 0)) / 2;
const shape = (seed, ratio, rough = .05) => { const R = G.rng(seed), n = 9; let pts = Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI + (R() - .5) * .22, c = Math.cos(a), s = Math.sin(a), e = 2.5, r = Math.pow(Math.pow(Math.abs(c), e) + Math.pow(Math.abs(s), e), -1 / e) * (1 + (R() - .5) * 2 * rough); return [r * c * ratio, r * s]; });
  const box = p => { const xs = p.map(q => q[0]), ys = p.map(q => q[1]); return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; }, [a, b, c, d] = box(sample(curve(pts))); return pts.map(([x, y]) => [(x - (a + b) / 2) / (b - a), (y - (c + d) / 2) / (d - c)]); };
const stone = (cx, cy, w, h, fill, o = {}) => { const seg = curve(shape(o.seed || 3, w / h, o.rough).map(([x, y]) => [cx + x * w, cy + y * h])), f = p => p.map(v => v.toFixed(1)).join(' ');
  return K.p('M' + f(seg[0][0]) + seg.map(s => 'C' + f(s[1]) + ' ' + f(s[2]) + ' ' + f(s[3])).join('') + 'Z', fill, { ...(o.edge ? { stroke: o.edge, sw: o.sw || 2 } : {}), rot: o.rot, cx, cy, op: o.op }); };
const stoneA = (cx, cy, area, ratio, fill, o = {}) => { const unit = areaOf(sample(curve(shape(o.seed || 3, ratio, o.rough)))), h = Math.sqrt(area / unit / ratio); return stone(cx, cy, h * ratio, h, fill, o); };

/* ---------- the poster ---------- */
const T = { t: ['Stone', '石头'], sub: [['Forty stones', 'from one beach'], ['来自同一片海滩', '的四十块石头']], date: ['4 May to 30 June', '5月4日至6月30日'], place: ['Harbour Museum', '海港博物馆'] };
const title = (l, o = {}) => l ? t(l, 22, 132, T.t[1], { size: 126, w: 600, ...o }) : t(l, 20, 90, T.t[0], { size: 90, w: 700, ...o });
const info = (l, o = {}) => [[T.sub[l][0], 400, 322], [T.sub[l][1], 400, 337], [T.date[l], 700, 361], [T.place[l], 400, 376]].map(([s, w, y]) => t(l, 24, y, s, { size: 10.5, w, ...o })).join('');
/* five stones: widths 132, 108, 84, 60, 36, each step 24; heights 48, 42, 36, 30, 24, each step 6 */
const CAIRN = [[132, 48, INK, 4], [108, 42, SLATE, 8], [84, 36, SAND, 12], [60, 30, MOSS, 5], [36, 24, RUST, 9]];
const LEAN = [0, -5, 4, -3, 2];
const cairn = (cx, y, o = {}) => { let yy = y; return (o.flip ? [...CAIRN].reverse() : CAIRN).map(([w, h, c, seed], i) => { const s = stone(cx + LEAN[i], yy - h / 2, w, h, c, { seed, edge: PAPER, sw: 1.6 }); yy -= h - 1.5; return s; }).join(''); };
const poster = (l, o = {}) => title(l, o.title) + cairn(l ? 206 : 206, 377, o) + info(l, o.info);
const sheetPic = (body, over = '', o = {}) => K.fig(336, 436, K.sheet(18, 18, 300, 400, body, { bg: o.bg || PAPER }) + over);
const plate = (body, over = '', h = 300) => K.fig(480, h + 60, K.sheet(30, 30, 420, h, body, { bg: PAPER }) + over);
const num = (x, y, n, r = 11) => K.c(x, y, r, NOTE) + K.t(x, y + r * .36, String(n), { size: r * 1.05, w: 700, fill: '#fff', a: 'middle', track: 0 });
const weights = l => sheetPic(K.g(poster(l), { op: .16 }), num(224, 284, 1, 54) + num(l ? 150 : 132, l ? 102 : 84, 2, 34) + num(72, 366, 3, 13));

/* ---------- size against darkness ---------- one weight, 4,000, in every position of the slider */
const W0 = 4000, trade = (v, l) => { const d = v / 100, a = W0 / d, k = [['area', '面积'], ['darkness', '深浅']], put = (x, area, dd, n) => t(l, x, 246, `${k[0][l]} ${Math.round(area).toLocaleString('en')}`, { size: 12, a: 'middle' }) + t(l, x, 264, `${k[1][l]} ${Math.round(dd * 100)}%`, { size: 12, a: 'middle', fill: K.C.mute });
  const h = r => Math.sqrt(r / 1.36 / .84);
  return plate(K.l(24, 210, 396, 210, INK, .8) + stoneA(102, 210 - h(W0) * .5, W0, 1.36, INK, { seed: 4 }) + stoneA(284, 210 - h(a) * .5, a, 1.36, tone(d), { seed: 8 }) + put(102, W0, 1) + put(284, a, d), '', 288); };

/* ---------- three stones of one lightness ---------- */
const HUE = [[K.ok(.57, .19, 30), ['Jasper', '碧玉'], ['red', '红']], [K.ok(.57, .13, 255), ['Sodalite', '方钠石'], ['blue', '蓝']], [K.ok(.57, .03, 150), ['Serpentine', '蛇纹石'], ['grey green', '灰绿']]];
const three = (l, grey) => sheetPic(t(l, 24, l ? 52 : 50, ['Three stones', '三块石头'][l], { size: 27, w: 700 }) + HUE.map(([c, n, h], i) => { const y = 126 + i * 90; return stoneA(84, y, 5600, 1.5, grey ? K.ok(.57, 0, 0) : c, { seed: 4 }) + K.l(174, y - 24, 276, y - 24, INK, .6) + t(l, 174, y - 2, n[l], { size: 18, w: 700 }) + t(l, 174, y + 16, grey ? ['the same grey', '同样的灰'][l] : h[l], { size: 12 }); }).join('') + t(l, 24, 376, ['Same area, same lightness', '面积相同，明度相同'][l], { size: 10.5 }));

/* ---------- the grey of text ---------- the same words in the same size, three greys. The last numbers are the share of ink, measured on the rendered picture (English, Chinese) */
const TXT = ['The tide sorts the beach by weight. Sand is carried far up the shore, gravel stops halfway, and the heavy stones stay where the waves break. Walk down to the water and every step is a little louder.', '潮水按重量给海滩分类。沙子被带到岸的高处，砾石停在半路，沉重的石头留在浪花破碎的地方。朝水边走去，每一步都比上一步更响一些。'];
const GREYS = [[300, 21, ['light, open', '细体，疏松'], [.08, .11]], [400, 16, ['regular', '常规'], [.13, .18]], [700, 13, ['bold, tight', '粗体，紧密'], [.22, .29]]];
const textGrey = l => K.fig(480, 400, K.sheet(12, 30, 456, 340, GREYS.map(([w, lead, n, d], i) => { const x = 24 + i * 144; return t(l, x, 40, n[l], { size: 12, w: 700 }) + K.l(x, 50, x + 120, 50, INK, .6) + K.para(x, 70, 118, TXT[l], { size: 10.5, face: l ? 'hei' : 'grot', w, lead: l ? lead + 1 : lead, fill: INK, track: 0, max: l ? 7 : 11 }) + K.r(x, 270, 120, 36, G.mix(PAPER, INK, d[l])) + t(l, x, 322, `${['ink', '油墨'][l]} ${Math.round(d[l] * 100)}%`, { size: 12 }); }).join(''), { bg: PAPER }));

/* ---------- one stone, or the same area in thirty chips ---------- */
const A1 = 14400, chips = (() => { const R = G.rng(21), out = [], n = 30; const w = Array.from({ length: n }, () => .5 + R()), sum = w.reduce((a, b) => a + b); let i = 0; for (let r = 0; r < 6; r++) for (let c = 0; c < 5; c++, i++) out.push([(r % 2 ? 62 : 40) + c * 49 + (R() - .5) * 16, 124 + r * 38 + (R() - .5) * 14, A1 * w[i] / sum, 1 + R() * .5, Math.floor(R() * 90) + 2, Math.round(R() * 160)]); return out; })();
const small = (l, body) => sheetPic(t(l, 24, 50, T.t[l], { size: 40, w: 700 }) + body + t(l, 24, 376, T.date[l], { size: 10.5, w: 700 }) + t(l, 276, 376, T.place[l], { size: 10.5, a: 'end' }));
const whole = l => small(l, stoneA(150, 216, A1, 1.4, INK, { seed: 4 })), broken = l => small(l, chips.map(([x, y, a, r, s, rot]) => stoneA(x, y, a, r, INK, { seed: s, rot, rough: .07 })).join(''));

/* ---------- position ---------- two identical stones, two places */
const S1 = 3000, ps = (x, y, c = INK) => stoneA(x, y, S1, 1.36, c, { seed: 4 }), heavier = (x, y, l, o = {}) => K.note(x, y, ['heavier', '更重'][l], { size: 12, a: 'middle', ...o });
const pos = { updown: l => plate(K.l(0, 150, 420, 150, NOTE, .6, { dash: '3 2.5' }) + ps(210, 72) + ps(210, 228) + heavier(276, 76, l, { a: 'start' })), side: l => plate(K.l(210, 0, 210, 300, NOTE, .6, { dash: '3 2.5' }) + ps(96, 150) + ps(324, 150) + heavier(324, 204, l)),
  corner: l => plate(ps(210, 162) + ps(378, 40) + heavier(378, 92, l)), alone: l => { const c = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) c.push(stoneA(66 + i * 72, 78 + j * 72, S1 * .82, 1.3, INK, { seed: 4 + i * 3 + j })); return plate(c.join('') + stoneA(354, 150, S1 * .82, 1.3, INK, { seed: 8 }) + heavier(354, 198, l)); } };

/* ---------- interest ---------- twelve stones, one of them says something */
const twelve = (l, k) => { const at = [2, 1], out = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const x = 66 + i * 96, y = 60 + j * 90, me = i === at[0] && j === at[1], tx = 66 + at[0] * 96, ty = 60 + at[1] * 90, c = tone(.62);
    if (k === 'point') { if (me) out.push(stoneA(x, y, 800, 1.2, c, { seed: 4 })); else { const a = Math.atan2(ty - y, tx - x) * 180 / Math.PI; out.push(K.g(K.p('M34 0C16 -10 0 -19 -16 -20C-28 -20 -33 -9 -33 1C-33 12 -27 20 -15 20C0 19 16 10 34 0Z', c), { x, y, rot: a || .001 })); } continue; }
    out.push(stoneA(x, y, 3000, 1.36, c, { seed: 3 + i * 5 + j * 2 }));
    if (me && k === 'face') out.push(K.c(x - 10, y - 5, 3.6, PAPER) + K.c(x + 10, y - 5, 3.6, PAPER) + K.p(`M${x - 8} ${y + 9}Q${x} ${y + 14} ${x + 8} ${y + 9}`, 'none', { stroke: PAPER, sw: 2, cap: 'round' }));
    if (me && k === 'word') out.push(t(l, x, y + 6, ['you', '你'][l], { size: 18, w: 700, a: 'middle', fill: PAPER })); }
  return plate(out.join('')); };

/* ---------- three tests on one poster ---------- */
const test = (l, m) => m === 'squint' ? sheetPic(K.g(poster(l), { style: 'filter:blur(8px) contrast(1.1)' })) : m === 'grey' ? sheetPic(K.g(poster(l), { style: 'filter:grayscale(1)' })) :
  sheetPic(poster(l) + K.r(132, 194, 150, 186, PAPER) + K.r(138, 198, 138, 178, 'none', { stroke: NOTE, sw: .8, dash: '3 2.5' }) + K.note(207, 290, ['covered', '遮住'][l], { a: 'middle', size: 12 }));

/* ---------- heavier without larger ---------- one size, 27, five weights */
const LAD = [[['paler', '更浅'], 400, .46], [['light', '细体'], 300, 1], [['regular', '常规'], 400, 1], [['bold', '粗体'], 700, 1], [['reversed', '反白'], 700, 0]];
const ladder = l => plate(LAD.map(([n, w, d], i) => { const y = 48 + i * 54, s = ['Open until ten', '开放至晚上十点'][l], bar = i === 4; return (bar ? K.r(144, y - 26, 252, 38, INK) : '') + t(l, bar ? 156 : 144, y, s, { size: 27, w, fill: bar ? PAPER : tone(d) }) + t(l, 24, y, n[l], { size: 12 }) + (i < 4 ? K.l(24, y + 18, i === 3 ? 132 : 396, y + 18, K.C.line, .6) : ''); }).join(''));

/* ---------- in the manner of the object poster ---------- a flat field, one thing, one word */
const object = l => { const BG = K.ok(.33, .055, 30), CREAM = K.ok(.93, .03, 85), O = K.ok(.74, .13, 70), O2 = K.ok(.6, .12, 60), S = K.ok(.84, .012, 220), S2 = K.ok(.6, .02, 230), S3 = K.ok(.2, .02, 30);
  return sheetPic(K.g(K.r(-15, -18, 30, 196, O) + K.r(5, -18, 10, 196, O2) + K.p('M-15 178H15V184Q0 192 -15 184Z', O2) + K.poly([[-84, -66], [66, -66], [84, -48], [84, 0], [66, 6], [-84, 6]], S) + K.poly([[-84, -30], [84, -30], [84, 0], [66, 6], [-84, 6]], S2) + K.r(-84, -66, 14, 72, S3) + K.poly([[66, -66], [84, -48], [84, 0], [66, 6]], S3), { x: 128, y: 128, rot: -24 }) +
    (l ? t(l, 157, 372, '石工', { size: 78, w: 700, a: 'middle', fill: CREAM, track: .18 }) : K.t(150, 376, 'MASON', { size: 68, w: 800, a: 'middle', fill: CREAM, track: -.01 })), '', { bg: BG }); };

/* ---------- road signs: light letters on a dark ground look heavier ---------- */
const signs = (l, fix) => { const GR = K.ok(.4, .09, 158), W = '#FFFFFF', B = K.ok(.18, .01, 160), L = [['Quarry', '12'], ['Harbour', '3']], Z = [['采石场', '12'], ['海港', '3']], rows = l ? Z : L, sign = (y, bg, fg, w) => K.r(48, y, 384, 144, bg, { rx: 12 }) + K.r(53, y + 5, 374, 134, 'none', { rx: 8, stroke: fg, sw: 3 }) + rows.map(([a, b], i) => K.t(78, y + 62 + i * 50, a, { size: 40, w, fill: fg, face: l ? 'hei' : 'grot', track: .005 }) + K.t(402, y + 62 + i * 50, b, { size: 40, w, fill: fg, a: 'end', track: .005 })).join('');
  return K.fig(480, 372, sign(30, GR, W, fix ? 500 : 700) + sign(198, W, B, 700), { bg: K.ok(.86, .025, 230) }); };

/* ---------- everything heavy, or one thing heavy ---------- the same words in the same places */
const crowd = (l, bad) => { const b = l ? 600 : 700; return sheetPic(title(l) + stoneA(210, l ? 226 : 204, 7200, 1.42, RUST, { seed: 4 }) + (bad ? K.r(0, 296, 300, 104, INK) + t(l, 24, 328, T.sub[l].join(l ? '' : ' '), { size: 18, w: b, fill: PAPER, track: l ? 0 : -.025 }) + t(l, 24, 352, T.date[l], { size: 18, w: b, fill: PAPER }) + t(l, 24, 376, T.place[l], { size: 18, w: b, fill: PAPER }) : info(l))); };

/* ---------- the factors on one plate ---------- */
const factors = l => { const c = [[['size', '面积'], (x, y) => stoneA(x - 29, y, 260, 1.2, INK, { seed: 4 }) + stoneA(x + 15, y, 1800, 1.2, INK, { seed: 4 })], [['darkness', '深浅'], (x, y) => stoneA(x - 22, y, 1000, 1.1, tone(.3), { seed: 4 }) + stoneA(x + 22, y, 1000, 1.1, INK, { seed: 4 })], [['colour', '色彩'], (x, y) => stoneA(x - 22, y, 1000, 1.1, HUE[1][0], { seed: 4 }) + stoneA(x + 22, y, 1000, 1.1, HUE[0][0], { seed: 4 })],
    [['density', '疏密'], (x, y) => [0, 1, 2, 3].map(i => K.l(x - 40, y - 15 + i * 10, x - 6, y - 15 + i * 10, INK, 1)).join('') + [0, 1, 2, 3, 4, 5, 6].map(i => K.l(x + 6, y - 16 + i * 5.3, x + 40, y - 16 + i * 5.3, INK, 3)).join('')], [['shape', '形状'], (x, y) => [[-36, -10], [-22, -16], [-12, -4], [-30, 4], [-16, 12], [-38, 16]].map(([a, b], i) => stoneA(x + a, y + b, 180, 1.2, INK, { seed: 9 + i, rough: .16 })).join('') + stoneA(x + 24, y, 1000, 1.1, INK, { seed: 4 })],
    [['position', '位置'], (x, y) => stoneA(x - 26, y + 22, 700, 1.2, INK, { seed: 4 }) + stoneA(x + 28, y - 22, 700, 1.2, INK, { seed: 4 })], [['direction', '方向'], (x, y) => stoneA(x - 22, y, 900, 1.2, INK, { seed: 4 }) + K.g(K.p('M34 0C16 -10 0 -19 -16 -20C-28 -20 -33 -9 -33 1C-33 12 -27 20 -15 20C0 19 16 10 34 0Z', INK), { x: x + 21, y, s: .66 })], [['interest', '意义'], (x, y) => stoneA(x - 22, y, 1000, 1.1, INK, { seed: 4 }) + stoneA(x + 22, y, 1000, 1.1, INK, { seed: 4 }) + K.c(x + 15, y - 3, 2.6, PAPER) + K.c(x + 29, y - 3, 2.6, PAPER)]];
  return K.fig(480, 360, c.map(([n, f], i) => { const x = 24 + (i % 4) * 111, y = 30 + Math.floor(i / 4) * 156; return K.sheet(x, y, 99, 114, f(49.5, 57), { bg: PAPER }) + t(l, x, y + 132, n[l], { size: 12, w: 700 }); }).join('')); };

/* ---------- small sheets for the questions ---------- */
const frame = (body, w = 240, h = 240) => K.fig(w + 24, h + 24, K.sheet(12, 12, w, h, body, { bg: PAPER }));
const tx = (l, w, lead) => frame(K.para(24, 42, l ? 170 : 190, TXT[l], { size: 12, face: l ? 'hei' : 'grot', w, lead, fill: INK, track: 0, max: 7 }));
const line = (l, o) => frame(t(l, 24, 48, T.t[l], { size: 27, w: 700 }) + t(l, 24, 78, T.sub[l].join(l ? '' : ' '), { size: 12 }) + t(l, 24, 102, T.date[l], { size: 12, ...o }) + t(l, 24, 126, T.place[l], { size: 12 }), 240, 156);
const AREA = [20, 30, 40, 60, 80], DARK = [.25, .5, .75, 1];
const weigh = (R, kind) => { const pick = a => a[Math.floor(R() * a.length)], a1 = pick(AREA), a2 = pick(AREA), d1 = pick(DARK), d2 = pick(DARK), w1 = a1 * d1, w2 = a2 * d2, r = w1 / w2; if (a1 === a2 || d1 === d2 || (a1 > a2) === (d1 > d2) || (kind === 2 ? r !== 1 : kind === 0 ? r < 1.4 : r > 1 / 1.4)) return null;
  const pic = proof => l => plate(K.l(24, 168, 396, 168, INK, .8) + [[114, a1, d1, 4], [306, a2, d2, 8]].map(([x, a, d, s]) => { const A = a * 130; return stoneA(x, 168 - Math.sqrt(A / 1.3 / .84) / 2, A, 1.3, tone(d), { seed: s }) + t(l, x, 192, `${['area', '面积'][l]} ${a}`, { size: 14, a: 'middle' }) + t(l, x, 212, `${['darkness', '深浅'][l]} ${d * 100}%`, { size: 14, a: 'middle' }) + (proof ? K.note(x, 238, `${a} × ${d} = ${+(a * d).toFixed(1)}`, { size: 14, a: 'middle' }) : ''); }).join(''), '', 252);
  return { fig: pic(false), after: pic(true), a: kind }; };

LS.add({ id: 'weight', n: ['Visual weight', '视觉重量'], pic: 'eye',
  sum: ['What makes one mark heavier than another, how to rank the marks on a page, and how to add weight without adding size.', '是什么让一个元素比另一个更重，怎样给页面上的元素按重量排序，以及怎样不加大尺寸就增加重量。'],
  plates: [
    { id: 'idea', k: 'idea', h: ['Every mark pulls', '每个元素都在拉住视线'],
      p: [['Look at a page and your eye lands somewhere first. It is not chance. Each mark pulls the eye with a certain strength, and that strength is called its visual weight.', '看一个页面时，视线总会先落在某个地方。这不是偶然。每个元素都以一定的强度吸引视线，这种强度叫做视觉重量。'], ['This poster has three weights. The pile of stones pulls hardest, then the title, then the four small lines. Switch the picture to see them as masses. The words have not changed the order: the forms have made it.', '这张海报有三个重量。石堆的拉力最强，其次是标题，最后是四行小字。切换图片，可以把它们看成几块重量。排出这个先后的不是文字的意思，而是形状本身。']],
      fig: { k: 'flip', states: [{ n: ['The poster', '海报'], key: 'p', svg: l => sheetPic(poster(l)) }, { n: ['Its weights', '它的重量'], key: 'w', svg: weights }] } },
    { id: 'trade', k: 'how', h: ['Size and darkness trade', '面积与深浅可以互换'],
      p: [['Two factors do most of the work. A larger form is heavier. A form that differs more from its ground is heavier: on light paper that means darker, on black it means lighter.', '起主要作用的因素有两个。面积越大越重。与底色差别越大越重：在浅色纸上，就是越深越重；在黑底上，则是越亮越重。'], ['Because both add weight, one can pay for the other. A useful estimate is area times darkness, where 0 is the paper and 100 percent is the ink.', '两者都能增加重量，所以可以互相替换。一个好用的估算是面积乘以深浅，纸的颜色是0，油墨的颜色是100%。'], ['Make the right stone paler and it has to grow to keep its weight. At a quarter of the darkness it needs four times the area.', '把右边的石头调浅，它就必须变大才能保持重量。深浅只剩四分之一时，面积要变成四倍。']],
      fig: { k: 'slide', min: 20, max: 100, step: 5, start: 60, label: ['Darkness of the right stone', '右边石头的深浅'], svg: trade, unit: v => v + '%', read: (v, l) => { const r = (100 / v).toFixed(1).replace('.0', ''); return v === 100 ? ['Same darkness, same area, same weight.', '深浅相同，面积相同，重量相同。'][l] : [`${r} times the area, ${v}% of the darkness: the same weight.`, `面积是${r}倍，深浅是${v}%：重量相同。`][l]; } } },
    { id: 'colour', k: 'how', h: ['Red weighs more than blue', '红色比蓝色重'],
      p: [['These stones have the same outline, the same area and the same lightness. Turn the picture to grey and nothing separates them.', '这三块石头的轮廓、面积和明度完全相同。把图片变成灰度，它们就毫无差别。'], ['In colour they are not equal. The strong red comes forward first, the blue follows, the dull green waits. A saturated colour weighs more than a dull one, and a warm colour more than a cool one. This is why a small red line can hold its place beside a large blue field.', '有了颜色，它们就不再相等。强烈的红色最先跳出来，蓝色其次，灰暗的绿色排在最后。鲜艳的颜色比灰暗的重，暖色比冷色重。所以一行小小的红字，可以在一大片蓝色旁边站住脚。']],
      src: ['That red outweighs blue is one of the observations in Rudolf Arnheim, Art and Visual Perception, 1954.', '红色比蓝色重，是鲁道夫·阿恩海姆《艺术与视知觉》（1954年）中的观察之一。'],
      fig: { k: 'flip', states: [{ n: ['In colour', '彩色'], key: 'c', svg: l => three(l, 0) }, { n: ['In grey', '灰度'], key: 'g', svg: l => three(l, 1) }] } },
    { id: 'density', k: 'how', h: ['A paragraph is a grey', '一段文字就是一块灰'],
      p: [['From a distance text stops being words and becomes a tone. Typographers call it the colour of the text, even when it is black.', '从远处看，文字不再是字，而成了一块灰调。字体设计师把它叫做文字的“颜色”，哪怕它是黑色的。'], ['The three columns hold the same words in the same size, 10.5. Only the thickness of the letters and the distance between the lines change. The patches below show the average tone of each column, measured.', '这三栏文字内容相同，字号都是10.5。改变的只有笔画的粗细和行与行的距离。下方的色块是每一栏实际测得的平均灰度。'], ['So a block of small text can outweigh a headline, and you can lighten it without touching the size: open the lines, or take a lighter cut of the typeface.', '因此，一大块小字可能比标题还重。不动字号也能让它变轻：拉开行距，或者换用更细的字重。']],
      fig: { k: 'svg', svg: textGrey } },
    { id: 'shape', k: 'how', h: ['Whole outweighs broken', '完整的比破碎的重'],
      p: [['Both posters carry exactly the same amount of black. On the left it is one stone. On the right the same area is broken into thirty chips.', '两张海报上的黑色面积完全相等。左边是一整块石头，右边把同样的面积打碎成三十个小块。'], ['The single stone is far heavier. A compact, regular form gathers its force around one centre. Scattered pieces spend theirs on thirty small edges, and the eye has no one place to land. For the same reason a circle weighs more than a ragged shape of equal area.', '整块石头重得多。紧凑、规则的形状把力量集中在一个中心。散开的碎片把力量分给三十个小小的轮廓，视线没有一个落脚点。同样的道理，圆形比面积相同的不规则形状更重。']],
      fig: { k: 'duo', a: whole, b: broken, cap: [['One stone', '一整块'], ['The same area in 30 chips', '同样的面积，30个碎块']] } },
    { id: 'position', k: 'how', h: ['The place adds weight', '位置也会增加重量'],
      p: [['In each picture the stones are the same size and the same black. Only the place differs, and one looks heavier.', '每张图里的石头大小相同、黑度相同，只有位置不同，但其中一块看起来更重。']],
      list: [['High weighs more than low. We expect things to rest at the bottom, so a form held up high is noticed.', '高处比低处重。我们习惯东西落在底部，所以悬在高处的形状更引人注意。'], ['Right weighs a little more than left, at least for readers used to scanning from left to right.', '右边比左边略重，至少对习惯从左往右看的读者是这样。'], ['Near an edge or a corner a form gains tension, because it seems to push against the frame.', '靠近边缘或角落的形状会产生张力，因为它好像在顶着边框。'], ['Alone weighs more than in a crowd. Empty space around a form points at it.', '单独的比人群中的重。周围的空白会把视线指向它。']],
      fig: { k: 'flip', states: [{ n: ['High, low', '高与低'], key: 'u', svg: pos.updown }, { n: ['Left, right', '左与右'], key: 's', svg: pos.side }, { n: ['Corner', '角落'], key: 'c', svg: pos.corner }, { n: ['Alone', '单独'], key: 'a', svg: pos.alone }] } },
    { id: 'interest', k: 'why', h: ['Meaning has weight too', '意义也有重量'],
      p: [['Why does the eye sort by weight at all? It can see only a small spot sharply, so it must decide where to look next. It goes where there is contrast, and where there may be something to learn.', '眼睛为什么要按重量排序？因为它一次只能看清很小的一块，必须决定下一步看哪里。它会去对比强的地方，也会去可能有信息的地方。'], ['So meaning adds weight. Two dots that look like eyes, a word we can read, or a row of points aimed at one place will beat plain forms of the same size and tone.', '所以意义会增加重量。两个像眼睛的圆点，一个读得懂的字，或者一群指向同一处的尖角，都能胜过大小和深浅相同的普通形状。'], ['In practice: a photograph with a face is heavier than its size suggests. Plan the page around it.', '实际工作中：带有人脸的照片比它的尺寸看起来更重，排版时要把它考虑进去。']],
      fig: { k: 'flip', states: [{ n: ['A face', '一张脸'], key: 'f', svg: l => twelve(l, 'face') }, { n: ['A word', '一个字'], key: 'w', svg: l => twelve(l, 'word') }, { n: ['A direction', '一个方向'], key: 'p', svg: l => twelve(l, 'point') }] } },
    { id: 'rank', k: 'measure', h: ['Put the weights in order', '给重量排序'],
      p: [['Squint until the words are gone. What you still see is heavy. Name the masses in order: one, two, three.', '眯起眼睛，直到看不清字。这时还看得见的就是重的。按顺序说出来：第一、第二、第三。'], ['Turn the page to grey. If the order falls apart, colour was carrying it alone, and it will fail on a black and white print or for a colour-blind reader.', '把页面变成灰度。如果先后顺序乱了，说明它只靠颜色支撑，黑白打印或遇到色觉障碍的读者时就会失效。'], ['Cover the heaviest thing with your hand. Whatever takes over is second. If nothing takes over, or three things do at once, the rest of the page has no order yet.', '用手遮住最重的元素，接替它的就是第二位。如果没有东西接替，或者三样东西同时争抢，页面其余部分就还没有次序。']],
      fig: { k: 'flip', states: [{ n: ['Squint', '眯眼看'], key: 's', svg: l => test(l, 'squint') }, { n: ['Grey', '灰度'], key: 'g', svg: l => test(l, 'grey') }, { n: ['Cover', '遮住'], key: 'c', svg: l => test(l, 'cover') }] } },
    { id: 'ladder', k: 'measure', h: ['Heavier without larger', '不加大，也能更重'],
      p: [['Beginners add weight with size, and soon everything is large. Here one line is set five times at one size, 27, and each step is heavier than the one above.', '新手总是用加大尺寸来增加重量，结果很快所有东西都很大。这里同一行字以同一个字号27排了五次，每一级都比上一级重。'], ['The steps are tone, thickness of the letters, and a dark field behind them. You can also use a strong colour, or empty space around the line.', '这些台阶依次来自深浅、笔画粗细，以及文字背后的深色底。你还可以用强烈的颜色，或者在这行字周围留出空白。'], ['Read the ladder upwards to remove weight without shrinking. A note in a paler, lighter cut stays readable and stops shouting.', '反过来从下往上看，就是不缩小也能减轻重量的方法。把注释改成更浅、更细的字，仍然读得清，却不再抢眼。']],
      fig: { k: 'svg', svg: ladder } },
    { id: 'top', k: 'break', h: ['Top-heavy on purpose', '故意头重脚轻'],
      p: [['We read weight as something that falls. A page with its heavy forms at the foot feels at rest, like the pile on the left.', '我们会把重量理解成往下落的东西。重的形状放在底部，页面就显得安稳，像左边的石堆。'], ['Turn the pile over and nothing on the sheet has changed except the order, yet you wait for it to fall. That is a mistake on a bank’s letter and exactly right for a thriller, a protest or a warning. Use it when the message is uneasy, and make it obvious: a mass that is only slightly too high just looks badly placed.', '把石堆倒过来，纸上除了顺序什么都没变，你却在等它倒下。用在银行信函上是失误，用在惊悚片、抗议或警告上却正合适。当信息本身令人不安时才用它，而且要做得明显：只高出一点点的重量，看上去只是没放好。']],
      fig: { k: 'duo', a: l => sheetPic(poster(l)), b: l => sheetPic(poster(l, { flip: 1 })), cap: [['At rest', '安稳'], ['About to fall', '摇摇欲坠']] } },
    { id: 'object', k: 'real', h: ['One heavy thing', '只留一个重物'],
      p: [['In Berlin around 1906 the young Lucian Bernhard drew a poster for a brand of matches. The story goes that he kept painting things out until only two matches and the name were left on a flat dark ground.', '1906年前后，年轻的卢西安·伯恩哈德在柏林为一个火柴品牌画海报。据说他不断把画面上的东西涂掉，最后平整的深色背景上只剩两根火柴和品牌名。'], ['The approach became known as the object poster, in German Sachplakat. One object, one word, no scenery. All the weight of the sheet stands in two places, so it can be read from a moving tram.', '这种做法后来被称为“实物海报”，德语叫 Sachplakat。一个物件，一个词，没有布景。整张纸的重量只在两处，所以坐在行驶的电车上也能看清。']],
      src: ['In the manner of the German object poster, about 1906 to 1914. The picture is the game’s own, in that manner.', '采用德国实物海报（约1906年至1914年）的手法。图为游戏自绘，仅采用其手法。'], fig: { k: 'svg', svg: object } },
    { id: 'signs', k: 'real', h: ['Letters that glow', '会发光的字'],
      p: [['White letters on a dark ground look bolder than the same letters in black on white, because light seems to spread over its edges.', '深色底上的白字，看起来比白底上同样的黑字更粗，因为亮部好像会向边缘外扩散。'], ['Jock Kinneir and Margaret Calvert met this when they designed Britain’s road signs, from 1957 into the 1960s. Their typeface, Transport, has two weights: Heavy for black letters on white, and Medium for white letters on green or blue. At speed the two look alike.', '乔克·金尼尔和玛格丽特·卡尔弗特从1957年到60年代设计英国道路标志时，就遇到了这个问题。他们的字体 Transport 有两种字重：Heavy 用于白底黑字，Medium 用于绿底或蓝底白字。行车时看过去，两者粗细相当。'], ['Do the same on a dark screen: go one step lighter.', '在深色屏幕上也照此处理：字重减轻一级。']],
      src: ['After the British road signs of Jock Kinneir and Margaret Calvert. The signs here are the game’s own, set in another typeface.', '参考乔克·金尼尔与玛格丽特·卡尔弗特的英国道路标志。图中的标志为游戏自绘，使用了另一种字体。'],
      fig: { k: 'flip', states: [{ n: ['One weight', '同一字重'], key: 'a', svg: l => signs(l, 0) }, { n: ['Corrected', '修正后'], key: 'b', svg: l => signs(l, 1) }] } },
    { id: 'miss', k: 'miss', h: ['All heavy is all equal', '全都重，等于全都一样'],
      p: [['Weight is a comparison. On the left the title, the stone, the band and every line inside it are heavy. Nothing is wrong with any one of them, but together they cancel out. On the right one stone and one word are heavy and four lines are light.', '重量是比较出来的。左边的标题、石头、色带和里面的每一行字都很重。单独看哪个都没有错，合在一起却互相抵消。右边只有一块石头和一个词是重的，另外四行都很轻。']],
      list: [['Making the small print bold because the client asked for it to stand out.', '因为客户要求突出，就把小字也加粗。'], ['Adding weight to one thing instead of taking it from the others.', '只想着给一个元素加重，不去减轻其他元素。'], ['Forgetting the grey block of text, often the largest weight on the page.', '忽略正文那块灰，它常常是页面上最大的重量。']],
      fig: { k: 'duo', bad: l => crowd(l, 1), good: l => crowd(l, 0) } },
    { id: 'look', k: 'look', h: ['What to look for', '测验时看什么'],
      p: [['In the test you will decide which of two forms is heavier and say which factor makes it so. In each pair here the right one wins.', '测验会让你判断两个形状哪个更重，并说出是哪个因素造成的。这里的每一组都是右边更重。']],
      list: [['Compare one factor at a time: size, darkness, colour, density, shape, position, direction, interest.', '一次只比较一个因素：面积、深浅、色彩、疏密、形状、位置、方向、意义。'], ['When size and darkness disagree, multiply them.', '面积和深浅互相矛盾时，把两者相乘。'], ['Darkness means difference from the ground. On black, white is heavy.', '深浅指的是与底色的差别。在黑底上，白色才重。'], ['Name the first, second and third weight of a page. If you cannot, it has no order.', '说出页面的第一、第二、第三个重量。说不出来，就是没有次序。']],
      fig: { k: 'svg', svg: factors } }
  ],
  cards: [
    { id: 'c1', at: 'trade', make: R => { for (let i = 0; i < 400; i++) { const kind = i % 3 === 0 ? Math.floor(R() * 3) : Math.floor(R() * 3), s = weigh(R, kind); if (s) return { ...s, q: ['Weigh them: area times darkness. Which stone is heavier?', '称一称：面积乘以深浅。哪块石头更重？'], opts: [['The left stone', '左边的石头'], ['The right stone', '右边的石头'], ['They weigh the same', '两块一样重']],
        why: ['One stone is larger, the other darker, so neither factor decides alone. The products under the stones do.', '一块更大，另一块更深，单看哪个因素都不能下结论。要看石头下方的乘积。'] }; } return null; } },
    { id: 'c2', at: 'shape', q: ['Every sheet carries the same area of black. Which one is heaviest?', '每张纸上的黑色面积都相同。哪一张最重？'], a: 0,
      pics: [() => frame(stoneA(120, 120, 7200, 1.15, INK, { seed: 4 })), () => frame([[84, 88], [158, 84], [80, 156], [156, 160]].map(([x, y], i) => stoneA(x, y, 1800, 1.2, INK, { seed: 5 + i })).join('')), () => frame(Array.from({ length: 16 }, (_, i) => stoneA(48 + (i % 4) * 48, 48 + Math.floor(i / 4) * 48, 450, 1.2, INK, { seed: 5 + i, rot: i * 40, rough: .14 })).join(''))],
      why: ['The same black gathered in one compact form has one centre and one edge. Divided, it spreads its force and turns into a texture.', '同样的黑色集中成一个紧凑的形状，只有一个中心、一条轮廓。分散以后，力量摊开，就变成了一片肌理。'] },
    { id: 'c3', at: 'density', q: ['The words and the size are the same. Which paragraph is the lightest block on a page?', '文字和字号都相同。哪一段在页面上最轻？'], a: 1, pics: [l => tx(l, 400, l ? 19 : 17), l => tx(l, 300, l ? 28 : 27), l => tx(l, 700, l ? 17 : 15)],
      why: ['Thinner strokes and more white between the lines both let the paper through, so the block turns to a paler grey.', '笔画更细，行间更空，两者都让纸的颜色透出来，整块文字就成了更浅的灰。'] },
    { id: 'c4', at: 'colour', q: ['In grey these two stones match exactly. Which is heavier in colour?', '变成灰度后，这两块石头完全一样。在彩色状态下哪块更重？'], fig: () => plate(stoneA(120, 120, 6600, 1.36, HUE[1][0], { seed: 4 }) + stoneA(300, 120, 6600, 1.36, HUE[0][0], { seed: 4 }), '', 240), after: () => plate(K.g(stoneA(120, 120, 6600, 1.36, K.ok(.57, 0, 0), { seed: 4 }) + stoneA(300, 120, 6600, 1.36, K.ok(.57, 0, 0), { seed: 4 })), '', 240),
      opts: [['The blue one', '蓝色的'], ['The red one', '红色的'], ['Neither, they are equal', '一样重']], a: 1, why: ['Size and lightness are equal, so colour decides. A strong warm red comes forward before a cooler blue.', '面积和明度都相等，于是由颜色决定。强烈的暖红色比偏冷的蓝色更早跳出来。'], wrong: [['Blue tends to step back, which is why it is so often used for grounds.', '蓝色倾向于后退，所以常被用作底色。'], null, ['Equal in grey only. Colour adds its own weight.', '只有在灰度下才相等。颜色会带来自己的重量。']] },
    { id: 'c5', at: 'position', q: ['The two stones are identical. Which place gives more weight?', '两块石头完全相同。哪个位置更能增加重量？'], fig: () => plate(ps(84, 244) + ps(366, 48)), after: l => plate(ps(84, 244) + ps(366, 48) + heavier(366, 100, l)), a: 0,
      opts: [['The upper right', '右上'], ['The lower left', '左下'], ['Place makes no difference', '位置没有影响']], why: ['It is high, it is on the right, and it presses on a corner. Three small gains in the same direction.', '它在高处，在右侧，又顶着角落。三个小小的增量都在同一个方向上。'], wrong: [null, ['Low down is where we expect weight to rest, so a form there draws less notice.', '我们本来就预期重量落在下方，所以那里的形状不那么引人注意。'], null] },
    { id: 'c6', at: 'rank', q: ['Cover the pile of stones with your thumb. What is the heaviest thing left?', '用拇指遮住石堆。剩下的元素里哪个最重？'], fig: l => sheetPic(poster(l)), after: l => test(l, 'cover'), a: 0, opts: [['The title', '标题'], ['The date in bold', '加粗的日期'], ['Nothing, the page falls apart', '没有，页面散了']],
      why: ['The large bold title takes over at once. That is a sign of a page in order: when the first weight goes, the second is ready.', '粗大的标题立刻接替上来。这说明页面有次序：第一个重量拿走以后，第二个已经在那里。'] },
    { id: 'c7', at: 'ladder', q: ['The size must stay the same. Which version gives the date the most weight?', '字号不能改。哪个版本让日期最重？'], a: 2, pics: [l => line(l, { fill: tone(.62) }), l => line(l, { track: .14 }), l => line(l, { w: 700 })],
      why: ['Thicker strokes put more ink in the same space. A paler tone removes weight, and wide spacing thins the line out.', '笔画变粗，同样的空间里就有了更多油墨。颜色变浅会减轻重量，字距拉开会让这一行变得稀薄。'] },
    { id: 'c8', at: 'miss', q: ['Which poster has a clear first, second and third weight?', '哪张海报有清楚的第一、第二、第三个重量？'], a: 1, pics: [l => crowd(l, 1), l => crowd(l, 0)],
      why: ['One dominant form, one word, then light text. In the other, the band and its bold lines are as heavy as the title, and the eye goes back and forth.', '一个主导的形状，一个词，然后是轻的文字。另一张里，色带和里面的粗体字跟标题一样重，视线来回摇摆。'] },
    { id: 'c9', at: 'top', q: ['A film about a landslide needs a poster that feels unsafe. Which one?', '一部关于山体滑坡的电影，需要一张让人感到不安全的海报。选哪张？'], a: 1, pics: [l => sheetPic(cairn(150, 376) + t(l, 24, 60, ['Slide', '滑坡'][l], { size: 40, w: 700 })), l => sheetPic(cairn(150, 376, { flip: 1 }) + t(l, 24, 60, ['Slide', '滑坡'][l], { size: 40, w: 700 }))],
      why: ['The heaviest stone stands highest, over the smallest. We read weight as falling, so the picture feels as if it is about to move.', '最重的石头在最高处，压在最小的上面。我们把重量看成往下落的，所以画面像是马上要动起来。'] },
    { id: 'c10', at: 'signs', q: ['Both signs use the same thickness of letter. Which looks bolder?', '两块标志的字重相同。哪块看起来更粗？'], fig: l => signs(l, 0), a: 0, opts: [['The green sign', '绿色标志'], ['The white sign', '白色标志'], ['They look the same', '看起来一样']],
      why: ['Light letters seem to spread into a dark ground. To look equal, the white letters need a lighter cut.', '亮色的字好像会向深色背景扩散。要看起来一样粗，白字就得用更细的字重。'], wrong: [null, null, ['They are the same when measured, but not when seen.', '量起来相同，看起来却不同。']] },
    { id: 'c11', at: 'interest', q: ['All twelve stones have the same size and tone. Why does one win?', '十二块石头大小和深浅都相同。为什么有一块最突出？'], fig: l => twelve(l, 'face'), a: 2, opts: [['It stands in the centre', '它在正中央'], ['It is darker', '它颜色更深'], ['We read a face in it', '我们从中看到了脸']],
      why: ['Two dots and a line are enough for a face, and a face is one of the strongest pulls there is. Meaning adds weight that no ruler shows.', '两个点加一条线就足以成为一张脸，而脸是最强的吸引力之一。意义增加的重量，用尺子量不出来。'], wrong: [['It is to the right of the centre: the third of four columns.', '它在中心偏右：四列中的第三列。'], ['Its tone is the same as the others.', '它的深浅与其他石头相同。'], null] }
  ] });
})(globalThis);
