/* Paints the fifteen muscle regions of the game onto the resting half body. Each is a soft-edged area described on the bone it lies on:
   how far along the bone, and which way round it. Returns, per vertex, the two strongest regions. */
const X = require('./vec.js'); const { add, sub, mul, dot, cross, len, unit, perp } = X;
const MUS = ['chest', 'delts', 'biceps', 'triceps', 'forearms', 'abs', 'obliques', 'lats', 'upback', 'lowback', 'glutes', 'hipflex', 'quads', 'hams', 'calves'];
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const band = (x, a, b, s = 1) => ss(a - s, a + s, x) * (1 - ss(b - s, b + s, x));           // 1 between a and b, soft over 2s at each end
const ang = (x, c, half, s = 12) => { let d = Math.abs(((x - c + 540) % 360) - 180); return 1 - ss(half - s, half + s, d); };   // 1 within `half` degrees of c
function normals(o) { const n = o.P.map(() => [0, 0, 0]), tri = (a, b, c) => { const u = cross(sub(o.P[b], o.P[a]), sub(o.P[c], o.P[a])); for (const i of [a, b, c]) { n[i][0] += u[0]; n[i][1] += u[1]; n[i][2] += u[2]; } };
  for (const q of o.quads) { tri(q[0], q[1], q[2]); tri(q[0], q[2], q[3]); } for (const t of o.tris) tri(t[0], t[1], t[2]); return n.map((v, i) => { if (i < o.nMid) v[2] = 0; return unit(v); }); }
function paint(o) { const J = o.J, P = o.P, Nn = normals(o), out = [];
  const W = (i, a, b) => o.skin[i].reduce((s, e) => s + (e[0] >= a && e[0] <= b ? e[1] : 0), 0);
  /* a limb's own coordinates: t along it, deg round it (0 front, 90 outer side, 180 back, -90 inner side) */
  const limb = (a, b, front, outer) => { const ax = unit(sub(b, a)), L = len(sub(b, a)), f = unit(perp(front, ax)), l0 = unit(cross(ax, f)), l = dot(l0, outer) < 0 ? mul(l0, -1) : l0; return p => { const d = sub(p, a), r = perp(d, ax); return { t: dot(d, ax) / L, deg: Math.atan2(dot(r, l), dot(r, f)) * 180 / Math.PI, rad: len(r) }; }; };
  const thigh = limb(J.H, J.K, [1, 0, 0], [0, 0, 1]), calf = limb(J.K, J.A, [1, 0, 0], [0, 0, 1]);
  const pole = unit(perp(sub(J.E, J.S), unit(sub(J.W, J.S)))), uarm = limb(J.S, J.E, mul(pole, -1), [0, 1, 1]), farm = limb(J.E, J.W, mul(pole, -1), [0, 1, 1]);
  const hipY = J.hip[1], shY = J.sh[1], cx = 3.5;
  P.forEach((p, i) => { const n = Nn[i], m = {}; const [x, y, z] = p, th = Math.atan2(z, x - cx) * 180 / Math.PI;
    const wT = W(i, 0, 3) + W(i, 6, 6) + W(i, 23, 23), wU = W(i, 7, 10), wF = W(i, 11, 14), wTh = W(i, 16, 18), wC = W(i, 19, 20), wN = W(i, 4, 5);
    const tors = ss(.25, .6, wT + wU * .6 + wTh * .5 + W(i, 4, 4) * .8), front = ss(.05, .45, n[0]), back = ss(.05, .45, -n[0]);
    /* trunk, front */
    m.chest = tors * band(y, 105.8 + z * .13, 120.6 - z * .05, 1.1) * ang(th, 0, 74, 9) * front * ss(.3, 1.1, z) * (1 - ss(.75, .95, wU));
    m.abs = tors * band(y, 81.5, 105.4, 3) * (1 - ss(4.4, 7.8, z)) * ss(.2, .55, n[0]);
    m.obliques = tors * band(y, 83.5, 104.6, 3) * ss(4.8, 8.2, z) * ang(th, 62, 44, 14);
    m.hipflex = tors * band(y, 76, 85, 1.3) * band(z, 5.2, 12.2, 1) * ss(.35, .7, n[0]);
    /* trunk, back */
    /* the trapezius and what lies under it: a kite from the base of the skull out to the shoulders and down to a point in the middle of the back */
    const kite = 102.5 + Math.min(z, 13) * .95;
    m.upback = tors * Math.max(band(y, kite, 130.5, 1.4) * back * (1 - ss(12, 15, z)), band(y, 119, 131.5, 1.3) * ss(.1, .5, n[1] - n[0] * .5) * (1 - ss(11, 14, z)) * ss(-3, 1.5, -x + 4.5));
    /* the lats: from under the armpit, across the back below the kite, narrowing toward the spine at the waist */
    m.lats = tors * band(y, 93 + Math.max(0, z - 6) * .35, Math.min(116.5, kite + .5), 1.4) * ang(th, 142, 40, 9) * ss(3.2 + Math.max(0, 100 - y) * .25, 5.4 + Math.max(0, 100 - y) * .25, z) * (1 - ss(.7, .9, wU));
    m.lowback = tors * band(y, 83, 104.5, 3.5) * back * (1 - ss(2.6 + Math.max(0, 100 - y) * .25, 6.4 + Math.max(0, 100 - y) * .25, z));
    m.glutes = ss(.3, .6, wT + wTh) * band(y, 71.5, 90.5, 1.5) * ss(.0, .4, -n[0] + .12) * ss(1.2, 2.6, z + (y - 71) * .25) * (1 - ss(96, 118, th < 0 ? 180 : 180 - th) * 0) * ang(th, 150, 62, 10);
    /* leg */
    if (wTh > .05) { const c = thigh(p), k = ss(.15, .55, wTh + W(i, 0, 0) * .3);
      m.quads = k * band(c.t, .11, .96, .04) * ang(c.deg, 18, 86, 12); m.hams = k * band(c.t, .15, .95, .04) * ang(c.deg, 190, 62, 12);
      m.hipflex = Math.max(m.hipflex, k * band(c.t, -.1, .13, .035) * ang(c.deg, 4, 40, 12) * ss(3.2, 5.2, z)); m.glutes = Math.max(m.glutes, k * band(c.t, -.3, .1, .04) * ang(c.deg, 170, 80, 12)); }
    if (wC > .05) { const c = calf(p); m.calves = ss(.2, .6, wC) * band(c.t, .03, .6, .04) * ang(c.deg, 180, 88, 12); }
    /* arm */
    if (wU + W(i, 6, 6) + W(i, 3, 3) > .05) { const c = uarm(p), k = ss(.15, .5, wU), dS = len(sub(p, J.S));
      m.biceps = k * band(c.t, .29, .93, .04) * ang(c.deg, -12, 62, 12); m.triceps = k * band(c.t, .17, .95, .04) * ang(c.deg, 172, 80, 12);
      /* the deltoid: a cap over the joint and down the outer arm, not into the armpit and not past the tip of the shoulder toward the neck */
      const cap = ss(.1, .4, wU + W(i, 6, 6) * .7) * band(c.t, -.42, .4, .05) * ang(c.deg, 90, 118 - ss(.1, .4, c.t) * 30, 14) * (1 - ss(8.6, 10.4, dS + Math.max(0, -c.t) * 6)) * ss(-.5, 1.5, z - (J.S[2] - 7.5));
      m.delts = cap; m.chest *= 1 - cap * .9; m.upback *= 1 - cap * .9; m.lats *= 1 - cap; }
    if (wF > .05) { const c = farm(p); m.forearms = ss(.25, .6, wF) * band(c.t, .0, .78, .05); }
    const l = MUS.map((nm, k) => [k, Math.max(0, Math.min(1, m[nm] || 0))]).filter(e => e[1] > .03).sort((a, b) => b[1] - a[1]).slice(0, 2); out.push(l); });
  return out; }
