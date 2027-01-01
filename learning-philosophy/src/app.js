/* Think Again: screens, saved progress, cards, rewards. */
(function () {
'use strict';
const P = PH, LB = PH.LABS, V = VIEW, TX = TEXT, KEY = 'think-again';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const url = new URLSearchParams(location.search), URLSEED = url.has('seed') ? +url.get('seed') : null, TODAY = url.has('day') ? +url.get('day') : P.day();
const blank = () => ({ lang: /^zh/i.test(navigator.language || '') ? 1 : 0, theme: '', sound: 1, xp: 0, j: {}, gym: {}, labs: {}, seen: {}, words: {}, stat: { rounds: 0, three: 0, combo: 0 }, day: 0, streak: 0, best: { sprint: 0 }, badges: {}, know: {}, miss: [], ask: {}, read: {} });
let M = blank(); try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && typeof s === 'object') M = { ...blank(), ...s, stat: { ...blank().stat, ...(s.stat || {}) }, best: { ...blank().best, ...(s.best || {}) } }; } catch (e) { /* start fresh */ }
if (M.theme !== 'dark') M.theme = ''; if (!M.read || typeof M.read !== 'object') M.read = {}; if (!Array.isArray(M.miss)) M.miss = [];
if (url.has('lang')) M.lang = url.get('lang') === 'zh' ? 1 : 0;
const save = () => { if (save.off) return; /* a progress code was just used: the page is about to load again */ try { localStorage.setItem(KEY, JSON.stringify(M)); } catch (e) { /* private mode */ } share(); };
/* Tells the Learning with Games home page how far this game is: one small record, kept in this browser only. */
const hubRec = (id, parts, rank, xp) => { const rec = { v: 1, pct: +(parts.reduce((a, p) => a + Math.min(1, p[1] / p[2]), 0) / parts.length).toFixed(4), parts, rank, xp }, key = 'lwg:' + id, old = JSON.parse(localStorage.getItem(key) || 'null'); if (!old || JSON.stringify({ ...old, at: 0 }) !== JSON.stringify({ ...rec, at: 0 })) localStorage.setItem(key, JSON.stringify({ ...rec, at: xp || parts.some(p => p[1]) ? Date.now() : 0 })); };
function share() { try { hubRec('learning-philosophy', [[TX.ui.st_read, nRead(), P.STORIES.length], [TX.ui.st_met, lit(), P.T.length], [TX.ui.st_stars, LB.JOURNEYS.reduce((a, j) => a + jStars(j), 0), LB.JOURNEYS.length * 12]], P.rank(M.xp).name, M.xp); } catch (e) {} }
const lang = () => M.lang, L = p => (p ? p[M.lang] : ''), t = (k, ...a) => { const p = TX.ui[k]; if (!p) return k; return p[M.lang].replace(/\{(\d)\}/g, (_, i) => a[+i]); };
FX.on = () => !!M.sound;
let view = 'home', arg = null, last = null, runs = 0;
const strHash = s => [...String(s)].reduce((h, ch) => (Math.imul(h, 31) + ch.charCodeAt(0)) | 0, 7);
const seed = id => (URLSEED != null ? (URLSEED * 977 + Math.abs(strHash(id)) % 9973 + runs++ * 131) | 0 : ((Date.now() & 0x7fffffff) ^ strHash(id)) | 0);
const SCREENS = {}, FULL = ['run', 'sprint'];
const C = { $, $$, L, t, esc, lang, seed, SCREENS, TX, get M() { return M; }, save, view: () => view, go, back: leave, up: back, upName: backTo, reward, toast, link, seen, stood, thinkerHTML, storyHTML, readStory, nRead, know, miss, level: id => P.level(id, M.seen, M.know), gym: id => startGym(id), PL: () => PL };
const DR = DRILLS(C), PL = PLAY(C);

/* ---------- moving between screens ----------
   Every jump to a deeper screen remembers the place it left: the screen, what it showed, and how far down the page you were.
   Each deeper screen has one way back (marked data-back), and it leads to exactly that place.
   The five screens in the top bar are starting points: reaching one of them clears the trail.
   A round, the sprint and the result page are passed through, never returned to. Moving inside one kind of screen
   (next story, next puzzle) keeps the place you first came from. */
const ROOT = ['home', 'gym', 'labs', 'lib', 'me'], PASSING = ['run', 'sprint', 'result'], trail = [];
const BACKWORD = { home: 'backHome', gym: 'backGym', labs: 'allLabs', lib: 'backLib', me: 'backMe', journey: 'backJourney' };
function go(v, a, o = {}) { if (v === 'story' && view !== 'story' && !o.back) stScope = view === 'lib' && PL.tab === 'stories' ? PL.trad : '';
  if (!o.back && v !== view && !PASSING.includes(view)) { trail.push({ view, arg: view === 'lib' ? PL.tab : arg, y: scrollY }); if (trail.length > 24) trail.shift(); }
  view = v; arg = a === undefined ? null : a; closeSheet(); refresh(); scrollTo(0, o.y || 0); }
/* back to where you came from; fv and fa name the usual parent, used when nothing was remembered */
function back(fv = 'home', fa) { const p = trail.pop(); if (p) go(p.view, p.arg, { back: true, y: p.y }); else go(fv, fa, { back: true }); }
/* the words on the way back say where it leads */
function backTo(fv = 'home', fa, own = {}) { const p = trail[trail.length - 1] || { view: fv, arg: fa }; const key = own[p.view] || (p.view === 'lib' && p.arg === 'stories' ? 'allStoriesShort' : BACKWORD[p.view]) || 'back'; return t(key); }
/* leaving a round: o says how it was started, in case nothing was remembered */
const home0 = o => (o && o.journey ? ['journey', o.journey] : [(o && o.from) || 'gym']);
function leave(o) { back(...home0(o)); }
function refresh() { if (ROOT.includes(view)) trail.length = 0; hsync(); document.documentElement.lang = M.lang ? 'zh-CN' : 'en'; document.documentElement.dataset.theme = M.theme || ''; V.theme(M.theme === 'dark' ? 'night' : 'paper'); document.title = t('title'); header(); const main = $('main'); main.className = ''; document.body.classList.toggle('full', FULL.includes(view)); (SCREENS[view] || SCREENS.home)(main, arg); $('#app > footer').innerHTML = FULL.includes(view) ? '' : `<p>${t('foot')}</p>`; }

