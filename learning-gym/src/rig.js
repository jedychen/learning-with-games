/* Show Up: the figure. A body seen from the side, built from real proportions (parts of standing height, after Drillis and Contini
   as given in Winter, Biomechanics and Motor Control of Human Movement): shoulder at 0.82, hip at 0.53, knee at 0.285, ankle at 0.039,
   upper arm 0.186, forearm 0.146. A pose is a short list of angles; the rig works out where every joint is, keeps planted hands and
   feet planted, and draws the body with the working muscles lit. No screen code: it returns SVG text, so it also runs in node.

   Angles are in degrees and say where a part points: 0 is up, 90 is forward (the figure faces right), 180 is down.
     thigh  hip to knee      shin  knee to ankle     foot  ankle to toes (90 is flat on the floor)
     pelvis hip to waist     chest waist to shoulder neck  shoulder to head
     uarm   shoulder to elbow                        farm  elbow to wrist
   A name ending in B is the far side of the body (thighB, uarmB ...); left out, it copies the near side.
   pin and at say which joint is held where: { pin: 'ankle', at: [160, 194] }.
   hand, handB, ank, ankB hold a wrist or an ankle at a point; the elbow or knee is then worked out (eb, kb choose the side it bends to). */
const RIG = (() => {
'use strict';
const H = 150, FLOOR = 200;
const S = { thigh: .245, shin: .246, ankH: .039, heel: .046, toe: .118, pelvis: .115, chest: .175, neck: .112, uarm: .186, farm: .146, hand: .05 };
const LEN = Object.fromEntries(Object.entries(S).map(([k, v]) => [k, v * H]));
const rad = a => a * Math.PI / 180, dir = a => [Math.sin(rad(a)), -Math.cos(rad(a))];
const add = (p, v, k = 1) => [p[0] + v[0] * k, p[1] + v[1] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const len = v => Math.hypot(v[0], v[1]), unit = v => { const l = len(v) || 1; return [v[0] / l, v[1] / l]; };
const angOf = v => Math.atan2(v[0], -v[1]) * 180 / Math.PI;
const f1 = x => (Math.round(x * 10) / 10).toString(), pt = p => f1(p[0]) + ' ' + f1(p[1]);
const STAND = { thigh: 180, shin: 180, foot: 90, pelvis: 0, chest: 0, neck: 4, uarm: 180, farm: 172, pin: 'ankle', at: [160, FLOOR - LEN.ankH] };
const SIDES = ['thigh', 'shin', 'foot', 'uarm', 'farm'];
const full = pose => { const p = { ...STAND, ...pose }; for (const k of SIDES) if (p[k + 'B'] == null) p[k + 'B'] = p[k]; if (p.head == null) p.head = p.neck; return p; };

/* two bones from A reaching to T: returns the angle of each bone. bend picks which side the middle joint goes to. */
function ik(A, T, l1, l2, bend) {
  const v = sub(T, A), d = Math.min(l1 + l2 - .01, Math.max(Math.abs(l1 - l2) + .01, len(v))), a = Math.atan2(v[1], v[0]);
  const c = Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))), a1 = a + bend * Math.acos(c);
  const mid = [A[0] + l1 * Math.cos(a1), A[1] + l1 * Math.sin(a1)], end = add(A, unit(v), d);
  return { mid, end, a1: angOf(sub(mid, A)), a2: angOf(sub(end, mid)) };
}

