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
  assert.equal(Object.keys(MOVES).length, 50); assert.equal(LESSONS.length, 14); assert.ok(Object.keys(SOURCES).length >= 120);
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
  /* the top left is the game's own mark: a way to its home page (Today) from everywhere else, and not a control on the home page itself. The other games are reached from the end of the home page only */
  const bar = APP.slice(APP.indexOf("$('header').innerHTML"), APP.indexOf('<nav class="tabs"')); assert.ok(!bar.includes('hub') && !bar.includes('index.html'), 'no link to the other games in the top bar');
  assert.ok(bar.includes('<span class="brand">') && bar.includes('<button class="brand" data-act="go" data-arg="today"'), 'the mark goes to the home page, and is plain on it');
  assert.equal(APP.split('${moreGames()}').length - 1, 2, 'More games stands at the end of the home page, with or without a plan'); assert.equal(APP.split('class="hub"').length - 1, 1);
  for (const f of ['vWelcome', 'vToday']) { const i = APP.indexOf(`function ${f}(`), body = APP.slice(i, APP.indexOf('\nfunction ', i + 10)); assert.ok(body.includes('${moreGames()}'), `${f} ends with More games`); }
  assert.deepEqual(plain([TX.ui.hub, TX.ui.hubSub]), [['More games', '更多游戏'], ['All learning games', '全部学习游戏']]);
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
  /* a first try: at home the lightest dumbbell that is there; at the gym no weight is named, because the weights in the profile are the ones at home */
  { const first = GYM.target({ prof: P2, log: [] }, it, undefined, GYM.at(P2, 'home')); assert.strictEqual(first.move, 'start'); assert.strictEqual(first.w, GYM.at(P2, 'home').db[0]); }
  for (const db of [[5, 8], [20], [2, 40]]) { const pg = GYM.at({ ...P2, db }, 'gym'), first = GYM.target({ prof: { ...P2, db }, log: [] }, it, undefined, pg); assert.strictEqual(first.move, 'start'); assert.strictEqual(first.w, null, `home weights ${db} do not reach the gym`); assert.equal(pg.start, undefined); assert.ok(pg.db.includes(GYM.GYMSTART)); }
  { const a = APP.slice(APP.indexOf("s === 'gear'"), APP.indexOf("s === 'limits'")), home = a.indexOf("T('gearHomeH')"), box = a.indexOf('class="dbbox"'), gym = a.indexOf("T('gearGymH')"); assert.ok(home > 0 && home < box && box < gym, 'the weights stand under what is at home, before the gym'); }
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

