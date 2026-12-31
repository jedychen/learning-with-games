/* Make Your Mark: the shell. Screens, the way back, lessons, proofs, progress and settings. */
(function () {
'use strict';
const C = MYM, K = KIT, LZ = LESSONS, TK = TASKS, TX = TEXT, Q = new URLSearchParams(location.search);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const KEY = 'make-your-mark', FOLDER = 'learning-logo-design';
const DEF = () => ({ lang: /^zh/i.test(navigator.language || '') ? 1 : 0, theme: 'light', sound: 1, xp: 0, read: {}, skip: {}, seen: {}, proofs: {}, book: {}, words: {}, seenStory: {} });
let M = DEF(); try { Object.assign(M, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* a broken save starts fresh */ }
for (const k of ['read', 'seen', 'skip', 'proofs', 'book', 'words', 'seenStory']) if (!M[k] || typeof M[k] !== 'object') M[k] = {};
if (Q.has('lang')) M.lang = Q.get('lang') === 'zh' ? 1 : 0;
const save = () => { if (save.off) return; try { localStorage.setItem(KEY, JSON.stringify(M)); } catch (e) { /* private mode */ } share(); };
/* Tells the Learning with Games home page how far this game is: one small record, kept in this browser only. */
const hubRec = (id, parts, rank, xp) => { const rec = { v: 1, pct: +(parts.reduce((a, p) => a + Math.min(1, p[1] / p[2]), 0) / parts.length).toFixed(4), parts, rank, xp }, key = 'lwg:' + id, old = JSON.parse(localStorage.getItem(key) || 'null'); if (!old || JSON.stringify({ ...old, at: 0 }) !== JSON.stringify({ ...rec, at: 0 })) localStorage.setItem(key, JSON.stringify({ ...rec, at: xp || parts.some(p => p[1]) ? Date.now() : 0 })); };
/* which pictures of a lesson were opened: M.seen[sheet][picture]. A lesson counts as read once every picture was opened, and a read lesson has every picture ticked. */
const isSeen = (id, pid) => !!M.read[id] || !!((M.seen || {})[id] || {})[pid];
const PROOFS = () => TK.all(), pkey = p => p.ch + '/' + p.id, stars = p => M.proofs[pkey(p)] || 0;
const BOOKN = () => (window.BOOK ? BOOK.PAGES.length : 0), bookDone = () => (window.BOOK ? BOOK.PAGES.filter(p => M.book[p.id] != null).length : 0);
const parts = () => { const ps = PROOFS(), a = [[TX.ui.sLessons, LZ.ORDER.filter(id => M.read[id]).length, LZ.ORDER.length], [TX.ui.sProofs, ps.filter(stars).length, ps.length]]; if (BOOKN()) a.push([TX.ui.sBook, bookDone(), BOOKN()]); else a.push([TX.ui.sStars, ps.reduce((n, p) => n + stars(p), 0), ps.length * 3]); return a; };
function share() { try { hubRec(FOLDER, parts(), C.rank(M.xp).n, M.xp); } catch (e) { /* storage closed */ } }
const L = a => a[M.lang], t = (k, ...a) => { const s = TX.ui[k]; return s ? s[M.lang].replace(/\{(\d)\}/g, (_, i) => (a[i] == null ? '' : a[i])) : k; };
const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let seedN = 0; const seed = () => (Q.has('seed') ? +Q.get('seed') + 31 * seedN++ : Math.floor(Math.random() * 1e6) + 1);
FX.on = () => !!M.sound;
const IC = { back: '<svg class="u-ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M9.500 3L4.500 8l5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>', next: '<svg class="u-ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M6.500 3l5 5l-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  gear: '<svg class="u-ic" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="2.300" fill="none" stroke="currentColor" stroke-width="1.500"/><path d="M8 1.500v2M8 12.500v2M1.500 8h2M12.500 8h2M3.400 3.400l1.400 1.400M11.200 11.200l1.400 1.400M3.400 12.600l1.400-1.400M11.200 4.800l1.400-1.400" stroke="currentColor" stroke-width="1.500" stroke-linecap="round"/></svg>',
  out: '<svg class="u-ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 11L12 4M6.500 4H12v5.500" fill="none" stroke="currentColor" stroke-width="1.600"/></svg>',
  tick: '<svg class="u-ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.200 8.600l3.100 3.100l6.500-7.400" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  reg: '<svg class="u-ic" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="4.500" fill="none" stroke="currentColor" stroke-width="1.300"/><path d="M8 1v14M1 8h14" stroke="currentColor" stroke-width="1.300"/></svg>',
  book: '<svg class="u-ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.500 3h4a1.500 1.500 0 0 1 1.500 1.500v9a1.500 1.500 0 0 0-1.500-1.500h-4zM13.500 3h-4a1.500 1.500 0 0 0-1.500 1.500v9a1.500 1.500 0 0 1 1.500-1.500h4z" fill="none" stroke="currentColor" stroke-width="1.400" stroke-linejoin="round"/></svg>',
  star: on => `<svg class="u-ic u-star${on ? ' on' : ''}" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="4.200" fill="${on ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.300"/><path d="M8 1.200v13.600M1.200 8h13.600" stroke="currentColor" stroke-width="1.300"/></svg>` };
const starRow = n => `<span class="u-stars" role="img" aria-label="${t('starsOf', n)}">${[1, 2, 3].map(i => IC.star(i <= n)).join('')}</span>`;

/* ---------- the true-size pixel pictures: every .k-px becomes a small canvas ---------- */
const PXC = new Map();
function px(rootEl) { pxi(rootEl); for (const el of $$('.k-px', rootEl)) { if (el.firstChild) continue; const w = +el.dataset.w, h = +el.dataset.h, svg = el.dataset.svg, cv = document.createElement('canvas'); cv.width = w; cv.height = h; el.append(cv);
  const hit = PXC.get(svg); if (hit) { cv.getContext('2d').drawImage(hit, 0, 0); continue; }
  const img = new Image(); img.onload = () => { const c2 = document.createElement('canvas'); c2.width = w; c2.height = h; c2.getContext('2d').drawImage(img, 0, 0, w, h); PXC.set(svg, c2); if (cv.isConnected) cv.getContext('2d').drawImage(c2, 0, 0); };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); } }

/* a picture is markup, or { w, h, body } from the drawing kit. Its true-size parts (<image data-px>) are drawn again as real pixels on a canvas. */
const pic = v => (typeof v === 'string' ? v : DRAW.svg(v, 'k-fig d-fig'));
const PXI = new Map();
function pxi(rootEl) { for (const im of $$('image[data-px]', rootEl)) { const src = im.getAttribute('href'); if (!src || !src.startsWith('data:image/svg')) continue; const hit = PXI.get(src); if (hit) { im.setAttribute('href', hit); continue; }
  const [w, h] = im.dataset.px.split('x').map(Number), i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(i, 0, 0, w, h); const u = c.toDataURL(); if (PXI.size > 400) PXI.clear(); PXI.set(src, u); if (im.isConnected) im.setAttribute('href', u); }; i.src = src; } }

/* ---------- controls of a toy: sliders, choices, switches, and a point dragged on the picture ---------- */
const ctlHtml = (ctl, s) => (ctl || []).filter(c => c.k !== 'xy').map(c => c.k === 'r' ? `<label class="ty-r"><span>${L(c.n)}</span><input type="range" data-c="${c.id}" min="${c.min}" max="${c.max}" step="${c.step || 1}" value="${s[c.id]}"><output>${c.show ? c.show(s[c.id]) : s[c.id] + (c.u || '')}</output></label>`
  : c.k === 's' ? `<div class="ty-s" role="group" aria-label="${L(c.n)}">${c.o.map((o, i) => `<button type="button" data-c="${c.id}" data-v="${i}" aria-pressed="${s[c.id] === i}">${L(o)}</button>`).join('')}</div>`
  : `<button type="button" class="ty-t" data-c="${c.id}" aria-pressed="${!!s[c.id]}"><i></i>${L(c.n)}</button>`).join('');
/* host holds .ty-fig, .ty-ctl and maybe .ty-note. def is a lesson plate or a tune task. after(s) runs on every change. */
function mount(host, def, s, after) { const fig = $('.ty-fig', host), ce = $('.ty-ctl', host), note = $('.ty-note', host), byId = Object.fromEntries((def.ctl || []).map(c => [c.id, c]));
  const paint = () => { fig.innerHTML = pic(def.fig(M.lang, s)); px(fig); if (note) { const n = def.note ? def.note(M.lang, s) : ''; note.textContent = n; note.hidden = !n; } if (after) after(s); };
  if (ce) { ce.innerHTML = ctlHtml(def.ctl, s); ce.hidden = !ce.innerHTML;
    ce.oninput = e => { const el = e.target.closest('input[data-c]'); if (!el) return; const c = byId[el.dataset.c]; s[c.id] = +el.value; el.nextElementSibling.textContent = c.show ? c.show(s[c.id]) : s[c.id] + (c.u || ''); paint(); };
    ce.onclick = e => { const b = e.target.closest('button[data-c]'); if (!b) return; const c = byId[b.dataset.c]; if (c.k === 's') { s[c.id] = +b.dataset.v; $$(`button[data-c="${c.id}"]`, ce).forEach(x => x.setAttribute('aria-pressed', String(+x.dataset.v === s[c.id]))); } else { s[c.id] = s[c.id] ? 0 : 1; b.setAttribute('aria-pressed', String(!!s[c.id])); } FX.play('snap'); paint(); }; }
  const xy = (def.ctl || []).find(c => c.k === 'xy');
  if (xy) { fig.classList.add('ty-drag'); const at = e => { const svg = $('svg.k-fig', fig); if (!svg) return; const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal; s.x = C.clamp(vb.x + (e.clientX - r.left) / r.width * vb.width, xy.x[0], xy.x[1]); s.y = C.clamp(vb.y + (e.clientY - r.top) / r.height * vb.height, xy.y[0], xy.y[1]); paint(); };
    fig.onpointerdown = e => { fig.setPointerCapture(e.pointerId); at(e); e.preventDefault(); }; fig.onpointermove = e => { if (fig.hasPointerCapture(e.pointerId)) at(e); }; fig.onpointerup = e => fig.releasePointerCapture(e.pointerId);
    fig.tabIndex = 0; fig.onkeydown = e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); const st = (xy.x[1] - xy.x[0]) / 40; s.x = C.clamp(s.x + d[0] * st, xy.x[0], xy.x[1]); s.y = C.clamp(s.y + d[1] * st, xy.y[0], xy.y[1]); paint(); }; }
  paint(); return { paint, set: v => { Object.assign(s, v); if (ce) ce.innerHTML = ctlHtml(def.ctl, s); paint(); } }; }

