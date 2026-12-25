/* A question may be marked, and explained, only by what its screen showed before the answer.
   Q.sight(kind, q) is what the screen draws and Q.shown(view) the series that makes visible.
   Two instruments, both hooked into T.study so they also reach mirrored and re-framed (week) stocks:
     reading(fn)      records which indicator series fn took from T.study
     withSwap(k, fn)  runs fn with series k replaced by something quite different
   Volume and large orders are also raw columns of a stock, so `bare` gives a copy with flat volume and no large orders. */
const test = require('node:test'), assert = require('node:assert'), fs = require('fs');
const T = require('../src/engine.js'), Q = require('../src/quest.js'), C = require('../src/story.js'), P = require('../src/atlas.js').P;
const S = JSON.parse(fs.readFileSync(__dirname + '/../data/market.json')).stocks, A = require('../data/analysis.json');
const KEYS = Object.keys(S), clean = (k, a, b) => !A.bad[k].some(i => i >= a && i <= b), env = { S, keys: KEYS, clean, occ: A.occ, P };

const FIELD = { rsi: ['rsi'], macd: ['dif', 'dea', 'hist'], atr: ['atr'], vol: ['vr', 'vma'], flow: ['f5'], ma5: ['ma5'], ma10: ['ma10'], ma20: ['ma20'], ma30: ['ma30'], ma60: ['ma60'] };
const SERIES = Object.keys(FIELD), MAS = ['ma5', 'ma10', 'ma20', 'ma30', 'ma60'];
const SWAP = { rsi: a => a.map(x => x == null ? x : 100 - x), dif: a => a.map(x => -x), dea: a => a.map(x => -x), hist: a => a.map(x => -x), atr: a => a.map(x => x * 3), vr: a => a.map(x => x == null ? x : 1), vma: a => a, f5: a => a.map(x => x == null ? x : -x) };
for (const m of MAS) SWAP[m] = a => a.map(x => x == null ? x : x * 1.25);
/* the series a study field belongs to; an average read from week bars is a different line from the daily one */
const seriesOf = (f, s) => { const k = SERIES.find(x => FIELD[x].includes(f)); return k && (k.startsWith('ma') && s.tf && s.tf !== 'D' ? k + s.tf.toLowerCase() : k); };
const study0 = T.study, swapped = new WeakMap(); let LOG = null, MUT = null;
T.study = s => { let st = study0(s); if (MUT) { let m = swapped.get(st); if (!m || m.k !== MUT) { m = { k: MUT, st: { ...st } }; for (const f of FIELD[MUT]) if (st[f]) m.st[f] = SWAP[f](st[f]); swapped.set(st, m); } st = m.st; }
  return LOG ? new Proxy(st, { get(t, f) { const n = typeof f === 'string' && seriesOf(f, s); if (n) LOG.add(n); return t[f]; } }) : st; };
const reading = fn => { const log = LOG = new Set(); try { fn(); } finally { LOG = null; } return log; };
const withSwap = (k, fn) => { MUT = k; try { return fn(); } finally { MUT = null; } };
/* a copy without the engine's caches, so a swap is really used */
const copy = (s, patch = {}) => { const z = {}; for (const k of Object.keys(s)) if (k[0] !== '_') z[k] = s[k]; return Object.assign(z, patch); };
const bare = s => { const z = copy(s, { v: s.v.map(() => 1e6) }); delete z.f; return z; };
const inside = (reads, shown, what) => { for (const r of reads) assert.ok(shown.has(r), `${what}: is marked by ${r}, and the screen shows only ${[...shown].join(', ')}`); };
const sample = (topic, n, seed) => { const R = T.rng(seed), used = new Set(), out = []; while (out.length < n) { const q = Q.ask(topic, R, env, used); if (q) out.push(q); } return out; };

test('the instruments work: a swapped series changes answers that read it', () => {
  for (const tp of ['vol', 'rsi', 'macd']) { const qs = sample(tp, 12, 5); assert.ok(qs.some(q => withSwap(tp, () => Q.ASK[tp].is(copy(S[q.k]), q.i)) !== q.a), tp + ' answers survive without ' + tp); }
  const q = sample('vol', 12, 5).find(q => q.a.startsWith('climax')); assert.notStrictEqual(Q.ASK.vol.is(bare(S[q.k]), q.i), q.a);
  assert.ok(reading(() => Q.ASK.rsi.is(S[q.k], q.i)).has('rsi')); });

