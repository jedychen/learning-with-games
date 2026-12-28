/* Lesson: balance. This file is also the model for every other lesson file: one poster carried through the whole lesson,
   every picture a real composition drawn with the kit (kit.js), every comparison differing in one thing, every card answerable from its picture. */
(function (root) {
'use strict';
const G = root.GD || require('./core.js'), K = root.KIT || require('./kit.js'), LS = root.LESSONS || require('./lessons.js');
const PAPER = K.ok(.972, .01, 88), INK = K.ok(.19, .01, 60), RED = K.ok(.57, .21, 29), GREY = K.ok(.8, .006, 80), NOTE = K.C.note;

/* ---------- the poster of this lesson: a week of concerts. A sheet 300 by 400, margin 24. Type: 10.5 and 60 (Latin) or 84 (Chinese). ---------- */
const T = { title: [['Seven', 'Nights'], ['七个', '夜晚']], sub: [['Chamber music in', 'the old boathouse'], ['老船屋里的', '室内乐']], date: ['12 to 18 August', '8月12日至18日'], place: ['Boathouse, River Lane', '河畔巷 老船屋'] };
const title = (l, x = 24, o = {}) => l ? K.tt(x, 96, T.title[1], { size: 84, w: 700, face: 'hei', lead: 90, fill: INK, track: 0, ...o }) : K.tt(x - 3, 67, T.title[0], { size: 60, w: 700, lead: 58, fill: INK, ...o });   /* −3: the S hangs out a little, so its curve looks flush with the margin */
const info = (l, x = 24, o = {}) => [[T.sub[l][0], 400, 322], [T.sub[l][1], 400, 337], [T.date[l], 700, 361], [T.place[l], 400, 376]].map(([s, w, y]) => K.t(x, y, s, { size: 10.5, w, fill: INK, track: 0, ...o })).join('');
const R0 = l => l ? 48 : 60;
const disc = (l, where) => { const r = R0(l); return where === 'left' ? K.c(24 + r, l ? 254 : 212, r, RED) : K.c(276 - r, 376 - r, r, RED); };
const asym = l => title(l) + disc(l, 'right') + info(l), slump = l => title(l) + disc(l, 'left') + info(l);
const sym = (l, off = 0) => K.c(150 + (off ? 7 : 0), 96, 50, RED) + (l ? K.t(150, 232, '七个夜晚', { size: 54, w: 700, face: 'hei', a: 'middle', fill: INK, track: .02 }) : K.t(150, 222, 'Seven Nights', { size: 40, w: 700, a: 'middle', fill: INK })) +
  K.r(138, 254, 24, 1.5, INK) + [[T.sub[l].join(l ? '' : ' '), 400, 290, 0], [T.date[l], 700, 322, off ? -11 : 0], [T.place[l], 400, 337, 0]].map(([s, w, y, dx]) => K.t(150 + dx, y, s, { size: 10.5, w, a: 'middle', fill: INK, track: 0 })).join('');
const radial = l => { const cx = 150, cy = 168, n = 7, dots = Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * Math.PI - Math.PI / 2; return K.c(cx + 96 * Math.cos(a), cy + 96 * Math.sin(a), i === 0 ? 17 : 13, i === 0 ? RED : INK); }).join('');
  return dots + (l ? K.tt(cx, 162, ['七个', '夜晚'], { size: 27, w: 700, face: 'hei', a: 'middle', lead: 31, fill: INK, track: .04 }) : K.tt(cx, 164, ['Seven', 'Nights'], { size: 27, w: 700, a: 'middle', lead: 27, fill: INK })) + [[T.sub[l].join(l ? '' : ' '), 400, 322], [T.date[l], 700, 346], [T.place[l], 400, 361]].map(([s, w, y]) => K.t(150, y, s, { size: 10.5, w, a: 'middle', fill: INK, track: 0 })).join(''); };