/* ---------- header ---------- */
const NAV = [['home', 'nav_home'], ['gym', 'nav_gym'], ['labs', 'nav_labs'], ['lib', 'nav_lib'], ['me', 'nav_me']];
function header() { const r = P.rank(M.xp), pct = r.next ? Math.round((M.xp - r.at) / (r.next - r.at) * 100) : 100, on = v => v === view || (v === 'home' && view === 'journey') || (v === 'labs' && (view === 'lab' || view === 'ask')) || (v === 'lib' && view === 'story');
  /* the top left on every screen: the game's own mark and name. Away from the home page it is a button that leads there;
     on the home page it is not a control. The way to the other games is not in the bar: it is the last thing on the home page. */
  const mark = `<span class="mark"><svg viewBox="0 0 24 24"><path d="M12 1.5l2.2 8.3 8.3 2.2-8.3 2.2-2.2 8.3-2.2-8.3L1.5 12l8.3-2.2z" fill="currentColor"/></svg></span><b>${t('title')}</b>`;
  const lead = view === 'home' ? `<span class="logo">${mark}</span>` : `<button class="logo" data-go="home" title="${t('homeT')}" aria-label="${t('homeT')}">${mark}</button>`;
  $('#app > header').innerHTML = `${lead}<nav>${NAV.map(([v, k]) => `<button data-go="${v}" class="${on(v) ? 'on' : ''}">${t(k)}</button>`).join('')}</nav>
    <div class="hr">${M.streak ? `<span class="streak" title="${t('streakTip')}">◆ ${M.streak}</span>` : ''}<span class="rank"><b>${L(r.name)}</b><i><u style="width:${pct}%"></u></i></span><button class="btn sm" id="set">${t('settings')}</button></div>`;
  $$('[data-go]', $('#app > header')).forEach(b => b.onclick = () => go(b.dataset.go)); $('#set').onclick = settings; }

/* ---------- cards ---------- */
const whoBtn = (id, cls = '') => { const x = P.t(id); return `<button class="who ${cls}" data-t="${id}">${V.seal(x, M.lang)}<b>${x.n[M.lang]}</b>${V.orig(x, M.lang)}</button>`; };
function thinkerHTML(id, compact) { const x = P.t(id), h = V.hueOf(x), s = P.school(x.school), shaped = P.T.filter(y => y.from.includes(id));
  const more = `<p class="life gl">${esc(L(x.life))}</p>${x.saying ? `<blockquote class="saying"><p>${esc(x.saying[M.lang])}</p>${M.lang === 0 && /[\u4e00-\u9fff]/.test(x.saying[1]) ? `<p class="orig">${esc(x.saying[1])}</p>` : ''}<cite>${esc(L(x.saying[2]))}</cite></blockquote>` : ''}
    <dl class="facts"><dt>${t('works')}</dt><dd>${x.works.map(w => esc(L(w))).join('<br>')}</dd>${x.from.length ? `<dt>${t('shapedBy')}</dt><dd class="row">${x.from.map(y => whoBtn(y, 'sm')).join('')}</dd>` : ''}${shaped.length ? `<dt>${t('shaped')}</dt><dd class="row">${shaped.map(y => whoBtn(y.id, 'sm')).join('')}</dd>` : ''}<dt>${t('against')}</dt><dd class="row">${x.vs.map(y => whoBtn(y, 'sm')).join('')}</dd></dl>`;
  const sts = P.storiesOf(id);
  return `<article class="tcard" style="--h:${V.HUES[h]};--ho:${V.on(h)}"><header>${V.seal(x, M.lang, 'xl')}<div><span class="kick">${L(P.TRADS[x.trad].n)} · ${L(P.ERAS[x.era].n)}</span><h2>${x.n[M.lang]}${V.orig(x, M.lang)}</h2><span class="yr">${P.years(x, M.lang)} · ${P.livedText(x, M.lang, undefined, true)}</span><p class="tag">${esc(L(x.tag))}</p><span class="signname">✦ ${t('sign')} ${V.signName(x, M.lang)}</span></div></header>
    ${sts.length ? `<section class="stories"><h3 class="sub">${t('theirStories')}</h3>${sts.map((st, k) => `<details class="stx" data-stx="${st.id}" ${k === 0 && compact ? 'open' : ''}><summary><span class="stk k-${st.kind}">${t('kind_' + st.kind)}</span><b>${esc(L(st.t))}</b><small>${esc(L(st.hook))}</small></summary>${storyHTML(st, { inline: true })}</details>`).join('')}</section><h3 class="sub">${t('theirIdeas')}</h3>` : ''}
    <p class="one">${esc(L(x.one))}</p><p class="like"><b>${t('thinkOf')}</b> ${esc(L(x.like))}</p>
    <div class="ideas3">${x.ideas.map((i, k) => `<details class="acc" ${k === 0 && !sts.length ? 'open' : ''}><summary><em>${k + 1}</em>${esc(L(i.h))}</summary><p class="gl">${esc(L(i.t))}</p>${refHTML(i)}</details>`).join('')}</div>
    <p class="row"><button class="chip" data-s="${s.id}">${esc(L(s.n))}${x.fuzzy ? ` · ${t('disputed')}` : ''}</button>${P.IDEAS.filter(i => i.by.includes(id)).slice(0, 4).map(i => `<button class="chip" data-i="${i.id}">${esc(L(i.n))}</button>`).join('')}</p>
    ${compact ? `<details class="acc more"><summary>${t('moreAbout')}</summary>${more}</details>` : more}</article>`; }
/* one story: where and when, then the telling. A person's philosophy in short, each idea with their own words, is read once:
   it follows the last of their stories. An earlier story ends with a line saying which story it comes after. Inside a card the stories stand alone. */
/* the thinker's own words for an idea, with the place in the book. The original is shown whenever it is Chinese or English. */
function refHTML(i) { const r = i.ref; if (!r) return ''; const l = M.lang, code = l ? 'zh' : 'en', other = l ? (r.o !== 'zh' ? r.q[0] : '') : (r.o === 'zh' ? r.q[1] : '');
  return `<blockquote class="ref"><p>${esc(r.q[l])}</p>${other ? `<p class="orig" lang="${l ? 'en' : 'zh'}">${esc(other)}</p>` : ''}<cite>${esc(L(r.at))}${r.o !== code ? ` · ${t('trFrom', t('lang_' + r.o))}` : ''}</cite></blockquote>`; }
function philHTML(x) { return `<section class="stphil"><h4>${t('philOf', V.short(x, M.lang) + V.origText(x, M.lang))}</h4><p class="one gl">${esc(L(x.one))}</p><ol>${x.ideas.map(i => `<li><b>${esc(L(i.h))}</b><span class="gl">${esc(L(i.t))}</span>${refHTML(i)}</li>`).join('')}</ol></section>`; }
function storyHTML(st, o = {}) { const x = P.t(st.by);
  return `<div class="story ${o.inline ? 'in' : ''}"><p class="stwhere"><span>${esc(L(st.where))}</span>${o.inline ? '' : `<span class="stk k-${st.kind}">${t('kind_' + st.kind)}</span>`}</p>
    <div class="sttext">${st.s.map(pp => `<p>${esc(L(pp))}</p>`).join('')}</div>
    ${o.inline ? '' : o.later ? `<p class="stblater">${t('stbLater', V.short(x, M.lang), esc(L(o.later.t)))}</p>` : philHTML(x)}
    <p class="stsrc">${t('source')} ${esc(L(st.src))}${st.kind === 'legend' ? ` · ${t('legendNote')}` : ''}</p></div>`; }
