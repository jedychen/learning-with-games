/* node --test test/     Everything the game claims to measure is checked here, away from the browser. */
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const G = globalThis.GD = require('../src/core.js');
for (const f of ['history', 'terms', 'text', 'jobs']) require(`../src/${f}.js`);
const { HISTORY: H, TERMS: D, TEXT: T, JOBS } = globalThis, read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const judge = (doc, lang) => G.critic(doc, G.boxes(doc, lang), lang), near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;
const CJK = /[\u4e00-\u9fff]/;

test('colour maths', () => {
  assert.ok(near(G.ratio('#000000', '#FFFFFF'), 21, 1e-9)); assert.ok(near(G.ratio('#FFFFFF', '#000000'), 21, 1e-9)); assert.ok(near(G.ratio('#777777', '#777777'), 1));
  assert.ok(near(G.ratio('#767676', '#FFFFFF'), 4.54, .01), 'the well-known lightest grey that passes on white');
  assert.strictEqual(G.hueGap(350, 10), 20); assert.strictEqual(G.hueGap(0, 180), 180);
  assert.ok(near(G.dE('#3366CC', '#3366CC'), 0)); assert.ok(G.dE('#000000', '#FFFFFF') > 90);
  assert.strictEqual(G.hsl(0, 1, .5).toUpperCase(), '#FF0000'); assert.strictEqual(G.hsl(120, 1, .5).toUpperCase(), '#00FF00');
  const [h, s, l] = G.toHsl('#0000FF'); assert.ok(near(h, 240) && near(s, 1) && near(l, .5));
  assert.ok(G.neutral('#808080') && !G.neutral('#D8271C'));
});

test('neighbouring seeds do not start alike', () => {
  const first = Array.from({ length: 200 }, (_, i) => G.rng(i + 1)()); assert.ok(first.every(v => v >= 0 && v < 1));
  for (let b = 0; b < 4; b++) { const n = first.filter(v => v >= b / 4 && v < (b + 1) / 4).length; assert.ok(n > 25 && n < 75, `quarter ${b} got ${n} of 200`); }
  assert.strictEqual(G.rng(7)(), G.rng(7)());
});

test('which is better: the good page passes everything, the other fails exactly one check', () => {
  const seen = new Set();
  for (const lang of [0, 1]) for (let s = 1; s <= 1500; s++) { const q = G.ab(G.rng(s), lang, null), g = G.fails(judge(q.good, lang)), b = G.fails(judge(q.bad, lang)); seen.add(q.flaw);
    assert.deepStrictEqual(g, [], `good page, lang ${lang} seed ${s} (${q.flaw})`); assert.deepStrictEqual(b, [q.rule], `bad page, lang ${lang} seed ${s} (${q.flaw})`);
    assert.ok(q.opts.includes(q.rule) && new Set(q.opts).size === q.opts.length && q.opts.length >= 3); assert.ok(q.badSide === 0 || q.badSide === 1); assert.ok(judge(q.bad, lang)[q.rule].els.length, 'the flaw points at elements'); }
  assert.deepStrictEqual([...seen].sort(), Object.keys(G.FLAWS).sort(), 'every flaw comes up');
  for (const f of Object.values(G.FLAWS)) assert.ok(G.RULES.includes(f.rule) && T.rule[f.rule]);
});

test('each job: the client piece fails what the job is about, the reference version passes all thirteen checks', () => {
  assert.strictEqual(JOBS.length, 9); assert.strictEqual(new Set(JOBS.map(j => j.id)).size, 9);
  for (const j of JOBS) for (const lang of [0, 1]) { const bad = judge(j.doc(lang, 'bad'), lang), fix = judge(j.doc(lang, 'fix'), lang);
    assert.ok(j.must.every(r => G.RULES.includes(r))); assert.ok(j.must.some(r => !bad[r].ok), `${j.id} lang ${lang}: nothing to fix`);
    assert.deepStrictEqual(G.fails(fix), [], `${j.id} lang ${lang}: reference fails`); assert.ok(j.must.every(r => fix[r].ok));
    assert.strictEqual(j.steps.at(-1).k, 'studio'); for (const s of j.steps) assert.ok(['ab', 'quiz', 'eye', 'kern', 'hue', 'wheel', 'set', 'studio'].includes(s.k));
    for (const s of j.steps) if (s.k === 'ab' && s.pool) assert.ok(s.pool.every(f => G.FLAWS[f]), `${j.id}: unknown flaw`);
    for (const e of j.doc(lang, 'bad').els) if (e.type !== 'rect') assert.ok(G.FONTS[e.font] && e.t[lang], `${j.id}: ${e.id}`); }
});

test('quick questions stay away from the borders between answers', () => {
  for (let s = 1; s <= 1500; s++) { const R = G.rng(s);
    const a = G.quiz(R, 'aa'), band = a.ratio < 3 ? 0 : a.ratio < 4.5 ? 1 : a.ratio < 7 ? 2 : 3; assert.strictEqual(String(band), a.a); assert.ok(near(a.ratio, G.ratio(a.fg, a.bg), 1e-9)); assert.ok([3, 4.5, 7].every(b => Math.abs(a.ratio - b) >= .29), `ratio ${a.ratio}`);
    const c = G.quiz(R, 'scheme'), gaps = c.hues.map(x => G.hueGap(x, c.hues[0])), far = Math.max(...gaps); assert.strictEqual(c.cols.length, 4);
    if (c.a === 'mono') assert.ok(far <= 1); if (c.a === 'analog') assert.ok(far >= 50 && far <= 100); if (c.a === 'comp') assert.ok(far >= 170); if (c.a === 'triad') assert.ok(far >= 110 && far <= 130);
    const m = G.quiz(R, 'same'); assert.ok(m.s1 !== m.s2 && [m.dark, m.far].includes(m.s2)); if (m.a === 'yes') assert.strictEqual(m.c1, m.c2); else assert.ok(m.dE >= 5 && m.dE <= 10, `difference ${m.dE}`);
    const e = G.quiz(R, 'era'); assert.ok(e.opts.length === 4 && new Set(e.opts).size === 4 && e.opts.includes(e.a) && e.opts.every(o => G.ERAS.includes(o)));
    const f = G.quiz(R, 'font'); assert.ok(f.opts.includes(f.a) && G.FONTS[f.a] && T.fontWords[0][f.word] && T.fontWords[1][f.word]); }
});

