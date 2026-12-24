/* The theory panel: one reference card at a time, beside the work. On a wide screen it is a side panel and the page makes room for it;
   on a phone it is a sheet over the screen that closes back to the same place. The cards are in theory.js and theory-a, -b, -c.js. */
const THEORY_UI = C => {
'use strict';
const { $, L, t, esc, ic } = C, T = LA_THEORY, CH = LA_CH, STORIES = LA_STORIES, TERMS = LA_TERMS;
const lang = () => C.M().lang, tm = id => TERMS.find(x => x.id === id), chN = id => CH.findIndex(c => c.id === id) + 1;
const phone = matchMedia('(max-width: 640px)'), wide = matchMedia('(min-width: 1240px)');
const freeze = p => ({ ...p, hi: null, hj: null, vecs: (p.vecs || []).map(a => ({ ...a, id: null })), pts: (p.pts || []).map(a => ({ ...a, id: null })) });
/* what is open: a trail of cards ('' is the list of all cards), each with its own scroll position and the state of its picture */
let open = false, trail = [], pl = null, press = null, opener = null, locked = false, y0 = 0, ret = null, sig = '';
const cur = () => trail[trail.length - 1];

const el = document.createElement('aside'); el.id = 'th'; el.className = 'th'; el.hidden = true; el.innerHTML = '<div class="th-bar"></div><div class="th-body" tabindex="-1"></div>';
const pill = document.createElement('div'); pill.className = 'th-pill'; pill.hidden = true; document.body.append(el, pill);
const body = el.querySelector('.th-body'), bar = el.querySelector('.th-bar');

/* ---------- the pieces of a card ---------- */
const chip = id => { const c = T.get(id); return c ? `<button class="chip th-chip${C.M().cards[id] ? ' seen' : ''}" data-theory="${id}">${ic('book')}${esc(L(c.n))}</button>` : ''; };
/* the Theory control of a screen: a label and one button for each card */
const ctl = ids => { const list = [...new Set(ids)].map(chip).join(''); return list ? `<div class="th-ctl"><span class="th-lbl">${t('thTheory')}</span>${list}</div>` : ''; };
const readout = rows => `<dl class="read th-read">${rows.map(([k, v]) => `<div><dt>${T.fx(Array.isArray(k) ? L(k) : String(k))}</dt><dd>${T.fx(Array.isArray(v) ? L(v) : String(v))}</dd></div>`).join('')}</dl>`;
const row = c => `<button class="th-row${C.M().cards[c.id] ? ' seen' : ''}" data-theory="${c.id}"><b>${esc(L(c.n))}</b><span>${T.prose(L(c.one), lang(), { off: true })}</span></button>`;
/* the list of all cards, by chapter; also shown in the notebook */
const index = () => `<div class="th-index"><p class="th-sub">${t('thIndexP', T.CARDS.length, T.CARDS.filter(c => C.M().cards[c.id]).length)}</p>${CH.map((ch, i) => `<h3 class="th-ch"><span class="num">${i + 1}</span>${esc(L(ch.n))}</h3><div class="th-list">${T.CARDS.filter(c => c.ch === ch.id).map(row).join('')}</div>`).join('')}</div>`;
/* where a card is played: its chapter, the steps that use its words, the real uses that show it */
function places(c) { const own = new Set(c.words), ch = CH.find(x => x.id === c.ch), here = C.where(), off = C.view() === 'quiz', out = [[`chapter/${ch.id}`, t('chapterN', chN(ch.id)), L(ch.n)]];
  for (const k of CH) k.stops.forEach((s, i) => { if (s.terms.some(x => own.has(x))) out.push([`stop/${s.id}`, `${chN(k.id)}.${i + 1}`, L(s.t)]); });
  for (const s of STORIES) if (T.STORY[s.id] === c.id) out.push([`story/${s.id}`, t('storyL'), L(s.t)]);
  return `<ul class="th-play">${out.map(([to, tag, name]) => to === here ? `<li class="th-at"><small>${esc(tag)}</small><span>${esc(name)}</span><em>${t('thHere')}</em></li>` : off ? `<li class="th-at"><small>${esc(tag)}</small><span>${esc(name)}</span></li>` : `<li><button class="th-go" data-thgo="${to}"><small>${esc(tag)}</small><span>${esc(name)}</span>${ic('arrow')}</button></li>`).join('')}</ul>${off ? `<p class="th-note">${t('thPlayOff')}</p>` : ''}`; }

function card(c, e) { const lg = lang(), own = new Set(c.words), ch = CH.find(x => x.id === c.ch), exam = C.exam(), w = e.word && tm(e.word);
  /* a glossary word is a link the first time it shows up in a part of the card; the card's own words are not links */
  const part = () => { const seen = new Set(); return p => T.prose(L(p), lg, { skip: own, seen }); }, P1 = part(), Pd = part(), Pe = part(), Pw = part(), Pt = part();
  const sec = (h, inner, cls = '') => `<section class="th-sec ${cls}"><h3>${t(h)}</h3>${inner}</section>`, word = x => `<b>${esc(L(x.n))} <small>${esc(x.n[1 - lg])}</small></b>`;
  return `<article class="th-card"><p class="kick">${t('chapterN', chN(c.ch))} · ${esc(L(ch.n))}</p><h2 class="th-h">${esc(L(c.n))}<small>${esc(c.n[1 - lg])}</small></h2>
    ${w ? `<div class="th-focus"><p class="th-k">${t('thTapped')}</p>${word(w)}<p>${T.tx(L(w.one))}</p><p><i>${t('tLike')}</i>${T.tx(L(w.like))}</p><p class="mono"><i>${t('tEx')}</i>${T.tx(L(w.ex))}</p><p><i>${t('tTrap')}</i>${T.tx(L(w.trap))}</p></div>` : ''}
    <p class="th-one">${P1(c.one)}</p>
    ${sec('thPic', `<div class="stage th-stage" id="thStage"></div><p class="th-tip">${exam ? t('thFrozen') : T.tx(L(c.pic.tip))}</p><div class="th-btns" id="thBtns"></div><div id="thRead"></div>`, 'th-pic')}
    ${sec('thDef', c.def.map(p => `<p>${Pd(p)}</p>`).join(''))}
    ${sec('thFx', `<div class="th-fxs">${c.fx.map(([f, note]) => `<div class="th-f"><div class="th-fm">${T.fx(Array.isArray(f) ? L(f) : f)}</div>${note ? `<p>${T.tx(L(note))}</p>` : ''}</div>`).join('')}</div>`)}
    ${sec('thEx', `<p class="th-q">${Pe(c.ex.q)}</p><ol class="th-steps">${c.ex.steps.map(s => `<li><div>${Pe(s)}</div></li>`).join('')}</ol>`)}
    ${sec('thWhy', c.why.map(p => `<p>${Pw(p)}</p>`).join(''))}
    ${sec('thTraps', `<ul class="th-traps">${[...c.words.map(id => tm(id).trap), ...(c.traps || [])].map(p => `<li>${Pt(p)}</li>`).join('')}</ul>`)}
    ${sec('thWords', c.words.map(id => { const x = tm(id); return `<div class="th-w">${word(x)}<p>${T.tx(L(x.one))}</p><p><i>${t('tLike')}</i>${T.tx(L(x.like))}</p><p class="mono"><i>${t('tEx')}</i>${T.tx(L(x.ex))}</p></div>`; }).join(''))}
    <section class="th-sec th-links">${c.pre.length ? `<h3>${t('thPre')}</h3><div class="chips">${c.pre.map(chip).join('')}</div>` : ''}${c.next.length ? `<h3>${t('thNext')}</h3><div class="chips">${c.next.map(chip).join('')}</div>` : ''}<h3>${t('thPlay')}</h3>${places(c)}</section></article>`; }

/* the picture of a card: handles to drag and buttons to press. During a question that is not answered yet it stands still and shows no numbers,
   so that a card cannot be used to work out the answer that is being marked. */
function picture(c, e) { const P = c.pic, exam = C.exam(); if (!e.S) { e.S = JSON.parse(JSON.stringify(P.S)); if (P.tidy) P.tidy(e.S); } const S = e.S;
  const side = () => { body.querySelector('#thRead').innerHTML = exam ? '' : readout(P.read(S)); body.querySelector('#thBtns').innerHTML = exam || !P.btns ? '' : P.btns(S).map(([id, lab]) => `<button class="btn ghost th-b" data-thb="${id}">${esc(L(lab))}</button>`).join(''); };
  pl = PLANE.mount(body.querySelector('#thStage'), () => { const p = P.draw(S); return exam ? freeze(p) : p; }, (id, v) => { S[id] = v.slice(); if (P.tidy) P.tidy(S); side(); C.FX.tick(); }); side();
  press = id => { P.press(S, id); if (P.tidy) P.tidy(S); pl.paint(); side(); C.FX.tick(); const b = body.querySelector(`[data-thb="${id}"]`) || body.querySelector('[data-thb]'); if (b) b.focus({ preventScroll: true }); }; }

const sign = () => [lang(), C.exam() ? 1 : 0, C.where(), C.view()].join('|');
function paint(keep) { const e = cur(), c = e.id ? T.get(e.id) : null, y = keep ? body.scrollTop : e.y; pl = press = null;
  bar.innerHTML = `${trail.length > 1 ? `<button class="th-bk" data-thx="back">${ic('back')}${t('thBack')}</button>` : ''}${c ? `<button class="th-bk" data-thx="all">${ic('book')}${t('thAll')}</button>` : `<b class="th-ttl">${ic('book')}${t('thCards')}</b>`}<button class="th-x" data-thx="close" aria-label="${t('close')}">${ic('x')}<span>${t('close')}</span></button>`;
  body.innerHTML = c ? card(c, e) : index(); el.setAttribute('aria-label', c ? L(c.n) : t('thCards')); if (c) picture(c, e); body.scrollTop = y; sig = sign(); }

/* ---------- opening and closing ---------- */
const head = () => document.documentElement.style.setProperty('--hh', $('header').offsetHeight + 'px');
const lock = () => { if (open && phone.matches && !locked) { locked = true; y0 = scrollY; document.documentElement.classList.add('th-lock'); } else if (locked && !(open && phone.matches)) { locked = false; document.documentElement.classList.remove('th-lock'); scrollTo(0, y0); } };
function reveal(from) { if (!open) { open = true; opener = from || document.activeElement; head(); el.hidden = false; document.body.classList.add('th-open'); lock(); } paint(); body.focus({ preventScroll: true }); }
/* Opens a card ('' for the list of all cards). o.word: the glossary word that was tapped, o.from: the button that was pressed.
   A press inside the panel adds to the trail, so Back returns to the card before; a press on the page starts a new trail. */
function show(id, o = {}) { if (id && !T.get(id)) return; const inside = open && o.from && el.contains(o.from), e = { id, word: o.word || '', y: 0, S: null };
  if (inside) { cur().y = body.scrollTop; if (cur().id === id) cur().word = e.word; else trail.push(e); } else trail = [e];
  if (id) C.mark(id, e.word); reveal(o.from); }
function back() { if (trail.length < 2) return; trail.pop(); paint(); }
function close() { if (!open) return; open = false; el.hidden = true; document.body.classList.remove('th-open'); lock(); if (opener && opener.isConnected) opener.focus({ preventScroll: true }); opener = null; }

/* ---------- going to play, and the way back ---------- */
function drawPill() { pill.hidden = !ret; pill.innerHTML = ret ? `<button class="th-ret" data-thret>${ic('back')}<span>${t('thRet', esc(ret.name()))}</span></button><button class="th-retx" data-thretx aria-label="${t('thRetX')}">${ic('x')}</button>` : ''; }
function jump(to) { cur().y = body.scrollTop; ret = { ...C.here(), trail: trail.slice() }; if (!wide.matches) close(); drawPill(); const [v, a] = to.split('/'); C.go(v, a); }
pill.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !ret) return; const r = ret; ret = null; drawPill(); if ('thret' in b.dataset) C.back(r, () => { trail = r.trail; reveal(); }); });
el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.thx === 'close') close(); else if (d.thx === 'back') back(); else if (d.thx === 'all') show('', { from: b }); else if (d.thb && press) press(d.thb); else if (d.thgo) jump(d.thgo); });
addEventListener('keydown', e => { if (e.key === 'Escape' && open && !$('dialog').open) { e.preventDefault(); close(); } });
addEventListener('resize', () => { if (open) head(); }); phone.addEventListener('change', lock);
/* Called when the page behind changes: a new screen, a new question, an answer, another language. */
function sync() { if (ret && (C.view() === 'quiz' || C.where() === ret.at)) ret = null; drawPill(); if (open) { head(); if (sign() !== sig) paint(true); } }

return { show, close, back, sync, index, chip, ctl, isOpen: () => open, covering: () => open && !wide.matches, state: () => ({ open, trail: trail.map(x => x.id), word: open ? cur().word : '', ret: ret ? ret.hash : null, locked }) };
};