function nRead() { return P.STORIES.filter(st => M.read[st.id]).length; }
/* a story counts as read once its ending has been shown */
function readStory(id, bonus) { const st = P.story(id); if (!st) return; const first = !M.read[id]; if (first) { M.read[id] = 1; M.xp += 10 + (bonus || 0); } seen(st.by); save(); if (first) { badges(); if (view !== 'run') header(); } return first; }
function ideaHTML(id) { const i = P.idea(id), s = i.school && P.school(i.school);
  return `<article class="icardx"><span class="kick">${L(P.AREAS[i.area])}</span><h2>${esc(L(i.n))}</h2>${i.orig && i.orig !== L(i.n) ? `<p class="orig">${esc(i.orig)}</p>` : ''}<p class="one gl">${esc(L(i.def))}</p><p class="like"><b>${t('thinkOf')}</b> ${esc(L(i.like))}</p><p class="gl"><b>${t('example')}</b> ${esc(L(i.ex))}</p>${i.not ? `<p class="notx gl"><b>${t('notThis')}</b> ${esc(L(i.not))}</p>` : ''}
    <p class="row">${i.by.map(b => whoBtn(b, 'sm')).join('')}${s ? `<button class="chip" data-s="${s.id}">${esc(L(s.n))}</button>` : ''}</p></article>`; }
function schoolHTML(id) { const s = P.school(id), m = P.T.filter(x => x.school === id);
  return `<article class="icardx"><span class="kick">${t('school')}</span><h2>${esc(L(s.n))}</h2><p class="orig">${esc(L(s.when))}</p><p class="one gl">${esc(L(s.one))}</p><p class="row">${m.map(x => whoBtn(x.id)).join('')}</p>${s.key.length ? `<p class="row">${s.key.map(i => `<button class="chip" data-i="${i}">${esc(L(P.idea(i).n))}</button>`).join('')}</p>` : ''}</article>`; }
const stack = [];
function sheet(kind, id, push = true) { const d = $('dialog'); if (push) stack.push([kind, id]);
  if (kind === 't') seen(id); if (kind === 'i') { M.words[id] = 1; save(); badges(); }
  d.className = 'sheet'; d.innerHTML = `<div class="shbar">${stack.length > 1 ? `<button class="btn sm" id="shb">← ${t('back')}</button>` : '<span></span>'}<button class="btn sm" id="shx">${t('close')}</button></div><div class="shbody">${kind === 't' ? thinkerHTML(id) : kind === 'i' ? ideaHTML(id) : schoolHTML(id)}</div>`;
  $('#shx').onclick = closeSheet; if ($('#shb')) $('#shb').onclick = () => { stack.pop(); const [k, i] = stack[stack.length - 1]; sheet(k, i, false); };
  link($('.shbody'), kind === 't' ? id : kind === 'i' ? id : null); if (!d.open) d.showModal(); $('.shbody').scrollTop = 0; hsync(); }
function closeSheet() { const d = $('dialog'); stack.length = 0; if (d.open) d.close(); hsync(); }
function seen(id) { if (!M.seen[id]) { M.seen[id] = 1; save(); badges(); $$(`.lv0[data-t="${id}"]`).forEach(b => { b.classList.remove('lv0'); b.classList.add('lv1'); }); } }
/* three right answers about a thinker make their star shine */
function know(id) { M.know[id] = (M.know[id] || 0) + 1; if (M.know[id] === 3) toast(`<small>${t('starBright')}</small><b>${P.t(id).n[M.lang]}</b>`, 'tb'); save(); }
/* a missed question goes into the review deck and leaves it when answered right */
const qKey = x => JSON.stringify([x.k, x.t, x.i, x.ci, x.f, x.e, x.p, x.form, x.si, x.flip, x.s, x.k === 'first' ? x.opts.slice().sort() : 0]);
function miss(q, ok) { const k = qKey(q); M.miss = M.miss.filter(x => qKey(x) !== k); if (!ok) { const c2 = { ...q }; delete c2.r; M.miss.push(c2); if (M.miss.length > 40) M.miss.shift(); } save(); }
const bright = () => P.T.filter(x => P.level(x.id, M.seen, M.know) === 2).length, lit = () => P.T.filter(x => P.level(x.id, M.seen, M.know) >= 1).length;
const company = () => { const c2 = Object.fromEntries(P.company(M.labs).map(x => [x.id, x.n])); for (const a of P.ASK) if (M.ask[a.id] != null) { const id = a.opts[M.ask[a.id]].by; c2[id] = (c2[id] || 0) + 1; } return Object.entries(c2).map(([id, n]) => ({ id, n })).sort((a, b) => b.n - a.n); };
function stood() { save(); badges(); if (view !== 'run') header(); }

/* names of thinkers and ideas inside explanations become links to their cards */
let TERMS = null, TL = -1;
function terms() { if (TERMS && TL === M.lang) return TERMS; TL = M.lang; const out = [];
  for (const x of P.T) { const full = M.lang ? x.n[1].replace(/（.*）/, '') : x.n[0].replace(/\s*\(.*\)/, ''), sh = V.short(x, M.lang); for (const n of new Set([full, sh])) if (n.length >= 2) out.push({ n, k: 't', id: x.id }); }
  for (const i of P.IDEAS) { if (M.lang && i.id === 'eudaimonia') continue; const n = M.lang ? i.n[1].replace(/（.*）/, '') : i.n[0].replace(/\s*\(.*\)/, '').replace(/^The /, '').toLowerCase(); if (n.length >= (M.lang ? 2 : 6)) out.push({ n, k: 'i', id: i.id, ci: !M.lang }); }
  return (TERMS = out.sort((a, b) => b.n.length - a.n.length)); }
function link(el, self) { if (!el) return; const used = new Set(self ? [self] : []);
  for (const box of $$('.gl', el)) { if (box.dataset.lk) continue; box.dataset.lk = 1; const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) { if (node.parentElement.closest('button,a,summary')) continue; let rest = node, guard = 0;
      while (rest && guard++ < 6) { const txt = rest.nodeValue, low = txt.toLowerCase(); let best = null;
        for (const tm of terms()) { if (used.has(tm.id)) continue; let at = tm.ci ? low.indexOf(tm.n) : txt.indexOf(tm.n); if (at < 0) continue; if (!M.lang && (/[A-Za-zÀ-ÿ]/.test(txt[at - 1] || '') || /[A-Za-zÀ-ÿ]/.test(txt[at + tm.n.length] || ''))) continue; if (!best || at < best.at) best = { at, tm }; }
        if (!best) break; const { at, tm } = best; used.add(tm.id); const mid = rest.splitText(at), after = mid.splitText(tm.n.length), b = document.createElement('button'); b.className = 'tm'; b.dataset[tm.k] = tm.id; b.textContent = mid.nodeValue; mid.replaceWith(b); rest = after; } } } }