test('by-eye tasks never start solved, and score by distance', () => {
  for (let s = 1; s <= 800; s++) { for (const k of ['align', 'gaps', 'centre', 'optical']) { const t = G.eyeTask(G.rng(s), k); assert.strictEqual(G.eyeScore(G.eyeError(t)), 0, `${k} seed ${s}`); for (const i of t.items) assert.ok(i.x >= 0 && i.y >= 0 && i.x + i.w <= 320 && i.y + i.h <= 240, `${k} seed ${s} leaves the box`); }
    const p = G.eyeTask(G.rng(s), 'spot'), g = G.grid({ w: p.w, h: p.h, grid: p.grid }), on = i => g.xs.some(x => near(x, i.x, .01)) && g.ys.some(y => near(y, i.y, .01)); assert.ok(!on(p.items[p.odd]), 'the odd block is off the grid'); assert.ok(p.items.every((i, n) => n === p.odd || on(i)), 'all others are on it'); assert.ok(p.by >= 4);
    const w = G.wheelTask(G.rng(s)); assert.strictEqual(G.wheelScore(G.wheelError(w)), 0); w.hands = G.SCHEMES[w.scheme].map(a => (w.base + a + 360) % 360).reverse(); assert.strictEqual(G.wheelError(w), 0, 'the order of the handles does not matter');
    for (const lv of [0, 1, 2]) { const h = G.hueTask(G.rng(s), lv); assert.strictEqual(G.hueScore(G.dE(G.hsl(h.target[0], h.target[1] / 100, h.target[2] / 100), G.hsl(h.start[0], h.start[1] / 100, h.start[2] / 100))), 0, `hue level ${lv} seed ${s}`); if (lv < 2) assert.strictEqual(h.start[1], h.target[1]); if (lv < 1) assert.strictEqual(h.start[2], h.target[2]); } }
  const t = G.eyeTask(G.rng(3), 'align'); t.items.forEach(i => i.x = 50); assert.strictEqual(G.eyeScore(G.eyeError(t)), 3);
  const o = G.eyeTask(G.rng(3), 'optical'), f = o.frame, i = o.items[0]; i.x = f.x + f.w / 2 - i.w / 3; i.y = f.y + f.h / 2 - i.h / 2; assert.ok(near(G.eyeError(o), 0), 'a triangle balances one third in from its flat side');
  assert.deepStrictEqual([0, 1, 1.1, 2.5, 5, 5.1].map(G.eyeScore), [3, 3, 2, 2, 1, 0]);
});

test('kerning: equal white area between every pair', () => {
  const rows = 20, box = adv => ({ adv, L: Array(rows).fill(2), R: Array(rows).fill(2) }), open = { adv: 30, L: Array(rows).fill(2), R: Array.from({ length: rows }, (_, i) => i < 4 ? 2 : 18) };   /* like a T: ink only at the top on its right side */
  const even = G.kernSolve([box(30), box(30), box(30), box(30)], 12, 20); assert.ok(even.every(g => near(g, 4, .01)), 'equal shapes get equal gaps'); assert.ok(near(even.reduce((a, b) => a + b, 0), 12, .01));
  const mix = G.kernSolve([box(30), open, box(30), box(30)], 12, 20); assert.ok(near(mix.reduce((a, b) => a + b, 0), 12, .05), 'the word keeps its length'); assert.ok(mix[1] < mix[0] - 2 && mix[1] < mix[2] - 2, 'the letter after an open shape moves closer');
  const P = [box(30), open, box(30), box(30)], areas = mix.map((g, i) => G.kernArea(P[i], P[i + 1], g, 20)); assert.ok(Math.max(...areas) - Math.min(...areas) < .05, 'areas are equal');
  assert.deepStrictEqual([1.2, 2.5, 4.5, 4.6].map(G.kernScore), [3, 2, 1, 0]);
});

test('period posters stay on the page and come in several versions', () => {
  for (const era of G.ERAS) { const kinds = new Set(); for (const lang of [0, 1]) for (let s = 1; s <= 40; s++) { const d = G.style(era, G.rng(s), lang); assert.ok(d.w === G.SHEET.w && d.h === G.SHEET.h && d.els.length >= 3); if (lang === 0) kinds.add(JSON.stringify([d.bg, d.els.map(e => [e.x, e.y, e.w, e.h, e.size, e.color, e.r, e.rot])]));
      for (const e of d.els) { const b = G.boxes(d, lang)[e.id]; assert.ok(b.x > -8 && b.y >= -8 && b.x + b.w < d.w + 8 && b.y + b.h < d.h + 8, `${era}: ${e.id} leaves the sheet`); if (e.type !== 'rect') assert.ok(e.t[lang] && (G.FONTS[e.font] || G.FACE[e.font]), `${era}: ${e.id}`); else if (e.art) assert.ok(!/undefined|NaN/.test(e.art), `${era}: a broken number in the drawing`); } } assert.ok(kinds.size >= 3, `${era} has ${kinds.size} versions`); assert.ok(H.ERAS.some(e => e.style === era), `${era} is on the timeline`); }
});