/* ---------- screens and the way back ----------
   A top screen (home, lib, book) is reached with go(). A deeper screen is reached with jump(), which remembers where it was opened
   from (screen, its state, the height on the page), and back() returns exactly there. swap() replaces a deeper screen with the next one
   (a lesson that runs into its proof, a proof that ends in its result) without adding a step. The browser's own Back does the same as back(). */
let view = 'home', arg = null, quiet = 0; const trail = [], TOP = ['home', 'lib', 'book'];
const place = () => ({ view, arg, y: window.scrollY });
function go(v, a) { const n = trail.length; trail.length = 0; view = v; arg = a || null; if (n) { quiet++; history.go(-n); } draw(); window.scrollTo(0, 0); }
function jump(v, a) { trail.push(place()); view = v; arg = a || null; try { history.pushState({ d: trail.length }, ''); } catch (e) { /* file pages may refuse */ } draw(); window.scrollTo(0, 0); FX.play('page'); }
function swap(v, a) { view = v; arg = a || null; draw(); window.scrollTo(0, 0); }
function pop() { const p = trail.pop(); if (!p) { view = 'home'; arg = null; draw(); return; } view = p.view; arg = p.arg; draw(); window.scrollTo(0, p.y); }
function back() { if (!trail.length) return go('home'); quiet++; pop(); history.back(); }
addEventListener('popstate', () => { if (quiet) { quiet--; return; } const d = $('dialog'); if (d && d.open) { d.close(); try { history.pushState({ d: trail.length }, ''); } catch (e) { /* ignore */ } return; } if (trail.length) pop(); });
/* The way on. A screen that ends (a lesson, a result, a signed page) offers the step FLOW names, and onward() goes straight to it with no stop
   at the sheet. From a deeper screen the step takes the place of that screen, and Back then leads to the sheet the new step belongs to.
   From home or from a sheet it is an ordinary jump, so Back returns to the place it was pressed. A step of another sheet, pressed on a sheet, opens that sheet. */
