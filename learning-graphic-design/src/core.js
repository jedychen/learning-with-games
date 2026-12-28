/* Good Eye: the part with no screen in it. Colour maths, the twelve design checks, and the makers of exercises.
   Everything here runs in node, so the tests can check that every exercise has exactly one right answer. */
(function (root) {
'use strict';
const G = {};

/* ---------- random numbers that repeat for the same seed ---------- */
G.rng = seed => { let s = seed >>> 0; s = Math.imul(s ^ (s >>> 16), 0x85EBCA6B) >>> 0; s = Math.imul(s ^ (s >>> 13), 0xC2B2AE35) >>> 0; s = ((s ^ (s >>> 16)) + 0x9E3779B9) >>> 0 || 1;   /* mixed first, so that seeds 1, 2, 3 do not start alike */
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
const pick = (R, a) => a[Math.floor(R() * a.length)];
G.pick = pick;
G.shuffle = (R, a) => a.map(x => [R(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);

/* ---------- colour ---------- */
G.rgb = hex => { const n = parseInt(hex.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
G.hex = ([r, g, b]) => '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase();
G.hsl = (h, s, l) => { h = ((h % 360) + 360) % 360; const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(h / 60 % 2 - 1)), m = l - c / 2; const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]; return G.hex([(r + m) * 255, (g + m) * 255, (b + m) * 255]); };
G.toHsl = hex => { const [r, g, b] = G.rgb(hex).map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; if (!d) return [0, 0, l]; const s = d / (1 - Math.abs(2 * l - 1)); let h = mx === r ? (g - b) / d % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360; return [h, s, l]; };
const lin = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
G.lum = hex => { const [r, g, b] = G.rgb(hex).map(lin); return .2126 * r + .7152 * g + .0722 * b; };
/* WCAG contrast ratio, from 1 (same colour) to 21 (black on white) */
G.ratio = (a, b) => { const x = G.lum(a), y = G.lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
G.mix = (a, b, t) => { const p = G.rgb(a), q = G.rgb(b); return G.hex(p.map((v, i) => v + (q[i] - v) * t)); };
G.oklab = hex => { const [r, g, b] = G.rgb(hex).map(lin), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b); return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s]; };
/* OKLCH: lightness 0 to 1, chroma (about 0 to .3), hue in degrees. A colour the screen cannot show loses chroma until it can. */
G.oklch = (L, C, h) => { const t = h * Math.PI / 180, f = c => { const A = c * Math.cos(t), B = c * Math.sin(t), l = (L + .3963377774 * A + .2158037573 * B) ** 3, m = (L - .1055613458 * A - .0638541728 * B) ** 3, q = (L - .0894841775 * A - 1.291485548 * B) ** 3; return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * q, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * q, -.0041960863 * l - .7034186147 * m + 1.707614701 * q]; };
  let c = C, v = f(c); for (let k = 0; k < 60 && v.some(x => x < -.0005 || x > 1.0005); k++) { c *= .96; v = f(c); }
  return G.hex(v.map(x => { x = Math.max(0, Math.min(1, x)); return 255 * (x <= .0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - .055); })); };
G.toOklch = hex => { const [L, a, b] = G.oklab(hex); return [L, Math.hypot(a, b), (Math.atan2(b, a) * 180 / Math.PI + 360) % 360]; };
/* how different two colours look: 0 = same, about 2 = just visible, 100 = black against white */
G.dE = (a, b) => { const p = G.oklab(a), q = G.oklab(b); return 100 * Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
/* greys, near-black and near-white do not count as a "colour" when hues are counted */
G.neutral = hex => { const [, s, l] = G.toHsl(hex); return s < .15 || l < .1 || l > .95; };
G.hueGap = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
G.hueCount = (list, gap = 25) => { const h = [...new Set(list)].filter(c => !G.neutral(c)).map(c => G.toHsl(c)[0]).sort((a, b) => a - b); if (!h.length) return 0; let n = 1; for (let i = 1; i < h.length; i++) if (h[i] - h[i - 1] > gap) n++; if (n > 1 && 360 - h.at(-1) + h[0] <= gap) n--; return n; };

/* ---------- a page ----------
   doc = { w, h, bg, els: [ text | rect ] }
   text = { id, role, group, t: [en, zh], x, y, w?, size, weight, font, color, align: 'l'|'c'|'r', lead, track }
          x is the line the text hangs on: its left edge, its centre or its right edge. w set = the text wraps at that width.
   rect = { id, type: 'rect', x, y, w, h, color, r? }   later elements sit on top of earlier ones */
/* Every typeface the game shows stands behind one of these names. Nothing is loaded: each name is a list of fonts a computer is likely to have.
   To embed real fonts later, put the embedded family first in a list here; no page and no picture has to change. */
G.FACE = {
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
/* the six families a page can be set in, and that the typeface questions ask about */
G.FONTS = { sans: G.FACE.grot, serif: G.FACE.old, slab: G.FACE.slab, mono: G.FACE.mono, script: G.FACE.script, display: G.FACE.cond };
/* the font list behind a name: one of the six families, or any other face */
G.face = k => G.FONTS[k] || G.FACE[k] || G.FACE.grot;
G.txt = (e, lang) => Array.isArray(e.t) ? e.t[lang] : e.t;
const CJK = /[\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF\u3000-\u303F]/;
G.cjk = s => { let n = 0; for (const c of s) if (CJK.test(c)) n++; return n > s.length * .4; };
/* How wide a letter is, as a part of the type size: measured (src/metrics.js), with what lies between two weights or two optical sizes worked out in proportion. */
const FM = root.GDM || (typeof require !== 'undefined' ? require('./metrics.js') : null), FKEY = { sans: 'grot', serif: 'old', display: 'cond' }, CHI = {}, rowMemo = {};
[...FM.CH].forEach((c, i) => { CHI[c] = i; }); G.FM = FM; for (const rows of Object.values(FM.W)) for (const r of rows) if (typeof r[2] === 'string') r[2] = r[2].split(' ').map(Number);
const mix = (rows, at, i, v) => { let a = rows[0], b = rows[rows.length - 1]; for (const r of rows) { if (r[at] <= v) a = r; if (r[at] >= v) { b = r; break; } } const p = b[at] === a[at] ? 0 : Math.max(0, Math.min(1, (v - a[at]) / (b[at] - a[at]))); return a[2][i] + (b[2][i] - a[2][i]) * p; };
const letter = (k, i, w, size) => { const W = FM.W[k], ops = [...new Set(W.map(r => r[1]))]; if (ops.length < 2) return mix(W, 0, i, w); const p = Math.max(0, Math.min(1, (size - ops[0]) / (ops[1] - ops[0]))), [a, b] = ops.map(o => mix(W.filter(r => r[1] === o), 0, i, w)); return a + (b - a) * p; };
G.charW = (c, font, w = 400, size = 16, it) => { const f = FKEY[font] || font || 'grot', k = f === 'old' && it ? 'oldIt' : FM.W[f] ? f : 'grot', i = CHI[c];
  if (/[‘’“”…]/.test(c) && !FM.W[f]) return 1; if (i == null) return CJK.test(c) ? 1 : f === 'mono' ? .6 : .56; const m = k + i + '|' + w + '|' + Math.round(size); return rowMemo[m] || (rowMemo[m] = letter(k, i, w, size) / 1000); };
const lineW = (s, e) => { let w = 0; for (const c of s) w += G.charW(c, e.font, e.weight, e.size) + (e.track || 0); return w * e.size; };
/* An estimate of the space a text takes, used where there is no browser to measure it. */
G.measure = (e, lang) => { const s = G.txt(e, lang), rows = s.split('\n'), n = s.replace(/\n/g, '').length || 1; let lines = 0, w = 0;
  for (const r of rows) { const lw = lineW(r, e); if (e.w) lines += Math.max(1, Math.ceil(lw / e.w - 1e-9)); else { lines++; w = Math.max(w, lw); } }
  if (e.w) w = e.w; const h = lines * e.size * (e.lead || 1.2), per = lineW(s.replace(/\n/g, ''), e) / n;
  return { x: e.align === 'c' ? e.x - w / 2 : e.align === 'r' ? e.x - w : e.x, y: e.y, w, h, lines, cpl: e.w ? e.w / per : n / lines }; };
G.boxes = (doc, lang) => { const B = {}; for (const e of doc.els) B[e.id] = e.type === 'rect' ? { x: e.x, y: e.y, w: e.w, h: e.h } : G.measure(e, lang); return B; };

/* ---------- the standards ---------- every number the checks use, so the screens can quote them */
G.STD = { hier: 1.5, step: 1.15, sizes: 4, lines: 3, near: 12, margin: .07, prox: .6, fonts: 2, aa: 4.5, aaBig: 3, big: 24, bigBold: 18.5, hues: 3, hueGap: 25, cpl: [45, 75], cplC: [18, 38], lead: [1.35, 1.75], leadBig: [1, 1.3], caps: [.04, .2], track: .03 };
G.RULES = ['hier', 'levels', 'edges', 'margin', 'prox', 'fonts', 'track', 'measure', 'lead', 'contrast', 'colors', 'overlap', 'grid'];
/* a modular grid: margin m, `cols` columns and `rows` rows with a gutter between them */
G.grid = doc => { const g = doc.grid; if (!g) return null; const cw = (doc.w - 2 * g.m - (g.cols - 1) * g.gut) / g.cols, rh = (doc.h - 2 * g.m - (g.rows - 1) * g.gut) / g.rows, xs = Array.from({ length: g.cols }, (_, i) => g.m + i * (cw + g.gut)), ys = Array.from({ length: g.rows }, (_, i) => g.m + i * (rh + g.gut)); return { cw, rh, xs, ys, xe: xs.map(x => x + cw), ye: ys.map(y => y + rh) }; };
G.bgOf = (doc, B, e) => { const b = B[e.id], cx = b.x + b.w / 2, cy = b.y + b.h / 2; let c = doc.bg; for (const r of doc.els) { if (r === e) break; if (r.type === 'rect' && cx >= r.x && cx <= r.x + r.w && cy >= r.y && cy <= r.y + r.h) c = r.color; } return c; };
G.isBig = e => e.size >= G.STD.big || e.size >= G.STD.bigBold && e.weight >= 700;
G.isCaps = s => !CJK.test(s) && /[A-Z]/.test(s) && !/[a-z]/.test(s) && s.replace(/[^A-Z]/g, '').length >= 4;

/* The twelve checks. Each answer is { ok, na, v: the numbers measured, els: the elements to look at }. */
G.critic = (doc, B, lang) => { const S = G.STD, T = doc.els.filter(e => e.type !== 'rect'), o = {}, ids = a => a.map(e => e.id), r2 = x => Math.round(x * 100) / 100;
  const sz = [...new Set(T.map(e => e.size))].sort((a, b) => b - a);
  { const top = T.filter(e => e.size === sz[0]), r = sz[1] ? sz[0] / sz[1] : 1; o.hier = { ok: r >= S.hier && top.length === 1, v: [r2(r), top.length, sz[0], sz[1] || sz[0]], els: ids(top) }; }
  { let near = null; for (let i = 1; i < sz.length; i++) if (sz[i - 1] / sz[i] < S.step) { near = [sz[i - 1], sz[i]]; break; } o.levels = { ok: sz.length <= S.sizes && !near, v: [sz.length, ...(near || [0, 0])], els: near ? ids(T.filter(e => near.includes(e.size))) : sz.length > S.sizes ? ids(T) : [] }; }
  { const L = []; for (const e of T) { const l = L.find(l => l.a === e.align && Math.abs(l.x - e.x) <= .5); if (l) l.els.push(e); else L.push({ a: e.align, x: e.x, els: [e] }); }
    let near = null; for (const p of L) for (const q of L) if (p !== q && p.a === q.a && Math.abs(p.x - q.x) <= S.near && !near) near = [p, q];
    o.edges = { ok: L.length <= S.lines && !near, v: [L.length, near ? r2(Math.abs(near[0].x - near[1].x)) : 0], lines: L.map(l => [l.a, l.x]), els: near ? ids([...near[0].els, ...near[1].els].sort((a, b) => a.y - b.y)).slice(0, 6) : L.length > S.lines ? ids(T) : [] }; }
  { const need = Math.round(S.margin * Math.min(doc.w, doc.h)), m = e => { const b = B[e.id]; return Math.min(b.x, b.y, doc.w - b.x - b.w, doc.h - b.y - b.h); }, bad = T.filter(e => m(e) < need - .01); o.margin = { ok: !bad.length, v: [Math.round(Math.min(...T.map(m))), need], els: ids(bad) }; }
  { const intra = [], inter = [], els = new Set(); for (const a of T) { const p = B[a.id]; let best = null; for (const b of T) { const q = B[b.id]; if (b === a || q.y < p.y + p.h - 1 || q.x >= p.x + p.w || q.x + q.w <= p.x) continue; if (!best || q.y < B[best.id].y) best = b; }
      if (!best) continue; const gap = B[best.id].y - p.y - p.h; (a.group === best.group ? intra : inter).push([gap, a, best]); }
    const mi = intra.length ? Math.max(...intra.map(x => x[0])) : 0, mo = inter.length ? Math.min(...inter.map(x => x[0])) : 0, na = !intra.length || !inter.length, ok = na || mi <= S.prox * mo + .01;
    if (!ok) { for (const x of intra) if (x[0] > S.prox * mo) { els.add(x[1].id); els.add(x[2].id); } for (const x of inter) if (x[0] === mo) { els.add(x[1].id); els.add(x[2].id); } }
    o.prox = { ok, na, v: [Math.round(mi), Math.round(mo)], els: [...els] }; }
  { const f = [...new Set(T.map(e => e.font))]; o.fonts = { ok: f.length <= S.fonts, v: [f.length], fonts: f, els: f.length > S.fonts ? ids(T) : [] }; }
  { const bad = [], seen = []; for (const e of T) { const caps = G.isCaps(G.txt(e, lang)), t = e.track || 0, ok = caps ? t >= S.caps[0] - 1e-9 && t <= S.caps[1] + 1e-9 : Math.abs(t) <= S.track + 1e-9; seen.push([t, caps]); if (!ok) bad.push([e, t, caps]); }
    o.track = { ok: !bad.length, v: bad.length ? [r2(bad[0][1]), bad[0][2] ? 1 : 0] : [0, 0], els: bad.map(b => b[0].id) }; }
  { const body = T.filter(e => e.w && B[e.id].lines >= 3), bad = [], rg = e => G.cjk(G.txt(e, lang)) ? S.cplC : S.cpl; for (const e of body) { const c = B[e.id].cpl, [lo, hi] = rg(e); if (c < lo || c > hi) bad.push(e); }
    const e = bad[0] || body[0]; o.measure = { ok: !bad.length, na: !body.length, v: e ? [Math.round(B[e.id].cpl), ...rg(e)] : [0, 0, 0], els: ids(bad) }; }
  { const multi = T.filter(e => B[e.id].lines >= 2), bad = [], rg = e => e.size >= S.big ? S.leadBig : S.lead; for (const e of multi) { const l = e.lead || 1.2, [lo, hi] = rg(e); if (l < lo - 1e-9 || l > hi + 1e-9) bad.push(e); }
    const e = bad[0] || multi[0]; o.lead = { ok: !bad.length, na: !multi.length, v: e ? [r2(e.lead || 1.2), ...rg(e)] : [0, 0, 0], els: ids(bad) }; }
  { const all = T.map(e => { const need = G.isBig(e) ? S.aaBig : S.aa, r = G.ratio(e.color, G.bgOf(doc, B, e)); return [r / need, r, need, e]; }).sort((a, b) => a[0] - b[0]), bad = all.filter(x => x[0] < 1); o.contrast = { ok: !bad.length, v: all.length ? [Math.round(all[0][1] * 10) / 10, all[0][2]] : [21, 4.5], els: bad.map(x => x[3].id) }; }
  { const n = G.hueCount([doc.bg, ...doc.els.map(e => e.color)], S.hueGap); o.colors = { ok: n <= S.hues, v: [n], els: n > S.hues ? doc.els.filter(e => !G.neutral(e.color)).map(e => e.id) : [] }; }
  { const bad = new Set(); for (const a of T) { const p = B[a.id]; if (p.x < -.5 || p.y < -.5 || p.x + p.w > doc.w + .5 || p.y + p.h > doc.h + .5) bad.add(a.id); for (const b of T) { const q = B[b.id]; if (a !== b && Math.min(p.x + p.w, q.x + q.w) - Math.max(p.x, q.x) > 1 && Math.min(p.y + p.h, q.y + q.h) - Math.max(p.y, q.y) > 1) bad.add(a.id); } } o.overlap = { ok: !bad.size, v: [bad.size], els: [...bad] }; }
  { const g = G.grid(doc), bad = [], near = (a, v) => a.some(x => Math.abs(x - v) <= .6); if (g) for (const e of T) { const b = B[e.id], onX = e.align === 'l' ? near(g.xs, e.x) : e.align === 'r' ? near(g.xe, e.x) : near([doc.w / 2, ...g.xs.map(x => x + g.cw / 2)], e.x);
      /* a block starts on a row line; the lines under it may simply follow it */
      const onY = near(g.ys, e.y) || T.some(f => { const q = B[f.id]; return f !== e && f.group === e.group && f.align === e.align && Math.abs(f.x - e.x) <= .6 && e.y - q.y - q.h >= -1 && e.y - q.y - q.h <= 14; }); if (!onX || !onY) bad.push(e); }
    o.grid = { ok: !bad.length, na: !g, v: [bad.length, g ? doc.grid.cols : 0, g ? doc.grid.rows : 0], els: ids(bad) }; }
  return o; };
G.fails = c => G.RULES.filter(r => !c[r].ok);

/* ---------- pages made for "which one is better?" ---------- */
/* ---------- the page system ---------- every page the game makes stands on these few numbers, so a ruler finds the same system everywhere
   Type: one scale, each size 1.5 times the one before it (a perfect fifth): 12, 18, 27, 40, 60, 90.
   Space: every top edge and every gap is a multiple of 6. A sheet is 360 by 480 with a margin of 30, six columns of 40 and gutters of 12.
   Colour: chosen in OKLCH (lightness, chroma, hue), where equal steps look equal. Ink on paper is above 12:1, the accent on paper above 4.5:1. */
G.SCALE = [12, 18, 27, 40, 60, 90];
G.UNIT = 6;
G.SHEET = { w: 360, h: 480, m: 30, cols: 6, gut: 12, cw: 40 };
const okc = (L, C, h) => G.oklch(L, C, h);
const MANY = [okc(.5, .19, 30), okc(.46, .19, 262), okc(.46, .12, 152), okc(.46, .17, 315)], MANYD = [okc(.83, .15, 85), okc(.82, .1, 232), okc(.8, .12, 352), okc(.84, .15, 150)];
G.THEMES = [
  { id: 'vermilion', bg: okc(.965, .012, 85), ink: okc(.21, .012, 60), acc: okc(.53, .2, 32), many: MANY },
  { id: 'cobalt', bg: okc(.97, .008, 255), ink: okc(.22, .035, 265), acc: okc(.46, .19, 262), many: [MANY[1], MANY[0], MANY[2], MANY[3]] },
  { id: 'pine', bg: okc(.962, .018, 100), ink: okc(.23, .03, 155), acc: okc(.45, .1, 162), many: [MANY[2], MANY[0], MANY[3], MANY[1]] },
  { id: 'plum', bg: okc(.96, .012, 20), ink: okc(.22, .03, 345), acc: okc(.44, .15, 348), many: [MANY[3], MANY[1], MANY[2], MANY[0]] },
  { id: 'night', bg: okc(.2, .025, 270), ink: okc(.95, .012, 90), acc: okc(.83, .15, 85), dark: true, many: MANYD }
];
/* The picture of each event, drawn in flat shapes round the point (x, y); s scales a square of 130. top(x) says where a string hung at x begins.
   L light, D deep, K darkest, A the ground it stands on. */
const DEEP = { vermilion: okc(.38, .15, 30), cobalt: okc(.32, .15, 264), pine: okc(.31, .07, 162), plum: okc(.3, .11, 348), night: okc(.68, .145, 70) };
const MOTIF = {
  /* three paper lanterns on strings of different length */
  market: (x, y, s, { L, D, K }, top) => [[-42, 14, .84], [2, -22, .72], [40, 24, 1]].map(([dx, dy, z]) => { const X = x + dx * s, Y = y + dy * s, k = z * s, e = (rx, ry) => `<ellipse cx="${n1(X)}" cy="${n1(Y)}" rx="${n1(rx * k)}" ry="${n1(ry * k)}" fill="none" stroke="${D}" stroke-width="${n1(1.4 * s)}"/>`;
    return sl(`M${n1(X)} ${n1(top(X))}V${n1(Y - 28 * k)}`, L, n1(1.4 * s)) + `<ellipse cx="${n1(X)}" cy="${n1(Y)}" rx="${n1(25 * k)}" ry="${n1(27 * k)}" fill="${L}"/>` + e(14, 27) + e(4.5, 27) + sr(X - 9 * k, Y - 31 * k, 18 * k, 6 * k, K) + sr(X - 9 * k, Y + 25 * k, 18 * k, 6 * k, K) + sl(`M${n1(X)} ${n1(Y + 31 * k)}v${n1(12 * k)}`, K, n1(2.4 * s)); }).join(''),
  /* a screen on two poles, and the people in front of it */
  cinema: (x, y, s, { L, D, K, A }) => sr(x - 47 * s, y - 50 * s, 3 * s, 92 * s, K) + sr(x + 44 * s, y - 50 * s, 3 * s, 92 * s, K) + sr(x - 54 * s, y - 52 * s, 108 * s, 64 * s, L) + sc(x + 14 * s, y - 24 * s, 17 * s, A) + sp(`M${n1(x - 54 * s)} ${n1(y + 12 * s)}V${n1(y - 6 * s)}L${n1(x - 26 * s)} ${n1(y - 24 * s)}L${n1(x - 2 * s)} ${n1(y - 4 * s)}L${n1(x + 18 * s)} ${n1(y - 14 * s)}L${n1(x + 54 * s)} ${n1(y + 6 * s)}V${n1(y + 12 * s)}Z`, D) +
    [-44, -16, 13, 41].map((dx, i) => { const X = x + dx * s, Y = y + (i % 2 ? 34 : 31) * s; return sc(X, Y, 8 * s, K) + sp(`M${n1(X - 13 * s)} ${n1(y + 58 * s)}v${n1(-4 * s)}a${n1(13 * s)} ${n1(12 * s)} 0 0 1 ${n1(26 * s)} 0v${n1(4 * s)}z`, K); }).join(''),
  /* a row of books, the last one leaning on its neighbours */
  books: (x, y, s, { L, D, K }) => { const b = (dx, w, h, c, band) => sr(x + dx * s, y + (50 - h) * s, w * s, h * s, c) + (band || []).map(([t, z]) => sr(x + dx * s, y + (50 - h + t) * s, w * s, z * s, c === L ? D : L)).join('');
    return b(-58, 20, 88, L, [[12, 4], [68, 4]]) + b(-36, 14, 72, K, [[10, 2.5], [15, 2.5]]) + b(-20, 24, 100, D, [[14, 22]]) + b(6, 12, 80, L, [[60, 8]]) + `<g transform="rotate(-14 ${n1(x + 40 * s)} ${n1(y + 50 * s)})">${sr(x + 22 * s, y - 34 * s, 18 * s, 84 * s, K) + sr(x + 22 * s, y - 22 * s, 18 * s, 4 * s, L) + sr(x + 22 * s, y + 28 * s, 18 * s, 4 * s, L)}</g>` + sr(x - 62 * s, y + 50 * s, 124 * s, 4 * s, K); },
  /* a record and the arm that plays it */
  jazz: (x, y, s, { L, D, K, A }) => sc(x - 4 * s, y + 2 * s, 56 * s, K) + [50, 44, 38, 32, 26].map(r => `<circle cx="${n1(x - 4 * s)}" cy="${n1(y + 2 * s)}" r="${n1(r * s)}" fill="none" stroke="${L}" stroke-opacity=".3" stroke-width="${n1(.9 * s)}"/>`).join('') + sc(x - 4 * s, y + 2 * s, 19 * s, L) + sc(x - 4 * s, y + 2 * s, 2.6 * s, K) + sr(x - 15 * s, y + 9 * s, 22 * s, 2 * s, D) +
    sc(x + 52 * s, y - 46 * s, 9 * s, L) + sl(`M${n1(x + 52 * s)} ${n1(y - 46 * s)}V${n1(y + 6 * s)}L${n1(x + 32 * s)} ${n1(y + 30 * s)}`, L, n1(4 * s), 'stroke-linejoin="round"') + sc(x + 52 * s, y - 46 * s, 3 * s, D) };
/* the disc of a poster (centre a, b, radius r) with the event's picture on its visible part; everything is measured from the corner of the disc */
const discArt = (c, th, a, b, r, x, y, s) => { const X0 = a - r, Y0 = b - r, col = motifCol(th); return sc(r, r, r, th.acc) + (c.pic ? MOTIF[c.pic](x - X0, y - Y0, s, col, u => Math.max(-Y0, r - Math.sqrt(Math.max(0, r * r - (u - r) ** 2)))) : ''); };
const motifCol = th => ({ L: th.dark ? okc(.965, .05, 92) : th.bg, D: DEEP[th.id], K: th.dark ? th.bg : th.ink, A: th.acc });
/* the same picture printed straight on the paper, for the two layouts without a field of colour */
const onPaper = (c, th, x, y, s) => { const r = 66 * s, col = { L: th.acc, D: DEEP[th.id], K: th.ink, A: th.bg }; return { id: 'pic', type: 'rect', x: n1(x - r), y: n1(y - r), w: n1(2 * r), h: n1(2 * r), color: th.bg, art: MOTIF[c.pic](r, r, s, col, () => 0) }; };
const EVENTS = [
  { pic: 'market', title: ['Night\nMarket', '海港\n夜市'], sub: ['Street food and live music', '街头美食与现场音乐'], date: ['Saturday 14 June, from 6 pm', '6月14日 周六 18:00 开始'], place: ['Harbour Square, Pier 3', '海港广场 3号码头'], price: ['Free entry', '免费入场'], foot: ['nightmarket.example', 'nightmarket.example'] },
  { pic: 'cinema', title: ['Open-air\nCinema', '露天\n电影'], sub: ['Three classics under the stars', '星空下的三部经典'], date: ['Every Friday in July, 8 pm', '7月每周五 20:00'], place: ['Riverside Park, north lawn', '滨江公园 北草坪'], price: ['Tickets 6, children free', '门票6元 儿童免费'], foot: ['Bring a blanket', '请自带野餐垫'] },
  { pic: 'books', title: ['Book\nFair', '旧书\n市集'], sub: ['Old books from 40 sellers', '40位摊主的二手好书'], date: ['Sunday 9 March, 10 am to 5 pm', '3月9日 周日 10:00–17:00'], place: ['Old Town Hall, ground floor', '老市政厅 一层'], price: ['Books from 1', '图书1元起'], foot: ['Cash or card', '支持现金与刷卡'] },
  { pic: 'jazz', title: ['Jazz\nNight', '爵士\n之夜'], sub: ['A quartet, piano and good coffee', '四重奏、钢琴和好咖啡'], date: ['Thursday 2 May, doors 7.30 pm', '5月2日 周四 19:30 入场'], place: ['Blue Door Café, Mill Lane 12', '蓝门咖啡馆 磨坊巷12号'], price: ['Entry 10, first drink included', '门票10元 含一杯饮品'], foot: ['Seats are limited', '座位有限'] }
];
const ARTICLES = [
  { pic: 'space', title: ['Why white space\nis not empty', '留白不是\n空白'], by: ['BY ANA LIMA · 4 MIN READ', '作者 林安娜 · 阅读约4分钟'], body: ['White space is the room around things. It tells the reader what belongs together and where to look first. A page with no room feels loud, the way a street does when every shop shouts at once. Give the important thing some air and it starts to look important.', '留白是内容周围的空间。它告诉读者哪些内容属于一组，以及应该先看哪里。没有空间的页面显得吵闹，就像一条街上每家店都在大声叫卖。给重要的内容留出一点空气，它看起来就重要了。把留白当作一种材料来安排，页面会安静下来，读者也更愿意读下去。'] },
  { pic: 'family', title: ['One typeface\nis often enough', '一种字体\n往往就够了'], by: ['BY TOM REYES · 3 MIN READ', '作者 雷同 · 阅读约3分钟'], body: ['Beginners collect typefaces the way children collect stickers. But a single family already has many voices: light and bold, small and large, tight and open. Learn to use those first. A second typeface should arrive only when it has a different job to do.', '初学者收集字体，就像孩子收集贴纸。其实一个字体家族已经有很多种声音：细与粗，小与大，紧与松。先学会使用这些变化。只有当第二种字体承担不同的任务时，才值得请它出场。这样做出来的页面更统一，读者也更容易分清主次。'] },
  { pic: 'contrast', title: ['Contrast is how\na page speaks', '对比让\n页面开口说话'], by: ['BY MEI TANAKA · 5 MIN READ', '作者 田中梅 · 阅读约5分钟'], body: ['If everything on a page is the same size and weight, the reader has to do the sorting. Contrast does that work for them. Make the difference big enough to be seen at a glance: twice the size, not a little larger. A timid difference looks like a mistake.', '如果页面上所有内容的大小和粗细都一样，读者就得自己分辨主次。对比替读者完成了这件事。差别要大到一眼就能看出来：放大一倍，而不是稍微大一点。犹豫的差别看起来像是失误。大胆一些，页面才会有清楚的层次，信息也传达得更快。'] }
];
/* One sheet, five ways to lay it out. P holds every choice a page makes, so a flaw is just one changed choice.
     flag   a field of colour carries the title, the facts stand on the paper below it
     disc   a large disc leaves the sheet at the top right, the type stands at the bottom left
     plain  one rule and type on bare paper: the title at the top, the facts at the foot, the picture between them
     flow   everything runs down from the top, a disc holds the lower right corner (the sliders use this one)
     axis   everything on the centre axis, with a serif title and the picture as an ornament */
G.LAYS = ['flag', 'disc', 'plain', 'flow', 'axis'];
const TOYTXT = { kick: ['LIVE MUSIC · STREET FOOD', '现场音乐 · 街头美食'] };
const posterBase = (lang, th, lay) => ({ lay, x: 30, top: 30, pad: 30, size: { title: lang && lay !== 'axis' ? 90 : 60, sub: 18, info: 12, foot: 12 }, gap: { head: 12, inter: 36, info: 0 }, font: { title: lay === 'axis' ? 'serif' : 'sans', sub: 'sans', info: 'sans', foot: 'sans' }, color: {}, dx: {}, th });
G.poster = (lang, c, P) => { const W = 360, H = 480, th = P.th, lay = P.lay, mid = lay === 'axis', X = mid ? W / 2 : P.x, a = mid ? 'c' : 'l', S = P.size, zh = lang === 1, T = {}, shapes = [];
  const kind = { title: 'title', sub: 'sub', date: 'info', place: 'info', price: 'info', foot: 'foot', kick: 'info' }, own = { title: lay === 'disc' ? th.ink : lay === 'flag' ? th.bg : th.acc, sub: lay === 'flag' ? th.bg : th.ink, info: th.ink, foot: th.ink };
  const mk = (id, role, group, weight) => { const k = kind[id], size = S[id] != null ? S[id] : S[k], font = P.font[id] || P.font[k];
    return T[id] = { id, role, group, t: id === 'kick' ? TOYTXT.kick : c[id], x: X + (P.dx[id] != null ? P.dx[id] : P.dx[k] || 0), y: 0, size, weight: weight || (font === 'serif' ? 400 : 700), font, color: P.color[id] || P.color[k] || own[k], align: a,
      lead: k === 'title' ? (size >= G.STD.big ? (zh ? 16 / 15 : 1) : 1.4) : k === 'sub' ? 4 / 3 : 1.5, track: k === 'title' && !zh && font === 'sans' && size >= 40 ? -.02 : 0 }; };
  const kick = P.kick != null ? mk('kick', 'meta', 'head', 700) : null, title = mk('title', 'title', 'head'), sub = mk('sub', 'sub', 'head', 400), date = mk('date', 'meta', 'info', 700), place = mk('place', 'meta', 'info', 400), price = mk('price', 'meta', 'info', 400), foot = mk('foot', 'meta', 'foot', 400);
  if (kick) kick.track = P.kick;
  const h = e => G.measure(e, lang).h, r1 = v => Math.round(v * 10) / 10, bottom = H - P.pad, far = !!P.far, up0 = P.room ? 24 : 0;
  const up = (y, e, gap) => (e.y = r1(y - gap - h(e))), down = (y, e, gap) => { e.y = r1(y + gap); return e.y + h(e); };
  const facts = (y, g) => { let t = up(y, price, 0); t = up(t, place, g); return up(t, date, g); };   /* the three facts, ending at y */
  const even = y0 => { const all = [title, sub, date, place, price, foot], g = Math.max(6, Math.floor((bottom - y0 - all.reduce((s, e) => s + h(e), 0)) / 5 / 6) * 6); let y = y0; all.forEach((e, i) => { y = down(y, e, i ? g : 0); }); return g; };
  if (lay === 'flow') { const g = far ? { head: zh ? 30 : 36, inter: zh ? 30 : 36, info: zh ? 30 : 36 } : P.gap; let y = P.top; if (kick) y = down(y, kick, 0) + 6; y = down(y, title, 0); y = down(y, sub, g.head); y = down(y, date, g.inter); y = down(y, place, g.info); down(y, price, g.info); up(bottom, foot, 0);
    if (!P.bare) shapes.push({ id: 'disc', type: 'rect', x: 186, y: 306, w: 240, h: 240, r: 999, color: th.acc, art: discArt(c, th, 306, 426, 120, 288, 404, .94) }); }
  else if (lay === 'flag') { shapes.push({ id: 'field', type: 'rect', x: 0, y: 0, w: W, h: 300, color: th.acc, art: sr(0, 0, W, 300, th.acc) + (c.pic ? MOTIF[c.pic](...(zh ? [278, 132, .82] : P.room ? [300, 54, .62] : [286, 66, .7]), motifCol(th), () => 0) : '') }); up(282, sub, 0); up(sub.y, title, far ? 36 : P.gap.head); up(bottom, foot, 0); facts(foot.y - 24, far ? 24 : P.gap.info); }
  else if (lay === 'disc') { shapes.push({ id: 'disc', type: 'rect', x: 198, y: -108 - up0, w: 264, h: 264, r: 999, color: th.acc, art: discArt(c, th, 330, 24 - up0, 132, 294, 62 - up0, .8) }); up(bottom, foot, 0); const t = facts(foot.y - 24, far ? 18 : P.gap.info); up(t, sub, far ? 18 : 36); up(sub.y, title, P.gap.head); }
  else if (lay === 'plain') { shapes.push({ id: 'rule', type: 'rect', x: X, y: P.top, w: W - X - P.pad, h: 3, color: th.ink }); if (far) even(P.top + 18); else { down(down(P.top, title, 18), sub, P.gap.head); up(bottom, foot, 0); facts(foot.y - 24, P.gap.info); if (c.pic) shapes.push(zh ? onPaper(c, th, 275, 144, .82) : onPaper(c, th, 262, P.room ? 270 : 280, P.room ? .84 : 1)); } }
  else { const y0 = P.top >= 30 ? P.top + 24 : P.top; let g = 24; if (far) g = even(y0); else { down(down(y0, title, 0), sub, P.gap.head); up(bottom, foot, 0); facts(foot.y - 24, P.gap.info); if (c.pic) shapes.push(onPaper(c, th, W / 2, P.room ? 278 : 284, P.room ? .74 : .86)); }
    shapes.push({ id: 'rule', type: 'rect', x: W / 2 - 24, y: r1(sub.y + h(sub) + g / 2 - 1), w: 48, h: 2, color: th.acc }); }
  const els = [...shapes, ...(kick ? [kick] : []), title, sub, date, place, price, foot]; if (P.fix) for (const e of els) if (P.fix[e.id] != null) e.y = P.fix[e.id];
  return { w: W, h: H, bg: th.bg, els }; };
/* `room`: this flaw makes the text take more height, so in both twins the picture stands a little further away and the text never touches it.
   `hint` is the flaw the twin of this page will carry: both twins must make the same choices, so the sound one has to know it too */
G.event = (R, lang, flaw, hint) => { const c = pick(R, EVENTS), th = pick(R, G.THEMES), f = flaw || hint; let lay = pick(R, G.LAYS); if (f && f.lays && !f.lays.includes(lay)) lay = f.lays[Math.floor(R() * f.lays.length)];
  const P = posterBase(lang, th, lay); P.room = !!(f && f.room); if (flaw) flaw.set(P, R, lang); return G.poster(lang, c, P); };
/* What each article is about, drawn in the band (96 by h): B the paper, D the deep tone of the band */
const BANDART = {
  /* a sail, small, with the whole band for its sea and sky */
  space: (h, { B, D }) => sr(0, h - 84, 96, 84, D) + sp(`M48 ${h - 128}v36h-22z`, B) + sp(`M51 ${h - 116}v24h14z`, B) + sp(`M24 ${h - 89}h46l-7 9H31z`, B),
  /* one letter in five weights of one family */
  family: (h, { B }) => [200, 350, 500, 700, 900].map((w, i) => `<text x="48" y="${n1(74 + i * (h - 100) / 4.4)}" text-anchor="middle" font-family="${G.FACE.grot.replace(/"/g, "'")}" font-size="76" font-weight="${w}" fill="${B}">a</text>`).join(''),
  /* a very large disc and a very small one */
  contrast: (h, { B }) => sc(0, h - 102, 78, B) + sc(66, 42, 6, B) };
/* A page of reading: a band of colour down the left edge carries the picture. Beside it a rule, a label, a headline and the text.
   Reading sizes are finer than the poster scale: 11, 14 and 32, on lines 22 apart. */
G.textPage = (lang, c, th, P) => { const bare = !!P.bare, W = P.W || 540, H = bare ? 432 : 396, x = bare ? 42 : 138, els = [], r1 = v => Math.round(v * 10) / 10; let y = 42;
  const add = (id, role, group, weight, lead, w) => { const e = { id, role, group, t: c[id], x, y, size: P.size[id], weight, font: id === 'by' ? 'sans' : P.font, color: id === 'by' ? th.acc : th.ink, align: 'l', lead, track: P.track[id] }; if (w) e.w = w; els.push(e); y = r1(y + G.measure(e, lang).h); return e; };
  if (!bare) els.push({ id: 'band', type: 'rect', x: 0, y: 0, w: 96, h: H, color: th.acc, art: sr(0, 0, 96, H, th.acc) + (c.pic ? `<svg width="96" height="${H}">${BANDART[c.pic](H, { B: th.bg, D: DEEP[th.id] || G.mix(th.acc, th.ink, .4) })}</svg>` : '') });
  els.push({ id: 'rule', type: 'rect', x, y: 30, w: bare ? W - 84 : 360, h: 3, color: th.ink });
  add('by', 'meta', 'head', 700, 12 / 11); y += 6; add('title', 'title', 'head', P.font === 'serif' ? 700 : 800, 36 / 32); y += 18; add('body', 'body', 'body', 400, P.lead, P.w);
  return { w: W, h: H, bg: th.bg, els }; };
G.article = (R, lang, flaw) => { const c = pick(R, ARTICLES), th = pick(R, G.THEMES.slice(0, 4)), P = { w: 360, size: { title: 32, by: 11, body: 14 }, lead: 11 / 7, track: { title: 0, by: lang ? 0 : .08, body: 0 }, font: R() < .5 ? 'serif' : 'sans', th }; if (flaw) flaw.set(P, R, lang); return G.textPage(lang, c, th, P); };
/* [what breaks, which page, the changed choice, languages it works in] */
G.FLAWS = {
  weakHier: { rule: 'hier', tpl: 'event', set: P => { P.size.title = 22; } },
  nearSizes: { rule: 'levels', tpl: 'event', room: true, set: P => { P.size = { title: P.size.title, sub: 19, info: 16, foot: 14, price: 12 }; } },
  misalign: { rule: 'edges', tpl: 'event', set: P => { P.dx = { sub: 6, info: 11, foot: -4 }; } },
  cramped: { rule: 'margin', tpl: 'event', set: P => { P.x = 10; P.top = 10; P.pad = 10; } },
  farApart: { rule: 'prox', tpl: 'event', room: true, lays: ['flag', 'disc', 'flow'], set: P => { P.far = true; } },
  manyFonts: { rule: 'fonts', tpl: 'event', set: P => { P.font = { title: 'slab', sub: 'serif', info: 'mono', foot: 'script' }; } },
  manyColors: { rule: 'colors', tpl: 'event', lays: ['plain', 'flow', 'axis'], set: P => { const m = P.th.many; P.color = { title: m[0], sub: m[1], info: m[2], foot: m[3] }; } },
  lowContrast: { rule: 'contrast', tpl: 'event', lays: ['disc', 'plain', 'flow', 'axis'], set: P => { const c = G.mix(P.th.bg, P.th.ink, .34); P.color.info = c; P.color.foot = c; P.color.sub = c; } },
  longLine: { rule: 'measure', tpl: 'article', set: P => { P.size.body = 9; } },
  shortLine: { rule: 'measure', tpl: 'article', set: P => { P.w = 210; } },
  tightLead: { rule: 'lead', tpl: 'article', set: P => { P.lead = 1.1; } },
  looseLead: { rule: 'lead', tpl: 'article', set: P => { P.lead = 2.1; } },
  stretch: { rule: 'track', tpl: 'article', set: P => { P.track.title = .22; P.track.by = .26; } },
  capsTight: { rule: 'track', tpl: 'article', only: 0, set: P => { P.track.by = 0; } }
};
/* One "which is better" question: the same page twice, one copy with a single flaw. */
G.ab = (R, lang, pool) => { const ids = (pool || Object.keys(G.FLAWS)).filter(id => G.FLAWS[id].only == null || G.FLAWS[id].only === lang), id = pick(R, ids), f = G.FLAWS[id], seed = Math.floor(R() * 2 ** 31) + 1;
  const good = G[f.tpl](G.rng(seed), lang, null, f), bad = G[f.tpl](G.rng(seed), lang, f), opts = [f.rule, ...G.shuffle(R, G.RULES.filter(r => r !== f.rule && r !== 'overlap' && r !== 'grid')).slice(0, 3)];
  return { flaw: id, rule: f.rule, good, bad, badSide: R() < .5 ? 0 : 1, opts: G.shuffle(R, opts) }; };

/* ---------- quick questions with a measured answer ---------- */
G.BANDS = [[1.4, 2.6], [3.3, 4.1], [5, 6.4], [8.5, 15]];   /* kept away from the borders 3, 4.5 and 7 */
G.QUIZ = {
  /* how readable is this text? */
  aa(R) { const want = Math.floor(R() * 4), [lo, hi] = G.BANDS[want]; for (let g = 0; g < 4000; g++) { const bg = G.hsl(R() * 360, .15 + R() * .7, R() < .5 ? .08 + R() * .3 : .6 + R() * .36), fg = G.hsl(R() * 360, R() * .9, R()), r = G.ratio(fg, bg); if (r >= lo && r <= hi) return { kind: 'aa', a: String(want), opts: ['0', '1', '2', '3'], fg, bg, ratio: r }; } return { kind: 'aa', a: '3', opts: ['0', '1', '2', '3'], fg: '#111111', bg: '#FFFFFF', ratio: 18.9 }; },
  /* which colour scheme is this? hues are built from the angles that define each scheme */
  scheme(R) { const a = pick(R, ['mono', 'analog', 'comp', 'triad']), h = R() * 360, j = () => (R() - .5) * 8, s = .55 + R() * .3;
    const hs = a === 'mono' ? [h, h, h, h] : a === 'analog' ? [h - 30 + j(), h + j(), h + 30 + j(), h + 60 + j()] : a === 'comp' ? [h + j(), h + j(), h + 180 + j(), h + 180 + j()] : [h + j(), h + 120 + j(), h + 240 + j(), h + j()];
    const ls = a === 'mono' ? [.25, .42, .6, .78] : a === 'comp' ? [.42, .62, .45, .66] : a === 'triad' ? [.5, .5, .5, .72] : [.5, .5, .52, .55];
    return { kind: 'scheme', a, opts: ['mono', 'analog', 'comp', 'triad'], cols: hs.map((x, i) => G.hsl(x, s, ls[i])), hues: hs.map(x => Math.round(((x % 360) + 360) % 360)) }; },
  /* are the two small squares the same colour? their surroundings make equal colours look different */
  same(R) { const same = R() < .5, h = R() * 360, c1 = G.hsl(h, .2 + R() * .35, .46 + R() * .1), far = G.hsl(h + 180, .5, .78), dark = G.hsl(h + (R() - .5) * 60, .45, .2); let c2 = c1; if (!same) for (let g = 0; g < 200; g++) { const [a, b, l] = G.toHsl(c1); c2 = G.hsl(a + (R() - .5) * 14, b, l + (R() < .5 ? -1 : 1) * (.05 + R() * .04)); const d = G.dE(c1, c2); if (d >= 5 && d <= 10) break; }
    return { kind: 'same', a: same ? 'yes' : 'no', opts: ['yes', 'no'], c1, c2, s1: R() < .5 ? dark : far, s2: 0, dE: G.dE(c1, c2), far, dark }; },
  /* which movement does this poster belong to? */
  era(R) { const a = pick(R, G.ERAS); return { kind: 'era', a, opts: G.shuffle(R, [a, ...G.shuffle(R, G.ERAS.filter(e => e !== a)).slice(0, 3)]), seed: Math.floor(R() * 2 ** 31) + 1 }; },
  /* which of the six Swiss habits is missing from this poster? 'grid' is offered as a wrong answer only where the rest of the page still sits on the grid */
  swiss(R) { const a = pick(R, G.SWISS), onGrid = ['type', 'scale', 'colour'].includes(a), keep = G.shuffle(R, G.SWISS.filter(k => k !== a && (onGrid || k !== 'grid'))).slice(0, 3); return { kind: 'swiss', a, opts: G.SWISS.filter(k => k === a || keep.includes(k)) }; },
  /* which family does this typeface belong to? */
  font(R) { const a = pick(R, ['serif', 'sans', 'mono', 'script']); return { kind: 'font', a, opts: ['serif', 'sans', 'mono', 'script'], weight: a === 'script' ? 400 : pick(R, [400, 700]), word: Math.floor(R() * 6) }; }
};
G.quiz = (R, kind) => { const q = G.QUIZ[kind](R); if (kind === 'same') q.s2 = q.s1 === q.dark ? q.far : q.dark; return q; };

/* ---------- posters in the manner of eight periods ---------- new compositions built from each period's habits, not copies of real works.
   Every piece is a sheet of 360 by 480 on the page system (margin 30, columns at 30, 82, 134, 186, 238, 290, steps of 6, sizes 12, 18, 27, 40, 60, 90).
   Where the lettering is itself the style (drawn, stretched or bent letters) it is part of the drawing (`art`) and is fitted to a stated width, so it holds its place in any font. */
G.ERAS = ['nouveau', 'constr', 'bauhaus', 'deco', 'swiss', 'psych', 'postmod', 'flat'];
/* n: first and last day, m: the month. A | in `sub` marks where the line may be broken in two (it is never shown). */
const SHOWS = [
  { title: ['Spring\nSalon', '春季\n沙龙'], sub: ['Exhibition |of new work', '新作品展览'], info: ['12 to 20 May · Central Hall', '5月12日至20日 · 中央大厅'], n: [12, 20], m: ['May', '5月'] },
  { title: ['Music\nWeek', '音乐\n之周'], sub: ['Seven evenings |of concerts', '七个夜晚的|音乐会'], info: ['3 to 9 October · Old Theatre', '10月3日至9日 · 老剧院'], n: [3, 9], m: ['October', '10月'] },
  { title: ['City\nFair', '城市\n博览'], sub: ['Craft, trade |and industry', '手工艺、|贸易与工业'], info: ['1 to 15 June · Fair Grounds', '6月1日至15日 · 博览会场'], n: [1, 15], m: ['June', '6月'] },
  { title: ['Film\nDays', '电影\n之日'], sub: ['New pictures from |five countries', '来自五个国家的|新电影'], info: ['20 to 24 March · Palace Cinema', '3月20日至24日 · 皇宫影院'], n: [20, 24], m: ['March', '3月'] }
];
/* ----- the drawing kit: small makers of SVG for `art` ----- */
const n1 = v => Math.round(v * 10) / 10, esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'), ff = k => G.face(k).replace(/"/g, "'");
/* a text in a drawing. o: f face, w weight, st: 'condensed' asks for the narrow cut of the face, a anchor, ls letter-spacing (em), len: the width it is fitted to, adj: 'spacing' keeps the letter shapes, x: more attributes */
const st = (x, y, size, s, fill, o = {}) => `<text x="${n1(x)}" y="${n1(y)}" font-size="${size}" fill="${fill}" font-family="${ff(o.f || 'grot')}" font-weight="${o.w || 400}"${o.a ? ` text-anchor="${o.a}"` : ''}${o.ls ? ` letter-spacing="${o.ls}em"` : ''}${o.st ? ` font-stretch="${o.st}"` : ''}${o.len ? ` textLength="${n1(o.len)}" lengthAdjust="${o.adj || 'spacingAndGlyphs'}"` : ''}${o.x ? ' ' + o.x : ''}>${esc(s)}</text>`;
const sp = (d, fill, x = '') => `<path d="${d}" fill="${fill}"${x ? ' ' + x : ''}/>`, sl = (d, stroke, w = 1, x = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}"${x ? ' ' + x : ''}/>`;
const sr = (x, y, w, h, fill, x2 = '') => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="${fill}"${x2 ? ' ' + x2 : ''}/>`, sc = (x, y, r, fill, x2 = '') => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${fill}"${x2 ? ' ' + x2 : ''}/>`;
const sg = (s, x) => `<g ${x}>${s}</g>`, mirror = s => s + sg(s, 'transform="translate(360 0) scale(-1 1)"');
const rad = a => a * Math.PI / 180, pol = (x, y, r, a) => [n1(x + r * Math.cos(rad(a))), n1(y + r * Math.sin(rad(a)))];
/* a whiplash line: it leaves (x, y) at `a` degrees (0 right, -90 up) and runs through `segs`, each [length, bend at its start, bend at its end] in degrees per unit (positive turns clockwise);
   it swells from w0 through wm to w1 like a pen stroke. Returns the outline `d`, where it ends (x, y, a) and at(t): [x, y, heading] at a part t of its length. */
const whip = (x, y, a, segs, w0 = 0, wm = 3, w1 = 0) => { const len = segs.reduce((s, g) => s + g[0], 0), n = Math.max(10, Math.round(len / 4)), ds = len / n, A = [], B = [], p = []; let th = rad(a);
  const bend = s => { for (const [l, k0, k1] of segs) { if (s <= l) return rad(k0 + (k1 - k0) * s / l); s -= l; } return rad(segs.at(-1)[2]); };
  for (let i = 0; i <= n; i++) { const t = i / n, wd = ((t < .5 ? w0 + (wm - w0) * Math.sin(t * Math.PI) : w1 + (wm - w1) * Math.sin(t * Math.PI))) / 2, nx = -Math.sin(th), ny = Math.cos(th);
    A.push(n1(x + nx * wd) + ' ' + n1(y + ny * wd)); B.push(n1(x - nx * wd) + ' ' + n1(y - ny * wd)); p.push([x, y, th * 180 / Math.PI]);
    if (i < n) { const k = bend((i + .5) * ds); x += Math.cos(th + k * ds / 2) * ds; y += Math.sin(th + k * ds / 2) * ds; th += k * ds; } }
  return { d: 'M' + A.join('L') + 'L' + B.reverse().join('L') + 'Z', x, y, a: th * 180 / Math.PI, at: t => p[Math.round(t * n)] }; };
/* the widths of capitals, in em, close enough to space a line before it is fitted */
const capW = (s, k = 1) => { let w = 0; for (const ch of s) w += CJK.test(ch) ? 1 : ch === ' ' ? .3 : /[IJ1.,·]/.test(ch) ? .38 : /[MW]/.test(ch) ? .92 : /[LFEPSTZ]/.test(ch) ? .6 : /[A-Z]/.test(ch) ? .72 : .55; return w * k; };

const ERA = {};
/* Art Nouveau: the plant is the structure. A line that swells and whips, flat colours inside a dark outline, an arch and a halo, letters drawn to fill their panel. */
ERA.nouveau = (c, R, lang, v) => { const [deep, mid, warm] = pick(R, [[okc(.36, .05, 155), okc(.66, .075, 128), okc(.63, .115, 42)], [okc(.35, .06, 355), okc(.67, .07, 115), okc(.68, .1, 62)], [okc(.37, .05, 232), okc(.68, .06, 175), okc(.66, .11, 38)]]);
  const paper = okc(.93, .035, 88), gold = okc(.77, .105, 86), ink = okc(.26, .035, 55), zh = lang === 1, T = c.title[lang].toUpperCase().split('\n'), els = [], out = `stroke="${ink}" stroke-width="1.2" stroke-linejoin="round"`;
  const wob = `<filter id="nvw" x="-5%" y="-10%" width="110%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="1.7" xChannelSelector="R" yChannelSelector="G"/></filter>`;
  const letter = (x, y, size, s, len, fill = ink) => st(x, y, size, s, fill, { f: zh ? 'kai' : 'old', w: zh ? 900 : 700, a: 'middle', len, x: `stroke="${fill}" stroke-width="${zh ? .6 : .9}" stroke-linejoin="round" filter="url(#nvw)"` });
  const leaf = (x, y, a, segs, w, fill = mid) => sp(whip(x, y, a, segs, 0, w, 0).d, fill, out), stem = (x, y, a, segs, w) => whip(x, y, a, segs, w * .6, w, 0);
  /* two lines of letters drawn to one width: the shorter word is set larger, then both are fitted */
  const block = (y, T, size, max, gap) => { const e = T.map(t => capW(t) + .05 * t.length), W = Math.min(max, Math.max(...e) * size), sz = e.map(x => Math.round(Math.min(size * 1.2, W / x))); return [letter(180, y + sz[0] * .72, sz[0], T[0], W) + letter(180, y + sz[0] * .72 + gap + sz[1] * .72, sz[1], T[1], W), y + (sz[0] + sz[1]) * .72 + gap]; };
  /* a flower seen from the side: three petals on a cup. (x, y) is where the stem ends, a the way it looks, s its size */
  const bloom = (x, y, a, s, fill) => sg(sp(`M0 0C${-s * .55} ${-s * .1} ${-s * .95} ${-s * .6} ${-s * .62} ${-s * 1.18}C${-s * .5} ${-s * .8} ${-s * .3} ${-s * .55} 0 ${-s * .42}Z`, fill, out) + sp(`M0 0C${s * .55} ${-s * .1} ${s * .95} ${-s * .6} ${s * .62} ${-s * 1.18}C${s * .5} ${-s * .8} ${s * .3} ${-s * .55} 0 ${-s * .42}Z`, fill, out) + sp(`M0 ${-s * .1}C${-s * .42} ${-s * .5} ${-s * .3} ${-s * 1.05} 0 ${-s * 1.4}C${s * .3} ${-s * 1.05} ${s * .42} ${-s * .5} 0 ${-s * .1}Z`, fill, out) + sp(`M${-s * .2} ${s * .04}C${-s * .1} ${-s * .2} ${s * .1} ${-s * .2} ${s * .2} ${s * .04}C${s * .1} ${s * .2} ${-s * .1} ${s * .2} ${-s * .2} ${s * .04}Z`, gold, out), `transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(a + 90)})"`);
  const bud = (x, y, a, s, fill) => sg(sp(`M0 0C${s * .5} ${-s * .2} ${s * .42} ${-s * .9} 0 ${-s * 1.35}C${-s * .42} ${-s * .9} ${-s * .5} ${-s * .2} 0 0Z`, fill, out) + sp(`M${-s * .3} ${-s * .12}C${-s * .1} ${-s * .34} ${s * .1} ${-s * .34} ${s * .3} ${-s * .12}C${s * .12} ${s * .12} ${-s * .12} ${s * .12} ${-s * .3} ${-s * .12}Z`, mid, out), `transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(a + 90)})"`);
  const tx = (id, t, y, size, o = {}) => els.push({ id, role: 'meta', group: id, t, x: 180, y, size, weight: o.w || 400, font: 'serif', color: o.c || ink, align: 'c', lead: 1.5, track: o.track || 0 });
  let a = `<defs>${wob}</defs>`;
  if (v === 0) {   /* the arch: a flower before a halo, the letters in the panel under it */
    const arch = 'M60 270V156A120 120 0 0 1 300 156V270Z';
    a += sr(12, 12, 336, 456, 'none', `stroke="${ink}" stroke-width="1.5"`) + sr(17.5, 17.5, 325, 445, 'none', `stroke="${gold}" stroke-width="1"`);
    a += sp(arch, deep) + sc(180, 150, 84, gold) + sc(180, 150, 72, 'none', `stroke="${ink}" stroke-width=".8"`);
    for (let i = 0; i < 28; i++) { const [x, y] = pol(180, 150, 78, i * 360 / 28 - 90); a += sc(x, y, 2.2, paper); }
    const s1 = stem(172, 270, -105, [[80, -.6, -.2], [76, .4, .9]], 5), s2 = whip(174, 270, -120, [[60, -.5, -.2], [40, .6, 2.2], [24, 2.2, 5]], 3, 2.6, 0);
    const half = leaf(160, 270, -168, [[70, .3, .5], [50, .5, -1.4]], 15) + leaf(165, 270, -140, [[130, .25, 1.05]], 18) + sp(s2.d, gold, out) + sp(s1.d, mid, out) + bud(s1.x, s1.y, s1.a, 17, warm) + leaf(172, 270, -112, [[104, .1, 1.3]], 13);
    a += mirror(half) + sp(whip(180, 270, -90, [[84, 0, 0]], 5, 4.5, 3).d, mid, out) + bloom(180, 190, -90, 45, warm);
    a += sl(arch, ink, 1.5) + sl('M54 270H306', ink, 1.5) + sl('M54 275.5H306', gold, 1);
    let yo; if (zh) { a += letter(180, 344, 56, T.join(''), 228); yo = 366; } else { const [t, y] = block(294, T, 40, 216, 10); a += t; yo = y + 16; }
    a += sl(`M126 ${yo}H168M192 ${yo}H234`, ink, .8) + sp(`M180 ${yo - 5}C184 ${yo - 2} 184 ${yo + 2} 180 ${yo + 5}C176 ${yo + 2} 176 ${yo - 2} 180 ${yo - 5}Z`, warm, out);
    const sub = zh ? c.sub : (c.sub[0].length > 24 ? c.sub2 : c.sub).map(s => s.toUpperCase()), two = !zh && sub[0].includes('\n'); tx('sub', sub, yo + 12, zh ? 18 : 12, { w: zh ? 400 : 700, track: zh ? .1 : .12 }); tx('info', c.info, zh ? 420 : yo + (two ? 54 : 36), 12, {}); }
  else {   /* the vine: two stems rise from the foot, frame the words and bend their flowers over them */
    a += sr(0, 0, 360, 480, deep) + sr(12, 12, 336, 456, 'none', `stroke="${gold}" stroke-width="1"`);
    a += sp('M72 156C72 84 122 48 180 48C238 48 288 84 288 156V396C288 418 274 432 252 432H108C86 432 72 418 72 396Z', paper, `stroke="${gold}" stroke-width="1.5"`);
    const s1 = stem(180, 456, -178, [[70, 0, .3], [120, .7, .7], [236, -.12, .14], [135, .8, 1.9]], 6), L = (t, da, segs, w) => { const [x, y, h] = s1.at(t); return leaf(x, y, h + da, segs, w); };
    const t1 = whip(s1.at(.34)[0], s1.at(.34)[1], -104, [[30, -.4, -2.4], [32, -2.4, -8]], 2.4, 2, 0), t2 = whip(s1.at(.7)[0], s1.at(.7)[1], -100, [[36, -.6, -2.4], [36, -2.4, -6]], 2.2, 1.8, 0), t3 = whip(s1.at(.12)[0], s1.at(.12)[1], -150, [[40, .8, 2.4], [40, 2.4, 6]], 2.4, 2, 0);
    const half = sp(t1.d, gold, out) + sp(t2.d, gold, out) + sp(t3.d, gold, out) + leaf(176, 456, -124, [[62, .2, 1]], 13) + L(.3, 32, [[64, -.2, -1]], 13) + L(.44, -34, [[56, .3, 1.1]], 12) + L(.56, 32, [[52, -.3, -1.1]], 11) + L(.68, -34, [[44, .3, 1.2]], 10) + sp(s1.d, mid, out) + bloom(s1.x, s1.y, s1.a, 27, warm);
    a += mirror(half) + sc(180, 456, 7, warm, out) + sc(180, 456, 2.5, gold);
    let yo; if (zh) { a += letter(180, 226, 60, T[0], 132) + letter(180, 292, 60, T[1], 132); yo = 314; } else { const [t, y] = block(180, T, 46, 180, 12); a += t; yo = y + 18; }
    a += sl(`M132 ${yo}H168M192 ${yo}H228`, ink, .8) + sp(`M180 ${yo - 5}C184 ${yo - 2} 184 ${yo + 2} 180 ${yo + 5}C176 ${yo + 2} 176 ${yo - 2} 180 ${yo - 5}Z`, warm, out);
    els.push({ id: 'sub', role: 'meta', group: 'sub', t: zh ? c.sub : c.sub2.map(s => s.toUpperCase()), x: 180, y: yo + 12, size: 12, weight: 700, font: 'serif', color: ink, align: 'c', lead: 1.5, track: zh ? .1 : .12 });
    els.push({ id: 'info', role: 'meta', group: 'info', t: c.info.map(s => s.replace(' · ', '\n')), x: 180, y: zh ? yo + 36 : yo + 54, size: 12, weight: 400, font: 'serif', color: ink, align: 'c', lead: 1.5, track: 0 }); }
  return { bg: v ? deep : paper, els: [{ id: 'art', type: 'rect', x: 0, y: 0, w: 360, h: 480, color: v ? deep : paper, art: a }, ...els] }; };

/* a sphere printed in halftone: dots on a 45 degree screen, larger where it is darker. It stands in for a photograph. */
const halftone = (cx, cy, r, col, step = 6.5) => { let s = ''; const L = [-.52, -.6, .61], n = Math.ceil(r / step * 2) + 1; for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const x = (i + (j & 1 ? .5 : 0)) * step, y = j * step * .5, d = Math.hypot(x, y) / r; const lum = Math.max(0, x / r * L[0] + y / r * L[1] + Math.sqrt(1 - d * d) * L[2]), q = step * .52 * Math.sqrt(Math.min(1, 1.04 - lum * 1.05)); if (q > .35 && d < 1 - q / r) s += `<circle cx="${n1(cx + x)}" cy="${n1(cy + y)}" r="${n1(q)}"/>`; } return sg(s, `fill="${col}"`); };
/* a frame turned by `th` degrees about (cx, cy): P(u, v) gives the place on the sheet of a point u along the axis and v across it */
const turned = (cx, cy, th) => { const co = Math.cos(rad(th)), si = Math.sin(rad(th)); return { P: (u, v) => [n1(cx + u * co - v * si), n1(cy + u * si + v * co)], g: s => sg(s, `transform="translate(${cx} ${cy}) rotate(${th})"`) }; };

/* Constructivism: the sheet is built, not decorated. One diagonal axis, bars and a wedge as arguments, red, black and the paper, letters drawn to fill their bar, a halftone for the photograph. */
ERA.constr = (c, R, lang, v) => { const paper = pick(R, [okc(.925, .028, 88), okc(.9, .014, 95), okc(.94, .035, 80)]), th = v ? pick(R, [38, 35]) : pick(R, [-24, -21]), red = okc(.56, .215, 29), blk = okc(.19, .01, 60), zh = lang === 1, T = c.title[lang].toUpperCase().split('\n'), F = turned(180, v ? 228 : 240, th), els = [];
  /* the narrow black cut of the grotesque, each word drawn to the same width. (Impact is not used: some browsers draw it badly when it is turned.) */
  const W = 252, asc = zh ? .83 : .714, desc = zh ? .11 : 0, pad = zh ? 6 : 12, word = (u, y, size, s, fill) => st(u, y, size, s, fill, { f: zh ? 'hei' : 'grot', w: 900, st: zh ? '' : 'condensed', len: W, x: zh ? `stroke="${fill}" stroke-width="3.5" stroke-linejoin="round"` : '' });
  const sz = T.map(t => zh ? 108 : Math.round(Math.max(72, Math.min(120, W / capW(t, .8))))), h = sz.map(x => Math.round(x * (asc + desc)) + 2 * pad), base = i => pad + Math.round(sz[i] * asc);
  const tx = (id, t, x, y, a, col) => els.push({ id, role: 'meta', group: id, t, x, y, size: 12, weight: 700, font: 'sans', color: col, align: a, lead: 1.5, track: zh ? .04 : .08 });
  const sub = zh ? c.sub : c.sub2.map(s => s.toUpperCase()), info = c.info.map(s => s.toUpperCase().replace(' · ', '\n')); let a = '';
  if (v === 0) {   /* two bars step up the diagonal; a wedge drives into them from above */
    const x1 = -150, x2 = -114, t1 = -3 - h[0];
    a += F.g(sp(`M-84 ${t1}L-168 -420H0Z`, red) + sr(18, -420, 6, 420 + t1, blk) + sr(30, -420, 1.5, 420 + t1, blk) + sr(-420, t1, 420 + x1 + W + 18, h[0], blk) + sr(x2 - 18, 3, 600, h[1], red) + sr(x2 + 42, h[1] + 9, 600, 6, blk) + word(x1, t1 + base(0), sz[0], T[0], paper) + word(x2, 3 + base(1), sz[1], T[1], blk));
    a += halftone(282, 402, 48, blk) + sc(282, 402, 48, 'none', `stroke="${blk}" stroke-width="2"`) + sr(246, 30, 84, 6, blk) + sr(30, 402, 84, 6, red); tx('sub', sub, 330, 42, 'r', blk); tx('info', info, 30, 414, 'l', blk); }
  else {   /* the sheet is cut in two along the diagonal; the words ride the cut */
    a += sr(0, 0, 360, 480, red) + F.g(sr(-420, 0, 840, 600, blk) + sr(-420, -6, 840, 3, paper) + word(-150, -6 - pad - Math.round(sz[0] * desc), sz[0], T[0], paper) + word(-114, 4 + base(1), sz[1], T[1], red) + sp(`M-420 ${h[1] + 30}L102 ${h[1] + 18}L-420 ${h[1] + 6}Z`, paper));
    a += sc(288, 78, 48, paper) + halftone(288, 78, 48, blk) + sr(30, 402, 84, 6, red) + sr(246, 402, 84, 6, red); tx('sub', sub, 30, 414, 'l', paper); tx('info', info, 330, 414, 'r', paper); }
  return { bg: v ? red : paper, els: [{ id: 'art', type: 'rect', x: 0, y: 0, w: 360, h: 480, color: v ? red : paper, art: a }, ...els] }; };

/* a text element of a page */
const tel = (id, t, x, y, size, o = {}) => ({ id, role: id === 'title' ? 'title' : 'meta', group: o.g || id, t, x, y, size, weight: o.w || 400, font: o.f || 'sans', color: o.c, align: o.a || 'l', lead: o.lead || (size >= 24 ? 1 : 1.5), track: o.track || 0, ...(o.rot ? { rot: o.rot } : {}), ...(o.wd ? { w: o.wd } : {}) });
const low = t => t.map(x => x.toLowerCase()), two = t => t.map(s => s.replace(' · ', '\n'));

/* Bauhaus: circle, square and triangle, the three primaries and black, one geometric sans without capitals, heavy rules that carry the page. Nothing is centred and nothing is decoration. */
ERA.bauhaus = (c, R, lang, v) => { const [c1, c2, c3] = G.shuffle(R, [okc(.57, .21, 28), okc(.43, .16, 262), okc(.85, .165, 92)]), paper = pick(R, [okc(.945, .018, 92), okc(.93, .012, 100)]), blk = okc(.2, .008, 60), zh = lang === 1, els = []; let a = '';
  if (v === 0) {   /* a triangle meets a circle at one point; a heavy rule carries them, and the title fills the foot of the sheet */
    a += sp('M30 30V180L180 105Z', c3) + sc(255, 105, 75, c1) + sr(168, 93, 24, 24, c2) + sr(30, 192, 300, 12, blk);
    els.push(tel('sub', low(zh ? c.sub : c.sub2), 30, 216, 12, { f: 'geo', w: 700, c: blk }), tel('info', low(two(c.info)), 186, 216, 12, { f: 'geo', c: blk }), tel('title', low(c.title), zh ? 30 : 26, zh ? 258 : 264, 90, { f: 'geo', w: 700, c: blk, lead: zh ? 16 / 15 : 1, track: zh ? 0 : -.02 })); }
  else {   /* the title stands in a black column; a half disc, a triangle and a square hold three corners of the field beside it */
    a += sc(102, 156, 120, c1) + sr(30, 30, 72, 420, blk) + sp('M330 30V126L234 30Z', c3) + sr(234, 354, 96, 96, c2) + sr(238, 162, 92, 6, blk) + sr(134, 396, 92, 6, blk);
    if (zh) els.push(tel('title', c.title.map(s => [...s.replace('\n', '')].join('\n')), 66, 16, 60, { f: 'geo', w: 700, c: paper, a: 'c', lead: 28 / 15 }));
    else a += st(-438, 80, 60, c.title[0].toLowerCase().replace('\n', ' '), paper, { f: 'geo', w: 700, ls: -.02, x: 'transform="rotate(-90)"' });
    els.push(tel('sub', low(zh ? c.sub2 : c.sub), 238, 174, 12, { f: 'geo', w: 700, c: blk, wd: 92 }), tel('info', low(two(c.info)), 134, 408, 12, { f: 'geo', c: blk })); }
  return { bg: paper, els: [{ id: 'art', type: 'rect', x: 0, y: 0, w: 360, h: 480, color: c1, art: a }, ...els] }; };

/* a title whose letters stand one by one on an even pitch, drawn taller than wide. (x, y): the middle of the line and its foot. pitch: from letter to letter; k: how much taller */
const tall = (s, x, y, size, pitch, k, fill, o = {}) => { const L = [...s], sp1 = o.space || .55, at = []; let u = 0; for (const ch of L) { const w = ch === ' ' ? sp1 : CJK.test(ch) ? 1 : /[IJ]/.test(ch) ? .62 : /[MW]/.test(ch) ? 1.22 : 1; at.push(u + w / 2); u += w; }
  return L.map((ch, i) => ch === ' ' ? '' : st(0, 0, size, ch, fill, { ...o, a: 'middle', x: `transform="translate(${n1(x + (at[i] - u / 2) * pitch)} ${n1(y)}) scale(${o.kx || 1} ${k})"${o.x ? ' ' + o.x : ''}` })).join(''); };

/* Art Deco: one axis, everything mirrored on it. Setbacks, a sunburst, fine parallel lines, black with metal, tall narrow capitals set wide. */
ERA.deco = (c, R, lang, v) => { const [ground, metal, dim, light] = pick(R, [[okc(.18, .012, 70), okc(.8, .1, 84), okc(.5, .075, 72), okc(.94, .03, 90)], [okc(.23, .045, 258), okc(.83, .075, 86), okc(.48, .05, 250), okc(.95, .02, 90)], [okc(.25, .045, 170), okc(.81, .095, 82), okc(.48, .06, 165), okc(.95, .025, 95)]]), zh = lang === 1, els = [];
  const T = c.title[lang].toUpperCase().split('\n'), one = T.join(zh ? '' : ' '), units = [...one].reduce((s, ch) => s + (ch === ' ' ? .55 : /[IJ]/.test(ch) ? .62 : /[MW]/.test(ch) ? 1.22 : 1), 0); let a = '';
  const cap = zh ? { f: 'hei', w: 400 } : { f: 'geo', w: 500, st: 'condensed' }, tx = (id, t, y, col, tr) => els.push(tel(id, t, 180, y, 12, { c: col, a: 'c', f: 'geo', w: zh ? 400 : 500, track: tr }));
  if (v === 0) {   /* a tower with setbacks before a sunburst; the title is its plinth */
    const X = 180, Y = 324, ray = (r0, r1, n, col, off = 0) => { let d = ''; const s = 180 / n; for (let i = 0; i < n; i++) if ((i + off) % 2 === 0) { const p = pol(X, Y, r1, -180 + i * s), q = pol(X, Y, r1, -180 + (i + 1) * s), p0 = pol(X, Y, r0, -180 + i * s), q0 = pol(X, Y, r0, -180 + (i + 1) * s); d += `M${p0}L${p}A${r1} ${r1} 0 0 1 ${q}L${q0}Z`; } return sp(d, col); };
    a += `<defs><clipPath id="dcv"><rect x="24" y="24" width="312" height="300"/></clipPath></defs>` + sg(ray(0, 420, 27, G.mix(ground, dim, .55)) + ray(0, 192, 27, dim) + sc(X, Y, 132, ground) + ray(0, 126, 27, metal) + [192, 198, 204].map((r, i) => sc(X, Y, r, 'none', `stroke="${metal}" stroke-width="${[2, .8, .8][i]}"`)).join(''), 'clip-path="url(#dcv)"');
    const S = [[84, 288], [66, 246], [48, 186], [33, 126], [18, 84], [9, 60]]; let L = 'M180 324', Rr = 'M180 324'; S.forEach(([w, y], i) => { const y0 = i ? S[i - 1][1] : Y; L += `L${X - w} ${y0}V${y}`; Rr += `L${X + w} ${y0}V${y}`; }); L += 'H180Z'; Rr += 'H180Z';
    a += sp(L, light) + sp(Rr, metal) + sl(L + Rr, ground, 2.5, 'stroke-linejoin="miter"') + sp('M176.5 60L180 30L183.5 60Z', light);
    /* fluting: fine lines that rise with each setback */
    S.forEach(([w, y], i) => { const y0 = i ? S[i - 1][1] : Y, nx = i + 1 < S.length ? S[i + 1][0] : 0; for (let u = 6; u < w - 1; u += 6) { const top = S.filter(q => q[0] > u + 1).at(-1)[1] + 6; if (u >= nx - 1 || i === S.length - 1) for (const s of [-1, 1]) a += sl(`M${X + s * u} ${top}V${Y}`, ground, 1); } });
    a += sr(X - 3, 66, 6, Y - 66, ground);
    a += sr(24, 324, 312, 6, metal) + sr(24, 333, 312, 2, metal) + sr(24, 338, 312, 1, metal) + sr(12.5, 12.5, 335, 455, 'none', `stroke="${metal}" stroke-width="1"`) + sr(16.5, 16.5, 327, 447, 'none', `stroke="${dim}" stroke-width="1"`);
    a += tall(one, 180, zh ? 401 : 402, zh ? 54 : 44, Math.min(zh ? 72 : 30, 294 / units), zh ? 1.08 : 1.42, light, { ...cap, kx: zh ? .84 : .92, space: .55 });
    const w = Math.min(84, 138 - (zh ? [...c.sub[1]].length * 14.4 : c.sub[0].length * 9.7) / 2); if (w > 18) a += [0, 3].map(d => sl(`M30 ${419.5 + d}H${30 + w}M330 ${419.5 + d}H${330 - w}`, metal, 1)).join('');
    tx('sub', zh ? c.sub : c.sub.map(s => s.toUpperCase()), zh ? 411 : 411, metal, zh ? .2 : .12); tx('info', c.info, 435, light, zh ? .04 : .04); }
  else {   /* a papyrus fan inside a stepped frame; the two words are drawn to one width below it */
    const frame = (i, col, w) => { const m = 15 + i, s = 12, k = [0, 1, 2]; let d = `M${m + 3 * s} ${m}H${360 - m - 3 * s}`; for (const j of k) d += `v${s}h${s}`; d += `V${480 - m - 3 * s}`; for (const j of k) d += `h${-s}v${s}`; d += `H${m + 3 * s}`; for (const j of k) d += `v${-s}h${-s}`; d += `V${m + 3 * s}`; for (const j of k) d += `h${s}v${-s}`; return sl(d + 'Z', col, w); };
    a += frame(0, metal, 2.5) + frame(5, metal, 1) + frame(9, dim, 1);
    const X = 180, Y = 246, petal = (deg, len, w, fill, edge, lines) => { const r = w, tip = len - r; let s = sp(`M0 0L${n1(-r)} ${-tip}A${r} ${r} 0 0 1 ${r} ${-tip}Z`, fill, `stroke="${edge}" stroke-width="1.5" stroke-linejoin="round"`); for (let i = 1; i <= lines; i++) { const q = r * (1 - i / (lines + .7)); s += sl(`M0 ${n1(-len * .2)}L${n1(-q)} ${-tip}A${n1(q)} ${n1(q)} 0 0 1 ${n1(q)} ${-tip}Z`, edge, 1); } return sg(s, `transform="translate(${X} ${Y}) rotate(${n1(deg)})"`); };
    for (let i = 0; i < 6; i++) a += petal(-56.25 + i * 22.5, 180, 17, G.mix(ground, dim, .75), metal, 1);
    for (let i = 0; i < 9; i++) a += petal(-90 + i * 22.5, 144, 24, i % 2 ? ground : metal, i % 2 ? metal : ground, 3);
    for (let i = 0; i < 5; i++) a += petal(-72 + i * 36, 72, 19, i % 2 ? metal : light, ground, 1);
    a += sr(30, Y, 300, 120, ground) + sp(`M${X - 24} ${Y}A24 24 0 0 1 ${X + 24} ${Y}Z`, ground, `stroke="${metal}" stroke-width="1.5"`) + sp(`M${X - 12} ${Y}A12 12 0 0 1 ${X + 12} ${Y}Z`, metal);
    a += sr(36, Y, 288, 4, metal) + sr(48, Y + 7, 264, 1.5, metal) + sr(60, Y + 11, 240, 1, metal);
    if (zh) a += tall(one, 180, 351, 60, 63, 1.36, light, { ...cap, kx: .84 });
    else { const W = 222, row = (s, y) => { const u = [...s].reduce((q, ch) => q + (/[IJ]/.test(ch) ? .62 : /[MW]/.test(ch) ? 1.22 : 1), 0), p = Math.min(W / u, 48); return tall(s, 180, y, 44, p, 1.32, light, { ...cap, kx: Math.min(1.5, p / 31) }); }; a += row(T[0], 315) + row(T[1], 366); }
    const ys = zh ? 378 : 384; tx('sub', zh ? c.sub : c.sub.map(s => s.toUpperCase()), ys, metal, zh ? .2 : .1); tx('info', c.info, ys + 24, light, .04);
    a += sp('M180 435L186 441L180 447L174 441Z', metal) + sl('M96 441H162M198 441H264', metal, 1); }
  return { bg: ground, els: [{ id: 'art', type: 'rect', x: 0, y: 0, w: 360, h: 480, color: ground, art: a }, ...els] }; };

/* The Swiss Style: a grotesque set flush left on four columns and six rows, one signal colour, no ornament. The picture is a measured progression or the date itself. */
ERA.swiss = (c, R, lang, v) => { const red = okc(.59, .225, 29), sig = pick(R, [red, red, okc(.47, .19, 262)]), white = okc(.975, .004, 95), ink = okc(.17, .005, 60), zh = lang === 1, els = [], bars = [];
  if (v === 0) {   /* six bars, each twice as wide as the one before; the last one is the signal */
    let x = 30; for (let i = 0; i < 6; i++) { const w = 3 * 2 ** i; bars.push({ id: 'bar' + i, type: 'rect', x: n1(x), y: 0, w, h: 41 * (i + 1), color: i === 5 ? sig : ink }); x += w + 22.2; }
    els.push(tel('title', c.title, zh ? 27 : 27, zh ? 258 : 264, 60, { c: ink, w: 700, lead: zh ? 16 / 15 : 1, track: zh ? 0 : -.02 }), tel('sub', c.sub2, 30, 414, 12, { c: ink, w: 700 }), tel('info', two(c.info), 186, 414, 12, { c: ink }));
    return { bg: white, els: [...bars, ...els] }; }
  /* the first and the last day, set as large as the sheet allows; both hang on the left margin */
  const num = (i, y, col) => { const s = String(c.n[i]); return st(/^1/.test(s) ? 28 : 22, y, 211, s, col, { w: 700, ls: -.035 }); };
  els.push(tel('title', c.title.map(s => s), zh ? 29 : 28, zh ? 24 : 27, 40, { c: white, w: 700, lead: zh ? 16 / 15 : 1, track: zh ? 0 : -.02 }), tel('sub', c.sub2, 186, 30, 12, { c: white, w: 700 }), tel('info', two(c.info), 186, 72, 12, { c: white }));
  return { bg: sig, els: [{ id: 'art', type: 'rect', x: 0, y: 0, w: 360, h: 480, color: sig, art: num(0, 282, white) + num(1, 450, ink) }, ...els] }; };

/* ----- psychedelic lettering: every letter is a solid block that fills its cell, opened only by thin slits, and the whole word is bent into a form.
   A letter is [width, corner radii (top left, top right, bottom right, bottom left), slits (lines), notches (cut areas)] in a cell of 1 by 1. */
const BLOB = { A: [1, [.42, .42, .1, .1], [[[.5, .3], [.5, .46]], [[.5, 1.1], [.5, .74]]]], C: [.95, [.4, .4, .4, .4], [[[1.1, .5], [.46, .5]]]], D: [1, [.08, .5, .5, .08], [[[.48, .3], [.48, .7]]]], E: [.85, [.12, .3, .3, .12], [[[1.1, .34], [.42, .34]], [[1.1, .66], [.42, .66]]]], F: [.85, [.12, .3, .1, .1], [[[1.1, .32], [.46, .32]]], [[[.56, .64], [1.1, .6], [1.1, 1.1], [.5, 1.1]]]],
  G: [1, [.4, .4, .3, .4], [[[1.1, .36], [.44, .36], [.4, .5], [.44, .66], [.68, .66]]]], I: [.5, [.14, .14, .14, .14], []], K: [1, [.1, .3, .3, .1], [[[.56, -.1], [.46, .4]], [[.56, 1.1], [.46, .6]], [[1.1, .5], [.78, .5]]]], L: [.85, [.12, .1, .3, .12], [], [[[.5, -.1], [1.1, -.1], [1.1, .56], [.56, .62]]]], M: [1.4, [.3, .3, .1, .1], [[[.5, -.1], [.5, .3]], [[.29, 1.1], [.31, .42]], [[.71, 1.1], [.69, .42]]]],
  N: [1.05, [.12, .12, .12, .12], [[[.66, -.1], [.64, .52]], [[.34, 1.1], [.36, .48]]]], O: [1, [.5, .5, .5, .5], [[[.5, .3], [.5, .7]]]], P: [.95, [.1, .46, .3, .1], [[[.5, .24], [.5, .42]]], [[[.56, .7], [1.1, .6], [1.1, 1.1], [.5, 1.1]]]], R: [1, [.1, .46, .16, .1], [[[.5, .22], [.5, .38]], [[.5, 1.1], [.5, .7]], [[1.1, .56], [.8, .56]]]], S: [.95, [.4, .4, .4, .4], [[[1.1, .33], [.42, .33]], [[-.1, .67], [.58, .67]]]],
  T: [1, [.14, .14, .1, .1], [], [[[-.1, .36], [.3, .42], [.24, 1.1], [-.1, 1.1]], [[1.1, .36], [.7, .42], [.76, 1.1], [1.1, 1.1]]]], U: [1, [.12, .12, .46, .46], [[[.5, -.1], [.5, .64]]]], W: [1.4, [.1, .1, .4, .4], [[[.29, -.1], [.32, .6]], [[.71, -.1], [.68, .6]], [[.5, 1.1], [.5, .6]]]], Y: [1, [.14, .14, .1, .1], [[[.5, -.1], [.5, .34]]], [[[-.1, .5], [.28, .66], [.26, 1.1], [-.1, 1.1]], [[1.1, .5], [.72, .66], [.74, 1.1], [1.1, 1.1]]]] };
/* the word s bent into a form: P(u, v) says where the point u along and v down the word goes on the sheet. gap: the slits' width on the sheet */
const bentWord = (s, P, W, fill, gap) => { const L = [...s].map(ch => BLOB[ch] || BLOB.O), all = L.reduce((q, l) => q + l[0], 0), g = gap / W; let u0 = 0, out = '', cut = '', hole = '';
  const line = (pts, close) => { let d = ''; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[i + 1] || (close ? pts[0] : null); if (!i) d += 'M' + P(...p).map(n1); if (q) { const n = Math.max(1, Math.ceil(Math.hypot((q[0] - p[0]) * W, (q[1] - p[1]) * 120) / 7)); for (let k = 1; k <= n; k++) d += 'L' + P(p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n).map(n1); } } return d + (close ? 'Z' : ''); };
  for (const [w, r, slits, holes] of L) { const x0 = u0 / all + g / 2, x1 = (u0 + w) / all - g / 2, wd = x1 - x0, m = (x, y) => [x0 + Math.max(-.02, Math.min(1.02, x)) * wd, Math.max(-.03, Math.min(1.03, y))], pts = [], ry = .82, arc = (cx, cy, q, a0) => { for (let k = 0; k <= 6; k++) { const t = rad(a0 + 15 * k); pts.push(m(cx + q / w * Math.cos(t), cy + q * ry * Math.sin(t))); } };
    const q = r.map(z => Math.min(z, .5 * w)); arc(q[0] / w, q[0] * ry, q[0], 180); arc(1 - q[1] / w, q[1] * ry, q[1], 270); arc(1 - q[2] / w, 1 - q[2] * ry, q[2], 0); arc(q[3] / w, 1 - q[3] * ry, q[3], 90);
    out += line(pts, true); for (const z of slits) cut += line(z.map(p => m(...p))); for (const z of holes || []) hole += line(z.map(p => m(...p)), true); u0 += w; }
  return { ink: sp(out, fill), cut, hole }; };
/* Chinese titles are drawn too, so that they bend like the Latin ones: each character is its strokes, as points in a square of 100, and w, how fat a stroke is on the sheet. A stroke that ends in ~ is a curve. */
const HAN = { 春: [15, '16 15 84 15', '21 31 79 31', '4 47 96 47', '50 2 48 28 36 52 6 78~', '60 48 74 66 95 78~', '32 65 69 65 69 96 32 96 32 65', '32 80 69 80'], 季: [15, '76 3 52 11 26 13~', '5 26 95 26', '50 10 50 50', '46 28 30 42 7 50~', '54 28 70 42 93 50~', '24 59 76 59 52 72', '52 72 52 92 47 97 32 95', '5 78 95 78'],
  沙: [17, '8 8 23 18', '3 36 18 46', '5 95 14 84 24 64~', '62 4 62 56', '45 18 41 34 32 48~', '78 18 86 32 94 48~', '90 58 74 82 32 96~'], 龙: [17, '4 32 96 32', '43 4 41 40 30 72 5 95~', '58 33 58 84 64 94 88 94 95 88 95 72', '87 50 74 68 46 86~', '66 5 82 16'],
  音: [15, '50 2 50 14', '14 17 86 17', '34 24 38 36', '67 24 62 36', '3 43 97 43', '25 59 75 59 75 96 25 96 25 59', '25 77 75 77'], 乐: [17, '84 5 56 13 24 15~', '24 15 19 45 94 45', '55 27 55 88 49 95 34 93', '30 59 23 74 8 88~', '75 59 84 72 94 88~'],
  之: [18, '45 3 57 14', '12 31 84 31 54 62 16 82', '7 78 30 90 96 94~'], 周: [13, '19 7 19 56 15 80 4 96~', '19 7 91 7 91 88 86 95 74 95', '35 25 75 25', '55 9 55 43', '33 43 77 43', '38 60 72 60 72 83 38 83 38 60'],
  城: [13, '3 32 33 32', '18 6 18 78', '2 85 18 80 35 70~', '42 24 97 24', '42 24 42 58 39 80 31 96~', '42 47 62 47 61 72 57 79 49 78', '67 3 70 40 80 74 91 94 97 78~', '91 42 80 66 59 92~', '83 5 93 14'], 市: [17, '50 2 50 20', '3 23 97 23', '50 23 50 98', '19 85 19 46 81 46 81 78 76 85 66 84'],
  博: [10.5, '2 35 33 35', '17 4 17 97', '39 12 98 12', '47 56 47 26 91 26 91 56', '47 41 91 41', '69 2 69 57', '83 1 93 6', '38 68 98 68', '81 58 81 92 77 97 66 96', '49 78 59 89'], 览: [12, '13 6 13 37', '32 2 32 42', '58 2 53 14 45 25~', '55 13 96 13', '68 22 77 34', '22 78 22 53 78 53 78 78', '49 62 47 80 32 92 6 97~', '60 75 60 90 65 97 90 97 95 93 95 82'],
  电: [16, '15 20 85 20 85 66 15 66 15 20', '15 43 85 43', '50 2 50 86 57 95 90 95 97 89 97 76'], 影: [10, '11 5 51 5 51 28 11 28 11 5', '11 16.5 51 16.5', '2 40 61 40', '31 30 31 40', '14 51 48 51 48 67 14 67 14 51', '31 67 31 92 27 97 18 96', '14 76 11 84 3 92~', '47 76 52 82 58 91~', '95 5 82 20 63 31~', '97 34 84 52 62 64~', '98 64 84 84 57 96~'], 日: [17, '15 5 85 5 85 95 15 95 15 5', '15 50 85 50'] };
/* the word s bent into the form P(u, v), W wide; fat: how much heavier than drawn */
const bentHan = (s, P, W, ink, fat = 1) => { const L = [...s]; return L.map((ch, i) => { const [w1, ...strokes] = HAN[ch], w = n1(w1 * fat), x0 = i / L.length, wd = 1 / L.length, px = (w / 2 + 2.5) / W, f = (x, y) => P(x0 + px + (wd - 2 * px) * x / 100, .055 + .89 * y / 100); let d = '';
  for (const k of strokes) { const v = k.replace('~', '').split(' ').map(Number), p = []; for (let j = 0; j < v.length; j += 2) p.push([v[j], v[j + 1]]);
    for (let j = 0; j < p.length - 1; j++) { const a = p[j - 1] || p[j], b = p[j], c = p[j + 1], e = p[j + 2] || c, n = 7; if (!j) d += 'M' + f(...b).map(n1); for (let m = 1; m <= n; m++) { const t = m / n, q = z => k.endsWith('~') ? .5 * (2 * b[z] + (c[z] - a[z]) * t + (2 * a[z] - 5 * b[z] + 4 * c[z] - e[z]) * t * t + (3 * b[z] - a[z] - 3 * c[z] + e[z]) * t ** 3) : b[z] + (c[z] - b[z]) * t; d += 'L' + f(q(0), q(1)).map(n1); } } }
  return sl(d, ink, w, 'stroke-linecap="round" stroke-linejoin="round"'); }).join(''); };

/* Psychedelic: opposite colours of equal lightness that shake where they meet, and letters swollen until they fill a form. Read it slowly. */
ERA.psych = (c, R, lang, v) => { const [A, B, C3, D] = pick(R, [[okc(.62, .235, 28), okc(.62, .13, 180), okc(.84, .17, 88), okc(.3, .13, 300)], [okc(.62, .25, 352), okc(.62, .17, 145), okc(.8, .16, 70), okc(.27, .12, 275)], [okc(.66, .2, 45), okc(.6, .17, 262), okc(.84, .13, 350), okc(.28, .1, 320)]]), zh = lang === 1, T = c.title[lang].toUpperCase().split('\n'), els = []; let a = '';
  const letters = (i, x0, x1, top, bot, ink, ground) => { const P = (u, w) => { const x = x0 + (x1 - x0) * u, t = top(x), b = bot(x); return [x, t + (b - t) * w]; }; if (zh) return bentHan(T[i], P, x1 - x0, ink, v ? .92 : 1.16); const w = bentWord(T[i], P, x1 - x0, ink, 4.5); return w.ink + sp(w.hole, ground) + sl(w.cut, ground, 4.5, 'stroke-linecap="round" stroke-linejoin="round"'); };
  const tx = (id, t, x, y, al, col, w) => els.push(tel(id, t, x, y, 12, { c: col, a: al, w, track: zh ? .06 : .04, f: 'geo' }));
  if (v === 0) {   /* a swelling form, its echoes running out to the edge of the sheet */
    const X = 180, Y = 204, N = 2.5, form = k => { let d = ''; for (let i = 0; i <= 120; i++) { const t = i / 120 * 2 * Math.PI, co = Math.cos(t), si = Math.sin(t), wob = 1 + (k - 1) * .16 * Math.cos(t * 6 + 1.57) * (k > 1 ? 1 : 0), x = 153 * k * wob * Math.sign(co) * Math.abs(co) ** (2 / N), y = 168 * k * wob * Math.sign(si) * Math.abs(si) ** (2 / N); d += (i ? 'L' : 'M') + n1(X + x) + ' ' + n1(Y + y); } return d + 'Z'; };
    const cols = [B, A, C3, A]; for (let i = 14; i >= 1; i--) a += sp(form(1 + i * .085), cols[i % 4]);
    a += sp(form(1.035), D) + sp(form(1), B);
    const e = x => 162 * (1 - Math.abs((x - X) / 153) ** N) ** (1 / N), top = x => Y - e(x), bot = x => Y + e(x), mid = x => Y + 26 * Math.sin((x - X) / 153 * Math.PI) * 1; const g = 3;
    a += letters(0, 42, 318, top, x => mid(x) - g, A, B) + letters(1, 42, 318, x => mid(x) + g, bot, A, B);
    a += sp(`M0 408C60 384 120 432 180 408S300 384 360 408V480H0Z`, D); tx('sub', zh ? c.sub : c.sub.map(s => s.toUpperCase()), 180, 423, 'c', C3, 700); tx('info', c.info, 180, 444, 'c', G.mix(C3, '#FFFFFF', .7), 400); }
  else {   /* a sun in rings above; the words ride two swells across the whole sheet; more swells carry the facts */
    const E = zh ? 84 : 108, wave = (y, amp, ph) => x => y + amp * Math.sin(x / 360 * 2 * Math.PI + ph), path = (f, close) => { let d = ''; for (let x = 0; x <= 360; x += 6) d += (x ? 'L' : 'M') + x + ' ' + n1(f(x)); return d + close; };
    const cols = [A, C3, B, D]; for (let i = 15; i >= 0; i--) a += sc(180, E, 18 + i * 17, i === 0 ? D : cols[(i + 3) % 4]);
    a += sg(sp('M-90 0C-54 -42 54 -42 90 0C54 42 -54 42 -90 0Z', C3, `stroke="${D}" stroke-width="5"`) + sc(0, 0, 30, B, `stroke="${D}" stroke-width="3"`) + Array.from({ length: 24 }, (_, i) => sl(`M${pol(0, 0, 17, i * 15)}L${pol(0, 0, 27, i * 15)}`, D, 1.5)).join('') + sc(0, 0, 15, D) + sc(6, -6, 4.5, C3), `transform="translate(180 ${E})"`);
    const w0 = wave(zh ? 138 : 168, 18, .3), w1 = wave(zh ? 264 : 276, 21, .9), w2 = wave(384, 15, 1.7);
    a += sp(path(w0, 'V480H0Z'), D) + sp(path(x => w0(x) + 5, 'V480H0Z'), A) + sp(path(w1, 'V480H0Z'), B);
    a += letters(0, 6, 354, x => w0(x) + 11, x => w1(x) - 4, B, A) + letters(1, 6, 354, x => w1(x) + 5, x => w2(x) - 7, A, B);
    [[0, C3], [9, A], [18, B], [27, D]].forEach(([d, col]) => { a += sp(path(x => w2(x) + d, 'V480H0Z'), col); });
    tx('sub', zh ? c.sub : c.sub.map(s => s.toUpperCase()), 30, 429, 'l', C3, 700); tx('info', c.info, 30, 447, 'l', G.mix(C3, '#FFFFFF', .7), 400); }
  return { bg: D, els: [{ id: 'art', type: 'rect', x: 0, y: 0, w: 360, h: 480, color: A, art: sg(a, 'clip-path="url(#psc)"') + '<defs><clipPath id="psc"><rect width="360" height="480"/></clipPath></defs>' }, ...els] }; };

/* New Wave and postmodern: the Swiss grid taken apart. Planes slip over each other, letters climb stairs, spacing and weight change inside a word, pattern and pastel sit beside black. */
ERA.postmod = (c, R, lang, v) => { const [g0, p1, p2, hot] = pick(R, [[okc(.9, .05, 12), okc(.85, .09, 185), okc(.92, .13, 100), okc(.56, .2, 262)], [okc(.91, .055, 180), okc(.83, .1, 8), okc(.92, .13, 100), okc(.55, .2, 300)], [okc(.9, .05, 300), okc(.88, .11, 160), okc(.84, .13, 55), okc(.58, .22, 15)]]), blk = okc(.18, .01, 300), white = okc(.985, .004, 90), zh = lang === 1, els = [];
  const T = c.title[lang].split('\n'); let a = '<defs><clipPath id="pmc"><rect width="360" height="480"/></clipPath></defs>', b = '';
  const squig = (x, y, w, h, col) => { const r = G.rng(9); let s = ''; for (let j = 0; j * 15 < h; j++) for (let i = 0; i * 17 < w; i++) { const X = x + i * 17 + (j % 2) * 8 + r() * 4, Y = y + j * 15 + r() * 4, q = Math.floor(r() * 180); s += `<path d="M-5 1C-4 -5 0 -4 0 0S4 5 5 -1" transform="translate(${n1(X)} ${n1(Y)}) rotate(${q})"/>`; } return sg(s, `fill="none" stroke="${col}" stroke-width="2.4" stroke-linecap="round"`); };
  const dots = (x, y, cols, rows, step, col, f) => { let s = ''; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const r = f(i / (cols - 1), j / (rows - 1)) * step * .62; if (r > .4) s += `<circle cx="${n1(x + (i + (j % 2 ? .5 : 0)) * step)}" cy="${n1(y + j * step * .87)}" r="${n1(r)}"/>`; } return sg(s, `fill="${col}"`); };
  const check = (x, y, n, m, s, col) => { let d = ''; for (let j = 0; j < m; j++) for (let i = j % 2; i < n; i += 2) d += `M${x + i * s} ${y + j * s}h${s}v${s}h${-s}Z`; return sp(d, col); };
  if (v === 0) {   /* the staircase: the first word climbs it, the second is cut into it */
    const W1 = [...(zh ? T.join('') : T[0].toUpperCase())], N = W1.length, sw = 336 / N, y0 = 330, sh = 150 / (N - 1), sz = zh ? 80 : Math.min(90, Math.round(sw * 1.16)), X = i => (i ? 24 + i * sw : 0), step = `M0 480V${y0}` + W1.map((_, i) => `H${n1(X(i + 1))}` + (i < N - 1 ? `V${n1(y0 - (i + 1) * sh)}` : '')).join('') + 'V480Z';
    let grid = ''; for (let i = 0; i <= 12; i++) grid += `M${i * 24} 0V288M0 ${i * 24}H288`; b += sg(sp('M0 0H288V276L270 288L252 279L228 291L204 277L180 288L150 280L120 290L96 278L66 288L42 280L18 290L0 282Z', p1) + sl(grid, white, 1), 'transform="translate(84 -30) rotate(12)"');
    b += dots(6, 66, 15, 22, 9, hot, (u, w) => Math.max(0, .95 - u * .8 - w * .55)) + sg(sp('M0 0H150L0 150Z', p2), 'transform="translate(210 30) rotate(12)"');
    b += sp(step, blk); W1.forEach((ch, i) => { const y = y0 - i * sh, two = zh && i > 1; b += sr(X(i), y - 9, X(i + 1) - X(i), 3, blk) + st(24 + (i + .5) * sw, y - (zh ? 22 : 15), sz, ch, i === (zh ? 1 : 2) ? hot : blk, { f: zh ? 'hei' : i % 2 ? 'trans' : 'grot', w: zh ? (i % 2 ? 300 : 900) : i % 2 ? 400 : 900, a: 'middle', x: zh && i % 2 === 0 ? `stroke="${blk}" stroke-width="2"` : '' }); });
    /* the foot of the stairs: the second word, or in Chinese the two days, spaced until it fills the measure */
    const W2 = zh ? [...(c.n[0] + ' ' + c.n[1])] : [...T[1].toUpperCase()], q = 90, wid = W2.map((ch, i) => (ch === ' ' ? .4 : /\d/.test(ch) ? .54 : capW(ch, i % 2 ? .98 : .96)) * q), gap = Math.min(24, (300 - wid.reduce((p, z) => p + z, 0)) / (W2.length - 1)); let x = 30;
    W2.forEach((ch, i) => { const cut = zh ? i <= String(c.n[0]).length : i % 2; b += st(x + wid[i] / 2, 432, q, ch, (zh ? cut : i === 1) ? p2 : white, { f: cut ? 'grot' : 'trans', w: cut ? 900 : 400, a: 'middle' }); x += wid[i] + gap; });
    b += check(294, 456, 6, 2, 12, p1) + sr(24, 24, 18 + c.sub[lang].length * (zh ? 13.2 : 7), 24, white);
    els.push(tel('sub', c.sub, 30, 27, 12, { c: blk, w: 700, track: zh ? .1 : .04 }), tel('info', c.info, 30, 450, 12, { c: white, track: zh ? .06 : .02 })); }
  else {   /* loose blocks: every letter has its own tile, stacked a little out of line like toy bricks */
    b += sg(sr(0, 0, 162, 276, p1) + squig(8, 8, 160, 268, blk), 'transform="translate(198 0)"') + sp('M0 480V300A180 180 0 0 1 180 480Z', p2) + sg(Array.from({ length: 9 }, (_, i) => sr(0, i * 14, 120, 7, blk)).join(''), 'transform="translate(270 354)"');
    const W = [[...T[0]], [...T[1]]], tk = { k: [blk, white], w: [white, blk], h: [hot, white], y: [p2, blk] }, tiles = [[...'kwhywk'], [...(zh ? 'yh' : 'ykwhy')]], dy = [0, -12, 6, -6, 12, 0], rot = [0, -6, 0, 5, 0, -4];
    W.forEach((w, r) => { const n = w.length, s = zh ? 114 : Math.min(72, Math.floor(300 / n)), X = r ? 330 - n * s : 30, Y = r ? (zh ? 270 : 276) : (zh ? 150 : 192); w.forEach((ch, i) => { const [bg, fg] = tk[tiles[r][i]], k = (i + r * 2) % 6, h = zh ? 114 : 84, ser = (i + r) % 2; b += sg(sr(5, 5, s, h, blk) + sr(0, 0, s, h, bg, `stroke="${blk}" stroke-width="2.5"`) + st(s / 2, zh ? 90 : 64, zh ? 90 : ch.length && s < 56 ? 60 : 66, zh ? ch : ch, fg, { f: zh ? (ser ? 'song' : 'hei') : ser ? 'trans' : 'grot', w: ser ? (zh ? 900 : 700) : 900, a: 'middle' }), `transform="translate(${X + i * s} ${Y + dy[k]}) rotate(${rot[k]} ${s / 2} ${h / 2})"`); }); });
    b += sl('M30 126l18 -18l18 18l18 -18l18 18l18 -18l18 18', hot, 6, 'stroke-linejoin="miter"') + sc(282, 126, 30, p2, `stroke="${blk}" stroke-width="2.5"`) + sp('M30 450L78 450L54 408Z', hot, `stroke="${blk}" stroke-width="2.5"`);
    els.push(tel('sub', c.sub2, 30, 30, 18, { c: blk, w: 700, lead: 4 / 3 }), tel('info', two(c.info), 238, 408, 12, { c: blk, w: 700 })); b += sr(228, 402, 120, 48, white, `stroke="${blk}" stroke-width="2.5"`); }
  return { bg: g0, els: [{ id: 'art', type: 'rect', x: 0, y: 0, w: 360, h: 480, color: hot, art: a + sg(b, 'clip-path="url(#pmc)"') }, ...els] }; };

/* flat pictures for a screen, drawn about (0, 0) in a box of 120: one for each show. w white, d dark, m the accent, y warm */
const FLAT = [
  (w, d, m, y) => sr(-4, 0, 8, 58, d) + sp('M0 56C-34 56 -44 40 -46 22C-22 22 -2 32 0 56Z', d) + sp('M0 56C34 56 44 40 46 22C22 22 2 32 0 56Z', d) + [0, 1, 2, 3, 4].map(k => { const [x, y0] = pol(0, -20, 21, -90 + k * 72); return sc(x, y0, 17, m); }).join('') + sc(0, -20, 12, y),
  (w, d, m, y) => sp('M-24 -44L44 -56V-34L-24 -22Z', d) + sr(-24, -44, 9, 78, d) + sr(35, -56, 9, 78, d) + `<ellipse cx="-33" cy="36" rx="19" ry="15" fill="${m}" transform="rotate(-14 -33 36)"/><ellipse cx="26" cy="24" rx="19" ry="15" fill="${y}" transform="rotate(-14 26 24)"/>`,
  (w, d, m, y) => sr(-54, -6, 36, 56, m, 'rx="3"') + sr(-18, -46, 38, 96, d, 'rx="3"') + sr(20, -22, 34, 72, y, 'rx="3"') + [-34, -20, -6, 8, 22].map(q => sr(-9, q, 7, 7, w) + sr(4, q, 7, 7, w)).join('') + [6, 20].map(q => sr(-46, q, 7, 7, w) + sr(-33, q, 7, 7, w)).join('') + [-10, 4, 18].map(q => sr(28, q, 18, 5, w)).join(''),
  (w, d, m, y) => sr(-54, -14, 76, 56, d, 'rx="10"') + sp('M26 6L54 -10V38L26 22Z', m, `stroke="${m}" stroke-width="4" stroke-linejoin="round"`) + sc(-34, -34, 20, m) + sc(4, -34, 20, y) + sc(-34, -34, 7, w) + sc(4, -34, 7, w) + sr(-42, -2, 30, 12, w, 'rx="6"') ];
/* The digital age: a screen, not a sheet. Flat colour, round corners, the system sans, things to press, one clear order from picture to button. */
ERA.flat = (c, R, lang, v) => { const [main, warm, tint] = pick(R, [[okc(.52, .22, 272), okc(.82, .15, 80), okc(.95, .025, 272)], [okc(.6, .13, 185), okc(.8, .15, 65), okc(.955, .025, 185)], [okc(.62, .2, 18), okc(.84, .14, 85), okc(.955, .02, 18)]]), white = '#FFFFFF', ink = okc(.25, .035, 268), soft = okc(.52, .025, 268), zh = lang === 1, i = SHOWS.findIndex(s => s.title[0] === c.title[0]), one = c.title.map((s, k) => s.replace('\n', k ? '' : ' ')), els = []; let a = '';
  const day = c.info.map((s, k) => s.split(' · ')[0]), place = c.info.map(s => s.split(' · ')[1]), dark = G.mix(main, ink, .72);
  if (v === 0) {   /* the page of an event in an app */
    a += sr(0, 0, 360, 212, main) + sc(180, 108, 138, G.mix(main, white, .1)) + sc(180, 108, 96, G.mix(main, white, .2)) + sg(FLAT[i](white, dark, G.mix(main, white, .45), warm), 'transform="translate(180 111) scale(1.2)"');
    a += sc(42, 42, 18, white) + sl('M45 35L38 42L45 49', ink, 2.5, 'stroke-linecap="round" stroke-linejoin="round"') + sc(318, 42, 18, white) + sp('M318 50.5C312 46 309 43.4 309 39.6A4.6 4.6 0 0 1 318 38A4.6 4.6 0 0 1 327 39.6C327 43.4 324 46 318 50.5Z', main);
    a += `<path d="M0 480V206A24 24 0 0 1 24 182H336A24 24 0 0 1 360 206V480Z" fill="${white}"/>`;
    const n = Math.min(6, c.n[1] - c.n[0] + 1), wk = ['MTWTFSS', '一二三四五六日']; for (let k = 0; k < n; k++) { const x = 30 + k * 52, on = k === 0; a += sr(x, 294, 40, 54, on ? main : tint, 'rx="12"') + st(x + 20, 312, 9, wk[lang][(k + 2) % 7], on ? white : soft, { a: 'middle', w: 500 }) + st(x + 20, 335, 18, String(c.n[0] + k), on ? white : ink, { a: 'middle', w: 700 }); }
    a += sr(30, 402, 300, 48, main, 'rx="24"') + sg(sp('M0 8C-5.5 1.5 -7 -.8 -7 -4A7 7 0 0 1 7 -4C7 -.8 5.5 1.5 0 8Z', main) + sc(0, -4, 2.6, white), 'transform="translate(37 377)"');
    els.push(tel('title', one, zh ? 29 : 28, 204, 40, { c: ink, w: 700, lead: 1.05, track: zh ? 0 : -.02 }), tel('sub', c.sub, 30, 252, 18, { c: soft, lead: 4 / 3 }), tel('info', [day[0] + ', ' + place[0], day[1] + '，' + place[1]], 52, 366, 12, { c: ink, w: 500 }), tel('go', ['Get a ticket', '预约门票'], 180, 414, 18, { c: white, w: 700, a: 'c', lead: 4 / 3 })); }
  else {   /* an icon with a long shadow: the poster of the years when screens went flat */
    const x = 114, y = 198, s = 216, r = 48, sh = G.mix(main, ink, .24), q = r * .293; a += sp(`M${x + q} ${y + s - q}L${x + s - q} ${y + q}L${x + s - q + 400} ${y + q + 400}H${x + q + 400}Z`, sh) + sr(x, y, s, s, white, `rx="${r}"`) + sg(FLAT[i](tint, dark, main, warm), `transform="translate(${x + s / 2} ${y + s / 2 + 3}) scale(1.36)"`);
    els.push(tel('title', zh ? c.title : c.title, zh ? 28 : 27, zh ? 24 : 27, 60, { c: white, w: zh ? 400 : 300, lead: zh ? 16 / 15 : 1, track: zh ? 0 : -.02 }), tel('sub', c.sub, 30, zh ? 162 : 156, 18, { c: white, lead: 4 / 3 }), tel('info', two(c.info), 30, 414, 12, { c: white, w: 500 })); }
  return { bg: v ? main : white, els: [{ id: 'art', type: 'rect', x: 0, y: 0, w: 360, h: 480, color: main, art: sg(a, 'clip-path="url(#flc)"') + '<defs><clipPath id="flc"><rect width="360" height="480"/></clipPath></defs>' }, ...els] }; };

/* o (optional) fixes what chance would choose: { show: 0 to 3, v: 0 or 1 (the layout) } */
G.style = (era, R, lang, o = {}) => { let c = pick(R, SHOWS), v = Math.floor(R() * 1000) % 2; if (o.show != null) c = SHOWS[o.show]; if (o.v != null) v = o.v; const d = ERA[era]({ ...c, sub: c.sub.map(s => s.replace('|', '')), sub2: c.sub.map(s => s.replace(/ ?\|/, '\n')) }, R, lang, v); return { w: 360, h: 480, bg: d.bg, els: d.els }; };

/* ---------- finding the element that left the grid ---------- */
G.spotTask = R => { const g = { m: 20, cols: 4, gut: 10, rows: 3 }, W = 320, H = 240, q = G.grid({ w: W, h: H, grid: g }), items = [], used = new Set();
  for (let t = 0; t < 60 && items.length < 7; t++) { const c = Math.floor(R() * 4), r = Math.floor(R() * 3), span = c < 3 && R() < .35 ? 2 : 1, key = [c, r] + '', key2 = [c + 1, r] + ''; if (used.has(key) || span === 2 && used.has(key2)) continue; used.add(key); if (span === 2) used.add(key2); items.push({ x: q.xs[c], y: q.ys[r], w: q.cw * span + g.gut * (span - 1), h: Math.round(q.rh * (.4 + R() * .6)) }); }
  const odd = Math.floor(R() * items.length), d = (R() < .5 ? -1 : 1) * (5 + Math.round(R() * 3)); if (R() < .6) items[odd].x += d; else items[odd].y += d; return { kind: 'spot', grid: g, w: W, h: H, items, odd, by: Math.abs(d) }; };

/* ---------- the colour wheel ---------- the angles that define each scheme, measured from the base hue */
G.SCHEMES = { comp: [180], split: [150, 210], triad: [120, 240], analog: [-30, 30], square: [90, 180, 270] };
G.wheelTask = R => { const scheme = pick(R, Object.keys(G.SCHEMES)), base = Math.round(R() * 359); for (;;) { const t = { scheme, base, hands: G.SCHEMES[scheme].map(() => Math.round(R() * 359)) }; if (G.wheelScore(G.wheelError(t)) === 0) return t; } };
const perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
/* the largest miss in degrees, after pairing each handle with its nearest target */
G.wheelError = t => { const want = G.SCHEMES[t.scheme].map(a => (t.base + a + 360) % 360); return Math.min(...perms(t.hands).map(p => Math.max(...p.map((h, i) => G.hueGap(h, want[i]))))); };
G.wheelScore = e => e <= 6 ? 3 : e <= 12 ? 2 : e <= 20 ? 1 : 0;

/* ---------- colour matching ---------- level 0 changes hue only, 1 hue and lightness, 2 all three */
G.hueTask = (R, level) => { const far = (a, b, m, lim) => { for (let g = 0; g < 50; g++) { const v = Math.round(a + R() * (b - a)); if (Math.abs(v - m) >= lim) return v; } return a; }, col = v => G.hsl(v[0], v[1] / 100, v[2] / 100);
  for (;;) { const t = [Math.round(R() * 359), Math.round(45 + R() * 45), Math.round(32 + R() * 40)], s = t.slice(); s[0] = (t[0] + 60 + Math.round(R() * 240)) % 360; if (level >= 1) s[2] = far(20, 82, t[2], 15); if (level >= 2) s[1] = far(15, 95, t[1], 20); if (G.dE(col(t), col(s)) > 14) return { target: t, start: s, level }; } };
G.hueScore = d => d <= 3 ? 3 : d <= 6 ? 2 : d <= 11 ? 1 : 0;

/* ---------- judging by eye ---------- error in units of the page, 0 = perfect */
/* a task never starts out already solved */
G.eyeTask = (R, kind) => { for (;;) { const t = eyeMake(R, kind); if (kind === 'spot' || G.eyeScore(G.eyeError(t)) === 0) return t; } };
const eyeMake = (R, kind) => { const off = () => (R() < .5 ? -1 : 1) * (5 + Math.round(R() * 11));
  if (kind === 'align') { const x0 = 40 + Math.round(R() * 30), n = 5, k = 1 + Math.floor(R() * (n - 2)); return { kind, items: Array.from({ length: n }, (_, i) => ({ x: x0 + (i === k ? off() : 0), y: 28 + i * 34, w: 70 + Math.round(R() * 110), h: 18, drag: i === k ? 'x' : '' })) }; }
  if (kind === 'spot') return G.spotTask(R);
  if (kind === 'gaps') { const h = 26, top = 24, bot = 196, g = (bot - top - h) / 3; return { kind, items: [0, 1, 2, 3].map(i => ({ x: 70, y: Math.round(top + i * g + (i === 1 || i === 2 ? (R() < .5 ? -1 : 1) * (5 + Math.round(R() * 5)) : 0)), w: 180, h, drag: i === 1 || i === 2 ? 'y' : '' })) }; }
  /* centre: a dot in a frame. optical: a triangle, whose balance point is not the middle of its box */
  const fw = kind === 'optical' ? 170 : 200, fh = kind === 'optical' ? 170 : 160, fx = (320 - fw) / 2, fy = (240 - fh) / 2, w = kind === 'optical' ? 66 : 44, h = kind === 'optical' ? 72 : 44; return { kind, frame: { x: fx, y: fy, w: fw, h: fh, round: kind === 'optical' }, items: [{ x: Math.round(fx + (fw - w) / 2 + off() * 1.6), y: Math.round(fy + (fh - h) / 2 + off()), w, h, drag: 'xy', shape: kind === 'optical' ? 'tri' : 'dot' }] }; };
G.eyeError = t => { const I = t.items;
  if (t.kind === 'align') { const x = I.map(i => i.x); return Math.max(...x) - Math.min(...x); }
  if (t.kind === 'gaps') { const g = [1, 2, 3].map(i => I[i].y - I[i - 1].y - I[i - 1].h), m = (g[0] + g[1] + g[2]) / 3; return Math.max(...g.map(v => Math.abs(v - m))); }
  const i = I[0], f = t.frame, cx = t.kind === 'optical' ? i.x + i.w / 3 : i.x + i.w / 2, cy = i.y + i.h / 2; return Math.hypot(cx - (f.x + f.w / 2), cy - (f.y + f.h / 2)); };
G.eyeScore = e => e <= 1 ? 3 : e <= 2.5 ? 2 : e <= 5 ? 1 : 0;

/* ---------- kerning ----------
   Each letter gives, for every row of pixels, the white between its box and its ink on the left (L) and right (R).
   The spacing is "even" when the white area between every pair of letters is the same. Wide-open rows are capped,
   so the space under a T or beside an L does not swallow everything. Returns the gaps that add up to `total`. */
G.kernArea = (a, b, s, cap) => { let sum = 0; const n = a.R.length; for (let i = 0; i < n; i++) sum += Math.max(0, Math.min(cap, (a.R[i] == null ? cap : a.R[i]) + (b.L[i] == null ? cap : b.L[i]) + s)); return sum / n; };
G.kernSolve = (P, total, cap) => { const gap = (i, A) => { let lo = -cap, hi = cap * 2; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; G.kernArea(P[i], P[i + 1], m, cap) < A ? lo = m : hi = m; } return (lo + hi) / 2; };
  let lo = 0, hi = cap * .98; for (let k = 0; k < 40; k++) { const A = (lo + hi) / 2; let s = 0; for (let i = 0; i < P.length - 1; i++) s += gap(i, A); s < total ? lo = A : hi = A; }
  const A = (lo + hi) / 2; return P.slice(0, -1).map((_, i) => gap(i, A)); };
G.kernScore = e => e <= 1.2 ? 3 : e <= 2.5 ? 2 : e <= 4.5 ? 1 : 0;   /* e = average miss, in % of the letter size */

/* ---------- typesetting by eye ---------- */
G.setScore = tries => tries <= 1 ? 3 : tries === 2 ? 2 : 1;

/* ---------- points and ranks ---------- */
G.RANK = [[0, 'Intern', '实习生'], [150, 'Junior designer', '初级设计师'], [400, 'Designer', '设计师'], [800, 'Senior designer', '高级设计师'], [1300, 'Art director', '艺术指导'], [2000, 'Creative director', '创意总监']];
G.rank = xp => { let i = 0; while (i + 1 < G.RANK.length && xp >= G.RANK[i + 1][0]) i++; const a = G.RANK[i][0], b = i + 1 < G.RANK.length ? G.RANK[i + 1][0] : null; return { i, n: G.RANK[i].slice(1), to: b, part: b == null ? 1 : (xp - a) / (b - a) }; };
G.stars = (right, of) => right >= of ? 3 : right >= of * .8 ? 2 : right >= of * .6 ? 1 : 0;

/* ---------- rule toys ---------- one page and one slider for each check. The same toys are the "tune it by eye" drill. */
const flow = (lang, W, H, bg, y0, rows) => { const els = []; let y = y0; for (const [gap, e] of rows) { y += gap; const el = { role: e.id === 'title' ? 'title' : 'meta', align: 'l', lead: 1.3, track: 0, font: 'sans', weight: 400, ...e, y: e.y != null ? e.y : Math.round(y * 10) / 10 }; els.push(el); if (e.y == null) y += G.measure(el, lang).h; } return { w: W, h: H, bg, els }; };
/* the page every toy starts from: it passes all thirteen checks. P is the one choice a toy changes. */
const TOYTH = { id: 'toy', bg: G.oklch(.975, .006, 90), ink: G.oklch(.21, .012, 60), acc: G.oklch(.53, .2, 32), many: MANY };
const toyPage = (lang, P = {}) => { const th = { ...TOYTH, ...(P.bg ? { bg: P.bg } : {}), ...(P.ink ? { ink: P.ink } : {}), ...(P.acc ? { acc: P.acc } : {}) }, B = posterBase(lang, th, 'flow');
  return G.poster(lang, EVENTS[0], { ...B, x: P.x || 30, top: P.y0 || 30, pad: P.pad || 30, size: { ...B.size, title: 60, ...P.size }, font: { ...B.font, ...P.font }, color: { ...P.color }, gap: { ...B.gap, ...P.gap }, dx: { info: P.dx || 0 }, kick: P.kick, fix: P.fix }); };
const toyText = (lang, P = {}) => G.textPage(lang, ARTICLES[0], TOYTH, { W: P.W, w: P.w || 360, size: { title: 32, by: 11, body: P.size || 14 }, lead: P.lead || 11 / 7, track: { title: 0, by: lang ? 0 : .08, body: 0 }, font: 'serif', bare: P.W > 480 });
/* the grid toy: four columns and six rows. A field over two columns and three rows holds a paper disc that touches three of its sides; the slider carries the words off their lines. */
const toyGrid = (lang, v) => { const c = EVENTS[0], { bg, ink, acc } = TOYTH, g = { m: 30, cols: 4, gut: 12, rows: 6 }, tx = (id, t, x, weight) => ({ id, role: 'meta', group: id, t, x: x + v, y: 390 + v, size: 12, weight, font: 'sans', color: ink, align: 'l', lead: 1.5, track: 0 });
  return { w: 360, h: 480, bg, grid: g, els: [{ id: 'block', type: 'rect', x: 186, y: 30, w: 144, h: 204, color: acc }, { id: 'disc', type: 'rect', x: 186, y: 90, w: 144, h: 144, r: 999, color: bg }, { id: 'bar', type: 'rect', x: 30, y: 30, w: 66, h: 6, color: ink },
    { id: 'title', role: 'title', group: 'head', t: c.title, x: 30 + v, y: 246 + v, size: 60, weight: 700, font: 'sans', color: ink, align: 'l', lead: lang ? 16 / 15 : 1, track: lang ? 0 : -.02 }, tx('sub', [c.sub[0].replace(' and ', '\nand '), c.sub[1].replace('与', '\n与')], 30, 700), tx('date', [c.date[0].replace(', ', '\n'), c.date[1].replace('周六 ', '周六\n')], 186, 400)] }; };
const HUES5 = ['#B3261E', '#1D4ED8', '#166534', '#7E22CE', '#0E7490'];
/* [lowest, highest, step, where it starts (wrong), one good value, the page for a value]. A pair [en, zh] where the languages differ. */
G.TOYS = {
  hier: [16, 72, 2, 20, 60, (v, l) => toyPage(l, { size: { title: v } })],
  levels: [2, 6, 1, 6, 3, (v, l) => toyPage(l, { size: { sub: v >= 3 ? 18 : 12, date: v >= 4 ? 14 : 12, foot: v >= 5 ? 10 : 12, price: v >= 6 ? 16 : 12 } })],
  edges: [0, 40, 1, 7, 0, (v, l) => toyPage(l, { dx: v })],
  margin: [4, 60, 2, 10, 30, (v, l) => toyPage(l, { x: v, y0: v, pad: v })],
  prox: [2, 40, 1, 28, 6, (v, l) => toyPage(l, { gap: { head: v, info: v } })],
  fonts: [1, 5, 1, 4, 2, (v, l) => toyPage(l, { font: { title: v >= 2 ? 'serif' : 'sans', info: v >= 3 ? 'mono' : 'sans', foot: v >= 4 ? 'script' : 'sans', sub: v >= 5 ? 'slab' : 'sans' } })],
  track: [-.04, .4, .02, [0, .2], [.1, 0], (v, l) => toyPage(l, { kick: v })],
  measure: [140, 500, 10, 150, 340, (v, l) => toyText(l, { W: 600, w: v, size: 13 })],
  lead: [.9, 2.4, .05, 1.05, 1.5, (v, l) => toyText(l, { lead: v })],
  contrast: [0, 100, 2, 32, 88, (v, l) => { const c = G.hsl(225, .12, v / 100); return toyPage(l, { bg: '#14161F', acc: '#F2B632', ink: c }); }],
  colors: [1, 5, 1, 5, 2, (v, l) => toyPage(l, { color: { title: HUES5[0], ...(v >= 2 ? { sub: HUES5[1] } : {}), ...(v >= 3 ? { date: HUES5[2] } : {}), ...(v >= 4 ? { foot: HUES5[3] } : {}), ...(v >= 5 ? { price: HUES5[4] } : {}) } })],
  overlap: [48, 110, 2, 84, 60, (v, l) => { const base = toyPage(l), fix = {}; for (const e of base.els) fix[e.id] = e.y; return toyPage(l, { size: { title: v }, fix }); }],
  grid: [0, 24, 1, 9, 0, (v, l) => toyGrid(l, v)]
};
G.toy = (rule, lang) => { const [min, max, step, start, good, make] = G.TOYS[rule], at = x => Array.isArray(x) ? x[lang] : x, n = Math.round((max - min) / step); return { rule, min, max, step, n, start: at(start), good: at(good), make: v => make(Math.round(v * 100) / 100, lang), val: i => Math.round((min + i * step) * 100) / 100 }; };
/* for every stop of the slider: does the page pass this toy's check there? (estimated, without a browser) */
G.toyBand = (rule, lang) => { const t = G.toy(rule, lang); return Array.from({ length: t.n + 1 }, (_, i) => { const d = t.make(t.val(i)); return G.critic(d, G.boxes(d, lang), lang)[rule].ok; }); };
/* how far a check is from passing, 0 to 1, for the bars in the studio */
G.meter = (id, r) => { if (r.na || r.ok) return 1; const v = r.v, c = x => Math.max(.06, Math.min(.94, x)); return c(id === 'hier' ? (v[1] > 1 ? .5 : v[0] / G.STD.hier) : id === 'margin' ? v[0] / v[1] : id === 'prox' ? G.STD.prox * v[1] / (v[0] || 1) : id === 'contrast' ? v[0] / v[1] : id === 'levels' ? G.STD.sizes / Math.max(v[0], G.STD.sizes + 1) : id === 'fonts' ? G.STD.fonts / v[0] : id === 'colors' ? G.STD.hues / v[0] : id === 'measure' ? (v[0] < v[1] ? v[0] / v[1] : v[2] / v[0]) : id === 'lead' ? (v[0] < v[1] ? v[0] / v[1] : v[2] / v[0]) : .4); };

/* ---------- "click what is wrong" ---------- a page with one flaw whose culprits are some, not all, of its texts */
G.find = (R, lang, pool) => { for (let g = 0; g < 200; g++) { const q = G.ab(R, lang, pool), r = G.critic(q.bad, G.boxes(q.bad, lang), lang)[q.rule], n = q.bad.els.filter(e => e.type !== 'rect').length; if (r.els.length && r.els.length < n) return { ...q, els: r.els }; } return null; };
G.FINDABLE = ['weakHier', 'nearSizes', 'misalign', 'lowContrast', 'stretch', 'capsTight', 'longLine', 'shortLine', 'tightLead', 'looseLead'];

/* ---------- "make it Swiss" ---------- one poster, six switches. Every element keeps its name, so the page can glide from one state to the next. */
G.SWISS = ['type', 'left', 'scale', 'colour', 'space', 'grid'];
/* on: what is switched on. With everything on: one grotesque in 90 and 12 (steps of the page scale), a left edge, one red, and every block on a grid of four columns and six rows.
   The four shapes (b1, b2, b3, orn) are an ornament in the old poster and a measured progression, each bar twice as tall as the last, in the new one. */
G.swissify = (on, lang) => { const c = SHOWS[0], W = 360, H = 480, zh = lang === 1, left = on.left, g = on.grid, x = left ? (g ? 30 : 23) : W / 2, sz = on.scale ? [90, 12, 12] : [40, 27, 18], f = on.type ? ['sans', 'sans', 'sans'] : ['script', 'serif', 'slab'];
  const col = on.colour ? { bg: okc(.965, .006, 90), t: okc(.19, .008, 60), s: okc(.19, .008, 60), i: okc(.19, .008, 60), acc: okc(.56, .22, 29), b: okc(.19, .008, 60) } : { bg: okc(.93, .05, 90), t: okc(.42, .15, 348), s: okc(.43, .1, 155), i: okc(.42, .14, 262), acc: okc(.7, .13, 70), b: okc(.55, .13, 30) };
  const mk = (id, t, x, y, k, color, w) => { const size = sz[k]; return { id, role: id === 'title' ? 'title' : 'meta', group: id, t, x, y, size, weight: k === 0 ? 700 : k === 1 && on.scale ? 700 : 400, font: f[k], color, align: left ? 'l' : 'c', lead: size >= 24 ? (zh ? 16 / 15 : 1) : 1.5, track: on.type && !zh && size >= 40 ? -.02 : 0, ...(w ? { w } : {}) }; };
  const hang = off => off.map(([dx, dy], i) => ({ id: ['b1', 'b2', 'b3', 'orn'][i], type: 'rect', x: 30 + i * 78 + (g ? 0 : dx), y: 30 + (g ? 0 : dy), w: 66, h: [16.5, 33, 66, 132][i], color: i === 3 ? col.acc : col.b, r: 0 }));
  const orn = on.scale ? 60 : 90, els = [{ id: 'frame', type: 'rect', x: 14, y: 14, w: 332, h: 452, color: on.space ? col.bg : col.acc, line: 2 },
    ...(on.space ? hang([[-7, 7], [5, -9], [-6, 12], [8, 5]]) : [['b1', 114, orn + 12, 12, col.b], ['b2', 234, orn + 12, 12, col.b], ['b3', 144, orn - 18, 72, col.b], ['orn', 153, orn - 9, 54, col.acc]].map(([id, x, y, d, color]) => ({ id, type: 'rect', x, y, w: d, h: d, color, r: 999 })))];
  const h = e => Math.round(G.measure(e, lang).h), y0 = on.space ? (g ? 174 : 183) : on.scale ? 126 : 192, title = mk('title', c.title, x, y0, 0, col.t), foot = on.space ? (g ? 390 : 381) : y0 + h(title) + 18, sub = mk('sub', c.sub.map(s => s.replace('|', '')), x, foot, 1, col.s, on.space && left && on.scale ? 144 : 0);
  if (on.space && !on.scale) sub.y = title.y + h(title) + 18;
  const side = on.space && left && on.scale;   /* the facts stand in the third column when they are small enough to */
  const info = side ? mk('info', c.info.map(s => s.replace(' · ', '\n')), g ? 186 : 199, foot + (g ? 0 : 6), 2, col.i, 144) : mk('info', c.info, x, sub.y + h(sub) + (on.scale ? 6 : 12), 2, col.i);
  if (on.space && !on.scale && g) info.y = 390;
  return { w: W, h: H, bg: col.bg, ...(g ? { grid: { m: 30, cols: 4, gut: 12, rows: 6 } } : {}), els: [...els, title, sub, info] }; };

/* ---------- small things the screens share ---------- */
G.day = d => { const t = d || new Date(); return t.getFullYear() * 10000 + (t.getMonth() + 1) * 100 + t.getDate(); };
G.nextDay = n => { const d = new Date(Math.floor(n / 10000), Math.floor(n / 100) % 100 - 1, n % 100 + 1); return G.day(d); };
/* five mixed exercises for one date */
G.daily = (day, lang) => { const R = G.rng(day * 7 + 3), rules = ['hier', 'margin', 'prox', 'contrast', 'lead', 'edges', 'measure']; return [{ k: 'find', pool: G.FINDABLE }, { k: 'quiz', kind: pick(R, ['aa', 'same', 'scheme', 'font', 'era']) }, { k: 'tune', rule: pick(R, rules) }, { k: 'eye', task: pick(R, ['align', 'gaps', 'centre', 'optical', 'spot']) }, { k: 'ab', pool: null }]; };

root.GD = G; if (typeof module !== 'undefined') module.exports = G;
})(globalThis);
