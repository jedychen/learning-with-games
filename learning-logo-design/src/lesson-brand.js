/* Make Your Mark: sheets 07 and 08. Strategy before visuals, and the identity system that grows out of the mark.
   The tables and drawings the proofs of these two sheets are marked by live here too (LZ.BRAND), so a lesson and its test can never disagree. */
(function (root) {
'use strict';
const C = root.MYM || require('./core.js'), MK = root.MK || require('./marks.js'), K = root.KIT || require('./kit.js'), LZ = root.LESSONS || require('./lessons.js'), TX = root.TEXT || require('./text.js'), REAL = root.REAL || require('./real.js');
const { B, H } = LZ, T = C.STD, INK = K.INK, X = {};
const esc = t => String(t).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch])), f1 = v => +(+v).toFixed(2);
const fit = (s, cx, cy, maxW, maxH, o = {}) => { const [W, Hh] = MK.size(s, o.lay), h = Math.min(maxH, maxW * Hh / W); return K.lock(s, cx, cy - h / 2, h, { ...o, cx: 1 }); };
/* text in a face of the mark engine, for specimens */
const tx = (x, y, s, f, sz, o = {}) => `<text x="${f1(x)}" y="${f1(y)}" font-family="${f}" font-size="${sz}" font-weight="${o.w || 400}" text-anchor="${o.a || 'start'}" fill="${o.c || INK}"${o.i ? ' font-style="italic"' : ''}>${esc(s)}</text>`;
const F = k => MK.FONT[k].f, arrow = (x1, y, x2) => K.path(`M${x1} ${y}H${x2}M${x2 - 6} ${y - 6}l6 6l-6 6`, '', { s: K.MAG, sw: 1.5 });
/* a part of the sheet cut to its own frame, so drawings can run off its edge */
/* a real mark centred on cx, cy inside a square of side s, whatever its proportions */
const rfit = (id, cx, cy, s) => REAL.c(id, cx, cy, Math.min(s, s / (REAL.w(id, 1) || 1)));
const clip = (x, y, w, h, body) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;

/* ================= the trait table: how a personality becomes a drawing =================
   Jennifer Aaker named the five dimensions (1997). Turning each into shape, weight, typeface and colour is this game's own rule of thumb. */
X.TR = [
  { id: 'sinc', n: ['Sincerity', '真诚'], adj: ['honest, warm, down to earth', '诚实、温暖、踏实'], box: 'round', wt: 600, font: 'round', c: '#D97706' },
  { id: 'exci', n: ['Excitement', '兴奋'], adj: ['daring, lively, young', '大胆、活泼、年轻'], box: 'hex', wt: 800, font: 'geo', c: '#C4161C' },
  { id: 'comp', n: ['Competence', '能干'], adj: ['reliable, clever, successful', '可靠、聪明、成功'], box: 'square', wt: 600, font: 'grot', c: '#1F4E9C' },
  { id: 'soph', n: ['Sophistication', '精致'], adj: ['elegant, charming, refined', '优雅、迷人、讲究'], box: 'circle', wt: 300, font: 'serif', c: '#16181D' },
  { id: 'rugg', n: ['Ruggedness', '粗犷'], adj: ['tough, outdoors, strong', '结实、户外、有力'], box: 'shield', wt: 800, font: 'slab', c: '#3F5B2A' }
];
X.SHN = { round: ['soft square', '圆角方形'], hex: ['hexagon', '六边形'], square: ['square', '方形'], circle: ['circle', '圆形'], shield: ['shield', '盾形'] };
X.WEN = { 300: ['light weight', '细笔画'], 600: ['medium weight', '中等笔画'], 800: ['heavy weight', '粗笔画'] };
X.CON = { '#D97706': ['warm orange', '暖橙色'], '#C4161C': ['hot red', '热烈的红色'], '#1F4E9C': ['cool blue', '冷静的蓝色'], '#16181D': ['black', '黑色'], '#3F5B2A': ['earth green', '大地绿'] };
X.FEATN = [['shape', '形状'], ['weight', '粗细'], ['typeface', '字体'], ['colour', '颜色']];
X.feat = t => ({ box: t.box, wt: t.wt, font: t.font, c: t.c });
X.featN = (f, L) => [X.SHN[f.box][L], X.WEN[f.wt][L], MK.FONT[f.font].n[L], X.CON[f.c][L]];
X.row = (t, L) => X.featN(X.feat(t), L).join(L ? '、' : ', ');
X.mark = (f, name, g) => ({ k: 'combo', g, w: f.wt <= 300 ? 8 : f.wt <= 600 ? 11 : 13, box: f.box, c: f.c, name, font: f.font, wt: f.wt, lay: 'h', cw: INK });

/* ================= the positioning map: 100 by 100, drawn 190 px square ================= */
X.MAP = { x0: 34, y0: 18, S: 190 };
const mx = u => 34 + u * 1.9, my = v => 208 - v * 1.9;
X.mapU = (x, y) => [(x - 34) / 1.9, (208 - y) / 1.9];
X.mapXY = (u, v) => [mx(u), my(v)];
X.mapFacts = o => { const d = o.rivals.map(q => Math.hypot(q.u - o.me.u, q.v - o.me.v)), ni = d.indexOf(Math.min(...d)), z = o.zone, dz = Math.hypot(Math.max(z.u0 - o.me.u, 0, o.me.u - z.u1), Math.max(z.v0 - o.me.v, 0, o.me.v - z.v1));
  return { near: o.rivals[ni], ni, dist: d[ni], d: Math.floor(d[ni]), far: d[ni] >= T.pos, inz: dz === 0, dz }; };
/* o: { ax: { x: [[lo], [hi]], y: [[lo], [hi]] }, rivals: [{ n, u, v }], zone: { u0, u1, v0, v1, who: [en, zh] }, me: { u, v, n } } */
X.mapFig = (L, o) => { const { ax, rivals, zone, me } = o, k = X.mapFacts(o), tone = k.far ? K.OK : K.NO, zw = (zone.u1 - zone.u0) * 1.9, zh = (zone.v1 - zone.v0) * 1.9;
  return K.svg(360, 240, K.rect(34, 18, 190, 190, K.SOFT) + K.grid(34, 18, 190, 190, 47.5, { c: K.LINE, op: 1, w: .6 })
    + K.rect(mx(zone.u0), my(zone.v1), zw, zh, K.CY, { op: .16 }) + K.rect(mx(zone.u0), my(zone.v1), zw, zh, 'none', { s: K.CY, dash: '4 3' })
    + K.circ(mx(me.u), my(me.v), T.pos * 1.9, 'none', { s: tone, dash: '3 3' }) + K.line(mx(me.u), my(me.v), mx(k.near.u), my(k.near.v), tone, 1.2)
    + K.rect(0, 0, 34, 240, K.PAPER) + K.rect(224, 0, 136, 240, K.PAPER) + K.rect(0, 0, 360, 18, K.PAPER) + K.rect(0, 208, 360, 32, K.PAPER) + K.rect(34, 18, 190, 190, 'none', { s: INK, sw: 1 })
    + (() => { /* the label sits in whichever corner of the zone is farthest from the rivals' names */ const best = [[zone.u0, zone.v1, 1, 11], [zone.u0, zone.v0, 1, -4], [zone.u1, zone.v1, -1, 11], [zone.u1, zone.v0, -1, -4]].map(([u, v, dir, dy]) => { const x = mx(u) + 3 * dir, y = my(v) + dy; return { x, y, dir, far: Math.min(...rivals.map(q => Math.hypot((x + 22 * dir) - (mx(q.u) + (q.u > 60 ? -28 : 28)), (y - 3) - my(q.v)))) }; }).sort((p, q) => q.far - p.far)[0]; return K.t(best.x, best.y, L ? '顾客在这里' : 'audience', { sz: 8.5, c: K.CYT, w: 700, a: best.dir > 0 ? 'start' : 'end' }); })()
    + rivals.map((q, i) => K.circ(mx(q.u), my(q.v), 5, i === k.ni && !k.far ? K.NO : K.MUT) + K.t(mx(q.u) + (q.u > 60 ? -8 : 8), my(q.v) + 3.5, q.n, { sz: 9.5, a: q.u > 60 ? 'end' : 'start', c: INK, f: 'sans', w: 600 })).join('')
    + K.circ(mx(me.u), my(me.v), 7, K.MAG, { s: '#FFFFFF', sw: 2 })
    + K.t(34, 222, '← ' + ax.x[0][L], { sz: 9.5 }) + K.t(224, 222, ax.x[1][L] + ' →', { sz: 9.5, a: 'end' }) + K.t(27, 208, '← ' + ax.y[0][L], { sz: 9.5, rot: -90 }) + K.t(27, 18, ax.y[1][L] + ' →', { sz: 9.5, rot: -90, a: 'end' })
    + K.cap(236, 34, L ? '最近的对手' : 'nearest rival') + K.t(236, 52, k.near.n, { f: 'sans', sz: 13, c: INK, w: 700 }) + K.t(236, 70, (L ? '距离 ' : 'distance ') + k.d, { sz: 11, c: tone, w: 700 }) + K.t(236, 84, L ? `需要 ${T.pos}` : `needs ${T.pos}`, { sz: 9.5 }) + K.badge(340, 62, k.far, 9)
    + K.cap(236, 122, L ? '顾客' : 'the audience') + K.t(236, 140, zone.who[L], { f: 'sans', sz: 12, c: INK, w: 700 }) + K.t(236, 157, k.inz ? (L ? '在这一角里' : 'inside it') : (L ? '不在这一角里' : 'outside it'), { sz: 10, c: k.inz ? K.OK : K.NO, w: 700 }) + K.badge(340, 146, k.inz, 9)
    + K.circ(242, 198, 6, K.MAG) + K.t(254, 202, me.n, { f: 'sans', sz: 12, c: INK, w: 700 })); };

/* ================= names ================= */
X.KN = { desc: ['descriptive', '描述型'], sugg: ['suggestive', '暗示型'], inv: ['invented', '自造词'], found: ['founder’s name', '创始人的名字'], arb: ['arbitrary', '借用的词'] };
X.letters = n => String(n).replace(/[^A-Za-z]/g, '').length;
/* a sign board with a name on it */
X.sign = (name, x, y, w, h, c = INK) => { const sz = Math.max(8.5, Math.min(h * .5, (w - 16) / (String(name).length * .64))); return K.rect(x, y, w, h, '#FFFFFF', { s: INK, sw: 1.5, r: 3 }) + K.t(x + w / 2, y + h / 2 + sz * .36, name, { a: 'middle', f: 'disp', sz: f1(sz), c }); };

