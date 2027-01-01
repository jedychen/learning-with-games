/* Show Up: the screens, part three. The session player with its timers and cues, every button's action, and the start. */

/* ---------- sound, vibration, screen stays on ---------- */
let AC = null, WL = null;
function beep(f = 880, d = .13, v = .22) { if (!M.snd) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(v, AC.currentTime); g.gain.exponentialRampToValueAtTime(.001, AC.currentTime + d); o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + d + .03); } catch (e) { /* no sound here */ } }
const buzz = p => { if (M.vib && navigator.vibrate) try { navigator.vibrate(p); } catch (e) { /* no vibration here */ } };
async function wake() { try { if (navigator.wakeLock && !WL) { WL = await navigator.wakeLock.request('screen'); WL.addEventListener('release', () => { WL = null; }); } } catch (e) { WL = null; } }
const sleepOk = () => { try { if (WL) WL.release(); } catch (e) { /* already let go */ } WL = null; };
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && M.live && M.live.st !== 'done') wake(); });

/* ---------- the voice ----------
   The coach's lines are read by the device's own speech engine: nothing is downloaded and nothing is sent anywhere.
   Every line is also kept in SAID, so a test can read what the coach said. */
const SP = 'speechSynthesis' in window ? window.speechSynthesis : null; let VOICES = [], SAID = [], READING = false;
const loadVoices = () => { try { VOICES = SP ? SP.getVoices() || [] : []; } catch (e) { VOICES = []; } };
if (SP) { loadVoices(); try { SP.addEventListener('voiceschanged', loadVoices); } catch (e) { /* an old engine has no such event */ } }
const voiceOn = () => !!(M.snd && M.voice && SP);
/* o.cut: stop what is being said first. o.q: wait in line (reading the key points). Otherwise a line is dropped when one is already waiting, so the voice never falls behind the count. */
const secTick = () => beep(1500, .035, .13);      /* the sound of one second passing in a timed movement */
function say(text, o = {}) { text = String(text || '').trim(); if (!text) return; SAID.push(text); if (SAID.length > 80) SAID.shift(); if (!SP || FAST > 1 || !(o.force || voiceOn())) return;
  try { if (o.cut) SP.cancel(); else if (!o.q && SP.pending) return; const u = new SpeechSynthesisUtterance(text), want = M.lang ? 'zh' : 'en', nav = (navigator.language || '').replace('_', '-'), pref = M.lang ? 'zh-CN' : /^en/i.test(nav) ? nav : 'en-US';
    const norm = x => (x.lang || '').replace('_', '-').toLowerCase(), list = VOICES.filter(x => norm(x).startsWith(want)), v = list.find(x => norm(x) === pref.toLowerCase() && x.localService) || list.find(x => norm(x) === pref.toLowerCase()) || list.find(x => x.localService) || list[0];
    u.lang = v ? v.lang.replace('_', '-') : pref; if (v) u.voice = v; u.rate = 1; u.volume = volPct() / 100; if (o.end) u.onend = o.end; SP.speak(u); } catch (e) { /* no voice here */ } }
const hush = () => { try { if (SP) SP.cancel(); } catch (e) { /* nothing to stop */ } };

/* ---------- the session ---------- */
const LEAD = 5;      // seconds to get into position before a timed hold
const secsOf = s => Math.max(1, Math.ceil(s / 1000 * FAST));
const liveStep = () => { const v = M.live, s = v.steps[v.i]; if (!s) return null; if (s.phase === 'warm') return { warm: true, m: s.m, secs: s.secs, timed: true, n: v.steps.filter(x => x.phase === 'warm').indexOf(s) + 1, of: v.steps.filter(x => x.phase === 'warm').length }; const t = v.targets[s.i]; return { warm: false, m: t.m, t, s, timed: t.kind !== 'reps', secs: t.aim }; };
function startSession() { if (M.live) { go('go', { keep: 1 }); return; } const td = todayPlan(), p = profNow(), steps = GYM.steps(td.targets, p.order, GYM.warmup(p)), b = td.back;
  M.live = { id: td.sess.id, t0: Date.now(), d: today(), targets: td.targets, steps, i: 0, sets: [], st: 'ready', end: 0, left: 0, pz: 0, ramp: b.active || !['on', 'first'].includes(b.kind) ? b.kind : '', easy: M.easy === today() ? 1 : 0, r: 0, w: 0, bp: -1, place: placeNow() };
  READING = false; beep(660, .08, .12); wake(); if (AUTO()) { M.live.lead = 8; setTimer(8, 'count'); } sayIntro(true, T('sayBegin') + ' '); save(); go('go', { keep: 1 }); }
/* COACH remembers what the voice has already said during the timer that is running */
let COACH = {};
const setTimer = (secs, st) => { const v = M.live; v.st = st; v.end = Date.now() + secs * 1000 / FAST; v.left = 0; v.pz = 0; v.bp = -1; COACH = {}; };
/* hands-free: the session starts each step, counts and moves on by itself */
const AUTO = () => !!M.auto;
const SWITCH = 4;      // seconds to change sides
/* how long a counted set takes: every repetition at the speed of the moving figure, both sides when the movement is done one side at a time */
const paceOf = t => { const d = RIG.duration(MOVES[t.m]), n = Math.max(1, t.aim); return { d, n, sides: t.side ? 2 : 1, total: t.side ? n * d * 2 + SWITCH : n * d }; };
/* where a counted set is after e seconds: which side, which repetition, and the moment inside that repetition */
const paceAt = (t, e) => { const p = paceOf(t), one = p.n * p.d; let side = 0, x = Math.max(0, e); if (p.sides === 2 && x >= one) { if (x < one + SWITCH) return { ...p, side: 1, rep: 0, sw: true, at: 0 }; side = 1; x -= one + SWITCH; } const r = Math.min(p.n, Math.floor(x / p.d) + 1); return { ...p, side, rep: r, at: Math.min(p.d, x - (r - 1) * p.d), sw: false }; };
const runSecs = c => (c.timed ? c.secs : paceOf(c.t).total);
const elapsed = () => { const v = M.live, c = liveStep(); return runSecs(c) - Math.max(0, v.pz ? v.left : v.end - Date.now()) / 1000 * FAST; };
/* the moving figure keeps time with the count */
function stageClock() { const v = M.live; if (!v || v.st !== 'run' || !v.rp) return null; const c = liveStep(); if (!c || c.warm || c.timed) return null; const q = paceAt(c.t, elapsed()); return q.sw ? 0 : q.at; }
const repLabel = (t, q) => T('gRepOf', q.n) + (q.sides === 2 ? ' · ' + T('gSide', q.side + 1) : '');
/* the coach's words */
const wWord = w => `${wNum(w)} ${T(M.unit === 'lb' ? 'sayLb' : 'sayKg')}`;
const aimWord = t => (t.kind === 'reps' ? T(t.side ? 'sayRepsSide' : 'sayReps', t.aim) : T('saySecs', t.aim)) + (t.w ? T('sayW', wWord(t.w)) : '');
const setWord = s => (s.rounds ? T('sayRound', s.round, s.rounds) : T('saySet', s.set, s.of));
const dot = () => (M.lang ? '。' : '.');
const cueOf = (m, n = 0) => { const c = MOVE_TEXT[m].cues; return L(c[((n % c.length) + c.length) % c.length]); };
function sayIntro(full, lead = '') { const c = liveStep(); if (!c) return; say(lead + (c.warm ? T('sayWarm', c.n, c.of, mname(c.m), c.secs) : `${mname(c.m)}${dot()} ${setWord(c.s)} ${aimWord(c.t)}${dot()} ${full ? cueOf(c.m, c.s.set - 1) : ''}`), { cut: 1 }); }
function startRun() { const v = M.live, c = liveStep(); v.rp = c.timed ? 0 : 1; setTimer(runSecs(c), 'run'); say(T('sayGo')); beep(1175, .2); buzz(120); }
function begin(lead) { const v = M.live; v.plus = 0; if (lead > 0) { v.lead = lead; setTimer(lead, 'count'); } else startRun(); save(); render(); }
/* o.rested: the step follows a rest, where the voice has already said what comes. o.hold: wait for a press (after Back). */
function toStep(i, o = {}) { const v = M.live; { const d = $('dialog.dlg'); if (d.open && d.dataset.peek) shut(); }      /* the session moves on: a movement being read about gives way to it */
  v.i = i; v.st = 'ready'; v.end = 0; v.pz = 0; v.rp = 0; v.fix = 0; if (i >= v.steps.length) return finishSession(true);
  if (AUTO() && !o.hold) { if (o.rested) return begin(0); sayIntro(true); return begin(liveStep().warm ? 6 : 14); }
  if (!o.hold) { if (o.rested) say(cueOf(liveStep().m, liveStep().s.set - 1), { cut: 1 }); else sayIntro(true); } save(); render(); }
