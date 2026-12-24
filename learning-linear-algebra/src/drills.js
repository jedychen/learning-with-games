/* Practice rounds, the timed sprint, and the playground where any matrix can be tried. */
const DRILLS = C => {
'use strict';
const { L, t, esc, FX, $ } = C, { fmt, vs, ms } = LA;
const optHTML = (o, i) => o.fig ? `<button class="opt pic" data-o="${i}"><small>${i + 1}</small>${PLANE.svg(o.fig, { small: true })}</button>` : `<button class="opt" data-o="${i}"><small>${i + 1}</small><span>${esc(Array.isArray(o.s) ? L(o.s) : o.s)}</span></button>`;

/* the matrix of a question drawn as a grid, so its two columns can be seen: the first in the colour of î, the second in the colour of ĵ */
const qmat = m => `<div class="mx qmx" role="img" aria-label="${esc(ms(m))}"><div class="mxb"><i class="br l"></i><div class="mxc ci"><span class="cell"><b>${fmt(m[0][0])}</b></span><span class="cell"><b>${fmt(m[1][0])}</b></span></div><div class="mxc cj"><span class="cell"><b>${fmt(m[0][1])}</b></span><span class="cell"><b>${fmt(m[1][1])}</b></span></div><i class="br r"></i></div></div>`;

/* Only one round runs at a time. Starting a round, or leaving the page of a round, stops the one before: its clock, its keys, and whatever it still had waiting. */
let halt = null;

/* Asks the questions one by one inside el. o: { title, qs, sprint: seconds, end({ right, n, combo }) , quit() }
   Where the round stands is kept on o (o.at). So when the page is drawn again, for a new language or look in the settings, the round goes on with the same question, the same score and the same clock. */
function quiz(el, o) { if (halt) halt(); let timer = null, dead = false;
  const at = o.at || (o.at = { i: 0, right: 0, combo: 0, best: 0, left: o.sprint || 0, seed: o.seed || 1, qs: o.qs.slice(), picked: null }), qs = at.qs;
  if (o.sprint && at.picked != null) { at.i++; at.picked = null; }
  const more = () => { if (o.sprint && at.i >= qs.length - 1) qs.push(...LA.round(at.seed += 977, o.kinds, 6)); };
  const stop = () => { dead = true; clearInterval(timer); document.removeEventListener('keydown', key); if (halt === stop) halt = null; }, finish = () => { stop(); o.end({ right: at.right, n: o.sprint ? at.i : qs.length, combo: at.best }); };
  const score = () => `${C.ic('check')}${at.right}${at.combo > 1 ? ` <em>×${at.combo}</em>` : ''}`;
  /* the marks of an answered question: the right option, the wrong one that was picked, and in a round without a clock the reason */
  const marks = () => { const q = qs[at.i], k = at.picked, ok = k === q.a;
    el.querySelectorAll('.opt').forEach((b, n) => { b.disabled = true; if (n === q.a) b.classList.add('right'); else if (n === k) b.classList.add('wrong'); });
    el.querySelector('.score').innerHTML = score(); if (o.sprint) return;
    const w = el.querySelector('.why'); w.hidden = false; w.className = 'why ' + (ok ? 'yes' : 'no'); w.innerHTML = `<b>${t(ok ? 'right' : 'wrong')}</b><p>${C.rich(q.why)}</p>${q.figAfter ? `<div class="whyfig">${PLANE.svg(q.figAfter, { small: true })}</div>` : ''}<button class="btn pri" data-next>${at.i + 1 < qs.length ? t('next') : t('seeResult')}${C.ic('arrow')}</button>`; };
  const show = () => { more(); const q = qs[at.i]; C.live = at.picked == null ? q : null;
    el.innerHTML = `<div class="qz"><div class="qtop"><button class="lk" data-quit>${C.ic('x')}${t('quit')}</button><b>${esc(o.title)}</b>${o.sprint ? `<span class="clock${at.left <= 10 ? ' low' : ''}" id="clock">${at.left}</span>` : `<span class="pips">${qs.map((_, k) => `<i class="${k < at.i ? 'd' : k === at.i ? 'c' : ''}"></i>`).join('')}</span>`}<span class="score">${score()}</span></div>
      <div class="qbody ${q.fig ? '' : 'nofig'}">${q.fig ? `<div class="qfig">${PLANE.svg(q.fig)}</div>` : ''}<div class="qside"><p class="mq">${esc(L(q.q))}</p>${q.mat ? qmat(q.mat) : ''}<div class="opts ${q.opts[0].fig ? 'pics' : ''}">${q.opts.map(optHTML).join('')}</div><div class="why" hidden></div>${C.thq(q)}</div></div></div>`; if (at.picked != null) marks(); C.sync(); };
  const answer = k => { if (dead || at.picked != null) return; const q = qs[at.i], ok = k === q.a; at.picked = k; C.live = null; at.right += ok ? 1 : 0; at.combo = ok ? at.combo + 1 : 0; at.best = Math.max(at.best, at.combo); ok ? FX.good(at.combo) : FX.bad();
    marks(); if (o.onAnswer) o.onAnswer(q, ok); C.sync(); if (o.sprint) { setTimeout(() => { if (!dead && at.left > 0) { at.i++; at.picked = null; show(); } }, ok ? 350 : 1300); return; }
    el.querySelector('[data-next]').focus(); };
  const next = () => { if (dead || at.picked == null || o.sprint) return; at.picked = null; if (++at.i >= qs.length) finish(); else show(); };
  function key(e) { if (dead || C.covered()) return; if (e.key >= '1' && e.key <= '4' && at.picked == null) { const b = el.querySelectorAll('.opt')[+e.key - 1]; if (b) { e.preventDefault(); answer(+e.key - 1); } } }
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('quit' in b.dataset) { stop(); o.quit(); } else if (b.dataset.o) answer(+b.dataset.o); else if ('next' in b.dataset) next(); };
  halt = stop; document.addEventListener('keydown', key); if (o.sprint) timer = setInterval(() => { if (dead) return; at.left--; const c = $('#clock'); if (c) { c.textContent = at.left; c.classList.toggle('low', at.left <= 10); } if (at.left <= 0) finish(); }, 1000);
  show(); }

