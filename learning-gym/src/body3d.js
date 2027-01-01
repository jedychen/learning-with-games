/* Show Up: the body in space. The side-view pose from rig.js is lifted into three dimensions, so a movement can be
   seen from the side, the front, the back or any angle, on a body whose muscles are shapes of their own.
   BODY3D.ok()            true when this browser can draw it (WebGL)
   BODY3D.VIEWS           { side, front, back, angle }: [yaw, pitch] in degrees; side is the picture rig.js draws
   BODY3D.viewOf(id, v)   the same four, with the camera raised for movements done lying down
   BODY3D.mount(canvas)   { draw(id, time, { variant, muscles }), setView(yaw, pitch), getView(), resize(), free() }
   Space: x forward (the way the figure faces in the side view), y up from the floor, z sideways. The limb without a
   suffix in rig.js is the figure's right (+z), the one with B its left. Lengths are in rig.js units: the body is 150 tall.
   Nothing is loaded from anywhere: the shapes are spheres, boxes and tubes made here and drawn with plain WebGL. */
const BODY3D = (() => {
const R = typeof RIG !== 'undefined' ? RIG : null, FL = R ? R.FLOOR : 200, L = R ? R.LEN : {};
const BM = typeof BODYMESH !== 'undefined' ? BODYMESH : null;
const SW = BM ? BM.J.S[2] : 17, HW = BM ? BM.J.H[2] : 8;      // half the distance between the shoulder joints, and between the hip joints: the mesh's own
const VIEWS = { side: [0, 3], front: [90, 5], back: [-90, 5], angle: [40, 12] };

/* ---------- small vector help ---------- */
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = a => Math.hypot(a[0], a[1], a[2]), unit = (a, fb) => { const l = len(a); return l > 1e-5 ? [a[0] / l, a[1] / l, a[2] / l] : (fb || [0, 1, 0]); };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], perp = (v, n) => sub(v, mul(n, dot(v, n)));
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); }, rad = d => d * Math.PI / 180;
const Z = [0, 0, 1], UP = [0, 1, 0];
const P3 = (p, z = 0) => [p[0], FL - p[1], z];                                      // a point of the side view, in space
const D3 = ang => [Math.sin(rad(ang)), Math.cos(rad(ang)), 0];                      // a side-view angle (0 up, 90 forward) as a direction
const rotZ = (v, deg) => { const c = Math.cos(rad(deg)), s = Math.sin(rad(deg)); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]]; };
const angle = (a, b) => Math.acos(clamp(dot(unit(a), unit(b)), -1, 1)) * 180 / Math.PI;

/* ---------- what the side view cannot say: how wide ----------
   hand   half the distance between the hands; [straight, bent] when it changes as the elbows bend
   flare  how far the elbows point away from the ribs, in degrees (0: straight back, 90: straight out)
   slide  how far the hand comes back toward the shoulder line as the elbow bends (a press with the elbows out)
   feet   half the distance between the ankles      knee  how far the knees point outward, in degrees
   toe    how far the toes turn out, in degrees     A B after a name gives the left side its own value
   Taken from the words of each movement in moves-text: grip, stance and where the elbows and knees go. */
const DEF = { hand: 20.5, flare: 8, slide: 0, feet: 9, knee: 0, toe: 5 };
const LAT = {
  squat: { hand: 17, feet: 11.5, knee: 12, toe: 14 },                               // feet a little wider than the hips, toes turned out slightly
  goblet: { hand: 3.6, flare: 20, feet: 14, knee: 16, toe: 18 },                    // one dumbbell under the chin, elbows tucked, feet shoulder width
  lunge: { feet: 8, toe: 0 },                                                       // feet hip width apart, never on one line
  bridge: { hand: 22, feet: 9, toe: 0 },
  hinge: { hand: 5, flare: 40, feet: 13, toe: 6 },                                  // hands on the chest, feet shoulder width
  rdl: { grip: 'over', hand: 11.5, flare: 0, feet: 9 },                                           // dumbbells in front of the thighs, feet hip width
  legpress: { hand: 16, feet: 12, knee: 8, toe: 0 },
  pushup: { hand: 21, flare: 30, feet: 4, toe: 0 },                                 // hands a little wider than the shoulders, elbows back and a little out, feet together
  kneepush: { hand: 21, flare: 30, feet: 7, toe: 0 },
  inclinepush: { hand: 19, flare: 28, feet: 5, toe: 0 },                            // elbows fairly close to the sides
  floorpress: { grip: 'over', hand: [18, 31], flare: 52, slide: .42, feet: 10, toe: 0 },          // dumbbell stacked over the elbow
  dbbench: { grip: 'over', hand: [18, 32], flare: 55, slide: .42, feet: 18, knee: 20, toe: 12 },  // feet on the floor either side of the bench
  ohp: { grip: 'over', hand: [20, 41], flare: 47, feet: 13, toe: 8 },                              // overhead the hands are above the shoulders; at ear height they are above the elbows, which are out to the sides
  chestpress: { grip: 'over', hand: 37, flare: 25, feet: 12, toe: 6 },                             // the handles are wide and fixed: elbows out and back, forearms pointing straight ahead
  row: { hand: [20, 19], flare: 16, feet: 13, toe: 8 },                             // elbows travel back beside the ribs
  onearmrow: { hand: 19, handB: 13, flare: 8, flareB: 4, feet: 10, feetB: 13, toe: 0 },   // left hand and left knee on the bench
  bandrow: { hand: [8, 16], flare: 14, feet: 6, toe: 0 },
  cablerow: { grip: 'over', hand: 9, flare: 26, feet: 8, toe: 0 },                                // one handle for both hands, elbows close to the ribs
  pullup: { grip: 'over', hand: 22, flare: 58, feet: 5, toe: 0 },
  pulldown: { grip: 'over', hand: 23, flare: 60, feet: 12, toe: 6 },                              // hands slightly wider than the shoulders
  superman: { hand: 19, flare: 20, feet: 9, toe: 0 },
  curl: { grip: 'under', hand: [24, 20], flare: 4, feet: 9 },                                      // arms at the sides, palms forward, elbows pinned to the ribs
  triext: { hand: 3.6, flare: 24, feet: 9 },                                        // one dumbbell in both hands, elbows pointing forward
  dip: { hand: 19, flare: 6, feet: 5, toe: 0 },
  bbsquat: { grip: 'over', hand: 29, flare: 34, feet: 13, knee: 14, toe: 10 },                    // hands wider than the shoulders on the bar, feet a little wider than the shoulders
  bbrdl: { grip: 'over', hand: 21, flare: 0, feet: 9 },                                           // hands about shoulder width, feet hip width
  bbbench: { grip: 'over', hand: 26, flare: 58, slide: .42, feet: 18, knee: 20, toe: 12 },        // grip slightly wider than the shoulders
  bbohp: { grip: 'over', hand: 22, flare: 38, feet: 13, toe: 8 },                                 // grip about shoulder width, elbows pointing ahead
  bbrow: { grip: 'over', hand: 23, flare: 30, feet: 13, toe: 8 },                                     // palms beside the hips, elbows straight back, feet together
  plank: { hand: 14, flare: 0, feet: 6, toe: 0 },                                   // elbows under the shoulders
  deadbug: { hand: 17, flare: 0, feet: 8, toe: 0 },
  curlup: { hand: 6.5, flare: 66, feet: 9, toe: 0 },                                // hands behind the head, elbows wide
  birddog: { hand: 17, flare: 0, feet: 8, toe: 0 },                                 // hands under shoulders, knees under hips
  mountain: { hand: 19, flare: 6, feet: 7, toe: 0 },
  legraise: { arm: 'out', feet: 5, toe: 0 },                                        // arms out to the sides, palms down
  walk: { hand: 21, flare: 6, feet: 6, toe: 6 },
  march: { hand: 21, flare: 8, feet: 7, toe: 5 },
  /* cables and machines. Where the arms open and close, the width comes from hz in the pose (moves.js) */
  pushdown: { hand: [11, 6], flare: 0, feet: 9 },                                   // the rope's two ends: together at the top, pulled apart beside the thighs at the bottom
  cablecurl: { grip: 'under', hand: 15, flare: 4, feet: 9 },                        // a short bar, palms up, elbows at the ribs
  facepull: { flare: 72, feet: 10 },                                                // elbows high and wide, hands to the sides of the head
  cablefly: { flare: 18, feet: 8, toe: 4 },
  straightpull: { grip: 'over', hand: 17, flare: 0, feet: 10 },
  cablelat: { grip: 'over', flare: 40, flareB: 6, feet: 9 },
  cablecrunch: { hand: 8, flare: 38, feet: 8, toe: 0 },
  machinefly: { flare: 18, feet: 12, toe: 6 },
  reversefly: { flare: 18, feet: 12, toe: 6 },
  legext: { hand: 19.5, flare: 10, feet: 8, toe: 0 },
  legcurl: { hand: 19.5, flare: 10, feet: 8, toe: 0 },
  bardip: { hand: 24, flare: 38, feet: 5, toe: 0 },                                 // a bar under each hand, elbows back and a little out
  shoulderpress: { grip: 'over', hand: 30, flare: 50, feet: 12, toe: 6 }            // fixed handles beside the shoulders, elbows out under them
};
const lat = (q, k, s) => q[k + s] != null ? q[k + s] : q[k] != null ? q[k] : DEF[k];

/* two bones from A reaching to T in space: the middle joint goes toward hint, turned outward by flare degrees */
function two(A, T, l1, l2, hint, out, flare) {
  const v = sub(T, A), n = unit(v, [0, -1, 0]), d = Math.min(l1 + l2 - .02, Math.max(Math.abs(l1 - l2) + .02, len(v)));
  let p = unit(perp(hint, n), unit(perp([1, 0, 0], n), Z));
  if (flare) { const o = unit(perp(out, n), p), f = rad(flare); p = unit(add(mul(p, Math.cos(f)), o, Math.sin(f)), p); }
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  return { mid: add(add(A, n, a), p, h), end: add(A, n, d), pole: p };
}
/* the bend of a side-view limb: how far its middle joint sits off the line from root to end */
const bend2 = (root, midJ, end) => perp(sub(midJ, root), unit(sub(end, root), [0, -1, 0]));
/* the two sides a side-view limb can bend to: this is one of them, always square to the limb */
const sideOf = (root, end) => { const n = unit(sub(end, root), [0, -1, 0]); return [-n[1], n[0], 0]; };