test('ranks and stars', () => {
  let last = -1; for (let xp = 0; xp <= 2500; xp += 50) { const r = G.rank(xp); assert.ok(r.i >= last && r.part >= 0 && r.part <= 1); last = r.i; } assert.strictEqual(G.rank(0).i, 0); assert.strictEqual(G.rank(1e6).to, null);
  assert.deepStrictEqual([1, 2, 3].map(G.setScore), [3, 2, 1]);
});

/* ---------- the words ---------- */
const pairs = (o, where, out = []) => { if (Array.isArray(o)) { if (o.length === 2 && typeof o[0] === 'string' && typeof o[1] === 'string') out.push([where, o]); else o.forEach((x, i) => pairs(x, `${where}[${i}]`, out)); } else if (o && typeof o === 'object') for (const k in o) pairs(o[k], `${where}.${k}`, out); return out; };
test('every text exists in both languages', () => {
  const all = [...pairs(T.ui, 'ui'), ...pairs(T.rule, 'rule'), ...pairs(T.opt, 'opt'), ...pairs(T.qstd, 'qstd'), ...pairs(T.setText, 'setText'), ...pairs(T.fontName, 'fontName'), ...pairs(H, 'history'), ...pairs(D, 'terms'), ...pairs(JOBS.map(j => ({ n: j.n, who: j.who, skill: j.skill, q: j.q, learn: j.learn, like: j.like, task: j.task })), 'jobs')];
  assert.ok(all.length > 700, `only ${all.length} texts found`);
  for (const [where, [en, zh]] of all) { if (/^terms\.\w+\.[ar]$/.test(where)) continue; assert.ok(en.trim() && zh.trim(), `${where} is empty`); if (!/^ui\.(gridF)$|fontName|^history\.ERAS\[\d+\]\.who/.test(where) && en !== zh) assert.ok(CJK.test(zh), `${where} has no Chinese: ${zh}`); assert.ok(!/[\u4e00-\u9fff]/.test(en), `${where}: Chinese in the English text`); }
  for (const id of G.RULES) { assert.ok(T.rule[id], id); for (const lang of [0, 1]) assert.ok(T.std(id, lang).length >= 6); }
});

test('the interface asks only for texts that exist', () => {
  const src = ['app', 'drills', 'studio', 'play', 'gloss', 'learn'].map(f => read(`src/${f}.js`)).join('\n'), fixed = [...src.matchAll(/\bt\('([A-Za-z0-9_]+)'[,)]/g)].map(m => m[1]), inTernary = [...src.matchAll(/\bt\(([^()]*\?[^()]*)[,)]/g)].flatMap(m => [...m[1].matchAll(/[?:]\s*'([A-Za-z0-9_]+)'/g)].map(x => x[1]));
  for (const k of new Set([...fixed, ...inTernary])) assert.ok(T.ui[k], `missing text: ${k}`);
  const keys = new Set(['ab', 'quiz_aa', 'quiz_same', 'quiz_scheme', 'quiz_font', 'quiz_era', 'quiz_swiss', 'eye', 'spot', 'kern', 'hue', 'wheel', 'set']);
  for (const j of JOBS) for (const s of j.steps) if (s.k !== 'studio') assert.ok(keys.has(s.key || (s.k === 'quiz' ? 'quiz_' + s.kind : s.k)));
  for (const k of keys) for (const p of ['k_', 'd_', 'n_']) assert.ok(T.ui[p + k], p + k); assert.ok(T.ui.k_studio);
  for (const k of ['g_ab', 'g_quiz', 'g_hue', 'g_wheel', 'g_kern', 'g_set', 'g_eye', 'g_cols', 'g_rows', 'g_m', 'g_gut', 'eye_align', 'eye_gaps', 'eye_centre', 'eye_optical', 'eye_spot', 'why_align', 'why_gaps', 'why_centre', 'why_optical', 'hueHint0', 'hueHint1', 'hueHint2', 'dial0', 'dial1', 'dial2', 'set_size', 'set_w', 'set_lead', 'gp_manu', 'gp_colm', 'gp_modu', 'gp_twelve', 'q_aa', 'q_scheme', 'q_font', 'q_same', 'q_era', 'close', 'back', 'glLike', 'glUse', 'glRel']) assert.ok(T.ui[k], k);
  for (const k of ['aa', 'scheme', 'font', 'same']) for (const o of G.quiz(G.rng(1), k).opts) assert.ok(T.opt[k][o] && T.qstd[k][o], `${k}.${o}`);
  for (const s of Object.keys(G.SCHEMES)) assert.ok(T.opt.scheme2[s] && T.qstd.scheme2[s], s); for (const f of Object.keys(G.FONTS)) assert.ok(T.fontName[f], f);
});

test('every check can say what it measured, on every page, in both languages', () => {
  const docs = lang => [...JOBS.flatMap(j => [j.doc(lang, 'bad'), j.doc(lang, 'fix')]), ...Array.from({ length: 120 }, (_, s) => G.ab(G.rng(s + 1), lang, null)).flatMap(q => [q.good, q.bad])];
  for (const lang of [0, 1]) for (const d of docs(lang)) { const r = judge(d, lang); for (const id of G.RULES) { const s = T.now(id, r[id], lang); assert.ok(s && !/undefined|NaN|\{\d\}|\d\.\d{3,}/.test(s), `${id}: ${s}`); assert.ok(T.std(id, lang, r[id])); } }
  for (let s = 1; s <= 60; s++) for (const k of ['aa', 'scheme', 'font', 'same', 'era']) for (const lang of [0, 1]) { const f = T.fact(G.quiz(G.rng(s), k), lang); assert.ok(f && !/undefined|NaN/.test(f), f); }
});