test('quick calls: the answer, the rule rows and the sentence of numbers read only what the question shows', () => {
  for (const tp of ['vol', 'rsi', 'macd', 'stage']) for (const q of sample(tp, 24, 11)) { const s = S[q.k], shown = Q.shown(Q.sight('snap', q)), at = `${tp} ${q.k} ${s.d[q.i]}`;
    inside(reading(() => Q.ASK[tp].is(s, q.i)), shown, at + ' answer'); inside(reading(() => Q.rules(tp, s, q.i)), shown, at + ' rules'); inside(Q.reads(tp, s, q.i), shown, at + ' written rules');
    if (tp !== 'vol') assert.strictEqual(Q.ASK[tp].is(bare(s), q.i), q.a, at + ': the answer changes with volume or large orders, which are not on the screen');
    for (const k of SERIES) if (!shown.has(k) && !(tp === 'stage' && k === 'ma30')) assert.strictEqual(withSwap(k, () => Q.ASK[tp].is(copy(s), q.i)), q.a, `${at}: the answer changes with ${k}, which is not on the screen`); } });

test('every written rule says which series it reads, and names no series it does not list', () => {
  const WORD = { atr: /ATR/, rsi: /RSI/, macd: /DIF|DEA|MACD|zero line/, vol: /[Vv]olume/, ma30w: /30-week/ };
  for (const k in Q.RT) { assert.ok(Q.RS[k], 'Q.RS has no entry for rule ' + k); for (const g in WORD) if (WORD[g].test(Q.RT[k][0])) assert.ok(Q.RS[k].includes(g), `rule ${k} speaks of ${g} but Q.RS does not list it`); }
  for (const k in Q.RS) assert.ok(Q.RT[k], 'Q.RS lists a rule that does not exist: ' + k); });

test('name the candle: the shape is found without anything the question hides, and the other three names stay wrong', () => {
  for (const q of sample('candle', 16, 3)) { const s = S[q.k], shown = Q.shown(Q.sight('snap', q)), at = `${q.a} ${q.k} ${s.d[q.i]}`, has = (z, id, w) => T.detect(z).some(y => y.id === id && Math.abs(y.t - q.i) <= w);
    for (const k of ['vol', 'atr']) assert.ok(shown.has(k), at + ' shows ' + k); for (const m of Q.MAS[q.a] || []) assert.ok(shown.has(m), at + ' shows ' + m);
    const check = (z, why) => { assert.ok(has(z, q.a, 0), `${at}: not found without ${why}`); for (const o of q.opts) if (o !== q.a) assert.ok(!has(z, o, 2), `${at}: ${o} appears without ${why}`); };
    for (const k of SERIES) if (!shown.has(k)) withSwap(k, () => check(copy(s), k)); if (s.f) { const z = copy(s); delete z.f; check(z, 'large orders'); } } });

test('all sixty shapes: a shape is defined only by price, volume, ATR and the averages Q.MAS lists for it', () => {
  const picks = KEYS.filter((_, i) => i % 6 === 0), ids = z => new Set(T.detect(z).map(y => y.id + '@' + y.t)), diff = (a, b) => new Set([...a, ...b].filter(x => !(a.has(x) && b.has(x))).map(x => x.split('@')[0]));
  for (const id in P) { const g = Q.sight('hunt', { id }), shown = Q.shown(g); assert.ok(shown.has('vol') && shown.has('atr'), id); assert.deepStrictEqual(g.mas.map(m => m[0]).sort(), (Q.MAS[id] || []).slice().sort()); }
  const seen = new Set();
  for (const k of picks) { const s = S[k], base = ids(copy(s));
    for (const h of ['rsi', 'macd', 'flow']) assert.deepStrictEqual([...diff(base, withSwap(h, () => ids(copy(s))))], [], `${k}: some shape reads ${h}, which no shape question shows`);
    if (s.f) { const z = copy(s); delete z.f; assert.deepStrictEqual([...diff(base, ids(z))], [], k + ': some shape reads large orders'); }
    for (const m of MAS) for (const id of diff(base, withSwap(m, () => ids(copy(s))))) { assert.ok((Q.MAS[id] || []).includes(m), `${id} reads ${m} (seen in ${k}) but Q.MAS does not list it, so its questions would not draw that average`); seen.add(id + m); } }
  /* and the other way round: an average that is drawn really belongs to the definition */
  for (const id in Q.MAS) for (const m of Q.MAS[id]) if (!seen.has(id + m)) { let hit = false; for (const [k, t] of A.occ[id].slice(0, 12)) if (!withSwap(m, () => T.detect(copy(S[k])).some(y => y.id === id && y.t === t))) { hit = true; break; } assert.ok(hit, `${id} never depends on ${m}`); } });

