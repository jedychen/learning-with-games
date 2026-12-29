/* Presses every button on every screen in a headless Chrome and says what it found. Nothing to install.
     node scripts/walk.js              the whole walk: phone in both languages, desktop, and a look at 320 px
     node scripts/walk.js phone en     one device (phone | desk | narrow) and one language
     node scripts/walk.js phone en me  one screen only (the names are in SCENES below)
   For each thing that can be pressed it checks: the middle of it is really on top (nothing covers it), pressing it
   changes something a person can see, a jump to another screen leaves a way back that returns to where it started,
   and no error is thrown. For each screen: nothing is wider than the window, the link to all games is at the top left,
   and the record the home page reads is in storage. Exit code 1 when something is wrong. */
const path = require('path'), { open } = require('./chrome.js');
const URL = 'file://' + path.join(__dirname, '..', 'index.html'), DAY = '2026-12-30', KEY = 'show-up';
const DIM = { phone: [390, 800, true], narrow: [320, 640, true], desk: [1280, 860, false] };

/* ---- saved games to start from ---- */
const prof = { exp: 'new', goals: ['fat', 'muscle'], focus: ['arms', 'chest', 'core'], wdays: [0, 2, 4], mins: 30, gear: ['db'], db: [5, 8], limits: [], order: 'sets' };
const sets = (list, w) => list.map(([m, r, own]) => (m === 'plank' ? { m, s: r, e: 2 } : { m, r, ...(own || w ? { w: own || w } : {}), e: 2 }));
const sess = (d, id) => ({ d, at: Date.parse(d + 'T18:00:00'), sess: id, dur: 1500, sets: id === 'A'
  ? sets([['goblet', 10], ['goblet', 10], ['row', 10], ['row', 9], ['floorpress', 12], ['floorpress', 12], ['curl', 10], ['curl', 9], ['plank', 30], ['plank', 28]], 5)
  : sets([['rdl', 10], ['rdl', 10], ['floorpress', 11], ['floorpress', 10], ['row', 10], ['row', 10], ['triext', 10], ['triext', 9]], 5) });
const base = { v: 1, size: 0, snd: 0, vib: 0, unit: 'kg', intro: 1, screen: { a: {}, lvl: 'ok', at: 1 }, prof, planAt: Date.parse('2026-12-20T10:00:00'), seen: { squat: 1, goblet: 1, plank: 1 }, lessons: { start: { done: 1 }, week: { done: 1 } }, xp: 255, ramp: null, tier: {}, kg: 0, easy: 0, live: null, auto: 0, voice: 0 };
/* someone who trains at home and at a gym, with movements of their own, a sore knee, the voice and hands-free on */
const prof2 = { ...prof, exp: 'some', gear: ['db', 'gym'], limits: ['knee'], fav: ['pushup', 'pulldown', 'curl', 'goblet', 'plank'] };
const SEEDS = { none: null, fresh: { ...base, log: [], xp: 0, seen: {}, lessons: {} },
  mid: { ...base, log: [sess('2026-12-21', 'A'), sess('2026-12-23', 'B'), sess('2026-12-25', 'A'), sess('2026-12-28', 'B'), { d: '2026-12-29', at: 2, kind: 'walk', mins: 30 }] },
  gap: { ...base, log: [sess('2026-11-16', 'A'), sess('2026-11-18', 'B')] },
  two: { ...base, prof: prof2, log: [], auto: 1, voice: 1, snd: 1, place: 'gym' } };
/* the same player with the flat drawing chosen instead of the 3D body */
SEEDS.flat = { ...SEEDS.mid, fig3: 0 };

