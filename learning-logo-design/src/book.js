/* Make Your Mark: the brand book. After each sheet the learner makes one page of the manual for a brand of their own:
   the brief, the symbol, its shape, the lettering, the colour, the logo family, the strategy, the system, the applications, and the search for clashes.
   Every page has controls, a picture that follows them, and checks that rest on the same numbers the lessons teach (C.STD).
   A page is signed off when all its checks pass. The brand lives in M.book.v; signed pages are M.book[id] = 1.
   Drawing and checking need no DOM, so node can test them; view, page and wire are the screen. */
(function (root) {
'use strict';
const C = root.MYM || require('./core.js'), MK = root.MK || require('./marks.js'), K = root.KIT || require('./kit.js'), LZ = root.LESSONS || require('./lessons.js');
const T = C.STD, BK = {}, INK = K.INK, esc = t => String(t).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
/* numbers that belong to the brand book alone */
BK.STD = { word: 24, apps: 4, x: 2 }; // a name is readable from 24 px high or less · a brand is shown in at least 4 places · x is half the symbol's height, as on sheet 06

/* the trades a brand can be in, the symbols that suit each, the words nobody can own there, and three invented rivals already in the market */
const R = (name, hue, g, box, x, y) => ({ name, hue, g, box, at: [x, y], c: C.hsl(hue, .62, .36) });
BK.SECT = [
  { n: ['tea house', '茶馆'], gl: ['leaf', 'cup', 'drop', 'sun', 'moon', 'tree'], gen: ['tea', 'teahouse', 'teas', 'leaf', 'cha'], riv: [R('Steepwell', 150, 'leaf', 'circle', 28, 30), R('Camellow Court', 350, 'cup', 'none', 78, 26), R('Brewlight', 40, 'drop', 'round', 34, 78)] },
  { n: ['bakery', '面包店'], gl: ['sun', 'house', 'heart', 'flame', 'crown', 'wheel'], gen: ['bakery', 'bread', 'bake', 'bakers', 'baker', 'loaf'], riv: [R('Crumbwick', 30, 'sun', 'circle', 30, 28), R('Ovenlea', 8, 'flame', 'none', 74, 30), R('Loafhaven', 48, 'house', 'round', 30, 76)] },
  { n: ['bike courier', '自行车快递'], gl: ['wheel', 'bolt', 'arrow', 'bird', 'chev', 'pin'], gen: ['bike', 'courier', 'couriers', 'delivery', 'cycle', 'express'], riv: [R('Spokeshire', 205, 'wheel', 'circle', 30, 74), R('Dashlow', 18, 'bolt', 'none', 76, 72), R('Swiftlane', 130, 'arrow', 'square', 72, 28)] },
  { n: ['bookshop', '书店'], gl: ['book', 'owl', 'eye', 'moon', 'house', 'tree'], gen: ['book', 'books', 'bookshop', 'bookstore', 'reading'], riv: [R('Pagewick', 222, 'book', 'square', 30, 30), R('Inkwell Owl', 30, 'owl', 'none', 72, 76), R('Chapterfold', 350, 'house', 'circle', 76, 28)] },
  { n: ['swim school', '游泳学校'], gl: ['wave', 'fish', 'drop', 'anchor', 'sun', 'steps'], gen: ['swim', 'swimming', 'school', 'pool', 'lessons'], riv: [R('Splashwell', 200, 'wave', 'circle', 28, 72), R('Little Finns', 20, 'fish', 'none', 30, 28), R('Deepend Club', 262, 'drop', 'round', 76, 70)] },
  { n: ['space camp', '太空营'], gl: ['orbit', 'spark', 'moon', 'bolt', 'eye', 'peak'], gen: ['space', 'camp', 'camps', 'science', 'kids'], riv: [R('Orbitry', 262, 'orbit', 'circle', 74, 74), R('Cometa Kids', 30, 'spark', 'none', 28, 72), R('Moonbase Nine', 212, 'moon', 'square', 72, 28)] },
  { n: ['flower shop', '花店'], gl: ['heart', 'leaf', 'sun', 'drop', 'spark', 'tree'], gen: ['flower', 'flowers', 'florist', 'florists', 'bloom', 'blooms'], riv: [R('Petalhouse', 330, 'heart', 'circle', 74, 30), R('Stemwick', 130, 'leaf', 'none', 28, 30), R('Bloomfold', 50, 'sun', 'round', 30, 76)] },
  { n: ['savings bank', '储蓄银行'], gl: ['peak', 'steps', 'anchor', 'link', 'tiles', 'crown'], gen: ['bank', 'savings', 'saving', 'trust', 'mutual', 'money', 'finance'], riv: [R('Fernhallow Mutual', 222, 'peak', 'shield', 28, 28), R('Tallybrook Savings', 150, 'steps', 'square', 30, 74), R('Ankerby Trust', 0, 'anchor', 'circle', 76, 30)] }
];
BK.KINDS = [['word', ['Wordmark', '字标']], ['letter', ['Lettermark', '字母标']], ['sym', ['Symbol alone', '只用图形']], ['emb', ['Emblem', '徽章']], ['combo', ['Combination', '组合标']]];
BK.BOXES = [['none', ['No frame', '不加外形']], ['circle', ['Circle', '圆']], ['round', ['Rounded square', '圆角方']], ['square', ['Square', '方']], ['hex', ['Hexagon', '六边形']], ['shield', ['Shield', '盾']]];
BK.FONTS = [['geo', ['Geometric', '几何体']], ['grot', ['Grotesque', '无衬线']], ['serif', ['Serif', '衬线体']], ['slab', ['Slab', '粗衬线']], ['script', ['Script', '手写体']], ['round', ['Rounded', '圆体']], ['mono', ['Mono', '等宽体']], ['cond', ['Condensed', '窄体']]];
BK.PERS = [['Sincere', '真诚'], ['Exciting', '活力'], ['Competent', '可靠'], ['Sophisticated', '精致'], ['Rugged', '粗犷']];
BK.APPS = [['shop', ['Shop sign', '店招'], 'big'], ['van', ['Van', '货车'], 'big'], ['cup', ['Cup', '杯子'], ''], ['card', ['Card', '名片'], ''], ['tote', ['One ink bag', '单色布袋'], 'ink'], ['stamp', ['Rubber stamp', '橡皮章'], 'ink'], ['phone', ['App icon', '应用图标'], 'small'], ['tab', ['Browser tab', '浏览器标签页'], 'small']];
const STOP = ['the', 'a', 'an', 'and', 'of', 'shop', 'store', 'house', 'co', 'company', 'best', 'good', 'quality', 'fine', 'fresh', 'my', 'our', 'local', 'city', 'town'];

/* ---------- the brand: where it starts, and what it is turned into ---------- */
/* It starts with faults on purpose: every page begins as a small repair, the way the first job did. */
BK.DEF = () => ({ sector: 0, name: '', kind: 2, g: 'leaf', w: 5, ring: 1, rib: 0, box: 0, solid: 1, guides: 1, font: 4, wt: 400, caps: 0, hue: 158, sat: 62, lig: 34, lay: 0, cs: .5, ms: 8, x: 82, y: 86, pers: 0, voice: '', acc: 40, s1: 45, s2: 30, a0: 1, a1: 1, a2: 1, a3: 1, a4: 0, a5: 0, a6: 0, a7: 0 });
BK.get = M => { if (!M.book || typeof M.book !== 'object') M.book = {}; if (!M.book.v || typeof M.book.v !== 'object') M.book.v = BK.DEF(); const d = BK.DEF(), v = M.book.v; for (const k in d) if (v[k] == null || typeof v[k] !== typeof d[k]) v[k] = d[k]; if (!MK.G[v.g]) v.g = d.g; for (const [k, n] of [['sector', BK.SECT.length], ['kind', 5], ['box', 6], ['font', 8], ['pers', 5], ['lay', 2]]) v[k] = C.clamp(Math.round(v[k]) || 0, 0, n - 1); return v; };
BK.clean = s => String(s || '').replace(/[^A-Za-z0-9 &']/g, '').replace(/\s+/g, ' ').replace(/^ /, '').slice(0, 24);
BK.say = s => String(s || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').replace(/^ /, '').slice(0, 120);
BK.letters = B => BK.clean(B.name).replace(/[^A-Za-z0-9]/g, '').length;
/* words in a line: Latin words as written; Chinese has no spaces, so two characters count as one word */
/* a line in the brand's voice is counted the way sheet 07 counts it: words in English, characters in Chinese */
BK.voice = s => { const t = String(s || ''), c = (t.match(/[\u3400-\u9fff]/g) || []).length, w = (t.match(/[A-Za-z0-9’']+/g) || []).length, n = c ? c + w : w, max = c ? T.voiceZh : T.voice; return { n, max, ok: n >= 1 && n <= max, v: c ? [`${n} characters (at most ${max})`, `${n} 个字（最多 ${max} 个）`] : [`${n} word${n === 1 ? '' : 's'} (at most ${max})`, `${n} 个词（最多 ${max} 个）`] }; };
BK.words = s => { const t = String(s || ''), cjk = (t.match(/[\u3400-\u9fff]/g) || []).length; return t.replace(/[\u3400-\u9fff\u3000-\u303f\uff00-\uffef]/g, ' ').trim().split(/\s+/).filter(Boolean).length + Math.ceil(cjk / 2); };
BK.col = B => C.hsl(B.hue, B.sat / 100, B.lig / 100);
BK.acc = B => C.hsl(B.acc, .78, .52);
BK.sect = B => BK.SECT[B.sector] || BK.SECT[0];
BK.kind = B => BK.KINDS[B.kind][0];
/* the symbol: the piece that goes where only a small square is left */
BK.icon = B => ({ k: MK.G[B.g].k, g: B.g, w: B.w, box: BK.BOXES[B.box][0], solid: B.solid ? 1 : 0, knock: 1, c: BK.col(B), ex: [B.ring ? 'ring' : '', B.rib ? 'banner' : ''].filter(Boolean) });
BK.nameOf = (B, L) => BK.clean(B.name).trim() || (L ? 'Mingzi' : 'Name');
/* the whole logo, as the kind chosen on page one */
BK.spec = (B, L) => { const ic = BK.icon(B), k = BK.kind(B), name = BK.nameOf(B, L), font = BK.FONTS[B.font][0], c = BK.col(B);
  if (k === 'sym') return ic;
  if (k === 'letter') return { k: 'letter', ini: /\s/.test(name) ? MK.initials(name) : name[0].toUpperCase(), box: ic.box, solid: ic.solid, font, wt: 800, c };
  if (k === 'emb') return { k: 'emb', name: name.slice(0, 12), caps: 1, g: B.g, w: B.w, box: ic.box === 'shield' ? 'shield' : 'circle', font: font === 'script' ? 'grot' : font, c };
  return { ...ic, k: 'combo', name, font, wt: B.wt, caps: B.caps ? 1 : 0, lay: k === 'word' ? 'word' : B.lay ? 'v' : 'h', cw: k === 'word' ? c : INK }; };
BK.wordSpec = (B, L) => ({ k: 'word', name: BK.nameOf(B, L), font: BK.FONTS[B.font][0], wt: B.wt, caps: B.caps ? 1 : 0, c: BK.col(B) });
/* the version for a wide place and the version for a narrow one */
BK.wide = B => (BK.kind(B) === 'word' ? 'word' : BK.kind(B) === 'combo' ? 'h' : 'icon');
BK.rivalSpec = r => ({ k: MK.G[r.g].k, g: r.g, w: r.box === 'none' ? 10 : 12, box: r.box, c: r.c });
/* what the new mark shares with a rival: the picture, the outer shape, the sound of the name */
BK.clash = (B, r) => { const pic = B.g === r.g, shape = BK.BOXES[B.box][0] !== 'none' && BK.BOXES[B.box][0] === r.box, sound = BK.letters(B) > 0 && C.soundsLike(BK.clean(B.name), r.name); return { pic, shape, sound, n: +pic + +shape + +sound }; };
BK.generic = B => { const ws = BK.clean(B.name).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean), gen = BK.sect(B).gen; return ws.length > 0 && ws.every(w => gen.includes(w) || STOP.includes(w)); };
BK.shares = B => { const brand = B.s1, acc = Math.min(B.s2, 100 - B.s1); return [100 - brand - acc, brand, acc]; };
BK.mapAt = B => [C.round((B.x - 20) / 2, 0), C.round((B.y - 20) / 2, 0)];
BK.near = B => { const [x, y] = BK.mapAt(B); return BK.sect(B).riv.map(r => ({ r, d: C.round(Math.hypot(x - r.at[0], y - r.at[1]), 0) })).sort((a, b) => a.d - b.d)[0]; };
BK.hueNear = B => BK.sect(B).riv.map(r => ({ r, d: C.round(C.hueGap(B.hue, r.hue), 0) })).sort((a, b) => a.d - b.d)[0];
BK.unit = () => 100 / BK.STD.x; // x in the units of a 100 high symbol

/* ---------- small drawing helpers ---------- */
const fit = (s, cx, cy, maxW, maxH, o = {}) => { const [W, Hh] = MK.size(s, o.lay), h = Math.min(maxH, maxW * Hh / W); return K.lock(s, cx, cy - h / 2, h, { ...o, cx: 1 }); };
const wrap = (text, n) => { const out = []; let line = ''; for (const w of String(text).split(/\s+/).flatMap(w => w.match(new RegExp('.{1,' + n + '}', 'g')) || [])) { if ((line + ' ' + w).trim().length > n && line) { out.push(line); line = w; } else line = (line + ' ' + w).trim(); } if (line) out.push(line); return out; };
const yes = (ok, a, b) => (ok ? a : b);

/* ---------- the ten pages ---------- */
const P = [];
/* 01 · the brief */
P.push({ id: 'brief', ch: 'kinds', n: ['The brief', '设计需求'], lead: ['Give your brand a trade and a name, and choose the kind of mark it starts with. Nobody has heard of it yet.', '先选行业，给品牌起个名字，再挑一种适合新品牌的标志。别忘了，顾客还没听说过它。'],
  x: B => [{ k: 'text', id: 'name', n: ['Name (Latin letters)', '名字（请用拉丁字母，可以用拼音）'], max: 24, sug: 1 }, { k: 'pick', id: 'sector', n: ['Trade', '行业'], o: BK.SECT.map((s, i) => [i, s.n]) }, { k: 'pick', id: 'kind', n: ['Kind of mark', '标志类型'], o: BK.KINDS.map((k, i) => [i, k[1]]) }],
  fig: (L, B) => { const s = BK.spec(B, L), sec = BK.sect(B), shows = ['word', 'emb', 'combo'].includes(BK.kind(B));
    return K.svg(360, 240, K.crop(30, 18, 300, 112) + fit(s, 180, 74, 250, 84) + K.cap(180, 150, sec.n[L], { a: 'middle', c: K.MAG, sz: 11 })
      + K.line(20, 162, 340, 162, K.LINE) + K.cap(20, 178, L ? '同行业的三个现有品牌' : 'three already in this trade', { sz: 8.5 })
      + sec.riv.map((r, i) => { const x = 20 + i * 108; return K.m(BK.rivalSpec(r), x, 188, 34) + K.t(x + 40, 202, r.name.split(' ')[0], { sz: 9.5, f: 'sans', c: INK, w: 600 }) + K.t(x + 40, 215, r.name.split(' ').slice(1).join(' '), { sz: 9.5, f: 'sans', c: INK, w: 600 }); }).join('')
      + K.badge(330, 30, shows, 9)); },
  checks: B => { const n = BK.letters(B), k = BK.kind(B), shows = ['word', 'emb', 'combo'].includes(k);
    return [{ id: 'name', ok: n >= 2 && n <= T.long, n: ['Name', '名字'], v: n < 2 ? ['type a name of at least 2 letters', '请输入至少 2 个字母的名字'] : [`${n} letters (at most ${T.long})`, `${n} 个字母（最多 ${T.long} 个）`] },
      { id: 'shows', ok: shows, n: ['Shows the name', '显示品牌名'], v: shows ? ['the whole name is in the mark', '标志中包含完整的品牌名'] : k === 'letter' ? ['initials hide a name nobody knows yet', '如果只用首字母，顾客就看不到新品牌的全名了'] : ['a symbol alone cannot say a new name', '只看图形，顾客还不知道这个新品牌叫什么'] }]; } });
/* 02 · the symbol */
P.push({ id: 'symbol', ch: 'good', n: ['The symbol', '图形'], lead: ['Draw the piece that goes where only a small square is left: an app tile, a browser tab, a stamp. It has to pass the four tests.', '设计一个能放进小方格的图形。把它用在应用图标、浏览器标签页和印章上，看看能否通过四项测试。'],
  x: B => [{ k: 'pick', id: 'g', n: ['Symbol', '图形'], pics: 1, o: [...BK.sect(B).gl, ...MK.GLYPHS.filter(g => !BK.sect(B).gl.includes(g))].map(g => [g, MK.G[g].n, MK.svg({ k: MK.G[g].k, g, w: 9, box: 'none', c: INK }, { h: 30 })]) }],
  ctl: () => [{ id: 'w', k: 'r', min: 2, max: 14, step: 1, n: ['Stroke weight', '笔画粗细'] }, { id: 'ring', k: 't', n: ['Hairline ring', '细线圈'] }, { id: 'rib', k: 't', n: ['Ribbon', '飘带'] }],
  fig: (L, B) => { const sp = { ...BK.icon(B), box: 'none' };
    return K.svg(320, 170, K.crop(18, 14, 142, 142) + K.m(sp, 24, 20, 130) + K.rect(184, 14, 60, 60, '#FFFFFF', { s: K.LINE, r: 3 }) + K.m(sp, 190, 20, 48, { mono: INK }) + K.cap(214, 88, L ? '单色' : 'one colour', { a: 'middle' }) + K.tab(sp, 176, 110, 132, '') + K.cap(242, 156, L ? '16 像素' : '16 px', { a: 'middle' }))
      + `<div class="k-pxs"><figure class="k-pxf">${K.px(sp, 16)}<figcaption>${L ? '16 像素，放大 6 倍' : '16 px, shown 6×'}</figcaption></figure></div>`; },
  checks: B => BK.four({ ...BK.icon(B), box: 'none' }) });
BK.four = sp => { const k = MK.check(sp); return [
  { id: 'small', ok: k.small.ok, n: ['Small', '缩小'], v: [`${k.small.v} px at ${T.px} px (needs ${T.minPx})`, `${T.px} 像素下 ${k.small.v} 像素（需要 ${T.minPx}）`] },
  { id: 'simple', ok: k.simple.ok, n: ['Simple', '简单'], v: [`${k.simple.v} shape${k.simple.v === 1 ? '' : 's'} (limit ${T.shapes})`, `${k.simple.v} 个形状（上限 ${T.shapes}）`] },
  { id: 'cols', ok: k.cols.ok, n: ['Colours', '颜色'], v: [`${k.cols.v} colour${k.cols.v === 1 ? '' : 's'} (limit ${T.cols})`, `${k.cols.v} 种颜色（上限 ${T.cols}）`] },
  { id: 'mono', ok: k.mono.ok, n: ['One colour', '单色'], v: k.mono.v ? [`${k.mono.v} part${k.mono.v > 1 ? 's' : ''} told apart by colour alone`, `${k.mono.v} 处只靠颜色区分`] : ['every part has its own gap', '各部分之间留有空隙'] }]; };
/* 03 · figure and ground */
P.push({ id: 'shape', ch: 'form', n: ['Shape and ground', '外形与底'], lead: ['Give the symbol a frame, or leave it bare. Inside a frame the symbol is smaller, so its strokes must be heavier. Then see it as figure on ground both ways round.', '试试给图形加个外框，再看看去掉外框的效果。加框后，里面的图形缩小了，笔画也要相应加粗。最后交换图形和背景的颜色，比较两种效果。'],
  x: () => [{ k: 'pick', id: 'box', n: ['Frame', '外形'], o: BK.BOXES.map((b, i) => [i, b[1]]) }],
  ctl: () => [{ id: 'w', k: 'r', min: 2, max: 14, step: 1, n: ['Stroke weight', '笔画粗细'] }, { id: 'solid', k: 't', n: ['Cut the symbol out of a solid shape', '把图形从实心外形里挖出来'] }, { id: 'guides', k: 't', n: ['Construction lines', '结构线'] }],
  fig: (L, B) => { const ic = BK.icon(B), c = ic.c, on = C.on(c);
    return K.svg(360, 240, K.crop(16, 16, 168, 168) + K.m(ic, 22, 22, 156, { guides: B.guides }) + K.cap(100, 206, L ? '图在底上' : 'figure on ground', { a: 'middle' })
      + K.rect(204, 16, 140, 96, c, { r: 3 }) + K.m({ ...ic, ex: [] }, 238, 28, 72, { mono: on, bg: c }) + K.cap(274, 126, L ? '反白' : 'reversed', { a: 'middle' })
      + K.tote(ic, 214, 132, 84, { mono: INK }) + K.stamp(ic, 290, 150, 46, '#1F3A93') + K.cap(274, 232, L ? '一种油墨' : 'one ink', { a: 'middle' })); },
  checks: B => { const k = MK.check(BK.icon(B)), boxed = BK.BOXES[B.box][0] !== 'none';
    return [{ id: 'small', ok: k.small.ok, n: ['Small', '缩小'], v: [`${k.small.v} px at ${T.px} px (needs ${T.minPx})${boxed ? ', inside its frame' : ''}`, `${boxed ? '放进外形后，' : ''}${T.px} 像素下 ${k.small.v} 像素（需要 ${T.minPx}）`] },
      { id: 'simple', ok: k.simple.ok, n: ['Simple', '简单'], v: [`${k.simple.v} shape${k.simple.v === 1 ? '' : 's'} (limit ${T.shapes})`, `${k.simple.v} 个形状（上限 ${T.shapes}）`] },
      { id: 'mono', ok: k.mono.ok, n: ['One colour', '单色'], v: k.mono.v ? [`${k.mono.v} parts told apart by colour alone`, `${k.mono.v} 处只靠颜色区分`] : ['figure and ground are separated by a gap', '图形和背景之间留有空隙'] }]; } });
/* 04 · lettering */
P.push({ id: 'type', ch: 'letter', n: ['The lettering', '字体'], lead: ['Set the name. The letters speak before they are read, and their thinnest stroke decides how small the name may go.', '试着给同一个品牌名换几种字体。哪一种给人的第一印象最符合品牌个性？再把字标缩小，看看最细的笔画还能不能看清。'],
  x: (B, L) => [{ k: 'pick', id: 'font', n: ['Typeface', '字体'], pics: 1, wide: 1, o: BK.FONTS.map((f, i) => [i, f[1], MK.svg({ k: 'word', name: BK.nameOf(B, L).slice(0, 9), font: f[0], wt: 600, c: INK }, { h: 22 })]) }],
  ctl: () => [{ id: 'wt', k: 'r', min: 400, max: 800, step: 100, n: ['Weight', '字重'] }, { id: 'caps', k: 't', n: ['All capitals', '全部大写'] }],
  fig: (L, B) => { const s = BK.wordSpec(B, L), min = MK.minSize(s), ok = min <= BK.STD.word, [W, H] = MK.size(s, 'word'), row = (h, y) => { const w = Math.min(300, h * W / H), hh = w * H / W; return K.lock(s, 24, y - hh, hh, { lay: 'word' }) + K.t(336, y - 2, Math.round(hh) + ' px', { a: 'end', sz: 9 }); };
    return K.svg(360, 240, row(56, 74) + row(24, 112) + row(12, 136) + K.line(24, 150, 336, 150, K.LINE)
      + K.t(24, 172, L ? '最细笔画占字高的 ' + MK.facts(s).thin + '%' : 'thinnest stroke: ' + MK.facts(s).thin + ' hundredths of the height', { sz: 10, c: INK })
      + K.t(24, 190, L ? `最小字高：100 ÷ ${MK.facts(s).thin}，向上取整得 ${min} 像素` : `it reaches 1 px at 100 ÷ ${MK.facts(s).thin} = ${min} px high`, { sz: 10, c: INK })
      + K.badge(32, 214, ok, 8) + K.t(46, 218, L ? `最小高度 ${min} 像素（上限 ${BK.STD.word}）` : `minimum height ${min} px (limit ${BK.STD.word})`, { sz: 10.5, c: ok ? K.OK : K.NO, w: 700 })); },
  checks: (B, L) => { const s = BK.wordSpec(B, L), min = MK.minSize(s);
    return [{ id: 'min', ok: min <= BK.STD.word, n: ['Reads small', '小也读得清'], v: [`thinnest stroke is 1 px at ${min} px high (limit ${BK.STD.word})`, `要让最细的笔画达到 1 像素宽，字标至少要有 ${min} 像素高（本题要求最小字高不超过 ${BK.STD.word} 像素）`] }]; } });
/* 05 · colour */
P.push({ id: 'colour', ch: 'colour', n: ['The colour', '颜色'], lead: ['Choose the one colour people will remember you by. It must stand apart from the three rivals on the shelf, and it must show on white paper.', '选一种让人记得住的品牌色。它既要能和货架上的三个竞争品牌区分开，印在白纸上也要清晰。'],
  ctl: () => [{ id: 'hue', k: 'r', min: 0, max: 359, step: 1, n: ['Hue', '色相'], u: '°' }, { id: 'sat', k: 'r', min: 35, max: 100, step: 1, n: ['Saturation', '饱和度'], u: '%' }, { id: 'lig', k: 'r', min: 15, max: 75, step: 1, n: ['Lightness', '明度'], u: '%' }],
  fig: (L, B) => { const c = BK.col(B), ic = BK.icon(B), sec = BK.sect(B), cx = 96, cy = 112, pol = (r, a) => [C.round(cx + r * Math.sin(a * Math.PI / 180), 1), C.round(cy - r * Math.cos(a * Math.PI / 180), 1)], near = BK.hueNear(B), ok = near.d >= T.hue, ratio = C.round(C.ratio(c, '#FFFFFF'), 1);
    const ring = Array.from({ length: 36 }, (_, i) => { const [x1, y1] = pol(70, i * 10 - 5), [x2, y2] = pol(70, i * 10 + 5), [x3, y3] = pol(48, i * 10 + 5), [x4, y4] = pol(48, i * 10 - 5); return K.path(`M${x1} ${y1}L${x2} ${y2}L${x3} ${y3}L${x4} ${y4}Z`, C.hsl(i * 10, .7, .5)); }).join('');
    const arc = r => { const [x1, y1] = pol(78, r.hue - T.hue), [x2, y2] = pol(78, r.hue + T.hue); return K.path(`M${x1} ${y1}A78 78 0 0 1 ${x2} ${y2}`, '', { s: r.c, sw: 4 }); };
    const dots = sec.riv.map((r, i) => { const [x, y] = pol(92, r.hue); return arc(r) + K.circ(x, y, 8, r.c) + K.t(x, y + 3.5, i + 1, { a: 'middle', sz: 9.5, c: '#FFFFFF', w: 700 }); }).join(''), [mx, my] = pol(59, B.hue), [m1, n1] = pol(42, B.hue), [m2, n2] = pol(76, B.hue);
    const pack = (x, col, sp, label) => K.rect(x, 26, 36, 58, col, { r: 3 }) + K.rect(x + 9, 20, 18, 8, col, { r: 2 }) + K.m({ ...sp, ex: [] }, x + 7, 40, 22, { mono: C.on(col), bg: col }) + K.t(x + 18, 98, label, { a: 'middle', sz: 9.5, c: INK, w: 700 });
    return K.svg(360, 240, ring + dots + K.line(m1, n1, m2, n2, INK, 3) + K.circ(mx, my, 6, c, { s: '#FFFFFF', sw: 2 }) + K.m({ ...ic, ex: [] }, cx - 20, cy - 20, 40)
      + K.t(cx, 226, L ? `离最近的对手 ${near.d}°（至少 ${T.hue}°）` : `${near.d}° apart (at least ${T.hue}°)`, { a: 'middle', sz: 10, c: ok ? K.OK : K.NO, w: 700 })
      + sec.riv.map((r, i) => pack(204 + i * 38, r.c, BK.rivalSpec(r), i + 1)).join('') + pack(318, c, ic, L ? '你' : 'you')
      + K.rect(204, 116, 150, 58, '#FFFFFF', { s: K.LINE, r: 3 }) + fit(BK.spec(B, L), 279, 145, 130, 38) + K.t(279, 190, L ? `白底上对比度 ${ratio}:1（至少 ${T.con}:1）` : `on white ${ratio}:1 (min ${T.con}:1)`, { a: 'middle', sz: 9.5, c: ratio >= T.con ? K.OK : K.NO, w: 700 })
      + K.chip(204, 198, 150, 30, c, c + (L ? ' · 色相 ' : ' · hue ') + B.hue + '°')); },
  checks: B => { const near = BK.hueNear(B), ratio = C.round(C.ratio(BK.col(B), '#FFFFFF'), 1);
    return [{ id: 'hue', ok: near.d >= T.hue, n: ['Stands apart', '拉开距离'], v: [`${near.d}° from ${near.r.name} (at least ${T.hue}°)`, `离 ${near.r.name} ${near.d}°（至少 ${T.hue}°）`] },
      { id: 'con', ok: ratio >= T.con, n: ['Shows on white', '白底上看得清'], v: [`contrast ${ratio}:1 (at least ${T.con}:1)`, `对比度 ${ratio}:1（至少 ${T.con}:1）`] }]; } });
/* 06 · the family */
P.push({ id: 'family', ch: 'family', n: ['The logo family', '标志家族'], lead: ['Write the two rules every logo sheet carries: how much empty space the logo keeps around itself, and the smallest size it may be used at.', '写下两项标志使用规范：四周至少留多少空白，标志最小能缩到多大。'],
  x: B => (BK.kind(B) === 'combo' ? [{ k: 'pick', id: 'lay', n: ['Lockup', '组合方式'], o: [[0, ['Side by side', '左右并排']], [1, ['Stacked', '上下叠放']]] }] : []),
  ctl: () => [{ id: 'cs', k: 'r', min: 0, max: 1.5, step: .25, n: ['Clear space', '安全空间'], u: ' x' }, { id: 'ms', k: 'r', min: 8, max: 48, step: 1, n: ['Minimum size of the symbol', '图形的最小尺寸'], u: ' px' }],
  fig: (L, B) => { const s = BK.spec(B, L), ic = BK.icon(B), need = MK.minSize(ic), okC = B.cs >= T.clear, okM = B.ms >= need, lay = s.k === 'combo' ? s.lay : 'icon', [W, H] = MK.size(s, lay), h = Math.min(lay === 'v' ? 52 : 34, 120 * H / W), w = h * W / H, sh = lay === 'v' ? h * 100 / 146 : h, x = sh / BK.STD.x, cs = B.cs * x, lx = 100 - w / 2, ly = 72 - h / 2;
    return K.svg(360, 240, K.rect(lx - cs, ly - cs, w + 2 * cs, h + 2 * cs, okC ? '#E7F4EC' : '#FBE9E7', { s: okC ? K.OK : K.NO, dash: '4 3' }) + K.lock(s, lx, ly, h, { lay })
      + K.rect(lx + w + cs, ly - 6, 14, h + 12, K.LINE) + K.rect(lx - cs, ly + h + cs, w * .7, 7, K.LINE)
      + K.dim(lx, ly - cs - 9, lx + x, ly - cs - 9, 'x') + K.t(100, 150, lay === 'word' ? (L ? 'x = 标志高度的一半' : 'x = half the logo height') : (L ? 'x = 图形高度的一半' : 'x = half the symbol height'), { a: 'middle', sz: 9 })
      + K.t(100, 166, L ? `四周留白 ${B.cs} x（至少 ${T.clear} x）` : `clear space ${B.cs} x (min ${T.clear} x)`, { a: 'middle', sz: 10, c: okC ? K.OK : K.NO, w: 700 })
      + K.line(200, 14, 200, 226, K.LINE)
      + [[T.fam.lock, s, lay === 'v' ? 'h' : lay, L ? '组合' : 'lockup'], [B.ms, ic, 'icon', L ? '图形' : 'symbol']].map(([px, sp, ll, label], i) => { const y = i ? 88 : 18, [w2, h2] = MK.size(sp, ll), hh = Math.min(44, T.fam.lock * h2 / w2); return K.lock(sp, 216, y, i ? px : hh, { lay: ll }) + K.t(216, i ? 152 : 76, label + ' · ' + (i ? px + ' px' : (L ? `宽度不小于 ${T.fam.lock} px` : `from ${T.fam.lock} px wide`)), { sz: 9, c: INK }); }).join('')
      + K.t(216, 188, L ? `最细处 ${MK.facts(ic).thin} / 100` : `thinnest part ${MK.facts(ic).thin} / 100`, { sz: 9.5, c: INK }) + K.t(216, 203, `100 ÷ ${MK.facts(ic).thin} → ${need} px`, { sz: 9.5, c: INK })
      + K.t(216, 220, L ? `手册写 ${B.ms} px（至少 ${need}）` : `manual: ${B.ms} px (min ${need})`, { sz: 10, c: okM ? K.OK : K.NO, w: 700 }))
      + `<div class="k-pxs"><figure class="k-pxf">${K.px(ic, B.ms, { mag: Math.max(2, Math.round(96 / B.ms)) })}<figcaption>${L ? `图形在 ${B.ms} 像素时的真实样子` : `the symbol at its real ${B.ms} px`}</figcaption></figure></div>`; },
  checks: B => { const need = MK.minSize(BK.icon(B));
    return [{ id: 'clear', ok: B.cs >= T.clear, n: ['Clear space', '安全空间'], v: [`${B.cs} x on every side (at least ${T.clear} x)`, `四周各 ${B.cs} x（至少 ${T.clear} x）`] },
      { id: 'min', ok: B.ms >= need, n: ['Minimum size', '最小尺寸'], v: [`${B.ms} px in the manual (the symbol needs ${need} px)`, `手册写 ${B.ms} 像素（图形需要 ${need} 像素）`] }]; } });
/* 07 · strategy */
P.push({ id: 'strategy', ch: 'strategy', n: ['The strategy', '策略'], lead: ['In a real job this page comes first. Stand somewhere no rival stands, choose the character people should meet, and say one line in that voice.', '实际设计时，通常先做这一页。想一想，你的品牌和竞争对手有什么不同？你希望它给人留下什么印象？选好品牌个性，再用符合这种个性的语气写一句话。'],
  x: () => [{ k: 'pick', id: 'pers', n: ['Personality', '个性'], o: BK.PERS.map((p, i) => [i, p]) }, { k: 'text', id: 'voice', n: ['One line in the brand’s voice', '用品牌的语气说一句话'], max: 120, say: 1 }],
  ctl: () => [{ id: 'pt', k: 'xy', x: [26, 214], y: [26, 214] }],
  fig: (L, B) => { const sec = BK.sect(B), near = BK.near(B), ok = near.d >= T.pos, at = r => [20 + r.at[0] * 2, 20 + r.at[1] * 2], lines = wrap(BK.say(B.voice) || (L ? '（还没写）' : '(not written yet)'), L ? 9 : 16).slice(0, 5), vo = BK.voice(B.voice);
    return K.svg(360, 240, K.rect(20, 20, 200, 200, K.SOFT, { r: 3 }) + K.line(120, 20, 120, 220, K.LINE) + K.line(20, 120, 220, 120, K.LINE)
      + K.cap(120, 14, L ? '新潮' : 'modern', { a: 'middle', sz: 8.5 }) + K.cap(120, 232, L ? '传统' : 'classic', { a: 'middle', sz: 8.5 }) + K.t(12, 120, L ? '日常' : 'EVERYDAY', { a: 'middle', sz: 8.5, rot: -90, w: 600, ls: '.08em' }) + K.t(230, 120, L ? '讲究' : 'SPECIAL', { a: 'middle', sz: 8.5, rot: 90, w: 600, ls: '.08em' })
      + '<clipPath id="bpmap"><rect x="20" y="20" width="200" height="200"/></clipPath><g clip-path="url(#bpmap)">' + sec.riv.map(r => { const [x, y] = at(r); return K.circ(x, y, T.pos * 2, r.c, { op: .13 }); }).join('') + '</g>' + sec.riv.map(r => { const [x, y] = at(r); return K.m(BK.rivalSpec(r), x - 11, y - 11, 22) + K.t(x, y + 22, r.name.split(' ')[0], { a: 'middle', sz: 8.5, c: INK }); }).join('')
      + K.line(B.x, B.y, at(near.r)[0], at(near.r)[1], ok ? K.OK : K.NO, 1.2, '3 3') + K.circ(B.x, B.y, 13, '#FFFFFF', { s: ok ? K.OK : K.NO, sw: 2 }) + K.m({ ...BK.icon(B), ex: [] }, B.x - 9, B.y - 9, 18)
      + K.cap(242, 34, L ? '个性' : 'personality', { sz: 8.5 }) + K.t(242, 52, BK.PERS[B.pers][L], { f: 'disp', sz: 16, c: BK.col(B) })
      + K.cap(242, 78, L ? '语气' : 'voice', { sz: 8.5 }) + K.rect(242, 86, 110, 20 + lines.length * 14, '#FFFFFF', { s: K.LINE, r: 6 }) + lines.map((ln, i) => K.t(250, 104 + i * 14, ln, { f: 'sans', sz: 10.5, c: INK })).join('')
      + K.t(242, 194, vo.v[L], { sz: 9.5, c: vo.ok ? K.OK : K.NO, w: 700 })
      + K.t(242, 212, L ? `离最近的对手 ${near.d}` : `nearest rival: ${near.d}`, { sz: 9.5, c: ok ? K.OK : K.NO, w: 700 }) + K.t(242, 226, L ? `（至少 ${T.pos}）` : `(at least ${T.pos})`, { sz: 9.5, c: ok ? K.OK : K.NO, w: 700 })); },
  checks: B => { const near = BK.near(B), vo = BK.voice(B.voice);
    return [{ id: 'pos', ok: near.d >= T.pos, n: ['Own ground', '自己的位置'], v: [`${near.d} from ${near.r.name} on a map 100 wide (at least ${T.pos})`, `在 100 宽的图上离 ${near.r.name} ${near.d}（至少 ${T.pos}）`] },
      { id: 'voice', ok: vo.ok, n: ['Voice', '语气'], v: vo.n ? vo.v : ['write one line', '请写一句话'] }]; } });
/* 08 · the system */
P.push({ id: 'system', ch: 'system', n: ['The system', '识别系统'], lead: ['A logo alone is not an identity. Add a second colour and decide how much of a page each colour takes: about 60, 30 and 10.', '给标志选好颜色后，再加一种辅助色。试着让主色占页面的 60%，辅色占 30%，剩下的 10% 用点缀色，看看哪些内容最先吸引你的目光。'],
  ctl: () => [{ id: 's1', k: 'r', min: 10, max: 70, step: 1, n: ['Brand colour', '品牌色'], u: '%' }, { id: 's2', k: 'r', min: 0, max: 30, step: 1, n: ['Accent', '点缀色'], u: '%' }, { id: 'acc', k: 'r', min: 0, max: 359, step: 1, n: ['Accent hue', '点缀色的色相'], u: '°' }],
  fig: (L, B) => { const c = BK.col(B), a = BK.acc(B), ic = { ...BK.icon(B), ex: [] }, [g, b1, a1] = BK.shares(B), ph = 204, hb = ph * b1 / 100, ha = ph * a1 / 100, hg = ph - hb - ha, on = C.on(c), s = BK.spec(B, L), ok = (v, t) => Math.abs(v - t) <= 5;
    let pat = ''; for (let r = 0; r * 26 + 22 < hg - 4; r++) for (let q = 0; q < 5; q++) pat += K.m(ic, 26 + q * 27 + (r % 2) * 6, 22 + hb + r * 26, 16, { mono: C.mix(c, '#FFFFFF', .78) });
    return K.svg(360, 240, K.rect(18, 18, 150, ph, '#FFFFFF', { s: K.LINE }) + K.rect(18, 18, 150, hb, c) + (hb > 30 ? fit(s, 93, 18 + hb / 2, 120, Math.min(34, hb - 12), { mono: on, bg: c, lay: BK.wide(B) }) : '') + pat + K.rect(18, 18 + ph - ha, 150, ha, a) + (ha > 16 ? K.textRows(28, 18 + ph - ha + 6, 90, Math.min(2, Math.floor((ha - 8) / 9)), C.on(a)) : '')
      + [[L ? '底色' : 'ground', g, 60, '#FFFFFF'], [L ? '品牌色' : 'brand', b1, 30, c], [L ? '点缀色' : 'accent', a1, 10, a]].map(([n, v, t, col], i) => { const y = 26 + i * 44; return K.rect(188, y, 30, 30, col, { s: K.LINE, r: 3 }) + K.cap(226, y + 11, n, { sz: 8.5 }) + K.t(226, y + 27, v + '%', { f: 'disp', sz: 15, c: ok(v, t) ? K.OK : K.NO }) + K.t(272, y + 27, (L ? '目标 ' : 'aim ') + t + ' ± 5', { sz: 9 }); }).join('')
      + K.line(188, 160, 344, 160, K.LINE) + K.cap(188, 176, L ? '字体' : 'type', { sz: 8.5 }) + K.lock(BK.wordSpec({ ...B, name: 'Aa Bb 123' }, L), 188, 182, 26, { lay: 'word' }) + K.textRows(188, 214, 150, 2, K.LINE, 8, 3)); },
  checks: B => { const [g, b1, a1] = BK.shares(B), row = (id, n, v, t) => ({ id, ok: Math.abs(v - t) <= 5, n, v: [`${v}% of the page (aim ${t}, within 5)`, `占一页的 ${v}%（目标 ${t}，上下 5 以内）`] });
    return [row('g', ['Ground', '底色'], g, T.share[0]), row('b', ['Brand colour', '品牌色'], b1, T.share[1]), row('a', ['Accent', '点缀色'], a1, T.share[2])]; } });
/* 09 · applications */
P.push({ id: 'apply', ch: 'apply', n: ['The applications', '应用'], lead: ['Choose the places your brand goes first. A sound set tests the mark at both ends of its range: something large, something tiny, and something printed in one ink.', '选几个顾客最可能看到标志的地方。试试店面招牌和手机图标，再挑一件只能用单色印刷的物品，看看标志放大、缩小或去掉颜色后是否还清晰。'],
  ctl: () => BK.APPS.map((a, i) => ({ id: 'a' + i, k: 't', n: a[1] })),
  fig: (L, B) => { const s = BK.spec(B, L), ic = BK.icon(B), lay = BK.wide(B), sc = s.k === 'combo' || s.k === 'emb' ? s : ic;
    const draw = { shop: (x, y) => K.shop(sc, x + 4, y + 8, 78, { lay }), van: (x, y) => K.van(sc, x + 4, y + 22, 78, { lay }), cup: (x, y) => K.cup(ic, x + 20, y + 4, 70), card: (x, y) => K.card(sc, x + 6, y + 20, 74, { lay }), tote: (x, y) => K.tote(ic, x + 12, y + 2, 76, { mono: INK }), stamp: (x, y) => K.stamp(ic, x + 18, y + 14, 50, '#1F3A93'), phone: (x, y) => K.phone(ic, x + 22, y + 2, 78), tab: (x, y) => K.tab(ic, x + 3, y + 26, 80, '') };
    return K.svg(360, 240, BK.APPS.map((a, i) => { const x = 6 + (i % 4) * 88, y = 6 + Math.floor(i / 4) * 116, on = B['a' + i]; return (on ? K.rect(x, y, 84, 108, K.SOFT, { r: 4 }) + draw[a[0]](x, y) : K.rect(x + .5, y + .5, 83, 107, 'none', { s: K.LINE, dash: '4 3', r: 4 })) + K.cap(x + 42, y + 102, a[1][L], { a: 'middle', sz: 8, c: on ? INK : K.MUT }); }).join('')); },
  checks: B => { const on = BK.APPS.filter((a, i) => B['a' + i]), has = k => on.some(a => a[2] === k), nm = k => on.filter(a => a[2] === k).map(a => a[1]);
    const row = (id, k, n, miss) => ({ id, ok: has(k), n, v: has(k) ? [nm(k).map(x => x[0]).join(', ').toLowerCase(), nm(k).map(x => x[1]).join('、')] : miss });
    return [{ id: 'n', ok: on.length >= BK.STD.apps, n: ['Enough places', '地方够多'], v: [`${on.length} chosen (at least ${BK.STD.apps})`, `选了 ${on.length} 处（至少 ${BK.STD.apps} 处）`] },
      row('big', 'big', ['Something large', '有大的'], ['add the shop sign or the van', '加上店招或货车']), row('small', 'small', ['Something tiny', '有极小的'], ['add the app icon or the browser tab', '加上应用图标或浏览器标签页']), row('ink', 'ink', ['One ink', '单色印刷'], ['add the bag or the rubber stamp', '加上布袋或橡皮章'])]; } });
/* 10 · the search */
P.push({ id: 'guard', ch: 'protect', n: ['The search', '查重'], lead: ['Before a mark goes out, search the trade. Against each rival count three things: the same picture, the same outer shape, a name that sounds the same. Two of three is a clash. This is good sense, not legal advice.', '把你的设计和同行的标志逐一对照。画的是同一种东西吗？外轮廓相同吗？名字读起来一样吗？三项中有两项相同，游戏就判定有冲突。这个练习不能代替专业法律意见。'],
  x: B => [{ k: 'text', id: 'name', n: ['Name', '名字'], max: 24, sug: 1 }, { k: 'pick', id: 'box', n: ['Frame', '外形'], o: BK.BOXES.map((b, i) => [i, b[1]]) }, { k: 'pick', id: 'g', n: ['Symbol', '图形'], pics: 1, o: [...BK.sect(B).gl, ...MK.GLYPHS.filter(g => !BK.sect(B).gl.includes(g))].map(g => [g, MK.G[g].n, MK.svg({ k: MK.G[g].k, g, w: 9, box: 'none', c: INK }, { h: 30 })]) }],
  fig: (L, B) => { const sec = BK.sect(B), ic = BK.icon(B), head = [['picture', '图'], ['shape', '外形'], ['sound', '读音']];
    return K.svg(360, 240, K.m(ic, 16, 10, 44) + K.t(70, 30, BK.nameOf(B, L), { f: 'disp', sz: 16, c: INK }) + K.cap(70, 46, L ? '你的标志' : 'your mark', { sz: 8.5 }) + head.map((h, i) => K.cap(196 + i * 46, 46, h[L], { a: 'middle', sz: 8.5 })).join('')
      + sec.riv.map((r, i) => { const y = 58 + i * 58, k = BK.clash(B, r), bad = k.n >= T.sim; return K.rect(10, y, 340, 50, bad ? '#FBE9E7' : K.SOFT, { r: 4 }) + K.m(BK.rivalSpec(r), 18, y + 7, 36) + K.t(64, y + 22, r.name, { f: 'sans', sz: 11, c: INK, w: 600 }) + K.t(64, y + 38, (L ? '同样的有 ' : 'shared: ') + k.n + ' / 3', { sz: 9.5, c: bad ? K.NO : K.OK, w: 700 })
          + [k.pic, k.shape, k.sound].map((m, j) => (m ? K.circ(196 + j * 46, y + 25, 9, K.NO) + K.t(196 + j * 46, y + 29, '=', { a: 'middle', sz: 12, c: '#FFFFFF', w: 700 }) : K.circ(196 + j * 46, y + 25, 9, 'none', { s: K.LINE, sw: 1.5 }))).join('') + K.badge(326, y + 25, !bad, 9); }).join('')
      + K.t(180, 234, L ? `同类商品的标志有 ${T.sim} 项相同就算有冲突` : `in one trade, ${T.sim} of 3 shared is a clash`, { a: 'middle', sz: 9.5 })); },
  checks: B => { const sec = BK.sect(B), gen = BK.generic(B), n = BK.letters(B);
    return [...sec.riv.map((r, i) => { const k = BK.clash(B, r); return { id: 'r' + i, ok: k.n < T.sim, n: [r.name.split(' ')[0], r.name.split(' ')[0]], v: [`${k.n} of 3 shared (a clash at ${T.sim})`, `三项中有 ${k.n} 项相同（${T.sim} 项即判定有冲突）`] }; }),
      { id: 'gen', ok: n >= 2 && !gen, n: ['Ownable name', '有辨识度的品牌名'], v: n < 2 ? ['type a name', '请输入名字'] : gen ? ['only the trade’s own words: nobody can own it', '只用了行业通用词，难以区分品牌'] : ['more than the trade’s own words', '品牌名中含有行业通用词以外的内容'] }]; } });
BK.PAGES = P; P.forEach((p, i) => { p.no = String(i + 1).padStart(2, '0'); });
BK.find = id => P.find(p => p.id === id);
BK.pass = (p, B, L) => p.checks(B, L || 0).every(k => k.ok);
/* a page opens when its sheet has been read, skipped or proved */
BK.open = (M, p) => !!(M.read[p.ch] || M.skip[p.ch] || Object.keys(M.proofs || {}).some(k => k.split('/')[0] === p.ch && M.proofs[k]));
BK.done = M => P.filter(p => M.book && M.book[p.id] != null).length;
/* names to offer: invented, one word, and none that sounds like a rival in the trade */
BK.suggest = (B, n) => { const ok = MK.NAMES.filter(x => !/\s/.test(x) && !BK.sect(B).riv.some(r => C.soundsLike(x, r.name))); return ok[n % ok.length]; };

/* ---------- the screens ---------- */
const thumb = (p, L, B) => p.fig(L, B).replace(/<div class="k-pxs">[\s\S]*$/, '');
/* on My studio: the cover and the ten pages */
BK.view = (M, L, t) => { const B = BK.get(M), l = M.lang, n = BK.done(M), all = n === P.length, s = BK.spec(B, l), stale = P.filter(p => M.book[p.id] != null && !BK.pass(p, B, l));
  const cover = K.svg(360, 150, K.crop(14, 12, 332, 126) + fit(s, 120, 66, 190, 70) + K.line(232, 24, 232, 126, K.LINE) + K.cap(244, 36, BK.sect(B).n[l], { c: K.MAG, sz: 9 }) + K.chip(244, 46, 46, 34, BK.col(B), null) + K.chip(294, 46, 46, 34, BK.acc(B), null)
    + K.t(244, 100, l ? `${n} / ${P.length} 页已签` : `${n} / ${P.length} pages signed`, { sz: 10, c: INK, w: 700 }) + (all ? K.t(244, 118, l ? '全部通过' : 'all approved', { sz: 10, c: K.OK, w: 700 }) : ''));
  return `<h2 class="bk-h" id="bp-top">${L(['Your brand book', '你的品牌手册'])}</h2><p class="bp-lead">${L(all ? ['Ten pages, every one resting on a number. This is what a designer hands over at the end of a job.', '这份品牌手册共十页，每页都有明确的检查标准。完成后，你就有了一套可以交给客户使用的品牌规范。'] : ['After each sheet you make one page for a brand of your own. Every page has checks with numbers, the same ones the lessons teach.', '每学完一张图纸，就给自己的品牌做一页手册。每一页都沿用课上学过的数值标准，方便你逐项检查。'])}</p>
    <div class="bp-cover u-sheet">${cover}</div>${stale.length ? `<p class="bp-stale">${L(['A later change broke a signed page:', '修改后，以下已确认的页面不再符合要求：'])} ${stale.map(p => `<button class="u-btn sm ghost" data-page="${p.id}">${p.no} ${L(p.n)}</button>`).join(' ')}</p>` : ''}
    <ol class="bp-pages">${P.map(p => { const open = BK.open(M, p), done = M.book[p.id] != null, c = LZ.ch(p.ch);
      return `<li class="${done ? 'done' : open ? 'open' : 'lock'}"><button ${open ? `data-page="${p.id}"` : `data-sheet="${p.ch}"`}><span class="bp-no">${p.no}</span><span class="bp-pic">${open ? thumb(p, l, B) : K.svg(360, 240, K.reg(180, 104, 26, K.LINE) + K.cap(180, 160, l ? `读完第 ${c.no} 张图纸后打开` : `opens after sheet ${c.no}`, { a: 'middle', sz: 13 }))}</span><b>${L(p.n)}</b><small>${done ? L(['signed off', '已签']) : open ? L(['open', '可以做了']) : L([`sheet ${c.no}: ${c.n[0]}`, `第 ${c.no} 张：${c.n[1]}`])}</small></button></li>`; }).join('')}</ol>`; };
/* a strip for the home screen and a step for a sheet screen */
BK.strip = (M, L) => { const B = BK.get(M), l = M.lang, n = BK.done(M), nx = P.find(p => BK.open(M, p) && M.book[p.id] == null);
  return `<section class="bp-strip u-sheet"><span class="bp-mark">${K.svg(120, 80, fit(BK.spec(B, l), 60, 40, 104, 56))}</span><div><span class="u-cap">${L(['Your brand book', '你的品牌手册'])} · ${n} / ${P.length}</span><b>${L(n ? ['A brand of your own, one page per sheet', '你自己的品牌，每张图纸一页'] : ['Start a brand of your own', '开始做你自己的品牌'])}</b>
    <p>${nx ? L([`Page ${nx.no} is open: ${nx.n[0]}.`, `第 ${nx.no} 页可以做了：${nx.n[1]}。`]) : n === P.length ? L(['All ten pages are signed.', '十页都签好了。']) : L(['Read a sheet to open its page.', '读完一张图纸，就能打开对应的一页。'])}</p></div>
    ${nx ? `<button class="u-btn" data-page="${nx.id}">${L(['Open page', '打开第'])} ${nx.no}${l ? ' 页' : ''}</button>` : `<button class="u-btn ghost" data-go="book">${L(['See the book', '看手册'])}</button>`}</section>`; };
/* o, from the sheet screen: the state tag of this step, and whether this page is the next thing to do there */
BK.step = (ch, M, L, t, o = {}) => { const p = P.find(x => x.ch === ch); if (!p) return ''; const open = BK.open(M, p), done = M.book && M.book[p.id] != null, B = BK.get(M);
  return `<article class="sh-step u-sheet bp-step ${o.state || ''}"><div class="sh-top"><span class="u-cap">${t('step', 3)} · ${L(['Your brand book', '你的品牌手册'])}</span>${o.tag || ''}</div><h2>${L(['Page', '第'])} ${p.no}${M.lang ? ' 页' : ''} · ${L(p.n)}</h2><p>${L(p.lead)}</p>
    ${open ? `<div class="bp-mini">${thumb(p, M.lang, B)}</div><button class="u-btn${done || o.hot === false ? ' ghost' : ''}" data-page="${p.id}">${done ? L(['Signed off. Open it again', '已签。再打开看看']) : L(['Make this page', '做这一页'])}</button>` : `<p class="bp-locked">${L(['It opens when you have read this sheet’s lesson or passed one of its proofs.', '读完这张图纸的课程，或通过其中任意一份校样，就能解锁这一页。'])}</p>`}</article>`; };
const xHtml = (p, B, l, L) => (p.x ? p.x(B, l) : []).map(c => c.k === 'text' ? `<label class="bp-f"><span>${L(c.n)}</span><span class="bp-in"><input type="text" data-bk="${c.id}" maxlength="${c.max}" value="${esc(B[c.id])}" autocomplete="off" autocapitalize="${c.say ? 'sentences' : 'words'}" spellcheck="false">${c.sug ? `<button type="button" class="u-btn sm ghost" data-bsug="${c.id}">${L(['Suggest', '帮我想一个'])}</button>` : ''}</span></label>`
  : `<div class="bp-f"><span>${L(c.n)}</span><div class="bp-pick${c.pics ? ' pics' : ''}${c.wide ? ' wide' : ''}" role="group" aria-label="${L(c.n)}">${c.o.map(([v, n, pic]) => `<button type="button" data-bk="${c.id}" data-v="${v}" aria-pressed="${String(B[c.id]) === String(v)}"${pic ? ` title="${esc(L(n))}" aria-label="${esc(L(n))}"` : ''}>${pic || L(n)}</button>`).join('')}</div></div>`).join('');
const checkHtml = (p, B, l) => p.checks(B, l).map(k => `<li class="${k.ok ? 'ok' : 'no'}"><span class="bp-cn">${k.n[l]}</span><span class="bp-cv">${k.v[l]}</span></li>`).join('');
/* one page of the book */
/* onBtn(step), from the app, gives the button that leads on once the page is signed */
BK.page = (arg, M, L, t, bar, onBtn) => { const p = BK.find(arg.id) || P[0], B = BK.get(M), i = P.indexOf(p), done = M.book[p.id] != null, c = LZ.ch(p.ch), prev = P[i - 1], next = P[i + 1], nOpen = next && BK.open(M, next);
  return bar(L(['Brand book', '品牌手册']) + ' · ' + p.no, `${i + 1} / ${P.length}`) + `<section class="bp-main" data-bpage="${p.id}"><header class="bp-head"><span class="u-cap">${L(['Page', '第'])} ${p.no}${M.lang ? ' 页' : ''} · ${L(['after sheet', '对应图纸'])} ${c.no} ${L(c.n)}</span><h1>${L(p.n)}</h1><p>${L(p.lead)}</p></header>
    <div class="bp-bench"><div class="bp-stage u-sheet ty-fig"></div><div class="bp-side"><div class="bp-x">${xHtml(p, B, M.lang, L)}</div><div class="bp-ctl ty-ctl"></div><ul class="bp-checks">${checkHtml(p, B, M.lang)}</ul>
      <div class="u-row">${done && onBtn ? onBtn({ k: 'page', ch: p.ch, id: p.id }) : ''}<button class="u-btn${done && onBtn ? ' ghost' : ''}" data-bsign>${done ? L(['Sign it again', '重新签一次']) : L(['Sign off this page', '签这一页'])}</button><button class="u-btn ghost" data-peek="${p.ch}">${L(['The lesson', '看这一课'])}</button></div><p class="bp-msg" aria-live="polite">${done ? L(['Signed off. You can still change it.', '已经签过了，仍然可以改。']) : ''}</p></div></div>
    <nav class="bp-nav">${prev ? `<button class="u-btn ghost" data-bgo="${prev.id}">${prev.no} ${L(prev.n)}</button>` : '<span></span>'}${next ? (nOpen ? `<button class="u-btn ghost" data-bgo="${next.id}">${next.no} ${L(next.n)}</button>` : `<button class="u-btn ghost" data-sheet="${next.ch}">${L(['Next page opens after sheet', '下一页在读完这张图纸后打开：'])} ${LZ.ch(next.ch).no}</button>`) : `<button class="u-btn ghost" data-go="book">${L(['The whole book', '整本手册'])}</button>`}</nav></section>`; };
BK.wire = (arg, A) => { const M = A.M, p = BK.find(arg.id) || P[0], B = BK.get(M), host = document.querySelector('.bp-main'), l = M.lang, L = a => a[l]; if (!host) return;
  const ul = host.querySelector('.bp-checks'), msg = host.querySelector('.bp-msg'); let tm = 0, sug = (arg.sug || 0);
  const after = () => { ul.innerHTML = checkHtml(p, B, l); clearTimeout(tm); tm = setTimeout(() => A.save(), 250); };
  const toy = A.mount(host, { ctl: (p.ctl ? p.ctl(B) : []).map(c => ({ ...c, v: B[c.id] })), fig: (lang, s) => p.fig(lang, s) }, B, after);
  const xs = host.querySelector('.bp-x');
  xs.addEventListener('input', e => { const el = e.target.closest('input[data-bk]'); if (!el) return; const k = el.dataset.bk, v = k === 'voice' ? BK.say(el.value) : BK.clean(el.value); if (v !== el.value) el.value = v; B[k] = v; toy.paint(); });
  xs.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.bsug) { const el = xs.querySelector(`input[data-bk="${b.dataset.bsug}"]`); B.name = BK.suggest(B, sug++ + (B.sector * 5)); arg.sug = sug; el.value = B.name; toy.paint(); return; }
    if (b.dataset.bk) { const k = b.dataset.bk, v = /^\d+$/.test(b.dataset.v) ? +b.dataset.v : b.dataset.v; B[k] = v; xs.querySelectorAll(`button[data-bk="${k}"]`).forEach(x => x.setAttribute('aria-pressed', String(x.dataset.v === String(v)))); if (root.FX) root.FX.play('snap'); toy.paint();
} });
  host.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.bgo) { A.save(); return A.swap('page', { id: b.dataset.bgo }); }
    if ('bsign' in b.dataset) { const bad = p.checks(B, l).filter(k => !k.ok); if (bad.length) { msg.textContent = L([`${bad.length} check${bad.length > 1 ? 's' : ''} still fail${bad.length > 1 ? '' : 's'}: ${bad.map(k => k.n[0]).join(', ')}.`, `还有 ${bad.length} 项没过：${bad.map(k => k.n[1]).join('、')}。`]); msg.className = 'bp-msg no'; if (root.FX) root.FX.play('no'); return; }
      const first = M.book[p.id] == null; M.book[p.id] = 1; if (first) M.xp += 30; A.save(); const y = root.scrollY; A.draw(); root.scrollTo(0, y); const st = document.querySelector('.bp-stage'); if (root.FX && st) root.FX.stamp(st, L(['APPROVED', '通过']), 'ok'); } }); };

root.BOOK = BK; if (typeof module !== 'undefined') module.exports = BK;
})(typeof globalThis !== 'undefined' ? globalThis : this);
