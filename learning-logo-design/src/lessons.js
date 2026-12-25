/* Make Your Mark: the lesson registry, the ten sheets of the manual, and the invented brands the pictures use.
   A lesson is a deck of plates. Each plate is one picture with a few sentences:
     { id, k, h: [en, zh], p: [[en, zh], ...], fig: (L, s) => html, ctl: [...], note: (L, s) => text, src: [en, zh] }
   k is the part it plays: idea (the principle), how (how it works), why (why it matters), real (a real story), fault (common mistakes), look (what the proofs will ask).
   ctl makes the picture a toy: { id, k: 'r', min, max, step, v, n, u } is a slider, { id, k: 's', o: [[en, zh], ...], v, n } a choice, { id, k: 't', n, v } a switch.
   fig gets the language (0 or 1) and the state of the controls, and returns the picture. No DOM, so it runs in node. */
(function (root) {
'use strict';
const C = root.MYM || require('./core.js'), MK = root.MK || require('./marks.js'), K = root.KIT || require('./kit.js');
const LZ = { T: {}, ORDER: ['kinds', 'good', 'form', 'letter', 'colour', 'family', 'strategy', 'system', 'apply', 'protect'], PARTS: ['idea', 'how', 'why', 'real', 'fault', 'look'] };
LZ.add = def => { LZ.T[def.id] = def; return def; };
/* 'good/small' -> the lesson, the plate and its number */
LZ.find = ref => { const [id, pid] = String(ref).split('/'), z = LZ.T[id]; if (!z) return null; const i = Math.max(0, z.plates.findIndex(p => p.id === pid)); return { z, i, p: z.plates[i] }; };
LZ.state = p => Object.fromEntries((p.ctl || []).map(c => [c.id, c.v]));

/* the ten sheets, in the order a real job runs. part 0 is the mark, part 1 is the brand. */
LZ.CH = [
  { id: 'kinds', part: 0, n: ['Seven kinds of mark', '标志的七种类型'], sub: ['Wordmark, lettermark, pictorial, abstract, mascot, emblem, combination, and which brief asks for which.', '认识字标、字母标、图形标、抽象标、吉祥物、徽章和组合标，学会根据客户需求选择合适的类型。'] },
  { id: 'good', part: 0, n: ['What makes a mark good', '好标志过四关'], sub: ['Four tests with numbers: small, simple, few colours, one colour.', '从四个方面检验标志：缩小后是否清晰、造型是否简洁、用色是否精简、单色印刷时能否辨认。'] },
  { id: 'form', part: 0, n: ['Form and construction', '形与结构'], sub: ['Figure and ground, negative space, grids, and corrections for the eye.', '认识图与底、负空间和结构网格，看看为什么有时要为视觉效果微调尺寸。'] },
  { id: 'letter', part: 0, n: ['Lettering and wordmarks', '字体与字标'], sub: ['What letters say before they are read, spacing by eye, and making letters your own.', '不同字体给人什么感觉？怎样调整字母间距，让品牌名有自己的特色？'] },
  { id: 'colour', part: 0, n: ['Colour and one colour', '颜色与单色'], sub: ['Owning a colour, standing apart on the shelf, and the versions every mark needs.', '用颜色让人记住品牌，在货架上与同类商品区分开来，再为不同用途准备几种配色版本。'] },
  { id: 'family', part: 0, n: ['The logo family', '标志家族'], sub: ['Lockups, responsive versions, clear space and minimum size.', '学习标志的组合方式，了解响应式标志、周围留白和最小使用尺寸。'] },
  { id: 'strategy', part: 1, n: ['Strategy before visuals', '先策略，后视觉'], sub: ['Purpose, audience, position, personality, name and voice.', '明确品牌为什么存在、服务谁，再确定定位、个性、名称和说话的语气。'] },
  { id: 'system', part: 1, n: ['The identity system', '识别系统'], sub: ['Palette, type, icons, imagery and layout that belong together.', '让配色、字体、图标、图片和版式形成统一的视觉风格。'] },
  { id: 'apply', part: 1, n: ['Applications and guidelines', '应用与规范手册'], sub: ['Signs, packs, screens, and the manual that keeps them the same.', '把设计用在招牌、包装和屏幕上，再写成规范，让大家都知道怎么用。'] },
  { id: 'protect', part: 1, n: ['Architecture, rebrands and trademarks', '品牌架构、换标与商标'], sub: ['One house or many brands, when to change a mark, and how not to copy one.', '旗下产品该不该共用一个品牌？什么时候需要更新标志？怎样降低与其他品牌雷同的风险？'] }
];
LZ.ch = id => LZ.CH.find(c => c.id === id);
LZ.PARTN = [['The mark', '标志'], ['The brand', '品牌']];

/* ---------- invented brands the pictures share ---------- */
const G = '#0B6E4F', B = {};
/* Morrowleaf, a tea house: the client whose home-made logo opens the game */
B.leafBad = { k: 'combo', g: 'leaf', w: 3, box: 'circle', knock: 0, c: G, c2: '#F2B632', c3: '#C2261E', c4: '#9AA0A6', grad: 1, ex: ['rays', 'ring', 'banner', 'shadow'], name: 'Morrowleaf', font: 'script', wt: 400, lay: 'h', cw: G };
B.leaf = { k: 'combo', g: 'leaf', w: 10, box: 'none', c: G, name: 'Morrowleaf', font: 'geo', wt: 700, lay: 'h', cw: '#16181D' };
B.leafKinds = { word: { k: 'word', name: 'Morrowleaf', font: 'geo', wt: 700, c: G }, letter: { k: 'letter', ini: 'M', font: 'geo', wt: 800, box: 'circle', c: G }, pict: { k: 'pict', g: 'leaf', w: 10, box: 'none', c: G }, abs: { k: 'abs', g: 'fan', w: 8, box: 'none', c: G },
  masc: { k: 'masc', g: 'owl', box: 'none', c: G }, emb: { k: 'emb', name: 'Morrowleaf', caps: 1, g: 'leaf', w: 10, box: 'circle', font: 'grot', c: G }, combo: B.leaf };
B.pedalo = { k: 'combo', g: 'wheel', w: 10, box: 'none', c: '#C2410C', name: 'Pedalo', font: 'round', wt: 800, lay: 'h', cw: '#16181D' };
B.tide = { k: 'combo', g: 'wave', w: 11, box: 'none', c: '#0F6E8C', name: 'Tidewell', font: 'grot', wt: 700, lay: 'h', cw: '#16181D' };
B.halden = { k: 'emb', name: 'Halden', caps: 1, g: 'peak', w: 10, box: 'shield', font: 'grot', c: '#1F3A93' };
B.lumo = { k: 'masc', g: 'bear', box: 'none', c: '#5B2A86', name: 'Lumby', font: 'round', wt: 800, lay: 'h', cw: '#16181D' };
B.north = { k: 'letter', ini: 'NBS', name: 'Northwick Building Society', font: 'grot', wt: 800, box: 'round', c: '#1F3A93' };
B.orbita = { k: 'combo', g: 'orbit', w: 9, box: 'none', c: '#16181D', name: 'Orbita', font: 'geo', wt: 700, caps: 1, lay: 'h', cw: '#16181D' };
LZ.B = B;

/* the names of the seven kinds and the one thing that decides each */
LZ.KIND = {
  word: { n: ['wordmark', '字标'], by: ['The whole name, set in letters. Nothing else.', '直接用完整的品牌名称构成标志，不另加图形。'] },
  letter: { n: ['lettermark', '字母标'], by: ['One to three initials, not the whole name. Interlocked initials are called a monogram.', '用一到三个首字母代表品牌。几个字母相互穿插时，就形成了交织字母标。'] },
  pict: { n: ['pictorial mark', '图形标'], by: ['A picture of a real thing you could name: a leaf, a bird, a wheel.', '用能认出具体事物的图形代表品牌，比如一片叶子、一只鸟或一个车轮。'] },
  abs: { n: ['abstract mark', '抽象标'], by: ['A shape that pictures nothing. It means only what the brand teaches people it means.', '用不直接描绘具体事物的形状代表品牌。人们反复看到它，才会逐渐把它和品牌联系起来。'] },
  masc: { n: ['mascot', '吉祥物'], by: ['A character with a face. It can wave, point and change its mood.', '代表品牌的角色，有自己的面孔和表情，还能招手、指路。'] },
  emb: { n: ['emblem', '徽章'], by: ['The name sits inside the shape, together with the picture. You cannot pull them apart.', '品牌名和图形融入同一个轮廓，构成不可分割的整体。'] },
  combo: { n: ['combination mark', '组合标'], by: ['A symbol and the name side by side. Each can also be used alone.', '图形和品牌名组合使用，拆开后也能各自使用。'] }
};

/* ---------- small helpers for pictures ---------- */
const H = {};
/* marks in a row, centred in a sheet W wide: list of [spec, options, caption] */
H.row = (list, y, size, W, o = {}) => { const gap = o.gap != null ? o.gap : (W - list.length * size) / (list.length + 1), x0 = o.gap != null ? (W - list.length * size - (list.length - 1) * gap) / 2 : gap;
  return list.map(([s, mo, capn], i) => { const x = x0 + i * (size + gap); return (mo && mo.bg ? K.rect(x - 6, y - 6, size + 12, size + 12, mo.bg, { r: 4 }) : '') + K.m(s, x, y, size, mo || {}) + (capn ? K.cap(x + size / 2, y + size + (mo && mo.bg ? 22 : 16), capn, { a: 'middle', c: o.capC }) : ''); }).join(''); };
/* a framed panel with a caption above it */
H.panel = (x, y, w, h, label, o = {}) => K.rect(x, y, w, h, o.bg || K.SOFT, { r: 4 }) + (label ? K.cap(x + 6, y + 13, label, { c: o.c || K.MUT }) : '');
/* pass or fail with its number, as one line */
H.verdict = (x, y, ok, text) => K.badge(x + 8, y - 4, ok, 7) + K.t(x + 20, y, text, { sz: 10.5, c: ok ? K.OK : K.NO, w: 700 });
/* a simple person, for scale */
H.person = (x, y, h, c = K.MUT) => K.circ(x, y + h * .12, h * .12, c) + K.path(`M${x - h * .16} ${y + h}V${y + h * .44}a${h * .16} ${h * .16} 0 0 1 ${h * .32} 0V${y + h}Z`, c);
LZ.H = H;

root.LESSONS = LZ; if (typeof module !== 'undefined') module.exports = LZ;
})(typeof globalThis !== 'undefined' ? globalThis : this);
