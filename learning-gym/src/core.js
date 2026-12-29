/* Show Up: the rules. The profile, the plan made from it, what to aim for today, what to do after a break, progress and ranks,
   and the checker every text has to pass. No screen code, so it runs in node.
   Every number here that comes from a source names it (ids are in sources.js). Where a number is this tool's own cautious rule
   built on a source, the comment says so, and so does the screen. */
const GYM = (() => {
'use strict';
/* ---------- dates: a day is 'YYYY-MM-DD' in the player's own time ---------- */
const pad = n => String(n).padStart(2, '0');
const day = t => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const noon = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12).getTime(); };
const gap = (a, b) => Math.round((noon(b) - noon(a)) / 864e5);
const wday = s => (new Date(noon(s)).getDay() + 6) % 7;          // 0 Monday ... 6 Sunday
const addDays = (s, n) => day(noon(s) + n * 864e5);

/* ---------- the movements as the plan sees them ----------
   slot   the job it does      need  what it needs: db dumbbells, bench, bands, bar, gym; '' nothing
   lvl    1 easiest            kind  reps, hold (seconds), time (minutes)       lo, hi  the range to work in      rest  seconds
   no     limits it is left out for: knee, shoulder, back, wrist     side  true when counted for each side     big  a large many-joint lift */
const CAT = {
  squat: { slot: 'squat', need: [], lvl: 1, kind: 'reps', lo: 8, hi: 15, rest: 75, no: ['knee'], big: 1 },
  goblet: { slot: 'squat', need: ['db'], lvl: 2, kind: 'reps', lo: 8, hi: 12, rest: 90, no: ['knee'], big: 1, load: 1 },
  legpress: { slot: 'squat', need: ['gym'], lvl: 1, kind: 'reps', lo: 8, hi: 12, rest: 90, no: ['knee'], big: 1, load: 1 },
  lunge: { slot: 'lunge', need: [], lvl: 2, kind: 'reps', lo: 6, hi: 12, rest: 75, no: ['knee'], side: 1, big: 1 },
  bridge: { slot: 'bridge', need: [], lvl: 1, kind: 'reps', lo: 10, hi: 15, rest: 60, no: [] },
  hinge: { slot: 'hinge', need: [], lvl: 1, kind: 'reps', lo: 10, hi: 15, rest: 60, no: ['back'], big: 1 },
  rdl: { slot: 'hinge', need: ['db'], lvl: 2, kind: 'reps', lo: 8, hi: 12, rest: 90, no: ['back'], big: 1, load: 1 },
  inclinepush: { slot: 'push', need: [], lvl: 1, kind: 'reps', lo: 6, hi: 15, rest: 75, no: ['wrist'], big: 1 },
  kneepush: { slot: 'push', need: [], lvl: 2, kind: 'reps', lo: 6, hi: 15, rest: 75, no: ['wrist'], big: 1 },
  pushup: { slot: 'push', need: [], lvl: 3, kind: 'reps', lo: 5, hi: 15, rest: 90, no: ['wrist'], big: 1 },
  floorpress: { slot: 'press', need: ['db'], lvl: 1, kind: 'reps', lo: 8, hi: 12, rest: 90, no: [], big: 1, load: 1 },
  dbbench: { slot: 'press', need: ['db', 'bench'], lvl: 2, kind: 'reps', lo: 8, hi: 12, rest: 90, no: [], big: 1, load: 1 },
  chestpress: { slot: 'press', need: ['gym'], lvl: 1, kind: 'reps', lo: 8, hi: 12, rest: 90, no: [], big: 1, load: 1 },
  ohp: { slot: 'vpush', need: ['db'], lvl: 2, kind: 'reps', lo: 8, hi: 12, rest: 90, no: ['shoulder'], big: 1, load: 1 },
  onearmrow: { slot: 'row', need: ['db', 'bench'], lvl: 1, kind: 'reps', lo: 8, hi: 12, rest: 75, no: [], side: 1, big: 1, load: 1 },
  row: { slot: 'row', need: ['db'], lvl: 2, kind: 'reps', lo: 8, hi: 12, rest: 90, no: ['back'], big: 1, load: 1 },
  cablerow: { slot: 'row', need: ['gym'], lvl: 1, kind: 'reps', lo: 8, hi: 12, rest: 90, no: [], big: 1, load: 1 },
  bandrow: { slot: 'row', need: ['bands'], lvl: 1, kind: 'reps', lo: 10, hi: 15, rest: 60, no: [], big: 1 },
  superman: { slot: 'row', need: [], lvl: 1, kind: 'reps', lo: 8, hi: 12, rest: 60, no: ['back'] },
  pulldown: { slot: 'vpull', need: ['gym'], lvl: 1, kind: 'reps', lo: 8, hi: 12, rest: 90, no: [], big: 1, load: 1 },
  pullup: { slot: 'vpull', need: ['bar'], lvl: 3, kind: 'reps', lo: 3, hi: 10, rest: 120, no: ['shoulder'], big: 1 },
  curl: { slot: 'biceps', need: ['db'], lvl: 1, kind: 'reps', lo: 8, hi: 12, rest: 60, no: [], load: 1 },
  triext: { slot: 'triceps', need: ['db'], lvl: 1, kind: 'reps', lo: 8, hi: 12, rest: 60, no: ['shoulder'], load: 1 },
  dip: { slot: 'triceps', need: [], lvl: 3, kind: 'reps', lo: 6, hi: 12, rest: 75, no: ['shoulder', 'wrist'] },
  plank: { slot: 'brace', need: [], lvl: 1, kind: 'hold', lo: 20, hi: 45, rest: 45, no: [] },
  deadbug: { slot: 'core', need: [], lvl: 1, kind: 'reps', lo: 6, hi: 10, rest: 45, no: [], side: 1 },
  birddog: { slot: 'core', need: [], lvl: 1, kind: 'reps', lo: 6, hi: 10, rest: 45, no: ['wrist'], side: 1 },
  curlup: { slot: 'core', need: [], lvl: 1, kind: 'reps', lo: 8, hi: 15, rest: 45, no: ['back'] },
  legraise: { slot: 'core', need: [], lvl: 2, kind: 'reps', lo: 8, hi: 12, rest: 45, no: ['back'] },
  mountain: { slot: 'core', need: [], lvl: 3, kind: 'hold', lo: 20, hi: 40, rest: 45, no: ['wrist', 'knee', 'back'] },
  walk: { slot: 'cardio', need: [], lvl: 1, kind: 'time', lo: 10, hi: 45, rest: 0, no: [] },
  march: { slot: 'cardio', need: [], lvl: 1, kind: 'hold', lo: 60, hi: 120, rest: 30, no: [] }
};
/* which muscles a movement counts for when weekly sets are added up (main muscles a whole set, helpers half) */
const AREA = { chest: ['chest'], arms: ['biceps', 'triceps'], core: ['abs', 'obliques'], back: ['lats', 'upback'], legs: ['quads', 'hams'], glutes: ['glutes'], shoulders: ['delts'] };
const SLOT_FOR = { chest: ['press', 'push'], arms: ['biceps', 'triceps'], core: ['brace', 'core'], back: ['row', 'vpull'], legs: ['squat', 'lunge', 'hinge'], glutes: ['bridge', 'hinge'], shoulders: ['vpush'] };