/* where a handle lies in the closed hand, in the hand's own axes: [toward its back, along it, across it]; set once the mesh is read */
let GC = null, TOE = null; const FLATG = -.22;
/* what the hands close around, and which way its handle runs: the same directions the equipment below is drawn with */
const HOLD = { bbsquat: { ax: () => Z }, bbrdl: { ax: () => Z }, bbbench: { ax: () => Z }, bbohp: { ax: () => Z }, bbrow: { ax: () => Z }, goblet: { g: .5 }, triext: { g: .55 }, bandrow: {}, rdl: { ax: () => Z }, ohp: { ax: () => Z }, pullup: { ax: () => Z }, pulldown: { ax: () => Z }, cablerow: { ax: () => Z },
  curl: { ax: (d, fa) => unit(cross(d, fa), Z) }, floorpress: { ax: d => unit(perp(Z, d), Z) }, dbbench: { ax: d => unit(perp(Z, d), Z) },
  row: { ax: (d, fa) => unit(perp([1, 0, 0], fa), [1, 0, 0]) }, onearmrow: { one: 1, ax: (d, fa) => unit(perp([1, 0, 0], fa), [1, 0, 0]) }, chestpress: { ax: () => Z }, legpress: { ax: () => UP },
  pushdown: { ax: () => unit([.5, .86, 0]) }, cablecrunch: { ax: () => unit([.45, .9, 0]) }, facepull: { ax: () => [1, 0, 0] }, cablecurl: { ax: () => Z }, straightpull: { ax: () => Z }, cablefly: {}, cablelat: { one: 1 },
  machinefly: { ax: () => UP }, reversefly: { ax: () => UP }, legext: { ax: () => [1, 0, 0] }, legcurl: { ax: () => [1, 0, 0] }, bardip: { ax: () => [1, 0, 0] }, shoulderpress: { ax: () => Z } };
/* the side-view joints J, in space */
function lift(id, J, ref) {
  const p = J.p, q = LAT[id] || {}, hip = P3(J.hip), mid = P3(J.mid), sh = P3(J.sh), head = P3(J.head);
  const upP = unit(sub(mid, hip)), fP = [upP[1], -upP[0], 0], upC = unit(sub(sh, mid)), fC = [upC[1], -upC[0], 0], upH = D3(p.head), fH = [upH[1], -upH[0], 0];
  const S = { id, hip, mid, sh, head, upP, fP, upC, fC, upH, fH, arm: [], leg: [], p, q };
  const near = P3(J.wri);
  [['', 1], ['B', -1]].forEach(([s, side], i) => {
    /* the arm */
    const S0 = add(sh, Z, side * SW), E2 = P3(J['elb' + s]), W2 = P3(J['wri' + s]), w = clamp((180 - angle(sub(sh, E2), sub(W2, E2))) / 100);
    /* hz in the pose: the half-distance between the hands at this moment, for arms that open and close (a fly, a raise to the side) */
    const pz = p['hz' + s] != null ? p['hz' + s] : p['hand' + s] === undefined || !s ? p.hz : null, hw = pz != null ? pz : lat(q, 'hand', s), hz = Array.isArray(hw) ? hw[0] + (hw[1] - hw[0]) * w : hw; let T;
    if (q.arm === 'out') T = [S0[0] - upC[0] * 12, W2[1], side * (SW + 44)];
    else { T = add(W2, upC, -dot(sub(W2, sh), upC) * lat(q, 'slide', s) * w); T[2] = side * hz; }
    const ka = two(S0, T, L.uarm, L.farm, add(bend2(sh, E2, W2), sideOf(sh, W2), ref.arm[i] * 1.5), [0, 0, side], lat(q, 'flare', s));
    const flat = (p['grip' + s] || p.grip) === 'flat', fa = unit(sub(ka.end, ka.mid)); let d, nrm;
    if (q.arm === 'out') { d = [0, 0, side]; nrm = UP; }
    /* a flat hand lies the way the movement says. The far hand, where the side drawing gave it no angle of its own and it rests where the near one does, lies like the near one */
    else if (flat) { const tw = i && S.arm[0].flat && Math.hypot(W2[0] - near[0], W2[1] - near[1]) < 1; d = D3(p[tw ? 'handA' : 'handA' + s]); if (d[1] < -.6 && W2[1] < 9) d = [1, 0, 0]; nrm = [-d[1], d[0], 0]; }
    else { d = unit(rotZ(fa, -(p['handA' + s] - p['farm' + s]))); nrm = null; }
    /* the hand. Laid flat it is open; around a handle it closes, with its knuckles along the handle and its back turned the way the
       grip asks (over: back of the hand to the front of the forearm, under: the palm there, otherwise thumbs forward); empty, it hangs half open */
    const hold = HOLD[id] && !flat && q.arm !== 'out' && !(HOLD[id].one && i), f2 = unit(perp(mul(ka.pole, -1), fa), [1, 0, 0]), outer = mul(cross(fa, f2), side); let g = flat || q.arm === 'out' ? FLATG : hold ? HOLD[id].g || 1 : .35, H = add(ka.end, d, 4.1);
    if (!nrm) { const ref = q.grip === 'over' ? f2 : q.grip === 'under' ? mul(f2, -1) : outer, ax = hold && HOLD[id].ax ? HOLD[id].ax(d, fa) : null;
      if (ax) { d = unit(perp(d, ax), d); nrm = unit(perp(perp(ref, ax), d), ref); } else nrm = unit(perp(ref, d), f2); }
    if (GC && hold) { const nx = unit(perp(nrm, d), f2), lz = cross(nx, d); H = add(add(add(ka.end, nx, GC[0]), d, GC[1]), lz, GC[2] * side); }
    S.arm.push({ side, S: S0, E: ka.mid, W: ka.end, pole: ka.pole, d, nrm, flat, g, H, w });
    /* the leg */
    const H0 = add(hip, Z, side * HW), K2 = P3(J['knee' + s]), A0 = P3(J['ank' + s]), toe0 = P3(J['toe' + s]), heel0 = P3(J['heel' + s]); let A2 = A0, tip = 0, th = [1, 0, 0];
    /* up on the toes: a real foot bends at the ball, so the toes lie on the floor and the ankle sits lower than a stiff foot would hold it */
    let ftA = null;
    if (TOE) { const ftd = unit(sub(toe0, heel0), [1, 0, 0]); tip = smooth((heel0[1] - toe0[1] - 2) / 7) * smooth((3.5 - toe0[1]) / 2.5);
      if (tip > 0) { th = unit([ftd[0], 0, 0], [1, 0, 0]); const upf = unit(perp(sub(A0, toe0), ftd), UP), ball = [toe0[0], toe0[1] + TOE[2], 0], dz = side * (lat(q, 'feet', s) - HW), reach = L.thigh + L.shin - .4; let best = null;
        /* the ball of the foot stands where the stiff foot's toe stood; the heel swings a little if the leg would otherwise be too short */
        let near = null;
        for (let a = 0; a <= 48 && !best; a += 4) for (const sg of a ? [1, -1] : [1]) { const f = rotZ(ftd, sg * a), u = rotZ(upf, sg * a), an = add(add(ball, f, -TOE[1]), u, TOE[3]), dd = Math.hypot(an[0] - H0[0], an[1] - H0[1], dz); if (dd <= reach) { best = { an, f }; break; } if (!near || dd < near.dd) near = { an, f, dd }; }
        /* no swing brings the ankle within reach: take the nearest, if the foot giving way along the floor (below) can make up the rest */
        if (!best && near && near.dd - reach < 5) best = near;
        /* the leg stays as long as the side view drew it: this ankle sits lower than the stiff foot's, and a straight leg that comes out a hair
           short bows at the knee. The foot gives way along the floor instead, by no more than a few units. */
        if (best) { const want = Math.min(L.thigh + L.shin - .05, Math.hypot(A0[0] - H0[0], A0[1] - H0[1], dz)), dy = best.an[1] - H0[1], rest = want * want - dy * dy - dz * dz;
          if (rest > 0) best.an = [best.an[0] + clamp(H0[0] + (best.an[0] < H0[0] ? -1 : 1) * Math.sqrt(rest) - best.an[0], -6, 6), best.an[1], 0]; }
        if (best) { A2 = mix(A0, best.an, tip); ftA = unit(mix(ftd, best.f, tip)); } else tip = 0; } }
    /* the knee bends to the side the drawing bent it: measured against the drawing's own ankle, since the ankle moved above would make a straight leg look bent the wrong way */
    const kl = two(H0, [A2[0], A2[1], side * lat(q, 'feet', s)], L.thigh, L.shin, add(bend2(hip, K2, A0), sideOf(hip, A2), ref.leg[i] * 1.5), [0, 0, side], lat(q, 'knee', s));
    const dA = sub(kl.end, A0), tau = rad(lat(q, 'toe', s)), c = Math.cos(tau), sn = Math.sin(tau) * side;
    const turn = pt => { const v = sub(add(P3(pt), dA), kl.end); return add(kl.end, [v[0] * c - v[2] * sn, v[1], v[0] * sn + v[2] * c]); };
    S.leg.push({ side, H: H0, K: kl.mid, A: kl.end, pole: kl.pole, toe: turn(J['toe' + s]), heel: turn(J['heel' + s]), up: mul(D3(p['foot' + s] + 90), -1), tip, th: [th[0] * c, 0, th[0] * sn], ft: ftA && [ftA[0] * c, ftA[1], ftA[0] * sn] });
  });
  return S;
}

/* ---------- the list of shapes for one frame ----------
   Every shape is one of three meshes placed by two matrices: a ball (also an egg, and a tube with round ends when its two
   halves are pulled apart), a box, and a round bar. */
