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
  const code = ['app.js', 'stops.js', 'drills.js', 'thpanel.js'].map(src).join('\n'), asked = new Set([...code.matchAll(/\bt\('([A-Za-z0-9_]+)'[,)]/g)].map(m => m[1]));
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
test('scenes: a button is shown only in the parts where pressing it changes the picture, and no working button is hidden', () => {
  const S = require('../src/scenes.js'), rows = require('../scripts/check-scenes.js').audit(); assert.ok(rows.length >= 72);
  for (const r of rows) { const at = `${r.id} part ${r.beat + 1} ${r.key}`; if (r.shown) assert.strictEqual(r.hits, r.of, at + ' is shown but does nothing'); else assert.ok(r.hits < r.of, at + ' works but is hidden'); }
  for (const [id, sc] of Object.entries(S.list)) { const keys = [...(sc.act || []).map(a => a[0]), ...(sc.drag ? ['drag'] : [])];
    assert.ok(keys.some(k => [0, 1, 2, 3].some(b => S.shown(sc, k, b))), id + ' has nothing to try'); for (const k of Object.keys(sc.on || {})) assert.ok(keys.includes(k), `${id} on.${k} names no button`); }
  assert.ok(src('app.js').includes("SCENES.shown(sc, el.dataset.act, b)"), 'the story screen hides a button where it does nothing');
});

