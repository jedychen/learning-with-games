/* Make Your Mark: the proofs of sheets 07 and 08. Every judgement here is a count or a distance, and the tables it rests on
   are the ones the lessons draw (LZ.BRAND in lesson-brand.js). */
(function (root) {
'use strict';
const C = root.MYM || require('./core.js'), MK = root.MK || require('./marks.js'), K = root.KIT || require('./kit.js'), LZ = root.LESSONS || require('./lessons.js'), TK = root.TASKS || require('./tasks.js');
const X = LZ.BRAND || require('./lesson-brand.js').BRAND, T = C.STD, INK = K.INK, TR = X.TR;
const fit = (s, cx, cy, maxW, maxH, o = {}) => { const [W, Hh] = MK.size(s, o.lay), h = Math.min(maxH, maxW * Hh / W); return K.lock(s, cx, cy - h / 2, h, { ...o, cx: 1 }); };
const sep = L => (L ? '、' : ', ');

/* ================= sheet 07 · strategy ================= */
const AXES = { price: [['cheap', '便宜'], ['premium', '高档']], style: [['traditional', '传统'], ['modern', '新潮']], speed: [['slow', '慢'], ['fast', '快']], mood: [['plain', '朴素'], ['playful', '有趣']], care: [['strict', '严格'], ['gentle', '温和']] };
const POS = [
  { name: 'Morrowleaf', s: ['tea house', '茶馆'], ax: ['price', 'style'], q: [0, 1], who: ['Mei, 19', '小梅，19 岁'], p: ['Mei, 19, a student', '19 岁的大学生小梅'] },
  { name: 'Pedalo', s: ['bike courier', '自行车快递'], ax: ['speed', 'mood'], q: [1, 0], who: ['Omar, 34', '奥马尔，34 岁'], p: ['Omar, 34, who runs a print shop', '34 岁、开印刷店的奥马尔'] },
  { name: 'Tidewell', s: ['swim school', '游泳学校'], ax: ['price', 'care'], q: [0, 1], who: ['Hua, 36', '小华，36 岁'], p: ['Hua, 36, whose two children are beginners', '36 岁、两个孩子刚开始学游泳的小华'] },
  { name: 'Quillo', s: ['stationery shop', '文具店'], ax: ['price', 'mood'], q: [1, 1], who: ['Ines, 27', '伊内丝，27 岁'], p: ['Ines, 27, an illustrator', '27 岁的插画师伊内丝'] },
  { name: 'Voltana', s: ['solar installer', '太阳能安装商'], ax: ['price', 'style'], q: [1, 0], who: ['Arthur, 68', '亚瑟，68 岁'], p: ['Arthur, 68, a retired teacher', '68 岁的退休教师亚瑟'] },
  { name: 'Larkspur', s: ['flower shop', '花店'], ax: ['price', 'mood'], q: [0, 0], who: ['Mr Shen, 61', '沈先生，61 岁'], p: ['Mr Shen, 61, a retired engineer', '61 岁的退休工程师沈先生'] }
];
const RIVN = MK.NAMES.filter(n => n.length <= 9 && !/\s/.test(n));
TK.add('pos', { plate: 'strategy/map', n: ['Find the gap', '找到空位'],
  make(r, i, seed) { const sc = C.shuffle(C.rng(seed + 11), POS)[i % POS.length], z = { u0: sc.q[0] ? 52 : 8, v0: sc.q[1] ? 52 : 8, who: sc.who }; z.u1 = z.u0 + 40; z.v1 = z.v0 + 40;
    const ax = { x: AXES[sc.ax[0]], y: AXES[sc.ax[1]] }, inZ = p => p.u >= z.u0 - 3 && p.u <= z.u1 + 3 && p.v >= z.v0 - 3 && p.v <= z.v1 + 3;
    let rivals, best;
    for (let n = 0; n < 200; n++) { const cu = C.int(r, 0, 1), cv = C.int(r, 0, 1), A = { u: cu ? z.u1 - C.int(r, 5, 10) : z.u0 + C.int(r, 5, 10), v: cv ? z.v1 - C.int(r, 5, 10) : z.v0 + C.int(r, 5, 10) };
      const rest = [0, 1, 2].map(() => ({ u: C.int(r, 6, 94), v: C.int(r, 8, 94) })), all = [A, ...rest];
      if (rest.some(inZ) || all.some((a, j) => all.some((b, k) => k > j && (Math.hypot(a.u - b.u, a.v - b.v) < 22 || Math.abs(a.v - b.v) < 7)))) continue;
      best = { d: 0 }; for (let u = z.u0 + 4; u <= z.u1 - 4; u++) for (let v = z.v0 + 4; v <= z.v1 - 4; v++) { const d = Math.min(...all.map(q => Math.hypot(q.u - u, q.v - v))); if (d > best.d) best = { d, u, v }; }
      if (best.d < 31) continue; const names = C.sample(r, RIVN.filter(x => x !== sc.name), 4); rivals = all.map((q, j) => ({ ...q, n: names[j] })); rivals.A = A; rivals.c = [cu, cv]; break; }
    const A = rivals[0], st = i % 2 ? { u: 50, v: 50 } : { u: A.u, v: A.v + (rivals.c[1] ? -8 : 8) }, xy = p => { const [x, y] = X.mapXY(p.u, p.v); return { x, y }; };
    const o = s => { const [u, v] = X.mapU(s.x, s.y); return { ax, rivals, zone: z, me: { u, v, n: sc.name } }; }, xw = ax.x[sc.q[0]], yw = ax.y[sc.q[1]];
    return { t: 'tune', sc, rivals, zone: z, ask: [`Place ${sc.name} on the map.`, `把 ${sc.name} 放到定位图上。`],
      text: [`${sc.name} is a ${sc.s[0]}. It is for ${sc.p[0]}, who wants something ${xw[0]} and ${yw[0]}. Drag the magenta dot until it stands at least ${T.pos} from every rival and inside the audience’s corner.`, `${sc.name} 是一家${sc.s[1]}。它的顾客是 ${sc.p[1]}，想要${xw[1]}又${yw[1]}的。拖动洋红色的点，让它离每个对手都至少 ${T.pos}，并且落在顾客所在的那一角里。`],
      ctl: [{ id: 'pt', k: 'xy', x: [34, 224], y: [18, 208] }], start: xy(st), sol: xy(best), fig: (L, s) => X.mapFig(L, o(s)),
      checks: s => { const k = X.mapFacts(o(s)); return [
        { id: 'far', ok: k.far, n: ['Room', '空间'], v: [`${k.d} from ${k.near.n}, the nearest rival (needs ${T.pos})`, `离最近的对手 ${k.near.n} 有 ${k.d}（需要 ${T.pos}）`], m: C.clamp(k.dist / T.pos, 0, 1) },
        { id: 'zone', ok: k.inz, n: ['Audience', '受众'], v: k.inz ? ['inside the audience’s corner', '在顾客所在的那一角里'] : ['outside the audience’s corner', '不在顾客所在的那一角里'], m: k.inz ? 1 : C.clamp(.9 - k.dz / 60, 0, .9) }]; },
      why: [`A position needs room and customers. The brand now stands at least ${T.pos} from every rival, in the corner where its audience is.`, `定位既要有空间，也要有顾客。现在这个品牌离每个对手都至少 ${T.pos}，而且站在顾客所在的那一角里。`] }; } });

const FITB = [{ name: 'Kilnhouse', g: 'flame', s: ['bakery', '面包店'] }, { name: 'Brackwater', g: 'anchor', s: ['ferry line', '渡轮公司'] }, { name: 'Wrenfield', g: 'bird', s: ['bookshop', '书店'] }, { name: 'Oakmere', g: 'tree', s: ['furniture maker', '家具作坊'] },
  { name: 'Voltana', g: 'bolt', s: ['solar installer', '太阳能安装商'] }, { name: 'Larkspur', g: 'leaf', s: ['flower shop', '花店'] }, { name: 'Nimbu', g: 'drop', s: ['juice bar', '果汁店'] }, { name: 'Halden', g: 'peak', s: ['savings bank', '储蓄银行'] }];
const KEYS = ['box', 'wt', 'font', 'c'], VAL = { box: TR.map(t => t.box), wt: [300, 600, 800], font: TR.map(t => t.font), c: TR.map(t => t.c) };
const mixF = (r, tgt, k) => { const keep = C.sample(r, KEYS, k), f = {}; for (const key of KEYS) f[key] = keep.includes(key) ? tgt[key] : C.pick(r, VAL[key].filter(v => v !== tgt[key])); return f; };
TK.add('fit', { plate: 'strategy/person', n: ['Dress the personality', '给个性穿上衣服'],
  make(r, i, seed) { const t = TR[(i + C.int(r, 0, 4)) % 5], b = C.shuffle(C.rng(seed + 3), FITB)[i % FITB.length], tgt = X.feat(t); let fs;
    for (let n = 0; n < 50; n++) { fs = C.shuffle(r, [tgt, mixF(r, tgt, 2), mixF(r, tgt, 1), mixF(r, tgt, 0)]); if (new Set(fs.map(f => JSON.stringify(f))).size === 4) break; }
    const hit = f => KEYS.map((k, j) => (f[k] === tgt[k] ? j : -1)).filter(j => j >= 0);
    return { t: 'pick', trait: t, brand: b, ask: ['Which logo fits this personality?', '哪个标志符合这种个性？'],
      text: [`${b.name} is a ${b.s[0]}. Its strategy page says: ${t.n[0]} (${t.adj[0]}). By the trait table that means: ${X.row(t, 0)}. A logo fits when all four match.`, `${b.name} 是一家${b.s[1]}。它的策略页上写着：${t.n[1]}（${t.adj[1]}）。按特质表，这意味着：${X.row(t, 1)}。四样全都相符，标志才算合适。`],
      opts: fs.map(f => ({ fig: () => TK.card(X.mark(f, b.name, b.g), { W: 170, H: 96, max: 46 }), cap: [X.featN(f, 0).join(' · '), X.featN(f, 1).join(' · ')], f })), ans: fs.indexOf(tgt),
      per: fs.map(f => { const h = hit(f); return h.length === 4 ? ['4 of 4 match', '4 样全都相符'] : h.length ? [`${h.length} of 4 match${h.length === 1 ? 'es' : ''}: ${h.map(j => X.FEATN[j][0]).join(', ')}`, `4 样里只有 ${h.length} 样相符：${h.map(j => X.FEATN[j][1]).join('、')}`] : ['0 of 4 match', '4 样里没有一样相符']; }),
      why: [`${t.n[0]} asks for: ${X.row(t, 0)}. Only one logo has all four.`, `${t.n[1]}要的是：${X.row(t, 1)}。只有一个标志四样都占。`] }; } });

const NB = [
  { s: ['bakery', '面包店'], rival: 'Tamsin', good: ['Hearthly', 'sugg'], long: 'Calloway and Daughters', sound: 'Tamsyn', desc: 'Best Bread Shop' },
  { s: ['tea house', '茶馆'], rival: 'Lumby', good: ['Morrowleaf', 'sugg'], long: 'Sablewood Brackwater Co', sound: 'Loomo', desc: 'Quality Tea House' },
  { s: ['bike courier', '自行车快递'], rival: 'Fennel', good: ['Pedalo', 'sugg'], long: 'Wrenfield Brothers Line', sound: 'Fenel', desc: 'Fast Bike Courier' },
  { s: ['stationery shop', '文具店'], rival: 'Kiln', good: ['Quillo', 'inv'], long: 'Bellweather and Oakmere', sound: 'Kyln', desc: 'Pens and Paper' },
  { s: ['juice bar', '果汁店'], rival: 'Zephra', good: ['Nimbu', 'inv'], long: 'Larkspur Juniper Orchard', sound: 'Zefra', desc: 'Fresh Juice Bar' },
  { s: ['flower shop', '花店'], rival: 'Pippin', good: ['Marlo', 'found'], long: 'Dovetail Sundry and Sons', sound: 'Pipin', desc: 'The Flower Shop' },
  { s: ['swim school', '游泳学校'], rival: 'Mossa', good: ['Tidewell', 'sugg'], long: 'Brackwater Halden House', sound: 'Mosa', desc: 'Kids Swim School' },
  { s: ['coffee roaster', '咖啡烘焙店'], rival: 'Arlow', good: ['Anchor', 'arb'], long: 'Calloway Oakmere Larkspur', sound: 'Arloe', desc: 'Good Coffee Beans' }
];
TK.NB = NB;
TK.add('name', { plate: 'strategy/name', n: ['Pick the name', '挑名字'],
  make(r, i, seed) { const b = C.shuffle(C.rng(seed + 7), NB)[i % NB.length], c = C.pick(r, MK.PAL)[0], len = X.letters;
    const opts = C.shuffle(r, [{ n: b.good[0], k: 'good' }, { n: b.long, k: 'long' }, { n: b.sound, k: 'sound' }, { n: b.desc, k: 'desc' }]);
    return { t: 'pick', brief: b, ask: ['Which name passes all three tests?', '哪个名字三道测试都过？'],
      text: [`A new ${b.s[0]} needs a name. The rival next door is called ${b.rival}. A name passes when it has at most ${T.long} letters, does not sound like the rival when said aloud, and is more than a description of the goods.`, `一家新开的${b.s[1]}要起名字。隔壁的对手叫 ${b.rival}。一个名字要过关，得做到三点：最多 ${T.long} 个字母；读出来不和对手一个音；不只是在描述商品。`],
      opts: opts.map(o => ({ fig: () => K.svg(170, 64, X.sign(o.n, 6, 8, 158, 48, c)), cap: [`${o.n} · ${len(o.n)} letters`, `${o.n} · ${len(o.n)} 个字母`], k: o.k })), ans: opts.findIndex(o => o.k === 'good'),
      per: opts.map(o => (o.k === 'good' ? [`${len(o.n)} letters, a different sound, ${X.KN[b.good[1]][0]}: passes all three`, `${len(o.n)} 个字母，读音不同，${X.KN[b.good[1]][1]}：三道都过`] : o.k === 'long' ? [`${len(o.n)} letters: more than ${T.long}`, `${len(o.n)} 个字母：超过 ${T.long} 个`]
        : o.k === 'sound' ? [`said aloud it is the same as ${b.rival}`, `读出来和 ${b.rival} 一个音`] : ['only describes the goods: anyone may use these words', '只是在描述商品：这些词谁都能用'])),
      why: [`${b.good[0]} has ${len(b.good[0])} letters, sounds nothing like ${b.rival}, and is ${{ sugg: 'a suggestive name', inv: 'an invented name', found: 'a founder’s name', arb: 'an arbitrary name' }[b.good[1]]}, which can be owned. Each of the others breaks one test.`, `${b.good[0]} 有 ${len(b.good[0])} 个字母，读音和 ${b.rival} 完全不同，属于占得住的那一类名字（${X.KN[b.good[1]][1]}）。其他三个各有一道测试没过。`] }; } });

/* lines: the one in voice, one too long, one that breaks the card's first rule, one that breaks its second */
const VB = [
  { name: 'Tidewell', s: ['swim school', '游泳学校'], t: 'sinc', l: [['We teach your child to float before anything else.', '我们先教你的孩子浮起来，再教别的。'],
    ['We believe that every single child who comes to you and to our pool deserves patient teachers and warm water every week.', '我们相信，每一个来到泳池的孩子，都值得你和我们一起，给他耐心的老师和每周一池温暖的水。'],
    ['Children learn to float first, then to swim.', '孩子们先学会浮起来，再学游泳。'], ['We teach your child to float first!', '我们先教你的孩子浮起来！']] },
  { name: 'Pedalo', s: ['bike courier', '自行车快递'], t: 'exci', l: [['Your parcel is already halfway there!', '你的包裹已经在半路上了！'],
    ['Your parcel is picked up, packed, strapped to a bike and raced across the whole city before lunch!', '你的包裹会被取走、装好、绑上自行车，然后赶在午饭之前飞快地穿过整座城市！'],
    ['Parcels fly across town in minutes!', '包裹几分钟就飞过全城！'], ['Your parcel leaves in five minutes.', '你的包裹五分钟后出发。']] },
  { name: 'Halden', s: ['savings bank', '储蓄银行'], t: 'comp', l: [['Open an account in 4 minutes. No paper needed.', '4 分钟开好账户，不用任何纸质材料。'],
    ['With 90 years behind us we have learned that an account should open quickly, simply and without a single sheet of paper.', '有了 90 年的经验，我们明白开一个账户应该又快又简单，而且连一张纸都不需要。'],
    ['Open an account in minutes. No paper needed.', '几分钟开好账户，不用任何纸质材料。'], ['Open an account in 4 minutes!', '4 分钟就能开好账户！']] },
  { name: 'Larkspur', s: ['flower shop', '花店'], t: 'soph', l: [['Flowers, cut this morning.', '今晨剪下的花。'],
    ['Every morning before the shop opens we walk the fields and cut the flowers that will stand in a room by noon.', '每天早上开门之前，我们走进花田，剪下那些中午就会摆进房间里的花。'],
    ['Our flowers are cut fresh for the shop each morning.', '我们的花每天早上为店里新鲜剪下。'], ['Fresh flowers today!', '今天有鲜花！']] },
  { name: 'Oakmere', s: ['furniture maker', '家具作坊'], t: 'rugg', l: [['Oak, glue and forty hours of work.', '橡木、胶水，再加四十个小时的活儿。'],
    ['Each table is cut from solid oak, glued by hand and left to settle for a week before it leaves the workshop door.', '每张桌子都用整块橡木切出来，手工上胶，再静置一个星期，然后才出作坊的门。'],
    ['The best oak tables anyone will ever own.', '人能拥有的最好的橡木桌。'], ['Solid oak, built to last!', '实打实的橡木，经久耐用！']] },
  { name: 'Nimbu', s: ['juice bar', '果汁店'], t: 'exci', l: [['Squeeze the day, your mango is waiting!', '把今天榨出汁来，你的芒果在等你！'],
    ['Come in today and you will find mango, lime, ginger and six more fruits waiting to be squeezed into your cup right now!', '今天就来吧，你会看到芒果、青柠、生姜，还有另外六种水果，正等着被榨进你的杯子里！'],
    ['Mango, lime and ginger, squeezed today!', '芒果、青柠和生姜，今天现榨！'], ['Your mango is squeezed while you wait.', '你的芒果，等着的工夫就榨好了。']] },
  { name: 'Quillo', s: ['stationery shop', '文具店'], t: 'sinc', l: [['We sharpen every pencil before it reaches you.', '每支铅笔，我们都削好了再交给你。'],
    ['We think that you should never have to hunt for a sharpener, so every pencil we sell is sharpened by us first.', '我们觉得你不应该到处去找卷笔刀，所以我们卖出的每一支铅笔，都会先替你削好。'],
    ['Every pencil leaves the shop sharpened.', '每支铅笔出店之前都削好了。'], ['We sharpen every pencil for you!', '每支铅笔我们都替你削好！']] },
  { name: 'Voltana', s: ['solar installer', '太阳能安装商'], t: 'comp', l: [['24 panels on the roof in 1 day.', '1 天之内，24 块板装上屋顶。'],
    ['Our crew of 6 arrives at dawn, fits every one of the panels and has the whole roof making power before the sun goes down.', '我们 6 个人的队伍天一亮就到，把每一块板都装好，赶在太阳落山之前让整个屋顶发电。'],
    ['Panels on the roof in a single day.', '一天之内，太阳能板装上屋顶。'], ['24 panels in 1 day!', '1 天装好 24 块板！']] }
];
TK.VB = VB;
const failN = (k, n, L) => (k === 'len' ? (L ? `${n} 个字：超过 ${X.VLIM[1]} 个` : `${n} words: more than ${X.VLIM[0]}`) : k === 'short' ? (L ? `${n} 个字：超过 ${X.VSHORT[1]} 个` : `${n} words: more than ${X.VSHORT[0]}`) : X.VR[k].no[L]);
const voicePer = (line, card, L) => { const n = X.count(line, L); let f = X.voiceFails(line, card, L); if (f.includes('len')) f = f.filter(k => k !== 'short'); return f.length ? f.map(k => failN(k, n, L)).join(L ? '；' : '; ') : (L ? `${n} 个字，三条规则都符合` : `${n} words, and all three rules kept`); };
TK.add('voice', { plate: 'strategy/voice', n: ['Keep the voice', '保持语气一致'],
  make(r, i, seed) { const b = C.shuffle(C.rng(seed + 9), VB)[i % VB.length], t = TR.find(x => x.id === b.t), card = X.VCARD[b.t], ix = C.shuffle(r, [0, 1, 2, 3]);
    return { t: 'pick', brand: b, ask: ['Which line is in this brand’s voice?', '哪一句是这个品牌的语气？'],
      text: [`${b.name} is a ${b.s[0]}. Its voice card says: ${t.n[0]}. 1. At most ${X.VLIM[0]} words. 2. ${X.VR[card[0]].n[0]} 3. ${X.VR[card[1]].n[0]}`, `${b.name} 是一家${b.s[1]}。它的语气卡上写着：${t.n[1]}。1. 不超过 ${X.VLIM[1]} 个字（数字算一个字，标点不算）。2. ${X.VR[card[0]].n[1]}3. ${X.VR[card[1]].n[1]}`],
      opts: ix.map(j => ({ cap: b.l[j], j })), ans: ix.indexOf(0), per: ix.map(j => [voicePer(b.l[j][0], card, 0), voicePer(b.l[j][1], card, 1)]),
      why: ['Only one line keeps all three rules on the card. A voice is a short list of things a brand always does and never does, so anyone who writes for it can check their own line.', '只有一句同时符合卡上的三条规则。语气就是一张短短的清单，写着品牌总是怎么做、从不怎么做，这样替它写字的人都能自己检查。'] }; } });

TK.proof('strategy', { id: 'gap', n: ['Find the gap', '找到空位'], tasks: ['pos'], q: 4 });
TK.proof('strategy', { id: 'fit', n: ['Dress the personality', '给个性穿上衣服'], tasks: ['fit'], q: 5 });
TK.proof('strategy', { id: 'say', n: ['Name and voice', '名字和语气'], tasks: ['name', 'voice'], q: 6 });

/* ================= sheet 08 · the identity system ================= */
const PALS = [['#0F6E8C', '#F3EDE0', '#F5C04A'], ['#1F3A93', '#EEF0F2', '#F26B38'], ['#14532D', '#EFE6D5', '#F2B632'], ['#5B2A86', '#F4EEF7', '#F2A3B3'], ['#7C2D12', '#F6EBDD', '#FBBF24'], ['#16181D', '#F1F1EE', '#E6007E']];
const PACKB = [['Tidewell', 'wave'], ['Halden', 'peak'], ['Fennel', 'leaf'], ['Orbita', 'orbit'], ['Kilnhouse', 'flame'], ['Pippin', 'heart']];
TK.add('palette', { plate: 'system/palette', n: ['Sixty, thirty, ten', '六十、三十、十'],
  make(r) { const cols = C.pick(r, PALS), [name, g] = C.pick(r, PACKB), spec = { k: 'combo', g, w: 11, box: 'none', c: cols[0], name, font: C.pick(r, ['geo', 'round', 'slab']) }, a0 = C.pick(r, [11, 13, 15, 45, 47, 49]), d0 = C.pick(r, [12, 14, 16, 54, 57, 60]), tg = T.share;
    return { t: 'tune', cols, spec, ask: [`Bring the palette to ${tg.join(', ')}.`, `把色板调到 ${tg.join('、')}。`],
      text: [`${name} is printing a new pack. Change the band and the badge until the main colour takes about ${tg[0]} percent of the front, the second ${tg[1]} and the accent ${tg[2]}, each within 5.`, `${name} 要印一款新包装。调整色带和圆徽，让主色大约占正面的 ${tg[0]}%，辅色 ${tg[1]}%，点缀色 ${tg[2]}%，每一种相差不超过 5。`],
      ctl: [{ id: 'a', k: 'r', min: 10, max: 50, step: 1, v: a0, n: ['Band height', '色带高度'], u: '%' }, { id: 'd', k: 'r', min: 10, max: 60, step: 1, v: d0, n: ['Badge width', '圆徽宽度'], u: '%' }], sol: { a: 30, d: 40 },
      fig: (L, s) => X.packFig(L, s, cols, spec),
      checks: s => { const v = X.shares(s.a, s.d), ok = X.shareOk(v); return X.SHN3.map((n, j) => ({ id: ['main', 'second', 'accent'][j], ok: ok[j], n, v: [`${v[j]}% (target ${tg[j] - 5} to ${tg[j] + 5})`, `${v[j]}%（目标 ${tg[j] - 5} 到 ${tg[j] + 5}）`], m: C.clamp(1 - Math.abs(v[j] - tg[j]) / 30, 0, 1) })); },
      why: ['The main colour now leads with about 60 percent, the second supports it with 30, and the accent stays rare at 10. Unequal shares are what make a palette look decided.', '现在主色以大约 60% 领头，辅色用 30% 托着它，点缀色只占 10%，所以显得稀少。用量不相等，色板才显得有主意。'] }; } });

const TYN = ['Tidewell', 'Pedalo', 'Halden', 'Quillo', 'Orbita', 'Fennel', 'Yarrow', 'Tessel'];
TK.add('type', { plate: 'system/type', n: ['Pair the type', '搭配字体'],
  make(r) { const name = C.pick(r, TYN), Hf = C.pick(r, ['slab', 'serif']), bd = C.pick(r, ['grot', 'geo', 'round']), third = C.pick(r, ['serif', 'slab', 'mono', 'round', 'geo', 'grot'].filter(f => f !== Hf && f !== bd));
    const opts = C.shuffle(r, [{ fs: r() < .5 ? [Hf, Hf, bd] : [Hf, bd, bd], k: 'good' }, { fs: [Hf, third, bd], k: 'three' }, { fs: [Hf, Hf, 'script'], k: 'script' }, { fs: [Hf, Hf, 'cond'], k: 'cond' }]);
    return { t: 'pick', ask: ['Which pairing follows both type rules?', '哪一组字体搭配两条规则都符合？'],
      text: ['A pairing passes when it uses at most two type families, and the body text is not set in a script or a condensed face.', '一组搭配要过关，得做到两点：最多用两个字族；正文不用手写体，也不用窄体。'],
      opts: opts.map(o => ({ fig: () => K.svg(150, 124, X.typePage(4, 4, 142, 116, o.fs, name, 1)), cap: [X.faces(o.fs, 0), X.faces(o.fs, 1)], k: o.k })), ans: opts.findIndex(o => o.k === 'good'),
      per: opts.map(o => { const k = X.typeCheck(o.fs), bn = MK.FONT[o.fs[2]].n; return !k.famOk ? [`${k.fam} families: more than 2`, `${k.fam} 个字族：超过 2 个`] : !k.bodyOk ? [`body text in a ${bn[0]} face, which is for headings only`, `正文用了${bn[1]}，它只能用在标题上`] : [`${k.fam} families, body in a ${bn[0]}: passes`, `${k.fam} 个字族，正文用${bn[1]}：过关`]; }),
      why: ['One family speaks up and one reads. A third family adds noise, and a script or condensed face tires the eye when it has to carry whole paragraphs.', '一个字族负责出声，一个负责阅读。第三个字族只会添乱，手写体和窄体要是扛起整段文字，眼睛会很累。'] }; } });

const IKN = { sw: ['stroke', '线粗'], rx: ['corner radius', '圆角'], ang: ['angle', '角度'] };
TK.add('icons', { plate: 'system/icons', n: ['Spot the stranger', '找出外来的那个'],
  make(r, i) { const set = { sw: C.pick(r, [1.5, 2]), rx: C.pick(r, [0, 3]), ang: C.pick(r, [30, 45, 60]) }, w = ['sw', 'rx', 'ang'][(i + C.int(r, 0, 2)) % 3], odd = { ...set }, kinds = C.sample(r, X.ICONS, 4), at = C.int(r, 0, 3);
    odd[w] = w === 'sw' ? (set.sw === 2 ? 1 : 3) : w === 'rx' ? (set.rx === 0 ? 5 : 0) : set.ang === 30 ? 65 : set.ang === 60 ? 25 : C.pick(r, [15, 75]);
    const of = j => (j === at ? odd : set), u = w === 'ang' ? '°' : '';
    return { t: 'pick', set, odd, ask: ['Which icon does not belong to the set?', '哪个图标不属于这一套？'],
      text: ['Three of these icons share one stroke weight, one corner radius and one angle. One breaks one of the three numbers.', '这些图标里有三个用的是同一种线粗、同一种圆角、同一个角度。有一个在这三个数里有一项不一样。'],
      opts: kinds.map((k, j) => ({ fig: () => K.svg(120, 96, K.grid(30, 12, 60, 60, 10, { op: .35 }) + X.icon(k, 30, 12, 60, of(j).sw, of(j).rx, of(j).ang)), cap: [X.iconLine(of(j).sw, of(j).rx, of(j).ang, 0), X.iconLine(of(j).sw, of(j).rx, of(j).ang, 1)] })), ans: at,
      per: kinds.map((k, j) => (j === at ? [`${IKN[w][0]} ${odd[w]}${u}: the set uses ${set[w]}${u}`, `${IKN[w][1]} ${odd[w]}${u}：这一套用的是 ${set[w]}${u}`] : ['matches the set', '和这一套一致'])),
      why: [`The set is drawn with stroke ${set.sw}, corner radius ${set.rx} and angle ${set.ang}°. The stranger has a different ${IKN[w][0]}: ${odd[w]}${u}.`, `这一套图标的线粗是 ${set.sw}，圆角是 ${set.rx}，角度是 ${set.ang}°。外来的那个${IKN[w][1]}不一样：${odd[w]}${u}。`] }; } });

const SKEY = ['c', 'font', 'round', 'pos'], SYSB = [['Tidewell', 'wave'], ['Halden', 'peak'], ['Fennel', 'leaf'], ['Orbita', 'orbit'], ['Kilnhouse', 'flame'], ['Pippin', 'heart'], ['Wrenfield', 'bird'], ['Voltana', 'bolt']];
const SVAL = { c: X.SYSC.map(c => c[0]), font: X.SYSF, round: [0, 1], pos: Object.keys(X.POSN) };
const mixS = (r, tgt, k) => { const keep = C.sample(r, SKEY, k), f = {}; for (const key of SKEY) f[key] = keep.includes(key) ? tgt[key] : C.pick(r, SVAL[key].filter(v => v !== tgt[key])); return f; };
TK.add('system', { plate: 'system/count', n: ['Does it belong?', '符合品牌规范吗？'],
  make(r) { const [name, g] = C.pick(r, SYSB), tgt = { c: C.pick(r, SVAL.c), font: C.pick(r, SVAL.font), round: C.int(r, 0, 1), pos: C.pick(r, SVAL.pos) }, ks = [C.pick(r, [4, 3]), ...C.pick(r, [[2, 1, 0], [2, 2, 1], [2, 1, 1], [1, 1, 0]])]; let fs;
    for (let n = 0; n < 80; n++) { fs = ks.map(k => mixS(r, tgt, k)); if (new Set(fs.map(f => JSON.stringify(f))).size === 4) break; }
    const ord = C.shuffle(r, [0, 1, 2, 3]), hits = f => X.sysMatch(f, tgt), sn = X.sysN(tgt, 0), sz = X.sysN(tgt, 1), sym = { k: MK.G[g].k, g, w: 11, box: 'none', c: tgt.c };
    const sheet = L => { const v = L ? sz : sn, px = tgt.pos[1] === 'l' ? 164 : 174, py = tgt.pos[0] === 't' ? 90 : 102;
      return K.svg(320, 116, K.cap(16, 20, L ? '品牌规范表' : 'brand sheet', { c: K.MAG }) + fit({ k: 'combo', g, w: 11, box: 'none', c: tgt.c, name, font: tgt.font, wt: 700, lay: 'h', cw: INK }, 78, 64, 124, 34) + K.line(150, 10, 150, 106, K.LINE)
        + K.rect(162, 10, 20, 20, tgt.c, { r: 2 }) + `<text x="160" y="54" font-family="${MK.FONT[tgt.font].f}" font-size="17" font-weight="700" fill="${INK}">Aa</text>` + K.rect(162, 62, 20, 20, tgt.c, { r: tgt.round ? 7 : 0 })
        + K.rect(162, 88, 20, 22, '#FFFFFF', { s: INK }) + K.rect(px, py, 6, 6, tgt.c)
        + v.map((x, j) => K.t(194, [24, 50, 76, 103][j], x, { sz: 10, c: INK, w: 600 })).join('')); };
    return { t: 'pick', tgt, ask: ['Which piece belongs to this brand’s system?', '哪一件属于这个品牌的系统？'],
      text: ['A piece belongs when at least 3 of these 4 match the brand sheet: colour, typeface, corner shape and logo corner.', '一件东西在颜色、字体、边角形状、标志位置这 4 样里，至少有 3 样和规范表相符，才算属于这个系统。'], fig: sheet,
      opts: ord.map(j => ({ fig: () => X.piece(fs[j], name, g), cap: [X.sysN(fs[j], 0).join(' · '), X.sysN(fs[j], 1).join(' · ')] })), ans: ord.indexOf(0),
      per: ord.map(j => { const h = hits(fs[j]), n = h.filter(Boolean).length, en = X.SYSK.filter((x, q) => h[q]).map(x => x[0]).join(', '), zh = X.SYSK.filter((x, q) => h[q]).map(x => x[1]).join('、'); return n ? [`${n} of 4 match: ${en}`, `4 样里 ${n} 样相符：${zh}`] : ['0 of 4 match', '4 样里没有一样相符']; }),
      why: [`The piece that belongs matches ${ks[0]} of 4. The others match 2 or fewer, so they read as another brand.`, `属于这个系统的那一件，4 样里有 ${ks[0]} 样相符。其他几件最多只有 2 样相符，看上去就是别的品牌。`] }; } });

TK.proof('system', { id: 'shares', n: ['Shares and pairs', '用量和搭配'], tasks: ['palette', 'type'], q: 4 });
TK.proof('system', { id: 'icons', n: ['Spot the stranger', '找出外来的那个'], tasks: ['icons'], q: 5 });
TK.proof('system', { id: 'belong', n: ['Does it belong?', '符合品牌规范吗？'], tasks: ['system'], q: 5 });

if (typeof module !== 'undefined') module.exports = TK;
})(typeof globalThis !== 'undefined' ? globalThis : this);
