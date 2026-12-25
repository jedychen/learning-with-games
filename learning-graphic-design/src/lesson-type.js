/* Lessons 4 to 6: typefaces, letter-spacing, running text. See lessons.js for the shape of a lesson. */
(function (root) {
'use strict';
const LS = root.LESSONS || require('./lessons.js'), F = LS.F, { INK, PAPER, RED, BLUE, YEL, GREY, PINK } = F, { R, C, E, P, S, T, tag, lines } = F;
const pl = (id, k, h, p, o) => ({ id, k, h, p: p || [], ...o });
const WHY = ['Why it matters', '为什么重要'], MISS = ['Common mistakes', '常见错误'], LOOK = ['What to look for', '测验前看这几点'];

/* ---------- schematics ---------- */
const famPic = k => l => { const s = k === 'mono' ? 'mill' : ['Rag', 'Rag 永'][l], note = { serif: ['small finishing strokes, thick and thin', '末端有小的装饰笔画，有粗有细'], sans: ['no finishing strokes, even thickness', '没有装饰笔画，粗细均匀'], mono: ['every character is equally wide', '每个字符一样宽'], script: ['looks written by hand', '像是手写的'] }[k];
  return F.svg(320, 220, PAPER, S('M20 150h280', PINK, 1) + T(160, 150, l && k !== 'mono' ? 78 : 96, s, INK, { f: k, a: 'middle' }) + (k === 'mono' ? [0, 1, 2, 3, 4].map(i => S(`M${44.5 + i * 57.8} 62v104`, PINK, 1, 'stroke-dasharray="3 3"')).join('') : '') + tag(160, 198, note[l], { a: 'middle', size: 12 })); };
const pairPic = k => l => { const A = [['The night train', '夜行列车'][l], ['Sleeper services return to the coast this', '今年春天，开往海岸的卧铺列车'][l], ['spring after an absence of eleven years.', '在停运十一年之后重新运行。'][l]], f = { near: ['sans', 'display', 400], clear: ['serif', 'sans', 700], one: ['sans', 'sans', 800] }[k];
  return F.svg(320, 220, '#F6F2E8', T(28, 84, 32, A[0], INK, { f: f[0], w: f[2] }) + T(28, 124, 13.5, A[1], '#33312D', { f: f[1] }) + T(28, 146, 13.5, A[2], '#33312D', { f: f[1] }) + R(28, 168, 40, 3, RED) +
    tag(28, 198, { near: ['Two that are almost alike: it looks like a mistake', '两种几乎一样：看起来像是失误'], clear: ['Serif title, sans text: a clear difference', '衬线标题配无衬线正文：差别清楚'], one: ['One family in two weights: the safest choice', '同一个字体家族的两种粗细：最稳妥'] }[k][l], { size: 11 })); };
const johnston = l => F.svg(300, 330, PAPER, C(150, 96, 62, 'none', `stroke="${RED}" stroke-width="22"`) + R(46, 80, 208, 32, BLUE) + T(150, 103, 18, 'UNDERGROUND', '#FFFFFF', { w: 700, a: 'middle', len: 180 }) +
  C(92, 240, 36, 'none', `stroke="${INK}" stroke-width="10"`) + R(186, 222, 11, 54, INK) + P('M191.5 192l9.5 9.5l-9.5 9.5l-9.5-9.5Z', INK) + S('M48 276h204', PINK, 1) +
  tag(84, 304, ['O is a true circle', 'O是一个正圆'][l], { a: 'middle', size: 10 }) + tag(212, 304, ['a diamond for the dot', '菱形的点'][l], { a: 'middle', size: 10 }));
const univers = l => { const st = [39, 45, 46, 47, 48, 49, 53, 55, 56, 57, 58, 59, 63, 65, 66, 67, 68, 73, 75, 76, 83], wt = { 3: 200, 4: 300, 5: 400, 6: 600, 7: 800, 8: 900 }; let s = '';
  for (const n of st) { const a = Math.floor(n / 10), b = n % 10, x = 44 + (b - 3) * 44, y = 44 + (a - 3) * 40, hot = n === 55; s += R(x, y, 38, 32, hot ? RED : '#FFFFFF', `stroke="${hot ? RED : GREY}" stroke-width="1"`) + T(x + 19, y + 22, 15, String(n), hot ? '#FFFFFF' : INK, { w: wt[a], a: 'middle', tr: b % 2 ? '' : `translate(${x + 19} ${y + 22}) skewX(-12) translate(${-x - 19} ${-y - 22})` }); }
  return F.svg(380, 320, PAPER, s + S('M30 48v224m-4-8l4 8l4-8', PINK, 1.5) + S('M48 30h296m-8-4l8 4l-8 4', PINK, 1.5) + tag(48, 22, ['wide to narrow', '从宽到窄'][l], { size: 10 }) + tag(22, 286, ['light to heavy', '从细到粗'][l], { size: 10, a: 'start' }) + tag(190, 306, ['55 is the regular style. Even numbers are slanted.', '55是常规体。偶数是斜体。'][l], { a: 'middle', size: 11 })); };
/* four shapes stand for letters: flat sides, slanted sides, a round one */
const kernPic = eye => l => { const y0 = 70, y1 = 170, d = eye ? [0, -4, -30, -8] : [0, 0, 0, 0], g = 16; let x = 34, s = '', guides = '';
  const sh = [[40, x0 => R(x0, y0, 40, 100, INK)], [80, x0 => P(`M${x0} ${y1}L${x0 + 40} ${y0}L${x0 + 80} ${y1}Z`, INK)], [80, x0 => P(`M${x0} ${y0}L${x0 + 80} ${y0}L${x0 + 40} ${y1}Z`, INK)], [40, x0 => R(x0, y0, 40, 100, INK)]];
  sh.forEach(([w, f], i) => { if (i) { x += g + d[i]; if (!eye) guides += S(`M${x - g} 186h${g}M${x - g} 181v10M${x} 181v10`, PINK, 1.5); } s += f(x); x += w; });
  return F.svg(380, 240, PAPER, s + guides + tag(190, 222, (eye ? ['Equal area of white: looks even', '空白的面积相等：看起来均匀'] : ['Equal distance by ruler: looks uneven', '按尺子等距：看起来不均匀'])[l], { a: 'middle', size: 12 }) + (eye ? '' : tag(190, 40, ['a hole opens between the slanted shapes', '两个斜边形状之间空出一个洞'][l], { a: 'middle', size: 11 }))); };
const capsPic = (caps, ls) => l => F.svg(360, 200, PAPER, T(180, 112, caps ? 46 : 50, caps ? 'MUSEUM' : 'museum', INK, { w: caps ? 700 : 400, a: 'middle', ls }) + S('M30 130h300', PINK, 1) +
  tag(180, 166, (caps ? (ls ? ['Capitals with 0.1 em: even and calm', '大写字母加0.1em：均匀而平静'] : ['Capitals with no extra space: crowded', '大写字母不加字距：拥挤'])  : (ls ? ['Lower case spread out: the word falls apart', '小写字母拉开：单词散了'] : ['Lower case as drawn: one word shape', '小写字母保持原样：一个完整的词形'])) [l], { a: 'middle', size: 12 }));
const wordPic = wide => l => { const t = [['The gaps between words', 'must be larger than the', 'gaps between letters.'], ['词与词之间的空隙', '必须大于', '字母之间的空隙。']][l];
  return F.svg(360, 200, '#F6F2E8', t.map((x, i) => T(30, 66 + i * 38, wide ? 15 : 22, l ? ['The gaps between words', 'must be larger than the', 'gaps between letters.'][i] : x, INK, { ls: wide ? .42 : 0 })).join('') + tag(30, 184, (wide ? ['Spread out: where does a word end?', '拉开以后：一个词在哪里结束？'] : ['As drawn: words stand apart', '保持原样：词与词分得开'])[l], { size: 12 })); };
const transport = l => F.svg(360, 260, '#D6D0C3', R(30, 30, 300, 170, '#1F4E9C', 'rx="10"') + R(36, 36, 288, 158, 'none', 'rx="7" stroke="#FFFFFF" stroke-width="3"') + S('M70 150V86m-14 16l14-18l14 18', '#FFFFFF', 7) +
  T(110, 96, 30, 'Leeds', '#FFFFFF', { w: 700 }) + T(110, 140, 30, 'York', '#FFFFFF', { w: 700 }) + T(110, 176, 18, 'The North', '#FFFFFF', { w: 700 }) + R(176, 200, 8, 50, '#5C5952') +
  [0, 1, 2, 3, 4].map(i => R(110 + i * 17.5, 68, 17.5, 34, 'none', `stroke="${YEL}" stroke-width="1" stroke-dasharray="3 2"`)).join('') + tag(240, 78, ['each letter', '每个字母'][l], { c: YEL, size: 10 }) + tag(240, 91, ['sits on a tile', '都放在一块字砖上'][l], { c: YEL, size: 10 }));
const trajan = l => F.svg(380, 250, '#CFCABF', R(20, 24, 340, 170, '#E4DFD3', `stroke="#8D877B" stroke-width="2"`) + [['SENATVS·POPVLVSQVE·ROMANVS', 21, 66], ['IMP·CAESARI·DIVI·NERVAE·F·NERVAE', 17.5, 100], ['TRAIANO·AVG·GERM·DACICO·PONTIF', 16, 131], ['MAXIMO·TRIB·POT·XVII·IMP·VI·COS·VI·P·P', 14.5, 160]].map(([t, z, y]) => T(190, y, z, t, '#3A3731', { f: 'serif', a: 'middle', len: 300 })).join('') +
  tag(190, 220, ['capitals only, each line spaced out to the same width', '只用大写字母，每一行都拉开到同样的宽度'][l], { a: 'middle', size: 11 }));
const penguin = l => F.svg(300, 400, '#D6D0C3', R(40, 20, 220, 360, '#E8782A') + R(40, 138, 220, 124, '#F6F2E8') + R(96, 42, 108, 44, '#F6F2E8', 'rx="22"') + T(150, 70, 13, 'PENGUIN', INK, { w: 700, a: 'middle', ls: .12 }) +
  T(150, 184, 17, ['THE QUIET', '安静的'][l], INK, { w: 700, a: 'middle', ls: l ? 0 : .14 }) + T(150, 208, 17, ['STREET', '街道'][l], INK, { w: 700, a: 'middle', ls: l ? 0 : .14 }) + R(132, 222, 36, 1.5, INK) + T(150, 242, 11, ['A. N. AUTHOR', '作者姓名'][l], INK, { a: 'middle', ls: l ? 0 : .16 }) + E(150, 318, 15, 22, INK) + E(150, 322, 8, 14, '#F6F2E8') +
  tag(150, 396, ['every word in capitals is letter-spaced', '每个全大写的词都加了字距'][l], { a: 'middle', size: 10 }));
const bible = l => { let s = R(20, 16, 300, 388, '#EFE6CF'); for (const x of [46, 176]) s += lines(x, 44, 108, 42, 7.6, 3.4, '#3A3028', 1); s += R(46, 44, 20, 18, RED) + R(176, 196, 14, 11, BLUE);
  return F.svg(340, 420, '#CFCABF', s + S('M46 36h108', PINK, 1.5) + tag(100, 30, ['a short line', '短短的一行'][l], { a: 'middle', size: 10 }) + S('M316 44v319', PINK, 1.5) + tag(322, 210, '42', { size: 12, tr: 'rotate(90 322 210)' }) + tag(170, 392, ['two narrow columns, not one wide one', '两个窄栏，而不是一个宽栏'][l], { a: 'middle', size: 11 })); };
const wiki = narrow => l => { const x = narrow ? 126 : 20, w = narrow ? 228 : 440; let s = R(0, 0, 480, 26, '#FFFFFF') + R(0, 26, 480, 1, GREY) + C(22, 13, 7, INK) + R(170, 7, 140, 12, '#E6E3DC', 'rx="3"') + (narrow ? lines(20, 50, 70, 8, 13, 4, GREY, .7) : '') + R(x, 46, narrow ? 150 : 220, 12, INK) + R(x, 66, w, 1, GREY);
  for (let p = 0; p < 3; p++) s += lines(x, 80 + p * 62, w, 5, 10, 3.6, '#5C5952', .5);
  return F.svg(480, 290, '#FFFFFF', s + S(`M${x} 262h${w}M${x} 257v10M${x + w} 257v10`, PINK, 1.5) + tag(x + w / 2, 280, (narrow ? ['a limited width: the eye finds the next line', '限制了宽度：眼睛找得到下一行'] : ['as wide as the window: very long lines', '和窗口一样宽：每一行都很长'])[l], { a: 'middle', size: 11 })); };
const rag = k => l => { const W = k === 'c' ? [200, 170, 214, 150, 196, 120, 180, 90] : k === 'j' ? [220, 220, 220, 220, 220, 220, 220, 130] : [208, 186, 220, 170, 212, 196, 178, 120]; let s = '';
  W.forEach((w, i) => { const y = 40 + i * 20; if (k === 'j' && i < 7) { let x = 40; const parts = [[52, 40, 60, 38], [30, 70, 44, 46], [64, 34, 50, 42], [40, 56, 36, 58], [58, 42, 62, 28], [36, 62, 40, 52], [50, 38, 66, 36]][i], gap = (220 - parts.reduce((a, b) => a + b)) / 3; parts.forEach(pw => { s += R(x, y, pw, 7, '#4A463E'); x += pw + gap; }); } else s += R(k === 'c' ? 150 - w / 2 : 40, y, w, 7, '#4A463E'); });
  return F.svg(300, 240, '#F6F2E8', s + (k === 'l' ? S('M40 28v176', PINK, 1.5) : k === 'j' ? S('M40 28v176M260 28v176', PINK, 1.5) : S('M150 28v176', PINK, 1, 'stroke-dasharray="4 4"')) + tag(150, 226, { l: ['Flush left: even word spaces, a soft right edge', '左对齐：词间距均匀，右边自然参差'], j: ['Justified: two straight edges, uneven word spaces', '两端对齐：两条直边，词间距不均匀'], c: ['Centred: every line starts somewhere else', '居中：每一行的起点都不同'] }[k][l], { a: 'middle', size: 11 })); };

/* ---------- 4 · typefaces ---------- */
LS.add({ id: 'type', pic: 'quiz_font', n: ['Typefaces', '字体'], sum: ['Know the four families by sight, and build a page from two typefaces at most.', '一眼认出四大类字体，一个页面最多用两种字体。'],
 items: [{ k: 'quiz', kind: 'font' }, { k: 'ab', pool: ['manyFonts'] }, { k: 'quiz', kind: 'font' }, { k: 'quiz', kind: 'font' }, { k: 'ab', pool: ['manyFonts'] }, { k: 'quiz', kind: 'font' }],
 plates: [
  pl('idea', 'idea', ['A typeface is a voice', '字体是一种声音'], [
    ['A typeface is one designed set of letters, such as Helvetica or Georgia. Every typeface has a tone, the way a voice has: formal, plain, technical, personal. The reader hears that tone before reading a word.', '一种字体是一整套经过设计的字符，例如Helvetica或Georgia。每种字体都有自己的语气，就像人的嗓音：正式、朴素、技术感、亲切。读者还没读到字，就先听到了这种语气。'],
    ['One or two voices make a conversation. Four make noise. Compare the two pages.', '一两种声音是对话，四种就成了噪音。比较这两个页面。']], { fig: { k: 'pair', q: F.ab('manyFonts', 4) } }),
  pl('families', 'how', ['Four families', '四大类字体'], [
    ['Thousands of typefaces sort into a few families. Learn four and you can describe almost anything you see.', '成千上万种字体可以归入少数几个大类。认识其中四类，就能描述你看到的几乎所有字体。'],
    ['Serif: the strokes end in small finishing strokes called serifs, and they change between thick and thin. In Chinese type this family is Songti. It feels traditional and bookish. Sans-serif: no serifs, strokes of almost even thickness. In Chinese this is Heiti. It feels plain and modern.', '衬线体：笔画末端有小的装饰笔画，叫作衬线，笔画有粗细变化。中文里这一类是宋体，感觉传统、有书卷气。无衬线体：没有衬线，笔画粗细几乎一致。中文里这一类是黑体，感觉朴素、现代。'],
    ['Monospace: every character has the same width, so an i takes as much room as an m. It comes from typewriters and is used for code. Script: letters that look written by hand, with a pen or a brush. In Chinese this is Kaiti. Use it for a few words only.', '等宽字体：每个字符宽度相同，所以i和m占的位置一样大。它来自打字机，现在用于代码。手写体：看起来像用笔或毛笔写出来的字。中文里这一类是楷体，只适合用在少数几个字上。'],
    ['A fifth name you will meet is the slab serif: a serif typeface whose serifs are thick blocks.', '你还会遇到第五个名字，粗衬线体：衬线像厚实方块的衬线字体。']],
    { fig: { k: 'flip', states: [{ n: ['Serif', '衬线体'], svg: famPic('serif') }, { n: ['Sans-serif', '无衬线体'], svg: famPic('sans') }, { n: ['Monospace', '等宽字体'], svg: famPic('mono') }, { n: ['Script', '手写体'], svg: famPic('script') }] } }),
  pl('few', 'how', ['Two at most', '最多两种'], [
    ['A typeface comes as a family of styles: regular, italic, bold and more. Designers call one style at one size a font. A whole family counts as one typeface, so bold and regular together are still one.', '一种字体通常是一个家族，包含常规体、斜体、粗体等样式。设计师把某一种样式在某一个字号下的形态叫作字型。整个家族算作一种字体，所以粗体和常规体放在一起，仍然只算一种。'],
    ['The working rule is two typefaces at most: often one for titles and one for text. Get variety from size and weight inside the family, not from more typefaces.', '实用的规则是最多两种字体：通常一种用于标题，一种用于正文。需要变化的时候，在家族内部改变字号和粗细，而不是再加字体。'],
    ['Add typefaces with the slider and watch the page lose its voice.', '用滑块增加字体，看着页面一点点失去自己的声音。']], { rule: 'fonts', fig: { k: 'toy', rule: 'fonts' } }),
  pl('pairing', 'how', ['Pairing: clearly different, or the same', '搭配：要么差别清楚，要么完全相同'], [
    ['Two typefaces work together when they are clearly different, such as a serif for the title and a sans-serif for the text. Two that are almost the same, such as two similar sans-serifs, look like a mistake. It is the near miss again, the same trap as in alignment and in sizes.', '两种字体在差别明显的时候才搭配得好，例如标题用衬线体、正文用无衬线体。两种几乎一样的字体，例如两种相似的无衬线体，看起来像是失误。这又是差一点的问题，和对齐、字号里的陷阱一样。'],
    ['When in doubt, use one family in two weights. It cannot clash.', '拿不准的时候，就用同一个家族的两种粗细。这样不会冲突。']], { fig: { k: 'flip', states: [{ n: ['Almost alike', '几乎一样'], svg: pairPic('near') }, { n: ['Clearly different', '差别清楚'], svg: pairPic('clear') }, { n: ['One family', '同一个家族'], svg: pairPic('one') }] } }),
  pl('why', 'why', WHY, [
    ['Every extra typeface is a new voice that the reader must place: is this a new kind of information, or only decoration? With one or two, a change of typeface means something. With five, it means nothing.', '每多一种字体，读者就要判断一个新的声音：这是另一类信息，还是只是装饰？只有一两种字体的时候，换字体是有含义的。有五种的时候，就什么含义也没有了。'],
    ['Few typefaces also make a page look like the work of one hand. That is why a brand usually keeps one typeface for decades.', '字体少，页面看起来也像出自一人之手。这就是为什么一个品牌往往几十年只用一种字体。'],
    ['Switch between the invitation with five typefaces and the same one with two.', '切换看看用了五种字体的请柬，以及只用两种的同一张请柬。']], { fig: { k: 'flip', states: [{ n: ['Five typefaces', '五种字体'], doc: F.job('invite', 'bad') }, { n: ['Two typefaces', '两种字体'], doc: F.job('invite', 'fix') }] } }),
  pl('johnston', 'real', ['One typeface for a whole city', '整座城市用一种字体'], [
    ['In 1913 Frank Pick, who ran publicity for London\'s Underground, asked the calligrapher Edward Johnston for a typeface that would make the railway\'s signs and posters belong together. It was introduced in 1916: a sans-serif built on the proportions of Roman capitals, with an O that is a true circle and a diamond for the dot of the i.', '1913年，负责伦敦地铁宣传的弗兰克·皮克请书法家爱德华·约翰斯顿设计一种字体，让铁路的标识和海报看起来属于同一个系统。这种字体在1916年启用：它是一种无衬线体，以罗马大写字母的比例为基础，O是一个正圆，i上面的点是一个菱形。'],
    ['More than a century later, in a revised form, it is still the typeface of the whole network. One voice across hundreds of stations is what makes it recognisable from across a street.', '一百多年以后，经过修订的版本仍然是整个地铁网络使用的字体。几百个车站只用一种声音，所以隔着一条街就能认出它。']], { src: ['After the Johnston typeface by Edward Johnston for London\'s Underground, introduced in 1916, and the roundel sign it is used on.', '参照爱德华·约翰斯顿为伦敦地铁设计的Johnston字体（1916年启用）以及使用这种字体的圆形标志绘制。'], fig: { k: 'svg', svg: johnston } }),
  pl('univers', 'real', ['One family, twenty-one styles', '一个家族，二十一种样式'], [
    ['When Adrian Frutiger designed Univers, released in 1957, he drew the whole family at once as a system: 21 styles, from light to heavy and from wide to narrow, all sharing the same letter shapes.', '阿德里安·弗鲁提格设计Univers（1957年发布）的时候，把整个家族当作一个系统一次画成：21种样式，从细到粗、从宽到窄，全部共用相同的字形。'],
    ['He gave them numbers and not names. The first digit is the weight and the second is the width. 55 is the regular style in the middle. A designer could now get all the variety a job needs without leaving one typeface.', '他给这些样式编号，而不是起名字。第一位数字表示粗细，第二位表示宽窄。55是位于中间的常规体。从此设计师不必离开这一种字体，就能得到一项工作需要的所有变化。']], { src: ['After the diagram of the 21 styles of Univers by Adrian Frutiger, released by the foundry Deberny & Peignot, Paris, 1957.', '参照阿德里安·弗鲁提格设计的Univers字体21种样式图表绘制。德贝尔尼与佩尼奥铸字厂，巴黎，1957年发布。'], fig: { k: 'svg', svg: univers } }),
  pl('miss', 'miss', MISS, [], { list: [
    ['A new typeface for every line, to make each one special. Nothing is special then.', '每一行换一种字体，想让每一行都特别。结果没有一行特别。'],
    ['Two typefaces that are almost the same.', '两种几乎一样的字体。'],
    ['A script or display typeface for a whole paragraph. They are made for a few words.', '整段文字都用手写体或标题字体。它们是为少数几个字设计的。'],
    ['Choosing by taste alone. A playful typeface on a legal notice says the wrong thing.', '只凭喜好选择。在法律告示上用俏皮的字体，语气就错了。']],
    fig: { k: 'flip', states: [{ n: ['Four typefaces', '四种字体'], doc: F.toy('fonts', 4), mark: 'fonts' }, { n: ['Five', '五种'], doc: F.toy('fonts', 5), mark: 'fonts' }, { n: ['Two', '两种'], doc: F.toy('fonts', 2) }] } }),
  pl('look', 'look', LOOK, [['The test shows single words and asks for the family, and shows pairs of pages where one uses too many typefaces.', '测验会出示单个词语，让你说出它属于哪一类字体；还会出示成对的页面，其中一个用了太多字体。']], { list: [
    ['Look at the ends of the strokes. Small finishing strokes mean serif. None means sans-serif.', '看笔画的末端。有小的装饰笔画是衬线体，没有就是无衬线体。'],
    ['Compare a narrow letter with a wide one. If i and m are equally wide, it is monospace.', '比较一个窄字母和一个宽字母。如果i和m一样宽，就是等宽字体。'],
    ['Does it look written with a pen or brush? Then it is script.', '看起来像用笔或毛笔写的吗？那就是手写体。'],
    ['On a page, count the typefaces. Bold and regular of one family count once. More than two is a flaw.', '在页面上数一数字体。同一个家族的粗体和常规体只算一种。超过两种就是问题。']], fig: { k: 'page', doc: F.job('invite', 'fix') } })
 ] });

/* ---------- 5 · letter-spacing ---------- */
LS.add({ id: 'letters', pic: 'kern', n: ['Letter-spacing', '字距'], sum: ['Space out capitals a little, leave lower case alone, and judge the gaps between letters by eye.', '大写字母稍微加宽字距，小写字母保持原样，字母之间的空隙凭眼睛判断。'],
 items: [{ k: 'ab', pool: ['stretch', 'capsTight'] }, { k: 'kern' }, { k: 'tune', rule: 'track' }, { k: 'find', pool: ['stretch', 'capsTight'] }, { k: 'kern' }, { k: 'ab', pool: ['stretch', 'capsTight'] }],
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
    ['A useful trick: look at three letters at a time, and ask whether the middle one stands in the middle.', '一个好用的办法：每次看三个字母，问一问中间那个是不是站在正中间。']], { fig: { k: 'flip', states: [{ n: ['By ruler', '按尺子'], svg: kernPic(0) }, { n: ['By eye', '按眼睛'], svg: kernPic(1) }] } }),
  pl('why', 'why', WHY, [
    ['Readers recognise familiar words as a whole. That depends on one thing: the gaps between words must be clearly larger than the gaps between letters. Stretch the letter-spacing of a sentence and the two kinds of gap become alike. The words dissolve into single letters, and reading slows to spelling.', '读者是把熟悉的词当作整体来认的。这取决于一件事：词与词之间的空隙必须明显大于字母之间的空隙。把一句话的字距拉宽，两种空隙就变得差不多。词散成一个个字母，阅读变成了拼读。'],
    ['The opposite mistake makes capitals crowd into a dark block that readers skip. A few hundredths of an em is the difference between a label that looks printed and one that looks typed in a hurry.', '相反的错误，是让大写字母挤成一块深色的砖，读者会直接跳过它。百分之几em的差别，决定了一个标签看起来是印出来的，还是匆忙打出来的。']], { fig: { k: 'flip', states: [{ n: ['As drawn', '保持原样'], svg: wordPic(0) }, { n: ['Spread out', '拉开字距'], svg: wordPic(1) }] } }),
  pl('transport', 'real', ['On road signs', '道路标识上'], [
    ['For Britain\'s first motorway, opened in 1958, Jock Kinneir and Margaret Calvert designed signs to be read at speed. They drew a new typeface, later named Transport, and used capitals with lower case and not capitals alone, which was the habit on older signs.', '英国第一条高速公路在1958年通车，约克·金尼尔和玛格丽特·卡尔弗特为它设计了要在高速行驶中读懂的标识。他们画了一种新字体，后来叫作Transport，并且使用首字母大写加小写的写法，而不是老式标识习惯用的全大写。'],
    ['Spacing was part of the design. Each letter sits on a tile of a fixed width, and sign makers place the tiles side by side. The gaps come out right on every sign in the country, whoever makes it.', '字距是设计的一部分。每个字母都放在一块固定宽度的字砖上，制作标识的人只要把字砖并排放好。不管是谁做的，全国每一块标识上的空隙都是对的。']], { src: ['After the British road sign system by Jock Kinneir and Margaret Calvert, 1957 to 1967, and its typeface Transport.', '参照约克·金尼尔和玛格丽特·卡尔弗特设计的英国道路标识系统（1957至1967年）及其字体Transport绘制。'], fig: { k: 'svg', svg: transport } }),
  pl('trajan', 'real', ['On a monument', '一座纪念碑上'], [
    ['The inscription at the base of Trajan\'s Column in Rome was cut in AD 113. It uses capitals only, since lower case did not exist yet. The letters stand well apart, and dots separate the words.', '罗马图拉真纪功柱基座上的铭文刻于公元113年。它只用大写字母，因为当时还没有小写字母。字母之间留有充分的空隙，词与词之间用圆点隔开。'],
    ['Its letters became the model for Western capitals, and it still shows how they want to be set: generously, with even white between them.', '这些字母成了西方大写字母的范本。它至今仍在示范大写字母应该怎样排：宽松一些，字母之间的空白均匀。']], { src: ['After the inscription on the base of Trajan\'s Column, Rome, AD 113.', '参照罗马图拉真纪功柱基座上的铭文（公元113年）绘制。'], fig: { k: 'svg', svg: trajan } }),
  pl('penguin', 'real', ['In a publisher\'s rule book', '一家出版社的规则手册里'], [
    ['In 1947 Jan Tschichold joined Penguin Books in England and found hundreds of titles set by many different printers, each in its own way. He wrote four pages of rules, the Penguin Composition Rules, and made every printer follow them.', '1947年，扬·奇肖尔德加入英国的企鹅出版社，发现几百种图书由许多不同的印刷厂排版，各有各的做法。他写了四页规则，也就是《企鹅排版规则》，并要求每一家印刷厂照做。'],
    ['One of the rules: words set in capitals must always be letter-spaced. Text in lower case must not be.', '其中一条是：用大写字母排的词必须加宽字距。小写字母排的文字则不可以。']], { src: ['After the Penguin Composition Rules by Jan Tschichold, 1947, and a Penguin cover of that period. The title and author are invented.', '参照扬·奇肖尔德1947年制定的《企鹅排版规则》和当时的企鹅图书封面绘制。书名和作者是虚构的。'], fig: { k: 'svg', svg: penguin } }),
  pl('miss', 'miss', MISS, [], { list: [
    ['Stretching lower-case text or Chinese text to fill a line or to look elegant.', '为了填满一行或者显得优雅，把小写英文或中文的字距拉宽。'],
    ['Capitals with no extra space, so the word becomes a dark block.', '全大写的词不加字距，变成一块深色的砖。'],
    ['Too much space: beyond 0.2 em even capitals fall apart.', '加得太多：超过0.2em，连大写字母也会散开。'],
    ['Trusting the default spacing in a large title. Check pairs with slanted or open sides.', '在大标题上直接相信默认字距。要检查侧边倾斜或敞开的字母组合。']],
    fig: { k: 'flip', states: [{ n: ['Crowded or drifting', '拥挤或散开'], doc: F.toy('track', [0, .2]), mark: 'track' }, { n: ['Far too wide', '宽得过头'], doc: F.toy('track', [.4, .4]), mark: 'track' }, { n: ['Right', '合适'], doc: F.toy('track', [.1, 0]) }] } }),
  pl('look', 'look', LOOK, [['The test shows pages with one spacing flaw, and asks you to space the letters of a word by hand.', '测验会出现带一处字距缺陷的页面，还会让你动手调整一个词里各个字母的间距。']], { list: [
    ['Find any line in capitals. Does it have a little air, between 0.04 and 0.2 em?', '找出全大写的行。它有没有一点透气的空隙，在0.04到0.2em之间？'],
    ['Look at the lower-case text and the Chinese text. Is any of it spread out? It should not be.', '看看小写英文和中文。有没有被拉开的？不应该有。'],
    ['When you space letters by hand, compare the white areas, not the distances. Squinting helps.', '动手调字距的时候，比较的是空白的面积，而不是距离。眯起眼睛会有帮助。'],
    ['Look at three letters at a time. Is the middle one in the middle?', '每次看三个字母。中间那个在正中间吗？']], fig: { k: 'svg', svg: kernPic(1) } })
 ] });