/* every joint of a pose, as points on the stage */
function solve(pose) {
  const p = full(pose), J = { hip: [0, 0] };
  const foot = s => { const a = J['ank' + s], f = dir(p['foot' + s]), dn = dir(p['foot' + s] + 90); J['toe' + s] = add(add(a, f, LEN.toe), dn, LEN.ankH); J['heel' + s] = add(add(a, f, -LEN.heel), dn, LEN.ankH);
    /* a foot never sinks into the floor while it turns from flat to toes-down */
    for (const k of ['toe' + s, 'heel' + s]) if (J[k][1] > FLOOR && J[k][1] < FLOOR + 4 && a[1] < FLOOR) J[k] = [J[k][0], FLOOR]; };
  for (const s of ['', 'B']) { J['knee' + s] = add(J.hip, dir(p['thigh' + s]), LEN.thigh); J['ank' + s] = add(J['knee' + s], dir(p['shin' + s]), LEN.shin); foot(s); }
  J.mid = add(J.hip, dir(p.pelvis), LEN.pelvis); J.sh = add(J.mid, dir(p.chest), LEN.chest); J.head = add(J.sh, dir(p.neck), LEN.neck);
  for (const s of ['', 'B']) { J['elb' + s] = add(J.sh, dir(p['uarm' + s]), LEN.uarm); J['wri' + s] = add(J['elb' + s], dir(p['farm' + s]), LEN.farm); }
  const pinAt = J[p.pin === 'ankle' ? 'ank' : p.pin] || J.hip, t = sub(p.at, pinAt); for (const k in J) J[k] = add(J[k], t);
  for (const s of ['', 'B']) {
    const h = p['hand' + s] === undefined ? p.hand : p['hand' + s]; if (h) { const r = ik(J.sh, h, LEN.uarm, LEN.farm, p['eb' + s] ?? p.eb ?? 1); J['elb' + s] = r.mid; J['wri' + s] = r.end; p['uarm' + s] = r.a1; p['farm' + s] = r.a2;
      /* fore: a press with the elbows out to the side. The forearm keeps this direction and the upper arm, which points partly at the
         viewer, shows shorter than it is. Where the hand is too far away for that, the arm stays a plain reach of two full bones. */
      if (p.fore != null) { const E = add(h, dir(p.fore), -LEN.farm); if (len(sub(E, J.sh)) <= LEN.uarm) { J['elb' + s] = E; J['wri' + s] = h; p['uarm' + s] = angOf(sub(E, J.sh)); p['farm' + s] = p.fore; } }
      /* elb: an arm that opens out to the side (a fly, a raise to the side). Both of its bones point partly at the viewer, so both show
         shorter than they are: the elbow is given, as [forward, down] from the shoulder. The far arm takes it when it has no hand of its own. */
      const eo = p['elb' + s] !== undefined ? p['elb' + s] : p['hand' + s] === undefined ? p.elb : null;
      if (eo && eo.length) { const E = add(J.sh, eo); J['elb' + s] = E; J['wri' + s] = h; p['uarm' + s] = angOf(sub(E, J.sh)); p['farm' + s] = len(sub(h, E)) > .5 ? angOf(sub(h, E)) : p['uarm' + s]; } }
    const a = s && p.ankB === undefined && p.ank && p.pair ? p.ank : p['ank' + s]; if (a && a.length) { const r = ik(J.hip, a, LEN.thigh, LEN.shin, p['kb' + s] ?? p.kb ?? -1); J['knee' + s] = r.mid; J['ank' + s] = r.end; p['thigh' + s] = r.a1; p['shin' + s] = r.a2; foot(s); }
    /* a far hand that is left out copies the near one while the two forearms point the same way */
    const near = s && p.handA != null && Math.abs(((p.farmB - p.farm) % 360 + 540) % 360 - 180) < 25 ? p.handA : null, ha = p['handA' + s] ?? near ?? p['farm' + s]; J['hand' + s] = add(J['wri' + s], dir(ha), LEN.hand * .55); p['handA' + s] = ha;
  }
  J.p = p; return J;
}

/* the angle inside a joint, 180 when it is straight */
const between = (a, b, c) => { const u = unit(sub(a, b)), v = unit(sub(c, b)); return Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1]))) * 180 / Math.PI; };
const JOINT = { knee: J => [J.hip, J.knee, J.ank], hip: J => [J.mid, J.hip, J.knee], elbow: J => [J.sh, J.elb, J.wri], shoulder: J => [J.mid, J.sh, J.elb], ankle: J => [J.knee, J.ank, J.toe],
  kneeB: J => [J.hip, J.kneeB, J.ankB], hipB: J => [J.mid, J.hip, J.kneeB], elbowB: J => [J.sh, J.elbB, J.wriB], back: J => [J.hip, J.mid, J.sh] };
const angle = (name, J) => between(...JOINT[name](J));
/* the centre of mass, from the usual shares of body mass (Winter) */
function com(J) {
  const part = [[J.head, J.sh, .081], [J.sh, J.hip, .497], [J.hip, J.knee, .1], [J.hip, J.kneeB, .1], [J.knee, J.ank, .0465], [J.kneeB, J.ankB, .0465], [J.ank, J.toe, .0145], [J.ankB, J.toeB, .0145],
    [J.sh, J.elb, .028], [J.sh, J.elbB, .028], [J.elb, J.wri, .016], [J.elbB, J.wriB, .016], [J.wri, J.hand, .006], [J.wriB, J.handB, .006]];
  let x = 0, y = 0, m = 0; for (const [a, b, w] of part) { x += (a[0] + b[0]) / 2 * w; y += (a[1] + b[1]) / 2 * w; m += w; } return [x / m, y / m];
}

/* ---------- drawing ----------
   The outlines are measured from the game's own 3D body, standing with its arms hanging (scripts/body/flat.js), then evened out by hand,
   so the flat figure and the 3D one are the same person. A limb row is [t along the bone, front edge, back edge] in stage units. */
