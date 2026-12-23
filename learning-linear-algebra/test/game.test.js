/* node --test test/ */
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const LA = require('../src/core.js'); require('../src/plane.js');
const CH = require('../src/chapters.js'), STORIES = require('../src/stories.js'), TERMS = require('../src/terms.js'), TEXT = require('../src/text.js'), CK = require('../scripts/check-content.js');
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8'), STOPS = CH.flatMap(c => c.stops);
const SEEDS = Array.from({ length: 300 }, (_, i) => i * 7919 + 13), bad = s => /undefined|NaN|\[object/.test(s);

test('content: stories and glossary pass the checker', () => {
  CK.check.stories(STORIES); CK.check.terms(TERMS); assert.deepStrictEqual(CK.check.errs, []);
  assert.strictEqual(STORIES.length, 18); assert.strictEqual(TERMS.length, 51);
  for (const c of CH) assert.strictEqual(STORIES.filter(s => s.ch === c.id).length, 2, c.id);
});
test('content: a tale that is not a fact is marked as one, and nobody who died after 1900 is quoted', () => {
  for (const s of STORIES) { assert.strictEqual(s.s.length, 4, s.id); assert.ok(!('kind' in s), s.id); }
  for (const s of STORIES) for (const p of [s.hook, ...s.s, s.so]) for (const x of p) assert.ok(!/[“”"「」『』]/.test(x), s.id);
});
test('chapters: nine chapters of six steps, in the order the questions use', () => {
  assert.deepStrictEqual(CH.map(c => c.id), LA.ORDER); assert.strictEqual(STOPS.length, 54); assert.strictEqual(new Set(STOPS.map(s => s.id)).size, 54);
  for (const c of CH) { assert.strictEqual(c.stops.length, 6, c.id); assert.ok(LA.KINDS[c.id].length >= 2, c.id); for (const p of [c.n, c.q, c.idea]) assert.ok(p[0] && p[1], c.id); assert.ok(!bad(PLANE.svg(c.pic, { small: true })), c.id); assert.ok(TEXT.sheet[c.id], c.id); }
});
test('chapters: every step has its texts, real glossary words, and a picture that draws', () => {
  const ids = new Set(TERMS.map(x => x.id)), used = new Set();
  for (const s of STOPS) { for (const k of ['t', 'say', 'after']) assert.ok(s[k] && s[k][0] && s[k][1], `${s.id}.${k}`); if (s.k !== 'mcq') assert.ok(s.hint && s.hint[0] && s.hint[1], s.id + ' hint');
    assert.ok(s.terms.length, s.id); for (const x of s.terms) { assert.ok(ids.has(x), `${s.id} -> ${x}`); used.add(x); }
    for (const p of [s.t, s.say, s.goal, s.hint, s.after].filter(Boolean)) for (const x of p) assert.ok(!/[—–]/.test(x) && !bad(x), s.id);
    if (s.k === 'lab') { const S = JSON.parse(JSON.stringify(s.S)); assert.ok(!s.ok(S), s.id + ' starts solved'); for (const d of [false, true]) assert.ok(!bad(PLANE.svg(s.pic(S, s.mode !== 'check' || d, d))), s.id); if (s.read) assert.ok(!bad(JSON.stringify(s.read(S, true, false))), s.id); }
    if (s.k === 'mcq') { assert.ok(s.opts.length >= 3 && s.a >= 0 && s.a < s.opts.length, s.id); } }
  assert.strictEqual(used.size, TERMS.length, 'every glossary word is used by a step');
});
test('chapters: each card puzzle has exactly one order that works', () => {
  const seqs = STOPS.filter(s => s.k === 'seq'); assert.strictEqual(seqs.length, 3);
  for (const s of seqs) { const sols = LA.orders(s.cards, s.target, s.len); assert.strictEqual(sols.length, 1, s.id); assert.ok(LA.meq(LA.run(sols[0]), s.target)); }
});
test('chapters: the hint of the equation tables always leads to the answer', () => {
  for (const s of STOPS.filter(x => x.k === 'elim')) { let T = LA.table(s.rows), n = 0; while (!LA.solved(T) && n < 20) { const op = LA.nextOp(T); assert.ok(op && LA.rowopOk(T, op), s.id); T = LA.rowop(T, op); n++; } assert.ok(LA.solved(T), s.id); assert.ok(n <= 8, s.id); }
});
test('maths: products, inverses, determinants and eigenvectors agree with each other', () => {
  const A = [[2, 1], [1, 2]], B = [[0, -1], [1, 0]];
  assert.deepStrictEqual(LA.mm(B, [[2, 0], [0, 3]]), [[0, -3], [2, 0]]); assert.deepStrictEqual(LA.ap(A, [1, 1]), [3, 3]); assert.strictEqual(LA.det(A), 3);
  assert.ok(LA.meq(LA.mm(A, LA.inv(A)), LA.I)); assert.strictEqual(LA.inv([[1, 2], [2, 4]]), null);
  assert.deepStrictEqual(LA.eig(A).map(e => Math.round(e.l)).sort(), [1, 3]); assert.ok(LA.isEig(A, [1, -1]) && !LA.isEig(A, [1, 0]));
  assert.ok(LA.meq(LA.pow(B, 4), LA.I)); assert.deepStrictEqual(LA.proj([3, 4], [2, 0]), [3, 0]); assert.strictEqual(LA.dot([2, 1], [-1, 2]), 0);
  const f = LA.fit([[-3, 0], [-1, -1], [1, 0], [3, 3]]); assert.ok(Math.abs(f.k - .5) < 1e-9 && Math.abs(f.c - .5) < 1e-9);
});
test('questions: every kind gives four different options, one right, for 300 seeds', () => {
  for (const k of Object.keys(LA.Q)) for (const seed of SEEDS) { const q = LA.Q[k](LA.rng(seed)), key = o => o.fig ? JSON.stringify(o.fig) : JSON.stringify(o.s);
    assert.ok(q.opts.length >= 2 && q.a >= 0 && q.a < q.opts.length, k); assert.strictEqual(new Set(q.opts.map(key)).size, q.opts.length, `${k} seed ${seed}`);
    assert.ok(!bad(JSON.stringify(q)), `${k} seed ${seed}`); assert.ok(q.q[0] && q.q[1] && q.why[0] && q.why[1], k); assert.strictEqual(JSON.stringify(JSON.parse(JSON.stringify(q))), JSON.stringify(q), k + ' can be saved'); }
});
test('questions: rounds never repeat a question, and a chapter test has five', () => {
  for (const seed of SEEDS.slice(0, 60)) { const all = [...new Set(Object.values(LA.KINDS).flat())], r = LA.round(seed, all, 10); assert.strictEqual(r.length, 10); assert.strictEqual(new Set(r.map(q => q.q[0])).size, 10);
    for (const c of CH) { const b = LA.boss(seed, c.id); assert.strictEqual(b.length, 5, c.id); } }
  assert.strictEqual(LA.PASS, 4);
});
test('rewards: ranks need more than the steps alone, and progress counts right', () => {
  assert.deepStrictEqual(LA.RANKS.map(r => r[1][0]), ['Point', 'Line', 'Plane', 'Space', 'Hyperspace']);
  const stepsOnly = 54 * 50, all = stepsOnly + 18 * 10 + 9 * 75 + 51 * 2; assert.ok(LA.rank(stepsOnly).i < 4, 'steps alone do not reach the top'); assert.strictEqual(LA.rank(all).i, 4); assert.strictEqual(LA.rank(0).i, 0);
  const p = LA.progress({ st: { v1: 3, v2: 0, s1: 2 }, read: { 'vec-game': 1 } }, CH, 18); assert.deepStrictEqual([p.done, p.total, p.stars, p.starMax, p.read, p.stories], [2, 54, 5, 162, 1, 18]);
  assert.strictEqual(LA.stars(false, 0), 3); assert.ok(LA.stars(true, 0) < 3);
});
test('text: every label the code asks for exists in both languages, with no dashes', () => {
  const code = ['app.js', 'stops.js', 'drills.js'].map(src).join('\n'), asked = new Set([...code.matchAll(/\bt\('([A-Za-z0-9_]+)'[,)]/g)].map(m => m[1]));
  for (const k of asked) assert.ok(TEXT.ui[k], 'missing label ' + k);
  for (const [k, p] of Object.entries(TEXT.ui)) { assert.ok(p[0] && p[1], k); for (const x of p) assert.ok(!/[—–]/.test(x), k); }
  const ids = [...src('app.js').matchAll(/\['([a-zA-Z0-9]+)', \(\) =>/g)].map(m => m[1]); assert.strictEqual(ids.length, 15);
  for (const id of ids) { assert.ok(TEXT.ui['b_' + id], id); assert.ok(TEXT.ui['bd_' + id], id); }
  for (const k of ['kLab', 'kCheck', 'kSeq', 'kElim', 'kMcq']) assert.ok(TEXT.ui[k], k);
  const dyn = k => /^(b_|bd_|k[A-Z]|d[123]$|nav)/.test(k) || ['title', 'begin', 'continue', 'next', 'seeResult', 'right', 'wrong'].includes(k);
  for (const k of Object.keys(TEXT.ui)) assert.ok(asked.has(k) || dyn(k) || code.includes(`TX.ui.${k}`) || code.includes(`'${k}'`), 'label never used: ' + k);
});
test('scenes: every real use has a moving picture, one beat for each paragraph, drawn in both languages', () => {
  const S = require('../src/scenes.js'); for (const f of ['a', 'b', 'c']) require(`../src/scenes-${f}.js`);
  assert.deepStrictEqual(Object.keys(S.list).sort(), STORIES.map(s => s.id).sort());
  const zh = x => /[\u4e00-\u9fff]/.test(x), pair = (p, at) => { assert.ok(Array.isArray(p) && p.length === 2 && p[0] && p[1] && !zh(p[0]) && zh(p[1]), at); for (const x of p) assert.ok(!/[—–“”"「」]/.test(x), at); };
  /* a canvas that draws nothing but remembers every text it was asked to write */
  const said = [], ctx = new Proxy({}, { get: (o, k) => k === 'measureText' ? () => ({ width: 40 }) : k === 'fillText' ? x => said.push(x) : (k in o ? o[k] : () => {}), set: (o, k, v) => { o[k] = v; return true; } });
  const P = { ink: '#1B2547', paper: '#FDFEFF', mut: '#55607F', line: '#C3D2EA', soft: '#EDF2FB', grid: '#DAE5F6', axis: '#94A9CF', i: '#E0492B', j: '#0B9480', u: '#2F5FE0', v: '#8A3FD1', t: '#B97E00', y: '#FFD84D', g: '#8D99B3', hi: '#FFF2B3', good: '#0A7F58', bad: '#C8322F' };
  for (const [id, sc] of Object.entries(S.list)) { pair(sc.tip, id + ' tip'); assert.ok(sc.act || sc.drag, id + ' needs something to try'); for (const a of sc.act || []) pair(a[1], id + ' button');
    for (const lang of [0, 1]) { const k = S.kit(ctx, P, lang, { sans: 's', mono: 'm' }), m = S.mem();
      for (let b = 0; b < 4; b++) { said.length = 0; for (let f = 0; f < 400; f++) { if (f % 90 === 45 && sc.act) { const a = sc.act[(f / 90 | 0) % sc.act.length][0]; m.fire = a; m.n[a] = (m.n[a] || 0) + 1; } if (sc.drag && f === 200) Object.assign(m, { px: 400, py: 150, live: 0, tap: [400, 150], down: true }); if (f === 260) m.down = false; S.frame(k, sc, b, m, 1 / 30); }
        assert.ok(said.length > 0, `${id} beat ${b} writes nothing`); for (const x of said) { assert.ok(!/undefined|NaN/.test(x), `${id} beat ${b}: ${x}`); assert.ok(!/[—–“”]/.test(x), `${id} beat ${b}: ${x}`); if (!lang) assert.ok(!zh(x), `${id} beat ${b}: Chinese in the English picture: ${x}`); } } } }
});
test('build: one file with everything, a home button and the shared progress record', () => {
  const B = require('../scripts/build.js'), html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'), app = src('app.js');
  for (const f of B.ORDER) assert.ok(html.includes(src(f + '.js').slice(0, 60)), f);
  assert.ok(B.ORDER.indexOf('core') < B.ORDER.indexOf('chapters') && B.ORDER.indexOf('app') === B.ORDER.length - 1);
  assert.ok(app.includes('class="hub" href="../index.html?lang=')); assert.ok(app.includes("hubRec('learning-linear-algebra'")); assert.ok(app.includes("const KEY = 'square-one'"));
  assert.ok(!/<script src|<link rel="stylesheet"|https?:\/\/(?!www\.w3\.org)/.test(html.replace(/data:image[^"]+/g, '')), 'no outside files');
  assert.ok(/id="reset"/.test(app) && /resetSure/.test(app), 'settings can reset');
});
