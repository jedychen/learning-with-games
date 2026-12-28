/* Sheet: negative space. One subject all the way through: Halden, mountain huts, whose H is made by a white valley and a white peak. */
(function (root) {
'use strict';
const D = root.DRAW || require('./draw.js'), BR = root.BRANDS || require('./brands.js'), M = root.MOCK || require('./mock.js'), R = root.REAL || require('./real.js'), LZ = root.LESSONS || require('./lessons.js');
const N = D.C.note, INK = D.C.ink, b = BR.T.halden, BLUE = b.c.main, W = 480, H = 400;
/* the H of Halden with its white triangles d deep and w wide (37 and 44 in the real mark) */
const mark = (d = 37, w = 44) => { const a = 50 - w / 2, c = 50 + w / 2; return `M6 6H${a}L50 ${6 + d}L${c} 6H94V94H${c}L50 ${94 - d}L${a} 94H6Z`; };
const peak = (d = 37, w = 44) => `M${50 - w / 2} 94L50 ${94 - d}L${50 + w / 2} 94Z`, valley = (d = 37, w = 44) => `M${50 - w / 2} 6L50 ${6 + d}L${50 + w / 2} 6Z`;
const at = (d, x, y, s, fill, o = {}) => D.g(D.p(d, fill, o), { x, y, s: s / 100 });
const pair = (a, z, ca, cz, o) => D.two(D.g(a, { x: 22, y: 46, s: 1.6 }), D.g(z, { x: 22, y: 46, s: 1.6 }), ca, cz, o);

LZ.add({ id: 'negative', plates: [
  { id: 'both', k: 'idea', h: ['The empty part is drawn too', '留白也是画出来的'],
    p: [['This is the mark of Halden, a chain of mountain huts. The letter is an H. The part cut out of it makes a valley above and a peak below. Nobody drew a mountain: the letter was cut until one appeared.', '这是山间小屋品牌 Halden 的标志。画出来的是字母 H，被切掉的部分上面是山谷，下面是山峰。设计师没有另外画山，只是修剪字母，山就出现了。'],
      ['Designers call the drawn part the figure and the empty part the ground. Negative space is ground that has been given a shape of its own.', '设计师把画出来的部分叫作“图”，空着的部分叫作“底”。有了自己形状的底，就是负空间。'],
      ['Switch to the empty part to see the mark from its other side.', '打开开关，从另一面看看这个标志。']],
    ctl: [{ id: 'on', k: 't', v: 0, n: ['Show the empty part', '显示空着的部分'] }],
    fig: (l, s) => D.fig(W, H, (s.on ? at(mark(), 80, 34, 320, '#DDE4F6') + at(valley(), 80, 34, 320, BLUE) + at(peak(), 80, 34, 320, BLUE) + D.t(240, 84, ['valley', '山谷'][l], { size: 12, a: 'middle', fill: '#FFFFFF' }) + D.t(240, 322, ['peak', '山峰'][l], { size: 12, a: 'middle', fill: '#FFFFFF' })
      : D.r(0, 0, W, H, BLUE) + at(mark(), 80, 34, 320, '#FFFFFF')) + BR.word(b, 24, 382, 10, { c: s.on ? BLUE : '#FFFFFF' }) + D.t(456, 382, b.kind[l], { size: 12, a: 'end', fill: s.on ? BLUE : '#FFFFFF' }), { bg: '#FFFFFF' }) },

  { id: 'edge', k: 'how', h: ['One edge, two shapes', '一条边，两个形状'],
    p: [['Every line in a mark has two sides. Move the edge of the letter and you redraw the mountain at the same time. So a designer looks at the white while moving the black.', '标志里的每条线都有两边。移动字母的边缘，山的形状也跟着变。所以调整黑色部分时，设计师的眼睛要盯着白色部分。'],
      ['Slide the cut deeper. At first it is a nick in a block. Then a mountain appears and the H is still there. Too deep, and the letter breaks in two.', '拖动滑块，把切口加深。一开始只是方块上的一个小缺口，接着出现了山，同时 H 还在。再深下去，字母就断成了两半。']],
    ctl: [{ id: 'd', k: 'r', min: 6, max: 44, step: 1, v: 14, n: ['Depth of the cut', '切口深度'] }],
    note: (l, s) => { const g = 88 - 2 * s.d; return s.d < 26 ? ['A block with two nicks. The white is not yet a shape.', '还是一个带缺口的方块，白色部分没有形成形状。'][l] : g < 8 ? ['The bar of the H is almost gone. Two pieces, no letter.', 'H 的横笔几乎消失，只剩两块，认不出字母了。'][l] : ['Letter and mountain are both there.', '字母和山都看得出来。'][l]; },
    fig: (l, s) => { const g = 88 - 2 * s.d; return D.fig(W, H, D.sheet(48, 42, 276, 276, at(mark(s.d), 23, 23, 230, BLUE), { crops: 1 }) + D.guide(24, 65 + 2.3 * (6 + s.d), 348, 65 + 2.3 * (6 + s.d)) + D.guide(24, 65 + 2.3 * (94 - s.d), 348, 65 + 2.3 * (94 - s.d))
      + (g > 0 ? D.dim(354, 65 + 2.3 * (6 + s.d), 354, 65 + 2.3 * (94 - s.d), '', { size: 10.5 }) + D.t(366, 58 + 2.3 * (6 + s.d), ['bar ', '横笔 '][l] + g, { size: 10.5, fill: D.C.note }) : '')
      + D.sheet(390, 186, 60, 60, at(mark(s.d), 14, 14, 32, BLUE)) + D.sheet(390, 258, 60, 60, at(mark(s.d), 22, 22, 16, BLUE)) + D.t(48, 352, ['The bar left in the middle: ', '中间剩下的横笔：'][l] + g + ' / 100', { size: 12, fill: D.C.mute })); } },

  { id: 'close', k: 'how', h: ['The eye finishes the outline', '眼睛会补全轮廓'],
    p: [['Halden’s peak has no line along its foot, yet you see a whole triangle. The eye joins edges that point at each other. This is called closure.', 'Halden 的山峰底部没有线，你却看到了完整的三角形。眼睛会把方向一致的边缘连起来，这叫作“闭合”。'],
      ['It needs enough edge to go on. Here a white peak is held at its three corners only. While less than half of each side is there, most people see three bitten discs. Around two thirds, a peak lies on top of them, whiter than the paper.', '前提是要有足够的边缘。这座白色山峰只靠三个角撑着。每条边保留不到一半时，多数人只看到三个缺角的圆；到三分之二左右，就会看到一座山盖在上面，似乎比纸还白。']],
    ctl: [{ id: 'q', k: 'r', min: 20, max: 90, step: 5, v: 30, u: '%', n: ['Edge that is there', '保留的边缘'] }],
    note: (l, s) => (s.q < 45 ? ['Three discs with a bite out of each.', '三个圆，各缺了一角。'] : s.q < 65 ? ['The peak comes and goes.', '山峰时有时无。'] : ['A white peak lies on top of three discs.', '一座白色的山峰盖在三个圆上。'])[l],
    fig: (l, s) => { const L = 270, r = L * s.q / 200, P = [[240, 72], [375, 306], [105, 306]]; return D.fig(W, H, P.map(p => D.c(p[0], p[1], r, BLUE)).join('') + D.poly(P, '#FFFFFF') + BR.word(b, 24, 382, 9, { c: BLUE }), { bg: '#FFFFFF' }); } },

  { id: 'ways', k: 'how', h: ['Four places to find it', '四个地方可以找到负空间'],
    p: [['Inside a letter: Northwick draws an N under a roof, and the white is a door and a window. Between two parts: the gap in Dovetail’s D is the joint of a drawer.', '在字母内部：Northwick 在屋顶下画了一个 N，白色部分成了门和窗。在两部分之间：Dovetail 的 D 中间那条缝，就是抽屉的榫头。'],
      ['As an opening: the kiln of Kilnhouse has a fire door. In the outline: the arch between Lumby’s legs makes a block of wood into a bear.', '作为开口：Kilnhouse 的窑有一扇火门。在外轮廓上：Lumby 两腿之间的拱形，让一块木头变成了熊。'],
      ['Start with the letters of the name. Look at their holes and gaps before you look for a picture to add.', '先从品牌名的字母开始找。观察字母里的空洞和缝隙，再考虑要不要另加图形。']],
    fig: l => D.tiles([['northwick', ['in a letter', '字母内部']], ['dovetail', ['between two parts', '两部分之间']], ['kilnhouse', ['as an opening', '作为开口']], ['lumby', ['in the outline', '外轮廓上']]].map(([id, c], i) => { const t = BR.T[id], dark = i === 1 || i === 2; return [dark ? t.c.main : t.c.tint, BR.fit(t, 66, 34, 108, 116, { c: dark ? t.c.tint : t.c.main }), c[l]]; })) },

  { id: 'why', k: 'why', h: ['Two ideas for the price of one', '一个形状，两层意思'],
    p: [['Halden needed its letter and its mountains. Side by side they would be two drawings, each half the size. In one shape, both get the full width of the sign.', 'Halden 既需要字母，也需要山。如果并排画，就是两个图形，每个只有一半大小。合在一个形状里，两者都能占满整块招牌。'],
      ['The second picture costs no ink, no colour and no line. It survives a stamp, a stencil and a single thread.', '第二个图形不用多加油墨、颜色或线条，所以盖章、镂空喷涂、单线刺绣都不会丢。'],
      ['And there is a small reward. A person who finds the mountain alone remembers it longer than one who was shown it.', '还有一个小惊喜：自己发现山的人，比别人指给他看的人记得更久。']],
    fig: l => { const p = M.brand('sign', b, 0, 0, W, { lang: l }); return M.scene(W, H, '#DDE1E6', p); } },

  { id: 'width', k: 'measure', h: ['Measure the white like a stroke', '像量笔画一样量留白'],
    p: [['White closes up when a mark shrinks. Treat it as a stroke: find its narrowest useful width, multiply by the size, and see if a pixel is left.', '标志缩小后，留白会先糊掉。把留白当成笔画来量：找到需要看清的最窄处，乘以使用尺寸，看看还剩不剩 1 像素。'],
      ['Halfway up, the peak is 22 hundredths wide. At 16 px that is 3.5 px: clear. A cut of 5 hundredths is 0.8 px, and fills with grey.', '山峰半腰处的宽度是标志的百分之 22。缩到 16 像素时是 3.5 像素，看得很清楚。如果切口只有百分之 5，就只有 0.8 像素，会糊成灰色。'],
      ['A working rule: white that carries meaning should be as wide as the strokes around it, and never under 2 px at the smallest size.', '一条实用标准：有含义的留白，宽度应接近周围笔画，在最小尺寸下不少于 2 像素。']],
    ctl: [{ id: 'w', k: 'r', min: 10, max: 60, step: 2, v: 14, n: ['Width of the cut', '切口宽度'] }],
    note: (l, s) => { const px = +(s.w / 2 * .16).toFixed(1); return [`Halfway up the peak: ${s.w / 2} hundredths, ${px} px at 16 px. ${px >= 2 ? 'It stays open.' : 'It closes up.'}`, `山峰半腰处：百分之 ${s.w / 2}，16 像素下为 ${px} 像素。${px >= 2 ? '留白仍然清楚。' : '留白会糊掉。'}`][l]; },
    fig: (l, s) => { const k = D.p(mark(37, s.w), BLUE), y0 = 60 + 2 * (94 - 18.5); return D.fig(W, H, D.sheet(36, 48, 224, 224, at(mark(37, s.w), 12, 12, 200, BLUE), { crops: 1 }) + D.dim(48 + 2 * (50 - s.w / 4), y0 + 0, 48 + 2 * (50 + s.w / 4), y0, '', {}) + D.call(48 + 100 + s.w / 2, y0, 276, 250, String(s.w / 2), { size: 12 })
      + D.sheet(300, 48, 144, 144, D.px(k, 100, 100, 16, 8, 8, 8)) + D.t(300, 210, ['16 px, enlarged 8 times', '16 像素，放大 8 倍'][l], { size: 10.5, fill: D.C.mute }) + D.sheet(300, 230, 42, 42, at(mark(37, s.w), 13, 13, 16, BLUE)) + D.t(354, 255, ['16 px', '16 像素'][l], { size: 10.5, fill: D.C.mute }) + D.t(36, 306, ['Halden, 200 px', 'Halden，200 像素'][l], { size: 10.5, fill: D.C.mute })); } },

  { id: 'ask', k: 'measure', h: ['Ask, and do not help', '只提问，不提示'],
    p: [['You drew the mountain, so you will always see it. Only people who have never seen the mark can tell you whether it is there.', '山是你画的，你当然看得见。它到底有没有画出来，只有第一次看到标志的人才能告诉你。'],
      ['Show it for five seconds, take it away, and ask one question: what did you see? Do not ask whether they saw a mountain. Ten people are enough to learn a lot.', '让对方看五秒，拿走，然后只问一句：你看到了什么？别问“有没有看到山”。问十个人就能发现不少问题。'],
      ['Then blur it. A second picture made of large, plain shapes survives. One that lives in a thin line is the first thing to go.', '再把它模糊一下。用大而简单的形状构成的第二个图形会留下来，靠细线构成的最先消失。']],
    ctl: [{ id: 'b', k: 'r', min: 0, max: 10, step: 1, v: 3, n: ['Blur', '模糊程度'] }],
    fig: (l, s) => { const fid = D.id('f'); D.def(`<filter id="${fid}" x="-.3" y="-.3" width="1.6" height="1.6"><feGaussianBlur stdDeviation="${s.b}"/></filter>`); const thin = 'M6 6H94V94H6ZM30 74L50 34L70 74L66 74L50 42L34 74Z', f = d => `<g filter="url(#${fid})">${D.p(d, BLUE, { rule: 'evenodd' })}</g>`;
      return pair(f(mark()), `<g filter="url(#${fid})"><path d="${thin}" fill="${BLUE}" fill-rule="evenodd"/></g>`, ['white as wide as the strokes', '留白与笔画一样宽'][l], ['white as a thin line', '留白只是一条细线'][l]); } },

  { id: 'late', k: 'break', h: ['When it may stay hidden', '什么时候可以藏起来'],
    p: [['Most people never notice the second picture in a mark, and the mark still works. So the first picture must do the whole job alone. The hidden one is a gift, not the message.', '标志里的第二个图形，多数人从没注意到，标志照样能用。所以第一个图形必须独自完成任务，藏起来的那个只是额外的惊喜，不能指望它传达关键信息。'],
      ['Break this rule and the client has to explain the logo at every meeting. If the mark needs a sentence to be understood, the white is doing work that the black should do.', '如果做不到这一点，客户每次开会都得解释自己的标志。一个标志要靠一句话才能看懂，说明本该由图形完成的事，被推给了留白。'],
      ['Cover the white here. The H is still a good, plain H, and the sign can still be found from across the valley.', '把留白遮住看看：H 依然是一个好认的 H，隔着山谷也能找到这块招牌。']],
    ctl: [{ id: 'm', k: 's', v: 0, n: ['What is kept', '保留什么'], o: [['Both', '两者都有'], ['Letter only', '只有字母'], ['Mountain only', '只有山']] }],
    fig: (l, s) => { const plain = 'M6 6H28V40H72V6H94V94H72V60H28V94H6Z'; return D.fig(W, H, D.sheet(90, 36, 300, 300, s.m === 0 ? at(mark(), 40, 40, 220, BLUE) : s.m === 1 ? at(plain, 40, 40, 220, BLUE) : at('M6 6H94V94H6Z', 40, 40, 220, '#EEF1F8') + at(peak(), 40, 40, 220, BLUE) + at(valley(), 40, 40, 220, BLUE), { crops: 1 })
      + D.t(90, 368, [['H and mountain', 'H 和山'], ['An H: the name can still be read off it', '只有 H：依然能对应品牌名'], ['A mountain: it could be any outdoor brand', '只有山：换成任何户外品牌都行']][s.m][l], { size: 12, fill: D.C.mute })); } },

  { id: 'fedex', k: 'real', h: ['The arrow between two letters', '两个字母之间的箭头'],
    p: [['The FedEx wordmark was drawn in 1994 by Lindon Leader at Landor Associates. Between the capital E and the small x there is a white arrow.', 'FedEx 的字标由 Landor 公司的林登·利德在 1994 年设计。大写 E 和小写 x 之间，藏着一个白色箭头。'],
      ['It was noticed by chance and then built with care. Two typefaces were mixed and the letters redrawn until the crossbar of the E and the arm of the x lined up and the arrow had straight sides.', '箭头是偶然发现的，后来才精心做出来。设计时融合了两款字体，又反复重画字母，让 E 的横笔和 x 的斜笔对齐，箭头的边缘才变得笔直。'],
      ['By Leader’s account, the public relations agency of FedEx wanted to point it out, and Landor said no. Many customers found it years later, and told someone.', '据利德回忆，FedEx 的公关公司想特意宣传这个箭头，Landor 没有同意。许多顾客过了好几年才发现，然后忍不住告诉别人。']],
    src: R.use('fedex') ? R.src('fedex') : ['After the FedEx wordmark, Lindon Leader at Landor Associates, 1994.', '参考 FedEx 字标，Landor 公司林登·利德，1994 年。'],
    ctl: [{ id: 'on', k: 't', v: 0, n: ['Show the arrow', '显示箭头'] }],
    fig: (l, s) => { const h = 108, w = R.use('fedex') ? R.w('fedex', h) : 0; return D.fig(W, H, D.sheet(24, 84, 432, 204, R.use('fedex') ? R.m('fedex', 216 - w / 2, 48, h, { arrow: s.on ? '#0092C7' : '' }) : '', { crops: 1 }) + D.t(24, 318, ['FedEx, 1994', 'FedEx，1994 年'][l], { size: 12, fill: D.C.mute })); } },

  { id: 'leak', k: 'fault', h: ['White that leaks away', '留白散开了'],
    p: [['The common mistake is not a bad idea but a loose edge. Here the peak was drawn so wide that the feet of the H end in points. The white runs out into the page and no mountain is held.', '常见的问题往往不在创意，而在边缘没收好。这里山峰画得太宽，H 的两只脚收成了尖角，白色一直流到纸面上，山就立不住了。'],
      ['The H of Halden holds its peak with two feet. They end on one straight line, and the eye runs along it.', 'Halden 的 H 用两只“脚”夹住山峰。两只脚落在同一条直线上，眼睛会顺着这条线把底边补齐。'],
      ['Check every white shape: where could it leak out? Close that gap, or give it an edge to stop at.', '逐一检查每块留白：它会从哪里散开？把那里收紧，或者给它一条能停住的边。']],
    fig: l => pair(D.p('M6 6H28L50 43L72 6H94V94L50 57L6 94Z', BLUE), D.p(mark(), BLUE), ['the feet run out to points', '两只脚收成了尖角'][l], ['the feet hold the white', '两只脚夹住了留白'][l], { marks: [0, 1] }) },

  { id: 'extra', k: 'fault', h: ['Explaining the joke', '画蛇添足'],
    p: [['A nervous client asks for the mountain to be “a bit clearer”. So it gets an outline, then snow, then a sun. Now it is a picture placed on a letter, and the discovery is gone.', '客户不放心，希望山“再明显一点”。于是加了描边，又加了雪顶，再加一个太阳。结果变成把图画贴在字母上，自己发现的乐趣也没了。'],
      ['If the white is too weak, make its shape better: wider, simpler, with straighter edges. Never add ink to the empty part.', '如果留白不够明显，就改进它的形状：更宽、更简单、边缘更直。别往空的地方加东西。']],
    fig: l => { const add = D.p(peak(), '#E9EDF7', { stroke: b.c.second, sw: 1.6 }) + D.p('M42.900 69L50 57L57.100 69L53.500 67L50 70L46.500 67Z', '#FFFFFF') + D.c(50, 20, 6.5, b.c.second); return pair(D.p(mark(), BLUE) + add, D.p(mark(), BLUE), ['the white was filled in', '留白被填满'][l], ['the white was left alone', '留白保持干净'][l], { marks: [0, 1] }); } },

  { id: 'look', k: 'look', h: ['What to look for', '校样会问什么'],
    p: [['Is there a second shape, and is it held on all sides or on enough of them? Is it about as wide as the strokes next to it? Would it still be open at 16 px?', '有没有第二个形状？它的四周是否都有边缘，或者边缘足够多？它的宽度和旁边的笔画接近吗？缩到 16 像素时还能看清吗？'],
      ['And does the mark still do its job if nobody finds it?', '如果没人发现它，标志还能正常发挥作用吗？'],
      ['The questions show marks you have not met in this lesson. Judge the white, not the taste.', '题目里会出现这一课没讲过的标志。判断留白本身，不必考虑个人喜好。']],
    fig: l => D.fig(W, H, D.sheet(48, 48, 180, 180, at(mark(), 20, 20, 140, BLUE) + at(peak(), 20, 20, 140, '#7CC8E6'), { crops: 1 }) + [[['held by its edges', '边缘收得住'], 84], [['as wide as a stroke', '与笔画一样宽'], 138], [['open at 16 px', '16 像素仍清楚'], 192]].map(([t, y]) => D.mark(276, y - 4, 1) + D.t(294, y, t[l], { size: 15 })).join('') + D.sheet(48, 270, 180, 78, D.px(D.p(mark(), BLUE), 100, 100, 16, 24, 15, 3) + at(mark(), 104, 23, 32, BLUE)) + D.mark(276, 306, 1) + D.t(294, 310, ['a good mark without it', '没有它也成立'][l], { size: 15 })) }
],
cards: (() => { const sym = id => () => { const t = BR.T[id]; return D.fig(480, 270, BR.fit(t, 160, 48, 160, 174, { c: t.c.main }), { bg: t.c.tint }); }, own = body => () => D.opt(body);
  const door = (w, open = 0) => `M8 94V48A42 42 0 0 1 92 48V94H${50 + w / 2}V62A${w / 2} ${w / 2} 0 0 0 ${50 - w / 2} 62V94Z`;
  return [
  { id: 'valley', at: 'edge', q: ['Which cut gives both a letter and a mountain?', '哪一个切口既保留了字母，又出现了山？'], pics: [18, 37, 43.5].map(d => own(D.p(mark(d), BLUE))), a: 1, why: ['The bar of the H is still thick enough to join its legs, and the white is deep enough to be a peak. With a shallow cut the white is a nick. With a very deep one the letter falls apart.', 'H 的横笔够粗，能连住两条竖笔，白色部分也够深，看得出是山。切得太浅只是缺口，切得太深字母就断开了。'], per: [['cut 18 deep: a nick', '深 18：只是缺口'], ['cut 37 deep: both', '深 37：两者都在'], ['cut 43.5 deep: the bar is 1 thick', '深 43.5：横笔只剩 1']] },
  { id: 'small', at: 'width', q: ['Which door will still be open at 16 px?', '缩到 16 像素时，哪个门洞仍然看得清？'], pics: [5, 9, 26].map(w => own(D.p(door(w), '#14161B'))), a: 2, why: ['A door 26 hundredths wide is 4.2 px at 16 px. The others are under 2 px and turn into a grey line.', '门洞宽度是百分之 26，在 16 像素下有 4.2 像素。另外两个不到 2 像素，会糊成一条灰线。'], per: [['5 × 16 ÷ 100 = 0.8 px', '5 × 16 ÷ 100 = 0.8 像素'], ['9 × 16 ÷ 100 = 1.4 px', '9 × 16 ÷ 100 = 1.4 像素'], ['26 × 16 ÷ 100 = 4.2 px', '26 × 16 ÷ 100 = 4.2 像素']],
    after: l => D.fig(480, 220, [5, 9, 26].map((w, i) => D.sheet(24 + i * 150, 36, 132, 132, D.px(D.p(door(w), '#14161B'), 100, 100, 16, 10, 10, 7)) + D.t(24 + i * 150, 190, ['16 px, enlarged', '16 像素放大图'][l], { size: 10.5, fill: D.C.mute })).join('')) },
  { id: 'where', at: 'ways', q: ['Where is the second picture in this mark for a furniture maker?', '这是一家家具厂的标志，第二个图形在哪里？'], fig: sym('dovetail'), opts: [['In the gap between the two parts', '在两部分之间的缝隙里'], ['In the outer edge of the letter', '在字母的外轮廓上'], ['There is only a letter', '只有字母，没有别的图形']], a: 0, why: ['The gap has the shape of a dovetail joint, the way the corner of a drawer is cut. The outside is a plain D.', '缝隙的形状就是燕尾榫，抽屉的转角就是这样拼接的。外轮廓只是一个普通的 D。'] },
  { id: 'kiln', at: 'ways', q: ['What does the white opening add to this mark for a pottery?', '这是一家陶瓷厂的标志，下方的白色开口有什么作用？'], fig: sym('kilnhouse'), opts: [['It turns a vase into a kiln with a fire door', '让花瓶同时成为一座带火门的窑'], ['It makes the mark lighter to print', '只是为了少用一些油墨'], ['It makes room for a letter', '留出位置放字母']], a: 0, why: ['Without the opening the shape is only a vase. The white arch is the door where the fire is fed, so one outline is read twice.', '没有开口时，它只是一个花瓶。白色拱形是添柴的火门，同一个轮廓就有了两种读法。'], after: l => { const t = BR.T.kilnhouse, v = D.g(BR.fit(t, 66, 26, 108, 150, { c: t.c.main }), {}); return D.fig(480, 240, D.r(0, 0, 240, 240, t.c.tint) + D.r(240, 0, 240, 240, '#FFFFFF') + v + D.r(94, 120, 52, 56, t.c.main) + D.g(v, { x: 240, y: 0 }) + D.t(18, 224, ['closed: a vase', '填上：花瓶'][l], { size: 12 }) + D.t(258, 224, ['open: a kiln', '打开：窑'][l], { size: 12 })); } },
  { id: 'closure', at: 'close', q: ['In which drawing does a white square lie on top?', '哪一幅图里，看起来有一个白色方块盖在上面？'], pics: [13, 20, 36].map(r => () => D.fig(200, 200, [[50, 50], [150, 50], [150, 150], [50, 150]].map(p => D.c(p[0], p[1], r, '#0B6E4F')).join('') + D.r(50, 50, 100, 100, '#FFFFFF'), { bg: '#FFFFFF' })), a: 2, why: ['Seven tenths of every side is drawn by the edges of the discs, so the eye joins the rest. With a quarter or less than half, only four bitten discs are left.', '每条边有七成由圆的缺口画出，眼睛会把剩下的连起来。只有四分之一或不到一半时，看到的只是四个缺角的圆。'], per: [['26% of each side', '每条边的 26%'], ['40% of each side', '每条边的 40%'], ['72% of each side', '每条边的 72%']] },
  { id: 'alone', at: 'late', q: ['Nobody notices the peak in this mark. Is that a failure?', '没人注意到这个标志里的山，这算失败吗？'], fig: sym('halden'), opts: [['No, the letter works without it', '不算，字母本身就能发挥作用'], ['Yes, the message is lost', '算，要传达的信息丢了'], ['Yes, so an outline should be added', '算，应该给山加上描边']], a: 0, why: ['The first reading, an H for Halden, is complete. The peak is a second reward. Adding an outline would spoil both.', '第一层意思是代表 Halden 的 H，已经完整。山是额外的惊喜。加描边反而会同时破坏两者。'] },
  { id: 'fill', at: 'extra', q: ['A client wants the hidden peak to be seen more easily. Which change is right?', '客户希望藏在里面的山更容易看出来，哪种改法合适？'], pics: [own(D.p(mark(30, 24), BLUE) + D.p(peak(30, 24), 'none', { stroke: b.c.second, sw: 2.4 })), own(D.p(mark(37, 48), BLUE)), own(D.p(mark(30, 24), BLUE) + D.p(peak(30, 24), b.c.tint))], a: 1, why: ['The white shape itself was made wider and deeper. The other two add a line or a tint, which fills the empty part instead of shaping it.', '这里把留白本身改得更宽更深。另外两个加了描边或底色，是在填充空白，没有改进它的形状。'], per: [['an outline was added', '加了描边'], ['the white was made larger', '放大了留白'], ['a tint was added', '加了底色']] },
  { id: 'question', at: 'ask', q: ['You test this mark on ten strangers. Which question tells you most?', '你请十个陌生人来测试这个标志，问哪一句最有用？'], fig: sym('northwick'), opts: [['What did you see?', '你看到了什么？'], ['Did you see the door?', '你看到门了吗？'], ['Do you like it?', '你喜欢它吗？']], a: 0, why: ['An open question lets people report what is really there. Naming the door puts it into their heads, and liking says nothing about seeing.', '开放式的问题能让人说出真正看到的东西。提到“门”等于给了提示，问喜不喜欢又和看没看见无关。'] },
  { id: 'even', at: 'width', q: ['In which mark do black and white carry equal weight?', '哪个标志的黑白两部分分量最接近？'], pics: [own(D.p('M6 6H94V94H6ZM44 94V60H56V94Z', INK, { rule: 'evenodd' })), own(D.p('M6 6H94V94H72V40H28V94H6Z', INK)), own(D.p('M6 6H94V14H14V94H6ZM86 14H94V94H86Z', INK))], a: 1, why: ['The white passage is 44 wide and the two posts are 22 each, so the strokes and the opening add up to the same. In the others one side is a thin line.', '白色通道宽 44，两根立柱各宽 22，黑白宽度相同。另外两个标志里，总有一方只剩一条细线。'], per: [['white 12, black 76', '白 12，黑 76'], ['white 44, black 44', '白 44，黑 44'], ['white 72, black 16', '白 72，黑 16']] }
]; })() });
})(typeof window !== 'undefined' ? window : globalThis);