const POOL = []; let NP = 0;
const slot = m => { let o = POOL[NP]; if (!o) o = POOL[NP] = { A: new Float32Array(16), B: new Float32Array(16), NA: new Float32Array(9), NB: new Float32Array(9), c: [0, 0, 0], bb: [] }; NP++; o.m = m; o.e = 0; o.bb.length = 0; return o; };
function put(M, N, c, X, Y, Zx) {
  M[0] = X[0]; M[1] = X[1]; M[2] = X[2]; M[3] = 0; M[4] = Y[0]; M[5] = Y[1]; M[6] = Y[2]; M[7] = 0; M[8] = Zx[0]; M[9] = Zx[1]; M[10] = Zx[2]; M[11] = 0; M[12] = c[0]; M[13] = c[1]; M[14] = c[2]; M[15] = 1;
  const x = dot(X, X) || 1, y = dot(Y, Y) || 1, z = dot(Zx, Zx) || 1; N[0] = X[0] / x; N[1] = X[1] / x; N[2] = X[2] / x; N[3] = Y[0] / y; N[4] = Y[1] / y; N[5] = Y[2] / y; N[6] = Zx[0] / z; N[7] = Zx[1] / z; N[8] = Zx[2] / z;
}
const same = o => { o.B.set(o.A); o.NB.set(o.NA); };
/* an egg at c with three half-axes */
function ell(c, X, Y, Zx, col, e) { const o = slot(0); put(o.A, o.NA, c, X, Y, Zx); same(o); o.c = col; o.e = e || 0; o.bb.push(c[0], c[1], c[2], Math.max(len(X), len(Y), len(Zx))); return o; }
/* a tube with round ends from A to B: f is its front, rA and rB are [front radius, side radius] at each end */
function cap(A, B, f, rA, rB, col) { const a = unit(sub(B, A)), ff = unit(perp(f, a), unit(perp(Z, a), [1, 0, 0])), l = cross(a, ff), o = slot(0);
  put(o.A, o.NA, A, mul(ff, rA[0]), mul(a, (rA[0] + rA[1]) / 2), mul(l, rA[1])); put(o.B, o.NB, B, mul(ff, rB[0]), mul(a, (rB[0] + rB[1]) / 2), mul(l, rB[1])); o.c = col;
  o.bb.push(A[0], A[1], A[2], Math.max(rA[0], rA[1]), B[0], B[1], B[2], Math.max(rB[0], rB[1])); return o; }
const rod = (A, B, r, col) => cap(A, B, [1, 0, 0], [r, r], [r, r], col);
/* a box at c with three half-edges */
function box(c, X, Y, Zx, col) { const o = slot(1); put(o.A, o.NA, c, X, Y, Zx); same(o); o.c = col;
  for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) o.bb.push(c[0] + X[0] * i + Y[0] * j + Zx[0] * k, c[1] + X[1] * i + Y[1] * j + Zx[1] * k, c[2] + X[2] * i + Y[2] * j + Zx[2] * k, 0); return o; }
/* a box given by its corners in the side view (x0, y0 top left, x1, y1 bottom right, in rig.js numbers) and its width */
const slab = (x0, y0, x1, y1, z0, z1, col) => box([(x0 + x1) / 2, FL - (y0 + y1) / 2, (z0 + z1) / 2], [(x1 - x0) / 2, 0, 0], [0, (y1 - y0) / 2, 0], [0, 0, (z1 - z0) / 2], col);
/* a round bar with flat ends from A to B */
function cyl(A, B, rA, rB, col) { const a = unit(sub(B, A)), u = unit(perp(Math.abs(a[1]) < .9 ? UP : [1, 0, 0], a)), v = cross(a, u), o = slot(2);
  put(o.A, o.NA, A, mul(u, rA), a, mul(v, rA)); put(o.B, o.NB, B, mul(u, rB), a, mul(v, rB)); o.c = col; o.bb.push(A[0], A[1], A[2], rA, B[0], B[1], B[2], rB); return o; }
/* soft shadows on the floor: [x, z, radius along x, radius along z, darkness] */
const SHADE = []; let SHADE_Y = .08; const shade = (x, z, rx, rz, a) => SHADE.push(x, z, rx, rz, a);

const hex = h => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
const INK = hex('#1B1E25'), VOLT = hex('#C6F432'), STEEL = hex('#8A93A3'), GEAR = hex('#5B6472'), PALE = hex('#C9CED6'), PAD = hex('#3E4654'), MAT = hex('#B9E04A'), BAND = hex('#7A3FF2');


/* ---------- the body ----------
   A human mesh (bodymesh.js, made from MakeHuman's public-domain body) that follows the joints. Half of it is stored and mirrored here.
   Every vertex hangs on up to four of 40 bones; the long bones are cut into pieces that each turn a little more, so a twisting arm does not pinch. */
const SIDEB = 17, OB = { clav: 0, uarm: 1, farm: 5, hand: 9, thigh: 10, calf: 13, foot: 15, toe: 16 }, NB3 = 6 + 2 * SIDEB;
const about = (ax, ang) => { const x = ax[0], y = ax[1], z = ax[2], c = Math.cos(ang), s = Math.sin(ang), t = 1 - c; return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c]; };
const m3 = (A, B) => { const o = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]; return o; };
const ap = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
/* three axes from a bone's direction Y and something that says where its front is */
const fr = (Xr, Yr) => { const y = unit(Yr, UP), x = unit(perp(Xr, y), unit(perp([1, 0, 0], y), Z)); return [x, y, cross(x, y)]; };
const rot3 = (Fc, Fb) => { const o = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = Fc[0][i] * Fb[0][j] + Fc[1][i] * Fb[1][j] + Fc[2][i] * Fb[2][j]; return o; };
const swing = (a, b) => { const c = dot(a, b); if (c > .999999) return [1, 0, 0, 0, 1, 0, 0, 0, 1]; return about(c < -.999999 ? unit(perp([1, 0, 0], a), Z) : unit(cross(a, b)), Math.acos(clamp(c, -1, 1))); };
const sang = (u, v, ax) => Math.atan2(dot(cross(u, v), ax), dot(u, v)), wrap = a => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));
const rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, -s, c, 0, 0, 0, 1]; };
const MESH = (() => { if (!BM || typeof atob === 'undefined') return null;
  const raw = atob(BM.d), u8 = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) u8[i] = raw.charCodeAt(i);
  const n = BM.n, nm = BM.nMid, N = 2 * n - nm; let o = 0; const take = (T, c) => { const a = new T(u8.buffer, o, c); o += c * T.BYTES_PER_ELEMENT; return a; };
  const pos = take(Int16Array, n * 3), quads = take(Uint16Array, BM.nq * 4), tris = take(Uint16Array, BM.nt * 3), gi = take(Uint16Array, BM.ng), sb = take(Uint8Array, n * 4), sw = take(Uint8Array, n * 3), paint = take(Uint8Array, n * 4), misc = take(Uint8Array, n * 2), gd = take(Int8Array, BM.ng * 3);
  const mir = i => (i < nm ? i : n + i - nm), mb = b => (b < 6 ? b : b < 6 + SIDEB ? b + SIDEB : b - SIDEB);
  const P = new Float32Array(N * 3), BI = new Uint8Array(N * 4), BW = new Float32Array(N * 4), PA = new Uint8Array(N * 4), MI = new Uint8Array(N * 2);
  for (let i = 0; i < n; i++) { const j = mir(i), w3 = 255 - sw[i * 3] - sw[i * 3 + 1] - sw[i * 3 + 2];
    for (const [t, sg, fb] of j === i ? [[i, 1, 0]] : [[i, 1, 0], [j, -1, 1]]) { P[t * 3] = pos[i * 3] * BM.q; P[t * 3 + 1] = pos[i * 3 + 1] * BM.q; P[t * 3 + 2] = pos[i * 3 + 2] * BM.q * sg;
      for (let k = 0; k < 4; k++) { BI[t * 4 + k] = fb ? mb(sb[i * 4 + k]) : sb[i * 4 + k]; BW[t * 4 + k] = (k < 3 ? sw[i * 3 + k] : w3) / 255; PA[t * 4 + k] = paint[i * 4 + k]; } MI[t * 2] = misc[i * 2]; MI[t * 2 + 1] = misc[i * 2 + 1]; } }
  const I = new Uint16Array((BM.nq * 2 + BM.nt) * 6); let k = 0; const tri = (a, b, c) => { I[k++] = a; I[k++] = b; I[k++] = c; I[k++] = mir(a); I[k++] = mir(c); I[k++] = mir(b); };
  for (let q = 0; q < BM.nq; q++) { tri(quads[q * 4], quads[q * 4 + 1], quads[q * 4 + 2]); tri(quads[q * 4], quads[q * 4 + 2], quads[q * 4 + 3]); } for (let t = 0; t < BM.nt; t++) tri(tris[t * 3], tris[t * 3 + 1], tris[t * 3 + 2]);
  /* normals of the resting shape, each face counting by its size */
  const N0 = new Float32Array(N * 3); for (let t = 0; t < I.length; t += 3) { const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    for (const e of [a, b, c]) { N0[e] += nx; N0[e + 1] += ny; N0[e + 2] += nz; } }
  for (let i = 0; i < N; i++) { const l = Math.hypot(N0[i * 3], N0[i * 3 + 1], N0[i * 3 + 2]) || 1; N0[i * 3] /= l; N0[i * 3 + 1] /= l; N0[i * 3 + 2] /= l; }
  /* the closed hand: what to add to the vertices of each hand */
  const grip = [0, 1].map(s => { const ix = new Uint16Array(BM.ng), d = new Float32Array(BM.ng * 3); for (let g = 0; g < BM.ng; g++) { ix[g] = s ? mir(gi[g]) : gi[g]; d[g * 3] = gd[g * 3] * BM.gq; d[g * 3 + 1] = gd[g * 3 + 1] * BM.gq; d[g * 3 + 2] = gd[g * 3 + 2] * BM.gq * (s ? -1 : 1); } return { ix, d }; });
  const HV = [[], []]; for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) { const b = BI[i * 4 + j]; if ((b === 6 + OB.hand || b === 6 + SIDEB + OB.hand) && BW[i * 4 + j] > .5) HV[b === 6 + OB.hand ? 0 : 1].push(i); }
  return { N, P, W: new Float32Array(P), BI, BW, PA, MI, I, N0, grip, HV, g: [0, 0], O: new Float32Array(N * 6), H: new Float32Array(N * 2), hk: '' }; })();