/* ---------- 6 · running text ---------- */
LS.add({ id: 'text', pic: 'set', n: ['Running text', '正文排版'], sum: ['Set paragraphs so that the eye never gets lost: lines of a comfortable length, with room between them.', '把段落排得让眼睛不会迷路：行的长度舒适，行与行之间留有空间。'],
 items: [{ k: 'ab', pool: ['longLine', 'shortLine', 'tightLead', 'looseLead'] }, { k: 'tune', rule: 'measure' }, { k: 'tune', rule: 'lead' }, { k: 'find', pool: ['longLine', 'shortLine', 'tightLead', 'looseLead'] }, { k: 'set' }, { k: 'ab', pool: ['longLine', 'shortLine', 'tightLead', 'looseLead'] }],
 plates: [
  pl('idea', 'idea', ['Text is read in jumps', '阅读是一跳一跳进行的'], [
    ['Text that is read for more than a few lines is called running text, or body text. The eye does not glide along it. It moves in small jumps, and at the end of each line it makes one long jump back to the start of the next.', '需要连续读上好几行的文字叫作正文。眼睛并不是沿着它滑行的，而是一小步一小步地跳，在每一行的末尾，再做一次长跳，回到下一行的开头。'],
    ['Good typesetting makes that long jump easy. Two numbers decide it: the length of the line, and the distance between lines.', '好的排版让这次长跳变得容易。决定它的是两个数：一行的长度，以及行与行之间的距离。']], { fig: { k: 'pair', q: F.ab('longLine', 3) } }),
  pl('measure', 'how', ['The measure: how long a line is', '行长：一行有多长'], [
    ['The length of a line is called the measure. It is counted in characters, not in units of distance, because what matters is how much the eye must take in.', '一行的长度叫作行长。它用字符数来计算，而不是用距离单位，因为重要的是眼睛一次要读进多少内容。'],
    ['In English a comfortable line has 45 to 75 characters, spaces included, and about 66 is often named as the ideal. In Chinese, each character carries more, so the range is 18 to 38 characters.', '英文里，舒适的一行有45到75个字符（包括空格），常被称为理想值的是66个左右。中文里每个字承载的信息更多，所以范围是18到38个字。'],
    ['To change the measure, change the width of the column or the size of the type. Drag the slider and count for yourself.', '改变行长的办法，是改变栏的宽度或者字号。拖动滑块，自己数一数。']], { rule: 'measure', fig: { k: 'toy', rule: 'measure' } }),
  pl('lead', 'how', ['Leading: the distance between lines', '行距：行与行之间的距离'], [
    ['The distance from one baseline to the next is called leading, after the strips of lead that printers once put between lines of metal type. On screens it is called line height, and it is given as a multiple of the type size.', '从一行的基线到下一行基线的距离叫作行距。它的英文名leading来自铅条：从前印刷工把铅条夹在一行行金属活字之间。在屏幕上它叫行高，用字号的倍数表示。'],
    ['Running text reads well between 1.35 and 1.75. Large titles need much less, 1.0 to 1.3, because large type already has large gaps. And a longer line needs more leading than a short one, since the jump back is longer.', '正文的行高在1.35到1.75之间读起来舒服。大标题需要的少得多，1.0到1.3就够了，因为大字本身的空隙已经很大。行越长，需要的行距也越大，因为跳回去的距离更长。']], { rule: 'lead', fig: { k: 'toy', rule: 'lead' } }),
  pl('rag', 'how', ['The edges of a paragraph', '段落的两条边'], [
    ['Flush left with a ragged right edge is the safest setting for running text. Every line starts in the same place, and the spaces between words stay even.', '左对齐、右边自然参差，是正文最稳妥的排法。每一行都从同一个位置开始，词与词之间的空隙保持均匀。'],
    ['Justified text has two straight edges. It gets them by stretching the spaces between words, and in a narrow column those spaces line up into white streaks called rivers. Centred text has no fixed starting point at all, so keep it for a few short lines.', '两端对齐的文字有两条直边。它靠拉伸词间距做到这一点，在窄栏里，这些空隙会连成一道道白色的纹路，叫作河流。居中的文字完全没有固定的起点，所以只用在几行短句上。']], { fig: { k: 'flip', states: [{ n: ['Flush left', '左对齐'], svg: rag('l') }, { n: ['Justified', '两端对齐'], svg: rag('j') }, { n: ['Centred', '居中'], svg: rag('c') }] } }),
  pl('why', 'why', WHY, [
    ['When a line is too long, the eye loses its place on the way back and starts the same line again, or skips one. When it is too short, the eye jumps back so often that sentences break into pieces. When lines are too close, the eye slips into the line above or below.', '一行太长，眼睛在往回跳的路上会迷失位置，重读同一行，或者跳过一行。一行太短，眼睛往回跳得太频繁，句子被切成碎片。行与行太近，眼睛会滑到上一行或下一行。'],
    ['Readers do not name any of this. They only feel that the text is tiring, and stop. Good running text is the kind nobody notices.', '读者不会说出其中任何一点。他们只觉得这段文字读着累，然后就不读了。好的正文排版，是没有人会注意到的那一种。'],
    ['Switch between the article as it arrived and the same article set properly.', '切换看看这篇文章的原稿，以及重新排好的同一篇文章。']], { fig: { k: 'flip', states: [{ n: ['Long lines, tight', '行太长，行距太紧'], doc: F.job('article', 'bad') }, { n: ['Set properly', '排好之后'], doc: F.job('article', 'fix') }] } }),
  pl('bible', 'real', ['In the first printed book', '第一本印刷书里'], [
    ['Around 1455 in Mainz, Johannes Gutenberg printed a Bible with movable metal type. Its pages are large, yet he did not run the text across them in one wide block. He set it in two narrow columns of 42 lines each, as the scribes before him had done.', '1455年前后，约翰内斯·古腾堡在美因茨用金属活字印出了一部《圣经》。书页很大，但他没有让文字横贯整页排成一个宽块，而是像之前的抄写员那样，排成两个窄栏，每栏42行。'],
    ['The reason is the measure. Two columns keep every line short enough for the eye to find its way back.', '原因就是行长。分成两栏，每一行都短到眼睛找得到回去的路。']], { src: ['After a page of the 42-line Bible printed by Johannes Gutenberg, Mainz, about 1455.', '参照约翰内斯·古腾堡印制的四十二行圣经（美因茨，约1455年）的一页绘制。'], fig: { k: 'svg', svg: bible } }),
  pl('wiki', 'real', ['On a very large website', '一个非常大的网站上'], [
    ['For most of its life, Wikipedia let its text run as wide as the browser window. On a large monitor a single line could hold far more than 150 characters.', '在很长的时间里，维基百科让文字和浏览器窗口一样宽。在大显示器上，一行可以远远超过150个字符。'],
    ['In January 2023 the English Wikipedia switched to a new default design, called Vector 2022. Its most visible change is a limit on the width of the text. The accessibility guidelines for the web give the same advice: no more than 80 characters per line, or 40 in Chinese, Japanese and Korean, and a line height of at least 1.5.', '2023年1月，英文维基百科换用了新的默认设计，叫作Vector 2022。最显眼的变化就是限制了文字的宽度。网页无障碍指南给出的建议也是如此：每行不超过80个字符，中文、日文和韩文不超过40个字，行高至少为1.5。']], { src: ['After the desktop design of Wikipedia before and after Vector 2022 (default on the English Wikipedia from January 2023). The limits are from the Web Content Accessibility Guidelines 2.0, 2008.', '参照维基百科桌面版在Vector 2022（2023年1月起成为英文维基百科的默认设计）前后的版面绘制。文中的限值出自《网页内容无障碍指南》2.0版，2008年。'], fig: { k: 'flip', states: [{ n: ['Before', '之前'], svg: wiki(0) }, { n: ['After', '之后'], svg: wiki(1) }] } }),
  pl('miss', 'miss', MISS, [], { list: [
    ['Small type across a wide page, to fit everything in. Use two columns, or cut.', '为了把内容全塞进去，在很宽的页面上用小字排满。应该分成两栏，或者删减内容。'],
    ['A very narrow column, such as text squeezed beside a picture, with three words per line.', '非常窄的栏，例如挤在图片旁边的文字，每行只有三个词。'],
    ['Lines packed tightly to save space. Tight text is skipped, so the space is wasted anyway.', '为了省地方把行排得很紧。太紧的文字会被跳过，省下的地方也就白省了。'],
    ['Lines so far apart that the paragraph stops looking like one thing.', '行与行离得太远，段落看起来不再是一个整体。'],
    ['Centring or justifying a long paragraph in a narrow column.', '在窄栏里把长段落居中或者两端对齐。']],
    fig: { k: 'flip', states: [{ n: ['Too long', '行太长'], doc: F.toy('measure', 500), mark: 'measure' }, { n: ['Too short', '行太短'], doc: F.toy('measure', 150), mark: 'measure' }, { n: ['Too tight', '行距太紧'], doc: F.toy('lead', 1.05), mark: 'lead' }, { n: ['Too loose', '行距太松'], doc: F.toy('lead', 2.4), mark: 'lead' }] } }),
  pl('look', 'look', LOOK, [['The test shows articles with one flaw, and asks you to set a paragraph yourself until it passes.', '测验会出现带一处缺陷的文章，还会让你自己动手排一段文字，直到合格为止。']], { list: [
    ['Count the characters in one full line. English: 45 to 75. Chinese: 18 to 38.', '数一数完整一行的字符数。英文45到75个，中文18到38个。'],
    ['Look at the space between lines. Does the text look like dark stripes, or like a solid block?', '看行与行之间的空隙。文字看起来像一条条深色的带子，还是像一整块？'],
    ['Line height for running text: 1.35 to 1.75. For titles: 1.0 to 1.3.', '正文的行高是1.35到1.75，标题是1.0到1.3。'],
    ['If a line is too long, you can narrow the column or enlarge the type. Both work.', '如果一行太长，可以收窄栏宽，也可以放大字号。两种办法都有效。']], fig: { k: 'page', doc: F.job('article', 'fix') } })
 ] });
})(globalThis);
