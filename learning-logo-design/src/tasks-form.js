/* Make Your Mark: the proofs of sheets 03 and 04. Corrections by eye, construction, negative space; spacing, typefaces, small sizes and stretching. */
(function (root) {
'use strict';
const C = root.MYM || require('./core.js'), MK = root.MK || require('./marks.js'), K = root.KIT || require('./kit.js'), LZ = root.LESSONS || require('./lessons.js'), TK = root.TASKS || require('./tasks.js');
if (!LZ.F) require('./lesson-form.js');
const F = LZ.F, T = C.STD, f1 = v => +(+v).toFixed(2), two = v => C.round(v, 2), pct = v => Math.round(v * 100), sg = v => (v < 0 ? '\u2212' + -v : '' + v);
const g100 = (x, y, size, body) => `<svg x="${f1(x)}" y="${f1(y)}" width="${f1(size)}" height="${f1(size)}" viewBox="0 0 100 100" overflow="visible">${body}</svg>`;
const inks = (r, n) => C.sample(r, MK.PAL, n).map(p => p[0]);

/* ================= sheet 03 · form ================= */
TK.add('over', { plate: 'form/over', n: ['Size the circle by eye', '凭眼睛定圆的大小'],
  make(r) { const S = C.int(r, 64, 92), left = r() < .5, c = C.pick(r, MK.PAL)[0], start = r() < .5 ? C.int(r, 90, 101) : C.int(r, 124, 134);
    return { t: 'tune', blind: 1, ask: ['Size the circle until it looks exactly as large as the square.', '调整圆的大小，直到它看起来和方一样大。'], text: ['Judge by eye. The measurement appears when you press Check, and you get one try.', '凭眼睛判断。按下“检查”才会显示量出来的数字，而且只有一次机会。'],
      ctl: [{ id: 'd', k: 'r', min: 88, max: 136, step: 1, v: start, n: ['Circle size', '圆的大小'], show: () => '' }], sol: { d: 112 },
      fig: (L, s) => { const D = S * s.d / 100, xs = left ? [226, 94] : [94, 226]; return K.svg(320, 190, K.rect(xs[0] - S / 2, 95 - S / 2, S, S, c) + K.circ(xs[1], 95, D / 2, c)); },
      checks: s => { const ratio = s.d / 100, ok = ratio >= T.over[0] && ratio <= T.over[1]; return [{ id: 'over', ok, n: ['Looks equal', '看起来一样大'], v: [`the circle is ${ratio.toFixed(2)} × the square (${T.over[0]} to ${T.over[1]} looks equal)`, `圆的宽度是方的 ${ratio.toFixed(2)} 倍（${T.over[0]} 到 ${T.over[1]} 倍看起来一样大）`], m: C.clamp(1 - Math.abs(ratio - 1.115) / .25, 0, 1) }]; },
      why: [`A circle with the same width as a square covers only 79% of its area, so it looks small. It looks equal when it is ${T.over[0]} to ${T.over[1]} times as wide. At 1.13 the two areas are the same.`, `和方一样宽的圆，面积只有方的 79%，所以显得小。圆的宽度是方的 ${T.over[0]} 到 ${T.over[1]} 倍时，两者看起来一样大。到 1.13 倍时两者面积相同。`] }; } });
const DIRS = [['right', '右'], ['down', '下'], ['left', '左'], ['up', '上']];
TK.add('centre', { plate: 'form/centre', n: ['Centre the triangle by eye', '凭眼睛把三角形放到中心'],
  make(r) { const rot = C.int(r, 0, 3), c = C.pick(r, MK.PAL)[0], W = C.int(r, 52, 64), start = r() < .5 ? C.int(r, -10, 2) : C.int(r, 31, 40);
    return { t: 'tune', blind: 1, ask: ['Move the triangle until it looks centred in the circle.', '移动三角形，直到它看起来在圆的正中。'], text: [`The triangle points ${DIRS[rot][0]}. The slider moves it along that line. Judge by eye: the measurement appears when you press Check, and you get one try.`, `三角形的尖朝${DIRS[rot][1]}。滑块让它沿着这个方向前后移动。凭眼睛判断：按下“检查”才会显示量出来的数字，而且只有一次机会。`],
      ctl: [{ id: 'd', k: 'r', min: -12, max: 42, step: 1, v: start, n: ['Move the triangle', '移动三角形'], show: () => '' }], sol: { d: 17 },
      fig: (L, s) => K.svg(320, 190, K.circ(160, 95, 78, c) + `<g transform="rotate(${rot * 90} 160 95)">${F.tri(160 + s.d / 100 * W, 95, W, '#FFFFFF')}</g>`),
      checks: s => { const d = s.d / 100, ok = d >= T.centre[0] && d <= T.centre[1]; return [{ id: 'centre', ok, n: ['Looks centred', '看起来居中'], v: [`moved ${d.toFixed(2)} of its width toward the point (${T.centre[0]} to ${T.centre[1]} looks centred)`, `朝尖的方向移动了宽度的 ${d.toFixed(2)}（${T.centre[0]} 到 ${T.centre[1]} 看起来居中）`], m: C.clamp(1 - Math.abs(d - 1 / 6) / .3, 0, 1) }]; },
      why: [`With its box centred, most of the triangle sits on the flat side and it looks pushed that way. Moved toward the point by ${T.centre[0]} to ${T.centre[1]} of its width it looks centred. At 0.17 its centre of weight is on the middle of the circle.`, `外框居中时，三角形的大部分都在平的那一侧，所以看起来偏向那一边。朝尖的方向移动宽度的 ${T.centre[0]} 到 ${T.centre[1]}，它看起来就居中了。移动 0.17 时，它的重心正好在圆心。`] }; } });

/* a mark built to a plan, with its measures written under it */
const A3 = [[0, 105, 225], [0, 135, 225], [30, 165, 270], [45, 180, 285], [60, 150, 285]], A4 = [[0, 75, 180, 255], [45, 135, 225, 315], [0, 60, 180, 240], [30, 150, 210, 330]];
const conLines = (m, L) => (m.t === 'tiles' ? [(L ? '圆角 ' : 'corners ') + m.r.join(' · '), (L ? '间隔 ' : 'gap ') + m.gap] : [(L ? '笔画 ' : 'strokes ') + m.w.join(' · '), (L ? '角度 ' : 'angles ') + m.a.map(a => a + '°').join(' ')]);
const conCard = m => K.svg(160, 104, g100(38, 10, 84, F.con(m))), conCap = m => [conLines(m, 0).join('; '), conLines(m, 1).join('；')];
TK.conCard = conCard;
const conMake = (r, fam, flaw, c) => { let m;
  if (fam === 'tiles') { const rad = C.pick(r, [3, 5, 8]); m = { t: 'tiles', r: [rad, rad, rad, rad], gap: C.pick(r, [6, 8, 10]), c }; if (flaw) m.r[C.int(r, 0, 3)] = rad + C.pick(r, [5, 6]); return m; }
  const a = C.pick(r, r() < .5 ? A3 : A4).slice(), w = C.pick(r, [8, 10, 12]); m = { t: 'spokes', a, w: a.map(() => w), c };
  if (flaw === 'w') m.w[C.int(r, 0, a.length - 1)] = w + C.pick(r, [-4, -3, 4]); if (flaw === 'a') { const i = C.int(r, 0, a.length - 1); m.a[i] = (a[i] + C.pick(r, [7, -7, 8, -8, 11, -11]) + 360) % 360; }
  return m; };
TK.add('consist', { plate: 'form/build', n: ['Which mark breaks its own construction?', '哪个标志破坏了自己的结构？'],
  make(r) { const fams = C.shuffle(r, r() < .5 ? ['spokes', 'spokes', 'tiles'] : ['spokes', 'tiles', 'tiles']), bad = C.int(r, 0, 2), cs = inks(r, 3), ms = fams.map((f, i) => conMake(r, f, i === bad ? (f === 'tiles' ? 'r' : C.pick(r, ['w', 'a'])) : null, cs[i])), m = ms[bad], b = F.conBad(m);
    const say = b.what === 'w' ? [`One stroke is ${m.w[b.i]}, the others are ${m.w[(b.i + 1) % m.w.length]}.`, `有一笔是 ${m.w[b.i]}，其余的都是 ${m.w[(b.i + 1) % m.w.length]}。`] : b.what === 'a' ? [`${m.a[b.i]}° is not a multiple of ${T.step}°.`, `${m.a[b.i]}° 不是 ${T.step}° 的倍数。`] : [`One corner has a radius of ${m.r[b.i]}, the others ${m.r[(b.i + 1) % 4]}.`, `有一个圆角的半径是 ${m.r[b.i]}，其余的都是 ${m.r[(b.i + 1) % 4]}。`];
    return { t: 'pick', ms, ask: ['Which mark breaks its own construction?', '哪个标志破坏了自己的结构？'], text: [`A construction holds when every stroke has the same weight, every angle is a multiple of ${T.step}°, and every corner has the same radius. The measures are written under each mark.`, `请看每个标志下方的测量结果。符合本题要求的标志，每一笔都一样粗，每个角度都是 ${T.step}° 的倍数，所有圆角的半径也都相同。`],
      opts: ms.map(x => ({ fig: () => conCard(x), cap: conCap(x) })), ans: bad, why: [say[0] + ' The other two marks repeat every measure.', say[1] + '另外两个标志的每个量都是重复的。'],
      per: ms.map((x, i) => (i === bad ? say : ['every measure repeats', '每个量都重复出现'])),
      after: L => K.svg(320, 150, g100(30, 10, 130, F.con(m, { hi: b.i, guides: 1 })) + K.cap(176, 66, L ? '洋红色：不合群的那一处' : 'magenta: the odd part', { c: K.MAG, sz: 9 }) + (m.t === 'spokes' ? K.cap(176, 90, L ? `青色线：每 ${T.step}° 一条` : `cyan lines: every ${T.step}°`, { c: K.CYT, sz: 9 }) : '')) }; } });

const OUTS = Object.keys(F.OUT), nm = k => (F.OUT[k] ? F.OUT[k].n : MK.G[k].n);
/* an outer shape and a different inner picture */
const cutPair = r => { for (;;) { const out = C.pick(r, OUTS), inn = C.pick(r, F.IN); if (nm(out)[0] !== nm(inn)[0]) return [out, inn]; } };
TK.add('ground', { plate: 'form/neg', n: ['Read the negative space', '读懂负空间'],
  make(r, i) { if (i % 2) { const [out, inn] = cutPair(r), c = C.pick(r, MK.PAL)[0], cloth = '#EFE6D5', others = C.sample(r, [...new Set([...OUTS, ...F.IN])].filter(k => nm(k)[0] !== nm(out)[0] && nm(k)[0] !== nm(inn)[0]), 2), opts = C.shuffle(r, [inn, out, ...others]);
      return { t: 'pick', ask: ['This mark is printed in one ink on a cloth bag. Which picture is drawn by the cloth, not by the ink?', '布袋上的标志只用了一种油墨。仔细看，哪个图案是留出布料本色形成的？'],
        fig: () => K.svg(320, 150, g100(105, 20, 110, F.cut({ out, in: inn, c, mode: 'cut' }, { bg: cloth })), { bg: cloth }), opts: opts.map(k => ({ cap: nm(k), k })), ans: opts.indexOf(inn),
        why: [`The ink draws the ${nm(out)[0]}. The ${nm(inn)[0]} has the colour of the cloth: it was cut out of the ${nm(out)[0]}, not printed.`, `油墨画的是${nm(out)[1]}。${nm(inn)[1]}是布的颜色：它是从${nm(out)[1]}里挖出来的，不是印上去的。`] }; }
    const modes = C.shuffle(r, ['cut', 'over', 'side', 'none']), pals = C.sample(r, MK.PAL, 4), ps = [], used = new Set();
    while (ps.length < 4) { const p = cutPair(r); if (!used.has(p.join())) { used.add(p.join()); ps.push(p); } }
    const card = (j) => { const [out, inn] = ps[j], c = pals[j][0], mode = modes[j];
      return K.svg(160, 110, mode === 'side' ? g100(18, 26, 58, F.OUT[out].d(c)) + g100(86, 28, 54, MK.G[inn].d(12, () => c, '#FFFFFF')) : g100(35, 10, 90, F.cut({ out, in: inn, c, c2: pals[j][1], mode }))); };
    const per = modes.map((mode, j) => { const [out, inn] = ps[j]; return mode === 'cut' ? [`one ink: the ${nm(inn)[0]} is paper`, `一种油墨：${nm(inn)[1]}是纸`] : mode === 'over' ? [`two inks: the ${nm(inn)[0]} is printed on top`, `两种油墨：${nm(inn)[1]}是印上去的`] : mode === 'side' ? ['two pictures side by side, both ink', '两幅画并排，都是油墨'] : ['one picture only', '只有一幅画']; });
    const k = modes.indexOf('cut'), [out, inn] = ps[k];
    return { t: 'pick', ask: ['Which mark hides a second picture in its negative space?', '哪个标志在负空间里藏了第二幅画？'], text: ['Negative space is made of paper. The second picture has the colour of the ground, and the whole mark needs only one ink.', '留白处没有印墨，露出的是纸张本色。利用这块负空间表现第二个图案，印刷时就只需要一种油墨。'],
      opts: modes.map((m, j) => ({ fig: () => card(j) })), ans: k, per,
      why: [`Only one mark has a second picture made of paper. Its ${nm(out)[0]} is ink, and its ${nm(inn)[0]} is the ground showing through.`, `只有一个标志的第二幅画是用纸做的。它的${nm(out)[1]}是油墨，${nm(inn)[1]}是露出来的底。`] }; } });
TK.proof('form', { id: 'eye', n: ['Correct by eye', '凭眼睛修正'], tasks: ['over', 'centre'], q: 4 });
TK.proof('form', { id: 'build', n: ['Check the construction', '检查结构'], tasks: ['consist'], q: 5 });
TK.proof('form', { id: 'space', n: ['Read the negative space', '读懂负空间'], tasks: ['ground'], q: 6 });

/* ================= sheet 04 · lettering ================= */
TK.add('kern', { plate: 'letter/kern', n: ['Space the word', '调好这个词的字距'],
  make(r, i, seed) { const word = C.shuffle(C.rng(seed + 3), F.WORDS)[i % F.WORDS.length], sol = F.kern(word), c = C.pick(r, MK.PAL)[0], gs = s => sol.map((_, j) => s['g' + j]);
    return { t: 'tune', word, ask: ['Adjust the spaces until the white between the letters is equal.', '分别调整相邻字母的间距，直到各处留白看起来均匀。'], text: [`The word starts with the same distance in every space. Every space must come within ${pct(T.kern)}% of the mean, and no letters may touch.`, `起初，所有字母的间距都一样。请调整间距，让每处留白面积与平均值的偏差都在 ${pct(T.kern)}% 以内，而且字母不能相碰。`],
      ctl: sol.map((g, j) => ({ id: 'g' + j, k: 'r', min: -30, max: 40, step: 1, v: 14, n: [`Space ${j + 1}: ${word[j]} ${word[j + 1]}`, `间距 ${j + 1}：${word[j]} ${word[j + 1]}`], show: sg })), sol: Object.fromEntries(sol.map((g, j) => ['g' + j, g])),
      fig: (L, s) => K.svg(360, 150, F.kernFig(L, word, gs(s), { y: 28, h: 64, c })),
      checks: s => { const gaps = gs(s), a = C.spaces(word, gaps), m = a.reduce((p, q) => p + q, 0) / a.length, near = F.nearest(word, gaps);
        return [...a.map((v, j) => { const off = (v - m) / m, sign = pct(off) === 0 ? '' : off > 0 ? '+' : '\u2212'; return { id: 's' + j, ok: Math.abs(off) <= T.kern, n: [`Space ${j + 1}`, `间距 ${j + 1}`], v: [`white ${Math.round(v)}, ${sign}${Math.abs(pct(off))}% from the mean`, `留白面积 ${Math.round(v)}，偏差 ${sign}${Math.abs(pct(off))}%`], m: C.clamp(1 - Math.abs(off) / .5, 0, 1) }; }),
          { id: 'touch', ok: near >= 3, n: ['Nothing touches', '没有相碰'], v: [`the nearest letters are ${Math.round(near)} apart (3 at least)`, `最近的两个字母相距 ${Math.round(near)}（至少 3）`], m: C.clamp(near / 6, 0, 1) }]; },
      why: [`Equal distance is not equal white. Flat sides need the widest gaps, round sides less, and slanted or overhanging pairs need gaps below zero. One answer for ${word}: ${sol.map(sg).join(', ')}.`, `即使间距相同，字母之间的留白也会因轮廓不同而有多有少。两条直边相对时，间距可以宽一些。遇到圆弧，可以靠近些。遇到 AV 或 TA 这样的组合，还可以试试负间距。${word} 的一种答案：${sol.map(sg).join('、')}。`] }; } });

const con = F.contrast, FB = [
  { name: 'Ashcombe', ans: 'serif', opts: ['serif', 'round', 'mono', 'cond'], t: ['Ashcombe is a firm of solicitors founded in 1890. On its brass plate and its letters it wants to look established and to carry authority.', 'Ashcombe 是一家创立于 1890 年的律师事务所。在铜门牌和信笺上，它想显得老牌、有权威。'],
    why: [`Tradition and authority point to the high contrast serif: thick strokes about ${con('serif')} times the thin ones, with fine serifs.`, `传统和权威指向高反差衬线体：粗笔画大约是细笔画的 ${con('serif')} 倍，带着细衬线。`] },
  { name: 'Pippin', ans: 'round', opts: ['round', 'serif', 'mono', 'cond'], t: ['Pippin is a nursery for children under five. Parents should feel at once that it is gentle, soft and friendly.', 'Pippin 是一家五岁以下儿童的托儿所。要让家长一眼就觉得它温和、柔软、友好。'],
    why: ['Friendly and soft point to the rounded sans: every stroke ends in a half circle, so nothing in the word is sharp.', '圆体的笔画末端呈半圆形，没有尖角，看起来更柔和、亲切。'] },
  { name: 'Tessel', ans: 'mono', opts: ['mono', 'script', 'serif', 'round'], t: ['Tessel makes a tool that programmers use to check their code. The name should look exact and technical, as if a machine had set it.', 'Tessel 做的是程序员用来检查代码的工具。名字要显得精确、有技术感，像是机器排出来的。'],
    why: ['Technical and exact point to the monospace: every letter takes the same width, like code on a screen.', '等宽字体里，每个字母占用的宽度相同，像编辑器里的代码，很适合表现精确的技术风格。'] },
  { name: 'Larkspur', ans: 'script', opts: ['script', 'mono', 'cond', 'slab'], t: ['Larkspur writes wedding invitations by hand. The name should feel personal and festive, as if written with a pen.', 'Larkspur 专门手写婚礼请柬。名字要显得亲切、喜庆，像是用笔写出来的。'],
    why: ['Personal and hand written point to the script: slanted, joined letters with the rhythm of a pen.', '亲切和手写指向手写体：倾斜、连笔的字，带着笔的节奏。'] },
  { name: 'Oakmere', ans: 'slab', opts: ['slab', 'script', 'serif', 'mono'], t: ['Oakmere makes work boots and canvas jackets. It wants to look sturdy and honest, like something built by hand.', 'Oakmere 做工装靴和帆布夹克。它想显得结实、实在，像是手工打造的东西。'],
    why: ['Sturdy and honest point to the slab serif: serifs as thick as the stems, like blocks. The fine strokes of the other serif would look delicate.', '粗衬线体的衬线和竖笔一样厚实，像一块块方砖，符合工装品牌希望传达的结实耐用感。相比之下，另一款衬线体的细笔画就显得单薄了。'] },
  { name: 'Orbita', ans: 'geo', opts: ['geo', 'script', 'slab', 'serif'], t: ['Orbita is a studio of architects. Its buildings are modern, precise and clean, and the name should look the same.', 'Orbita 是一家建筑设计事务所。它的建筑现代、精确、干净，名字也应该是这个样子。'],
    why: ['Modern and precise point to the geometric sans: circles and straight lines, with every stroke the same weight.', '现代和精确指向几何无衬线体：圆和直线，所有笔画一样粗。'] },
  { name: 'Brackwater', ans: 'grot', opts: ['grot', 'script', 'serif', 'round'], t: ['Brackwater is a city transport authority. Its name stands on every sign and timetable. It should be clear and neutral and add no mood of its own.', 'Brackwater 是一座城市的交通管理局。它的名字出现在每一块标牌和每一张时刻表上。名字要清楚、中性，自己不带任何情绪。'],
    why: ['Neutral and clear point to the plain sans: no serifs, almost no contrast, no decoration. It adds nothing of its own.', '简洁的无衬线体没有多余装饰，笔画粗细变化也小，适合让乘客快速读清站牌上的信息。'] },
  { name: 'Sablewood Stills', ans: 'cond', opts: ['cond', 'geo', 'slab', 'mono'], t: ['Sablewood Stills has 15 letters in its name. The whole name must fit in one line across a narrow bottle label, and the letters should still be as tall as possible.', 'Sablewood Stills 的名字有 15 个字母。整个名字要在窄窄的瓶标上排成一行，同时字还要尽量高。'],
    why: [`A long name in a narrow space points to the condensed sans. Its letters are about ${MK.FONT.cond.cw} of their height wide, where the other three are ${MK.FONT.geo.cw} to ${MK.FONT.mono.cw}, so it stands tallest in the same width.`, `窄地方里的长名字指向窄体无衬线。它的字母宽度大约是高度的 ${MK.FONT.cond.cw}，另外三种是 ${MK.FONT.geo.cw} 到 ${MK.FONT.mono.cw}，所以同样的宽度里它的字最高。`] }
];
TK.FACE_BRIEFS = FB;
TK.add('trait', { plate: 'letter/traits', n: ['Choose the typeface', '选对字体'],
  make(r, i, seed) { const b = C.shuffle(C.rng(seed + 9), FB)[i % FB.length], c = C.pick(r, MK.PAL)[0], opts = C.shuffle(r, b.opts);
    return { t: 'pick', brief: b, ask: ['Which family of typefaces fits this brief?', '哪一类字体适合这份需求？'], text: b.t, opts: opts.map(k => ({ fig: () => TK.card(F.face(b.name, k, c), { max: 46 }), cap: MK.FONT[k].n, k })), ans: opts.indexOf(b.ans), why: b.why,
      per: opts.map(k => [`says: ${F.TRAIT[k].says[0]}`, `它说的是：${F.TRAIT[k].says[1]}`]) }; } });

const WTS = [300, 400, 600, 700, 800], ALLF = F.FACES.flatMap(k => WTS.map(wt => ({ font: k, wt, thin: f1(MK.stroke(wt) * MK.FONT[k].thin) }))), SHORT = MK.NAMES.filter(n => n.length <= 8 && !/\s/.test(n));
TK.add('minlet', { plate: 'letter/small', n: ['Which wordmark survives small?', '哪个字标缩小后仍然看得清？'],
  make(r) { const N = C.pick(r, [12, 16, 20, 24]), name = C.pick(r, SHORT), good = C.pick(r, ALLF.filter(x => x.thin * N / 100 >= 1.3 && x.wt >= 600)), bads = [], pool = C.shuffle(r, ALLF.filter(x => x.thin * N / 100 <= .75));
    for (const x of pool) if (x.font !== good.font && !bads.some(y => y.font === x.font)) { bads.push(x); if (bads.length === 2) break; }
    const c = C.pick(r, MK.PAL)[0], at = C.int(r, 0, 2), list = bads.slice(); list.splice(at, 0, good); const specs = list.map(x => ({ k: 'word', name, font: x.font, wt: x.wt, c })), th = s => F.thin(s);
    return { t: 'pick', specs, N, ask: [`This label is ${N} px tall. Which wordmark keeps every stroke at ${T.minPx} px or more?`, `把下面三个字标都缩到 ${N} 像素高。哪个字标最细的笔画仍有至少 ${T.minPx} 像素宽？`],
      opts: specs.map(s => ({ fig: () => TK.card(s, { max: 46 }), cap: [`thinnest part ${th(s)} / 100`, `最细笔画占字高的 ${th(s)}%`] })), ans: at,
      why: [`A stroke that is n hundredths of the wordmark’s height is n × ${N} ÷ 100 px thick at ${N} px. It has to reach ${T.minPx} px, so n must be at least ${two(100 * T.minPx / N)}.`, `把字标的高度乘以最细笔画所占的百分比，就能算出这笔有多宽。本题的字标高 ${N} 像素，最细的笔画至少要有 ${T.minPx} 像素宽。用 ${T.minPx} 除以 ${N}，换算成百分比，达标的门槛约为 ${two(100 * T.minPx / N)}%。`],
      per: specs.map(s => [`${th(s)} × ${N} ÷ 100 = ${two(th(s) * N / 100)} px`, `${th(s)} × ${N} ÷ 100 = ${two(th(s) * N / 100)} 像素`]),
      after: L => `<div class="k-pxs">${specs.map(s => { const [W, Hh] = MK.size(s, 'word'), w = Math.max(1, Math.round(N * W / Hh)); return TK.pxf(s, N, two(th(s) * N / 100) + ' px', { lay: 'word', mag: 150 / w }); }).join('')}</div>` }; } });

TK.add('stretch', { plate: 'letter/stretch', n: ['Which copy was stretched?', '哪个版本被拉伸了？'],
  make(r) { const spec = { ...MK.make(r, 'combo', { name: C.pick(r, SHORT) }), caps: 0 }, [W, Hh] = MK.size(spec, 'h'), W0 = Math.round(W / 4) * 4, r0 = two(W0 / 100), ks = C.shuffle(r, [.5, .75, 1]), bad = C.int(r, 0, 2), f = C.pick(r, [1.25, 1.3, .75, .7]);
    const cps = ks.map((k, i) => ({ w: Math.round(W0 * k * (i === bad ? f : 1)), h: 100 * k })), ds = Math.min(.42, 144 / (W0 * 1.3));
    return { t: 'pick', spec, cps, ask: ['One of these copies was stretched. Which one?', '对比原稿，哪个版本的宽高比变了？'], text: [`The original is ${W0} × 100 px, so its width ÷ height is ${r0.toFixed(2)}. A copy that was only scaled keeps that number.`, `原稿是 ${W0} × 100 像素，所以它的宽 ÷ 高是 ${r0.toFixed(2)}。只做过缩放的拷贝，这个数不会变。`],
      fig: L => K.svg(320, 110, F.stretch(spec, 160 - W0 * .21, 22, W0 * .42, 42, { lay: 'h' }) + K.dim(160 - W0 * .21, 80, 160 + W0 * .21, 80, W0 + ' px', { side: 'b' }) + K.dim(160 + W0 * .21 + 12, 22, 160 + W0 * .21 + 12, 64, '100 px') + K.cap(160, 12, L ? '原稿' : 'the original', { a: 'middle' })),
      opts: cps.map(p => ({ fig: () => K.svg(160, 80, F.stretch(spec, 80 - p.w * ds / 2, 40 - p.h * ds / 2, p.w * ds, p.h * ds, { lay: 'h' })), cap: [`${p.w} × ${p.h} px`, `${p.w} × ${p.h} 像素`] })), ans: bad,
      per: cps.map((p, i) => (i === bad ? [`${p.w} ÷ ${p.h} = ${(p.w / p.h).toFixed(2)}, not ${r0.toFixed(2)}: stretched ${f > 1 ? 'wider' : 'narrower'}`, `${p.w} ÷ ${p.h} = ${(p.w / p.h).toFixed(2)}，不是 ${r0.toFixed(2)}：被横向${f > 1 ? '拉宽' : '压窄'}了`] : [`${p.w} ÷ ${p.h} = ${(p.w / p.h).toFixed(2)}, the same as the original`, `${p.w} ÷ ${p.h} = ${(p.w / p.h).toFixed(2)}，和原稿一样`])),
      why: [`Divide width by height. Two copies give ${r0.toFixed(2)}, the same as the original, so they were only scaled. The third gives ${(cps[bad].w / cps[bad].h).toFixed(2)}: its width was changed by ${pct(Math.abs(f - 1))}% and its height was not.`, `用宽度除以高度。其中两个版本的宽高比都是 ${r0.toFixed(2)}，和原稿相同。第三个版本的宽高比是 ${(cps[bad].w / cps[bad].h).toFixed(2)}，因为它的宽度变了 ${pct(Math.abs(f - 1))}%，高度却没变。`] }; } });
TK.proof('letter', { id: 'kern', n: ['Space the word', '调好这个词的字距'], tasks: ['kern'], q: 4 });
TK.proof('letter', { id: 'face', n: ['Choose the typeface', '选对字体'], tasks: ['trait'], q: 6 });
TK.proof('letter', { id: 'small', n: ['Small and never stretched', '缩小不糊，绝不拉伸'], tasks: ['minlet', 'stretch'], q: 6 });
})(typeof globalThis !== 'undefined' ? globalThis : this);