/* ---- the screens: [saved game, address, presses that lead there] ---- */
const P = (...sel) => sel.map(s => `await __W.press(${JSON.stringify(s)});`).join(' ');
const SETUP = '[data-act="setup"]', NEXT = '[data-act="wnext"]', START = '[data-act="start"]', SKIPW = '[data-act="gskipwarm"]', DONE = '[data-act="gdone"]', EFF = '.eff[data-arg="2"]';
/* let the timer that is running run out now */
const NOW = ' __SHOWUP__.M.live.end = Date.now() + 60; await __W.wait(420);';
/* the screens whose stage holds the 3D body */
const BODY_SCENES = ['move', 'moveFloor', 'goAuto', 'goAutoRun', 'goWarm', 'goReady', 'moveWalk'];
const SCENES = {
  welcome: ['none', '#/today', ''], setup0: ['none', '#/today', P(SETUP)],
  setup1: ['mid', '#/me', P(SETUP)], setup2: ['mid', '#/me', P(SETUP, NEXT)], setup3: ['mid', '#/me', P(SETUP, NEXT, NEXT)], setup4: ['mid', '#/me', P(SETUP, NEXT, NEXT, NEXT)],
  setup5: ['mid', '#/me', P(SETUP, NEXT, NEXT, NEXT, NEXT)], setup6: ['mid', '#/me', P(SETUP, NEXT, NEXT, NEXT, NEXT, NEXT)], setup7: ['mid', '#/me', P(SETUP, NEXT, NEXT, NEXT, NEXT, NEXT, NEXT)],
  today: ['mid', '#/today', ''], todayFresh: ['fresh', '#/today', ''], todayGap: ['gap', '#/today', ''], plan: ['mid', '#/plan', ''], moves: ['mid', '#/moves', ''],
  move: ['mid', '#/move/goblet', ''], moveFloor: ['mid', '#/move/pushup', ''], moveWalk: ['mid', '#/move/walk', ''],
  learn: ['mid', '#/learn', ''], lesson: ['mid', '#/lesson/spot', ''], lessonCheck: ['mid', '#/lesson/spot', 'await __W.until(\'[data-act="lnext"]\', \'.ans\');'], lessonAnswered: ['mid', '#/lesson/spot', 'await __W.until(\'[data-act="lnext"]\', \'.ans\'); await __W.press(\'.ans\');'],
  me: ['mid', '#/me', ''], log: ['mid', '#/log', ''], sources: ['mid', '#/sources', ''],
  goWarm: ['mid', '#/today', P(START)], goReady: ['mid', '#/today', P(START, SKIPW)], goLog: ['mid', '#/today', P(START, SKIPW, DONE)], goRest: ['mid', '#/today', P(START, SKIPW, DONE, EFF)],
  setup8: ['mid', '#/me', P(SETUP, NEXT, NEXT, NEXT, NEXT, NEXT, NEXT, NEXT)], setupLikes2: ['two', '#/me', P(SETUP, NEXT, NEXT, NEXT, NEXT, NEXT)], setupRev2: ['two', '#/me', P(SETUP, NEXT, NEXT, NEXT, NEXT, NEXT, NEXT, NEXT)],
  moveDraw: ['flat', '#/move/goblet', ''], goFlat: ['flat', '#/today', P(START, SKIPW)],
  today2: ['two', '#/today', ''], plan2: ['two', '#/plan', ''], brief: ['two', '#/brief', ''],
  /* hands-free: the lead-in, a counted set, the rest with the set already written down, and changing that set */
  goAuto: ['two', '#/today', P(START)], goAutoRun: ['two', '#/today', P(START, SKIPW) + NOW], goAutoRest: ['two', '#/today', P(START, SKIPW) + NOW + NOW], goFix: ['two', '#/today', P(START, SKIPW) + NOW + NOW + P('[data-act="gfix"]')],
  goDone: ['mid', '#/today', P(START, SKIPW) + ' await __W.finish();'], liveBar: ['mid', '#/today', P(START, SKIPW) + ' location.hash = "#/plan"; await __W.wait(200);']
};