const weightFor = t => { const v = M.live, p = profNow(); let w = t.load ? (t.w != null ? t.w : GYM.CAT[t.m].need.includes('db') && p.db.length ? (p.place === 'gym' ? GYM.GYMSTART : p.db[0]) : 0) : 0; const prev = [...v.sets].reverse().find(x => x.m === t.m && x.k !== v.i); if (prev && t.load) w = prev.w || w; return w; };
function enterLog(done) { const v = M.live, t = liveStep().t; hush(); v.st = 'log'; v.r = Math.max(1, done != null ? done : t.aim); v.w = weightFor(t); save(); render(); }
function logSet(e, auto) { const v = M.live, c = liveStep(), t = c.t, set = { m: t.m, e, k: v.i }, keep = v.fix || 0; v.fix = 0; if (t.kind === 'reps') set.r = v.r; else set.s = v.r; if (t.load && v.w) set.w = v.w; if (auto) set.auto = 1; v.sets = v.sets.filter(x => x.k !== v.i); v.sets.push(set);
  if (v.i >= v.steps.length - 1) return finishSession(true);
  /* a set corrected during the rest keeps the rest that was left */
  if (keep) { v.st = 'rest'; v.end = Date.now() + keep; v.pz = 0; v.bp = -1; }
  else { setTimer(t.rest, 'rest'); const nx = v.targets[v.steps[v.i + 1].i]; say(`${T(t.kind === 'reps' ? 'saySetDone' : 'sayRelax')} ${T('sayRest', t.rest)}${nx.m !== t.m ? ' ' + T('sayNext', mname(nx.m), aimWord(nx)) : ''}`, { cut: 1 }); }
  save(); render(); }
/* hands-free: the set is written down as planned and felt "good"; the rest screen offers to change it */
const autoLog = () => { const v = M.live, t = liveStep().t; v.r = t.aim; v.w = weightFor(t); logSet(2, 1); };
function finishSession(keep) { const v = M.live; if (!v) return; sleepOk(); hush(); if (!keep || !v.sets.length) { M.live = null; save(); NAV = []; location.hash = '#/today'; if (VIEW.name === 'today') render(); return; }
  const dur = Math.min(3 * 3600, Math.max(60, Math.round((Date.now() - v.t0) / 1000 * FAST)));
  GYM.afterSession(M, v.d); M.log.push({ d: v.d, at: Date.now(), sess: v.id, dur, sets: v.sets.map(({ m, r, s, w, e }) => ({ m, ...(r != null ? { r } : {}), ...(s != null ? { s } : {}), ...(w ? { w } : {}), e })), ...(v.ramp ? { ramp: v.ramp } : {}), ...(v.easy ? { easy: 1 } : {}), ...(hasPlaces() ? { place: v.place } : {}) });
  M.xp += GYM.XP.session; M.easy = 0; v.st = 'done'; v.dur = dur; save(); say(T('sayDone'), { cut: 1 }); beep(660, .12); setTimeout(() => beep(880, .12), 140); setTimeout(() => beep(1175, .25), 280); buzz([80, 60, 80, 60, 200]); render(); }
/* a counted set: the number on the clock is the repetition, and the voice counts, with the breathing on the first two */
function paceTick(el) { const v = M.live, t = liveStep().t, q = paceAt(t, elapsed()), mv = MOVES[t.m], a = q.sw ? null : RIG.at(mv, Math.min(q.at, q.d - 1e-3)), seg = a ? a.seg : null, key = q.sw ? 'sw' : `${q.side}:${q.rep}:${a.i}`, pair = `${q.side}:${q.rep}`;
  if (el) { const txt = q.sw ? '⇄' : String(q.rep); if (el.textContent !== txt) el.textContent = txt; } const of = $('#gof'); if (of) { const s = repLabel(t, q); if (of.textContent !== s) of.textContent = s; }
  if (COACH.key === key) return; COACH.key = key; if (q.sw) { if (COACH.rep !== 'sw') { COACH.rep = 'sw'; say(T('saySwitch'), { cut: 1 }); beep(660, .12); buzz(100); } return; }
  let line = ''; if (COACH.rep !== pair) { COACH.rep = pair; beep(740, .05, .1); line = q.rep === q.n && q.n > 1 ? T('sayLast') : q.rep === q.n - 1 && q.n > 3 ? T('sayTwoMore') : q.rep + dot(); }
  if (q.rep <= 2 && q.side === 0 && seg && (seg.ph === 'down' || seg.ph === 'up')) line += (line ? ' ' : '') + T('sayPh.' + seg.ph) + (seg.br === 'in' || seg.br === 'out' ? (M.lang ? '，' : ', ') + T('sayBr.' + seg.br) : '') + (M.lang ? '。' : '.');
  if (line) say(line); }