test('glossary: every entry is complete and its links lead somewhere', () => {
  const ids = Object.keys(D), owner = new Map(); assert.ok(ids.length >= 40);
  for (const id of ids) { const d = D[id]; for (const k of ['n', 'w', 'm', 'u']) assert.ok(d[k] && d[k][0] && d[k][1], `${id}.${k}`); assert.ok(d.a.length, id); for (const r of d.r) assert.ok(D[r], `${id} links to missing ${r}`);
    for (const a of d.a) { const key = a.toLowerCase(); assert.ok(!owner.has(key), `"${a}" opens both ${owner.get(key)} and ${id}`); owner.set(key, id); } }
});

test('history covers what was asked for', () => {
  assert.ok(H.ERAS.length >= 9 && H.SWISS.length >= 6 && H.GRID.length >= 6 && H.COLOUR.length >= 8);
  for (const e of H.ERAS) { assert.ok(/^\d{4}/.test(e.years) && e.look.length >= 3 && e.idea && e.left && e.who); if (e.style) assert.ok(G.ERAS.includes(e.style)); }
  for (const s of [...H.SWISS, ...H.GRID, ...H.COLOUR]) assert.ok(s.h && (s.p || s.list), 'a section needs a heading and a body');
});

/* ---------- the second edition: toys, click-the-flaw, the Swiss switchboard, the daily five ---------- */
test('every rule has a toy that starts wrong and can be put right', () => {
  for (const lang of [0, 1]) for (const rule of G.RULES) { const toy = G.toy(rule, lang), bad = judge(toy.make(toy.start), lang), good = judge(toy.make(toy.good), lang), band = G.toyBand(rule, lang);
    assert.ok(!bad[rule].ok, `${rule}/${lang}: the toy starts already right`); assert.deepStrictEqual(G.fails(good), [], `${rule}/${lang}: the good value still fails ${G.fails(good)}`);
    assert.strictEqual(band.length, toy.n + 1); assert.ok(band.some(Boolean) && band.some(x => !x), `${rule}/${lang}: the slider has no pass or no fail`);
    assert.ok(near(toy.val(0), toy.min) && near(toy.val(toy.n), toy.max, toy.step), `${rule}: slider ends`); assert.ok(T.ui['tl_' + rule], 'tl_' + rule);
    for (let i = 0; i <= toy.n; i++) { const d = toy.make(toy.val(i)), r = judge(d, lang)[rule]; assert.strictEqual(r.ok, band[i]); assert.ok(T.now(rule, r, lang).length > 3); const m = G.meter(rule, r); assert.ok(m >= 0 && m <= 1 && (!r.ok || m === 1), `${rule}: meter ${m}`); } }
  const tune = read('src/drills.js').match(/const TUNE = \[([^\]]+)\]/)[1].match(/[a-z]+/g); assert.ok(tune.length >= 6); for (const r of tune) { assert.ok(G.TOYS[r], r); assert.ok(T.ui['tune_' + r], 'tune_' + r); }
});

test('click the flaw: the culprits are real, and they are not the whole page', () => {
  const seen = new Set();
  for (const lang of [0, 1]) for (let s = 1; s <= 600; s++) { const q = G.find(G.rng(s), lang, G.FINDABLE), texts = q.bad.els.filter(e => e.type !== 'rect').map(e => e.id), c = judge(q.bad, lang); seen.add(q.flaw);
    assert.deepStrictEqual(G.fails(c), [q.rule], `seed ${s}`); assert.deepStrictEqual(G.fails(judge(q.good, lang)), []);
    assert.ok(q.els.length >= 1 && q.els.length < texts.length, `seed ${s} ${q.flaw}: ${q.els.length} of ${texts.length}`); for (const id of q.els) assert.ok(texts.includes(id)); }
  for (const f of G.FINDABLE) assert.ok(seen.has(f) || G.FLAWS[f].only != null, `${f} never came up`);
});

test('the Swiss switchboard: six steps from ornament to grid', () => {
  for (const lang of [0, 1]) { const all = Object.fromEntries(G.SWISS.map(k => [k, true])), none = G.swissify({}, lang), full = G.swissify(all, lang);
    assert.deepStrictEqual(G.fails(judge(full, lang)), [], 'all six on must pass every check'); assert.ok(G.fails(judge(none, lang)).length >= 2);
    assert.deepStrictEqual(full.els.map(e => e.id), none.els.map(e => e.id), 'the same elements, so the poster can glide'); assert.ok(full.grid && !none.grid);
    for (const k of G.SWISS) { assert.notStrictEqual(JSON.stringify(G.swissify({ [k]: true }, lang)), JSON.stringify(none), `${k} changes nothing`); assert.ok(T.ui['sw_' + k] && T.ui['swd_' + k], k); }
    for (let m = 0; m < 64; m++) { const on = Object.fromEntries(G.SWISS.map((k, i) => [k, !!(m >> i & 1)])), d = G.swissify(on, lang); assert.strictEqual(new Set(d.els.map(e => e.id)).size, d.els.length); judge(d, lang); } }
});

test("today's five: the same for everyone on one day, and the calendar rolls over", () => {
  assert.strictEqual(G.day(new Date(2026, 11, 22)), 20261222); assert.strictEqual(G.nextDay(20261231), 20270101); assert.strictEqual(G.nextDay(20260228), 20260301); assert.strictEqual(G.nextDay(20240228), 20240229);
  const kinds = new Set();
  for (let d = 20260101; d < 20260160; d = G.nextDay(d)) { const a = G.daily(d, 0), b = G.daily(d, 0); assert.deepStrictEqual(a, b); assert.strictEqual(a.length, 5);
    for (const it of a) { kinds.add(it.k); assert.ok(['find', 'quiz', 'tune', 'eye', 'ab'].includes(it.k)); if (it.k === 'quiz') assert.ok(G.QUIZ[it.kind]); if (it.k === 'tune') assert.ok(G.TOYS[it.rule]); if (it.k === 'eye') assert.ok(G.eyeTask(G.rng(d), it.task)); } }
  assert.strictEqual(kinds.size, 5);
});

