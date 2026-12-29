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
    const h = p['hand' + s] === undefined ? p.hand : p['hand' + s]; if (h) { const r = ik(J.sh, h, LEN.uarm, LEN.farm, p['eb' + s] ?? p.eb ?? 1); J['elb' + s] = r.mid; J['wri' + s] = r.end; p['uarm' + s] = r.a1; p['farm' + s] = r.a2; }
    const a = s && p.ankB === undefined && p.ank && p.pair ? p.ank : p['ank' + s]; if (a && a.length) { const r = ik(J.hip, a, LEN.thigh, LEN.shin, p['kb' + s] ?? p.kb ?? -1); J['knee' + s] = r.mid; J['ank' + s] = r.end; p['thigh' + s] = r.a1; p['shin' + s] = r.a2; foot(s); }
    const ha = p['handA' + s] ?? p['farm' + s]; J['hand' + s] = add(J['wri' + s], dir(ha), LEN.hand * .55); p['handA' + s] = ha;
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

/* ---------- drawing ---------- */
const R = k => k * H;
/* a limb with a belly on its front and on its back: thicker where the muscle is */
const LIMB = { thigh: [R(.058), R(.037), R(.011), R(.012), .38, .42], shin: [R(.035), R(.021), R(.002), R(.017), .3, .3], uarm: [R(.034), R(.025), R(.009), R(.009), .45, .45], farm: [R(.025), R(.016), R(.006), R(.005), .25, .25], neck: [R(.03), R(.027), 0, 0, .5, .5] };
function edge(A, B, rA, rB, b, tf, side) { const d = unit(sub(B, A)), n = [d[1] * side, -d[0] * side]; return { P0: add(A, n, rA), P1: add(B, n, rB), Pc: add(mix(A, B, tf), n, rA + (rB - rA) * tf + 2 * b), n }; }
function limbPath(A, B, k) { const [rA, rB, bf, bb, tf, tb] = LIMB[k], F = edge(A, B, rA, rB, bf, tf, 1), K = edge(A, B, rA, rB, bb, tb, -1);
  return `M${pt(F.P0)}Q${pt(F.Pc)} ${pt(F.P1)}A${f1(rB)} ${f1(rB)} 0 0 1 ${pt(K.P1)}Q${pt(K.Pc)} ${pt(K.P0)}A${f1(rA)} ${f1(rA)} 0 0 1 ${pt(F.P0)}Z`; }
/* the belly of one muscle: a lens along the front (side 1) or back (side -1) of a limb, from t0 to t1 of its length */
function lens(A, B, k, side, t0, t1) { const [rA, rB, bf, bb, tf, tb] = LIMB[k], E = edge(A, B, rA, rB, side > 0 ? bf : bb, side > 0 ? tf : tb, side), inset = -.9;
  const q = t => [0, 1].map(i => (1 - t) * (1 - t) * E.P0[i] + 2 * (1 - t) * t * E.Pc[i] + t * t * E.P1[i]);
  const a = add(q(t0), E.n, inset), b = add(q(t1), E.n, inset), c = add([0, 1].map(i => (1 - t0) * (1 - t1) * E.P0[i] + ((1 - t0) * t1 + t0 * (1 - t1)) * E.Pc[i] + t0 * t1 * E.P1[i]), E.n, inset);
  const inner = add(mix(A, B, (t0 + t1) / 2), E.n, -(rA + rB) * .1);
  return `M${pt(a)}Q${pt(c)} ${pt(b)}Q${pt(inner)} ${pt(a)}Z`; }
/* a closed smooth line through points */
function smooth(P) { const n = P.length; let d = 'M' + pt(P[0]);
  for (let i = 0; i < n; i++) { const p0 = P[(i + n - 1) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n];
    d += `C${pt([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6])} ${pt([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6])} ${pt(p2)}`; }
  return d + 'Z'; }
