// Checks that a round of questions stops when it is left, and goes on where it was when the page is drawn again.
// Serve the folder, open index.html?fast=1&seed=3, load this file in the page and run  await __walkRounds()  . It returns a report.
// The clock of the sprint is replaced by one the script turns by hand, so 60 seconds take no time.
window.__walkRounds = async function () {
  const W = ms => new Promise(r => setTimeout(r, ms)), Q = window.__SQ__, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], errs = [], bad = m => errs.push(m), n = { checks: 0 };
  const is = (ok, m) => { n.checks++; if (!ok) bad(m); };
  const onErr = e => bad('error: ' + e.message); window.addEventListener('error', onErr);
  const realSI = window.setInterval, realCI = window.clearInterval, clocks = new Map(); let ids = 0;
  window.setInterval = f => { const id = 'c' + (++ids); clocks.set(id, f); return id; }; window.clearInterval = id => { clocks.delete(id); };
  const add = document.addEventListener.bind(document), rem = document.removeEventListener.bind(document), keys = new Set();
  document.addEventListener = (ty, f, o) => { if (ty === 'keydown' && f.name === 'key') keys.add(f); return add(ty, f, o); }; document.removeEventListener = (ty, f, o) => { keys.delete(f); return rem(ty, f, o); };
  const tick = k => { for (let i = 0; i < k; i++) for (const f of [...clocks.values()]) f(); }, press = k => document.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
  const quiet = at => is(clocks.size === 0 && keys.size === 0, `${at}: ${clocks.size} clock and ${keys.size} key listener still alive`), one = (at, c) => is(clocks.size === c && keys.size === 1, `${at}: ${clocks.size} clocks and ${keys.size} key listeners, expected ${c} and 1`);
  const cur = () => Q.quiz().at, right = () => { const q = cur().qs[cur().i]; $(`.opt[data-o="${q.a}"]`).click(); }, wrong = () => { const q = cur().qs[cur().i]; $(`.opt[data-o="${(q.a + 1) % q.opts.length}"]`).click(); };
  const set = async (k, v) => { Q.settings(); $(`[data-set="${k}"][data-v="${v}"]`).click(); await W(20); $('dialog').close(); };
  const lang = Q.M.lang, theme = Q.M.theme;
  try {
    Q.go('practice'); await W(60);
    /* leave a sprint through the header: nothing of it may go on, and its 60 seconds must not end on another page */
    Q.startDrill('sprint'); await W(30); one('sprint started', 1); right(); await W(450); const xp = Q.M.xp; $('header [data-go="home"]').click(); await W(60);
    is(Q.view() === 'home', 'the header did not lead home'); quiet('after leaving a sprint'); tick(61); await W(30); is(Q.view() === 'home' && !$('main .qz') && !$('main .result'), 'the sprint ended on another page: ' + Q.view()); is(Q.M.xp === xp, 'points were given after the sprint was left');
    /* answer and leave at once: the next question must not draw itself over the other page */
    Q.startDrill('sprint'); await W(30); wrong(); Q.go('home'); await W(1500); is(Q.view() === 'home' && !$('main .qz'), 'a question was drawn over another page'); quiet('after answer and leave');
    /* leave a round, start another: one press of a key is one answer */
    Q.startDrill('vec'); await W(30); Q.go('home'); await W(60); quiet('after leaving a round'); Q.startDrill('det'); await W(30); one('second round', 0);
    const q0 = cur().qs[0], xp1 = Q.M.xp; press(String(q0.a + 1)); await W(30); is(cur().right === 1 && Q.M.xp === xp1 + 5, `one key press counted ${cur().right} times, points ${Q.M.xp - xp1}`); is(document.activeElement === $('[data-next]'), 'Next has no focus after the answer');
    /* a new language while the answer is shown: same question, same marks, nothing counted twice */
    const before = { i: cur().i, xp: Q.M.xp, miss: Q.M.miss.length }; await set('lang', 1 - lang);
    is(cur().i === before.i && cur().right === 1 && Q.M.xp === before.xp && Q.M.miss.length === before.miss, 'the round did not stay where it was after a new language'); is($$('.opt:disabled').length === q0.opts.length && $('.opt.right') && !$('.why').hidden && $('[data-next]'), 'the answered question lost its marks'); is($('.mq').textContent === q0.q[1 - lang], 'the question did not change language'); one('after a new language', 0);
    $('[data-next]').click(); await W(20); is(cur().i === 1 && cur().picked == null && $$('.opt:disabled').length === 0 && $$('.pips .d').length === 1, 'Next did not lead to question 2');
    /* a new look before the answer: still question 2, still open */
    await set('theme', theme ? '' : 'dark'); is(cur().i === 1 && $$('.opt:disabled').length === 0 && $('.mq').textContent === cur().qs[1].q[1 - lang], 'question 2 did not stay after a new look'); one('after a new look', 0);
    await set('theme', theme); await set('lang', lang);
    /* finish the round: the result comes, and nothing is left running */
    for (let k = 0; k < 8 && Q.view() === 'quiz'; k++) { right(); await W(20); $('[data-next]').click(); await W(20); } is(Q.view() === 'result', 'the round did not end with its result'); quiet('after the result');
    /* a sprint keeps its clock and its score through the settings, and ends once */
    Q.go('practice'); await W(60); Q.startDrill('sprint'); await W(30); right(); await W(450); right(); await W(450); tick(10); is(cur().left === 50 && $('#clock').textContent === '50', 'the clock did not count: ' + cur().left);
    await set('sound', Q.M.sound ? 0 : 1); await set('sound', Q.M.sound ? 0 : 1); await set('lang', 1 - lang); await set('lang', lang);
    one('sprint after four changes in the settings', 1); is(cur().left === 50 && $('#clock').textContent === '50' && cur().right === 2 && cur().i === 2, `the sprint did not stay where it was: ${cur().left} s, ${cur().right} right, question ${cur().i + 1}`);
    /* answered, and the page is drawn again before the next question came: the sprint must not get stuck */
    right(); await set('theme', theme ? '' : 'dark'); await set('theme', theme); await W(450); is(cur().i === 3 && cur().right === 3 && $$('.opt:disabled').length === 0, 'the sprint got stuck on an answered question');
    tick(40); is(Q.view() === 'quiz' && $('#clock').classList.contains('low') && cur().left === 10, 'the clock does not turn red at 10'); tick(10); await W(30); is(Q.view() === 'result' && /3/.test($('main h1').textContent), 'the sprint did not end with 3 right'); quiet('after the sprint ended'); tick(5); is(Q.view() === 'result', 'the sprint ended twice');
    /* Quit stops it too */
    Q.go('practice'); await W(60); Q.startDrill('sprint'); await W(30); $('[data-quit]').click(); await W(60); is(Q.view() === 'practice', 'Quit did not lead back'); quiet('after Quit');
  } catch (e) { bad('stopped: ' + e.message); }
  finally { window.setInterval = realSI; window.clearInterval = realCI; document.addEventListener = add; document.removeEventListener = rem; window.removeEventListener('error', onErr); if (Q.M.lang !== lang || Q.M.theme !== theme) { Q.M.lang = lang; Q.M.theme = theme; Q.save(); } Q.go('home'); }
  return { lang: lang ? 'zh' : 'en', width: innerWidth, n, errs };
};