/* ---------- the profile ---------- */
const EXP = ['new', 'some', 'steady'], GOALS = ['fat', 'muscle', 'strong', 'health'], FOCUS = ['arms', 'chest', 'core', 'back', 'legs', 'glutes', 'shoulders'], LIMITS = ['knee', 'shoulder', 'back', 'wrist'], GEAR = ['db', 'bench', 'bands', 'bar', 'gym'], MINS = [20, 30, 45, 60];
const WEEK = { 1: [2], 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5], 6: [0, 1, 2, 3, 4, 5] };
const blank = () => ({ exp: 'new', goals: ['fat', 'muscle'], focus: ['arms', 'chest', 'core'], wdays: [0, 2, 4], mins: 30, gear: [], db: [], limits: [], order: 'sets', fav: [] });
function tidy(p) { const b = blank(), o = { ...b, ...(p || {}) }, list = (v, all) => Array.isArray(v) ? [...new Set(v.filter(x => all.includes(x)))] : [];
  o.exp = EXP.includes(o.exp) ? o.exp : 'new'; o.goals = list(o.goals, GOALS); if (!o.goals.length) o.goals = ['health']; o.focus = list(o.focus, FOCUS); o.limits = list(o.limits, LIMITS); o.gear = list(o.gear, GEAR);
  o.wdays = [...new Set((Array.isArray(o.wdays) ? o.wdays : b.wdays).filter(d => Number.isInteger(d) && d >= 0 && d < 7))].sort((a, c) => a - c).slice(0, 6); if (!o.wdays.length) o.wdays = b.wdays;
  o.mins = MINS.includes(+o.mins) ? +o.mins : 30; o.order = o.order === 'rounds' ? 'rounds' : 'sets';
  o.db = [...new Set((Array.isArray(o.db) ? o.db : []).map(Number).filter(w => w > 0 && w <= 100).map(w => Math.round(w * 2) / 2))].sort((a, c) => a - c); if (!o.db.length) o.gear = o.gear.filter(g => g !== 'db'); if (!o.gear.includes('db')) o.db = [];
  o.fav = [...new Set((Array.isArray(o.fav) ? o.fav : []).filter(id => CAT[id] && PICK[CAT[id].slot]))].slice(0, 12);
  return o; }

/* ---------- two places ----------
   Someone who goes to a gym on some days and trains at home on others chooses the place on the day. At home the plan uses
   what is at home; at a gym it uses machines, a bench, a bar and a full rack of dumbbells. Progress is kept for each movement,
   so a movement done in only one of the two places picks up where it stopped there. */
const RACK = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40];
const places = prof => (tidy(prof).gear.includes('gym') ? ['home', 'gym'] : ['home']);
function at(prof, place) { const p = tidy(prof); if (!p.gear.includes('gym')) return p; /* at the gym a first try starts from the lightest weight the player owns at home, the one they know, or from 5 kg; the tag still says to find a weight that feels good */
  return place === 'gym' ? { ...p, gear: ['db', 'bench', 'bar', 'gym'], db: RACK, place: 'gym', start: RACK.reduce((b, x) => (Math.abs(x - (p.db[0] || 5)) < Math.abs(b - (p.db[0] || 5)) ? x : b), RACK[0]) } : { ...p, gear: p.gear.filter(g => g !== 'gym'), place: 'home' }; }
