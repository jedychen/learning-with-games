/* Lessons 1 to 3: hierarchy, alignment, space and grouping. See lessons.js for the shape of a lesson. */
(function (root) {
'use strict';
const LS = root.LESSONS || require('./lessons.js'), F = LS.F, { INK, PAPER, RED, BLUE, YEL, GREY, PINK } = F, { R, C, E, P, S, T, tag, lines } = F;
const pl = (id, k, h, p, o) => ({ id, k, h, p: p || [], ...o });
const WHY = ['Why it matters', '为什么重要'], MISS = ['Common mistakes', '常见错误'], LOOK = ['What to look for', '测验前看这几点'];

/* ---------- schematics ---------- */
const nyt = l => { let s = R(98, 16, 104, 9, INK) + R(16, 32, 268, 1.5, INK) + R(16, 36, 268, .8, INK) + T(150, 72, 24, 'MEN WALK ON MOON', INK, { w: 800, f: 'serif', a: 'middle', len: 268 }) + R(40, 86, 220, 6, '#4A463E') + R(66, 98, 168, 6, '#4A463E') + R(16, 114, 268, .8, INK);
  for (let i = 0; i < 6; i++) { const x = 16 + i * 45.6, pic = i === 2 || i === 3; s += lines(x, pic ? 206 : 124, 40, pic ? 36 : 52, 5, 2, GREY); } s += R(107.2, 124, 85.6, 74, '#8F897D');
  return F.svg(300, 400, '#EFEBE0', s + [[70, '1'], [95, '2'], [150, '3']].map(([y, n]) => C(8, y - 4, 6.5, PINK) + T(8, y, 9, n, '#fff', { w: 700, a: 'middle' })).join('')); };
const kind = l => F.svg(300, 420, '#DAD6CC', C(64, 170, 196, '#1B1B1B') + C(64, 170, 118, '#34322E') + C(64, 170, 40, '#1B1B1B') + R(180, 20, 26, 150, '#1B1B1B', 'transform="rotate(24 193 95)"') +
  C(240, 322, 7, INK) + R(234, 330, 12, 22, INK, 'rx="3"') + R(232, 350, 5, 18, INK, 'transform="rotate(18 234 350)"') + R(243, 350, 5, 18, INK, 'transform="rotate(-18 245 350)"') + R(170, 388, 110, 7, INK) + R(170, 400, 70, 4, INK) +
  tag(70, 176, ['very large', '极大'][l], { c: '#fff', a: 'middle', size: 13 }) + tag(240, 306, ['very small', '极小'][l], { a: 'middle' }));
const ios = l => { const rows = [['Wi-Fi', 'Bluetooth', 'Sounds', 'Display', 'Battery', 'Privacy'], ['无线局域网', '蓝牙', '声音', '显示', '电池', '隐私']][l], cols = [BLUE, BLUE, RED, YEL, '#17703A', '#5C5952'];
  return F.svg(260, 400, '#E6E1D6', R(40, 10, 160, 380, '#FFFFFF', `rx="22" stroke="${INK}" stroke-width="3"`) + R(98, 20, 44, 6, INK, 'rx="3"') + T(56, 90, 30, ['Settings', '设置'][l], INK, { w: 800 }) + R(56, 104, 128, 18, '#E6E3DC', 'rx="6"') +
    rows.map((n, i) => R(56, 138 + i * 36, 18, 18, cols[i], 'rx="4"') + T(84, 152 + i * 36, 15, n, INK) + R(56, 164 + i * 36, 128, .8, '#D6D0C3')).join('') + S('M204 80h18', PINK, 1.5) + tag(226, 84, '34') + S('M204 147h18', PINK, 1.5) + tag(226, 151, '17')); };
const neue = l => F.svg(360, 264, '#E6E1D6', R(20, 16, 150, 216, '#F6F2E8') + R(190, 16, 150, 216, '#F6F2E8') +
  [[90, 60, 10], [56, 78, 5], [110, 104, 5], [70, 116, 5]].map(([w, y, th]) => R(95 - w / 2, y, w, th, INK)).join('') + C(95, 150, 9, 'none', `stroke="${INK}" stroke-width="2"`) + R(60, 196, 70, 4, INK) + S('M95 24v200', PINK, 1, 'stroke-dasharray="4 4"') +
  R(214, 40, 34, 34, RED) + [[96, 92, 10], [60, 110, 5], [84, 136, 5], [84, 146, 5], [50, 156, 5], [70, 196, 4]].map(([w, y, th]) => R(214, y, w, th, INK)).join('') + S('M214 24v200', PINK, 1.5) +
  tag(95, 250, ['Centred: an axis in the middle', '居中：轴线在中间'][l], { a: 'middle', size: 10 }) + tag(265, 250, ['Asymmetric: one strong edge', '不对称：一条有力的边线'][l], { a: 'middle', size: 10 }));
const search = l => { let s = R(24, 18, 190, 24, '#FFFFFF', `rx="12" stroke="${GREY}" stroke-width="1.5"`) + C(200, 30, 5, 'none', `stroke="${INK}" stroke-width="2"`);
  for (let i = 0; i < 5; i++) { const y = 66 + i * 64; s += R(24, y, 86, 4, GREY) + R(24, y + 10, [176, 150, 196, 132, 168][i], 8, BLUE) + R(24, y + 26, 236, 4, '#7A766C') + R(24, y + 35, [190, 160, 214, 120, 200][i], 4, '#7A766C'); }
  return F.svg(300, 400, '#FFFFFF', s + S('M24 10v380', PINK, 1.5) + tag(32, 392, ['one edge for everything', '所有内容共用一条边'][l], { size: 10 })); };
const over = l => F.svg(360, 250, PAPER, S('M16 56h328M16 176h328', PINK, 1.2) + R(56, 56, 26, 120, INK) + R(124, 56, 26, 120, INK) + R(56, 103, 94, 24, INK) +
  E(254, 116, 66, 67, INK) + E(254, 116, 40, 43, PAPER) + tag(103, 204, ['flat: stops on the line', '平的字母：停在线上'][l], { a: 'middle', size: 10 }) + tag(254, 204, ['round: goes a little past it', '圆的字母：略微越过线'][l], { a: 'middle', size: 10 }));
const bars = mode => l => { const W = [150, 110, 170, 90, 130], x = (w, i) => mode === 'l' || (mode === 'mix' && i) ? 34 : mode === 'r' ? 206 - w : 120 - w / 2, gx = mode === 'l' ? 34 : mode === 'r' ? 206 : 120;
  return F.svg(240, 300, '#F6F2E8', W.map((w, i) => R(x(w, i), 56 + i * 38, w, i ? 12 : 22, i ? '#4A463E' : INK)).join('') + S(`M${gx} 24v252`, PINK, 1.2, mode === 'c' || mode === 'mix' ? 'stroke-dasharray="4 4"' : '') + (mode === 'mix' ? S('M34 24v252', PINK, 1.2) : '')); };
const tri = opt => l => { const dx = opt ? 12 : 0; return F.svg(300, 300, PAPER, C(150, 150, 104, INK) + P(`M${114 + dx} 111L${186 + dx} 150L${114 + dx} 189Z`, '#FFFFFF') + S('M150 34v232M34 150h232', PINK, 1, 'stroke-dasharray="4 4"') + C(opt ? 150 : 138, 150, 5, BLUE, 'stroke="#fff" stroke-width="2"') +
  tag(150, 290, (opt ? ['Balance point on the centre', '重心落在圆心上'] : ['Box on the centre: looks too far left', '外框居中：看起来偏左'])[l], { a: 'middle', size: 11 })); };
const gaps = even => l => { const ys = even ? [34, 92, 150, 208] : [34, 76, 166, 208]; let s = ys.map(y => R(60, y, 180, 30, INK)).join('');
  for (let i = 1; i < 4; i++) { const a = ys[i - 1] + 30, b = ys[i]; s += S(`M252 ${a}V${b}M247 ${a}h10M247 ${b}h10`, PINK, 1.5) + tag(262, (a + b) / 2 + 4, String(b - a)); }
  return F.svg(300, 272, '#F6F2E8', s + (even ? '' : S('M48 28v84M48 160v84', BLUE, 3))); };
const small = l => F.svg(300, 400, '#FFFFFF', R(.75, .75, 298.5, 398.5, 'none', `stroke="${GREY}" stroke-width="1.5"`) + E(72, 94, 17, 7, '#3A3A3A') + E(70, 87, 9, 6, '#3A3A3A') + C(62, 100, 3.4, INK) + C(82, 100, 3.4, INK) +
  T(150, 302, 15, 'Think small.', INK, { w: 700, a: 'middle' }) + lines(36, 318, 70, 9, 6, 2) + lines(115, 318, 70, 9, 6, 2) + lines(194, 318, 70, 9, 6, 2, GREY, .4) + tag(150, 196, ['empty on purpose', '有意留出的空白'][l], { a: 'middle' }));
const keys = l => { const k = (x, y, w = 15, f = '#FFFFFF') => R(x, y, w, 15, f, `rx="2" stroke="#8D877B" stroke-width="1"`); let s = R(10, 34, 450, 146, '#E4E0D6', 'rx="8" stroke="#8D877B" stroke-width="1.5"') + k(22, 46);
  [60, 143, 226].forEach((x0, g) => { for (let i = 0; i < 4; i++) s += k(x0 + i * 19, 46, 15, BLUE); s += S(`M${x0} 68h72`, PINK, 1.5) + tag(x0 + 36, 30, ['F1 to F4', 'F5 to F8', 'F9 to F12'][g], { a: 'middle', size: 10 }); });
  for (let i = 0; i < 3; i++) s += k(312 + i * 19, 46);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 15; i++) s += k(22 + i * 19, 78 + r * 19); s += k(22, 154) + k(41, 154) + k(60, 154) + k(79, 154, 148) + k(231, 154) + k(250, 154) + k(269, 154) + k(288, 154);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) s += k(312 + i * 19, 78 + r * 19); s += k(331, 135) + k(312, 154) + k(331, 154) + k(350, 154);
  for (let r = 0; r < 5; r++) for (let i = 0; i < 4; i++) s += k(380 + i * 19, 78 + r * 19);
  return F.svg(470, 214, '#CFCABF', s + tag(235, 202, ['a gap after every fourth key makes three groups', '每四个键之后留一个空隙，分成三组'][l], { a: 'middle', size: 11 })); };
