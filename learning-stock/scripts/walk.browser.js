/* Presses every control on every screen through the real page, and checks the rules below on the way.
   Paste this file into the browser console on the game's page (best with ?fast in the address), then run:  await __walk()
   It returns a report: { errs: [...], clicks, still, questions, lessons, links }. An empty errs list means every rule held.
   The walk puts the saved progress back when it ends (in the page and in localStorage), and reaches no outside address.

   The rules:
   1. No script error and no console error on any press.
   2. What a question shows. On every question screen, before the answer, the chart shows every series the answer depends on:
      the panes and averages of Q.sight for quick calls, the stop game and the shape hunt, the panes of STORY.SEE for a case,
      the tools of the round on the desk (on a narrow screen through the pane switch). After the answer the same panes stay,
      and the explanation names no tool that was not on the chart when the question was asked.
   3. Lessons. Every lesson has all its parts, a worked and a failed real example, and a "Test yourself" button that starts a test.
      Reaching the test section marks the lesson read. An unread lesson is the first button of its test's card, with a way to skip it.
   4. A wrong answer links to the part of the lesson that explains it, and the lesson's return button leads back to the same
      question or result, with the answer still shown.
   5. A lesson opened from a question never uses the stock of that question in its examples.
   6. The top left. Every bar starts with the game's mark and name. Away from the game's home page (Explore, the screen it opens on)
      it is a button that lands on the home page; on the home page it is not a button. No bar holds a link to all games.
      The home page, and only it, ends its content with one "More games" link (class hub) to ../index.html: two lines of words,
      at least 48 pixels tall, nearly as wide as the page, and clear of the bottom tab bar at the end of the page.

   Not pressed, by name: #ry (erases all progress) and #pc (the progress code of shared/transfer.js, which has its own page).
   `still` lists presses after which nothing on the page changed. It is a list to read, not a failure: a selected tab or an
   answer button of a finished question changes nothing by design. */