/* the resting pose of the mesh, as the same axes the moving pose is built from */
const BIND = MESH && (() => { const J = BM.J, side = sd => { const m = p => [p[0], p[1], p[2] * sd], Sb = m(J.S), Eb = m(J.E), Wb = m(J.W), Hb = m(J.H), Kb = m(J.K), Ab = m(J.A);
    const pole = unit(perp(sub(Eb, Sb), unit(sub(Wb, Sb)))), Fu = fr(mul(pole, -1), sub(Eb, Sb)), Ff = fr(mul(pole, -1), sub(Wb, Eb)), d = unit(sub(m(J.kn), Wb)); let nb = unit(cross(sub(m(J.kp), Wb), sub(m(J.ki), Wb))); if (nb[1] < 0) nb = mul(nb, -1);
    const Fh = fr(nb, d), Ft = fr([1, 0, 0], sub(Kb, Hb)), Fc = fr([1, 0, 0], sub(Ab, Kb));
    return { Sb, Eb, Wb, Hb, Kb, Ab, Fu, Ff, Fh, Ft, Fc, phi: sang(Ff[0], unit(perp(Fh[0], Ff[1]), Ff[0]), Ff[1]), phiF: sang(Fc[0], unit(perp([1, 0, 0], Fc[1]), Fc[0]), Fc[1]) }; };
  return { J, side: [side(1), side(-1)] }; })();
/* the toes of the mesh: [their length, how far the ball of the foot is in front of the ankle, how high the ball joint is, how far it is under the ankle] */
if (BIND) { const J = BM.J; TOE = [J.toe[0] - J.ball[0], J.ball[0] - J.A[0], J.ball[1], J.A[1] - J.ball[1]]; }
if (BIND && BM.J.gc) { const b = BIND.side[0], v = sub(BM.J.gc, b.Wb); GC = [dot(v, b.Fh[0]), dot(v, b.Fh[1]), dot(v, b.Fh[2])]; }
const BONE = new Float32Array(NB3 * 12);
function setB(i, Rm, oc, ob) { const t = ap(Rm, ob), k = i * 12; for (let j = 0; j < 9; j++) BONE[k + j] = Rm[j]; BONE[k + 9] = oc[0] - t[0]; BONE[k + 10] = oc[1] - t[1]; BONE[k + 11] = oc[2] - t[2]; }
const xf = (i, p) => { const k = i * 12; return [BONE[k] * p[0] + BONE[k + 1] * p[1] + BONE[k + 2] * p[2] + BONE[k + 9], BONE[k + 3] * p[0] + BONE[k + 4] * p[1] + BONE[k + 5] * p[2] + BONE[k + 10], BONE[k + 6] * p[0] + BONE[k + 7] * p[1] + BONE[k + 8] * p[2] + BONE[k + 11]]; };
/* where every bone is, from the joints */
function bones(S) { const J = BIND.J, aP = Math.atan2(S.upP[0], S.upP[1]), aC = aP + wrap(Math.atan2(S.upC[0], S.upC[1]) - aP), aH = aC + wrap(Math.atan2(S.upH[0], S.upH[1]) - aC), RP = rz(aP), RC = rz(aC);
  setB(0, RP, S.hip, J.hip); setB(3, RC, S.sh, J.sh); setB(1, rz(aP + (aC - aP) * .33), xf(0, J.sp1), J.sp1); setB(2, rz(aP + (aC - aP) * .67), xf(3, J.sp3), J.sp3);
  setB(4, rz(aC + (aH - aC) * .5), xf(3, J.neck), J.neck); setB(5, rz(aH), S.head, J.head);
  for (let s = 0; s < 2; s++) { const b = BIND.side[s], A = S.arm[s], G = S.leg[s], o = 6 + s * SIDEB, sd = A.side;
    setB(o, RC, S.sh, J.sh);
    /* the upper arm: its shoulder end keeps to the chest, its elbow end to the elbow's hinge */
    const Fu = fr(mul(A.pole, -1), sub(A.E, A.S)), base = m3(swing(ap(RC, b.Fu[1]), Fu[1]), RC), th = sang(ap(base, b.Fu[0]), Fu[0], Fu[1]);
    for (let k = 0; k < 4; k++) setB(o + OB.uarm + k, m3(about(Fu[1], th * k / 3), base), A.S, b.Sb);
    /* the forearm turns toward the hand along its length */
    const Ff = fr(mul(A.pole, -1), sub(A.W, A.E)), Rf = rot3(Ff, b.Ff), d = unit(A.d, Ff[1]), nh = A.nrm || unit(perp(mul(Ff[2], -sd), d), Ff[0]), Fh = fr(nh, d), dphi = wrap(sang(Ff[0], unit(perp(Fh[0], Ff[1]), Ff[0]), Ff[1]) - b.phi);
    for (let k = 0; k < 4; k++) setB(o + OB.farm + k, m3(about(Ff[1], dphi * k / 3), Rf), A.E, b.Eb);
    setB(o + OB.hand, rot3(Fh, b.Fh), A.W, b.Wb);
    /* the leg, the same way */
    const Ft = fr(G.pole, sub(G.K, G.H)), tb = m3(swing(ap(RP, b.Ft[1]), Ft[1]), RP), tt = sang(ap(tb, b.Ft[0]), Ft[0], Ft[1]);
    for (let k = 0; k < 3; k++) setB(o + OB.thigh + k, m3(about(Ft[1], tt * k / 2), tb), G.H, b.Hb);
    const Fc = fr(G.pole, sub(G.A, G.K)), Rc = rot3(Fc, b.Fc), ft = G.ft || unit(sub(G.toe, G.heel), [1, 0, 0]), up = unit(perp(G.up, ft), UP), zf = cross(ft, up), dF = wrap(sang(Fc[0], unit(perp(ft, Fc[1]), Fc[0]), Fc[1]) - b.phiF);
    setB(o + OB.calf, Rc, G.K, b.Kb); setB(o + OB.calf + 1, m3(about(Fc[1], dF), Rc), G.K, b.Kb);
    const Rfoot = [ft[0], up[0], zf[0], ft[1], up[1], zf[1], ft[2], up[2], zf[2]]; setB(o + OB.foot, Rfoot, G.A, b.Ab);
    if (G.tip > 0) { const tx = unit(mix(ft, G.th, G.tip), ft), ty = unit(perp(mix(up, UP, G.tip), tx), up), tz = cross(tx, ty), bl = [J.ball[0], J.ball[1], J.ball[2] * sd]; setB(o + OB.toe, [tx[0], ty[0], tz[0], tx[1], ty[1], tz[1], tx[2], ty[2], tz[2]], xf(o + OB.foot, bl), bl); }
    else setB(o + OB.toe, Rfoot, G.A, b.Ab); } }
/* the mesh in this pose: positions and normals, six numbers a vertex */
function skin(S) { const M = MESH, N = M.N, B = BONE, O = M.O; bones(S);
  const g = [S.arm[0].g, S.arm[1].g]; if (g[0] !== M.g[0] || g[1] !== M.g[1]) { M.W.set(M.P); for (let s = 0; s < 2; s++) if (g[s]) { const { ix, d } = M.grip[s], a = g[s]; for (let k = 0; k < ix.length; k++) { const t = ix[k] * 3; M.W[t] += d[k * 3] * a; M.W[t + 1] += d[k * 3 + 1] * a; M.W[t + 2] += d[k * 3 + 2] * a; } } M.g = g; }
  const P = M.W, Nn = M.N0, BI = M.BI, BW = M.BW;
  for (let i = 0; i < N; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], nx = Nn[i * 3], ny = Nn[i * 3 + 1], nz = Nn[i * 3 + 2]; let px = 0, py = 0, pz = 0, qx = 0, qy = 0, qz = 0;
    for (let j = 0; j < 4; j++) { const w = BW[i * 4 + j]; if (!w) continue; const k = BI[i * 4 + j] * 12;
      px += w * (B[k] * x + B[k + 1] * y + B[k + 2] * z + B[k + 9]); py += w * (B[k + 3] * x + B[k + 4] * y + B[k + 5] * z + B[k + 10]); pz += w * (B[k + 6] * x + B[k + 7] * y + B[k + 8] * z + B[k + 11]);
      qx += w * (B[k] * nx + B[k + 1] * ny + B[k + 2] * nz); qy += w * (B[k + 3] * nx + B[k + 4] * ny + B[k + 5] * nz); qz += w * (B[k + 6] * nx + B[k + 7] * ny + B[k + 8] * nz); }
    const l = Math.hypot(qx, qy, qz) || 1, t = i * 6; O[t] = px; O[t + 1] = py < 0 ? 0 : py; O[t + 2] = pz;   /* the floor is solid: what would sink into it lies flat on it */ O[t + 3] = qx / l; O[t + 4] = qy / l; O[t + 5] = qz / l; }
  /* a hand laid flat presses on its surface: nothing of it goes through */
  for (let s = 0; s < 2; s++) { const A = S.arm[s]; if (!A.flat || !A.nrm) continue; const n = A.nrm, pd = BM.J.pd[0], w = A.W;
    for (const i of M.HV[s]) { const t = i * 6, d = (O[t] - w[0]) * n[0] + (O[t + 1] - w[1]) * n[1] + (O[t + 2] - w[2]) * n[2] + pd; if (d < 0) { O[t] -= n[0] * d; O[t + 1] -= n[1] * d; O[t + 2] -= n[2] * d; } } }
  return O; }
/* how much each vertex belongs to a muscle that works now: [main, helping] */
function heat(mv, on) { const M = MESH, key = on ? (mv.mus.p || []).join() + '|' + (mv.mus.s || []).join() : ''; if (M.hk === key) return false; M.hk = key; M.H.fill(0); if (!on) return true;
  const lv = R.MUSCLES.map(n => ((mv.mus.p || []).includes(n) ? 1 : (mv.mus.s || []).includes(n) ? 2 : 0));
  for (let i = 0; i < M.N; i++) for (let j = 0; j < 2; j++) { const w = M.PA[i * 4 + 2 + j]; if (!w) continue; const l = lv[M.PA[i * 4 + j]]; if (l) M.H[i * 2 + l - 1] += w / 255; }
  return true; }
