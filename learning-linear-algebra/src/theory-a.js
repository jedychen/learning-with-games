/* Theory cards for chapters 1 to 3: arrows, mixing, moves. The shape of a card is described in theory.js. */
(function () {
'use strict';
const { add, sub, mul, dot, cross, len, ap, M, det, fmt, vs, cols, zero, solve2 } = LA, T = LA_THEORY, { mf } = T;
const YES = ['yes', '是'], NO = ['no', '否'];
/* a·u then b·v, tip to tail, drawn thin */
const chain = (u, v, a, b, cu = 'u', cv = 'v') => [{ v: mul(a, u), c: cu, w: 3 }, { v: mul(b, v), from: mul(a, u), c: cv, w: 3 }];
const lattice = (u, v, r) => { const out = []; for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) { const p = add(mul(i, u), mul(j, v)); if (Math.abs(p[0]) <= r && Math.abs(p[1]) <= r) out.push(p); } return out; };
const circle = (rad, n = 48) => Array.from({ length: n }, (_, i) => [rad * Math.cos(2 * Math.PI * i / n), rad * Math.sin(2 * Math.PI * i / n)]);
const r2 = x => Math.round(x * 100) / 100;

T.add(
/* ------------------------------------------------------------------ vectors */
{ id: 'vector', ch: 'vec', n: ['Vectors', '向量'], words: ['vector', 'component'], pre: [], next: ['vecops', 'length'],
  one: ['A vector is a move with a size and a direction. In the plane it is written as two numbers: how far across and how far up.', '向量是一次有大小、有方向的移动。在平面上它写成两个数：横着走多远，竖着走多远。'],
  def: [
    ['A vector in the plane is an ordered pair of real numbers, `v = (v₁, v₂)`, also written as a column `[v₁; v₂]`. The numbers are its components: v₁ is the move along the x axis and v₂ the move along the y axis. The set of all such pairs is called ℝ².', '平面上的向量是一对有顺序的实数 `v = (v₁, v₂)`，也可以竖着写成 `[v₁; v₂]`。这两个数叫作它的分量：v₁ 是沿 x 轴的移动，v₂ 是沿 y 轴的移动。所有这样的数对组成的集合记作 ℝ²。'],
    ['Two vectors are equal exactly when their components are equal. Where the arrow is drawn does not matter: an arrow from a point P to a point Q stands for the vector Q − P, wherever P is. The zero vector `0 = (0, 0)` is the move that goes nowhere.', '两个向量相等，当且仅当它们的分量对应相等。箭头画在哪里并不重要：从点 P 画到点 Q 的箭头，代表的就是向量 Q − P，不管 P 在哪里。零向量 `0 = (0, 0)` 是原地不动的那次移动。'],
    ['Nothing here depends on there being two numbers. A vector in ℝⁿ is a list of n numbers (v₁, …, vₙ), and every rule on these cards holds for it. The plane is only the place where it can be seen.', '这些都不依赖于恰好是两个数。ℝⁿ 中的向量是 n 个数排成的一列 (v₁, …, vₙ)，这些卡片上的每条规则对它同样成立。平面只是看得见的那个例子。'] ],
  fx: [['v = (v₁, v₂) = [v₁; v₂]'], ['v = v₁·î + v₂·ĵ,   î = (1, 0),   ĵ = (0, 1)', ['Every vector is built from the two unit arrows.', '每个向量都由两个单位箭头搭成。']], ['Q − P = (q₁ − p₁, q₂ − p₂)', ['The vector that leads from the point P to the point Q.', '从点 P 走到点 Q 的向量。']]],
  ex: { q: ['Which vector leads from P = (−1, 2) to Q = (3, −1)? Where does the same vector end if it starts at (2, 5)?', '从 P = (−1, 2) 到 Q = (3, −1) 的向量是什么？同一个向量如果从 (2, 5) 出发，会落在哪里？'],
    steps: [
      ['End minus start, component by component: Q − P = (3 − (−1), −1 − 2) = (4, −3).', '终点减起点，逐个分量相减：Q − P = (3 − (−1), −1 − 2) = (4, −3)。'],
      ['Read it: 4 to the right and 3 down.', '读出来就是：向右 4，向下 3。'],
      ['Start it at (2, 5): it ends at (2 + 4, 5 − 3) = (6, 2). The arrow sits somewhere else, but it is the same vector (4, −3).', '让它从 (2, 5) 出发：终点是 (2 + 4, 5 − 3) = (6, 2)。箭头换了位置，但仍是同一个向量 (4, −3)。'] ],
    check: () => [['(4, −3)', vs(sub([3, -1], [-1, 2]))], ['(6, 2)', vs(add([2, 5], sub([3, -1], [-1, 2])))]] },
  why: [
    ['Why two numbers are enough: any move in the plane can be done as one move straight across followed by one move straight up, and for each move there is only one such pair. That is the statement v = v₁·î + v₂·ĵ, the first example of a basis.', '为什么两个数就够了：平面上的任何一次移动，都可以先横着走一段，再竖着走一段，而且每次移动只对应一组这样的数。这就是 v = v₁·î + v₂·ĵ，它是基的第一个例子。'],
    ['Why the position does not count: a vector records only the change from start to end. Because of that, adding and scaling give the same result wherever the arrows are drawn, which is what makes vectors useful for velocities, forces and steps.', '为什么位置不算数：向量只记录从起点到终点的变化。正因为如此，无论箭头画在哪里，相加和数乘的结果都一样，所以向量才适合表示速度、力和位移。'] ],
  traps: [['The same pair (3, 2) can name a point or a vector. The point is a place. The vector is the move from the origin to that place. Subtracting two points gives a vector, never a point.', '同一对数 (3, 2) 既可以表示一个点，也可以表示一个向量。点是位置，向量是从原点走到这个位置的移动。两个点相减得到的是向量，不是点。']],
  pic: { S: { v: [3, 2], p: [-4, -3] }, tip: ['Drag the tip of v. Drag the yellow dot to move the copy: it stays the same vector.', '拖动 v 的箭头尖。拖动黄色圆点可以移动副本：它始终是同一个向量。'],
    draw: S => ({ r: 6, vecs: [{ v: S.v, from: S.p, c: 'u', w: 3 }, { v: S.v, c: 'u', lab: 'v', id: 'v' }], pts: [{ p: S.p, c: 't', id: 'p' }] }),
    read: S => [['v', vs(S.v)], [['across, up', '横，竖'], `${fmt(S.v[0])}, ${fmt(S.v[1])}`], [['the copy runs', '副本的起点和终点'], `${vs(S.p)} → ${vs(add(S.p, S.v))}`], [['end minus start', '终点减起点'], vs(S.v)]] } },

/* ------------------------------------------------------------------ adding and scaling */
{ id: 'vecops', ch: 'vec', n: ['Adding and scaling vectors', '向量的加法和数乘'], words: ['addition', 'scaling', 'scalar'], pre: ['vector'], next: ['combination', 'length'],
  one: ['Vectors are added component by component and scaled by multiplying every component. All of linear algebra is built on these two operations.', '向量相加是逐个分量相加，数乘是把每个分量都乘以同一个数。整个线性代数都建立在这两种运算上。'],
  def: [
    ['For `u = (u₁, u₂)` and `v = (v₁, v₂)` the sum is `u + v = (u₁ + v₁, u₂ + v₂)`. In the picture, put the tail of v on the tip of u: the sum runs from the start of u to the end of v.', '对 `u = (u₁, u₂)` 和 `v = (v₁, v₂)`，它们的和是 `u + v = (u₁ + v₁, u₂ + v₂)`。在图上，把 v 的尾接到 u 的头上：和就是从 u 的起点到 v 的终点的箭头。'],
    ['For a real number k, called a scalar, the multiple is `k·v = (k·v₁, k·v₂)`. It lies on the same line through the origin as v, is |k| times as long, and points the opposite way when k is negative.', '对一个实数 k（叫作标量），数乘的结果是 `k·v = (k·v₁, k·v₂)`。它和 v 在同一条过原点的直线上，长度是原来的 |k| 倍；k 是负数时方向相反。'],
    ['Subtraction is built from the two: `u − v = u + (−1)·v`. It is the arrow from the tip of v to the tip of u.', '减法由这两种运算合成：`u − v = u + (−1)·v`。它是从 v 的箭头尖指向 u 的箭头尖的箭头。'] ],
  fx: [['u + v = (u₁ + v₁, u₂ + v₂)'], ['k·v = (k·v₁, k·v₂)'], ['u − v = (u₁ − v₁, u₂ − v₂)'],
    ['u + v = v + u,   (u + v) + w = u + (v + w)', ['The order and the grouping of a sum do not matter.', '相加的先后和结合方式都不影响结果。']], ['k·(u + v) = k·u + k·v,   (k + m)·v = k·v + m·v', ['Scaling can be shared out over a sum.', '数乘可以分配到和的每一项上。']]],
  ex: { q: ['Let u = (4, −1) and v = (−2, 3). Find u + v, 3·v and u − 2·v.', '设 u = (4, −1)，v = (−2, 3)。求 u + v、3·v 和 u − 2·v。'],
    steps: [
      ['u + v = (4 + (−2), −1 + 3) = (2, 2).', 'u + v = (4 + (−2), −1 + 3) = (2, 2)。'],
      ['3·v = (3 × (−2), 3 × 3) = (−6, 9).', '3·v = (3 × (−2), 3 × 3) = (−6, 9)。'],
      ['First 2·v = (−4, 6). Then u − 2·v = (4 − (−4), −1 − 6) = (8, −7).', '先算 2·v = (−4, 6)，再算 u − 2·v = (4 − (−4), −1 − 6) = (8, −7)。'] ],
    check: () => { const u = [4, -1], v = [-2, 3]; return [['(2, 2)', vs(add(u, v))], ['(−6, 9)', vs(mul(3, v))], ['(−4, 6)', vs(mul(2, v))], ['(8, −7)', vs(sub(u, mul(2, v)))]]; } },
  why: [
    ['Each rule for vectors is a rule for ordinary numbers, used in every component. For example u + v = v + u because u₁ + v₁ = v₁ + u₁ and u₂ + v₂ = v₂ + u₂. In the picture this is the parallelogram: walking u and then v, or v and then u, ends at the same corner.', '向量的每条运算律，都是普通数的运算律用在每个分量上。比如 u + v = v + u，是因为 u₁ + v₁ = v₁ + u₁，u₂ + v₂ = v₂ + u₂。在图上这就是平行四边形：先走 u 再走 v，或者先走 v 再走 u，都到达同一个顶点。'],
    ['k·(u + v) = k·u + k·v holds because k·(u₁ + v₁) = k·u₁ + k·v₁. Geometrically: enlarge a whole triangle k times and each of its sides becomes k times as long.', 'k·(u + v) = k·u + k·v 成立，是因为 k·(u₁ + v₁) = k·u₁ + k·v₁。从图形上看：把整个三角形放大 k 倍，它的每条边也都变成 k 倍。'] ],
  traps: [['Two vectors cannot be multiplied component by component to get a new arrow with a meaning in the plane. The products that exist are the scalar multiple k·v and, later, the dot product, which gives a number.', '两个向量不能逐个分量相乘来得到一个在平面上有意义的新箭头。真正存在的乘法是数乘 k·v，以及后面的点积，而点积的结果是一个数。']],
  pic: { S: { u: [3, 1], v: [1, 3], k: 2 }, tip: ['Drag the tips of u and v. The dark arrow is u + v, the grey one is k·u.', '拖动 u 和 v 的箭头尖。深色箭头是 u + v，灰色箭头是 k·u。'],
    draw: S => ({ r: 8, vecs: [{ v: mul(S.k, S.u), c: 'g', w: 3 }, { v: S.v, from: S.u, c: 'v', w: 3, dash: true }, { v: S.u, from: S.v, c: 'u', w: 3, dash: true }, { v: add(S.u, S.v), c: 'w', lab: 'u+v' }, { v: S.u, c: 'u', lab: 'u', id: 'u' }, { v: S.v, c: 'v', lab: 'v', id: 'v' }] }),
    read: S => [['u + v', `${vs(S.u)} + ${vs(S.v)} = ${vs(add(S.u, S.v))}`], ['k·u', `${fmt(S.k)}·${vs(S.u)} = ${vs(mul(S.k, S.u))}`], ['u − v', vs(sub(S.u, S.v))]],
    btns: S => [...(S.k > -3 ? [['down', ['k − 1', 'k − 1']]] : []), ...(S.k < 3 ? [['up', ['k + 1', 'k + 1']]] : [])], press: (S, id) => { S.k += id === 'up' ? 1 : -1; },
    tidy: S => { for (const k of ['u', 'v']) S[k] = S[k].map(x => Math.max(-4, Math.min(4, x))); } } },

/* ------------------------------------------------------------------ length */
{ id: 'length', ch: 'vec', n: ['Length and unit vectors', '长度和单位向量'], words: ['length', 'unitvec'], pre: ['vector', 'vecops'], next: ['dot'],
  one: ['The length of a vector is the distance from its tail to its tip, found with the theorem of Pythagoras. Dividing a vector by its length leaves a pure direction.', '向量的长度是从箭尾到箭头的距离，用勾股定理来算。把向量除以它的长度，剩下的就是纯粹的方向。'],
  def: [
    ['The length (also norm or magnitude) of `v = (v₁, v₂)` is `‖v‖ = √(v₁² + v₂²)`. It is never negative, and it is 0 only for the zero vector.', '`v = (v₁, v₂)` 的长度（也叫模或范数）是 `‖v‖ = √(v₁² + v₂²)`。它不会是负数，只有零向量的长度是 0。'],
    ['The distance between two points P and Q is the length of the vector between them, `‖Q − P‖`.', '两点 P、Q 之间的距离，就是它们之间那个向量的长度 `‖Q − P‖`。'],
    ['A unit vector has length 1. Every vector except the zero vector can be normalised: `e = v ÷ ‖v‖` points the same way as v and has length 1. So `v = ‖v‖·e`: a vector is a length times a direction.', '单位向量的长度是 1。除零向量外，每个向量都可以单位化：`e = v ÷ ‖v‖` 和 v 方向相同，长度是 1。于是 `v = ‖v‖·e`：一个向量等于长度乘以方向。'] ],
  fx: [['‖v‖ = √(v₁² + v₂²)'], ['‖k·v‖ = |k|·‖v‖'], ['e = {v // ‖v‖},   ‖e‖ = 1'], ['‖u + v‖ ≤ ‖u‖ + ‖v‖', ['The triangle inequality: a detour is never shorter than the straight way.', '三角不等式：绕路不会比直走更短。']], ['‖v‖ = √(v₁² + v₂² + … + vₙ²)', ['The same formula with n components.', '有 n 个分量时是同一个公式。']]],
  ex: { q: ['How long is v = (8, −15)? Which unit vector points the same way?', 'v = (8, −15) 有多长？和它同方向的单位向量是什么？'],
    steps: [
      ['Square the components and add: 8² + (−15)² = 64 + 225 = 289.', '把两个分量平方后相加：8² + (−15)² = 64 + 225 = 289。'],
      ['Take the square root: ‖v‖ = √289 = 17.', '开平方：‖v‖ = √289 = 17。'],
      ['Divide v by its length: `e = ({8 // 17}, −{15 // 17})`.', '用 v 除以它的长度：`e = ({8 // 17}, −{15 // 17})`。'],
      ['Check: `{64 // 289} + {225 // 289} = {289 // 289}`, so ‖e‖ = 1.', '检查：`{64 // 289} + {225 // 289} = {289 // 289}`，所以 ‖e‖ = 1。'] ],
    check: () => { const v = [8, -15]; return [['289', String(dot(v, v))], ['17', fmt(len(v))], ['1', fmt(len(mul(1 / len(v), v)))], ['64', String(v[0] * v[0])], ['225', String(v[1] * v[1])]]; } },
  why: [
    ['The components v₁ and v₂ are the two short sides of a right triangle, and the arrow is its long side. Pythagoras gives ‖v‖² = v₁² + v₂². Signs disappear because they are squared.', '分量 v₁ 和 v₂ 是一个直角三角形的两条直角边，箭头本身是斜边。由勾股定理，‖v‖² = v₁² + v₂²。正负号在平方之后就消失了。'],
    ['Scaling: ‖k·v‖ = √(k²·v₁² + k²·v₂²) = |k|·‖v‖. That is why dividing by ‖v‖ gives a length of exactly 1. The triangle inequality says in symbols that the straight arrow u + v is never longer than walking u and then v.', '数乘：‖k·v‖ = √(k²·v₁² + k²·v₂²) = |k|·‖v‖。所以除以 ‖v‖ 之后，长度正好是 1。三角不等式用式子说的是：直走的箭头 u + v，不会比先走 u 再走 v 更长。'] ],
  traps: [['‖u + v‖ is usually not ‖u‖ + ‖v‖, and ‖v‖² is not (v₁ + v₂)². Square first, then add, then take the root.', '‖u + v‖ 通常不等于 ‖u‖ + ‖v‖，‖v‖² 也不是 (v₁ + v₂)²。要先平方，再相加，最后开方。']],
  pic: { S: { v: [3, 4] }, tip: ['Drag the tip of v. The grey circle has radius 1, and the dark arrow e always ends on it.', '拖动 v 的箭头尖。灰色的圆半径是 1，深色箭头 e 总是落在圆上。'],
    draw: S => { const v = S.v, L = len(v); return { r: 6, polys: [{ pts: circle(1), c: 'g', o: .1 }], lines: [{ a: [0, 0], b: [v[0], 0], c: 'i', w: 4 }, { a: [v[0], 0], b: v, c: 'j', w: 4 }], vecs: [{ v, c: 'u', lab: 'v', id: 'v' }, ...(L ? [{ v: mul(1 / L, v), c: 'w', w: 6 }] : [])] }; },
    read: S => { const v = S.v, n = dot(v, v), L = len(v); return [['‖v‖', `√(${fmt(v[0])}² + ${fmt(v[1])}²) = √${fmt(n)} = ${fmt(L)}`], ['e = v ÷ ‖v‖', L ? vs(mul(1 / L, v)) : ['none: the zero vector has no direction', '没有：零向量没有方向']], ['‖e‖', L ? '1' : '0']]; } } },

/* ------------------------------------------------------------------ combinations and span */
{ id: 'combination', ch: 'span', n: ['Linear combinations and span', '线性组合与张成'], words: ['combination', 'span'], pre: ['vecops'], next: ['independence', 'basis', 'system'],
  one: ['A linear combination scales some vectors and adds them. The span is everything that can be reached that way.', '线性组合就是把几个向量各自数乘之后再相加。张成的空间，就是这样能到达的全部地方。'],
  def: [
    ['A linear combination of vectors v₁, …, vₖ is any vector `a₁·v₁ + a₂·v₂ + … + aₖ·vₖ`, where the numbers a₁, …, aₖ are called coefficients or weights.', '向量 v₁, …, vₖ 的线性组合，是任何形如 `a₁·v₁ + a₂·v₂ + … + aₖ·vₖ` 的向量，其中的数 a₁, …, aₖ 叫作系数或权重。'],
    ['The span of v₁, …, vₖ is the set of all their linear combinations. It always contains the zero vector (take all weights 0), and a combination of vectors from the span stays in the span. A set with these properties is called a subspace.', 'v₁, …, vₖ 张成的空间，是它们所有线性组合组成的集合。它一定包含零向量（权重全取 0），而且其中向量的线性组合仍然在其中。具有这些性质的集合叫作子空间。'],
    ['In the plane only three things can happen. The span is the single point 0 (only zero vectors), or one line through the origin (all the vectors lie on that line), or the whole plane ℝ² (at least two of them point along different lines).', '在平面上只有三种情况：张成的是原点这一个点（只有零向量），或者一条过原点的直线（所有向量都在这条线上），或者整个平面 ℝ²（至少有两个向量不在同一条直线上）。'] ],
  fx: [['a·u + b·v = (a·u₁ + b·v₁, a·u₂ + b·v₂)'], ['span{u, v} = { a·u + b·v : a, b ∈ ℝ }'], ['a·u + b·v = w   ⇔   [u₁, v₁; u₂, v₂][a; b] = [w₁; w₂]', ['Finding the weights means solving a linear system.', '求权重就是解一个线性方程组。']]],
  ex: { q: ['Let u = (1, 2) and v = (3, −1). Which weights a and b give a·u + b·v = (5, 3)?', '设 u = (1, 2)，v = (3, −1)。权重 a、b 取多少，才能使 a·u + b·v = (5, 3)？'],
    steps: [
      ['Write one equation for each component: a + 3b = 5 and 2a − b = 3.', '每个分量写一个方程：a + 3b = 5，2a − b = 3。'],
      ['From the second equation b = 2a − 3. Put it into the first: a + 3·(2a − 3) = 5, so 7a = 14 and a = 2.', '由第二个方程得 b = 2a − 3，代入第一个：a + 3·(2a − 3) = 5，所以 7a = 14，a = 2。'],
      ['Then b = 2 × 2 − 3 = 1.', '于是 b = 2 × 2 − 3 = 1。'],
      ['Check: 2·(1, 2) + 1·(3, −1) = (2, 4) + (3, −1) = (5, 3).', '检查：2·(1, 2) + 1·(3, −1) = (2, 4) + (3, −1) = (5, 3)。'] ],
    check: () => { const u = [1, 2], v = [3, -1], x = solve2(M(u, v), [5, 3]).x; return [['a = 2', `a = ${fmt(x[0])}`], ['2 × 2 − 3 = 1', `2 × 2 − 3 = ${fmt(x[1])}`], ['(2, 4)', vs(mul(2, u))], ['(5, 3)', vs(add(mul(x[0], u), mul(x[1], v)))]]; } },
  why: [
    ['Why two vectors that are not on one line reach the whole plane. The weights solve two equations whose matrix has u and v as columns. Its determinant is u₁·v₂ − u₂·v₁, which is not 0 exactly when u and v are not on one line, and then the system has exactly one solution for every target w.', '为什么不在同一条直线上的两个向量能到达整个平面：权重满足两个方程，方程的矩阵以 u、v 为列。它的行列式是 u₁·v₂ − u₂·v₁，恰好在 u、v 不共线时不为 0，这时对每个目标 w，方程组都有唯一的一组解。'],
    ['Why two vectors on one line reach only that line: if v = k·u, then a·u + b·v = (a + b·k)·u, always a multiple of u. A second arrow in the same direction adds nothing new.', '为什么共线的两个向量只能到达那条线：如果 v = k·u，那么 a·u + b·v = (a + b·k)·u，永远是 u 的倍数。方向相同的第二个箭头不会带来新的东西。'] ],
  traps: [['The span is not the region between the arrows and not the parallelogram they form. Weights may be negative or larger than 1, so the span runs on without end in every direction it has.', '张成的空间不是两个箭头之间的那块区域，也不是它们围成的平行四边形。权重可以是负数，也可以大于 1，所以它在每个方向上都无限延伸。']],
  pic: { S: { u: [2, 1], v: [-1, 2], a: 2, b: 1 }, tip: ['Drag u and v, and change the weights. The dots are every point reached with whole weights.', '拖动 u 和 v，再改变权重。小圆点是用整数权重能到达的所有点。'],
    draw: S => ({ r: 8, dots: lattice(S.u, S.v, 8), vecs: [...chain(S.u, S.v, S.a, S.b), { v: S.u, c: 'u', lab: 'u', id: 'u' }, { v: S.v, c: 'v', lab: 'v', id: 'v' }], pts: [{ p: add(mul(S.a, S.u), mul(S.b, S.v)), c: 'w' }] }),
    read: S => [['a·u + b·v', `${fmt(S.a)}·${vs(S.u)} + ${fmt(S.b)}·${vs(S.v)} = ${vs(add(mul(S.a, S.u), mul(S.b, S.v)))}`], [['span of u and v', 'u 和 v 张成的空间'], cross(S.u, S.v) ? ['the whole plane', '整个平面'] : zero(S.u) && zero(S.v) ? ['only the point (0, 0)', '只有点 (0, 0)'] : ['one line through the origin', '一条过原点的直线']]],
    btns: S => [...(S.a > -3 ? [['a-', ['a − 1', 'a − 1']]] : []), ...(S.a < 3 ? [['a+', ['a + 1', 'a + 1']]] : []), ...(S.b > -3 ? [['b-', ['b − 1', 'b − 1']]] : []), ...(S.b < 3 ? [['b+', ['b + 1', 'b + 1']]] : [])],
    press: (S, id) => { S[id[0]] += id[1] === '+' ? 1 : -1; }, tidy: S => { for (const k of ['u', 'v']) S[k] = S[k].map(x => Math.max(-3, Math.min(3, x))); } } },

/* ------------------------------------------------------------------ independence */
{ id: 'independence', ch: 'span', n: ['Linear independence', '线性无关与线性相关'], words: ['independent', 'dependent'], pre: ['combination'], next: ['basis', 'detsign'],
  one: ['Vectors are independent when none of them is a combination of the others. A dependent vector adds no new direction.', '几个向量线性无关，是指其中没有一个能由其余的组合出来。线性相关的那个向量不会带来新的方向。'],
  def: [
    ['Vectors v₁, …, vₖ are linearly independent when the only combination that gives the zero vector is the one with all weights zero: `a₁·v₁ + … + aₖ·vₖ = 0` forces a₁ = … = aₖ = 0. Otherwise they are linearly dependent.', '向量 v₁, …, vₖ 线性无关，是指要组合出零向量，只能让所有权重都为零：由 `a₁·v₁ + … + aₖ·vₖ = 0` 必然推出 a₁ = … = aₖ = 0。否则它们线性相关。'],
    ['Dependent says the same as: at least one of the vectors is a linear combination of the others. If the weight a₁ is not zero, divide by it and solve for v₁.', '线性相关的另一种说法是：至少有一个向量是其余向量的线性组合。如果权重 a₁ 不为零，就可以除以它，把 v₁ 解出来。'],
    ['For two vectors this means: dependent exactly when one is a multiple of the other, so both lie on one line through the origin. A list that contains the zero vector is always dependent. More than two vectors in the plane are always dependent.', '对两个向量来说：线性相关，当且仅当其中一个是另一个的倍数，也就是两者在同一条过原点的直线上。含有零向量的一组向量一定线性相关。平面上多于两个的向量一定线性相关。'] ],
  fx: [[['a·u + b·v = 0   only for   a = b = 0', 'a·u + b·v = 0   只在   a = b = 0   时成立'], ['The definition, for two vectors.', '两个向量时的定义。']],
    [['u, v independent   ⇔   u₁·v₂ − u₂·v₁ ≠ 0', 'u、v 线性无关   ⇔   u₁·v₂ − u₂·v₁ ≠ 0'], ['The test in the plane: the determinant of the matrix with columns u and v.', '平面上的判别法：以 u、v 为列的矩阵的行列式。']],
    [['k vectors in ℝⁿ with k > n are always dependent', 'ℝⁿ 中的 k 个向量，只要 k > n，就一定线性相关']]],
  ex: { q: ['Let u = (2, −3), v = (−4, 6) and w = (1, 5). Are u and v independent? Are u and w?', '设 u = (2, −3)，v = (−4, 6)，w = (1, 5)。u 和 v 线性无关吗？u 和 w 呢？'],
    steps: [
      ['For u and v: u₁·v₂ − u₂·v₁ = 2 × 6 − (−3) × (−4) = 12 − 12 = 0. They are dependent.', '对 u 和 v：u₁·v₂ − u₂·v₁ = 2 × 6 − (−3) × (−4) = 12 − 12 = 0，它们线性相关。'],
      ['Indeed v = −2·u, so 2·u + 1·v = (4, −6) + (−4, 6) = (0, 0), with weights that are not both zero.', '实际上 v = −2·u，所以 2·u + 1·v = (4, −6) + (−4, 6) = (0, 0)，而权重并不全为零。'],
      ['For u and w: u₁·w₂ − u₂·w₁ = 2 × 5 − (−3) × 1 = 10 + 3 = 13. Not zero, so they are independent.', '对 u 和 w：u₁·w₂ − u₂·w₁ = 2 × 5 − (−3) × 1 = 10 + 3 = 13，不为零，所以它们线性无关。'],
      ['So u and w reach the whole plane, and the three vectors u, v, w together are dependent.', '所以 u 和 w 能到达整个平面，而 u、v、w 三个向量放在一起是线性相关的。'] ],
    check: () => { const u = [2, -3], v = [-4, 6], w = [1, 5]; return [['12 − 12 = 0', `12 − 12 = ${fmt(cross(u, v))}`], ['(4, −6)', vs(mul(2, u))], ['(0, 0)', vs(add(mul(2, u), v))], ['10 + 3 = 13', `10 + 3 = ${fmt(cross(u, w))}`], ['v = −2·u', `v = ${fmt(v[0] / u[0])}·u`]]; } },
  why: [
    ['The number u₁·v₂ − u₂·v₁ is the signed area of the parallelogram with sides u and v. Area zero means the parallelogram is flat: both arrows lie on one line.', 'u₁·v₂ − u₂·v₁ 这个数，是以 u、v 为边的平行四边形的带符号面积。面积为零说明平行四边形是扁的：两个箭头在同一条直线上。'],
    ['Independence makes weights unique. If a·u + b·v = c·u + d·v, then (a − c)·u + (b − d)·v = 0, and independence forces a = c and b = d. So every point of the span has exactly one pair of weights.', '线性无关保证权重是唯一的。如果 a·u + b·v = c·u + d·v，那么 (a − c)·u + (b − d)·v = 0，由线性无关必有 a = c，b = d。所以张成空间中的每个点，都只对应一组权重。'],
    ['Three vectors in the plane are always dependent: if u and v are independent they already reach every point, so w = a·u + b·v and a·u + b·v − w = 0 with weights that are not all zero.', '平面上的三个向量一定线性相关：如果 u、v 线性无关，它们已经能到达每个点，所以 w = a·u + b·v，于是 a·u + b·v − w = 0，而权重不全为零。'] ],
  traps: [['Independence is a property of the whole list, not of one vector. And checking pairs is not enough: (1, 0), (0, 1) and (1, 1) are independent two at a time, but the three together are dependent.', '线性无关是整组向量的性质，不是某一个向量的性质。只检查两两之间也不够：(1, 0)、(0, 1)、(1, 1) 两两线性无关，但三个放在一起线性相关。']],
  pic: { S: { u: [3, 1], v: [1, 2] }, tip: ['Drag u and v. Put them on one line and the yellow parallelogram goes flat.', '拖动 u 和 v。把它们摆到同一条直线上，黄色的平行四边形就会变扁。'],
    draw: S => { const flat = !cross(S.u, S.v), d = zero(S.u) ? S.v : S.u; return { r: 6, polys: [{ pts: [[0, 0], S.u, add(S.u, S.v), S.v], c: 'y', o: .55 }], lines: flat && !zero(d) ? [{ a: mul(-20 / len(d), d), b: mul(20 / len(d), d), c: 'g', dash: true }] : [], vecs: [{ v: S.u, c: 'u', lab: 'u', id: 'u' }, { v: S.v, c: 'v', lab: 'v', id: 'v' }] }; },
    read: S => { const u = S.u, v = S.v, c = cross(u, v), k = zero(u) ? null : Math.abs(u[0]) > Math.abs(u[1]) ? v[0] / u[0] : v[1] / u[1];
      return [['u₁·v₂ − u₂·v₁', `${fmt(u[0])} × ${fmt(v[1])} − ${fmt(u[1])} × ${fmt(v[0])} = ${fmt(c)}`], [['u and v are', 'u 和 v'], c ? ['independent', '线性无关'] : ['dependent', '线性相关']],
        [['a combination that gives 0', '能组合出 0 的方式'], c ? ['only 0·u + 0·v', '只有 0·u + 0·v'] : zero(u) ? '1·u + 0·v = 0' : `${fmt(k)}·u − 1·v = 0`]]; } } },

/* ------------------------------------------------------------------ basis and dimension */
{ id: 'basis', ch: 'span', n: ['Basis and dimension', '基与维数'], words: ['basis', 'dimension'], pre: ['combination', 'independence'], next: ['coordinates', 'linearmap'],
  one: ['A basis is a smallest set of vectors that still reaches everything: independent, and spanning the space. The number of vectors in it is the dimension.', '基是仍然能到达一切的最小的一组向量：既线性无关，又张成整个空间。基里向量的个数就是维数。'],
  def: [
    ['A basis of a space V is a list of vectors that (1) is linearly independent and (2) spans V. This is the same as saying: every vector of V can be written as a combination of the basis vectors in exactly one way.', '空间 V 的一组基，是满足两个条件的一组向量：（1）线性无关；（2）张成 V。这等于说：V 中的每个向量都能写成基向量的线性组合，而且写法只有一种。'],
    ['The standard basis of the plane is î = (1, 0) and ĵ = (0, 1). Any two independent vectors of the plane form a basis as well.', '平面的标准基是 î = (1, 0) 和 ĵ = (0, 1)。平面上任意两个线性无关的向量，同样构成一组基。'],
    ['All bases of one space have the same number of vectors. That number is the dimension: dim ℝ² = 2, dim ℝⁿ = n, a line through the origin has dimension 1, and the single point {0} has dimension 0.', '同一个空间的所有基，所含向量的个数都相同。这个数就是维数：dim ℝ² = 2，dim ℝⁿ = n，过原点的直线是 1 维，只含原点的集合 {0} 是 0 维。'] ],
  fx: [[['v = c₁·b₁ + c₂·b₂   (exactly one pair c₁, c₂)', 'v = c₁·b₁ + c₂·b₂   （c₁、c₂ 只有一组）']], [['b₁, b₂ is a basis of ℝ²   ⇔   b₁₁·b₂₂ − b₁₂·b₂₁ ≠ 0', 'b₁、b₂ 是 ℝ² 的一组基   ⇔   b₁₁·b₂₂ − b₁₂·b₂₁ ≠ 0'], ['With b₁ = (b₁₁, b₁₂) and b₂ = (b₂₁, b₂₂).', '其中 b₁ = (b₁₁, b₁₂)，b₂ = (b₂₁, b₂₂)。']], ['dim span{v₁, …, vₖ} ≤ k', ['Extra vectors on a line already covered do not raise the dimension.', '落在已有方向上的多余向量不会增加维数。']]],
  ex: { q: ['Is b₁ = (2, 1), b₂ = (1, 3) a basis of the plane? If so, write w = (4, 7) in it.', 'b₁ = (2, 1)、b₂ = (1, 3) 是平面的一组基吗？如果是，把 w = (4, 7) 用它表示出来。'],
    steps: [
      ['Test: 2 × 3 − 1 × 1 = 5. Not zero, so the two vectors are independent, and two independent vectors of the plane are a basis.', '判别：2 × 3 − 1 × 1 = 5，不为零，所以这两个向量线性无关；平面上两个线性无关的向量就是一组基。'],
      ['Solve c₁·(2, 1) + c₂·(1, 3) = (4, 7), that is 2c₁ + c₂ = 4 and c₁ + 3c₂ = 7. From the first, c₂ = 4 − 2c₁. Then c₁ + 12 − 6c₁ = 7, so c₁ = 1 and c₂ = 2.', '解 c₁·(2, 1) + c₂·(1, 3) = (4, 7)，即 2c₁ + c₂ = 4，c₁ + 3c₂ = 7。由第一个方程得 c₂ = 4 − 2c₁，代入得 c₁ + 12 − 6c₁ = 7，所以 c₁ = 1，c₂ = 2。'],
      ['Check: 1·(2, 1) + 2·(1, 3) = (2, 1) + (2, 6) = (4, 7). No other pair of numbers works.', '检查：1·(2, 1) + 2·(1, 3) = (2, 1) + (2, 6) = (4, 7)。没有别的一组数能做到。'] ],
    check: () => { const b1 = [2, 1], b2 = [1, 3], x = solve2(M(b1, b2), [4, 7]).x; return [['2 × 3 − 1 × 1 = 5', `2 × 3 − 1 × 1 = ${fmt(det(M(b1, b2)))}`], ['c₁ = 1', `c₁ = ${fmt(x[0])}`], ['c₂ = 2', `c₂ = ${fmt(x[1])}`], ['(2, 6)', vs(mul(2, b2))], ['(4, 7)', vs(add(mul(x[0], b1), mul(x[1], b2)))]]; } },
  why: [
    ['Spanning gives at least one way to write each vector, and independence gives at most one (see the card on independence). Together: exactly one. These unique weights are the coordinates of the vector in that basis.', '张成保证每个向量至少有一种写法，线性无关保证至多有一种（见线性无关那张卡片）。合起来就是恰好一种。这组唯一的权重，就是向量在这组基下的坐标。'],
    ['Why every basis of the plane has two vectors: one vector spans only a line, which is too little, and three vectors of the plane are always dependent, which is too many. In general an independent list is never longer than a spanning list, and using this both ways for two bases shows that they are equally long.', '为什么平面的每组基都恰好有两个向量：一个向量只能张成一条直线，太少；平面上三个向量一定线性相关，太多。一般地，线性无关的一组向量不会比张成空间的一组向量更长，对两组基正反各用一次，就知道它们一样长。'] ],
  traps: [['A basis does not have to be at right angles, and its vectors need not have length 1. Any two vectors of the plane that are not on one line will do. Right angles and length 1 only make the arithmetic easier.', '基不一定互相垂直，基向量的长度也不一定是 1。平面上任意两个不共线的向量都可以。垂直和长度为 1 只是让计算更省事。']],
  pic: { S: { a: [2, 1], b: [-1, 2], p: [3, 4] }, tip: ['Drag b₁, b₂ and the dark point. The path shows the one way to reach the point.', '拖动 b₁、b₂ 和深色的点。折线画出的是到达这个点的唯一方式。'],
    draw: S => { const s = solve2(M(S.a, S.b), S.p); return { r: 8, dots: lattice(S.a, S.b, 8), vecs: [...(s.kind === 'one' ? chain(S.a, S.b, s.x[0], s.x[1]) : []), { v: S.a, c: 'u', lab: 'b₁', id: 'a' }, { v: S.b, c: 'v', lab: 'b₂', id: 'b' }], pts: [{ p: S.p, c: 'w', lab: 'w', id: 'p' }] }; },
    read: S => { const m = M(S.a, S.b), s = solve2(m, S.p), d = det(m); return [[['test', '判别'], `${fmt(S.a[0])} × ${fmt(S.b[1])} − ${fmt(S.a[1])} × ${fmt(S.b[0])} = ${fmt(d)}`], [['a basis?', '是一组基吗？'], d ? ['yes: independent, and they span the plane', '是：线性无关，并且张成平面'] : ['no: they span only a line or a point', '不是：只能张成一条线或一个点']],
      [['w in this basis', 'w 在这组基下'], s.kind === 'one' ? `${fmt(s.x[0])}·b₁ + ${fmt(s.x[1])}·b₂ = ${vs(S.p)}` : s.kind === 'many' ? ['many ways: not unique', '有很多种写法：不唯一'] : ['out of reach', '到不了']]]; },
    tidy: S => { for (const k of ['a', 'b']) S[k] = S[k].map(x => Math.max(-3, Math.min(3, x))); } } },

/* ------------------------------------------------------------------ linear transformations */
{ id: 'linearmap', ch: 'map', n: ['Linear transformations', '线性变换'], words: ['transformation', 'linear'], pre: ['vecops', 'basis'], next: ['matrix'],
  one: ['A linear transformation moves every vector of the plane by one rule that respects adding and scaling, so the grid stays a grid.', '线性变换按同一条规则移动平面上的每个向量，并且保持加法和数乘，所以网格仍然是网格。'],
  def: [
    ['A transformation (or map) T of the plane assigns to every vector v a vector T(v).', '平面上的变换（或映射）T，给每个向量 v 指定一个向量 T(v)。'],
    ['T is linear when for all vectors u, v and every number k: `T(u + v) = T(u) + T(v)` and `T(k·v) = k·T(v)`. In one line: `T(a·u + b·v) = a·T(u) + b·T(v)`. The image of a combination is the same combination of the images.', 'T 是线性的，是指对所有向量 u、v 和每个数 k 都有 `T(u + v) = T(u) + T(v)` 和 `T(k·v) = k·T(v)`。合成一句：`T(a·u + b·v) = a·T(u) + b·T(v)`。组合的像，等于像的同一种组合。'],
    ['What follows: T(0) = 0, so the origin stays. Straight lines go to straight lines or shrink to a point, parallel lines stay parallel, and evenly spaced points stay evenly spaced.', '由此可得：T(0) = 0，原点不动；直线变成直线或缩成一个点；平行线仍然平行；等距的点仍然等距。'] ],
  fx: [['T(u + v) = T(u) + T(v)'], ['T(k·v) = k·T(v)'], ['T(x, y) = x·T(î) + y·T(ĵ)', ['A linear map is known completely once you know where î and ĵ land.', '只要知道 î 和 ĵ 落在哪里，线性变换就完全确定了。']], ['T(x, y) = (a·x + b·y, c·x + d·y)', ['Every linear map of the plane has this form, and every map of this form is linear.', '平面上的线性变换都是这种形式，这种形式的变换也都是线性的。']]],
  ex: { q: ['Is T(x, y) = (2x + y, x − y) linear? Is S(x, y) = (x + 1, y)? Try both on u = (1, 2) and v = (3, −1).', 'T(x, y) = (2x + y, x − y) 是线性的吗？S(x, y) = (x + 1, y) 呢？用 u = (1, 2) 和 v = (3, −1) 试一试。'],
    steps: [
      ['T(u) = (2 × 1 + 2, 1 − 2) = (4, −1) and T(v) = (2 × 3 − 1, 3 + 1) = (5, 4). Their sum is (9, 3).', 'T(u) = (2 × 1 + 2, 1 − 2) = (4, −1)，T(v) = (2 × 3 − 1, 3 + 1) = (5, 4)，两者之和是 (9, 3)。'],
      ['u + v = (4, 1), and T(u + v) = (2 × 4 + 1, 4 − 1) = (9, 3). The same, as linearity demands. It holds for all vectors because the formula has only terms like a number times x or a number times y.', 'u + v = (4, 1)，T(u + v) = (2 × 4 + 1, 4 − 1) = (9, 3)。两者相同，符合线性的要求。它对所有向量都成立，因为式子里只有一个数乘以 x、一个数乘以 y 这样的项。'],
      ['S(u) + S(v) = (2, 2) + (4, −1) = (6, 1), but S(u + v) = (5, 1). Not the same. Also S(0, 0) = (1, 0), so the origin moves. S is a shift, and a shift is not linear.', 'S(u) + S(v) = (2, 2) + (4, −1) = (6, 1)，但 S(u + v) = (5, 1)，两者不同。而且 S(0, 0) = (1, 0)，原点被移动了。S 是平移，平移不是线性变换。'] ],
    given: [[[2, 1], [1, -1]]], also: ['(0, 0)'],
    check: () => { const A = [[2, 1], [1, -1]], u = [1, 2], v = [3, -1], S = p => add(p, [1, 0]); return [['(4, −1)', vs(ap(A, u))], ['(5, 4)', vs(ap(A, v))], ['(9, 3)', vs(add(ap(A, u), ap(A, v)))], ['(4, 1)', vs(add(u, v))], ['(9, 3)', vs(ap(A, add(u, v)))], ['(2, 2)', vs(S(u))], ['(6, 1)', vs(add(S(u), S(v)))], ['(5, 1)', vs(S(add(u, v)))], ['(1, 0)', vs(S([0, 0]))]]; } },
  why: [
    ['Why two landing places fix everything: v = x·î + y·ĵ, so by the two rules T(v) = x·T(î) + y·T(ĵ). With T(î) = (a, c) and T(ĵ) = (b, d) this reads T(x, y) = (a·x + b·y, c·x + d·y).', '为什么两个落点就决定了一切：v = x·î + y·ĵ，由两条规则得 T(v) = x·T(î) + y·T(ĵ)。设 T(î) = (a, c)，T(ĵ) = (b, d)，就得到 T(x, y) = (a·x + b·y, c·x + d·y)。'],
    ['Why the grid stays a grid: the grid point (m, n) = m·î + n·ĵ goes to m·T(î) + n·T(ĵ). The images form a grid again, built on the two new arrows, with straight, parallel, evenly spaced lines.', '为什么网格仍是网格：网格点 (m, n) = m·î + n·ĵ 被送到 m·T(î) + n·T(ĵ)。这些像又组成一张网格，由两个新箭头搭成，网格线依然笔直、平行、等距。'] ],
  traps: [['A formula with a constant added, with x·y, or with x² is not linear. The line y = 2x + 1 of school algebra is called linear there, but as a map of vectors it is not, because it does not send 0 to 0.', '式子里加了常数、出现 x·y 或 x² 的，都不是线性的。中学里的直线 y = 2x + 1 也叫线性，但作为向量的变换它不是，因为它没有把 0 送到 0。']],
  pic: { S: { i: [2, 1], j: [-1, 1] }, tip: ['Drag the red and the green arrow. Every grid line stays straight, parallel and evenly spaced.', '拖动红箭头和绿箭头。每条网格线都保持笔直、平行、等距。'],
    draw: S => ({ r: 6, m: M(S.i, S.j), basis: true, hi: 'i', hj: 'j', shape: 'F', pts: [{ p: add(mul(2, S.i), S.j), c: 'w' }] }),
    read: S => [['T(î)', vs(S.i)], ['T(ĵ)', vs(S.j)], ['T(2, 1) = 2·T(î) + 1·T(ĵ)', vs(add(mul(2, S.i), S.j))], ['T(0, 0)', '(0, 0)']] } },

/* ------------------------------------------------------------------ the matrix */
{ id: 'matrix', ch: 'map', n: ['A matrix: where î and ĵ land', '矩阵：î 和 ĵ 的落点'], words: ['matrix', 'column', 'identity'], pre: ['linearmap'], next: ['moves', 'matvec'],
  one: ['A matrix is the record of a linear transformation: its first column is where î lands and its second column is where ĵ lands.', '矩阵是一个线性变换的记录：第一列是 î 的落点，第二列是 ĵ 的落点。'],
  def: [
    ['A 2 by 2 matrix is a table of four numbers, `A = [a, b; c, d]`. The entry in row i and column j is written aᵢⱼ. An m by n matrix has m rows and n columns.', '2 × 2 矩阵是四个数排成的表 `A = [a, b; c, d]`。第 i 行第 j 列的数记作 aᵢⱼ。m × n 矩阵有 m 行 n 列。'],
    ['The matrix of a linear transformation T has T(î) as its first column and T(ĵ) as its second. The other way round, every matrix A defines the linear transformation that sends v to A·v. Linear transformations of the plane and 2 by 2 matrices are one thing in two notations.', '线性变换 T 的矩阵，以 T(î) 为第一列，以 T(ĵ) 为第二列。反过来，每个矩阵 A 都确定一个线性变换：把 v 送到 A·v。平面上的线性变换和 2 × 2 矩阵是同一样东西的两种写法。'],
    ['The identity matrix `I = [1, 0; 0, 1]` leaves every vector where it is. The zero matrix sends everything to 0. Matrices of the same size are added entry by entry, and a matrix is multiplied by a number entry by entry.', '单位矩阵 `I = [1, 0; 0, 1]` 让每个向量都留在原地。零矩阵把一切都送到 0。同样大小的矩阵逐项相加，矩阵乘以一个数也是逐项相乘。'] ],
  fx: [['A = [a, b; c, d]:   î ↦ [a; c],   ĵ ↦ [b; d]'], ['I = [1, 0; 0, 1],   I·v = v'], ['[a, b; c, d] + [e, f; g, h] = [a + e, b + f; c + g, d + h],   k·[a, b; c, d] = [k·a, k·b; k·c, k·d]'], ['A = [a₁ a₂ … aₙ],   aⱼ = A·eⱼ', ['With n dimensions, column j is where the j-th unit vector lands.', '在 n 维时，第 j 列是第 j 个单位向量的落点。']]],
  ex: { q: ['A transformation sends î to (3, 1) and ĵ to (−2, 4). Write its matrix. Where do (1, 1) and (2, 0) go?', '一个变换把 î 送到 (3, 1)，把 ĵ 送到 (−2, 4)。写出它的矩阵。(1, 1) 和 (2, 0) 分别被送到哪里？'],
    steps: [
      ['The columns are the landing places: `A = [3, −2; 1, 4]`.', '两列就是两个落点：`A = [3, −2; 1, 4]`。'],
      ['(1, 1) = î + ĵ lands on (3, 1) + (−2, 4) = (1, 5).', '(1, 1) = î + ĵ，落在 (3, 1) + (−2, 4) = (1, 5)。'],
      ['(2, 0) = 2·î lands on 2·(3, 1) = (6, 2).', '(2, 0) = 2·î，落在 2·(3, 1) = (6, 2)。'],
      ['Read the other way: the matrix `[0, 5; −1, 2]` sends î to (0, −1) and ĵ to (5, 2).', '反过来读：矩阵 `[0, 5; −1, 2]` 把 î 送到 (0, −1)，把 ĵ 送到 (5, 2)。'] ],
    given: [[[3, -2], [1, 4]], [[0, 5], [-1, 2]]], also: ['[0, 5; −1, 2]'],
    check: () => { const A = M([3, 1], [-2, 4]), B = [[0, 5], [-1, 2]]; return [['[3, −2; 1, 4]', mf(A)], ['(1, 5)', vs(ap(A, [1, 1]))], ['(6, 2)', vs(ap(A, [2, 0]))], ['(0, −1)', vs(cols(B)[0])], ['(5, 2)', vs(cols(B)[1])]]; } },
  why: [
    ['Because T is linear, T(x, y) = x·T(î) + y·T(ĵ). Two landing places fix everything, and two landing places are four numbers. Nothing else needs to be stored.', '因为 T 是线性的，T(x, y) = x·T(î) + y·T(ĵ)。两个落点就决定了一切，而两个落点正好是四个数，此外什么都不用记。'],
    ['Writing the landing places as columns is a choice that pays off: A·v then means x times the first column plus y times the second column, which is the next card.', '把落点写成列是一个划算的约定：这样 A·v 的意思就是 x 乘第一列加上 y 乘第二列，这是下一张卡片的内容。'] ],
  traps: [['Adding matrices is not doing one move after the other. A + B adds the landing places. Doing B and then A is the product A·B, a different operation.', '矩阵相加并不是接连做两个变换。A + B 是把落点相加。先做 B 再做 A 是乘积 A·B，那是另一种运算。']],
  pic: { S: { i: [1, 1], j: [-1, 1] }, tip: ['Drag the red arrow (where î lands) and the green arrow (where ĵ lands). They are the two columns.', '拖动红箭头（î 的落点）和绿箭头（ĵ 的落点）。它们就是矩阵的两列。'],
    draw: S => ({ r: 5, m: M(S.i, S.j), basis: true, hi: 'i', hj: 'j', shape: 'F', ghost: { m: [[1, 0], [0, 1]], shape: 'F' } }),
    read: S => [['A', mf(M(S.i, S.j))], [['first column: î lands on', '第一列：î 落在'], vs(S.i)], [['second column: ĵ lands on', '第二列：ĵ 落在'], vs(S.j)]] } },

/* ------------------------------------------------------------------ the standard moves */
{ id: 'moves', ch: 'map', n: ['Rotations, stretches, shears, reflections', '旋转、伸缩、剪切和反射'], words: ['rotation', 'shear', 'reflection'], pre: ['matrix'], next: ['product', 'determinant'],
  one: ['A handful of standard matrices do the basic moves of the plane: turn, stretch, lean and mirror. Every other matrix is a mix of them.', '几种标准矩阵完成平面上的基本动作：转、拉、斜、照镜子。其他矩阵都是它们的组合。'],
  def: [
    ['Rotation by the angle θ, counterclockwise about the origin: `R(θ) = [cos θ, −sin θ; sin θ, cos θ]`. It changes no length, no angle and no area.', '绕原点逆时针旋转角度 θ：`R(θ) = [cos θ, −sin θ; sin θ, cos θ]`。它不改变长度、角度和面积。'],
    ['Stretch by s along x and by t along y: `[s, 0; 0, t]`. With s = t everything grows evenly. Shear along x by k: `[1, k; 0, 1]`. Each point slides sideways by k times its height, and areas stay the same.', '沿 x 方向拉伸 s 倍、沿 y 方向拉伸 t 倍：`[s, 0; 0, t]`；s = t 时是均匀放大。沿 x 方向的剪切，系数为 k：`[1, k; 0, 1]`，每个点横向移动自己高度的 k 倍，面积不变。'],
    ['Reflection in the x axis: `[1, 0; 0, −1]`. In the y axis: `[−1, 0; 0, 1]`. In the line y = x: `[0, 1; 1, 0]`. In the line through the origin at the angle θ: `[cos 2θ, sin 2θ; sin 2θ, −cos 2θ]`. A reflection turns the plane over, and doing it twice changes nothing.', '关于 x 轴的反射：`[1, 0; 0, −1]`；关于 y 轴：`[−1, 0; 0, 1]`；关于直线 y = x：`[0, 1; 1, 0]`；关于过原点、倾角为 θ 的直线：`[cos 2θ, sin 2θ; sin 2θ, −cos 2θ]`。反射把平面翻了面，连做两次等于什么都没做。'] ],
  fx: [['R(θ) = [cos θ, −sin θ; sin θ, cos θ]'], ['R(90°) = [0, −1; 1, 0],   R(180°) = [−1, 0; 0, −1]'], ['R(α)·R(β) = R(α + β)', ['Turning by β and then by α is turning by α + β.', '先转 β 再转 α，就是转 α + β。']], ['[s, 0; 0, t],   [1, k; 0, 1],   [cos 2θ, sin 2θ; sin 2θ, −cos 2θ]', ['Stretch, shear, reflection.', '拉伸、剪切、反射。']]],
  ex: { q: ['Turn v = (3, 1) by 90° to the left. Then shear the same v with `[1, 2; 0, 1]`.', '把 v = (3, 1) 向左转 90°。再用 `[1, 2; 0, 1]` 对同一个 v 做剪切。'],
    steps: [
      ['For θ = 90°: cos θ = 0 and sin θ = 1, so `R = [0, −1; 1, 0]`.', '当 θ = 90° 时，cos θ = 0，sin θ = 1，所以 `R = [0, −1; 1, 0]`。'],
      ['R·v = 3·(0, 1) + 1·(−1, 0) = (−1, 3).', 'R·v = 3·(0, 1) + 1·(−1, 0) = (−1, 3)。'],
      ['Check the turn: the length was √(9 + 1) = √10 and is still √(1 + 9) = √10, and (3, 1) · (−1, 3) = −3 + 3 = 0, a right angle.', '检查这次旋转：原来的长度是 √(9 + 1) = √10，现在仍是 √(1 + 9) = √10；而 (3, 1) · (−1, 3) = −3 + 3 = 0，正好是直角。'],
      ['The shear sends v to (3 + 2 × 1, 1) = (5, 1): moved sideways by twice its height, and its height did not change.', '剪切把 v 送到 (3 + 2 × 1, 1) = (5, 1)：横向移动了高度的 2 倍，高度没有变。'] ],
    given: [[[1, 2], [0, 1]], [[0, -1], [1, 0]]],
    check: () => { const R = [[0, -1], [1, 0]], v = [3, 1]; return [['(0, 1)', vs(cols(R)[0])], ['(−1, 0)', vs(cols(R)[1])], ['(−1, 3)', vs(ap(R, v))], ['−3 + 3 = 0', `−3 + 3 = ${fmt(dot(v, ap(R, v)))}`], ['(5, 1)', vs(ap([[1, 2], [0, 1]], v))], ['[0, −1; 1, 0]', mf([[r2(Math.cos(Math.PI / 2)), -r2(Math.sin(Math.PI / 2))], [r2(Math.sin(Math.PI / 2)), r2(Math.cos(Math.PI / 2))]])]]; } },
  why: [
    ['The rotation formula: turned by θ, the arrow î = (1, 0) lands on (cos θ, sin θ). That is how cosine and sine are defined on the unit circle. The arrow ĵ is a quarter turn ahead of î, so it lands on (−sin θ, cos θ). These two landing places are the columns.', '旋转公式的由来：î = (1, 0) 转过 θ 之后落在 (cos θ, sin θ)，这正是余弦和正弦在单位圆上的定义。ĵ 比 î 超前四分之一圈，所以落在 (−sin θ, cos θ)。这两个落点就是矩阵的两列。'],
    ['The shear: î lies on the floor and stays, while ĵ = (0, 1) slides to (k, 1). The reflection in y = x swaps the two coordinates, so it swaps î and ĵ, which gives the columns (0, 1) and (1, 0).', '剪切：î 贴着地面不动，ĵ = (0, 1) 滑到 (k, 1)。关于 y = x 的反射把两个坐标对调，也就是把 î 和 ĵ 对调，于是两列是 (0, 1) 和 (1, 0)。'] ],
  traps: [['The minus sign of a rotation sits in the top right corner, in front of sin θ. With the sign in the bottom left the matrix turns the other way, clockwise.', '旋转矩阵里的负号在右上角，在 sin θ 的前面。如果负号写在左下角，矩阵就朝另一个方向转，也就是顺时针。']],
  pic: { S: { kind: 0, deg: 30, s: 2, k: 1, mir: 45 }, tip: ['Pick a kind of move and change its number. The matrix is written below.', '选一种动作，再改变它的数值。下面写着对应的矩阵。'],
    mat: S => { const c = x => r2(Math.cos(x * Math.PI / 180)), s = x => r2(Math.sin(x * Math.PI / 180)); return [[[c(S.deg), -s(S.deg)], [s(S.deg), c(S.deg)]], [[S.s, 0], [0, 1]], [[1, S.k], [0, 1]], [[c(2 * S.mir), s(2 * S.mir)], [s(2 * S.mir), -c(2 * S.mir)]]][S.kind]; },
    draw(S) { const m = this.mat(S), a = S.mir * Math.PI / 180; return { r: 5, m, basis: true, shape: 'F', ghost: { m: [[1, 0], [0, 1]], shape: 'F' }, lines: S.kind === 3 ? [{ a: [-9 * Math.cos(a), -9 * Math.sin(a)], b: [9 * Math.cos(a), 9 * Math.sin(a)], c: 'g', dash: true }] : [] }; },
    read(S) { const m = this.mat(S); return [[['move', '动作'], [['rotation', '旋转'], ['stretch along x', '沿 x 方向拉伸'], ['shear', '剪切'], ['reflection', '反射']][S.kind]], [['its number', '它的数值'], [`θ = ${S.deg}°`, `s = ${fmt(S.s)}`, `k = ${fmt(S.k)}`, [`mirror line at ${S.mir}°`, `镜面直线的倾角 ${S.mir}°`]][S.kind]], [['matrix', '矩阵'], mf(m)], [['determinant', '行列式'], fmt(r2(det(m)))]]; },
    btns: S => [['kind', [['Show a stretch', '看拉伸'], ['Show a shear', '看剪切'], ['Show a reflection', '看反射'], ['Show a rotation', '看旋转']][S.kind]],
      ...(S.kind === 0 ? [['less', ['Turn 15° back', '往回转 15°']], ['more', ['Turn 15° more', '再转 15°']]] : S.kind === 1 ? [...(S.s > .5 ? [['less', ['Narrower', '变窄']]] : []), ...(S.s < 3 ? [['more', ['Wider', '变宽']]] : [])] : S.kind === 2 ? [...(S.k > -2 ? [['less', ['Lean more to the left', '更向左斜']]] : []), ...(S.k < 2 ? [['more', ['Lean more to the right', '更向右斜']]] : [])] : [['less', ['Turn the mirror back', '把镜面转回去']], ['more', ['Turn the mirror', '转动镜面']]])],
    press: (S, id) => { const d = id === 'more' ? 1 : -1; if (id === 'kind') S.kind = (S.kind + 1) % 4; else if (S.kind === 0) S.deg = (S.deg + 15 * d + 360) % 360; else if (S.kind === 1) S.s += .5 * d; else if (S.kind === 2) S.k += .5 * d; else S.mir = (S.mir + 15 * d + 180) % 180; } } }
);
})();
