/* Finds stock terms in whatever the app draws, makes them clickable, and explains them in a side panel. */
(function (root) {
'use strict';
const { D, C } = TERMS, P = ATLAS.P; let H = null, trail = [], from = null;
const L = a => a[H.lang()], say = (k, ...a) => L(C.gl[k]).replace('{0}', a[0]);
const byAlias = new Map(), esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), latin = /[A-Za-z0-9]/;
const list = []; const add = (src, id, caps) => { byAlias.set(src.replace(/\\/g, '').toLowerCase(), { id, caps }); list.push(src); };
for (const id in D) for (const a of D[id].a) add(a, id, /^[A-Z0-9\\+ ]+$/.test(a) && a);
/* The 60 shapes already have their own texts, so their names open those. "双重底（W底）" also answers to each half. */
for (const id in P) for (const full of P[id].n) for (const a of new Set([full, ...full.split(/[（）()]/).map(x => x.trim())])) if (a.length > 1 && a !== 'spike' && !byAlias.has(a.toLowerCase())) add(esc(a), 'p:' + id);
list.sort((a, b) => b.length - a.length);
const NOT = '(?! (?:falling|making|trading|rising|going|buying|selling|using|there|here|and watch))';
const RX = new RegExp([...list.map(a => (latin.test(a[0]) ? '(?<![A-Za-z0-9])' : '') + a + (latin.test(a.at(-1)) ? (a === 'stop' ? NOT : '') + '(?![A-Za-z0-9])' : '')), D.rr.rx].join('|'), 'gi');
const find = w => { const q = byAlias.get(w.toLowerCase()); if (!q) return /R$/.test(w) ? 'rr' : null; if (q.caps && w !== q.caps.replace(/\\/g, '')) return null; const d = D[q.id]; return d && (d.v && d.v !== H.view() || d.not === H.view()) ? null : q.id; };
const SKIP = 'button,a,select,input,textarea,script,style,svg,canvas,h1,header,[data-t],.stat b,.term,.noterm,.pls', BLOCK = 'p,li,td,th,dt,dd,h2,h3,h4,label,legend,.note,.sl,.stat,.ck,.say,div,section,main';
function link(rootEl) { if (!rootEl || rootEl.nodeType !== 1 && rootEl.nodeType !== 3) return; const base = rootEl.nodeType === 3 ? rootEl.parentElement : rootEl; if (!base || base.closest(SKIP)) return;
  const w = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT), nodes = rootEl.nodeType === 3 ? [rootEl] : []; while (w.nextNode()) nodes.push(w.currentNode);
  const own = base.closest('#gl') && trail.at(-1);
  for (const n of nodes) { const el = n.parentElement; if (!el || !n.data.trim() || el.closest(SKIP)) continue; const box = el.closest(BLOCK) || el, seen = new Set([...box.querySelectorAll('.term')].map(x => x.dataset.term)); RX.lastIndex = 0; let m, at = 0, f = null;
    while ((m = RX.exec(n.data))) { const id = find(m[0]); if (!id || id === own || seen.has(id)) continue; seen.add(id); f = f || document.createDocumentFragment(); f.append(n.data.slice(at, m.index)); const b = document.createElement('span'); b.className = 'term'; b.dataset.term = id; b.setAttribute('role', 'button'); b.tabIndex = 0; b.textContent = m[0]; f.append(b); at = m.index + m[0].length; }
    if (f) { f.append(n.data.slice(at)); n.replaceWith(f); } } }
const ob = new MutationObserver(ms => { const els = new Set(); for (const m of ms) for (const n of m.addedNodes) if (n.isConnected) els.add(n); els.forEach(link); ob.takeRecords(); });

const row = (k, x) => x ? `<h3>${say(k)}</h3><p>${L(x)}</p>` : '';
function body(id) { if (id.startsWith('p:')) { const p = P[id.slice(2)]; return [p.n, `<div class="gls">${H.schem(p)}</div>${row('look', p.look)}${row('mind', p.why)}${row('use', p.act)}`, ['pattern', 'neck', 'break']]; }
  const d = D[id], now = d.tool && H.now(d.tool); return [d.n, `<p>${L(d.w)}</p><div class="like"><h3>${say('like')}</h3><p>${L(d.m)}</p></div>${now ? `<h3>${say('now')}</h3><p class="note">${now}</p>` : ''}${row('use', d.u)}${row('buy', d.b)}${row('sell', d.s)}${row('trap', d.t)}`, d.r]; }
function open(id, push = true) { let el = document.getElementById('gl'); const host = document.querySelector('dialog[open]') || document.body; if (push && trail.at(-1) !== id) trail.push(id); if (H.seen) H.seen(id);
  if (!el || el.parentElement !== host) { if (el) el.remove(); el = document.createElement('aside'); el.id = 'gl'; el.setAttribute('role', 'complementary'); host.append(el); }
  const [n, html, rel] = body(id), other = n[1 - H.lang()]; el.setAttribute('aria-label', L(n));
  el.innerHTML = `<div class="glh"><div><h2 tabindex="-1">${L(n)}</h2>${other !== L(n) ? `<small lang="${H.lang() ? 'en' : 'zh-CN'}">${other}</small>` : ''}</div><button class="btn" data-gl="x">${say('close')}</button></div><div class="glb">${html}<h3>${say('rel')}</h3><div class="chips">${trail.length > 1 ? `<button class="btn" data-gl="b">← ${say('back')}</button>` : ''}${rel.map(r => `<button class="btn" data-gl="${r}">${L(D[r].n)}</button>`).join('')}</div></div>`;
  document.body.classList.add('glo'); el.querySelector('h2').focus({ preventScroll: true }); H.moved(); }
function close(back = true) { const el = document.getElementById('gl'); if (!el) return; el.remove(); trail = []; document.body.classList.remove('glo'); if (back) { if (from && from.isConnected) from.focus({ preventScroll: true }); else { const c = document.getElementById('cv'); if (c) c.focus({ preventScroll: true }); } } from = null; H.moved(); }
document.addEventListener('click', e => { const t = e.target.closest('[data-term]'), g = e.target.closest('[data-gl]'); if (g) { const k = g.dataset.gl; if (k === 'x') close(); else if (k === 'b') { trail.pop(); open(trail.at(-1), false); } else open(k); return; }
  if (t) { if (!t.closest('#gl')) { from = t; trail = []; } open(t.dataset.term); return; }
  if (e.target.isConnected && !e.target.closest('#gl') && H.view() !== 'desk') close(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('gl')) { e.preventDefault(); e.stopPropagation(); close(); return; } const t = e.target.closest && e.target.closest('span.term'); if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); t.click(); } });
root.GLOSS = { start(h) { H = h; for (const q of ['main', 'dialog', 'footer']) ob.observe(document.querySelector(q), { childList: true, subtree: true }); ob.observe(document.body, { childList: true }); }, open, close, refresh() { if (document.getElementById('gl')) open(trail.at(-1), false); }, find(text) { const o = []; let m; RX.lastIndex = 0; while ((m = RX.exec(text))) { const id = find(m[0]); if (id) o.push([m[0], id]); } return o; } };
})(globalThis);
