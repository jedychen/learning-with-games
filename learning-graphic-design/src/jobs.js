/* The nine jobs. Each one is a real piece of work with a problem: see it, train the skill, then fix the piece yourself.
   doc(lang, 'bad') is what the client brings. doc(lang, 'fix') is one possible solution, used by "show me one way" and by the tests.

   Every piece stands on the page system of core.js:
     type    12, 18, 27, 40, 60, 90 (GD.SCALE). The article is a reading page: 11 and 14 on lines 22 apart, under a headline of 40.
     space   every top edge and every gap is a multiple of 6. Display type is set solid (Chinese a little looser), text at 1.5.
     grid    a sheet of 360 wide has a margin of 30 and six columns of 40: lines at 30, 82, 134, 186, 238, 290, the right margin at 330.
             The card (360 by 216) and the label (360 by 360) use the same columns. The other formats state their own grid below.
     colour  the house palettes (GD.THEMES), or colours made the same way with GD.oklch.
   The client's version keeps the same parts, sizes and colours wherever the job is not about them: it is wrong in what the job teaches. */
(function (root) {
'use strict';
const G = root.GD || require('./core.js');
const ok = G.oklch, TH = {}; for (const t of G.THEMES) TH[t.id] = t;
const WHITE = '#FFFFFF';
/* a line of type and a shape. What is not given takes the house value: display type set solid, 18 on lines of 24, 12 on lines of 18. */
const T = (id, t, x, y, size, o) => ({ id, role: id === 'title' || id === 'sub' || id === 'body' ? id : 'meta', group: id, t, x, y, size, weight: 400, font: 'sans', color: '#141414', align: 'l', lead: size >= 40 ? 1 : size >= 18 ? 4 / 3 : 1.5, track: 0, ...o });
/* `r` rounds the corners: 999 makes a disc. A list of corners also works: LR is a leaf that grows to the upper right, LL one that grows to the upper left,
   BOWL is a half disc with its flat side up, ARCH a round-headed window */
const LR = '999px 0', LL = '0 999', BOWL = '0 0 999px 999', ARCH = '999px 999px 0 0';
const R = (id, x, y, w, h, color, o) => ({ id, type: 'rect', x, y, w, h, color, ...o });
/* Chinese display type needs a little more room between its lines than Latin */
const solid = (lang, size) => !lang ? 1 : size >= 90 ? 16 / 15 : 1.1;

const JOBS = [
/* A morning in the garden: the sun stands on a field of green. The title fills the sheet, the facts are small on the field. */
{ id: 'flyer', icon: 'A', must: ['hier', 'levels', 'overlap'], hue: 140,
  n: ['The flyer nobody reads', '没人看的传单'], who: ['Green Street community garden', '绿街社区花园'], skill: ['Hierarchy', '主次'],
  q: ['Everything on this flyer is true and spelled right. Why does nobody stop to read it?', '这张传单上的信息都正确，也没有错字。为什么没有人停下来看？'],
  learn: ['A reader gives a flyer about two seconds. In that time the eye looks for the biggest, darkest thing. If everything is the same size, nothing is first, and the eye leaves. Hierarchy means deciding the order for the reader: one thing first, a few things second, the rest small. The difference has to be bold. A title that is only a little larger looks like a mistake, so make it at least 1.5 times the next size.', '试着只看这张传单两秒钟。你最先注意到什么？如果所有文字都一样大，读者就很难分清主次。先挑出最重要的一条信息，用最大字号突出它。再把时间、地点等关键信息排在第二层，其余细节可以小一些。这次练习要求最大字号至少是第二大字号的1.5倍。'],
  like: ['Think of a newspaper front page: one headline you can read from across the street, then smaller headlines, then the text.', '想一想报纸头版：一个隔着马路都能看清的大标题，然后是小标题，最后才是正文。'],
  task: ['Make “Plant Swap” the clear first read. Use no more than 4 sizes.', '让“植物交换日”成为第一眼看到的内容。字号不超过4种。'],
  steps: [{ k: 'ab', pool: ['weakHier', 'nearSizes'], n: 6 }, { k: 'studio' }],
  pal: [TH.pine.ink, TH.pine.acc, ok(.83, .15, 85), TH.pine.bg, WHITE],
  /* The seedling grows out of the field in front of the sun, on the axis of columns four to six; its leaves are squares of 48 and 36 with two round corners. */
  doc(lang, v) { const F = v === 'fix', th = TH.pine, lead = lang ? 16 / 15 : 1, hT = F ? 180 * lead : 18, fact = (id, t, i, o) => T(id, t, 30, F ? [354, 372, 390, 432][i] : [348, 372, 396, 426][i], F ? 12 : 18, { group: 'info', weight: F ? 400 : 700, color: th.bg, pin: true, ...o });
    return { w: 360, h: 480, bg: th.bg, els: [R('sun', 186, 264, 144, 144, ok(.83, .15, 85), { r: 999 }),
      R('stem', 255, 264, 6, 78, th.acc), R('leaf1', 207, 288, 48, 48, th.acc, { r: LL }), R('leaf2', 261, 288, 48, 48, th.acc, { r: LR }), R('leaf3', 219, 258, 36, 36, th.acc, { r: LL }), R('leaf4', 261, 258, 36, 36, th.acc, { r: LR }), R('field', 0, 336, 360, 144, th.acc),
      /* the title wraps into two lines of 90 once it is large. The Chinese one holds two invisible word joiners, so that it can only break after 植物 */
      T('title', ['Plant Swap', '植物交\u2060换\u2060日'], 30, 30, F ? 90 : 18, { group: 'head', weight: 700, color: th.ink, lead, track: F && !lang ? -.02 : 0, w: 300 }),
      T('sub', ['Bring a plant, take a plant', '带一盆来，换一盆走'], 30, (F ? 42 : 36) + hT, 18, { group: 'head', weight: F ? 400 : 700, color: th.ink }),
      fact('date', ['Sunday 6 April, 10 am to 1 pm', '4月6日 周日 10:00–13:00'], 0, { weight: 700 }), fact('place', ['Green Street community garden', '绿街社区花园'], 1), fact('note', ['Free. Everyone is welcome.', '免费参加，欢迎所有人。'], 2), fact('foot', ['greenstreet.example', 'greenstreet.example'], 3)] }; } },

/* 360 by 216, the same columns as a sheet. Name and address hang on the left margin, the studio ends on the right one.
   The bowl, a half disc on a foot, hangs on the right margin and stands on the last line of the address. */
{ id: 'card', icon: 'B', must: ['edges', 'margin', 'overlap'], hue: 18,
  n: ['The card that looks cheap', '显得廉价的名片'], who: ['Maya Okafor, ceramic artist', '陶艺师 欧可馨'], skill: ['Alignment', '对齐'],
  q: ['Good paper, a nice typeface, and it still looks home-made. What gives it away?', '纸张很好，字体也不错，看起来却像是自己随手做的。问题出在哪里？'],
  learn: ['On this card every line starts somewhere slightly different. The eye notices, even when the mind does not, and reads it as careless. Alignment means every element shares an invisible line with another one. Choose very few lines, at most three, and hang everything on them. The worst case is “almost aligned”: two edges a few units apart look like an accident. Either line them up exactly or move them clearly apart. Keep text away from the edge too, by at least 7% of the short side.', '看看这张名片，每行文字的起点都稍有偏差，显得有些凌乱。试着选出最多三条参考线，把各个元素的边缘对齐到这些线上。两条边如果只差几个单位，很容易让人以为是排版失误。要么完全对齐，要么明显错开。文字也要离开纸边，距离至少是短边的7%。'],
  like: ['Like hanging pictures on a wall: three frames with their tops on one line look planned. The same frames each a finger higher or lower look like nobody measured.', '就像在墙上挂画：三幅画的上沿在一条线上，看起来是有安排的。同样三幅画各自高一指或低一指，就像没人量过。'],
  task: ['Hang everything on at most 3 lines, with nothing “almost aligned”. Keep all text at least 15 from the edge.', '把所有内容挂在最多3条线上，不要出现“差一点对齐”。所有文字距离纸边至少15。'],
  steps: [{ k: 'ab', pool: ['misalign', 'cramped'], n: 6 }, { k: 'eye', tasks: ['align', 'align', 'centre', 'align', 'centre', 'align'] }, { k: 'studio' }],
  pal: [TH.vermilion.ink, ok(.52, .13, 40), ok(.5, .02, 60), TH.vermilion.bg, WHITE],
  doc(lang, v) { const F = v === 'fix', th = TH.vermilion, clay = ok(.52, .13, 40), c = (id, t, x, y) => T(id, t, F ? 30 : x, y, 12, { group: 'c', color: th.ink });
    return { w: 360, h: 216, bg: th.bg, els: [R('bowl', 210, 120, 120, 60, clay, { r: BOWL }), R('foot', 250, 180, 40, 6, clay),
      T('name', ['Maya Okafor', '欧可馨'], 30, 30, 27, { role: 'title', group: 'id', font: 'serif', color: th.ink, lead: 10 / 9 }), T('role', ['Ceramic artist', '陶艺师'], F ? 30 : 36, 66, 12, { group: 'id', color: th.ink }),
      c('phone', ['+44 117 555 0142', '+86 571 5550 0142'], 33, 132), c('email', ['maya@kilnandclay.example', 'maya@kilnandclay.example'], 26, 150), c('addr', ['12 Mill Lane, Bristol', '杭州市 磨坊巷12号'], 38, 168),
      T('brand', ['Kiln & Clay', '窑与土工作室'], F ? 330 : 351, F ? 36 : 9, 12, { weight: 700, color: clay, align: 'r' })] }; } },

/* The blue door stands at the right, on columns five and six: two arched windows, a knob, two panels. Names hang on the left margin, prices end on one line at the end of column three.
   The client set every row the same distance apart; the fix only opens the space between the groups. */
{ id: 'menu', icon: 'C', must: ['prox', 'margin', 'overlap'], hue: 215,
  n: ['The menu you have to decode', '需要“破译”的菜单'], who: ['Blue Door Café', '蓝门咖啡馆'], skill: ['Proximity and space', '亲密性与留白'],
  q: ['Every line is aligned and readable. So why do customers keep asking which drinks are coffee and which are tea?', '每一行都对齐了，也都看得清。那为什么顾客总在问哪些是咖啡、哪些是茶？'],
  learn: ['Here every gap is the same, so a heading sits exactly as far from the list above it as from its own list. Nothing says what belongs to what. Proximity is the rule that things placed close together are read as one group. So space is information: small gaps inside a group, clearly larger gaps between groups. A useful measure is that gaps inside a group are at most 60% of the smallest gap between groups. Empty space is not waste. It is the wall between rooms.', '这里的小标题离上下两组列表一样近。你能一眼看出它属于哪一组吗？读者往往把靠得近的内容看作一组，这就是亲密性原则。把小标题移近它所说明的列表，再拉开各组之间的距离。本题要求组内间距不超过最小组间距的60%。'],
  like: ['Like people at a party: you can tell who came together by how close they stand, without anyone telling you.', '就像聚会上的人群：不用任何人介绍，看谁站得近，就知道谁是一起来的。'],
  task: ['Pull each heading close to its own list, and push the groups apart. Turn on “Move the ones below too” to shift a whole block at once.', '把每个小标题拉近它自己的列表，再把各组推开。打开“连同下面的一起移动”，可以一次移动一整块。'],
  steps: [{ k: 'ab', pool: ['farApart', 'cramped', 'misalign'], n: 6 }, { k: 'eye', tasks: ['gaps', 'gaps', 'align', 'gaps', 'centre', 'gaps'] }, { k: 'studio' }],
  pal: [TH.cobalt.ink, TH.cobalt.acc, ok(.5, .03, 255), TH.cobalt.bg, WHITE],
  doc(lang, v) { const F = v === 'fix', th = TH.cobalt, Y = F ? [186, 216, 246, 276, 330, 360, 390, 432] : [186, 216, 246, 276, 306, 336, 366, 396];
    const head = (id, g, t, i) => T(id, t, 30, Y[i], 18, { role: 'sub', group: g, weight: 700, color: th.acc }), row = (id, g, t, p, i) => [T(id, t, 30, Y[i], 18, { group: g, color: th.ink }), T('p' + id, p, 192, Y[i], 18, { group: g, color: th.ink, align: 'r' })];
    return { w: 360, h: 480, bg: th.bg, els: [R('door', 238, 192, 92, 258, th.acc), R('win1', 250, 204, 30, 114, th.bg, { r: ARCH }), R('win2', 288, 204, 30, 114, th.bg, { r: ARCH }), R('knob', 250, 336, 12, 12, th.bg, { r: 999 }), R('pan1', 250, 366, 30, 72, th.bg, { line: 1.5 }), R('pan2', 288, 366, 30, 72, th.bg, { line: 1.5 }),
      T('title', ['Blue Door\nCafé', '蓝门\n咖啡馆'], 30, 30, 60, { weight: 700, font: 'serif', color: th.acc, lead: solid(lang, 60) }),
      head('h1', 'a', ['Coffee', '咖啡'], 0), ...row('a1', 'a', ['Espresso', '浓缩咖啡'], ['3.00', '18'], 1), ...row('a2', 'a', ['Flat white', '澳白'], ['4.00', '28'], 2), ...row('a3', 'a', ['Filter coffee', '手冲咖啡'], ['3.50', '32'], 3),
      head('h2', 'b', ['Tea', '茶'], 4), ...row('b1', 'b', ['Green tea', '龙井绿茶'], ['3.00', '22'], 5), ...row('b2', 'b', ['Masala chai', '香料奶茶'], ['4.00', '26'], 6),
      T('foot', ['Oat milk + 0.50', '换燕麦奶 + 3'], 30, Y[7], 12, { color: th.ink, pin: true })] }; } },

/* Everything on the centre axis. The names are the picture: one serif at 90. Two rings stand between the names and the facts. */
{ id: 'invite', icon: 'D', must: ['fonts', 'track', 'overlap'], hue: 330,
  n: ['The invitation with five voices', '有五种声音的请柬'], who: ['Lena and Sam', '林娜与山姆'], skill: ['Typefaces', '字体'],
  q: ['Each typeface here was chosen because it is beautiful. Why does the whole thing feel like a ransom note?', '这里的每一种字体都是因为好看才选的。为什么放在一起却像一封拼贴出来的信？'],
  learn: ['A typeface is a voice. Five typefaces on one small card are five people talking at once. Use one family, or two with clearly different jobs: one for the names, one for the details. Get variety from size and weight instead. Letter-spacing is the second trap. Lower-case words are drawn to fit together, so stretching them breaks the word shapes that we read by. Only capitals like extra room: 0.04 to 0.2 em makes them calmer and easier to read.', '字体是一种声音。一张小卡片上有五种字体，就像五个人同时说话。使用一个字体家族，或者两种分工明确的字体：一种用于名字，一种用于细节。变化可以来自字号和粗细。字距是第二个陷阱。小写单词在设计时就已经紧密配合，拉开字距会破坏我们阅读时依靠的词形。只有全大写的英文需要多一点空间：加宽0.04到0.2em，会显得更平稳，也更容易读。'],
  like: ['Like clothes: one good outfit with a single accent looks considered. Wearing every favourite piece at once does not.', '就像穿衣服：一套得体的衣服加一处点缀，显得讲究。把所有喜欢的单品同时穿上，就不是这样了。'],
  task: ['Use at most 2 typefaces. Remove the stretched letter-spacing. In English, give the capitals 0.04 to 0.2 em.', '最多使用2种字体。去掉被拉开的字距。英文全大写的文字加宽0.04到0.2em。'],
  steps: [{ k: 'quiz', kind: 'font', n: 8 }, { k: 'ab', pool: ['manyFonts', 'stretch', 'capsTight', 'nearSizes'], n: 6 }, { k: 'kern', n: 4 }, { k: 'studio' }],
  pal: [TH.plum.ink, TH.plum.acc, ok(.5, .03, 345), TH.plum.bg, WHITE],
  doc(lang, v) { const F = v === 'fix', th = TH.plum, f = (a, b) => F ? a : b, yS = lang ? 270 : 258, yR = (yS + 24 + 378) / 2 - 18, c = (id, t, y, size, o) => T(id, t, 180, y, size, { color: th.ink, align: 'c', ...o });
    return { w: 360, h: 480, bg: th.bg, els: [R('ring1', 150, yR, 36, 36, th.acc, { r: 999, line: 1.5 }), R('ring2', 174, yR, 36, 36, th.acc, { r: 999, line: 1.5 }),
      c('over', ['YOU ARE INVITED', '诚挚邀请'], 48, 12, { group: 'head', weight: 700, font: f('sans', 'slab'), color: th.acc, track: F && !lang ? .1 : 0 }),
      c('title', ['Lena\n& Sam', '林娜\n与山姆'], 72, 90, { group: 'head', font: f('serif', 'script'), lead: solid(lang, 90) }),
      c('sub', ['are getting married', '我们结婚了'], yS, 18, { group: 'head', font: f('serif', 'display'), track: f(0, .25) }),
      c('date', ['Saturday 21 June at 3 pm', '6月21日 周六 15:00'], 378, 12, { group: 'info', weight: 700, font: f('sans', 'mono') }), c('place', ['The Orchard House, Kent', '果园小屋'], 396, 12, { group: 'info', font: f('sans', 'serif') }),
      c('rsvp', ['Please reply by 1 May', '请于5月1日前回复'], 432, 12, { group: 'foot', font: f('sans', 'serif'), pin: true })] }; } },

/* 480 by 600: a margin of 36 and seven columns of 48, lines at 36, 96, 156 ... 396, the right margin at 444. All type hangs on the second line,
   so the page keeps a wide left margin, as its text asks. The small picture on the field is a page and its text block, with margins that grow from the spine to the foot. Reading sizes: 11 and 14 on lines 22 apart. */
{ id: 'article', icon: 'E', must: ['measure', 'lead', 'overlap'], hue: 265,
  n: ['The page that tires the eyes', '让眼睛疲劳的页面'], who: ['Margin, a small magazine', '小型杂志《页边》'], skill: ['Typesetting', '排版'],
  q: ['The text is interesting. Why do readers give up after the third line?', '文章内容很有意思。为什么读者读到第三行就放弃了？'],
  learn: ['Reading is a physical act: the eye travels along a line, then jumps back to find the next one. If the line is too long, the eye gets lost on the way back and lands on the wrong line. If lines sit too close, they blur into a grey block. Two numbers fix most pages. Line length: 45 to 75 characters for English, 18 to 38 for Chinese. Line height: 1.35 to 1.75 times the size for paragraphs. Large titles are the opposite: they need tight lines, 1.0 to 1.3.', '读完一行，视线要移回下一行的开头。每行太长，换行时容易串行。上下两行挤得太近，文字又容易糊成一片。排正文时，先检查行长和行高。行长：英文每行45到75个字符，中文每行18到38个字。行高：正文是字号的1.35到1.75倍。大标题正好相反，行距要紧，1.0到1.3倍。'],
  like: ['Like swimming lengths: a pool that is too long leaves you tired before the turn, and lanes that are too narrow make you bump into the next swimmer.', '就像在泳池里游泳：泳道太长，还没到转身就累了；泳道太窄，就会碰到旁边的人。'],
  task: ['Set the paragraph so a line has 45 to 75 characters (18 to 38 in Chinese) and a line height of 1.35 to 1.75.', '调整正文，使每行有18到38个字（英文45到75个字符），行高在1.35到1.75之间。'],
  steps: [{ k: 'ab', pool: ['longLine', 'shortLine', 'tightLead', 'looseLead'], n: 6 }, { k: 'set', n: 3 }, { k: 'studio' }],
  pal: [ok(.22, .035, 285), ok(.43, .19, 288), ok(.5, .03, 285), ok(.97, .008, 290), WHITE],
  doc(lang, v) { const F = v === 'fix', bg = ok(.97, .008, 290), ink = ok(.22, .035, 285), acc = ok(.43, .19, 288), Y = lang ? 402 : 342;   /* the first line of the text: the Chinese text is shorter, so its field is taller */
    return { w: 480, h: 600, bg, els: [R('field', 0, 0, 480, Y - 36, acc), R('sheet', 396, 36, 48, 64, bg), R('block', 402, 44, 32, 42, acc),
      T('by', ['BY KOFI MENSAH', '作者 孟科菲'], 96, 36, 11, { group: 'by', weight: 700, color: bg, lead: 12 / 11, track: lang ? 0 : .08 }),
      T('title', ['The quiet\npower of\nmargins', '页边距的\n安静力量'], 96, lang ? 210 : 102, 60, { group: 'head', weight: 700, font: 'serif', color: bg, lead: solid(lang, 60) }),
      T('body', ['A margin looks like nothing, and that is its strength. It is the frame that tells the eye where the page begins and ends. Old books were given wide margins so that thumbs could hold the page without covering the words, and so that readers had room to write their own notes. Today a margin does the same quiet work on a screen. It keeps the text away from the noise around it. When a page feels crowded, the cure is rarely a smaller typeface. It is usually a little more room at the edges.', '页面四周留出的空白像一道边框，勾勒出正文的范围。过去的书留出很宽的页边距，这样拇指拿着书页时不会遮住文字，读者也有地方写下自己的批注。在屏幕上，页边距也能把正文和周围的内容隔开，减少干扰。当一个页面显得拥挤时，解决办法很少是把字缩小，通常是在四周多留一点空间。'], F ? 96 : 36, Y, F ? 14 : 9, { font: 'serif', color: ink, w: F ? 348 : 408, lead: F ? 11 / 7 : 1.1 })] }; } },

/* 360 by 360, the columns of a sheet. The owl is two rings and a beak: each eye spans three columns. One hue in three lightnesses: espresso, cream and amber. */
{ id: 'brand', icon: 'F', must: ['colors', 'contrast'], hue: 28,
  n: ['The label that shouts', '大声叫喊的包装'], who: ['Morning Owl coffee roasters', '晨鸮咖啡烘焙'], skill: ['Colour', '色彩'],
  q: ['The owner wanted the bag to be noticed, so every part got its own bright colour. Why does it look cheaper than the plain bag next to it?', '店主希望包装引人注意，于是每个部分都用了一种鲜艳的颜色。为什么它看起来反而比旁边的素色包装廉价？'],
  learn: ['Colour is felt before anything is read. Six bright colours fight for the same attention, so none of them wins and the brand has no colour of its own. A colour has three dials: hue (which colour), saturation (how vivid) and lightness (how light). Good palettes change the second and third dials far more than the first. Keep to at most 3 hues, and often 1 is enough: one hue in several lightnesses already gives a whole palette. A common split is 60% a quiet main colour, 30% a second, 10% an accent.', '人在阅读之前，先感受到的是颜色。如果六种鲜艳的颜色都很抢眼，读者反而很难记住品牌的主色。一种颜色有三个旋钮：色相（哪种颜色）、饱和度（有多鲜艳）和明度（有多亮）。好的配色更多地调整后两个旋钮，而不是第一个。最多使用3种色相，很多时候1种就够了：同一种色相配上几种不同的明度，就已经是一整套配色。常见的比例是60%安静的主色，30%辅助色，10%强调色。'],
  like: ['Like seasoning: salt makes food taste more like itself. Six spices at full strength taste of nothing in particular.', '就像调味：盐让食物更像它自己。六种香料全部放到最重，反而尝不出什么味道。'],
  task: ['Bring the label down to at most 3 hues, and make every text readable (4.5:1, or 3:1 for large text).', '把包装的色相减少到最多3种，并让每一处文字都清晰可读（4.5:1，大字3:1）。'],
  steps: [{ k: 'hue', n: 5 }, { k: 'wheel', n: 5 }, { k: 'quiz', kind: 'scheme', n: 8 }, { k: 'studio' }],
  pal: [ok(.25, .035, 55), ok(.95, .025, 85), ok(.76, .14, 70), ok(.46, .09, 55), WHITE, '#111111'],
  doc(lang, v) { const F = v === 'fix', c = (a, b) => F ? a : b, dark = ok(.25, .035, 55), cream = ok(.95, .025, 85), amber = ok(.76, .14, 70);
    /* the client's colours: one for each part, all of them at full strength */
    const yel = ok(.9, .16, 98), teal = ok(.62, .11, 200), ora = ok(.68, .19, 48), pur = ok(.48, .2, 310), gre = ok(.7, .19, 140), red = ok(.6, .22, 27);
    return { w: 360, h: 360, bg: c(cream, yel), els: [R('band', 0, 0, 360, 276, c(dark, teal)), R('eye1', 30, 30, 144, 144, c(cream, WHITE), { r: 999, line: 42 }), R('eye2', 186, 30, 144, 144, c(cream, WHITE), { r: 999, line: 42 }), R('beak', 168, 162, 24, 24, c(amber, ora), { rot: 45 }),
      T('title', ['Morning Owl', '晨鸮咖啡'], 30, 192, 40, { group: 'head', weight: 700, font: 'serif', color: c(cream, ora), lead: 1.05 }), T('sub', ['Small-batch coffee roasters', '小批量咖啡烘焙'], 30, 240, 12, { group: 'head', color: c(amber, yel) }),
      T('origin', ['Ethiopia, Guji', '埃塞俄比亚 古吉'], 30, 294, 12, { group: 'info', weight: 700, color: c(dark, pur) }), T('notes', ['Peach, jasmine, honey', '蜜桃、茉莉、蜂蜜'], 30, 312, 12, { group: 'info', color: c(dark, gre) }),
      T('weight', ['250 g whole beans', '250克 咖啡豆'], 186, 294, 12, { group: 'info', weight: 700, color: c(dark, pur) }), T('foot', ['Roasted every Tuesday', '每周二新鲜烘焙'], 186, 312, 12, { group: 'info', color: c(dark, red), pin: true })] }; } },

/* 300 by 540, a phone screen: a margin of 24 and four columns of 54, lines at 24, 90, 156, 222, the right margin at 276.
   The sun spans columns three and four, the cloud columns two to four. The client's greys are the ink thinned until it looked elegant. */
{ id: 'app', icon: 'G', must: ['contrast'], hue: 222,
  n: ['The screen you cannot read outside', '在室外看不清的屏幕'], who: ['Skylark, a weather app', '天气应用“云雀”'], skill: ['Contrast', '对比度'],
  q: ['On the designer’s monitor this pale grey looked elegant. Why are people squinting at it on the street?', '在设计师的显示器上，这种浅灰色显得很优雅。为什么人们在街上要眯着眼睛看？'],
  learn: ['Readability can be measured. The contrast ratio compares how light two colours are, from 1:1 (the same colour) to 21:1 (black on white). Normal text needs 4.5:1. Large text, from size 24 or bold from 18.5, needs 3:1. Below that, people with weaker eyesight, an old phone, or the sun behind them cannot read it. Hue does not help: red on green can have almost no contrast, because the ratio only looks at lightness. To fix a weak pair, move one colour lighter or darker, not to a different hue.', '文字是否清晰，取决于多个因素，其中一项可以直接测量，就是文字和背景的对比度。两者相对亮度相同时，对比度为1:1，黑白之间则为21:1。本练习要求普通文字至少达到4.5:1，大号文字（字号至少为24，或粗体字号至少为18.5）至少达到3:1。对比度不足时，在强光下或旧屏幕上看字尤其吃力。即使是绿底红字，只要两者亮度接近，对比度也可能接近1:1。试着调亮背景或调暗文字，看看数值如何变化。'],
  like: ['Like speaking in a noisy room: it does not matter how nice your voice is if it is not louder than the background.', '就像在嘈杂的房间里说话：声音再好听，如果盖不过背景噪音，也没有人听得见。'],
  task: ['Make every text reach 4.5:1 against what is behind it (3:1 for the large temperature).', '让每一处文字与背景的对比度达到4.5:1（大号的温度数字达到3:1）。'],
  steps: [{ k: 'quiz', kind: 'aa', n: 8 }, { k: 'quiz', kind: 'same', n: 8 }, { k: 'ab', pool: ['lowContrast', 'manyColors'], n: 6 }, { k: 'studio' }],
  pal: [TH.cobalt.ink, ok(.5, .03, 255), TH.cobalt.acc, ok(.85, .16, 90), WHITE, ok(.95, .02, 240)],
  doc(lang, v) { const F = v === 'fix', c = (a, b) => F ? a : b, bg = ok(.95, .02, 240), ink = TH.cobalt.ink, grey = ok(.5, .03, 255), sun = ok(.85, .16, 90), pale = t => G.mix(bg, ink, t);
    return { w: 300, h: 540, bg, els: [R('sun', 156, 66, 168, 168, sun, { r: 999 }), R('puff', 132, 126, 84, 84, WHITE, { r: 999 }), R('puff2', 90, 150, 60, 60, WHITE, { r: 999 }), R('cloud', 66, 168, 186, 54, WHITE, { r: 999 }),
      T('hello', ['Good morning, Li', '早上好，小李'], 24, 30, 18, { group: 'top', color: c(grey, pale(.24)) }),
      T('temp', ['24°', '24°'], 24, 234, 90, { role: 'title', group: 'now', weight: 700, color: c(ink, pale(.16)), track: -.02 }), T('cond', ['Partly cloudy', '多云'], 24, 330, 18, { role: 'sub', group: 'now', weight: 700, color: c(ink, pale(.28)) }), T('more', ['Feels like 26° · Wind 8 km/h', '体感26° · 风速8公里/时'], 24, 360, 12, { group: 'now', color: c(grey, pale(.24)) }),
      R('btn', 24, 420, 252, 60, c(TH.cobalt.acc, sun), { r: 30 }), T('label', ['See the week', '查看一周天气'], 150, 438, 18, { group: 'btn', weight: 700, color: WHITE, align: 'c', pin: true }),
      T('cap', ['Updated 2 minutes ago', '2分钟前更新'], 150, 492, 12, { group: 'cap', color: c(grey, pale(.24)), align: 'c', pin: true })] }; } },

/* The grid of this job: a margin of 30, four columns of 66 and six rows of 60, gutters of 12. Column lines at 30, 108, 186, 264; row lines at 30, 102, 174, 246, 318, 390.
   The red field fills columns three and four over three rows; the title starts on row four, the small type on row six. */
{ id: 'swiss', icon: 'H', must: ['grid', 'fonts', 'edges', 'margin', 'overlap'], hue: 2,
  n: ['The Swiss poster', '瑞士风格海报'], who: ['Museum of Design', '设计博物馆'], skill: ['History and the grid', '设计史与网格'],
  q: ['In the 1950s a few designers in Zurich and Basel made posters that still look modern today. What did they do that others did not?', '20世纪50年代，苏黎世和巴塞尔的几位设计师做出的海报，今天看起来依然现代。他们做了哪些别人没有做的事？'],
  learn: ['They treated design as a way to pass on information, not to decorate it. Their method became the Swiss Style, also called the International Typographic Style. First, a grid: the page is divided into columns and rows, and every element starts on one of those lines, so order comes from the structure and not from taste. Second, one sans-serif typeface in a few sizes, set flush left with a ragged right edge. Third, asymmetry: a large empty area balances a small dense one. Fourth, very little colour, often black plus one. The result looks calm because every position has a reason. In this job you rebuild a poster on a grid of 4 columns and 6 rows.', '他们把设计看作传递信息的方法，而不是装饰信息的手段。他们的方法后来被称为瑞士风格，也叫国际主义平面设计风格。第一，网格：把页面分成若干列和行，每个元素都从其中一条线开始，秩序来自结构，而不是个人趣味。第二，只用一种无衬线字体和少数几个字号，左对齐，右边自然参差。第三，不对称：用一大片空白来平衡一小块密集的内容。第四，颜色很少，通常是黑色加一种颜色。成品看起来平静，是因为每个位置都有理由。在这项工作里，你要在4列6行的网格上重新排一张海报。'],
  like: ['Like a city laid out in blocks: you can still build any house you like, but every door opens onto a street, so nobody gets lost.', '就像按街区规划的城市：房子可以随意建造，但每扇门都开向一条街，所以没有人会迷路。'],
  task: ['Start every block of text on a column line and a row line. Use one typeface, and keep text at least 25 from the edge. Lines under a block may simply follow it.', '让每一块文字都从一条列线和一条行线开始。只用一种字体，文字距离纸边至少25。同一块里后面的行可以直接跟在下面。'],
  steps: [{ k: 'quiz', kind: 'era', n: 8 }, { k: 'eye', key: 'spot', tasks: ['spot', 'spot', 'spot', 'spot', 'spot', 'spot'] }, { k: 'studio' }],
  pal: [TH.vermilion.ink, ok(.57, .22, 29), ok(.5, .01, 60), TH.vermilion.bg, WHITE],
  doc(lang, v) { const F = v === 'fix', th = TH.vermilion, red = ok(.57, .22, 29), grid = { m: 30, cols: 4, gut: 12, rows: 6 }, f = (a, b) => F ? a : b;
    const info = (id, t, x, y, o) => T(id, t, F ? 30 : x, F ? y - 288 : y + 30, 12, { group: 'info', color: th.ink, ...o });
    return { w: 360, h: 480, bg: th.bg, grid, els: [R('bar1', f(186, 108), f(0, lang ? -12 : 0), 66, 162, red), R('bar2', f(264, 186), f(0, lang ? -12 : 0), 66, 234, red),
      T('title', ['Order\n& Form', '秩序\n与形式'], f(30, 180), f(246, lang ? 222 : 240), f(90, 60), { group: 'head', weight: 700, font: f('sans', 'serif'), color: th.ink, align: f('l', 'c'), lead: solid(lang, f(90, 60)), track: F && !lang ? -.02 : 0 }),
      T('sub', ['Swiss posters\n1950 to 1970', '瑞士海报\n1950至1970'], f(30, 180), f(30, 360), 18, { role: 'meta', weight: f(700, 400), font: f('sans', 'script'), color: th.ink, align: f('l', 'c'), lead: 1.5 }),
      info('date', ['3 March to 28 June', '3月3日至6月28日'], 112, 390, { weight: 700 }), info('place', ['Museum of Design', '设计博物馆 B厅'], 124, 408), info('note', ['Open daily 10 to 18', '每日10:00至18:00开放'], 106, 426)] }; } },

/* An evening talk about letters: the picture is a letter, a single-storey a built from a ring and a stem, three columns wide. Everything hangs on the left margin; the speaker and the address stand on column four. */
{ id: 'poster', icon: 'I', must: GD_RULES(), hue: 8,
  n: ['The poster, start to finish', '从头到尾做一张海报'], who: ['City library, evening talks', '市图书馆 晚间讲座'], skill: ['Everything together', '综合运用'],
  q: ['This draft breaks almost every rule you have learned. Can you find them all without the list?', '这份草稿几乎违反了你学过的每一条规则。不看清单，你能把它们全部找出来吗？'],
  learn: ['A finished piece is all the earlier lessons applied at once, in an order that saves work. First decide what is read first, second and third. Then place everything on a few lines with generous margins. Then group related things with space. Then choose one or two typefaces. Then set the colours, and check the contrast last. Each decision narrows the next one, which is why designers rarely start with colour.', '这次要把前面学过的方法用在同一件作品里。先想清楚读者应该先看什么、再看什么。接着沿几条参考线对齐内容，留足页边距，用间距区分各组信息。选好一到两种字体后，再搭配颜色，最后检查对比度。按这个顺序做，前一步的决定能帮你缩小下一步的选择范围。'],
  like: ['Like cooking a full meal: the skill is not any single dish, it is getting everything to the table at the right moment.', '就像做一整桌饭：本事不在某一道菜，而在于让所有菜在合适的时间上桌。'],
  task: ['Pass all twelve checks. Try it first with the checklist hidden.', '通过全部十二项检查。先试试隐藏清单来完成。'],
  steps: [{ k: 'ab', pool: null, n: 8 }, { k: 'studio' }],
  pal: [TH.night.bg, TH.night.ink, TH.night.acc, ok(.7, .03, 270), WHITE, '#111111'],
  doc(lang, v) { const F = v === 'fix', th = TH.night, f = (a, b) => F ? a : b, hT = lang ? 132 : 120;
    const W = { title: ['Type\nMatters', '字体的\n力量'], sub: ['A talk about letters and why they move us', '一场关于文字为何打动人的分享'], who: ['with Ines Duarte', '主讲 杜伊内'], date: ['Thursday 18 September, 7 pm', '9月18日 周四 19:00'], place: ['City Library, room 2', '市图书馆 2号厅'], price: ['Free, please book a seat', '免费，请提前预约'], foot: ['citylibrary.example/talks', 'citylibrary.example/talks'] };
    const shapes = [R('ring', 30, 30, 144, 144, th.acc, { r: 999, line: 30 }), R('stem', 144, 30, 30, 144, th.acc), R('ring2', 186, 30, 144, 144, th.ink, { r: 999, line: 30 }), R('stem2', 186, 0, 30, 174, th.ink)], wrap = lang ? {} : { w: 216 };
    if (F) return { w: 360, h: 480, bg: th.bg, els: [...shapes, T('title', W.title, 30, 198, 60, { group: 'head', weight: 700, color: th.ink, lead: solid(lang, 60), track: lang ? 0 : -.02 }), T('sub', W.sub, 30, 204 + hT, 18, { group: 'head', color: th.ink, lead: 1.5, ...wrap }),
      T('date', W.date, 30, 396, 12, { group: 'info', weight: 700, color: th.ink }), T('place', W.place, 30, 414, 12, { group: 'info', color: th.ink }), T('price', W.price, 30, 432, 12, { group: 'info', color: th.ink }),
      T('who', W.who, 186, 414, 12, { group: 'foot', weight: 700, color: th.acc }), T('foot', W.foot, 186, 432, 12, { group: 'foot', color: th.ink, pin: true })] };
    /* the draft: a timid title, five sizes, five typefaces, a colour for each idea, lines that almost share an edge and the address pushed into the corner */
    const red = ok(.5, .19, 27), green = ok(.72, .17, 150), blue = ok(.5, .19, 262);
    return { w: 360, h: 480, bg: th.bg, els: [...shapes, T('title', W.title, 30, 192, 22, { group: 'head', weight: 700, font: 'display', color: red, lead: 1.4 }), T('sub', W.sub, 36, 266, 18, { group: 'head', font: 'serif', color: th.ink, lead: 1.5, ...wrap }),
      T('date', W.date, 30, 364, 16, { group: 'info', weight: 700, color: th.acc }), T('place', W.place, 34, 394, 14, { group: 'info', color: th.ink }), T('price', W.price, 30, 422, 14, { group: 'info', font: 'mono', color: th.ink }),
      T('who', W.who, 42, 334, 16, { group: 'head', font: 'script', color: green }), T('foot', W.foot, 22, 456, 12, { group: 'foot', color: blue, pin: true })] }; } }
];
function GD_RULES() { return G.RULES.slice(); }

root.JOBS = JOBS; if (typeof module !== 'undefined') module.exports = JOBS;
})(globalThis);
