/* Make Your Mark: sheets 01 and 02. The kinds of mark, and the four tests a mark has to pass. */
(function (root) {
'use strict';
const C = root.MYM || require('./core.js'), MK = root.MK || require('./marks.js'), K = root.KIT || require('./kit.js'), LZ = root.LESSONS || require('./lessons.js');
const REAL = root.REAL || require('./real.js');
/* the credit of a real case: the real marks when they are shown (see real.js), the study's own credit when they are not */
const rsrc = (ids, old, more) => { if (!REAL.use(...ids)) return old; const x = REAL.src(...ids); return more ? [x[0] + ' ' + more[0], x[1] + more[1]] : x; };
/* is the mark shown from an artwork file (real-swap.js), not from the drawing in code? */
const isArt = id => !!(REAL.M[id] && REAL.M[id].art);
/* a real mark as large as fits in a box mw wide and mh high, centred */
const rfit = (id, cx, cy, mw, mh, o) => REAL.c(id, cx, cy, Math.min(mh, mw / REAL.M[id].w), o);

const { B, H, KIND } = LZ, G = '#0B6E4F', KS = MK.KINDS, T = C.STD;
const pxf = (spec, n, label, o) => `<figure class="k-pxf">${K.px(spec, n, o)}<figcaption>${label}</figcaption></figure>`, pxs = (...f) => `<div class="k-pxs">${f.join('')}</div>`;
const kindOpts = KS.map(k => KIND[k].n);
/* the mark of a kind, centred in a box */
const fit = (s, cx, cy, maxW, maxH, o = {}) => { const [W, Hh] = MK.size(s, o.lay), h = Math.min(maxH, maxW * Hh / W); return K.lock(s, cx, cy - h / 2, h, { ...o, cx: 1 }); };

/* ================= 01 · the kinds of mark ================= */
LZ.add({ id: 'kinds', plates: [
  { id: 'sign', k: 'idea', h: ['A mark says whose it is', '看见这个标志，你想到了谁？'],
    p: [['Long before anyone said logo, potters pressed a small sign into wet clay, masons cut one into stone, and shops hung one over the door. The sign said one thing: this is ours.', '早在“logo”这个词出现以前，陶工就会在湿泥上压出印记，石匠会在石头上刻下符号，店主也会在门口挂起招牌。人们一看就知道，这是谁做的，或是到了哪家店。'],
      ['A logo still has that one job. It identifies. It does not have to explain what the company sells, and the strongest ones do not try.', '今天，标志最重要的作用仍是让人认出品牌。它不一定要画出公司卖的东西，也能让人一眼认出是哪一家。'],
      ['Designers call the drawing itself a mark. A brand is larger: it is everything people come to expect when they see that mark.', '标志可以是图形、文字，也可以是两者的组合。品牌的含义更广，还包括人们看到标志时想起的经历，以及对这家公司的期待。']],
    fig: L => { const s = B.leafKinds.pict, cap = [['potter’s mark', '陶工的记号'], ['shop sign', '店铺招牌'], ['label', '标签'], ['app icon', '应用图标']];
      return K.svg(360, 240, K.line(20, 196, 340, 196, K.LINE)
        + K.path('M38 196C22 170 24 132 44 116V104H76V116C96 132 98 170 82 196Z', '#C98B5E') + K.rect(40, 98, 40, 8, '#B5764A', { r: 2 }) + K.m(s, 48, 140, 24, { mono: '#7A4A2A', bg: '#C98B5E' })
        + K.line(118, 60, 118, 196, K.INK, 2) + K.line(118, 70, 168, 70, K.INK, 2) + K.line(134, 70, 134, 84, K.INK, 1) + K.line(160, 70, 160, 84, K.INK, 1) + K.rect(124, 84, 46, 46, '#FFFFFF', { s: K.INK, sw: 1.5, r: 3 }) + K.m(s, 133, 93, 28)
        + K.rect(206, 126, 50, 70, '#DDE1E6', { s: K.INK, sw: 1.2, r: 4 }) + K.rect(204, 118, 54, 10, '#B8BEC6', { s: K.INK, sw: 1.2, r: 3 }) + K.rect(206, 144, 50, 36, '#FFFFFF') + K.m(s, 219, 150, 24)
        + K.phone(s, 284, 86, 110)
        + cap.map((c, i) => K.cap([60, 144, 231, 311][i], 216, c[L], { a: 'middle' })).join('') + K.cap(180, 28, L ? '载体变了，识别的作用没变' : 'the same sign, the same job', { a: 'middle', c: K.MAG })); } },
  { id: 'seven', k: 'how', h: ['One tea house, seven kinds of mark', '同一家茶馆，七种标志'],
    p: [['Morrowleaf is a tea house that does not exist. Press each kind to see the same brand drawn seven ways.', '假设有一家叫 Morrowleaf 的茶馆。依次点开下面的图，看看同一家茶馆的标志可以有哪七种设计。'],
      ['Under the picture is the one thing that decides the kind. Every other feature (colour, typeface, shape) is free to change.', '每张图下方都标出了判断类型的关键特征。试着想一想，如果换种颜色、字体或轮廓，它还属于这一类吗？']],
    ctl: [{ id: 'k', k: 's', o: kindOpts, v: 6, n: ['Kind', '类型'] }],
    fig: (L, s) => { const k = KS[s.k], sp = B.leafKinds[k];
      return K.svg(360, 240, K.crop(40, 22, 280, 132) + fit(sp, 180, 88, 240, 96)
        + K.cap(180, 176, KIND[k].n[L], { a: 'middle', c: K.MAG, sz: 12 })
        + KS.map((x, i) => { const cx = 36 + i * 48, w = x === 'word' || x === 'combo' ? 38 : 24; return fit(B.leafKinds[x], cx, 208, w, 24, { mono: x === k ? null : '#A9AEB6' }) + (x === k ? K.line(cx - 16, 228, cx + 16, 228, K.MAG, 2) : ''); }).join('')); },
    note: (L, s) => KIND[KS[s.k]].by[L] },
  { id: 'tell', k: 'how', h: ['Four questions tell them apart', '用四个问题判断标志类型'],
    p: [['Ask the questions in this order and stop at the first yes. A face makes it a mascot, whatever else is there.', '这道练习可以按顺序来判断。遇到第一个答案为“是”的问题，就沿着对应的分支往下看。比如，只要标志里有一张角色的脸，这里就把它归为吉祥物。'],
      ['Letters together with a picture come in two forms: inside one shape (an emblem), or side by side (a combination mark).', '如果既有文字又有图形，就看两者怎么组合。文字和图形融在同一个轮廓里的是徽章，能拆开独立使用的是组合标。'],
      ['Letters alone: the whole name is a wordmark, initials are a lettermark. A picture alone: of a real thing it is pictorial, of nothing it is abstract.', '只有文字时，完整写出品牌名的是字标，取首字母的是字母标。只有图形时，能认出具体事物的是图形标，用抽象形状表达的是抽象标。']],
    fig: L => { const q = [[['A face?', '有一张脸吗？'], ['masc']], [['Letters with a picture?', '字和图在一起吗？'], ['emb', 'combo']], [['Only letters?', '只有字吗？'], ['word', 'letter']], [['Only a picture?', '只有图吗？'], ['pict', 'abs']]];
      const sub = { emb: ['in one shape', '在同一外形里'], combo: ['side by side', '并排'], word: ['whole name', '完整名字'], letter: ['initials', '首字母'], pict: ['of a thing', '画的是东西'], abs: ['of nothing', '不描绘具体事物'], masc: ['yes', '是'] };
      return K.svg(360, 240, q.map(([ask, ks], i) => { const y = 8 + i * 58; return K.rect(8, y, 344, 50, i % 2 ? K.PAPER : K.SOFT, { r: 4 }) + K.circ(24, y + 25, 10, K.INK) + K.t(24, y + 29, i + 1, { a: 'middle', c: '#FFF', w: 700 }) + K.t(42, y + 29, ask[L], { f: 'sans', sz: 12.5, c: K.INK, w: 600 })
          + ks.map((k, j) => { const x = (ks.length === 1 ? 262 : 216) + j * 92; return fit(B.leafKinds[k], x, y + 13, k === 'word' || k === 'combo' ? 60 : 22, 22) + K.t(x, y + 35, sub[k][L], { a: 'middle', sz: 8.5 }) + K.t(x, y + 46, KIND[k].n[L], { a: 'middle', sz: 9, c: K.MAG, w: 700 }); }).join(''); }).join('')); } },
  { id: 'use', k: 'why', h: ['Each kind is good at something', '每种类型各有所长'],
    p: [['A mark has to say the name, fit a square (an app tile, a profile picture) and survive at 16 pixels. No single kind does all three.', '有时标志得让人读出品牌名，有时要放进头像或应用图标的小方格，有时缩到 16 像素还得看得清。不同类型各有所长，选之前先想想哪项最重要。'],
      ['That is why most brands own more than one piece: a name for where there is room, a symbol or one letter for where there is none.', '所以，品牌通常会准备几个版本。店招够宽，可以写出全名。手机图标空间有限，就改用图形或一个字母。'],
      ['The little picture on the right is the mark drawn at its real 16 pixels and enlarged, so you see each pixel.', '右边先把标志缩到 16 像素，再放大给你看。仔细观察，哪些笔画已经连在一起了？']],
    ctl: [{ id: 'k', k: 's', o: kindOpts, v: 0, n: ['Kind', '类型'] }],
    fig: (L, s) => { const k = KS[s.k], sp = B.leafKinds[k], says = ['word', 'emb', 'combo'].includes(k), sq = k !== 'word' && k !== 'combo', small = k !== 'word' && MK.check(k === 'combo' ? B.leafKinds.pict : sp).small.ok;
      const col = (x, label, ok, body) => H.panel(x, 20, 108, 150, label) + body + K.badge(x + 54, 190, ok, 11);
      return K.svg(360, 240, col(10, L ? '说出名字' : 'says the name', says, fit(sp, 64, 100, 92, 80))
        + col(126, L ? '放进方格' : 'fits a square', sq, K.rect(150, 66, 60, 60, sq ? '#FFFFFF' : '#FFFFFF', { s: K.LINE, r: 13 }) + (sq ? K.m(K.icon(sp), 158, 74, 44) : fit(sp, 180, 96, 54, 40)))
        + col(242, L ? '16 像素可用' : 'works at 16 px', small, K.tab(k === 'word' ? { ...sp, k: 'pict', g: null } : sp, 250, 54, 92, '') + (k === 'word' ? K.lock(sp, 266, 66, 5) : '') + K.t(296, 120, L ? '标签页图标' : 'browser tab', { a: 'middle', sz: 9 }))
        + K.cap(180, 226, KIND[k].n[L], { a: 'middle', c: K.MAG, sz: 12 })) + pxs(pxf(k === 'word' ? sp : k === 'combo' ? B.leafKinds.pict : sp, 16, L ? '16 像素，放大 6 倍' : '16 px, shown 6×', k === 'word' ? { lay: 'word', mag: 3 } : {})); },
    note: (L, s) => [['Says the name, but it is far too wide for a square: at 16 px its letters are 3 px tall. It needs one letter for small places.', '字标能让人读出店名，但横着排太宽。把它放进 16 像素的方框，每个字母就只剩 3 像素高了。可以另外设计一个只用首字母的版本。'],
      ['Fits a square and survives small. It does not say the name, so it only works once people know what the letters stand for.', '字母标能放进方框，缩小后也很清楚。不过，顾客得先知道这几个字母代表哪个品牌，才能认出你。'],
      ['Fits a square and crosses every language. It cannot say the name, so a new brand must show the name beside it for years.', '图形标适合方形图标，也不受语言限制。可顾客第一次看见一片叶子，怎么知道茶馆叫什么呢？新品牌往往要把店名和图形一起用上好几年。'],
      ['The same strengths and the same weakness as a picture, and it has to be taught from zero: nobody knows what three arcs mean.', '抽象标也能放进小方框，但比图形标更难让人猜出含义。第一次看到这三道弧线，你会想到茶馆吗？'],
      ['Friendly and flexible, and it fits a square. It does not say the name, and it needs a calm version for serious moments.', '吉祥物看起来很亲切，还能换动作、换表情。可它没告诉顾客店名。用在正式文件上时，也许还要另画一个表情和动作都更稳重的版本。'],
      ['Says the name and fits a square, but the name inside is too small to read at 16 px. An emblem always needs a simpler small version.', '徽章既能写出店名，又能放进方框。不过，缩到 16 像素时，里面的字就读不清了。最好再准备一个省去小字的简化版。'],
      ['The safest start: the name is there, and the symbol can leave on its own for squares and small sizes. Together they do not fit a square.', '刚开业的茶馆可以先考虑组合标。招牌上图形和店名并排，顾客能读到店名。做头像时，单独取出图形，就不会因为横排太宽而挤在一起。']][s.k][L] },
  { id: 'brief', k: 'how', h: ['The brief chooses the kind', '由需求来选类型'],
    p: [['A designer does not pick a kind by taste. One fact in the brief usually decides it. These six rules are the ones this game uses.', '客户说的哪句话最能帮你选对标志类型？下面这六种情况，是本游戏选型练习的判断依据。'],
      ['A long name (more than 16 letters, or three words and more) becomes initials. A new brand nobody knows must show its name. Anything that lives in an app needs a symbol or one letter that fits a square.', '先看品牌名。超过 16 个字母，或者有三个词以上，可以取首字母做字母标。新品牌还没人认识，最好让顾客看到全名。如果还要做应用图标，就得准备一个能放进方框的图形或字母。'],
      ['Sold across many languages: a symbol with no words. Made for children or fans: a mascot. Old, official or handmade: an emblem, with a simple version for small sizes.', '再看顾客是谁。顾客使用多种文字时，可以选不带字的图形。想和孩子或粉丝互动，可以设计吉祥物。想体现悠久的历史、正式的身份或手工传统，可以选徽章，再为小尺寸另做简化版。']],
    fig: L => { const r = [[['long name', '名字很长'], ['more than 16 letters', '超过 16 个字母'], B.north], [['new, unknown', '全新，没人认识'], ['the name must show', '必须亮出名字'], B.leaf], [['lives in an app', '放在应用里'], ['must fit a square', '要放进方格'], B.leafKinds.letter],
        [['many languages', '多种语言'], ['no words at all', '完全不用字'], B.leafKinds.pict], [['children, fans', '孩子、粉丝'], ['a character', '一个角色'], B.lumo], [['old or official', '老牌、官方、手工'], ['a seal', '一枚印章'], B.halden]];
      return K.svg(360, 240, r.map(([a, b, sp], i) => { const x = 8 + (i % 3) * 116, y = 8 + Math.floor(i / 3) * 116; return K.rect(x, y, 108, 108, K.SOFT, { r: 4 }) + K.cap(x + 54, y + 16, a[L], { a: 'middle', c: K.INK, sz: 9.5 }) + fit(sp.lay ? { ...sp } : sp, x + 54, y + 54, 84, 44, { lay: sp.k === 'masc' ? 'icon' : undefined }) + K.t(x + 54, y + 98, b[L], { a: 'middle', sz: 9, c: K.MAG, w: 700 }); }).join('')); } },
  { id: 'real', k: 'real', h: ['A man made of tyres', '一个用轮胎堆成的人'],
    p: [['At an exhibition in Lyon in 1894 the Michelin brothers saw a stack of tyres at their stand, and Édouard remarked that with arms it would look like a man. In 1898 the poster artist O’Galop (Marius Rossillon) drew that man for them.', '1894 年在里昂的一个博览会上，米其林兄弟看到自家展位上堆着一摞轮胎，爱德华说，要是加上胳膊，它就像个人。1898 年，海报画家奥加洛普（马里于斯·罗西永）替他们把这个人画了出来。'],
      ['The tyre man, called Bibendum, is among the oldest trademarks still in use. He has been redrawn many times: slimmer, friendlier, with fewer rings. He is still recognised at once.', '这个轮胎人有个名字，叫必比登。后来，设计师把他画得更瘦了，表情也更亲切，身上的轮胎还少了几圈。可一看到那一圈圈轮胎，你还是能认出他。如今，他仍是沿用至今的老商标之一。'],
      ['That is what a mascot is good at. A character can change with the times and stay itself, because people remember who he is, not the exact drawing.', '吉祥物就像一位老朋友。换了衣服、换了姿势，只要保留最有辨识度的特征，人们照样能认出他。']],
    src: rsrc(['bibendum1898', 'bibendum_later'], ['After O’Galop, the Michelin tyre man, 1898. A study of the idea drawn by the game, not the trademark.', '仿奥加洛普，米其林轮胎人，1898 年。这是游戏为说明这个想法而画的示意图，不是商标本身。'], isArt('bibendum1898') && isArt('bibendum_later') ? null : isArt('bibendum1898') ? ['The later figure is drawn by hand in code: the build of the man, not the lines of the logo.', '后来的那个人物是用代码手工画的：画的是这个人的构造，不是标志上的线条。'] : ['Both figures are drawn by hand in code: the build of the man, not the lines of the poster.', '两个人物都是用代码手工画的：画的是这个人的构造，不是海报上的线条。']),
    fig: L => { if (REAL.use('bibendum1898', 'bibendum_later')) return K.svg(360, 240, rfit('bibendum1898', 86, 122, 132, 164) + rfit('bibendum_later', 268, 122, 164, 164) + K.path('M160 120H182M174 112l8 8l-8 8', '', { s: K.MAG, sw: 1.5 }) + K.cap(86, 222, L ? '1898：圈很多' : '1898: many rings', { a: 'middle' }) + K.cap(268, 222, isArt('bibendum_later') ? (L ? '2017：圈更少' : '2017: fewer rings') : L ? '后来：圈更少' : 'later: fewer rings', { a: 'middle' }) + K.cap(180, 24, L ? '奥加洛普，1898' : 'O’Galop, 1898', { a: 'middle', c: K.MAG }));
      const man = (x, n, c) => { let o = ''; for (let i = 0; i < n; i++) o += `<ellipse cx="${x}" cy="${86 + i * (88 / n)}" rx="${26 - Math.abs(i - (n - 1) / 2) * (14 / n)}" ry="${(88 / n) * .56}" fill="#FFFFFF" stroke="${c}" stroke-width="2.2"/>`;
        return o + K.circ(x, 62, 15, '#FFFFFF', { s: c, sw: 2.2 }) + K.circ(x - 5, 60, 2, c) + K.circ(x + 5, 60, 2, c) + K.path(`M${x - 26} 98Q${x - 46} 90 ${x - 50} 70M${x + 26} 98Q${x + 46} 106 ${x + 50} 124`, '', { s: c, sw: 7 }) + K.path(`M${x - 10} 176V198M${x + 10} 176V198`, '', { s: c, sw: 9 }); };
      return K.svg(360, 240, man(100, 9, K.INK) + man(260, 5, K.INK) + K.path('M150 120H206M198 112l8 8l-8 8', '', { s: K.MAG, sw: 1.5 }) + K.cap(100, 222, L ? '早期：圈很多' : 'early: many rings', { a: 'middle' }) + K.cap(260, 222, L ? '后来：圈更少' : 'later: fewer rings', { a: 'middle' }) + K.cap(180, 24, L ? '仿奥加洛普，1898' : 'after O’Galop, 1898', { a: 'middle', c: K.MAG })); } },
  { id: 'fault', k: 'fault', h: ['Three common wrong choices', '三种常见的选错'],
    p: [['A symbol alone for a brand nobody knows. The sign looks elegant and people walk past asking what the place is called. Famous brands dropped their names only after decades of showing them.', '新品牌只用图形，招牌虽然雅致，路过的人却不知道怎么称呼这家店。许多知名品牌也是把名字和图形一起用了几十年，才逐渐省去名字。'],
      ['An emblem as the only version. On a van it is handsome. In a browser tab the ring of letters becomes a grey smudge.', '只准备了一版徽章。印在货车上，围着图案的店名清清楚楚。缩成浏览器标签页图标，那一圈字就糊成了灰边。'],
      ['A wordmark squeezed into a square. The letters shrink until nobody can read them. Use the first letter or a symbol instead.', '把一整行店名塞进方形图标，字母小得看不清。换成首字母或单独的图形，反而更容易认出来。']],
    fig: L => { const cols = [[B.leafKinds.pict, B.leaf, ['symbol alone', '只有图形']], [B.halden, { k: 'pict', g: 'peak', box: 'none', c: '#1F3A93' }, ['only an emblem', '只有徽章']], [B.leafKinds.word, B.leafKinds.letter, ['squeezed wordmark', '硬塞的字标']]];
      return K.svg(360, 240, cols.map(([bad, good, cp], i) => { const x = 8 + i * 116;
        const body = i === 0 ? K.shop(bad, x + 8, 30, 92, { lay: 'icon' }) + K.shop(good, x + 8, 136, 92) : i === 1 ? K.tab({ ...bad, k: 'pict', g: null }, x + 8, 56, 92, '') + K.m(bad, x + 24, 65, 16) + K.tab(good, x + 8, 160, 92, '') : K.rect(x + 32, 40, 44, 44, '#FFFFFF', { s: K.LINE, r: 10 }) + fit(bad, x + 54, 62, 38, 30) + K.m({ ...good, box: 'round' }, x + 32, 146, 44);
        return K.cap(x + 54, 18, cp[L], { a: 'middle', c: K.INK }) + K.rect(x, 26, 108, 96, K.SOFT, { r: 4 }) + K.rect(x, 130, 108, 96, K.SOFT, { r: 4 }) + body + K.badge(x + 96, 38, 0, 8) + K.badge(x + 96, 142, 1, 8); }).join('')); } },
  { id: 'look', k: 'look', h: ['What the proofs will ask', '校样会问什么'],
    p: [['Proof one shows a mark and asks its kind. Use the four questions in order: a face, letters with a picture, only letters, only a picture.', '第一组练习要你辨认标志类型。按顺序观察，标志里有角色的脸吗？文字和图形同时出现吗？还是只有文字，或只有图形？'],
      ['Proof two gives a short brief and asks which kind fits. Look for the one deciding fact: the length of the name, whether anyone knows the brand, where it must live, who it is for.', '第二组练习要你根据客户的需求选择标志。先找关键线索，比如品牌名有多长、顾客是否熟悉它、标志会用在哪里，以及主要给谁看。'],
      ['Every answer comes with the rule that decided it, and a wrong answer links back to the picture that explains it.', '每道题都会说明选择的理由。如果答错了，可以点开链接，回到相应的图解。']],
    fig: L => K.svg(360, 240, KS.map((k, i) => { const x = 10 + (i % 4) * 86 + (i > 3 ? 43 : 0), y = i > 3 ? 126 : 16; return K.rect(x, y, 80, 96, K.SOFT, { r: 4 }) + fit(B.leafKinds[k], x + 40, y + 40, 64, 48) + K.cap(x + 40, y + 84, KIND[k].n[L], { a: 'middle', c: K.INK, sz: 8 }); }).join('')) }
] });

/* ================= 02 · what makes a mark good ================= */
const BAD = B.leafBad, GOOD = B.leaf, SIZES = [128, 64, 48, 32, 24, 16];
const fanAt = w => ({ k: 'abs', g: 'fan', w, box: 'none', c: '#1F3A93' });
const extrasOf = s => ['rays', 'ring', 'banner', 'beads'].filter((k, i) => s['e' + i]);
LZ.CARD = L => { const rows = [[['small', '缩小'], [`at ${T.px} px, nothing thinner than ${T.minPx} px`, `缩到 ${T.px} 像素，最细处仍有 ${T.minPx} 像素宽`]], [['simple', '简单'], [`at most ${T.shapes} separate shapes`, `最多 ${T.shapes} 个独立的形状`]], [['colours', '颜色'], [`at most ${T.cols} colours`, `最多 ${T.cols} 种颜色`]], [['one colour', '单色'], ['no two parts told apart by colour alone', '没有只靠颜色区分的两个部分']]];
  return rows.map(([a, b], i) => K.rect(14, 16 + i * 54, 332, 46, i % 2 ? K.PAPER : K.SOFT, { r: 4 }) + K.reg(38, 39 + i * 54, 9, K.MAG) + K.t(60, 36 + i * 54, a[L].toUpperCase(), { f: 'disp', sz: 13, c: K.INK, ls: '.06em' }) + K.t(60, 52 + i * 54, b[L], { f: 'sans', sz: 11, c: K.MUT })).join(''); };
LZ.add({ id: 'good', plates: [
  { id: 'wall', k: 'idea', h: ['A good mark survives', '好标志经得起折腾'],
    p: [['On the left is the logo the owner of Morrowleaf made at home. At poster size it looks rich. Shrink it to a browser tab or print it in one ink, and it falls apart.', '左边是 Morrowleaf 茶馆老板自己画的标志。放大到海报上，叶子周围的装饰清晰可见。可把它缩成浏览器标签页图标，再试试单色印刷，原先的细节还能看清多少？'],
      ['The version on the right has much less in it, and it survives everything.', '右边的版本去掉了不少装饰。把两版放在一起比较，看看哪一版缩小后还能认出原来的图案。'],
      ['A mark is not judged on a white page at full size. It is judged where it has to live. This game uses four tests for that, each with a number. They are working defaults that most identity designers would recognise, not laws.', '看标志好不好用，最直接的办法就是把它放到实际场景里试一试。接下来有四项测试，每一项都有具体的评分标准。实际项目中，还要看客户准备把标志用在哪里。']],
    fig: L => K.svg(360, 240, K.cap(92, 20, L ? '老板自己做的' : 'home-made', { a: 'middle', c: K.NO }) + K.cap(268, 20, L ? '修好的' : 'repaired', { a: 'middle', c: K.OK }) + K.line(180, 10, 180, 230, K.LINE)
        + fit(BAD, 92, 70, 160, 62) + fit(GOOD, 268, 70, 150, 50)
        + K.cap(92, 128, L ? '单色印刷' : 'printed in one ink', { a: 'middle' }) + K.cap(268, 128, L ? '单色印刷' : 'printed in one ink', { a: 'middle' })
        + fit(BAD, 92, 178, 160, 62, { mono: K.INK }) + fit(GOOD, 268, 178, 150, 50, { mono: K.INK }))
      + pxs(pxf(BAD, 16, L ? '16 像素' : '16 px', { mag: 5 }), pxf(GOOD, 16, L ? '16 像素' : '16 px', { mag: 5 })) },
  { id: 'small', k: 'how', h: ['Test one: make it small', '第一关：把它缩小'],
    p: [['Drag the slider. Both marks stay the same size on your screen, but they are drawn with fewer and fewer pixels, exactly as a real small logo is.', '拖动滑块，逐渐降低图标的分辨率。为了让你看清变化，画面里的两个标志始终一样大，但组成它们的像素会越来越少。'],
      ['The fine rays and the hairline ring are thinner than one pixel long before 16 px, so the screen can only smear them into grey.', '注意看周围的射线和细圆环。还没缩到 16 像素，它们就已经窄到不足 1 像素，看起来只剩下一片灰影。'],
      [`The rule: at ${T.px} px, the size of a browser tab icon, no stroke and no gap is thinner than ${T.minPx} px. The same number gives every mark its minimum size.`, `本题把标志缩到 ${T.px} 像素，也就是浏览器标签页图标的常见尺寸。此时笔画和空隙都要至少有 ${T.minPx} 像素宽。知道最细的地方占多大比例，就能反推出标志可以缩到多小。`]],
    ctl: [{ id: 'n', k: 'r', min: 0, max: 5, step: 1, v: 0, n: ['Size', '尺寸'], show: v => SIZES[v] + ' px' }],
    fig: (L, s) => { const n = SIZES[s.n], mag = 128 / n; return pxs(pxf(BAD, n, (L ? '老板自己做的 · ' : 'home-made · ') + n + ' px', { mag }), pxf(GOOD, n, (L ? '修好的 · ' : 'repaired · ') + n + ' px', { mag })); },
    note: (L, s) => { const n = SIZES[s.n], a = C.round(MK.facts(BAD).thin * n / 100), b = C.round(MK.facts(GOOD).thin * n / 100); return L ? `缩到 ${n} 像素后，原稿最细处宽 ${a} 像素，修改稿最细处宽 ${b} 像素。` : `Thinnest part at ${n} px: home-made ${a} px, repaired ${b} px.`; } },
  { id: 'stroke', k: 'how', h: ['Thick enough, and not too thick', '够粗，又不能太粗'],
    p: [['This mark is three arcs. Change the weight of the stroke and watch the 16 px picture.', '这个标志由三道弧线组成。试着把笔画逐渐加粗，同时观察旁边 16 像素的图标。线条是不是越粗越好？'],
      ['Too thin, and the arcs fade. Too thick, and the gaps between them close and the three arcs become one lump. A gap is a shape too.', '笔画太细，弧线就看不清。笔画太粗，弧线之间的空隙又会消失，三道弧线连成一片。设计时别忘了，留白也有形状。'],
      ['Only the weights where the stroke and the gap are both at least 1 px pass. That window is narrower than most people expect.', '观察滑块能停在哪几个位置。只有当弧线和弧线之间的空隙都至少有 1 像素宽时，这个图标才算过关。']],
    ctl: [{ id: 'w', k: 'r', min: 2, max: 14, step: 1, v: 3, n: ['Stroke weight', '笔画粗细'] }],
    fig: (L, s) => { const sp = fanAt(s.w), st = s.w * .16, gp = (16 - s.w) * .16, ok = st >= 1 && gp >= 1;
      return K.svg(360, 200, K.m(sp, 30, 20, 150) + K.dim(196, 96 - 0, 196, 96 - 0, null) + K.cap(270, 40, L ? '16 像素时' : 'at 16 px', { a: 'middle', c: K.INK })
        + K.t(214, 70, (L ? '笔画 ' : 'stroke ') + C.round(st) + ' px', { sz: 13, c: st >= 1 ? K.OK : K.NO, w: 700 }) + K.t(214, 92, (L ? '空隙 ' : 'gap ') + C.round(Math.max(0, gp)) + ' px', { sz: 13, c: gp >= 1 ? K.OK : K.NO, w: 700 })
        + K.badge(232, 130, ok, 14) + K.t(254, 135, ok ? (L ? '过关' : 'passes') : (L ? '不过关' : 'fails'), { sz: 13, c: ok ? K.OK : K.NO, w: 700 })
        + K.cap(105, 190, (L ? '粗细 ' : 'weight ') + s.w + ' / 100', { a: 'middle', c: K.MAG })) + pxs(pxf(sp, 16, L ? '16 像素，放大 6 倍' : '16 px, shown 6×', {})); } },
  { id: 'simple', k: 'how', h: ['Test two: count the shapes', '第二关：数一数形状'],
    p: [['Switch the extras off one at a time and watch the count. A leaf in a circle is three shapes. With every extra switched on this one has 28. The home-made logo had 19.', '依次关掉各项装饰，看看图形数量怎么变。全部打开时，图中有 28 个形状。只保留圆形和叶子时，就剩 3 个了。作为对照，老板的原稿里有 19 个形状。'],
      [`Every extra is one more thing to remember and one more thing to lose when the mark gets small. The rule here: at most ${T.shapes} separate shapes.`, `每加一个图案，顾客就多一个要记的细节。缩小标志时，这些细节还可能消失。本题把独立形状的数量限制在 ${T.shapes} 个以内。`],
      ['Designers allow one exception: a plain repeat. A row of equal stripes is read as one idea, not as eight shapes.', '如果几道相同的条纹整齐排列，人眼往往会把它们当成一组。所以这类简单重复的图案只计一次。']],
    ctl: [{ id: 'e0', k: 't', n: ['Rays', '射线'], v: 1 }, { id: 'e1', k: 't', n: ['Ring', '细线圈'], v: 1 }, { id: 'e2', k: 't', n: ['Ribbon', '飘带'], v: 1 }, { id: 'e3', k: 't', n: ['Beads', '圆珠'], v: 1 }],
    fig: (L, s) => { const sp = { k: 'pict', g: 'leaf', w: 10, box: 'circle', c: G, c3: '#C2261E', ex: extrasOf(s) }, n = MK.facts(sp).shapes, ok = n <= T.shapes;
      return K.svg(360, 200, K.m(sp, 24, 16, 168) + K.cap(276, 50, L ? '独立的形状' : 'separate shapes', { a: 'middle', c: K.INK }) + K.t(276, 108, n, { f: 'disp', sz: 56, a: 'middle', c: ok ? K.OK : K.NO }) + K.t(276, 132, (L ? '上限 ' : 'limit ') + T.shapes, { a: 'middle', sz: 12 }) + K.badge(276, 160, ok, 13)); } },
  { id: 'mono', k: 'how', h: ['Test three: print it in one colour', '第三关：只用一种颜色印'],
    p: [['A rubber stamp, an engraving, a stitched cap, a receipt, a cloth bag with one ink: sooner or later every mark is printed in a single flat colour.', '想想盖在纸上的橡皮章、刻在金属上的图案、帽子上的刺绣，还有小票和布袋上的印花。如果只能用一种颜色，你设计的标志还认得出来吗？'],
      ['Choose “One colour”. The yellow leaf on the green disc melts into a plain disc, because only colour told them apart. Now switch on the cut: the leaf is cut out of the disc, and the mark reads again.', '先选“单色”。原来的黄叶和绿圆变成了同一种颜色，眼前只剩一个实心圆。再打开“镂空”，让叶子的位置露出底色。现在能看见叶子了吗？'],
      ['The rule: every part is separated from its neighbour by a gap or a cut, never by a colour change alone. That is why designers draw the black version first and add colour last.', '设计时先画一版黑白稿。如果相邻的图形只靠颜色区分，改成单色就会连在一起。先用留白或镂空把它们分开，再考虑配色。']],
    ctl: [{ id: 'm', k: 's', o: [['Full colour', '彩色'], ['One colour', '单色'], ['Reversed', '反白']], v: 0, n: ['Version', '版本'] }, { id: 'cut', k: 't', n: ['Cut the leaf out', '把叶子镂空'], v: 0 }],
    fig: (L, s) => { const sp = { k: 'pict', g: 'leaf', w: 10, box: 'circle', c: G, c2: '#F2B632', knock: s.cut ? 1 : 0, grad: s.cut ? 0 : 1 }, bg = s.m === 2 ? K.INK : '#FFFFFF', mono = s.m === 1 ? K.INK : s.m === 2 ? '#FFFFFF' : null, ok = MK.check(sp).mono.ok;
      return K.svg(360, 200, K.rect(16, 16, 168, 168, bg, { r: 4, s: K.LINE }) + K.m(sp, 36, 36, 128, { mono, bg })
        + K.tote(sp, 204, 20, 150, { mono: s.m ? K.INK : null }) + K.cap(264, 190, L ? '单色印的布袋' : 'a one ink bag', { a: 'middle' }) + K.badge(340, 30, s.m ? ok : true, 11)); },
    note: (L, s) => { const sp = { box: 'circle', k: 'pict', g: 'leaf', knock: s.cut ? 1 : 0, grad: s.cut ? 0 : 1 }, n = MK.check(sp).mono.v; return L ? `只靠颜色区分的部分：${n} 处。${n ? '单色时它们会融在一起。' : '单色时每个部分都还在。'}` : `Parts told apart only by colour: ${n}. ${n ? 'In one colour they melt together.' : 'In one colour every part is still there.'}`; } },
  { id: 'cols', k: 'how', h: ['Test four: count the colours', '第四关：数一数颜色'],
    p: [['Add colours with the slider. Each one is another ink on the press, another thread on the cap, another value somebody has to match exactly, forever.', '试着拖动滑块，往标志里加几种颜色。绣到帽子上，每多一种颜色就要多备一种线。采用专色印刷时，还得多调一种油墨。以后每次制作，都得逐一核对这些颜色。'],
      ['More colours also weaken ownership. People remember that a brand is the green one or the red one. Nobody remembers five colours.', '你能马上说出自己常买的饮料是什么颜色的包装吗？如果标志里有五种颜色，而且每种都一样醒目，顾客就很难记住哪一种最能代表这个品牌。'],
      [`The rule: at most ${T.cols} colours. Most strong marks use one or two.`, `本题最多可以用 ${T.cols} 种颜色。很多容易记住的标志，其实只用了一两种。`]],
    ctl: [{ id: 'n', k: 'r', min: 1, max: 5, step: 1, v: 5, n: ['Colours', '颜色数'] }],
    fig: (L, s) => { const all = ['#0F6E8C', '#F26B38', '#F2B632', '#5B2A86', '#B3261E'], pc = [0, 1, 2, 3].map(i => all[Math.min(i, s.n - 1) === i ? i : i % s.n]), sp = { k: 'abs', g: 'tiles', w: 9, box: 'none', c: all[0], pc: s.n === 5 ? pc : pc }, used = s.n === 5 ? [...new Set(pc), all[4]] : [...new Set(pc)], n = used.length, ok = n <= T.cols;
      return K.svg(360, 200, K.m(sp, 24, 24, 140) + (s.n === 5 ? K.circ(94, 94, 62, 'none', { s: all[4], sw: 0 }) + K.rect(20, 172, 148, 8, all[4]) : '')
        + K.cap(270, 30, L ? '印刷要用的油墨' : 'inks on the press', { a: 'middle', c: K.INK }) + used.map((c, i) => K.chip(206 + i * 28, 42, 24, 70, c, null)).join('')
        + K.t(270, 150, n + (L ? ' 种颜色' : n === 1 ? ' colour' : ' colours'), { f: 'disp', sz: 20, a: 'middle', c: ok ? K.OK : K.NO }) + K.badge(270, 176, ok, 11)); } },
  { id: 'places', k: 'why', h: ['Where a mark has to live', '标志在哪些地方也要看得清？'],
    p: [['The same drawing goes on a sign several metres wide and into an icon four millimetres across. That is a range of more than a thousand to one, and nobody redraws the mark for each place.', '店外的招牌有几米宽，手机上的图标可能只有四毫米见方。尺寸能相差上千倍，顾客却得一眼看出这是同一个品牌。'],
      ['It is embroidered, stamped, cut from steel, shown for half a second in a feed. Each place takes something away: size, colour, time, or attention.', '绣在帽子上，太细的线条可能绣不出来。刻在钢板上，颜色派不上用场。出现在手机信息流里，顾客可能只看半秒钟。换个场景，标志要解决的问题也跟着变了。'],
      ['Switch between the two logos. The four tests are simply these places turned into numbers.', '切换两个版本，看看它们在不同场景中的效果。前面的四项测试，正是为了提前发现这些问题。']],
    ctl: [{ id: 'v', k: 's', o: [['Home-made', '自己做的'], ['Repaired', '修好的']], v: 0, n: ['Logo', '标志'] }],
    fig: (L, s) => { const sp = s.v ? GOOD : BAD; return K.svg(360, 240, K.shop(sp, 8, 8, 132) + K.tab(sp, 152, 8, 200, 'Morrowleaf') + K.phone(sp, 156, 50, 104) + K.cup(sp, 222, 56, 66) + K.tote(sp, 14, 124, 92, { mono: K.INK }) + K.card(sp, 100, 168, 84) + K.stamp(sp, 292, 62, 52) + K.stamp(sp, 238, 150, 44, K.INK, 0) + K.rect(232, 144, 56, 56, 'none', { s: K.LINE, r: 3 })
        + [[74, 112, ['sign', '招牌']], [252, 48, ['tab', '标签页']], [208, 166, ['app', '应用']], [255, 134, ['cup', '杯子']], [60, 232, ['one ink bag', '单色布袋']], [142, 232, ['card', '名片']], [318, 128, ['stamp', '印章']], [260, 214, ['fax, receipt', '传真、小票']]].map(([x, y, c]) => K.cap(x, y, c[L], { a: 'middle', sz: 8.5 })).join('')); } },
  { id: 'real', k: 'real', h: ['Three letters and eight stripes', '三个字母，八道条纹'],
    p: [['Paul Rand was born Peretz Rosenbaum in Brooklyn in 1914 and taught himself design from European magazines. In 1956 the computer maker IBM asked him to redraw its logo. He kept the three heavy slab letters people already knew and tidied them.', '1914 年，保罗·兰德出生在布鲁克林，原名佩雷茨·罗森鲍姆。他靠阅读欧洲杂志自学设计。1956 年，IBM 请他重新设计标志。兰德保留了大家熟悉的三个粗衬线字母，仔细调整了字形。'],
      ['In 1972 he cut the letters into eight horizontal stripes. The stripes tie three clumsy shapes into one and stop the mark looking so heavy. Because the stripes are a plain repeat, the mark stays simple: it has been cast in steel, printed tiny on chips and shown on screens ever since.', '1972 年，兰德又用八道横向条纹重新塑造了这三个字母。条纹横贯整个字标，让三个字母看起来更统一，也减轻了原先的厚重感。后来，这个标志既能做成大型钢字，也能印在小小的芯片上，还能显示在屏幕上。'],
      ['Rand held that a mark does not sell anything by itself. It takes its meaning from the quality of the thing it stands for, so its job is only to be distinct, memorable and clear.', '在兰德看来，顾客怎样看待一个标志，最终取决于它所代表的产品和服务。设计师能做的，是让标志清楚、好记，也容易和别家区分开。']],
    src: rsrc(['ibm1956', 'ibm1972'], ['After Paul Rand, IBM logo, 1972. Three plain blocks stand in for the letters: a study of the stripe idea, not the mark.', '仿保罗·兰德，IBM 标志，1972 年。三个方块代替了字母：这是说明条纹想法的示意图，不是标志本身。']),
    fig: L => { if (REAL.use('ibm1956', 'ibm1972')) return K.svg(360, 240, REAL.m('ibm1956', 18, 70, 58) + REAL.m('ibm1972', 197, 70, 58) + K.path('M170 99H190M183 92l7 7l-7 7', '', { s: K.MAG, sw: 1.5 }) + K.cap(90, 152, '1956', { a: 'middle' }) + K.cap(270, 152, '1972', { a: 'middle' })
        + K.cap(180, 28, L ? '保罗·兰德，1956 与 1972' : 'Paul Rand, 1956 and 1972', { a: 'middle', c: K.MAG }) + K.t(180, 200, L ? '八道条纹 = 一个想法，重复八次' : '8 stripes = 1 idea, repeated 8 times', { a: 'middle', sz: 11, c: K.INK, w: 600 }));
      const blocks = (x, striped) => [0, 1, 2].map(i => K.rect(x + i * 46, 60, [22, 40, 40][i] + 6, 80, '#3D4450')).join('') + (striped ? Array.from({ length: 7 }, (_, i) => K.rect(x - 4, 60 + (i + 1) * 10 - 2.5, 150, 5, '#FFFFFF')).join('') : '');
      return K.svg(360, 240, blocks(22, 0) + blocks(200, 1) + K.path('M168 100H190M183 93l7 7l-7 7', '', { s: K.MAG, sw: 1.5 }) + K.cap(90, 164, '1956', { a: 'middle' }) + K.cap(268, 164, '1972', { a: 'middle' })
        + K.cap(180, 28, L ? '仿保罗·兰德，1972' : 'after Paul Rand, 1972', { a: 'middle', c: K.MAG }) + K.t(180, 200, L ? '八道条纹 = 一个想法，重复八次' : '8 stripes = 1 idea, repeated 8 times', { a: 'middle', sz: 11, c: K.INK, w: 600 })); } },
  { id: 'real2', k: 'real', h: ['A red sun and nothing else', '一轮红日，别无他物'],
    p: [['When Tokyo was preparing the 1964 Olympic Games, the first held in Asia, six designers were invited to propose an emblem. Yusaku Kamekura, born in Niigata in 1915, was one of them.', '东京筹备 1964 年奥运会时（这是第一次在亚洲举办的奥运会），有六位设计师受邀提交会徽方案。1915 年生于新潟的龟仓雄策是其中之一。'],
      ['His design was a large red disc above the Olympic rings and the words Tokyo 1964 in gold. It was chosen in 1960. Everyone read the disc at once as the rising sun of the Japanese flag.', '他的设计是一个大大的红色圆盘，下面是奥运五环和金色的“TOKYO 1964”字样。1960 年，这个方案被选中。人人一眼就把这个圆盘读成日本国旗上的那轮旭日。'],
      ['One shape, one colour, placed large. It could be recognised across a stadium and printed anywhere, and it showed designers across Asia that a modern emblem needed no ornament.', '会徽里最显眼的是那轮红日。它占的面积够大，轮廓又简单，即使隔着整个体育场也能认出来。这样的设计用在不同大小的印刷品上也很方便。']],
    src: rsrc(['tokyo1964'], ['After Yusaku Kamekura, emblem of the Tokyo 1964 Olympic Games, chosen 1960. A study of the layout: the rings and the words are shown as plain bars.', '仿龟仓雄策，1964 年东京奥运会会徽，1960 年选定。这是版面的示意图：五环和文字用色条代替。']),
    fig: L => REAL.use('tokyo1964') ? K.svg(360, 240, K.rect(110, 14, 140, 200, '#FFFFFF', { s: K.LINE }) + REAL.c('tokyo1964', 180, 114, 160) + K.dim(120, 34, 120, 137, null) + K.t(100, 89, L ? '一个形状' : '1 shape', { sz: 10, a: 'end', c: K.MAG, w: 700 }) + K.t(262, 163, L ? '五环' : 'rings', { sz: 10 }) + K.t(262, 190, L ? '文字' : 'words', { sz: 10 }) + K.cap(180, 232, L ? '龟仓雄策，1960' : 'Yusaku Kamekura, 1960', { a: 'middle', c: K.MAG }))
      : K.svg(360, 240, K.rect(110, 14, 140, 200, '#FFFFFF', { s: K.LINE }) + K.circ(180, 84, 48, '#C8102E') + K.rect(142, 150, 76, 12, '#B08D3C') + K.rect(150, 174, 60, 9, '#B08D3C')
      + K.dim(124, 36, 124, 132, null) + K.t(100, 88, L ? '一个形状' : '1 shape', { sz: 10, a: 'end', c: K.MAG, w: 700 }) + K.t(262, 160, L ? '五环' : 'rings', { sz: 10 }) + K.t(262, 182, L ? '文字' : 'words', { sz: 10 }) + K.cap(180, 232, L ? '仿龟仓雄策，1960' : 'after Yusaku Kamekura, 1960', { a: 'middle', c: K.MAG })) },
  { id: 'fault', k: 'fault', h: ['Three faults the numbers do not catch', '通过了四项测试，还要检查什么？'],
    p: [['Too literal. A bakery mark with a loaf, wheat, an oven and a chef’s hat describes the trade and identifies nobody: every bakery could use it. A mark identifies. It does not illustrate.', '把面包、麦穗、烤炉和厨师帽全画进去，路人马上知道这是面包店。可换到隔壁那家面包店，似乎也说得通。怎样才能让人认出是你这一家？'],
      ['Chasing a fashion. Glossy highlights, long shadows and soft gradients each had their few years. A mark is meant to last for decades, so borrow nothing that has a date on it.', '高光、长投影和渐变都曾风靡一时。可标志往往要用上很多年。去掉这些效果再看一眼，你的设计还有哪些让人记得住的特点？'],
      ['Too close to another mark. If a rival in the same trade already has a leaf in a circle, yours will be taken for theirs, and the law may agree. Sheet 10 shows how to check.', '如果同行已经用了圆形加叶子的图案，你再用相似的构图，顾客就可能把两家店弄混。第 10 张图纸会教你怎么初步排查相似之处。']],
    fig: L => { const lit = { k: 'pict', g: 'cup', w: 9, box: 'circle', c: '#7C2D12', c3: '#B3261E', ex: ['rays', 'banner', 'ring'] }, gl = { k: 'pict', g: 'drop', box: 'round', c: '#1D4ED8', c2: '#93C5FD', knock: 0, grad: 1, ex: ['shade', 'shadow'] }, a = { k: 'pict', g: 'leaf', w: 10, box: 'circle', c: '#0B6E4F' }, b = { k: 'pict', g: 'leaf', w: 9, box: 'circle', c: '#3F6212' };
      return K.svg(360, 240, [['too literal', '太直白'], ['a fashion', '追潮流'], ['too close', '太像别人']].map((c, i) => K.rect(8 + i * 116, 30, 108, 180, K.SOFT, { r: 4 }) + K.cap(62 + i * 116, 20, c[L], { a: 'middle', c: K.INK })).join('')
        + K.m(lit, 20, 74, 84) + K.m(gl, 136, 74, 84) + K.m(a, 252, 50, 60) + K.m(b, 276, 130, 60) + K.cap(62, 190, L ? '哪家面包店都能用' : 'fits any bakery', { a: 'middle', sz: 8.5 }) + K.cap(178, 190, L ? '几年就过时' : 'soon dated', { a: 'middle', sz: 8.5 }) + K.cap(294, 204, L ? '同行，同一个想法' : 'same idea', { a: 'middle', sz: 8.5 })); } },
  { id: 'look', k: 'look', h: ['The press check', '上机前的检查'],
    p: [['These are the four numbers every mark in this game is held to. The proofs ask you to predict which mark survives at 16 px, which one reads in one colour, and which single test a flawed mark fails.', '先别急着看测试结果。试着预测一下，哪个标志缩到 16 像素还清楚？哪个只用一种颜色印刷也能认出来？没通过测试的标志，问题又出在哪里？'],
      ['The last proof is a repair. You get a flawed mark and its controls, four meters show the four tests, and the job is done when all four pass.', '最后一组练习要你亲手修改标志。每调一次参数，就看看对应的仪表有什么变化。四项测试都通过，就可以交稿了。'],
      ['Everything you are marked by is on the screen: the mark at full size, its true 16 px picture, and its count of shapes and colours.', '做题时可以对照原图和实际大小的 16 像素图标，再检查形状和颜色的数量。评分需要的信息都在屏幕上。']],
    fig: L => K.svg(360, 240, LZ.CARD(L)) }
] });
/* the numbers of these two sheets, for the library */
(root.TEXT || require('./text.js')).rules.push(
  { v: ['16 letters', '16 个字母'], n: ['A long name becomes initials', '名字太长就缩成首字母'], p: ['A name of more than 16 letters, or of three words and more, is shortened to a lettermark.', '名字超过 16 个字母，或者有三个词以上，就缩成字母标。'], plate: 'kinds/brief' },
  { v: ['1 px at 16 px', '16 像素下 1 像素'], n: ['Small', '缩小'], p: ['At 16 px, the size of a browser tab icon, no stroke and no gap is thinner than 1 px. So no part is under 6.25 hundredths of the mark’s height.', '把标志缩到浏览器标签页图标常用的 16 像素高，笔画和空隙都要至少有 1 像素宽。换算一下，最细的地方也要达到标志高度的 6.25%。'], plate: 'good/small' },
  { v: ['7 shapes', '7 个形状'], n: ['Simple', '简单'], p: ['A mark has at most 7 separate shapes. A plain repeat, such as a row of equal stripes, is read as one idea.', '本题最多允许 7 个独立形状。一排相同的条纹属于简单重复，整组只算一个形状。'], plate: 'good/simple' },
  { v: ['3 colours', '3 种颜色'], n: ['Colours', '颜色'], p: ['A mark uses at most 3 colours. Most strong marks use one or two.', '本题最多用 3 种颜色。许多容易辨认的标志只用一两种颜色。'], plate: 'good/cols' },
  { v: ['1 ink', '1 种油墨'], n: ['One colour', '单色'], p: ['Printed in one flat ink, every part is still separated from its neighbour by a gap or a cut, never by colour alone.', '如果只能用一种油墨印刷，相邻图形之间仍要有清楚的界限。可以在中间留出空隙，或把其中一部分镂空。'], plate: 'good/mono' });
})(typeof globalThis !== 'undefined' ? globalThis : this);
