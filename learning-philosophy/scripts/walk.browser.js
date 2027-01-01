/* Presses every control on every screen through the real page and checks how the game moves between screens.
   Paste this file into the browser console on the game's page (best with ?seed=3 in the address), then run:  await __walk()
   It returns a report: { errs: [...], clicks, cards, jumps, backs, rounds, browser, sky, stories }. An empty errs list means every rule below held.

   The rules:
   1. An answer button never changes the screen.
   2. A card (thinker, idea, school) opens over the page and closes back onto the same page. A card opened from a card has a Back button.
   3. A jump to a deeper screen (a story, a puzzle, a question's steps, a round) always shows one way back, marked data-back,
      and it leads to the place the jump started from, at the same height on the page.
   4. A deeper screen only reaches a top screen through that way back (two named exceptions: the end of the storybook once every story is read, a finished question).
   5. The browser's own Back button does what the way back on the screen does: one press, one step, same place, same height.
      It closes an open card or the settings first. The browser's Forward button changes nothing.
   9. Running text is never squeezed: a paragraph of some length, on a page or in a card, is at least 140 pixels wide,
      and each switch in the settings sits inside its own row. (A style meant for one screen once reached the text of the cards.)
   10 to 12 are the pages of the storybook, see __walkStories below.
   The walk changes saved progress while it runs and puts the old progress back at the end. Reload the page afterwards. */
