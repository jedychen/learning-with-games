/* Make Your Mark: the proofs of sheets 05 (colour) and 06 (the logo family). Every judgement is one of the numbers in core.js:
   30° of hue, 3 : 1 of contrast, 160 / 64 / 16 px of width, 1 x of clear space, 100 ÷ the thinnest part for the minimum size. */
(function (root) {
'use strict';
const C = root.MYM || require('./core.js'), MK = root.MK || require('./marks.js'), K = root.KIT || require('./kit.js'), LZ = root.LESSONS || require('./lessons.js'), TK = root.TASKS || require('./tasks.js');
if (!LZ.COL && typeof require !== 'undefined') require('./parts.js');
const COL = LZ.COL, T = C.STD, INK = K.INK, G = '#0B6E4F', one = v => C.round(v, 1), two = v => C.round(v, 2), norm = h => ((Math.round(h) % 360) + 360) % 360;
const fit = (s, cx, cy, maxW, maxH, o = {}) => { const [W, Hh] = MK.size(s, o.lay), h = Math.min(maxH, maxW * Hh / W); return K.lock(s, cx, cy - h / 2, h, { ...o, cx: 1 }); };
const hcol = h => C.hsl(norm(h), .7, .38), SHORT = ['Lumby', 'Arlow', 'Mossa', 'Marlo', 'Nimbu'];
const num = (x, y, n) => K.circ(x, y, 6.5, '#FFFFFF', { s: INK, sw: 1.5 }) + K.t(x, y + 3, n, { a: 'middle', sz: 8.5, c: INK, w: 700 });

/* ================= sheet 05 · colour ================= */
TK.add('shelf', { plate: 'colour/apart', n: ['Which pack stands apart?', '哪个包装拉得开？'],
  make(r) { const base = C.int(r, 0, 359), g1 = C.int(r, 35, 50), g2 = C.int(r, 35, 50), rv = [base, base + g1, base + g1 + g2].map(norm), right = norm(base + g1 + g2 + C.int(r, 60, 150)), wrong = rv.map(h => norm(h + C.pick(r, [-1, 1]) * C.int(r, 6, 14)));
    const spec = MK.make(r, C.pick(r, ['pict', 'abs']), { box: 'none' }), cand = C.shuffle(r, [right, ...wrong]), gap = h => Math.min(...rv.map(x => C.hueGap(x, h)));
    return { t: 'pick', rivals: rv, cand, ask: ['Three rivals already sit on this shelf. Which new pack stands apart from all of them?', '货架上已有三个品牌。哪款新包装的配色最容易和它们区分开？'],
      fig: L => K.svg(320, 120, K.cap(160, 18, L ? '货架上的三个对手' : 'the three rivals on the shelf', { a: 'middle' }) + K.line(60, 92, 260, 92, INK, 2) + rv.map((h, i) => COL.pack(86 + i * 56, 30, 36, 62, hcol(h), null, { i }) + K.t(104 + i * 56, 108, (L ? '色相 ' : 'hue ') + h + '°', { a: 'middle', sz: 10, c: INK, w: 700 })).join('')),
      opts: cand.map(h => ({ fig: L => K.svg(160, 110, COL.pack(60, 8, 40, 72, hcol(h), spec) + K.t(80, 100, (L ? '色相 ' : 'hue ') + h + '°', { a: 'middle', sz: 10.5, c: INK, w: 700 })), h })), ans: cand.indexOf(right),
      why: [`A brand colour stands at least ${T.hue}° of hue from every rival, measured the short way round the wheel. Only the pack at ${right}° does: its nearest rival is ${gap(right)}° away.`, `品牌色和每个对手的色相至少相差 ${T.hue}°，沿色轮上较短的一边量。只有 ${right}° 的包装做到了：离它最近的对手有 ${gap(right)}°。`],
      per: cand.map(h => [`nearest rival ${gap(h)}° away`, `离最近的对手 ${gap(h)}°`]),
      after: L => K.svg(320, 200, COL.wheel(160, 88, 60) + rv.map((h, i) => COL.rival(160, 88, 60, h, i + 1)).join('') + cand.map(h => { const [x, y] = COL.pol(160, 88, 78, h); return K.circ(x, y, 6, hcol(h), { s: h === right ? K.OK : K.NO, sw: 2.5 }); }).join('')
        + K.cap(160, 194, L ? '灰带：每个对手两边各 30°' : 'grey bands: 30° on each side of a rival', { a: 'middle', sz: 9 })) }; } });
TK.add('hue', { plate: 'colour/apart', n: ['Turn the hue', '转动色相'],
  make(r, i) { const n = i % 2 ? 4 : 3, base = C.int(r, 0, 71) * 5 + 2, g1 = C.pick(r, [35, 40, 45, 50]), g2 = C.pick(r, [35, 40, 45, 50]), rv = [base, base + g1, base + g1 + g2];
    if (n === 4) rv.push(base + g1 + g2 + C.pick(r, [100, 110, 120, 130, 140])); const hs = rv.map(norm), start = norm(hs[C.int(r, 0, n - 1)] + 3), spec = MK.make(r, C.pick(r, ['pict', 'abs']), { box: 'none' });
    const gaps = h => hs.map(x => C.hueGap(x, h)); let best = 0, bg = -1; for (let h = 0; h < 360; h += 5) { const m = Math.min(...gaps(h)); if (m > bg) { bg = m; best = h; } }
    return { t: 'tune', rivals: hs, ask: [`Your pack is lost among its rivals. Turn its hue until it stands at least ${T.hue}° from every one of them.`, `你的包装淹没在对手中间。转动它的色相，直到它离每一个对手都至少 ${T.hue}°。`],
      ctl: [{ id: 'h', k: 'r', min: 0, max: 355, step: 5, v: start, n: ['Hue of your pack', '你的包装的色相'], u: '°' }], sol: { h: best },
      fig: (L, s) => { const pw = n === 4 ? 24 : 28; return K.svg(320, 196, COL.wheel(84, 100, 62) + hs.map((h, j) => COL.rival(84, 100, 62, h, j + 1)).join('') + COL.hand(84, 100, 62, s.h, hcol(s.h))
        + K.line(162, 150, 316, 150, INK, 2) + hs.map((h, j) => COL.pack(166 + j * (pw + 4), 98, pw, 52, hcol(h), null, { i: j }) + num(166 + j * (pw + 4) + pw / 2, 86, j + 1)).join('') + COL.pack(166 + n * (pw + 4) + 4, 84, 28, 66, hcol(s.h), spec, { hl: 1 })
        + K.cap(239, 30, L ? '货架' : 'the shelf', { a: 'middle' }) + K.t(239, 172, (L ? '你的包装：' : 'Your pack: ') + s.h + '° · ' + COL.hueName(s.h)[L], { a: 'middle', sz: 10, c: K.INK, w: 600 })); },
      checks: s => gaps(s.h).map((g, j) => ({ id: 'r' + j, ok: g >= T.hue, n: [`From rival ${j + 1}`, `离对手 ${j + 1}`], v: [`${g}° (needs ${T.hue}°)`, `${g}°（至少 ${T.hue}°）`], m: Math.min(1, g / T.hue) })),
      why: ['Only the place on the wheel moved. Saturation and lightness stayed the same, and the pack is now told apart from every rival at a glance. The gap is measured the short way round, so it is never more than 180°.', '这里只调整了色相，饱和度和明度都没变。现在，这款包装和每个竞争品牌都能明显区分开。比较两个色相时，取色轮上较短的那段弧，所以角度差不会超过 180°。'] }; } });
const BRANDC = MK.PAL.map(p => p[0]).filter(c => { const l = C.lum(c); return l > .05 && l < .3 && !C.neutral(c); });
const GROUNDS = c => [['#FFFFFF', ['white paper', '白纸']], ['#F3E9D2', ['cream paper', '米色的纸']], [c, ['the brand colour itself', '品牌色本身']], ['#16181D', ['black', '黑色']], ['#16233B', ['night blue', '深蓝']], [C.mix(c, '#FFFFFF', .4), ['a tint of the brand colour', '品牌色的浅色']], ['#9AA0A6', ['mid grey', '中灰']], ['#D9B98C', ['brown kraft paper', '牛皮纸']]];
TK.add('onground', { plate: 'colour/versions', n: ['Which version on this ground?', '这种底色用哪个版本？'],
  make(r, i) { const want = ['colour', 'white', 'black'][(i + C.int(r, 0, 2)) % 3]; let c = G, g = ['#FFFFFF', ['white paper', '白纸']];
    for (let n = 0; n < 60; n++) { const c1 = C.pick(r, BRANDC), cand = GROUNDS(c1).filter(([x]) => { const o = COL.onGround(c1, x), hi = Math.max(o.rb, o.rw), lo = Math.min(o.rb, o.rw); return o.use === want && (o.use === 'colour' ? o.rc >= 3.6 : o.rc <= 2.3 && hi >= 4.5 && hi / lo >= 1.6); }); if (cand.length) { c = c1; g = C.pick(r, cand); break; } }
    const spec = { ...MK.make(r, 'combo', { pal: [c, '#FFFFFF'], name: C.pick(r, MK.NAMES.filter(x => x.length <= 8)) }), cw: c }, o = COL.onGround(c, g[0]), order = C.shuffle(r, ['colour', 'black', 'white']), rt = { colour: one(o.rc), black: one(o.rb), white: one(o.rw) }, ink = { colour: null, black: INK, white: '#FFFFFF' };
    return { t: 'pick', ground: g[0], colour: c, ask: ['Which version of this logo goes on this ground?', '这种底色上，该用这个标志的哪个版本？'], text: [`The ground is ${g[1][0]}. Under each version is its contrast with that ground.`, `底色是${g[1][1]}。每个版本下面写着它和这种底色的对比度。`],
      opts: order.map(v => ({ fig: () => TK.card(spec, { bg: g[0], mono: ink[v], cap: rt[v] + ' : 1', capC: C.on(g[0]) }), cap: COL.VN[v], v })), ans: order.indexOf(o.use),
      why: o.use === 'colour' ? [`The colour reaches ${T.con} : 1 on this ground (${rt.colour} : 1), so the colour version is used. Black or white is only for grounds where the colour fails.`, `本题要求对比度至少为 ${T.con}:1。彩色标志在这种背景上的对比度为 ${rt.colour}:1，符合要求，所以选彩色版。只有彩色版的对比度不足时，才考虑黑色版或白色版。`]
        : [`The colour is only ${rt.colour} : 1 here, under ${T.con} : 1. Of black (${rt.black} : 1) and white (${rt.white} : 1), ${o.use} is higher.`, `颜色在这里只有 ${rt.colour} : 1，不到 ${T.con} : 1。黑色是 ${rt.black} : 1，白色是 ${rt.white} : 1，${COL.VN[o.use][1]}更高。`],
      per: order.map(v => v === 'colour' ? (o.use === 'colour' ? [`${rt[v]} : 1 reaches ${T.con} : 1`, `${rt[v]} : 1，达到 ${T.con} : 1`] : [`${rt[v]} : 1 is under ${T.con} : 1`, `${rt[v]} : 1，不到 ${T.con} : 1`])
        : o.use === 'colour' ? [`${rt[v]} : 1, but the colour already passes`, `${rt[v]} : 1，但彩色已经够了`] : v === o.use ? [`${rt[v]} : 1, the higher of the two`, `${rt[v]} : 1，两者里更高`] : [`${rt[v]} : 1, the lower of the two`, `${rt[v]} : 1，两者里更低`]) }; } });
const LEAF = LZ.B.leaf, LEAFS = LZ.B.leafKinds.pict;
const SPECS = { rgb: { n: ['RGB or HEX: light on a screen', 'RGB 或 HEX：屏幕上的光'], by: ['for anything shown on a screen', '用于屏幕上显示的一切'] }, cmyk: { n: ['CMYK: four process inks', 'CMYK：四色印刷油墨'], by: ['for four ink printing, beside photographs', '用于四色印刷，和照片印在一起'] },
  spot: { n: ['Spot ink: one ink mixed before printing', '专色：印刷前调好的一种油墨'], by: ['for one exact flat colour in print', '用于印刷里必须准确的平涂色'] }, black: { n: ['Black artwork: the shape alone', '黑色稿：只有形状'], by: ['for one ink, stamps and engraving', '用于单色、图章和雕刻'] } };
const DR = root.DRAW || require('./draw.js'), page = (x, y, w, h, body) => DR.sheet(x, y, w, h, '') + body, photo = (x, y, w, h, p) => K.photo(x, y, w, h, p), PT = [['#E9C9A0', '#F7E8CF', '#D8A36C', '#A9683B', '#5B3320'], ['#CFE0D2', '#F3F0DC', '#9DB58B', '#5E7F55', '#2E4A35']];
const SCENE = {
  web: () => DR.sheet(60, 8, 200, 116, K.rect(0, 0, 200, 13, '#E3E6EA') + [0, 1, 2].map(k => K.circ(8 + k * 8, 6.5, 2.2, '#A9AEB6')).join('') + K.fit(LEAF, 10, 19, 78, 15, { left: 1 }) + K.print(['Teas', 'Shop', 'Visit'].map((t, i) => K.t(128 + i * 23, 29, t, { sz: 7, c: INK })).join('')) + photo(0, 40, 200, 76, PT[1]) + K.head(12, 54, ['Picked in April,', 'open all year'], 15, '#FFFFFF')),
  app: () => K.phone(LEAF, 122, 4, 124),
  slide: () => K.rect(62, 6, 196, 104, '#23262C', { r: 5 }) + K.rect(67, 11, 186, 94, '#FFFFFF') + fit(LEAF, 160, 58, 130, 32) + K.path('M150 110H170L174 124H146Z', '#8A919C') + K.rect(130, 123, 60, 3, '#6B717B', { r: 1.5 }),
  mag: () => page(108, 4, 104, 124, photo(108, 4, 104, 66, PT[1]) + K.head(116, 77, ['A morning in the', 'tea hills'], 9.5, INK, { f: 'old' }) + K.textRows(116, 98, 88, 2, K.LINE, 6) + fit(LEAF, 160, 119, 66, 11)),
  menu: () => page(62, 10, 196, 112, photo(62, 10, 74, 56, PT[0]) + photo(62, 66, 74, 56, PT[1]) + fit(LEAF, 197, 28, 92, 18) + ['Spring green', 'Smoked black', 'White peony', 'Roasted rice', 'Cold brew'].map((t, i) => K.t(148, 54 + i * 13.5, t, { sz: 8.5, c: INK }) + K.t(248, 54 + i * 13.5, [6, 7, 9, 5, 6][i], { sz: 8.5, a: 'end' })).join('')),
  tin: () => [0, 1, 2].map(k => (root.MOCK || require('./mock.js')).on('tin', 26 + k * 78, 8, 112, { wall: (W, H) => K.rect(0, 0, W, H, G) + K.m(LEAFS, W / 2 - 34, H * .28, 68, { mono: '#FFFFFF', bg: G }) })).join(''),
  card: () => DR.sheet(60, 6, 88, 118, fit(LEAF, 44, 16, 60, 13) + K.textRows(10, 34, 68, 7, K.LINE, 8)) + K.card(LEAF, 166, 42, 106),
  stamp: () => K.tote({ ...LEAFS, k: 'pict' }, 108, 2, 126, { mono: '#1F3A93' }),
  wood: () => { const id = DR.id('w'); DR.def(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E2BF8E"/><stop offset="1" stop-color="#C79B66"/></linearGradient>`); return K.rect(84, 16, 152, 100, `url(#${id})`, { r: 4 }) + DR.clip(84, 16, 152, 100, [22, 31, 43, 52, 66, 77, 90, 101, 111].map((y, i) => `<path d="M84 ${y}C120 ${y - 3 + (i % 3) * 2} 170 ${y + 5 - (i % 2) * 4} 236 ${y + 1}" stroke="#A97B48" stroke-opacity="${.25 + (i % 3) * .12}" stroke-width="${.6 + (i % 3) * .5}" fill="none"/>`).join('')) + K.m(LEAFS, 131, 38.800, 58, { mono: '#EBCFA5', bg: '#D3A873' }) + K.m(LEAFS, 131, 37.600, 58, { mono: '#5B371B', bg: '#D3A873' }); },
  news: () => DR.sheet(84, 4, 152, 124, K.head(8, 9, ['Ferry returns to the river'], 11, INK, { f: 'old' }) + K.textRows(8, 25, 66, 6, '#3B4048', 8.5, 3, { f: 'old' }) + K.textRows(79, 25, 66, 6, '#3B4048', 8.5, 3, { f: 'old', from: 21 }) + K.rect(8, 82, 136, 34, 'none', { s: INK, sw: .7 }) + fit(LEAF, 76, 99, 100, 18, { mono: INK }), { bg: '#F7F5EF' }) };
const SJOBS = [
  { sc: 'web', a: 'rgb', t: ['Morrowleaf’s new website needs the green for its header.', 'Morrowleaf 的新网站需要把这种绿用在页眉上。'], why: ['A website is seen on screens, and a screen makes colour from red, green and blue light. The colour is given as RGB or HEX.', '屏幕通过红、绿、蓝三种色光显示颜色。给网站指定颜色时，可以用 RGB 数值或 HEX 色值。'] },
  { sc: 'app', a: 'rgb', t: ['A developer is building Morrowleaf’s ordering app and asks for the brand green.', '一位开发者在做 Morrowleaf 的点单应用，来要品牌绿的色值。'], why: ['An app lives on a phone screen. Screens take RGB or HEX. Ink values mean nothing to them.', '手机应用需要的是屏幕显示用的色值。这里选 RGB 或 HEX，不用印刷油墨的配比。'] },
  { sc: 'slide', a: 'rgb', t: ['The owner will show slides on a television at a trade fair. The logo is on every slide.', '老板要在展会上用电视放幻灯片，每一页上都有标志。'], why: ['A television is a screen. Anything made of light is specified in RGB or HEX.', '电视也是屏幕。凡是用光做出来的，都用 RGB 或 HEX 来写。'] },
  { sc: 'mag', a: 'cmyk', t: ['A magazine will print a full page advert with a colour photograph of the tea garden and the logo beneath it.', '一本杂志要印一整页广告，上面有一张茶园的彩色照片，标志放在照片下面。'], why: ['The page is printed in the four process inks, because the photograph needs all four. The logo on that page is built from the same four: CMYK.', '这一页有照片，需要用青、品红、黄、黑四种油墨印刷。同一页上的标志也用这四种油墨配色，所以选 CMYK。'] },
  { sc: 'menu', a: 'cmyk', t: ['A local printer will make 200 menus on a digital press, with photographs of the cakes. There is no extra ink on that press.', '本地的印刷店要用数码印刷机印 200 份菜单，上面有蛋糕的照片。那台机器没有额外的油墨。'], why: ['Photographs and no extra ink: everything on the sheet, the logo included, is mixed from the four process inks. CMYK.', '菜单里有照片，印刷机又不能加用其他油墨，所以照片和标志都用 CMYK 四色印刷。'] },
  { sc: 'tin', a: 'spot', t: ['A factory will print 20,000 tea tins. The green covers the whole tin and must be identical on every one. The factory can run one extra ink.', '一家工厂要印 20,000 个茶叶罐。绿色铺满整个罐子，而且每一个都必须一模一样。工厂可以多上一种油墨。'], why: ['A large flat area that must match exactly on every tin is the job of a spot ink: one ink, mixed before printing, laid down as one layer.', '罐身大面积使用同一种绿色，每一批都要保持一致。适合选用专色，先把油墨调成指定的绿色，再直接印上去。'] },
  { sc: 'card', a: 'spot', t: ['Letterheads and cards are printed in two inks: black for the text and one more for the logo. The green must match last year’s print run exactly.', '信纸和名片用两种油墨印：文字用黑色，标志另用一种。这种绿必须和去年那一批完全一致。'], why: ['Two inks, no photographs, and an exact match from run to run: the second ink is a spot ink.', '两种油墨，没有照片，还要每一批都完全一致：第二种油墨就是专色。'] },
  { sc: 'stamp', a: 'black', t: ['A rubber stamp will mark the paper bags by hand. The ink pad decides the colour.', '要做一枚橡皮章，手工盖在纸袋上。颜色由印台决定。'], why: ['A stamp has no colour values. The maker needs the shape alone, as black artwork, with the leaf cut out so that it reads in one ink.', '制作印章只需要清楚的黑白图稿。把叶子的位置镂空，盖出来的图案即使用一种颜色也能看清。'] },
  { sc: 'wood', a: 'black', t: ['A workshop will burn the mark into the lids of wooden gift boxes with a laser.', '一家作坊要用激光把标志烧在木头礼盒的盖子上。'], why: ['A laser burns or does not burn. It is given the shape alone: black artwork.', '激光要么烧，要么不烧。交给它的只有形状：黑色稿。'] },
  { sc: 'news', a: 'black', t: ['The local newspaper prints small adverts in black ink only.', '本地的报纸印小广告只用黑色油墨。'], why: ['There is one ink and it is black. No colour specification applies. The black version of the logo is sent.', '只有一种油墨，而且是黑色。任何色值都用不上。交过去的是标志的黑色版。'] }];
TK.add('spec', { plate: 'colour/spec', n: ['How is the colour written down?', '颜色该怎么写？'],
  make(r, i, seed) { const j = C.shuffle(C.rng(seed + 11), SJOBS)[i % SJOBS.length], order = C.shuffle(r, ['rgb', 'cmyk', 'spot', 'black']);
    return { t: 'pick', job: j, ask: ['How should the colour be handed over for this job?', '这份工作，颜色该用哪种方式交出去？'], text: j.t, fig: () => K.svg(320, 130, SCENE[j.sc]()), opts: order.map(k => ({ cap: SPECS[k].n, k })), ans: order.indexOf(j.a), why: j.why, per: order.map(k => SPECS[k].by) }; } });
TK.proof('colour', { id: 'shelf', n: ['Stand apart on the shelf', '在货架上拉开距离'], tasks: ['shelf'], q: 5 });
TK.proof('colour', { id: 'hue', n: ['Turn the hue', '转动色相'], tasks: ['hue'], q: 4 });
TK.proof('colour', { id: 'ground', n: ['The right version for the ground', '为底色选对版本'], tasks: ['onground'], q: 6 });
TK.proof('colour', { id: 'spec', n: ['Write the colour down', '把颜色写下来'], tasks: ['spec'], q: 6 });

/* ================= sheet 06 · the logo family ================= */
const TAGS = ['Since 2019', 'Made by hand', 'Open every day', 'Fresh each morning', 'Fair and local'], NEED = { full: T.fam.full, h: T.fam.lock, icon: T.fam.icon };
const VER = { full: ['Full version · needs 160 px', '完整版 · 需要 160 像素'], h: ['Lockup · needs 64 px', '组合 · 需要 64 像素'], icon: ['Symbol alone · needs 16 px', '单独的图形 · 需要 16 像素'], none: ['No logo: too narrow for any', '不放标志：哪个都放不下'] };
TK.add('resp', { plate: 'family/fit', n: ['Which version fits this width?', '这个宽度放哪个版本？'],
  make(r, i) { const cls = ['h', 'icon', 'full', 'h', 'icon', 'full', 'none'][(i + C.int(r, 0, 6)) % 7], N = C.pick(r, { none: [8, 10, 12], icon: [20, 24, 32, 40, 48], h: [80, 96, 120, 136], full: [200, 240, 300] }[cls]);
    const spec = { ...MK.make(r, 'combo', { name: C.pick(r, SHORT.concat(['Pedalo', 'Fennel', 'Tessel'])) }), tag: C.pick(r, TAGS) }, order = C.shuffle(r, ['full', 'h', 'icon', 'none']);
    return { t: 'pick', width: N, spec, ask: [`This space is ${N} px wide. Which member of the family goes in it?`, `这个空间宽 ${N} 像素。该放家族里的哪个成员？`],
      fig: () => K.svg(320, 92, K.rect(160 - N / 2, 12, N, 44, '#F2FAFD', { s: K.CY, dash: '4 3' }) + K.dim(160 - N / 2, 68, 160 + N / 2, 68, null) + K.t(160, 85, N + ' px', { a: 'middle', sz: 10.5, c: K.CYT, w: 700 })),
      opts: order.map(v => ({ fig: () => (v === 'none' ? K.svg(160, 110, K.rect(50, 25, 60, 60, 'none', { s: K.LINE, dash: '4 3' }) + K.path('M68 43l24 24M92 43l-24 24', '', { s: '#A9AEB6', sw: 3 })) : TK.card(spec, { lay: v })), cap: VER[v], v })), ans: order.indexOf(cls),
      why: cls === 'none' ? [`Use the widest version that fits. Even the symbol alone needs ${T.fam.icon} px and this space has ${N}. The logo is left out.`, `用放得下的最宽的版本。就连单独的图形也需要 ${T.fam.icon} 像素，而这里只有 ${N} 像素。这里不放标志。`]
        : [`Use the widest version that fits. ${N} px ${cls === 'full' ? `reaches ${T.fam.full} px, so the full version fits.` : cls === 'h' ? `is under ${T.fam.full} px and reaches ${T.fam.lock} px: the lockup.` : `is under ${T.fam.lock} px and reaches ${T.fam.icon} px: the symbol alone.`}`, `用放得下的最宽的版本。${N} 像素${cls === 'full' ? `达到了 ${T.fam.full} 像素，完整版放得下。` : cls === 'h' ? `不到 ${T.fam.full} 像素，但达到了 ${T.fam.lock} 像素：用组合。` : `不到 ${T.fam.lock} 像素，但达到了 ${T.fam.icon} 像素：用单独的图形。`}`],
      per: order.map(v => v === 'none' ? (cls === 'none' ? [`under ${T.fam.icon} px nothing fits`, `不到 ${T.fam.icon} 像素，什么都放不下`] : ['a version fits, so the logo is shown', '有版本放得下，所以要放标志']) : N < NEED[v] ? [`needs ${NEED[v]} px, the space has ${N}`, `需要 ${NEED[v]} 像素，这里只有 ${N}`] : v === cls ? ['the widest version that fits', '放得下的最宽的版本'] : ['fits, but a wider version fits too', '放得下，但更宽的版本也放得下']) }; } });
const SPACES = [
  { w: 1, h: 1, name: 0, t: ['An app tile: a square. The phone prints the name under the tile.', '一个应用图标：正方形。手机会把名字印在图标下面。'] },
  { w: 1, h: 1, name: 0, t: ['A profile picture: a square. The account name is written beside it.', '一个头像：正方形。账号的名字就写在它旁边。'] },
  { w: 5, h: 1, name: 1, t: ['A shop sign, five times as wide as it is high. People walking past must be able to read the name.', '店面招牌的宽度是高度的 5 倍。路人经过时要能看清店名。'] },
  { w: 4, h: 1, name: 1, t: ['The header of a website, four times as wide as it is high. New visitors must be able to read the name.', '网站页眉的宽度是高度的 4 倍。第一次访问网站的人也要能看清品牌名。'] },
  { w: 7, h: 2, name: 1, t: ['The side of a van: a panel 3.5 times as wide as it is high. People in the street must be able to read the name.', '货车侧面的广告牌宽度是高度的 3.5 倍。路人要能看清品牌名。'] },
  { w: 2, h: 3, name: 1, t: ['A hang tag on a coat, 2 wide and 3 high. The buyer must be able to read the name.', '大衣吊牌的宽高比是 2∶3。顾客要能在吊牌上看清品牌名。'] },
  { w: 3, h: 4, name: 1, t: ['A bottle label, 3 wide and 4 high. The name must be readable on the shelf.', '瓶身标签的宽高比是 3∶4。瓶子放在货架上时，顾客也要能看清品牌名。'] },
  { w: 1, h: 3, name: 1, t: ['A banner on a lamp post, three times as high as it is wide. The name must be readable from the street.', '灯柱上的竖旗高度是宽度的 3 倍。行人抬头就要能看清品牌名。'] }];
const LAYN = { h: ['Horizontal lockup', '横排组合'], v: ['Stacked lockup', '竖排组合'], icon: ['Symbol alone', '单独的图形'] };
TK.add('lock', { plate: 'family/place', n: ['Which lockup for this place?', '这个地方用哪个组合？'],
  make(r, i, seed) { const P = C.shuffle(C.rng(seed + 23), SPACES)[i % SPACES.length], lays = ['h', 'v', 'icon']; let spec = { k: 'combo', g: 'drop', box: 'none', c: '#0F6E8C', name: 'Lumby', font: 'geo', wt: 700, lay: 'h', cw: INK };
    const rank = s => { const f = Object.fromEntries(lays.map(l => [l, COL.fill(s, l, P.w, P.h)])), ok = lays.filter(l => !(P.name && l === 'icon')).sort((a, b) => f[b] - f[a]); return { f, best: ok[0], margin: f[ok[0]] / f[ok[1]] }; };
    for (let n = 0; n < 30; n++) { const s = MK.make(r, 'combo', { name: C.pick(r, SHORT) }); if (rank(s).margin >= 1.3) { spec = s; break; } }
    const R = rank(spec), order = C.shuffle(r, lays), pc = l => Math.round(R.f[l] * 100), k = Math.min(136 / P.w, 84 / P.h), sw = P.w * k, sh = P.h * k, rest = lays.filter(l => l !== R.best && !(P.name && l === 'icon'));
    return { t: 'pick', place: P, spec, ask: ['Which member of the family goes in this place?', '这个地方该放家族里的哪个成员？'], text: P.t,
      opts: order.map(l => ({ fig: () => K.svg(160, 104, K.rect(80 - sw / 2, 52 - sh / 2, sw, sh, '#F2FAFD', { s: K.CY, dash: '4 3' }) + fit(spec, 80, 52, sw - 6, sh - 4, { lay: l })), cap: LAYN[l], l })), ans: order.indexOf(R.best),
      why: P.name ? [`The name must show here, so the symbol alone is out. Of the other two, the ${LAYN[R.best][0].toLowerCase()} fills ${pc(R.best)}% of the space and the other only ${pc(rest[0])}%.`, `这里名字必须出现，所以不能只用图形。剩下两个里面，${LAYN[R.best][1]}填了空间的 ${pc(R.best)}%，另一个只填了 ${pc(rest[0])}%。`]
        : [`The name is shown next to it, so the symbol may stand alone. It fills ${pc('icon')}% of the square. The stacked lockup fills ${pc('v')}% and the horizontal one ${pc('h')}%.`, `名字就写在旁边，所以图形可以单独出现。它填了方格的 ${pc('icon')}%。竖排组合填了 ${pc('v')}%，横排组合填了 ${pc('h')}%。`],
      per: order.map(l => P.name && l === 'icon' ? ['shows no name, and the name is needed here', '这里只用了图形，缺少题目要求的品牌名'] : [`fills ${pc(l)}% of the space`, `填了空间的 ${pc(l)}%`]) }; } });
const LINEG = MK.GLYPHS.filter(g => MK.G[g].line && MK.G[g].k !== 'masc' && MK.G[g].thin(8) === 8 && MK.G[g].thin(3) === 3);
const USES = [['in a page footer', '页脚'], ['on a sponsor strip', '赞助商栏'], ['in an email signature', '邮件签名'], ['in a toolbar', '工具栏'], ['on a till receipt', '收银小票'], ['beside a photo credit', '图片署名旁']];
TK.add('minsz', { plate: 'family/min', n: ['The minimum size', '最小尺寸'],
  make(r, i) { const g = C.pick(r, LINEG), boxed = r() < .3, w = boxed ? C.pick(r, [8, 10, 12]) : C.pick(r, [3, 4, 5, 6, 8, 10]), spec = { k: MK.G[g].k, g, w, box: boxed ? C.pick(r, ['circle', 'round']) : 'none', c: C.pick(r, MK.PAL)[0] }, th = MK.facts(spec).thin, mn = MK.minSize(spec), x = one(100 / th);
    const top = L => TK.card(spec, { W: 320, H: 150, max: 100 }) + `<p class="pf-facts">${L ? `最细处：高度的 ${th} / 100` : `thinnest part: ${th} / 100 of the height`}</p>`, sum = [`The thinnest part is ${th} hundredths of the height, so the mark needs 100 ÷ ${th} = ${x} px for that part to reach ${T.minPx} px. Rounded up: ${mn} px.`, `最细的笔画占标志高度的 ${th}%。要让这笔至少有 ${T.minPx} 像素宽，标志的高度就要达到 100 ÷ ${th} = ${x} 像素。向上取整后，最小高度为 ${mn} 像素。`];
    if (i % 2 === 0) { const set = [mn]; for (const v of [Math.max(2, Math.round(mn / 2)), mn * 2, 16, mn * 3, mn + 40]) if (set.length < 4 && !set.includes(v)) set.push(v); const order = C.shuffle(r, set);
      return { t: 'pick', spec, min: mn, ask: ['What is the minimum size of this mark?', '这个标志的最小尺寸是多少？'], fig: top, opts: order.map(n => ({ cap: [`${n} px high`, `高 ${n} 像素`], n })), ans: order.indexOf(mn), why: sum,
        per: order.map(n => n === mn ? [`100 ÷ ${th} = ${x}, rounded up`, `100 ÷ ${th} = ${x}，往上取整`] : n < mn ? [`at ${n} px the thinnest part is ${two(th * n / 100)} px, under ${T.minPx} px`, `${n} 像素时最细处只有 ${two(th * n / 100)} 像素，不到 ${T.minPx} 像素`] : [`it holds at ${n} px, but it already holds at ${mn} px`, `高 ${n} 像素时看得清，但缩到 ${mn} 像素也能看清`]) }; }
    const bad = Math.max(3, Math.round(mn * C.pick(r, [.4, .5, .6]))), sizes = C.shuffle(r, [bad, Math.ceil(mn * 1.5), Math.ceil(mn * 2.5)]), use = C.sample(r, USES, 3);
    return { t: 'pick', spec, min: mn, ask: ['One of these three uses is below the mark’s minimum size. Which one?', '下面三个例子中，哪个标志的高度低于规定的最小值？'], fig: top,
      opts: sizes.map((n, j) => ({ fig: () => `<div class="k-pxs">${K.px(spec, n, { mag: Math.min(3, 96 / n) })}</div>`, cap: [`${n} px high, ${use[j][0]}`, `高 ${n} 像素，${use[j][1]}`], n })), ans: sizes.indexOf(bad),
      why: [sum[0] + ` A use at ${bad} px is under it.`, sum[1] + `${bad} 像素的那一处小过了它。`], per: sizes.map(n => n < mn ? [`${n} px is under ${mn} px`, `${n} 像素小于 ${mn} 像素`] : [`${n} px is at least ${mn} px`, `${n} 像素不小于 ${mn} 像素`]) }; } });
const SIDES = [['Page edge, left', '左边的纸边'], ['Page edge, top', '上边的纸边'], ['The headline', '标题'], ['The photograph', '照片']];
TK.add('clear', { plate: 'family/x', n: ['Give it clear space', '留出安全空间'],
  make(r, i) { const combo = i % 2 === 1, s0 = combo ? MK.make(r, 'combo', { name: C.pick(r, SHORT) }) : MK.make(r, C.pick(r, ['pict', 'abs']), { box: 'none' }), lay = combo ? 'h' : 'icon', [W, Hh] = MK.size(s0, lay), ar = W / Hh;
    const R = C.pick(r, [200, 210, 220, 230]), Bt = C.pick(r, [120, 130, 140]), hmin = C.pick(r, [28, 30, 32]), h0 = C.pick(r, [56, 60, 64]), fl = v => Math.floor(Math.max(0, v) * 100) / 100;
    const geo = s => { const h = s.h, w = h * ar, x = h / 2, lx = s.x - w / 2, ly = s.y - h / 2; return { h, w, x, lx, ly, g: [(lx - 10) / x, (ly - 10) / x, (R - lx - w) / x, (Bt - ly - h) / x] }; };
    const checks = s => { const o = geo(s); return o.g.map((v, j) => ({ id: 's' + j, ok: v >= T.clear, n: SIDES[j], v: [`${fl(v)} x (needs ${T.clear} x)`, `${fl(v)} x（至少 ${T.clear} x）`], m: C.clamp(v / T.clear, 0, 1) })).concat([{ id: 'size', ok: s.h >= hmin, n: ['Height', '高度'], v: [`${s.h} px (at least ${hmin} px)`, `${s.h} 像素（至少 ${hmin} 像素）`], m: Math.min(1, s.h / hmin) }]); };
    return { t: 'tune', spec: s0, ask: ['Give this logo its clear space.', '给这个标志留出安全空间。'],
      text: [`The logo opens an advert, in the top left corner. It must be at least ${hmin} px high and keep ${T.clear} x of clear space on every side: from both edges of the page, from the headline and from the photograph. x is half the height of the symbol. Drag the logo and set its height.`, `这个标志放在一则广告的左上角。它至少要有 ${hmin} 像素高，而且四周都要留出 ${T.clear} 个 x 的空地：离纸的两条边、离标题、离照片都一样。x 是图形高度的一半。拖动标志，再定它的高度。`],
      ctl: [{ id: 'pt', k: 'xy', x: [10, 310], y: [10, 190] }, { id: 'h', k: 'r', min: 16, max: 70, step: 2, v: h0, n: ['Height of the logo', '标志的高度'], u: ' px' }], start: { x: 10 + h0 * ar / 2 + 6, y: 10 + h0 / 2 + 6 }, sol: { h: hmin + 2, x: 10 + (R - 10) / 2, y: 10 + (Bt - 10) / 2 },
      fig: (L, s) => { const o = geo(s), all = o.g.every(v => v >= T.clear), hw = 300 - R;
        return K.svg(320, 200, DR.sheet(10, 10, 300, 180, '') + photo(10, Bt, 300, 190 - Bt)
          + K.head(R, 26, ['Out of the', 'office by', 'half past five'], Math.min(16.5, hw * .152), INK) + K.textRows(R, 84, hw, 3, K.LINE, 8.5)
          + K.rect(o.lx - o.x, o.ly - o.x, o.w + 2 * o.x, o.h + 2 * o.x, all ? '#DDF3E6' : '#DDF1FA', { s: all ? K.OK : K.CYT, dash: '3 3', op: .82, sw: .8 }) + K.lock(s0, o.lx, o.ly, o.h, { lay }) + K.dim(o.lx + o.w + 3, s.y, o.lx + o.w + 3, o.ly + o.h, 'x', { sz: 8.5 })); },
      checks, why: ['Clear space is measured in x, half the height of the symbol, so a larger logo needs more room around it. When a space is tight the logo gets smaller, down to its smallest allowed size, before anything is allowed to touch it.', '这里用图形高度的一半作为单位 x。标志越大，四周预留的安全空间也越大。位置不够时，可以先缩小标志，但不能小于规定的最小尺寸，也别让其他元素挤进安全空间。'] }; } });
TK.proof('family', { id: 'fit', n: ['The widest version that fits', '放得下的最宽版本'], tasks: ['resp'], q: 6 });
TK.proof('family', { id: 'lock', n: ['The lockup for the place', '为地方选组合'], tasks: ['lock'], q: 5 });
TK.proof('family', { id: 'min', n: ['The minimum size', '最小尺寸'], tasks: ['minsz'], q: 6 });
TK.proof('family', { id: 'clear', n: ['Give it clear space', '留出安全空间'], tasks: ['clear'], q: 3 });
})(typeof globalThis !== 'undefined' ? globalThis : this);
