/* node --test test/   Everything that can be checked without a browser: the measuring engine, the standards, the questions, the brand book, the built page. */
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const R = (...p) => path.join(__dirname, '..', ...p), { ORDER } = require('../scripts/build.js');
globalThis.window = globalThis; for (const f of ORDER) if (!['fx', 'app'].includes(f)) require(R('src', f + '.js'));
const { MYM: C, MK, LESSONS: LZ, TASKS: TK, TEXT: TX, BOOK: BK, STORIES: ST, TERMS: TM } = globalThis;

test('colour maths: contrast and hue distance', () => {
  assert.strictEqual(+C.ratio('#000000', '#FFFFFF').toFixed(1), 21);
  assert.strictEqual(+C.ratio('#FFFFFF', '#FFFFFF').toFixed(2), 1);
  assert.ok(Math.abs(C.ratio('#767676', '#FFFFFF') - 4.54) < 0.02, 'the well known 4.5:1 grey');
  assert.strictEqual(C.hueGap(350, 10), 20); assert.strictEqual(C.hueGap(0, 180), 180); assert.strictEqual(C.hueGap(90, 60), 30);
});
test('the standards are the numbers the game states', () => {
  const S = C.STD; assert.deepStrictEqual([S.px, S.minPx, S.shapes, S.cols, S.con, S.text, S.clear, S.hue], [16, 1, 7, 3, 3, 4.5, 1, 30]);
  assert.deepStrictEqual(S.share, [60, 30, 10]); assert.strictEqual(S.sim, 2); assert.strictEqual(S.long, 16); assert.strictEqual(S.pos, 25);
});
test('the same seed gives the same questions, another seed gives others', () => {
  for (const p of TK.all()) { const a = JSON.stringify(TK.run(p.ch, p.id, 7).map(q => [q.task, q.ans, q.sol])), b = JSON.stringify(TK.run(p.ch, p.id, 7).map(q => [q.task, q.ans, q.sol])); assert.strictEqual(a, b, p.ch + '/' + p.id); }
  const many = new Set(Array.from({ length: 12 }, (_, s) => JSON.stringify(TK.run('good', 'shrink', s + 1).map(q => q.ans)))); assert.ok(many.size > 3, 'seeds vary the questions');
});
test('the mark engine measures what it draws', () => {
  assert.ok(MK.GLYPHS.length >= 30);
  for (const g of MK.GLYPHS) for (const w of [2, 4, 8, 12, 14]) { const s = { k: MK.G[g].k, g, w, box: 'none', c: '#16181D' }, f = MK.facts(s), k = MK.check(s);
    assert.ok(f.thin > 0 && f.thin <= 100, `${g}: thinnest part ${f.thin}`); assert.ok(f.shapes >= 1, g); assert.ok(Math.abs(f.px - f.thin * 16 / 100) < 0.006, g + ': pixels at 16');
    assert.strictEqual(k.small.ok, f.px >= 1, g + ': the small test is the 1 px rule'); assert.strictEqual(k.simple.ok, f.shapes <= 7, g + ': the simple test is the 7 shape rule'); assert.strictEqual(k.cols.ok, f.cols <= 3, g);
    assert.strictEqual(MK.minSize(s), Math.ceil(100 / f.thin), g + ': minimum size'); assert.match(MK.svg(s, { h: 80 }), /^<svg/); }
  assert.ok(MK.facts({ k: 'pict', g: 'leaf', w: 14, box: 'none' }).thin > MK.facts({ k: 'pict', g: 'leaf', w: 4, box: 'none' }).thin, 'a heavier stroke measures thicker');
  const plain = { k: 'pict', g: 'leaf', w: 12, box: 'none', c: '#1F7A4D' }; assert.ok(MK.facts({ ...plain, ex: ['rays', 'beads'] }).shapes > MK.facts(plain).shapes, 'extras add shapes');
  assert.ok(MK.fails({ ...plain, box: 'circle', knock: 0, c2: '#F2B632' }).includes('mono'), 'a symbol laid on a shape in a second colour melts in one ink');
  assert.deepStrictEqual(MK.fails({ ...plain, box: 'circle', knock: 1 }), [], 'the same symbol cut out of the shape survives');
});
test('made marks pass and flawed marks fail exactly the one thing they were made to fail', () => {
  for (let sd = 1; sd <= 60; sd++) { for (const kind of ['word', 'letter', 'pict', 'abs', 'emb', 'combo']) { const good = MK.make(C.rng(sd), kind), f = MK.fails(good).filter(x => !(good.k === 'emb' && x === 'small')); assert.deepStrictEqual(f, [], `seed ${sd}: a made ${kind} fails ${f}`); }
    for (const [flaw, test] of Object.entries(MK.FLAWS)) assert.deepStrictEqual(MK.fails(MK.flawed(C.rng(sd), flaw)), [test], `seed ${sd}: ${flaw}`); }
});
test('every lesson has all eight kinds of plate, toys to move, a proof and a rule', () => {
  assert.deepStrictEqual(Object.keys(LZ.T).sort(), LZ.CH.map(c => c.id).sort(), 'every sheet has its lesson'); assert.deepStrictEqual([...LZ.ORDER].sort(), Object.keys(LZ.T).sort()); assert.strictEqual(LZ.PARTS.length, 8);
  for (const id of LZ.ORDER) { const z = LZ.T[id]; assert.ok(z.plates.length >= 8, `${id}: ${z.plates.length} plates`); for (const k of LZ.PARTS) assert.ok(z.plates.some(p => p.k === k), `${id}: no ${k} plate`);
    assert.ok(z.plates.filter(p => (p.ctl || []).length).length >= 2, id + ': too few plates with something to move'); assert.ok((TK.P[id] || []).length >= 1, id + ': no proof'); assert.ok(z.cards && z.cards.length >= 6, id + ': too few picture questions');
    assert.ok(TX.rules.some(r => r.plate.split('/')[0] === id), id + ': no rule in the library'); }
});
test('every question is marked by a stated rule and points at the plate that explains it', () => {
  for (const [id, t] of Object.entries(TK.T)) { const f = LZ.find(t.plate); assert.ok(f && f.p.id === t.plate.split('/')[1], `${id}: plate ${t.plate}`);
    for (let sd = 1; sd <= 12; sd++) { const q = t.make(C.rng(sd * 31 + 5), sd % 6, sd); assert.ok(q.why[0].length > 20 && q.why[1].length > 8, id + ': a reason');
      if (q.t === 'pick') assert.ok(q.ans >= 0 && q.ans < q.opts.length, id);
      else { const s0 = Object.fromEntries(q.ctl.filter(c => c.k !== 'xy').map(c => [c.id, c.v]).concat(q.start ? Object.entries(q.start) : [])); assert.ok(!q.checks({ ...s0 }).every(k => k.ok), id + ': starts solved'); assert.ok(q.checks({ ...s0, ...q.sol }).every(k => k.ok), id + ': the solution fails'); } } }
  const ids = TK.all().map(p => p.ch + '/' + p.id); assert.strictEqual(new Set(ids).size, ids.length, 'proof ids are unique');
});
test('the brand book: ten pages, each fails at the start and passes for a sound brand', () => {
  const good = { ...BK.DEF(), name: 'Yarrow', kind: 4, g: 'moon', w: 12, ring: 0, rib: 0, box: 1, font: 0, wt: 700, hue: 280, sat: 60, lig: 35, cs: 1, ms: 24, x: 150, y: 150, voice: 'Slow tea for fast days', s1: 30, s2: 10, a4: 1, a6: 1 };
  /* ten pages, each opened by one sheet, in the order of the sheets */
  assert.strictEqual(BK.PAGES.length, 10); assert.deepStrictEqual(BK.PAGES.map(p => p.ch), LZ.ORDER.filter(id => BK.PAGES.some(p => p.ch === id)));
  for (const p of BK.PAGES) { assert.ok(!BK.pass(p, BK.DEF(), 0), p.id + ' passes at the start'); assert.ok(BK.pass(p, good, 0), p.id + ' fails for a sound brand: ' + p.checks(good, 0).filter(k => !k.ok).map(k => k.id)); }
  /* each rule bites on its own */
  const fails = (id, ch) => !BK.pass(BK.find(id), { ...good, ...ch }, 0);
  assert.ok(fails('brief', { name: 'A' })); assert.ok(fails('brief', { name: 'Abcdefghijklmnopq' }), 'a name of 17 letters'); assert.ok(fails('symbol', { g: 'leaf', w: 4, ring: 1 }), 'a hairline symbol');
  assert.ok(fails('type', { font: 4, wt: 400 }), 'thin script lettering'); assert.ok(fails('colour', { hue: BK.sect(good).riv[0].hue + 10 }), 'a hue 10 degrees from a rival'); assert.ok(fails('colour', { lig: 85 }), 'a pale colour on white');
  assert.ok(fails('family', { cs: 0.5 })); assert.ok(fails('family', { ms: 4 })); assert.ok(fails('strategy', { voice: '' })); assert.ok(fails('strategy', { voice: 'one two three four five six seven eight nine ten eleven twelve thirteen' }));
  assert.ok(fails('system', { s1: 60, s2: 30 }), 'too much brand colour'); assert.ok(fails('apply', { a4: 0, a5: 0 }), 'no single ink item'); assert.ok(fails('apply', { a6: 0, a7: 0 }), 'no tiny item');
  const r = BK.sect(good).riv[0]; assert.ok(fails('guard', { name: r.name.split(' ')[0], g: r.g }), 'the same picture and the same sounding name as a rival');
  assert.strictEqual(BK.clean('Tea <b>& Co</b> 茶!'), BK.clean(BK.clean('Tea <b>& Co</b> 茶!')), 'cleaning a name twice changes nothing'); assert.ok(!/[<>]/.test(BK.clean('<img onerror=x>')), 'no markup survives in a name');
  assert.deepStrictEqual([BK.voice('slow tea for fast days').n, BK.voice('slow tea for fast days').max], [5, 12]); assert.deepStrictEqual([BK.voice('慢慢喝茶').n, BK.voice('慢慢喝茶').max], [4, 20]); assert.ok(!BK.voice('慢'.repeat(21)).ok); assert.ok(!BK.voice('').ok);
});
test('stories: real, dated, credited as studies, and nobody is quoted', () => {
  assert.ok(ST.PEOPLE.length >= 10 && ST.MARKS.length >= 4);
  for (const s of ST.ALL) { assert.ok(/^After /.test(s.src[0]) || REAL.CREDIT.test(s.src[0]), s.id + ': credit'); assert.ok(LZ.ch(s.see), s.id); assert.match(s.p.map(x => x[0]).join(' '), /\b(1[0-9]|20)\d\d\b|Song/, s.id + ': a date'); for (const x of [s.h, s.idea, ...s.p]) assert.ok(!/[“”"]/.test(x[0]), s.id + ': a quotation'); }
  for (const who of ['rand', 'bass', 'vignelli', 'aicher', 'kamekura', 'sato', 'hara', 'chenshaohua']) assert.ok(ST.find(who), who);
  assert.ok(TM.N >= 40);
});
test('the way on: one rule names the next step, nothing stops it, and it ends in My studio', () => {
  const F = globalThis.FLOW, fresh = () => ({ read: {}, seen: {}, skip: {}, proofs: {}, book: {} }), mark = (M, s) => { if (s.k === 'lesson') M.read[s.ch] = 1; else if (s.k === 'proof') M.proofs[s.ch + '/' + s.id] = 3; else M.book[s.id] = 1; };
  const all = F.all(); assert.strictEqual(all.length, LZ.ORDER.length + TK.all().length + BK.PAGES.length, 'every lesson, proof and page is a step');
  /* from the first job, doing each step as it is offered reaches every step once, sheet by sheet */
  const M = fresh(); M.read.good = 1; let s = { k: 'proof', ch: 'good', id: 'fix' }; const seen = [];
  while (s.k !== 'book') { assert.ok(seen.length <= all.length, 'the way on does not end'); seen.push(F.key(s)); mark(M, s); s = F.after(M, s); }
  assert.strictEqual(new Set(seen).size, seen.length, 'no step comes twice'); assert.strictEqual(seen.length, all.length - 1, 'every step but the lesson already read');
  assert.deepStrictEqual(seen.slice(0, 7), ['proof:good:fix', 'proof:good:cards', 'lesson:kinds:', 'proof:kinds:name', 'proof:kinds:brief', 'proof:kinds:cards', 'page:kinds:' + BK.PAGES[0].id], 'after the first job and its picture questions the game starts at sheet 01');
  const sheets = seen.slice(2).map(k => k.split(':')[1]).filter((c, i, a) => c !== a[i - 1]); assert.deepStrictEqual(sheets, LZ.ORDER.filter(id => LZ.T[id]), 'then one sheet after another, each finished before the next');
  assert.deepStrictEqual(F.next(M), { k: 'book' }, 'with everything done, My studio is next');
  /* nothing is locked: with a proof not passed, the next step is still another step, and the proof is offered again in the end */
  for (const st of all) { const N = fresh(), nx = F.after(N, st); assert.ok(nx && nx.k && !F.same(nx, st), F.key(st) + ' leads on'); if (nx.k === 'page') assert.ok(BK.open(N, BK.find(nx.id)), 'a page is offered only when it is open'); }
  const N = fresh(); N.read.kinds = 1; assert.deepStrictEqual(F.after(N, { k: 'proof', ch: 'kinds', id: 'name' }), { k: 'proof', ch: 'kinds', id: 'brief' }, 'a failed proof leads to the next proof');
  N.proofs['kinds/brief'] = 2; assert.deepStrictEqual(F.sheet(N, 'kinds'), { k: 'proof', ch: 'kinds', id: 'name' }, 'and stays the next thing to do on its sheet');
  /* a lesson skipped on purpose is offered last; the pages of the book come in order */
  const K = fresh(); K.skip.kinds = 1; assert.deepStrictEqual(F.sheet(K, 'kinds'), { k: 'proof', ch: 'kinds', id: 'name' }); for (const p of TK.P.kinds) K.proofs['kinds/' + p.id] = 3;
  assert.strictEqual(F.sheet(K, 'kinds').k, 'page'); K.book[BK.PAGES[0].id] = 1; assert.deepStrictEqual(F.sheet(K, 'kinds'), { k: 'lesson', ch: 'kinds' }, 'the skipped lesson is still owed');
  const P = fresh(); P.read.good = 1; assert.ok(!F.ok(P, { k: 'page', ch: 'good', id: BK.PAGES[1].id }), 'page 02 waits for page 01'); P.book[BK.PAGES[0].id] = 1; assert.ok(F.ok(P, { k: 'page', ch: 'good', id: BK.PAGES[1].id }));
  for (const st of all) assert.deepStrictEqual(F.parse(F.key(st)), st, 'a step survives being written on a button');
});
test('no text holds a dash, a web address or anything private', () => {
  /* a link on a real case is the one place for a web address; files made by a script are data, not text */
  const MADE = /^(real-art|real-more-art|metrics)\.js$/;
  for (const f of fs.readdirSync(R('src')).filter(f => !MADE.test(f)).concat(['../README.md', '../scripts/walk.browser.js'])) { const raw = fs.readFileSync(R('src', f), 'utf8'), s = raw.replace(/link: \{ url: 'https:\/\/[^']+'/g, 'link: {');
    assert.ok(!/https?:\/\/(?!www\.w3\.org)/.test(s), `${f}: a web address (${(s.match(/https?:\/\/(?!www\.w3\.org)[^\s'"`]{0,60}/) || [''])[0]})`); assert.ok(!/@[a-z0-9-]+\.(com|org|net)|\/Users\/|\/private\/tmp|deploy\.local/.test(raw), f + ': something private'); assert.ok(!/[\u2014\u2013]/.test(s), `${f}: a dash (${(s.match(/.{0,30}[\u2014\u2013].{0,20}/) || [''])[0]})`); }
  for (const f of fs.readdirSync(R('scripts')).map(f => 'scripts/' + f).concat(fs.readdirSync(R('art')).filter(f => /\.(svg|json|txt)$/.test(f)).map(f => 'art/' + f))) assert.ok(!/\/Users\/|\/private\/tmp|deploy\.local/.test(fs.readFileSync(R(f), 'utf8')), f + ': something private');
});
test('the built page is one self-contained file and is up to date', () => {
  const before = fs.readFileSync(R('index.html'), 'utf8'); execFileSync('node', [R('scripts', 'build.js')], { stdio: 'pipe' }); const html = fs.readFileSync(R('index.html'), 'utf8');
  assert.strictEqual(before, html, 'index.html was stale: run node scripts/build.js'); assert.ok(!/<script[^>]+src=|<link[^>]+href="(?!data:)|@import|url\(\s*['"]?https?:|<img[^>]+src="(?!data:)/.test(html), 'the page loads nothing from outside');
  /* the game itself asks the network for nothing; the one part that can is the shared account code (shared/transfer.js), and only on a signed-in device */
  const own = html.replace(/\/\* Progress code:[\s\S]*?\}\)\(typeof globalThis !== 'undefined' \? globalThis : this\);/, ''); assert.ok(own.length < html.length, 'the shared progress code is in the page');
  assert.ok(!/\bfetch\(|XMLHttpRequest|WebSocket|sendBeacon/.test(own), 'the game makes no network requests'); assert.match(html, /LWG_CODE/); assert.match(html, /learning-logo-design/); assert.match(html, /make-your-mark/);
  assert.match(html, /<html lang=/); assert.match(html, /name="viewport"/);
});
test('the packed page loads every lesson where there is no require, as in a browser', () => {
  const vm = require('vm'), box = vm.createContext({ console, setTimeout, clearTimeout, performance, URLSearchParams, URL, location: { search: '', href: '' }, navigator: { language: 'en', languages: ['en'] } }); vm.runInContext('var window = globalThis', box);
  const list = [...fs.readFileSync(R('index.html'), 'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  list.forEach((code, i) => { const n = i - (list.length - ORDER.length), nm = ORDER[n] || 'progress code'; if (n < 0 || ['fx', 'app'].includes(nm)) return; assert.doesNotThrow(() => vm.runInContext(code, box), nm); });
  assert.strictEqual(vm.runInContext('LESSONS.ORDER.length', box), LZ.ORDER.length); assert.strictEqual(vm.runInContext('Object.keys(TASKS.T || TASKS).length', box), Object.keys(TK.T || TK).length);
});
test('the progress code knows this game', () => {
  const X = require('../../shared/transfer.js'), G = (X.LWG_CODE || X).GAMES['learning-logo-design']; assert.ok(G, 'add the game to GAMES in shared/transfer.js'); assert.deepStrictEqual(G.keys, ['make-your-mark']); assert.deepStrictEqual(G.n, ['Make Your Mark', '金字招牌']);
  const html = fs.readFileSync(R('index.html'), 'utf8'); assert.ok(html.includes("'learning-logo-design'"), 'the packed copy of the progress code knows this game');
});

test('invented marks keep away from famous ones', () => {
  /* the wheel is six spokes made of three full diameters, never three spokes in a ring */
  const wheel = MK.G.wheel.d(10, () => '#000', '#fff'), ends = [...wheel.matchAll(/<path d="M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)"/g)];
  assert.strictEqual(ends.length, 3); for (const m of ends) assert.ok(Math.abs(+m[1] + +m[3] - 100) < .1 && Math.abs(+m[2] + +m[4] - 100) < .1, 'a spoke stops at the hub');
  /* no symbol is a lone crescent, two rings side by side, two chevrons, or four equal panes */
  assert.ok(!/A\d+ \d+ 0 1 1/.test(MK.G.moon.d(10, () => '#000', '#fff')), 'the moon is a crescent again');
  assert.strictEqual((MK.G.link.d(10, () => '#000').match(/<circle/g) || []).length, 0);
  assert.strictEqual(MK.G.chev.sh, 3);
  const panes = [...MK.G.tiles.d(9, () => '#000').matchAll(/<path d="M[\d.]+ [\d.]+h([\d.]+)v([\d.]+)/g)].map(m => m[1] + 'x' + m[2]); assert.ok(new Set(panes).size > 1, 'the blocks are four equal panes');
  /* random lettermarks never spell initials that are a famous lettermark */
  for (let seed = 1; seed <= 400; seed++) { const m = MK.make(C.rng(seed), 'letter'); assert.ok(!MK.TAKEN.includes(m.ini), `seed ${seed} made the initials ${m.ini}`); }
});
