const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const T = require('../src/engine.js'), K = require('../src/coach.js'), D = require('../src/today.js'), LIVE = require('../src/live.js'), R = p => path.join(__dirname, '..', p);
const S = JSON.parse(fs.readFileSync(R('data/market.json'))).stocks, AN = JSON.parse(fs.readFileSync(R('data/analysis.json')));
/* What the server would send: finished daily bars, plus four 60-minute bars a day cut from each daily bar along a chosen path. */
const HOURS = ['10:30', '11:30', '14:00', '15:00'], SHARE = [.4, .2, .15, .25];
const cut = (o, h, l, c, v, way) => { const pts = way === 'down' ? [o, h, (h + c) / 2, (l + c) / 2, c] : way === 'up' ? [o, l, (l + c) / 2, (h + c) / 2, c] : [o, (o + c) / 2, l, h, c]; return HOURS.map((t, j) => { const a = pts[j], b = pts[j + 1]; return { t, o: a, h: Math.max(a, b, j === (way === 'down' ? 0 : 3) ? h : -Infinity), l: Math.min(a, b, j === (way === 'down' ? 3 : 0) ? l : Infinity), c: b, v: Math.round(v * SHARE[j]) }; }); };
const quote = (k, { drop = 0, way = 'mix', boost = 1, open = false } = {}) => { const s = S[k], n = s.c.length, raw = { k, m: s.m, en: s.en, zh: s.zh, open, fetched: 'x', quote: { at: 'x' } }, hr = { t: [], o: [], h: [], l: [], c: [], v: [] };
  for (let i = n - 120; i < n; i++) for (const b of cut(s.o[i], s.h[i], s.l[i], s.c[i], s.v[i] * (i === n - 1 ? boost : 1), i === n - 1 ? way : 'mix')) { hr.t.push(`${s.d[i]} ${b.t}`); for (const q of 'ohlcv') hr[q].push(b[q]); }
  for (const q of ['d', 'o', 'h', 'l', 'c', 'v', 'f']) if (s[q]) raw[q] = s[q].slice(0, n - drop); raw.hr = hr; return raw; };
const KEY = '512480';

test('a session still in progress is rebuilt from its hours and joins the daily series', () => { const s = S[KEY], n = s.c.length - 1, p = D.prep(quote(KEY, { drop: 1, open: true }));
  assert.ok(p.built && p.live); assert.strictEqual(p.s.c.length, s.c.length); assert.strictEqual(p.s.d[n], s.d[n]);
  for (const q of ['o', 'h', 'l', 'c']) assert.ok(Math.abs(p.s[q][n] - s[q][n]) < 1e-9, q); assert.ok(Math.abs(p.s.v[n] / s.v[n] - 1) < 1e-6);
  const done = D.prep(quote(KEY)); assert.ok(!done.built && !done.live); assert.strictEqual(done.s.c.length, s.c.length); assert.strictEqual(done.at.length, 4); });

test('each hour is compared with the same hour on earlier days, and an unfinished hour is left out of the pace', () => { const r = D.read(quote(KEY, { boost: 2 }), AN), d = r.today;
  assert.strictEqual(d.bars.length, 4); d.bars.forEach(b => assert.ok(b.rel > 0)); const s = S[KEY], n = s.c.length - 1, usual = s.v.slice(n - 20, n).reduce((a, b) => a + b) / 20;
  assert.ok(Math.abs(d.pace - 2 * s.v[n] / usual) < .02, `${d.pace}`);
  const live = D.read(quote(KEY, { drop: 1, open: true }), AN).today; assert.ok(live.bars.at(-1).open); const fin = live.bars.slice(0, 3), base = D.slots(D.prep(quote(KEY)).hs, s.d[n]);
  assert.ok(Math.abs(live.pace - fin.reduce((a, b) => a + b.v, 0) / fin.reduce((a, b) => a + base[b.t], 0)) < 1e-9); });