/* the clock of the player: moves the numbers ten times a second, speaks at the right moments and changes state when a timer runs out */
setInterval(() => { const v = M.live; if (!v || VIEW.name !== 'go' || !['count', 'run', 'rest'].includes(v.st) || v.pz) return; const left = v.end - Date.now(), secs = secsOf(left), el = $('#gnum'), c = liveStep();
  if (left <= 0) { if (v.st === 'count') { startRun(); save(); render(); } else if (v.st === 'run') { beep(880, .12); setTimeout(() => beep(880, .3), 160); buzz([150, 80, 150]); if (c.warm) toStep(v.i + 1); else if (AUTO()) autoLog(); else enterLog(c.timed ? c.secs : null); } else { beep(1175, .28); buzz([200, 80, 200]); toStep(v.i + 1, { rested: 1 }); } return; }
  const rg = $('#gring'); if (rg) rg.style.strokeDashoffset = (+rg.dataset.c * (1 - Math.max(0, left) / (+rg.dataset.total * 1000 / FAST))).toFixed(1);
  if (v.st === 'run' && v.rp && !c.warm && !c.timed) return paceTick(el);
  if (el && el.textContent !== String(secs)) { el.textContent = secs; const live = $('#glive'); if (live && secs % 10 === 0) live.textContent = secs; }
  /* a movement done by the clock ticks once a second, so the time can be followed without looking; the last three seconds have their own higher beeps */
  if (v.st === 'run' && c.timed && M.tick) { if (COACH.tk === undefined) COACH.tk = secs; else if (COACH.tk !== secs) { COACH.tk = secs; if (secs > 3) secTick(); } }
  if (secs <= 3 && v.bp !== secs) { v.bp = secs; beep(v.st === 'count' ? 660 : 587, .09); }
  if (v.st === 'run') { if (c.secs >= 20 && !COACH.half && secs <= c.secs / 2) { COACH.half = 1; say(T('sayHalf')); } if (c.secs >= 30 && !COACH.ten && secs <= 10) { COACH.ten = 1; say(T('sayTen')); } }
  if (v.st === 'rest' && !COACH.ready && secs <= 10 && c.t.rest >= 20) { COACH.ready = 1; const s = v.steps[v.i + 1], nx = s && v.targets[s.i]; if (nx) say(`${T('sayReady', mname(nx.m))} ${setWord(s)}`); } }, 100);

/* ---------- a session under way can change too: a machine is taken, a bar is busy ----------
   The change is about the movement that is waiting (before its set starts) or, during a rest, the one that comes next.
   Later: every set of it that is left goes to the end of the session. Swap: a similar movement does the sets that are left. */
const liveAt = () => (M.live.st === 'rest' ? M.live.i + 1 : M.live.i);
const liveCan = () => { const v = M.live, k = liveAt(), s = v.steps[k]; if (!s || s.phase !== 'work' || !['ready', 'count', 'rest'].includes(v.st)) return { later: false, swap: false };
  const t = v.targets[s.i]; return { later: v.steps.slice(k).some(x => x.phase === 'work' && x.i !== s.i), swap: GYM.similar(M.prof, v.place, t.slot, t.m, v.targets.map(x => x.m)).length > 0, m: t.m }; };
/* during a rest before another set of the same movement the player is on the equipment already: nothing to offer */
const busyRow = () => { const v = M.live, nx = v.steps[v.i + 1], c = v.st === 'rest' && nx && nx.i === v.steps[v.i].i ? {} : liveCan(); return c.later || c.swap ? `<div class="g-busy"><span>${T('gBusy')}</span>${c.later ? `<button class="chip" data-act="glater">${T('gLater')}</button>` : ''}${c.swap ? `<button class="chip" data-act="gswap">${ic('swap')}${T('gSwap')}</button>` : ''}</div>` : ''; };
function liveMoved(k) { const v = M.live; if (v.st === 'rest') { save(); render(); } else { hush(); v.sets = v.sets.filter(x => x.k !== k); toStep(k); } }
/* the window that offers similar movements for one day or one session: used on Today and in the player */
function swapAsk(ids, actOf, extra, cur) { const sep = M.lang ? '、' : ', ';
  ask(`<h2>${T('tdSwapH')}</h2><p>${T(ids.length ? 'tdSwapP' : 'tdSwapNo', mmid(cur))}</p><ul class="sw-list">${ids.map(id => `<li><button class="sw-opt" data-act="${actOf(id)}"><span class="mthumb">${thumb(id)}</span><span class="sw-txt"><b>${esc(mname(id))}</b><i>${GYM.CAT[id].need.length ? listOf(GYM.CAT[id].need.map(n => T('gear.' + n))) : T('gear.none')}</i></span></button></li>`).join('')}</ul>
    <div class="dbtn col">${extra || ''}<button class="btn" data-act="shut">${T('cancel')}</button></div>`); }
