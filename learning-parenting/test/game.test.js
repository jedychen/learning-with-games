/* Little by Little: tests. Run from the game's folder:  node --test test/
   They load the same files the game is built from, so a mistake in an age, a source or a label fails here first. */
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), src = f => path.join(root, 'src', f), read = f => fs.readFileSync(f, 'utf8');
const LB = require(src('core.js')), STAGES = require(src('stages.js'));
const stageFiles = fs.readdirSync(path.join(root, 'src')).filter(f => /^stage-.+\.js$/.test(f)).sort();
for (const f of stageFiles) require(src(f));
for (const f of fs.readdirSync(path.join(root, 'src')).filter(f => /^try-.+\.js$/.test(f)).sort()) require(src(f));
const PIC = require(src('pics.js')), SOURCES = require(src('sources.js')); for (const f of fs.readdirSync(path.join(root, 'src')).filter(f => /^sources-.+\.js$/.test(f)).sort()) require(src(f));
const FIG = require(src('figs.js')), CODE = require(path.join(root, '..', 'shared', 'transfer.js')), CALLS = require(src('calls.js')), TEXT = require(src('text.js')), WHO = require(src('who.js'));
const live = STAGES.filter(s => !s.soon), byId = id => STAGES.find(s => s.id === id), clone = x => JSON.parse(JSON.stringify(x));
const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what}: ${a} is not within ${tol} of ${b}`);

test('the content meets every rule', () => { assert.deepEqual(LB.validate(STAGES, SOURCES, CALLS, PIC), []); });

test('8 months to 2 years is filled in; the other ages are marked as coming later', () => {
  assert.deepEqual(STAGES.map(s => s.id), ['0-8', '8-12', '12-18', '18-24', '24-36', '36-60']);
  assert.deepEqual(live.map(s => s.id), ['8-12', '12-18', '18-24']);
  assert.equal(STAGES[0].from, 0); assert.equal(STAGES[STAGES.length - 1].to, 60);
  for (const s of STAGES.filter(x => x.soon)) { assert.ok(Array.isArray(s.will) && s.will.length >= 3, `${s.id} says what will come`); for (const w of s.will) assert.equal(LB.pairErr(w), '', `${s.id} "${w[0]}"`); assert.ok(!s.moments, `${s.id} has no content yet`); }
  for (const s of live) { assert.ok(!s.will); assert.ok(s.moments.length >= 8 && s.toys.length >= 5 && s.cards.length >= 13 && s.check.length >= 6 && s.dos.length >= 6 && s.marks.length >= 1, s.id); }
});

test('an age is content, not code: filling in a placeholder needs only LBL_STAGE', () => {
  const copy = clone(STAGES), model = clone(byId('8-12')), i = copy.findIndex(s => s.id === '24-36');
  const reId = o => JSON.parse(JSON.stringify(o).replace(/"(m8|t8|c8|d8|k9|k12)-/g, '"x$1-'));
  const filled = { ...copy[i], ...reId({ intro: model.intro, pic: model.pic, moments: model.moments, toys: model.toys, cards: model.cards, dos: model.dos, marks: model.marks.map((g, k) => ({ ...g, at: 30 + k })), check: model.check }), soon: false }; delete filled.will; copy[i] = filled;
  assert.deepEqual(LB.validate(copy, SOURCES, CALLS, PIC), []); assert.equal(LB.live(copy).length, 4);
  assert.ok(require(path.join(root, 'scripts', 'build.js')).STAGES.every(f => /^stage-.+\.js$/.test(f)), 'the build finds ages by file name');
});

test('the checker catches what it is there to catch', () => {
  const bad = (change, want) => { const st = clone(STAGES), so = clone(SOURCES), ca = clone(CALLS); change(st, so, ca); const errs = LB.validate(st, so, ca, PIC); assert.ok(errs.some(e => want.test(e)), `expected ${want}, got ${errs.slice(0, 3).join(' | ') || 'no error'}`); };
  const s1 = st => st.find(s => s.id === '12-18'), toy = (st, kind) => st.flatMap(s => s.toys || []).find(t => t.kind === kind);
  bad(st => { s1(st).cards[0].one[0] += ' Give 5 mg at night.'; }, /dose/);
  bad(st => { s1(st).cards[0].one[1] += '每次 5 毫克。'; }, /dose/);
  bad(st => { s1(st).moments[0].t[0] = 'Milk \u2014 three bottles'; }, /dash/);
  bad(st => { s1(st).moments[0].t[1] = 'Three bottles'; }, /no Chinese/);
  bad(st => { s1(st).moments[0].opts[1].v = 'best'; }, /best/);
  bad(st => { s1(st).moments[0].card = 'nope'; }, /card/);
  /* something to try with her says what it is for, where, how long, what it needs, what it builds, when to stop, and where the advice comes from */
  bad(st => { s1(st).dos[0].aims = ['maths']; }, /aims/); bad(st => { s1(st).dos[0].aims = []; }, /aims/); bad(st => { s1(st).dos[0].where = 'garden'; }, /where/); bad(st => { s1(st).dos[0].mins = 0; }, /mins/);
  bad(st => { delete s1(st).dos[0].need; }, /need/); bad(st => { delete s1(st).dos[0].stop; }, /stop/); bad(st => { delete s1(st).dos[0].builds; }, /builds/); bad(st => { s1(st).dos[0].src = []; }, /no source/); bad(st => { s1(st).dos[0].pic = ['room', 'unicorn']; }, /picture/);
  bad(st => { s1(st).dos = s1(st).dos.filter(d => !d.aims.includes('dance')); }, /things to try for dance/);
  bad(st => { s1(st).cards[0].src = ['nope']; }, /unknown source/);
  bad((st, so) => { so['who-growth'].url = 'http://example.org'; }, /https/);
  bad(st => { s1(st).cards = s1(st).cards.filter(c => c.topic !== 'teeth'); }, /teeth/);
  bad(st => { s1(st).moments[1].id = s1(st).moments[0].id; }, /used twice/);
  bad(st => { const m = s1(st).moments; [m[0].time, m[1].time] = [m[1].time, m[0].time]; }, /time|order/);
  bad(st => { toy(st, 'sort').data.cards[0].b = 9; }, /no such bin/);
  bad(st => { const a = toy(st, 'windows').data.asks[0]; a.a = (a.a + 1) % 3; }, /answer should be/);
  bad(st => { for (const k of toy(st, 'chart').data.kids) k.see = true; }, /exactly one/);
  bad(st => { delete s1(st).check[0].card; delete s1(st).check[0].src; }, /sources its answer comes from/);
  bad(st => { s1(st).check[0].card = 'c8-feed'; }, /not in this age/);
  bad(st => { s1(st).check[0].src = ['nope']; }, /unknown source/);
  bad(st => { s1(st).moments[0].opts[0].src = ['nope']; }, /unknown source/);
  bad(st => { delete s1(st).toys[0].card; delete s1(st).toys[0].src; }, /card or its own sources/);
  /* the rules that came with pictures, fuller reasons and the home setting */
  bad(st => { delete s1(st).cards[0].fig; }, /needs a figure/);
  bad(st => { s1(st).cards[0].icon = 'nothing-like-this'; }, /needs icon/);
  bad(st => { s1(st).cards[0].ico = []; }, /one picture name for each point/);
  bad(st => { s1(st).cards[0].says = s1(st).cards[0].says.slice(0, 1); }, /needs says/);
  bad(st => { for (const c of s1(st).cards) delete c.home; }, /need home/);
  bad(st => { s1(st).moments[0].opts[2].why = ['Too short.', '太短。']; }, /too short/);
  bad(st => { delete s1(st).moments[0].opts[1].src; }, /no source/);
  bad(st => { delete s1(st).moments[0].opts[1].pic; }, /picture/);
  bad(st => { s1(st).moments[0].opts[1].pic = ['room', 'dragon@100,100']; }, /picture/);
  bad(st => { delete s1(st).check[0].not; }, /needs not/);
  bad(st => { const c = s1(st).cards.find(x => x.fig.k === 'yesno'); c.fig.yes = []; }, /fig/);
  bad(st => { toy(st, 'cues').data.turns[0].a = 9; }, /no such thing to do/);
  bad(st => { const r = toy(st, 'dress').data.rounds[0]; r.lo = 99; r.hi = 99; }, /dress|round|no way/);
});

test('every label the game asks for exists in both languages', () => {
  const used = new Set(), starts = new Set(); for (const f of ['app.js', 'toys.js']) for (const m of read(src(f)).matchAll(/\bt\('([A-Za-z0-9_]+)'( \+)?/g)) (m[2] ? starts : used).add(m[1]);
  assert.ok(used.size > 150, 'found the labels');
  for (const k of used) assert.ok(TEXT.ui[k], `label "${k}" is missing`);
  for (const k of starts) assert.ok(Object.keys(TEXT.ui).some(x => x.startsWith(k) && x !== k), `labels that start with "${k}" are missing`);
  for (const m of read(src('app.js')).matchAll(/\['([a-z0-9]+)', '[a-z:@0-9.,-]+', \(\) =>/g)) assert.ok(TEXT.ui['k_' + m[1]], `keepsake label k_${m[1]}`);
  for (const [k, p] of Object.entries(TEXT.ui)) { assert.ok(Array.isArray(p) && p.length === 2 && p[0] && p[1], `label ${k} is a pair`); assert.ok(!/—|–|--/.test(p[0] + p[1]), `label ${k} has a dash`); assert.ok(!/[\u4e00-\u9fff]/.test(p[0]), `label ${k}: Chinese in the English`); }
  for (const id of ['rule_sleep', 'rule_naps', 'rule_active', 'rule_strap', 'rule_screen']) assert.ok(TEXT.ui[id], id);
  for (const t of LB.TOPICS) assert.equal(LB.pairErr(t.n), '', `topic ${t.id}`);
});

test('every source is a real address from a named body, and every one is used', () => {
  const used = new Set(['who-growth']); for (const s of live) { for (const c of s.cards) c.src.forEach(x => used.add(x)); for (const g of s.marks) g.src.forEach(x => used.add(x)); for (const m of s.moments) for (const o of m.opts) (o.src || []).forEach(x => used.add(x)); for (const y of s.toys) (y.src || []).forEach(x => used.add(x)); for (const q of s.check) (q.src || []).forEach(x => used.add(x)); } for (const c of CALLS) (c.src || []).forEach(x => used.add(x));
  for (const id of used) assert.ok(SOURCES[id], `source ${id} exists`);
  for (const [id, s] of Object.entries(SOURCES)) { assert.match(s.url, /^https:\/\/[a-z0-9.-]+\.[a-z]{2,}\//, id); assert.ok(s.org, id); }
  const orgs = new Set(Object.values(SOURCES).map(s => s.org)); for (const o of ['WHO', 'AAP', 'CDC', 'NHS']) assert.ok([...orgs].some(x => x.includes(o)), `a source from ${o}`);
  assert.ok(used.size >= 90, `${used.size} sources are cited`);
});

test('every explanation can show where it comes from', () => {
  for (const s of live) { const card = id => s.cards.find(c => c.id === id);
    for (const m of s.moments) assert.ok(card(m.card).src.length, `${m.id}: the card behind it has sources`);
    for (const y of s.toys) assert.ok((y.src || card(y.card).src).length, `${y.id} has sources`);
    s.check.forEach((q, i) => assert.ok((q.src || card(q.card).src).length, `${s.id} check ${i} has sources`)); }
  const app = read(src('app.js')); assert.ok(app.includes('srcChips(o.src)') && app.includes('srcChips(y.src') && app.includes('srcChips(q.src'), 'moments, pieces and check-up answers draw their source chips');
});

test('"when to call" covers every level and every age that is filled in', () => {
  for (const lv of ['now', 'today', 'visit']) assert.ok(CALLS.filter(c => c.level === lv).length >= 5, lv);
  for (const c of CALLS) { assert.equal(LB.pairErr(c.t), '', c.id); assert.ok(c.from < c.to, c.id); }
  for (const m of [8, 12, 18, 23]) assert.ok(CALLS.filter(c => c.level === 'now' && c.from <= m && c.to > m).length >= 8, `emergency lines at ${m} months`);
  for (const s of live) assert.ok(s.cards.filter(c => c.call).length >= 6, `${s.id}: cards say when to see a doctor`);
  for (const s of live) assert.ok(s.cards.filter(c => c.differ).length >= 4, `${s.id}: cards say where the health bodies differ`);
});

test('no medicine amounts anywhere, and no dashes, in any text of any age', () => {
  const walk = (o, at) => { if (typeof o === 'string') { assert.ok(!/\d\s?(mg|mcg|ml\/kg|IU)\b|毫克|微克/.test(o), `dose at ${at}: ${o.slice(0, 60)}`); assert.ok(!/—|–/.test(o), `dash at ${at}: ${o.slice(0, 60)}`); } else if (Array.isArray(o)) o.forEach((x, i) => walk(x, `${at}[${i}]`)); else if (o && typeof o === 'object') for (const k of Object.keys(o)) walk(o[k], `${at}.${k}`); };
  walk(STAGES, 'ages'); walk(CALLS, 'calls'); walk(TEXT, 'text');
});

test('the growth numbers are the WHO standards for girls', () => {
  near(LB.valOf('w', 12, 0), 8.95, .03, 'weight at 12 months'); near(LB.valOf('w', 24, 0), 11.48, .03, 'weight at 24 months'); near(LB.valOf('w', 8, 0), 7.95, .05, 'weight at 8 months');
  near(LB.valOf('h', 12, 0), 74.0, .1, 'length at 12 months'); near(LB.valOf('h', 18, 0), 80.7, .1, 'length at 18 months'); near(LB.valOf('h', 24, 0), 86.4, .1, 'length at 24 months');
  near(LB.valOf('w', 12, LB.Z[3]), 7.1, .1, '3rd line at 12 months'); near(LB.valOf('w', 12, LB.Z[97]), 11.3, .15, '97th line at 12 months'); near(LB.valOf('w', 24, LB.Z[85]), 13.1, .15, '85th line at 24 months');
  for (const k of ['w', 'h']) { assert.ok(WHO[k].length >= 61, `${k} runs to five years`); for (let m = 0; m <= 60; m += 6) for (const z of [-2, -1, 0, 1, 2]) near(LB.zOf(k, m, LB.valOf(k, m, z)), z, 1e-6, 'there and back'); for (let m = 1; m <= 60; m++) assert.ok(LB.valOf(k, m, 0) > LB.valOf(k, m - 1, 0), `${k} grows at ${m}`); }
  near(LB.pctOf(0), 50, .01, 'middle'); near(LB.pctOf(LB.Z[3]), 3, .05, '3rd'); near(LB.pctOf(LB.Z[97]), 97, .05, '97th');
  assert.deepEqual([1, 5, 50, 90, 99].map(LB.band), [0, 1, 2, 3, 4]);
  assert.ok(LB.measureOk('w', 9.6) && !LB.measureOk('w', 9600) && !LB.measureOk('h', 30) && !LB.measureOk('w', NaN));
});

test('the chart toys tell the truth about their girls', () => {
  for (const s of live) for (const y of s.toys.filter(t => t.kind === 'chart')) { const d = y.data, pct = (m, x) => LB.pctOf(LB.zOf(d.k, m, x));
    for (const k of d.kids) { const a = pct(...k.pts[0]), b = pct(...k.pts[k.pts.length - 1]), moved = Math.abs(LB.zOf(d.k, ...k.pts[0]) - LB.zOf(d.k, ...k.pts[k.pts.length - 1]));
      if (k.see) assert.ok(moved > 1.2 || b < 3 || b > 97, `${y.id}: the girl to see moves across the lines (${a.toFixed(0)} to ${b.toFixed(0)})`);
      else { assert.ok(moved < .7, `${y.id}: "${k.n[0]}" keeps to her line (${a.toFixed(0)} to ${b.toFixed(0)})`); assert.ok(b >= 3 && b <= 97, `${y.id}: "${k.n[0]}" stays inside the outer lines`); } } }
});

test('ages are counted the way people say them', () => {
  const a = (b, t, e) => LB.age(b, t, e);
  assert.deepEqual([a('2025-01-15', '2026-01-15').m, a('2025-01-15', '2026-01-15').d], [12, 0]);
  assert.deepEqual([a('2025-01-15', '2026-01-14').m, a('2025-01-15', '2026-01-14').d], [11, 30]);
  assert.deepEqual([a('2025-01-31', '2025-02-28').m, a('2025-01-31', '2025-02-28').d], [1, 0]);
  assert.deepEqual([a('2024-02-29', '2025-02-28').m], [12]);
  assert.equal(a('2026-05-01', '2026-04-01'), null); assert.equal(a('2026-02-30', '2026-04-01'), null); assert.equal(a('', '2026-04-01'), null);
  const early = a('2025-01-15', '2026-01-15', 8); assert.ok(early.isCorrected); near(early.corrected, early.months - 56 / LB.MONTH, 1e-9, 'eight weeks early');
  assert.ok(!a('2025-01-15', '2026-01-15', 2).isCorrected, 'under 3 weeks early is not corrected'); assert.ok(!a('2023-01-15', '2026-01-15', 8).isCorrected, 'not after 2 years');
  assert.equal(LB.stageAt(STAGES, 9.5).id, '8-12'); assert.equal(LB.stageAt(STAGES, 12).id, '12-18'); assert.equal(LB.stageAt(STAGES, 23.9).id, '18-24'); assert.equal(LB.stageAt(STAGES, 3).id, '0-8'); assert.equal(LB.stageAt(STAGES, 61), null);
});

test('the day planner starts wrong and can be put right', () => {
  for (const s of live) for (const y of s.toys.filter(t => t.kind === 'day')) { const d = y.data; assert.ok(LB.dayRules(d.rule, d.start).some(r => !r.ok), y.id);
    const good = { ...clone(d.start), bed: 19.5, wake: 6.5, naps: d.start.naps.map(() => 1), active: 180, strap: 45, screen: 0 }; assert.ok(LB.dayRules(d.rule, good).every(r => r.ok), `${y.id}: a good day passes`); }
  assert.equal(LB.nightHours(19.5, 6.5), 11); assert.equal(LB.sleepHours({ bed: 22, wake: 6.5, naps: [.5, .5] }), 9.5); assert.equal(LB.clock(19.5), '19:30'); assert.equal(LB.clock(24.25), '0:15');
});

test('progress, the order of play and the ranks', () => {
  const M = { mom: {}, toy: {}, chk: {} }; assert.equal(LB.progress(M, STAGES).pct, 0); assert.deepEqual(LB.nextUp(M, STAGES, null), { k: 'mom', id: live[0].moments[0].id, stage: '8-12' });
  assert.equal(LB.nextUp(M, STAGES, 20).stage, '18-24', 'her own age comes first'); assert.equal(LB.nextUp(M, STAGES, 30).stage, '8-12', 'an age that is not written yet falls back to the start');
  let n = 0; for (let it; (it = LB.nextUp(M, STAGES, 13)) && n < 300; n++) { if (it.k === 'mom') M.mom[it.id] = 2; else if (it.k === 'toy') M.toy[it.id] = 3; else M.chk[it.id] = LB.PASS; }
  assert.equal(n, live.reduce((a, s) => a + s.moments.length + s.toys.length + 1, 0)); const p = LB.progress(M, STAGES); assert.equal(p.pct, 1); assert.equal(p.stars, p.starMax);
  for (const s of live) { const tr = LB.trail(s); assert.equal(tr[tr.length - 1].k, 'check'); assert.equal(new Set(tr.map(x => x.k + x.id)).size, tr.length); assert.equal(LB.stagePct(M, s), 1); }
  assert.equal(LB.stagePct(M, STAGES[0]), 0); assert.equal(LB.rank(0).i, 0); assert.equal(LB.rank(1e6).i, LB.RANKS.length - 1); assert.deepEqual([0, 1, 2, 3, 9].map(LB.stars), [3, 2, 2, 1, 1]);
  M.chk[live[0].id] = LB.PASS - 1; assert.ok(LB.progress(M, STAGES).pct < 1, 'a check-up below the pass mark does not count');
});

test('a question finds its answer, in either language', () => {
  const ix = LB.findIndex(STAGES, CALLS), find = (q, st) => LB.search(ix, q, st), text = x => x.p[0] + ' ' + x.p[1];
  assert.ok(ix.length > 350, `${ix.length} things can be found`);
  for (const [en, zh] of TEXT.quick) { assert.ok(find(en).length >= 2, `"${en}" finds answers`); assert.ok(find(zh).length >= 2, `"${zh}" finds answers`); assert.equal(LB.pairErr([en, zh]), '', en); }
  assert.ok(find('can she have honey?').every(x => /honey/i.test(text(x))) && find('can she have honey?').length >= 2, 'a whole question works');
  assert.deepEqual(find('她可以吃蜂蜜吗').map(x => x.id), find('蜂蜜').map(x => x.id), 'a whole question in Chinese works');
  assert.ok(find('nap').every(x => /\bnaps?\b/i.test(x.hay)), '"nap" does not find "nappy"'); assert.ok(find('tooth').some(x => /toothpaste/i.test(text(x))), 'a longer word matches from its start');
  assert.deepEqual(find('diaper').map(x => x.id), find('nappy').map(x => x.id), 'American and British words find the same'); assert.deepEqual(find('发热').map(x => x.id), find('发烧').map(x => x.id));
  for (const q of ['', ' ', 'a', 'the', 'can she', '她', 'qqzzxx']) assert.deepEqual(find(q), [], `"${q}" finds nothing`);
  const fever = find('fever', '12-18'); assert.equal(fever[0].k, 'call', 'the "when to call" list comes first'); const cards = fever.filter(x => x.k === 'card'); assert.equal(cards[0].stage, '12-18', 'her own age comes before the others');
  assert.ok(find('fever rash').every(x => /fever/i.test(x.hay) && /rash/i.test(x.hay)), 'every word has to be there');
  assert.ok(find('honey qqzzxx').length >= 2, 'if nothing has every word, the best match is shown');
  for (const g of LB.ALIAS) assert.ok(g.some(w => find(w).length), `the words ${g.join(', ')} find something`);
  assert.ok(find('screen').every(x => /\bscreens?\b|屏幕/i.test(x.hay)), '"screen" does not find "screening"'); assert.ok(find('铁').every(x => /(^|[^磁])铁/.test(x.hay) || /\biron/i.test(x.hay)), '铁 does not find 磁铁');
  assert.doesNotThrow(() => find('a.b (c) [d] *e+ \\ ?'), 'odd signs do not break the search');
});

test('every picture draws, in both languages', () => {
  let n = 0;
  const draw = (spec, o, at) => { assert.equal(LB.sceneErr(spec, PIC), '', `${at}: ${JSON.stringify(spec).slice(0, 80)}`); for (const it of spec.slice(1)) if (Array.isArray(it) && it[0] === 'say') assert.equal(LB.pairErr(it[1]), '', `${at}: speech bubble`);
    for (const lang of [0, 1]) { const svg = PIC.scene(spec, lang, o); assert.ok(svg.startsWith('<svg') && svg.endsWith('</svg>'), at); assert.ok(!/undefined|NaN|\[object/.test(svg), `${at}: broken drawing`); n++; } };
  for (const s of STAGES) { if (s.pic) draw(s.pic, {}, s.id); if (s.soon) continue;
    for (const m of s.moments) { draw(m.pic, { time: m.time }, m.id); if (m.picEnd) draw(m.picEnd, {}, m.id + ' end'); m.opts.forEach((o, k) => draw(o.pic, {}, `${m.id} choice ${k + 1}`)); }
    for (const c of s.cards) if (c.fig.k === 'scene') draw(c.fig.pic, {}, c.id);
    for (const d of s.dos) draw(d.pic, {}, d.id);
    for (const y of s.toys) { if (y.kind === 'rally' || y.kind === 'cues') for (const u of y.data.turns) { draw(u.pic, {}, y.id); if (u.picEnd) draw(u.picEnd, {}, y.id + ' end'); }
      if (y.kind === 'dress') for (const r of y.data.rounds) for (const f of ['smile', 'hot', 'flat', 'yum', 'hmm']) draw([r.bg || 'room', `baby:sit:${f}@160,164`], {}, y.id);
      if (y.kind === 'room') { const d = y.data; draw([d.bg, ...d.items, ...d.spots.flatMap(x => x.show || [])], { w: 480, h: 270 }, y.id); draw([d.bg, ...d.items, ...d.spots.flatMap(x => x.fixed || x.show || [])], { w: 480, h: 270 }, y.id + ' fixed');
        for (const sp of d.spots) { const [x, yy, w, h] = sp.at; assert.ok(x >= 0 && yy >= 0 && x + w <= 480 && yy + h <= 270, `${y.id}: spot "${sp.n[0]}" is inside the picture`); } } } }
  assert.ok(n > 400, `${n} drawings`);
  for (const name of PIC.names()) { const svg = PIC.icon(name, 40); assert.ok(svg.startsWith('<svg') && !/undefined|NaN/.test(svg), `icon ${name}`); }
  assert.ok(PIC.names().length >= 140, 'the picture kit');
});

test('every guide card explains itself with a picture, and says what each source says', () => {
  const kinds = new Set(); let figs = 0;
  for (const s of live) { for (const c of s.cards) { kinds.add(c.fig.k);
      for (const lang of [0, 1]) { const h = FIG.html(c.fig, lang); assert.ok(new RegExp(`^<(div|ol|ul|figure) class="fig ${c.fig.k}`).test(h) && h.length > 150 && (c.fig.k === 'day' || c.fig.k === 'range' || h.includes('<svg')), `${c.id}: figure draws`); assert.ok(!/undefined|NaN|\[object/.test(h), `${c.id}: broken figure`); figs++; }
      assert.ok(PIC.names().includes(c.icon), `${c.id}: icon`); assert.equal(c.ico.length, c.pts.length, `${c.id}: one picture per point`);
      assert.ok(c.says.length >= 2, `${c.id}: says`); for (const y of c.says) { assert.ok(SOURCES[y.src], `${c.id}: says names a source`); assert.ok(c.src.includes(y.src), `${c.id}: "${y.src}" is among the card's sources`); assert.equal(LB.pairErr(y.t), '', c.id); } }
    assert.ok(s.cards.filter(c => c.home).length >= 5, `${s.id}: cards that meet the way many families do it`);
    for (const m of s.moments) for (const o of m.opts) assert.ok(o.why[0].length >= 110 && o.src.length, `${m.id}: a full reason with its source for every choice`);
    for (const q of s.check) assert.equal(Object.keys(q.not).length, q.opts.length - 1, `${s.id}: a reason for every wrong answer`); }
  assert.ok(kinds.size >= 5, `figure kinds used: ${[...kinds].join(' ')}`); assert.ok(figs >= 80);
  const used = new Set(live.flatMap(s => s.toys.map(t => t.kind))); for (const k of ['cues', 'dress']) assert.ok(used.has(k), `a "${k}" piece exists`);
});