/* ---------- the barbell, and what the player reaches for first ---------- */
test('the barbell lifts are whole: words, sources, a place in the plan rules, a flat drawing and a 3D body', () => {
  for (const id of ['bbsquat', 'bbrdl', 'bbbench', 'bbohp', 'bbrow']) {
    assert.ok(MOVES[id] && MOVE_TEXT[id] && BODY3D.LAT[id], id); assert.ok(GYM.CAT[id].need.includes('bb'), `${id} needs a barbell`);
    assert.ok(MOVE_TEXT[id].src.length >= 4, `${id} names its sources`); }
  assert.ok(GYM.GEAR.includes('bb')); assert.deepEqual(plain(GYM.TOOLS), ['any', 'bb', 'db', 'machine']); assert.strictEqual(GYM.BAR, 20);
});
test('someone who reaches for the barbell gets barbell lifts where there is a bar, also where a push-up would stand', () => {
  const p = { exp: 'some', goals: ['muscle'], focus: ['chest'], wdays: [0, 2, 4], mins: 45, gear: ['db', 'gym'], db: [5, 8], limits: [], order: 'sets', fav: [] };
  const ids = (q, place) => GYM.planFor(q, place).sessions.map(s => s.items.map(i => i.m));
  const any = ids({ ...p, tool: 'any' }, 'gym'), none = ids(p, 'gym'), bb = ids({ ...p, tool: 'bb' }, 'gym'), mach = ids({ ...p, tool: 'machine' }, 'gym');
  assert.deepEqual(any, none, 'a profile made before the question keeps its plan'); assert.ok(!any.flat().some(m => m.startsWith('bb')), 'no barbell without asking for it');
  assert.ok(bb[0].includes('bbbench') && bb[0].includes('bbsquat') && bb[0].includes('bbrow'), `barbell first: ${bb[0]}`); assert.ok(!bb[0].includes('kneepush') && !bb[0].includes('pushup'), 'the barbell press stands where the push-up stood');
  assert.ok(mach[0].includes('chestpress') && mach[0].includes('legpress'), `machines first: ${mach[0]}`);
  /* at home there is no bar: the plan there does not change */
  assert.deepEqual(ids({ ...p, tool: 'bb' }, 'home'), ids(p, 'home'));
  /* a barbell at home counts too, and a beginner is not given the lifts ACE rates as advanced */
  const home = ids({ ...p, gear: ['db', 'bb', 'bench'], tool: 'bb' }, 'home'); assert.ok(home.flat().includes('bbbench'), `a bar at home: ${home[0]}`);
  const fresh = ids({ ...p, exp: 'new', tool: 'bb' }, 'gym').flat(); assert.ok(!fresh.includes('bbsquat') && !fresh.includes('bbohp') && !fresh.includes('bbrow'), 'no advanced barbell lift for a beginner');
  /* a sore back keeps the loaded squat, the Romanian deadlift and the row out; a sore shoulder the overhead press */
  const sore = ids({ ...p, tool: 'bb', limits: ['back', 'shoulder'] }, 'gym').flat(); for (const m of ['bbsquat', 'bbrdl', 'bbrow', 'bbohp']) assert.ok(!sore.includes(m), `${m} with a sore back or shoulder`);
  /* the plan says why */
  const why = GYM.planFor({ ...p, tool: 'bb' }, 'gym').why.map(r => r[0]); assert.ok(why.includes('wToolBb'), `the reason is given: ${why}`); assert.ok(TX.why.wToolBb && TX.why.wToolDb && TX.why.wToolMachine);
  assert.ok(!GYM.planFor({ ...p, tool: 'bb' }, 'home').why.map(r => r[0]).includes('wToolBb'), 'no barbell reason where there is no bar');
});
test('a barbell starts with the bar alone and never asks for less than the bar', () => {
  const p = { exp: 'some', goals: ['muscle'], focus: [], wdays: [0, 2, 4], mins: 45, gear: ['gym'], db: [], limits: [], order: 'sets', fav: [], tool: 'bb' }, gear = GYM.at(p, 'gym'), it = { m: 'bbbench', sets: 3, rest: 120 };
  const first = GYM.target({ prof: p, log: [] }, it, undefined, gear); assert.strictEqual(first.w, 20); assert.strictEqual(first.move, 'start');
  const S = (d, w, r, e) => ({ d, place: 'gym', sess: 'A', sets: [1, 2, 3].map(() => ({ m: 'bbbench', r, w, e })) });
  const up = GYM.target({ prof: p, log: [S('2026-12-20', 20, 12, 2)] }, it, undefined, gear); assert.ok(up.w > 20 && up.w <= 25 && up.w % 2.5 === 0, `a small step up: ${up.w}`);
  const hard = GYM.target({ prof: p, log: [S('2026-12-20', 20, 5, 4)] }, it, undefined, gear); assert.ok(hard.w >= 20, `never under the bar: ${hard.w}`);
});
test('the questions about favourite movements and equipment can be reached by someone who already has a plan', () => {
  assert.ok(/data-act="setup" data-arg="likes"/.test(APP) && /data-act="setup" data-arg="gear"/.test(APP), 'buttons that open the questions at those steps');
  assert.ok(/data-act="wpick" data-arg="tool:/.test(APP), 'the equipment preference is asked'); assert.ok(/nqno\(\)/.test(APP) && /data-act="nqno"/.test(APP), 'the card can be put away');
  for (const k of ['nqH', 'nqP', 'nqGo', 'nqNo', 'meLikes', 'meGear', 'q_tool', 'q_toolP']) assert.ok(TX.ui[k], k); for (const t of GYM.TOOLS) assert.ok(TX.tool[t] && TX.toolNote[t], t);
});
test('the flat figure is drawn from body outlines: one filled shape per layer, fine lines inside, hands that match on both sides', () => {
  const J = RIG.solve(MOVES.pushup.poses ? Object.values(MOVES.pushup.poses)[0] : {}), svg = RIG.draw(J, { m1: ['chest'], m2: ['delts'] });
  assert.ok(!/<(ellipse|circle|rect)[^>]*class="rg-(head|limb|torso|skin)/.test(svg), 'no ovals or boxes for body parts'); assert.ok((svg.match(/class="rg-skin"/g) || []).length >= 3, 'far side, body and near arm');
  assert.ok(/class="rg-line"/.test(svg), 'detail lines'); assert.ok(!/NaN|undefined|Infinity/.test(svg));
  /* a far hand that is not set follows the near one while both forearms point the same way */
  const a = RIG.solve({ uarm: 180, farm: 180, handA: 90, uarmB: 180, farmB: 180 }), near = Math.atan2(a.hand[1] - a.wri[1], a.hand[0] - a.wri[0]), far = Math.atan2(a.handB[1] - a.wriB[1], a.handB[0] - a.wriB[0]);
  assert.ok(Math.abs(a.hand[0] - a.wri[0]) > 3, 'the hand turns forward from a hanging forearm');
  assert.ok(Math.abs(near - far) < .01, 'both hands point the same way');
});

/* ---------- one look, one meaning ---------- */
test('a class name means one thing: a style rule that stands alone never lands on two kinds of element', () => {
  /* two rows of the favourites list once carried the class of the big number tiles and were drawn as cards in display type */
  const css = ['style.css', 'rig.css'].map(f => fs.readFileSync(path.join(root, 'src', f), 'utf8')).join('\n').replace(/\/\*[\s\S]*?\*\//g, ''), bare = new Set(), tags = {};
  for (const m of css.matchAll(/([^{}]+)\{[^{}]*\}/g)) for (const sel of m[1].split(',')) { const k = sel.trim().match(/^\.([a-zA-Z][\w-]*)(?=$|[\s:>+~\[])/); if (k) bare.add(k[1]); }
  for (const f of fs.readdirSync(path.join(root, 'src')).filter(f => /^(app-|figs|rig).*\.js$/.test(f))) { const t = fs.readFileSync(path.join(root, 'src', f), 'utf8');
    for (const m of t.matchAll(/<([a-z0-9]+)\b[^<>]*?class="([^"]*)"/g)) for (const w of m[2].replace(/\$\{[^}]*\}/g, s => ' ' + (s.match(/'([\w -]+)'/g) || []).map(x => x.slice(1, -1)).join(' ') + ' ').split(/\s+/)) if (/^[a-zA-Z][\w-]*$/.test(w)) (tags[w] = tags[w] || new Set()).add(m[1]); }
  const shared = ['brand', 'card', 'gside', 'mlist', 'stage', 'wrap'];      // building blocks meant for more than one element
  assert.deepEqual([...bare].filter(c => tags[c] && tags[c].size > 1 && !shared.includes(c)).map(c => `${c}: ${[...tags[c]].join(', ')}`), []);
  assert.ok(/class="fv-r-\$\{kind\}"/.test(APP), 'the rows of the favourites list carry names of their own');
  /* a name put together on the spot (fv-r-in, fv-r-out) must not run into a name that is written out somewhere else: fv-pick was both */
  const written = new Set(Object.keys(tags)); for (const m of APP.matchAll(/class="(?:[^"$]*\s)?([a-z0-9]+(?:-[a-z0-9]+)*-)\$\{(\w+)\}/g)) { const made = [...bare].filter(c => c.startsWith(m[1]) && written.has(c)); assert.deepEqual(made, [], `names starting with ${m[1]} are made from ${m[2]} and also written out`); }
});
test('the favourites report names what stands in at each place, and sessions take turns among the player\u2019s own movements for one job', () => {
  const p = { exp: 'some', goals: ['muscle'], focus: ['chest'], wdays: [0, 2, 4], mins: 45, gear: ['db', 'gym'], db: [5, 8], limits: [], order: 'sets', fav: ['chestpress', 'bbbench', 'pulldown'] };
  const gym = t => GYM.planFor({ ...p, tool: t }, 'gym').sessions.flatMap(s => s.items.map(i => i.m));
  assert.ok(gym('any').includes('chestpress') && gym('any').includes('bbbench'), `both presses the player likes get a session: ${gym('any')}`);
  const bb = GYM.planFor({ ...p, tool: 'bb' }, 'gym').sessions.map(s => s.items.map(i => i.m)), firstPress = bb.flat().find(m => GYM.CAT[m].slot === 'press'); assert.strictEqual(firstPress, 'bbbench', 'the kind of equipment reached for first goes first');
  const rep = Object.fromEntries(GYM.favReport(p).map(r => [r.m, r]));
  assert.deepStrictEqual([...rep.pulldown.inAt], ['gym']); assert.ok(rep.pulldown.alts.home && MOVES[rep.pulldown.alts.home.m], 'home has a stand-in for the pulldown'); assert.strictEqual(rep.pulldown.alts.gym, undefined);
  for (const r of Object.values(rep)) for (const x in r.alts) if (r.alts[x]) assert.strictEqual(r.alts[x].same, GYM.CAT[r.alts[x].m].slot === GYM.CAT[r.m].slot, 'same job only when it is the same job');
  for (const g of ['favTag', 'favPart', 'favNear', 'favPart0']) assert.ok(TX[g], g); for (const k of ['in', 'gym', 'home', 'limit', 'gear', 'room']) assert.ok(TX.favTag[k], k);
});

/* ---------- the player chooses between movements that do the same job ---------- */
test('a choice is kept for its place, survives saving and rebuilding, and the other place is left alone', () => {
  const p = { exp: 'some', goals: ['muscle'], focus: ['chest'], wdays: [0, 2, 4], mins: 30, gear: ['db', 'gym'], db: [5, 8], limits: [], order: 'sets', fav: ['chestpress', 'bbbench', 'dbbench'] };
  const ids = (q, place) => GYM.planFor(q, place).sessions.map(s => s.items.map(i => i.m)), before = { home: ids(p, 'home'), gym: ids(p, 'gym') };
  assert.deepEqual(plain(GYM.tidy(p).pick), { home: {}, gym: {} }, 'a profile saved before this has no choices and still loads'); assert.ok(!GYM.planFor(p, 'gym').sessions.some(s => s.items.some(i => i.pick)));
  const left = GYM.favReport(p).find(r => r.why === 'room' && r.swap.gym); assert.ok(left, 'with three presses one is left out and can be chosen'); assert.strictEqual(GYM.CAT[left.swap.gym.out].slot, GYM.CAT[left.m].slot, 'it takes the place of a movement with the same job');
  const q = GYM.setPick(p, 'gym', left.swap.gym.slot, left.m), saved = JSON.parse(JSON.stringify(q)), again = GYM.tidy(saved);
  assert.strictEqual(again.pick.gym[left.swap.gym.slot], left.m, 'kept through saving and loading');
  const after = GYM.planFor(saved, 'gym'), item = after.sessions.flatMap(s => s.items).find(i => i.m === left.m); assert.ok(item && item.pick, 'the plan uses the choice and marks it'); assert.ok(!after.sessions.flatMap(s => s.items).some(i => i.m === left.swap.gym.out), 'the other one gave up the place');
  assert.deepEqual(ids(saved, 'home'), before.home, 'home is not touched by a choice for the gym'); assert.ok(after.why.some(w => w[0] === 'wPick1'), 'the plan says so'); assert.ok(TX.why.wPick1 && TX.why.wPick);
  const rep = Object.fromEntries(GYM.favReport(saved).map(r => [r.m, r])); assert.strictEqual(rep[left.m].mine.gym, left.swap.gym.slot); assert.ok(rep[left.swap.gym.out].swap.gym, 'choosing back is offered the same way');
  const back = GYM.setPick(saved, 'gym', left.swap.gym.slot, null); assert.deepEqual(ids(back, 'gym'), before.gym, 'taking the choice back gives the old plan');
  /* a later rebuild with other answers keeps the choice */
  assert.ok(GYM.planFor({ ...saved, mins: 45, wdays: [0, 1, 3, 4] }, 'gym').sessions.flatMap(s => s.items).some(i => i.m === left.m && i.pick));
});
test('a choice never beats the equipment or a sore area, and only a movement with the same job can be chosen', () => {
  const p = { exp: 'some', goals: ['muscle'], focus: [], wdays: [0, 2, 4], mins: 45, gear: ['db', 'gym'], db: [5, 8], limits: [], order: 'sets', fav: [] }, all = (q, place) => GYM.planFor(q, place).sessions.flatMap(s => s.items.map(i => i.m));
  assert.deepEqual(plain(GYM.setPick(p, 'home', 'press', 'bbbench').pick.home), {}, 'no barbell at home: not accepted'); assert.deepEqual(plain(GYM.setPick(p, 'gym', 'press', 'curl').pick.gym), {}, 'a curl is not a press'); assert.deepEqual(plain(GYM.setPick(p, 'gym', 'nothing', 'curl').pick.gym), {});
  assert.deepEqual(plain(GYM.tidy({ ...p, pick: { gym: { press: 'nope', row: 'curl', squat: 'bbsquat' }, home: 7, moon: { squat: 'goblet' } } }).pick), { home: {}, gym: { squat: 'bbsquat' } }, 'junk is dropped on loading');
  const q = GYM.setPick(p, 'gym', 'squat', 'bbsquat'); assert.ok(all(q, 'gym').includes('bbsquat'));
  const sore = { ...q, limits: ['knee'] }; assert.ok(!all(sore, 'gym').includes('bbsquat'), 'a sore knee keeps the squat out whatever was chosen'); assert.deepEqual(plain(GYM.setPick({ ...p, limits: ['knee'] }, 'gym', 'squat', 'bbsquat').pick.gym), {}, 'and it cannot be chosen');
  const noGym = { ...q, gear: ['db'] }; assert.ok(!all(noGym, 'home').includes('bbsquat'), 'without the gym the choice simply waits');
  const opts = GYM.options({ ...p, limits: ['knee'] }, 'gym', 'squat', 'bridge'); assert.ok(opts.filter(o => GYM.CAT[o.m].slot === 'squat').every(o => !o.ok && o.limit === 'knee'), 'ruled out with the reason'); assert.ok(opts.some(o => o.on && o.ok));
  const home = GYM.options(p, 'home', 'row', 'row'); assert.ok(home.find(o => o.m === 'cablerow').need.includes('gym') && !home.find(o => o.m === 'cablerow').ok); assert.ok(home.every(o => GYM.CAT[o.m].slot === 'row'), 'only the same job'); assert.ok(!home.some(o => ['walk', 'march'].includes(o.m)));
  /* every movement of the plan can be asked for its alternatives without a hole */
  for (const place of ['home', 'gym']) for (const s of GYM.planFor(p, place).sessions) for (const it of s.items) { const o = GYM.options(p, place, it.slot, it.m); assert.ok(o.some(x => x.on), `${place} ${it.m}`); for (const x of o.filter(y => y.ok)) assert.ok(all(GYM.setPick(p, place, it.slot, x.m), place).includes(x.m), `${place}: choosing ${x.m} for ${it.slot} puts it in the plan`); }
  assert.ok(/data-act="swap" /.test(APP) && /swapSet\(a\)/.test(APP) && /data-act="swapSet"/.test(APP));
});

/* ---------- the body on the floor: push-ups, planks and their mats ---------- */
test('in a push-up the elbow stays above the hand, the legs stay straight and the knees face the floor', () => {
  const FLR = RIG.FLOOR, len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], (a[2] || 0) - (b[2] || 0));
  for (const id of ['pushup', 'kneepush', 'inclinepush']) { const mv = MOVES[id], dur = RIG.duration(mv);
    for (let i = 0; i < 24; i++) { const t = dur * i / 24, J = RIG.solve(RIG.at(mv, t).pose), S = BODY3D.pose3(id, t), tag = `${id} at ${t.toFixed(2)} s`;
      /* the drawing: a forearm that lies along the floor means the hands are set too far forward */
      assert.ok(J.wri[1] - J.elb[1] > 12, `${tag}: the elbow of the drawing is ${(J.wri[1] - J.elb[1]).toFixed(1)} above the wrist`);
      assert.ok(J.sh[0] - J.wri[0] > 4, `${tag}: the shoulder is in front of the wrist`);
      for (const A of S.arm) { assert.ok(A.E[1] - A.W[1] > 12, `${tag}: in space the elbow is ${(A.E[1] - A.W[1]).toFixed(1)} above the wrist`); assert.ok(A.E[0] < A.S[0], `${tag}: the elbow goes back`); assert.ok(A.E[2] * A.side > A.S[2] * A.side, `${tag}: and a little out`);
        assert.ok(Math.abs(len(A.S, A.E) - RIG.LEN.uarm) < .1 && Math.abs(len(A.E, A.W) - RIG.LEN.farm) < .1, `${tag}: the arm keeps its length`); assert.ok(len(A.W, [A.W[0], FLR - J.wri[1], A.W[2]]) < .6, `${tag}: the hand is where the drawing put it`); } }
    /* the arm is nearly straight at the top and well bent at the bottom */
    const el = Array.from({ length: 40 }, (_, i) => RIG.angle('elbow', RIG.solve(RIG.at(mv, dur * i / 40).pose))); assert.ok(Math.max(...el) > 158 && Math.min(...el) < 95, `${id}: elbow from ${Math.min(...el).toFixed(0)} to ${Math.max(...el).toFixed(0)}`);
    for (const f of [null, ...mv.faults]) for (const name of Object.keys(mv.poses)) { const p = { ...mv.base, ...((f && f.base) || {}), ...mv.poses[name], ...(((f && f.poses) || {})[name] || {}) }, J = RIG.solve(p); assert.ok(len(J.wri, p.hand) < .6, `${id} ${f ? f.id : ''} ${name}: the hand reaches its place`); } }
  /* on the toes: a straight leg stays straight and its knee faces the floor, so the shin is not wrung round to meet the foot */
  for (const id of ['pushup', 'inclinepush', 'plank']) { const mv = MOVES[id], dur = RIG.duration(mv);
    for (let i = 0; i < 24; i++) { const t = dur * i / 24, S = BODY3D.pose3(id, t), tag = `${id} at ${t.toFixed(2)} s`;
      for (const G of S.leg) { assert.ok(G.tip > .9, `${tag}: the toes lie on the floor`); assert.ok(G.pole[1] < -.5, `${tag}: the knee faces the floor (${G.pole.map(x => x.toFixed(2))})`);
        const reach = len(G.H, G.A), whole = RIG.LEN.thigh + RIG.LEN.shin; assert.ok(whole - reach < .2, `${tag}: the leg is ${(whole - reach).toFixed(2)} short of straight`);
        /* seen along the shin, the foot points the way the knee does */
        const sl = len(G.A, G.K), sd = [0, 1, 2].map(c => (G.A[c] - G.K[c]) / sl), k = G.ft[0] * sd[0] + G.ft[1] * sd[1] + G.ft[2] * sd[2], fp = [0, 1, 2].map(c => G.ft[c] - sd[c] * k), fl = Math.hypot(...fp);
        assert.ok((fp[0] * G.pole[0] + fp[1] * G.pole[1] + fp[2] * G.pole[2]) / fl > .8, `${tag}: the shin is not wrung round`); } } }
});
test('a mat fits on the stage: it ends near the body, and is the same mat in the drawing and in space', () => {
  const src3 = fs.readFileSync(path.join(root, 'src', 'body3d.js'), 'utf8'), src2 = fs.readFileSync(path.join(root, 'src', 'moves.js'), 'utf8'), mats = {};
  for (const m of src3.matchAll(/\b(\w+): (?:\(\) => |S => \{ )mat\((\d+), (\d+)/g)) mats[m[1]] = [+m[2], +m[3]];
  assert.ok(Object.keys(mats).length >= 12, `mats found: ${Object.keys(mats)}`);
  for (const id in mats) { const mv = MOVES[id], dur = RIG.duration(mv); let lo = 1e9, hi = -1e9;
    for (let i = 0; i < 12; i++) { const O = BODY3D.surface(id, dur * i / 12).O; for (let t = 0; t < O.length; t += 6) { if (O[t] < lo) lo = O[t]; if (O[t] > hi) hi = O[t]; } }
    /* the stage frames the body and at most 18 units around it: what lies further out is cut off */
    assert.ok(mats[id][0] >= lo - 18 && mats[id][1] <= hi + 18, `${id}: the mat runs ${mats[id]} and the body ${lo.toFixed(0)} to ${hi.toFixed(0)}`);
    const i = src2.indexOf(`MOVE('${id}',`), line = src2.slice(i, src2.indexOf('\n', src2.indexOf('gear:', i))), m2 = /P\.mat\((\d+), (\d+)\)/.exec(line); assert.ok(m2 && +m2[1] === mats[id][0] && +m2[2] === mats[id][1], `${id}: the drawing's mat is ${m2 && m2.slice(1)} and the one in space ${mats[id]}`); }
});
test('in the mountain climber the knees pass clear of the floor as the legs change places', () => {
  const mv = MOVES.mountain, dur = RIG.duration(mv), FLR = RIG.FLOOR;
  for (const v of [null, ...mv.faults]) { let lo = 1e9, hop = 0;
    for (let i = 0; i < 60; i++) { const J = RIG.solve(RIG.at(mv, dur * i / 60, v).pose); lo = Math.min(lo, FLR - J.knee[1], FLR - J.kneeB[1]); hop = Math.max(hop, Math.min(FLR - J.toe[1], FLR - J.toeB[1]));
      assert.ok(Math.abs(J.wri[1] - (FLR - 4)) < .6, `${v ? v.id : 'right'}: the hands stay on the floor`); }
    assert.ok(lo > 10, `${v ? v.id : 'right'}: the lowest knee is ${lo.toFixed(1)} above the floor`); assert.ok(hop > 1 && hop < 9, `${v ? v.id : 'right'}: both feet leave the floor by a little (${hop.toFixed(1)})`); }
  /* what rises on the way is gone at each end: the key poses are reached as written */
  let t = 0; for (const seg of mv.tl) { t += seg.d; const a = RIG.at(mv, t - 1e-6).pose, k = { ...mv.base, ...mv.poses[seg.to] }; assert.ok(Math.abs(a.pelvis - k.pelvis) < .01 && Math.abs(a.ank[1] - k.ank[1]) < .01, `${seg.to}: the key pose is reached`); }
});

/* ---------- the record ---------- */
test('the record: a month is a calendar with its sessions and walks, and a session is told movement by movement', () => {
  const S = (d, id, dur, sets) => ({ d, at: 1, sess: id, dur, sets }), W = (d, mins) => ({ d, at: 2, kind: 'walk', mins });
  const M = { log: [S('2026-10-30', 'A', 1500, [{ m: 'goblet', r: 10, w: 8, e: 2 }]), S('2026-12-02', 'A', 1620, [{ m: 'goblet', r: 10, w: 8, e: 2 }, { m: 'pushup', r: 12, e: 2 }, { m: 'goblet', r: 8, w: 8, e: 3 }]), W('2026-12-02', 30), W('2026-12-06', 20), S('2026-12-28', 'B', 20, [])] };
  const dec = plain(GYM.month(M, '2026-12', '2026-12-29'));
  assert.equal(dec.days.length, 31); assert.equal(dec.lead, 1, 'the first of December 2026 is a Tuesday');
  assert.deepEqual([dec.sessions, dec.mins, dec.walk], [2, 28, 50], 'two sessions of 27 and 1 minutes, 50 minutes walked');
  assert.deepEqual(dec.days.filter(x => x.sess || x.walk).map(x => [x.n, x.sess, x.walk]), [[2, 1, 1], [6, 0, 1], [28, 1, 0]]);
  assert.deepEqual(dec.list.map(l => l.d + (l.kind || l.sess)), ['2026-12-28B', '2026-12-06walk', '2026-12-02walk', '2026-12-02A'], 'newest first, and within a day the later entry first');
  assert.deepEqual([dec.prev, dec.next], ['2026-11', ''], 'no month after this one');
  /* a month with nothing in it still shows; the months stop at the first and the last entry */
  const nov = plain(GYM.month(M, '2026-11', '2026-12-29')); assert.deepEqual([nov.days.length, nov.list.length, nov.sessions, nov.prev, nov.next], [30, 0, 0, '2026-10', '2026-12']);
  const oct = plain(GYM.month(M, '2026-10', '2026-12-29')); assert.deepEqual([oct.prev, oct.next, oct.sessions], ['', '2026-11', 1]);
  assert.equal(GYM.month(M, '2025-01', '2026-12-29').ym, '2026-10', 'a month before the first entry is the first month'); assert.equal(GYM.month(M, '', '2026-12-29').ym, '2026-12'); assert.equal(GYM.month(M, 'x', '2026-12-29').ym, '2026-12');
  assert.equal(GYM.month({ log: [] }, '', '2026-02-10').days.length, 28); assert.equal(GYM.month({ log: [] }, '', '2028-02-10').days.length, 29, 'a leap year');
  const jan = GYM.month({ log: [S('2026-12-30', 'A', 600, [])] }, '2027-01', '2027-01-03'); assert.deepEqual([jan.ym, jan.prev, jan.next], ['2027-01', '2026-12', ''], 'the year turns');
  /* every day of the log lands in exactly one month, and the month totals add up to the whole */
  let n = 0; for (const ym of ['2026-10', '2026-11', '2026-12']) n += GYM.month(M, ym, '2026-12-29').list.length; assert.equal(n, M.log.length);
  assert.deepEqual(plain(GYM.setsByMove(M.log[1])).map(g => [g.m, g.sets.map(s => s.r)]), [['goblet', [10, 8]], ['pushup', [12]]], 'the sets of one movement together, in the order the movements came');
  assert.deepEqual(plain(GYM.setsByMove({})), []);
  /* the page shows what the record holds: the place, the time, each movement's sets, weights and how they felt */
  const page = APP.slice(APP.indexOf('function recSets'), APP.indexOf('function vSources'));
  for (const need of ['GYM.month(', 'GYM.setsByMove(', "T('place.' + l.place)", 'fmtW(', "T('eff' + ", 'recClock(l.at)', 'data-act="logMonth"', 'data-act="logDay"', 'data-arg="move/${g.m}" data-keep="1"']) assert.ok(page.includes(need), `the record page uses ${need}`);
});

/* ---------- the first plan starts from what the player already does ---------- */
test('a plan is built from the player’s own movements: one for each part of the body first, then the rest of theirs, then anything new', () => {
  const PART = { squat: 'legs', lunge: 'legs', bridge: 'legs', hinge: 'legs', press: 'push', push: 'push', vpush: 'push', row: 'pull', vpull: 'pull', brace: 'trunk', core: 'trunk', biceps: 'arms', triceps: 'arms' };
  const base = { exp: 'some', goals: ['muscle'], focus: [], wdays: [0, 2, 4], mins: 30, gear: ['db', 'bench', 'bb', 'gym', 'bar'], db: [5, 8, 10, 12], limits: [], order: 'sets' };
  const of = (o, place) => { const prof = { ...base, ...o }; return GYM.planFor(prof, place || GYM.places(prof).slice(-1)[0]); }, ids = s => plain(s.items.map(i => i.m)), week = pl => new Set(pl.sessions.flatMap(s => s.items.map(i => i.m)));
  const parts = s => new Set(s.items.map(i => PART[GYM.CAT[i.m].slot]));
  /* a lifter with seven movements over seven jobs: every one is in the week, and nothing they did not name except for the trunk */
  const lifter = ['bbsquat', 'bbbench', 'bbrdl', 'bbrow', 'pulldown', 'ohp', 'curl']; let pl = of({ fav: lifter });
  for (const m of lifter) assert.ok(week(pl).has(m), `${m} is in the week`);
  for (const s of pl.sessions) { assert.equal(s.items.filter(i => !i.fav).length, 1, `session ${s.id}: ${ids(s)}`); assert.equal(PART[GYM.CAT[s.items.find(i => !i.fav).m].slot], 'trunk'); for (const p of ['legs', 'push', 'pull', 'trunk']) assert.ok(parts(s).has(p), `session ${s.id} has ${p}`); }
  /* their press stands where a push-up would, their pulldown where a row would: no unfamiliar push or pull beside them */
  pl = of({ fav: ['bbbench', 'pulldown', 'curl', 'ohp', 'triext'] });
  for (const s of pl.sessions) { for (const i of s.items) if (['push', 'pull', 'arms'].includes(PART[GYM.CAT[i.m].slot])) assert.ok(i.fav, `session ${s.id}: ${i.m} is not one of theirs`); assert.ok(parts(s).has('legs') && parts(s).has('trunk'), `session ${s.id} still trains legs and trunk: ${ids(s)}`); }
  for (const m of ['bbbench', 'pulldown', 'curl', 'ohp', 'triext']) assert.ok(week(pl).has(m), `${m} is in the week`);
  /* twenty minutes and two movements: both sessions hold both */
  pl = of({ mins: 20, fav: ['dbbench', 'pulldown'] }); for (const s of pl.sessions) assert.ok(ids(s).includes('dbbench') && ids(s).includes('pulldown'), `session ${s.id}: ${ids(s)}`);
  /* everything at home is theirs when they named enough */
  pl = of({ gear: ['db'], fav: ['goblet', 'pushup', 'row', 'curl', 'plank', 'lunge', 'ohp'] }); for (const s of pl.sessions) assert.ok(s.items.every(i => i.fav), `session ${s.id}: ${ids(s)}`);
  /* one job holds one movement in a session, so the third press waits; a movement the place cannot hold brings nothing unfamiliar in its name */
  pl = of({ fav: ['bbbench', 'dbbench', 'chestpress', 'pulldown', 'legpress'] }); for (const s of pl.sessions) assert.equal(s.items.filter(i => GYM.CAT[i.m].slot === 'press').length, 1);
  assert.ok(week(pl).has('bbbench') && week(pl).has('dbbench'), 'two presses take turns');
  const two = { gear: ['db', 'gym'], fav: ['legpress', 'pulldown', 'goblet'] }, home = of(two, 'home'); assert.ok(!week(home).has('legpress') && !week(home).has('pulldown')); assert.ok(home.sessions.every(s => ids(s).includes('goblet')), 'at home the goblet squat leads');
  /* on a split week the upper days lead with their push and pull, the lower days with their legs */
  pl = of({ mins: 45, wdays: [0, 1, 3, 4], fav: [...lifter, 'legpress'] }); assert.equal(pl.kind, 'split'); for (const m of [...lifter, 'legpress']) assert.ok(week(pl).has(m), `${m} is in the split week`);
  for (const s of pl.sessions) assert.ok(s.items[0].fav, `session ${s.id} opens with one of theirs: ${ids(s)}`);
  /* nothing named: the frame of jobs stands as it is */
  pl = of({ fav: [] }); assert.deepEqual(pl.sessions.map(s => ids(s).sort()), [['chestpress', 'goblet', 'onearmrow', 'plank', 'rdl'], ['birddog', 'dbbench', 'pulldown', 'rdl', 'triext']]);
  pl = of({ fav: [], gear: ['db'] }); assert.deepEqual(pl.sessions.map(s => ids(s).sort()), [['goblet', 'kneepush', 'plank', 'rdl', 'row'], ['birddog', 'floorpress', 'lunge', 'rdl', 'row']]);
  /* a sore area or a choice of the player's still comes before all of it */
  pl = of({ fav: lifter, limits: ['knee'] }); assert.ok(!week(pl).has('bbsquat'), 'a sore knee keeps the squat out');
  const picked = GYM.setPick({ ...base, fav: lifter }, 'gym', 'press', 'chestpress'); pl = GYM.planFor(picked, 'gym'); assert.ok(week(pl).has('chestpress') && !week(pl).has('bbbench'), 'the player’s swap stays');
});

/* ---------- at a gym the plan reaches for the equipment ---------- */
test('at a gym a press with equipment stands where a push-up would, and the jobs the tool adds are the ones with equipment first', () => {
  const base = { exp: 'new', goals: ['muscle'], focus: [], wdays: [0, 2, 4], mins: 30, gear: ['db', 'gym'], db: [5, 8], limits: [], order: 'sets', fav: [] }, bare = id => !GYM.CAT[id].need.length, trunk = id => ['brace', 'core'].includes(GYM.CAT[id].slot);
  for (const exp of ['new', 'some', 'steady']) for (const mins of [20, 30, 45, 60]) for (const wdays of [[0, 2, 4], [0, 1, 3, 4]]) for (const tool of ['', 'db', 'bb', 'machine']) { const prof = { ...base, exp, mins, wdays, ...(tool ? { tool } : {}) }, pl = GYM.planFor(prof, 'gym'), tag = `${exp} ${mins} min ${wdays.length} days ${tool}`;
    for (const s of pl.sessions) { for (const i of s.items) assert.notEqual(GYM.CAT[i.m].slot, 'push', `${tag}, session ${s.id}: ${i.m} at a gym`);
      /* nothing done with the body alone comes in while a job with equipment is still waiting, the trunk aside */
      const on = new Set(s.items.map(i => GYM.CAT[i.m].slot)); if (pl.kind === 'full' && s.items.some(i => bare(i.m) && !trunk(i.m))) for (const job of [['squat'], ['hinge'], ['press', 'push'], ['vpush'], ['row', 'vpull'], ['biceps'], ['triceps']]) assert.ok(job.some(j => on.has(j)), `${tag}, session ${s.id}: ${plain(s.items.map(i => i.m))} has a body-only movement before ${job}`); }
    if (tool !== 'bb') for (const s of pl.sessions) for (const i of s.items) assert.ok(!GYM.CAT[i.m].need.includes('bb'), `${tag}: no barbell without asking for it`);
    if (pl.kind === 'full' && !tool) assert.notEqual(pl.sessions[0].items.find(i => GYM.CAT[i.m].slot === 'press').m, pl.sessions[1].items.find(i => GYM.CAT[i.m].slot === 'press').m, `${tag}: the two days press differently`); }
  /* at home the push-up ladder stays, and so does a push-up the player named or chose, also at the gym */
  assert.ok(GYM.planFor(base, 'home').sessions.some(s => s.items.some(i => GYM.CAT[i.m].slot === 'push')), 'push-ups at home');
  assert.ok(GYM.planFor({ ...base, fav: ['pushup'] }, 'gym').sessions.every(s => s.items.some(i => i.m === 'pushup')), 'their own push-up stays');
  const picked = GYM.setPick({ ...base }, 'gym', 'push', 'kneepush'); assert.ok(picked.pick.gym.push === 'kneepush' && GYM.planFor(picked, 'gym').sessions[0].items.some(i => i.m === 'kneepush'), 'a push-up can still be chosen with Swap');
  assert.ok(plain(GYM.options(base, 'gym', 'push', 'chestpress')).some(o => o.m === 'kneepush' && o.ok), 'Swap on that row offers the push-ups');
});

test('the packed page parses: one name declared twice would stop the whole game', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), scripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]).filter(x => x.trim());
  assert.ok(scripts.length >= 1, 'the page holds its script');
  for (const code of scripts) assert.doesNotThrow(() => new (require('node:vm').Script)(code), 'the script of the packed page has no syntax error');
});

