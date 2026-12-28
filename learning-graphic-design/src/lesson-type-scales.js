/* Lesson: type scales and ratios. One article about bell founders runs through every picture: a founder draws one curve and enlarges it by a fixed step, and a type scale does the same with letters.
   The article: a sheet 300 by 400, left margin 54 (the measured sizes hang in it), text column 222. The house scale of this lesson: base 12, ratio 1.333: 9, 12, 16, 21.3, 28.4, 37.9, 50.5. Other scales are named where they are used. */
(function (root) {
'use strict';
const G = root.GD || require('./core.js'), K = root.KIT || require('./kit.js'), LS = root.LESSONS || require('./lessons.js');
const PAPER = K.ok(.985, .007, 115), DESK = K.ok(.885, .028, 168), INK = K.ok(.24, .03, 178), BRONZE = K.ok(.5, .115, 58), GREEN = K.ok(.42, .07, 176), SOFT = K.ok(.87, .036, 166), MUTE = K.ok(.48, .02, 175), LINE = K.ok(.8, .018, 170), NOTE = K.C.note;
const F = l => l ? 'song' : 'trans', U = l => l ? 'hei' : 'grot';
const f1 = v => String(Math.round(v * 10) / 10), f3 = v => String(Math.round(v * 1000) / 1000), step = (b, r, n) => b * Math.pow(r, n);
const T = { title: ['The Bell Founders', '铸钟的人'], intro: ['One curve,\ncast in five sizes', '一条曲线，\n铸出五种大小'], cap: ['Five bells from one drawing', '同一张图纸铸出的五口钟'], sub: ['Tuned on a lathe', '在车床上调音'],
  text: ['A bell leaves the mould a little too thick. The founder cuts metal from the inside until the note is right. It stays right for centuries.', '刚出模的钟壁总是略厚。铸钟人从内壁一点点车去金属，直到音高准确。此后几百年，它都保持着同一个声音，不必再调。钟越大，声音越低。'] };
const RATIOS = [[1.125, ['major second', '大二度']], [1.2, ['minor third', '小三度']], [1.25, ['major third', '大三度']], [1.333, ['perfect fourth', '纯四度']], [1.414, ['tritone', '三全音']], [1.5, ['perfect fifth', '纯五度']], [1.618, ['golden ratio', '黄金比例']]];
const fig = (w, h, body) => K.fig(w, h, body, { bg: DESK });
const sheet = (body, over = '') => fig(336, 436, K.sheet(18, 18, 300, 400, body, { bg: PAPER }) + over);
const plate = (w, h, body, over = '') => fig(w + 36, h + 36, K.sheet(18, 18, w, h, body, { bg: PAPER }) + over);

/* lines of a paragraph; a Chinese line never begins with a full stop or a comma: the character before it comes down too */
const wrap = (s, w, o) => { if (!/[\u4e00-\u9fff]/.test(s)) return K.wrap(s, w, o); const out = []; for (const part of s.split('\n')) { let line = ''; for (const c of part) { if (line && K.tw(line + c, o) > w) { if (/[，。、：；！？]/.test(c)) { out.push(line.slice(0, -1)); line = line.slice(-1) + c; } else { out.push(line); line = c; } } else line += c; } out.push(line); } return out; };

/* ---------- the bells ---------- one profile, 1 wide at the lip, standing on y = 0 */
const bell = (cx, y, w, c, band) => K.g(K.p('M-.5 0C-.42 -.07 -.35 -.18 -.325 -.36C-.31 -.5 -.3 -.62 -.245 -.72C-.2 -.8 -.12 -.83 0 -.83C.12 -.83 .2 -.8 .245 -.72C.3 -.62 .31 -.5 .325 -.36C.35 -.18 .42 -.07 .5 0Q0 .055 -.5 0Z', c) + K.r(-.07, -.94, .14, .14, c, { rx: .05 }) + K.c(0, .05, .07, c) + K.p('M-.405 -.1Q0 -.055 .405 -.1M-.262 -.68Q0 -.65 .262 -.68', 'none', { stroke: band, sw: .018 }), { x: cx, y, s: Math.round(w * 100) / 100 });
/* n bells, each `r` times as wide as the one before, filling the width w */
const ring = (x, y, w, r, n, c, band, gap = .16) => { const ws = Array.from({ length: n }, (_, i) => Math.pow(r, i)), sum = ws.reduce((a, b) => a + b, 0) * (1 + gap) - ws[n - 1] * gap, k = w / sum; let cx = x; return ws.map(v => { const s = bell(cx + v * k / 2, y, v * k, c, band); cx += v * k * (1 + gap); return s; }).join(''); };
const ringH = (w, r, n, gap = .16) => { const ws = Array.from({ length: n }, (_, i) => Math.pow(r, i)), sum = ws.reduce((a, b) => a + b, 0) * (1 + gap) - ws[n - 1] * gap; return w / sum * ws[n - 1]; };

/* ---------- the article ---------- S = the sizes { title, intro, cap, sub, text }. o.x, o.w = the column, o.h = the page, o.nums = write each size in the margin, o.r = the step between the bells.
   Leading falls as the size grows. The text takes what is left of the page: at large steps only a line or two. Returns { body, lines, marks }. */
const leadOf = z => z * (z < 14 ? 1.5 : z < 20 ? 1.35 : z < 30 ? 1.25 : 1.1);
const art = (l, S, o = {}) => { const X = o.x == null ? 54 : o.x, W = o.w || 222, H = o.h || 400, R = X + W, m = K.M(F(l)); let y = o.top || 30, out = '', shown = 0; const marks = [];
  const put = (str, z, k, c, w) => { const ls = wrap(str, W, { size: z, w, face: F(l), track: K.track(z) }), ld = o.lead && o.lead[k] || leadOf(z); y += z * m.cap; marks.push([k, z, y]); ls.forEach((q, i) => { out += K.t(z > 26 ? X - z * .03 : X, y + i * ld, q, { size: f1(z), w, face: F(l), fill: c, track: K.track(z) }); }); y += (ls.length - 1) * ld; };
  put(T.title[l], S.title, 'title', INK, 400); y += 18; put(T.intro[l], S.intro, 'intro', GREEN, 400); y += 18;
  const ph = o.ph || (l ? 96 : 66); out += K.r(X, y, W, ph, SOFT); { const r = o.r || 1.333, bh = ringH(W - 48, r, 5) * .94, k = Math.min(1, (ph - 20) / bh); out += K.g(ring(-(W - 48) / 2, 0, W - 48, r, 5, BRONZE, SOFT), { x: X + W / 2, y: y + ph - 11, s: Math.round(k * 1000) / 1000 }); } y += ph + 7;
  put(T.cap[l], S.cap, 'cap', MUTE, 400); y += 20; if (y + S.sub < H - 30) put(T.sub[l], S.sub, 'sub', INK, 700); y += 11;
  { const z = S.text, ld = o.lead && o.lead.text || leadOf(z), ls = wrap(T.text[l], W, { size: z, face: F(l), track: 0 }); y += z * m.cap; marks.push(['text', z, y]); for (const q of ls) { if (y > H - 24) break; out += K.t(X, y, q, { size: f1(z), face: F(l), fill: INK, track: 0 }); y += ld; shown++; } if (!shown) marks.pop(); }
  if (o.nums) out += marks.map(([, z, yy]) => K.note(X - 10, yy, f1(z), { a: 'end', size: 10 })).join('');
  return { body: out, lines: shown, marks, end: y }; };
const roles = (b, r, top = 3) => ({ cap: step(b, r, -1), text: b, sub: step(b, r, 1), intro: step(b, r, 2), title: step(b, r, top) });
const MESS = { cap: 10, text: 12, sub: 13, intro: 19, title: 33 };   /* the sizes of a page made by feel */

/* ---------- a staircase of sizes ---------- one word at every size, all on one baseline */
const W1 = l => l ? '钟' : 'a';
const stair = (l, x, y, w, sizes, o = {}) => { const face = o.face || F(l), ws = sizes.map(z => K.tw(o.word || W1(l), { size: z, face, track: 0 })), gap = (w - ws.reduce((a, b) => a + b, 0)) / Math.max(1, sizes.length - 1); let cx = x; const pos = sizes.map((z, i) => { const p = [cx, ws[i]]; cx += ws[i] + gap; return p; });
  return { pos, body: sizes.map((z, i) => K.t(pos[i][0], y, o.word || W1(l), { size: f1(z), face, track: 0, fill: (o.c && o.c(i)) || INK })).join('') }; };

/* ---------- base times ratio to the power n ---------- */
const AG = l => l ? '钟' : 'Ag';
const power = (n, l) => { const b = 12, r = 1.333, ns = [-1, 0, 1, 2, 3, 4, 5], z = ns.map(k => step(b, r, k)), y = 102, st = stair(l, 30, y, 384, z, { word: AG(l), c: i => ns[i] === n ? BRONZE : INK }), f = n < 0 ? `12 ÷ 1.333 = ${f1(step(b, r, n))}` : n === 0 ? '12' : `12${' × 1.333'.repeat(n)} = ${f1(step(b, r, n))}`;
  return plate(444, 252, K.t(16, y + 58, 'n', { size: 9.5, face: 'grot', fill: MUTE }) + K.l(30, y + 24, 414, y + 24, LINE, .8) + ns.map((k, i) => { const on = k === n, x = st.pos[i][0]; return K.t(x, y + 42, f1(z[i]), { size: 12, w: on ? 700 : 400, face: U(l), fill: on ? BRONZE : INK }) + K.t(x, y + 58, String(k).replace('-', '−'), { size: 9.5, face: 'grot', fill: on ? BRONZE : MUTE }) + (on ? K.r(x, y + 22.8, Math.max(24, st.pos[i][1]), 2.4, BRONZE) : ''); }).join('') + st.body +
    K.t(30, 204, '12 × 1.333', { size: 18, w: 700, face: 'grot', fill: BRONZE }) + K.t(30 + K.tw('12 × 1.333', { size: 18, w: 700 }) + 1, 196, String(n).replace('-', '−'), { size: 12, w: 700, face: 'grot', fill: BRONZE }) + K.t(30, 226, f, { size: 12, face: 'grot', fill: INK, track: 0 })); };

/* ---------- seven ratios ---------- the letter a at the base size and four steps up */
const seven = l => { const xs = [156, 192, 238, 298, 374]; let y = 24, out = ''; const mx = K.M('trans').x; RATIOS.forEach(([r, n], i) => { const top = 12 * Math.pow(r, 4); y += Math.max(18, top * mx) + 14; out += K.t(24, y, String(r), { size: 12, w: 700, face: 'grot', fill: INK }) + K.t(66, y, n[l], { size: 10.5, face: U(l), fill: MUTE, track: 0 }) + xs.map((x, k) => K.t(x, y, 'a', { size: f1(12 * Math.pow(r, k)), face: 'trans', fill: k === 4 ? BRONZE : INK, track: 0 })).join('') + K.l(24, y + 7, 450, y + 7, LINE, .5) + K.t(450, y, f1(top), { size: 10.5, face: 'grot', a: 'end', fill: BRONZE }); });
  return plate(474, Math.ceil(y + 30), out); };

/* ---------- the slider: one page, any ratio ---------- */
const tryIt = (r, l) => { const S = roles(12, r), A = art(l, S, { x: 24, w: 240, h: 372, top: 24, r }), z = [S.title, S.intro, S.sub, S.text, S.cap];
  return fig(480, 408, K.sheet(18, 18, 288, 372, A.body, { bg: PAPER }) + z.map((v, i) => { const y = 78 + i * 72; return K.l(330, y + 14, 456, y + 14, K.ok(.74, .03, 168), .6) + K.t(330, y, AG(l), { size: f1(v), face: F(l), fill: INK, track: 0 }) + K.t(456, y, f1(v), { size: 12, w: 700, face: 'grot', a: 'end', fill: i ? INK : BRONZE }); }).join('')); };
const tryRead = (r, l) => { const c = 12 / r; return r < 1.17 ? [false, ['Too quiet: neighbouring sizes look like slips.', '起伏太小：相邻的字号看起来像误差。'][l]] : r <= 1.3 ? [true, ['Clear and compact. Good for apps, tables and long reading.', '清楚而紧凑。适合应用界面、表格和长文。'][l]] : r <= 1.42 ? [true, ['Lively. Good for magazines and web articles.', '有起伏。适合杂志和网页文章。'][l]] : [false, [`Loud. The caption falls to ${f1(c)} and the headings push the text away. Keep this for posters.`, `太响了。图注缩到${f1(c)}，标题把正文挤走了。这种比例留给海报。`][l]]; };

/* ---------- adding or multiplying ---------- */
const steps5 = (l, mul) => { const r = Math.pow(44 / 12, .25), z = [0, 1, 2, 3, 4].map(i => mul ? 12 * Math.pow(r, i) : 12 + 8 * i), y = 210, st = stair(l, 30, y, 240, z, { word: AG(l) });
  return plate(300, 264, st.pos.map(([x, w], i) => bell(x + w / 2, 102, z[i] * (l ? 1.15 : 1.3), BRONZE, PAPER)).join('') + K.l(24, 105.5, 276, 105.5, INK, .8) + st.body + st.pos.map(([x, w], i) => K.t(x + w / 2, 240, f1(z[i]), { size: 11, face: 'grot', a: 'middle', fill: MUTE }) + (i ? K.note((st.pos[i - 1][0] + st.pos[i - 1][1] / 2 + x + w / 2) / 2, 150, mul ? '×1.38' : '+8', { a: 'middle', size: 10.5 }) : '')).join('')); };

/* ---------- sizes on a staff ---------- a low note is a large bell and a large letter */
const staff = l => { const n = 6, r = 1.25, z = Array.from({ length: n }, (_, i) => 14 * Math.pow(r, n - 1 - i)), xs = [66, 140, 208, 270, 326, 378]; let out = ''; for (let i = 0; i < 5; i++) out += K.l(24, 60 + i * 24, 420, 60 + i * 24, INK, .7);
  out += xs.map((x, i) => bell(x, 178 - i * 22, z[i] * 1.35, BRONZE, PAPER)).join('') + K.l(420, 60, 420, 156, INK, .7) + K.l(24, 60, 24, 156, INK, .7);
  out += xs.map((x, i) => K.t(x, 264, AG(l), { size: f1(z[i]), face: F(l), a: 'middle', fill: INK, track: 0 }) + K.t(x, 292, f1(z[i]), { size: 10.5, face: 'grot', a: 'middle', fill: MUTE })).join('');
  return plate(444, 318, out); };

/* ---------- line height ---------- four sizes, two lines each. fall = the line height shrinks as the type grows and every one is a multiple of 6 */
const LEAD = [[12, 18], [16, 24], [21, 30], [38, 42]], LINES = [['A bell leaves the mould', 'a little too thick'], ['刚出模的钟壁', '总是略厚']];
const leads = (fall, l) => { let y = 24, out = ''; const rows = fall ? (l ? [...LEAD.slice(0, 3), [38, 48]] : LEAD) : [12, 16, 21.3, 37.9].map(z => [z, z * 1.5]), g = fall ? Array.from({ length: 46 }, (_, i) => K.l(108, 24 + i * 6, 372, 24 + i * 6, K.C.blue, .35, { op: .45 })).join('') : '';
  rows.forEach(([z, ld], i) => { const lines = !l && i === 3 ? ['A bell leaves', 'the mould'] : LINES[l]; y += ld; out += K.tt(i === 3 ? 107 : 108, y, lines, { size: z, lead: ld, face: F(l), fill: INK, track: K.track(z) }) + K.t(24, y, f1(z) + ' / ' + f1(ld), { size: 11, w: 700, face: 'grot', fill: INK, track: 0 }) + K.t(420, y, (ld / z).toFixed(2), { size: 11, w: 700, face: 'grot', a: 'end', fill: BRONZE }); y += ld + (fall ? 12 : 6); });
  return plate(444, 324, g + out); };

/* ---------- strands ---------- */
const arcs = (st, idx, y, c, label, up) => idx.slice(1).map((j, i) => { const a = st.pos[idx[i]], b = st.pos[j], x1 = a[0] + a[1] / 2, x2 = b[0] + b[1] / 2, h = Math.min(30, (x2 - x1) * .3); return K.p(`M${f1(x1)} ${y}Q${f1((x1 + x2) / 2)} ${f1(up ? y - h * 2 : y + h * 2)} ${f1(x2)} ${y}`, 'none', { stroke: c, sw: .9 }) + (label ? K.t((x1 + x2) / 2, up ? y - h - 5 : y + h + 12, label, { size: 10, w: 700, face: 'grot', a: 'middle', fill: c, track: 0 }) : ''); }).join('');
const strands = (two, l, hide) => { const y = 138, all = [12, 15, 18, 22.5, 27, 33.75, 40.5, 50.6], st = stair(l, 24, y, 396, all, { word: AG(l) }), shown = all.map((v, i) => two || i % 2 === 0);
  return plate(444, 264, all.map((v, i) => i === hide ? K.t(st.pos[i][0] + st.pos[i][1] / 2, y + 30, '?', { size: 18, w: 700, face: 'grot', a: 'middle', fill: BRONZE }) : shown[i] ? K.t(st.pos[i][0], y, AG(l), { size: f1(v), face: F(l), track: 0, fill: i % 2 ? BRONZE : INK }) + K.t(st.pos[i][0] + st.pos[i][1] / 2, y + 30, f1(v), { size: 11, w: 700, face: 'grot', a: 'middle', fill: i % 2 ? BRONZE : INK }) : '').join('') + arcs(st, [0, 2, 4, 6], y + 38, INK, '×1.5') + (two ? arcs(st, [1, 3, 5, 7], y - 48, BRONZE, '×1.5', 1) : '')); };
/* Chinese metal type: three strands, each doubling */
const HAO = [[6, '六号', 7.875], [5, '五号', 10.5], [4, '四号', 13.75], [3, '三号', 15.75], [2, '二号', 21], [1, '一号', 27.5], [0, '初号', 42]];
const hao = l => { const y = 114, c = [GREEN, BRONZE, INK, GREEN, BRONZE, INK, BRONZE], z = HAO.map(h => h[2] * 1.2), st = stair(1, 30, y, 384, z, { word: '钟', c: i => c[i], face: 'song' });
  return plate(444, 264, st.body + st.pos.map(([x, w], i) => K.t(x + w / 2, y + 26, l ? HAO[i][1] : ['No. 6', 'No. 5', 'No. 4', 'No. 3', 'No. 2', 'No. 1', 'Initial'][i], { size: 10.5, w: 700, face: U(l), a: 'middle', fill: c[i], track: 0 }) + K.t(x + w / 2, y + 41, f1(HAO[i][2]), { size: 10.5, face: 'grot', a: 'middle', fill: c[i] })).join('') + arcs(st, [1, 4, 6], y + 50, BRONZE, '×2') + arcs(st, [0, 3], y + 50, GREEN, '×2') + arcs(st, [2, 5], y + 50, INK, '×2')); };

/* ---------- the printers' sizes ---------- drawn one and a half times as large as life would be at one unit to the point */
const OLDN = [[6, 'Nonpareil'], [7, 'Minion'], [8, 'Brevier'], [9, 'Bourgeois'], [10, 'Long Primer'], [11, 'Small Pica'], [12, 'Pica'], [14, 'English'], [18, 'Great Primer']];
const printers = l => { let y = 24, out = ''; const k = 1.5; OLDN.forEach(([z, n]) => { y += Math.max(18, z * k * 1.05) + 7; out += K.t(24, y, String(z), { size: 11, w: 700, face: 'grot', fill: BRONZE }) + K.t(54, y, n, { size: z * k, face: 'trans', fill: INK, track: 0 }); });
  const bot = y; let x = 0; [[72, 0], [48, 1], [36, 2], [24, 3]].forEach(([z]) => { x += z * k * .77 + 0; }); const gap = (bot - 30 - x) / 3; let yy = 30; [24, 36, 48, 72].forEach(z => { yy += z * k * .77; out += K.t(270, yy, String(z), { size: 11, w: 700, face: 'grot', fill: BRONZE }) + K.t(298, yy, 'Be', { size: z * k, face: 'trans', fill: INK, track: 0 }); yy += gap; });
  return plate(462, bot + 30, K.l(252, 30, 252, bot, LINE, .8) + out); };

/* ---------- fluid sizes ---------- base 16 to 18 and ratio 1.2 to 1.333 between a window of 360 and one of 1280 */
const FL = [[4, ['Five bells', '五口钟']], [2, ['cast from one drawing', '出自同一张图纸']], [0, ['A larger bell sounds a lower note.', '钟越大，声音越低。']]];
const flSize = (n, w) => { const t = Math.max(0, Math.min(1, (w - 360) / 920)), a = step(16, 1.2, n), b = step(18, 1.333, n); return a + (b - a) * t; };
const fluid = (w, l) => { const x0 = 54, x1 = 420, y0 = 330, y1 = 210, X = v => x0 + (v - 300) / 1040 * (x1 - x0), Y = z => y0 - (z - 10) / 52 * (y0 - y1), cs = [INK, GREEN, BRONZE];
  return plate(444, 372, K.t(24, 202, ['Size', '字号'][l], { size: 10, w: 700, face: U(l), fill: MUTE }) + K.t(420, y0 + 30, ['Width of the window', '窗口宽度'][l], { size: 10, w: 700, face: U(l), a: 'end', fill: MUTE }) + FL.map(([n, s], i) => { const z = flSize(n, w), y = [72, 116, 150][i]; return K.t(i ? 24 : 24 - z * .04, y, s[l], { size: f1(z), face: F(l), fill: cs[i], track: K.track(z) }) + K.t(420, y, f1(z), { size: 12, w: 700, face: 'grot', a: 'end', fill: cs[i] }); }).join('') + K.l(24, 180, 420, 180, LINE, .8) +
    [20, 40, 60].map(v => K.l(x0, Y(v), x1, Y(v), LINE, .5) + K.t(x0 - 8, Y(v) + 3.5, String(v), { size: 10, face: 'grot', a: 'end', fill: MUTE })).join('') + FL.map(([n], i) => K.p(`M${f1(X(300))} ${f1(Y(flSize(n, 300)))}L${f1(X(360))} ${f1(Y(flSize(n, 360)))}L${f1(X(1280))} ${f1(Y(flSize(n, 1280)))}L${f1(X(1340))} ${f1(Y(flSize(n, 1340)))}`, 'none', { stroke: cs[i], sw: 1.8, join: 'round' }) + K.c(X(w), Y(flSize(n, w)), 4, cs[i])).join('') +
    K.l(X(w), y1 - 12, X(w), y0, NOTE, .7) + [360, 1280].map(v => K.t(X(v), y0 + 15, String(v), { size: 10, face: 'grot', a: 'middle', fill: MUTE })).join('') + (w > 460 && w < 1180 ? K.note(X(w), y0 + 15, String(w), { a: 'middle', size: 10 }) : '')); };

/* ---------- divide the neighbours ---------- a page, and beside it its sizes with the quotient between each two */
const divide = (S, r, l, proof = true) => { const z = [S.title, S.intro, S.sub, S.text, S.cap], A = art(l, S, { r: r || 1.333, x: 36, w: 228 }), k = .84, q = r ? null : 1;
  return fig(480, 372, K.sheet(18, 18, 300, 400, A.body, { bg: PAPER, s: k }) + z.map((v, i) => { const y = 62 + i * 66, last = i === z.length - 1, d = v / (z[i + 1] || 1), odd = q && !last; return K.t(306, y, AG(l), { size: f1(v), face: F(l), fill: INK, track: 0 }) + K.t(456, y, f1(v), { size: 12, w: 700, face: 'grot', a: 'end', fill: INK }) + (last || !proof ? '' : K.l(306, y + 32, 384, y + 32, K.ok(.74, .03, 168), .6) + K.t(396, y + 36, '÷ ' + d.toFixed(2), { size: 12, w: 700, face: 'grot', fill: odd ? K.C.no : K.C.yes })); }).join('')); };

/* ---------- by the number, by the eye ---------- two typefaces at one size, then matched by their x-heights */
const byEye = (match, l) => { const z = 40, zo = match ? K.alike('old', z) : z, y = 90, mx = K.M('grot').x * z, w1 = K.tw('bells', { size: z, face: 'grot', w: 500 }), xo = 36 + w1 + 18, rows = [['Open at noon', 'The great bell weighs two tonnes'], ['Tower closed', 'Ringing begins again in the spring']];
  return plate(444, 288, K.t(36, y, 'bells', { size: z, face: 'grot', w: 500, fill: INK }) + K.t(xo, y, 'and towers', { size: f1(zo), face: 'old', fill: BRONZE }) + K.guide(24, y - mx, 420, y - mx) + K.guide(24, y, 420, y) + K.t(36, y + 28, f1(z), { size: 11, w: 700, face: 'grot', fill: INK }) + K.t(xo, y + 28, f1(zo), { size: 11, w: 700, face: 'grot', fill: BRONZE }) + K.l(36, 144, 408, 144, LINE, .8) +
    rows.map(([a, b], i) => K.t(36, 180 + i * 36, a, { size: 12, w: 500, face: 'grot', fill: INK }) + K.t(144, 180 + i * 36, b, { size: match ? f1(K.alike('old', 12)) : 12, face: 'old', fill: BRONZE })).join('') + K.t(36, 256, '12', { size: 11, w: 700, face: 'grot', fill: INK }) + K.t(144, 256, match ? f1(K.alike('old', 12)) : '12', { size: 11, w: 700, face: 'grot', fill: BRONZE })); };
/* one size far outside the scale: 12, 16, and a numeral of 360 (Chinese: 270) */
const loud = (l) => fig(336, 436, K.sheet(18, 18, 300, 400, (l ? K.t(150, 306, '五', { size: 270, face: 'song', a: 'middle', fill: PAPER, w: 700, track: 0 }) : K.t(150, 336, '5', { size: 360, face: 'trans', a: 'middle', fill: PAPER, track: 0 })) +
  K.t(24, 38, ['Five bells, one hour', '五口钟，一小时'][l], { size: 16, w: 700, face: F(l), fill: PAPER }) + K.tt(24, 370, [['Sunday 4 May, 11 am', 'Old Tower, Mill Street'], ['5月4日 周日 11:00', '磨坊街 老钟楼']][l], { size: 12, lead: 15, face: F(l), fill: PAPER, track: 0 }), { bg: GREEN }));

/* ---------- a programme ---------- every step used, or three of them */
const PROG = [['Sunday 4 May', '5月4日 周日'], ['The Bells of', '钟楼'], ['Mill Street', '开放日'], ['A talk and an hour of ringing', '讲座与一小时鸣钟'], ['Old Tower, 11 am', '老钟楼 11:00'], ['Free entry', '免费入场'], ['Bring a warm coat', '请穿暖和些']];
const prog = (all, l, o = {}) => { const z = all ? [21.3, 28.4, 37.9, 9, 16, 28.4, 12] : [12, 37.9, 37.9, 12, 16, 16, 12], pre = all ? [0, 40, 42, 24, 72, 36, 24] : [0, 54, 42, 27, 96, 24, 24]; let y = 48; const X = 48;
  const out = PROG.map((t, i) => { y += pre[i]; return K.t(z[i] > 26 ? X - 1 : X, y, t[l], { size: z[i], face: F(l), fill: i === 1 || i === 2 ? GREEN : INK }) + (o.nums ? K.note(X - 10, y, f1(z[i]), { a: 'end', size: 10 }) : ''); }).join('');
  return out + bell(228, all ? 366 : 366, 72, BRONZE, PAPER); };

/* ---------- for the questions ---------- */
const four = (z, l) => { let y = 18; return plate(174, 228, z.map((v, i) => { y += 26 + v * .72; const o = K.t(18, y, AG(l), { size: f1(v), face: F(l), fill: INK, track: 0 }) + K.t(156, y, f1(v), { size: 24, w: 700, face: 'grot', a: 'end', fill: BRONZE, track: 0 }) + (i < 3 ? K.l(18, y + 13, 156, y + 13, LINE, .8) : ''); return o; }).join('')); };
const next = (b, r, l, ans) => { const z = [0, 1, 2].map(k => step(b, r, k)), xs = [36, 120, 216, 330], show = ans ? [...z, step(b, r, 3)] : z; return plate(444, 204, xs.map((x, i) => show[i] ? K.t(x, 96, AG(l), { size: f1(show[i] * 1.4), face: F(l), track: 0, fill: i === 3 ? BRONZE : INK }) + K.t(x, 144, f1(show[i]), { size: 14, w: 700, face: 'grot', fill: i === 3 ? BRONZE : INK }) : K.t(x, 144, '?', { size: 27, w: 700, face: 'grot', fill: BRONZE })).join('') + K.l(24, 122, 420, 122, LINE, .8) + (ans ? [0, 1, 2].map(i => K.note((xs[i] + xs[i + 1]) / 2 + 6, 144, '×' + r, { a: 'middle', size: 11 })).join('') : '')); };
const pairOf = (a, b, l, q) => plate(336, 180, K.t(36, 100, AG(l), { size: a * 1.6, face: F(l), fill: INK, track: 0 }) + K.t(168, 100, AG(l), { size: b * 1.6, face: F(l), fill: INK, track: 0 }) + K.l(24, 118, 312, 118, LINE, .8) + K.t(36, 144, f1(a), { size: 14, w: 700, face: 'grot', fill: INK }) + K.t(168, 144, f1(b), { size: 14, w: 700, face: 'grot', fill: INK }) + (q ? K.note(300, 144, `${f1(b)} ÷ ${f1(a)} = ${q}`, { a: 'end', size: 11 }) : ''));
const ROWS = [['Oak Tower', '橡树塔', '9.15', '9:15'], ['Mill Street', '磨坊街', '10.00', '10:00'], ['Old Harbour', '老港口', '10.30', '10:30'], ['Saint Anne', '圣安妮', '11.00', '11:00'], ['North Gate', '北门', '12.15', '12:15'], ['Town Hall', '市政厅', '13.00', '13:00']].map(([a, b, c, d]) => [a, b, 'Bells at ' + c, d + ' 鸣钟']);
const panel = (r, l) => { const S = [2, 1, 0].map(k => step(12, r, k + (k === 2 ? 1 : 0))), m = K.M('grot').cap; let y = 24 + S[0] * m, out = K.t(18, y, ['Today', '今天'][l], { size: f1(S[0]), w: 700, face: U(l), fill: GREEN }); y += 16; for (const q of ROWS) { const h = S[1] * 1.25 + 12 * 1.35 + 10; out += K.l(18, y, 182, y, LINE, .8) + K.t(18, y + S[1] * 1.15, q[l], { size: f1(S[1]), w: 600, face: U(l), fill: INK }) + K.t(18, y + S[1] * 1.15 + 17, q[2 + l], { size: 12, face: U(l), fill: MUTE }); y += h; }
  return fig(224, 304, K.sheet(12, 12, 200, 280, out, { bg: PAPER })); };
const phone = (z, l) => { const t = l ? '五口钟出自同一张图纸' : 'Five bells, one drawing', ls = wrap(t, 164, { size: z, face: F(l), track: K.track(z) }), y0 = 24 + z * .8, ld = z * (l ? 1.2 : 1.1); return fig(224, 304, K.sheet(12, 12, 200, 280, K.tt(18, y0, ls, { size: z, lead: ld, face: F(l), fill: INK, track: K.track(z) }) + K.tt(18, y0 + (ls.length - 1) * ld + 32, wrap(T.text[l], 164, { size: 15, face: F(l), track: 0 }), { size: 15, lead: 22, face: F(l), fill: INK, track: 0 }), { bg: PAPER })); };
const MORE = ['The founder shapes the mould with a board cut to the curve. It turns on a pole and the clay takes its form. A larger board gives a larger bell.', '铸钟人用一块切出曲线的木板刮出泥范。木板绕着立柱转动，泥就有了形状。换一块更大的板，就得到更大的钟，而曲线始终不变。'];
/* two columns on one step of 18; g1, g2 = the distance down to the heading and from it to the text. 36 + 18 keeps the step, 30 + 16 loses it. */
const twoCol = (g1, g2, l, grid) => { const o = { size: 12, face: F(l), track: 0 }, L = 18, y0 = 36, a = wrap(T.text[l], 114, o), b = wrap(MORE[l], 114, o), y1 = y0 + 2 * L + g1 + g2;
  return plate(300, 240, (grid ? Array.from({ length: 11 }, (_, i) => K.l(18, y0 + i * L, 282, y0 + i * L, K.C.blue, .5, { op: .6 })).join('') : '') + K.tt(24, y0, a.slice(0, 3), { ...o, lead: L, fill: INK }) + K.t(24, y0 + 2 * L + g1, ['Tuning', '调音'][l], { size: 16, w: 700, face: F(l), fill: GREEN }) + K.tt(24, y1, a.slice(3, 8), { ...o, lead: L, fill: INK }) + K.tt(162, y0, b.slice(0, 10), { ...o, lead: L, fill: INK })); };
const lead2 = (k, l) => { const z = l ? 38 : 34; return plate(240, 156, K.tt(24, 63, l ? ['五口钟出自', '同一张图'] : ['Five bells,', 'one curve'], { size: z, lead: z * k, face: F(l), fill: INK, track: K.track(z) })); };

const SRC = [' The picture is the game’s own.', '图为游戏自绘。'];
LS.add({ id: 'scales', n: ['Type scales and ratios', '字号阶梯与比例'], pic: 'tune',
  sum: ['A small set of sizes, each a fixed step from the next. Choose the step, round it, and know when one size may leave the set.', '一小组字号，相邻两个之间的倍数固定不变。选定倍数，取整，也要知道什么时候可以让一个字号离开这一组。'],
  plates: [
    { id: 'idea', k: 'idea', h: ['A set of sizes, not any size', '一组字号，而不是随便哪个字号'],
      p: [['A type scale is a short list of sizes that belong together. Each is the one below it multiplied by the same number. That number is the ratio.', '字号阶梯是一张简短的清单，上面的字号彼此相关：每一个都等于下面一个乘以同一个数。这个数就叫比例。'],
        ['On the left every size was chosen by feel: 10, 12, 13, 19, 33. The subheading is one unit larger than the text, which looks like a slip. On the right all sizes come from one list, 12 times 1.333 again and again, and each level is clearly a level.', '左边的每个字号都凭感觉选定：10、12、13、19、33。小标题只比正文大一个单位，看上去像误差。右边的字号全部来自同一张清单，从12开始不断乘以1.333，每一级都清楚地成为一级。']],
      fig: { k: 'duo', bad: l => sheet(art(l, MESS, { nums: 1 }).body), good: l => sheet(art(l, roles(12, 1.333, 4), { nums: 1 }).body) } },
    { id: 'power', k: 'how', h: ['Base times ratio, n times', '基准乘以比例，乘n次'],
      p: [['Start with the base: the size of the running text, because that is what people read most. Here it is 12. Then choose a ratio, here 1.333.', '先定基准，也就是正文的字号，因为读者读得最多的就是正文。这里是12。然后选一个比例，这里是1.333。'],
        ['Step n of the scale is the base times the ratio to the power n. Two steps up means multiply twice. One step down means divide once: that is the caption.', '第n级等于基准乘以比例的n次方。往上两级，就乘两次。往下一级，就除一次：那是图注的字号。'],
        ['Move along the steps and read the sum under the line.', '沿着台阶移动，看看线下面的算式。']],
      fig: { k: 'slide', min: -1, max: 5, step: 1, start: 2, label: ['Step n', '第n级'], svg: power, unit: v => String(v).replace('-', '−'), read: (v, l) => [[ 'One step down: captions and notes.', '下一级：图注和注释。'], ['Step 0: the base, the running text.', '第0级：基准，也就是正文。'], ['One step up: subheadings.', '上一级：小标题。'], ['Two steps up: an introduction, a small heading.', '上两级：导语或较小的标题。'], ['Three steps up: headings.', '上三级：标题。'], ['Four steps up: the title of a page.', '上四级：一页的大标题。'], ['Five steps up: a cover or an opening page.', '上五级：封面或篇章首页。']][v + 1][l] } },
    { id: 'seven', k: 'how', h: ['Seven ratios and their names', '七种比例和它们的名字'],
      p: [['These ratios are used most. All rows start at 12 and climb four steps, so the last letter shows what each ratio does in the end.', '这些是最常用的比例。每一行都从12开始，往上走四级，最后那个字母显示出每种比例最终的效果。'],
        ['Most are named after musical intervals, because the numbers are the same: two strings of equal kind whose lengths are 3 to 2 sound a fifth apart, and 3 ÷ 2 is 1.5. The ratio 1.414 is the square root of 2, the shape of A4 paper.', '它们大多以音程命名，因为数字相同：两根同样的弦，长度为3比2，听起来相差一个五度，而3÷2就是1.5。1.414是2的平方根，也是A4纸的长宽比。']],
      list: [['1.125 to 1.2: apps, tables, dense pages with many small differences.', '1.125到1.2：应用界面、表格、小差别很多的密集页面。'], ['1.25 to 1.333: articles, books, reports.', '1.25到1.333：文章、图书、报告。'], ['1.414 to 1.618: posters, covers, pages with few words.', '1.414到1.618：海报、封面、字数很少的页面。']],
      fig: { k: 'svg', svg: seven } },
    { id: 'try', k: 'how', h: ['One page, any ratio', '同一页，换任何比例'],
      p: [['The text stays at 12. Everything else follows the ratio: the caption one step down, the subheading one step up, the introduction two, the title three.', '正文始终是12。其余都跟随比例：图注下一级，小标题上一级，导语上两级，标题上三级。'],
        ['Go slowly from the left. First the levels are too alike to tell apart. Then they separate. Then the title fills the page, the caption becomes unreadable, and there is hardly any room left for the article.', '从左边慢慢拖。一开始各级太像，分不清。接着它们拉开了。再往后，标题占满页面，图注小到读不清，文章几乎没有地方可放。'],
        ['A ratio is a choice about the content: how much there is to read, and how loud the page should speak.', '选比例，其实是在判断内容：有多少要读，页面应该用多大的声音说话。']],
      fig: { k: 'slide', min: 1.1, max: 1.62, step: .01, start: 1.12, label: ['Ratio', '比例'], svg: tryIt, unit: v => v.toFixed(2), read: tryRead } },
    { id: 'why', k: 'why', h: ['Why multiply and not add', '为什么用乘，不用加'],
      p: [['The eye compares by proportion. A bell of 20 beside one of 12 is a great difference. A bell of 44 beside one of 36 is hardly any, though 8 were added both times.', '眼睛按比例作比较。20的钟放在12的旁边，差别很大。44的钟放在36的旁边，几乎看不出差别，虽然两次都只加了8。'],
        ['So equal additions look like steps that get smaller and smaller. Equal multiplications look like equal steps. The nineteenth-century physiologist Ernst Heinrich Weber found the same with weights in the hand: what we notice is the relative change.', '所以，每次加同样多，台阶看起来越来越小；每次乘同样多，台阶看起来才相等。十九世纪的生理学家恩斯特·海因里希·韦伯用手掂重物时发现了同样的规律：我们注意到的是相对的变化。'],
        ['A set also saves work. With six sizes to choose from, most decisions are already made.', '一组固定的字号还能省事。只有六个字号可选，大部分决定就已经做好了。']],
      fig: { k: 'duo', a: l => steps5(l, 0), b: l => steps5(l, 1), cap: [['Add 8: steps shrink', '每次加8：台阶越来越小'], ['Times 1.38: even steps', '每次乘1.38：台阶均匀']] } },
    { id: 'music', k: 'real', h: ['A scale, like a scale in music', '像音阶一样的字号阶梯'],
      p: [['In 1992 the poet and typographer Robert Bringhurst published a handbook that many designers still keep within reach. He compares a set of type sizes to a musical scale. A composer could use any pitch, but agrees on a few, and melody becomes possible because the steps are known.', '1992年，诗人兼字体排印师罗伯特·布林赫斯特出版了一本手册，至今仍是许多设计师的案头书。他把一组字号比作音阶。作曲家本可以使用任何音高，却约定只用其中几个；正因为台阶是已知的，旋律才成为可能。'],
        ['Bells make the comparison visible. A lower note needs a larger bell. Here each bell is 1.25 times as wide as the next, and the letters under them follow the same step.', '钟让这个比喻看得见。音越低，钟越大。这里每口钟的宽度都是后一口的1.25倍，下面的字也按同样的倍数变化。']],
      src: ['The idea is from Robert Bringhurst, The Elements of Typographic Style, 1992.' + SRC[0], '观点出自罗伯特·布林赫斯特《字体排印风格要素》，1992年。' + SRC[1]], fig: { k: 'svg', svg: staff } },
    { id: 'lead', k: 'how', h: ['Round the sizes, then fit the lines', '先取整字号，再配行高'],
      p: [['The sum gives 21.33 and 37.93. Nobody sees the decimals, so round them: 21 and 38. Rounding is not cheating. The step only has to look equal.', '算出来的是21.33和37.93。没有人看得出小数，所以取整：21和38。取整不是作弊，台阶只需要看起来相等。'],
        ['Line height does not follow the ratio. Small text needs about 1.5 times its size, because long lines need a clear path back. Large type has few words in a line, and at 1.5 it falls apart. So line height falls from about 1.5 for text to about 1.1 for titles. Chinese titles need a little more, about 1.25.', '行高不跟随比例。小字需要大约1.5倍，因为行很长，视线需要一条清楚的回路。大字每行只有几个字，用1.5倍就会散开。所以行高从正文的约1.5倍，降到标题的约1.1倍。中文标题需要略多一些，约1.25倍。'],
        ['Make every line height a multiple of one small unit, here 6, and all the lines land on one grid.', '让每个行高都是同一个小单位的倍数，这里是6，所有的行就都落在同一套网格上。']],
      fig: { k: 'flip', states: [{ n: ['1.5 for every size', '一律1.5倍'], key: 'same', svg: l => leads(0, l) }, { n: ['Rounded and falling', '取整并递减'], key: 'fall', svg: l => leads(1, l) }] } },
    { id: 'strands', k: 'how', h: ['Two strands, more sizes', '两股阶梯，字号更多'],
      p: [['A large ratio leaves wide gaps: nothing between 12 and 18, nothing between 18 and 27. Instead of inventing a size, start a second scale from another base with the same ratio. The two strands interlock.', '比例大，空隙也大：12和18之间没有字号，18和27之间也没有。与其临时编一个，不如用同样的比例，从另一个基准再起一条阶梯。两股阶梯互相交错。'],
        ['Le Corbusier built his Modulor, published in 1950, in this way: a red and a blue series of measures, both on the golden ratio.', '勒·柯布西耶在1950年发表的“模度”就是这样构成的：红、蓝两列尺寸，都以黄金比例递增。'],
        ['Traditional Chinese metal type has three strands, and each one doubles: No. 5 is 10.5 points, No. 2 is 21, the Initial size is 42.', '传统的中文铅字号数有三股，每一股都成倍增加：五号是10.5点，二号是21点，初号是42点。']],
      fig: { k: 'flip', states: [{ n: ['One strand', '一股'], key: 'one', svg: l => strands(0, l) }, { n: ['Two strands', '两股'], key: 'two', svg: l => strands(1, l) }, { n: ['Chinese metal type', '中文铅字号数'], key: 'hao', svg: hao }] } },
    { id: 'printers', k: 'real', h: ['The sizes in the printer’s case', '印刷厂字盘里的字号'],
      p: [['Metal type had to be cast and stored size by size, so a printer owned only a few. The usual series was 6, 7, 8, 9, 10, 11, 12, 14, 16, 18, 21, 24, 36, 48, 60, 72 points. Many programs still offer much the same list.', '金属活字的每个字号都要单独铸造和存放，所以印刷厂只备少数几种。常见的一组是6、7、8、9、10、11、12、14、16、18、21、24、36、48、60、72点。许多软件的字号菜单至今仍与它相近。'],
        ['The steps are 1 point at the bottom and 12 at the top. That is no exact ratio, but it follows the same instinct: the larger the type, the larger the step.', '小字每级差1点，大字每级差12点。这不是精确的比例，却出于同一种直觉：字越大，台阶也越大。'],
        ['Before points were common, sizes had names. English printers said nonpareil, brevier and pica. In 1886 the type founders of the United States agreed on the point.', '点数普及之前，字号用名字称呼。英语世界的印刷工人说nonpareil、brevier和pica。1886年，美国的铸字厂商统一采用了点制。']],
      src: ['The traditional sizes and names of English and American printers; American point system, 1886.' + SRC[0], '英美印刷业的传统字号及其名称；美国点制，1886年。' + SRC[1]], fig: { k: 'svg', svg: printers } },
    { id: 'fluid', k: 'how', h: ['Sizes that move with the window', '随窗口变化的字号'],
      p: [['A phone is narrow and held close. A title that is right on a desk would break into single words there. The text hardly has to change, the title must change a lot.', '手机屏幕窄，离眼睛也近。桌面上合适的标题，到了手机上会断成一行一个词。正文几乎不用变，标题却要变很多。'],
        ['So use two scales. Here the small window has base 16 and ratio 1.2, the wide one base 18 and ratio 1.333. Between them every size grows in a straight line. On the web this is written with the CSS function clamp: a smallest size, a growing one, a largest one.', '所以用两套阶梯。这里窄窗口的基准是16，比例1.2；宽窗口的基准是18，比例1.333。两者之间，每个字号沿直线增长。在网页里用CSS函数clamp来写：最小值、增长值、最大值。'],
        ['Drag the window wider and compare the slopes.', '把窗口拉宽，比较三条线的斜度。']],
      fig: { k: 'slide', min: 320, max: 1320, step: 20, start: 360, label: ['Width of the window', '窗口宽度'], svg: fluid, unit: v => String(v), read: (v, l) => { const q = flSize(4, v) / flSize(0, v); return [`The title is ${q.toFixed(1)} times the text.`, `标题是正文的${q.toFixed(1)}倍。`][l]; } } },
    { id: 'divide', k: 'measure', h: ['Divide the neighbours', '用相邻的字号相除'],
      p: [['To test any page, list its sizes from large to small and divide each by the next. On screen the browser’s inspector gives the sizes. On paper, measure capital heights with a ruler: their quotients are the same.', '要检验一个页面，就把它的字号从大到小列出来，每一个除以下一个。在屏幕上，浏览器的检查工具会给出字号。在纸上，用尺子量大写字母的高度：相除的结果相同。'],
        ['Equal quotients mean one scale. A quotient that is the square of the others, 1.78 beside 1.33, only means that a step was skipped. Quotients under about 1.1 are sizes nobody will tell apart: join them.', '商都相等，说明用的是同一套阶梯。如果某个商恰好是其他商的平方，例如1.33旁边出现1.78，只说明跳过了一级。商低于约1.1，说明这两个字号没人分得清：把它们合并。']],
      fig: { k: 'flip', states: [{ n: ['One ratio', '一种比例'], key: 'one', svg: l => divide(roles(12, 1.333), 1.333, l) }, { n: ['Sizes by feel', '凭感觉'], key: 'mess', svg: l => divide(MESS, 0, l) }] } },
    { id: 'break', k: 'break', h: ['When the eye overrules the number', '眼睛可以推翻数字'],
      p: [['The number measures the body of the type, not the letters on it. In this pair the small letters of the serif are much lower than those of the sans. At the same number it looks a size smaller. Match the heights of the small letters, and let the numbers differ.', '字号量的是字身，不是字身上的字母。在这一组里，衬线体的小写字母比无衬线体矮得多。数字相同，它却显得小一号。应当让小写字母的高度一致，数字就由它不同。'],
        ['The other exception is the poster voice. One size leaves the scale altogether, 20 or 30 times the text. It works because the rest is strict: two small sizes, one margin.', '另一个例外是海报的声音。一个字号完全离开阶梯，达到正文的20倍、30倍。它能成立，是因为其余部分很严格：两个小字号，一条边距。']],
      fig: { k: 'flip', states: [{ n: ['Same number', '数字相同'], key: 'num', svg: l => byEye(0, l) }, { n: ['Same look', '看起来相同'], key: 'eye', svg: l => byEye(1, l) }, { n: ['The poster voice', '海报的声音'], key: 'loud', svg: loud }] } },
    { id: 'miss', k: 'miss', h: ['Using every step', '把每一级都用上'],
      p: [['A scale is a store, not a list to be used up. On the left all six sizes come from one ratio, and the page still has no order: seven lines, six voices. On the right three sizes do the work, and lines of equal rank have equal size.', '阶梯是仓库，不是必须用完的清单。左边的六个字号都来自同一个比例，页面却仍然没有秩序：七行字，六种声音。右边只用三个字号，地位相同的行字号也相同。']],
      list: [['Choosing a ratio first and the text size afterwards. The text comes first.', '先选比例，后定正文字号。正文应该先定。'], ['Adding “just one” size between two steps.', '在两级之间“只加一个”字号。'], ['Letting the scale push captions below a readable size.', '任由阶梯把图注压到读不清的大小。'], ['Keeping one line height for all sizes.', '所有字号共用一个行高倍数。']],
      fig: { k: 'duo', bad: l => sheet(prog(1, l, { nums: 1 })), good: l => sheet(prog(0, l, { nums: 1 })) } },
    { id: 'look', k: 'look', h: ['What to look for', '测验时看什么'],
      p: [['In the test you will continue a scale, find the ratio between two sizes, and judge which ratio suits a page.', '测验会让你把一套阶梯接着写下去，求出两个字号之间的比例，并判断哪种比例适合某个页面。']],
      list: [['Divide neighbours. Equal quotients, one scale.', '相邻的相除。商相等，就是同一套阶梯。'], ['Multiply to go up, divide to go down. Never add.', '往上用乘，往下用除，不用加。'], ['Much to read: small ratio. Few words: large ratio.', '内容多，比例小。字数少，比例大。'], ['The larger the type, the smaller its line height in proportion.', '字越大，行高的倍数越小。'], ['Three or four sizes are enough for one page.', '一页有三四个字号就够了。']],
      fig: { k: 'svg', svg: l => divide(roles(12, 1.333), 1.333, l) } }
  ],
  cards: [
    { id: 'c1', at: 'power', make: R => { const [b, r] = [[12, 1.5], [10, 1.5], [14, 1.5], [12, 1.4], [16, 1.4], [15, 1.4]][Math.floor(R() * 6)], z = [0, 1, 2, 3, 4].map(k => step(b, r, k)), add = z[2] + (z[2] - z[1]), n = [z[3], add, z[4]].map(f1);
      return { q: ['These sizes belong to one scale. Which size comes next?', '这几个字号属于同一套阶梯。下一个是多少？'], fig: l => next(b, r, l, 0), after: l => next(b, r, l, 1), opts: n.map(v => [v, v]), a: 0,
        why: [`${f1(z[1])} ÷ ${b} is ${r}, and so is ${f1(z[2])} ÷ ${f1(z[1])}. Multiply once more: ${f1(z[2])} × ${r} = ${n[0]}.`, `${f1(z[1])} ÷ ${b} 等于${r}，${f1(z[2])} ÷ ${f1(z[1])} 也是。再乘一次：${f1(z[2])} × ${r} = ${n[0]}。`], wrong: [null, ['This adds the last difference again. A scale multiplies.', '这是把上一次的差再加一遍。阶梯用的是乘法。'], ['This is two steps up, not one.', '这是往上两级，不是一级。']] }; } },
    { id: 'c2', at: 'divide', make: R => { const [b, r] = [[12, 1.5], [10, 1.6], [14, 1.4], [16, 1.4], [12, 1.6]][Math.floor(R() * 5)], g = [0, 1, 2, 3].map(k => step(b, r, k)), d = (g[3] - b) / 3, add = [0, 1, 2, 3].map(k => b + d * k), mess = [b, b * 1.12, g[2] * 1.12, g[3]].map(Math.round);
      return { q: ['Which set of sizes is built on one ratio?', '哪一组字号建立在同一个比例上？'], a: 0, pics: [l => four(g, l), l => four(add, l), l => four(mess, l)],
        why: [`Divide each size by the one before it: here the answer is ${r} every time. In the set ${add.map(f1).join(', ')} the same amount is added each time, so the quotients fall. In the remaining set they jump about.`, `把每个字号除以前一个：这一组每次都得${r}。${add.map(f1).join('、')}这一组每次加的数相同，商就越来越小。剩下那一组的商忽大忽小。`] }; } },
    { id: 'c3', at: 'divide', make: R => { const all = [1.2, 1.25, 1.333, 1.5], i = Math.floor(R() * 4), r = all[i], a = [12, 16, 20, 24][Math.floor(R() * 4)], b = step(a, r, 1), other = all.filter(v => v !== r), o = [r, other[(i + 1) % 3], other[(i + 2) % 3]];
      return { q: ['What is the ratio between these two sizes?', '这两个字号之间的比例是多少？'], fig: l => pairOf(a, b, l), after: l => pairOf(a, b, l, r), opts: o.map(v => [String(v), String(v)]), a: 0, why: [`Divide the larger by the smaller: ${f1(b)} ÷ ${a} = ${r}.`, `用大的除以小的：${f1(b)} ÷ ${a} = ${r}。`] }; } },
    { id: 'c4', at: 'seven', q: ['A tower app lists the bells of the day. People want to see as many entries as possible at once. Which ratio suits it?', '这个应用列出当天的鸣钟安排。使用者想一眼看到尽可能多的条目。哪种比例合适？'], a: 0, pics: [l => panel(1.2, l), l => panel(1.414, l), l => panel(1.618, l)],
      why: ['The small ratio still separates title, name and time, and it shows the most entries. The larger ratios spend the screen on the heading and the names.', '小比例仍然能分清标题、名称和时间，显示的条目也最多。比例更大时，屏幕都花在了标题和名称上。'] },
    { id: 'c5', at: 'try', q: ['The sizes of this page follow one ratio exactly. What is still wrong?', '这一页的字号严格遵循同一个比例。问题还出在哪里？'], fig: l => tryIt(1.1, l), a: 1, opts: [['The title pushes the text off the page', '标题把正文挤出了页面'], ['Neighbouring levels look almost the same', '相邻的层级看起来几乎一样'], ['The caption is far too small to be read', '图注太小，根本读不清']],
      why: ['The ratio is 1.1. Each level is only a tenth larger than the next, and the eye takes that for a slip. A ratio of 1.25 or 1.333 would separate them.', '比例是1.1。每一级只比下一级大十分之一，眼睛会把它当成误差。用1.25或1.333就能拉开。'] },
    { id: 'c6', at: 'lead', q: ['Which title has the right line height?', '哪个标题的行高合适？'], a: 1, pics: [l => lead2(1.6, l), l => lead2(l ? 1.2 : 1.12, l), l => lead2(l ? .92 : .82, l)],
      why: ['Large type needs little: about 1.1 times its size, a little more in Chinese. At 1.6, right for small text, the two lines fall apart. Below 1 the lines touch.', '大字需要的行高很小：约1.1倍，中文略多一些。1.6倍适合小字，用在这里两行就散开了。低于1倍，两行会碰到一起。'] },
    { id: 'c7', at: 'lead', q: ['Look across from the left column to the right one. On which page do all lines of text share one grid?', '从左栏横着看到右栏。哪一页的正文各行都落在同一套网格上？'], a: 0, pics: [l => twoCol(36, 18, l), l => twoCol(30, 16, l)],
      why: ['The line height is 18. On this page the heading takes 36 above and 18 below, whole steps, so the text after it is level with the other column. On the other page it takes 30 and 16, and every line after it is off.', '行高是18。这一页的小标题上方占36，下方占18，都是整步，所以后面的正文与右栏齐平。另一页占的是30和16，后面每一行都错开了。'] },
    { id: 'c8', at: 'break', q: ['Both typefaces are set at the same number, but the serif looks smaller. What should be done?', '两种字体设的数字相同，衬线体却显得小。应该怎么办？'], fig: l => byEye(0, l), after: l => byEye(1, l), a: 2, opts: [['Nothing: the same number is the same size', '不用管：数字相同，大小就相同'], ['Set the sans in bold as well', '把无衬线体也加粗'], ['Enlarge the serif until the small letters match', '放大衬线体，直到小写字母一样高']],
      why: ['The number measures the body, not the letters. Between the dashed lines you can see that the small letters of the serif are lower. Match them, and the two read as one size.', '数字量的是字身，不是字母。从虚线之间可以看到，衬线体的小写字母更矮。让它们一样高，两种字体读起来才是同一个大小。'] },
    { id: 'c9', at: 'break', q: ['The small texts are 12 and 16. The numeral is more than 20 times larger. Is that a mistake?', '小字是12和16，数字却大了20倍以上。这是失误吗？'], fig: loud, a: 0, opts: [['No. One size speaks, the rest stay strict', '不是。一个字号发声，其余保持严格'], ['Yes. Every size must be the next step of the scale', '是。每个字号都必须是阶梯上的下一级'], ['Yes. A numeral may never be larger than a title', '是。数字永远不能比标题大']],
      why: ['A single size far outside the scale is the voice of a poster. It holds because everything else is small, few and on one margin.', '单独一个远远超出阶梯的字号，就是海报的声音。它能成立，是因为其余内容小、少，而且守着同一条边距。'] },
    { id: 'c10', at: 'miss', q: ['Every size here comes from one scale, yet the page has no order. What is the best repair?', '这里的字号都来自同一套阶梯，页面却没有秩序。最好的改法是什么？'], fig: l => sheet(prog(1, l, { nums: 1 })), after: l => sheet(prog(0, l, { nums: 1 })), a: 1, opts: [['Choose a larger ratio for all the sizes', '给所有字号换一个更大的比例'], ['Use fewer steps and repeat them', '少用几级，并重复使用'], ['Add a size between 16 and 21.3', '在16和21.3之间再加一个字号']],
      why: ['Seven lines use six sizes, so no two lines look related. With three sizes, lines of equal rank look equal and the title stands alone.', '七行字用了六个字号，没有哪两行看起来有关系。只用三个字号，地位相同的行就显得相同，标题也独自突出。'] },
    { id: 'c11', at: 'strands', q: ['The upper strand has its own steps. Which size is missing?', '上面那一股有自己的台阶。缺的是哪个字号？'], fig: l => strands(1, l, 7), after: l => strands(1, l), a: 0, opts: [['50.6', '50.6'], ['60.8', '60.8'], ['41.8', '41.8']],
      why: ['The strand starts at 15 and multiplies by 1.5: 15, 22.5, 33.75, 50.6. The number 60.8 belongs to the other strand.', '这一股从15开始，每次乘1.5：15、22.5、33.75、50.6。60.8属于另一股。'], wrong: [null, ['That is 40.5 × 1.5: the next step of the lower strand.', '那是40.5 × 1.5，是下面那一股的下一级。'], ['That adds 8 to 33.8. A strand multiplies.', '那是在33.8上加8。阶梯用的是乘法。']] },
    { id: 'c12', at: 'fluid', q: ['The same article on a phone. Which title size works?', '同一篇文章放到手机上。哪个标题字号合适？'], a: 1, pics: [l => phone(56, l), l => phone(l ? 32 : 28, l), l => phone(l ? 16 : 15, l)],
      why: ['It is clearly larger than the text, keeps its words whole and leaves room to start reading. The largest one is the desktop size: it fills the screen. The smallest one is hardly a title.', '它明显比正文大，标题没有被撑散，也留出了开始阅读的地方。最大的那个是桌面字号，占满了屏幕。最小的那个几乎不像标题。'] }
  ] });
})(globalThis);
