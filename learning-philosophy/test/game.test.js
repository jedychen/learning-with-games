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
    if (t.y[1] == null || t.y[1] > 1900) for (const p of [...s.s, s.so, s.hook]) assert.ok(!/["“”「」『』]/.test(p[0] + p[1]), `${s.id} quotes someone who died after 1900`); }
});
test('stories: Whose story? is fair, and the guess has one right idea and two far ones', () => {
  for (const seed of SEEDS.slice(0, 200)) { const q = P.Q.story(P.rng(seed)), t = P.t(q.t), st = P.story(q.s);
    assert.strictEqual(st.by, q.t); assert.strictEqual(new Set(q.opts).size, 4); assert.strictEqual(q.opts[q.a], q.t); for (const o of q.opts) if (o !== q.t) assert.ok(!P.near(t, P.t(o)), `${q.t} / ${o}`); }
  for (const s of P.STORIES) { const g = P.guess(s, 7), t = P.t(s.by); assert.strictEqual(g.opts.length, 3); assert.deepStrictEqual(g.opts[g.a], [s.by, s.idea]); assert.strictEqual(new Set(g.opts.map(o => o[0])).size, 3);
    for (const [id, k] of g.opts) { assert.ok(P.t(id).ideas[k]); if (id !== s.by) assert.ok(!P.near(t, P.t(id))); } assert.deepStrictEqual(P.guess(s, 7), g); }
  const r = P.round('story', 5, 8); assert.strictEqual(r.length, 8); assert.strictEqual(new Set(r.map(q => q.s)).size, 8);
  const pool = ['socrates', 'confucius', 'kant', 'mill', 'zhuangzi']; for (const q of P.round('story', 9, 5, pool)) assert.ok(pool.includes(q.t));
});
test('stories: next unread, story of the day, and both looks draw', () => {
  assert.strictEqual(P.nextStory({}).id, P.STORIES[0].id); assert.strictEqual(P.nextStory({ [P.STORIES[0].id]: 1 }).id, P.STORIES[1].id); assert.strictEqual(P.nextStory(Object.fromEntries(P.STORIES.map(s => [s.id, 1]))), null);
  const days = new Set(); for (let d = 1; d <= 28; d++) { const s = P.storyOfDay(20270100 + d); assert.ok(s && P.story(s.id)); days.add(s.id); } assert.ok(days.size >= 20, 'a different story most days');
  for (const th of ['paper', 'night']) { V.theme(th); for (const l of LB.LIST) { const svg = V.scene(l.id, {}, 0); assert.ok(svg && !/undefined|NaN/.test(svg), `${th} ${l.id}`); } assert.ok(!/undefined|NaN/.test(V.seal(P.T[0], 0))); } V.theme('paper');
  const app = src('app.js'); assert.ok(app.includes("M.theme !== 'dark'") && app.includes("V.theme(M.theme === 'dark' ? 'night' : 'paper')"), 'paper unless night was chosen');
});