/* the trunk: how far the front and the back sit from the line of the spine, at each height (0 hip, 1 shoulder) */
const FRONT = [[-.07, .046], [.1, .064], [.36, .062], [.6, .074], [.82, .083], [.97, .058], [1.05, .03]];
const BACK = [[1.05, .03], [.95, .06], [.78, .073], [.52, .06], [.28, .05], [.08, .062], [-.07, .05]];
const TOT = LEN.pelvis + LEN.chest, KNEE = LEN.pelvis / TOT;
function spine(J) { const dp = unit(sub(J.mid, J.hip)), dc = unit(sub(J.sh, J.mid));
  const at = t => t <= KNEE ? add(J.hip, dp, t * TOT) : add(J.mid, dc, (t - KNEE) * TOT);
  const back = t => { const k = Math.max(0, Math.min(1, (t - .2) / .4)), s = k * k * (3 - 2 * k), d = unit(mix(dp, dc, s)); return [d[1], -d[0]]; };   // the normal on the back side
  const off = (T, t) => { for (let i = 0; i < T.length - 1; i++) { const a = T[i], b = T[i + 1], lo = Math.min(a[0], b[0]), hi = Math.max(a[0], b[0]); if (t >= lo && t <= hi) return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); } return T[0][1]; };
  return { at, back, pF: (t, k = 1) => add(at(t), back(t), -R(off(FRONT, t)) * k), pB: (t, k = 1) => add(at(t), back(t), R(off(BACK, t)) * k) }; }
function trunkPath(J) { const s = spine(J); return smooth([...FRONT.map(([t]) => s.pF(t)), ...BACK.map(([t]) => s.pB(t))]); }
function strip(J, side, t0, t1, kIn, kOut = .9) { const s = spine(J), f = side > 0 ? s.pF : s.pB, n = 5, out = [], inn = [];
  for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n, e = Math.sin(Math.PI * i / n) * .12 + .88; out.push(f(t, kOut * e)); inn.unshift(f(t, kIn / e > kOut ? kOut : kIn)); }
  return smooth([...out, ...inn]); }
function glute(J) { const p = J.p, bp = (d => [d[1], -d[0]])(dir(p.pelvis)), bt = (d => [-d[1], d[0]])(dir(p.thigh)), b = unit(add(bp, bt)); return { c: add(J.hip, b, R(.026)), r: R(.06) }; }
function footPath(a, ang) { const f = dir(ang), dn = dir(ang + 90), P = (u, v) => pt(add(add(a, f, R(u)), dn, R(v)));
  return `M${P(-.046, .039)}L${P(.108, .039)}Q${P(.134, .039)} ${P(.128, .02)}L${P(.03, -.016)}L${P(-.026, -.02)}Q${P(-.058, -.012)} ${P(-.046, .039)}Z`; }
function headSvg(J) { const p = J.p, c = J.head, a = p.head, f = dir(a + 90), up = dir(a), nose = add(add(c, f, R(.056)), up, -R(.008));
  return `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(R(.058))}" ry="${f1(R(.069))}" transform="rotate(${f1(a)} ${pt(c)})"/><circle cx="${f1(nose[0])}" cy="${f1(nose[1])}" r="${f1(R(.015))}"/>`; }
function handSvg(J, s) { const c = J['hand' + s], a = J.p['handA' + s], g = J.p['grip' + s] || J.p.grip;
  return g === 'flat' ? `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(R(.017))}" ry="${f1(R(.036))}" transform="rotate(${f1(a)} ${pt(c)})"/>` : `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(R(.026))}"/>`; }