/* ---------- the tenth round: a day's own version, a session that can change, sound, and two drawings ---------- */
test('today can be changed without changing the plan: another order, a similar movement in place of one', () => {
  const P = { exp: 'some', goals: ['muscle'], focus: [], wdays: [0, 2, 4], mins: 30, gear: ['db', 'gym'], db: [5, 8], limits: [], order: 'sets', fav: [] };
  const pl = GYM.planFor(P, 'gym'), items = pl.sessions[0].items, before = JSON.stringify(plain(items));
  /* a similar movement trains the same job with what is at this place, and is not in the session already */
  const press = items.find(it => ['press', 'push'].includes(it.slot)), opts = plain(GYM.similar(P, 'gym', press.slot, press.m, items.map(x => x.m)));
  assert.ok(opts.length >= 1, 'a pressing movement at a gym has a similar movement to offer');
  for (const id of opts) { assert.notEqual(id, press.m); assert.ok(!items.some(x => x.m === id), `${id} is not offered twice in one session`); assert.ok(GYM.has(GYM.at(P, 'gym'), id), `${id} can be done at the gym`); }
  /* the day's list: order reversed and the press swapped */
  const list = [...GYM.dayList(items)].reverse().map(x => (x.from === press.m ? { m: opts[0], from: press.m } : x)), day = GYM.dayItems(items, list, P, 'gym');
  assert.equal(day.changed, true); assert.deepEqual(plain(day.items.map(x => x.m)), plain(list.map(x => x.m)), 'the day follows its own list');
  const sw = day.items.find(x => x.m === opts[0]); assert.equal(sw.stands, press.m, 'the stand-in remembers what it stands for'); assert.equal(sw.sets, press.sets, 'and keeps the sets of the plan'); assert.equal(sw.kind, GYM.CAT[opts[0]].kind);
  assert.equal(JSON.stringify(plain(items)), before, 'the plan itself is untouched');
  assert.deepEqual(plain(GYM.dayList(day.items)), plain(list), 'changing the day twice keeps what each movement stands for');
  /* a list that does not fit the session is ignored: wrong count, a movement twice, one that cannot be done here */
  for (const bad of [list.slice(1), list.map(x => ({ ...x, m: list[0].m })), list.map((x, i) => (i ? x : { ...x, m: 'nothing' })), null, 'x'])
    assert.equal(GYM.dayItems(items, bad, P, 'gym').changed, false, 'a list that does not fit leaves the plan’s session');
  { const home = GYM.planFor({ ...P, gear: ['db'] }, 'home').sessions[0].items, l = GYM.dayList(home).map((x, i) => (i ? x : { ...x, m: 'chestpress' })); assert.equal(GYM.dayItems(home, l, { ...P, gear: ['db'] }, 'home').changed, false, 'a machine is no stand-in at home'); }
});