/* ---------- toasts and badges ---------- */
function toast(msg, cls = '') { let box = $('#toasts'); if (!box) { box = document.createElement('div'); box.id = 'toasts'; document.body.appendChild(box); } const el = document.createElement('div'); el.className = 'toast ' + cls; el.innerHTML = msg; box.appendChild(el); setTimeout(() => el.classList.add('out'), 2600); setTimeout(() => el.remove(), 3100); }
const jDone = j => STEPS.every(s => (M.j[j.id] || {})[s] > 0), stands = () => LB.LIST.filter(x => M.labs[x.id]).length;
const BAD = [['first', () => M.stat.rounds >= 1], ['three', () => M.stat.three >= 1], ['combo5', () => M.stat.combo >= 5], ['combo10', () => M.stat.combo >= 10], ['stand5', () => stands() >= 5], ['standAll', () => stands() >= LB.LIST.length], ['journey1', () => LB.JOURNEYS.some(jDone)], ['journeyAll', () => LB.JOURNEYS.every(jDone)],
  ['meet20', () => Object.keys(M.seen).length >= 20], ['meetAll', () => Object.keys(M.seen).length >= P.T.length], ['words20', () => Object.keys(M.words).length >= 20], ['bridge', () => (M.gym.pair || 0) >= 3], ['logic', () => (M.gym.valid || 0) >= 3 && (M.gym.fallacy || 0) >= 3], ['sprint1', () => M.best.sprint >= 150], ['sprint2', () => M.best.sprint >= 350], ['streak3', () => M.streak >= 3], ['streak7', () => M.streak >= 7], ['ask', () => Object.keys(M.ask).length >= P.ASK.length], ['duel', () => (M.gym.duel || 0) >= 3], ['bright10', () => bright() >= 10], ['skyAll', () => bright() >= P.T.length], ['read10', () => nRead() >= 10], ['readEach', () => P.T.every(x => P.storiesOf(x.id).some(st => M.read[st.id]))], ['readAll', () => P.STORIES.length > 0 && nRead() >= P.STORIES.length]];
function badges() { let got = false; for (const [k, f] of BAD) if (!M.badges[k] && f()) { M.badges[k] = TODAY; got = true; toast(`<small>${t('newBadge')}</small><b>${t('b_' + k)}</b>`, 'tb'); } if (got) { save(); FX.play('up'); } }

/* ---------- journeys ---------- */
const STEPS = ['stand', 'meet', 'whose', 'match', 'order', 'idea'];
const stepSpec = (j, s) => ({ id: `${j.id}.${s}`, title: j.n, sub: TX.ui['s_' + s], ...( s === 'stand' ? { kind: 'stand', labs: [j.lab, ...(j.lab2 ? [j.lab2] : [])] } : s === 'meet' ? { kind: 'meet', pool: j.cast } : s === 'whose' ? { kind: 'whose', n: 6, pool: j.cast } : s === 'match' ? { kind: 'match', n: 2, pool: j.ideas } : s === 'order' ? { kind: 'order', n: 3, pool: j.cast } : { kind: 'idea', n: 6, pool: j.ideas }) });
const startStep = (j, s) => DR.start(stepSpec(j, s), { journey: j.id, step: s });
const jStars = j => STEPS.slice(2).reduce((a, s) => a + ((M.j[j.id] || {})[s] || 0), 0), jNext = j => STEPS.find(s => !((M.j[j.id] || {})[s] > 0));
const starRow = (n, of = 3) => `<span class="stars" aria-label="${n}/${of}">${'★'.repeat(n)}<i>${'★'.repeat(of - n)}</i></span>`;

const stCard = (st, cls = '') => { const x = P.t(st.by); return `<button class="stcard ${cls} ${M.read[st.id] ? 'read' : ''}" data-st="${st.id}">${V.seal(x, M.lang)}<span class="stc"><span class="stk k-${st.kind}">${t('kind_' + st.kind)}</span><b>${esc(L(st.t))}</b><small>${esc(L(st.hook))}</small><em>${V.short(x, M.lang)} · ${esc(L(st.where))}${M.read[st.id] ? ` · ✓ ${t('readDone')}` : ''}</em></span></button>`; };
SCREENS.home = main => { const cur = LB.JOURNEYS.find(j => !jDone(j)) || LB.JOURNEYS[0], doneToday = M.day === TODAY, total = LB.JOURNEYS.reduce((a, j) => a + jStars(j), 0), nx = P.nextStory(M.read), sod = P.storyOfDay(TODAY), nr = nRead(), sx = sod && P.t(sod.by);
  const shelf = P.STORIES.filter(st => !M.read[st.id] && (!sod || st.id !== sod.id)).slice(0, 3);
  main.innerHTML = `<section class="hero"><div class="hl"><span class="kick">${t('heroKick')}</span><h1>${t('heroTitle')}</h1><p class="lead">${t('heroLead', P.T.length, P.STORIES.length)}</p>
      <button class="btn big pri" id="cta">${nx ? `${t(nr ? 'ctaGo' : 'ctaStart')} ${esc(L(nx.t))} →` : `${t('ctaJourney')} ${esc(L(cur.n))} →`}</button><p class="mut sm">${t('heroStat', nr, P.STORIES.length, lit(), P.T.length)}</p></div>
      ${sod ? `<button class="sod" data-st="${sod.id}"><span class="qtag">${t('storyOfDay')}</span>${V.seal(sx, M.lang, 'xl')}<span class="stwhere"><span>${esc(L(sod.where))}</span><span class="stk k-${sod.kind}">${t('kind_' + sod.kind)}</span></span><b class="sodt">${esc(L(sod.t))}</b><span class="sodh">${esc(L(sod.hook))}</span><span class="sodp">${esc(L(sod.s[0]))}</span><span class="btn">${t('readStory')} →</span></button>` : ''}</section>
    ${shelf.length ? `<section><div class="sech"><h2>${t(nr ? 'keepReading' : 'startHere')}</h2><p>${t('shelfLead')}</p><button class="lk" id="allst">${t('allStories', P.STORIES.length)} →</button></div><div class="stgrid three">${shelf.map(st => stCard(st)).join('')}</div></section>` : ''}
    <section><div class="sech"><h2>${t('journeys')}</h2><p>${t('journeysLead')}</p></div><div class="jgrid">${LB.JOURNEYS.map((j, i) => `<button class="jcard ${jDone(j) ? 'done' : ''}" data-j="${j.id}" style="--h:${V.HUES[j.hue]};--ho:${V.on(j.hue)}"><span class="jn">${String(i + 1).padStart(2, '0')}</span><b class="jq">${esc(L(j.n))}</b><span class="js">${esc(L(j.sub))}</span><span class="jc">${j.cast.slice(0, 7).map(id => V.seal(P.t(id), M.lang)).join('')}</span><span class="jf">${starRow(Math.round(jStars(j) / 4))}<em>${jDone(j) ? '✓ ' + t('done') : t('stepsOf', STEPS.filter(s => (M.j[j.id] || {})[s] > 0).length, STEPS.length)}</em></span></button>`).join('')}</div></section>
    <section><div class="sech"><h2>${t('alsoPlay')}</h2></div><div class="plays">${[['daily', 0, doneToday ? t('d_dailyDone', M.streak) : t('d_daily', M.streak)], ['sprint', 1, t('d_sprint', M.best.sprint)], ['labs', 2, t('d_labs', stands(), LB.LIST.length)], ['ask', 3, t('d_ask', Object.keys(M.ask).length, P.ASK.length)]].map(([k, h, dsc]) => `<button class="play" data-play="${k}" style="--h:${V.HUES[[0, 1, 5, 2][h]]};--ho:${V.on([0, 1, 5, 2][h])}"><span class="pk">${t('pk_' + k)}</span><b>${t('k_' + k)}</b><small>${dsc}</small></button>`).join('')}</div></section>
    <button class="skycard" id="skyc"><span class="cap"><b>${t('skyTitle')}</b><span>${t('skyLead')}</span><em>${t('skyCount', lit(), bright(), P.T.length)}</em></span>${PL.mini()}</button>
    <a class="hub" href="../index.html?lang=${M.lang ? 'zh' : 'en'}" title="${t('hubT')}"><span class="hubw"><b>${t('hub')}</b><small>${t('hubSub')}</small></span><i aria-hidden="true">→</i></a>`;
  $('#cta').onclick = () => (nx ? go('story', nx.id) : go('journey', cur.id)); $('#skyc').onclick = () => go('lib', 'time'); if ($('#allst')) $('#allst').onclick = () => go('lib', 'stories'); $$('[data-j]', main).forEach(b => b.onclick = () => go('journey', b.dataset.j)); $$('[data-play]', main).forEach(b => b.onclick = () => play(b.dataset.play)); };
