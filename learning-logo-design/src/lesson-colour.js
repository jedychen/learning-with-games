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
    n: ['A red bank can look lucky in Shanghai and alarming in Frankfurt. The colour did not change. The people looking at it did.', '一家红色的银行，在上海看着吉利，在法兰克福看着却像警报。颜色没有变，变的是看它的人。'] },
  { c: ['White', '白色'], a: [['in parts of East Asia', '在东亚一些地方'], ['mourning,', '丧事、'], ['funerals', '哀悼']], b: [['Europe and North America', '在欧洲和北美'], ['weddings,', '婚礼、'], ['clean and simple', '干净和简洁']],
    n: ['White flowers on a gift box mean one thing in Paris and another in many East Asian homes. Ask someone who lives there before you print.', '礼盒上的白花，在巴黎是一个意思，在许多东亚家庭里是另一个意思。印刷之前，先问问住在那里的人。'] },
  { c: ['Yellow', '黄色'], a: [['in old China', '在古代中国'], ['the colour kept', '留给皇帝'], ['for the emperor', '专用的颜色']], b: [['Europe and North America', '在欧洲和北美'], ['caution, warnings,', '小心、警告、'], ['also cheerful', '也显得欢快']],
    n: ['The same yellow can say palace roof or wet floor. Shape, type and what stands next to it decide which one people read.', '同一种黄，可以是宫殿的屋顶，也可以是“小心地滑”。人们读出哪一个，要看形状、字体和它旁边放着什么。'] },
  { c: ['Up and down', '涨和跌'], a: [['markets in mainland China', '中国大陆的股市'], ['red: prices rise', '红色：上涨'], ['green: prices fall', '绿色：下跌']], b: [['Europe and North America', '欧洲和北美的股市'], ['green: prices rise', '绿色：上涨'], ['red: prices fall', '红色：下跌']],
    n: ['On a trading screen the two habits are exact opposites. A finance app sold in both places has to let the colours swap.', '在行情屏幕上，这两种习惯正好相反。一个两边都卖的理财应用，必须让这两种颜色能够对调。'] }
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
  { n: ['Dark photo', '深色照片'], v: 3, t: ['Green on a dark picture is under 3 : 1 and disappears. White is far stronger, so the reversed version is used.', '绿色放在深色照片上，对比度不到 3 : 1，会消失。白色强得多，所以用反白版。'] },
  { n: ['Awning', '遮阳篷'], v: 3, t: ['The awning itself is brand green. Green on green is 1 : 1. The mark is reversed out in white.', '遮阳篷本身就是品牌绿。绿上加绿是 1 : 1。标志要用白色反出来。'] }];
const placePic = (i, L) => { const x = 228, w = 124;
  if (i === 0) return K.rect(x, 24, w, 190, '#FFFFFF', { s: K.LINE, r: 4 }) + K.rect(x, 24, w, 16, '#DDE1E6', { r: 4 }) + [0, 1, 2].map(k => K.circ(x + 9 + k * 9, 32, 2.5, '#A9AEB6')).join('') + fit(B.leaf, x + w / 2, 62, 96, 24) + K.rect(x + 10, 84, w - 20, 50, '#DCEAF2') + K.textRows(x + 10, 146, w - 20, 5);
  if (i === 1) return K.rect(x, 16, w, 206, '#F4F1EA', { s: K.LINE }) + K.rect(x + 8, 24, w - 16, 12, INK) + K.textRows(x + 8, 46, 50, 9, '#B8BEC6', 8, 3) + K.textRows(x + 66, 46, 50, 9, '#B8BEC6', 8, 3) + K.rect(x + 8, 128, w - 16, 54, '#FFFFFF', { s: INK }) + fit(B.leaf, x + w / 2, 155, 92, 24, { mono: INK }) + K.textRows(x + 8, 192, w - 16, 3, '#B8BEC6', 8, 3);
  if (i === 2) return K.tote(LEAFS, x + 6, 40, 140, { mono: G });
  if (i === 3) return K.rect(x, 30, w, 170, '#22303A', { r: 4 }) + K.path(`M${x} 150L${x + 36} 104L${x + 62} 132L${x + 92} 92L${x + w} 136V196a4 4 0 0 1 -4 4H${x + 4}a4 4 0 0 1 -4 -4Z`, '#15202A') + K.circ(x + 96, 58, 10, '#3B4C59') + fit(B.leaf, x + w / 2, 164, 96, 24, { mono: '#FFFFFF', bg: '#15202A' });
  return K.rect(x, 40, w, 170, '#F1ECE3') + K.rect(x, 40, w, 54, G) + [0, 1, 2, 3, 4, 5].map(k => K.path(`M${x + k * (w / 6)} 94a${w / 12} 9 0 0 0 ${w / 6} 0Z`, G)).join('') + fit(B.leaf, x + w / 2, 66, 100, 24, { mono: '#FFFFFF', bg: G }) + K.rect(x + 12, 122, 56, 70, '#DCEAF2', { s: INK }) + K.rect(x + 80, 122, 32, 88, G, { s: INK }) + K.rect(x, 204, w, 6, '#C9CDD3'); };
const GRAD = { k: 'pict', g: 'leaf', box: 'circle', grad: 1, knock: 0, c: G, c2: '#F2B632', w: 12 }, FLAT = { k: 'pict', g: 'leaf', box: 'circle', w: 12, c: G };
const JOBS = [
  { n: ['Screen', '屏幕'], hi: 0, t: ['A screen makes colour from red, green and blue light. Give the colour as RGB numbers or as the six character HEX code, which is the same three numbers written in another way.', '屏幕用红、绿、蓝三种光混出颜色。把颜色写成 RGB 三个数，或者写成六位的 HEX 代码，两者其实是同一组数的两种写法。'] },
  { n: ['Print with photos', '带照片的印刷'], hi: 1, t: ['A press mixes four inks in tiny dots: cyan, magenta, yellow and black. Photographs need all four, so the logo on that page is built from the same four.', '印刷机把四种油墨印成细小的网点来混色：青、品红、黄、黑。照片四种都要用，所以同一页上的标志也用这四种来配。'] },
  { n: ['Exact flat colour', '颜色必须准'], hi: 2, t: ['A spot ink is mixed before printing and goes on as one flat layer. It costs one more plate, and it gives the same green on every tin and every reprint.', '专色是印刷之前就调好的油墨，一整层平平地印上去。它要多用一块印版，但每个罐子、每次重印都是同一种绿。'] },
  { n: ['One ink or engraving', '单色或雕刻'], hi: 3, t: ['A rubber stamp, a laser or a newspaper’s black plate has no colour values at all. Send the black artwork: the shape alone.', '橡皮章、激光雕刻、报纸的黑版，根本没有色值可言。交出去的是黑色稿：只有形状。'] }];
const TB = '#81D8D0';