/* ---- what runs inside the page ---- */
const IN_PAGE = `window.__W = (() => {
  const wait = ms => new Promise(r => setTimeout(r, ms)), $ = s => document.querySelector(s);
  const seen = e => { if (!e || !e.isConnected || (e.checkVisibility && !e.checkVisibility({ contentVisibilityAuto: true })) || (e.closest('details:not([open])') && !e.closest('summary'))) return false; const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > .05; };
  const scope = () => $('dialog[open]') || document;
  const list = () => [...new Set(scope().querySelectorAll('button, a[href], [data-act], input, select, textarea, summary, [role="button"]'))].filter(seen);
  const say = e => (e.tagName.toLowerCase() + (e.dataset.act ? ' ' + e.dataset.act + (e.dataset.arg ? ':' + e.dataset.arg : '') : '') + (e.id ? ' #' + e.id : '') + (e.type && e.tagName === 'INPUT' ? ' ' + e.type : '') + ' "' + (e.getAttribute('aria-label') || e.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 28) + '"');
  const kind = e => e.tagName + '|' + (e.dataset.act || '') + '|' + e.className.replace(/\\b(on|done|cur|sel|open)\\b/g, '').trim();
  /* what a person can see or what is saved: moving pictures and running clocks are left out, so only a real change counts */
  const sig = () => { const part = el => { if (!el) return ''; const c = el.cloneNode(true); c.querySelectorAll('svg.rg, .b3-cv, #gnum, #gof, #glive, #phl, #brl').forEach(e => e.remove()); c.querySelectorAll('.b3-slot').forEach(e => e.removeAttribute('data-t')); c.querySelectorAll('#gring').forEach(e => e.removeAttribute('style')); return c.innerHTML; };
    return [location.hash, document.body.className, document.documentElement.className + document.documentElement.getAttribute('style'), part($('header')), part($('main')), $('dialog[open]') ? 'open' + part($('dialog')) : '', localStorage.getItem('${KEY}'), [...document.querySelectorAll('input, select, textarea')].filter(e => e.id !== 'scrub').map(e => (e.type === 'checkbox' || e.type === 'radio' ? e.checked : e.value)).join(','), Math.round(scrollY / 8), document.activeElement && document.activeElement !== document.body ? say(document.activeElement) : '', window.__W_sound || 0, [...document.body.children].filter(e => !['HEADER', 'MAIN', 'SCRIPT', 'STYLE'].includes(e.tagName) && !e.matches('dialog.dlg')).map(e => e.outerHTML.length + (seen(e) ? 'v' : 'h')).join(',')].join('\\u0001'); };
  const press = async s => { const e = typeof s === 'string' ? [...document.querySelectorAll(s)].find(seen) : s; if (!e) throw new Error('nothing to press: ' + s); e.click(); await wait(30); };
  const until = async (s, stop) => { for (let i = 0; i < 30 && ![...document.querySelectorAll(stop)].some(seen); i++) await press(s); };
  const finish = async () => { for (let i = 0; i < 80; i++) { const v = __SHOWUP__.M.live; if (!v || v.st === 'done') return; const b = [...document.querySelectorAll('.eff[data-arg="2"], [data-act="gdone"], [data-act="gstart"], .gmain')].find(seen); if (b) b.click(); await wait(15); } };
  const look = () => { const hub = $('header a.hub'), hr = hub && hub.getBoundingClientRect(), rec = localStorage.getItem('lwg:learning-gym'); let ok = false; try { const r = JSON.parse(rec); ok = r.v === 1 && r.parts.length === 3 && r.pct >= 0 && r.pct <= 100; } catch (e) { ok = false; }
    return { hash: location.hash, sw: document.documentElement.scrollWidth, iw: innerWidth, hub: hub ? (seen(hub) ? (hr.left < 40 && hr.top < 30 ? hub.getAttribute('href') : 'not at the top left: ' + Math.round(hr.left) + ',' + Math.round(hr.top)) : 'hidden') : 'missing', first: hub ? hub === [...$('header').querySelectorAll('a, button')][0] : false, record: ok,
      wide: [...document.querySelectorAll('main *, header *, dialog[open] *')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > innerWidth + 1 || r.left < -1) && !e.closest('.scroll') && !e.closest('svg') && seen(e); }).slice(0, 4).map(e => say(e) + ' to ' + Math.round(e.getBoundingClientRect().right)),
      small: INNER_SMALL };
  };
  const probe = async (k, still) => { const els = list(), e = els[k], out = { what: e ? say(e) : '?', kind: e ? kind(e) : '' }; if (!e) { out.gone = true; return out; }
    if (e.disabled || e.getAttribute('aria-disabled') === 'true') { out.skip = 'off'; return out; }
    e.scrollIntoView({ block: 'center' }); await wait(20); const r = e.getBoundingClientRect(), top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (!top || !(e.contains(top) || top.contains(e) || (top.closest('label') && top.closest('label').contains(e)))) out.covered = top ? say(top) : 'outside the window';
    out.size = [Math.round(r.width), Math.round(r.height)];
    if (e.tagName === 'A' && !(e.getAttribute('href') || '').startsWith('#')) { const h = e.getAttribute('href'); out.skip = 'link'; out.href = h; if (!/^(https:\\/\\/|\\.\\.\\/index\\.html\\?lang=(en|zh)$)/.test(h)) out.bad = 'a link that leads nowhere known: ' + h; else if (/^https/.test(h) && (e.target !== '_blank' || !/noopener/.test(e.rel))) out.bad = 'an outside link must open in a new tab with rel noopener'; return out; }
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(e.tagName) && !['checkbox', 'radio', 'range'].includes(e.type)) { e.focus(); await wait(60); out.skip = 'field'; out.typing = document.body.classList.contains('typing'); out.barHidden = !seen($('.tabs')); e.blur(); return out; }
    const a0 = sig(); await wait(still ? 0 : 150); const a1 = sig(); out.moving = a0 !== a1; const h0 = location.hash;
    /* a slider: the picture must change in the same instant the slider moves */
    let slid = false; if (e.type === 'range') { const pic = () => [...document.querySelectorAll('svg.rg')].map(x => x.innerHTML).join('') + [...document.querySelectorAll('.b3-slot')].map(x => x.dataset.t + '|' + x.dataset.v).join(''), p0 = pic(); e.value = +e.value > +e.min + (+e.max - +e.min) / 2 ? e.min : e.max; e.dispatchEvent(new Event('input', { bubbles: true })); slid = pic() !== p0; e.dispatchEvent(new Event('change', { bubbles: true })); } else e.click();
    await wait(70); let b = sig(); if (b === a1) { await wait(160); b = sig(); } out.changed = b !== a1 || slid; out.hash = location.hash; out.dialog = !!$('dialog[open]') && !a1.includes('\\u0001open');
    if (!out.changed && !out.moving) out.already = e.matches('.on, .cur, [aria-pressed="true"], [aria-current], [aria-selected="true"], [aria-checked="true"]');
    if (location.hash !== h0) { const bk = [...document.querySelectorAll('[data-act="back"]')].find(seen), tabs = [...document.querySelectorAll('.tabs a, .tabs button')].some(seen), end = [...document.querySelectorAll('[data-act="gend"], [data-act="gmin"]')].some(seen);
      if (bk) { bk.click(); await wait(60); if (location.hash !== h0) out.noBack = 'Back went to ' + location.hash + ' instead of ' + h0; } else if (!tabs && !end) out.noBack = 'no way back from ' + location.hash; }
    return out; };
  return { wait, list: () => list().map(e => ({ what: say(e), kind: kind(e) })), el: k => list()[k], press, until, finish, look, probe, sig };
})();
/* the share sheet of a phone cannot open in a headless browser and would stop the page: opening it is counted instead */
try { Object.defineProperty(navigator, 'share', { configurable: true, value: () => { window.__W_sound = (window.__W_sound || 0) + 1; return Promise.resolve(); } }); } catch (e) { /* left as it is */ }
/* a sound that plays counts as something happening */
(() => { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const make = A.prototype.createOscillator; A.prototype.createOscillator = function () { window.__W_sound = (window.__W_sound || 0) + 1; return make.apply(this, arguments); }; })();`
  .replace('INNER_SMALL', `[...document.querySelectorAll('button, a[href], summary')].filter(seen).filter(e => { const r = e.getBoundingClientRect(); return (r.width < 30 || r.height < 30) && !e.closest('p, li p, .src, .lead, sup, .inline'); }).slice(0, 4).map(e => say(e) + ' ' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height))`);

