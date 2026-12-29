/* A small software renderer for checking meshes: orthographic, z-buffer, Lambert, writes PNG. */
const fs = require('fs'), zlib = require('zlib');
function crc32(buf) { let c, crc = ~0; for (let n = 0; n < buf.length; n++) { c = (crc ^ buf[n]) & 255; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; crc = (crc >>> 8) ^ c; } return ~crc >>> 0; }
function png(w, h, rgb, file) { const raw = Buffer.alloc((w * 3 + 1) * h); for (let y = 0; y < h; y++) { raw[y * (w * 3 + 1)] = 0; rgb.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3); }
  const chunk = (t, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length, 0); b.write(t, 4); d.copy(b, 8); b.writeUInt32BE(crc32(b.subarray(4, 8 + d.length)), 8 + d.length); return b; };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2;
  fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])); }
/* views: list of { yaw, pitch } in degrees; P: array of [x,y,z] (y up, x forward, z side); T: triangles; C: per-vertex colour [r,g,b] 0..1 or null */
function render(file, P, T, C, views, opt = {}) { const cw = opt.w || 300, ch = opt.h || 520, W = cw * views.length, rgb = Buffer.alloc(W * ch * 3, 244), zb = new Float32Array(W * ch).fill(-1e9);
  let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const p of P) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
  const c0 = opt.center || lo.map((v, k) => (v + hi[k]) / 2), R = opt.radius || Math.max(...hi.map((v, k) => v - lo[k])) / 2 * 1.05, sc = Math.min(cw, ch) / 2 / R * (opt.zoom || 1) * (ch > cw ? Math.min(ch / cw, 1.9) : 1);
  views.forEach((vw, vi) => { const ya = vw.yaw * Math.PI / 180, pi = vw.pitch * Math.PI / 180, cy = Math.cos(pi), eye = [Math.sin(ya) * cy, Math.sin(pi), Math.cos(ya) * cy];
    let rt = [eye[2], 0, -eye[0]]; const rl = Math.hypot(rt[0], rt[2]) || 1; rt = [rt[0] / rl, 0, rt[2] / rl]; const up = [eye[1] * rt[2] - eye[2] * rt[1], eye[2] * rt[0] - eye[0] * rt[2], eye[0] * rt[1] - eye[1] * rt[0]];
    const S = P.map(p => { const d = [p[0] - c0[0], p[1] - c0[1], p[2] - c0[2]]; return [vi * cw + cw / 2 + (d[0] * rt[0] + d[2] * rt[2]) * sc, ch / 2 - (d[0] * up[0] + d[1] * up[1] + d[2] * up[2]) * sc, d[0] * eye[0] + d[1] * eye[1] + d[2] * eye[2]]; });
    const Lk = [.35, .75, .55], ll = Math.hypot(...Lk), L = [rt[0] * Lk[0] + up[0] * Lk[1] + eye[0] * Lk[2], rt[1] * Lk[0] + up[1] * Lk[1] + eye[1] * Lk[2], rt[2] * Lk[0] + up[2] * Lk[1] + eye[2] * Lk[2]].map(x => x / ll);
    let VN = null; if (opt.smooth) { VN = P.map(() => [0, 0, 0]); for (const t of T) { const A = P[t[0]], B = P[t[1]], Cc = P[t[2]], u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], v = [Cc[0] - A[0], Cc[1] - A[1], Cc[2] - A[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (const i of t) for (let k = 0; k < 3; k++) VN[i][k] += n[k]; } for (const n of VN) { const l = Math.hypot(...n) || 1; n[0] /= l; n[1] /= l; n[2] /= l; } }
    for (const t of T) { const a = S[t[0]], b = S[t[1]], c = S[t[2]], A = P[t[0]], B = P[t[1]], Cc = P[t[2]];
      const u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], v = [Cc[0] - A[0], Cc[1] - A[1], Cc[2] - A[2]]; let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const nl = Math.hypot(...n) || 1; n = n.map(x => x / nl);
      const facing = n[0] * eye[0] + n[1] * eye[1] + n[2] * eye[2]; if (facing <= 0 && !opt.twoSided) continue;
      const lam = Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]), sh = .38 + .62 * lam;
      const x0 = Math.max(vi * cw, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min((vi + 1) * cw - 1, Math.ceil(Math.max(a[0], b[0], c[0]))), y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(ch - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
      const den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); if (Math.abs(den) < 1e-9) continue;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const w0 = ((b[1] - c[1]) * (x + .5 - c[0]) + (c[0] - b[0]) * (y + .5 - c[1])) / den, w1 = ((c[1] - a[1]) * (x + .5 - c[0]) + (a[0] - c[0]) * (y + .5 - c[1])) / den, w2 = 1 - w0 - w1; if (w0 < -1e-4 || w1 < -1e-4 || w2 < -1e-4) continue;
        const z = w0 * a[2] + w1 * b[2] + w2 * c[2], i = y * W + x; if (z <= zb[i]) continue; zb[i] = z;
        const col = C ? [0, 1, 2].map(k => w0 * C[t[0]][k] + w1 * C[t[1]][k] + w2 * C[t[2]][k]) : [.82, .8, .76]; let s2 = sh;
        if (VN) { let m = [0, 1, 2].map(k => w0 * VN[t[0]][k] + w1 * VN[t[1]][k] + w2 * VN[t[2]][k]); const ml = Math.hypot(...m) || 1; m = m.map(x => x / ml); const d = m[0] * L[0] + m[1] * L[1] + m[2] * L[2], hemi = .5 + .5 * m[1], fz = 1 - Math.max(0, m[0] * eye[0] + m[1] * eye[1] + m[2] * eye[2]); s2 = .30 + .22 * hemi + .55 * Math.max(0, d) + .10 * fz * fz; }
        rgb[i * 3] = Math.min(255, col[0] * s2 * 255); rgb[i * 3 + 1] = Math.min(255, col[1] * s2 * 255); rgb[i * 3 + 2] = Math.min(255, col[2] * s2 * 255); } } });
  png(W, ch, rgb, file); }
module.exports = { render, png };
