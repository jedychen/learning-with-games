/* Make Your Mark: proofs. A proof is a short run of measured tasks on invented brands.
   A task makes a question from a random source. There are two shapes of question:

   pick  { t: 'pick', ask, fig?: L => html, opts: [{ fig?: L => html, cap?: [en, zh] }], ans, why: [en, zh], per?: [[en, zh], ...], after?: L => html }
         one answer is right by a stated rule. per gives each option its measured reason, shown after the answer. after is a picture shown with the explanation.
   tune  { t: 'tune', ask, ctl: [...], fig: (L, s) => html, checks: s => [{ id, ok, n: [en, zh], v: [en, zh], m: 0..1 }], blind?, sol: {...}, why }
         the learner moves the controls until every check passes. blind hides the numbers until Check is pressed (a judgement by eye).
         A control { id, k: 'xy', x: [lo, hi], y: [lo, hi] } is a point dragged on the picture itself; it sets s.x and s.y.

   Every task names the lesson plate that explains it. No DOM, so node can make every question and check its answer. */
(function (root) {
'use strict';
const C = root.MYM || require('./core.js'), MK = root.MK || require('./marks.js'), K = root.KIT || require('./kit.js'), LZ = root.LESSONS || require('./lessons.js');
const TK = { T: {}, P: {} }, T = C.STD, KS = MK.KINDS, KIND = LZ.KIND;
TK.add = (id, def) => { TK.T[id] = { id, ...def }; };
/* a proof of sheet ch: { id, n, tasks: [task ids], q: how many questions } */
TK.proof = (ch, def) => { (TK.P[ch] = TK.P[ch] || []).push({ ch, ...def }); };
TK.find = (ch, pid) => (TK.P[ch] || []).find(p => p.id === pid);
TK.all = () => LZ.ORDER.flatMap(ch => TK.P[ch] || []);
/* the questions of one run: task i of the proof, each from its own seed */
TK.run = (ch, pid, seed) => { const p = TK.find(ch, pid); return Array.from({ length: p.q }, (_, i) => { const id = p.tasks[i % p.tasks.length], q = TK.T[id].make(C.rng(seed * 97 + i * 13 + 1), i, seed); q.task = id; q.plate = q.plate || TK.T[id].plate; return q; }); };

/* a mark centred on a small sheet: what an answer card shows */
TK.card = (spec, o = {}) => { const W = o.W || 160, Hh = o.H || 110, [mw, mh] = MK.size(spec, o.lay), h = Math.min(Hh - (o.cap ? 40 : 24), (W - 24) * mh / mw, o.max || 80);
  return K.svg(W, Hh, K.lock(spec, W / 2, (Hh - (o.cap ? 16 : 0)) / 2 - h / 2, h, { lay: o.lay, mono: o.mono, bg: o.bg, cx: 1 }) + (o.cap ? K.t(W / 2, Hh - 8, o.cap, { a: 'middle', sz: 10, c: o.capC || K.MUT, w: 600 }) : ''), { bg: o.bg }); };
TK.pxf = (spec, n, label, o) => `<figure class="k-pxf">${K.px(spec, n, o)}<figcaption>${label}</figcaption></figure>`;
const two = v => C.round(v, 2);

/* ================= sheet 01 · kinds ================= */
/* chain links, an orbit and steps are half a picture: not fair where a picture is among the answers */
TK.plainAbs = make => { let s = make(); for (let i = 0; i < 30 && ['link', 'orbit', 'steps'].includes(s.g); i++) s = make(); return s; };
TK.add('kind', { plate: 'kinds/tell', n: ['Name the kind', '说出类型'],
  make(r, i) { const k = KS[(i + C.int(r, 0, 6)) % 7], spec = TK.plainAbs(() => MK.make(r, k)), opts = C.shuffle(r, [k, ...C.sample(r, KS.filter(x => x !== k), 3)]);
    return { t: 'pick', kind: k, spec, ask: ['Which kind of mark is this?', '这是哪一种标志？'], fig: () => TK.card(spec, { W: 320, H: 150, max: 96 }),
      opts: opts.map(x => ({ cap: KIND[x].n, k: x })), ans: opts.indexOf(k), why: KIND[k].by }; } });
const BRIEFS = [
  { name: 'Northwick Building Society', g: 'house', ans: 'letter', opts: ['letter', 'word', 'emb', 'masc'], t: ['Northwick Building Society has been lending to home buyers for ninety years. Its name has 24 letters. The mark goes on branch signs, letters and a banking app.', 'Northwick Building Society（诺斯维克建房互助会）九十年来一直为买房的人提供贷款。它的名字有 24 个字母。标志要用在营业厅招牌、信件和手机银行应用上。'],
    why: ['The name has 24 letters, far more than 16. A long name becomes initials: a lettermark.', '这个名字有 24 个字母，超过了本题采用的 16 个字母的上限。取各个词的首字母做成字母标，能让长名称在小尺寸下也容易辨认。'] },
  { name: 'Fennel', g: 'leaf', ans: 'combo', opts: ['combo', 'pict', 'abs', 'letter'], t: ['Fennel is a greengrocer that opens next month. Nobody has heard of it yet. The mark goes on the shop sign, paper bags and a delivery bike.', 'Fennel 是一家下个月开张的蔬果店，现在还没有人听说过它。标志要用在店招、纸袋和送货自行车上。'],
    why: ['A new brand nobody knows must show its name. Of these four, only the combination mark carries the whole name.', '新店刚开张，先得让顾客记住店名。四个选项中，只有组合标能把完整店名展示出来。'] },
  { name: 'Quillo', g: 'book', ans: 'pict', opts: ['pict', 'word', 'emb'], t: ['Quillo is a note-taking app. People meet its mark as a small square tile on a phone, and as a 16 px icon in a browser tab.', 'Quillo 是一款记笔记的应用。人们见到它的标志，多半是手机上的一个小方块，或者浏览器标签页里 16 像素的图标。'],
    why: ['It lives in a square at small sizes. A wordmark is too wide for a square and the letters inside an emblem vanish at 16 px. A plain symbol fits.', '图标的位置小，外框又接近正方形。横向字标太宽，徽章里的文字缩到 16 像素又看不清。这里用简洁的图形更合适。'] },
  { name: 'Ostrel', g: 'wave', ans: 'abs', opts: ['abs', 'word', 'emb', 'letter'], t: ['Ostrel runs ferries between eight countries that write in four different scripts. The mark must mean the same to passengers who cannot read Latin letters.', 'Ostrel 的渡轮往来于八个国家，这些国家用四种不同的文字。对不认识拉丁字母的乘客，这个标志也得是同一个意思。'],
    why: ['Across many scripts, letters are not read. Only a symbol with no words works everywhere.', '乘客使用不同的文字，未必都能读懂品牌名。选用不依赖文字的图形，更方便各地乘客识别。'] },
  { name: 'Lumby', g: 'bear', ans: 'masc', opts: ['masc', 'word', 'abs', 'emb'], t: ['Lumby is a children’s museum. It wants someone who can wave from posters, sit on badges and speak in the audio guide.', 'Lumby 是一家儿童博物馆。馆方想设计一个角色，能在海报上招手，印在胸章上，还能在语音导览里和小朋友说话。'],
    why: ['The brief asks for a character that waves and speaks. Only a mascot has a face.', '馆方需要一个能招手、能说话的角色，最合适的选择是吉祥物。'] },
  { name: 'Halden', g: 'peak', ans: 'emb', opts: ['emb', 'abs', 'masc', 'letter'], t: ['Halden is a brewery founded in 1887. It wants to look established and official on bottle caps and wooden crates, like a seal pressed into wax.', 'Halden 是一家创立于 1887 年的啤酒厂。它想在瓶盖和木箱上显得老牌、正式，像一枚按在蜡上的印章。'],
    why: ['Old, official, like a seal: that is an emblem, the name and the picture inside one shape. It will still need a simple version for small sizes.', '要表现老牌酒厂的历史感，可以把名称和图形融入同一个轮廓，做成印章般的徽章。用在瓶盖等小地方时，还得准备一个简化版。'] },
  { name: 'Zephra', g: 'spark', ans: 'word', opts: ['word', 'letter', 'abs', 'emb'], t: ['Zephra is a new clothing label. The name is short (6 letters) and unusual. It is used only on wide places: shop fronts, neck labels and bags. The owner wants nothing but the name.', 'Zephra 是一个新的服装品牌。名字短（6 个字母）而且少见。它只用在宽的地方：店面、领标和袋子。老板只想要名字，别的都不要。'],
    why: ['A short, unusual name on wide places needs nothing added: a wordmark. Initials would hide a name that is not yet known.', '品牌名简短又特别，使用位置也够宽，直接做成字标就很合适。如果只取首字母，顾客反而看不到这个新品牌的全名。'] },
  { name: 'Juniper Lane Community Credit Union', g: 'tree', ans: 'letter', opts: ['letter', 'word', 'emb', 'combo'], t: ['Juniper Lane Community Credit Union has five words in its name. Members see the mark on cards, cash machines and statements.', 'Juniper Lane Community Credit Union 的名字有五个词。会员在银行卡、取款机和对账单上看到这个标志。'],
    why: ['Five words is a long name (three words or more). It becomes initials. Every other kind here would have to carry all five words.', '这个名称有五个词，按本题的标准属于长名称。用首字母做成字母标最简洁，其他几个选项都得把五个词写全。'] },
  { name: 'Voltana', g: 'sun', ans: 'combo', opts: ['combo', 'abs', 'pict', 'masc'], t: ['Voltana started installing solar panels this year. Nobody knows the name. The mark goes on vans and uniforms and has to be spotted and then remembered.', 'Voltana 今年才开始安装太阳能板，还没有人知道这个名字。标志要用在货车和工作服上，要让人一眼看到，然后记住。'],
    why: ['An unknown name must be shown. Only the combination mark here carries the name next to its symbol.', '没人知道的名字必须亮出来。这里只有组合标在图形旁边带着名字。'] },
  { name: 'Nimbu', g: 'drop', ans: 'pict', opts: ['pict', 'word', 'letter', 'emb'], t: ['Nimbu sells bottled juice across Asia. Its labels are printed in six scripts, and the mark must stay the same on every one.', 'Nimbu 的瓶装果汁卖遍亚洲。标签用六种文字印刷，而标志在每一种上都得一模一样。'],
    why: ['Six scripts: any letters would have to change from label to label. A picture with no words stays the same.', '标签要用六种文字印刷。如果标志里也有文字，就得另外做六个版本。用一个不带文字的图形，就能让所有标签上的标志保持一致。'] }
];
TK.BRIEFS = BRIEFS;
/* the same invented brand drawn as each kind */
TK.asKind = (b, k, c) => { const name = b.name, short = name.split(' ')[0];
  return k === 'word' ? { k: 'word', name, font: 'geo', wt: 700, c } : k === 'letter' ? { k: 'letter', ini: name.includes(' ') ? MK.initials(name) : name[0], name, font: 'geo', wt: 800, box: 'round', c }
    : k === 'emb' ? { k: 'emb', name: name.length > 10 ? MK.initials(name) : name, caps: 1, g: MK.G[b.g].k === 'masc' ? 'spark' : b.g, w: 10, box: 'circle', font: 'grot', c } : k === 'combo' ? { k: 'combo', g: b.g, w: 10, box: 'none', c, name: short, font: 'geo', wt: 700, lay: 'h' }
    : k === 'masc' ? { k: 'masc', g: MK.G[b.g].k === 'masc' ? b.g : 'owl', box: 'none', c } : k === 'abs' ? { k: 'abs', g: b.g === 'wave' ? 'chev' : 'split', w: 10, box: 'none', c } : { k: 'pict', g: MK.G[b.g].k === 'masc' ? 'heart' : b.g, w: 10, box: 'none', c }; };
TK.add('brief', { plate: 'kinds/brief', n: ['Read the brief', '读懂需求'],
  make(r, i, seed) { const b = C.shuffle(C.rng(seed + 5), BRIEFS)[i % BRIEFS.length], c = C.pick(r, MK.PAL)[0], opts = C.shuffle(r, b.opts);
    return { t: 'pick', brief: b, ask: ['Which kind of mark fits this brief?', '哪一种标志适合这份需求？'], text: b.t, opts: opts.map(k => ({ fig: () => TK.card(TK.asKind(b, k, c), { cap: null }), cap: KIND[k].n, k })), ans: opts.indexOf(b.ans), why: b.why }; } });
TK.proof('kinds', { id: 'name', n: ['Name the kind', '说出类型'], tasks: ['kind'], q: 7 });
TK.proof('kinds', { id: 'brief', n: ['Read the brief', '读懂需求'], tasks: ['brief'], q: 5 });

/* ================= sheet 02 · the four tests ================= */
const CHK = { small: { n: ['Small', '缩小'], rule: [`At ${T.px} px nothing is thinner than ${T.minPx} px.`, `标志缩到 ${T.px} 像素时，最细的部分仍有至少 ${T.minPx} 像素宽。`] }, simple: { n: ['Simple', '简单'], rule: [`At most ${T.shapes} separate shapes.`, `最多 ${T.shapes} 个独立的形状。`] },
  cols: { n: ['Colours', '颜色'], rule: [`At most ${T.cols} colours.`, `最多 ${T.cols} 种颜色。`] }, mono: { n: ['One colour', '单色'], rule: ['No two parts are told apart by colour alone.', '没有只靠颜色区分的两个部分。'] } };
TK.CHK = CHK;
/* the numbers of a mark, as one line */
TK.factLine = (s, L) => { const f = MK.facts(s); return L ? `最细处 ${f.thin} / 100 · ${f.shapes} 个形状 · ${f.cols} 种颜色` : `thinnest part ${f.thin} / 100 · ${f.shapes} shape${f.shapes === 1 ? '' : 's'} · ${f.cols} colour${f.cols === 1 ? '' : 's'}`; };
const LINES = MK.GLYPHS.filter(g => MK.G[g].line && MK.G[g].k !== 'masc' && !['fan', 'cup', 'sun', 'steps'].includes(g));
TK.add('shrink', { plate: 'good/small', n: ['Which one survives at 16 px?', '哪个标志缩到 16 像素后仍然清晰？'],
  make(r) { const gs = C.sample(r, LINES, 3), pal = C.sample(r, MK.PAL, 3), good = C.int(r, 0, 2), specs = gs.map((g, i) => ({ k: MK.G[g].k, g, box: 'none', w: i === good ? C.pick(r, [8, 9, 10, 11]) : C.pick(r, [2, 3, 4]), c: pal[i][0] }));
    const th = s => MK.facts(s).thin;
    return { t: 'pick', specs, ask: [`Which mark still has every stroke at ${T.px} px?`, `哪个标志缩到 ${T.px} 像素后，每一笔都还能看清？`], opts: specs.map(s => ({ fig: L => TK.card(s, { cap: (L ? '最细处 ' : 'thinnest part ') + th(s) + ' / 100' }) })), ans: good,
      why: [`A part that is n hundredths of the mark’s height is n × ${T.px} ÷ 100 px thick at ${T.px} px. It needs to reach ${T.minPx} px, so n must be at least 6.25.`, `一个部分的粗细如果是标志高度的百分之 n，在 ${T.px} 像素下就是 n × ${T.px} ÷ 100 像素。它得达到 ${T.minPx} 像素，所以 n 至少是 6.25。`],
      per: specs.map(s => [`${th(s)} × 16 ÷ 100 = ${two(th(s) * .16)} px`, `${th(s)} × 16 ÷ 100 = ${two(th(s) * .16)} 像素`]), after: L => `<div class="k-pxs">${specs.map(s => TK.pxf(s, 16, two(th(s) * .16) + ' px', { mag: 5 })).join('')}</div>` }; } });
TK.add('mono', { plate: 'good/mono', n: ['Which one reads in one colour?', '哪个标志只用一种颜色印刷也看得清？'],
  make(r) { const gs = C.sample(r, MK.GLYPHS.filter(g => MK.G[g].k !== 'masc' && MK.G[g].thin(12) * .6 >= 6.25), 3), pal = C.sample(r, MK.PAL, 3), good = C.int(r, 0, 2), boxes = C.sample(r, ['circle', 'round', 'square', 'hex'], 3);
    const specs = gs.map((g, i) => (i === good ? { k: MK.G[g].k, g, box: boxes[i], w: 12, c: pal[i][0] } : r() < .5 ? { k: MK.G[g].k, g, box: boxes[i], w: 12, knock: 0, c: pal[i][0], c2: pal[i][1] } : { k: MK.G[g].k, g, box: boxes[i], w: 12, knock: 0, grad: 1, c: pal[i][0], c2: pal[i][1] }));
    return { t: 'pick', specs, ask: ['Which mark still reads when it is printed in one flat colour?', '只用一种平涂的颜色印刷时，哪个标志还看得清？'], opts: specs.map(s => ({ fig: () => TK.card(s) })), ans: good,
      why: ['Parts told apart only by colour melt together in one ink. The mark that survives has its symbol cut out of the shape, so a gap separates them.', '如果两部分只靠颜色区分，改成单色就会连成一片。另一个方案用镂空的方式表现图形，改成单色仍然看得清。'],
      per: specs.map(s => { const n = MK.check(s).mono.v; return n ? [`${n} part${n > 1 ? 's' : ''} told apart by colour alone`, `${n} 处只靠颜色区分`] : ['cut out: separated by a gap', '镂空：靠空隙分开']; }),
      after: () => `<div class="k-row3">${specs.map(s => TK.card(s, { mono: K.INK })).join('')}</div>` }; } });
const FL = Object.keys(MK.FLAWS);
TK.add('fault', { plate: 'good/look', n: ['Find the failed test', '找出没过的那一关'],
  make(r, i) { const flaw = FL[(i + C.int(r, 0, 3)) % 4], spec = MK.flawed(r, flaw), bad = MK.FLAWS[flaw], opts = MK.CHECKS, f = MK.facts(spec);
    return { t: 'pick', spec, flaw, ask: ['This mark fails exactly one of the four tests. Which one?', '这个标志有一项测试没通过。你能看出是哪一项吗？'], fig: L => TK.card(spec, { W: 320, H: 150, max: 100 }) + `<p class="pf-facts">${TK.factLine(spec, L)}</p>`,
      opts: opts.map(k => ({ cap: [CHK[k].n[0] + ': ' + CHK[k].rule[0], CHK[k].n[1] + '：' + CHK[k].rule[1]], k })), ans: opts.indexOf(bad),
      why: bad === 'small' ? [`Its thinnest part is ${f.thin} hundredths of its height: ${f.px} px at 16 px, under 1 px.`, `它最细的地方是高度的百分之 ${f.thin}：16 像素下只有 ${f.px} 像素，不到 1 像素。`] : bad === 'simple' ? [`It has ${f.shapes} separate shapes. The limit is ${T.shapes}.`, `它有 ${f.shapes} 个独立的形状，上限是 ${T.shapes} 个。`]
        : bad === 'cols' ? [`It uses ${f.cols} colours. The limit is ${T.cols}.`, `它用了 ${f.cols} 种颜色，上限是 ${T.cols} 种。`] : ['The symbol sits on the shape in a second colour with no gap between them. In one ink they become a single blob.', '图形用第二种颜色直接盖在外形上，两者之间没有空隙。单色时它们会变成一整块。'],
      after: L => (bad === 'mono' ? `<div class="k-row3">${TK.card(spec, { mono: K.INK, cap: L ? '单色' : 'one colour' })}</div>` : bad === 'small' ? `<div class="k-pxs">${TK.pxf(spec, 16, f.px + ' px')}</div>` : '') }; } });
/* A repair: a mark with several faults and the controls to mend it. */
const EXN = { rays: ['Rays', '射线'], ring: ['Hairline ring', '细线圈'], banner: ['Ribbon', '飘带'], beads: ['Beads', '圆珠'], shadow: ['Shadow', '投影'], shade: ['Highlight', '高光'] };
TK.meters = spec => { const k = MK.check(spec); return [
  { id: 'small', ok: k.small.ok, n: CHK.small.n, v: [`${k.small.v} px at 16 px (needs ${T.minPx})`, `16 像素下 ${k.small.v} 像素（需要 ${T.minPx}）`], m: Math.min(1, k.small.v / T.minPx) },
  { id: 'simple', ok: k.simple.ok, n: CHK.simple.n, v: [`${k.simple.v} shape${k.simple.v === 1 ? '' : 's'} (limit ${T.shapes})`, `${k.simple.v} 个形状（上限 ${T.shapes}）`], m: Math.min(1, T.shapes / k.simple.v) },
  { id: 'cols', ok: k.cols.ok, n: CHK.cols.n, v: [`${k.cols.v} colour${k.cols.v === 1 ? '' : 's'} (limit ${T.cols})`, `${k.cols.v} 种颜色（上限 ${T.cols}）`], m: Math.min(1, T.cols / k.cols.v) },
  { id: 'mono', ok: k.mono.ok, n: CHK.mono.n, v: k.mono.v ? [`${k.mono.v} part${k.mono.v > 1 ? 's' : ''} told apart by colour alone`, `${k.mono.v} 处只靠颜色区分`] : ['every part has its own gap', '各部分之间留有空隙'], m: 1 / (1 + k.mono.v) }]; };
/* the repair job for a flawed mark: base is the mark, ex the extras it starts with */
TK.repair = (base, ex, o = {}) => { const spec = s => ({ ...base, w: s.w, knock: s.cut ? 1 : 0, grad: s.grad ? 1 : 0, ex: ex.filter((k, i) => s['e' + i]) });
  const ctl = [{ id: 'w', k: 'r', min: 2, max: 14, step: 1, v: base.w, n: ['Stroke weight', '笔画粗细'] }, { id: 'cut', k: 't', n: ['Cut the symbol out', '把图形镂空'], v: 0 }, ...(base.grad ? [{ id: 'grad', k: 't', n: ['Gradient', '渐变'], v: 1 }] : []), ...ex.map((k, i) => ({ id: 'e' + i, k: 't', n: EXN[k], v: 1 }))];
  const sol = { w: 12, cut: 1, grad: 0 }; ex.forEach((k, i) => { sol['e' + i] = 0; });
  /* some symbols close up when their strokes are too heavy: take the first weight that passes */
  sol.w = [12, 11, 10, 9, 8, 13, 14, 7, 6].find(w => TK.meters(spec({ ...sol, w })).every(k => k.ok)) || 12;
  return { t: 'tune', ask: o.ask || ['Repair this mark until all four tests pass.', '把这个标志修到四关全过。'], text: o.text, ctl, sol, spec,
    fig: (L, s) => K.bench(spec(s), L),
    checks: s => TK.meters(spec(s)), why: ['A repair removes things. Nothing was added: the strokes got heavier, the extras left, and the symbol was cut out of its shape.', '修理就是往外拿东西。什么都没加：笔画变粗了，附加的东西拿走了，图形从外形里挖了出来。'] }; };
/* a symbol whose own gap is too small inside a badge can never pass, so it is never set as a repair */
const FIXABLE = g => ['circle', 'round', 'hex'].every(box => TK.meters({ k: MK.G[g].k, g, w: 12, box, knock: 1, grad: 0, ex: [], c: '#1F3A93', c2: '#F2B632', c3: '#C2261E', c4: '#9AA0A6' }).every(k => k.ok));
TK.add('fix', { plate: 'good/look', n: ['Repair the mark', '修好这个标志'],
  make(r, i) { if (i === 0) return TK.repair({ ...LZ.B.leafBad, k: 'pict', name: null }, ['rays', 'ring', 'banner', 'shadow'], { text: ['Morrowleaf’s owner made this at home. It fails all four tests.', 'Morrowleaf 的老板在家里做了这个标志。四关它一关都没过。'] });
    const g = C.pick(r, LINES.filter(x => x !== 'wave' && x !== 'steps' && x !== 'chev' && FIXABLE(x))), pal = C.pick(r, MK.PAL), ex = C.sample(r, ['rays', 'ring', 'banner', 'beads', 'shadow'], C.int(r, 2, 3));
    return TK.repair({ k: MK.G[g].k, g, w: C.pick(r, [2, 3, 4]), box: C.pick(r, ['circle', 'round', 'hex']), c: pal[0], c2: pal[1], c3: '#C2261E', c4: '#9AA0A6', grad: +(r() < .5) }, ex); } });
TK.proof('good', { id: 'shrink', n: ['Shrink it, print it', '缩小它，单色印它'], tasks: ['shrink', 'mono'], q: 6 });
TK.proof('good', { id: 'fault', n: ['Find the failed test', '找出没过的那一关'], tasks: ['fault'], q: 6 });
TK.proof('good', { id: 'fix', n: ['Repair the mark', '修好这个标志'], tasks: ['fix'], q: 2 });

root.TASKS = TK; if (typeof module !== 'undefined') module.exports = TK;
})(typeof globalThis !== 'undefined' ? globalThis : this);
