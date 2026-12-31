/* Presses every control on every screen through the real page, in both languages, and checks how the game moves between screens.
   Paste this file into the browser console on the game's page (best with ?seed=3 in the address), then run:  await __walk()
   Run it at desktop width and again at 375 px and 320 px. It returns a report { errs, width, presses, jumps, screens, pictures, questions }.
   An empty errs list means every rule below held.

   1. No dead controls: pressing a control changes something on the screen (a choice that is already chosen is the one exception).
   2. An answer never changes the screen: the question stays where it is and shows its reason.
   3. Every deeper screen shows one way back (data-back), and it returns to the exact place the jump started from: the same screen, the same item, the same height on the page.
   4. The browser's own Back does the same, one press one step, and closes an open settings window first.
   5. Nothing is squeezed or cut: no sideways scrolling, no paragraph narrower than 140 px, no caption that runs off its picture or lies over another one,
      no "undefined" or "NaN" anywhere, and no control hidden under the sticky bar when it is scrolled to the top.
   6. Every lesson plate draws with each of its controls at both ends. Every proof can be played to its result; a wrong answer links to the plate that explains it.
   7. Every page of the brand book answers to all its controls, refuses to be signed while a check fails, and signs when all pass.
   9. Every icon and picture that is shown has room to draw in and draws something (a star icon once took its size from another feature's style and was all padding),
      and no card, button or list row holds an empty band more than 72 px high.
   8. Settings: language, theme and sound switch; the progress code window opens; Reset asks twice. The record for the home page is well formed.
  10. The way on: every result, every lesson end and every signed page offers the next step, also when a proof was not passed. Played from
      Take the job by pressing only that button, the game reaches every lesson, proof and brand book page once and ends in My studio, and it
      never stops at a sheet or at home on the way. Back from a step reached that way leads to the sheet the step belongs to.
  11. A sheet says what is done: a state on each of its steps, a tick on each picture that was opened and on each proof that was passed.
   The walk changes saved progress while it runs and puts the old progress back at the end. Reload the page afterwards. */