LZ.add({ id: 'colour', plates: [
  { id: 'own', k: 'idea', h: ['Colour arrives first', '最先到的是颜色'],
    p: [['Walk toward a shop from the far end of a street. First you see a patch of colour. Closer, a shape. Only at the door can you read the name.', '从街的另一头朝一家店走过去。你最先看到的是一块颜色，走近一些是一个形状，到了门口才读得出名字。'],
      ['So the colour is the part of an identity that works from the greatest distance, and the part people remember when they have forgotten everything else.', '所以颜色是识别系统里从最远处就起作用的那一部分，也是人们把别的都忘了以后还记得的那一部分。'],
      ['A brand comes to own a colour in one way only: it uses exactly the same one, everywhere, for years.', '想让顾客一看到某种颜色就想到你的品牌，需要多年如一日，在不同场合坚持使用同一种颜色。']],
    fig: L => K.svg(360, 240, K.line(8, 186, 352, 186, K.LINE) + K.shop(B.leaf, 26, 186 - 31, 43) + K.shop(B.leaf, 96, 186 - 68, 94) + K.shop(B.leaf, 204, 186 - 106, 147)
      + [[48, ['far: colour', '远处：颜色']], [143, ['nearer: shape', '近一些：形状']], [277, ['at the door: name', '到门口：名字']]].map(([x, c]) => K.cap(x, 206, c[L], { a: 'middle', sz: 9 })).join('')
      + K.path('M30 226H330M322 220l8 6l-8 6', '', { s: K.MAG, sw: 1.5 }) + K.cap(180, 30, L ? '同一家店，走得越来越近' : 'the same shop, walking closer', { a: 'middle', c: K.MAG })) },
  { id: 'hsl', k: 'how', h: ['Three dials make a colour', '三个旋钮调出一种颜色'],
    p: [['Hue is the place on the wheel: red at the top, then orange, yellow, green, blue, purple and back to red. It is measured in degrees.', '色相是色轮上的位置：最上面是红，然后是橙、黄、绿、蓝、紫，再回到红。它用度数来量。'],
      ['Saturation is how much colour there is, from grey to full strength. Lightness runs from black through the colour to white.', '饱和度是颜色有多浓，从灰到最浓。明度从黑开始，经过这种颜色，一直到白。'],
      ['Move the three sliders. A brand colour is one exact setting of all three, and the lightness decides whether it can be seen on white paper.', '动一动这三个滑块。品牌色就是这三个值的一组确定的搭配，而明度决定了它在白纸上看不看得见。']],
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
    p: [['Tea is sold in green. Three rivals already sit on the shelf at hues of 100°, 132° and 163°. Each grey band on the wheel is the 30° on both sides of a rival that are already taken.', '茶叶都用绿色来卖。货架上已经有三个对手，色相分别是 100°、132° 和 163°。色轮上每一段灰带，就是一个对手两边各 30° 已经被占掉的地方。'],
      [`Turn the hue until the pack leaves the grey bands. The rule this game uses: a brand colour stands at least ${T.hue}° of hue from the nearest rival in its own trade.`, `转动色相，直到包装离开灰带。这个游戏用的规则是：品牌色和同行里最近的对手，色相至少相差 ${T.hue}°。`],
      ['The gap is measured the short way round the wheel, so it is never more than 180°. Rivals in another trade do not count: a green bank and a green tea never meet on a shelf.', '差距沿着色轮上较短的那一边量，所以不会超过 180°。别的行业的对手不算：绿色的银行和绿色的茶叶，永远不会摆在同一个货架上。']],
    ctl: [{ id: 'h', k: 'r', min: 0, max: 345, step: 15, v: 150, n: ['Hue of the new pack', '新包装的色相'], u: '°' }],
    fig: (L, s) => { const mn = Math.min(...RIV.map(h => C.hueGap(h, s.h))), ok = mn >= T.hue, col = C.hsl(s.h, .7, .38);
      return K.svg(360, 240, COL.wheel(92, 112, 68) + RIV.map((h, i) => COL.rival(92, 112, 68, h, i + 1)).join('') + COL.hand(92, 112, 68, s.h, col) + K.cap(92, 22, L ? '色轮' : 'the hue wheel', { a: 'middle' })
        + K.cap(270, 22, L ? '茶叶货架' : 'the tea shelf', { a: 'middle' }) + K.line(188, 150, 352, 150, INK, 2) + RIV.map((h, i) => COL.pack(194 + i * 36, 92, 30, 58, C.hsl(h, .7, .38), null) + K.t(209 + i * 36, 164, h + '°', { a: 'middle', sz: 9 }) + K.circ(209 + i * 36, 80, 6.5, '#FFFFFF', { s: INK, sw: 1.5 }) + K.t(209 + i * 36, 83, i + 1, { a: 'middle', sz: 8.5, c: INK, w: 700 })).join('')
        + COL.pack(308, 78, 38, 72, col, LEAFS) + K.t(327, 164, s.h + '°', { a: 'middle', sz: 9, c: K.MAG, w: 700 })
        + H.verdict(188, 196, ok, L ? `离最近的对手 ${mn}°` : `nearest rival: ${mn}° away`) + K.t(208, 212, L ? `至少要 ${T.hue}°` : `needs at least ${T.hue}°`, { sz: 9.5 })); },
    note: (L, s) => { const mn = Math.min(...RIV.map(h => C.hueGap(h, s.h))), n = COL.hueName(s.h)[L];
      return mn >= T.hue ? (L ? `${s.h}°（${n}）：离最近的对手 ${mn}°，达到 ${T.hue}°。在这个货架上，它一眼就能和别人分开。` : `${s.h}° (${n}): ${mn}° from the nearest rival, which reaches ${T.hue}°. On this shelf it is told apart at a glance.`)
        : (L ? `${s.h}°（${n}）：离最近的对手只有 ${mn}°，不到 ${T.hue}°。隔着两步远，这两个包装就是同一种颜色。` : `${s.h}° (${n}): only ${mn}° from the nearest rival, under ${T.hue}°. From two steps away the two packs are the same colour.`); } },
  { id: 'meaning', k: 'why', h: ['One colour, different meanings', '同一种颜色，不同的意思'],
    p: [['A colour carries meanings before the mark is even looked at, and those meanings are learned, so they differ from place to place.', '标志还没被细看，颜色就已经带着意思了。这些意思是后天学来的，所以每个地方都不一样。'],
      ['Press each one. These are common associations, not laws. They vary with age and setting, and they shift over the years.', '逐个点一下。这些只是常见的联想，不是定律。它们会随着年龄和场合而不同，也会一年一年地变。'],
      ['A designer does not learn a table of meanings by heart. A designer asks people who live where the brand will be sold, before the colour is chosen.', '设计师不去死背一张含义表。设计师在定颜色之前，先去问品牌要卖到的那个地方的人。']],
    ctl: [{ id: 'c', k: 's', o: MEAN.map(m => m.c), v: 0, n: ['Colour', '颜色'] }],
    fig: (L, s) => { const m = MEAN[s.c]; return K.svg(360, 240, [m.a, m.b].map((d, j) => { const x = 8 + j * 176; return K.rect(x, 8, 168, 224, K.SOFT, { r: 4 }) + K.cap(x + 84, 28, d[0][L], { a: 'middle', sz: 9, c: K.MAG }) + meanPic(s.c, j, x + 84, 104) + K.t(x + 84, 180, d[1][L], { a: 'middle', f: 'sans', sz: 12.5, c: INK, w: 600 }) + K.t(x + 84, 200, d[2][L], { a: 'middle', f: 'sans', sz: 12.5, c: INK, w: 600 }); }).join('')); },
    note: (L, s) => MEAN[s.c].n[L] },
  { id: 'contrast', k: 'how', h: ['Contrast is a number', '对比度是一个数'],
    p: [['Whether a mark can be seen on a ground is not a matter of taste. Contrast is measured from 1 : 1 (the same colour) to 21 : 1 (black on white).', '一个标志在某种底色上看不看得见，不是口味问题。对比度是量出来的，从 1 : 1（同一种颜色）到 21 : 1（白底黑字）。'],
      [`This game uses the two thresholds of the web accessibility standard WCAG: a graphic such as a logo needs at least ${T.con} : 1 against its ground, and small text needs at least ${T.text} : 1.`, `这个游戏用的是网页无障碍标准 WCAG 里的两条线：标志这样的图形，和底色的对比度至少 ${T.con} : 1；小字至少 ${T.text} : 1。`],
      ['Choose a ground, then try the three inks. On some grounds the brand colour is the worst choice of the three.', '先选一种底色，再把三种颜色都试一试。在有些底色上，品牌色反而是三个里最差的选择。']],
    ctl: [{ id: 'g', k: 's', o: GROUNDS.map(g => g[0]), v: 0, n: ['Ground', '底色'] }, { id: 'v', k: 's', o: INKS.map(g => g[0]), v: 0, n: ['Ink', '标志颜色'] }],
    fig: (L, s) => { const g = GROUNDS[s.g][1], ink = INKS[s.v][1], rt = one(C.ratio(ink, g));
      return K.svg(360, 240, K.rect(12, 12, 206, 150, g, { r: 4, s: K.LINE }) + fit(B.leaf, 115, 72, 170, 46, { mono: ink, bg: g }) + K.t(115, 132, L ? '每天早上九点开门' : 'Open every day from nine', { a: 'middle', sz: 10, f: 'sans', c: ink })
        + INKS.map(([n, c], j) => { const r = one(C.ratio(c, g)), y = 18 + j * 48; return (j === s.v ? K.rect(226, y - 6, 126, 44, 'none', { s: K.MAG, sw: 2, r: 4 }) : '') + K.rect(234, y + 2, 26, 26, c, { s: K.LINE, r: 3 }) + K.t(268, y + 11, n[L], { sz: 10.5, c: INK, w: 700 }) + K.t(268, y + 26, r + ' : 1', { sz: 10.5, c: r >= T.con ? K.OK : K.NO, w: 700 }); }).join('')
        + H.verdict(12, 190, rt >= T.con, L ? `标志：${rt} : 1（至少 ${T.con} : 1）` : `the mark: ${rt} : 1 (needs ${T.con} : 1)`) + H.verdict(12, 214, rt >= T.text, L ? `小字：${rt} : 1（至少 ${T.text} : 1）` : `the small text: ${rt} : 1 (needs ${T.text} : 1)`)); },
    note: (L, s) => { const g = GROUNDS[s.g][1], o = COL.onGround(G, g), rt = one(C.ratio(INKS[s.v][1], g)), use = COL.VN[o.use][L];
      return L ? `这种颜色在这种底色上是 ${rt} : 1。按规则，这种底色上应该用：${use}。` : `This ink on this ground is ${rt} : 1. By the rule, the version for this ground is: ${use.toLowerCase()}.`; } },
  { id: 'versions', k: 'how', h: ['Four versions of one mark', '一个标志的四个版本'],
    p: [['A mark is delivered in four colour versions: full colour, one colour (the brand colour, flat), black, and reversed (white, to stand on the brand colour or on something dark).', '一个标志交稿时有四个颜色版本：彩色版，单色版（平涂的品牌色），黑色版，反白版（白色，放在品牌色或深色上）。'],
      [`The rule for choosing: use the colour where it reaches ${T.con} : 1 against the ground and the printing allows it. If not, use black or white, whichever has the higher contrast.`, `选用的规则：颜色和底色的对比度达到 ${T.con} : 1，而且印刷方式允许，就用彩色。否则用黑色或白色，哪个对比度高就用哪个。`],
      ['Press the five places. The same tea house needs a different version in each, and all of them are the same mark.', '把五个地方逐个点一下。同一家茶馆在每个地方要用不同的版本，而它们都是同一个标志。']],
    ctl: [{ id: 'p', k: 's', o: PLACES.map(p => p.n), v: 0, n: ['Place', '地方'] }],
    fig: (L, s) => { const use = PLACES[s.p].v;
      return K.svg(360, 240, VERS.map(([n, mono, bg], i) => { const x = 8 + (i % 2) * 108, y = 8 + Math.floor(i / 2) * 114, on = i === use; return K.rect(x, y, 100, 106, bg, { r: 4, s: on ? K.MAG : K.LINE, sw: on ? 3 : 1 }) + K.cap(x + 8, y + 17, n[L], { c: i === 3 ? '#FFFFFF' : K.MUT, sz: 9.5 }) + fit(B.leaf, x + 50, y + 62, 84, 30, { mono, bg }) + (on ? K.badge(x + 86, y + 90, true, 8) : ''); }).join('') + placePic(s.p, L)); },
    note: (L, s) => PLACES[s.p].t[L] },
  { id: 'flat', k: 'why', h: ['A gradient needs a flat twin', '渐变的标志要有一个平涂的版本'],
    p: [['On a screen a gradient costs nothing and looks rich. Many of the places a mark must go cannot make a gradient at all.', '在屏幕上，渐变不花一分钱，看起来又丰富。可是标志要去的许多地方，根本做不出渐变。'],
      ['A rubber stamp has one ink. A laser burns or does not burn. Embroidery thread, a cut vinyl sticker and the small white icons at the top of a phone screen are all one flat colour.', '橡皮章只有一种油墨。激光要么烧，要么不烧。刺绣的线、刻出来的贴纸、手机屏幕顶上那排白色小图标，都只是一种平涂的颜色。'],
      ['Switch to the flat twin. Its leaf is cut out of the disc, so a gap does the work the second colour did. Design this version first, then add the gradient if you still want it.', '切换到纯色版本看看。这里把圆形中的叶子挖空，用留白把叶子和圆形区分开，不需要第二种颜色。先把这个版本做好，再考虑要不要加渐变。']],
    ctl: [{ id: 'flat', k: 't', n: ['Use the flat twin', '用平涂的版本'], v: 0 }],
    fig: (L, s) => { const sp = s.flat ? FLAT : GRAD, col = (x, label, ok, body) => H.panel(x, 16, 108, 168, label) + body + K.badge(x + 54, 206, ok, 11);
      return K.svg(360, 240, col(10, L ? '屏幕' : 'on a screen', true, K.m(sp, 28, 58, 72)) + col(126, L ? '橡皮章' : 'rubber stamp', !!s.flat, K.rect(140, 50, 80, 88, '#FBFAF7', { s: K.LINE }) + K.stamp(sp, 146, 60, 68))
        + col(242, L ? '激光雕刻' : 'laser engraved', !!s.flat, K.rect(256, 50, 80, 88, '#D9B98C', { r: 3 }) + [66, 84, 104, 122].map(y => K.line(256, y, 336, y + 3, '#C9A676', 1)).join('') + K.m(sp, 262, 60, 68, { mono: '#6B4423', bg: '#D9B98C' }))); },
    note: (L, s) => (s.flat ? (L ? '纯色版本在三种场景下都能看清。留意圆形和叶子之间的空隙。' : 'The flat twin: recognisable in all three places. A gap separates the leaf from the disc.') : (L ? '只有渐变的版本：屏幕上没问题，到了单色的地方，叶子和圆融成了一整块。' : 'The gradient alone: fine on a screen. In one colour the leaf and the disc melt into a single blob.')) },
  { id: 'spec', k: 'how', h: ['Writing a colour down', '把颜色写下来'],
    p: [['“Green” is not an instruction. A designer hands over the colour as numbers, and a different kind of number for each way of making colour.', '“绿色”算不上一条指令。设计师把颜色写成数字交出去，而且每一种做出颜色的方式，用的是不同的一组数。'],
      ['Press the four jobs to see which specification each one needs.', '把四种工作逐个点一下，看每一种需要哪一种写法。'],
      ['The same green cannot look identical in light, in four inks and in one mixed ink. Conversions between them are approximate, so each value is chosen and checked by eye, and all of them are written into the guidelines.', '同一种绿，用光、用四色油墨、用一罐专色做出来，不可能完全一样。它们之间的换算只是近似的，所以每一组数都要凭眼睛挑选、核对，然后全部写进规范手册。']],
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
      ['Notice the order. First came more than a hundred and fifty years of using one colour without changing it. The registration and the special ink only wrote down what people already knew.', '注意先后顺序。先是一百五十多年不改地用同一种颜色，后来的注册和专用油墨，只是把人们早已认得的东西写了下来。']],
    src: rsrc(['tiffany'], ['After Tiffany & Co.: catalogue cover 1845, colour trademark 1998, custom ink 2001. A study drawn by the game, not the trademark. The blue shown is approximate.', '仿蒂芙尼：1845 年目录封面，1998 年颜色商标，2001 年定制油墨。这是游戏画的示意图，不是商标本身。图中的蓝色只是近似。'], ['The blue on a screen is approximate: the real one is a printing ink.', '屏幕上的蓝只是近似：真正的那种蓝是一种印刷油墨。']),
    fig: L => K.svg(360, 240, K.cap(180, 24, REAL.use('tiffany') ? (L ? '蒂芙尼 · 颜色为近似' : 'Tiffany & Co. · colour approximate') : L ? '仿蒂芙尼 · 颜色为近似' : 'after Tiffany & Co. · colour approximate', { a: 'middle', c: K.MAG }) + K.line(30, 158, 330, 158, INK, 1.5)
      + [[70, '1845', ['catalogue cover', '目录封面']], [180, '1998', ['colour trademark', '颜色商标']], [290, '2001', ['its own ink', '专用油墨']]].map(([x, y, c]) => K.circ(x, 158, 5, INK) + K.t(x, 184, y, { a: 'middle', f: 'disp', sz: 16, c: INK }) + K.cap(x, 204, c[L], { a: 'middle', sz: 9 })).join('')
      + K.rect(44, 52, 52, 74, TB, { r: 2 }) + K.rect(44, 52, 7, 74, C.mix(TB, '#000000', .2)) + K.rect(58, 72, 30, 3, '#FFFFFF') + K.rect(62, 80, 22, 2, '#FFFFFF')
      + (REAL.use('tiffany') ? REAL.c('tiffany', 180, 86, 84) + K.t(222, 62, '®', { a: 'middle', f: 'sans', sz: 15, c: INK, w: 700 }) : K.rect(150, 58, 60, 60, TB, { r: 3 }) + K.circ(180, 88, 15, 'none', { s: '#FFFFFF', sw: 2.5 }) + K.t(180, 94.5, 'R', { a: 'middle', f: 'sans', sz: 18, c: '#FFFFFF', w: 700 }))
      + K.rect(264, 74, 52, 48, '#D7DADF', { s: INK, r: 3 }) + `<ellipse cx="290" cy="74" rx="26" ry="8" fill="${TB}" stroke="${INK}"/>` + K.rect(270, 92, 40, 16, '#FFFFFF') + K.t(290, 103, '1837 BLUE', { a: 'middle', sz: 8, c: INK, w: 700 })) },
  { id: 'munich', k: 'real', h: ['A palette that left two colours out', '一套特意少了两种颜色的色板'],
    p: [['Otl Aicher was appointed in 1966 to lead the design of the 1972 Olympic Games in Munich. His palette was light blue, green, silver and white, orange and a few more bright colours.', '1966 年，奥特·艾舍被任命主持 1972 年慕尼黑奥运会的设计。他的色板是浅蓝、绿、银和白、橙，再加上另外几种明亮的颜色。'],
      ['Red and black were left out on purpose. They were the colours people tied to the Nazi years and to the Berlin Games of 1936, and these Games were meant to show a different country.', '红色和黑色是特意不用的。人们会把这两种颜色和纳粹年代、和 1936 年的柏林奥运会联系在一起，而这一届奥运会想让人看到一个不一样的国家。'],
      ['Aicher had begun the identity of the airline Lufthansa in 1962. In 2018 the airline kept its crane, made dark blue the leading colour and reduced yellow to an accent. A palette is a list of colours, a list of what is left out, and a decision about how much of each.', '艾舍在 1962 年开始为汉莎航空做识别设计。2018 年，这家航空公司保留了那只鹤，让深蓝成为主色，把黄色减成点缀。一套色板，是一份用哪些颜色的清单，一份不用哪些颜色的清单，再加上每种颜色各用多少的决定。']],
    src: REAL.use('lufthansa') ? ['After Otl Aicher’s palette for Munich 1972: the colours and proportions are approximate. ' + REAL.src('lufthansa')[0] + (REAL.M.lufthansa.art ? '' : ' The crane is drawn by hand in code and is close, not exact.'), '仿奥特·艾舍为 1972 年慕尼黑奥运会定的色板：颜色和比例都只是近似。' + REAL.src('lufthansa')[1] + (REAL.M.lufthansa.art ? '' : '这只鹤是用代码手工画的，接近原标志，但不是一笔不差。')] : ['After Otl Aicher’s palette for Munich 1972, and Lufthansa’s colours of 2018. A study drawn by the game. Colours and proportions are approximate.', '仿奥特·艾舍为 1972 年慕尼黑奥运会定的色板，以及汉莎航空 2018 年的用色。这是游戏画的示意图，颜色和比例都只是近似。'],
    fig: L => K.svg(360, 240, K.cap(12, 22, L ? '仿艾舍 · 慕尼黑 1972' : 'after Aicher · Munich 1972', { c: K.MAG })
      + [['#6EC1E4', ['light blue', '浅蓝']], ['#7AB800', ['green', '绿']], ['#C9CDD3', ['silver', '银']], ['#F28C28', ['orange', '橙']]].map(([c, n], i) => K.chip(12 + i * 62, 32, 58, 78, c, n[L], { sz: 8.5 })).join('')
      + ['#C4221A', '#16181D'].map((c, i) => K.rect(268 + i * 42, 32, 36, 62, c, { r: 2, op: .5 }) + K.path(`M${265 + i * 42} 28L${307 + i * 42} 98M${307 + i * 42} 28L${265 + i * 42} 98`, '', { s: INK, sw: 2 })).join('') + K.cap(307, 112, L ? '特意不用' : 'left out', { a: 'middle', c: K.NO })
      + K.line(12, 132, 348, 132, K.LINE) + K.cap(12, 154, REAL.use('lufthansa') ? (L ? '汉莎航空 · 2018' : 'Lufthansa · 2018') : L ? '仿汉莎航空 · 2018' : 'after Lufthansa · 2018', { c: K.MAG }) + K.rect(12, 164, 306, 38, '#05164D') + K.rect(318, 164, 30, 38, '#FFAD00') + (REAL.use('lufthansa') ? REAL.c('lufthansa', 36, 183, 30, { mono: '#FFFFFF' }) : '')
      + K.cap(12, 220, L ? '深蓝领头' : 'dark blue leads') + K.cap(348, 220, L ? '黄色只是点缀' : 'yellow is an accent', { a: 'end' })) },
  { id: 'fault', k: 'fault', h: ['Three common colour faults', '三种常见的用色毛病'],
    p: [['The trade’s colour. Every tea is green, so the new tea is green too, 8° from its neighbour. It is tasteful and it cannot be found on the shelf.', '用了行业色。茶叶都是绿的，所以新茶也是绿的，和旁边那一家只差 8°。它很得体，可是在货架上找不到。'],
      ['A colour too pale for its ground. Yellow on white looks fresh on the designer’s large screen. Measured, it is far under 3 : 1, and on a paper bag it is not there.', '颜色太淡，撑不住底色。白底上的黄，在设计师的大屏幕上显得清新。一量，远远不到 3 : 1，印到纸袋上就看不见了。'],
      ['Only a gradient version. The first time the mark meets a stamp, a fax or an engraver, somebody else has to invent the flat version, and they will not ask the designer.', '只有渐变的版本。标志第一次碰上图章、传真或者雕刻机的时候，就得由别人来临时编一个平涂的版本，而他们不会来问设计师。']],
    fig: L => { const y1 = C.hsl(140, .7, .38), y2 = C.hsl(148, .7, .38), pale = '#F2D21B', rt = one(C.ratio(pale, '#FFFFFF')), col = (x, label, body, num) => H.panel(x, 8, 108, 224, label, { c: INK }) + body + K.badge(x + 20, 208, false, 9) + K.t(x + 34, 212, num, { sz: 10, c: K.NO, w: 700 });
      return K.svg(360, 240, col(8, L ? '用了行业色' : 'copies a rival', K.line(18, 150, 106, 150, INK, 2) + COL.pack(24, 80, 34, 70, y1, null) + COL.pack(66, 80, 34, 70, y2, LEAFS) + K.t(41, 166, '140°', { a: 'middle', sz: 9 }) + K.t(83, 166, '148°', { a: 'middle', sz: 9 }), L ? '只差 8°' : 'gap 8°')
        + col(126, L ? '太淡' : 'too pale', K.rect(138, 60, 84, 100, '#FFFFFF', { s: K.LINE }) + K.m(LEAFS, 152, 76, 56, { mono: pale }) + K.rect(152, 142, 56, 5, pale), rt + ' : 1')
        + col(244, L ? '没有平涂版' : 'no flat version', K.m(GRAD, 258, 42, 44) + K.m(GRAD, 300, 100, 44, { mono: INK }) + K.path('M292 86l10 12M302 98l-2 -7M302 98l-7 -1', '', { s: K.MAG, sw: 1.5 }) + K.cap(280, 164, L ? '单色时' : 'in one ink', { a: 'middle', sz: 9 }), L ? '一整块' : 'a blob')); } },
  { id: 'look', k: 'look', h: ['What the proofs will ask', '校样会问什么'],
    p: [['Four proofs follow. In the first you pick the pack that stands apart, and in the second you turn the hue yourself until it does. Both are marked by one number: 30° from every rival.', '后面有四份校样。第一份让你挑出和别人拉得开的那个包装，第二份让你自己转动色相，直到拉开为止。两份都只看一个数：离每个对手 30°。'],
      ['In the third you choose the version of a logo for a ground. The contrast of each version is printed under it. Colour if it reaches 3 : 1. If not, black or white, whichever is higher.', '第三份让你为一种底色选标志的版本。每个版本的对比度都印在下面。颜色达到 3 : 1 就用彩色，否则用黑色或白色，哪个高用哪个。'],
      ['In the fourth you read a job and choose how the colour is written down: RGB or HEX for a screen, CMYK beside photographs, a spot ink where the colour must be exact, black artwork for one ink or engraving.', '第四份让你读一份工作，选出颜色该怎么写：屏幕用 RGB 或 HEX，和照片印在一起用 CMYK，颜色必须准用专色，单色或雕刻用黑色稿。']],
    fig: L => { const rows = [[['Stand apart on the shelf', '在货架上拉开距离'], [`hue at least ${T.hue}° from every rival`, `色相离每个对手至少 ${T.hue}°`]], [['A mark on its ground', '标志和底色'], [`contrast at least ${T.con} : 1`, `对比度至少 ${T.con} : 1`]], [['Small text', '小字'], [`contrast at least ${T.text} : 1`, `对比度至少 ${T.text} : 1`]],
        [['Which version', '用哪个版本'], ['colour at 3 : 1, else black or white, the higher', '彩色够 3 : 1 就用，否则黑或白，取高的']], [['Which specification', '颜色怎么写'], ['screen RGB · photos CMYK · exact: spot · one ink: black', '屏幕 RGB · 照片 CMYK · 要准：专色 · 单色：黑稿']]];
      return K.svg(360, 240, rows.map(([a, b], i) => { const y = 8 + i * 46; return K.rect(8, y, 344, 40, i % 2 ? K.PAPER : K.SOFT, { r: 4 }) + K.circ(26, y + 20, 10, INK) + K.t(26, y + 24, i + 1, { a: 'middle', c: '#FFF', w: 700 }) + K.t(44, y + 17, a[L], { f: 'sans', sz: 12, c: INK, w: 600 }) + K.t(44, y + 32, b[L], { sz: 9, c: K.MAG, w: 700 }); }).join('')); } }
] });

