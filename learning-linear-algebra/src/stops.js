/* Runs one step of a chapter. Each kind of step fills two boxes: the stage (a picture or a table) and the panel (controls).
   When the step is solved it calls X.done(stars). */
const STOPS = C => {
'use strict';
const { L, t, esc, FX } = C, { fmt, vs } = LA, F = LA.F;
const copy = x => JSON.parse(JSON.stringify(x));
const freeze = p => ({ ...p, hi: null, hj: null, vecs: (p.vecs || []).map(a => ({ ...a, id: null })), pts: (p.pts || []).map(a => ({ ...a, id: null })) });
const cell = (v, key, cls = '') => `<span class="cell ${cls}">${key ? `<button data-st="${key}:-1" aria-label="−">−</button>` : ''}<b>${fmt(v)}</b>${key ? `<button data-st="${key}:1" aria-label="+">+</button>` : ''}</span>`;
/* a matrix written large, the first column in the colour of î and the second in the colour of ĵ */
const matrix = (m, keys = {}, note = '') => `<div class="mx">${note ? `<span class="mxn">${esc(note)}</span>` : ''}<div class="mxb"><i class="br l"></i><div class="mxc ci">${cell(m[0][0], keys.i && 'i:0')}${cell(m[1][0], keys.i && 'i:1')}</div><div class="mxc cj">${cell(m[0][1], keys.j && 'j:0')}${cell(m[1][1], keys.j && 'j:1')}</div><i class="br r"></i></div></div>`;
const readout = rows => rows && rows.length ? `<dl class="read">${rows.map(([k, v, ok]) => `<div class="${ok === true ? 'ok' : ''}"><dt>${esc(Array.isArray(k) ? L(k) : k)}</dt><dd>${esc(Array.isArray(v) ? L(v) : v)}${ok === true ? ' ✓' : ''}</dd></div>`).join('')}</dl>` : '';
const acts = check => `<p class="msg" role="status"></p><div class="hintbox" hidden></div><div class="acts"><button class="btn ghost" data-hint>${C.ic('bulb')}${t('hint')}</button>${check ? `<button class="btn pri" data-check>${t('check')}</button>` : ''}</div>`;
const NAMES = { u: 'u', v: 'v', p: ['dot', '圆点'], d: ['arrow', '箭头'], a: ['left end', '左端'], b: ['right end', '右端'], i: 'î', j: 'ĵ' };

/* ---------- a live picture with handles and number controls ---------- */
function lab(stage, panel, stop, X) { const S = copy(stop.S); let done = false, hint = false, tries = 0; if (stop.tidy) stop.tidy(S);
  const shown = () => stop.mode !== 'check' || done, pic = () => { const p = stop.pic(S, shown(), done); return done ? freeze(p) : p; };
  const hand = () => PLANE.handles(pic()).map(h => h[0]), r = () => pic().r || 5, step = id => (stop.snap || {})[id] || 1;
  const names = { ...NAMES, ...(stop.id === 'b3' ? { a: 'b₁', b: 'b₂' } : {}) };
  const controls = () => { const hs = done ? [] : hand(), m = stop.mat ? stop.mat(S) : null, own = stop.mat && S.i && S.j && m && LA.meq(m, LA.M(S.i, S.j)), out = [];
    if (stop.mat) out.push(m ? matrix(m, own ? { i: hs.includes('i'), j: hs.includes('j') } : {}, stop.matNote ? L(stop.matNote) : own ? t('mxYours') : t('mxGiven')) : `<div class="mx"><span class="mxn">${esc(L(stop.matNote || ['', '']))}</span><p class="mut">${t('mxNone')}</p></div>`);
    const rest = hs.filter(id => !(own && (id === 'i' || id === 'j')));
    if (rest.length) out.push(`<div class="hrows">${rest.map(id => `<div class="hrow"><span class="hn c-${id}">${esc(Array.isArray(names[id]) ? L(names[id]) : names[id] || id)}</span><span class="par">(</span>${cell(S[id][0], `${id}:0`)}<span class="par">,</span>${cell(S[id][1], `${id}:1`)}<span class="par">)</span></div>`).join('')}</div>`);
    if (stop.sliders && !done) out.push(`<div class="hrows">${Object.entries(stop.sliders).map(([k, [lo, hi]]) => `<div class="hrow"><span class="hn">${k === 'n' ? '' : k + ' ='}</span>${hi - lo > 30 ? `<span class="cell"><button data-sl="${k}:-1" aria-label="−">−</button><input type="number" inputmode="numeric" data-in="${k}" min="${lo}" max="${hi}" value="${S[k]}" aria-label="${k}"><button data-sl="${k}:1" aria-label="+">+</button></span>` : `<span class="cell big"><button data-sl="${k}:-1" aria-label="−">−</button><b>${fmt(S[k])}</b><button data-sl="${k}:1" aria-label="+">+</button></span>`}</div>`).join('')}</div>`);
    out.push(readout(stop.read ? stop.read(S, shown(), done) : [])); return out.join(''); };
  panel.innerHTML = `<div class="ctl"></div>${acts(stop.mode === 'check')}`; const ctl = panel.querySelector('.ctl'), msg = panel.querySelector('.msg');
  const pl = PLANE.mount(stage, pic, (id, v) => { if (done) return; S[id] = v.slice(); if (stop.tidy) stop.tidy(S); ctl.innerHTML = controls(); FX.tick(); }, () => { if (!done && stop.mode !== 'check' && stop.ok(S)) finish(); });
  const redraw = keep => { const f = keep && document.activeElement && (document.activeElement.dataset.st || document.activeElement.dataset.sl), attr = document.activeElement && document.activeElement.dataset.st ? 'st' : 'sl'; ctl.innerHTML = controls(); pl.paint(); if (f) { const b = ctl.querySelector(`[data-${attr}="${f}"]`); if (b) b.focus(); } };
  const finish = () => { done = true; msg.textContent = ''; redraw(); panel.querySelector('.acts').hidden = true; X.done(LA.stars(hint, tries)); };
  const changed = () => { if (stop.tidy) stop.tidy(S); redraw(true); FX.tick(); if (stop.mode !== 'check' && stop.ok(S)) finish(); };
  ctl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || done) return;
    if (b.dataset.st) { const [id, k, d] = b.dataset.st.split(':'), lim = r(); S[id][+k] = Math.max(-lim, Math.min(lim, S[id][+k] + +d * step(id))); changed(); }
    else if (b.dataset.sl) { const [k, d] = b.dataset.sl.split(':'), [lo, hi, st] = stop.sliders[k]; S[k] = Math.max(lo, Math.min(hi, S[k] + +d * st)); changed(); } });
  ctl.addEventListener('change', e => { const k = e.target.dataset.in; if (!k || done) return; const [lo, hi] = stop.sliders[k]; S[k] = Math.max(lo, Math.min(hi, Math.round(+e.target.value || 0))); changed(); });
  wire(panel, stop, () => { hint = true; }, () => { if (done) return; if (stop.ok(S)) finish(); else { tries++; FX.bad(); bump(stage); msg.textContent = t('notYet'); if (tries >= 2) panel.querySelector('[data-hint]').click(); } });
  redraw(); }

