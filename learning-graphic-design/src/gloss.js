/* Makes design terms in any text clickable and explains them in a side panel. */
(function (root) {
'use strict';
const D = root.TERMS; let H = null, trail = [], from = null;
const L = a => a[H.lang()], latin = /[A-Za-z]/, esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), by = new Map(), list = [];
for (const id in D) for (const a of D[id].a) { by.set(a.toLowerCase(), id); list.push(a); }
list.sort((a, b) => b.length - a.length);
const RX = new RegExp(list.map(a => (latin.test(a[0]) ? '(?<![A-Za-z])' : '') + esc(a) + (latin.test(a.at(-1)) ? '(?![A-Za-z])' : '')).join('|'), 'gi');
const SKIP = 'button,a,select,input,textarea,label,script,style,svg,canvas,h1,header,.pg,.term,.noterm,.eyebox,.kern,.runbar,.tabs,.kick,.fontq,.aa,.ticker,.toyh,.tmaxis,.bdg,.tiles', BLOCK = 'p,li,td,th,dd,h2,h3,h4,label,div,section';
function link(el) { if (!el || el.nodeType !== 1 || el.closest(SKIP)) return; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = []; while (w.nextNode()) nodes.push(w.currentNode); const own = el.closest('#gl') && trail.at(-1);
  for (const n of nodes) { const p = n.parentElement; if (!p || !n.data.trim() || p.closest(SKIP)) continue; const box = p.closest(BLOCK) || p, seen = new Set([...box.querySelectorAll('.term')].map(x => x.dataset.term)); RX.lastIndex = 0; let m, at = 0, f = null;
    while ((m = RX.exec(n.data))) { const id = by.get(m[0].toLowerCase()); if (!id || id === own || seen.has(id)) continue; seen.add(id); f = f || document.createDocumentFragment(); f.append(n.data.slice(at, m.index)); const b = document.createElement('span'); b.className = 'term'; b.dataset.term = id; b.setAttribute('role', 'button'); b.tabIndex = 0; b.textContent = m[0]; f.append(b); at = m.index + m[0].length; }
    if (f) { f.append(n.data.slice(at)); n.replaceWith(f); } } }
const ob = new MutationObserver(ms => { const els = new Set(); for (const m of ms) for (const n of m.addedNodes) if (n.isConnected && n.nodeType === 1) els.add(n); els.forEach(link); ob.takeRecords(); });
function open(id, push = true) { const d = D[id]; if (!d) return; let el = document.getElementById('gl'); const host = document.querySelector('dialog[open]') || document.body; if (push && trail.at(-1) !== id) trail.push(id); if (H.seen) H.seen(id);
  if (!el || el.parentElement !== host) { if (el) el.remove(); el = document.createElement('aside'); el.id = 'gl'; host.append(el); }
  const other = d.n[1 - H.lang()]; el.setAttribute('aria-label', L(d.n));
  el.innerHTML = `<div class="glh"><div><h2 tabindex="-1">${L(d.n)}</h2><small lang="${H.lang() ? 'en' : 'zh-CN'}">${other}</small></div><button class="btn sm" data-gl="x">${H.t('close')}</button></div><div class="glb"><p>${L(d.w)}</p><div class="like"><h3>${H.t('glLike')}</h3><p>${L(d.m)}</p></div><h3>${H.t('glUse')}</h3><p>${L(d.u)}</p><h3>${H.t('glRel')}</h3><div class="chips">${trail.length > 1 ? `<button class="btn sm" data-gl="b">← ${H.t('back')}</button>` : ''}${d.r.filter(r => D[r]).map(r => `<button class="btn sm" data-gl="${r}">${L(D[r].n)}</button>`).join('')}</div></div>`;
  document.body.classList.add('glo'); el.querySelector('h2').focus({ preventScroll: true }); }
function close() { const el = document.getElementById('gl'); if (!el) return; el.remove(); trail = []; document.body.classList.remove('glo'); if (from && from.isConnected) from.focus({ preventScroll: true }); from = null; }
document.addEventListener('click', e => { const t = e.target.closest('[data-term]'), g = e.target.closest('[data-gl]'); if (g) { const k = g.dataset.gl; if (k === 'x') close(); else if (k === 'b') { trail.pop(); open(trail.at(-1), false); } else open(k); return; }
  if (t) { if (!t.closest('#gl')) { from = t; trail = []; } open(t.dataset.term); return; } if (e.target.isConnected && !e.target.closest('#gl')) close(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('gl')) { e.preventDefault(); e.stopPropagation(); close(); return; } const t = e.target.closest && e.target.closest('span.term'); if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); t.click(); } }, true);
root.GLOSS = { start(h) { H = h; for (const q of ['main', 'dialog']) ob.observe(document.querySelector(q), { childList: true, subtree: true }); }, open, close, refresh() { if (document.getElementById('gl')) open(trail.at(-1), false); } };
})(globalThis);
