/* Lesson: setting Chinese and Latin together. One small paper museum and what it prints in two languages: labels, posters, a leaflet.
   The specimens mix both scripts in both versions of the game; only the notes are translated. Chinese is drawn in the reader's own Hei, Song and Kai, one glyph to one place (every body is one em), Latin in the embedded faces.
   Look: white paper on a field of joss-paper gold, brown-black ink. Latin faces: Inter ('grot') with Hei, EB Garamond ('old') with Song. */
(function (root) {
'use strict';
const G = root.GD || require('./core.js'), K = root.KIT || require('./kit.js'), LS = root.LESSONS || require('./lessons.js');
/* ink on paper 16:1, ink on gold 9:1 */
const PAPER = K.ok(.985, .006, 95), GOLD = K.ok(.83, .125, 82), DESK = K.ok(.88, .07, 86), INK = K.ok(.22, .02, 55), MUTE = K.ok(.47, .025, 65), RULE = K.ok(.84, .03, 85), PALE = K.ok(.945, .035, 88), NOTE = K.C.note;
const r2 = v => Math.round(v * 100) / 100;

/* ---------- drawing ---------- */
const plate = (body, bg = PAPER) => K.fig(480, 400, K.sheet(18, 18, 444, 364, '', { bg }) + body, { bg: DESK });
const half = (body, bg = PAPER, over = '') => K.fig(336, 436, K.sheet(18, 18, 300, 400, body, { bg }) + over, { bg: DESK });
const mini = (body, bg = PAPER) => K.fig(224, 224, K.sheet(12, 12, 200, 200, body, { bg }), { bg: DESK });
const small = (x, y, s, o = {}) => K.t(x, y, s, { size: 12, fill: MUTE, track: 0, ...o });
const name = (x, y, s, o = {}) => K.t(x, y, s, { size: 12, w: 700, fill: INK, track: 0, ...o });
/* Chinese, one glyph at each of the places xs: nothing the reader's font or browser does to neighbouring marks can move them */
const hz = (xs, y, s, o = {}) => K.t(0, y, s, { face: 'hei', fill: INK, track: 0, ...o }).replace(' x="0"', ` x="${xs.map(r2).join(' ')}"`);
const zh = (x, y, s, o = {}) => { const z = o.size || 12, st = z * (1 + (o.track || 0)); return hz([...s].map((_, i) => x + i * st), y, s, { ...o, track: 0 }); };
const la = (x, y, s, o = {}) => K.t(x, y, s, { face: 'grot', fill: INK, track: 0, ...o });
/* where the body of a character lies: from .88 above the Latin baseline to .12 below it; its middle is .38 above */
const TOP = .88, MID = .38;
const drop = (k, f = 'grot') => K.M(f).cap * k / 2 - MID;   /* how far the Latin baseline sinks, in parts of the Chinese size, so that capitals enlarged k times stay in the middle of the characters */

/* ---------- mixed setting ---------- text is a string; every run of Latin letters or figures is one unit, every Chinese character one em.
   o = { size, zf (Chinese face), lf (Latin face), k (Latin size against Chinese), gap (between the scripts, in em), lead, just, w (weight), lw (Latin weight), hang, loose (let a mark open a line), indent, dy (Latin baseline shift; default: centred), fill, lt (Latin fill) } */
const CLOSE = /[，。、；：？！）》」』]/, MARK = /[，。、；：？！（）《》「」『』]/;
const units = s => s.match(/[A-Za-z0-9][A-Za-z0-9.’&]*|[^A-Za-z0-9 ]/g) || [];
const isL = u => /^[A-Za-z0-9]/.test(u);
const flow = (x, y, w, s, o) => { const z = o.size, k = o.k == null ? 1.06 : o.k, gap = (o.gap == null ? .22 : o.gap) * z, lf = o.lf || 'grot', lo = { size: r2(z * k), face: lf, w: o.lw || o.w || 400, it: o.it, track: 0 }, U = units(s).map(u => ({ u, lat: isL(u), w: isL(u) ? K.tw(u, lo) : z }));
  const space = (a, b) => !a ? 0 : a.lat && b.lat ? .25 * z : a.lat !== b.lat && !MARK.test(a.u) && !MARK.test(b.u) ? gap : 0;
  const lines = [[]]; let cx = (o.indent || 0) * z; for (const t of U) { let L = lines[lines.length - 1]; const g = space(L[L.length - 1], t); if (L.length && cx + g + t.w > w + .01 && !(o.hang && CLOSE.test(t.u) && cx <= w + .01)) { const nl = []; if (!o.loose && CLOSE.test(t.u)) { nl.push(L.pop()); if (CLOSE.test(nl[0].u)) nl.unshift(L.pop()); } lines.push(nl); cx = 0; nl.forEach((n, i) => { n.g = i ? space(nl[i - 1], n) : 0; cx += n.g + n.w; }); L = nl; t.g = space(L[L.length - 1], t); } else t.g = g; L.push(t); cx += t.g + t.w; }
  const lead = z * (o.lead || 1.7), P = [], dy = (o.dy == null ? drop(k, lf) : o.dy) * z; let out = '';
  lines.forEach((L, i) => { const y0 = y + i * lead, ind = i ? 0 : (o.indent || 0) * z, last = i === lines.length - 1, hung = o.hang && CLOSE.test(L[L.length - 1].u), nat = L.reduce((a, t) => a + t.g + t.w, ind) - (hung ? z : 0), n = L.length - 1 - (hung ? 1 : 0), slack = o.just && !last && n > 0 && (w - nat) < z * 2.4 && w - nat > -z ? (w - nat) / n : 0; let X = x + ind, xs = [], cs = ''; const put = () => { if (cs) out += hz(xs, y0, cs, { size: z, face: o.zf || 'hei', w: o.w || 400, fill: o.fill || INK }); xs = []; cs = ''; };
    L.forEach((t, j) => { X += t.g + (j ? slack : 0); if (t.lat) { put(); out += la(X, y0 + dy, t.u, { ...lo, fill: o.lt || o.fill || INK }); } else { xs.push(X); cs += t.u; } P.push({ ...t, x: X, y: y0, line: i, head: j === 0 }); X += t.w; }); put(); });
  return { svg: out, P, n: lines.length, lead, z, k, dy, end: Math.max(...P.map(p => p.x + p.w)) }; };
/* the squares of the Chinese bodies, and the widths of the Latin words */
const squares = (F, o = {}) => F.P.filter(p => !p.lat).map(p => K.r(p.x, p.y - TOP * F.z, F.z, F.z, 'none', { stroke: o.c || NOTE, sw: o.sw || .7 })).join('');
const STORY = '史书把造纸记在 105 年。8 世纪纸向西传，12 世纪到了 Spain。英文叫它 paper，这个词来自 papyrus，也就是古埃及的纸莎草。';

/* ---------- 1 · two systems ---------- 300 by 300 */
const boxes = l => K.fig(336, 336, K.sheet(18, 18, 300, 300, [['看', 0, 0], ['见', 1, 0], ['纸', 0, 1], ['张', 1, 1]].map(([c, i, j]) => K.r(42 + i * 108, 42 + j * 108, 108, 108, 'none', { stroke: NOTE, sw: .8 }) + zh(42 + i * 108, 42 + j * 108 + 95, c, { size: 108, w: 500 })).join(''), { bg: PAPER }), { bg: DESK });
const lines2 = l => { const z = 92, o = { size: z, w: 500 }, row = (y, s) => { let x = 150 - K.tw(s, { ...o, track: 0 }) / 2, b = ''; for (const c of s) { const w = K.tw(c, { ...o, track: 0 }); b += K.r(x, y - .73 * z, w, .94 * z, 'none', { stroke: NOTE, sw: .8 }) + la(x, y, c, o); x += w; } return b + K.l(12, y, 288, y, NOTE, 1) + K.guide(12, y - K.M('grot').x * z, 288, y - K.M('grot').x * z); };
  return K.fig(336, 336, K.sheet(18, 18, 300, 300, row(126, 'Look') + row(242, 'pulp'), { bg: PAPER }), { bg: DESK }); };

/* ---------- 2 · the size of the Latin ---------- v = its size in percent of the Chinese size */
const sizes = v => { const z = 72, k = v / 100, dy = drop(k) * z, y = 186, o = { size: r2(z * k), w: 500 }, wL = K.tw('Paper', { ...o, track: 0 }), x = 240 - (z * 2 + z * .16 + wL) / 2, y0 = y - .84 * z, y1 = y + .08 * z, s = 24, ys = 320, os = { size: r2(s * k) };
  return plate(K.r(42, y0, 396, y1 - y0, PALE) + K.guide(42, y0, 438, y0) + K.guide(42, y1, 438, y1) + K.l(x + z * 2.16 - 6, y + dy, 438, y + dy, NOTE, .8) + zh(x, y, '看纸', { size: z, w: 500 }) + la(x + z * 2.16, y + dy, 'Paper', o) +
    K.l(42, 262, 438, 262, RULE, .8) + flow(42, ys, 396, '展厅在 2 楼，Gallery B 开到 18 点。', { size: s, k, gap: .2, dy: drop(k) }).svg); };

/* ---------- 3 · the space between the scripts ---------- v = hundredths of the Chinese size */
const spaces = v => { const g = v / 100, F = flow(42, 116, 396, '105年 Paper 入史', { size: 40, k: 1.06, gap: g, w: 500 }), P = F.P, bands = P.filter(p => p.g > .5).map(p => K.r(p.x - p.g, p.y - TOP * 40, p.g, 40, GOLD)).join('');
  return plate(bands + F.svg + K.l(42, 162, 438, 162, RULE, .8) + flow(42, 212, 396, STORY, { size: 20, gap: g, lead: 1.75, just: 1 }).svg); };
/* ---------- 4 · matching styles ---------- capitals of every Latin face brought to the same height as Inter at 1.07 */
const same = f => .728 * 1.07 / K.M(f).cap;
const LINE = '史书把造纸记在 105 年。英文的 paper 来自 papyrus。';
const pair = (l, zf, lf, o = {}) => { const z = 90, k = same(lf), dy = drop(k, lf) * z, lo = { size: r2(z * k), face: lf, w: o.lw || 500, it: o.it }, wl = K.tw('Paper', { ...lo, track: 0 }), x = 240 - (z + 18 + wl) / 2;
  return plate(zh(x, 150, '纸', { size: z, face: zf, w: o.w || 500 }) + la(x + z + 18, 150 + dy, 'Paper', lo) + K.l(42, 196, 438, 196, RULE, .8) + flow(42, 232, 396, LINE, { size: 20, zf, lf, k, lw: o.lw2 || 400, it: o.it, lead: 1.7 }).svg +
    (o.bad ? K.mark(50, 334, false) : '') + name(o.bad ? 66 : 42, 338, o.n[l]) + small(438, 338, o.s[l], { a: 'end' })); };

/* ---------- 5 · emphasis ---------- */
const emph = (l, how) => { const z = 42, x = 42, y = 108, o = { size: z, face: 'song' }, X = x + 6 * z, w = how === 'hei' ? { ...o, face: 'hei', w: 600 } : how === 'kai' ? { ...o, face: 'kai' } : o;
  const word = how === 'slant' ? `<g transform="translate(${X} ${y}) skewX(-14)">${zh(0, 0, '材料', o)}</g>` : zh(X, y, '材料', w);
  const says = { slant: [['A slant pushed on by the software', '由软件强行倾斜'], ['Every square leans; the line stumbles.', '每个方块都歪了，整行站不稳。']], dots: [['Emphasis dots', '着重号'], ['One dot under each character.', '每个字下面一个点。']], kai: [['A change to Kai', '改用楷体'], ['The written hand, as italics are in Latin.', '手写的笔调，相当于西文的斜体。']], hei: [['A change to Hei', '改用黑体'], ['Weight does the work, as bold does.', '靠分量突出，相当于加粗。']] }[how];
  return plate(zh(x, y, '纸首先是一种', o) + word + zh(X + 2 * z, y, '，', o) + (how === 'dots' ? K.c(X + z / 2, y + 17, 3.2, INK) + K.c(X + z * 1.5, y + 17, 3.2, INK) : '') + zh(x, y + 72, '然后才是一页书。', o) + K.l(42, 228, 438, 228, RULE, .8) +
    `${K.t(42, 270, 'Paper is first a', { size: 22, face: 'old', fill: INK, track: 0 })}${K.t(42 + K.tw('Paper is first a ', { size: 22, face: 'old', track: 0 }), 270, 'material', { size: 22, face: 'old', it: how !== 'hei', w: how === 'hei' ? 700 : 400, fill: INK, track: 0 })}` + (how === 'slant' ? K.mark(50, 326, false) : '') + name(how === 'slant' ? 66 : 42, 330, says[0][l]) + small(how === 'slant' ? 66 : 42, 348, says[1][l])); };

/* ---------- 6 · punctuation ---------- */
const full = l => { const z = 66, x = 42, y = 128, s = '看，摸，听。', y2 = 262; return plate([...s].map((c, i) => K.r(x + i * z, y - TOP * z, z, z, MARK.test(c) ? PALE : 'none', { stroke: NOTE, sw: .8 })).join('') + zh(x, y, s, { size: z }) + small(x, y + 32, ['A mark takes a whole square.', '一个标点占一整格。'][l]) + K.l(42, 184, 438, 184, RULE, .8) +
  la(x, y2, 'Look, touch, listen.', { size: 42 }) + small(x, y2 + 30, ['A mark takes about a quarter, and a space follows.', '标点只占约四分之一，后面再空一格。'][l])); };
const squeeze = l => { const z = 49, s = '《造纸》（图）。', xs = k => { let x = 42, o = []; [...s].forEach((c, i) => { if (k && i && MARK.test(c) && MARK.test(s[i - 1])) x -= z / 2; o.push(x); x += z; }); return o; }, row = (y, k, n, d, ok) => { const X = xs(k); return hz(X, y, s, { size: z }) + [[3, 4], [6, 7]].map(([a, b]) => { const x0 = X[a] + (/[》）]/.test(s[a]) ? z * .5 : 0), x1 = X[b] + (s[b] === '（' ? z * .5 : 0); return x1 - x0 > 1 ? K.l(x0, y + 14, x1, y + 14, NOTE, 2) : ''; }).join('') + K.mark(50, y + 40, ok) + name(66, y + 44, n) + small(66, y + 62, d); };
  return plate(row(98, 0, ['Each mark a full square', '每个标点占满一格'][l], ['Two marks side by side leave a hole.', '两个标点相邻，中间出现空洞。'][l], false) + K.l(42, 184, 438, 184, RULE, .8) + row(254, 1, ['Neighbours squeezed', '相邻标点挤压'][l], ['Two marks side by side give up half a square.', '两个标点相邻，让出半格。'][l], true)); };
const ENDS = '桌上有竹、麻、树皮、旧布，还有一盆清水。请用手摸一摸，再闻一闻。';
const ends = l => { const col = (x, o, n, d, ok) => { const F = flow(x, 102, 180, ENDS, { size: 20, lead: 1.7, ...o }), bad = F.P.filter(p => o.loose && p.head && CLOSE.test(p.u)), out = F.P.filter(p => o.hang && p.x >= x + 179); return bad.concat(out).map(p => K.r(p.x, p.y - 17.6, 20, 20, K.ok(.9, .06, 355))).join('') + K.guide(x + 180, 78, x + 180, 224) + F.svg + K.mark(x + 8, 284, ok) + name(x + 24, 288, n) + K.tt(x + 24, 306, d, { size: 12, fill: MUTE, track: 0, lead: 16 }); };
  return plate(col(42, { loose: 1 }, ['Marks open lines', '标点站在行首'][l], [['The line starts with', 'the end of the last.'], ['上一句的结尾', '成了这一行的开头。']][l], false) + col(252, { hang: 1 }, ['Marks hang', '标点悬挂'][l], [['They stand outside,', 'the edge stays full.'], ['标点站到版心外，', '边缘保持整齐。']][l], true)); };

/* ---------- 7 · lines and leading ---------- 24 characters of 16 */
const ROOM = '馆里收着 320 种纸，来自 14 个省。最薄的一张只有 0.02 毫米，盖在字上，字仍然清楚；最厚的一张可以做灯罩。每个周末，师傅在院子里捞纸，孩子们可以自己做一张带回家。二楼的 Gallery B 只放一样东西：一张 1957 年的旧报纸，已经发黄，折痕还在。看完展览，可以在门口的桌上写几个字，寄给一位朋友，邮票由我们来贴。';
const leading = v => { const L = v / 100; return plate(zh(42, 76, '三百二十种纸', { size: 27, face: 'hei', w: 600 }) + flow(42, 116, 396, ROOM, { size: 16.5, zf: 'song', lf: 'old', k: same('old'), lead: L, indent: 2, just: 1 }).svg, PAPER); };

/* ---------- 8 · vertical setting ---------- cx = the middle of the column, y = the top of the first body */
const vz = (cx, y, s, o) => [...s].map((c, i) => zh(cx - o.size / 2, y + o.size * (i * (1 + (o.track || 0)) + TOP), c, { ...o, track: 0 })).join('');
const turned = (cx, y, s, o) => K.t(cx - o.size * .36, y, s, { track: 0, fill: INK, ...o, rot: 90 });
const upright = (cx, y, s, o, st) => [...s].map((c, i) => K.t(cx, y + st * (i + 1) - st * .14, c, { track: 0, fill: INK, ...o, a: 'middle' })).join('');
const vertical = (up, order) => { const A = 238, B = 176, C = 140, z = 48; return half(K.g(K.r(0, 0, 84, 118, PAPER, { style: 'filter:drop-shadow(0 2px 4px rgba(80,50,0,.25))' }), { x: 34, y: 250, rot: -7 }) + vz(A, 42, '看见一张纸', { size: z, w: 600, track: .06 }) + vz(B, 42, '造纸博物馆', { size: 20, w: 500, track: .06 }) +
  (up ? upright(B, 162, 'PAPER', { size: 17, w: 600 }, 20) + upright(B, 272, 'ART', { size: 17, w: 600 }, 20) : turned(B, 164, 'Museum of Paper', { size: 20, w: 500 })) +
  (K.t(C, 42 + 15.5, '6', { size: 19, a: 'middle', w: 500, fill: INK, track: 0 }) + vz(C, 63, '月', { size: 18, w: 400 }) + K.t(C, 84 + 15.5, '12', { size: 18, a: 'middle', w: 500, fill: INK, track: -.03 }) + vz(C, 105, '日开展', { size: 18, w: 400, track: .06 })) +
  (order ? [[A, 28, 1], [B, 28, 2], [C, 28, 3]].map(([x, y, n]) => K.c(x, y, 9, NOTE) + K.t(x, y + 3.8, String(n), { size: 11, w: 700, a: 'middle', fill: '#fff', track: 0 })).join('') : ''), GOLD); };

/* ---------- 9 · why: the grey of a mixed line ---------- */
const WHY = '史书把造纸记在 105 年。英文叫它 paper，这个词来自 papyrus，也就是纸莎草。';
const greys = l => { const col = (x, o, n) => { const f = y => flow(x, y, 186, WHY, { size: 16, zf: 'song', lf: 'old', lead: 1.55, w: 400, ...o }).svg; return name(x, 60, n) + f(92) + K.g(f(242), { style: 'filter:blur(2.6px) contrast(1.3)' }); };
  return plate(col(42, { k: 1, gap: 0, dy: 0 }, ['As it comes', '默认'][l]) + col(252, { k: same('old') }, ['Matched', '调整后'][l]) + K.l(42, 204, 438, 204, RULE, .8) + small(42, 358, ['Below: the same lines with half-closed eyes', '下方：眯起眼睛看同样的几行'][l])); };
/* ---------- 10 · the ruler ---------- one line, three ways to measure it */
const ruler = (l, mode) => { const z = 60, k = 1.07, o = { size: z, k, gap: .22, w: 500 }, F0 = flow(0, 0, 999, '看纸 Paper 展', o), x = 240 - F0.end / 2, y = 148, F = flow(x, y, 999, '看纸 Paper 展', o), b = y + F.dy, H = K.M('grot'), cap = b - H.cap * k * z, xh = b - H.x * k * z;
  const facts = { sq: [['1.00', ['every square', '每个字身']], ['0.92', ['the face inside it', '其中的字面']], ['0.38', ['its middle, above the baseline', '中心高出西文基线']]], la: [[(H.cap * k).toFixed(2), ['capitals', '大写字母高']], [(H.x * k).toFixed(2), ['x-height', 'x字高']], [(H.cap * k / 2 - F.dy / z).toFixed(2), ['middle of the capitals', '大写字母的中心']]], gap: [['0.22', ['the gap, at each change', '每次换文字时的空隙']], ['0.25', ['the most it should be', '上限']], ['2', ['gaps in this line', '这一行的空隙数']]] }[mode];
  return plate((mode === 'gap' ? F.P.filter(p => p.g > .5).map(p => K.r(p.x - p.g, y - TOP * z, p.g, z, GOLD)).join('') : '') + F.svg + (mode === 'sq' ? squares(F, { sw: .9 }) + K.guide(24, y - MID * z, 456, y - MID * z) : mode === 'la' ? [[cap, 0], [xh, 1], [b, 0]].map(([Y, d]) => d ? K.guide(24, Y, 456, Y) : K.l(24, Y, 456, Y, NOTE, .8)).join('') + K.guide(24, y - MID * z, 456, y - MID * z, { dash: '1 3', sw: 1 }) : F.P.filter(p => p.g > .5).map(p => K.l(p.x - p.g, y + 20, p.x, y + 20, NOTE, 1.6)).join('')) +
    K.l(42, 226, 438, 226, RULE, .8) + facts.map(([n, s], i) => K.t(42 + i * 138, 286, n, { size: 40, w: 600, fill: INK, track: -.02 }) + K.para(42 + i * 138, 308, 116, s[l], { size: 12, fill: MUTE, track: 0, lead: 16 })).join('') + small(438, 358, ['in parts of the Chinese size', '以汉字字号为1'][l], { a: 'end', size: 10.5 })); };

/* ---------- 11 · two scripts, two roles ---------- 300 by 400 */
const loudLatin = () => half(K.g(K.t(0, 0, 'PAPER', { size: K.fit('PAPER', 358, { face: 'cond', track: 0 }), face: 'cond', fill: INK, track: 0 }), { x: 192, y: 379, rot: -90 }) + vz(234, 24, '纸的展览', { size: 24, w: 600, track: .1 }) + vz(276, 24, '六月十二日至九月三十日', { size: 12, track: .1 }) + zh(222, 358, '造纸博物馆', { size: 12, w: 600 }) + zh(222, 376, '二楼展厅', { size: 12 }), GOLD);
const loudHan = () => half(zh(-4, 326, '纸', { size: 308, w: 600, fill: GOLD }) + la(24, 38, 'Paper, an exhibition', { size: 14, w: 600, fill: PAPER }) + la(24, 376, '12 June to 30 September', { size: 14, fill: PAPER }), INK);

/* ---------- 12 · where the marks sit ---------- Simplified: the lower left corner of the square. Traditional (Taiwan, Hong Kong): the middle. The marks are the same glyphs, moved */
const seats = (x, y, s, z, mid, over) => [...s].map((c, i) => { const m = MARK.test(c), X = x + i * z; return (over !== 0 ? K.r(X, y - TOP * z, z, z, m && over !== 2 ? PALE : 'none', { stroke: NOTE, sw: .7 }) : '') + (m && mid ? hz([X + z * (c === '。' ? .28 : .3)], y - z * (c === '。' ? .27 : .32), c, { size: z, face: 'song' }) : zh(X, y, c, { size: z, face: 'song' })); }).join('');
const seatsPic = l => plate(name(42, 62, ['Simplified: in the corner', '简体：在左下角'][l]) + seats(42, 122, '纸很轻，却很韧。', 49.5, 0) + K.l(42, 178, 438, 178, RULE, .8) + name(42, 218, ['Traditional: in the middle', '繁体：在正中'][l]) + seats(42, 278, '紙很輕，卻很韌。', 49.5, 1) + small(42, 336, ['The same sentence, the same squares, another custom.', '同一句话，同样的方格，不同的习惯。'][l]));

/* ---------- 13 · the poster, set badly and well ---------- 300 by 400. v = 0 badly, 1 well; hot = the numbers of the list */
const POST = '史书把造纸记在 105 年，这以后，纸一路向西，英文叫它 paper。馆里有 320 种纸。';
const poster = (v, hot) => { const dot = (x, y, n) => K.c(x, y, 9, NOTE) + K.t(x, y + 3.8, String(n), { size: 11, w: 700, fill: '#fff', a: 'middle', track: 0 });
  const sub = zh(0, 0, '一张纸的旅行', { size: 24, w: 500 }), F = flow(24, 240, 252, POST, { size: 18, k: v ? 1.07 : .95, gap: v ? .22 : 0, dy: v ? undefined : 0, lead: 1.6, loose: !v }), stray = F.P.filter(p => p.head && CLOSE.test(p.u)), tl = { w: v ? 700 : 400, face: v ? 'grot' : 'trans', track: 0 };
  return half(K.r(0, 0, 300, 162, GOLD) + zh(24, 74, '看见纸', { size: 60, w: 700 }) + la(24, 126, 'Seeing Paper', { ...tl, size: r2(K.fit('Seeing Paper', 180, tl)) }) +
    (v ? K.g(sub, { x: 24, y: 206 }) : `<g transform="translate(24 206) skewX(-14)">${sub}</g>`) + F.svg +
    (v ? flow(24, 376, 252, '6 月 12 日开展，Gallery B', { size: 14, w: 500 }).svg : la(24, 376, '6', { size: 14, w: 500 }) + zh(33, 376, '月', { size: 14, w: 500 }) + la(47, 376, '12', { size: 14, w: 500 }) + zh(62, 376, '日开展', { size: 14, w: 500 }) + la(104, 376, ', Gallery B'.replace(' ', ''), { size: 14, w: 500 })) +
    (hot ? dot(222, 118, 1) + dot(188, 198, 2) + dot(288, 234, 3) + stray.map(p => dot(12, p.y - 6, 4)).join('') + dot(188, 371, 5) : '')); };

/* ---------- the questions ---------- small sheets, 200 by 200 */
const mid = (y, s, o) => flow(100 - flow(0, 0, 999, s, o).end / 2, y, 999, s, o).svg;
const partner = (lf, w = 400) => mini(zh(20, 86, '纸张', { size: 80, face: 'song' }) + (lo => la(20, 162, 'Paper', { ...lo, size: r2(K.fit('Paper', 160, lo)) }))({ face: lf, w, track: 0 }));
const stress = how => { const z = 40, o = { size: z, face: 'song' }, x = 20, y = 134; return mini(zh(x, 82, '纸是一种', o) + (how === 'slant' ? `<g transform="translate(${x} ${y}) skewX(-14)">${zh(0, 0, '材料', o)}</g>` : zh(x, y, '材料', how === 'hei' ? { ...o, face: 'hei', w: 600 } : o)) + (how === 'dots' ? K.c(x + z / 2, y + 16, 3, INK) + K.c(x + z * 1.5, y + 16, 3, INK) : '') + zh(x + 2 * z, y, '。', o)); };
const block = lead => mini(flow(22, 42, 156, '师傅在院子里捞纸，孩子们围着看。水一晃，纸浆就铺平了，像一面镜子。', { size: 15.6, zf: 'song', lead }).svg);
const hole = k => { const z = 49, s = '《造纸》（图）。'; let x = k ? 91 - 24.5 : 42; const xs = [...s].map((c, i) => { if (k && i && MARK.test(c) && MARK.test(s[i - 1])) x -= z / 2; const X = x; x += z; return X; }); return K.fig(480, 220, K.sheet(18, 18, 444, 184, '', { bg: PAPER }) + hz(xs, 126, s, { size: z }), { bg: DESK }); };
const steps = n => K.fig(336, 336, K.sheet(18, 18, 300, 300, [['先煮树皮', 210], ['再打成浆', 138], ['后捞成纸', 66]].map(([s, x], i) => vz(x + 12, 58, s, { size: 42, face: 'song', track: .12 }) + (n ? K.c(x + 12, 32, 11, NOTE) + K.t(x + 12, 36.4, String(i + 1), { size: 13, w: 700, a: 'middle', fill: '#fff', track: 0 }) : '')).join(''), { bg: PAPER }), { bg: DESK });
const column = how => mini(vz(100, 16, '看', { size: 44, w: 600 }) + (how === 'stack' ? [...'Paper'].map((c, i) => K.t(100, 84 + i * 24, c, { size: 26, w: 600, a: 'middle', fill: INK, track: 0 })).join('') : how === 'up' ? K.t(100 + 44 * .34, 72 + K.tw('Paper', { size: 42, w: 600, track: 0 }), 'Paper', { size: 42, w: 600, rot: -90, fill: INK, track: 0 }) : K.t(100 - 42 * .36, 72, 'Paper', { size: 42, w: 600, rot: 90, fill: INK, track: 0 })), GOLD);
const taipei = m => K.fig(480, 220, K.sheet(18, 18, 444, 184, '', { bg: PAPER }) + seats(42, 134, '紙很輕，卻很韌。', 49.5, m, m ? 1 : 2), { bg: DESK });
/* a scale beside a capital: tenths of the square */
const scale = done => { const z = 140, k = .85, x = 82, y = 196, dy = drop(k) * z, o = { size: r2(z * k), w: 500 }, X = x + z + 24, b = y + dy, H = K.M('grot').cap * k * z; let t = ''; for (let i = 0; i <= 10; i++) t += K.l(x - (i % 5 ? 8 : 14), y + .12 * z - i * z / 10, x, y + .12 * z - i * z / 10, NOTE, 1) + (i % 5 ? '' : K.note(x - 18, y + .12 * z - i * z / 10 + 4, (i / 10).toFixed(1), { a: 'end', size: 12 }));
  const X2 = X + K.tw('Pa', { ...o, track: 0 }) + 16; let u = ''; for (let i = 0; i <= 10; i++) u += K.l(X2, b - i * z / 10, X2 + (i % 5 ? 8 : 14), b - i * z / 10, NOTE, 1) + (i % 5 ? '' : K.note(X2 + 18, b - i * z / 10 + 4, (i / 10).toFixed(1), { size: 12 }));
  return K.fig(480, 300, K.sheet(18, 18, 444, 264, '', { bg: PAPER }) + zh(x, y, '纸', { size: z, w: 500 }) + K.r(x, y - TOP * z, z, z, 'none', { stroke: NOTE, sw: .8 }) + la(X, b, 'Pa', o) + t + u + K.l(X - 8, b, X2, b, NOTE, .8) + (done ? K.guide(X - 8, b - H, X2 + 14, b - H, { sw: 1.2 }) + K.note(X, b - H - 10, H / z < 1 ? (H / z).toFixed(2) : '', { size: 14, w: 700 }) : ''), { bg: DESK }); };
const equal = () => mini(zh(20, 78, '看见纸', { size: 53.3, w: 600 }) + (lo => K.tt(20, 128, ['Seeing', 'Paper'], { ...lo, size: 46, lead: 44, fill: INK }))({ w: 600, track: -.02 }), GOLD);
const shared = () => mini(zh(18, 152, '纸', { size: 160, w: 600 }) + K.t(20, 184, 'Seeing Paper', { size: 14, w: 600, fill: INK, track: 0 }), GOLD);
/* a ticket: five lines, any one of which can be set badly */
const TICKET = [
  { n: ['The date', '日期'], good: y => flow(42, y, 300, '6 月 12 日开展', { size: 24 }).svg, bad: y => flow(42, y, 300, '6 月 12 日开展', { size: 24, gap: 0 }).svg, why: ['The figures stick to the characters. A gap of up to a quarter of a square belongs at each change.', '数字粘在汉字上。每次换文字都应留出不超过四分之一个字的空隙。'] },
  { n: ['The room', '展厅'], good: y => flow(42, y, 300, '二楼 Gallery B 展厅', { size: 24 }).svg, bad: y => flow(42, y, 300, '二楼 Gallery B 展厅', { size: 24, k: .8 }).svg, why: ['The Latin looks a size smaller than the characters. It should be 5 to 10 percent larger than they are, not smaller.', '西文看上去比汉字小了一号。它应比汉字放大5%到10%，而不是更小。'] },
  { n: ['The materials', '材料'], good: y => zh(42, y, '竹、麻、树皮，还有旧布', { size: 24 }), bad: y => { let x = 42, b = ''; for (const c of '竹,麻,树皮,还有旧布') { if (c === ',') { b += la(x, y, c, { size: 24 }); x += 24 * .3; } else { b += zh(x, y, c, { size: 24 }); x += 24; } } return b; }, why: ['Latin commas in a Chinese line. They are narrow and leave no room, so the words run together.', '中文里用了半角逗号。它很窄，又不带空白，词就挤在一起了。'] },
  { n: ['The notice', '提示'], good: y => zh(42, y, '请轻轻触摸', { size: 24, w: 600 }), bad: y => `<g transform="translate(42 ${y}) skewX(-14)">${zh(0, 0, '请轻轻触摸', { size: 24, w: 600 })}</g>`, why: ['The line is stressed by a slant. Chinese has no italics: use weight, Kai or dots.', '这一行用倾斜来强调。中文没有斜体，应当用字重、楷体或着重号。'] }];
const ticket = (bad, done) => K.fig(480, 336, K.sheet(18, 18, 444, 300, '', { bg: PAPER }) + TICKET.map((t, i) => (done && i === bad ? K.r(30, 42 + i * 66, 420, 54, PALE) : '') + (i ? K.l(42, 36 + i * 66, 438, 36 + i * 66, RULE, .8) : '') + (i === bad ? t.bad : t.good)(78 + i * 66)).join(''), { bg: DESK });

LS.add({ id: 'cjk', n: ['Setting Chinese and Latin together', '中西文混排'], pic: 'eye',
  sum: ['One script lives in squares, the other on a line. Size, space, style, marks and columns that let them share a page.', '一种文字住在方格里，一种文字站在线上。讲怎样用字号、空隙、字体、标点和行列，让它们共处一页。'],
  plates: [
    { id: 'idea', k: 'idea', h: ['Squares and a line', '方格与基线'],
      p: [['Every Chinese character fills a square of the same size, called its body. One stroke or twenty, each takes the same room. There is no line for them to stand on: they are centred in their squares.', '每个汉字都占一个同样大小的方格，叫字身。笔画少的“一”和笔画多的“赢”占的地方一样大。汉字没有脚下的线，它在方格里居中。'],
        ['Latin letters each have their own width and stand on one line, the baseline. Small letters rise to a second line, the x-height, and some reach above it or hang below.', '西文字母宽窄各不相同，都站在同一条线上，这条线叫基线。小写字母升到第二条线，叫x字高，有些字母还会伸到上面或垂到下面。'],
        ['A mixed page has to bring two building systems together. A small paper museum, with labels and posters in both scripts, is our example.', '混排就是让两套结构合用一页。这一课以一座小小的造纸博物馆为例，它的标签和海报都用两种文字。']],
      fig: { k: 'duo', a: boxes, b: lines2, cap: [['One square each', '一字一格'], ['Own widths, one line', '宽窄不一，同立一线']] } },
    { id: 'size', k: 'how', h: ['Same size, and yet too small', '字号相同，却显得小'],
      p: [['Set both scripts at one size and the Latin looks like a smaller type. The strokes of a character fill about nine tenths of its square. A capital is only about seven tenths tall, a small letter about half.', '两种文字用同一个字号，西文看上去就像小了一号。汉字的笔画大约占满方格的十分之九，大写字母只有约十分之七高，小写字母只有约一半。'],
        ['So the Latin is enlarged, usually by 5 to 10 percent. As it grows it is also lowered a little, so that the capitals keep to the middle of the characters.', '所以要把西文放大，一般放大5%到10%。放大的同时基线要略微下移，让大写字母始终对着汉字的中线。'],
        ['The amount depends on the typeface. An old-style serif with small letters, such as EB Garamond, can need 15 to 20 percent.', '放大多少要看字体。像EB Garamond这样字母偏小的旧式衬线体，可能要放大15%到20%。']],
      fig: { k: 'slide', min: 90, max: 115, step: 1, start: 92, label: ['Size of the Latin against the Chinese', '西文相对于汉字的大小'], svg: v => sizes(v), unit: v => v + '%',
        read: (v, l) => v < 100 ? [false, ['The Latin sinks into a smaller size.', '西文明显小了一号。'][l]] : v < 104 ? [false, ['Equal numbers, unequal look. The word still seems small.', '数字相等，看上去却不等，西文仍显小。'][l]] : v <= 110 ? [true, ['The two scripts read as one size.', '两种文字看起来一样大。'][l]] : [false, ['Now the Latin is louder than the characters.', '西文反而压过了汉字。'][l]] } },
    { id: 'gap', k: 'how', h: ['A quarter of a square', '四分之一个字的空隙'],
      p: [['Set solid, a Latin word or a number sticks to the characters beside it. A small space at each change of script frees both. In fine setting it is up to a quarter of a character wide.', '不留空隙，西文词或数字就会粘住旁边的汉字。在两种文字相接的地方留一点空，两边都清楚了。讲究的排版留到四分之一个字宽为止。'],
        ['Let the software set it: page layout programs, word processors and the newest browsers can. A space typed by hand is as wide as the font says, cannot be changed for the whole text, and gets lost in search and copying.', '这个空隙应当由软件来加：排版软件、文字处理软件和较新的浏览器都能做到。手打的空格宽度由字体决定，无法全文统一调整，搜索和复制时也容易出错。'],
        ['Next to a full-width mark no space is added, because the mark already brings its own.', '紧挨全角标点时不再加空，因为标点自带空白。']],
      fig: { k: 'slide', min: 0, max: 70, step: 2, start: 0, label: ['Space between the scripts, in hundredths of a character', '两种文字之间的空隙，单位为字宽的百分之一'], svg: v => spaces(v), unit: v => (v / 100).toFixed(2) + ' em',
        read: (v, l) => v < 12 ? [false, ['The words stick to the characters.', '西文粘在汉字上。'][l]] : v <= 26 ? [true, ['Clear at the seams, and the line stays whole.', '交界处清楚，整行仍然连贯。'][l]] : v <= 40 ? [false, ['A little loose. Small holes begin to show.', '稍松，开始出现小空洞。'][l]] : [false, ['The line falls into pieces.', '整行散成了几段。'][l]] } },
    { id: 'match', k: 'how', h: ['Find the partner', '找到合适的搭档'],
      p: [['Pair by the way the strokes are built. Hei, the Chinese sans, has strokes of one thickness and belongs with a grotesque. Song has thin horizontals, thick verticals and small triangles at the ends: it belongs with a serif.', '按笔画的结构来配。黑体笔画粗细均匀，配无衬线体。宋体横细竖粗，笔画末端有小三角，配衬线体。'],
        ['Kai is written with a brush, like the hand behind italics. So Kai and italic make a pair.', '楷体来自毛笔书写，西文的斜体也来自手写，所以楷体与斜体是一对。'],
        ['Then compare the thickness of the stems. The last picture has the right idea, serif with serif, and the wrong weight.', '然后再比竖画的粗细。最后一张图思路对了，衬线配衬线，粗细却没配上。']],
      fig: { k: 'flip', states: [
        { n: ['Hei', '黑体'], key: 'hei', svg: l => pair(l, 'hei', 'grot', { n: ['Hei with Inter', '黑体配Inter'], s: ['even strokes, both', '笔画都粗细均匀'] }) },
        { n: ['Song', '宋体'], key: 'song', svg: l => pair(l, 'song', 'old', { w: 400, lw: 400, n: ['Song with EB Garamond', '宋体配EB Garamond'], s: ['thick and thin, both', '笔画都有粗有细'] }) },
        { n: ['Kai', '楷体'], key: 'kai', svg: l => pair(l, 'kai', 'old', { w: 400, lw: 400, it: 1, n: ['Kai with EB Garamond italic', '楷体配EB Garamond斜体'], s: ['written, both', '都来自手写'] }) },
        { n: ['Unequal', '粗细不配'], key: 'bad', svg: l => pair(l, 'song', 'trans', { w: 400, lw: 700, lw2: 700, bad: 1, n: ['Song with a bold serif', '宋体配粗衬线体'], s: ['the Latin is far darker', '西文黑得多'] }) }] } },
    { id: 'emph', k: 'how', h: ['Chinese has no italics', '中文没有斜体'],
      p: [['Latin leans a word to stress it. That works because italic is a separate, written alphabet. Chinese never had one: a tilted square is only a tilted square.', '西文用斜体表示强调，这行得通，因为斜体是另一套手写式的字母。中文从来没有这样一套字，把方块推斜，只是斜了的方块。'],
        ['Chinese has its own three ways. Dots under the characters, at their side in vertical text. A change from Song to Kai. Or weight: a change to Hei.', '中文有自己的三种办法。一是着重号，点在字的下方，竖排时点在字的旁边。二是把宋体换成楷体。三是靠分量，换成黑体。'],
        ['Choose one for the page, and let the Latin follow with italic or bold.', '一页选定一种，西文则相应地用斜体或粗体。']],
      fig: { k: 'flip', states: [['slant', ['Slanted', '强行倾斜']], ['dots', ['Dots', '着重号']], ['kai', ['Kai', '楷体']], ['hei', ['Hei', '黑体']]].map(([k, n]) => ({ n, key: k, svg: l => emph(l, k) })) } },
    { id: 'marks', k: 'how', h: ['Marks that own a square', '标点也占一格'],
      p: [['A Chinese comma takes a whole square, half of it empty, so no space follows. A Latin comma is narrow and needs one. In Chinese text use the Chinese marks, in a Latin sentence the Latin ones.', '中文逗号占一整格，其中一半是空的，所以后面不再空格。西文逗号很窄，后面要空一格。中文里用中文标点，完整的西文句子里用西文标点。'],
        ['When two marks meet, their empty halves add up to a hole. Good software squeezes them by half a square.', '两个标点相邻，空着的一半加起来就成了空洞。好的软件会把它们挤压掉半格。'],
        ['A closing mark may never open a line. One way out is to let it hang just outside the column, so that the characters keep the edge.', '收尾的标点不能站在行首。办法之一是让它悬挂在版心之外，由汉字守住边线。']],
      fig: { k: 'flip', states: [{ n: ['Full and narrow', '全角与半角'], key: 'full', svg: full }, { n: ['Neighbours', '相邻标点'], key: 'squeeze', svg: squeeze }, { n: ['Line ends', '行首与行尾'], key: 'ends', svg: ends }] } },
    { id: 'lead', k: 'how', h: ['Lines, columns, first lines', '行距、栏宽、段首'],
      p: [['Latin text makes white by itself: small letters leave air above and below them. Characters are tall and dense from edge to edge, so the white has to come from the line spacing. Chinese text wants 1.5 to 1.8 times the type size, Latin about 1.3 to 1.5.', '西文自带空白：小写字母上下都留有空隙。汉字从上到下又高又满，空白只能靠行距来给。中文正文的行距以字号的1.5到1.8倍为宜，西文约1.3到1.5倍。'],
        ['A comfortable line holds 25 to 40 characters. The longer the line, the more space it needs. This one holds 24.', '一行25到40个字读起来舒服。行越长，行距也要越大。这里每行24个字。'],
        ['A paragraph begins with two empty squares. With them, no extra space is needed between paragraphs.', '段落开头空两格。有了这两格，段与段之间就不必再加空。']],
      fig: { k: 'slide', min: 110, max: 220, step: 5, start: 115, label: ['Line spacing, as a multiple of the type size', '行距，单位为字号的倍数'], svg: v => leading(v), unit: v => (v / 100).toFixed(2),
        read: (v, l) => v < 135 ? [false, ['A wall. The eye slips into the wrong line.', '像一堵墙，眼睛容易串行。'][l]] : v < 150 ? [false, ['Right for Latin, still tight for characters.', '对西文合适，对汉字还是紧。'][l]] : v <= 180 ? [true, ['Each line is a band of its own, and the page is one grey.', '每行自成一条，整页灰度均匀。'][l]] : [false, ['The lines float apart. The page turns into stripes.', '行与行散开，页面成了条纹。'][l]] } },
    { id: 'vertical', k: 'how', h: ['Down, and from right to left', '自上而下，从右到左'],
      p: [['Squares can be stacked as easily as they can be lined up, so Chinese may run down the page. The columns then follow each other from right to left.', '方格既能横排，也能竖叠，所以中文可以竖排。竖排时，各列从右向左读。'],
        ['A Latin phrase in a column is turned a quarter clockwise and read with the head tilted to the right. A few capitals may stay upright, one to a square. A number of two figures is set side by side in one square.', '竖列里的西文短语顺时针转90度，读的时候头往右歪。几个大写字母可以直立，一格一个。两位数并排放进一格。'],
        ['Never stack small letters: their different widths and tails make a crooked ladder.', '小写字母不要竖着叠放：宽窄不一，又有上下伸出的笔画，叠起来歪歪扭扭。']],
      fig: { k: 'flip', states: [{ n: ['Turned', '横躺'], key: 'turn', svg: () => vertical(0) }, { n: ['Upright', '直立'], key: 'up', svg: () => vertical(1) }, { n: ['Reading order', '阅读顺序'], key: 'order', svg: () => vertical(1, 1) }] } },
    { id: 'why', k: 'why', h: ['One grey, not two', '一种灰度，而不是两种'],
      p: [['Before you read a paragraph you see it as a patch of grey. A word that is smaller, lighter or darker than its neighbours makes a spot in that patch, and the eye stops there for no reason.', '读一段文字之前，眼睛先看到一片灰。某个词比周围小、浅或者深，就会在这片灰里形成斑点，让眼睛无缘无故停下来。'],
        ['Most Chinese typefaces contain Latin letters, but many were drawn as an afterthought. That is why designers build a mixed font: their chosen Latin for letters and figures, with its own size and baseline, the Chinese for everything else.', '多数中文字体都带有西文字母，但不少只是附带画的。所以设计师会做复合字体：字母和数字用选定的西文字体，单独设大小和基线，其余用中文字体。'],
        ['Half close your eyes, or look at the blurred copies below.', '眯起眼睛看，或者看下面模糊的两段。']],
      fig: { k: 'svg', svg: greys } },
    { id: 'measure', k: 'measure', h: ['Three things to measure', '量三样东西'],
      p: [['Take the size of the Chinese type as 1 and measure everything else against it. Zoom in on one large line and lay a ruler on it.', '以汉字字号为1，其他尺寸都和它比。放大一行大字，用尺子量。']],
      list: [['Squares: do all characters step by exactly 1?', '方格：每个字是否正好走一格？'], ['Capitals: is their height about 0.75 to 0.8?', '大写字母：高度是否在0.75到0.8之间？'], ['Middle: do capitals and characters share one middle line?', '中线：大写字母与汉字的中线是否重合？'], ['Gap: is it more than 0 and at most 0.25, the same at every change?', '空隙：是否大于0、不超过0.25，而且处处相同？'], ['Lines: is the line spacing 1.5 or more?', '行距：是否不小于1.5？']],
      fig: { k: 'flip', states: [{ n: ['Squares', '方格'], key: 'sq', svg: l => ruler(l, 'sq') }, { n: ['Latin lines', '西文的线'], key: 'la', svg: l => ruler(l, 'la') }, { n: ['Gaps', '空隙'], key: 'gap', svg: l => ruler(l, 'gap') }] } },
    { id: 'break', k: 'break', h: ['One speaks, the other whispers', '一个大声，一个小声'],
      p: [['Everything so far makes the two scripts equal. That is right in a sentence. On a poster equal voices compete: two titles of one size, and nobody knows where to begin.', '前面讲的都是让两种文字平起平坐，在句子里应当如此。到了海报上，两个声音一样大就会互相争抢：两个标题同样大小，不知该从哪里看起。'],
        ['So give them different parts. One script becomes the picture, many times larger, and the other carries the facts. The gap, the matched height and the shared middle no longer matter, because they never meet in one line.', '所以让它们分担不同的角色。一种文字放大很多倍，成为画面，另一种负责说明。它们不在同一行相遇，空隙、等高和中线也就不再要紧。']],
      fig: { k: 'duo', a: loudLatin, b: loudHan, cap: [['Latin loud, Chinese quiet', '西文大声，中文小声'], ['Chinese loud, Latin quiet', '中文大声，西文小声']] } },
    { id: 'real', k: 'real', h: ['The same marks, another seat', '同样的标点，不同的位置'],
      p: [['The World Wide Web Consortium, W3C, publishes a public document called Requirements for Chinese Text Layout. It writes down, for people who build browsers and layout software, what Chinese compositors know by habit.', '万维网联盟（W3C）公开发布了一份文档，叫《中文排版需求》。它把中文排版的行规写成条文，供开发浏览器和排版软件的人参考。'],
        ['It also records what differs. In Mainland China commas and full stops sit in the lower left corner of the square. In Taiwan and Hong Kong they sit in the middle.', '它也记录了各地的差别。在中国大陆，逗号和句号位于方格的左下角；在台湾和香港，位于方格的正中。'],
        ['So a text for both needs two fonts, or one font with the right language set.', '所以同一份内容面向两地时，要换用相应的字体，或者正确设定语言。']],
      src: ['The idea is from Requirements for Chinese Text Layout, W3C. The picture is the game’s own.', '内容参考W3C《中文排版需求》。图为游戏自绘。'],
      fig: { k: 'svg', svg: seatsPic } },
    { id: 'miss', k: 'miss', h: ['Five faults on one poster', '一张海报上的五处毛病'],
      p: [['Same words, same layout, same colours. Everything wrong here comes from leaving the software alone with two scripts.', '文字、版式、颜色都一样。这里所有的毛病，都是因为把两种文字丢给软件的默认设置。']],
      list: [['1 A thin serif beside a heavy Hei.', '1 粗黑体旁边配了细衬线体。'], ['2 A slanted line of Chinese.', '2 中文被强行倾斜。'], ['3 No space between the scripts.', '3 两种文字之间没有空隙。'], ['4 A mark at the start of a line, twice.', '4 标点站在行首，有两处。'], ['5 A Latin comma in a Chinese line.', '5 中文里用了半角逗号。']],
      fig: { k: 'flip', states: [{ n: ['Set badly', '没排好'], key: 'bad', svg: () => poster(0) }, { n: ['The faults', '毛病在哪'], key: 'hot', svg: () => poster(0, 1) }, { n: ['Set well', '排好了'], key: 'good', svg: () => poster(1) }] } },
    { id: 'look', k: 'look', h: ['What to look for', '测验时看什么'],
      p: [['In the test you will choose the better mixed line, find the partner of a typeface, and spot a mark in the wrong place.', '测验会让你选出混排更好的一行，为字体找搭档，并找出放错位置的标点。']],
      list: [['Size: does the Latin look as large as the Chinese?', '大小：西文看上去和汉字一样大吗？'], ['Seams: is there a small space, the same at every change?', '交界：有没有一点空隙，处处相同吗？'], ['Strokes: even with even, thick and thin with thick and thin.', '笔画：匀配匀，粗细变化配粗细变化。'], ['Stress: dots, Kai or Hei, never a slant.', '强调：着重号、楷体或黑体，不用倾斜。'], ['Line starts: no closing mark.', '行首：不能有收尾的标点。'], ['Columns: from right to left.', '竖排：从右到左。']],
      fig: { k: 'duo', bad: () => poster(0), good: () => poster(1) } }
  ],
  cards: [
    { id: 'c1', at: 'size', q: ['On which sheet do the two scripts look the same size?', '哪一张上，两种文字看起来一样大？'], a: 1, pics: [.84, 1.07, 1.32].map(k => () => mini(mid(118, '看 Art', { size: 56, k, w: 500 }))),
      why: ['The Latin is set about 7 percent larger than the character. Its capital is still a little shorter than the square, and that looks equal.', '西文比汉字大约放大7%。大写字母仍比方格略矮，看上去正好相等。'], wrong: [['The word looks like a smaller type.', '西文像是小了一号。'], null, ['The capital is as tall as the whole square. Now the character looks small.', '大写字母和整个方格一样高，反而显得汉字小。']] },
    { id: 'c2', at: 'gap', q: ['Three labels. Which one has the right space between the scripts?', '三张标签。哪一张在两种文字之间留的空隙合适？'], a: 2, pics: [0, .7, .22].map(gap => () => mini(mid(88, '第 8 室', { size: 40, gap, w: 500 }) + mid(142, '看 Art', { size: 40, gap, w: 500 }))),
      why: ['A little under a quarter of a character. The seams are clear and each line is still one line.', '比四分之一个字略小。交界处清楚，每行仍是一个整体。'], wrong: [['The figure and the word stick to the characters.', '数字和西文粘在汉字上。'], ['The gaps are so wide that each line falls into pieces.', '空隙太宽，每行都散开了。'], null] },
    { id: 'c3', at: 'match', q: ['Which Latin suits these Chinese characters best?', '哪一种西文和这两个汉字最相配？'], a: 0, pics: [() => partner('old'), () => partner('grot'), () => partner('slab')],
      why: ['The characters are Song: thin horizontals, thicker verticals, small triangles at the ends. A serif with thick and thin strokes is built the same way.', '这是宋体：横细竖粗，笔画末端有小三角。有粗细变化的衬线体，结构与它相同。'], wrong: [null, ['Strokes of one thickness and no serifs: a partner for Hei.', '笔画粗细均匀，没有衬线：它的搭档是黑体。'], ['It has serifs, but its strokes are nearly all of one thickness.', '它有衬线，但笔画几乎一样粗。']] },
    { id: 'c4', at: 'emph', q: ['Three ways to stress two characters. Which one does not belong in Chinese?', '三种强调两个字的办法。哪一种不适合中文？'], a: 1, pics: ['dots', 'slant', 'hei'].map(h => () => stress(h)),
      why: ['Chinese has no italics. The slant is only a distortion made by software, and the squares no longer stand in line.', '中文没有斜体。倾斜只是软件造成的变形，方块也不再站在一行里。'], wrong: [['Dots under the characters are the traditional way to stress them.', '在字下面点着重号，是中文传统的强调办法。'], null, ['A heavier Hei is a sound way to stress a word in Song.', '在宋体里换用更粗的黑体，是可靠的强调办法。']] },
    { id: 'c5', at: 'marks', q: ['There is a hole in the middle of this title. What closes it?', '这个标题中间有个空洞。怎样消除？'], fig: () => hole(0), after: () => hole(1), a: 2,
      opts: [['Set the whole title smaller', '把整个标题缩小'], ['Add a space after every mark', '每个标点后面都加空格'], ['Squeeze the neighbouring marks by half a square', '把相邻的标点挤压半格']],
      why: ['Each mark fills half of its square. Where two meet, the empty halves add up. Take one half away and the title closes.', '每个标点只占半格。两个标点相邻，空着的一半就加在一起。去掉半格，标题就紧凑了。'], wrong: [['The hole would shrink with the type and look just as wide.', '空洞会跟着字一起缩小，看上去还是一样宽。'], ['That makes the holes larger.', '这样空洞会更大。'], null] },
    { id: 'c6', at: 'lead', q: ['The same text three times. Which line spacing suits Chinese?', '同一段文字排了三遍。哪一种行距适合中文？'], a: 1, pics: [1.12, 1.65, 2.35].map(v => () => block(v)),
      why: ['Between 1.5 and 1.8 times the type size, each line stands alone and the text is still one block.', '行距是字号的1.5到1.8倍，每行清楚，整段仍是一块。'], wrong: [['The lines nearly touch. Characters are full from top to bottom, so they need more room.', '行与行几乎碰在一起。汉字上下都很满，需要更多空间。'], null, ['The space between the lines is wider than the lines. The block turns into stripes.', '行间的空白比字还高，整段成了条纹。']] },
    { id: 'c7', at: 'vertical', q: ['Three steps of papermaking, set in columns. Which column do you read first?', '造纸的三个步骤，竖着排。先读哪一列？'], fig: () => steps(0), after: () => steps(1), a: 1,
      opts: [['The column on the left', '左边一列'], ['The column on the right', '右边一列'], ['All three at once, row by row', '三列一起，逐行横读']],
      why: ['Vertical Chinese runs down, and the columns follow from right to left: first boil the bark, then beat it to pulp, then lift the sheet.', '竖排自上而下，各列从右到左：先煮树皮，再打成浆，后捞成纸。'] },
    { id: 'c8', at: 'vertical', q: ['An English word stands in a vertical line of Chinese. Which way is right?', '竖排中文里有一个英文词。哪一种排法正确？'], a: 2, pics: ['stack', 'up', 'turn'].map(h => () => column(h)),
      why: ['The word is turned a quarter clockwise, so it runs downwards with the column.', '单词顺时针转90度，和竖列一样自上而下。'], wrong: [['Stacked small letters lose the shape of the word. A few capitals could stand upright, small letters should not.', '小写字母叠起来，词形就没了。几个大写字母可以直立，小写字母不可以。'], ['This one climbs upwards, against the direction of the column.', '这个词自下而上，和竖列的方向相反。'], null] },
    { id: 'c9', at: 'real', q: ['This label will hang in Taipei. Which detail should change?', '这张标签要挂在台北。哪个细节应当改？'], fig: () => taipei(0), after: () => taipei(1), a: 0,
      opts: [['The comma and the full stop should sit in the middle of their squares', '逗号和句号应当位于方格正中'], ['The comma and the full stop should be narrow Latin ones, with a space after them', '逗号和句号应当换成半角的，后面再空一格'], ['The squares should be wider for characters with more strokes', '笔画多的字，方格应当更宽']],
      why: ['The marks sit in the lower left corner, as in Mainland China. Readers in Taiwan and Hong Kong expect them in the middle.', '标点在左下角，这是中国大陆的习惯。台湾和香港的读者习惯标点居中。'], wrong: [null, ['Chinese text takes full-width marks in both places.', '两地的中文都用全角标点。'], ['Every character has the same square, however many strokes it has.', '无论笔画多少，每个字的方格都一样大。']] },
    { id: 'c10', at: 'measure', q: ['The square is 1.0 tall. Read the scale beside the capital P. What follows?', '方格高度为1.0。看大写字母P旁边的刻度，接下来该怎么做？'], fig: () => scale(0), after: () => scale(1), a: 0,
      opts: [['About 0.6: the Latin should grow', '约0.6：西文应当放大'], ['About 0.8: the Latin is right', '约0.8：西文正合适'], ['About 1.0: the Latin should shrink', '约1.0：西文应当缩小']],
      why: ['The top of the P stands a little above 0.6. Capitals should come to between 0.75 and 0.8, so the Latin is too small.', 'P的顶端略高于0.6。大写字母应在0.75到0.8之间，所以西文太小了。'] },
    { id: 'c11', at: 'break', q: ['On which poster have the two scripts been given different parts?', '哪一张海报让两种文字分担了不同的角色？'], a: 1, pics: [equal, shared],
      why: ['One character is the picture, the English line explains it. On the other poster two titles of nearly one size compete.', '一个汉字成为画面，英文负责说明。另一张上，两个差不多大的标题互相争抢。'] },
    { id: 'c12', at: 'miss', make: R => { const a = Math.floor(R() * TICKET.length); return { q: ['One line on this ticket is set badly. Which?', '这张门票上有一行没排好。是哪一行？'], fig: () => ticket(a, 0), after: () => ticket(a, 1), a, opts: TICKET.map(t => t.n), why: TICKET[a].why }; } }
  ] });
})(globalThis);