/* everything pushed to the right edge, the numeral cut by it: off balance on purpose */
const tense = l => K.t(318, 300, '7', { size: 330, w: 700, a: 'end', fill: RED, track: -.04 }) + [[l ? '最后一夜' : 'The last night', 700, 337], [l ? '8月18日 19:00' : '18 August, 7 pm', 400, 361], [T.place[l], 400, 376]].map(([s, w, y]) => K.t(276, y, s, { size: i18(w), w, a: 'end', fill: INK, track: 0 })).join('');
function i18(w) { return w === 700 ? 18 : 10.5; }
const sheetPic = (body, over = '') => K.fig(336, 436, K.sheet(18, 18, 300, 400, body, { bg: PAPER }) + over);
const axis = (x = 168, y0 = 8, y1 = 428) => K.guide(x, y0, x, y1);
/* a balance under a sheet: level, or tipping to the heavier side */
const beam = (cx, y, w, tilt) => K.poly([[cx - 7, y + 12], [cx + 7, y + 12], [cx, y + 1]], NOTE) + K.g(K.l(-w / 2, 0, w / 2, 0, NOTE, 1.6, { cap: 'round' }) + K.c(-w / 2, 0, 2.6, NOTE) + K.c(w / 2, 0, 2.6, NOTE), { x: cx, y, rot: tilt || .001 });

/* ---------- the lever: a large pale form near the axis, a small dark one far from it ---------- */
const LEV = { r: 58, tone: .22, dist: 78, side: 40 }, torqueL = Math.PI * LEV.r * LEV.r * LEV.tone * LEV.dist, torqueR = d => LEV.side * LEV.side * d, levAt = Math.round(torqueL / (LEV.side * LEV.side));
const lever = (d, l, withAxis = true) => { const cx = 240, tilt = Math.max(-9, Math.min(9, (torqueR(d) - torqueL) / torqueL * 14));
  return K.fig(480, 372, K.sheet(30, 24, 420, 264, K.c(210 - LEV.dist, 132, LEV.r, GREY) + K.r(210 + d - LEV.side / 2, 132 - LEV.side / 2, LEV.side, LEV.side, INK), { bg: PAPER }) + (withAxis ? K.guide(cx, 12, cx, 300) : '') + beam(cx, 322, 300, tilt) +
    K.dim(cx, 306, cx + d, 306, String(d), { side: -1 }) + K.dim(cx - LEV.dist, 306, cx, 306, String(LEV.dist), { side: -1 }) + K.cap(240, 360, [`weight = area × darkness × distance from the axis`, `重量 = 面积 × 深浅 × 到轴线的距离`][l], { a: 'middle' })); };

/* ---------- the three kinds, as three uses ---------- */
const uses = l => { const s = .44, y = 70, col = (i, body, name, says) => K.sheet(24 + i * 150, y, 300, 400, body, { bg: PAPER, s }) + K.t(24 + i * 150, y + 206, name, { size: 12, w: 700, fill: INK }) + K.cap(24 + i * 150, y + 222, says);
  return K.fig(480, 340, col(0, sym(l), ['Symmetric', '对称'][l], ['calm, formal, lasting', '安静、正式、持久'][l]) + col(1, asym(l), ['Asymmetric', '不对称'][l], ['active, modern, directed', '活跃、现代、有方向'][l]) + col(2, radial(l), ['Radial', '放射'][l], ['focused, complete, turning', '集中、完整、旋转'][l]) +
    K.guide(24 + 66, y - 14, 24 + 66, y + 190) + K.t(24, 40, ['One week of concerts, three kinds of balance', '同一周音乐会，三种平衡'][l], { size: 18, w: 700, fill: INK })); };

