/* Draws a page (see core.js for what a page is) and measures what the browser really laid out. */
/* A rect may carry `art`: the inside of an SVG drawn in a box w by h. It is a picture on the page: the checks see only its box and its colour. */
(function (root) {
'use strict';
const G = root.GD, V = {}, AL = { l: ['left', '0'], c: ['center', '-50%'], r: ['right', '-100%'] };
V.el = (e, lang) => { const d = document.createElement('div'); d.className = 'el'; d.dataset.id = e.id; const rot = e.rot ? ` rotate(${e.rot}deg)` : '';
  if (e.type === 'rect') { d.style.cssText = `left:${e.x}px;top:${e.y}px;width:${e.w}px;height:${e.h}px;${e.line ? `border:${e.line}px solid ${e.color};box-sizing:border-box` : `background:${e.color}`};border-radius:${e.r || 0}px;${rot ? `transform:${rot}` : ''}`; d.classList.add('bx'); if (e.art) { d.style.background = 'none'; d.style.border = '0'; d.innerHTML = `<svg viewBox="0 0 ${e.w} ${e.h}" width="${e.w}" height="${e.h}" style="display:block;overflow:visible" aria-hidden="true">${e.art}</svg>`; } return d; }
  d.classList.add('tx'); d.textContent = G.txt(e, lang); const [ta, tr] = AL[e.align || 'l'];
  d.style.cssText = `left:${e.x}px;top:${e.y}px;font:${e.font === 'cond' || e.font === 'display' || e.font === 'script' ? 400 : e.weight} ${e.size}px/${e.lead || 1.2} ${G.face(e.font)};font-kerning:normal;color:${e.color};letter-spacing:${e.track || 0}em;text-align:${ta};white-space:${e.w ? 'pre-wrap' : 'pre'};${e.w ? `width:${e.w}px;` : ''}transform:translateX(${tr})${rot}`; return d; };
/* a page scaled to `width` pixels */
V.page = (doc, lang, width) => { const k = width / doc.w, pg = document.createElement('div'), inner = document.createElement('div'); pg.className = 'pg'; pg.style.cssText = `width:${width}px;height:${doc.h * k}px;background:${doc.bg}`; inner.className = 'pgi'; inner.style.cssText = `width:${doc.w}px;height:${doc.h}px;transform:scale(${k})`; for (const e of doc.els) inner.append(V.el(e, lang)); pg.append(inner); pg.k = k; return pg; };
/* the boxes the browser made, in page units: the same shape of answer as GD.boxes */
V.measure = (pg, doc, lang) => { const B = {}; for (const e of doc.els) { if (e.type === 'rect') { B[e.id] = { x: e.x, y: e.y, w: e.w, h: e.h }; continue; } const n = pg.querySelector(`[data-id="${e.id}"]`), w = n.offsetWidth, h = n.offsetHeight, lines = Math.max(1, Math.round(h / (e.size * (e.lead || 1.2)))), chars = G.txt(e, lang).replace(/\n/g, '').length;
    B[e.id] = { x: e.align === 'c' ? e.x - w / 2 : e.align === 'r' ? e.x - w : e.x, y: e.y, w, h, lines, cpl: lines >= 2 ? chars / (lines - .5) : chars }; } return B; };
/* outlines around the elements a check points at */
V.mark = (pg, B, ids, cls = 'mk') => { pg.querySelectorAll('.' + cls).forEach(n => n.remove()); const inner = pg.querySelector('.pgi'); for (const id of ids) { const b = B[id]; if (!b) continue; const m = document.createElement('div'); m.className = cls; m.style.cssText = `left:${b.x - 3}px;top:${b.y - 3}px;width:${b.w + 6}px;height:${b.h + 6}px`; inner.append(m); } };
/* the grid lines of a page that has a grid */
V.grid = (pg, doc) => { const g = G.grid(doc); if (!g) return; const inner = pg.querySelector('.pgi'), box = document.createElement('div'); box.className = 'gridl'; for (let i = 0; i < g.xs.length; i++) for (let j = 0; j < g.ys.length; j++) { const c = document.createElement('i'); c.style.cssText = `left:${g.xs[i]}px;top:${g.ys[j]}px;width:${g.cw}px;height:${g.rh}px`; box.append(c); } inner.prepend(box); };
/* the largest width at which n pages of this shape fit into a box */
V.fit = (box, doc, n = 1, gap = 24) => Math.max(120, Math.floor(Math.min((box.clientWidth - gap * (n + 1)) / n, (box.clientHeight - gap * 2) * doc.w / doc.h)));
/* glide a page that is already on screen into another state of the same page (elements are matched by name) */
V.morph = (pg, doc, lang) => { pg.classList.add('anim'); pg.style.background = doc.bg; const inner = pg.querySelector('.pgi'), keep = new Set(doc.els.map(e => e.id)); for (const n of [...inner.children]) if (n.classList.contains('el') && !keep.has(n.dataset.id)) n.remove();
  for (const e of doc.els) { const n = [...inner.children].find(c => c.dataset && c.dataset.id === e.id), f = V.el(e, lang); if (!n) { inner.append(f); continue; } if (e.art || n.firstElementChild) { n.replaceWith(f); continue; } n.style.cssText = f.style.cssText; if (e.type !== 'rect' && n.textContent !== f.textContent) n.textContent = f.textContent; } };
/* measure a page without showing it (a page that is gliding cannot be measured: its sizes are still on the way) */
V.measureDoc = (doc, lang) => { const pg = V.page(doc, lang, doc.w); pg.style.cssText += ';position:absolute;left:-9999px;top:0;visibility:hidden'; document.body.append(pg); const B = V.measure(pg, doc, lang); pg.remove(); return B; };
root.VIEW = V;
})(globalThis);