const T0 = Date.now();
async function walk(dev, lang, press, names) { const [w, h, mobile] = DIM[dev], c = await open('about:blank', { w, h, mobile }), bad = [], notes = []; let pressed = 0, screens = 0;
  const u = `${URL}?lang=${lang}&today=${DAY}`, tag = `${dev} ${lang}`; let first = false;
  const load = async name => { const [seed, hash, js] = SCENES[name];
    if (!first) { await c.go(u + '#/today'); first = true; }
    /* one load per press: put the saved game in storage, go to the address, load the page again */
    await c.run(`localStorage.clear(); ${SEEDS[seed] ? `localStorage.setItem('${KEY}', ${JSON.stringify(JSON.stringify({ ...SEEDS[seed], lang: lang === 'zh' ? 1 : 0 }))});` : ''} history.replaceState(null, '', ${JSON.stringify(u + hash)});`);
    await c.reload(); await c.run(IN_PAGE + (js ? js + ' await __W.wait(40);' : '')); };
  const errors = where => { for (const e of c.errors.splice(0)) bad.push(`${tag} ${where}: error ${String(e).slice(0, 200)}`); };
  const raw = c.run; c.run = code => Promise.race([raw(code), new Promise((_, no) => setTimeout(() => no(new Error('no answer in 12 s')), 12000))]);
  for (const name of names) { if (process.env.WALK_SAY) console.error(tag, name, ((Date.now() - T0) / 1000).toFixed(0) + ' s'); await load(name); screens++; errors(name + ' (opening)');
    const v = await c.run('return __W.look()');
    if (v.sw > v.iw + 1) bad.push(`${tag} ${name}: the page is ${v.sw} wide in a ${v.iw} window (${v.wide.join('; ')})`); else if (v.wide.length) bad.push(`${tag} ${name}: wider than the window: ${v.wide.join('; ')}`);
    const playing = name.startsWith('go') && name !== 'goDone';
    if (!playing && v.hub !== `../index.html?lang=${lang}`) bad.push(`${tag} ${name}: the link to all games is ${v.hub}`); if (!playing && !v.first) bad.push(`${tag} ${name}: the link to all games is not the first thing in the top bar`);
    if (!v.record) bad.push(`${tag} ${name}: no record for the home page in storage`);
    if (mobile && v.small.length) notes.push(`${tag} ${name}: small to tap: ${v.small.join('; ')}`);
    if (!press) continue;
    const still = await c.run('const a = __W.sig(); await __W.wait(220); return a === __W.sig()');
    /* press each thing once, from a fresh copy of the screen; of many alike (rows of a list) the first few stand for the rest */
    const run = async (pre, depth) => { const all = await c.run('return __W.list()'), count = {};
      for (let k = 0; k < all.length; k++) { count[all[k].kind] = (count[all[k].kind] || 0) + 1; if (count[all[k].kind] > 5) continue;
        try { if (k || depth) { await load(name); if (pre) await c.run(pre); } } catch (e) { bad.push(`${tag} ${name}: could not get back to the screen before pressing ${all[k].what}: ${String(e.message).slice(0, 120)}`); c.errors.length = 0; continue; }
        let r; try { r = await c.run(`return await __W.probe(${k}, ${!!still})`); } catch (e) { bad.push(`${tag} ${name}: pressing ${all[k].what} failed: ${String(e.message).slice(0, 160)}`); c.errors.length = 0; continue; }
        const at = `${tag} ${name}${depth ? ' (in the box)' : ''}: ${r.what}`; errors(at); for (const b of c.boxes.splice(0)) notes.push(`${at}: a browser box came up (${b})`);
        if (r.gone) { bad.push(`${at}: was not there the second time`); continue; } if (r.skip === 'off') continue; pressed++;
        if (r.covered) bad.push(`${at}: covered by ${r.covered}`); if (r.bad) bad.push(`${at}: ${r.bad}`);
        if (r.skip === 'field') { if (mobile && r.typing && !r.barHidden) bad.push(`${at}: the bottom bar stays while typing`); if (mobile && !r.typing) bad.push(`${at}: typing is not noticed`); continue; }
        if (r.skip) continue;
        if (!r.changed && !r.moving && !r.already) bad.push(`${at}: nothing happens`); if (r.noBack) bad.push(`${at}: ${r.noBack}`);
        if (r.dialog && !depth) { const pre = `await __W.press(${LISTK(k)});`; await load(name); await c.run(pre); await run(pre, 1); } } };
    await run('', 0); }
  await c.close(); return { tag, screens, pressed, bad, notes }; }