/* ---------- three ways to test a page ---------- the slumped poster on the left, the balanced one on the right */
const share = (l, v) => { const r = R0(l), tArea = l ? 2 * 168 * 80 * .5 : (175 + 205) * 44 * .55, d = Math.PI * r * r * .8, left = v === 'slump' ? tArea * .75 + d + 900 : tArea * .75 + 900, right = v === 'slump' ? tArea * .25 : tArea * .25 + d, p = Math.round(left / (left + right) * 100); return [p, 100 - p]; };
const tests = (l, mode) => { const s = .66, one = (x, v) => { const body = v === 'slump' ? slump(l) : asym(l), [pl, pr] = share(l, v), cx = x + 99;
    return (mode === 'squint' ? K.sheet(x, 30, 300, 400, K.g(body, { style: 'filter:blur(9px) contrast(1.15)' }), { bg: PAPER, s }) : mode === 'mirror' ? K.sheet(x, 30, 300, 400, `<g transform="translate(300 0) scale(-1 1)">${body}</g>`, { bg: PAPER, s }) : K.sheet(x, 30, 300, 400, body, { bg: PAPER, s })) +
      (mode === 'weigh' ? K.guide(cx, 18, cx, 306) + beam(cx, 326, 150, (pr - pl) / 100 * 22) + K.note(cx - 8, 352, pl + '%', { a: 'end' }) + K.note(cx + 8, 352, pr + '%') : ''); };
  return K.fig(480, 372, one(30, 'slump') + one(252, 'good') + K.mark(40, 40, false) + K.mark(262, 40, true)); };

/* ---------- up and down are not equal: the optical centre ---------- */
const centre = (lift, ticks) => K.fig(264, 324, K.sheet(12, 12, 240, 300, K.r(92, 122 - lift, 56, 56, INK) + (ticks ? K.l(0, 150, 9, 150, NOTE, .8) + K.l(231, 150, 240, 150, NOTE, .8) : ''), { bg: PAPER }));

/* ---------- in the manner of the New Typography, and of a classical title page ---------- */
const newTypo = l => sheetPic(K.r(96, 0, 14, 400, RED) + K.r(126, 96, 150, 2.5, INK) + (l ? K.tt(126, 160, ['七个', '夜晚'], { size: 54, w: 700, face: 'hei', lead: 60, fill: INK, track: .02 }) : K.tt(124, 140, ['seven', 'nights'], { size: 48, w: 700, face: 'geo', lead: 46, fill: INK })) +
  K.r(126, 244, 150, 1, INK) + K.tt(126, 264, [T.sub[l].join(l ? '' : ' '), T.date[l], T.place[l]], { size: 10.5, lead: 15, fill: INK, track: 0, face: l ? 'hei' : 'geo' }) + K.c(55, 320, 31, INK) + K.t(55, 325, '7', { size: 27, w: 700, a: 'middle', fill: PAPER, face: 'geo' }) + K.t(84, 72, l ? '八月' : 'august', { size: 10.5, w: 700, fill: INK, a: 'end', face: l ? 'hei' : 'geo', track: .06 }));
const classic = l => sheetPic(K.r(18, 18, 264, 364, 'none', { stroke: INK, sw: .8 }) + K.r(23, 23, 254, 354, 'none', { stroke: INK, sw: .4 }) +
  (l ? K.t(150, 92, '河畔巷音乐会', { size: 12, a: 'middle', fill: INK, face: 'song', track: .3 }) + K.tt(150, 150, ['七个', '夜晚'], { size: 48, a: 'middle', fill: INK, face: 'song', lead: 56, track: .12 }) : K.t(150, 92, 'THE RIVER LANE CONCERTS', { size: 9.5, a: 'middle', fill: INK, face: 'trans', track: .22 }) + K.tt(150, 152, ['SEVEN', 'NIGHTS'], { size: 40, a: 'middle', fill: INK, face: 'trans', lead: 48, track: .1 })) +
  K.poly([[150, 236], [156, 244], [150, 252], [144, 244]], RED) + K.l(108, 244, 136, 244, INK, .6) + K.l(164, 244, 192, 244, INK, .6) + K.t(150, 286, l ? '老船屋里的室内乐' : 'Chamber music in the old boathouse', { size: 12, a: 'middle', fill: INK, face: l ? 'song' : 'trans', it: !l }) +
  K.tt(150, 344, l ? ['8月12日至18日', '河畔巷 老船屋'] : ['12 TO 18 AUGUST', 'BOATHOUSE, RIVER LANE'], { size: 9, a: 'middle', fill: INK, face: l ? 'song' : 'trans', lead: 15, track: l ? .1 : .16 }));

