/* The eight jobs. Each one is a real piece of work with a problem: see it, train the skill, then fix the piece yourself.
   doc(lang, 'bad') is what the client brings. doc(lang, 'fix') is one possible solution, used by "show me one way" and by the tests. */
(function (root) {
'use strict';
const G = root.GD || require('./core.js');
/* a column of text: each item sits `gap` under the one before it. An item with its own y is pinned and does not push. */
const col = (lang, o, items) => { let y = o.y; return items.map(it => { const e = { role: 'meta', weight: 400, font: 'sans', color: o.color, align: o.align || 'l', lead: 1.3, track: 0, x: o.x, ...it }; delete e.gap; if (it.y != null) return e; y += it.gap || 0; e.y = Math.round(y * 10) / 10; y += G.measure(e, lang).h; return e; }); };

const JOBS = [
{ id: 'flyer', icon: 'A', must: ['hier', 'levels', 'overlap'], hue: 140,
  n: ['The flyer nobody reads', '没人看的传单'], who: ['Green Street community garden', '绿街社区花园'], skill: ['Hierarchy', '主次'],
  q: ['Everything on this flyer is true and spelled right. Why does nobody stop to read it?', '这张传单上的信息都正确，也没有错字。为什么没有人停下来看？'],
  learn: ['A reader gives a flyer about two seconds. In that time the eye looks for the biggest, darkest thing. If everything is the same size, nothing is first, and the eye leaves. Hierarchy means deciding the order for the reader: one thing first, a few things second, the rest small. The difference has to be bold. A title that is only a little larger looks like a mistake, so make it at least 1.5 times the next size.', '试着只看这张传单两秒钟。你最先注意到什么？如果所有文字都一样大，读者就很难分清主次。先挑出最重要的一条信息，用最大字号突出它。再把时间、地点等关键信息排在第二层，其余细节可以小一些。这次练习要求最大字号至少是第二大字号的1.5倍。'],
  like: ['Think of a newspaper front page: one headline you can read from across the street, then smaller headlines, then the text.', '想一想报纸头版：一个隔着马路都能看清的大标题，然后是小标题，最后才是正文。'],
  task: ['Make "Plant Swap" the clear first read. Use no more than 4 sizes.', '让“植物交换日”成为第一眼看到的内容。字号不超过4种。'],
  steps: [{ k: 'ab', pool: ['weakHier', 'nearSizes'], n: 6 }, { k: 'studio' }],
  pal: ['#1F2A1F', '#2F6B3A', '#B4532A', '#F4EFE3', '#FFFFFF'],
  doc(lang, v) { const F = v === 'fix', ink = '#1F2A1F'; return { w: 360, h: 480, bg: '#F4EFE3', els: col(lang, { x: 32, y: 40, color: ink }, [
    { id: 'title', role: 'title', group: 'head', t: ['Plant Swap', '植物交换日'], size: F ? 48 : 16, weight: F ? 800 : 700, color: F ? '#2F6B3A' : ink, lead: F ? 1.05 : 1.3 },
    { id: 'sub', role: 'sub', group: 'head', t: ['Bring a plant, take a plant', '带一盆来，换一盆走'], size: F ? 20 : 16, weight: F ? 400 : 700, gap: F ? 10 : 5 },
    { id: 'date', group: 'info', t: ['Sunday 6 April, 10 am to 1 pm', '4月6日 周日 10:00–13:00'], size: F ? 14 : 16, weight: 700, gap: F ? 40 : 24 },
    { id: 'place', group: 'info', t: ['Green Street community garden', '绿街社区花园'], size: F ? 14 : 16, weight: F ? 400 : 700, gap: 3 },
    { id: 'note', group: 'info', t: ['Free. Everyone is welcome.', '免费参加，欢迎所有人。'], size: F ? 14 : 16, weight: F ? 400 : 700, gap: 3 },
    { id: 'foot', group: 'foot', pin: true, t: ['greenstreet.example', 'greenstreet.example'], size: F ? 12 : 16, weight: F ? 400 : 700, y: F ? 432 : 427 }]) }; } },

{ id: 'card', icon: 'B', must: ['edges', 'margin', 'overlap'], hue: 18,
  n: ['The card that looks cheap', '显得廉价的名片'], who: ['Maya Okafor, ceramic artist', '陶艺师 欧可馨'], skill: ['Alignment', '对齐'],
  q: ['Good paper, a nice typeface, and it still looks home-made. What gives it away?', '纸张很好，字体也不错，看起来却像是自己随手做的。问题出在哪里？'],
  learn: ['On this card every line starts somewhere slightly different. The eye notices, even when the mind does not, and reads it as careless. Alignment means every element shares an invisible line with another one. Choose very few lines, at most three, and hang everything on them. The worst case is "almost aligned": two edges a few units apart look like an accident. Either line them up exactly or move them clearly apart. Keep text away from the edge too, by at least 7% of the short side.', '看看这张名片，每行文字的起点都稍有偏差，显得有些凌乱。试着选出最多三条参考线，把各个元素的边缘对齐到这些线上。两条边如果只差几个单位，很容易让人以为是排版失误。要么完全对齐，要么明显错开。文字也要离开纸边，距离至少是短边的7%。'],
  like: ['Like hanging pictures on a wall: three frames with their tops on one line look planned. The same frames each a finger higher or lower look like nobody measured.', '就像在墙上挂画：三幅画的上沿在一条线上，看起来是有安排的。同样三幅画各自高一指或低一指，就像没人量过。'],
  task: ['Hang everything on at most 3 lines, with nothing "almost aligned". Keep all text at least 15 from the edge.', '把所有内容挂在最多3条线上，不要出现“差一点对齐”。所有文字距离纸边至少15。'],
  steps: [{ k: 'ab', pool: ['misalign', 'cramped'], n: 6 }, { k: 'eye', tasks: ['align', 'align', 'centre', 'align', 'centre', 'align'] }, { k: 'studio' }],
  pal: ['#22201E', '#B4532A', '#6B6259', '#F7F3EE', '#FFFFFF'],
  doc(lang, v) { const ink = '#22201E', acc = '#B4532A', T = { brand: ['Kiln & Clay', '窑与土工作室'], name: ['Maya Okafor', '欧可馨'], role: ['Ceramic artist', '陶艺师'], phone: ['+44 117 555 0142', '+86 571 5550 0142'], email: ['maya@kilnandclay.example', 'maya@kilnandclay.example'], addr: ['12 Mill Lane, Bristol', '杭州市 磨坊巷12号'] };
    const els = v === 'fix' ? [...col(lang, { x: 24, y: 24, color: ink }, [{ id: 'brand', group: 'brand', t: T.brand, size: 12, weight: 700, color: acc }, { id: 'name', role: 'title', group: 'id', t: T.name, size: 24, weight: 800, lead: 1.1, gap: 44 }, { id: 'role', group: 'id', t: T.role, size: 12, gap: 2 }]), ...col(lang, { x: 336, y: 145, color: ink, align: 'r' }, [{ id: 'phone', group: 'c', t: T.phone, size: 12 }, { id: 'email', group: 'c', t: T.email, size: 12, gap: 2 }, { id: 'addr', group: 'c', t: T.addr, size: 12, gap: 2 }])]
      : [['brand', 12, 8, 12, 700, acc, 'brand'], ['name', 30, 70, 24, 800, ink, 'id'], ['role', 36, 100, 12, 400, ink, 'id'], ['phone', 180, 140, 12, 400, ink, 'c'], ['email', 172, 158, 12, 400, ink, 'c'], ['addr', 186, 176, 12, 400, ink, 'c']].map(([id, x, y, size, weight, color, group]) => ({ id, role: id === 'name' ? 'title' : 'meta', group, t: T[id], x, y, size, weight, font: 'sans', color, align: 'l', lead: id === 'name' ? 1.1 : 1.3, track: 0 }));
    return { w: 360, h: 220, bg: '#F7F3EE', els }; } },

{ id: 'menu', icon: 'C', must: ['prox', 'margin', 'overlap'], hue: 215,
  n: ['The menu you have to decode', '需要“破译”的菜单'], who: ['Blue Door Café', '蓝门咖啡馆'], skill: ['Proximity and space', '亲密性与留白'],
  q: ['Every line is aligned and readable. So why do customers keep asking which drinks are coffee and which are tea?', '每一行都对齐了，也都看得清。那为什么顾客总在问哪些是咖啡、哪些是茶？'],
  learn: ['Here every gap is the same, so a heading sits exactly as far from the list above it as from its own list. Nothing says what belongs to what. Proximity is the rule that things placed close together are read as one group. So space is information: small gaps inside a group, clearly larger gaps between groups. A useful measure is that gaps inside a group are at most 60% of the smallest gap between groups. Empty space is not waste. It is the wall between rooms.', '这里的小标题离上下两组列表一样近。你能一眼看出它属于哪一组吗？读者往往把靠得近的内容看作一组，这就是亲密性原则。把小标题移近它所说明的列表，再拉开各组之间的距离。本题要求组内间距不超过最小组间距的60%。'],
  like: ['Like people at a party: you can tell who came together by how close they stand, without anyone telling you.', '就像聚会上的人群：不用任何人介绍，看谁站得近，就知道谁是一起来的。'],
  task: ['Pull each heading close to its own list, and push the groups apart. Turn on "Move the ones below too" to shift a whole block at once.', '把每个小标题拉近它自己的列表，再把各组推开。打开“连同下面的一起移动”，可以一次移动一整块。'],
  steps: [{ k: 'ab', pool: ['farApart', 'cramped', 'misalign'], n: 6 }, { k: 'eye', tasks: ['gaps', 'gaps', 'align', 'gaps', 'centre', 'gaps'] }, { k: 'studio' }],
  pal: ['#14213D', '#1D4ED8', '#5A6475', '#EEF3FB', '#FFFFFF'],
  doc(lang, v) { const F = v === 'fix', ink = '#14213D', g = (a, b) => F ? a : b; return { w: 360, h: 480, bg: '#EEF3FB', els: col(lang, { x: 32, y: 36, color: ink }, [
    { id: 'title', role: 'title', group: 'title', t: ['Blue Door Café', '蓝门咖啡馆'], size: 32, weight: 800, font: 'serif', color: '#1D4ED8', lead: 1.1 },
    { id: 'h1', role: 'sub', group: 'a', t: ['Coffee', '咖啡'], size: 18, weight: 700, gap: g(36, 16) },
    { id: 'a1', group: 'a', t: ['Espresso — 3.0', '浓缩咖啡 — 18'], size: 14, gap: g(6, 16) },
    { id: 'a2', group: 'a', t: ['Flat white — 4.0', '澳白 — 28'], size: 14, gap: g(4, 16) },
    { id: 'a3', group: 'a', t: ['Filter coffee — 3.5', '手冲咖啡 — 32'], size: 14, gap: g(4, 16) },
    { id: 'h2', role: 'sub', group: 'b', t: ['Tea', '茶'], size: 18, weight: 700, gap: g(32, 16) },
    { id: 'b1', group: 'b', t: ['Green tea — 3.0', '龙井绿茶 — 22'], size: 14, gap: g(6, 16) },
    { id: 'b2', group: 'b', t: ['Masala chai — 4.0', '香料奶茶 — 26'], size: 14, gap: g(4, 16) },
    { id: 'foot', group: 'foot', pin: true, t: ['Oat milk + 0.5', '换燕麦奶 + 3'], size: 12, y: 432 }]) }; } },

{ id: 'invite', icon: 'D', must: ['fonts', 'track', 'overlap'], hue: 330,
  n: ['The invitation with five voices', '有五种声音的请柬'], who: ['Lena and Sam', '林娜与山姆'], skill: ['Typefaces', '字体'],
  q: ['Each typeface here was chosen because it is beautiful. Why does the whole thing feel like a ransom note?', '这里的每一种字体都是因为好看才选的。为什么放在一起却像一封拼贴出来的信？'],
  learn: ['A typeface is a voice. Five typefaces on one small card are five people talking at once. Use one family, or two with clearly different jobs: one for the names, one for the details. Get variety from size and weight instead. Letter-spacing is the second trap. Lower-case words are drawn to fit together, so stretching them breaks the word shapes that we read by. Only capitals like extra room: 0.04 to 0.2 em makes them calmer and easier to read.', '字体是一种声音。一张小卡片上有五种字体，就像五个人同时说话。使用一个字体家族，或者两种分工明确的字体：一种用于名字，一种用于细节。变化可以来自字号和粗细。字距是第二个陷阱。小写单词在设计时就已经紧密配合，拉开字距会破坏我们阅读时依靠的词形。只有全大写的英文需要多一点空间：加宽0.04到0.2em，会显得更平稳，也更容易读。'],
  like: ['Like clothes: one good outfit with a single accent looks considered. Wearing every favourite piece at once does not.', '就像穿衣服：一套得体的衣服加一处点缀，显得讲究。把所有喜欢的单品同时穿上，就不是这样了。'],
  task: ['Use at most 2 typefaces. Remove the stretched letter-spacing. In English, give the capitals 0.04 to 0.2 em.', '最多使用2种字体。去掉被拉开的字距。英文全大写的文字加宽0.04到0.2em。'],
  steps: [{ k: 'quiz', kind: 'font', n: 8 }, { k: 'ab', pool: ['manyFonts', 'stretch', 'capsTight', 'nearSizes'], n: 6 }, { k: 'kern', n: 4 }, { k: 'studio' }],
  pal: ['#2A1F2D', '#9D2E5E', '#6B5B6E', '#FBF5F3', '#FFFFFF'],
  doc(lang, v) { const F = v === 'fix', ink = '#2A1F2D', f = (a, b) => F ? a : b; return { w: 360, h: 480, bg: '#FBF5F3', els: col(lang, { x: 180, y: 84, color: ink, align: 'c' }, [
    { id: 'over', group: 'head', t: ['YOU ARE INVITED', '诚挚邀请'], size: 12, weight: 700, font: f('sans', 'slab'), color: '#9D2E5E', track: F && !lang ? .12 : 0 },
    { id: 'title', role: 'title', group: 'head', t: ['Lena & Sam', '林娜与山姆'], size: 44, weight: 400, font: f('serif', 'script'), lead: 1.1, gap: 10 },
    { id: 'sub', role: 'sub', group: 'head', t: ['are getting married', '我们结婚了'], size: 18, font: f('serif', 'display'), track: f(0, .25), gap: 8 },
    { id: 'date', group: 'info', t: ['Saturday 21 June at 3 pm', '6月21日 周六 15:00'], size: 14, weight: 700, font: f('sans', 'mono'), gap: 44 },
    { id: 'place', group: 'info', t: ['The Orchard House, Kent', '果园小屋'], size: 14, font: f('sans', 'serif'), gap: 4 },
    { id: 'rsvp', group: 'foot', pin: true, t: ['Please reply by 1 May', '请于5月1日前回复'], size: 12, font: 'sans', y: 420 }]) }; } },

{ id: 'article', icon: 'E', must: ['measure', 'lead', 'overlap'], hue: 265,
  n: ['The page that tires the eyes', '让眼睛疲劳的页面'], who: ['Margin, a small magazine', '小型杂志《页边》'], skill: ['Typesetting', '排版'],
  q: ['The text is interesting. Why do readers give up after the third line?', '文章内容很有意思。为什么读者读到第三行就放弃了？'],
  learn: ['Reading is a physical act: the eye travels along a line, then jumps back to find the next one. If the line is too long, the eye gets lost on the way back and lands on the wrong line. If lines sit too close, they blur into a grey block. Two numbers fix most pages. Line length: 45 to 75 characters for English, 18 to 38 for Chinese. Line height: 1.35 to 1.75 times the size for paragraphs. Large titles are the opposite: they need tight lines, 1.0 to 1.3.', '读完一行，视线要移回下一行的开头。每行太长，换行时容易串行。上下两行挤得太近，文字又容易糊成一片。排正文时，先检查行长和行高。行长：英文每行45到75个字符，中文每行18到38个字。行高：正文是字号的1.35到1.75倍。大标题正好相反，行距要紧，1.0到1.3倍。'],
  like: ['Like swimming lengths: a pool that is too long leaves you tired before the turn, and lanes that are too narrow make you bump into the next swimmer.', '就像在泳池里游泳：泳道太长，还没到转身就累了；泳道太窄，就会碰到旁边的人。'],
  task: ['Set the paragraph so a line has 45 to 75 characters (18 to 38 in Chinese) and a line height of 1.35 to 1.75.', '调整正文，使每行有18到38个字（英文45到75个字符），行高在1.35到1.75之间。'],
  steps: [{ k: 'ab', pool: ['longLine', 'shortLine', 'tightLead', 'looseLead'], n: 6 }, { k: 'set', n: 3 }, { k: 'studio' }],
  pal: ['#1E1B2E', '#5B3FD1', '#5F5B70', '#F6F4FB', '#FFFFFF'],
  doc(lang, v) { const F = v === 'fix', ink = '#1E1B2E'; return { w: 480, h: 560, bg: '#F6F4FB', els: col(lang, { x: 40, y: 40, color: ink }, [
    { id: 'title', role: 'title', group: 'head', t: ['The quiet power\nof margins', '页边距的\n安静力量'], size: 32, weight: 800, font: 'serif', lead: 1.1 },
    { id: 'by', group: 'head', t: ['BY KOFI MENSAH', '作者 孟科菲'], size: 12, weight: 700, color: '#5B3FD1', track: lang ? 0 : .08, gap: 10 },
    { id: 'body', role: 'body', group: 'body', font: 'serif', size: F ? 15 : 9, w: 400, lead: F ? 1.6 : 1.1, gap: 28, t: ['A margin looks like nothing, and that is its strength. It is the frame that tells the eye where the page begins and ends. Old books were given wide margins so that thumbs could hold the page without covering the words, and so that readers had room to write their own notes. Today a margin does the same quiet work on a screen. It keeps the text away from the noise around it. When a page feels crowded, the cure is rarely a smaller typeface. It is usually a little more room at the edges.', '页面四周留出的空白像一道边框，勾勒出正文的范围。过去的书留出很宽的页边距，这样拇指拿着书页时不会遮住文字，读者也有地方写下自己的批注。在屏幕上，页边距也能把正文和周围的内容隔开，减少干扰。当一个页面显得拥挤时，解决办法很少是把字缩小，通常是在四周多留一点空间。'] }]) }; } },

{ id: 'brand', icon: 'F', must: ['colors', 'contrast'], hue: 28,
  n: ['The label that shouts', '大声叫喊的包装'], who: ['Morning Owl coffee roasters', '晨鸮咖啡烘焙'], skill: ['Colour', '色彩'],
  q: ['The owner wanted the bag to be noticed, so every part got its own bright colour. Why does it look cheaper than the plain bag next to it?', '店主希望包装引人注意，于是每个部分都用了一种鲜艳的颜色。为什么它看起来反而比旁边的素色包装廉价？'],
  learn: ['Colour is felt before anything is read. Six bright colours fight for the same attention, so none of them wins and the brand has no colour of its own. A colour has three dials: hue (which colour), saturation (how vivid) and lightness (how light). Good palettes change the second and third dials far more than the first. Keep to at most 3 hues, and often 1 is enough: one hue in several lightnesses already gives a whole palette. A common split is 60% a quiet main colour, 30% a second, 10% an accent.', '人在阅读之前，先感受到的是颜色。如果六种鲜艳的颜色都很抢眼，读者反而很难记住品牌的主色。一种颜色有三个旋钮：色相（哪种颜色）、饱和度（有多鲜艳）和明度（有多亮）。好的配色更多地调整后两个旋钮，而不是第一个。最多使用3种色相，很多时候1种就够了：同一种色相配上几种不同的明度，就已经是一整套配色。常见的比例是60%安静的主色，30%辅助色，10%强调色。'],
  like: ['Like seasoning: salt makes food taste more like itself. Six spices at full strength taste of nothing in particular.', '就像调味：盐让食物更像它自己。六种香料全部放到最重，反而尝不出什么味道。'],
  task: ['Bring the label down to at most 3 hues, and make every text readable (4.5:1, or 3:1 for large text).', '把包装的色相减少到最多3种，并让每一处文字都清晰可读（4.5:1，大字3:1）。'],
  steps: [{ k: 'hue', n: 5 }, { k: 'wheel', n: 5 }, { k: 'quiz', kind: 'scheme', n: 8 }, { k: 'studio' }],
  pal: ['#2B1D14', '#F3E9DC', '#E0B68A', '#8A4B1F', '#C8642A', '#5E7A5A', '#FFFFFF', '#111111'],
  doc(lang, v) { const F = v === 'fix', c = (a, b) => F ? a : b; return { w: 360, h: 360, bg: c('#F3E9DC', '#FFF34D'), els: [{ id: 'band', type: 'rect', x: 0, y: 0, w: 360, h: 150, color: c('#2B1D14', '#D726A8') },
    ...col(lang, { x: 32, y: 44 }, [{ id: 'title', role: 'title', group: 'head', t: ['Morning Owl', '晨鸮咖啡'], size: 40, weight: 800, font: 'serif', lead: 1.1, color: c('#F3E9DC', '#1FA83C') }, { id: 'sub', role: 'sub', group: 'head', t: ['Small-batch coffee roasters', '小批量咖啡烘焙'], size: 14, gap: 8, color: c('#E0B68A', '#2255DD') }]),
    ...col(lang, { x: 32, y: 186 }, [{ id: 'origin', group: 'info', t: ['Ethiopia, Guji', '埃塞俄比亚 古吉'], size: 14, weight: 700, color: c('#2B1D14', '#E0431B') }, { id: 'notes', group: 'info', t: ['Peach, jasmine, honey', '蜜桃、茉莉、蜂蜜'], size: 14, gap: 4, color: c('#2B1D14', '#7E22CE') }, { id: 'weight', group: 'info', t: ['250 g whole beans', '250克 咖啡豆'], size: 14, gap: 4, color: c('#2B1D14', '#0E9AA7') },
      { id: 'foot', group: 'foot', pin: true, t: ['Roasted every Tuesday', '每周二新鲜烘焙'], size: 12, y: 316, color: c('#8A4B1F', '#E0431B') }])] }; } },

{ id: 'app', icon: 'G', must: ['contrast'], hue: 222,
  n: ['The screen you cannot read outside', '在室外看不清的屏幕'], who: ['Skylark, a weather app', '天气应用“云雀”'], skill: ['Contrast', '对比度'],
  q: ['On the designer\'s monitor this pale grey looked elegant. Why are people squinting at it on the street?', '在设计师的显示器上，这种浅灰色显得很优雅。为什么人们在街上要眯着眼睛看？'],
  learn: ['Readability can be measured. The contrast ratio compares how light two colours are, from 1:1 (the same colour) to 21:1 (black on white). Normal text needs 4.5:1. Large text, from size 24 or bold from 18.5, needs 3:1. Below that, people with weaker eyesight, an old phone, or the sun behind them cannot read it. Hue does not help: red on green can have almost no contrast, because the ratio only looks at lightness. To fix a weak pair, move one colour lighter or darker, not to a different hue.', '文字是否清晰，取决于多个因素，其中一项可以直接测量，就是文字和背景的对比度。两者相对亮度相同时，对比度为1:1，黑白之间则为21:1。本练习要求普通文字至少达到4.5:1，大号文字（字号至少为24，或粗体字号至少为18.5）至少达到3:1。对比度不足时，在强光下或旧屏幕上看字尤其吃力。即使是绿底红字，只要两者亮度接近，对比度也可能接近1:1。试着调亮背景或调暗文字，看看数值如何变化。'],
  like: ['Like speaking in a noisy room: it does not matter how nice your voice is if it is not louder than the background.', '就像在嘈杂的房间里说话：声音再好听，如果盖不过背景噪音，也没有人听得见。'],
  task: ['Make every text reach 4.5:1 against what is behind it (3:1 for the large temperature).', '让每一处文字与背景的对比度达到4.5:1（大号的温度数字达到3:1）。'],
  steps: [{ k: 'quiz', kind: 'aa', n: 8 }, { k: 'quiz', kind: 'same', n: 8 }, { k: 'ab', pool: ['lowContrast', 'manyColors'], n: 6 }, { k: 'studio' }],
  pal: ['#1B2330', '#5A6475', '#1D4ED8', '#B8BDC7', '#FFD84D', '#FFFFFF', '#EEF3FB'],
  doc(lang, v) { const F = v === 'fix', c = (a, b) => F ? a : b; return { w: 300, h: 520, bg: '#FFFFFF', els: [
    ...col(lang, { x: 24, y: 48 }, [{ id: 'hello', group: 'top', t: ['Good morning, Li', '早上好，小李'], size: 14, color: c('#5A6475', '#B8BDC7') }, { id: 'temp', role: 'title', group: 'now', t: ['24°', '24°'], size: 72, weight: 800, lead: 1, gap: 24, color: c('#1B2330', '#D5D9E0') }, { id: 'cond', role: 'sub', group: 'now', t: ['Partly cloudy', '多云'], size: 18, weight: 700, gap: 4, color: c('#1B2330', '#B8BDC7') }, { id: 'more', group: 'now', t: ['Feels like 26° · Wind 8 km/h', '体感26° · 风速8公里/时'], size: 14, gap: 4, color: c('#5A6475', '#C9CED6') }]),
    { id: 'btn', type: 'rect', x: 24, y: 396, w: 252, h: 52, r: 14, color: c('#1D4ED8', '#FFD84D') },
    { id: 'label', group: 'btn', pin: true, t: ['See the week', '查看一周天气'], x: 150, y: 413, size: 14, weight: 700, font: 'sans', color: '#FFFFFF', align: 'c', lead: 1.3, track: 0, role: 'meta' },
    { id: 'cap', group: 'cap', pin: true, t: ['Updated 2 minutes ago', '2分钟前更新'], x: 150, y: 466, size: 12, weight: 400, font: 'sans', color: c('#5A6475', '#C9CED6'), align: 'c', lead: 1.3, track: 0, role: 'meta' }] }; } },

{ id: 'swiss', icon: 'H', must: ['grid', 'fonts', 'edges', 'margin', 'overlap'], hue: 2,
  n: ['The Swiss poster', '瑞士风格海报'], who: ['Museum of Design', '设计博物馆'], skill: ['History and the grid', '设计史与网格'],
  q: ['In the 1950s a few designers in Zurich and Basel made posters that still look modern today. What did they do that others did not?', '20世纪50年代，苏黎世和巴塞尔的几位设计师做出的海报，今天看起来依然现代。他们做了哪些别人没有做的事？'],
  learn: ['They treated design as a way to pass on information, not to decorate it. Their method became the Swiss Style, also called the International Typographic Style. First, a grid: the page is divided into columns and rows, and every element starts on one of those lines, so order comes from the structure and not from taste. Second, one sans-serif typeface in a few sizes, set flush left with a ragged right edge. Third, asymmetry: a large empty area balances a small dense one. Fourth, very little colour, often black plus one. The result looks calm because every position has a reason. In this job you rebuild a poster on a grid of 4 columns and 6 rows.', '他们把设计看作传递信息的方法，而不是装饰信息的手段。他们的方法后来被称为瑞士风格，也叫国际主义平面设计风格。第一，网格：把页面分成若干列和行，每个元素都从其中一条线开始，秩序来自结构，而不是个人趣味。第二，只用一种无衬线字体和少数几个字号，左对齐，右边自然参差。第三，不对称：用一大片空白来平衡一小块密集的内容。第四，颜色很少，通常是黑色加一种颜色。成品看起来平静，是因为每个位置都有理由。在这项工作里，你要在4列6行的网格上重新排一张海报。'],
  like: ['Like a city laid out in blocks: you can still build any house you like, but every door opens onto a street, so nobody gets lost.', '就像按街区规划的城市：房子可以随意建造，但每扇门都开向一条街，所以没有人会迷路。'],
  task: ['Start every block of text on a column line and a row line. Use one typeface, and keep text at least 25 from the edge. Lines under a block may simply follow it.', '让每一块文字都从一条列线和一条行线开始。只用一种字体，文字距离纸边至少25。同一块里后面的行可以直接跟在下面。'],
  steps: [{ k: 'quiz', kind: 'era', n: 8 }, { k: 'eye', key: 'spot', tasks: ['spot', 'spot', 'spot', 'spot', 'spot', 'spot'] }, { k: 'studio' }],
  pal: ['#141414', '#D8271C', '#6B6B6B', '#F2F0EB', '#FFFFFF'],
  doc(lang, v) { const T = { title: ['Order\n& Form', '秩序\n与形式'], sub: ['Swiss posters\n1950–1970', '瑞士海报\n1950–1970'], date: ['3 March to 28 June', '3月3日至6月28日'], place: ['Museum of Design', '设计博物馆 B厅'], note: ['Open daily 10 to 18', '每日10:00至18:00开放'] }, grid = { m: 30, cols: 4, gut: 12, rows: 6 }, ink = '#141414', mk = (id, group, x, y, size, weight, font, align, lead) => ({ id, role: id === 'title' ? 'title' : 'meta', group, t: T[id], x, y, size, weight, font, color: ink, align, lead: id === 'sub' ? 1.4 : lead, track: 0 });
    if (v === 'fix') return { w: 360, h: 480, bg: '#F2F0EB', grid, els: [{ id: 'block', type: 'rect', x: 186, y: 30, w: 144, h: 132, color: '#D8271C' }, mk('title', 'head', 30, 246, 64, 800, 'sans', 'l', 1), mk('sub', 'sub', 30, 390, 14, 700, 'sans', 'l', 1.3), mk('date', 'info', 186, 390, 14, 700, 'sans', 'l', 1.3), mk('place', 'info', 186, 410, 14, 400, 'sans', 'l', 1.3), mk('note', 'info', 186, 430, 14, 400, 'sans', 'l', 1.3)] };
    return { w: 360, h: 480, bg: '#F2F0EB', grid, els: [{ id: 'block', type: 'rect', x: 20, y: 400, w: 320, h: 56, color: '#D8271C' }, mk('title', 'head', 180, 60, 40, 700, 'serif', 'c', 1.1), mk('sub', 'sub', 30, 176, 20, 400, 'script', 'l', 1.3), mk('date', 'info', 192, 262, 14, 700, 'sans', 'l', 1.3), mk('place', 'info', 180, 284, 14, 400, 'sans', 'l', 1.3), mk('note', 'info', 200, 306, 14, 400, 'sans', 'l', 1.3)] }; } },

{ id: 'poster', icon: 'I', must: GD_RULES(), hue: 8,
  n: ['The poster, start to finish', '从头到尾做一张海报'], who: ['City library, evening talks', '市图书馆 晚间讲座'], skill: ['Everything together', '综合运用'],
  q: ['This draft breaks almost every rule you have learned. Can you find them all without the list?', '这份草稿几乎违反了你学过的每一条规则。不看清单，你能把它们全部找出来吗？'],
  learn: ['A finished piece is all the earlier lessons applied at once, in an order that saves work. First decide what is read first, second and third. Then place everything on a few lines with generous margins. Then group related things with space. Then choose one or two typefaces. Then set the colours, and check the contrast last. Each decision narrows the next one, which is why designers rarely start with colour.', '这次要把前面学过的方法用在同一件作品里。先想清楚读者应该先看什么、再看什么。接着沿几条参考线对齐内容，留足页边距，用间距区分各组信息。选好一到两种字体后，再搭配颜色，最后检查对比度。按这个顺序做，前一步的决定能帮你缩小下一步的选择范围。'],
  like: ['Like cooking a full meal: the skill is not any single dish, it is getting everything to the table at the right moment.', '就像做一整桌饭：本事不在某一道菜，而在于让所有菜在合适的时间上桌。'],
  task: ['Pass all twelve checks. Try it first with the checklist hidden.', '通过全部十二项检查。先试试隐藏清单来完成。'],
  steps: [{ k: 'ab', pool: null, n: 8 }, { k: 'studio' }],
  pal: ['#1D1D1F', '#C8371B', '#1D4ED8', '#6B6259', '#F6F1E7', '#FFFFFF', '#14161F', '#F2B632'],
  doc(lang, v) { const T = { title: ['Type\nMatters', '字体的\n力量'], sub: ['A talk about letters and why they move us', '一场关于文字为何打动人的分享'], who: ['with Ines Duarte', '主讲 杜伊内'], date: ['Thursday 18 September, 7 pm', '9月18日 周四 19:00'], place: ['City Library, room 2', '市图书馆 2号厅'], price: ['Free, please book a seat', '免费，请提前预约'], foot: ['citylibrary.example/talks', 'citylibrary.example/talks'] }, ink = '#1D1D1F';
    if (v === 'fix') return { w: 360, h: 480, bg: '#F6F1E7', els: col(lang, { x: 32, y: 40, color: ink }, [{ id: 'title', role: 'title', group: 'head', t: T.title, size: 56, weight: 800, color: '#C8371B', lead: 1 }, { id: 'sub', role: 'sub', group: 'head', t: T.sub, size: 18, w: 280, lead: 1.4, gap: 12 }, { id: 'who', group: 'head', t: T.who, size: 14, weight: 700, gap: 8 },
      { id: 'date', group: 'info', t: T.date, size: 14, weight: 700, gap: 44 }, { id: 'place', group: 'info', t: T.place, size: 14, gap: 4 }, { id: 'price', group: 'info', t: T.price, size: 14, gap: 4 }, { id: 'foot', group: 'foot', pin: true, t: T.foot, size: 12, y: 432 }]) };
    const B = [['title', 20, 14, 22, 700, 'display', '#E84A8A', 'head'], ['sub', 28, 82, 20, 400, 'serif', '#3B82F6', 'head'], ['who', 36, 122, 18, 400, 'mono', '#22A06B', 'head'], ['date', 24, 160, 16, 700, 'sans', '#F59E0B', 'info'], ['place', 31, 195, 15, 400, 'sans', '#8B5CF6', 'info'], ['price', 26, 229, 14, 400, 'script', '#E84A8A', 'info'], ['foot', 20, 450, 14, 400, 'sans', '#3B82F6', 'foot']];
    return { w: 360, h: 480, bg: '#FFF8E7', els: B.map(([id, x, y, size, weight, font, color, group]) => ({ id, role: id === 'title' ? 'title' : id === 'sub' ? 'sub' : 'meta', group, t: T[id], x, y, size, weight, font, color, align: 'l', lead: id === 'title' ? 1.4 : 1.3, track: 0, ...(id === 'foot' ? { pin: true } : {}) })) }; } }
];
function GD_RULES() { return G.RULES.slice(); }

root.JOBS = JOBS; if (typeof module !== 'undefined') module.exports = JOBS;
})(globalThis);