/* ================= voice: rules that can be checked ================= */
const cjk = s => (s.match(/[\u4e00-\u9fff]/g) || []).length;
/* English counts words. Chinese counts characters; a number counts as one, punctuation as none. */
X.count = (s, L) => (L ? cjk(s) + (s.match(/[A-Za-z0-9]+/g) || []).length : (s.match(/[A-Za-z0-9’']+/g) || []).length);
X.VLIM = [T.voice, T.voiceZh]; X.VSHORT = [6, 10];
X.unit = L => (L ? ' 个字' : ' words');
X.VR = {
  you: { n: ['Speaks to “you”.', '对“你”说话。'], no: ['does not speak to “you”', '没有对“你”说话'], ok: (s, L) => (L ? /[你您]/.test(s) : /\byou(r|rs)?\b/i.test(s)) },
  noex: { n: ['No exclamation marks.', '不用感叹号。'], no: ['has an exclamation mark', '用了感叹号'], ok: s => !/[!！]/.test(s) },
  ex: { n: ['Ends with an exclamation mark.', '以感叹号结尾。'], no: ['does not end with an exclamation mark', '没有以感叹号结尾'], ok: s => /[!！]$/.test(s) },
  num: { n: ['Gives a number.', '给出一个数字。'], no: ['gives no number', '没有给出数字'], ok: s => /\d/.test(s) },
  short: { n: [`At most ${X.VSHORT[0]} words.`, `不超过 ${X.VSHORT[1]} 个字。`], no: [`more than ${X.VSHORT[0]} words`, `超过 ${X.VSHORT[1]} 个字`], ok: (s, L) => X.count(s, L) <= X.VSHORT[L] },
  plain: { n: ['No praise words (best, amazing, perfect).', '不用夸赞的词（最好、惊艳、完美）。'], no: ['uses a praise word', '用了夸赞的词'], ok: s => !/best|amazing|perfect|最好|惊艳|完美/i.test(s) }
};
X.VCARD = { sinc: ['you', 'noex'], exci: ['you', 'ex'], comp: ['num', 'noex'], soph: ['short', 'noex'], rugg: ['plain', 'noex'] };
/* what a line breaks on a card: [] when it is in voice */
X.voiceFails = (line, card, L) => { const n = X.count(line, L), out = []; if (n > X.VLIM[L]) out.push('len'); for (const k of card) if (!X.VR[k].ok(line, L)) out.push(k); return out; };
const wrap2 = (s, L) => { const lim = L ? 17 : 36; if (s.length <= lim) return [s]; let cut; if (L) { cut = Math.ceil(s.length / 2); const m = s.slice(4, -3).search(/[，、。！]/); if (m >= 0 && Math.abs(m + 5 - cut) < 7) cut = m + 5; } else { cut = s.lastIndexOf(' ', Math.ceil(s.length / 2) + 4); } return [s.slice(0, cut).trim(), s.slice(cut).trim()]; };

/* ================= 07 · strategy before visuals ================= */
const TR = X.TR, tmark = (i, name, g) => X.mark(X.feat(TR[i]), name, g);
const AUD = [
  { who: ['Mei, 19', '小梅，19 岁'], f: [['a student', '大学生'], ['orders on her phone', '用手机下单'], ['wants it cheap, quick', '想要便宜、快']], t: 1, place: 'phone',
    note: ['Mei orders between classes. The mark has to work as an app tile, shout a little, and look like it costs little.', '小梅在课间下单。标志得能当应用图标，要有点冲劲，还要看上去不贵。'] },
  { who: ['Mr Shen, 61', '沈先生，61 岁'], f: [['a retired engineer', '退休工程师'], ['sits for an hour', '一坐就是一小时'], ['pays for rare leaves', '肯为好茶花钱']], t: 3, place: 'shop',
    note: ['Mr Shen walks in from the street and stays. The mark belongs on a quiet shop sign and has to look worth the price.', '沈先生从街上走进来，一坐就不走。标志要放在一块安静的店招上，还得配得上那个价钱。'] },
  { who: ['Hua, 36', '小华，36 岁'], f: [['a mother of two', '两个孩子的妈妈'], ['comes at weekends', '周末带孩子来'], ['wants it easy, warm', '想要轻松、亲切']], t: 0, place: 'cup',
    note: ['Hua carries the cup out with a child in the other hand. The mark has to feel friendly and be seen from across a park.', '小华一手牵着孩子，一手端着杯子出门。标志要让人觉得亲切，隔着公园也看得见。'] }
];
const NMS = [{ n: 'Best Bread Shop', k: 'desc' }, { n: 'Hearthly', k: 'sugg' }, { n: 'Zuvo', k: 'inv' }, { n: 'Calloway and Daughters', k: 'found' }, { n: 'Anchor', k: 'arb' }, { n: 'Tamsyn', k: 'inv' }];
const NNOTE = [
  ['Descriptive: clear at once, but it only says what is sold. Anyone may use those words, so nobody can own them.', '描述型：一看就懂，可它只说了卖的是什么。这些词谁都能用，所以谁也占不住。'],
  ['Suggestive: it hints at a warm hearth without saying bread. Easy to remember, and possible to own.', '暗示型：它让人想到温暖的炉火，却没有直接说面包。好记，也占得住。'],
  ['Invented: a new word that nobody else has. It means nothing until the brand teaches people what it stands for.', '自造词是专门为品牌创造的新词。顾客第一次看到它时，往往还不知道它代表什么。'],
  ['A founder’s name carries trust, but this one has 20 letters. People shorten long names on their own, and not always kindly.', '创始人的名字让人信任，可是这一个有 20 个字母。名字太长，大家会自己把它叫短，而且未必叫得好听。'],
  ['Arbitrary: a real word that has nothing to do with bread. Easy to say and easy to own, and it needs a story to connect it.', '借用的词：一个和面包毫无关系的现成的词。好念，也占得住，不过得有个故事把它和面包连起来。'],
  ['Spelt differently from Tamsin, the rival next door, but said the same. People who ask for one will be sent to the other.', '写法和隔壁的对手 Tamsin 不一样，读出来却一样。问路的人说的是这一家，被指去的却是那一家。']];
const VP = { sinc: ['We roast your coffee the morning you order it.', '你下单的那天早上，我们才为你烘豆。'], exci: ['Wake up your week with beans roasted today!', '用今天现烘的豆子，叫醒你的一周！'], comp: ['Roasted at 6 am. Shipped by noon. Every order.', '早上 6 点烘焙，中午前发货，每一单都如此。'],
  soph: ['Coffee, roasted this morning.', '今晨烘焙的咖啡。'], rugg: ['Dark roast. Strong cup. No fuss.', '深烘，够劲，不啰嗦。'] };
const PAGES = [
  { sp: tmark(3, 'Morrowleaf', 'leaf'), r: [['To give the city one quiet hour', '给这座城市留出安静的一小时'], ['Mr Shen, 61, who comes to sit, sip and talk', '沈先生，61 岁，来这里坐着、喝茶、聊天'], ['Premium and traditional, 40 from the nearest rival', '高档、传统，离最近的对手 40'],
    ['Sophistication: circle, light weight, serif, black', '精致：圆形、细笔画、高反差衬线、黑色'], ['Morrowleaf: suggestive, 10 letters', 'Morrowleaf：暗示型，10 个字母'], ['At most 6 words. No exclamation marks.', '不超过 10 个字。不用感叹号。']] },
  { sp: tmark(1, 'Pedalo', 'wheel'), r: [['To make a small shop as quick as a big one', '让小店和大公司一样快'], ['Omar, 34, who runs a print shop and hates waiting', '奥马尔，34 岁，开印刷店，最讨厌等'], ['Fast and plain, 31 from the nearest rival', '快、朴素，离最近的对手 31'],
    ['Excitement: hexagon, heavy weight, geometric sans, red', '兴奋：六边形、粗笔画、几何无衬线、红色'], ['Pedalo: suggestive, 6 letters', 'Pedalo：暗示型，6 个字母'], ['Up to 12 words, speaks to you, ends with “!”', '不超过 20 个字，对“你”说话，以感叹号结尾']] },
  { sp: tmark(2, 'Halden', 'peak'), r: [['To make saving simple for people who work', '让上班的人轻松存下钱'], ['Ines, 27, paid monthly, saving for a flat', '伊内丝，27 岁，领月薪，正在攒钱买房'], ['Cheap and modern, 28 from the nearest rival', '便宜、新潮，离最近的对手 28'],
    ['Competence: square, medium weight, plain sans, blue', '能干：方形、中等笔画、朴素无衬线、蓝色'], ['Halden: a founder’s name, 6 letters', 'Halden：创始人的名字，6 个字母'], ['Up to 12 words, gives a number, no “!”', '不超过 20 个字，给出一个数字，不用感叹号']] }
];
const PLAB = [['purpose', '目的'], ['audience', '受众'], ['position', '定位'], ['personality', '个性'], ['name', '名字'], ['voice', '语气']];
const RED = '#C4161C', sq = (x, y, s) => K.rect(x, y, s, s, RED) + [0, 1, 2, 3].map(i => K.rect(x + s * (.16 + (i % 2) * .38), y + s * (.2 + Math.floor(i / 2) * .34), s * .3, s * .2, '#FFFFFF')).join('');
/* the four rows of a "what the proofs ask" plate */
const lookRows = (L, rows) => K.svg(360, 240, rows.map(([ic, h, a, b], i) => { const y = 8 + i * 57; return K.rect(8, y, 344, 51, i % 2 ? K.PAPER : K.SOFT, { r: 4 }) + ic(14, y + 5) + K.t(66, y + 19, h[L], { f: 'sans', sz: 12.5, c: INK, w: 700 }) + K.t(66, y + 33, a[L], { sz: 9.5 }) + K.t(66, y + 45, b[L], { sz: 9.5 }); }).join(''));
X.lookRows = lookRows;

LZ.add({ id: 'strategy', plates: [
  { id: 'brand', k: 'idea', h: ['A brand is not a logo', '品牌不是标志'],
    p: [['Brand is an old English word for a burning piece of wood. By the 1500s it also meant the mark burnt with a hot iron into cattle and casks, to show whose they were. In the 1800s it came to mean goods sold under one name.', '英语里的 brand 最早指一块燃烧的木头。到了 16 世纪，人们用烧红的铁在牲畜身上或木桶上烙个记号，表明牲畜或木桶归谁所有。这种烙印也叫 brand。到了 19 世纪，这个词又可以指用同一个名字出售的一系列商品。'],
      ['Today a brand is what people expect when they meet the name: how the tea will taste, what it will cost, how they will be spoken to. The logo is the sign for that expectation. It is not the expectation itself.', '朋友约你去一家熟悉的茶馆，还没进门，你大概就知道那里的茶好不好喝、一壶多少钱、店员会怎样招呼你。提起店名就能想到这些，这家茶馆在你心里就有了自己的品牌形象。'],
      ['Switch the logo off. The awning, the cup and the bag still say whose they are. That is the brand at work, and building it is what this half of the manual is about.', '试着把标志藏起来。只看雨篷、杯子和布袋，你还能认出这家茶馆吗？接下来，我们就来看看，除了标志，还有哪些细节能让顾客记住一家店。']],
    ctl: [{ id: 'hide', k: 't', n: ['Hide the logo', '把标志藏起来'], v: 0 }],
    fig: (L, s) => { const sp = B.leaf, G = sp.c, w = 176, h = w * .72, exp = [['a quiet hour', '安静的一小时'], ['fair prices', '公道的价钱'], ['good leaves', '好茶叶']];
      return K.svg(360, 240, K.cap(180, 18, s.hide ? (L ? '没有标志，你还是认得这家店' : 'no logo, and you still know the shop') : (L ? '标志只是品牌的一部分' : 'the logo is one part of the brand'), { a: 'middle', c: K.MAG })
        + K.shop(sp, 14, 30, w) + K.cup(sp, 206, 50, 92) + K.tote(sp, 282, 52, 88, { mono: G }) + K.rect(282 + 70.4 * .06, 52 + 88 * .86, 70.4 * .88, 5, G)
        + (s.hide ? K.rect(14 + w * .04 + 1.5, 30 + h * .08 + 1.5, w * .92 - 3, h * .2 - 3, '#FFFFFF') + K.rect(14 + w * .73, 30 + h * .49, w * .1, w * .1, G) + K.rect(206 + 32.2 - 92 * .14, 50 + 92 * .43, 92 * .28, 92 * .28, G) + K.rect(282 + 35.2 - 88 * .19, 52 + 88 * .43, 88 * .38, 88 * .38, '#EFE6D5') : '')
        + K.rect(14, 172, 332, 58, K.SOFT, { r: 4 }) + K.cap(24, 188, L ? '人们期待的是' : 'what people expect', { c: K.MAG }) + exp.map((e, i) => K.rect(24 + i * 106, 198, 98, 24, '#FFFFFF', { s: K.LINE, r: 12 }) + K.t(73 + i * 106, 214, e[L], { a: 'middle', f: 'sans', sz: 11, c: INK, w: 600 })).join('')); } },
  { id: 'first', k: 'why', h: ['Decide who it is for before you draw', '设计标志前，先想想顾客是谁'],
    p: [['A strategy answers a few plain questions before any drawing starts. Why does this business exist, apart from making money? Who exactly is it for? What does it promise them?', '假如你要开一家茶馆，先想清楚三个问题。你为什么想开这家店？最希望哪些人来喝茶？他们来了以后，能在这里享受到什么？'],
      ['Everyone is not an answer. Pick one person, give her a name and an age, and say where she meets the brand. A real customer will be close enough to her.', '如果你想的是“谁都可以来”，不妨先想象一位常客。她叫什么名字，多大年纪，平时在哪里看到这家店的招牌？'],
      ['Press the three customers. The same tea house needs a different mark, colour and place for each. Without the strategy nobody can say which drawing is right, and the meeting turns into a quarrel about taste.', '依次点选三类顾客，看看茶馆的标志、配色和展示位置有什么变化。想想看，一家想吸引大学生的茶馆，怎样设计才会让他们愿意进来坐坐？']],
    ctl: [{ id: 'a', k: 's', o: [['Students', '大学生'], ['Tea lovers', '老茶客'], ['Families', '一家人']], v: 0, n: ['Customer', '顾客'] }],
    fig: (L, s) => { const a = AUD[s.a], sp = tmark(a.t, 'Morrowleaf', 'leaf');
      return K.svg(360, 240, H.panel(8, 8, 140, 224, L ? '顾客' : 'the customer') + H.person(78, 34, 84, TR[a.t].c) + K.t(78, 142, a.who[L], { a: 'middle', f: 'sans', sz: 13, c: INK, w: 700 }) + a.f.map((f, i) => K.t(78, 162 + i * 18, f[L], { a: 'middle', sz: 9.5 })).join('')
        + K.cap(256, 22, L ? '推荐的标志' : 'the mark for this customer', { a: 'middle', c: K.MAG }) + fit(sp, 256, 56, 184, 42)
        + (a.place === 'phone' ? K.phone(sp, 222, 92, 138) : a.place === 'shop' ? K.shop(sp, 168, 98, 176) : K.cup(sp, 211, 92, 132))); },
    note: (L, s) => AUD[s.a].note[L] },
  { id: 'map', k: 'how', h: ['Find a gap that has customers in it', '怎样找到适合茶馆的市场定位？'],
    p: [['A positioning map has two axes that buyers care about, such as price and style. Every rival is a dot. The map in this game is 100 wide and 100 high.', '顾客选茶馆时，可能既在意价格，也在意装修风格。把价格和风格分别标在横轴和纵轴上，再给每家茶馆标一个点，就能看出哪些店比较相似。这就是定位图。游戏中两条轴的刻度都是从 0 到 100。'],
      [`A brand needs room. The rule here is a distance of at least ${T.pos} from the nearest rival, measured straight across the map. The dashed ring around your dot shows that distance. Closer than that, buyers cannot tell the two apart.`, `图上两个点靠得越近，表示两家店的定位越相似。本题要求你的店与最近的竞争对手至少相距 ${T.pos} 个单位。看看虚线圈里有没有别家的店，就知道距离够不够了。`],
      ['Room alone is not enough. The empty spot must be where your audience is: a gap with no customers in it is only a gap. Studios draw this map in the first week of a job, with the real rivals on it. Move the sliders until both lines turn green.', '还得看看你想吸引的顾客喜欢什么。比如小梅想找一家价格实惠、风格新潮的茶馆。就算附近没有别家高档茶馆，她也未必愿意多花钱。拖动滑块，试着让两行提示都变绿。']],
    ctl: [{ id: 'x', k: 'r', min: 0, max: 100, step: 1, v: 62, n: ['Price', '价格'] }, { id: 'y', k: 'r', min: 0, max: 100, step: 1, v: 66, n: ['Style', '风格'] }],
    fig: (L, s) => X.mapFig(L, MAPDEMO(s)),
    note: (L, s) => { const k = X.mapFacts(MAPDEMO(s)); return k.far && k.inz ? (L ? `离你最近的是 ${k.near.n}，两家相距 ${k.d} 个单位。你的茶馆既有自己的特色，也符合小梅的喜好。` : `It stands ${k.d} from ${k.near.n}, the nearest rival, and inside Mei’s corner. This position holds.`)
      : !k.far ? (L ? `你的茶馆和 ${k.near.n} 只相距 ${k.d} 个单位，低于本题要求的 ${T.pos} 个单位。两家店的定位太相似了。` : `Only ${k.d} from ${k.near.n}, under ${T.pos}. Buyers cannot tell the two apart.`) : (L ? `你的茶馆和其他店已经有了明显区别，但小梅想找的是一家价格实惠、风格新潮的茶馆。` : 'Far enough from every rival, but Mei is not here. She wants it cheap and modern.'); } },
  { id: 'person', k: 'how', h: ['Five personalities, one table', '怎样用图形和颜色表现品牌个性？'],
    p: [['In 1997 the researcher Jennifer Aaker asked people to describe brands as if they were persons. Five groups of traits came out: sincerity, excitement, competence, sophistication and ruggedness.', '1997 年，研究者珍妮弗·阿克请人们把品牌当成人来形容。结果归成了五组特质：真诚、兴奋、能干、精致和粗犷。'],
      ['A strategy picks one of them to lead. The designer then needs a way to turn a word into a drawing. This table is the one the game uses: each trait sets the shape, the weight, the typeface and the colour.', '如果希望顾客觉得一个品牌很粗犷，标志的线条该粗些还是细些？选哪种字体和颜色更合适？选一种品牌个性，看看表里推荐的外形、线条粗细、字体和配色。'],
      ['The five traits are Aaker’s. The table is a studio rule of thumb, not a law of nature. Its use is that it can be checked: a logo for a rugged brand that is thin, round and pale has missed its brief, and you can say exactly where.', '阿克提出了这五种品牌个性。表里的设计建议是游戏为练习整理的，实际设计时可以灵活运用。比如，你想表现粗犷，画出来的标志却线条纤细、边角圆润、颜色很淡，就可以从这几处着手调整。']],
    ctl: [{ id: 't', k: 's', o: TR.map(t => t.n), v: 0, n: ['Personality', '个性'] }],
    fig: (L, s) => { const sp = tmark(s.t, 'Wrenfield', 'bird'), cx = [136, 192, 248, 304];
      return K.svg(360, 240, fit(sp, 180, 36, 250, 52) + X.FEATN.map((h, i) => K.cap(cx[i], 86, h[L], { a: 'middle', sz: 8.5 })).join('')
        + TR.map((r, j) => { const y = 92 + j * 29, on = j === s.t, c = on ? INK : '#8A9099'; return K.rect(8, y, 344, 27, on ? K.SOFT : K.PAPER, { r: 3 }) + (on ? K.rect(8, y, 4, 27, K.MAG) : '') + K.t(20, y + 17.5, r.n[L], { f: 'sans', sz: 11, c: on ? INK : K.MUT, w: on ? 700 : 500 })
          + `<path d="${MK.BOXD[r.box]}" transform="translate(${cx[0] - 10} ${y + 3.5}) scale(.2)" fill="${c}"/>` + K.line(cx[1] - 14, y + 13.5, cx[1] + 14, y + 13.5, c, r.wt <= 300 ? 1.5 : r.wt <= 600 ? 4 : 8)
          + tx(cx[2], y + 19, 'Aa', F(r.font), 16, { w: r.wt, a: 'middle', c }) + K.circ(cx[3], y + 13.5, 9, r.c, { op: on ? 1 : .5 }); }).join('')); },
    note: (L, s) => { const t = TR[s.t]; return L ? `${t.n[1]}（${t.adj[1]}）：${X.row(t, 1)}。` : `${t.n[0]} (${t.adj[0]}): ${X.row(t, 0)}.`; } },
  { id: 'name', k: 'how', h: ['Five kinds of name, three tests', '怎样给品牌起个好记的名字？'],
    p: [['Names come in five kinds. A descriptive name says what is sold. A suggestive name hints at it. An invented name is a new word. A founder’s name is a person. An arbitrary name is a real word borrowed from somewhere else.', '拿面包店来说，叫“全麦面包坊”，顾客一看就知道店里卖什么，这是描述型。叫“麦香”，让人联想到刚出炉的面包，这是暗示型。你还可以自己造一个新词，用创始人的名字，或者借用“松鼠”这样的现成词。'],
      [`This game marks a name by three tests. It has at most ${T.long} letters, so that it fits a sign and a web address. Said aloud, it does not sound like a rival. And it is more than a description of the goods, because words that anyone may use cannot be owned.`, `本题对英文店名有三个要求。名字最多只能有 ${T.long} 个字母，方便用在招牌和网址上。读起来要和附近的店名有区别。还要有自己的特色，光叫“面包店”，顾客很难说清指的是哪一家。`],
      ['A new bakery is choosing a name. The rival next door is called Tamsin. Press each candidate and read the three lines under the sign.', '一家新开的面包店正在挑名字。隔壁的对手叫 Tamsin。逐个点一下候选的名字，看招牌下面的三行。']],
    ctl: [{ id: 'n', k: 's', o: NMS.map(x => [x.n, x.n]), v: 0, n: ['Name', '名字'] }],
    fig: (L, s) => { const m = NMS[s.n], len = X.letters(m.n), clash = C.soundsLike(m.n, 'Tamsin'), rows = [[len <= T.long, L ? `字母：${len} 个（最多 ${T.long} 个）` : `letters: ${len} (at most ${T.long})`], [!clash, L ? `读出来：和 Tamsin ${clash ? '一样' : '不一样'}` : `said aloud: ${clash ? 'the same as' : 'different from'} Tamsin`],
        [m.k !== 'desc', (m.k === 'desc' ? '' : (L ? '类型：' : 'kind: ')) + X.KN[m.k][L] + (m.k === 'desc' ? (L ? '：只说了卖的是什么' : ': only says what is sold') : '')]];
      return K.svg(360, 240, K.rect(20, 14, 320, 4, INK) + K.line(60, 18, 60, 30, INK, 1.5) + K.line(300, 18, 300, 30, INK, 1.5) + X.sign(m.n, 30, 30, 300, 64, '#7A3E12')
        + K.cap(180, 116, L ? '隔壁的对手：Tamsin' : 'the rival next door: Tamsin', { a: 'middle' }) + rows.map(([ok, t], i) => K.rect(30, 128 + i * 34, 300, 28, K.SOFT, { r: 4 }) + K.badge(46, 142 + i * 34, ok, 8) + K.t(62, 146 + i * 34, t, { sz: 10.5, c: ok ? INK : K.NO, w: 600 })).join('')); },
    note: (L, s) => NNOTE[s.n][L] },
  { id: 'voice', k: 'how', h: ['A voice you can check', '同一句话，换个品牌会怎么说？'],
    p: [['A brand also has a voice: the way it writes a sign, a label or a message. The voice follows the personality, just as the shapes do.', '咖啡店要告诉顾客，今天有新烘好的咖啡豆。店员会像老朋友一样招呼你，还是会仔细介绍咖啡豆的风味？这些措辞上的差别，就是品牌语气。'],
      [`Studios write the voice down as rules that can be checked. In this game every brand has a voice card with three rules. The first is always the same: a line has at most ${T.voice} words, because signs and screens are read in passing.`, `顾客经过招牌时，往往只来得及看一眼。所以游戏里每张语气卡的第一条要求都一样，每句话最多 20 个汉字，英文最多 ${T.voice} 个词。计算中文字数时，数字算一个字，标点不计。`],
      ['The other two rules come from the personality. Press each one to hear the same coffee roaster say the same thing five ways. In real guidelines this page is often titled: we say, we never say.', '另外两条要求取决于品牌个性。依次点选五种个性，看看同一家咖啡烘焙店说起同一件事时，分别用了哪些词，语气又有什么不同。']],
    ctl: [{ id: 't', k: 's', o: TR.map(t => t.n), v: 0, n: ['Personality', '个性'] }],
    fig: (L, s) => { const t = TR[s.t], line = VP[t.id][L], card = X.VCARD[t.id], n = X.count(line, L), ls = wrap2(line, L), rows = [[n <= X.VLIM[L], L ? `不超过 ${X.VLIM[1]} 个字：这一句 ${n} 个字` : `At most ${X.VLIM[0]} words: this line has ${n}`], ...card.map(k => [X.VR[k].ok(line, L), X.VR[k].n[L]])];
      return K.svg(360, 240, fit(tmark(s.t, 'Dovetail', 'flame'), 180, 24, 170, 30) + K.path('M150 104L164 120L178 104Z', '#FFFFFF', {}) + K.rect(20, 46, 320, 60, '#FFFFFF', { s: INK, sw: 1.5, r: 12 }) + K.path('M150 105.200L164 120L178 105.200', '', { s: INK, sw: 1.5, fill: '#FFFFFF' }) + K.rect(152, 103, 24, 3, '#FFFFFF')
        + ls.map((x, i) => K.t(180, (ls.length === 1 ? 81 : 71) + i * 19, x, { a: 'middle', f: 'sans', sz: 14, c: INK, w: 600 })).join('')
        + K.rect(20, 128, 320, 104, K.SOFT, { r: 4 }) + K.cap(32, 146, (L ? '语气卡 · ' : 'voice card · ') + t.n[L], { c: K.MAG }) + rows.map(([ok, x], i) => K.badge(40, 164 + i * 24, ok, 8) + K.t(56, 168 + i * 24, x, { sz: 10.5, c: INK, w: 600 })).join('')); } },
  { id: 'page', k: 'how', h: ['The strategy fits on one page', '用一页纸写清品牌策略'],
    p: [['Everything in this lesson fits on one page. Studios call it the brief or the brand platform. The client signs it before any sketch is made.', '画草图之前，设计师可以先把这一课讨论的问题整理成一页需求书，和客户逐项确认。'],
      ['Six lines: why the business exists, who it is for, where it stands among rivals, how it behaves, what it is called and how it speaks.', '这页纸要说清六件事。为什么要做这个品牌？顾客是谁？和同类品牌相比，它有什么特别之处？它给人什么印象？叫什么名字？用什么语气和顾客说话？'],
      ['From here on every design choice can be checked against the page. That is the reason strategy comes first: it turns arguments about taste into questions that have answers.', '假如你和客户各喜欢一款标志，可以翻回这一页，看看哪一款更能吸引你们想要的顾客，哪一款更符合品牌个性。这样，双方就有了共同的判断依据。']],
    ctl: [{ id: 'b', k: 's', o: [['Tea house', '茶馆'], ['Bike courier', '自行车快递'], ['Savings bank', '储蓄银行']], v: 0, n: ['Brand', '品牌'] }],
    fig: (L, s) => { const p = PAGES[s.b];
      return K.svg(360, 240, K.rect(14, 10, 332, 222, '#FFFFFF', { s: K.LINE }) + K.crop(14, 10, 332, 222, 6, 2) + K.cap(28, 30, L ? '品牌策略 · 一页' : 'brand strategy · one page') + fit(p.sp, 292, 27, 92, 22) + K.line(28, 38, 332, 38, INK, 1)
        + PLAB.map((n, i) => K.cap(28, 54 + i * 30, n[L], { c: K.MAG, sz: 8.5 }) + K.t(28, 68 + i * 30, p.r[i][L], { f: 'sans', sz: 11, c: INK, w: 500 })).join('')); } },
  { id: 'uniqlo', k: 'real', h: ['One plan for the logo, the shop and the launch', '标志、店面和开业，出自同一份计划'],
    p: [['In 2006 the Japanese clothing chain Uniqlo set out to become a world brand. It asked the designer Kashiwa Sato to direct the whole plan. Sato had left the agency Hakuhodo and founded his own studio, Samurai, in 2000.', '2006 年，日本服装连锁店优衣库决心成为世界品牌，请设计师佐藤可士和来统管整个计划。佐藤在 2000 年离开广告公司博报堂，创办了自己的工作室 Samurai。'],
      ['He did not start with a logo. The plan covered how the brand would present itself to the world, beginning with a global flagship shop in SoHo, New York, which opened in November 2006. The logo came with it, in two scripts: Japanese katakana and Latin letters.', '佐藤要考虑的是，世界各地的顾客走进优衣库时，会对这个品牌留下怎样的印象。2006 年 11 月，优衣库在纽约苏豪区开了全球旗舰店。随这项计划一起亮相的新标志有两个版本，一个用日文片假名，另一个用拉丁字母。'],
      ['The idea to keep: the mark, the shop and the launch were decided together, from one strategy. That is why they look like one thing.', '值得记住的想法：标志、店面和开业是从同一份策略里一起定下来的。所以它们看起来是一回事。']],
    src: REAL.use('uniqlo_kana', 'uniqlo_latin') ? REAL.src('uniqlo_kana', 'uniqlo_latin') : ['After Kashiwa Sato, the Uniqlo logo in two scripts, 2006. A study of the idea drawn by the game, not the trademark.', '仿佐藤可士和，优衣库的双文字标志，2006 年。这是游戏为说明这个想法而画的示意图，不是商标本身。'],
    fig: L => REAL.use('uniqlo_kana', 'uniqlo_latin') ? K.svg(360, 240, K.rect(18, 40, 50, 66, '#FFFFFF', { s: INK, sw: 1.2, r: 2 }) + K.textRows(26, 52, 34, 5, K.LINE, 10, 3) + K.cap(43, 124, L ? '一份计划' : 'one plan', { a: 'middle' }) + arrow(76, 73, 100)
      + rfit('uniqlo_kana', 132, 72, 44) + rfit('uniqlo_latin', 182, 72, 44) + K.cap(132, 110, L ? '片假名' : 'katakana', { a: 'middle', sz: 8.5 }) + K.cap(183, 110, L ? '拉丁字母' : 'latin', { a: 'middle', sz: 8.5 }) + arrow(212, 73, 236)
      + K.rect(246, 28, 100, 88, '#E3E6EA', { s: INK, sw: 1.2 }) + rfit('uniqlo_kana', 269, 47, 22) + rfit('uniqlo_latin', 295, 47, 22) + K.rect(256, 68, 80, 48, '#DCEAF2', { s: INK, sw: 1 }) + K.line(296, 68, 296, 116, INK, 1) + K.cap(296, 130, L ? '纽约，2006' : 'new york, 2006', { a: 'middle', sz: 8.5 })
      + K.path('M50 166V156a13 13 0 0 1 26 0V166', '', { s: INK, sw: 1.5 }) + K.rect(38, 164, 50, 50, '#FFFFFF', { s: INK, sw: 1.2 }) + rfit('uniqlo_kana', 52, 190, 20) + rfit('uniqlo_latin', 74, 190, 20)
      + K.rect(124, 150, 50, 64, '#FFFFFF', { s: INK, sw: 1.2 }) + rfit('uniqlo_kana', 139.5, 165.5, 16) + rfit('uniqlo_latin', 158.5, 165.5, 16) + K.textRows(131, 184, 36, 3, K.LINE, 9, 3)
      + K.rect(210, 150, 36, 64, INK, { r: 6 }) + K.rect(213, 155, 30, 54, '#F4F5F7', { r: 3 }) + rfit('uniqlo_kana', 221, 181, 13) + rfit('uniqlo_latin', 235, 181, 13)
      + K.t(258, 176, L ? '同一个方块，' : 'the same square', { sz: 9.5, c: K.MAG, w: 700 }) + K.t(258, 191, L ? '到处都是' : 'on everything', { sz: 9.5, c: K.MAG, w: 700 })
      + K.cap(180, 234, L ? '佐藤可士和，2006' : 'Kashiwa Sato, 2006', { a: 'middle', c: K.MAG }))
    : K.svg(360, 240, K.rect(18, 40, 50, 66, '#FFFFFF', { s: INK, sw: 1.2, r: 2 }) + K.textRows(26, 52, 34, 5, K.LINE, 10, 3) + K.cap(43, 124, L ? '一份计划' : 'one plan', { a: 'middle' }) + arrow(76, 73, 100)
      + sq(110, 50, 44) + sq(160, 50, 44) + K.cap(132, 110, L ? '片假名' : 'katakana', { a: 'middle', sz: 8.5 }) + K.cap(183, 110, L ? '拉丁字母' : 'latin', { a: 'middle', sz: 8.5 }) + arrow(212, 73, 236)
      + K.rect(246, 28, 100, 88, '#E3E6EA', { s: INK, sw: 1.2 }) + sq(258, 36, 22) + sq(284, 36, 22) + K.rect(256, 68, 80, 48, '#DCEAF2', { s: INK, sw: 1 }) + K.line(296, 68, 296, 116, INK, 1) + K.cap(296, 130, L ? '纽约，2006' : 'new york, 2006', { a: 'middle', sz: 8.5 })
      + K.path('M50 166V156a13 13 0 0 1 26 0V166', '', { s: INK, sw: 1.5 }) + K.rect(38, 164, 50, 50, '#FFFFFF', { s: INK, sw: 1.2 }) + sq(52, 178, 22)
      + K.rect(124, 150, 50, 64, '#FFFFFF', { s: INK, sw: 1.2 }) + sq(131, 157, 16) + K.textRows(131, 184, 36, 3, K.LINE, 9, 3)
      + K.rect(210, 150, 36, 64, INK, { r: 6 }) + K.rect(213, 155, 30, 54, '#F4F5F7', { r: 3 }) + sq(219, 172, 18)
      + K.t(258, 176, L ? '同一个方块，' : 'the same square', { sz: 9.5, c: K.MAG, w: 700 }) + K.t(258, 191, L ? '到处都是' : 'on everything', { sz: 9.5, c: K.MAG, w: 700 })
      + K.cap(180, 234, L ? '仿佐藤可士和，2006' : 'after Kashiwa Sato, 2006', { a: 'middle', c: K.MAG })) },
  { id: 'muji', k: 'real', h: ['A brand built on having no brand', '一个靠“没有牌子”建起来的品牌'],
    p: [['In December 1980 the Japanese supermarket Seiyu launched its own range of plain goods. It was called Mujirushi Ryohin, which means no brand, quality goods. The art director was Ikko Tanaka.', '1980 年 12 月，日本的西友超市推出了自己的一系列朴素商品，取名“无印良品”，意思是没有牌子的好东西。艺术指导是田中一光。'],
      ['On the map this was the empty corner: no loud logo, plain packs, the product named in a few words. Kenya Hara took over from Tanaka in 2001 to 2002 and kept the same position. His 2003 campaign showed a wide, empty horizon, and emptiness is a central idea of his book White.', '放在定位图上看，无印良品选了当时少有品牌涉足的位置。包装朴素，标志不抢眼，寥寥几个字就把商品说清楚。2001 至 2002 年间，原研哉接替田中一光，延续了这种定位。2003 年，他设计的广告只展现一条空旷的地平线。“空”也是他在《白》一书里反复探讨的主题。'],
      ['The idea to keep: having no brand was itself a strategy, chosen on purpose and held for more than forty years. Even plain is a position.', '值得记住的想法：“没有牌子”本身就是一种策略，是有意选的，而且守了四十多年。朴素也是一种定位。']],
    src: REAL.use('muji', 'muji_latin') ? (m => [m[0] + ' The packs and the poster are studies drawn by the game after Ikko Tanaka and Kenya Hara (the Horizon campaign of 2003), not the originals.', m[1] + '包装和海报是游戏仿田中一光和原研哉（2003 年的“地平线”广告）画的示意图，不是原作。'])(REAL.src('muji'))
      : ['After Ikko Tanaka and Kenya Hara, Muji packaging and the Horizon campaign of 2003. A study of the idea drawn by the game, not the originals.', '仿田中一光和原研哉，无印良品的包装和 2003 年的“地平线”广告。这是游戏为说明这个想法而画的示意图，不是原作。'],
    fig: L => { const real = REAL.use('muji', 'muji_latin'), kraft = '#D9C7A3', lab = '#7A1F1F', star = (cx, cy, r, c) => K.path('M' + Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 2 * Math.PI, q = i % 2 ? r * .62 : r; return f1(cx + q * Math.cos(a)) + ' ' + f1(cy + q * Math.sin(a)); }).join('L') + 'Z', c);
      return K.svg(360, 240, K.rect(20, 46, 42, 62, '#E6007E') + star(41, 70, 15, '#FFD400') + K.rect(68, 38, 46, 70, '#FFD400') + K.rect(68, 60, 46, 18, '#C4161C') + K.circ(91, 92, 8, '#0092C7') + K.rect(120, 50, 42, 58, '#0092C7') + star(141, 76, 16, '#FFFFFF') + K.rect(126, 94, 30, 6, '#FFD400')
        + K.line(12, 108, 172, 108, INK, 1.5) + K.cap(92, 124, L ? '吵闹的对手' : 'loud rivals', { a: 'middle' })
        + [[22, 152, 40, 54], [70, 144, 44, 62], [122, 156, 38, 50]].map(([x, y, w, h]) => K.rect(x, y, w, h, kraft, { s: '#B8A47C' }) + (real ? REAL.m('muji_latin', x + 6, y + 8.5, 7) : K.rect(x + 6, y + 10, w * .5, 5, lab)) + K.rect(x + 6, y + 20, w - 12, 2.5, '#8C7A55') + K.rect(x + 6, y + 26, w * .5, 2.5, '#8C7A55')).join('')
        + K.line(12, 206, 172, 206, INK, 1.5) + K.cap(92, 222, L ? '没有牌子的好东西' : 'no brand, quality goods', { a: 'middle', c: K.MAG })
        + K.rect(196, 20, 150, 186, '#EEF0F2', { s: K.LINE }) + K.rect(196.5, 124, 149, 81.5, '#D8D2C4') + K.line(196, 124, 346, 124, '#9AA0A6', 1) + K.rect(268, 115, 2, 9, INK) + K.circ(269, 113, 1.6, INK) + (real ? REAL.m('muji', 338 - REAL.w('muji', 12), 185, 12) : K.rect(320, 192, 18, 5, lab))
        + K.cap(271, 222, L ? '“地平线”，2003' : 'horizon campaign, 2003', { a: 'middle' })); } },
  { id: 'rabbit', k: 'real', h: ['A white rabbit from the Song dynasty', '宋代的一只白兔'],
    p: [['The National Museum of China keeps a small bronze printing plate, 13.2 by 12.4 centimetres, from the Northern Song dynasty (960 to 1127). It printed the advertisement of the Liu family fine needle shop in Jinan. It is described as the earliest known advertisement with a trademark.', '中国国家博物馆收藏着一块小小的青铜印版，13.2 厘米乘 12.4 厘米，是北宋（960 至 1127 年）的东西。它用来印济南刘家功夫针铺的广告，被称作已知最早的带商标的广告。'],
      ['The plate already has what this sheet teaches. A name: the Liu family needle shop. A mark: a white rabbit. And lines of text around them, speaking to the buyer.', '仔细看看这块印版。上面既有店名“刘家针铺”，又有方便买主辨认的白兔图案。白兔周围还印着几行字，向买主介绍自家的针。今天我们给店铺起名、设计标志、写广告，做的也是这几件事。'],
      ['Old names that survive work the same way. Tongrentang, the medicine house, was founded by Yue Xianyang in 1669 and still trades under that name. A name, a mark and a promise kept for a long time: that is a brand, with or without the word.', '北京的老字号同仁堂也是个例子。乐显扬在 1669 年创办这家药铺，店名一直沿用至今。几代人认准同一块招牌，信赖店家长期兑现的承诺。即使当时没人把这叫作品牌，它也已经起到了品牌的作用。']],
    src: REAL.use('rabbit') ? ['Bronze printing plate of the Jinan Liu family fine needle shop, Northern Song dynasty, National Museum of China. Redrawn in code by this game for teaching: the layout and the wording follow the plate, the rabbit is drawn freely.', '济南刘家功夫针铺铜版，北宋，中国国家博物馆藏。本游戏为教学用代码重画：版式和文字依照铜版，兔子是自由画的。']
      : ['After the bronze printing plate of the Jinan Liu family fine needle shop, Northern Song dynasty, National Museum of China. A study drawn by the game, not a copy of the plate.', '仿济南刘家功夫针铺铜版，北宋，中国国家博物馆藏。这是游戏画的示意图，不是铜版的复制品。'],
    fig: L => { const br = '#B08D57', dk = '#6B4F2A', md = '#8C6A3A', ev = [[46, L ? '960 至 1127 年' : '960 to 1127', L ? '北宋：白兔铜版' : 'Northern Song:', L ? '' : 'the rabbit plate'], [118, '1669', L ? '同仁堂创立' : 'Tongrentang', L ? '' : 'is founded'], [190, L ? '今天' : 'today', L ? '名字还在用' : 'the name', L ? '' : 'is still in use']];
      return K.svg(360, 240, (REAL.use('rabbit') ? REAL.m('rabbit', 30, 22, 159) : K.rect(30, 22, 149, 159, br, { s: dk, sw: 2 }) + K.rect(37, 29, 135, 22, md) + K.t(104.5, 44.5, L ? '济南刘家功夫针铺' : 'LIU FAMILY NEEDLE SHOP', { a: 'middle', f: 'sans', sz: L ? 12 : 9, c: '#FFFFFF', w: 700 })
        + K.rect(74, 58, 61, 60, '#C9A870', { s: dk }) + `<ellipse cx="103" cy="100" rx="17" ry="10.500" fill="#FFFFFF"/>` + K.circ(119, 88, 7.5, '#FFFFFF') + `<ellipse cx="116" cy="74" rx="2.800" ry="8.500" fill="#FFFFFF" transform="rotate(-12 116 74)"/><ellipse cx="123" cy="75" rx="2.800" ry="8.500" fill="#FFFFFF" transform="rotate(14 123 75)"/>` + K.circ(86, 98, 3.5, '#FFFFFF') + K.circ(121.5, 87, 1.1, dk)
        + [44, 56, 147, 159].map(x => K.rect(x, 60, 5, 56, md)).join('') + [0, 1, 2, 3, 4, 5, 6].map(i => K.rect(44 + i * 19.5, 128, 5, 44, md)).join(''))
        + K.dim(30, 194, 179, 194, '12.4 cm', { side: 'b' }) + K.dim(190, 22, 190, 181, '13.2 cm')
        + K.line(256, 40, 256, 196, K.LINE, 2) + ev.map(([y, a, b, c]) => K.circ(256, y, 5, K.MAG) + K.t(268, y - 2, a, { f: 'sans', sz: 12, c: INK, w: 700 }) + K.t(268, y + 12, b, { sz: 9 }) + (c ? K.t(268, y + 24, c, { sz: 9 }) : '')).join('')
        + K.cap(104, 228, L ? '名字 · 记号 · 说给买主的话' : 'a name · a mark · a promise', { a: 'middle', c: K.MAG })); } },
  { id: 'fault', k: 'fault', h: ['Three ways to skip the strategy', '跳过策略的三种做法'],
    p: [['For everyone. With no one person in mind, every choice is as good as any other, and the result is grey. A brand for everyone is remembered by no one.', '给所有人。心里没有一个具体的人，每个选择就都无所谓好坏，结果是灰扑扑的一片。给所有人的品牌，没有人记得住。'],
      [`Me too. The new brand stands a few steps from the leader, in the same colour and the same tone. On the map the distance is 6, far under ${T.pos}, and buyers take it for a copy.`, `新品牌和行业里最知名的品牌用了相同的颜色，连说话的语气都很像。两者在定位图上只相距 6 个单位，远低于本题要求的 ${T.pos} 个单位。难怪顾客会把它当成仿品。`],
      ['Only a description. Three shops in one street are all called some kind of good tea shop. The name tells you what they sell and nothing about which one you are in.', '一条街上有三家店，都叫“某某好茶铺”。这样的名字说清了店里卖什么，却很难让人记住自己光顾的是哪一家。']],
    fig: L => { const pan = (x, cap, body) => K.rect(x, 8, 108, 190, K.SOFT, { r: 4 }) + body + K.badge(x + 94, 22, false, 9) + K.cap(x + 54, 216, cap, { a: 'middle', c: INK });
      let crowd = ''; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) crowd += H.person(27 + c * 23, 36 + r * 38, 30, '#A9AEB6');
      const names = L ? ['好茶铺', '好茶店', '好茶馆'] : ['BEST TEA', 'GOOD TEA', 'FINE TEA'];
      return K.svg(360, 240, pan(8, L ? '给所有人' : 'for everyone', crowd)
        + pan(126, L ? '跟风' : 'me too', K.rect(136, 46, 88, 88, '#FFFFFF', { s: INK }) + K.grid(136, 46, 88, 88, 22, { c: K.LINE, op: 1 }) + K.circ(176, 92, 22, 'none', { s: K.NO, dash: '3 3' }) + K.circ(181, 89, 5, K.MUT) + K.circ(176, 92, 6, K.MAG, { s: '#FFFFFF', sw: 1.5 }) + K.t(180, 158, (L ? '距离 6' : 'distance 6'), { a: 'middle', sz: 11, c: K.NO, w: 700 }) + K.t(180, 174, L ? `需要 ${T.pos}` : `needs ${T.pos}`, { a: 'middle', sz: 9.5 }))
        + pan(244, L ? '只有描述' : 'only describes', names.map((n, i) => K.rect(256, 40 + i * 50, 84, 36, '#FFFFFF', { s: INK, sw: 1.2, r: 2 }) + K.t(298, 63 + i * 50, n, { a: 'middle', f: 'disp', sz: L ? 14 : 12, c: INK })).join(''))); } },
  { id: 'look', k: 'look', h: ['What the proofs will ask', '校样会考什么'],
    p: [[`Find the gap: you drag a brand across a map until it stands at least ${T.pos} from every rival and inside the corner where its audience is.`, `找到空位：你在定位图上拖动一个品牌，直到它离每个对手都至少 ${T.pos}，并且在它的顾客所在的那一角里。`],
      ['Dress the personality: the brief names one of the five traits, and you pick the logo whose shape, weight, typeface and colour all match that row of the table.', '给个性穿上衣服：需求里点出五种特质之一，你要挑出外形、粗细、字体和颜色四样都符合表里那一行的标志。'],
      [`Name and voice: a name passes with at most ${T.long} letters, no sound in common with the rival, and more than a description. A line is in voice with at most ${T.voice} words and both rules on the brand’s voice card.`, `名字和语气：名字最多 ${T.long} 个字母，读音不和对手相同，又不只是描述，才算过关。一句话不超过 20 个字（英文 ${T.voice} 个词），并且符合品牌语气卡上的两条规则，才算守住了语气。`]],
    fig: L => lookRows(L, [
      [(x, y) => K.rect(x, y, 41, 41, '#FFFFFF', { s: INK }) + K.circ(x + 12, y + 28, 3.5, K.MUT) + K.circ(x + 30, y + 30, 3.5, K.MUT) + K.circ(x + 26, y + 12, 5, K.MAG), ['Find the gap', '找到空位'], [`at least ${T.pos} from every rival`, `离每个对手至少 ${T.pos}`], ['and inside the audience’s corner', '并且在顾客所在的那一角里']],
      [(x, y) => K.m(tmark(4, '', 'peak'), x + 2, y + 2, 37), ['Dress the personality', '给个性穿上衣服'], ['shape, weight, typeface, colour:', '外形、粗细、字体、颜色：'], ['all 4 match the trait’s row', '4 样全都符合那一行']],
      [(x, y) => K.rect(x, y + 8, 41, 24, '#FFFFFF', { s: INK, sw: 1.2, r: 2 }) + K.t(x + 20.5, y + 25, 'Abc', { a: 'middle', f: 'disp', sz: 13, c: INK }), ['Pick the name', '挑名字'], [`at most ${T.long} letters, not the rival’s sound,`, `最多 ${T.long} 个字母，读音不和对手相同，`], ['more than a description', '不只是描述']],
      [(x, y) => K.rect(x, y + 4, 41, 26, '#FFFFFF', { s: INK, sw: 1.2, r: 8 }) + K.path(`M${x + 10} ${y + 30}v8l8-8`, '#FFFFFF', { s: INK, sw: 1.2, fill: '#FFFFFF' }) + K.textRows(x + 8, y + 12, 25, 2, K.MUT, 7, 3), ['Keep the voice', '保持语气一致'], [`at most ${T.voice} words`, '不超过 20 个字'], ['and the two rules on the voice card', '并且符合语气卡上的两条规则']]]) }
] });
function MAPDEMO(s) { return { ax: { x: [['cheap', '便宜'], ['premium', '高档']], y: [['traditional', '传统'], ['modern', '新潮']] }, rivals: [{ n: 'Tamsin', u: 70, v: 72 }, { n: 'Kilnhouse', u: 24, v: 28 }, { n: 'Halden', u: 80, v: 24 }, { n: 'Lumby', u: 40, v: 88 }], zone: { u0: 8, u1: 48, v0: 52, v1: 92, who: ['Mei, 19', '小梅，19 岁'] }, me: { u: s.x, v: s.y, n: 'Morrowleaf' } }; }

LZ.BRAND = X;
TX.rules.push(
  { v: [`≥ ${T.pos}`, `≥ ${T.pos}`], n: ['Room on the map', '定位图上的空间'], p: [`On a positioning map 100 wide, a brand stands at least ${T.pos} from the nearest rival.`, `在宽 100 的定位图上，品牌离最近的对手至少 ${T.pos}。`], plate: 'strategy/map' },
  { v: ['in the corner', '在那一角里'], n: ['Where the audience is', '顾客在哪里'], p: ['The position must lie inside the corner of the map where the audience is.', '定位必须落在顾客所在的那一角里。'], plate: 'strategy/map' },
  { v: ['4 of 4', '4 样全对'], n: ['Personality fit', '个性相符'], p: ['A logo fits a personality when its shape, weight, typeface and colour all match that row of the trait table.', '标志的外形、粗细、字体和颜色四样都符合特质表里的那一行，才算符合这种个性。'], plate: 'strategy/person' },
  { v: [`≤ ${T.long}`, `≤ ${T.long}`], n: ['Letters in a name', '名字的字母数'], p: [`A name has at most ${T.long} letters, does not sound like a rival, and is more than a description of the goods.`, `名字最多 ${T.long} 个字母，读音不和对手相同，而且不只是在描述商品。`], plate: 'strategy/name' },
  { v: [`≤ ${T.voice}`, '≤ 20'], n: ['Words in a line', '一句话的长度'], p: [`A line in the brand’s voice has at most ${T.voice} words and keeps the two rules on its voice card.`, `品牌的一句话不超过 20 个字（英文 ${T.voice} 个词），并且符合语气卡上的两条规则。`], plate: 'strategy/voice' }
);

/* ================= 08 · the identity system: shared drawings ================= */
/* An icon of a set, on a 24 unit grid drawn `size` px wide: a body with corner radius rx and a chevron whose arms stand at ang degrees. sw, rx in grid units. */
X.ICONS = ['home', 'mail', 'image', 'check', 'down', 'chart'];
X.icon = (kind, x, y, size, sw, rx, ang, c = INK) => { const a = ang * Math.PI / 180, cs = Math.cos(a), sn = Math.sin(a), rr = (bx, by, bw, bh) => `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="${Math.min(rx, bw / 2, bh / 2)}"/>`, pl = pts => `<path d="M${pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L')}"/>`;
  const b = kind === 'home' ? rr(5, 11, 14, 10) + pl([[12 - 8 * cs, 11], [12, 11 - 8 * sn], [12 + 8 * cs, 11]])
    : kind === 'mail' ? rr(3, 5.5, 18, 13) + pl([[12 - 7 * cs, 6.5], [12, 6.5 + 7 * sn], [12 + 7 * cs, 6.5]])
    : kind === 'image' ? rr(3, 4, 18, 16) + pl([[11 - 7 * cs, 17], [11, 17 - 7 * sn], [11 + 7 * cs, 17]])
    : kind === 'check' ? rr(4, 4, 16, 16) + pl([[8, 12], [8 + 3 * cs, 12 + 3 * sn], [8 + 10 * cs, 12 - 4 * sn]])
    : kind === 'down' ? rr(4, 15, 16, 6) + pl([[12, 3], [12, 11.5]]) + pl([[12 - 5 * cs, 11.5 - 5 * sn], [12, 11.5], [12 + 5 * cs, 11.5 - 5 * sn]])
    : rr(3, 3, 18, 18) + pl([[6.5, 15.5], [6.5 + 4.5 * cs, 15.5 - 4.5 * sn], [6.5 + 7 * cs, 15.5 - 2 * sn], [6.5 + 11.5 * cs, 15.5 - 6.5 * sn]]);
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(size / 24)})" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linejoin="${rx > 0 ? 'round' : 'miter'}" stroke-linecap="${rx > 0 ? 'round' : 'butt'}">${b}</g>`; };
X.iconLine = (sw, rx, ang, L) => (L ? `线粗 ${sw} · 圆角 ${rx} · ${ang}°` : `stroke ${sw} · radius ${rx} · ${ang}°`);

