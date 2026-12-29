/* Stage 3: thin out head, hands and feet, renumber, and hand back the final half mesh. */
const X = require('./vec.js'), S2 = require('./stage2.js'), { thin } = require('./qem.js'); const { add, sub, mul, len } = X;
function finish(sex, muscle, keep = { head: .2, hand: .2, foot: .22 }) { const r = S2.build(sex, muscle), { P, quads, skin, grip, OFF } = r, n = P.length;
  const G = P.map(p => p.slice()); for (const [k, d] of grip) G[k] = add(G[k], d);
  const regOf = l => { const w = { head: 0, hand: 0, foot: 0 }; for (const [b, x] of l) { if (b === 5) w.head += x; else if (b >= 6) { const o = (b - 6) % 17; if (o === OFF.hand) w.hand += x; else if (o >= OFF.foot) w.foot += x; } } return Object.keys(w).find(k => w[k] > .995) || null; };
  const region = skin.map(regOf), can = region.map(x => !!x);
  /* quads that touch a removable vertex become triangles; the rest stay quads */
  const keepQ = [], tris = []; for (const q of quads) { if (q.some(i => can[i])) tris.push([q[0], q[1], q[2]], [q[0], q[2], q[3]]); else keepQ.push(q); }
  const t = thin(P, G, tris, can, region, keep);
  /* a vertex is used if a quad or a surviving triangle holds it */
  const used = new Uint8Array(n); for (const q of keepQ) for (const i of q) used[i] = 1; for (const tr of t.tris) for (const i of tr) used[i] = 1;
  const map = new Int32Array(n).fill(-1); let m = 0, nMid = 0; for (let i = 0; i < n; i++) if (used[i]) { map[i] = m++; if (i < r.nMid) nMid++; }
  const out = { P: [], skin: [], grip: [], quads: keepQ.map(q => q.map(i => map[i])), tris: t.tris.map(q => q.map(i => map[i])), nMid, J: r.J, r, map, thinStart: t.start, thinEnd: t.count };
  for (let i = 0; i < n; i++) if (used[i]) { out.P.push(P[i]); out.skin.push(skin[i]); } for (const [k, d] of grip) if (used[k]) out.grip.push([map[k], d]);
  return out; }
module.exports = { finish };
if (require.main === module) { const soft = require('./soft.js'), o = finish(process.argv[2] || 'male', +(process.argv[3] || .8));
  console.log('verts', o.P.length, 'mid', o.nMid, 'quads', o.quads.length, 'tris', o.tris.length, 'thinned', JSON.stringify(o.thinStart), '->', JSON.stringify(o.thinEnd), 'grip', o.grip.length);
  /* the whole body from the half, to look at */
  const n = o.P.length, mir = i => (i < o.nMid ? i : n + i - o.nMid), FP = [...o.P, ...o.P.slice(o.nMid).map(p => [p[0], p[1], -p[2]])], T = [];
  const tri = (a, b, c) => { T.push([a, b, c]); T.push([mir(a), mir(c), mir(b)]); }; for (const q of o.quads) { tri(q[0], q[1], q[2]); tri(q[0], q[2], q[3]); } for (const t of o.tris) tri(t[0], t[1], t[2]);
  soft.render((process.env.BODY_PREVIEW || '.') + '/s3-body.png', FP, T, null, [{ yaw: 90, pitch: 0 }, { yaw: 0, pitch: 0 }, { yaw: -90, pitch: 0 }, { yaw: 40, pitch: 15 }], { w: 300, h: 560, smooth: 1 });
  soft.render((process.env.BODY_PREVIEW || '.') + '/s3-head.png', FP, T, null, [{ yaw: 90, pitch: 0 }, { yaw: 40, pitch: 10 }, { yaw: 0, pitch: 0 }, { yaw: -120, pitch: 10 }], { w: 260, h: 260, smooth: 1, center: [4, 139, 0], radius: 14 });
  const G = FP.map(p => p.slice()); for (const [k, d] of o.grip) { G[k] = add(G[k], d); if (k >= o.nMid) G[mir(k)] = add(G[mir(k)], [d[0], d[1], -d[2]]); }
  soft.render((process.env.BODY_PREVIEW || '.') + '/s3-hand.png', G, T, null, [{ yaw: 90, pitch: 0 }, { yaw: 0, pitch: 0 }, { yaw: 0, pitch: 80 }, { yaw: 180, pitch: -30 }], { w: 260, h: 260, smooth: 1, center: o.J.kn, radius: 9 });
  soft.render((process.env.BODY_PREVIEW || '.') + '/s3-foot.png', FP, T, null, [{ yaw: 0, pitch: 10 }, { yaw: 60, pitch: 25 }, { yaw: 0, pitch: 85 }], { w: 300, h: 220, smooth: 1, center: [8, 4, 17], radius: 15 }); }
