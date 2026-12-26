/* Make Your Mark: sheets 05 and 06. Colour (owning one, standing apart, contrast, versions, specifications) and the logo family
   (lockups, responsive versions, clear space, minimum size). The small drawing helpers both sheets and their proofs share are kept on LZ.COL. */
(function (root) {
'use strict';
const C = root.MYM || require('./core.js'), MK = root.MK || require('./marks.js'), K = root.KIT || require('./kit.js'), LZ = root.LESSONS || require('./lessons.js');
const REAL = root.REAL || require('./real.js');
/* the credit of a real case: the real marks when they are shown (see real.js), the study's own credit when they are not */
const rsrc = (ids, old, more) => { if (!REAL.use(...ids)) return old; const x = REAL.src(...ids); return more ? [x[0] + ' ' + more[0], x[1] + more[1]] : x; };

const { B, H } = LZ, T = C.STD, G = '#0B6E4F', INK = K.INK, f1 = v => +(+v).toFixed(1), one = v => C.round(v, 1);
const pxf = (spec, n, label, o) => `<figure class="k-pxf">${K.px(spec, n, o)}<figcaption>${label}</figcaption></figure>`, pxs = (...f) => `<div class="k-pxs">${f.join('')}</div>`;
const fit = (s, cx, cy, maxW, maxH, o = {}) => { const [W, Hh] = MK.size(s, o.lay), h = Math.min(maxH, maxW * Hh / W); return K.lock(s, cx, cy - h / 2, h, { ...o, cx: 1 }); };

/* ---------- helpers shared with the proofs ---------- */
const COL = {};
const pol = (cx, cy, r, a) => [cx + r * Math.sin(a * Math.PI / 180), cy - r * Math.cos(a * Math.PI / 180)];
const arc = (cx, cy, r1, r2, a0, a1) => { const [x1, y1] = pol(cx, cy, r2, a0), [x2, y2] = pol(cx, cy, r2, a1), [x3, y3] = pol(cx, cy, r1, a1), [x4, y4] = pol(cx, cy, r1, a0), big = a1 - a0 > 180 ? 1 : 0;
  return `M${f1(x1)} ${f1(y1)}A${f1(r2)} ${f1(r2)} 0 ${big} 1 ${f1(x2)} ${f1(y2)}L${f1(x3)} ${f1(y3)}A${f1(r1)} ${f1(r1)} 0 ${big} 0 ${f1(x4)} ${f1(y4)}Z`; };
COL.pol = pol;
/* the hue wheel: 0° (red) at the top, turning clockwise */
COL.wheel = (cx, cy, r, o = {}) => { let out = ''; for (let a = 0; a < 360; a += 10) out += K.path(arc(cx, cy, r * .66, r, a - 5, a + 5.5), C.hsl(a, o.s || .75, o.l || .5)); return out; };
/* a rival on the wheel: a dot, and the 30° on each side of it that are taken */
COL.rival = (cx, cy, r, h, label) => { const [x, y] = pol(cx, cy, r * .83, h); return K.path(arc(cx, cy, r + 3, r + 8, h - T.hue, h + T.hue), '#8A8F98') + K.circ(x, y, 6.5, '#FFFFFF', { s: INK, sw: 1.5 }) + (label == null ? '' : K.t(x, y + 3, label, { a: 'middle', sz: 8.5, c: INK, w: 700 })); };
/* the brand's own hand on the wheel */
COL.hand = (cx, cy, r, h, col) => { const [x, y] = pol(cx, cy, r * .83, h); return K.line(cx, cy, x, y, INK, 2) + K.circ(cx, cy, 3, INK) + K.circ(x, y, 9, col, { s: INK, sw: 2 }); };
COL.hueName = h => { h = ((h % 360) + 360) % 360; return h < 15 || h >= 345 ? ['red', '红'] : h < 45 ? ['orange', '橙'] : h < 70 ? ['yellow', '黄'] : h < 170 ? ['green', '绿'] : h < 200 ? ['teal', '青'] : h < 260 ? ['blue', '蓝'] : h < 300 ? ['purple', '紫'] : ['pink', '粉红']; };
/* a pouch on a shelf, in one colour, with the mark reversed out of it */
COL.pack = (x, y, w, h, c, spec, o = {}) => { const on = C.on(c);
  return `<g>${o.hl ? K.rect(x - 4, y - 5, w + 8, h + 9, 'none', { s: K.MAG, sw: 2, r: 4 }) : ''}${K.path(`M${f1(x + w * .08)} ${f1(y)}H${f1(x + w * .92)}L${f1(x + w)} ${f1(y + h)}H${f1(x)}Z`, c)}${K.rect(x + w * .08, y, w * .84, h * .1, C.mix(c, '#000000', .28))}
    ${spec ? K.m({ ...K.icon(spec), box: 'none', pc: null, ex: [] }, x + w * .24, y + h * .24, w * .52, { mono: on, bg: c }) : K.circ(x + w / 2, y + h * .45, w * .2, on)}${K.rect(x + w * .25, y + h * .76, w * .5, h * .04, on, { op: .75 })}${K.rect(x + w * .33, y + h * .85, w * .34, h * .035, on, { op: .5 })}</g>`; };
/* how much of a space sw by sh a version of a logo fills when it is scaled to fit */
COL.fill = (spec, lay, sw, sh) => { const [W, Hh] = MK.size(spec, lay), k = Math.min(sw / W, sh / Hh); return W * k * Hh * k / (sw * sh); };
/* which version goes in a space n px wide: the widest that fits */
COL.version = n => (n >= T.fam.full ? 'full' : n >= T.fam.lock ? 'h' : n >= T.fam.icon ? 'icon' : 'none');
/* a rough conversion to the four process inks. Real conversions depend on the press and the paper. */
COL.cmyk = hex => { const [r, g, b] = C.rgb(hex).map(v => v / 255), k = 1 - Math.max(r, g, b); return k >= 1 ? [0, 0, 0, 100] : [(1 - r - k) / (1 - k), (1 - g - k) / (1 - k), (1 - b - k) / (1 - k), k].map(v => Math.round(v * 100)); };
/* the ink for a ground by the game's rule: the colour if it reaches 3 : 1, if not black or white, whichever is higher */
COL.onGround = (c, g) => { const rc = C.ratio(c, g), rb = C.ratio(INK, g), rw = C.ratio('#FFFFFF', g); return { rc, rb, rw, use: rc >= T.con ? 'colour' : rb >= rw ? 'black' : 'white' }; };
COL.VN = { colour: ['Colour', '彩色'], black: ['Black', '黑色'], white: ['White', '白色'] };
LZ.COL = COL;

/* ================= 05 · colour ================= */
const LEAF = { ...B.leaf, cw: G }, LEAFS = B.leafKinds.pict, RIV = [100, 132, 163];
const MEAN = [
  { c: ['Red', '红色'], a: [['in China', '在中国'], ['luck, weddings,', '喜庆、婚礼、'], ['the New Year', '过年']], b: [['Europe and North America', '在欧洲和北美'], ['stop, danger,', '停止、危险、'], ['also sale prices', '也用来标打折']],
    n: ['A red bank can look lucky in Shanghai and alarming in Frankfurt. The colour did not change. The people looking at it did.', '银行招牌用红色，有人会想到喜庆，有人却可能联想到警告。即使是同一种红色，上海和法兰克福的顾客也未必会有同样的感受。'] },
  { c: ['White', '白色'], a: [['in parts of East Asia', '在东亚一些地方'], ['mourning,', '丧事、'], ['funerals', '哀悼']], b: [['Europe and North America', '在欧洲和北美'], ['weddings,', '婚礼、'], ['clean and simple', '干净和简洁']],
    n: ['White flowers on a gift box mean one thing in Paris and another in many East Asian homes. Ask someone who lives there before you print.', '礼盒上印一朵白花，巴黎的顾客和一些东亚家庭可能会有不同联想。正式印刷前，不妨先请当地顾客看看。'] },
  { c: ['Yellow', '黄色'], a: [['in old China', '在古代中国'], ['the colour kept', '留给皇帝'], ['for the emperor', '专用的颜色']], b: [['Europe and North America', '在欧洲和北美'], ['caution, warnings,', '小心、警告、'], ['also cheerful', '也显得欢快']],
    n: ['The same yellow can say palace roof or wet floor. Shape, type and what stands next to it decide which one people read.', '宫殿屋顶的琉璃瓦和“小心地滑”的警示牌都可以是黄色。黄代表尊贵还是提醒人注意安全，还得看它用在哪里，搭配了什么图形和文字。'] },
  { c: ['Up and down', '涨和跌'], a: [['markets in mainland China', '中国大陆的股市'], ['red: prices rise', '红色：上涨'], ['green: prices fall', '绿色：下跌']], b: [['Europe and North America', '欧洲和北美的股市'], ['green: prices rise', '绿色：上涨'], ['red: prices fall', '红色：下跌']],
    n: ['On a trading screen the two habits are exact opposites. A finance app sold in both places has to let the colours swap.', '两地的行情软件用红绿两色表示涨跌，含义却正好相反。理财应用要同时服务两地用户，就得能按当地习惯对调颜色。'] }
];
const meanPic = (i, side, cx, cy) => { const R = '#C8102E';
  if (i === 0) return side ? K.path(`M${cx - 14} ${cy - 34}H${cx + 14}L${cx + 34} ${cy - 14}V${cy + 14}L${cx + 14} ${cy + 34}H${cx - 14}L${cx - 34} ${cy + 14}V${cy - 14}Z`, K.NO) + K.rect(cx - 22, cy - 6, 44, 12, '#FFFFFF', { r: 2 })
    : K.rect(cx - 26, cy - 36, 52, 72, R, { r: 4 }) + K.path(`M${cx - 26} ${cy - 32}L${cx} ${cy - 8}L${cx + 26} ${cy - 32}V${cy - 36}H${cx - 26}Z`, '#9E0B22') + K.circ(cx, cy + 8, 11, '#F2B632') + K.rect(cx - 4, cy + 4, 8, 8, R);
  if (i === 1) return side ? K.rect(cx - 30, cy + 10, 60, 24, '#FFFFFF', { s: K.MUT, r: 3 }) + K.rect(cx - 20, cy - 10, 40, 20, '#FFFFFF', { s: K.MUT, r: 3 }) + K.rect(cx - 11, cy - 28, 22, 18, '#FFFFFF', { s: K.MUT, r: 3 }) + K.path(`M${cx} ${cy - 32}l-5 -6a3.5 3.5 0 0 1 5 -4a3.5 3.5 0 0 1 5 4Z`, '#E6007E')
    : Array.from({ length: 10 }, (_, k) => `<ellipse cx="${cx}" cy="${cy - 20}" rx="7" ry="18" fill="#FFFFFF" stroke="${K.MUT}" stroke-width="1" transform="rotate(${k * 36} ${cx} ${cy})"/>`).join('') + K.circ(cx, cy, 8, '#F4E9B8', { s: K.MUT });
  if (i === 2) return side ? K.path(`M${cx} ${cy - 34}L${cx + 38} ${cy + 30}H${cx - 38}Z`, '#FFD400', { s: INK, sw: 3, fill: '#FFD400' }) + K.rect(cx - 3.5, cy - 12, 7, 24, INK, { r: 2 }) + K.circ(cx, cy + 21, 4, INK)
    : K.path(`M${cx - 44} ${cy + 4}Q${cx - 30} ${cy - 4} ${cx - 22} ${cy - 26}H${cx + 22}Q${cx + 30} ${cy - 4} ${cx + 44} ${cy + 4}L${cx + 40} ${cy + 10}H${cx - 40}Z`, '#E0A100') + K.rect(cx - 24, cy - 31, 48, 6, '#B47F00', { r: 2 }) + [-18, -6, 6, 18].map(d => K.line(cx + d, cy - 24, cx + d * 1.5, cy + 8, '#B47F00', 1.5)).join('') + K.rect(cx - 30, cy + 10, 8, 26, R) + K.rect(cx + 22, cy + 10, 8, 26, R) + K.rect(cx - 36, cy + 36, 72, 5, '#C9CDD3');
  const up = (x, c) => K.path(`M${x} ${cy - 30}l18 22h-11v34h-14v-34h-11Z`, c), dn = (x, c) => K.path(`M${x} ${cy + 30}l18 -22h-11v-34h-14v34h-11Z`, c);
  return side ? up(cx - 24, K.OK) + dn(cx + 24, K.NO) : up(cx - 24, K.NO) + dn(cx + 24, K.OK); };
const GROUNDS = [[['White paper', '白纸'], '#FFFFFF'], [['Cream', '米色'], '#F3E9D2'], [['Mid green', '中绿'], '#5FA583'], [['Brand green', '品牌绿'], G], [['Night blue', '深蓝'], '#16233B']];
const INKS = [[['Colour', '彩色'], G], [['Black', '黑色'], INK], [['White', '白色'], '#FFFFFF']];
const VERS = [[['full colour', '彩色版'], null, '#FFFFFF'], [['one colour', '单色版'], G, '#FFFFFF'], [['black', '黑色版'], INK, '#FFFFFF'], [['reversed', '反白版'], '#FFFFFF', G]];
const PLACES = [
  { n: ['Website', '网站'], v: 0, t: ['A white page on a screen. Nothing limits the inks and green on white is 6.3 : 1, so the full colour version is used.', '屏幕上的白色页面。没有油墨数量的限制，绿色在白底上的对比度是 6.3 : 1，所以用彩色版。'] },
  { n: ['Newspaper', '报纸'], v: 2, t: ['A small advert printed in black ink only. There is no green to print with, so the black version is used.', '只用黑色油墨印的小广告。没有绿色可印，所以用黑色版。'] },
  { n: ['Cloth bag', '布袋'], v: 1, t: ['Screen printing on cloth is charged per ink. One ink, and it can be the brand green: the one colour version.', '布上丝网印刷按油墨数收费。只印一种油墨，而且可以是品牌绿：用单色版。'] },
  { n: ['Dark photo', '深色照片'], v: 3, t: ['Green on a dark picture is under 3 : 1 and disappears. White is far stronger, so the reversed version is used.', '在这张深色照片上，绿色标志和背景的对比度不到 3 : 1，轮廓不容易看清。换成白色会醒目得多，选反白版。'] },
  { n: ['Awning', '遮阳篷'], v: 3, t: ['The awning itself is brand green. Green on green is 1 : 1. The mark is reversed out in white.', '遮阳篷本身就是品牌绿。绿上加绿是 1 : 1。标志要用白色反出来。'] }];
const placePic = (i, L) => { const x = 228, w = 124;
  if (i === 0) return K.rect(x, 24, w, 190, '#FFFFFF', { s: K.LINE, r: 4 }) + K.rect(x, 24, w, 16, '#DDE1E6', { r: 4 }) + [0, 1, 2].map(k => K.circ(x + 9 + k * 9, 32, 2.5, '#A9AEB6')).join('') + fit(B.leaf, x + w / 2, 62, 96, 24) + K.rect(x + 10, 84, w - 20, 50, '#DCEAF2') + K.textRows(x + 10, 146, w - 20, 5);
  if (i === 1) return K.rect(x, 16, w, 206, '#F4F1EA', { s: K.LINE }) + K.rect(x + 8, 24, w - 16, 12, INK) + K.textRows(x + 8, 46, 50, 9, '#B8BEC6', 8, 3) + K.textRows(x + 66, 46, 50, 9, '#B8BEC6', 8, 3) + K.rect(x + 8, 128, w - 16, 54, '#FFFFFF', { s: INK }) + fit(B.leaf, x + w / 2, 155, 92, 24, { mono: INK }) + K.textRows(x + 8, 192, w - 16, 3, '#B8BEC6', 8, 3);
  if (i === 2) return K.tote(LEAFS, x + 6, 40, 140, { mono: G });
  if (i === 3) return K.rect(x, 30, w, 170, '#22303A', { r: 4 }) + K.path(`M${x} 150L${x + 36} 104L${x + 62} 132L${x + 92} 92L${x + w} 136V196a4 4 0 0 1 -4 4H${x + 4}a4 4 0 0 1 -4 -4Z`, '#15202A') + K.circ(x + 96, 58, 10, '#3B4C59') + fit(B.leaf, x + w / 2, 164, 96, 24, { mono: '#FFFFFF', bg: '#15202A' });
  return K.rect(x, 40, w, 170, '#F1ECE3') + K.rect(x, 40, w, 54, G) + [0, 1, 2, 3, 4, 5].map(k => K.path(`M${x + k * (w / 6)} 94a${w / 12} 9 0 0 0 ${w / 6} 0Z`, G)).join('') + fit(B.leaf, x + w / 2, 66, 100, 24, { mono: '#FFFFFF', bg: G }) + K.rect(x + 12, 122, 56, 70, '#DCEAF2', { s: INK }) + K.rect(x + 80, 122, 32, 88, G, { s: INK }) + K.rect(x, 204, w, 6, '#C9CDD3'); };
const GRAD = { k: 'pict', g: 'leaf', box: 'circle', grad: 1, knock: 0, c: G, c2: '#F2B632', w: 12 }, FLAT = { k: 'pict', g: 'leaf', box: 'circle', w: 12, c: G };
const JOBS = [
  { n: ['Screen', '屏幕'], hi: 0, t: ['A screen makes colour from red, green and blue light. Give the colour as RGB numbers or as the six character HEX code, which is the same three numbers written in another way.', '屏幕把红、绿、蓝三种色光按不同比例混合，显示出各种颜色。RGB 和六位 HEX 色值是记录这三种色光强度的两种写法。'] },
  { n: ['Print with photos', '带照片的印刷'], hi: 1, t: ['A press mixes four inks in tiny dots: cyan, magenta, yellow and black. Photographs need all four, so the logo on that page is built from the same four.', '放大看一张四色印刷的照片，你会发现许多细小的青、品红、黄、黑网点。标志和照片印在同一页时，也可以用这四种油墨印出品牌色。'] },
  { n: ['Exact flat colour', '颜色必须准'], hi: 2, t: ['A spot ink is mixed before printing and goes on as one flat layer. It costs one more plate, and it gives the same green on every tin and every reprint.', '专色油墨在印刷前就调好了。虽然要多用一块印版，但要让成千上万个罐子的绿色保持一致，用专色就更容易控制。'] },
  { n: ['One ink or engraving', '单色或雕刻'], hi: 3, t: ['A rubber stamp, a laser or a newspaper’s black plate has no colour values at all. Send the black artwork: the shape alone.', '刻橡皮章或做激光雕刻时，师傅需要知道哪里保留、哪里刻掉。交付一份轮廓清楚的纯黑稿就行。只用黑墨印刷的报纸也适合用这一版。'] }];
const TB = '#81D8D0';

LZ.add({ id: 'colour', plates: [
  { id: 'own', k: 'idea', h: ['Colour arrives first', '最先到的是颜色'],
    p: [['Walk toward a shop from the far end of a street. First you see a patch of colour. Closer, a shape. Only at the door can you read the name.', '想象你从街对面走向一家店。远远看去，最先映入眼帘的可能是招牌的颜色。再近些，你认出了图案。快到门口时，才读清了店名。'],
      ['So the colour is the part of an identity that works from the greatest distance, and the part people remember when they have forgotten everything else.', '有时候，顾客说不出标志长什么样，却记得那家店的招牌是蓝色的。这就是为什么设计品牌时，值得花心思选好主色。'],
      ['A brand comes to own a colour in one way only: it uses exactly the same one, everywhere, for years.', '想让顾客一看到某种颜色就想到你的品牌，需要多年如一日，在不同场合坚持使用同一种颜色。']],
    fig: L => K.svg(360, 240, K.line(8, 186, 352, 186, K.LINE) + K.shop(B.leaf, 26, 186 - 31, 43) + K.shop(B.leaf, 96, 186 - 68, 94) + K.shop(B.leaf, 204, 186 - 106, 147)
      + [[48, ['far: colour', '远处：颜色']], [143, ['nearer: shape', '近一些：形状']], [277, ['at the door: name', '到门口：名字']]].map(([x, c]) => K.cap(x, 206, c[L], { a: 'middle', sz: 9 })).join('')
      + K.path('M30 226H330M322 220l8 6l-8 6', '', { s: K.MAG, sw: 1.5 }) + K.cap(180, 30, L ? '同一家店，走得越来越近' : 'the same shop, walking closer', { a: 'middle', c: K.MAG })) },
  { id: 'hsl', k: 'how', h: ['Three dials make a colour', '三个旋钮调出一种颜色'],
    p: [['Hue is the place on the wheel: red at the top, then orange, yellow, green, blue, purple and back to red. It is measured in degrees.', '想知道颜色偏红还是偏蓝，可以看它在色轮上的位置，这就是色相。色轮绕一圈是 360°，从顶部的红色开始，依次经过橙、黄、绿、蓝、紫，最后又回到红色。'],
      ['Saturation is how much colour there is, from grey to full strength. Lightness runs from black through the colour to white.', '饱和度是颜色有多浓，从灰到最浓。明度从黑开始，经过这种颜色，一直到白。'],
      ['Move the three sliders. A brand colour is one exact setting of all three, and the lightness decides whether it can be seen on white paper.', '分别拖动三个滑块，看看哪一个能改变颜色的种类，哪一个能让颜色变淡。最后调一调明度，观察标志在白底上是否依然清晰。']],
    ctl: [{ id: 'h', k: 'r', min: 0, max: 345, step: 15, v: 165, n: ['Hue', '色相'], u: '°' }, { id: 's', k: 'r', min: 20, max: 100, step: 10, v: 80, n: ['Saturation', '饱和度'], u: '%' }, { id: 'l', k: 'r', min: 15, max: 85, step: 5, v: 30, n: ['Lightness', '明度'], u: '%' }],
    fig: (L, s) => { const col = C.hsl(s.h, s.s / 100, s.l / 100), sp = { ...B.leaf, c: col, cw: col }, sx = 20 + (s.s - 20) / 10 * 14.2 + 7.1, lx = 20 + (s.l - 15) / 5 * 8.53 + 4.3;
      return K.svg(360, 240, COL.wheel(84, 84, 62) + COL.hand(84, 84, 62, s.h, col)
        + K.cap(20, 168, L ? '饱和度' : 'saturation') + Array.from({ length: 9 }, (_, k) => K.rect(20 + k * 14.2, 172, 14.4, 12, C.hsl(s.h, (20 + k * 10) / 100, s.l / 100))).join('') + K.path(`M${f1(sx)} 185l-4 6h8Z`, INK)
        + K.cap(20, 208, L ? '明度' : 'lightness') + Array.from({ length: 15 }, (_, k) => K.rect(20 + k * 8.53, 212, 8.7, 12, C.hsl(s.h, s.s / 100, (15 + k * 5) / 100))).join('') + K.path(`M${f1(lx)} 225l-4 6h8Z`, INK)
        + K.chip(186, 12, 162, 84, col, col, { sz: 10 }) + fit(sp, 267, 126, 150, 40) + K.cup({ ...LEAFS, c: col }, 196, 158, 70) + K.card(sp, 256, 168, 92)); },
    note: (L, s) => { const col = C.hsl(s.h, s.s / 100, s.l / 100), rt = one(C.ratio(col, '#FFFFFF')), n = COL.hueName(s.h)[L];
      return L ? `色相 ${s.h}°（${n}），饱和度 ${s.s}%，明度 ${s.l}%。它在白底上的对比度是 ${rt} : 1，${rt >= T.con ? '对比度达到 3 : 1，在白纸上也看得清。' : '不到 3 : 1，印在白纸上太淡。'}`
        : `Hue ${s.h}° (${n}), saturation ${s.s}%, lightness ${s.l}%. Against white it has a contrast of ${rt} : 1, ${rt >= T.con ? 'which reaches 3 : 1, so it holds on white paper.' : 'which is under 3 : 1: too pale for white paper.'}`; } },
  { id: 'apart', k: 'how', h: ['Stand 30° from every rival', '离每个对手至少 30°'],
    p: [['Tea is sold in green. Three rivals already sit on the shelf at hues of 100°, 132° and 163°. Each grey band on the wheel is the 30° on both sides of a rival that are already taken.', '这排货架上已经有三款绿色茶叶包装，色相分别是 100°、132° 和 163°。色轮上的灰带以这三种绿色为中心，向两侧各延伸 30°。灰带里的颜色都和现有包装比较接近。'],
      [`Turn the hue until the pack leaves the grey bands. The rule this game uses: a brand colour stands at least ${T.hue}° of hue from the nearest rival in its own trade.`, `拖动滑块，给新茶叶换一种容易辨认的颜色。本题要求新包装与每款竞品的色相至少相差 ${T.hue}°。`],
      ['The gap is measured the short way round the wheel, so it is never more than 180°. Rivals in another trade do not count: a green bank and a green tea never meet on a shelf.', '在色轮上从一种颜色走到另一种颜色，顺时针和逆时针都能到。计算色相差时取较短的那段，所以最多相差 180°。这里只比较同一货架上的茶叶，不必避开某家银行的绿色。']],
    ctl: [{ id: 'h', k: 'r', min: 0, max: 345, step: 15, v: 150, n: ['Hue of the new pack', '新包装的色相'], u: '°' }],
    fig: (L, s) => { const mn = Math.min(...RIV.map(h => C.hueGap(h, s.h))), ok = mn >= T.hue, col = C.hsl(s.h, .7, .38);
      return K.svg(360, 240, COL.wheel(92, 112, 68) + RIV.map((h, i) => COL.rival(92, 112, 68, h, i + 1)).join('') + COL.hand(92, 112, 68, s.h, col) + K.cap(92, 22, L ? '色轮' : 'the hue wheel', { a: 'middle' })
        + K.cap(270, 22, L ? '茶叶货架' : 'the tea shelf', { a: 'middle' }) + K.line(188, 150, 352, 150, INK, 2) + RIV.map((h, i) => COL.pack(194 + i * 36, 92, 30, 58, C.hsl(h, .7, .38), null) + K.t(209 + i * 36, 164, h + '°', { a: 'middle', sz: 9 }) + K.circ(209 + i * 36, 80, 6.5, '#FFFFFF', { s: INK, sw: 1.5 }) + K.t(209 + i * 36, 83, i + 1, { a: 'middle', sz: 8.5, c: INK, w: 700 })).join('')
        + COL.pack(308, 78, 38, 72, col, LEAFS) + K.t(327, 164, s.h + '°', { a: 'middle', sz: 9, c: K.MAG, w: 700 })
        + H.verdict(188, 196, ok, L ? `离最近的对手 ${mn}°` : `nearest rival: ${mn}° away`) + K.t(208, 212, L ? `至少要 ${T.hue}°` : `needs at least ${T.hue}°`, { sz: 9.5 })); },
    note: (L, s) => { const mn = Math.min(...RIV.map(h => C.hueGap(h, s.h))), n = COL.hueName(s.h)[L];
      return mn >= T.hue ? (L ? `当前色相为 ${s.h}°（${n}），与最相近的包装相差 ${mn}°，达到 ${T.hue}° 的要求。顾客更容易从货架上认出这款茶。` : `${s.h}° (${n}): ${mn}° from the nearest rival, which reaches ${T.hue}°. On this shelf it is told apart at a glance.`)
        : (L ? `当前色相为 ${s.h}°（${n}），与最相近的包装只差 ${mn}°，还不到 ${T.hue}°。退后几步看，顾客很容易把两款茶弄混。` : `${s.h}° (${n}): only ${mn}° from the nearest rival, under ${T.hue}°. From two steps away the two packs are the same colour.`); } },
  { id: 'meaning', k: 'why', h: ['One colour, different meanings', '同一种颜色，不同的意思'],
    p: [['A colour carries meanings before the mark is even looked at, and those meanings are learned, so they differ from place to place.', '还没看清标志，顾客可能已经对颜色有了自己的联想。这些联想和生活经验有关，换个地方，同一种颜色就可能让人想到完全不同的事。'],
      ['Press each one. These are common associations, not laws. They vary with age and setting, and they shift over the years.', '点开几种颜色，看看各地常见的联想。即使在同一个地方，不同年龄的人、不同的使用场合，甚至不同年代，都可能改变人们对颜色的理解。'],
      ['A designer does not learn a table of meanings by heart. A designer asks people who live where the brand will be sold, before the colour is chosen.', '所以选定品牌色前，不妨把设计拿给当地顾客看，问问他们第一眼想到了什么。']],
    ctl: [{ id: 'c', k: 's', o: MEAN.map(m => m.c), v: 0, n: ['Colour', '颜色'] }],
    fig: (L, s) => { const m = MEAN[s.c]; return K.svg(360, 240, [m.a, m.b].map((d, j) => { const x = 8 + j * 176; return K.rect(x, 8, 168, 224, K.SOFT, { r: 4 }) + K.cap(x + 84, 28, d[0][L], { a: 'middle', sz: 9, c: K.MAG }) + meanPic(s.c, j, x + 84, 104) + K.t(x + 84, 180, d[1][L], { a: 'middle', f: 'sans', sz: 12.5, c: INK, w: 600 }) + K.t(x + 84, 200, d[2][L], { a: 'middle', f: 'sans', sz: 12.5, c: INK, w: 600 }); }).join('')); },
    note: (L, s) => MEAN[s.c].n[L] },
  { id: 'contrast', k: 'how', h: ['Contrast is a number', '对比度是一个数'],
    p: [['Whether a mark can be seen on a ground is not a matter of taste. Contrast is measured from 1 : 1 (the same colour) to 21 : 1 (black on white).', '想知道标志在背景上够不够醒目，可以先比较两者的明暗。对比度最低为 1 : 1，表示两者亮度相同。白底黑字的对比度最高，为 21 : 1。'],
      [`This game uses the two thresholds of the web accessibility standard WCAG: a graphic such as a logo needs at least ${T.con} : 1 against its ground, and small text needs at least ${T.text} : 1.`, `本游戏参考网页无障碍指南 WCAG 的对比度指标，设了两项练习标准。标志与背景的对比度至少为 ${T.con} : 1，小字与背景的对比度至少为 ${T.text} : 1。`],
      ['Choose a ground, then try the three inks. On some grounds the brand colour is the worst choice of the three.', '先选背景，再分别试试三种颜色。你会发现，在某些背景上，平时最常用的品牌色反倒最难看清。']],
    ctl: [{ id: 'g', k: 's', o: GROUNDS.map(g => g[0]), v: 0, n: ['Ground', '底色'] }, { id: 'v', k: 's', o: INKS.map(g => g[0]), v: 0, n: ['Ink', '标志颜色'] }],
    fig: (L, s) => { const g = GROUNDS[s.g][1], ink = INKS[s.v][1], rt = one(C.ratio(ink, g));
      return K.svg(360, 240, K.rect(12, 12, 206, 150, g, { r: 4, s: K.LINE }) + fit(B.leaf, 115, 72, 170, 46, { mono: ink, bg: g }) + K.t(115, 132, L ? '每天早上九点开门' : 'Open every day from nine', { a: 'middle', sz: 10, f: 'sans', c: ink })
        + INKS.map(([n, c], j) => { const r = one(C.ratio(c, g)), y = 18 + j * 48; return (j === s.v ? K.rect(226, y - 6, 126, 44, 'none', { s: K.MAG, sw: 2, r: 4 }) : '') + K.rect(234, y + 2, 26, 26, c, { s: K.LINE, r: 3 }) + K.t(268, y + 11, n[L], { sz: 10.5, c: INK, w: 700 }) + K.t(268, y + 26, r + ' : 1', { sz: 10.5, c: r >= T.con ? K.OK : K.NO, w: 700 }); }).join('')
        + H.verdict(12, 190, rt >= T.con, L ? `标志：${rt} : 1（至少 ${T.con} : 1）` : `the mark: ${rt} : 1 (needs ${T.con} : 1)`) + H.verdict(12, 214, rt >= T.text, L ? `小字：${rt} : 1（至少 ${T.text} : 1）` : `the small text: ${rt} : 1 (needs ${T.text} : 1)`)); },
    note: (L, s) => { const g = GROUNDS[s.g][1], o = COL.onGround(G, g), rt = one(C.ratio(INKS[s.v][1], g)), use = COL.VN[o.use][L];
      return L ? `这种颜色在这种底色上是 ${rt} : 1。按规则，这种底色上应该用：${use}。` : `This ink on this ground is ${rt} : 1. By the rule, the version for this ground is: ${use.toLowerCase()}.`; } },
  { id: 'versions', k: 'how', h: ['Four versions of one mark', '一个标志的四个版本'],
    p: [['A mark is delivered in four colour versions: full colour, one colour (the brand colour, flat), black, and reversed (white, to stand on the brand colour or on something dark).', '交稿时，通常会准备四个版本。除了原来的彩色版，还要有只用一种品牌色的单色版、纯黑版，以及适合放在深色或品牌色背景上的白色版本，也叫反白版。'],
      [`The rule for choosing: use the colour where it reaches ${T.con} : 1 against the ground and the printing allows it. If not, use black or white, whichever has the higher contrast.`, `先看制作条件是否允许使用彩色，再看标志和背景的对比度是否达到 ${T.con} : 1。两项都满足就用彩色版。否则比较黑色和白色，选对比度更高的版本。`],
      ['Press the five places. The same tea house needs a different version in each, and all of them are the same mark.', '依次点开五个场景。同一家茶馆的标志，用在白底网页、深色照片或印章上，分别该选哪个版本？']],
    ctl: [{ id: 'p', k: 's', o: PLACES.map(p => p.n), v: 0, n: ['Place', '地方'] }],
    fig: (L, s) => { const use = PLACES[s.p].v;
      return K.svg(360, 240, VERS.map(([n, mono, bg], i) => { const x = 8 + (i % 2) * 108, y = 8 + Math.floor(i / 2) * 114, on = i === use; return K.rect(x, y, 100, 106, bg, { r: 4, s: on ? K.MAG : K.LINE, sw: on ? 3 : 1 }) + K.cap(x + 8, y + 17, n[L], { c: i === 3 ? '#FFFFFF' : K.MUT, sz: 9.5 }) + fit(B.leaf, x + 50, y + 62, 84, 30, { mono, bg }) + (on ? K.badge(x + 86, y + 90, true, 8) : ''); }).join('') + placePic(s.p, L)); },
    note: (L, s) => PLACES[s.p].t[L] },
  { id: 'flat', k: 'why', h: ['A gradient needs a flat twin', '渐变的标志要有一个平涂的版本'],
    p: [['On a screen a gradient costs nothing and looks rich. Many of the places a mark must go cannot make a gradient at all.', '屏幕上很容易做出由浅到深的渐变。可如果茶馆明天要把这个标志刻成橡皮章，该怎么办？'],
      ['A rubber stamp has one ink. A laser burns or does not burn. Embroidery thread, a cut vinyl sticker and the small white icons at the top of a phone screen are all one flat colour.', '盖章时，印面沾了墨的地方有颜色，没沾墨的地方就露出纸色。做单色刺绣、切割贴纸或绘制手机状态栏里的白色小图标时，同样需要一个不靠渐变也能看清的版本。'],
      ['Switch to the flat twin. Its leaf is cut out of the disc, so a gap does the work the second colour did. Design this version first, then add the gradient if you still want it.', '切换到纯色版本看看。这里把圆形中的叶子挖空，用留白把叶子和圆形区分开，不需要第二种颜色。先把这个版本做好，再考虑要不要加渐变。']],
    ctl: [{ id: 'flat', k: 't', n: ['Use the flat twin', '用平涂的版本'], v: 0 }],
    fig: (L, s) => { const sp = s.flat ? FLAT : GRAD, col = (x, label, ok, body) => H.panel(x, 16, 108, 168, label) + body + K.badge(x + 54, 206, ok, 11);
      return K.svg(360, 240, col(10, L ? '屏幕' : 'on a screen', true, K.m(sp, 28, 58, 72)) + col(126, L ? '橡皮章' : 'rubber stamp', !!s.flat, K.rect(140, 50, 80, 88, '#FBFAF7', { s: K.LINE }) + K.stamp(sp, 146, 60, 68))
        + col(242, L ? '激光雕刻' : 'laser engraved', !!s.flat, K.rect(256, 50, 80, 88, '#D9B98C', { r: 3 }) + [66, 84, 104, 122].map(y => K.line(256, y, 336, y + 3, '#C9A676', 1)).join('') + K.m(sp, 262, 60, 68, { mono: '#6B4423', bg: '#D9B98C' }))); },
    note: (L, s) => (s.flat ? (L ? '纯色版本在三种场景下都能看清。留意圆形和叶子之间的空隙。' : 'The flat twin: recognisable in all three places. A gap separates the leaf from the disc.') : (L ? '只有渐变的版本：屏幕上没问题，到了单色的地方，叶子和圆融成了一整块。' : 'The gradient alone: fine on a screen. In one colour the leaf and the disc melt into a single blob.')) },
  { id: 'spec', k: 'how', h: ['Writing a colour down', '把颜色写下来'],
    p: [['“Green” is not an instruction. A designer hands over the colour as numbers, and a different kind of number for each way of making colour.', '如果只告诉印刷厂“用绿色”，对方怎么知道你要的是嫩绿还是墨绿？交稿时要给出具体色值。做网页和印包装用的色值，写法也不一样。'],
      ['Press the four jobs to see which specification each one needs.', '把四种工作逐个点一下，看每一种需要哪一种写法。'],
      ['The same green cannot look identical in light, in four inks and in one mixed ink. Conversions between them are approximate, so each value is chosen and checked by eye, and all of them are written into the guidelines.', '屏幕靠发光显示绿色，印刷品上的绿色则来自油墨。直接换算色值，效果往往有差别。把屏幕上的颜色和实际印样放在一起比较，分别确认合适的数值，再写进品牌规范手册。']],
    ctl: [{ id: 'j', k: 's', o: JOBS.map(j => j.n), v: 0, n: ['Job', '工作'] }],
    fig: (L, s) => { const hi = JOBS[s.j].hi, [r, g, b] = C.rgb(G), cm = COL.cmyk(G), box = (i, y, h) => K.rect(150, y, 202, h, K.SOFT, { r: 4, s: i === hi ? K.MAG : 'none', sw: 3 });
      return K.svg(360, 240, K.chip(8, 8, 132, 100, G, L ? 'Morrowleaf 绿' : 'Morrowleaf green', { sz: 10 })
        + K.rect(8, 118, 132, 114, K.SOFT, { r: 4, s: hi === 3 ? K.MAG : 'none', sw: 3 }) + K.cap(16, 134, L ? '黑色稿' : 'black artwork') + K.m(LEAFS, 44, 148, 60, { mono: INK, bg: K.SOFT }) + K.t(74, 224, L ? '只有形状' : 'the shape alone', { a: 'middle', sz: 9 })
        + box(0, 8, 68) + K.cap(160, 24, L ? '屏幕 · RGB 和 HEX' : 'screen · RGB and HEX') + K.t(160, 44, G, { sz: 13, c: INK, w: 700 }) + [[r, '#D6352B', 'R'], [g, '#2E9E4F', 'G'], [b, '#2F6FD6', 'B']].map(([v, c, n], i) => K.t(232, 40 + i * 14, n + ' ' + v, { sz: 9.5, c: INK }) + K.rect(272, 33 + i * 14, 70 * v / 255 + 1, 8, c)).join('')
        + box(1, 84, 68) + K.cap(160, 100, L ? '印刷 · CMYK' : 'print · CMYK') + [[cm[0], '#00A3D9', 'C'], [cm[1], '#E6007E', 'M'], [cm[2], '#FFD400', 'Y'], [cm[3], '#16181D', 'K']].map(([v, c, n], i) => K.circ(170 + i * 46, 126, 9, c, { s: K.LINE }) + K.t(184 + i * 46, 124, n, { sz: 9.5, c: INK, w: 700 }) + K.t(184 + i * 46, 135, v, { sz: 9.5, c: INK })).join('') + K.t(342, 100, L ? '四种油墨，约数' : 'four inks, about', { a: 'end', sz: 9 })
        + box(2, 160, 72) + K.cap(160, 176, L ? '印刷 · 专色' : 'print · spot ink') + K.rect(164, 190, 40, 34, '#D7DADF', { s: INK, r: 3 }) + `<ellipse cx="184" cy="190" rx="20" ry="6" fill="${G}" stroke="${INK}"/>` + K.t(214, 204, L ? '一罐调好的油墨' : 'one tin of mixed ink', { sz: 9.5, c: INK }) + K.t(214, 218, L ? '每次都是同一种绿' : 'the same every time', { sz: 9.5, c: INK })); },
    note: (L, s) => JOBS[s.j].t[L] },
  { id: 'tiffany', k: 'real', h: ['A blue kept since 1845', '一种从 1845 年用到今天的蓝'],
    p: [['In 1845 the New York jeweller Tiffany chose a pale blue for the cover of its catalogue, the Blue Book. The blue has stayed with the company ever since.', '1845 年，纽约珠宝商蒂芙尼为自己的商品目录《蓝皮书》选了一种浅蓝色做封面。从那以后，这种蓝一直跟着这家公司。'],
      ['Since 1998 the colour itself has been a registered trademark. In 2001 it was standardised as a custom Pantone ink named 1837 Blue, after the year the company was founded. That ink is not in the public Pantone guides.', '从 1998 年起，这种颜色本身就是注册商标。2001 年，它被定为一种定制的潘通油墨，名字叫“1837 蓝”，取自公司创立的年份。公开的潘通色卡里没有这种油墨。'],
      ['Notice the order. First came more than a hundred and fifty years of using one colour without changing it. The registration and the special ink only wrote down what people already knew.', '顾客先是在一百五十多年的反复接触中记住了这种蓝色，后来才有了商标注册和专门调配的油墨。颜色之所以能让人想起蒂芙尼，靠的是长年一致地使用。']],
    src: rsrc(['tiffany'], ['After Tiffany & Co.: catalogue cover 1845, colour trademark 1998, custom ink 2001. A study drawn by the game, not the trademark. The blue shown is approximate.', '仿蒂芙尼：1845 年目录封面，1998 年颜色商标，2001 年定制油墨。这是游戏画的示意图，不是商标本身。图中的蓝色只是近似。'], ['The blue on a screen is approximate: the real one is a printing ink.', '屏幕上的蓝只是近似：真正的那种蓝是一种印刷油墨。']),
    fig: L => K.svg(360, 240, K.cap(180, 24, REAL.use('tiffany') ? (L ? '蒂芙尼 · 颜色为近似' : 'Tiffany & Co. · colour approximate') : L ? '仿蒂芙尼 · 颜色为近似' : 'after Tiffany & Co. · colour approximate', { a: 'middle', c: K.MAG }) + K.line(30, 158, 330, 158, INK, 1.5)
      + [[70, '1845', ['catalogue cover', '目录封面']], [180, '1998', ['colour trademark', '颜色商标']], [290, '2001', ['its own ink', '专用油墨']]].map(([x, y, c]) => K.circ(x, 158, 5, INK) + K.t(x, 184, y, { a: 'middle', f: 'disp', sz: 16, c: INK }) + K.cap(x, 204, c[L], { a: 'middle', sz: 9 })).join('')
      + K.rect(44, 52, 52, 74, TB, { r: 2 }) + K.rect(44, 52, 7, 74, C.mix(TB, '#000000', .2)) + K.rect(58, 72, 30, 3, '#FFFFFF') + K.rect(62, 80, 22, 2, '#FFFFFF')
      + (REAL.use('tiffany') ? REAL.c('tiffany', 180, 86, 84) + K.t(222, 62, '®', { a: 'middle', f: 'sans', sz: 15, c: INK, w: 700 }) : K.rect(150, 58, 60, 60, TB, { r: 3 }) + K.circ(180, 88, 15, 'none', { s: '#FFFFFF', sw: 2.5 }) + K.t(180, 94.5, 'R', { a: 'middle', f: 'sans', sz: 18, c: '#FFFFFF', w: 700 }))
      + K.rect(264, 74, 52, 48, '#D7DADF', { s: INK, r: 3 }) + `<ellipse cx="290" cy="74" rx="26" ry="8" fill="${TB}" stroke="${INK}"/>` + K.rect(270, 92, 40, 16, '#FFFFFF') + K.t(290, 103, '1837 BLUE', { a: 'middle', sz: 8, c: INK, w: 700 })) },
  { id: 'munich', k: 'real', h: ['A palette that left two colours out', '这套配色为什么特意避开了两种颜色？'],
    p: [['Otl Aicher was appointed in 1966 to lead the design of the 1972 Olympic Games in Munich. His palette was light blue, green, silver and white, orange and a few more bright colours.', '1966 年，奥托·艾舍受邀主持 1972 年慕尼黑奥运会的视觉设计。他选了浅蓝、绿、银、白、橙等明亮的颜色。'],
      ['Red and black were left out on purpose. They were the colours people tied to the Nazi years and to the Berlin Games of 1936, and these Games were meant to show a different country.', '这套配色特意避开了红色和黑色。主办方不希望观众想起纳粹时期的德国和 1936 年柏林奥运会，希望借这次机会展现德国不同的一面。'],
      ['Aicher had begun the identity of the airline Lufthansa in 1962. In 2018 the airline kept its crane, made dark blue the leading colour and reduced yellow to an accent. A palette is a list of colours, a list of what is left out, and a decision about how much of each.', '艾舍从 1962 年起也为汉莎航空设计视觉形象。2018 年，汉莎保留了鹤的图案，让深蓝色占据更大的面积，只用少量黄色点缀。由此可见，选配色还要决定哪些颜色不用，哪些大面积使用，哪些只用一点。']],
    src: REAL.use('lufthansa') ? ['After Otl Aicher’s palette for Munich 1972: the colours and proportions are approximate. ' + REAL.src('lufthansa')[0] + (REAL.M.lufthansa.art ? '' : ' The crane is drawn by hand in code and is close, not exact.'), '仿奥特·艾舍为 1972 年慕尼黑奥运会定的色板：颜色和比例都只是近似。' + REAL.src('lufthansa')[1] + (REAL.M.lufthansa.art ? '' : '这只鹤是用代码手工画的，接近原标志，但不是一笔不差。')] : ['After Otl Aicher’s palette for Munich 1972, and Lufthansa’s colours of 2018. A study drawn by the game. Colours and proportions are approximate.', '仿奥特·艾舍为 1972 年慕尼黑奥运会定的色板，以及汉莎航空 2018 年的用色。这是游戏画的示意图，颜色和比例都只是近似。'],
    fig: L => K.svg(360, 240, K.cap(12, 22, L ? '仿艾舍 · 慕尼黑 1972' : 'after Aicher · Munich 1972', { c: K.MAG })
      + [['#6EC1E4', ['light blue', '浅蓝']], ['#7AB800', ['green', '绿']], ['#C9CDD3', ['silver', '银']], ['#F28C28', ['orange', '橙']]].map(([c, n], i) => K.chip(12 + i * 62, 32, 58, 78, c, n[L], { sz: 8.5 })).join('')
      + ['#C4221A', '#16181D'].map((c, i) => K.rect(268 + i * 42, 32, 36, 62, c, { r: 2, op: .5 }) + K.path(`M${265 + i * 42} 28L${307 + i * 42} 98M${307 + i * 42} 28L${265 + i * 42} 98`, '', { s: INK, sw: 2 })).join('') + K.cap(307, 112, L ? '特意不用' : 'left out', { a: 'middle', c: K.NO })
      + K.line(12, 132, 348, 132, K.LINE) + K.cap(12, 154, REAL.use('lufthansa') ? (L ? '汉莎航空 · 2018' : 'Lufthansa · 2018') : L ? '仿汉莎航空 · 2018' : 'after Lufthansa · 2018', { c: K.MAG }) + K.rect(12, 164, 306, 38, '#05164D') + K.rect(318, 164, 30, 38, '#FFAD00') + (REAL.use('lufthansa') ? REAL.c('lufthansa', 36, 183, 30, { mono: '#FFFFFF' }) : '')
      + K.cap(12, 220, L ? '深蓝领头' : 'dark blue leads') + K.cap(348, 220, L ? '黄色只是点缀' : 'yellow is an accent', { a: 'end' })) },
  { id: 'fault', k: 'fault', h: ['Three common colour faults', '配色时常见的三个问题'],
    p: [['The trade’s colour. Every tea is green, so the new tea is green too, 8° from its neighbour. It is tasteful and it cannot be found on the shelf.', '看见别家的茶叶包装都是绿色，新茶也跟着用了绿色，色相与旁边那款只差 8°。单独看很合适，放回货架，顾客却很难找到它。'],
      ['A colour too pale for its ground. Yellow on white looks fresh on the designer’s large screen. Measured, it is far under 3 : 1, and on a paper bag it is not there.', '淡黄色配白底，在大屏幕上看起来很清爽。可一测对比度，连 3 : 1 都不到。印到白色纸袋上，标志就更难看清了。'],
      ['Only a gradient version. The first time the mark meets a stamp, a fax or an engraver, somebody else has to invent the flat version, and they will not ask the designer.', '如果只交付渐变版，客户第一次做印章或雕刻时，就得临时请人改成纯色稿。到时哪些细节该留、哪些该去，可能就由制作师傅决定了。']],
    fig: L => { const y1 = C.hsl(140, .7, .38), y2 = C.hsl(148, .7, .38), pale = '#F2D21B', rt = one(C.ratio(pale, '#FFFFFF')), col = (x, label, body, num) => H.panel(x, 8, 108, 224, label, { c: INK }) + body + K.badge(x + 20, 208, false, 9) + K.t(x + 34, 212, num, { sz: 10, c: K.NO, w: 700 });
      return K.svg(360, 240, col(8, L ? '用了行业色' : 'copies a rival', K.line(18, 150, 106, 150, INK, 2) + COL.pack(24, 80, 34, 70, y1, null) + COL.pack(66, 80, 34, 70, y2, LEAFS) + K.t(41, 166, '140°', { a: 'middle', sz: 9 }) + K.t(83, 166, '148°', { a: 'middle', sz: 9 }), L ? '只差 8°' : 'gap 8°')
        + col(126, L ? '太淡' : 'too pale', K.rect(138, 60, 84, 100, '#FFFFFF', { s: K.LINE }) + K.m(LEAFS, 152, 76, 56, { mono: pale }) + K.rect(152, 142, 56, 5, pale), rt + ' : 1')
        + col(244, L ? '没有平涂版' : 'no flat version', K.m(GRAD, 258, 42, 44) + K.m(GRAD, 300, 100, 44, { mono: INK }) + K.path('M292 86l10 12M302 98l-2 -7M302 98l-7 -1', '', { s: K.MAG, sw: 1.5 }) + K.cap(280, 164, L ? '单色时' : 'in one ink', { a: 'middle', sz: 9 }), L ? '一整块' : 'a blob')); } },
  { id: 'look', k: 'look', h: ['What the proofs will ask', '校样会问什么'],
    p: [['Four proofs follow. In the first you pick the pack that stands apart, and in the second you turn the hue yourself until it does. Both are marked by one number: 30° from every rival.', '前两组练习都用同一个标准。新包装与每款竞品的色相至少要相差 30°。第一组从现成的包装里选，第二组由你拖动滑块，自己调出合适的颜色。'],
      ['In the third you choose the version of a logo for a ground. The contrast of each version is printed under it. Colour if it reaches 3 : 1. If not, black or white, whichever is higher.', '第三组练习要你为不同背景选择标志版本。图下方标出了对比度。彩色版达到 3 : 1 就选它，否则在黑色和白色中选对比度更高的一个。'],
      ['In the fourth you read a job and choose how the colour is written down: RGB or HEX for a screen, CMYK beside photographs, a spot ink where the colour must be exact, black artwork for one ink or engraving.', '第四组练习要你根据用途选择色彩方案。屏幕显示用 RGB 或 HEX，与照片一起做四色印刷用 CMYK。大面积印刷且要精确控制颜色时用专色，单色印刷或雕刻则交付黑色稿。']],
    fig: L => { const rows = [[['Stand apart on the shelf', '在货架上拉开距离'], [`hue at least ${T.hue}° from every rival`, `色相离每个对手至少 ${T.hue}°`]], [['A mark on its ground', '标志和底色'], [`contrast at least ${T.con} : 1`, `对比度至少 ${T.con} : 1`]], [['Small text', '小字'], [`contrast at least ${T.text} : 1`, `对比度至少 ${T.text} : 1`]],
        [['Which version', '用哪个版本'], ['colour at 3 : 1, else black or white, the higher', '彩色够 3 : 1 就用，否则黑或白，取高的']], [['Which specification', '颜色怎么写'], ['screen RGB · photos CMYK · exact: spot · one ink: black', '屏幕 RGB · 照片 CMYK · 要准：专色 · 单色：黑稿']]];
      return K.svg(360, 240, rows.map(([a, b], i) => { const y = 8 + i * 46; return K.rect(8, y, 344, 40, i % 2 ? K.PAPER : K.SOFT, { r: 4 }) + K.circ(26, y + 20, 10, INK) + K.t(26, y + 24, i + 1, { a: 'middle', c: '#FFF', w: 700 }) + K.t(44, y + 17, a[L], { f: 'sans', sz: 12, c: INK, w: 600 }) + K.t(44, y + 32, b[L], { sz: 9, c: K.MAG, w: 700 }); }).join('')); } }
] });

/* ================= 06 · the logo family ================= */
const PED = { ...B.pedalo, tag: 'Courier by bike' }, PEDS = { k: 'pict', g: 'wheel', w: 10, box: 'none', c: '#C2410C' }, PC = '#C2410C';
const LAYS = [
  { lay: 'h', n: ['Horizontal', '横排'], t: ['The horizontal lockup: symbol on the left, name on the right. It is the main version, for signs, headers, vans and anything wider than it is high.', '横排组合把图形放在左边，品牌名排在右边。店铺招牌、网页页眉和货车侧面通常横向空间充足，适合用这一版。'] },
  { lay: 'v', n: ['Stacked', '竖排'], t: ['The stacked lockup: symbol above, name below. It is for spaces that are nearly square or taller than wide: labels, tags, the centre of a poster.', '竖排组合把图形放在上面，品牌名放在下面。瓶贴和吊牌的版面往往比较窄，或接近正方形，上下排列能把字放得更大。'] },
  { lay: 'icon', n: ['Symbol', '图形'], t: ['The symbol alone. It is for squares and small sizes: app tiles, profile pictures, browser tabs. It only works where the name is shown nearby or already known.', '做应用图标、头像或浏览器标签页图标时，可以只用图形。前提是旁边已经写着品牌名，或顾客光看图形就能认出品牌。'] },
  { lay: 'word', n: ['Wordmark', '字标'], t: ['The name alone, in its own letters. It is for long thin strips where a symbol would shrink to a dot: a pen, a ribbon, the edge of a shelf.', '笔杆、丝带和货架边条又长又窄，加上图形，图形往往小得看不清。这时可以只保留品牌的字标。'] },
  { lay: 'full', n: ['With a line', '带一行字'], t: ['The lockup with a line of words that says what the brand does. It is for first meetings, where there is plenty of room: a shop window, the top of a letter.', '在品牌名下方加一句标语，告诉顾客这家店是做什么的。像橱窗和信纸抬头这样空间充足、顾客又可能第一次接触品牌的地方，就适合用这一版。'] }];
const SPOTS = [
  { n: ['Square tile', '方形图标'], w: 84, h: 84, name: 0, t: ['An app tile. The phone prints the name under it, so the symbol may stand alone, and it fills the whole square.', '手机会在应用图标下方显示名称，所以图标里可以只放图形。这样就有空间把图形放大，更容易辨认。'] },
  { n: ['Wide sign', '宽招牌'], w: 108, h: 27, name: 1, t: ['A shop sign four times as wide as it is high. The name must show, so the symbol alone is out. Of the other two, the horizontal lockup fills far more.', '店招的宽度是高度的四倍，还得让路人读到店名。排除只有图形的版本后，横排组合比竖排组合更适合这块长招牌。'] },
  { n: ['Tall label', '竖标签'], w: 64, h: 96, name: 1, t: ['A bottle label, taller than wide. The name must show. The stacked lockup fills most of it. The horizontal one would be a thin stripe.', '这张瓶贴又高又窄，还得印上品牌名。横排组合缩进去只剩细细一条，换成上下排列，图案和文字都能放大些。'] }];
const ZONES = g => (g < .25 ? 0 : g <= .75 ? 1 : g < 1 ? 2 : 3);

LZ.add({ id: 'family', plates: [
  { id: 'one', k: 'idea', h: ['One logo is really a family', '一个标志，为什么要做几个版本？'],
    p: [['Pedalo is an invented bike courier. Its sign is wide, its app tile is square, its browser tab is 16 pixels, its card is small. One drawing cannot fit them all.', '假设你要为一家名叫 Pedalo 的自行车快递公司设计标志。店招又宽又长，应用图标是正方形，浏览器标签页图标只有 16 像素高，名片上能用的空间也不多。同一个版本能适合所有地方吗？'],
      ['So a logo is delivered as a family: a few fixed arrangements of the same symbol and the same name, each made for one kind of space.', '设计师交付标志时，通常会提供几种固定的图文组合。同一个图形和品牌名换个排列方式，就能适应不同形状的空间。'],
      ['The family is small on purpose. Every member is drawn by the designer, so nobody else has to squeeze, crop or rearrange the logo to make it fit.', '设计师会事先选好几种常用的组合，逐一画好。使用的人只需挑选合适的版本，不用为了塞进有限的空间而把标志压扁、裁掉一角或重新排版。']],
    fig: L => K.svg(360, 240, K.shop(PED, 10, 14, 150) + K.phone(PED, 178, 12, 116) + K.tab(PED, 250, 20, 100, '') + K.card(PED, 254, 76, 92)
      + K.cap(85, 138, L ? '招牌' : 'sign', { a: 'middle', sz: 9 }) + K.cap(207, 142, L ? '应用' : 'app', { a: 'middle', sz: 9 }) + K.cap(300, 62, L ? '标签页，16 像素' : 'tab, 16 px', { a: 'middle', sz: 9 }) + K.cap(300, 146, L ? '名片' : 'card', { a: 'middle', sz: 9 })
      + K.line(10, 152, 350, 152, K.LINE) + K.cap(10, 170, L ? '全套标志' : 'the family', { c: K.MAG }) + fit(PED, 66, 204, 112, 36, { lay: 'full' }) + fit(PED, 186, 204, 96, 30, { lay: 'h' }) + fit(PED, 276, 204, 50, 52, { lay: 'v' }) + fit(PED, 330, 204, 30, 30, { lay: 'icon' })) },
  { id: 'lockups', k: 'how', h: ['Five fixed arrangements', '五种固定的排法'],
    p: [['A fixed arrangement of symbol and name is called a lockup: the two are locked together, with their sizes and the gap between them decided once.', '设计师把图形和品牌名排在一起，定好各自的大小、位置和间距，就得到一个固定的标志组合。'],
      ['Press each of the five to see what it is for. Most brands need three or four of them. Few need all five.', '依次点开五种组合，看看各自适合用在哪里。大多数品牌选其中三四种就够了。'],
      ['The parts never change inside a lockup. Users of the logo choose between the lockups. They do not make new ones.', '使用时，从设计师提供的版本中挑最合适的一个。选好之后，别再单独移动图形或改变文字大小，否则原来调好的比例和间距就变了。']],
    ctl: [{ id: 'v', k: 's', o: LAYS.map(l => l.n), v: 0, n: ['Version', '版本'] }],
    fig: (L, s) => K.svg(360, 240, K.crop(40, 18, 280, 132) + fit(PED, 180, 84, 236, 100, { lay: LAYS[s.v].lay }) + K.cap(180, 174, LAYS[s.v].n[L], { a: 'middle', c: K.MAG, sz: 12 })
      + LAYS.map((l, i) => { const cx = 40 + i * 70; return fit(PED, cx, 208, 58, 28, { lay: l.lay, mono: i === s.v ? null : '#A9AEB6' }) + (i === s.v ? K.line(cx - 22, 230, cx + 22, 230, K.MAG, 2) : ''); }).join('')),
    note: (L, s) => LAYS[s.v].t[L] },
  { id: 'fit', k: 'how', h: ['The widest version that fits', '放得下的最宽的那一个'],
    p: [['A logo on a website does not shrink for ever. As the space narrows it changes to a simpler member of the family, the way a responsive page changes its layout.', '在电脑上能看清的整行标语，缩到手机上可能只剩一排小点。响应式标志的做法是，随着可用宽度变窄，依次换成更简洁的版本。'],
      [`Drag the width. The rule this game uses: the full version with its line of words needs ${T.fam.full} px of width, the lockup needs ${T.fam.lock} px, and the symbol alone works down to ${T.fam.icon} px. Use the widest version that fits.`, `拖动滑块，观察什么时候该换版本。本题中，带标语的完整版至少需要 ${T.fam.full} 像素宽，图文组合至少需要 ${T.fam.lock} 像素，单独的图形至少需要 ${T.fam.icon} 像素。在放得下的版本中，优先选信息最完整的那个。`],
      [`Under ${T.fam.icon} px nothing fits and the logo is left out. Real brands set their own three numbers. What matters is that the numbers exist.`, `如果连 ${T.fam.icon} 像素宽都没有，最简单的图形也看不清了，这里就先不放标志。实际项目中，要为自己的每个版本分别确定最小宽度。`]],
    ctl: [{ id: 'w', k: 'r', min: 16, max: 240, step: 8, v: 240, n: ['Width of the space', '空间的宽度'], u: ' px' }],
    fig: (L, s) => { const S = 1.3, w = s.w * S, v = COL.version(s.w), zx = n => 24 + n * S, z = [[T.fam.icon, T.fam.lock, 'icon', 28, 26], [T.fam.lock, T.fam.full, 'h', 88, 26], [T.fam.full, 240, 'full', 96, 30]];
      return K.svg(360, 240, K.rect(24, 16, w, 64, '#F2FAFD', { s: K.CY, dash: '4 3' }) + fit(PED, 24 + w / 2, 48, Math.max(8, w - 8), 54, { lay: v }) + K.dim(24, 96, 24 + w, 96, s.w + ' px', { side: 'b' })
        + K.line(24, 142, 336, 142, INK, 1.5) + [T.fam.icon, T.fam.lock, T.fam.full].map(n => K.line(zx(n), 134, zx(n), 150, INK, 1.5) + K.t(zx(n), 128, n, { a: 'middle', sz: 9.5, c: INK, w: 700 })).join('') + K.path(`M${f1(zx(s.w))} 144l-5 9h10Z`, K.MAG)
        + z.map(([a, b, lay, mw, mh]) => { const cx = zx((a + b) / 2), on = lay === v; return fit(PED, cx, 186, mw, mh, { lay, mono: on ? null : '#A9AEB6' }) + K.cap(cx, 226, (L ? ['图形', '组合', '完整版'] : ['symbol', 'lockup', 'full'])[['icon', 'h', 'full'].indexOf(lay)], { a: 'middle', sz: 9, c: on ? K.MAG : K.MUT }); }).join('')); },
    note: (L, s) => { const v = COL.version(s.w);
      return v === 'full' ? (L ? `${s.w} 像素：达到 ${T.fam.full} 像素，放得下带一行字的完整版。` : `${s.w} px: it reaches ${T.fam.full} px, so the full version with its line of words fits.`)
        : v === 'h' ? (L ? `${s.w} 像素：不到 ${T.fam.full} 像素，完整版放不下。达到 ${T.fam.lock} 像素，用组合。` : `${s.w} px: under ${T.fam.full} px, so the full version does not fit. It reaches ${T.fam.lock} px: the lockup.`)
        : (L ? `${s.w} 像素：不到 ${T.fam.lock} 像素，组合里的名字会小得读不出来。用单独的图形。` : `${s.w} px: under ${T.fam.lock} px, where the name in the lockup would be too small to read. The symbol alone.`); } },
  { id: 'place', k: 'how', h: ['The shape of the space decides too', '空间的形状也说了算'],
    p: [['Width is one question. Shape is the other. A lockup that is wide and low wastes most of a square, and a stacked one wastes most of a long sign.', '选版本除了看尺寸，还要看空间的形状。把横排组合放进方框，上下会空出一大块。把竖排组合放在长招牌上，左右又会空出许多地方。'],
      ['The rule has two steps. First: if people must be able to read the name there, the symbol alone is out. Second: of the versions left, take the one that fills the largest share of the space.', '先问顾客是否必须在这里读到品牌名。如果需要，就排除只有图形的版本。再比较剩下的方案，看哪一种能在保持比例的前提下，把图形和文字放得最大。'],
      ['Press the three places. Each picture shows the same three versions scaled to fit the same space, with the share they fill.', '依次点开三个场景。每次都把同样的三种组合等比例放进指定区域，看图下方的数字，比较哪种组合占用的面积最大。']],
    ctl: [{ id: 'p', k: 's', o: SPOTS.map(p => p.n), v: 0, n: ['Place', '地方'] }],
    fig: (L, s) => { const P = SPOTS[s.p], lays = ['h', 'v', 'icon'], fills = lays.map(l => COL.fill(PED, l, P.w, P.h)), ok = lays.map(l => !(P.name && l === 'icon')), best = fills.indexOf(Math.max(...fills.filter((_, i) => ok[i])));
      return K.svg(360, 240, lays.map((l, i) => { const cx = 62 + i * 118; return K.cap(cx, 24, [['horizontal', '横排'], ['stacked', '竖排'], ['symbol', '图形']][i][L], { a: 'middle' }) + K.rect(cx - P.w / 2, 100 - P.h / 2, P.w, P.h, '#F2FAFD', { s: K.CY, dash: '4 3' }) + fit(PED, cx, 100, P.w - 8, P.h - 4, { lay: l })
          + K.t(cx, 176, (L ? '填了 ' : 'fills ') + Math.round(fills[i] * 100) + '%', { a: 'middle', sz: 10.5, c: i === best ? K.OK : INK, w: 700 }) + (ok[i] ? '' : K.t(cx, 192, L ? '没有名字' : 'no name', { a: 'middle', sz: 10, c: K.NO, w: 700 })) + (i === best ? K.badge(cx, 212, true, 10) : ''); }).join('')); },
    note: (L, s) => SPOTS[s.p].t[L] },
  { id: 'x', k: 'how', h: ['Clear space: one x on every side', '安全空间：四周各留一个 x'],
    p: [['A logo needs empty room around it. Anything that comes too close (a headline, a photo, another logo, the edge of the page) joins it and the two are read as one shape.', '标志旁边的标题、照片或其他标志靠得太近，顾客可能会把它们看成一组。为了让标志能单独辨认，四周需要留出一圈空白，叫作安全空间。'],
      ['The room is measured with a unit taken from the mark itself, so the rule holds at every size. In this game x is half the height of the symbol.', '安全空间该留多宽？本题用图形高度的一半作为测量单位，记作 x。这样，标志放大一倍，周围的留白也跟着放大一倍。'],
      [`The rule: at least ${T.clear} x of clear space on every side. Slide the neighbour in and watch where it crosses into the pink zone.`, `标志上下左右各要留出至少 ${T.clear} 个 x 的空白。试着把旁边的元素移近一点，看看它什么时候会进入粉色区域。`]],
    ctl: [{ id: 'd', k: 'r', min: 0, max: 2, step: .25, v: .25, n: ['Gap to the neighbour', '和邻居的距离'], u: ' x' }],
    fig: (L, s) => { const h = 50, x = h / 2, lw = K.lockW(B.pedalo, h, 'h'), lx = 52, ly = 88, nx = lx + lw + s.d * x, ok = s.d >= T.clear;
      return K.svg(360, 240, K.cap(180, 24, L ? '粉色区域：四周各 1 x' : 'the pink zone: 1 x on every side', { a: 'middle', c: K.MAG })
        + K.rect(lx - x, ly - x, lw + 2 * x, h + 2 * x, '#FCE4F1', { s: K.MAG, dash: '4 3' }) + K.lock(B.pedalo, lx, ly, h, { lay: 'h' })
        + K.dim(lx - 8, ly + x, lx - 8, ly + h, 'x', { side: 'l' }) + K.dim(lx + 70, ly - x, lx + 70, ly, '1 x') + K.dim(lx + 70, ly + h, lx + 70, ly + h + x, '1 x')
        + K.m(B.tide, nx, ly + 4, 42, { mono: '#5B616B' }) + K.rect(nx + 50, ly + 14, 44, 7, '#5B616B') + K.rect(nx + 50, ly + 28, 30, 6, '#A9AEB6')
        + (s.d > 0 ? K.dim(lx + lw, ly + h + x + 16, nx, ly + h + x + 16, s.d + ' x', { side: 'b' }) : '') + H.verdict(40, 214, ok, L ? `距离 ${s.d} x（至少 ${T.clear} x）` : `gap ${s.d} x (needs ${T.clear} x)`)); },
    note: (L, s) => (s.d >= T.clear ? (L ? `距离 ${s.d} x：邻居在安全空间之外。两个标志各是各的。` : `A gap of ${s.d} x: the neighbour is outside the clear space. The two logos read as two.`) : (L ? `距离 ${s.d} x：邻居闯进了安全空间。两个标志读起来像一个。` : `A gap of ${s.d} x: the neighbour is inside the clear space. The two logos read as one.`)) },
  { id: 'min', k: 'how', h: ['Every mark has a smallest size', '每个标志都有最小尺寸'],
    p: [['Below a certain size the thinnest part of a mark is thinner than one pixel on a screen, or than the finest line a press can hold. Then it breaks up.', '标志缩得太小，最细的线条可能不足一个像素，或细到印刷机印不出来。这样一来，原本连贯的笔画就会断开。'],
      [`The minimum size comes from one measurement. If the thinnest part is n hundredths of the height, the mark needs 100 ÷ n pixels of height for that part to reach ${T.minPx} px. Round up.`, `假设最细的笔画占标志高度的 n%。要让这笔至少有 ${T.minPx} 像素宽，可以用 100 ÷ n 算出最小高度。结果有小数时向上取整。比如笔画占 6%，100 ÷ 6 约等于 16.67，所以标志至少要有 17 像素高。`],
      ['Change the stroke weight and watch the minimum move. The two small pictures are drawn with real pixels: one at the minimum size, one at half of it.', '调整笔画粗细，再比较下面两张按实际像素显示的小图。第一张刚好达到最小尺寸，第二张只有它的一半大。哪些细节最先消失了？']],
    ctl: [{ id: 'w', k: 'r', min: 3, max: 12, step: 1, v: 4, n: ['Stroke weight', '笔画粗细'] }],
    fig: (L, s) => { const sp = { ...PEDS, w: s.w }, th = MK.facts(sp).thin, mn = MK.minSize(sp), half = Math.max(3, Math.round(mn / 2));
      return K.svg(360, 150, K.crop(22, 14, 122, 122) + K.m(sp, 32, 24, 102) + K.t(170, 40, L ? `最细处：高度的 ${th} / 100` : `thinnest part: ${th} / 100`, { sz: 10.5, c: INK }) + K.t(170, 64, `100 ÷ ${th} = ${one(100 / th)}`, { sz: 12, c: INK, w: 700 })
        + K.t(170, 88, L ? '往上取整' : 'rounded up', { sz: 10 }) + K.t(170, 122, mn + ' px', { f: 'disp', sz: 30, c: K.MAG }) + K.cap(170, 140, L ? '最小尺寸' : 'minimum size', { c: K.MAG }))
        + pxs(pxf(sp, mn, mn + (L ? ' 像素，笔画仍然清晰' : ' px: it holds'), { mag: 96 / mn }), pxf(sp, half, half + (L ? ' 像素，细节容易看不清' : ' px: it breaks'), { mag: 96 / half })); },
    note: (L, s) => { const sp = { ...PEDS, w: s.w }, th = MK.facts(sp).thin, mn = MK.minSize(sp); return L ? `最细的笔画占图形高度的 ${th}%。用 100 ÷ ${th}，得到 ${one(100 / th)}。把结果向上取整，就知道图形至少要有 ${mn} 像素高。` : `The thinnest part is ${th} hundredths. 100 ÷ ${th} = ${one(100 / th)}, rounded up: this symbol is never used smaller than ${mn} px.`; } },
  { id: 'align', k: 'how', h: ['Building a lockup', '怎样把图形和字标组合起来？'],
    p: [['Inside a lockup the name is tied to the symbol by measurements. In this game the capitals are one third as high as the symbol and sit on its middle line.', '图形和品牌名放在一起时，字高要跟着图形的大小一起变。本题中，大写字母的高度是图形高度的三分之一，文字和图形的水平中线对齐。'],
      ['The gap is measured in x as well. Slide it. Too tight, and the name touches the symbol and the two become a lump. Too wide, and they come apart.', '拖动滑块，改变图形和品牌名之间的距离。靠得太近，两者会挤在一起。隔得太远，它们又像两个互不相关的元素。图中用 x 来量这段距离。'],
      ['There is a reason they come apart at 1 x: that is the clear space. A name that stands 1 x away is no longer part of the logo. It is a neighbour. A working range is 0.25 x to 0.75 x.', '本题把图文间距定在 0.25 x 到 0.75 x 之间。为什么不能再远一些？因为 1 x 已经是标志对外预留的安全空间。隔这么远，品牌名看起来就像放在标志旁边的一段独立文字了。']],
    ctl: [{ id: 'g', k: 'r', min: 0, max: 1.5, step: .05, v: .45, n: ['Gap between symbol and name', '图形和名字的距离'], show: v => (+v).toFixed(2) + ' x' }],
    fig: (L, s) => { const z = ZONES(s.g), wx = 130 + s.g * 40, msg = [['touching: one lump', '碰上了：成了一团'], ['locked together', '锁在一起'], ['loose', '松了'], ['apart: two things', '散开了：成了两样东西']][z];
      return K.svg(360, 240, K.gd('M24 70H340M24 150H340') + K.gd('M24 110H340', { w: .6 }) + K.gd(`M${wx} 96.3H${wx + 140}M${wx} 122.8H${wx + 140}`, { solid: 1, w: .6 })
        + K.m(PEDS, 50, 70, 80) + MK.word(B.pedalo, wx, 122.8, 36.8, INK) + K.dim(40, 110, 40, 150, 'x', { side: 'l' }) + (s.g > 0 ? K.dim(130, 166, wx, 166, (+s.g).toFixed(2) + ' x', { side: 'b' }) : '')
        + K.cap(24, 30, L ? '图形高 2 x · 大写字母高为它的三分之一' : 'symbol 2 x high · capitals one third of it', { sz: 9 }) + H.verdict(40, 214, z === 1, msg[L] + (L ? '（0.25 x 到 0.75 x）' : ' (0.25 x to 0.75 x)'))); },
    note: (L, s) => [['Under 0.25 x the name crowds the symbol. At small sizes the gap closes and the two shapes fuse.', '间距不到 0.25 x。标志一缩小，图形和文字就容易粘在一起。'], ['Between 0.25 x and 0.75 x the two read as one logo with two parts.', '间距在 0.25 x 到 0.75 x 之间。图形和品牌名彼此分得开，又能看出是一组。'],
      ['Over 0.75 x the lockup begins to feel loose. It still holds, but only just.', '超过 0.75 x，组合开始显得松。它还连着，不过很勉强。'], ['At 1 x and beyond the name stands outside the symbol’s clear space. The eye sees a symbol, and next to it some words.', '间距达到 1 x 或更大，品牌名看起来像旁边的一行说明，和图形分开了。']][ZONES(s.g)][L] },
  { id: 'sheet', k: 'why', h: ['Why it all goes on one sheet', '为什么都要放在一张图纸上'],
    p: [['The designer will not be there when the logo is used. A printer, a sign maker, a web developer and the owner’s cousin will each place it, years later, without asking.', '设计交付几年后，客户可能还要找人做招牌、印包装、改网站。接手的人没参加过最初的讨论，怎么知道该用哪个版本、放多大、四周要空出多少？'],
      ['So the family is handed over on a logo sheet: every lockup in every colour version, the clear space, the minimum size, and the files.', '交付时，把整套标志汇总到一张图纸上。列出每种组合的配色版本，标清安全空间、最小尺寸和对应的文件。'],
      ['The files are vector drawings (SVG or PDF), which stay sharp at any size, with PNG copies for screens that need them. A logo delivered as one picture file is the usual cause of stretched and blurred logos.', '提供能等比例放大的矢量图稿，比如 SVG 或保留矢量路径的 PDF。另外，按屏幕显示需要导出相应尺寸的 PNG。如果只交一张小图片，客户把它放大做招牌时，边缘就可能发虚。']],
    fig: L => { const lays = ['h', 'v', 'icon'], cols = [[null, '#FFFFFF', ['colour', '彩色']], [INK, '#FFFFFF', ['black', '黑色']], ['#FFFFFF', PC, ['reversed', '反白']]];
      return K.svg(360, 240, K.rect(8, 6, 344, 228, '#FFFFFF', { s: K.LINE }) + K.crop(8, 6, 344, 228, 6, 2) + cols.map(([mono, bg, n], j) => K.cap(54 + j * 78, 24, n[L], { a: 'middle', sz: 9 }) + lays.map((l, i) => K.rect(18 + j * 78, 30 + i * 66, 72, 60, bg, { s: K.LINE }) + fit(B.pedalo, 54 + j * 78, 60 + i * 66, 60, 44, { lay: l, mono, bg })).join('')).join('')
        + K.cap(300, 24, L ? '规则' : 'rules', { a: 'middle', sz: 9, c: K.MAG }) + K.rect(266, 30, 68, 60, '#FCE4F1', { s: K.MAG, dash: '3 3' }) + K.m(PEDS, 283, 43, 34) + K.t(300, 104, L ? '四周 1 x' : '1 x all round', { a: 'middle', sz: 9 })
        + K.m(PEDS, 292, 116, 16) + K.t(300, 146, L ? `不小于 ${MK.minSize(PEDS)} 像素` : `not under ${MK.minSize(PEDS)} px`, { a: 'middle', sz: 9 })
        + ['SVG', 'PDF', 'PNG'].map((n, i) => K.path(`M${262 + i * 27} 166h14l6 6v24h-20Z`, '#FFFFFF', { s: INK, fill: K.SOFT }) + K.t(272 + i * 27, 190, n, { a: 'middle', sz: 8, c: INK, w: 700 })).join('') + K.t(300, 214, L ? '文件' : 'the files', { a: 'middle', sz: 9 })); } },
  { id: 'nasa', k: 'real', h: ['A logo and its book of rules', '一个标志和它的规则书'],
    p: [['In 1974 the New York designers Richard Danne and Bruce Blackburn drew a new logotype for NASA: the agency’s four letters in one flowing line, soon nicknamed the worm. It was introduced in 1975.', '1974 年，纽约的设计师理查德·丹恩和布鲁斯·布莱克本为美国航空航天局画了一个新的字标：四个字母连成一条流动的线，不久就得了个外号叫“蠕虫”。它在 1975 年正式启用。'],
      ['The Graphics Standards Manual that went with it is dated January 1976. It set out how the logotype was to appear on publications, signs, vehicles and spacecraft, with sizes, positions and colours.', '和它配套的《图形标准手册》印着 1976 年 1 月的日期。手册规定了这个字标在出版物、标牌、车辆和航天器上该怎样出现，包括尺寸、位置和颜色。'],
      ['The worm was retired in 1992 in favour of the older round badge of 1959, and brought back in 2020. The manual is still studied. A mark with its rules of use is an identity. A mark alone is a drawing.', '1992 年，NASA 停用“蠕虫”字标，重新启用 1959 年的圆形徽章。2020 年，“蠕虫”又回来了。今天仍有人研究那本手册，想知道同一个字标怎样用在一张纸和一艘航天器上，都能让人一眼认出 NASA。']],
    src: rsrc(['nasa'], ['After the NASA Graphics Standards Manual, Danne & Blackburn, January 1976. A study of a manual page drawn by the game. The grey bar stands in for the logotype, which is not shown.', '仿美国航空航天局《图形标准手册》，丹恩与布莱克本，1976 年 1 月。这是游戏画的一页手册示意图。灰色的条块代替了字标，字标本身没有画出来。'], ['The page is a sketch of the kind of page in the Graphics Standards Manual of January 1976. It is not a copy of one.', '这一页表示 1976 年 1 月《图形标准手册》里的一类页面，不是照着原页画的。']),
    fig: L => K.svg(360, 240, K.rect(12, 12, 196, 216, '#FFFFFF', { s: K.LINE }) + K.rect(12, 12, 196, 16, INK) + K.t(20, 23.5, L ? '图形标准手册 · 示意' : 'STANDARDS MANUAL · A STUDY', { sz: 8.5, c: '#FFFFFF', w: 700 })
      + K.grid(28, 44, 164, 72, 12, { op: .35 }) + K.rect(52, 62, 116, 36, 'none', { s: K.MAG, dash: '3 3' }) + (REAL.use('nasa') ? REAL.c('nasa', 110, 80, 23) : K.rect(66, 72, 88, 16, '#8A8F98', { r: 8 })) + K.dim(66, 106, 154, 106, L ? '字标' : 'logotype', { side: 'b', sz: 9 })
      + K.path('M30 196V160H124V196ZM124 172H146L160 184V196H124Z', '', { s: INK, sw: 1.3, fill: '#FFFFFF' }) + (REAL.use('nasa') ? REAL.m('nasa', 46, 170.5, 13) : K.rect(44, 172, 52, 9, '#8A8F98', { r: 4.5 })) + K.circ(54, 198, 8, INK) + K.circ(138, 198, 8, INK) + K.dim(30, 152, 44, 152, null) + K.dim(176, 160, 176, 196, null)
      + K.line(232, 30, 232, 214, INK, 1.5) + [['1974', ['drawn', '画成']], ['1975', ['introduced', '启用']], ['1976', ['the manual', '手册']], ['1992', ['retired', '退役']], ['2020', ['back', '回归']]].map(([y, n], i) => K.circ(232, 36 + i * 43, 5, i === 2 ? K.MAG : INK) + K.t(246, 41 + i * 43, y, { f: 'disp', sz: 14, c: INK }) + K.cap(290, 40 + i * 43, n[L], { sz: 9 })).join('')) },
  { id: 'harrison', k: 'real', h: ['Logos that answer to the window', '跟着窗口变的标志'],
    p: [['In 2014 the British designer Joe Harrison published a web project called Responsive Logos. As the browser window was made narrower, each logo on the page let go of detail, one step at a time.', '2014 年，英国设计师乔·哈里森推出网页项目“响应式标志”。把浏览器窗口慢慢缩窄，就能看到每个标志怎样一步步省去细节。'],
      ['Web pages had already learned to change their layout for a phone. The project made the same point about logos, and gave the idea a name that stuck.', '当时，网页已经会根据手机屏幕的宽度调整版式。哈里森把同样的思路用在了标志上，让大家直观地看到什么叫响应式标志。'],
      ['The picture applies the idea to Pedalo, with the three numbers this game uses. Nothing is squeezed. At each width a different member of the family steps in.', '下面用 Pedalo 演示。改变宽度时，注意看标志的比例。每到一个临界值，画面就切换到另一个版本，字母和图形始终没有被压扁。']],
    src: ['After the idea of Joe Harrison’s Responsive Logos, 2014, shown with an invented brand. A study drawn by the game. The windows are not to scale.', '仿乔·哈里森 2014 年“响应式标志”的想法，用的是一个虚构的品牌。这是游戏画的示意图，窗口没有按比例画。'],
    fig: L => { const ws = [[8, 140, 'full', 240], [157, 92, 'h', 120], [258, 58, 'icon', 48], [325, 28, 'icon', 16]];
      return K.svg(360, 240, K.cap(180, 26, L ? '仿乔·哈里森，2014 · 窗口越来越窄' : 'after Joe Harrison, 2014 · a narrowing window', { a: 'middle', c: K.MAG, sz: 9 })
        + ws.map(([x, w, lay, px]) => K.rect(x, 46, w, 124, '#FFFFFF', { s: INK, r: 4 }) + K.rect(x, 46, w, 12, '#DDE1E6', { r: 4 }) + K.circ(x + 7, 52, 2.2, '#8A8F98') + fit(PED, x + w / 2, 84, w - 12, 30, { lay }) + K.rect(x + 6, 108, w - 12, 26, '#DCEAF2') + K.textRows(x + 6, 142, w - 12, 3, K.LINE, 8, 3)
          + K.t(x + w / 2, 188, px, { a: 'middle', sz: 10, c: INK, w: 700 }) + K.t(x + w / 2, 200, 'px', { a: 'middle', sz: 9 })).join('')
        + K.cap(78, 222, L ? '完整版' : 'full', { a: 'middle', sz: 9 }) + K.cap(203, 222, L ? '组合' : 'lockup', { a: 'middle', sz: 9 }) + K.cap(313, 222, L ? '图形' : 'symbol', { a: 'middle', sz: 9 })); } },
  { id: 'fault', k: 'fault', h: ['Four ways a family is misused', '标志的四种常见误用'],
    p: [['Stretched. The space was wider than the logo, so someone pulled it sideways. A logo scales by the same amount in both directions, always.', '横向拉伸。版面比标志宽，却只把标志左右拉长了。放大或缩小时，宽度和高度要按相同的比例调整。'],
      ['Crowded, or too small. A headline pushed inside the clear space, or a lockup shrunk until the name is four pixels high. The right answer was a smaller member of the family.', '周围太挤，或者字太小。标题占了标志的安全空间，品牌名也可能只剩四个像素高。先给标志腾出地方，放不下就换更简洁的版本。'],
      ['Rearranged. The name moved to the other side, the symbol recoloured. Each change looks harmless. After ten of them nobody knows which logo is the real one.', '随意改动组合。做招牌的人把名字挪到了另一侧，做网页的人又给图形换了颜色。每个人都改一点，几次下来，顾客看到的就像是几个不同的品牌。']],
    fig: L => { const pan = (i, label, body) => { const x = 8 + (i % 2) * 176, y = 8 + Math.floor(i / 2) * 116; return K.rect(x, y, 168, 108, K.SOFT, { r: 4 }) + K.cap(x + 8, y + 17, label, { c: INK, sz: 9.5 }) + K.badge(x + 152, y + 16, false, 9) + `<g transform="translate(${x} ${y})">${body}</g>`; };
      return K.svg(360, 240, pan(0, L ? '被拉伸' : 'stretched', `<g transform="translate(12 46) scale(1.6 1)">${K.lock(B.pedalo, 0, 0, 30)}</g>`)
        + pan(1, L ? '被挤住' : 'crowded', K.lock(B.pedalo, 14, 44, 30) + K.rect(106, 46, 50, 9, K.MUT) + K.rect(106, 60, 38, 7, '#A9AEB6') + K.rect(14, 78, 142, 22, '#DCEAF2'))
        + pan(2, L ? '太小' : 'too small', K.lock(B.pedalo, 84, 60, 6, { cx: 1 }) + K.t(84, 92, L ? '名字只有 2 像素高' : 'the name is 2 px high', { a: 'middle', sz: 9 }))
        + pan(3, L ? '被重排' : 'rearranged', MK.word(B.pedalo, 14, 76, 28, INK) + K.m({ ...PEDS, c: '#5B2A86' }, 118, 46, 40))); } },
  { id: 'look', k: 'look', h: ['What the proofs will ask', '校样会问什么'],
    p: [['Four proofs follow. The first gives a width in pixels and asks which member of the family goes in: full from 160 px, lockup from 64 px, symbol from 16 px, the widest that fits.', '第一组练习给出可用宽度。至少有 160 像素就用完整版，至少有 64 像素但放不下完整版就用图文组合，只剩 16 到 63 像素时就单独用图形。'],
      ['The second shows a place and three lockups fitted into it. If the name must show, the symbol alone is out. Then the one that fills the most wins.', '第二组练习把三种组合放进同一个场景。需要显示品牌名时，先排除只有图形的版本，再看剩下哪一种对空间的利用更充分。'],
      ['The third asks for a minimum size (100 ÷ the thinnest part, rounded up) or for the use that breaks it. In the fourth you place a logo yourself until it has 1 x of clear space on every side.', '第三组练习要算出最小尺寸，或找出缩得太小的标志。如果最细处占图形高度的 n%，最小高度就是 100 ÷ n 像素，结果向上取整。第四组要你移动标志，让四周各留出至少 1 个 x 的安全空间。']],
    fig: L => { const rows = [[['Which version for this width', '这个宽度用哪个版本'], [`full ${T.fam.full} px · lockup ${T.fam.lock} px · symbol ${T.fam.icon} px`, `完整版 ${T.fam.full} 像素 · 组合 ${T.fam.lock} 像素 · 图形 ${T.fam.icon} 像素`]], [['Which lockup for this place', '这个地方用哪个组合'], ['name needed? then the one that fills most', '要不要名字？然后看谁填得最满']],
        [['Minimum size', '最小尺寸'], ['100 ÷ thinnest part, rounded up', '100 ÷ 最细处，往上取整']], [['Clear space', '安全空间'], [`${T.clear} x on every side · x is half the symbol’s height`, `四周各 ${T.clear} x · x 是图形高度的一半`]]];
      return K.svg(360, 240, rows.map(([a, b], i) => { const y = 10 + i * 56; return K.rect(8, y, 344, 48, i % 2 ? K.PAPER : K.SOFT, { r: 4 }) + K.circ(26, y + 24, 10, INK) + K.t(26, y + 28, i + 1, { a: 'middle', c: '#FFF', w: 700 }) + K.t(44, y + 20, a[L], { f: 'sans', sz: 12.5, c: INK, w: 600 }) + K.t(44, y + 37, b[L], { sz: 9.5, c: K.MAG, w: 700 }); }).join('')); } }
] });

/* ---------- the numbers of these two sheets, for the library ---------- */
if (root.TEXT && root.TEXT.rules) root.TEXT.rules.push(
  { v: [T.hue + '°', T.hue + '°'], n: ['Stand apart in hue', '色相要拉开'], p: ['A brand colour stands at least 30° of hue from the nearest rival in its own trade.', '品牌色和同行里最近的对手，色相至少相差 30°。'], plate: 'colour/apart' },
  { v: [T.con + ' : 1', T.con + ' : 1'], n: ['A mark against its ground', '标志和底色的对比'], p: ['A logo needs a contrast of at least 3 : 1 against the ground it stands on (WCAG 1.4.11).', '标志和它所在底色的对比度至少 3 : 1（WCAG 1.4.11）。'], plate: 'colour/contrast' },
  { v: [T.text + ' : 1', T.text + ' : 1'], n: ['Small text against its ground', '小字和底色的对比'], p: ['Small text needs a contrast of at least 4.5 : 1 (WCAG 1.4.3).', '小字的对比度至少 4.5 : 1（WCAG 1.4.3）。'], plate: 'colour/contrast' },
  { v: ['4', '4'], n: ['Four colour versions', '四个颜色版本'], p: ['Full colour, one colour, black and reversed. Use the colour where it reaches 3 : 1, if not black or white, whichever is higher.', '彩色、单色、黑色、反白。颜色够 3 : 1 就用彩色，否则用黑或白，哪个对比度高用哪个。'], plate: 'colour/versions' },
  { v: ['RGB · CMYK', 'RGB · CMYK'], n: ['One colour, several specifications', '一种颜色，几种写法'], p: ['RGB or HEX for screens, CMYK beside photographs, a spot ink for an exact flat colour, black artwork for one ink.', '屏幕用 RGB 或 HEX，和照片一起印用 CMYK，要准确的平涂色用专色，单色用黑色稿。'], plate: 'colour/spec' },
  { v: [`${T.fam.full} · ${T.fam.lock} · ${T.fam.icon}`, `${T.fam.full} · ${T.fam.lock} · ${T.fam.icon}`], n: ['The widest version that fits', '放得下的最宽版本'], p: ['The full version needs 160 px of width, the lockup 64 px, the symbol alone 16 px.', '完整版需要 160 像素宽，组合 64 像素，单独的图形 16 像素。'], plate: 'family/fit' },
  { v: ['%', '%'], n: ['The lockup that fills the space', '把空间填满的组合'], p: ['If the name must show, the symbol alone is out. Of the rest, take the lockup that fills the largest share of the space.', '名字必须出现时，不能只用图形。在剩下的里面，选把空间填得最满的组合。'], plate: 'family/place' },
  { v: [T.clear + ' x', T.clear + ' x'], n: ['Clear space', '安全空间'], p: ['At least 1 x of empty room on every side, where x is half the height of the symbol.', '四周每一边至少留 1 个 x 的空地，x 是图形高度的一半。'], plate: 'family/x' },
  { v: ['100 ÷ n', '100 ÷ n'], n: ['Minimum size', '最小尺寸'], p: ['If the thinnest part is n hundredths of the height, the mark is never used under 100 ÷ n px, rounded up.', '最细处占标志高度的 n% 时，最小高度为 100 ÷ n 像素。结果有小数时，向上取整。'], plate: 'family/min' },
  { v: ['0.25 x · 0.75 x', '0.25 x · 0.75 x'], n: ['The gap inside a lockup', '组合里的间距'], p: ['The name stands between 0.25 x and 0.75 x from the symbol. At 1 x it is a neighbour, not a part.', '图形与品牌名之间留出 0.25 x 到 0.75 x 的距离。达到 1 x 时，两者看起来就像独立的元素了。'], plate: 'family/align' }
);
})(typeof globalThis !== 'undefined' ? globalThis : this);