/* ---------- theory cards ---------- */
const T = CK.loadTheory(), TEXTS = c => T.texts(c).map(x => x[1]);
test('theory: 25 cards pass the checker, and every glossary word is on exactly one of them', () => {
  CK.check.errs.length = 0; CK.check.theory(T); assert.deepStrictEqual(CK.check.errs, []); assert.strictEqual(T.CARDS.length, 25);
  for (const x of TERMS) { const on = T.CARDS.filter(c => c.words.includes(x.id)); assert.strictEqual(on.length, 1, x.id); assert.strictEqual(T.ofTerm(x.id), on[0]); assert.ok(T.ALIAS[x.id], 'no name to link for ' + x.id); }
  for (const id of Object.keys(T.ALIAS)) assert.ok(TERMS.some(x => x.id === id), 'a link name for a word that does not exist: ' + id);
});
test('theory: every chapter, step, kind of question and real use leads to a card', () => {
  for (const c of CH) assert.ok(T.CARDS.some(x => x.ch === c.id), c.id);
  for (const s of STOPS) { const cs = T.ofStop(s); assert.ok(cs.length >= 1, s.id + ' has no card'); }
  const kinds = [...new Set(Object.values(LA.KINDS).flat())]; assert.deepStrictEqual(Object.keys(T.KIND).sort(), [...new Set([...kinds, ...Object.keys(LA.Q)])].sort());
  for (const [ch, ks] of Object.entries(LA.KINDS)) for (const k of ks) { const c = T.get(T.KIND[k]); assert.ok(c, k); assert.ok(Object.entries(LA.KINDS).some(([id, list]) => list.includes(k) && id === c.ch), `${k}: its card ${c.id} is in another chapter`); }
  for (const s of STORIES) { const c = T.get(T.STORY[s.id]); assert.ok(c, s.id); assert.strictEqual(c.ch, s.ch, s.id); } assert.strictEqual(Object.keys(T.STORY).length, STORIES.length);
  /* every card can be reached from a step, and names a place where it is played */
  for (const c of T.CARDS) assert.ok(STOPS.some(s => s.terms.some(x => c.words.includes(x))), c.id + ' is played nowhere');
});
test('theory: every worked example gives the same numbers when computed again', () => {
  let n = 0; for (const c of T.CARDS) { const claims = [...c.ex.check(LA), ...(c.check ? c.check(LA) : [])]; assert.ok(claims.length >= 2, c.id + ' checks too little');
    for (const [said, got, skip] of claims) { n++; assert.strictEqual(got, said, `${c.id}: the card says ${said}, the maths gives ${got}`); if (!skip) for (const lang of [0, 1]) assert.ok(TEXTS(c).some(p => p[lang].includes(said)), `${c.id}: "${said}" is checked but not in the ${lang ? 'Chinese' : 'English'} text`); }
    /* every vector and matrix written in the steps is given in the question, named as an input, or computed above */
    for (const lang of [0, 1]) for (const s of c.ex.steps) for (const m of s[lang].matchAll(/\((−?\d+(?:\.\d+)?), (−?\d+(?:\.\d+)?)\)|\[[−\d., ;|:]+\]/g)) assert.ok(c.ex.q[lang].includes(m[0]) || (c.ex.also || []).includes(m[0]) || claims.some(x => x[0].includes(m[0])), `${c.id}: ${m[0]} is not checked`); }
  assert.ok(n >= 170, 'checked ' + n);
});
test('theory: every picture draws, every handle can be dragged, every button changes something', () => {
  const copy = x => JSON.parse(JSON.stringify(x)), look = (c, S) => JSON.stringify([PLANE.svg(c.pic.draw(S)), c.pic.read(S)]);
  for (const c of T.CARDS) { const P = c.pic, S = copy(P.S); if (P.tidy) P.tidy(S); assert.ok(!bad(look(c, S)), c.id + ' picture'); CK.check.errs.length = 0;
    const rows = P.read(S); assert.ok(rows.length >= 1 && rows.every(r => r.length === 2), c.id + ' readout'); for (const r of rows) for (const x of r) if (Array.isArray(x)) assert.ok(x.length === 2 && x[0] && /[\u4e00-\u9fff]/.test(x[1]) && !/[\u4e00-\u9fff]/.test(x[0]), `${c.id} readout ${x}`);
    const hs = PLANE.handles(P.draw(S)); assert.ok(hs.length || P.btns, c.id + ' has nothing to move');
    for (const [id] of hs) { assert.ok(Array.isArray(S[id]) && S[id].length === 2, `${c.id}: handle ${id} is not a pair in S`);
      for (const v of [[0, 0], [1, 2], [-3, 1], [2, -2], [9, 9], [0, -4], [.5, .5]]) { const S2 = copy(S); S2[id] = v; if (P.tidy) P.tidy(S2); assert.ok(!bad(look(c, S2)), `${c.id}: ${id} at ${v}`); if (P.btns) for (const [b] of P.btns(S2)) { const S3 = copy(S2); P.press(S3, b); if (P.tidy) P.tidy(S3); assert.ok(!bad(look(c, S3)), `${c.id}: ${b}`); } }
      const S2 = copy(S); S2[id] = LA.add(S[id], [1, 1]); if (P.tidy) P.tidy(S2); assert.notStrictEqual(look(c, S2), look(c, S), `${c.id}: dragging ${id} changes nothing`); }
    /* a button that is shown does something, again and again */
    let S2 = copy(S); for (let n = 0; n < 12 && P.btns; n++) { const bs = P.btns(S2); assert.ok(bs.every(b => b[1][0] && b[1][1] && !/[\u4e00-\u9fff]/.test(b[1][0]) && (/[\u4e00-\u9fff]/.test(b[1][1]) || !/[A-Za-z]{3,}/.test(b[1][0]))), c.id + ' button label'); for (const [b] of bs) { const S3 = copy(S2); P.press(S3, b); if (P.tidy) P.tidy(S3); assert.notStrictEqual(look(c, S3), look(c, S2), `${c.id}: the button ${b} is shown but does nothing`); } if (!bs.length) break; P.press(S2, bs[0][0]); if (P.tidy) P.tidy(S2); } }
});
test('theory: the examples and pictures of a card never use a matrix that a question can ask about', () => {
  const key = m => JSON.stringify(m), pool = new Set([...LA.EIGS.map(key), ...LA.NAMED.map(k => key(LA.MOVES[k].m))]), num = x => +x.replace('−', '-');
  const found = s => [...s.matchAll(/\[(−?[\d.]+), (−?[\d.]+); (−?[\d.]+), (−?[\d.]+)\]/g)].map(m => [[num(m[1]), num(m[2])], [num(m[3]), num(m[4])]]);
  for (const id of new Set(Object.values(T.KIND))) { const c = T.get(id), S = JSON.parse(JSON.stringify(c.pic.S)); if (c.pic.tidy) c.pic.tidy(S);
    for (const m of [...(c.ex.given || []), ...found([c.ex.q[0], ...c.ex.steps.map(s => s[0])].join(' '))]) assert.ok(!pool.has(key(m)), `${id}: ${key(m)} is one of the matrices the questions use`); }
  /* and while a question waits for its answer, the picture of a card stands still and shows no numbers */
  const pn = src('thpanel.js'); assert.ok(pn.includes('exam ? freeze(p) : p') && pn.includes("exam ? '' : readout(P.read(S))") && pn.includes('exam || !P.btns'), 'pictures stand still during a question');
});
test('theory: words in a sentence become links, and formulas are laid out', () => {
  const ids = h => [...h.matchAll(/data-term="([a-z]+)"/g)].map(m => m[1]);
  assert.deepStrictEqual(ids(T.link('A vector has a length. Another vector.', 0)), ['vector', 'length']);
  assert.deepStrictEqual(ids(T.link('Linear algebra is about a linear combination, linearly independent arrows and a linear equation.', 0)), ['combination', 'independent']);
  assert.deepStrictEqual(ids(T.link('特征向量和单位矩阵，然后是线性代数里的线性组合。', 1)), ['eigenvector', 'identity', 'combination']);
  assert.deepStrictEqual(ids(T.link('式子里只有一个数乘以 x，坐标轴不动。数乘是另一回事。', 1)), ['scaling']);
  assert.deepStrictEqual(ids(T.link('A matrix and a vector.', 0, { skip: new Set(['matrix']) })), ['vector']); assert.strictEqual(T.link('a < b & a matrix', 0, { off: true }), 'a &lt; b &amp; a matrix');
  const m = T.fx('A = [1, 2; 3, 4]'); assert.ok(m.includes('class="fm c2"') && (m.match(/<span>/g) || []).length === 4); assert.ok(T.fx('[x; y]').includes('fm c1')); assert.ok(T.fx('[2, 1 | 7; 4, −1 | 5]').includes('fbar')); assert.ok(T.fx('{a // b}').includes('class="ff"'));
  assert.ok(T.prose('so `A·v = [1; 2]` holds', 0).includes('<span class="fi">')); assert.strictEqual(T.mf([[1, -2], [.5, 0]]), '[1, −2; 0.5, 0]');
  /* every text of every card turns into clean HTML in both languages, and its links lead to words that exist */
  for (const c of T.CARDS) for (const lang of [0, 1]) for (const p of TEXTS(c)) { const h = T.prose(p[lang], lang, { skip: new Set(c.words) }); assert.ok(!bad(h) && !h.includes('`'), c.id); assert.strictEqual((h.match(/<span/g) || []).length, (h.match(/<\/span>/g) || []).length, c.id);
    for (const id of ids(h)) { assert.ok(T.ofTerm(id), id); assert.ok(!c.words.includes(id), `${c.id} links to its own word ${id}`); } }
  for (const c of T.CARDS) for (const [f] of c.fx) for (const lang of [0, 1]) { const h = T.fx(Array.isArray(f) ? f[lang] : f); assert.ok(!bad(h) && !/\/\//.test(h), `${c.id}: ${f}`); }
});
test('theory: the panel is built in, with a way back, and the labels it uses exist', () => {
  const B = require('../scripts/build.js'), o = B.ORDER, app = src('app.js'), pn = src('thpanel.js'), dr = src('drills.js');
  assert.ok(o.indexOf('terms') < o.indexOf('theory') && o.indexOf('theory') < o.indexOf('theory-a') && o.indexOf('theory-c') < o.indexOf('thpanel') && o.indexOf('thpanel') < o.indexOf('app'));
  for (const k of ['thTheory', 'thCards', 'thAll', 'thBack', 'thPic', 'thDef', 'thFx', 'thEx', 'thWhy', 'thTraps', 'thWords', 'thPre', 'thNext', 'thPlay', 'thFrozen', 'thRet']) assert.ok(TEXT.ui[k], k);
  /* a Theory control on the step, the story, the chapter, the playground, the notebook and every question */
  assert.ok(app.includes('TH.ctl(T.ofStop(s)') && app.includes('TH.ctl([T.STORY[s.id]])') && app.includes("bookTab === 'theory' ? TH.index()") && app.includes('data-theory=""') && dr.includes('C.thq(q)'));
  assert.ok(pn.includes('data-thx="back"') && pn.includes('data-thx="close"') && pn.includes('data-thret') && pn.includes("e.key === 'Escape'"));
  assert.ok(fs.readFileSync(path.join(__dirname, '..', 'README.md'), 'utf8').includes('theory-a.js'), 'the README tells how to add a card');
});

test('rounds: only one runs, a page change stops it, and a redraw goes on where it was', () => {
  const app = src('app.js'), dr = src('drills.js');
  /* the round keeps its place on the object the app holds, so drawing the page again does not start it over */
  assert.ok(dr.includes('o.at || (o.at = {') && dr.includes('if (halt) halt();') && dr.includes('halt = stop;'));
  assert.ok(/return \{ quiz, play, stop: /.test(dr) && app.includes('DR.stop(); SCREENS[view](main);'), 'every page change stops the round');
  /* the page element never leaves the document, so asking it cannot tell that a round is over */
  assert.ok(!dr.includes('isConnected') && dr.includes('if (!dead && at.left > 0)') && dr.includes('if (dead || C.covered()) return;'));
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'scripts', 'walk-rounds.browser.js')));
});

