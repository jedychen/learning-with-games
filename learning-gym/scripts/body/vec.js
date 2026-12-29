const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = a => Math.hypot(a[0], a[1], a[2]), unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, perp = (v, n) => sub(v, mul(n, dot(v, n)));
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/* 3x3 matrices as rows */
const I3 = () => [[1, 0, 0], [0, 1, 0], [0, 0, 1]], mv = (M, v) => [dot(M[0], v), dot(M[1], v), dot(M[2], v)];
const mm = (A, B) => A.map(r => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
const rotAxis = (ax, ang) => { const [x, y, z] = unit(ax), c = Math.cos(ang), s = Math.sin(ang), t = 1 - c; return [[t * x * x + c, t * x * y - s * z, t * x * z + s * y], [t * x * y + s * z, t * y * y + c, t * y * z - s * x], [t * x * z - s * y, t * y * z + s * x, t * z * z + c]]; };
const stretch = (ax, k) => { const a = unit(ax); return [0, 1, 2].map(i => [0, 1, 2].map(j => (i === j ? 1 : 0) + (k - 1) * a[i] * a[j])); };
module.exports = { add, sub, mul, dot, cross, len, unit, perp, mix, I3, mv, mm, rotAxis, stretch };
