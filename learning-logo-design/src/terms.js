/* Make Your Mark: the words of the trade, grouped by the sheet that teaches them. */
(function (root) {
'use strict';
const LZ = root.LESSONS || require('./lessons.js'), TM = {};
TM.W = {
  kinds: [
    [['mark', '标志'], ['The drawing that identifies a brand. Designers use the word for the symbol, the lettering or both.', '用来识别品牌的视觉符号，可以是文字、图形，也可以是两者的组合。']],
    [['wordmark', '字标'], ['The whole name set in letters, with nothing else. Also called a logotype.', '只用完整的品牌名称构成的标志。']],
    [['lettermark', '字母标'], ['One to three initials used in place of the name. Interlocked initials are a monogram.', '用一到三个首字母代表品牌。字母相互穿插时，称为交织字母标。']],
    [['pictorial mark', '图形标'], ['A picture of a real thing you could name.', '用具体事物的形象代表品牌，比如一片叶子或一只鸟。']],
    [['abstract mark', '抽象标'], ['A shape that pictures nothing. Its meaning has to be taught.', '不直接描绘具体事物的标志。人们在反复接触中逐渐记住它代表的品牌。']],
    [['emblem', '徽章'], ['Name and picture inside one shape that cannot be pulled apart.', '品牌名称和图形融入同一个轮廓，形成不可分割的整体。']],
    [['combination mark', '组合标'], ['A symbol and the name side by side. Each can also be used alone.', '图形与品牌名组合使用，拆开后也能各自使用。']],
    [['mascot', '吉祥物'], ['A character with a face that speaks for the brand.', '代表品牌、能用表情和动作与人交流的角色。']]],
  good: [
    [['minimum size', '最小尺寸'], ['The smallest size at which every part of a mark is still at least 1 px thick.', '标志缩小后仍能看清细节的最小使用尺寸。本游戏要求笔画和空隙都至少有 1 像素宽。']],
    [['one colour version', '单色版本'], ['The mark printed in a single flat ink. If it fails here, it fails on a stamp, a receipt and an engraving.', '只用一种颜色、没有渐变的标志版本。做印章、印小票或雕刻时，尤其要看这个版本是否清晰。']],
    [['favicon', '网站图标'], ['The 16 px icon in a browser tab. The smallest place most marks have to live.', '显示在浏览器标签页上的小图标，常见尺寸为 16 像素，是检验标志缩小后是否清晰的好例子。']]],
  form: [
    [['figure and ground', '图与底'], ['The shape you look at and the space around it. A good mark designs both.', '“图”是视线聚焦的主体，“底”是衬托主体的背景。设计标志时，两者的形状都要考虑。']],
    [['negative space', '负空间'], ['The empty space inside and between shapes, sometimes made to show a second picture.', '图形内部、周围或彼此之间的留白。巧妙安排这些空白，还能让人看出另一幅图。']],
    [['counter', '字腔'], ['The enclosed or partly enclosed space inside a letter, like the hole in an O.', '字母笔画完全或部分围出的空白区域，比如 O 中间的空白。']],
    [['construction grid', '结构网格'], ['The circles, lines and angles a mark is built from, shown to prove that its parts agree.', '由辅助线、圆弧等组成的绘图框架，用来统一标志各部分的比例、角度和位置。']],
    [['optical correction', '视觉修正'], ['A small change away from the measured shape so that it looks right to the eye.', '根据肉眼看到的效果，微调几何尺寸或位置，让图形看起来更均衡。']],
    [['overshoot', '视觉补偿（超出对齐线）'], ['Making round and pointed shapes slightly larger than square ones so that they look the same size.', '圆形或尖角的顶端略微超出方形的边界，三个形状看上去才会一样高。']]],
  letter: [
    [['typeface', '字体'], ['A family of letters drawn to belong together.', '按统一的风格和造型规则设计的一套字符。']],
    [['serif', '衬线'], ['The small foot at the end of a stroke. Letters without it are called sans serif.', '笔画末端伸出的小装饰。没有这类装饰的字体称为无衬线体。']],
    [['kerning', '字偶间距'], ['Adjusting the space between two particular letters until all the spaces look equal.', '单独调整一对相邻字母的间距，让字母之间的留白看起来更均匀。']],
    [['tracking', '字距'], ['The same extra space added between all the letters of a word.', '把一段文字中所有字符的间距统一调大或调小。']],
    [['x-height', 'x 高'], ['The height of the small letters. A larger one reads better at small sizes.', '从基线到小写字母 x 顶端的高度。字号相同时，x 高较大的字体通常在小尺寸下更容易辨认。']],
    [['ligature', '连字'], ['Two letters joined into one shape.', '将两个或多个字母合成一个字形，例如 fi。']]],
  colour: [
    [['hue', '色相'], ['Where a colour sits on the colour wheel, in degrees: red near 0, green near 120, blue near 240.', '颜色在色轮上的位置，用角度表示。红色接近 0°，绿色接近 120°，蓝色接近 240°。']],
    [['contrast ratio', '对比度'], ['How far apart two colours are in lightness, from 1:1 to 21:1. A mark needs 3:1 against its ground.', '衡量两种颜色明暗差异的比值，范围从 1:1 到 21:1。本游戏要求标志与背景的对比度至少达到 3:1。']],
    [['spot colour', '专色'], ['One ready-mixed ink, named in a swatch book, printed on its own plate.', '印刷前单独调配的油墨，通常可用色卡编号指定，印刷时使用独立的印版。']],
    [['CMYK', 'CMYK 四色'], ['Cyan, magenta, yellow and black: the four inks that print a picture in full colour.', '用青、品红、黄、黑四种油墨叠印，呈现丰富的色彩。']],
    [['reversed', '反白'], ['The mark in white on a colour or on black.', '在深色或彩色背景上，将标志呈现为白色。']]],
  family: [
    [['lockup', '标志组合方式'], ['The fixed arrangement of symbol and name: side by side, stacked, or with a line of words.', '图形、品牌名和标语之间固定的排列方式，例如左右并排或上下叠放。']],
    [['clear space', '安全空间'], ['The empty margin a logo keeps around itself, measured in a unit taken from the logo.', '标志四周必须留空的区域，通常选取标志本身的某个尺寸作为测量单位。']],
    [['responsive logo', '响应式标志'], ['A set of versions from full to tiny, each used where the space allows.', '为不同显示尺寸设计的一组标志版本。空间越小，使用的版本通常越简洁。']],
    [['tagline', '标语'], ['The short line of words that travels with the name.', '常与品牌名称一起出现、便于记忆的短句。']]],
  strategy: [
    [['brand', '品牌'], ['Everything people expect when they meet the name or the mark. The logo is only its sign.', '人们对一家企业或一种产品形成的整体印象和期待。标志是帮助识别品牌的符号。']],
    [['positioning', '定位'], ['The place a brand takes in people’s minds compared with its rivals.', '与同类品牌相比，你希望顾客怎样看待并记住这个品牌。']],
    [['brand personality', '品牌个性'], ['The human character a brand is given: sincere, exciting, competent, sophisticated or rugged.', '用人的性格特征来描述品牌，比如真诚、充满活力、可靠、精致或粗犷。']],
    [['tone of voice', '语气'], ['How the brand sounds in words: its vocabulary, its sentence length, its warmth.', '品牌与人沟通时的口吻，体现在用词、句子长短和亲切程度上。']],
    [['brief', '设计需求简报'], ['The page that states what the design must do, for whom, and how it will be judged.', '简要说明设计目标、目标受众和评判标准的文件。']]],
  system: [
    [['identity system', '识别系统'], ['The logo together with the colours, typefaces, icons, images and layouts that belong to it.', '把标志、色彩、字体、图标、图片和版式统一起来的一套视觉设计规则。']],
    [['palette', '色板'], ['The fixed set of colours a brand uses, with the share each one takes.', '品牌常用的一组颜色，通常还会说明每种颜色的用途和使用比例。']],
    [['flexible identity', '可变视觉识别系统'], ['An identity that changes by rule, so that every version is different and still recognisable.', '在统一规则下灵活变化的设计系统。各个版本虽有不同，仍能让人一眼认出同一个品牌。']]],
  apply: [
    [['guidelines', '规范手册'], ['The manual that says how the identity is used: sizes, colours, spacing, and what never to do.', '说明品牌视觉元素如何使用的手册，包括尺寸、颜色、间距和错误用法示例。']],
    [['vector file', '矢量文件'], ['A drawing stored as shapes, so it stays sharp at any size. SVG and PDF are vector formats.', '用点、线和曲线等描述图形的文件，放大后边缘依然清晰。SVG 和 PDF 都能保存矢量图形。']],
    [['mock-up', '样机图'], ['A picture of the design in place, on a sign, a cup or a screen, before anything is made.', '在制作实物前，模拟设计用在招牌、杯子或屏幕上的效果。']]],
  protect: [
    [['brand architecture', '品牌架构'], ['How the brands of one company relate: one name for all, a parent that endorses, or separate names.', '一家公司如何组织旗下品牌，例如共用一个品牌、由母品牌背书，或让各品牌独立发展。']],
    [['rebrand', '换标'], ['Changing a brand’s identity. An evolution keeps what people recognise; a revolution replaces it.', '更新品牌的视觉形象。渐进式改版保留熟悉的特征，大幅改版则可能换掉原有的识别元素。']],
    [['trademark', '商标'], ['A sign the law lets one trader use for certain goods. The rules differ from country to country.', '用来区分商品或服务来源的标识。商标保护的范围和条件因国家或地区而异。']],
    [['distinctiveness', '显著性'], ['How well a name or sign can point to one maker. Invented names are strongest; generic words cannot be owned.', '名字或标志能让人辨别商品或服务来源的程度。独创的名称通常更有辨识度，通用名称则很难起到区分作用。']]]
};
TM.N = Object.values(TM.W).reduce((n, a) => n + a.length, 0);
TM.list = (M, L) => `<p class="lb-lead">${L([`${TM.N} words of the trade, grouped by the sheet that teaches them.`, `行业里的 ${TM.N} 个词，按讲到它们的图纸分组。`])}</p>` + LZ.CH.filter(c => TM.W[c.id]).map(c => `<section class="wd-sec"><h2><span>${c.no}</span>${L(c.n)}${LZ.T[c.id] ? `<button class="u-btn sm ghost" data-sheet="${c.id}">${L(['Open the sheet', '打开这张图纸'])}</button>` : ''}</h2><dl>${TM.W[c.id].map(([w, d]) => `<div><dt>${L(w)}${M.lang ? `<small lang="en">${w[0]}</small>` : `<small lang="zh-CN">${w[1]}</small>`}</dt><dd>${L(d)}</dd></div>`).join('')}</dl></section>`).join('');
root.TERMS = TM; if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);