/* where the body darkens the floor: more under what is near it */
function body(S) {
  const dark = (pnt, r, k) => { const h = Math.max(0, pnt[1]); shade(pnt[0], pnt[2], r + h * .22, r + h * .22, k * Math.exp(-h / 26)); };
  dark(mix(S.hip, S.sh, .5), 22, .2); dark(S.hip, 16, .2); dark(S.sh, 15, .16); dark(S.head, 9, .12);
  for (const G of S.leg) { dark(mix(G.toe, G.heel, .5), 9, .3); dark(G.K, 7, .16); } for (const A of S.arm) { dark(A.H, 6, .22); dark(A.E, 5, .14); }
}

/* ---------- equipment ----------
   Each movement's own things, placed where rig.js draws them in the side view. q(x, y, z) takes side-view numbers. */
const q3 = (x, y, z = 0) => [x, FL - y, z], BT3 = FL - 38;
/* a dumbbell at c along the unit direction ax */
function dumb(c, ax, k = 1) { cyl(add(c, ax, -5.6 * k), add(c, ax, 5.6 * k), 1.25 * k, 1.25 * k, STEEL);
  for (const s of [1, -1]) { cyl(add(c, ax, s * 4.9 * k), add(c, ax, s * 10.4 * k), 5.5 * k, 5.5 * k, INK); cyl(add(c, ax, s * 10.4 * k), add(c, ax, s * 10.9 * k), 3.1 * k, 3.1 * k, VOLT); } }
/* a bench seen from the side between x and x + w, top at height h, lying between z0 and z1 */
function bench(x, w, h, z0, z1) { slab(x, FL - h, x + w, FL - h + 7, z0, z1, PAD); const zc = (z0 + z1) / 2, hz = Math.max(4, (z1 - z0) / 2 - 2);
  for (const xx of [x + 9, x + w - 9]) { rod(q3(xx, FL - h + 7, zc), q3(xx, FL - 1.4, zc), 1.7, GEAR); rod(q3(xx, FL - 1.4, zc - hz), q3(xx, FL - 1.4, zc + hz), 1.5, GEAR); }
  shade(x + w / 2, zc, w / 2 + 4, (z1 - z0) / 2 + 4, .22); }
/* A mat is as long as the movement needs and no longer: the stage frames the body with a little of what is around it, so a mat that
   runs far past the head or the feet is cut off by the edge of the stage. Keep each end within about 15 units of the body. */
/* a barbell lying across the body through the point c: the bar, a plate and a collar at each end */
function barbell(c, half = 52, pr = 11) { cyl([c[0], c[1], -half], [c[0], c[1], half], 1.05, 1.05, STEEL);
  for (const s of [1, -1]) { cyl([c[0], c[1], s * (half - 13)], [c[0], c[1], s * (half - 10)], pr, pr, INK); cyl([c[0], c[1], s * (half - 10)], [c[0], c[1], s * (half - 8.6)], 2.6, 2.6, VOLT); } }
const mat = (x0, x1, hz = 27) => { slab(x0, FL - .55, x1, FL + .5, -hz, hz, MAT); SHADE_Y = .62; };
/* a weight stack: two posts, a top bar and six plates; the upper three ride up by lift */
function stack(x, y, lift, z = 0) { const top = y - 74; for (const xx of [x + 2, x + 20]) rod(q3(xx, FL, z), q3(xx, top, z), 1.3, GEAR); rod(q3(x + 2, top, z), q3(x + 20, top, z), 1.3, GEAR);
  for (let i = 0; i < 6; i++) { const yy = y - 8 - i * 7.4 - (i > 2 ? lift : 0); slab(x + 3.5, yy, x + 18.5, yy + 6, z - 7, z + 7, i === 3 ? VOLT : INK); } shade(x + 11, z, 15, 11, .2); }
const line = (pts, z = 0, r = 1.6, col = GEAR) => { for (let i = 0; i < pts.length - 1; i++) rod(q3(pts[i][0], pts[i][1], z), q3(pts[i + 1][0], pts[i + 1][1], z), r, col); };
const wheel = (x, y, r = 4, z = 0) => cyl(q3(x, y, z - 1.3), q3(x, y, z + 1.3), r, r, PALE);
/* a pad: a box centred at (x, y), w thick and h long, turned by rot degrees the way rig.js turns it */
function pad(x, y, w, h, rot, hz, col = PAD) { const c = Math.cos(rad(rot)), s = Math.sin(rad(rot)); return box(q3(x, y), [c * w / 2, -s * w / 2, 0], [s * h / 2, c * h / 2, 0], [0, 0, hz], col); }
const hands2 = S => mix(S.arm[0].H, S.arm[1].H, .5);
/* a cable tower in front of the lifter, as rig.js draws it: the post, the pulley arm at height py, the stack behind, and the cable from c */
const TW = 232, lf3 = (J, py, least) => Math.max(0, Math.min(20, (R.len(R.sub(J.hand, [TW - 18, py])) - least) * .5));
function tower3(c, py, lf, top = 24) { stack(TW + 6, 196, lf); line([[TW, FL], [TW, top], [TW + 24, top]]); line([[TW, py], [TW - 18, py]]); rod(c, q3(TW - 18, py), .7, GEAR); line([[TW + 17, top + 2], [TW + 17, 122 - lf]], 0, .7); wheel(TW - 18, py); wheel(TW + 17, top + 2, 3.2); }
/* a rope on the cable: an end in each hand, joined at the clip; returns the clip */
function rope3(S, py) { const c = hands2(S), d = unit(sub(q3(TW - 18, py), c)), k = add(c, d, 10); for (const A of S.arm) { rod(add(A.H, d, -4), k, 1, PALE); cyl(add(A.H, d, -5.2), add(A.H, d, -3.8), 1.8, 1.8, VOLT); } return k; }
/* a short straight bar held in both hands */
function bar3(S, half = 21) { const c = hands2(S); cyl([c[0], c[1], -half], [c[0], c[1], half], 1.2, 1.2, INK); for (const s of [1, -1]) cyl([c[0], c[1], s * (half - 3)], [c[0], c[1], s * half], 1.7, 1.7, VOLT); return [c[0], c[1], 0]; }
const seat3 = () => { slab(104, 166, 146, 200, -12, 12, PALE); pad(106, 130, 9, 64, -4, 11); };
/* the two arms of a fly machine: each swings about an upright axle above the shoulder, at side-view x = px, and ends in an upright handle */
function flyArms(S, px) { rod(q3(px, 62, -SW), q3(px, 62, SW), 1.6, GEAR); for (const A of S.arm) { const top = [A.H[0], FL - 62, A.H[2]]; rod(q3(px, 62, A.side * SW), top, 1.5, GEAR); rod(top, add(A.H, UP, 9), 1.4, GEAR); cyl(add(A.H, UP, -7), add(A.H, UP, 8), 1.6, 1.6, VOLT); } }
/* a leg machine: the seat on its pedestal, the back pad, a lever each side hinged at the knees, and a roller across the shins */
function legMachine3(S, J, lf, front) { const r = R.add(R.add(J.ank, R.dir(J.p.shin + (front ? -90 : 90)), 7), R.dir(J.p.shin), front ? -3 : -9), k = J.knee;
  stack(56, 196, lf); slab(98, 156, 128, 200, -13, 13, PALE); pad(124, 152, 56, 7, 0, 15); pad(103, 122, 9, 60, J.p.pelvis, 12);
  rod(q3(k[0], k[1], -17), q3(k[0], k[1], 17), 1.5, GEAR); for (const s of [1, -1]) rod(q3(k[0], k[1], s * 17), q3(r[0], r[1], s * 17), 1.5, GEAR); cyl(q3(r[0], r[1], -16), q3(r[0], r[1], 16), 3.6, 3.6, PAD);
  for (const A of S.arm) cyl(add(A.H, [1, 0, 0], -4), add(A.H, [1, 0, 0], 5), 1.3, 1.3, INK); shade(124, 0, 40, 20, .2); }