test('the quick round deals picture cards that belong clearly on one side', () => {
  const deck = LB.deck(STAGES); assert.ok(deck.length >= 60, `${deck.length} cards in the deck`);
  for (const x of deck) { assert.equal(LB.pairErr(x.n), '', x.card); assert.ok(PIC.names().includes(x.icon), `${x.card}: ${x.icon}`); assert.equal(typeof x.yes, 'boolean'); }
  /* the same words never sit on both sides */
  const side = {}; for (const x of deck) { const k = x.n[0].toLowerCase(); assert.ok(side[k] == null || side[k] === x.yes, `"${x.n[0]}" is on both sides`); side[k] = x.yes; }
  const r = LB.round(deck, 10, LB.rng(7), '12-18'); assert.equal(r.length, 10); assert.equal(new Set(r.map(x => x.n[0] + x.card)).size, 10, 'no card twice');
  assert.ok(r.filter(x => x.stage === '12-18').length >= 5, 'her own age comes first'); assert.ok(r.some(x => x.yes) && r.some(x => !x.yes), 'both sides appear');
  assert.deepEqual(LB.round(deck, 10, LB.rng(7), '12-18').map(x => x.n[0]), r.map(x => x.n[0]), 'the same seed deals the same round');
});

test('a progress code carries one game, and only that game, to another browser', async () => {
  const store = init => { const m = new Map(Object.entries(init || {})); return { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => { m.delete(k); }, keys: () => [...m.keys()].sort() }; };
  const mine = JSON.stringify({ v: 1, xp: 40, mom: { 'm8-a': 2 }, fav: { 'mom:m8-a': { at: 1, note: '记一笔 note' } } }), a = store({ 'little-by-little': mine, 'lwg:learning-parenting': '{"v":1}', 'square-one': '{"x":1}', other: 'private' });
  assert.deepEqual(CODE.GAMES['learning-parenting'].keys, ['little-by-little']); assert.deepEqual(Object.keys(CODE.GAMES).sort(), ['learning-graphic-design', 'learning-gym', 'learning-linear-algebra', 'learning-logo-design', 'learning-parenting', 'learning-philosophy', 'learning-stock']);
  const code = await CODE.make(['learning-parenting'], a); assert.match(code, /^LWG[01]-[A-Za-z0-9_-]+-[A-Za-z0-9]{4}$/); assert.ok(!code.includes('private'));
  const r = await CODE.read(`  ${code.slice(0, 40)}\n${code.slice(40)} `); assert.ok(r.ok, 'spaces and line breaks from a chat app do no harm'); assert.deepEqual(r.games, ['learning-parenting']);
  const b = store({ 'square-one': '{"keep":1}', 'little-by-little': '{"old":1}' }); assert.deepEqual(CODE.apply(r, ['learning-parenting'], b), ['learning-parenting']);
  assert.equal(b.getItem('little-by-little'), mine, 'the save arrives whole, notes and Chinese included'); assert.equal(b.getItem('square-one'), '{"keep":1}', 'another game is left alone'); assert.ok(b.getItem('lwg-before-code').includes('old'), 'what was replaced is kept once');
  /* a code for every game, entered inside one game, still touches only that game */
  const all = await CODE.read(await CODE.make(null, a)); assert.deepEqual(all.games.sort(), ['learning-linear-algebra', 'learning-parenting']); const c = store({ 'square-one': '{"keep":1}' }); CODE.apply(all, ['learning-parenting'], c); assert.equal(c.getItem('square-one'), '{"keep":1}'); assert.equal(c.getItem('little-by-little'), mine);
  for (const [bad, why] of [['', 'empty'], ['hello', 'shape'], [code.slice(0, -1) + (code.slice(-1) === 'A' ? 'B' : 'A'), 'broken'], [code.slice(0, 20) + code.slice(21), 'broken'], [(b9 => b9 + '-' + CODE.mark(b9))(code.replace(/^LWG\d/, 'LWG9').slice(0, -5)), 'newer']]) assert.equal((await CODE.read(bad)).why, why, `"${bad.slice(0, 12)}"`);
  assert.equal((await CODE.read(await CODE.make(['learning-parenting'], store()).catch(() => ''))).ok, false, 'nothing to carry from an empty browser');
  for (const [k, p] of Object.entries(CODE.T)) { assert.ok(p[0] && /[\u4e00-\u9fff]/.test(p[1]) && !/[\u4e00-\u9fff]/.test(p[0]), `window label ${k}`); assert.ok(!/—|–|--/.test(p[0] + p[1]), `window label ${k} has a dash`); }
  const app = read(src('app.js')); assert.ok(app.includes("LWG_CODE.open({ folder: 'learning-parenting'"), 'Settings opens the window for this game alone');
});

