/* Show Up: the screens, part one. What is saved, small helpers, the moving figure on a page, the top bar and the way around.
   app-b.js holds the screens, app-c.js the session player and the start. They share this file's names. */
const KEY = 'show-up', HUB = 'lwg:learning-gym', URLQ = new URLSearchParams(location.search), FAST = URLQ.has('fast') ? 25 : 1;
const fresh = () => ({ v: 1, lang: 0, size: 0, snd: 1, vib: 1, unit: 'kg', intro: 0, screen: null, prof: null, planAt: 0, log: [], seen: {}, lessons: {}, xp: 0, ramp: null, tier: {}, kg: 0, easy: 0, live: null, voice: 1, auto: 1, place: '', vol: 1, tick: 1 });
function load() { let m = null; try { m = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { m = null; } const M = { ...fresh(), ...(m && m.v === 1 ? m : {}) };
  if (!Array.isArray(M.log)) M.log = []; for (const k of ['seen', 'lessons', 'tier']) if (!M[k] || typeof M[k] !== 'object') M[k] = {};
  if (!m) M.lang = /^zh/i.test(navigator.language || '') ? 1 : 0; const q = URLQ.get('lang'); if (q === 'zh') M.lang = 1; if (q === 'en') M.lang = 0; return M; }
let M = load();
const L = p => (p ? p[M.lang ? 1 : 0] : ''), tx = k => { const a = k.split('.'); return a.length === 1 ? TX.ui[k] : (TX[a[0]] || {})[a[1]]; };
const T = (k, ...a) => { const p = tx(k); if (!p) return k; return L(p).replace(/\{(\d)\}/g, (_, i) => a[+i]); };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
/* today: the real day, or the one asked for in the address (?today=2026-01-31), which the checks use to try out long breaks */
const now = () => { const t = URLQ.get('today'); if (!t || !/^\d{4}-\d\d-\d\d$/.test(t)) return Date.now(); const d = new Date(); return GYM.noon(t) + (d.getHours() - 12) * 36e5 + d.getMinutes() * 6e4 + d.getSeconds() * 1e3; };
const today = () => GYM.day(now());

/* ---------- saving, and the record the home page reads ---------- */
const counts = () => ({ lessons: LESSONS.length, moves: Object.keys(MOVES).length });
function hubRec(parts, rank, xp) { const rec = { v: 1, pct: +(parts.reduce((a, p) => a + (p[2] ? Math.min(1, p[1] / p[2]) : 0), 0) / parts.length).toFixed(4), parts, rank, xp }, old = JSON.parse(localStorage.getItem(HUB) || 'null');
  if (!old || JSON.stringify({ ...old, at: 0 }) !== JSON.stringify({ ...rec, at: 0 })) localStorage.setItem(HUB, JSON.stringify({ ...rec, at: xp || parts.some(p => p[1]) ? Date.now() : 0 })); }
function share() { try { const p = GYM.progress(M, counts()); hubRec([[TX.ui.pSess, p.sessions[0], p.sessions[1]], [TX.ui.pLess, p.lessons[0], p.lessons[1]], [TX.ui.pMove, p.moves[0], p.moves[1]]], GYM.rank(M.xp).n, M.xp); } catch (e) { /* private mode */ } }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(M)); } catch (e) { /* private mode */ } share(); };

