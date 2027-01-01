/* node --test test/ */
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const P = require('../src/core.js'); globalThis.PH = P;
const V = require('../src/view.js'), TEXT = require('../src/text.js'), CK = require('../scripts/check.js'), LB = P.LABS;
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
const SEEDS = Array.from({ length: 300 }, (_, i) => i * 7919 + 13);

test('content: every file passes the checker and matches the fixed lists', () => {
  for (const f of Object.keys(CK.FILES)) CK.check.thinkers(f, require(`../src/${f}.js`)); CK.check.ideas(require('../src/ideas.js'));
  assert.deepStrictEqual(CK.check.errs, []);
  assert.strictEqual(P.T.length, 57); assert.strictEqual(P.IDEAS.length, 66); assert.strictEqual(P.SCHOOLS.length, 30);
  assert.strictEqual(new Set(P.T.map(t => t.id)).size, 57);
});
test('content: East and West, ancient and modern are all covered', () => {
  const by = k => P.T.reduce((a, t) => (a[t[k]] = (a[t[k]] || 0) + 1, a), {});
  for (const k of Object.keys(P.TRADS)) assert.ok(by('trad')[k] >= 2, k); for (const k of Object.keys(P.ERAS)) assert.ok(by('era')[k] >= 4, k);
  assert.ok(P.T.filter(t => P.side(t) === 'east').length >= 20); assert.ok(P.T.filter(t => P.side(t) === 'west').length >= 30);
});
test('content: no quoted saying from anyone who died after 1900', () => { for (const t of P.T) if (t.saying) assert.ok(t.y[1] != null && t.y[1] < 1900, t.id); });
test('content: every school in use has a record and every idea names real thinkers', () => {
  for (const t of P.T) { assert.ok(P.school(t.school), t.id); for (const x of [...t.from, ...t.vs]) assert.ok(P.t(x), `${t.id} -> ${x}`); for (const x of t.from) assert.ok(P.t(x).y[0] <= t.y[0] + 5, `${t.id} from ${x}`); }
  for (const i of P.IDEAS) { assert.ok(i.by.length, i.id); for (const b of i.by) assert.ok(P.t(b), `${i.id} -> ${b}`); assert.ok(P.AREAS[i.area], i.id); }
  for (const s of P.SCHOOLS) for (const k of s.key) assert.ok(P.idea(k), `${s.id} -> ${k}`);
});
test('labs: every reference resolves and every thinker has a place', () => {
  assert.strictEqual(LB.LIST.length, 14);
  for (const x of LB.LIST) { assert.ok(V.SCENES.includes(x.id), 'scene ' + x.id); assert.ok(x.opts.length >= 2 && x.opts.length <= 4);
    for (const o of [...x.opts, ...(x.twist ? x.twist.opts : [])]) { for (const w of o.w) assert.ok(P.t(w), `${x.id} -> ${w}`); for (const d of Object.keys(o.d)) assert.ok(LB.DIMS.some(y => y.k === d), d); for (const s of [...o.l, ...o.y]) assert.ok(s.length > 1); }
    for (const i of x.ideas) assert.ok(P.idea(i), `${x.id} -> ${i}`); }
  assert.deepStrictEqual(Object.keys(LB.VEC).sort(), P.T.map(t => t.id).sort()); for (const v of Object.values(LB.VEC)) assert.strictEqual(v.length, LB.DIMS.length);
  const cast = new Set(LB.JOURNEYS.flatMap(j => j.cast)); for (const t of P.T) assert.ok(cast.has(t.id), 'no journey for ' + t.id);
  for (const j of LB.JOURNEYS) { assert.ok(P.lab(j.lab)); if (j.lab2) assert.ok(P.lab(j.lab2)); for (const c of j.cast) assert.ok(P.t(c), c); for (const i of j.ideas) assert.ok(P.idea(i), i); assert.ok(j.cast.length >= 6 && j.ideas.length >= 6, j.id); }
  for (const p of LB.PAIRS) { assert.ok(P.t(p[0]) && P.t(p[1])); assert.strictEqual(P.side(P.t(p[0])), 'east'); assert.strictEqual(P.side(P.t(p[1])), 'west'); }
});
test('questions: four different options, the marked answer is the right one', () => {
  for (const s of SEEDS) { const R = P.rng(s);
    const w = P.Q.whose(R); assert.strictEqual(w.opts[w.a], w.t); assert.strictEqual(new Set(w.opts).size, 4);
    const i = P.Q.idea(R); assert.strictEqual(i.opts[i.a], i.i); assert.strictEqual(new Set(i.opts).size, 4);
    const wi = P.Q.whoidea(R); assert.strictEqual(wi.opts[wi.a], wi.t); assert.strictEqual(new Set(wi.opts).size, 4); assert.strictEqual(P.idea(wi.i).by[0], wi.t);
    const sc = P.Q.school(R); assert.strictEqual(sc.opts[sc.a], P.t(sc.t).school); assert.strictEqual(new Set(sc.opts).size, 4);
    const tr = P.Q.trad(R); assert.strictEqual(tr.opts[tr.a], P.t(tr.t).trad); assert.strictEqual(new Set(tr.opts).size, 4);
    const f = P.Q.fallacy(R); assert.strictEqual(f.opts[f.a], f.f); assert.strictEqual(new Set(f.opts).size, 4);
    const p = P.Q.pair(R), pr = LB.PAIRS[p.p]; assert.strictEqual(p.t, pr[p.flip ? 1 : 0]); assert.strictEqual(p.opts[p.a], pr[p.flip ? 0 : 1]); assert.strictEqual(new Set(p.opts).size, 4); }
});
test('questions: wrong options are never close to the right one', () => {
  for (const s of SEEDS) { const R = P.rng(s);
    const w = P.Q.whose(R), t = P.t(w.t); for (const o of w.opts) if (o !== w.t) assert.ok(!P.near(t, P.t(o)), `${w.t} vs ${o}`);
    const i = P.Q.idea(R), id = P.idea(i.i); for (const o of i.opts) if (o !== i.i) assert.ok(!P.closeIdea(id, P.idea(o)), `${i.i} vs ${o}`);
    const wi = P.Q.whoidea(R), by = P.idea(wi.i).by; for (const o of wi.opts) if (o !== wi.t) { assert.ok(!by.includes(o), `${wi.i}: ${o} also holds it`); for (const b of by) assert.ok(!P.near(P.t(b), P.t(o)), `${wi.i}: ${o} near ${b}`); }
    const sc = P.Q.school(R); assert.ok(!P.t(sc.t).fuzzy, sc.t); for (const o of sc.opts) if (o !== P.t(sc.t).school) assert.ok(!P.kinSchool(o, P.t(sc.t).school), `${sc.t}: ${o}`);
    const tr = P.Q.trad(R); assert.ok(!['augustine', 'singer'].includes(tr.t));
    const p = P.Q.pair(R), given = P.t(p.t), ans = p.opts[p.a]; for (const o of p.opts) if (o !== ans) { assert.ok(!LB.PAIRS.some(x => x.includes(p.t) && x.includes(o)), `${p.t}: ${o} is also a partner`); assert.ok(!P.near(P.t(ans), P.t(o)), `${ans} vs ${o}`); assert.notStrictEqual(P.side(P.t(o)), P.side(given)); } }
});
test('questions: time questions leave a clear gap', () => {
  for (const s of SEEDS) { const R = P.rng(s);
    const f = P.Q.first(R), [a, b] = f.opts.map(P.t); assert.ok(Math.abs(a.y[0] - b.y[0]) >= 80); assert.strictEqual(f.a, a.y[0] < b.y[0] ? 0 : 1);
    const o = P.Q.order(R), ys = o.ans.map(x => P.t(x).y[0]); assert.strictEqual(o.ans.length, 4); for (let k = 1; k < ys.length; k++) assert.ok(ys[k] - ys[k - 1] >= 50); assert.deepStrictEqual(o.start.slice().sort(), o.ans.slice().sort());
    const m = P.Q.match(R); assert.strictEqual(m.pairs.length, 4); assert.strictEqual(new Set(m.pairs.map(x => x[1])).size, 4); for (const [i, t] of m.pairs) { assert.ok(P.idea(i).by.includes(t)); for (const [i2, t2] of m.pairs) if (i2 !== i) assert.ok(!P.idea(i).by.includes(t2), `${i} also fits ${t2}`); } assert.deepStrictEqual(m.right.slice().sort(), m.pairs.map(x => x[1]).sort()); }
});
test('logic: valid forms can never lead from true lines to a false one', () => {
  const F = LB.LOGIC.forms; assert.deepStrictEqual(Object.keys(F).filter(k => F[k].ok).sort(), ['chain', 'ds', 'mp', 'mt']);
  /* brute force over truth values for the two-statement forms */
  const lines = { mp: (p, q) => [[!p || q, p], q], mt: (p, q) => [[!p || q, !q], !p], ac: (p, q) => [[!p || q, q], p], da: (p, q) => [[!p || q, !p], !q], ds: (p, q) => [[p || q, !p], q] };
  for (const [k, fn] of Object.entries(lines)) { let valid = true; for (const p of [true, false]) for (const q of [true, false]) { const [pre, con] = fn(p, q); if (pre.every(Boolean) && !con) valid = false; } assert.strictEqual(valid, F[k].ok, k); }
  for (const s of SEEDS.slice(0, 80)) { const q = P.Q.valid(P.rng(s)); assert.strictEqual(q.a, F[q.form].ok ? 0 : 1); for (const l of [0, 1]) { const ln = P.lines(q, l); assert.strictEqual(ln.length, 3); for (const x of ln) assert.ok(x.length > 3 && !/undefined/.test(x)); } }
  for (const c of LB.LOGIC.cat) for (const k of 'abc') assert.strictEqual(c[k].length, 2);
  assert.strictEqual(LB.FALLACIES.length, 10); for (const f of LB.FALLACIES) assert.strictEqual(f.ex.length, 2);
});
test('rounds: the asked number of different questions, in journeys too', () => {
  for (const k of ['whose', 'idea', 'whoidea', 'school', 'trad', 'first', 'pair', 'fallacy', 'valid']) { const r = P.round(k, 5, 8); assert.strictEqual(r.length, 8, k); }
  assert.strictEqual(P.round('order', 5, 4).length, 4); assert.strictEqual(P.round('match', 5, 3).length, 3);
  for (const j of LB.JOURNEYS) for (const seed of [1, 2, 3]) {
    const w = P.round('whose', seed, 6, j.cast); assert.strictEqual(w.length, 6, j.id); for (const q of w) assert.ok(j.cast.includes(q.t));
    const i = P.round('idea', seed, 6, j.ideas); assert.strictEqual(i.length, 6, j.id); for (const q of i) assert.ok(j.ideas.includes(q.i));
    assert.strictEqual(P.round('order', seed, 3, j.cast).length, 3, j.id + ' order'); assert.strictEqual(P.round('match', seed, 2, j.ideas).length, 2, j.id + ' match'); }
  assert.deepStrictEqual(P.round('whose', 42, 5), P.round('whose', 42, 5));
});
test('scores, ranks, calendar and the daily set', () => {
  assert.deepStrictEqual([P.stars(10, 10), P.stars(9, 10), P.stars(7, 10), P.stars(5, 10), P.stars(4, 10)], [3, 3, 2, 1, 0]);
  assert.strictEqual(P.rank(0).i, 0); assert.strictEqual(P.rank(2400).i, 4); assert.strictEqual(P.rank(599).i, 1); assert.strictEqual(P.rank(2400).next, null);
  assert.strictEqual(P.nextDay(20261231), 20270101); assert.strictEqual(P.nextDay(20240228), 20240229); assert.strictEqual(P.nextDay(20250228), 20250301);
  const d = P.daily(20261222); assert.deepStrictEqual(d, P.daily(20261222)); assert.ok(P.lab(d.lab)); assert.strictEqual(d.items.length, 4);
  assert.strictEqual(new Set(Array.from({ length: 14 }, (_, i) => P.daily(20261201 + i).lab)).size, 14);
});
test('leanings: stands add up and name the thinkers who agree', () => {
  assert.deepStrictEqual(P.leaning({}).n, 0); const le = P.leaning({ trolley: { o: 0, t: 0 }, veil: { o: 1 } }); assert.strictEqual(le.v.length, 7); assert.ok(le.n >= 2); assert.ok(le.v.some(x => x > 0));
  const kin = P.kindred(le.v, 3); assert.strictEqual(kin.length, 3); for (const k of kin) assert.ok(P.t(k.id)); assert.ok(kin[0].s >= kin[1].s);
  const all = Object.fromEntries(LB.LIST.map(x => [x.id, { o: 0, t: x.twist ? 0 : null }])); assert.ok(P.company(all).length > 5); assert.ok(P.company(all)[0].n >= 2);
});
test('pictures: a seal for every thinker, a scene for every puzzle, a steady timeline', () => {
  for (const t of P.T) for (const l of [0, 1]) { const s = V.seal(t, l); assert.ok(s.startsWith('<svg') && !/undefined|NaN/.test(s), t.id); assert.ok(V.short(t, l).length >= 2, t.id); assert.ok(V.hueOf(t) >= 0 && V.hueOf(t) < 7); }
  for (const x of LB.LIST) for (const st of [null, { o: 0 }, { o: 1, n: 12, tw: true, lot: 2 }]) { const s = V.scene(x.id, st); assert.ok(s.includes('<svg') && !/undefined|NaN/.test(s), x.id); }
  let last = -1; for (let y = -620; y <= 2000; y += 20) { const a = V.at(y); assert.ok(a >= last && a >= 0 && a <= 1); last = a; }
  assert.ok(!/NaN|undefined/.test(V.radar([1, 2, 3, 0, 1, 2, 3], LB.DIMS, 0)));
});
test('words: every label exists in both languages and every label the screens ask for exists', () => {
  const ui = TEXT.ui; for (const [k, p] of Object.entries(ui)) { assert.ok(Array.isArray(p) && p.length === 2 && p[0] && p[1], k); assert.deepStrictEqual((p[0].match(/\{\d\}/g) || []).sort(), (p[1].match(/\{\d\}/g) || []).sort(), k + ' placeholders'); assert.ok(!/[—–]/.test(p[0]), k + ' dash'); }
  const code = ['app.js', 'drills.js', 'play.js'].map(src).join('\n'), asked = new Set();
  for (const m of code.matchAll(/\bt\(([^;]*?)\)/g)) for (const s of m[1].matchAll(/'([A-Za-z0-9_]+)'/g)) asked.add(s[1]);
  for (const m of code.matchAll(/TX\.ui\.([A-Za-z0-9_]+)/g)) asked.add(m[1]);
  const skip = new Set(['t', 'i', 's', 'yes', 'no']); for (const k of asked) { if (skip.has(k)) continue; if (k.endsWith('_')) { assert.ok(Object.keys(ui).some(x => x.startsWith(k)), k); continue; } assert.ok(ui[k], 'missing label: ' + k); }
  for (const id of ['story', 'whose', 'idea', 'whoidea', 'school', 'pair', 'order', 'match', 'first', 'valid', 'fallacy']) for (const p of ['k_', 'c_', 'd_']) assert.ok(ui[p + id], p + id);
  for (const id of ['story', 'whose', 'idea', 'whoidea', 'school', 'trad', 'first', 'fallacy', 'valid', 'order', 'match', 'pairE', 'pairW']) assert.ok(ui['q_' + id], 'q_' + id);
  for (const id of ['stand', 'meet', 'whose', 'match', 'order', 'idea']) assert.ok(ui['s_' + id] && ui['sd_' + id], id);
  for (const id of ['stories', 'time', 'who', 'schools', 'ideas', 'pairs', 'logic']) assert.ok(ui['tab_' + id], id);
  for (const id of ['life', 'legend', 'parable']) assert.ok(ui['kind_' + id], id);
  for (const id of ['daily', 'sprint', 'labs', 'time']) assert.ok(ui['k_' + id] && ui['pk_' + id], id);
  const bad = [...code.matchAll(/\['([a-zA-Z0-9]+)', \(\) =>/g)].map(m => m[1]); assert.ok(bad.length >= 15); for (const b of bad) assert.ok(ui['b_' + b] && ui['bd_' + b], 'badge ' + b);
});
test('build: one page with every source file, content before the engine', () => {
  const { ORDER } = require('../scripts/build.js'), files = fs.readdirSync(path.join(__dirname, '..', 'src')).filter(f => f.endsWith('.js')).map(f => f.replace('.js', '')).sort();
  assert.deepStrictEqual(ORDER.slice().sort(), files); assert.ok(ORDER.indexOf('stories-east') < ORDER.indexOf('core') && ORDER.indexOf('ideas') < ORDER.indexOf('core') && ORDER.indexOf('labs') < ORDER.indexOf('core') && ORDER.indexOf('app') === ORDER.length - 1);
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'); assert.ok(html.startsWith('<!doctype html>')); assert.ok(!/src="http|href="http/.test(html), 'the page must not load anything from the network');
});

/* ---------- second edition: the night-sky atlas ---------- */
test('signs: every thinker has their own sign, named in both languages', () => {
  for (const t of P.T) { const s = V.SIGN[t.id]; assert.ok(s && s[0].length > 20 && s[1] && s[2], t.id); assert.ok(!/undefined|NaN/.test(s[0]), t.id); assert.ok(V.seal(t, 0).includes(s[0]), t.id); assert.strictEqual(V.signName(t, 1), s[2]); }
  assert.strictEqual(Object.keys(V.SIGN).length, 57);
  for (const l of [1, 2]) assert.strictEqual(new Set(Object.values(V.SIGN).map(s => s[l])).size, 57, 'sign names repeat');
  assert.strictEqual(new Set(Object.values(V.SIGN).map(s => s[0])).size, 57, 'two thinkers share a drawing');
});
test('star map: every star has a place, time runs left to right, no two stars collide', () => {
  for (const o of [undefined, { ROW: 40, GAP: 52, pad: 10, off: 20, top: 8 }]) { const K = V.sky(P.T, o), ids = Object.keys(K.pos); assert.strictEqual(ids.length, 57);
    for (const t of P.T) { const p = K.pos[t.id]; assert.ok(p.x > 0 && p.x < K.W && p.y > 0 && p.y < K.axis, t.id); const b = K.bands.find(q => q.k === t.trad); assert.ok(p.y > b.y && p.y < b.y + b.h, `${t.id} outside its band`); }
    for (const a of P.T) for (const b of P.T) if (a.id < b.id) { const p = K.pos[a.id], q = K.pos[b.id]; assert.ok(Math.abs(p.x - q.x) >= (o ? 50 : 70) || Math.abs(p.y - q.y) >= (o ? 38 : 70), `${a.id} on top of ${b.id}`); if (a.trad === b.trad && p.r === q.r) assert.strictEqual(a.y[0] < b.y[0], p.x < q.x); }
    assert.deepStrictEqual(K.bands.map(b => b.k), V.BANDS); assert.deepStrictEqual([...new Set(P.T.map(t => t.trad))].sort(), V.BANDS.slice().sort()); }
});
test('star levels: unseen, met, known after three right answers', () => {
  assert.strictEqual(P.level('kant', {}, {}), 0); assert.strictEqual(P.level('kant', { kant: 1 }, {}), 1); assert.strictEqual(P.level('kant', { kant: 1 }, { kant: 2 }), 1); assert.strictEqual(P.level('kant', {}, { kant: 3 }), 2);
});
test('debates: two real opponents, two claims each, never two near thinkers', () => {
  const D = P.DUELS(); assert.ok(D.length >= 30);
  for (const [x, y] of D) { assert.ok(P.t(x) && P.t(y) && x !== y); assert.ok(!P.near(P.t(x), P.t(y)), `${x} and ${y} are too close for a fair debate`); assert.ok(P.t(x).vs.includes(y) || P.t(y).vs.includes(x)); }
  for (const s of SEEDS.slice(0, 60)) { const r = P.round('duel', s, 5); assert.strictEqual(r.length, 5); assert.strictEqual(new Set(r.map(q => [q.x, q.y].sort().join())).size, 5);
    for (const q of r) { assert.strictEqual(q.lines.length, 4); assert.strictEqual(q.lines.filter(([id]) => id === q.x).length, 2); assert.strictEqual(q.lines.filter(([id]) => id === q.y).length, 2); assert.strictEqual(new Set(q.lines.map(String)).size, 4); for (const [id, ci] of q.lines) assert.ok(P.t(id).claims[ci]); } }
});
test('review deck: a stored question comes back with the same right answer', () => {
  for (const k of ['whose', 'idea', 'whoidea', 'school', 'trad', 'first', 'pair', 'fallacy', 'valid']) for (const s of SEEDS.slice(0, 40)) { const q = P.round(k, s, 1)[0], back = P.reshuffle({ ...q, r: 0 }, s + 5);
    assert.strictEqual(back.opts[back.a], q.opts[q.a], k); assert.deepStrictEqual(back.opts.slice().sort(), q.opts.slice().sort()); assert.strictEqual(back.r, undefined); if (k === 'valid') assert.deepStrictEqual(back.opts, q.opts); }
});
test('ask the sages: six problems, four different thinkers each, both languages', () => {
  assert.strictEqual(P.ASK.length, 6); assert.strictEqual(new Set(P.ASK.map(a => a.id)).size, 6);
  for (const a of P.ASK) { assert.strictEqual(a.opts.length, 4, a.id); assert.strictEqual(new Set(a.opts.map(o => o.by)).size, 4, a.id);
    for (const p of [a.t, a.set, ...a.opts.flatMap(o => [o.l, o.y])]) { assert.ok(Array.isArray(p) && p[0] && p[1], a.id); assert.ok(/[\u4e00-\u9fff]/.test(p[1]) && !/[\u4e00-\u9fff]/.test(p[0]), a.id); }
    for (const o of a.opts) { assert.ok(P.t(o.by), `${a.id}: ${o.by}`); for (const l of [0, 1]) assert.ok(!o.l[l].includes(V.short(P.t(o.by), l)), `${a.id}: the advice gives away ${o.by}`); } }
});
test('look: its own palette, two themes, no leftovers from the other games', () => {
  const css = src('style.css'), root = css.slice(css.indexOf(':root {'), css.indexOf('}', css.indexOf(':root {')));
  assert.ok(root.includes('--bg: #F6EFDD'), 'paper is the default look'); assert.ok(css.includes("[data-theme='dark']") && !css.includes("[data-theme='light']") && css.includes('--gold'));
  for (const old of ['#D8271C', '#F2C12E', 'box-shadow: 4px 4px 0', 'box-shadow: 6px 6px 0']) assert.ok(!css.includes(old), `old poster style left: ${old}`);
  for (const k of ['night', 'paper', 'skyTitle', 'k_duel', 'k_review', 'askTitle', 'b_skyAll', 'bd_skyAll']) assert.ok(TEXT.ui[k] && TEXT.ui[k][0] && TEXT.ui[k][1], k);
});

/* ---------- third edition: the storybook ---------- */
const SK = require('../scripts/check-stories.js');
test('stories: every file passes the story checker, two stories for every thinker', () => {
  SK.check.errs.length = 0; for (const f of Object.keys(SK.FILES)) SK.check.stories(f, require(`../src/${f}.js`)); assert.deepStrictEqual(SK.check.errs, []);
  assert.strictEqual(P.STORIES.length, 114); assert.strictEqual(new Set(P.STORIES.map(s => s.id)).size, 114);
  for (const t of P.T) { const mine = P.storiesOf(t.id); assert.strictEqual(mine.length, 2, t.id); assert.notStrictEqual(mine[0].idea, mine[1].idea, t.id + ' two different ideas'); for (const s of mine) assert.ok(t.ideas[s.idea], s.id); }
  for (let i = 1; i < P.STORIES.length; i++) assert.ok(P.t(P.STORIES[i - 1].by).y[0] <= P.t(P.STORIES[i].by).y[0], 'the book runs in order of birth');
});
test('stories: the teaser never gives the thinker away, no quotation from the recent dead', () => {
  for (const s of P.STORIES) { const t = P.t(s.by), names = [t.n[0], t.n[1], ...t.n[0].replace(/\(.*?\)/g, ' ').split(/\s+/).filter(w => w.length > 3 && /^[A-Z]/.test(w))];
    for (const n of names) { assert.ok(!s.hook[0].includes(n), `${s.id} hook names ${n}`); assert.ok(!s.hook[1].includes(t.n[1]), `${s.id} hook names the thinker`); }
    if (t.y[1] == null || t.y[1] > 1900) for (const p of [...s.s, s.hook]) assert.ok(!/["“”「」『』]/.test(p[0] + p[1]), `${s.id} quotes someone who died after 1900`); }
});
test('stories: a story page is the story and the thinker\'s philosophy with their own words, and nothing else', () => {
  const app = src('app.js');
  for (const s of P.STORIES) { assert.ok(s.s.length >= 6 && s.s.length <= 9, s.id + ' paragraphs'); assert.ok(!('so' in s) && !('take' in s), s.id + ' has no "so" and no "take"'); }
  assert.ok(/function storyHTML[\s\S]{0,700}class="sttext"[\s\S]{0,200}\$\{o\.inline \? '' : o\.later \? `<p class="stblater">[^`]*` : philHTML\(x\)\}/.test(app), 'story, then the philosophy, or on an earlier story the line that says where it comes');
  assert.ok(/function philHTML\(x\)[^\n]*x\.one[^\n]*x\.ideas\.map[^\n]*refHTML\(i\)/.test(app), 'the philosophy comes from the thinker record, each idea with its reference');
  assert.ok(!/guess|grewOut|theIdea|stso|sttake|takeHTML/.test(app + src('drills.js') + src('play.js') + src('core.js') + src('style.css')), 'no guess quiz, no explanation boxes and no takeaways around a story');
  for (const k of ['philOf', 'trFrom', 'stbOf', 'stbWhere', 'stbWhen', 'stbLater']) assert.ok(TEXT.ui[k] && TEXT.ui[k][0] && TEXT.ui[k][1], 'label ' + k);
  for (const k of ['grewOut', 'theIdea', 'guessAsk', 'guessSkip', 'takeaways']) assert.ok(!TEXT.ui[k], 'old label ' + k);
});
test('names: the original name stands beside the translated one', () => {
  const zh = id => V.origName(P.t(id), 1), en = id => V.origName(P.t(id), 0);
  assert.strictEqual(zh('socrates'), 'Socrates'); assert.strictEqual(zh('kant'), 'Immanuel Kant'); assert.strictEqual(zh('laozi'), ''); assert.strictEqual(zh('dogen'), '');
  assert.strictEqual(en('laozi'), P.t('laozi').n[1]); assert.strictEqual(en('socrates'), ''); assert.strictEqual(en('buddha'), '');
  for (const t of P.T) { assert.ok(/[A-Za-z]/.test(t.n[0]) && /[\u4e00-\u9fff]/.test(t.n[1]), t.id); if (t.trad === 'china') assert.ok(en(t.id), t.id); else if (t.trad !== 'japan') assert.ok(zh(t.id), t.id); }
  assert.ok(V.origText(P.t('socrates'), 1) === '（Socrates）' && V.origText(P.t('laozi'), 0) === ` (${P.t('laozi').n[1]})` && V.orig(P.t('laozi'), 1) === '');
});
test('stories: Whose story? is fair', () => {
  for (const seed of SEEDS.slice(0, 200)) { const q = P.Q.story(P.rng(seed)), t = P.t(q.t), st = P.story(q.s);
    assert.strictEqual(st.by, q.t); assert.strictEqual(new Set(q.opts).size, 4); assert.strictEqual(q.opts[q.a], q.t); for (const o of q.opts) if (o !== q.t) assert.ok(!P.near(t, P.t(o)), `${q.t} / ${o}`); }
  const r = P.round('story', 5, 8); assert.strictEqual(r.length, 8); assert.strictEqual(new Set(r.map(q => q.s)).size, 8);
  const pool = ['socrates', 'confucius', 'kant', 'mill', 'zhuangzi']; for (const q of P.round('story', 9, 5, pool)) assert.ok(pool.includes(q.t));
});
test('stories: next unread, story of the day, and both looks draw', () => {
  assert.strictEqual(P.nextStory({}).id, P.STORIES[0].id); assert.strictEqual(P.nextStory({ [P.STORIES[0].id]: 1 }).id, P.STORIES[1].id); assert.strictEqual(P.nextStory(Object.fromEntries(P.STORIES.map(s => [s.id, 1]))), null);
  const days = new Set(); for (let d = 1; d <= 28; d++) { const s = P.storyOfDay(20270100 + d); assert.ok(s && P.story(s.id)); days.add(s.id); } assert.ok(days.size >= 20, 'a different story most days');
  for (const th of ['paper', 'night']) { V.theme(th); for (const l of LB.LIST) { const svg = V.scene(l.id, {}, 0); assert.ok(svg && !/undefined|NaN/.test(svg), `${th} ${l.id}`); } assert.ok(!/undefined|NaN/.test(V.seal(P.T[0], 0))); } V.theme('paper');
  const app = src('app.js'); assert.ok(app.includes("M.theme !== 'dark'") && app.includes("V.theme(M.theme === 'dark' ? 'night' : 'paper')"), 'paper unless night was chosen');
});

/* ---------- moving between screens ---------- */
test('moving: one click does one thing, and every deeper screen has a marked way back', () => {
  const app = src('app.js'), code = [app, src('drills.js'), src('play.js')].join('\n');
  /* one listener in app.js opens stories and cards from data-st, data-t, data-i and data-s. Nothing else may put its own click on those names. */
  assert.ok(/closest\('\[data-t\],\[data-i\],\[data-s\],\[data-st\]'\)/.test(app), 'the one listener');
  const second = code.match(/\$\$?\('[^']*\[data-(st|t|i|s)[\]=][^']*'[^;]*?\.(onclick|addEventListener)/g);
  assert.strictEqual(second, null, 'a second click handler on a card-opening name: ' + second);
  /* an answer button is never named like a story */
  assert.ok(!/data-st="\$\{i\}"/.test(code), 'an answer button must not be named like a story');
  /* a click whose control was replaced, or whose id is not real, is left alone */
  assert.ok(app.includes('!b.isConnected') && app.includes('if (P.story(d.st)) go('), 'the listener checks before it acts');
  /* the way back: marked on the story, the puzzle, ask the sages, a question's steps, a round, the sprint and the result page */
  for (const [f, n] of [['app.js', 5], ['play.js', 2], ['drills.js', 1]]) assert.ok((src(f).match(/data-back/g) || []).length >= n, f + ' marks its ways back');
  assert.ok(!/onclick = \(\) => (c\.)?go\('(labs|gym)'\)/.test(src('drills.js')) && !/#(lbk|abk)'\)\.onclick = \(\) => c\.go\(/.test(src('play.js')) && !/#(stall|jb)'\)\.onclick = \(\) => go\(/.test(app), 'a way back returns to the place it came from, not to a fixed screen');
  for (const k of ['back', 'backHome', 'backGym', 'backLib', 'backMe', 'backJourney', 'allLabs', 'allJourneys', 'allStoriesShort']) assert.ok(TEXT.ui[k] && TEXT.ui[k][0] && TEXT.ui[k][1], 'label ' + k);
  /* the browser's own Back follows the same trail: every refresh and every card keeps the browser's history in step,
     a Back press is handled by stepping back on the screen, and each history call is guarded */
  assert.ok(/function refresh\(\) \{ if \(ROOT\.includes\(view\)\) trail\.length = 0; hsync\(\);/.test(app), 'refresh keeps the history in step');
  assert.ok((app.match(/hsync\(\)/g) || []).length >= 7, 'cards and settings keep the history in step');
  assert.ok(/addEventListener\('popstate'/.test(app) && /function hstep\(\)[\s\S]{0,400}\$\('\[data-back\]'\)/.test(app), 'a Back press uses the way back on the screen');
  assert.ok(/try \{ while \(p < want\) \{ history\.pushState\(\{ ta: p \+ 1 \}, ''\); if \(hpos\(\) !== p \+ 1\) break;/.test(app), 'history calls are guarded and checked');
  assert.ok(!/pushState\([^)]*,\s*''\s*,/.test(app), 'the address never changes');
  /* the walk that presses every control exists and can be read */
  new Function(fs.readFileSync(path.join(__dirname, '..', 'scripts', 'walk.browser.js'), 'utf8'));
});

/* ---------- the star map as a chart of lives: frozen ruler, dynasties, a line for every life ---------- */
test('periods: every tradition has its dynasties or ages in order, named in both languages', () => {
  assert.deepStrictEqual(Object.keys(P.PERIODS).sort(), V.BANDS.slice().sort());
  for (const k of V.BANDS) { const rows = P.PERIODS[k]; assert.ok(rows.length >= 4, k); assert.strictEqual(new Set(rows.map(q => q[0])).size, rows.length, k + ' keys repeat');
    rows.forEach((q, i) => { const end = q[2] == null ? P.NOW : q[2]; assert.ok(Number.isInteger(q[1]) && q[1] < end, `${k} ${q[0]} years`); if (q[2] == null) assert.strictEqual(i, rows.length - 1, `${k} ${q[0]}: only the last period is still going`);
      for (const n of [q[3], q[4]]) { assert.ok(n && n[0] && n[1] && /[A-Za-z]/.test(n[0]) && /[\u4e00-\u9fff]/.test(n[1]), `${k} ${q[0]} names`); assert.ok(!/[\u2013\u2014]/.test(n[0]), `${k} ${q[0]}: dash in the English name`); }
      assert.ok(q[4][0].length <= q[3][0].length && q[4][1].length <= q[3][1].length, `${k} ${q[0]}: the short name is longer`);
      /* neighbours meet: a few overlap or leave a gap of some years by convention, never more than ten */
      if (i) { const p = rows[i - 1]; assert.ok(q[1] > p[1], `${k} ${q[0]} out of order`); assert.ok(Math.abs(q[1] - p[2]) <= 10, `${k} ${p[0]} and ${q[0]} do not meet`); } }); }
  assert.strictEqual(P.span(-551, -479, 0), '551–479 BCE'); assert.strictEqual(P.span(-770, -476, 1), '前770—前476'); assert.strictEqual(P.span(-202, 220, 0), '202 BCE–220 CE'); assert.strictEqual(P.span(1949, null, 0), 'since 1949'); assert.strictEqual(P.span(1949, null, 1), '1949年至今'); assert.strictEqual(P.span(-600, -322, 1, 1), '约前600—前322');
});
test('periods: every thinker lived in at least one, and the well-known cases read right', () => {
  for (const t of P.T) { const v = P.lived(t, 2026), d = t.y[1] == null ? 2026 : t.y[1]; assert.ok(v.main.length >= 1 && v.all.length >= v.main.length, t.id);
    for (const q of v.all) { assert.ok(P.PERIODS[t.trad].includes(q), t.id); assert.ok(q[1] < d && (q[2] == null ? 2026 : q[2]) > t.y[0], `${t.id} never saw ${q[0]}`); }
    for (const q of v.main) assert.ok(v.all.includes(q), t.id);
    for (const l of [0, 1]) for (const full of [false, true]) { const s = P.livedText(t, l, 2026, full); assert.ok(s && s.length >= 1 && !/undefined|null/.test(s), `${t.id} ${l}`); } }
  const zh = id => P.livedText(P.t(id), 1, 2026), en = id => P.livedText(P.t(id), 0, 2026);
  assert.deepStrictEqual(['confucius', 'mencius', 'huineng', 'zhuxi', 'wangyangming', 'hushi', 'dogen', 'avicenna', 'kant', 'socrates'].map(zh), ['春秋', '战国', '唐', '南宋', '明', '民国', '镰仓', '阿拔斯王朝', '启蒙时代', '古典时期']);
  assert.deepStrictEqual(['confucius', 'zhuxi', 'kant', 'marcus', 'nishida'].map(en), ['Spring and Autumn', 'Southern Song', 'Enlightenment', 'Roman Empire', 'Meiji to Shōwa']);
  assert.strictEqual(P.livedText(P.t('kant'), 1, 2026, true), '启蒙时代'); assert.strictEqual(P.livedText(P.t('confucius'), 0, 2026, true), 'Spring and Autumn period'); assert.strictEqual(zh('fengyoulan'), '民国至当代');
});
test('chart of lives: every life has a place in its own band, no two lives in a row overlap, time runs left to right', () => {
  for (const l of [0, 1]) for (const GUT of [104, 62]) { const K = V.lives(P.T, { l, GUT, now: 2026 }); assert.strictEqual(Object.keys(K.pos).length, 57); assert.deepStrictEqual(K.bands.map(b => b.k), V.BANDS);
    /* the ruler: one pixel is never two years' worth of going backwards, and a place on it reads back as its year */
    for (let y = K.Y0 + 1; y <= K.Y1; y++) assert.ok(K.x(y) > K.x(y - 1), 'time runs left to right at ' + y); for (const y of [-551, -27, 1, 618, 1200, 1724, 1949, 2026]) assert.ok(Math.abs(K.year(K.x(y)) - y) < 1e-6, 'year ' + y);
    assert.ok(K.x(K.Y0) > GUT + 20 && K.x(K.Y1) < K.W, 'the ruler fits between the frozen names and the right edge'); assert.ok(K.Y1 > 2026 && K.Y0 < Math.min(...P.T.map(t => t.y[0])));
    for (const t of P.T) { const p = K.pos[t.id], b = K.bands.find(q => q.k === t.trad), d = t.y[1] == null ? 2026 : t.y[1]; assert.strictEqual(p.b, t.trad);
      assert.ok(Math.abs(p.x - K.x(t.y[0])) < 1e-6 && Math.abs(p.x1 - K.x(d)) < 1e-6 && p.len > 0, `${t.id}: the line runs from birth to death`); assert.ok(p.w >= p.len && p.w >= p.lw && p.x + p.w < K.W, `${t.id} footprint`);
      assert.ok(p.y >= b.y + K.RIB && p.y + K.ROW <= b.y + b.h + 6, `${t.id} outside its band`); assert.strictEqual(p.text.length, 3); for (const s of p.text) assert.ok(s && !/undefined|null|NaN/.test(s), t.id); assert.strictEqual(p.text[2], P.livedText(t, l, 2026)); }
    for (const a of P.T) for (const b of P.T) if (a.id < b.id && a.trad === b.trad) { const p = K.pos[a.id], q = K.pos[b.id]; if (p.r === q.r) assert.ok(p.x + p.w + 8 <= q.x || q.x + q.w + 8 <= p.x, `${a.id} on top of ${b.id}`); }
    let top = K.RUL; for (const b of K.bands) { assert.strictEqual(b.y, top); top += b.h; assert.ok(b.rows >= 1 && b.h >= K.RIB + K.ROW); } assert.strictEqual(K.H, top); }
});
test('chart of lives: the ticks of the ruler ascend, and each ribbon holds its periods side by side', () => {
  for (const l of [0, 1]) { const K = V.lives(P.T, { l, now: 2026 }), big = K.ticks.filter(k => k.big);
    for (let i = 1; i < K.ticks.length; i++) { assert.ok(K.ticks[i].x > K.ticks[i - 1].x && K.ticks[i].y > K.ticks[i - 1].y, 'ticks ascend'); } for (let i = 1; i < big.length; i++) assert.ok(big[i].x - big[i - 1].x >= 58, `labels ${big[i - 1].y} and ${big[i].y} too close`);
    assert.ok(big.length >= 30 && K.ticks.length > big.length * 2); assert.ok(!K.ticks.some(k => k.y === 0), 'there is no year 0'); const turn = K.ticks.filter(k => k.turn); assert.ok(turn.length === 1 && turn[0].y === 1 && turn[0].big, 'the year 1 is marked as the turn from BCE to CE');
    assert.strictEqual(K.ticks.filter(k => k.edge).length, K.scale.length - 1, 'a mark wherever the pace of the ruler changes');
    const ids = new Set();
    for (const b of K.bands) { assert.ok(b.segs.length >= 4, b.k); b.segs.forEach((s, i) => { assert.ok(!ids.has(s.id)); ids.add(s.id); assert.ok(s.w > 0 && s.x >= K.x(K.Y0) - 1e-6 && s.x + s.w <= K.x(2026) + 1e-6, s.id); assert.strictEqual(s.alt, i % 2); assert.ok(s.yrs && P.PERIODS[b.k].includes(s.q)); if (i) { const p = b.segs[i - 1]; assert.ok(s.x >= p.x + p.w - 1e-6, `${p.id} runs into ${s.id}`); } if (s.name) assert.ok([s.q[3][l], s.q[4][l]].includes(s.name)); if (s.showYrs) assert.ok(s.name); });
      /* every period a thinker mostly lived in is drawn, so the life can be seen sitting inside it */
      for (const t of P.T.filter(q => q.trad === b.k)) for (const q of P.lived(t, 2026).main) { const s = b.segs.find(g => g.q === q); assert.ok(s, `${t.id}: ${q[0]} is not drawn`); assert.ok(s.x < K.pos[t.id].x1 && s.x + s.w > K.pos[t.id].x - 4, `${t.id} is drawn outside ${q[0]}`); } }
    /* the periods people look for can be read on the ribbon in both languages */
    for (const id of ['china:chunqiu', 'china:zhanguo', 'china:tang', 'china:nansong', 'china:ming', 'china:minguo', 'japan:kamakura', 'islam:abbasid', 'greek:classical', 'europe:enlight', 'europe:coldwar']) assert.ok(K.bands.some(b => b.segs.some(s => s.id === id && s.name)), id + ' has no name on its ribbon'); }
});
test('chart of lives: the page freezes the ruler, the names and the ribbons, and shows the period on the card', () => {
  const css = src('style.css'), play = src('play.js'), rule = sel => { const m = css.match(new RegExp('(?:^|[}\\n] ?)' + sel.replace(/[.]/g, '\\.') + ' \\{([^}]*)\\}')); assert.ok(m, 'no style for ' + sel); return m[1]; };
  assert.ok(/overflow: auto/.test(rule('.skywrap')), 'one scroll box');
  assert.ok(/position: sticky; top: 0/.test(rule('.skrul')), 'the ruler of years is frozen on top'); assert.ok(/position: sticky; left: 0/.test(rule('.skrul .skcorner')));
  assert.ok(/position: sticky; left: 0/.test(rule('.skgutw')), 'the tradition names are frozen on the left'); assert.ok(/position: sticky; top: var\(--rul\)/.test(rule('.skgut b')) && /position: sticky; top: var\(--rul\)/.test(rule('.skrib')), 'names and ribbons stop under the ruler');
  assert.ok(/position: sticky; left: 0; bottom: 0/.test(rule('.skstat')), 'the reading line is frozen at the bottom'); assert.ok(/position: sticky; left:/.test(rule('.skseg span')), 'a period name slides to stay in view');
  /* nothing between a frozen part and the scroll box may clip, or the part comes loose */
  for (const sel of ['.sky', '.skband', '.skgut', '.skrib']) assert.ok(!/overflow/.test(rule(sel)), sel + ' must not set overflow'); assert.ok(/overflow: clip/.test(rule('.skseg')), 'a period clips its name without becoming a scroll box');
  assert.ok(/scroll-margin:/.test(rule('.star')), 'a life brought into view is not left under the frozen parts');
  assert.ok(play.includes('V.lives(P.T') && /class="skseg a\$\{s\.alt\}" data-per=/.test(play) && /<button class="skseg/.test(play), 'periods are real buttons'); assert.ok(/<button class="star [^`]*data-t="\$\{th\.id\}"/.test(play), 'a life opens its card through the one listener');
  assert.ok(src('app.js').includes('P.livedText(x, M.lang, undefined, true)'), 'the thinker card names the period');
  for (const k of ['skyYear', 'skyToday', 'skyHint', 'skyLived', 'skyElse', 'skyAlive', 'skyNone', 'skyClear', 'keyLife', 'keyApprox', 'keyPer', 'timeLead', 'timeNote']) assert.ok(TEXT.ui[k] && TEXT.ui[k][0] && TEXT.ui[k][1], 'label ' + k);
});
test('chart of lives: its styles keep to themselves', () => {
  /* The chart once named its grid lines and periods like the glossary text and the settings switch, and its styles bent both.
     Every rule in its block must start from a name of its own, and no other screen may use one of those names. */
  const css = src('style.css'), a = css.indexOf('/* the star map as a chart of lives.'), b = css.indexOf('.whogrid {'); assert.ok(a > 0 && b > a, 'the block of the chart');
  const block = css.slice(a, b).replace(/\/\*[\s\S]*?\*\//g, ''), mine = new Set();
  for (const m of block.matchAll(/(?:^|\})\s*([^{}]+)\{/g)) for (const sel of m[1].split(',')) { const s = sel.trim().replace(/^\[data-theme='dark'\] |^:lang\(zh\) /, ''); assert.ok(/^\.(sk[a-z]+|star)(?![\w-])/.test(s), 'a chart style that could reach another screen: ' + sel.trim()); for (const c of s.match(/\.[a-z][\w-]*/g)) if (/^\.sk/.test(c)) mine.add(c.slice(1)); }
  assert.ok(mine.size >= 15 && mine.has('skseg') && mine.has('skgl'));
  const rest = css.slice(0, a) + css.slice(b); for (const c of mine) if (!['sky', 'skywrap', 'skykey', 'skstat', 'skgut', 'skrul', 'skcorner'].includes(c)) assert.ok(!new RegExp('\\.' + c + '(?![\\w-])').test(rest), `.${c} is styled outside the chart too`);
  const play = src('play.js'), i = play.indexOf('/* the star map, drawn as a chart of lives'), j = play.indexOf('/* the whole sky at a glance'); assert.ok(i > 0 && j > i);
  const other = [src('app.js'), src('drills.js'), play.slice(0, i), play.slice(j)].join('\n'), used = new Set(); for (const m of other.matchAll(/class="([^"]*)"/g)) for (const c of m[1].split(/[\s${}?:'`]+/)) if (c) used.add(c);
  for (const c of ['gl', 'seg', 'big', 'sm', 'on', 'lk', 'chip', 'opt', 'row', 'btn']) assert.ok(used.has(c), 'the other screens use ' + c);
  for (const c of mine) if (!['sky', 'skywrap', 'skykey'].includes(c)) assert.ok(!used.has(c), `another screen uses the chart's name ${c}`);
  /* the two names that were bent keep their own rules */
  assert.ok(/\.seg \{ display: flex; border: 1px solid var\(--line\); \}/.test(rest), 'the settings switch'); assert.ok(!/(^|[\s}])\.gl \{/.test(css), 'glossary text is left unstyled');
});

/* ---------- from one story to the next ---------- */
test('storybook: next and previous follow the list the story was opened from', () => {
  const S = P.STORIES, ids = l => l.map(x => x.id).join();
  /* every story, in the order the home page starts in */
  assert.strictEqual(ids(P.storyList()), ids(S)); assert.strictEqual(ids(P.storyList('nowhere')), ids(S)); assert.strictEqual(P.nextStory({}).id, S[0].id);
  const walk = (first, trad) => { const out = []; for (let n = P.storyNav(first, trad, {}); n; n = n.next ? P.storyNav(n.next.id, trad, {}) : null) { const id = out.length ? out[out.length - 1].next.id : first; out.push({ id, ...n }); assert.ok(out.length <= S.length); } return out; };
  const whole = walk(S[0].id, ''); assert.strictEqual(whole.map(x => x.id).join(), ids(S)); assert.strictEqual(whole[0].prev, null); assert.strictEqual(whole[whole.length - 1].next, null);
  whole.forEach((n, k) => { assert.strictEqual(n.at, k); assert.strictEqual(n.n, S.length); assert.strictEqual(n.trad, ''); if (k) assert.strictEqual(n.prev.id, S[k - 1].id); });
  /* one tradition: the same order, never leaving it; together the traditions hold every story once */
  let sum = 0; for (const trad of Object.keys(P.TRADS)) { const list = P.storyList(trad); sum += list.length; assert.ok(list.length >= 2, trad); assert.ok(list.every(x => P.t(x.by).trad === trad));
    assert.strictEqual(ids(list), ids(S.filter(x => P.t(x.by).trad === trad))); const w = walk(list[0].id, trad); assert.strictEqual(w.map(x => x.id).join(), ids(list)); assert.ok(w.every(n => n.trad === trad && n.n === list.length)); }
  assert.strictEqual(sum, S.length);
  /* a story that is not in the list named falls back on every story; an unknown story has no place */
  const greek = P.storyList('greek')[0], n0 = P.storyNav(greek.id, 'china', {}); assert.strictEqual(n0.trad, ''); assert.strictEqual(n0.n, S.length); assert.strictEqual(P.storyNav('no-such-story', '', {}), null);
  /* the end of a list: a story not read yet, from the list first, then from anywhere; nothing once all are read */
  const china = P.storyList('china'), endC = china[china.length - 1].id, all = Object.fromEntries(S.map(x => [x.id, 1])), readC = Object.fromEntries(china.map(x => [x.id, 1]));
  assert.strictEqual(P.storyNav(endC, 'china', {}).unread.id, china[0].id); assert.strictEqual(P.storyNav(endC, 'china', { [china[0].id]: 1 }).unread.id, china[1].id);
  const out = P.storyNav(endC, 'china', readC).unread; assert.ok(out && P.t(out.by).trad !== 'china' && out.id === S.find(x => !readC[x.id]).id);
  assert.strictEqual(P.storyNav(endC, 'china', all).unread, null); assert.strictEqual(P.storyNav(S[S.length - 1].id, '', all).unread, null); assert.strictEqual(P.storyNav(S[S.length - 1].id, '', {}).unread.id, S[0].id);
  assert.strictEqual(P.storyNav(S[3].id, '', {}).unread, null, 'only the last story looks for an unread one'); assert.notStrictEqual(P.storyNav(endC, 'china', { [endC]: 0 }).unread.id, endC);
});
test('story page: the way on is drawn, keeps its own names, and nothing else writes over it', () => {
  const app = src('app.js'), css = src('style.css'), a = app.indexOf('SCREENS.story = '), b = app.indexOf('function play(k)'); assert.ok(a > 0 && b > a); const page = app.slice(a, b);
  /* the page's bottom line and top bar are found by their place, never as "the first footer" or "the first header":
     the story's own footer comes first on its page, and its buttons were once wiped out that way */
  for (const f of ['app.js', 'play.js', 'drills.js', 'labs.js', 'ask.js']) assert.ok(!/\$\(\s*['"`](footer|header|nav|main p|article)['"`]/.test(src(f)), f + ' looks up a bare footer or header');
  assert.ok(app.includes("$('#app > footer').innerHTML") && app.includes("$('#app > header').innerHTML"));
  assert.ok(/<footer class="pgfoot"><div class="stn" role="navigation"/.test(page) && /<button class="stnnext" data-st="\$\{to\.id\}">/.test(page) && /<button class="stnprev" data-st="\$\{prev\.id\}">/.test(page) && /id="stnall"/.test(page) && /class="stnstep" data-st=/.test(page));
  assert.ok(/\$\('#stnall'\)\.onclick = \(\) => go\('lib', 'stories'\)/.test(page), 'once all is read the end leads to the list'); assert.ok(/P\.storyNav\(id, stScope, M\.read\)/.test(page));
  assert.ok(/esc\(L\(to\.t\)\)/.test(page) && /<small>\$\{nth\(to\)\}/.test(page) && /V\.short\(P\.t\(q\.by\), M\.lang\)/.test(page), 'the way on names the story and its thinker');
  assert.ok(/function stKey\(e\) \{ if \(view !== 'story' \|\| e\.altKey \|\| e\.ctrlKey \|\| e\.metaKey \|\| e\.shiftKey/.test(page) && app.includes('if (DR.key(e) || stKey(e)) e.preventDefault();'));
  assert.ok(app.includes("if (v === 'story' && view !== 'story' && !o.back) stScope = view === 'lib' && PL.tab === 'stories' ? PL.trad : '';"), 'the list is chosen when a story is opened, and kept while pages turn');
  /* names: everything of the way on starts with stn; no other screen uses such a name, and each one used has a style */
  const used = new Set(); for (const m of page.matchAll(/class="([^"]*)"/g)) for (const c of m[1].split(/\s+/)) if (/^stn/.test(c)) used.add(c); assert.ok(used.size >= 9 && used.has('stnnext') && used.has('stnprev'));
  const rest = [app.slice(0, a), app.slice(b), src('play.js'), src('drills.js'), src('labs.js'), src('ask.js'), src('view.js')].join('\n'); assert.ok(!/["' .]stn[a-z]*["' ]/.test(rest), 'another screen uses a name of the story page');
  const styled = new Set((css.match(/\.stn[a-z]*/g) || []).map(c => c.slice(1))); for (const c of used) assert.ok(styled.has(c), 'no style for ' + c); for (const c of styled) assert.ok(used.has(c), 'a style for a name the page does not use: ' + c);
  for (const k of ['stnPrev', 'stnPos', 'storyNoIn', 'stnEndUnread', 'stnAllRead', 'stnAgain', 'stnLabel', 'stnKeys', 'nextStory']) assert.ok(TEXT.ui[k] && TEXT.ui[k][0] && TEXT.ui[k][1], k); assert.ok(!TEXT.ui.bookEnd);
});

test('top bar: the game\'s own mark and name on every screen; the other games are reached from the end of the home page', () => {
  const app = src('app.js'), css = src('style.css'), a = app.indexOf('function header()'), b = app.indexOf('/* ---------- ', a + 10); assert.ok(a > 0 && b > a); const bar = app.slice(a, b);
  assert.ok(/let view = 'home'/.test(app), 'home is the screen the game opens on');
  const m = bar.match(/const lead = view === 'home' \? `([^`]*)` : `([^`]*)`;/); assert.ok(m, 'the top left, on home and away from it'); const [, onHome, inner] = m;
  assert.strictEqual(onHome, '<span class="logo">${mark}</span>', 'on home the mark and name are not a control'); assert.ok(/^<button class="logo" data-go="home" title="\$\{t\('homeT'\)\}" aria-label="\$\{t\('homeT'\)\}">\$\{mark\}<\/button>$/.test(inner), 'away from home they lead to the game\'s home');
  assert.ok(/const mark = `<span class="mark">[\s\S]*?<b>\$\{t\('title'\)\}<\/b>`/.test(bar) && /\$\('#app > header'\)\.innerHTML = `\$\{lead\}<nav>/.test(bar), 'mark and name, first in the bar');
  assert.ok(!/hub|\.\.\/index\.html/.test(bar), 'no link to all the games in the bar');
  /* the one link to the other games: the last thing the home page draws, with two lines and an arrow */
  const h0 = app.indexOf('SCREENS.home = '), h1 = app.indexOf('/* ---------- ', h0), homePage = app.slice(h0, h1); assert.strictEqual((app.match(/class="hub"/g) || []).length, 1); assert.strictEqual((app.match(/\.\.\/index\.html/g) || []).length, 1);
  assert.ok(/<a class="hub" href="\.\.\/index\.html\?lang=\$\{M\.lang \? 'zh' : 'en'\}" title="\$\{t\('hubT'\)\}"><span class="hubw"><b>\$\{t\('hub'\)\}<\/b><small>\$\{t\('hubSub'\)\}<\/small><\/span><i aria-hidden="true">→<\/i><\/a>`;\n/.test(homePage), 'the home page ends with More games');
  const rule = css.match(/(?:^|\n)\.hub \{([^}]*)\}/); assert.ok(rule && /min-height: (\d+)px/.test(rule[1]) && +rule[1].match(/min-height: (\d+)px/)[1] >= 48 && /display: flex/.test(rule[1]), 'a card at least 48 px tall');
  for (const r of css.match(/\.hub[^{]*\{[^}]*\}/g)) { assert.ok(!/display: none/.test(r), 'More games is never hidden'); const h = r.match(/min-height: (\d+)px/); if (h) assert.ok(+h[1] >= 48); }
  assert.ok(!/\.logo b \{ display: none/.test(css), 'the game\'s name stays beside its mark at every width');
  for (const k of ['hub', 'hubSub', 'hubT', 'homeT']) assert.ok(TEXT.ui[k] && TEXT.ui[k][0] && TEXT.ui[k][1], k); assert.deepStrictEqual(TEXT.ui.hub, ['More games', '更多游戏']); assert.deepStrictEqual(TEXT.ui.hubSub, ['All learning games', '全部学习游戏']);
});

/* ---------- a person's stories: who they were first, their philosophy once ---------- */
test('story page: the person in short comes first, the stories are numbered, and the philosophy is read once, after the last', () => {
  const app = src('app.js'), css = src('style.css'), a = app.indexOf('const aboutHTML = '), b = app.indexOf('function stKey(e)'); assert.ok(a > 0 && b > a); const page = app.slice(a, b);
  /* every person has a place, in both languages, and their stories stand side by side in the reading order */
  for (const x of P.T) { assert.ok(Array.isArray(x.home) && x.home[0].length >= 5 && x.home[0].length <= 70 && /[\u4e00-\u9fff]/.test(x.home[1]) && x.home[1].length <= 30, x.id + ' home'); assert.ok(!/[\u2014\u2013]/.test(x.home[0]), x.id + ' dash');
    const own = P.storiesOf(x.id), at = own.map(s => P.STORIES.indexOf(s)); assert.ok(own.length >= 2, x.id + ' has stories'); at.forEach((k, i) => i && assert.strictEqual(k, at[i - 1] + 1, x.id + ': the stories are neighbours'));
    assert.ok(P.livedText(x, 0, undefined, true) && P.livedText(x, 1, undefined, true) && x.life[0] && x.tag[0]); }
  assert.strictEqual(P.t('confucius').home[1], '鲁国，今山东'); assert.ok(/Kaliningrad/.test(P.t('kant').home[0])); assert.ok(!/^韩国/.test(P.t('hanfei').home[1]), 'the old state of Han is not mistaken for Korea');
  /* the person in short: place, then age and years, always shown; tag and life fold; open on the first story only */
  const about = page.split('\n')[0], order = ['<details class="stb" ${open ? \'open\' : \'\'}><summary>', "t('stbWhere')", 'esc(L(x.home))', "t('stbWhen')", 'P.livedText(x, M.lang, undefined, true)', 'P.years(x, M.lang)', '</summary><p class="stbl">', 'esc(L(x.tag))', 'esc(L(x.life))', '</p></details>`;'].map(s => about.indexOf(s));
  assert.ok(about.startsWith('const aboutHTML = (x, open) => `') && order.every((k, i) => k > 0 && (!i || k > order[i - 1])), 'place, age and years in the line that always shows; tag and life folded under it: ' + order);
  assert.ok(/\$\{aboutHTML\(x, ko === 0\)\}\n\s*\$\{storyHTML\(st, \{ later \}\)\}\n\s*<footer class="pgfoot">/.test(page), 'about the person, the story, then the way on');
  assert.ok(/const own = P\.storiesOf\(x\.id\), ko = own\.indexOf\(st\), later = own\[ko \+ 1\]/.test(page), 'the philosophy waits for the last of the person\'s stories');
  assert.ok(/<span class="kick">\$\{t\('stbOf', ko \+ 1, own\.length, /.test(page), 'the story says which of the person\'s stories it is'); assert.ok(/<small>\$\{nth\(to\)\} · /.test(page), 'and so does the way on');
  assert.ok(/stIO\.observe\(\$\('\.stphil, \.stblater', main\)\)/.test(page), 'a story is read at its end, with or without the philosophy');
  /* names: everything here starts with stb, is styled, and stays on the story page */
  const used = new Set(); for (const m of (page + app.slice(app.indexOf('function storyHTML'), app.indexOf('function nRead'))).matchAll(/class="([^"]*)"/g)) for (const c of m[1].split(/\s+/)) if (/^stb/.test(c)) used.add(c); assert.deepStrictEqual([...used].sort(), ['stb', 'stbf', 'stbk', 'stbl', 'stblater']);
  const styled = new Set((css.match(/\.stb[a-z]*/g) || []).map(c => c.slice(1))); assert.deepStrictEqual([...styled].sort(), [...used].sort());
  assert.ok(!/["' .]stb[a-z]*["' ]/.test([src('play.js'), src('drills.js'), src('labs.js'), src('ask.js'), src('view.js')].join('\n')));
  assert.ok(!TEXT.ui.storyOf, 'the old label is gone');
});