test('the path of the day is read from where it opened, how far it travelled and where it ended', () => { const s = S[KEY], pick = f => { for (let k = 0; k < 400; k++) { const i = s.c.length - 1 - k; if (f(i, T.study(s).atr[i - 1])) return k; } throw new Error('no such day'); };
  const at = (k, way) => { const x = { ...s }; for (const q of ['d', 'o', 'h', 'l', 'c', 'v', 'f']) if (s[q]) x[q] = s[q].slice(0, s.c.length - k); const keep = S[KEY]; S[KEY] = x; try { return D.read(quote(KEY, { way }), AN).today; } finally { S[KEY] = keep; } };
  const strongUp = pick((i, A) => s.c[i] > s.o[i] && (s.c[i] - s.l[i]) / (s.h[i] - s.l[i]) > .8 && s.h[i] - s.l[i] > A && s.o[i] - s.l[i] > .3 * A), up = at(strongUp, 'up'); assert.strictEqual(up.path, 'revU'); assert.ok(up.pos > .67);
  const strongDn = pick((i, A) => s.c[i] < s.o[i] && (s.c[i] - s.l[i]) / (s.h[i] - s.l[i]) < .2 && s.h[i] - s.l[i] > A && s.h[i] - s.o[i] > .3 * A), dn = at(strongDn, 'down'); assert.strictEqual(dn.path, 'revD'); assert.ok(dn.pos < .33);
  const quiet = pick((i, A) => s.h[i] - s.l[i] < .5 * A); assert.strictEqual(at(quiet, 'mix').path, 'flat');
  assert.strictEqual(D.read((() => { const q = quote(KEY, { drop: 1, open: true }); for (const k in q.hr) q.hr[k] = q.hr[k].slice(0, -3); return q; })(), AN).today.path, 'early'); });

test('the reading uses the game\'s own rules: same opinion, same signals, levels sorted by distance', () => { for (const k of [KEY, '600519', 'AAPL']) { const s = S[k], n = s.c.length - 1, raw = quote(k); if (s.m === 'US') raw.hr.t = raw.hr.t.map(x => x); const r = D.read(raw, AN), z = r.recent;
    assert.strictEqual(z.plan.id, K.plan(s, { pos: null, i: -1 }, n).id); assert.deepStrictEqual(z.ev.map(e => [e.id, e.dir, e.ago]), T.evidence(s, n, z.tools).map(e => [e.id, e.dir, e.ago]));
    assert.strictEqual(z.week, T.stages(s, 'W')[n]); assert.ok(Math.abs(z.stop - (s.c[n] - 2 * T.study(s).atr[n])) < 1e-9);
    const dist = r.watch.map(x => Math.abs(x[2])); assert.deepStrictEqual(dist, [...dist].sort((a, b) => a - b)); r.watch.forEach(([id, px]) => { assert.ok(LIVE.W['l_' + id], id); assert.ok(px > 0); });
    z.ev.forEach(e => e.odds && assert.ok(e.odds.win > 0 && e.odds.win < 1 && e.odds.n >= 30)); assert.ok(LIVE.W['p_' + r.today.path]); assert.ok(LIVE.W['y_' + r.today.vsY]); } });

test('too little history is refused', () => { const q = quote(KEY); for (const k of ['d', 'o', 'h', 'l', 'c', 'v', 'f']) q[k] = q[k].slice(-200); assert.throws(() => D.read(q, AN), /short/); });

test('every sentence on the Today screen exists in both languages with the same blanks', () => { const blanks = x => (x.match(/\{\d\}/g) || []).sort().join(); for (const [k, v] of Object.entries(LIVE.W)) { assert.strictEqual(v.length, 2, k); assert.ok(v[0] && v[1], k); assert.strictEqual(blanks(v[0]), blanks(v[1]), k); } });

test('the local server maps codes to the right exchange and rejects anything else', () => { const out = execFileSync('python3', ['-c', `
import json, serve
ok = {c: list(serve.symbol(c)) for c in ['159915', '510300', '588000', '600519', '000858', '300750', '688981', 'AAPL', 'BRK.B']}
bad = []
for c in ['12345', '1599150', 'abc', 'AAPL;ls', '../x', '', '８８８８８８']:
    try: serve.symbol(c)
    except ValueError: bad.append(c)
print(json.dumps([ok, bad]))`], { cwd: R('scripts'), encoding: 'utf8' }), [ok, bad] = JSON.parse(out);
  assert.deepStrictEqual(ok, { 159915: ['ETF', 'sz159915'], 510300: ['ETF', 'sh510300'], 588000: ['ETF', 'sh588000'], 600519: ['CN', 'sh600519'], '000858': ['CN', 'sz000858'], 300750: ['CN', 'sz300750'], 688981: ['CN', 'sh688981'], AAPL: ['US', 'AAPL'], 'BRK.B': ['US', 'BRK.B'] });
  assert.strictEqual(bad.length, 7); });