function onward(s) { if (!s || s.k === 'book') return go('book');
  if (view === 'sheet' && arg.id !== s.ch) return swap('sheet', { id: s.ch });
  const top = trail[trail.length - 1], mv = TOP.includes(view) || view === 'sheet' || !trail.length ? jump : swap;
  if (mv === swap && top.view === 'sheet' && top.arg.id !== s.ch) { top.arg = { id: s.ch }; top.y = 0; }
  if (s.k === 'page') return mv('page', { id: s.id });
  if (s.k === 'proof' && (M.read[s.ch] || M.skip[s.ch])) return mv('proof', newRun(s.ch, s.id));
  /* a lesson, or the lesson that stands before a proof: it opens at the first picture not yet seen and runs on into the proof */
  const a = s.k === 'proof' ? s : FLOW.after(M, s), then = a.k === 'proof' && a.ch === s.ch ? a.ch + '/' + a.id : null, i = M.read[s.ch] ? 0 : Math.max(0, LZ.T[s.ch].plates.findIndex(x => !isSeen(s.ch, x.id)));
  return mv('lesson', newLesson(s.ch, i, then ? { then } : {})); }
const stepName = s => s.k === 'lesson' ? t('lesson') : s.k === 'proof' ? L(TK.find(s.ch, s.id).n) : t('bookPage', BOOK.find(s.id).no);
/* the words on a button that leads on, seen from the sheet `here` */
const nextLabel = (s, here) => s.k === 'book' ? t('nav_book') : s.ch !== here ? t('nextSheet', LZ.ch(s.ch).no + ' ' + L(LZ.ch(s.ch).n)) : s.k === 'proof' ? t('nextProofN', stepName(s)) : s.k === 'page' ? t('nextPage', BOOK.find(s.id).no) : t('nextLesson');
const onBtn = (s, label, cls = '') => `<button class="u-btn${cls}" data-onward="${FLOW.key(s)}">${label} ${IC.next}</button>`;
/* the name of the place Back leads to */
const backName = () => { const p = trail[trail.length - 1]; if (!p) return t('nav_home'); return p.view === 'sheet' ? LZ.ch(p.arg.id).no + ' ' + L(LZ.ch(p.arg.id).n) : p.view === 'lesson' ? t('lesson') : p.view === 'proof' ? t('theQuestion') : p.view === 'result' ? t('theResult') : p.view === 'lib' ? t('nav_lib') : p.view === 'book' ? t('nav_book') : p.view === 'story' ? t('theStory') : t('nav_home'); };
const bar = (title, right = '') => `<div class="bb-bar"><button class="bb-back" data-back>${IC.back}<span>${esc(backName())}</span></button><b class="bb-t">${title}</b><span class="bb-r">${right}</span></div>`;
LZ.CH.forEach((c, i) => { c.no = String(i + 1).padStart(2, '0'); });

/* the sheets whose lesson is there */
const LIVE = () => LZ.CH.filter(c => LZ.T[c.id]);
/* ---------- top bar ---------- */
/* top left: the game's own mark and name. On every screen but the home page it is a button to the home page; the way out to the other games is moreGames, at the end of the home page */
const MARK = `<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="6" fill="#14161A"/><circle cx="16" cy="16" r="7" fill="none" stroke="#FFF" stroke-width="2"/><path d="M16 4.500v23M4.500 16h23" stroke="#FFF" stroke-width="2"/><circle cx="16" cy="16" r="3.400" fill="#F0148A"/></svg>`;
const NAV = [['home', 'nav_home'], ['lib', 'nav_lib'], ['book', 'nav_book']];
function header() { const r = C.rank(M.xp), on = TOP.includes(view) ? view : (trail[0] || {}).view, done = LIVE().map(c => sheetPct(c.id));
  $('header').innerHTML = `<div class="tb-bar">${view === 'home' ? `<span class="tb-brand">${MARK}<b>${t('title')}</b></span>`
    : `<button class="tb-brand tb-home" data-go="home" aria-label="${t('homeT')}" title="${t('homeT')}">${MARK}<b>${t('title')}</b></button>`}
    <nav class="tb-nav">${NAV.map(([v, k]) => `<button data-go="${v}" aria-current="${on === v ? 'page' : 'false'}">${t(k)}</button>`).join('')}</nav>
    <button class="tb-rank" data-go="book" title="${t('xp', M.xp)}"><b>${L(r.n)}</b><span class="tb-xp"><i style="width:${Math.round(r.part * 100)}%"></i></span></button>
    <button class="tb-set" id="set" aria-label="${t('settings')}" title="${t('settings')}">${IC.gear}</button></div>
    <div class="tb-strip" role="img" aria-label="${t('stripT', done.filter(p => p >= 1).length, done.length)}">${done.map((p, i) => `<i class="${p >= 1 ? 'full' : p > 0 ? 'part' : ''}${i && LIVE()[i].part !== LIVE()[i - 1].part ? ' gap' : ''}" style="--c:${['#0083B8', '#D6006F', '#F5C400', '#14161A'][i % 4]}"></i>`).join('')}</div>`; }
const sheetPct = id => { const ps = TK.P[id] || [], n = 1 + ps.length; return ((M.read[id] ? 1 : 0) + ps.filter(stars).length) / n; };

