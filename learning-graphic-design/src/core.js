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
G.FONTS = {
  sans: '"Helvetica Neue",Helvetica,Arial,"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif',
  serif: 'Georgia,"Times New Roman","Songti SC",STSong,SimSun,serif',
  slab: 'Rockwell,"Roboto Slab","Courier New","Songti SC",SimSun,serif',
  mono: 'Menlo,Consolas,"Courier New","PingFang SC",monospace',
  script: '"Snell Roundhand","Brush Script MT","Segoe Script","Kaiti SC",STKaiti,KaiTi,cursive',
  display: 'Impact,"Arial Black","Heiti SC","Microsoft YaHei",sans-serif'
};
G.txt = (e, lang) => Array.isArray(e.t) ? e.t[lang] : e.t;
const CJK = /[\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF\u3000-\u303F]/;
G.cjk = s => { let n = 0; for (const c of s) if (CJK.test(c)) n++; return n > s.length * .4; };
G.charW = (c, font) => CJK.test(c) ? 1 : font === 'mono' ? .6 : c === ' ' ? .28 : /[iljtfr.,:;'!|·\-]/.test(c) ? .3 : /[mwMW@]/.test(c) ? .85 : /[A-Z]/.test(c) ? .68 : /[0-9]/.test(c) ? .56 : .52;
const lineW = (s, e) => { let w = 0; for (const c of s) w += G.charW(c, e.font) * (e.weight >= 700 ? 1.06 : 1) + (e.track || 0); return w * e.size; };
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
G.THEMES = [
  { bg: '#F6F1E7', ink: '#1D1D1F', acc: '#C8371B', many: ['#B3261E', '#1D4ED8', '#166534', '#7E22CE'] },
  { bg: '#EEF3FB', ink: '#14213D', acc: '#1D4ED8', many: ['#1D4ED8', '#B3261E', '#166534', '#7E22CE'] },
  { bg: '#EEF6F0', ink: '#17301F', acc: '#0F766E', many: ['#0F766E', '#B3261E', '#7E22CE', '#1D4ED8'] },
  { bg: '#14161F', ink: '#F3F0E8', acc: '#F2B632', many: ['#F2B632', '#7DD3FC', '#F9A8D4', '#86EFAC'] }
];
const EVENTS = [
  { title: ['Night\nMarket', '海港\n夜市'], sub: ['Street food and live music', '街头美食与现场音乐'], date: ['Saturday 14 June, from 6 pm', '6月14日 周六 18:00 开始'], place: ['Harbour Square, Pier 3', '海港广场 3号码头'], price: ['Free entry', '免费入场'], foot: ['nightmarket.example', 'nightmarket.example'] },
  { title: ['Open-air\nCinema', '露天\n电影'], sub: ['Three classics under the stars', '星空下的三部经典'], date: ['Every Friday in July, 8 pm', '7月每周五 20:00'], place: ['Riverside Park, north lawn', '滨江公园 北草坪'], price: ['Tickets 6, children free', '门票6元 儿童免费'], foot: ['Bring a blanket', '请自带野餐垫'] },
  { title: ['Book\nFair', '旧书\n市集'], sub: ['Second-hand books from 40 sellers', '40位摊主的二手好书'], date: ['Sunday 9 March, 10 am to 5 pm', '3月9日 周日 10:00–17:00'], place: ['Old Town Hall, ground floor', '老市政厅 一层'], price: ['Books from 1', '图书1元起'], foot: ['Cash and cards accepted', '支持现金与刷卡'] },
  { title: ['Jazz\nNight', '爵士\n之夜'], sub: ['A quartet, a piano and good coffee', '四重奏、钢琴和好咖啡'], date: ['Thursday 2 May, doors 7.30 pm', '5月2日 周四 19:30 入场'], place: ['Blue Door Café, Mill Lane 12', '蓝门咖啡馆 磨坊巷12号'], price: ['Entry 10, first drink included', '门票10元 含一杯饮品'], foot: ['Seats are limited', '座位有限'] }
];
const ARTICLES = [
  { title: ['Why white space\nis not empty', '留白不是\n空白'], by: ['BY ANA LIMA · 4 MIN READ', '作者 林安娜 · 阅读约4分钟'], body: ['White space is the room around things. It tells the reader what belongs together and where to look first. A page with no room feels loud, the way a street does when every shop shouts at once. Give the important thing some air and it starts to look important.', '留白是内容周围的空间。它告诉读者哪些内容属于一组，以及应该先看哪里。没有空间的页面显得吵闹，就像一条街上每家店都在大声叫卖。给重要的内容留出一点空气，它看起来就重要了。把留白当作一种材料来安排，页面会安静下来，读者也更愿意读下去。'] },
  { title: ['One typeface\nis often enough', '一种字体\n往往就够了'], by: ['BY TOM REYES · 3 MIN READ', '作者 雷同 · 阅读约3分钟'], body: ['Beginners collect typefaces the way children collect stickers. But a single family already has many voices: light and bold, small and large, tight and open. Learn to use those first. A second typeface should arrive only when it has a different job to do.', '初学者收集字体，就像孩子收集贴纸。其实一个字体家族已经有很多种声音：细与粗，小与大，紧与松。先学会使用这些变化。只有当第二种字体承担不同的任务时，才值得请它出场。这样做出来的页面更统一，读者也更容易分清主次。'] },
  { title: ['Contrast is how\na page speaks', '对比让\n页面开口说话'], by: ['BY MEI TANAKA · 5 MIN READ', '作者 田中梅 · 阅读约5分钟'], body: ['If everything on a page is the same size and weight, the reader has to do the sorting. Contrast does that work for them. Make the difference big enough to be seen at a glance: twice the size, not a little larger. A timid difference looks like a mistake.', '如果页面上所有内容的大小和粗细都一样，读者就得自己分辨主次。对比替读者完成了这件事。差别要大到一眼就能看出来：放大一倍，而不是稍微大一点。犹豫的差别看起来像是失误。大胆一些，页面才会有清楚的层次，信息也传达得更快。'] }
];
/* P holds every choice a page makes, so a flaw is just one changed choice. */
G.event = (R, lang, flaw) => { const c = pick(R, EVENTS), th = pick(R, G.THEMES), mid = R() < .35, W = 360, H = 480;
  const P = { x: mid ? W / 2 : 32, y0: 40, pad: 32, size: { title: 40, sub: 18, info: 14, foot: 12 }, gap: { head: 12, inter: 34, info: 5 }, font: { title: 'sans', sub: 'sans', info: 'sans', foot: 'sans' }, color: { title: th.acc, sub: th.ink, info: th.ink, foot: th.ink }, dx: { sub: 0, info: 0, foot: 0 }, mid, th };
  if (R() < .5) P.font.title = 'serif'; if (flaw) flaw.set(P, R, lang);
  const els = [], a = mid ? 'c' : 'l'; let y = P.y0; const add = (id, role, group, size, weight, lead, dx = 0, sz) => { const e = { id, role, group, t: c[id], x: P.x + dx, y, size: sz || P.size[size], weight, font: P.font[size], color: P.color[size], align: a, lead, track: 0 }; els.push(e); y += G.measure(e, lang).h; return e; };
  add('title', 'title', 'head', 'title', 800, P.size.title >= G.STD.big ? 1.05 : 1.4); y += P.gap.head; add('sub', 'sub', 'head', 'sub', 400, 1.3, P.dx.sub); y += P.gap.inter;
  add('date', 'meta', 'info', 'info', 700, 1.3, P.dx.info); y += P.gap.info; add('place', 'meta', 'info', 'info', 400, 1.3, P.dx.info); y += P.gap.info; add('price', 'meta', 'info', 'info', 400, 1.3, P.dx.info, P.size.price);
  const f = add('foot', 'meta', 'foot', 'foot', 400, 1.3, P.dx.foot); f.y = H - P.pad - G.measure(f, lang).h;
  return { w: W, h: H, bg: th.bg, els }; };
G.article = (R, lang, flaw) => { const c = pick(R, ARTICLES), th = pick(R, G.THEMES.slice(0, 3)), W = 480, H = 440;
  const P = { x: 40, y0: 40, w: 400, size: { title: 30, by: 12, body: 14 }, lead: 1.55, track: { title: 0, by: lang ? 0 : .08, body: 0 }, font: R() < .5 ? 'serif' : 'sans', th }; if (flaw) flaw.set(P, R, lang);
  const els = []; let y = P.y0; const add = (id, role, group, weight, lead, w) => { const e = { id, role, group, t: c[id], x: P.x, y, size: P.size[id], weight, font: id === 'by' ? 'sans' : P.font, color: id === 'by' ? th.acc : th.ink, align: 'l', lead, track: P.track[id] }; if (w) e.w = w; els.push(e); y += G.measure(e, lang).h; };
  add('title', 'title', 'head', 800, 1.1); y += 10; add('by', 'meta', 'head', 700, 1.3); y += 28; add('body', 'body', 'body', 400, P.lead, P.w);
  return { w: W, h: H, bg: th.bg, els }; };
/* [what breaks, which page, the changed choice, languages it works in] */
G.FLAWS = {
  weakHier: { rule: 'hier', tpl: 'event', set: P => { P.size.title = 22; } },
  nearSizes: { rule: 'levels', tpl: 'event', set: P => { P.size = { title: 40, sub: 19, info: 17, foot: 15, price: 13 }; } },
  misalign: { rule: 'edges', tpl: 'event', set: P => { P.dx = { sub: 6, info: 11, foot: -4 }; } },
  cramped: { rule: 'margin', tpl: 'event', set: P => { if (!P.mid) P.x = 10; P.y0 = 10; P.pad = 10; } },
  farApart: { rule: 'prox', tpl: 'event', set: P => { P.gap = { head: 18, inter: 18, info: 18 }; } },
  manyFonts: { rule: 'fonts', tpl: 'event', set: P => { P.font = { title: 'slab', sub: 'serif', info: 'mono', foot: 'script' }; } },
  manyColors: { rule: 'colors', tpl: 'event', set: P => { const m = P.th.many; P.color = { title: m[0], sub: m[1], info: m[2], foot: m[3] }; } },
  lowContrast: { rule: 'contrast', tpl: 'event', set: P => { const c = G.mix(P.th.bg, P.th.ink, .34); P.color.info = c; P.color.foot = c; P.color.sub = c; } },
  longLine: { rule: 'measure', tpl: 'article', set: P => { P.size.body = 9; } },
  shortLine: { rule: 'measure', tpl: 'article', set: P => { P.w = 150; } },
  tightLead: { rule: 'lead', tpl: 'article', set: P => { P.lead = 1.1; } },
  looseLead: { rule: 'lead', tpl: 'article', set: P => { P.lead = 2.1; } },
  stretch: { rule: 'track', tpl: 'article', set: P => { P.track.title = .22; P.track.by = .26; } },
  capsTight: { rule: 'track', tpl: 'article', only: 0, set: P => { P.track.by = 0; } }
};
/* One "which is better" question: the same page twice, one copy with a single flaw. */
G.ab = (R, lang, pool) => { const ids = (pool || Object.keys(G.FLAWS)).filter(id => G.FLAWS[id].only == null || G.FLAWS[id].only === lang), id = pick(R, ids), f = G.FLAWS[id], seed = Math.floor(R() * 2 ** 31) + 1;
  const good = G[f.tpl](G.rng(seed), lang), bad = G[f.tpl](G.rng(seed), lang, f), opts = [f.rule, ...G.shuffle(R, G.RULES.filter(r => r !== f.rule && r !== 'overlap' && r !== 'grid')).slice(0, 3)];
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

/* ---------- posters in the manner of eight periods ---------- new compositions built from each period's habits, not copies of real works */
G.ERAS = ['nouveau', 'constr', 'bauhaus', 'deco', 'swiss', 'psych', 'postmod', 'flat'];
const SHOWS = [{ title: ['Spring\nSalon', '春季\n沙龙'], sub: ['Exhibition of new work', '新作品展览'], info: ['12 to 20 May · Central Hall', '5月12日至20日 · 中央大厅'] }, { title: ['Music\nWeek', '音乐\n周'], sub: ['Seven evenings of concerts', '七个夜晚的音乐会'], info: ['3 to 9 October · Old Theatre', '10月3日至9日 · 老剧院'] }, { title: ['City\nFair', '城市\n博览'], sub: ['Craft, trade and industry', '手工艺、贸易与工业'], info: ['1 to 15 June · Fair Grounds', '6月1日至15日 · 博览会场'] }, { title: ['Film\nDays', '电影\n之日'], sub: ['New pictures from five countries', '来自五个国家的新电影'], info: ['20 to 24 March · Palace Cinema', '3月20日至24日 · 皇宫影院'] }];
G.style = (era, R, lang) => { const c = pick(R, SHOWS), W = 300, H = 400, up = t => t.map(x => x.toUpperCase()), low = t => t.map(x => x.toLowerCase()), one = t => t.map(x => x.replace('\n', ' ')), els = [];
  const tx = (id, t, x, y, size, weight, font, color, align = 'l', o = {}) => els.push({ id, role: id === 'title' ? 'title' : 'meta', group: id, t, x, y, size, weight, font, color, align, lead: o.lead || 1.05, track: o.track || 0, ...(o.rot ? { rot: o.rot } : {}), ...(o.w ? { w: o.w } : {}) });
  const bx = (x, y, w, h, color, o = {}) => els.push({ id: 'r' + els.length, type: 'rect', x, y, w, h, color, ...o }); let bg;
  if (era === 'nouveau') { bg = '#EFE3C8'; const g = pick(R, ['#6B7A3A', '#7A5A2E', '#4E6B5B']); bx(14, 14, 272, 372, g, { line: 2 }); bx(21, 21, 258, 358, g, { line: 1 }); bx(110, 44, 80, 80, '#C9A24B', { r: 999 }); bx(124, 58, 52, 52, bg, { r: 999 }); bx(137, 71, 26, 26, g, { r: 999 });
    tx('title', c.title, 150, 150, 46, 700, 'serif', '#5A3A22', 'c'); tx('sub', c.sub, 150, 262, 19, 400, 'script', g, 'c'); bx(120, 300, 60, 2, '#C9A24B'); tx('info', c.info, 150, 330, 12, 400, 'serif', '#5A3A22', 'c'); }
  if (era === 'constr') { bg = '#EDE6D6'; const a = pick(R, [-18, -22, 16]); bx(-60, 140, 420, 120, '#D2231A', { rot: a }); bx(-60, 268, 420, 14, '#16130F', { rot: a }); const hi = R() < .5; bx(196, hi ? 30 : 292, 74, 74, pick(R, ['#16130F', '#16130F', '#D2231A']), { r: 999 });
    tx('title', up(one(c.title)), 150, 178, 40, 800, 'display', '#F4EEDD', 'c', { rot: a }); tx('sub', up(c.sub), 24, 34, 13, 700, 'sans', '#16130F', 'l', { w: 150, lead: 1.25, track: lang ? 0 : .06 }); tx('info', up(c.info), 24, 350, 12, 700, 'sans', '#16130F', 'l', { w: 160, lead: 1.25, track: lang ? 0 : .06 }); }
  if (era === 'bauhaus') { bg = '#F3EFE4'; const [c1, c2, c3] = G.shuffle(R, ['#D8271C', '#1F4E9C', '#F2C12E']), sw = R() < .5; bx(160, 36, 112, 112, c1, { r: 999 }); bx(sw ? 188 : 28, 236, 84, 84, c2); bx(sw ? 38 : 196, 252, 64, 64, c3, { rot: 45 }); bx(28, 190, 244, 6, '#16130F');
    tx('title', low(c.title), 28, 56, 42, 700, 'sans', '#16130F'); tx('sub', low(c.sub), 28, 206, 14, 400, 'sans', '#16130F'); tx('info', low(c.info), 28, 350, 12, 700, 'sans', '#16130F'); }
  if (era === 'deco') { bg = pick(R, ['#101A33', '#16130F', '#0F2A2A']); const g = '#D9B45A'; bx(24, 24, 2, 352, g); bx(274, 24, 2, 352, g); for (let i = 0; i < 4; i++) bx(150 - 20 - i * 14, 40 + i * 12, 40 + i * 28, 60 - i * 12, g, { line: 1.5 }); bx(60, 250, 180, 1.5, g); bx(80, 256, 140, 1.5, g);
    tx('title', up(c.title), 150, 130, 40, 700, 'display', g, 'c', { track: lang ? .1 : .1, lead: 1.15 }); tx('sub', up(c.sub), 150, 276, 11, 400, 'sans', '#F1E9D2', 'c', { track: lang ? .1 : .18 }); tx('info', up(c.info), 150, 344, 10, 700, 'sans', g, 'c', { track: lang ? .1 : .14 }); }
  if (era === 'swiss') { const red = R() < .4; bg = red ? '#D8271C' : '#F2F0EB'; const ink = red ? '#FFFFFF' : '#141414'; if (!red) bx(162, 24, 114, 114, '#D8271C', pick(R, [{}, { r: 999 }]));
    tx('title', c.title, 24, 176, 52, 800, 'sans', ink, 'l', { lead: 1 }); tx('sub', c.sub, 24, 318, 12, 700, 'sans', ink, 'l', { w: 120, lead: 1.3 }); tx('info', c.info, 162, 318, 12, 400, 'sans', ink, 'l', { w: 114, lead: 1.3 }); }
  if (era === 'psych') { const [a, b] = pick(R, [['#FF5A00', '#6A1BB3'], ['#F2318B', '#0FA968'], ['#FFD400', '#D4145A']]); bg = b; for (let i = 0; i < 5; i++) bx(150 - 140 + i * 26, 30 + i * 26, 280 - i * 52, 280 - i * 52, i % 2 ? b : a, { r: 999 });
    tx('title', c.title, 150, 96, 58, 800, 'script', i2(a, b), 'c', { lead: .95 }); tx('sub', c.sub, 150, 322, 17, 700, 'display', a, 'c'); tx('info', c.info, 150, 356, 12, 700, 'display', a, 'c'); }
  if (era === 'postmod') { bg = pick(R, ['#F7E9F0', '#E9F2F7', '#FBF3D9']); bx(30, 60, 150, 150, '#27B5A6', { r: 999 }); bx(150, 120, 120, 120, '#F7C948', { rot: 18 }); bx(40, 250, 220, 26, '#141414', { rot: -8 }); bx(210, 40, 50, 50, '#EF5DA8', { rot: 30 }); for (let i = 0; i < 5; i++) bx(40 + i * 16, 330, 8, 40, '#141414', { rot: 20 });
    tx('title', c.title, 60, 96, 44, 700, 'serif', '#141414', 'l', { rot: -8 }); tx('sub', c.sub, 150, 286, 13, 700, 'mono', '#141414', 'l', { rot: -8, track: lang ? .1 : .16 }); tx('info', c.info, 150, 350, 14, 400, 'script', '#EF5DA8', 'l'); }
  if (era === 'flat') { bg = '#EEF2F8'; const a = pick(R, ['#4F7CFF', '#12B886', '#FF6B4A']); bx(24, 40, 252, 320, '#FFFFFF', { r: 20 }); bx(110, 72, 80, 80, a, { r: 999 }); bx(60, 292, 180, 44, a, { r: 12 });
    tx('title', one(c.title), 150, 176, 26, 700, 'sans', '#1B2330', 'c'); tx('sub', c.sub, 150, 216, 13, 400, 'sans', '#5A6475', 'c'); tx('info', c.info, 150, 306, 12, 700, 'sans', '#FFFFFF', 'c', { lead: 1.3 }); }
  return { w: W, h: H, bg, els }; };
const i2 = (a, b) => a;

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
const TOYTXT = { kick: ['LIVE MUSIC · STREET FOOD', '现场音乐 · 街头美食'] };
/* the page every toy starts from: it passes all thirteen checks. P is the one choice a toy changes. */
const toyPage = (lang, P = {}) => { const c = EVENTS[0], ink = P.ink || '#1D1D1F', acc = P.acc || '#C8371B', x = P.x || 32, s = { title: 40, sub: 18, date: 14, place: 14, price: 14, foot: 12, ...P.size }, f = { title: 'sans', sub: 'sans', info: 'sans', foot: 'sans', ...P.font }, col = { title: acc, sub: ink, date: ink, place: ink, price: ink, foot: ink, ...P.color }, g = { head: 12, inter: 34, info: 5, ...P.gap }, dx = P.dx || 0, W = 360, H = 480, rows = [];
  if (P.kick != null) rows.push([0, { id: 'kick', group: 'head', t: TOYTXT.kick, x, size: 12, weight: 700, color: ink, track: P.kick }]);
  rows.push([P.kick != null ? 8 : 0, { id: 'title', group: 'head', t: c.title, x, size: s.title, weight: 800, font: f.title, color: col.title, lead: s.title >= G.STD.big ? 1.05 : 1.4 }], [g.head, { id: 'sub', group: 'head', t: c.sub, x, size: s.sub, font: f.sub, color: col.sub }],
    [g.inter, { id: 'date', group: 'info', t: c.date, x: x + dx, size: s.date, weight: 700, font: f.info, color: col.date }], [g.info, { id: 'place', group: 'info', t: c.place, x: x + dx, size: s.place, font: f.info, color: col.place }], [g.info, { id: 'price', group: 'info', t: c.price, x: x + dx, size: s.price, font: f.info, color: col.price }]);
  const d = flow(lang, W, H, P.bg || '#FAFAF7', P.y0 || 40, rows), foot = { id: 'foot', role: 'meta', group: 'foot', t: c.foot, x, size: s.foot, weight: 400, font: f.foot, color: col.foot, align: 'l', lead: 1.3, track: 0 }; foot.y = Math.round((H - (P.pad || 32) - G.measure(foot, lang).h) * 10) / 10; d.els.push(foot);
  if (P.fix) for (const e of d.els) if (P.fix[e.id] != null) e.y = P.fix[e.id]; return d; };
const toyText = (lang, P = {}) => { const c = ARTICLES[0], W = P.W || 480, ink = '#1D1D1F'; return flow(lang, W, 440, '#FAFAF7', 40, [[0, { id: 'title', group: 'head', t: c.title, x: 40, size: 30, weight: 800, font: 'serif', color: ink, lead: 1.1 }], [10, { id: 'by', group: 'head', t: c.by, x: 40, size: 12, weight: 700, color: '#C8371B', track: lang ? 0 : .08 }], [28, { id: 'body', role: 'body', group: 'body', t: c.body, x: 40, w: P.w || 400, size: P.size || 14, font: 'serif', color: ink, lead: P.lead || 1.55 }]]); };
const toyGrid = (lang, v) => { const c = EVENTS[0], ink = '#141414', g = { m: 30, cols: 4, gut: 12, rows: 6 }; return { w: 360, h: 480, bg: '#F2F0EB', grid: g, els: [{ id: 'block', type: 'rect', x: 186, y: 30, w: 144, h: 132, color: '#D8271C' },
  { id: 'title', role: 'title', group: 'head', t: c.title, x: 30 + v, y: 246 + v, size: 44, weight: 700, font: 'sans', color: ink, align: 'l', lead: 1.05, track: 0 }, { id: 'sub', role: 'meta', group: 'a', t: c.sub, x: 30 + v, y: 390 + v, w: 144, size: 12, weight: 700, font: 'sans', color: ink, align: 'l', lead: 1.4, track: 0 }, { id: 'date', role: 'meta', group: 'b', t: c.date, x: 186 + v, y: 390 + v, w: 144, size: 12, weight: 400, font: 'sans', color: ink, align: 'l', lead: 1.4, track: 0 }] }; };
const HUES5 = ['#B3261E', '#1D4ED8', '#166534', '#7E22CE', '#0E7490'];
/* [lowest, highest, step, where it starts (wrong), one good value, the page for a value]. A pair [en, zh] where the languages differ. */
G.TOYS = {
  hier: [16, 60, 2, 20, 40, (v, l) => toyPage(l, { size: { title: v } })],
  levels: [2, 6, 1, 6, 3, (v, l) => toyPage(l, { size: { sub: v >= 3 ? 18 : 14, foot: v >= 4 ? 12 : 14, date: v >= 5 ? 16 : 14, price: v >= 6 ? 13 : 14 } })],
  edges: [0, 40, 1, 7, 0, (v, l) => toyPage(l, { dx: v })],
  margin: [4, 60, 2, 10, 32, (v, l) => toyPage(l, { x: v, y0: v, pad: v })],
  prox: [2, 40, 1, 28, 6, (v, l) => toyPage(l, { gap: { head: v, info: v } })],
  fonts: [1, 5, 1, 4, 2, (v, l) => toyPage(l, { font: { title: v >= 2 ? 'serif' : 'sans', info: v >= 3 ? 'mono' : 'sans', foot: v >= 4 ? 'script' : 'sans', sub: v >= 5 ? 'slab' : 'sans' } })],
  track: [-.04, .4, .02, [0, .2], [.1, 0], (v, l) => toyPage(l, { kick: v })],
  measure: [140, 500, 10, 150, 380, (v, l) => toyText(l, { W: 600, w: v, size: 12 })],
  lead: [.9, 2.4, .05, 1.05, 1.5, (v, l) => toyText(l, { lead: v })],
  contrast: [0, 100, 2, 32, 88, (v, l) => { const c = G.hsl(225, .12, v / 100); return toyPage(l, { bg: '#14161F', acc: '#F2B632', ink: c }); }],
  colors: [1, 5, 1, 5, 2, (v, l) => toyPage(l, { color: { title: HUES5[0], ...(v >= 2 ? { sub: HUES5[1] } : {}), ...(v >= 3 ? { date: HUES5[2] } : {}), ...(v >= 4 ? { foot: HUES5[3] } : {}), ...(v >= 5 ? { price: HUES5[4] } : {}) } })],
  overlap: [40, 100, 2, 66, 40, (v, l) => { const base = toyPage(l), fix = {}; for (const e of base.els) fix[e.id] = e.y; return toyPage(l, { size: { title: v }, fix }); }],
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
G.swissify = (on, lang) => { const c = SHOWS[0], W = 360, H = 480, left = on.left, x = left ? (on.grid ? 30 : 23) : W / 2, a = left ? 'l' : 'c', sz = on.scale ? [52, 12, 12] : [30, 20, 16], f = on.type ? ['sans', 'sans', 'sans'] : ['script', 'serif', 'slab'];
  const col = on.colour ? { bg: '#F2F0EB', t: '#141414', s: '#141414', i: '#141414', acc: '#D8271C' } : { bg: '#F3E3B8', t: '#7E22CE', s: '#166534', i: '#1D4ED8', acc: '#C9A24B' };
  const mk = (id, t, x, y, size, weight, font, color, w) => ({ id, role: id === 'title' ? 'title' : 'meta', group: id, t, x, y, size, weight, font, color, align: a, lead: size >= 24 ? 1.02 : 1.4, track: 0, ...(w ? { w } : {}) }), els = [];
  els.push({ id: 'frame', type: 'rect', x: 14, y: 14, w: 332, h: 452, color: on.space ? col.bg : col.acc, line: 2 });
  els.push(on.space ? { id: 'orn', type: 'rect', x: on.grid ? 186 : 178, y: on.grid ? 30 : 41, w: 144, h: 132, color: col.acc, r: 0 } : { id: 'orn', type: 'rect', x: 150, y: 56, w: 60, h: 60, color: col.acc, r: 999 });
  if (on.space) { const yt = on.grid ? 246 : 229, yb = on.grid ? 390 : 379, wide = left ? 144 : 0, title = mk('title', c.title, x, yt, sz[0], 800, f[0], col.t), sub = mk('sub', c.sub, x, yb, sz[1], on.scale ? 700 : 400, f[1], col.s, wide);
    els.push(title, sub, left ? mk('info', c.info, on.grid ? 186 : 201, yb, sz[2], 400, f[2], col.i, wide) : mk('info', c.info, x, Math.round(yb + G.measure(sub, lang).h + 6), sz[2], 400, f[2], col.i)); }
  else { const title = mk('title', c.title, x, 150, sz[0], 800, f[0], col.t), ys = Math.round(150 + G.measure(title, lang).h + 12), sub = mk('sub', c.sub, x, ys, sz[1], on.scale ? 700 : 400, f[1], col.s); els.push(title, sub, mk('info', c.info, x, Math.round(ys + G.measure(sub, lang).h + 8), sz[2], 400, f[2], col.i)); }
  return { w: W, h: H, bg: col.bg, ...(on.grid ? { grid: { m: 30, cols: 4, gut: 12, rows: 6 } } : {}), els }; };

/* ---------- small things the screens share ---------- */
G.day = d => { const t = d || new Date(); return t.getFullYear() * 10000 + (t.getMonth() + 1) * 100 + t.getDate(); };
G.nextDay = n => { const d = new Date(Math.floor(n / 10000), Math.floor(n / 100) % 100 - 1, n % 100 + 1); return G.day(d); };
/* five mixed exercises for one date */
G.daily = (day, lang) => { const R = G.rng(day * 7 + 3), rules = ['hier', 'margin', 'prox', 'contrast', 'lead', 'edges', 'measure']; return [{ k: 'find', pool: G.FINDABLE }, { k: 'quiz', kind: pick(R, ['aa', 'same', 'scheme', 'font', 'era']) }, { k: 'tune', rule: pick(R, rules) }, { k: 'eye', task: pick(R, ['align', 'gaps', 'centre', 'optical', 'spot']) }, { k: 'ab', pool: null }]; };

root.GD = G; if (typeof module !== 'undefined') module.exports = G;
})(globalThis);