/* the plan for one place; when one place can only do whole-body sessions, both do, so the sessions keep their turns */
function planFor(prof, place, opt = {}) { const ps = places(prof), i = Math.max(0, ps.indexOf(place)), all = ps.map(x => plan(at(prof, x), opt)), full = all.some(x => x.kind === 'full');
  const out = full && all[i].kind !== 'full' ? plan(at(prof, ps[i]), { ...opt, kind: 'full' }) : all[i]; out.place = ps[i]; out.places = ps; out.why = [...out.why, ...(ps.length > 1 ? [['wPlace', [], []]] : []), ...(out.prof.fav.length ? [['wFav', [], []]] : [])]; return out; }
const likable = () => Object.keys(CAT).filter(id => PICK[CAT[id].slot]);
/* what became of each movement the player said they already do and like: in the plan, in the plan at one place only, or replaced and why */
function favReport(prof, opt = {}) { const p = tidy(prof), ps = places(p), all = ps.map(x => planFor(p, x, opt)), plans = all;
  return p.fav.map(id => { const c = CAT[id], inAt = ps.filter((x, i) => plans[i].sessions.some(s => s.items.some(it => it.m === id))), fitAt = ps.filter(x => has(at(p, x), id));
    const alt = (() => { const plans = ps.map((x, i) => [x, all[i]]).filter(([x]) => !inAt.includes(x)).map(([, pl]) => pl); for (const pl of plans) for (const s of pl.sessions) for (const it of s.items) if (it.m !== id && CAT[it.m].slot === c.slot) return it.m; for (const f of FALL[c.slot] || []) for (const pl of plans) for (const s of pl.sessions) for (const it of s.items) if (CAT[it.m].slot === f) return it.m; return null; })();
    const why = inAt.length ? null : c.no.some(l => p.limits.includes(l)) ? 'limit' : !fitAt.length ? 'gear' : 'room';
    return { m: id, inAt, fitAt, all: inAt.length === ps.length, why, limit: c.no.find(l => p.limits.includes(l)) || null, need: c.need.filter(n => !ps.some(x => at(p, x).gear.includes(n))), alt: inAt.length === ps.length ? null : alt }; }); }

/* ---------- choosing movements ---------- */
const has = (p, id) => CAT[id].need.every(n => p.gear.includes(n)) && !CAT[id].no.some(l => p.limits.includes(l));
const top = p => p.exp === 'new' ? 2 : 3;      // the hardest level offered at the start: someone new does not start on full push-ups or pull-ups
/* the order each slot is tried in: loaded and supported first when the equipment is there */
const PICK = { squat: ['goblet', 'legpress', 'squat'], lunge: ['lunge'], bridge: ['bridge'], hinge: ['rdl', 'hinge'], press: ['dbbench', 'floorpress', 'chestpress'], push: ['pushup', 'kneepush', 'inclinepush'],
  vpush: ['ohp'], row: ['onearmrow', 'row', 'cablerow', 'bandrow', 'superman'], vpull: ['pulldown', 'pullup'], biceps: ['curl'], triceps: ['triext', 'dip'], brace: ['plank'], core: ['birddog', 'deadbug', 'curlup', 'legraise', 'mountain'] };
/* when a slot has nothing left (a limit or no equipment), the nearest job that does */
const FALL = { squat: ['bridge', 'hinge'], lunge: ['bridge'], hinge: ['bridge'], press: ['push'], push: ['press'], vpush: ['press', 'push'], vpull: ['row'], row: ['vpull'], biceps: ['row'], triceps: ['push', 'press'], core: ['brace'], brace: ['core'], bridge: [] };
function choose(p, slot, taken = [], tier = {}, tried = []) { if (tried.includes(slot)) return null; tried = [...tried, slot]; const ok = id => has(p, id) && !taken.includes(id) && !(tried.length > 1 && taken.some(t => CAT[t].slot === CAT[id].slot)), list = PICK[slot] || [];
  /* a movement the player already does and likes comes first, whatever its level: they have shown they can do it */
  for (const id of p.fav || []) if (CAT[id].slot === slot && ok(id)) return id;
  if (slot === 'push') { const chain = ['inclinepush', 'kneepush', 'pushup'], start = tier.push != null ? tier.push : p.exp === 'new' ? 0 : p.exp === 'some' ? 1 : 2; for (let i = Math.min(2, Math.max(0, start)); i >= 0; i--) if (ok(chain[i])) return chain[i]; }
  else for (const id of list) if (ok(id) && CAT[id].lvl <= top(p)) return id;
  for (const f of FALL[slot] || []) { const id = choose(p, f, taken, tier, tried); if (id) return id; }
  return null; }

/* ---------- the plan ----------
   Full body on 1 to 3 days, upper and lower halves on 4 or more. That split is this tool's choice, made so that every muscle
   group is trained about twice a week with rest days between (ACSM 2026: all major muscle groups at least twice weekly; ACSM 2009:
   2 to 3 days a week for novices, 3 to 4 for intermediates; AHA 2023: planned rest days). Sets and reps: 1 to 3 sets of 8 to 12
   (AHA 2023; ACSM 2009 gives 8 to 12 for novices). Rest: a little over a minute (Singer 2024), up to two minutes on the heaviest. */
