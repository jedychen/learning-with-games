/* Theory cards for chapters 7 to 9: the dot product, eigenvectors, other bases. The shape of a card is described in theory.js. */
(function () {
'use strict';
const { add, sub, mul, dot, len, ap, mm, M, det, inv, fmt, vs, cols, zero, solve2, eig, isEig, stretch, proj, angle, fit, sse, pow } = LA, T = LA_THEORY, { mf } = T;
const YES = ['yes', '是'], NO = ['no', '否'];
const chain = (u, v, a, b, cu = 'u', cv = 'v') => [{ v: mul(a, u), c: cu, w: 3 }, { v: mul(b, v), from: mul(a, u), c: cv, w: 3 }];
const through = (d, c = 'g', extra = {}) => ({ a: mul(-20 / len(d), d), b: mul(20 / len(d), d), c, ...extra });
const clamp = (S, keys, n) => { for (const k of keys) S[k] = S[k].map(x => Math.max(-n, Math.min(n, x))); };
const cosOf = (u, v) => dot(u, v) / (len(u) * len(v));
/* the lines a matrix keeps, dashed */
const eigLines = m => eig(m).filter(e => !e.all).map(e => through(e.v, 'g', { dash: true }));
const EIGM = [[[1, 1], [.5, 1.5]], [[1, 1], [0, 1]], [[0, -1], [1, 0]], [[1.5, .5], [.5, 1.5]]], MK = [[.7, .4], [.3, .6]], DG = [[1, 1], [.5, 1.5]];

T.add(
/* ------------------------------------------------------------------ the dot product */
{ id: 'dot', ch: 'dot', n: ['The dot product', '点积'], words: ['dot', 'orthogonal'], pre: ['vecops', 'length'], next: ['angle', 'projection'],
  one: ['The dot product turns two vectors into one number that measures how much they point the same way. It is zero exactly at a right angle.', '点积把两个向量变成一个数，衡量它们在多大程度上指向同一个方向。恰好垂直时，点积为零。'],
  def: [
    ['For `u = (u₁, u₂)` and `v = (v₁, v₂)`: `u · v = u₁·v₁ + u₂·v₂`. With n components, all n products are added. The result is a number, not a vector.', '对 `u = (u₁, u₂)` 和 `v = (v₁, v₂)`：`u · v = u₁·v₁ + u₂·v₂`。有 n 个分量时，把 n 个乘积全部相加。结果是一个数，不是向量。'],
    ['Geometric form: `u · v = ‖u‖·‖v‖·cos θ`, where θ is the angle between the two arrows. So the dot product is positive when θ is less than 90°, zero at 90°, and negative when θ is more than 90°.', '几何形式：`u · v = ‖u‖·‖v‖·cos θ`，θ 是两个箭头的夹角。所以夹角小于 90° 时点积为正，等于 90° 时为零，大于 90° 时为负。'],
    ['Two vectors are orthogonal (perpendicular), written u ⊥ v, when u · v = 0. The zero vector is orthogonal to every vector. In the plane, (−b, a) is always orthogonal to (a, b).', '当 u · v = 0 时，两个向量正交（垂直），记作 u ⊥ v。零向量与任何向量都正交。在平面上，(−b, a) 总是与 (a, b) 正交。'],
    ['Rules: `u · v = v · u`, `(u + w) · v = u · v + w · v`, `(k·u) · v = k·(u · v)`, and `v · v = ‖v‖²`.', '运算律：`u · v = v · u`，`(u + w) · v = u · v + w · v`，`(k·u) · v = k·(u · v)`，以及 `v · v = ‖v‖²`。'] ],
  fx: [['u · v = u₁·v₁ + u₂·v₂'], ['u · v = ‖u‖·‖v‖·cos θ'], ['v · v = ‖v‖²'], ['u ⊥ v   ⇔   u · v = 0'], ['|u · v| ≤ ‖u‖·‖v‖', ['The inequality of Cauchy and Schwarz.', '柯西和施瓦茨不等式。']], ['u · v = u₁·v₁ + u₂·v₂ + … + uₙ·vₙ', ['With n components.', '有 n 个分量时。']]],
  ex: { q: ['Let u = (4, 2), v = (1, 3) and w = (−1, 2). Find u · v, u · w and v · v.', '设 u = (4, 2)，v = (1, 3)，w = (−1, 2)。求 u · v、u · w 和 v · v。'],
    steps: [
      ['u · v = 4 × 1 + 2 × 3 = 10. Positive, so the angle between u and v is less than 90°.', 'u · v = 4 × 1 + 2 × 3 = 10。是正数，所以 u 和 v 的夹角小于 90°。'],
      ['u · w = 4 × (−1) + 2 × 2 = 0. So u and w are orthogonal.', 'u · w = 4 × (−1) + 2 × 2 = 0。所以 u 和 w 正交。'],
      ['v · v = 1 + 9 = 10, which is ‖v‖². So ‖v‖ = √10.', 'v · v = 1 + 9 = 10，这就是 ‖v‖²。所以 ‖v‖ = √10。'],
      ['A check of the rules: v + w = (0, 5), and u · (0, 5) = 10, the same as u · v + u · w = 10 + 0.', '检验一条运算律：v + w = (0, 5)，u · (0, 5) = 10，和 u · v + u · w = 10 + 0 相同。'] ],
    check: () => { const u = [4, 2], v = [1, 3], w = [-1, 2]; return [['4 × 1 + 2 × 3 = 10', `4 × 1 + 2 × 3 = ${fmt(dot(u, v))}`], ['4 × (−1) + 2 × 2 = 0', `4 × (−1) + 2 × 2 = ${fmt(dot(u, w))}`], ['1 + 9 = 10', `1 + 9 = ${fmt(dot(v, v))}`], ['(0, 5)', vs(add(v, w))], ['u · (0, 5) = 10', `u · (0, 5) = ${fmt(dot(u, add(v, w)))}`]]; } },
  why: [
    ['Why the two formulas agree: the triangle with sides u, v and u − v obeys the law of cosines, ‖u − v‖² = ‖u‖² + ‖v‖² − 2·‖u‖·‖v‖·cos θ. Computed with components, ‖u − v‖² = (u − v) · (u − v) = ‖u‖² − 2·(u · v) + ‖v‖². Comparing the two lines gives u · v = ‖u‖·‖v‖·cos θ.', '为什么两个公式一致：以 u、v、u − v 为边的三角形满足余弦定理，‖u − v‖² = ‖u‖² + ‖v‖² − 2·‖u‖·‖v‖·cos θ。用分量来算，‖u − v‖² = (u − v) · (u − v) = ‖u‖² − 2·(u · v) + ‖v‖²。两式一比较，就得到 u · v = ‖u‖·‖v‖·cos θ。'],
    ['Why zero means a right angle: for two vectors that are not zero, ‖u‖·‖v‖·cos θ is 0 only when cos θ = 0, and that happens at 90°.', '为什么点积为零就是垂直：对两个非零向量，‖u‖·‖v‖·cos θ 只有在 cos θ = 0 时才是 0，而这正是 90° 的时候。'] ],
  traps: [['The dot product cannot be chained: (u · v) · w makes no sense as a dot product, because u · v is already a number. And u · v = u · w does not force v = w, only that v − w is orthogonal to u.', '点积不能连着乘：(u · v) · w 作为点积没有意义，因为 u · v 已经是一个数了。由 u · v = u · w 也推不出 v = w，只能推出 v − w 与 u 正交。']],
  pic: { S: { u: [3, 1], v: [1, 3] }, tip: ['Drag u and v. The dashed line is at a right angle to u: on it the dot product is 0.', '拖动 u 和 v。虚线与 u 垂直：v 落在虚线上时，点积是 0。'],
    draw: S => ({ r: 6, lines: zero(S.u) ? [] : [through([-S.u[1], S.u[0]], 'g', { dash: true })], vecs: [{ v: S.u, c: 'u', lab: 'u', id: 'u' }, { v: S.v, c: 'v', lab: 'v', id: 'v' }] }),
    read: S => { const { u, v } = S, d = dot(u, v), ok = !zero(u) && !zero(v); return [['u · v', `${fmt(u[0])} × ${fmt(v[0])} + ${fmt(u[1])} × ${fmt(v[1])} = ${fmt(d)}`], ...(ok ? [['‖u‖·‖v‖·cos θ', `${fmt(len(u))} × ${fmt(len(v))} × ${fmt(cosOf(u, v))} = ${fmt(d)}`]] : []),
      [['the angle is', '夹角'], !ok ? ['not defined: one arrow is zero', '没有定义：有一个箭头是零向量'] : d > 0 ? ['less than 90°', '小于 90°'] : d < 0 ? ['more than 90°', '大于 90°'] : ['exactly 90°: orthogonal', '正好 90°：正交']]]; } } },

/* ------------------------------------------------------------------ angles */
{ id: 'angle', ch: 'dot', n: ['Angles and cosine similarity', '夹角与余弦相似度'], words: ['angle', 'similarity'], pre: ['dot'], next: ['projection'],
  one: ['Dividing the dot product by both lengths leaves the cosine of the angle between two vectors: a number from −1 to 1 that compares directions and ignores lengths.', '把点积除以两个向量的长度，剩下的是夹角的余弦：一个从 −1 到 1 的数，只比较方向，不管长短。'],
  def: [
    ['For two vectors that are not zero, `cos θ = {u · v // ‖u‖·‖v‖}`, and the angle θ lies between 0° and 180°.', '对两个非零向量，`cos θ = {u · v // ‖u‖·‖v‖}`，夹角 θ 在 0° 到 180° 之间。'],
    ['Cosine similarity is this cosine: 1 for the same direction, 0 for a right angle, −1 for opposite directions. Scaling either vector by a positive number does not change it.', '余弦相似度就是这个余弦值：方向相同是 1，垂直是 0，方向相反是 −1。把任何一个向量乘以正数，它都不变。'],
    ['With more than three components nobody can draw the angle. There the formula is the definition of the angle, and the inequality |u · v| ≤ ‖u‖·‖v‖ guarantees that the fraction lies between −1 and 1.', '分量多于三个时，夹角画不出来。这时公式本身就是夹角的定义，而不等式 |u · v| ≤ ‖u‖·‖v‖ 保证这个分数在 −1 和 1 之间。'] ],
  fx: [['cos θ = {u · v // ‖u‖·‖v‖}'], ['−1 ≤ cos θ ≤ 1'], ['cos θ = {u // ‖u‖} · {v // ‖v‖}', ['The dot product of the two unit vectors.', '两个单位向量的点积。']]],
  ex: { q: ['Find the angle between u = (3, 4) and v = (4, 3), and between u and w = (−4, 3). Does the answer change when u is doubled?', '求 u = (3, 4) 与 v = (4, 3) 的夹角，以及 u 与 w = (−4, 3) 的夹角。把 u 放大一倍，结果会变吗？'],
    steps: [
      ['u · v = 12 + 12 = 24, and both lengths are 5. So cos θ = 24 ÷ 25 = 0.96, and θ is about 16.26°.', 'u · v = 12 + 12 = 24，两个向量的长度都是 5。所以 cos θ = 24 ÷ 25 = 0.96，θ 约为 16.26°。'],
      ['u · w = −12 + 12 = 0, so cos θ = 0 and θ = 90°.', 'u · w = −12 + 12 = 0，所以 cos θ = 0，θ = 90°。'],
      ['Doubled: 2·u = (6, 8), and (6, 8) · v = 24 + 24 = 48. The lengths are 10 and 5, so cos θ = 48 ÷ 50 = 0.96. The same angle.', '放大一倍：2·u = (6, 8)，(6, 8) · v = 24 + 24 = 48。两个长度是 10 和 5，所以 cos θ = 48 ÷ 50 = 0.96。夹角不变。'] ],
    check: () => { const u = [3, 4], v = [4, 3], w = [-4, 3], u2 = mul(2, u); return [['12 + 12 = 24', `12 + 12 = ${fmt(dot(u, v))}`], ['24 ÷ 25 = 0.96', `24 ÷ 25 = ${fmt(cosOf(u, v))}`], ['16.26', fmt(angle(u, v))], ['−12 + 12 = 0', `−12 + 12 = ${fmt(dot(u, w))}`], ['θ = 90°', `θ = ${fmt(angle(u, w))}°`], ['(6, 8)', vs(u2)], ['24 + 24 = 48', `24 + 24 = ${fmt(dot(u2, v))}`], ['48 ÷ 50 = 0.96', `48 ÷ 50 = ${fmt(cosOf(u2, v))}`], ['10 and 5', `${fmt(len(u2))} and ${fmt(len(v))}`, 1]]; } },
  why: [
    ['The formula is u · v = ‖u‖·‖v‖·cos θ from the card on the dot product, solved for cos θ.', '这个公式就是点积那张卡片上的 u · v = ‖u‖·‖v‖·cos θ，把 cos θ 解了出来。'],
    ['Why lengths do not count: for k > 0, (k·u) · v = k·(u · v) and ‖k·u‖ = k·‖u‖. The factor k appears above and below the line and cancels.', '为什么长度不起作用：当 k > 0 时，(k·u) · v = k·(u · v)，‖k·u‖ = k·‖u‖。因子 k 在分子和分母里各出现一次，正好约掉。'] ],
  traps: [['A cosine is not a share of the angle. Similarity 0.5 means an angle of 60°, not half of something, and similarity 0.96 is still an angle of about 16°.', '余弦值并不是角度的比例。相似度 0.5 对应的是 60° 的夹角，并不是什么的一半；相似度 0.96 也仍然有约 16° 的夹角。']],
  pic: { S: { u: [4, 1], v: [2, 3] }, tip: ['Drag u and v. The yellow wedge is the angle between them.', '拖动 u 和 v。黄色的扇形是它们之间的夹角。'],
    draw: S => { const { u, v } = S, ok = !zero(u) && !zero(v), a = Math.atan2(u[1], u[0]); let d = Math.atan2(v[1], v[0]) - a; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
      return { r: 6, polys: ok ? [{ pts: [[0, 0], ...Array.from({ length: 25 }, (_, i) => [1.5 * Math.cos(a + d * i / 24), 1.5 * Math.sin(a + d * i / 24)])], c: 'y', o: .7 }] : [], vecs: [{ v: u, c: 'u', lab: 'u', id: 'u' }, { v, c: 'v', lab: 'v', id: 'v' }] }; },
    read: S => { const { u, v } = S; if (zero(u) || zero(v)) return [['θ', ['not defined: one arrow is zero', '没有定义：有一个箭头是零向量']], ['u · v', '0']]; return [['cos θ', `${fmt(dot(u, v))} ÷ (${fmt(len(u))} × ${fmt(len(v))}) = ${fmt(cosOf(u, v))}`], ['θ', `${fmt(angle(u, v))}°`], [['cosine similarity', '余弦相似度'], fmt(cosOf(u, v))]]; } } },

/* ------------------------------------------------------------------ projection */
{ id: 'projection', ch: 'dot', n: ['Projection: the shadow', '投影：影子'], words: ['projection'], pre: ['dot'], next: ['leastsquares'],
  one: ['The projection of v onto u is the point on the line through u that is closest to v: the part of v that goes along u.', 'v 在 u 上的投影，是 u 所在直线上离 v 最近的点，也就是 v 中沿着 u 方向的那一部分。'],
  def: [
    ['For u ≠ 0 the projection of v onto u is `p = {u · v // u · u}·u`. The number (u · v) ÷ ‖u‖ is the length of the shadow, with a minus sign when the shadow points against u.', '当 u ≠ 0 时，v 在 u 上的投影是 `p = {u · v // u · u}·u`。数 (u · v) ÷ ‖u‖ 是影子的长度；影子与 u 方向相反时带负号。'],
    ['This splits v into two parts, v = p + r: the part p lies along u, and the rest r = v − p is orthogonal to u. There is only one such splitting.', '这样就把 v 分成了两部分，v = p + r：p 沿着 u 的方向，剩下的 r = v − p 与 u 正交。这样的分法只有一种。'],
    ['p is the point of the line that is closest to v. As a matrix, projecting onto the line through u is `P = {1 // u₁² + u₂²}[u₁², u₁·u₂; u₁·u₂, u₂²]`. Projecting twice changes nothing more, P·P = P, and det P = 0.', 'p 是直线上离 v 最近的点。写成矩阵，向 u 所在直线的投影是 `P = {1 // u₁² + u₂²}[u₁², u₁·u₂; u₁·u₂, u₂²]`。投影两次和投影一次一样，P·P = P，并且 det P = 0。'] ],
  fx: [['p = {u · v // u · u}·u'], ['v = p + r,   r · u = 0'], ['‖v‖² = ‖p‖² + ‖r‖²', ['Pythagoras for the two parts.', '两部分满足勾股定理。']], ['P = {1 // u₁² + u₂²}[u₁², u₁·u₂; u₁·u₂, u₂²],   P·P = P']],
  ex: { q: ['Project v = (4, 8) onto u = (3, 1).', '求 v = (4, 8) 在 u = (3, 1) 上的投影。'],
    steps: [
      ['u · v = 3 × 4 + 1 × 8 = 20, and u · u = 9 + 1 = 10.', 'u · v = 3 × 4 + 1 × 8 = 20，u · u = 9 + 1 = 10。'],
      ['p = (20 ÷ 10)·(3, 1) = (6, 2).', 'p = (20 ÷ 10)·(3, 1) = (6, 2)。'],
      ['The rest: r = v − p = (−2, 6). It is at a right angle to u, because r · u = −6 + 6 = 0.', '剩下的部分：r = v − p = (−2, 6)。它与 u 垂直，因为 r · u = −6 + 6 = 0。'],
      ['Pythagoras: ‖v‖² = 16 + 64 = 80, and ‖p‖² + ‖r‖² = 40 + 40 = 80.', '勾股定理：‖v‖² = 16 + 64 = 80，‖p‖² + ‖r‖² = 40 + 40 = 80。'] ],
    check: () => { const u = [3, 1], v = [4, 8], p = proj(v, u), r = sub(v, p); return [['3 × 4 + 1 × 8 = 20', `3 × 4 + 1 × 8 = ${fmt(dot(u, v))}`], ['9 + 1 = 10', `9 + 1 = ${fmt(dot(u, u))}`], ['(6, 2)', vs(p)], ['(−2, 6)', vs(r)], ['−6 + 6 = 0', `−6 + 6 = ${fmt(dot(r, u))}`], ['16 + 64 = 80', `16 + 64 = ${fmt(dot(v, v))}`], ['40 + 40 = 80', `${fmt(dot(p, p))} + ${fmt(dot(r, r))} = ${fmt(dot(p, p) + dot(r, r))}`]]; } },
  why: [
    ['The formula: look for the multiple p = t·u for which the rest v − t·u is orthogonal to u. (v − t·u) · u = 0 gives u · v − t·(u · u) = 0, so t = (u · v) ÷ (u · u).', '公式的由来：要找倍数 p = t·u，使剩下的 v − t·u 与 u 正交。由 (v − t·u) · u = 0 得 u · v − t·(u · u) = 0，所以 t = (u · v) ÷ (u · u)。'],
    ['Why p is the closest point: for any other point q of the line, v − q = (v − p) + (p − q), and these two parts are orthogonal. By Pythagoras ‖v − q‖² = ‖v − p‖² + ‖p − q‖², which is more than ‖v − p‖².', '为什么 p 是最近的点：对直线上任意别的点 q，v − q = (v − p) + (p − q)，而这两部分互相正交。由勾股定理，‖v − q‖² = ‖v − p‖² + ‖p − q‖²，它比 ‖v − p‖² 大。'] ],
  traps: [['The order matters: the projection of v onto u lies on the line of u, and the projection of u onto v lies on the line of v. They are different vectors. The length of u, however, does not matter: projecting onto u or onto 5·u gives the same point.', '顺序有讲究：v 在 u 上的投影落在 u 所在的直线上，u 在 v 上的投影落在 v 所在的直线上，它们是不同的向量。但 u 的长度没有影响：往 u 上投影和往 5·u 上投影，得到的是同一个点。']],
  pic: { S: { u: [3, 1], v: [2, 4] }, tip: ['Drag v and u. The dark arrow p is the shadow of v, and the dotted arrow is the rest.', '拖动 v 和 u。深色箭头 p 是 v 的影子，点线箭头是剩下的部分。'],
    draw: S => { const p = proj(S.v, S.u); return { r: 6, lines: [through(S.u)], vecs: [{ v: sub(S.v, p), from: p, c: 't', w: 4, dash: true }, { v: p, c: 'w', lab: 'p' }, { v: S.u, c: 'u', lab: 'u', id: 'u' }, { v: S.v, c: 'v', lab: 'v', id: 'v' }] }; },
    read: S => { const { u, v } = S, p = proj(v, u), r = sub(v, p); return [['t = u · v ÷ u · u', `${fmt(dot(u, v))} ÷ ${fmt(dot(u, u))} = ${fmt(dot(u, v) / dot(u, u))}`], ['p = t·u', vs(p)], ['r = v − p', vs(r)], ['r · u', fmt(dot(r, u))]]; },
    tidy: S => { if (zero(S.u)) S.u = [1, 0]; } } },

/* ------------------------------------------------------------------ least squares */
{ id: 'leastsquares', ch: 'dot', n: ['Least squares', '最小二乘法'], words: ['leastsquares'], pre: ['projection', 'system'], next: [],
  one: ['When a system has no exact solution, least squares picks the x that brings A·x as close to b as possible: the projection of b onto everything A can reach.', '当方程组没有精确解时，最小二乘法选出让 A·x 尽量接近 b 的那个 x：也就是 b 在 A 能到达的全部结果上的投影。'],
  def: [
    ['A system A·x = b with more equations than unknowns usually has no solution. The least squares solution x* is the x that makes the squared error ‖A·x − b‖² as small as possible. That error is the sum of the squares of all the misses.', '方程比未知数多的方程组 A·x = b 通常无解。最小二乘解 x* 是使误差平方 ‖A·x − b‖² 最小的那个 x。这个误差就是所有偏差的平方和。'],
    ['x* solves the normal equations `AᵀA·x = Aᵀb`, where Aᵀ is the transpose of A: its rows are the columns of A. If the columns of A are independent, AᵀA has an inverse and x* is unique.', 'x* 满足正规方程 `AᵀA·x = Aᵀb`，其中 Aᵀ 是 A 的转置：它的各行是 A 的各列。如果 A 的各列线性无关，AᵀA 可逆，x* 是唯一的。'],
    ['Fitting a line y = k·x + c to the points (x₁, y₁), …, (xₙ, yₙ): each point gives one equation k·xᵢ + c = yᵢ. The matrix A has the column (x₁, …, xₙ) and a column of ones, and the unknowns are k and c.', '用直线 y = k·x + c 拟合点 (x₁, y₁), …, (xₙ, yₙ)：每个点给出一个方程 k·xᵢ + c = yᵢ。矩阵 A 的一列是 (x₁, …, xₙ)，另一列全是 1，未知数是 k 和 c。'] ],
  fx: [[['make ‖A·x − b‖² as small as possible', '使 ‖A·x − b‖² 尽量小']], ['AᵀA·x = Aᵀb', ['The normal equations.', '正规方程。']], ['[: Σxᵢ², Σxᵢ; Σxᵢ, n][k; c] = [Σxᵢ·yᵢ; Σyᵢ]', ['The normal equations of a line of best fit.', '拟合直线时的正规方程。']], ['k = {n·Σxᵢ·yᵢ − Σxᵢ·Σyᵢ // n·Σxᵢ² − (Σxᵢ)²},   c = {Σyᵢ − k·Σxᵢ // n}']],
  ex: { q: ['Fit a line y = k·x + c to the three points (−1, 0), (0, 2) and (1, 1).', '用直线 y = k·x + c 拟合三个点 (−1, 0)、(0, 2) 和 (1, 1)。'],
    steps: [
      ['The sums: n = 3, Σx = 0, Σy = 3, Σx² = 2, Σx·y = 0 + 0 + 1 = 1.', '各个和：n = 3，Σx = 0，Σy = 3，Σx² = 2，Σx·y = 0 + 0 + 1 = 1。'],
      ['Normal equations: `[: 2, 0; 0, 3][k; c] = [1; 3]`. So k = 0.5 and c = 1: the line is y = 0.5·x + 1.', '正规方程：`[: 2, 0; 0, 3][k; c] = [1; 3]`。所以 k = 0.5，c = 1：直线是 y = 0.5·x + 1。'],
      ['The line passes at heights 0.5, 1 and 1.5, so the misses are −0.5, 1 and −0.5. Their squares add up to 0.25 + 1 + 0.25 = 1.5.', '直线在三个位置的高度是 0.5、1 和 1.5，所以偏差是 −0.5、1 和 −0.5。它们的平方和是 0.25 + 1 + 0.25 = 1.5。'],
      ['For comparison, the line through the first and the last point, y = 0.5·x + 0.5, misses only the middle point, by 1.5. Its total is 1.5² = 2.25, which is worse.', '作为对比，经过第一个点和最后一个点的直线 y = 0.5·x + 0.5 只错过中间那个点，偏差是 1.5。它的总和是 1.5² = 2.25，更差。'] ],
    also: ['[: 2, 0; 0, 3]', '[1; 3]'],
    check: () => { const pts = [[-1, 0], [0, 2], [1, 1]], f = fit(pts), sum = g => pts.reduce((a, p) => a + g(p), 0); return [['Σx = 0', `Σx = ${fmt(sum(p => p[0]))}`], ['Σy = 3', `Σy = ${fmt(sum(p => p[1]))}`], ['Σx² = 2', `Σx² = ${fmt(sum(p => p[0] * p[0]))}`], ['0 + 0 + 1 = 1', `0 + 0 + 1 = ${fmt(sum(p => p[0] * p[1]))}`], ['k = 0.5', `k = ${fmt(f.k)}`], ['c = 1', `c = ${fmt(f.c)}`], ['0.25 + 1 + 0.25 = 1.5', `0.25 + 1 + 0.25 = ${fmt(f.sse)}`], ['1.5² = 2.25', `1.5² = ${fmt(sse(pts, [-1, 0], [1, 1]))}`], ['−0.5, 1 and −0.5', pts.map(p => fmt(p[1] - f.k * p[0] - f.c)).join(', ').replace(/, (?=[^,]*$)/, ' and '), 1]]; } },
  why: [
    ['The vectors A·x that can be reached form the column space of A, a flat piece inside the space of all data vectors. The point of it closest to b is the orthogonal projection of b. So the error b − A·x* must be orthogonal to every column of A, and written as a formula that is Aᵀ·(b − A·x*) = 0: the normal equations.', '所有能到达的向量 A·x 组成 A 的列空间，它是全体数据向量所在空间里的一个平的部分。其中离 b 最近的点，是 b 的正交投影。所以误差 b − A·x* 必须与 A 的每一列正交，写成式子就是 Aᵀ·(b − A·x*) = 0，也就是正规方程。'],
    ['Why squares: with squared misses, closest means ordinary distance, and the best answer comes from linear equations. Any other measure of the misses would need a harder method.', '为什么用平方：用偏差的平方，最接近指的就是普通的距离，而且最好的答案由线性方程给出。换成别的衡量方式，就需要更难的方法。'] ],
  traps: [['The misses are measured straight up and down, not at a right angle to the line. And a good fit says nothing about cause: it only describes the points that were given.', '偏差是沿竖直方向量的，不是沿垂直于直线的方向量的。另外，拟合得好并不说明因果关系：它只是在描述给定的那些点。']],
  pic: { S: { a: [-3, -1], b: [0, 2], c: [3, 1] }, tip: ['Drag the three points up and down. The line of best fit follows, and the squares show the misses.', '上下拖动三个点。最合适的直线会跟着变，正方形画出的是偏差。'],
    draw: S => { const pts = [S.a, S.b, S.c], f = fit(pts), y = x => f.k * x + f.c; return { r: 6, polys: pts.map(p => { const e = Math.abs(p[1] - y(p[0])); return { pts: [p, [p[0], y(p[0])], [p[0] + e, y(p[0])], [p[0] + e, p[1]]], c: 'y', o: .6 }; }), lines: [{ a: [-9, y(-9)], b: [9, y(9)], c: 'w' }], pts: [{ p: S.a, c: 'u', id: 'a' }, { p: S.b, c: 'u', id: 'b' }, { p: S.c, c: 'u', id: 'c' }] }; },
    read: S => { const pts = [S.a, S.b, S.c], f = fit(pts); return [[['best line', '最合适的直线'], `y = ${fmt(f.k)}·x ${f.c < 0 ? '−' : '+'} ${fmt(Math.abs(f.c))}`], [['misses', '偏差'], pts.map(p => fmt(p[1] - f.k * p[0] - f.c)).join(',   ')], [['total of the squares', '正方形的总面积'], fmt(f.sse)]]; },
    tidy: S => { S.a[0] = -3; S.b[0] = 0; S.c[0] = 3; clamp(S, ['a', 'b', 'c'], 5); } } },

/* ------------------------------------------------------------------ eigenvectors */
{ id: 'eigen', ch: 'eig', n: ['Eigenvectors and eigenvalues', '特征向量与特征值'], words: ['eigenvector', 'eigenvalue'], pre: ['matvec', 'detsign'], next: ['powers', 'diagonalization'],
  one: ['An eigenvector of a matrix is a vector, not zero, that the matrix only stretches: A·v = λ·v. The number λ is its eigenvalue.', '矩阵的特征向量是一个非零向量，矩阵只把它拉长或缩短：A·v = λ·v。其中的数 λ 是对应的特征值。'],
  def: [
    ['A vector v ≠ 0 is an eigenvector of the square matrix A with the eigenvalue λ when `A·v = λ·v`. All eigenvectors for one λ, together with the zero vector, form a subspace called the eigenspace: a line through the origin, or the whole plane.', '如果 `A·v = λ·v`，非零向量 v 就是方阵 A 的特征向量，λ 是对应的特征值。属于同一个 λ 的全部特征向量，加上零向量，组成一个子空间，叫作特征空间：它是一条过原点的直线，或者整个平面。'],
    ['λ is an eigenvalue exactly when (A − λ·I)·v = 0 has a solution v ≠ 0, which means `det(A − λ·I) = 0`. This is the characteristic equation. For a 2 by 2 matrix it reads λ² − (a + d)·λ + (a·d − b·c) = 0, where a + d is called the trace of A.', 'λ 是特征值，当且仅当 (A − λ·I)·v = 0 有非零解 v，也就是 `det(A − λ·I) = 0`。这叫作特征方程。对 2 × 2 矩阵，它是 λ² − (a + d)·λ + (a·d − b·c) = 0，其中 a + d 叫作 A 的迹。'],
    ['So the two eigenvalues add up to the trace and multiply to the determinant. If (a + d)² − 4·(a·d − b·c) is positive there are two real eigenvalues, if it is zero there is one, and if it is negative there is none among the real numbers: the matrix turns every vector, as a rotation does.', '所以两个特征值之和等于迹，之积等于行列式。(a + d)² − 4·(a·d − b·c) 为正时有两个实特征值，为零时有一个，为负时没有实特征值：这时矩阵让每个向量都转了向，就像旋转那样。'],
    ['For each eigenvalue, the eigenvectors are the solutions v ≠ 0 of (A − λ·I)·v = 0. Eigenvectors for different eigenvalues are linearly independent. A symmetric matrix (b = c) always has real eigenvalues and orthogonal eigenvectors. For a triangular matrix the eigenvalues stand on the diagonal.', '对每个特征值，特征向量就是 (A − λ·I)·v = 0 的非零解。属于不同特征值的特征向量线性无关。对称矩阵（b = c）的特征值一定是实数，特征向量互相正交。三角矩阵的特征值就是对角线上的数。'] ],
  fx: [['A·v = λ·v,   v ≠ 0'], ['det(A − λ·I) = det [a − λ, b; c, d − λ] = 0'], ['λ² − (a + d)·λ + (a·d − b·c) = 0'], ['λ = {(a + d) ± √((a + d)² − 4·(a·d − b·c)) // 2}'], ['λ₁ + λ₂ = a + d,   λ₁·λ₂ = a·d − b·c', ['Sum is the trace, product is the determinant.', '和等于迹，积等于行列式。']]],
  ex: { q: ['Find the eigenvalues and eigenvectors of `A = [1, 2; 3, 2]`.', '求 `A = [1, 2; 3, 2]` 的特征值和特征向量。'],
    steps: [
      ['Trace: 1 + 2 = 3. Determinant: 1 × 2 − 2 × 3 = −4. Characteristic equation: λ² − 3·λ − 4 = 0, that is (λ − 4)·(λ + 1) = 0. So λ = 4 or λ = −1.', '迹：1 + 2 = 3。行列式：1 × 2 − 2 × 3 = −4。特征方程：λ² − 3·λ − 4 = 0，即 (λ − 4)·(λ + 1) = 0。所以 λ = 4 或 λ = −1。'],
      ['For λ = 4: `A − 4·I = [−3, 2; 3, −2]`, so −3x + 2y = 0. One solution is v = (2, 3). Check: A·(2, 3) = (8, 12), which is 4 times (2, 3).', '对 λ = 4：`A − 4·I = [−3, 2; 3, −2]`，于是 −3x + 2y = 0，一个解是 v = (2, 3)。检查：A·(2, 3) = (8, 12)，正好是 (2, 3) 的 4 倍。'],
      ['For λ = −1: `A + I = [2, 2; 3, 3]`, so x + y = 0. One solution is v = (1, −1). Check: A·(1, −1) = (−1, 1), which is −1 times (1, −1).', '对 λ = −1：`A + I = [2, 2; 3, 3]`，于是 x + y = 0，一个解是 v = (1, −1)。检查：A·(1, −1) = (−1, 1)，正好是 (1, −1) 的 −1 倍。'],
      ['The sum 4 + (−1) = 3 is the trace, and the product 4 × (−1) = −4 is the determinant.', '和 4 + (−1) = 3 等于迹，积 4 × (−1) = −4 等于行列式。'] ],
    given: [[[1, 2], [3, 2]]], also: ['(2, 3)', '(1, −1)'],
    check: () => { const A = [[1, 2], [3, 2]], e = eig(A), shift = k => [[A[0][0] - k, A[0][1]], [A[1][0], A[1][1] - k]]; return [['1 + 2 = 3', `1 + 2 = ${fmt(A[0][0] + A[1][1])}`], ['1 × 2 − 2 × 3 = −4', `1 × 2 − 2 × 3 = ${fmt(det(A))}`], ['λ = 4 or λ = −1', `λ = ${fmt(e[0].l)} or λ = ${fmt(e[1].l)}`, 1], ['[−3, 2; 3, −2]', mf(shift(4))], ['(8, 12)', vs(ap(A, [2, 3]))], ['(8, 12)', vs(mul(4, [2, 3]))], ['[2, 2; 3, 3]', mf(shift(-1))], ['(−1, 1)', vs(ap(A, [1, -1]))], ['(−1, 1)', vs(mul(-1, [1, -1]))], ['4 + (−1) = 3', `4 + (−1) = ${fmt(e[0].l + e[1].l)}`], ['4 × (−1) = −4', `4 × (−1) = ${fmt(e[0].l * e[1].l)}`]]; } },
  why: [
    ['Why the determinant appears: A·v = λ·v is the same as (A − λ·I)·v = 0 with v ≠ 0. So A − λ·I sends a vector that is not zero to zero, which means it is singular, which means its determinant is 0. Multiplying out (a − λ)·(d − λ) − b·c gives the quadratic equation.', '为什么会出现行列式：A·v = λ·v 等于说 (A − λ·I)·v = 0 且 v ≠ 0。于是 A − λ·I 把一个非零向量送到了零，说明它是奇异矩阵，也就是行列式为 0。把 (a − λ)·(d − λ) − b·c 乘开，就得到那个二次方程。'],
    ['Why eigenvectors for two different eigenvalues are independent: if they were on one line, that line would have to be stretched by two different factors at once.', '为什么属于两个不同特征值的特征向量线性无关：如果它们在同一条直线上，这条直线就得同时被拉伸成两种不同的倍数。'] ],
  traps: [['The zero vector is never an eigenvector, although A·0 = λ·0 holds for every λ. But 0 is allowed as an eigenvalue: it means that a whole line is squashed to the origin.', '零向量从来不算特征向量，尽管对任何 λ 都有 A·0 = λ·0。但 0 可以是特征值：它表示有一整条直线被压到了原点。']],
  pic: { S: { v: [2, 0], k: 0 }, tip: ['Drag v until A·v lies on the same line as v. The dashed lines are where that happens.', '拖动 v，直到 A·v 和 v 落在同一条直线上。虚线就是能做到这一点的地方。'],
    draw: S => { const m = EIGM[S.k]; return { r: 6, snap: { v: .5 }, lines: eigLines(m), vecs: [{ v: ap(m, S.v), c: 'w', lab: 'A·v' }, { v: S.v, c: 'u', lab: 'v', id: 'v' }] }; },
    read: S => { const m = EIGM[S.k], e = eig(m), on = isEig(m, S.v); return [['A', mf(m)], ['A·v', `A·${vs(S.v)} = ${vs(ap(m, S.v))}`], [['A·v on the line of v?', 'A·v 在 v 所在的直线上吗？'], on ? [`yes: A·v = ${fmt(stretch(m, S.v))}·v`, `在：A·v = ${fmt(stretch(m, S.v))}·v`] : zero(S.v) ? ['the zero vector does not count', '零向量不算'] : NO],
      [['eigenvalues', '特征值'], e.length ? e.map(x => fmt(x.l)).join(',   ') : ['none: this matrix turns every arrow', '没有：这个矩阵让每个箭头都转了向']]]; },
    btns: () => [['next', ['Try another matrix', '换一个矩阵']]], press: S => { S.k = (S.k + 1) % EIGM.length; }, tidy: S => clamp(S, ['v'], 3) } },

/* ------------------------------------------------------------------ powers and the long run */
{ id: 'powers', ch: 'eig', n: ['Powers and the long run', '矩阵的幂与长期行为'], words: ['power', 'steady'], pre: ['eigen', 'product'], next: ['diagonalization'],
  one: ['Applying a matrix again and again multiplies each eigenvector by its eigenvalue every time, so in the long run the largest eigenvalue decides everything.', '把同一个矩阵一遍遍地作用下去，每个特征向量每次都被乘以自己的特征值，所以长期来看，最大的特征值决定一切。'],
  def: [
    ['Aⁿ is the product of n copies of A, and A⁰ = I. Powers of one matrix can be multiplied in any order: `Aᵐ·Aⁿ = Aᵐ⁺ⁿ`.', 'Aⁿ 是 n 个 A 相乘，A⁰ = I。同一个矩阵的幂相乘不分先后：`Aᵐ·Aⁿ = Aᵐ⁺ⁿ`。'],
    ['If A·v = λ·v, then `Aⁿ·v = λⁿ·v`. If v₁ and v₂ are a basis of eigenvectors and x = c₁·v₁ + c₂·v₂, then `Aⁿ·x = c₁·λ₁ⁿ·v₁ + c₂·λ₂ⁿ·v₂`.', '如果 A·v = λ·v，那么 `Aⁿ·v = λⁿ·v`。如果 v₁、v₂ 是由特征向量组成的一组基，且 x = c₁·v₁ + c₂·v₂，那么 `Aⁿ·x = c₁·λ₁ⁿ·v₁ + c₂·λ₂ⁿ·v₂`。'],
    ['So when |λ₁| is larger than |λ₂| and c₁ ≠ 0, the direction of Aⁿ·x comes closer and closer to that of v₁. Parts with |λ| below 1 die out, parts with |λ| above 1 grow, and a part with λ = 1 stays as it is.', '所以当 |λ₁| 大于 |λ₂| 且 c₁ ≠ 0 时，Aⁿ·x 的方向越来越接近 v₁ 的方向。|λ| 小于 1 的部分逐渐消失，|λ| 大于 1 的部分不断增长，λ = 1 的部分保持不变。'],
    ['A steady state of A is a vector x ≠ 0 with A·x = x, an eigenvector for the eigenvalue 1. A Markov matrix has entries that are not negative and columns that each add up to 1. It always has the eigenvalue 1, and if all its entries are positive, every start with the same total drifts to the same steady state.', 'A 的稳态是满足 A·x = x 的非零向量 x，也就是特征值 1 对应的特征向量。马尔可夫矩阵的各项都不是负数，每一列加起来都等于 1。它一定有特征值 1；如果所有的项都是正数，那么总数相同的任何起点都会趋向同一个稳态。'] ],
  fx: [['Aⁿ·v = λⁿ·v'], ['Aⁿ·(c₁·v₁ + c₂·v₂) = c₁·λ₁ⁿ·v₁ + c₂·λ₂ⁿ·v₂'], ['A·x = x', ['A steady state: an eigenvector with eigenvalue 1.', '稳态：特征值为 1 的特征向量。']], ['Aⁿ = B·Dⁿ·B⁻¹', ['With the eigenvectors in the columns of B: see the card on diagonalization.', '其中 B 的各列是特征向量：见对角化那张卡片。']]],
  ex: { q: ['A town has 70 shared bikes at two stations. Each day 30% of the bikes at East end the day at West, and 40% of those at West end it at East: `A = [0.7, 0.4; 0.3, 0.6]`. All bikes start at East, x₀ = (70, 0). What happens?', '一个小镇在两个站点共有 70 辆共享单车。每天东站 30% 的车最后停在西站，西站 40% 的车最后停在东站：`A = [0.7, 0.4; 0.3, 0.6]`。开始时所有的车都在东站，x₀ = (70, 0)。接下来会怎样？'],
    steps: [
      ['Steady state: A·x = x needs as many bikes to leave East as arrive, 0.3·e = 0.4·w. With 70 bikes that is x = (40, 30). Check: A·(40, 30) = (28 + 12, 12 + 18) = (40, 30).', '稳态：A·x = x 要求离开东站的车和到达东站的车一样多，0.3·e = 0.4·w。共 70 辆车时，就是 x = (40, 30)。检查：A·(40, 30) = (28 + 12, 12 + 18) = (40, 30)。'],
      ['The other eigenvector is (1, −1): A·(1, −1) = (0.3, −0.3), so its eigenvalue is 0.3.', '另一个特征向量是 (1, −1)：A·(1, −1) = (0.3, −0.3)，所以它的特征值是 0.3。'],
      ['Split the start: (40, 30) + 30·(1, −1) = (70, 0).', '把起点拆开：(40, 30) + 30·(1, −1) = (70, 0)。'],
      ['After n days: Aⁿ·x₀ = (40, 30) + 30·0.3ⁿ·(1, −1). Day 1 gives (49, 21) and day 2 gives (42.7, 27.3). The second part shrinks to 0.3 of itself every day, so the town drifts to (40, 30).', 'n 天之后：Aⁿ·x₀ = (40, 30) + 30·0.3ⁿ·(1, −1)。第 1 天是 (49, 21)，第 2 天是 (42.7, 27.3)。第二部分每天缩小到原来的 0.3，所以小镇逐渐趋向 (40, 30)。'] ],
    given: [[[.7, .4], [.3, .6]]], also: ['(1, −1)'],
    check: () => { const A = MK, x0 = [70, 0]; return [['(40, 30)', vs(ap(A, [40, 30]))], ['(0.3, −0.3)', vs(ap(A, [1, -1]))], ['(70, 0)', vs(add([40, 30], mul(30, [1, -1])))], ['(49, 21)', vs(ap(A, x0))], ['(49, 21)', vs(add([40, 30], mul(30 * .3, [1, -1])))], ['(42.7, 27.3)', vs(ap(pow(A, 2), x0))], ['(42.7, 27.3)', vs(add([40, 30], mul(30 * .09, [1, -1])))], ['[0.7, 0.4; 0.3, 0.6]', mf(A)]]; } },
  why: [
    ['Aⁿ·v = λⁿ·v follows from using A·v = λ·v again and again: A·(A·v) = A·(λ·v) = λ·(A·v) = λ²·v, and so on. Linearity carries this over to any combination of eigenvectors.', '反复使用 A·v = λ·v 就得到 Aⁿ·v = λⁿ·v：A·(A·v) = A·(λ·v) = λ·(A·v) = λ²·v，依此类推。由线性，这对特征向量的任何组合都成立。'],
    ['Why the largest eigenvalue wins: divide by λ₁ⁿ. What is left is c₁·v₁ + c₂·(λ₂ ÷ λ₁)ⁿ·v₂, and the second part goes to zero because |λ₂ ÷ λ₁| is less than 1.', '为什么最大的特征值胜出：除以 λ₁ⁿ，剩下的是 c₁·v₁ + c₂·(λ₂ ÷ λ₁)ⁿ·v₂，而第二部分趋向零，因为 |λ₂ ÷ λ₁| 小于 1。'],
    ['Why a Markov matrix has the eigenvalue 1: its columns add up to 1, so the rows of A − I add up to the zero row. That makes A − I singular, so det(A − I) = 0.', '为什么马尔可夫矩阵有特征值 1：它的每一列加起来都是 1，所以 A − I 的各行加起来是零行。于是 A − I 是奇异矩阵，det(A − I) = 0。'] ],
  traps: [['Not every matrix settles down. With an eigenvalue larger than 1 the vectors grow without end, and a rotation keeps turning forever. A limit exists only when no eigenvalue is larger than 1 in size and nothing keeps rotating.', '不是每个矩阵都会稳定下来。有特征值大于 1 时，向量会无限增长；旋转则会永远转下去。只有当所有特征值的大小都不超过 1、并且没有持续的转动时，才会有极限。']],
  pic: { S: { p: [7, 0], n: 0 }, tip: ['Drag the blue start point, then apply A. Every start slides to the dashed line of steady states.', '拖动蓝色的起点，然后作用 A。每个起点都会滑向表示稳态的虚线。'],
    draw: S => { const xs = [S.p]; for (let k = 0; k < S.n; k++) xs.push(ap(MK, xs[k])); const tot = S.p[0] + S.p[1]; return { r: 8, lines: [through([4, 3], 'g', { dash: true })], vecs: xs.slice(1).map((x, k) => ({ v: sub(x, xs[k]), from: xs[k], c: 'w', w: 3 })), pts: [{ p: mul(tot / 7, [4, 3]), c: 't', ring: true, r: 12 }, ...xs.slice(1).map(p => ({ p, c: 'w', r: 6 })), { p: S.p, c: 'u', id: 'p' }] }; },
    read: S => { const x = ap(pow(MK, S.n), S.p), st = mul((S.p[0] + S.p[1]) / 7, [4, 3]); return [['A', mf(MK)], ['n', String(S.n)], ['Aⁿ·x₀', vs(x)], [['steady state with the same total', '总数相同的稳态'], vs(st)], [['distance still to go', '离稳态还有'], fmt(len(sub(x, st)))]]; },
    btns: S => [...(S.n < 6 ? [['more', ['Apply A once more', '再做一次 A']]] : []), ...(S.n ? [['reset', ['Start again', '从头再来']]] : [])], press: (S, id) => { S.n = id === 'more' ? S.n + 1 : 0; }, tidy: S => clamp(S, ['p'], 7) } },

/* ------------------------------------------------------------------ coordinates */
{ id: 'coordinates', ch: 'basis', n: ['Coordinates and change of basis', '坐标与换基'], words: ['coordinates', 'changebasis'], pre: ['basis', 'inverse'], next: ['diagonalization'],
  one: ['Coordinates say how much of each basis vector builds a vector. Changing the basis changes the numbers, never the vector.', '坐标说的是：搭出一个向量，每个基向量各要多少。换一组基，变的是这些数，向量本身不变。'],
  def: [
    ['Given a basis b₁, b₂, every vector v has exactly one pair of numbers with `v = c₁·b₁ + c₂·b₂`. The pair c = (c₁, c₂) is the coordinate vector of v in that basis. The usual coordinates are the ones in the standard basis î, ĵ.', '给定一组基 b₁、b₂，每个向量 v 都恰好对应一对数，使 `v = c₁·b₁ + c₂·b₂`。这对数 c = (c₁, c₂) 就是 v 在这组基下的坐标。平常说的坐标，是在标准基 î、ĵ 下的坐标。'],
    ['Write the basis vectors, in standard coordinates, as the columns of a matrix B. Then `v = B·c`: the matrix B translates coordinates in the new basis into standard ones. And `c = B⁻¹·v` translates back.', '把基向量（用标准坐标写出）作为列，排成矩阵 B。那么 `v = B·c`：矩阵 B 把新基下的坐标翻译成标准坐标；而 `c = B⁻¹·v` 把它翻译回去。'],
    ['Between two bases with the matrices B and C: a vector with the coordinates c in the first basis has the coordinates `C⁻¹·B·c` in the second.', '在矩阵分别为 B、C 的两组基之间：在第一组基下坐标为 c 的向量，在第二组基下的坐标是 `C⁻¹·B·c`。'] ],
  fx: [['v = c₁·b₁ + c₂·b₂ = B·[c₁; c₂]', ['From coordinates in the basis to the vector.', '由基下的坐标得到向量。']], ['[c₁; c₂] = B⁻¹·v', ['From the vector to its coordinates in the basis.', '由向量得到它在基下的坐标。']], ['c′ = C⁻¹·B·c', ['From one basis to another.', '从一组基换到另一组基。']]],
  ex: { q: ['The basis is b₁ = (1, 1), b₂ = (−1, 2). Find the coordinates of v = (1, 7) in it. Which vector has the coordinates (2, −1) in it?', '基是 b₁ = (1, 1)，b₂ = (−1, 2)。求 v = (1, 7) 在这组基下的坐标。在这组基下坐标是 (2, −1) 的，是哪个向量？'],
    steps: [
      ['`B = [1, −1; 1, 2]`, and det B = 1 × 2 − (−1) × 1 = 3, so b₁ and b₂ really are a basis.', '`B = [1, −1; 1, 2]`，det B = 1 × 2 − (−1) × 1 = 3，所以 b₁、b₂ 确实是一组基。'],
      ['`B⁻¹ = {1 // 3}[2, 1; −1, 1]`.', '`B⁻¹ = {1 // 3}[2, 1; −1, 1]`。'],
      ['c = B⁻¹·(1, 7): one third of (2 + 7, −1 + 7), which is (3, 2).', 'c = B⁻¹·(1, 7)：(2 + 7, −1 + 7) 的三分之一，也就是 (3, 2)。'],
      ['Check: 3·(1, 1) + 2·(−1, 2) = (3, 3) + (−2, 4) = (1, 7).', '检查：3·(1, 1) + 2·(−1, 2) = (3, 3) + (−2, 4) = (1, 7)。'],
      ['The other way: the coordinates (2, −1) belong to B·(2, −1) = 2·(1, 1) − 1·(−1, 2) = (3, 0).', '反过来：坐标 (2, −1) 对应的向量是 B·(2, −1) = 2·(1, 1) − 1·(−1, 2) = (3, 0)。'] ],
    given: [[[1, -1], [1, 2]]],
    check: () => { const B = M([1, 1], [-1, 2]), [[a, b], [c, d]] = B; return [['[1, −1; 1, 2]', mf(B)], ['1 × 2 − (−1) × 1 = 3', `1 × 2 − (−1) × 1 = ${fmt(det(B))}`], ['[2, 1; −1, 1]', mf([[d, -b], [-c, a]])], ['(3, 2)', vs(ap(inv(B), [1, 7]))], ['(3, 3)', vs(mul(3, [1, 1]))], ['(−2, 4)', vs(mul(2, [-1, 2]))], ['(1, 7)', vs(ap(B, [3, 2]))], ['(3, 0)', vs(ap(B, [2, -1]))]]; } },
  why: [
    ['v = c₁·b₁ + c₂·b₂ is exactly the product B·c: the columns of B weighted by the numbers in c. B has an inverse because basis vectors are independent, so multiplying both sides by B⁻¹ gives c = B⁻¹·v.', 'v = c₁·b₁ + c₂·b₂ 正是乘积 B·c：用 c 里的数给 B 的各列加权。因为基向量线性无关，B 可逆，两边同乘 B⁻¹ 就得到 c = B⁻¹·v。'],
    ['Nothing moves in a change of basis. It is a translation between two languages for the same vectors, and B is the dictionary from the new language into the standard one.', '换基时没有任何东西被移动。它是描述同一批向量的两种语言之间的翻译，B 就是从新语言译成标准语言的词典。'] ],
  traps: [['A change of basis and a transformation use the same kind of matrix but mean different things. A transformation moves the vectors and keeps the grid. A change of basis keeps the vectors and swaps the grid.', '换基和变换用的是同一类矩阵，含义却不同。变换移动向量，网格不变；换基保持向量不动，换掉的是网格。']],
  pic: { S: { a: [1, 1], b: [-1, 2], p: [1, 4] }, tip: ['Drag the dark point, or the two basis arrows. The point has two addresses: one on the paper grid, one on the blue grid.', '拖动深色的点，或者拖动两个基向量。这个点有两个地址：一个在纸的网格上，一个在蓝色网格上。'],
    draw: S => { const B = M(S.a, S.b), s = solve2(B, S.p); return { r: 7, m: B, vecs: [...(s.kind === 'one' ? chain(S.a, S.b, s.x[0], s.x[1]) : []), { v: S.a, c: 'u', lab: 'b₁', id: 'a' }, { v: S.b, c: 'v', lab: 'b₂', id: 'b' }], pts: [{ p: S.p, c: 'w', id: 'p' }] }; },
    read: S => { const B = M(S.a, S.b), v = inv(B); return [[['standard coordinates', '标准坐标'], vs(S.p)], [['coordinates in the basis b₁, b₂', '在基 b₁、b₂ 下的坐标'], v ? vs(ap(v, S.p)) : ['none: b₁ and b₂ are not a basis', '没有：b₁、b₂ 不是一组基']], ['B', mf(B)], ['B⁻¹', v ? mf(v) : ['none', '没有']]]; },
    tidy: S => clamp(S, ['a', 'b'], 3) } },

/* ------------------------------------------------------------------ diagonalization */
{ id: 'diagonalization', ch: 'basis', n: ['Diagonalization', '对角化'], words: ['diagonal', 'diagonalize'], pre: ['eigen', 'coordinates'], next: ['powers'],
  one: ['In a basis of its eigenvectors a matrix becomes diagonal: it only stretches along the grid lines, and its powers become easy.', '在由特征向量组成的基下，矩阵变成对角矩阵：它只沿着网格线拉伸，求幂也变得容易。'],
  def: [
    ['A diagonal matrix `D = [λ₁, 0; 0, λ₂]` multiplies the first coordinate by λ₁ and the second by λ₂. Its powers are `Dⁿ = [λ₁ⁿ, 0; 0, λ₂ⁿ]`, and its determinant is λ₁·λ₂.', '对角矩阵 `D = [λ₁, 0; 0, λ₂]` 把第一个坐标乘以 λ₁，把第二个坐标乘以 λ₂。它的幂是 `Dⁿ = [λ₁ⁿ, 0; 0, λ₂ⁿ]`，行列式是 λ₁·λ₂。'],
    ['One linear transformation has a different matrix in each basis. If A is its matrix in the standard basis and the columns of B are a new basis, its matrix in the new basis is `B⁻¹·A·B`. The matrices A and B⁻¹·A·B are called similar. They have the same determinant, the same trace and the same eigenvalues.', '同一个线性变换，在不同的基下有不同的矩阵。如果 A 是它在标准基下的矩阵，而 B 的各列是一组新的基，那么它在新基下的矩阵是 `B⁻¹·A·B`。A 和 B⁻¹·A·B 叫作相似矩阵，它们的行列式、迹和特征值都相同。'],
    ['A is diagonalizable when there is a basis of eigenvectors v₁, v₂. With these as the columns of B: `B⁻¹·A·B = D`, with the eigenvalues on the diagonal. The same fact reads `A = B·D·B⁻¹`, and then `Aⁿ = B·Dⁿ·B⁻¹`.', '如果存在由特征向量 v₁、v₂ 组成的一组基，A 就可以对角化。以它们为列排成 B，就有 `B⁻¹·A·B = D`，对角线上是特征值。同一件事也可以写成 `A = B·D·B⁻¹`，于是 `Aⁿ = B·Dⁿ·B⁻¹`。'],
    ['A 2 by 2 matrix with two different real eigenvalues can always be diagonalized. So can every symmetric matrix, and with orthogonal eigenvectors. Among real numbers it fails for rotations, which have no eigenvectors, and for shears such as `[1, 1; 0, 1]`, which have only one line of them.', '有两个不同实特征值的 2 × 2 矩阵一定可以对角化。对称矩阵也一定可以，而且特征向量互相正交。在实数范围内做不到的有：旋转（没有特征向量），以及 `[1, 1; 0, 1]` 这样的剪切（特征向量只占一条直线）。'] ],
  fx: [['B⁻¹·A·B = D = [λ₁, 0; 0, λ₂]', ['The columns of B are the eigenvectors v₁ and v₂.', 'B 的两列是特征向量 v₁ 和 v₂。']], ['A = B·D·B⁻¹'], ['Aⁿ = B·Dⁿ·B⁻¹ = B·[λ₁ⁿ, 0; 0, λ₂ⁿ]·B⁻¹'], ['det A = λ₁·λ₂,   a + d = λ₁ + λ₂']],
  ex: { q: ['Diagonalize `A = [1, 2; 3, 2]` and use the result to find A³.', '把 `A = [1, 2; 3, 2]` 对角化，并用结果求 A³。'],
    steps: [
      ['From the card on eigenvectors: A has the eigenvector (2, 3) with λ = 4 and the eigenvector (1, −1) with λ = −1. Put them into columns: `B = [2, 1; 3, −1]`.', '由特征向量那张卡片：A 有特征向量 (2, 3)，λ = 4；还有特征向量 (1, −1)，λ = −1。把它们排成列：`B = [2, 1; 3, −1]`。'],
      ['det B = −2 − 3 = −5, so `B⁻¹ = [0.2, 0.2; 0.6, −0.4]`.', 'det B = −2 − 3 = −5，所以 `B⁻¹ = [0.2, 0.2; 0.6, −0.4]`。'],
      ['Multiplying out gives `B⁻¹·A·B = [4, 0; 0, −1]`: the eigenvalues on the diagonal, zeros elsewhere.', '乘出来得到 `B⁻¹·A·B = [4, 0; 0, −1]`：对角线上是特征值，其余都是零。'],
      ['Powers: `D³ = [64, 0; 0, −1]`, so `A³ = B·D³·B⁻¹ = [25, 26; 39, 38]`. Multiplying A·A·A directly gives the same matrix.', '求幂：`D³ = [64, 0; 0, −1]`，所以 `A³ = B·D³·B⁻¹ = [25, 26; 39, 38]`。直接算 A·A·A 得到的是同一个矩阵。'] ],
    given: [[[1, 2], [3, 2]]], also: ['(2, 3)', '(1, −1)'],
    check: () => { const A = [[1, 2], [3, 2]], B = M([2, 3], [1, -1]), D = mm(inv(B), mm(A, B)); return [['[2, 1; 3, −1]', mf(B)], ['−2 − 3 = −5', `−2 − 3 = ${fmt(det(B))}`], ['[0.2, 0.2; 0.6, −0.4]', mf(inv(B))], ['[4, 0; 0, −1]', mf(D)], ['[64, 0; 0, −1]', mf(pow(D, 3))], ['[25, 26; 39, 38]', mf(mm(B, mm(pow(D, 3), inv(B))))], ['[25, 26; 39, 38]', mf(pow(A, 3))], ['λ = 4', `λ = ${fmt(stretch(A, [2, 3]))}`], ['λ = −1', `λ = ${fmt(stretch(A, [1, -1]))}`]]; } },
  why: [
    ['Why B⁻¹·A·B is diagonal: the columns of A·B are A·v₁ = λ₁·v₁ and A·v₂ = λ₂·v₂. Those are the columns of B, each multiplied by its eigenvalue, which is the product B·D. So A·B = B·D, and multiplying by B⁻¹ from the left gives B⁻¹·A·B = D.', '为什么 B⁻¹·A·B 是对角矩阵：A·B 的两列是 A·v₁ = λ₁·v₁ 和 A·v₂ = λ₂·v₂，也就是 B 的两列各自乘以对应的特征值，这正是乘积 B·D。所以 A·B = B·D，两边从左边乘以 B⁻¹，就得到 B⁻¹·A·B = D。'],
    ['Why B⁻¹·A·B is the same transformation in the new basis: take coordinates c in the new basis. B·c is the vector in standard coordinates, A·B·c is where it lands, and B⁻¹·A·B·c is that landing place in the new coordinates.', '为什么 B⁻¹·A·B 是同一个变换在新基下的矩阵：取新基下的坐标 c。B·c 是这个向量的标准坐标，A·B·c 是它的落点，B⁻¹·A·B·c 则是这个落点在新基下的坐标。'],
    ['Why powers become easy: (B·D·B⁻¹)·(B·D·B⁻¹) = B·D·(B⁻¹·B)·D·B⁻¹ = B·D²·B⁻¹. The inner pair cancels every time, and a diagonal matrix is raised to a power entry by entry.', '为什么求幂变得容易：(B·D·B⁻¹)·(B·D·B⁻¹) = B·D·(B⁻¹·B)·D·B⁻¹ = B·D²·B⁻¹。中间的一对每次都抵消，而对角矩阵的幂只需把对角线上的数各自乘方。'] ],
  traps: [['The order of the columns of B and of the eigenvalues in D must match: the first column of B belongs to the first number on the diagonal. And B is not unique, since every eigenvector may be scaled.', 'B 的各列和 D 里特征值的顺序必须对应：B 的第一列对应对角线上的第一个数。另外 B 不是唯一的，因为每个特征向量都可以乘以一个倍数。']],
  pic: { S: { a: [1, 0], b: [0, 1] }, tip: ['Drag b₁ and b₂ onto the two dashed lines. The dark arrows show where A sends them.', '把 b₁ 和 b₂ 拖到两条虚线上。深色箭头画出的是 A 把它们送到的地方。'],
    draw: S => ({ r: 6, m: M(S.a, S.b), lines: eigLines(DG), vecs: [{ v: ap(DG, S.a), c: 'w', w: 3 }, { v: ap(DG, S.b), c: 'w', w: 3 }, { v: S.a, c: 'u', lab: 'b₁', id: 'a' }, { v: S.b, c: 'v', lab: 'b₂', id: 'b' }] }),
    read: S => { const B = M(S.a, S.b), v = inv(B), D = v && mm(v, mm(DG, B)), diag = D && Math.abs(D[0][1]) < 1e-9 && Math.abs(D[1][0]) < 1e-9; return [['A', mf(DG)], ['B', mf(B)], ['B⁻¹·A·B', D ? mf(D) : ['none: b₁ and b₂ are not a basis', '没有：b₁、b₂ 不是一组基']], [['diagonal?', '是对角矩阵吗？'], diag ? ['yes: b₁ and b₂ are eigenvectors', '是：b₁ 和 b₂ 都是特征向量'] : NO]]; },
    tidy: S => clamp(S, ['a', 'b'], 3) } }
);
})();
