/* Show Up: the checks. Run: node --test test/
   They read the same files the page is built from, so a broken text, plan rule, figure or build fails here before it reaches a screen. */
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), B = require(path.join(root, 'scripts', 'build.js'));
const { RIG, MOVES, BODY3D, MOVE_TEXT, GYM, SOURCES, LESSONS, FIGS, TX } = B.load();
const APP = ['app-a.js', 'app-b.js', 'app-c.js'].map(f => fs.readFileSync(path.join(root, 'src', f), 'utf8')).join('\n');
const plain = v => JSON.parse(JSON.stringify(v));      // values made in the sandbox, as plain values of this file

/* ---------- content ---------- */
test('every text is a pair in plain words: both languages, no dashes, no straight quotes', () => {
  const out = GYM.validate({ MOVES, TEXT: MOVE_TEXT, LESSONS, SOURCES, TX });
  assert.deepEqual(plain(out), []);
});
test('the counts the report gives are the counts in the files', () => {
  assert.equal(Object.keys(MOVES).length, 32); assert.equal(LESSONS.length, 14); assert.ok(Object.keys(SOURCES).length >= 120);
  for (const id in MOVES) assert.ok(MOVE_TEXT[id], `${id} has words`);
});
test('every source is used, and everything that names a source names one that exists', () => {
  const used = new Set();
  for (const id in MOVE_TEXT) for (const s of MOVE_TEXT[id].src) used.add(s);
  for (const l of LESSONS) { for (const c of l.cards) for (const s of c.src || []) used.add(s); for (const q of l.checks) for (const s of q.src || []) used.add(s); }
  const core = fs.readFileSync(path.join(root, 'src', 'core.js'), 'utf8');
  for (const m of (core + APP).matchAll(/\[('[a-zA-Z0-9]+'(?:, '[a-zA-Z0-9]+')*)\]/g)) for (const s of m[1].split(', ')) { const id = s.slice(1, -1); if (SOURCES[id]) used.add(id); }
  for (const m of APP.matchAll(/SOURCES\.([a-zA-Z0-9]+)/g)) used.add(m[1]);
  for (const m of APP.matchAll(/srcList\(\[([^\]]*)\]/g)) for (const s of m[1].split(',')) { const id = s.trim().replace(/^\.\.\..*$/, '').replace(/'/g, ''); if (id) assert.ok(SOURCES[id], `the screens name a source that does not exist: ${id}`); }
  const unused = Object.keys(SOURCES).filter(id => !used.has(id));
  assert.deepEqual(unused, [], 'sources nobody cites');
  for (const id in SOURCES) { const s = SOURCES[id]; assert.ok(['guide', 'study', 'how'].includes(s.kind), id); assert.match(s.url, /^https:\/\/[a-z0-9.-]+\//, id); assert.ok(s.org, id); }
});
test('every word the screens ask for exists, and no word is left unused', () => {
  const tx = k => { const a = k.split('.'); return a.length === 1 ? TX.ui[k] : (TX[a[0]] || {})[a[1]]; };
  const fixed = new Set(), groups = new Set(), prefixes = new Set();
  for (const m of APP.matchAll(/\bT\('([A-Za-z0-9_.]+)'\s*([,)+])/g)) { if (m[2] === '+') { if (m[1].endsWith('.')) groups.add(m[1].slice(0, -1)); else prefixes.add(m[1]); } else fixed.add(m[1]); }
  for (const m of APP.matchAll(/\? '([A-Za-z0-9_.]+)' : '([A-Za-z0-9_.]+)'/g)) for (const k of [m[1], m[2]]) if (tx(k)) fixed.add(k);
  for (const m of APP.matchAll(/tx\('?([a-zA-Z]+)P?\.?' \+/g)) groups.add(m[1]);
  for (const k of fixed) if (k.includes('.')) groups.add(k.split('.')[0]);
  for (const m of APP.matchAll(/pickCards\('[a-z]+', .*?, (?:true|false), '([a-z]+)'\)/g)) { groups.add(m[1]); groups.add(m[1] + 'P'); }
  for (const k of fixed) assert.ok(tx(k), `the screens ask for a text that does not exist: ${k}`);
  for (const g of ['day', 'dayL', 'unsure', 'expP', 'goalP', 'limitP', 'gearP', 'orderP']) groups.add(g);
  for (const g of groups) assert.ok(TX[g], `no group of texts called ${g}`);
  const usedUi = k => fixed.has(k) || (/[HP]$/.test(k) && APP.includes(`'${k.slice(0, -1)}'`)) || [...prefixes].some(p => k.startsWith(p)) || APP.includes(`'${k}'`) || APP.includes(`TX.ui.${k}`);
  assert.deepEqual(Object.keys(TX.ui).filter(k => !usedUi(k)), [], 'interface texts nothing shows');
  assert.deepEqual(Object.keys(TX).filter(g => g !== 'ui' && !groups.has(g)), [], 'groups of texts nothing shows');
  /* the groups that are looked up by a value from the rules have a word for every value */
  for (const [g, list] of [['exp', GYM.EXP], ['expP', GYM.EXP], ['goal', GYM.GOALS], ['goalP', GYM.GOALS], ['focus', GYM.FOCUS], ['limit', GYM.LIMITS], ['limitP', GYM.LIMITS], ['gear', ['none', ...GYM.GEAR]], ['gearP', GYM.GEAR], ['mus', RIG.MUSCLES], ['order', ['sets', 'rounds']], ['orderIn', ['sets', 'rounds']], ['orderP', ['sets', 'rounds']]])
    for (const v of list) assert.ok(GYM.isPair(TX[g][v]), `${g}.${v}`);
  for (const id in MOVES) { assert.ok(TX.grp[MOVES[id].group], `group ${MOVES[id].group}`); for (const s of MOVES[id].tl) { assert.ok(TX.ph[s.ph], `${id}: phase ${s.ph}`); assert.ok(TX.br[s.br], `${id}: breath ${s.br}`); } }
  for (const k of ['start', 'ease', 'up', 'more', 'harder', 'down', 'easier', 'same', 'add']) assert.ok(TX.tag[k], `tag ${k}`);
  for (const k of ['first', 'repeat', 'back1', 'back2', 'back3', 'restart']) { assert.ok(TX.back[k + 'H'], k); assert.ok(TX.back[k + 'P'], k); }
});
test('lessons: a picture on a card is one that exists, and the words fit the break rule', () => {
  for (const l of LESSONS) for (const c of l.cards) { if (!c.fig) continue; if (c.fig.startsWith('move:')) assert.ok(MOVES[c.fig.slice(5)], c.fig); else if (c.fig.startsWith('pair:')) { const [, id, f] = c.fig.split(':'); assert.ok(MOVES[id].faults.some(x => x.id === f), c.fig); } else assert.equal(typeof FIGS[c.fig], 'function', c.fig); }
  assert.ok(LESSONS.every(l => l.cards.some(c => c.fig)), 'every lesson has a moving picture');
  assert.deepEqual(LESSONS.map(l => l.id), ['start', 'week', 'fat', 'spot', 'grow', 'effort', 'overload', 'warm', 'rest', 'eat', 'sore', 'stop', 'break', 'form']);
});
test('lesson diagrams draw at any moment, in both languages, with no broken number', () => {
  for (const k in FIGS) for (const lang of [0, 1]) for (let t = 0; t < 21; t += .37) { const s = FIGS[k](t, p => p[lang], { kg: 62, wdays: [1, 4], sets: 9 }); assert.equal(typeof s, 'string'); assert.ok(s.length > 80, k); assert.ok(!/NaN|undefined|Infinity/.test(s), `${k} at ${t}`); }
});

/* ---------- the plan ---------- */
const profiles = function* () { const gears = [[], ['db'], ['db', 'bench'], ['bands'], ['bar'], ['gym'], ['db', 'bench', 'bands', 'bar', 'gym']], limits = [[], ['knee'], ['shoulder'], ['back'], ['wrist'], ['knee', 'shoulder', 'back', 'wrist']];
  for (const exp of GYM.EXP) for (let d = 1; d <= 6; d++) for (const gear of gears) for (const lim of limits) for (const mins of GYM.MINS) for (const goals of [['fat', 'muscle'], ['strong'], ['health']])
    yield { exp, goals, focus: goals.includes('muscle') ? ['arms', 'chest', 'core'] : [], wdays: plain(GYM.WEEK[d]), mins, gear, db: gear.includes('db') ? [4, 6, 8, 10] : [], limits: lim, order: 'sets' }; };
test('every profile gets a plan it can do: its own equipment, nothing on a sore area, within the time', () => {
  let n = 0;
  for (const p of profiles()) { n++; const pl = GYM.plan(p, { tier: {}, week: 3 }), tag = JSON.stringify(p);
    assert.ok(pl.sessions.length >= 1, tag); assert.equal(pl.days, p.wdays.length); if (p.wdays.length < 4) assert.equal(pl.kind, 'full'); if (pl.kind === 'full' && p.wdays.length >= 4) assert.ok(pl.why.some(r => r[0] === 'wThin'), 'a plan that could not be split says why');
    assert.equal(pl.week.filter(Boolean).length, p.wdays.length, 'a session on each chosen day');
    for (const s of pl.sessions) { assert.ok(s.items.length >= 3, `too few movements: ${tag}`); assert.equal(new Set(s.items.map(i => i.m)).size, s.items.length, `a movement twice: ${tag}`);
      assert.ok(s.mins <= p.mins + 8, `${s.mins} min for a ${p.mins} min session: ${tag}`);
      for (const it of s.items) { assert.ok(MOVES[it.m], it.m); assert.ok(GYM.has(GYM.tidy(p), it.m), `${it.m} needs something this player lacks or loads a sore area: ${tag}`);
        assert.ok(it.sets >= 1 && it.sets <= 4); assert.ok(it.lo <= it.hi); assert.ok(it.rest >= 20 && it.rest <= 180); } }
    assert.ok(pl.why.length >= 4); for (const [k, , src] of pl.why) { assert.ok(TX.why[k], `no words for reason ${k}`); for (const id of src || []) assert.ok(SOURCES[id], id); }
    assert.ok(pl.cardio.target >= 150 && pl.cardio.target <= 300); }
  assert.ok(n > 2000);
});
test('the plan follows the profile: beginners start lower, focus areas get more, fat loss adds walking', () => {
  const base = { exp: 'new', goals: ['muscle'], focus: [], wdays: [0, 2, 4], mins: 45, gear: ['db'], db: [5, 8], limits: [], order: 'sets' };
  const w1 = GYM.plan(base, { week: 1 }), w3 = GYM.plan(base, { week: 3 }), old = GYM.plan({ ...base, exp: 'steady' }, { week: 1 });
  assert.ok(w1.sessions[0].items[0].sets < w3.sessions[0].items[0].sets, 'the first two weeks use fewer sets');
  assert.ok(w1.why.some(r => r[0] === 'wNewSets')); assert.ok(!old.why.some(r => r[0] === 'wNewSets'));
  const sets = (pl, area) => { const ws = GYM.weeklySets(pl, MOVES); return GYM.AREA[area].reduce((a, m) => a + (ws[m] || 0), 0); };
  for (const f of ['arms', 'chest', 'core']) assert.ok(sets(GYM.plan({ ...base, focus: [f] }, { week: 3 }), f) > sets(w3, f), `focus on ${f} adds sets for it`);
  assert.equal(GYM.plan({ ...base, goals: ['fat'] }).cardio.fat, true); assert.ok(GYM.plan({ ...base, goals: ['fat'] }).cardio.target > GYM.plan(base).cardio.target);
  assert.ok(GYM.plan({ ...base, goals: ['fat'], focus: ['core'] }).why.some(r => r[0] === 'wSpot'), 'belly focus with fat loss explains spot reduction');
  assert.ok(GYM.plan({ ...base, wdays: [0, 1, 2] }).close, 'three days in a row are flagged'); assert.ok(!GYM.plan(base).close);
  const all = id => [...new Set(GYM.plan({ ...base, limits: [id] }).sessions.flatMap(s => s.items.map(i => i.m)))];
  assert.ok(!all('knee').some(m => ['squat', 'goblet', 'lunge', 'legpress'].includes(m))); assert.ok(!all('shoulder').some(m => ['ohp', 'pullup', 'dip'].includes(m)));
  assert.ok(!all('wrist').some(m => ['pushup', 'kneepush', 'inclinepush', 'birddog', 'mountain', 'dip'].includes(m)));
  const none = GYM.plan({ ...base, gear: [], db: [] }); assert.ok(none.sessions.every(s => s.items.every(i => !GYM.CAT[i.m].need.length)), 'no equipment means body weight only');
  assert.ok(none.why.some(r => r[0] === 'wNoGear'));
});
test('a whole week trains every large muscle group', () => {
  for (const p of profiles()) { if (p.limits.length > 1) continue; const pl = GYM.plan(p, { week: 3 }), ws = GYM.weeklySets(pl, MOVES);
    for (const m of ['glutes', 'abs']) assert.ok(ws[m] > 0, `${m} is never trained: ${JSON.stringify(p)}`);
    if (!p.limits.length) for (const m of ['chest', 'quads', 'triceps']) assert.ok(ws[m] > 0, `${m} is never trained: ${JSON.stringify(p)}`); }
});
test('profiles are tidied: unknown values go, days stay in order, weights only with dumbbells', () => {
  const p = GYM.tidy({ exp: 'x', goals: ['fat', 'nope'], focus: ['arms', 'arms'], wdays: [4, 0, 9, 0], mins: 33, gear: ['db', 'rocket'], db: [8, 5, 5, -1], limits: ['knee', 'ear'], order: 'zig' });
  assert.ok(GYM.EXP.includes(p.exp)); assert.deepEqual(plain(p.goals), ['fat']); assert.deepEqual(plain(p.focus), ['arms']); assert.deepEqual(plain(p.wdays), [0, 4]); assert.ok(GYM.MINS.includes(p.mins));
  assert.deepEqual(plain(p.gear), ['db']); assert.deepEqual(plain(p.db), [5, 8]); assert.deepEqual(plain(p.limits), ['knee']); assert.ok(['sets', 'rounds'].includes(p.order));
  assert.deepEqual(plain(GYM.tidy({ gear: [], db: [5] }).db), [], 'weights without dumbbells are dropped');
});

/* ---------- breaks ---------- */
const prof = { exp: 'some', goals: ['muscle'], focus: [], wdays: [0, 2, 4], mins: 30, gear: ['db'], db: [5, 8, 10], limits: [], order: 'sets' };
const entry = (d, sets) => ({ d, at: GYM.noon(d), sess: 'A', dur: 1200, sets });
test('after a break the tool says what to do, by how long the break was', () => {
  assert.deepEqual([null, 0, 7, 8, 14, 15, 28, 29, 56, 57, 84, 85, 400].map(GYM.breakKind), ['first', 'on', 'on', 'repeat', 'repeat', 'back1', 'back1', 'back2', 'back2', 'back3', 'back3', 'restart', 'restart']);
  const M = g => ({ prof, log: [entry('2026-06-01', [{ m: 'goblet', r: 10, w: 8, e: 2 }])], ramp: null, tier: {} }), on = (g) => GYM.resume(M(), GYM.addDays('2026-06-01', g));
  assert.equal(GYM.resume({ prof, log: [] }, '2026-06-01').kind, 'first');
  assert.equal(on(3).kind, 'on'); assert.deepEqual(plain(on(3).f), { sets: 1, load: 1 });
  assert.equal(on(10).kind, 'repeat'); assert.equal(on(10).f.hold, 1, 'repeat means no increase'); assert.equal(on(10).steps, 0);
  assert.deepEqual([on(20).steps, on(40).steps, on(70).steps], [1, 2, 4], 'one, two and four easier weeks');
  assert.deepEqual(plain(on(20).f), { sets: .7, load: .9 }); assert.deepEqual(plain(on(40).f), { sets: .5, load: .8 }); assert.deepEqual(plain(on(70).f), { sets: .5, load: .7 });
  assert.equal(on(100).kind, 'restart'); assert.equal(on(20).left, 3); assert.equal(on(70).left, 12);
  for (const k in GYM.RAMPS) for (let i = 1; i < GYM.RAMPS[k].length; i++) { assert.ok(GYM.RAMPS[k][i].sets >= GYM.RAMPS[k][i - 1].sets); assert.ok(GYM.RAMPS[k][i].load >= GYM.RAMPS[k][i - 1].load); }
});
test('the way back moves on session by session and then ends', () => {
  const M = { prof, log: [entry('2026-06-01', [{ m: 'goblet', r: 12, w: 8, e: 2 }, { m: 'goblet', r: 12, w: 8, e: 2 }])], ramp: null, tier: {}, planAt: 0 };
  let d = GYM.addDays('2026-06-01', 40); const seen = [];
  for (let i = 0; i < 8; i++) { const r = GYM.resume(M, d); seen.push(r.active || r.kind !== 'on' ? `${r.f.sets}/${r.f.load}` : 'normal'); GYM.afterSession(M, d); M.log.push(entry(d, [{ m: 'goblet', r: 10, w: 8, e: 2 }])); d = GYM.addDays(d, 2); }
  assert.deepEqual(seen, ['0.5/0.8', '0.5/0.8', '0.5/0.8', '0.7/0.9', '0.7/0.9', '0.7/0.9', 'normal', 'normal']);
  assert.equal(M.ramp, null);
  /* during the way back the target is eased: fewer sets, a lighter weight the player owns, never more than before */
  const M2 = { prof, log: [entry('2026-06-01', [{ m: 'goblet', r: 12, w: 10, e: 2 }, { m: 'goblet', r: 12, w: 10, e: 2 }])], ramp: null, tier: {} }, t = GYM.target(M2, { m: 'goblet', sets: 3, rest: 90 }, { sets: .5, load: .8 });
  assert.equal(t.move, 'ease'); assert.equal(t.sets, 2); assert.equal(t.w, 8); assert.ok(t.aim <= 12);
  const rep = GYM.target(M2, { m: 'goblet', sets: 3, rest: 90 }, { sets: 1, load: 1, hold: 1 }); assert.equal(rep.w, 10, 'repeat keeps the weight'); assert.equal(rep.move, 'ease');
  /* a restart begins the plan again from week one */
  const M3 = { prof, log: [entry('2026-01-01', [{ m: 'goblet', r: 12, w: 10, e: 2 }])], ramp: null, tier: {}, planAt: 0 }; GYM.afterSession(M3, '2026-06-01'); assert.ok(M3.planAt > 0); assert.equal(GYM.blockWeek(M3, 3), 1);
});

/* ---------- today's targets ---------- */
test('targets move up only when every set reached the top and the last one was not all out', () => {
  const M = sets => ({ prof, log: [entry('2026-06-01', sets)], tier: {} }), it = { m: 'goblet', sets: 2, rest: 90 }, c = GYM.CAT.goblet;
  const first = GYM.target({ prof, log: [], tier: {} }, it); assert.equal(first.move, 'start'); assert.equal(first.w, 5, 'starts on the lightest weight owned');
  const up = GYM.target(M([{ m: 'goblet', r: c.hi, w: 8, e: 2 }, { m: 'goblet', r: c.hi, w: 8, e: 3 }]), it); assert.equal(up.move, 'up'); assert.equal(up.w, 10); assert.equal(up.aim, c.lo);
  const big = GYM.target(M([{ m: 'goblet', r: c.hi, w: 5, e: 2 }]), it); assert.equal(big.move, 'more', '5 kg to 8 kg is a large step: more repetitions first'); assert.equal(big.aim, c.hi + 1);
  const bigUp = GYM.target(M([{ m: 'goblet', r: c.hi + 3, w: 5, e: 2 }]), it); assert.equal(bigUp.move, 'up', 'three over the top earns the large step'); assert.equal(bigUp.w, 8);
  const allOut = GYM.target(M([{ m: 'goblet', r: c.hi, w: 5, e: 2 }, { m: 'goblet', r: c.hi, w: 5, e: 4 }]), it); assert.notEqual(allOut.move, 'up', 'an all-out last set does not move up');
  const add = GYM.target(M([{ m: 'goblet', r: 9, w: 5, e: 2 }, { m: 'goblet', r: 9, w: 5, e: 2 }]), it); assert.equal(add.move, 'add'); assert.equal(add.aim, 10); assert.equal(add.w, 5);
  const down = GYM.target(M([{ m: 'goblet', r: c.lo - 3, w: 8, e: 4 }]), it); assert.equal(down.move, 'down'); assert.equal(down.w, 5);
  const top = GYM.target(M([{ m: 'goblet', r: c.hi, w: 10, e: 2 }]), it); assert.equal(top.move, 'more', 'no heavier weight owned: more repetitions'); assert.equal(top.w, 10);
  const jump = GYM.target({ prof: { ...prof, db: [5, 20] }, log: [entry('2026-06-01', [{ m: 'goblet', r: c.hi + 6, w: 5, e: 2 }])], tier: {} }, it); assert.equal(jump.move, 'more', 'a jump from 5 to 20 is not offered');
  const p = GYM.CAT.inclinepush, body = GYM.target(M([{ m: 'inclinepush', r: p.hi, e: 2 }, { m: 'inclinepush', r: p.hi, e: 2 }]), { m: 'inclinepush', sets: 2, rest: 75 }); assert.equal(body.move, 'harder'); assert.equal(body.next, 'kneepush');
  const hold = GYM.target(M([{ m: 'plank', s: 30, e: 2 }]), { m: 'plank', sets: 2, rest: 45 }); assert.equal(hold.kind, 'hold'); assert.equal(hold.aim, 35);
});
test('a session is laid out step by step: warm-up, then sets in a row or rounds', () => {
  const t = [{ m: 'goblet', sets: 3 }, { m: 'row', sets: 2 }, { m: 'plank', sets: 2 }], warm = GYM.warmup(prof);
  assert.ok(warm.length >= 3 && warm.every(w => MOVES[w.m] && w.secs >= 30)); assert.equal(warm[0].m, 'march');
  const a = GYM.steps(t, 'sets', warm), b = GYM.steps(t, 'rounds', warm), work = s => s.filter(x => x.phase === 'work');
  assert.equal(work(a).length, 7); assert.equal(work(b).length, 7); assert.deepEqual(work(a).map(x => x.i), [0, 0, 0, 1, 1, 2, 2]); assert.deepEqual(work(b).map(x => x.i), [0, 1, 2, 0, 1, 2, 0]);
  assert.ok(work(b).every(x => x.rounds === 3)); assert.equal(a.filter(x => x.phase === 'warm').length, warm.length);
  assert.ok(!GYM.warmup({ ...prof, limits: ['knee', 'wrist'] }).some(w => ['squat', 'inclinepush'].includes(w.m)), 'the warm-up respects sore areas');
});
test('progress, ranks and the week', () => {
  const M = { prof, log: [entry('2026-06-01', []), entry('2026-06-03', []), { d: '2026-06-04', kind: 'walk', mins: 25 }, entry('2026-06-10', [])], lessons: { start: { done: 1 } }, seen: { squat: 1, plank: 1 } };
  const p = GYM.progress(M, { lessons: 14, moves: 32 }); assert.deepEqual(plain(p.sessions), [3, 24]); assert.deepEqual(plain(p.lessons), [1, 14]); assert.deepEqual(plain(p.moves), [2, 32]);
  const w = GYM.thisWeek(M, '2026-06-05'); assert.deepEqual(plain(w.done), [1, 0, 1, 0, 0, 0, 0]); assert.equal(w.walk, 25);
  assert.equal(GYM.streak(M, '2026-06-11'), 2); assert.equal(GYM.streak(M, '2026-06-30'), 0);
  assert.equal(GYM.rank(0).i, 0); assert.equal(GYM.rank(119).i, 0); assert.equal(GYM.rank(120).i, 1); assert.equal(GYM.rank(99999).next, null);
  assert.equal(GYM.wday('2026-12-28'), 0); assert.equal(GYM.gap('2026-02-27', '2026-03-02'), 3); assert.equal(GYM.addDays('2026-12-31', 1), '2027-01-01');
});

/* ---------- the figure ---------- */
const frames = function* (mv, variant, n = 40) { const dur = RIG.duration(mv); for (let i = 0; i < n; i++) { const a = RIG.at(mv, dur * i / n, variant || null); yield { t: dur * i / n, a, J: RIG.solve(a.pose) }; } };
test('every movement draws at every moment: no broken number, nothing under the floor, planted hands and feet stay planted', () => {
  for (const id in MOVES) { const mv = MOVES[id];
    assert.ok(mv.tl.length >= 2 && RIG.duration(mv) >= 1, id); assert.ok(mv.mus.p.every(m => RIG.MUSCLES.includes(m)) && mv.mus.s.every(m => RIG.MUSCLES.includes(m)), `${id}: a muscle the figure does not have`);
    for (const { t, a, J } of frames(mv)) { for (const k in J) { const v = J[k]; if (!Array.isArray(v)) continue; assert.ok(Number.isFinite(v[0]) && Number.isFinite(v[1]), `${id} ${k} at ${t.toFixed(2)}`); assert.ok(v[1] <= RIG.FLOOR + 1.5, `${id}: ${k} is ${(v[1] - RIG.FLOOR).toFixed(1)} under the floor at ${t.toFixed(2)} s`); }
      for (const [k, y] of mv.touch || []) assert.ok(Math.abs(J[k][1] - y) <= 2.5, `${id}: ${k} leaves its surface by ${(J[k][1] - y).toFixed(1)} at ${t.toFixed(2)} s`);
      const svg = RIG.draw(J, { m1: mv.mus.p, m2: mv.mus.s, glow: 1, back: RIG.PROP.floor(), angles: mv.ang || [], bal: !!mv.bal }) + JSON.stringify(mv.gear ? mv.gear(J, a) || {} : {});
      assert.ok(!/NaN|undefined|Infinity/.test(svg), `${id} at ${t.toFixed(2)}`); }
    const a = RIG.solve(RIG.at(mv, 0).pose), b = RIG.solve(RIG.at(mv, RIG.duration(mv) - .001).pose);
    for (const k of ['hip', 'sh', 'wri', 'knee']) assert.ok(Math.hypot(a[k][0] - b[k][0], a[k][1] - b[k][1]) < 2, `${id}: the loop does not close at ${k}`); }
});
test('standing lifts keep the weight over the feet', () => {
  for (const id in MOVES) { const mv = MOVES[id]; if (!mv.bal) continue;
    for (const { t, J } of frames(mv)) { const c = RIG.com(J), lo = Math.min(J.heel[0], J.toe[0]) - 3, hi = Math.max(J.heel[0], J.toe[0]) + 3; assert.ok(c[0] >= lo && c[0] <= hi, `${id}: balance point ${c[0].toFixed(1)} is outside the feet ${lo.toFixed(1)} to ${hi.toFixed(1)} at ${t.toFixed(2)} s`); } }
});
test('each mistake is drawn, marks a joint, and really differs from the right form', () => {
  for (const id in MOVES) { const mv = MOVES[id]; assert.ok(mv.faults.length >= 2, id);
    for (const f of mv.faults) { let most = 0; const dur = RIG.duration(mv);
      for (let i = 0; i < 24; i++) { const g = RIG.solve(RIG.at(mv, dur * i / 24).pose), b = RIG.solve(RIG.at(mv, dur * i / 24, f).pose); assert.ok(b[f.mark], `${id}/${f.id}: marks a joint that does not exist`);
        for (const k of ['hip', 'knee', 'sh', 'head', 'elb', 'wri', 'mid', 'ank', 'heel', 'hand', 'toe', 'kneeB', 'elbB']) { assert.ok(Number.isFinite(b[k][0]) && Number.isFinite(b[k][1]), `${id}/${f.id}`); most = Math.max(most, Math.hypot(g[k][0] - b[k][0], g[k][1] - b[k][1])); } }
      assert.ok(most >= 4, `${id}/${f.id}: the mistake looks the same as the right form (largest difference ${most.toFixed(1)})`);
      for (const { t, J } of frames(mv, f)) for (const k in J) if (Array.isArray(J[k])) assert.ok(J[k][1] <= RIG.FLOOR + 2.5, `${id}/${f.id}: ${k} is ${(J[k][1] - RIG.FLOOR).toFixed(1)} under the floor at ${t.toFixed(2)} s`); } }
});
test('the steps of a movement point at moments inside its loop, in order', () => {
  for (const id in MOVES) { const dur = RIG.duration(MOVES[id]), at = MOVE_TEXT[id].steps.map(s => s.at); for (const t of at) assert.ok(t >= 0 && t < dur, `${id}: a step at ${t} s, the loop is ${dur} s`);
    assert.deepEqual(at, [...at].sort((a, b) => a - b), `${id}: steps out of order`); }
});
test('the easier and harder versions named by the rules exist', () => {
  for (const [a, b] of [...Object.entries(GYM.HARDER), ...Object.entries(GYM.EASIER)]) { assert.ok(MOVES[a], a); assert.ok(MOVES[b], b); }
  for (const id in GYM.CAT) { const c = GYM.CAT[id]; assert.ok(['reps', 'hold', 'time'].includes(c.kind), id); assert.ok(c.need.every(n => GYM.GEAR.includes(n)), id); assert.ok(c.no.every(n => GYM.LIMITS.includes(n)), id); }
});

/* ---------- the page ---------- */
test('the page builds the same twice, holds everything itself and asks the network for nothing', () => {
  const a = B.page(), b = B.page(); assert.equal(a, b);
  const file = path.join(root, 'index.html'); assert.ok(fs.existsSync(file), 'run node scripts/build.js'); assert.equal(fs.readFileSync(file, 'utf8'), a, 'index.html is out of date: run node scripts/build.js');
  assert.ok(!/<script[^>]+src=|<link[^>]+href="(?!data:)|@import|url\((?!data:)/.test(a), 'the page loads something from outside');
  assert.ok(!/\bfetch\(|XMLHttpRequest|\bimport\(|sendBeacon|new WebSocket|new EventSource/.test(a.replace(/\/\* transfer\.js \*\/[\s\S]*?\/\* app-a\.js \*\//, '')), 'the game talks to the network');
  assert.match(a, /<header><\/header>\s*<main><\/main>\s*<dialog class="dlg"><\/dialog>/);
  assert.ok(a.includes('href="../index.html?lang=${M.lang ? \'zh\' : \'en\'}"'), 'the way back to all games');
  assert.ok(APP.indexOf('class="hub"') < APP.indexOf('class="brand"'), 'All games comes first in the top bar');
  assert.ok(!/\/Users\/|\/home\/[a-z]|@gmail|@[a-z0-9-]+\.(com|cn|net)\b/i.test(a.replace(/url\(data:[^)]*\)/g, '')), 'no local path or address in the page');
});
test('progress is saved under the game\u2019s own name and shared with the home page', () => {
  assert.match(APP, /const KEY = 'show-up', HUB = 'lwg:learning-gym'/);
  assert.match(APP, /const rec = \{ v: 1, pct: [^}]*parts, rank, xp \}/, 'the shared record has the agreed shape');
  assert.match(APP, /const save = \(\) => \{.*localStorage\.setItem\(KEY.*share\(\); \};/, 'every save shares'); assert.match(APP, /\nshare\(\); if \(!/, 'and so does the start');
  assert.match(APP, /LWG_CODE\.open\(\{ folder: 'learning-gym', lang: M\.lang, accent: /, 'Settings can move progress to another device');
});
test('no button asks for an action that does not exist', () => {
  const acts = new Set([...APP.matchAll(/data-act="([a-zA-Z]+)"/g)].map(m => m[1])), body = APP.slice(APP.indexOf('const ACT = {'), APP.indexOf('document.addEventListener(\'click\''));
  for (const a of acts) assert.ok(new RegExp(`\\n?\\s${a}\\(`).test(body), `data-act="${a}" has no action`);
});

/* ---------- two places, favourite movements, the coach ---------- */
const P2 = { exp: 'some', goals: ['fat', 'muscle'], focus: ['arms', 'chest', 'core'], wdays: [0, 2, 4], mins: 45, limits: [], order: 'sets', gear: ['db', 'gym'], db: [5, 8] };
test('someone with a gym chooses the place on the day, and each place gets a whole plan of its own', () => {
  assert.deepStrictEqual([...GYM.places({ ...P2, gear: ['db'] })], ['home']);
  assert.deepStrictEqual([...GYM.places(P2)], ['home', 'gym']);
  for (const days of [[2], [0, 3], [0, 2, 4], [0, 1, 3, 4], [0, 1, 2, 4, 5]]) for (const gear of [['gym'], ['db', 'gym'], ['db', 'bench', 'bands', 'bar', 'gym']]) for (const mins of GYM.MINS) {
    const prof = { ...P2, wdays: days, mins, gear, db: gear.includes('db') ? [5, 8] : [] }, home = GYM.planFor(prof, 'home', { week: 3 }), gym = GYM.planFor(prof, 'gym', { week: 3 }), tag = `${days.length} days, ${gear.join('+')}, ${mins} min`;
    assert.strictEqual(home.place, 'home'); assert.strictEqual(gym.place, 'gym');
    assert.deepStrictEqual(home.sessions.map(s => s.id), gym.sessions.map(s => s.id), `the two places take the same turns: ${tag}`);
    assert.strictEqual(home.kind, gym.kind, tag);
    for (const s of home.sessions) { assert.ok(s.items.length >= 3, `a home session is worth a day: ${tag}`); for (const it of s.items) assert.ok(!GYM.CAT[it.m].need.includes('gym'), `${it.m} needs a gym but is in the home plan: ${tag}`); }
    for (const s of home.sessions) for (const it of s.items) for (const n of GYM.CAT[it.m].need) assert.ok(prof.gear.includes(n), `${it.m} needs ${n}, which is not at home: ${tag}`);
    for (const s of gym.sessions) assert.ok(s.items.length >= 3, tag);
    assert.ok(home.why.some(w => w[0] === 'wPlace') && gym.why.some(w => w[0] === 'wPlace'));
  }
  const one = GYM.planFor({ ...P2, gear: ['db'] }, 'gym', {}); assert.strictEqual(one.place, 'home', 'without a gym there is one place'); assert.ok(!one.why.some(w => w[0] === 'wPlace'));
});
test('the weight asked for belongs to the place: the last one used there, or the nearest one that exists there', () => {
  const S = (d, place, w, r) => ({ d, place, sess: 'A', sets: [{ m: 'goblet', r, w, e: 2 }, { m: 'goblet', r, w, e: 2 }] }), it = { m: 'goblet', sets: 3, rest: 90 };
  const M = { prof: P2, log: [S('2026-12-20', 'gym', 14, 12), S('2026-12-22', 'home', 8, 12)] };
  const gym = GYM.target(M, it, undefined, GYM.at(P2, 'gym')), home = GYM.target(M, it, undefined, GYM.at(P2, 'home'));
  assert.strictEqual(gym.move, 'up'); assert.strictEqual(gym.w, 16, 'the gym goes on from the gym, not from the lighter day at home');
  assert.ok(home.w <= 8 && [5, 8].includes(home.w), 'home never asks for a weight that is not there');
  const only = { prof: P2, log: [S('2026-12-20', 'gym', 14, 12)] }, h2 = GYM.target(only, it, undefined, GYM.at(P2, 'home'));
  assert.strictEqual(h2.w, 8); assert.strictEqual(h2.move, 'fit'); assert.strictEqual(h2.aim, GYM.CAT.goblet.hi, 'a lighter weight than last time asks for the top of the range');
  for (const place of ['home', 'gym']) { const first = GYM.target({ prof: P2, log: [] }, it, undefined, GYM.at(P2, place)); assert.strictEqual(first.move, 'start'); assert.ok(GYM.at(P2, place).db.includes(first.w)); }
});
test('movements the player already does come first, and each one that cannot be used is explained', () => {
  const likable = GYM.likable(); assert.ok(likable.length >= 25);
  for (const id of likable) { const prof = { ...P2, gear: ['db', 'bench', 'bands', 'bar', 'gym'], mins: 60, fav: [id] }, rep = GYM.favReport(prof, { week: 3 })[0];
    assert.strictEqual(rep.m, id); assert.ok(rep.inAt.length >= 1, `${id} fits this player and must be in the plan somewhere`);
    for (const place of rep.inAt) assert.ok(GYM.planFor(prof, place, { week: 3 }).sessions.some(s => s.items.some(it => it.m === id && it.fav))); }
  /* someone new still gets the full push-up if they say they do it */
  assert.ok(GYM.plan({ ...P2, exp: 'new', gear: [], db: [], fav: ['pushup'] }).sessions.some(s => s.items.some(it => it.m === 'pushup')));
  /* a sore knee beats a favourite, and the report says so and names what is done instead */
  const sore = { ...P2, limits: ['knee'], fav: ['goblet', 'pulldown', 'pullup'] }, rep = GYM.favReport(sore, { week: 3 }), by = Object.fromEntries(rep.map(r => [r.m, r]));
  assert.strictEqual(by.goblet.why, 'limit'); assert.strictEqual(by.goblet.limit, 'knee'); assert.ok(by.goblet.alt && !GYM.CAT[by.goblet.alt].no.includes('knee'));
  for (const place of GYM.places(sore)) for (const s of GYM.planFor(sore, place, {}).sessions) assert.ok(!s.items.some(it => it.m === 'goblet'));
  assert.deepStrictEqual([...by.pulldown.inAt], ['gym']); assert.ok(by.pulldown.alt, 'at home something else does the job of the pulldown');
  const noGear = GYM.favReport({ ...P2, gear: [], db: [], fav: ['pullup'] }, {})[0]; assert.strictEqual(noGear.why, 'gear'); assert.deepStrictEqual([...noGear.need], ['bar']);
  assert.deepStrictEqual([...GYM.tidy({ ...P2, fav: ['pushup', 'nonsense', 'pushup', 'march'] }).fav], ['pushup'], 'only real plan movements are kept');
});
test('the coach has words for everything it says, and every counted movement breathes in and out', () => {
  for (const k of ['sayBegin', 'sayWarm', 'sayReps', 'sayRepsSide', 'saySecs', 'sayW', 'saySet', 'sayRound', 'sayGo', 'sayHalf', 'sayTen', 'sayRelax', 'saySetDone', 'sayRest', 'sayNext', 'sayReady', 'sayTwoMore', 'sayLast', 'saySwitch', 'sayDone']) assert.ok(GYM.isPair(TX.ui[k]), k);
  for (const g of ['sayPh', 'sayBr']) for (const k of Object.keys(TX[g])) assert.ok(GYM.isPair(TX[g][k]));
  for (const id of GYM.likable()) { const mv = MOVES[id]; if (GYM.CAT[id].kind !== 'reps') continue; const d = RIG.duration(mv);
    assert.ok(d >= 2 && d <= 12, `${id}: one repetition takes ${d} s, a pace a voice can count`);
    assert.ok(mv.tl.some(s => s.ph === 'up') && mv.tl.some(s => s.ph === 'down'), `${id} has an effort and a way back for the voice to name`);
    assert.ok(MOVE_TEXT[id].cues.length >= 2 && MOVE_TEXT[id].breath, id); }
  for (const a of ['gsnd', 'gauto', 'gfix', 'briefsay', 'covoice', 'place']) assert.ok(new RegExp(`\\n\\s+${a}\\(`).test(APP), `the action ${a} exists`);
  assert.ok(/speechSynthesis/.test(APP) && !/https?:\/\/[^'"\s]*(tts|speech)/i.test(APP), 'the voice is the device\u2019s own, not a web service');
});

test('the 3D body: every movement and every mistake stands in space with bones of the right length, feet apart and nothing under the floor', () => {
  const d3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), L = RIG.LEN;
  assert.deepStrictEqual(Object.keys(BODY3D.VIEWS).sort(), ['angle', 'back', 'front', 'side']);
  for (const id of Object.keys(MOVES)) { const mv = MOVES[id], dur = RIG.duration(mv); assert.ok(BODY3D.LAT[id], `${id} has its sideways facts`);
    for (const v of [null, ...(mv.faults || [])]) for (let i = 0; i < 9; i++) { const S = BODY3D.pose3(id, dur * i / 9, v), tag = `${id}${v ? ':' + v.id : ''} at ${(i / 9).toFixed(2)}`;
      assert.ok(JSON.stringify(S).indexOf('null,null') < 0 && [S.hip, S.sh, S.head].every(p => p.every(Number.isFinite)), `${tag}: a broken number`);
      assert.strictEqual(S.arm.length, 2); assert.strictEqual(S.leg.length, 2);
      for (const a of S.arm) { for (const p of [a.S, a.E, a.W]) assert.ok(p.every(Number.isFinite), tag); assert.ok(Math.abs(d3(a.S, a.E) - L.uarm) < .6, `${tag}: upper arm ${d3(a.S, a.E).toFixed(1)}`); assert.ok(Math.abs(d3(a.E, a.W) - L.farm) < .6, `${tag}: forearm ${d3(a.E, a.W).toFixed(1)}`); assert.ok(a.W[1] > -3, `${tag}: a wrist under the floor`); }
      for (const g of S.leg) { for (const p of [g.H, g.K, g.A]) assert.ok(p.every(Number.isFinite), tag); assert.ok(Math.abs(d3(g.H, g.K) - L.thigh) < .6, `${tag}: thigh ${d3(g.H, g.K).toFixed(1)}`); assert.ok(Math.abs(d3(g.K, g.A) - L.shin) < .6, `${tag}: shin ${d3(g.K, g.A).toFixed(1)}`); assert.ok(g.K[1] > -3 && g.A[1] > -3, `${tag}: a leg under the floor`); }
      /* the right side stays on the right, the left on the left, at the shoulders and the hips */
      assert.ok(S.arm[0].S[2] > 0 && S.arm[1].S[2] < 0 && S.leg[0].H[2] > 0 && S.leg[1].H[2] < 0, `${tag}: sides swapped`); } }
  for (const id of ['pushup', 'plank', 'dbbench', 'bridge']) assert.ok(BODY3D.viewOf(id, 'front')[1] > BODY3D.viewOf('squat', 'front')[1], `${id} is seen from higher up, since it is done lying down`);
  assert.ok(!/https?:\/\//.test(fs.readFileSync(path.join(root, 'src', 'body3d.js'), 'utf8')), 'the 3D body loads nothing from anywhere');
});

test('the 3D body is a real human mesh: small, public domain, whole, hung on its bones, and on the floor in every movement and mistake', () => {
  const file = path.join(root, 'src', 'bodymesh.js'), src = fs.readFileSync(file, 'utf8'), { BODYMESH: bm } = require(file), M = BODY3D.MESH;
  assert.ok(src.length < 140 * 1024, `the body stays small: ${(src.length / 1024).toFixed(0)} KB`);
  assert.ok(/MakeHuman/.test(bm.src) && /CC0/.test(bm.src), 'the file says where the body comes from and under which terms');
  assert.ok(!/https?:\/\//.test(src), 'the body file loads nothing from anywhere');
  assert.ok(/MakeHuman/.test(fs.readFileSync(path.join(root, 'README.md'), 'utf8')), 'the README names the source of the body');
  /* half is stored and mirrored: the points on the middle line are not doubled */
  assert.strictEqual(M.N, bm.n * 2 - bm.nMid); assert.strictEqual(M.tris, (bm.nq * 2 + bm.nt) * 2);
  assert.ok(M.N > 4000 && M.N < 9000 && M.tris < 16000, 'enough points to look like a person, few enough for a phone');
  for (let i = 0; i < M.N; i++) { let w = 0; for (let j = 0; j < 4; j++) { assert.ok(M.BI[i * 4 + j] < 40, 'a bone that does not exist'); w += M.BW[i * 4 + j]; } assert.ok(Math.abs(w - 1) < .02, `point ${i}: bone weights add up to ${w.toFixed(3)}`); }
  for (let i = 0; i < M.N; i++) for (let j = 0; j < 2; j++) assert.ok(M.PA[i * 4 + j] < RIG.MUSCLES.length, 'a muscle that does not exist');
  /* every muscle the movements name has skin painted for it */
  const seen = new Set(); for (let i = 0; i < M.N; i++) for (let j = 0; j < 2; j++) if (M.PA[i * 4 + 2 + j] > 120) seen.add(RIG.MUSCLES[M.PA[i * 4 + j]]);
  assert.deepStrictEqual([...seen].sort(), [...RIG.MUSCLES].sort());
  const ext = O => { let lo = 1e9, hi = -1e9; for (let k = 1; k < O.length; k += 6) { lo = Math.min(lo, O[k]); hi = Math.max(hi, O[k]); } return [lo, hi]; };
  const stand = ext(BODY3D.surface('squat', 0).O); assert.ok(stand[0] < .5 && Math.abs(stand[1] - RIG.H) < 2, `standing, the body is as tall as the rig: ${stand[1].toFixed(1)}`);
  for (const id of Object.keys(MOVES)) { const mv = MOVES[id], dur = RIG.duration(mv);
    for (const v of [null, ...(mv.faults || [])]) for (let i = 0; i < 6; i++) { const s = BODY3D.surface(id, dur * i / 6, v), tag = `${id}${v ? ':' + v.id : ''} at ${(i / 6).toFixed(2)}`;
      assert.strictEqual(s.O.length, M.N * 6); let bad = 0; for (let k = 0; k < s.O.length; k++) if (!Number.isFinite(s.O[k])) bad++; assert.strictEqual(bad, 0, `${tag}: broken numbers`);
      const [lo, hi] = ext(s.O); assert.ok(lo >= 0, `${tag}: under the floor by ${(-lo).toFixed(1)}`); assert.ok(hi < 215, `${tag}: flies off`);
      /* the surface stays in one piece near its joints: no point strays far from the bones it hangs on */
      const S = BODY3D.pose3(id, dur * i / 6, v); for (const a of S.arm) { const far = Math.hypot(a.H[0] - a.W[0], a.H[1] - a.W[1], a.H[2] - a.W[2]); assert.ok(far < 12, `${tag}: the hand is ${far.toFixed(1)} from its wrist`); } } }
});