test('a session under way can change, and the page has the controls for it', () => {
  for (const a of ['glater', 'gswap', 'gswapSet', 'tdEdit', 'tdMove', 'tdSwap', 'tdSwapSet', 'tdReset', 'peek', 'peekFav', 'vol']) assert.ok(new RegExp(`\\n\\s+${a}\\(`).test(APP), `the action ${a} exists`);
  assert.ok(/<button class="gnext" data-act="peek"/.test(APP), 'the next-movement card of a rest is a button that opens the movement');
  assert.ok(/class="fv-see" data-act="peek"/.test(APP) && /class="fv-tog" data-act="wpick"/.test(APP), 'an own-movement card opens the details from its picture and ticks from the rest');
  const css = fs.readFileSync(path.join(root, 'src', 'style.css'), 'utf8'), pk = css.match(/\.fv-tog \.pk \{([^}]*)\}/);
  assert.ok(pk && /top: 50%/.test(pk[1]) && /margin-top: -11px/.test(pk[1]) && /height: 22px/.test(pk[1]), 'the tick of an own-movement card sits in the middle of the card’s height');
  /* later: the sets that are left of a movement go behind everything else, in the order the app does it */
  const steps = plain(GYM.steps([{ sets: 2 }, { sets: 2 }, { sets: 1 }], 'sets', [])), k = 0, s = steps[k], rest = steps.slice(k), moved = [...steps.slice(0, k), ...rest.filter(x => x.i !== s.i), ...rest.filter(x => x.i === s.i)];
  assert.deepEqual(moved.map(x => x.i), [1, 1, 2, 0, 0]);
});