const GEAR3 = {
  goblet: S => { const c = add(hands2(S), UP, 3); dumb([c[0] + 1, c[1], 0], UP, .92); },
  bridge: () => mat(90, 236), pushup: () => mat(46, 220), kneepush: () => mat(60, 222), plank: () => mat(46, 236), superman: () => mat(50, 232), deadbug: () => mat(72, 246), curlup: () => mat(80, 250), birddog: () => mat(60, 240), mountain: () => mat(56, 226),
  legraise: () => mat(88, 240, 66),
  rdl: S => { for (const A of S.arm) dumb(A.H, Z); },
  curl: S => { for (const A of S.arm) dumb(A.H, unit(cross(A.d, unit(sub(A.W, A.E))), Z)); },
  ohp: S => { for (const A of S.arm) dumb(A.H, Z); },
  floorpress: S => { mat(82, 236, 40); for (const A of S.arm) dumb(A.H, unit(perp(Z, A.d), Z)); },
  dbbench: S => { bench(88, 96, 38, -12.5, 12.5); for (const A of S.arm) dumb(A.H, unit(perp(Z, A.d), Z)); },
  row: S => { for (const A of S.arm) dumb(A.H, unit(perp([1, 0, 0], unit(sub(A.W, A.E))), [1, 0, 0])); },
  onearmrow: S => { bench(118, 96, 38, -22, -4); const A = S.arm[0]; dumb(A.H, unit(perp([1, 0, 0], unit(sub(A.W, A.E))), [1, 0, 0])); },
  triext: S => { const A = S.arm[0], d = unit(add(S.arm[0].d, S.arm[1].d)), c = add(hands2(S), d, 5.5); dumb([c[0], c[1], 0], d, .9); },
  inclinepush: () => bench(142, 76, 38, -27, 27), dip: () => bench(40, 80, 38, -27, 27),
  pullup: S => { const y = FL - (S.arm[0].H[1] + S.arm[1].H[1]) / 2, x = (S.arm[0].H[0] + S.arm[1].H[0]) / 2; cyl(q3(x, y, -38), q3(x, y, 38), 1.5, 1.5, INK);
    for (const s of [1, -1]) { rod(q3(x, y - 5, s * 38), q3(x, FL - 1.5, s * 38), 1.9, GEAR); rod(q3(x - 22, FL - 1.5, s * 38), q3(x + 22, FL - 1.5, s * 38), 1.7, GEAR); cyl(q3(x, y, s * 37), q3(x, y, s * 39.5), 2.6, 2.6, VOLT); shade(x, s * 38, 24, 5, .2); } },
  bandrow: S => { mat(90, 214); const so = S.leg.map(G => add(mix(G.toe, G.heel, .55), G.up, -.6)); rod(so[0], so[1], .9, BAND); S.arm.forEach((A, i) => rod(so[i], A.H, .9, BAND)); },
  legpress: (S, J) => { const a = J.ank, c = R.add(R.add(a, R.dir(100), 9), R.dir(10), 5);
    for (const s of [1, -1]) { line([[92, FL], [92, 186], [214, 186], [214, FL]], s * 13); rod(q3(c[0] + 4, c[1] + 6, s * 13), q3(c[0] + 4, 183, s * 13), 1.4, GEAR); wheel(c[0] + 4, 183, 3.2, s * 13); }
    slab(96, 164, 130, 186, -12, 12, PALE); pad(89, 141, 10, 64, -32, 11); pad(c[0], c[1], 6, 42, 10, 18, GEAR); for (const A of S.arm) cyl(add(A.H, UP, -3), add(A.H, UP, 4), 1.2, 1.2, INK); shade(152, 0, 66, 18, .2); },
  /* the press arm: a hinge low in front of the seat with an axle across, a lever up each side outside the arm, and a handle lying across each hand */
  chestpress: (S, J) => { const h = J.hand, lf = (h[0] - 132.5) * .5, PV = [148.8, 188], zl = Math.abs(S.arm[0].H[2]) + 5.5; stack(62, 196, lf); line([[96, FL], [96, 86]]); slab(104, 166, 146, 200, -12, 12, PALE); pad(106, 130, 9, 64, -4, 11);
    rod(q3(PV[0], PV[1], -zl), q3(PV[0], PV[1], zl), 1.7, GEAR); rod(q3(96, FL - 2, 0), q3(PV[0], FL - 2, 0), 1.5, GEAR); rod(q3(PV[0], FL - 2, 0), q3(PV[0], PV[1], 0), 1.5, GEAR);
    for (const A of S.arm) { const sd = Math.sign(A.H[2]) || 1, top = [A.H[0], A.H[1], sd * zl]; rod(q3(PV[0], PV[1], sd * zl), top, 1.6, GEAR); rod(top, add(A.H, Z, -sd * 5), 1.4, GEAR); cyl(add(A.H, Z, -4.4), add(A.H, Z, 4.4), 1.6, 1.6, VOLT); }
    shade(128, 0, 32, 30, .2); },
  cablerow: (S, J) => { const h = J.hand, lf = (158 - h[0]) * .5, c = hands2(S); slab(82, 178, 132, 200, -12, 12, PALE); stack(232, 196, lf); line([[220, FL], [220, 168]]); pad(196, 176, 7, 30, 14, 16, GEAR); line([[196, 190], [196, FL]]);
    cyl([c[0], c[1], -14], [c[0], c[1], 14], 1.2, 1.2, INK); for (const s of [1, -1]) cyl([c[0], c[1], s * 11.5], [c[0], c[1], s * 14.5], 1.7, 1.7, VOLT);
    rod([c[0], c[1], 0], q3(220, 168), .7, GEAR); line([[220, 168], [243, 110], [243, 122 - lf]], 0, .7); wheel(220, 168); wheel(243, 110, 3.4); shade(107, 0, 28, 15, .2); },
  pushdown: (S, J) => tower3(rope3(S, 40), 40, lf3(J, 40, 50), 34),
  cablecurl: (S, J) => tower3(bar3(S), 188, lf3(J, 188, 72), 110),
  facepull: (S, J) => tower3(rope3(S, 62), 62, lf3(J, 62, 30)),
  straightpull: (S, J) => tower3(bar3(S), 40, lf3(J, 40, 38), 34),
  cablecrunch: (S, J) => { mat(84, 196); tower3(rope3(S, 40), 40, lf3(J, 40, 84), 34); },
  /* a tower each side of the lifter with its pulley a little above the shoulders, joined by a beam across the top */
  cablefly: (S, J) => { const lf = Math.max(0, Math.min(20, (R.len(R.sub(J.hand, [150, 64])) - 24) * .5)); rod(q3(150, 36, -70), q3(150, 36, 70), 1.6, GEAR);
    for (const A of S.arm) { const z = A.side * 70, pu = q3(150, 64, z - A.side * 4), d = unit(sub(pu, A.H)); line([[150, FL], [150, 36]], z); stack(139, 196, lf, z + A.side * 12); wheel(150, 64, 4, z - A.side * 4); rod(add(A.H, d, 4), pu, .7, GEAR); cyl(add(A.H, d, 1.5), add(A.H, d, 4.5), 1.7, 1.7, VOLT); } },
  /* one tower at the lifter's far side, a little ahead of the toes, with its pulley at about waist height: the cable crosses in front of the body to the near hand */
  cablelat: (S, J) => { const lf = Math.max(0, Math.min(20, (R.len(R.sub(J.hand, [182, 120])) - 16) * .5)), A = S.arm[0], pu = q3(182, 120, -58), d = unit(sub(pu, A.H)); stack(194, 196, lf, -66); line([[188, FL], [188, 104]], -66); rod(q3(188, 120, -66), pu, 1.4, GEAR); wheel(182, 120, 4, -58);
    rod(add(A.H, d, 4), pu, .7, GEAR); cyl(add(A.H, d, 1.5), add(A.H, d, 4.5), 1.7, 1.7, VOLT); },
  machinefly: (S, J) => { stack(56, 196, (J.hand[0] - 124) * .5); line([[92, FL], [92, 62], [121, 62]]); seat3(); flyArms(S, 121); shade(124, 0, 30, 26, .2); },
  reversefly: (S, J) => { stack(236, 196, (167 - J.hand[0]) * .5); slab(104, 166, 146, 200, -12, 12, PALE); line([[186, FL], [186, 62], [128, 62]]); line([[186, 150], [146, 150]]); pad(142, 132, 8, 52, 2, 8); flyArms(S, 128); shade(140, 0, 44, 26, .2); },
  legext: (S, J) => legMachine3(S, J, Math.max(0, 182 - J.p.shin) * .2, true),
  legcurl: (S, J) => { legMachine3(S, J, (J.p.shin - 102) * .18, false); pad(147, 131.5, 20, 6.5, 2, 14); },
  /* a bar under each hand, each on its own two posts, joined along the floor at the back */
  bardip: S => { const y = 200 - S.arm[0].H[1] + 1.2; for (const A of S.arm) { const z = A.H[2]; line([[116, y], [188, y]], z, 1.5); line([[126, y], [126, FL]], z); line([[178, y], [178, FL]], z); rod(q3(118, FL - 1.4, z), q3(186, FL - 1.4, z), 1.5, GEAR); shade(152, z, 36, 5, .2); } rod(q3(126, FL - 1.4, -S.arm[0].H[2]), q3(126, FL - 1.4, S.arm[0].H[2]), 1.5, GEAR); },
  /* the press arm hinged behind the seat back: an axle across, a lever forward each side outside the shoulder, a handle lying across each hand */
  shoulderpress: (S, J) => { const PV = [80.5, 94.7], zl = Math.abs(S.arm[0].H[2]) + 5.5; stack(50, 196, (108 - J.hand[1]) * .45); line([[PV[0], FL], PV]); seat3(); rod(q3(PV[0], PV[1], -zl), q3(PV[0], PV[1], zl), 1.7, GEAR);
    for (const A of S.arm) { const sd = A.side, top = [A.H[0], A.H[1], sd * zl]; rod(q3(PV[0], PV[1], sd * zl), top, 1.6, GEAR); rod(top, add(A.H, Z, -sd * 5), 1.4, GEAR); cyl(add(A.H, Z, -4.4), add(A.H, Z, 4.4), 1.6, 1.6, VOLT); } shade(118, 0, 40, 30, .2); },
  /* the weight stack and its post stand to the far side, clear of the body in the back view; the top beam reaches over to them */
  pulldown: (S, J) => { const h = J.hand, lf = (h[1] - 62) * .5, c = hands2(S), hz = Math.abs(S.arm[0].H[2]) + 7, sz = -50; stack(44, 196, lf, sz); line([[38, FL], [38, 14]], sz); rod(q3(38, 14, sz), q3(38, 14, 0), 1.6, GEAR); line([[38, 14], [122, 14]]); slab(96, 166, 136, 200, -12, 12, PALE);
    line([[150, 150], [150, FL]]); pad(140, 146, 24, 7, 0, 15); cyl([c[0], c[1] + 1, -hz], [c[0], c[1] + 1, hz], 1.3, 1.3, INK); for (const s of [1, -1]) cyl([c[0], c[1] + 1, s * (hz - 3)], [c[0], c[1] + 1, s * hz], 1.8, 1.8, VOLT);
    rod([c[0], c[1] + 2, 0], q3(h[0] + 2, 18), .7, GEAR); line([[h[0] + 2, 18], [55, 18]], 0, .7); rod(q3(55, 18, 0), q3(55, 18, sz), .7, GEAR); line([[55, 18], [55, 124 - lf]], sz, .7); wheel(h[0] + 1, 16); wheel(56, 16, 4, sz); shade(116, 0, 24, 15, .2); },
  bbsquat: S => barbell(hands2(S)), bbrdl: S => barbell(hands2(S)), bbohp: S => barbell(hands2(S)), bbrow: S => barbell(hands2(S)),
  /* the bench, the bar, and the two uprights of the rack behind the head with their hooks */
  bbbench: S => { bench(88, 96, 38, -12.5, 12.5); barbell(hands2(S)); for (const s of [1, -1]) { line([[113, FL], [113, BT3 - 52]], s * 33); rod(q3(113, BT3 - 47, s * 33), q3(119, BT3 - 47, s * 33), 1.4, GEAR); rod(q3(105, FL - 1.4, s * 33), q3(121, FL - 1.4, s * 33), 1.5, GEAR); } },
  walk: (S, J, a) => { const off = -(a.u * 132) % 33; for (let x = 20 + off; x < 320; x += 33) for (const s of [1, -1]) slab(x, FL - .25, x + 14, FL + .3, s * 19 - .8, s * 19 + .8, GEAR).bb.length = 0; }
};