/* ================= 06 · the logo family ================= */
const PED = { ...B.pedalo, tag: 'Courier by bike' }, PEDS = { k: 'pict', g: 'wheel', w: 10, box: 'none', c: '#C2410C' }, PC = '#C2410C';
const LAYS = [
  { lay: 'h', n: ['Horizontal', '横排'], t: ['The horizontal lockup: symbol on the left, name on the right. It is the main version, for signs, headers, vans and anything wider than it is high.', '横排组合：图形在左，名字在右。这是主要的版本，用在招牌、页眉、货车，以及一切宽大于高的地方。'] },
  { lay: 'v', n: ['Stacked', '竖排'], t: ['The stacked lockup: symbol above, name below. It is for spaces that are nearly square or taller than wide: labels, tags, the centre of a poster.', '竖排组合：图形在上，名字在下。它用在接近方形或者高大于宽的地方：标签、吊牌、海报的正中。'] },
  { lay: 'icon', n: ['Symbol', '图形'], t: ['The symbol alone. It is for squares and small sizes: app tiles, profile pictures, browser tabs. It only works where the name is shown nearby or already known.', '只有图形。它用在方格和小尺寸的地方：应用图标、头像、浏览器标签页。只有当名字就写在旁边，或者大家早已认识时，它才管用。'] },
  { lay: 'word', n: ['Wordmark', '字标'], t: ['The name alone, in its own letters. It is for long thin strips where a symbol would shrink to a dot: a pen, a ribbon, the edge of a shelf.', '只有名字，用它自己的字体。它用在又长又窄的地方，图形放上去会缩成一个点：一支笔、一条丝带、货架的边条。'] },
  { lay: 'full', n: ['With a line', '带一行字'], t: ['The lockup with a line of words that says what the brand does. It is for first meetings, where there is plenty of room: a shop window, the top of a letter.', '带一行字的组合，那行字说明这个品牌是做什么的。它用在初次见面、地方又很宽裕的场合：橱窗、信纸的顶端。'] }];