/* the Hint and Check buttons, shared by every kind of step */
function wire(panel, stop, onHint, onCheck) { const hb = panel.querySelector('.hintbox');
  panel.querySelector('[data-hint]').onclick = () => { if (!hb.hidden) return; hb.hidden = false; hb.innerHTML = `<b>${t('hint')}</b> ${esc(L(stop.hint))}`; onHint(); };
  const c = panel.querySelector('[data-check]'); if (c) c.onclick = onCheck; }
const bump = el => { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); };

/* ---------- cards in the right order ---------- */
function seq(stage, panel, stop, X) { let list = [], done = false, hint = false, tries = 0, cur = LA.I, stopTween = () => {};
  const pic = () => ({ r: 7, m: cur, basis: true, plain: true, shape: 'F', ghost: { m: stop.target } }), pl = PLANE.mount(stage, pic, () => {});
  panel.innerHTML = `<div class="ctl"></div>${acts(false)}`; const ctl = panel.querySelector('.ctl'), msg = panel.querySelector('.msg');
  const draw = () => { ctl.innerHTML = `<div class="slots">${Array.from({ length: stop.len }, (_, i) => `<button class="slot ${list[i] ? 'full' : ''}" data-slot="${i}" ${list[i] && !done ? '' : 'disabled'}><small>${i + 1}</small>${list[i] ? `${PLANE.svg({ r: 4, m: LA.MOVES[list[i]].m, shape: 'F' }, { small: true })}<span>${esc(L(LA.MOVES[list[i]].n))}</span>` : `<span class="mut">${t('slotEmpty')}</span>`}</button>`).join(`<i class="then">${t('then')}</i>`)}</div>
    <div class="cards">${stop.cards.map(c => `<button class="mcard" data-card="${c}" ${done || list.length >= stop.len ? 'disabled' : ''}>${PLANE.svg({ r: 4, m: LA.MOVES[c].m, shape: 'F' }, { small: true })}<span>${esc(L(LA.MOVES[c].n))}</span><code>${LA.ms(LA.MOVES[c].m)}</code></button>`).join('')}</div>${matrix(LA.run(list), {}, t('mxBoth'))}`; };
  const glide = (to, then) => { stopTween(); const from = cur; stopTween = PLANE.tween(C.fast ? 0 : 480, k => { cur = LA.lerp(from, to, k); pl.paint(); }, then); };
  const finish = () => { done = true; draw(); panel.querySelector('.acts').hidden = true; X.done(LA.stars(hint, tries)); };
  ctl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || done) return;
    if (b.dataset.card && list.length < stop.len) { list.push(b.dataset.card); msg.textContent = ''; FX.tick(); draw(); glide(LA.run(list), () => { if (list.length < stop.len) return; if (LA.meq(LA.run(list), stop.target)) finish(); else { tries++; FX.bad(); bump(stage); msg.textContent = t('notOrder'); } }); }
    else if (b.dataset.slot) { list = list.slice(0, +b.dataset.slot); msg.textContent = ''; draw(); glide(LA.run(list)); } });
  wire(panel, stop, () => { hint = true; }); draw(); }

