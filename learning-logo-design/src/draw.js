/* The drawing kit: everything a picture is drawn with. No screen in here, so it also runs in node.

   A picture is { w, h, body }: the inside of an SVG drawn in a box w by h. Make one with D.fig(w, h, body, { bg }).
   480 by 400 fills the stage best on a desktop and still reads on a phone. The ground is the pasteboard (D.C.paper); specimens lie on white sheets.

   THE HOUSE RULES OF A PICTURE
     - It is a plate from a fine identity manual, not a diagram: real marks, real type, a real composition.
     - Sizes come from one scale (D.S: 9, 10.5, 12, 18, 27, 40, 60, 90). Positions are multiples of 6 where nothing else decides.
     - Notes are quiet: hairlines and small sentence-case labels in process cyan (D.C.note). The specimen is the hero, the notes whisper.
     - One thing is taught per picture. The weaker example is a realistic mistake and differs from the better one in that one thing only.

   TEXT      D.t(x, y, s, o)            one line; y is the baseline. o = { size, face, w (weight), fill, a: 'start' | 'middle' | 'end', track (em), it, rot, op }
             D.tt(x, y, [lines], o)     several lines; o.lead is the distance between baselines (pixels, or below 4 a multiple of the size)
             D.para(x, y, w, s, o)      a paragraph wrapped to width w (o.align 'l' | 'j' | 'c' | 'r', o.max = lines to show); D.wrap(s, w, o) gives the lines
             D.tw(s, o)                 how wide a line is (measured)      D.fit(s, w, o)  the size that makes a line exactly w wide
   SHAPES    D.r(x, y, w, h, fill, o)   D.c(cx, cy, r, fill, o)   D.e(cx, cy, rx, ry, fill, o)   D.l(x1, y1, x2, y2, stroke, sw, o)   D.p(d, fill, o)   D.poly([[x, y], ...], fill, o)
             o = { stroke, sw, op, rx, rot, dash }                          D.g(body, { x, y, s, rot, op })  a group, moved, scaled, turned
             D.clip(x, y, w, h, body, { rx })   body cut to a box           D.grad(a, b, o) gives a fill that fades from a to b
   SHEETS    D.sheet(x, y, w, h, body, o)   a sheet lying on the pasteboard: white, a soft shadow, body in the sheet's own coordinates, cut at its edges. o = { bg, s (scale), flat, crops }
             D.crops(x, y, w, h, o)         crop marks round a box     D.reg(x, y, r)   a register mark     D.inks(x, y, s, list)   a row of ink patches
   GRIDS     D.grid({ w, h, m, cols, gut, rows, base })   D.gridOn(g, { cols, rows, base, margin })
   NOTES     D.note(x, y, s, o)   a label            D.call(x, y, tx, ty, s, o)   a label at (tx, ty) with a hairline to (x, y)
             D.dim(x1, y1, x2, y2, s, o)   a measured distance with ticks at both ends      D.cap(x, y, s, o)   a caption in grey
             D.mark(x, y, ok)   a small tick or cross      D.guide(x1, y1, x2, y2, o)   a dashed guide line
   COLOUR    D.ok(L, C, h)  a colour from lightness, chroma, hue         D.sw(x, y, w, h, hex, label, o)  a swatch with its name under it
   TRUE SIZE D.px(body, w, h, size, x, y, mag)   a drawing w by h rendered at a real `size` px wide and shown magnified: the pixels are real (the page redraws them on a canvas)
   IMAGES    D.photo(kind, x, y, w, h, o)   a drawn photograph cut to a box: 'dune' | 'portrait' | 'tower' | 'fruit' | 'sea' | 'leaf'
   WHOLE LAYOUTS (each returns a finished picture; body is drawn in its own coordinates, 0,0 at the top left of its sheet or tile)
             D.hero(body, caption, o)                 one white sheet with crop marks, 300 by 300 (o.sw, o.sh, o.bg, o.crops: 0), a caption under it, o.over: notes drawn over the whole picture
             D.two(a, b, capA, capB, o)               two sheets 204 by 252 side by side, for a mistake and its repair: same size, same place, one difference. o.marks: [0, 1] puts a cross and a tick
             D.tiles([[bg, body, caption], ...], o)   full-bleed colour tiles filling the picture, o.cols (2). Each body gets a tile of 480/cols by 400/rows. The caption sits in the lower left corner, o.ink its colour
             D.opt(body, o)                           an answer picture for a question: 200 by 200, white (o.bg), body in a 100 by 100 box with 22 round it (o.pad)
   Marks of the invented brands: see brands.js. Realistic objects to print them on: see mock.js. Real marks: see real.js. */