const SHAPE = {
  uarm: [[0, 5.2, -5.4], [.12, 5.7, -6.6], [.25, 5.1, -6.2], [.38, 4.3, -5.4], [.5, 4.6, -4.9], [.65, 4.95, -4.3], [.8, 4.7, -3.2], [.92, 4.2, -2.6], [1, 3.7, -2.3]],
  farm: [[0, 4.4, -2.7], [.12, 4.3, -3], [.25, 3.7, -3.1], [.4, 2.9, -3.1], [.56, 2.45, -2.85], [.72, 2.25, -2.45], [.88, 2.25, -2.1], [1, 2.3, -2.1]],
  thigh: [[0, 10.2, -5.6], [.1, 10.3, -5.9], [.2, 10.4, -5.4], [.3, 10.6, -4.6], [.42, 10.65, -3.9], [.55, 10.4, -3.85], [.66, 9.2, -3.8], [.76, 8, -3.8], [.86, 7, -3.9], [.95, 6.3, -4.3], [1, 6, -4.5]],
  shin: [[0, 4.3, -5.4], [.07, 3.9, -6.2], [.16, 3.7, -6.7], [.26, 3.1, -6.95], [.36, 2.75, -6.8], [.46, 2.4, -6.3], [.56, 2.2, -5.3], [.66, 2.1, -4.4], [.78, 2.2, -3.9], [.9, 2.6, -3.9], [1, 2.6, -3.9]],
  neck: [[-.12, 5, -6.8], [.1, 4.5, -5.2], [.3, 4.7, -4.4], [.55, 5.2, -4.3]],
  /* the trunk, hip (0) to shoulder (1) along the two bones of the spine */
  trunk: [[-.13, 8.8, -6.2], [-.04, 10.2, -6.9], [.05, 11.2, -6.8], [.14, 11.7, -5.7], [.22, 11.5, -4.7], [.3, 10.9, -5.3], [.38, 10.1, -6.7], [.48, 9.8, -7.8], [.58, 10, -8.5], [.68, 10.8, -9], [.78, 11, -9.4], [.86, 10.2, -9.8], [.93, 8.5, -9.3], [1, 6.3, -8.2], [1.07, 4.5, -6.4]],
  /* the head round its centre: [forward, up] */
  head: [[0, 10], [3.5, 9.6], [6.4, 7.9], [8.4, 5.1], [9.1, 2.6], [8.9, 1], [8.6, 0], [9.4, -1.5], [10.9, -2.9], [9.7, -4.1], [9.9, -5.1], [9.5, -5.9], [9.7, -6.8], [8.9, -7.8], [8.7, -9.1], [7, -9.9], [4.6, -9.9], [1.5, -8.8], [-2.5, -7.6], [-5, -5.4], [-6.4, -3], [-7.5, -1.2], [-8.2, .6], [-8.5, 3.6], [-8, 5.7], [-6.4, 7.7], [-4.6, 8.9], [-2, 9.8]],
  /* the foot from the ankle: [along the sole, height above it] */
  foot: [[-7.4, .5], [-5.6, 0], [1, 0], [6, .7], [11, .5], [14.5, 0], [18.4, .2], [19.3, 1.2], [17.6, 2.1], [14, 2.9], [10, 4.3], [7, 5.7], [4.6, 7.7], [3.3, 9.8], [-3.7, 10.2], [-5.7, 6.6], [-7.5, 3.2]],
  /* a closed hand and a flat one from the wrist: [along the hand, toward the front] */
  fist: [[-.6, -2.2], [3, -3.3], [6.2, -3.4], [7.9, -1.6], [7.7, 1.5], [5.8, 3.3], [2.6, 3.3], [-.6, 2.2]],
  palm: [[-.6, -2], [2.6, -2.4], [6.5, -1.9], [10.2, -.9], [11, 0], [10.2, .8], [6.5, 1.2], [3, 1.8], [-.6, 2]]
};
const rowAt = (T, t) => { if (t <= T[0][0]) return T[0]; for (let i = 1; i < T.length; i++) if (t <= T[i][0]) { const a = T[i - 1], b = T[i], k = (t - a[0]) / (b[0] - a[0]); return [t, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; } return T[T.length - 1]; };
/* a closed smooth line through points */
function smooth(P) { const n = P.length; let ar = 0; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; ar += a[0] * b[1] - b[0] * a[1]; } if (ar < 0) P = [...P].reverse();   // always wound the same way, so the shapes of one layer can share one path
  let d = 'M' + pt(P[0]);
  for (let i = 0; i < n; i++) { const p0 = P[(i + n - 1) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n];
    d += `C${pt([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6])} ${pt([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6])} ${pt(p2)}`; }
  return d + 'Z'; }
/* an open smooth line through points */
function curve(P) { const n = P.length; let d = 'M' + pt(P[0]);
  for (let i = 0; i < n - 1; i++) { const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(n - 1, i + 2)];
    d += `C${pt([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6])} ${pt([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6])} ${pt(p2)}`; }
  return d; }
