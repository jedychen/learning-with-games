/* Make Your Mark: the drawing kit. Everything a picture in the game is made of: sheets, captions, dimension lines,
   construction guides, colour chips, and the places a logo has to live (a shop front, a browser tab, a phone, a cup, a card, a bag, a van).
   Pictures always stand on white paper with dark ink, in the light and the dark theme alike, the way an artboard does.
   No DOM: every function returns SVG text. */
(function (root) {
'use strict';
const C = root.MYM || require('./core.js'), MK = root.MK || require('./marks.js'), K = {};
const f1 = v => +(+v).toFixed(2), esc = t => String(t).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
K.INK = '#16181D'; K.MUT = '#5B616B'; K.MAG = '#D6006F'; K.CY = '#0092C7'; K.CYT = '#00779F'; K.YEL = '#FFD400'; K.OK = '#0B7A43'; K.NO = '#C4221A'; K.PAPER = '#FFFFFF'; K.SOFT = '#EEF0F2'; K.LINE = '#C9CDD3';
K.MONO = "ui-monospace, 'SF Mono', Menlo, Consolas, 'PingFang SC', 'Microsoft YaHei', monospace"; K.DISP = "Futura, 'Century Gothic', 'Avenir Next', 'Trebuchet MS', 'PingFang SC', 'Microsoft YaHei', sans-serif"; K.SANS = "-apple-system, 'Helvetica Neue', Arial, 'PingFang SC', 'Microsoft YaHei', sans-serif";

/* a picture: w by h, on paper unless o.bg says otherwise */
K.svg = (w, h, body, o = {}) => `<svg class="k-fig${o.cls ? ' ' + o.cls : ''}" viewBox="0 0 ${w} ${h}" role="img"${o.label ? ` aria-label="${esc(o.label)}"` : ' aria-hidden="true"'}><rect width="${w}" height="${h}" fill="${o.bg || K.PAPER}"/>${body}</svg>`;
/* text. o.sz size, o.a anchor, o.w weight, o.c colour, o.f 'mono' (captions), 'disp' (headlines), 'sans' */
K.t = (x, y, s, o = {}) => `<text x="${f1(x)}" y="${f1(y)}" font-family="${o.f === 'disp' ? K.DISP : o.f === 'sans' ? K.SANS : K.MONO}" font-size="${o.sz || 11}" font-weight="${o.w || (o.f === 'disp' ? 700 : 500)}" text-anchor="${o.a || 'start'}" fill="${o.c || K.MUT}"${o.ls ? ` letter-spacing="${o.ls}"` : ''}${o.rot ? ` transform="rotate(${o.rot} ${f1(x)} ${f1(y)})"` : ''}>${esc(s)}</text>`;
/* a caption in small capitals, the way a standards manual labels a figure */
K.cap = (x, y, s, o = {}) => K.t(x, y, String(s).toUpperCase(), { sz: 10, ls: '.08em', w: 600, ...o });
K.rect = (x, y, w, h, c, o = {}) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${c}"${o.r ? ` rx="${o.r}"` : ''}${o.s ? ` stroke="${o.s}" stroke-width="${o.sw || 1}"` : ''}${o.op != null ? ` opacity="${o.op}"` : ''}${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;
K.line = (x1, y1, x2, y2, c = K.LINE, w = 1, dash) => `<path d="M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}" stroke="${c}" stroke-width="${w}" fill="none"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
K.circ = (cx, cy, r, c, o = {}) => `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" fill="${c}"${o.s ? ` stroke="${o.s}" stroke-width="${o.sw || 1}"` : ''}${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.op != null ? ` opacity="${o.op}"` : ''}/>`;
K.path = (d, c, o = {}) => `<path d="${d}" fill="${o.s ? (o.fill || 'none') : c}"${o.s ? ` stroke="${o.s}" stroke-width="${o.sw || 1}" stroke-linecap="round" stroke-linejoin="round"` : ''}${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.op != null ? ` opacity="${o.op}"` : ''}/>`;
/* a dimension line in magenta with end ticks and a label: what a guideline sheet uses to give a measure */
K.dim = (x1, y1, x2, y2, label, o = {}) => { const hz = Math.abs(y2 - y1) < .5, c = o.c || K.MAG, t = 4, mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  return `<g stroke="${c}" stroke-width="1" fill="none"><path d="M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}"/>${hz ? `<path d="M${f1(x1)} ${f1(y1 - t)}v${2 * t}M${f1(x2)} ${f1(y2 - t)}v${2 * t}"/>` : `<path d="M${f1(x1 - t)} ${f1(y1)}h${2 * t}M${f1(x2 - t)} ${f1(y2)}h${2 * t}"/>`}</g>` + (label == null ? '' : K.t(hz ? mx : mx + (o.side === 'l' ? -6 : 6), hz ? my + (o.side === 'b' ? 13 : -5) : my + 4, label, { sz: o.sz || 10, a: hz ? 'middle' : o.side === 'l' ? 'end' : 'start', c, w: 700 })); };
/* construction guides in cyan */
K.gd = (d, o = {}) => `<path d="${d}" fill="none" stroke="${K.CY}" stroke-width="${o.w || .8}"${o.solid ? '' : ' stroke-dasharray="3 3"'}/>`;
K.grid = (x, y, w, h, step, o = {}) => { let d = ''; for (let i = 0; i <= w / step + .01; i++) d += `M${f1(x + i * step)} ${f1(y)}v${f1(h)}`; for (let j = 0; j <= h / step + .01; j++) d += `M${f1(x)} ${f1(y + j * step)}h${f1(w)}`; return `<path d="${d}" stroke="${o.c || K.CY}" stroke-width="${o.w || .5}" opacity="${o.op || .5}" fill="none"/>`; };
/* crop marks at the corners of a sheet, and the round registration target printers line colours up with */
K.crop = (x, y, w, h, n = 8, g = 3) => `<path d="${[[x, y, -1, -1], [x + w, y, 1, -1], [x, y + h, -1, 1], [x + w, y + h, 1, 1]].map(([px, py, sx, sy]) => `M${f1(px + sx * g)} ${f1(py)}h${sx * n}M${f1(px)} ${f1(py + sy * g)}v${sy * n}`).join('')}" stroke="${K.INK}" stroke-width=".8" fill="none"/>`;
K.reg = (x, y, r = 6, c = K.INK) => `<g stroke="${c}" stroke-width=".9" fill="none"><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * .62)}"/><path d="M${f1(x - r)} ${f1(y)}h${2 * r}M${f1(x)} ${f1(y - r)}v${2 * r}"/></g>`;
/* a pass or fail badge */
K.badge = (x, y, ok, r = 9) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${ok ? K.OK : K.NO}"/>` + (ok ? `<path d="M${f1(x - r * .45)} ${f1(y)}l${f1(r * .32)} ${f1(r * .34)}l${f1(r * .58)}-${f1(r * .68)}" stroke="#FFF" stroke-width="${f1(r * .22)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : `<path d="M${f1(x - r * .38)} ${f1(y - r * .38)}l${f1(r * .76)} ${f1(r * .76)}M${f1(x + r * .38)} ${f1(y - r * .38)}l-${f1(r * .76)} ${f1(r * .76)}" stroke="#FFF" stroke-width="${f1(r * .22)}" stroke-linecap="round"/>`);
/* a colour chip, like one torn from a swatch book: colour above, a white strip with its name below */
K.chip = (x, y, w, h, c, label, o = {}) => `<g><rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="#FFFFFF" stroke="${K.LINE}" rx="2"/><rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h - (label == null ? 0 : 16))}" fill="${c}" rx="2"/>${label == null ? '' : K.t(x + 5, y + h - 5, label, { sz: o.sz || 9, c: K.INK, w: 600 })}</g>`;

/* a symbol at (x, y), size px square. o is passed to the mark (mono, bg, guides) */
K.m = (spec, x, y, size, o = {}) => `<svg x="${f1(x)}" y="${f1(y)}" width="${f1(size)}" height="${f1(size)}" viewBox="0 0 100 100" overflow="visible">${MK.sym(spec, o)}</svg>`;
/* a whole logo with its top left at (x, y) and height h; o.lay picks the version; o.cx centres it on x instead */
K.lock = (spec, x, y, h, o = {}) => { const [W, H] = MK.size(spec, o.lay), w = h * W / H; return MK.svg(spec, { ...o, nest: 1, x: o.cx ? x - w / 2 : x, y, h }); };
K.lockW = (spec, h, lay) => { const [W, H] = MK.size(spec, lay); return h * W / H; };
/* the symbol to use where only a small square is left: the symbol itself, the emblem's picture alone, or the first letter of a wordmark */
K.icon = spec => (spec.k === 'word' ? { k: 'letter', ini: String(spec.name)[0], font: spec.font, wt: 800, box: 'none', c: spec.c } : spec.k === 'emb' ? { k: 'pict', g: spec.g, w: spec.w || 10, box: 'none', c: spec.c } : spec);
/* the symbol reversed out of its own colour, for an app tile */
K.tile = spec => { const i = K.icon(spec); return i.box && i.box !== 'none' && i.solid !== 0 ? i : { ...i, box: 'round', solid: 1, knock: 1, pc: null, ex: [] }; };

/* ---------- where a logo lives ---------- */
/* a shop front, w wide (its height is .72 w). The sign carries the logo. */
K.shop = (spec, x, y, w, o = {}) => { const h = w * .72, c = spec.c || K.INK, on = C.on(c), wall = o.wall || '#F1ECE3', sh = h * .2, lay = MK.lay(spec, o.lay || (spec.name ? 'h' : 'icon')), lh = sh * .56, lw = K.lockW(spec, lh, lay), fit = Math.min(1, (w * .8) / lw);
  return `<g transform="translate(${f1(x)} ${f1(y)})">${K.rect(0, 0, w, h, wall)}${K.rect(0, h * .9, w, h * .1, '#C9CDD3')}
    ${K.rect(w * .04, h * .08, w * .92, sh, o.signBg || '#FFFFFF', { s: K.INK, sw: 1.2 })}${K.lock(spec, w / 2, h * .08 + (sh - lh * fit) / 2, lh * fit, { lay, cx: 1, mono: o.mono, bg: o.signBg || '#FFFFFF' })}
    ${K.rect(w * .04, h * .32, w * .92, h * .07, c)}${[0, 1, 2, 3, 4, 5, 6, 7].map(i => K.rect(w * (.04 + i * .115), h * .32, w * .0575, h * .07, on, { op: .28 })).join('')}
    ${K.rect(w * .08, h * .44, w * .5, h * .4, '#DCEAF2', { s: K.INK, sw: 1.2 })}${K.line(w * .33, h * .44, w * .33, h * .84, K.INK, 1)}${K.rect(w * .66, h * .44, w * .24, h * .46, c, { s: K.INK, sw: 1.2 })}${K.circ(w * .7, h * .68, w * .012, on)}
    ${K.m(K.icon(spec), w * .74, h * .5, w * .08, { mono: on, bg: c })}</g>`; };
/* a browser tab with the mark as its 16 px icon; the strip is w wide and 30 high, the icon is drawn at its true size */
K.tab = (spec, x, y, w, title, o = {}) => `<g transform="translate(${f1(x)} ${f1(y)})">${K.rect(0, 0, w, 30, '#DDE1E6', { r: 6 })}<path d="M8 30V10a6 6 0 0 1 6-6H${f1(w * .76)}a6 6 0 0 1 6 6V30Z" fill="#FFFFFF"/>${K.m(K.icon(spec), 16, 9, 16, o)}${K.t(38, 21, title || '', { sz: 10, f: 'sans', c: K.INK })}${K.t(w * .76 - 5, 21, '×', { sz: 12, f: 'sans', a: 'end' })}${K.rect(w * .82, 10, w * .13, 14, '#C9CDD3', { r: 4 })}</g>`;
/* a phone home screen, h high; the brand's app sits among grey ones */
K.phone = (spec, x, y, h, o = {}) => { const w = h * .5, u = w * .19, g = w * .06, x0 = (w - 4 * u - 3 * g) / 2, t = K.tile(spec); let apps = '';
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const ax = x0 + c * (u + g), ay = h * .12 + r * (u + g * 1.6); apps += r === 1 && c === 1 ? K.m(t, ax, ay, u, { bg: '#FFFFFF', mono: o.mono }) : K.rect(ax, ay, u, u, ['#C9CDD3', '#B8BEC6', '#D7DADF'][(r * 3 + c) % 3], { r: u * .24 }); }
  return `<g transform="translate(${f1(x)} ${f1(y)})">${K.rect(0, 0, w, h, K.INK, { r: w * .14 })}${K.rect(w * .04, w * .04, w * .92, h - w * .08, '#F4F5F7', { r: w * .1 })}${K.rect(w * .36, w * .07, w * .28, w * .05, K.INK, { r: w * .025 })}${apps}${K.rect(w * .1, h * .8, w * .8, u * 1.3, '#E3E6EA', { r: u * .4 })}</g>`; };
/* a paper cup, h high: dark lid, the mark printed on the white wall, one block of the brand colour at the foot. A brand that sells tea (spec.tea, or Morrowleaf the tea house) gets a tea bag tag over the rim. */
K.cup = (spec, x, y, h, o = {}) => { const w = h * .7, c = spec.c || K.INK, ink = o.mono ? (typeof o.mono === 'string' ? o.mono : K.INK) : c, ex = v => w * (.06 + .14 * (v - .12) / .88), body = `M${f1(w * .06)} ${f1(h * .12)}H${f1(w * .94)}L${f1(w * .8)} ${f1(h)}H${f1(w * .2)}Z`;
  return `<g transform="translate(${f1(x)} ${f1(y)})"><path d="${body}" fill="#FBFAF7"/><path d="M${f1(ex(.7))} ${f1(h * .7)}H${f1(w - ex(.7))}L${f1(w * .8)} ${f1(h)}H${f1(w * .2)}Z" fill="${ink}"/><path d="${body}" fill="none" stroke="${K.INK}" stroke-width="1.2"/>${K.rect(w * .1, 0, w * .8, h * .06, K.INK, { r: 2 })}${K.rect(0, h * .04, w, h * .09, K.INK, { r: 3 })}${K.m(K.icon(spec), w * .5 - h * .15, h * .27, h * .3, { mono: o.mono, bg: '#FBFAF7' })}${spec.tea || spec.name === 'Morrowleaf' ? `<path d="M${f1(w * .78)} ${f1(h * .13)}v${f1(h * .2)}" stroke="${K.INK}" stroke-width=".8" fill="none"/>${K.rect(w * .7, h * .33, w * .16, h * .12, ink, { r: 1.5 })}` : ''}</g>`; };
/* a business card, w wide */
K.card = (spec, x, y, w, o = {}) => { const h = w * .58, lay = MK.lay(spec, o.lay || (spec.name ? 'h' : 'icon')), lh = h * .26, lw = K.lockW(spec, lh, lay), k = Math.min(1, w * .6 / lw);
  return `<g transform="translate(${f1(x)} ${f1(y)})">${K.rect(2, 3, w, h, '#000000', { op: .12, r: 3 })}${K.rect(0, 0, w, h, '#FFFFFF', { s: K.LINE, r: 3 })}${K.lock(spec, w * .1, h * .14, lh * k, { lay, mono: o.mono })}${[0, 1, 2].map(i => K.rect(w * .1, h * (.62 + i * .1), w * [.42, .34, .5][i], h * .035, i ? K.LINE : K.MUT)).join('')}</g>`; };
/* a cloth bag, h high: one colour only, as screen printing on cloth usually is */
K.tote = (spec, x, y, h, o = {}) => { const w = h * .8, ink = o.mono || spec.c || K.INK;
  return `<g transform="translate(${f1(x)} ${f1(y)})"><path d="M${f1(w * .3)} ${f1(h * .3)}V${f1(h * .12)}a${f1(w * .2)} ${f1(w * .2)} 0 0 1 ${f1(w * .4)} 0V${f1(h * .3)}" fill="none" stroke="#C8B79A" stroke-width="${f1(w * .045)}"/>${K.rect(w * .06, h * .28, w * .88, h * .7, '#EFE6D5', { s: '#C8B79A', sw: 1.2, r: 2 })}${K.m(K.icon(spec), w * .5 - h * .18, h * .44, h * .36, { mono: ink, bg: '#EFE6D5' })}</g>`; };
/* a delivery van, w wide */
K.van = (spec, x, y, w, o = {}) => { const h = w * .5, c = spec.c || K.INK, lay = MK.lay(spec, o.lay || (spec.name ? 'h' : 'icon')), lh = h * .26, lw = K.lockW(spec, lh, lay), k = Math.min(1, w * .5 / lw);
  return `<g transform="translate(${f1(x)} ${f1(y)})"><path d="M0 ${f1(h * .1)}H${f1(w * .66)}V${f1(h * .82)}H0Z" fill="#FFFFFF" stroke="${K.INK}" stroke-width="1.2"/><path d="M${f1(w * .66)} ${f1(h * .3)}H${f1(w * .84)}L${f1(w)} ${f1(h * .56)}V${f1(h * .82)}H${f1(w * .66)}Z" fill="${c}" stroke="${K.INK}" stroke-width="1.2"/><path d="M${f1(w * .7)} ${f1(h * .36)}H${f1(w * .82)}L${f1(w * .93)} ${f1(h * .55)}H${f1(w * .7)}Z" fill="#DCEAF2"/>${K.lock(spec, w * .33, h * .32 + (lh - lh * k) / 2, lh * k, { lay, cx: 1, mono: o.mono })}${[.18, .8].map(p => K.circ(w * p, h * .84, h * .13, K.INK) + K.circ(w * p, h * .84, h * .05, '#C9CDD3')).join('')}</g>`; };
/* a round social picture, r radius, with a name bar beside it */
K.avatar = (spec, x, y, r, o = {}) => { const c = spec.c || K.INK, i = K.icon(spec); return `<g>${K.circ(x, y, r, c)}${K.m({ ...i, box: 'none', pc: null, ex: [] }, x - r * .62, y - r * .62, r * 1.24, { mono: C.on(c), bg: c })}${K.rect(x + r + 8, y - 8, r * 2.4, 6, K.MUT)}${K.rect(x + r + 8, y + 3, r * 1.6, 5, K.LINE)}</g>`; };
/* a tall building with the mark on its roof sign, to show the far end of the scale */
K.tower = (spec, x, y, h, o = {}) => { const w = h * .46, c = spec.c || K.INK; let win = ''; for (let r = 0; r < 9; r++) for (let k = 0; k < 4; k++) win += K.rect(w * (.14 + k * .2), h * (.3 + r * .072), w * .12, h * .04, '#DCEAF2');
  return `<g transform="translate(${f1(x)} ${f1(y)})">${K.rect(w * .06, h * .24, w * .88, h * .76, '#D7DADF')}${win}${K.rect(w * .2, h * .02, w * .6, h * .2, '#FFFFFF', { s: K.INK, sw: 1 })}${K.m(K.icon(spec), w * .5 - h * .08, h * .04, h * .16, { mono: o.mono })}${K.line(w * .3, h * .22, w * .3, h * .24, K.INK, 1.5)}${K.line(w * .7, h * .22, w * .7, h * .24, K.INK, 1.5)}</g>`; };
/* a rubber stamp print: one flat colour, slightly turned */
K.stamp = (spec, x, y, size, ink = '#1F3A93', rot = -8) => `<g transform="rotate(${rot} ${f1(x + size / 2)} ${f1(y + size / 2)})" opacity=".88">${K.m(K.icon(spec), x, y, size, { mono: ink })}</g>`;

/* The mark drawn at its true size of n px and shown enlarged, pixel by pixel. The page turns this into a small canvas (see px in app.js):
   it is the only honest way to show what 16 px does to a drawing. o.lay picks the version, o.mag the enlargement, o.mono and o.bg as for a mark. */
K.px = (spec, n = 16, o = {}) => { const lay = o.lay || 'icon', s = lay === 'icon' ? K.icon(spec) : spec, [W, H] = MK.size(s, lay), w = Math.max(1, Math.round(n * W / H)), mag = o.mag || 6;
  return `<span class="k-px" data-w="${w}" data-h="${n}" data-svg="${esc(MK.svg(s, { lay, w, h: n, mono: o.mono, bg: o.bg, ground: o.bg || '#FFFFFF' }))}" style="width:${w * mag}px;height:${n * mag}px"></span>`; };
/* the brand's colours as a strip of chips */
K.palette = (cols, x, y, w, h, labels) => cols.map((c, i) => K.chip(x + i * (w / cols.length), y, w / cols.length - 6, h, c, labels ? labels[i] : c)).join('');
/* a row of little bars standing for a line of text */
K.textRows = (x, y, w, n, c = K.LINE, gap = 9, hgt = 4) => Array.from({ length: n }, (_, i) => K.rect(x, y + i * gap, w * (i === n - 1 ? .6 : 1), hgt, c)).join('');
/* a letter from the spacing alphabet: cap height h, left edge x, top y */
K.glyph = (ch, x, y, h, c = K.INK) => `<path d="${C.glyphPath(ch)}" transform="translate(${f1(x)} ${f1(y)}) scale(${f1(h / 100)})" fill="${c}" fill-rule="evenodd"/>`;
/* a word set from that alphabet with the given gaps (in units of the cap height / 100); returns [svg, width] */
K.setWord = (word, gaps, x, y, h, c = K.INK) => { let px = 0, out = ''; word.split('').forEach((ch, i) => { out += K.glyph(ch, x + px * h / 100, y, h, c); px += C.GLY[ch].w + (i < gaps.length ? gaps[i] : 0); }); return [out, px * h / 100]; };

root.KIT = K; if (typeof module !== 'undefined') module.exports = K;
})(typeof globalThis !== 'undefined' ? globalThis : this);
