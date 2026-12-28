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
    [['distinctiveness', '显著性'], ['How well a name or sign can point to one maker. Invented names are strongest; generic words cannot be owned.', '名字或标志能让人辨别商品或服务来源的程度。独创的名称通常更有辨识度，通用名称则很难起到区分作用。']]],
  origins: [
    [['hallmark', '金银印记'], ['A small stamp struck in silver or gold after it has been tested, saying where, when and by whom.', '金银器通过检验后打上的小印，注明地点、年份和制作人。']],
    [['maker’s mark', '工匠记号'], ['A sign a craftsperson leaves on the work, so that praise and blame go to the right person.', '工匠留在作品上的记号。做得好或不好，都能找到人。']],
    [['heraldry', '纹章学'], ['The old European rules for shields. One of them: never put a colour on a colour or a metal on a metal, so that a shield can be seen from far away.', '欧洲盾徽的一套规则。其中一条是颜色不叠颜色，金属色不叠金属色，这样远处也看得清。']]],
  negative: [
    [['closure', '闭合'], ['The eye’s habit of finishing an outline that has gaps in it.', '轮廓有缺口时，眼睛会自动把它补完整。']],
    [['figure reversal', '图底反转'], ['When the empty part and the drawn part change places as you look.', '看着看着，画出来的部分和空着的部分互换了角色。']]],
  geometry: [
    [['tangent', '切点'], ['The point where a line meets a circle without a corner.', '直线和圆平滑相接的地方，没有折角。']],
    [['superellipse', '超椭圆'], ['A shape between a square and a circle, whose sides are never quite straight.', '介于方形和圆形之间的形状，四条边都带一点弧度。']],
    [['module', '模数'], ['One small measure that all the other sizes are multiples of.', '一个小的基本尺寸，其他尺寸都是它的倍数。']]],
  optical: [
    [['optical centre', '视觉中心'], ['The place that looks like the middle. It lies a little above the measured one.', '看起来在正中间的位置，通常比量出来的中心略高。']],
    [['ink trap', '墨阱'], ['A notch cut into a joint so that spreading ink fills it and the corner stays sharp.', '在笔画相交处切出的小缺口。油墨扩散时正好填满它，转角依然清晰。']]],
  curves: [
    [['Bézier curve', '贝塞尔曲线'], ['A curve steered by two end points and two handles. Drawing programs store every curve this way.', '由两个端点和两个控制柄决定的曲线。绘图软件里的曲线都是这样保存的。']],
    [['handle', '控制柄'], ['The arm that pulls a curve out of its point. Its length and direction decide the bend.', '从节点伸出来的小杆，长度和方向决定曲线怎么弯。']],
    [['curvature', '曲率'], ['How sharply a line bends at one place. The eye notices when it jumps.', '曲线在某一处弯得有多急。曲率突然变化时，眼睛会察觉。']]],
  abstract: [
    [['simplification', '简化'], ['Leaving out what the viewer does not need in order to name the thing.', '去掉对辨认没有帮助的部分。']],
    [['silhouette', '剪影'], ['The outline of a thing filled with one colour.', '只用一种颜色填满的外轮廓。']],
    [['icon, index, symbol', '图像、指示、象征'], ['Three ways a sign can work: it looks like the thing, it points to the thing, or people have agreed on it.', '符号的三种方式：长得像、有关联，或者大家约定俗成。']]],
  rhythm: [
    [['symmetry', '对称'], ['Parts that match when they are mirrored or turned.', '翻转或旋转以后能够重合的图形关系。']],
    [['moiré', '摩尔纹'], ['False broad bands that appear when a fine pattern meets the dots of a screen or a print.', '细密的图案遇到屏幕像素或印刷网点时出现的假条纹。']],
    [['progression', '渐变节奏'], ['A repeat in which each step grows or shrinks by the same rule.', '按同一规则逐步变大或变小的重复。']]],
  weight: [
    [['stroke weight', '笔画粗细'], ['How thick a line is compared with the height of the mark.', '笔画的宽度，通常和标志的高度相比较。']],
    [['size-specific version', '分级版本'], ['A second drawing with fewer or thicker parts, made for small sizes.', '专为小尺寸重画的版本，部分更少，笔画更粗。']]],
  monogram: [
    [['ligature', '连字'], ['Two letters drawn as one shape.', '把两个字母画成一个整体。']],
    [['shared stem', '共用笔画'], ['One stroke that belongs to two letters at once.', '同时属于两个字母的一条笔画。']]],
  emblem: [
    [['crest', '徽饰'], ['In heraldry, the part above the shield. In daily speech, the whole badge of a school or a club.', '在纹章里指盾牌上方的部分，日常也用来指学校或球队的整个徽章。']],
    [['roundel', '圆徽'], ['A round badge, often with a name in the ring.', '圆形的徽章，外圈常写着名称。']],
    [['responsive set', '分级徽章'], ['One badge in several drawings, each with its smallest size.', '同一枚徽章的几个画法，各有各的最小尺寸。']]],
  mascot: [
    [['turnaround', '转身图'], ['A sheet that shows a character from all sides, for those who will model or animate it.', '从各个方向展示角色的图，供建模和动画使用。']],
    [['pose sheet', '动作表'], ['Drawings of what a character does, and of what it never does.', '画出角色会做的动作，也写明它绝不会做的动作。']],
    [['line of action', '动势线'], ['One curve through the body that shows where the movement goes.', '贯穿身体的一条曲线，表示动作的走向。']]],
  motion: [
    [['easing', '缓动'], ['How a movement gathers speed and slows down.', '动作如何加速，又如何慢下来。']],
    [['end frame', '定格'], ['The last picture of a moving mark, the one that stays.', '动画结束时停住的那一帧，也就是人们最后看到的标志。']],
    [['sonic logo', '声音标志'], ['A few notes that identify a brand.', '用来识别品牌的几个音。']]],
  draw: [
    [['x-height', 'x 字高'], ['The height of the small letters without their arms and tails.', '小写字母主体部分的高度，不算上下伸出的笔画。']],
    [['stem', '竖干'], ['The main upright stroke of a letter.', '字母中主要的竖笔。']],
    [['colour of a word', '文字灰度'], ['The grey a word makes when you half close your eyes.', '眯起眼睛时，一个单词呈现的整体深浅。']]],
  spacing: [
    [['sidebearing', '字符边距'], ['The white a letter carries on each side inside the typeface.', '字体给每个字母左右两边预留的空白。']],
    [['kerning pair', '字偶'], ['Two neighbours that need their own distance, such as A and V.', '需要单独调整间距的一对字母，比如 A 和 V。']]],
  modify: [
    [['swash', '花饰笔画'], ['A long flourish added to a letter.', '字母上延长出来的装饰笔画。']],
    [['font licence', '字体授权'], ['The contract that says what you may do with a typeface. Not every licence allows a logo.', '规定字体可以怎么用的合同。并非每种授权都允许做标志。']],
    [['alternate', '替换字形'], ['A second drawing of a letter that comes with the typeface.', '字体自带的同一字母的另一种写法。']]],
  hanzi: [
    [['zhonggong', '中宫'], ['The inner part of a character, where the strokes meet. Tight or wide, it sets the mood.', '汉字内部笔画汇聚的部分。收紧或放开，字的气质就不同。']],
    [['seal script', '篆书'], ['An old form of Chinese writing with even lines, still used in seals.', '笔画粗细均匀的古老字体，至今仍用于印章。']],
    [['zhuwen and baiwen', '朱文与白文'], ['In a seal, red lines on white, or white lines on red.', '印章里红字白底叫朱文，白字红底叫白文。']]],
  bilingual: [
    [['lockup', '组合方式'], ['A fixed arrangement of a symbol and one or more names.', '图形与一个或多个名称的固定排列。']],
    [['baseline', '基线'], ['The line that Latin letters stand on. Chinese characters have none.', '拉丁字母站立的那条线。汉字没有基线。']]],
  oneink: [
    [['knockout', '反白'], ['A shape left empty so that the ground shows through.', '不印颜色，让底色透出来的图形。']],
    [['halftone', '网点'], ['Dots of different size that look like grey from a distance.', '大小不同的小点，远看就成了灰色。']],
    [['blind embossing', '素压凹凸'], ['A mark pressed into paper with no ink at all.', '不用油墨，直接把标志压在纸上。']]],
  inks: [
    [['spot colour', '专色'], ['One ink mixed before printing, such as a fixed green for a brand.', '印刷前调好的一种油墨，比如某个品牌固定使用的绿色。']],
    [['CMYK', '四色印刷'], ['Cyan, magenta, yellow and black, printed as small dots that mix in the eye.', '用青、品红、黄、黑四色小点，在眼睛里混合成各种颜色。']],
    [['Delta E', '色差值'], ['A number for how far two colours are apart. Written ΔE.', '表示两种颜色相差多少的数值，写作 ΔE。']],
    [['foil', '烫印'], ['A thin layer of metal pressed onto paper with heat.', '用热压把一层薄金属膜转印到纸上。']]],
  dark: [
    [['reversed version', '反白版本'], ['The mark drawn light for dark grounds. It often needs slightly thinner strokes.', '用在深色背景上的浅色版本，笔画往往要稍细一些。']],
    [['irradiation', '光渗现象'], ['A light shape on a dark ground looks larger than a dark one on a light ground.', '深色背景上的浅色图形，看起来比同样大小的深色图形大。']],
    [['overlay', '压暗层'], ['A tint laid over a photograph so that a mark can be read on it.', '盖在照片上的一层颜色，让标志看得清。']]],
  access: [
    [['colour vision deficiency', '色觉缺陷'], ['Seeing some colours as nearly the same. About one man in twelve of European descent has it.', '把某些颜色看成几乎一样。欧洲裔男性中大约每十二人就有一人如此。']],
    [['WCAG', '无障碍网页指南'], ['The international guidelines for web pages that everybody can use.', '国际通用的指南，说明怎样让所有人都能使用网页。']]],
  position: [
    [['positioning statement', '定位陈述'], ['One sentence: for whom, against what, with what difference, and why it can be believed.', '一句话说清楚：为谁、和谁比、有什么不同、凭什么可信。']],
    [['proof point', '可信依据'], ['A fact that anyone can check and that supports the promise.', '人人都能核实、用来支持承诺的事实。']]],
  naming: [
    [['descriptive name', '描述性名称'], ['A name that says what the thing is. Easy to understand, hard to protect.', '直接说明产品是什么的名字，好懂，但很难保护。']],
    [['coined name', '臆造名称'], ['A word that did not exist before.', '原本不存在、专门造出来的词。']],
    [['tone of voice', '语气'], ['How a brand speaks: the length of its sentences, its words, its manners.', '品牌说话的方式，包括句子长短、用词和礼貌程度。']]],
  brandtype: [
    [['type family', '字体家族'], ['All the weights, widths and slants of one typeface.', '同一款字体的全部粗细、宽窄和斜体。']],
    [['variable font', '可变字体'], ['One file from which any weight or width between two ends can be taken.', '一个文件里包含两端之间任意粗细或宽窄的字体。']],
    [['fallback font', '后备字体'], ['The typeface shown until the real one has loaded, or when it cannot.', '真正的字体加载完成前，或无法加载时，暂时顶替的字体。']]],
  pattern: [
    [['tile', '图案单元'], ['The piece of a pattern that is repeated.', '图案中不断重复的那一块。']],
    [['duotone', '双色调'], ['A photograph printed in two inks.', '只用两种油墨印刷的照片。']],
    [['supergraphic', '超大图形'], ['A part of the mark enlarged until it becomes a surface.', '把标志的一部分放得很大，让它变成画面。']]],
  icons: [
    [['keyline', '关键线'], ['The guide shapes, a square, a circle and two rectangles, that make icons look equally large.', '方形、圆形和两种长方形辅助线，让一套图标看起来同样大。']],
    [['pictogram', '图形符号'], ['A picture that stands in for words, such as the figure on a toilet door.', '代替文字的图形，比如洗手间门上的小人。']],
    [['pixel fitting', '像素对齐'], ['Moving straight edges onto whole pixels so that they stay sharp.', '把直边对准整数像素，让它保持清晰。']]],
  grid: [
    [['margin', '页边距'], ['The empty frame round a page.', '版面四周的空白。']],
    [['gutter', '栏间距'], ['The space between two columns.', '两栏之间的空隙。']],
    [['baseline grid', '基线网格'], ['Even lines that all the text stands on.', '让所有文字对齐的等距横线。']]],
  dynamic: [
    [['fixed and free', '固定与可变'], ['The part of a changing identity that never moves, and the part that may.', '动态识别里永远不变的部分和可以变化的部分。']],
    [['parameter', '参数'], ['A number that changes the drawing, such as the hour or the wind.', '能改变图形的数值，比如时间或风速。']],
    [['generative identity', '生成式识别'], ['A system in which a program draws the versions.', '由程序按规则画出各种版本的识别系统。']]],
  packaging: [
    [['dieline', '刀版图'], ['The flat drawing of a box: where it is cut, folded and glued.', '包装盒的展开图，标明哪里切、哪里折、哪里上胶。']],
    [['range', '系列包装'], ['Several products that share one design and differ in one thing, such as colour.', '共用一套设计、只在一处不同（比如颜色）的一组产品。']],
    [['quiet zone', '条码空白区'], ['The empty margin at both sides of a bar code. Without it a scanner fails.', '条形码两边的空白。没有它，扫描器读不出来。']]],
  wayfinding: [
    [['decision point', '决策点'], ['A place where a visitor has to choose a way. Signs belong here.', '需要选择方向的地方，也是该放指示牌的地方。']],
    [['landmark', '地标'], ['Something that can be seen from far away and remembered.', '远处就能看到、容易记住的东西。']],
    [['heads-up map', '顺向地图'], ['A map turned so that up is the way you are facing.', '把你面朝的方向放在上方的地图。']]],
  digital: [
    [['design token', '设计变量'], ['A named value, such as one colour or one corner radius, used in every screen.', '有名字的数值，比如一种颜色或圆角，所有界面都用它。']],
    [['safe area', '安全区域'], ['The middle of an app icon that no phone cuts off.', '应用图标中间不会被裁掉的部分。']],
    [['state', '状态'], ['What a button looks like at rest, pressed, chosen or switched off.', '按钮在平时、按下、选中和不可用时的样子。']]],
  brief: [
    [['brief', '设计需求'], ['One page that says what the design must do, for whom, where and by when.', '用一页纸说明设计要做到什么、给谁看、用在哪里、什么时候完成。']],
    [['constraint', '限制条件'], ['A limit that is given, such as one ink or a tag of 12 mm.', '事先给定的限制，比如只能用一种油墨，或吊牌只有 12 毫米。']],
    [['deliverable', '交付物'], ['What will be handed over at the end.', '项目结束时要交出的东西。']]],
  concept: [
    [['mind map', '思维导图'], ['Words written round one word, each leading to the next.', '围绕一个词不断写出相关的词。']],
    [['visual pun', '视觉双关'], ['One shape that is two things at once.', '一个图形同时表示两样东西。']],
    [['cliché', '套路'], ['A picture everyone in the trade already uses.', '同行都在用的图形。']]],
  vector: [
    [['anchor point', '节点'], ['A point that holds a path in place.', '固定路径位置的点。']],
    [['extreme', '极点'], ['The highest, lowest or outermost point of a curve. Put anchor points there.', '曲线最高、最低或最外侧的点。节点就放在这里。']],
    [['outline stroke', '轮廓化描边'], ['Turning a line with a thickness into a filled shape.', '把有粗细的线变成填色的图形。']]],
  present: [
    [['rationale', '设计说明'], ['The reasons for a design, in words the client uses.', '用客户听得懂的话说明为什么这样设计。']],
    [['case for change', '更换的理由'], ['Why the present mark no longer does its job.', '说明现有标志为什么不再够用。']]],
  critique: [
    [['critique', '设计评议'], ['A talk about work in progress, held against the brief.', '对照设计需求，讨论尚未完成的作品。']],
    [['A/B comparison', '并排比较'], ['Two versions that differ in one thing, seen side by side.', '只有一处不同的两个版本，放在一起看。']]],
  recall: [
    [['recognition', '再认'], ['Knowing a mark again when you see it.', '再次见到时能认出来。']],
    [['recall', '回忆'], ['Bringing a mark to mind with nothing in front of you.', '眼前什么都没有时能想起来。']],
    [['distinctive asset', '专属识别元素'], ['A colour, shape or sound that people link to one brand only.', '人们只会联想到某一个品牌的颜色、形状或声音。']]],
  rebrand: [
    [['brand equity', '品牌资产'], ['The value stored up in what people already know and trust.', '人们已有的认识和信任所积累的价值。']],
    [['roll-out', '分批更换'], ['The months in which the old and the new mark are both in the street.', '新旧标志同时出现在街上的那段时间。']]],
  trademark: [
    [['class of goods', '商品类别'], ['The groups of goods and services a trademark is registered for. The Nice system has 45.', '商标注册所对应的商品和服务分组。国际通用的尼斯分类共有 45 类。']],
    [['likelihood of confusion', '混淆可能性'], ['Whether a buyer could think that two marks come from the same maker.', '买家会不会以为两个标志来自同一家。']]],
  modernists: [
    [['modernism', '现代主义'], ['A movement that wanted plain form, clear order and design for everybody.', '主张形式简洁、秩序清楚、为大众设计的思潮。']],
    [['International Style', '国际主义风格'], ['The Swiss way with grids, sans serif type and photographs, from the 1950s on.', '20 世纪 50 年代兴起于瑞士的风格，用网格、无衬线字体和照片。']]],
  corporate: [
    [['corporate identity', '企业识别'], ['Everything by which a company can be recognised, planned as one.', '统一规划的、能让人认出一家公司的所有元素。']],
    [['house style', '企业风格'], ['The older British word for the same thing.', '英国较早的说法，意思与企业识别相近。']]],
  japan: [
    [['kamon', '家纹'], ['A Japanese family crest, usually one plant or animal in a circle.', '日本的家族纹章，多为圆形里的一种植物或动物。']],
    [['noren', '暖帘'], ['The cloth curtain at the door of a Japanese shop, printed with its mark.', '日本店铺门口印有标记的布帘。']]],
  china: [
    [['zihao', '字号'], ['The name of an old Chinese shop, written large on its board.', '老店铺的名称，大字写在招牌上。']],
    [['double reading', '一形两读'], ['One drawing that can be read as a word and seen as a thing.', '同一个图形，既能读成字，又能看成物。']]],
  today: [
    [['flat design', '扁平设计'], ['Drawing without shadows, shine or bevels.', '不用阴影、高光和立体边缘的画法。']],
    [['responsive logo', '响应式标志'], ['A mark with several drawings, chosen by the room there is.', '按空间大小切换不同画法的标志。']]]
};
TM.N = Object.values(TM.W).reduce((n, a) => n + a.length, 0);
TM.list = (M, L, t, bar = '', part = null) => `<p class="lb-lead">${L([`${TM.N} words of the trade, grouped by the sheet that teaches them.`, `行业里的 ${TM.N} 个词，按讲到它们的图纸分组。`])}</p>${bar}` + LZ.CH.filter(c => TM.W[c.id] && (part == null || c.part === part)).map(c => `<section class="wd-sec"><h2><span>${c.no}</span>${L(c.n)}${LZ.T[c.id] ? `<button class="u-btn sm ghost" data-sheet="${c.id}">${L(['Open the sheet', '打开这张图纸'])}</button>` : ''}</h2><dl>${TM.W[c.id].map(([w, d]) => `<div><dt>${L(w)}${M.lang ? `<small lang="en">${w[0]}</small>` : `<small lang="zh-CN">${w[1]}</small>`}</dt><dd>${L(d)}</dd></div>`).join('')}</dl></section>`).join('');
root.TERMS = TM; if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);
