/* Square One: the maths. No screen code here, so the same file runs in node for the tests.
   A vector is [x, y]. A matrix is [[a, b], [c, d]] (two rows); its columns (a, c) and (b, d) are where î and ĵ land. */
(function (root) {
'use strict';
const LA = {}, EPS = 1e-9;

/* ---------- chance, always from a seed ---------- */
LA.rng = s => { let a = s >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
LA.int = (R, a, b) => a + Math.floor(R() * (b - a + 1));
LA.pick = (R, arr) => arr[Math.floor(R() * arr.length)];
LA.shuffle = (R, arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const nz = (R, a, b) => { let x = 0; while (!x) x = LA.int(R, a, b); return x; };

/* ---------- arrows ---------- */
LA.add = (u, v) => [u[0] + v[0], u[1] + v[1]];
LA.sub = (u, v) => [u[0] - v[0], u[1] - v[1]];
LA.mul = (k, v) => [k * v[0], k * v[1]];
LA.dot = (u, v) => u[0] * v[0] + u[1] * v[1];
LA.cross = (u, v) => u[0] * v[1] - u[1] * v[0];
LA.len = v => Math.hypot(v[0], v[1]);
LA.eq = (u, v, e = 1e-6) => Math.abs(u[0] - v[0]) < e && Math.abs(u[1] - v[1]) < e;
LA.zero = v => LA.eq(v, [0, 0]);
LA.par = (u, v) => Math.abs(LA.cross(u, v)) < 1e-6;
LA.proj = (v, u) => LA.mul(LA.dot(u, v) / LA.dot(u, u), u);
LA.angle = (u, v) => Math.acos(Math.max(-1, Math.min(1, LA.dot(u, v) / (LA.len(u) * LA.len(v))))) * 180 / Math.PI;

/* ---------- matrices ---------- */
LA.I = [[1, 0], [0, 1]];
LA.M = (i, j) => [[i[0], j[0]], [i[1], j[1]]];
LA.cols = m => [[m[0][0], m[1][0]], [m[0][1], m[1][1]]];
LA.ap = (m, v) => [m[0][0] * v[0] + m[0][1] * v[1], m[1][0] * v[0] + m[1][1] * v[1]];
/* mm(A, B) is the product AB: do B first, then A */
LA.mm = (A, B) => LA.M(LA.ap(A, [B[0][0], B[1][0]]), LA.ap(A, [B[0][1], B[1][1]]));
LA.det = m => m[0][0] * m[1][1] - m[0][1] * m[1][0];
LA.inv = m => { const d = LA.det(m); return Math.abs(d) < EPS ? null : [[m[1][1] / d, -m[0][1] / d], [-m[1][0] / d, m[0][0] / d]]; };
LA.meq = (A, B, e = 1e-6) => A.every((r, i) => r.every((x, j) => Math.abs(x - B[i][j]) < e));
LA.pow = (m, n) => { let r = LA.I; for (let i = 0; i < n; i++) r = LA.mm(m, r); return r; };
LA.lerp = (A, B, t) => A.map((r, i) => r.map((x, j) => x + (B[i][j] - x) * t));
/* the real eigenvalues, largest first, each with one eigenvector; `all` marks a matrix that only scales (every arrow is one) */
LA.eig = m => { const [[a, b], [c, d]] = m, tr = a + d, disc = tr * tr - 4 * LA.det(m); if (disc < -EPS) return [];
  const s = Math.sqrt(Math.max(0, disc)), ls = s < 1e-7 ? [tr / 2] : [(tr + s) / 2, (tr - s) / 2];
  return ls.map(l => { if (Math.abs(b) > EPS) return { l, v: [b, l - a] }; if (Math.abs(c) > EPS) return { l, v: [l - d, c] };
    if (Math.abs(a - l) < 1e-7 && Math.abs(d - l) < 1e-7) return { l, v: [1, 0], all: true }; return { l, v: Math.abs(a - l) < 1e-7 ? [1, 0] : [0, 1] }; }); };
LA.isEig = (m, v) => !LA.zero(v) && LA.par(v, LA.ap(m, v));
/* the factor by which m stretches an eigenvector */
LA.stretch = (m, v) => { const w = LA.ap(m, v); return Math.abs(v[0]) > Math.abs(v[1]) ? w[0] / v[0] : w[1] / v[1]; };
/* two equations, two unknowns */
LA.solve2 = (m, b) => { const d = LA.det(m); if (Math.abs(d) > EPS) return { kind: 'one', x: LA.ap(LA.inv(m), b) };
  const same = Math.abs(m[0][0] * b[1] - m[1][0] * b[0]) < EPS && Math.abs(m[0][1] * b[1] - m[1][1] * b[0]) < EPS; return { kind: same ? 'many' : 'none' }; };
/* the line of best fit y = k x + c, and the total of the squared misses for any line through A and B */
LA.fit = pts => { const n = pts.length, sx = pts.reduce((a, p) => a + p[0], 0), sy = pts.reduce((a, p) => a + p[1], 0), sxx = pts.reduce((a, p) => a + p[0] * p[0], 0), sxy = pts.reduce((a, p) => a + p[0] * p[1], 0),
  k = (n * sxy - sx * sy) / (n * sxx - sx * sx), c = (sy - k * sx) / n; return { k, c, sse: pts.reduce((a, p) => a + (p[1] - k * p[0] - c) ** 2, 0) }; };
LA.sse = (pts, A, B) => { const k = (B[1] - A[1]) / (B[0] - A[0]), c = A[1] - k * A[0]; return pts.reduce((a, p) => a + (p[1] - k * p[0] - c) ** 2, 0); };

/* ---------- writing numbers down ---------- */
LA.fmt = x => { const r = Math.round(x * 100) / 100; return String(Object.is(r, -0) ? 0 : r).replace('-', '−'); };
LA.vs = v => `(${LA.fmt(v[0])}, ${LA.fmt(v[1])})`;
LA.ms = m => `[${LA.fmt(m[0][0])} ${LA.fmt(m[0][1])}; ${LA.fmt(m[1][0])} ${LA.fmt(m[1][1])}]`;

/* ---------- exact fractions, for elimination ---------- */
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const F = LA.F = { of: (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return { n: n / g, d: d / g }; } };
F.add = (a, b) => F.of(a.n * b.d + b.n * a.d, a.d * b.d); F.mul = (a, b) => F.of(a.n * b.n, a.d * b.d); F.is = (a, n, d = 1) => a.n * d === n * a.d; F.inv = a => F.of(a.d, a.n);
F.str = a => (a.d === 1 ? String(a.n) : `${a.n}/${a.d}`).replace('-', '−');
/* a table of whole numbers becomes a table of fractions */
LA.table = rows => rows.map(r => r.map(x => F.of(x)));
/* one row move: { k: 'add', i, j, f } is  row i + f × row j;  { k: 'scale', i, f };  { k: 'swap', i, j } */
LA.rowop = (A, op) => { const B = A.map(r => r.slice());
  if (op.k === 'swap') [B[op.i], B[op.j]] = [B[op.j], B[op.i]]; else if (op.k === 'scale') B[op.i] = B[op.i].map(x => F.mul(x, op.f)); else B[op.i] = B[op.i].map((x, c) => F.add(x, F.mul(op.f, A[op.j][c]))); return B; };
LA.rowopOk = (A, op) => op.k === 'swap' ? op.i !== op.j : op.k === 'scale' ? op.f.n !== 0 : op.i !== op.j && op.f.n !== 0;
LA.solved = A => A.every((r, i) => r.slice(0, A.length).every((x, j) => F.is(x, i === j ? 1 : 0)));
/* the next move of plain Gauss-Jordan elimination, or null when done or stuck */
LA.nextOp = A => { const n = A.length; for (let c = 0; c < n; c++) { if (F.is(A[c][c], 0)) { for (let i = c + 1; i < n; i++) if (!F.is(A[i][c], 0)) return { k: 'swap', i: c, j: i }; return null; }
  if (!F.is(A[c][c], 1)) return { k: 'scale', i: c, f: F.inv(A[c][c]) };
  for (let i = 0; i < n; i++) if (i !== c && !F.is(A[i][c], 0)) return { k: 'add', i, j: c, f: F.of(-A[i][c].n, A[i][c].d) }; } return null; };
LA.par4 = A => { let n = 0; for (let op; (op = LA.nextOp(A)) && n < 40; n++) A = LA.rowop(A, op); return n; };

/* ---------- shapes and named moves ---------- */
LA.SHAPES = { square: [[0, 0], [1, 0], [1, 1], [0, 1]], F: [[0, 0], [0, 3], [2, 3], [2, 2.3], [.7, 2.3], [.7, 1.8], [1.6, 1.8], [1.6, 1.1], [.7, 1.1], [.7, 0]] };
LA.MOVES = { rot: { m: [[0, -1], [1, 0]], n: ['Quarter turn left', '向左转 90°'] }, rotr: { m: [[0, 1], [-1, 0]], n: ['Quarter turn right', '向右转 90°'] }, half: { m: [[-1, 0], [0, -1]], n: ['Half turn', '转 180°'] },
  wide: { m: [[2, 0], [0, 1]], n: ['Twice as wide', '宽变 2 倍'] }, tall: { m: [[1, 0], [0, 2]], n: ['Twice as tall', '高变 2 倍'] }, big: { m: [[2, 0], [0, 2]], n: ['Twice as big', '放大 2 倍'] }, narrow: { m: [[.5, 0], [0, 1]], n: ['Half as wide', '宽变一半'] },
  shear: { m: [[1, 1], [0, 1]], n: ['Lean right', '向右倾斜'] }, shearl: { m: [[1, -1], [0, 1]], n: ['Lean left', '向左倾斜'] }, flip: { m: [[-1, 0], [0, 1]], n: ['Mirror left and right', '左右镜像'] }, flop: { m: [[1, 0], [0, -1]], n: ['Mirror up and down', '上下镜像'] },
  swap: { m: [[0, 1], [1, 0]], n: ['Mirror in the diagonal', '沿对角线镜像'] }, id: { m: [[1, 0], [0, 1]], n: ['Do nothing', '什么都不做'] }, flat: { m: [[1, 1], [1, 1]], n: ['Squash onto a line', '压成一条线'] } };
/* every order of `len` cards whose product is the target (the card listed first is done first) */
LA.orders = (cards, target, len) => { const out = [], go = (seq, m) => { if (seq.length === len) { if (LA.meq(m, target)) out.push(seq); return; } for (const c of cards) go([...seq, c], LA.mm(LA.MOVES[c].m, m)); }; go([], LA.I); return out; };
LA.run = seq => seq.reduce((m, c) => LA.mm(LA.MOVES[c].m, m), LA.I);

/* ---------- ranks: you grow by a dimension ---------- */
LA.RANKS = [[0, ['Point', '点']], [250, ['Line', '线']], [800, ['Plane', '平面']], [1700, ['Space', '空间']], [3000, ['Hyperspace', '高维空间']]];
LA.rank = xp => { let i = 0; LA.RANKS.forEach(([n], k) => { if (xp >= n) i = k; }); const next = LA.RANKS[i + 1]; return { i, n: LA.RANKS[i][1], at: LA.RANKS[i][0], next: next ? next[0] : null, part: next ? (xp - LA.RANKS[i][0]) / (next[0] - LA.RANKS[i][0]) : 1 }; };
LA.stars = (hint, tries) => Math.max(1, 3 - (hint ? 1 : 0) - Math.min(2, tries));

/* ---------- questions for practice and the chapter tests ----------
   A question: { k, q: [English, 中文], fig: a plane to draw or null, opts: [{ s: text } or { fig }], a: index of the right one, why: [English, 中文] } */
const Q = LA.Q = {};
const mk = (R, k, q, fig, right, wrongs, why) => { const seen = new Set([right]), list = [right]; for (const w of wrongs) { if (list.length === 4) break; if (!seen.has(w)) { seen.add(w); list.push(w); } }
  const opts = LA.shuffle(R, list); return { k, q, fig, opts: opts.map(s => ({ s })), a: opts.indexOf(right), why }; };
const vec = (R, n = 4) => [LA.int(R, -n, n), LA.int(R, -n, n)], vnz = (R, n = 4) => { let v; do v = vec(R, n); while (LA.zero(v)); return v; };
const near = (R, v) => [vec(R), vec(R), vec(R), vec(R), vec(R)].map(d => LA.vs(LA.add(v, d)));
const fig2 = (u, v, extra = {}) => ({ r: 5, vecs: [{ v: u, c: 'u', lab: 'u' }, { v, c: 'v', lab: 'v' }], ...extra });
const mat = (R, n = 3) => [[LA.int(R, -n, n), LA.int(R, -n, n)], [LA.int(R, -n, n), LA.int(R, -n, n)]];

Q.add = R => { const u = vnz(R), v = vnz(R), r = LA.add(u, v); return mk(R, 'add', [`u = ${LA.vs(u)} and v = ${LA.vs(v)}. What is u + v?`, `u = ${LA.vs(u)}，v = ${LA.vs(v)}。u + v 是多少？`], fig2(u, v),
  LA.vs(r), [LA.vs(LA.sub(u, v)), LA.vs([u[0] + v[1], u[1] + v[0]]), LA.vs([u[0] * v[0], u[1] * v[1]]), ...near(R, r)], [`Add across and add up: (${LA.fmt(u[0])} + ${LA.fmt(v[0])}, ${LA.fmt(u[1])} + ${LA.fmt(v[1])}) = ${LA.vs(r)}. In the picture, put the tail of v on the tip of u.`, `横的加横的，竖的加竖的：(${LA.fmt(u[0])} + ${LA.fmt(v[0])}, ${LA.fmt(u[1])} + ${LA.fmt(v[1])}) = ${LA.vs(r)}。在图上，就是把 v 的尾接到 u 的头上。`]); };
Q.scale = R => { const u = vnz(R, 2), k = LA.pick(R, [-2, -1, 2, 3, -3, 0.5]), r = LA.mul(k, u); return mk(R, 'scale', [`u = ${LA.vs(u)}. What is ${LA.fmt(k)}u?`, `u = ${LA.vs(u)}。${LA.fmt(k)}u 是多少？`], { r: 6, vecs: [{ v: u, c: 'u', lab: 'u' }] },
  LA.vs(r), [LA.vs(LA.mul(-k, u)), LA.vs([u[0] + k, u[1] + k]), LA.vs([k * u[0], u[1]]), LA.vs([u[0], k * u[1]]), ...near(R, r)], [`Multiply both numbers by ${LA.fmt(k)}: ${LA.vs(r)}. ${k < 0 ? 'A negative number also turns the arrow around.' : 'The arrow keeps its direction and changes its length.'}`, `两个数都乘以 ${LA.fmt(k)}：${LA.vs(r)}。${k < 0 ? '乘的是负数，箭头还会掉头。' : '箭头方向不变，只是长短变了。'}`]); };
Q.len = R => { const [a, b, c] = LA.pick(R, [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13]]), u = [a * LA.pick(R, [1, -1]), b * LA.pick(R, [1, -1])]; return mk(R, 'len', [`How long is the arrow ${LA.vs(u)}?`, `箭头 ${LA.vs(u)} 有多长？`], c > 10 ? null : { r: c > 5 ? 10 : 5, vecs: [{ v: u, c: 'u' }] },
  String(c), [String(a + b), String(Math.abs(a - b)), String(a * a + b * b), String(c + 1), String(c - 1)], [`A right triangle with sides ${a} and ${b}: √(${a}² + ${b}²) = √${a * a + b * b} = ${c}. The signs do not matter.`, `两条直角边是 ${a} 和 ${b}：√(${a}² + ${b}²) = √${a * a + b * b} = ${c}。正负号不影响长度。`]); };
Q.comb = R => { const u = vnz(R, 2), v = vnz(R, 2), a = nz(R, -2, 3), b = nz(R, -2, 3), r = LA.add(LA.mul(a, u), LA.mul(b, v)); return mk(R, 'comb', [`u = ${LA.vs(u)} and v = ${LA.vs(v)}. Where does ${LA.fmt(a)}u + ${LA.fmt(b)}v end?`, `u = ${LA.vs(u)}，v = ${LA.vs(v)}。${LA.fmt(a)}u + ${LA.fmt(b)}v 落在哪里？`], null,
  LA.vs(r), [LA.vs(LA.add(LA.mul(b, u), LA.mul(a, v))), LA.vs(LA.add(u, v)), LA.vs(LA.sub(LA.mul(a, u), LA.mul(b, v))), ...near(R, r)], [`${LA.fmt(a)}u = ${LA.vs(LA.mul(a, u))} and ${LA.fmt(b)}v = ${LA.vs(LA.mul(b, v))}. Add them: ${LA.vs(r)}.`, `${LA.fmt(a)}u = ${LA.vs(LA.mul(a, u))}，${LA.fmt(b)}v = ${LA.vs(LA.mul(b, v))}。相加得 ${LA.vs(r)}。`]); };
Q.indep = R => { const u = vnz(R, 2), dep = R() < .5, v = dep ? LA.mul(LA.pick(R, [-2, -1, 2]), u) : (() => { let w; do w = vnz(R, 3); while (LA.par(u, w)); return w; })();
  const O = [['The whole plane', '整个平面'], ['Only one line through the origin', '只有过原点的一条直线'], ['Only the triangle between u and v', '只有 u 和 v 之间的三角形'], ['Only the two points u and v', '只有 u 和 v 这两个点']], q = { k: 'indep', q: [`u = ${LA.vs(u)} and v = ${LA.vs(v)}. Which points can a·u + b·v reach, with any numbers a and b?`, `u = ${LA.vs(u)}，v = ${LA.vs(v)}。a 和 b 任取，a·u + b·v 能到哪些点？`], fig: fig2(u, v), pair: 1,
    why: dep ? [`v is ${LA.fmt(v[0] ? v[0] / u[0] : v[1] / u[1])} times u, so both arrows lie on one line. Mixing them never leaves that line.`, `v 正好是 u 的 ${LA.fmt(v[0] ? v[0] / u[0] : v[1] / u[1])} 倍，两个箭头在同一条直线上。怎么混合都出不了这条线。`] : ['The two arrows point in different directions, so by stretching and adding them you can reach every point of the plane.', '两个箭头方向不同，把它们拉长缩短再相加，平面上每个点都到得了。'] };
  const order = LA.shuffle(R, [0, 1, 2, 3]); q.opts = order.map(i => ({ s: O[i] })); q.a = order.indexOf(dep ? 1 : 0); return q; };
const NAMED = ['rot', 'rotr', 'half', 'wide', 'tall', 'shear', 'shearl', 'flip', 'flop', 'swap'];
LA.NAMED = NAMED;
const figM = (m, r = 5) => ({ r, m, shape: 'F', basis: true });
Q.whichM = R => { const ks = LA.shuffle(R, NAMED).slice(0, 4), m = LA.MOVES[ks[0]].m; return mk(R, 'whichM', ['The grid was moved like this. The red arrow is where î landed, the green arrow where ĵ landed. Which matrix did it?', '网格被变成了这样。红箭头是 î 落到的位置，绿箭头是 ĵ 落到的位置。这是哪个矩阵做的？'], figM(m),
  LA.ms(m), ks.slice(1).map(k => LA.ms(LA.MOVES[k].m)), [`î landed on ${LA.vs(LA.cols(m)[0])}: that is the first column. ĵ landed on ${LA.vs(LA.cols(m)[1])}: that is the second column. So the matrix is ${LA.ms(m)}.`, `î 落在 ${LA.vs(LA.cols(m)[0])}，这是第一列；ĵ 落在 ${LA.vs(LA.cols(m)[1])}，这是第二列。所以矩阵是 ${LA.ms(m)}。`]); };
Q.whichPic = R => { const ks = LA.shuffle(R, NAMED).slice(0, 4), order = LA.shuffle(R, [0, 1, 2, 3]), m = LA.MOVES[ks[0]].m; return { k: 'whichPic', q: [`Which picture shows what the matrix ${LA.ms(m)} does to the letter F? The dashed outline is the F before the move.`, `矩阵 ${LA.ms(m)} 会把字母 F 变成哪幅图？虚线是变换之前的 F。`], fig: null, mat: m,
  /* every picture shows the F before the move too, and is wide enough that no moved F is cut off */
  opts: order.map(i => ({ fig: { ...figM(LA.MOVES[ks[i]].m, 7), ghost: { m: LA.I, shape: 'F' } } })), a: order.indexOf(0),
  why: [`${LA.ms(m)} is written row by row. Read its columns: î goes to ${LA.vs(LA.cols(m)[0])} and ĵ goes to ${LA.vs(LA.cols(m)[1])}. Everything else follows the grid. That is: ${LA.MOVES[ks[0]].n[0].toLowerCase()}.`, `${LA.ms(m)} 是一行一行写的。看它的两列：î 去了 ${LA.vs(LA.cols(m)[0])}，ĵ 去了 ${LA.vs(LA.cols(m)[1])}，其余的点跟着网格走。也就是：${LA.MOVES[ks[0]].n[1]}。`] }; };
Q.matvec = R => { const m = mat(R, 2), v = vnz(R, 3), r = LA.ap(m, v), [i, j] = LA.cols(m); return mk(R, 'matvec', [`The matrix ${LA.ms(m)} is applied to the arrow ${LA.vs(v)}. Where does it land?`, `把矩阵 ${LA.ms(m)} 作用在箭头 ${LA.vs(v)} 上，它落在哪里？`], null,
  LA.vs(r), [LA.vs(LA.ap(LA.M(m[0], m[1]), v)), LA.vs([m[0][0] * v[0], m[1][1] * v[1]]), LA.vs(LA.add(i, j)), ...near(R, r)], [`Take ${LA.fmt(v[0])} of the first column and ${LA.fmt(v[1])} of the second: ${LA.fmt(v[0])}·${LA.vs(i)} + ${LA.fmt(v[1])}·${LA.vs(j)} = ${LA.vs(r)}.`, `取 ${LA.fmt(v[0])} 份第一列，${LA.fmt(v[1])} 份第二列：${LA.fmt(v[0])}·${LA.vs(i)} + ${LA.fmt(v[1])}·${LA.vs(j)} = ${LA.vs(r)}。`]); };
Q.prod = R => { let A, B; do { A = mat(R, 2); B = mat(R, 2); } while (LA.meq(LA.mm(A, B), LA.mm(B, A))); const r = LA.mm(A, B); return mk(R, 'prod', [`A = ${LA.ms(A)} and B = ${LA.ms(B)}. What is AB?`, `A = ${LA.ms(A)}，B = ${LA.ms(B)}。AB 是多少？`], null,
  LA.ms(r), [LA.ms(LA.mm(B, A)), LA.ms(A.map((row, i) => row.map((x, j) => x * B[i][j]))), LA.ms(A.map((row, i) => row.map((x, j) => x + B[i][j]))), LA.ms(r.map(row => row.map(x => -x)))], [`AB means: do B first, then A. Send each column of B through A. First column: A·${LA.vs(LA.cols(B)[0])} = ${LA.vs(LA.cols(r)[0])}. Second column: A·${LA.vs(LA.cols(B)[1])} = ${LA.vs(LA.cols(r)[1])}.`, `AB 的意思是先做 B，再做 A。把 B 的每一列送进 A：第一列 A·${LA.vs(LA.cols(B)[0])} = ${LA.vs(LA.cols(r)[0])}，第二列 A·${LA.vs(LA.cols(B)[1])} = ${LA.vs(LA.cols(r)[1])}。`]); };
Q.order = R => { const [a, b] = LA.shuffle(R, ['rot', 'wide', 'shear', 'flip', 'tall']).slice(0, 2), A = LA.MOVES[a], B = LA.MOVES[b], r = LA.mm(B.m, A.m); return mk(R, 'order', [`First: ${A.n[0].toLowerCase()}. Then: ${B.n[0].toLowerCase()}. Which single matrix does both? (${A.n[0]} is ${LA.ms(A.m)}, ${B.n[0].toLowerCase()} is ${LA.ms(B.m)}.)`, `先${A.n[1]}，再${B.n[1]}。哪一个矩阵能一步做完？（${A.n[1]}是 ${LA.ms(A.m)}，${B.n[1]}是 ${LA.ms(B.m)}。）`], null,
  LA.ms(r), [LA.ms(LA.mm(A.m, B.m)), LA.ms(A.m.map((row, i) => row.map((x, j) => x + B.m[i][j]))), LA.ms(A.m), LA.ms(B.m), LA.ms(r.map(row => row.map(x => -x)))], [`The move done first stands on the right: the answer is ${LA.ms(B.m)}·${LA.ms(A.m)} = ${LA.ms(r)}. The other order gives ${LA.ms(LA.mm(A.m, B.m))}.`, `先做的写在右边：答案是 ${LA.ms(B.m)}·${LA.ms(A.m)} = ${LA.ms(r)}。顺序反过来得到的是 ${LA.ms(LA.mm(A.m, B.m))}。`]); };
const UNDO = { rot: 'rotr', rotr: 'rot', wide: 'narrow', shear: 'shearl', shearl: 'shear', flip: 'flip', flop: 'flop', half: 'half', swap: 'swap' };
Q.inv = R => { const k = LA.pick(R, Object.keys(UNDO)), m = LA.MOVES[k].m, r = LA.MOVES[UNDO[k]].m; return mk(R, 'inv', [`${LA.ms(m)} means: ${LA.MOVES[k].n[0].toLowerCase()}. Which matrix undoes it?`, `${LA.ms(m)} 的作用是：${LA.MOVES[k].n[1]}。哪个矩阵能把它还原？`], figM(m),
  LA.ms(r), LA.shuffle(R, Object.keys(UNDO)).map(x => LA.ms(LA.MOVES[x].m)).concat(LA.ms(LA.I)), [`To undo it: ${LA.MOVES[UNDO[k]].n[0].toLowerCase()}, which is ${LA.ms(r)}. Doing one and then the other leaves everything where it was.`, `要还原，就${LA.MOVES[UNDO[k]].n[1]}，也就是 ${LA.ms(r)}。两个接连做，一切回到原位。`]); };
Q.det = R => { const m = mat(R, 4), [[a, b], [c, d]] = m, r = a * d - b * c; return mk(R, 'det', [`What is the determinant of ${LA.ms(m)}?`, `${LA.ms(m)} 的行列式是多少？`], null,
  LA.fmt(r), [LA.fmt(a * d + b * c), LA.fmt(a * b - c * d), LA.fmt(b * c - a * d), LA.fmt(a + d), LA.fmt(r + 1), LA.fmt(r - 2), LA.fmt(r + 3)], [`Down the diagonal minus the other diagonal: ${LA.fmt(a)} × ${LA.fmt(d)} − ${LA.fmt(b)} × ${LA.fmt(c)} = ${LA.fmt(r)}.`, `主对角线相乘，减去另一条对角线相乘：${LA.fmt(a)} × ${LA.fmt(d)} − ${LA.fmt(b)} × ${LA.fmt(c)} = ${LA.fmt(r)}。`]); };
Q.detMean = R => { const d = LA.pick(R, [3, -3, 2, -2, 0, .5, -1, 1]), n = Math.abs(d), O = [[`Every area becomes ${n} times as large, and the plane is not flipped`, `所有面积变成 ${n} 倍，平面没有翻面`], [`Every area becomes ${n} times as large, and the plane is flipped over`, `所有面积变成 ${n} 倍，平面翻了面`], ['The whole plane is squashed onto a line or a point', '整个平面被压成一条线或一个点'], [`Every length becomes ${n} times as long`, `所有长度变成 ${n} 倍`]],
  right = d === 0 ? 2 : d > 0 ? 0 : 1, order = LA.shuffle(R, [0, 1, 2, 3]); return { k: 'detMean', q: [`A matrix has determinant ${LA.fmt(d)}. What does it do?`, `一个矩阵的行列式是 ${LA.fmt(d)}。它做了什么？`], fig: null, opts: order.map(i => ({ s: O[i] })), a: order.indexOf(right),
    why: d === 0 ? ['Determinant 0 means area 0: everything is squashed flat, and no matrix can undo that.', '行列式为 0 就是面积为 0：一切都被压扁了，没有哪个矩阵能把它还原。'] : [`The size of the determinant is the area factor (${n}). Its sign says whether the plane was flipped: ${d > 0 ? 'positive, so not flipped' : 'negative, so flipped'}. It is about area, not length.`, `行列式的大小是面积倍数（${n}），正负号说明有没有翻面：${d > 0 ? '是正的，没有翻面' : '是负的，翻了面'}。它说的是面积，不是长度。`] }; };
Q.dot = R => { const u = vnz(R), v = vnz(R), r = LA.dot(u, v); return mk(R, 'dot', [`What is ${LA.vs(u)} · ${LA.vs(v)}?`, `${LA.vs(u)} · ${LA.vs(v)} 等于多少？`], null,
  LA.fmt(r), [LA.fmt(u[0] * v[1] + u[1] * v[0]), LA.fmt(u[0] * v[0] - u[1] * v[1]), LA.fmt(u[0] + v[0] + u[1] + v[1]), LA.fmt(r + 2), LA.fmt(r - 1), LA.fmt(-r - 3)], [`Multiply matching parts and add: ${LA.fmt(u[0])} × ${LA.fmt(v[0])} + ${LA.fmt(u[1])} × ${LA.fmt(v[1])} = ${LA.fmt(r)}. The answer is one number, not an arrow.`, `对应的分量相乘再相加：${LA.fmt(u[0])} × ${LA.fmt(v[0])} + ${LA.fmt(u[1])} × ${LA.fmt(v[1])} = ${LA.fmt(r)}。结果是一个数，不是箭头。`]); };
Q.perp = R => { let u; do u = vnz(R, 3); while (!u[0] || !u[1] || Math.abs(u[0]) === Math.abs(u[1])); const k = LA.pick(R, [1, -1]), r = [-k * u[1], k * u[0]]; return mk(R, 'perp', [`Which arrow is at a right angle to ${LA.vs(u)}?`, `哪个箭头和 ${LA.vs(u)} 垂直？`], { r: 5, vecs: [{ v: u, c: 'u' }] },
  LA.vs(r), [LA.vs([u[1], u[0]]), LA.vs([-u[0], -u[1]]), LA.vs([u[0], -u[1]]), LA.vs([-u[0], u[1]])], [`Check with the dot product: ${LA.vs(u)} · ${LA.vs(r)} = ${LA.fmt(u[0] * r[0])} + ${LA.fmt(u[1] * r[1])} = 0. Zero means a right angle. The trick: swap the two numbers and change one sign.`, `用点积检查：${LA.vs(u)} · ${LA.vs(r)} = ${LA.fmt(u[0] * r[0])} + ${LA.fmt(u[1] * r[1])} = 0。点积为 0 就是垂直。窍门：把两个数对调，再改一个的正负号。`]); };
Q.proj = R => { const u = LA.pick(R, [[1, 0], [0, 1], [2, 0], [0, 3], [1, 1], [1, -1]]); let v; do v = vnz(R); while ((u[0] && u[1] && (v[0] + v[1]) % 2) || LA.par(u, v)); const r = LA.proj(v, u); return mk(R, 'proj', [`Light shines straight onto the line through ${LA.vs(u)}. What shadow does the arrow ${LA.vs(v)} leave on that line?`, `光垂直照向过 ${LA.vs(u)} 的那条直线。箭头 ${LA.vs(v)} 在这条线上留下的影子是什么？`], { r: 5, lines: [{ a: LA.mul(-9, u), b: LA.mul(9, u), c: 'g' }], vecs: [{ v, c: 'v', lab: 'v' }] },
  LA.vs(r), [LA.vs(v), LA.vs(LA.sub(v, r)), LA.vs(LA.mul(2, r)), LA.vs(u), LA.vs(LA.mul(-1, r)), ...near(R, r)], [`The shadow is (u · v ÷ u · u) times u, with u = ${LA.vs(u)}: (${LA.fmt(LA.dot(u, v))} ÷ ${LA.fmt(LA.dot(u, u))}) × ${LA.vs(u)} = ${LA.vs(r)}. What is left over, ${LA.vs(LA.sub(v, r))}, is at a right angle to the line.`, `影子等于 (u · v ÷ u · u) 倍的 u，其中 u = ${LA.vs(u)}：(${LA.fmt(LA.dot(u, v))} ÷ ${LA.fmt(LA.dot(u, u))}) × ${LA.vs(u)} = ${LA.vs(r)}。剩下的那一段 ${LA.vs(LA.sub(v, r))} 和这条线垂直。`]); };
const eqn = (r, b) => { const term = (k, x, first) => !k ? '' : `${first ? (k < 0 ? '−' : '') : k < 0 ? ' − ' : ' + '}${Math.abs(k) === 1 ? '' : Math.abs(k)}${x}`, s = term(r[0], 'x', true) + term(r[1], 'y', !r[0]); return `${s || '0'} = ${LA.fmt(b)}`; };
LA.eqn = eqn;
Q.sys = R => { let m; do m = mat(R, 3); while (!LA.det(m) || m.some(r => !r[0] && !r[1])); const x = vec(R, 3), b = LA.ap(m, x); return mk(R, 'sys', [`Which x and y make both equations true?   ${eqn(m[0], b[0])}   and   ${eqn(m[1], b[1])}`, `哪一组 x 和 y 能让两个方程同时成立？   ${eqn(m[0], b[0])}   和   ${eqn(m[1], b[1])}`], null,
  `x = ${LA.fmt(x[0])}, y = ${LA.fmt(x[1])}`, [[x[1], x[0]], [-x[0], x[1]], [x[0] + 1, x[1]], [x[0], x[1] - 1], [x[0] - 1, x[1] + 1], [x[0] + 2, x[1] + 1]].map(w => `x = ${LA.fmt(w[0])}, y = ${LA.fmt(w[1])}`), [`Put them in: ${eqn(m[0], b[0])} gives ${LA.fmt(m[0][0] * x[0])} + ${LA.fmt(m[0][1] * x[1])} = ${LA.fmt(b[0])}, and ${eqn(m[1], b[1])} gives ${LA.fmt(m[1][0] * x[0])} + ${LA.fmt(m[1][1] * x[1])} = ${LA.fmt(b[1])}. Both hold.`, `代进去：${eqn(m[0], b[0])} 得 ${LA.fmt(m[0][0] * x[0])} + ${LA.fmt(m[0][1] * x[1])} = ${LA.fmt(b[0])}，${eqn(m[1], b[1])} 得 ${LA.fmt(m[1][0] * x[0])} + ${LA.fmt(m[1][1] * x[1])} = ${LA.fmt(b[1])}。两个都成立。`]); };
Q.nsol = R => { const kind = LA.pick(R, ['one', 'none', 'many']), r = [nz(R, -2, 2), nz(R, 1, 2)], k = LA.pick(R, [2, -1, 3]), c = LA.int(R, -3, 4); let m, b;
  if (kind === 'one') { do m = [r, [nz(R, -2, 2), nz(R, -2, 2)]]; while (!LA.det(m)); b = [c, LA.int(R, -3, 4)]; } else { m = [r, LA.mul(k, r)]; b = [c, kind === 'many' ? k * c : k * c + LA.pick(R, [1, 2, -2])]; }
  const O = [['Exactly one', '正好一组'], ['None', '没有'], ['Infinitely many', '无穷多组'], ['Exactly two', '正好两组']], right = ['one', 'none', 'many'].indexOf(kind), order = LA.shuffle(R, [0, 1, 2, 3]), ln = (row, bb) => row[1] ? { a: [-9, (bb + 9 * row[0]) / row[1]], b: [9, (bb - 9 * row[0]) / row[1]] } : { a: [bb / row[0], -9], b: [bb / row[0], 9] };
  return { k: 'nsol', q: [`How many solutions (x, y) are there?   ${eqn(m[0], b[0])}   and   ${eqn(m[1], b[1])}`, `有多少组解 (x, y)？   ${eqn(m[0], b[0])}   和   ${eqn(m[1], b[1])}`], fig: null, opts: order.map(i => ({ s: O[i] })), a: order.indexOf(right), figAfter: { r: 6, lines: [{ ...ln(m[0], b[0]), c: 'u' }, { ...ln(m[1], b[1]), c: 'v', dash: kind === 'many' }] },
    why: kind === 'one' ? ['Each equation is a line. These two lines have different slopes, so they cross at exactly one point.', '每个方程是一条直线。这两条线斜率不同，所以正好交于一点。'] : kind === 'none' ? [`The left side of the second equation is ${LA.fmt(k)} times the left side of the first, but the right side is not. The two lines are parallel and never meet.`, `第二个方程的左边是第一个的 ${LA.fmt(k)} 倍，右边却不是。两条线平行，永不相交。`] : [`The second equation is the first one multiplied by ${LA.fmt(k)}. It is the same line written twice, so every point on it is a solution.`, `第二个方程就是第一个乘以 ${LA.fmt(k)}，同一条直线写了两遍，线上每个点都是解。`] }; };
const EIGS = [[[2, 1], [1, 2]], [[3, 1], [0, 2]], [[1, 2], [2, 1]], [[2, 0], [0, 3]], [[4, 1], [2, 3]], [[0, 1], [1, 0]], [[1, 1], [0, 2]], [[3, 0], [1, 2]]];
LA.EIGS = EIGS; /* the theory cards keep their worked examples off these */
Q.eigv = R => { const m = LA.pick(R, EIGS), e = LA.pick(R, LA.eig(m)), g = gcd(Math.round(e.v[0]), Math.round(e.v[1])), v = LA.mul(LA.pick(R, [1, -1, 2]) / g, e.v.map(Math.round)), wrong = []; for (let i = 0; i < 40 && wrong.length < 3; i++) { const w = vnz(R, 3); if (!LA.isEig(m, w) && !wrong.some(x => LA.eq(x, w))) wrong.push(w); }
  return mk(R, 'eigv', [`The matrix ${LA.ms(m)} turns most arrows. Which arrow keeps its direction?`, `矩阵 ${LA.ms(m)} 会让大多数箭头转向。哪个箭头方向不变？`], null, LA.vs(v), wrong.map(LA.vs), [`Apply it: ${LA.ms(m)} sends ${LA.vs(v)} to ${LA.vs(LA.ap(m, v))}, which is ${LA.fmt(e.l)} times the same arrow. So ${LA.vs(v)} is an eigenvector, with eigenvalue ${LA.fmt(e.l)}.`, `算一下：${LA.ms(m)} 把 ${LA.vs(v)} 送到 ${LA.vs(LA.ap(m, v))}，正好是原箭头的 ${LA.fmt(e.l)} 倍。所以 ${LA.vs(v)} 是特征向量，特征值是 ${LA.fmt(e.l)}。`]); };
Q.eigl = R => { const m = LA.pick(R, EIGS), es = LA.eig(m), e = LA.pick(R, es), g = gcd(Math.round(e.v[0]), Math.round(e.v[1])), v = LA.mul(1 / g, e.v.map(Math.round)); return mk(R, 'eigl', [`${LA.vs(v)} is an eigenvector of ${LA.ms(m)}. What is its eigenvalue?`, `${LA.vs(v)} 是 ${LA.ms(m)} 的特征向量。对应的特征值是多少？`], null,
  LA.fmt(e.l), [...es.filter(x => x !== e).map(x => LA.fmt(x.l)), LA.fmt(LA.det(m)), LA.fmt(m[0][0] + m[1][1]), LA.fmt(e.l + 1), LA.fmt(-e.l), LA.fmt(e.l + 2), '0'], [`Apply the matrix: ${LA.vs(v)} goes to ${LA.vs(LA.ap(m, v))}. That is ${LA.fmt(e.l)} times the arrow you started with, so the eigenvalue is ${LA.fmt(e.l)}.`, `把矩阵作用上去：${LA.vs(v)} 变成 ${LA.vs(LA.ap(m, v))}，是原来的 ${LA.fmt(e.l)} 倍，所以特征值是 ${LA.fmt(e.l)}。`]); };
Q.coords = R => { let b1, b2; do { b1 = vnz(R, 2); b2 = vnz(R, 2); } while (Math.abs(LA.cross(b1, b2)) < 1 || (LA.eq(b1, [1, 0]) && LA.eq(b2, [0, 1]))); let a, b, p; do { a = nz(R, -2, 3); b = nz(R, -2, 3); p = LA.add(LA.mul(a, b1), LA.mul(b, b2)); } while (LA.eq(p, [a, b]));
  return mk(R, 'coords', [`A new grid uses the arrows b₁ = ${LA.vs(b1)} and b₂ = ${LA.vs(b2)}. On that grid, what is the address of the point ${LA.vs(p)}?`, `一张新网格用的是箭头 b₁ = ${LA.vs(b1)} 和 b₂ = ${LA.vs(b2)}。在这张网格上，点 ${LA.vs(p)} 的坐标是多少？`], { r: 6, m: LA.M(b1, b2), basis: true, pts: [{ p, c: 'w' }] }, LA.vs([a, b]), [LA.vs(p), LA.vs([b, a]), LA.vs([-a, b]), ...near(R, [a, b])], [`${LA.fmt(a)} steps of b₁ and ${LA.fmt(b)} steps of b₂: ${LA.fmt(a)}·${LA.vs(b1)} + ${LA.fmt(b)}·${LA.vs(b2)} = ${LA.vs(p)}. The point did not move; only the way of naming it changed.`, `走 ${LA.fmt(a)} 步 b₁，再走 ${LA.fmt(b)} 步 b₂：${LA.fmt(a)}·${LA.vs(b1)} + ${LA.fmt(b)}·${LA.vs(b2)} = ${LA.vs(p)}。点没有动，变的只是叫它的方式。`]); };
/* which kinds of question belong to which chapter */
LA.KINDS = { vec: ['add', 'scale', 'len'], span: ['comb', 'indep'], map: ['whichM', 'whichPic', 'matvec'], mul: ['matvec', 'prod', 'order', 'inv'], det: ['det', 'detMean'], sys: ['sys', 'nsol'], dot: ['dot', 'perp', 'proj'], eig: ['eigv', 'eigl'], basis: ['coords', 'indep'] };
LA.ORDER = ['vec', 'span', 'map', 'mul', 'det', 'sys', 'dot', 'eig', 'basis'];
/* a round of n questions from a pool of kinds, with no question asked twice */
LA.round = (seed, kinds, n) => { const R = LA.rng(seed), out = [], seen = new Set(); let bag = []; for (let tries = 0; out.length < n && tries < 200; tries++) { if (!bag.length) bag = LA.shuffle(R, kinds); const q = Q[bag.pop()](R), key = q.q[0]; if (seen.has(key)) { continue; } seen.add(key); out.push(q); } return out; };
/* the test at the end of a chapter: mostly its own kinds, plus one look back */
LA.boss = (seed, ch) => { const i = LA.ORDER.indexOf(ch), own = LA.KINDS[ch], back = i > 0 ? LA.KINDS[LA.ORDER[seed % i]] : own, qs = LA.round(seed, own, 4); return qs.concat(LA.round(seed + 7, back, 1)); };
LA.PASS = 4;

/* ---------- how far the player is; the home page of all games shows these three counts ---------- */
LA.progress = (M, chapters, nStories) => { const stops = chapters.flatMap(c => c.stops), done = stops.filter(s => (M.st || {})[s.id] > 0).length, stars = stops.reduce((a, s) => a + ((M.st || {})[s.id] || 0), 0), read = Object.keys(M.read || {}).filter(k => M.read[k]).length;
  return { done, total: stops.length, stars, starMax: stops.length * 3, read: Math.min(read, nStories), stories: nStories }; };

root.LA = LA; if (typeof module !== 'undefined') module.exports = LA;
})(typeof globalThis !== 'undefined' ? globalThis : this);