/* ---------- small abstract pages for the questions ---------- */
const frame = (body, w = 240, h = 240) => K.fig(w + 24, h + 24, K.sheet(12, 12, w, h, body, { bg: PAPER }));
const scale = (R, kind) => { /* a made question: two forms on a sheet with its axis. kind: 0 left heavier, 1 right heavier, 2 level */
  const tones = [[.25, K.ok(.8, .006, 80)], [.5, K.ok(.6, .006, 80)], [1, INK]], pick = a => a[Math.floor(R() * a.length)], [tl, cl] = pick(tones), [tr, cr] = pick(tones), rl = pick([26, 34, 42]), dl = pick([40, 60, 80]), sr = pick([30, 40, 52]); let dr = pick([40, 70, 100]);
  const wl = Math.PI * rl * rl * tl * dl; if (kind === 2) dr = Math.round(wl / (sr * sr * tr)); const wr = sr * sr * tr * dr, ratio = wl / wr;
  if (dr < 24 || dr > 128 - sr / 2 || (kind === 0 && ratio < 1.6) || (kind === 1 && ratio > 1 / 1.6)) return null;
  const pic = proof => l => K.fig(324, 240, K.sheet(12, 12, 300, 180, K.c(150 - dl, 90, rl, cl) + K.r(150 + dr - sr / 2, 90 - sr / 2, sr, sr, cr), { bg: PAPER }) + K.guide(162, 4, 162, 200) + (proof ? beam(162, 212, 220, kind === 2 ? 0 : kind === 0 ? -7 : 7) + K.note(152, 234, Math.round(wl / 1000) + 'k', { a: 'end' }) + K.note(172, 234, Math.round(wr / 1000) + 'k') : beam(162, 212, 220, 0)));
  return { fig: pic(false), after: pic(true), a: kind }; };

