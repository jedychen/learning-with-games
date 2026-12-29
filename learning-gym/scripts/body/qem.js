/* Thins out chosen regions of a triangle mesh by collapsing a vertex onto a neighbour (the survivors keep their own place and data).
   P: positions; P2: a second shape of the same mesh to respect as well (or null); tris; can[i]: may vertex i be removed; region[i]: its region name; keep: { region: share to keep }. */
const { sub, cross, dot, len, unit } = require('./vec.js');
function thin(P, P2, tris, can, region, keep) { const n = P.length, alive = new Uint8Array(n).fill(1), T = tris.map(t => t.slice()), tAlive = new Uint8Array(T.length).fill(1), VT = Array.from({ length: n }, () => new Set());
  T.forEach((t, i) => t.forEach(v => VT[v].add(i)));
  const quad = Q => { const q = Array.from({ length: n }, () => new Float64Array(10)); const addPlane = (v, a, b, c, d, w) => { const m = q[v]; m[0] += a * a * w; m[1] += a * b * w; m[2] += a * c * w; m[3] += a * d * w; m[4] += b * b * w; m[5] += b * c * w; m[6] += b * d * w; m[7] += c * c * w; m[8] += c * d * w; m[9] += d * d * w; };
    const edges = new Map(); T.forEach(t => { const nn = cross(sub(Q[t[1]], Q[t[0]]), sub(Q[t[2]], Q[t[0]])), ar = len(nn) / 2, u = unit(nn), d = -dot(u, Q[t[0]]); for (const v of t) addPlane(v, u[0], u[1], u[2], d, ar);
      for (let k = 0; k < 3; k++) { const a = t[k], b = t[(k + 1) % 3], key = a < b ? a + '_' + b : b + '_' + a; (edges.get(key) || edges.set(key, []).get(key)).push([a, b, u]); } });
    const bnd = new Uint8Array(n), bedge = new Set();
    for (const [key, l] of edges) if (l.length === 1) { const [a, b, u] = l[0], e = sub(Q[b], Q[a]), pn = unit(cross(e, u)), d = -dot(pn, Q[a]), w = dot(e, e) * 4; addPlane(a, pn[0], pn[1], pn[2], d, w); addPlane(b, pn[0], pn[1], pn[2], d, w); bnd[a] = bnd[b] = 1; bedge.add(key); }
    return { q, bnd, bedge }; };
  const A = quad(P), B = P2 ? quad(P2) : null, bnd = A.bnd, bedge = A.bedge;
  const err = (m, p) => m[0] * p[0] * p[0] + 2 * m[1] * p[0] * p[1] + 2 * m[2] * p[0] * p[2] + 2 * m[3] * p[0] + m[4] * p[1] * p[1] + 2 * m[5] * p[1] * p[2] + 2 * m[6] * p[1] + m[7] * p[2] * p[2] + 2 * m[8] * p[2] + m[9];
  const nb = u => { const s = new Set(); for (const ti of VT[u]) for (const v of T[ti]) if (v !== u) s.add(v); return s; };
  const ekey = (a, b) => a < b ? a + '_' + b : b + '_' + a;
  function cost(u, v) { if (bnd[u] && !(bnd[v] && bedge.has(ekey(u, v)))) return Infinity;
    /* the link condition: u and v may share only the corners of the triangles they share */
    const nu = nb(u), nv = nb(v); let shared = 0, common = 0; for (const ti of VT[u]) if (T[ti].includes(v)) shared++; for (const w of nu) if (nv.has(w)) common++; if (common !== shared) return Infinity;
    /* no triangle may turn over */
    for (const ti of VT[u]) { const t = T[ti]; if (t.includes(v)) continue; const o = t.map(w => P[w]), m = t.map(w => (w === u ? P[v] : P[w])), n0 = cross(sub(o[1], o[0]), sub(o[2], o[0])), n1 = cross(sub(m[1], m[0]), sub(m[2], m[0])); if (dot(unit(n0), unit(n1)) < .25 || len(n1) < 1e-9) return Infinity; }
    const m = new Float64Array(10); for (let k = 0; k < 10; k++) m[k] = A.q[u][k] + A.q[v][k]; let c = err(m, P[v]);
    if (B) { const m2 = new Float64Array(10); for (let k = 0; k < 10; k++) m2[k] = B.q[u][k] + B.q[v][k]; c += err(m2, P2[v]); }
    return c + 1e-7 * len(sub(P[u], P[v])); }
  const best = new Array(n).fill(null), count = {}; for (let i = 0; i < n; i++) if (can[i]) count[region[i]] = (count[region[i]] || 0) + 1;
  const start = { ...count }, refresh = u => { let b = null; if (alive[u] && can[u] && count[region[u]] > start[region[u]] * keep[region[u]]) for (const v of nb(u)) { const c = cost(u, v); if (c < Infinity && (!b || c < b[1])) b = [v, c]; } best[u] = b; };
  for (let i = 0; i < n; i++) refresh(i);
  for (;;) { let u = -1; for (let i = 0; i < n; i++) if (best[i] && (u < 0 || best[i][1] < best[u][1])) u = i; if (u < 0) break;
    if (count[region[u]] <= start[region[u]] * keep[region[u]]) { best[u] = null; continue; }
    const v = best[u][0], touched = nb(u); touched.add(v); for (const w of nb(v)) touched.add(w);
    for (let k = 0; k < 10; k++) { A.q[v][k] += A.q[u][k]; if (B) B.q[v][k] += B.q[u][k]; }
    for (const ti of [...VT[u]]) { const t = T[ti]; if (t.includes(v)) { tAlive[ti] = 0; for (const w of t) VT[w].delete(ti); } else { t[t.indexOf(u)] = v; VT[v].add(ti); } }
    /* boundary edges that ended at u now end at v */
    if (bnd[u]) for (const w of touched) if (bedge.has(ekey(u, w))) { bedge.delete(ekey(u, w)); if (w !== v) bedge.add(ekey(v, w)); }
    VT[u].clear(); alive[u] = 0; best[u] = null; count[region[u]]--; touched.delete(u); for (const w of touched) refresh(w); }
  return { alive, tris: T.filter((t, i) => tAlive[i]), start, count }; }
module.exports = { thin };
