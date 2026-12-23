/* Multi-factor scoring for the 300 largest A-shares, month by month. No DOM. Medium and low frequency only: one rebalance a month. */
(function (root) {
'use strict';
const FX = {};
/* Families and the published recipe each one follows. [raw measure, weight, sign]; `sec` = compared inside its own industry group, as MSCI does for value and quality. */
FX.FAM = {
  value:    { sec: 1, use: [['ep', .67, 1], ['bp', .33, 1]] },                                   // MSCI Diversified Multiple-Factor: .33 B/P + .67 earnings yield
  quality:  { sec: 1, use: [['roe', 1, 1], ['lev', 1, -1], ['evar', 1, -1]] },                   // MSCI Quality: ROE, leverage, earnings variability, equal
  profit:   { sec: 1, use: [['gpa', 1, 1], ['roe', 1, 1], ['roa', 1, 1], ['cfoa', 1, 1], ['gm', 1, 1], ['acc', 1, 1]] },   // AQR Quality Minus Junk, profitability, equal
  growth:   { sec: 1, use: [['sgro', .47, 1], ['egro', .24, 1]] },                               // Barra CNE5 growth without the two analyst-forecast parts
  momentum: { sec: 0, use: [['m6', .5, 1], ['m12', .5, 1]] },                                    // MSCI Momentum: 6 and 12 months, last month skipped, divided by volatility
  lowrisk:  { sec: 0, use: [['beta', 1, -1], ['vol', 1, -1]] },                                  // Two Sigma lens "Low Risk": low beta, low volatility, equal
  size:     { sec: 0, use: [['cap', 1, -1]] },                                                   // smaller is higher, inside the largest 300
  calm:     { sec: 0, use: [['turn', 1, -1]] },                                                  // Liu-Stambaugh-Yuan CH-4: 20-day turnover over 250-day, low is good
  reversal: { sec: 0, use: [['rev', 1, -1]] },                                                   // last month's losers
};
FX.KEYS = Object.keys(FX.FAM);
FX.PRESETS = {
  dmf:    { value: 25, quality: 25, momentum: 25, size: 25 },
  lens:   { value: 20, quality: 20, momentum: 20, lowrisk: 20, size: 20 },
  qmj:    { profit: 33, growth: 33, lowrisk: 33 },
  ch4:    { value: 33, size: 33, calm: 33 },
  broker: { value: 33, profit: 33, growth: 33 },
  equal:  Object.fromEntries(Object.keys(FX.FAM).map(k => [k, 10])),
};
FX.SPLIT = '2022-12-31';       // recipes are tuned on signals up to here; later months stay sealed until asked for
FX.COST = .0003 + .0008;       // buy plus sell, same as the trading desk

const SECT = { fin: '银行 证券 保险 多元金融 房地产 综合', tech: '半导体 软件 消费电子 通信 元件 计算机 光学 IT服务 游戏 军工电子 广告 数字媒体 影视 电视 互联网 电子化学 其他电子 出版', health: '生物 化学制药 医疗 中药 医药', energy: '电力 光伏 煤炭 炼化 油服 油气 燃气 焦炭 风电 电池 其他电源 电网',
  cons: '白酒 非白酒 白色家电 养殖 饲料 饮料 一般零售 调味 食品 旅游 小家电 家电 服装 农产品 文娱 纺织 酒店 化妆 教育 休闲 厨卫 黑色家电 种植 饰品 贸易 照明', mat: '工业金属 能源金属 化学制品 化学原料 化学纤维 普钢 特钢 冶钢 农化 贵金属 水泥 装修建材 小金属 玻璃 塑料 造纸 非金属 金属新材料', ind: '' };
/* First match wins on the longest name, so 白色家电 is consumer and 军工电子 is tech. Anything left is industry. */
const WORDS = Object.entries(SECT).flatMap(([g, s]) => s.split(' ').filter(Boolean).map(w => [w, g])).sort((a, b) => b[0].length - a[0].length);
FX.sector = board => (WORDS.find(([w]) => board.startsWith(w)) || [0, 'ind'])[1];

const mean = a => a.reduce((t, x) => t + x, 0) / a.length, sdev = a => { const m = mean(a); return Math.sqrt(a.reduce((t, x) => t + (x - m) ** 2, 0) / a.length); };
/* Pull the extreme 5% at each end in, then (x - average) / standard deviation. Missing values stay null. */
FX.z = v => { const n = v.filter(x => x != null).sort((a, b) => a - b); if (n.length < 5) return v.map(() => null); const lo = n[Math.floor(.05 * (n.length - 1))], hi = n[Math.ceil(.95 * (n.length - 1))], w = v.map(x => x == null ? null : Math.min(hi, Math.max(lo, x))), q = w.filter(x => x != null), m = mean(q), s = sdev(q); return w.map(x => x == null ? null : s ? (x - m) / s : 0); };
const inside = (v, g) => { const out = Array(v.length).fill(null); for (const k of new Set(g)) { const ix = g.map((x, i) => x === k ? i : -1).filter(i => i >= 0), z = FX.z(ix.map(i => v[i])); ix.forEach((i, j) => out[i] = z[j]); } return out; };
/* rows: raw measures of one month; sec: industry group per row. Returns {family: [score]}; a missing measure is left out and the rest reweighted. */
FX.families = (rows, sec) => { const out = {}; for (const f of FX.KEYS) { const { sec: s, use } = FX.FAM[f], Z = use.map(([k]) => { const v = rows.map((r, i) => r[k] == null || sec[i] === 'fin' && ['cfoa', 'acc', 'gpa', 'gm'].includes(k) ? null : r[k]); return s ? inside(v, sec) : FX.z(v); });
  const c = rows.map((_, i) => { let t = 0, w = 0; use.forEach(([, a, g], j) => { if (Z[j][i] != null) { t += a * g * Z[j][i]; w += a; } }); return w ? t / w : 0; }); out[f] = FX.z(c).map(x => Math.max(-3, Math.min(3, x || 0))); } return out; };

/* ---------- compact storage: two characters per score, to 0.01 ---------- */
const A = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_', AT = Object.fromEntries([...A].map((c, i) => [c, i])), enc = (n, k) => { let s = ''; while (k--) { s = A[n % 64] + s; n = Math.floor(n / 64); } return s; }, dec = s => { let n = 0; for (const c of s) n = n * 64 + AT[c]; return n; };
/* month: {d, id:[stock index], ret:[next month's return or null], block:[1 = could not be bought], z:{family:[...]}} */
FX.pack = m => ({ d: m.d, n: m.id.length, id: m.id.map(i => enc(i, 2)).join(''), r: m.ret.map((r, i) => r == null ? '___' : enc(Math.round((r + 1) * 1e4) * 2 + m.block[i], 3)).join(''), z: FX.KEYS.map(f => m.z[f].map(x => enc(Math.round(x * 100) + 300, 2)).join('')) });
FX.unpack = p => { const m = { d: p.d, id: [], ret: [], block: [], z: {} }; for (let i = 0; i < p.n; i++) { m.id.push(dec(p.id.substr(2 * i, 2))); const q = p.r.substr(3 * i, 3), v = dec(q); m.ret.push(q === '___' ? null : (v >> 1) / 1e4 - 1); m.block.push(q === '___' ? 0 : v & 1); } FX.KEYS.forEach((f, j) => m.z[f] = m.id.map((_, i) => (dec(p.z[j].substr(2 * i, 2)) - 300) / 100)); return m; };

/* ---------- scoring and testing ---------- */
FX.score = (m, w) => { const on = FX.KEYS.filter(f => w[f]), W = on.reduce((t, f) => t + w[f], 0); return m.id.map((_, i) => W ? on.reduce((t, f) => t + w[f] * m.z[f][i], 0) / W : 0); };
const ranks = a => { const ix = a.map((_, i) => i).sort((p, q) => a[p] - a[q]), r = Array(a.length); for (let i = 0; i < ix.length;) { let j = i; while (j + 1 < ix.length && a[ix[j + 1]] === a[ix[i]]) j++; for (let k = i; k <= j; k++) r[ix[k]] = (i + j) / 2; i = j + 1; } return r; };
FX.corr = (a, b) => { const p = mean(a), q = mean(b); let x = 0, y = 0, z = 0; for (let i = 0; i < a.length; i++) { x += (a[i] - p) * (b[i] - q); y += (a[i] - p) ** 2; z += (b[i] - q) ** 2; } return y && z ? x / Math.sqrt(y * z) : 0; };
FX.rankIC = (a, b) => FX.corr(ranks(a), ranks(b));
/* Each month: rank, cut into five equal groups, hold to the next month-end. Group 0 has the best scores.
   `x` is the top group minus the average stock, after paying for the names that changed. */
FX.test = (months, w) => { const out = []; let prev = new Set(); for (const m of months) { const sc = FX.score(m, w), ix = m.id.map((_, i) => i).filter(i => m.ret[i] != null && !m.block[i]); if (ix.length < 50) continue;
    const s = ix.map(i => sc[i]), r = ix.map(i => m.ret[i]), o = ix.map((_, i) => i).sort((a, b) => s[b] - s[a] || m.id[ix[a]] - m.id[ix[b]]), q = [0, 1, 2, 3, 4].map(g => mean(o.slice(Math.round(g * o.length / 5), Math.round((g + 1) * o.length / 5)).map(i => r[i]))), top = new Set(o.slice(0, Math.round(o.length / 5)).map(i => m.id[ix[i]])), turn = [...top].filter(k => !prev.has(k)).length / top.size; prev = top;
    out.push({ d: m.d, ic: FX.rankIC(s, r), q, all: mean(r), turn, x: q[0] - mean(r) - turn * FX.COST }); } return out; };
const est = a => ({ m: mean(a), e: 1.96 * sdev(a) / Math.sqrt(Math.max(1, a.length - 1)) });
/* Averages with a 95% margin. x is per year. */
FX.sum = t => { if (!t.length) return null; const ic = est(t.map(m => m.ic)), x = est(t.map(m => m.x)); return { n: t.length, ic: ic.m, icE: ic.e, icir: ic.m / (sdev(t.map(m => m.ic)) || 1), x: x.m * 12, xE: x.e * 12, q: [0, 1, 2, 3, 4].map(g => mean(t.map(m => m.q[g] - m.all)) * 12), turn: mean(t.slice(1).map(m => m.turn)), real: Math.abs(x.m) > x.e }; };
FX.halves = (months, w) => { const t = FX.test(months, w); return { old: t.filter(m => m.d <= FX.SPLIT), fresh: t.filter(m => m.d > FX.SPLIT) }; };
if (typeof module !== 'undefined') module.exports = FX; root.FX = FX;
})(typeof globalThis !== 'undefined' ? globalThis : this);
