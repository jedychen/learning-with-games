/* Make Your Mark: the lesson registry, the sheets of the manual, and the invented brands the pictures use.
   A lesson is a deck of plates. Each plate is one picture with a few sentences:
     { id, k, h: [en, zh], p: [[en, zh], ...], fig: (L, s) => html, ctl: [...], note: (L, s) => text, src: [en, zh] }
   k is the part it plays: idea (the principle), how (how it works), why (why it matters), measure (how to measure or judge it), break (where the rule stops, and who breaks it well),
     real (a real story), fault (common mistakes), look (what the proofs will ask).
   ctl makes the picture a toy: { id, k: 'r', min, max, step, v, n, u } is a slider, { id, k: 's', o: [[en, zh], ...], v, n } a choice, { id, k: 't', n, v } a switch.
   fig gets the language (0 or 1) and the state of the controls, and returns the picture: { w, h, body } from D.fig or M.scene (or, in the brand book, ready markup). No DOM, so it runs in node.
   A lesson also has cards, its picture questions. cards.js turns them into one more proof of the sheet. A card is
     { id, at: the plate that explains it, q: [en, zh], fig: L => picture, opts: [[en, zh], ...], a: the right one, why: [en, zh], per?: [[en, zh], ...], after?: L => picture }
     { id, at, q, pics: [L => picture, ...], a, why, per?, after? }        choose between pictures (two to four)
     { id, at, make: r => a card of one of the two shapes above }          differs every time
   The game shuffles the answers, so no text may say left, right, first or second answer. Everything a card is marked by must be visible in its picture. */
