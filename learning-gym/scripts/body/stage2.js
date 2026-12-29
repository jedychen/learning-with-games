/* Stage 2: the right half of the body with the game's bones, ready to mirror. Returns plain arrays; stage 3 packs them. */
const X = require('./vec.js'), { make } = require('./stage1.js'); const { add, sub, mul, dot, cross, len, unit, perp, mix, mv, mm, I3, rotAxis } = X;
const SIDE = 17, BONES = 6 + 2 * SIDE, K = { uarm: 4, farm: 4, thigh: 3, calf: 2 }, OFF = { clav: 0, uarm: 1, farm: 5, hand: 9, thigh: 10, calf: 13, foot: 15, toe: 16 };
function build(sex, muscle) { const B = make(sex, muscle), { F, G, gr, Q, jt, VW, NB, V } = B;
  /* the half: vertices on the body's right (z > 0 here) and on the middle line */
  const faces = [...G.body, ...G['helper-r-eye']], used = new Set(); const side = i => Math.abs(V[i][0]) < 1e-4 ? 0 : V[i][0] < 0 ? 1 : -1;
  const half = faces.filter(fi => F[fi].every(i => side(i) >= 0)); for (const fi of half) for (const i of F[fi]) used.add(i);
  const bodyAll = G.body.length, bodyHalf = half.filter(fi => G.body.includes(fi)).length;
  const ids = [...used].sort((a, b) => (side(a) - side(b)) || a - b), nMid = ids.filter(i => side(i) === 0).length, at = new Map(ids.map((i, k) => [i, k]));
  const P = ids.map(i => { const p = Q[i].slice(); if (side(i) === 0) p[2] = 0; return p; }), quads = half.map(fi => F[fi].map(i => at.get(i)));
  /* joints of the right side */
  const J = { hip: mix(jt.thigh_l.head, jt.thigh_r.head, .5), sh: mix(jt.upperarm_l.head, jt.upperarm_r.head, .5), sp1: jt.spine_01.head, sp3: jt.spine_03.head, neck: jt.neck_01.head, headJ: jt.head.head, crown: jt.head.tail,
    S: jt.upperarm_r.head, E: jt.lowerarm_r.head, W: jt.hand_r.head, kn: jt.middle_01_r.head, ki: jt.index_01_r.head, kp: jt.pinky_01_r.head, th: jt.thumb_02_r.head, H: jt.thigh_r.head, K: jt.calf_r.head, A: jt.foot_r.head, ball: jt.ball_r.head, toe: jt.ball_r.tail };
  for (const k of ['hip', 'sh', 'sp1', 'sp3', 'neck', 'headJ', 'crown']) J[k][2] = 0;
  J.head = [J.headJ[0] + (J.crown[0] - J.headJ[0]) * .2, J.crown[1] - 10.4, 0];
  /* weights on the game's bones */
  const base = { Root: 0, pelvis: 0, spine_01: 1, spine_02: 2, spine_03: 3, neck_01: 4, head: 5 };
  const twist = { upperarm: ['uarm', J.S, J.E], lowerarm: ['farm', J.E, J.W], thigh: ['thigh', J.H, J.K], calf: ['calf', J.K, J.A] };
  const mapBone = (name, p) => { if (name in base) return [[base[name], 1]]; const m = /^(.*)_(l|r)$/.exec(name), s = m[2] === 'r' ? 0 : 1, o = 6 + s * SIDE, n = m[1];
    if (n === 'clavicle') return [[o + OFF.clav, 1]]; if (n === 'foot') return [[o + OFF.foot, 1]]; if (n === 'ball') return [[o + OFF.toe, 1]];
    if (twist[n]) { const [key, a, b] = twist[n], pm = s ? [p[0], p[1], -p[2]] : p, ax = sub(b, a), t = Math.max(0, Math.min(1, dot(sub(pm, a), ax) / dot(ax, ax))) * (K[key] - 1), k0 = Math.min(K[key] - 2, Math.floor(t)), fr = t - k0; return [[o + OFF[key] + k0, 1 - fr], [o + OFF[key] + k0 + 1, fr]]; }
    return [[o + OFF.hand, 1]]; };
  const skin = ids.map((i, k) => { const acc = new Map(); for (const [n, w] of VW[i]) for (const [b, f] of mapBone(n, Q[i])) acc.set(b, (acc.get(b) || 0) + w * f);
    if (!acc.size) acc.set(5, 1);                       // the eyeball goes with the head
    let l = [...acc].filter(e => e[1] > 1e-4).sort((a, b) => b[1] - a[1]).slice(0, 4); const s = l.reduce((t, e) => t + e[1], 0); l = l.map(([b, w]) => [b, w / s]); return l; });
  /* the grip: fingers curled around a handle, worked out with MakeHuman's own finger bones, kept as a change per hand vertex */
  const grip = gripDeltas(B, ids, J);
  /* how deep the palm lies under the wrist joint, for a hand laid flat */
  { const nb = unit(cross(sub(J.kp, J.W), sub(J.ki, J.W))), back = nb[1] > 0 ? nb : mul(nb, -1), d = unit(sub(J.kn, J.W)); let pd = 0; ids.forEach((i, k) => { if (!skin[k].some(e => e[0] === 6 + OFF.hand && e[1] > .6)) return; const v = sub(Q[i], J.W), a = dot(v, d); if (a > .5 && a < 6) pd = Math.max(pd, -dot(v, back)); }); J.pd = [pd, 0, 0]; }
  return { B, P, quads, nMid, ids, J, skin, grip, bodyAll, bodyHalf, SIDE, BONES, K, OFF }; }