test('everything that teaches can be saved: moments, hands-on pieces, guide cards and check-up questions', () => {
  const app = read(src('app.js')); for (const k of ["favBtn('mom:' + m.id)", "favBtn('toy:' + y.id)", "favBtn('card:' + c.id)", "favBtn('do:' + d.id)", 'favBtn(`chk:${s.id}:${quiz.i}`)']) assert.ok(app.includes(k), `a save button: ${k}`);
  const LABEL = { mom: 'savedMom1', toy: 'savedToy1', card: 'savedCard1', chk: 'savedChk1', do: 'savedDo1' };
  for (const k of Object.keys(LABEL)) { assert.ok(app.includes(`if (k === '${k}')`), `the collection knows "${k}"`); assert.ok(TEXT.ui[LABEL[k]], LABEL[k]); }
  /* a saved hands-on piece keeps its answers: every kind of piece has something to list */
  const kinds = new Set(live.flatMap(s => s.toys.map(t => t.kind))); for (const k of kinds) assert.ok(app.includes(`y.kind === '${k}'`), `a saved "${k}" piece lists what it teaches`);
});

test('try with her: every activity can be found by her age and by what it is for', () => {
  const blank = LB.tryBlank(), all = LB.tryList(STAGES, blank), n = f => LB.tryList(STAGES, { ...blank, ...f }).length;
  assert.equal(all.length, live.reduce((a, s) => a + s.dos.length, 0)); assert.ok(all.length >= 70, `${all.length} activities`);
  assert.deepEqual(LB.AIMS.slice(0, 3).map(a => a.id), ['music', 'dance', 'sport'], 'music, dance and sport come first');
  /* a real choice at every age: at least 5 each for music, dance and sport, at least 3 for every other purpose */
  for (const s of live) for (const a of LB.AIMS) assert.ok(n({ age: s.id, aims: [a.id] }) >= (a.main ? 5 : 3), `${s.id} ${a.id}: ${n({ age: s.id, aims: [a.id] })}`);
  /* the ages add up, and so do the purposes: everything has at least one */
  assert.equal(live.reduce((a, s) => a + n({ age: s.id }), 0), all.length); assert.equal(n({ aims: LB.AIMS.map(a => a.id) }), all.length);
  /* two purposes mean either one */
  const m = n({ aims: ['music'] }), d = n({ aims: ['dance'] }), both = all.filter(x => x.d.aims.includes('music') && x.d.aims.includes('dance')).length; assert.equal(n({ aims: ['music', 'dance'] }), m + d - both);
  /* indoors takes what can be done either way; so does outdoors */
  assert.equal(n({ where: 'in' }), all.filter(x => x.d.where !== 'out').length); assert.equal(n({ where: 'out' }), all.filter(x => x.d.where !== 'in').length); assert.ok(n({ where: 'out' }) >= 15 && n({ where: 'in' }) >= 40);
  assert.equal(n({ bare: 1 }), all.filter(x => !x.d.need.length).length); assert.equal(n({ quick: 1 }), all.filter(x => x.d.mins <= LB.QUICK).length); assert.ok(n({ bare: 1 }) >= 15 && n({ quick: 1 }) >= 30);
  /* the practical data is real for every activity */
  for (const { d } of all) { assert.ok(LB.WHERE.includes(d.where) && Number.isInteger(d.mins) && Array.isArray(d.need), d.id); assert.ok(d.aims.length >= 1 && d.aims.length <= 3, d.id); assert.ok(d.src.length >= 1 && d.src.every(x => SOURCES[x]), d.id); }
  /* whatever is chosen, an empty answer always points somewhere that is not empty */
  let empty = 0, combos = 0;
  for (const age of ['', ...live.map(s => s.id)]) for (const aims of [[], ...LB.AIMS.map(a => [a.id]), ['music', 'dance'], ['sport', 'safe']]) for (const where of ['', 'in', 'out']) for (const bare of [0, 1]) for (const quick of [0, 1]) { const f = { age, aims, where, bare, quick }; combos++;
    if (LB.tryList(STAGES, f).length) continue; empty++; const near = LB.tryNear(STAGES, f); assert.ok(near.length >= 1 && near.length <= 5, `nothing to suggest for ${JSON.stringify(f)}`);
    for (const x of near) { assert.equal(LB.tryList(STAGES, { ...f, ...x.patch }).length, x.n, `the count of a suggestion for ${JSON.stringify(f)}`); assert.ok(x.n > 0); }
    if (age && (bare || quick || where)) assert.ok(near.some(x => x.kind !== 'all'), 'a nearer suggestion than "everything"'); }
  assert.ok(combos === 4 * 12 * 3 * 2 * 2, `${combos} combinations`);
  /* what was kept from last time is made safe */
  assert.deepEqual(LB.tryClean({ age: '99-100', aims: ['music', 'nope', 'music'], where: 'moon', bare: 'yes', quick: 0 }, STAGES), { age: '', aims: ['music'], where: '', bare: 1, quick: 0 });
  assert.deepEqual(LB.tryClean(null, STAGES), blank); assert.deepEqual(LB.tryClean({ age: '12-18', aims: ['sport', 'dance'], where: 'out' }, STAGES), { age: '12-18', aims: ['dance', 'sport'], where: 'out', bare: 0, quick: 0 });
  assert.equal(LB.tryOn(blank), false); assert.equal(LB.tryOn({ ...blank, quick: 1 }), true);
  /* the screen: filters, a count, a way to clear, the nearest when empty, and what was chosen is kept */
  const app = read(src('app.js')); for (const k of ['SCREENS.try', 'data-tf="', 'data-tfclear', 'data-near=', 'M.tryf', 'tryAuto()', "['try', 'navTry']"]) assert.ok(app.includes(k), `the app has ${k}`);
  for (const k of ['navTry', 'tryAll', 'tryAnyAim', 'tryCount', 'tryCount1', 'tryClear', 'tryNone', 'tryNoneP', 'nearAge', 'nearAim', 'near_quick', 'near_bare', 'near_where', 'near_plain', 'near_all', 'tryW_in', 'tryW_out', 'tryW_any', 'tryHowH', 'tryNeedH', 'tryBuildsH', 'tryStopH', 'tryOnceH']) assert.equal(LB.pairErr(TEXT.ui[k]), '', k);
  for (const a of LB.AIMS) { assert.equal(LB.pairErr(a.n), '', a.id); assert.ok(PIC.names().includes(a.pic), `${a.id} has a picture`); }
  /* a search finds an activity by what it builds or needs, not only by its name */
  const ix = LB.findIndex(STAGES, CALLS); assert.ok(ix.filter(x => x.k === 'do').length === all.length); assert.ok(ix.filter(x => x.k === 'do').every(x => x.more.length >= 3));
});