window.__walk = async function () {
  const T = window.__TA__, P = T.P, LB = P.LABS, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const KEYS = ['think-again', 'lwg:learning-philosophy'], kept = KEYS.map(k => localStorage.getItem(k));
  const ROOT = ['home', 'gym', 'labs', 'lib', 'me'], PASSING = ['run', 'sprint', 'result'], errs = [], rep = { errs, clicks: 0, cards: 0, jumps: 0, backs: 0, rounds: 0, browser: 0, notes: [] };
  const err = m => { if (errs.length < 60 && !errs.includes(m)) errs.push(m); };
  window.addEventListener('error', e => err('script error: ' + e.message));
  const M = () => T.M; M().sound = 0;
  const place = () => T.view() + ':' + (T.view() === 'lib' ? T.PL.tab : T.arg() == null ? '' : T.arg());
  const top = () => { const p = T.trail[T.trail.length - 1]; return p ? p.view + ':' + (p.arg == null ? '' : p.arg) : null; };
  const name = b => (b.id ? '#' + b.id : '') + '.' + String(b.className.baseVal != null ? b.className.baseVal : b.className).trim().split(/\s+/).join('.') + ' "' + (b.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 28) + '"';
  const CLICK = 'main button, main summary, main .plank', ANSWER = '.opt, [data-opt], [data-tw], [data-g], [data-ask], [data-o], [data-pk], [data-sl], [data-mi], [data-mt], [data-d]';
  const dlg = () => $('dialog');
  const hit = b => (b.click ? b.click() : b.dispatchEvent(new MouseEvent('click', { bubbles: true })));

  /* rule 5: the browser's own Back. Checked first and at a person's pace: browsers ignore history calls that come too fast,
     and the rest of the walk presses thousands of controls in a few seconds. */
  const nap = ms => new Promise(r => setTimeout(r, ms));
  const settle = async () => { for (let i = 0; i < 60; i++) { await nap(40); const h = T.hist(); if (!h.wait && h.pos === h.want) break; } await nap(40); };
  const bback = async () => { history.back(); await nap(80); await settle(); };
  async function browser() { if (!T.hist) { err('the browser Back button is not wired into the game'); return; }
    const lab = LB.LIST[0].id, openLab = () => { T.go('labs'); $(`[data-lab="${lab}"]`).click(); };
    const want = async (what, ok) => { await settle(); const h = T.hist(); if (!ok()) err(`browser Back: ${what}, but the game is at ${place()}`); else if (h.pos !== h.want) err(`browser Back: ${what}: the browser is ${h.pos} steps deep and the game ${h.want}`); else rep.browser++; };
    T.go('home'); await settle(); if (T.hist().pos !== 0) err('browser Back: a top screen is not the first step');
    /* a puzzle, answered, then Back */
    openLab(); await settle(); if (T.hist().pos !== 1) err('browser Back: opening a puzzle did not add one step');
    $('main .opt').click(); await bback(); await want('Back from an answered puzzle should show the puzzle list', () => place() === 'labs:');
    /* a story from the shelf, Back returns to the same height */
    T.go('lib', 'stories'); const all = $('[data-ft=""]'); if (all) all.click(); const st = $$('main [data-st]')[6];
    if (st) { st.scrollIntoView({ block: 'center' }); const y0 = scrollY; st.click(); await settle(); await bback(); await want('Back from a story should show the shelf', () => place() === 'lib:stories'); if (Math.abs(scrollY - y0) > 2) err(`browser Back: the shelf came back at height ${scrollY}, not ${y0}`); }
    /* a card on a card: Back shows the first card, Back again closes it, the page stays */
    openLab(); $('main .opt').click(); const c1 = $$('main [data-t], main [data-i]').find(x => !x.closest('summary'));
    if (c1) { c1.click(); await settle(); const h0 = ($('dialog .shbody h2') || {}).textContent, c2 = $$('dialog .shbody [data-t], dialog .shbody [data-i], dialog .shbody [data-s]').find(x => !x.closest('summary'));
      if (c2) { c2.click(); await settle(); await bback(); await want('Back on a second card should show the first card', () => dlg().open && ($('dialog .shbody h2') || {}).textContent === h0 && place() === 'lab:' + lab); }
      await bback(); await want('Back on a card should close it and keep the page', () => !dlg().open && place() === 'lab:' + lab);
      /* two cards closed with the Close button leave no ghost steps */
      c1.isConnected && c1.click(); const c3 = $$('dialog .shbody [data-t], dialog .shbody [data-i], dialog .shbody [data-s]').find(x => !x.closest('summary')); if (c3) c3.click(); await settle(); $('#shx', dlg()).click();
      await want('Close on a card should keep the page', () => !dlg().open && place() === 'lab:' + lab); }
    await bback(); await want('Back from a puzzle should show the puzzle list', () => place() === 'labs:');
    /* the way back on the screen, then at once a new jump */
    openLab(); await settle(); $('main [data-back]').click(); $(`[data-lab="${lab}"]`).click(); await want('a quick back and forth should stay on the puzzle', () => place() === 'lab:' + lab && T.hist().pos === 1);
    /* the settings */
    $('#set').click(); await settle(); await bback(); await want('Back should close the settings and keep the page', () => !dlg().open && place() === 'lab:' + lab);
    /* Forward changes nothing */
    await bback(); history.forward(); await nap(80); await want('Forward should change nothing', () => place() === 'labs:');
    /* a top-bar jump from a deep screen forgets the steps */
    openLab(); await settle(); T.go('me'); await want('a top screen should be the first step again', () => place() === 'me:' && T.hist().pos === 0);
    /* a round, the sprint, and a result page */
    T.go('gym'); $(`[data-gym="first"]`).click(); await settle(); if (T.view() === 'run') { await bback(); await want('Back in a round should return to practice', () => place() === 'gym:'); }
    T.go('home'); $('[data-play="sprint"]').click(); await settle(); if (T.view() === 'sprint') { await bback(); await want('Back in the sprint should return home', () => place() === 'home:' && T.DR.SP.over); }
    T.go('gym'); $(`[data-gym="first"]`).click(); let g = 0; while (T.view() === 'run' && g++ < 40) { $$('#rc .opt')[0].click(); $('#nx').click(); }
    if (T.view() === 'result') { await settle(); await bback(); await want('Back on a result page should return to practice', () => place() === 'gym:'); }
    T.go('home'); await settle(); }
  await browser();

  /* rule 9 */
  const squeezed = (root, where) => { for (const p of $$('p, li, .gl, summary', root)) { if (p.textContent.trim().length < 40 || !p.getClientRects().length) continue; const r = p.getBoundingClientRect(); if (r.width < 140) { err(`${where}: text squeezed to ${Math.round(r.width)} pixels: "${p.textContent.trim().slice(0, 30)}"`); return; } } };

  /* rule 2: the open card */
  function card(where, what, before) { rep.cards++; const d = dlg(); squeezed(d, where + ', card from ' + what);
    if (place() !== before) err(`${where}: ${what} opened a card and also moved the page to ${place()}`);
    if (!$('#shx', d)) { err(`${where}: the card from ${what} has no Close button`); d.close(); return; }
    const head = () => ($('.shbody h2', d) || {}).textContent, h0 = head(), inner = $$('.shbody [data-t], .shbody [data-i], .shbody [data-s]', d).find(x => !x.closest('summary'));
    if (inner) { inner.click(); rep.clicks++;
      if (!d.open) err(`${where}: a link inside the card from ${what} closed the card`);
      else if (!$('#shb', d)) err(`${where}: a card opened from the card of ${what} has no Back button`);
      else { $('#shb', d).click(); if (head() !== h0) err(`${where}: Back inside the card from ${what} did not return to the first card`); if ($('#shb', d)) err(`${where}: the first card still shows Back`); } }
    if (place() !== before) err(`${where}: links inside a card moved the page to ${place()}`);
    $('#shx', d).click(); if (d.open) err(`${where}: Close did not close the card from ${what}`); if (place() !== before) err(`${where}: closing a card moved the page to ${place()}`); }

  /* rules 1, 3 and 4 for one control */
  function press(where, b) { const before = place(), t0 = top(), deep0 = !ROOT.includes(T.view()), isBack = b.hasAttribute('data-back'), what = name(b), answer = b.matches(ANSWER);
    b.scrollIntoView({ block: 'center' }); const y0 = scrollY; hit(b); rep.clicks++;
    if (dlg().open) { if (answer) err(`${where}: the answer ${what} opened a card`); return card(where, what, before); }
    const after = place(); if (after === before) return;
    rep.jumps++; const v = T.view();
    if (answer) err(`${where}: the answer ${what} moved the screen to ${after}`);
    if (isBack) { const want = t0 || null; if (want && after !== want) err(`${where}: the way back ${what} led to ${after}, not to ${want}`); else rep.backs++; return; }
    if (deep0 && ROOT.includes(v) && !b.matches('#stnall, #r1')) err(`${where}: ${what} left for the top screen ${after} without being the way back`);
    if (ROOT.includes(v)) return;
    const same = before.split(':')[0] === v || PASSING.includes(before.split(':')[0]), want = same ? t0 : before;
    const bk = $('main [data-back]'); if (!bk) return err(`${where}: after ${what} the screen ${after} shows no way back`);
    bk.click(); rep.clicks++; if (dlg().open) dlg().close();
    if (want && place() !== want) return err(`${where}: after ${what} the way back from ${after} led to ${place()}, not to ${want}`);
    rep.backs++; if (!same && Math.abs(scrollY - y0) > 6) err(`${where}: back from ${after} returned to ${want} at height ${Math.round(scrollY)}, it left at ${Math.round(y0)}`); }

  /* every control of one place; set() rebuilds the place the way a reader reaches it */
  function crawl(where, set) { for (let k = 0; k < 400; k++) { try { set(); } catch (e) { return err(`${where}: could not reach the place: ${e.message}`); } if (dlg().open) dlg().close(); if (!k) squeezed($('main'), where); const list = $$(CLICK); if (k >= list.length) return; const b = list[k]; if (b.disabled || b.closest('.noclick')) continue; try { press(where, b); } catch (e) { err(`${where}: ${name(b)} threw ${e.message}`); } } }
  const from = (root, ...steps) => () => { T.go(root); for (const s of steps) s(); };
  const tap = sel => () => { const b = $(sel); if (!b) throw new Error('missing ' + sel); b.click(); };

  /* ---------- top screens ---------- */
  M().labs = {}; M().ask = {}; M().read = {}; M().miss = [];
  for (const r of ['home', 'gym', 'labs', 'me']) crawl(r, from(r));
  for (const tab of T.PL.TABS) crawl('library ' + tab, () => { T.go('home'); T.go('lib', tab); });

  /* ---------- puzzles: before and after taking a stand, from the list and from Me ---------- */
  for (const x of LB.LIST) {
    crawl('puzzle ' + x.id + ' (fresh)', () => { delete M().labs[x.id]; T.go('labs'); tap(`[data-lab="${x.id}"]`)(); });
    crawl('puzzle ' + x.id + ' (answered)', () => { M().labs[x.id] = { o: 0, t: x.twist ? 0 : null }; T.go('labs'); tap(`[data-lab="${x.id}"]`)(); }); }
  M().labs = Object.fromEntries(LB.LIST.map(x => [x.id, { o: 1, t: null }]));
  crawl('me with stands', from('me'));
  crawl('puzzle from Me', from('me', tap('.slog [data-lab]')));
  crawl('labs with stands', from('labs'));

  /* ---------- ask the sages ---------- */
  crawl('ask (fresh)', () => { M().ask = {}; T.go('labs'); tap('#askb')(); });
  crawl('ask (answered)', () => { M().ask = Object.fromEntries(P.ASK.map(a => [a.id, 0])); T.go('home'); tap('[data-play="ask"]')(); });

  /* ---------- stories: unread and read, from the shelf and from home ---------- */
  const some = [...P.STORIES.slice(0, 4), P.STORIES[P.STORIES.length - 1]];
  const shelf = () => { T.go('home'); T.go('lib', 'stories'); tap('[data-ft=""]')(); };
  for (const st of some) {
    crawl('story ' + st.id + ' (unread)', () => { delete M().read[st.id]; shelf(); tap(`[data-st="${st.id}"]`)(); });
    crawl('story ' + st.id + ' (read)', () => { M().read[st.id] = 1; shelf(); tap(`[data-st="${st.id}"]`)(); }); }
  M().read = {}; crawl('story from home', from('home', tap('#cta')));

  /* ---------- the steps of every question ---------- */
  for (const j of LB.JOURNEYS) crawl('question ' + j.id, from('home', tap(`[data-j="${j.id}"]`)));

  /* ---------- rounds: played to the end through the real buttons ---------- */
  function play(where, home) { try { play0(where, home); } catch (e) { err(`${where}: the round broke: ${e.message}`); } }
  function play0(where, home) { const Z = () => T.DR.Z; let guard = 0;
    while (T.view() === 'run' && guard++ < 80) { const q = Z().items[Z().i], rc = $('#rc'), still = w => { if (T.view() !== 'run') err(`${where}: ${w} in a ${q.k} question moved the screen to ${place()}`); };
      const links = () => { for (const b of $$('#rc .fb [data-t], #rc .fb [data-i], #fb [data-t], #fb [data-i], #rc .stand [data-t], #rc .ideas [data-i]').slice(0, 3)) { const before = place(); b.click(); rep.clicks++; if (!dlg().open) err(`${where}: ${name(b)} in the explanation opened nothing`); else card(where, name(b), before); still('a link in the explanation'); } };
      if (q.k === 'stand') { $('.opt', rc).click(); still('an answer'); if (T.view() !== 'run') return; const tw = $('[data-tw]', rc); if (tw) { tw.click(); still('an answer to the twist'); } links(); }
      else if (q.k === 'meet') links();
      else if (q.k === 'order') { while ($('[data-pk]', rc)) $('[data-pk]', rc).click(); $('#chk').click(); still('Check'); }
      else if (q.k === 'match') { for (const [i, id] of q.pairs) { $(`[data-mi="${i}"]`, rc).click(); $(`[data-mt="${id}"]`, rc).click(); } still('a match'); links(); }
      else if (q.k === 'duel') { q.lines.forEach(([id], i) => $(`[data-d="${i}:${Z().i % 2 ? id : q.x}"]`, rc).click()); $('#chk').click(); still('Check'); links(); }
      else { const pick = Z().i % 2 ? q.a : (q.a + 1) % q.opts.length; $$('.opt', rc)[pick].click(); still('an answer'); links(); }
      rep.clicks++; if (T.view() !== 'run') return; const nx = $('#nx'); if (!nx) return err(`${where}: no Next button after a ${q.k} question`); nx.click(); }
    if (T.view() !== 'result') return err(`${where}: the round ended on ${place()}, not on the result page`);
    rep.rounds++; const bk = $('main [data-back]'); if (!bk) return err(`${where}: the result page shows no way back`);
    bk.click(); if (place() !== home) err(`${where}: the way back from the result led to ${place()}, not to ${home}`); else rep.backs++; }
  for (const g of T.GYM) { T.go('gym'); tap(`[data-gym="${g.id}"]`)(); play('practice ' + g.id, 'gym:'); }
  for (const j of LB.JOURNEYS.slice(0, 3)) for (const s of T.STEPS) { T.go('home'); tap(`[data-j="${j.id}"]`)(); tap(`[data-step="${s}"]`)(); play(`question ${j.id} step ${s}`, 'journey:' + j.id); }
  for (const j of LB.JOURNEYS.slice(3)) { T.go('home'); tap(`[data-j="${j.id}"]`)(); tap('[data-step="stand"]')(); play(`question ${j.id} step stand`, 'journey:' + j.id); }
  T.go('home'); tap('[data-play="daily"]')(); play('daily from home', 'home:');
  T.go('gym'); tap('[data-play="daily"]')(); play('daily from practice', 'gym:');
  T.go('home'); T.go('lib', 'pairs'); tap('#ppr')(); play('pairs from the library', 'lib:pairs');
  T.go('home'); T.go('lib', 'logic'); tap('#lgf')(); play('flaws from the library', 'lib:logic');
  if (M().miss.length) { T.go('gym'); tap('#rev')(); play('review deck', 'gym:'); } else rep.notes.push('review deck was empty, not walked');
  /* the result page: every button */
  crawl('result after practice', () => { T.go('gym'); tap('[data-gym="first"]')(); let g = 0; while (T.view() === 'run' && g++ < 40) { $$('#rc .opt')[0].click(); $('#nx').click(); } });
  crawl('result after a step', () => { T.go('home'); tap(`[data-j="${LB.JOURNEYS[0].id}"]`)(); tap('[data-step="meet"]')(); let g = 0; while (T.view() === 'run' && g++ < 40) $('#nx').click(); });

  /* ---------- the sprint: leave it early, from both doors; then let one run out ---------- */
  for (const r of ['home', 'gym']) { T.go(r); tap('[data-play="sprint"]')(); if (T.view() !== 'sprint') err('the sprint did not start from ' + r); const o = $('#spq .opt'); if (o) { o.click(); if (T.view() !== 'sprint') err('a sprint answer moved the screen to ' + place()); } tap('main [data-back]')(); if (place() !== r + ':') err(`leaving the sprint led to ${place()}, not to ${r}`); else rep.backs++; }
  T.go('home'); tap('[data-play="sprint"]')(); T.DR.SP.end = Date.now() - 1; await new Promise(r => { let n = 0; const w = () => (T.view() === 'result' || n++ > 30 ? r() : setTimeout(w, 100)); w(); });
  if (T.view() === 'result') { tap('main [data-back]')(); if (place() !== 'home:') err('the way back after a sprint led to ' + place()); else rep.backs++; } else { rep.notes.push('the end of the sprint was not checked: the page is hidden, so its clock does not run'); T.go('home'); }

  /* ---------- the star map: rules 6 to 8, written out at the end of this file ---------- */
  try { const k = window.__walkSky(); rep.sky = { periods: k.periods, lives: k.lives, frozen: k.frozen, slides: k.slides }; k.errs.forEach(err); } catch (e) { err('star map: the walk broke: ' + e.message); }
  try { const k = await window.__walkStories(); rep.stories = { turned: k.turned, lists: k.lists, keys: k.keys, read: k.read, backs: k.backs }; k.errs.forEach(err); } catch (e) { err('storybook: the walk broke: ' + e.message); }
  T.go('home'); M().sound = 0;
  if (dlg().open) dlg().close();

  /* ---------- settings: open, change, close: the page behind stays ---------- */
  T.go('labs'); tap(`[data-lab="${LB.LIST[0].id}"]`)(); const here = place(); $('#set').click(); if (!dlg().open) err('settings did not open');
  squeezed(dlg(), 'settings'); for (const g of $$('dialog .setrow .seg, dialog .setrow .btn')) { const a = g.getBoundingClientRect(), b = g.closest('.setrow').getBoundingClientRect(), box = dlg().getBoundingClientRect(); if (a.top < b.top - 1 || a.bottom > b.bottom + 1 || a.left < box.left || a.right > box.right + 1 || a.height < 20) err(`settings: the switch "${g.textContent.trim().slice(0, 20)}" is out of its row`); }
  for (const v of ['lang:1', 'lang:0', 'theme:dark', 'theme:']) { const b = $(`dialog [data-set="${v}"]`); if (b) b.click(); if (place() !== here) err(`the setting ${v} moved the page to ${place()}`); }
  $('#shx', dlg()).click(); if (dlg().open || place() !== here) err('closing settings did not return to ' + here); if (!$('main [data-back]')) err('the way back was lost after changing a setting');
  /* the progress code: its own window (dialog.lwgx, from ../shared/transfer.js) opens in place of the settings and closes back onto the page */
  $('#set').click(); const pc = $('#pc', dlg()); if (!pc) err('the settings show no progress code button'); else { pc.click(); const w = $('dialog.lwgx'); if (!w || !w.open) err('the progress code window did not open'); else $('#lwgx-close').click(); if ($('dialog.lwgx') || dlg().open || place() !== here) err('closing the progress code window did not return to ' + here); }

  KEYS.forEach((k, i) => (kept[i] == null ? localStorage.removeItem(k) : localStorage.setItem(k, kept[i])));
  return rep;
};