module.exports = { paint, MUS };
if (require.main === module) { const soft = require('./soft.js'), { finish } = require('./stage3.js'), o = finish(process.argv[2] || 'male', +(process.argv[3] || .8)), pa = paint(o);
  const COL = [[.95, .3, .3], [.98, .62, .15], [.3, .7, .95], [.55, .35, .9], [.35, .8, .6], [.95, .85, .2], [.2, .55, .3], [.15, .4, .85], [.85, .3, .7], [.5, .25, .15], [.9, .45, .55], [.4, .9, .9], [.75, .2, .2], [.2, .3, .6], [.6, .75, .2]];
  const n = o.P.length, mir = i => (i < o.nMid ? i : n + i - o.nMid), FP = [...o.P, ...o.P.slice(o.nMid).map(p => [p[0], p[1], -p[2]])], T = [], C = FP.map(() => [.84, .82, .78]);
  pa.forEach((l, i) => { let c = [.84, .82, .78]; for (const [k, w] of [...l].reverse()) c = c.map((x, j) => x + (COL[k][j] - x) * w); C[i] = c; C[mir(i)] = c; });
  const tri = (a, b, c) => { T.push([a, b, c]); T.push([mir(a), mir(c), mir(b)]); }; for (const q of o.quads) { tri(q[0], q[1], q[2]); tri(q[0], q[2], q[3]); } for (const t of o.tris) tri(t[0], t[1], t[2]);
  soft.render((process.env.BODY_PREVIEW || '.') + '/paint.png', FP, T, C, [{ yaw: 90, pitch: 0 }, { yaw: -90, pitch: 0 }, { yaw: 0, pitch: 0 }, { yaw: 180, pitch: 0 }], { w: 300, h: 600, smooth: 1 });
  console.log(MUS.map((m, k) => m + ' ' + pa.filter(l => l.some(e => e[0] === k && e[1] > .5)).length).join(', ')); }