test('the built page holds every source file and is up to date', () => {
  const { ORDER, build } = require(path.join(root, 'scripts', 'build.js')), before = read(path.join(root, 'index.html')), html = build();
  assert.equal(html, before, 'index.html matches the sources: run node scripts/build.js');
  for (const f of ORDER) assert.ok(html.includes(`/* ${f} */`), f); assert.ok(ORDER.some(f => f.endsWith('shared/transfer.js')) && ORDER.includes('figs.js'), 'the progress code and the figures are packed in'); for (const f of stageFiles) assert.ok(ORDER.includes(f), f);
  assert.ok(ORDER.indexOf('stage-8-12.js') < ORDER.indexOf('stage-12-18.js') && ORDER.indexOf('stage-12-18.js') < ORDER.indexOf('stage-18-24.js'), 'ages are packed in order');
  assert.equal((html.match(/<script>/g) || []).length, 1); assert.ok(!/<script[^>]+src=|<link[^>]+stylesheet|@import|url\(http/.test(html), 'nothing is loaded from outside');
  assert.ok(html.includes('href="../index.html?lang=') && html.includes("'lwg:learning-parenting'"), 'home link and shared progress record');
  assert.ok(!/\/Users\/|localhost|@[a-z0-9-]+\.(com|cn|net)\b/i.test(html), 'no local path, server or mail address in the page');
});

test('the home page and the top README know this game', () => {
  const home = read(path.join(root, '..', 'index.html')), readme = read(path.join(root, '..', 'README.md'));
  assert.ok(/id:\s*'learning-parenting'/.test(home), 'an entry in GAMES'); assert.ok(home.includes('href="learning-parenting/index.html"'), 'a plain link that works without scripts');
  assert.ok(readme.includes('`learning-parenting/`'), 'a row in the top README');
  /* the home page carries its own copy of the progress code: it has to be the current one */
  assert.equal(require(path.join(root, '..', 'shared', 'pack.js')).packed(home), home, 'the home page carries the current shared/transfer.js: run node shared/pack.js'); assert.ok(home.includes('data-code') && home.includes('LWG_CODE.open({ lang'), 'the home page offers one code for every game'); assert.ok(read(path.join(root, 'README.md')).includes('## Format'), 'this game\'s README says which format it chose');
});