window.__walk = async function (opt = {}) {
  const A = window.__MYM__, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], LZ = A.LZ, TK = A.TK, BK = window.BOOK;
  const KEYS = [A.KEY, 'lwg:' + A.FOLDER], kept = KEYS.map(k => localStorage.getItem(k)), keptM = JSON.stringify(A.M);
  /* opt.part = [n, of]: only that share of the sheets and proofs; share 0 takes the top screens, the library, the brand book and the settings, share 1 plays the whole game by the one button */
  const [PN, PO] = opt.part || [0, 1], mine = i => i % PO === PN, P0 = PN === 0, P1 = PN === 1 % PO;
  const errs = [], rep = { errs, width: innerWidth, presses: 0, jumps: 0, screens: 0, pictures: 0, questions: 0, pages: 0 };
  const err = m => { if (errs.length < 80 && !errs.includes(m)) errs.push(m); };
  const onErr = e => err('script error: ' + e.message); addEventListener('error', onErr);
  const nap = ms => new Promise(r => setTimeout(r, ms)), main = () => $('main'), dlg = () => $('dialog:not(.lwgx)');
  const hash = s0 => { const s = s0.replace(/data:[a-z]+\/[^"')]{40,}/g, m => m.length + m.slice(-24)); let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; };
  const sig = () => { const a = A.arg() || {}; return A.view() + ':' + [a.id, a.tab, a.i, a.ch, a.pid, a.run ? a.run.pid : ''].map(x => (x == null ? '' : x)).join(','); };
  const snap = () => sig() + '§' + hash(main().innerHTML) + '§' + hash($('header').innerHTML) + '§' + (dlg() && dlg().open ? hash(dlg().innerHTML) : 0) + '§' + !!$('dialog.lwgx') + '§' + document.documentElement.dataset.theme + '§' + $$('main input[type=text]').map(i => i.value).join('|');
  const name = b => b.tagName.toLowerCase() + (b.id ? '#' + b.id : '') + (typeof b.className === 'string' && b.className ? '.' + b.className.trim().split(/\s+/).join('.') : '') + Object.keys(b.dataset).map(k => `[${k}=${b.dataset[k]}]`).join('') + ' "' + (b.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 26) + '"';
  const chosen = b => b.getAttribute('aria-pressed') === 'true' && b.closest('.ty-s, .bp-pick, .st-seg, .lb-parts') || b.getAttribute('aria-selected') === 'true' || ['true', 'page'].includes(b.getAttribute('aria-current'));
  const shown = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const ctrls = (root = main()) => $$('button, a[href], summary', root).filter(b => !b.disabled && shown(b));
  const lang = () => (A.M.lang ? 'zh' : 'en'), CAPF = [A.K.MONO, A.K.DISP, A.K.SANS];

  /* ---- rule 5: what a screen looks like ---- */
  const layout = tag => { const de = document.documentElement, W = innerWidth; rep.screens++; if (!/ · |answered|shown|passing|after every/.test(tag)) empty(tag); tag = `[${lang()} ${W}px] ${tag}`;
    if (de.scrollWidth > W + 1) { const bad = $$('body *').find(e => shown(e) && e.getBoundingClientRect().right > W + 1 && !e.closest('svg')); err(`${tag}: the page scrolls sideways (${de.scrollWidth} px wide)${bad ? ', pushed by ' + name(bad) : ''}`); }
    const txt = main().innerText; const m = txt.match(/.{0,20}(undefined|NaN|\[object ).{0,20}/); if (m) err(`${tag}: broken text "${m[0].replace(/\s+/g, ' ')}"`);
    for (const p of $$('main p, main li, main dd, main h1, main h2')) if (shown(p) && !p.querySelector('svg') && p.textContent.trim().length > 70 && p.getBoundingClientRect().width < 140) err(`${tag}: squeezed text (${Math.round(p.getBoundingClientRect().width)} px): "${p.textContent.trim().slice(0, 30)}"`);
    for (const b of ctrls()) { const r = b.getBoundingClientRect(); if (r.height < 28 && !b.closest('svg')) err(`${tag}: a control only ${Math.round(r.height)} px high: ${name(b)}`); }
    for (const fig of $$('main svg.k-fig')) { if (!shown(fig)) continue; rep.pictures++; const F = fig.getBoundingClientRect(), k = F.width / fig.viewBox.baseVal.width, boxes = [];
      /* measured on the screen, so captions inside moved or scaled groups are compared in the same space; lettering inside a drawn mark is not a caption */
      for (const t of $$('text', fig)) { if (t.ownerSVGElement !== fig || !t.textContent.trim() || !CAPF.includes(t.getAttribute('font-family')) || t.closest('[clip-path]')) continue; const b = t.getBoundingClientRect(), txt = t.textContent; if (!b.width) continue;
        if (b.left < F.left - 1.5 * k || b.right > F.right + 1.5 * k || b.top < F.top - 1.5 * k || b.bottom > F.bottom + 1.5 * k) err(`${tag}: a caption runs off its picture: "${txt.slice(0, 34)}"`);
        if (t.closest('.d-fig, [data-print]')) continue; /* text in the pictures of the drawing kit is not measured here: check-text.js looks for overlapping and squeezed letters, and no script looks for letters that are very small; [data-print] is small print on a pictured thing */
        if (+t.getAttribute('font-size') < 8) err(`${tag}: a caption of ${t.getAttribute('font-size')} px: "${txt.slice(0, 30)}"`); if (!t.closest('[transform*="rotate"]')) boxes.push([b, txt]); }
      for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const [a, ta] = boxes[i], [b, tb] = boxes[j], ox = Math.min(a.right, b.right) - Math.max(a.left, b.left), oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (ox > 3 * k && oy > 4.5 * k) err(`${tag}: two captions lie over each other: "${ta.slice(0, 22)}" and "${tb.slice(0, 22)}"`); } } };
  /* rule 9: icons that are all padding, and cards with a large empty band */
  const inner = g => { const r = g.getBoundingClientRect(), c = getComputedStyle(g), px = k => parseFloat(c[k]) || 0; return { left: r.left + px('paddingLeft') + px('borderLeftWidth'), right: r.right - px('paddingRight') - px('borderRightWidth'), top: r.top + px('paddingTop') + px('borderTopWidth'), bottom: r.bottom - px('paddingBottom') - px('borderBottomWidth') }; };
  const empty = tag => { tag = `[${lang()} ${innerWidth}px] ${tag}`;
    for (const g of $$('header svg, main svg, dialog[open] svg')) { if (g.ownerSVGElement || !shown(g)) continue; const b = inner(g), where = g.closest('button, a, li, article, figure, span, div'); let drawn = 1; try { const bb = g.getBBox(); drawn = bb.width > 0 || bb.height > 0; } catch (e) { /* not rendered */ }
      if (b.right - b.left < 2 || b.bottom - b.top < 2) err(`${tag}: an icon has no room to draw in (its box is ${Math.round(g.getBoundingClientRect().width)} px wide, all of it padding): svg.${g.getAttribute('class')} in ${where ? name(where) : '?'}`); else if (!drawn) err(`${tag}: a picture draws nothing: svg.${g.getAttribute('class')} in ${where ? name(where) : '?'}`); }
    for (const el of $$('main button, main a, main li, main article, main figure')) { if (!shown(el)) continue; const R0 = el.getBoundingClientRect(); if (R0.height < 96) continue; const spans = [];
      const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), rg = document.createRange(); for (let n = tw.nextNode(); n; n = tw.nextNode()) { if (!n.nodeValue.trim() || n.parentElement.closest('svg')) continue; rg.selectNodeContents(n); const r = rg.getBoundingClientRect(); if (r.height > 0 && r.width > 0) spans.push([r.top, r.bottom]); }
      for (const g of $$('svg, canvas, input, textarea, img', el)) { if (g.ownerSVGElement || !shown(g)) continue; const b = g.tagName.toLowerCase() === 'svg' ? inner(g) : g.getBoundingClientRect(); if (b.bottom - b.top >= 2 && b.right - b.left >= 2) spans.push([b.top, b.bottom]); }
      for (const g of $$('*', el)) { if (g.firstElementChild || g.closest('svg') || !shown(g) || g.textContent.trim()) continue; const c = getComputedStyle(g); if (c.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(c.borderTopWidth) > 0) { const r = g.getBoundingClientRect(); spans.push([r.top, r.bottom]); } }
      spans.sort((a, b) => a[0] - b[0]); let at = R0.top, gap = 0, where = 0; for (const [t, b] of spans) { if (t - at > gap) { gap = t - at; where = at - R0.top; } at = Math.max(at, b); } if (R0.bottom - at > gap) { gap = R0.bottom - at; where = at - R0.top; }
      if (gap > 72) err(`${tag}: an empty band ${Math.round(gap)} px high, ${Math.round(where)} px down inside ${name(el)}`); } };
  /* a control scrolled to the top of the page must not end up under the sticky bar */
  const cover = tag => { const y0 = scrollY; for (const b of ctrls().slice(0, 30)) { b.scrollIntoView({ block: 'start' }); const r = b.getBoundingClientRect(), el = document.elementFromPoint(Math.min(innerWidth - 2, r.left + r.width / 2), r.top + Math.min(r.height / 2, 12)); if (el && !b.contains(el) && !el.contains(b) && el.closest('header, .bb-bar, .bp-stage, .pf-stage')) err(`[${lang()} ${innerWidth}px] ${tag}: ${name(b)} is hidden under the sticky bar or picture when scrolled to the top`); } scrollTo(0, y0); };

  /* ---- rules 1 and 3: pressing one control ---- */
  const press = async (tag, b) => { b.scrollIntoView({ block: 'center' }); const s0 = snap(), g0 = sig(), t0 = A.trail.length, y0 = scrollY, label = name(b); rep.presses++; b.click(); await 0;
    if (snap() === s0 && !chosen(b)) err(`[${lang()}] ${tag}: a dead control, nothing changed: ${label}`);
    if (A.trail.length > t0) { rep.jumps++; const bk = $('.bb-bar [data-back]'); if (!bk) return err(`[${lang()}] ${tag}: ${label} opened ${sig()} with no way back`);
      if (A.view() === 'lesson' || A.view() === 'page' || A.view() === 'story') layout(tag + ' → ' + sig());
      bk.click(); await 0; if (sig() !== g0) err(`[${lang()}] ${tag}: Back after ${label} led to ${sig()}, not to ${g0}`); else if (Math.abs(scrollY - y0) > 3) err(`[${lang()}] ${tag}: Back after ${label} returned to height ${Math.round(scrollY)}, not ${Math.round(y0)}`); } };
  const tidy = () => { const d = dlg(); if (d && d.open) d.close(); const x = $('dialog.lwgx'); if (x) { if (x.open) x.close(); x.remove(); } };
  /* press every control of a screen, one at a time, building the screen afresh each time */
  const sweep = async (tag, setup, skip) => { setup(); const n = ctrls().length; if (!n && !opt.quiet) err(`${tag}: no controls at all`); for (let i = 0; i < n; i++) { setup(); const b = ctrls()[i]; if (!b || (skip && skip(b))) continue; await press(tag, b); tidy(); } setup(); };
  /* a slider is moved to both ends; the picture must follow */
  const slide = (tag, host) => { for (const r of $$('input[type=range]', host)) { const fig = $('.ty-fig', host), id = r.dataset.c, seen = new Set(); for (const v of [r.min, r.max, (+r.min + +r.max) / 2]) { r.value = v; r.dispatchEvent(new Event('input', { bubbles: true })); seen.add(hash(fig.innerHTML + (($('.pf-checks, .bp-checks', host) || {}).innerHTML || ''))); layout(`${tag} · ${id}=${v}`); } if (seen.size < 2) err(`[${lang()}] ${tag}: slider ${id} moves nothing`); rep.presses += 3; } };
  const fresh = () => { const keep = { lang: A.M.lang, theme: 'light', sound: 0 }; A.M = Object.assign(JSON.parse(keptM), { xp: 0, read: {}, seen: {}, skip: {}, proofs: {}, book: {}, words: {}, seenStory: {} }, keep); A.save(); };
  /* a brand that passes every page of the book */
  const GOOD = () => Object.assign(BK.get(A.M), BK.DEF(), { sector: 0, name: 'Yarrow', kind: 4, g: 'moon', w: 12, ring: 0, rib: 0, box: 1, solid: 1, font: 0, wt: 700, hue: 280, sat: 60, lig: 35, cs: 1, ms: 24, x: 150, y: 150, voice: 'Slow tea for fast days', s1: 30, s2: 10, a4: 1, a6: 1 });
  /* answer the question on screen, rightly or wrongly, and press on */
  const answerQ = async right => { const run = A.arg(), q = run.qs[run.i]; if (q.t === 'pick') $$('.pf-opt')[right ? q.ans : (q.ans + 1) % q.opts.length].click(); else { if (right) Object.assign(run.st.s, q.sol); else $('[data-show]').click(); $('[data-hand]').click(); } await 0; const nx = $('[data-nextq]'); if (nx) nx.click(); await 0; rep.presses += 2; };
  const playProof = async right => { let g = 0; while (A.view() === 'proof' && g++ < 40) await answerQ(right); };
  const readAll = () => { for (const id of LZ.ORDER) A.M.read[id] = 1; A.M.proofs['good/fix'] = 3; A.save(); };

  try {
    A.M.sound = 0;
    /* ---- rule 4 first, at a person's pace: browsers ignore history calls that come too fast ---- */
    fresh(); readAll(); A.go('home'); await nap(120);
    scrollTo(0, 300); const yHome = scrollY; A.jump('sheet', { id: 'good' }); await nap(120); A.jump('lesson', { id: 'good', i: 1 }); await nap(120);
    history.back(); for (let i = 0; i < 40 && sig() !== 'sheet:good,,,,,'; i++) await nap(50); if (sig() !== 'sheet:good,,,,,') err('browser Back from a lesson led to ' + sig() + ', not to its sheet');
    history.back(); for (let i = 0; i < 40 && A.view() !== 'home'; i++) await nap(50); await nap(100); if (A.view() !== 'home') err('browser Back from a sheet led to ' + sig() + ', not home'); else if (Math.abs(scrollY - yHome) > 3) err(`browser Back returned home at height ${Math.round(scrollY)}, not ${Math.round(yHome)}`);
    A.jump('sheet', { id: 'kinds' }); await nap(120); $('#set').click(); await nap(60); history.back(); for (let i = 0; i < 40 && dlg().open; i++) await nap(50); if (dlg().open) err('browser Back did not close the settings window'); if (A.view() !== 'sheet') err('browser Back with settings open left the sheet for ' + sig());
    $('.bb-bar [data-back]').click(); await nap(250); if (A.view() !== 'home') err('the way back from a sheet led to ' + sig());

    /* from here on history is played by a stand-in, so thousands of presses in a few seconds are not throttled by the browser */
    const H = { p: history.pushState, b: history.back, g: history.go }; history.pushState = () => {}; history.back = history.go = () => dispatchEvent(new PopStateEvent('popstate'));
    try {
      for (const lg of opt.langs || [0, 1]) { fresh(); A.M.lang = lg; A.save(); A.go('home');
        if (P0) {
        /* the way out to the other games: one card, the last thing in the content of the home page, and nowhere else. The top left holds the game's own mark: words at home, a button to the home page on every other screen */
        const hubs = $$('a.hub'), hub = hubs[0]; if (hubs.length !== 1 || !main().contains(hub) || hub.getAttribute('href') !== `../index.html?lang=${lg ? 'zh' : 'en'}`) err('the More games card is missing on the home page, stands twice or points to ' + (hub && hub.getAttribute('href')));
        else { const b = hub.getBoundingClientRect(); if (ctrls().pop() !== hub) err('More games is not the last thing on the home page'); if (b.height < 48 || b.width < main().clientWidth * .8 - 60) err(`More games is only ${Math.round(b.width)} by ${Math.round(b.height)} px`); }
        const first = () => ctrls($('header'))[0]; if ($('header .tb-home') || !$('header .tb-brand') || !$('header .tb-brand b').getBoundingClientRect().width) err('the top left of the home page is not the plain name of the game');
        for (const [v, a] of [['lib'], ['book'], ['sheet', { id: 'kinds' }], ['lesson', { id: 'good', i: 1 }]]) { tidy(); A.go('home'); if (a) A.jump(v, a); else A.go(v); if ($('a.hub')) err(`More games is shown on ${v}, away from the home page`); const h = first(); if (!h || !h.matches('.tb-home')) { err(`the first control on ${v} is not the game's home button`); continue; } h.click(); await 0; if (A.view() !== 'home') err(`the home button on ${v} led to ${sig()}`); }
        tidy(); A.go('home');
        if (document.documentElement.lang !== (lg ? 'zh-CN' : 'en')) err('the page language is ' + document.documentElement.lang);
        /* the top bar and the three top screens */
        /* the top bar, pressed from a deeper screen so that every one of its buttons has somewhere to go */
        for (let i = 0; i < 12; i++) { tidy(); A.go('home'); A.jump('sheet', { id: 'kinds' }); const b = ctrls($('header'))[i]; if (!b) break; const s0 = snap(); b.click(); await 0; rep.presses++; if (snap() === s0) err(`[${lang()}] top bar: a dead control: ${name(b)}`); if (A.trail.length && !(dlg() && dlg().open)) err(`[${lang()}] top bar: ${name(b)} left a trail behind on a top screen`); }
        tidy(); for (const [v, sel] of [['home', '[data-go="home"]'], ['lib', '[data-go="lib"]'], ['book', '[data-go="book"]']]) { A.go(v === 'home' ? 'lib' : 'home'); $('header ' + sel).click(); await 0; if (A.view() !== v) err(`top bar: ${sel} led to ${sig()}`); }
        A.go('home'); layout('home, new'); cover('home'); await sweep('home, new', () => { tidy(); fresh(); A.M.lang = lg; A.go('home'); }, b => b.matches('a.hub'));
        /* the lesson stands before the proof: Take the job opens the lesson, Skip leads to the proof */
        fresh(); A.M.lang = lg; A.go('home'); $('main [data-proof="good/fix"]').click(); await 0; if (A.view() !== 'lesson' || !$('[data-then]')) err('Take the job did not open the lesson first'); else { $('.lz-skip').click(); await 0; if (A.view() !== 'proof') err('Skip the lesson did not lead to the proof'); if (!A.M.skip.good) err('skipping the lesson was not remembered'); }
        readAll(); A.go('home'); layout('home, job done'); await sweep('home, job done', () => { tidy(); A.go('home'); }, b => b.matches('a.hub'));
        }
        /* each sheet and its lesson */
        readAll(); for (const c of LZ.CH.filter((x, i) => mine(i))) { const z = LZ.T[c.id]; if (!z) { err('no lesson for sheet ' + c.id); continue; }
          const toSheet = () => { tidy(); /* from the library: home draws every cover, which is slow */ A.go('lib'); A.jump('sheet', { id: c.id }); }; toSheet(); layout('sheet ' + c.id); cover('sheet ' + c.id); await sweep('sheet ' + c.id, toSheet);
          for (let i = 0; i < z.plates.length; i++) { const p = z.plates[i], tag = `plate ${c.id}/${p.id}`, toPlate = () => { toSheet(); A.jump('lesson', { id: c.id, i }); }; toPlate(); layout(tag); if (i === 0) cover(tag);
            slide(tag, $('.lz-pic')); for (const b of $$('.lz-ctl button')) { const f0 = hash($('.ty-fig').innerHTML + $('.lz-note').textContent); b.click(); rep.presses++; if (hash($('.ty-fig').innerHTML + $('.lz-note').textContent) === f0 && !chosen(b)) err(`[${lang()}] ${tag}: control ${name(b)} changes nothing in the picture`); layout(tag + ' · ' + name(b)); }
            if ((p.ctl || []).some(x => x.k === 'xy')) { const f = $('.ty-fig'), f0 = hash(f.innerHTML); f.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); f.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true })); if (hash(f.innerHTML) === f0) err(`[${lang()}] ${tag}: the point on the picture does not move`); }
            if (i === 0 || i === z.plates.length - 1 || opt.full) await sweep(tag, toPlate, b => b.closest('.lz-ctl')); } }
        /* each proof, played through */
        for (const pr of TK.all().filter((x, i) => mine(i))) { const key = pr.ch + '/' + pr.id; tidy(); A.go('lib'); A.jump('sheet', { id: pr.ch }); const start = $(`main [data-proof="${key}"]`); if (!start) { err('no start button for proof ' + key); continue; } start.click(); await 0; if (A.view() !== 'proof') { err(`proof ${key} did not start: ${sig()}`); continue; }
          const run = A.arg();
          for (let qi = 0; qi < run.qs.length; qi++) { const q = run.qs[qi], tag = `proof ${key} q${qi + 1} (${q.task})`; rep.questions++; layout(tag); if (qi === 0) cover(tag);
            if (qi === 0) await press(tag, $('[data-peek]'));
            if (q.t === 'pick') { const os = $$('.pf-opt'); if (os.length !== q.opts.length) err(`${tag}: ${os.length} options on screen`); const pick = qi % 2 ? (q.ans + 1) % q.opts.length : q.ans; os[pick].click(); await 0; rep.presses++;
              if (A.view() !== 'proof' || A.arg().i !== qi) err(`${tag}: an answer changed the screen to ${sig()}`); if (!$('.pf-verdict')) err(`${tag}: no reason shown after the answer`); if ($$('.pf-opt:not(:disabled)').length) err(`${tag}: options still open after the answer`);
              if (!!run.res[qi] !== (pick === q.ans)) err(`${tag}: marked ${run.res[qi]} for option ${pick}, the answer is ${q.ans}`); layout(tag + ' answered');
              const see = $('[data-see]'); if (!see) err(`${tag}: no link to the picture that explains it`); else { await press(tag, see); if (!$('.pf-verdict')) err(`${tag}: the reason was gone after coming back from the picture`); } }
            else { const bench = $('.pf-bench'); slide(tag, bench); for (const b of $$('.pf-ctl button', bench)) { const s0 = snap(); b.click(); rep.presses++; if (snap() === s0 && !chosen(b)) err(`[${lang()}] ${tag}: control ${name(b)} does nothing`); }
              if (q.ctl.some(x => x.k === 'xy')) { const f = $('.pf-stage'), f0 = hash(f.innerHTML); f.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); f.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true })); if (hash(f.innerHTML) === f0) err(`[${lang()}] ${tag}: the point on the picture does not move`); }
              $('[data-show]').click(); await 0; rep.presses++; if (!q.checks(run.st.s).every(k => k.ok)) err(`${tag}: Show me does not solve it`); layout(tag + ' shown'); $('[data-hand]').click(); await 0; rep.presses++;
              if (A.view() !== 'proof' || !$('.pf-verdict')) err(`${tag}: handing in a solved repair showed no reason`); }
            const nx = $('[data-nextq]'); if (!nx) { err(`${tag}: no button to go on`); break; } nx.click(); await 0; rep.presses++; }
          if (A.view() !== 'result') { err(`proof ${key} did not end in its result: ${sig()}`); continue; } layout('result ' + key); if (run.res.some(r => !r) && !$('.rs-miss [data-see]')) err(`result ${key}: a missed question has no link to its picture`); if (!$('.rs-go [data-onward]') || !$('.rs-go [data-proof-again]')) err(`result ${key}: it must offer both the next step and another run`);
          for (let i = 0; i < 2; i++) { const b = $$('.rs-miss [data-see]')[i]; if (b) await press('result ' + key, b); } const back = $('.bb-bar [data-back]'); if (!back) err(`result ${key}: no way back`); else { back.click(); await 0; if (sig() !== `sheet:${pr.ch},,,,,`) err(`result ${key}: Back led to ${sig()}, not to the sheet`); } }
        if (P1) { /* rule 10: the way on */
        { const F = window.FLOW, here = () => `[${lang()} ${innerWidth}px] the way on`;
          /* a proof that was not passed still leads on, straight into the next proof, and Back from there leads to the sheet */
          fresh(); A.M.lang = lg; A.go('home'); A.jump('sheet', { id: 'kinds' }); $('main [data-proof="kinds/name"]').click(); await 0; if (A.view() === 'lesson') { $('.lz-skip').click(); await 0; } await playProof(false);
          if (A.view() !== 'result' || A.arg().s !== 0) err(`${here()}: a proof answered wrongly did not end in a failed result: ${sig()}`); else { layout('result, not passed'); const on = $('.rs-go [data-onward]'); if (!on) err(`${here()}: a failed result offers no next step`); else { on.click(); await 0; rep.presses++;
            if (A.view() !== 'proof' || A.arg().pid !== 'brief') err(`${here()}: the next step after a failed kinds/name led to ${sig()}, not to the proof kinds/brief`); $('.bb-bar [data-back]').click(); await 0; if (sig() !== 'sheet:kinds,,,,,') err(`${here()}: Back from the next proof led to ${sig()}`); } }
          /* a step of another sheet: Back leads to that sheet, not to the one that was left */
          fresh(); A.M.lang = lg; readAll(); A.M.proofs['kinds/name'] = 3; if (BK) for (const pg of BK.PAGES.filter(x => x.ch === 'kinds')) A.M.book[pg.id] = 1; A.go('home'); A.jump('sheet', { id: 'kinds' }); $('main [data-proof="kinds/brief"]').click(); await 0; await playProof(true);
          { const on = $('.rs-go [data-onward]'), want = F.after(A.M, { k: 'proof', ch: 'kinds', id: 'brief' }); if (A.view() !== 'result' || !on) err(`${here()}: no next step after the last proof of a sheet: ${sig()}`); else { on.click(); await 0; rep.presses++; const got = A.view() === 'proof' ? A.arg().ch : (A.arg() || {}).id;
            if (A.view() === 'sheet' || A.view() === 'home' || got !== want.ch) err(`${here()}: after the last proof of sheet kinds the game went to ${sig()}, not into sheet ${want.ch}`); $('.bb-bar [data-back]').click(); await 0; if (sig() !== `sheet:${want.ch},,,,,`) err(`${here()}: Back from a step of the next sheet led to ${sig()}, not to sheet ${want.ch}`); } }
          /* the whole game by the one button, from Take the job to My studio */
          fresh(); A.M.lang = lg; A.go('home'); $('main [data-proof="good/fix"]').click(); await 0; const done = []; let g = 0;
          while (A.view() !== 'book' && g++ < 300) { const v = A.view(), a = A.arg();
            if (v === 'lesson') { const n = LZ.T[a.id].plates.length; let h = 0; while (A.arg().i < n - 1 && h++ < 40) { $('[data-step="1"]').click(); await 0; rep.presses++; } const b = $('.lz-nav [data-then], .lz-nav [data-proof], .lz-nav [data-onward]'); if (!A.M.read[a.id]) err(`${here()}: lesson ${a.id} was stepped through and is not marked read`); if (!b) { err(`${here()}: the last picture of lesson ${a.id} has no button that leads on`); break; } done.push('lesson:' + a.id + ':'); b.click(); await 0; }
            else if (v === 'proof') { const key = a.ch + '/' + a.pid; await playProof(true); const on = $('.rs-go [data-onward]'); if (A.view() !== 'result' || !on) { err(`${here()}: proof ${key} ended in ${sig()} with no next step`); break; } if (!A.arg().s) err(`${here()}: proof ${key} answered rightly was not passed`); done.push('proof:' + a.ch + ':' + a.pid); if (g % 9 === 0) layout('result ' + key + ', passed'); on.click(); await 0; }
            else if (v === 'page') { GOOD(); A.draw(); $('[data-bsign]').click(); await 0; const on = $('.bp-main [data-onward]'); if (!on) { err(`${here()}: the signed page ${a.id} has no button that leads on`); break; } if (g % 4 === 0) layout('brand book ' + a.id + ', signed'); done.push('page:' + BK.find(a.id).ch + ':' + a.id); on.click(); await 0; }
            else { err(`${here()}: the game stopped at ${sig()} after ${done[done.length - 1]}`); break; } rep.presses++; }
          const all = F.all().map(F.key), miss = all.filter(k => !done.includes(k)); if (A.view() !== 'book') err(`${here()}: it did not end in My studio but at ${sig()}`); if (miss.length) err(`${here()}: ${miss.length} steps were never reached: ${miss.slice(0, 5).join(' ')}`); if (new Set(done).size !== done.length) err(`${here()}: a step came twice`);
          /* rule 11: what a sheet says about itself */
          fresh(); A.M.lang = lg; A.go('home'); A.jump('sheet', { id: 'form' }); if ($$('.sh-plates .sh-ck.on').length || $$('.sh-tag.done').length || !$('.sh-next [data-onward]')) err(`[${lang()}] sheet form, new: it shows something as done, or offers no next step`);
          A.jump('lesson', { id: 'form', i: 2 }); $('.bb-bar [data-back]').click(); await 0; if ($$('.sh-plates .sh-ck.on').length !== 1 || !$$('.sh-plates li')[2].classList.contains('on') || !$('.sh-steps li.part')) err(`[${lang()}] sheet form: one opened picture is not shown as one tick and a step part done`); layout('sheet form, part read');
          const nP = LZ.T.form.plates.length; A.M.read.form = 1; A.M.proofs['form/eye'] = 2; A.draw(); if ($$('.sh-plates .sh-ck.on').length !== nP || $$('.sh-proofs .sh-ck.on').length !== 1 || $$('.sh-tag.done').length !== 1 || !$('.sh-tag.part')) err(`[${lang()}] sheet form: a read lesson and one passed proof are not shown as such`); layout('sheet form, lesson read');
          for (const pr of TK.P.form) A.M.proofs['form/' + pr.id] = 3; if (BK) for (const pg of BK.PAGES.filter(x => x.ch === 'form')) A.M.book[pg.id] = 1; A.draw(); if ($$('.sh-tag.done').length !== $$('.sh-step').length || !$('.sh-next.done [data-onward]')) err(`[${lang()}] sheet form, finished: not every step says done, or no button leads to the next sheet`); else { layout('sheet form, finished'); $('.sh-next [data-onward]').click(); await 0; if (A.view() !== 'sheet' || A.arg().id === 'form') err(`[${lang()}] sheet form, finished: the next button led to ${sig()}`); }
          readAll(); }
        }
        if (P0) { /* the library */
        for (const tab of ['rules', 'people', 'words']) { const toTab = () => { tidy(); A.go('lib'); const b = $(`[data-tab="${tab}"]`); if (b) b.click(); }; toTab(); if (!$(`[data-tab="${tab}"][aria-selected="true"]`)) { err('library tab ' + tab + ' does not open'); continue; } layout('library ' + tab); cover('library ' + tab); await sweep('library ' + tab, toTab); }
        if (window.STORIES) for (const s of STORIES.ALL) { const toStory = () => { tidy(); A.go('lib'); $('[data-tab="people"]').click(); A.jump('story', { id: s.id }); }; toStory(); layout('story ' + s.id); if (s === STORIES.ALL[0]) { cover('story'); await sweep('story ' + s.id, toStory); } }
        /* my studio and the brand book */
        A.go('book'); layout('my studio'); cover('my studio'); await sweep('my studio', () => { tidy(); A.go('book'); });
        fresh(); A.M.lang = lg; A.go('book'); layout('my studio, new'); await sweep('my studio, new', () => { tidy(); A.go('book'); }); readAll();
        if (BK) for (const p of BK.PAGES) { const tag = 'brand book ' + p.id, toPage = () => { tidy(); A.go('book'); A.jump('page', { id: p.id }); }; A.M.book = {}; toPage(); rep.pages++; layout(tag); cover(tag);
          $('[data-bsign]').click(); await 0; if (A.M.book[p.id] != null) err(`${tag}: it could be signed while ${BK.get(A.M) && p.checks(BK.get(A.M), lg).filter(k => !k.ok).length} checks fail`); else if (!$('.bp-msg').textContent.trim()) err(`${tag}: signing with failing checks said nothing`);
          slide(tag, $('.bp-main')); for (const b of $$('.bp-ctl button, .bp-pick button, [data-bsug]')) { const s0 = snap(); b.click(); rep.presses++; if (snap() === s0 && !chosen(b)) err(`[${lang()}] ${tag}: control ${name(b)} does nothing`); }
          layout(tag + ' after every control');
          for (const inp of $$('.bp-main input[type=text]')) { const f0 = snap(); inp.value = inp.dataset.bk === 'voice' ? 'Slow tea for fast days' : 'Yarrow'; inp.dispatchEvent(new Event('input', { bubbles: true })); rep.presses++; if (snap() === f0) err(`${tag}: typing in ${inp.dataset.bk} changes nothing`); }
          if ((p.ctl ? p.ctl(BK.get(A.M)) : []).some(x => x.k === 'xy')) { const f = $('.bp-stage'), f0 = hash(f.innerHTML); f.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); if (hash(f.innerHTML) === f0) err(`${tag}: the point on the map does not move`); }
          GOOD();
          toPage(); layout(tag + ' passing'); if (!BK.pass(p, BK.get(A.M), lg)) err(`${tag}: the walk's good brand does not pass: ${p.checks(BK.get(A.M), lg).filter(k => !k.ok).map(k => k.id).join(', ')}`);
          $('[data-bsign]').click(); await 0; if (A.M.book[p.id] == null) err(`${tag}: it could not be signed with every check passing`);
          await sweep(tag, toPage, b => b.closest('.bp-x, .bp-ctl') || 'bsign' in b.dataset); A.M.book.v = BK.DEF(); }
        /* settings */
        tidy(); A.go('home'); $('#set').click(); await 0; if (!dlg().open) err('the settings window did not open');
        else { for (const b of $$('[data-s]', dlg())) { const [k, v] = b.dataset.s.split(':'); $(`[data-s="${k}:${v}"]`, dlg()).click(); await 0; rep.presses++; if (String(A.M[k]) !== v) err(`settings: ${k} did not become ${v}`); if (k === 'theme' && document.documentElement.dataset.theme !== v) err('settings: the theme did not change on the page'); if (k === 'lang' && document.documentElement.lang !== (+v ? 'zh-CN' : 'en')) err('settings: the language did not change on the page'); }
          $(`[data-s="lang:${lg}"]`, dlg()).click(); $('[data-s="theme:dark"]', dlg()).click(); tidy(); A.go('home'); layout('home, dark'); A.jump('sheet', { id: 'good' }); layout('sheet, dark'); A.go('home'); $('#set').click(); $('[data-s="theme:light"]', dlg()).click(); $(`[data-s="lang:${lg}"]`, dlg()).click(); $('[data-s="sound:0"]', dlg()).click();
          $('#pc', dlg()).click(); await 0; rep.presses++; if (!$('dialog.lwgx')) err('settings: the progress code window did not open'); else { const x = $('dialog.lwgx'); if (!x.textContent.trim()) err('the progress code window is empty'); $('#lwgx-close', x).click(); if ($('dialog.lwgx')) err('the progress code window did not close'); }
          $('#set').click(); await 0; A.M.xp = 55; const rs = $('#rs', dlg()); rs.click(); await 0; if (A.M.xp !== 55) err('settings: Reset wiped progress on the first press'); if (!rs.dataset.sure) err('settings: Reset did not ask to be pressed again'); $('#rs', dlg()).click(); await 0; if (A.M.xp !== 0) err('settings: Reset did not clear progress'); if (A.M.lang !== lg) err('settings: Reset changed the language'); tidy(); }
        /* the record the home page reads */
        readAll(); const rec = JSON.parse(localStorage.getItem('lwg:' + A.FOLDER) || 'null');
        if (!rec || rec.v !== 1 || !(rec.pct >= 0 && rec.pct <= 1) || !Array.isArray(rec.parts) || !rec.parts.every(p => Array.isArray(p[0]) && p[0].length === 2 && p[1] >= 0 && p[2] > 0 && p[1] <= p[2]) || !Array.isArray(rec.rank) || typeof rec.xp !== 'number' || !('at' in rec)) err('the progress record for the home page is malformed: ' + JSON.stringify(rec).slice(0, 160));
        }
      }
    } finally { history.pushState = H.p; history.back = H.b; history.go = H.g; }
  } catch (e) { err('the walk itself stopped: ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e)); }
  finally { tidy(); removeEventListener('error', onErr); A.M = JSON.parse(keptM); KEYS.forEach((k, i) => (kept[i] == null ? localStorage.removeItem(k) : localStorage.setItem(k, kept[i]))); }
  return rep;
};
