// Little by Little: the browser walk. Paste into the console of the built game (open it with ?fast=1), or load it with a
// script tag, then run:  await __walk()
// Part 1 plays every age through the real controls, following the Continue button.
// Part 2 presses every button on every screen and in every sheet, and reports any that does nothing ("dead"),
//        any jump that does not come back to the screen and scroll position it started from, and any text that looks broken.
// It clears the game's saved progress when it starts and again when it ends. It takes two to three minutes, because
// Chrome ignores address changes that come faster than about 20 a second and the walk has to stay under that.
// Options: { play: false } skips part 1; { only: ['home'] } or { skip: ['try'] } picks screens for part 2;
// { unthrottle: true } is for a page that is not on screen (a hidden pane or a background tab), where Chrome slows
// timers down until a walk takes hours: it swaps setTimeout for one that keeps real time. Test use only.
window.__walk = async function (opt = {}) {
  if (opt.unthrottle && !window.__realTime) { const q = new Map(), ch = new MessageChannel(), old = window.clearTimeout.bind(window); let n = 1e6, live = false; const kick = () => { if (!live && q.size) { live = true; ch.port2.postMessage(0); } };
    ch.port1.onmessage = () => { live = false; const t = performance.now(); for (const [id, x] of [...q]) if (x.t <= t) { q.delete(id); try { x.f(...x.a); } catch (e) { console.error(e); } } kick(); };
    window.setTimeout = (f, ms = 0, ...a) => { const id = ++n; q.set(id, { f, a, t: performance.now() + (+ms || 0) }); kick(); return id; }; window.clearTimeout = id => { if (!q.delete(id)) old(id); }; window.__realTime = true; }
  const G = window.__LBL__, W = ms => new Promise(r => setTimeout(r, ms)), $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const log = [], errs = [], onErr = e => errs.push(e.message || String(e.reason)); addEventListener('error', onErr); addEventListener('unhandledrejection', onErr);
  const dlg = () => $('dialog'), main = () => $('main'), L = p => p[G.M().lang];
  const wipe = () => { localStorage.removeItem(G.KEY); localStorage.removeItem(G.HUB); localStorage.removeItem('lwg-before-code'); };
  const live = G.STAGES.filter(s => !s.soon), find = (k, id) => { for (const s of live) { const x = (k === 'mom' ? s.moments : s.toys).find(y => y.id === id); if (x) return x; } };
  const codeWin = () => { const d = $('dialog.lwgx'); return d && d.open ? d : null; };
  const closeAll = async () => { if (codeWin()) { $('#lwgx-close').click(); await W(5); } for (let n = 0; n < 6 && dlg().open; n++) { const c = $('[data-close]', dlg()); if (c) c.click(); else dlg().close(); await W(5); } };
  const inStep = () => { const [v, a = ''] = location.hash.slice(1).split('/'); return (v || 'home') === G.view() && decodeURIComponent(a) === G.arg(); };
  const settle = async (ms = 12) => { await W(ms); for (let n = 0; n < 60 && !inStep(); n++) await W(10); };
  /* Chrome ignores address changes when a page makes more than about 200 in 10 seconds, so the walk keeps well under that */
  const navs = [], onNav = () => navs.push(performance.now()); addEventListener('hashchange', onNav);
  const pace = async () => { for (;;) { const now = performance.now(); while (navs.length && now - navs[0] > 10000) navs.shift(); if (navs.length < 120) return; await W(250); } };
  const goto = async (v, a = '') => { await closeAll(); await pace(); G.go('home'); await settle(4); if (v !== 'home') { G.go(v, a); await settle(4); if (G.view() !== v || G.arg() !== a) log.push(`could not open ${v}/${a}`); } scrollTo(0, 0); };

  /* ---------- part 1: play it ---------- */
  const SOLVE = {
    chart: async y => { const wrong = y.data.kids.findIndex(k => !k.see); if (opt.slip) { $(`#toy [data-x="${wrong}"]`).click(); await W(5); } $(`#toy [data-x="${y.data.kids.findIndex(k => k.see)}"]`).click(); },
    plate: async y => { const fs = y.data.foods, fx = fs.findIndex(f => f.bad && f.fix), nope = fs.findIndex(f => f.bad && !f.fix);
      if (nope >= 0) { $(`#toy [data-x="on:${nope}"]`).click(); await W(5); if (!$('#toy .warnbox')) log.push(`plate ${y.id}: no warning for a food that must wait`); }
      if (fx >= 0) { $(`#toy [data-x="on:${fx}"]`).click(); await W(5); const b = $(`#toy [data-x="fix:${fx}"]`); if (!b) log.push(`plate ${y.id}: no fix button`); else b.click(); await W(5); }
      for (const [g] of y.data.need) { if ($$('#toy .need')[y.data.need.findIndex(x => x[0] === g)].classList.contains('ok')) continue; const i = fs.findIndex(f => f.g === g && !f.bad); $(`#toy [data-x="on:${i}"]`).click(); await W(5); }
      $('#toy [data-x="serve"]').click(); },
    room: async y => { for (let i = 0; i < y.data.spots.length; i++) { const b = $(`#toy [data-x="${i}"]`); if (!b) return log.push(`room ${y.id}: no spot ${i}`); b.click(); await W(5); } },
    day: async () => { const PRESS = { sleep: 'bed:-1', active: 'active:1', strap: 'strap:-1', screen: 'screen:-1' }, IDS = ['sleep', 'naps', 'active', 'strap', 'screen'];
      for (let n = 0; n < 80; n++) { const off = $$('#toy .drules li').findIndex(li => li.classList.contains('off')); if (off < 0) break; const b = $(`#toy [data-x="${PRESS[IDS[off]]}"]`); if (!b || b.disabled) return log.push('day: stuck on ' + IDS[off]); b.click(); await W(2); } },
    windows: async y => { for (const q of y.data.asks) { $(`#toy [data-x="a:${q.a}"]`).click(); await W(5); $('#toy [data-x="next"]').click(); await W(5); } },
    sort: async y => { for (const c of y.data.cards) { if ($('#toy .scard p').textContent !== L(c.t)) log.push(`sort ${y.id}: card out of order`); $(`#toy [data-x="b:${c.b}"]`).click(); await W(5); $('#toy [data-x="next"]').click(); await W(5); } },
    cues: async y => { for (const u of y.data.turns) { if (opt.slip) { const wrong = y.data.acts.findIndex((_, k) => k !== u.a); $(`#toy [data-x="a:${wrong}"]`).click(); await W(5); if (!$('#toy .why.nope')) log.push(`cues ${y.id}: a wrong move says nothing`); } $(`#toy [data-x="a:${u.a}"]`).click(); await W(5); $('#toy [data-x="next"]').click(); await W(5); } },
    dress: async y => { const W8 = Object.fromEntries(y.data.wear.map(w => [w.id, w])), ids = y.data.wear.map(w => w.id);
      for (const r of y.data.rounds) { let want = null; for (let m = 0; m < 1 << ids.length && !want; m++) { const set = ids.filter((_, k) => m >> k & 1), sum = set.reduce((n, id) => n + W8[id].w, 0); if (sum >= r.lo && sum <= r.hi && !(r.no || []).some(x => set.includes(x))) want = set; }
        if (!want) return log.push(`dress ${y.id}: a round has no right answer`); $('#toy [data-x="feel"]').click(); await W(5); if (!$('#toy .why.nope')) log.push(`dress ${y.id}: the starting clothes already pass`);
        for (const id of ids) if (want.includes(id) !== r.start.includes(id)) { $(`#toy [data-x="w:${id}"]`).click(); await W(3); }
        $('#toy [data-x="feel"]').click(); await W(5); const nx = $('#toy [data-x="next"]'); if (!nx) return log.push(`dress ${y.id}: the right clothes were not accepted`); nx.click(); await W(5); } },
    rally: async y => { for (const u of y.data.turns) { $(`#toy [data-x="o:${u.opts.findIndex(o => o.v)}"]`).click(); await W(5); $('#toy [data-x="next"]').click(); await W(5); } },
  };
  async function play() { let guard = 0, n = 0; const kinds = {}, count = { mom: 0, toy: 0, chk: 0 };
    while (G.nextUp() && guard++ < 200) { const it = G.nextUp(); await goto('home'); const c = $('#cont'); if (!c) { log.push('no Continue button'); break; } c.click(); await settle();
      try {
        if (it.k === 'mom') { const m = find('mom', it.id); if (G.view() !== 'moment' || G.arg() !== it.id) log.push('moment not opened ' + it.id); if (!$('#mfr svg')) log.push('no picture ' + it.id);
          if (n === 0) { $(`[data-pick="${m.opts.findIndex(o => o.v === 'no')}"]`).click(); await W(5); if ($('#out .donebox')) log.push('a wrong choice ended the moment ' + it.id); }
          $(`[data-pick="${m.opts.findIndex(o => o.v === 'best')}"]`).click(); await W(10); if (!$('#out .donebox .advice')) log.push('no advice card ' + it.id); if (!G.M().mom[it.id]) log.push('moment not saved ' + it.id);
          /* every other choice can still be opened, and opening all three is rewarded once */
          if (n < 3) { const xp0 = G.M().xp, left = $$('[data-pick].peek'); if (left.length !== m.opts.length - (n === 0 ? 2 : 1)) log.push(`moment ${it.id}: ${left.length} choices left to open`); if (!$('#peek').textContent.trim()) log.push('no invitation to open the other choices ' + it.id);
            for (const b of left) { b.click(); await W(5); } if (G.M().read[it.id] !== (1 << m.opts.length) - 1) log.push('not every reason counted as read ' + it.id); if (G.M().xp <= xp0) log.push('no reward for reading every reason ' + it.id); if ($$('#mfr svg').length !== 1) log.push('picture lost after opening a choice ' + it.id);
            const x1 = G.M().xp; $$('[data-pick]')[0].click(); await W(5); if (G.M().xp !== x1) log.push('reading a reason twice was rewarded twice ' + it.id); } }
        else if (it.k === 'toy') { const y = find('toy', it.id); kinds[y.kind] = 1; if (G.view() !== 'toy' || G.arg() !== it.id) log.push('toy not opened ' + it.id); await SOLVE[y.kind](y); await W(10); if (!$('#out .donebox')) log.push('toy not solved ' + it.id); if (!G.M().toy[it.id]) log.push('toy not saved ' + it.id); }
        else { const s = live.find(x => x.id === it.id); if (G.view() !== 'check') log.push('check-up not opened ' + it.id); for (const q of s.check) { $(`[data-ans="${q.a}"]`).click(); await W(5); $('#qnext').click(); await W(5); } if (!$('.result.win')) log.push('check-up not passed ' + it.id); }
      } catch (e) { log.push(`EXC ${it.k}:${it.id} ${e.message}`); break; } n++; count[it.k === 'mom' || it.k === 'toy' ? it.k : 'chk']++; }
    const p = G.LB.progress(G.M(), G.STAGES), hub = JSON.parse(localStorage.getItem(G.HUB) || 'null');
    if (G.nextUp()) log.push('something is still left after playing everything');
    for (const [done, of] of p.parts) if (done !== of) log.push(`progress ${done}/${of}`);
    if (!hub || hub.v !== 1 || hub.pct !== 1 || hub.parts.length !== 3 || !hub.at) log.push('shared record wrong: ' + JSON.stringify(hub));
    return { items: n, count: `${count.mom} moments, ${count.toy} toys, ${count.chk} check-ups`, kinds: Object.keys(kinds).sort().join(' '), xp: G.M().xp, rank: G.LB.rank(G.M().xp).n[0], hubPct: hub && hub.pct }; }

  /* ---------- part 2: press everything ---------- */
  const shown = el => !!(el.offsetParent || el.getClientRects().length) && !el.disabled && el.getAttribute('aria-disabled') !== 'true';
  const hash = t => { let h = 7; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return h; };
  const snap = () => [location.hash, hash(main().innerHTML), main().textContent, $('header').textContent, dlg().open ? dlg().innerHTML : '', Math.round(scrollY), document.documentElement.dataset.size || '', $('.toast') ? $('.toast').textContent : '', $$('input, textarea').map(i => i.value).join('|'), codeWin() ? 'code window' : ''].join('\u0001');
  const BROKEN = /undefined|NaN|\[object|\bnull\b/;
  const textOk = where => { const t = main().innerText + '\n' + (dlg().open ? dlg().innerText : ''); const m = t.match(BROKEN) || (G.M().lang === 0 && t.match(/\b[a-z]+[A-Z][a-z]+[A-Za-z]*\b/)); if (m) log.push(`broken text "${m[0]}" at ${where}`); };
  const name = el => (el.getAttribute('aria-label') || el.textContent || el.id || el.className).trim().replace(/\s+/g, ' ').slice(0, 40);
  const TOPV = { home: 1, guide: 1, try: 1, saved: 1, her: 1 }; const SKIP = el => el.hasAttribute('data-drop') || (el.getAttribute('aria-current') && TOPV[G.view()]) || el.getAttribute('aria-pressed') === 'true' || (el.classList.contains('logo') && G.view() === 'home') || el.id === 'reset' || el.id === 'forget' || el.classList.contains('hub') || (el.tagName === 'A' && el.target === '_blank');
  /* The top left, on every screen: the game's mark and name; a button that goes home everywhere but on the home screen, where it is plain text.
     No way to the other games in the bar. The home screen, and only it, ends with the "More games" card. */
  const hubOk = where => { const f = $('header').firstElementChild, r = f.getBoundingClientRect(), home = G.view() === 'home', hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2), hubs = $$('.hub');
    if (!f.classList.contains('logo') || (home ? f.tagName === 'BUTTON' : f.dataset.go !== 'home') || $('header .hub')) log.push(`${where}: the top left is not the game's mark and name${home ? '' : ' as the way home'}, or the bar links to the other games`);
    else if (r.left > 23 || r.top > 14 || r.width < 35 || r.height < 35 || !f.contains(hit)) log.push(`${where}: the mark is not at the top left (${Math.round(r.left)}, ${Math.round(r.top)}, ${Math.round(r.width)} wide)`);
    if (home ? !(hubs.length === 1 && hubs[0].closest('main') && /^\.\.\/index\.html\?lang=(en|zh)$/.test(hubs[0].getAttribute('href')) && hubs[0].getBoundingClientRect().height >= 48) : hubs.length) log.push(`${where}: ${home ? 'the "More games" card is missing, too small or has the wrong link' : 'a link to the other games shows away from the home screen'}`);
    if (document.documentElement.scrollWidth > innerWidth) log.push(`${where}: the page scrolls sideways`); };
  let pressed = 0, jumps = 0, sheetsSeen = 0, codeSeen = 0;
  async function pressAll(v, a, prep) { const where = v + (a ? '/' + a : '');
    const open = async () => { await goto(v, a); if (prep) await prep(); await W(5); };
    await open(); textOk(where); hubOk(where); const list = () => $$('header button, header a, main button, main a, main [role="checkbox"], main summary').filter(shown).filter(el => !SKIP(el));
    const total = list().length;
    for (let k = 0; k < total; k++) { await open(); const el = list()[k]; if (!el) break;
      el.scrollIntoView({ block: 'center' }); await W(2); const y0 = Math.round(scrollY), v0 = G.view(), a0 = G.arg(), before = snap(), label = name(el), nx = el.id === 'nx', back0 = $('main [data-back]') ? $('main [data-back]').textContent : ''; await pace(); if (!el.isConnected) { log.push(`${where}: "${label}" was redrawn before it could be pressed`); continue; }
      /* a scripted click works even on a control that something else is drawn over, so look at what a finger would really hit */
      { const r = el.getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (hit && hit !== el && !el.contains(hit) && !hit.contains(el)) log.push(`COVERED ${where}: "${label}" is under "${name(hit.closest('button, a, nav, header, div') || hit) || hit.className || hit.tagName}"`); }
      el.click(); await settle(); pressed++;
      if (snap() === before && !(el.tagName === 'A' && el.getAttribute('href'))) { log.push(`DEAD ${where}: "${label}"`); continue; }
      textOk(`${where} after "${label}"`);
      if (codeWin()) { codeSeen++; $('#lwgx-close').click(); await W(5); if (codeWin()) log.push(`${where}: the progress code window does not close`); if (G.view() !== v0 || G.arg() !== a0) log.push(`${where}: the progress code window left the screen`); }
      else if (dlg().open) { sheetsSeen++; await pressSheet(`${where} > ${label}`); await closeAll(); if (G.view() !== v0 || G.arg() !== a0) log.push(`${where}: closing the sheet "${label}" left the screen`); else if (Math.abs(scrollY - y0) > 4) log.push(`${where}: the sheet "${label}" moved the page from ${y0} to ${Math.round(scrollY)}`); }
      else if (G.view() !== v0 || G.arg() !== a0) { jumps++; const b = $('main [data-back]'); const top = TOPV[G.view()];
        if (!b && !top) log.push(`NO WAY BACK ${where}: "${label}" went to ${G.view()}/${G.arg()}`);
        /* "Next" moves along the day and keeps the way back of the page it left: Back still goes to where that page was opened from */
        else if (b && nx) { const same = b.textContent === back0; b.click(); await settle(); if (!same || ['moment', 'toy', 'check'].includes(G.view())) log.push(`BACK WRONG ${where}: after "${label}" Back does not go to where the first page was opened from (${G.view()}/${G.arg()})`); }
        else if (b) { b.click(); await settle(); if (G.view() !== v0 || G.arg() !== a0) log.push(`BACK WRONG ${where}: "${label}" came back to ${G.view()}/${G.arg()}`); else if (Math.abs(scrollY - y0) > 4) log.push(`BACK SCROLL ${where}: "${label}" came back to ${Math.round(scrollY)}, started at ${y0}`); } } } }
  const inSheet = () => $$('button, a', dlg()).filter(shown).filter(el => !SKIP(el) && !el.hasAttribute('data-close') && !el.hasAttribute('data-opt'));
  async function pressSheet(where) { const n = inSheet().length;
    for (let k = 0; k < n; k++) { const el = inSheet()[k]; if (!el || !dlg().open) break; if (el.tagName === 'A') { if (!/^https:\/\//.test(el.href)) log.push(`${where}: link is not https`); continue; }
      const before = snap(), label = name(el), depth = G.sheets(); el.click(); await W(8); pressed++;
      if (snap() === before) log.push(`DEAD in sheet ${where}: "${label}"`);
      if (codeWin()) { codeSeen++; for (let w = 0; w < 50 && !$('#lwgx-what').textContent.trim(); w++) await W(20); if (!$('#lwgx-what').textContent.trim()) log.push('the progress code window is empty'); $('#lwgx-close').click(); await W(5); return; }
      if (!dlg().open) return; textOk(`${where} > ${label}`);
      if (G.sheets() > depth) { const up = G.sheets(), sb = $('[data-sback]', dlg()); if (!sb) log.push(`NO WAY BACK in sheet ${where}: "${label}" (press ${k}: ${depth} sheets, then ${up})`); else { sb.click(); await W(8); if (G.sheets() !== depth) log.push(`sheet back wrong ${where}: "${label}" (press ${k}: ${depth} sheets, ${up} after the press, ${G.sheets()} after Back)`); } } } }

  const press2 = async sel => { const a = $(sel); if (!a) return false; a.click(); await W(8); const b = $(sel); if (b) b.click(); await W(10); return true; };
  const empty = async () => { for (const k of Object.keys(G.M().fav)) delete G.M().fav[k]; await goto('her'); if (G.M().her.born || G.M().her.name || G.M().her.log.length) await press2('#forget'); $('header [data-set]').click(); await W(8); await press2('#reset'); await closeAll(); wipe(); };
  await empty(); if (Object.keys(G.M().mom).length || G.M().xp) log.push('could not start from an empty game');
  const out = { lang: G.M().lang ? 'zh' : 'en', width: innerWidth };
  if (opt.play !== false) { G.go('home'); Object.assign(out, await play()); }
  if (opt.press !== false) {
    const first = live[0], m1 = first.moments[0], toys = {}; for (const s of live) for (const y of s.toys) if (!toys[y.kind]) toys[y.kind] = y;
    const ask = q => async () => { const i = $('#gq'); i.value = q; i.dispatchEvent(new Event('input', { bubbles: true })); };
    /* try with her: one age with every card open, every age with the cards shut, a choice that finds nothing, and one activity opened by its address */
    const tryWith = (f, openAll) => async () => { G.M().tryf = { ...G.LB.tryBlank(), ...f }; G.refresh(); if (openAll) for (const d of $$('main .tw details')) d.open = true; };
    const noFit = (() => { for (const s of live) for (const a of G.LB.AIMS) for (const where of ['out', 'in', '']) for (const bare of [1, 0]) for (const quick of [1, 0]) { const f = { age: s.id, aims: [a.id], where, bare, quick }; if (!G.LB.tryList(G.STAGES, f).length) return f; } return null; })();
    const routes = [['home'], ['try', '', tryWith({ age: first.id }, true)], ['try', '', tryWith({})], ...(noFit ? [['try', '', tryWith(noFit)]] : []), ['try', live[live.length - 1].dos[0].id, tryWith({ age: first.id, aims: ['music'] })], ['guide', '', ask('')], ['guide', '', ask(G.M().lang ? '发烧' : 'fever')], ['guide', '', ask(G.M().lang ? '什么时候可以喝牛奶' : 'when can she drink milk?')], ['her'], ...G.STAGES.map(s => ['stage', s.id]), ['guide', live[live.length - 1].id, ask('')], ['saved'], ['quick'], ['quick', '', async () => { $('[data-qk="1"]').click(); }], ['moment', m1.id], ['moment', m1.id, async () => { $(`[data-pick="${m1.opts.findIndex(o => o.v === 'best')}"]`).click(); }],
      ...Object.values(toys).map(y => ['toy', y.id]), ...Object.values(toys).map(y => ['toy', y.id, async () => { await SOLVE[y.kind](y); }]), ['check', first.id], ['check', first.id, async () => { $('[data-ans="0"]').click(); }]];
    /* opt.only: ['home', 'her'] walks only those screens, for a quick look at one place; opt.skip: ['try'] leaves those out */
    for (const [v, a, prep] of routes.filter(r => (!opt.only || opt.only.includes(r[0])) && !(opt.skip || []).includes(r[0]))) { try { await pressAll(v, a, prep); } catch (e) { log.push(`EXC press ${v}/${a || ''} ${e.message}`); } }
    /* the search: a word finds answers, nonsense says so plainly, Clear brings the cards back */
    try { await goto('guide'); await ask(G.M().lang ? '蜂蜜' : 'honey')(); await W(4); if (!$$('#gres .res').length || !$('#gres mark')) log.push('search: nothing found for honey');
      if (!$('#gnorm').hidden) log.push('search: the cards are still shown under the answers');
      await ask('qqzzxx')(); await W(4); if ($$('#gres .res').length || !$('#gres .fnone')) log.push('search: nonsense should say that nothing was found'); textOk('search with nothing found');
      await ask(G.M().lang ? '发烧' : 'fever')(); await W(4); const x = $('#gres [data-qx]'); if (!x) log.push('search: no Clear button'); else { x.click(); await W(4); if ($('#gq').value || $('#gnorm').hidden || $$('#gres .res').length) log.push('search: Clear did not bring the cards back'); }
      for (const b of $$('#gquick [data-q]')) { b.click(); await W(2); if (!$$('#gres .res').length) log.push(`search: the quick question "${b.dataset.q}" finds nothing`); } await ask('')(); } catch (e) { log.push('EXC search ' + e.message); }
    /* try with her: every choice of age, purpose, place, "needs nothing" and "5 minutes" shows as many cards as it says, and an empty answer always offers a way on */
    try { const B = G.LB.tryBlank(), num = () => +(($('#twn') || {}).textContent || '').replace(/\D+/g, ''); let combos = 0, emptyN = 0;
      for (const age of ['', ...live.map(s => s.id)]) for (const aims of [[], ...G.LB.AIMS.map(a => [a.id]), ['music', 'dance']]) for (const where of ['', 'in', 'out']) for (const bare of [0, 1]) for (const quick of [0, 1]) { const f = { age, aims, where, bare, quick }; G.M().tryf = f; if (G.view() !== 'try') await goto('try'); else G.refresh(); combos++;
        const want = G.LB.tryList(G.STAGES, f).length, cards = $$('main .twlist > li').length, at = JSON.stringify(f);
        if (num() !== want || cards !== want) log.push(`try: ${at} says ${num()}, shows ${cards}, should be ${want}`);
        for (const b of $$('main [data-tf]')) { const i = +$('i', b).textContent, [k, v = ''] = b.dataset.tf.split(':'), p = k === 'age' ? { age: v } : k === 'aim' ? { aims: v ? [v] : [] } : k === 'where' ? { where: v } : { [k]: 1 }; if (i !== G.LB.tryCount(G.STAGES, f, p)) { log.push(`try: the count on "${name(b)}" is wrong for ${at}`); break; } }
        if (!want) { emptyN++; const nb = $$('main [data-near]'); if (!$('main .twnone') || !nb.length) log.push(`try: a blank page for ${at}`); else if (emptyN <= 40 || emptyN % 7 === 0) { const says = +nb[0].textContent.replace(/^.*\D(\d+)\D*$/, '$1'); nb[0].click(); await W(2); if (!$$('main .twlist > li').length) log.push(`try: the suggestion for ${at} leads to nothing`); else if ($$('main .twlist > li').length !== says) log.push(`try: the suggestion for ${at} promised ${says}, gave ${$$('main .twlist > li').length}`); } textOk('try, nothing fits'); } }
      if (combos !== 4 * 11 * 3 * 2 * 2) log.push('try: ' + combos + ' combinations walked');
      out.tryCombos = combos; out.tryEmpty = emptyN;
      /* real presses: each chip takes hold, two purposes add up, Clear puts everything back, and what was chosen is still there after leaving and after a new start */
      G.M().tryf = null; await goto('try'); const press = async k => { const b = $(`main [data-tf="${k}"]`); if (!b) { log.push('try: no chip ' + k); return; } b.click(); await W(4); }, kept = () => JSON.parse(localStorage.getItem(G.KEY)).tryf || {};
      if ($('main [data-tfclear]')) log.push('try: Clear is offered when nothing is chosen'); if (num() !== G.LB.tryList(G.STAGES, B).length) log.push('try: without a birthday, not every activity is shown');
      const a1 = live[1].id; await press('age:' + a1); if (kept().age !== a1 || $(`main [data-tf="age:${a1}"]`).getAttribute('aria-pressed') !== 'true') log.push('try: the age chip did not take hold');
      await press('aim:music'); const nm = num(); await press('aim:dance'); const nmd = num(); if ((kept().aims || []).join() !== 'music,dance') log.push('try: two purposes not kept: ' + (kept().aims || []).join()); if (nmd < nm || nmd !== G.LB.tryList(G.STAGES, { ...B, age: a1, aims: ['music', 'dance'] }).length) log.push('try: music or dance does not add up');
      await press('aim:music'); if ((kept().aims || []).join() !== 'dance') log.push('try: pressing a chosen purpose again does not take it off');
      await press('where:out'); await press('bare'); await press('quick'); const f1 = JSON.stringify(G.tryF()); if (!$('main [data-tfclear]')) log.push('try: no Clear button');
      await goto('her'); await goto('try'); if (JSON.stringify(G.tryF()) !== f1) log.push('try: the choice was lost after leaving the screen'); if ($(`main [data-tf="age:${a1}"]`).getAttribute('aria-pressed') !== 'true' || $('main [data-tf="quick"]').getAttribute('aria-pressed') !== 'true') log.push('try: the chips do not show the kept choice');
      if (JSON.stringify(G.LB.tryClean(kept(), G.STAGES)) !== f1) log.push('try: the choice is not in the saved record');
      $('main [data-tfclear]').click(); await W(4); if (G.LB.tryOn(G.tryF()) || num() !== G.LB.tryList(G.STAGES, B).length || $('main [data-tfclear]')) log.push('try: Clear did not put everything back');
      /* a tick is kept and shown on every copy of the card */
      const id0 = $('main .twlist [data-do]').dataset.do; if (G.M().dos[id0]) { delete G.M().dos[id0]; G.refresh(); } $(`main .do[data-id="${id0}"] .tick`).click(); await W(4); if (!G.M().dos[id0] || $(`main .do[data-id="${id0}"] .tick`).getAttribute('aria-checked') !== 'true') log.push('try: a tick is not kept'); $(`main .do[data-id="${id0}"] .tick`).click(); await W(4); if (G.M().dos[id0]) log.push('try: a tick cannot be taken off');
      /* her age chooses the age to start with; an age that is not written yet says so and shows everything */
      const born = m => { const d = new Date(); d.setMonth(d.getMonth() - m); return G.LB.iso(d); }, mid = s => Math.round((s.from + s.to) / 2);
      for (const s of live) { G.M().tryf = null; G.M().her.born = born(mid(s)); await goto('try'); if (G.tryF().age !== s.id || $(`main [data-tf="age:${s.id}"]`).getAttribute('aria-pressed') !== 'true') log.push(`try: at ${mid(s)} months the age filter starts at ${G.tryF().age || 'all'}`); if (!$(`main [data-tf="age:${s.id}"] small`)) log.push('try: her own age is not marked'); }
      G.M().her.born = born(3); await goto('try'); if (G.tryF().age || !$('main .twnote')) log.push('try: at 3 months it should show every age and say why'); textOk('try at 3 months');
      G.M().her.born = born(mid(live[0])); G.M().tryf = { age: '' }; await goto('try'); if (G.tryF().age) log.push('try: choosing all ages is not kept once her age is known');
      G.M().her.born = ''; G.M().tryf = null;
      /* the way in from an age keeps the way back, and a found activity opens with its card on top */
      await goto('stage', first.id); const pick = $('main [data-tryaim="sport"]'); if (!pick) log.push('try: no purpose chips inside an age'); else { pick.click(); await settle(); if (G.view() !== 'try' || G.tryF().age !== first.id || G.tryF().aims.join() !== 'sport') log.push('try: the purpose chip inside an age opens the wrong choice'); if (!$('main [data-back]')) log.push('try: no way back to the age'); }
      await goto('guide'); await ask(G.M().lang ? '躲猫猫' : 'peek-a-boo')(); await W(4); const hit = $('#gres [data-try]'); if (!hit) log.push('try: the search does not find an activity'); else { const id = hit.dataset.try; hit.click(); await settle(); if (G.view() !== 'try' || G.arg() !== id || !$(`main .twpin .do[data-id="${id}"] details[open]`)) log.push('try: a found activity does not open'); if (!$('main [data-back]')) log.push('try: no way back to the search'); }
      G.M().tryf = null; await goto('home');
    } catch (e) { log.push('EXC try ' + e.message); }
    /* the collection: save a moment, a card and a question, write a note, press everything, then take them out again */
    try { /* the walk above pressed Save on many things: start this part with nothing saved */
      for (const k of Object.keys(G.M().fav)) delete G.M().fav[k];
      await goto('moment', m1.id); const fb = $('main [data-fav]'); if (!fb) log.push('no save button on a moment'); else { fb.click(); await W(5); if (!G.M().fav['mom:' + m1.id]) log.push('a saved moment is not kept'); if (fb.getAttribute('aria-pressed') !== 'true') log.push('the save button does not show it is saved'); }
      await goto('guide', first.id); const chip = $('main [data-card]'); if (chip) { chip.click(); await W(8); const cb = $('.shtop [data-fav]', dlg()); if (!cb) log.push('no save button at the top of a card'); else { cb.click(); await W(5); if ($$('[data-fav].on', dlg()).length !== $$('[data-fav]', dlg()).length) log.push('the save buttons of a card disagree'); } await closeAll(); }
      for (const y of Object.values(toys)) { await goto('toy', y.id); const tb = $('main .ptop [data-fav]'); if (!tb) log.push(`no save button on the hands-on piece ${y.id}`); else if (y === Object.values(toys)[0]) { tb.click(); await W(5); } }
      await goto('check', first.id); const qb = $('main [data-fav]'); if (!qb) log.push('no save button on a check-up question'); else { qb.click(); await W(5); }
      G.M().tryf = null; await goto('try'); { const sm = $('main .twlist summary'); sm.click(); await W(4); const ab = $('main .twlist details[open] [data-fav]'); if (!ab) log.push('no save button on an activity'); else { ab.click(); await W(5); if (ab.getAttribute('aria-pressed') !== 'true') log.push('the save button of an activity does not show it is saved'); } }
      const kinds3 = Object.keys(G.M().fav).map(k => k.split(':')[0]).sort().join(' '); if (kinds3 !== 'card chk do mom toy') log.push('saved kinds: ' + kinds3);
      await goto('saved'); { const all = $('[data-svtab="all"]'); if (all && all.getAttribute('aria-pressed') !== 'true') { all.click(); await W(5); } } if ($$('details.sv').length !== 5) log.push(`the collection shows ${$$('details.sv').length} of 5`); for (const d of $$('details.sv')) if ($('.svbody', d).textContent.trim().length < 120) log.push('a saved thing has no answer with it: ' + $('summary b', d).textContent); const ta = $('main textarea[data-note]'); if (!ta) log.push('no note box in the collection'); else { $('details.sv').open = true; ta.value = 'note 1'; ta.dispatchEvent(new Event('input', { bubbles: true })); await W(5); if (!Object.values(G.M().fav).some(f => f.note === 'note 1')) log.push('a note is not kept'); }
      await pressAll('saved'); await pressAll('moment', m1.id); await pressAll('home');
      /* reset keeps the collection: it is hers, not progress */
      await goto('saved'); { const all = $('[data-svtab="all"]'); if (all && all.getAttribute('aria-pressed') !== 'true') { all.click(); await W(5); } } let guard = 0; while ($('main [data-drop]') && guard++ < 12) { const d = $('main [data-drop]'), n0 = Object.keys(G.M().fav).length; d.closest('details').open = true; d.click(); await W(5); if (Object.keys(G.M().fav).length === n0) { const d2 = $('main [data-drop]'); d2.closest('details').open = true; d2.click(); await W(5); if (Object.keys(G.M().fav).length === n0) { log.push('a saved thing cannot be taken out'); break; } } }
      if (Object.keys(G.M().fav).length) log.push('the collection is not empty after taking everything out'); if (!$('main .empty, main .fnone, main [data-go]')) log.push('the empty collection shows no way on'); textOk('empty collection');
    } catch (e) { log.push('EXC collection ' + e.message); }
    /* the quick round: ten cards, each to its side, then the score */
    try { await goto('quick'); const xp0 = G.M().xp; let n = 0; if (!$('.qkcard')) log.push('the quick round has no card'); else { while ($('[data-qk]') && n++ < 12) { const x = G.LB.deck(G.STAGES).find(d => L(d.n) === $('.qkcard > b').textContent); if (!x) { log.push('quick round: a card that is not in the deck'); break; } $(`[data-qk="${x.yes ? 1 : 0}"]`).click(); await W(4); if (!$('.qk.ok')) log.push('quick round: a right answer was marked wrong'); $('#qknext').click(); await W(4); }
        if (!$('.result') || G.M().quick.best !== 10 || G.M().xp !== xp0 + 10) log.push(`quick round: best ${G.M().quick.best}, points ${G.M().xp - xp0}`); await pressAll('quick', '', async () => { for (let k = 0; k < 10; k++) { $('[data-qk="0"]').click(); await W(2); $('#qknext').click(); await W(2); } }); } } catch (e) { log.push('EXC quick round ' + e.message); }
    /* Settings: every choice takes hold and can be put back */
    try { await goto('home'); $('header [data-set]').click(); await W(8); const keys = [...new Set($$('[data-opt]', dlg()).map(b => b.dataset.opt))]; if (keys.length < 3) log.push('Settings shows ' + keys.length + ' kinds of choice');
      for (const k of keys) { const was = String(G.M()[k]), other = $$(`[data-opt="${k}"]`, dlg()).find(b => b.getAttribute('aria-pressed') !== 'true'); if (!other) { log.push(`Settings: nothing else to choose for ${k}`); continue; } other.click(); await W(10); if (String(G.M()[k]) === was) log.push(`Settings: choosing another ${k} changes nothing`); if (!dlg().open) log.push(`Settings closed after choosing ${k}`);
        const back = $$(`[data-opt="${k}"]`, dlg()).find(b => String(b.dataset.v) === was); if (!back) log.push(`Settings: cannot put ${k} back`); else { back.click(); await W(10); if (String(G.M()[k]) !== was) log.push(`Settings: ${k} was not put back`); } }
      const x = $('[data-close]', dlg()); if (!x) log.push('Settings has no Close'); else { x.click(); await W(10); if (dlg().open) log.push('Close does not close Settings'); } } catch (e) { log.push('EXC settings ' + e.message); }
    /* the progress code: open it from Settings, copy this game's code, enter it again */
    try { await goto('home'); $('header [data-set]').click(); await W(8); const cb = $('[data-code]', dlg()); if (!cb) log.push('no progress code row in Settings'); else { cb.click(); await W(400); const d = codeWin(); if (!d) log.push('the progress code window did not open'); else { const code = $('#lwgx-code').value; if (!/^LWG\d-/.test(code)) log.push('no progress code shown'); const r = await LWG_CODE.read(code); if (!r.ok || r.games.join() !== 'learning-parenting') log.push('this game\'s code holds: ' + (r.games || []).join());
          $('#lwgx-in').value = 'LWG1-abc'; $('#lwgx-use').click(); await W(60); if (!$('#lwgx-imsg') || $('#lwgx-yes')) log.push('a broken code was not refused'); $('#lwgx-in').value = code; $('#lwgx-use').click(); await W(120); if (!$('#lwgx-yes')) log.push('a good code was not accepted'); else { $('#lwgx-no').click(); await W(20); if ($('#lwgx-yes')) log.push('Cancel does not cancel'); }
          $('#lwgx-close').click(); await W(10); if (codeWin()) log.push('the progress code window does not close'); } } } catch (e) { log.push('EXC progress code ' + e.message); }
    /* her page with a birthday and a measurement, then the two buttons that erase things */
    try { await goto('her'); const set = (id, val) => { const el = $('#' + id); el.value = val; el.dispatchEvent(new Event('change', { bubbles: true })); }; const d = new Date(); d.setMonth(d.getMonth() - 14); const born = G.LB.iso(d);
      set('hname', 'Mia'); set('hborn', born); await W(10); if (!G.M().her.born) log.push('her birthday not saved');
      $('#ld').value = G.LB.iso(new Date()); $('#lw').value = '9.6'; $('#lh').value = '76'; $('#ladd').click(); await W(10); if (G.M().her.log.length !== 1) log.push('measurement not saved');
      $('#lw').value = '99'; $('#ladd').click(); await W(10); if (G.M().her.log.length !== 1 || !$('#lmsg').textContent) log.push('an impossible weight was accepted');
      await pressAll('her'); await pressAll('home'); await pressAll('guide', '', ask(''));
      await goto('her'); const f = $('#forget'); f.click(); await W(5); if (!G.M().her.born) log.push('forget erased on the first press'); f.isConnected ? f.click() : $('#forget').click(); await W(10); if (G.M().her.born) log.push('forget did not erase');
      $('header [data-set]').click(); await W(8); const r = $('#reset'); r.click(); await W(5); const r2 = $('#reset'); if (!r2) log.push('reset vanished after one press'); else r2.click(); await W(10); if (Object.keys(G.M().mom).length) log.push('reset did not clear progress');
    } catch (e) { log.push('EXC her page ' + e.message); }
    Object.assign(out, { pressed, jumps, sheets: sheetsSeen, codeWindows: codeSeen });
  }
  await empty(); removeEventListener('hashchange', onNav); removeEventListener('error', onErr); removeEventListener('unhandledrejection', onErr);
  return { ...out, errs, problems: log.length, log: log.slice(0, 40) };
};