function vGo() { const v = M.live; if (!v) return vEmpty('goNo'); if (v.st === 'done') return vDone(); const c = liveStep(), work = v.steps.filter(x => x.phase === 'work'), wi = c.warm ? 0 : work.indexOf(c.s) + 1, pct = (v.i + (v.st === 'rest' ? 1 : 0)) / v.steps.length, mt = MOVE_TEXT[c.m];
  const where = c.warm ? T('gWarm', c.n, c.of) : `${T('gMove', [...new Set(work.slice(0, wi).map(x => x.i))].length, v.targets.length)} · ${c.s.rounds ? T('gRound', c.s.round, c.s.rounds) : T('gSet', c.s.set, c.s.of)}`;
  const top = `<div class="gotop"><button class="rnd" data-act="gend" aria-label="${T('gEnd')}">${ic('x')}</button><div class="gprog"><div class="gbar"><i style="width:${(pct * 100).toFixed(1)}%"></i></div><span>${where}</span></div><button class="rnd co-snd${M.snd ? ' on' : ''}" data-act="gsnd" aria-label="${T('gSound')}" title="${T('gSound')}">${ic(M.snd ? 'sound' : 'mute')}</button></div>`;
  const timing = ['count', 'run', 'rest'].includes(v.st), left = timing ? (v.pz ? v.left : v.end - Date.now()) : 0, pace = v.st === 'run' && !!v.rp && !c.warm && !c.timed, q = pace ? paceAt(c.t, elapsed()) : null, total = v.st === 'rest' ? c.t.rest + (v.plus || 0) : v.st === 'count' ? v.lead || LEAD : runSecs(c), C = 2 * Math.PI * 54;
  const clock = `<div class="gclock"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54" class="gcbg"/><circle cx="60" cy="60" r="54" class="gcfg" id="gring" data-c="${C.toFixed(1)}" data-total="${total}" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - Math.max(0, left) / (total * 1000 / FAST))).toFixed(1)}" transform="rotate(-90 60 60)"/></svg><b id="gnum">${pace ? (q.sw ? '⇄' : q.rep) : secsOf(left)}</b></div><span class="sr" id="glive" aria-live="polite"></span>`;
  const nav = (main, o = {}) => `<div class="gobtns"><button class="gside" data-act="gprev"${v.i === 0 && v.st === 'ready' ? ' disabled' : ''}>${ic('prev')}<span>${T('gBack')}</span></button>${main}${o.noSkip ? '<span class="gside ghost"></span>' : `<button class="gside" data-act="gskip">${ic('skip')}<span>${T('gSkip')}</span></button>`}</div>`;
  const autoChip = `<button class="chip${M.auto ? ' on' : ''}" data-act="gauto" aria-pressed="${!!M.auto}">${T('gAuto')}</button>`;
  let body = '';
  if (v.st === 'rest') { const nx = (() => { const s = v.steps[v.i + 1]; if (!s) return null; const t = v.targets[s.i]; return { t, s }; })(), ls = v.sets.find(x => x.k === v.i);
    const logged = ls && ls.auto ? `<div class="co-logged"><span>${T('gLogged')} <b>${c.t.kind === 'reps' ? T(c.t.side ? 'repsSide' : 'reps', ls.r) : T('secs', ls.s)}${ls.w ? ' × ' + fmtW(ls.w) : ''}</b> · ${T('eff' + ls.e)}</span><button class="chip" data-act="gfix">${T('gFix')}</button></div>` : '';
    body = `<div class="gorest"><p class="eyebrow">${T('gRest')}</p>${clock}<div class="grow3"><button class="chip" data-act="gplus">+15 ${T('sShort')}</button><button class="chip" data-act="gpause" aria-pressed="${!!v.pz}">${ic(v.pz ? 'play' : 'pause')}${T(v.pz ? 'gResume' : 'gPause')}</button></div>${logged}
      ${nx ? `<button class="gnext" data-act="peek" data-arg="${nx.t.m}" aria-label="${T('peekA', mname(nx.t.m))}"><span class="mthumb">${thumb(nx.t.m)}</span><span class="gnext-t"><i>${T('gNext')}</i><b>${esc(mname(nx.t.m))}</b><em>${nx.s.rounds ? T('gRound', nx.s.round, nx.s.rounds) : T('gSet', nx.s.set, nx.s.of)} · ${fmtAim(nx.t)}${nx.t.w ? ' · ' + fmtW(nx.t.w) : ''}</em></span><span class="gnext-how">${ic('info')}${T('gNextHow')}</span></button>${busyRow()}` : ''}</div>${nav(`<button class="gmain" data-act="gskip">${T('gReady')}</button>`, { noSkip: 1 })}`; }
  else if (v.st === 'log') { const t = c.t;
    body = `<div class="golog"><h1>${esc(mname(c.m))}</h1><p class="eyebrow">${T(t.kind === 'reps' ? 'gHowMany' : 'gHowLong')}</p>
      <div class="stepper"><button class="rnd xl" data-act="gr" data-arg="-1" aria-label="${T('less')}">${ic('minus')}</button><div><b id="grv">${v.r}</b><i>${t.kind === 'reps' ? (t.side ? T('eachSide') : T('repsWord')) : T('secWord')}</i></div><button class="rnd xl" data-act="gr" data-arg="1" aria-label="${T('more')}">${ic('plus')}</button></div>
      ${t.load ? `<div class="stepper small"><button class="rnd" data-act="gw" data-arg="-1" aria-label="${T('less')}">${ic('minus')}</button><div><b id="gwv">${v.w ? wNum(v.w) : '0'}</b><i>${M.unit}</i></div><button class="rnd" data-act="gw" data-arg="1" aria-label="${T('more')}">${ic('plus')}</button></div>` : ''}
      <p class="eyebrow">${T('gFelt')}</p><div class="effs">${[1, 2, 3, 4].map(e => `<button class="eff e${e}" data-act="geff" data-arg="${e}"><b>${T('eff' + e)}</b><i>${T('eff' + e + 'P')}</i></button>`).join('')}</div></div>
      <div class="gobtns"><button class="gside" data-act="gprev">${ic('prev')}<span>${T('gBack')}</span></button><span class="ghint">${T('gTapFelt')}</span><span class="gside ghost"></span></div>`; }
  else { const t = c.t, counted = AUTO() && !c.warm && !c.timed, cue = mt.cues[(c.warm ? 0 : c.s.set - 1) % mt.cues.length], num = c.warm ? `<b>${c.secs}</b> ${T('secWord')}` : t.kind === 'reps' ? `<b>${t.aim}</b> ${t.side ? T('eachSide') : T('repsWord')}${t.w ? ` <b class="w">${fmtW(t.w)}</b>` : ''}` : `<b>${t.aim}</b> ${T('secWord')}`;
    const main = v.st === 'ready' ? (c.timed || counted ? `<button class="gmain" data-act="gstart">${ic('play')}${T(counted ? 'gStartCount' : 'gStart')}</button>` : `<button class="gmain" data-act="gdone">${ic('check')}${T('gDone')}</button>`) : `<button class="gmain alt" data-act="gpause" aria-pressed="${!!v.pz}">${ic(v.pz ? 'play' : 'pause')}${T(v.pz ? 'gResume' : 'gPause')}</button>`;
    body = `<div class="gowork"><div class="gostage"><div class="stage${has3() ? ' b3-stage' : ''}">${moveFig(c.m, { clock: 1 })}</div>${timing ? `<div class="gover ${v.st}${pace ? ' pace' : ''}">${v.st === 'count' ? `<i>${T('gGetReady')}</i>` : pace ? `<i id="gof">${repLabel(t, q)}</i>` : ''}${clock}</div>` : ''}</div>
      <div class="goinfo"><h1>${esc(mname(c.m))}</h1><p class="gtarget">${num}</p><p class="gtag">${c.warm ? T('gWarmTag') : tagOf(t)}</p><p class="gcue">${esc(L(cue))}</p>
      <div class="grow3"><button class="chip" data-act="go" data-arg="move/${c.m}" data-keep="1">${ic('info')}${T('how')}</button>${c.warm ? `<button class="chip" data-act="gskipwarm">${T('gSkipWarm')}</button>` : ''}${v.st === 'run' && !c.warm ? `<button class="chip" data-act="gstop">${T('gStop')}</button>` : ''}${v.st === 'ready' && counted ? `<button class="chip" data-act="gdone">${T('gDone')}</button>` : ''}${autoChip}</div>${!c.warm && ['ready', 'count'].includes(v.st) ? busyRow() : ''}</div></div>${nav(main)}`; }
  return `<section class="go st-${v.st}">${top}${body}</section>`; }