/* ---------- the reader: one story to a page ---------- */
/* a story counts as read once its end has come into view: where the philosophy begins, or the line that stands in its place on an earlier story */
/* Before the story comes the person in short (aboutHTML): where they lived, their dynasty or age and years, then a few lines on their life.
   The place, age and years always show; the lines on the life are open on the person's first story and folded on a later one. */
const aboutHTML = (x, open) => `<details class="stb" ${open ? 'open' : ''}><summary><span class="stbk">${t('openCardOf', V.short(x, M.lang))}</span><span class="stbf"><i>${t('stbWhere')}</i>${esc(L(x.home))}</span><span class="stbf"><i>${t('stbWhen')}</i>${P.livedText(x, M.lang, undefined, true)} · ${P.years(x, M.lang)}</span></summary><p class="stbl"><b>${esc(L(x.tag))}${M.lang ? '。' : '.'}</b> ${esc(L(x.life))}</p></details>`;
/* The next and the previous story follow the list the story was opened from. Opened from the Library's story list with a tradition chosen,
   that is the stories of that tradition (stScope names it); opened from anywhere else, it is every story, in the order the home page reads them.
   Turning the page keeps the list, and the way back still leads to the place the first story was opened from. */
let stIO = null, stScope = '';
SCREENS.story = (main, id) => { const st = P.story(id); if (!st) return go('lib', 'stories'); const x = P.t(st.by), nav = P.storyNav(id, stScope, M.read), at = nav.at, prev = nav.prev, next = nav.next, to = next || nav.unread;
  /* this person's stories and the place of this one among them */
  const own = P.storiesOf(x.id), ko = own.indexOf(st), later = own[ko + 1], nth = q => { const l = P.storiesOf(q.by); return t('stbOf', l.indexOf(q) + 1, l.length, V.short(P.t(q.by), M.lang)); };
  const inList = nav.trad ? L(P.TRADS[nav.trad].n) : '', pos = k => `${inList ? inList + ' · ' : ''}<span>${t('stnPos', k + 1, nav.n)}</span>`;
  const no = () => (inList ? t('storyNoIn', at + 1, nav.n, inList) : t('storyNo', at + 1, nav.n)) + (M.read[st.id] ? ` · ✓ ${t('readDone')}` : '');
  const name = q => `${esc(L(q.t))} (${V.short(P.t(q.by), M.lang)})`, step = (q, k, ch) => (q ? `<button class="stnstep" data-st="${q.id}" title="${t(k)}: ${name(q)}" aria-label="${t(k)}: ${name(q)}">${ch}</button>` : '<span class="stnstep stnnone"></span>');
  /* the way on: the next story by title and thinker; on the last one, a story not read yet, or the whole list once all are read */
  const big = to ? `<button class="stnnext" data-st="${to.id}"><span class="stnk">${next ? `${t('nextStory')} · ${pos(at + 1)}` : t('stnEndUnread')}</span>${V.seal(P.t(to.by), M.lang)}<b>${esc(L(to.t))}</b><small>${nth(to)} · ${esc(L(to.where))}${M.read[to.id] ? ` · ✓ ${t('readDone')}` : ''}</small><i class="stnarr" aria-hidden="true">→</i></button>`
    : `<button class="stnnext stnend" id="stnall"><span class="stnk">${t('stnAllRead', P.STORIES.length)}</span><b>${t('allStoriesShort')}</b><small>${t('stnAgain')}</small><i class="stnarr" aria-hidden="true">→</i></button>`;
  main.className = 'run'; main.innerHTML = `<p class="crumbs stntop"><button class="lk" id="stall" data-back>← ${backTo('lib', 'stories')}</button><span class="stnpos">${step(prev, 'stnPrev', '‹')}<span id="stno">${no()}</span>${step(next, 'nextStory', '›')}</span></p>
    <article class="page"><header class="pghead">${V.seal(x, M.lang, 'xl')}<div><span class="kick">${t('stbOf', ko + 1, own.length, `<button class="lk" data-t="${x.id}">${x.n[M.lang]}${V.origText(x, M.lang)}</button>`)}</span><h1>${esc(L(st.t))}</h1><p class="hook">${esc(L(st.hook))}</p></div></header>
      ${aboutHTML(x, ko === 0)}
      ${storyHTML(st, { later })}
      <footer class="pgfoot"><div class="stn" role="navigation" aria-label="${t('stnLabel')}">${big}
        <p class="stnrow">${prev ? `<button class="stnprev" data-st="${prev.id}"><i aria-hidden="true">←</i> <span>${t('stnPrev')}</span> <b>${esc(L(prev.t))}</b></button>` : '<span></span>'}<button class="lk" data-t="${x.id}">${t('openCardOf', V.short(x, M.lang))}</button></p>
        ${prev || next ? `<p class="stnkeys">${t('stnKeys')}</p>` : ''}</div></footer></article>`;
  $('#stall').onclick = () => back('lib', 'stories'); link(main); if ($('#stnall')) $('#stnall').onclick = () => go('lib', 'stories');
  if (stIO) { stIO.disconnect(); stIO = null; }
  if (!M.read[st.id]) { const done = () => { if (readStory(st.id, 0) && $('#stno')) { $('#stno').textContent = no(); FX.play('star'); } };
    if (!('IntersectionObserver' in window)) done(); else { stIO = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { stIO.disconnect(); stIO = null; if (view === 'story' && arg === id) done(); } }); stIO.observe($('.stphil, .stblater', main)); } } };