(function (root) {
'use strict';
const C = root.MYM || require('./core.js'), MK = root.MK || require('./marks.js'), K = root.KIT || require('./kit.js');
const LZ = { T: {}, PARTS: ['idea', 'how', 'why', 'measure', 'break', 'real', 'fault', 'look'] };
LZ.add = def => { def.cards = def.cards || []; LZ.T[def.id] = def; return def; };
/* the lessons that exist, in the order of the sheets */
Object.defineProperty(LZ, 'ORDER', { get: () => LZ.CH.map(c => c.id).filter(id => LZ.T[id]) });
/* a picture question, made ready: a card with `make` differs every time, r() is a random number from 0 to 1 */
LZ.card = (c, r) => (c.make ? { ...c, ...c.make(r) } : c);
/* 'good/small' -> the lesson, the plate and its number */
LZ.find = ref => { const [id, pid] = String(ref).split('/'), z = LZ.T[id]; if (!z) return null; const i = Math.max(0, z.plates.findIndex(p => p.id === pid)); return { z, i, p: z.plates[i] }; };
LZ.state = p => ({ ...Object.fromEntries((p.ctl || []).filter(c => c.k !== 'xy').map(c => [c.id, c.v])), ...(p.start || {}) });

/* the sheets, in the order they are best read. part is the chapter. The first ten that this game had are kinds, good, form, letter, colour, family, strategy, system, apply and protect. */
LZ.CH = [
  { id: 'kinds', part: 0, n: ['Seven kinds of mark', '标志的七种类型'], sub: ['Wordmark, lettermark, pictorial, abstract, mascot, emblem, combination, and which brief asks for which.', '认识字标、字母标、图形标、抽象标、吉祥物、徽章和组合标，学会根据客户需求选择合适的类型。'] },
  { id: 'good', part: 0, n: ['What makes a mark good', '好标志过四关'], sub: ['Four tests with numbers: small, simple, few colours, one colour.', '从四个方面检验标志：缩小后是否清晰、造型是否简洁、用色是否精简、单色印刷时能否辨认。'] },
  { id: 'origins', part: 0, n: ['Where marks come from', '标志从哪里来'], sub: ['Potters’ stamps, seals, shields and hallmarks: the old jobs a mark still does today.', '从陶工印记、印章、纹章到金银器戳记，看看标志最早用来做什么，今天又延续了哪些作用。'] },
  { id: 'form', part: 0, n: ['Form and construction', '形与结构'], sub: ['Figure and ground, negative space, grids, and corrections for the eye.', '认识图与底、负空间和结构网格，看看为什么有时要为视觉效果微调尺寸。'] },
  { id: 'negative', part: 0, n: ['Negative space', '负空间'], sub: ['Making the empty part draw a second picture, and knowing when it is really there.', '让留白也能画出第二个图形，并学会检验它是否真的看得出来。'] },
  { id: 'geometry', part: 0, n: ['Geometry and construction', '几何与结构'], sub: ['Circles, tangents and grids as tools: what they give a drawing and what they cannot.', '用圆、切线和网格画标志，弄清它们能解决什么，又有哪些局限。'] },
  { id: 'optical', part: 0, n: ['Optical correction', '视觉修正'], sub: ['Why equal sizes look unequal, and the small changes that make them look right.', '尺寸相同，看起来却不一样大。学会用细微的调整，让标志看上去匀称。'] },
  { id: 'curves', part: 0, n: ['Curves and joints', '曲线与接合'], sub: ['Smooth curves, clean joints, few points: the drawing quality that people feel.', '曲线顺不顺，接合处干不干净，节点多不多，都会影响标志的精致程度。'] },
  { id: 'abstract', part: 0, n: ['From picture to sign', '从图像到符号'], sub: ['Taking away detail until only the idea is left, and stopping in time.', '一步步删减细节，只留下最能说明问题的特征，并知道什么时候该停手。'] },
  { id: 'rhythm', part: 0, n: ['Symmetry and rhythm', '对称与节奏'], sub: ['Mirror, turn, repeat, step: how a few equal parts become one figure.', '镜像、旋转、重复、渐变，看看几个相同的部分怎样组成一个整体。'] },
  { id: 'weight', part: 0, n: ['Weight and small sizes', '粗细与小尺寸'], sub: ['How heavy a mark should be, and how to redraw it for sixteen pixels.', '标志该画多粗？缩小到 16 像素时，又该怎样重新调整？'] },
  { id: 'monogram', part: 0, n: ['Monograms', '交织字母'], sub: ['Joining two or three letters so that each can still be read.', '把两三个字母连在一起，同时让每个字母都认得出来。'] },
  { id: 'emblem', part: 0, n: ['Emblems and badges', '徽章与徽标'], sub: ['A name, a picture and a border in one shape, and what to drop when it shrinks.', '把名称、图形和边框放进同一个轮廓，并决定缩小时该去掉哪些内容。'] },
  { id: 'mascot', part: 0, n: ['Mascots', '吉祥物'], sub: ['Building a character from a few shapes, with poses, moods and rules.', '用几个基本形塑造角色，再为它设计动作、表情和使用规则。'] },
  { id: 'motion', part: 0, n: ['Marks that move', '会动的标志'], sub: ['How a mark arrives, how long it takes, and what the movement should say.', '标志怎样出现、动多久，动作又该表达什么。'] },
  { id: 'letter', part: 1, n: ['Lettering and wordmarks', '字体与字标'], sub: ['What letters say before they are read, spacing by eye, and making letters your own.', '不同字体给人什么感觉？怎样调整字母间距，让品牌名有自己的特色？'] },
  { id: 'draw', part: 1, n: ['Drawing a wordmark', '绘制字标'], sub: ['From a typeface to a drawn name: stems, bowls, joints and one letter that leads.', '从选一款字体到画出自己的字标：处理竖笔、弧形和接合，让一个字母成为亮点。'] },
  { id: 'spacing', part: 1, n: ['Spacing a name', '调整字距'], sub: ['Even white between letters: pairs, words, capitals and very large sizes.', '让字母之间的空白看起来均匀：学会处理字母对、词间、全大写和超大尺寸。'] },
  { id: 'modify', part: 1, n: ['Changing a typeface', '改造字体'], sub: ['Cuts, joins and ligatures: one change, repeated with reason.', '切口、连笔、合字：只做一种改动，并让它有规律地重复。'] },
  { id: 'hanzi', part: 1, n: ['Chinese wordmarks', '中文字标'], sub: ['Building characters stroke by stroke, sharing strokes, and the seal as a frame.', '从笔画开始搭建汉字，学会共用笔画，并把印章用作外框。'] },
  { id: 'bilingual', part: 1, n: ['Two scripts, one mark', '中英文组合'], sub: ['Setting Chinese and Latin side by side so that they look like one voice.', '让中文和拉丁字母并排时大小、粗细、气质一致，像出自同一个品牌。'] },
  { id: 'colour', part: 2, n: ['Colour and one colour', '颜色与单色'], sub: ['Owning a colour, standing apart on the shelf, and the versions every mark needs.', '用颜色让人记住品牌，在货架上与同类商品区分开来，再为不同用途准备几种配色版本。'] },
  { id: 'oneink', part: 2, n: ['One ink', '只用一种颜色'], sub: ['Designing in black first, and the reversed, outlined and stamped versions.', '先用黑色设计，再处理反白、线稿和印章版本。'] },
  { id: 'inks', part: 2, n: ['Print, screen and special inks', '印刷、屏幕与特殊工艺'], sub: ['Why one colour needs four recipes, and what foil, embossing and spot ink add.', '同一种颜色为什么要准备四种色值？烫金、压凹凸和专色又能带来什么？'] },
  { id: 'dark', part: 2, n: ['Dark grounds and photographs', '深色背景与照片'], sub: ['Reversing a mark, holding it on a picture, and when a plate is needed.', '把标志放到深色背景或照片上时怎样反白，什么时候需要加底板。'] },
  { id: 'access', part: 2, n: ['Colour for everyone', '人人都能看清的颜色'], sub: ['Contrast ratios, colour vision, and never leaving the meaning to colour alone.', '了解对比度和色觉差异，不让颜色成为传达信息的唯一方式。'] },
  { id: 'family', part: 2, n: ['The logo family', '标志家族'], sub: ['Lockups, responsive versions, clear space and minimum size.', '学习标志的组合方式，了解响应式标志、周围留白和最小使用尺寸。'] },
  { id: 'strategy', part: 3, n: ['Strategy before visuals', '先策略，后视觉'], sub: ['Purpose, audience, position, personality, name and voice.', '明确品牌为什么存在、服务谁，再确定定位、个性、名称和说话的语气。'] },
  { id: 'position', part: 3, n: ['Positioning', '品牌定位'], sub: ['Finding the empty place in a market, and saying no to the rest.', '在市场中找到还没人占据的位置，并敢于放弃其他方向。'] },
  { id: 'naming', part: 3, n: ['Naming and voice', '命名与语气'], sub: ['Kinds of name, how to test one, and how a brand talks in every line.', '认识不同类型的名字，学会检验好坏，再让品牌的每句话都用同一种语气。'] },
  { id: 'system', part: 3, n: ['The identity system', '识别系统'], sub: ['Palette, type, icons, imagery and layout that belong together.', '让配色、字体、图标、图片和版式形成统一的视觉风格。'] },
  { id: 'brandtype', part: 3, n: ['Brand typefaces', '品牌字体'], sub: ['Choosing the type that does the talking when the logo is not there.', '标志不出现时，靠字体认出品牌。学会挑选、搭配和规定用法。'] },
  { id: 'pattern', part: 3, n: ['Pattern and image style', '图案与图像风格'], sub: ['Making a pattern out of the mark, and photographs that belong together.', '从标志中提取图案，再让一组照片看起来属于同一个品牌。'] },
  { id: 'icons', part: 3, n: ['Icon families', '图标系列'], sub: ['One grid, one stroke, one corner: thirty icons that look like one hand drew them.', '统一网格、线宽和圆角，让一整套图标像出自同一人之手。'] },
  { id: 'grid', part: 3, n: ['Layout that belongs to the brand', '品牌版式'], sub: ['A margin, a grid and a place for the logo that people learn to know.', '用固定的页边、网格和标志位置，让人看到版面就想起品牌。'] },
  { id: 'dynamic', part: 3, n: ['Identities that change', '动态识别'], sub: ['A fixed rule and a free part: marks that vary and are still one mark.', '定好不变的规则，再留出可以变化的部分，让标志千变万化仍是同一个。'] },
  { id: 'packaging', part: 3, n: ['Packaging', '包装设计'], sub: ['The front that is read in two seconds, the range, and the shelf.', '两秒内让人看懂正面，再处理产品系列和货架效果。'] },
  { id: 'wayfinding', part: 3, n: ['Wayfinding and signs', '导视与招牌'], sub: ['Letter height and distance, arrows, and a building that explains itself.', '根据距离决定字高，用好箭头，让人在建筑里不用问路。'] },
  { id: 'digital', part: 3, n: ['Digital products', '数字产品'], sub: ['The app icon, the tab, the avatar, and the brand inside the buttons.', '从应用图标、标签页到头像，再把品牌融入按钮和界面。'] },
  { id: 'apply', part: 3, n: ['Applications and guidelines', '应用与规范手册'], sub: ['Signs, packs, screens, and the manual that keeps them the same.', '把设计用在招牌、包装和屏幕上，再写成规范，让大家都知道怎么用。'] },
  { id: 'protect', part: 3, n: ['Architecture, rebrands and trademarks', '品牌架构、换标与商标'], sub: ['One house or many brands, when to change a mark, and how not to copy one.', '旗下产品该不该共用一个品牌？什么时候需要更新标志？怎样降低与其他品牌雷同的风险？'] },
  { id: 'brief', part: 4, n: ['The brief', '设计需求'], sub: ['Asking the questions that decide the design, and writing the answer on one page.', '问清真正影响设计的问题，再用一页纸写明白。'] },
  { id: 'concept', part: 4, n: ['Finding the idea', '寻找概念'], sub: ['Word maps, many small sketches, and joining two things into one.', '从词语联想到大量小草图，再把两个想法合成一个图形。'] },
  { id: 'vector', part: 4, n: ['From sketch to vector', '从草图到矢量'], sub: ['Few points, points at the extremes, and files that will not break.', '少用节点，把节点放在最远处，再交出不会出错的文件。'] },
  { id: 'present', part: 4, n: ['Presenting the work', '提案展示'], sub: ['Black first, one idea at a time, and the mark in its real places.', '先看黑白稿，一次只讲一个方案，再展示标志的真实使用场景。'] },
  { id: 'critique', part: 4, n: ['Critique', '设计评审'], sub: ['Judging against the brief instead of taste, and saying it so it can be used.', '对照需求评价设计，不凭个人喜好，再把意见说得具体可行。'] },
  { id: 'recall', part: 4, n: ['Testing recognition', '测试辨识度'], sub: ['Five seconds, blur, distance and drawing from memory: small tests that tell a lot.', '看五秒、模糊、拉远、凭记忆画，用几个小测试检验标志好不好认。'] },
  { id: 'rebrand', part: 4, n: ['Rebrands', '品牌换标'], sub: ['What to keep, what to change, and why some new marks were taken back.', '哪些该留，哪些该改，为什么有些新标志推出后又被收回。'] },
  { id: 'trademark', part: 4, n: ['Trademark sense', '商标常识'], sub: ['How close is too close, what can be owned, and when to ask a lawyer.', '怎样算过于相似，哪些内容能注册，什么时候该请教律师。'] },
  { id: 'modernists', part: 5, n: ['The modernists', '现代主义设计师'], sub: ['The people who took the mark down to its bones, 1900 to 1960.', '1900 到 1960 年间，一批设计师把标志简化到最本质的形状。'] },
  { id: 'corporate', part: 5, n: ['The corporate age', '企业识别的年代'], sub: ['From the 1950s to the 1970s: how the logo became a system with a manual.', '20 世纪 50 到 70 年代，标志怎样发展成一套带手册的识别系统。'] },
  { id: 'japan', part: 5, n: ['Japan', '日本'], sub: ['Family crests, the 1964 Games and the quiet marks that followed.', '从家纹到 1964 年东京奥运会，再到之后那些安静克制的标志。'] },
  { id: 'china', part: 5, n: ['China and Hong Kong', '中国内地与香港'], sub: ['Seals, shop signs, old brands and the designers who joined two traditions.', '从印章、招牌和老字号，到把两种传统结合起来的设计师。'] },
  { id: 'today', part: 5, n: ['Today', '当下'], sub: ['Flat marks, sameness, motion and code: what the last twenty years changed.', '扁平化、同质化、动态与代码：最近二十年改变了什么。'] }
];
LZ.ch = id => LZ.CH.find(c => c.id === id);
LZ.PARTN = [['The mark', '标志'], ['Lettering', '字体设计'], ['Colour and versions', '颜色与版本'], ['The brand', '品牌'], ['Practice', '设计实践'], ['History and people', '历史与人物']];
LZ.PARTL = 'ABCDEF';
LZ.PARTS_SUB = [['How a symbol is found, built and tested.', '图形怎样构思、怎样画、怎样检验。'], ['A name drawn so that it is recognised before it is read.', '把名字设计得还没读完就能认出来。'], ['One colour to own, and a version for every ground.', '选定一种品牌色，再为各种底色备好版本。'], ['Everything around the mark that makes it a brand.', '标志之外，还有哪些内容构成一个品牌。'], ['From the brief to the client’s yes, and after.', '从接到需求到客户点头，再到推出之后。'], ['Who made the marks you know, and why they look that way.', '你熟悉的标志出自谁手，又为什么长成这样。']];

/* ---------- invented brands the pictures share ---------- */
const G = '#0B6E4F', B = {};
/* Morrowleaf, a tea house: the client whose home-made logo opens the game */
B.leafBad = { k: 'combo', g: 'tea', w: 3, box: 'circle', knock: 0, c: G, c2: '#F2B632', c3: '#C2261E', c4: '#9AA0A6', grad: 1, ex: ['rays', 'ring', 'banner', 'shadow'], name: 'Morrowleaf', font: 'script', wt: 400, lay: 'h', cw: G };
B.leaf = { k: 'combo', g: 'tea', w: 7, box: 'none', c: G, name: 'Morrowleaf', font: 'geo', wt: 700, lay: 'h', cw: '#16181D' };
B.leafKinds = { word: { k: 'word', name: 'Morrowleaf', font: 'geo', wt: 700, c: G }, letter: { k: 'letter', ini: 'M', font: 'geo', wt: 800, box: 'circle', c: G }, pict: { k: 'pict', g: 'tea', w: 7, box: 'none', c: G }, abs: { k: 'abs', g: 'fan', w: 8, box: 'none', c: G },
  masc: { k: 'masc', g: 'owl', box: 'none', c: G }, emb: { k: 'emb', name: 'Morrowleaf', caps: 1, g: 'tea', w: 7, box: 'circle', font: 'grot', c: G }, combo: B.leaf };
B.pedalo = { k: 'combo', g: 'wheel', w: 10, box: 'none', c: '#C2410C', name: 'Pedalo', font: 'round', wt: 800, lay: 'h', cw: '#16181D' };
B.tide = { k: 'combo', g: 'wave', w: 11, box: 'none', c: '#0F6E8C', name: 'Tidewell', font: 'grot', wt: 700, lay: 'h', cw: '#16181D' };
B.halden = { k: 'emb', name: 'Halden', caps: 1, g: 'peak', w: 10, box: 'shield', font: 'grot', c: '#1F3A93' };
B.lumo = { k: 'masc', g: 'bear', box: 'none', c: '#5B2A86', name: 'Lumby', font: 'round', wt: 800, lay: 'h', cw: '#16181D' };
B.north = { k: 'letter', ini: 'NBS', name: 'Northwick Building Society', font: 'grot', wt: 800, box: 'round', c: '#1F3A93' };
B.orbita = { k: 'combo', g: 'orbit', w: 9, box: 'none', c: '#16181D', name: 'Orbita', font: 'geo', wt: 700, caps: 1, lay: 'h', cw: '#16181D' };
LZ.B = B;

/* the names of the seven kinds and the one thing that decides each */
LZ.KIND = {
  word: { n: ['wordmark', '字标'], by: ['The whole name, set in letters. Nothing else.', '直接用完整的品牌名称构成标志，不另加图形。'] },
  letter: { n: ['lettermark', '字母标'], by: ['One to three initials, not the whole name. Interlocked initials are called a monogram.', '用一到三个首字母代表品牌。几个字母相互穿插时，就形成了交织字母标。'] },
  pict: { n: ['pictorial mark', '图形标'], by: ['A picture of a real thing you could name: a leaf, a bird, a wheel.', '用能认出具体事物的图形代表品牌，比如一片叶子、一只鸟或一个车轮。'] },
  abs: { n: ['abstract mark', '抽象标'], by: ['A shape that pictures nothing. It means only what the brand teaches people it means.', '用不直接描绘具体事物的形状代表品牌。人们反复看到它，才会逐渐把它和品牌联系起来。'] },
  masc: { n: ['mascot', '吉祥物'], by: ['A character with a face. It can wave, point and change its mood.', '代表品牌的角色，有自己的面孔和表情，还能招手、指路。'] },
  emb: { n: ['emblem', '徽章'], by: ['The name sits inside the shape, together with the picture. You cannot pull them apart.', '品牌名和图形融入同一个轮廓，构成不可分割的整体。'] },
  combo: { n: ['combination mark', '组合标'], by: ['A symbol and the name side by side. Each can also be used alone.', '图形和品牌名组合使用，拆开后也能各自使用。'] }
};

/* ---------- small helpers for pictures ---------- */
const H = {};
/* marks in a row, centred in a sheet W wide: list of [spec, options, caption] */
H.row = (list, y, size, W, o = {}) => { const gap = o.gap != null ? o.gap : (W - list.length * size) / (list.length + 1), x0 = o.gap != null ? (W - list.length * size - (list.length - 1) * gap) / 2 : gap;
  return list.map(([s, mo, capn], i) => { const x = x0 + i * (size + gap); return (mo && mo.bg ? K.rect(x - 6, y - 6, size + 12, size + 12, mo.bg, { r: 4 }) : '') + K.m(s, x, y, size, mo || {}) + (capn ? K.cap(x + size / 2, y + size + (mo && mo.bg ? 22 : 16), capn, { a: 'middle', c: o.capC }) : ''); }).join(''); };
/* a framed panel with a caption above it */
H.panel = (x, y, w, h, label, o = {}) => K.rect(x, y, w, h, o.bg || K.SOFT, { r: 4 }) + (label ? K.cap(x + 6, y + 13, label, { c: o.c || K.MUT }) : '');
/* pass or fail with its number, as one line */
H.verdict = (x, y, ok, text) => K.badge(x + 8, y - 4, ok, 7) + K.t(x + 20, y, text, { sz: 10.5, c: ok ? K.OK : K.NO, w: 700 });
/* a simple person, for scale */
H.person = (x, y, h, c = K.MUT) => K.circ(x, y + h * .12, h * .12, c) + K.path(`M${x - h * .16} ${y + h}V${y + h * .44}a${h * .16} ${h * .16} 0 0 1 ${h * .32} 0V${y + h}Z`, c);
LZ.H = H;

root.LESSONS = LZ; if (typeof module !== 'undefined') module.exports = LZ;
})(typeof globalThis !== 'undefined' ? globalThis : this);