function vDone() { const v = M.live, e = M.log[M.log.length - 1], ids = [...new Set(e.sets.map(s => s.m))], chain = ['inclinepush', 'kneepush', 'pushup'], wk = GYM.thisWeek(M, today()), p = profNow();
  const rows = ids.map(m => { const sets = e.sets.filter(s => s.m === m), c = GYM.CAT[m], it = v.targets.find(t => t.m === m), nx = GYM.target(M, { m, sets: it ? it.sets : sets.length, rest: c.rest }, { sets: 1, load: 1 });
    const tier = chain.includes(nx.next) && (nx.move === 'harder' || nx.move === 'easier') ? `<button class="chip${M.tier.push === chain.indexOf(nx.next) ? ' on' : ''}" data-act="gtier" data-arg="${chain.indexOf(nx.next)}" aria-pressed="${M.tier.push === chain.indexOf(nx.next)}">${T(nx.move === 'harder' ? 'gMoveUp' : 'gMoveDown', mmid(nx.next))}</button>` : '';
    return `<li><span class="mthumb">${thumb(m)}</span><span class="mmain"><b>${esc(mname(m))}</b><i>${sets.map(s => (c.kind === 'reps' ? s.r : s.s + T('sShort'))).join(' · ')}${sets[0].w ? ' × ' + fmtW(sets[0].w) : ''}</i><em>${T('gNextTime')}: ${tagOf(nx)}</em>${tier}</span></li>`; }).join('');
  return `<section class="go done"><div class="donein"><div class="bigtick">${ic('check')}</div><p class="eyebrow">${fmtDate(e.d)} · ${T('sessionN', e.sess)}</p><h1 class="display">${T('gDoneH')}</h1>
    <div class="stats"><div><b>${Math.max(1, Math.round(e.dur / 60))}</b><span>${T('min')}</span></div><div><b>${e.sets.length}</b><span>${T('stSets')}</span></div><div><b>${wk.done.reduce((a, b) => a + b, 0)}<i>/${p.wdays.length}</i></b><span>${T('stWeek')}</span></div></div>
    <ul class="mlist sum">${rows}</ul><p class="fine">${T('gDoneP')}</p><button class="btn big" data-act="gfin">${T('gFin')}${ic('next')}</button></div></section>`; }

/* ---------- drawing a screen ---------- */
function render() { if (READING && VIEW.name !== 'brief') { READING = false; hush(); } header(); const v = VIEW.name, main = $('main'); PLAYERS = []; MAIN = null;
  const html = v === 'today' ? vToday() : v === 'plan' ? vPlan() : v === 'moves' ? vMoves() : v === 'move' ? vMove(VIEW.arg) : v === 'learn' ? vLearn() : v === 'lesson' ? vLesson(VIEW.arg) : v === 'me' ? vMe() : v === 'log' ? vLog() : v === 'sources' ? vSources() : v === 'setup' ? vSetup() : v === 'go' ? vGo() : v === 'brief' ? vBrief() : vToday();
  main.className = 'v-' + v; main.innerHTML = liveBar() + html; wire(main); if (v === 'move' && MOVES[VIEW.arg]) wireMove(VIEW.arg); stepEnds(); }

/* ---------- every button ---------- */
const stepW = dir => { const v = M.live, t = liveStep().t, p = profNow(); if (GYM.CAT[t.m].need.includes('db') && p.db.length) { const i = p.db.findIndex(x => Math.abs(x - v.w) < .01), j = Math.max(0, Math.min(p.db.length - 1, (i < 0 ? 0 : i) + dir)); v.w = p.db[j]; } else { const st = M.unit === 'lb' ? 5 / 2.20462 : 2.5; v.w = Math.max(0, Math.round((v.w + dir * st) * 100) / 100); } };
/* a stepper button that cannot go further is switched off, so no button is ever dead */
const stepEnds = () => { const v = M.live; if (!v || !$('#grv')) return; const off = (act, dir, on) => { const b = $(`[data-act="${act}"][data-arg="${dir}"]`); if (b) b.disabled = on; };
  off('gr', '-1', v.r <= 0); off('gr', '1', v.r >= 300); if ($('#gwv')) { const w = v.w; stepW(-1); off('gw', '-1', v.w === w); v.w = w; stepW(1); off('gw', '1', v.w === w); v.w = w; } };