const canon = l => F.svg(380, 300, '#CFCABF', R(10, 15, 180, 270, '#F6F2E8') + R(190, 15, 180, 270, '#F6F2E8') + S('M190 15v270', '#8D877B', 1) + R(50, 45, 120, 180, 'none', `stroke="${PINK}" stroke-width="1"`) + R(210, 45, 120, 180, 'none', `stroke="${PINK}" stroke-width="1"`) +
  lines(50, 49, 120, 25, 7.1, 2.6, '#6E695F') + lines(210, 49, 120, 25, 7.1, 2.6, '#6E695F') + tag(200, 140, '2', { a: 'middle', size: 14 }) + tag(270, 36, '3', { a: 'middle', size: 14 }) + tag(350, 140, '4', { a: 'middle', size: 14 }) + tag(270, 262, '6', { a: 'middle', size: 14 }) +
  tag(180, 140, '2', { a: 'middle', size: 14 }) + tag(110, 36, '3', { a: 'middle', size: 14 }) + tag(30, 140, '4', { a: 'middle', size: 14 }) + tag(110, 262, '6', { a: 'middle', size: 14 }));

/* ---------- 1 · hierarchy ---------- */
LS.add({ id: 'hier', pic: 'ab', n: ['Hierarchy', '主次'], sum: ['Decide what is read first, second and third, and make the difference bold.', '决定读者先看什么、再看什么，并把差别做得足够明显。'],
 items: [{ k: 'ab', pool: ['weakHier', 'nearSizes'] }, { k: 'find', pool: ['weakHier', 'nearSizes'] }, { k: 'tune', rule: 'hier' }, { k: 'ab', pool: ['weakHier', 'nearSizes'] }, { k: 'find', pool: ['weakHier', 'nearSizes'] }, { k: 'ab', pool: ['weakHier', 'nearSizes'] }],
 plates: [
  pl('idea', 'idea', ['One thing first', '先让一样东西最突出'], [
    ['Hierarchy is the order in which a page is read. You set that order by making one thing clearly the largest, a few things medium, and the rest small.', '主次就是页面被阅读的顺序。这个顺序由你来定：让一样东西明显最大，少数几样居中，其余的都小。'],
    ['The two pages here say exactly the same words. Only one of them tells you where to start.', '这里的两个页面文字完全相同，只有一个告诉你该从哪里读起。']], { fig: { k: 'pair', q: F.ab('weakHier', 5) } }),
  pl('first', 'how', ['How big is big enough', '多大才算够大'], [
    ['The place the eye lands first is called the focal point. Size is the strongest way to make one. Weight (bold against regular) and colour can help it.', '视线最先落到的地方叫作视觉焦点。字号是制造焦点最有力的手段，粗细（粗体对常规体）和颜色可以帮忙。'],
    ['A timid step does not work. A title that is 10% larger looks like a mistake, not a decision. A useful minimum is 1.5 times the next size, and only one element may use the largest size.', '差别太小是没有用的。标题只大10%，看起来像失误，不像决定。一个好用的下限是第二大字号的1.5倍，而且最大字号只给一个元素用。'],
    ['Drag the slider and watch for the moment the title takes over the page.', '拖动滑块，留意标题在哪一刻开始主导页面。']], { rule: 'hier', fig: { k: 'toy', rule: 'hier' } }),
  pl('steps', 'how', ['A short ladder of sizes', '一把短短的字号梯子'], [
    ['Each size stands for one level of importance, so sizes work like the rungs of a ladder. Designers call the whole ladder a type scale. Three or four rungs serve almost any page: title, subtitle, text, small print.', '每一种字号代表一个重要程度，所以字号就像梯子的横档。设计师把整把梯子叫作字号阶梯。三到四级几乎够所有页面使用：标题、副标题、正文、小字。'],
    ['The rungs must be far enough apart to be seen. Sizes 15 and 14 together look like one size set carelessly. Keep each size at least 15% above the next one down, and stop at four.', '每一级之间要拉开到看得出来。15号和14号放在一起，像是同一种字号没有排整齐。每一级至少比下一级大15%，总数不超过4种。']], { rule: 'levels', fig: { k: 'toy', rule: 'levels' } }),
  pl('why', 'why', WHY, [
    ['A reader gives a poster or a screen about two seconds before deciding to stay or leave. In that time the eye looks for the biggest, darkest thing. If everything is equal the eye finds nothing, and the sorting that the designer skipped is left to the reader.', '读者只给一张海报或一个屏幕大约两秒钟，然后决定留下还是离开。这两秒里，眼睛在找最大、最深的东西。如果所有内容都一样重，眼睛什么也找不到，本该由设计师完成的分拣就落到了读者身上。'],
    ['With a clear order the same words become faster to use. The title says what this is, the second level says when and where, and the small print waits for those who want it.', '主次清楚以后，同样的文字用起来更快。标题说明这是什么，第二层说明时间和地点，小字留给想细看的人。'],
    ['Switch between the two versions, then squint. A page with hierarchy keeps its order even when it is blurred.', '在两个版本之间切换，然后眯眼看。有主次的页面即使模糊了，顺序也还在。']], { fig: { k: 'flip', squint: true, states: [{ n: ['Everything equal', '全都一样大'], doc: F.job('flyer', 'bad') }, { n: ['A clear order', '主次清楚'], doc: F.job('flyer', 'fix') }] } }),
  pl('nyt', 'real', ['On a front page', '报纸头版上'], [
    ['On the morning after the first Moon landing, The New York Times set the words MEN WALK ON MOON in one line across the full width of the page, far larger than anything else on it. Below came a smaller second headline, and then the columns of text.', '人类第一次登月后的那个早晨，《纽约时报》把“MEN WALK ON MOON”（人类在月球上行走）排成一行，横贯整个版面，比版面上其他任何文字都大得多。下面是小一号的副题，然后才是一栏栏正文。'],
    ['Three levels, each far from the next. Someone walking past a news stand got the whole story from level 1 alone.', '三个层级，彼此拉得很开。路过报摊的人只看第一层，就知道发生了什么。']], { src: ['After the front page of The New York Times, 21 July 1969.', '参照《纽约时报》1969年7月21日的头版绘制。'], fig: { k: 'svg', svg: nyt } }),
  pl('kind', 'real', ['On a poster', '海报上'], [
    ['Hierarchy is not only for type. In this road safety poster a motorcycle fills most of the sheet, and a running child is tiny beside it.', '主次不只属于文字。这张交通安全海报里，一辆摩托车占了大半张纸，旁边奔跑的孩子非常小。'],
    ['The jump in scale is the message. You feel the danger before you read a word, and the short line of text only has to confirm it.', '大小的悬殊就是信息本身。还没读到一个字，你已经感到了危险，那行短短的文字只需要确认这一点。']], { src: ['After Josef Müller-Brockmann, road safety poster "Schützt das Kind!" (Protect the child), Switzerland, 1953.', '参照约瑟夫·米勒-布罗克曼的交通安全海报《保护儿童》（瑞士，1953年）绘制。'], fig: { k: 'svg', svg: kind } }),
  pl('ios', 'real', ['On a phone', '手机屏幕上'], [
    ['Since iOS 11, many iPhone screens open with a large title of 34 points above text of 17 points. That is exactly 2 times, well past the minimum of 1.5.', '从iOS 11开始，许多iPhone界面以34点的大标题开头，下面的文字是17点。两者正好相差2倍，远远超过1.5倍的下限。'],
    ['The title tells you which screen you are on before you read the list. When you scroll, it shrinks, because by then you already know.', '还没读列表，标题已经告诉你这是哪个界面。向下滚动时它会缩小，因为那时你已经知道了。']], { src: ['After the large titles of iOS 11 (Apple, 2017).', '参照iOS 11（苹果公司，2017年）的大标题界面绘制。'], fig: { k: 'svg', svg: ios } }),
  pl('miss', 'miss', MISS, [], { list: [
    ['Everything is emphasised. If three things are large and bold, none of them is first.', '处处都强调。三样东西都又大又粗，就没有哪一样排在第一。'],
    ['The step is timid: 16 against 14. Make it 28 against 14, or make them equal.', '差别太小：16号配14号。要么改成28号配14号，要么干脆一样大。'],
    ['Too many sizes. Six sizes on one flyer are six levels, and nobody can hold six.', '字号太多。一张传单上六种字号就是六个层级，没有人记得住六层。'],
    ['The largest thing is the wrong thing: the word Welcome, and not the name of the event.', '最大的东西选错了：把“欢迎”做得最大，而不是活动的名称。']],
    fig: { k: 'flip', states: [{ n: ['A timid step', '差别太小'], doc: F.toy('hier', 20), mark: 'hier' }, { n: ['Six sizes', '六种字号'], doc: F.toy('levels', 6), mark: 'levels' }, { n: ['Put right', '改好之后'], doc: F.toy('hier', 40) }] } }),
  pl('look', 'look', LOOK, [['The test shows the same page twice, or one page with a single flaw. Find where the order is unclear, and name what is wrong.', '测验里，同一个页面会出现两次，或者出现一个只有一处缺陷的页面。找出主次不清的地方，并说出问题所在。']], { list: [
    ['Squint. What is the first thing you still see? There should be exactly one.', '眯起眼睛。还能看见的第一样东西是什么？应该正好只有一样。'],
    ['Compare the two largest sizes. Is the larger at least 1.5 times the other?', '比较最大的两个字号。大的那个至少是另一个的1.5倍吗？'],
    ['Count the sizes. More than four, or two that are nearly equal, is a flaw.', '数一数字号。超过四种，或者有两种几乎一样大，就是问题。']], fig: { k: 'page', doc: F.job('flyer', 'fix') } })
 ] });