/* the arrow keys turn the page on a story: right for the next one, left for the one before */
function stKey(e) { if (view !== 'story' || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return false; const b = $(e.key === 'ArrowRight' ? '.stnnext[data-st]' : '.stnprev'); if (!b) return false; b.click(); return true; }
function play(k) { if (k === 'daily') { const d = P.daily(TODAY); DR.start({ id: 'daily', title: TX.ui.k_daily, items: [{ k: 'stand', lab: d.lab }, ...d.items] }, { daily: true, from: 'home' }); } else if (k === 'sprint') DR.sprint(); else if (k === 'labs') go('labs'); else if (k === 'time') go('lib', 'time'); else if (k === 'ask') go('ask'); }

SCREENS.journey = (main, id) => { const j = P.journey(id); if (!j) return go('home'); const i = LB.JOURNEYS.indexOf(j), st = M.j[j.id] || {}, nx = jNext(j);
  main.innerHTML = `<section class="jband" style="--h:${V.HUES[j.hue]};--ho:${V.on(j.hue)}"><button class="lk" id="jb" data-back>← ${backTo('home', null, { home: 'allJourneys' })}</button><span class="kick">${t('journeyN', i + 1, LB.JOURNEYS.length)}</span><h1>${esc(L(j.n))}</h1><p>${esc(L(j.sub))}</p><span class="jn">${String(i + 1).padStart(2, '0')}</span></section>
    <div class="jbody"><div><h2 class="sec">${t('steps')}</h2><ol class="steps">${STEPS.map((s, k) => `<li class="${st[s] > 0 ? 'done' : ''} ${s === nx ? 'next' : ''}"><em>${k + 1}</em><div><b>${t('s_' + s)}</b><small>${t('sd_' + s)}</small></div>${k < 2 ? `<span class="tick">${st[s] > 0 ? '✓' : ''}</span>` : starRow(st[s] || 0)}<button class="btn ${s === nx ? 'pri' : ''}" data-step="${s}">${t(st[s] > 0 ? 'again' : 'start')}</button></li>`).join('')}</ol></div>
      <aside><h2 class="sec">${t('cast')}</h2><div class="castgrid">${j.cast.map(c2 => whoBtn(c2)).join('')}</div><h2 class="sec">${t('ideasHere')}</h2><p class="row">${j.ideas.map(x => `<button class="chip" data-i="${x}">${esc(L(P.idea(x).n))}</button>`).join('')}</p></aside></div>`;
  $('#jb').onclick = () => back('home'); $$('[data-step]', main).forEach(b => b.onclick = () => startStep(j, b.dataset.step)); };

/* ---------- practice ---------- */
const GYM = [{ id: 'story', kind: 'story', n: 8 }, { id: 'whose', kind: 'whose', n: 8 }, { id: 'idea', kind: 'idea', n: 8 }, { id: 'whoidea', kind: 'whoidea', n: 8 }, { id: 'school', kind: 'school', n: 8 }, { id: 'pair', kind: 'pair', n: 6 }, { id: 'duel', kind: 'duel', n: 5 }, { id: 'order', kind: 'order', n: 4 }, { id: 'match', kind: 'match', n: 3 }, { id: 'first', kind: 'first', n: 10 }, { id: 'valid', kind: 'valid', n: 8 }, { id: 'fallacy', kind: 'fallacy', n: 8 }];
function startReview() { DR.start({ id: 'review', title: TX.ui.k_review, sub: TX.ui.c_review, items: M.miss.slice(-8).map((q, i) => P.reshuffle(q, seed('review') + i)) }, { from: 'gym', review: true }); }
function startGym(id) { const g = GYM.find(x => x.id === id); DR.start({ ...g, title: TX.ui['k_' + g.id], sub: TX.ui['c_' + g.id] }, { from: 'gym' }); }
SCREENS.gym = main => { main.innerHTML = `<section class="pghd"><span class="kick">${t('nav_gym')}</span><h1>${t('gymTitle')}</h1><p class="lead">${t('gymLead')}</p></section>
    <section class="plays two">${[['sprint', 1, t('d_sprint', M.best.sprint)], ['daily', 0, M.day === TODAY ? t('d_dailyDone', M.streak) : t('d_daily', M.streak)]].map(([k, h, dsc]) => `<button class="play" data-play="${k}" style="--h:${V.HUES[h]};--ho:${V.on(h)}"><span class="pk">${t('pk_' + k)}</span><b>${t('k_' + k)}</b><small>${dsc}</small></button>`).join('')}</section>
    <div class="gymgrid">${M.miss.length ? `<button class="gym rev" id="rev"><span class="gk">${t('c_review')}</span><b>${t('k_review')}</b><small>${t('d_review', M.miss.length)}</small></button>` : ''}${GYM.map((g, i) => `<button class="gym" data-gym="${g.id}" style="--h:${V.HUES[i % 7]};--ho:${V.on(i % 7)}"><span class="gk">${t('c_' + g.id)}</span><b>${t('k_' + g.id)}</b><small>${t('d_' + g.id)}</small>${starRow(M.gym[g.id] || 0)}</button>`).join('')}</div>`;
  $$('[data-play]', main).forEach(b => b.onclick = () => play(b.dataset.play)); $$('[data-gym]', main).forEach(b => b.onclick = () => startGym(b.dataset.gym)); if ($('#rev')) $('#rev').onclick = startReview; };

/* ---------- results ---------- */
function reward(r) { const o = r.o || {}; M.xp += r.xp; M.stat.rounds++; if (r.stars === 3 && !r.free) M.stat.three++; M.stat.combo = Math.max(M.stat.combo, r.combo || 0); const before = P.rank(M.xp - r.xp).i; r.extra = '';
  if (o.journey) { const st = (M.j[o.journey] = M.j[o.journey] || {}); st[o.step] = Math.max(st[o.step] || 0, r.stars); }
  else if (r.sprint != null) { r.record = r.sprint > M.best.sprint; M.best.sprint = Math.max(M.best.sprint, r.sprint); }
  else if (o.daily) { if (M.day !== TODAY) { M.streak = M.day && P.nextDay(M.day) === TODAY ? M.streak + 1 : 1; M.day = TODAY; M.xp += 20; r.xp += 20; } r.extra = t('dailyDone', M.streak); }
  else if (o.review) r.extra = M.miss.length ? t('reviewLeft', M.miss.length) : t('reviewClear');
  else if (r.spec && r.spec.id) M.gym[r.spec.id] = Math.max(M.gym[r.spec.id] || 0, r.stars);
  r.up = P.rank(M.xp).i > before; last = r; save(); go('result'); badges(); if (r.up) toast(`<small>${t('newRank')}</small><b>${L(P.rank(M.xp).name)}</b>`, 'tb'); FX.play(r.stars === 3 ? 'up' : 'star'); if (r.stars === 3) FX.confetti(); }
SCREENS.result = main => { const r = last; if (!r) return go('home'); const o = r.o || {}, j = o.journey && P.journey(o.journey), nx = j && jNext(j), h = r.stars === 3 ? 5 : r.stars === 2 ? 1 : r.stars === 1 ? 2 : 3, pct = r.of ? r.got / r.of : 0;
  const head = r.sprint != null ? t('timeUp') : r.free ? t('res_free') : t(pct >= .9 ? 'res3' : pct >= .7 ? 'res2' : pct >= .5 ? 'res1' : 'res0');
  main.innerHTML = `<section class="resband" style="--h:${V.HUES[h]};--ho:${V.on(h)}"><span class="kick">${esc(L(r.spec.title))}${r.spec.sub ? ' · ' + esc(L(r.spec.sub)) : ''}</span><div class="bigstars">${[0, 1, 2].map(i => `<span class="${i < r.stars ? 'on' : ''}" style="animation-delay:${i * .18}s">★</span>`).join('')}</div>
      <div class="big" id="rbig">${r.sprint != null ? 0 : r.free ? '✓' : `${Math.round(r.got * 10) / 10}/${r.of}`}</div><h1>${head}</h1><p class="xp">+${r.xp} ${t('points')}</p></section>
    <section class="resbody">${r.sprint != null ? `<p>${t('sprRes', r.got, r.of, r.combo, M.best.sprint)}${r.record ? ' ' + t('record') : ''}</p>` : ''}${r.extra ? `<p>${r.extra}</p>` : ''}${j && !nx ? `<p><b>${t('journeyDone')}</b></p>` : ''}
      <p class="row">${j ? (nx ? `<button class="btn big pri" id="r1">${t('nextStep')}: ${t('s_' + nx)} →</button>` : `<button class="btn big pri" id="r1">${t('allJourneys')} →</button>`) + `<button class="btn big" id="r2" data-back>${backTo(...home0(o))}</button>` : o.daily ? `<button class="btn big pri" id="r1" data-back>${backTo('home')}</button>` : `<button class="btn big pri" id="r1">${t('again')}</button><button class="btn big" id="r2" data-back>${backTo(...home0(o))}</button>`}</p></section>`;
  if (r.sprint != null) FX.count($('#rbig'), r.sprint, 700);
  $('#r1').onclick = () => { if (j) { if (nx) startStep(j, nx); else go('home'); } else if (r.sprint != null) DR.sprint(); else if (o.daily) back('home'); else if (o.review) { if (M.miss.length) startReview(); else leave(o); } else startGym(r.spec.id); };
  if ($('#r2')) $('#r2').onclick = () => leave(o); };

/* ---------- me ---------- */
SCREENS.me = main => { const r = P.rank(M.xp), le = P.leaning(M.labs), kin = le.n >= 3 ? P.kindred(le.v, 3) : [], comp = company().slice(0, 6), total = LB.JOURNEYS.reduce((a, j) => a + jStars(j), 0), top = le.n ? LB.DIMS.map((d, i) => [d, le.v[i]]).sort((a, b) => b[1] - a[1]).filter(x => x[1] > 0).slice(0, 2) : [];
  main.innerHTML = `<section class="pghd"><span class="kick">${t('nav_me')}</span><h1>${L(r.name)}</h1><div class="rankbar"><i><u style="width:${r.next ? Math.round((M.xp - r.at) / (r.next - r.at) * 100) : 100}%"></u></i><span>${r.next ? t('toNext', r.next - M.xp, L(P.RANKS[r.i + 1][1])) : t('topRank')}</span></div></section>
    <div class="tiles">${[[M.xp, t('points')], [`${total}/${LB.JOURNEYS.length * 12}`, t('st_stars')], [`${stands()}/${LB.LIST.length}`, t('st_stands')], [`${nRead()}/${P.STORIES.length}`, t('st_read')], [`${lit()}/${P.T.length}`, t('st_met')], [`${bright()}/${P.T.length}`, t('st_bright')]].map(([v, n]) => `<div class="tile"><b>${v}</b><small>${n}</small></div>`).join('')}</div>
    <section class="lean2"><div><h2 class="sec">${t('leanTitle')}</h2>${le.n >= 3 ? `<div class="radarbox">${V.radar(le.v, LB.DIMS, M.lang)}</div>` : `<div class="empty"><p>${t('leanEmpty', Math.max(0, 3 - le.n))}</p><button class="btn pri" id="tolabs">${t('nav_labs')} →</button></div>`}</div>
      <div>${le.n >= 3 ? `<h2 class="sec">${t('kinTitle')}</h2><div class="kin">${kin.map(k => whoBtn(k.id, 'big')).join('')}</div>${top.length ? `<p class="lead sm">${t('leanTop')} ${top.map(([d]) => `<b>${L(d.n)}</b>${M.lang ? '（' : ' ('}${L(d.d).replace(/[。.]$/, '')}${M.lang ? '）' : ')'}`).join(M.lang ? '、' : ' and ')}</p>` : ''}<p class="mut sm">${t('leanNote')}</p>` : ''}
        ${comp.length ? `<h2 class="sec">${t('compTitle')}</h2><ul class="comp">${comp.map(x => `<li>${whoBtn(x.id, 'sm')}<span>${t('times', x.n)}</span></li>`).join('')}</ul>` : ''}</div></section>
    <h2 class="sec">${t('badges')} <span class="cnt">${Object.keys(M.badges).length}/${BAD.length}</span></h2><div class="bgrid">${BAD.map(([k], i) => `<div class="bdg ${M.badges[k] ? 'on' : ''}"><span class="bi" style="--h:${V.HUES[i % 7]}">${'✦✧★☾✶◈❂'[i % 7]}</span><b>${t('b_' + k)}</b><small>${t('bd_' + k)}</small></div>`).join('')}</div>
    ${stands() ? `<h2 class="sec">${t('standsTitle')}</h2><div class="slog">${LB.LIST.filter(x => M.labs[x.id]).map(x => `<button class="sl" data-lab="${x.id}"><b>${esc(L(x.t))}</b><span>${esc(L(x.opts[M.labs[x.id].o].l))}</span></button>`).join('')}</div>` : ''}`;
  if ($('#tolabs')) $('#tolabs').onclick = () => go('labs'); $$('[data-lab]', main).forEach(b => b.onclick = () => go('lab', b.dataset.lab)); };

/* ---------- settings ---------- */
function settings() { const d = $('dialog'); stack.length = 0; d.className = 'modal'; const seg = (k, opts) => `<div class="seg">${opts.map(([v, n]) => `<button data-set="${k}:${v}" aria-pressed="${String(M[k]) === String(v)}">${n}</button>`).join('')}</div>`;
  d.innerHTML = `<div class="shbar"><h2>${t('settings')}</h2><button class="btn sm" id="shx">${t('close')}</button></div><div class="setrow"><b>${t('language')}</b>${seg('lang', [[0, 'English'], [1, '中文']])}</div><div class="setrow"><b>${t('appearance')}</b>${seg('theme', [['', t('paper')], ['dark', t('night')]])}</div><div class="setrow"><b>${t('sound')}</b>${seg('sound', [[1, t('on')], [0, t('off')]])}</div>
    <div class="setrow"><div><b>${t('carry')}</b><small>${t('carryTip')}</small></div><button class="btn sm" id="pc">${t('carryBtn')}</button></div>
    <div class="setrow"><div><b>${t('reset')}</b><small>${t('resetTip')}</small></div><button class="btn sm danger" id="rs">${t('reset')}</button></div>`;
  $('#shx').onclick = () => d.close(); $$('[data-set]', d).forEach(b => b.onclick = () => { const [k, v] = b.dataset.set.split(':'); M[k] = k === 'theme' ? v : +v; save(); if (k === 'lang' && PASSING.includes(view)) view = 'home'; refresh(); settings(); });
  /* the progress code has its own window: settings close first, and keys pressed in it stay out of a round behind it */
  $('#pc').onclick = () => { d.close(); const w = LWG_CODE.open({ folder: 'learning-philosophy', lang: M.lang, accent: '#7E5A12', onDone: () => { save.off = 1; setTimeout(() => location.reload(), 500); } }); if (w) w.addEventListener('keydown', e => e.stopPropagation()); };
  $('#rs').onclick = () => { if ($('#rs').dataset.sure) { const keep = { lang: M.lang, theme: M.theme, sound: M.sound }; M = { ...blank(), ...keep }; save(); d.close(); go('home'); toast(t('resetDone')); } else { $('#rs').dataset.sure = 1; $('#rs').textContent = t('resetSure'); } };
  if (!d.open) d.showModal(); hsync(); }

/* One listener opens every card and story: data-st is a story, data-t a thinker, data-i an idea, data-s a school.
   These four names are kept for that alone. A control that does anything else must use another name, or one click would do two things.
   A click is left alone if its control was replaced while handling it, or if the name in it is not a real one. */
document.addEventListener('click', e => { const b = e.target.closest('[data-t],[data-i],[data-s],[data-st]'); if (!b || !b.isConnected || b.closest('.noclick')) return; const d = b.dataset;
  if (d.st != null) { if (P.story(d.st)) go('story', d.st); } else if (d.t != null) { if (P.T.some(x => x.id === d.t)) sheet('t', d.t); } else if (d.i != null) { if (P.IDEAS.some(x => x.id === d.i)) sheet('i', d.i); } else if (P.SCHOOLS.some(x => x.id === d.s)) sheet('s', d.s); });
$('dialog').addEventListener('click', e => { if (e.target === $('dialog')) $('dialog').close(); }); $('dialog').addEventListener('close', () => { stack.length = 0; hsync(); });
/* opening a story inside a card counts as reading it */
document.addEventListener('toggle', e => { const d = e.target; if (d && d.dataset && d.dataset.stx && d.open) readStory(d.dataset.stx, 0); }, true);
document.addEventListener('keydown', e => { if (e.target.matches('input,textarea') || $('dialog').open) return; if (DR.key(e) || stKey(e)) e.preventDefault(); });
/* ---------- the browser's own Back ----------
   Every step the game remembers (a screen on the trail, an open card, the settings) is also one step in the browser's history,
   so the browser's Back button and the swipe-back gesture do what the way back on the screen does.
   The number kept in each history entry (ta) is how many steps deep it is; the game only ever compares it with its own count.
   On a top screen nothing is remembered, and Back leaves the game as it always did. */
const HS = { wait: 0, busy: false, timer: 0, fails: 0 };
const hpos = () => { try { return (history.state && history.state.ta) || 0; } catch (e) { return 0; } };
const hwant = () => trail.length + ($('dialog').open ? Math.max(stack.length, 1) : 0);
/* bring the browser's history to the game's depth: add entries going deeper, step back over them coming out */
function hsync() { if (HS.wait || HS.busy || HS.fails > 3) return; const want = hwant(); let p = hpos();
  try { while (p < want) { history.pushState({ ta: p + 1 }, ''); if (hpos() !== p + 1) break; p++; }
    if (p > want) { HS.wait = 1; clearTimeout(HS.timer); HS.timer = setTimeout(() => { HS.wait = 0; HS.fails++; hsync(); }, 1500); history.go(want - p); } } catch (e) { } }
/* one step back, done the way the screen does it: the card's own back or close, else the screen's marked way back */
function hstep() { const d = $('dialog'); if (d.open) { if (stack.length > 1) { stack.pop(); const [k, i] = stack[stack.length - 1]; sheet(k, i, false); } else closeSheet(); return true; }
  if (!trail.length) return false; const b = $('[data-back]'); if (b) b.click(); else back(); return true; }
addEventListener('popstate', () => { if (HS.wait) { HS.wait = 0; HS.fails = 0; clearTimeout(HS.timer); hsync(); return; }
  HS.busy = true; try { for (let n = hwant() - hpos(); n > 0; n--) { const w = hwant(); if (!hstep() || hwant() >= w) break; } } finally { HS.busy = false; } hsync(); });
try { history.scrollRestoration = 'manual'; } catch (e) { }
window.__TA__ = { get M() { return M; }, P, go, back, trail, arg: () => arg, hist: () => ({ pos: hpos(), want: hwant(), wait: HS.wait }), DR, PL, play, startGym, startReview, startStep, settings, sheet, GYM, STEPS, BAD, view: () => view, scope: () => stScope };
refresh(); share();
})();
