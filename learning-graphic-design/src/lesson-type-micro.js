/* Lesson: micro-typography. One inn on a quay, the Salt House, and everything it prints: invitation, menu, timetable, label, price list, recipe.
   Every weak version is typed, every sound one is set, and nothing else differs. The specimens stay Latin in both languages; the notes are translated.
   Look: a night-blue ink on cream, a pale harbour blue around it, one moon yellow. Latin is EB Garamond ('old') wherever nothing else is said: it has real small capitals and old-style figures. */
(function (root) {
'use strict';
const G = root.GD || require('./core.js'), K = root.KIT || require('./kit.js'), LS = root.LESSONS || require('./lessons.js');
/* ink on cream 14:1, cream and moon on night above 10:1 */
const CREAM = K.ok(.975, .014, 92), DESK = K.ok(.895, .024, 242), INK = K.ok(.24, .055, 262), NIGHT = K.ok(.27, .07, 262), MOON = K.ok(.87, .12, 90), MUTE = K.ok(.48, .035, 258), RULE = K.ok(.8, .025, 250), NOTE = K.C.note;

/* ---------- a line made of parts ---------- each part is a string or [string, { feat, sc, fill, size, w, it, face, dx, dy, track }]; the parts follow each other by themselves, so nothing is measured by guess */
const fam = f => G.face(f).replace(/"/g, "'");
const span = p => { if (typeof p === 'string') return `<tspan>${K.esc(p)}</tspan>`; const [s, o] = p, st = [o.feat && `font-feature-settings:${o.feat}`, o.sc && 'font-variant-caps:small-caps', o.track != null && `letter-spacing:${o.track}em`].filter(Boolean).join(';');
  return `<tspan${o.dx ? ` dx="${Math.round(o.dx * 100) / 100}"` : ''}${o.dy ? ` dy="${o.dy}"` : ''}${o.fill ? ` fill="${o.fill}"` : ''}${o.size ? ` font-size="${o.size}"` : ''}${o.w ? ` font-weight="${o.w}"` : ''}${o.it ? ' font-style="italic"' : ''}${o.face ? ` font-family="${fam(o.face)}"` : ''}${st ? ` style="${st}"` : ''}>${K.esc(s)}</tspan>`; };
const rich = (x, y, parts, o = {}) => K.t(x, y, '\u0001', { face: 'old', fill: INK, track: 0, ...o }).replace('\u0001', parts.map(span).join(''));
const T = (x, y, s, o = {}) => K.t(x, y, s, { face: 'old', fill: INK, track: 0, ...o });
const small = (x, y, s, o = {}) => K.t(x, y, s, { size: 12, fill: MUTE, track: 0, ...o });
const name = (x, y, s, o = {}) => K.t(x, y, s, { size: 12, w: 700, fill: INK, track: 0, ...o });
const plate = (body, bg = CREAM) => K.fig(480, 400, K.sheet(18, 18, 444, 364, '', { bg }) + body, { bg: DESK });
const half = (body, bg = CREAM, over = '') => K.fig(336, 436, K.sheet(18, 18, 300, 400, body, { bg }) + over, { bg: DESK });
const ON = "'onum'", TN = "'tnum'";

/* ---------- 1 · the invitation ---------- 300 by 400, margin 24. Sizes 90, 18, 12. v = 0 typed, 1 set */
const invite = v => { const c = { fill: CREAM }, L = v ? ['It’s', '“Oysters, songs, stories”', 'Friday 14 June, 7–11 pm', '3–5 Quay Lane, till we’re full…'] : ['It\'s', '"Oysters, songs, stories"', 'Friday 14 June, 7-11 pm', '3-5 Quay Lane, till we\'re full...'];
  return half(K.c(246, 54, 24, MOON) + K.tt(21, 80, [L[0], 'high', 'tide'], { size: 90, w: 500, face: 'old', lead: 94, track: -.02, ...c }) + T(24, 316, L[1], { size: 18, it: 1, ...c }) + K.l(24, 332, 276, 332, MOON, .8) + T(24, 356, L[2], { size: 14, ...c }) + T(24, 375, L[3], { size: 14, ...c }), NIGHT); };

/* ---------- 2 · quotes, apostrophe, primes, other languages ---------- */
const quotes = l => { const g = (cx, s, a, b) => T(cx, 252, s, { size: 270, a: 'middle' }) + name(cx, 174, a, { a: 'middle' }) + small(cx, 192, b, { a: 'middle' });
  return plate(g(96, '"', ['Straight', '直引号'][l], ['one key, both ends', '一个键管两头'][l]) + g(240, '“', ['Opening', '前引号'][l], ['like 66, turns in', '形如66，向内转'][l]) + g(384, '”', ['Closing', '后引号'][l], ['like 99, turns back', '形如99，向回收'][l]) + K.l(42, 222, 438, 222, RULE, .8) +
    rich(240, 276, [['“', { fill: NOTE }], 'The boat is late,', ['”', { fill: NOTE }], ' she said.'], { size: 27, a: 'middle' }) + rich(240, 322, [['“', { fill: NOTE }], 'He shouted ', ['‘', { fill: NOTE }], 'Wait!', ['’', { fill: NOTE }], ' and ran.', ['”', { fill: NOTE }]], { size: 27, a: 'middle' }) + small(240, 354, ['A quotation inside a quotation takes the other pair.', '引文里再引，换用另一对引号。'][l], { a: 'middle' })); };
const apos = l => { const row = (y, parts, ok, s) => rich(42, y, parts, { size: 90, w: 500, track: -.02 }) + K.mark(258, y - 34, ok) + K.tt(276, y - 38, s, { size: 12, lead: 16, fill: MUTE, track: 0 });
  return plate(row(118, [['‘', { fill: NOTE }], '90s'], false, [['the software', 'opened a quote'], ['软件把它', '当成了前引号']][l]) + row(218, [['’', { fill: NOTE }], '90s'], true, [['a 9: letters', 'are missing'], ['形如9：', '表示有省略']][l]) + K.l(42, 246, 438, 246, RULE, .8) +
    rich(240, 296, ['rock ', ['’', { fill: NOTE }], 'n', ['’', { fill: NOTE }], ' roll, it', ['’', { fill: NOTE }], 's, the cook', ['’', { fill: NOTE }], 's knife'], { size: 27, a: 'middle' }) + small(240, 340, ['The apostrophe is always a 9, even at the start of a word.', '撇号永远形如9，在词的开头也一样。'][l], { a: 'middle' })); };
const primes = l => { const p = { fill: NOTE }; return plate(rich(240, 138, ['6', ['′', p], ['2', { dx: 14 }], ['″', p]], { size: 120, w: 500, a: 'middle' }) + small(240, 168, ['6 feet 2 inches: the marks are straight and lean', '6英尺2英寸：符号是直的，向一侧倾斜'][l], { a: 'middle' }) + K.l(42, 198, 438, 198, RULE, .8) +
    rich(42, 254, ['50° 9', ['′', p], ['5', { dx: 6 }], ['″', p]], { size: 40 }) + small(42, 278, ['degrees, minutes, seconds', '度、分、秒'][l]) + rich(270, 254, ['3', ['′', p], ['20', { dx: 6 }], ['″', p]], { size: 40 }) + small(270, 278, ['minutes, seconds', '分、秒'][l]) +
    K.mark(50, 328, false) + rich(66, 336, ['6’ 2”'], { size: 27 }) + small(126, 332, ['curly quotes in the place of primes', '用弯引号代替了角分符号'][l])); };
const world = l => { const R = [[['English, UK', '英式英语'], ['‘', 'The tide is late.', '’'], 'old', '‘ “ ” ’'], [['English, US', '美式英语'], ['“', 'The tide is late.', '”'], 'old', '“ ‘ ’ ”'], [['French', '法语'], ['«', 'La marée tarde.', '»', 5], 'old', '« “ ” »'], [['German', '德语'], ['„', 'Die Flut kommt spät.', '“'], 'old', '„ ‚ ‘ “'],
    [['Simplified Chinese', '简体中文'], ['“', '潮水来晚了。', '”'], 'song', '“‘’”'], [['Traditional Chinese', '繁体中文'], ['「', '潮水來晚了。', '」'], 'song', '「『』」']];
  return plate(small(42, 58, ['Speech', '引语'][l], { fill: NOTE, w: 500 }) + small(438, 58, ['A quote inside', '引文中的引文'][l], { a: 'end', fill: NOTE, w: 500 }) + R.map(([n, [a, s, b, th], f, nest], i) => { const y = 98 + i * 50, z = f === 'song' ? 21 : 24;
    return K.l(42, y - 30, 438, y - 30, RULE, .8) + small(42, y - 1, n[l]) + rich(164, y, [[a, { fill: NOTE }], [s, { dx: th || 0 }], [b, { fill: NOTE, dx: th || 0 }]], { size: z, face: f }) + T(438, y, nest, { size: 18, face: f, a: 'end' }); }).join('')); };

/* ---------- 3 · four short lines ---------- a ruler of one em stands under each */
const fourDashes = l => { const z = 90, em = 90, X = 48, R = [['-', ['Hyphen', '连字符'], ['joins parts of a word', '连接一个词的各部分'], 'a sea-worn door', .274], ['–', ['En dash', '短破折号'], ['from … to', '从……到……'], 'Monday–Friday, 9–5', .55], ['—', ['Em dash', '长破折号'], ['a break in thought', '思路的转折'], 'The boat—at last—', .95], ['−', ['Minus', '减号'], ['as wide as a plus', '与加号同宽'], '−4 °C and +4 °C', .6]];
  return plate(R.map(([c, n, d, ex, w], i) => { const y = 70 + i * 82; return T(X, y + 26, c, { size: z }) + K.l(X, y + 24, X + em, y + 24, RULE, 1) + K.l(X, y + 20, X, y + 28, RULE, 1) + K.l(X + em, y + 20, X + em, y + 28, RULE, 1) + small(X, y + 42, Math.round(w * 100) + '%', { size: 10.5 }) + name(174, y + 4, n[l]) + small(174, y + 22, d[l]) + T(438, y + 8, ex, { size: 18, a: 'end' }) + (i ? K.l(42, y - 28, 438, y - 28, RULE, .8) : ''); }).join('')); };
/* the ferry timetable: 27 for the title, 18 for the rows. v = 0 typed, 1 set */
const ferry = (l, v, hot) => { const h = { fill: hot ? NOTE : INK }, d = v ? '–' : '-', row = (y, a, b, c) => K.l(42, y - 24, 438, y - 24, RULE, .8) + rich(42, y, a, { size: 18 }) + rich(240, y, b, { size: 18, feat: TN }) + rich(438, y, c, { size: 18, a: 'end' });
  return plate(T(42, 84, 'Winter ferry', { size: 40, w: 500, track: -.01 }) + rich(438, 84, [[v ? '−' : '-', h], '2 °C on deck'], { size: 18, a: 'end', it: 1 }) +
    row(138, ['Quay', [d, h], 'Island'], ['07:40', [d, h], '08:15'], ['Mon', [d, h], 'Fri']) + row(180, ['Island', [d, h], 'Quay'], ['08:30', [d, h], '09:05'], ['Mon', [d, h], 'Fri']) + row(222, ['Quay', [d, h], 'Lighthouse'], ['10:00', [d, h], '11:25'], ['Sat', [d, h], 'Sun']) + K.l(42, 240, 438, 240, RULE, .8) +
    rich(42, 282, ['The low', ['-', h], 'water landing is on the far side.'], { size: 18 }) + rich(42, 306, ['The last boat', [v ? ' – ' : ' - ', h], 'if the wind allows', [v ? ' – ' : ' - ', h], 'leaves at five.'], { size: 18 }) +
    small(42, 350, v ? ['Hyphen, en dash, minus: each does its own work.', '连字符、短破折号、减号，各司其职。'][l] : ['One key does every job.', '一个键包办一切。'][l])); };

/* ---------- 4 · the label: a number and its unit ---------- v = the gap in hundredths of the size */
const label = v => { const z = 120, w1 = K.tw('250', { size: z, face: 'old', w: 500, track: 0 }), gap = v / 100 * z, w2 = K.tw('g', { size: z, face: 'old', w: 500, track: 0 }), x0 = 240 - (w1 + gap + w2) / 2;
  return plate(K.r(42, 42, 396, 316, 'none', { stroke: MOON, sw: 1 }) + T(240, 100, 'Sea salt', { size: 40, a: 'middle', fill: CREAM, it: 1 }) + (gap ? K.r(x0 + w1, 142, gap, 96, K.ok(.45, .08, 255)) + K.l(x0 + w1, 142, x0 + w1, 238, MOON, .8) + K.l(x0 + w1 + gap, 142, x0 + w1 + gap, 238, MOON, .8) : '') + T(x0, 226, '250', { size: z, w: 500, fill: CREAM }) + T(x0 + w1 + gap, 226, 'g', { size: z, w: 500, fill: CREAM }) +
    K.l(66, 278, 414, 278, MOON, .8) + [['12', 'km', 108], ['18', '°C', 240], ['40', 'ml', 372]].map(([a, b, cx]) => rich(cx, 322, [a, [b, { dx: Math.max(.01, v / 100 * 27) }]], { size: 27, a: 'middle', fill: CREAM })).join(''), NIGHT); };
/* ---------- 5 · figures and capitals inside a text, and in a column ---------- */
const novel = (l, v) => { const f = v ? { feat: ON } : {}, bbc = v ? ['bbc', { sc: 1, track: .05 }] : 'BBC', L = [['In ', ['1936', f], ' the ', bbc, ' sent a van to'], ['the quay. It stayed ', ['27', f], ' days and'], ['took down ', ['148', f], ' songs, ', ['65', f], ' of'], ['them from one cook, aged ', ['90', f], '.']];
  return plate(T(60, 84, 'The van', { size: 18, it: 1 }) + T(420, 84, v ? '41' : '41', { size: 18, a: 'end', feat: v ? ON : '' }) + K.l(60, 98, 420, 98, RULE, .8) + L.map((p, i) => rich(60, 150 + i * 40, p, { size: 27 })).join('') + K.l(60, 306, 420, 306, RULE, .8) +
    small(60, 334, v ? ['Old-style figures rise and fall like small letters.', '旧式数字像小写字母一样有高有低。'][l] : ['Lining figures and capitals all stand at full height.', '等高数字和大写字母都站到最高处。'][l])); };
const drawn = l => { const row = (y, part, n, s, ok) => rich(42, y, ['The ', part, ' van'], { size: 72 }) + K.mark(50, y + 34, ok) + name(66, y + 38, n) + small(66, y + 56, s);
  return plate(row(110, ['BBC', { size: 46.5, fill: NOTE }], ['Capitals, shrunk', '缩小的大写字母'][l], ['The strokes shrank too: thinner than the letters beside them.', '笔画也跟着变细，比旁边的字母细。'][l], false) + K.l(42, 196, 438, 196, RULE, .8) +
    row(278, ['bbc', { sc: 1, track: .04, fill: NOTE }], ['Small capitals, drawn', '专门绘制的小型大写字母'][l], ['Cut for this size: same strokes, a little wider.', '为这个大小而画：笔画粗细一致，字形略宽。'][l], true)); };
const PR = [['Tea', '2.00'], ['Crab roll', '11.10'], ['Bread', '4.11'], ['Supper for two', '40.80'], ['Room', '111.11']];
const prices = (x, tn, w = 180, o = {}) => PR.map(([a, b], i) => K.l(x, 122 + i * 36, x + w, 122 + i * 36, RULE, .8) + K.t(x, 146 + i * 36, a, { size: 14, fill: INK, track: 0 }) + K.t(x + w, 146 + i * 36, b, { size: 18, w: 500, fill: INK, track: 0, a: 'end', feat: tn ? TN : "'pnum'" })).join('') + K.l(x, 302, x + w, 302, RULE, .8);
const columns = l => plate(name(42, 74, ['Proportional', '比例宽度'][l], { size: 18 }) + small(42, 94, ['a 1 is narrower than a 0', '1比0窄'][l]) + name(258, 74, ['Tabular', '等宽'][l], { size: 18 }) + small(258, 94, ['every figure has one width', '每个数字一样宽'][l]) + prices(42, 0) + prices(258, 1) + K.mark(50, 334, false) + small(66, 338, ['the points wander', '小数点参差不齐'][l]) + K.mark(266, 334, true) + small(282, 338, ['the points stand in line', '小数点上下对齐'][l]));

/* ---------- 6 · the sign over the door ---------- one tracking on both lines */
const sign = v => { const o = { size: 40, w: 500, fill: CREAM, track: v / 100, face: 'geo' }, sh = v / 100 * 20;   /* half a gap, so that the line stays centred */
  return plate(K.r(42, 66, 396, 114, 'none', { stroke: MOON, sw: 1.2 }) + K.t(240 + sh, 137, 'SALT HOUSE', { ...o, a: 'middle' }) + K.t(240 + sh, 264, 'fish, rooms', { ...o, a: 'middle' }) + K.l(216, 312, 264, 312, MOON, 1.2), NIGHT); };

/* ---------- 7 · the recipe ---------- typed or set */
const recipe = (v, l = 0) => { const q = (y, a, b) => K.l(42, y - 21, 438, y - 21, RULE, .8) + rich(42, y, a, { size: 18 }) + rich(156, y, b, { size: 18 }), F = "'frac'";
  return plate(T(40, 92, 'Crab soup', { size: 60, w: 500, track: -.02 }) + rich(438, 92, v ? ['for 4, in ', ['3/4', { feat: F }], ' hour'] : ['for 4, in 3/4 hour'], { size: 18, a: 'end', it: 1 }) +
    q(138, v ? ['2 × 90 g'] : ['2 x 90 g'], ['white crab meat']) + q(168, v ? ['1', ['1/2', { feat: F, dx: 1 }], ' l'] : ['1 1/2 l'], ['fish stock, just at 90 ', v ? '°C' : 'oC']) + q(198, v ? [['1/4', { feat: F }], ' l'] : ['1/4 l'], ['cream', v ? '…' : '...', ' and a little patience']) + q(228, v ? ['0.5 m', '²'] : ['0.5 m2'], ['of clear table to work on']) + K.l(42, 237, 438, 237, RULE, .8) +
    rich(42, 306, [['first fillet the fish', { feat: v ? "'liga'" : "'liga' 0" }]], { size: 53, track: -.005 }) + small(42, 338, v ? ['f and i drawn as one letter', 'f和i画成一个字形'][l] : ['f and i, two letters', 'f和i，两个字母'][l])); };

/* ---------- 8 · the note by the lamp: marks that hang ---------- v = how much of the opening mark stands outside the edge, in percent */
const hang = (v, ruler = true, w = 480) => { const x = 114, z = 60, q = K.tw('“', { size: z, face: 'old', w: 500, track: -.01 }), o = { size: z, w: 500, fill: CREAM, track: -.01 };
  return plate((ruler ? K.guide(x, 48, x, 318, { c: MOON, sw: .8 }) : '') + T(x - q * v / 100, 126, '“Leave the', o) + T(x, 192, 'lamp on,', o) + T(x, 258, 'we’re late.”', o) + T(x, 318, 'the crew of the six o’clock boat', { size: 18, it: 1, fill: MOON }), NIGHT); };

/* ---------- 9 · one sign, another meaning ---------- */
const why = l => { const R = [['a man-eating shark', 'a man eating shark', ['It is hungry.', '鲨鱼吃人。'], ['He ordered fish.', '人在吃鲨鱼。']], ['We re-sign today.', 'We resign today.', ['They stay.', '续约，留下。'], ['They leave.', '辞职，离开。']], ['pages 10–12', 'answer: 10 − 12', ['Three pages.', '一共三页。'], ['Minus two.', '等于负二。']]];
  return plate(R.map(([a, b, x, y], i) => { const Y = 88 + i * 108; return (i ? K.l(42, Y - 48, 438, Y - 48, RULE, .8) : '') + T(42, Y, a, { size: 24 }) + T(252, Y, b, { size: 24 }) + small(42, Y + 24, x[l], { size: 13 }) + small(252, Y + 24, y[l], { size: 13 }); }).join('')); };

/* ---------- 10 · the menu: ten things to check ---------- 300 by 400, margin 24. v = 0 typed, 1 set. num = the numbers of the list, in the margin of the thing they mark */
const MENU = v => { const d = { feat: v ? TN : "'pnum'" }; return {
  top: ['SALT HOUSE', v ? '6–10 pm' : '6-10 pm'], title: v ? '“Captain’s table”' : '"Captain\'s table"',
  rows: [['Oysters', '14.00', v ? 'on ice, at −1 °C' : 'on ice, at -1 °C'], [v ? ['Cod, 250', [' g', {}]] : ['Cod, 250g'], '21.40', v ? ['with ', ['1/2', { feat: "'frac'" }], ' a lemon'] : ['with 1/2 a lemon']], ['Crab', '11.10', v ? '2 × 90 g, in its shell' : '2 x 90 g, in its shell'], ['Salt lamb', '18.50', v ? 'slow, slower, slowest…' : 'slow, slower, slowest...']], d }; };
const menuBody = (v, num) => { const M = MENU(v), P = s => Array.isArray(s) ? s : [s], tr = v ? .1 : 0, dot = (x, y, n) => K.c(x, y, 8.5, NOTE) + K.t(x, y + 3.6, String(n), { size: 10.5, w: 700, fill: '#fff', a: 'middle', track: 0 }), Y = i => 156 + i * 57;
  return T(24, 42, M.top[0], { size: 12, w: 500, track: tr }) + T(276, 42, M.top[1], { size: 14, a: 'end' }) + T(22, 92, M.title, { size: 34, w: 500, track: -.01 }) + K.l(24, 114, 276, 114, INK, 1.2) +
    M.rows.map(([a, p, s], i) => rich(24, Y(i), P(a), { size: 21 }) + T(276, Y(i), p, { size: 21, a: 'end', feat: M.d.feat }) + rich(24, Y(i) + 19, P(s), { size: 14, it: 1, fill: MUTE }) + (i < 3 ? K.l(24, Y(i) + 32, 276, Y(i) + 32, RULE, .8) : '')).join('') +
    (num ? [[28, 58, 1], [136, 58, 2], [210, 38, 3], [148, Y(0) + 14, 4], [122, Y(1) - 6, 5], [136, Y(1) + 14, 6], [146, Y(2) + 14, 7], [166, Y(3) + 14, 8], [206, Y(2) - 6, 9], [110, 38, 10]].map(a => dot(...a)).join('') : ''); };
const menu = (v, num) => half(menuBody(v, num));

/* ---------- 11 · signs kept plain on purpose ---------- */
const chat = () => { const b = (y, s, me) => { const w = K.tw(s, { size: 18, track: 0 }) + 40, x = me ? 438 - w : 42; return K.r(x, y, w, 42, me ? NIGHT : K.ok(.92, .022, 245), { rx: 21 }) + K.t(x + 20, y + 27, s, { size: 18, fill: me ? CREAM : INK, track: 0 }); };
  return plate(K.t(240, 60, 'Mira', { size: 14, w: 700, a: 'middle', fill: INK, track: 0 }) + K.l(18, 78, 462, 78, RULE, .8) + b(102, 'where are you...', 0) + b(156, 'on the quay :-)', 1) + b(210, 'its the blue door', 0) + b(258, 'number 3 - 5', 0) + b(312, 'don\'t move, 5 min', 1)); };
const code = () => { const N = K.ok(.23, .045, 262), m = (y, parts) => rich(66, y, parts, { size: 18, face: 'mono', fill: K.ok(.9, .02, 240) }), S = { fill: MOON }, W = { fill: K.ok(.78, .1, 230) };
  return plate(K.r(42, 42, 396, 316, N) + K.t(66, 78, 'menu.js', { size: 12, face: 'mono', fill: K.ok(.7, .03, 245), track: 0 }) + K.l(42, 96, 438, 96, K.ok(.4, .05, 260), 1) + m(138, [['const', W], ' door = ', ['"blue"', S], ';']) + m(168, [['const', W], ' warm = ', ['-2', S], ' + 20;']) + m(198, [['if', W], ' (warm > 0) {']) + m(228, ['\u00a0\u00a0say(', ['"It\'s open"', S], ');']) + m(258, ['}']) + m(318, [['// straight on purpose', { fill: K.ok(.7, .03, 245) }]])); };
const mark = () => plate(K.t(240, 222, 'salthouse', { size: 84, w: 700, face: 'geo', a: 'middle', fill: MOON, track: -.045 }) + K.t(240, 264, 'rooms-fish-boats', { size: 18, w: 500, face: 'geo', a: 'middle', fill: CREAM, track: .02 }), NIGHT);

/* ---------- 12 · one notice, typed and set by a house's rules ---------- */
const just = (x, y, parts, w, o) => { const n = parts.reduce((a, p) => { const [s, q] = typeof p === 'string' ? [p, {}] : p; return a + K.tw(s, { face: 'old', track: 0, size: o.size, w: o.w, it: q.it }); }, 0), k = parts.map(p => typeof p === 'string' ? p : p[0]).join('').split(' ').length - 1; return rich(x, y, parts, o).replace('font-kerning:normal', `font-kerning:normal;word-spacing:${Math.round((w - n) / k * 100) / 100}px`); };
const TYPED = ['The lamp over the door is lit at', 'six--earlier in fog.  The cook', 'calls "Last boat," and she means', 'it.  In l936 a guest asked, "Did', 'you say \'wait\'?" and slept on the', 'quay.  Breakfast is at 7 - 9.'];
const typedPage = () => { const z = 12.5, c = z * .6, o = { size: z, face: 'mono', fill: INK, track: 0 }, at = 24 + TYPED[2].indexOf('means') * c; return half(K.t(150, 90, 'A NOTE TO GUESTS', { ...o, a: 'middle' }) + K.l(150 - 8 * c, 94, 150 + 8 * c, 94, INK, 1) + K.tt(24, 150, TYPED.map(s => s.replace(/ {2}/g, '\u00a0 ')), { ...o, lead: 25 }) + K.l(at, 204, at + 5 * c, 204, INK, 1) + K.t(24, 330, 'The Salt House', o), K.ok(.945, .028, 88)); };
const setPage = () => { const L = [['The lamp over the door is lit at six', ' – '], ['earlier in fog. The cook calls ‘Last'], ['boat’, and she ', ['means', { it: 1 }], ' it. In 1936 a guest'], ['asked, ‘Did you say “wait”?’ and slept'], ['on the quay. Breakfast is at 7–9.']], o = { size: 16 };
  return half(T(150 + .7, 90, 'A NOTE TO GUESTS', { size: 14, w: 500, a: 'middle', track: .1 }) + K.l(132, 110, 168, 110, INK, .8) + L.map((p, i) => i < 4 ? just(30, 150 + i * 24, i ? p : ['The lamp over the door is lit at six –'], 240, o) : rich(30, 150 + i * 24, p, o)).join('') + T(150, 330, 'the salt house', { size: 14, sc: 1, a: 'middle', track: .08 })); };

/* ---------- 13 · a number torn from its unit ---------- */
const WAY = [['From the station it is a walk of 5', 'km along the coast, or take bus no.', '7 to the harbour. Ask there for Dr', 'Hale, who keeps our key until 9', 'pm every day but Sunday.'], ['From the station it is a walk of', '5 km along the coast, or take bus', 'no. 7 to the harbour. Ask there for', 'Dr Hale, who keeps our key until', '9 pm every day but Sunday.']];
const way = (v, hot) => half(K.tt(22, 78, ['How to', 'find us'], { size: 60, w: 500, face: 'old', fill: INK, lead: 54, track: -.02 }) + K.l(24, 162, 276, 162, INK, 1.2) + WAY[v].map((s, i) => T(24, 204 + i * 26, s, { size: 17 })).join('') + (hot ? [0, 1, 2, 3].map(i => { const w = K.tw(WAY[0][i], { size: 17, face: 'old', track: 0 }); return K.c(24 + w + 9, 199 + i * 26, 3, NOTE); }).join('') : '') + T(24, 376, 'The Salt House', { size: 14, it: 1 }));
/* ---------- the questions ---------- small cards, 200 by 200 */
const mini = (body, bg = CREAM) => K.fig(224, 224, K.sheet(12, 12, 200, 200, body, { bg }), { bg: DESK });
const big = (L, z = 60) => K.tt(24, 92, L, { size: z, w: 500, face: 'old', fill: INK, track: -.01, lead: 60 });
const low = v => K.fig(400, 300, K.sheet(24, 24, 352, 252, T(176, 70, 'Mind your head', { size: 27, it: 1, a: 'middle', fill: MOON }) + rich(176, 180, v ? ['6', ['′', { fill: MOON }], ['2', { dx: 14 }], ['″', { fill: MOON }]] : ['6’', ['2”', { dx: 14 }]], { size: 110, w: 500, a: 'middle', fill: CREAM }) + K.l(152, 212, 200, 212, MOON, 1.2), { bg: NIGHT }), { bg: DESK });
const list = v => K.fig(320, 320, K.sheet(18, 18, 284, 284, K.t(24, 48, 'To take home', { size: 18, w: 700, fill: INK, track: 0 }) + K.g(prices(24, v, 236), { y: -50 }), { bg: CREAM }) + (v ? K.guide(18 + 260 - 25.8, 76, 18 + 260 - 25.8, 280) : ''), { bg: DESK });
const LINES = [
  { n: ['Oysters', 'Oysters'], t: ['Oysters, at ', '−1', ' °C'], b: '-1', why: ['Before the 1 stands a hyphen. A minus is longer and sits higher.', '1前面是连字符。减号更长，位置也更高。'] },
  { n: ['Cod', 'Cod'], t: ['Cod, ', '250\u00a0g', ''], b: '250g', why: ['The unit is glued to the number. A thin space belongs between them.', '单位和数字粘在一起，中间应有窄空格。'] },
  { n: ['Crab', 'Crab'], t: ['Crab, ', '2 × 90', '\u00a0g'], b: '2 x 90', why: ['That is the letter x. The multiplication sign has four equal arms.', '那是字母x。乘号的四条臂一样长。'] },
  { n: ['Lamb', 'Lamb'], t: ['Lamb, the ', 'cook’s', ' own'], b: 'cook\'s', why: ['The apostrophe is straight. A real one is shaped like a 9.', '撇号是直的，真正的撇号形如9。'] },
  { n: ['Soup', 'Soup'], t: ['Soup, ', '6–10', ' pm'], b: '6-10', why: ['Between the hours stands a hyphen. A range takes the longer en dash.', '两个时间之间是连字符。范围应使用更长的短破折号。'] },
  { n: ['Pie', 'Pie'], t: ['Pie, the ', '“Captain”', ''], b: '"Captain"', why: ['The quotes are straight and have no direction.', '引号是直的，没有方向。'] }];
const proof = (rows, a, hot) => K.fig(360, 330, K.sheet(18, 18, 324, 294, K.t(24, 42, 'SALT HOUSE', { size: 12, w: 700, fill: INK, track: .1 }) + rows.map((r, i) => K.l(24, 62 + i * 57, 300, 62 + i * 57, RULE, .8) + rich(24, 99 + i * 57, [r.t[0], [i === a ? r.b : r.t[1], { fill: hot && i === a ? NOTE : INK }], r.t[2]], { size: 27 })).join(''), { bg: CREAM }), { bg: DESK });
const curly = v => K.fig(440, 260, K.sheet(18, 18, 404, 224, K.t(24, 40, 'menu.js', { size: 12, face: 'mono', fill: K.ok(.7, .03, 245), track: 0 }) + K.l(0, 58, 404, 58, K.ok(.42, .05, 260), 1) + [['door = ', v ? '"blue"' : '“blue”', ';'], ['sign = ', v ? '"open"' : '“open”', ';'], ['show(', v ? '"6 pm"' : '“6 pm”', ');']].map(([p, q, r], i) => rich(24, 104 + i * 42, [p, [q, { fill: MOON }], r], { size: 24, face: 'mono', fill: CREAM })).join(''), { bg: K.ok(.23, .045, 262) }), { bg: DESK });

LS.add({ id: 'micro', n: ['Micro-typography', '微观排印'], pic: 'find',
  sum: ['Quotes, dashes, spaces, figures, small capitals: the small signs that separate set text from typed text.', '引号、横线、空格、数字、小型大写字母：正是这些小符号，把排好的文字和打出来的文字区分开。'],
  plates: [
    { id: 'idea', k: 'idea', h: ['Typed, or set', '打出来的，还是排出来的'],
      p: [['A keyboard has about fifty keys. A typeface has hundreds of signs. Typing gives you the nearest key; setting gives you the right sign. The care for these signs, and for the spaces around them, is called micro-typography.', '键盘只有五十来个键，一套字体却有几百个符号。打字得到的是最接近的键，排版要的是正确的符号。对这些符号以及它们周围空隙的讲究，就叫微观排印。'],
        ['Two invitations, same words, same layout. On the left every mark is what the keyboard gave: look at the apostrophe in the title, the quotes, the hours. On the right each sign is the one meant.', '两张请柬，文字相同，版式相同。左边的每个符号都是键盘直接给的：看标题里的撇号、引号，还有时间。右边的每个符号才是本来该用的那个。']],
      fig: { k: 'duo', bad: () => invite(0), good: () => invite(1) } },
    { id: 'quotes', k: 'how', h: ['Quotes, apostrophes, primes', '引号、撇号、角分符号'],
      p: [['Real quotation marks come in pairs and have a direction: the first opens, the second closes. The straight mark has none, because one typewriter key had to do both jobs.', '真正的引号成对出现，而且有方向：前一个打开，后一个关上。直引号没有方向，因为打字机上只有一个键，要兼两份工作。'],
        ['The apostrophe is the closing single mark, always. At the start of a word, software guesses wrong and you must correct it. Feet and inches, minutes and seconds take primes, which are straight and lean.', '撇号永远是单引号的后一个。放在词的开头时，软件常会猜错，需要手动改正。英尺和英寸、分和秒用的是角分符号，它是直的，稍微倾斜。'],
        ['Other languages draw their quotes differently. French also puts thin spaces inside them.', '不同语言的引号写法不同。法语还要在引号内侧留窄空格。']],
      fig: { k: 'flip', states: [{ n: ['Quotes', '引号'], key: 'q', svg: quotes }, { n: ['Apostrophe', '撇号'], key: 'a', svg: apos }, { n: ['Primes', '角分符号'], key: 'p', svg: primes }, { n: ['Languages', '各种语言'], key: 'w', svg: world }] } },
    { id: 'dashes', k: 'how', h: ['Four short lines, four jobs', '四种短横，四种用途'],
      p: [['The hyphen joins parts of one word. The en dash, about half the type size wide, means “to”: hours, days, pages, routes. The em dash, about as wide as the type size, marks a break in a sentence. The minus is as wide as the plus and sits at its height.', '连字符连接一个词的各部分。短破折号宽约半个字号，表示“到”：时间、日期、页码、路线。长破折号宽约一个字号，表示句子中间的转折。减号与加号同宽，高度也相同。'],
        ['For the break in a sentence there are two customs: a closed em dash in most American books, an en dash with a space on each side in many British ones. Choose one and keep it.', '句子中间的转折有两种习惯：美国图书多用前后不空格的长破折号，许多英国图书用前后各空一格的短破折号。选定一种，全篇一致。']],
      fig: { k: 'flip', states: [{ n: ['The four', '四种符号'], key: 'four', svg: fourDashes }, { n: ['Typed', '打字'], key: 'typed', svg: l => ferry(l, 0, 1) }, { n: ['Set', '排版'], key: 'set', svg: l => ferry(l, 1, 1) }] } },
    { id: 'spaces', k: 'how', h: ['A number and its unit', '数字与单位'],
      p: [['A number and its unit belong together but are two words, so a space stands between them. A full word space is often a little wide. Typographers use a thin one, about a fifth of the type size or slightly less.', '数字和单位属于一体，却是两个词，所以中间有空隙。普通的词间空格常常稍宽，排印师会用窄空格，大约是字号的五分之一，或者再窄一点。'],
        ['The space should also be non-breaking: a special space that never lets a line end there. The signs for degrees, minutes and seconds of an angle are the exception and stand close to the figure.', '这个空格还应该是不换行空格：一种特殊的空格，行不会在这里断开。表示角度的度、分、秒是例外，紧贴数字。'],
        ['Drag until the label reads as one thing in two parts.', '拖动滑块，直到标签读起来是一个整体、两个部分。']],
      fig: { k: 'slide', min: 0, max: 50, step: 2, start: 0, label: ['Space, in hundredths of the type size', '空隙，单位为字号的百分之一'], svg: v => label(v), unit: v => (v / 100).toFixed(2) + ' em',
        read: (v, l) => v < 12 ? [false, ['Too close. The unit reads as part of the number.', '太近。单位像是数字的一部分。'][l]] : v <= 24 ? [true, ['A thin space. Two parts, one amount.', '窄空格。两个部分，一个数量。'][l]] : v <= 32 ? [true, ['A word space. Correct, a little loose at this size.', '普通词间空格。没有错，在这个字号下稍松。'][l]] : [false, ['Too wide. The number has lost its unit.', '太宽。数字和单位散开了。'][l]] } },
    { id: 'figures', k: 'how', h: ['Figures that fit their place', '数字要合乎所在的位置'],
      p: [['Most typefaces show lining figures: all as tall as capitals. In a paragraph they shout, and so do abbreviations in capitals. Old-style figures and small capitals sit down among the small letters.', '多数字体默认显示等高数字，全都和大写字母差不多高。放在段落里，它们像在喊叫，大写缩写也一样。旧式数字和小型大写字母则能融入小写字母之间。'],
        ['Small capitals are drawn, not shrunk. Shrink a capital and its strokes shrink too.', '小型大写字母是专门画的，不是缩小的。把大写字母缩小，笔画也会一起变细。'],
        ['In a column choose tabular figures: every one has the same width, so units stand under units.', '在竖列里要选等宽数字：每个数字一样宽，个位才能对着个位。']],
      fig: { k: 'flip', states: [{ n: ['Lining', '等高数字'], key: 'loud', svg: l => novel(l, 0) }, { n: ['Old-style', '旧式数字'], key: 'quiet', svg: l => novel(l, 1) }, { n: ['Small capitals', '小型大写'], key: 'caps', svg: drawn }, { n: ['Columns', '竖列'], key: 'cols', svg: columns }] } },
    { id: 'track', k: 'how', h: ['Open the capitals, leave the small letters', '拉开大写字母，别动小写字母'],
      p: [['Capitals were made to stand at the head of a word, next to small letters. A whole word of them looks cramped, so give it 5 to 10 percent of the type size between letters. Small capitals want the same.', '大写字母是为词首设计的，旁边本来是小写字母。整个词都用大写就显得拥挤，所以字母之间要加上字号的5%到10%。小型大写字母也一样。'],
        ['Small letters are the opposite. Their spaces were tuned by the type designer so that the word closes into one shape. Letterspace them and the shape comes apart.', '小写字母正好相反。它们的间距由字体设计师调好，让整个词合成一个形状。一旦拉开字距，这个形状就散了。'],
        ['The slider opens both lines of the sign by the same amount.', '滑块会让招牌上的两行字拉开同样的距离。']],
      fig: { k: 'slide', min: -6, max: 30, step: 1, start: -4, label: ['Letterspacing of both lines', '两行的字距'], svg: v => sign(v), unit: v => v + '%',
        read: (v, l) => v < 0 ? [false, ['Tight. The capitals bump into each other.', '太紧。大写字母挤在一起。'][l]] : v < 5 ? [false, ['The small letters are right here. The capitals still want air.', '小写字母这样正好，大写字母还需要一点空隙。'][l]] : v <= 10 ? [true, ['The capitals stand well. The small letters should go back to 0.', '大写字母站得很好。小写字母应该回到0。'][l]] : v <= 16 ? [false, ['Grand for the capitals, and the lower line is falling apart.', '大写字母很气派，下面一行却开始散开。'][l]] : [false, ['Letters, no longer words.', '只剩一个个字母，不再是词。'][l]] } },
    { id: 'signs', k: 'how', h: ['Signs you do not have to fake', '不必拼凑的符号'],
      p: [['Almost everything people build from keys exists as a real sign: the multiplication sign for the letter x, true fractions, the degree sign for a raised o, superscripts, the ellipsis for three full stops.', '人们用按键拼凑的东西，几乎都有真正的符号：乘号代替字母x，真正的分数，度数符号代替小写的o，上标，省略号代替三个句点。'],
        ['The last line shows a ligature. In many serif faces the hook of an f runs into the dot of an i, so the two are drawn as one letter. Good software does it by itself; check that it is switched on.', '最后一行是连字。在许多衬线体里，f的弯钩会撞上i的点，所以把两者画成一个字形。好的软件会自动替换，只需检查这项功能是否开着。']],
      fig: { k: 'flip', states: [{ n: ['Typed', '打字'], key: 'typed', svg: l => recipe(0, l) }, { n: ['Set', '排版'], key: 'set', svg: l => recipe(1, l) }] } },
    { id: 'hang', k: 'how', h: ['Let the small marks hang', '让小符号悬挂在外'],
      p: [['A margin is an edge seen by the eye. A quotation mark is so light that when it stands on the margin, the eye reads a hole there, and the first line looks indented.', '页边是眼睛看到的一条边。引号非常轻，如果把它放在这条边上，眼睛看到的是一个缺口，第一行就像缩了进去。'],
        ['So the mark is pushed out, until the first letter stands on the edge. This is hanging punctuation. Hyphens, full stops and commas at the right edge are treated the same way in finely justified text.', '所以要把引号推到外面，让第一个字母站在边线上。这叫标点悬挂。在讲究的两端对齐文字里，右侧的连字符、句号和逗号也这样处理。'],
        ['It matters most in large type. Push the mark out.', '字越大越重要。把引号推出去。']],
      fig: { k: 'slide', min: 0, max: 100, step: 5, start: 0, label: ['How much of the mark hangs outside', '引号悬挂在外的比例'], svg: v => hang(v), unit: v => v + '%',
        read: (v, l) => v < 50 ? [false, ['The first line looks indented.', '第一行像是缩进了。'][l]] : v < 85 ? [false, ['Better, but the L still stands inside the edge.', '好一些，但L还在边线里面。'][l]] : [true, ['Three letters stand on one edge. The mark is outside, and nobody misses it.', '三个字母站在同一条边上。引号在外面，没有人觉得不对。'][l]] } },
    { id: 'why', k: 'why', h: ['One small sign, another meaning', '一个小符号，另一种意思'],
      p: [['These signs are not ornaments. They tell the reader how words belong together, and they do it before the sentence is finished. In each pair here only one mark or one space changes.', '这些符号不是装饰。它们告诉读者词与词怎样结合，而且句子还没读完就已经起作用了。这里的每一对只改动了一个符号或一处空隙。'],
        ['There is a second reason. Wrong signs make small bumps: a hole, a dark spot, a figure that jumps. The reader does not name them, but the text feels careless, and some of the doubt falls on what it says.', '还有第二个原因。错误的符号会造成小小的颠簸：一个缺口，一个黑点，一个跳出来的数字。读者说不出是什么，却会觉得文字粗糙，对内容也多了一分怀疑。']],
      fig: { k: 'svg', svg: why } },
    { id: 'measure', k: 'measure', h: ['Ten things to check', '逐项检查的十件事'],
      p: [['Read a finished page once only for its signs. This list finds most of what goes wrong.', '页面做完之后，专门为符号再读一遍。这份清单能找出大部分问题。']],
      list: [['1 Quotes: curly, in pairs.', '1 引号：弯的，成对。'], ['2 Apostrophes: shaped like a 9.', '2 撇号：形如9。'], ['3 Ranges: an en dash.', '3 范围：短破折号。'], ['4 Minus: a real one.', '4 减号：真正的减号。'], ['5 Units: a thin space.', '5 单位：窄空格。'], ['6 Fractions: one sign.', '6 分数：一个整体。'], ['7 Times: ×, not the letter x.', '7 乘号：×，不是字母x。'], ['8 Ellipsis: one sign.', '8 省略号：一个整体。'], ['9 Columns: tabular figures.', '9 竖列：等宽数字。'], ['10 Capitals: letterspaced.', '10 大写字母：拉开字距。']],
      fig: { k: 'flip', states: [{ n: ['Typed', '打字'], key: 'typed', svg: () => menu(0) }, { n: ['Ten marks', '十处标记'], key: 'marks', svg: () => menu(0, 1) }, { n: ['Set', '排版'], key: 'set', svg: () => menu(1) }] } },
    { id: 'break', k: 'break', h: ['Plain on purpose', '有意保持朴素'],
      p: [['A chat is speech, typed fast. Straight marks and missing apostrophes sound like a voice there; a perfect em dash can sound like a letter from a bank.', '聊天是飞快打出来的口语。直引号和漏掉的撇号听起来像人在说话，一个标准的长破折号反而像银行来信。'],
        ['In code the straight quote and the keyboard minus are part of the language. A curly quote pasted into a program stops it. The same holds for passwords, file names and web addresses.', '在代码里，直引号和键盘上的减号是语言的一部分。把弯引号粘贴进程序，程序就无法运行。密码、文件名和网址也是如此。'],
        ['A wordmark may break every rule: lower case, no space, hyphens as links. It is a drawn sign, not a sentence. What counts is that somebody chose it.', '文字标志可以打破所有规则：全用小写，不留空格，用连字符当链条。它是一个图形，不是一句话。关键在于这是有人选定的。']],
      fig: { k: 'flip', states: [{ n: ['Chat', '聊天'], key: 'chat', svg: chat }, { n: ['Code', '代码'], key: 'code', svg: code }, { n: ['Wordmark', '文字标志'], key: 'mark', svg: mark }] } },
    { id: 'house', k: 'real', h: ['House rules', '出版社的排印规则'],
      p: [['Typewriters saved keys. One key served for both quotes, two hyphens stood for a dash, a line under the words stood for italics, and on some machines the small l stood for the figure 1. Computer keyboards inherited the habit.', '打字机要节省按键。一个键管两种引号，两个连字符充当破折号，在词下面画线代替斜体，有些机器还用小写的l充当数字1。电脑键盘继承了这些习惯。'],
        ['Printers had rules instead. In 1947 Jan Tschichold wrote a few pages of them for Penguin Books in London: letterspace the capitals, single quotes first and double ones inside, no wide gaps after a full stop. Every book then followed one manner.', '印刷厂则有自己的规则。1947年，扬·奇肖尔德为伦敦的企鹅出版社写了几页排印规则：大写字母要拉开字距，引号先单后双，句号后面不留大空。此后每本书都遵循同一种做法。']],
      src: ['The idea is from Jan Tschichold, Penguin Composition Rules, London, 1947. Both pages are the game’s own.', '观点出自扬·奇肖尔德《企鹅排印规则》，伦敦，1947年。两张页面均为游戏自绘。'],
      fig: { k: 'flip', states: [{ n: ['Typewriter', '打字机'], key: 'typed', svg: typedPage }, { n: ['House rules', '按规则排版'], key: 'set', svg: setPage }] } },
    { id: 'miss', k: 'miss', h: ['Right signs, wrong line ends', '符号都对，断行却错了'],
      p: [['After the signs come the line ends. A plain space lets the line break anywhere, so a number loses its unit and a title its name. A non-breaking space ties them together.', '符号改对之后，还要看行尾。普通空格允许在任何地方换行，数字会丢掉单位，称呼会丢掉姓名。不换行空格能把它们系在一起。']],
      list: [['“Find and replace” run on code, links or product names.', '对代码、链接或产品名称也执行“全部替换”。'], ['One sign corrected on page 1 and forgotten on page 9.', '第1页改了，第9页忘了改。'], ['Two spaces after a full stop.', '句号后面空两格。'], ['Small letters letterspaced to fill a line.', '为了撑满一行而拉开小写字母的字距。']],
      fig: { k: 'duo', bad: () => way(0), good: () => way(1) } },
    { id: 'look', k: 'look', h: ['What to look for', '测验时看什么'],
      p: [['In the test you will find the one typed sign on a page, choose the right line, space or figure, and say when plain signs are correct.', '测验会让你找出页面上那个打字留下的符号，选出正确的横线、空隙或数字，并判断什么时候朴素的符号才是对的。']],
      list: [['Quotes: do the two ends differ?', '引号：两端的形状不同吗？'], ['Short lines: does it join, mean “to”, break the sentence, or subtract?', '短横：它是在连接、表示“到”、打断句子，还是做减法？'], ['Figures: in a sentence or in a column?', '数字：在句子里，还是在竖列里？'], ['Capitals open, small letters closed.', '大写字母要松，小写字母要紧。'], ['Line ends: is a number alone there?', '行尾：有没有孤零零的数字？']],
      fig: { k: 'svg', svg: () => menu(1) } }
  ],
  cards: [
    { id: 'c1', at: 'quotes', q: ['A sign for the door. Which one has a true apostrophe?', '门上的牌子。哪一块用的是真正的撇号？'], a: 1, pics: [() => mini(big(['It‘s', 'open'])), () => mini(big(['It’s', 'open'])), () => mini(big(['It\'s', 'open']))],
      why: ['The apostrophe is shaped like a 9: heavy at the top, with a tail that swings down to the left.', '撇号的形状像9：上面重，尾巴向左下甩。'], wrong: [['This is the opening single quote, shaped like a 6.', '这是单引号的前一个，形状像6。'], null, ['This is the straight mark of the keyboard. It has no direction.', '这是键盘上的直引号，没有方向。']] },
    { id: 'c2', at: 'dashes', q: ['Opening days, from Monday to Friday. Which line is the right one?', '周一到周五营业。哪一块用的横线正确？'], a: 2, pics: ['-', '—', '–'].map(d => () => mini(big(['Mon' + d, 'Fri'], 54))),
      why: ['A range takes the en dash: longer than the hyphen, about half the type size, and it stands for the word “to”.', '表示范围用短破折号：比连字符长，约为字号的一半，代表“到”。'], wrong: [['The hyphen joins parts of a word. Between two days it is too short to say “to”.', '连字符连接一个词的各部分。放在两个日子之间太短，读不出“到”。'], ['The em dash breaks a sentence. Here it drives the two days apart.', '长破折号用来打断句子。放在这里会把两个日子推开。'], null] },
    { id: 'c3', at: 'quotes', q: ['The low door is six feet two inches high. What should change on its sign?', '这扇矮门高六英尺二英寸。门牌上哪里该改？'], fig: () => low(0), after: () => low(1), a: 1,
      opts: [['The space between the figures should go', '去掉两个数字之间的空隙'], ['The marks should be primes', '符号应改为角分符号'], ['The figures should be old-style', '数字应改为旧式数字']],
      why: ['These are closing quotes standing in for primes. Primes are straight strokes that lean a little; quotes are curled and heavy at one end.', '这里用后引号代替了角分符号。角分符号是略微倾斜的直线，引号则是弯的，一头较重。'] },
    { id: 'c4', at: 'figures', q: ['Which abbreviation is set in true small capitals?', '哪一个缩写用的是真正的小型大写字母？'], a: 0, pics: [() => mini(rich(24, 92, ['on the'], { size: 54 }) + rich(24, 146, [['bbc', { sc: 1, track: .03 }]], { size: 54 })), () => mini(rich(24, 92, ['on the'], { size: 54 }) + rich(24, 146, [['BBC', { size: 35 }]], { size: 54 }))],
      why: ['Compare the thick strokes with those of the line above. Drawn small capitals match them. Shrunken capitals come out thin and narrow.', '把粗笔画和上一行比一比。专门画的小型大写字母粗细一致，缩小的大写字母又细又窄。'] },
    { id: 'c5', at: 'figures', q: ['The decimal points in this column wander. What puts them in line?', '这一列的小数点参差不齐。怎样让它们对齐？'], fig: () => list(0), after: () => list(1), a: 2,
      opts: [['More space between the rows', '加大行与行的距离'], ['Old-style figures', '改用旧式数字'], ['Tabular figures', '改用等宽数字']],
      why: ['The prices end on one edge, but a 1 is narrower here than the other figures. Tabular figures give every one the same width, so the points line up by themselves.', '价格的右端是对齐的，但这里的1比其他数字窄。等宽数字让每个数字一样宽，小数点自然就对齐了。'], wrong: [['The rows are fine. The shift is sideways.', '行距没有问题，错位是左右方向的。'], ['They change the height of the figures, not their widths.', '它改变的是数字的高低，不是宽度。'], null] },
    { id: 'c6', at: 'spaces', q: ['Three salt labels. On which do the number and its unit belong together and still read as two parts?', '三张盐的标签。哪一张上，数字和单位既是一体，又分得清两个部分？'], a: 0, pics: [.17, 0, .55].map(g => () => mini(rich(100, 118, ['250', ['g', { dx: g * 60 || .01 }]], { size: 60, w: 500, a: 'middle', fill: CREAM }) + K.l(24, 146, 176, 146, MOON, 1) + T(100, 58, 'Sea salt', { size: 24, it: 1, a: 'middle', fill: CREAM }), NIGHT)),
      why: ['A thin space, about a fifth of the type size or a little less, separates the two without parting them.', '窄空格约为字号的五分之一，或者再窄一点，能分清两者，又不会拆散它们。'] },
    { id: 'c7', at: 'measure', make: R => { const pick = LINES.map((x, i) => [R(), i]).sort((a, b) => a[0] - b[0]).slice(0, 4).map(a => a[1]), a = Math.floor(R() * 4), row = pick.map(i => LINES[i]);
      return { q: ['One line on this menu still holds a typed sign. Which?', '这份菜单里有一行还留着打字的符号。是哪一行？'], fig: () => proof(row, a, 0), after: () => proof(row, a, 1), a, opts: row.map(r => r.n), why: row[a].why }; } },
    { id: 'c8', at: 'track', q: ['Three signs for the same inn. Whose capitals are spaced well?', '同一家旅馆的三块招牌。哪一块的大写字母间距合适？'], a: 2, pics: [-.06, .3, .08].map(t => () => mini(K.tt(100 + t * 16, 90, ['SALT', 'HOUSE'], { size: 32, w: 500, face: 'geo', a: 'middle', fill: CREAM, track: t, lead: 45 }), NIGHT)),
      why: ['Between 5 and 10 percent of the type size: the letters have air and the word still holds.', '间距是字号的5%到10%：字母之间有空隙，词仍然是一个整体。'], wrong: [['The letters bump into each other.', '字母挤在一起。'], ['So far apart that you read letters, not words.', '太开了，读到的是字母，不是词。'], null] },
    { id: 'c9', at: 'hang', q: ['On which card do the three lines share one left edge?', '哪一张卡片上，三行字的左边看起来在同一条线上？'], a: 1, pics: [0, 1].map(h => () => mini(((o, q) => T(42 - (h ? q : 0), 76, '“Leave', o) + T(42, 121, 'the lamp', o) + T(42, 166, 'on.”', o))({ size: 40, w: 500, fill: CREAM }, K.tw('“', { size: 40, face: 'old', w: 500, track: 0 })), NIGHT)),
      why: ['The quotation mark hangs outside, so the L stands above the t and the o. On the other card the light mark makes a dent in the edge.', '引号悬挂在外面，所以L和下面的t、o站在同一条边上。另一张卡片上，很轻的引号让边线凹进去一块。'] },
    { id: 'c10', at: 'break', q: ['A careful editor made every quote in this program curly. What should happen now?', '一位细心的编辑把这段程序里的引号全改成了弯引号。现在该怎么做？'], fig: () => curly(0), after: () => curly(1), a: 1,
      opts: [['Keep them: the quotes are now correct in every text', '保留：现在所有文字里的引号都正确了'], ['Put the straight ones back', '改回直引号'], ['Use curly single quotes', '改用弯的单引号']],
      why: ['In code the straight quote is part of the language. With curly ones the program does not run.', '在代码里，直引号是语言的一部分。换成弯引号，程序就无法运行。'] },
    { id: 'c11', at: 'quotes', q: ['In which setting can you see where the inner quotation starts and ends?', '哪一种排法能看清里面那句引语从哪里开始、到哪里结束？'], a: 0, pics: [['“He said', '‘Wait!’', 'and ran.”'], ['“He said', '“Wait!”', 'and ran.”'], ['“He said', '‘Wait!', 'and ran.’”']].map(L => () => mini(K.tt(28, 76, L, { size: 36, face: 'old', fill: INK, track: 0, lead: 45 }))),
      why: ['The inner words have the other pair of marks, and both of its ends are there.', '里面的话用了另一对引号，而且前后两个都在。'], wrong: [null, ['The same marks inside and outside: the second one could be the end of the first.', '里外用同样的引号，第二个引号看起来可能是在结束第一个。'], ['The inner quotation now closes at the very end, so “and ran” sounds like part of what he said.', '里面的引语到最后才结束，“and ran”就像也是他说的话。']] },
    { id: 'c12', at: 'miss', q: ['Every sign in this note is right. What is still wrong?', '这张说明里的符号都对。还有什么问题？'], fig: () => way(0), after: () => way(0, 1), a: 2,
      opts: [['The lines are not all the same length', '各行长短不一'], ['The title takes two lines', '标题占了两行'], ['Some lines end between two things that belong together', '有几行正好断在本该连在一起的内容中间']],
      why: ['A 5 without its kilometres, a Dr without a name, a 9 without its pm. A non-breaking space keeps each pair on one line.', '5和公里分开了，Dr和姓名分开了，9和pm分开了。用不换行空格，就能让每一对留在同一行。'], wrong: [['Text set flush left has uneven line ends by nature.', '左对齐的文字，行尾本来就长短不一。'], null, null] }
  ] });
})(globalThis);