/* ---------- what is worked out once for a movement: which way its limbs bend, how much room it takes, whether it lies down ---------- */
const INFO = {};
function info(id, v) { const key = id + ':' + (v ? v.id : ''); if (INFO[key]) return INFO[key];
  const mv = MOVES[id], dur = R.duration(mv), N = 14, best = { arm: [[0, -1], [0, -1]], leg: [[0, 1], [0, 1]] }; let lying = 0;
  for (let i = 0; i < N; i++) { const J = R.solve(R.at(mv, dur * (i + .5) / N, v).pose), hip = P3(J.hip), mid = P3(J.mid), sh = P3(J.sh), upC = unit(sub(sh, mid));
    lying += (hip[1] < 55 && Math.abs(upC[1]) < .8 ? 1 : 0) / N;
    ['', 'B'].forEach((s, k) => { const W = P3(J['wri' + s]), b = bend2(sh, P3(J['elb' + s]), W), bm = len(b); if (bm > best.arm[k][0] && bm > .6) best.arm[k] = [bm, Math.sign(dot(b, sideOf(sh, W))) || -1];
      const A = P3(J['ank' + s]), g = bend2(hip, P3(J['knee' + s]), A), gm = len(g); if (gm > best.leg[k][0] && gm > .6) best.leg[k] = [gm, Math.sign(dot(g, sideOf(hip, A))) || 1]; }); }
  const ref = { arm: best.arm.map(b => b[1]), leg: best.leg.map(b => b[1]) }, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], jlo = [1e9, 1e9, 1e9], jhi = [-1e9, -1e9, -1e9];
  for (let i = 0; i < N; i++) { const a = R.at(mv, dur * i / N, v), J = R.solve(a.pose); NP = 0; SHADE.length = 0; const S = lift(id, J, ref); body(S); if (GEAR3[id]) GEAR3[id](S, J, a);
    /* the room the body itself takes, for a frame that hugs it */
    if (MESH) { const O = skin(S); for (let t = 0; t < O.length; t += 6) for (let c = 0; c < 3; c++) { const x = O[t + c]; if (x < jlo[c]) jlo[c] = x; if (x > jhi[c]) jhi[c] = x; } }
    else (function walk(o, d) { if (!o || d > 3) return; if (Array.isArray(o) && o.length === 3 && typeof o[0] === 'number') { for (let c = 0; c < 3; c++) if (isFinite(o[c])) { jlo[c] = Math.min(jlo[c], o[c] - 9); jhi[c] = Math.max(jhi[c], o[c] + 9); } return; } if (typeof o === 'object') for (const k in o) walk(o[k], d + 1); })(S, 0);
    for (let k = 0; k < NP; k++) { const bb = POOL[k].bb; for (let j = 0; j < bb.length; j += 4) for (let c = 0; c < 3; c++) { lo[c] = Math.min(lo[c], bb[j + c] - bb[j + 3]); hi[c] = Math.max(hi[c], bb[j + c] + bb[j + 3]); } } }
  const vw = mv.view || [40, 20, 240, 180];
  /* the tight frame: the body, plus at most a little of the equipment around it; the wide one holds everything */
  const tlo = [0, 1, 2].map(c => Math.min(jlo[c], Math.max(lo[c], jlo[c] - 18))), thi = [0, 1, 2].map(c => Math.max(jhi[c], Math.min(hi[c], jhi[c] + 18))); tlo[1] = Math.max(tlo[1], -1);
  for (let c = 0; c < 3; c++) { lo[c] = Math.min(lo[c], jlo[c]); hi[c] = Math.max(hi[c], jhi[c]); } lo[1] = Math.max(lo[1], -1);
  return (INFO[key] = { ref, lo, hi, tlo, thi, lying: lying > .5, view: vw, pivot: [vw[0] + vw[2] / 2, FL - (vw[1] + vw[3] / 2), 0] }); }
function viewOf(id, name) { const v = VIEWS[name] || VIEWS.side; if (name === 'side' || !MOVES[id]) return v.slice(); return info(id, null).lying ? [v[0], name === 'angle' ? 24 : 30] : v.slice(); }

/* ---------- the meshes ---------- */
function meshes() {
  const ballV = [], ballI = [], seg = 20, half = 6; let ring = 0;
  for (const h of [0, 1]) for (let i = 0; i <= half; i++) { const la = (h ? i : i - half) / half * Math.PI / 2, y = Math.sin(la), rr = Math.cos(la); for (let j = 0; j <= seg; j++) { const lo = j / seg * Math.PI * 2, x = rr * Math.cos(lo), z = rr * Math.sin(lo); ballV.push(x, y, z, x, y, z, h); } ring++; }
  for (let r = 0; r < ring - 1; r++) for (let j = 0; j < seg; j++) { const a = r * (seg + 1) + j, b = a + seg + 1; ballI.push(a, b, a + 1, a + 1, b, b + 1); }
  const boxV = [], boxI = []; [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].forEach((n, f) => { const u = [n[1], n[2], n[0]], w = cross(n, u), o = boxV.length / 7;
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) boxV.push(n[0] + u[0] * i + w[0] * j, n[1] + u[1] * i + w[1] * j, n[2] + u[2] * i + w[2] * j, n[0], n[1], n[2], 0); boxI.push(o, o + 1, o + 2, o, o + 2, o + 3); });
  const cylV = [], cylI = [], cs = 18;
  for (const h of [0, 1]) for (let j = 0; j <= cs; j++) { const lo = j / cs * Math.PI * 2, x = Math.cos(lo), z = Math.sin(lo); cylV.push(x, 0, z, x, 0, z, h); }
  for (let j = 0; j < cs; j++) { const a = j, b = cs + 1 + j; cylI.push(a, b, a + 1, a + 1, b, b + 1); }
  for (const h of [0, 1]) { const o = cylV.length / 7; cylV.push(0, 0, 0, 0, h ? 1 : -1, 0, h); for (let j = 0; j <= cs; j++) { const lo = j / cs * Math.PI * 2; cylV.push(Math.cos(lo), 0, Math.sin(lo), 0, h ? 1 : -1, 0, h); } for (let j = 0; j < cs; j++) cylI.push(o, o + 1 + j, o + 2 + j); }
  return [[ballV, ballI], [boxV, boxI], [cylV, cylI]];
}
const VS = 'attribute vec3 aP;attribute vec3 aN;attribute float aH;uniform mat4 uVP;uniform mat4 uA;uniform mat4 uB;uniform mat3 uNA;uniform mat3 uNB;varying vec3 vN;' +
  'void main(){vec4 w=mix(uA*vec4(aP,1.),uB*vec4(aP,1.),aH);vN=mix(uNA*aN,uNB*aN,aH);gl_Position=uVP*w;}';
const FS = 'precision mediump float;varying vec3 vN;uniform vec3 uC;uniform vec3 uK;uniform vec3 uF;uniform vec3 uV;uniform float uE;' +
  'void main(){vec3 n=normalize(vN);float k=max(dot(n,uK),0.),f=max(dot(n,uF),0.),sky=.5+.5*n.y,g=1.-max(dot(n,uV),0.);' +
  'vec3 c=uC*(.36+.2*sky+.56*k+.14*f);c*=mix(1.,.62,g*g*g);c=mix(c,uC*1.04,uE);gl_FragColor=vec4(c,1.);}';
/* the body: lit skin, the working muscles tinted through it, shorts drawn where a smooth field crosses its middle */
const VS3 = 'attribute vec3 aP;attribute vec3 aN;attribute vec2 aM;attribute vec2 aK;uniform mat4 uVP;varying vec3 vN;varying vec2 vM;varying vec2 vK;void main(){vN=aN;vM=aM;vK=aK;gl_Position=uVP*vec4(aP,1.);}';
const FS3 = 'precision mediump float;varying vec3 vN;varying vec2 vM;varying vec2 vK;uniform vec3 uK;uniform vec3 uF;uniform vec3 uV;uniform float uG;' +
  'void main(){vec3 n=normalize(vN);float k=max(dot(n,uK),0.),f=max(dot(n,uF),0.),sky=.5+.5*n.y,g=1.-max(dot(n,uV),0.),sh=smoothstep(.49,.51,vK.x);' +
  'vec3 c=mix(vec3(.86,.825,.77),vec3(1.,.70,.27),clamp(vM.y,0.,1.)*(.5+.4*uG));c=mix(c,vec3(1.,.36,.13),clamp(vM.x,0.,1.)*(.62+.38*uG));c=mix(c,mix(vec3(.13,.14,.17),c*.8,clamp(max(vM.x,vM.y*.7),0.,1.)*.5),sh);' +
  'float l=(.36+.2*sky+.56*k+.14*f)*mix(.52,1.08,vK.y);c*=l*mix(1.,.62,g*g*g);c+=vec3(.09)*pow(max(dot(n,normalize(uK+uV)),0.),22.)*(1.-sh);gl_FragColor=vec4(c,1.);}';
const VS2 = 'attribute vec2 aQ;uniform mat4 uVP;uniform vec4 uS;uniform float uY;varying vec2 vQ;void main(){vQ=aQ;gl_Position=uVP*vec4(uS.x+aQ.x*uS.z,uY,uS.y+aQ.y*uS.w,1.);}';
const FS2 = 'precision mediump float;varying vec2 vQ;uniform float uD;void main(){float r=clamp(1.-length(vQ),0.,1.);gl_FragColor=vec4(0.,0.,0.,uD*r*r*(3.-2.*r));}';

let OK = null;
function ok() { if (OK != null) return OK; try { const c = document.createElement('canvas'), g = c.getContext('webgl') || c.getContext('experimental-webgl'); OK = !!g; const x = g && g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) { OK = false; } return OK; }

