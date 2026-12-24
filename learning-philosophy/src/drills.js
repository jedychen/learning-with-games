/* Rounds: one runner for every kind of step (take a stand, meet a thinker, questions, ordering, matching) and the 60-second sprint. */
function DRILLS(c) {
'use strict';
const { $, $$, L, t, esc } = c, P = PH, LB = PH.LABS, V = VIEW, l = () => c.lang();
let Z = null, SP = null;
const who = (id, cls = '') => { const x = P.t(id); return `<span class="whoin ${cls}">${V.seal(x, l())}<b>${x.n[l()]}</b>${V.orig(x, l())}</span>`; };
const MCQ = ['story', 'whose', 'idea', 'whoidea', 'school', 'trad', 'first', 'pair', 'fallacy', 'valid'];

function build(spec) { if (spec.items) return spec.items; const seed = c.seed(spec.id), k = spec.kind;
  if (k === 'stand') return spec.labs.map(lab => ({ k: 'stand', lab })); if (k === 'meet') return spec.pool.map(id => ({ k: 'meet', t: id }));
  return P.round(k, seed, spec.n, spec.pool); }
function start(spec, o = {}) { Z = { spec, o, items: build(spec), i: 0, got: 0, combo: 0, best: 0, done: false }; c.go('run'); }

/* ---------- what each question shows ---------- */
function stim(q) { const x = q.t && P.t(q.t);
  switch (q.k) {
    case 'story': return `<div class="say tale">${esc(L(P.story(q.s).hook))}</div>`;
    case 'whose': return `<div class="say">${esc(L(x.claims[q.ci]))}</div>`;
    case 'idea': return `<div class="def">${esc(L(P.idea(q.i).def))}</div>`;
    case 'whoidea': { const i = P.idea(q.i); return `<div class="bigword"><b>${esc(L(i.n))}</b>${i.orig && i.orig !== L(i.n) ? `<small>${esc(i.orig)}</small>` : ''}</div>`; }
    case 'school': return `<div class="bigwho">${V.seal(x, l())}<div><b>${x.n[l()]}</b>${V.orig(x, l())}<small>${P.years(x, l())}</small></div></div>`;
    case 'trad': return `<div class="bigword"><b>${x.n[l()]}</b>${V.orig(x, l())}<small>${P.years(x, l())}</small></div>`;
    case 'first': return '';
    case 'pair': return `<div class="bigwho">${V.seal(x, l())}<div><b>${x.n[l()]}</b>${V.orig(x, l())}<small>${P.years(x, l())}</small></div></div><div class="def">${esc(L(LB.PAIRS[q.p][2]))}</div>`;
    case 'fallacy': return `<div class="say">${esc(L(LB.FALLACIES.find(f => f.id === q.f).ex[q.e]))}</div>`;
    case 'valid': { const ln = P.lines(q, l()); return `<ol class="arg"><li>${esc(ln[0])}</li><li>${esc(ln[1])}</li><li class="so">${esc(ln[2])}</li></ol>`; } }
  return ''; }
const ask = q => (q.k === 'pair' ? t(q.flip ? 'q_pairE' : 'q_pairW') : t('q_' + q.k));
function label(q, o) { switch (q.k) {
  case 'story': case 'whose': case 'whoidea': case 'pair': return who(o);
  case 'first': return who(o, 'big');
  case 'idea': return `<b>${esc(L(P.idea(o).n))}</b>`;
  case 'school': return `<b>${esc(L(P.school(o).n))}</b>`;
  case 'trad': return `<b>${esc(L(P.TRADS[o].n))}</b>`;
  case 'fallacy': return `<b>${esc(L(LB.FALLACIES.find(f => f.id === o).n))}</b>`;
  case 'valid': return `<b>${t(o === 'yes' ? 'validYes' : 'validNo')}</b>`; } return ''; }
/* the evidence behind the answer */
function why(q, pick) { return why0(q) + alt(q, pick); }
/* what the option you picked actually stands for */
function alt(q, pick) { if (pick == null) return ''; const row = (n, d) => `<p class="alt">${t('youPicked')} <b>${esc(n)}</b>${l() ? '：' : ': '}${esc(d)}</p>`;
  if (['story', 'whose', 'whoidea', 'pair'].includes(q.k)) return row(P.t(pick).n[l()], L(P.t(pick).one)); if (q.k === 'idea') return row(L(P.idea(pick).n), L(P.idea(pick).def)); if (q.k === 'school') return row(L(P.school(pick).n), L(P.school(pick).one));
  if (q.k === 'fallacy') { const f = LB.FALLACIES.find(x => x.id === pick); return row(L(f.n), L(f.d)); } return ''; }
function why0(q) { const x = q.t && P.t(q.t), open = id => `<button class="lk" data-t="${id}">${t('openCard')}</button>`;
  switch (q.k) {
    case 'story': { const st = P.story(q.s); return `<div class="ev">${who(x.id)}<span class="yr">${P.years(x, l())} · ${esc(L(st.where))}</span><p><b>${esc(L(st.t))}</b></p><button class="lk" data-t="${x.id}">${t('readInCard')}</button></div>`; }
    case 'whose': case 'trad': return `<div class="ev">${who(x.id)}<span class="yr">${P.years(x, l())} · ${L(P.TRADS[x.trad].n)}</span><p>${esc(L(x.one))}</p>${open(x.id)}</div>`;
    case 'school': { const s = P.school(x.school); return `<div class="ev"><b>${esc(L(s.n))}</b><span class="yr">${esc(L(s.when))}</span><p>${esc(L(s.one))}</p><p class="row">${P.T.filter(y => y.school === s.id).map(y => `<button class="who sm" data-t="${y.id}">${V.seal(y, l())}<b>${y.n[l()]}</b>${V.orig(y, l())}</button>`).join('')}</p></div>`; }
    case 'idea': case 'whoidea': { const i = P.idea(q.i); return `<div class="ev"><b>${esc(L(i.n))}</b>${q.k === 'whoidea' ? `<p>${esc(L(i.def))}</p>` : ''}<p class="like">${esc(L(i.like))}</p><p class="row">${i.by.map(b => `<button class="who sm" data-t="${b}">${V.seal(P.t(b), l())}<b>${P.t(b).n[l()]}</b>${V.orig(P.t(b), l())}</button>`).join('')}<button class="lk" data-i="${i.id}">${t('openIdea')}</button></p></div>`; }
    case 'first': { const [a, b] = q.opts.map(P.t), bar = y => `<div class="tl1"><i style="left:${(V.at(y.y[0]) * 100).toFixed(1)}%"></i></div>`; return `<div class="ev">${[a, b].sort((m, n) => m.y[0] - n.y[0]).map(y => `<div class="yrrow">${who(y.id)}<span class="yr">${P.years(y, l())}</span>${bar(y)}</div>`).join('')}</div>`; }
    case 'pair': { const p = LB.PAIRS[q.p]; return `<div class="ev"><p class="row">${who(p[0])}<span class="x">×</span>${who(p[1])}</p><p><b>${t('share')}</b> ${esc(L(p[2]))}</p><p><b>${t('differ')}</b> ${esc(L(p[3]))}</p></div>`; }
    case 'fallacy': { const f = LB.FALLACIES.find(y => y.id === q.f); return `<div class="ev"><b>${esc(L(f.n))}</b><p>${esc(L(f.d))}</p></div>`; }
    case 'valid': { const f = LB.LOGIC.forms[q.form]; return `<div class="ev"><b>${esc(L(f.n))}</b><span class="yr">${t(f.ok ? 'isValid' : 'isInvalid')}</span><p>${esc(L(f.y))}</p>${q.form === 'um' || (q.form === 'mp' && q.si === 5) ? `<p class="like">${t('validNote')}</p>` : ''}</div>`; } }
  return ''; }

/* ---------- the runner ---------- */
const IT = () => Z.items[Z.i];
/* where the arrow in the top bar leads when nothing was remembered: the steps of a question, or the practice page */
const ORIGIN = () => (c.view() === 'run' && Z && Z.o.journey ? ['journey', Z.o.journey] : [(c.view() === 'run' && Z && Z.o.from) || 'gym']);
function bar() { const n = Z.items.length; return `<div class="runbar"><button class="btn ic" id="rx" data-back aria-label="${c.upName(...ORIGIN())}" title="${c.upName(...ORIGIN())}">←</button><div class="rt"><b>${esc(L(Z.spec.title))}</b><small>${Z.spec.sub ? esc(L(Z.spec.sub)) : ''}</small></div>${Z.combo >= 3 ? `<span class="combo">${t('combo', Z.combo)}</span>` : ''}<div class="dots">${Z.items.map((q, i) => `<i class="${i < Z.i ? (q.r === 1 ? 'y' : q.r > 0 ? 'm' : 'n') : i === Z.i ? 'on' : ''}"></i>`).join('')}</div></div>`; }
function score(p) { const q = IT(); q.r = p; Z.got += p; if (p === 1 && q.opts && ['story', 'whose', 'school', 'trad', 'whoidea', 'pair'].includes(q.k)) c.know(q.k === 'pair' ? q.opts[q.a] : q.t); if (MCQ.includes(q.k)) c.miss(q, p === 1); if (p === 1) { Z.combo++; Z.best = Math.max(Z.best, Z.combo); FX.play(Z.combo >= 3 ? 'star' : 'ok'); } else { Z.combo = 0; FX.play(p > 0 ? 'mid' : 'no'); } }
function nextBtn() { return `<button class="btn big pri" id="nx">${t(Z.i + 1 < Z.items.length ? 'next' : 'finish')} <kbd>↵</kbd></button>`; }
function next() { if (Z.i + 1 < Z.items.length) { Z.i++; draw(); scrollTo(0, 0); } else end(); }
function end() { if (Z.done) return; Z.done = true; const of = Z.items.length, free = Z.items.every(q => q.k === 'stand' || q.k === 'meet'), stars = free ? 3 : P.stars(Z.got, of);
  c.reward({ spec: Z.spec, o: Z.o, stars, got: Z.got, of, free, xp: Math.round(Z.got * (free ? 6 : 10)) + stars * 10, combo: Z.best }); }
function draw() { const main = $('main'), q = IT(); main.className = 'run'; main.innerHTML = `${bar()}<div class="rwrap"><div class="rcard" id="rc"></div></div>`; $('#rx').onclick = () => c.back(Z.o);
  const rc = $('#rc');
  if (q.k === 'stand') return c.PL().lab(rc, q.lab, { done: () => { if (q.r == null) { q.r = 1; Z.got++; } if (!$('#nx')) { rc.insertAdjacentHTML('beforeend', `<div class="rfoot">${nextBtn()}</div>`); $('#nx').onclick = next; } } });
  if (q.k === 'meet') { q.r = 1; c.seen(q.t); rc.innerHTML = c.thinkerHTML(q.t, true) + `<div class="rfoot">${nextBtn()}</div>`; Z.got = Z.items.filter(x => x.r === 1).length; $('#nx').onclick = next; c.link(rc); return; }
  if (q.k === 'order') return order(rc, q); if (q.k === 'match') return match(rc, q); if (q.k === 'duel') return duel(rc, q);
  rc.innerHTML = `${stim(q)}<h2 class="ask">${ask(q)}</h2><div class="opts ${q.k === 'first' ? 'two' : ''} ${q.k === 'valid' ? 'two' : ''}">${q.opts.map((o, i) => `<button class="opt" data-o="${i}"><kbd>${i + 1}</kbd>${label(q, o)}</button>`).join('')}</div><div id="fb"></div>`;
  $$('.opt', rc).forEach(b => b.onclick = () => { if (q.r != null) return; const i = +b.dataset.o, ok = i === q.a; score(ok ? 1 : 0); $$('.opt', rc).forEach((x, k) => { x.disabled = true; x.classList.toggle('y', k === q.a); x.classList.toggle('n', k === i && !ok); });
    $('#fb').innerHTML = `<div class="fb ${ok ? 'y' : 'n'}"><h3>${t(ok ? 'right' : 'wrong')}</h3>${why(q, ok ? null : q.opts[i])}</div><div class="rfoot">${nextBtn()}</div>`; $('#nx').onclick = next; $('.runbar').outerHTML = bar(); $('#rx').onclick = () => c.back(Z.o); c.link($('#fb')); $('#nx').focus({ preventScroll: true }); $('#nx').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }); }

/* tap the thinkers from earliest to latest */
function order(rc, q) { let picked = []; const n = q.ans.length;
  const paint = () => { const done = q.r != null; rc.innerHTML = `<h2 class="ask">${t('q_order')}</h2><p class="mut">${t('orderTip')}</p>
    <div class="slots">${Array.from({ length: n }, (_, i) => { const id = picked[i], ok = done && id === q.ans[i]; return `<button class="slot ${id ? 'full' : ''} ${done ? (ok ? 'y' : 'n') : ''}" data-sl="${i}" ${done || !id ? 'disabled' : ''}><em>${i + 1}</em>${id ? who(id) + (done ? `<span class="yr">${P.years(P.t(id), l())}</span>` : '') : ''}</button>`; }).join('<span class="arr">→</span>')}</div>
    <div class="pool">${q.start.filter(id => !picked.includes(id)).map(id => `<button class="who" data-pk="${id}">${V.seal(P.t(id), l())}<b>${P.t(id).n[l()]}</b>${V.orig(P.t(id), l())}</button>`).join('')}</div>
    ${done ? `<div class="fb ${q.r === 1 ? 'y' : 'n'}"><h3>${t(q.r === 1 ? 'right' : q.r ? 'almost' : 'wrong')}</h3><div class="ev">${q.ans.map(id => `<div class="yrrow">${who(id)}<span class="yr">${P.years(P.t(id), l())}</span><div class="tl1"><i style="left:${(V.at(P.t(id).y[0]) * 100).toFixed(1)}%"></i></div></div>`).join('')}</div></div><div class="rfoot">${nextBtn()}</div>` : `<div class="rfoot"><button class="btn big pri" id="chk" ${picked.length < n ? 'disabled' : ''}>${t('check')} <kbd>↵</kbd></button></div>`}`;
    $$('[data-pk]', rc).forEach(b => b.onclick = () => { picked.push(b.dataset.pk); FX.play('tick'); paint(); }); $$('[data-sl]', rc).forEach(b => b.onclick = () => { picked.splice(+b.dataset.sl, 1); paint(); });
    if ($('#chk')) $('#chk').onclick = () => { const hit = picked.filter((id, i) => id === q.ans[i]).length; score(hit === n ? 1 : hit >= n - 2 ? .5 : 0); paint(); $('.runbar').outerHTML = bar(); $('#rx').onclick = () => c.back(Z.o); }; if ($('#nx')) { $('#nx').onclick = next; $('#nx').focus({ preventScroll: true }); } };
  paint(); }

/* join each idea to its thinker */
function match(rc, q) { const done = {}; let sel = null, miss = 0;
  const paint = shake => { const fin = Object.keys(done).length === q.pairs.length;
    rc.innerHTML = `<h2 class="ask">${t('q_match')}</h2><p class="mut">${t('matchTip')}</p><div class="match"><div class="mcol">${q.pairs.map(([i], k) => `<button class="mi ${done[i] != null ? 'ok c' + done[i] : ''} ${sel === i ? 'sel' : ''}" data-mi="${i}" ${done[i] != null ? 'disabled' : ''}><b>${esc(L(P.idea(i).n))}</b></button>`).join('')}</div>
      <div class="mcol">${q.right.map(id => { const k = Object.entries(done).find(([i]) => q.pairs.find(p => p[0] === i)[1] === id); return `<button class="mt who ${k ? 'ok c' + k[1] : ''} ${shake === id ? 'shake' : ''}" data-mt="${id}" ${k ? 'disabled' : ''}>${V.seal(P.t(id), l())}<b>${P.t(id).n[l()]}</b>${V.orig(P.t(id), l())}</button>`; }).join('')}</div></div>
      ${fin ? `<div class="fb ${q.r === 1 ? 'y' : 'n'}"><h3>${t(q.r === 1 ? 'right' : 'missed', miss)}</h3><div class="ev">${q.pairs.map(([i, id]) => `<p><button class="lk" data-i="${i}">${esc(L(P.idea(i).n))}</button> · ${P.t(id).n[l()]}: ${esc(L(P.idea(i).def))}</p>`).join('')}</div></div><div class="rfoot">${nextBtn()}</div>` : ''}`;
    $$('[data-mi]', rc).forEach(b => b.onclick = () => { sel = b.dataset.mi; FX.play('tick'); paint(); });
    $$('[data-mt]', rc).forEach(b => b.onclick = () => { if (!sel) { c.toast(t('pickIdeaFirst')); return; } const right = q.pairs.find(p => p[0] === sel)[1]; if (right === b.dataset.mt) { done[sel] = Object.keys(done).length; sel = null; FX.play('snap'); if (Object.keys(done).length === q.pairs.length) { score(miss === 0 ? 1 : miss === 1 ? .5 : 0); paint(); $('.runbar').outerHTML = bar(); $('#rx').onclick = () => c.back(Z.o); return; } paint(); } else { miss++; FX.play('no'); paint(b.dataset.mt); } });
    if ($('#nx')) { $('#nx').onclick = next; $('#nx').focus({ preventScroll: true }); } };
  paint(); }

/* a debate: give each claim to the thinker who would say it */
function duel(rc, q) { const side = {}, X = P.t(q.x), Y = P.t(q.y);
  const paint = () => { const done = q.r != null, full = q.lines.every((_, i) => side[i]);
    rc.innerHTML = `<h2 class="ask">${t('q_duel')}</h2><div class="dvs">${who(q.x, 'big')}<span class="x">${t('vs')}</span>${who(q.y, 'big')}</div><p class="mut">${t('duelTip')}</p>
      <div class="dlines">${q.lines.map(([id, ci], i) => { const sd = side[i], ok = done && sd === id; return `<div class="dline ${sd === q.x ? 'tox' : sd === q.y ? 'toy' : ''} ${done ? (ok ? 'y' : 'n') : ''}"><button data-d="${i}:${q.x}" class="${sd === q.x ? 'on' : ''}" ${done ? 'disabled' : ''} aria-label="${X.n[l()]}">${V.seal(X, l())}</button><p>${esc(L(P.t(id).claims[ci]))}${done && !ok ? `<span class="alt" style="display:block;margin-top:6px">${t('itWas')} <b>${P.t(id).n[l()]}</b>${V.orig(P.t(id), l())}</span>` : ''}</p><button data-d="${i}:${q.y}" class="${sd === q.y ? 'on' : ''}" ${done ? 'disabled' : ''} aria-label="${Y.n[l()]}">${V.seal(Y, l())}</button></div>`; }).join('')}</div>
      ${done ? `<div class="fb ${q.r === 1 ? 'y' : 'n'}"><h3>${t(q.r === 1 ? 'right' : q.r ? 'almost' : 'wrong')}</h3><div class="ev">${[X, Y].map(z => `<p>${who(z.id)} <span class="yr">${P.years(z, l())}</span><br>${esc(L(z.one))}</p>`).join('')}<button class="lk" data-t="${q.x}">${t('openCard')}: ${X.n[l()]}</button><button class="lk" data-t="${q.y}">${t('openCard')}: ${Y.n[l()]}</button></div></div><div class="rfoot">${nextBtn()}</div>` : `<div class="rfoot"><button class="btn big pri" id="chk" ${full ? '' : 'disabled'}>${t('check')} <kbd>↵</kbd></button></div>`}`;
    $$('[data-d]', rc).forEach(b => b.onclick = () => { const [i, id] = b.dataset.d.split(':'); side[i] = id; FX.play('tick'); paint(); });
    if ($('#chk')) $('#chk').onclick = () => { const hit = q.lines.filter(([id], i) => side[i] === id).length; score(hit === 4 ? 1 : hit === 3 ? .5 : 0); if (hit === 4) { c.know(q.x); c.know(q.y); } paint(); $('.runbar').outerHTML = bar(); $('#rx').onclick = () => c.back(Z.o); };
    if ($('#nx')) { $('#nx').onclick = next; $('#nx').focus({ preventScroll: true }); } };
  paint(); }

c.SCREENS.run = () => { if (!Z) return c.go('home'); draw(); };

/* ---------- sprint ---------- */
const SECS = 60;
function sprint() { const R = P.rng(c.seed('sprint')); SP = { R, score: 0, combo: 0, best: 0, n: 0, ok: 0, end: Date.now() + SECS * 1000, q: null, lock: false, over: false }; c.go('sprint'); }
function spNext() { let q; do { q = P.quick(SP.R); } while (!MCQ.includes(q.k)); SP.q = q; const box = $('#spq'); if (!box) return;
  box.innerHTML = `${stim(q)}<h2 class="ask">${ask(q)}</h2><div class="opts ${q.k === 'first' || q.k === 'valid' ? 'two' : ''}">${q.opts.map((o, i) => `<button class="opt" data-o="${i}"><kbd>${i + 1}</kbd>${label(q, o)}</button>`).join('')}</div>`;
  $$('.opt', box).forEach(b => b.onclick = () => { if (SP.lock || SP.over) return; SP.lock = true; const i = +b.dataset.o, ok = i === q.a; SP.n++; if (ok) { SP.ok++; SP.combo++; SP.best = Math.max(SP.best, SP.combo); SP.score += 10 * Math.min(3, 1 + Math.floor((SP.combo - 1) / 3)); FX.play('ok'); } else { SP.combo = 0; SP.end -= 2000; FX.play('no'); }
    $$('.opt', box).forEach((x, k) => { x.classList.toggle('y', k === q.a); x.classList.toggle('n', k === i && !ok); }); spHead(); setTimeout(() => { SP.lock = false; if (!SP.over) spNext(); }, ok ? 260 : 900); }); }
function spHead() { const el = $('#sph'); if (el) el.innerHTML = `<b>${SP.score}</b>${SP.combo >= 3 ? `<span class="combo">${t('combo', SP.combo)}</span>` : ''}`; }
function spTick() { if (!SP || SP.over || c.view() !== 'sprint') return; const left = Math.max(0, SP.end - Date.now()), cl = $('#spc'), fl = $('#spf'); if (cl) cl.textContent = Math.ceil(left / 1000); if (fl) fl.style.width = (left / (SECS * 1000) * 100).toFixed(1) + '%';
  if (left <= 0) { SP.over = true; const stars = SP.score >= 350 ? 3 : SP.score >= 200 ? 2 : SP.score >= 100 ? 1 : 0; return c.reward({ spec: { id: 'sprint', title: c.TX.ui.k_sprint }, o: {}, sprint: SP.score, stars, got: SP.ok, of: SP.n, xp: Math.round(SP.score / 4), combo: SP.best }); } requestAnimationFrame(spTick); }
c.SCREENS.sprint = () => { if (!SP || SP.over) return c.go('gym'); const main = $('main'); main.className = 'run';
  main.innerHTML = `<div class="runbar"><button class="btn ic" id="rx" data-back aria-label="${c.upName(...ORIGIN())}" title="${c.upName(...ORIGIN())}">←</button><div class="rt"><b>${t('k_sprint')}</b><small>${t('sprHint')}</small></div><div class="sph" id="sph"></div><div class="clock" id="spc">${SECS}</div></div><div class="spbar"><i id="spf"></i></div><div class="rwrap"><div class="rcard" id="spq"></div></div>`;
  $('#rx').onclick = () => { SP.over = true; c.back({}); }; spHead(); spNext(); requestAnimationFrame(spTick); };

function key(e) { const v = c.view(); if (v !== 'run' && v !== 'sprint') return false; if (e.key === 'Enter') { const b = $('#nx') || $('#chk'); if (b && !b.disabled) { b.click(); return true; } return false; }
  if (/^[1-6]$/.test(e.key)) { const b = $$('.opt')[+e.key - 1]; if (b && !b.disabled) { b.click(); return true; } } return false; }
return { start, sprint, key, get Z() { return Z; }, get SP() { return SP; }, MCQ, stim, why };
}