const TEMPLATE = {
  full: [{ id: 'A', slots: ['squat', 'push', 'row', 'brace', 'hinge', 'vpush', 'core', 'biceps', 'bridge', 'triceps', 'lunge'] }, { id: 'B', slots: ['hinge', 'press', 'vpull', 'core', 'lunge', 'triceps', 'brace', 'bridge', 'squat', 'biceps', 'vpush'] }],
  split: [{ id: 'U1', slots: ['press', 'row', 'vpush', 'vpull', 'biceps', 'triceps', 'brace', 'push'] }, { id: 'L1', slots: ['squat', 'hinge', 'lunge', 'bridge', 'core', 'brace'] },
    { id: 'U2', slots: ['push', 'vpull', 'press', 'row', 'triceps', 'biceps', 'core', 'vpush'] }, { id: 'L2', slots: ['hinge', 'squat', 'bridge', 'lunge', 'brace', 'core'] }]
};
const COUNT = { 20: 4, 30: 5, 45: 6, 60: 8 };
const setTime = it => (it.kind === 'hold' ? (it.lo + it.hi) / 2 + 10 : it.side ? 70 : 40) + it.rest;      // seconds one set takes, rest included
function plan(prof, opt = {}) { const p = tidy(prof), days = p.wdays.length, tier = opt.tier || {}, n = COUNT[p.mins]; let kind = opt.kind || (days >= 4 ? 'split' : 'full'), thin = false;
  const week1 = (opt.week || 1) <= 2, baseSets = p.exp === 'new' && week1 ? 2 : 3;
  const upper = id => /^U/.test(id), lower = id => /^L/.test(id);
  const make = kind => TEMPLATE[kind].map((t, ti) => { const taken = [], items = [], used = [];
    /* the first four slots are the frame of the session; then the areas the player asked for, each session starting from a different
       one of the two jobs of an area (curls on one day, triceps on the other); then the rest of the list */
    const mine = kind === 'full' ? null : upper(t.id) ? ['press', 'push', 'biceps', 'triceps', 'row', 'vpull', 'vpush', 'brace', 'core'] : ['squat', 'lunge', 'hinge', 'bridge', 'brace', 'core'];
    const frame = t.slots.slice(0, 4), extra = [], favs = p.fav.map((_, i) => p.fav[(i + ti) % p.fav.length]), pf = { ...p, fav: favs }, liked = [...new Set(favs.map(id => CAT[id].slot))].filter(s => !mine || mine.includes(s));
    for (const turn of [0, 1]) for (const f of p.focus) { const list = SLOT_FOR[f], s = list[(turn + ti) % list.length]; if (list.length < 2 && turn) continue; if (!mine || mine.includes(s)) extra.push(s); }
    const order = [...frame, ...liked, ...extra, ...t.slots.slice(4)];
    const add = s => { if (used.includes(s)) return; const id = choose(pf, s, taken, tier); if (!id || used.includes(CAT[id].slot)) return; used.push(s); if (!used.includes(CAT[id].slot)) used.push(CAT[id].slot); taken.push(id);
      const c = CAT[id], focus = p.focus.some(f => SLOT_FOR[f].includes(c.slot)), fav = p.fav.includes(id), sets = Math.max(1, baseSets + (focus && c.big && p.exp !== 'new' ? 1 : 0));
      items.push({ m: id, slot: s, sets, kind: c.kind, lo: c.lo, hi: c.hi, rest: p.order === 'rounds' ? Math.min(c.rest, 40) : c.rest, side: !!c.side, load: !!c.load, focus, fav }); };
    const total = () => 300 + items.reduce((a, it) => a + it.sets * setTime(it), 0);
    for (const s of order) { if (items.length >= n) break; add(s); }
    /* a long session with few sets (the first two weeks) takes more movements instead of more sets */
    for (const s of order) { if (items.length >= 9 || total() > p.mins * 60 - 300) break; add(s); }
    /* big lifts first while fresh, small ones after, the trunk last (ACSM 2009: large before small, many-joint before single-joint) */
    const rank = it => CAT[it.m].big ? 0 : ['brace', 'core'].includes(CAT[it.m].slot) ? 2 : 1; items.sort((a, b) => rank(a) - rank(b));
    /* keep to the minutes asked for: 5 for the warm-up, then trim a set from the small movements, then from the rest */
    for (const pass of [it => !CAT[it.m].big && it.sets > 2, it => it.sets > 2, it => !CAT[it.m].big && it.sets > 1]) for (let i = items.length - 1; i >= 0 && total() > p.mins * 60 + 240; i--) if (pass(items[i])) items[i].sets--;
    while (total() > p.mins * 60 + 420 && items.length > 3) items.pop();
    return { id: t.id, items, mins: Math.round(total() / 60) }; });
  /* with little equipment or several sore areas an upper-body day can come out too thin to be worth a day: then every session is whole body */
  let sessions = make(kind); if (kind === 'split' && sessions.some(s => s.items.length < 3)) { kind = 'full'; thin = true; sessions = make(kind); }
  /* which session falls on which day of the week: they simply take turns */
  const week = Array(7).fill(null); p.wdays.forEach((d, i) => { week[d] = sessions[i % sessions.length].id; });
  const close = p.wdays.some((d, i) => p.wdays.includes((d + 1) % 7)) && kind === 'full' && days > 1;
  /* sets a week for each muscle: a main muscle counts one, a helper half (the usual way of counting in the volume studies) */
  const turns = sessions.map((s, i) => p.wdays.filter((d, j) => j % sessions.length === i).length);
  return { prof: p, kind, days, sessions, week, close, turns, baseSets, why: reasons(p, kind, sessions, close, baseSets, thin), swaps: swaps(p), cardio: cardio(p) }; }