(function (root) {
'use strict';
const C = root.MYM || require('./core.js');
const T = { rgb: C.rgb, hex: C.hex, lum: C.lum, ratio: C.ratio, mix: C.mix }, lin = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
T.oklab = hex => { const [r, g, b] = T.rgb(hex).map(lin), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b); return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s]; };
/* OKLCH: lightness 0 to 1, chroma (about 0 to .3), hue in degrees. A colour the screen cannot show loses chroma until it can. */
T.oklch = (L, C, h) => { const t = h * Math.PI / 180, f = c => { const A = c * Math.cos(t), B = c * Math.sin(t), l = (L + .3963377774 * A + .2158037573 * B) ** 3, m = (L - .1055613458 * A - .0638541728 * B) ** 3, q = (L - .0894841775 * A - 1.291485548 * B) ** 3; return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * q, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * q, -.0041960863 * l - .7034186147 * m + 1.707614701 * q]; };
  let c = C, v = f(c); for (let k = 0; k < 60 && v.some(x => x < -.0005 || x > 1.0005); k++) { c *= .96; v = f(c); }
  return T.hex(v.map(x => { x = Math.max(0, Math.min(1, x)); return 255 * (x <= .0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - .055); })); };
T.toOklch = hex => { const [L, a, b] = T.oklab(hex); return [L, Math.hypot(a, b), (Math.atan2(b, a) * 180 / Math.PI + 360) % 360]; };
T.FACE = {
  grot: '"LWG Grot","Helvetica Neue",Helvetica,"Arial Nova",Arial,"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif',                    /* neo-grotesque: the workhorse */
  geo: '"LWG Geo",Futura,"Century Gothic","Avenir Next",Avenir,"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif',                     /* geometric sans */
  hum: '"LWG Hum","Gill Sans","Gill Sans MT","Gill Sans Nova",Optima,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif',                       /* humanist sans */
  old: '"LWG Old","Iowan Old Style","Palatino Linotype",Palatino,"Book Antiqua",Georgia,"Songti SC",STSong,SimSun,serif',                          /* old-style serif */
  trans: '"LWG Trans",Baskerville,"Baskerville Old Face","Libre Baskerville","Times New Roman",Times,"Songti SC",STSong,SimSun,serif',               /* transitional serif */
  didone: '"LWG Didone",Didot,"Bodoni 72","Bodoni MT","Playfair Display","Times New Roman","Songti SC",STSong,SimSun,serif',                          /* modern serif */
  slab: '"LWG Slab",Rockwell,"Rockwell Nova","Roboto Slab","Courier New","Songti SC",SimSun,serif',
  mono: '"LWG Mono","SF Mono",Menlo,Consolas,"Courier New","PingFang SC",monospace',
  script: '"LWG Script","Snell Roundhand","Brush Script MT","Segoe Script","Kaiti SC",STKaiti,KaiTi,cursive',
  cond: '"LWG Cond",Impact,"Arial Narrow","DIN Condensed","Arial Black","Heiti SC","Microsoft YaHei",sans-serif',                                   /* condensed display */
  hei: '"PingFang SC","Hiragino Sans GB","Heiti SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif',
  song: '"Songti SC",STSong,"Noto Serif CJK SC",SimSun,serif',
  kai: '"Kaiti SC",STKaiti,KaiTi,"Songti SC",serif'
};
T.face = k => T.FACE[k] || T.FACE.grot;
const CJK = /[\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF\u3000-\u303F]/;
/* How wide a letter is, as a part of the type size: measured (src/metrics.js), with what lies between two weights or two optical sizes worked out in proportion. */
const FM = root.GDM || (typeof require !== 'undefined' ? require('./metrics.js') : null), FKEY = { sans: 'grot', serif: 'old', display: 'cond' }, CHI = {}, rowMemo = {};
[...FM.CH].forEach((c, i) => { CHI[c] = i; }); T.FM = FM; for (const rows of Object.values(FM.W)) for (const r of rows) if (typeof r[2] === 'string') r[2] = r[2].split(' ').map(Number);
const mix = (rows, at, i, v) => { let a = rows[0], b = rows[rows.length - 1]; for (const r of rows) { if (r[at] <= v) a = r; if (r[at] >= v) { b = r; break; } } const p = b[at] === a[at] ? 0 : Math.max(0, Math.min(1, (v - a[at]) / (b[at] - a[at]))); return a[2][i] + (b[2][i] - a[2][i]) * p; };
const letter = (k, i, w, size) => { const W = FM.W[k], ops = [...new Set(W.map(r => r[1]))]; if (ops.length < 2) return mix(W, 0, i, w); const p = Math.max(0, Math.min(1, (size - ops[0]) / (ops[1] - ops[0]))), [a, b] = ops.map(o => mix(W.filter(r => r[1] === o), 0, i, w)); return a + (b - a) * p; };
T.charW = (c, font, w = 400, size = 16, it) => { const f = FKEY[font] || font || 'grot', k = f === 'old' && it ? 'oldIt' : FM.W[f] ? f : 'grot', i = CHI[c];
  if (/[‘’“”…]/.test(c) && !FM.W[f]) return 1; if (i == null) return CJK.test(c) ? 1 : f === 'mono' ? .6 : .56; const m = k + i + '|' + w + '|' + Math.round(size); return rowMemo[m] || (rowMemo[m] = letter(k, i, w, size) / 1000); };