/* ---------- home: the job on the wall, then the ten sheets ---------- */
const heroDone = () => (M.proofs['good/fix'] || 0) > 0;
function home() { const B = LZ.B, done = heroDone(), sp = done ? B.leaf : B.leafBad, nx = FLOW.next(M), more = nx.k !== 'book';
  /* a contact sheet: the same mark in six real places */
  const c = sp.c, tile = (x, y, w, h, body, bg = '#E9ECEF') => DRAW.clip(x, y, w, h, K.rect(x, y, w, h, bg) + body);
  const wall = K.svg(618, 516, K.shop(sp, 0, 0, 389.5, { sign: 1 }) + K.tote(sp, 396.5, 0, 277, { mono: K.INK })
    + tile(0, 284, 149, 187, K.tower(sp, 0, 284, 187)) + tile(156, 284, 149, 187, K.cup(sp, 179, 302, 148, { paper: 1 }), '#DDE3E1') + tile(312, 284, 149, 187, DRAW.sheet(333, 304, 106, 148, K.fit(sp, 11, 12, 70, 17, { left: 1 }) + K.textRows(11, 50, 84, 8, K.LINE, 9)), '#D9DDE2') + tile(468, 284, 150, 187, K.phone(sp, 484, 300, 132), '#E4E7EA')
    + K.tab(sp, 0, 480, 618, 'Morrowleaf'), { bg: '#FFFFFF' }) + `<div class="k-pxs">${TK.pxf(sp, 16, done ? L(['The real 16 pixels of the browser tab, enlarged. Repaired by you.', '浏览器标签页里真实的 16 像素，放大后的样子。由你修好。']) : L(['The real 16 pixels of the browser tab, enlarged.', '浏览器标签页里真实的 16 像素，放大后的样子。']), { mag: 5 })}</div>`;
  return `<section class="hm-hero"><div class="hm-copy"><span class="u-cap">${done ? t('heroDoneK') : t('heroK')}</span><h1>${done ? t('heroDoneH') : t('heroH')}</h1><p>${done ? t('heroDoneP') : t('heroP')}</p>
      <div class="u-row">${done ? (more ? onBtn(nx, t('goOn')) : `<button class="u-btn" data-go="book">${t('nav_book')} ${IC.next}</button>`) : `<button class="u-btn" data-proof="good/fix">${t('heroGo')} ${IC.next}</button>`}</div>
      ${more && done ? `<p class="hm-next">${t('nextIs')} <b>${LZ.ch(nx.ch).no} ${L(LZ.ch(nx.ch).n)}</b> · ${stepName(nx)}</p>` : `<p class="hm-next">${t('heroNote')}</p>`}</div>
    <figure class="hm-fig u-sheet">${wall}</figure></section>
    ${window.BOOK && done ? BOOK.strip(M, L) : ''}
    ${LZ.PARTN.map((_, part) => { const cs = LIVE().filter(c => c.part === part), dn = cs.filter(c => sheetPct(c.id) >= 1).length; return cs.length ? `<section class="hm-part"><header class="hm-side"><b aria-hidden="true">${LZ.PARTL[part]}</b><h2>${L(LZ.PARTN[part])}</h2><p>${L(LZ.PARTS_SUB[part])}</p><p>${t('partN', dn, cs.length)}</p></header><div class="hm-grid">${cs.map(c => sheetCard(c)).join('')}</div></section>` : ''; }).join('')}${moreGames()}`; }
const moreGames = () => `<a class="hub" href="../index.html?lang=${M.lang ? 'zh' : 'en'}"><span><b>${t('hub')}</b><small>${t('hubT')}</small></span>${IC.next}</a>`;
function sheetCard(c) { const z = LZ.T[c.id], ps = TK.P[c.id] || [], pct = sheetPct(c.id), k = z ? z.plates.filter(p => isSeen(c.id, p.id)).length : 0;
  if (!z) return '';
  return `<button class="hm-card${pct >= 1 ? ' done' : ''}" data-sheet="${c.id}"><span class="hm-pic" data-cover="${c.id}"></span><span class="hm-tt"><span class="hm-no">${c.no}</span><b>${L(c.n)}</b><small>${L(c.sub)}</small>
    <span class="hm-meta"><span class="hm-read${M.read[c.id] ? ' on' : ''}">${M.read[c.id] ? IC.tick + t('readDone') : k ? t('tagRead', k, z.plates.length) : t('nPics', z.plates.length)}</span>${ps.length === 1 ? starRow(stars(ps[0])) : (n => `<span class="hm-sum" role="img" aria-label="${t('starsSum', n, ps.length * 3)}">${IC.star(n > 0)}${n}/${ps.length * 3}</span>`)(ps.reduce((a, p) => a + stars(p), 0))}</span></span></button>`; }
/* the picture that stands for a sheet: the plate it names as its cover, or the first one */
const cover = id => { const z = LZ.T[id], p = z.plates.find(x => x.cover) || z.plates[0]; return pic(p.fig(M.lang, LZ.state(p))).replace(/<div class="k-pxs">[\s\S]*$/, '').replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" '); };
/* covers are drawn when they come near the screen, so a long home page opens at once */
let coverIO = null; const homeWire = () => { if (coverIO) coverIO.disconnect(); const els = $$('[data-cover]'), put = el => { if (el.firstChild) return; el.innerHTML = cover(el.dataset.cover); px(el); }; if (!('IntersectionObserver' in window)) return els.forEach(put); coverIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { coverIO.unobserve(e.target); put(e.target); } }), { rootMargin: '700px 0px' }); els.forEach(el => coverIO.observe(el)); };

