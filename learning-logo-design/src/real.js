/* Make Your Mark: real marks. The owner of this game asked for the real cases to show the real marks themselves,
   so that the lesson is about the thing itself. A real mark comes from one of two places:
   1. an artwork file: the mark as drawn by its owner, taken from Wikimedia Commons, Wikipedia, or an open collection of brand marks (real-more-art.js). The cleaned files are in art/,
      art/sources.json names where each one came from and its licence, and scripts/art.js packs them into real-art.js;
   2. a drawing in code by this game (real-a.js to real-f.js), from the known geometry and colours of the mark.
      It is used where the game carries no file, and it is close, not exact.
   Real marks are used only on the real case pictures and in the designers' stories, each with its designer and year.
   Every exercise and test still uses invented brands.
   Two switches:
   REAL.on   false: every picture goes back to the plain "After ..." study, with no real mark at all.
   REAL.art  'all': show every artwork file the game carries. 'free': only the files that are public domain or under a free licence
             (the others are logos that Wikipedia itself shows as fair use). 'off': drawings in code only.
   No DOM: every function returns SVG text. */
(function (root) {
'use strict';
const REAL = { on: true, art: 'all', M: {}, ART: {} }, f2 = v => +(+v).toFixed(2);
/* REAL.add('ibm1972', { w: 2.5, n: ['IBM logo', 'IBM 标志'], by: ['Paul Rand, 1972', '保罗·兰德，1972 年'], d: o => '<path .../>' })
   d draws the mark in a box 100 high and 100 × w wide, its own colours on a clear ground. o.mono, when given, is one colour to draw it in. */
REAL.add = (id, m) => { REAL.M[id] = m; return m; };
REAL.has = id => !!REAL.M[id];
/* use the real drawing? Only when the switch is on and the drawing exists */
REAL.use = (...ids) => REAL.on && ids.every(REAL.has);
REAL.w = (id, h) => (REAL.has(id) ? REAL.M[id].w * h : 0);
/* the mark h high with its top left corner at x, y */
REAL.m = (id, x, y, h, o = {}) => (REAL.has(id) ? `<g transform="translate(${f2(x)} ${f2(y)}) scale(${f2(h / 100)})">${REAL.M[id].d(o)}</g>` : '');
/* the mark h high, centred on cx, cy */
REAL.c = (id, cx, cy, h, o = {}) => REAL.m(id, cx - REAL.w(id, h) / 2, cy - h / 2, h, o);
/* ---------- artwork files ----------
   REAL.ART[id] = { vb: [x, y, w, h], s: 'shapes' or img: 'data:image/...', at: where it came from, free: free licence or not, part: only a piece of a mark,
                    by: author and licence, where the licence asks for them }
   real-art.js fills REAL.ART, real-swap.js then puts each file in the place of the drawing of the same id. */
REAL.arts = id => { const a = REAL.ART[id]; return !!a && (REAL.art === 'all' || (REAL.art === 'free' && a.free)); };
/* the artwork of id stretched over the box x, y, w, h. o.mono: one colour (white shapes stay white). o.over: more SVG, in the units of the file.
   o.win: show only this window of the file, [x, y, w, h] in its units */
REAL.pic = (id, x, y, w, h, o = {}) => { const a = REAL.ART[id]; if (!a) return '';
  let s = a.img ? `<image href="${a.img}" width="${a.vb[2]}" height="${a.vb[3]}" preserveAspectRatio="none"/>` : a.s;
  if (o.mono && !a.img) s = s.replace(/fill="(#[0-9A-Fa-f]{6})"/g, (m, c) => (c.toUpperCase() === '#FFFFFF' ? m : `fill="${o.mono}"`));
  return `<svg x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}" viewBox="${(o.win || a.vb).join(' ')}" preserveAspectRatio="none">${s}${o.over || ''}</svg>`; };
/* the line under a picture: what it is, who drew it and when, where the picture of it comes from, and whose it is */
REAL.NOTE = ['Redrawn in code by this game for teaching. The mark belongs to its owner.', '本游戏为教学用代码重画。商标归其所有者。'];
REAL.OWN = ['Each mark belongs to its owner.', '商标归其各自的所有者。'];
const AT = { 'Wikimedia Commons': '维基共享资源', Wikipedia: '维基百科', 'Simple Icons': '开放图标库 Simple Icons', 'SVG Logos': '开放图标库 SVG Logos' };
/* how one mark is shown: m.how when it is a mix, else the photographer, else the place its file came from, else the drawing */
const how = m => m.how || (m.art && m.art.photo ? [`photograph by ${m.art.by}, from ${m.art.at}`, `照片由 ${m.art.by.replace(', ', ' 拍摄，')}，来自${AT[m.art.at] || m.art.at}`] : m.art ? [`artwork from ${m.art.at}`, `图稿来自${AT[m.art.at] || m.art.at}`] : ['redrawn in code by this game', '本游戏用代码重画']);
REAL.src = (...ids) => { const a = ids.filter(REAL.has).map(id => REAL.M[id]), names = [a.map(m => `${m.n[0]}, ${m.by[0]}.`).join(' '), a.map(m => `${m.n[1]}，${m.by[1]}。`).join('')];
  if (a.every(m => !m.art && !m.how)) return [names[0] + ' ' + REAL.NOTE[0], names[1] + REAL.NOTE[1]];
  if (new Set(a.map(m => how(m)[0])).size === 1) { const h = how(a[0]); return [`${names[0]} ${h[0][0].toUpperCase()}${h[0].slice(1)}, shown for teaching. ${a.length > 1 ? REAL.OWN[0] : 'The mark belongs to its owner.'}`, `${names[1]}${h[1]}，仅作教学展示。${a.length > 1 ? REAL.OWN[1] : '商标归其所有者。'}`]; }
  return [a.map(m => `${m.n[0]}, ${m.by[0]}: ${how(m)[0]}.`).join(' ') + ' Shown for teaching. ' + REAL.OWN[0], a.map(m => `${m.n[1]}，${m.by[1]}：${how(m)[1]}。`).join('') + '仅作教学展示。' + REAL.OWN[1]]; };
/* does a credit line say where the picture of a real mark comes from? (the content check and the stories ask) */
REAL.CREDIT = /[Rr]edrawn in code by this game|[Pp]hotograph by .+, from Wiki|[Aa]rtwork from (Wiki|Simple Icons|SVG Logos)|本游戏(为教学)?用代码重画|图稿来自(维基|开放图标库)|照片由 .+来自维基/;
if (typeof module !== 'undefined' && module.exports) module.exports = REAL;
root.REAL = REAL;
})(typeof window !== 'undefined' ? window : globalThis);