/* ---------- a table of equations, tidied with row moves ---------- */
function elim(stage, panel, stop, X) { let A = LA.table(stop.rows), hist = [], done = false, hint = false, op = { k: 'add', i: 1, j: 0, n: -1, d: 1 }; const n = A.length, par = LA.par4(A), R = i => `R${i + 1}`;
  const real = () => op.k === 'swap' ? { k: 'swap', i: op.i, j: op.j } : op.k === 'scale' ? { k: 'scale', i: op.i, f: F.of(op.n, op.d) } : { k: 'add', i: op.i, j: op.j, f: F.of(op.n, op.d) };
  const fs = f => F.str(f), sign = f => f.n < 0 ? `− ${fs(F.of(-f.n, f.d))}` : `+ ${fs(f)}`, say = o => o.k === 'swap' ? `${R(o.i)} ⇄ ${R(o.j)}` : o.k === 'scale' ? `${R(o.i)} ← ${fs(o.f)} × ${R(o.i)}` : `${R(o.i)} ← ${R(o.i)} ${sign(o.f)} × ${R(o.j)}`;
  const eqn = r => { let s = ''; r.slice(0, n).forEach((x, c) => { if (!x.n) return; const neg = x.n < 0, mag = F.of(Math.abs(x.n), x.d), co = F.is(mag, 1) ? '' : fs(mag); s += (s ? (neg ? ' − ' : ' + ') : neg ? '−' : '') + co + stop.names[c]; }); return `${s || '0'} = ${fs(r[n])}`; };
  const table = (B, hot) => `<table class="tb"><tbody>${B.map((r, i) => `<tr class="${hot === i ? 'hot' : ''}"><th>${R(i)}</th>${r.map((x, c) => `<td class="${c === n ? 'rhs' : c === i ? 'dg' : ''}">${fs(x)}</td>`).join('')}<td class="eq">${esc(eqn(r))}</td></tr>`).join('')}</tbody></table>`;
  const paint = () => { const o = real(), ok = LA.rowopOk(A, o);
    stage.innerHTML = `<div class="elim"><div class="tbwrap">${table(A, done ? -1 : op.i)}</div>${done ? `<p class="solved">${stop.names.map((x, i) => `${x} = ${fs(A[i][n])}`).join(' &nbsp; ')}</p>` : `<p class="pre"><span>${t('opNext')}</span><b>${esc(say(o))}</b></p>${ok ? `<div class="tbwrap ghostly">${table(LA.rowop(A, o), o.i)}</div>` : `<p class="mut">${t('cantOp')}</p>`}`}<p class="count">${t('moves', hist.length, par)}</p></div>`;
    const rows = (key, cur, skip) => Array.from({ length: n }, (_, i) => `<button data-${key}="${i}" aria-pressed="${cur === i}" ${skip === i ? 'disabled' : ''}>${R(i)}</button>`).join('');
    ctl.innerHTML = done ? '' : `<div class="seg kinds">${[['add', 'opAdd'], ['scale', 'opScale'], ['swap', 'opSwap']].map(([k, w]) => `<button data-k="${k}" aria-pressed="${op.k === k}">${t(w)}</button>`).join('')}</div>
      <div class="oprow"><span>${t('rowI')}</span><div class="seg">${rows('i', op.i)}</div></div>${op.k !== 'scale' ? `<div class="oprow"><span>${t(op.k === 'swap' ? 'rowSwap' : 'rowJ')}</span><div class="seg">${rows('j', op.j, op.i)}</div></div>` : ''}
      ${op.k !== 'swap' ? `<div class="oprow"><span>${t('factor')}</span><span class="cell big"><button data-n="-1" aria-label="−">−</button><b>${op.n}</b><button data-n="1" aria-label="+">+</button></span><span class="par">÷</span><span class="cell big"><button data-d="-1" aria-label="−">−</button><b>${op.d}</b><button data-d="1" aria-label="+">+</button></span></div>` : ''}
      <div class="acts in"><button class="btn pri" data-apply ${ok ? '' : 'disabled'}>${t('apply')}</button><button class="btn ghost" data-undo ${hist.length ? '' : 'disabled'}>${t('undo')}</button></div>`; };
  panel.innerHTML = `<div class="ctl"></div>${acts(false)}`; const ctl = panel.querySelector('.ctl');
  ctl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || done) return; const d = b.dataset;
    if (d.k) { op.k = d.k; if (op.j === op.i) op.j = (op.i + 1) % n; if (op.k === 'scale' && !op.n) op.n = 1; } else if (d.i) { op.i = +d.i; if (op.j === op.i) op.j = (op.i + 1) % n; } else if (d.j) op.j = +d.j;
    else if (d.n) op.n = Math.max(-9, Math.min(9, op.n + +d.n)); else if (d.d) op.d = Math.max(1, Math.min(9, op.d + +d.d));
    else if ('apply' in d) { const o = real(); if (!LA.rowopOk(A, o)) return; hist.push(A); A = LA.rowop(A, o); FX.tick(); if (LA.solved(A)) { done = true; paint(); panel.querySelector('.acts').hidden = true; X.done(Math.max(1, 3 - (hint ? 1 : 0) - (hist.length > par + 2 ? 1 : 0))); return; } }
    else if ('undo' in d && hist.length) A = hist.pop(); paint(); });
  /* the hint sets up a good next move; the player still has to press Apply */
  const hb = panel.querySelector('.hintbox'); panel.querySelector('[data-hint]').onclick = () => { const o = LA.nextOp(A); if (!o || done) return; hint = true; op = o.k === 'swap' ? { ...op, k: 'swap', i: o.i, j: o.j } : { k: o.k, i: o.i, j: o.k === 'add' ? o.j : op.j === o.i ? (o.i + 1) % n : op.j, n: o.f.n, d: o.f.d }; hb.hidden = false; hb.innerHTML = `<b>${t('hint')}</b> ${esc(t('hintOp', say(o)))}`; paint(); };
  paint(); }

