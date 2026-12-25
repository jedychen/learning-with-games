/* A lesson comes before its test. Every test, case, quick-call topic and puzzle tool has a lesson; every lesson has all its
   parts in both languages; and for every lesson the real data holds an example where the idea worked and one where it failed. */
const test = require('node:test'), assert = require('node:assert'), fs = require('fs');
const T = require('../src/engine.js'); globalThis.TP = T;
const Q = require('../src/quest.js'), C = require('../src/story.js'), X = require('../src/text.js'), P = require('../src/atlas.js').P, FX = require('../src/factors.js'), TD = require('../src/terms.js').D;
const H = require('../src/teach.js'), LS = require('../src/lessons.js'), LIST = LS.LIST;
const S = JSON.parse(fs.readFileSync(__dirname + '/../data/market.json')).stocks, A = require('../data/analysis.json'), F = JSON.parse(fs.readFileSync(__dirname + '/../data/factors.json'));
const months = F.months.map(FX.unpack), env = { S, keys: Object.keys(S), clean: (k, a, b) => !A.bad[k].some(i => i >= a && i <= b), occ: A.occ, P, months };
const by = id => LIST.find(l => l.id === id), cjk = s => /[\u4e00-\u9fff]/.test(s);
/* a text is a pair [English, 中文]; a name may be the same short word in both (RSI, MACD) */
const pair = (a, what, name) => { assert.ok(Array.isArray(a) && a.length === 2, what + ': not a pair of texts'); assert.ok(typeof a[0] === 'string' && a[0].trim().length > (name ? 1 : 3), what + ': English missing'); assert.ok(typeof a[1] === 'string' && (name ? a[1].trim().length > 1 : cjk(a[1])), what + ': Chinese missing'); assert.ok(!cjk(a[0]), what + ': Chinese in the English text'); };

test('every test, case, quick-call topic and puzzle tool has a lesson', () => {
  for (const l of Q.LV) { const n = LIST.filter(x => x.for.includes(l.id)); assert.strictEqual(n.length, 1, `test ${l.id} belongs to ${n.length} lessons`); assert.strictEqual(LS.of(l.id), n[0]); }
  for (const l of LIST) for (const id of l.for) assert.ok(Q.LV.some(v => v.id === id), `lesson ${l.id} names a test that does not exist: ${id}`);
  for (const x of C.LIST) assert.ok(by(H.CASE[x.id]), `case ${x.id} has no lesson`);
  for (const tp of [...Object.keys(Q.ASK), 'candle']) assert.ok(LIST.some(l => l.topic === tp || l.id === tp), `quick-call topic ${tp} has no lesson`);
  for (const p of Q.PUZ) assert.ok(LIST.some(l => l.tool === p.tool), `puzzle ${p.id} has no lesson for ${p.tool}`);
  for (const g of new Set(Object.values(P).map(p => p.g))) assert.ok(by({ rev: 'rev', con: 'con', cdl: 'candle' }[g] || 'boss'), `shape group ${g} has no lesson`);
  /* a lesson's quick-call rules are the lists a wrong answer links to */
  for (const l of Q.LV.filter(l => l.kind === 'snap' && l.topic !== 'candle')) { const r = Q.rules(l.topic, S[Object.keys(S)[0]], 300).o; for (const o of Object.keys(Q.ASK[l.topic].o)) assert.ok(r[o] && r[o].length, `${l.topic}: answer ${o} has no rule list`); }
});

