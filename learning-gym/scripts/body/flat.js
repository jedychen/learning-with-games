/* Measures the flat figure's outlines from the game's own 3D body, so the side drawing in rig.js has the same contours:
   node scripts/body/flat.js      prints the tables that rig.js keeps as SHAPE (numbers in stage units, the body 150 tall)
   The body stands with its arms hanging; each part is read in the frame of its own bone, as seen from the side.
   limb   [t along the bone 0..1, front edge, back edge]        trunk  the same along hip to shoulder, t as in rig.js
   head   distance of the outline from the head's centre at every 5 degrees, starting at the crown and going forward
   foot   [u along the sole from the ankle, top edge above the sole] */
const path = require('path'), GYM = path.join(__dirname, '..', '..');
const B = require(path.join(GYM, 'scripts/build.js')), { BODY3D, MOVES, RIG } = B.load();
const M = BODY3D.MESH, N = M.N, s = BODY3D.surface('squat', 0), FL = RIG.FLOOR;
const J = RIG.solve({ ...RIG.at(MOVES.squat, 0).pose }), P = i => [s.O[i * 6], FL - s.O[i * 6 + 1], s.O[i * 6 + 2]];
const wOf = (i, set) => { let w = 0; for (let k = 0; k < 4; k++) if (set.includes(M.BI[i * 4 + k])) w += M.BW[i * 4 + k]; return w; };
const r1 = x => Math.round(x * 100) / 100, sub = (a, b) => [a[0] - b[0], a[1] - b[1]], dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
/* a part's points in the frame of the bone A to B: t along it, w to the front (the figure faces +x) */
function local(set, A, B, min = .5, near = true) { const d = sub(B, A), L = Math.hypot(d[0], d[1]), u = [d[0] / L, d[1] / L]; let n = [u[1], -u[0]]; if (n[0] < 0 && Math.abs(u[1]) > .5) n = [-n[0], -n[1]];
  const out = []; for (let i = 0; i < N; i++) { if (wOf(i, set) < min) continue; const p = P(i); if (near && p[2] < 0) continue; const q = sub(p, A); out.push([dot(q, u) / L, dot(q, n)]); } return { pts: out, L, n }; }
function profile(pts, ts, h) { return ts.map(t => { let f = -1e9, b = 1e9, c = 0; for (const [x, w] of pts) if (Math.abs(x - t) <= h) { f = Math.max(f, w); b = Math.min(b, w); c++; } return c ? [r1(t), r1(f), r1(b)] : [r1(t), null, null]; }); }
const R0 = 6, L0 = 23, out = {};
const st = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
const limb = (name, set, A, B, a = 0, b = 1, n = 9, min = .5) => { const l = local(set, A, B, min); out[name] = profile(l.pts, st(a, b, n), (b - a) / (n - 1) * .6); console.error(name, 'front is', l.n.map(r1), 'points', l.pts.length); };
limb('uarm', range(R0 + 1, R0 + 4), J.sh, J.elb, -.1, 1, 12, .5);
limb('farm', range(R0 + 5, R0 + 8), J.elb, J.wri, 0, 1, 10, .5);
limb('thigh', range(R0 + 10, R0 + 12), J.hip, J.knee, 0, 1.04, 12, .5);
limb('shin', range(R0 + 13, R0 + 14), J.knee, J.ank, -.04, 1, 12, .5);
{ const l = local([4, 5], J.sh, J.head, .5, false); out.neck = profile(l.pts, st(0, .8, 7), .08); }
/* the trunk along hip, waist, shoulder: t is 0 at the hip and 1 at the shoulder, measured along the two bones */
{ const TOT = RIG.LEN.pelvis + RIG.LEN.chest, set = [0, 1, 2, 3, R0, L0], pts = []; for (let i = 0; i < N; i++) { if (wOf(i, set) < .5) continue; const p = P(i); pts.push([(J.hip[1] - p[1]) / TOT, p[0] - J.hip[0]]); }
  /* the arms' roots and the neck's root are left to their own parts: only what lies between the armpits counts near the top */
  out.trunk = profile(pts, st(-.2, 1.1, 27), .03); }
/* the head, all round its centre */
{ const c = J.head, up = RIG.dir(J.p.head), f = RIG.dir(J.p.head + 90), bins = Array(72).fill(0); for (let i = 0; i < N; i++) { if (wOf(i, [4, 5]) < .5) continue; const p = P(i), q = sub(p, c), x = dot(q, f), y = dot(q, up), a = (Math.atan2(x, y) * 180 / Math.PI + 360) % 360, r = Math.hypot(x, y);
    const k = Math.round(a / 5) % 72; bins[k] = Math.max(bins[k], r); } out.head = bins.map(r1); }
/* the foot: along the sole from the ankle, how high the top is above the sole */
{ const a = J.ank, set = [R0 + 15, R0 + 16], pts = []; for (let i = 0; i < N; i++) { if (wOf(i, set) < .5) continue; const p = P(i); if (p[2] < 0) continue; pts.push([p[0] - a[0], FL - p[1]]); }
  out.foot = st(-8, 20, 15).map(u => { let top = 0, c = 0; for (const [x, y] of pts) if (Math.abs(x - u) <= 1.2) { top = Math.max(top, y); c++; } return [r1(u), c ? r1(top) : null]; }); }
console.log(JSON.stringify(out));
