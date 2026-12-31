/* Good Eye: the shell. Screens, progress and rewards. */
(function () {
'use strict';
const G = GD, V = VIEW, TX = TEXT, D = TERMS, LS = LESSONS, Q = new URLSearchParams(location.search);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const KEY = 'good-eye', DEF = () => ({ lang: /^zh/i.test(navigator.language || '') ? 1 : 0, theme: 'light', sound: 1, xp: 0, jobs: {}, gym: {}, words: {}, stat: {}, day: 0, streak: 0, best: {}, free: [], badges: {}, read: {}, skip: {}, seen: {} });
let M = DEF(); try { Object.assign(M, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* a broken save starts fresh */ }
for (const k of ['jobs', 'gym', 'words', 'stat', 'best', 'badges', 'read', 'skip', 'seen']) if (!M[k] || typeof M[k] !== 'object') M[k] = {}; if (!Array.isArray(M.free)) M.free = [];
if (!M.theme) M.theme = 'light';   /* light until the player chooses; older saves hold an empty value */
if (Q.has('theme')) M.theme = Q.get('theme');
if (Q.has('lang')) M.lang = Q.get('lang') === 'zh' ? 1 : 0;
const save = () => { if (save.off) return; /* a progress code was just used: the page is about to load again */ try { localStorage.setItem(KEY, JSON.stringify(M)); } catch (e) { /* private mode */ } share(); };
/* Tells the Learning with Games home page how far this game is: one small record, kept in this browser only. */
const hubRec = (id, parts, rank, xp) => { const rec = { v: 1, pct: +(parts.reduce((a, p) => a + Math.min(1, p[1] / p[2]), 0) / parts.length).toFixed(4), parts, rank, xp }, key = 'lwg:' + id, old = JSON.parse(localStorage.getItem(key) || 'null'); if (!old || JSON.stringify({ ...old, at: 0 }) !== JSON.stringify({ ...rec, at: 0 })) localStorage.setItem(key, JSON.stringify({ ...rec, at: xp || parts.some(p => p[1]) ? Date.now() : 0 })); };
function share() { try { hubRec('learning-graphic-design', [[TX.ui.sLessons, LS.ORDER.filter(id => M.read[id]).length, LS.ORDER.length], [TX.ui.sJobs, JOBS.filter(jobDone).length, JOBS.length], [TX.ui.sStars, JOBS.reduce((a, j) => a + jobStars(j), 0), JOBS.reduce((a, j) => a + j.steps.length * 3, 0)], [TX.ui.sWords, Object.keys(M.words).length, Object.keys(D).length]], G.rank(M.xp).n, M.xp); } catch (e) {} }
const L = a => a[M.lang], t = (k, ...a) => { const s = TX.ui[k]; return s ? s[M.lang].replace(/\{(\d)\}/g, (_, i) => a[i] == null ? '' : a[i]) : k; };
let seedN = 0; const seed = () => Q.has('seed') ? +Q.get('seed') + 1000 * seedN++ : Math.floor(Math.random() * 2 ** 31);
const today = () => Q.has('day') ? +Q.get('day') : G.day(), streak = () => M.day === today() || G.nextDay(M.day || 0) === today() ? M.streak || 0 : 0;
FX.on = () => M.sound !== 0;
const IC = { lens: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M10.5 7.8v5.4M7.8 10.5h5.4"/>', back: '<path d="M15 5l-7 7 7 7"/>', gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/>', arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>' };
const ic = n => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
const stars = (n, of = 3) => `<span class="stars" aria-label="${n}/${of}">${Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('')}</span>`;
/* a small picture for every kind of round, drawn from the same few shapes */
const R4 = (c, x, y, w, h) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}"/>`, C3 = (c, x, y, r) => `<circle class="${c}" cx="${x}" cy="${y}" r="${r}"/>`, PA = (c, d) => `<path class="${c}" d="${d}"/>`;
const PIC = {
  ab: R4('fi', 6, 6, 22, 36) + R4('fp', 10, 12, 14, 5) + R4('fp', 10, 21, 9, 2) + R4('sk', 36, 6, 22, 36) + R4('fr', 40, 12, 6, 2) + R4('fi', 40, 18, 14, 2) + R4('fi', 40, 23, 14, 2),
  find: R4('sk', 8, 5, 30, 38) + R4('fi', 13, 11, 16, 5) + R4('fi', 13, 21, 20, 2) + R4('fi', 13, 26, 14, 2) + C3('skr', 42, 31, 11) + C3('fr', 42, 31, 3.5),
  tune: R4('fy', 6, 8, 34, 4) + R4('fi', 6, 22, 52, 4) + C3('fr', 40, 24, 9) + R4('fb', 6, 36, 20, 4),
  quiz_aa: R4('fi', 4, 6, 28, 36) + R4('sk', 32, 6, 28, 36) + R4('fp', 10, 20, 16, 4) + R4('fp', 10, 28, 10, 3) + R4('fy', 38, 20, 16, 4) + R4('fy', 38, 28, 10, 3),
  quiz_same: R4('fb', 4, 8, 28, 32) + R4('fy', 32, 8, 28, 32) + R4('fr', 13, 19, 10, 10) + R4('fr', 41, 19, 10, 10),
  quiz_scheme: C3('sk', 32, 24, 17) + C3('fr', 32, 7, 6) + C3('fb', 17, 33, 6) + C3('fy', 47, 33, 6),
  hue: R4('fr', 6, 8, 52, 8) + R4('fy', 6, 20, 52, 8) + R4('fb', 6, 32, 52, 8) + R4('fi', 20, 5, 4, 14) + R4('fi', 42, 17, 4, 14) + R4('fi', 30, 29, 4, 14),
  memo: R4('fr', 6, 6, 36, 36) + C3('fp', 44, 32, 12) + C3('sk', 44, 32, 12) + PA('sk', 'M44 25v7l5 3'),
  wheel: C3('sk', 32, 24, 18) + PA('sk', 'M32 24V6M32 24l15.6 9') + C3('fr', 32, 6, 5) + C3('fb', 47.6, 33, 5) + C3('fi', 32, 24, 3),
  quiz_font: '<text class="fi" x="6" y="40" style="font:700 42px Georgia,serif">A</text><text class="fr" x="36" y="40" style="font:800 30px Helvetica,Arial,sans-serif">a</text>',
  kern: '<text class="fi" x="4" y="36" style="font:800 36px Helvetica,Arial,sans-serif">A</text><text class="fr" x="34" y="36" style="font:800 36px Helvetica,Arial,sans-serif">V</text>' + PA('skb', 'M24 43h16M24 43l3-3M24 43l3 3M40 43l-3-3M40 43l-3 3'),
  set: R4('fi', 8, 7, 48, 4) + R4('fi', 8, 16, 48, 4) + R4('fi', 8, 25, 48, 4) + R4('fr', 8, 34, 28, 4),
  eye: PA('skb', 'M12 2v44') + R4('fi', 12, 6, 26, 8) + R4('fi', 12, 20, 40, 8) + R4('fr', 18, 34, 20, 8),
  spot: [0, 1, 2].map(r => [0, 1, 2, 3].map(q => r === 1 && q === 2 ? R4('fr', 37, 21, 10, 10) : R4('fi', 6 + q * 14, 5 + r * 14, 10, 10)).join('')).join(''),
  quiz_swiss: R4('sk', 8, 4, 30, 40) + R4('fr', 24, 8, 10, 10) + R4('fi', 12, 24, 20, 6) + R4('fi', 12, 34, 9, 2) + R4('fi', 24, 34, 9, 2) + C3('skr', 48, 30, 9) + PA('sk', 'M45 27c0-4 6-4 6 0c0 3-3 2-3 5M48 35v.5'),
  quiz_era: R4('fr', 4, 8, 16, 32) + R4('fy', 24, 8, 16, 32) + R4('fb', 44, 8, 16, 32) + C3('fp', 12, 18, 5) + R4('fi', 27, 28, 10, 8) + PA('fp', 'M46 36l6-12 6 12z'),
  sprint: C3('sk', 32, 27, 16) + R4('fi', 28, 3, 8, 5) + PA('fr', 'M32 27V11a16 16 0 0 1 13.9 24z'),
  daily: R4('sk', 8, 8, 48, 34) + R4('fi', 8, 8, 48, 9) + [0, 1, 2, 3, 4].map(i => C3(i < 3 ? 'fr' : 'fi', 15 + i * 8.5, 30, 3)).join(''),
  free: C3('fr', 22, 18, 13) + R4('fb', 28, 20, 24, 24) + PA('fy', 'M6 44l10-18 10 18z'),
  lib: R4('fi', 8, 6, 10, 36) + R4('fr', 21, 12, 10, 30) + R4('fb', 34, 6, 10, 36) + PA('fy', 'M47 42l4-32 8 1-4 32z')
}; PIC.studio = PIC.free;
const pict = k => `<svg class="pict" viewBox="0 0 64 48" aria-hidden="true">${PIC[k] || PIC.free}</svg>`;
const BS = [c => C3(c, 24, 24, 16), c => R4(c, 8, 8, 32, 32), c => PA(c, 'M24 6l18 34H6z'), c => PA(c, 'M8 40V8a32 32 0 0 1 32 32z')], BT = [c => C3(c, 33, 15, 8), c => R4(c, 6, 28, 14, 14), c => R4(c, 22, 4, 4, 40), c => PA(c, 'M42 42H26a16 16 0 0 1 16-16z')];
const bic = i => `<svg class="bic" viewBox="0 0 48 48" aria-hidden="true">${BS[i % 4](['fr', 'fb', 'fy'][i % 3])}${BT[(Math.floor(i / 4) + i) % 4](i % 2 ? 'fi' : ['fr', 'fb', 'fy'][(i + 1) % 3])}</svg>`;

const SCREENS = {}; let view = 'home', curJob = JOBS[0].id, libTab = 'lessons', RES = null;
const FULL = ['run', 'studio', 'sprint', 'lesson'];
function go(v) { view = v; refresh(); scrollTo(0, 0); }
function refresh() { document.documentElement.lang = M.lang ? 'zh-CN' : 'en'; document.documentElement.dataset.theme = M.theme; document.title = L(TX.ui.title); document.body.classList.toggle('full', FULL.includes(view)); document.body.dataset.view = view; header(); SCREENS[view](); GLOSS.refresh(); }
const toast = (html, cls = '') => { let box = $('#toasts'); if (!box) { box = document.createElement('div'); box.id = 'toasts'; box.setAttribute('role', 'status'); document.body.append(box); } const el = document.createElement('div'); el.className = 'toast ' + cls; el.innerHTML = html; box.append(el); setTimeout(() => el.remove(), 4200); };

/* ---------- progress and rewards ---------- */
const jobState = j => (M.jobs[j.id] && M.jobs[j.id].s) || {}, jobStars = j => j.steps.reduce((a, _, i) => a + (jobState(j)[i] || 0), 0), jobDone = j => (jobState(j)[j.steps.length - 1] || 0) > 0;
const BAD = [['first', () => (M.stat.rounds || 0) >= 1], ['three', () => (M.stat.three || 0) >= 1], ['combo5', () => (M.stat.combo || 0) >= 5], ['combo10', () => (M.stat.combo || 0) >= 10], ['job1', () => JOBS.filter(jobDone).length >= 1], ['jobs5', () => JOBS.filter(jobDone).length >= 5], ['jobsAll', () => JOBS.every(jobDone)], ['byEye', () => (M.stat.byEye || 0) >= 1],
  ['sprint1', () => (M.best.sprint || 0) >= 150], ['sprint2', () => (M.best.sprint || 0) >= 350], ['streak3', () => (M.streak || 0) >= 3], ['streak7', () => (M.streak || 0) >= 7], ['free', () => (M.stat.free || 0) >= 1], ['words20', () => Object.keys(M.words).length >= 20], ['lesson1', () => LS.ORDER.some(id => M.read[id])], ['lessons', () => LS.ORDER.every(id => M.read[id])]];
function badges() { let n = 0; BAD.forEach(([id, f], i) => { if (!M.badges[id] && f()) { M.badges[id] = today(); n++; toast(`${bic(i)}<span><small>${t('badgeNew')}</small><b>${t('b_' + id)}</b></span>`, 'tb'); } }); if (n) save(); return n; }
function reward({ job, idx, stars: st = 0, xp = 0, gym, combo = 0, daily, sprint, free, byEye }) { let gain = xp; const S = M.stat, td = today();
  if (job) { const s = (M.jobs[job.id] = M.jobs[job.id] || { s: {} }).s, old = s[idx] || 0; if (st > old) { gain += (st - old) * 10; s[idx] = st; } }
  if (gym) M.gym[gym] = Math.max(M.gym[gym] || 0, st);
  S.rounds = (S.rounds || 0) + 1; if (st === 3) S.three = (S.three || 0) + 1; S.combo = Math.max(S.combo || 0, combo); if (byEye) S.byEye = (S.byEye || 0) + 1; if (free) S.free = (S.free || 0) + 1;
  if (sprint != null) M.best.sprint = Math.max(M.best.sprint || 0, sprint);
  if (daily && M.day !== td) { M.streak = G.nextDay(M.day || 0) === td ? (M.streak || 0) + 1 : 1; M.day = td; gain += 20; }
  const r0 = G.rank(M.xp).i; M.xp += gain; const r = G.rank(M.xp); if (r.i > r0) { toast(`<span><small>${t('rankNew')}</small><b>${L(r.n)}</b></span>`, 'up'); FX.play('up'); }
  badges(); save(); return { xp: gain }; }
/* reading a lesson to its last plate counts once: a few points, and a part of the shared progress record */
function readLesson(id) { if (M.read[id]) return; M.read[id] = today(); const r0 = G.rank(M.xp).i; M.xp += 10; const r = G.rank(M.xp); toast(`<span><small>${t('lsGot')}</small><b>${L(LS.T[id].n)} · ${t('xpGain', 10)}</b></span>`, 'up'); if (r.i > r0) { toast(`<span><small>${t('rankNew')}</small><b>${L(r.n)}</b></span>`, 'up'); FX.play('up'); } else FX.play('ok'); badges(); save(); }
function result(o) { RES = o; go('result'); }
SCREENS.result = () => { const o = RES; if (!o) return go('home'); const fresh = !!o.fresh; o.fresh = false;
  $('main').innerHTML = `<div class="res s${o.stars} ${fresh ? 'fresh' : ''}"><div class="resband"><div class="wrap"><p class="kick">${o.kick}</p><div class="bigstars" aria-label="${o.stars}/3">${[0, 1, 2].map(i => `<i class="${i < o.stars ? 'on' : ''}" style="animation-delay:${.1 + i * .2}s">★</i>`).join('')}</div>${o.big ? `<div class="big">${o.big}</div>` : ''}<h1>${o.head}</h1><p class="xpl">${t('xpGain', `<b id="xpn">${fresh ? 0 : o.xp}</b>`)}</p></div></div>
    <div class="wrap resb"><p class="lead">${o.note}</p><div class="row">${o.btns.map(([cls, n], i) => `<button class="btn big ${cls}" data-b="${i}">${n}</button>`).join('')}</div>${o.pages ? `<div class="ba">${o.pages.map(([n], i) => `<figure><div class="ph" data-pg="${i}"></div><figcaption>${n}</figcaption></figure>`).join('')}</div>` : ''}${o.list ? `<h2>${t('checks')}</h2><ul class="ck wide">${o.list.map(([ok, n, s]) => `<li class="${ok ? 'y' : 'n'}"><i>${ok ? '✓' : '✕'}</i><b>${n}</b><span>${s}</span></li>`).join('')}</ul>` : ''}${o.review && o.review.length ? LE.review(o.review) : ''}</div></div>`;
  $$('[data-b]').forEach(b => b.onclick = o.btns[+b.dataset.b][2]); if (o.pages) $$('[data-pg]').forEach(n => n.append(V.page(o.pages[+n.dataset.pg][1], M.lang, Math.min(300, n.clientWidth || 300))));
  if (fresh) { FX.count($('#xpn'), o.xp); if (o.stars === 3) { FX.confetti(); FX.play('star'); } else if (o.stars) FX.play('mid'); } };

/* ---------- header ---------- */
const NAV = [['home', 'navJobs'], ['gym', 'navGym'], ['lib', 'navLib'], ['port', 'navPort']];
function header() { const r = G.rank(M.xp), on = view === 'job' ? 'home' : view, s = streak(),
    name = `<span class="mark"><i></i><i></i><i></i></span>${L(TX.ui.title)}`, brand = view === 'home' ? `<span class="brand">${name}</span>` : `<button class="brand" data-go="home" title="${t('homeT')}" aria-label="${t('homeT')}">${name}</button>`;   /* the top left is always this game: away from its home page it leads there */
  $('header').innerHTML = `${brand}<nav>${NAV.map(([v, k]) => `<button data-go="${v}" aria-current="${on === v ? 'page' : 'false'}">${t(k)}</button>`).join('')}</nav><div class="hud">${s ? `<span class="streak" title="${t('streakT', s)}"><i></i>${s}</span>` : ''}<button class="rank" data-go="port" title="${t('xp', M.xp)}"><b>${L(r.n)}</b><span class="bar"><i style="width:${Math.round(r.part * 100)}%"></i></span></button><button class="btn sm setb" id="set">${ic('gear')}<span>${t('settings')}</span></button></div>`;
  $$('header [data-go]').forEach(b => b.onclick = () => { if (view === 'studio') ST.keep(); go(b.dataset.go); }); $('#set').onclick = settings; }

/* ---------- home ---------- */
const thumb = (box, doc, w) => { box.innerHTML = ''; box.append(V.page(doc, M.lang, w || box.clientWidth || 200)); };
const jobDoc = j => { const s = M.jobs[j.id]; return s && s.doc && s.doc.lang === M.lang ? s.doc.doc : j.doc(M.lang, 'bad'); };
/* the poster on the home screen is a toy: drag the shapes, tap one to recolour it, shuffle for a new layout */
const PALS = [['#F4F1EA', '#141414', '#D8271C', '#1F4E9C', '#F2C12E'], ['#141414', '#F4F1EA', '#F2C12E', '#FF5B4E', '#7FA8F5'], ['#D8271C', '#FFFFFF', '#141414', '#F2C12E', '#F4F1EA'], ['#1F4E9C', '#FFFFFF', '#F2C12E', '#FF5B4E', '#F4F1EA'], ['#F2C12E', '#141414', '#D8271C', '#1F4E9C', '#FFFFFF']];
let BOARD = null;
/* five composed layouts on a grid of 12 by 16 units of 30. c circle [x, y, size], s square [x, y, w, h], d diamond [x, y, size], b bar [x, y, w], ty the top of the title; z the order from back to front */
const LAYS = [{ c: [4, -2, 10], s: [1, 4, 4, 4], d: [8.5, 11, 2], b: [1, 8.5, 10], ty: 9.25 }, { c: [1, 7, 7], s: [7, 1, 4, 4], d: [7.5, 9.5, 3], b: [1, 6, 10], ty: 1 }, { z: 'scd', s: [0, 0, 12, 8], c: [5, 1, 6], d: [2, 4.5, 3], b: [1, 8.5, 3], ty: 9.25 }, { c: [-3, -3, 10], s: [7, 1, 4, 4], d: [8, 6.5, 2], b: [1, 8.25, 2], ty: 9 }, { z: 'scd', s: [8, 0, 4, 16], c: [4, 1, 7], d: [1.5, 5.5, 2], b: [1, 8.5, 4], ty: 9.25 }];
function boardDoc(R) { const pi = Math.floor(R() * PALS.length), [bg, ink, a, b, c3] = PALS[pi], u = 30, cs = G.shuffle(R, [a, b, c3]), Y = LAYS[Math.floor(R() * LAYS.length)], box = (id, [x, y, w, h = w], color, o) => ({ id, type: 'rect', x: x * u, y: y * u, w: w * u, h: h * u, color, ...o });
  const S = { c: box('c', Y.c, cs[0], { r: 999 }), s: box('s', Y.s, cs[1]), d: box('d', Y.d, cs[2], { rot: 45 }) };
  return { w: 360, h: 480, bg, pal: pi, els: [...[...(Y.z || 'csd')].map(k => S[k]), { id: 'b', type: 'rect', x: Y.b[0] * u, y: Y.b[1] * u, w: Y.b[2] * u, h: 9, color: ink },
    { id: 'title', role: 'title', group: 'title', t: TX.ui.boardT, x: u, y: Y.ty * u, size: 76, weight: 800, font: 'sans', color: ink, align: 'l', lead: .92, track: -.045 }, { id: 'sub', role: 'meta', group: 'sub', t: TX.ui.boardS, x: u, y: 444, size: 11, weight: 700, font: 'sans', color: ink, align: 'l', lead: 1.3, track: .08 }] }; }
function board(box) { if (!BOARD) BOARD = boardDoc(G.rng(Q.has('seed') ? +Q.get('seed') : today())); const pg = V.page(BOARD, M.lang, Math.min(480, box.clientWidth || 340)); pg.classList.add('edit', 'board'); box.innerHTML = ''; box.append(pg);
  const wire = () => pg.querySelectorAll('.el').forEach(n => { n.onpointerdown = ev => { ev.preventDefault(); const e = BOARD.els.find(x => x.id === n.dataset.id), x0 = e.x, y0 = e.y, px = ev.clientX, py = ev.clientY, k = pg.k; let moved = false; pg.classList.remove('anim'); try { n.setPointerCapture(ev.pointerId); } catch (x) { /* synthetic pointer */ }
      n.onpointermove = m => { const dx = (m.clientX - px) / k, dy = (m.clientY - py) / k; if (!moved && Math.hypot(dx, dy) < 3) return; moved = true; const nx = Math.round((x0 + dx) / 15) * 15, ny = Math.round((y0 + dy) / 15) * 15; if (nx !== e.x || ny !== e.y) { e.x = nx; e.y = ny; n.style.left = nx + 'px'; n.style.top = ny + 'px'; FX.play('snap'); } };
      n.onpointerup = n.onpointercancel = () => { n.onpointermove = null; if (moved) return; const P = PALS[BOARD.pal], opts = e.type === 'rect' ? [P[2], P[3], P[4], P[1]] : [P[1], P[2], P[3]]; e.color = opts[(opts.indexOf(e.color) + 1) % opts.length]; V.morph(pg, BOARD, M.lang); FX.play('tick'); }; }; });
  wire(); return { shuffle() { BOARD = boardDoc(G.rng(seed())); V.morph(pg, BOARD, M.lang); wire(); FX.play('snap'); } }; }
const dailyDone = () => M.day === today();
/* every test goes through the gate: a lesson that has not been read or skipped comes first */
const test = (step, o = {}) => { const from = view, home = ['home', 'gym', 'lib', 'job', 'port'].includes(from) ? from : 'gym', back = o.back || (() => go(home)); LE.gate(step, { key: 'gym:' + DR.key(step), back }, () => DR.start(step, { back, backN: home === 'gym' ? 'toGym' : 'lsBack' })); };
/* once lessons have been read, one of the five is a picture question from one of the lessons read longest ago, so that old lessons come back */
const dailyItems = () => { const items = G.daily(today(), M.lang), had = LS.ORDER.filter(id => M.read[id] && LS.T[id].cards.length); if (had.length) { const old = [...had].sort((a, b) => M.read[a] - M.read[b]).slice(0, Math.max(3, Math.ceil(had.length / 3))); items[1] = { k: 'card', topic: old[today() % old.length] }; } return items; };
const startDaily = () => { const step = { k: 'mix', key: 'daily', daily: true, items: dailyItems() }; LE.gate(step, { key: 'daily', back: () => go('home') }, () => DR.start(step, { seed: Q.has('seed') ? seed() : today() * 13 + 1 })); };
const startSprint = () => { const from = view; LE.gate({ k: 'sprint' }, { key: 'sprint', back: () => go(from) }, DR.sprint); };
const tile = (k, cls, kick, h, sub) => `<button class="play ${cls}" data-play="${k}">${pict(k)}<span class="pk">${kick}</span><b>${h}</b><small>${sub}</small></button>`;
const tiles = list => list.map(k => k === 'daily' ? tile(k, 'p1', t('plDailyK'), t('k_daily'), t(dailyDone() ? 'plDailyDone' : 'plDailyP', streak())) : k === 'sprint' ? tile(k, 'p2', t('plSprintK'), t('k_sprint'), t('plSprintP', M.best.sprint || 0)) : k === 'free' ? tile(k, 'p3', t('plFreeK'), t('k_free'), t('plFreeP')) : tile(k, 'p4', t('plLibK'), t('plLibH'), t('plLibP'))).join('');
const play = k => k === 'daily' ? startDaily() : k === 'sprint' ? startSprint() : k === 'free' ? ST.openFree() : openLib('lessons');
const two = n => String(n).padStart(2, '0'), nRead = ids => ids.filter(id => M.read[id]).length;
SCREENS.home = () => { const next = JOBS.find(j => !jobDone(j)) || JOBS[JOBS.length - 1], total = JOBS.reduce((a, j) => a + jobStars(j), 0), max = JOBS.reduce((a, j) => a + j.steps.length * 3, 0), chs = LS.CHAPTERS.map(c => ({ c, ids: c.ids.filter(id => LS.T[id]) })).filter(x => x.ids.length);
  $('main').innerHTML = `<section class="hero"><div class="heroin"><div class="herotx"><p class="kick">${t('kick')}</p><div><h1>${t('heroH')}</h1><p class="lead">${t('heroP2')}</p><div class="row"><button class="btn pri big" id="cont">${t(total ? 'continue' : 'begin', L(next.n))}${ic('arrow')}</button></div></div></div>
    <div class="heroart"><div id="art"></div></div><p class="herost mut">${t('heroStat', total, max, JOBS.filter(jobDone).length, JOBS.length)}</p><div class="herocap"><p>${t('boardTip')}</p><button class="btn sm" id="bsh">${t('boardShuffle')}</button><button class="btn sm" id="bmk">${t('boardMake')}</button></div></div></section>
  <section class="wrap homew"><div class="shead"><h2>${t('lsH')}</h2><p>${t('homeLs', LS.ORDER.length, chs.length)}</p><span class="scount">${t('lsCount', nRead(LS.ORDER), LS.ORDER.length)}</span></div>
  <div class="hchs noterm">${chs.map(({ c, ids }, i) => `<button class="hch" data-hch="${c.id}"><b>${two(i + 1)}</b><span class="hcn">${L(c.n)}</span><span class="hcs">${L(c.sum)}</span><span class="hcc">${nRead(ids)}/${ids.length}</span><i class="hcb"><i style="width:${nRead(ids) / ids.length * 100}%"></i></i></button>`).join('')}</div>
  <div class="shead"><h2>${t('jobsH')}</h2><p>${t('jobsP')}</p><span class="scount">${JOBS.filter(jobDone).length}/${JOBS.length}</span></div><div class="jobs">${JOBS.map((j, i) => `<button class="job" data-job="${j.id}"><div class="jposter"><div class="jthumb" data-th="${j.id}"></div>${jobDone(j) ? `<span class="done">✓ ${t('done')}</span>` : ''}</div><div class="jmeta"><p class="jk"><b>${two(i + 1)}</b><span>${L(j.skill)}</span></p><h3>${L(j.n)}</h3><p>${L(j.q)}</p><div class="pipsr">${j.steps.map((_, k) => stars(jobState(j)[k] || 0)).join('')}</div></div></button>`).join('')}</div>
  <div class="shead"><h2>${t('navGym')}</h2><p>${t('homeGym')}</p></div><div class="plays">${tiles(['daily', 'sprint', 'free'])}</div>
  <a class="hub" href="../index.html?lang=${M.lang ? 'zh' : 'en'}"><span><b>${t('hub')}</b><small>${t('hubT')}</small></span>${ic('arrow')}</a></section>`;
  $('#cont').onclick = () => openJob(next.id); $$('[data-play]').forEach(b => b.onclick = () => play(b.dataset.play)); $$('[data-job]').forEach(b => b.onclick = () => openJob(b.dataset.job));
  $$('[data-hch]').forEach(b => b.onclick = () => { openLib('lessons'); const s = document.getElementById('ch-' + b.dataset.hch); if (s) s.scrollIntoView({ block: 'start' }); });
  $$('[data-th]').forEach(n => { const j = JOBS.find(x => x.id === n.dataset.th), d = jobDoc(j), h = n.parentElement.clientHeight - 56, w = n.parentElement.clientWidth - 56; thumb(n, d, Math.min(w, h * d.w / d.h)); });
  const B = board($('#art')); $('#bsh').onclick = B.shuffle; $('#bmk').onclick = () => { const d = JSON.parse(JSON.stringify(BOARD)); delete d.pal; ST.openFree(null, d); }; };

/* ---------- one job ---------- */
function openJob(id) { curJob = id; go('job'); }
function startStep(job, idx) { const s = job.steps[idx]; LE.gate(s, { job, key: job.id + ':' + idx, back: () => openJob(job.id) }, () => s.k === 'studio' ? ST.open(job, idx) : DR.start(s, { job, idx })); }
const jobLessons = j => LS.ORDER.filter(id => j.steps.some(s => LS.of(s, j.id).includes(id)));
SCREENS.job = () => { const j = JOBS.find(x => x.id === curJob), n = JOBS.indexOf(j), st = jobState(j);
  $('main').innerHTML = `<div class="jband" style="--h:${j.hue}"><div class="wrap"><button class="lnk" data-go="home">${ic('back')}${t('allJobs')}</button><div class="jbin"><div class="jbt"><p class="kick">${t('jobN', n + 1, JOBS.length)}</p><h1>${L(j.n)}</h1><p class="q">${L(j.q)}</p><p class="jwho noterm">${L(j.who)} · ${L(j.skill)}</p></div><figure class="jpiece"><div class="ph" id="jp"></div><figcaption>${t(M.jobs[j.id] && M.jobs[j.id].doc ? 'yourPiece' : 'clientPiece')}</figcaption></figure></div></div></div>
  <div class="wrap jobp"><div>
  <div class="jbody"><h2>${t('lsFirstH')}</h2><ul class="steps lzrs">${LE.rows(jobLessons(j))}</ul><h2>${t('stepsH')}</h2><ol class="steps">${j.steps.map((s, i) => `<li><span class="spic">${pict(s.k === 'studio' ? 'studio' : DR.key(s))}</span><div><b class="noterm">${t('k_' + DR.key(s))}</b><span>${s.k === 'studio' ? L(j.task) : t('d_' + DR.key(s))}</span></div>${stars(st[i] || 0)}<button class="btn ${!st[i] && (i ? st[i - 1] : jobLessons(j).every(id => M.read[id])) ? 'pri' : ''}" data-step="${i}">${t(st[i] ? 'again' : 'start')}</button></li>`).join('')}</ol>
  <details class="acc" ${jobStars(j) ? '' : 'open'}><summary>${t('whatLearn')}</summary><p>${L(j.learn)}</p><div class="like"><h3>${t('glLike')}</h3><p>${L(j.like)}</p></div></details>
  <h4>${t('playWith')}</h4><div class="row tight">${j.must.filter(r => r !== 'overlap').slice(0, 6).map(r => `<button class="btn sm" data-toy="${r}">${L(TX.rule[r].n)}</button>`).join('')}${j.id === 'swiss' ? `<button class="btn sm" data-lib="swiss">${t('tabSwiss')}</button><button class="btn sm" data-lib="grid">${t('tabGrid')}</button>` : ''}${j.id === 'brand' || j.id === 'app' ? `<button class="btn sm" data-lib="colour">${t('tabColour')}</button>` : ''}</div></div></div></div>`;
  $$('main [data-go]').forEach(b => b.onclick = () => go(b.dataset.go)); $$('[data-step]').forEach(b => b.onclick = () => startStep(j, +b.dataset.step)); const d = jobDoc(j), box = $('#jp'); thumb(box, d, Math.min(box.clientWidth, 460, 440 * d.w / d.h)); };

/* ---------- free practice ---------- */
const GYM = [{ k: 'find', n: 6 }, { k: 'ab', pool: null, n: 8 }, { k: 'tune', n: 8 }, { k: 'eye', tasks: ['align', 'gaps', 'centre', 'optical', 'align', 'gaps'] }, { k: 'eye', key: 'spot', tasks: ['spot', 'spot', 'spot', 'spot', 'spot', 'spot'] }, { k: 'kern', n: 4 }, { k: 'set', n: 3 }, { k: 'quiz', kind: 'font', n: 8 },
  { k: 'hue', n: 5 }, { k: 'hue', key: 'memo', memo: true, n: 5 }, { k: 'wheel', n: 5 }, { k: 'quiz', kind: 'scheme', n: 8 }, { k: 'quiz', kind: 'same', n: 8 }, { k: 'quiz', kind: 'aa', n: 8 }, { k: 'quiz', kind: 'era', n: 8 }, { k: 'quiz', kind: 'swiss', n: 6 }];
SCREENS.gym = () => { $('main').innerHTML = `<div class="wrap"><div class="phead"><p class="kick">${t('navGym')}</p><h1>${t('gymH')}</h1><p class="lead">${t('gymP')}</p><div class="row tight"><button class="btn" data-lib="lessons">${t('toLessons')} · ${t('lsCount', LS.ORDER.filter(id => M.read[id]).length, LS.ORDER.length)}</button></div></div><div class="plays two">${tiles(['sprint', 'daily'])}</div><div class="gyms">${GYM.map((s, i) => `<div class="lzgw"><button class="gym c${i % 4}" data-g="${i}"><span class="gpic">${pict(DR.key(s))}</span><span class="tag">${t('g_' + s.k)}</span><h3>${t('k_' + DR.key(s))}</h3><p>${t('d_' + DR.key(s))}</p>${stars(M.gym[DR.key(s)] || 0)}</button><button class="btn sm lzgl" data-lgym="${i}">${LS.of(s).length === 1 ? t('lsGoto', L(LS.T[LS.of(s)[0]].n)) : `${t('lsInTest')} · ${LS.of(s).length}`}</button></div>`).join('')}</div></div>`;
  $$('[data-g]').forEach(b => b.onclick = () => test(GYM[+b.dataset.g])); $$('[data-lgym]').forEach(b => b.onclick = () => { const s = GYM[+b.dataset.lgym], back = () => go('gym'); LE.forRound(s, () => DR.start(s, { back, backN: 'toGym' }), back); }); $$('[data-play]').forEach(b => b.onclick = () => play(b.dataset.play)); };

/* ---------- my work ---------- */
SCREENS.port = () => { const r = G.rank(M.xp), done = JOBS.filter(jobDone), total = JOBS.reduce((a, j) => a + jobStars(j), 0), max = JOBS.reduce((a, j) => a + j.steps.length * 3, 0), got = BAD.filter(([id]) => M.badges[id]).length;
  $('main').innerHTML = `<div class="wrap"><div class="phead"><p class="kick">${t('navPort')}</p><h1>${L(r.n)}</h1><div class="rankbar"><span class="bar"><i style="width:${Math.round(r.part * 100)}%"></i></span><span>${r.to == null ? t('topRank') : t('toNext', r.to - M.xp, L(G.RANK[r.i + 1].slice(1)))}</span></div><div class="tiles"><div><b>${M.xp}</b>${t('sXp')}</div><div><b>${done.length}/${JOBS.length}</b>${t('sJobs')}</div><div><b>${total}/${max}</b>${t('sStars')}</div><div><b>${streak()}</b>${t('sStreak')}</div><div><b>${M.best.sprint || 0}</b>${t('sSprint')}</div><div><b>${Object.keys(M.words).length}/${Object.keys(D).length}</b>${t('sWords')}</div><div><b>${LS.ORDER.filter(id => M.read[id]).length}/${LS.ORDER.length}</b>${t('sLessons')}</div></div></div>
  <h2>${t('badgesH')} <span class="cnt">${got}/${BAD.length}</span></h2><div class="bwall">${BAD.map(([id], i) => `<div class="bdg ${M.badges[id] ? 'on' : ''}">${bic(i)}<b>${t('b_' + id)}</b><small>${t('bd_' + id)}</small></div>`).join('')}</div>
  <h2>${t('freeH')}</h2><p class="lead">${t('freeP')}</p><div class="frees"><button class="newfree" id="nf"><b>＋</b><span>${t('freeNew')}</span></button>${M.free.map((f, i) => `<button class="freep" data-free="${i}" aria-label="${t('freeOpen', i + 1)}"><div class="ph" data-fp="${i}"></div>${stars(f.stars || 0)}</button>`).join('')}</div>
  <h2>${t('portH')}</h2><p class="lead">${t('portP')}</p><div class="works">${JOBS.map(j => { const has = M.jobs[j.id] && M.jobs[j.id].doc; return `<article class="work"><h3>${L(j.n)}</h3><div class="pair"><figure><div class="ph" data-w="${j.id}:bad"></div><figcaption>${t('before')}</figcaption></figure><figure>${has ? `<div class="ph" data-w="${j.id}:mine"></div>` : `<div class="ph empty"><button class="btn sm" data-job="${j.id}">${t('goJob')}</button></div>`}<figcaption>${t('after')}</figcaption></figure></div></article>`; }).join('')}</div></div>`;
  $('#nf').onclick = () => ST.openFree(); $$('[data-free]').forEach(b => b.onclick = () => ST.openFree(+b.dataset.free)); $$('[data-fp]').forEach(n => { const d = M.free[+n.dataset.fp].doc; thumb(n, d, Math.min(150, 190 * d.w / d.h)); });
  $$('[data-job]').forEach(b => b.onclick = () => openJob(b.dataset.job)); $$('[data-w]').forEach(n => { const [id, k] = n.dataset.w.split(':'), j = JOBS.find(x => x.id === id), d = k === 'bad' ? j.doc(M.lang, 'bad') : M.jobs[id].doc.doc; thumb(n, d, Math.min(n.clientWidth, 220 * d.w / d.h, 220)); }); };

/* ---------- the library: five playgrounds and a glossary ---------- */
const TABS = [['lessons', 'lsTab'], ['rules', 'tabRules'], ['history', 'tabHistory'], ['swiss', 'tabSwiss'], ['grid', 'tabGrid'], ['colour', 'tabColour'], ['words', 'tabWords']];
let wq = '';
function openLib(tab) { libTab = tab; const d = $('dialog'); if (d.open) d.close(); go('lib'); }
SCREENS.lib = () => { const body = { lessons: LE.list, rules: PL.rules, history: PL.history, swiss: PL.swiss, grid: PL.grid, colour: PL.colour, words: libWords }[libTab];
  $('main').innerHTML = `<div class="wrap lib"><div class="phead"><p class="kick">${t('navLib')}</p><h1>${t(TABS.find(x => x[0] === libTab)[1])}</h1></div><div class="tabs" role="tablist">${TABS.map(([k, n]) => `<button role="tab" aria-selected="${libTab === k}" data-tab="${k}">${t(n)}</button>`).join('')}</div><div id="lb"></div></div>`;
  $$('[data-tab]').forEach(b => b.onclick = () => { libTab = b.dataset.tab; refresh(); }); body($('#lb')); };
function libWords(el) { const ids = Object.keys(D), show = () => { const q = wq.trim().toLowerCase(), hit = ids.filter(id => !q || (D[id].n.join(' ') + ' ' + D[id].a.join(' ')).toLowerCase().includes(q)); $('#wl').innerHTML = hit.map(id => `<button class="word ${M.words[id] ? 'seen' : ''}" data-term="${id}"><b>${L(D[id].n)}</b><span>${L(D[id].w)}</span></button>`).join('') || `<p class="mut">${t('noWord')}</p>`; };
  el.innerHTML = `<p class="lead">${t('wordsP', Object.keys(M.words).length, ids.length)}</p><input type="search" id="wq" placeholder="${t('search')}" value="${wq.replace(/"/g, '&quot;')}" aria-label="${t('search')}"><div class="words noterm" id="wl"></div>`; $('#wq').oninput = e => { wq = e.target.value; show(); }; show(); }
document.addEventListener('click', e => { const r = e.target.closest('[data-toy],[data-rule]'), l = e.target.closest('[data-lib]'); if (r) PL.openToy(r.dataset.toy || r.dataset.rule); if (l) openLib(l.dataset.lib); });

/* ---------- settings ---------- */
function resetAll() { const keepers = { lang: M.lang, theme: M.theme, sound: M.sound }; M = Object.assign(DEF(), keepers); CTX.M = M; save(); location.reload(); }
function settings() { const d = $('dialog'), seg = (k, o, now) => `<div class="seg">${o.map(([v, n]) => `<button data-s="${k}:${v}" aria-pressed="${String(v) === String(now)}">${n}</button>`).join('')}</div>`;
  const draw = () => { d.innerHTML = `<div class="dlg"><div class="hd"><h2>${t('settings')}</h2><button class="btn sm" id="dx">${t('close')}</button></div><div class="srow"><b>${t('setLang')}</b>${seg('lang', [[0, 'English'], [1, '中文']], M.lang)}</div><div class="srow"><b>${t('setTheme')}</b>${seg('theme', [['auto', t('thAuto')], ['light', t('thLight')], ['dark', t('thDark')]], M.theme)}</div><div class="srow"><b>${t('setSound')}</b>${seg('sound', [[1, t('on')], [0, t('off')]], M.sound === 0 ? 0 : 1)}</div><div class="srow"><span><b>${t('carry')}</b><small>${t('carryP')}</small></span><button class="btn sm" id="pc">${t('carryB')}</button></div><div class="srow rst"><span><b>${t('reset')}</b><small>${t('resetP')}</small></span><button class="btn sm" id="rs">${t('reset')}</button></div></div>`;
    $('#dx').onclick = () => d.close(); $('#rs').onclick = ask; $('#pc').onclick = () => { d.close(); LWG_CODE.open({ folder: 'learning-graphic-design', lang: M.lang, accent: '#D8271C', onDone: () => { save.off = 1; setTimeout(() => location.reload(), 500); } }); }; $$('[data-s]', d).forEach(b => b.onclick = () => { const [k, v] = b.dataset.s.split(':'); M[k] = k === 'lang' || k === 'sound' ? +v : v; save(); if (k === 'sound') FX.play('ok'); if (k === 'lang') { BOARD = null; if (view === 'result') { RES = null; view = 'home'; } } if (k !== 'sound') refresh(); draw(); }); };
  const ask = () => { d.innerHTML = `<div class="dlg"><h2>${t('resetH')}</h2><p>${t('resetQ')}</p><div class="row"><button class="btn" id="no">${t('resetNo')}</button><button class="btn danger" id="yes">${t('resetYes')}</button></div></div>`; $('#no').onclick = draw; $('#yes').onclick = resetAll; $('#no').focus(); };
  d.className = 'small'; draw(); d.showModal(); }

const CTX = { $, $$, L, t, go, SCREENS, lang: () => M.lang, seed, ic, M, save, refresh, reward, result, last: () => RES, openJob, startStep, JOBS, view: () => view, DR: () => DR, toast, pict, stars, readLesson, openLib, test, LE: () => LE };
const DR = DRILLS(CTX), ST = STUDIO(CTX), PL = PLAY(CTX), LE = LEARN(CTX);
GLOSS.start({ lang: () => M.lang, t, seen: id => { if (!M.words[id]) { M.words[id] = 1; save(); badges(); } } });
/* redraw when the window really changes size; a phone hiding its address bar is not a reason to reset a slider */
let rz, lastW = innerWidth; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (document.querySelector('dialog[open]') || (innerWidth === lastW && !FULL.includes(view))) return; lastW = innerWidth; refresh(); }, 180); });
window.__GE__ = { get M() { return M; }, G, go, openJob, startStep, DR, ST, PL, LE, LS, JOBS, GYM, openLib, settings, play, badges, view: () => view, ready: null };
/* nothing is drawn or measured before the letters are there. They are packed into the page, so this takes a moment only */
const FACES = Object.values(G.FM.FAM).flatMap(f => ['400', '700'].map(w => `${w} 16px "${f}"`)).concat('italic 400 16px "LWG Old"', 'italic 700 16px "LWG Old"');
window.__GE__.ready = Promise.race([Promise.all(FACES.map(f => document.fonts.load(f).catch(() => 0))).then(() => document.fonts.ready), new Promise(r => setTimeout(r, 3000))]).then(() => { refresh(); share(); });
})();