function weeklySets(pl, MOVES) { const out = {}; pl.sessions.forEach((s, i) => { for (const it of s.items) { const mv = MOVES[it.m]; if (!mv) continue; for (const m of mv.mus.p) out[m] = (out[m] || 0) + it.sets * pl.turns[i]; for (const m of mv.mus.s) out[m] = (out[m] || 0) + it.sets * pl.turns[i] * .5; } }); return out; }
/* what was changed because of a limit or missing equipment, so the plan can say so */
function swaps(p) { const out = []; for (const l of p.limits) out.push({ limit: l, out: Object.keys(CAT).filter(id => CAT[id].no.includes(l)) }); return out; }
/* moving on the other days: WHO 2020, 150 to 300 minutes a week of moderate activity (or 75 to 150 vigorous) on top of 2 or more days of strengthening */
function cardio(p) { const fat = p.goals.includes('fat'), target = fat ? 200 : 150, free = Math.max(1, 7 - p.wdays.length), per = Math.min(45, Math.max(20, Math.ceil(target / Math.min(5, free + 1) / 5) * 5)); return { target, max: 300, per, days: Math.min(5, free + 1), fat }; }
/* why the plan looks the way it does: [key, numbers to put in, sources] */
function reasons(p, kind, sessions, close, baseSets, thin) { const d = p.wdays.length, r = [];
  r.push(kind === 'full' ? ['wFull', [d], ['acsm26', 'who20']] : ['wSplit', [d], ['freq16', 'aha23']]);
  if (thin) r.push(['wThin', [], []]);
  if (d === 1) r.push(['wOne', [], ['who20', 'acsm26']]);
  if (close) r.push(['wClose', [], ['ahaStrength', 'aha23']]);
  r.push(p.exp === 'new' ? ['wNewSets', [baseSets], ['aha23', 'doms03']] : ['wSets', [baseSets], ['aha23', 'vol17']]);
  r.push(['wReps', [], ['acsm09', 'load17']]); r.push(['wEffort', [], ['rir16', 'fail23', 'acsm26']]); r.push(['wRest', [], ['rest24', 'rest16']]);
  if (p.focus.length) r.push(['wFocus', [], ['vol17', 'acsm26']]);
  if (p.goals.includes('fat')) { r.push(['wFat', [], ['acsm09w', 'nhsLose', 'visc16']]); r.push(['wSpot', [], ['spot07', 'spot11', 'spot23']]); }
  if (p.limits.length) r.push(['wLimit', [], ['nhsWarm', 'medlineInj']]);
  if (!p.gear.length) r.push(['wNoGear', [], ['load17', 'acsm26']]);
  if (p.order === 'rounds') r.push(['wRounds', [], ['rest24']]);
  return r; }

/* ---------- where the player is ---------- */
const sessionsOf = M => (M.log || []).filter(l => l.kind !== 'walk');
const since = M => sessionsOf(M).filter(l => !M.planAt || l.at >= M.planAt);
const blockWeek = (M, days) => Math.floor(since(M).length / Math.max(1, days)) + 1;
function nextSession(M, pl) { const done = since(M).length; return pl.sessions[done % pl.sessions.length]; }
const lastDay = M => { const s = sessionsOf(M); return s.length ? s[s.length - 1].d : null; };

/* ---------- after a break ----------
   What the studies say (sources.js: ogas11, ogas13, break13, break24, doms03, metzl20): a three week break cost previously
   untrained men no significant size or strength (Ogasawara 2011), and training in blocks with three week breaks ended level with
   training straight through (Ogasawara 2013). The longer the stop, the larger the loss (Bosquet 2013). After ten weeks off, strength
   and size dropped and then came back faster than they were first built (Halonen 2024). Soreness is most common on coming back
   after a quiet spell, so new work should be brought in over one or two weeks (Cheung 2003).
   The step-back numbers below are this tool's own cautious rule, not a published one. They borrow the shape of the 50/30/20/10
   rule from the CSCCa and NSCA guidance for coached athletes (Caterisano 2019, read only through papers that describe it, such as
   Metzl 2020): cut the amount of work by at least half in the first week back, then by 30, 20 and 10 percent. */
const RAMPS = { repeat: [], back1: [{ sets: .7, load: .9 }], back2: [{ sets: .5, load: .8 }, { sets: .7, load: .9 }], back3: [{ sets: .5, load: .7 }, { sets: .7, load: .8 }, { sets: .8, load: .9 }, { sets: .9, load: 1 }], restart: [] };
function breakKind(g) { return g == null ? 'first' : g <= 7 ? 'on' : g <= 14 ? 'repeat' : g <= 28 ? 'back1' : g <= 56 ? 'back2' : g <= 84 ? 'back3' : 'restart'; }
function resume(M, today) { const last = lastDay(M), g = last ? gap(last, today) : null, kind = breakKind(g), days = Math.max(1, tidy(M.prof).wdays.length);
  const r = M.ramp && M.ramp.n < M.ramp.steps.length * M.ramp.per ? M.ramp : null;
  /* a longer break in the middle of a way back starts the way back again from the longer break */
  if (r && ['on', 'repeat'].includes(kind)) { const i = Math.floor(r.n / r.per); return { kind: r.kind, gap: g, active: true, step: i, steps: r.steps.length, f: r.steps[i], left: r.steps.length * r.per - r.n, weeks: r.steps.length }; }
  const steps = RAMPS[kind] || [];
  return { kind, gap: g, active: false, step: 0, steps: steps.length, f: steps[0] || (kind === 'repeat' ? { sets: 1, load: 1, hold: 1 } : { sets: 1, load: 1 }), left: steps.length * days, weeks: steps.length, fresh: steps.length > 0 || kind === 'restart' }; }
