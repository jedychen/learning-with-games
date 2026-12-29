/* Draws the game's skinned body in chosen movements: node pose.js out.png id:t[:variant] ... [--views=side,front,back,angle] */
const path = require('path'), soft = require('./soft.js'), GYM = path.join(__dirname, '..', '..');
const B = require(path.join(GYM, 'scripts/build.js')), { BODY3D, MOVES, RIG } = B.load();
const args = process.argv.slice(2), out = args.shift(), vw = (args.find(a => a.startsWith('--views=')) || '--views=side,front,angle').slice(8).split(','), zoom = +(args.find(a => a.startsWith('--zoom=')) || '--zoom=1').slice(7), list = args.filter(a => !a.startsWith('--'));
const VIEW = { side: [0, 3], front: [90, 5], back: [-90, 5], angle: [40, 12], top: [0, 80], back34: [-140, 12] };
const fs = require('fs'), rows = [];
list.forEach((spec, ri) => { const [id, t, vr] = spec.split(':'), mv = MOVES[id], d = RIG.duration(mv), variant = vr ? (mv.faults || []).find(f => f.id === vr) : null, s = BODY3D.surface(id, d * (+t || 0), variant);
  const P = [], C = []; for (let i = 0; i < s.N; i++) { P.push([s.O[i * 6], s.O[i * 6 + 1], s.O[i * 6 + 2]]); const h1 = Math.min(1, s.H[i * 2]), h2 = Math.min(1, s.H[i * 2 + 1]), sh = s.K[i * 2] > 127; let c = [.86, .825, .77]; c = c.map((x, k) => x + ([1, .7, .27][k] - x) * h2 * .9); c = c.map((x, k) => x + ([1, .36, .13][k] - x) * h1); if (sh) c = [.16, .17, .2]; C.push(c); }
  const T = []; for (let k = 0; k < s.I.length; k += 3) T.push([s.I[k], s.I[k + 1], s.I[k + 2]]);
  const f = out.replace('.png', `-${ri}.png`); soft.render(f, P, T, C, vw.map(v => ({ yaw: VIEW[v][0], pitch: VIEW[v][1] })), { w: 250, h: 330, smooth: 1, zoom }); rows.push(f); });
/* stack the rows */
const zlib = require('zlib'); const rd = f => { const d = fs.readFileSync(f), w = d.readUInt32BE(16), h = d.readUInt32BE(20); let i = 33, raw = []; while (i < d.length) { const n = d.readUInt32BE(i), t = d.toString('ascii', i + 4, i + 8); if (t === 'IDAT') raw.push(d.subarray(i + 8, i + 8 + n)); i += 12 + n; } const r = zlib.inflateSync(Buffer.concat(raw)), px = Buffer.alloc(w * h * 3); for (let y = 0; y < h; y++) r.copy(px, y * w * 3, y * (w * 3 + 1) + 1, (y + 1) * (w * 3 + 1)); return { w, h, px }; };
const ims = rows.map(rd), W = ims[0].w, H = ims.reduce((s, m) => s + m.h, 0), all = Buffer.concat(ims.map(m => m.px)); soft.png(W, H, all, out); rows.forEach(f => fs.unlinkSync(f)); console.log(out, W, H);