/* The pack the palette is judged on: 1 wide, 1.25 high. A band of the second colour a percent high, a round badge of the accent d percent of the width across. */
X.shares = (a, d) => { const acc = Math.PI * d * d / 4 / 1.25 / 100; return [100 - a - acc, a, acc].map(Math.round); };
X.shareOk = v => v.map((x, i) => Math.abs(x - T.share[i]) <= 5);
X.SHN3 = [['main', '主色'], ['second', '辅色'], ['accent', '点缀色']];
X.packFig = (L, s, cols, spec) => { const [m, se, ac] = cols, x0 = 22, y0 = 28, w = 140, h = 175, bh = h * s.a / 100, r = w * s.d / 200, cy = y0 + (h - bh) / 2, v = X.shares(s.a, s.d), ok = X.shareOk(v);
  return K.svg(360, 240, K.rect(x0 + 4, y0 + 5, w, h, '#000000', { op: .12, r: 3 }) + K.rect(x0, y0, w, h, m, { r: 3 }) + K.rect(x0, y0 + h - bh, w, bh, se) + K.circ(x0 + w / 2, cy, r, ac) + K.m({ ...K.icon(spec), box: 'none', ex: [] }, x0 + w / 2 - r * .6, cy - r * .6, r * 1.2, { mono: m, bg: ac })
    + (bh >= 24 ? fit({ k: 'word', name: spec.name, font: spec.font || 'geo', wt: 700, c: m }, x0 + w / 2, y0 + h - bh / 2, w - 28, Math.min(20, bh - 10)) : '') + K.dim(x0 + w + 9, y0 + h - bh, x0 + w + 9, y0 + h, null) + K.cap(x0 + w / 2, 18, L ? '包装盒正面' : 'front of the pack', { a: 'middle' })
    + X.SHN3.map((n, i) => { const y = 46 + i * 64, t = T.share[i], tone = ok[i] ? K.OK : K.NO; return K.rect(196, y - 10, 12, 12, cols[i], { s: K.LINE }) + K.cap(214, y, n[L], { c: INK }) + K.t(344, y, v[i] + '%', { a: 'end', sz: 13, c: tone, w: 700 })
      + K.rect(196, y + 8, 148, 10, K.SOFT, { r: 2 }) + K.rect(196, y + 8, Math.max(0, Math.min(100, v[i])) * 1.48, 10, tone, { r: 2 }) + K.rect(196 + (t - 5) * 1.48, y + 5, 14.8, 16, 'none', { s: INK, sw: 1.2 })
      + K.t(196, y + 32, L ? `目标 ${t - 5} 到 ${t + 5}` : `target ${t - 5} to ${t + 5}`, { sz: 9 }); }).join('')); };