/* called when a session is finished: starts, moves on or ends the way back */
function afterSession(M, today) { const last = lastDay(M), g = last ? gap(last, today) : null, kind = breakKind(g), days = Math.max(1, tidy(M.prof).wdays.length);
  if (kind === 'restart') { M.planAt = Date.now() - 1; M.ramp = null; M.restarts = (M.restarts || 0) + 1; return; }
  if (RAMPS[kind] && RAMPS[kind].length && !(M.ramp && ['on', 'repeat'].includes(kind))) M.ramp = { kind, steps: RAMPS[kind], per: days, n: 0, from: today };
  if (M.ramp) { M.ramp.n++; if (M.ramp.n >= M.ramp.steps.length * M.ramp.per) M.ramp = null; } }

/* ---------- what to aim for today ----------
   Going up: ACSM 2009 says to add 2 to 10 percent once one or two reps over the target can be done; the 2 for 2 rule (AHA 2023
   statement) raises the weight 2 to 10 percent after two extra reps in two sessions running. This tool's rule: every set at the top of the range, and the
   last set not all out, then the next weight you own, or the harder version. */
const HARDER = { inclinepush: 'kneepush', kneepush: 'pushup', squat: 'goblet', hinge: 'rdl', floorpress: 'dbbench', bandrow: 'row', superman: 'bandrow', plank: 'mountain', curlup: 'legraise', deadbug: 'legraise' };
const EASIER = { pushup: 'kneepush', kneepush: 'inclinepush', goblet: 'squat', rdl: 'hinge', dbbench: 'floorpress', lunge: 'squat', pullup: 'pulldown', dip: 'kneepush', legraise: 'curlup', mountain: 'plank', row: 'onearmrow' };
/* the last time a movement was done; with a place given, the last time it was done there (the weights of one place say little about the other), else anywhere */
const lastSets = (M, m, place) => { const s = sessionsOf(M), find = ok => { for (let i = s.length - 1; i >= 0; i--) { if (!ok(s[i])) continue; const x = (s[i].sets || []).filter(q => q.m === m); if (x.length) return { sets: x, d: s[i].d, ramp: !!s[i].ramp }; } return null; }; return (place && find(l => l.place === place)) || find(() => true); };
const nextUp = (p, w) => p.db.find(x => x > w + 1e-9) ?? null, nextDown = (p, w) => [...p.db].reverse().find(x => x < w - 1e-9) ?? null;
function target(M, it, f = { sets: 1, load: 1 }, prof) { const t = target0(M, it, f, prof), p = tidy(prof || M.prof), c = CAT[it.m];
  /* the weight used last time may not exist where the player is today: take the nearest one there is, lighter if need be, and say so */
  if (c.load && c.need.includes('db') && p.db.length && t.w != null && !p.db.some(x => Math.abs(x - t.w) < .01)) { const lower = [...p.db].reverse().find(x => x < t.w), w = lower != null ? lower : p.db[0]; if (w < t.w) { t.aim = c.hi; t.move = 'fit'; } else if (t.move !== 'start') { t.aim = c.lo; t.move = 'fit'; } t.w = w; }
  return t; }