/* The star map on its own:  __walkSky()  returns { errs, periods, lives, frozen, slides }. It is also part of __walk().
   6. While the chart scrolls, the ruler of years stays on top, the tradition names stay on the left, the ribbon of the band on screen
      stays under the ruler and the reading line stays at the bottom.
   7. Every period in every ribbon is a button a finger can reach, and pressing it changes the chart: the period lights, the people alive
      then stay lit and the rest dim, the reading line names it. Pressing it again puts the chart back.
   8. Every life can be reached by a finger, shows the period it was lived in, and stays lit after its card is closed. */
window.__walkSky = function () {
  const T = window.__TA__, P = T.P, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], errs = [], rep = { errs, periods: 0, lives: 0, frozen: 0, slides: 0 };
  const err = m => { if (errs.length < 40 && !errs.includes(m)) errs.push('star map: ' + m); }, d = $('dialog');
  T.go('home'); T.go('lib', 'time'); const w = $('#tlw'), box = $('#sky'), stat = $('#skstat'); if (!w || !box || !stat) { err('the chart is missing'); return rep; }
  const R = e => e.getBoundingClientRect(), cs = getComputedStyle(w), GUT = parseFloat(cs.getPropertyValue('--gut')), RUL = parseFloat(cs.getPropertyValue('--rul')), RIB = parseFloat(cs.getPropertyValue('--rib')), near = (a, b) => Math.abs(a - b) <= 1.5;
  const now = new Date().getFullYear(), hint = stat.textContent, lit = () => $$('.star.rel', box).map(s => s.dataset.t).sort().join(' ');
  if (w.scrollWidth <= w.clientWidth || w.scrollHeight <= w.clientHeight) err('the chart does not scroll both ways, so nothing is tested');
  w.scrollIntoView({ block: 'center' });
  /* the place inside the scroll box where the chart itself shows: right of the names, under the ruler and ribbon, above the reading line */
  const view = () => { const r = R(w); return { l: r.left + w.clientLeft + GUT + 1, r: r.left + w.clientLeft + w.clientWidth - 1, t: r.top + w.clientTop + RUL + 1, b: R(stat).top - 1 }; };
  /* reward notices pile up in a corner while a walk runs and fade by themselves; they are cleared so that they are not taken for a cover */
  const under = (e, x, y) => { const tz = document.querySelector('#toasts'); if (tz) tz.textContent = ''; const h = document.elementFromPoint(x, y); return !!h && (h === e || e.contains(h)); };
  /* rule 6 */
  for (const [fx, fy] of [[0, 0], [.35, .3], [.7, .65], [1, 1]]) { w.scrollLeft = fx * (w.scrollWidth - w.clientWidth); w.scrollTop = fy * (w.scrollHeight - w.clientHeight); const r = R(w), L = r.left + w.clientLeft, Tp = r.top + w.clientTop, at = `at scroll ${Math.round(w.scrollLeft)}, ${Math.round(w.scrollTop)}`;
    if (!near(R($('.skrul', box)).top, Tp)) err(`the ruler of years left the top ${at}`); if (!near(R($('.skrul .skcorner', box)).left, L)) err(`the corner of the ruler left the left edge ${at}`);
    if (!near(R(stat).bottom, Tp + w.clientHeight) || !near(R(stat).left, L)) err(`the reading line left the bottom ${at}`);
    if (!near(R(stat).width, w.clientWidth)) err(`the reading line is ${Math.round(R(stat).width)} wide, the window onto the chart ${w.clientWidth} ${at}`);
    for (const b of $$('.skband', box)) { const br = R(b), gut = $('.skgut', b), rib = $('.skrib', b), name = $('.skgut b', b); if (br.bottom < Tp + RUL + RIB + 24 || br.top > Tp + w.clientHeight - 40) continue;
      if (!near(R(gut).left, L)) err(`the name of ${b.dataset.band} left the left edge ${at}`);
      if (br.top < Tp + RUL) { if (!near(R(rib).top, Tp + RUL)) err(`the ribbon of ${b.dataset.band} is not under the ruler ${at}`); if (!near(R(name).top, Tp + RUL)) err(`the name of ${b.dataset.band} is not under the ruler ${at}`); }
      /* a period that is partly scrolled away still shows its name inside what is left of it */
      for (const g of $$('.skseg', b)) { const sp = $('span', g); if (!sp) continue; const gr = R(g), sr = R(sp); if (gr.left < L + GUT && gr.right - (L + GUT) > sr.width + 12 && !near(sr.left, L + GUT + 1)) err(`the name of ${g.dataset.per} did not slide into view ${at}`); } }
    rep.frozen++; }
  /* rule 7 */
  for (const g of $$('.skseg', box)) { const b = g.closest('.skband'), id = g.dataset.per, [k, pk] = id.split(':'), q = P.PERIODS[k].find(x => x[0] === pk); if (!q) { err(`${id} is not a real period`); continue; }
    w.scrollTop = Math.max(0, b.offsetTop - RUL); w.scrollLeft = Math.max(0, g.offsetLeft + g.offsetWidth / 2 - GUT - (w.clientWidth - GUT) / 2);
    const v = view(), gr = R(g), x0 = Math.max(gr.left, v.l), x1 = Math.min(gr.right, v.r); if (x1 - x0 < 2 || !under(g, (x0 + x1) / 2, gr.top + gr.height / 2)) err(`a finger cannot reach ${id}`);
    /* scrolled so that its first 40 pixels are gone, a long period still shows its name at the left of what is left */
    const sp = $('span', g); if (sp && g.offsetWidth > sp.offsetWidth + 70 && g.offsetLeft - GUT + 40 < w.scrollWidth - w.clientWidth) { const keep = w.scrollLeft; w.scrollLeft = g.offsetLeft - GUT + 40; if (!near(R(sp).left, R(w).left + w.clientLeft + GUT + 1)) err(`the name of ${id} did not slide to stay in view`); else rep.slides++; w.scrollLeft = keep; }
    if (g.tagName !== 'BUTTON' || !(g.getAttribute('aria-label') || '').includes(q[3][T.M.lang])) err(`${id} is not a named button`);
    const want = P.T.filter(x => x.y[0] < (q[2] == null ? now : q[2]) && (x.y[1] == null ? now : x.y[1]) > q[1]).map(x => x.id).sort().join(' ');
    g.click();
    if (!g.classList.contains('on') || g.getAttribute('aria-pressed') !== 'true' || !box.classList.contains('hot')) err(`pressing ${id} did not light it`);
    if (lit() !== want) err(`pressing ${id} lit [${lit()}], alive then were [${want}]`); if ($('#win').hidden || $('#brk').hidden) err(`pressing ${id} drew no window of years`);
    if (stat.textContent === hint || !stat.textContent.includes(q[3][T.M.lang])) err(`pressing ${id} did not name it in the reading line`); if (!$(`.skcol.on[data-col="${id}"]`, box)) err(`pressing ${id} did not light its column`);
    const names = $$('.lk', stat); if (names.length !== want.split(' ').filter(Boolean).length) err(`${id}: the reading line lists ${names.length} people, ${want.split(' ').filter(Boolean).length} were alive`);
    if (names[0] && rep.periods % 9 === 0) { names[0].click(); if (!d.open) err(`a name in the reading line of ${id} opened no card`); else { $('#shx', d).click(); if (!g.classList.contains('on')) err(`closing a card from the reading line put out ${id}`); } }
    g.click(); if (g.classList.contains('on') || box.classList.contains('hot') || stat.textContent !== hint || !$('#win').hidden) err(`pressing ${id} again did not put the chart back`);
    rep.periods++; }
  /* the clear button */
  const first = $('.skseg', box); first.click(); const x = $('#skx', stat); if (!x) err('a lit period shows no clear button'); else { x.click(); if (box.classList.contains('hot') || $('#skx', stat)) err('the clear button did not clear'); }
  /* rule 8 */
  for (const s of $$('.star', box)) { const id = s.dataset.t, th = P.t(id), b = s.closest('.skband'); w.scrollTop = Math.max(0, b.offsetTop + s.offsetTop - RUL - RIB - 20); w.scrollLeft = Math.max(0, s.offsetLeft - GUT - 20);
    const r = R(s), v = view(); if (r.left < v.l || r.top < v.t + RIB || r.top + 40 > v.b || !under(s, r.left + 17, r.top + 20) || !under(s, r.left + 60, r.top + 10)) err(`a finger cannot reach ${id}`);
    const per = $('.nm em', s), want = P.livedText(th, T.M.lang, now); if (!per || per.textContent.trim() !== want) err(`${id} shows "${per && per.textContent}" as its period, not "${want}"`);
    for (const e of $$('.nm > *', s)) if (e.scrollWidth > e.clientWidth + 1) err(`${id}: "${e.textContent}" is cut short`);
    const line = R($('.ln', s)); if (line.width < 2 || line.right > r.right + 8) err(`${id}: the life line does not fit its place`);
    s.click(); if (!d.open) { err(`pressing ${id} opened no card`); continue; } if (!($('.shbody .yr', d) || {}).textContent.includes(P.livedText(th, T.M.lang, now, true))) err(`the card of ${id} does not name the period`);
    $('#shx', d).click(); if (!s.classList.contains('me') || !box.classList.contains('hot') || !stat.textContent.includes(th.n[T.M.lang])) err(`${id} did not stay lit after its card closed`);
    const mine = P.lived(th, now).main.map(m => th.trad + ':' + m[0]).sort().join(' '), on = $$('.skseg.on', box).map(e => e.dataset.per).sort().join(' '); if (mine !== on) err(`${id}: lit periods [${on}], lived in [${mine}]`);
    rep.lives++; }
  /* no two lives on top of each other, as drawn */
  const boxes = $$('.star', box).map(s => [s.dataset.t, R(s)]); for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const a = boxes[i][1], b = boxes[j][1]; if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) err(`${boxes[i][0]} is drawn on top of ${boxes[j][0]}`); }
  /* bare sky clears, and coming back from another screen starts clean */
  box.dispatchEvent(new MouseEvent('click', { bubbles: true })); if (box.classList.contains('hot')) err('a press on bare sky did not clear the highlight');
  $('.skseg', box).click(); T.go('home'); T.go('lib', 'time'); if ($('#sky').classList.contains('hot')) err('a highlight was still on after leaving and coming back');
  if (rep.periods < 50 || rep.lives !== P.T.length || rep.slides < 10) err(`walked ${rep.periods} periods, ${rep.lives} lives and ${rep.slides} sliding names`);
  return rep;
};