/* ---------- 2 · alignment ---------- */
LS.add({ id: 'align', pic: 'eye', n: ['Alignment', '对齐'], sum: ['Hang everything on a few shared lines, and trust your eye when a shape is not a box.', '把所有内容挂在少数几条共用的线上；遇到不是方块的形状，要相信眼睛。'],
 items: [{ k: 'ab', pool: ['misalign'] }, { k: 'eye', task: 'align' }, { k: 'find', pool: ['misalign'] }, { k: 'eye', task: 'centre' }, { k: 'tune', rule: 'edges' }, { k: 'eye', task: 'optical' }],
 plates: [
  pl('idea', 'idea', ['Everything shares a line', '每样东西都和别的共用一条线'], [
    ['Alignment means that nothing is placed at random. Each element lines up with another one: by its left edge, its right edge or its centre.', '对齐的意思是，没有一样东西是随手摆放的。每个元素都和另一个元素对齐：按左边缘、右边缘或者中心。'],
    ['On the weak page each line of text starts in a slightly different place. Nothing is far off, and that is exactly what makes it look careless.', '在较差的页面上，每一行文字的起点都稍有不同。偏得都不多，而正是这一点让它显得马虎。']], { fig: { k: 'pair', q: F.ab('misalign', 3) } }),
  pl('edge', 'how', ['Few lines, and no near misses', '线要少，而且不能差一点'], [
    ['An edge that several elements share becomes an invisible line, and the eye follows it down the page. Text hung on one left edge is called flush left. Its right side stays uneven, which is called ragged right.', '几个元素共用的边缘会变成一条看不见的线，眼睛顺着它往下读。挂在同一条左边线上的文字叫作左对齐，它的右边保持自然参差。'],
    ['Two habits make alignment work. Use few lines: three at most on a small page. And avoid the near miss. Two edges that are 5 or 10 units apart look like an accident, so line them up exactly or move them clearly apart, by more than 12 units in this game.', '有两个习惯让对齐起作用。线要少：小页面上最多三条。还要避免差一点对齐。两条边相差5到10个单位，看起来像是失误，所以要么完全对齐，要么明显错开，在这个游戏里是相差12个单位以上。']], { rule: 'edges', fig: { k: 'toy', rule: 'edges' } }),
  pl('kinds', 'how', ['Left, centre, right', '左对齐、居中、右对齐'], [
    ['Flush left gives the eye the same starting point for every line, so it suits anything longer than a few words. Centred text has no edge at all, only an axis. It looks calm and formal, and it works for a few short lines such as an invitation. Flush right is rare, and useful for small notes that sit against a right edge.', '左对齐让每一行都从同一个位置开始，所以适合任何超过几个词的文字。居中的文字没有边线，只有一条轴线。它显得平静而正式，适合请柬这类只有几行短句的页面。右对齐很少用，适合靠在右边线上的小段说明。'],
    ['Mixing them is where pages fall apart. A centred title above flush-left text gives the page two skeletons at once.', '把它们混在一起，页面就容易散架。居中的标题配上左对齐的正文，等于让页面同时有两副骨架。']], { fig: { k: 'flip', states: [{ n: ['Flush left', '左对齐'], svg: bars('l') }, { n: ['Centred', '居中'], svg: bars('c') }, { n: ['Flush right', '右对齐'], svg: bars('r') }, { n: ['Mixed', '混用'], svg: bars('mix') }] } }),
  pl('optical', 'how', ['When the ruler is wrong', '尺子出错的时候'], [
    ['A ruler aligns boxes. Eyes align weight. A triangle placed by the middle of its box looks pushed towards its flat side, because most of its area is there. Its balance point sits one third in from the flat side, and that is the point to centre. Every play button is nudged this way.', '尺子对齐的是外框，眼睛对齐的是分量。三角形如果按外框居中，看起来会偏向平的那一边，因为它的大部分面积在那里。它的重心在距离平边三分之一的位置，要居中的是这个点。每一个播放按钮都这样挪过。'],
    ['This is optical alignment: place things where they look right, and know the reason. The same thinking puts a title slightly above the middle of a page, because the exact middle looks low.', '这就是视觉对齐：把东西放在看起来正确的位置，并且知道原因。同样的道理，标题通常放在页面中线略偏上的地方，因为正中间看起来会偏低。']], { fig: { k: 'flip', states: [{ n: ['Centred by the box', '按外框居中'], svg: tri(0) }, { n: ['Centred by eye', '按视觉居中'], svg: tri(1) }] } }),
  pl('why', 'why', WHY, [
    ['Readers notice misalignment before they can say what is wrong. A page whose edges nearly agree looks home-made, and the doubt spreads to the content: if nobody checked the edges, did anybody check the facts?', '读者还说不出哪里不对，就已经察觉到没有对齐。边缘差一点对齐的页面像是随手做的，这种怀疑还会蔓延到内容上：如果没有人检查过边缘，有人核对过事实吗？'],
    ['Shared lines also do practical work. They show the eye where the next line starts, they tie separate blocks into one design, and they let you add or remove an element without starting again.', '共用的线还有实际的用处。它们告诉眼睛下一行从哪里开始，把分散的内容块连成一个整体，还能让你增删元素时不必重新设计。'],
    ['Switch between the client version of this card and the same card hung on three lines.', '切换看看这张名片的原稿，以及挂在三条线上的同一张名片。']], { fig: { k: 'flip', states: [{ n: ['Six starting points', '六个起点'], doc: F.job('card', 'bad') }, { n: ['Three lines', '三条线'], doc: F.job('card', 'fix') }] } }),
  pl('neue', 'real', ['In a book that changed the habit', '一本改变了习惯的书'], [
    ['Until the 1920s most printed pages were centred, like a title page or an inscription. In 1928 the young typographer Jan Tschichold argued for the opposite: asymmetric pages, with text set flush left along one strong edge.', '直到20世纪20年代，大多数印刷页面都是居中的，就像书名页或碑文。1928年，年轻的字体排印师扬·奇肖尔德提出了相反的主张：采用不对称的版面，文字沿一条有力的边线左对齐。'],
    ['His reason was practical. A centred layout fixes the shape first and pours the words into it. A flush-left layout lets the words decide where each line ends.', '他的理由很实际。居中的版面先定下形状，再把文字倒进去。左对齐的版面让文字自己决定每一行在哪里结束。']], { src: ['After the argument of Jan Tschichold, Die neue Typographie (The New Typography), Berlin, 1928.', '参照扬·奇肖尔德《新字体排印》（柏林，1928年）的主张绘制。'], fig: { k: 'svg', svg: neue } }),
  pl('search', 'real', ['On a page of results', '搜索结果页上'], [
    ['A page of search results is read at speed by a very large number of people. Every title, address and summary starts on the same left edge, so the eye can run straight down the page and stop only where something looks useful.', '搜索结果页被极多的人飞快地浏览。每一个标题、网址和摘要都从同一条左边线开始，所以眼睛可以沿着页面一路向下，只在看起来有用的地方停下。'],
    ['One line, repeated without exception. That is almost all the layout there is, and it is enough.', '同一条线，毫无例外地重复。版面几乎只有这一点，而这已经足够。']], { src: ['After a search results page such as Google (from 1998).', '参照搜索结果页面绘制，例如谷歌（1998年起）。'], fig: { k: 'svg', svg: search } }),
  pl('over', 'real', ['Inside every letter', '每一个字母里'], [
    ['Type designers have always aligned by eye. A round letter such as O is drawn slightly taller than a flat letter such as H, and it dips a little below the baseline. If both were exactly the same height, the O would look smaller.', '字体设计师一直是凭眼睛对齐的。像O这样的圆形字母，画得比H这样的平顶字母略高一点，底部也略低于基线。如果两者高度完全相同，O看起来反而会小一些。'],
    ['The amount is small, about 1 to 3% of the letter height, and nobody notices it. They would notice if it were missing.', '这个量很小，大约是字母高度的1%到3%，没有人会注意到它。但如果没有它，人们就会发觉。']], { src: ['After the overshoot in Helvetica (1957) and almost every other typeface. The difference is drawn larger than it is.', '参照Helvetica（1957年）以及几乎所有字体中都有的这种处理绘制。图中把差别画大了。'], fig: { k: 'svg', svg: over } }),
  pl('miss', 'miss', MISS, [], { list: [
    ['Almost aligned: two edges a few units apart. This is the mistake readers feel most.', '差一点对齐：两条边只相差几个单位。这是读者感受最强烈的错误。'],
    ['Too many lines: every block starts on an edge of its own.', '线太多：每个内容块都从自己的一条边开始。'],
    ['A centred title over flush-left text, so the page has two skeletons.', '居中的标题配左对齐的正文，页面有了两副骨架。'],
    ['Letting the software centre a triangle, an arrow or any shape with one heavy side.', '让软件去居中三角形、箭头或者任何一边较重的形状。']],
    fig: { k: 'flip', states: [{ n: ['Almost: 7 apart', '差一点：相差7'], doc: F.toy('edges', 7), mark: 'edges' }, { n: ['Exactly aligned', '完全对齐'], doc: F.toy('edges', 0) }, { n: ['Clearly apart: 24', '明显错开：相差24'], doc: F.toy('edges', 24) }] } }),
  pl('look', 'look', LOOK, [['The test mixes pages that have one flaw with tasks you do by hand: line up blocks, and centre a shape by eye.', '测验里既有带一处缺陷的页面，也有需要动手完成的任务：把色块对齐，以及凭眼睛把形状居中。']], { list: [
    ['Run your eye down the left side of the text. Does every line start in the same place?', '让视线沿着文字的左侧往下走。每一行都从同一个位置开始吗？'],
    ['Count the lines that text hangs on. More than three is a flaw.', '数一数文字挂在几条线上。超过三条就是问题。'],
    ['Look for the near miss: two edges that are close but not equal.', '找一找差一点对齐的地方：两条边很近，却不相等。'],
    ['For a triangle or a dot in a frame, compare the empty space on each side, not the numbers.', '对于框里的三角形或圆点，比较的是它四周的空白，而不是数值。']], fig: { k: 'page', doc: F.job('card', 'fix') } })
 ] });

