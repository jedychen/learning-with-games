/* The buy and sell opinion shown while playing. It reads only bars up to day i. Words live in terms.js. */
(function (root) {
'use strict';
const T = root.TP || require('./engine.js');
const K = {}, TOOLS = K.TOOLS = ['macd', 'rsi', 'atr', 'vol', 'flow'];
const last = (s, i, id, n) => { for (let k = 0; k < n; k++) { const d = T.signals[id](s, i - k); if (d) return { d, ago: k }; } return null; };
/* One reading per tool: [case, lean, numbers for the sentence]. Lean: +1 buy, -1 sell, 0 neither. */
K.read = (s, i, tool) => { const st = T.study(s), q = (id, n) => last(s, i, id, n);
  if (tool === 'macd') { const dv = q('macd_div', 5), x = q('macd_cross', 4), h = st.hist, up = st.dif[i] > st.dea[i];
    if (dv) return [dv.d > 0 ? 'divU' : 'divD', dv.d, [dv.ago]];
    if (x && (x.d > 0) === up) return [(x.d > 0 ? 'xU' : 'xD') + (st.dif[i] > 0 ? 'hi' : 'lo'), x.d, [x.ago]];
    if (!up && h[i] > h[i - 1] && h[i - 1] > h[i - 2]) return ['easeU', 0, []]; if (up && h[i] < h[i - 1] && h[i - 1] < h[i - 2]) return ['easeD', 0, []];
    return [up ? (st.dif[i] > 0 ? 'runU' : 'bounce') : st.dif[i] < 0 ? 'runD' : 'dip', 0, []]; }
  if (tool === 'rsi') { const r = st.rsi[i], tn = q('rsi_turn', 4), dv = q('rsi_div', 5);
    if (dv) return [dv.d > 0 ? 'divU' : 'divD', dv.d, [dv.ago, r]]; if (tn && (tn.d > 0 ? r >= 30 : r <= 70)) return [tn.d > 0 ? 'backU' : 'backD', tn.d, [tn.ago, r]];
    return [r < 30 ? 'cold' : r > 70 ? 'hot' : r >= 50 ? 'firm' : 'soft', 0, [0, r]]; }
  if (tool === 'atr') { const A = st.atr[i], was = st.atr[i - 20] || A, far = (s.c[i] - st.ma20[i]) / A; return [far > 2 ? 'farU' : far < -2 ? 'farD' : A > was * 1.25 ? 'wild' : A < was * .8 ? 'calm' : 'usual', 0, [A, 100 * A / s.c[i], Math.abs(far)]]; }
  if (tool === 'vol') { const c = q('vol_climax', 6), v = st.vr[i], up = s.c[i] >= s.c[i - 1]; if (c) return [c.d > 0 ? 'climaxU' : 'climaxD', c.d, [c.ago, v]]; return [v >= 1.5 ? (up ? 'pushU' : 'pushD') : v < .7 ? 'quiet' : 'usual', 0, [0, v]]; }
  if (!st.f5 || st.f5[i] == null) return null; const c = q('flow_div', 6), f = st.f5[i] / 100; if (c && Math.sign(f) === c.d) return [c.d > 0 ? 'turnU' : 'turnD', c.d, [c.ago, Math.abs(f)]]; return [f > 3 ? 'in' : f < -3 ? 'out' : 'even', 0, [0, Math.abs(f)]]; };
/* Four conditions for one side. d = +1 asks "should I buy?", d = -1 asks "should I sell?" */
K.check = (s, i, d) => { const st = T.study(s), ev = T.evidence(s, i, TOOLS), n = g => new Set(ev.filter(e => e.dir === g).map(e => e.tool)).size, w = T.stages(s, 'W')[i], far = d * (s.c[i] - st.ma20[i]) / st.atr[i];
  return { tools: n(d), against: n(-d), week: w, far, ok: [n(d) >= 2, n(-d) === 0, d > 0 ? w === 1 || w === 2 : w === 3 || w === 4, far <= 2] }; };
K.all = c => c.ok.every(Boolean);
/* Two levels: 2 = every condition met, 1 = only the second tool is missing. */
K.level = c => K.all(c) ? 2 : c.tools === 1 && c.ok[1] && c.ok[2] && c.ok[3] ? 1 : 0;
/* Without a trade: buy, short, or wait. In a trade: close, tighten, or hold. */
K.plan = (s, r, i = r.i) => { const up = K.check(s, i, 1), dn = K.check(s, i, -1), A = T.study(s).atr[i], p = i === r.i && r.pos;
  if (p) { const me = p.dir > 0 ? up : dn, gain = p.dir * (s.c[i] - p.entry) / A, room = p.dir * (s.c[i] - p.stop) / A; const id = me.against >= 2 ? 'close' : me.against === 1 ? 'tight' : gain >= 2 && room > 2.5 ? 'trail' : 'hold'; return { id, dir: p.dir, up, dn, gain, room }; }
  const u = K.level(up), d = K.level(dn), id = u === 2 ? 'buy' : d === 2 ? (T.canShort(s) ? 'short' : 'avoid') : u ? 'tryU' : d ? (T.canShort(s) ? 'tryD' : 'avoid') : up.tools && dn.tools ? 'mixed' : up.tools >= 2 ? 'blockU' : dn.tools >= 2 ? 'blockD' : up.tools ? 'oneU' : dn.tools ? 'oneD' : 'none'; return { id, dir: 0, up, dn }; };
root.COACH = K; if (typeof module !== 'undefined') module.exports = K;
})(globalThis);