/* ---------- small pictures ---------- */
const IC = { up: '<path d="M6 15l6-6 6 6"/>', down: '<path d="M6 9l6 6 6-6"/>', swap: '<path d="M6 8h12l-3-3M18 16H6l3 3"/>', back: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>', play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor" stroke="none"/>', pause: '<path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" fill="currentColor" stroke="none"/>', check: '<path d="M4.5 12.5l5 5 10-11"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
  skip: '<path d="M5 5l9 7-9 7zM18 5v14"/>', prev: '<path d="M19 5l-9 7 9 7zM6 5v14"/>', sound: '<path d="M4 9.5v5h3.5L12 18V6L7.5 9.5zM15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11"/>', mute: '<path d="M4 9.5v5h3.5L12 18V6L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5"/>', home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
  today: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>', plan: '<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/>', moves: '<path d="M3.5 9.5v5M6.5 7v10M17.5 7v10M20.5 9.5v5M6.5 12h11"/>', learn: '<path d="M4 6.5c3-1.5 5.5-1.5 8 0v12c-2.5-1.5-5-1.5-8 0zM20 6.5c-3-1.5-5.5-1.5-8 0v12c2.5-1.5 5-1.5 8 0z"/>', me: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1-4 4-5.5 7.5-5.5s6.500 1.500 7.500 5.500"/>',
  walk: '<circle cx="13" cy="4.500" r="2"/><path d="M13 8l-3 4.500 3 3-1 5M11 9.500l-3.500 2M13.500 10l3.500 2.500M10 15.500l-2.500 4.500"/>', info: '<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5.500M12 7.600v.3"/>', link: '<path d="M10 14a4 4 0 005.700 0l3-3a4 4 0 00-5.700-5.700l-1 1M14 10a4 4 0 00-5.700 0l-3 3a4 4 0 005.700 5.700l1-1"/>', warn: '<path d="M12 4l9 15.500H3zM12 10v4.500M12 17v.3"/>',
  flame: '<path d="M12 3c1 3.500 5 5 5 10a5 5 0 01-10 0c0-2 1-3.500 2-4.500 0 2 1 3 2 3 0-3-1-5 1-8.500z"/>', timer: '<circle cx="12" cy="13.500" r="7.500"/><path d="M12 9.500v4l2.500 2M9.500 3h5"/>', swap: '<path d="M5 8h13l-3-3M19 16H6l3 3"/>', edit: '<path d="M4 20l1-4.500L15.500 5l3.500 3.500L8.500 19zM13.500 7l3.500 3.500"/>' };
