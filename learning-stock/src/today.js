/* Reads one freshly fetched stock: how today went hour by hour, and what the last weeks look like. Rules only, no DOM, no network. */
(function (root) {
'use strict';
const T = root.TP || require('./engine.js'), K = root.COACH || require('./coach.js'), D = {};
const sum = a => a.reduce((x, y) => x + y, 0), mean = a => a.length ? sum(a) / a.length : 0;
/* The server sends finished daily bars plus 60-minute bars. If the hours run past the last daily bar, the day in progress
   (or one that closed minutes ago) is built from them, so every indicator includes today. */
D.prep = raw => { const h = raw.hr, s = { k: raw.k, m: raw.m, en: raw.en, zh: raw.zh }; for (const k of ['d', 'o', 'h', 'l', 'c', 'v']) s[k] = raw[k].slice(); if (raw.f) s.f = raw.f.slice();
 const hs = { k: raw.k, m: raw.m, d: h.t.slice(), o: h.o.slice(), h: h.h.slice(), l: h.l.slice(), c: h.c.slice(), v: h.v.slice() }, day = h.t.at(-1).slice(0, 10), at = []; h.t.forEach((t, i) => { if (t.startsWith(day)) at.push(i); });
 let built = false; if (day > s.d.at(-1)) { built = true; s.d.push(day); s.o.push(h.o[at[0]]); s.h.push(Math.max(...at.map(i => h.h[i]))); s.l.push(Math.min(...at.map(i => h.l[i]))); s.c.push(h.c[at.at(-1)]); s.v.push(sum(at.map(i => h.v[i]))); if (s.f) s.f.push(null); }
 return { s, hs, at, day, built, live: !!raw.open && day === s.d.at(-1), quote: raw.quote, fetched: raw.fetched }; };
/* Volume is always heavier in the first and last hour, so each hour is compared with the same hour on earlier days. */
D.slots = (hs, day, n = 20) => { const by = {}, days = {}; hs.d.forEach((t, i) => { const d = t.slice(0, 10), k = t.slice(11); if (d >= day) return; (days[d] = days[d] || {})[k] = hs.v[i]; }); for (const d of Object.keys(days).sort().slice(-n)) for (const k in days[d]) (by[k] = by[k] || []).push(days[d][k]); const o = {}; for (const k in by) o[k] = mean(by[k]); return o; };
D.today = p => { const { s, hs, at } = p, n = s.c.length - 1, st = T.study(s), A = st.atr[n - 1], prev = s.c[n - 1], o = s.o[n], c = s.c[n], hi = s.h[n], lo = s.l[n], slot = D.slots(hs, p.day);
 const bars = at.map((i, j) => { const k = hs.d[i].slice(11), base = slot[k]; return { t: k, o: hs.o[i], h: hs.h[i], l: hs.l[i], c: hs.c[i], chg: hs.c[i] / (j ? hs.c[i - 1] : prev) - 1, v: hs.v[i], rel: base ? hs.v[i] / base : null, open: p.live && j === at.length - 1 }; });
 const known = bars.filter(b => b.rel != null && !b.open),   // an unfinished hour would understate the pace
  pace = known.length ? sum(known.map(b => b.v)) / sum(known.map(b => slot[b.t])) : null, pos = hi > lo ? (c - lo) / (hi - lo) : .5, span = (hi - lo) / A, ups = bars.filter(b => b.c > b.o).length, dns = bars.filter(b => b.c < b.o).length;
 const path = bars.length < 2 ? 'early' : span < .6 ? 'flat' : pos >= .67 && c > o && ups >= bars.length - 1 ? 'trendU' : pos <= .33 && c < o && dns >= bars.length - 1 ? 'trendD' : pos >= .67 && o - lo > .3 * A ? 'revU' : pos <= .33 && hi - o > .3 * A ? 'revD' : pos >= .67 ? 'firm' : pos <= .33 ? 'weak' : 'mixed';
 const hn = hs.c.length - 1, hst = T.study(hs), ev = T.evidence(hs, hn, ['rsi', 'macd']).filter(e => e.ago < at.length + 4), ma = hst.ma20[hn];
 return { date: p.day, prev, chg: c / prev - 1, o, c, hi, lo, gap: (o - prev) / A, gapPct: o / prev - 1, pos, span, pace, path, bars, vsY: c > s.h[n - 1] ? 'above' : c < s.l[n - 1] ? 'below' : 'inside', yHi: s.h[n - 1], yLo: s.l[n - 1],
  hour: { rsi: hst.rsi[hn], up: hst.dif[hn] > hst.dea[hn], hist: hst.hist[hn], ma, above: ma != null && hs.c[hn] >= ma, ev } }; };
D.recent = (p, AN) => { const { s } = p, n = s.c.length - 1, st = T.study(s), A = st.atr[n], c = s.c[n], tools = ['vol', 'rsi', 'macd', ...(st.f5 && st.f5[n] != null ? ['flow'] : [])], ret = k => n >= k ? c / s.c[n - k] - 1 : null;
 const ev = T.evidence(s, n, tools).map(e => { const o = AN && AN.sig[e.id] && AN.sig[e.id][e.dir > 0 ? 'up' : 'dn']; return { ...e, odds: o && o.n >= 30 ? { n: o.n, win: o.win, base: o.base, edge: Math.abs(o.win - o.base) > 1.96 * o.se } : null }; });
 const seen = new Set(), pats = T.detect(s).filter(x => x.t > n - 20 && x.dir).sort((a, b) => b.t - a.t).filter(x => !seen.has(x.id) && seen.add(x.id)).slice(0, 6).map(x => ({ id: x.id, dir: x.dir, t: x.t, date: s.d[x.t] }));
 const hi20 = Math.max(...s.h.slice(n - 20, n)), lo20 = Math.min(...s.l.slice(n - 20, n)), hi60 = Math.max(...s.h.slice(n - 59, n + 1)), lo60 = Math.min(...s.l.slice(n - 59, n + 1)); let run = 0; const dir = Math.sign(c - s.c[n - 1]); while (dir && run < 30 && Math.sign(s.c[n - run] - s.c[n - run - 1]) === dir) run++;
 const plan = K.plan(s, { pos: null, i: -1 }, n), reads = {}; for (const k of ['macd', 'rsi', 'vol', 'flow', 'atr']) { const q = K.read(s, n, k); if (q) reads[k] = q; }
 return { n, c, A, atrPct: A / c, tools, d1: ret(1), d5: ret(5), d20: ret(20), d60: ret(60), rsi: st.rsi[n], hist: st.hist[n], vr: st.vr[n], f5: st.f5 && st.f5[n] != null ? st.f5[n] / 1e4 : null, ev, pats, plan, reads, week: T.stages(s, 'W')[n], month: T.stages(s, 'M')[n],
  ma20: st.ma20[n], ma60: st.ma60[n], hi20, lo20, hi60, lo60, off60: c / hi60 - 1, up60: c / lo60 - 1, run: dir * run, stop: c - 2 * A }; };
/* Price levels worth watching next, nearest first. Each is [id, price, distance in ATR]. */
D.watch = r => { const o = [], add = (id, px) => { if (px != null && px > 0) o.push([id, px, (px - r.c) / r.A]); }; add(r.c >= r.hi20 ? 'heldHi' : 'hi20', r.hi20); add(r.c <= r.lo20 ? 'lostLo' : 'lo20', r.lo20); add(r.c >= r.ma20 ? 'ma20s' : 'ma20r', r.ma20); add(r.c >= r.ma60 ? 'ma60s' : 'ma60r', r.ma60); add('stop', r.stop); return o.sort((a, b) => Math.abs(a[2]) - Math.abs(b[2])); };
D.read = (raw, AN) => { const p = D.prep(raw); if (p.s.c.length < 260 || p.hs.c.length < 60) throw new Error('short'); const today = D.today(p), recent = D.recent(p, AN); return { ...p, today, recent, watch: D.watch(recent) }; };
root.TODAY = D; if (typeof module !== 'undefined') module.exports = D;
})(globalThis);
