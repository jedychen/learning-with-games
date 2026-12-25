/* The lessons on screen. A lesson is a deck of plates shown in the same frame as the tests: the picture on the stage, the text beside it.
   Also here: the gate that puts a lesson before a test, the list of lessons, and the links from a wrong answer back to its plate. */
(function (root) {
'use strict';
root.LEARN = c => {
const { $, $$, L, t, go, SCREENS, lang, ic } = c, G = root.GD, V = root.VIEW, TX = root.TEXT, LS = root.LESSONS, FX = root.FX;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), GRID = { m: 30, cols: 4, gut: 12, rows: 6 };
let LZ = null, BR = null;
const isRead = id => !!c.M.read[id], seen = id => c.M.seen[id] == null ? -1 : c.M.seen[id];
const backTo = v => v === 'run' || v === 'sprint' ? { n: () => t('lsBackQ'), f: () => go(v) } : v === 'result' ? { n: () => t('lsBackR'), f: () => go('result') } : v === 'brief' && BR ? { n: () => t('lsBackB'), f: () => go('brief') } : v === 'lesson' && LZ ? LZ.ret : { n: () => t('lsBack'), f: () => go(v === 'lesson' || v === 'brief' ? 'lib' : v) };

/* ---------- opening a lesson, a list of lessons, a test ---------- */
/* o.at = a plate (its name or number), o.hot = what that plate should point at, o.ret = where Back goes, o.test = what the "Test yourself" control does, o.skip = offered when a test is waiting */
function open(id, o = {}) { const T = LS.T[id]; if (!T) return; const from = c.view(), ret = o.ret || backTo(from), n = T.plates.length;
  const i = typeof o.at === 'number' ? o.at : o.at ? LS.plate(id, o.at) : o.resume && !isRead(id) && seen(id) < n - 1 ? Math.max(0, seen(id)) : 0;
  const test = o.test || (from === 'run' || from === 'sprint' || from === 'result' || from === 'studio' ? { n: ret.n, f: ret.f } : from === 'brief' && BR ? BR.go : from === 'lesson' && LZ ? LZ.test : null);
  LZ = { id, i: clamp(i, 0, n - 1), hot: o.hot || null, ret, test, skip: o.skip || null, st: {} }; const d = $('dialog'); if (d && d.open) d.close(); go('lesson'); }
const startTest = (id, back) => c.DR().start(LS.T[id].test, { back: back || (() => c.openLib('lessons')) });
function brief(ids, o) { BR = { ids, ...o }; go('brief'); }
/* the lessons behind the question on screen. One lesson opens at its start; several open as a list, so the choice gives nothing away. */
function here(ids) { const from = c.view(), ret = backTo(from); if (!ids.length) return; if (ids.length === 1) return open(ids[0], { ret, test: { n: ret.n, f: ret.f } });
  brief(ids, { kick: () => t('lsInTest'), h: () => t('lsHereH'), p: () => t(from === 'sprint' ? 'lsPause' : 'lsHereP'), go: { n: ret.n, f: ret.f }, ret }); }
/* before a test: one unread lesson opens first, several are offered as a list. A lesson that was read or skipped does not come up again. */
function gate(step, o, run) { const ids = LS.of(step, o.job && o.job.id), M = c.M, ret = { n: () => t('lsBack'), f: o.back || (() => go('home')) };
  if (!ids.length) return run();
  if (ids.length === 1) { const id = ids[0]; if (M.read[id] || M.skip[id]) return run(); return open(id, { resume: true, ret, test: { n: () => t('lsTest'), f: run }, skip: () => { M.skip[id] = 1; c.save(); run(); } }); }
  const key = 'mix:' + o.key; if (M.skip[key] || ids.every(isRead)) return run();
  brief(ids, { kick: () => t('lsK'), h: () => t('lsBriefH'), p: () => t('lsBriefP', ids.length), go: { n: () => t('lsBriefGo'), f: () => { M.skip[key] = 1; c.save(); run(); } }, ret }); }
/* the lessons of a round, asked for from a list of rounds */
function forRound(step, run, back) { const ids = LS.of(step), ret = { n: () => t('lsBack'), f: back }, test = { n: () => t('lsTest'), f: run }; if (ids.length === 1) return open(ids[0], { ret, test }); brief(ids, { kick: () => t('lsK'), h: () => t('lsHereH'), p: () => t('lsBriefP', ids.length), go: { n: () => t('lsBriefGo'), f: run }, ret }); }

/* ---------- pieces of page the other screens use ---------- */
const state = id => { const T = LS.T[id], n = T.plates.length; return isRead(id) ? `✓ ${t('lsDone')}` : seen(id) > 0 ? t('lsAt', seen(id) + 1, n) : t('lsNew'); };
const cards = (ids, withTest) => `<div class="lzg">${ids.map(id => { const T = LS.T[id]; return `<article class="lzc ${isRead(id) ? 'read' : ''}"><span class="gpic p${[3, 2, 1, 4][LS.ORDER.indexOf(id) % 4]}">${c.pict(T.pic)}</span><div class="lzcb"><h3 class="noterm">${L(T.n)}</h3><p>${L(T.sum)}</p><p class="lzm">${t('lsPlates', T.plates.length)} · ${t('lsMin', T.mins)} · <b>${state(id)}</b></p></div><div class="lzca"><button class="btn sm ${isRead(id) ? '' : 'pri'}" data-lesson="${id}">${t(isRead(id) ? 'lsAgain' : seen(id) > 0 ? 'lsCont' : 'lsRead')}</button>${withTest ? `<button class="btn sm" data-ltest="${id}">${t('lsTest')} ${c.stars(c.M.gym['t_' + id] || 0)}</button>` : ''}</div></article>`; }).join('')}</div>`;
function list(el) { const n = LS.ORDER.filter(isRead).length; el.innerHTML = `<p class="lead">${t('lsP')}</p><p class="lzcount"><b>${t('lsCount', n, LS.ORDER.length)}</b><span class="lzbar"><i style="width:${n / LS.ORDER.length * 100}%"></i></span></p>${cards(LS.ORDER, true)}`; }
/* rows for the page of a job */
const rows = ids => ids.length > 3 ? `<li><span class="spic">${c.pict('lib')}</span><div><b>${t('lsMany', ids.length, ids.map(id => L(LS.T[id].n)).join(lang() ? '、' : ', '))}</b><span>${t('lsCount', ids.filter(isRead).length, ids.length)}</span></div><button class="btn" data-lrows="${ids.join(',')}">${t('lsShow')}</button></li>`
  : ids.map(id => { const T = LS.T[id]; return `<li><span class="spic">${c.pict(T.pic)}</span><div><b>${L(T.n)}</b><span>${L(T.sum)}</span></div><span class="lzst">${isRead(id) ? `✓ ${t('lsDone')}` : t('lsMin', T.mins)}</span><button class="btn ${isRead(id) ? '' : 'pri'}" data-lesson="${id}">${t(isRead(id) ? 'lsAgain' : 'lsRead')}</button></li>`; }).join('');
/* a button that opens the plate which explains one answer. d = what was asked (see LESSONS.ref) */
const plateName = r => { const T = LS.T[r[0]], p = T.plates[LS.plate(r[0], r[1])]; return `${L(T.n)} · ${L(p.h)}`; };
const link = (d, cls = '') => { const r = LS.ref(d); return r && LS.T[r[0]] ? `<button class="btn sm lzgo ${cls}" data-lesson="${r[0]}" data-at="${r[1]}"${r[2] ? ` data-hot="${r[2]}"` : ''}>${t('lsGoto', plateName(r))}</button>` : ''; };
/* after a test: every miss, with the plate that explains it. Misses that share a plate share a line. */
const review = items => { const by = new Map(); for (const it of items) { const r = LS.ref(it.d); if (!r || !LS.T[r[0]]) continue; const k = r.join('|'); if (!by.has(k)) by.set(k, { r, d: it.d, n: [] }); if (it.i) by.get(k).n.push(it.i); }
  return by.size ? `<h2>${t('lsReview')}</h2><p class="mut">${t('lsReviewP')}</p><ul class="lzrev">${[...by.values()].map(x => `<li><span>${x.n.length ? x.n.map(i => t('lsQn', i)).join(lang() ? '、' : ', ') : '✕'}</span>${link(x.d)}</li>`).join('')}</ul>` : ''; };

/* ---------- the pictures ---------- */
const fitW = (st, d, n = 1, less = 0) => Math.max(96, Math.floor(Math.min((st.clientWidth - 20 * (n + 1)) / n, (st.clientHeight - 32 - less) * d.w / d.h)));
const markOn = (pg, d, rule) => { const B = V.measure(pg, d, lang()), r = G.critic(d, B, lang())[rule]; if (r && r.els && r.els.length) V.mark(pg, B, r.els); };
const gridOn = (pg, d) => { pg.querySelectorAll('.gridl').forEach(n => n.remove()); V.grid(pg, d.grid ? d : { ...d, grid: GRID }); };
const pageIn = (box, d, w, o = {}) => { const pg = V.page(d, lang(), w); box.append(pg); if (o.grid) gridOn(pg, d); if (o.mark) markOn(pg, d, o.mark); return pg; };
const svgIn = (box, s, W, H) => { const k = Math.min(W / s.w, H / s.h, 2.2); box.insertAdjacentHTML('beforeend', `<svg class="lzsvg" viewBox="0 0 ${s.w} ${s.h}" width="${Math.floor(s.w * k)}" height="${Math.floor(s.h * k)}" role="img">${s.body}</svg>`); };
const seg = (items, cur, attr) => `<div class="seg wrapseg lzseg">${items.map((n, i) => `<button ${attr}="${i}" aria-pressed="${i === cur}">${n}</button>`).join('')}</div>`;
const drag = (el, onMove) => { el.addEventListener('pointerdown', e => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) { /* synthetic pointer */ } onMove(e); el.onpointermove = onMove; el.onpointerup = el.onpointercancel = () => { el.onpointermove = null; }; }); };
const FIG = {
  pair(st, f) { const q = f.q(lang()), docs = [q.bad, q.good]; st.innerHTML = `<div class="lzpair">${[['no', '✕ ' + t('lsWeak')], ['ok', '✓ ' + t('lsStrong')]].map(([k, n]) => `<figure><div class="lzph"></div><figcaption class="${k}">${n}</figcaption></figure>`).join('')}</div>`;
    const w = fitW(st, q.bad, 2, 34); $$('.lzph', st).forEach((b, i) => pageIn(b, docs[i], w, i ? {} : { mark: q.rule })); },
  page(st, f) { const d = f.doc(lang()); st.innerHTML = '<div class="lzone"><div class="lzph"></div></div>'; pageIn($('.lzph', st), d, fitW(st, d), f); },
  svg(st, f) { st.innerHTML = '<div class="lzone"></div>'; svgIn(st.firstChild, f.svg(lang()), st.clientWidth - 28, st.clientHeight - 28); },
  toy(st, f, S) { const T = G.toy(f.rule, lang()); if (S.i == null) S.i = Math.round((T.start - T.min) / T.step); let d = T.make(T.val(S.i)), was = null;
    st.innerHTML = `<div class="lztoy"><div class="lzph"></div><div class="lzctl"><label class="dial big"><span>${t('tl_' + f.rule)}</span><input type="range" min="0" max="${T.n}" step="1" value="${S.i}" aria-label="${t('tl_' + f.rule)}"><b></b></label><div class="band" aria-hidden="true"></div><p class="now" role="status"></p></div></div>`;
    const pg = pageIn($('.lzph', st), d, fitW(st, d, 1, $('.lzctl', st).offsetHeight + 12), { grid: !!d.grid }), inp = $('input', st), now = $('.now', st), band = $('.band', st); pg.classList.add('fast');
    const read = () => { const r = G.critic(d, V.measureDoc(d, lang()), lang())[f.rule]; now.textContent = (r.ok ? '✓ ' : '✕ ') + TX.now(f.rule, r, lang()); now.className = 'now ' + (r.ok ? 'y' : 'n'); if (was != null && was !== r.ok) FX.play(r.ok ? 'ok' : 'tick'); was = r.ok; };
    inp.oninput = () => { S.i = +inp.value; d = T.make(T.val(S.i)); V.morph(pg, d, lang()); read(); }; read();
    setTimeout(() => { if (band.isConnected) band.innerHTML = Array.from({ length: T.n + 1 }, (_, i) => { const x = T.make(T.val(i)); return `<i class="${G.critic(x, V.measureDoc(x, lang()), lang())[f.rule].ok ? 'y' : ''}"></i>`; }).join(''); }, 80); },
  flip(st, f, S) { if (S.i == null) S.i = Math.max(0, f.states.findIndex(s => LZ.hot && s.key === LZ.hot)); let pg = null, dims = '';
    st.innerHTML = `<div class="lzflip"><div class="lzph"></div><div class="lzbtns">${seg(f.states.map(s => L(s.n)), S.i, 'data-st')}${f.squint ? `<button class="btn sm" id="lsq" aria-pressed="${!!S.sq}">${t('lsSquint')}</button>` : ''}</div></div>`;
    const box = $('.lzph', st), less = $('.lzbtns', st).offsetHeight + 8;
    const draw = () => { const s = f.states[S.i]; $$('[data-st]', st).forEach((b, i) => b.setAttribute('aria-pressed', i === S.i));
      if (s.doc) { const d = s.doc(lang()), dm = d.w + 'x' + d.h; if (pg && pg.isConnected && dims === dm) { pg.querySelectorAll('.mk,.gridl').forEach(n => n.remove()); V.morph(pg, d, lang()); if (s.grid) gridOn(pg, d); if (s.mark) setTimeout(() => { if (pg.isConnected && f.states[S.i] === s) markOn(pg, d, s.mark); }, 650); }
        else { box.innerHTML = ''; pg = pageIn(box, d, fitW(st, d, 1, less), s); dims = dm; } pg.classList.toggle('squint', !!S.sq); return; }
      pg = null; box.innerHTML = '';
      if (s.docs) { const ds = s.docs.map(x => x(lang())), w = fitW(st, ds[0], ds.length, less); box.innerHTML = `<div class="lzpair">${ds.map(() => '<figure><div class="lzph2"></div></figure>').join('')}</div>`; $$('.lzph2', box).forEach((b, i) => pageIn(b, ds[i], w)); }
      else svgIn(box, s.svg(lang()), st.clientWidth - 28, st.clientHeight - 28 - less); };
    $$('[data-st]', st).forEach(b => b.onclick = () => { S.i = +b.dataset.st; FX.play('snap'); draw(); }); const sq = $('#lsq', st); if (sq) sq.onclick = () => { S.sq = !S.sq; sq.setAttribute('aria-pressed', !!S.sq); draw(); }; draw(); },
  swiss(st, f, S) { const K = G.SWISS; if (!S.on) { S.on = Object.fromEntries(K.map(k => [k, true])); if (LZ.hot && K.includes(LZ.hot)) S.on[LZ.hot] = false; }
    st.innerHTML = `<div class="lzflip"><div class="lzph"></div><div class="lzbtns"><div class="seg wrapseg lzseg">${K.map(k => `<button data-sw="${k}" role="switch" aria-checked="${!!S.on[k]}" class="${LZ.hot === k ? 'hot' : ''}">${t('sw_' + k)}</button>`).join('')}</div></div></div>`;
    const d0 = G.swissify(S.on, lang()), pg = pageIn($('.lzph', st), d0, fitW(st, d0, 1, $('.lzbtns', st).offsetHeight + 8), { grid: true });
    $$('[data-sw]', st).forEach(b => b.onclick = () => { const k = b.dataset.sw; S.on[k] = !S.on[k]; b.setAttribute('aria-checked', !!S.on[k]); const d = G.swissify(S.on, lang()); V.morph(pg, d, lang()); gridOn(pg, d); FX.play(K.every(x => S.on[x]) ? 'star' : 'snap'); }); },
  dials(st, f, S) { if (!S.v) S.v = [8, 78, 50]; const mx = [359, 100, 100], col = () => G.hsl(S.v[0], S.v[1] / 100, S.v[2] / 100);
    st.innerHTML = `<div class="lzdial"><div class="lzsw"><span></span></div><div class="lzctl">${[0, 1, 2].map(i => `<label class="dial"><span>${t('dial' + i)}</span><input type="range" min="0" max="${mx[i]}" value="${S.v[i]}" data-d="${i}" class="${i ? '' : 'huebar'}" aria-label="${t('dial' + i)}"><b></b></label>`).join('')}</div></div>`;
    const sw = $('.lzsw', st), draw = () => { const x = col(); sw.style.background = x; sw.firstChild.textContent = `${t('lsHex')}: ${x.toUpperCase()}`; $$('[data-d]', st).forEach((s, i) => { s.nextElementSibling.textContent = S.v[i] + (i ? '%' : '°'); }); };
    $$('[data-d]', st).forEach(s => s.oninput = () => { S.v[+s.dataset.d] = +s.value; draw(); }); draw(); },
  wheel(st, f, S) { const sch = ['mono', 'analog', 'comp', 'split', 'triad', 'square']; if (S.h == null) { S.h = 215; S.s = 'comp'; }
    st.innerHTML = `<div class="lzwheel"><div class="lzbtns">${seg(sch.map(s => L(s === 'mono' ? TX.opt.scheme.mono : TX.opt.scheme2[s])), sch.indexOf(S.s), 'data-sc')}</div><div class="lzwr"><div class="wheel sm drag" id="lzw" tabindex="0" role="slider" aria-label="${t('lsBase')}" aria-valuemin="0" aria-valuemax="359"><div class="ring"></div><div class="hole"></div></div><div class="lzpal"></div></div><p class="lznote"></p></div>`;
    const wh = $('#lzw', st), D = clamp(Math.min(st.clientWidth - 150, st.clientHeight - $('.lzbtns', st).offsetHeight - 90), 130, 280), r = D / 2 - D * .09; wh.style.width = wh.style.height = D + 'px';
    const draw = () => { const mono = S.s === 'mono', hs = mono ? [0, 0, 0, 0] : [0, ...G.SCHEMES[S.s]], ls = mono ? [.5, .3, .66, .82] : hs.map(() => .5), p = hs.map((a, i) => ({ hex: G.hsl(S.h + a, .75, ls[i]), h: Math.round(((S.h + a) % 360 + 360) % 360) }));
      wh.querySelectorAll('.base,.hand').forEach(n => n.remove()); p.forEach((x, i) => { if (mono && i) return; const a = x.h * Math.PI / 180; wh.insertAdjacentHTML('beforeend', `<i class="${i ? 'hand' : 'base'}" style="left:${D / 2 + r * Math.sin(a)}px;top:${D / 2 - r * Math.cos(a)}px;background:${x.hex}"></i>`); });
      $('.lzpal', st).innerHTML = p.map(x => `<i style="background:${x.hex};color:${G.lum(x.hex) > .4 ? '#111' : '#fff'}">${x.h}°</i>`).join(''); $('.lznote', st).textContent = L(mono ? TX.qstd.scheme.mono : TX.qstd.scheme2[S.s]); wh.setAttribute('aria-valuenow', S.h); $$('[data-sc]', st).forEach((b, i) => b.setAttribute('aria-pressed', sch[i] === S.s)); };
    drag(wh, m => { const b = wh.getBoundingClientRect(); S.h = Math.round((Math.atan2(m.clientX - b.left - D / 2, -(m.clientY - b.top - D / 2)) * 180 / Math.PI + 360) % 360); draw(); });
    wh.onkeydown = e => { const d = e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : 0; if (!d) return; e.preventDefault(); e.stopPropagation(); S.h = (S.h + d * (e.shiftKey ? 30 : 5) + 360) % 360; draw(); };
    $$('[data-sc]', st).forEach(b => b.onclick = () => { S.s = sch[+b.dataset.sc]; FX.play('snap'); draw(); }); draw(); },
  simul(st, f, S) { if (S.n == null) S.n = 0; const draw = () => { const q = S.n ? G.quiz(G.rng(40 + S.n * 7), 'same') : { c1: '#9A7B4F', c2: '#9A7B4F', s1: '#3B2A55', s2: '#E9D9A6', a: 'yes' };
      st.innerHTML = `<div class="lzflip"><div class="same"><div style="background:${q.s1}"><i style="background:${q.c1}"></i></div><div style="background:${q.s2}"><i style="background:${q.c2}"></i></div>${S.pr ? `<div class="proof"><i style="background:${q.c1}"></i><i style="background:${q.c2}"></i><span>${t(q.a === 'yes' ? 'lsSameY' : 'lsSameN')}</span></div>` : ''}</div><div class="lzbtns"><button class="btn sm pri" id="lpr" aria-pressed="${!!S.pr}">${t('lsProve')}</button><button class="btn sm" id="lot">↻ ${t('lsOther')}</button></div></div>`;
      $('#lpr', st).onclick = () => { S.pr = !S.pr; FX.play('snap'); draw(); }; $('#lot', st).onclick = () => { S.n++; S.pr = false; FX.play('tick'); draw(); }; }; draw(); },
  era(st, f, S) { if (S.seed == null) S.seed = 3; st.innerHTML = `<div class="lzflip"><div class="lzph"></div><div class="lzbtns"><button class="btn sm" id="ler">↻ ${t('tmShuffle')}</button></div></div>`;
    const box = $('.lzph', st), draw = () => { const d = G.style(f.era, G.rng(S.seed), lang()); box.innerHTML = ''; pageIn(box, d, fitW(st, d, 1, 52)).classList.add('pop'); }; $('#ler', st).onclick = () => { S.seed++; FX.play('snap'); draw(); }; draw(); }
};