test('every lesson has all its parts, in both languages', () => {
  assert.deepStrictEqual(H.PARTS, ['what', 'how', 'real', 'why', 'calc', 'miss', 'rules', 'test']);
  for (const k of H.PARTS.slice(1)) pair(H.W[k], 'heading ' + k);
  for (const l of LIST) { const w = 'lesson ' + l.id, m = H.MORE[l.id]; assert.ok(m, w + ': nothing in TEACH.MORE');
    pair(l.n, w + ' name', 1); pair(l.p, w + ' what it is'); pair(l.one, w + ' in one line'); pair(l.like, w + ' metaphor');            // what
    assert.ok(l.steps.length >= 2, w + ': fewer than two steps'); for (const [, h, p] of l.steps) { pair(h, w + ' step'); pair(p, w + ' step text'); }   // how
    assert.ok(H.EX[l.id], w + ': no example rule');                                                                               // real
    pair(m.turn, w + ' why it matters for a turn');                                                                                // why
    if (l.tool) { const K = X.TOOLS[l.tool]; for (const k of ['math', 'what', 'up', 'dn', 'trap']) pair(K[k], `${w} tool ${k}`); } else pair(m.calc, w + ' how it is calculated');   // calc
    pair(l.miss[0], w + ' misreading'); pair(m.miss2, w + ' second misreading');                                                   // miss
    for (const id of l.for) { const v = Q.LV.find(x => x.id === id), mk = H.markOf(v); if (mk) pair(H.MARK[mk], `${w} marking of ${id}`); else assert.ok(H.usesDisc(v), `${w}: test ${id} has neither a marking text nor the discipline rules`); }   // rules
    assert.ok(Array.isArray(H.SIGS[l.id]), w + ': no signal list'); for (const k of H.SIGS[l.id]) pair(H.SIGDEF[k], `${w} signal ${k}`);
    assert.ok(l.for.length || Object.values(H.CASE).includes(l.id), w + ': nothing to test yourself with');                        // test
    assert.ok(l.quiz.length >= 2, w + ': self-check'); for (const [q, a] of l.quiz) { pair(q, w + ' self-check question'); pair(a, w + ' self-check answer'); }
    for (const id of l.terms) assert.ok(TD[id], `${w}: term ${id} does not exist`); }
  for (const [k, v] of Object.entries(H.W)) pair(v, 'word ' + k); for (const [k, v] of Object.entries(H.MARK)) pair(v, 'marking ' + k); for (const [k, v] of Object.entries(H.SIGDEF)) pair(v, 'signal ' + k); H.DISC.forEach((v, i) => pair(v, 'discipline ' + i));
  pair(H.MARK.case, 'marking of a case'); pair(H.SIGDEF.race, 'the count of a signal');
});

test('every lesson finds a real example that worked and one that failed', () => {
  for (const l of LIST) for (const want of [1, 0]) { const q = H.find(l, want, T.rng(7919 + want), env), w = `lesson ${l.id}, ${want ? 'worked' : 'failed'}`; assert.ok(q, w + ': none found');
    if (q.fx) { assert.ok(FX.KEYS.includes(q.fx.k), w); assert.ok(q.fx.to <= FX.SPLIT, w + ': uses months after the practice years'); assert.ok(want ? q.fx.b > 0 : q.fx.b < q.fx.a, w + ': the second half does not fit'); continue; }
    const s = S[q.k]; assert.ok(s && q.i > 60 && q.i < s.c.length, w + ': not a day of a stock');
    if (q.pat) { assert.ok(P[q.pat.id], w); assert.strictEqual(q.pat.t, q.i, w); assert.strictEqual(T.race(s, q.i, q.pat.dir), want, w + ': the outcome is not what the label says'); }
    else if (q.stop) { assert.ok(q.sig && q.dir, w); }
    else { assert.strictEqual(T.signals[q.sig](s, q.i), q.dir, w + ': no such signal that day'); assert.strictEqual(T.race(s, q.i, q.dir), want, w + ': the outcome is not what the label says'); } }
});

test('an example never uses the stock of the question the lesson was opened from', () => {
  for (const l of LIST.filter(l => l.id !== 'lab')) { const first = H.find(l, 1, T.rng(7919 + 1), env); if (!first || !first.k) continue; const q = H.find(l, 1, T.rng(7919 + 1), { ...env, skip: first.k }); assert.ok(q && q.k !== first.k, `lesson ${l.id}: the example still uses ${first.k}`); }
});