const ACT = {
  /* a movement at a glance. In the questionnaire's list of own movements it can be ticked from there */
  peek(a) { const likes = VIEW.name === 'setup' && W && WSTEPS[W.step] === 'likes' && GYM.likable().includes(a); peek(a, likes ? `<button class="btn" data-act="peekFav" data-arg="${a}">${ic('check')}${T(W.prof.fav.includes(a) ? 'peekUntick' : 'peekTick')}</button>` : ''); },
  peekFav(a) { shut(); ACT.wpick('fav:' + a); },
  glater() { const v = M.live, k = liveAt(), s = v.steps[k]; if (!liveCan().later) return; const rest = v.steps.slice(k), mine = rest.filter(x => x.i === s.i).map(({ round, rounds, ...x }) => x), others = rest.filter(x => x.i !== s.i);
    v.steps = [...v.steps.slice(0, k), ...others, ...mine]; toast(T('gLaterDone', mmid(v.targets[s.i].m))); liveMoved(k); },
  gswap() { const v = M.live, s = v.steps[liveAt()]; if (!s || s.phase !== 'work') return; const t = v.targets[s.i]; swapAsk(GYM.similar(M.prof, v.place, t.slot, t.m, v.targets.map(x => x.m)), id => `gswapSet" data-arg="${id}`, '', t.m); },
  gswapSet(id) { const v = M.live, k = liveAt(), s = v.steps[k]; if (!s || s.phase !== 'work' || !GYM.CAT[id]) return; const t = v.targets[s.i], left = v.steps.slice(k).filter(x => x.i === s.i), begun = v.steps.slice(0, k).some(x => x.i === s.i);
    const nt = GYM.target(M, GYM.itemFor({ m: t.m, slot: t.slot, sets: left.length, rest: t.rest }, id, M.prof), { ...todayPlan().f, sets: 1 }, GYM.at(M.prof, v.place)); nt.sets = left.length;
    /* sets of the first movement already done stay its own; the new one takes the sets that are left, counted from one */
    if (begun) { t.sets -= left.length; v.targets.push(nt); left.forEach((x, n) => { x.i = v.targets.length - 1; x.set = n + 1; x.of = left.length; delete x.round; delete x.rounds; }); for (const x of v.steps.slice(0, k)) if (x.i === s.i) x.of = t.sets; } else v.targets[s.i] = nt;
    shut(); toast(T('tdSwapDone', mmid(id))); liveMoved(k); },
  /* today's session, changed for the day: order and stand-ins */
  tdEdit() { TDE = !TDE; render(); },
  tdMove(a) { const [i, dir] = a.split(':').map(Number), items = [...todayPlan().items], j = i + dir; if (j < 0 || j >= items.length) return; [items[i], items[j]] = [items[j], items[i]]; setDay(items); render(); },
  tdReset() { M.day = null; save(); render(); toast(T('tdResetDone')); },
  tdSwap(a) { const td = todayPlan(), it = td.items[+a]; if (!it) return; swapAsk(GYM.similar(M.prof, placeNow(), it.slot, it.m, td.items.map(x => x.m)), id => `tdSwapSet" data-arg="${a}:${id}`, it.stands ? `<button class="btn ghost" data-act="tdSwapSet" data-arg="${a}:${it.stands}">${T('tdBackTo', mmid(it.stands))}</button>` : '', it.m); },
  tdSwapSet(a) { const [i, id] = a.split(':'), td = todayPlan(), items = [...td.items], it = items[+i]; if (!it || !GYM.CAT[id]) return; const from = td.sess.items.find(x => x.m === (it.stands || it.m)); items[+i] = id === from.m ? from : GYM.itemFor(from, id, M.prof); setDay(items); shut(); render(); toast(T('tdSwapDone', mmid(id))); },
  logMonth(a) { LOGV = { ym: a, day: '' }; render(); }, logDay(a) { LOGV.day = LOGV.day === a ? '' : a; render(); },
  go(a, el) { if (a === 'log') LOGV = { ym: '', day: '' }; if (el.dataset.replace) { LS = { id: '', i: 0, pick: {} }; location.replace(location.pathname + location.search + '#/' + a); return; } go(a, { keep: el.dataset.keep === '1' }); },
  back() { back(); }, lang(a) { M.lang = a === '0' || a === '1' ? +a : M.lang ? 0 : 1; save(); render(); },
  /* a setting with its choices side by side: text size and the unit of weight */
  pickset(a) { const [k, v] = a.split(':'); if (k === 'size') M.size = Math.max(0, Math.min(2, +v || 0)); else if (k === 'unit') M.unit = v === 'lb' ? 'lb' : 'kg'; save(); render(); }, setup(a) { openSetup(a); }, nqno() { M.asked = QV; save(); render(); },
  start() { startSession(); }, easy() { M.easy = M.easy === today() ? 0 : today(); save(); render(); },
  walk(a) { M.log.push({ d: today(), at: Date.now(), kind: 'walk', mins: +a }); M.xp += GYM.XP.walk; save(); render(); toast(T('walkAdded', +a)); },
  mf(a) { MF = a; render(); }, tog(a) { MP[a] = !MP[a]; if (MAIN) { MAIN.dirty = true; drawPlayer(MAIN); } for (const p of PLAYERS) if (p.follow) p.dirty = true; const b = $(`[data-act="tog"][data-arg="${a}"]`); if (b) { b.classList.toggle('on', MP[a]); b.setAttribute('aria-pressed', MP[a]); } },
  v3(a) { view3(a); dirty3(); for (const b of $$('.b3-views button')) { const on = b.dataset.arg === a; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); } },
  fig3(a) { M.fig3 = +a ? 1 : 0; save(); render(); },
  playpause() { if (!MAIN) return; MAIN.on = !MAIN.on; const b = $('#ppb'); b.innerHTML = ic(MAIN.on ? 'pause' : 'play'); b.setAttribute('aria-label', T(MAIN.on ? 'pauseT' : 'playT')); },
  speed(a) { MP.speed = [1, .5, .25].includes(+a) ? +a : 1; if (MAIN) MAIN.speed = MP.speed; for (const b of $$('.spd-seg button')) { const on = +b.dataset.arg === MP.speed; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); } },
  seek(a, el) { if (!MAIN) return; MAIN.t = +a + .02; MAIN.on = false; MAIN.dirty = true; drawPlayer(MAIN); const b = $('#ppb'); b.innerHTML = ic('play'); b.setAttribute('aria-label', T('playT')); $$('.steps button').forEach(x => x.classList.toggle('on', x === el)); const st = $('#mainfig').getBoundingClientRect(); if (st.top < 60 || st.bottom > innerHeight) $('.mvstage').scrollIntoView({ behavior: 'smooth', block: 'start' }); },
  lprev() { if (LS.i > 0) { LS.i--; render(); scrollTo(0, 0); } },
  lnext() { const l = LESSONS.find(x => x.id === LS.id), total = l.cards.length + l.checks.length; if (LS.i < total) LS.i++; if (LS.i >= total && !(M.lessons[l.id] && M.lessons[l.id].done)) { M.lessons[l.id] = { done: 1, at: Date.now() }; M.xp += GYM.XP.lesson; save(); } render(); scrollTo(0, 0); },
  pick(a) { if (LS.pick[LS.i] != null) return; LS.pick[LS.i] = +a; render(); const w = $('.whybox'); if (w) w.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); },
  bodysave() { const num = id => { const el = $('#' + id); return el && el.value !== '' ? parseFloat(el.value) : null; }, lb = M.unit === 'lb', waist = num('bwaist'), kg = num('bkg'), h = num('bheight');
    const w = waist == null ? null : lb ? waist * 2.54 : waist, k = kg == null ? null : lb ? kg / 2.20462 : kg, ht = h == null ? null : lb ? h * 2.54 : h;
    if ((w == null && k == null) || (w != null && !(w >= 40 && w <= 200)) || (k != null && !(k >= 30 && k <= 250)) || (ht != null && !(ht >= 120 && ht <= 230))) { toast(T('bodyBad')); const f = $(w == null && k == null ? '#bwaist' : w != null && !(w >= 40 && w <= 200) ? '#bwaist' : k != null && !(k >= 30 && k <= 250) ? '#bkg' : '#bheight'); if (f) f.focus(); return; }
    const d = today(), B = (M.body || []).filter(b => b.d !== d), old = (M.body || []).find(b => b.d === d) || {}; B.push({ d, ...(w != null ? { waist: Math.round(w * 10) / 10 } : old.waist ? { waist: old.waist } : {}), ...(k != null ? { kg: Math.round(k * 10) / 10 } : old.kg ? { kg: old.kg } : {}) }); M.body = B.sort((a, b) => (a.d < b.d ? -1 : 1));
    if (ht != null) M.height = Math.round(ht); if (k != null) M.kg = Math.max(35, Math.min(160, Math.round(k))); save(); render(); toast(T('bodySaved')); },
  bodydel(a) { M.body = (M.body || []).filter((_, i) => i !== +a); save(); render(); },
  bodyheight() { M.height = 0; save(); render(); const f = $('#bheight'); if (f) f.focus(); },
  kg(a) { M.kg = Math.max(35, Math.min(160, (M.kg || 70) + +a)); save(); render(); },
  set(a) { M[a] = M[a] ? 0 : 1; save(); if ((a === 'snd' || a === 'voice') && !M[a]) hush(); if (a === 'voice' && M.voice) say(T('sayOn'), { cut: 1 }); if (a === 'snd' && M.snd) beep(880, .1); if (a === 'vib' && M.vib) buzz(80); if (a === 'tick' && M.tick) setTimeout(secTick, 120); const open = $('dialog.dlg').dataset.snd; render(); if (open) sndAsk(); },
  code() { if (typeof LWG_CODE === 'undefined' || !LWG_CODE.GAMES['learning-gym']) return toast(T('codeNo')); LWG_CODE.open({ folder: 'learning-gym', lang: M.lang, accent: '#16181D' }); },
  reset() { ask(`<h2>${T('resetH')}</h2><p>${T('resetP')}</p><div class="dbtn"><button class="btn ghost" data-act="shut">${T('cancel')}</button><button class="btn danger" data-act="resetYes">${T('resetYes')}</button></div>`); },
  resetYes() { const lang = M.lang; try { localStorage.removeItem(KEY); localStorage.removeItem(HUB); } catch (e) { /* private mode */ } M = fresh(); M.lang = lang; save(); shut(); NAV = []; W = null; if (VIEW.name === 'today') render(); else location.hash = '#/today'; toast(T('resetDone')); },
  shut() { shut(); },
  /* the questions */
  scr(a) { const [k, v] = a.split(':'); W.scr[k] = +v; render(); },
  place(a) { if (M.live) return; M.place = a === 'gym' ? 'gym' : 'home'; save(); render(); },
  wpick(a) { const [k, v] = a.split(':'), p = W.prof; if (k === 'mins') p.mins = +v; else if (Array.isArray(p[k])) p[k] = p[k].includes(v) ? p[k].filter(x => x !== v) : [...p[k], v]; else p[k] = v; render(); },
  wday(a) { const d = +a, p = W.prof; p.wdays = p.wdays.includes(d) ? p.wdays.filter(x => x !== d) : [...p.wdays, d].sort((x, y) => x - y).slice(0, 6); render(); },
  wgear(a) { const p = W.prof; if (a === 'db') { if (p.gear.includes('db') || W.dbOpen) { W.dbOpen = false; p.gear = p.gear.filter(x => x !== 'db'); p.db = []; } else W.dbOpen = true; } else p.gear = p.gear.includes(a) ? p.gear.filter(x => x !== a) : [...p.gear, a]; render(); },
  wdb(a) { const kg = toKg(+a), p = W.prof; p.db = p.db.some(x => wNum(x) === +a) ? p.db.filter(x => wNum(x) !== +a) : [...p.db, kg].sort((x, y) => x - y); p.gear = p.db.length ? [...new Set([...p.gear, 'db'])] : p.gear.filter(x => x !== 'db'); W.dbOpen = true; render(); },
  wdbadd() { const el = $('#dbadd'), v = Math.round(parseFloat(el.value) * 2) / 2; if (!(v > 0) || v > (M.unit === 'lb' ? 220 : 100)) { toast(T('dbBad')); el.focus(); return; } const p = W.prof; if (!p.db.some(x => wNum(x) === v)) p.db = [...p.db, toKg(v)].sort((x, y) => x - y); p.gear = [...new Set([...p.gear, 'db'])]; render(); },
  wback() { const first = W.edit ? 1 : 0; if (W.result) { W.result = false; render(); } else if (W.step > first) { W.step--; if (WSTEPS[W.step] === 'screen') W.result = true; render(); scrollTo(0, 0); } else { W = null; back(); } },
  wnext() { const s = WSTEPS[W.step]; if (s === 'screen' && !W.result) { W.result = true; render(); scrollTo(0, 0); return; } W.result = false;
    if (s === 'screen') { const lvl = SCREENQ.some(([k, l]) => W.scr[k] === 1 && l === 'ask') ? 'ask' : SCREENQ.some(([k]) => W.scr[k] === 1) ? 'note' : 'ok'; M.screen = { a: { ...W.scr }, lvl, at: Date.now() }; save(); }
    if (W.step < WSTEPS.length - 1) { W.step++; render(); scrollTo(0, 0); return; }
    const was = !!M.prof; M.prof = GYM.tidy(W.prof); if (!was) M.planAt = Date.now(); if (!M.screen) M.screen = { a: {}, lvl: 'ok', at: Date.now() }; M.intro = 1; M.asked = QV; save(); W = null; NAV = []; location.hash = '#/plan'; toast(T(was ? 'planChanged' : 'planMade')); },
  /* the player */
  gstart() { beep(660, .08, .12); wake(); say(cueOf(liveStep().m, liveStep().warm ? 0 : liveStep().s.set - 1), { cut: 1 }); begin(liveStep().warm ? 3 : LEAD); },
  gdone() { beep(880, .08, .12); enterLog(); },
  gstop() { const v = M.live, c = liveStep(); if (v.rp && !c.timed) { const q = paceAt(c.t, elapsed()); return enterLog(q.sw ? q.n : Math.max(1, q.rep - 1)); } const done = Math.max(1, Math.round(c.secs - Math.max(0, (v.pz ? v.left : v.end - Date.now())) / 1000 * FAST)); enterLog(done); },
  gpause() { const v = M.live; if (v.pz) { v.end = Date.now() + v.left; v.pz = 0; } else { v.left = Math.max(0, v.end - Date.now()); v.pz = 1; hush(); } save(); render(); },
  covoice() { const on = !(M.voice && M.snd); M.voice = on ? 1 : 0; if (on) M.snd = 1; save(); if (on) say(T('sayOn'), { cut: 1 }); else hush(); render(); },
  /* the sound button of the player opens the sound settings, so the voice can be made louder or quieter without leaving the session */
  gsnd() { sndAsk(); },
  vol(a) { M.vol = Math.max(.2, Math.min(1, Math.round((volPct() / 100 + a * .2) * 5) / 5)); save(); say(T('sayVol'), { cut: 1, force: !!M.snd }); const open = $('dialog.dlg').dataset.snd; render(); if (open) sndAsk(); },
  gauto() { M.auto = M.auto ? 0 : 1; save(); toast(T(M.auto ? 'autoOn' : 'autoOff')); render(); },
  gfix() { const v = M.live, set = v.sets.find(x => x.k === v.i), t = liveStep().t; if (!set) return; v.fix = Math.max(1000, v.pz ? v.left : v.end - Date.now()); v.st = 'log'; v.pz = 0; v.r = t.kind === 'reps' ? set.r : set.s; v.w = set.w || weightFor(t); hush(); save(); render(); },
  briefsay() { if (READING) { READING = false; hush(); render(); return; } const td = todayPlan(), n = td.targets.length; READING = true; hush(); td.targets.forEach((t, i) => { const mt = MOVE_TEXT[t.m], lines = [`${i + 1}${dot()} ${mname(t.m)}${dot()} ${T('saySets', t.sets)} ${aimWord(t)}${dot()}`, ...mt.cues.slice(0, 3).map(L), L(mt.breath)]; lines.forEach((x, j) => say(x, { q: 1, force: 1, end: i === n - 1 && j === lines.length - 1 ? () => { READING = false; if (VIEW.name === 'brief') render(); } : null })); }); render(); },
  gplus() { const v = M.live; if (v.pz) v.left += 15000 / FAST; else v.end += 15000 / FAST; v.plus = (v.plus || 0) + 15; save(); render(); },
  gr(a) { const v = M.live; v.r = Math.max(0, Math.min(300, v.r + +a * (liveStep().t.kind === 'reps' ? 1 : 5))); $('#grv').textContent = v.r; stepEnds(); save(); },
  gw(a) { stepW(+a); $('#gwv').textContent = M.live.w ? wNum(M.live.w) : '0'; stepEnds(); save(); },
  geff(a) { if (!M.live.fix) M.live.plus = 0; logSet(+a); },
  gskip() { const v = M.live; if (v.st === 'rest') { v.plus = 0; return toStep(v.i + 1, { rested: 1 }); } v.sets = v.sets.filter(x => x.k !== v.i); toStep(v.i + 1); },
  gskipwarm() { const v = M.live, i = v.steps.findIndex(s => s.phase === 'work'); toStep(i < 0 ? v.steps.length : i); },
  gprev() { const v = M.live; hush(); if (v.st === 'log' && v.fix) { v.st = 'rest'; v.end = Date.now() + v.fix; v.fix = 0; v.pz = 0; save(); render(); return; } if (v.st !== 'ready') { if (v.st === 'rest') v.sets = v.sets.filter(x => x.k !== v.i); v.st = 'ready'; v.pz = 0; v.plus = 0; v.rp = 0; save(); render(); return; } if (v.i > 0) { v.sets = v.sets.filter(x => x.k !== v.i - 1); toStep(v.i - 1, { hold: 1 }); } },
  gend() { const n = M.live.sets.length; ask(`<h2>${T('gEndH')}</h2><p>${T(n ? 'gEndP' : 'gEndP0', n)}</p><div class="dbtn col"><button class="btn big" data-act="shut">${T('gKeep')}</button>${n ? `<button class="btn" data-act="gsave">${T('gSave')}</button>` : ''}<button class="btn ghost danger" data-act="gdrop">${T('gDrop')}</button></div>`); },
  gsave() { shut(); finishSession(true); }, gdrop() { shut(); finishSession(false); },
  gtier(a) { M.tier.push = M.tier.push === +a ? undefined : +a; if (M.tier.push === undefined) delete M.tier.push; /* moving up or down the push-up ladder takes back an earlier choice for that place in the session */ for (const pl of ['home', 'gym']) M.prof = GYM.setPick(M.prof, pl, 'push', null); save(); render(); },
  /* the other movements that do the job of one in the plan; choosing one keeps it for that place */
  swap(a) { const [place, slot, cur] = a.split(':'), opts = GYM.options(M.prof, place, slot, cur), two = hasPlaces(), sep = M.lang ? '、' : ', ';
    ask(`<h2>${T('swapH')}</h2><p>${two ? T('swapP.' + place) : T('swapP1')}</p><ul class="sw-list">${opts.map(o => { const gear = o.need.map(n => low(T('gear.' + n))).join(sep);
      const why = o.limit ? T('swapNoLimit', low(T('limit.' + o.limit))) : o.need.length ? (two ? T('swapNoGear.' + place, gear) : T('swapNoGear1', gear)) : o.on ? T(o.mine ? 'swapMine' : 'swapNow') : GYM.CAT[o.m].need.length ? listOf(GYM.CAT[o.m].need.map(n => T('gear.' + n))) : T('gear.none');
      const inner = `<span class="mthumb">${thumb(o.m)}</span><span class="sw-txt"><b>${esc(mname(o.m))}</b><i>${why}</i></span>${o.on ? ic('check') : ''}`;
      return `<li>${o.ok ? `<button class="sw-opt${o.on ? ' on' : ''}" data-act="swapSet" data-arg="${place}:${slot}:${o.m}" aria-pressed="${o.on}">${inner}</button>` : `<button class="sw-opt off" disabled>${inner}</button>`}</li>`; }).join('')}</ul>
      <div class="dbtn col">${opts.some(o => o.mine) ? `<button class="btn ghost" data-act="swapSet" data-arg="${place}:${slot}:">${T('swapAuto')}</button>` : ''}<button class="btn" data-act="shut">${T('cancel')}</button></div>`); },
  swapSet(a) { const [place, slot, id] = a.split(':'); M.prof = GYM.setPick(M.prof, place, slot, id || null); save(); shut(); render(); toast(id ? T('swapDone', mmid(id)) : T('swapUndone')); },
  gfin() { M.live = null; save(); NAV = []; location.hash = '#/today'; }
};
document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (!el || el.disabled) return; const fn = ACT[el.dataset.act]; if (fn) { e.preventDefault(); fn(el.dataset.arg || '', el); } });
document.addEventListener('keydown', e => { if (VIEW.name === 'go' && (e.key === ' ' || e.key === 'Enter') && !e.target.closest('button, input, a')) { const b = $('.gmain'); if (b) { e.preventDefault(); b.click(); } } if (e.key === 'Enter' && e.target.id === 'dbadd') { e.preventDefault(); ACT.wdbadd(); } });
/* while a number is being typed on a phone the keyboard covers half the screen: the bottom bar steps aside */
document.addEventListener('focusin', e => { if (e.target.matches('input[type="number"], input[type="text"], textarea')) document.body.classList.add('typing'); });
document.addEventListener('focusout', () => document.body.classList.remove('typing'));
$('dialog.dlg').addEventListener('click', e => { if (e.target === e.currentTarget) shut(); });

/* ---------- start ---------- */
share(); if (!/^#\//.test(location.hash)) { try { history.replaceState(history.state, '', location.pathname + location.search + '#/today'); } catch (e) { /* a page that will not let its address be changed */ } }
route();
window.__SHOWUP__ = { get M() { return M; }, set M(v) { M = v; }, GYM, save, render, go, back, todayPlan, thePlan, FAST, SAID, get SP() { return !!SP; }, get NAV() { return NAV; }, get PLAYERS() { return PLAYERS; } };