/* ---------- a sheet: its lesson, its proofs ---------- */
function sheet() { const c = LZ.ch(arg.id), z = LZ.T[c.id], ps = TK.P[c.id] || [], n = z.plates.length, sn = z.plates.map(p => isSeen(c.id, p.id)), k = sn.filter(Boolean).length, un = sn.indexOf(false), read = !!M.read[c.id], np = ps.filter(stars).length,
    pg = window.BOOK && BOOK.PAGES.find(p => p.ch === c.id), up = FLOW.sheet(M, c.id), hot = (kk, id) => !!up && up.k === kk && (id == null || up.id === id), nx = up || FLOW.next(M);
  /* the state of each step: done, part done, not started, or (a page of the book) not open yet */
  const s1 = read ? 'done' : k ? 'part' : 'new', s2 = np === ps.length ? 'done' : np ? 'part' : 'new', s3 = !pg ? '' : M.book[pg.id] != null ? 'done' : BOOK.open(M, pg) ? 'new' : 'lock';
  const w1 = s1 === 'done' ? t('tagDone') : s1 === 'part' ? t('tagRead', k, n) : t('tagNew'), w2 = s2 === 'done' ? t('tagDone') : s2 === 'part' ? t('tagPass', np, ps.length) : t('tagNew'), w3 = s3 === 'done' ? t('tagDone') : s3 === 'lock' ? t('tagLock') : t('tagNew');
  const tag = (st, txt) => `<span class="sh-tag ${st}">${st === 'done' ? IC.tick : ''}${txt}</span>`, ck = (on, yes, no) => `<i class="sh-ck${on ? ' on' : ''}" role="img" aria-label="${on ? yes : no}">${on ? IC.tick : ''}</i>`;
  const rows = [[t('lesson'), s1, w1], [t('proofs'), s2, w2]].concat(pg ? [[t('bookShort'), s3, w3]] : []);
  return bar(`${c.no} · ${L(c.n)}`) + `<section class="sh-page"><header class="sh-head"><div><span class="sh-no">${c.no}</span><span class="u-cap">${t('part', LZ.PARTL[c.part])} · ${L(LZ.PARTN[c.part])}</span><h1>${L(c.n)}</h1><p>${L(c.sub)}</p></div><div class="sh-pic u-sheet">${cover(c.id)}</div></header><div class="sh-body">
    <ol class="sh-steps">${rows.map(([nm, st, tx], i) => `<li class="${st}"><span class="sh-dot">${st === 'done' ? IC.tick : i + 1}</span><b>${nm}</b><small>${tx}</small></li>`).join('')}</ol>
    <div class="sh-next${up ? '' : ' done'}"><div><span class="u-cap">${up ? t('upNext') : t('sheetDone')}</span><b>${up ? `${t('step', up.k === 'lesson' ? 1 : up.k === 'proof' ? 2 : 3)} · ${stepName(up)}` : nx.k === 'book' ? t('allDone') : nextLabel(nx, c.id)}</b></div>${onBtn(nx, nx.k === 'book' ? t('nav_book') : up && !(k || np) ? t('start') : t('goOn'))}</div>
    <article class="sh-step u-sheet ${s1}"><div class="sh-top"><span class="u-cap">${t('step', 1)} · ${t('lesson')}</span>${tag(s1, w1)}</div><h2>${read ? t('lessonRead') : k ? t('lessonPart') : t('lessonFirst')}</h2><p>${t('lessonWhat', n)}</p>
      <ol class="sh-plates">${z.plates.map((p, i) => `<li class="${sn[i] ? 'on' : ''}"><button data-plate="${c.id}/${i}"><span class="sh-k">${L(TX.part[p.k])}</span><span class="sh-h">${L(p.h)}</span>${ck(sn[i], t('readDone'), t('notRead'))}</button></li>`).join('')}</ol>
      <button class="u-btn${hot('lesson') ? '' : ' ghost'}" ${read || !k ? `data-lesson="${c.id}"` : `data-lesson-at="${c.id}/${un}"`}>${read ? t('lessonAgain') : k ? t('lessonGoOn', un + 1) : t('lessonOpen')} ${IC.next}</button></article>
    <article class="sh-step u-sheet ${s2}"><div class="sh-top"><span class="u-cap">${t('step', 2)} · ${t('proofs')}</span>${tag(s2, w2)}</div><h2>${t('proofsH')}</h2><p>${t('proofsWhat')}</p>
      <ul class="sh-proofs">${ps.map(p => `<li class="${stars(p) ? 'on' : ''}"><div><b>${ck(stars(p), t('pPass'), t('pNot'))}${L(p.n)}</b><small>${t('nQ', p.q)} · ${stars(p) ? t('pPass') : t('pNot')}</small></div>${starRow(stars(p))}<button class="u-btn sm${hot('proof', p.id) ? '' : ' ghost'}" data-proof="${pkey(p)}">${stars(p) ? t('again') : t('start')}</button></li>`).join('')}</ul></article>${window.BOOK ? BOOK.step(c.id, M, L, t, { tag: tag(s3, w3), state: s3, hot: hot('page') }) : ''}</div></section>`; }

/* ---------- a lesson: one picture, a few sentences, something to move ---------- */
const newLesson = (id, i = 0, o = {}) => ({ id, i, ...o });
function lesson() { const z = LZ.T[arg.id], c = LZ.ch(arg.id), n = z.plates.length, i = arg.i = C.clamp(arg.i, 0, n - 1), p = z.plates[i], last = i === n - 1, then = arg.then;
  /* this picture is now seen; the lesson is read once every picture was */
  M.seen = M.seen || {}; const sn = M.seen[z.id] = M.seen[z.id] || {}, wasSeen = sn[p.id]; sn[p.id] = 1;
  if (!M.read[z.id] && z.plates.every(x => sn[x.id])) { M.read[z.id] = 1; M.xp += 20; save(); header(); } else if (!wasSeen) save();
  const nx = then || arg.peek ? null : FLOW.after(M, { k: 'lesson', ch: z.id });
  const fin = then ? `<button class="u-btn" data-then>${t('startProof')} ${IC.next}</button>` : arg.peek ? `<button class="u-btn" data-back>${IC.back} ${esc(backName())}</button>` : nx.k === 'proof' && nx.ch === z.id ? `<button class="u-btn" data-proof="${nx.ch}/${nx.id}">${t('testYourself')} ${IC.next}</button>` : onBtn(nx, nextLabel(nx, z.id));
  return bar(`${c.no} · ${L(c.n)}`, `${i + 1} / ${n}`) + `<section class="lz-page" data-plate="${z.id}/${p.id}"><div class="lz-pic"><div class="lz-stage u-sheet ty-fig"></div><div class="lz-ctl ty-ctl"></div><p class="lz-note ty-note" hidden></p></div>
    <div class="lz-side"><span class="lz-k u-cap">${L(TX.part[p.k])}</span><h2>${L(p.h)}</h2>${p.p.map(x => `<p>${L(x)}</p>`).join('')}${p.src ? `<p class="lz-src">${L(p.src)}</p>` : ''}${p.link ? `<a class="lz-link" href="${esc(p.link.url)}" target="_blank" rel="noopener noreferrer">${L(p.link.n)} ${IC.out}</a>` : ''}
      <nav class="lz-nav"><span class="lz-dots">${z.plates.map((x, j) => `<button data-to="${j}"${isSeen(z.id, x.id) ? ' class="seen"' : ''} aria-label="${j + 1}. ${esc(L(x.h))}" title="${esc(L(x.h))}" aria-current="${j === i}"></button>`).join('')}</span><button class="u-btn ghost" data-step="-1"${i ? '' : ' disabled'}>${IC.back} ${t('prev')}</button>${last ? fin : `<button class="u-btn" data-step="1">${t('next')} ${IC.next}</button>`}</nav>
      ${then && !last ? `<button class="lz-skip" data-then>${t('skip')} ${IC.next}</button>` : ''}</div></section>`; }
function lessonWire() { const z = LZ.T[arg.id], p = z.plates[arg.i]; mount($('.lz-pic'), p, LZ.state(p)); }

