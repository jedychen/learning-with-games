/* Lessons 9 to 11: the grid, the Swiss style, design history. These three are the fullest. See lessons.js for the shape of a lesson. */
(function (root) {
'use strict';
const LS = root.LESSONS || require('./lessons.js'), G = root.GD || require('./core.js'), H = root.HISTORY || require('./history.js'), F = LS.F, { INK, PAPER, RED, BLUE, YEL, GREY, PINK } = F, { R, C, E, P, S, T, tag, lines } = F;
const pl = (id, k, h, p, o) => ({ id, k, h, p: p || [], ...o });
const WHY = ['Why it matters', '为什么重要'], MISS = ['Common mistakes', '常见错误'], LOOK = ['What to look for', '测验前看这几点'];
const FIELD = 'rgba(194,24,127,.13)', ALL = { type: 1, left: 1, scale: 1, colour: 1, space: 1, grid: 1 };
const sw = off => l => G.swissify(off ? { ...ALL, [off]: 0 } : ALL, l), none = l => G.swissify({}, l);
/* a page with a grid of pink fields: x0, y0, width, height, margin, columns, rows, gutter */
const fields = (x0, y0, w, h, m, cols, rows, gut) => { const cw = (w - 2 * m - (cols - 1) * gut) / cols, rh = (h - 2 * m - (rows - 1) * gut) / rows; let s = ''; for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) s += R(x0 + m + c * (cw + gut), y0 + m + r * (rh + gut), cw, rh, FIELD); return { s, cw, rh, x: c => x0 + m + c * (cw + gut), y: r => y0 + m + r * (rh + gut), span: n => n * cw + (n - 1) * gut, tall: n => n * rh + (n - 1) * gut }; };

/* ---------- schematics: the grid ---------- */
const anat = l => { const g = fields(20, 16, 240, 320, 20, 4, 6, 10), lab = (y, x1, n) => S(`M${x1} ${y}H286`, PINK, 1) + C(x1, y, 2.5, PINK) + tag(290, y + 4, n[l], { size: 11 });
  return F.svg(430, 352, '#CFCABF', R(20, 16, 240, 320, '#F6F2E8') + g.s + R(g.x(0), g.y(1), g.span(2), g.tall(2), 'none', `stroke="${PINK}" stroke-width="2"`) + R(g.x(3), g.y(4), g.cw, g.rh, 'none', `stroke="${BLUE}" stroke-width="2"`) +
    lab(26, 30, ['margin', '页边距']) + lab(g.y(0) + 16, g.x(3) + g.cw / 2, ['column', '栏']) + lab(g.y(2) + 12, g.x(2) + g.cw + 5, ['gutter', '栏间距']) + lab(g.y(3) + 20, g.x(1) + 20, ['row', '行']) + lab(g.y(4) + 20, g.x(3) + g.cw - 6, ['module', '单元格']) + lab(g.y(1) + 8, g.x(1) + 30, ['zone: several modules', '区域：几个单元格']) ); };
const kinds = k => l => { const g = k === 'one' ? fields(30, 16, 240, 300, 34, 1, 1, 0) : k === 'cols' ? fields(30, 16, 240, 300, 22, 3, 1, 10) : fields(30, 16, 240, 300, 22, 4, 6, 10); let s = R(30, 16, 240, 300, '#F6F2E8') + (k === 'base' ? '' : g.s);
  if (k === 'one') s += R(g.x(0), g.y(0), 120, 9, INK) + lines(g.x(0), g.y(0) + 26, g.cw, 22, 9.6, 3.6, '#6E695F');
  if (k === 'cols') { s += R(g.x(0), g.y(0), g.span(2), 9, INK); for (let c = 0; c < 3; c++) s += lines(g.x(c), g.y(0) + 28, g.cw, 24, 9.6, 3.6, '#6E695F', c === 2 ? .5 : 1); }
  if (k === 'mod') s += R(g.x(2), g.y(0), g.span(2), g.tall(2), RED) + R(g.x(0), g.y(3), g.span(3), 12, INK) + R(g.x(0), g.y(3) + 20, g.span(2), 12, INK) + lines(g.x(0), g.y(5), g.span(2), 4, 9, 3.4, '#6E695F') + lines(g.x(2), g.y(5), g.span(2), 4, 9, 3.4, '#6E695F');
  if (k === 'base') { for (let y = 38; y < 300; y += 12) s += S(`M52 ${y}h196`, PINK, .7); s += R(52, 53, 110, 9, INK) + lines(52, 82.4, 92, 16, 12, 3.6, '#6E695F') + lines(156, 82.4, 92, 16, 12, 3.6, '#6E695F', .4); }
  return F.svg(300, 348, '#CFCABF', s + tag(150, 336, { one: ['Manuscript grid: one block', '单栏网格：一个文字块'], cols: ['Column grid', '分栏网格'], mod: ['Modular grid: columns and rows', '模块网格：有栏也有行'], base: ['Baseline grid: every line of text sits on it', '基线网格：每一行文字都落在上面'] }[k][l], { a: 'middle', size: 11 })); };
const same = i => l => { const g = fields(30, 16, 240, 300, 22, 4, 6, 10); let s = R(30, 16, 240, 300, '#F6F2E8') + g.s;
  if (i === 0) s += R(g.x(0), g.y(0), g.span(4), g.tall(3), BLUE) + R(g.x(0), g.y(3), g.span(3), 14, INK) + lines(g.x(0), g.y(4), g.span(2), 6, 9, 3.4, '#6E695F') + lines(g.x(2), g.y(4), g.span(2), 6, 9, 3.4, '#6E695F', .3);
  if (i === 1) s += R(g.x(0), g.y(0), g.span(2), 14, INK) + lines(g.x(0), g.y(1), g.span(2), 14, 9, 3.4, '#6E695F') + R(g.x(2), g.y(0), g.span(2), g.tall(2), YEL) + R(g.x(2), g.y(2), g.span(2), g.tall(2), RED) + lines(g.x(2), g.y(4), g.span(2), 6, 9, 3.4, '#6E695F', .5);
  if (i === 2) s += R(g.x(1), g.y(0), g.span(3), g.tall(4), INK) + R(g.x(0), g.y(4), g.span(1), 10, RED) + R(g.x(1), g.y(4), g.span(3), 14, INK) + lines(g.x(1), g.y(5), g.span(3), 4, 9, 3.4, '#6E695F', .7);
  return F.svg(300, 332, '#CFCABF', s); };
const capital = n => l => { const U = 6, x0 = 16, w = (58 - (n - 1) * 2) / n; let s = R(x0, 40, 58 * U, 200, '#F6F2E8'); for (let u = 0; u <= 58; u++) s += S(`M${x0 + u * U} ${u % 2 ? 246 : 242}v${u % 2 ? 4 : 8}`, '#8D877B', .8);
  for (let c = 0; c < n; c++) { const x = x0 + c * (w + 2) * U; s += R(x, 40, w * U, 200, FIELD) + lines(x + 3, 52, w * U - 6, 12, 14, 4, '#6E695F', .6); }
  return F.svg(380, 290, '#CFCABF', s + tag(190, 26, n + ' × ' + w + (n > 1 ? ' + ' + (n - 1) + ' × 2' : '') + ' = 58', { a: 'middle', size: 14 }) + tag(190, 276, ['one grid of 58 units, divided six ways', '同一套58个单位的网格，有六种分法'][l], { a: 'middle', size: 11 })); };
const unigrid = l => { let s = R(20, 14, 340, 250, '#F6F2E8') + R(20, 14, 340, 34, '#141414') + T(32, 37, 16, ['Canyon Lands', '峡谷地'][l], '#FFFFFF', { w: 700 }) + T(348, 37, 9, ['National Park', '国家公园'][l], '#FFFFFF', { a: 'end' });
  for (let i = 1; i < 4; i++) s += S(`M${20 + i * 85} 48v216`, PINK, 1, 'stroke-dasharray="4 3"'); s += S('M20 156h340', PINK, 1, 'stroke-dasharray="4 3"');
  s += R(28, 56, 162, 92, '#8FA68E') + R(198, 56, 154, 92, '#C9B38A') + lines(28, 166, 69, 9, 9, 3.4, '#6E695F') + lines(113, 166, 69, 9, 9, 3.4, '#6E695F', .4) + R(198, 164, 154, 92, '#B9CBD6') + S('M210 240l30-34l26 20l34-46l40 30', '#5C7A8A', 2);
  return F.svg(380, 292, '#CFCABF', s + tag(190, 282, ['a black band for the name, and folds that are grid lines', '一条放名称的黑带，折线就是网格线'][l], { a: 'middle', size: 11 })); };
const boot = spans => l => { let s = '', x = 20; for (let i = 0; i < 12; i++) s += R(20 + i * 28.5, 30, 22.5, 190, FIELD) + T(31.25 + i * 28.5, 24, 9, String(i + 1), PINK, { a: 'middle', w: 700 });
  spans.forEach((n, i) => { const w = n * 28.5 - 6; s += R(x, 60, w, 130, [BLUE, '#2F6BD8', '#5C8BE0', '#86A9E8'][i % 4]) + T(x + w / 2, 130, 15, String(n), '#FFFFFF', { a: 'middle', w: 800 }); x += n * 28.5; });
  return F.svg(380, 250, '#FFFFFF', s + tag(190, 240, spans.join(' + ') + ' = 12', { a: 'middle', size: 13 })); };
const spotPic = show => l => { const t = G.spotTask(G.rng(11)), q = G.grid({ w: t.w, h: t.h, grid: t.grid }); let s = ''; if (show) for (const x of q.xs) for (const y of q.ys) s += R(x, y, q.cw, q.rh, FIELD);
  t.items.forEach((it, i) => { s += R(it.x, it.y, it.w, it.h, show && i === t.odd ? RED : INK); }); const o = t.items[t.odd];
  return F.svg(t.w, t.h + 26, '#F6F2E8', s + (show ? R(o.x - 4, o.y - 4, o.w + 8, o.h + 8, 'none', `stroke="${PINK}" stroke-width="1.5" stroke-dasharray="4 3"`) : '') + tag(t.w / 2, t.h + 16, (show ? ['This one starts ' + t.by + ' units off its line', '这一块偏离网格线' + t.by + '个单位'] : ['One block has left the grid. Which one?', '有一块离开了网格。是哪一块？'])[l], { a: 'middle', size: 11 })); };

/* ---------- schematics: the Swiss style ---------- */
const beethoven = l => { const A = [[30, 7, 200, 330], [44, 9, 250, 20], [62, 13, 300, 80], [86, 18, 340, 130], [118, 25, 20, 170], [160, 34, 60, 215], [214, 46, 105, 250]]; return F.svg(300, 424, '#F6F2E8', A.map(([r, w, a0, a1]) => S(F.arc(118, 236, r, a0, a1), INK, w)).join('') +
  T(106, 232, 12, 'beethoven', INK, { w: 700 }) + R(106, 240, 44, 2.5, INK) + R(106, 247, 30, 2.5, INK) + R(0, 396, 300, 28, '#F6F2E8') + tag(150, 414, ['arcs that grow like a sound, text small and flush left', '像声音一样扩散的弧线，文字很小，左对齐'][l], { a: 'middle', size: 10 })); };
const giselle = l => F.svg(300, 424, '#111111', E(196, 170, 46, 60, '#6E6E6E', 'opacity=".55"') + E(190, 150, 24, 26, '#B8B8B8', 'opacity=".7"') + E(202, 262, 66, 44, '#8C8C8C', 'opacity=".45"') + E(196, 250, 92, 20, '#DADADA', 'opacity=".35"') + R(188, 286, 10, 84, '#A8A8A8', 'opacity=".6"') +
  T(84, 396, 84, 'Giselle', '#FFFFFF', { w: 800, tr: 'rotate(-90 84 396)' }) + R(150, 388, 60, 3, '#FFFFFF') + R(150, 396, 96, 3, '#FFFFFF') + tag(150, 416, ['one photograph, one word, black and white', '一张照片，一个词，黑与白'][l], { a: 'middle', size: 10, c: '#FFFFFF' }));
const neue = l => { let s = R(20, 16, 340, 236, '#F6F2E8') + S('M190 16v236', '#8D877B', 1); const col = (x, n, c) => R(x, 34, 60, 5, INK) + lines(x, 50, 68, 17, 9, 3.4, c) + tag(x, 28, n, { size: 10 });
  return F.svg(380, 292, '#CFCABF', s + col(34, 'Deutsch', '#6E695F') + col(112, 'English', '#6E695F') + col(204, 'Français', '#6E695F') + R(282, 34, 68, 68, INK) + R(282, 110, 68, 68, RED) + R(282, 186, 68, 20, '#8D877B') +
    tag(190, 280, ['the same text in three languages, side by side on four columns', '同一段文字的三种语言，并排排在四栏里'][l], { a: 'middle', size: 11 })); };
const subway = l => { const sign = (y, discs, name, arrow) => R(20, y, 340, 78, '#141414') + R(20, y + 5, 340, 3, '#FFFFFF') + discs.map(([c, t], i) => C(52 + i * 44, y + 46, 18, c) + T(52 + i * 44, y + 53.5, 21, t, '#FFFFFF', { w: 700, a: 'middle' })).join('') + T(64 + discs.length * 44, y + 55, 24, name, '#FFFFFF', { w: 700 }) + (arrow ? S(`M318 ${y + 46}h28m-12-11l12 11l-12 11`, '#FFFFFF', 4) : '');
  return F.svg(380, 240, '#8D877B', sign(20, [['#2850AD', 'A'], ['#2850AD', 'C'], ['#2850AD', 'E']], ['Uptown', 'Uptown'][l], 1) + sign(118, [['#EE352E', '1'], ['#EE352E', '2'], ['#EE352E', '3']], ['Downtown', 'Downtown'][l], 0) + tag(190, 226, ['a disc for the line, a name, an arrow: always in this order', '线路圆标、名称、箭头：永远按这个顺序'][l], { a: 'middle', size: 11, c: '#FFFFFF' })); };

/* ---------- schematics: design history ---------- */
const SHORT = { nouveau: ['Art Nouveau', '新艺术'], constr: ['Avant-gardes', '先锋派'], bauhaus: ['Bauhaus', '包豪斯'], deco: ['Art Deco', '装饰艺术'], swiss: ['Swiss Style', '瑞士风格'], corp: ['Corporate', '企业现代主义'], psych: ['Psychedelic', '迷幻海报'], postmod: ['Postmodern', '后现代'], flat: ['Digital', '数字时代'] };
const ECOL = { nouveau: '#7A6A2E', constr: '#D2231A', bauhaus: '#1F4E9C', deco: '#B8923A', swiss: '#141414', corp: '#6E695F', psych: '#C2187F', postmod: '#27A596', flat: '#4F7CFF' };
const yrs = e => { const [a, b] = e.years.split('–'); return [+a, b === 'today' ? 2026 : +b, b === 'today']; };
const timeline = l => { const X = y => 24 + (y - 1860) / 170 * 332; let s = ''; for (let y = 1860; y <= 2020; y += 20) s += S(`M${X(y)} 22v236`, '#D6D0C3', 1) + T(X(y), 16, 9, String(y), '#5C5952', { a: 'middle' });
  H.ERAS.forEach((e, i) => { const id = e.id, [a, b] = yrs(e), y = 28 + i * 25; s += R(X(a), y, X(b) - X(a), 18, ECOL[id], 'rx="2"') + T(X(a) > 200 ? X(a) - 5 : X(b) + 5, y + 13, 11, SHORT[id][l], INK, { w: 700, a: X(a) > 200 ? 'end' : 'start' }); });
  return F.svg(380, 270, '#F6F2E8', s); };
/* one page of an identity manual, with an invented mark: the mark on its construction lines, its clear space, the colours, the typeface, and the same mark on everything */
const manual = l => { const mark = (x, y, k) => C(x, y, 20 * k, INK) + R(x - 20 * k, y - 4 * k, 40 * k, 8 * k, '#F6F2E8') + R(x + 4 * k, y - 20 * k, 6 * k, 16 * k, RED);
  return F.svg(380, 270, '#CFCABF', R(16, 12, 348, 226, '#F6F2E8') + [0, 1, 2, 3, 4, 5, 6].map(i => S(`M${40 + i * 16} 34v96M40 ${34 + i * 16}h96`, '#D6D0C3', 1)).join('') + R(52, 46, 72, 72, 'none', `stroke="${PINK}" stroke-width="1.5" stroke-dasharray="4 3"`) + mark(88, 82, 1.2) +
    tag(40, 28, ['the mark, with clear space', '标志和留空'][l], { size: 9.5 }) + [INK, RED, '#8D877B'].map((c, i) => R(176 + i * 30, 40, 24, 28, c)).join('') + tag(176, 28, ['three colours', '三种颜色'][l], { size: 9.5 }) +
    T(284, 68, 34, 'Aa', INK, { w: 700 }) + tag(284, 28, ['one typeface', '一种字体'][l], { size: 9.5 }) + lines(176, 84, 172, 4, 9, 3.4, '#6E695F') + R(176, 124, 172, 2, INK) +
    R(40, 152, 62, 76, '#FFFFFF', 'stroke="#8D877B" stroke-width="1"') + mark(54, 166, .34) + lines(50, 182, 42, 4, 8, 2.6, '#B5AFA3') +
    R(128, 176, 96, 38, '#FFFFFF', 'stroke="#8D877B" stroke-width="1"') + R(224, 190, 24, 24, '#FFFFFF', 'stroke="#8D877B" stroke-width="1"') + C(150, 216, 8, INK) + C(226, 216, 8, INK) + mark(160, 194, .5) + R(180, 191, 34, 4, INK) +
    R(272, 160, 76, 30, INK) + C(288, 175, 9, '#F6F2E8') + R(279, 173, 18, 4, INK) + R(304, 172, 34, 5, '#F6F2E8') + R(308, 190, 4, 38, '#8D877B') +
    tag(190, 256, ['a page of the manual: one mark on paper, on a van, on a sign', '规范手册的一页：信纸、货车、招牌上是同一个标志'][l], { a: 'middle', size: 10 })); };
const mucha = l => F.svg(220, 430, '#CFCABF', R(40, 10, 140, 400, '#E9DDBF') + R(46, 16, 128, 388, 'none', 'stroke="#7A6A2E" stroke-width="2"') + R(52, 24, 116, 34, '#B8923A') + T(110, 47, 15, 'GISMONDA', '#3D2E18', { f: 'serif', w: 700, a: 'middle', len: 100 }) + C(110, 118, 40, '#C9A24B') + C(110, 118, 33, '#E9DDBF') + C(110, 122, 15, '#D9B99A') +
  P('M96 136h28l22 204h-72Z', '#8A7A3E') + P('M100 150h20l10 150h-40Z', '#B8A45A') + S('M146 110v230', '#5E7A4A', 3) + P('M140 96c6-14 12-14 12 0c0 10-12 10-12 0Z', '#5E7A4A') + R(52, 346, 116, 50, '#B8923A') + T(110, 368, 9, 'THÉÂTRE DE LA', '#3D2E18', { f: 'serif', w: 700, a: 'middle' }) + T(110, 384, 9, 'RENAISSANCE', '#3D2E18', { f: 'serif', w: 700, a: 'middle' }) +
  tag(110, 424, ['tall and narrow, a halo, lettering in bands', '又高又窄，头后有光环，文字放在横带里'][l], { a: 'middle', size: 10 }));
const redWedge = l => F.svg(320, 324, '#EDE6D6', P('M150 0H320V300H96Z', '#16130F') + C(208, 150, 82, '#F4EEDD') + P('M14 40L236 152L44 236Z', '#D2231A') + R(250, 40, 34, 8, '#D2231A', 'transform="rotate(28 267 44)"') + R(56, 256, 40, 7, '#16130F', 'transform="rotate(-20 76 260)"') + R(262, 244, 26, 6, '#F4EEDD', 'transform="rotate(-34 275 247)"') +
  R(0, 300, 320, 24, '#EDE6D6') + tag(160, 316, ['a red wedge drives into a white circle: no ornament, no picture', '红色的楔子刺入白色的圆：没有装饰，没有图画'][l], { a: 'middle', size: 10 }));
const normandie = l => F.svg(280, 420, '#8FB4D9', R(0, 250, 280, 170, '#3D6A9C') + P('M140 60L196 96L170 330H110L84 96Z', '#16130F') + P('M110 330H170L166 366H114Z', '#B3261E') + P('M96 62H184L196 96H84Z', '#F1E9D2') + R(112, 34, 22, 30, '#B3261E') + R(146, 34, 22, 30, '#B3261E') + R(112, 30, 22, 6, '#16130F') + R(146, 30, 22, 6, '#16130F') + S('M140 100v226', '#3A3A3A', 1.5) +
  [[36, 296], [48, 304], [30, 310], [56, 290], [42, 316]].map(([x, y]) => S(`M${x} ${y}l4-3l4 3`, '#FFFFFF', 1.5)).join('') + R(0, 372, 280, 48, '#F1E9D2') + T(140, 402, 26, 'NORMANDIE', '#16130F', { w: 800, a: 'middle', len: 230 }) + tag(140, 20, ['seen from below and dead centre', '从下方正中仰视'][l], { a: 'middle', size: 10, c: '#16130F' }));
const kare = l => { const U = 7, x0 = 48, y0 = 14, px = (x, y, w = 1, h = 1) => R(x0 + x * U, y0 + y * U, w * U, h * U, INK); let s = R(x0, y0, 32 * U, 32 * U, '#FFFFFF'); for (let i = 0; i <= 32; i++) s += S(`M${x0 + i * U} ${y0}v${32 * U}M${x0} ${y0 + i * U}h${32 * U}`, '#E0DCD2', .6);
  s += px(6, 3, 20) + px(6, 27, 20) + px(5, 4, 1, 23) + px(26, 4, 1, 23) + px(9, 6, 14) + px(9, 18, 14) + px(8, 7, 1, 11) + px(23, 7, 1, 11) + px(13, 10, 1, 2) + px(18, 10, 1, 2) + px(16, 10, 1, 3) + px(15, 13) + px(12, 14) + px(13, 15, 6) + px(19, 14) + px(17, 22, 6) + px(7, 28, 18, 2) + px(8, 22, 2);
  return F.svg(320, 268, '#CFCABF', s + tag(160, 256, ['32 × 32 squares, black or white: nothing else to work with', '32 × 32个方格，非黑即白：没有别的材料可用'][l], { a: 'middle', size: 11 })); };
const bayer = l => { const ring = x => C(x, 130, 26, 'none', `stroke="${INK}" stroke-width="11"`), stem = (x, y, h) => R(x - 5.5, y, 11, h, INK); return F.svg(360, 230, '#F3EFE4', ring(60) + stem(86, 104, 57.5) + stem(130, 60, 101.5) + ring(156) + S(F.arc(244, 130, 26, 125, 415), INK, 11) + ring(310) + stem(336, 60, 101.5) +
  S('M20 161.5h320', PINK, 1) + tag(180, 200, ['built from circles and straight lines, with no capitals', '只用圆和直线构成，没有大写字母'][l], { a: 'middle', size: 11 })); };
const eraPage = (era, seed) => l => G.style(era, G.rng(seed), l);

/* ---------- 9 · the grid ---------- */
LS.add({ id: 'grid', pic: 'spot', n: ['The grid', '网格'], sum: ['An invisible frame of columns and rows that decides where everything may start.', '由栏和行组成的隐形骨架，决定每样东西可以从哪里开始。'],
 items: [{ k: 'eye', task: 'spot' }, { k: 'eye', task: 'spot' }, { k: 'eye', task: 'spot' }, { k: 'eye', task: 'spot' }, { k: 'eye', task: 'spot' }, { k: 'eye', task: 'spot' }],
 plates: [
  pl('idea', 'idea', ['A frame you decide on first', '先定下来的一副骨架'], [
    ['A grid is a set of invisible lines that divides a page into columns and rows. You draw it before you place anything. Then every text and picture starts on one of its lines.', '网格是一组看不见的线，把页面分成栏和行。在摆放任何东西之前先把它画好，之后每一段文字、每一张图都从其中一条线开始。'],
    ['It is alignment taken one step further: not only do things line up with each other, they line up with a plan. Switch between the two posters. The pink fields are the grid.', '它是对齐的进一步：内容不只是彼此对齐，而是和一个计划对齐。在两张海报之间切换看看，粉色的区域就是网格。']], { fig: { k: 'flip', states: [{ n: ['Placed by feel', '凭感觉摆放'], doc: F.job('swiss', 'bad'), grid: true }, { n: ['Placed on the grid', '放在网格上'], doc: F.job('swiss', 'fix'), grid: true }] } }),
  pl('parts', 'how', ['The parts of a grid', '网格的组成部分'], [
    ['Margins are the empty bands around the edge. Columns are the upright strips that hold content. Gutters are the gaps between columns and between rows. Rows divide the page from top to bottom.', '页边距是边缘的那一圈空白。栏是承载内容的竖条。栏间距是栏与栏、行与行之间的空隙。行把页面从上到下分开。'],
    ['Where a column crosses a row you get a module, the smallest field of the grid. Several modules joined together make a zone, and a zone is where a picture or a block of text goes.', '栏和行相交的地方是一个单元格，它是网格里最小的区域。几个单元格连在一起成为一个区域，图片或者一块文字就放在区域里。'],
    ['The posters in this game use a grid of 4 columns and 6 rows.', '这个游戏里的海报使用4栏6行的网格。']], { fig: { k: 'svg', svg: anat } }),
  pl('on', 'how', ['On the grid, or off it', '在网格上，还是偏离网格'], [
    ['The rule is simple. Every block of text starts on a column line and a row line: its left edge on the left edge of a column, its top on the top of a row. Lines that follow directly under a block are part of that block.', '规则很简单。每一块文字都从一条列线和一条行线开始：它的左边缘落在某一栏的左边缘上，顶部落在某一行的顶部。紧跟在一块文字下面的行，算作这一块的一部分。'],
    ['A block may be as wide as one column or span several. What it may not do is start between lines. Drag the slider and watch the blocks leave their lines.', '一块内容可以只占一栏，也可以跨好几栏。它不可以做的，是从两条线之间开始。拖动滑块，看着这些内容离开它们的线。']], { rule: 'grid', fig: { k: 'toy', rule: 'grid' } }),
  pl('kinds', 'how', ['Four kinds of grid', '四种网格'], [
    ['A manuscript grid is one block of text inside margins, as in a novel. A column grid divides the page into upright strips, as in a newspaper. A modular grid adds rows, so that pictures can be sized and placed as exactly as text.', '单栏网格是页边距之内的一个文字块，例如小说的内页。分栏网格把页面分成竖条，例如报纸。模块网格再加上行，于是图片的大小和位置可以像文字一样精确。'],
    ['A baseline grid is a set of level lines, one line of text apart. All text sits on it, so that lines in neighbouring columns stand at the same height.', '基线网格是一组水平线，彼此相隔一行文字的距离。所有文字都落在上面，于是相邻两栏的文字行高度一致。']], { fig: { k: 'flip', states: [{ n: ['Manuscript', '单栏'], svg: kinds('one') }, { n: ['Columns', '分栏'], svg: kinds('cols') }, { n: ['Modular', '模块'], svg: kinds('mod') }, { n: ['Baseline', '基线'], svg: kinds('base') }] } }),
  pl('spot', 'how', ['Seeing what has left the grid', '看出什么离开了网格'], [
    ['A trained eye finds the block that is off without seeing the grid. Look along the left edges of blocks that sit above each other: they should form one straight line. Then look along the tops of blocks that sit side by side.', '训练过的眼睛不用看到网格，也能找出偏离的那一块。沿着上下排列的各块内容的左边缘看过去：它们应该连成一条直线。然后沿着左右并排的各块内容的顶部看过去。'],
    ['The one that breaks a line by a few units is the one that left the grid. In the test it is off by 5 to 8 units, which is small but visible.', '有一块偏了几个单位、破坏了一条线，它就是离开网格的那一块。测验里的偏差是5到8个单位，很小，但看得出来。']], { fig: { k: 'flip', states: [{ n: ['Without the grid', '不显示网格'], svg: spotPic(0) }, { n: ['With the grid', '显示网格'], svg: spotPic(1) }] } }),
  pl('why', 'why', WHY, [
    ['A grid makes hundreds of small decisions at once. Without one, every element needs a fresh decision about where it goes, and no two decisions quite agree. With one, there are only a few places anything can start, and they all agree.', '网格一次做完几百个小决定。没有它，每个元素放在哪里都要重新决定，而任何两个决定都不会完全一致。有了它，任何东西只有少数几个位置可以开始，而且这些位置彼此一致。'],
    ['It also makes pages belong together. The three pages here are different, yet they are clearly from one publication, because they share one grid. That is why magazines, websites and apps are all built on grids, and why a team of ten designers can produce work that looks like one hand.', '它还让页面彼此相属。这里的三个页面各不相同，却明显出自同一份出版物，因为它们共用一套网格。这就是为什么杂志、网站和应用都建立在网格上，也是为什么十个设计师的团队能做出像出自一人之手的作品。'],
    ['A grid is a help, not a cage. It leaves the content free and takes the guessing away.', '网格是帮手，不是笼子。内容仍然自由，被拿走的只是猜测。']], { fig: { k: 'flip', states: [{ n: ['Page 1', '第1页'], svg: same(0) }, { n: ['Page 2', '第2页'], svg: same(1) }, { n: ['Page 3', '第3页'], svg: same(2) }] } }),
  pl('capital', 'real', ['One grid, six layouts', '一套网格，六种版面'], [
    ['In 1962 the Swiss designer Karl Gerstner designed the business magazine Capital. He wanted a grid that would allow many different layouts and still keep them related.', '1962年，瑞士设计师卡尔·格斯特纳设计了商业杂志《Capital》。他想要一套既允许多种不同版面、又能让它们彼此关联的网格。'],
    ['His answer was a page width of 58 units. That number can be divided into 1, 2, 3, 4, 5 or 6 columns, always with a gutter of exactly 2 units. Step through the six and check the sums.', '他的答案是把版面宽度定为58个单位。这个数可以分成1、2、3、4、5或6栏，而栏间距永远正好是2个单位。依次看这六种分法，核对一下算式。']], { src: ['After the grid by Karl Gerstner for the magazine Capital, 1962.', '参照卡尔·格斯特纳为《Capital》杂志设计的网格（1962年）绘制。'],
    fig: { k: 'flip', states: [1, 2, 3, 4, 5, 6].map(n => ({ n: [String(n), String(n)], svg: capital(n) })) } }),
  pl('unigrid', 'real', ['Every park, one system', '所有公园，一套系统'], [
    ['The United States National Park Service prints a folded brochure for each of its parks. In 1977 Massimo Vignelli gave them all one system, the Unigrid.', '美国国家公园管理局为每一座公园印制一份折叠的导览册。1977年，马西莫·维涅里为它们设计了统一的系统，叫作Unigrid。'],
    ['Each brochure is one sheet whose folds are grid lines. A black band across the top carries the name of the park, and maps, photographs and text fill the fields below. Hundreds of parks have used it, and you can recognise one of these brochures from across a room.', '每一份导览册是一张纸，折线就是网格线。顶部横贯一条黑带，放公园的名称，地图、照片和文字填在下面的区域里。几百座公园使用过这套系统，隔着一个房间就能认出这种导览册。']], { src: ['After the Unigrid system by Massimo Vignelli for the United States National Park Service, 1977. The park named here is invented.', '参照马西莫·维涅里为美国国家公园管理局设计的Unigrid系统（1977年）绘制。图中的公园名称是虚构的。'], fig: { k: 'svg', svg: unigrid } }),
  pl('twelve', 'real', ['Twelve columns on the web', '网页上的十二栏'], [
    ['In 2011 Mark Otto and Jacob Thornton, who worked at Twitter, published Bootstrap, a free kit for building web pages. At its centre is a grid of 12 columns.', '2011年，在推特工作的马克·奥托和雅各布·桑顿发布了Bootstrap，一套用来搭建网页的免费工具。它的核心是一套12栏的网格。'],
    ['Why 12? It divides evenly by 2, 3, 4 and 6, so one grid gives halves, thirds, quarters and uneven pairs such as 3 and 9. On a narrow phone the same blocks simply stack. A very large share of websites have been built on this grid or on one like it.', '为什么是12？它能被2、3、4和6整除，所以一套网格就能给出二等分、三等分、四等分，以及3加9这样的不等分。在窄窄的手机上，同样的内容块只要上下叠放就行。非常多的网站建立在这套网格或类似的网格上。']], { src: ['After the 12-column grid of Bootstrap by Mark Otto and Jacob Thornton, 2011.', '参照马克·奥托和雅各布·桑顿开发的Bootstrap（2011年）的12栏网格绘制。'],
    fig: { k: 'flip', states: [[12], [6, 6], [4, 4, 4], [3, 9], [3, 3, 3, 3]].map(a => ({ n: [a.join(' + '), a.join(' + ')], svg: boot(a) })) } }),
  pl('miss', 'miss', MISS, [], { list: [
    ['Drawing a grid and then placing things by feel.', '画好了网格，却仍然凭感觉摆放。'],
    ['Almost on the line. A block that starts a few units off looks like an error.', '差一点落在线上。偏了几个单位的内容块，看起来像个错误。'],
    ['Lining up the left edges and forgetting the rows, so the tops do not agree.', '只对齐了左边缘，忘了行，于是各块的顶部对不上。'],
    ['Too many columns for a small page. Four are plenty for a poster.', '小小的页面用了太多栏。海报用四栏就足够了。'],
    ['Filling every module. Empty modules are part of the design.', '把每一个单元格都填满。空着的单元格也是设计的一部分。']],
    fig: { k: 'flip', states: [{ n: ['Off by 9', '偏离9个单位'], doc: F.toy('grid', 9), grid: true, mark: 'grid' }, { n: ['On the grid', '落在网格上'], doc: F.toy('grid', 0), grid: true }] } }),
  pl('look', 'look', LOOK, [['The test shows blocks on a hidden grid. One of them has left it. Click that one.', '测验里，一些色块排在一套隐藏的网格上，其中一块离开了网格。点出那一块。']], { list: [
    ['Find blocks that sit above each other. Do their left edges make one straight line?', '找出上下排列的色块。它们的左边缘连成一条直线吗？'],
    ['Find blocks that sit side by side. Do their tops agree?', '找出左右并排的色块。它们的顶部对得上吗？'],
    ['Compare the gutters. A gap that is narrower or wider than the others gives the block away.', '比较栏间距。比别处窄或宽的那个空隙，会暴露出那一块。'],
    ['The height of a block tells you nothing. Blocks may be as tall as they like.', '色块的高度说明不了什么。它们可以有任意的高度。']], fig: { k: 'page', doc: F.job('swiss', 'fix'), grid: true } })
 ] });

/* ---------- 10 · the Swiss style ---------- */
LS.add({ id: 'swiss', pic: 'quiz_swiss', n: ['The Swiss style', '瑞士风格'], sum: ['Six habits that make a page clear and calm. Most of today\'s interfaces and signs still use them.', '让页面清晰而平静的六个习惯。今天大多数界面和标识仍在使用它们。'],
 items: [0, 1, 2, 3, 4, 5].map(() => ({ k: 'quiz', kind: 'swiss' })),
 plates: [
  pl('idea', 'idea', ['A method, not a look', '是一种方法，不是一种样子'], [
    ['The Swiss style, also called the International Typographic Style, was developed in Switzerland in the 1950s. Its aim was to present information clearly and without the designer\'s personal taste standing in the way.', '瑞士风格也叫国际主义平面设计风格，20世纪50年代形成于瑞士。它的目标是清楚地呈现信息，不让设计师的个人趣味挡在中间。'],
    ['It is best understood as six habits that work together. The same announcement is shown here without them and with them.', '最好把它理解为六个共同起作用的习惯。这里是同一则通告，分别在没有它们和有它们时的样子。']], { fig: { k: 'flip', states: [{ n: ['Before', '之前'], doc: none }, { n: ['Swiss', '瑞士风格'], doc: sw(), grid: true }] } }),
  pl('roots', 'how', ['Where it came from', '它从哪里来'], [
    ['Its roots are in the 1920s: the Bauhaus, the New Typography of Jan Tschichold, and the Constructivists had already argued for sans-serif type, asymmetry and geometry. After 1945 two Swiss schools turned those ideas into a teachable method: the school in Basel, with Emil Ruder and Armin Hofmann, and the school in Zurich, with Josef Müller-Brockmann.', '它的根在20世纪20年代：包豪斯、扬·奇肖尔德的新字体排印和构成主义者，已经提出了无衬线字体、不对称和几何形式的主张。1945年以后，两所瑞士学校把这些想法变成了一套可以教授的方法：巴塞尔的学校，有埃米尔·鲁德和阿明·霍夫曼；苏黎世的学校，有约瑟夫·米勒-布罗克曼。'],
    ['Switzerland publishes its notices in several languages at once, so its designers needed pages on which German, French and Italian could stand side by side as equals. A grid and one plain typeface do that. In 1957 two new sans-serif typefaces appeared, Helvetica and Univers, and gave the method its voice.', '瑞士的公告要同时用几种语言发布，所以设计师需要让德语、法语和意大利语能平等并排的版面。网格加上一种朴素的字体可以做到这一点。1957年，两种新的无衬线字体Helvetica和Univers问世，这套方法有了自己的声音。'],
    ['Photographs replaced drawings, because a photograph was felt to report and not to interpret.', '照片取代了手绘插图，因为人们认为照片是在报道，而不是在诠释。']], { fig: { k: 'era', era: 'swiss' } }),
  pl('habits', 'how', ['The six habits', '六个习惯'], [
    ['Turn each habit on and off and watch what it does to the poster. The test shows a poster with one habit missing and asks you which one.', '把每个习惯打开、关上，看看它对海报做了什么。测验会出示一张缺少其中一个习惯的海报，问你缺的是哪一个。']], { list: [
    ['Sans-serif type. One plain typeface for everything.', '无衬线字体。所有文字只用一种朴素的字体。'],
    ['Flush left. A straight left edge and a ragged right edge, never centred.', '左对齐。左边一条直线，右边自然参差，从不居中。'],
    ['Strong size contrast. One large size and one small size, with nothing in between.', '强烈的字号对比。一种大字号和一种小字号，中间没有别的。'],
    ['Few colours. Black, the paper, and one signal colour.', '少量颜色。黑色、纸色，加一种强调色。'],
    ['Active white space. No frame and no ornament. Empty space does the work.', '主动的留白。没有边框，没有装饰，让空白发挥作用。'],
    ['A grid. Every block starts on a grid line.', '网格。每一块内容都从一条网格线开始。']], fig: { k: 'swiss' } }),
  pl('missing', 'how', ['What each one looks like when it is missing', '缺了其中一个是什么样子'], [
    ['Step through these six posters. In each, five habits are on and one is off. Learn the sign of each missing habit.', '依次看这六张海报。每一张都有五个习惯在起作用，一个被关掉。记住每个习惯缺失时的特征。'],
    ['No sans-serif: you see serifs or handwriting. Not flush left: the text is centred. No size contrast: the title is only a little larger than the rest. Too many colours: purple, green and blue text on a tinted ground. No active space: a frame and an ornament appear. No grid: everything looks right, but the blocks start a little beside the pink fields.', '没有无衬线字体：能看到衬线或者手写体。没有左对齐：文字是居中的。没有字号对比：标题只比其他文字大一点。颜色太多：有色的底上出现紫色、绿色和蓝色的文字。没有主动的留白：出现了边框和装饰。没有网格：一切看起来都对，但内容块的起点略微偏离粉色区域。']],
    { fig: { k: 'flip', states: [['type', ['No sans-serif', '缺无衬线字体']], ['left', ['Not flush left', '缺左对齐']], ['scale', ['No size contrast', '缺字号对比']], ['colour', ['Too many colours', '缺少量颜色']], ['space', ['No active space', '缺主动的留白']], ['grid', ['No grid', '缺网格']]].map(([k, n]) => ({ n, doc: sw(k), grid: true, key: k })) } }),
  pl('why', 'why', WHY, [
    ['The Swiss designers believed that design should serve the message and the reader, and that a clear order is a form of honesty. Whatever you think of that belief, the method works: a page made this way can be read fast, by anyone, in any language.', '瑞士设计师相信，设计应当服务于信息和读者，清晰的秩序是诚实的一种形式。不管你怎么看待这种信念，这套方法确实有效：这样做出来的页面，任何人、用任何语言都能很快读懂。'],
    ['It also scales. Because it rests on rules and not on one person\'s hand, a whole company can apply it. In the 1960s it became the style of airlines, banks, pharmaceutical firms and transport systems around the world, which is how it got its second name, the International Style.', '它还可以推广。因为它依靠的是规则，而不是某一个人的手，整个公司都可以照着做。到了20世纪60年代，它成为世界各地航空公司、银行、制药企业和交通系统的风格，这也是它另一个名字“国际主义风格”的由来。'],
    ['When you use an app or follow signs through an airport, you are reading its grammar.', '你使用一个应用、或者跟着机场的标识走的时候，读到的就是它的语法。']], { fig: { k: 'flip', states: [{ n: ['All six on', '六个全开'], doc: sw(), grid: true }, { n: ['All six off', '六个全关'], doc: none }] } }),
  pl('beethoven', 'real', ['A concert poster', '一张音乐会海报'], [
    ['Josef Müller-Brockmann designed posters for the concert hall of Zurich, the Tonhalle, for more than twenty years. His Beethoven poster of 1955 has no portrait of the composer and no instruments.', '约瑟夫·米勒-布罗克曼为苏黎世音乐厅设计海报，前后二十多年。他1955年的贝多芬海报上，没有作曲家的肖像，也没有乐器。'],
    ['It shows black arcs that grow thicker as they move outward, like a sound spreading. The text is small, set in one sans-serif, flush left, and placed at the point from which the arcs turn. The sizes and positions follow a strict geometric plan.', '画面上是一圈圈黑色的弧线，越往外越粗，像声音在扩散。文字很小，用一种无衬线字体左对齐排列，放在弧线旋转的中心。大小和位置都遵循严格的几何规划。']], { src: ['After Josef Müller-Brockmann, poster "Beethoven" for the Tonhalle, Zurich, 1955.', '参照约瑟夫·米勒-布罗克曼为苏黎世音乐厅设计的海报《贝多芬》（1955年）绘制。'], fig: { k: 'svg', svg: beethoven } }),
  pl('giselle', 'real', ['A ballet poster', '一张芭蕾舞海报'], [
    ['Armin Hofmann taught at the school in Basel for forty years. His poster for the ballet Giselle, made in 1959, uses two things only: a blurred photograph of a turning dancer, and the title in tall white sans-serif letters running up the side.', '阿明·霍夫曼在巴塞尔的学校任教四十年。他1959年为芭蕾舞剧《吉赛尔》设计的海报只用了两样东西：一张旋转中的舞者的模糊照片，以及沿着一侧向上排列的白色无衬线大字剧名。'],
    ['Soft against sharp, moving against still, black against white. Hofmann used black and white by choice, and argued that it trains the eye for contrast better than colour does.', '柔和对锐利，运动对静止，黑对白。霍夫曼有意只用黑白两色，他认为这比彩色更能训练眼睛对对比的感受。']], { src: ['After Armin Hofmann, poster "Giselle" for the open-air theatre in Basel, 1959.', '参照阿明·霍夫曼为巴塞尔露天剧场设计的海报《吉赛尔》（1959年）绘制。'], fig: { k: 'svg', svg: giselle } }),
  pl('neue', 'real', ['A journal in three languages', '一本三种语言的杂志'], [
    ['From 1958 to 1965 four designers in Zurich, Richard Paul Lohse, Josef Müller-Brockmann, Hans Neuburg and Carlo Vivarelli, published the journal Neue Grafik. It showed the new Swiss work to the rest of the world.', '从1958年到1965年，苏黎世的四位设计师理查德·保罗·洛斯、约瑟夫·米勒-布罗克曼、汉斯·诺伊堡和卡洛·维瓦雷利出版了杂志《新平面设计》，把瑞士的新作品介绍给世界。'],
    ['The journal was its own best example. Every article ran in German, English and French, side by side in parallel columns on one strict grid, in one sans-serif typeface.', '这本杂志本身就是最好的例子。每篇文章都用德语、英语和法语刊出，在一套严格的网格上并排成平行的几栏，只用一种无衬线字体。']], { src: ['After a spread of the journal Neue Grafik (New Graphic Design), Zurich, 1958 to 1965.', '参照杂志《新平面设计》（苏黎世，1958至1965年）的一个跨页绘制。'], fig: { k: 'svg', svg: neue } }),
  pl('subway', 'real', ['Signs under a city', '一座城市地下的标识'], [
    ['By the 1960s the signs in New York\'s subway were a tangle of styles from three former companies. The design firm Unimark, led there by Massimo Vignelli and Bob Noorda, studied how riders move and wrote a manual for a single system, published in 1970.', '到20世纪60年代，纽约地铁的标识是三家旧公司留下的各种风格的混杂。设计公司Unimark由马西莫·维涅里和鲍勃·诺达主持这个项目，他们研究了乘客的行走路线，编写了一套统一系统的规范手册，在1970年出版。'],
    ['Every sign uses the same sans-serif type, the same few sizes, and the same order of parts, and it appears only where a rider must decide. The signs are drawn here as they look today.', '每一块标识都用同一种无衬线字体、同样的几种字号、同样的元素顺序，而且只出现在乘客需要做决定的地方。这里画的是它们今天的样子。']], { src: ['After the signs of the New York City subway, based on the Graphics Standards Manual by Unimark International (Massimo Vignelli and Bob Noorda), 1970.', '参照纽约地铁的标识绘制。这些标识以Unimark International公司（马西莫·维涅里和鲍勃·诺达）1970年的《图形标准手册》为基础。'], fig: { k: 'svg', svg: subway } }),
  pl('miss', 'miss', MISS, [], { list: [
    ['Thinking that the typeface is the style. Centred Helvetica in five sizes is not Swiss.', '以为用对字体就是这种风格。居中排列、有五种字号的Helvetica并不是瑞士风格。'],
    ['Keeping a frame, a shadow or an ornament "to finish it". The space is the finish.', '为了“收尾”保留边框、阴影或装饰。留白本身就是收尾。'],
    ['Three or four sizes. The style lives on the jump between one large and one small.', '用三四种字号。这种风格靠的是一大一小之间的跳跃。'],
    ['A signal colour used in many places. It should appear once.', '强调色用在许多地方。它应该只出现一次。'],
    ['Using it for everything. It is calm and neutral, which is wrong for a carnival.', '什么都用它。它平静而中性，用在狂欢节上就不对了。']],
    fig: { k: 'flip', states: [{ n: ['Right typeface, centred', '字体对了，却居中'], doc: sw('left') }, { n: ['Framed and ornamented', '有边框和装饰'], doc: sw('space') }, { n: ['All six', '六个齐全'], doc: sw(), grid: true }] } }),
  pl('look', 'look', LOOK, [['Each question shows a poster with five habits on and one off. Check the six in this order.', '每道题出示一张海报，五个习惯在起作用，一个被关掉。按下面的顺序检查这六项。']], { list: [
    ['Letters: serifs or handwriting anywhere? Then sans-serif type is missing.', '字母：有没有衬线或手写体？有的话，缺的是无衬线字体。'],
    ['Edge: is the text centred? Then flush left is missing.', '边线：文字是居中的吗？是的话，缺的是左对齐。'],
    ['Sizes: is the title only a little larger than the rest? Then size contrast is missing.', '字号：标题只比其他文字大一点吗？是的话，缺的是字号对比。'],
    ['Colours: several coloured texts? Then few colours is missing.', '颜色：有好几种颜色的文字吗？有的话，缺的是少量颜色。'],
    ['Frame or ornament? Then active white space is missing.', '有边框或装饰吗？有的话，缺的是主动的留白。'],
    ['All of the above look right? Then check the pink fields: the blocks have left the grid.', '以上都没问题？那就看粉色区域：内容块离开了网格。']], fig: { k: 'page', doc: sw(), grid: true } })
 ] });

/* ---------- 11 · design history ---------- */
const SEE = {
  nouveau: ['Works to look up: Henri de Toulouse-Lautrec, "Moulin Rouge: La Goulue", 1891. Alphonse Mucha, "Gismonda", 1894. William Morris, the Kelmscott Chaucer, 1896.', '可以去找来看的作品：图卢兹-劳特累克《红磨坊：拉·古留》，1891年。阿尔丰斯·穆夏《吉斯蒙达》，1894年。威廉·莫里斯，凯尔姆斯科特版《乔叟作品集》，1896年。'],
  constr: ['Works to look up: El Lissitzky, "Beat the Whites with the Red Wedge", 1919. Alexander Rodchenko, the poster "Books" for the Leningrad state publisher, 1924.', '可以去找来看的作品：埃尔·利西茨基《用红色楔子攻打白军》，1919年。亚历山大·罗德琴科为列宁格勒国家出版社设计的海报《书》，1924年。'],
  bauhaus: ['Works to look up: Joost Schmidt, poster for the Bauhaus exhibition in Weimar, 1923. Herbert Bayer, the universal alphabet, 1925. Jan Tschichold, "Die neue Typographie", 1928.', '可以去找来看的作品：约斯特·施密特，魏玛包豪斯展览海报，1923年。赫伯特·拜耶，通用字母表，1925年。扬·奇肖尔德《新字体排印》，1928年。'],
  deco: ['Works to look up: A. M. Cassandre, "Nord Express", 1927, and "Normandie", 1935. Edward McKnight Kauffer, posters for London\'s Underground in the 1920s and 1930s.', '可以去找来看的作品：A. M. 卡桑德尔《北方快车》（1927年）和《诺曼底号》（1935年）。爱德华·麦克奈特·考弗在20世纪二三十年代为伦敦地铁设计的海报。'],
  swiss: ['Works to look up: Josef Müller-Brockmann, "Beethoven", 1955. Armin Hofmann, "Giselle", 1959. The typeface Helvetica by Max Miedinger with Eduard Hoffmann, 1957.', '可以去找来看的作品：约瑟夫·米勒-布罗克曼《贝多芬》，1955年。阿明·霍夫曼《吉赛尔》，1959年。马克斯·米丁格与爱德华·霍夫曼设计的字体Helvetica，1957年。'],
  psych: ['Works to look up: Wes Wilson, posters for the Fillmore Auditorium, San Francisco, 1966. Milton Glaser, the Bob Dylan poster, 1966.', '可以去找来看的作品：韦斯·威尔逊为旧金山菲尔莫尔礼堂设计的海报，1966年。米尔顿·格拉瑟的鲍勃·迪伦海报，1966年。'],
  postmod: ['Works to look up: April Greiman, "Does It Make Sense?", an issue of Design Quarterly, 1986. The furniture and patterns of the Memphis group, Milan, 1981. David Carson, the magazine Ray Gun, from 1992.', '可以去找来看的作品：艾普丽尔·格雷曼《这有意义吗？》，《设计季刊》的一期，1986年。孟菲斯小组的家具和图案，米兰，1981年。戴维·卡森的杂志《Ray Gun》，1992年起。'],
  flat: ['Works to look up: Susan Kare, the icons of the first Macintosh, 1984. Apple, iOS 7, 2013. Google, Material Design, 2014.', '可以去找来看的作品：苏珊·卡雷，第一代Macintosh的图标，1984年。苹果公司的iOS 7，2013年。谷歌的Material Design，2014年。'] };
const eraPlate = id => { const e = H.ERAS.find(x => x.id === id), [a, b, now] = yrs(e); return pl(id, 'how', [e.n[0] + ', ' + a + ' to ' + (now ? 'today' : b), e.n[1] + '，' + a + '年至' + (now ? '今' : b + '年')], [e.idea, e.left, SEE[id]], { list: e.look, fig: { k: 'era', era: id } }); };
const corpPlate = () => { const e = H.ERAS.find(x => x.id === 'corp'), [a, b] = yrs(e); return pl('corp', 'how', [e.n[0] + ', ' + a + ' to ' + b, e.n[1] + '，' + a + '年至' + b + '年'], [e.idea, e.left,
  ['The test shows no poster for this period, because it has no new look of its own. It took the Swiss look and wrote it down as rules for a whole company.', '测验里没有这个时期的海报，因为它没有自己的新面貌。它沿用了瑞士风格的面貌，并把它写成了整家公司都要遵守的规则。']], { list: e.look, fig: { k: 'svg', svg: manual } }); };
LS.add({ id: 'history', pic: 'quiz_era', n: ['Design history', '设计史'], sum: ['Nine periods, each an answer to the one before. Learn to tell their posters apart by four clues.', '九个时期，每一个都是对前一个的回应。学会用四条线索把它们的海报区分开。'],
 items: [0, 1, 2, 3, 4, 5, 6, 7].map(() => ({ k: 'quiz', kind: 'era' })),
 plates: [
  pl('idea', 'idea', ['Every style answers the one before', '每一种风格都是对前一种的回应'], [
    ['Graphic design as a profession is about 150 years old. In that time its look has changed completely several times, and never by accident. Each new style was an argument against the one before: too cold, too fussy, too serious, too loud.', '平面设计作为一种职业，大约有150年的历史。在这段时间里，它的面貌彻底改变过好几次，没有一次是偶然的。每一种新风格都是对前一种的反驳：太冷、太繁琐、太严肃、太吵。'],
    ['This lesson walks through nine periods. For each one you get the idea behind it, the signs to recognise it by, and works to look up. Eight of them have a poster look of their own, and those are the ones the test shows.', '这一课带你走过九个时期。每个时期都会讲到它背后的想法、辨认它的特征，以及可以去找来看的作品。其中八个时期有自己的海报面貌，测验考的就是这八个。']], { fig: { k: 'svg', svg: timeline } }),
  pl('clues', 'how', ['Four clues to read any poster', '读懂任何一张海报的四条线索'], [
    ['You can place almost any poster by asking four questions, always in the same order.', '按同样的顺序问四个问题，几乎可以判断任何一张海报属于哪个时期。']], { list: [
    ['Layout: is it centred and symmetrical, or pushed to one side? Is anything at an angle?', '版面：是居中对称的，还是偏向一侧的？有没有倾斜的东西？'],
    ['Colour: earthy, primary, gold on dark, clashing, pastel, or one flat bright colour?', '颜色：大地色、三原色、深底配金色、互相冲撞的颜色、粉彩色，还是一种明亮的纯色？'],
    ['Letters: decorated serifs, heavy capitals, plain lower case, swollen handwriting, or a mix?', '字母：带装饰的衬线字、粗重的大写字母、朴素的小写字母、膨胀的手写字，还是混搭？'],
    ['Shapes: plants and borders, wedges and bars, circles and squares, steps and fans, rings, scattered bits, or cards?', '形状：植物和边框、楔形和粗线、圆和方、阶梯和扇形、圆环、散落的碎片，还是卡片？']],
    fig: { k: 'flip', states: [['nouveau', 3], ['constr', 3], ['deco', 3], ['postmod', 3]].map(([id, seed]) => ({ n: SHORT[id], doc: eraPage(id, seed) })) } }),
  ...H.ERAS.map(e => e.id === 'corp' ? corpPlate() : eraPlate(e.id)),
  pl('pairs', 'how', ['Pairs that are easy to confuse', '容易混淆的几对'], [
    ['Art Nouveau and Art Deco are both centred and decorated. Nouveau is soft: plants, curves, earthy colours. Deco is hard: steps, fans, straight lines, gold on a dark ground.', '新艺术和装饰艺术都是居中的，也都有装饰。新艺术是柔软的：植物、曲线、大地色。装饰艺术是硬朗的：阶梯、扇形、直线、深底配金色。'],
    ['The avant-gardes and the Bauhaus both use geometry and red. The avant-garde poster is a diagonal in red and black, with heavy capitals. The Bauhaus poster stands upright, adds yellow and blue, and writes in lower case.', '先锋派和包豪斯都使用几何形状和红色。先锋派的海报是红黑两色的斜线构图，配粗重的大写字母。包豪斯的海报是端正的，加上了黄色和蓝色，用小写字母书写。'],
    ['Psychedelic and postmodern posters both break the rules. The psychedelic one is centred, with rings and swollen letters in two clashing colours. The postmodern one is scattered: tilted layers, pastel shapes, several typefaces.', '迷幻海报和后现代海报都在打破规则。迷幻海报是居中的，有圆环和膨胀的字母，用两种互相冲撞的颜色。后现代海报是散开的：倾斜的层次、粉彩色的形状、好几种字体。'],
    ['The Swiss style and the digital age are both plain sans-serif. The Swiss poster is flush left on paper, with one red block. The digital one is centred on a rounded card with a button.', '瑞士风格和数字时代都使用朴素的无衬线字体。瑞士风格的海报在纸色上左对齐，有一块红色。数字时代的是居中的，放在圆角卡片上，带一个按钮。']],
    { fig: { k: 'flip', states: [[['nouveau', 'deco'], ['Nouveau, Deco', '新艺术、装饰艺术']], [['constr', 'bauhaus'], ['Avant-garde, Bauhaus', '先锋派、包豪斯']], [['psych', 'postmod'], ['Psychedelic, Postmodern', '迷幻、后现代']], [['swiss', 'flat'], ['Swiss, Digital', '瑞士风格、数字时代']]].map(([p, n]) => ({ n, docs: p.map(id => eraPage(id, 8)) })) } }),
  pl('why', 'why', WHY, [
    ['History gives you a vocabulary. Every style carries a tone that readers feel even when they cannot name it: gold on navy says luxury, a red diagonal says protest, a rounded card says app. If you know where a look comes from, you can choose it on purpose, or avoid saying something you did not mean.', '历史给你一套词汇。每一种风格都带着一种语气，读者即使叫不出名字也感受得到：深蓝配金色表示奢华，红色的斜线表示抗议，圆角卡片表示应用。知道一种样子从哪里来，你就可以有意识地选用它，或者避免说出你并不想说的话。'],
    ['It also shows that the rules in this game are not laws of nature. Each one was somebody\'s answer to a problem, and later designers broke it for reasons of their own. You can break a rule well only when you know what it was for.', '历史还说明，这个游戏里的规则并不是自然法则。每一条都是某个人对某个问题的回答，后来的设计师又因为各自的理由打破了它。只有知道一条规则是为了什么，才能把它打破得好。'],
    ['Here is one announcement in the manner of four periods. The words are the same. Listen to how the tone changes.', '这里是同一则通告，分别按四个时期的手法来做。文字是一样的。听一听语气怎样变化。']], { fig: { k: 'flip', states: [['bauhaus', 0], ['deco', 0], ['psych', 0], ['flat', 0]].map(([id]) => ({ n: SHORT[id], doc: eraPage(id, 21) })) } }),
  pl('gismonda', 'real', ['A poster people stole from walls', '一张被人从墙上揭走的海报'], [
    ['At the end of 1894 the actress Sarah Bernhardt needed a poster in a hurry for her play Gismonda in Paris. The job went to Alphonse Mucha, a Czech illustrator who was little known at the time.', '1894年年底，女演员莎拉·伯恩哈特急需为她在巴黎上演的戏剧《吉斯蒙达》做一张海报。这项工作交给了阿尔丰斯·穆夏，一位当时还没有什么名气的捷克插画家。'],
    ['His poster was unlike the others on the street: tall and narrow, nearly life-size, in soft colours, with the actress in a long robe, a halo-like arch behind her head, and the lettering set into decorated bands. It made him famous at once, and collectors are said to have cut copies from the walls.', '他的海报和街上其他的海报都不一样：又高又窄，接近真人大小，颜色柔和，女演员身穿长袍，头后有一道光环般的拱形，文字嵌在带装饰的横带里。这张海报让他一举成名，据说有收藏者把它从墙上割下来带走。']], { src: ['After Alphonse Mucha, poster "Gismonda" for Sarah Bernhardt at the Théâtre de la Renaissance, Paris, 1894.', '参照阿尔丰斯·穆夏为莎拉·伯恩哈特在巴黎文艺复兴剧院的演出设计的海报《吉斯蒙达》（1894年）绘制。'], fig: { k: 'svg', svg: mucha } }),
  pl('wedge', 'real', ['A poster made of three shapes', '一张由三个形状构成的海报'], [
    ['During the Russian civil war El Lissitzky made a poster with no people in it at all. A red wedge drives into a white circle, on a ground split into black and white. The few words sit among the shapes like more shapes.', '在俄国内战期间，埃尔·利西茨基做了一张完全没有人物的海报。一个红色的楔子刺入一个白色的圆，背景分成黑白两半。寥寥几个词像另一些形状一样，散布在这些形状之间。'],
    ['The message was political, and readers were expected to grasp it from geometry alone: sharp against round, red against white. It showed how much meaning plain shapes and two colours can carry, and designers have borrowed that language ever since.', '它传达的是政治信息，而且要读者只凭几何形状就能领会：尖锐对圆润，红对白。它证明了朴素的形状和两种颜色能承载多少含义，此后的设计师一直在借用这种语言。']], { src: ['After El Lissitzky, poster "Beat the Whites with the Red Wedge", 1919.', '参照埃尔·利西茨基的海报《用红色楔子攻打白军》（1919年）绘制。'], fig: { k: 'svg', svg: redWedge } }),
  pl('bayer', 'real', ['An alphabet without capitals', '一套没有大写字母的字母表'], [
    ['In 1925 Herbert Bayer, a young teacher at the Bauhaus, drew an alphabet from circles and straight lines only. It has no capital letters. He argued that speech has no capital letters, and that one alphabet is enough for writing and printing.', '1925年，包豪斯的年轻教师赫伯特·拜耶只用圆和直线画了一套字母表。它没有大写字母。他认为说话的时候并没有大写字母，书写和印刷用一套字母就够了。'],
    ['The Bauhaus then dropped capitals from its own printed matter. The alphabet was never made into type at the time, but its idea, letters as plain geometry, runs through many later sans-serif typefaces.', '此后包豪斯在自己的印刷品上取消了大写字母。这套字母表在当时并没有被铸成活字，但它的想法，也就是把字母看作朴素的几何形，贯穿了后来许多无衬线字体。']], { src: ['After the universal alphabet by Herbert Bayer, Bauhaus, Dessau, 1925. The letters shown are a, b, c and d.', '参照赫伯特·拜耶的通用字母表（包豪斯，德绍，1925年）绘制。图中的字母是a、b、c、d。'], fig: { k: 'svg', svg: bayer } }),
  pl('normandie', 'real', ['A ship as a monument', '像纪念碑一样的轮船'], [
    ['In 1935 the French liner Normandie made her first crossing of the Atlantic. A. M. Cassandre drew her from straight ahead and from below, so that the bow rises over the viewer like a tower.', '1935年，法国邮轮诺曼底号首次横渡大西洋。A. M. 卡桑德尔从正前方、从下往上画它，船头像一座塔一样耸立在观看者面前。'],
    ['Everything is symmetrical and reduced to a few flat shapes. A handful of tiny gulls near the water gives the scale. The name runs in tall capitals along the bottom. It is Art Deco at its clearest: modern geometry used for glamour.', '一切都是对称的，被简化成几个平面的形状。水面附近几只极小的海鸥显出了比例。船名用修长的大写字母排在底部。这是最清晰的装饰艺术风格：用现代的几何形式表现华丽。']], { src: ['After A. M. Cassandre, poster "Normandie" for the Compagnie Générale Transatlantique, 1935.', '参照A. M. 卡桑德尔为法国大西洋轮船公司设计的海报《诺曼底号》（1935年）绘制。'], fig: { k: 'svg', svg: normandie } }),
  pl('kare', 'real', ['Icons drawn square by square', '一格一格画出来的图标'], [
    ['For the first Macintosh, released in 1984, Susan Kare designed the icons and several typefaces. Each icon had to fit a field of 32 by 32 squares, and each square could only be black or white.', '苏珊·卡雷为1984年发布的第一代Macintosh设计了图标和好几种字体。每个图标必须放进32乘32个方格里，而每个方格只能是黑色或白色。'],
    ['She worked the first ones out on graph paper. With so little to work with, she drew pictures that needed no manual: a bin, a paintbrush, a smiling computer. They set the pattern for how screens speak to people.', '最初的几个图标，她是在方格纸上琢磨出来的。材料这么少，她画出的却是不需要说明书的图画：一个垃圾桶、一支画笔、一台微笑的电脑。它们为屏幕怎样和人说话定下了样式。']], { src: ['After the icons by Susan Kare for the Apple Macintosh, 1984. The icon drawn here is a new one in their manner.', '参照苏珊·卡雷为苹果Macintosh设计的图标（1984年）绘制。图中的图标是按这种手法新画的。'], fig: { k: 'svg', svg: kare } }),
  pl('miss', 'miss', MISS, [], { list: [
    ['Judging by one clue. Red and black alone do not make a poster avant-garde: the Swiss used red too.', '只凭一条线索下判断。只有红色和黑色，并不能说明海报属于先锋派：瑞士风格也用红色。'],
    ['Confusing the two decorated styles, or the two rule-breaking ones. Check soft or hard, centred or scattered.', '把两种有装饰的风格、或者两种打破规则的风格弄混。看它是柔软还是硬朗，是居中还是散开。'],
    ['Treating a style as a costume. Borrow a manner only when its tone fits the message.', '把风格当作戏服。只有在语气和内容相称的时候，才借用一种手法。'],
    ['Thinking that newer means better. Each period solved a problem that the next one took for granted.', '以为越新越好。每个时期都解决了一个被下一个时期视为理所当然的问题。']],
    fig: { k: 'flip', states: [{ n: ['Red: avant-garde', '红色：先锋派'], doc: eraPage('constr', 5) }, { n: ['Red: Swiss', '红色：瑞士风格'], doc: eraPage('swiss', 2) }, { n: ['Red: Bauhaus', '红色：包豪斯'], doc: eraPage('bauhaus', 5) }] } }),
  pl('look', 'look', LOOK, [['Each question shows a new poster made in the manner of one period, and four names. Use the four clues.', '每道题出示一张按某个时期的手法新做的海报，以及四个名称。用上那四条线索。']], { list: [
    ['Borders, plants and soft earthy colours, centred: Art Nouveau.', '边框、植物、柔和的大地色，居中：新艺术。'],
    ['A red diagonal, black, heavy capitals: the avant-gardes.', '红色的斜线、黑色、粗重的大写字母：先锋派。'],
    ['Circle, square and triangle in red, yellow and blue, lower case: the Bauhaus.', '红、黄、蓝的圆形、方形和三角形，小写字母：包豪斯。'],
    ['Gold on a dark ground, steps and fans, spaced capitals: Art Deco.', '深底配金色、阶梯和扇形、字距很宽的大写字母：装饰艺术。'],
    ['One sans-serif flush left, one red block, much empty space: the Swiss style.', '一种无衬线字体左对齐、一块红色、大片留白：瑞士风格。'],
    ['Rings and swollen letters in two clashing colours: the psychedelic poster.', '圆环和膨胀的字母，两种互相冲撞的颜色：迷幻海报。'],
    ['Tilted layers, pastel shapes, mixed typefaces: postmodernism.', '倾斜的层次、粉彩色的形状、混用的字体：后现代主义。'],
    ['A rounded white card, one bright colour, a button: the digital age.', '白色的圆角卡片、一种明亮的颜色、一个按钮：数字时代。']], fig: { k: 'svg', svg: timeline } })
 ] });
})(globalThis);
