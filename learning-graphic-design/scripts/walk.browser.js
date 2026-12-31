/* Presses everything through the real page and checks how the lessons, the tests and the way back fit together.
   Load this file into the game's page (paste it into the console, or add it as a script), then run:  await __walk()
   It returns a report: { errs: [...], dead: [...], clicks, plates, live, gates, questions, links, backs, ... }.
   A part of it only:  __walk({ part: 'lessons' | 'gates' | 'tests' | 'rest' | 'dead', of: 4, i: 0 })  (of and i take every fourth lesson).
   node scripts/walk.js runs all parts at three widths in both languages, in headless Chrome.
   An empty errs list means every rule below held. dead lists controls that changed nothing on the page: read it by hand.

   The rules:
   1. Every plate of every lesson shows a picture that stays inside the stage, and says something beside it.
      Every control on a picture changes the picture and stays on the plate.
   2. Next, Previous, the squares and the arrow keys move between plates. Reaching the last plate marks the lesson as read.
      "Test yourself" on the last plate starts that lesson's own test, and leaving the test leads back to the list of lessons.
   3. A lesson stands before every test: a job step, a practice round, today's five, the sprint. One lesson opens itself,
      several are offered as a list. "Skip" starts the test, and the same lesson is not put in the way a second time.
   4. A lesson opened during a question opens at its first plate (or as a list), marks nothing, and leads back to the
      same unanswered question. In the sprint the clock stands still meanwhile.
   5. After every answer a button names the plate that explains it. It opens that plate of that lesson, and Back returns
      to the same answered question. In a lesson's own test the plate always belongs to that lesson.
   6. The result lists every miss with its plate. Each opens its plate and Back returns to the result.
   7. Every lesson button elsewhere (job pages, practice room, library tabs, rule toys, the studio) opens a lesson and
      Back returns to where it was pressed.
      The last button of a lesson starts that lesson's test, unless a question is waiting: then it leads back to the question.
      Leaving or finishing the test leads back to the place the lesson was opened from, a result included.
      The game's own mark stands at the top left of every screen and leads to the home page. The other games are named at the end of the home page only.
   8. No control on a top screen is dead, the page is never wider than the screen, and no text reads "undefined".
   The walk changes saved progress while it runs and puts the old progress back at the end. Reload the page afterwards. */