test('place the stop: the points depend on price and ATR only, and the screen shows both', () => {
  const R = T.rng(21), used = new Set(), shown = Q.shown(Q.sight('stop')); assert.ok(shown.has('atr'));
  for (let n = 0; n < 12; n++) { const q = Q.stopCase(R, env, used), s = S[q.k]; inside(reading(() => Q.stopPath(s, q.i)), shown, 'stop ' + q.k); assert.strictEqual(Q.stopPath(bare(s), q.i).need, q.need);
    for (const k of SERIES) if (!shown.has(k)) assert.strictEqual(withSwap(k, () => Q.stopPath(copy(s), q.i)).need, q.need, 'stop reads ' + k); } });

test('curve puzzles are checked on the pane they show', () => {
  const R = T.rng(4); for (const p of Q.PUZ) { const shown = Q.shown(Q.sight('bend', p)); for (let n = 0; n < 6; n++) { const b = Q.bent(n ? p.y0.map(() => R()) : p.y0, p.tool); inside(reading(() => p.ok(b.s, b.warm)), shown, 'puzzle ' + p.id); } } });

test('discipline on the desk counts only the tools of the round', () => {
  const s = S.SPY, base = { dir: 1, at: 500, in: 501, out: 520, entry: s.o[501], exit: s.o[501] * .99, why: 'sold', stopAtr: 2, stop0: s.o[501] * .97, best: .2, ev: [] };
  for (const on of [['vol', 'rsi'], ['vol', 'macd'], ['vol', 'rsi', 'macd', 'flow']]) for (let j = 300; j < 900; j += 7) inside(reading(() => Q.trade(s, { ...base, out: j }, on)), new Set([...on, 'atr']), 'discipline with ' + on);
  const r = { cfg: { tools: ['vol', 'rsi', 'atr'] }, trades: [{ ...base, out: 520 }] }; inside(reading(() => Q.discipline(s, r)), new Set(['vol', 'rsi', 'atr']), 'Q.discipline'); });

test('cases: the panes are the same from the question to the clue, and every tool a case text names is among them', () => {
  const WORD = { macd: /MACD|DIF|DEA/, rsi: /RSI/, vol: /[Vv]olume/, flow: /[Ll]arge orders?|large-order/, atr: /ATR/ }, ZH = { macd: /MACD|DIF|DEA/, rsi: /RSI/, vol: /成交量|放量|缩量|天量|巨量/, flow: /大单/, atr: /ATR/ };
  for (const x of C.LIST) { const s = S[x.s], panes = C.panes(x, s), shown = Q.shown({ panes, band: x.id === 'stop' }); assert.ok(panes.length, x.id + ' shows no pane'); assert.ok(panes.every(k => C.SEE[x.id].includes(k)));
    const texts = [C.LOOK2[x.id] || x.look, x.ask, x.clue, x.h, x.r, ...x.o];
    /* x.h asks how often price travels 2 ATR one way before the other: there ATR is the unit of a count over thousands of charts, not a reading of this one */
    for (const k in WORD) { if (k === 'flow' && !s.f) continue; if (texts.some(a => !(k === 'atr' && a === x.h) && (WORD[k].test(a[0]) || ZH[k].test(a[1])))) assert.ok(shown.has(k), `case ${x.id} speaks of ${k} but its question shows ${panes}`); }
    if (texts.some(a => /30-week|weekly|week bars/.test(a[0]) || /30周|周K|周线/.test(a[1]))) assert.ok(C.TF[x.id] === 'W', `case ${x.id} speaks of the weekly chart but offers no week bars`);
    for (const a of [C.LOOK2[x.id] || x.look]) assert.ok(!/only see the price|只看价格/.test(a[0] + a[1]), x.id + ' still says only the price is visible'); }
  for (const k in C.LOOK2) assert.ok(C.byId(k) && C.LOOK2[k][0] && C.LOOK2[k][1]); for (const k in C.SEEW) assert.ok(C.SEEW[k][0] && /[\u4e00-\u9fff]/.test(C.SEEW[k][1]), k); });