const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${IC[n] || ''}</svg>`;
const LOGO = '<svg class="logo" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="11" fill="#16181D"/><path d="M8 20h24" stroke="#C6F432" stroke-width="3.400" stroke-linecap="round"/><rect x="10.500" y="12" width="4.600" height="16" rx="2.300" fill="#C6F432"/><rect x="24.900" y="12" width="4.600" height="16" rx="2.300" fill="#C6F432"/><rect x="5.500" y="15.500" width="3.400" height="9" rx="1.700" fill="#fff"/><rect x="31.100" y="15.500" width="3.400" height="9" rx="1.700" fill="#fff"/></svg>';

/* ---------- words for numbers ---------- */
const lb = kg => Math.round(kg * 2.20462), wNum = kg => (M.unit === 'lb' ? lb(kg) : +(+kg).toFixed(1)), fmtW = kg => `${wNum(kg)} ${M.unit === 'lb' ? 'lb' : 'kg'}`, toKg = v => (M.unit === 'lb' ? Math.round(v / 2.20462 * 2) / 2 : v);
const mname = id => L(MOVE_TEXT[id].n), plural = (n, k) => T(n === 1 ? k + '1' : k, n);
const fmtAim = t => t.kind === 'reps' ? T(t.side ? 'repsSide' : 'reps', t.aim) : T('secs', t.aim), fmtRange = it => T(it.kind === 'reps' ? (it.side ? 'repsSide' : 'reps') : 'secs', it.lo === it.hi ? it.lo : `${it.lo}${T('to')}${it.hi}`);
const fmtDate = d => { const dt = new Date(GYM.noon(d)); return M.lang ? `${dt.getMonth() + 1}月${dt.getDate()}日` : dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); };
const dayName = (i, long) => L((long ? TX.dayL : TX.day)[i]);
/* choices stand side by side with the chosen one marked: a setting never hides what else it could be */
const seg = (act, list, cur, label, cls = '') => `<div class="st-seg${cls ? ' ' + cls : ''}" role="group" aria-label="${label}">${list.map(([v, t]) => `<button data-act="${act}" data-arg="${v}" class="${v === cur ? 'on' : ''}" aria-pressed="${v === cur}">${t}</button>`).join('')}</div>`;
/* what is not the key point is folded away: one tap opens it */
const fold = (html, label, open) => `<details class="fold"${open ? ' open' : ''}><summary><span>${label || T('foldMore')}</span>${ic('down', 'chev')}</summary><div class="fold-in">${html}</div></details>`;
/* the first sentence of a text, and the rest of it */
const firstOf = s => { const m = /^(.*?(?:[.!?](?=\s)|[。！？]))\s*(\S.*)$/s.exec(s); return m ? [m[1], m[2]] : [s, '']; };
const srcList = ids => { const list = [...new Set(ids || [])].filter(id => SOURCES[id]); if (!list.length) return ''; return `<details class="srcs"><summary>${ic('link')}${T('sources')} · ${list.length}</summary><ul>${list.map(id => { const s = SOURCES[id]; return `<li><a href="${esc(s.url)}" target="_blank" rel="noopener"><b>${esc(s.org)}</b>${s.y ? ' ' + s.y : ''} · ${esc(L(s.n))}</a>${s.note ? `<i>${esc(L(s.note))}</i>` : ''}</li>`; }).join('')}</ul></details>`; };

/* ---------- the plan as it stands now ---------- */
const days = () => GYM.tidy(M.prof).wdays.length;
/* home or gym: a session that is open keeps the place it started in; otherwise the place chosen last */
const hasPlaces = () => !!M.prof && GYM.places(M.prof).length > 1;
const placeNow = () => { const ps = GYM.places(M.prof); return M.live && ps.includes(M.live.place) ? M.live.place : ps.includes(M.place) ? M.place : ps.length > 1 && !GYM.at(M.prof, 'home').gear.length ? 'gym' : ps[0]; };
const profNow = () => GYM.at(M.prof, placeNow());
const thePlan = place => GYM.planFor(M.prof, place || placeNow(), { tier: M.tier, week: GYM.blockWeek(M, days()) });
const placeSwitch = label => (!hasPlaces() ? '' : M.live ? `<p class="pl-fixed">${ic(placeNow() === 'home' ? 'home' : 'moves')}${T('placeFixed', low(T('place.' + placeNow())))}</p>` : `<div class="pl-switch"><span>${T(label)}</span><div class="pl-seg" role="group" aria-label="${T(label)}">${['home', 'gym'].map(x => `<button data-act="place" data-arg="${x}" class="${placeNow() === x ? 'on' : ''}" aria-pressed="${placeNow() === x}">${ic(x === 'home' ? 'home' : 'moves')}${T('place.' + x)}</button>`).join('')}</div></div>`);
/* what became of the movements the player said they already do */
/* a name or a label inside an English sentence starts small, unless it starts with a proper name */
const low = s => (M.lang || /^(Romanian|ACE|NHS)\b/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1)), mmid = id => low(mname(id));
/* a list of names or labels in a line: the first keeps its capital, the others start small */
const listOf = a => a.map((x, i) => (i ? low(x) : x)).join(M.lang ? '、' : ', ');
/* where each movement the player already does went: in the plan, in the plan of one place only, or left out with the reason and what stands in */
const favLines = (prof, act) => { const rep = GYM.favReport(prof, { tier: M.tier }), ps = GYM.places(prof), two = ps.length > 1, sep = M.lang ? '、' : ', ', sp = M.lang ? '' : ' '; if (!rep.length) return ''; act = act && !M.live;
  return `<ul class="fv-list">${rep.map(r => { const other = ps.filter(x => !r.inAt.includes(x)), a = other.map(x => r.alts[x]).filter(Boolean), first = a[0], gear = r.need.map(n => low(T('gear.' + n))).join(sep), swapAt = ps.filter(x => r.swap[x]), mineAt = ps.filter(x => r.mine[x]);
    let kind = 'in', tag = T('favTag.in'), line = '';
    if (!r.all && r.inAt.length) { const x = other[0], al = r.alts[x]; kind = 'part'; tag = T('favTag.' + r.inAt[0]); line = !al ? T('favPart0.' + x) : al.same ? T('favPart.' + x, mmid(al.m)) : T('favNear.' + x, mmid(al.m)); }
    /* left out although it fits, while another movement of the same job has the place: the player can take the place, so this is a choice and not a refusal */
    else if (!r.all && swapAt.length) { kind = 'ask'; tag = T('favTag.swap'); line = T('favOne') + sp + swapAt.map(x => (two ? T('favHas.' + x, mmid(r.swap[x].out)) : T('favHas1', mmid(r.swap[x].out)))).join(sp); }
    else if (!r.all) { kind = 'out'; tag = T('favTag.' + r.why);
      line = r.why === 'limit' ? T(first ? 'favLimit' : 'favLimit0', low(T('limit.' + r.limit)), first && mmid(first.m)) : r.why === 'gear' ? T(first ? 'favGear' : 'favGear0', gear, first && mmid(first.m))
        : !first ? T('favRoom0') : a.length > 1 && a[0].m !== a[1].m ? T('favRoom2', mmid(r.alts.home.m), mmid(r.alts.gym.m)) : T('favRoom', mmid(first.m)); }
    if (mineAt.length) line = (two ? mineAt.map(x => T('favMine.' + x)).join(sp) : T('favMine1')) + (line ? sp + line : '');
    const btn = !act ? '' : swapAt.map(x => `<button class="chip fv-use" data-act="swapSet" data-arg="${x}:${r.swap[x].slot}:${r.m}">${ic('swap')}${two ? T('favUse.' + x) : T('favUse1')}</button>`).join('') + mineAt.map(x => `<button class="chip ghost fv-use" data-act="swapSet" data-arg="${x}:${r.mine[x]}:">${two ? T('favUndo.' + x) : T('favUndo1')}</button>`).join('')
      + (r.why === 'gear' ? `<button class="chip ghost fv-use" data-act="setup" data-arg="gear">${T('favGearGo')}</button>` : '');
    return `<li class="fv-r-${kind}"><span class="mthumb">${thumb(r.m)}</span><div class="fv-txt"><div class="fv-head"><b>${esc(mname(r.m))}</b><span class="fv-tag">${kind === 'in' ? ic('check') : ''}${tag}</span></div>${line ? `<p>${line}</p>` : ''}${btn ? `<div class="fv-acts">${btn}</div>` : ''}</div></li>`; }).join('')}</ul>${rep.some(r => r.why === 'room' && !Object.keys(r.swap).length) ? `<div class="fv-more"><p class="note">${ic('info')}<span>${T('favMore')}</span></p>${act ? `<button class="chip ghost" data-act="setup" data-arg="days">${T('favMoreGo')}</button>` : ''}</div>` : ''}${!act && rep.some(r => Object.keys(r.swap).length) ? `<p class="note">${ic('info')}<span>${T('favPickHint')}</span></p>` : ''}`; };
/* what today asks for: the next session, eased if the player is coming back from a break or asked for a lighter day */
function todayPlan() { const pl = thePlan(), sess = GYM.nextSession(M, pl), back = GYM.resume(M, today()), f0 = back.f || { sets: 1, load: 1 }, f = M.easy ? { ...f0, sets: Math.min(f0.sets, .7), hold: 1 } : f0;
  /* the day's own order and stand-ins, when the player made any today for this session at this place */
  const mine = M.day && M.day.d === today() && M.day.sess === sess.id && M.day.place === placeNow() ? M.day.list : null, day = GYM.dayItems(sess.items, mine, M.prof, placeNow()), items = day.items;
  const targets = items.map(it => GYM.target(M, it, f, pl.prof)); return { pl, sess, back, f, items, changed: day.changed, targets, mins: Math.max(8, Math.round((300 + targets.reduce((a, t, i) => a + t.sets * GYM.setTime(items[i]), 0)) / 60)) }; }
const setDay = items => { const td = todayPlan(); M.day = { d: today(), sess: td.sess.id, place: placeNow(), list: GYM.dayList(items) }; save(); };

/* ---------- the moving figure ----------
   One frame of a movement as an <svg>. o: muscles, path, angles, bal (the toggles), variant (a mistake), plain (no floor label). */
function frameSvg(id, time, o = {}) { const mv = MOVES[id], a = RIG.at(mv, time, o.variant || null), J = RIG.solve(a.pose), g = mv.gear ? mv.gear(J, a) || {} : {};
  const tr = o.path && mv.trace && !o.variant ? `<path class="rg-trace" d="${RIG.tracePath(RIG.trace(mv, mv.trace))}"/><circle class="rg-tracehead" cx="${RIG.f1(J[mv.trace][0])}" cy="${RIG.f1(J[mv.trace][1])}" r="2.600"/>` : '';
  const body = RIG.draw(J, { m1: o.muscles === false ? [] : mv.mus.p, m2: o.muscles === false ? [] : mv.mus.s, glow: a.seg.ph === 'up' || a.seg.ph === 'hold' ? 1 : .35, back: RIG.PROP.floor() + (g.back || ''), mid: g.mid, front: (g.front || '') + tr, angles: o.angles ? mv.ang || [] : [], bal: !!(o.bal && mv.bal), mark: o.variant && o.variant.mark ? [J[o.variant.mark], 15] : null });
  return { svg: body, a }; }
const stillSvg = (id, o = {}) => { const mv = MOVES[id], t = o.t != null ? o.t : mv.tl[0].d; return `<svg class="rg ${o.cls || ''}" viewBox="${(mv.view || [40, 20, 240, 180]).join(' ')}" role="img" aria-label="${esc(mname(id))}">${frameSvg(id, t, o).svg}</svg>`; };
const thumbs = {}; const thumb = id => thumbs[id] || (thumbs[id] = stillSvg(id, { muscles: true }));
/* every moving picture on the page: a figure or a lesson diagram. One clock moves them all. */
let PLAYERS = [], RAF = 0, LAST = 0;
function addPlayer(p) { PLAYERS.push({ t: 0, speed: 1, on: true, ...p }); if (!RAF) RAF = requestAnimationFrame(tick); return PLAYERS[PLAYERS.length - 1]; }
/* ---------- the body in 3D ----------
   One canvas and one drawing context for the whole app: a screen that wants the 3D body leaves a slot, and the canvas moves into it.
   V3 is the camera: it stays where the player left it from one movement to the next. */
const has3 = () => typeof BODY3D !== 'undefined' && M.fig3 !== 0 && BODY3D.ok();
let B3 = null; const V3 = { name: 'angle', yaw: 40, pitch: 12, cur: [40, 12] };
const view3 = name => { V3.name = BODY3D.VIEWS[name] ? name : 'side'; };
const dirty3 = () => { for (const p of PLAYERS) if (p.b3 || p.b3s) p.dirty = true; };
/* a sideways drag on a 3D figure turns every 3D figure on the page; an up-and-down drag still scrolls the page */
function turn3(cv) { let drag = null;
  cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, yaw: V3.cur[0], pitch: V3.cur[1], id: e.pointerId, moved: false }; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* no capture here */ } });
  cv.addEventListener('pointermove', e => { if (!drag || drag.id !== e.pointerId) return; const dx = e.clientX - drag.x; if (Math.abs(dx) < 4 && !drag.moved) return; drag.moved = true; V3.yaw = drag.yaw - dx * .7; V3.pitch = drag.pitch; V3.name = ''; V3.cur = [V3.yaw, V3.pitch]; dirty3(); for (const b of $$('.b3-views button')) { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); } });
  for (const k of ['pointerup', 'pointercancel']) cv.addEventListener(k, () => { drag = null; }); }
function body3() { if (B3) return B3; const cv = document.createElement('canvas'); cv.className = 'b3-cv'; const h = BODY3D.mount(cv); if (!h) throw new Error('no 3D here'); h.tight(true); turn3(cv);
  return (B3 = { cv, h, w: 0, hh: 0 }); }
/* Small 3D figures that stand with the main one (the mistakes of a movement). The main canvas can only be in one place, so a second
   drawing context, kept off the page, draws each small figure in turn and the picture is copied into that figure's own canvas.
   They use the camera of the main figure (V3), so the angle buttons and a drag turn all of them together. */
let B3S = null;
function small3() { if (B3S) return B3S; const cv = document.createElement('canvas'); cv.className = 'b3-off'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv); const h = BODY3D.mount(cv); if (!h) { cv.remove(); throw new Error('no 3D here'); } h.tight(true); return (B3S = { cv, h, w: 0, hh: 0 }); }
/* a figure that moves in step with the main figure of the page: it takes the main figure's time whenever that has changed, and otherwise rests */
const followClock = () => { let lt = null; return () => { if (!MAIN || MAIN.t === lt) return null; lt = MAIN.t; return lt; }; };
/* one mistake of a movement as a small figure: the 3D body when it can be drawn, else the drawing */
const miniFig = (id, fault) => (has3() ? `<canvas class="b3-mini" data-move="${id}:${fault}" role="img" aria-label="${esc(L(MOVE_TEXT[id].faults[fault].n))}"></canvas>` : moveSvg(id, { fault, follow: 1 }));
/* put the canvas into a slot; false when the 3D body cannot be shown there */
function attach3(slot) { if (!has3()) return null; try { const b = body3(); slot.appendChild(b.cv); return b; } catch (e) { return null; } }
const views3 = () => `<div class="b3-views" role="group" aria-label="${T('v3T')}">${Object.keys(BODY3D.VIEWS).map(k => `<button data-act="v3" data-arg="${k}" class="${V3.name === k ? 'on' : ''}" aria-pressed="${V3.name === k}">${T('v3_' + k)}</button>`).join('')}</div>`;
/* the figure of a movement on a stage: the 3D body when it can be drawn, else the drawing */
const moveFig = (id, o = {}) => (has3() ? `<div class="b3-slot" data-move="${id}${o.fault ? ':' + o.fault : ''}"${o.id ? ` id="${o.id}"` : ''}${o.clock ? ' data-clock' : ''} style="aspect-ratio:${(MOVES[id].view || [40, 20, 240, 180]).slice(2).join('/')}" role="img" aria-label="${esc(mname(id))}"></div>${views3()}` : moveSvg(id, o));
function drawPlayer(p) { if (!p.el || !p.el.isConnected) return; if (p.fig) { p.el.innerHTML = p.fig(p.t, L, p.ctx ? p.ctx() : {}); return; }
  if (p.b3s) { const dur = RIG.duration(MOVES[p.id]), time = ((p.t % dur) + dur) % dur, o = p.opt ? p.opt() : {}, b = p.b3s, w = p.el.clientWidth, hh = p.el.clientHeight; if (!w || !hh) return;
    if (w !== b.w || hh !== b.hh) { b.cv.style.width = w + 'px'; b.cv.style.height = hh + 'px'; b.w = w; b.hh = hh; b.h.resize(); } if (p.el.width !== b.cv.width || p.el.height !== b.cv.height) { p.el.width = b.cv.width; p.el.height = b.cv.height; }
    const v = V3.name ? BODY3D.viewOf(p.id, V3.name) : [V3.yaw, V3.pitch]; V3.cur = v; b.h.setView(v[0], v[1]); b.h.draw(p.id, time, o); const g = p.g2 || (p.g2 = p.el.getContext('2d')); g.clearRect(0, 0, p.el.width, p.el.height); g.drawImage(b.cv, 0, 0);
    p.el.dataset.t = time.toFixed(2); p.el.dataset.v = `${Math.round(v[0])},${Math.round(v[1])}${o.variant ? ',' + o.variant.id : ''}${o.muscles === false ? ',plain' : ''}`; return; }
  if (p.b3) { const dur = RIG.duration(MOVES[p.id]), time = ((p.t % dur) + dur) % dur, o = p.opt ? p.opt() : {}, b = p.b3, w = p.el.clientWidth, hh = p.el.clientHeight; if (b.cv.parentNode !== p.el) p.el.appendChild(b.cv);
    if (w !== b.w || hh !== b.hh) { b.w = w; b.hh = hh; b.h.resize(); } V3.cur = V3.name ? BODY3D.viewOf(p.id, V3.name) : [V3.yaw, V3.pitch]; b.h.setView(V3.cur[0], V3.cur[1]); b.h.draw(p.id, time, o); p.el.dataset.t = time.toFixed(2); p.el.dataset.v = `${Math.round(V3.cur[0])},${Math.round(V3.cur[1])}${o.variant ? ',' + o.variant.id : ''}${o.muscles === false ? ',plain' : ''}`;
    if (p.onFrame) p.onFrame(time, RIG.at(MOVES[p.id], time, o.variant || null), dur); return; }
  const dur = RIG.duration(MOVES[p.id]), time = ((p.t % dur) + dur) % dur, f = frameSvg(p.id, time, p.opt ? p.opt() : {}); p.el.innerHTML = f.svg; if (p.onFrame) p.onFrame(time, f.a, dur); }
function tick(ts) { RAF = 0; PLAYERS = PLAYERS.filter(p => p.el && p.el.isConnected); if (!PLAYERS.length) { LAST = 0; return; } const dt = LAST ? Math.min(.1, (ts - LAST) / 1000) : 0; if (LAST && ts - LAST < (PLAYERS.length > 2 ? 30 : 15)) { RAF = requestAnimationFrame(tick); return; } LAST = ts;
  const vh = innerHeight; for (const p of PLAYERS) { const ct = p.clock ? p.clock() : null; if (ct != null) { p.t = ct; p.dirty = true; } else if (p.on) p.t += dt * p.speed; const r = p.el.getBoundingClientRect(); if (r.bottom < -40 || r.top > vh + 40) continue; if (p.on || p.dirty) { drawPlayer(p); p.dirty = false; } }
  RAF = requestAnimationFrame(tick); }
/* set up every <svg data-move> and <svg data-fig> that a screen has just drawn */
function wire(root = document) {
  /* small 3D figures first: one that cannot be drawn becomes the drawing, which the next loop sets up */
  for (const el of $$('canvas.b3-mini[data-move]', root)) { if (el._p) continue; const [id, fault] = el.dataset.move.split(':'), v = (MOVES[id].faults || []).find(f => f.id === fault) || null; let b = null; try { b = small3(); } catch (e) { b = null; }
    if (!b) { el.outerHTML = moveSvg(id, { fault, follow: 1 }); continue; } turn3(el); el._p = addPlayer({ el, id, b3s: b, on: false, follow: true, opt: () => ({ variant: v, muscles: MP.muscles }), clock: followClock() }); drawPlayer(el._p); }
  for (const el of $$('svg[data-move]', root)) { if (el._p) continue; const [id, fault] = el.dataset.move.split(':'), v = fault ? (MOVES[id].faults || []).find(f => f.id === fault) : null, plain = el.dataset.plain != null, follow = el.dataset.follow != null;
    el._p = addPlayer({ el, id, t: +(el.dataset.t || 0), speed: +(el.dataset.speed || 1), on: !follow, follow, opt: () => ({ variant: v, muscles: follow ? MP.muscles : !plain, path: false }), clock: follow ? followClock() : el.dataset.clock != null ? stageClock : null }); drawPlayer(el._p); }
  for (const el of $$('.b3-slot[data-move]', root)) { if (el._p || el.id === 'mainfig') continue; const b3 = attach3(el); if (!b3) continue; const [id, fault] = el.dataset.move.split(':'), v = fault ? (MOVES[id].faults || []).find(f => f.id === fault) : null;
    el._p = addPlayer({ el, id, b3, opt: () => ({ variant: v, muscles: true }), clock: el.dataset.clock != null ? stageClock : null }); drawPlayer(el._p); }
  for (const el of $$('svg[data-fig]', root)) { if (el._p) continue; const fn = FIGS[el.dataset.fig]; if (!fn) continue; el._p = addPlayer({ el, fig: fn, ctx: figCtx }); drawPlayer(el._p); } }
const figCtx = () => { const c = { kg: M.kg || 70 }; if (M.prof) { const pl = thePlan(), ws = GYM.weeklySets(pl, MOVES), top = Object.values(ws).sort((a, b) => b - a)[0]; c.wdays = GYM.tidy(M.prof).wdays; c.sets = top ? Math.round(top) : 0; } return c; };
const moveSvg = (id, o = {}) => `<svg class="rg ${o.cls || ''}" viewBox="${(MOVES[id].view || [40, 20, 240, 180]).join(' ')}" data-move="${id}${o.fault ? ':' + o.fault : ''}"${o.plain ? ' data-plain' : ''}${o.speed ? ` data-speed="${o.speed}"` : ''}${o.clock ? ' data-clock' : ''}${o.follow ? ' data-follow' : ''} role="img" aria-label="${esc(mname(id))}"></svg>`;
const figSvg = name => { if (name.startsWith('move:')) return `<div class="stage">${moveSvg(name.slice(5))}</div>`; if (name.startsWith('pair:')) { const [, id, fault] = name.split(':'), t = MOVE_TEXT[id].faults[fault]; return `<div class="pair"><figure class="stage bad">${moveSvg(id, { fault })}<figcaption>${ic('x')}${esc(L(t.n))}</figcaption></figure><figure class="stage good">${moveSvg(id)}<figcaption>${ic('check')}${T('rightForm')}</figcaption></figure></div>`; }
  return `<div class="figbox"><svg class="fg" viewBox="0 0 320 180" data-fig="${name}" role="img"></svg></div>`; };

/* ---------- the way around ----------
   The address after # says which screen is shown. NAV remembers where each jump started, so Back always returns there. */
const TABS = ['today', 'plan', 'moves', 'learn', 'me'], PARENT = { move: 'moves', lesson: 'learn', setup: 'today', sources: 'me', log: 'me', go: 'today', stop: 'today', brief: 'today' };
let VIEW = { name: 'today', arg: '' }, NAV = [];
const parse = h => { const m = /^#\/([a-z]+)(?:\/([\w:-]+))?/.exec(h || ''); return m ? { name: m[1], arg: m[2] || '' } : { name: 'today', arg: '' }; };
const here = () => `#/${VIEW.name}${VIEW.arg ? '/' + VIEW.arg : ''}`;
function go(hash, o = {}) { if (!hash.startsWith('#')) hash = '#/' + hash; if (hash === here()) return; const to = parse(hash); if (TABS.includes(to.name) && !o.keep) NAV = []; else NAV.push({ hash: here(), y: scrollY }); location.hash = hash; }
function back() { const from = NAV.pop(); if (from) { BACKY = from.y; location.hash = from.hash; } else location.hash = '#/' + (PARENT[VIEW.name] || 'today'); }
let BACKY = null;
addEventListener('hashchange', () => { if (/^#lwg=/.test(location.hash)) return; const top = NAV[NAV.length - 1]; if (top && top.hash === location.hash) { BACKY = top.y; NAV.pop(); } route(); });
function route() { VIEW = parse(location.hash); if (M.live && VIEW.name !== 'go' && VIEW.name !== 'move') { /* a session is open: it stays reachable from the bar on every screen */ }
  render(); const y = BACKY; BACKY = null; scrollTo(0, y || 0); }

/* ---------- the top bar and the tabs ---------- */
function header() { const tab = TABS.includes(VIEW.name) ? VIEW.name : PARENT[VIEW.name] || 'today';
  /* top left: the game's own mark and name. Away from the home page (Today) it goes there; on the home page it is not a control */
  $('header').innerHTML = `${tab === 'today' && VIEW.name === 'today' ? `<span class="brand">${LOGO}<b>${T('title')}</b></span>` : `<button class="brand" data-act="go" data-arg="today" aria-label="${T('title')}">${LOGO}<b>${T('title')}</b></button>`}
    <nav class="tabs" aria-label="${T('tabsT')}">${TABS.map(t => `<button data-act="go" data-arg="${t}" class="${t === tab ? 'on' : ''}"${t === tab ? ' aria-current="page"' : ''}>${ic(t)}<span>${T('tab_' + t)}</span></button>`).join('')}</nav>
    <button class="langb" data-act="lang" aria-label="${T('langT')}">${M.lang ? '<i>EN</i><b>中</b>' : '<b>EN</b><i>中</i>'}</button>`;      // both languages, the one in use marked
  document.documentElement.lang = M.lang ? 'zh-Hans' : 'en'; document.documentElement.dataset.size = ['m', 'l', 'xl'][M.size] || 'm'; document.title = L(TX.ui.title) + ' · ' + L(TX.ui.tag);
  document.body.classList.toggle('playing', VIEW.name === 'go'); }
/* the way to the other games: only on the home page, at the end of its content, never in the top bar */
const moreGames = () => `<a class="hub" href="../index.html?lang=${M.lang ? 'zh' : 'en'}"><span class="hub-t"><b>${T('hub')}</b><i>${T('hubSub')}</i></span>${ic('next')}</a>`;
const backBar = (label) => `<div class="backbar"><button class="backb" data-act="back">${ic('back')}<span>${label || (NAV.length ? T('backTo', T('tab_' + (TABS.includes(parse(NAV[NAV.length - 1].hash).name) ? parse(NAV[NAV.length - 1].hash).name : PARENT[parse(NAV[NAV.length - 1].hash).name] || 'today'))) : T('backTo', T('tab_' + (PARENT[VIEW.name] || 'today'))))}</span></button></div>`;
/* a session in progress shows on every other screen, so it can never be lost */
const liveBar = () => (M.live && VIEW.name !== 'go' ? `<button class="livebar" data-act="go" data-arg="go">${ic('play')}<span>${T('liveOn')}</span><b>${T('liveBack')}</b></button>` : '');

/* ---------- a small window for questions ---------- */
function ask(html, onOpen) { const d = $('dialog.dlg'); d.innerHTML = html; delete d.dataset.peek; delete d.dataset.snd; if (!d.open) d.showModal(); if (onOpen) onOpen(d); }
const shut = () => { const d = $('dialog.dlg'); if (d.open) d.close(); d.innerHTML = ''; };
let TOAST = 0; function toast(s) { let el = $('.toast'); if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); } el.textContent = s; el.classList.add('on'); clearTimeout(TOAST); TOAST = setTimeout(() => el.classList.remove('on'), 2600); }