/* a part's own frame: at(t, s) is the point t along the bone and s across it, -1 on the back edge and 1 on the front edge */
function limb(A, B, k) { const T = SHAPE[k], v = sub(B, A), L = len(v) || 1, d = [v[0] / L, v[1] / L], n = [d[1], -d[0]];
  return { A, d, n, L, T, at: (t, s) => { const r = rowAt(T, t); return add(add(A, d, t * L), n, r[2] + (r[1] - r[2]) * (s + 1) / 2); } }; }
function limbPath(A, B, k) { const F = limb(A, B, k), T = F.T, P = T.map(r => F.at(r[0], 1));
  const cap = (r, sg) => { const o = add(add(A, F.d, r[0] * F.L), F.n, (r[1] + r[2]) / 2), w = (r[1] - r[2]) / 2; return [38, 90, 142].map(a => add(add(o, F.n, Math.cos(rad(a)) * w * sg), F.d, Math.sin(rad(a)) * w * sg)); };
  P.push(...cap(T[T.length - 1], 1)); for (let i = T.length - 1; i >= 0; i--) P.push(F.at(T[i][0], -1)); P.push(...cap(T[0], -1)); return smooth(P); }
/* the trunk bends between the hips and the ribs: t is 0 at the hip and 1 at the shoulder */
const TOT = LEN.pelvis + LEN.chest, KNEE = LEN.pelvis / TOT;
function spine(J) { const dp = unit(sub(J.mid, J.hip)), dc = unit(sub(J.sh, J.mid));
  const at = t => t <= KNEE ? add(J.hip, dp, t * TOT) : add(J.mid, dc, (t - KNEE) * TOT);
  const back = t => { const k = Math.max(0, Math.min(1, (t - .2) / .4)), s = k * k * (3 - 2 * k), d = unit(mix(dp, dc, s)); return [d[1], -d[0]]; };   // the normal on the back side
  return { at, back, P: (t, s) => { const r = rowAt(SHAPE.trunk, t); return add(at(t), back(t), -(r[2] + (r[1] - r[2]) * (s + 1) / 2)); } }; }
function trunkPath(J) { const s = spine(J), T = SHAPE.trunk, P = T.map(r => s.P(r[0], 1)); for (let i = T.length - 1; i >= 0; i--) P.push(s.P(T[i][0], -1));
  P.push(s.P(-.24, -.45), s.P(-.27, .1), s.P(-.24, .6)); return smooth(P); }
function glute(J) { const p = J.p, bp = (d => [d[1], -d[0]])(dir(p.pelvis)), bt = (d => [-d[1], d[0]])(dir(p.thigh)), b = unit(add(bp, bt)); return { c: add(J.hip, b, 1.5), r: 7.3 }; }
const ring = (c, r) => `M${f1(c[0] - r)} ${f1(c[1])}a${f1(r)} ${f1(r)} 0 1 1 ${f1(r * 2)} 0a${f1(r)} ${f1(r)} 0 1 1 ${f1(-r * 2)} 0Z`;
/* with the heel up and the toes down (a push-up, the back foot of a lunge) the toes fold forward along the floor from the ball of the foot */
function footPath(a, ang) { const f = dir(ang), dn = dir(ang + 90), at = (u, h) => add(add(a, f, u), dn, LEN.ankH - h), w = ((ang % 360) + 360) % 360, k = w > 100 && w <= 190 ? Math.min(1, (w - 100) / 40) : 0;
  if (!k) return smooth(SHAPE.foot.map(([u, h]) => at(u, h)));
  const ball = at(15.2, 0), toe = dir(w - 86 * k), tn = dir(w - 86 * k + 90), bent = (u, h) => add(add(ball, toe, u - 15.2), tn, -h);
  return smooth(SHAPE.foot.map(([u, h]) => u > 15.2 ? bent(u, h) : at(u, h))); }
const headAt = J => { const c = J.head, a = J.p.head, f = dir(a + 90), up = dir(a); return (x, y) => add(add(c, f, x), up, y); };
function headPath(J) { const P = headAt(J); return smooth(SHAPE.head.map(([x, y]) => P(x, y))); }
/* the face and the ear, as fine lines */
function headLines(J) { const P = headAt(J), L = pts => curve(pts.map(([x, y]) => P(x, y)));
  return L([[-.9, 1.1], [.5, 1.9], [1.6, .7], [1.3, -1.6], [.3, -3.2], [-.5, -2.2], [-.3, -.6]]) + L([[6.2, .2], [7.4, .6], [8, .1]]) + L([[6.4, 2], [7.8, 2.4], [8.7, 1.8]]) + L([[9.5, -5.9], [8.4, -6.1], [7.7, -5.8]]) + L([[.2, -3.6], [2, -7.2], [5.2, -8.9], [7.6, -9.2]]); }
