/* Packs the half body into src/bodymesh.js: a short header and one base64 block. */
const fs = require('fs'), path = require('path'), X = require('./vec.js'), { finish } = require('./stage3.js'); const { paint: paintMus } = require('./paint.js'); const { sub, dot, add, mul, len, unit, cross, mix } = X;
const OUT = process.env.BODY_OUT || path.join(__dirname, '..', '..', 'src', 'bodymesh.js');
function pack(sex, muscle, paintFn) { const o = finish(sex, muscle), n = o.P.length, Q = .005, GQ = .1, J = o.J;
  const pos = new Int16Array(n * 3); o.P.forEach((p, i) => { for (let k = 0; k < 3; k++) pos[i * 3 + k] = Math.round(p[k] / Q); });
  const sb = new Uint8Array(n * 4), sw = new Uint8Array(n * 3);
  o.skin.forEach((l, i) => { const w = l.map(e => Math.round(e[1] * 255)); let d = 255 - w.reduce((a, b) => a + b, 0); w[0] += d; for (let k = 0; k < 4; k++) { sb[i * 4 + k] = l[k] ? l[k][0] : l[0][0]; if (k < 3) sw[i * 3 + k] = l[k] ? w[k] : 0; } });
  const quads = new Uint16Array(o.quads.flat()), tris = new Uint16Array(o.tris.flat());
  const gi = new Uint16Array(o.grip.map(g => g[0])), gd = new Int8Array(o.grip.length * 3); let gmax = 0; o.grip.forEach(([k, d], i) => { for (let c = 0; c < 3; c++) { gmax = Math.max(gmax, Math.abs(d[c])); gd[i * 3 + c] = Math.max(-127, Math.min(127, Math.round(d[c] / GQ))); } });
  /* shorts: a smooth field, positive from the waist line down to a hem on the thigh */
  const misc = new Uint8Array(n * 2), ax = sub(J.K, J.H), yw = J.hip[1] + 13.5, hem = .3;
  o.P.forEach((p, i) => { const t = dot(sub(p, J.H), ax) / dot(ax, ax), own = o.skin[i].reduce((s, e) => s + (e[0] < 4 || (e[0] >= 16 && e[0] <= 18) || (e[0] >= 33 && e[0] <= 35) ? e[1] : 0), 0), f = own < .5 ? -8 : Math.min(yw - p[1], (hem - t) * len(ax)); misc[i * 2] = Math.max(0, Math.min(255, Math.round(128 + f * 16))); });
  /* a soft shade in the hollows, so the grooves between the muscles read: how far each point lies under a smoothed copy of the surface */
  { const nb = Array.from({ length: n }, () => new Set()), faces = o.quads.concat(o.tris), nr = Array.from({ length: n }, () => [0, 0, 0]);
    for (const f of faces) { for (let k = 0; k < f.length; k++) { nb[f[k]].add(f[(k + 1) % f.length]); nb[f[(k + 1) % f.length]].add(f[k]); } const c = cross(sub(o.P[f[1]], o.P[f[0]]), sub(o.P[f[f.length - 1]], o.P[f[0]])); for (const v of f) for (let k = 0; k < 3; k++) nr[v][k] += c[k]; }
    const mid = i => i < o.nMid, N = nr.map((v, i) => unit(mid(i) ? [v[0], v[1], 0] : v, [0, 1, 0]));
    const relax = P => P.map((p, i) => { const a = [0, 0, 0]; let k = 0; for (const j of nb[i]) { const q = P[j]; a[0] += q[0]; a[1] += q[1]; a[2] += q[2]; k++; if (mid(i) && !mid(j)) { a[0] += q[0]; a[1] += q[1]; a[2] -= q[2]; k++; } } return k ? mix(p, mul(a, 1 / k), .6) : p; });
    const depth = it => { let P = o.P; for (let k = 0; k < it; k++) P = relax(P); return o.P.map((p, i) => dot(sub(P[i], p), N[i])); };
    let d1 = depth(2), d2 = depth(14); const out = d1.reduce((a, b) => a + b, 0) > 0 ? -1 : 1;   /* a body is mostly rounded outward: that gives the sign */
    const soft = o.skin.map(l => 1 - .55 * l.reduce((a, e) => a + (e[0] === 5 ? e[1] : 0), 0));   /* gentler on the face */
    const cav = d1.map((v, i) => (Math.max(0, out * v) * 1.7 + Math.max(0, out * d2[i]) * .3 - Math.max(0, -out * v) * .5) * soft[i]);
    let sm = cav; for (let k = 0; k < 3; k++) sm = sm.map((v, i) => { let a = v, c = 1; for (const j of nb[i]) { a += sm[j]; c++; } return a / c; });
    sm.forEach((v, i) => { misc[i * 2 + 1] = Math.max(0, Math.min(255, Math.round(255 * (.8 - v)))); }); }
  const paint = new Uint8Array(n * 4); paintMus(o).forEach((l, i) => { l.forEach(([k, w], j) => { paint[i * 4 + j] = k; paint[i * 4 + 2 + j] = Math.round(w * 255); }); });
  const parts = [pos, quads, tris, gi, sb, sw, paint, misc, gd].map(a => Buffer.from(a.buffer, a.byteOffset, a.byteLength)), bin = Buffer.concat(parts);
  /* where the closed hand holds a handle, measured from the wrist along the hand, and how far the palm lies under the wrist */
  const r3 = v => v.map(x => +x.toFixed(2)), Jo = {}; for (const k of Object.keys(J)) Jo[k] = r3(J[k]);
  const head = { v: 1, sex, n, nMid: o.nMid, nq: o.quads.length, nt: o.tris.length, ng: o.grip.length, q: Q, gq: GQ, J: Jo, src: 'MakeHuman base mesh hm08, targets, game_engine rig and weights (CC0), thinned and re-proportioned' };
  const js = '/* The body: half of a human mesh, mirrored when it is read. Made from MakeHuman data, which its authors released as CC0 (public domain);\n   see the README for where it comes from and how it was made smaller. One block of numbers, base64. */\nconst BODYMESH = ' + JSON.stringify(head).slice(0, -1) + ',\n  d: \'' + bin.toString('base64') + '\' };\nif (typeof module !== \'undefined\') module.exports = { BODYMESH };\n';
  return { js, head, bin, o, gmax }; }
module.exports = { pack, OUT };
if (require.main === module) { const r = pack(process.argv[2] || 'male', +(process.argv[3] || .8)); fs.writeFileSync(OUT, r.js); console.log('wrote', path.basename(OUT), (r.js.length / 1024).toFixed(0), 'KB; binary', (r.bin.length / 1024).toFixed(0), 'KB; verts', r.head.n, 'quads', r.head.nq, 'tris', r.head.nt, 'grip max', r.gmax.toFixed(1)); }
