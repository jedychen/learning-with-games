/* The drawing kit: everything a lesson picture is drawn with. No screen in here, so it also runs in node.

   A picture is { w, h, body }: the inside of an SVG drawn in a box w by h. Make one with K.fig(w, h, body, { bg }).
   The stage is close to square on a desktop and wider than tall on a phone, so 480 by 400 or 440 by 440 fill it best.

   THE HOUSE RULES OF A PICTURE
     - It is a plate from a fine design manual, not a diagram: real words, real type, a real composition on a sheet.
     - Sizes come from one scale (K.S: 9, 10.5, 12, 18, 27, 40, 60, 90). Positions are multiples of 6 where nothing else decides.
     - Notes are quiet: hairlines and small labels in one colour (K.C.note). The specimen is the hero, the notes whisper.
     - Colours are named (K.C) or made with K.ok(L, C, h). Typefaces are named (K.t(..., { face: 'old' })): see GD.FACE.

   TEXT      K.t(x, y, s, o)            one line; y is the baseline. o = { size, face, w (weight), fill, a: 'start' | 'middle' | 'end', track (em), it, rot, op }
             K.tt(x, y, [lines], o)     several lines; o.lead is the distance between baselines (a number of pixels, or below 4 a multiple of the size)
             K.para(x, y, w, s, o)      a paragraph wrapped to width w (o.align 'l' | 'j' | 'c' | 'r', o.max = lines to show); K.wrap(s, w, o) gives the lines
             K.tw(s, o)                 how wide a line is (measured)      K.track(size, caps)  the tracking a size wants
   SHAPES    K.r(x, y, w, h, fill, o)   K.c(cx, cy, r, fill, o)   K.e(cx, cy, rx, ry, fill, o)   K.l(x1, y1, x2, y2, stroke, sw, o)   K.p(d, fill, o)   K.poly([[x, y], ...], fill, o)
             o = { stroke, sw, op, rx, rot, dash }                          K.g(body, { x, y, s, rot, op })  a group, moved, scaled, turned
             K.clip(x, y, w, h, body)   body cut to a box                   K.grad(a, b, o) gives a fill that fades from a to b: use it as `fill`, and put K.defs() once at the end of the body
   SHEETS    K.sheet(x, y, w, h, body, o)   a page lying on the picture: paper, a soft shadow, body drawn in the page's own coordinates and cut at its edges. o = { bg, s (scale) }
             K.doc(doc, lang, x, y, s)      one of the game's own pages (GD.poster, GD.event, a toy page) drawn as a sheet
             K.poster(lang, o)              a page from the poster system: o = { lay: 'flag' | 'disc' | 'plain' | 'flow' | 'axis', th: 0..4 or a theme, c: its words, ...any choice of GD.poster }
   GRIDS     K.grid({ w, h, m, cols, gut, rows, base })   then g.x(i), g.xe(i), g.span(n), g.y(j), g.ye(j), g.bl(k): column edges, widths, row edges, baselines
             K.gridOn(g, { cols, rows, base, margin })    the grid drawn over a sheet
   NOTES     K.note(x, y, s, o)   a label            K.call(x, y, tx, ty, s, o)   a label at (tx, ty) with a hairline to (x, y)
             K.dim(x1, y1, x2, y2, s, o)   a measured distance with ticks at both ends      K.cap(x, y, s, o)   a caption in grey
             K.mark(x, y, ok)   a small tick or cross      K.guide(x1, y1, x2, y2, o)   a dashed guide line
   COLOUR    K.ok(L, C, h)  a colour from lightness, chroma, hue         K.sw(x, y, w, h, hex, label, o)  a swatch with its name under it
   IMAGES    K.photo(kind, x, y, w, h, o)   a drawn "photograph" cut to a box: kind = 'dune' | 'portrait' | 'tower' | 'fruit' | 'sea' | 'leaf'. o = { crop: [x, y, w, h] of the 400 by 300 scene, tone: [dark, light], grey }
   TYPE      K.M(face)   measured letter proportions of a face, as parts of the size: { cap, x, asc, desc }     K.alike(face, size)  the size at which it looks as large as grot at `size`
             K.fit(s, w, o)   the size that makes a line exactly w wide */