/* ---------- 3 · space and grouping ---------- */
LS.add({ id: 'space', pic: 'find', n: ['Space and grouping', '留白与分组'], sum: ['Space is information: near things belong together, and margins keep a page from falling off its edge.', '空间也是信息：靠得近的内容属于一组，页边距让页面不至于贴到边上。'],
 items: [{ k: 'ab', pool: ['farApart', 'cramped'] }, { k: 'eye', task: 'gaps' }, { k: 'tune', rule: 'prox' }, { k: 'ab', pool: ['farApart', 'cramped'] }, { k: 'tune', rule: 'margin' }, { k: 'eye', task: 'gaps' }],
 plates: [
  pl('idea', 'idea', ['Near means together', '靠得近就是一组'], [
    ['Readers assume that things placed close together belong together. So the gaps on a page are not what is left over. They are the walls and doors that show how it is built.', '读者默认靠得近的内容属于一组。所以页面上的间距不是剩下来的边角料，而是显示页面结构的墙和门。'],
    ['On the weak page every gap is the same, and the eye cannot tell which lines form a group.', '在较差的页面上，所有间距都一样，眼睛分不出哪几行是一组。']], { fig: { k: 'pair', q: F.ab('farApart', 2) } }),
  pl('group', 'how', ['Small gaps inside, large gaps between', '组内间距小，组间间距大'], [
    ['This is the principle of proximity. It comes from Gestalt psychology: in 1923 Max Wertheimer described how the eye gathers nearby things into one figure before any thinking happens.', '这就是亲密性原则。它来自格式塔心理学：1923年，马克斯·韦特海默描述了眼睛如何在思考之前，就把相邻的东西归成一个整体。'],
    ['To use it, decide what the groups are. Then give each group one small gap inside and a clearly larger gap around it. In this game the gaps inside a group are at most 60% of the smallest gap between groups. A heading must sit closer to its own text than to the text above it.', '使用它的方法是，先决定有哪几组，然后让每一组内部用一个小间距，四周用明显更大的间距。在这个游戏里，组内间距不超过最小组间间距的60%。小标题必须离它自己的文字更近，而不是离上面的文字更近。']], { rule: 'prox', fig: { k: 'toy', rule: 'prox' } }),
  pl('gaps', 'how', ['Equal gaps make a row', '间距相等才成一排'], [
    ['The same rule works in reverse. A row of equal things, such as the items of a list or a set of buttons, needs equal gaps. If one gap is larger, the row breaks into two groups that you never intended.', '同一条规则反过来也成立。一排同等的东西，例如列表里的条目或一组按钮，需要相等的间距。只要有一个间距偏大，这一排就会分成你并不想要的两组。'],
    ['Designers call a repeated distance a rhythm. A trained eye catches a gap that is off by 2 units in 30. The spacing task in the test trains exactly that.', '设计师把重复出现的距离叫作节奏。训练过的眼睛能看出30个单位里偏差2个单位的间距。测验里的间距任务练的正是这一点。']], { fig: { k: 'flip', states: [{ n: ['Equal gaps: one row', '间距相等：一排'], svg: gaps(1) }, { n: ['One larger gap: two groups', '一个间距偏大：两组'], svg: gaps(0) }] } }),
  pl('margin', 'how', ['A frame made of nothing', '空白构成的边框'], [
    ['A margin is the empty band between the content and the edge of the page. It frames the content, gives thumbs a place to hold, and separates your page from whatever lies next to it.', '页边距是内容和页面边缘之间的那一圈空白。它为内容加上边框，给拇指留出拿的地方，也把你的页面和旁边的东西隔开。'],
    ['Text that runs to the edge looks as if it is falling off. A safe minimum is 7% of the short side: 25 units on a poster that is 360 wide. Generous margins are the cheapest way to make a page look cared for.', '排到边缘的文字，看起来像要掉出去。稳妥的下限是短边的7%：在宽360的海报上是25个单位。留足页边距，是让页面显得用心的最省事的办法。']], { rule: 'margin', fig: { k: 'toy', rule: 'margin' } }),
  pl('white', 'how', ['Empty space is a material', '留白是一种材料'], [
    ['The empty parts of a page are called white space, or negative space, whatever colour they are. The space inside groups and between lines is micro space. The large empty areas around the groups are macro space.', '页面上空着的部分叫作留白，也叫负空间，不管它是什么颜色。组内和行间的空间是微观留白，各组周围大片的空白是宏观留白。'],
    ['Macro space is what makes something important. A title alone in an empty area is read first, even when it is small. Filling every corner throws that tool away.', '宏观留白能让一样东西显得重要。标题独自待在一片空白里，即使字很小，也会被最先读到。把每个角落都填满，等于扔掉了这件工具。']], { fig: { k: 'flip', states: [{ n: ['As the client brought it', '客户带来的原稿'], doc: F.job('menu', 'bad') }, { n: ['Grouped, with room', '分好组，留出空间'], doc: F.job('menu', 'fix') }] } }),
  pl('why', 'why', WHY, [
    ['Without grouping, the reader has to read every line to find out what belongs to what. With it, the structure shows before a single word is read: two lists, one heading each.', '没有分组，读者必须把每一行都读一遍，才知道哪些内容属于哪里。有了分组，一个字还没读，结构就已经显现：两份列表，各有一个小标题。'],
    ['Without margins and empty areas, everything on the page is equally loud. Space is how a page lowers its voice so that one thing can be heard.', '没有页边距和空白，页面上的一切都同样吵闹。留白让页面压低声音，好让其中一样东西被听见。'],
    ['The marked lines are the ones whose gaps mislead the reader.', '标出的文字行，就是间距误导读者的地方。']], { fig: { k: 'page', doc: F.job('menu', 'bad'), mark: 'prox' } }),
  pl('small', 'real', ['In an advertisement', '一则广告里'], [
    ['Car advertisements of the 1950s filled the page with a large car and larger promises. This one showed a small car as a small picture in a nearly empty page, with a short headline and three calm columns of text at the bottom.', '20世纪50年代的汽车广告，习惯用一辆大车和更大的许诺填满整页。这则广告却把一辆小车画得很小，放在几乎全空的页面上，底部是一行简短的标题和三栏安静的文字。'],
    ['The emptiness was the argument. It made the reader look at the one small thing in it, and it said what the words said: this car does not need to shout.', '空白本身就是论点。它让读者去看页面上唯一的那个小东西，也表达了文字要说的意思：这辆车不需要大声叫喊。']], { src: ['After the Volkswagen advertisement "Think small." by the agency Doyle Dane Bernbach, New York, 1959. Art director Helmut Krone, copywriter Julian Koenig.', '参照大众汽车广告“Think small.”绘制。恒美广告公司，纽约，1959年。美术指导赫尔穆特·克朗，文案朱利安·柯尼希。'], fig: { k: 'svg', svg: small } }),
  pl('keys', 'real', ['On a keyboard', '键盘上'], [
    ['Look at the top row of a full-size keyboard. The twelve function keys are not evenly spaced: there is a gap after every fourth key. You can find F5 or F9 without looking, because each one starts a group.', '看看全尺寸键盘最上面的一排。十二个功能键并不是等距排列的：每四个键之后有一个空隙。你不用看就能摸到F5或F9，因为它们各是一组的第一个。'],
    ['The arrow keys and the number pad are set apart in the same way. The layout dates from the mid 1980s, and most desktop keyboards still follow it.', '方向键和数字小键盘也用同样的办法分开。这种布局出现在20世纪80年代中期，大多数台式机键盘至今仍在沿用。']], { src: ['After the layout of the IBM Model M keyboard, 1985.', '参照IBM Model M键盘（1985年）的布局绘制。'], fig: { k: 'svg', svg: keys } }),
  pl('canon', 'real', ['In a book', '一本书里'], [
    ['Scribes and early printers gave the text block four unequal margins. In the proportion that Jan Tschichold reconstructed, the inner, top, outer and bottom margins stand in the ratio 2 to 3 to 4 to 6.', '抄写员和早期印刷工给版心留出四个不相等的页边距。按照扬·奇肖尔德复原的比例，内侧、上方、外侧和下方的页边距之比是2比3比4比6。'],
    ['The two inner margins meet in the middle and together equal one outer margin, so the two pages read as a pair. The large bottom margin leaves room for thumbs, and keeps the text from looking as if it is sliding down.', '两个内侧页边距在中间相接，加起来正好等于一个外侧页边距，所以左右两页看起来是一对。下方较大的页边距给拇指留出位置，也让文字不至于显得往下滑。']], { src: ['After the page proportions that Jan Tschichold reconstructed from medieval manuscripts and early printed books, published in 1953.', '参照扬·奇肖尔德根据中世纪手抄本和早期印刷书籍复原的版面比例绘制，1953年发表。'], fig: { k: 'svg', svg: canon } }),
  pl('miss', 'miss', MISS, [], { rule: 'overlap', list: [
    ['Equal gaps everywhere, so a heading floats exactly between two blocks.', '到处都是相同的间距，小标题正好悬在两块内容的中间。'],
    ['A heading that is closer to the text above it than to its own text.', '小标题离上面的文字比离它自己的文字还近。'],
    ['Text pushed against the edge to make it larger. Make the text smaller or cut some of it.', '为了把字放大，把文字挤到边缘。应该把字缩小，或者删掉一些内容。'],
    ['Filling an empty area because it looks unfinished. The empty area is what makes the rest readable.', '因为看起来没做完，就把空白处填上。正是这片空白让其余部分读得清。'],
    ['Text that collides with other text or runs off the page. Nothing else matters until that is fixed.', '文字和别的文字相撞，或者跑出页面。这个问题不解决，其他一切都谈不上。']],
    fig: { k: 'flip', states: [{ n: ['Equal gaps', '间距全相等'], doc: F.toy('prox', 28), mark: 'prox' }, { n: ['Against the edge', '贴到边缘'], doc: F.toy('margin', 6), mark: 'margin' }, { n: ['Collision', '文字相撞'], doc: F.toy('overlap', 66), mark: 'overlap' }] } }),
  pl('look', 'look', LOOK, [['The test shows pages with one flaw, and asks you to space blocks evenly by hand.', '测验会出现带一处缺陷的页面，还会让你动手把几个色块的间距调匀。']], { list: [
    ['Find the groups first. Is every heading clearly closer to its own lines than to anything else?', '先找出分组。每个小标题是不是明显离它自己的文字最近？'],
    ['Compare a gap inside a group with a gap between groups. The inner one should be about half, or less.', '比较组内的间距和组与组之间的间距。组内的应该只有一半左右，或者更小。'],
    ['Check all four edges. Is any text closer to the edge than about 7% of the short side?', '检查四条边。有没有文字离边缘的距离小于短边的7%左右？'],
    ['In a row of equal things, look for the one gap that differs.', '在一排同等的东西里，找出那个不一样的间距。']], fig: { k: 'page', doc: F.job('menu', 'fix') } })
 ] });
})(globalThis);