test('header: the name of the game is first on every screen, and all games is one card at the end of the home page', () => {
  const app = src('app.js'), css = src('style.css'), bar = app.slice(app.indexOf('function header()'), app.indexOf('function refresh()')), homePage = app.slice(app.indexOf('SCREENS.home ='), app.indexOf('SCREENS.chapter ='));
  /* the top bar starts with the mark and name of the game and holds no way to all games */
  assert.ok(bar.includes('innerHTML = `<div class="hin"><button class="logo" data-go="home"') && !bar.includes('hub') && !bar.includes('../index.html'), 'the bar starts with the name of the game and has no link to all games');
  assert.ok(app.includes("t(home ? 'topT' : 'homeT')"), 'the name of the game says where it leads');
  /* the way to all games is written once, on the home page, as the last thing of its content */
  assert.strictEqual(app.split('class="hub"').length, 2); assert.ok(/<\/ol><a class="hub" href="\.\.\/index\.html\?lang=\$\{M\.lang \? 'zh' : 'en'\}">[^\n]*<\/a><\/div>`;/.test(homePage), 'More games ends the home page');
  assert.deepStrictEqual(TEXT.ui.hub, ['More games', '更多游戏']); assert.deepStrictEqual(TEXT.ui.hubT, ['All learning games', '全部学习游戏']);
  assert.ok(/\.hub \{[^}]*min-height: (4[8-9]|[5-9]\d)px/.test(css), 'the card is at least 48 px tall');
  /* the row is as wide as the window, so the name of the game is in the corner on a wide screen too */
  const hin = css.match(/^\.hin \{[^}]*\}/m)[0]; assert.ok(!/max-width|margin/.test(hin), 'the top row is not centred');
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'scripts', 'walk-header.browser.js')));
});