window.__walk = async function (opt = {}) {
  const T = window.__GE__, LS = T.LS, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const KEYS = ['good-eye', 'lwg:learning-graphic-design'], kept = KEYS.map(k => localStorage.getItem(k));
  /* a smooth scroll does not run in a browser without a screen */
  const into = Element.prototype.scrollIntoView; Element.prototype.scrollIntoView = function (o) { into.call(this, o && typeof o === 'object' ? { ...o, behavior: 'instant' } : o); };
  const errs = [], rep = { errs, dead: [], width: innerWidth, lang: T.M.lang, clicks: 0, plates: 0, live: 0, gates: 0, questions: 0, links: 0, backs: 0, review: 0, elsewhere: 0, pressed: 0 };
  const err = m => { if (errs.length < 80 && !errs.includes(m)) errs.push(m); };
  const onErr = e => err('script error: ' + (e.message || (e.reason && e.reason.message) || e.reason)); addEventListener('error', onErr); addEventListener('unhandledrejection', onErr);
  const old = { confirm: window.confirm, alert: window.alert, prompt: window.prompt }; window.confirm = () => false; window.alert = () => {}; window.prompt = () => null;
  const wait = ms => new Promise(r => setTimeout(r, ms)), tick = () => wait(25), M = () => T.M, sound = M().sound; M().sound = 0;
  const press = async el => { rep.clicks++; el.click(); await tick(); };
  const fresh = (read = false) => { M().read = read ? Object.fromEntries(LS.ORDER.map(id => [id, 1])) : {}; M().skip = {}; M().seen = {}; const d = $('dialog'); if (d && d.open) d.close(); };
  const does = k => !opt.part || opt.part === k, mine = LS.ORDER.filter((_, i) => i % (opt.of || 1) === (opt.i || 0));
  const LZ = () => T.LE.LZ, Z = () => T.DR.Z, view = () => T.view(), plateId = () => LS.T[LZ().id].plates[LZ().i].id;
  const sane = where => { if (document.documentElement.scrollWidth > innerWidth + 1) err(`${where}: the page is ${document.documentElement.scrollWidth - innerWidth}px wider than the screen`); const tx = $('main').textContent; if (/undefined|NaN|\[object /.test(tx)) err(`${where}: broken text on the page (${(tx.match(/.{0,20}(undefined|NaN|\[object ).{0,20}/) || [''])[0]})`); };
  const back = async (to, where) => { const b = $('#lx') || $('#bx'); if (!b) return err(`${where}: no way back`); await press(b); rep.backs++; if (view() !== to) err(`${where}: Back led to ${view()}, not to ${to}`); };
  const marked = () => $$('#stage .better, #stage .worse, #stage .mk, #side .btn.opt.yes, #side .btn.opt.no, #fb .verdict').length;

  /* ---------- 1 and 2: every plate of every lesson ---------- */
  async function plate(id, i) { const p = LS.T[id].plates[i], w = `${id}/${p.id}`; rep.plates++; await wait(p.fig.k === 'toy' ? 140 : 40);
    if (view() !== 'lesson' || LZ().id !== id || LZ().i !== i) return err(`${w}: not on this plate (${view()} ${LZ() && LZ().id} ${LZ() && LZ().i})`);
    const st = $('#stage'), sr = st.getBoundingClientRect(), pic = $('.pg, svg.lzsvg, .same, .lzsw, .wheel', st);
    if (!pic) err(`${w}: no picture`); else { const r = pic.getBoundingClientRect(); if (r.width < 60 || r.height < 50) err(`${w}: the picture is only ${Math.round(r.width)} by ${Math.round(r.height)}`); }
    for (const el of $$('.pg, svg.lzsvg, .same, .lzsw, .wheel, .lzbtns, .lzctl, .lznote', st)) { const r = el.getBoundingClientRect(), over = Math.max(sr.left - r.left, r.right - sr.right, sr.top - r.top, r.bottom - sr.bottom); if (over > 1.5) err(`${w}: .${el.className.baseVal != null ? el.className.baseVal : el.className} leaves the stage by ${Math.round(over)}px`); }
    const side = $('#side'); if (!$('h2', side) || $$('p, li', side).length < 2) err(`${w}: nothing is said beside the picture`); sane(w);
    if (p.k === 'real' && !$('.lzsrc', side)) err(`${w}: a real example without its source`);
    const ctl = () => $$('#stage button, #stage input[type=range], #stage [role=slider]');
    for (let k = 0; k < ctl().length; k++) { const el = ctl()[k], name = (el.textContent || el.getAttribute('aria-label') || el.id).trim().slice(0, 24), was = st.innerHTML, on = el.getAttribute('aria-pressed') === 'true' && !el.id; rep.live++;
      if (el.classList.contains('lup')) { await press(el); const d = $('dialog'); if (!d.open || $$('.lupb .lzsvg, .lupb .pg', d).length !== $$('.lzsvg, .pg', st).length) err(`${w}: the closer look does not show the picture`); if (d.open) { const big = $('.lupb .lzsvg, .lupb .pg', d), z = big ? big.getBoundingClientRect().width : 0, z0 = $('.lzsvg, .pg', st).getBoundingClientRect().width; if (z < z0) err(`${w}: the closer look is smaller than the picture`); d.close(); await tick(); } if (view() !== 'lesson' || st.innerHTML !== was) err(`${w}: the closer look changed the lesson`); continue; }
      if (el.tagName === 'INPUT') { el.value = String(+el.value >= (+el.max + +el.min) / 2 ? el.min : el.max); el.dispatchEvent(new Event('input', { bubbles: true })); await wait(30); }
      else if (el.getAttribute('role') === 'slider') { const h0 = el.getAttribute('aria-valuenow'); el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); await tick(); if (el.getAttribute('aria-valuenow') === h0) err(`${w}: the arrow keys do not turn the wheel`);
        const r = el.getBoundingClientRect(); el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: r.left + r.width * .9, clientY: r.top + r.height / 2, pointerId: 1 })); el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 1 })); await tick(); if (el.getAttribute('aria-valuenow') !== '90') err(`${w}: pressing the wheel on its right side should give 90 degrees, got ${el.getAttribute('aria-valuenow')}`); }
      else await press(el);
      if (view() !== 'lesson' || LZ().i !== i) { err(`${w}: "${name}" on the picture left the plate`); return; }
      if (!on && $('#stage').innerHTML === was) err(`${w}: "${name}" changes nothing`); }
    if (p.fig.k === 'toy') { await wait(120); if (!$$('#stage .band i').length) err(`${w}: the band under the slider is empty`); if (!$('#stage .now').textContent) err(`${w}: the slider says nothing`); } }
  /* where the real work is shown: each of its buttons shows a picture that fits above the buttons, and the study behind its button can be handled */
  async function views(id, i) { const p = LS.T[id].plates[i], w = `${id}/${p.id}`; if (!$('#stage .orb')) return; rep.originals = (rep.originals || 0) + 1;
    for (let k = 0; k < $$('#stage [data-or]').length; k++) { const b = $$('#stage [data-or]')[k], n = b.textContent; await press(b); if (view() !== 'lesson' || LZ().i !== i) return err(`${w}: "${n}" left the plate`); if (b.getAttribute('aria-pressed') !== 'true') err(`${w}: "${n}" is not marked as chosen`);
      const v = $('#stage .orv'), box = v.getBoundingClientRect(), real = v.classList.contains('real'), pics = $$('.lzsvg, .pg', v); if (!pics.length && !v.querySelector('.wheel, .same')) err(`${w}: "${n}" shows nothing`);
      for (const q of [...pics, ...$$('.orc, .lzbtns, .band', v)]) { const r = q.getBoundingClientRect(); if (r.width && (r.left < box.left - 1 || r.right > box.right + 1 || r.top < box.top - 1 || r.bottom > box.bottom + 1)) err(`${w}: "${n}": ${q.className.baseVal || q.className} does not fit the stage (${Math.round(r.width)} by ${Math.round(r.height)} in ${Math.round(box.width)} by ${Math.round(box.height)})`); }
      const bar = $('#stage .orb').getBoundingClientRect(), st = $('#stage').getBoundingClientRect(); if (bar.bottom > st.bottom + 1 || $$('#stage [data-or]').some(x => { const r = x.getBoundingClientRect(); return r.left < st.left || r.right > st.right; })) err(`${w}: the buttons do not fit the stage`);
      if (real) { if (!v.querySelector('image')) err(`${w}: "${n}" has no picture of the work`); if (pics[0].getBoundingClientRect().height < 70) err(`${w}: "${n}" is very small`); }
      else for (const c of $$('button:not([aria-pressed="true"]), input[type=range]', v)) { if (!c.isConnected) continue; const was = v.innerHTML; if (c.tagName === 'INPUT') { c.value = +c.value === +c.max ? c.min : c.max; c.dispatchEvent(new Event('input', { bubbles: true })); await wait(30); } else await press(c); if (v.innerHTML === was) err(`${w}: a control of the study changes nothing`); } } }
  if (does('lessons')) for (const id of mine) { fresh(); T.openLib('lessons'); await tick(); const card = $(`.lrow [data-lesson="${id}"]`), P = LS.T[id].plates, n = P.length;
    if (!card) { err(`${id}: no card in the list of lessons`); continue; } await press(card);
    for (let i = 0; i < n; i++) { await plate(id, i); if (view() !== 'lesson') break; await views(id, i);
      if (i === 1) { await press($('#lp')); if (LZ().i !== 0) err(`${id}: Previous`); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); await tick(); if (LZ().i !== 1) err(`${id}: the right arrow key`);
        await press($$('.lzpips button')[3]); if (LZ().i !== 3) err(`${id}: the squares`); await press($$('.lzpips button')[1]); }
      if (i < n - 1) { if (M().read[id]) err(`${id}: marked as read before the last plate`); await press($('#ln')); } }
    if (view() !== 'lesson') continue; if (!M().read[id]) err(`${id}: the last plate did not mark the lesson as read`);
    if (JSON.parse(localStorage.getItem(KEYS[1])).parts[0][1] !== 1) err(`${id}: the shared record did not count the lesson`);
    await press($('#ln')); if (view() !== 'run' || Z().step.topic !== id) err(`${id}: "Test yourself" on the last plate did not start its test`); else { await press($('#rx')); if (view() !== 'lib' || !$('.chl')) err(`${id}: leaving the test did not return to the lessons`); } }
  fresh(true); if (JSON.parse(localStorage.getItem(KEYS[1])).parts[0][1] > LS.ORDER.length) err('the shared record counts more lessons than there are');

  /* ---------- 3 and 4: the gate before every test, and a lesson during a question ---------- */
  async function during(where, home) { const b = $('#rl') || $('#les'); if (!b) return err(`${where}: no lesson button in the test`); const before = marked(), zi = home === 'run' ? Z().i : 0; await press(b);
    if (view() === 'lesson') { if (LZ().i !== 0 || LZ().hot) err(`${where}: a lesson opened during a question must start at its first plate`); } else if (view() !== 'brief') return err(`${where}: the lesson button led to ${view()}`);
    await back(home, where + ' (lesson during the test)'); if (home === 'run' && (Z().i !== zi || Z().fb || marked() !== before)) err(`${where}: the question changed while the lesson was open`); }
  async function gate(where, start, ids, to, home) { rep.gates++; fresh(); await start();
    if (ids.length === 1) { if (view() !== 'lesson' || LZ().id !== ids[0]) return err(`${where}: expected the lesson ${ids[0]} first, got ${view()}`); if (!$('#lk')) err(`${where}: no way to skip the lesson`);
      await back(home, where + ' (lesson before the test)'); await start(); if (view() !== 'lesson') return err(`${where}: the lesson did not come back after Back`); await press($('#lt')); if (view() !== to) return err(`${where}: "Test yourself" led to ${view()}`);
      await press($('#rx') || $('#sx')); fresh(); await start(); await press($('#lk')); }
    else { if (view() !== 'brief') return err(`${where}: expected a list of ${ids.length} lessons, got ${view()}`); const got = $$('.lzc [data-lesson]').map(b => b.dataset.lesson); if (got.join() !== ids.join()) err(`${where}: the list shows ${got.join()} and should show ${ids.join()}`); sane(where + ' list');
      await press($('.lzc [data-lesson]')); if (view() !== 'lesson') return err(`${where}: a lesson of the list did not open`); await back('brief', where + ' (a lesson of the list)'); await back(home, where + ' (the list)'); await start(); if (view() !== 'brief') return err(`${where}: the list did not come back`); await press($('#bgo')); }
    if (view() !== to) return err(`${where}: after the lesson the test did not start (${view()})`); sane(where);
    await during(where, to); await press($('#rx') || $('#sx')); if (view() !== home) err(`${where}: leaving the test led to ${view()}, not ${home}`);
    await start(); if (view() !== to) err(`${where}: the lesson stood in the way a second time`); else await press($('#rx') || $('#sx')); }
  if (does('gates')) {
  for (const j of T.JOBS) for (let s = 0; s < j.steps.length; s++) await gate(`${j.id} step ${s + 1}`, async () => { T.openJob(j.id); await tick(); await press($(`[data-step="${s}"]`)); }, LS.of(j.steps[s], j.id), j.steps[s].k === 'studio' ? 'studio' : 'run', 'job');
  for (let g = 0; g < T.GYM.length; g++) await gate(`practice ${T.DR.key(T.GYM[g])}`, async () => { T.go('gym'); await tick(); await press($(`[data-g="${g}"]`)); }, LS.of(T.GYM[g]), 'run', 'gym');
  rep.gates++; fresh(); T.go('home'); await tick(); T.play('daily'); await tick(); if (view() !== 'brief') err(`today's five: no list of lessons first (${view()})`); else { await press($('#bgo')); if (view() !== 'run' || !Z().step.daily) err(`today's five did not start`); else { await during(`today's five`, 'run'); await press($('#rx')); if (view() !== 'home') err(`today's five: leaving led to ${view()}`); } }
  rep.gates++; fresh(); T.go('gym'); await tick(); T.play('sprint'); await tick(); if (view() !== 'brief') err(`sprint: no list of lessons first (${view()})`); else { await press($('#bgo')); if (view() !== 'sprint') err('the sprint did not start'); else { await wait(250); const left = +$('#spt').textContent; await press($('#rl')); if (view() !== 'brief' || T.DR.SP.hold == null) err('sprint: the lesson list did not open with the clock held'); await wait(1300); await back('sprint', 'sprint'); if (T.DR.SP.hold != null) err('sprint: the clock did not start again'); const now = +$('#spt').textContent; if (left - now > 1) err(`sprint: the clock ran while the lesson was open (${left} to ${now})`); await wait(300); if (T.DR.SP.end - Date.now() > left * 1000) err('sprint: time was added'); await press($('#rx')); } }
  }

  /* ---------- 5 and 6: every lesson's own test, answered badly on purpose ---------- */
  async function answer() { for (let n = 0; n < 6 && !Z().fb; n++) { const cur = Z().cur, ab = $$('#stage .abx:not(:disabled)'), o = $$('#side .btn.opt:not(:disabled)'), tx = $$('#stage .pg.pick .tx'), chk = $('#chk'), spot = cur.task && cur.task.kind === 'spot' ? $$('#stage .it.can').filter(n => +n.dataset.i !== cur.task.odd) : [];
      if (cur.card) { const pics = $$('#stage .cqb:not(:disabled)'), all = pics.length ? pics : o; for (const b of pics) { const r = b.getBoundingClientRect(), s = $('#stage').getBoundingClientRect(); if (r.width < 70 || r.height < 50) err(`${cur.topic}/${cur.card.id}: a picture to choose is only ${Math.round(r.width)} by ${Math.round(r.height)}`); if (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 1 || r.bottom > s.bottom + 1) err(`${cur.topic}/${cur.card.id}: a picture to choose leaves the stage`); } await press(all.find(b => +b.dataset.o !== cur.card.a) || all[0]); }
      else if (ab.length) await press(ab[cur.q.badSide]); else if (o.length) await press(o.find(b => b.dataset.o !== String(cur.q.a) && b.dataset.o !== cur.q.rule) || o[0]); else if (tx.length) await press(tx[tx.length - 1]); else if (spot.length) await press(spot[0]); else if (chk) await press(chk); else break; await wait(30); } return !!Z().fb; }
  async function link(where, topic) { const b = $('#fb .lzgo'), d = Z().refs[Z().i].d, r = LS.ref(d), zi = Z().i; if (!r) return; if (!b) return err(`${where}: no button to the plate that explains the answer`);
    if (topic && b.dataset.lesson !== topic) err(`${where}: the answer is explained in ${b.dataset.lesson}, not in the lesson under test`); await press(b); rep.links++;
    if (view() !== 'lesson' || LZ().id !== r[0] || plateId() !== r[1]) return err(`${where}: the button led to ${view()} ${LZ() && LZ().id}/${LZ() && plateId()}, not to ${r[0]}/${r[1]}`);
    if (r[2] && !$(`#stage [data-sw="${r[2]}"].hot`)) err(`${where}: the plate does not point at ${r[2]}`); if (r[2] && $(`#stage [data-sw="${r[2]}"]`).getAttribute('aria-checked') !== 'false') err(`${where}: the missing habit should be switched off on the plate`); sane(where + ' plate');
    await back('run', where + ' (plate that explains the answer)'); if (Z().i !== zi || !Z().fb || !$('#fb .verdict') || !$('#nx')) err(`${where}: the answered question was not there after Back`); }
  async function round(where, topic) { const n = Z().of; for (let i = 0; i < n; i++) { rep.questions++; const w = `${where} question ${i + 1} (${Z().step.items ? Z().step.items[i].k : Z().step.k})`; if (view() !== 'run') return err(`${w}: left the test (${view()})`); sane(w);
      if (i < 2 || i === n - 1) await during(w, 'run'); if (!await answer()) return err(`${w}: could not be answered`); sane(w + ' answered'); await link(w, topic); await press($('#nx')); await wait(30); }
    if (view() !== 'result') return err(`${where}: no result at the end (${view()})`); sane(where + ' result'); const rev = $$('.lzrev .lzgo').length, miss = Z().refs.filter(r => r && r.p < 3 && LS.ref(r.d)).length; if (miss && !rev) err(`${where}: the result does not list what to review`);
    for (let k = 0; k < rev; k++) { const b = $$('.lzrev .lzgo')[k], to = b.dataset.lesson + '/' + b.dataset.at; await press(b); rep.review++; if (view() !== 'lesson' || LZ().id + '/' + plateId() !== to) { err(`${where}: review line ${k + 1} led to ${view()}, not ${to}`); T.go('result'); await tick(); continue; } await back('result', `${where} review`); if ($$('.lzrev .lzgo').length !== rev) err(`${where}: the review list changed after Back`); } }
  if (does('tests')) for (const id of mine) { fresh(true); T.openLib('lessons'); await tick(); await press($(`[data-ltest="${id}"]`)); if (view() !== 'run' || Z().step.topic !== id) { err(`${id}: "Test yourself" in the list did not start the test`); continue; }
    await round(`test of ${id}`, id); if (view() !== 'result') continue; const bs = $$('[data-b]'); if (bs.length < 2) err(`${id}: the result has no buttons`); await press(bs[bs.length - 1]); if (view() !== 'lib' || !$('.chl')) err(`${id}: the result did not lead back to the lessons`); }
  if (does('tests') && !opt.i) {
  for (const ch of LS.CHAPTERS) { fresh(true); T.openLib('lessons'); await tick(); const b = $(`[data-ctest="${ch.id}"]`); if (!b) { err(`chapter ${ch.id}: no test`); continue; } await press(b); if (view() !== 'run' || Z().step.chapter !== ch.id) { err(`chapter ${ch.id}: the test did not start`); continue; } await round(`test of chapter ${ch.id}`, null); if (view() !== 'result') continue; const bs = $$('[data-b]'); await press(bs[bs.length - 1]); if (view() !== 'lib' || !$('.chl')) err(`chapter ${ch.id}: the result did not lead back to the lessons`); }
  /* one mixed round too: there the plates belong to several lessons */
  fresh(true); T.go('gym'); await tick(); await press($('[data-g="0"]')); if (view() === 'run') await round('practice: click the flaw', null); fresh(true); T.go('gym'); await tick(); await press($('[data-g="1"]')); if (view() === 'run') await round('practice: which is better', null);
  }

  /* ---------- 7: lesson buttons everywhere else ---------- */
  if (does('rest')) {
  async function elsewhere(where, home, show, sel) { await show(); const n = $$(sel).length; if (!n) return err(`${where}: no lesson button`);
    for (let k = 0; k < n; k++) { await show(); const b = $$(sel)[k], want = b.dataset.lesson; await press(b); rep.elsewhere++; if (want ? view() !== 'lesson' || LZ().id !== want : view() !== 'lesson' && view() !== 'brief') { err(`${where}: lesson button ${k + 1} led to ${view()}`); continue; }
      const d = $('dialog'); if (d && d.open) err(`${where}: the window stayed open over the lesson`); sane(where + ' lesson'); await back(home, where); } }
  fresh(); for (const j of T.JOBS) { const show = async () => { T.openJob(j.id); await tick(); }; await show(); const many = $('.lzrs [data-lrows]');
    if (!many) { await elsewhere(`job ${j.id}`, 'job', show, '.lzrs [data-lesson]'); continue; }
    await press(many); rep.elsewhere++; if (view() !== 'brief' || $$('.lzc').length !== many.dataset.lrows.split(',').length) { err(`job ${j.id}: the row of lessons did not open its list`); continue; } await press($('.lzc [data-lesson]')); if (view() !== 'lesson') err(`job ${j.id}: a lesson of the list did not open`); else await back('brief', `job ${j.id} lesson`); await back('job', `job ${j.id} list`); }
  await elsewhere('practice room', 'gym', async () => { T.go('gym'); await tick(); }, '[data-lgym]');
  for (const tab of ['rules', 'history', 'swiss', 'grid', 'colour']) { await elsewhere(`library ${tab}`, 'lib', async () => { T.openLib(tab); await tick(); await wait(60); }, 'main [data-lesson]'); if (!$(`.tabs [aria-selected="true"]`) || view() !== 'lib') err(`library ${tab}: the tab was lost`); }
  for (const r of T.G.RULES) { T.openLib('rules'); await tick(); T.PL.openToy(r); await tick(); const b = $('dialog [data-lesson]'); if (!b) { err(`rule toy ${r}: no lesson button`); continue; } await press(b); rep.elsewhere++; if (view() !== 'lesson' || LZ().id !== LS.RULE[r][0] || plateId() !== LS.RULE[r][1]) err(`rule toy ${r}: led to ${view()} ${LZ() && LZ().id}`); if ($('dialog').open) err(`rule toy ${r}: the window stayed open`); await back('lib', `rule toy ${r}`); }
  fresh(true); T.go('port'); await tick(); T.play('free'); await tick(); if (view() !== 'studio') err('free studio did not open'); else { await during('free studio', 'studio'); await press($('#sx')); }
  }

  if (does('rest')) {
  /* the last button, wherever the lesson was opened from */
  const last = async () => { await press($$('.lzpips button').pop()); };
  async function finish(where, home, whole) { const id = LZ().id; await last(); rep.finished = (rep.finished || 0) + 1; await press($('#ln')); if (view() !== 'run' || Z().step.topic !== id) return err(`${where}: the last button of the lesson ${id} led to ${view()}, not to its test`);
    if (whole) { for (let i = 0, n = Z().of; i < n; i++) { await answer(); await press($('#nx')); await wait(30); } if (view() !== 'result') return err(`${where}: no result after the test`); await press($$('[data-b]').pop()); } else await press($('#rx')); if (view() !== home) err(`${where}: after the test Back led to ${view()}, not to ${home}`); }
  const ids = LS.ORDER, wrong = async () => { for (let i = 0, n = Z().of; i < n; i++) { await answer(); await press($('#nx')); await wait(30); } };
  for (const whole of [false, true]) { fresh(true); T.openLib('lessons'); await tick(); await press($(`[data-ltest="${ids[0]}"]`)); await wrong(); const head = $('.resband').textContent, b = $('.lzrev .lzgo'); if (!b) err('a missed test has nothing to review'); else { await press(b); await finish('from the result', 'result', whole); if ($('.resband').textContent !== head) err('from the result: another result was shown after the test');
      const again = $$('[data-b]').find(x => x.textContent.trim() === $$('[data-b]')[$$('[data-b]').length - 2].textContent.trim()); await press(again); if (view() !== 'run' || Z().step.topic !== ids[0]) err('the result shown again repeats another test'); } }
  /* after a passed test: "Next lesson" */
  fresh(true); T.openLib('lessons'); await tick(); await press($(`[data-ltest="${ids[0]}"]`)); while (view() === 'run' && Z().i < Z().of) { const n = Z().i; await answer(); Z().pts[n] = 3; await press($('#nx')); await wait(30); } await press($('[data-b]')); if (view() !== 'lesson' || LZ().id !== ids[1]) err(`after a passed test: "Next lesson" led to ${view()}`); else await finish('next lesson', 'lib');
  fresh(true); T.go('port'); await tick(); T.play('free'); await tick(); const m0 = view(); await press($('#les')); if (view() === 'brief') { await press($('.lzc [data-lesson]')); await finish('list in the studio', 'brief'); await back('studio', 'list in the studio'); } else await finish('studio', m0);
  fresh(true); T.openLib('lessons'); await tick(); await press($(`[data-ltest="${ids[0]}"]`)); await answer(); await press($('#fb .lzgo')); await last(); await press($('#ln')); if (view() !== 'run' || !Z().fb) err('a lesson opened during a test must lead back to the question');
  }

  if (does('rest')) {
  const bar = (where, home) => { const b = $('header').firstElementChild, r = b.getBoundingClientRect(), n = $$('a.hub'); if (!b.classList.contains('brand') || r.left > 24 || r.width < 60 || !b.textContent.trim()) err(`${where}: the game's mark and name are not at the top left`); if ((b.tagName === 'BUTTON') === home) err(`${where}: the mark should ${home ? 'not ' : ''}be a button here`);
    if (n.length !== (home ? 1 : 0)) err(`${where}: ${n.length} links to the other games`); if (home) { const h = n[0].getBoundingClientRect(); if (!$('main').contains(n[0]) || h.height < 48 || h.left < 0 || h.right > innerWidth || n[0].getAttribute('href') !== `../index.html?lang=${T.M.lang ? 'zh' : 'en'}`) err('home: the More games button'); } };
  fresh(true); T.go('home'); await tick(); bar('home', true);
  const at = [['practice', () => T.go('gym')], ['my work', () => T.go('port')], ['library', () => T.openLib('lessons')], ['job', () => T.openJob(T.JOBS[0].id)], ['lesson', () => T.LE.open(LS.ORDER[0])], ['test', () => T.DR.start(LS.T[LS.ORDER[0]].test)], ['sprint', () => T.DR.sprint()], ['studio', () => T.ST.open(T.JOBS[0], T.JOBS[0].steps.length - 1)]];
  for (const [where, show] of at) { show(); await tick(); bar(where, false); await press($('header').firstElementChild); if (view() !== 'home') err(`${where}: the mark led to ${view()}, not home`); if (where === 'studio' && !M().jobs[T.JOBS[0].id].draft) err('studio: leaving by the mark lost the work'); }
  }

  /* ---------- 8: no dead control on the top screens ---------- */
  if (does('dead')) {
  const snap = () => view() + '|' + (($('dialog') || {}).open ? $('dialog').innerHTML.length : 0) + '|' + $('main').innerHTML + '|' + document.documentElement.className + document.documentElement.dataset.theme + '|' + document.body.className + '|' + ($('#gl') ? $('#gl').innerHTML.length + $('#gl').className : '') + '|' + Math.round(scrollY);
  const tops = [['home', () => T.go('home')], ['gym', () => T.go('gym')], ['my work', () => T.go('port')], ...['lessons', 'rules', 'history', 'swiss', 'grid', 'colour'].map(tab => ['library ' + tab, () => T.openLib(tab)]), ...T.JOBS.map(j => ['job ' + j.id, () => T.openJob(j.id)])];
  for (const [name, show] of tops) { fresh(true); show(); await wait(80); sane(name); const n = $$('main button, header button').length;
    for (let k = 0; k < n; k++) { fresh(true); show(); await wait(name.startsWith('library') ? 70 : 25); scrollTo(0, 0); const b = $$('main button, header button')[k]; if (!b || b.disabled || !b.getClientRects().length) continue; const label = (b.textContent || b.getAttribute('aria-label') || b.id).trim().replace(/\s+/g, ' ').slice(0, 30), was = snap(), sel = b.getAttribute('aria-selected') === 'true' || b.getAttribute('aria-current') === 'page' || (b.getAttribute('aria-pressed') === 'true' && b.closest('.seg'));
      const br = b.getBoundingClientRect(), pt = { bubbles: true, clientX: br.left + br.width / 2, clientY: br.top + br.height / 2, pointerId: 1 }; b.dispatchEvent(new PointerEvent('pointerdown', pt)); b.dispatchEvent(new PointerEvent('pointerup', pt)); if (b.isConnected) await press(b); rep.pressed++; await wait(40); if (!sel && snap() === was) await wait(700); if (!sel && snap() === was) rep.dead.push(`${name}: "${label}"`); const g = $('#gl'); if (g && g.querySelector('#gx')) g.querySelector('#gx').click(); } }
  }

  /* put everything back */
  fresh(); T.go('home'); M().sound = sound; KEYS.forEach((k, i) => kept[i] == null ? localStorage.removeItem(k) : localStorage.setItem(k, kept[i]));
  /* the page still holds the walk's own progress in memory: until it is loaded again, nothing it saves may replace what was put back */
  const put = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (KEYS.includes(k)) return; return put.call(this, k, v); };
  window.confirm = old.confirm; window.alert = old.alert; window.prompt = old.prompt; removeEventListener('error', onErr); removeEventListener('unhandledrejection', onErr);
  rep.note = 'Saved progress was put back. Reload the page now.'; return rep;
};