test('badges, rounds and pictures: every name the page asks for exists', () => {
  const app = read('src/app.js'), ids = [...app.match(/const BAD = \[([\s\S]*?)\];/)[1].matchAll(/\['([A-Za-z0-9]+)',/g)].map(m => m[1]);
  assert.ok(ids.length >= 12 && new Set(ids).size === ids.length); for (const id of ids) assert.ok(T.ui['b_' + id] && T.ui['bd_' + id], id);
  const gym = [...app.match(/const GYM = \[([\s\S]*?)\];\nSCREENS/)[1].matchAll(/\{ k: '([a-z]+)'(?:, key: '([a-z]+)')?(?:, kind: '([a-z]+)')?/g)].map(m => [m[1], m[2] || (m[3] ? 'quiz_' + m[3] : m[1])]);
  assert.ok(gym.length >= 15); const pics = app.match(/const PIC = \{([\s\S]*?)\n\};/)[1];
  for (const [k, key] of [...gym, ['', 'daily'], ['', 'sprint'], ['', 'free'], ['', 'lib']]) { if (k) for (const p of ['k_', 'd_', 'n_']) assert.ok(T.ui[p + key], p + key); if (k) assert.ok(T.ui['g_' + k], 'g_' + k); assert.ok(new RegExp(`\\n  ${key}: `).test('\n' + pics), `no picture for ${key}`); }
  for (const k of ['k_daily', 'k_sprint', 'k_free', 'q_aa2', 'vis_norm', 'vis_grey', 'vis_rg', 'gk_red', 'gk_ink', 'gk_blue', 'gk_yel', 'gk_text', 'boardT', 'boardS', 'freeTask', 'newText']) assert.ok(T.ui[k], k);
  assert.ok(T.opt.aa2.pass && T.opt.aa2.fail);
  const { ORDER } = require('../scripts/build.js'); for (const f of ['fx', 'play', 'drills', 'studio', 'app']) assert.ok(ORDER.includes(f), f); assert.ok(ORDER.indexOf('fx') < ORDER.indexOf('drills') && ORDER.indexOf('play') < ORDER.indexOf('app'));
});

test('the built page holds every source file', () => {
  const { ORDER } = require('../scripts/build.js'), html = read('index.html');
  for (const f of ORDER) assert.ok(html.includes(read(`src/${f}.js`).replace(/<\/script/gi, '<\\/script')), `${f}.js is stale in index.html: run node scripts/build.js`);
  assert.ok(html.includes(read('src/style.css'))); assert.ok(!/<script[^>]+src=|<link[^>]+stylesheet/.test(html), 'the page loads nothing from outside');
});

/* ---------- lessons: every test has one, with all its parts, and every question leads back to a plate ---------- */
for (const f of require('../scripts/build.js').ORDER.filter(f => f === 'lessons' || f === 'kit' || /^lesson-/.test(f))) require(`../src/${f}.js`);
const LS = globalThis.LESSONS, hasPlate = r => !!r && !!LS.T[r[0]] && LS.T[r[0]].plates.some(p => p.id === r[1]);
const DASH = /[\u2012-\u2015]|\s-\s|--/, YEAR = /\b(1[4-9]\d\d|20[0-2]\d)\b|\bAD \d{2,3}\b/, FIGS = ['pair', 'page', 'svg', 'toy', 'flip', 'swiss', 'dials', 'wheel', 'simul', 'era', 'duo', 'slide'];
const pairOk = (x, where) => { assert.ok(Array.isArray(x) && x.length === 2 && x[0] && x[1], `${where}: both languages`); assert.ok(x[0] === x[1] || CJK.test(x[1]), `${where}: no Chinese`); assert.ok(!DASH.test(x[0]) && !DASH.test(x[1]), `${where}: a dash in the text`); };
const svgOk = (s, where) => { assert.ok(s.w > 0 && s.h > 0 && s.body.length > 40, `${where}: empty drawing`); assert.ok(!/undefined|NaN/.test(s.body), `${where}: a broken number in the drawing`); assert.ok(!/<image|href=|url\(http/.test(s.body), `${where}: a drawing may not load a picture from outside`); };

test('every tested topic has a lesson with all its parts, in both languages', () => {
  const OLD = ['hier', 'align', 'space', 'type', 'letters', 'text', 'colour', 'contrast', 'grid', 'swiss', 'history'];
  for (const id of OLD) assert.ok(LS.ORDER.includes(id), `the lesson ${id} is still there, so nothing a player has read is lost`);
  assert.deepStrictEqual(LS.PARTS, ['idea', 'how', 'why', 'measure', 'break', 'real', 'miss', 'look']);
  for (const ch of LS.CHAPTERS) { const step = LS.chapterTest(ch.id, G.rng(5)), tops = step.items.map(it => it.topic); assert.strictEqual(tops.length, 10, ch.id + ' chapter test'); assert.ok(tops.every(x => ch.ids.includes(x)) && new Set(tops).size === Math.min(10, ch.ids.length), ch.id + ': the questions of a chapter test come from as many of its lessons as possible'); assert.deepStrictEqual(LS.of(step), LS.ORDER.filter(x => tops.includes(x))); }
  assert.strictEqual(LS.CHAPTERS.length, 7); for (const ch of LS.CHAPTERS) { pairOk(ch.n, ch.id + ' chapter'); pairOk(ch.sum, ch.id + ' chapter summary'); for (const id of ch.ids) assert.ok(LS.T[id], `chapter ${ch.id} names the lesson ${id}, which is not written`); }
  assert.deepStrictEqual(LS.ORDER, LS.CHAPTERS.flatMap(ch => ch.ids), 'the lessons come in the order of the chapters, and every lesson has a chapter');
  assert.ok(LS.ORDER.length >= 55, 'the game goes deep: 55 lessons or more');
  const pics = read('src/app.js').match(/const PIC = \{([\s\S]*?)\n\};/)[1];
  for (const id of LS.ORDER) { const T0 = LS.T[id], P = T0.plates, of = k => P.filter(p => p.k === k);
    pairOk(T0.n, id + ' name'); pairOk(T0.sum, id + ' summary'); assert.ok(new RegExp(`\\n  ${T0.pic}: `).test('\n' + pics), `${id}: no picture ${T0.pic}`);
    for (const k of ['k_t_', 'd_t_', 'n_t_']) pairOk(T.ui[k + id], k + id);
    assert.strictEqual(new Set(P.map(p => p.id)).size, P.length, `${id}: two plates share a name`);
    assert.strictEqual(P[0].k, 'idea', `${id} opens with the idea`); assert.strictEqual(P[P.length - 1].k, 'look', `${id} ends with what to look for`);
    for (const k of ['idea', 'how', 'why', 'measure', 'break', 'real', 'miss', 'look']) assert.ok(of(k).length >= 1, `${id}: no ${k} part`);
    assert.ok(P.length >= 10, `${id}: a lesson has ten pictures or more`); assert.ok(of('how').length >= 2, `${id}: the explanation needs more than one plate`);
    if (!OLD.includes(id) || T0.cards.length) { assert.ok(T0.cards.length >= (OLD.includes(id) ? 1 : 8), `${id}: too few picture questions`); assert.strictEqual(new Set(T0.cards.map(c => c.id)).size, T0.cards.length, `${id}: two questions share a name`); const R = G.rng(9);
      for (const c0 of T0.cards) for (let n = 0; n < (c0.make ? 8 : 1); n++) { const c = c0.make ? { ...c0, ...c0.make(R) } : c0, w = `${id} question ${c0.id}`, N = (c.pics || c.opts).length; assert.ok(P.some(p => p.id === c0.at), w + ': it must lead back to a picture of its lesson'); pairOk(c.q, w); pairOk(c.why, w + ' why'); assert.ok(N >= 2 && N <= 4 && c.a >= 0 && c.a < N, w + ': answers');
        for (const lang of [0, 1]) { if (c.pics) c.pics.forEach(f => svgOk(f(lang), w)); else { svgOk(c.fig(lang), w); c.opts.forEach(o => assert.ok(o[0] && o[1], w + ' answer')); } if (c.after) svgOk(c.after(lang), w); } (c.wrong || []).forEach(x => x && pairOk(x, w + ' wrong')); } }
    assert.ok(T0.test.items.length >= 5, `${id}: its test has five questions or more`); if (!OLD.includes(id)) assert.ok(T0.test.items.every(i => i.k === 'card' && i.topic === id), `${id}: a new lesson is tested by its own questions`);
    assert.ok(P.some(p => LS.LIVE.includes(p.fig.k)), `${id}: nothing to drag, switch or slide`);
    assert.ok(P.some(p => p.fig.k === 'pair' || p.fig.k === 'flip' || p.fig.k === 'duo' || p.fig.k === 'slide'), `${id}: no before and after`);
    assert.ok(of('look')[0].list && of('look')[0].list.length >= 3, `${id}: the list of what to look for`);
    for (const p of P) { const w = `${id}/${p.id}`; assert.ok(LS.PARTS.includes(p.k), w); pairOk(p.h, w + ' heading'); assert.ok(Array.isArray(p.p) && p.p.length + (p.list || []).length >= 1, w + ': a plate says something'); p.p.forEach((x, i) => pairOk(x, `${w} paragraph ${i + 1}`)); (p.list || []).forEach((x, i) => pairOk(x, `${w} list ${i + 1}`));
      if (p.rule) assert.ok(T.std(p.rule, 0) && T.std(p.rule, 1), w + ' standard');
      if (p.src) pairOk(p.src, w + ' source');
      if (p.k === 'real' && OLD.includes(id)) { assert.ok(p.src, w + ': a real example names its source'); assert.ok(YEAR.test(p.h[0] + p.p.map(x => x[0]).join(' ') + p.src[0]), w + ': a real example carries its year'); }
      const f = p.fig; assert.ok(f && FIGS.includes(f.k), w + ': every plate has a picture');
      for (const lang of [0, 1]) {
        if (f.k === 'pair') { const q = f.q(lang); assert.ok(!judge(q.bad, lang)[q.rule].ok, w + ': the weak page must fail its check'); assert.ok(judge(q.good, lang)[q.rule].ok, w + ': the strong page must pass its check'); }
        if (f.k === 'page') { const d = f.doc(lang); assert.ok(d.els.length && d.w && d.h, w); if (f.mark) assert.ok(judge(d, lang)[f.mark].els.length, w + ': nothing to mark'); }
        if (f.k === 'svg') svgOk(f.svg(lang), w);
        if (f.k === 'duo') { for (const g of f.good ? [f.bad, f.good] : [f.a, f.b]) svgOk(g(lang), w); if (!f.good) f.cap.forEach(x => pairOk(x, w + ' caption')); }
        if (f.k === 'slide') { pairOk(f.label, w + ' slider'); for (const v of [f.min, f.start, f.max]) { svgOk(f.svg(v, lang), w); if (f.read) { const r = f.read(v, lang); assert.ok(Array.isArray(r) ? r[1] : r, w + ': the slider says what it shows'); } } }
        if (f.k === 'toy') assert.ok(G.TOYS[f.rule], w);
        if (f.k === 'era') assert.ok(H.ERAS.some(e => e.id === f.era) && G.style(f.era, G.rng(3), lang).els.length, w);
        if (f.k === 'flip') { assert.ok(f.states.length >= 2, w); for (const s of f.states) { pairOk(s.n, w + ' switch'); assert.strictEqual([s.doc, s.svg, s.docs].filter(Boolean).length, 1, w); if (s.doc) assert.ok(s.doc(lang).els.length, w); if (s.svg) svgOk(s.svg(lang), w); if (s.docs) for (const d of s.docs) assert.ok(d(lang).els.length, w); if (s.mark) assert.ok(G.RULES.includes(s.mark), w); } } } } }
  for (const id of ['history', 'swiss', 'grid', 'colour']) assert.ok(LS.T[id].plates.length >= 11, `${id} is one of the fullest lessons`);
  assert.deepStrictEqual(H.ERAS.map(e => e.id).filter(e => !LS.T.history.plates.some(p => p.id === e)), [], 'every period has its own plate');
  assert.deepStrictEqual(LS.T.swiss.plates.find(p => p.id === 'missing').fig.states.map(s => s.key).sort(), [...G.SWISS].sort(), 'each Swiss habit can be seen missing');
  for (const k of LS.PARTS) pairOk(T.ui['p_' + k], 'p_' + k);
});

test('every question leads to a plate of a lesson, and every round to its lessons', () => {
  for (const r of G.RULES) assert.ok(hasPlate(LS.RULE[r]), `check ${r}`);
  for (const [f, v] of Object.entries(G.FLAWS)) for (const k of ['ab', 'find']) assert.ok(hasPlate(LS.ref({ k, rule: v.rule })), `flaw ${f}`);
  for (const r of Object.keys(G.TOYS)) assert.ok(hasPlate(LS.ref({ k: 'tune', rule: r })), `toy ${r}`);
  for (const kind of Object.keys(G.QUIZ)) { assert.ok(LS.QUIZ[kind], `quick question ${kind}`); for (let s = 1; s <= 120; s++) { const q = G.quiz(G.rng(s), kind), r = LS.ref({ k: 'quiz', kind, a: q.a }); assert.ok(hasPlate(r), `${kind} answer ${q.a}`); if (r[2]) assert.ok(G.SWISS.includes(r[2])); } }
  for (const e of H.ERAS) assert.deepStrictEqual(LS.ref({ k: 'quiz', kind: 'era', a: e.id }), ['history', e.id]);
  for (const task of ['align', 'gaps', 'centre', 'optical', 'spot']) assert.ok(hasPlate(LS.ref({ k: 'eye', task })), `eye ${task}`);
  for (const k of ['kern', 'hue', 'wheel', 'set']) assert.ok(hasPlate(LS.ref({ k })), `drill ${k}`);
  assert.strictEqual(LS.ref({ k: 'nothing' }), null); assert.strictEqual(LS.ref(null), null);
  const known = l => l.length >= 1 && l.every(id => LS.T[id]);
  /* the rounds of every job, of the practice room, of today's five and of the sprint */
  for (const j of JOBS) { assert.ok(LS.JOB[j.id], j.id); j.steps.forEach((s, i) => assert.ok(known(LS.of(s, j.id)), `${j.id} step ${i + 1}`)); }
  const app = read('src/app.js'), gym = new Function('return [' + app.match(/const GYM = \[([\s\S]*?)\];\nSCREENS/)[1] + ']')();
  assert.ok(gym.length >= 16); for (const s of gym) assert.ok(known(LS.of(s)), `practice round ${s.key || s.kind || s.k}`);
  for (let d = 20260101; d < 20260160; d = G.nextDay(d)) { const items = G.daily(d, 0); for (const it of items) assert.ok(known(LS.of(it)), `daily ${it.k}`); assert.ok(known(LS.of({ k: 'mix', items }))); }
  const dr = read('src/drills.js'), spk = [...dr.match(/SPK = \[([^\]]+)\]/)[1].matchAll(/'([a-z0-9]+)'/g)].map(m => m[1]);
  for (const k of spk) for (const id of k === 'ab' ? LS.of({ k: 'ab' }) : [LS.QUIZ[k === 'aa2' ? 'aa' : k][0]]) assert.ok(LS.SPRINT.includes(id), `the sprint asks about ${id}`);
  assert.deepStrictEqual(LS.of({ k: 'sprint' }), LS.ORDER.filter(id => LS.SPRINT.includes(id)));
  assert.deepStrictEqual(LS.TUNE, [...dr.match(/const TUNE = \[([^\]]+)\]/)[1].matchAll(/'([a-z]+)'/g)].map(m => m[1]), 'the slider round and its lessons name the same rules');
  /* a lesson's own test asks only what that lesson taught */
  for (const id of LS.ORDER) { const T0 = LS.T[id]; assert.strictEqual(T0.test.key, 't_' + id); assert.deepStrictEqual(LS.of(T0.test), [id]); assert.ok(T0.items.length >= 6, `${id}: a test of at least six questions`);
    for (const it of T0.items) { assert.deepStrictEqual(LS.of(it), [id], `${id}: a ${it.k} question from another lesson`);
      if (it.k === 'quiz') for (let s = 1; s <= 60; s++) assert.strictEqual(LS.ref({ k: 'quiz', kind: it.kind, a: G.quiz(G.rng(s), it.kind).a })[0], id);
      if (it.k === 'eye') assert.strictEqual(LS.ref({ k: 'eye', task: it.task })[0], id);
      if (it.k === 'tune') assert.strictEqual(LS.RULE[it.rule][0], id);
      if (it.k === 'ab' || it.k === 'find') for (const f of it.pool) assert.strictEqual(LS.RULE[G.FLAWS[f].rule][0], id); } }
});

test('the Swiss question: five habits on, one missing, and a fair set of answers', () => {
  const seen = new Set();
  for (let s = 1; s <= 300; s++) { const q = G.quiz(G.rng(s), 'swiss'); seen.add(q.a); assert.strictEqual(q.kind, 'swiss'); assert.strictEqual(q.opts.length, 4); assert.ok(q.opts.includes(q.a) && q.opts.every(o => G.SWISS.includes(o)) && new Set(q.opts).size === 4);
    if (!['type', 'scale', 'colour', 'grid'].includes(q.a)) assert.ok(!q.opts.includes('grid'), 'a page that left its left edge or its space also leaves the grid, so the grid is not offered there');
    for (const lang of [0, 1]) { assert.ok(T.fact(q, lang).includes(T.ui['sw_' + q.a][lang])); assert.ok(G.swissify({ ...Object.fromEntries(G.SWISS.map(k => [k, true])), [q.a]: false }, lang).els.length); } }
  assert.strictEqual(seen.size, 6); for (const k of G.SWISS) assert.ok(T.ui['sw_' + k] && T.ui['swd_' + k], k);
});

test('a lesson stands before every test, and reading counts', () => {
  const app = read('src/app.js'), play = read('src/play.js'), learn = read('src/learn.js'), dr = read('src/drills.js');
  assert.ok(!/c\.DR\(\)\.start\(/.test(play), 'the library starts its tests through the gate');
  assert.ok(/function startStep\(job, idx\) \{ const s = job\.steps\[idx\]; LE\.gate\(/.test(app)); assert.ok(/const startDaily = \(\) => \{[^\n]*LE\.gate\(/.test(app)); assert.ok(/const startSprint = \(\) => \{[^\n]*LE\.gate\(/.test(app)); assert.ok(/\$\$\('\[data-g\]'\)\.forEach\(b => b\.onclick = \(\) => test\(/.test(app));
  assert.ok(/hubRec\('learning-graphic-design', \[\[TX\.ui\.sLessons, /.test(app), 'lessons are a part of the shared record, and the first one');
  assert.ok(/read: \{\}, skip: \{\}, seen: \{\}/.test(app)); assert.ok(/if \(last\) c\.readLesson\(LZ\.id\)/.test(learn));
  assert.ok(/id="rl"/.test(dr) && /id="les"/.test(read('src/studio.js')), 'a lesson can be opened from every test');
  const { ORDER } = require('../scripts/build.js'); for (const f of ['lessons', 'lesson-layout', 'lesson-type', 'lesson-colour', 'lesson-swiss', 'learn']) assert.ok(ORDER.includes(f), f);
  assert.ok(ORDER.indexOf('jobs') < ORDER.indexOf('lessons') && ORDER.indexOf('lessons') < ORDER.indexOf('lesson-layout') && ORDER.indexOf('lesson-swiss') < ORDER.indexOf('drills') && ORDER.indexOf('learn') < ORDER.indexOf('app'));
});

test('real works: every packed picture and every link has its lesson, its maker and its source', () => {
  const O = require('../src/originals.js'), src = JSON.parse(read('art/sources.json')), links = JSON.parse(read('art/links.json')), CJK = /[\u4e00-\u9fff]/, DASH = /[\u2013\u2014]|\s-\s|--/;
  assert.strictEqual(O.T.length, src.length, 'src/originals.js is packed from art/sources.json: node scripts/originals.js'); assert.ok(src.length >= 20);
  const at = (a, w) => { const [id, p] = a.split('/'); assert.ok(LS.T[id] && LS.T[id].plates.some(x => x.id === p), `${w}: no lesson picture ${a}`); };
  for (const o of O.T) { const w = o.n[0]; o.at.forEach(a => at(a, w)); for (const k of ['also', 'later']) for (const a of o[k] || []) assert.ok(o.at.includes(a), `${w}: ${a} is in ${k} and not in at`);
    assert.ok(/^data:image\/webp;base64,/.test(o.d) && o.w > 200 && o.h > 100, w); assert.ok(o.lic && o.by[0] && o.by[1] && o.y[0], w); if (/^CC BY/.test(o.lic)) assert.ok(/^, ./.test(o.who || ''), `${w}: ${o.lic} without a name`);
    for (const v of [o.n, o.by, o.y, o.tab].filter(Boolean)) for (const s of v) assert.ok(!DASH.test(s), `${w}: a dash in "${s}"`); assert.ok(CJK.test(o.n[1]) || o.n[1] !== '', w); }
  for (const a of new Set(O.T.flatMap(o => o.at))) { const [id, p] = a.split('/'), L2 = O.of(id, p); assert.ok(L2.length <= 4, `${a}: too many originals`); if (L2.length > 1) for (const o of L2) assert.ok(o.tab, `${a}: ${o.n[0]} needs its own button text`); }
  for (const l of links) { l.at.forEach(a => at(a, l.n[0])); assert.ok(/^https:\/\//.test(l.url) && l.site); }
  assert.deepStrictEqual(O.LINKS, links);
});

test('every file that is packed can be read by the browser', () => { const vm = require('vm'); for (const f of require('../scripts/build.js').ORDER) assert.doesNotThrow(() => new vm.Script(read(`src/${f}.js`), { filename: f + '.js' }), f); });