/* ---------- a proof: questions, each marked by a stated rule ---------- */
const newRun = (ch, pid) => { const sd = seed(); return { ch, pid, seed: sd, qs: TK.run(ch, pid, sd), i: 0, res: [], st: null }; };
/* a lesson stands before every proof: it opens first unless it was read or skipped */
function startProof(key) { const [ch, pid] = key.split('/'); if (!M.read[ch] && !M.skip[ch]) return jump('lesson', newLesson(ch, 0, { then: key })); jump('proof', newRun(ch, pid)); }
function proof() { const run = arg, p = TK.find(run.ch, run.pid), q = run.qs[run.i], st = run.st = run.st || { s: q.t === 'tune' ? Object.fromEntries(q.ctl.filter(c => c.k !== 'xy').map(c => [c.id, c.v]).concat(q.start ? Object.entries(q.start) : [])) : null, pick: null, done: false, ok: null, hint: false };
  const head = bar(L(p.n), `${run.i + 1} / ${run.qs.length}`) + `<div class="pf-top${q.t === 'tune' ? ' tune' : ''}"><span class="pf-pips">${run.qs.map((x, j) => `<i class="${run.res[j] == null ? (j === run.i ? 'now' : '') : run.res[j] ? 'ok' : 'no'}"></i>`).join('')}</span><button class="u-btn sm ghost" data-peek="${q.plate.split('/')[0]}">${IC.book} ${t('lesson')}</button></div>`;
  if (q.t === 'pick') return head + `<section class="pf-page" data-task="${q.task}"><h2 class="pf-ask">${L(q.ask)}</h2>${q.text ? `<p class="pf-text">${L(q.text)}</p>` : ''}${q.fig ? `<div class="pf-fig u-sheet">${pic(q.fig(M.lang))}</div>` : ''}
    <div class="pf-opts ${q.opts[0].fig ? 'pics n' + q.opts.length : 'words'}">${q.opts.map((o, j) => `<button class="pf-opt${st.done ? (j === q.ans ? ' yes' : j === st.pick ? ' no' : '') : ''}" data-o="${j}"${st.done ? ' disabled' : ''}>${o.fig ? `<span class="pf-of">${pic(o.fig(M.lang))}</span>` : ''}${o.cap ? `<span class="pf-oc">${L(o.cap)}</span>` : ''}${st.done && q.per ? `<span class="pf-per">${L(q.per[j])}</span>` : ''}</button>`).join('')}</div>
    <div class="pf-fb" aria-live="polite">${st.done ? feedback(q, st) : ''}</div></section>`;
  return head + `<section class="pf-page tune" data-task="${q.task}"><h2 class="pf-ask">${L(q.ask)}</h2>${q.text ? `<p class="pf-text">${L(q.text)}</p>` : ''}<div class="pf-bench"><div class="pf-stage u-sheet ty-fig"></div><div class="pf-side"><div class="pf-ctl ty-ctl"></div><ul class="pf-checks"></ul>
    <div class="u-row">${st.done ? '' : `<button class="u-btn" data-hand>${q.blind ? t('check') : t('handIn')}</button><button class="u-btn ghost" data-show>${t('showMe')}</button>`}</div><p class="pf-msg" aria-live="polite"></p></div></div>
    <div class="pf-fb" aria-live="polite">${st.done ? feedback(q, st) : ''}</div></section>`; }
function feedback(q, st) { const run = arg, f = LZ.find(q.plate), last = run.i === run.qs.length - 1;
  return `<div class="pf-verdict ${st.ok ? 'ok' : 'no'}"><b>${st.ok ? t('right') : st.hint ? t('shown') : t('wrong')}</b><p>${L(q.why)}</p></div>${q.after ? `<div class="pf-after u-sheet">${pic(q.after(M.lang))}</div>` : ''}
    <div class="u-row"><button class="u-btn ghost" data-see="${q.plate}">${IC.book} ${t('seePic', L(f.p.h))}</button><button class="u-btn" data-nextq>${last ? t('finish') : t('nextQ')} ${IC.next}</button></div>`; }
function meters(q, st) { const ul = $('.pf-checks'); if (!ul) return; const ks = q.checks(st.s), hide = q.blind && !st.checked;
  ul.innerHTML = ks.map(k => `<li class="${hide ? 'hid' : k.ok ? 'ok' : 'no'}"><span class="pf-cn">${L(k.n)}</span><span class="pf-m"><i style="width:${hide ? 0 : Math.round(C.clamp(k.m, 0, 1) * 100)}%"></i></span><span class="pf-cv">${hide ? t('byEye') : L(k.v)}</span></li>`).join(''); }
function proofWire() { const run = arg, q = run.qs[run.i], st = run.st; if (q.t !== 'tune') { px($('main')); return; }
  const toy = mount($('.pf-bench'), q, st.s, () => meters(q, st)); proofWire.toy = toy; px($('main')); }