const handAt = (J, s) => { const w = J['wri' + s], d = dir(J.p['handA' + s]), n = [d[1], -d[0]]; return (x, y) => add(add(w, d, x), n, y); };
const flat = (J, s) => (J.p['grip' + s] || J.p.grip) === 'flat';
function handPath(J, s) { const P = handAt(J, s); return smooth(SHAPE[flat(J, s) ? 'palm' : 'fist'].map(([x, y]) => P(x, y))); }
/* the thumb and the fold of the fingers on a closed hand, the thumb on a flat one */
function handLines(J, s) { const P = handAt(J, s), L = pts => curve(pts.map(([x, y]) => P(x, y)));
  return flat(J, s) ? L([[1.6, 1.7], [4, .5], [6.6, .9]]) : L([[1.2, 2.6], [3.6, 1.2], [5.6, 1.6]]) + L([[5.4, -3.1], [6.3, -.6], [5.3, 1.6]]); }

/* which shapes light up for each muscle. A patch is drawn in a part's own frame: [t along it, s across it], so it keeps its place
   on the body however the part is turned. A shape is [layer, path]: layer is the part of the body it is painted over. */
const MUSCLES = ['chest', 'delts', 'biceps', 'triceps', 'forearms', 'abs', 'obliques', 'lats', 'upback', 'lowback', 'glutes', 'hipflex', 'quads', 'hams', 'calves'];
const PATCH = {
  quads: ['thigh', [[.1, .9], [.3, .93], [.55, .93], [.8, .9], [.96, .78], [.97, .25], [.78, -.02], [.5, -.08], [.25, .02], [.1, .3]]],
  hipflex: ['thigh', [[-.04, .9], [.14, .93], [.36, .9], [.3, .42], [.1, .3], [-.04, .45]]],
  hams: ['thigh', [[.2, -.88], [.45, -.9], [.7, -.9], [.93, -.82], [.95, -.4], [.75, -.22], [.48, -.24], [.24, -.36]]],
  calves: ['shin', [[.03, -.86], [.18, -.92], [.36, -.92], [.55, -.88], [.72, -.72], [.66, -.34], [.42, -.12], [.2, -.1], [.05, -.3]]],
  biceps: ['uarm', [[.32, .86], [.5, .9], [.7, .9], [.9, .84], [.95, .4], [.76, .06], [.52, .02], [.35, .28]]],
  triceps: ['uarm', [[.16, -.86], [.4, -.9], [.64, -.9], [.9, -.82], [.93, -.34], [.72, -.1], [.46, -.1], [.22, -.34]]],
  delts: ['uarm', [[-.13, .5], [0, .88], [.18, .9], [.34, .68], [.43, .02], [.34, -.66], [.18, -.9], [0, -.88], [-.13, -.5], [-.19, 0]]],
  forearms: ['farm', [[.03, .84], [.3, .86], [.6, .8], [.8, .62], [.8, -.62], [.56, -.82], [.3, -.86], [.04, -.84]]],
  chest: ['trunk', [[.6, .88], [.7, .92], [.82, .92], [.92, .86], [.96, .5], [.88, .28], [.74, .22], [.62, .42]]],
  abs: ['trunk', [[.03, .9], [.2, .92], [.4, .92], [.56, .9], [.57, .5], [.4, .42], [.2, .45], [.04, .5]]],
  obliques: ['trunk', [[.08, .4], [.3, .34], [.52, .4], [.53, -.28], [.3, -.24], [.09, -.3]]],
  lowback: ['trunk', [[.07, -.9], [.26, -.88], [.49, -.9], [.5, -.48], [.3, -.36], [.08, -.46]]],
  lats: ['trunk', [[.4, -.84], [.6, -.88], [.83, -.84], [.85, -.2], [.72, .1], [.52, -.08], [.41, -.44]]],
  upback: ['trunk', [[.72, -.9], [.88, -.92], [1, -.84], [1.03, -.36], [.9, -.26], [.75, -.44]]]
};
const PARTS = { thigh: [(J, x) => [J.hip, J['knee' + x]], 'near', 'far'], shin: [(J, x) => [J['knee' + x], J['ank' + x]], 'near', 'far'], uarm: [(J, x) => [J.sh, J['elb' + x]], 'arm', 'farArm'], farm: [(J, x) => [J['elb' + x], J['wri' + x]], 'arm', 'farArm'] };
function muscleShapes(J, m) { const out = [], g = glute(J), def = PATCH[m];
  /* the seat: from the back of the pelvis round the buttock to the top of the back of the thigh, as one shape */
  if (m === 'glutes') { const s = spine(J), H = limb(J.hip, J.knee, 'thigh'), b = unit(sub(g.c, J.hip));
    out.push(['trunk', smooth([s.P(.15, -.86), add(g.c, b, g.r * .86), H.at(.25, -.9), H.at(.27, -.45), H.at(.13, -.08), s.P(.03, .1), s.P(.15, -.22)])]); return out; }
  if (!def) return out;
  if (def[0] === 'trunk') { const s = spine(J); out.push(['trunk', smooth(def[1].map(([t, x]) => s.P(t, x)))]); return out; }
  const [ends, near, far] = PARTS[def[0]];
  for (const [x, layer] of [['', near], ['B', far]]) { const F = limb(...ends(J, x), def[0]); out.push([layer, smooth(def[1].map(([t, s]) => F.at(t, s)))]); }
  return out; }
