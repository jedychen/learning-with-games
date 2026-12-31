// Checks the top row of every screen: the first thing, in the top left corner, is the mark and name of the game. Away from the home page they lead to it.
// No way to all games is in the top row. It is one card, More games, at the end of the home page, and only there.
// Serve the folder, open index.html?fast=1&seed=3, load this file in the page and run  await __walkHeader()  . It returns a report.
// It checks both languages at the width the window has. Run it on a desktop width, at 375 px and at 320 px.
window.__walkHeader = async function () {
  const W = ms => new Promise(r => setTimeout(r, ms)), Q = window.__SQ__, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], errs = [], n = { screens: 0, checks: 0 }, seen = {};
  const is = (ok, m) => { n.checks++; if (!ok && errs.length < 60) errs.push(m); };
  const onErr = e => errs.push('error: ' + e.message); window.addEventListener('error', onErr);
  /* the width of the screen: on a phone a page that is too wide makes innerWidth grow, so the visible width is asked */
  const vw = () => Math.min(innerWidth, Math.round(visualViewport.width) + 17), lang0 = Q.M.lang, shown = e => e.getClientRects().length > 0, box = e => e.getBoundingClientRect();
  function look(at) { n.screens++; const home = Q.view() === 'home', logo = $('header .logo'), gear = $('header .gear'), ctl = $$('header a, header button').filter(shown), more = $$('.hub');
    if (!logo) return is(false, `${at}: nothing at the top left`); const r = box(logo);
    is(ctl[0] === logo, `${at}: the first thing in the top row is ${ctl[0] && ctl[0].className}`);
    is(r.left >= 0 && r.left <= 24 && r.top >= 0 && r.top <= 16, `${at}: the name of the game is at ${Math.round(r.left)}, ${Math.round(r.top)}, not in the top left corner`);
    is(!$('header .hub') && !$('header a'), `${at}: a way to all games is in the top row`);
    is(logo.dataset.go === 'home' && shown(logo.querySelector('b')) && logo.querySelector('b').textContent === TEXT.ui.title[Q.M.lang] && logo.title === TEXT.ui[home ? 'topT' : 'homeT'][Q.M.lang], `${at}: the name of the game is not the way to its home page`);
    const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); is(top && (top === logo || logo.contains(top)), `${at}: the name of the game is covered by ${top && top.className}`);
    /* More games: one card at the end of the home page, and nowhere else */
    if (!home) is(more.length === 0, `${at}: More games is shown outside the home page`);
    else { is(more.length === 1 && more[0].closest('main') && !more[0].nextElementSibling && more[0].parentElement === $('main').lastElementChild, `${at}: More games is not the last thing on the home page`); const m = more[0]; if (m) { const y = scrollY; m.scrollIntoView({ block: 'center' }); const b = box(m), hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
        is(m.getAttribute('href') === `../index.html?lang=${Q.M.lang ? 'zh' : 'en'}` && m.querySelector('b').textContent === TEXT.ui.hub[Q.M.lang] && m.querySelector('small').textContent === TEXT.ui.hubT[Q.M.lang], `${at}: More games reads or leads wrong`);
        is(b.height >= 48 && b.left >= 0 && b.right <= vw() + 1 && b.width >= Math.min(vw(), 1160) - 60 && hit && m.contains(hit), `${at}: More games is ${Math.round(b.width)} by ${Math.round(b.height)} or covered`); scrollTo(0, y); } }
    /* nothing in the top row covers another thing or leaves the window, and the page does not scroll sideways */
    for (const e of ctl) { const b = box(e); is(b.left >= -1 && b.right <= vw() + 1 || e.closest('nav'), `${at}: ${e.className || e.textContent} leaves the window`); }
    const row = ctl.filter(e => !e.closest('nav')); for (let i = 0; i < row.length; i++) for (let j = i + 1; j < row.length; j++) { const a = box(row[i]), b = box(row[j]); is(a.right <= b.left + 1 || b.right <= a.left + 1 || a.bottom <= b.top + 1 || b.bottom <= a.top + 1, `${at}: ${row[i].className} and ${row[j].className} overlap`); }
    is(Math.abs(box(logo).top + box(logo).height / 2 - r.top - r.height / 2) < 8 && Math.abs(box(gear).top + box(gear).height / 2 - r.top - r.height / 2) < 8, `${at}: the title or Settings left the first row`);
    is($('header .logo b').scrollWidth <= $('header .logo b').clientWidth + 1, `${at}: the title is cut off`); is($$('header nav button').length === 5 && shown($('header nav')) && box($$('header nav button')[4]).right <= vw() + 1 && $('header nav').scrollWidth <= $('header nav').clientWidth + 1, `${at}: not all five tabs are in view`);
    is(document.documentElement.scrollWidth <= vw() + 1, `${at}: the page scrolls sideways, it is ${document.documentElement.scrollWidth} wide`); seen[Math.round(r.left) + ',' + Math.round(r.top) + ' ' + Math.round(r.width) + ' wide'] = 1; }
  /* a screen at the top, then scrolled: the row stays where it is */
  async function screen(at) { await W(50); scrollTo(0, 0); look(at); if (document.documentElement.scrollHeight > innerHeight + 200) { scrollTo(0, 300); await W(20); look(at + ' scrolled'); scrollTo(0, 0); } }
  const setLang = async v => { if (Q.M.lang === v) return; Q.settings(); $(`[data-set="lang"][data-v="${v}"]`).click(); await W(20); $('dialog').close(); };
  try {
    for (const lang of [0, 1]) { await setLang(lang); const L = lang ? 'zh ' : 'en ';
      Q.go('home'); await screen(L + 'home'); Q.go('chapter', 'det'); await screen(L + 'chapter'); Q.go('stop', 'x2'); await screen(L + 'step'); Q.go('story', 'eig-sway'); await screen(L + 'real use');
      Q.go('practice'); await screen(L + 'practice'); Q.go('play'); await screen(L + 'playground'); Q.go('me'); await screen(L + 'me');
      Q.go('book'); await W(40); for (const b of $$('[data-bk]').map(x => x.dataset.bk)) { $(`[data-bk="${b}"]`).click(); await screen(L + 'notebook ' + b); }
      Q.startDrill('vec'); await screen(L + 'question'); for (let k = 0; k < 8 && Q.view() === 'quiz'; k++) { const at = Q.quiz().at, q = at.qs[at.i]; $(`.opt[data-o="${q.a}"]`).click(); await W(15); if (k === 0) look(L + 'answered question'); $('[data-next]').click(); await W(15); } await screen(L + 'result');
      /* with a theory card beside the page (not on a phone, where the card covers the screen until it is closed) */
      Q.go('stop', 'v1'); await W(50); $('main .th-ctl [data-theory]').click(); await W(60); if (!Q.TH.covering()) look(L + 'step with a card open'); else { is(!!$('#th [data-thx="close"]'), 'no Close on the card'); } Q.TH.close(); look(L + 'step after the card');
      /* every chapter, step and real use: the top row in its place and no page wider than the screen */
      for (const c of Q.CH) { Q.go('chapter', c.id); await W(30); look(L + 'chapter ' + c.id); for (const x of c.stops) { Q.go('stop', x.id); await W(30); look(L + 'step ' + x.id); } } for (const x of LA_STORIES) { Q.go('story', x.id); await W(30); look(L + 'real use ' + x.id); }
      /* the name of the game leads to its home page from an inner screen, and there it goes to the top of the page */
      Q.go('stop', 'x2'); await W(40); $('header .logo').click(); await W(60); is(Q.view() === 'home' && location.hash === '#home' && !!$('main .hub'), `${L}the name of the game did not lead home: ${location.hash}`); scrollTo(0, 400); $('header .logo').click(); await W(40); is(Q.view() === 'home' && scrollY === 0, `${L}on the home page the name of the game did not go to the top`);
      /* after the settings were open */
      Q.settings(); await W(20); $('dialog').close(); look(L + 'after settings'); }
  } catch (e) { errs.push('stopped: ' + e.message); }
  finally { await setLang(lang0); window.removeEventListener('error', onErr); Q.go('home'); }
  return { width: vw(), n, where: Object.keys(seen), errs };
};