/* Turning the pages of the storybook:  await __walkStories()  returns { errs, turned, lists, keys, read, backs }. It is also part of __walk().
   10. Every story page ends with a way on: a large control naming the next story, which a finger can reach. Pressing it opens that story
       at the top of the page. A quieter control leads to the story before, and two small arrows at the top do the same.
       Started from the home page, the pages run through every story in the order the home page reads them. The right and left arrow keys
       turn the page too, except while a card is open or another key is held.
   11. The last story still has a way on: a story not read yet, or the list of stories once all are read. It is never a missing or dead control.
   12. Turning pages never adds to the way back: after any number of turns it leads to the place the first story was opened from.
       Opened from the Library's list with a tradition chosen, the pages stay in that tradition and say so; the way back returns to that list
       with the tradition still chosen. A story opened by turning the page is recorded as read the same way as any other.
   13. Each story says which of the person's stories it is. Before the story comes the person in short: place, age and years always show,
       and the lines on their life are open on their first story and folded on a later one. The person's philosophy is on the page of their
       last story alone; an earlier story ends with a line that names the story it comes after.
   (For a long time the page's bottom line was written into the first footer on the page, which wiped these controls out. The walk now looks for them.) */
window.__walkStories = async function () {
  const T = window.__TA__, P = T.P, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const errs = [], rep = { errs, turned: 0, lists: 0, keys: 0, read: 0, backs: 0 }, err = m => { if (errs.length < 40 && !errs.includes(m)) errs.push(m); };
  const wait = ms => new Promise(r => setTimeout(r, ms)), M = T.M, snap = JSON.stringify(M), KEYS = ['think-again', 'lwg:learning-philosophy'], kept = KEYS.map(k => localStorage.getItem(k));
  const S = P.STORIES, N = S.length, lang = M.lang, all = () => Object.fromEntries(S.map(x => [x.id, 1]));
  /* what a finger would hit in the middle of a control, once it is scrolled into view (fading reward notices are cleared first) */
  const reach = e => { const tz = $('#toasts'); if (tz) tz.textContent = ''; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return r.width >= 30 && r.height >= 30 && !!h && (h === e || e.contains(h)); };
  /* a key pressed with nothing in particular chosen arrives at the body of the page */
  const key = (k, o = {}) => document.body.dispatchEvent(new KeyboardEvent('keydown', Object.assign({ key: k, bubbles: true, cancelable: true }, o)));
  const here = () => T.view() + ':' + T.arg();
  /* one story page, looked at: list is the list it is read in, k its place there */
  function look(list, k, where) { const id = list[k].id, w = `${where}, story ${k + 1} (${id})`;
    if (here() !== 'story:' + id) { err(`${w}: the page shown is ${here()}`); return false; }
    if (!$('#app > footer p') || $('#app > footer .stn')) err(w + ': the bottom line of the page is not in its own place');
    /* rule 13 */
    const own = P.storiesOf(list[k].by), ko = own.indexOf(list[k]), about = $('main details.stb'), phil = $$('main .stphil'), late = $('main .stblater'), kick = ($('.pghead .kick') || {}).textContent || '';
    if (!kick.includes(String(ko + 1)) || !kick.includes(String(own.length))) err(`${w}: the page does not say it is story ${ko + 1} of ${own.length} about the person: "${kick}"`);
    if (!about) err(w + ': nothing about the person before the story'); else { const x = P.t(list[k].by), line = $('summary', about).textContent;
      if (!line.includes(x.home[lang]) || !line.includes(P.years(x, lang)) || !line.includes(P.livedText(x, lang, undefined, true))) err(w + ': place, age or years of the person are missing');
      if (about.open !== (ko === 0)) err(`${w}: the lines on the life of the person are ${about.open ? 'open' : 'folded'}`);
      if (!$('.stbl', about).textContent.includes(x.life[lang].slice(0, 20))) err(w + ': the life in short is missing');
      if (about.compareDocumentPosition($('main .sttext')) & Node.DOCUMENT_POSITION_PRECEDING) err(w + ': the person in short comes after the story'); }
    if (ko === own.length - 1) { if (phil.length !== 1 || late) err(w + ': the last story of the person does not carry the philosophy once'); }
    else if (phil.length || !late || !late.textContent.includes(own[ko + 1].t[lang])) err(w + ': an earlier story shows the philosophy, or does not say which story it comes after');
    const big = $('.pgfoot .stn .stnnext'); if (!big) { err(w + ': no way on at the end of the story'); return false; }
    if (!reach(big)) err(w + ': a finger cannot reach the way on');
    const nx = list[k + 1], pv = list[k - 1], no = $('#stno').textContent;
    if (!no.includes(String(k + 1)) || !no.includes(String(list.length))) err(`${w}: the count reads "${no}"`);
    if (nx) { if (big.dataset.st !== nx.id) err(`${w}: the way on leads to ${big.dataset.st}, not to ${nx.id}`); if (!big.textContent.includes(nx.t[lang]) || !$('.seal', big) || $('small', big).textContent.trim().length < 3) err(w + ': the way on does not name the next story and its thinker'); }
    const quiet = $('.stnprev'); if (pv) { if (!quiet || quiet.dataset.st !== pv.id || !quiet.textContent.includes(pv.t[lang])) err(w + ': the control for the story before is missing or wrong'); else if (!reach(quiet)) err(w + ': a finger cannot reach the control for the story before'); } else if (quiet) err(w + ': the first story shows a control for a story before it');
    const steps = $$('button.stnstep'), wantSteps = [pv, nx].filter(Boolean).map(x => x.id); if (steps.map(b => b.dataset.st).join() !== wantSteps.join()) err(`${w}: the arrows at the top lead to "${steps.map(b => b.dataset.st)}"`); for (const b of steps) if (!reach(b) || !b.getAttribute('aria-label')) err(w + ': an arrow at the top cannot be reached or has no name');
    return true; }
  const turned = (w, want) => { rep.turned++; if (here() !== 'story:' + want) { err(`${w}: turning the page led to ${here()}, not to ${want}`); T.go('story', want); } else if (scrollY > 2) err(`${w}: the next story did not open at its top (${Math.round(scrollY)} px down)`); };

  try {
    /* rule 10: from the home page through every story */
    M.read = {}; M.sound = 0; T.go('home'); const cta = $('#cta'); if (!cta) err('home shows no start button'); else cta.click();
    if (here() !== 'story:' + S[0].id) { err('the start button of the home page did not open the first story'); T.go('home'); T.go('story', S[0].id); }
    for (let k = 0; k < N; k++) { const w = 'from home'; if (!look(S, k, w)) break;
      if (T.trail.length !== 1 || T.trail[0].view !== 'home') err(`${w}, story ${k + 1}: the way back remembers ${T.trail.map(p => p.view)}`);
      if (T.scope()) err(w + ': a story opened from home follows the list ' + T.scope());
      if (k < 3) { $('.stphil, .stblater').scrollIntoView(); for (let i = 0; i < 60 && !M.read[S[k].id]; i++) await wait(50); if (M.read[S[k].id]) rep.read++; else err(`${w}, story ${k + 1}: reaching the philosophy did not record the story as read`); }
      if (k === 4 && $('.stnprev')) { $('.stnprev').click(); turned(w + ', one back', S[3].id); $('.stnnext').click(); turned(w + ', forward again', S[4].id);
        key('ArrowLeft'); turned(w + ', left arrow key', S[3].id); key('ArrowRight', { altKey: true }); if (here() !== 'story:' + S[3].id) err('the arrow key turned the page while Alt was held'); key('ArrowRight'); turned(w + ', right arrow key', S[4].id); rep.keys += 2;
        const who = $('.pghead [data-t]'); who.click(); if (!$('dialog').open) err('the thinker of the story did not open as a card'); else { key('ArrowRight'); if (here() !== 'story:' + S[4].id) err('the arrow key turned the page behind an open card'); $('dialog').close(); } }
      if (k === N - 1) break;
      const on = k % 7 === 6 ? $$('button.stnstep').pop() : $('.stnnext'); if (!on) { err(`${w}, story ${k + 1}: the way on is gone from the page`); break; }
      if (k % 10 === 9) { key('ArrowRight'); rep.keys++; } else on.click();
      turned(`${w}, after story ${k + 1}`, S[k + 1].id); }
    /* rule 11: the last story */
    const last = S[N - 1].id, gap = S[40];
    if (here() === 'story:' + last) {
      M.read = all(); delete M.read[gap.id]; T.go('story', last); let big = $('.stnnext');
      if (!big || big.dataset.st !== gap.id || !big.textContent.includes(gap.t[lang]) || !reach(big)) err('the last story does not lead on to the story that is still unread'); else { big.click(); turned('from the last story to the unread one', gap.id); T.go('story', last); }
      M.read = all(); T.go('story', last); big = $('.stnnext');
      if (!big || big.id !== 'stnall' || big.dataset.st != null || !reach(big)) err('with every story read, the last story shows no way to the list');
      key('ArrowRight'); if (here() !== 'story:' + last) err('the right arrow key left the last story');
      /* rule 12: after 113 turns the way back still leads home */
      const bk = $('main [data-back]'); if (!bk) err('the last story shows no way back'); else { bk.click(); if (T.view() !== 'home' || T.trail.length) err('after all the turns the way back led to ' + here()); else rep.backs++; }
      T.go('story', last); if ($('#stnall')) { $('#stnall').click(); if (T.view() !== 'lib' || T.PL.tab !== 'stories' || T.trail.length) err('the end of the storybook did not open the list of stories'); } }

    /* rule 12: opened from the Library with a tradition chosen */
    for (const trad of Object.keys(P.TRADS)) { const list = P.storyList(trad), w = 'from the list of ' + trad; if (list.length < 2) continue;
      M.read = {}; T.go('home'); T.go('lib', 'stories'); const chip = $(`[data-ft="${trad}"]`); if (!chip) { err(w + ': the Library has no such filter'); continue; } chip.click();
      const cardB = $(`#libbody .stcard[data-st="${list[1].id}"]`); if (!cardB) { err(w + ': the second story is not in the list'); continue; } cardB.scrollIntoView({ block: 'center' }); cardB.click();
      if (T.scope() !== trad) err(w + ': the story does not follow that list'); if (!$('#stno').textContent.includes(P.TRADS[trad].n[lang])) err(w + ': the count does not name the list');
      if (!look(list, 1, w) || !$('.stnprev')) { T.go('home'); continue; } $('.stnprev').click(); turned(w + ', one back', list[0].id);
      for (let k = 0; k < list.length; k++) { if (!look(list, k, w)) break; if (P.t(list[k].by).trad !== trad) err(w + ': the pages left the tradition'); if (!$('.stnnext')) break; if (T.trail.length !== 1 || T.trail[0].view !== 'lib') err(w + ': the way back remembers ' + T.trail.map(p => p.view)); if (k === list.length - 1) break; $('.stnnext').click(); turned(`${w}, after story ${k + 1}`, list[k + 1].id); }
      /* at the end of a list with nothing read, the way on is the first unread story of that list */
      const end = $('.stnnext'), first = list.find(x => x.id !== T.arg() && !M.read[x.id]); if (first && (!end || end.dataset.st !== first.id)) err(w + ': the end of the list does not lead to its first unread story');
      const bk = $('main [data-back]'); if (!bk) err(w + ': no way back'); else { bk.click(); const on = $('#libbody .chip.on'); if (T.view() !== 'lib' || T.PL.tab !== 'stories' || !on || on.dataset.ft !== trad) err(w + ': the way back did not return to that list'); else rep.backs++; }
      rep.lists++; }
    /* with the filter taken off, and from the home page, the pages run through every story again */
    T.go('lib', 'stories'); const off = $('[data-ft=""]'); if (off) off.click(); const any = $('#libbody .stcard[data-st]'); if (any) { any.click(); if (T.scope() || !$('#stno').textContent.includes(String(N))) err('with no tradition chosen the story still follows a shorter list'); }
    T.go('lib', 'stories'); $(`[data-ft="${Object.keys(P.TRADS)[0]}"]`).click(); T.go('home'); const hc = $('main .stcard[data-st]'); if (hc) { hc.click(); if (T.scope()) err('a story opened from home follows the list last chosen in the Library'); }
    T.go('lib', 'stories'); if ($('[data-ft=""]')) $('[data-ft=""]').click();
  } finally { const o = JSON.parse(snap); for (const k of Object.keys(M)) delete M[k]; Object.assign(M, o); KEYS.forEach((k, i) => (kept[i] == null ? localStorage.removeItem(k) : localStorage.setItem(k, kept[i]))); T.go('home'); }
  if (rep.turned < N || rep.lists < 4 || rep.read < 3) err(`turned ${rep.turned} pages in ${rep.lists} lists, ${rep.read} recorded as read`);
  return rep;
};
