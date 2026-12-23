/* Smaller market data, no loss. Close is the change from the day before; open, high and low are distances from close. */
(function (root) {
'use strict';
const dec = a => { let d = 0; for (const x of a) { const e = String(x).split('.')[1]; if (e && e.length > d) d = e.length; } return d; };
/* 2-hour bars: day index as steps, prices as for daily bars */
const pack2 = q => { const n = Math.max(...['o', 'h', 'l', 'c'].map(x => dec(q[x]))), K = 10 ** n, I = x => q[x].map(v => Math.round(v * K)), c = I('c'), z = { n, i: q.i.map((v, j) => j ? v - q.i[j - 1] : v), v: q.v, c: c.map((v, j) => j ? v - c[j - 1] : v) }; for (const x of ['o', 'h', 'l']) z[x] = I(x).map((v, j) => v - c[j]); return z; };
const unpack2 = z => { const K = 10 ** z.n, run = a => { let t = 0; return a.map(v => t += v); }, c = run(z.c), px = x => z[x].map((v, j) => (v + c[j]) / K); return { i: run(z.i), o: px('o'), h: px('h'), l: px('l'), c: c.map(v => v / K), v: z.v }; };
const pack = stocks => { const cal = {}, out = {}; for (const k in stocks) { const s = stocks[k], c = s.m === 'US' ? 'US' : 'CN'; (cal[c] = cal[c] || new Set()); s.d.forEach(d => cal[c].add(d)); } for (const c in cal) cal[c] = [...cal[c]].sort();
  for (const k in stocks) { const s = stocks[k], C = cal[s.m === 'US' ? 'US' : 'CN'], at = new Map(C.map((d, i) => [d, i])), n = Math.max(...['o', 'h', 'l', 'c'].map(x => dec(s[x]))), K = 10 ** n, I = x => s[x].map(v => Math.round(v * K)), c = I('c'), z = { ...s, n }; if (s.h2) z.h2 = pack2(s.h2);
    const day = s.d.map(d => at.get(d)), have = new Set(day); z.d = [day[0], day.at(-1)]; z.x = []; for (let i = day[0]; i <= day.at(-1); i++) if (!have.has(i)) z.x.push(i);
    z.c = c.map((v, i) => i ? v - c[i - 1] : v); for (const x of ['o', 'h', 'l']) z[x] = I(x).map((v, i) => v - c[i]); out[k] = z; }
  return { cal, stocks: out }; };
const unpack = p => { const out = {}; for (const k in p.stocks) { const z = p.stocks[k], C = p.cal[z.m === 'US' ? 'US' : 'CN'], K = 10 ** z.n, skip = new Set(z.x), s = { ...z }; delete s.n; delete s.x; s.d = []; for (let i = z.d[0]; i <= z.d[1]; i++) if (!skip.has(i)) s.d.push(C[i]);
    let t = 0; const c = z.c.map(v => t += v); s.c = c.map(v => v / K); for (const x of ['o', 'h', 'l']) s[x] = z[x].map((v, i) => (v + c[i]) / K); if (z.h2) s.h2 = unpack2(z.h2); out[k] = s; } return out; };
/* 134600000 is written 1346e5 */
const json = o => JSON.stringify(o).replace(/(\d*[1-9])(0{3,})(?=[,\]])/g, (m, a, b) => a + 'e' + b.length);
const api = { pack, unpack, json }; if (typeof module !== 'undefined') module.exports = api; root.PACK = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
