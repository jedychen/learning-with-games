/* Make Your Mark: the words of the trade, grouped by the sheet that teaches them. */
(function (root) {
'use strict';
const LZ = root.LESSONS || require('./lessons.js'), TM = {};
TM.W = {
  kinds: [
    [['mark', '标志'], ['The drawing that identifies a brand. Designers use the word for the symbol, the lettering or both.', '让人认出一个品牌的那个图形。设计师用这个词指图形、字体，或者两者一起。']],
    [['wordmark', '字标'], ['The whole name set in letters, with nothing else. Also called a logotype.', '只用字写出的完整名字，别的什么都没有。']],
    [['lettermark', '字母标'], ['One to three initials used in place of the name. Interlocked initials are a monogram.', '用一到三个首字母代替名字。交织在一起的首字母叫交织字母。']],
    [['pictorial mark', '图形标'], ['A picture of a real thing you could name.', '一个叫得出名字的东西的图画。']],
    [['abstract mark', '抽象标'], ['A shape that pictures nothing. Its meaning has to be taught.', '什么都不画的形状。它的意思要靠教。']],
    [['emblem', '徽章'], ['Name and picture inside one shape that cannot be pulled apart.', '名字和图画装在同一个外形里，分不开。']],
    [['combination mark', '组合标'], ['A symbol and the name side by side. Each can also be used alone.', '图形和名字并排，各自也能单独使用。']],
    [['mascot', '吉祥物'], ['A character with a face that speaks for the brand.', '一个有脸的角色，替品牌说话。']]],
  good: [
    [['minimum size', '最小尺寸'], ['The smallest size at which every part of a mark is still at least 1 px thick.', '标志的每个部分都还至少有 1 像素粗的最小尺寸。']],
    [['one colour version', '单色版本'], ['The mark printed in a single flat ink. If it fails here, it fails on a stamp, a receipt and an engraving.', '只用一种平涂油墨印出的标志。这一关过不了，印章、小票和雕刻也都过不了。']],
    [['favicon', '网站图标'], ['The 16 px icon in a browser tab. The smallest place most marks have to live.', '浏览器标签页里 16 像素的小图标。大多数标志要去的最小的地方。']]],
  form: [
    [['figure and ground', '图与底'], ['The shape you look at and the space around it. A good mark designs both.', '你看的那个形，和它周围的空间。好的标志两样都设计。']],
    [['negative space', '负空间'], ['The empty space inside and between shapes, sometimes made to show a second picture.', '形状内部和形状之间的空白，有时被做成第二幅图。']],
    [['counter', '字腔'], ['The enclosed or partly enclosed space inside a letter, like the hole in an O.', '字母里面全包或半包的空白，比如 O 中间的洞。']],
    [['construction grid', '结构网格'], ['The circles, lines and angles a mark is built from, shown to prove that its parts agree.', '构成标志的那些圆、线和角度，画出来是为了证明各部分彼此一致。']],
    [['optical correction', '视觉修正'], ['A small change away from the measured shape so that it looks right to the eye.', '离开量出来的形状做一点小改动，好让眼睛看着是对的。']],
    [['overshoot', '出格'], ['Making round and pointed shapes slightly larger than square ones so that they look the same size.', '把圆形和尖形做得比方形略大一点，看上去才一样大。']]],
  letter: [
    [['typeface', '字体'], ['A family of letters drawn to belong together.', '画成一家的一整套字母。']],
    [['serif', '衬线'], ['The small foot at the end of a stroke. Letters without it are called sans serif.', '笔画末端的小脚。没有它的字体叫无衬线体。']],
    [['kerning', '字偶间距'], ['Adjusting the space between two particular letters until all the spaces look equal.', '调整某两个字母之间的空隙，直到所有空隙看起来一样大。']],
    [['tracking', '字距'], ['The same extra space added between all the letters of a word.', '在一个词的所有字母之间加上同样多的空隙。']],
    [['x-height', 'x 高'], ['The height of the small letters. A larger one reads better at small sizes.', '小写字母的高度。它越大，小尺寸下越好读。']],
    [['ligature', '连字'], ['Two letters joined into one shape.', '两个字母连成一个形状。']]],
  colour: [
    [['hue', '色相'], ['Where a colour sits on the colour wheel, in degrees: red near 0, green near 120, blue near 240.', '颜色在色轮上的位置，用度数表示：红在 0 附近，绿在 120 附近，蓝在 240 附近。']],
    [['contrast ratio', '对比度'], ['How far apart two colours are in lightness, from 1:1 to 21:1. A mark needs 3:1 against its ground.', '两种颜色在明暗上相差多少，从 1:1 到 21:1。标志和底色之间需要 3:1。']],
    [['spot colour', '专色'], ['One ready-mixed ink, named in a swatch book, printed on its own plate.', '一种预先调好的油墨，在色卡里有名字，用单独一块印版印刷。']],
    [['CMYK', 'CMYK 四色'], ['Cyan, magenta, yellow and black: the four inks that print a picture in full colour.', '青、品红、黄、黑：印出全彩图片的四种油墨。']],
    [['reversed', '反白'], ['The mark in white on a colour or on black.', '把标志用白色放在彩色或黑色的底上。']]],
  family: [
    [['lockup', '组合'], ['The fixed arrangement of symbol and name: side by side, stacked, or with a line of words.', '图形和名字固定的排法：左右并排、上下叠放，或者带一行字。']],
    [['clear space', '安全空间'], ['The empty margin a logo keeps around itself, measured in a unit taken from the logo.', '标志四周留出的空白，用取自标志本身的一个单位来量。']],
    [['responsive logo', '响应式标志'], ['A set of versions from full to tiny, each used where the space allows.', '从完整到极小的一组版本，空间有多大就用哪一个。']],
    [['tagline', '标语'], ['The short line of words that travels with the name.', '跟着名字一起出现的那一行短句。']]],
  strategy: [
    [['brand', '品牌'], ['Everything people expect when they meet the name or the mark. The logo is only its sign.', '人们遇到这个名字或标志时心里期待的一切。标志只是它的记号。']],
    [['positioning', '定位'], ['The place a brand takes in people’s minds compared with its rivals.', '和对手相比，品牌在人们心里占的位置。']],
    [['brand personality', '品牌个性'], ['The human character a brand is given: sincere, exciting, competent, sophisticated or rugged.', '赋予品牌的人的性格：真诚、活力、可靠、精致或粗犷。']],
    [['tone of voice', '语气'], ['How the brand sounds in words: its vocabulary, its sentence length, its warmth.', '品牌用文字说话的样子：用什么词，句子多长，有多亲切。']],
    [['brief', '需求'], ['The page that states what the design must do, for whom, and how it will be judged.', '写明设计要做什么、为谁做、怎么评判的那一页。']]],
  system: [
    [['identity system', '识别系统'], ['The logo together with the colours, typefaces, icons, images and layouts that belong to it.', '标志，加上与它相配的颜色、字体、图标、图片和版式。']],
    [['palette', '色板'], ['The fixed set of colours a brand uses, with the share each one takes.', '品牌固定使用的一组颜色，以及每种颜色占的份额。']],
    [['flexible identity', '可变识别'], ['An identity that changes by rule, so that every version is different and still recognisable.', '按规则变化的识别系统：每个版本都不一样，却都认得出来。']]],
  apply: [
    [['guidelines', '规范手册'], ['The manual that says how the identity is used: sizes, colours, spacing, and what never to do.', '写明识别系统怎么用的手册：尺寸、颜色、间距，以及绝对不能做的事。']],
    [['vector file', '矢量文件'], ['A drawing stored as shapes, so it stays sharp at any size. SVG and PDF are vector formats.', '用形状保存的图，放到多大都清楚。SVG 和 PDF 是矢量格式。']],
    [['mock-up', '样机图'], ['A picture of the design in place, on a sign, a cup or a screen, before anything is made.', '东西还没做出来之前，把设计放到招牌、杯子或屏幕上的效果图。']]],
  protect: [
    [['brand architecture', '品牌架构'], ['How the brands of one company relate: one name for all, a parent that endorses, or separate names.', '一家公司旗下各品牌之间的关系：全用一个名字，由母品牌背书，或者各用各的名字。']],
    [['rebrand', '换标'], ['Changing a brand’s identity. An evolution keeps what people recognise; a revolution replaces it.', '更换品牌的识别。渐进式保留人们认得的东西，颠覆式把它换掉。']],
    [['trademark', '商标'], ['A sign the law lets one trader use for certain goods. The rules differ from country to country.', '法律允许某个经营者在某类商品上专用的记号。各国的规定并不相同。']],
    [['distinctiveness', '显著性'], ['How well a name or sign can point to one maker. Invented names are strongest; generic words cannot be owned.', '一个名字或记号指向某一家的能力有多强。臆造的名字最强，通用名称谁也占不住。']]]
};
TM.N = Object.values(TM.W).reduce((n, a) => n + a.length, 0);
TM.list = (M, L) => `<p class="lb-lead">${L([`${TM.N} words of the trade, grouped by the sheet that teaches them.`, `行业里的 ${TM.N} 个词，按讲到它们的图纸分组。`])}</p>` + LZ.CH.filter(c => TM.W[c.id]).map(c => `<section class="wd-sec"><h2><span>${c.no}</span>${L(c.n)}${LZ.T[c.id] ? `<button class="u-btn sm ghost" data-sheet="${c.id}">${L(['Open the sheet', '打开这张图纸'])}</button>` : ''}</h2><dl>${TM.W[c.id].map(([w, d]) => `<div><dt>${L(w)}${M.lang ? `<small lang="en">${w[0]}</small>` : `<small lang="zh-CN">${w[1]}</small>`}</dt><dd>${L(d)}</dd></div>`).join('')}</dl></section>`).join('');
root.TERMS = TM; if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);
