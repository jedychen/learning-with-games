/* Turning Point · rules. No DOM, no clock, no Math.random: runs the same in Node and the browser. */
(function (root) {
'use strict';
const T = {};

/* ---------- seeded random ---------- */
T.rng = seed => { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

/* ---------- indicators: value at i uses bars 0..i only ---------- */
T.sma = (a, n) => { const r = Array(a.length).fill(null); let s = 0; for (let i = 0; i < a.length; i++) { s += a[i]; if (i >= n) s -= a[i - n]; if (i >= n - 1) r[i] = s / n; } return r; };
T.ema = (a, n) => { const r = [], k = 2 / (n + 1); let e = a[0]; for (let i = 0; i < a.length; i++) { e = i ? a[i] * k + e * (1 - k) : a[0]; r.push(e); } return r; };
T.macd = c => { const f = T.ema(c, 12), s = T.ema(c, 26), dif = f.map((x, i) => x - s[i]), dea = T.ema(dif, 9); return { dif, dea, hist: dif.map((x, i) => 2 * (x - dea[i])) }; };
T.rsi = (c, n = 14) => { const r = Array(c.length).fill(null); let g = 0, l = 0;
  for (let i = 1; i < c.length; i++) { const d = c[i] - c[i - 1], up = Math.max(d, 0), dn = Math.max(-d, 0);
    if (i <= n) { g += up / n; l += dn / n; } else { g = (g * (n - 1) + up) / n; l = (l * (n - 1) + dn) / n; }
    if (i >= n) r[i] = g + l === 0 ? 50 : 100 * g / (g + l); } return r; };
T.tr = (s, i) => i ? Math.max(s.h[i] - s.l[i], Math.abs(s.h[i] - s.c[i - 1]), Math.abs(s.l[i] - s.c[i - 1])) : s.h[i] - s.l[i];
T.atr = (s, n = 14) => { const r = Array(s.c.length).fill(null); let a = 0; for (let i = 0; i < s.c.length; i++) { const t = T.tr(s, i); if (i < n) { a += t / n; if (i === n - 1) r[i] = a; } else { a = (a * (n - 1) + t) / n; r[i] = a; } } return r; };
T.study = s => { if (s._st) return s._st; const m = T.macd(s.c), av = T.sma(s.v, 20);
  const st = { dif: m.dif, dea: m.dea, hist: m.hist, rsi: T.rsi(s.c), atr: T.atr(s), ma5: T.sma(s.c, 5), ma10: T.sma(s.c, 10), ma20: T.sma(s.c, 20), ma30: T.sma(s.c, 30), ma60: T.sma(s.c, 60),
    vr: s.v.map((v, i) => i >= 20 && av[i - 1] ? v / av[i - 1] : null), vma: av };
  if (s.f) st.f5 = s.f.map((_, i) => { if (i < 4) return null; let t = 0, n = 0; for (let k = i - 4; k <= i; k++) if (s.f[k] != null) { t += s.f[k]; n++; } return n >= 4 ? t / n : null; });
  Object.defineProperty(s, '_st', { value: st, enumerable: false }); return st; };

/* ---------- swing pivots: a turn counts once price reverses by k × ATR. `c` is the bar that confirms it ---------- */
T.pivots = (s, k = 2.5, from = 14, to = s.c.length - 1) => { const A = T.study(s).atr, out = []; let dir = 0, hi = from, lo = from;
  for (let i = from + 1; i <= to; i++) { const th = k * A[i];
    if (s.h[i] > s.h[hi]) hi = i; if (s.l[i] < s.l[lo]) lo = i;
    if (dir >= 0 && s.h[hi] - s.c[i] > th && hi < i) { if (dir > 0 || s.h[hi] - s.c[i] > th) { out.push({ i: hi, p: s.h[hi], t: 'H', c: i }); dir = -1; lo = i; for (let j = hi + 1; j <= i; j++) if (s.l[j] < s.l[lo]) lo = j; continue; } }
    if (dir <= 0 && s.c[i] - s.l[lo] > th && lo < i) { out.push({ i: lo, p: s.l[lo], t: 'L', c: i }); dir = 1; hi = i; for (let j = lo + 1; j <= i; j++) if (s.h[j] > s.h[hi]) hi = j; } }
  return out; };

/* ---------- indicator signals: each returns +1 (turning up), -1 (turning down) or 0 at bar i ---------- */
const localLow = (s, j) => { for (let k = 1; k <= 3; k++) if (s.l[j - k] < s.l[j] || s.l[j + k] < s.l[j]) return false; return true; };
const localHigh = (s, j) => { for (let k = 1; k <= 3; k++) if (s.h[j - k] > s.h[j] || s.h[j + k] > s.h[j]) return false; return true; };
/* Divergence: the newest confirmed swing (3 bars each side) makes a new price extreme, the oscillator does not. */
T.divergence = (s, osc, i, gapMin = 5, gapMax = 45) => { if (i < 60) return 0;
  for (const [loc, px, sg] of [[localLow, s.l, 1], [localHigh, s.h, -1]]) { const b = i - 3; if (!loc(s, b)) continue;
    for (let a = b - gapMin; a >= b - gapMax && a > 20; a--) if (loc(s, a)) { const bad = sg > 0 ? Math.min(...px.slice(a, b)) < px[a] : Math.max(...px.slice(a, b)) > px[a]; if (bad) break;
      if (sg * (px[b] - px[a]) < 0 && sg * (osc[b] - osc[a]) > 0 && osc[a] != null) return { dir: sg, a, b }; break; } } return 0; };
T.signals = {
  macd_cross(s, i) { const t = T.study(s); if (i < 40) return 0; const a = t.dif[i - 1] - t.dea[i - 1], b = t.dif[i] - t.dea[i]; return a <= 0 && b > 0 ? 1 : a >= 0 && b < 0 ? -1 : 0; },
  macd_div(s, i) { const t = T.study(s), d = T.divergence(s, t.dif, i); return d ? d.dir : 0; },
  rsi_turn(s, i) { const r = T.study(s).rsi; if (i < 20) return 0; return r[i - 1] < 30 && r[i] >= 30 ? 1 : r[i - 1] > 70 && r[i] <= 70 ? -1 : 0; },
  rsi_div(s, i) { const d = T.divergence(s, T.study(s).rsi, i); return d && (d.dir > 0 ? T.study(s).rsi[d.a] < 40 : T.study(s).rsi[d.a] > 60) ? d.dir : 0; },
  vol_climax(s, i) { const t = T.study(s); if (i < 30 || t.vr[i] < 2) return 0; const A = t.atr[i - 1], run = s.c[i - 1] - s.c[i - 11], rg = s.h[i] - s.l[i] || 1, pos = (s.c[i] - s.l[i]) / rg;
    /* the loud bar must itself be the extreme of the move */
    return run < -2.5 * A && pos > .5 && s.l[i] <= Math.min(...s.l.slice(i - 10, i)) ? 1 : run > 2.5 * A && pos < .5 && s.h[i] >= Math.max(...s.h.slice(i - 10, i)) ? -1 : 0; },
  flow_div(s, i) { const t = T.study(s); if (!t.f5 || i < 30 || t.f5[i] == null || t.f5[i - 1] == null) return 0; const A = t.atr[i], run = s.c[i] - s.c[i - 10];
    const up = k => t.f5[k] > 300, dn = k => t.f5[k] < -300; return run < -1.5 * A && up(i) && !up(i - 1) ? 1 : run > 1.5 * A && dn(i) && !dn(i - 1) ? -1 : 0; },
};
/* What the notebook can honestly say at bar i. Looks back a few bars so a fresh signal still counts. */
T.evidence = (s, i, tools) => { const out = []; const recent = (id, n) => { for (let k = 0; k < n; k++) { const d = T.signals[id](s, i - k); if (d) return { dir: d, ago: k }; } return null; };
  const add = (tool, id, n) => { if (tools.includes(tool)) { const e = recent(id, n); if (e) out.push({ tool, id, dir: e.dir, ago: e.ago }); } };
  add('vol', 'vol_climax', 6); add('rsi', 'rsi_turn', 4); add('rsi', 'rsi_div', 5); add('macd', 'macd_cross', 4); add('macd', 'macd_div', 5); add('flow', 'flow_div', 6); return out; };

/* Race: from the open after bar i, does price travel +2 ATR in `dir` before 2 ATR against? 1 yes, 0 no, null undecided in 40 bars. */
/* A China buyer cannot get in on a limit-up day, so the race then starts at the next open that can be bought. */
T.race = (s, i, dir, k = 2, n = 40) => { const A = T.study(s).atr[i]; let i1 = i + 1; if (dir > 0) while (i1 < s.c.length && T.limitUp(s, i1)) i1++; if (i1 >= s.c.length || !A) return null; const e = s.o[i1], up = e + k * A, dn = e - k * A;
  for (let j = i1; j < Math.min(s.c.length, i1 + n); j++) { const a = s.h[j] >= up, b = s.l[j] <= dn; if (a && b) return s.o[j] >= up ? +(dir > 0) : s.o[j] <= dn ? +(dir < 0) : null; if (a) return +(dir > 0); if (b) return +(dir < 0); } return null; };

/* ---------- other bar lengths ---------- */
/* Weekly, monthly or 2-hour bars as they stood at the close of day n. The newest week or month is unfinished, exactly as a trader sees it.
   `end[k]` is the last day inside bar k. */
const bucket = { W: d => { const t = Date.parse(d + 'T00:00Z') / 864e5; return Math.floor((t + 3) / 7); }, M: d => d.slice(0, 7) };
T.frame = (s, tf, n) => { if (tf === 'D') return s; if (s._fr && s._fr.tf === tf && s._fr.n === n) return s._fr.f; let f;
  if (tf === 'H') { const q = s.h2; let m = 0; if (!q) return null; while (m < q.i.length && q.i[m] <= n) m++; if (m < 30) return null; f = { m: s.m, tf, d: q.i.slice(0, m).map(i => s.d[i]), end: q.i.slice(0, m) }; for (const k of 'ohlcv') f[k] = q[k].slice(0, m); }
  else { f = { m: s.m, tf, d: [], o: [], h: [], l: [], c: [], v: [], end: [] }; if (s.f) f.f = []; let key, a = 0, b = 0; for (let i = 0; i <= n; i++) { const q = bucket[tf](s.d[i]); let k = f.c.length - 1;
      if (q !== key) { key = q; k++; f.o.push(s.o[i]); f.h.push(s.h[i]); f.l.push(s.l[i]); f.v.push(0); a = b = 0; } f.h[k] = Math.max(f.h[k], s.h[i]); f.l[k] = Math.min(f.l[k], s.l[i]); f.c[k] = s.c[i]; f.v[k] += s.v[i]; f.d[k] = s.d[i]; f.end[k] = i;
      if (s.f) { if (s.f[i] != null) { const w = s.v[i] * s.c[i]; a += s.f[i] * w; b += w; } f.f[k] = b ? Math.round(a / b) : null; } } }
  Object.defineProperty(s, '_fr', { value: { tf, n, f }, writable: true, configurable: true, enumerable: false }); return f; };
/* Bar of a frame that contains day i. */
T.inFrame = (f, i) => { if (!f.end) return i; let a = 0, b = f.end.length - 1; while (a < b) { const m = a + b >> 1; f.end[m] >= i ? b = m : a = m + 1; } return a; };
/* Stage, after Weinstein: is price above its long average, and is that average rising? 30 weeks (slope over 4) or 10 months (slope over 2).
   1 rising, 2 pullback or top, 3 falling, 4 bounce or base, 0 too little history. */
const STAGE = { W: [30, 4], M: [10, 2] };
T.stages = (s, tf) => { const key = '_sg' + tf; if (s[key]) return s[key]; const [N, K] = STAGE[tf], c = [], out = []; let q; for (let i = 0; i < s.c.length; i++) { const b = bucket[tf](s.d[i]); if (b !== q) { q = b; c.push(0); } c[c.length - 1] = s.c[i]; if (c.length < N + K) { out.push(0); continue; }
    const avg = e => { let t = 0; for (let k = e - N; k < e; k++) t += c[k]; return t / N; }, m = avg(c.length), up = m > avg(c.length - K), hi = s.c[i] >= m; out.push(up ? hi ? 1 : 2 : hi ? 4 : 3); }
  Object.defineProperty(s, key, { value: out, enumerable: false }); return out; };

/* ---------- trading desk ---------- */
const RISK = .01, START = 2e6, BUST = -4;
T.DESK = { RISK, START, BUST };
/* China stocks and funds share one rule set: long only, lots of 100, T+1. Funds pay no stamp duty when sold. */
T.china = s => s.m !== 'US';
T.costs = m => m === 'ETF' ? { buy: .0003, sell: .0003 } : m === 'CN' ? { buy: .0003, sell: .0008 } : { buy: .0002, sell: .0002 };
/* Daily price limit. 688 (STAR) and, since 24 August 2020, 300/301 (ChiNext) move 20%; other stocks and these funds 10%. */
T.limit = (s, i) => !T.china(s) ? Infinity : s.m === 'CN' && (/^688/.test(s.k) || /^30/.test(s.k) && s.d[i] >= '2020-08-24') ? .2 : .1;
/* 涨停: opened at the limit, or closed there. .4% of slack, because the real limit is rounded to a cent. */
T.limitUp = (s, i) => { if (!i || !T.china(s)) return false; const p = s.c[i - 1], L = T.limit(s, i) - .004; return s.o[i] / p - 1 >= L || s.c[i] / p - 1 >= L && s.c[i] >= s.h[i] * .9999; };
T.locked = (s, i) => { if (!i || s.h[i] !== s.l[i]) return 0; const g = s.c[i] / s.c[i - 1] - 1; return g > .045 ? 1 : g < -.045 ? -1 : 0; };
/* cfg: {sym, start (index of last visible bar), len, tools, goal, stopAtr} */
T.newRun = (s, cfg) => ({ cfg, i: cfg.start, end: Math.min(cfg.start + cfg.len, s.c.length - 1), cash: START, pos: null, order: null, trades: [], log: [], stopAtr: cfg.stopAtr || 2, over: false, hints: 3 });
T.equity = (s, r) => r.cash + (r.pos ? r.pos.dir * r.pos.qty * s.c[r.i] + (r.pos.dir < 0 ? 2 * r.pos.qty * r.pos.entry : 0) : 0);
T.runR = (s, r) => (T.equity(s, r) - START) / (START * RISK);
T.canShort = s => !T.china(s);
T.plan = (s, r, dir, stop) => { const p = s.c[r.i], d = Math.abs(p - stop), lot = T.china(s) ? 100 : 1; if (dir * (p - stop) <= 0) return { qty: 0, why: 'side' };
  const eq = T.equity(s, r), byRisk = eq * RISK / d, byCash = eq * .995 / p, qty = Math.floor(Math.min(byRisk, byCash) / lot) * lot;
  return { qty, capped: byCash < byRisk, atr: d / T.study(s).atr[r.i], why: qty ? '' : 'lot' }; };
T.place = (s, r, dir, stop) => { if (r.over || r.pos || r.order) return false; if (dir < 0 && !T.canShort(s)) return false; const pl = T.plan(s, r, dir, stop); if (!pl.qty) return false;
  r.order = { type: 'open', dir, stop, qty: pl.qty, at: r.i, stopAtr: pl.atr, ev: T.evidence(s, r.i, r.cfg.tools) }; return true; };
T.exit = (s, r) => { if (r.over || !r.pos) return false; r.order = { type: 'close', at: r.i }; return true; };
T.cancel = r => { if (!r.order) return false; r.order = null; return true; };
T.moveStop = (s, r, stop) => { if (!r.pos || r.over) return false; if (r.pos.dir * (s.c[r.i] - stop) <= 0) return false; if (r.pos.dir * (stop - r.pos.stop) < -1e-9) r.pos.widened = true; r.pos.stop = stop; return true; };
function fillClose(s, r, j, px, why) { const p = r.pos, c = T.costs(s.m), gross = p.dir * p.qty * (px - p.entry), fee = p.qty * px * (p.dir > 0 ? c.sell : c.buy);
  r.cash += p.dir > 0 ? p.qty * px - fee : p.qty * (2 * p.entry - px) - fee; const pnl = gross - fee - p.fee;
  r.trades.push({ dir: p.dir, at: p.at, in: p.in, entry: p.entry, out: j, exit: px, why, pnl, R: pnl / (START * RISK), stop0: p.stop0, stopAtr: p.stopAtr, ev: p.ev, best: p.best, widened: p.widened }); r.pos = null; r.order = null; r.log.push({ i: j, e: why }); }
/* Reveal one more bar. Orders written on bar i fill at the open of i+1. */
T.step = (s, r) => { if (r.over) return r; const j = ++r.i, lock = T.locked(s, j), c = T.costs(s.m); let opened = false;
  if (r.order) { const o = r.order;
    if (o.type === 'open') { if (o.dir > 0 && T.limitUp(s, j)) { r.log.push({ i: j, e: 'limitup' }); o.rolled = 1; } /* order waits for the next open */
      else if (o.dir * (s.o[j] - o.stop) <= 0) { r.log.push({ i: j, e: 'gapskip' }); r.order = null; }
      else { const lot = T.china(s) ? 100 : 1, px = s.o[j], want = o.rolled ? Math.floor(r.cash * RISK / (px - o.stop) / lot) * lot : o.qty, /* after a wait the price has moved: size again so the risk is still 1R */
        qty = Math.min(want, Math.floor(r.cash * .999 / px / lot) * lot);
        if (qty > 0) { const fee = qty * px * (o.dir > 0 ? c.buy : c.sell); r.cash -= qty * px + fee; r.pos = { dir: o.dir, qty, entry: px, stop: o.stop, stop0: o.stop, stopAtr: o.stopAtr, at: o.at, in: j, fee, ev: o.ev, best: 0 }; opened = true; r.log.push({ i: j, e: 'filled' }); } else r.log.push({ i: j, e: 'nolot' });
        r.order = null; } }
    else if (r.pos) { if (lock * r.pos.dir < 0) r.log.push({ i: j, e: 'stuck' }); else fillClose(s, r, j, s.o[j], 'sold'); } }
  if (r.pos) { const p = r.pos, t1 = T.china(s) && opened;
    const hit = p.dir > 0 ? s.l[j] <= p.stop : s.h[j] >= p.stop;
    if (hit) { if (t1) r.log.push({ i: j, e: 't1' }); else if (lock * p.dir < 0) r.log.push({ i: j, e: 'stuck' }); else fillClose(s, r, j, p.dir * (s.o[j] - p.stop) <= 0 ? s.o[j] : p.stop, 'stopped'); }
    if (r.pos) p.best = Math.max(p.best, p.dir * ((p.dir > 0 ? s.h[j] : s.l[j]) - p.entry) / Math.abs(p.entry - p.stop0)); }
  if (T.runR(s, r) <= BUST) { if (r.pos) fillClose(s, r, j, s.c[j], 'bust'); r.over = true; r.bust = true; }
  else if (j >= r.end) { if (r.pos) fillClose(s, r, j, s.c[j], 'end'); r.order = null; r.over = true; }
  if (r.over) { r.R = T.runR(s, r); r.won = !r.bust && r.R >= r.cfg.goal - 1e-9; }
  return r; };
/* Turns only visible in hindsight, for the review page. */
T.hindsight = (s, a, b) => T.pivots(s, 4, Math.max(14, a - 60), Math.min(s.c.length - 1, b + 25)).filter(p => p.i >= a && p.i <= b);

/* ---------- pattern detectors. Tops are written once; bottoms run on the mirrored price ---------- */
const mirror = s => { if (s._mi) return s._mi; const n = a => a.map(x => -x), m = { m: s.m, o: n(s.o), h: n(s.l), l: n(s.h), c: n(s.c), v: s.v }; Object.defineProperty(s, '_mi', { value: m, enumerable: false });
  const st = T.study(s); Object.defineProperty(m, '_st', { value: { atr: st.atr, vr: st.vr, ma5: st.ma5.map(x => x == null ? null : -x), ma10: st.ma10.map(x => x == null ? null : -x), ma20: st.ma20.map(x => x == null ? null : -x), ma60: st.ma60.map(x => x == null ? null : -x) }, enumerable: false }); return m; };
const at = (a, b, x) => a.p + (b.p - a.p) * (x - a.i) / (b.i - a.i);
const quad = (y) => { const n = y.length, mx = (n - 1) / 2; let s2 = 0, s4 = 0, sy = 0, sxy = 0, sx2y = 0; for (let i = 0; i < n; i++) { const x = (i - mx) / mx; s2 += x * x; s4 += x ** 4; sy += y[i]; sxy += x * y[i]; sx2y += x * x * y[i]; }
  const c2 = (n * sx2y - s2 * sy) / (n * s4 - s2 * s2), c0 = (sy - c2 * s2) / n, c1 = sxy / s2, m = sy / n; let se = 0, st = 0; for (let i = 0; i < n; i++) { const x = (i - mx) / mx; se += (y[i] - c0 - c1 * x - c2 * x * x) ** 2; st += (y[i] - m) ** 2; } return { c0, c1, c2, r2: st ? 1 - se / st : 0, vertex: -c1 / (2 * c2) }; };
const fit = (a, i0, i1) => { let n = 0, sx = 0, sy = 0, sxx = 0, sxy = 0; for (let i = i0; i <= i1; i++) { n++; sx += i; sy += a[i]; sxx += i * i; sxy += i * a[i]; } const k = (n * sxy - sx * sy) / (n * sxx - sx * sx); return { k, b: (sy - k * sx) / n }; };
const max = (a, i, j) => { let m = -Infinity; for (let k = i; k <= j; k++) if (a[k] > m) m = a[k]; return m; }, min = (a, i, j) => { let m = Infinity; for (let k = i; k <= j; k++) if (a[k] < m) m = a[k]; return m; };

/* emits {id, t: trigger bar, pts: [[bar,'H'|'L'],...], dir} in un-mirrored terms */
function shapes(s, inv, emit) { const A = T.study(s).atr, N = s.c.length, P = T.pivots(s, 2.5), flip = x => inv ? (x === 'H' ? 'L' : 'H') : x;
  const out = (id, t, pts, dir) => emit({ id, t, pts: pts.map(p => [p.i, flip(p.t)]), dir: inv ? -dir : dir });
  const brk = (from, n, f) => { for (let j = from; j < Math.min(N, from + n); j++) if (f(j)) return j; return -1; };
  for (let q = 0; q < P.length; q++) {
    const [p0, p1, p2, p3, p4, p5, p6] = P.slice(q, q + 7); if (!p1) break;
    /* V top: L H, fast up, fast down */
    if (p0.t === 'L' && p1.t === 'H') { const a = A[p1.i], up = p1.p - p0.p; if (up > 5.5 * a && p1.i - p0.i <= 13 && p1.i - p0.i >= 3) { const t = brk(p1.i + 1, 12, j => s.c[j] <= p1.p - .7 * up); if (t > 0) out(inv ? 'v_bottom' : 'v_top', t, [p0, p1, { i: t, t: 'L' }], -1); }
    }
    /* double top: L0 H1 L1 H2 */
    if (p3 && p0.t === 'L') { const a = A[p3.i], nk = p2.p, h = Math.min(p1.p, p3.p) - nk; if (Math.abs(p1.p - p3.p) < .9 * a && h > 2.8 * a && p1.p - p0.p > 1.3 * h && p3.i - p1.i >= 10 && p3.i - p1.i <= 70) { const t = brk(Math.max(p3.c, p3.i + 1), 25, j => s.c[j] < nk); if (t > 0 && max(s.h, p3.i + 1, t) <= p3.p + .3 * a) out(inv ? 'double_bottom' : 'double_top', t, [p1, p2, p3], -1); } }
    /* five-pivot tops: L0 H1 L1 H2 L2 H3 */
    if (p5 && p0.t === 'L') { const a = A[p5.i], [H1, L1, H2, L2, H3] = [p1, p2, p3, p4, p5], nk = (L1.p + L2.p) / 2, h = H2.p - nk, sp = H3.i - H1.i, t0 = Math.max(H3.c, H3.i + 1), sym = (H2.i - H1.i) / (H3.i - H2.i);
      if (sp >= 15 && sp <= 130) {
        if (H2.p - Math.max(H1.p, H3.p) > .9 * a && Math.abs(H1.p - H3.p) < .4 * h && Math.abs(L1.p - L2.p) < .4 * h && Math.min(H1.p, H3.p) - nk > .25 * h && p0.p < Math.min(L1.p, L2.p) - .4 * h && sym > .33 && sym < 3) { const t = brk(t0, 25, j => s.c[j] < at(L1, L2, j)); if (t > 0 && max(s.h, H3.i + 1, t) <= H3.p + .5 * a) out(inv ? 'hs_bottom' : 'hs_top', t, [H1, L1, H2, L2, H3], -1); }
        const hs = [H1.p, H2.p, H3.p]; if (Math.max(...hs) - Math.min(...hs) < 1.1 * a && h > 2.5 * a && p0.p < Math.min(L1.p, L2.p) - .5 * h) { const t = brk(t0, 25, j => s.c[j] < Math.min(L1.p, L2.p)); if (t > 0 && max(s.h, H3.i + 1, t) <= H3.p + .5 * a) out(inv ? 'triple_bottom' : 'triple_top', t, [H1, L1, H2, L2, H3], -1); } } }
    /* five-pivot ranges starting on a high: H1 L1 H2 L2 H3 */
    if (p4 && p0.t === 'H') { const [H1, L1, H2, L2, H3] = [p0, p1, p2, p3, p4], a = A[H3.i], su = (H3.p - H1.p) / (H3.i - H1.i) / a, sl = (L2.p - L1.p) / (L2.i - L1.i) / a, mid = Math.abs(H2.p - at(H1, H3, H2.i)), sp = H3.i - H1.i;
      if (sp >= 15 && sp <= 110 && mid < .9 * a) { const up = j => at(H1, H3, j), dn = j => at(L1, L2, j), t0 = Math.max(H3.c, H3.i + 1), n = 22;
        const first = () => { for (let j = t0; j < Math.min(N, t0 + n); j++) { if (up(j) - dn(j) < .3 * a) return null; if (s.c[j] > up(j) + .1 * a) return { j, d: 1 }; if (s.c[j] < dn(j) - .1 * a) return { j, d: -1 }; } return null; };
        const pts = [H1, L1, H2, L2, H3]; let b;
        if (su > .03 && sl > su * 1.35) { b = first(); if (b && b.d < 0) out(inv ? 'falling_wedge' : 'rising_wedge', b.j, pts, -1); }
        else if (Math.abs(su) < .045 && sl > .05) { b = first(); if (b && b.d > 0) out(inv ? 'desc_triangle' : 'asc_triangle', b.j, pts, 1); }
        else if (su < -.05 && Math.abs(sl) < .04) { b = first(); if (b && b.d < 0) out(inv ? 'asc_triangle' : 'desc_triangle', b.j, pts, -1); }
        else if (su < -.04 && sl > .04) { b = first(); if (b) out('sym_triangle', b.j, pts, b.d); }
        else if (su > .04 && sl < -.04) { b = first(); if (b) out('broadening', b.j, pts, b.d); }
        else if (Math.abs(su) < .03 && Math.abs(sl) < .03 && (H1.p - L1.p) > 3 * a) { b = first(); if (b) out('rectangle', b.j, pts, b.d); } } }
    /* diamond: widening then narrowing */
    if (p6 && p0.t === 'L') { const [H1, L1, H2, L2, H3, L3] = [p1, p2, p3, p4, p5, p6], a = A[L3.i]; if (H2.p > H1.p + .5 * a && H2.p > H3.p + .5 * a && L2.p < L1.p - .3 * a && L3.p > L2.p + .3 * a && p0.p < L2.p && H2.p - L2.p > 4 * a && L3.i - H1.i < 110) { const t = brk(Math.max(L3.c, L3.i + 1), 22, j => s.c[j] < at(L2, L3, j)); if (t > 0) out(inv ? 'diamond_bottom' : 'diamond_top', t, [H1, L1, H2, L2, H3], -1); } } }
  /* flag / pennant: peak and pole are the extremes of the bars before the breakout, so nothing is borrowed from the future */
  let lastF = -99;
  for (let j = 60; j < N; j++) { if (j - lastF < 8) continue; let pk = j - 1; for (let k = j - 1; k >= j - 21; k--) if (s.h[k] > s.h[pk]) pk = k; const n = j - pk; if (n < 6 || n > 21) continue;
    let st = pk; for (let k = pk; k >= pk - 15; k--) if (s.l[k] < s.l[st]) st = k; const a = A[pk], up = s.h[pk] - s.l[st]; if (up < 5 * a || pk - st < 2) continue; const i0 = pk + 1, i1 = j - 1; if (min(s.l, i0, i1) < s.h[pk] - .5 * up) continue;
    const u = fit(s.h, i0, i1), d = fit(s.l, i0, i1), ku = u.k / a, kd = d.k / a, w0 = (u.k * i0 + u.b) - (d.k * i0 + d.b), w = (u.k * i1 + u.b) - (d.k * i1 + d.b);
    if (s.c[j] > u.k * j + u.b + .2 * a && s.c[j] > s.c[j - 1] && ku < -.04) { let lo = i0; for (let k = i0; k <= i1; k++) if (s.l[k] < s.l[lo]) lo = k; const pen = kd > .02 || w < .55 * w0;
      if (pen || kd < -.02) { out(pen ? (inv ? 'bear_pennant' : 'bull_pennant') : (inv ? 'bear_flag' : 'bull_flag'), j, [{ i: st, t: 'L' }, { i: pk, t: 'H' }, { i: lo, t: 'L' }], 1); lastF = j; } } }
  /* rounding top & cup-with-handle (cup lives in mirrored space: a rounding top there is a rounding bottom here) */
  let lastR = -99, lastC = -99;
  for (let i = 100; i < N; i++) for (const w of [45, 65, 90]) { const a = A[i], i0 = i - w; if (i0 < 20) continue;
    if (i - lastR > 30) { const f = quad(s.c.slice(i0, i + 1)); if (f.c2 < 0 && f.r2 > .86 && Math.abs(f.vertex) < .25 && -f.c2 > 4.5 * a && s.c[i] < s.c[i0] && s.c[i - 1] >= s.c[i0] && (inv || s.c[i0 - 15] < s.c[i0])) { let pk = i0; for (let k = i0; k <= i; k++) if (s.h[k] > s.h[pk]) pk = k; out(inv ? 'round_bottom' : 'round_top', i, [{ i: i0, t: 'L' }, { i: pk, t: 'H' }, { i, t: 'L' }], -1); lastR = i; break; } }
    if (inv && i - lastC > 30) for (const hd of [7, 11, 16]) { const r2 = i - hd, r1 = r2 - w; if (r1 < 20 || lastC === i) continue; let ok = s.l[r2] <= min(s.l, r1 + 3, i - 1) + .6 * a && Math.abs(s.l[r1] - s.l[r2]) < 1.6 * a && s.l[r1] <= min(s.l, r1 - 12, r1 + 12); if (!ok) continue;
      const f = quad(s.c.slice(r1, r2 + 1)), dep = max(s.h, r1, r2) - s.l[r2], hl = max(s.h, r2 + 1, i - 1) - s.l[r2]; if (f.c2 < 0 && f.r2 > .6 && Math.abs(f.vertex) < .4 && dep > 5 * a && hl < .45 * dep && hl > .1 * dep && s.c[i] < s.l[r2] && s.c[i - 1] >= s.l[r2]) { let b = r1, hh = r2 + 1; for (let k = r1; k <= r2; k++) if (s.h[k] > s.h[b]) b = k; for (let k = r2 + 1; k < i; k++) if (s.h[k] > s.h[hh]) hh = k; out('cup_handle', i, [{ i: r1, t: 'L' }, { i: b, t: 'H' }, { i: r2, t: 'L' }, { i: hh, t: 'H' }], -1); lastC = i; } } }
}
/* Gaps, candles and moving-average shapes. Written for one direction, mirrored for the other. */
function marks(s, inv, emit) { const st = T.study(s), A = st.atr, V = st.vr, { o, h, l, c } = s, N = c.length, flip = x => inv ? (x === 'H' ? 'L' : 'H') : x;
  const E = (id, idi, t, bars, dir) => { const k = inv ? idi : id; if (k) emit({ id: k, t, pts: bars.map(b => Array.isArray(b) ? [b[0], flip(b[1])] : [b, 'B']), dir: inv ? -dir : dir, mark: bars.every(b => !Array.isArray(b)) }); };
  for (let i = 70; i < N; i++) { const a = A[i - 1], B = k => c[k] - o[k], b = Math.abs(B(i)), up = h[i] - Math.max(o[i], c[i]), dn = Math.min(o[i], c[i]) - l[i], rg = h[i] - l[i];
    if (rg <= 0) continue; const fell = c[i - 1] < c[i - 9] - 2 * a, rose = c[i - 1] > c[i - 9] + 2 * a, fell3 = c[i - 3] < c[i - 11] - 2 * a, big = k => Math.abs(B(k)) > .8 * a;
    /* lower-shadow candles: mirrored gives the upper-shadow family */
    if (rg > .9 * a && dn > 2 * b && dn > .6 * rg && up < .15 * rg && b > .08 * rg) { if (fell) E('hammer', 'shooting_star', i, [i], 1); if (rose) E('hanging_man', 'inverted_hammer', i, [i], -1); }
    if (rg > .9 * a && b <= .06 * rg) { if (dn > .75 * rg && fell) E('dragonfly', 'gravestone', i, [i], 1); if (!inv && up > .3 * rg && dn > .3 * rg && (fell || rose)) E('doji', null, i, [i], fell ? 1 : -1); }
    if (!inv && rg > .6 * a && b > .1 * rg && b < .3 * rg && up > .3 * rg && dn > .3 * rg && (fell || rose)) E('spinning_top', null, i, [i], fell ? 1 : -1);
    if (B(i) > 1.4 * a && b > .94 * rg) E('marubozu_bull', 'marubozu_bear', i, [i], 1);
    if (fell && B(i - 1) < 0 && B(i) > 0 && o[i] <= c[i - 1] && c[i] >= o[i - 1] && b > 1.2 * Math.abs(B(i - 1)) && big(i)) E('bull_engulf', 'bear_engulf', i, [i - 1, i], 1);
    if (fell && B(i - 1) < -.8 * a && B(i) > 0 && o[i] < c[i - 1] - .05 * a && c[i] > (o[i - 1] + c[i - 1]) / 2 && c[i] < o[i - 1]) E('piercing', 'dark_cloud', i, [i - 1, i], 1);
    if (fell && B(i - 1) < -a && B(i) > 0 && o[i] > c[i - 1] && c[i] < o[i - 1] && b < .5 * Math.abs(B(i - 1)) && h[i] < o[i - 1] && l[i] > c[i - 1]) E('bull_harami', 'bear_harami', i, [i - 1, i], 1);
    if (fell && i > 2 && B(i - 2) < -.9 * a && Math.abs(B(i - 1)) < .35 * a && Math.max(o[i - 1], c[i - 1]) < c[i - 2] + .15 * a && B(i) > .7 * a && c[i] > (o[i - 2] + c[i - 2]) / 2) E('morning_star', 'evening_star', i, [i - 2, i - 1, i], 1);
    if (fell3 && [2, 1, 0].every(k => B(i - k) > .38 * a && h[i - k] - c[i - k] < .5 * Math.abs(B(i - k))) && c[i - 1] > c[i - 2] && c[i] > c[i - 1] && o[i - 1] > o[i - 2] && o[i - 1] < c[i - 2] + .3 * a && o[i] > o[i - 1] && o[i] < c[i - 1] + .3 * a) E('three_soldiers', 'three_crows', i, [i - 2, i - 1, i], 1);
    if (fell && Math.abs(l[i] - l[i - 1]) < .04 * a && l[i] <= min(l, i - 15, i) + 1e-9 + .04 * a && B(i - 1) < -.4 * a && B(i) > .4 * a) E('tweezer_bottom', 'tweezer_top', i, [i - 1, i], 1);
    if (B(i - 4) > 1.1 * a && [3, 2, 1].every(k => Math.abs(B(i - k)) < .6 * a && h[i - k] < h[i - 4] + .1 * a && l[i - k] > l[i - 4]) && c[i - 1] < c[i - 3] + .2 * a && [3, 2, 1].filter(k => B(i - k) < 0).length >= 2 && B(i) > .8 * a && c[i] > c[i - 4]) E('rising_three', 'falling_three', i, [i - 4, i - 3, i - 2, i - 1, i], 1);
    if (B(i - 2) > .6 * a && B(i - 1) < 0 && Math.abs(B(i - 1)) < .7 * B(i - 2) && B(i) > .6 * a && c[i] > c[i - 2] && o[i - 1] > c[i - 2] - .3 * a && s.v[i - 1] < s.v[i - 2] && st.ma20[i] && c[i] > st.ma20[i]) E('duofang_pao', 'kongfang_pao', i, [i - 2, i - 1, i], 1);
    /* gaps */
    const gap = l[i] - h[i - 1]; if (gap > .25 * a) { const hi20 = max(h, i - 20, i - 1), lo20 = min(l, i - 20, i - 1), trend = c[i - 1] - c[i - 16], fillAt = (() => { for (let j = i + 1; j < Math.min(N, i + 11); j++) if (l[j] <= h[i - 1]) return j; return 0; })();
      if (h[i - 1] <= hi20 && l[i] > hi20 && hi20 - lo20 < 6.5 * a && V[i] > 1.5) E('gap_breakaway', 'gap_breakaway', i, [i], 1);
      else if (trend > 4 * a && l[i] > hi20) { if (fillAt && fillAt - i <= 6) E('gap_exhaustion', 'gap_exhaustion', fillAt, [i], -1); else if (!fillAt && i + 10 < N) E('gap_runaway', 'gap_runaway', i + 10, [i], 1); }
      else if (h[i] < hi20 && l[i] > lo20 && fillAt && fillAt - i <= 6) E('gap_common', 'gap_common', fillAt, [i], -1);
      /* island top: gap up, strand, gap down */
      for (let j = i + 1; j < Math.min(N, i + 16); j++) { if (l[j - 1] <= h[i - 1]) break; if (l[j - 1] - h[j] > .15 * a && h[j] < min(l, i, j - 1)) { if (trend > 1.5 * a) { let pk = i; for (let k = i; k < j; k++) if (h[k] > h[pk]) pk = k; E('island_top', 'island_bottom', j, [[i, 'L'], [pk, 'H'], [j, 'H']], -1); } break; } } }
    /* chart habits from Chinese trading rooms */
    const { ma5, ma10, ma20, ma60 } = st; if (ma60[i - 25] == null) continue;
    const lo3 = Math.min(ma5[i - 1], ma10[i - 1], ma20[i - 1]), hi3 = Math.max(ma5[i], ma10[i], ma20[i]);
    if (o[i] < Math.min(ma5[i], ma10[i], ma20[i]) && c[i] > hi3 && B(i) > 1.1 * a && Math.max(ma5[i - 1], ma10[i - 1], ma20[i - 1]) - lo3 < 1.6 * a) E('lotus', 'guillotine', i, [i], 1);
    if (!inv && up > 1.8 * b && up > .9 * a && c[i] > c[i - 1] && c[i] > ma20[i] && ma20[i] > ma20[i - 5] && V[i] > 1.2 && !(c[i - 1] > c[i - 21] + 7 * a)) { for (let j = i + 1; j < Math.min(N, i + 6); j++) { if (l[j] < l[i]) break; if (c[j] > h[i]) { E('immortal', null, j, [i], 1); break; } } }
    if (!inv && ma5[i] > ma10[i] && ma5[i - 1] <= ma10[i - 1] && ma60[i] > ma60[i - 10]) { let k = i - 1; while (k > i - 16 && ma5[k] <= ma10[k]) k--; const n = i - k; if (n >= 3 && n <= 14 && ma5[k] > ma10[k]) { let pk = k; for (let q = k; q > k - 12; q--) if (h[q] > h[pk]) pk = q; let lw = pk; for (let q = pk; q <= i; q++) if (l[q] < l[lw]) lw = q; if (h[pk] - ma60[pk] > 3.5 * a && min(l, pk, i) > ma60[i] && h[pk] - l[lw] > 1.5 * a && ma5[pk] > ma10[pk] && ma10[pk] > ma60[pk] && c[pk - 20] - ma60[pk - 20] < 2 * a) E('duck_head', null, i, [[pk, 'H'], [lw, 'L'], [i, 'H']], 1); } } } }
T.detect = s => { if (s._pt) return s._pt; const out = [], emit = x => out.push(x), m = mirror(s); shapes(s, false, emit); shapes(m, true, emit); marks(s, false, emit); marks(m, true, emit);
  const seen = {}, r = out.sort((a, b) => a.t - b.t).filter(x => { const k = x.id + x.t; if (seen[k]) return false; seen[k] = 1; return true; }); Object.defineProperty(s, '_pt', { value: r, enumerable: false }); return r; };

/* ---------- pattern hunt ---------- */
/* Window for an occurrence: everything up to its trigger bar is visible. */
T.huntWindow = (s, x) => { const a = Math.min(...x.pts.map(p => p[0])), span = x.t - a, pad = x.mark ? 34 : Math.max(22, Math.round(span * .55)); return [Math.max(0, a - pad), x.t]; };
/* Does this tap land on point n of any real occurrence that fits the taps so far? Tolerance in bars. */
T.huntTap = (cands, taps, bar, side, tol) => { const n = taps.length; return cands.filter(x => { const p = x.pts[n]; return p && Math.abs(p[0] - bar) <= tol && (p[1] === 'B' || side == null || p[1] === side); }); };

if (typeof module !== 'undefined') module.exports = T; root.TP = T;
})(typeof globalThis !== 'undefined' ? globalThis : this);