function answer(ok) { const run = arg, st = run.st; if (run.res[run.i] == null) { run.res[run.i] = !!ok; if (ok) { M.xp += 10; save(); } } st.done = true; st.ok = !!ok; FX.play(ok ? 'ok' : 'no'); const y = window.scrollY; draw(); window.scrollTo(0, y); const fb = $('.pf-fb'); if (fb && fb.getBoundingClientRect().top > innerHeight - 120) fb.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
function finish() { const run = arg, n = run.qs.length, got = run.res.filter(Boolean).length, pct = got / n, s = pct >= 1 ? 3 : pct >= .8 ? 2 : pct >= .6 ? 1 : 0, key = run.ch + '/' + run.pid, was = M.proofs[key] || 0;
  if (s > was) { M.proofs[key] = s; M.xp += (s - was) * 15; } save(); swap('result', { run, got, n, s, was }); }
function result() { const { run, got, n, s } = arg, p = TK.find(run.ch, run.pid), nx = FLOW.after(M, { k: 'proof', ch: run.ch, id: run.pid }), go2 = cls => onBtn(nx, nextLabel(nx, run.ch), cls), again = cls => `<button class="u-btn${cls}" data-proof-again="${run.ch}/${run.pid}">${t('again')}</button>`, miss = run.qs.map((q, i) => [q, i]).filter(([, i]) => !run.res[i]);
  return bar(L(p.n)) + `<section class="rs-page"><div class="rs-card u-sheet"><span class="u-cap">${LZ.ch(run.ch).no} · ${L(p.n)}</span><div class="rs-score"><b id="rs-n">${got}</b><span>/ ${n}</span></div>${starRow(s)}<p>${s === 3 ? t('res3') : s ? t('res12') : t('res0')}</p>
      <div class="u-row rs-go">${s ? go2('') + again(' ghost') : again('') + go2(' ghost')}</div></div>
    ${miss.length ? `<div class="rs-miss"><h2>${t('missH')}</h2><ul>${miss.map(([q, i]) => { const f = LZ.find(q.plate); return `<li><span class="rs-q">${t('qN', i + 1)} · ${L(q.ask)}</span><button class="u-btn sm ghost" data-see="${q.plate}">${IC.book} ${t('seePic', L(f.p.h))}</button></li>`; }).join('')}</ul></div>` : ''}</section>`; }

/* ---------- library and my studio ---------- */
const LIBTABS = () => [['rules', 'tabRules'], ...(window.STORIES ? [['people', 'tabPeople']] : []), ...(window.TERMS ? [['words', 'tabWords']] : [])];
function lib() { arg = arg || { tab: 'rules' }; const tabs = LIBTABS(); if (!tabs.some(x => x[0] === arg.tab)) arg.tab = 'rules'; if (!(arg.part >= 0)) arg.part = 0;
  return `<section class="lb-page"><header class="lb-head"><span class="u-cap">${t('nav_lib')}</span><h1>${t('libH')}</h1></header><div class="lb-tabs" role="tablist">${tabs.map(([k, n]) => `<button role="tab" data-tab="${k}" aria-selected="${arg.tab === k}">${t(n)}</button>`).join('')}</div>
    <div class="lb-body">${arg.tab === 'rules' ? libRules() : arg.tab === 'people' ? STORIES.list(M, L, t) : TERMS.list(M, L, t, partBar(), arg.part)}</div></section>`; }
/* the standards and the words are long lists: one part of the course at a time */
const partOf = r => LZ.ch(r.plate.split('/')[0]).part;
const partBar = () => `<div class="lb-parts">${LZ.PARTN.map((n, i) => `<button data-part="${i}" aria-pressed="${arg.part === i}"><i aria-hidden="true">${LZ.PARTL[i]}</i>${L(n)}</button>`).join('')}</div>`;
/* a value on the numbers page: a number stays with its unit and with the small word before it, so a long value breaks between phrases only */
const numText = s => { const nb = '\u00a0'; let v = s.replace(/ ([·/]) /g, nb + '$1 ').replace(/ ([:÷×]) /g, nb + '$1' + nb).replace(/([≤≥×−]) (?=\S)/g, '$1' + nb).replace(/(^|[ ，,])(at|to|and|or|over|under|within|about|到|和|或|少于|小于|大于|每米|至少) ?(?=[\d#])/g, (m, a, b) => a + b + (/ $/.test(m) ? nb : ''));
  v = v.replace(/((?:^|[\s，、,])\d[\d.%]*) (?!at\s|to\s|and\s|or\s|of\s|out\s|−|到|和|或|处)(?=\S)/g, '$1' + nb); return v.replace(/(两个字母|四个角度|相差不超过|相差)(?=[^\s\d]{3,})/, '$1<wbr>'); };
function libRules() { return `<p class="lb-lead">${t('rulesLead')}</p>${partBar()}<div class="lb-rules">${TX.rules.filter(r => partOf(r) === arg.part).map(r => `<article><span class="lb-num">${numText(L(r.v))}</span><div><b>${L(r.n)}</b><p>${L(r.p)}</p><button class="lb-see" data-see="${r.plate}">${IC.book}<span>${t('seePic', L(LZ.find(r.plate).p.h))}</span></button></div></article>`).join('')}</div><p class="lb-note">${t('rulesNote')}</p>`; }
function book() { const r = C.rank(M.xp), ps = PROOFS(), wall = ps.filter(stars);
  return `<section class="bk-page"><header class="bk-head"><span class="u-cap">${t('nav_book')}</span><h1>${L(r.n)}</h1><p>${r.next ? t('toNext', r.next - M.xp, L(C.RANKS[r.i + 1][1])) : t('topRank')}</p><div class="bk-xp"><i style="width:${Math.round(r.part * 100)}%"></i></div></header>
    <div class="bk-stats">${parts().map(p => `<div class="u-sheet"><b>${p[1]}<small> / ${p[2]}</small></b><span>${L(p[0])}</span></div>`).join('')}<div class="u-sheet"><b>${M.xp}</b><span>${t('points')}</span></div></div>
    ${window.BOOK ? BOOK.view(M, L, t) : ''}
    <h2 class="bk-h">${t('ranksH')}</h2><ol class="bk-ranks">${C.RANKS.map(([x, nm], i) => `<li class="${i <= r.i ? 'on' : ''}"><span>${IC.star(i <= r.i)}</span><b>${L(nm)}</b><small>${x}</small></li>`).join('')}</ol>
    <h2 class="bk-h">${t('doneH')}</h2>${wall.length ? `<ul class="bk-wall">${wall.map(p => `<li><button data-sheet="${p.ch}"><span>${LZ.ch(p.ch).no}</span><b>${L(p.n)}</b>${starRow(stars(p))}</button></li>`).join('')}</ul>` : `<p class="bk-none">${t('doneNone')}</p>`}</section>`; }

/* ---------- drawing a screen ---------- */
const VIEWS = { home, sheet, lesson, proof, result, lib, book, story: () => STORIES.story(arg, M, L, t, bar), page: () => BOOK.page(arg, M, L, t, bar, st => { const nx = FLOW.after(M, st); return onBtn(nx, nextLabel(nx, st.ch)); }) };
const WIRE = { home: homeWire, lesson: lessonWire, proof: proofWire, page: () => BOOK.wire(arg, API), result: () => { const { s, was, got } = arg; FX.count($('#rs-n'), got); if (!arg.shown) { arg.shown = 1; FX.stamp($('.rs-card'), s === 3 ? t('stamp3') : s ? t('stamp12') : t('stamp0'), s ? 'ok' : 'no'); if (s > was) setTimeout(() => FX.play('star'), 260); } } };
function draw() { document.documentElement.lang = M.lang ? 'zh-CN' : 'en'; document.documentElement.dataset.theme = M.theme === 'dark' ? 'dark' : 'light'; document.title = t('title'); document.body.dataset.view = view;
  header(); $('main').innerHTML = `<div class="u-wrap v-${view}">${VIEWS[view]()}</div>`; px($('main')); if (WIRE[view]) WIRE[view]();
  $('footer').innerHTML = TOP.includes(view) ? `<p>${t('foot')}</p>` : ''; }

document.addEventListener('click', e => { const b = e.target.closest('button, a'); if (!b || b.disabled) return; const d = b.dataset;
  if ('back' in d) return back();
  if (d.go) return go(d.go);
  if (d.sheet) return jump('sheet', { id: d.sheet });
  if (d.lesson) return jump('lesson', newLesson(d.lesson));
  if (d.plate && b.closest('.sh-plates')) { const [id, i] = d.plate.split('/'); return jump('lesson', newLesson(id, +i)); }
  if (d.proof) { if (view === 'lesson' && !arg.then && !arg.peek) { M.skip[arg.id] = 1; const [ch, pid] = d.proof.split('/'); return swap('proof', newRun(ch, pid)); } return startProof(d.proof); }
  if (d.onward) return onward(FLOW.parse(d.onward));
  if (d.lessonAt) { const [id, i] = d.lessonAt.split('/'); return jump('lesson', newLesson(id, +i)); }
  if (d.step) { arg.i += +d.step; FX.play('page'); const y = window.scrollY; draw(); window.scrollTo(0, Math.min(y, $('.lz-page').offsetTop)); return; }
  if (d.to != null && b.closest('.lz-dots')) { arg.i = +d.to; draw(); return; }
  if ('then' in d) { const key = arg.then, [ch, pid] = key.split('/'); if (!M.read[ch]) { M.skip[ch] = 1; save(); } return swap('proof', newRun(ch, pid)); }
  if (d.peek) return jump('lesson', newLesson(d.peek, 0, { peek: 1 }));
  if (d.see) { const f = LZ.find(d.see); return jump('lesson', newLesson(f.z.id, f.i, { peek: 1 })); }
  if (d.o != null && view === 'proof') { const run = arg, q = run.qs[run.i]; run.st.pick = +d.o; return answer(+d.o === q.ans); }
  if ('hand' in d) { const run = arg, q = run.qs[run.i], st = run.st, ks = q.checks(st.s), ok = ks.every(k => k.ok); st.checked = true;
    if (q.blind) { meters(q, st); return answer(ok && !st.hint); }
    if (ok) return answer(!st.hint); $('.pf-msg').textContent = t('stillFail', ks.filter(k => !k.ok).length); FX.play('no'); return; }
  if ('show' in d) { const run = arg, q = run.qs[run.i], st = run.st; st.hint = true; if (run.res[run.i] == null) run.res[run.i] = false; st.checked = true; proofWire.toy.set(q.sol); $('.pf-msg').textContent = t('shownMsg'); return; }
  if ('nextq' in d) { const run = arg; if (run.i === run.qs.length - 1) return finish(); run.i++; run.st = null; draw(); window.scrollTo(0, 0); return; }
  if (d.proofAgain) { const [ch, pid] = d.proofAgain.split('/'); return swap('proof', newRun(ch, pid)); }
  if (d.tab) { arg.tab = d.tab; const y = window.scrollY; draw(); window.scrollTo(0, y); return; }
  if (d.part) { arg.part = +d.part; const y = window.scrollY; draw(); window.scrollTo(0, y); return; }
  if (d.story) { M.seenStory[d.story] = 1; save(); return jump('story', { id: d.story }); }
  if (d.storyNext) { M.seenStory[d.storyNext] = 1; save(); return swap('story', { id: d.storyNext }); }
  if (d.page) return jump('page', { id: d.page });
  if (b.id === 'set') return settings();
});
addEventListener('keydown', e => { if (view !== 'lesson' || e.target.closest('input, [tabindex], dialog')) return; if (e.key === 'ArrowRight' && arg.i < LZ.T[arg.id].plates.length - 1) { arg.i++; draw(); } if (e.key === 'ArrowLeft' && arg.i > 0) { arg.i--; draw(); } });

/* ---------- settings ---------- */
function settings() { const d = $('dialog'), seg = (k, opts) => `<div class="st-seg" role="group">${opts.map(([v, n]) => `<button data-s="${k}:${v}" aria-pressed="${String(M[k]) === String(v)}">${n}</button>`).join('')}</div>`;
  const paint = () => { d.innerHTML = `<div class="st-box"><header><h2>${t('settings')}</h2><button class="st-x" id="dx" aria-label="${t('close')}">×</button></header>
    <div class="st-row"><span>${t('language')}</span>${seg('lang', [[0, 'English'], [1, '中文']])}</div><div class="st-row"><span>${t('theme')}</span>${seg('theme', [['light', t('light')], ['dark', t('dark')]])}</div><div class="st-row"><span>${t('sound')}</span>${seg('sound', [[1, t('on')], [0, t('off')]])}</div>
    <div class="st-row col"><span>${t('codeH')}</span><p>${t('codeP')}</p><button class="u-btn sm ghost" id="pc">${t('codeGo')}</button></div>
    <div class="st-row col"><span>${t('reset')}</span><p>${t('resetP')}</p><button class="u-btn sm danger" id="rs">${t('reset')}</button></div></div>`;
    $('#dx').onclick = () => d.close(); $('#pc').onclick = () => { d.close(); LWG_CODE.open({ folder: FOLDER, lang: M.lang, accent: '#D6006F', onDone: () => { save.off = 1; setTimeout(() => location.reload(), 500); } }); };
    $('#rs').onclick = () => { const b = $('#rs'); if (b.dataset.sure) { const keep = { lang: M.lang, theme: M.theme, sound: M.sound }; M = Object.assign(DEF(), keep); try { localStorage.removeItem('lwg:' + FOLDER); } catch (e) { /* ignore */ } save(); d.close(); go('home'); } else { b.dataset.sure = 1; b.textContent = t('resetSure'); } };
    $$('[data-s]', d).forEach(b => b.onclick = () => { const [k, v] = b.dataset.s.split(':'); M[k] = k === 'theme' ? v : +v; save(); if (k === 'sound') FX.play('ok'); const y = window.scrollY; draw(); window.scrollTo(0, y); paint(); }); };
  paint(); if (!d.open) d.showModal(); d.onclick = e => { if (e.target === d) d.close(); }; }

const API = { get M() { return M; }, set M(v) { M = v; }, save, go, jump, back, swap, draw, onward, isSeen, startProof, settings, mount, px, t, L, esc, IC, bar, starRow, view: () => view, arg: () => arg, trail, LZ, TK, C, K, KEY, FOLDER, parts, newRun, newLesson, header };
window.__MYM__ = API;
if (Q.get('theme') === 'dark' || Q.get('theme') === 'light') M.theme = Q.get('theme');
/* ?at= opens a screen directly, for pictures of the game: sheet:form, lesson:form/2 (a plate by number or name), proof:form/cards, story:rand, page:brief, lib:people, book */
if (Q.has('at')) { const [k, a = ''] = Q.get('at').split(':'), [x, y] = a.split('/'); draw(); if (k === 'sheet') jump('sheet', { id: x }); else if (k === 'lesson') jump('lesson', newLesson(x, /^\d+$/.test(y) ? +y : LZ.find(a).i, { peek: 0 })); else if (k === 'proof') jump('proof', newRun(x, y)); else if (k === 'page' || k === 'story') jump(k, { id: x }); else go(k, x ? { tab: x } : null); }
else draw();
share();
})();