LS.add({ id: 'balance', n: ['Balance', '平衡'], pic: 'ab',
  sum: ['A page has weight. Balance it by mirror, by lever or around a centre, and know when to tip it on purpose.', '页面是有重量的。用镜像、杠杆或围绕中心的方式让它平衡，也要知道什么时候故意让它倾斜。'],
  plates: [
    { id: 'idea', k: 'idea', h: ['A page can fall over', '页面也会倒'],
      p: [['Every mark on a page has visual weight: it pulls the eye the way a mass pulls a scale. Balance is the state in which those pulls answer each other, so the page stands still.', '页面上的每个元素都有视觉重量：它吸引视线，就像物体压向天平的一端。这些拉力互相抵消、页面站稳的状态，就叫平衡。'],
        ['These two posters hold the same words and the same red disc. On the left everything hangs on one edge and the right half is left over. On the right the disc answers the title across the diagonal.', '这两张海报的文字和红色圆形完全一样。左边所有内容都挂在同一侧，右半边只是剩下来的空白。右边的圆形隔着对角线与标题相互呼应。']],
      fig: { k: 'duo', bad: l => sheetPic(slump(l)), good: l => sheetPic(asym(l)) } },
    { id: 'lever', k: 'how', h: ['The lever: small and far balances large and near', '杠杆：小而远，可以平衡大而近'],
      p: [['Balance does not need two equal halves. A page works like a seesaw around its vertical axis. What counts on each side is weight times distance, and weight grows with size and with darkness.', '平衡不需要两个相等的半边。页面像一架以垂直中轴为支点的跷跷板。每一侧起作用的是重量乘以距离，而重量随面积和深浅增加。'],
        ['So a small black square can hold a large pale circle, as long as it stands farther from the axis. This is asymmetric balance, the kind most modern layouts use.', '所以一个小小的黑色方块可以压住一个很大的浅色圆形，只要它离中轴更远。这就是不对称平衡，现代版面最常用的一种。'],
        ['Drag the square away from the axis until the beam is level.', '把方块从中轴往外拖，直到横梁放平。']],
      fig: { k: 'slide', min: 20, max: 180, step: 2, start: 36, label: ['Distance of the square from the axis', '方块到中轴的距离'], svg: (v, l) => lever(v, l), unit: v => String(v),
        read: (v, l) => { const r = torqueR(v) / torqueL; return r < .9 ? [false, ['The circle side is heavier: the page tips left.', '圆形一侧更重：页面向左倾。'][l]] : r > 1.1 ? [false, ['The square side is heavier: the page tips right.', '方块一侧更重：页面向右倾。'][l]] : [true, ['Level. A square of 1,600 units at this distance holds a circle more than six times its area.', '放平了。面积1600的方块在这个距离上，压住了面积是它六倍多的圆形。'][l]]; } } },
    { id: 'kinds', k: 'how', h: ['Three kinds of balance', '三种平衡'],
      p: [['Symmetric balance mirrors the page across an axis: every weight has a twin. Asymmetric balance uses the lever: unequal things at unequal distances. Radial balance arranges things around a centre, like a wheel or a flower.', '对称平衡以一条轴线为镜：每个重量都有一个孪生兄弟。不对称平衡使用杠杆：不相等的东西放在不相等的距离上。放射平衡让内容围绕一个中心排列，像车轮或花朵。'],
        ['The same week of concerts is laid out here in all three ways. Nothing but the arrangement changes, and the poster says something different each time.', '这里把同一周的音乐会用三种方式各排了一次。除了排列，什么都没有变，海报传达的感觉却每次都不同。']],
      fig: { k: 'flip', states: [{ n: ['Symmetric', '对称'], key: 'sym', svg: l => sheetPic(sym(l), axis()) }, { n: ['Asymmetric', '不对称'], key: 'asym', svg: l => sheetPic(asym(l), axis()) }, { n: ['Radial', '放射'], key: 'radial', svg: l => sheetPic(radial(l), K.c(168, 186, 96, 'none', { stroke: NOTE, sw: .6, dash: '3 2.5' })) }] } },
    { id: 'why', k: 'why', h: ['Each kind says something', '每一种平衡都在说话'],
      p: [['Balance is not decoration. It tells the reader how to feel before a word is read. Symmetry looks settled and official, which is why invitations, diplomas and banknotes use it. Asymmetry looks alive and points somewhere, which suits a concert, a magazine, a home page. Radial balance holds the eye in one place, which suits a seal, a clock, a logo.', '平衡不是装饰。读者还没读到一个字，它已经在告诉读者该有什么感觉。对称显得安定而正式，所以请柬、证书和钞票都用它。不对称显得有活力、有方向，适合音乐会、杂志和网站首页。放射平衡把视线留在一个地方，适合印章、钟面和标志。'],
        ['An unbalanced page says something too: that nobody decided. The empty side looks forgotten, and the reader trusts the content a little less.', '失衡的页面也在说话：它说没有人做过决定。空着的那一侧像是被遗忘了，读者对内容的信任也少了一点。']],
      fig: { k: 'svg', svg: uses } },
    { id: 'judge', k: 'measure', h: ['Three ways to weigh a page', '称一称页面的三种方法'],
      p: [['Squint, or step back until the words blur. What is left is the masses, and a lean becomes obvious.', '眯起眼睛，或者退后到文字模糊为止。这时只剩下一块块的重量，页面往哪边倒一目了然。'],
        ['Mirror the page. You have grown used to your own layout; flipped, it is new again, and a page that leaned left now leans right, twice as visibly.', '把页面左右翻转。你已经看惯了自己的版面；翻转之后它又变成新的，原来向左倒的页面现在向右倒，倾斜显得加倍明显。'],
        ['Draw the vertical axis and weigh the halves: how much dark area lies on each side, and how far out. They do not have to be equal, they have to answer each other.', '画出垂直中轴，称一称两边：每一侧有多少深色面积，离中轴多远。两边不必相等，但必须互相呼应。']],
      fig: { k: 'flip', states: [{ n: ['Squint', '眯眼看'], key: 'squint', svg: l => tests(l, 'squint') }, { n: ['Mirror', '左右翻转'], key: 'mirror', svg: l => tests(l, 'mirror') }, { n: ['Weigh the halves', '称两边'], key: 'weigh', svg: l => tests(l, 'weigh') }] } },
    { id: 'optical', k: 'measure', h: ['Up and down are not equal', '上和下并不对等'],
      p: [['Left and right behave alike, top and bottom do not. We read weight as falling, so a form on the measured centre of a sheet looks as if it were sinking.', '左和右的表现相同，上和下却不一样。我们会把重量看成往下落，所以放在页面实测中心的图形，看起来像在下沉。'],
        ['The point that looks central, the optical centre, lies a little above the measured one. Picture framers have always known it: the lower border of a mount is cut wider than the upper one. Both squares here are the same; one is raised by 4 percent of the sheet.', '看起来居中的那个点叫视觉中心，它比实测中心略高。装裱师傅一向知道这一点：卡纸下边总是留得比上边宽。这里的两个方块完全相同，其中一个抬高了页面高度的4%。']],
      fig: { k: 'duo', a: () => centre(0, true), b: () => centre(12, true), cap: [['On the measured centre: looks low', '在实测中心：看起来偏低'], ['Raised 4 percent: looks centred', '抬高4%：看起来居中']] } },
    { id: 'tension', k: 'break', h: ['Tipping the page on purpose', '故意让页面倾斜'],
      p: [['Balance is rest. When the message is not restful, a good designer breaks it. Weight piled against one edge, a form cut by the trim, a wide empty field in front of it: the page starts to move.', '平衡意味着静止。当要传达的信息并不平静时，好的设计师会打破它。把重量堆向一侧边缘，让图形被裁切边切掉，在它前面留出一大片空白：页面就动了起来。'],
        ['This poster announces the last night. The numeral leaves through the right edge and nothing answers it. It works because it is extreme and because everything else is in order: one size of text, one margin, one colour. A slight lean looks like a mistake. A decided one looks like speed.', '这张海报宣布的是最后一夜。数字从右侧边缘冲出页面，另一侧没有任何东西与它呼应。它之所以成立，是因为做得足够极端，而且其余一切都很整齐：一种正文字号、一条边距、一种颜色。轻微的倾斜像失误，果断的倾斜才像速度。']],
      fig: { k: 'svg', svg: l => sheetPic(tense(l)) } },
    { id: 'newtypo', k: 'real', h: ['The case for asymmetry', '为不对称辩护'],
      p: [['In 1928 the young typographer Jan Tschichold published a handbook for printers that attacked the centred page. Symmetry, he argued, forces every text into the same shape, whatever it says. An asymmetric page can follow the content: the important thing large and out of the centre, the rest hung from a few axes.', '1928年，年轻的字体排印师扬·奇肖尔德出版了一本写给印刷工人的手册，书中批评了居中的页面。他认为，无论文字说的是什么，对称都把它们塞进同一个形状。不对称的页面则可以跟随内容：重要的东西放大并离开中心，其余内容挂在少数几条轴线上。'],
        ['The poster here is the game’s own, drawn in that manner: a sans-serif in lower case, one red bar as the axis, thin rules, and white space as an active part.', '这里的海报是游戏自己画的，采用了那种手法：小写的无衬线字体，一条红色竖条作为轴线，细线，以及主动参与构图的留白。']],
      src: ['The idea is from Jan Tschichold, Die neue Typographie, Berlin, 1928. The picture is the game’s own, in that manner.', '观点出自扬·奇肖尔德《新字体排印》，柏林，1928年。图为游戏自绘，仅采用其手法。'], fig: { k: 'svg', svg: newTypo } },
    { id: 'penguin', k: 'real', h: ['The return of the centre', '回到中轴'],
      p: [['The same Tschichold changed his mind. From 1947 to 1949 he redesigned the books of Penguin in London, and there he chose centred, symmetric typography for hundreds of covers and title pages, set with great care in letterspaced capitals.', '同一位奇肖尔德后来改变了看法。1947年至1949年，他在伦敦重新设计企鹅出版社的图书，为数百种封面和扉页选择了居中、对称的排印，并用拉开字距的大写字母精心排成。'],
        ['His reason was practical: a novel is quiet, continuous reading, and a centred title page suits it. Neither kind of balance is the modern one or the correct one. The content decides.', '他的理由很实际：小说是安静而连续的阅读，居中的扉页正合适。没有哪一种平衡才算现代，也没有哪一种才算正确。由内容决定。']],
      src: ['The idea is from Jan Tschichold’s work for Penguin Books, London, 1947 to 1949. The picture is the game’s own, in that manner.', '观点出自扬·奇肖尔德为伦敦企鹅出版社所做的设计，1947年至1949年。图为游戏自绘，仅采用其手法。'], fig: { k: 'svg', svg: classic } },
    { id: 'miss', k: 'miss', h: ['Almost is the mistake', '差一点，才是失误'],
      p: [['The commonest failure is not imbalance but indecision. A layout that is nearly symmetric, with one line or one shape a few units off the axis, reads as an error, because the eye measures a mirror very exactly.', '最常见的失败不是失衡，而是犹豫。一个几乎对称的版面，只要有一行字或一个图形偏离轴线几个单位，看上去就是出错，因为眼睛对镜像的测量非常精确。']],
      list: [['Centring everything because it is the default, not because the content is formal.', '把所有内容居中，只因为那是默认设置，而不是因为内容需要正式感。'], ['Everything heavy on one side and nothing to answer it.', '重的东西全在一侧，另一侧没有任何呼应。'], ['Filling every corner so the page “balances”: four equal weights cancel out and nothing leads.', '为了“平衡”把四个角都填满：四个相等的重量互相抵消，没有主角。'], ['A symmetric page with one element slightly off the axis.', '对称的页面上有一个元素略微偏离轴线。']],
      fig: { k: 'duo', bad: l => sheetPic(sym(l, 1), axis()), good: l => sheetPic(sym(l), axis()) } },
    { id: 'look', k: 'look', h: ['What to look for', '测验时看什么'],
      p: [['In the test you will name the kind of balance, judge which side of a page is heavier, and tell a decided imbalance from a mistake.', '测验会让你说出平衡的种类，判断页面哪一侧更重，并分清果断的失衡和失误。']],
      list: [['Find the axis first. Is the page mirrored across it, levered around it, or built around a point?', '先找轴线。页面是沿它镜像，绕它用杠杆取得平衡，还是围绕一个点展开？'], ['Weight grows with size, with darkness and with distance from the axis.', '重量随面积、深浅以及到轴线的距离增加。'], ['A small dark form far out can hold a large pale form near the axis.', '远处的深色小图形，可以压住靠近轴线的浅色大图形。'], ['The optical centre lies a little above the measured centre.', '视觉中心比实测中心略高。'], ['Slightly off looks wrong. Decidedly off, with everything else in order, looks intended.', '略微偏离显得出错。果断偏离而其余一切整齐，才显得有意。']],
      fig: { k: 'svg', svg: l => tests(l, 'weigh') } }
  ],
  cards: [
    { id: 'c1', at: 'lever', q: ['Which page is balanced?', '哪一页是平衡的？'], a: 0,
      pics: [() => frame(K.r(42, 66, 96, 108, GREY) + K.c(206, 120, 14, INK)), () => frame(K.r(20, 126, 80, 94, GREY) + K.c(128, 196, 22, INK)), () => frame(K.r(132, 20, 88, 100, INK) + K.c(196, 180, 20, GREY))],
      why: ['The large pale block stands close to the axis and the small black disc far out on the other side: unequal weights at unequal distances. In the other two pages every weight lies on one side and nothing answers it.', '浅色大块靠近中轴，黑色小圆在另一侧的远处：不相等的重量放在不相等的距离上。另外两页的重量都在同一侧，没有任何呼应。'] },
    { id: 'c2', at: 'kinds', q: ['Which kind of balance holds this poster together?', '这张海报靠哪一种平衡站稳？'], fig: l => sheetPic(radial(l)), opts: [['Symmetric', '对称'], ['Asymmetric', '不对称'], ['Radial', '放射']], a: 2,
      why: ['The seven discs stand at equal distances around one centre, like the numerals of a clock. That is radial balance.', '七个圆点以相等的距离围绕同一个中心排列，就像钟面上的数字。这是放射平衡。'], wrong: [['It is also mirrored left to right, but what organises it is the centre point: turn it by one step and it still holds.', '它左右也是镜像的，但组织它的是中心点：把它转动一格，它依然成立。'], null, null] },
    { id: 'c3', at: 'kinds', q: ['Which kind of balance holds this poster together?', '这张海报靠哪一种平衡站稳？'], fig: l => sheetPic(asym(l)), opts: [['Symmetric', '对称'], ['Asymmetric', '不对称'], ['Radial', '放射']], a: 1,
      why: ['Nothing is mirrored. A heavy title at the top left is answered by a red disc at the bottom right: unequal things across a diagonal.', '没有任何镜像。左上角沉重的标题由右下角的红色圆形来呼应：不相等的东西隔着对角线互相平衡。'] },
    { id: 'c4', at: 'lever', q: ['The black square is far smaller than the grey circle, yet the beam is level. Why?', '黑色方块比灰色圆形小得多，横梁却是平的。为什么？'], fig: l => lever(levAt, l), a: 0,
      opts: [['It is darker and stands farther from the axis', '它颜色更深，离中轴也更远'], ['It stands higher on the page', '它在页面上的位置更高'], ['Small shapes always weigh more', '小图形总是更重']],
      why: ['Weight grows with darkness, and its pull grows with distance from the axis. The square has less area, but it is black and stands about twice as far out.', '重量随深浅增加，拉力随到中轴的距离增加。方块面积更小，但它是黑色的，离中轴大约远一倍。'], wrong: [null, ['Both forms stand at the same height here.', '这里两个图形的高度相同。'], ['Size adds weight: a larger form of the same tone is heavier.', '面积增加重量：同样深浅的图形，越大越重。']] },
    { id: 'c5', at: 'optical', q: ['The ticks mark the measured middle of each sheet. In which sheet does the square look centred from top to bottom?', '两侧的小刻度标出了页面的实测中线。哪一页里的方块在上下方向看起来居中？'], a: 1, pics: [() => centre(0, true), () => centre(12, true)],
      why: ['The square that sits a little above the ticks looks centred. The one exactly on them looks as if it were sinking, because the optical centre lies above the measured one.', '位置比刻度略高的方块看起来居中。正好对着刻度的那个像在下沉，因为视觉中心比实测中心高。'] },
    { id: 'c6', at: 'lever', make: R => { for (let k = 0; k < 40; k++) { const kind = Math.floor(R() * 3), s = scale(R, kind); if (s) return { ...s, q: ['The dashed line is the axis. Which side is heavier?', '虚线是中轴。哪一侧更重？'], opts: [['The circle side', '圆形一侧'], ['The square side', '方块一侧'], ['Neither: it is level', '两侧一样：它是平的']],
        why: ['Weight is area times darkness times distance from the axis. The numbers under the beam are the two products.', '重量等于面积乘以深浅乘以到中轴的距离。横梁下方的数字就是两侧的乘积。'] }; } return null; } },
    { id: 'c7', at: 'miss', q: ['This invitation is meant to be symmetric. What breaks it?', '这张请柬本应是对称的。是什么破坏了它？'], fig: l => sheetPic(sym(l, 1)), after: l => sheetPic(sym(l, 1), axis()), a: 0,
      opts: [['The disc and one line sit a little off the axis', '圆形和其中一行字略微偏离了轴线'], ['The title is too large', '标题太大'], ['It uses two colours', '它用了两种颜色']],
      why: ['With the axis drawn in, the disc and the line with the dates are a few units off it. In a mirrored layout the eye notices the smallest slip.', '画出轴线就能看到，圆形和日期那一行偏离了几个单位。在镜像的版面里，眼睛会注意到最小的偏差。'] },
    { id: 'c8', at: 'tension', q: ['Everything is pushed against the right edge and nothing answers it. The poster announces the last night. Is the imbalance a mistake?', '所有内容都挤向右侧边缘，另一侧没有任何呼应。这张海报宣布的是最后一夜。这种失衡是失误吗？'], fig: l => sheetPic(tense(l)), a: 0,
      opts: [['No. It is decided and extreme, and it says hurry', '不是。它果断而极端，传达的是紧迫'], ['Yes. Every page must be level', '是。每一页都必须放平'], ['Yes. The left side needs a second picture', '是。左侧还需要第二张图']],
      why: ['The numeral leaves through the trim, and the rest of the page is in strict order. A decided imbalance creates movement; only a slight, undecided one reads as an error.', '数字冲出了裁切边，页面其余部分严格整齐。果断的失衡带来动感；只有轻微、犹豫的失衡才显得出错。'] }
  ] });
})(globalThis);