/* which shapes light up for each muscle. A shape is [layer, path]: layer is the body part it is painted over. */
const MUSCLES = ['chest', 'delts', 'biceps', 'triceps', 'forearms', 'abs', 'obliques', 'lats', 'upback', 'lowback', 'glutes', 'hipflex', 'quads', 'hams', 'calves'];
function muscleShapes(J, m) { const out = [], g = glute(J), s = spine(J);
  const both = (fn) => { out.push(['near', fn('')]); out.push(['far', fn('B')]); };
  if (m === 'quads') both(x => lens(J.hip, J['knee' + x], 'thigh', 1, .1, .97));
  if (m === 'hipflex') both(x => lens(J.hip, J['knee' + x], 'thigh', 1, 0, .4));
  if (m === 'hams') both(x => lens(J.hip, J['knee' + x], 'thigh', -1, .22, .97));
  if (m === 'calves') both(x => lens(J['knee' + x], J['ank' + x], 'shin', -1, .03, .72));
  if (m === 'biceps') { out.push(['arm', lens(J.sh, J.elb, 'uarm', 1, .2, .97)]); out.push(['farArm', lens(J.sh, J.elbB, 'uarm', 1, .2, .97)]); }
  if (m === 'triceps') { out.push(['arm', lens(J.sh, J.elb, 'uarm', -1, .12, .95)]); out.push(['farArm', lens(J.sh, J.elbB, 'uarm', -1, .12, .95)]); }
  if (m === 'forearms') { out.push(['arm', lens(J.elb, J.wri, 'farm', 1, .02, .8)]); out.push(['arm', lens(J.elb, J.wri, 'farm', -1, .02, .8)]); }
  if (m === 'delts') { const r = R(.041), c = J.sh, d = unit(sub(J.elb, J.sh)), n = [d[1], -d[0]], P = (u, v) => pt(add(add(c, d, u), n, v)); out.push(['arm', `M${P(-r * .82, -r * .55)}Q${P(-r * 1.05, r * .1)} ${P(-r * .5, r * .86)}Q${P(r * .5, r * .95)} ${P(r * 1.5, r * .3)}Q${P(r * 1.25, -r * .7)} ${P(r * .2, -r * .86)}Q${P(-r * .5, -r * .9)} ${P(-r * .82, -r * .55)}Z`]); }
  if (m === 'chest') out.push(['trunk', strip(J, 1, .58, .98, .34)]);
  if (m === 'abs') out.push(['trunk', strip(J, 1, .0, .57, .4)]);
  if (m === 'lowback') out.push(['trunk', strip(J, -1, .06, .5, .34)]);
  if (m === 'lats') out.push(['trunk', strip(J, -1, .36, .84, .12, .86)]);
  if (m === 'upback') out.push(['trunk', strip(J, -1, .7, 1, .3)]);
  if (m === 'obliques') { const P = []; for (const t of [.06, .2, .34, .48]) P.push(s.pF(t, .3)); for (const t of [.48, .34, .2, .06]) P.push(s.pB(t, .22)); out.push(['trunk', smooth(P)]); }
  if (m === 'glutes') out.push(['trunk', `M${f1(g.c[0] - g.r * .86)} ${f1(g.c[1])}a${f1(g.r * .86)} ${f1(g.r * .86)} 0 1 0 ${f1(g.r * 1.72)} 0a${f1(g.r * .86)} ${f1(g.r * .86)} 0 1 0 ${f1(-g.r * 1.72)} 0Z`]);
  return out; }