(function (root) {
'use strict';
const G = root.GD || require('./core.js');
const K = {}, esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), n1 = v => Math.round(v * 10) / 10, n2 = v => Math.round(v * 100) / 100;
K.esc = esc; K.ok = (L, C, h) => G.oklch(L, C, h);
K.S = [9, 10.5, 12, 18, 27, 40, 60, 90];
K.C = { paper: K.ok(.965, .008, 90), sheet: K.ok(.99, .004, 90), ink: K.ok(.2, .006, 60), mute: K.ok(.55, .008, 70), line: K.ok(.84, .008, 80), soft: K.ok(.92, .01, 85), red: K.ok(.56, .21, 30), blue: K.ok(.45, .17, 260), yellow: K.ok(.85, .16, 90), green: K.ok(.52, .12, 155), note: K.ok(.56, .2, 355), yes: K.ok(.5, .13, 150), no: K.ok(.55, .2, 28), white: '#FFFFFF', black: '#111111' };
let uid = 0, pending = [];
const id = p => p + (++uid).toString(36);
K.defs = () => { const d = pending.join(''); pending = []; return d ? `<defs>${d}</defs>` : ''; };
K.fig = (w, h, body, o = {}) => ({ w, h, body: (o.bg === null ? '' : `<rect width="${w}" height="${h}" fill="${o.bg || K.C.paper}"/>`) + body + K.defs() });

/* ---------- text ---------- */
const face = k => G.face(k).replace(/"/g, "'");
K.track = (size, caps) => caps ? .08 : size >= 60 ? -.025 : size >= 36 ? -.02 : size >= 24 ? -.01 : size <= 10 ? .02 : 0;
/* a line set to a length (o.len) opens or closes its word spaces, not its letters: `ws` is what each space gets; textLength only takes up the last hair */
K.t = (x, y, s, o = {}) => { const size = o.size || 12, tr = o.track != null ? o.track : K.track(size, o.caps), gaps = o.len ? String(s).split(' ').length - 1 : 0, spare = gaps && !CJK.test(s) ? o.len - K.tw(s, { ...o, size, track: tr }) : 0, ws = spare && Math.abs(spare) < o.len * .3 ? spare / gaps : 0;
  return `<text x="${n1(x)}" y="${n1(y)}" font-size="${size}" fill="${o.fill || K.C.ink}" font-family="${face(o.face || 'grot')}" font-weight="${o.face === 'cond' || o.face === 'script' ? 400 : o.w || 400}"${o.it ? ' font-style="italic"' : ''}${o.a && o.a !== 'start' ? ` text-anchor="${o.a}"` : ''}${tr ? ` letter-spacing="${n2(tr)}em"` : ''}${o.op != null ? ` opacity="${o.op}"` : ''}${o.rot ? ` transform="rotate(${o.rot} ${n1(x)} ${n1(y)})"` : ''}${o.len ? ` textLength="${n1(o.len)}" lengthAdjust="spacing"` : ''} style="font-kerning:normal${ws ? `;word-spacing:${n2(ws)}px` : ''}${o.feat ? `;font-feature-settings:${o.feat}` : ''}${o.sc ? ';font-variant-caps:small-caps' : ''}">${esc(s)}</text>`; };
K.tt = (x, y, lines, o = {}) => { const size = o.size || 12, lead = o.lead == null ? size * 1.2 : o.lead < 4 ? o.lead * size : o.lead; return lines.map((s, i) => K.t(x, y + i * lead, s, o)).join(''); };
const CJK = /[\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF\u3000-\u303F]/;
/* How wide a line is, from the measured letters of the embedded typefaces (src/metrics.js, read by GD.charW). Kerning is left out, so a line comes out a hair narrower than this. */
K.tw = (s, o = {}) => { const size = o.size || 12, tr = o.track != null ? o.track : K.track(size, o.caps); let w = 0; for (const ch of String(s)) w += G.charW(ch, o.face || 'grot', +o.w || 400, size, o.it) + tr; return w * size; };
/* the size that makes a line exactly w wide */
K.fit = (s, w, o = {}) => { let z = 100; for (let i = 0; i < 4; i++) z = z * w / K.tw(s, { ...o, size: z }); return z; };
const NOHEAD = /^[，。、；：？！）》」』”’…·%]/, NOTAIL = /[（《「『“‘]$/;   /* Chinese: closing marks never open a line, opening marks never end one */
K.wrap = (s, w, o = {}) => { const out = []; for (const para of String(s).split('\n')) { const zh = CJK.test(para), words = zh ? [...para] : para.split(' '); let line = ''; for (const wd of words) { const tryL = line ? line + (zh ? '' : ' ') + wd : wd; if (line && K.tw(tryL, o) > w) { let cut = line.length; if (zh) { const all = line + wd; while (cut > 1 && (NOHEAD.test(all.slice(cut)) || NOTAIL.test(all.slice(0, cut)))) cut--; if (cut === 1) cut = line.length; out.push(all.slice(0, cut)); line = all.slice(cut); } else { out.push(line); line = wd; } } else line = tryL; } out.push(line); } return out; };
K.para = (x, y, w, s, o = {}) => { const size = o.size || 12, lead = o.lead == null ? size * 1.5 : o.lead < 4 ? o.lead * size : o.lead, al = o.align || 'l'; let lines = K.wrap(s, w, o); if (o.max) lines = lines.slice(0, o.max);
  return lines.map((ln, i) => { const last = i === lines.length - 1, just = al === 'j' && !last && !CJK.test(ln); return K.t(al === 'c' ? x + w / 2 : al === 'r' ? x + w : x, y + i * lead, ln, { ...o, a: al === 'c' ? 'middle' : al === 'r' ? 'end' : 'start', ...(just ? { len: w } : {}) }); }).join(''); };
/* measured letter proportions, as parts of the size. K.alike(face, size, ref) gives the size at which a face looks as large as `ref` (default: grot) does at `size`: equal x-heights, or equal capitals with 'cap'. */
K.M = (f, it) => { const h = G.FM.H; f = { sans: 'grot', serif: 'old', display: 'cond' }[f] || f; return h[f === 'old' && it ? 'oldIt' : f] || { cap: .84, x: .84, asc: .86, desc: .1 }; };
K.alike = (f, size, ref = 'grot', by = 'x') => size * K.M(ref)[by] / K.M(f)[by];

/* ---------- shapes ---------- */
const att = (o = {}, cx, cy) => `${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw || 1}"` : ''}${o.op != null ? ` opacity="${o.op}"` : ''}${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.rot ? ` transform="rotate(${o.rot} ${n1(cx)} ${n1(cy)})"` : ''}${o.cap ? ` stroke-linecap="${o.cap}"` : ''}${o.join ? ` stroke-linejoin="${o.join}"` : ''}${o.style ? ` style="${o.style}"` : ''}`;
K.r = (x, y, w, h, fill, o = {}) => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="${fill || 'none'}"${o.rx ? ` rx="${o.rx}"` : ''}${att(o, x + w / 2, y + h / 2)}/>`;
K.c = (cx, cy, r, fill, o = {}) => `<circle cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(r)}" fill="${fill || 'none'}"${att(o, cx, cy)}/>`;
K.e = (cx, cy, rx, ry, fill, o = {}) => `<ellipse cx="${n1(cx)}" cy="${n1(cy)}" rx="${n1(rx)}" ry="${n1(ry)}" fill="${fill || 'none'}"${att(o, cx, cy)}/>`;
K.l = (x1, y1, x2, y2, stroke, sw = 1, o = {}) => `<line x1="${n1(x1)}" y1="${n1(y1)}" x2="${n1(x2)}" y2="${n1(y2)}"${att({ ...o, stroke: stroke || K.C.ink, sw }, (x1 + x2) / 2, (y1 + y2) / 2)}/>`;
K.p = (d, fill, o = {}) => `<path d="${d}" fill="${fill || 'none'}"${att(o, o.cx || 0, o.cy || 0)}/>`;
K.poly = (pts, fill, o = {}) => `<polygon points="${pts.map(p => n1(p[0]) + ',' + n1(p[1])).join(' ')}" fill="${fill || 'none'}"${att(o, o.cx || 0, o.cy || 0)}/>`;
K.g = (body, o = {}) => `<g${o.x || o.y || o.s || o.rot ? ` transform="${o.x || o.y ? `translate(${n1(o.x || 0)} ${n1(o.y || 0)})` : ''}${o.rot ? ` rotate(${o.rot})` : ''}${o.s ? ` scale(${o.s})` : ''}"` : ''}${o.op != null ? ` opacity="${o.op}"` : ''}${o.style ? ` style="${o.style}"` : ''}>${body}</g>`;
K.clip = (x, y, w, h, body, o = {}) => { const c = id('c'); pending.push(`<clipPath id="${c}"><rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}"${o.rx ? ` rx="${o.rx}"` : ''}/></clipPath>`); return `<g clip-path="url(#${c})">${body}</g>`; };
K.grad = (a, b, o = {}) => { const gid = id('g'), ang = (o.angle == null ? 90 : o.angle) * Math.PI / 180, dx = Math.cos(ang) / 2, dy = Math.sin(ang) / 2;
  pending.push(o.radial ? `<radialGradient id="${gid}" cx="${o.cx == null ? .5 : o.cx}" cy="${o.cy == null ? .5 : o.cy}" r="${o.r || .7}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>` : `<linearGradient id="${gid}" x1="${n2(.5 - dx)}" y1="${n2(.5 - dy)}" x2="${n2(.5 + dx)}" y2="${n2(.5 + dy)}"><stop offset="0" stop-color="${a}"/>${o.mid ? `<stop offset=".5" stop-color="${o.mid}"/>` : ''}<stop offset="1" stop-color="${b}"/></linearGradient>`); return `url(#${gid})`; };

/* ---------- sheets ---------- */
K.sheet = (x, y, w, h, body, o = {}) => { const s = o.s || 1; return K.g(K.r(0, 0, w, h, o.bg || K.C.sheet, { style: o.flat ? '' : `filter:drop-shadow(0 ${n1(1.5 / s)}px ${n1(4 / s)}px rgba(40,30,20,.22))` }) + K.clip(0, 0, w, h, body), { x, y, s: s === 1 ? 0 : s }); };
/* one of the game's own pages, drawn as a sheet. The browser sets such a page as HTML; here its lines are placed by their baselines. */
K.docBody = (doc, lang) => doc.els.map(e => { if (e.type === 'rect') return e.art ? K.g(e.art, { x: e.x, y: e.y }) : e.line ? K.r(e.x + e.line / 2, e.y + e.line / 2, e.w - e.line, e.h - e.line, 'none', { stroke: e.color, sw: e.line, rx: Math.min(e.r || 0, e.w / 2), rot: e.rot }) : K.r(e.x, e.y, e.w, e.h, e.color, { rx: Math.min(e.r || 0, e.w / 2, e.h / 2), rot: e.rot });
  const txt = G.txt(e, lang), lead = (e.lead || 1.2) * e.size, o = { size: e.size, face: e.font, w: e.weight, fill: e.color, track: e.track || 0, a: e.align === 'c' ? 'middle' : e.align === 'r' ? 'end' : 'start' }, lines = e.w ? K.wrap(txt, e.w, o) : txt.split('\n');
  return lines.map((ln, i) => K.t(e.x, e.y + i * lead + lead / 2 + e.size * .36, ln, o)).join(''); }).join('');
K.doc = (doc, lang, x, y, s = 1, o = {}) => K.sheet(x, y, doc.w, doc.h, K.docBody(doc, lang) + (o.over || ''), { bg: doc.bg, s, flat: o.flat });
K.WORDS = [
  { title: ['Night\nMarket', '海港\n夜市'], sub: ['Street food and live music', '街头美食与现场音乐'], date: ['Saturday 14 June, from 6 pm', '6月14日 周六 18:00 开始'], place: ['Harbour Square, Pier 3', '海港广场 3号码头'], price: ['Free entry', '免费入场'], foot: ['nightmarket.example', 'nightmarket.example'] },
  { title: ['Open-air\nCinema', '露天\n电影'], sub: ['Three classics under the stars', '星空下的三部经典'], date: ['Every Friday in July, 8 pm', '7月每周五 20:00'], place: ['Riverside Park, north lawn', '滨江公园 北草坪'], price: ['Tickets 6, children free', '门票6元 儿童免费'], foot: ['Bring a blanket', '请自带野餐垫'] },
  { title: ['Book\nFair', '旧书\n市集'], sub: ['Second-hand books from 40 sellers', '40位摊主的二手好书'], date: ['Sunday 9 March, 10 am to 5 pm', '3月9日 周日 10:00至17:00'], place: ['Old Town Hall, ground floor', '老市政厅 一层'], price: ['Books from 1', '图书1元起'], foot: ['Cash and cards accepted', '支持现金与刷卡'] },
  { title: ['Jazz\nNight', '爵士\n之夜'], sub: ['A quartet, a piano and good coffee', '四重奏、钢琴和好咖啡'], date: ['Thursday 2 May, doors 7.30 pm', '5月2日 周四 19:30 入场'], place: ['Blue Door Café, Mill Lane 12', '蓝门咖啡馆 磨坊巷12号'], price: ['Entry 10, first drink included', '门票10元 含一杯饮品'], foot: ['Seats are limited', '座位有限'] }
];
/* a page from the poster system (see "the page system" in core.js). o = { lay, th, c, and any choice: size, gap, font, color, dx, x, top, pad, far } */
K.posterDoc = (lang, o = {}) => { const th = typeof o.th === 'object' ? o.th : G.THEMES[o.th || 0], c = typeof o.c === 'object' ? o.c : K.WORDS[o.c || 0], lay = o.lay || 'disc';
  return G.poster(lang, c, { lay, x: 30, top: 30, pad: 30, gap: { head: 12, inter: 36, info: 0, ...o.gap }, size: { title: lang ? 90 : 60, sub: 18, info: 12, foot: 12, ...o.size }, font: { title: lay === 'axis' ? 'serif' : 'sans', sub: 'sans', info: 'sans', foot: 'sans', ...o.font }, color: { ...o.color }, dx: { ...o.dx }, th, far: o.far, ...(o.x != null ? { x: o.x } : {}), ...(o.top != null ? { top: o.top } : {}), ...(o.pad != null ? { pad: o.pad } : {}) }); };
K.poster = (lang, o = {}) => K.posterDoc(lang, o);

/* ---------- grids ---------- */
K.grid = o => { const m = Array.isArray(o.m) ? o.m : [o.m, o.m, o.m, o.m], [mt, mr, mb, ml] = m, cols = o.cols || 1, gut = o.gut || 0, rows = o.rows || 0, rgut = o.rgut != null ? o.rgut : gut, cw = (o.w - ml - mr - (cols - 1) * gut) / cols, rh = rows ? (o.h - mt - mb - (rows - 1) * rgut) / rows : 0;
  return { ...o, m, cols, gut, rows, rgut, cw, rh, x: i => ml + i * (cw + gut), xe: i => ml + i * (cw + gut) + cw, span: n => n * cw + (n - 1) * gut, y: j => mt + j * (rh + rgut), ye: j => mt + j * (rh + rgut) + rh, bl: k => mt + k * (o.base || 6), left: ml, right: o.w - mr, top: mt, bottom: o.h - mb }; };
K.gridOn = (g, o = {}) => { const c = o.c || K.C.note, out = []; const cols = o.cols !== false, rows = !!o.rows && g.rows;
  if (cols) for (let i = 0; i < g.cols; i++) out.push(K.r(g.x(i), g.top, g.cw, g.bottom - g.top, c, { op: o.fill == null ? .09 : o.fill }), K.l(g.x(i), g.top, g.x(i), g.bottom, c, .5, { op: .7 }), K.l(g.xe(i), g.top, g.xe(i), g.bottom, c, .5, { op: .7 }));
  if (rows) for (let j = 0; j < g.rows; j++) out.push(K.l(g.left, g.y(j), g.right, g.y(j), c, .5, { op: .7 }), K.l(g.left, g.ye(j), g.right, g.ye(j), c, .5, { op: .7 }));
  if (o.base) for (let y = g.top; y <= g.bottom + .01; y += g.base || 6) out.push(K.l(g.left, y, g.right, y, o.bc || K.C.blue, .35, { op: .55 }));
  if (o.margin) out.push(K.r(g.left, g.top, g.right - g.left, g.bottom - g.top, 'none', { stroke: c, sw: .6 })); return out.join(''); };

/* ---------- notes ---------- quiet: hairlines and small labels in one colour */
K.note = (x, y, s, o = {}) => K.t(x, y, s, { size: 9.5, w: 500, fill: K.C.note, track: .01, ...o });
K.cap = (x, y, s, o = {}) => K.t(x, y, s, { size: 9.5, fill: K.C.mute, track: .01, ...o });
K.guide = (x1, y1, x2, y2, o = {}) => K.l(x1, y1, x2, y2, o.c || K.C.note, o.sw || .6, { dash: o.dash === false ? '' : '3 2.5', op: o.op });
K.call = (x, y, tx, ty, s, o = {}) => { const c = o.c || K.C.note, a = o.a || (tx < x ? 'end' : 'start'), dx = a === 'end' ? -4 : a === 'middle' ? 0 : 4; return K.l(x, y, tx, ty, c, .6) + (o.dot === false ? '' : K.c(x, y, 1.6, c)) + K.note(tx + dx, ty + (a === 'middle' ? (ty < y ? -5 : 12) : 3.2), s, { a, fill: c, ...o.t }); };
K.dim = (x1, y1, x2, y2, s, o = {}) => { const c = o.c || K.C.note, hor = Math.abs(y1 - y2) < .01, t = 3.5, side = o.side || 1; return K.l(x1, y1, x2, y2, c, .6) + (hor ? K.l(x1, y1 - t, x1, y1 + t, c, .6) + K.l(x2, y2 - t, x2, y2 + t, c, .6) : K.l(x1 - t, y1, x1 + t, y1, c, .6) + K.l(x2 - t, y2, x2 + t, y2, c, .6)) + (s == null ? '' : hor ? K.note((x1 + x2) / 2, y1 + (side > 0 ? -5 : 12), s, { a: 'middle', fill: c }) : K.note(x1 + (side > 0 ? 6 : -6), (y1 + y2) / 2 + 3.2, s, { a: side > 0 ? 'start' : 'end', fill: c })); };
K.mark = (x, y, ok, o = {}) => { const r = o.r || 8, c = ok ? K.C.yes : K.C.no; return K.c(x, y, r, c) + (ok ? K.p(`M${n1(x - r * .42)} ${n1(y + r * .02)}L${n1(x - r * .1)} ${n1(y + r * .34)}L${n1(x + r * .45)} ${n1(y - r * .32)}`, 'none', { stroke: '#fff', sw: r * .2, cap: 'round', join: 'round' }) : K.p(`M${n1(x - r * .32)} ${n1(y - r * .32)}L${n1(x + r * .32)} ${n1(y + r * .32)}M${n1(x + r * .32)} ${n1(y - r * .32)}L${n1(x - r * .32)} ${n1(y + r * .32)}`, 'none', { stroke: '#fff', sw: r * .2, cap: 'round' })); };

/* ---------- colour ---------- */
K.sw = (x, y, w, h, hex, label, o = {}) => K.r(x, y, w, h, hex, { rx: o.rx || 0, ...(o.ring ? { stroke: K.C.line, sw: .6 } : {}) }) + (label == null ? '' : K.cap(o.a === 'middle' ? x + w / 2 : x, y + h + 12, label, { a: o.a || 'start', ...o.t }));

/* ---------- drawn photographs ---------- each scene is drawn in a box 400 by 300, then cut to the frame like a photo to its crop */
const SCENE = {
  dune: T => K.r(0, 0, 400, 300, K.grad(T(.9), T(.72), { angle: 90 })) + K.c(292, 96, 34, T(.97)) + K.p('M0 214C70 168 130 150 206 178C262 198 320 190 400 150V300H0Z', T(.5)) + K.p('M0 252C80 214 168 222 250 244C310 260 356 250 400 232V300H0Z', T(.34)) + K.p('M206 178C230 204 236 228 250 244C200 232 150 226 96 232C150 214 190 200 206 178Z', T(.42)),
  sea: T => K.r(0, 0, 400, 300, K.grad(T(.86), T(.94), { angle: 90 })) + K.r(0, 172, 400, 128, K.grad(T(.46), T(.26), { angle: 90 })) + K.c(120, 150, 26, T(.98)) + K.r(96, 176, 48, 3, T(.8)) + K.r(104, 186, 32, 2.5, T(.7)) + K.r(110, 196, 20, 2, T(.62)) + K.p('M300 172L316 128L332 172Z', T(.2)) + K.r(315, 128, 1.5, 44, T(.2)),
  tower: T => K.r(0, 0, 400, 300, K.grad(T(.93), T(.8), { angle: 90 })) + K.poly([[150, 300], [150, 70], [214, 40], [214, 300]], T(.3)) + K.poly([[214, 300], [214, 40], [262, 70], [262, 300]], T(.46)) + Array.from({ length: 9 }, (_, i) => K.r(160, 84 + i * 23, 44, 9, T(.62))).join('') + Array.from({ length: 9 }, (_, i) => K.poly([[222, 66 + i * 23], [254, 84 + i * 23 - 4], [254, 93 + i * 23 - 4], [222, 75 + i * 23]], T(.72))).join('') + K.r(0, 268, 400, 32, T(.22)) + K.poly([[40, 268], [40, 190], [96, 190], [96, 268]], T(.4)) + K.poly([[300, 268], [300, 150], [360, 150], [360, 268]], T(.36)),
  portrait: T => K.r(0, 0, 400, 300, K.grad(T(.88), T(.7), { radial: true, cx: .62, cy: .3, r: .8 })) + K.p('M92 300C96 232 140 204 200 204C260 204 304 232 308 300Z', T(.24)) + K.p('M176 176H224V214C212 226 188 226 176 214Z', T(.56)) + K.e(200, 132, 52, 62, T(.62)) + K.p('M148 124C146 76 176 58 204 58C238 58 258 82 252 132C246 104 226 90 196 92C172 94 156 104 148 124Z', T(.18)) + K.p('M200 132C226 132 250 150 250 150C244 178 226 194 200 194Z', T(.5), { op: .55 }),
  fruit: T => K.r(0, 0, 400, 300, T(.9)) + K.r(0, 190, 400, 110, K.grad(T(.6), T(.48), { angle: 90 })) + K.e(200, 222, 120, 16, T(.36), { op: .5 }) + K.p('M96 168H304C300 214 262 232 200 232C138 232 100 214 96 168Z', T(.97)) + K.e(200, 168, 104, 14, T(.82)) + K.c(160, 150, 30, T(.44)) + K.c(214, 142, 34, T(.3)) + K.c(256, 156, 24, T(.52)) + K.p('M214 108C216 98 224 94 230 92', 'none', { stroke: T(.2), sw: 3, cap: 'round' }),
  leaf: T => K.r(0, 0, 400, 300, T(.93)) + K.p('M200 284C120 236 84 160 120 60C200 84 260 150 240 250Z', T(.36)) + K.p('M200 284C196 220 170 130 124 66', 'none', { stroke: T(.6), sw: 3 }) + [[176, 190, 130, 176], [166, 150, 122, 132], [186, 226, 146, 222], [184, 168, 226, 150], [196, 210, 238, 200]].map(([a, b, c, d]) => K.l(a, b, c, d, T(.56), 1.6)).join('') + K.p('M258 280C300 240 330 190 318 120C282 150 262 200 258 280Z', T(.5))
};
K.photo = (kind, x, y, w, h, o = {}) => { const [d, l] = o.tone || [K.ok(.24, .03, 250), K.ok(.96, .02, 85)], T = v => o.grey ? K.ok(.15 + v * .82, 0, 0) : G.mix(d, l, Math.max(0, Math.min(1, v))), [cx, cy, cw, ch] = o.crop || [0, 0, 400, 300], k = Math.max(w / cw, h / ch), ox = x + (w - cw * k) / 2 - cx * k, oy = y + (h - ch * k) / 2 - cy * k;
  return K.clip(x, y, w, h, K.g((SCENE[kind] || SCENE.dune)(T), { x: ox, y: oy, s: k }), o.rx ? { rx: o.rx } : {}); };
K.SCENES = Object.keys(SCENE);

root.KIT = K; if (typeof module !== 'undefined') module.exports = K;
})(globalThis);
