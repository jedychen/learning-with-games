/* The thought lab (take a stand, see who stands with you) and the library (timeline, thinkers, schools, ideas, pairs, logic). */
function PLAY(c) {
'use strict';
const { $, $$, L, t, esc } = c, P = PH, LB = PH.LABS, V = VIEW, l = () => c.lang();
const whoBtn = (id, cls = '') => { const x = P.t(id); return `<button class="who ${cls}" data-t="${id}">${V.seal(x, l())}<b>${x.n[l()]}</b></button>`; };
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
      <div class="opts std">${X.opts.map((x, i) => `<button class="opt ${s && s.o === i ? 'mine' : ''}" data-st="${i}"><kbd>${ABC[i]}</kbd><b>${esc(L(x.l))}</b></button>`).join('')}</div>
      ${s ? reveal(X.opts[s.o], X.opts.filter((_, i) => i !== s.o), t(X.opts[s.o].w.length ? 'standWith' : 'yourStand')) : `<p class="mut noright">${t('noRight')}</p>`}
      ${s && tw ? `<div class="twist"><span class="kick">${t('twist')}</span>${id === 'trolley' || id === 'ship' ? V.scene(id, { tw: true, n: 12 }) : ''}<p class="set">${esc(L(tw.set))}</p><h3 class="ask">${esc(L(tw.q))}</h3><div class="opts std">${tw.opts.map((x, i) => `<button class="opt ${s.t === i ? 'mine' : ''}" data-tw="${i}"><kbd>${ABC[i]}</kbd><b>${esc(L(x.l))}</b></button>`).join('')}</div>
        ${s.t != null ? reveal(tw.opts[s.t], tw.opts.filter((_, i) => i !== s.t), t(tw.opts[s.t].w.length ? 'standWith' : 'yourStand')) : ''}</div>` : ''}
      ${s ? `<div class="note"><b>${t('whatItTests')}</b> <span class="gl">${esc(L(X.note))}</span></div><p class="row ideas">${X.ideas.map(i => `<button class="chip" data-i="${i}">${esc(L(P.idea(i).n))}</button>`).join('')}</p>` : ''}</div>`;
    $$('[data-st]', el).forEach(b => b.onclick = () => { const i = +b.dataset.st, was = st(); M.labs[id] = { o: i, t: was && was.o === i ? was.t : null }; S.lot = null; FX.play('snap'); c.stood(id); paint(); if (o.done) o.done(); });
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
  main.innerHTML = `<section class="pghd"><span class="kick">${t('nav_labs')}</span><h1>${t('askTitle')}</h1><p class="lead">${t('askLead')}</p><p class="crumbs"><button class="lk" id="abk">← ${t('allLabs')}</button><span>${Object.keys(M.ask).length} / ${P.ASK.length}</span></p></section><div class="askgrid">${P.ASK.map(card).join('')}</div>`;
  $('#abk').onclick = () => c.go('labs');
  $$('[data-ask]', main).forEach(b => b.onclick = () => { const [id, i] = b.dataset.ask.split(':'), y = scrollY; M.ask[id] = +i; FX.play('snap'); c.stood(id); c.SCREENS.ask(main); scrollTo(0, y); }); };
c.SCREENS.lab = (main, id) => { const i = LB.LIST.findIndex(x => x.id === id); if (i < 0) return c.go('labs'); const prev = LB.LIST[(i + LB.LIST.length - 1) % LB.LIST.length], next = LB.LIST[(i + 1) % LB.LIST.length];
  main.innerHTML = `<div class="labpage"><p class="crumbs"><button class="lk" id="lbk">← ${t('allLabs')}</button><span>${i + 1} / ${LB.LIST.length}</span></p><div id="labbox"></div><div class="row end"><button class="btn" data-lab="${prev.id}">← ${esc(L(prev.t))}</button><button class="btn pri" data-lab="${next.id}">${esc(L(next.t))} →</button></div></div>`;
  $('#lbk').onclick = () => c.go('labs'); $$('[data-lab]', main).forEach(b => b.onclick = () => { c.go('lab', b.dataset.lab); scrollTo(0, 0); }); lab($('#labbox'), id); };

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

/* the star map: every thinker is a star; lines show who shaped whom */
const yr = y => (y < 0 ? (l() ? `前${-y}` : `${-y} BCE`) : (l() ? `${y}年` : y));
function time(el) { const K = V.sky(P.T), curve = (a, b) => { const mx = (a.x + b.x) / 2; return `M${a.x.toFixed(0)} ${a.y}C${mx.toFixed(0)} ${a.y} ${mx.toFixed(0)} ${b.y} ${b.x.toFixed(0)} ${b.y}`; };
  el.innerHTML = `<p class="lead sm">${t('timeLead')}</p><div class="filters">${Object.entries(P.TRADS).map(([k, v]) => `<button class="chip ${F.trad === k ? 'on' : ''}" data-ft="${k}">${L(v.n)}</button>`).join('')}</div>
    <div class="skykey"><span><i class="k0"></i>${t('key0')}</span><span><i class="k1"></i>${t('key1')}</span><span><i class="k2"></i>${t('key2')}</span><span><i class="kl"></i>${t('keyLine')}</span><span><i class="kv"></i>${t('keyVs')}</span></div>
    <div class="skywrap" id="tlw"><div class="sky" id="sky" style="width:${K.W}px;height:${K.H}px"><svg class="skylines" width="${K.W}" height="${K.H}" viewBox="0 0 ${K.W} ${K.H}">${P.T.map(th => th.from.map(f => `<path data-a="${f}" data-b="${th.id}" d="${curve(K.pos[f], K.pos[th.id])}"/>`).join('') + th.vs.map(v => `<path class="vs" data-a="${th.id}" data-b="${v}" d="${curve(K.pos[th.id], K.pos[v])}"/>`).join('')).join('')}</svg>
      ${K.bands.map(b => `<div class="skyband" style="top:${b.y}px;height:${b.h}px"><span>${L(P.TRADS[b.k].n)}</span></div>`).join('')}<div class="skyaxis" style="top:${K.axis}px">${V.TICKS.map(y => `<i style="left:${K.x(y)}px"><b>${yr(y)}</b></i>`).join('')}</div>
      ${P.T.map(th => { const p = K.pos[th.id]; return `<button class="star lv${c.level(th.id)} ${F.trad && F.trad !== th.trad ? 'dim' : ''}" data-t="${th.id}" style="left:${p.x.toFixed(0)}px;top:${p.y}px" title="${esc(V.signName(th, l()))}">${V.seal(th, l())}<b>${V.short(th, l())}</b><small>${yr(th.y[0])}</small></button>`; }).join('')}</div></div>
    <p class="mut sm">${t('timeNote')}</p>`;
  const box = $('#sky'), on = id => { const th = P.t(id), rel = new Set([id, ...th.from, ...th.vs, ...P.T.filter(x => x.from.includes(id)).map(x => x.id)]); box.classList.add('hot'); $$('.star', box).forEach(s => s.classList.toggle('rel', rel.has(s.dataset.t))); $$('.skylines path', box).forEach(pa => pa.classList.toggle('on', pa.classList.contains('vs') ? pa.dataset.a === id : pa.dataset.a === id || pa.dataset.b === id)); }, off = () => box.classList.remove('hot');
  $$('.star', box).forEach(s => { s.onmouseenter = s.onfocus = () => on(s.dataset.t); s.onmouseleave = s.onblur = off; });
  $$('[data-ft]', el).forEach(b => b.onclick = () => { F.trad = F.trad === b.dataset.ft ? '' : b.dataset.ft; const w = $('#tlw'), sl = w.scrollLeft, st = w.scrollTop; time(el); $('#tlw').scrollLeft = sl; $('#tlw').scrollTop = st; }); }
/* the whole sky at a glance, for the home screen */
function mini() { const K = V.sky(P.T, { ROW: 40, GAP: 52, pad: 10, off: 20, top: 8 }), OX = 250, H = K.H - 34;
  return `<svg class="minisky" viewBox="0 0 ${K.W + OX - 40} ${H}" aria-hidden="true">${K.bands.map(b => `<line class="bd" x1="0" x2="${K.W + OX}" y1="${b.y}" y2="${b.y}"/><text x="6" y="${b.y + 36}">${L(P.TRADS[b.k].n).toUpperCase().replace('ANCIENT ', '').replace(' AND AMERICA', '').replace(' WORLD', '')}</text>`).join('')}<g transform="translate(${OX} 0)">${P.T.map(th => th.from.map(f => { const a = K.pos[f], b = K.pos[th.id], mx = (a.x + b.x) / 2; return `<path class="ln" d="M${a.x.toFixed(0)} ${a.y}C${mx.toFixed(0)} ${a.y} ${mx.toFixed(0)} ${b.y} ${b.x.toFixed(0)} ${b.y}"/>`; }).join('')).join('')}
    ${P.T.map(th => { const p = K.pos[th.id], lv = c.level(th.id); return (lv ? `<circle class="halo h${lv}" cx="${p.x.toFixed(0)}" cy="${p.y}" r="${lv === 2 ? 30 : 20}"/>` : '') + `<circle class="s${lv}" cx="${p.x.toFixed(0)}" cy="${p.y}" r="${[8, 11, 14][lv]}"/>`; }).join('')}</g></svg>`; }

function who(el) { const list = P.T.filter(th => (!F.trad || th.trad === F.trad) && (!F.era || th.era === F.era)).sort((a, b) => a.y[0] - b.y[0]), seen = c.M.seen || {};
  el.innerHTML = `<div class="filters"><button class="chip ${!F.trad ? 'on' : ''}" data-ft="">${t('all')}</button>${Object.entries(P.TRADS).map(([k, v]) => `<button class="chip ${F.trad === k ? 'on' : ''}" data-ft="${k}">${L(v.n)}</button>`).join('')}</div>
    <div class="filters"><button class="chip ${!F.era ? 'on' : ''}" data-fe="">${t('allTimes')}</button>${Object.entries(P.ERAS).map(([k, v]) => `<button class="chip ${F.era === k ? 'on' : ''}" data-fe="${k}">${L(v.n)}</button>`).join('')}</div>
    <p class="mut sm">${t('whoCount', list.length, Object.keys(seen).length, P.T.length)}</p>
    <div class="whogrid">${list.map(th => `<button class="wcard lv${c.level(th.id)}" data-t="${th.id}">${V.seal(th, l())}<b>${th.n[l()]}</b><small>${P.years(th, l())}</small><span>${esc(L(th.tag))}</span><em>✦ ${esc(V.signName(th, l()))}</em></button>`).join('')}</div>`;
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

return { lab, mini, TABS, get tab() { return tab; } };
}
