/* The plane: one way of drawing arrows, grids and shapes, used for every picture in the game.
   A picture is plain data:
   { r: 5,                              half-width of the view, in grid squares
     m: [[a, b], [c, d]],               draw the grid as this matrix moves it
     basis: true,                       draw where î and ĵ land (needs m)
     shape: 'F' | 'square',             draw this shape as m moves it
     ghost: { m, shape },               a dashed outline to match
     polys: [{ pts, c, o }],  dots: [[x, y]],  lines: [{ a, b, c, dash, w }],
     vecs: [{ v, from, c, lab, dash, id }],     an arrow; with an id its tip can be dragged
     pts:  [{ p, c, lab, id, ring }],            a point; with an id it can be dragged
     snap: { id: step } }                         how finely each handle moves (default 1)                    */
(function (root) {
'use strict';
const S = 600, COL = { i: 'var(--ci)', j: 'var(--cj)', u: 'var(--cu)', v: 'var(--cv)', w: 'var(--ink)', t: 'var(--ct)', g: 'var(--cg)', y: 'var(--cy)', r: 'var(--bad)', k: 'var(--good)' };
const f = x => (Math.round(x * 10) / 10).toString(), col = c => COL[c] || c || COL.w;
function draw(sp, o = {}) { const r = sp.r || 5, u = S / (2 * r), k = o.small ? 2.1 : 1, px = v => [S / 2 + v[0] * u, S / 2 - v[1] * u], P = v => px(v).map(f).join(' '), out = [];
  /* the paper's own grid */
  let g = ''; for (let i = -r; i <= r; i++) if (i) g += `M${f(S / 2 + i * u)} 0V${S}M0 ${f(S / 2 + i * u)}H${S}`;
  out.push(`<path d="${g}" stroke="var(--grid)" stroke-width="${k}" fill="none"/><path d="M${S / 2} 0V${S}M0 ${S / 2}H${S}" stroke="var(--axis)" stroke-width="${1.6 * k}" fill="none"/>`);
  if (!o.small && !sp.m) { let t = ''; for (let i = -r + 1; i < r; i++) if (i) t += `<text x="${f(S / 2 + i * u)}" y="${S / 2 + 17}" text-anchor="middle">${i < 0 ? '−' + -i : i}</text><text x="${S / 2 - 7}" y="${f(S / 2 - i * u + 4.5)}" text-anchor="end">${i < 0 ? '−' + -i : i}</text>`; out.push(`<g class="tick">${t}</g>`); }
  /* the grid as the matrix moves it */
  if (sp.m) { const A = LA.ap, m = sp.m, N = 14; let d = '', d0 = ''; for (let i = -N; i <= N; i++) { const s = `M${P(A(m, [i, -N]))}L${P(A(m, [i, N]))}M${P(A(m, [-N, i]))}L${P(A(m, [N, i]))}`; if (i) d += s; else d0 = s; }
    out.push(`<path d="${d}" stroke="var(--cu)" stroke-width="${1.2 * k}" fill="none" opacity=".42"/><path d="${d0}" stroke="var(--cu)" stroke-width="${2.2 * k}" fill="none" opacity=".7"/>`); }
  for (const p of sp.polys || []) out.push(`<path d="M${p.pts.map(P).join('L')}z" fill="${col(p.c)}" fill-opacity="${p.o == null ? .3 : p.o}" stroke="${col(p.c)}" stroke-width="${(p.w == null ? 1.5 : p.w) * k}" stroke-linejoin="round"/>`);
  if (sp.shape && sp.m) out.push(`<path d="M${LA.SHAPES[sp.shape].map(q => P(LA.ap(sp.m, q))).join('L')}z" fill="var(--cy)" fill-opacity=".82" stroke="var(--ink)" stroke-width="${2 * k}" stroke-linejoin="round"/>`);
  if (sp.ghost) out.push(`<path d="M${LA.SHAPES[sp.ghost.shape || 'F'].map(q => P(LA.ap(sp.ghost.m, q))).join('L')}z" fill="var(--ct)" fill-opacity=".1" stroke="var(--ct)" stroke-width="${3 * k}" stroke-dasharray="${9 * k} ${7 * k}" stroke-linejoin="round"/>`);
  if (sp.dots) out.push(`<g fill="var(--cu)" opacity=".5">${sp.dots.map(q => { const [x, y] = px(q); return `<circle cx="${f(x)}" cy="${f(y)}" r="${4 * k}"/>`; }).join('')}</g>`);
  for (const l of sp.lines || []) out.push(`<path d="M${P(l.a)}L${P(l.b)}" stroke="${col(l.c)}" stroke-width="${(l.w || 3) * k}" stroke-linecap="round" fill="none"${l.dash ? ` stroke-dasharray="${8 * k} ${8 * k}"` : ''}${l.o ? ` opacity="${l.o}"` : ''}/>`);
  const arrow = a => { const from = a.from || [0, 0], [x1, y1] = px(from), [x2, y2] = px(LA.add(from, a.v)), d = Math.hypot(x2 - x1, y2 - y1), c = col(a.c), w = (a.w || 5) * k; if (d < 3) return `<circle cx="${f(x2)}" cy="${f(y2)}" r="${w}" fill="${c}"/>`;
    const ux = (x2 - x1) / d, uy = (y2 - y1) / d, h = Math.min(19 * k, d * .6), bx = x2 - ux * h, by = y2 - uy * h, hw = h * .52;
    return `<path d="M${f(x1)} ${f(y1)}L${f(bx)} ${f(by)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${a.dash ? ` stroke-dasharray="${2 * k} ${10 * k}"` : ''}/><path d="M${f(x2)} ${f(y2)}L${f(bx - uy * hw)} ${f(by + ux * hw)}L${f(bx + uy * hw)} ${f(by - ux * hw)}z" fill="${c}"/>` + (a.lab && !o.small ? `<text class="lab" x="${f(x2 + ux * 22 - uy * 6)}" y="${f(y2 + uy * 22 + ux * 6 + 7)}" text-anchor="middle" fill="${c}">${a.lab}</text>` : ''); };
  const vecs = (sp.vecs || []).slice(); if (sp.basis && sp.m) { const [i, j] = LA.cols(sp.m); vecs.unshift({ v: i, c: 'i', lab: sp.plain ? '' : 'î', id: sp.hi }, { v: j, c: 'j', lab: sp.plain ? '' : 'ĵ', id: sp.hj }); }
  const grips = [];
  for (const a of vecs) { if (a.id) grips.push([LA.add(a.from || [0, 0], a.v), a.c]); out.push(arrow(a)); }
  for (const p of sp.pts || []) { const [x, y] = px(p.p), c = col(p.c); if (p.id) grips.push([p.p, p.c]);
    out.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${(p.r || 8) * k}" fill="${p.ring ? 'var(--paper)' : c}" stroke="${p.ring ? c : 'var(--paper)'}" stroke-width="${(p.ring ? 4 : 2) * k}"/>` + (p.lab && !o.small ? `<text class="lab" x="${f(x + 14)}" y="${f(y - 12)}" fill="${c}">${p.lab}</text>` : '')); }
  if (!o.small) for (const [q, c] of grips) { const [x, y] = px(q); out.push(`<circle class="grip" cx="${f(x)}" cy="${f(y)}" r="19" fill="${col(c)}" fill-opacity=".16" stroke="${col(c)}" stroke-width="2.5"/>`); }
  return out.join(''); }
const svg = (sp, o = {}) => `<svg class="plane${o.small ? ' small' : ''}" viewBox="0 0 ${S} ${S}" ${o.small ? 'aria-hidden="true"' : 'role="img"'}>${draw(sp, o)}</svg>`;
/* the handles of a picture: [id, where it is, what its value is measured from] */
const handles = sp => { const h = []; if (sp.basis && sp.m) { const [i, j] = LA.cols(sp.m); if (sp.hi) h.push([sp.hi, i, [0, 0]]); if (sp.hj) h.push([sp.hj, j, [0, 0]]); }
  for (const a of sp.vecs || []) if (a.id) h.push([a.id, LA.add(a.from || [0, 0], a.v), a.from || [0, 0]]); for (const p of sp.pts || []) if (p.id) h.push([p.id, p.p, [0, 0]]); return h; };
/* Puts a live picture into el. get() returns the picture; onDrag(id, value) is called as a handle moves. */
function mount(el, get, onDrag, onEnd) { let drag = null; const paint = () => { const s = el.querySelector('svg'); if (s) s.innerHTML = draw(get()); else el.innerHTML = svg(get()); };
  const at = e => { const b = el.querySelector('svg').getBoundingClientRect(), sp = get(), r = sp.r || 5; return [((e.clientX - b.left) / b.width * 2 - 1) * r, (1 - (e.clientY - b.top) / b.height * 2) * r]; };
  el.addEventListener('pointerdown', e => { const sp = get(), p = at(e), b = el.querySelector('svg').getBoundingClientRect(), lim = 46 / b.width * 2 * (sp.r || 5); let best = null;
    for (const h of handles(sp)) { const d = LA.len(LA.sub(h[1], p)); if (d < lim && (!best || d < best[3])) best = [...h, d]; } if (!best) return; drag = best; el.setPointerCapture(e.pointerId); el.classList.add('dragging'); e.preventDefault(); });
  el.addEventListener('pointermove', e => { if (!drag) return; const sp = get(), r = sp.r || 5, st = (sp.snap || {})[drag[0]] || 1, p = at(e).map(x => Math.max(-r, Math.min(r, Math.round(x / st) * st))), v = LA.sub(p, drag[2]); if (drag[4] && LA.eq(drag[4], v)) return; drag[4] = v; onDrag(drag[0], v); paint(); });
  const up = () => { if (!drag) return; drag = null; el.classList.remove('dragging'); if (onEnd) onEnd(); }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  paint(); return { paint }; }
/* runs step(t) from 0 to 1 over ms milliseconds */
function tween(ms, step, done) { if (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches || !ms) { step(1); if (done) done(); return () => {}; } let stop = false; const t0 = performance.now(), ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
  const tick = now => { if (stop) return; const t = Math.min(1, (now - t0) / ms); step(ease(t)); if (t < 1) requestAnimationFrame(tick); else if (done) done(); }; requestAnimationFrame(tick); return () => { stop = true; }; }
root.PLANE = { svg, draw, mount, tween, handles }; if (typeof module !== 'undefined') module.exports = root.PLANE;
})(typeof globalThis !== 'undefined' ? globalThis : this);