/* a page set in three faces: heading, subhead, body. k scales it. */
X.typePage = (x, y, w, h, fs, name, k = 1) => { const [fh, fsu, fb] = fs;
  return K.rect(x, y, w, h, '#FFFFFF', { s: K.LINE, r: 2 }) + tx(x + 10 * k, y + 29 * k, name, F(fh), 20 * k, { w: 700, i: fh === 'script' }) + tx(x + 10 * k, y + 49 * k, 'Aa Bb Cc Dd', F(fsu), 13 * k, { w: 600, c: K.MUT, i: fsu === 'script' })
    + [0, 1, 2].map(i => tx(x + 10 * k, y + (70 + i * 15) * k, 'Aa Bb Cc Dd Ee Ff', F(fb), 10.5 * k, { i: fb === 'script' })).join(''); };
X.typeCheck = fs => { const fam = new Set(fs).size; return { fam, famOk: fam <= 2, bodyOk: !['script', 'cond'].includes(fs[2]) }; };
X.faces = (fs, L) => (L ? `标题：${MK.FONT[fs[0]].n[1]} · 副题：${MK.FONT[fs[1]].n[1]} · 正文：${MK.FONT[fs[2]].n[1]}` : `heading: ${MK.FONT[fs[0]].n[0]} · subhead: ${MK.FONT[fs[1]].n[0]} · body: ${MK.FONT[fs[2]].n[0]}`);