(() => {
const sleep = ms => new Promise(r => setTimeout(r, ms)), $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
const KW = { macd: /\bMACD\b|\bDIF\b|\bDEA\b/, rsi: /\bRSI\b/, flow: /large orders?|large-order|大单/i, vol: /\bvolume\b|成交量|放量|缩量/i, atr: /ATR/i };
window.__walk = async function (opt = {}) {
  const X = window.__TP__, Q = QUEST, C = STORY, T = TP, M = X.M, A = X.A, CS = X.CS, LS = X.LS, S = DATA.market.stocks;
  const errs = [], rep = { errs, clicks: 0, still: [], questions: 0, lessons: 0, links: 0, narrow: innerWidth <= 860, lang: M.lang ? 'zh' : 'en' };
  const bad = (...a) => { const m = a.join(' '); if (!errs.includes(m)) errs.push(m); };
  const keep = { tp: localStorage.getItem('turning-point'), hub: localStorage.getItem('lwg:learning-stock'), M: JSON.stringify(M) };
  const put = () => { for (const k of Object.keys(M)) delete M[k]; Object.assign(M, JSON.parse(keep.M)); };
  const real = { confirm: window.confirm, prompt: window.prompt, alert: window.alert, fetch: window.fetch, open: window.open, cerr: console.error };
  const onErr = e => bad('script error:', e.message || String(e.reason && e.reason.message || e.reason));
  addEventListener('error', onErr); addEventListener('unhandledrejection', onErr);
  window.confirm = () => false; window.prompt = () => null; window.alert = () => {}; window.open = () => null; window.fetch = () => Promise.reject(new Error('walk: no network'));
  console.error = (...a) => { const m = a.map(String).join(' '); if (!/walk: no network/.test(m)) bad('console error:', m.slice(0, 200)); };
  const shut = () => { const d = $('dialog'); if (d.open) d.close(); };
  const press = b => { rep.clicks++; b.click(); };
  const named = (txt, strip) => { const t = strip ? txt.replace(/\d+(\.\d+)?\s*(倍|个)?\s*ATR/g, '') : txt; return Object.keys(KW).filter(k => KW[k].test(t)); };
  const shown = v => [...Q.shown(v)], sub = (need, have, what) => { for (const k of need) if (!have.includes(k)) bad(what + ': needs', k, 'but the chart shows', have.join(',') || 'nothing'); };

  try {
  /* ---------- 1. every control on every top screen ---------- */
  const SKIP = '#ry,#pc', lang0 = M.lang, sig = () => `${X.view}|${$('main').innerHTML.length}|${$('header').innerHTML.length}|${$('dialog').open}|${$('dialog').innerHTML.length}|${document.documentElement.className}|${document.body.className}|${scrollY}|${$$('[aria-pressed=true],[aria-expanded=true],details[open]').length}|${document.activeElement && document.activeElement.id}`;
  const ctl = () => $$('#app button, #app summary, #app [role=button], dialog[open] button').filter(b => b.offsetParent && !b.disabled && !b.matches(SKIP));
  const reset = v => { put(); shut(); X.go(v); };
  if (!opt.skipPress) for (const v of ['map', 'hunt', 'class', 'bench', 'atlas', 'words', 'me', 'method', 'lab', 'live', 'etf']) {
    reset(v); const n = Math.min(ctl().length, opt.cap || 140);
    for (let i = 0; i < n; i++) { reset(v); const b = ctl()[i]; if (!b) break; const name = `${v}: ${(b.id ? '#' + b.id + ' ' : '') + (b.innerText || b.getAttribute('aria-label') || '').trim().slice(0, 30).replace(/\s+/g, ' ')}`, s0 = sig(); press(b); await sleep(0); if (sig() === s0 && b.getAttribute('aria-pressed') !== 'true') rep.still.push(name);
      /* one level into a dialog the press opened */
      if ($('dialog').open) { const m = Math.min(ctl().filter(x => x.closest('dialog')).length, 12); for (let j = 0; j < m; j++) { reset(v); const b2 = ctl()[i]; if (!b2) break; b2.click(); await sleep(0); const c2 = ctl().filter(x => x.closest('dialog'))[j]; if (!c2) break; press(c2); await sleep(0); } } } }
  /* 6. the top left */
  for (const v of ['map', 'hunt', 'class', 'bench', 'atlas', 'words', 'me', 'method', 'lab', 'live', 'etf']) { reset(v); const f = $('header').firstElementChild, hubs = $$('.hub'), name = f && $('.bn', f);
    if ($('header .hub') || $$('header a').some(a => /index\.html/.test(a.getAttribute('href') || ''))) bad(v + ': the bar holds a link to all games');
    if (!f || !f.matches('.brand') || !name || name.getBoundingClientRect().width < 20) bad(v + ': the bar does not start with the game mark and name');
    if (v === 'map') { if (f && f.matches('button, a')) bad('home page: the game mark is a button that goes nowhere');
      const m = hubs[0]; if (hubs.length !== 1 || !m.matches('main a') || !/^\.\.\/index\.html\?lang=(en|zh)$/.test(m.getAttribute('href'))) { bad('home page: its content does not hold exactly one More games link to ../index.html'); continue; }
      if (m.compareDocumentPosition($$('main button, main a').pop()) & Node.DOCUMENT_POSITION_FOLLOWING) bad('home page: More games is not the last control of the content');
      if (!$('b', m) || !$('small', m) || !$('b', m).innerText.trim() || !$('small', m).innerText.trim()) bad('home page: More games does not show its two lines');
      scrollTo(0, document.documentElement.scrollHeight); /* the end of the page, where a reader meets it */ await sleep(0); const r = m.getBoundingClientRect(), tb = $('.tabs'), top = tb && getComputedStyle(tb).position === 'fixed' ? tb.getBoundingClientRect().top : innerHeight;
      if (r.height < 48) bad('home page: More games is under 48 pixels tall'); if (r.width < Math.min(innerWidth, 1200) * .8) bad('home page: More games is not full width'); if (r.bottom > top + 1 || r.top < 0) bad('home page: More games is hidden behind the tab bar'); scrollTo(0, 0); }
    else { if (hubs.length) bad(v + ': More games shows away from the home page'); if (f && (!f.matches('button.brand') || !f.getAttribute('aria-label'))) bad(v + ': the top left is not a way to the game home page'); else if (f) { press(f); await sleep(0); if (X.view !== 'map') bad(v + ': the top left went to', X.view, 'not to the home page'); } } }
  reset('map');

  /* ---------- 2. what each question shows ---------- */
  const lessonTrip = async (where, same) => { /* 4 and 5: a lesson button on a test screen goes to the lesson and comes back to the same place */
    const b = $$('main [data-lesson]').filter(x => x.offsetParent).pop(); if (!b) return bad(where + ': no lesson button'); const v0 = X.view, key = same(), skip = b.dataset.anchor; press(b); await sleep(0);
    if (X.view !== 'class') return bad(where + ': the lesson button did not open a lesson'); rep.links++;
    if (skip && !document.getElementById('ls-' + skip)) bad(where + ': the lesson has no part', skip);
    const from = LS.V.from, l = LS.by(LS.V.sel); if (from && from.skip) for (const n of [0, 1]) { const e = $(`[data-ex="${n}"]`); if (e) { press(e); if (LS.V.shown && LS.V.shown.s === S[from.skip]) bad(where + ': the lesson example uses the stock of the question'); } }
    const back = $('#lsb'); if (!back) return bad(where + ': the lesson has no return button'); press(back); await sleep(0);
    if (X.view !== v0) bad(where + ': return went to', X.view, 'not', v0); else if (same() !== key) bad(where + ': return did not come back to the same place'); void l; };
  /* cases */
  for (const x of C.LIST) { reset('map'); CS.open(x.id); const K = CS.K, what = 'case ' + x.id, need = C.panes(x, K.s), v0 = K.ch.v, have0 = shown(v0); rep.questions++;
    sub(need, v0.panes, what + ' question'); if (C.TF[x.id] && !$('#tf button')) bad(what + ': the text speaks of weeks but there is no timeframe switch');
    sub(named($('#qa').innerText, 1).filter(k => k !== 'atr' || need.includes('atr')), have0, what + ' question text');
    await lessonTrip(what + ' question', () => `${CS.K && CS.K.x.id}|${CS.K && CS.K.step}|${$$('#qa [data-o]').length}`);
    const wrong = x.o.findIndex((o, j) => j !== x.ans); CS.guess(wrong); await sleep(0);
    sub(need, K.ch.v.panes, what + ' after the answer'); if (K.ch.v.cursor !== K.i) bad(what + ': after the answer the pane values are not those of the question day'); sub(named($('#qa').innerText, 1).filter(k => k !== 'atr' || need.includes('atr')), have0, what + ' explanation');
    if (!$('#qa [data-anchor]')) bad(what + ': a wrong answer has no link to the lesson'); else await lessonTrip(what + ' wrong answer', () => `${CS.K.x.id}|${CS.K.step}|${CS.K.guess}|${CS.K.ext === CS.K.end - CS.K.i}`);
    for (let st = 2; st <= K.max + 1 && st < 5; st++) { const nb = $('#qa .btn.pri'); if (!nb) break; press(nb); await sleep(0); if (X.view !== 'case') break; sub(named($('#qa').innerText, 1).filter(k => k !== 'atr' || need.includes('atr')), have0, `${what} step ${CS.K.step}`); } }
  /* quick calls: every topic, eight questions each */
  const snaps = Q.LV.filter(l => l.kind === 'snap');
  for (const l of snaps) { reset('map'); A.snap(l.topic, l.id); const what = 'quick call ' + l.topic;
    for (let n = 0; n < 8 && X.view === 'snap' && A.Z.n < 8; n++) { const Z = A.Z, q = Z.qs[Z.n], v0 = Z.ch.v, have0 = shown(v0), g = Q.sight('snap', q); rep.questions++;
      sub(g.panes, v0.panes, what + ' question'); if (l.topic !== 'candle') sub(Q.reads(l.topic, S[q.k], q.i), have0, what + ' marking rule');
      if (v0.b > (l.topic === 'stage' ? 1e9 : q.i)) bad(what + ': the chart shows days after the question');
      sub(named($('#qa').innerText), have0, what + ' question text');
      const pick = n % 2 ? q.a : q.opts.find(o => o !== q.a), b = $$('#qa [data-o]').find(e => e.dataset.o === pick); press(b); await sleep(0);
      sub(g.panes, Z.ch.v.panes, what + ' after the answer'); sub(named($('#qa').innerText), have0, what + ' explanation');
      if (l.topic !== 'stage' && Z.ch.v.cursor !== q.i) bad(what + ': after the answer the pane values are not those of the question day');
      if (pick !== q.a) { if (!$('#qa [data-anchor]')) bad(what + ': a wrong answer has no link to the lesson'); else if (n < 4) await lessonTrip(what + ' wrong answer', () => `${A.Z.n}|${A.Z.pick}|${$$('#qa [data-o][disabled]').length}`); }
      press($('#nq')); await sleep(0); }
    if (X.view === 'snap' && $$('main [data-lesson]').length) await lessonTrip(what + ' result', () => `${A.Z.n}|${$$('main [data-lesson]').length}|${!!$('.resin')}`); else bad(what + ': the result has no link back to the lesson'); }
  /* the stop game */
  { reset('map'); A.stops('stop'); for (let n = 0; n < 6 && X.view === 'stop' && A.Y.n < 6; n++) { const Y = A.Y, v0 = Y.ch.v, have0 = shown(v0); rep.questions++;
      sub(['atr'], v0.panes, 'stop game question'); sub(named($('#qa').innerText), have0, 'stop game question text');
      if (n === 0) await lessonTrip('stop game question', () => `${A.Y.n}|${A.Y.done}|${!!$('#sg')}`);
      if (n % 2) for (let k = 0; k < 30; k++) $('#sp').click(); else for (let k = 0; k < 8; k++) $('#sm').click(); press($('#sg')); await sleep(0);
      sub(['atr'], Y.ch.v.panes, 'stop game after the answer'); sub(named($('#qa').innerText), have0, 'stop game explanation');
      if (!Y.done && n < 3) await lessonTrip('stop game wrong answer', () => `${A.Y.n}|${A.Y.done}|${!!$('#nq')}`);
      press($('#nq')); await sleep(0); }
    if ($$('main [data-lesson]').length) await lessonTrip('stop game result', () => `${A.Y.n}|${!!$('.resin')}`); else bad('stop game: the result has no link back to the lesson'); }
  /* the shape hunt: the averages a shape is defined by are on the chart */
  for (const l of Q.LV.filter(l => l.kind === 'hunt')) { reset('map'); A.play(l.id); const H = X.H, v0 = H.ch.v, have0 = shown(v0); rep.questions++;
    sub(['vol', 'atr'], v0.panes, 'hunt ' + l.id); sub(Q.maFor(H.id).map(m => m[0]), have0, 'hunt ' + l.id + ' averages'); await lessonTrip('hunt ' + l.id, () => `${X.H.n}|${X.H.stage}|${X.H.id}`); }
  /* the desk: every tool of the round can be seen */
  for (const l of Q.LV.filter(l => ['guide', 'desk', 'free', 'three'].includes(l.kind))) { reset('map'); A.play(l.id); shut(); const st = $('#st'); if (st && st.offsetParent) st.click(); const G = X.G; if (!G || X.view !== 'desk') { bad('desk ' + l.id + ': did not start'); continue; } rep.questions++;
    const seen = new Set(G.ch.v.panes), pn = $('#pn'); if (pn && pn.offsetParent) for (let k = 0; k < 6; k++) { press($('#pn')); for (const p of X.G.ch.v.panes) seen.add(p); }
    sub(G.cfg.tools.filter(k => k !== 'atr'), [...seen], 'desk ' + l.id); const gt = $('[data-tab=goal]'); if (gt) press(gt); /* the lesson of a round is in its Goals tab */ await lessonTrip('desk ' + l.id, () => `${X.G.key}|${X.G.r.i}`); }

  /* ---------- 3. lessons ---------- */
  for (const l of LESSONS.LIST) { put(); M.read = {}; shut(); LS.open(l.id, null); await sleep(0); const what = 'lesson ' + l.id; rep.lessons++;
    for (const p of TEACH.PARTS) { const e = document.getElementById('ls-' + p); if (!e) bad(what + ': part missing:', p); else if ((e.innerText || '').trim().length < 12 && p !== 'how' && p !== 'real' && p !== 'rules') bad(what + ': part empty:', p); }
    if ($$('.lss .lst').length < 2) bad(what + ': fewer than two steps'); if ($$('#ls-rules + .lsug .lsu').length < 1) bad(what + ': no marking rules');
    for (const n of [0, 1]) { press($(`[data-ex="${n}"]`)); if (!$('#lsc .lsr')) bad(what + ': no ' + (n ? 'failed' : 'worked') + ' example'); else if (l.id !== 'lab' && !LS.V.shown) bad(what + ': example has no chart'); }
    for (const b of $$('[data-ex]').slice(2)) { press(b); if (($('#lsc').innerText || '').trim().length < 12) bad(what + ': empty example: ' + b.innerText); }
    press($('#lsn')); for (const b of $$('[data-jump]')) press(b);
    /* an unread lesson comes first on the card of its test */
    X.go('map'); A.card(l.for[0]); if (!$('dialog #ll.pri') || !$('dialog #lg')) bad(what + ': the card of its test does not offer the lesson first with a way to skip'); else { press($('dialog #ll')); await sleep(0); if (X.view !== 'class' || LS.V.sel !== l.id) bad(what + ': "Lesson first" did not open it'); const bk = $('#lsb'); if (!bk) bad(what + ': no way back to the card'); else { press(bk); await sleep(0); if (!$('dialog').open) bad(what + ': the return did not reopen the card'); } }
    shut(); LS.open(l.id, null); await sleep(0); const go = $('#lsgo'); if (!go) { bad(what + ': no Test yourself button'); continue; } press(go); await sleep(0);
    if (X.view === 'class' && !$('dialog').open) bad(what + ': Test yourself did not start a test'); if (!M.read[l.id]) bad(what + ': starting its test did not mark it read'); }
  /* a case offers its lesson first, and can skip it */
  for (const x of C.LIST) { put(); M.read = {}; M.cs = {}; shut(); X.go('map'); CS.start(x.id); if (!$('dialog #cl1') || !$('dialog #cl2')) { bad('case ' + x.id + ': no lesson-first choice'); continue; } press($('dialog #cl2')); await sleep(0); if (X.view !== 'case') bad('case ' + x.id + ': skipping the lesson did not open the case'); }
  /* progress still reaches 100 percent with the lessons counted */
  { put(); const r = JSON.parse(localStorage.getItem('lwg:learning-stock') || 'null'); if (!r || !r.parts || r.parts.length !== 4 || r.parts[3][2] !== LESSONS.LIST.length) bad('shared record: lessons are not its fourth part'); }
  } catch (e) { bad('the walk stopped:', e && e.stack ? e.stack.split('\n').slice(0, 3).join(' / ') : String(e)); }
  finally { put(); shut(); X.go('map'); await sleep(0);
    keep.tp == null ? localStorage.removeItem('turning-point') : localStorage.setItem('turning-point', keep.tp); keep.hub == null ? localStorage.removeItem('lwg:learning-stock') : localStorage.setItem('lwg:learning-stock', keep.hub);
    Object.assign(window, { confirm: real.confirm, prompt: real.prompt, alert: real.alert, fetch: real.fetch, open: real.open }); console.error = real.cerr; removeEventListener('error', onErr); removeEventListener('unhandledrejection', onErr); }
  return rep; };
})();
