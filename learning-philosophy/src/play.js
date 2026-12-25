/* The thought lab (take a stand, see who stands with you) and the library (timeline, thinkers, schools, ideas, pairs, logic). */
function PLAY(c) {
'use strict';
const { $, $$, L, t, esc } = c, P = PH, LB = PH.LABS, V = VIEW, l = () => c.lang();
const whoBtn = (id, cls = '') => { const x = P.t(id); return `<button class="who ${cls}" data-t="${id}">${V.seal(x, l())}<b>${x.n[l()]}</b>${V.orig(x, l())}</button>`; };
const ABC = 'ABCD';

/* ---------- one thought experiment ---------- */
function lab(el, id, o = {}) { const X = P.lab(id), M = c.M; M.labs = M.labs || {}; const S = { n: 0, lot: null };
  const st = () => M.labs[id] || null;
  const sceneState = () => { const s = st(); return { o: s ? s.o : null, tw: false, n: id === 'ship' ? (s ? 12 : S.n) : 0, lot: S.lot }; };
  const reveal = (opt, others, head) => `<div class="stand"><h4>${head}</h4>${opt.w.length ? `<div class="row">${opt.w.map(w => whoBtn(w)).join('')}</div>` : ''}<p class="gl">${esc(L(opt.y))}</p>
      ${Object.keys(opt.d).length ? `<p class="lean">${Object.entries(opt.d).map(([k, v]) => `<span>+${v} ${L(LB.DIMS.find(d => d.k === k).n)}</span>`).join('')}</p>` : ''}
      <details class="acc"><summary>${t('otherAnswers')}</summary>${others.map(x => `<div class="oth"><b>${esc(L(x.l))}</b>${x.w.length ? `<div class="row">${x.w.map(w => whoBtn(w, 'sm')).join('')}</div>` : ''}<p class="gl">${esc(L(x.y))}</p></div>`).join('')}</details></div>`;
  function paint() { const s = st(), tw = X.twist;
    el.innerHTML = `<div class="lab" style="--h:${V.HUES[X.hue]};--ho:${V.on(X.hue)}"><div class="labtop"><span class="kick">${t('thoughtExp')}</span><h2>${esc(L(X.t))}</h2><small>${esc(L(X.src))}</small></div>
      <div class="labscene" id="lsc">${V.scene(id, sceneState())}</div>${id === 'ship' && !s ? `<p class="mut noright">${t('plankTip')}</p>` : ''}
      ${id === 'veil' && s ? `<div class="lot"><button class="btn sm" id="lotb">${t(S.lot == null ? 'drawLot' : 'drawAgain')}</button><span id="lott">${S.lot == null ? t('lotTip') : t('lotGot', S.lot + 1, V.SOC[s.o][S.lot], ABC[s.o])}</span></div>` : ''}
      <p class="set">${esc(L(X.set))}</p><h3 class="ask">${esc(L(X.q))}</h3>
      <div class="opts std">${X.opts.map((x, i) => `<button class="opt ${s && s.o === i ? 'mine' : ''}" data-opt="${i}"><kbd>${ABC[i]}</kbd><b>${esc(L(x.l))}</b></button>`).join('')}</div>
      ${s ? reveal(X.opts[s.o], X.opts.filter((_, i) => i !== s.o), t(X.opts[s.o].w.length ? 'standWith' : 'yourStand')) : `<p class="mut noright">${t('noRight')}</p>`}
      ${s && tw ? `<div class="twist"><span class="kick">${t('twist')}</span>${id === 'trolley' || id === 'ship' ? V.scene(id, { tw: true, n: 12 }) : ''}<p class="set">${esc(L(tw.set))}</p><h3 class="ask">${esc(L(tw.q))}</h3><div class="opts std">${tw.opts.map((x, i) => `<button class="opt ${s.t === i ? 'mine' : ''}" data-tw="${i}"><kbd>${ABC[i]}</kbd><b>${esc(L(x.l))}</b></button>`).join('')}</div>
        ${s.t != null ? reveal(tw.opts[s.t], tw.opts.filter((_, i) => i !== s.t), t(tw.opts[s.t].w.length ? 'standWith' : 'yourStand')) : ''}</div>` : ''}
      ${s ? `<div class="note"><b>${t('whatItTests')}</b> <span class="gl">${esc(L(X.note))}</span></div><p class="row ideas">${X.ideas.map(i => `<button class="chip" data-i="${i}">${esc(L(P.idea(i).n))}</button>`).join('')}</p>` : ''}</div>`;
    $$('[data-opt]', el).forEach(b => b.onclick = () => { const i = +b.dataset.opt, was = st(); M.labs[id] = { o: i, t: was && was.o === i ? was.t : null }; S.lot = null; FX.play('snap'); c.stood(id); paint(); if (o.done) o.done(); });
    $$('[data-tw]', el).forEach(b => b.onclick = () => { M.labs[id].t = +b.dataset.tw; FX.play('snap'); c.stood(id); paint(); if (o.done) o.done(); });
    $$('.plank', el).forEach(p => p.onclick = () => { if (st() || S.n >= 12) return; S.n++; FX.play('tick'); $('#lsc', el).innerHTML = V.scene(id, sceneState()); bindPlanks(); });
    const lb = $('#lotb', el); if (lb) lb.onclick = () => { S.lot = Math.floor(Math.random() * 5); FX.play('tick'); paint(); if (o.done) o.done(); };
    c.link(el); }
  function bindPlanks() { $$('.plank', el).forEach(p => p.onclick = () => { if (st() || S.n >= 12) return; S.n++; FX.play('tick'); $('#lsc', el).innerHTML = V.scene(id, sceneState()); bindPlanks(); }); }
  paint(); if (st() && o.done) o.done(); }

c.SCREENS.labs = main => { const M = c.M; M.ask = M.ask || {}; const done = LB.LIST.filter(x => M.labs && M.labs[x.id]).length;
  main.innerHTML = `<section class="pghd"><span class="kick">${t('nav_labs')}</span><h1>${t('labsTitle')}</h1><p class="lead">${t('labsLead')}</p><p class="mut">${t('labsDone', done, LB.LIST.length)}</p></section>
    <div class="labgrid">${LB.LIST.map(x => { const s = M.labs && M.labs[x.id]; return `<button class="labcard" data-lab="${x.id}" style="--h:${V.HUES[x.hue]};--ho:${V.on(x.hue)}"><div class="lsc">${V.scene(x.id, { o: s ? s.o : null, n: s ? 12 : 0 })}</div><div class="lct"><b>${esc(L(x.t))}</b><small>${esc(L(x.src))}</small><span class="q">${esc(L(x.q))}</span>${s ? `<em>${t('youSaid')} ${esc(L(x.opts[s.o].l))}</em>` : `<em class="open">${t('takeStand')} →</em>`}</div></button>`; }).join('')}</div>
    <div class="askban"><span><b>${t('askTitle')}</b><span>${t('askLead')}</span></span><button class="btn pri" id="askb">${t('askGo', Object.keys(M.ask || {}).length, P.ASK.length)} →</button></div>`;
  $$('[data-lab]', main).forEach(b => b.onclick = () => c.go('lab', b.dataset.lab)); $('#askb').onclick = () => c.go('ask'); };
/* ask the sages: advice without names; choose first, then see whose it is */
c.SCREENS.ask = main => { const M = c.M; M.ask = M.ask || {};
  const card = a => { const s = M.ask[a.id]; return `<article class="askcard" id="ask-${a.id}"><span class="kick">${t('askKick')}</span><h2>${esc(L(a.t))}</h2><p class="set">${esc(L(a.set))}</p>${s == null ? `<p class="mut noright">${t('askTip')}</p>` : ''}
      <div class="opts std">${a.opts.map((o, i) => `<button class="opt ${s === i ? 'mine' : ''}" data-ask="${a.id}:${i}"><kbd>${ABC[i]}</kbd><span><b>${esc(L(o.l))}</b>${s != null ? `<span class="by">${V.seal(P.t(o.by), l(), 'in')} ${P.t(o.by).n[l()]}</span><span class="why">${esc(L(o.y))}</span>` : ''}</span></button>`).join('')}</div>
      ${s != null ? `<p class="row"><span class="mut sm">${t('askPicked')}</span>${whoBtn(a.opts[s].by)}</p>` : ''}</article>`; };
  main.innerHTML = `<section class="pghd"><span class="kick">${t('nav_labs')}</span><h1>${t('askTitle')}</h1><p class="lead">${t('askLead')}</p><p class="crumbs"><button class="lk" id="abk" data-back>← ${c.upName('labs')}</button><span>${Object.keys(M.ask).length} / ${P.ASK.length}</span></p></section><div class="askgrid">${P.ASK.map(card).join('')}</div>`;
  $('#abk').onclick = () => c.up('labs');
  $$('[data-ask]', main).forEach(b => b.onclick = () => { const [id, i] = b.dataset.ask.split(':'), y = scrollY; M.ask[id] = +i; FX.play('snap'); c.stood(id); c.SCREENS.ask(main); scrollTo(0, y); }); };
c.SCREENS.lab = (main, id) => { const i = LB.LIST.findIndex(x => x.id === id); if (i < 0) return c.go('labs'); const prev = LB.LIST[(i + LB.LIST.length - 1) % LB.LIST.length], next = LB.LIST[(i + 1) % LB.LIST.length];
  main.innerHTML = `<div class="labpage"><p class="crumbs"><button class="lk" id="lbk" data-back>← ${c.upName('labs')}</button><span>${i + 1} / ${LB.LIST.length}</span></p><div id="labbox"></div><div class="row end"><button class="btn" data-lab="${prev.id}">← ${esc(L(prev.t))}</button><button class="btn pri" data-lab="${next.id}">${esc(L(next.t))} →</button></div></div>`;
  $('#lbk').onclick = () => c.up('labs'); $$('[data-lab]', main).forEach(b => b.onclick = () => { c.go('lab', b.dataset.lab); scrollTo(0, 0); }); lab($('#labbox'), id); };

/* ---------- library ---------- */
const TABS = ['stories', 'time', 'who', 'schools', 'ideas', 'pairs', 'logic'];
let tab = 'stories', F = { trad: '', era: '', q: '' };
c.SCREENS.lib = (main, arg) => { if (arg && TABS.includes(arg)) tab = arg;
  main.innerHTML = `<section class="pghd"><span class="kick">${t('nav_lib')}</span><h1>${t('libTitle')}</h1></section><div class="tabs" role="tablist">${TABS.map(k => `<button role="tab" aria-selected="${k === tab}" data-tab="${k}">${t('tab_' + k)}</button>`).join('')}</div><div id="libbody"></div>`;
  $$('[data-tab]', main).forEach(b => b.onclick = () => { tab = b.dataset.tab; c.go('lib'); }); ({ stories, time, who, schools, ideas, pairs, logic })[tab]($('#libbody')); };

/* the bookshelf: every story, one chapter per age */
function stories(el) { const M = c.M, show = P.STORIES.filter(st => !F.trad || P.t(st.by).trad === F.trad), card = st => { const x = P.t(st.by); return `<button class="stcard ${M.read[st.id] ? 'read' : ''}" data-st="${st.id}">${V.seal(x, l())}<span class="stc"><span class="stk k-${st.kind}">${t('kind_' + st.kind)}</span><b>${esc(L(st.t))}</b><small>${esc(L(st.hook))}</small><em>${V.short(x, l())} · ${esc(L(st.where))}${M.read[st.id] ? ` · ✓ ${t('readDone')}` : ''}</em></span></button>`; };
  el.innerHTML = `<p class="lead sm">${t('storiesLead')}</p><div class="filters"><button class="chip ${F.trad ? '' : 'on'}" data-ft="">${t('all')}</button>${Object.entries(P.TRADS).map(([k, v]) => `<button class="chip ${F.trad === k ? 'on' : ''}" data-ft="${k}">${L(v.n)}</button>`).join('')}<span class="mut sm">${t('storiesCount', P.STORIES.filter(st => M.read[st.id]).length, P.STORIES.length)}</span></div>
    ${Object.entries(P.ERAS).map(([k, v], i) => { const list = show.filter(st => P.t(st.by).era === k); return list.length ? `<h2 class="sec"><span class="chn">${t('chapter', i + 1)}</span> ${L(v.n)} <span class="cnt">${list.filter(st => M.read[st.id]).length}/${list.length}</span></h2><div class="stgrid">${list.map(card).join('')}</div>` : ''; }).join('')}`;
  $$('[data-ft]', el).forEach(b => b.onclick = () => { F.trad = b.dataset.ft; stories(el); }); }

/* the star map, drawn as a chart of lives: the ruler of years stays on top, each tradition has a ribbon of its dynasties or ages,
   and each thinker is a line from birth to death. Pointing at a life, or pressing a period, shows who shared the time.
   PIN is what stays lit after a press: ['t', thinker] or ['p', 'tradition:period']. It lasts while the chart redraws itself, and is dropped when the reader comes back to the chart from somewhere else. */
let PIN = null, KEEP = false, RO = null, MQ = null;
function time(el) { if (!KEEP) PIN = null; KEEP = false; const lg = l(), K = V.lives(P.T, { l: lg, GUT: innerWidth < 640 ? 62 : 104 }), now = K.now, hue = k => V.HUES[P.TRADS[k].hue], px = n => n.toFixed(1) + 'px';
  const tick = y => (y < 0 ? (lg ? `前${-y}` : `${-y} BCE`) : String(y)), exact = y => (y < 0 ? (lg ? `公元前${-y}年` : `${-y} BCE`) : lg ? `${y}年` : y < 1000 ? `${y} CE` : String(y));
  const curve = (a, b) => { const mx = ((a.cx + b.cx) / 2).toFixed(0); return `M${a.cx.toFixed(0)} ${a.cy}C${mx} ${a.cy} ${mx} ${b.cy} ${b.cx.toFixed(0)} ${b.cy}`; };
  const seg = s => `<button class="skseg a${s.alt}" data-per="${s.id}" data-y0="${s.q[1]}" data-y1="${s.q[2] == null ? now : s.q[2]}" aria-pressed="false" style="left:${px(s.x)};width:${px(s.w)}" title="${esc(s.q[3][lg])} · ${s.yrs}" aria-label="${esc(s.q[3][lg])}, ${s.yrs}">${s.name ? `<span><b>${esc(s.name)}</b>${s.showYrs ? `<small>${s.yrs}</small>` : ''}</span>` : ''}</button>`;
  const star = (th, b) => { const p = K.pos[th.id], m = P.lived(th, now).main[0], sg = b.segs.find(s => s.q === m);
    return `<button class="star lv${c.level(th.id)}${th.approx ? ' approx' : ''}${th.y[1] == null ? ' alive' : ''}" data-t="${th.id}" style="left:${px(p.x)};top:${p.y - b.y}px;width:${Math.ceil(p.w)}px;--h:${V.HUES[V.hueOf(th)]};--len:${px(p.len)}" title="${esc(V.signName(th, lg))}">${V.seal(th, lg)}<span class="nm"><b>${p.text[0]}</b><small>${p.text[1]}</small><em><i class="sksw a${sg ? sg.alt : 0}"></i>${esc(p.text[2])}</em></span><i class="ln"></i></button>`; };
  el.innerHTML = `<p class="lead sm">${t('timeLead')}</p><div class="filters">${Object.entries(P.TRADS).map(([k, v]) => `<button class="chip ${F.trad === k ? 'on' : ''}" data-ft="${k}">${L(v.n)}</button>`).join('')}</div>
    <div class="skykey"><span><i class="kb"></i>${t('keyLife')}</span><span><i class="kb kd"></i>${t('keyApprox')}</span><span><i class="kp"></i>${t('keyPer')}</span><span><i class="k0"></i>${t('key0')}</span><span><i class="k1"></i>${t('key1')}</span><span><i class="k2"></i>${t('key2')}</span><span><i class="kl"></i>${t('keyLine')}</span><span><i class="kv"></i>${t('keyVs')}</span></div>
    <div class="skywrap" id="tlw" style="--gut:${K.GUT}px;--rul:${K.RUL}px;--rib:${K.RIB}px"><div class="sky" id="sky" style="width:${K.W}px">
      <div class="skrul"><span class="skcorner">${t('skyYear')}</span>${K.ticks.map(k => `<i class="sktk${k.big ? ' big' : ''}${k.turn ? ' turn' : ''}${k.edge ? ' edge' : ''}" style="left:${px(k.x)}">${k.big ? (k.turn ? `<b><em>${lg ? '公元前' : 'BCE'}</em> 1 <em>${lg ? '公元' : 'CE'}</em></b>` : `<b>${tick(k.y)}</b>`) : ''}</i>`).join('')}<i class="sktk now" style="left:${px(K.x(now))}"><b>${t('skyToday')}</b></i><span class="skbrk" id="brk" hidden><b></b><b></b></span><span class="skxyr" id="xyr" hidden></span></div>
      <svg class="skylines" width="${K.W}" height="${K.H}" viewBox="0 0 ${K.W} ${K.H}">${P.T.map(th => th.from.map(f => `<path data-a="${f}" data-b="${th.id}" d="${curve(K.pos[f], K.pos[th.id])}"/>`).join('') + th.vs.map(v => `<path class="vs" data-a="${th.id}" data-b="${v}" d="${curve(K.pos[th.id], K.pos[v])}"/>`).join('')).join('')}</svg>
      ${K.ticks.filter(k => k.big).map(k => `<i class="skgl${k.turn ? ' turn' : ''}" style="left:${px(k.x)}"></i>`).join('')}<i class="skgl today" style="left:${px(K.x(now))}"></i><div class="skwin" id="win" hidden></div><i class="skxh" id="xh" hidden></i>
      ${K.bands.map(b => `<div class="skband ${F.trad && F.trad !== b.k ? 'dim' : ''}" data-band="${b.k}" style="height:${b.h}px;--tc:${hue(b.k)}"><div class="skgutw"><div class="skgut" style="height:${b.h}px"><b>${L(P.TRADS[b.k].n)}</b></div></div><div class="skrib">${b.segs.map(seg).join('')}</div>
        ${b.segs.map(s => `<i class="skcol a${s.alt}" data-col="${s.id}" style="left:${px(s.x)};width:${px(s.w)}"></i>`).join('')}${P.T.filter(th => th.trad === b.k).map(th => star(th, b)).join('')}</div>`).join('')}
      <div class="skstat" id="skstat" aria-live="polite"></div></div></div>
    <p class="mut sm">${t('timeNote')}</p>`;
  const box = $('#sky'), wrap = $('#tlw'), stat = $('#skstat'), win = $('#win'), brk = $('#brk'), xh = $('#xh'), xyr = $('#xyr'), sep = lg ? '、' : ', ', colon = lg ? '：' : ': ';
  const perName = q => `${q[3][lg]}${lg ? '（' : ' ('}${P.span(q[1], q[2], lg, q[5])}${lg ? '）' : ')'}`, range = m => (m.length > 1 ? `${m[0][3][lg]}${lg ? '至' : ' to '}${m[m.length - 1][3][lg]}` : m[0][3][lg]);
  let HOV = null;
  /* light what is pointed at, or else what was pressed last; with neither, the plain chart and the hint */
  function show() { const sel = HOV || PIN, kind = sel && sel[0], id = sel && sel[1], main = new Set(); let a = 0, b = 0, rel = null, col = '', html = `<span class="hint">${t('skyHint')}</span>`;
    if (kind === 't') { const th = P.t(id), m = P.lived(th, now).main, said = new Set(m.map(q => q[3][lg])); a = th.y[0]; b = th.y[1] == null ? now : th.y[1]; col = V.HUES[V.hueOf(th)]; m.forEach(q => main.add(th.trad + ':' + q[0]));
      rel = new Set([id, ...th.from, ...th.vs, ...P.T.filter(x => x.from.includes(id)).map(x => x.id)]);
      /* the same years elsewhere: for every other tradition, the periods that hold most of this life */
      const other = V.BANDS.filter(k => k !== th.trad).map(k => { const o = P.lived({ trad: k, y: th.y }, now).main.filter(q => !said.has(q[3][lg])); o.forEach(q => said.add(q[3][lg])); return o.length ? `${L(P.TRADS[k].n)}${colon}${range(o)}` : ''; }).filter(Boolean);
      html = `<b>${th.n[lg]}</b><span>${P.years(th, lg)}</span><span><i>${t('skyLived')}</i>${m.map(perName).join(sep)}</span>${other.length ? `<span><i>${t('skyElse')}</i>${other.join(lg ? '；' : '; ')}</span>` : ''}`; }
    else if (kind === 'p') { const [k, pk] = id.split(':'), q = P.PERIODS[k].find(x => x[0] === pk); a = q[1]; b = q[2] == null ? now : q[2]; col = hue(k); main.add(id);
      const who = P.T.filter(x => x.y[0] < b && (x.y[1] == null ? now : x.y[1]) > a).sort((x, y) => x.y[0] - y.y[0]); rel = new Set(who.map(x => x.id));
      html = `<b>${L(P.TRADS[k].n)} · ${q[3][lg]}</b><span>${P.span(q[1], q[2], lg, q[5])}</span><span>${who.length ? `<i>${t('skyAlive', who.length)}</i>${who.map(x => `<button class="lk" data-t="${x.id}">${V.short(x, lg)}</button>`).join(sep)}` : t('skyNone')}</span>`; }
    box.classList.toggle('hot', !!sel); box.classList.toggle('per', kind === 'p');
    $$('.star', box).forEach(s => { s.classList.toggle('rel', !!rel && rel.has(s.dataset.t)); s.classList.toggle('me', kind === 't' && s.dataset.t === id); });
    $$('.skseg', box).forEach(s => { const on = main.has(s.dataset.per); s.classList.toggle('on', on); s.classList.toggle('near', !!sel && !on && +s.dataset.y0 < b && +s.dataset.y1 > a); s.setAttribute('aria-pressed', String(!!PIN && PIN[1] === s.dataset.per)); });
    $$('.skcol', box).forEach(s => s.classList.toggle('on', main.has(s.dataset.col)));
    $$('.skylines path', box).forEach(pa => pa.classList.toggle('on', kind === 't' && (pa.classList.contains('vs') ? pa.dataset.a === id : pa.dataset.a === id || pa.dataset.b === id)));
    win.hidden = brk.hidden = !sel; if (sel) { const x0 = K.x(a), w = Math.max(K.x(b) - x0, 2); for (const e of [win, brk]) { e.style.left = px(x0); e.style.width = px(w); e.style.setProperty('--wc', col); } brk.children[0].textContent = tick(a); brk.children[1].textContent = b >= now ? t('skyToday') : tick(b); }
    stat.innerHTML = html + (PIN ? `<button class="skx" id="skx" title="${t('skyClear')}" aria-label="${t('skyClear')}">×</button>` : ''); }
  $$('.star', box).forEach(s => { s.onmouseenter = s.onfocus = () => { HOV = ['t', s.dataset.t]; show(); }; s.onmouseleave = s.onblur = () => { HOV = null; show(); }; });
  /* a press: a life stays lit (its card opens through the page's one listener), a period switches on and off, bare sky clears */
  box.onclick = e => { const s = e.target.closest('.star'), g = e.target.closest('.skseg'); if (e.target.closest('#skx')) PIN = null; else if (e.target.closest('.skstat')) return; else if (s) PIN = ['t', s.dataset.t]; else if (g) PIN = PIN && PIN[1] === g.dataset.per ? null : ['p', g.dataset.per]; else PIN = null; if (!s) HOV = null; show(); };
  /* with a mouse: a hairline under the pointer, and its year on the ruler */
  wrap.onpointermove = e => { if (e.pointerType !== 'mouse') return; const at = e.clientX - box.getBoundingClientRect().left, out = e.clientX - wrap.getBoundingClientRect().left < K.GUT || at > K.x(K.Y1); xh.hidden = xyr.hidden = out; if (out) return; xh.style.left = xyr.style.left = px(at); xyr.textContent = exact(Math.round(K.year(at)) || 1); };
  wrap.onpointerleave = () => { xh.hidden = xyr.hidden = true; };
  /* the reading line is as wide as the window onto the chart, not as wide as the chart */
  const fit = () => wrap.style.setProperty('--sw', wrap.clientWidth + 'px'); fit(); if (RO) RO.disconnect(); if (typeof ResizeObserver !== 'undefined') { RO = new ResizeObserver(fit); RO.observe(wrap); }
  if (!MQ && typeof matchMedia !== 'undefined') { MQ = matchMedia('(max-width: 639px)'); MQ.addEventListener('change', () => { const w = $('#tlw'); if (w) { KEEP = true; time(w.parentNode); } }); }
  /* a tradition chip dims the other bands and brings its own band up under the ruler */
  $$('[data-ft]', el).forEach(b => b.onclick = () => { F.trad = F.trad === b.dataset.ft ? '' : b.dataset.ft; const w = $('#tlw'), sl = w.scrollLeft, st = w.scrollTop; KEEP = true; time(el); const n = $('#tlw'), band = F.trad && $(`.skband[data-band="${F.trad}"]`, n); n.scrollLeft = sl; n.scrollTop = band ? band.offsetTop - K.RUL : st; });
  if (PIN && !(PIN[0] === 't' ? P.t(PIN[1]) : $(`.skseg[data-per="${PIN[1]}"]`, box))) PIN = null; show(); }
/* the whole sky at a glance, for the home screen */
function mini() { const K = V.sky(P.T, { ROW: 40, GAP: 52, pad: 10, off: 20, top: 8 }), OX = 250, H = K.H - 34;
  return `<svg class="minisky" viewBox="0 0 ${K.W + OX - 40} ${H}" aria-hidden="true">${K.bands.map(b => `<line class="bd" x1="0" x2="${K.W + OX}" y1="${b.y}" y2="${b.y}"/><text x="6" y="${b.y + 36}">${L(P.TRADS[b.k].n).toUpperCase().replace('ANCIENT ', '').replace(' AND AMERICA', '').replace(' WORLD', '')}</text>`).join('')}<g transform="translate(${OX} 0)">${P.T.map(th => th.from.map(f => { const a = K.pos[f], b = K.pos[th.id], mx = (a.x + b.x) / 2; return `<path class="ln" d="M${a.x.toFixed(0)} ${a.y}C${mx.toFixed(0)} ${a.y} ${mx.toFixed(0)} ${b.y} ${b.x.toFixed(0)} ${b.y}"/>`; }).join('')).join('')}
    ${P.T.map(th => { const p = K.pos[th.id], lv = c.level(th.id); return (lv ? `<circle class="halo h${lv}" cx="${p.x.toFixed(0)}" cy="${p.y}" r="${lv === 2 ? 30 : 20}"/>` : '') + `<circle class="s${lv}" cx="${p.x.toFixed(0)}" cy="${p.y}" r="${[8, 11, 14][lv]}"/>`; }).join('')}</g></svg>`; }

function who(el) { const list = P.T.filter(th => (!F.trad || th.trad === F.trad) && (!F.era || th.era === F.era)).sort((a, b) => a.y[0] - b.y[0]), seen = c.M.seen || {};
  el.innerHTML = `<div class="filters"><button class="chip ${!F.trad ? 'on' : ''}" data-ft="">${t('all')}</button>${Object.entries(P.TRADS).map(([k, v]) => `<button class="chip ${F.trad === k ? 'on' : ''}" data-ft="${k}">${L(v.n)}</button>`).join('')}</div>
    <div class="filters"><button class="chip ${!F.era ? 'on' : ''}" data-fe="">${t('allTimes')}</button>${Object.entries(P.ERAS).map(([k, v]) => `<button class="chip ${F.era === k ? 'on' : ''}" data-fe="${k}">${L(v.n)}</button>`).join('')}</div>
    <p class="mut sm">${t('whoCount', list.length, Object.keys(seen).length, P.T.length)}</p>
    <div class="whogrid">${list.map(th => `<button class="wcard lv${c.level(th.id)}" data-t="${th.id}">${V.seal(th, l())}<b>${th.n[l()]}</b>${V.orig(th, l())}<small>${P.years(th, l())}</small><span>${esc(L(th.tag))}</span><em>✦ ${esc(V.signName(th, l()))}</em></button>`).join('')}</div>`;
  $$('[data-ft]', el).forEach(b => b.onclick = () => { F.trad = b.dataset.ft; who(el); }); $$('[data-fe]', el).forEach(b => b.onclick = () => { F.era = b.dataset.fe; who(el); }); }

/* a school sits on the side where its earliest thinker lived */
function schools(el) { const grp = side => P.SCHOOLS.filter(s => { const m = P.T.filter(x => x.school === s.id).sort((a, b) => a.y[0] - b.y[0]); return m.length && P.side(m[0]) === side; });
  const card = s => { const m = P.T.filter(x => x.school === s.id), h = V.hueOf(m[0]); return `<article class="scard" style="--h:${V.HUES[h]};--ho:${V.on(h)}"><header><b>${esc(L(s.n))}</b><small>${esc(L(s.when))}</small></header><p class="gl">${esc(L(s.one))}</p><div class="row">${m.map(x => whoBtn(x.id, 'sm')).join('')}</div>${s.key.length ? `<div class="row">${s.key.map(i => `<button class="chip" data-i="${i}">${esc(L(P.idea(i).n))}</button>`).join('')}</div>` : ''}</article>`; };
  el.innerHTML = `<p class="lead sm">${t('schoolsLead')}</p><h2 class="sec">${t('east')}</h2><div class="sgrid">${grp('east').map(card).join('')}</div><h2 class="sec">${t('west')}</h2><div class="sgrid">${grp('west').map(card).join('')}</div>`; c.link(el); }

function ideas(el) { const q = F.q.trim().toLowerCase(), words = c.M.words || {}, hit = i => !q || i.n.some(n => n.toLowerCase().includes(q)) || (i.orig || '').toLowerCase().includes(q);
  el.innerHTML = `<div class="filters"><input id="iq" type="search" placeholder="${t('searchIdeas')}" value="${esc(F.q)}" aria-label="${t('searchIdeas')}"><span class="mut sm">${t('ideasCount', Object.keys(words).length, P.IDEAS.length)}</span></div>
    ${Object.entries(P.AREAS).map(([k, n]) => { const list = P.IDEAS.filter(i => i.area === k && hit(i)); return list.length ? `<h2 class="sec">${L(n)}</h2><div class="igrid">${list.map(i => `<button class="icard ${words[i.id] ? 'seen' : ''}" data-i="${i.id}"><b>${esc(L(i.n))}</b>${i.orig && i.orig !== L(i.n) ? `<small>${esc(i.orig)}</small>` : ''}<span>${i.by.slice(0, 2).map(b => P.t(b).n[l()]).join(' · ')}</span></button>`).join('')}</div>` : ''; }).join('')}`;
  const iq = $('#iq'); iq.oninput = () => { F.q = iq.value; const pos = iq.selectionStart; ideas(el); const n = $('#iq'); n.focus(); n.setSelectionRange(pos, pos); }; }

function pairs(el) { el.innerHTML = `<p class="lead sm">${t('pairsLead')}</p><div class="pgrid">${LB.PAIRS.map(p => `<article class="pcard"><div class="pp">${whoBtn(p[0], 'big')}<span class="x">×</span>${whoBtn(p[1], 'big')}</div><p><b>${t('share')}</b> ${esc(L(p[2]))}</p><p><b>${t('differ')}</b> ${esc(L(p[3]))}</p></article>`).join('')}</div><p class="row"><button class="btn pri" id="ppr">${t('practisePairs')}</button></p>`;
  $('#ppr').onclick = () => c.gym('pair'); }

function logic(el) { const F2 = LB.LOGIC.forms;
  el.innerHTML = `<p class="lead sm">${t('logicLead')}</p><h2 class="sec">${t('formsTitle')}</h2><div class="fgrid">${Object.entries(F2).map(([k, f]) => { const cat = k === 'chain' || k === 'um', ln = P.argument(k, (cat ? LB.LOGIC.cat : LB.LOGIC.cond)[0], l(), false); return `<article class="fcard ${f.ok ? 'y' : 'n'}"><header><b>${esc(L(f.n))}</b><em>${t(f.ok ? 'isValid' : 'isInvalid')}</em></header><ol class="arg sm"><li>${esc(ln[0])}</li><li>${esc(ln[1])}</li><li class="so">${esc(ln[2])}</li></ol><p>${esc(L(f.y))}</p></article>`; }).join('')}</div><p class="row"><button class="btn pri" id="lgv">${t('practiseValid')}</button></p>
    <h2 class="sec">${t('fallTitle')}</h2><div class="fgrid">${LB.FALLACIES.map(f => `<article class="fcard"><header><b>${esc(L(f.n))}</b></header><p>${esc(L(f.d))}</p><details class="acc"><summary>${t('example')}</summary>${f.ex.map(e => `<p class="say sm">${esc(L(e))}</p>`).join('')}</details></article>`).join('')}</div><p class="row"><button class="btn pri" id="lgf">${t('practiseFallacy')}</button></p>`;
  $('#lgv').onclick = () => c.gym('valid'); $('#lgf').onclick = () => c.gym('fallacy'); }

return { lab, mini, TABS, get tab() { return tab; }, get trad() { return F.trad; } };
}