/* a piece of a system, 130 by 150: a block of colour with square or round corners, a heading in a typeface, the symbol in one corner */
X.SYSC = [['#0B6E4F', ['green', '绿色']], ['#1F3A93', ['blue', '蓝色']], ['#B3261E', ['red', '红色']], ['#5B2A86', ['purple', '紫色']], ['#E08A00', ['orange', '橙色']], ['#16181D', ['black', '黑色']]];
X.SYSF = ['geo', 'slab', 'serif', 'round', 'cond'];
X.POSN = { tl: ['top left', '左上'], tr: ['top right', '右上'], bl: ['bottom left', '左下'], br: ['bottom right', '右下'] };
X.sysN = (f, L) => { const col = X.SYSC.find(c => c[0] === f.c)[1][L]; return L ? [col, MK.FONT[f.font].n[1], f.round ? '圆角' : '直角', '标志在' + X.POSN[f.pos][1]] : [col, MK.FONT[f.font].n[0], f.round ? 'round corners' : 'square corners', 'logo ' + X.POSN[f.pos][0]]; };
X.SYSK = [['colour', '颜色'], ['typeface', '字体'], ['corners', '边角'], ['logo corner', '标志位置']];
X.piece = (f, name, g, o = {}) => { const top = f.pos[0] === 't', left = f.pos[1] === 'l', by = top ? 38 : 40, W = 130, Hh = 150;
  return K.svg(W, Hh, K.rect(.5, .5, W - 1, Hh - 1, '#FFFFFF', { s: K.LINE }) + K.rect(12, by, 106, 72, f.c, { r: f.round ? 18 : 0 }) + K.m({ k: MK.G[g].k, g, w: 11, box: 'none', c: '#FFFFFF' }, 43, by + 14, 44, { mono: '#FFFFFF', bg: f.c })
    + K.m({ k: MK.G[g].k, g, w: 11, box: 'none', c: f.c }, left ? 12 : 98, top ? 10 : 120, 20) + tx(left ? 118 : 12, top ? 137 : 28, name, F(f.font), 17, { w: 700, a: left ? 'end' : 'start', i: f.font === 'script' })); };
X.sysMatch = (a, b) => [a.c === b.c, a.font === b.font, a.round === b.round, a.pos === b.pos];

/* ================= 08 · the lesson ================= */
const PD = B.pedalo, TD = B.tide, PAIRS = [['slab', 'grot', 'grot'], ['slab', 'serif', 'grot'], ['slab', 'slab', 'script'], ['serif', 'serif', 'cond']], SET = { sw: 2, rx: 3, ang: 45 };
const duo = (c, mode) => (mode === 0 ? ['#BFE3F5', '#4C9A5B', '#F2B632'] : mode === 1 ? ['#D7DADF', '#8A9099', '#B8BEC6'] : mode === 2 ? ['#FBE3C8', '#E08A00', '#B3541E'] : [C.mix(c, '#FFFFFF', .84), c, C.mix(c, '#FFFFFF', .45)]);
/* three little photographs, each in three colours: sky, shape, light */
const photo = (kind, w, h, [sky, a, b]) => K.rect(0, 0, w, h, sky) + (kind === 0 ? K.circ(w * .72, h * .3, h * .16, b) + K.path(`M0 ${h}V${h * .7}L${w * .3} ${h * .42}L${w * .55} ${h * .68}L${w * .78} ${h * .5}L${w} ${h * .72}V${h}Z`, a)
  : kind === 1 ? K.rect(0, h * .72, w, h * .28, b) + K.path(`M${w * .3} ${h * .34}H${w * .7}L${w * .64} ${h * .78}H${w * .36}Z`, a) + K.path(`M${w * .42} ${h * .26}q${w * .06}-${h * .1} 0-${h * .18}M${w * .56} ${h * .26}q${w * .06}-${h * .1} 0-${h * .18}`, '', { s: a, sw: 2 })
  : K.rect(0, h * .8, w, h * .2, b) + K.circ(w * .32, h * .58, h * .24, 'none', { s: a, sw: 4 }) + K.circ(w * .7, h * .58, h * .24, 'none', { s: a, sw: 4 }) + K.path(`M${w * .32} ${h * .58}L${w * .48} ${h * .3}H${w * .62}L${w * .7} ${h * .58}M${w * .48} ${h * .3}L${w * .52} ${h * .58}H${w * .32}`, '', { s: a, sw: 3 }));
const hexP = (cx, cy, r) => 'M' + [0, 1, 2, 3, 4, 5].map(i => f1(cx + r * Math.cos((i * 60 - 90) * Math.PI / 180)) + ' ' + f1(cy + r * Math.sin((i * 60 - 90) * Math.PI / 180))).join('L') + 'Z';
const hexB = (cx, cy, r, c = INK) => K.path(hexP(cx, cy, r), '#FFFFFF', { s: c, sw: Math.max(1, r * .09), fill: '#FFFFFF' }) + [[0, -.42], [-.36, .22], [.36, .22]].map(([dx, dy]) => K.path(hexP(cx + dx * r, cy + dy * r, r * .34), '', { s: c, sw: Math.max(.8, r * .06) })).join('');