function gripDeltas(B, ids, J) { const { jt, VW, Q, R } = B, n = unit(cross(sub(J.kp, J.W), sub(J.ki, J.W))), back = n[1] > 0 ? n : mul(n, -1), d = unit(sub(J.kn, J.W)), across = unit(sub(J.kp, J.ki));
  const own = {}, curl = { '01': 62, '02': 82, '03': 40 };
  /* which way round the knuckle line closes the hand: the fingertip must move toward the palm */
  const tip = sub(jt.middle_03_r.tail, jt.middle_01_r.head), sgn = dot(mv(rotAxis(across, .3), tip), back) < dot(tip, back) ? 1 : -1;
  for (const f of ['index', 'middle', 'ring', 'pinky']) for (const k of ['01', '02', '03']) own[`${f}_${k}_r`] = rotAxis(across, sgn * curl[k] * Math.PI / 180 * (f === 'pinky' ? 1.06 : f === 'index' ? .96 : 1));
  /* the thumb comes round and rests its pad on the middle bone of the index finger: found by trying angles */
  const names = Object.keys(R), order = []; const visit = nm => { if (order.includes(nm)) return; if (R[nm].parent) visit(R[nm].parent); order.push(nm); }; names.forEach(visit);
  const fk = () => { const Rot = {}, H2 = {}; for (const nm of order) { const p = R[nm].parent, rp = p ? Rot[p] : I3(); Rot[nm] = own[nm] ? mm(rp, own[nm]) : rp; H2[nm] = p ? add(H2[p], mv(Rot[p], sub(jt[nm].head, jt[p].head))) : jt[nm].head.slice(); } return { Rot, H2 }; };
  const tdir = unit(sub(jt.thumb_02_r.head, jt.thumb_01_r.head)), tax = unit(cross(tdir, back)); let bestE = 1e9, bestA = null;
  { const f0 = fk(), tailOf = (f, nm) => add(f.H2[nm], mv(f.Rot[nm], sub(jt[nm].tail, jt[nm].head))), pip = tailOf(f0, 'index_01_r'), dip = tailOf(f0, 'index_02_r'), goal = add(mix(pip, dip, .6), mv(f0.Rot.index_02_r, back), 1.7);
    for (let a = -90; a <= 90; a += 10) for (let b2 = -90; b2 <= 90; b2 += 10) for (let c = -40; c <= 40; c += 20) for (let fl = 0; fl <= 60; fl += 15) { own.thumb_01_r = mm(mm(rotAxis(d, a * Math.PI / 180), rotAxis(across, b2 * Math.PI / 180)), rotAxis(back, c * Math.PI / 180)); own.thumb_02_r = rotAxis(tax, fl * Math.PI / 180); own.thumb_03_r = rotAxis(tax, fl * 1.2 * Math.PI / 180);
      const f = fk(), tipT = tailOf(f, 'thumb_03_r'), e = len(sub(tipT, goal)) + (Math.abs(a) + Math.abs(b2) + Math.abs(c)) * .004; if (e < bestE) { bestE = e; bestA = [a, b2, c, fl]; } }
    const [a, b2, c, fl] = bestA; own.thumb_01_r = mm(mm(rotAxis(d, a * Math.PI / 180), rotAxis(across, b2 * Math.PI / 180)), rotAxis(back, c * Math.PI / 180)); own.thumb_02_r = rotAxis(tax, fl * Math.PI / 180); own.thumb_03_r = rotAxis(tax, fl * 1.2 * Math.PI / 180);
    if (require.main === module) console.log('thumb angles', bestA.join(' '), 'tip to goal', bestE.toFixed(2)); }
  const { Rot, H2 } = fk();
  /* where a handle lies in the closed hand: the middle of the hook the four fingers make */
  { const c = [0, 0, 0]; let k = 0; for (const f of ['index', 'middle', 'ring', 'pinky']) for (const q of [H2[f + '_01_r'], H2[f + '_02_r'], H2[f + '_03_r'], add(H2[f + '_01_r'], mul(back, -1.6))]) { c[0] += q[0]; c[1] += q[1]; c[2] += q[2]; k++; } J.gc = mul(c, 1 / k); }
  const out = []; ids.forEach((i, k) => { const vw = VW[i]; if (!vw.some(([nm]) => own[nm])) return; const o = [0, 0, 0]; let s = 0; for (const [nm, w] of vw) { const q = add(H2[nm], mv(Rot[nm], sub(Q[i], jt[nm].head))); o[0] += q[0] * w; o[1] += q[1] * w; o[2] += q[2] * w; s += w; }
    const dl = sub(mul(o, 1 / s), Q[i]); if (len(dl) > .02) out.push([k, dl]); });
  return out; }