const D = {}, esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), n1 = v => Math.round(v * 10) / 10, n2 = v => Math.round(v * 100) / 100;
D.esc = esc; D.ok = (L, C, h) => T.oklch(L, C, h);
D.S = [9, 10.5, 12, 18, 27, 40, 60, 90];
D.C = { paper: '#ECEEF1', sheet: '#FFFFFF', ink: '#16181D', mute: '#6B717B', line: '#CDD1D7', soft: '#F4F5F7', red: '#C4221A', blue: '#1F4E9C', yellow: '#FFD400', green: '#0B7A43', cyan: '#0089BD', magenta: '#D6006F', note: '#0083B8', yes: '#0B7A43', no: '#C4221A', white: '#FFFFFF', black: '#111111' };
let uid = 0, pending = [];
const id = p => p + (++uid).toString(36);
D.defs = () => { const d = pending.join(''); pending = []; return d ? `<defs>${d}</defs>` : ''; };
/* only the definitions this piece uses, for a drawing that becomes an image of its own */
D.defsFor = body => { const got = new Map(), look = t => { for (const m of String(t).matchAll(/(?:url\(#|href="#)([^)"]+)/g)) if (!got.has(m[1])) { const d = D.defOf(m[1]); got.set(m[1], d); if (d) look(d); } }; look(body); const d = [...new Set(got.values())].join(''); return d ? `<defs>${d}</defs>` : ''; };
D.def = s => { pending.push(s); }; D.id = id; D.defOf = i => pending.find(s => s.includes(`id="${i}"`)) || '';
D.fig = (w, h, body, o = {}) => ({ w, h, body: (o.bg === null ? '' : `<rect width="${w}" height="${h}" fill="${o.bg || D.C.paper}"/>`) + body + D.defs() });

/* ---------- text ---------- */
const face = k => T.face(k).replace(/"/g, "'");
D.track = (size, caps) => caps ? .08 : size >= 60 ? -.025 : size >= 36 ? -.02 : size >= 24 ? -.01 : size <= 10 ? .02 : 0;
/* a line set to a length (o.len) opens or closes its word spaces, not its letters: `ws` is what each space gets; textLength only takes up the last hair */
D.t = (x, y, s, o = {}) => { const size = o.size || 12, tr = o.track != null ? o.track : D.track(size, o.caps), gaps = o.len ? String(s).split(' ').length - 1 : 0, spare = gaps && !CJK.test(s) ? o.len - D.tw(s, { ...o, size, track: tr }) : 0, ws = spare && Math.abs(spare) < o.len * .3 ? spare / gaps : 0;
  return `<text x="${n1(x)}" y="${n1(y)}" font-size="${size}" fill="${o.fill || D.C.ink}" font-family="${face(o.face || 'grot')}" font-weight="${o.face === 'cond' || o.face === 'script' ? 400 : o.w || 400}"${o.it ? ' font-style="italic"' : ''}${o.a && o.a !== 'start' ? ` text-anchor="${o.a}"` : ''}${tr ? ` letter-spacing="${n2(tr)}em"` : ''}${o.op != null ? ` opacity="${o.op}"` : ''}${o.rot ? ` transform="rotate(${o.rot} ${n1(x)} ${n1(y)})"` : ''}${o.len ? ` textLength="${n1(o.len)}" lengthAdjust="spacing"` : ''} style="font-kerning:normal${o.halo ? `;paint-order:stroke;stroke:${o.halo};stroke-width:${n1(size * .3)}px;stroke-linejoin:round` : ''}${ws ? `;word-spacing:${n2(ws)}px` : ''}${o.feat ? `;font-feature-settings:${o.feat}` : ''}${o.sc ? ';font-variant-caps:small-caps' : ''}">${esc(s)}</text>`; };
D.tt = (x, y, lines, o = {}) => { const size = o.size || 12, lead = o.lead == null ? size * 1.2 : o.lead < 4 ? o.lead * size : o.lead; return lines.map((s, i) => D.t(x, y + i * lead, s, o)).join(''); };
/* How wide a line is, from the measured letters of the embedded typefaces (src/metrics.js, read by T.charW). Kerning is left out, so a line comes out a hair narrower than this. */
D.tw = (s, o = {}) => { const size = o.size || 12, tr = o.track != null ? o.track : D.track(size, o.caps); let w = 0; for (const ch of String(s)) w += T.charW(ch, o.face || 'grot', +o.w || 400, size, o.it) + tr; return w * size; };
/* the size that makes a line exactly w wide */
D.fit = (s, w, o = {}) => { let z = 100; for (let i = 0; i < 4; i++) z = z * w / D.tw(s, { ...o, size: z }); return z; };
const NOHEAD = /^[，。、；：？！）》」』”’…·%]/, NOTAIL = /[（《「『“‘]$/;   /* Chinese: closing marks never open a line, opening marks never end one */
D.wrap = (s, w, o = {}) => { const out = []; for (const para of String(s).split('\n')) { const zh = CJK.test(para), words = zh ? [...para] : para.split(' '); let line = ''; for (const wd of words) { const tryL = line ? line + (zh ? '' : ' ') + wd : wd; if (line && D.tw(tryL, o) > w) { let cut = line.length; if (zh) { const all = line + wd; while (cut > 1 && (NOHEAD.test(all.slice(cut)) || NOTAIL.test(all.slice(0, cut)))) cut--; if (cut === 1) cut = line.length; out.push(all.slice(0, cut)); line = all.slice(cut); } else { out.push(line); line = wd; } } else line = tryL; } out.push(line); } return out; };
D.para = (x, y, w, s, o = {}) => { const size = o.size || 12, lead = o.lead == null ? size * 1.5 : o.lead < 4 ? o.lead * size : o.lead, al = o.align || 'l'; let lines = D.wrap(s, w, o); if (o.max) lines = lines.slice(0, o.max);
  return lines.map((ln, i) => { const last = i === lines.length - 1, just = al === 'j' && !last && !CJK.test(ln); return D.t(al === 'c' ? x + w / 2 : al === 'r' ? x + w : x, y + i * lead, ln, { ...o, a: al === 'c' ? 'middle' : al === 'r' ? 'end' : 'start', ...(just ? { len: w } : {}) }); }).join(''); };
/* measured letter proportions, as parts of the size. D.alike(face, size, ref) gives the size at which a face looks as large as `ref` (default: grot) does at `size`: equal x-heights, or equal capitals with 'cap'. */
D.M = (f, it) => { const h = T.FM.H; f = { sans: 'grot', serif: 'old', display: 'cond' }[f] || f; return h[f === 'old' && it ? 'oldIt' : f] || { cap: .84, x: .84, asc: .86, desc: .1 }; };
D.alike = (f, size, ref = 'grot', by = 'x') => size * D.M(ref)[by] / D.M(f)[by];

/* ---------- shapes ---------- */
const att = (o = {}, cx, cy) => `${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw || 1}"` : ''}${o.op != null ? ` opacity="${o.op}"` : ''}${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.rot ? ` transform="rotate(${o.rot} ${n1(cx)} ${n1(cy)})"` : ''}${o.cap ? ` stroke-linecap="${o.cap}"` : ''}${o.join ? ` stroke-linejoin="${o.join}"` : ''}${o.style ? ` style="${o.style}"` : ''}`;
D.r = (x, y, w, h, fill, o = {}) => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="${fill || 'none'}"${o.rx ? ` rx="${o.rx}"` : ''}${att(o, x + w / 2, y + h / 2)}/>`;
D.c = (cx, cy, r, fill, o = {}) => `<circle cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(r)}" fill="${fill || 'none'}"${att(o, cx, cy)}/>`;
D.e = (cx, cy, rx, ry, fill, o = {}) => `<ellipse cx="${n1(cx)}" cy="${n1(cy)}" rx="${n1(rx)}" ry="${n1(ry)}" fill="${fill || 'none'}"${att(o, cx, cy)}/>`;
D.l = (x1, y1, x2, y2, stroke, sw = 1, o = {}) => `<line x1="${n1(x1)}" y1="${n1(y1)}" x2="${n1(x2)}" y2="${n1(y2)}"${att({ ...o, stroke: stroke || D.C.ink, sw }, (x1 + x2) / 2, (y1 + y2) / 2)}/>`;
D.p = (d, fill, o = {}) => `<path d="${d}"${o.rule ? ` fill-rule=\"${o.rule}\"` : ''} fill="${fill || 'none'}"${att(o, o.cx || 0, o.cy || 0)}/>`;
D.poly = (pts, fill, o = {}) => `<polygon points="${pts.map(p => n1(p[0]) + ',' + n1(p[1])).join(' ')}" fill="${fill || 'none'}"${att(o, o.cx || 0, o.cy || 0)}/>`;
D.g = (body, o = {}) => `<g${o.x || o.y || o.s || o.rot ? ` transform="${o.x || o.y ? `translate(${n1(o.x || 0)} ${n1(o.y || 0)})` : ''}${o.rot ? ` rotate(${o.rot})` : ''}${o.s ? ` scale(${o.s})` : ''}"` : ''}${o.op != null ? ` opacity="${o.op}"` : ''}${o.style ? ` style="${o.style}"` : ''}>${body}</g>`;
D.clip = (x, y, w, h, body, o = {}) => { const c = id('c'); pending.push(`<clipPath id="${c}"><rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}"${o.rx ? ` rx="${o.rx}"` : ''}/></clipPath>`); return `<g clip-path="url(#${c})">${body}</g>`; };
D.grad = (a, b, o = {}) => { const gid = id('g'), ang = (o.angle == null ? 90 : o.angle) * Math.PI / 180, dx = Math.cos(ang) / 2, dy = Math.sin(ang) / 2;
  pending.push(o.radial ? `<radialGradient id="${gid}" cx="${o.cx == null ? .5 : o.cx}" cy="${o.cy == null ? .5 : o.cy}" r="${o.r || .7}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>` : `<linearGradient id="${gid}" x1="${n2(.5 - dx)}" y1="${n2(.5 - dy)}" x2="${n2(.5 + dx)}" y2="${n2(.5 + dy)}"><stop offset="0" stop-color="${a}"/>${o.mid ? `<stop offset=".5" stop-color="${o.mid}"/>` : ''}<stop offset="1" stop-color="${b}"/></linearGradient>`); return `url(#${gid})`; };

/* ---------- sheets ---------- */
D.sheet = (x, y, w, h, body, o = {}) => { const s = o.s || 1; return D.g(D.r(0, 0, w, h, o.bg || D.C.sheet, { style: o.flat ? '' : `filter:drop-shadow(0 ${n1(1.5 / s)}px ${n1(4 / s)}px rgba(40,30,20,.22))` }) + D.clip(0, 0, w, h, body), { x, y, s: s === 1 ? 0 : s }); };
/* ---------- grids ---------- */
D.grid = o => { const m = Array.isArray(o.m) ? o.m : [o.m, o.m, o.m, o.m], [mt, mr, mb, ml] = m, cols = o.cols || 1, gut = o.gut || 0, rows = o.rows || 0, rgut = o.rgut != null ? o.rgut : gut, cw = (o.w - ml - mr - (cols - 1) * gut) / cols, rh = rows ? (o.h - mt - mb - (rows - 1) * rgut) / rows : 0;
  return { ...o, m, cols, gut, rows, rgut, cw, rh, x: i => ml + i * (cw + gut), xe: i => ml + i * (cw + gut) + cw, span: n => n * cw + (n - 1) * gut, y: j => mt + j * (rh + rgut), ye: j => mt + j * (rh + rgut) + rh, bl: k => mt + k * (o.base || 6), left: ml, right: o.w - mr, top: mt, bottom: o.h - mb }; };
D.gridOn = (g, o = {}) => { const c = o.c || D.C.note, out = []; const cols = o.cols !== false, rows = !!o.rows && g.rows;
  if (cols) for (let i = 0; i < g.cols; i++) out.push(D.r(g.x(i), g.top, g.cw, g.bottom - g.top, c, { op: o.fill == null ? .09 : o.fill }), D.l(g.x(i), g.top, g.x(i), g.bottom, c, .5, { op: .7 }), D.l(g.xe(i), g.top, g.xe(i), g.bottom, c, .5, { op: .7 }));
  if (rows) for (let j = 0; j < g.rows; j++) out.push(D.l(g.left, g.y(j), g.right, g.y(j), c, .5, { op: .7 }), D.l(g.left, g.ye(j), g.right, g.ye(j), c, .5, { op: .7 }));
  if (o.base) for (let y = g.top; y <= g.bottom + .01; y += g.base || 6) out.push(D.l(g.left, y, g.right, y, o.bc || D.C.blue, .35, { op: .55 }));
  if (o.margin) out.push(D.r(g.left, g.top, g.right - g.left, g.bottom - g.top, 'none', { stroke: c, sw: .6 })); return out.join(''); };

/* ---------- notes ---------- quiet: hairlines and small labels in one colour */
D.note = (x, y, s, o = {}) => D.t(x, y, s, { size: 9.5, w: 500, fill: D.C.note, track: .01, ...o });
D.cap = (x, y, s, o = {}) => D.t(x, y, s, { size: 9.5, fill: D.C.mute, track: .01, ...o });
D.guide = (x1, y1, x2, y2, o = {}) => D.l(x1, y1, x2, y2, o.c || D.C.note, o.sw || .6, { dash: o.dash === false ? '' : '3 2.5', op: o.op });
D.call = (x, y, tx, ty, s, o = {}) => { const c = o.c || D.C.note, a = o.a || (tx < x ? 'end' : 'start'), dx = a === 'end' ? -4 : a === 'middle' ? 0 : 4; return D.l(x, y, tx, ty, c, .6) + (o.dot === false ? '' : D.c(x, y, 1.6, c)) + D.note(tx + dx, ty + (a === 'middle' ? (ty < y ? -5 : 12) : 3.2), s, { a, fill: c, ...o.t }); };
D.dim = (x1, y1, x2, y2, s, o = {}) => { const c = o.c || D.C.note, hor = Math.abs(y1 - y2) < .01, t = 3.5, side = o.side || 1; return D.l(x1, y1, x2, y2, c, .6) + (hor ? D.l(x1, y1 - t, x1, y1 + t, c, .6) + D.l(x2, y2 - t, x2, y2 + t, c, .6) : D.l(x1 - t, y1, x1 + t, y1, c, .6) + D.l(x2 - t, y2, x2 + t, y2, c, .6)) + (s == null ? '' : hor ? D.note((x1 + x2) / 2, y1 + (side > 0 ? -5 : 12), s, { a: 'middle', fill: c }) : D.note(x1 + (side > 0 ? 6 : -6), (y1 + y2) / 2 + 3.2, s, { a: side > 0 ? 'start' : 'end', fill: c })); };
D.mark = (x, y, ok, o = {}) => { const r = o.r || 8, c = ok ? D.C.yes : D.C.no; return D.c(x, y, r, c) + (ok ? D.p(`M${n1(x - r * .42)} ${n1(y + r * .02)}L${n1(x - r * .1)} ${n1(y + r * .34)}L${n1(x + r * .45)} ${n1(y - r * .32)}`, 'none', { stroke: '#fff', sw: r * .2, cap: 'round', join: 'round' }) : D.p(`M${n1(x - r * .32)} ${n1(y - r * .32)}L${n1(x + r * .32)} ${n1(y + r * .32)}M${n1(x + r * .32)} ${n1(y - r * .32)}L${n1(x - r * .32)} ${n1(y + r * .32)}`, 'none', { stroke: '#fff', sw: r * .2, cap: 'round' })); };

/* ---------- colour ---------- */
D.sw = (x, y, w, h, hex, label, o = {}) => D.r(x, y, w, h, hex, { rx: o.rx || 0, ...(o.ring ? { stroke: D.C.line, sw: .6 } : {}) }) + (label == null ? '' : D.cap(o.a === 'middle' ? x + w / 2 : x, y + h + 12, label, { a: o.a || 'start', ...o.t }));

/* ---------- drawn photographs ---------- each scene is drawn in a box 400 by 300, then cut to the frame like a photo to its crop */
const SCENE = {
  dune: T => D.r(0, 0, 400, 300, D.grad(T(.9), T(.72), { angle: 90 })) + D.c(292, 96, 34, T(.97)) + D.p('M0 214C70 168 130 150 206 178C262 198 320 190 400 150V300H0Z', T(.5)) + D.p('M0 252C80 214 168 222 250 244C310 260 356 250 400 232V300H0Z', T(.34)) + D.p('M206 178C230 204 236 228 250 244C200 232 150 226 96 232C150 214 190 200 206 178Z', T(.42)),
  sea: T => D.r(0, 0, 400, 300, D.grad(T(.86), T(.94), { angle: 90 })) + D.r(0, 172, 400, 128, D.grad(T(.46), T(.26), { angle: 90 })) + D.c(120, 150, 26, T(.98)) + D.r(96, 176, 48, 3, T(.8)) + D.r(104, 186, 32, 2.5, T(.7)) + D.r(110, 196, 20, 2, T(.62)) + D.p('M300 172L316 128L332 172Z', T(.2)) + D.r(315, 128, 1.5, 44, T(.2)),
  tower: T => D.r(0, 0, 400, 300, D.grad(T(.93), T(.8), { angle: 90 })) + D.poly([[150, 300], [150, 70], [214, 40], [214, 300]], T(.3)) + D.poly([[214, 300], [214, 40], [262, 70], [262, 300]], T(.46)) + Array.from({ length: 9 }, (_, i) => D.r(160, 84 + i * 23, 44, 9, T(.62))).join('') + Array.from({ length: 9 }, (_, i) => D.poly([[222, 66 + i * 23], [254, 84 + i * 23 - 4], [254, 93 + i * 23 - 4], [222, 75 + i * 23]], T(.72))).join('') + D.r(0, 268, 400, 32, T(.22)) + D.poly([[40, 268], [40, 190], [96, 190], [96, 268]], T(.4)) + D.poly([[300, 268], [300, 150], [360, 150], [360, 268]], T(.36)),
  portrait: T => D.r(0, 0, 400, 300, D.grad(T(.88), T(.7), { radial: true, cx: .62, cy: .3, r: .8 })) + D.p('M92 300C96 232 140 204 200 204C260 204 304 232 308 300Z', T(.24)) + D.p('M176 176H224V214C212 226 188 226 176 214Z', T(.56)) + D.e(200, 132, 52, 62, T(.62)) + D.p('M148 124C146 76 176 58 204 58C238 58 258 82 252 132C246 104 226 90 196 92C172 94 156 104 148 124Z', T(.18)) + D.p('M200 132C226 132 250 150 250 150C244 178 226 194 200 194Z', T(.5), { op: .55 }),
  fruit: T => D.r(0, 0, 400, 300, T(.9)) + D.r(0, 190, 400, 110, D.grad(T(.6), T(.48), { angle: 90 })) + D.e(200, 222, 120, 16, T(.36), { op: .5 }) + D.p('M96 168H304C300 214 262 232 200 232C138 232 100 214 96 168Z', T(.97)) + D.e(200, 168, 104, 14, T(.82)) + D.c(160, 150, 30, T(.44)) + D.c(214, 142, 34, T(.3)) + D.c(256, 156, 24, T(.52)) + D.p('M214 108C216 98 224 94 230 92', 'none', { stroke: T(.2), sw: 3, cap: 'round' }),
  leaf: T => D.r(0, 0, 400, 300, T(.93)) + D.p('M200 284C120 236 84 160 120 60C200 84 260 150 240 250Z', T(.36)) + D.p('M200 284C196 220 170 130 124 66', 'none', { stroke: T(.6), sw: 3 }) + [[176, 190, 130, 176], [166, 150, 122, 132], [186, 226, 146, 222], [184, 168, 226, 150], [196, 210, 238, 200]].map(([a, b, c, d]) => D.l(a, b, c, d, T(.56), 1.6)).join('') + D.p('M258 280C300 240 330 190 318 120C282 150 262 200 258 280Z', T(.5))
};
D.photo = (kind, x, y, w, h, o = {}) => { const [d, l] = o.tone || [D.ok(.24, .03, 250), D.ok(.96, .02, 85)], T = v => o.grey ? D.ok(.15 + v * .82, 0, 0) : D.T.mix(d, l, Math.max(0, Math.min(1, v))), [cx, cy, cw, ch] = o.crop || [0, 0, 400, 300], k = Math.max(w / cw, h / ch), ox = x + (w - cw * k) / 2 - cx * k, oy = y + (h - ch * k) / 2 - cy * k;
  return D.clip(x, y, w, h, D.g((SCENE[kind] || SCENE.dune)(T), { x: ox, y: oy, s: k }), o.rx ? { rx: o.rx } : {}); };
D.SCENES = Object.keys(SCENE);


/* ---------- the printer's proof ---------- */
D.crops = (x, y, w, h, o = {}) => { const c = o.c || D.C.ink, g = o.g == null ? 4 : o.g, n = o.n || 7, L = (a, b, p, q) => D.l(a, b, p, q, c, .5, { op: o.op == null ? .7 : o.op }); return [[x, -1], [x + w, 1]].map(([X, sx]) => [[y, -1], [y + h, 1]].map(([Y, sy]) => L(X + sx * g, Y, X + sx * (g + n), Y) + L(X, Y + sy * g, X, Y + sy * (g + n))).join('')).join(''); };
D.reg = (x, y, r = 5, c = D.C.ink) => D.c(x, y, r * .62, 'none', { stroke: c, sw: .5 }) + D.l(x - r, y, x + r, y, c, .5) + D.l(x, y - r, x, y + r, c, .5);
D.inks = (x, y, s = 8, list = ['#00A3D9', '#E6007E', '#FFD400', '#16181D']) => list.map((c, i) => D.r(x + i * s, y, s, s, c)).join('');
{ const sheet0 = D.sheet; D.sheet = (x, y, w, h, body, o = {}) => sheet0(x, y, w, h, body, o) + (o.crops ? D.crops(x, y, w * (o.s || 1), h * (o.s || 1)) : ''); }

/* ---------- true size ---------- the page finds every <image data-px>, draws the inner SVG at `size` real pixels and puts the enlarged pixels in its place */
D.px = (body, w, h, size, x, y, mag = 6, o = {}) => { const hp = Math.max(1, Math.round(size * h / w)), defs = D.defsFor(body), svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n2(w)} ${n2(h)}" width="${size}" height="${hp}">${o.bg === null ? '' : `<rect width="${n2(w)}" height="${n2(h)}" fill="${o.bg || '#FFFFFF'}"/>`}${defs}${body}</svg>`;
  return `<image data-px="${size}x${hp}" x="${n1(x)}" y="${n1(y)}" width="${n1(size * mag)}" height="${n1(hp * mag)}" href="data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g, '%27')}" style="image-rendering:pixelated" preserveAspectRatio="none"/>`; };
D.svg = (p, cls = 'd-fig', label = '') => `<svg class="${cls}" viewBox="0 0 ${p.w} ${p.h}" role="img"${label ? ` aria-label="${esc(label)}"` : ' aria-hidden="true"'}>${p.body}</svg>`;
/* ---------- whole layouts ---------- */
const val = (b, w, h) => (typeof b === 'function' ? b(w, h) : b);
D.hero = (body, cap, o = {}) => { const w = o.sw || 300, h = o.sh || 300, x = (480 - w) / 2, y = Math.max(24, (376 - h) / 2 + 4); return D.fig(480, 400, D.sheet(x, y, w, h, val(body, w, h), { bg: o.bg, crops: o.crops !== 0 }) + (cap ? D.t(x, y + h + 27, cap, { size: 12, fill: D.C.mute }) : '') + (o.over || ''), { bg: o.ground }); };
D.two = (a, b, ca, cb, o = {}) => D.fig(480, 400, [[a, ca, 30, 0], [b, cb, 246, 1]].map(([f, c, x, i]) => D.sheet(x, 54, 204, 252, val(f, 204, 252), { bg: o.bg }) + (o.marks ? D.mark(x + 8, 330, o.marks[i]) : '') + D.tt(x + (o.marks ? 24 : 0), 334, D.wrap(c, o.marks ? 178 : 202, { size: 12 }), { size: 12, lead: 16, fill: D.C.mute })).join(''));
D.tiles = (list, o = {}) => { const cols = o.cols || 2, rows = Math.ceil(list.length / cols), w = 480 / cols, h = 400 / rows; return D.fig(480, 400, list.map(([bg, body, cap, ink], i) => { const x = (i % cols) * w, y = Math.floor(i / cols) * h; return D.g(D.r(0, 0, w + .5, h + .5, bg) + D.clip(0, 0, w, h, val(body, w, h)) + (cap ? D.t(12, h - 12, cap, { size: 10.5, fill: ink || o.ink || (T.lum(bg) > .3 ? D.C.ink : '#FFFFFF'), op: .82 }) : ''), { x, y }); }).join(''), { bg: '#FFFFFF' }); };
D.opt = (body, o = {}) => { const m = o.pad == null ? 22 : o.pad; return D.fig(200, 200, D.g(body, { x: m, y: m, s: (200 - 2 * m) / 100 }), { bg: o.bg || '#FFFFFF' }); };
D.T = T;

root.DRAW = D; if (typeof module !== 'undefined') module.exports = D;
})(typeof window !== 'undefined' ? window : globalThis);
