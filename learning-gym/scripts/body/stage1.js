/* Stage 1: the MakeHuman shape in the game's space, re-proportioned to the game's skeleton. Exports the posed full mesh and joints. */
const mh = require('./mh.js'), X = require('./vec.js'); const { add, sub, mul, dot, len, unit, mv, mm, I3, rotAxis, stretch } = X;
const RIGLEN = { thigh: 36.75, shin: 36.9, uarm: 27.9, farm: 21.9, ankH: 5.85, shY: 123 };
function make(sex, muscle) { const { V, F, G } = mh.loadObj(), gr = mh.groups(), W = mh.weights(), R = mh.rig(), raw = mh.shape(V, sex, muscle), NB = 13380;
  let lo = 1e9, hi = -1e9; for (let i = 0; i < NB; i++) { lo = Math.min(lo, raw[i][1]); hi = Math.max(hi, raw[i][1]); } const f = 150 / (hi - lo);
  const P = raw.map(p => [p[2] * f, (p[1] - lo) * f, -p[0] * f]);
  const J = (n, Q = P) => { const c = [0, 0, 0]; let k = 0; for (const [a, b] of gr[n]) for (let i = a; i <= b; i++) { c[0] += Q[i][0]; c[1] += Q[i][1]; c[2] += Q[i][2]; k++; } return mul(c, 1 / k); };
  const end = (e, Q) => e.strategy === 'CUBE' ? J(e.cube_name, Q) : (() => { const c = [0, 0, 0]; for (const i of e.vertex_indices) for (let k = 0; k < 3; k++) c[k] += Q[i][k] / e.vertex_indices.length; return c; })();
  const names = Object.keys(R), order = []; const visit = n => { if (order.includes(n)) return; if (R[n].parent) visit(R[n].parent); order.push(n); }; names.forEach(visit);
  const head = {}, tail = {}; for (const n of names) { head[n] = end(R[n].head, P); tail[n] = end(R[n].tail, P); }
  /* per-vertex weights */
  const VW = P.map(() => []); for (const n of names) for (const [i, w] of W[n] || []) VW[i].push([n, w]);
  /* the pose that gives the game's proportions */
  const own = {}, st = {};
  for (const s of ['l', 'r']) { const z = s === 'l' ? -1 : 1, c = head['clavicle_' + s], sj = tail['clavicle_' + s], v = sub(sj, c);
    /* raise the shoulder joint to the game's height by turning the collarbone about the front-to-back axis */
    let best = 0, bd = 1e9; for (let a = -.6; a <= .6; a += .0005) { const y = c[1] + mv(rotAxis([1, 0, 0], a), v)[1]; if (Math.abs(y - RIGLEN.shY) < bd && Math.sign(a) === (z > 0 ? -1 : 1) * 1 || a === 0) { if (Math.abs(y - RIGLEN.shY) < bd) { bd = Math.abs(y - RIGLEN.shY); best = a; } } }
    own['clavicle_' + s] = rotAxis([1, 0, 0], best);
    st['upperarm_' + s] = RIGLEN.uarm / len(sub(tail['upperarm_' + s], head['upperarm_' + s])); st['lowerarm_' + s] = RIGLEN.farm / len(sub(tail['lowerarm_' + s], head['lowerarm_' + s]));
    st['thigh_' + s] = RIGLEN.thigh / len(sub(tail['thigh_' + s], head['thigh_' + s])); st['calf_' + s] = RIGLEN.shin / len(sub(tail['calf_' + s], head['calf_' + s])); }
  let sole = 1e9; for (const [i] of W.foot_l) if (i < NB) sole = Math.min(sole, P[i][1]); for (const [i] of W.ball_l) if (i < NB) sole = Math.min(sole, P[i][1]); const sf = RIGLEN.ankH / (head.foot_l[1] - sole);
  const Rot = {}, A = {}, H2 = {};
  for (const n of order) { const p = R[n].parent, rp = p ? Rot[p] : I3(); Rot[n] = own[n] ? mm(rp, own[n]) : rp;
    const S = st[n] ? stretch(sub(tail[n], head[n]), st[n]) : /^(foot|ball)_/.test(n) ? stretch([0, 1, 0], sf) : I3(); A[n] = mm(Rot[n], S);
    H2[n] = p ? add(H2[p], mv(A[p], sub(head[n], head[p]))) : head[n].slice(); }
  const pose = p0 => (vw => { if (!vw.length) return null; const o = [0, 0, 0]; let s = 0; for (const [n, w] of vw) { const q = add(H2[n], mv(A[n], sub(p0.p, head[n]))); o[0] += q[0] * w; o[1] += q[1] * w; o[2] += q[2] * w; s += w; } return mul(o, 1 / s); });
  const Q = P.map((p, i) => pose({ p })(VW[i]) || p.slice());
  /* joints after the pose: the cubes are not weighted, so move each with the bone it starts */
  const jt = {}; for (const n of names) { jt[n] = { head: H2[n], tail: add(H2[n], mv(A[n], sub(tail[n], head[n]))), parent: R[n].parent }; }
  /* put the soles on the floor and the hips over the origin */
  let ymin = 1e9; for (let i = 0; i < NB; i++) ymin = Math.min(ymin, Q[i][1]); const hipc = X.mix(jt.thigh_l.head, jt.thigh_r.head, .5), off = [-hipc[0], -ymin, 0];
  for (const q of Q) { q[0] += off[0]; q[1] += off[1]; } for (const n of names) { jt[n].head = add(jt[n].head, off); jt[n].tail = add(jt[n].tail, off); }
  return { V, F, G, gr, W, R, VW, Q, jt, NB, names, sex, muscle, scale: f, raw: P }; }
module.exports = { make, RIGLEN };
if (require.main === module) { const soft = require('./soft.js'), sex = process.argv[2] || 'male', m = +(process.argv[3] || .8), B = make(sex, m);
  const tris = []; for (const fi of B.G.body) { const q = B.F[fi]; tris.push([q[0], q[1], q[2]], [q[0], q[2], q[3]]); }
  for (const n of ['pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'head', 'clavicle_r', 'upperarm_r', 'lowerarm_r', 'hand_r', 'middle_01_r', 'thigh_r', 'calf_r', 'foot_r', 'ball_r']) console.log(n.padEnd(12), B.jt[n].head.map(x => x.toFixed(1)).join(' '), '->', B.jt[n].tail.map(x => x.toFixed(1)).join(' '));
  console.log('unweighted body verts', B.VW.slice(0, B.NB).filter(v => !v.length).length, 'max influences', Math.max(...B.VW.map(v => v.length)));
  soft.render(`${process.env.BODY_PREVIEW || '.'}/s1-${sex}.png`, B.Q.slice(0, B.NB), tris, null, [{ yaw: 90, pitch: 0 }, { yaw: 0, pitch: 0 }, { yaw: -90, pitch: 0 }, { yaw: 40, pitch: 15 }], { w: 300, h: 560, smooth: 1 }); }