const SPOTS = [
  { n: ['Square tile', '方形图标'], w: 84, h: 84, name: 0, t: ['An app tile. The phone prints the name under it, so the symbol may stand alone, and it fills the whole square.', '一个应用图标。手机会把名字印在它下面，所以图形可以单独出现，而且它把整个方格都填满了。'] },
  { n: ['Wide sign', '宽招牌'], w: 108, h: 27, name: 1, t: ['A shop sign four times as wide as it is high. The name must show, so the symbol alone is out. Of the other two, the horizontal lockup fills far more.', '一块宽是高的四倍的店招。名字必须出现，所以不能只用图形。剩下两个里面，横排组合填得满得多。'] },
  { n: ['Tall label', '竖标签'], w: 64, h: 96, name: 1, t: ['A bottle label, taller than wide. The name must show. The stacked lockup fills most of it. The horizontal one would be a thin stripe.', '一张瓶贴，高大于宽。名字必须出现。竖排组合把它填得最满，横排组合只会是细细的一条。'] }];
const ZONES = g => (g < .25 ? 0 : g <= .75 ? 1 : g < 1 ? 2 : 3);

LZ.add({ id: 'family', plates: [
  { id: 'one', k: 'idea', h: ['One logo is really a family', '一个标志，为什么要做几个版本？'],
    p: [['Pedalo is an invented bike courier. Its sign is wide, its app tile is square, its browser tab is 16 pixels, its card is small. One drawing cannot fit them all.', 'Pedalo 是一家虚构的自行车快递。它的招牌是宽的，应用图标是方的，浏览器标签页只有 16 像素，名片又很小。一张图不可能全都放得进去。'],
      ['So a logo is delivered as a family: a few fixed arrangements of the same symbol and the same name, each made for one kind of space.', '设计师交付标志时，通常会提供几种固定的图文组合。同一个图形和品牌名换个排列方式，就能适应不同形状的空间。'],
      ['The family is small on purpose. Every member is drawn by the designer, so nobody else has to squeeze, crop or rearrange the logo to make it fit.', '设计师会事先选好几种常用的组合，逐一画好。使用的人只需挑选合适的版本，不用为了塞进有限的空间而把标志压扁、裁掉一角或重新排版。']],
    fig: L => K.svg(360, 240, K.shop(PED, 10, 14, 150) + K.phone(PED, 178, 12, 116) + K.tab(PED, 250, 20, 100, '') + K.card(PED, 254, 76, 92)
      + K.cap(85, 138, L ? '招牌' : 'sign', { a: 'middle', sz: 9 }) + K.cap(207, 142, L ? '应用' : 'app', { a: 'middle', sz: 9 }) + K.cap(300, 62, L ? '标签页，16 像素' : 'tab, 16 px', { a: 'middle', sz: 9 }) + K.cap(300, 146, L ? '名片' : 'card', { a: 'middle', sz: 9 })
      + K.line(10, 152, 350, 152, K.LINE) + K.cap(10, 170, L ? '全套标志' : 'the family', { c: K.MAG }) + fit(PED, 66, 204, 112, 36, { lay: 'full' }) + fit(PED, 186, 204, 96, 30, { lay: 'h' }) + fit(PED, 276, 204, 50, 52, { lay: 'v' }) + fit(PED, 330, 204, 30, 30, { lay: 'icon' })) },
  { id: 'lockups', k: 'how', h: ['Five fixed arrangements', '五种固定的排法'],
    p: [['A fixed arrangement of symbol and name is called a lockup: the two are locked together, with their sizes and the gap between them decided once.', '图形和名字的一种固定排法，叫作一个组合：两者锁在一起，各自的大小和中间的距离一次定好。'],
      ['Press each of the five to see what it is for. Most brands need three or four of them. Few need all five.', '把五种逐个点一下，看它是用在哪里的。大多数品牌需要其中三四种，五种全要的很少。'],
      ['The parts never change inside a lockup. Users of the logo choose between the lockups. They do not make new ones.', '在一个组合里，各部分是不动的。使用标志的人只在这几个组合之间挑选，不自己另造新的。']],
    ctl: [{ id: 'v', k: 's', o: LAYS.map(l => l.n), v: 0, n: ['Version', '版本'] }],
    fig: (L, s) => K.svg(360, 240, K.crop(40, 18, 280, 132) + fit(PED, 180, 84, 236, 100, { lay: LAYS[s.v].lay }) + K.cap(180, 174, LAYS[s.v].n[L], { a: 'middle', c: K.MAG, sz: 12 })
      + LAYS.map((l, i) => { const cx = 40 + i * 70; return fit(PED, cx, 208, 58, 28, { lay: l.lay, mono: i === s.v ? null : '#A9AEB6' }) + (i === s.v ? K.line(cx - 22, 230, cx + 22, 230, K.MAG, 2) : ''); }).join('')),
    note: (L, s) => LAYS[s.v].t[L] },
  { id: 'fit', k: 'how', h: ['The widest version that fits', '放得下的最宽的那一个'],
    p: [['A logo on a website does not shrink for ever. As the space narrows it changes to a simpler member of the family, the way a responsive page changes its layout.', '网站上的标志并不是一直缩下去。空间变窄的时候，它会换成家族里更简单的一个成员，就像响应式网页会换版式一样。'],
      [`Drag the width. The rule this game uses: the full version with its line of words needs ${T.fam.full} px of width, the lockup needs ${T.fam.lock} px, and the symbol alone works down to ${T.fam.icon} px. Use the widest version that fits.`, `拖动宽度。这个游戏用的规则是：带一行字的完整版需要 ${T.fam.full} 像素宽，组合需要 ${T.fam.lock} 像素，单独的图形可以小到 ${T.fam.icon} 像素。用放得下的最宽的那一个。`],
      [`Under ${T.fam.icon} px nothing fits and the logo is left out. Real brands set their own three numbers. What matters is that the numbers exist.`, `不到 ${T.fam.icon} 像素，什么都放不下，就不放标志。真实的品牌各有各的三个数。重要的是，这几个数得有。`]],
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
    p: [['Width is one question. Shape is the other. A lockup that is wide and low wastes most of a square, and a stacked one wastes most of a long sign.', '宽度是一个问题，形状是另一个问题。又宽又矮的组合放进方格，大半个方格都浪费了。竖排的组合放上长招牌，大半块招牌都浪费了。'],
      ['The rule has two steps. First: if people must be able to read the name there, the symbol alone is out. Second: of the versions left, take the one that fills the largest share of the space.', '规则分两步。第一步：如果在那个地方人们必须读得到名字，就不能只用图形。第二步：在剩下的版本里，选把空间填得最满的那一个。'],
      ['Press the three places. Each picture shows the same three versions scaled to fit the same space, with the share they fill.', '把三个地方逐个点一下。每张图都是同样的三个版本，缩放到刚好放进同一个空间，下面写着各自填了多少。']],
    ctl: [{ id: 'p', k: 's', o: SPOTS.map(p => p.n), v: 0, n: ['Place', '地方'] }],
    fig: (L, s) => { const P = SPOTS[s.p], lays = ['h', 'v', 'icon'], fills = lays.map(l => COL.fill(PED, l, P.w, P.h)), ok = lays.map(l => !(P.name && l === 'icon')), best = fills.indexOf(Math.max(...fills.filter((_, i) => ok[i])));
      return K.svg(360, 240, lays.map((l, i) => { const cx = 62 + i * 118; return K.cap(cx, 24, [['horizontal', '横排'], ['stacked', '竖排'], ['symbol', '图形']][i][L], { a: 'middle' }) + K.rect(cx - P.w / 2, 100 - P.h / 2, P.w, P.h, '#F2FAFD', { s: K.CY, dash: '4 3' }) + fit(PED, cx, 100, P.w - 8, P.h - 4, { lay: l })
          + K.t(cx, 176, (L ? '填了 ' : 'fills ') + Math.round(fills[i] * 100) + '%', { a: 'middle', sz: 10.5, c: i === best ? K.OK : INK, w: 700 }) + (ok[i] ? '' : K.t(cx, 192, L ? '没有名字' : 'no name', { a: 'middle', sz: 10, c: K.NO, w: 700 })) + (i === best ? K.badge(cx, 212, true, 10) : ''); }).join('')); },
    note: (L, s) => SPOTS[s.p].t[L] },
  { id: 'x', k: 'how', h: ['Clear space: one x on every side', '安全空间：四周各留一个 x'],
    p: [['A logo needs empty room around it. Anything that comes too close (a headline, a photo, another logo, the edge of the page) joins it and the two are read as one shape.', '标志四周需要空地。靠得太近的任何东西（标题、照片、别的标志、纸的边缘）都会和它连成一片，被当成一个形状来读。'],
      ['The room is measured with a unit taken from the mark itself, so the rule holds at every size. In this game x is half the height of the symbol.', '这块空地用从标志本身取出来的单位来量，这样规则在任何尺寸下都成立。在这个游戏里，x 是图形高度的一半。'],
      [`The rule: at least ${T.clear} x of clear space on every side. Slide the neighbour in and watch where it crosses into the pink zone.`, `规则是：四周每一边至少留出 ${T.clear} 个 x 的空地。把邻居推近，看它在哪里闯进粉色的区域。`]],
    ctl: [{ id: 'd', k: 'r', min: 0, max: 2, step: .25, v: .25, n: ['Gap to the neighbour', '和邻居的距离'], u: ' x' }],
    fig: (L, s) => { const h = 50, x = h / 2, lw = K.lockW(B.pedalo, h, 'h'), lx = 52, ly = 88, nx = lx + lw + s.d * x, ok = s.d >= T.clear;
      return K.svg(360, 240, K.cap(180, 24, L ? '粉色区域：四周各 1 x' : 'the pink zone: 1 x on every side', { a: 'middle', c: K.MAG })
        + K.rect(lx - x, ly - x, lw + 2 * x, h + 2 * x, '#FCE4F1', { s: K.MAG, dash: '4 3' }) + K.lock(B.pedalo, lx, ly, h, { lay: 'h' })
        + K.dim(lx - 8, ly + x, lx - 8, ly + h, 'x', { side: 'l' }) + K.dim(lx + 70, ly - x, lx + 70, ly, '1 x') + K.dim(lx + 70, ly + h, lx + 70, ly + h + x, '1 x')
        + K.m(B.tide, nx, ly + 4, 42, { mono: '#5B616B' }) + K.rect(nx + 50, ly + 14, 44, 7, '#5B616B') + K.rect(nx + 50, ly + 28, 30, 6, '#A9AEB6')
        + (s.d > 0 ? K.dim(lx + lw, ly + h + x + 16, nx, ly + h + x + 16, s.d + ' x', { side: 'b' }) : '') + H.verdict(40, 214, ok, L ? `距离 ${s.d} x（至少 ${T.clear} x）` : `gap ${s.d} x (needs ${T.clear} x)`)); },
    note: (L, s) => (s.d >= T.clear ? (L ? `距离 ${s.d} x：邻居在安全空间之外。两个标志各是各的。` : `A gap of ${s.d} x: the neighbour is outside the clear space. The two logos read as two.`) : (L ? `距离 ${s.d} x：邻居闯进了安全空间。两个标志读起来像一个。` : `A gap of ${s.d} x: the neighbour is inside the clear space. The two logos read as one.`)) },
  { id: 'min', k: 'how', h: ['Every mark has a smallest size', '每个标志都有最小尺寸'],
    p: [['Below a certain size the thinnest part of a mark is thinner than one pixel on a screen, or than the finest line a press can hold. Then it breaks up.', '小到一定程度，标志最细的地方就比屏幕上的一个像素还细，或者比印刷机印得住的最细的线还细。这时它就散了。'],
      [`The minimum size comes from one measurement. If the thinnest part is n hundredths of the height, the mark needs 100 ÷ n pixels of height for that part to reach ${T.minPx} px. Round up.`, `最小尺寸是从一个量出来的数算出来的。如果最细处是高度的百分之 n，标志的高度就要有 100 ÷ n 像素，那一处才够 ${T.minPx} 像素。算出来往上取整。`],
      ['Change the stroke weight and watch the minimum move. The two small pictures are drawn with real pixels: one at the minimum size, one at half of it.', '改一改笔画的粗细，看最小尺寸怎么变。两张小图是用真实的像素画的：一张是最小尺寸，一张是它的一半。']],
    ctl: [{ id: 'w', k: 'r', min: 3, max: 12, step: 1, v: 4, n: ['Stroke weight', '笔画粗细'] }],
    fig: (L, s) => { const sp = { ...PEDS, w: s.w }, th = MK.facts(sp).thin, mn = MK.minSize(sp), half = Math.max(3, Math.round(mn / 2));
      return K.svg(360, 150, K.crop(22, 14, 122, 122) + K.m(sp, 32, 24, 102) + K.t(170, 40, L ? `最细处：高度的 ${th} / 100` : `thinnest part: ${th} / 100`, { sz: 10.5, c: INK }) + K.t(170, 64, `100 ÷ ${th} = ${one(100 / th)}`, { sz: 12, c: INK, w: 700 })
        + K.t(170, 88, L ? '往上取整' : 'rounded up', { sz: 10 }) + K.t(170, 122, mn + ' px', { f: 'disp', sz: 30, c: K.MAG }) + K.cap(170, 140, L ? '最小尺寸' : 'minimum size', { c: K.MAG }))
        + pxs(pxf(sp, mn, mn + (L ? ' 像素：撑得住' : ' px: it holds'), { mag: 96 / mn }), pxf(sp, half, half + (L ? ' 像素：散了' : ' px: it breaks'), { mag: 96 / half })); },
    note: (L, s) => { const sp = { ...PEDS, w: s.w }, th = MK.facts(sp).thin, mn = MK.minSize(sp); return L ? `最细处是百分之 ${th}。100 ÷ ${th} = ${one(100 / th)}，往上取整：这个图形不能用得比 ${mn} 像素更小。` : `The thinnest part is ${th} hundredths. 100 ÷ ${th} = ${one(100 / th)}, rounded up: this symbol is never used smaller than ${mn} px.`; } },
  { id: 'align', k: 'how', h: ['Building a lockup', '搭一个组合'],
    p: [['Inside a lockup the name is tied to the symbol by measurements. In this game the capitals are one third as high as the symbol and sit on its middle line.', '在组合里，名字是靠尺寸和图形拴在一起的。在这个游戏里，大写字母的高度是图形的三分之一，并且对着图形的中线。'],
      ['The gap is measured in x as well. Slide it. Too tight, and the name touches the symbol and the two become a lump. Too wide, and they come apart.', '中间的距离也用 x 来量。拖一拖。太近，名字碰到图形，两者成了一团。太远，它们就散开了。'],
      ['There is a reason they come apart at 1 x: that is the clear space. A name that stands 1 x away is no longer part of the logo. It is a neighbour. A working range is 0.25 x to 0.75 x.', '它们在 1 x 处散开是有道理的：那正是安全空间。离开 1 x 的名字，已经不是标志的一部分，而是一个邻居。可用的范围是 0.25 x 到 0.75 x。']],
    ctl: [{ id: 'g', k: 'r', min: 0, max: 1.5, step: .05, v: .45, n: ['Gap between symbol and name', '图形和名字的距离'], show: v => (+v).toFixed(2) + ' x' }],
    fig: (L, s) => { const z = ZONES(s.g), wx = 130 + s.g * 40, msg = [['touching: one lump', '碰上了：成了一团'], ['locked together', '锁在一起'], ['loose', '松了'], ['apart: two things', '散开了：成了两样东西']][z];
      return K.svg(360, 240, K.gd('M24 70H340M24 150H340') + K.gd('M24 110H340', { w: .6 }) + K.gd(`M${wx} 96.3H${wx + 140}M${wx} 122.8H${wx + 140}`, { solid: 1, w: .6 })
        + K.m(PEDS, 50, 70, 80) + MK.word(B.pedalo, wx, 122.8, 36.8, INK) + K.dim(40, 110, 40, 150, 'x', { side: 'l' }) + (s.g > 0 ? K.dim(130, 166, wx, 166, (+s.g).toFixed(2) + ' x', { side: 'b' }) : '')
        + K.cap(24, 30, L ? '图形高 2 x · 大写字母高为它的三分之一' : 'symbol 2 x high · capitals one third of it', { sz: 9 }) + H.verdict(40, 214, z === 1, msg[L] + (L ? '（0.25 x 到 0.75 x）' : ' (0.25 x to 0.75 x)'))); },
    note: (L, s) => [['Under 0.25 x the name crowds the symbol. At small sizes the gap closes and the two shapes fuse.', '不到 0.25 x，名字挤着图形。尺寸一小，空隙合上，两个形状就粘在一起了。'], ['Between 0.25 x and 0.75 x the two read as one logo with two parts.', '在 0.25 x 和 0.75 x 之间，两者读起来是一个标志的两个部分。'],
      ['Over 0.75 x the lockup begins to feel loose. It still holds, but only just.', '超过 0.75 x，组合开始显得松。它还连着，不过很勉强。'], ['At 1 x and beyond the name stands outside the symbol’s clear space. The eye sees a symbol, and next to it some words.', '到了 1 x 以上，名字已经站在图形的安全空间之外。眼睛看到的是一个图形，旁边另有几个字。']][ZONES(s.g)][L] },
  { id: 'sheet', k: 'why', h: ['Why it all goes on one sheet', '为什么都要放在一张图纸上'],
    p: [['The designer will not be there when the logo is used. A printer, a sign maker, a web developer and the owner’s cousin will each place it, years later, without asking.', '标志被使用的时候，设计师并不在场。印刷工、做招牌的师傅、网页开发者、老板的表弟，都会在几年以后各自摆放它，谁也不会来问。'],
      ['So the family is handed over on a logo sheet: every lockup in every colour version, the clear space, the minimum size, and the files.', '交付时，把整套标志汇总到一张图纸上。列出每种组合的配色版本，标清安全空间、最小尺寸和对应的文件。'],
      ['The files are vector drawings (SVG or PDF), which stay sharp at any size, with PNG copies for screens that need them. A logo delivered as one picture file is the usual cause of stretched and blurred logos.', '文件是矢量图（SVG 或 PDF），放到多大都清楚，另外给需要的屏幕配上 PNG。只交一张图片文件的标志，通常就是标志被拉伸、发虚的根源。']],
    fig: L => { const lays = ['h', 'v', 'icon'], cols = [[null, '#FFFFFF', ['colour', '彩色']], [INK, '#FFFFFF', ['black', '黑色']], ['#FFFFFF', PC, ['reversed', '反白']]];
      return K.svg(360, 240, K.rect(8, 6, 344, 228, '#FFFFFF', { s: K.LINE }) + K.crop(8, 6, 344, 228, 6, 2) + cols.map(([mono, bg, n], j) => K.cap(54 + j * 78, 24, n[L], { a: 'middle', sz: 9 }) + lays.map((l, i) => K.rect(18 + j * 78, 30 + i * 66, 72, 60, bg, { s: K.LINE }) + fit(B.pedalo, 54 + j * 78, 60 + i * 66, 60, 44, { lay: l, mono, bg })).join('')).join('')
        + K.cap(300, 24, L ? '规则' : 'rules', { a: 'middle', sz: 9, c: K.MAG }) + K.rect(266, 30, 68, 60, '#FCE4F1', { s: K.MAG, dash: '3 3' }) + K.m(PEDS, 283, 43, 34) + K.t(300, 104, L ? '四周 1 x' : '1 x all round', { a: 'middle', sz: 9 })
        + K.m(PEDS, 292, 116, 16) + K.t(300, 146, L ? `不小于 ${MK.minSize(PEDS)} 像素` : `not under ${MK.minSize(PEDS)} px`, { a: 'middle', sz: 9 })
        + ['SVG', 'PDF', 'PNG'].map((n, i) => K.path(`M${262 + i * 27} 166h14l6 6v24h-20Z`, '#FFFFFF', { s: INK, fill: K.SOFT }) + K.t(272 + i * 27, 190, n, { a: 'middle', sz: 8, c: INK, w: 700 })).join('') + K.t(300, 214, L ? '文件' : 'the files', { a: 'middle', sz: 9 })); } },
  { id: 'nasa', k: 'real', h: ['A logo and its book of rules', '一个标志和它的规则书'],
    p: [['In 1974 the New York designers Richard Danne and Bruce Blackburn drew a new logotype for NASA: the agency’s four letters in one flowing line, soon nicknamed the worm. It was introduced in 1975.', '1974 年，纽约的设计师理查德·丹恩和布鲁斯·布莱克本为美国航空航天局画了一个新的字标：四个字母连成一条流动的线，不久就得了个外号叫“蠕虫”。它在 1975 年正式启用。'],
      ['The Graphics Standards Manual that went with it is dated January 1976. It set out how the logotype was to appear on publications, signs, vehicles and spacecraft, with sizes, positions and colours.', '和它配套的《图形标准手册》印着 1976 年 1 月的日期。手册规定了这个字标在出版物、标牌、车辆和航天器上该怎样出现，包括尺寸、位置和颜色。'],
      ['The worm was retired in 1992 in favour of the older round badge of 1959, and brought back in 2020. The manual is still studied. A mark with its rules of use is an identity. A mark alone is a drawing.', '1992 年，“蠕虫”退役，换回了 1959 年那枚更老的圆形徽章。2020 年，它又回来了。那本手册至今还有人研究。一个标志加上它的使用规则，才是一套识别系统。只有标志，那只是一张图。']],
    src: rsrc(['nasa'], ['After the NASA Graphics Standards Manual, Danne & Blackburn, January 1976. A study of a manual page drawn by the game. The grey bar stands in for the logotype, which is not shown.', '仿美国航空航天局《图形标准手册》，丹恩与布莱克本，1976 年 1 月。这是游戏画的一页手册示意图。灰色的条块代替了字标，字标本身没有画出来。'], ['The page is a sketch of the kind of page in the Graphics Standards Manual of January 1976. It is not a copy of one.', '这一页表示 1976 年 1 月《图形标准手册》里的一类页面，不是照着原页画的。']),
    fig: L => K.svg(360, 240, K.rect(12, 12, 196, 216, '#FFFFFF', { s: K.LINE }) + K.rect(12, 12, 196, 16, INK) + K.t(20, 23.5, L ? '图形标准手册 · 示意' : 'STANDARDS MANUAL · A STUDY', { sz: 8.5, c: '#FFFFFF', w: 700 })
      + K.grid(28, 44, 164, 72, 12, { op: .35 }) + K.rect(52, 62, 116, 36, 'none', { s: K.MAG, dash: '3 3' }) + (REAL.use('nasa') ? REAL.c('nasa', 110, 80, 23) : K.rect(66, 72, 88, 16, '#8A8F98', { r: 8 })) + K.dim(66, 106, 154, 106, L ? '字标' : 'logotype', { side: 'b', sz: 9 })
      + K.path('M30 196V160H124V196ZM124 172H146L160 184V196H124Z', '', { s: INK, sw: 1.3, fill: '#FFFFFF' }) + (REAL.use('nasa') ? REAL.m('nasa', 46, 170.5, 13) : K.rect(44, 172, 52, 9, '#8A8F98', { r: 4.5 })) + K.circ(54, 198, 8, INK) + K.circ(138, 198, 8, INK) + K.dim(30, 152, 44, 152, null) + K.dim(176, 160, 176, 196, null)
      + K.line(232, 30, 232, 214, INK, 1.5) + [['1974', ['drawn', '画成']], ['1975', ['introduced', '启用']], ['1976', ['the manual', '手册']], ['1992', ['retired', '退役']], ['2020', ['back', '回归']]].map(([y, n], i) => K.circ(232, 36 + i * 43, 5, i === 2 ? K.MAG : INK) + K.t(246, 41 + i * 43, y, { f: 'disp', sz: 14, c: INK }) + K.cap(290, 40 + i * 43, n[L], { sz: 9 })).join('')) },
  { id: 'harrison', k: 'real', h: ['Logos that answer to the window', '跟着窗口变的标志'],
    p: [['In 2014 the British designer Joe Harrison published a web project called Responsive Logos. As the browser window was made narrower, each logo on the page let go of detail, one step at a time.', '2014 年，英国设计师乔·哈里森发布了一个叫“响应式标志”的网页项目。把浏览器窗口越拉越窄，页面上的每个标志就一步一步地放下细节。'],
      ['Web pages had already learned to change their layout for a phone. The project made the same point about logos, and gave the idea a name that stuck.', '那时网页已经学会为手机更换版式。这个项目把同样的道理用到了标志上，并且给这个想法起了一个叫得响的名字。'],
      ['The picture applies the idea to Pedalo, with the three numbers this game uses. Nothing is squeezed. At each width a different member of the family steps in.', '这张图把这个想法用在了 Pedalo 身上，用的是这个游戏的三个数。没有任何东西被挤压。每到一个宽度，就换家族里的另一个成员上场。']],
    src: ['After the idea of Joe Harrison’s Responsive Logos, 2014, shown with an invented brand. A study drawn by the game. The windows are not to scale.', '仿乔·哈里森 2014 年“响应式标志”的想法，用的是一个虚构的品牌。这是游戏画的示意图，窗口没有按比例画。'],
    fig: L => { const ws = [[8, 140, 'full', 240], [157, 92, 'h', 120], [258, 58, 'icon', 48], [325, 28, 'icon', 16]];
      return K.svg(360, 240, K.cap(180, 26, L ? '仿乔·哈里森，2014 · 窗口越来越窄' : 'after Joe Harrison, 2014 · a narrowing window', { a: 'middle', c: K.MAG, sz: 9 })
        + ws.map(([x, w, lay, px]) => K.rect(x, 46, w, 124, '#FFFFFF', { s: INK, r: 4 }) + K.rect(x, 46, w, 12, '#DDE1E6', { r: 4 }) + K.circ(x + 7, 52, 2.2, '#8A8F98') + fit(PED, x + w / 2, 84, w - 12, 30, { lay }) + K.rect(x + 6, 108, w - 12, 26, '#DCEAF2') + K.textRows(x + 6, 142, w - 12, 3, K.LINE, 8, 3)
          + K.t(x + w / 2, 188, px, { a: 'middle', sz: 10, c: INK, w: 700 }) + K.t(x + w / 2, 200, 'px', { a: 'middle', sz: 9 })).join('')
        + K.cap(78, 222, L ? '完整版' : 'full', { a: 'middle', sz: 9 }) + K.cap(203, 222, L ? '组合' : 'lockup', { a: 'middle', sz: 9 }) + K.cap(313, 222, L ? '图形' : 'symbol', { a: 'middle', sz: 9 })); } },
  { id: 'fault', k: 'fault', h: ['Four ways a family is misused', '标志的四种常见误用'],
    p: [['Stretched. The space was wider than the logo, so someone pulled it sideways. A logo scales by the same amount in both directions, always.', '被拉伸。地方比标志宽，于是有人把它横着拉长。标志缩放时，两个方向永远是同一个比例。'],
      ['Crowded, or too small. A headline pushed inside the clear space, or a lockup shrunk until the name is four pixels high. The right answer was a smaller member of the family.', '被挤住，或者太小。标题挤进了安全空间，或者组合缩到名字只有四个像素高。正确的做法是换家族里更小的那个成员。'],
      ['Rearranged. The name moved to the other side, the symbol recoloured. Each change looks harmless. After ten of them nobody knows which logo is the real one.', '被重排。名字挪到了另一边，图形换了颜色。每一处改动看起来都无伤大雅。改过十处以后，就没人知道哪一个才是真的标志了。']],
    fig: L => { const pan = (i, label, body) => { const x = 8 + (i % 2) * 176, y = 8 + Math.floor(i / 2) * 116; return K.rect(x, y, 168, 108, K.SOFT, { r: 4 }) + K.cap(x + 8, y + 17, label, { c: INK, sz: 9.5 }) + K.badge(x + 152, y + 16, false, 9) + `<g transform="translate(${x} ${y})">${body}</g>`; };
      return K.svg(360, 240, pan(0, L ? '被拉伸' : 'stretched', `<g transform="translate(12 46) scale(1.6 1)">${K.lock(B.pedalo, 0, 0, 30)}</g>`)
        + pan(1, L ? '被挤住' : 'crowded', K.lock(B.pedalo, 14, 44, 30) + K.rect(106, 46, 50, 9, K.MUT) + K.rect(106, 60, 38, 7, '#A9AEB6') + K.rect(14, 78, 142, 22, '#DCEAF2'))
        + pan(2, L ? '太小' : 'too small', K.lock(B.pedalo, 84, 60, 6, { cx: 1 }) + K.t(84, 92, L ? '名字只有 2 像素高' : 'the name is 2 px high', { a: 'middle', sz: 9 }))
        + pan(3, L ? '被重排' : 'rearranged', MK.word(B.pedalo, 14, 76, 28, INK) + K.m({ ...PEDS, c: '#5B2A86' }, 118, 46, 40))); } },
  { id: 'look', k: 'look', h: ['What the proofs will ask', '校样会问什么'],
    p: [['Four proofs follow. The first gives a width in pixels and asks which member of the family goes in: full from 160 px, lockup from 64 px, symbol from 16 px, the widest that fits.', '后面有四份校样。第一份给出一个像素宽度，问该放家族里的哪个成员：完整版 160 像素起，组合 64 像素起，图形 16 像素起，用放得下的最宽的那个。'],
      ['The second shows a place and three lockups fitted into it. If the name must show, the symbol alone is out. Then the one that fills the most wins.', '第二份给出一个地方，以及放进去的三种组合。如果名字必须出现，就不能只用图形。然后看谁填得最满。'],
      ['The third asks for a minimum size (100 ÷ the thinnest part, rounded up) or for the use that breaks it. In the fourth you place a logo yourself until it has 1 x of clear space on every side.', '第三份问最小尺寸（100 ÷ 最细处，往上取整），或者问哪一处用法小过了它。第四份让你自己摆放一个标志，直到它四周各有 1 个 x 的空地。']],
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
  { v: ['100 ÷ n', '100 ÷ n'], n: ['Minimum size', '最小尺寸'], p: ['If the thinnest part is n hundredths of the height, the mark is never used under 100 ÷ n px, rounded up.', '如果最细处是高度的百分之 n，标志就不能用得比 100 ÷ n 像素（往上取整）更小。'], plate: 'family/min' },
  { v: ['0.25 x · 0.75 x', '0.25 x · 0.75 x'], n: ['The gap inside a lockup', '组合里的间距'], p: ['The name stands between 0.25 x and 0.75 x from the symbol. At 1 x it is a neighbour, not a part.', '名字和图形的距离在 0.25 x 到 0.75 x 之间。到了 1 x，它就成了邻居，不再是标志的一部分。'], plate: 'family/align' }
);
})(typeof globalThis !== 'undefined' ? globalThis : this);