function target0(M, it, f = { sets: 1, load: 1 }, prof) { const p = tidy(prof || M.prof), c = CAT[it.m], last = lastSets(M, it.m, p.place), ramping = f.sets < 1 || f.load < 1 || f.hold;
  const sets = Math.max(1, Math.round(it.sets * f.sets)), t = { m: it.m, sets, kind: c.kind, lo: c.lo, hi: c.hi, rest: it.rest, side: !!c.side, load: !!c.load, w: null, aim: c.lo, move: 'start', lastSets: last ? last.sets : null, lastDay: last ? last.d : null };
  if (!last) { if (c.load && c.need.includes('db') && p.db.length) t.w = p.start != null ? p.start : p.db[0]; t.aim = c.kind === 'hold' ? c.lo : Math.round((c.lo + c.hi) / 2); return t; }
  const v = last.sets.map(s => c.kind === 'hold' ? s.s || 0 : s.r || 0), w = last.sets.reduce((a, s) => Math.max(a, s.w || 0), 0), eff = last.sets[last.sets.length - 1].e || 2, min = Math.min(...v), all = min >= c.hi;
  t.w = c.load ? w || null : null;
  if (ramping) { t.move = 'ease'; if (c.load && w) { const want = w * f.load, own = c.need.includes('db') && p.db.length ? p.db.reduce((b, x) => Math.abs(x - want) < Math.abs(b - want) && x <= w ? x : b, p.db[0]) : Math.round(want * 2) / 2; t.w = Math.min(w, own); } t.aim = c.kind === 'hold' ? Math.max(c.lo, Math.round(min * (c.load ? 1 : f.load) / 5) * 5) : Math.max(c.lo, Math.min(c.hi, c.load ? min : Math.round(min * f.load))); return t; }
  if (all && eff <= 3) { if (c.load && c.need.includes('db')) { const up = nextUp(p, w); /* a small step up is taken at once; a large one (5 kg to 8 kg) only after three repetitions over the top of the range; a huge one is never asked for */
      if (up != null && (up <= w * 1.35 + .5 || (min >= c.hi + 3 && up <= w * 1.7 + .5))) { t.move = 'up'; t.w = up; t.aim = c.lo; return t; } t.move = 'more'; t.aim = Math.min(c.hi + 8, min + 1); return t; }
    if (c.load) { t.move = 'up'; t.w = Math.round(w * 1.05 * 2) / 2 > w ? Math.max(w + 2.5, Math.round(w * 1.05 / 2.5) * 2.5) : w + 2.5; t.aim = c.lo; return t; }
    if (HARDER[it.m] && has(p, HARDER[it.m])) { t.move = 'harder'; t.next = HARDER[it.m]; t.aim = c.hi; return t; }
    t.move = 'more'; t.aim = c.kind === 'hold' ? min + 5 : min + 1; return t; }
  if (min < c.lo && eff >= 3) { if (c.load && w) { const dn = c.need.includes('db') ? nextDown(p, w) : Math.max(0, w - 2.5); if (dn != null && dn > 0) { t.move = 'down'; t.w = dn; t.aim = Math.round((c.lo + c.hi) / 2); return t; } } if (!c.load && EASIER[it.m] && has(p, EASIER[it.m])) { t.move = 'easier'; t.next = EASIER[it.m]; t.aim = c.lo; return t; } t.move = 'same'; t.aim = c.lo; return t; }
  t.move = 'add'; t.aim = c.kind === 'hold' ? Math.min(c.hi, min + 5) : Math.min(c.hi, min + 1); return t; }

/* the list of steps of one session, in the order they are done: sets in a row, or rounds through every movement */
function steps(targets, order, warm = []) { const out = warm.map(w => ({ ...w, phase: 'warm' }));
  if (order === 'rounds') { const max = Math.max(0, ...targets.map(t => t.sets)); for (let r = 0; r < max; r++) targets.forEach((t, i) => { if (r < t.sets) out.push({ phase: 'work', i, set: r + 1, of: t.sets, round: r + 1, rounds: max }); }); }
  else targets.forEach((t, i) => { for (let s = 0; s < t.sets; s++) out.push({ phase: 'work', i, set: s + 1, of: t.sets }); });
  return out; }
/* a short warm-up from movements the player can do: march, then two easy rehearsals */
function warmup(p) { p = tidy(p); const w = [{ m: 'march', secs: 120 }]; w.push({ m: has(p, 'squat') ? 'squat' : 'bridge', secs: 45 }); w.push({ m: has(p, 'hinge') ? 'hinge' : has(p, 'birddog') ? 'birddog' : 'deadbug', secs: 45 }); if (has(p, 'inclinepush')) w.push({ m: 'inclinepush', secs: 40 }); return w; }

/* ---------- progress, ranks ---------- */
const RANKS = [[0, ['Day one', '第一天']], [120, ['Warming up', '热身中']], [400, ['Regular', '常客']], [900, ['Steady', '稳扎稳打']], [1800, ['Strong habit', '习惯成自然']]];
const rank = xp => { let i = 0; while (i < RANKS.length - 1 && xp >= RANKS[i + 1][0]) i++; return { i, n: RANKS[i][1], at: RANKS[i][0], next: RANKS[i + 1] ? RANKS[i + 1][0] : null }; };
const XP = { session: 50, lesson: 20, move: 5, walk: 10 };
function progress(M, counts) { const days = M.prof ? tidy(M.prof).wdays.length : 3, goal = Math.max(8, days * 8), done = sessionsOf(M).length;
  return { sessions: [Math.min(done, goal), goal], lessons: [Object.values(M.lessons || {}).filter(x => x && x.done).length, counts.lessons], moves: [Math.min(counts.moves, Object.keys(M.seen || {}).filter(k => M.seen[k]).length), counts.moves], total: done }; }
/* this week (Monday to Sunday): sessions done, minutes walked */
function thisWeek(M, today) { const mon = addDays(today, -wday(today)), days = Array(7).fill(0).map((_, i) => addDays(mon, i)); const log = (M.log || []).filter(l => l.d >= days[0] && l.d <= days[6]);
  return { days, done: days.map(d => log.filter(l => l.d === d && l.kind !== 'walk').length), walk: log.reduce((a, l) => a + (l.kind === 'walk' ? l.mins || 0 : 0), 0), mins: log.reduce((a, l) => a + (l.kind === 'walk' ? l.mins || 0 : Math.round((l.dur || 0) / 60)), 0) }; }
const streak = (M, today) => { /* weeks in a row with at least one session, counting this week if it already has one */ const s = new Set(sessionsOf(M).map(l => addDays(l.d, -wday(l.d)))); let mon = addDays(today, -wday(today)), n = 0; if (!s.has(mon)) mon = addDays(mon, -7); while (s.has(mon)) { n++; mon = addDays(mon, -7); } return n; };