function mount(cv) {
  const opt = { alpha: true, antialias: true, premultipliedAlpha: true, depth: true }; let gl = null; try { gl = cv.getContext('webgl', opt) || cv.getContext('experimental-webgl', opt); } catch (e) { gl = null; }
  if (!gl) return null;
  let G = null, yaw = VIEWS.side[0], pitch = VIEWS.side[1], sized = false, glow = null, dead = false, last = null;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = (v, f, names, attrs) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); attrs.forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p); const u = {}; for (const n of names) u[n] = gl.getUniformLocation(p, n); return { p, u }; };
  function init() { const P = prog(VS, FS, ['uVP', 'uA', 'uB', 'uNA', 'uNB', 'uC', 'uK', 'uF', 'uV', 'uE'], ['aP', 'aN', 'aH']), Q = prog(VS2, FS2, ['uVP', 'uS', 'uY', 'uD'], ['aQ']);
    const M = meshes().map(([v, i]) => { const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(i), gl.STATIC_DRAW); return { vb, ib, n: i.length }; });
    const qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); G = { P, Q, M, qb };
    if (MESH) { const Bp = prog(VS3, FS3, ['uVP', 'uK', 'uF', 'uV', 'uG'], ['aP', 'aN', 'aM', 'aK']), mk = (target, data, use) => { const b = gl.createBuffer(); gl.bindBuffer(target, b); gl.bufferData(target, data, use); return b; };
      G.B = { p: Bp, dyn: mk(gl.ARRAY_BUFFER, MESH.O, gl.DYNAMIC_DRAW), heat: mk(gl.ARRAY_BUFFER, MESH.H, gl.DYNAMIC_DRAW), fix: mk(gl.ARRAY_BUFFER, MESH.MI, gl.STATIC_DRAW), ib: mk(gl.ELEMENT_ARRAY_BUFFER, MESH.I, gl.STATIC_DRAW) }; MESH.hk = null; } }
  init();
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); G = null; });
  cv.addEventListener('webglcontextrestored', () => { if (dead) return; init(); if (last) draw(last[0], last[1], last[2]); });
  function resize() { const d = Math.min(2, window.devicePixelRatio || 1), w = Math.max(2, Math.round((cv.clientWidth || cv.width) * d)), h = Math.max(2, Math.round((cv.clientHeight || cv.height) * d)); if (cv.width !== w) cv.width = w; if (cv.height !== h) cv.height = h; sized = true; }
  /* the camera: it circles the middle of the side-view frame. Seen from the side the frame is exactly the one rig.js uses;
     from elsewhere it closes in on what the movement needs, never more than 1.6 times nearer, so nothing is cut off. */
  /* TIGHT: the body fills the canvas from every side (the app's stages); otherwise the side view keeps the frame of the drawing */
  let TIGHT = false; const tight = on => { TIGHT = !!on; };
  function camera(I, asp) { const cy = Math.cos(rad(pitch)), pos = [Math.sin(rad(yaw)) * cy, Math.sin(rad(pitch)), Math.cos(rad(yaw)) * cy], fw = mul(pos, -1), rt = unit(cross(fw, UP), [1, 0, 0]), up = cross(rt, fw);
    const h0 = Math.max(I.view[3] / 2, I.view[2] / 2 / asp), fov = rad(15), f = 1 / Math.tan(fov / 2); let need = 0;
    /* what is nearer the camera looks larger, so each corner of the room the movement takes asks for a little more */
    const lo = TIGHT ? I.tlo : I.lo, hi = TIGHT ? I.thi : I.hi, piv = TIGHT ? [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2] : I.pivot;
    for (let i = 0; i < 8; i++) { const c = sub([i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]], piv); need = Math.max(need, Math.max(Math.abs(dot(c, up)), Math.abs(dot(c, rt)) / asp) + dot(c, pos) / f); }
    const dy = ((yaw - VIEWS.side[0]) % 360 + 540) % 360 - 180, far = smooth(Math.hypot(dy, pitch - VIEWS.side[1]) / 32), fit = Math.max(need * 1.05, h0 / 1.6), hh = TIGHT ? need * 1.02 : Math.max(h0 + (fit - h0) * far, need * 1.03);
    const D = hh * f, eye = add(piv, pos, D), near = Math.max(10, D - 420), fr = D + 420;
    const V = [rt[0], up[0], -fw[0], 0, rt[1], up[1], -fw[1], 0, rt[2], up[2], -fw[2], 0, -dot(rt, eye), -dot(up, eye), dot(fw, eye), 1];
    const Pm = [f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (fr + near) / (near - fr), -1, 0, 0, 2 * fr * near / (near - fr), 0], VP = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) VP[c * 4 + r] = Pm[r] * V[c * 4] + Pm[4 + r] * V[c * 4 + 1] + Pm[8 + r] * V[c * 4 + 2] + Pm[12 + r] * V[c * 4 + 3];
    return { VP, key: unit(add(add(mul(rt, -.5), up, .78), pos, .6)), fill: unit(add(add(mul(rt, .75), up, .05), pos, .45)), eye: pos }; }
  function draw(id, time, o = {}) { const mv = MOVES[id]; if (!mv || dead) return; last = [id, time, o]; if (!G || gl.isContextLost()) return; if (!sized) resize();
    const v = o.variant || null, I = info(id, v), a = R.at(mv, time, v), J = R.solve(a.pose), want = a.seg.ph === 'up' || a.seg.ph === 'hold' ? 1 : .3; glow = glow == null || o.still ? want : glow + (want - glow) * .18;
    NP = 0; SHADE.length = 0; SHADE_Y = .08; const S = lift(id, J, I.ref); body(S); if (GEAR3[id]) GEAR3[id](S, J, a);
    const W = cv.width, Hh = cv.height, cam = camera(I, W / Hh);
    gl.viewport(0, 0, W, Hh); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
    /* the body first */
    if (G.B) { const Bd = G.B, bu = Bd.p.u; gl.useProgram(Bd.p.p); gl.uniformMatrix4fv(bu.uVP, false, cam.VP); gl.uniform3fv(bu.uK, cam.key); gl.uniform3fv(bu.uF, cam.fill); gl.uniform3fv(bu.uV, cam.eye); gl.uniform1f(bu.uG, glow);
      for (let i = 0; i < 4; i++) gl.enableVertexAttribArray(i);
      gl.bindBuffer(gl.ARRAY_BUFFER, Bd.dyn); gl.bufferSubData(gl.ARRAY_BUFFER, 0, skin(S)); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
      gl.bindBuffer(gl.ARRAY_BUFFER, Bd.heat); if (heat(mv, o.muscles !== false) || MESH.hk !== Bd.hk) { gl.bufferSubData(gl.ARRAY_BUFFER, 0, MESH.H); Bd.hk = MESH.hk; } gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 8, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, Bd.fix); gl.vertexAttribPointer(3, 2, gl.UNSIGNED_BYTE, true, 2, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, Bd.ib); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.drawElements(gl.TRIANGLES, MESH.I.length, gl.UNSIGNED_SHORT, 0); gl.disable(gl.CULL_FACE); gl.disableVertexAttribArray(3); }
    const { P, Q, M } = G, u = P.u; gl.useProgram(P.p); gl.uniformMatrix4fv(u.uVP, false, cam.VP); gl.uniform3fv(u.uK, cam.key); gl.uniform3fv(u.uF, cam.fill); gl.uniform3fv(u.uV, cam.eye);
    gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.enableVertexAttribArray(2);
    for (let mi = 0; mi < 3; mi++) { const me = M[mi]; gl.bindBuffer(gl.ARRAY_BUFFER, me.vb); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 12); gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 28, 24); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, me.ib);
      for (let k = 0; k < NP; k++) { const s = POOL[k]; if (s.m !== mi) continue; gl.uniformMatrix4fv(u.uA, false, s.A); gl.uniformMatrix4fv(u.uB, false, s.B); gl.uniformMatrix3fv(u.uNA, false, s.NA); gl.uniformMatrix3fv(u.uNB, false, s.NB); gl.uniform3fv(u.uC, s.c); gl.uniform1f(u.uE, s.e); gl.drawElements(gl.TRIANGLES, me.n, gl.UNSIGNED_SHORT, 0); } }
    /* the shadows, laid on the floor after everything else */
    gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2); gl.useProgram(Q.p); gl.uniformMatrix4fv(Q.u.uVP, false, cam.VP); gl.bindBuffer(gl.ARRAY_BUFFER, G.qb); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.uniform1f(Q.u.uY, SHADE_Y);
    for (let k = 0; k < SHADE.length; k += 5) { gl.uniform4f(Q.u.uS, SHADE[k], SHADE[k + 1], SHADE[k + 2] * 1.5, SHADE[k + 3] * 1.5); gl.uniform1f(Q.u.uD, SHADE[k + 4] * .55); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    gl.depthMask(true); gl.disable(gl.BLEND);
    draw.tris = MESH ? MESH.I.length / 3 : 0; for (let k = 0; k < NP; k++) draw.tris += M[POOL[k].m].n / 3; draw.shapes = NP; }
  return { draw, tight, setView(y, p) { yaw = +y || 0; pitch = clamp(+p || 0, -20, 85); }, getView: () => [yaw, pitch], resize, free() { dead = true; G = null; const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }, stats: () => ({ tris: draw.tris || 0, shapes: draw.shapes || 0 }) };
}
/* the joints in space at one moment, for anything that wants to measure or label them */
const pose3 = (id, time, variant) => { const mv = MOVES[id], v = variant || null, a = R.at(mv, time, v); return lift(id, R.solve(a.pose), info(id, v).ref); };
/* the body's surface at one moment: for checks and pictures made without a browser */
const surface = (id, time, variant) => { if (!MESH) return null; const O = skin(pose3(id, time, variant)); heat(MOVES[id], true); return { O, I: MESH.I, N: MESH.N, H: MESH.H, K: MESH.MI, BONE }; };
return { ok, mount, VIEWS, viewOf, pose3, LAT, surface, MESH: MESH ? { N: MESH.N, tris: MESH.I.length / 3, BI: MESH.BI, BW: MESH.BW, PA: MESH.PA, P: MESH.P } : null };
})();
if (typeof module !== 'undefined') module.exports = { BODY3D };
