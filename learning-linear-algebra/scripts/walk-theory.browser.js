// Presses every Theory control, every link inside every card and every picture button, and checks that a card always closes back
// to the place and the scroll position it was opened from. Also checks what a finger would hit (document.elementFromPoint).
// Serve the folder, open index.html?fast=1&seed=3, load this file in the page and run  await __walkTheory()  . It returns a report.
// Parts: 'pages' (steps, stories, chapters, playground, home), 'cards' (inside every card), 'quiz' (questions). No part: all of them.
window.__walkTheory = async function (part) {
  const W = ms => new Promise(r => setTimeout(r, ms)), Q = window.__SQ__, T = Q.T, TH = Q.TH, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const errs = [], n = { controls: 0, words: 0, cards: 0, links: 0, chips: 0, buttons: 0, drags: 0, jumps: 0, questions: 0, hits: 0, kinds: 0 }, bad = m => { if (errs.length < 80) errs.push(m); };
  const onErr = e => bad('error: ' + e.message); window.addEventListener('error', onErr);
  const lang = Q.M.lang, phone = matchMedia('(max-width: 640px)').matches, wide = matchMedia('(min-width: 1240px)').matches, st = () => TH.state(), body = () => $('#th .th-body'), name = b => b.dataset.theory != null ? 'card:' + b.dataset.theory : b.dataset.term ? 'word:' + b.dataset.term : b.dataset.thgo || b.dataset.thb || b.dataset.thx || b.className;
  const go = async (v, a = '') => { Q.go(v, a); await W(40); };
  /* what a finger would hit in the middle of a button */
  const hit = (b, at) => { b.scrollIntoView({ block: 'center' }); const r = b.getClientRects()[0]; if (!r || !r.width || !r.height) return bad(`${at}: ${name(b)} has no size`); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); n.hits++; if (!(e && (e === b || b.contains(e)))) bad(`${at}: ${name(b)} is covered by ${e ? e.tagName + '.' + e.className : 'nothing'}`); };
  const fits = at => { const p = $('#th').getBoundingClientRect(); for (const x of $$('#th .th-card > *, #th .th-index > *')) { const r = x.getBoundingClientRect(); if (r.right > p.right + 1 || r.left < p.left - 1) bad(`${at}: ${x.className} sticks out of the panel`); } if (document.documentElement.scrollWidth > Math.min(innerWidth, Math.round(visualViewport.width) + 17) + 1) bad(`${at}: the page scrolls sideways`); };
  /* is the panel showing this card, whole? */
  function shown(id, word, at) { const s = st(); if (!s.open || $('#th').hidden) return bad(`${at}: the panel is not open`); if (s.trail[s.trail.length - 1] !== id || s.word !== word) return bad(`${at}: shows ${JSON.stringify(s)}, expected ${id} ${word}`);
    if (phone !== s.locked) bad(`${at}: page lock is ${s.locked}`); if (/undefined|NaN|\[object/.test(body().textContent)) bad(`${at}: bad text in the card ${id}`); fits(at);
    if (!id) { if ($$('#th .th-row').length !== T.CARDS.length) bad(`${at}: the list of cards is not complete`); return; } const c = T.get(id);
    if ($('#th .th-h').firstChild.textContent !== c.n[lang]) bad(`${at}: title ${$('#th .th-h').textContent}`); if ($$('#th .th-sec').length !== 8) bad(`${at}: ${id} has ${$$('#th .th-sec').length} parts`); if (!$('#thStage svg')) bad(`${at}: ${id} has no picture`);
    if ($$('#th .th-f').length !== c.fx.length || $$('#th .th-steps li').length !== c.ex.steps.length || $$('#th .th-w').length !== c.words.length) bad(`${at}: ${id} is missing formulas, steps or words`);
    if (word && !($('#th .th-focus b') || {}).textContent.includes(LA_TERMS.find(x => x.id === word).n[lang])) bad(`${at}: ${word} is not the word shown first`); if (!Q.M.cards[id]) bad(`${at}: ${id} not marked as opened`); if (word && !Q.M.words[word]) bad(`${at}: ${word} not marked as read`); n.cards++; }
  /* a control on the page: opens its card, and Close leads back to exactly the same place */
  function control(b, at, same) { hit(b, at); const y = scrollY, h = location.hash, word = b.dataset.term || '', id = b.dataset.theory != null ? b.dataset.theory : T.ofTerm(word).id, keep = same && same(); b.click(); word ? n.words++ : n.controls++; shown(id, word, `${at} ${name(b)}`);
    const x = $('#th [data-thx="close"]'); hit(x, at); x.click(); if (st().open || !$('#th').hidden) bad(`${at}: ${name(b)} did not close`); if (scrollY !== y || location.hash !== h) bad(`${at}: ${name(b)} closed to ${location.hash} at ${scrollY}, it was opened from ${h} at ${y}`); if (same && same() !== keep) bad(`${at}: the page behind changed while the card was open`); }
  /* every control that is on the screen (a part of a story that is not shown yet is not) */
  const vis = sel => $$(sel).filter(b => b.getClientRects().length), controls = (sel, at, same) => { const list = vis(sel); for (let i = 0; i < list.length; i++) { const b = vis(sel)[i]; if (b && b.isConnected) control(b, at, same); } return list.length; };

  if (!part || part === 'pages') {
    for (const c of Q.CH) { await go('chapter', c.id); if (controls('main .ideabox [data-theory]', 'chapter ' + c.id) < 1) bad(`chapter ${c.id}: no Theory control`); controls('main [data-term]', 'chapter ' + c.id);
      for (const s of c.stops) { await go('stop', s.id); scrollTo(0, 60); const stage = $('#stage').firstElementChild; if (controls('main .th-ctl [data-theory]', 'step ' + s.id, () => $('#stage').firstElementChild === stage && $('#pn').innerHTML) < 1) bad(`step ${s.id}: no Theory control`); controls('main .tl', 'step ' + s.id);
        const hb = $('[data-hint]'); if (hb && s.k !== 'elim') { hb.click(); controls('main .hintbox .tl', 'hint ' + s.id); } } }
    for (const s of LA_STORIES) { await go('story', s.id); for (const beat of [2, 3]) { $(`[data-beat="${beat}"]`).click(); scrollTo(0, 120); const at = () => $$('.bdots button').findIndex(x => x.classList.contains('on'));
        if (controls('main .th-ctl [data-theory]', 'story ' + s.id, at) !== 1) bad(`story ${s.id}: no Theory control`); controls('main #btxt .tl, main #so .tl', 'story ' + s.id, at); if (at() !== beat) bad(`story ${s.id}: lost its place`); }
      /* the arrow keys turn the pages of the story only while no card covers it */
      $('[data-beat="1"]').click(); $('main .th-ctl [data-theory]').click(); dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); const b = $$('.bdots button').findIndex(x => x.classList.contains('on')); if (b !== (wide ? 2 : 1)) bad(`story ${s.id}: arrow key with a card open went to part ${b + 1}`);
      dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); if (st().open) bad('Escape did not close the card'); }
    await go('play'); if (controls('main .th-ctl [data-theory]', 'playground', () => $('#pgCtl').innerHTML) < 4) bad('playground: no Theory control');
    await go('home'); if (controls('main [data-theory]', 'home') !== 1) bad('home: no way to the cards');
    await go('book'); $('[data-bk="words"]').click(); if (controls('main [data-term]', 'notebook words') !== LA_TERMS.length) bad('notebook: not every word opens a card');
    $('[data-bk="theory"]').click(); if (controls('main [data-theory]', 'notebook cards') !== T.CARDS.length) bad('notebook: not every card is listed');
  }

  if (!part || part === 'cards') {
    await go('book'); $('[data-bk="theory"]').click();
    const back = (at, id, y) => { const b = $('#th [data-thx="back"]'); if (!b) return bad(`${at}: no Back button`); hit(b, at); b.click(); const s = st(); if (s.trail.length !== 1 || s.trail[0] !== id) bad(`${at}: Back led to ${s.trail}`); if (Math.abs(body().scrollTop - y) > 1) bad(`${at}: Back returned to ${body().scrollTop}, the card was at ${y}`); };
    for (const c of T.CARDS) { const id = c.id, row = $(`main [data-theory="${id}"]`); row.scrollIntoView({ block: 'center' }); const y0 = scrollY; row.click(); shown(id, '', 'card ' + id);
      /* the picture: every button, then every handle */
      const look = () => $('#thStage').innerHTML + $('#thRead').innerHTML + $('#thBtns').innerHTML;
      for (let round = 0; round < 3; round++) for (const k of $$('#th .th-b').map(b => b.dataset.thb)) { const b = $(`#th [data-thb="${k}"]`); if (!b) continue; const was = look(); hit(b, 'card ' + id); b.click(); n.buttons++; if (look() === was) bad(`card ${id}: the picture button ${k} did nothing`); }
      const grips = $$('#thStage .grip').length; if (!grips && !c.pic.btns) bad(`card ${id}: nothing to move in the picture`);
      for (let g = 0; g < grips; g++) { const el = $('#thStage'), gr = $$('#thStage .grip')[g]; el.scrollIntoView({ block: 'center' }); const r = gr.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, bx = el.getBoundingClientRect(), dx = x > bx.left + bx.width / 2 ? -1 : 1, dy = y > bx.top + bx.height / 2 ? -1 : 1, was = look(), ev = (t, px, py) => el.dispatchEvent(new PointerEvent(t, { clientX: px, clientY: py, pointerId: 1, pointerType: 'mouse', isPrimary: true, bubbles: true, cancelable: true }));
        const top = document.elementFromPoint(x, y); if (!(top && el.contains(top))) bad(`card ${id}: a handle is covered by ${top && top.className}`); ev('pointerdown', x, y); ev('pointermove', x + dx * bx.width * .22, y + dy * bx.height * .18); ev('pointerup', x + dx * bx.width * .22, y + dy * bx.height * .18); n.drags++; if (look() === was) bad(`card ${id}: dragging handle ${g + 1} changed nothing`); }
      /* every word in the text and every chip opens another card, and Back returns to this one at the same line */
      for (const sel of ['#th .th-card .tl', '#th .th-links [data-theory]']) for (let i = 0; i < $$(sel).length; i++) { const b = $$(sel)[i]; hit(b, 'card ' + id); const y = body().scrollTop, word = b.dataset.term || '', to = word ? T.ofTerm(word).id : b.dataset.theory; b.click(); word ? n.links++ : n.chips++; const s = st(); if (s.trail.length !== 2 || s.trail[0] !== id) bad(`card ${id}: ${name(b)} made the trail ${s.trail}`); shown(to, word, `card ${id} to ${name(b)}`); back(`card ${id} from ${name(b)}`, id, y); }
      /* the list of all cards, and two cards deep */
      const all = $('#th [data-thx="all"]'), ya = body().scrollTop; hit(all, 'card ' + id); all.click(); shown('', '', `card ${id} all cards`); const other = $$('#th .th-row')[(T.CARDS.indexOf(c) + 7) % T.CARDS.length]; hit(other, 'card ' + id); other.click(); if (st().trail.length !== 3) bad(`card ${id}: trail ${st().trail}`); $('#th [data-thx="back"]').click(); shown('', '', `card ${id} back to all cards`); back(`card ${id} from all cards`, id, ya);
      /* where it is played: go there, then the way back returns to this page, this scroll position and this card */
      for (let i = 0; i < $$('#th .th-go').length; i++) { const b = $$('#th .th-go')[i], to = b.dataset.thgo; hit(b, 'card ' + id); const y = body().scrollTop, py = scrollY, h = location.hash; b.click(); await W(45); n.jumps++;
        if (location.hash !== '#' + to) { bad(`card ${id}: ${to} led to ${location.hash}`); continue; } if (st().open !== wide) bad(`card ${id}: after going to ${to} the panel is ${st().open ? 'open' : 'closed'}`); if (wide && !$('#th .th-at em')) bad(`card ${id}: ${to} is not marked as the place you are`);
        const pill = $('.th-pill [data-thret]'); if (!pill || $('.th-pill').hidden) { bad(`card ${id}: no way back from ${to}`); await go('book'); continue; } hit(pill, 'way back'); pill.click(); await W(70);
        if (location.hash !== h || Math.abs(scrollY - py) > 1) bad(`card ${id}: the way back from ${to} led to ${location.hash} at ${scrollY}, it started from ${h} at ${py}`); const s = st(); if (!s.open || s.trail.length !== 1 || s.trail[0] !== id || Math.abs(body().scrollTop - y) > 1) bad(`card ${id}: after the way back the panel shows ${JSON.stringify(s)} at ${body() && body().scrollTop}, it was ${id} at ${y}`); if (!$('.th-pill').hidden) bad('the way back is still shown after it was used'); if (!$('[data-bk="theory"]')) { bad('the notebook is gone'); continue; } if ($('[data-bk="theory"]').getAttribute('aria-pressed') !== 'true') bad(`card ${id}: the notebook came back on another tab`); }
      const x = $('#th [data-thx="close"]'); hit(x, 'card ' + id); x.click(); if (Math.abs(scrollY - y0) > 1) bad(`card ${id}: closed to ${scrollY}, was ${y0}`); }
    /* the way back can be turned down, and it goes away when a round of questions starts */
    $(`main [data-theory="dot"]`).click(); $('#th .th-go').click(); await W(45); const no = $('.th-pill [data-thretx]'); if (!no) bad('no button to stay'); else { hit(no, 'way back'); no.click(); if (!$('.th-pill').hidden) bad('the way back did not go away'); } if (st().open) TH.close();
    await go('book'); $('[data-bk="theory"]').click(); $(`main [data-theory="dot"]`).click(); $('#th .th-go').click(); await W(45); Q.startDrill('vec'); await W(20); if (!$('.th-pill').hidden) bad('the way back stayed during a round'); if (st().open) TH.close(); $('[data-quit]').click(); await W(40);
  }

  if (!part || part === 'quiz') {
    const seen = new Set(), frozenTip = TEXT.ui.thFrozen[lang];
    const round = async id => { Q.startDrill(id); await W(20); for (let k = 0; k < 12; k++) { const qs = Q.quiz().qs, mq = $('.mq'); if (!mq) break; const q = qs.find(x => x.q[lang] === mq.textContent); if (!q) { bad('quiz: question not found'); break; } seen.add(q.k); n.questions++;
        const b = $('.qside .th-ctl [data-theory]'), want = T.KIND[q.k]; if (!b || b.dataset.theory !== want) { bad(`question ${q.k}: Theory control ${b && b.dataset.theory}`); break; } hit(b, 'question ' + q.k); const y = scrollY; b.click(); shown(want, '', 'question ' + q.k);
        /* before the answer: the picture stands still, shows no numbers, and nothing leads away from the round */
        if ($$('#th .grip').length || $$('#th .th-b').length || $('#thRead').innerHTML || $$('#th .th-go').length || !$('#th .th-note') || $('#th .th-tip').textContent !== frozenTip) bad(`question ${q.k}: the card of an open question can still be used to compute`);
        if (mq !== $('.mq') || $$('.opt:disabled').length) bad(`question ${q.k}: the question changed when the card opened`);
        if (!wide) { $('#th [data-thx="close"]').click(); if (scrollY !== y) bad(`question ${q.k}: closed to ${scrollY}, was ${y}`); }
        $(`.opt[data-o="${q.a}"]`).click(); await W(10);
        /* after the answer the picture can be moved again */
        if (!wide) $('.qside .th-ctl [data-theory]').click(); const c = T.get(want); if (!$('#thRead').innerHTML || (!$$('#th .grip').length && !$$('#th .th-b').length)) bad(`question ${q.k}: the picture stays still after the answer`); if ($$('#th .th-go').length) bad(`question ${q.k}: a link leads out of the round`);
        for (let i = 0; i < $$('main .why .tl').length && wide; i++) { const w = $$('main .why .tl')[i]; hit(w, 'why ' + q.k); w.click(); n.words++; shown(T.ofTerm(w.dataset.term).id, w.dataset.term, 'why ' + q.k); }
        TH.close(); const nx = $('[data-next]'); if (!nx) break; hit(nx, 'question ' + q.k); nx.click(); await W(10); }
      if (Q.view() === 'result') { $('#rb').click(); await W(40); } };
    for (const c of Q.CH) await round(c.id); for (let i = 0; i < 6 && seen.size < Object.keys(T.KIND).length; i++) await round('mixed');
    n.kinds = seen.size; for (const k of Object.keys(T.KIND)) if (!seen.has(k)) bad('no question of the kind ' + k + ' came up');
    /* a card stays in step with the language */
    await go('stop', 'v1'); $('main .th-ctl [data-theory]').click(); const was = $('#th .th-h').firstChild.textContent; Q.settings(); $(`[data-set="lang"][data-v="${1 - lang}"]`).click(); if ($('#th .th-h').firstChild.textContent === was) bad('the card did not change language'); $(`[data-set="lang"][data-v="${lang}"]`).click(); $('dialog').close(); if ($('#th .th-h').firstChild.textContent !== was) bad('the card did not change back'); TH.close();
  }
  window.removeEventListener('error', onErr); await go('home');
  return { part: part || 'all', lang: lang ? 'zh' : 'en', width: innerWidth, layout: phone ? 'sheet over the screen' : wide ? 'side panel, page makes room' : 'side panel over the page', n, errs };
};
