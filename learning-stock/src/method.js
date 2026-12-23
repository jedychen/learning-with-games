/* The player's own trading method: which signals to act on, where the stop goes, when to leave, and an honest test on real charts. No DOM. */
(function (root) {
'use strict';
const T = root.TP || require('./engine.js'), Q = {}, SIG = { vol: ['vol_climax'], rsi: ['rsi_turn', 'rsi_div'], macd: ['macd_cross', 'macd_div'], flow: ['flow_div'] };
Q.SIGS = ['vol', 'rsi', 'macd', 'shape', 'flow']; Q.SPLIT = '2023-01-01'; Q.N = 1000;
Q.def = () => ({ sig: {}, need: 1, clean: 0, week: 0, stop: 2, exit: 'trail', short: 0 });
/* What each tool said during the last five days: 1 buy, -1 sell, 0 nothing. */
const shapes = s => { if (s._dir) return s._dir; const a = new Int8Array(s.c.length); for (const x of T.detect(s)) if (x.dir && !x.mark) a[x.t] = x.dir; return s._dir = a; };
Q.says = (s, i, k) => { for (let j = 0; j < 5; j++) { if (k === 'shape') { const d = shapes(s)[i - j]; if (d) return d; continue; } for (const id of SIG[k]) { const d = T.signals[id](s, i - j); if (d) return d; } } return 0; };
Q.count = (s, i, m) => { let up = 0, dn = 0; for (const k of Q.SIGS) { const d = Q.says(s, i, k); if (m.sig[k]) { if (d > 0) up++; if (d < 0) dn++; } } return { up, dn }; };
Q.wants = (s, i, m) => { const { up, dn } = Q.count(s, i, m), w = m.week ? T.stages(s, 'W')[i] : 0; if (up >= m.need && (!m.clean || !dn) && (!m.week || w === 1 || w === 2) && up > dn) return 1; if (m.short && T.canShort(s) && dn >= m.need && (!m.clean || !up) && (!m.week || w === 3 || w === 4) && dn > up) return -1; return 0; };
const enter = (s, r, d, k) => T.place(s, r, d, s.c[r.i] - d * k * T.study(s).atr[r.i]);
Q.turn = (s, r, m) => { if (r.order) return; if (!r.pos) { const d = Q.wants(s, r.i, m); if (d) enter(s, r, d, m.stop); return; } const p = r.pos, A = T.study(s).atr[r.i]; if (m.exit === 'time') { if (r.i - p.in >= 20) T.exit(s, r); return; } if (m.exit === 'sig') { const { up, dn } = Q.count(s, r.i, m); if ((p.dir > 0 ? dn : up) >= 1 && (p.dir > 0 ? dn > up : up > dn)) T.exit(s, r); return; } if (p.dir * (s.c[r.i] - p.entry) >= A) { const n = s.c[r.i] - p.dir * m.stop * A; if (p.dir * (n - p.stop) > 0) T.moveStop(s, r, n); } };
Q.run = (s, a, m) => { const r = T.newRun(s, { start: a, len: 60, tools: ['vol'], goal: 1 }); while (!r.over) { Q.turn(s, r, m); T.step(s, r); } return r; };
/* The same charts for every version, so two versions can be compared fairly. */
const sets = {}; Q.charts = (S, clean, late) => { const id = late ? 'b' : 'a'; if (sets[id]) return sets[id]; const R = T.rng(late ? 4242 : 1717), ks = Object.keys(S), o = []; for (let g = 0; o.length < Q.N && g < 60000; g++) { const k = ks[Math.floor(R() * ks.length)], s = S[k], n = s.c.length, f = n > 420 ? 250 : 160, a = f + Math.floor(R() * (n - f - 90)); if (a < f || a + 61 >= n) continue; if (late ? s.d[a] < Q.SPLIT : s.d[a + 60] >= Q.SPLIT) continue; if (clean(k, a - 110, a + 62)) o.push([k, a]); } return sets[id] = o; };
/* Reference players on the same charts: random entries, and buying on day one. Both with a 2 ATR stop. */
const refs = {}; Q.ref = (S, clean, late) => { const id = late ? 'b' : 'a'; if (refs[id]) return refs[id]; const R = T.rng(99), coin = [], hold = [], g = Q.charts(S, clean, late).map(([k, a]) => qt(S[k].d[a])); for (const [k, a] of Q.charts(S, clean, late)) { const s = S[k]; for (const [o, f] of [[coin, r => { if (r.order) return; if (r.pos) { if (r.i - r.pos.in > 12) T.exit(s, r); } else if (R() < .06) enter(s, r, 1, 2); }], [hold, r => { if (r.i === a && !r.order) enter(s, r, 1, 2); }]]) { const r = T.newRun(s, { start: a, len: 60, tools: ['vol'], goal: 1 }); while (!r.over) { f(r); T.step(s, r); } o.push(T.runR(s, r)); } } return refs[id] = { coin, hold, g }; };
const mean = a => a.reduce((x, y) => x + y, 0) / a.length, /* Shares move together, so charts from the same quarter are not independent. The error is taken between quarters, which is wider and more honest. */
se = (a, g) => { const m = mean(a); if (!g) return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0)) / a.length; const s = {}; a.forEach((v, i) => s[g[i]] = (s[g[i]] || 0) + v - m); const v = Object.values(s), G = v.length; return Math.sqrt(v.reduce((x, y) => x + y * y, 0) * G / (G - 1)) / a.length; }, qt = d => d.slice(0, 4) + Math.floor((+d.slice(5, 7) - 1) / 3);
Q.Z = 2.1;
Q.stat = (res, ref, g) => { const R = res.map(x => x.R), d = ref && R.map((v, i) => v - ref[i]), tr = res.flatMap(x => x.tr); return { avg: mean(R), err: se(R, g), diff: d ? mean(d) : 0, derr: d ? se(d, g) : 0, n: tr.length, win: tr.length ? tr.filter(v => v > 0).length / tr.length : 0, idle: res.filter(x => !x.tr.length).length }; };
Q.one = (S, [k, a], m) => { const r = Q.run(S[k], a, m); return { k, a, R: T.runR(S[k], r), tr: r.trades.map(x => x.R) }; };
Q.mean = mean; Q.se = se; root.METHOD = Q; if (typeof module !== 'undefined') module.exports = Q;
})(globalThis);