/* ---------- one lesson ---------- */
const move = d => { const n = LS.T[LZ.id].plates.length, i = clamp(LZ.i + d, 0, n - 1); if (i === LZ.i) return; LZ.i = i; LZ.hot = null; c.refresh(); const s = $('#side'); if (s) s.scrollTop = 0; scrollTo(0, 0); };
SCREENS.lesson = () => { if (!LZ || !LS.T[LZ.id]) return go('lib'); const T = LS.T[LZ.id], n = T.plates.length, p = T.plates[LZ.i], last = LZ.i === n - 1, test = LZ.test || { n: () => t('lsTest'), f: () => startTest(LZ.id, LZ.ret.f) }, M = c.M;
  if (seen(LZ.id) < LZ.i) { M.seen[LZ.id] = LZ.i; c.save(); } if (last) c.readLesson(LZ.id);
  $('main').innerHTML = `<div class="run lz"><div class="runbar"><button class="ib" id="lx" aria-label="${LZ.ret.n()}" title="${LZ.ret.n()}">${ic('back')}</button><div class="rt"><b>${L(T.n)}</b><small>${t('lsK')} · ${t('lsOf', LZ.i + 1, n)}</small></div><div class="rbr"><button class="btn sm" id="lt">${test.n()}</button></div></div>
    <div class="stage" id="stage"></div>
    <div class="side" id="side"><div class="lzpips">${T.plates.map((q, i) => `<button class="k-${q.k} ${i === LZ.i ? 'on' : ''} ${i <= seen(LZ.id) ? 'seen' : ''}" data-pl="${i}" aria-label="${i + 1}. ${L(q.h).replace(/"/g, '&quot;')}" title="${i + 1}. ${L(q.h).replace(/"/g, '&quot;')}" ${i === LZ.i ? 'aria-current="step"' : ''}></button>`).join('')}</div>
      <p class="kick">${t('p_' + p.k)}${LS.LIVE.includes(p.fig.k) ? ` · ${t('lsTouch')}` : ''}</p><h2 class="noterm">${L(p.h)}</h2>${p.p.map(x => `<p>${L(x)}</p>`).join('')}${p.list ? `<ul class="lzl">${p.list.map(x => `<li>${L(x)}</li>`).join('')}</ul>` : ''}${p.rule ? `<div class="rls"><h3>${t('lsStd')}</h3><p>${TX.std(p.rule, lang())}</p></div>` : ''}${p.src ? `<p class="lzsrc">${L(p.src)}</p>` : ''}
      <div class="lznav">${LZ.i ? `<button class="btn" id="lp">← ${t('lsPrev')}</button>` : ''}${last ? `<button class="btn pri" id="ln">${test.n()} →</button>` : `<button class="btn pri" id="ln">${t('lsNext')} →</button>`}</div>
      ${LZ.skip && !last ? `<p class="lzskip"><button class="btn sm" id="lk">${t('lsSkip')}</button><span>${t('lsSkipP')}</span></p>` : ''}</div></div>`;
  $('#lx').onclick = LZ.ret.f; $('#lt').onclick = test.f; if ($('#lp')) $('#lp').onclick = () => move(-1); $('#ln').onclick = last ? test.f : () => move(1); if ($('#lk')) $('#lk').onclick = LZ.skip;
  $$('[data-pl]').forEach(b => b.onclick = () => move(+b.dataset.pl - LZ.i));
  const k = LZ.id + ':' + LZ.i; FIG[p.fig.k]($('#stage'), p.fig, LZ.st[k] = LZ.st[k] || {}); };
SCREENS.brief = () => { if (!BR) return go('home');
  $('main').innerHTML = `<div class="wrap lzb"><button class="lnk" id="bx">${ic('back')}${BR.ret.n()}</button><div class="phead"><p class="kick">${BR.kick()}</p><h1>${BR.h()}</h1><p class="lead">${BR.p()}</p></div>${cards(BR.ids)}${BR.go ? `<div class="row"><button class="btn pri big" id="bgo">${BR.go.n()}</button></div>` : ''}</div>`;
  $('#bx').onclick = BR.ret.f; if (BR.go) $('#bgo').onclick = BR.go.f; };

addEventListener('keydown', e => { if (c.view() !== 'lesson' || e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open]') || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; if (e.key === 'ArrowRight') { e.preventDefault(); move(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1); } });
document.addEventListener('click', e => { const b = e.target.closest('[data-lesson]'), q = e.target.closest('[data-ltest]');
  if (b) { e.preventDefault(); open(b.dataset.lesson, { at: b.dataset.at || undefined, hot: b.dataset.hot, resume: !b.dataset.at }); }
  if (q) { const from = c.view(); startTest(q.dataset.ltest, () => go(from === 'lesson' || from === 'run' ? 'lib' : from)); }
  const r = e.target.closest('[data-lrows]'); if (r) { const ids = r.dataset.lrows.split(','); brief(ids, { kick: () => t('lsK'), h: () => t('lsFirstH'), p: () => t('lsJobP', ids.length), go: null, ret: backTo(c.view()) }); } });

return { open, here, gate, forRound, brief, list, rows, link, review, startTest, get LZ() { return LZ; }, get BR() { return BR; } };
};
})(globalThis);