/* ---------- the checker: every text is a pair, plain, with no dashes and no straight quotes ---------- */
const isPair = v => Array.isArray(v) && v.length === 2 && typeof v[0] === 'string' && typeof v[1] === 'string';
function textFaults(v, where) { const out = []; if (!isPair(v)) return [`${where}: not a pair of texts`];
  if (!v[0].trim() || !v[1].trim()) out.push(`${where}: empty text`);
  if (!/[\u4e00-\u9fff]/.test(v[1])) out.push(`${where}: no Chinese`);
  for (const s of v) { if (/[\u2013\u2014]| - |--/.test(s)) out.push(`${where}: a dash`); if (/["']/.test(s.replace(/<[^>]*>/g, ''))) out.push(`${where}: a straight quote`); }
  if (/[\u4e00-\u9fff]/.test(v[0])) out.push(`${where}: Chinese in the English text`);
  return out; }
function walkTexts(o, where, out, skip = new Set(['url', 'src', 'id', 'org', 'fig', 'ph', 'br'])) { if (isPair(o)) { out.push(...textFaults(o, where)); return; } if (Array.isArray(o)) { o.forEach((x, i) => walkTexts(x, `${where}[${i}]`, out, skip)); return; } if (o && typeof o === 'object') for (const k in o) if (!skip.has(k)) walkTexts(o[k], `${where}.${k}`, out, skip); }
function validate({ MOVES, TEXT, LESSONS, SOURCES, TX }) { const out = [], src = id => { if (!SOURCES[id]) out.push(`unknown source ${id}`); };
  for (const id in CAT) if (!MOVES[id]) out.push(`${id}: in the plan table but has no movement`);
  for (const id in MOVES) { const mv = MOVES[id], t = TEXT[id]; if (!CAT[id]) out.push(`${id}: no row in the plan table`); if (!t) { out.push(`${id}: no words`); continue; }
    for (const k of ['n', 'one', 'breath']) if (!isPair(t[k])) out.push(`${id}: no ${k}`);
    if (!(t.setup || []).length || t.setup.length < 2) out.push(`${id}: needs 2 set-up lines`);
    if ((t.steps || []).length < 3) out.push(`${id}: needs 3 steps`); for (const s of t.steps || []) if (!(s.at >= 0) || !isPair(s.t)) out.push(`${id}: a step without a time or text`);
    if ((t.cues || []).length < 2) out.push(`${id}: needs 2 cues`);
    for (const f of mv.faults || []) if (!t.faults || !t.faults[f.id] || !isPair(t.faults[f.id].n) || !isPair(t.faults[f.id].fix)) out.push(`${id}: mistake ${f.id} has no words`);
    if ((mv.faults || []).length < 2) out.push(`${id}: needs 2 mistakes`);
    if (!isPair(t.easier) || !isPair(t.harder) || !isPair(t.swap)) out.push(`${id}: needs easier, harder and swap`);
    if (!(t.src || []).length) out.push(`${id}: no source`); (t.src || []).forEach(src);
    if (t.tl && t.tl.length !== mv.tl.length) out.push(`${id}: phase names do not match the loop`);
    walkTexts(t, id, out); }
  const seen = new Set();
  for (const l of LESSONS) { if (seen.has(l.id)) out.push(`lesson ${l.id} twice`); seen.add(l.id); if ((l.cards || []).length < 3) out.push(`lesson ${l.id}: needs 3 cards`); if ((l.checks || []).length < 2) out.push(`lesson ${l.id}: needs 2 checks`);
    for (const c of l.cards || []) (c.src || []).forEach(src); if (!(l.cards || []).some(c => (c.src || []).length)) out.push(`lesson ${l.id}: no source`);
    for (const q of l.checks || []) { if (!(q.a || []).length || !(q.ok >= 0) || q.ok >= q.a.length) out.push(`lesson ${l.id}: a check without a right answer`); if (!isPair(q.why)) out.push(`lesson ${l.id}: a check without a reason`); (q.src || []).forEach(src); if (!(q.src || []).length) out.push(`lesson ${l.id}: a check without a source`); }
    walkTexts(l, 'lesson ' + l.id, out); }
  for (const id in SOURCES) { const s = SOURCES[id]; if (!/^https:\/\//.test(s.url)) out.push(`source ${id}: not https`); out.push(...textFaults(s.n, 'source ' + id)); }
  const urls = Object.values(SOURCES).map(s => s.url); urls.forEach((u, i) => { if (urls.indexOf(u) !== i) out.push(`source address twice: ${u}`); });
  walkTexts(TX, 'TX', out);
  return out; }

return { day, gap, wday, addDays, noon, CAT, AREA, SLOT_FOR, EXP, GOALS, FOCUS, LIMITS, GEAR, MINS, WEEK, RACK, blank, tidy, places, at, planFor, favReport, likable, has, choose, plan, weeklySets, sessionsOf, since, blockWeek, nextSession, lastDay, RAMPS, breakKind, resume, afterSession, HARDER, EASIER, lastSets, target, steps, warmup, RANKS, rank, XP, progress, thisWeek, streak, isPair, textFaults, validate, setTime };
})();
if (typeof module !== 'undefined') module.exports = GYM;
