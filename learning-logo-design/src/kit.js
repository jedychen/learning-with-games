/* Make Your Mark: the drawing kit. Everything a picture in the game is made of: sheets, captions, dimension lines,
   construction guides, colour chips, and the places a logo has to live (a shop front, a browser tab, a phone, a cup, a card, a bag, a van).
   Pictures always stand on white paper with dark ink, in the light and the dark theme alike, the way an artboard does.
   No DOM: every function returns SVG text. */
(function (root) {
'use strict';
const C = root.MYM || require('./core.js'), D = root.DRAW || require('./draw.js'), M = root.MOCK || require('./mock.js'), MK = root.MK || require('./marks.js'), K = {};
const f1 = v => +(+v).toFixed(2), esc = t => String(t).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
K.INK = '#16181D'; K.MUT = '#5B616B'; K.MAG = '#D6006F'; K.CY = '#0092C7'; K.CYT = '#00779F'; K.YEL = '#FFD400'; K.OK = '#0B7A43'; K.NO = '#C4221A'; K.PAPER = '#FFFFFF'; K.SOFT = '#EEF0F2'; K.LINE = '#C9CDD3';
const ff = k => D.T.face(k).replace(/"/g, "'"); K.MONO = ff('grot'); K.DISP = ff('geo'); K.SANS = ff('grot');

/* a picture: w by h, on paper unless o.bg says otherwise */
K.svg = (w, h, body, o = {}) => `<svg class="k-fig${o.cls ? ' ' + o.cls : ''}" viewBox="0 0 ${w} ${h}" role="img"${o.label ? ` aria-label="${esc(o.label)}"` : ' aria-hidden="true"'}><rect width="${w}" height="${h}" fill="${o.bg || K.PAPER}"/>${body}${D.defs()}</svg>`;
/* text. o.sz size, o.a anchor, o.w weight, o.c colour, o.f 'mono' (captions), 'disp' (headlines), 'sans' */
K.t = (x, y, s, o = {}) => D.t(x, y, s, { size: o.sz || 11, face: o.f === 'disp' ? 'geo' : 'grot', w: Math.min(o.w || (o.f === 'disp' ? 700 : 450), o.f === 'disp' ? 800 : 600), a: o.a, fill: o.c || K.MUT, track: o.ls != null ? parseFloat(o.ls) : undefined, rot: o.rot, halo: o.halo });
/* a caption: small, grey, in sentence case */
/* a caption: sentence case, whatever the string is used for elsewhere */
K.cap = (x, y, s, o = {}) => K.t(x, y, String(s).replace(/^[a-z](?=[a-z])/, a => a.toUpperCase()), { sz: 10.5, w: 450, ...o, ls: 0 });
K.sheet = (x, y, w, h, body = '', o) => D.sheet(x, y, w, h, body, o);
K.rect = (x, y, w, h, c, o = {}) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${c}"${o.r ? ` rx="${o.r}"` : ''}${o.s ? ` stroke="${o.s}" stroke-width="${o.sw || 1}"` : ''}${o.op != null ? ` opacity="${o.op}"` : ''}${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;
K.line = (x1, y1, x2, y2, c = K.LINE, w = 1, dash) => `<path d="M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}" stroke="${c}" stroke-width="${w}" fill="none"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
K.circ = (cx, cy, r, c, o = {}) => `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" fill="${c}"${o.s ? ` stroke="${o.s}" stroke-width="${o.sw || 1}"` : ''}${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.op != null ? ` opacity="${o.op}"` : ''}/>`;
K.path = (d, c, o = {}) => `<path d="${d}" fill="${o.s ? (o.fill || 'none') : c}"${o.s ? ` stroke="${o.s}" stroke-width="${o.sw || 1}" stroke-linecap="round" stroke-linejoin="round"` : ''}${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.op != null ? ` opacity="${o.op}"` : ''}/>`;
/* a dimension line in magenta with end ticks and a label: what a guideline sheet uses to give a measure */
K.dim = (x1, y1, x2, y2, label, o = {}) => { const hz = Math.abs(y2 - y1) < .5, c = o.c || K.CYT, t = 3.5, mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  return `<g stroke="${c}" stroke-width=".8" fill="none"><path d="M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}"/>${hz ? `<path d="M${f1(x1)} ${f1(y1 - t)}v${2 * t}M${f1(x2)} ${f1(y2 - t)}v${2 * t}"/>` : `<path d="M${f1(x1 - t)} ${f1(y1)}h${2 * t}M${f1(x2 - t)} ${f1(y2)}h${2 * t}"/>`}</g>` + (label == null ? '' : K.t(hz ? mx : mx + (o.side === 'l' ? -6 : 6), hz ? my + (o.side === 'b' ? 13 : -5) : my + 4, label, { sz: o.sz || 10, a: hz ? 'middle' : o.side === 'l' ? 'end' : 'start', c, w: 600 })); };
/* construction guides in cyan */
K.gd = (d, o = {}) => `<path d="${d}" fill="none" stroke="${K.CY}" stroke-width="${o.w || .8}"${o.solid ? '' : ' stroke-dasharray="3 3"'}/>`;
K.grid = (x, y, w, h, step, o = {}) => { let d = ''; for (let i = 0; i <= w / step + .01; i++) d += `M${f1(x + i * step)} ${f1(y)}v${f1(h)}`; for (let j = 0; j <= h / step + .01; j++) d += `M${f1(x)} ${f1(y + j * step)}h${f1(w)}`; return `<path d="${d}" stroke="${o.c || K.CY}" stroke-width="${o.w || .5}" opacity="${o.op || .5}" fill="none"/>`; };
/* crop marks at the corners of a sheet, and the round registration target printers line colours up with */
K.crop = (x, y, w, h, n = 8, g = 3) => `<path d="${[[x, y, -1, -1], [x + w, y, 1, -1], [x, y + h, -1, 1], [x + w, y + h, 1, 1]].map(([px, py, sx, sy]) => `M${f1(px + sx * g)} ${f1(py)}h${sx * n}M${f1(px)} ${f1(py + sy * g)}v${sy * n}`).join('')}" stroke="#9AA1AB" stroke-width=".7" fill="none"/>`;
K.reg = (x, y, r = 6, c = K.INK) => `<g stroke="${c}" stroke-width=".9" fill="none"><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * .62)}"/><path d="M${f1(x - r)} ${f1(y)}h${2 * r}M${f1(x)} ${f1(y - r)}v${2 * r}"/></g>`;
/* a pass or fail badge */
K.badge = (x, y, ok, r = 9) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${ok ? K.OK : K.NO}"/>` + (ok ? `<path d="M${f1(x - r * .45)} ${f1(y)}l${f1(r * .32)} ${f1(r * .34)}l${f1(r * .58)}-${f1(r * .68)}" stroke="#FFF" stroke-width="${f1(r * .22)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : `<path d="M${f1(x - r * .38)} ${f1(y - r * .38)}l${f1(r * .76)} ${f1(r * .76)}M${f1(x + r * .38)} ${f1(y - r * .38)}l-${f1(r * .76)} ${f1(r * .76)}" stroke="#FFF" stroke-width="${f1(r * .22)}" stroke-linecap="round"/>`);
/* a colour chip, like one torn from a swatch book: colour above, a white strip with its name below */
K.chip = (x, y, w, h, c, label, o = {}) => `<g><rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="#FFFFFF" stroke="${K.LINE}" rx="2"/><rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h - (label == null ? 0 : 16))}" fill="${c}" rx="2"/>${label == null ? '' : K.t(x + 5, y + h - 5, label, { sz: o.sz || 9, c: K.INK, w: 600 })}</g>`;

/* a symbol at (x, y), size px square. o is passed to the mark (mono, bg, guides) */
K.m = (spec, x, y, size, o = {}) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${+(size / 100).toFixed(4)})">${MK.sym(spec, o)}</g>`;
/* a whole logo with its top left at (x, y) and height h; o.lay picks the version; o.cx centres it on x instead */
K.lock = (spec, x, y, h, o = {}) => { const [W, H] = MK.size(spec, o.lay), w = h * W / H; return `<g transform="translate(${f1(o.cx ? x - w / 2 : x)} ${f1(y)}) scale(${+(h / H).toFixed(4)})">${MK.body(spec, o).b}</g>`; };
K.lockW = (spec, h, lay) => { const [W, H] = MK.size(spec, lay); return h * W / H; };
/* the symbol to use where only a small square is left: the symbol itself, the emblem's picture alone, or the first letter of a wordmark */
K.icon = spec => (spec.k === 'word' ? { k: 'letter', ini: String(spec.name)[0], font: spec.font, wt: 800, box: 'none', c: spec.c } : spec.k === 'emb' ? { k: 'pict', g: spec.g, w: spec.w || 10, box: 'none', c: spec.c } : spec);
/* the symbol reversed out of its own colour, for an app tile */
K.tile = spec => { const i = K.icon(spec); return i.box && i.box !== 'none' && i.solid !== 0 ? i : { ...i, box: 'round', solid: 1, knock: 1, pc: null, ex: [] }; };

/* ---------- where a logo lives: the photographed objects of mock.js, printed with a mark from marks.js ---------- */
const deep = c => D.T.mix(c, '#000000', .42), pale = c => D.T.mix(c, '#FFFFFF', .86);
/* a logo as artwork: centred in a box w by h at (x, y) */
K.fit = (spec, x, y, w, h, o = {}) => { const [W, H] = MK.size(spec, o.lay), k = Math.min(w / W, h / H); return K.lock(spec, o.left ? x : x + (w - W * k) / 2, y + (h - H * k) / 2, H * k, o); };
const word = (spec, x, y, w, h, c) => { const s = { ...spec, k: 'word', name: spec.name || '', c }; return s.name ? K.fit(s, x, y, w, h, { mono: c }) : ''; };
/* a cut-out of a wall scene: the part (cx, cy, cw) of a picture 1080 wide, shown w wide and h high at (x, y) */
const cut = (name, art, x, y, w, h, cx, cy, cw, o = {}) => { const k = w / cw; return D.clip(x, y, w, h, M.on(name, x - cx * k, y - cy * k, 1080 * k, art, o), { rx: o.rx || 0 }); };
/* a shop front, w wide (its height is .72 w). The name is on the board, the symbol on the glass and the door. */
K.shop = (spec, x, y, w, o = {}) => { const c = o.mono && typeof o.mono === 'string' ? o.mono : spec.c || K.INK, ic = K.icon(spec), full = o.sign, g = '#F1E9D6';
  return cut('shop', { fascia: (W, H) => (full ? D.r(0, 0, W, H, '#F7F4EC') + K.fit(spec, W * .06, H * .16, W * .88, H * .68, { bg: '#F7F4EC' }) : word(spec, W * .1, H * .26, W * .8, H * .48, '#FFFFFF')) }, x, y, w, w * .72, 20, 160, 1040, { paint: deep(c), rx: o.rx, panes: (q, i) => (i === 1 ? K.m(ic, 348, 474, 82, { mono: g, bg: '#22262A' }) : '') }); };
/* a browser tab with the mark as its 16 px icon; the strip is w wide and 34 high, the icon is drawn at its true size */
K.tab = (spec, x, y, w, title, o = {}) => { const tw = Math.min(w * .78, 190); return `<g transform="translate(${f1(x)} ${f1(y)})">${K.rect(0, 0, w, 34, '#D5D9DF', { r: 7 })}<path d="M2 34C8 34 9 31 9 27V13A7 7 0 0 1 16 6H${f1(tw)}A7 7 0 0 1 ${f1(tw + 7)} 13V27C${f1(tw + 7)} 31 ${f1(tw + 8)} 34 ${f1(tw + 14)} 34Z" fill="#FFFFFF"/>${K.m(K.icon(spec), 18, 12, 16, o)}${K.t(41, 24.5, title || '', { sz: 11, c: K.INK, w: 450 })}<path d="M${f1(tw - 9)} 17l7 7m0-7l-7 7" stroke="#6B717B" stroke-width="1.1" stroke-linecap="round"/></g>`; };
/* a phone with the brand's app among plain ones, h high */
const DOTS = ['#C5CBD3', '#D6DAE0', '#B4BCC7', '#CDD2D9'];
K.phone = (spec, x, y, h, o = {}) => { const w = h * 1.12 / M.h('phone', 1), t = K.tile(spec); return M.on('phone', x - w * .06, y - h * .1, w, { screen: (W, H) => { const u = 42, g = (W - 4 * u) / 5; let s = D.r(0, 0, W, H, D.grad('#E9EDF2', '#CBD3DD', { angle: 90 })) + D.t(24, 27, '9:41', { size: 11, w: 600 }) + D.r(W / 2 - 30, 14, 60, 17, '#000', { rx: 8.5 }); for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) { const ax = g + c * (u + g), ay = 62 + r * (u + 24); s += r === 1 && c === 1 ? K.m(t, ax, ay, u, { bg: '#FFFFFF', mono: o.mono }) : D.r(ax, ay, u, u, DOTS[(r * 3 + c) % 4], { rx: 10 }); } return s + D.r(12, H - 82, W - 24, 68, '#FFFFFF', { rx: 24, op: .55 }) + [0, 1, 2, 3].map(i => D.r(g + i * (u + g), H - 69, u, u, DOTS[(i + 2) % 4], { rx: 10 })).join(''); } }, { blend: 'normal' }); };
/* a paper cup, h high, in the brand's colour with the symbol reversed out */
K.cup = (spec, x, y, h, o = {}) => { const c = o.mono ? (typeof o.mono === 'string' ? o.mono : K.INK) : spec.c || K.INK, w = h * 1.32 / M.h('cup', 1), on = C.on(c), plain = o.paper; return M.on('cup', x - w * .24, y - h * .14, w, { wall: (W, H) => (plain ? D.r(0, 0, W, H, '#FBFAF7') + K.m(K.icon(spec), W / 2 - 34, H * .24, 68, { bg: '#FBFAF7' }) : D.r(0, 0, W, H, c) + K.m({ ...K.icon(spec), pc: null, ex: [] }, W / 2 - 32, H * .24, 64, { mono: on, bg: c })) }); };
/* a business card, w wide */
K.card = (spec, x, y, w, o = {}) => { const h = w * .6, lay = MK.lay(spec, o.lay || (spec.name ? 'h' : 'icon')); return D.sheet(x, y, w, h, K.fit(spec, w * .09, h * .13, w * .62, h * .24, { lay, mono: o.mono, left: 1 }) + K.print(D.t(w * .09, h * .7, 'Ines Holloway', { size: f1(h * .083), w: 600 }) + D.t(w * .09, h * .81, 'Studio manager', { size: f1(h * .07), fill: K.MUT }) + D.t(w * .09, h * .9, '12 Mill Lane', { size: f1(h * .07), fill: K.MUT }))); };
/* a cloth bag, h high: one colour only, as screen printing on cloth usually is */
K.tote = (spec, x, y, h, o = {}) => { const ink = o.mono || spec.c || K.INK; return cut('tote', { front: (W, H) => K.m(K.icon(spec), W / 2 - 60, H * .28, 120, { mono: ink, bg: '#EFEBE2' }) }, x, y, h * .8, h, 236, 36, 640, { rx: o.rx }); };
/* a delivery van, w wide: seen flat from the side */
K.van = (spec, x, y, w, o = {}) => { const h = w * .46, c = spec.c || K.INK, u = w / 200, id = D.id('v'); D.def(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".62" stop-color="#F3F4F6"/><stop offset="1" stop-color="#D9DDE2"/></linearGradient>`);
  const body = 'M6 8C6 5 8 3 11 3H132C138 3 142 5 145 9L164 36C178 38 190 42 194 50C196 54 196 62 195 70C195 73 193 74 190 74H8C6 74 5 73 5 70Z';
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(u)})"><ellipse cx="100" cy="86" rx="98" ry="4" fill="#16181D" opacity=".16"/><path d="${body}" fill="url(#${id})"/><path d="M5 60H195.500C195.500 66 195.300 70 195 71C195 73 193 74 190 74H8C6 74 5 73 5 71Z" fill="${c}"/><path d="M126 11H133C137 11 139 12 141 15L156 36H126Z" fill="#2A3440"/><path d="M130 11L141 36" stroke="#fff" stroke-opacity=".18" stroke-width="5"/><path d="M121 5V73M164 40V60" stroke="#B9C0C9" stroke-width=".7"/><rect x="127" y="42" width="8" height="1.600" rx=".8" fill="#9AA1AB"/><path d="M188 46C192 48 194 51 194 55H187C186 51 186 48 188 46Z" fill="#FFE9A8"/>${[42, 160].map(cx => `<circle cx="${cx}" cy="73" r="15" fill="#1D2126"/><circle cx="${cx}" cy="73" r="8" fill="#C6CBD2"/><circle cx="${cx}" cy="73" r="2.400" fill="#6B717B"/>`).join('')}${K.fit(spec, 14, 15, 98, 32, { lay: MK.lay(spec, o.lay || (spec.name ? 'h' : 'icon')), mono: o.mono })}</g>`; };
/* a round social picture, r radius, with a name beside it */
K.avatar = (spec, x, y, r, o = {}) => { const c = spec.c || K.INK, i = K.icon(spec); return `<g>${K.circ(x, y, r, c)}${K.m({ ...i, box: 'none', pc: null, ex: [] }, x - r * .58, y - r * .58, r * 1.16, { mono: C.on(c), bg: c })}${spec.name ? D.t(x + r + 9, y - 1, spec.name, { size: 11, w: 600 }) + D.t(x + r + 9, y + 12, '@' + String(spec.name).toLowerCase().replace(/\s+/g, ''), { size: 9.5, fill: K.MUT }) : ''}</g>`; };
/* a round sign on a wall bracket, seen from the street: the far end of the scale */
K.tower = (spec, x, y, h, o = {}) => cut('sign', { disc: (W, H) => D.r(0, 0, W, H, spec.c || K.INK) + ((spec.ex || []).length ? D.r(0, 0, W, H, '#F6F4EC') + K.m(K.icon(spec), W * .1, H * .1, W * .8, { bg: '#F6F4EC' }) : K.m({ ...K.icon(spec), pc: null, ex: [], box: 'none' }, W / 2 - 60, H / 2 - 60, 120, { mono: C.on(spec.c || K.INK), bg: spec.c || K.INK })) }, x, y, h * .8, h, 220, 60, 690, { rx: o.rx });
/* a rubber stamp print: one flat colour, slightly turned */
K.stamp = (spec, x, y, size, ink = '#1F3A93', rot = -8) => `<g transform="rotate(${rot} ${f1(x + size / 2)} ${f1(y + size / 2)})" opacity=".9">${K.m(K.icon(spec), x, y, size, { mono: ink })}</g>`;
/* a pack on a shelf, w wide: the colour is the pack, the mark is reversed out of it */
K.pack = (spec, x, y, w, c, o = {}) => { const on = C.on(c), ic = spec && { ...K.icon(spec), box: 'none', pc: null, ex: [] }; return M.on('pack', x, y, w, { front: (W, H) => D.r(0, 0, W, H, c) + D.r(0, H * .72, W, H * .28, D.T.mix(c, '#FFFFFF', .84)) + (ic ? K.m(ic, W / 2 - 62, H * .2, 124, { mono: on, bg: c }) : ''), side: (W, H) => D.r(0, 0, W, H, deep(c)), top: (W, H) => D.r(0, 0, W, H, c) }, o); };

/* The mark drawn at its true size of n px and shown enlarged, pixel by pixel. The page turns this into a small canvas (see px in app.js):
   it is the only honest way to show what 16 px does to a drawing. o.lay picks the version, o.mag the enlargement, o.mono and o.bg as for a mark. */
K.px = (spec, n = 16, o = {}) => { const lay = o.lay || 'icon', s = lay === 'icon' ? K.icon(spec) : spec, [W, H] = MK.size(s, lay), w = Math.max(1, Math.round(n * W / H)), mag = o.mag || 6;
  return `<span class="k-px" data-w="${w}" data-h="${n}" data-svg="${esc(MK.svg(s, { lay, w, h: n, mono: o.mono, bg: o.bg, ground: o.bg || '#FFFFFF' }))}" style="width:${w * mag}px;height:${n * mag}px"></span>`; };
/* the brand's colours as a strip of chips */
K.palette = (cols, x, y, w, h, labels) => cols.map((c, i) => K.chip(x + i * (w / cols.length), y, w / cols.length - 6, h, c, labels ? labels[i] : c)).join('');
/* a row of little bars standing for a line of text */
/* small print: whole sentences in real lines of words, never grey bars. n lines of width w; the text starts at another sentence for each o.from, and always ends with a full one. o.f a face */
const LOREM = ['We open at eight and close when the last loaf is sold.', 'The kettle is on.', 'The door is wide, and the bench by the window is yours for as long as you like.', 'Every week we try one new thing and keep the good ones.', 'Ask at the counter.', 'Write to us, or walk in on your way home.', 'The old mill road ends at our yard, and there is room to turn.', 'Bring a friend.', 'Children are welcome, and so are quiet dogs.', 'We close on Mondays.', 'In summer the tables stand under the lime tree.', 'Come early.', 'What is not sold by six goes to the neighbours.', 'See you there.'];
const linesOf = new Map();
K.lines = (w, n, sz, o = {}) => { const N = LOREM.length, from = Math.abs(o.from || 0) % N, key = [w, n, sz, from, o.f].join(); if (linesOf.has(key)) return linesOf.get(key);
  const tw = t => D.tw(t, { size: sz, face: o.f || 'grot', w: 400 }), wrap = t => { const out = []; let l = ''; for (const x of t.split(' ')) { const m = l ? l + ' ' + x : x; if (l && tw(m) > w) { out.push(l); l = x; } else l = m; } out.push(l); return out; };
  /* take the sentences in turn and pass over one that would run to a line too many; the best start is the one that fills n lines, with a last line that is neither full nor a single word */
  let best = null, mark = -1; for (let s = 0; s < N && mark < 3; s++) { let t = ''; for (let k = 0; k < N; k++) { const m = (t ? t + ' ' : '') + LOREM[(from + s + k) % N]; if (wrap(m).length <= n) t = m; } if (!t) continue; const L = wrap(t), e = tw(L[L.length - 1]) / w, q = (L.length === n ? 2 : L.length / n) + (e < .86 && e > .3 ? 1 : 0); if (q > mark) { mark = q; best = L; } }
  best = best || wrap('Come early.').slice(0, n); linesOf.set(key, best); return best; };
/* what is printed on a pictured thing is no caption: it may be small, and the checks pass over it */
K.print = body => `<g data-print="1">${body}</g>`;
K.textRows = (x, y, w, n, c = K.LINE, gap = 9, hgt = 4, o = {}) => { const sz = Math.max(3, gap * .74), ink = c === K.LINE || c === '#B8BEC6' ? '#6B717B' : c; return K.print(K.lines(w, n, sz, { from: Math.round(x + y), ...o }).map((l, i) => D.t(x, y + i * gap + sz * .72, l, { size: f1(sz), face: o.f || 'grot', w: 400, fill: ink })).join('')); };
/* a headline, set tight in the display face; sz is the size of the type, cap height .71 of it; y is the top of the capitals */
K.head = (x, y, lines, sz, c = K.INK, o = {}) => K.print(lines.map((l, i) => D.t(x, y + sz * .71 + i * sz * (o.lead || 1.02), l, { size: f1(sz), face: o.f || 'grot', w: o.w || 700, fill: c, track: -.02, a: o.a })).join(''));
/* a landscape photograph, drawn: hills in evening light. pal: [sky top, sky low, far, mid, near] */
K.photo = (x, y, w, h, pal) => { const [a, b, c1, c2, c3] = pal || ['#8FB8D6', '#F6D9B8', '#7C93A6', '#4E6B62', '#23392F']; return D.clip(x, y, w, h, D.g(D.r(0, 0, 160, 100, D.grad(a, b, { angle: 90 })) + D.c(118, 44, 8, '#FFF3DC') + D.p('M0 62C22 50 34 40 52 38S84 56 104 48S142 34 160 42V100H0Z', c1) + D.p('M0 76C26 60 46 62 68 70S118 60 160 64V100H0Z', c2) + D.p('M0 92C30 78 66 84 92 88S140 78 160 80V100H0Z', c3), { x: x - (Math.max(w / 160, h / 100) * 160 - w) / 2, y: y - (Math.max(w / 160, h / 100) * 100 - h) / 2, s: Math.max(w / 160, h / 100) })); };
/* a person standing, seen from the side of the road: head, coat, legs. x is the middle, y the top, h the height */
K.person = (x, y, h, c = K.INK) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(h / 100)})" fill="${c}"><ellipse cx="0" cy="7" rx="5.600" ry="7"/><path d="M-4 15H4C10 16 13 19 14 25L17 47C17.500 50 14 51 13 48L10.500 33L11 62H-11L-10.500 33L-13 48C-14 51 -17.500 50 -17 47L-14 25C-13 19 -10 16 -4 15Z"/><path d="M-10 60H-.8L-1.600 96C-1.700 98 -2.600 99 -4.400 99H-9.500C-10.500 99 -10.700 97.500 -9.500 97L-6.800 95.500ZM.8 60H10L6.800 95.500L9.500 97C10.700 97.500 10.500 99 9.500 99H4.400C2.600 99 1.700 98 1.600 96Z"/></g>`;
/* a letter from the spacing alphabet: cap height h, left edge x, top y */
K.glyph = (ch, x, y, h, c = K.INK) => `<path d="${C.glyphPath(ch)}" transform="translate(${f1(x)} ${f1(y)}) scale(${f1(h / 100)})" fill="${c}" fill-rule="evenodd"/>`;
/* a word set from that alphabet with the given gaps (in units of the cap height / 100); returns [svg, width] */
K.setWord = (word, gaps, x, y, h, c = K.INK) => { let px = 0, out = ''; word.split('').forEach((ch, i) => { out += K.glyph(ch, x + px * h / 100, y, h, c); px += C.GLY[ch].w + (i < gaps.length ? gaps[i] : 0); }); return [out, px * h / 100]; };

/* the test bench: a mark large, in one ink on kraft card, and in the real 16 pixels of a browser tab */
K.bench = (sp, L) => { const cap = (x, y, t) => D.t(x, y, t, { size: 13, fill: '#59606B' });
  return { w: 640, h: 470, body: D.r(0, 0, 640, 470, '#FFFFFF') + D.r(20, 20, 400, 430, '#F3F4F2') + K.m(sp, 65, 80, 310, { bg: '#F3F4F2' })
    + D.r(440, 20, 180, 180, '#E9DFC9') + K.m(sp, 475, 55, 110, { mono: K.INK, bg: '#E9DFC9' }) + cap(440, 222, L ? '单色' : 'One colour')
    + D.r(440, 244, 180, 176, '#FFFFFF') + D.r(440, 244, 180, 176, 'none', { stroke: '#DDE1E6', sw: 1 }) + D.px(K.m(sp, 0, 0, 100), 100, 100, 16, 450, 252, 10) + K.m(sp, 604, 428, 16) + cap(440, 442, L ? '16 像素，放大 10 倍' : '16 px, enlarged') }; };

root.KIT = K; if (typeof module !== 'undefined') module.exports = K;
})(typeof globalThis !== 'undefined' ? globalThis : this);