/* ---------- one question ---------- */
function mcq(stage, panel, stop, X) { let tries = 0, done = false; stage.innerHTML = PLANE.svg(stop.fig || X.pic, {}); stage.classList.toggle('deco', !stop.fig);
  const order = LA.shuffle(LA.rng(X.seed), stop.opts.map((_, i) => i));
  panel.innerHTML = `<p class="mq">${esc(L(stop.q))}</p><div class="opts">${order.map(i => `<button class="opt" data-o="${i}">${esc(L(stop.opts[i]))}</button>`).join('')}</div><p class="msg" role="status"></p>`;
  panel.querySelector('.opts').addEventListener('click', e => { const b = e.target.closest('.opt'); if (!b || done || b.disabled) return;
    if (+b.dataset.o === stop.a) { done = true; b.classList.add('right'); panel.querySelectorAll('.opt').forEach(x => { x.disabled = true; }); panel.querySelector('.msg').textContent = ''; X.done(LA.stars(false, tries)); }
    else { tries++; b.classList.add('wrong'); b.disabled = true; FX.bad(); panel.querySelector('.msg').textContent = t('notYet'); } }); }

return { run: (stage, panel, stop, X) => ({ lab, seq, elim, mcq })[stop.k](stage, panel, stop, X), matrix, readout };
};