LZ.add({ id: 'system', plates: [
  { id: 'more', k: 'idea', h: ['An identity is more than a logo', '识别系统不只是一个标志'],
    p: [['A logo is one drawing. An identity system is the whole kit that goes with it: colours, typefaces, a family of shapes, icons, a way of treating pictures and a way of laying out a page.', '标志只是一张图。识别系统是跟它配套的整套东西：颜色、字体、一族图形、图标、处理图片的办法，还有排版的办法。'],
      ['Each part borrows something from the mark, so they belong together. Press the buttons to add the kit one layer at a time, and watch three separate things become one brand.', '每个设计都沿用了标志里的某些元素。依次点选按钮，看看三件原本毫不相干的物品，怎样一步步呈现出同一个品牌的风格。'],
      ['This is how you know a brand’s poster from across a street before you can read it, and even when the logo is too small to see.', '这也解释了为什么有时你隔着一条街，连海报上的字和标志都看不清，却已经认出了品牌。']],
    ctl: [{ id: 'n', k: 's', o: [['Logo only', '只有标志'], ['+ colour', '加上颜色'], ['+ typeface', '加上字体'], ['+ shapes', '加上图形']], v: 0, n: ['Layers', '层'] }],
    fig: (L, s) => { const n = s.n, c = PD.c, col = n >= 1, ty = n >= 2, sh = n >= 3, gf = "Georgia, 'Times New Roman', serif", f = ty ? F('round') : gf, wt = ty ? 800 : 400, sym = { k: 'pict', g: 'wheel', w: 10, box: 'none', c };
      const ring = (cx, cy, r, sc) => (sh ? K.circ(cx, cy, r, 'none', { s: sc, sw: 5, op: .5 }) + K.circ(cx, cy, r * .5, 'none', { s: sc, sw: 5, op: .5 }) : '');
      return K.svg(360, 240, clip(14, 22, 104, 152, K.rect(0, 0, 104, 152, col ? c : '#FFFFFF') + ring(92, 24, 34, '#FFFFFF') + tx(12, 96, '30', f, 54, { w: wt, c: col ? '#FFFFFF' : K.MUT }) + K.textRows(12, 108, 56, 2, col ? '#FFFFFF' : K.LINE, 8, 3) + K.m(sym, 12, 126, 18, { mono: col ? '#FFFFFF' : null, bg: col ? c : '#FFFFFF' })) + K.rect(14, 22, 104, 152, 'none', { s: K.LINE })
        + clip(132, 44, 96, 130, K.rect(0, 0, 96, 130, '#F4F1EA') + K.rect(0, 0, 96, 36, col ? c : '#C9CDD3') + K.m(sym, 10, 8, 20, { mono: '#FFFFFF', bg: col ? c : '#C9CDD3' }) + ring(92, 124, 30, col ? c : K.MUT) + tx(10, 80, 'N°12', f, 26, { w: wt, c: ty ? INK : K.MUT }) + K.textRows(10, 94, 50, 3, K.LINE, 8, 3)) + K.rect(132, 44, 96, 130, 'none', { s: K.LINE })
        + clip(242, 60, 104, 64, K.rect(0, 0, 104, 64, '#FFFFFF') + K.rect(0, 0, 8, 64, col ? c : '#C9CDD3') + ring(104, 64, 26, col ? c : K.MUT) + K.m(sym, 18, 8, 16) + tx(18, 48, '24/7', f, 18, { w: wt, c: ty ? INK : K.MUT })) + K.rect(242, 60, 104, 64, 'none', { s: K.LINE })
        + clip(256, 136, 76, 38, K.rect(0, 0, 76, 38, col ? c : '#FFFFFF') + ring(70, 4, 20, '#FFFFFF') + K.m(sym, 6, 9, 20, { mono: col ? '#FFFFFF' : null, bg: col ? c : '#FFFFFF' }) + tx(32, 26, 'A6', f, 17, { w: wt, c: col ? '#FFFFFF' : K.MUT })) + K.rect(256, 136, 76, 38, 'none', { s: K.LINE })
        + K.cap(180, 200, L ? `这几件东西共有 ${n + 1} 样` : `these pieces share ${n + 1} thing${n ? 's' : ''}`, { a: 'middle', c: K.MAG, sz: 11 })
        + K.t(180, 220, [L ? '标志' : 'logo', L ? '颜色' : 'colour', L ? '字体' : 'typeface', L ? '图形' : 'shapes'].slice(0, n + 1).join(' + '), { a: 'middle', sz: 10 })); } },
  { id: 'count', k: 'why', h: ['Glimpses add up only if they match', '一眼一眼要对得上，才攒得起来'],
    p: [['People do not study a brand. They glimpse it: a van passing, a cup on a desk, a picture on a phone. Each glimpse adds to the memory only if it looks like the last one.', '你可能在路上见过一家公司的送货车，后来又在桌上的杯子和手机头像里看到了熟悉的图案。哪怕每次只看一眼，只要这些设计有共同之处，你就会慢慢记住这家公司。'],
      ['With the system off, six pieces from one company look like six companies, and each has to earn attention from zero. With it on, every piece reminds you of the others.', '关掉视觉识别系统，看看这六件物品。你能看出它们来自同一家公司吗？再打开系统，找找哪些设计细节让你把它们联系到了一起。'],
      ['The rule this game marks: a piece belongs to a system when it matches at least 3 of 4 things on the brand sheet. The four are the colour, the typeface, the corner shape and the corner where the logo sits.', '游戏会对照品牌规范表检查四项内容，包括颜色、字体、边角形状和标志的位置。至少有三项符合规范，游戏就会判定这件作品属于同一套设计。']],
    ctl: [{ id: 'on', k: 't', n: ['Use the system', '按系统来做'], v: 0 }],
    fig: (L, s) => { const v = (c, font) => (s.on ? TD : { ...TD, c, font: font || TD.font });
      return K.svg(360, 240, K.van(v('#B3261E', 'serif'), 12, 26, 150) + K.cup(v('#5B2A86'), 188, 20, 86) + K.tote(v('#3F6212'), 266, 14, 94, { mono: s.on ? TD.c : '#3F6212' })
        + K.card(v('#C2410C', 'slab'), 18, 126, 124) + K.avatar(v('#E08A00'), 194, 168, 22) + K.phone(v('#1E293B'), 296, 118, 96)
        + K.cap(180, 232, s.on ? (L ? '六件东西，一种颜色：同一个品牌出现了六次' : 'six pieces, one colour: one brand, seen six times') : (L ? '六件东西，六种颜色：六个陌生人' : 'six pieces, six colours: six strangers'), { a: 'middle', c: s.on ? K.OK : K.NO })); } },
  { id: 'palette', k: 'how', h: ['Sixty, thirty, ten', '六十、三十、十'],
    p: [['Most systems run on three colours in unequal shares: about 60 percent for the main colour, 30 for the second and 10 for the accent. The same split is a common rule in decorating a room.', '给包装盒配色时，可以先试试常用的 60∶30∶10 配色法。用主色铺满约 60% 的面积，辅色占 30%，剩下的 10% 留给点缀色。'],
      ['Unequal shares give the eye a place to rest and a place to look. The accent works because it is rare. Give all three colours a third each and nothing leads.', '想让顾客一眼就看到盒子上的圆徽，可以只在圆徽上用一点醒目的颜色。如果三种颜色各占三分之一，顾客反而很难一眼看出哪里是重点。'],
      ['In this game each share must be within 5 of its target: 55 to 65, 25 to 35 and 5 to 15. Change the band and the badge on the pack and read the three meters. The badge is a circle, so twice the width is four times the colour.', '调整色带和圆徽的大小，观察三种颜色各占多少面积。本题允许每种颜色上下浮动 5 个百分点，所以主色占 55%～65%、辅色占 25%～35%、点缀色占 5%～15% 就能过关。注意，圆徽的直径变成原来的两倍，面积就会变成原来的四倍。']],
    ctl: [{ id: 'a', k: 'r', min: 10, max: 50, step: 1, v: 44, n: ['Band height', '色带高度'], u: '%' }, { id: 'd', k: 'r', min: 10, max: 60, step: 1, v: 56, n: ['Badge width', '圆徽宽度'], u: '%' }],
    fig: (L, s) => X.packFig(L, s, [TD.c, '#F3EDE0', '#F5C04A'], TD),
    note: (L, s) => { const v = X.shares(s.a, s.d), ok = X.shareOk(v), n = ok.filter(Boolean).length; return n === 3 ? (L ? `${v[0]}、${v[1]}、${v[2]}：三种颜色都在目标范围里。主色领头，点缀色只出现一次。` : `${v[0]}, ${v[1]}, ${v[2]}: all three colours are inside their targets. The main colour leads and the accent appears once.`)
      : (L ? `${v[0]}、${v[1]}、${v[2]}：有 ${3 - n} 种颜色不在目标范围里。` : `${v[0]}, ${v[1]}, ${v[2]}: ${3 - n} of the three colours ${3 - n === 1 ? 'is' : 'are'} outside the target.`); } },
  { id: 'type', k: 'how', h: ['Two families, each with a job', '两套字体，分工不同'],
    p: [['Typefaces have jobs. A display face is for headings: it may be loud, narrow or handwritten, because it is read a few words at a time. A text face is for reading: plain, open and even.', '标题只有几个字，可以选醒目的粗体、窄体，甚至手写体。正文要让人连读几段也不费劲，更适合选字形舒展、笔画均匀的字体。'],
      ['Two rules keep a system together. Use at most two families: one to speak up and one to read. And never set body text in a script or a condensed face, which tire the eye over long lines.', '这道练习最多用两个字体家族，一个用于标题，另一个用于正文。正文要方便读者连续阅读，所以请避开手写体和窄体。'],
      ['Sizes come from one scale: each step is the one below multiplied by the same number, here 1.5 (8, 12, 18, 27). A reader then sees at once which line is the heading. Brand manuals name the two families and list the sizes that are allowed.', '想让读者一眼分清标题、副标题和正文，可以按固定比例放大字号。比如从 8 开始，每次乘以 1.5，就能依次得到 12、18 和 27。把选好的字体和字号写进品牌手册，其他人排版时就有了参照。']],
    ctl: [{ id: 'p', k: 's', o: [['Two families', '两个字族'], ['Three families', '三个字族'], ['Script body', '正文用手写体'], ['Condensed body', '正文用窄体']], v: 0, n: ['Pairing', '搭配'] }],
    fig: (L, s) => { const fs = PAIRS[s.p], k = X.typeCheck(fs), lab = [['heading', '标题'], ['subhead', '副题'], ['body', '正文']];
      return K.svg(360, 240, X.typePage(14, 20, 180, 200, fs, 'Tidewell', 1.4) + lab.map((n, i) => K.cap(208, 34 + i * 36, n[L], { c: K.MAG, sz: 8.5 }) + K.t(208, 49 + i * 36, MK.FONT[fs[i]].n[L], { f: 'sans', sz: 11.5, c: INK, w: 600 })).join('')
        + K.line(208, 134, 346, 134, K.LINE) + K.badge(216, 154, k.famOk, 8) + K.t(230, 158, L ? `${k.fam} 个字族` : `${k.fam} famil${k.fam === 1 ? 'y' : 'ies'}`, { sz: 10.5, c: k.famOk ? INK : K.NO, w: 700 }) + K.t(230, 171, L ? '最多 2 个' : 'at most 2', { sz: 9 })
        + K.badge(216, 194, k.bodyOk, 8) + K.t(230, 198, k.bodyOk ? (L ? '正文好读' : 'body reads well') : (L ? '正文用了标题字体' : 'body hard to read'), { sz: 10.5, c: k.bodyOk ? INK : K.NO, w: 700 }) + K.t(230, 211, L ? '不用手写体和窄体' : 'no script, no condensed', { sz: 9 })); } },
  { id: 'icons', k: 'how', h: ['Icons are a family too', '怎样让图标看起来像一套？'],
    p: [['A set of icons is drawn on one grid, here 24 units square, with one stroke weight, one corner radius and diagonals at one angle. Those three numbers are what makes twenty small drawings look like one hand made them.', '先把图标都画在 24 × 24 的网格上，再统一线条粗细、圆角半径和斜线角度。这样，即使每个图标画的东西都不同，并排放在一起也能看出它们是一套。'],
      ['The mark usually sets the numbers. A logo with a heavy line and round ends asks for icons with a heavy line and round ends.', '这些细节可以参考品牌标志。比如标志的线条很粗、两端是圆的，图标也可以沿用这种画法。'],
      ['The first three icons are a set: stroke 2, radius 3, angle 45 degrees. The fourth is yours. Tune it until it joins the family.', '前三个图标的线宽都是 2 格，圆角半径都是 3 格，斜线角度都是 45°。试着把第四个图标也调成这样。']],
    ctl: [{ id: 'sw', k: 'r', min: 1, max: 3, step: .5, v: 3, n: ['Stroke', '线粗'] }, { id: 'rx', k: 'r', min: 0, max: 6, step: 1, v: 0, n: ['Corner radius', '圆角'] }, { id: 'ang', k: 'r', min: 15, max: 75, step: T.step, v: 30, n: ['Angle', '角度'], u: '°' }],
    fig: (L, s) => { const rows = [[s.sw === SET.sw, L ? `线粗 ${s.sw} · 这一套用 ${SET.sw}` : `stroke ${s.sw} · the set uses ${SET.sw}`], [s.rx === SET.rx, L ? `圆角 ${s.rx} · 这一套用 ${SET.rx}` : `corner radius ${s.rx} · the set uses ${SET.rx}`], [s.ang === SET.ang, L ? `角度 ${s.ang}° · 这一套用 ${SET.ang}°` : `angle ${s.ang}° · the set uses ${SET.ang}°`]], m = rows.filter(r => r[0]).length;
      return K.svg(360, 240, ['home', 'mail', 'image'].map((k, i) => K.grid(18 + i * 84, 30, 66, 66, 11, { op: .35 }) + X.icon(k, 18 + i * 84, 30, 66, SET.sw, SET.rx, SET.ang)).join('') + K.cap(135, 18, L ? '这一套' : 'the set', { a: 'middle' })
        + K.rect(272, 24, 78, 78, 'none', { s: K.MAG, dash: '4 3', r: 4 }) + K.grid(278, 30, 66, 66, 11, { op: .35 }) + X.icon('check', 278, 30, 66, s.sw, s.rx, s.ang, m === 3 ? INK : K.MAG) + K.cap(311, 18, L ? '你的' : 'yours', { a: 'middle', c: K.MAG })
        + rows.map(([ok, t], i) => K.rect(18, 118 + i * 30, 326, 25, K.SOFT, { r: 4 }) + K.badge(34, 130.5 + i * 30, ok, 8) + K.t(50, 134.5 + i * 30, t, { sz: 10.5, c: ok ? INK : K.NO, w: 600 })).join('')
        + K.cap(180, 226, m === 3 ? (L ? '三项设置都相同，四个图标的风格统一了' : 'all 3 match: it has joined the family') : (L ? `三项设置中已有 ${m} 项相同` : `${m} of 3 match`), { a: 'middle', c: m === 3 ? K.OK : K.NO })); } },
  { id: 'rules', k: 'how', h: ['Pictures and pages follow rules too', '怎样让不同的海报看起来像同一系列？'],
    p: [['Photographs and drawings get rules as well: how they are cropped and how they are coloured. A common one is the duotone, where every picture is printed in the brand colour and one light tint of it.', '先统一照片和插图的裁剪方式与用色。比如，这组海报用了双色调处理，每张图都用同一种品牌色和它的浅色来表现明暗。'],
      ['The page gets a grid: the same margins, the same columns, and one fixed corner for the logo with the same space around it every time.', '再给海报定好版式。每张海报的页边距和分栏方式都相同，标志放在同一个角落，四周留出同样大小的空白。'],
      ['Switch both rules on. The three posters were made by three different people on three different days. With two rules they look as if one hand made them.', '假设三位设计师各做了一张海报。依次打开下面两个选项，看看统一图片风格和标志位置后，这三张海报看起来有什么变化。']],
    ctl: [{ id: 't1', k: 't', n: ['One picture treatment', '统一图片风格'], v: 0 }, { id: 't2', k: 't', n: ['One logo corner', '标志放在同一个角'], v: 0 }],
    fig: (L, s) => { const c = TD.c, sym = { k: 'pict', g: 'wave', w: 11, box: 'none', c };
      return K.svg(360, 240, [0, 1, 2].map(i => { const x = 14 + i * 114, y = 16, [lx, ly, ls] = s.t2 ? [10, 133, 18] : [[10, 106, 16], [68, 124, 26], [45, 136, 14]][i];
        return K.rect(x, y, 104, 160, '#FFFFFF', { s: K.LINE }) + clip(x + .5, y + .5, 103, 96, photo(i, 103, 96, duo(c, s.t1 ? 3 : i))) + K.textRows(x + 10, y + (s.t2 ? 108 : i === 0 ? 132 : 106), s.t2 || i !== 1 ? 84 : 50, 2, K.LINE, 9, 3)
          + K.m(sym, x + lx, y + ly, ls) + (s.t2 ? K.gd(`M${x + 10} ${y + 126}V${y + 156}M${x + 4} ${y + 150}H${x + 40}`) : ''); }).join('')
        + K.cap(180, 198, L ? `图片处理：${s.t1 ? 1 : 3} 种 · 标志位置：${s.t2 ? 1 : 3} 种` : `picture treatments: ${s.t1 ? 1 : 3} · logo corners: ${s.t2 ? 1 : 3}`, { a: 'middle', c: s.t1 && s.t2 ? K.OK : INK })
        + K.t(180, 218, s.t1 && s.t2 ? (L ? '像是一个人做的' : 'they look as if one hand made them') : (L ? '看得出是三个人做的' : 'three people made these, and it shows'), { a: 'middle', sz: 10 })); } },
  { id: 'flex', k: 'real', h: ['A system that is built to change', '标志一直在变，为什么还能认出同一个品牌？'],
    p: [['A system can be built to change. In 2011 the MIT Media Lab got an identity by Richard The and E Roon Kang in which an algorithm arranged three shapes in about 40,000 different ways. Each person at the lab could have a version of their own.', '系统也可以专门设计成会变的。2011 年，麻省理工学院媒体实验室启用了理查德·泰和姜利龙设计的识别系统：一套算法把三个图形排出大约 40,000 种不同的样子，实验室里每个人都可以有自己的一版。'],
      ['In 2014 Pentagram, with Michael Bierut and Aron Fay, replaced it with a family of marks all drawn on one grid of 7 by 7. The City of Melbourne’s identity by Landor, from 2009, takes one bold letter M and fills it in many different ways.', '2014 年，五角设计公司的迈克尔·比鲁特和阿龙·费伊换掉了它，新的一族标志全都画在同一个 7 乘 7 的网格上。朗涛在 2009 年为墨尔本市做的识别系统，则是一个粗壮的字母 M，里面有许多种不同的填法。'],
      ['The idea to keep: a flexible identity fixes the rule and frees the result. Whatever stays the same (the grid, the three shapes, the outline of the M) is what people recognise. Move the slider and watch what does not change.', '拖动滑块，留意哪些部分始终没变。只要保留了相同的网格、三个基本图形或字母 M 的外轮廓，即使每次看到的图案都不一样，人们仍然能认出它属于哪个品牌。']],
    src: REAL.use('mitml2011', 'mitml2014') ? (m => [m[0] + ' The arrangements of 2011 shown here are made by this game on the same grid of 7 by 7, not by the program the lab used.', m[1] + '这里的 2011 年排法是本游戏在同样的 7 乘 7 网格上排出来的，不是实验室当年所用的程序排的。'])(REAL.src('mitml2011', 'mitml2014'))
      : ['After Richard The and E Roon Kang, MIT Media Lab identity, 2011, and Pentagram, 2014. A study of the idea drawn by the game, not the trademarks.', '仿理查德·泰和姜利龙，麻省理工学院媒体实验室识别系统，2011 年；以及五角设计公司，2014 年。这是游戏为说明这个想法而画的示意图，不是商标本身。'],
    ctl: [{ id: 'n', k: 'r', min: 1, max: 40, step: 1, v: 7, n: ['Variation', '第几种'] }],
    fig: (L, s) => { if (REAL.use('mitml2011', 'mitml2014')) return K.svg(360, 240, K.cap(109, 16, L ? '三个图形，一条规则 · 2011' : 'three shapes, one rule · 2011', { a: 'middle', sz: 8.5 }) + K.rect(24, 24, 170, 170, 'none', { s: K.LINE, sw: .6 }) + REAL.m('mitml2011', 24, 24, 170, { n: s.n })
        + K.cap(109, 212, L ? `大约 40,000 种里的第 ${s.n} 种` : `variation ${s.n} of about 40,000`, { a: 'middle', c: K.MAG })
        + K.cap(280, 16, L ? '一个网格 · 2014' : 'one grid · 2014', { a: 'middle', sz: 8.5 }) + K.grid(220, 44, 120, 120, 120 / 7, { c: K.LINE, op: 1 }) + REAL.m('mitml2014', 220, 44, 120) + K.cap(280, 182, '7 × 7', { a: 'middle' })
        + K.cap(180, 232, L ? '理查德·泰、姜利龙，以及五角设计公司' : 'Richard The, E Roon Kang and Pentagram', { a: 'middle', c: K.MAG, sz: 8.5 }));
      const r = C.rng(s.n * 7 + 1), h0 = (s.n * 47) % 360, pts = C.sample(r, [[38, 34], [95, 34], [152, 34], [38, 85], [95, 85], [152, 85], [38, 136], [95, 136], [152, 136]], 6);
      const beam = (p, q, c) => { const dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d; return K.path(`M${f1(p[0] + nx * 10)} ${f1(p[1] + ny * 10)}L${f1(p[0] - nx * 10)} ${f1(p[1] - ny * 10)}L${f1(q[0] - nx * 26)} ${f1(q[1] - ny * 26)}L${f1(q[0] + nx * 26)} ${f1(q[1] + ny * 26)}Z`, c, { op: .6 }); };
      const g7 = ['M4 4V116H116', 'M4 116V4L60 60L116 4V116', 'M116 4H4V60H116V116H4'][s.n % 3];
      return K.svg(360, 240, K.cap(109, 16, L ? '三个图形，一条规则 · 2011' : 'three shapes, one rule · 2011', { a: 'middle', sz: 8.5 }) + clip(14, 24, 190, 170, K.rect(0, 0, 190, 170, '#F4F5F7') + [0, 1, 2].map(i => beam(pts[i], pts[i + 3], C.hsl((h0 + i * 120) % 360, .78, .52))).join('') + [0, 1, 2].map(i => K.rect(pts[i][0] - 10, pts[i][1] - 10, 20, 20, INK)).join(''))
        + K.cap(109, 212, L ? `大约 40,000 种里的第 ${s.n} 种` : `variation ${s.n} of about 40,000`, { a: 'middle', c: K.MAG })
        + K.cap(280, 16, L ? '一个网格 · 2014' : 'one grid · 2014', { a: 'middle', sz: 8.5 }) + K.grid(220, 44, 120, 120, 120 / 7, { c: K.LINE, op: 1 }) + clip(220, 44, 120, 120, K.path(g7, '', { s: INK, sw: 8 }).replace('stroke-linecap="round" stroke-linejoin="round"', 'stroke-linecap="square" stroke-linejoin="miter"')) + K.cap(280, 182, '7 × 7', { a: 'middle' })
        + K.cap(180, 232, L ? '仿理查德·泰、姜利龙，以及五角设计公司' : 'after Richard The, E Roon Kang and Pentagram', { a: 'middle', c: K.MAG, sz: 8.5 })); },
    note: (L, s) => (L ? `第 ${s.n} 种。三个黑方块和它们的光束都还在，网格也还在。变的只是排法。` : `Variation ${s.n}. The three black squares and their beams are still there, and so is the grid. Only the arrangement has changed.`) },
  { id: 'aicher', k: 'real', h: ['Munich 1972: a few strict rules, applied to everything', '慕尼黑 1972：几条严格的规则，用在所有东西上'],
    p: [['In 1966 Otl Aicher was appointed to design everything the 1972 Munich Olympics would show: tickets, uniforms, signs and posters. His team drew the sports pictograms on one grid of upright, level and 45 degree lines, so every figure is plainly a member of one family.', '1966 年，奥托·艾舍受邀负责 1972 年慕尼黑奥运会的视觉设计，从门票、制服到指示牌和海报都归他和团队设计。绘制各项运动的图标时，他们只用横线、竖线和 45 度斜线搭成的网格。人物动作各不相同，风格却一眼就能认出来。'],
      ['The colours were a rule as well: light blue, green, silver and orange. Red and black were left out on purpose, to keep away from the memory of the 1936 Berlin Games.', '颜色也是一条规则：浅蓝、绿、银和橙。红色和黑色是有意不用的，为的是避开人们对 1936 年柏林奥运会的记忆。'],
      ['Aicher had worked the same way for the airline Lufthansa from 1962, with development group E5 at the Ulm school of design, and the manual followed in 1963. The idea to keep: a system is a few strict rules, applied to everything.', '早在 1962 年，艾舍就和乌尔姆设计学院的 E5 开发小组一起为汉莎航空设计品牌形象。1963 年，他们把设计规范编成手册。这样，后来接手的设计师也知道每件物品该怎么设计，才能让人一眼认出汉莎航空。']],
    src: REAL.use('munich_run') ? REAL.src('munich_run') : ['After Otl Aicher and his team, pictograms and colours for the Munich Olympics, 1972. A study of the grid drawn by the game, not the original pictograms.', '仿奥托·艾舍和他的团队，1972 年慕尼黑奥运会的图标和用色。这是游戏画的网格示意图，不是原来的图标。'],
    ctl: [{ id: 'g', k: 't', n: ['Show the grid', '显示网格'], v: 1 }],
    fig: (L, s) => { let dg = ''; for (let k = -160; k <= 160; k += 40) dg += `M${20 + Math.max(0, k)} ${20 + Math.max(0, -k)}L${20 + Math.min(180, 180 + k)} ${20 + Math.min(180, 180 - k)}M${200 - Math.max(0, k)} ${20 + Math.max(0, -k)}L${200 - Math.min(180, 180 + k)} ${20 + Math.min(180, 180 - k)}`;
      const seg = d => K.path(d, '', { s: INK, sw: 15 }), cols = [['#6EC1E4'], ['#7AB648'], ['#C9CDD3'], ['#F08A24']], real = REAL.use('munich_run');
      return K.svg(360, 240, K.rect(20, 20, 180, 180, '#F4F5F7') + (s.g ? K.grid(20, 20, 180, 180, 20, { op: .6 }) + K.gd(dg, { w: .6 }) : '')
        + (real ? rfit('munich_run', 110, 110, 160) : K.circ(140, 46, 13, INK) + seg('M120 70L90 100') + seg('M90 100H50L30 120') + seg('M90 100L120 130V170') + seg('M124 74H154L174 54') + seg('M112 66H80L60 86'))
        + K.cap(110, 216, L ? '只有 0°、45°、90°' : 'only 0°, 45° and 90°', { a: 'middle', c: K.MAG })
        + K.cap(214, 30, L ? '用的颜色' : 'the palette') + cols.map(([c], i) => K.rect(214 + i * 34, 38, 28, 28, c, { r: 2 })).join('') + K.t(214, 82, L ? '浅蓝、绿、' : 'light blue, green,', { sz: 9 }) + K.t(214, 94, L ? '银、橙' : 'silver, orange', { sz: 9 })
        + K.cap(214, 124, L ? '有意不用' : 'left out') + [RED, INK].map((c, i) => K.rect(214 + i * 34, 132, 28, 28, c, { r: 2, op: .9 }) + K.line(210 + i * 34, 164, 246 + i * 34, 128, '#FFFFFF', 4) + K.line(210 + i * 34, 164, 246 + i * 34, 128, K.NO, 1.5)).join('') + K.t(214, 176, L ? '红和黑' : 'red and black', { sz: 9 })
        + K.cap(280, 216, real ? (L ? '艾舍，1972' : 'Aicher, 1972') : (L ? '仿艾舍，1972' : 'after Aicher, 1972'), { a: 'middle', c: K.MAG, sz: 8.5 })); } },
  { id: 'subway', k: 'real', h: ['A book that lets strangers build the same sign', '一本让陌生人也能做出同一块牌子的书'],
    p: [['The New York subway had grown out of separate lines, and its signs had been made at different times by different hands. From 1966 Massimo Vignelli and Bob Noorda, partners in the firm Unimark International, worked out one system for all of them. In 1970 it was issued as the Graphics Standards Manual.', '纽约地铁是由几条各自独立的线路拼起来的，站里的牌子出自不同的年代、不同的人。从 1966 年起，优尼马克国际公司的两位合伙人马西莫·维涅里和鲍勃·诺达为所有牌子定出了一套系统。1970 年，这套系统印成了《图形标准手册》。'],
      ['The manual is a book of rules more than a book of pictures: what each sign says, how large the letters are, where the sign hangs, and in which order the information comes. A sign maker who has never met the designers can build a correct sign from it.', '这本手册与其说是画册，不如说是规则书：每块牌子写什么，字多大，牌子挂在哪里，信息按什么顺序排。一个从没见过设计师的制牌师傅，照着它就能做出一块正确的牌子。'],
      ['The idea to keep: a system exists only when it is written down so that other people can carry it out. Sheet 09 is about that book.', '值得记住的想法：系统要写下来，让别人也能照着做，才算真的存在。第 09 张图纸讲的就是这本书。']],
    src: REAL.use('subway_sign') ? (m => [m[0] + ' The manual of 1970 drew black letters on white panels under a black band, as on the page shown; the white on black form came later.', m[1] + '1970 年的手册画的是白底黑字、顶上一条黑带，就像图中那一页；黑底白字是后来才有的。'])(REAL.src('subway_sign'))
      : ['After Massimo Vignelli and Bob Noorda, New York City Transit Authority Graphics Standards Manual, 1970. A study of the idea drawn by the game, not the original signs.', '仿马西莫·维涅里和鲍勃·诺达，纽约市公共交通局《图形标准手册》，1970 年。这是游戏为说明这个想法而画的示意图，不是原来的指示牌。'],
    fig: L => { if (REAL.use('subway_sign')) { const sg = (x, y, h, o) => REAL.m('subway_sign', x, y, h, o), sw = (h, o) => REAL.M.subway_sign.signW(o) * h, o70 = { t: 'Downtown', l: '', a: 'l', y70: 1 };
      return K.svg(360, 240, K.rect(14, 20, 332, 4, K.MUT) + K.line(32, 24, 32, 36, INK, 1.5) + K.line(248, 24, 248, 36, INK, 1.5) + sg(20, 36, 40)
        + K.dim(20, 88, 60, 88, 'x', { side: 'b' }) + K.dim(60, 88, 260, 88, '5x', { side: 'b' }) + K.t(272, 50, L ? '一块牌子' : 'one sign,', { sz: 10, c: K.MAG, w: 700 }) + K.t(272, 65, L ? '由几块板拼成' : 'built from', { sz: 10, c: K.MAG, w: 700 }) + (L ? '' : K.t(272, 80, 'modules', { sz: 10, c: K.MAG, w: 700 }))
        + K.rect(20, 130, 118, 84, '#FFFFFF', { s: K.LINE }) + K.crop(20, 130, 118, 84, 5, 2) + sg(34, 144, 20, o70) + K.dim(34, 172, 34 + sw(20, o70), 172, null) + K.dim(42 + sw(20, o70), 144, 42 + sw(20, o70), 164, null) + K.textRows(34, 186, 90, 3, K.LINE, 8, 3)
        + K.cap(79, 235, L ? '手册里的一页' : 'a page of the manual', { a: 'middle', sz: 8.5 })
        + [{ t: 'Downtown & Brooklyn', l: '23', a: 'l' }, { t: 'Queens', l: '7', a: 'r' }, { t: 'Coney Island', l: 'DFNQ', a: 'd' }].map((o, i) => sg(160, 138 + i * 28, 22, o)).join('')
        + K.cap(253, 235, L ? '三条线路，一套规则' : 'three lines, one rule', { a: 'middle', sz: 8.5, c: K.MAG })); }
      const pan = (x, w, body) => K.line(x + 12, 24, x + 12, 36, INK, 1.5) + K.line(x + w - 12, 24, x + w - 12, 36, INK, 1.5) + K.rect(x, 36, w, 56, INK) + body, disc = (cx, cy, r, c) => K.circ(cx, cy, r, c) + K.rect(cx - r * .5, cy - r * .16, r, r * .32, '#FFFFFF');
      return K.svg(360, 240, K.rect(14, 20, 332, 4, K.MUT) + pan(20, 56, disc(48, 64, 18, '#E08A00')) + pan(80, 116, K.rect(92, 52, 86, 7, '#FFFFFF') + K.rect(92, 68, 58, 7, '#FFFFFF')) + pan(200, 56, K.path('M214 64H240M230 53l11 11l-11 11', '', { s: '#FFFFFF', sw: 5 }))
        + K.dim(20, 104, 76, 104, 'x', { side: 'b' }) + K.dim(80, 104, 196, 104, '2x', { side: 'b' }) + K.dim(200, 104, 256, 104, 'x', { side: 'b' }) + K.t(268, 58, L ? '一块牌子' : 'one sign,', { sz: 10, c: K.MAG, w: 700 }) + K.t(268, 73, L ? '由几块板拼成' : 'built from', { sz: 10, c: K.MAG, w: 700 }) + (L ? '' : K.t(268, 88, 'modules', { sz: 10, c: K.MAG, w: 700 }))
        + K.rect(20, 130, 118, 84, '#FFFFFF', { s: K.LINE }) + K.crop(20, 130, 118, 84, 5, 2) + K.rect(34, 144, 60, 22, INK) + disc(46, 155, 7, '#1F3A93') + K.rect(58, 152, 28, 5, '#FFFFFF') + K.dim(34, 174, 94, 174, null) + K.dim(102, 144, 102, 166, null) + K.textRows(34, 186, 90, 3, K.LINE, 8, 3)
        + K.cap(79, 235, L ? '手册里的一页' : 'a page of the manual', { a: 'middle', sz: 8.5 })
        + [['#B3261E', 60], ['#0B6E4F', 44], ['#5B2A86', 72]].map(([c, w], i) => K.rect(160, 140 + i * 28, 186, 22, INK) + disc(174, 151 + i * 28, 7.5, c) + K.rect(190, 148 + i * 28, w, 6, '#FFFFFF') + K.path(`M${322} ${151 + i * 28}h12m-5-5l5 5l-5 5`, '', { s: '#FFFFFF', sw: 2 })).join('')
        + K.cap(253, 235, L ? '三条线路，一套规则' : 'three lines, one rule', { a: 'middle', sz: 8.5, c: K.MAG })); } },
  { id: 'aeg', k: 'real', h: ['1907: one hand shapes everything', '从商标到厂房，贝伦斯怎样为 AEG 统一设计风格？'],
    p: [['In 1907 the German electrical company AEG made the architect and designer Peter Behrens its artistic adviser. He was asked to shape not one thing but all of them: the trademark, the printed matter, the products and the buildings.', '1907 年，德国电气公司 AEG 聘请建筑师兼设计师彼得·贝伦斯担任艺术顾问。从商标和印刷品，到公司生产的电器，甚至制造电器的厂房，都由他参与设计。'],
      ['His work there is widely called the first corporate identity. A company’s kettle, its poster and its factory had rarely had anything to do with one another before.', '他在那里的工作被普遍称作第一套企业识别系统。在那之前，一家公司的水壶、海报和厂房，彼此很少有什么关系。'],
      ['The idea to keep: the system is older than the word branding. Whenever one hand, or one set of rules, shapes everything a company shows, people begin to recognise the company in each piece.', '想一想，顾客在广告里看到一盏灯，走进商店又看见一台电扇，怎么会想到它们出自同一家公司？早在“品牌设计”这个说法流行之前，贝伦斯就已经在用统一的设计风格解决这个问题了。']],
    src: REAL.use('aeg') ? (m => [m[0] + ' The poster, the kettle and the factory are studies of his work from 1907, drawn by the game.', m[1] + '海报、水壶和厂房是游戏仿他 1907 年起的工作画的示意图。'])(REAL.src('aeg'))
      : ['After Peter Behrens, work for AEG from 1907. A study of the idea drawn by the game, not the trademark or the products.', '仿彼得·贝伦斯，1907 年起为 AEG 所做的工作。这是游戏为说明这个想法而画的示意图，不是商标或产品本身。'],
    fig: L => REAL.use('aeg') ? K.svg(360, 240, REAL.c('aeg', 58, 66, 84) + K.cap(58, 126, L ? '商标' : 'trademark', { a: 'middle', sz: 8.5 }) + arrow(104, 66, 126)
      + K.rect(136, 22, 62, 88, '#F4F1EA', { s: INK, sw: 1.2 }) + REAL.c('aeg', 167, 44, 26) + K.circ(167, 74, 9, '#FFD400', { s: INK }) + K.textRows(146, 92, 42, 2, K.MUT, 7, 3) + K.cap(167, 126, L ? '印刷品' : 'print', { a: 'middle', sz: 8.5 })
      + K.path('M232 100L226 62Q226 48 240 48H272Q286 48 286 62L280 100Z', '#C9A56A', { s: INK, sw: 1.5, fill: '#C9A56A' }) + K.path('M286 60Q306 56 304 78Q302 92 284 90', '', { s: INK, sw: 4 }) + K.path('M228 66L212 56L214 50L230 56', '#C9A56A', { s: INK, sw: 1.5, fill: '#C9A56A' }) + K.rect(246, 40, 20, 8, INK, { r: 2 }) + K.circ(256, 36, 4, INK) + K.path(hexP(256, 76, 11.5), '#F4E7C8') + REAL.c('aeg', 256, 76, 22) + K.cap(256, 126, L ? '产品' : 'products', { a: 'middle', sz: 8.5 })
      + K.path('M40 216V168L58 150H232L250 168V216Z', '#E3E6EA', { s: INK, sw: 1.5, fill: '#E3E6EA' }) + [0, 1, 2, 3, 4, 5, 6].map(i => K.rect(66 + i * 24, 164, 12, 52, '#DCEAF2', { s: INK, sw: .8 })).join('') + K.line(30, 216, 262, 216, INK, 2) + K.path('M250 216V154H318V216Z', '#D7DADF', { s: INK, sw: 1.5, fill: '#D7DADF' }) + K.path('M250 154L262 142H306L318 154Z', '#C9CDD3', { s: INK, sw: 1.5, fill: '#C9CDD3' }) + K.path(hexP(284, 171, 12), '#FFFFFF') + REAL.c('aeg', 284, 171, 23) + K.rect(272, 188, 24, 28, '#DCEAF2', { s: INK, sw: .8 })
      + K.cap(146, 234, L ? '厂房' : 'buildings', { a: 'middle', sz: 8.5 }) + K.cap(300, 234, L ? '贝伦斯，1907 年起' : 'Behrens, from 1907', { a: 'middle', sz: 8.5, c: K.MAG }))
    : K.svg(360, 240, hexB(58, 66, 40) + K.cap(58, 126, L ? '商标' : 'trademark', { a: 'middle', sz: 8.5 }) + arrow(104, 66, 126)
      + K.rect(136, 22, 62, 88, '#F4F1EA', { s: INK, sw: 1.2 }) + hexB(167, 44, 12) + K.circ(167, 74, 9, '#FFD400', { s: INK }) + K.textRows(146, 92, 42, 2, K.MUT, 7, 3) + K.cap(167, 126, L ? '印刷品' : 'print', { a: 'middle', sz: 8.5 })
      + K.path('M232 100L226 62Q226 48 240 48H272Q286 48 286 62L280 100Z', '#C9A56A', { s: INK, sw: 1.5, fill: '#C9A56A' }) + K.path('M286 60Q306 56 304 78Q302 92 284 90', '', { s: INK, sw: 4 }) + K.path('M228 66L212 56L214 50L230 56', '#C9A56A', { s: INK, sw: 1.5, fill: '#C9A56A' }) + K.rect(246, 40, 20, 8, INK, { r: 2 }) + K.circ(256, 36, 4, INK) + hexB(256, 76, 9) + K.cap(256, 126, L ? '产品' : 'products', { a: 'middle', sz: 8.5 })
      + K.path('M40 216V168L58 150H232L250 168V216Z', '#E3E6EA', { s: INK, sw: 1.5, fill: '#E3E6EA' }) + [0, 1, 2, 3, 4, 5, 6].map(i => K.rect(66 + i * 24, 164, 12, 52, '#DCEAF2', { s: INK, sw: .8 })).join('') + K.line(30, 216, 262, 216, INK, 2) + K.path('M250 216V154H318V216Z', '#D7DADF', { s: INK, sw: 1.5, fill: '#D7DADF' }) + K.path('M250 154L262 142H306L318 154Z', '#C9CDD3', { s: INK, sw: 1.5, fill: '#C9CDD3' }) + hexB(284, 171, 10) + K.rect(272, 188, 24, 28, '#DCEAF2', { s: INK, sw: .8 })
      + K.cap(146, 234, L ? '厂房' : 'buildings', { a: 'middle', sz: 8.5 }) + K.cap(306, 234, L ? '仿贝伦斯，1907' : 'after Behrens, 1907', { a: 'middle', sz: 8.5, c: K.MAG })) },
  { id: 'fault', k: 'fault', h: ['Three ways a system falls apart', '系统散架的三种样子'],
    p: [['Equal thirds. Three colours each take a third of the pack. Nothing leads, nothing rests, and the accent is no longer rare enough to catch the eye.', '三等分。三种颜色各占包装的三分之一。没有哪个领头，也没有哪里可以歇眼，点缀色不再稀少，也就抓不住眼睛。'],
      ['A new typeface for every line. Five families on one notice look like five people shouting. Two is the limit.', '每一行换一种字体。一张告示上有五个字族，像五个人同时在喊。上限是两个。'],
      ['Icons from four different sets. Each one is well drawn. Together their strokes, corners and angles disagree, and the screen looks borrowed.', '这几个图标分别来自四套图标库。单看都不错，放在一起却能看出线条粗细、圆角大小和斜线角度都不一样，整个界面显得很零乱。']],
    fig: L => { const pan = (x, cap, body) => K.rect(x, 8, 108, 190, K.SOFT, { r: 4 }) + body + K.badge(x + 94, 22, false, 9) + K.cap(x + 54, 216, cap, { a: 'middle', c: INK }), fl = ['script', 'slab', 'cond', 'serif', 'mono'], ic = [[1, 0, 20], [3, 6, 45], [2, 3, 70], [2.5, 0, 45]];
      return K.svg(360, 240, pan(8, '33 / 33 / 33', K.rect(26, 40, 72, 44, TD.c) + K.rect(26, 84, 72, 44, '#F5C04A') + K.rect(26, 128, 72, 44, '#B3261E') + K.rect(26, 40, 72, 132, 'none', { s: INK }))
        + pan(126, L ? '5 个字族' : '5 families', K.rect(140, 36, 80, 146, '#FFFFFF', { s: K.LINE }) + fl.map((f, i) => tx(148, 60 + i * 27, 'Aa Bb', F(f), 17, { w: 600, i: f === 'script' })).join(''))
        + pan(244, L ? '4 套图标' : '4 icon sets', ic.map(([sw, rx, a], i) => X.icon(X.ICONS[i], 256 + (i % 2) * 44, 44 + Math.floor(i / 2) * 60, 38, sw, rx, a)).join(''))); } },
  { id: 'look', k: 'look', h: ['What the proofs will ask', '校样会考什么'],
    p: [[`Shares and pairs: you change a pack until its three colours stand at ${T.share.join(', ')}, each within 5. And you pick the type pairing that uses at most two families and keeps script and condensed faces out of the body text.`, `调整包装盒上三种颜色的面积，让它们的占比接近 ${T.share.join('、')}。每种颜色与目标值最多相差 5 个百分点。再选出一组字体搭配，整组最多用两个字族，正文不能用手写体或窄体。`],
      ['Spot the stranger: four icons, with the stroke, the corner radius and the angle of each one written underneath. Three share all three numbers. One breaks one of them.', '找出外来的那个：四个图标，每个下面都写着线粗、圆角和角度。三个图标的三个数都一样，有一个在其中一项上不一样。'],
      ['Does it belong: a brand sheet gives the colour, the typeface, the corner shape and the corner where the logo sits. A piece belongs when at least 3 of the 4 match.', '这件作品符合品牌规范吗？对照规范表，检查颜色、字体、边角形状和标志所在的位置。4 项中至少有 3 项相符，本题才算符合要求。']],
    fig: L => lookRows(L, [
      [(x, y) => K.rect(x + 4, y, 33, 41, TD.c) + K.rect(x + 4, y + 29, 33, 12, '#F3EDE0') + K.circ(x + 20.5, y + 14, 6.5, '#F5C04A') + K.rect(x + 4, y, 33, 41, 'none', { s: INK }), ['Sixty, thirty, ten', '六十、三十、十'], ['main 55 to 65, second 25 to 35,', '主色 55 到 65，辅色 25 到 35，'], ['accent 5 to 15 percent', '点缀色 5 到 15（百分比）']],
      [(x, y) => tx(x + 20, y + 30, 'Aa', F('slab'), 26, { w: 700, a: 'middle' }), ['Pair the type', '搭配字体'], ['at most 2 families', '最多 2 个字族'], ['no script or condensed body text', '正文不用手写体和窄体']],
      [(x, y) => X.icon('home', x + 2, y + 2, 37, 2, 3, 45), ['Spot the stranger', '找出外来的那个'], ['one stroke, one radius, one angle:', '一种线粗、一种圆角、一个角度：'], ['the odd icon breaks one of them', '外来的图标在其中一项上不一样']],
      [(x, y) => K.rect(x + 5, y, 31, 41, '#FFFFFF', { s: INK }) + K.rect(x + 9, y + 10, 23, 17, TD.c, { r: 5 }) + K.circ(x + 12, y + 5, 2.5, TD.c) + K.rect(x + 16, y + 32, 16, 4, INK), ['Does it belong?', '符合品牌规范吗？'], ['colour, typeface, corners, logo corner:', '颜色、字体、边角、标志位置：'], ['at least 3 of 4 match the sheet', '4 样里至少 3 样和规范表相符']]]) }
] });