/* the fine lines that give the body its form: where one muscle meets the next, the knee, the ankle, the shoulder blade */
function bodyLines(J, x = '') { const T = limb(J.hip, J['knee' + x], 'thigh'), S = limb(J['knee' + x], J['ank' + x], 'shin'), L = (F, pts) => curve(pts.map(([t, s]) => F.at(t, s)));
  return L(T, [[.34, -.1], [.6, -.2], [.88, -.24]]) + L(T, [[.9, .96], [.97, .5], [1.04, .8]]) + L(S, [[.06, -.42], [.3, -.22], [.56, -.42], [.76, -.74]]) + L(S, [[.94, -.3], [.99, .1], [.95, .45]]); }
function armLines(J, x = '') { const U = limb(J.sh, J['elb' + x], 'uarm'), F = limb(J['elb' + x], J['wri' + x], 'farm'), L = (G, pts) => curve(pts.map(([t, s]) => G.at(t, s)));
  return L(U, [[.3, .9], [.43, .05], [.3, -.9]]) + L(U, [[.44, .02], [.7, -.06], [.94, -.2]]) + L(F, [[.04, .1], [.3, .16], [.62, .06]]); }
function trunkLines(J) { const s = spine(J), L = pts => curve(pts.map(([t, x]) => s.P(t, x)));
  return L([[.6, .96], [.62, .55], [.72, .26], [.84, .22]]) + L([[.06, .5], [.3, .42], [.58, .5]]) + L([[.84, -.2], [.6, .04], [.42, -.42]]) + L([[.93, -.82], [.8, -.5], [.9, -.26]]) + L([[.2, -.98], [.3, -.6], [.46, -.5]]); }
/* shorts: the lower trunk, the seat and the top of a thigh */
function shorts(J, x = '', seat = true) { const F = limb(J.hip, J['knee' + x], 'thigh'), g = glute(J), s = spine(J);
  const leg = smooth([[-.1, 1.02], [.1, 1.04], [.3, 1.07], [.33, 0], [.3, -1.1], [.1, -1.05], [-.1, -1]].map(([t, w]) => F.at(t, w)));
  return seat ? smooth([[-.22, .6], [-.1, 1.01], [.05, 1.02], [.16, 1.02], [.17, 0], [.16, -1.03], [.05, -1.02], [-.1, -1.01], [-.22, -.5]].map(([t, w]) => s.P(t, w))) + ring(g.c, g.r) + leg : leg; }

/* One frame of the figure as SVG. o: { m1: [muscles], m2: [muscles], glow: 0..1, back: svg behind, front: svg in front, angles: [names], mark: [point, r], bal: true, shadow: false }
   The shapes of one layer share one path whose line is painted under its fill,
   so parts of one layer run into each other without a seam and the layer as a whole has an outline. */