test('sound: the voice has a volume, a timed movement ticks each second, and both can be set', () => {
  assert.ok(/vol: 1, tick: 1/.test(APP), 'a new player starts with the voice at full volume and the tick on');
  assert.ok(/u\.volume = volPct\(\) \/ 100/.test(APP), 'the voice speaks at the chosen volume');
  assert.ok(/v\.st === 'run' && c\.timed && M\.tick/.test(APP) && /if \(secs > 3\) secTick\(\)/.test(APP), 'a movement done by the clock ticks once a second, until the last three seconds take over');
  assert.ok(/sw\('tick', M\.tick/.test(APP) && /data-act="vol" data-arg="-1"/.test(APP) && /data-act="vol" data-arg="1"/.test(APP), 'both have a control');
});

test('the overhead press comes down to ear height, and the chest press machine is a press', () => {
  const FLR = RIG.FLOOR, at = (id, name) => { const mv = MOVES[id]; let t = 0; for (const seg of mv.tl) { t += seg.d; if (seg.to === name) return t - .001; } throw new Error(name); };
  /* overhead press: at the bottom the dumbbell is level with the head, the forearm is upright and the elbow is out to the side */
  { const t = at('ohp', 'low'), J = RIG.solve(RIG.at(MOVES.ohp, t).pose), S = BODY3D.pose3('ohp', t);
    assert.ok(Math.abs(J.hand[1] - J.head[1]) < 8, `the hand is level with the head (hand ${J.hand[1].toFixed(0)}, head ${J.head[1].toFixed(0)})`); assert.ok(J.hand[1] < J.sh[1] - 8, 'and clearly above the shoulder');
    for (const a of S.arm) { const up = (a.W[1] - a.E[1]) / RIG.LEN.farm; assert.ok(up > .9, `the forearm is upright (${up.toFixed(2)})`); assert.ok(Math.abs(a.E[2]) > Math.abs(a.S[2]) + 12, 'the elbow is out to the side of the shoulder'); }
    const top = BODY3D.pose3('ohp', at('ohp', 'high')); for (const a of top.arm) assert.ok(Math.abs(a.H[2]) < Math.abs(S.arm[0].H[2]) - 10, 'overhead the hands come in over the shoulders'); }
  /* chest press: wide handles pushed straight forward, the forearm pointing ahead, the elbow out and back at the start */
  { const t0 = at('chestpress', 'back'), t1 = at('chestpress', 'out'), A = BODY3D.pose3('chestpress', t0), B2 = BODY3D.pose3('chestpress', t1), J = RIG.solve(RIG.at(MOVES.chestpress, t0).pose), g = MOVES.chestpress.gear(J, RIG.at(MOVES.chestpress, t0));
    for (const [i, a] of A.arm.entries()) { const fwd = (a.W[0] - a.E[0]) / RIG.LEN.farm; assert.ok(fwd > .85, `the forearm points ahead (${fwd.toFixed(2)})`); assert.ok(Math.abs(a.E[2]) > Math.abs(a.S[2]) + 8 && a.E[0] < a.S[0], 'the elbow is out and back');
      assert.ok(Math.abs(a.H[2]) > Math.abs(a.S[2]) + 10, 'the handles are wider than the shoulders'); assert.ok(Math.abs(Math.abs(a.H[2]) - Math.abs(B2.arm[i].H[2])) < .5, 'and stay that wide: they are fixed to the press arm');
      assert.ok(B2.arm[i].H[0] - a.H[0] > 25 && Math.abs(B2.arm[i].H[1] - a.H[1]) < 6, 'the hands travel forward, not up or down'); }
    assert.ok(/M148\.8 188L/.test(g.front), 'the press arm is drawn from its hinge low in front of the seat to the hand'); assert.ok(!/rg-wheel[^>]*cy="60"/.test(g.back + g.front), 'no arm hangs from overhead'); }
});

test('a movement page shows its mistakes under the main figure, and they follow that figure', () => {
  const A = APP, page = A.slice(A.indexOf('function vMove('), A.indexOf('function wireMove('));
  assert.ok(!/b3-forms|form3|MP\.fault/.test(A), 'no separate tags that switch the main figure to a mistake');
  assert.ok(!/class="card faults"/.test(A), 'no second card of mistakes lower on the page');
  assert.ok(page.indexOf('${mistakes}') > page.indexOf('class="mvstage"') && page.indexOf('${mistakes}') < page.indexOf("T('setupH')"), 'the mistakes come right after the main figure, before the set-up');
  assert.ok(/mv\.faults\.map\(f => `<div class="mk-row"><figure class="stage mk-fig">\$\{miniFig\(id, f\.id\)\}/.test(page), 'one figure for each mistake, with its name and fix');
  /* the small figures take the main figure's time and its camera */
  assert.ok(/const followClock = \(\) => \{ let lt = null; return \(\) => \{ if \(!MAIN \|\| MAIN\.t === lt\) return null;/.test(A), 'a following figure takes the main figure’s time when it has changed');
  assert.ok(/b3s: b, on: false, follow: true/.test(A) && /follow \? followClock\(\)/.test(A), 'both the 3D and the drawn mistake follow');
  assert.ok(/if \(p\.b3 \|\| p\.b3s\) p\.dirty = true/.test(A), 'turning the main body redraws the small ones');
  assert.ok(/const v = V3\.name \? BODY3D\.viewOf\(p\.id, V3\.name\) : \[V3\.yaw, V3\.pitch\]; V3\.cur = v; b\.h\.setView\(v\[0\], v\[1\]\)/.test(A), 'a small 3D figure is drawn from the main camera');
  for (const id in MOVES) assert.equal(MOVES[id].faults.length, 2, `${id} has two mistakes to show`);
});

/* ---------- twelfth round: cables and machines, and angle buttons beside the mistakes ---------- */
const CABLES = ['pushdown', 'cablecurl', 'facepull', 'cablefly', 'straightpull', 'cablelat', 'cablecrunch', 'machinefly', 'reversefly', 'legext', 'legcurl', 'bardip', 'shoulderpress'];
test('the cable and machine movements are whole: words, two mistakes, sources, and a gym to do them in', () => {
  for (const id of CABLES) { const mv = MOVES[id], t = MOVE_TEXT[id], c = GYM.CAT[id]; assert.ok(mv && t && c, id);
    assert.deepEqual(plain(c.need), ['gym'], `${id} needs a gym`); assert.equal(mv.faults.length, 2, id);
    for (const f of mv.faults) assert.ok(t.faults[f.id] && t.faults[f.id].n[0] && t.faults[f.id].fix[1], `${id}/${f.id} has its words`);
    assert.ok(t.src.length && t.src.every(s => SOURCES[s]), `${id}: every source exists`); assert.ok(GYM.likable().includes(id), `${id} can be ticked as a movement the player already does`); }
  assert.ok(MOVES.dip && GYM.CAT.dip.need.length === 0, 'the bench dip stays, and needs nothing');
  /* the texts that are this tool's own say so */
  assert.match(MOVE_TEXT.cablecrunch.care[0], /this tool’s own description/); assert.match(MOVE_TEXT.bardip.care[0], /No page that could be opened/);
});
test('cables and machines appear on gym days only, and never by themselves in place of a first movement', () => {
  const p = { exp: 'some', goals: ['muscle'], focus: [], wdays: [0, 2, 4], mins: 45, gear: ['db', 'gym'], db: [5, 8], limits: [], order: 'sets', fav: [], tool: 'any' };
  const ids = (q, place) => GYM.planFor(q, place).sessions.flatMap(s => s.items.map(i => i.m));
  for (const wdays of [[0, 2, 4], [0, 1, 3, 4]]) for (const mins of [20, 30, 45, 60]) for (const tool of ['any', 'db', 'bb', 'machine']) { const q = { ...p, wdays, mins, tool };
    assert.ok(!ids(q, 'home').some(m => CABLES.includes(m)), `none at home (${wdays.length} days, ${mins} min, ${tool})`);
    for (const s of GYM.planFor(q, 'gym').sessions) assert.ok(!CABLES.includes(s.items[0].m) || GYM.CAT[s.items[0].m].big, `a gym session opens with a big lift, not ${s.items[0].m}`); }
  /* someone who reaches for the machines gets the cable and machine version of a job */
  const mach = ids({ ...p, tool: 'machine', mins: 60, wdays: [0, 1, 3, 4] }, 'gym'); for (const m of ['pushdown', 'cablecurl', 'shoulderpress']) assert.ok(mach.includes(m), `${m} for someone who likes machines: ${mach}`);
  /* a movement the player says they already do is in the gym plan, and not in the home plan */
  const own = { ...p, fav: ['machinefly', 'legext', 'facepull', 'bardip'], wdays: [0, 1, 3, 4], mins: 60 }, g = ids(own, 'gym'); for (const m of own.fav) assert.ok(g.includes(m), `${m} is in the gym plan of someone who does it: ${g}`);
  assert.ok(!ids(own, 'home').some(m => CABLES.includes(m)));
  /* the dip on bars is never the tool's own first choice, and a sore shoulder rules it out */
  for (const tool of ['any', 'db', 'bb', 'machine']) for (const exp of ['new', 'some', 'steady']) assert.ok(!ids({ ...p, exp, tool, mins: 60, wdays: [0, 1, 3, 4] }, 'gym').includes('bardip'), `no bar dip unasked (${exp}, ${tool})`);
  assert.ok(!ids({ ...own, limits: ['shoulder'] }, 'gym').includes('bardip'));
  /* swap choices: the pushdown and the bar dip stand beside the other triceps work at a gym; at home they need a gym */
  const at = place => plain(GYM.options(own, place, 'triceps', 'triext')).filter(o => ['pushdown', 'bardip'].includes(o.m));
  assert.equal(at('gym').length, 2); assert.ok(at('gym').every(o => o.ok)); assert.ok(at('home').every(o => !o.ok && o.need.includes('gym')));
});
test('a fly opens and closes: the hands are wide apart at one end and close together at the other', () => {
  for (const id of ['machinefly', 'reversefly', 'cablefly', 'facepull']) { const dur = RIG.duration(MOVES[id]); let lo = 1e9, hi = 0;
    for (let i = 0; i < 24; i++) { const S = BODY3D.pose3(id, dur * i / 24), d = Math.abs(S.arm[0].H[2] - S.arm[1].H[2]); lo = Math.min(lo, d); hi = Math.max(hi, d); }
    assert.ok(hi - lo > 30, `${id}: the hands go from ${lo.toFixed(0)} to ${hi.toFixed(0)} apart`); }
});
test('the angle buttons stand a second time beside the mistakes, and a drag on a mistake turns every figure', () => {
  const A = APP, css = fs.readFileSync(path.join(root, 'src', 'style.css'), 'utf8');
  assert.ok(/\$\{d3 \? `<div class="mk-views">\$\{views3\(\)\}<\/div>` : ''\}/.test(A), 'the same buttons, only with the 3D body on');
  assert.match(css, /\.mk-views \{ position: sticky;/, 'they stay in view while the mistakes scroll');
  assert.ok(/for \(const b of \$\$\('\.b3-views button'\)\)/.test(A), 'pressing one lights the same choice in both sets');
  assert.ok(/turn3\(el\)/.test(A) && /function turn3\(cv\)/.test(A), 'a mistake figure can be dragged like the main one');
});

/* ---------- thirteenth round: easier on a phone ---------- */
test('a setting shows all its choices side by side, with the one in use marked', () => {
  const A = APP, css = fs.readFileSync(path.join(root, 'src', 'style.css'), 'utf8');
  assert.ok(/const seg = \(act, list, cur, label/.test(A), 'one helper draws the choices');
  assert.ok(/seg\('lang', \[\['0', 'English'\], \['1', '中文'\]\]/.test(A), 'both languages stand in the settings');
  assert.ok(/seg\('pickset', \[0, 1, 2\]\.map\(i => \['size:' \+ i, T\('size' \+ i\)\]\)/.test(A) && /seg\('pickset', \[\['unit:kg', 'kg'\], \['unit:lb', 'lb'\]\]/.test(A), 'text size and unit show every choice');
  assert.ok(/seg\('speed', \[\['1', '1×'\], \['0\.5', '½×'\], \['0\.25', '¼×'\]\]/.test(A), 'the three speeds stand side by side');
  assert.ok(!/data-act="set" data-arg="(size|unit)"/.test(A) && !/id="spdb"/.test(A), 'no control that shows one value and changes to the next on a tap');
  assert.ok(/M\.lang \? '<i>EN<\/i><b>中<\/b>' : '<b>EN<\/b><i>中<\/i>'/.test(A), 'the top bar names both languages');
  assert.match(css, /\.st-seg button \{ min-height: 38px; min-width: 44px;/, 'the choices are large enough to tap');
  assert.ok(/T\(M\.auto \? 'coAutoOn' : 'coAutoOff'\)/.test(A) && /T\(M\.voice && M\.snd \? 'coVoiceOn' : 'coVoiceOff'\)/.test(A), 'the voice and hands-free buttons say whether they are on');
});
test('the key point comes first and the rest is folded', () => {
  const A = APP;
  assert.ok(/const fold = \(html, label, open\) => `<details class="fold"/.test(A));
  assert.ok(/<p class="lead">\$\{esc\(firstOf\(L\(t\.one\)\)\[0\]\)\}<\/p>/.test(A), 'a movement page leads with one sentence');
  assert.ok(/fold\(`<ul class="whys">/.test(A), 'the reasons for the plan are folded');
  assert.ok(/fold\(`<p class="fine">\$\{T\('back\.own'\)\}<\/p>/.test(A), 'the note on the come-back rule is folded, not removed');
  assert.ok(/fold\(grid\(cannot\), T\('likeOther', cannot\.length\)/.test(A), 'movements the player has no equipment for are folded in the questions');
  /* the first sentence is found the same way in both languages, and never cuts a number in two */
  const firstOf = s => { const m = /^(.*?(?:[.!?](?=\s)|[。！？]))\s*(\S.*)$/s.exec(s); return m ? [m[1], m[2]] : [s, '']; };
  for (const id in MOVE_TEXT) { const [e, z] = MOVE_TEXT[id].one, a = firstOf(e), b = firstOf(z); assert.equal(!!a[1], !!b[1], `${id}: both languages fold, or neither`); assert.ok(a[0].length >= 15, `${id}: the first sentence is a sentence`); if (a[1]) assert.equal(a[0] + ' ' + a[1], e, `${id}: nothing is lost between the lead and the fold`); }
  /* the session comes before the note about new questions on Today */
  const today = A.slice(A.indexOf('function vToday('), A.indexOf('function vPlan(')); assert.ok(today.indexOf('class="card session"') < today.indexOf('class="card nq-card"'), 'the session stands above the note');
  /* the screens say less: no long paragraph is left among the short texts of the screens */
  for (const k in TX.ui) { const v = TX.ui[k]; if (Array.isArray(v) && typeof v[0] === 'string') assert.ok(v[0].length <= 135, `${k} is ${v[0].length} characters long`); }
});