/* the k-th thing that can be pressed, found again the same way the page found it */
const LISTK = k => `__W.el(${k})`;

(async () => { const [dev, lang, only] = process.argv.slice(2), t0 = Date.now(), all = Object.keys(SCENES).filter(n => !only || n === only), SPLIT = only ? 1 : 4, AT_ONCE = 8;
  const jobs = dev ? [[dev, lang || 'en', true]] : [['phone', 'en', true], ['phone', 'zh', true], ['desk', 'en', true], ['desk', 'zh', false], ['narrow', 'en', false], ['narrow', 'zh', false]];
  /* a pressing job is cut into parts that run side by side, each in its own browser */
  const parts = jobs.flatMap(j => (j[2] ? Array.from({ length: SPLIT }, (_, i) => [...j, all.filter((_, k) => k % SPLIT === i)]) : [[...j, all]])), out = []; let next = 0;
  /* The whole walk runs without a graphics context (the page then shows the flat drawing, as on a device without WebGL): eight browsers at once
     would be too slow drawing 3D in software. The screens that hold the 3D body are then walked again with it, two browsers at a time. */
  if (!dev) process.env.GL = '0';
  await Promise.all(Array.from({ length: AT_ONCE }, async () => { while (next < parts.length) { const p = parts[next++]; out.push(await walk(...p)); } }));
  if (!dev) { delete process.env.GL; const list = BODY_SCENES.filter(n => SCENES[n]), d3 = [['phone', 'en', true, list.filter((_, k) => k % 2 === 0)], ['phone', 'en', true, list.filter((_, k) => k % 2 === 1)], ['desk', 'zh', true, list.slice(0, 2)]]; let k = 0;
    await Promise.all(Array.from({ length: 2 }, async () => { while (k < d3.length) { const p = d3[k++], r = await walk(...p); r.tag += ' 3D'; out.push(r); } })); jobs.push(['phone', 'en 3D', true], ['desk', 'zh 3D', true]); }
  let n = 0;
  for (const j of jobs) { const tag = `${j[0]} ${j[1]}`, mine = out.filter(r => r.tag === tag), bad = mine.flatMap(r => r.bad), notes = mine.flatMap(r => r.notes);
    console.log(`${tag}: ${mine.reduce((s, r) => s + r.screens, 0)} screens, ${j[2] ? mine.reduce((s, r) => s + r.pressed, 0) + ' presses' : 'looked at only'}, ${bad.length} problems`); for (const b of bad) console.log('  x ' + b); for (const b of [...new Set(notes)]) console.log('  . ' + b); n += bad.length; }
  console.log(`${n ? n + ' problems' : 'all good'} in ${((Date.now() - t0) / 1000).toFixed(0)} s`); process.exit(n ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