TX.rules.push(
  { v: [T.share.join(' / '), T.share.join(' / ')], n: ['Shares of the palette', '色板的用量'], p: ['The main, second and accent colour take 60, 30 and 10 percent of a layout, each within 5.', '主色、辅色和点缀色在版面里分别占 60%、30% 和 10%，每一种相差不超过 5。'], plate: 'system/palette' },
  { v: ['≤ 2', '≤ 2'], n: ['Type families', '字族的数量'], p: ['A system uses at most two type families, and body text is never set in a script or a condensed face.', '一套系统最多用两个字族，正文决不用手写体或窄体。'], plate: 'system/type' },
  { v: ['3 = 3', '3 = 3'], n: ['One icon family', '图标是一家'], p: ['Every icon in a set has the same stroke weight, the same corner radius and the same angle.', '一套图标里的每一个，线粗、圆角和角度都相同。'], plate: 'system/icons' },
  { v: ['3 of 4', '4 样中 3 样'], n: ['Belonging to a system', '属于同一套系统'], p: ['A piece belongs when at least 3 of 4 things match the brand sheet: colour, typeface, corner shape and logo corner.', '一件东西和品牌规范表上的颜色、字体、边角形状、标志位置这 4 样至少有 3 样相符，才算属于这套系统。'], plate: 'system/count' }
);


if (typeof module !== 'undefined') module.exports = LZ;
})(typeof globalThis !== 'undefined' ? globalThis : this);
