/* Make Your Mark: real marks, the artwork in place of the drawing. See real.js.
   real-art.js carries the artwork files (art/). Here each file takes the place of the drawing of the same id from real-a.js to real-f.js:
   the mark gets the proportions of the file, m.d draws the file, and m.art says where it came from (the credit line reads it).
   The drawing is kept as m.drawn. REAL.art in real.js chooses which files are used: 'all', 'free' (public domain only) or 'off'.
   A few marks need more than a plain swap, because a lesson moves or recolours a part of them. They follow the plain ones. */
(function (root) {
'use strict';
const REAL = root.REAL || require('./real.js'), f2 = v => +(+v).toFixed(2);
const ratio = id => { const v = REAL.ART[id].vb; return +(v[2] / v[3]).toFixed(4); };

/* the plain case: the file fills the box of the mark, 100 high */
for (const id of Object.keys(REAL.ART)) { const a = REAL.ART[id], m = REAL.M[id]; if (!m || a.part || !REAL.arts(id)) continue;
  const w = ratio(id); m.drawn = { w: m.w, d: m.d }; m.w = w; m.art = a; m.d = (o = {}) => REAL.pic(id, 0, 0, 100 * w, 100, o); }

/* the later tyre man is now a file: the Michelin logo in use from 2017, with the name under the figure */
if (REAL.M.bibendum_later && REAL.M.bibendum_later.art) Object.assign(REAL.M.bibendum_later, { n: ['Michelin logo with the tyre man', '带轮胎人的米其林标志'], by: ['Michelin, in use from 2017', '米其林，2017 年起使用'] });

/* FedEx: the lesson lights up the arrow between the E and the x. The arrow is drawn over the file in the file's own units:
   its shaft is the gap between the two lower arms of the E, its head is the white space the x leaves beside it. */
if (REAL.M.fedex && REAL.M.fedex.art) { const w = REAL.M.fedex.w;
  REAL.M.fedex.d = (o = {}) => REAL.pic('fedex', 0, 0, 100 * w, 100, { mono: o.mono, over: o.arrow ? `<path d="M1490 390H1710V250L1900 460L1710 680V530H1490Z" fill="${o.arrow}"/>` : '' }); }

/* American Airlines: a picture (PNG) of the wordmark, cut where the red word meets the blue one, so that the lesson can put the space back (o.sp).
   o.one or o.mono shows the copy in one dark colour. */
if (REAL.M.aa1967 && REAL.M.aa1967.art) { const m = REAL.M.aa1967, a = REAL.ART.aa1967, W = a.vb[2], H = a.vb[3], cut = a.split * W, k = 100 / H, SP = 34;
  m.width = (o = {}) => f2((W * k + (o.sp ? SP : 0)) / 100);
  m.d = (o = {}) => { const id = (o.one || o.mono) && REAL.ART.aa1967_ink ? 'aa1967_ink' : 'aa1967';
    return REAL.pic(id, 0, 0, cut * k, 100, { win: [0, 0, f2(cut), H] }) + REAL.pic(id, cut * k + (o.sp ? SP : 0), 0, (W - cut) * k, 100, { win: [f2(cut), 0, f2(W - cut), H] }); }; }

/* Tiffany: the box and its ribbon stay drawn in code, the name under it is the file */
if (REAL.M.tiffany && REAL.arts('tiffany_word')) { const m = REAL.M.tiffany, d0 = m.d, ww = 80, hh = ww / ratio('tiffany_word');
  m.drawn = { w: m.w, d: d0 }; m.d = (o = {}) => d0({ ...o, word: REAL.pic('tiffany_word', 50 - ww / 2, 99 - hh, ww, hh, { mono: o.mono }) });
  m.how = [`the name is artwork from ${REAL.ART.tiffany_word.at}, the box is drawn in code by this game`, '名称的图稿来自维基共享资源，盒子由本游戏用代码绘制']; }
})(typeof window !== 'undefined' ? window : globalThis);