function draw(J, o = {}) { const p = J.p, g = glute(J), lay = { near: '', far: '', arm: '', farArm: '', trunk: '' };
  const glow = o.glow == null ? 1 : o.glow, op1 = f1(.72 + .28 * glow), op2 = f1(.5 + .3 * glow);
  for (const [cls, list, op] of [['rg-m2', o.m2 || [], op2], ['rg-m1', o.m1 || [], op1]]) for (const m of list) for (const [layer, d] of muscleShapes(J, m)) lay[layer] += `<path class="${cls}" opacity="${layer === 'far' || layer === 'farArm' ? f1(op * .6) : op}" d="${d}"/>`;
  const leg = s => limbPath(J.hip, J['knee' + s], 'thigh') + limbPath(J['knee' + s], J['ank' + s], 'shin') + footPath(J['ank' + s], p['foot' + s]);
  const arm = s => limbPath(J.sh, J['elb' + s], 'uarm') + limbPath(J['elb' + s], J['wri' + s], 'farm') + handPath(J, s);
  const layer = (cls, shapes, over) => `<g class="${cls}"><path class="rg-skin" d="${shapes}"/>${over}</g>`;
  const xs = ['toe', 'heel', 'toeB', 'heelB', 'hip', 'sh', 'wri'].map(k => J[k][0]), x0 = Math.min(...xs), x1 = Math.max(...xs);
  let out = o.shadow === false ? '' : `<ellipse class="rg-shadow" cx="${f1((x0 + x1) / 2)}" cy="${FLOOR + 2.5}" rx="${f1(Math.max(22, (x1 - x0) / 2 * .92))}" ry="3.6"/>`;
  out += o.back || '';
  /* the shorts are painted under the working muscles and once more, thinly, over them: a muscle under the cloth still shows */
  const sh = (x, seat) => { const d = shorts(J, x, seat); return [`<path class="rg-shorts" d="${d}"/>`, `<path class="rg-shorts rg-veil" d="${d}"/>`]; }, sF = sh('B', false), sN = sh('', true);
  out += layer('rg-far', arm('B'), lay.farArm) + layer('rg-far', leg('B'), sF[0] + lay.far + sF[1]) + (o.mid || '');
  out += layer('rg-body', limbPath(J.sh, J.head, 'neck') + headPath(J) + ring(g.c, g.r) + trunkPath(J) + leg(''),
    `${sN[0]}${lay.trunk}${lay.near}${sN[1]}<path class="rg-line" d="${trunkLines(J)}${bodyLines(J)}${headLines(J)}"/>`);
  out += layer('rg-arm', arm(''), `${lay.arm}<path class="rg-line" d="${armLines(J)}${handLines(J, '')}"/>`) + (o.front || '');
  if (o.bal) { const c = com(J); out += `<path class="rg-bal" d="M${f1(c[0])} ${f1(c[1])}V${FLOOR}"/><circle class="rg-com" cx="${f1(c[0])}" cy="${f1(c[1])}" r="3.2"/>`; }
  for (const name of o.angles || []) { const [a, b, c] = JOINT[name](J), u = unit(sub(a, b)), v = unit(sub(c, b)), deg = Math.round(between(a, b, c)), r = 15, A = add(b, u, r), C = add(b, v, r), cross = u[0] * v[1] - u[1] * v[0];
    const m = unit(add(u, v)), lab = add(b, len(add(u, v)) < .05 ? [u[1], -u[0]] : m, r + 13);
    out += `<g class="rg-ang"><path d="M${pt(A)}A${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${pt(C)}"/><circle cx="${f1(b[0])}" cy="${f1(b[1])}" r="2.4"/><rect x="${f1(lab[0] - 13)}" y="${f1(lab[1] - 7.5)}" width="26" height="15" rx="7.5"/><text x="${f1(lab[0])}" y="${f1(lab[1] + 3.6)}">${deg}°</text></g>`; }
  if (o.mark) out += `<circle class="rg-mark" cx="${f1(o.mark[0][0])}" cy="${f1(o.mark[0][1])}" r="${o.mark[1] || 14}"/>`;
  return out; }