module.exports = { build, SIDE, BONES, K, OFF };
if (require.main === module) { const soft = require('./soft.js'), r = build(process.argv[2] || 'male', +(process.argv[3] || .8));
  console.log('half verts', r.P.length, 'mid', r.nMid, 'quads', r.quads.length, 'body faces', r.bodyAll, 'half of them', r.bodyHalf, 'grip verts', r.grip.length);
  const cnt = {}; r.skin.forEach(l => { const b = l[0][0], k = b < 6 ? ['pelvis', 'sp1', 'sp2', 'chest', 'neck', 'head'][b] : Object.keys(r.OFF).filter(n => r.OFF[n] <= (b - 6) % 17).pop(); cnt[k] = (cnt[k] || 0) + 1; }); console.log('verts by main bone', JSON.stringify(cnt));
  console.log('influences', [1, 2, 3, 4].map(n => r.skin.filter(l => l.length === n).length).join(' '), 'J', JSON.stringify(Object.fromEntries(Object.entries(r.J).map(([k, v]) => [k, v.map(x => +x.toFixed(1))]))));
  /* the hand, open and gripping */
  const hv = new Set(); r.skin.forEach((l, k) => { if (l.some(e => e[0] === 6 + r.OFF.hand && e[1] > .3)) hv.add(k); }); const T = []; for (const q of r.quads) if (q.every(i => hv.has(i))) T.push([q[0], q[1], q[2]], [q[0], q[2], q[3]]);
  const G2 = r.P.map(p => p.slice()); for (const [k, d] of r.grip) G2[k] = add(G2[k], d); const c = r.J.kn;
  for (const [nm, PP] of [['open', r.P], ['grip', G2]]) soft.render(`${process.env.BODY_PREVIEW || '.'}/hand-${nm}.png`, PP, T, null, [{ yaw: 90, pitch: 0 }, { yaw: 0, pitch: 0 }, { yaw: 0, pitch: 80 }, { yaw: 180, pitch: -30 }], { w: 260, h: 260, smooth: 1, center: c, radius: 9 }); }