/* One frame of the figure as SVG. o: { m1: [muscles], m2: [muscles], glow: 0..1, back: svg behind, front: svg in front, angles: [names], mark: [point, r], bal: true, shadow: false } */
function draw(J, o = {}) { const p = J.p, g = glute(J), lay = { near: '', far: '', arm: '', farArm: '', trunk: '' };
  const glow = o.glow == null ? 1 : o.glow, op1 = f1(.72 + .28 * glow), op2 = f1(.5 + .3 * glow);
  for (const [cls, list, op] of [['rg-m2', o.m2 || [], op2], ['rg-m1', o.m1 || [], op1]]) for (const m of list) for (const [layer, d] of muscleShapes(J, m)) lay[layer] += `<path class="${cls}" opacity="${layer === 'far' || layer === 'farArm' ? f1(op * .55) : op}" d="${d}"/>`;
  const leg = s => `<path d="${limbPath(J.hip, J['knee' + s], 'thigh')}"/><path d="${limbPath(J['knee' + s], J['ank' + s], 'shin')}"/><path d="${footPath(J['ank' + s], p['foot' + s])}"/>`;
  const arm = s => `<path d="${limbPath(J.sh, J['elb' + s], 'uarm')}"/><path d="${limbPath(J['elb' + s], J['wri' + s], 'farm')}"/>${handSvg(J, s)}`;
  const xs = ['toe', 'heel', 'toeB', 'heelB', 'hip', 'sh', 'wri'].map(k => J[k][0]), x0 = Math.min(...xs), x1 = Math.max(...xs);
  let out = o.shadow === false ? '' : `<ellipse class="rg-shadow" cx="${f1((x0 + x1) / 2)}" cy="${FLOOR + 2.5}" rx="${f1(Math.max(22, (x1 - x0) / 2 * .92))}" ry="3.6"/>`;
  out += o.back || '';
  out += `<g class="rg-far">${arm('B')}${lay.farArm}</g><g class="rg-far">${leg('B')}${lay.far}</g>${o.mid || ''}`;
  out += `<g class="rg-body"><path d="${limbPath(J.sh, J.head, 'neck')}"/>${headSvg(J)}<circle cx="${f1(g.c[0])}" cy="${f1(g.c[1])}" r="${f1(g.r)}"/><path d="${trunkPath(J)}"/>${lay.trunk}</g>`;
  out += `<g class="rg-body">${leg('')}${lay.near}</g><g class="rg-arm">${arm('')}${lay.arm}</g>${o.front || ''}`;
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
/* poses: { name: {...} } on top of base. tl: [{ to, d, e }]. variant: poses that replace the right ones (a mistake). */
function keyPose(mv, name, variant) { return { ...(mv.base || {}), ...(mv.poses[name] || {}), ...(variant && variant.base || {}), ...(variant && variant.poses && variant.poses[name] || {}) }; }
const duration = mv => mv.tl.reduce((a, s) => a + s.d, 0);
function at(mv, time, variant) { const dur = duration(mv); let t = ((time % dur) + dur) % dur, i = 0; while (i < mv.tl.length - 1 && t >= mv.tl[i].d) { t -= mv.tl[i].d; i++; }
  const seg = mv.tl[i], prev = mv.tl[(i + mv.tl.length - 1) % mv.tl.length], k = seg.d ? t / seg.d : 1, e = (ease[seg.e] || ease.io)(k);
  let pose = lerpPose(keyPose(mv, prev.to, variant), keyPose(mv, seg.to, variant), e);
  if (seg.via) { const m = keyPose(mv, seg.via, variant), A = keyPose(mv, prev.to, variant), B = keyPose(mv, seg.to, variant); pose = e < .5 ? lerpPose(A, m, ease.io(e * 2)) : lerpPose(m, B, ease.io(e * 2 - 1)); }
  return { pose, i, k, seg, u: (time % dur + dur) % dur / dur }; }
/* where a joint travels over the whole loop, for the dotted path */
function trace(mv, joint, n = 48, variant) { const dur = duration(mv), P = []; for (let i = 0; i <= n; i++) P.push(solve(at(mv, dur * i / n - 1e-6 * (i === n), variant).pose)[joint]); return P; }
function tracePath(P) { let d = '', a = null; for (const p of P) { if (!a || len(sub(p, a)) > .6) { d += (d ? 'L' : 'M') + pt(p); a = p; } } return d; }

return { H, FLOOR, LEN, STAND, MUSCLES, solve, draw, angle, com, ik, at, duration, trace, tracePath, keyPose, PROP, dir, add, sub, mix, unit, len, f1, pt, JOINT };
})();
if (typeof module !== 'undefined') module.exports = RIG;