/* ---------- equipment, drawn the same way everywhere ---------- */
const PROP = {
  floor: (x0 = 6, x1 = 314) => `<path class="rg-floor" d="M${x0} ${FLOOR}H${x1}"/>`,
  mat: (x0, x1) => `<rect class="rg-mat" x="${x0}" y="${FLOOR - 3}" width="${x1 - x0}" height="3.6" rx="1.8"/>`,
  /* a dumbbell seen end on (a round plate), from the side (a bar with a plate at each end, turned to ang), or held upright */
  db: (c, kind = 'end', ang = 90, k = 1) => { const r = 7.4 * k; if (kind === 'end') return `<g class="rg-prop"><circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r)}"/><circle class="rg-prop2" cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r * .36)}"/></g>`;
    return `<g class="rg-prop" transform="rotate(${f1(ang - 90)} ${pt(c)})"><rect class="rg-prop2" x="${f1(c[0] - 8 * k)}" y="${f1(c[1] - 1.8)}" width="${f1(16 * k)}" height="3.6" rx="1.2"/><rect x="${f1(c[0] - 14.5 * k)}" y="${f1(c[1] - r)}" width="${f1(8.5 * k)}" height="${f1(r * 2)}" rx="2.6"/><rect x="${f1(c[0] + 6 * k)}" y="${f1(c[1] - r)}" width="${f1(8.5 * k)}" height="${f1(r * 2)}" rx="2.6"/></g>`; },
  /* a barbell seen end on: its plate, the sleeve and the bar's own end */
  bb: (c, r = 11) => `<g class="rg-prop"><circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r)}"/><circle class="rg-prop3" cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r * .62)}"/><circle class="rg-prop2" cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r * .24)}"/></g>`,
  /* the uprights of a rack with their hooks, behind the lifter */
  rack: (x, top, y = FLOOR) => `<path class="rg-gearline" d="M${x} ${y}V${top}M${x - 7} ${y}h14M${x} ${top + 5}h6v-4"/>`,
  bench: (x, w, h = 30, y = FLOOR) => `<g class="rg-gear"><path class="rg-gearline" d="M${x + 9} ${y}V${y - h + 6}M${x + w - 9} ${y}V${y - h + 6}M${x + 3} ${y}h12M${x + w - 15} ${y}h12"/><rect x="${x}" y="${y - h}" width="${w}" height="8" rx="3.4"/></g>`,
  box: (x, w, h, y = FLOOR) => `<rect class="rg-box" x="${x}" y="${y - h}" width="${w}" height="${h}" rx="3"/>`,
  pad: (x, y, w, h, rot = 0) => `<rect class="rg-padd" x="${f1(x - w / 2)}" y="${f1(y - h / 2)}" width="${w}" height="${h}" rx="${f1(Math.min(w, h) / 2.4)}" transform="rotate(${rot} ${f1(x)} ${f1(y)})"/>`,
  line: (pts, cls = 'rg-gearline') => `<path class="${cls}" d="M${pts.map(pt).join('L')}"/>`,
  band: (a, b) => { const l = len(sub(b, a)); return `<path class="rg-band" style="stroke-width:${f1(Math.max(1.6, 4.4 - l / 40))}" d="M${pt(a)}L${pt(b)}"/>`; },
  stack: (x, y, lift = 0) => `<g class="rg-gear"><rect class="rg-rail" x="${x}" y="${y - 74}" width="22" height="78" rx="3"/>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${x + 2.5}" y="${f1(y - 8 - i * 7.4 - (i > 2 ? lift : 0))}" width="17" height="6" rx="1.4"/>`).join('')}</g>`,
  wheel: (c, r = 4) => `<circle class="rg-wheel" cx="${f1(c[0])}" cy="${f1(c[1])}" r="${r}"/>`
};

/* ---------- time: a movement is a loop of phases, each going to one of its key poses ---------- */
const ease = { io: k => .5 - Math.cos(Math.PI * k) / 2, lin: k => k, out: k => Math.sin(Math.PI * k / 2), in: k => 1 - Math.cos(Math.PI * k / 2) };
const val = (p, key) => p[key] != null ? p[key] : key.endsWith('B') && SIDES.includes(key.slice(0, -1)) ? val(p, key.slice(0, -1)) : key === 'head' ? val(p, 'neck') : STAND[key];
const lerpPose = (a, b, k) => { const o = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = val(a, key), y = val(b, key); o[key] = typeof y === 'number' && typeof x === 'number' ? x + (y - x) * k : Array.isArray(y) && Array.isArray(x) ? mix(x, y, k) : b.keep ? (k > 0 || x == null ? y : x) : a.keep ? (k < 1 && x != null ? x : y) : k < .5 && x != null ? x : y; } return o; };
/* poses: { name: {...} } on top of base. tl: [{ to, d, e, via, arc }]. variant: poses that replace the right ones (a mistake).
   via: a key pose passed half way. arc: { key: how much } added on the way and gone again at both ends, for what rises and falls in
   passing (hips that lift to let a knee through): a number for an angle, [x, y] for a planted point. */
function keyPose(mv, name, variant) { return { ...(mv.base || {}), ...(mv.poses[name] || {}), ...(variant && variant.base || {}), ...(variant && variant.poses && variant.poses[name] || {}) }; }
const duration = mv => mv.tl.reduce((a, s) => a + s.d, 0);
function at(mv, time, variant) { const dur = duration(mv); let t = ((time % dur) + dur) % dur, i = 0; while (i < mv.tl.length - 1 && t >= mv.tl[i].d) { t -= mv.tl[i].d; i++; }
  const seg = mv.tl[i], prev = mv.tl[(i + mv.tl.length - 1) % mv.tl.length], k = seg.d ? t / seg.d : 1, e = (ease[seg.e] || ease.io)(k);
  let pose = lerpPose(keyPose(mv, prev.to, variant), keyPose(mv, seg.to, variant), e);
  if (seg.via) { const m = keyPose(mv, seg.via, variant), A = keyPose(mv, prev.to, variant), B = keyPose(mv, seg.to, variant); pose = e < .5 ? lerpPose(A, m, ease.io(e * 2)) : lerpPose(m, B, ease.io(e * 2 - 1)); }
  if (seg.arc) { const s = Math.sin(Math.PI * e); for (const key in seg.arc) { const d = seg.arc[key], x = val(pose, key); if (Array.isArray(d)) { if (Array.isArray(x)) pose[key] = [x[0] + d[0] * s, x[1] + d[1] * s]; } else if (typeof x === 'number') pose[key] = x + d * s; } }
  return { pose, i, k, seg, u: (time % dur + dur) % dur / dur }; }
/* where a joint travels over the whole loop, for the dotted path */
function trace(mv, joint, n = 48, variant) { const dur = duration(mv), P = []; for (let i = 0; i <= n; i++) P.push(solve(at(mv, dur * i / n - 1e-6 * (i === n), variant).pose)[joint]); return P; }
function tracePath(P) { let d = '', a = null; for (const p of P) { if (!a || len(sub(p, a)) > .6) { d += (d ? 'L' : 'M') + pt(p); a = p; } } return d; }

return { H, FLOOR, LEN, STAND, MUSCLES, solve, draw, angle, com, ik, at, duration, trace, tracePath, keyPose, PROP, dir, add, sub, mix, unit, len, f1, pt, JOINT };
})();
if (typeof module !== 'undefined') module.exports = RIG;