/* ---------- the playground ---------- */
function play(main) { const S = { i: [1, 0], j: [0, 1], v: [2, 1], shape: 'F', eig: false, vec: false, inv: false }; let cur = null, stopTween = () => {};
  main.innerHTML = `<div class="wrap pg"><div class="shead"><h1>${t('pgH')}</h1><p>${t('pgP')}</p></div><div class="lab"><div class="stage" id="pgStage"></div><div class="panel"><div id="pgCtl"></div></div></div></div>`;
  const m = () => cur || LA.M(S.i, S.j), ctl = $('#pgCtl');
  const pic = () => { const mm = m(), e = S.eig ? LA.eig(mm) : [], iv = S.inv ? LA.inv(mm) : null;
    return { r: 6, snap: { i: .5, j: .5, v: .5 }, m: mm, basis: true, hi: cur ? null : 'i', hj: cur ? null : 'j', shape: S.shape || null, ghost: iv && S.shape ? { m: LA.I, shape: S.shape } : null,
      lines: e.filter(x => !x.all).map(x => ({ a: LA.mul(-20 / LA.len(x.v), x.v), b: LA.mul(20 / LA.len(x.v), x.v), c: 'g', dash: true })), vecs: S.vec ? [{ v: LA.ap(mm, S.v), c: 'w', lab: 'Mv' }, { v: S.v, c: 'u', lab: 'v', id: cur ? null : 'v' }] : [] }; };
  const draw = () => { const mm = m(), d = LA.det(mm), iv = LA.inv(mm), e = LA.eig(mm);
    ctl.innerHTML = `${C.ST.matrix(mm, { i: true, j: true }, t('mxYours'))}
      <div class="presets">${['id', 'rot', 'rotr', 'half', 'wide', 'tall', 'big', 'shear', 'flip', 'flop', 'swap', 'flat'].map(k => `<button class="chip" data-pre="${k}">${esc(L(LA.MOVES[k].n))}</button>`).join('')}</div>
      <div class="acts in"><button class="btn pri" data-anim>${C.ic('play')}${t('pgPlay')}</button><button class="btn ghost" data-twice>${t('pgTwice')}</button></div>
      <div class="toggles">${[['shape', 'pgShape'], ['vec', 'pgVec'], ['eig', 'pgEig']].map(([k, w]) => `<button class="chip tg" data-tg="${k}" aria-pressed="${k === 'shape' ? S.shape === 'square' : !!S[k]}">${t(w)}</button>`).join('')}</div>
      ${C.ST.readout([[['determinant', '行列式'], fmt(d)], [['area', '面积'], d === 0 ? ['squashed flat', '被压扁了'] : [`× ${fmt(Math.abs(d))}${d < 0 ? ', flipped' : ''}`, `× ${fmt(Math.abs(d))}${d < 0 ? '，翻面' : ''}`]], [['inverse', '逆矩阵'], iv ? ms(iv) : ['none', '没有']],
        [['eigenvalues', '特征值'], e.length ? e.map(x => fmt(x.l)).join(', ') : ['none (it turns every arrow)', '没有（每个箭头都被转了向）']], ...(S.vec ? [['Mv', `${ms(mm)} · ${vs(S.v)} = ${vs(LA.ap(mm, S.v))}`]] : [])])}`; };
  const pl = PLANE.mount($('#pgStage'), pic, (id, v) => { S[id] = v.slice(); draw(); });
  const glide = (from, to) => { stopTween(); stopTween = PLANE.tween(C.fast ? 0 : 900, k => { cur = LA.lerp(from, to, k); pl.paint(); }, () => { cur = null; pl.paint(); draw(); }); };
  ctl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset, now = LA.M(S.i, S.j);
    if (d.st) { const [id, k, dir] = d.st.split(':'); S[id][+k] = Math.max(-6, Math.min(6, S[id][+k] + +dir * .5)); stopTween(); cur = null; draw(); pl.paint(); const f = ctl.querySelector(`[data-st="${d.st}"]`); if (f) f.focus(); }
    else if (d.pre) { const to = LA.MOVES[d.pre].m; [S.i, S.j] = LA.cols(to); C.used(d.pre); draw(); glide(now, to); }
    else if ('anim' in d) glide(LA.I, now);
    else if ('twice' in d) { const to = LA.mm(now, now); if (to.flat().some(x => Math.abs(x) > 6)) return C.toast(t('pgTooBig')); [S.i, S.j] = LA.cols(to); draw(); glide(now, to); }
    else if (d.tg) { if (d.tg === 'shape') S.shape = S.shape === 'F' ? 'square' : 'F'; else S[d.tg] = !S[d.tg]; draw(); pl.paint(); } });
  draw(); }

return { quiz, play, stop: () => { if (halt) halt(); } };
};
