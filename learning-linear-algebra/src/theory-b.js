/* Theory cards for chapters 4 to 6: products, the determinant, systems of equations. The shape of a card is described in theory.js. */
(function () {
'use strict';
const { add, sub, mul, cross, ap, mm, M, det, inv, fmt, vs, cols, solve2, F, table, rowop, eqn, MOVES, I } = LA, T = LA_THEORY, { mf, tf } = T;
const YES = ['yes', '是'], NO = ['no', '否'];
const chain = (u, v, a, b, cu = 'u', cv = 'v') => [{ v: mul(a, u), c: cu, w: 3 }, { v: mul(b, v), from: mul(a, u), c: cv, w: 3 }];
/* the line a·x + b·y = e, long enough to cross any picture */
const lineOf = (row, e, c, extra = {}) => ({ ...(row[1] ? { a: [-12, (e + 12 * row[0]) / row[1]], b: [12, (e - 12 * row[0]) / row[1]] } : { a: [e / row[0], -12], b: [e / row[0], 12] }), c, ...extra });
const clamp = (S, keys, n) => { for (const k of keys) S[k] = S[k].map(x => Math.max(-n, Math.min(n, x))); };
const PAIR = ['rot', 'wide', 'shear', 'flip', 'tall'];
/* the worked example of the elimination card, move by move */
const EL = { rows: [[2, 1, 7], [4, -1, 5]], ops: [{ k: 'add', i: 1, j: 0, f: F.of(-2) }, { k: 'scale', i: 1, f: F.of(-1, 3) }, { k: 'add', i: 0, j: 1, f: F.of(-1) }, { k: 'scale', i: 0, f: F.of(1, 2) }], say: ['R₂ ← R₂ − 2·R₁', 'R₂ ← −{1 // 3}·R₂', 'R₁ ← R₁ − R₂', 'R₁ ← {1 // 2}·R₁'] };
EL.at = n => EL.ops.slice(0, n).reduce((A, op) => rowop(A, op), table(EL.rows));
const num = x => x.n / x.d;

T.add(
/* ------------------------------------------------------------------ matrix times vector */
{ id: 'matvec', ch: 'mul', n: ['Matrix times vector', '矩阵乘向量'], words: ['matvec'], pre: ['matrix', 'combination'], next: ['product', 'system'],
  one: ['A·v is the combination of the columns of A with the components of v as weights. It is the place where v lands.', 'A·v 是以 v 的分量为权重、对 A 的各列做的线性组合。它就是 v 的落点。'],
  def: [
    ['For `A = [a, b; c, d]` and `v = (x, y)`: A·v = x·(first column) + y·(second column) = (a·x + b·y, c·x + d·y).', '对 `A = [a, b; c, d]` 和 `v = (x, y)`：A·v = x·（第一列）+ y·（第二列）= (a·x + b·y, c·x + d·y)。'],
    ['The same result read by rows: each component of A·v is the dot product of one row of A with v.', '同一个结果按行来读：A·v 的每个分量，是 A 的一行与 v 的点积。'],
    ['The product is defined when A has as many columns as v has components. An m by n matrix sends a vector of ℝⁿ to a vector of ℝᵐ. And it is linear: `A·(u + v) = A·u + A·v` and `A·(k·v) = k·(A·v)`.', '只有当 A 的列数等于 v 的分量个数时，这个乘积才有定义。m × n 矩阵把 ℝⁿ 中的向量送到 ℝᵐ 中。它是线性的：`A·(u + v) = A·u + A·v`，`A·(k·v) = k·(A·v)`。'] ],
  fx: [['[a, b; c, d][x; y] = x·[a; c] + y·[b; d] = [a·x + b·y; c·x + d·y]'], ['(A·v)ᵢ = aᵢ₁·v₁ + aᵢ₂·v₂ + … + aᵢₙ·vₙ', ['Row i of A times v, for any size.', '任意大小时：A 的第 i 行乘以 v。']], ['A·(u + v) = A·u + A·v,   A·(k·v) = k·(A·v)']],
  ex: { q: ['Let `A = [2, −1; 3, 4]` and v = (5, 2). Find A·v, by columns and by rows.', '设 `A = [2, −1; 3, 4]`，v = (5, 2)。分别按列和按行求 A·v。'],
    steps: [
      ['By columns: 5 of the first column and 2 of the second, 5·(2, 3) + 2·(−1, 4) = (10, 15) + (−2, 8) = (8, 23).', '按列：取 5 份第一列和 2 份第二列，5·(2, 3) + 2·(−1, 4) = (10, 15) + (−2, 8) = (8, 23)。'],
      ['By rows: the first row gives 2 × 5 + (−1) × 2 = 8, the second row gives 3 × 5 + 4 × 2 = 23.', '按行：第一行给出 2 × 5 + (−1) × 2 = 8，第二行给出 3 × 5 + 4 × 2 = 23。'],
      ['Both ways give A·v = (8, 23).', '两种算法都得到 A·v = (8, 23)。'] ],
    given: [[[2, -1], [3, 4]]],
    check: () => { const A = [[2, -1], [3, 4]], v = [5, 2], [c1, c2] = cols(A); return [['(2, 3)', vs(c1)], ['(−1, 4)', vs(c2)], ['(10, 15)', vs(mul(5, c1))], ['(−2, 8)', vs(mul(2, c2))], ['(8, 23)', vs(ap(A, v))], ['(8, 23)', vs(add(mul(5, c1), mul(2, c2)))]]; } },
  why: [
    ['v = x·î + y·ĵ, and A is linear, so A·v = x·A·î + y·A·ĵ. A·î and A·ĵ are the two columns. The recipe for v stays the same, only the two arrows it uses are replaced by their landing places.', 'v = x·î + y·ĵ，而 A 是线性的，所以 A·v = x·A·î + y·A·ĵ。A·î 和 A·ĵ 正是两列。v 的配方没有变，只是用到的两个箭头换成了它们的落点。'],
    ['The row rule is the same sum read one component at a time: the first component of x·(a, c) + y·(b, d) is a·x + b·y.', '按行的算法只是把同一个和逐个分量读出来：x·(a, c) + y·(b, d) 的第一个分量就是 a·x + b·y。'] ],
  traps: [['A·v and v·A are not the same thing, and with a column vector only A·v is defined. The matrix stands on the left of the vector it acts on.', 'A·v 和 v·A 不是一回事；对列向量来说只有 A·v 有定义。矩阵写在它所作用的向量的左边。']],
  pic: { S: { i: [1, 1], j: [-1, 2], v: [2, 1] }, tip: ['Drag v, the blue arrow. You can also drag where î and ĵ land. The thin path is x of the red column, then y of the green one.', '拖动蓝色箭头 v，也可以拖动 î 和 ĵ 的落点。细折线是 x 份红色的列，再接 y 份绿色的列。'],
    draw: S => { const m = M(S.i, S.j); return { r: 8, m, basis: true, hi: 'i', hj: 'j', vecs: [...chain(S.i, S.j, S.v[0], S.v[1], 'i', 'j'), { v: ap(m, S.v), c: 'w', lab: 'A·v' }, { v: S.v, c: 'u', lab: 'v', id: 'v' }] }; },
    read: S => { const m = M(S.i, S.j); return [['A', mf(m)], ['v', vs(S.v)], ['A·v', `${fmt(S.v[0])}·${vs(S.i)} + ${fmt(S.v[1])}·${vs(S.j)} = ${vs(ap(m, S.v))}`]]; },
    tidy: S => clamp(S, ['i', 'j', 'v'], 2) } },

/* ------------------------------------------------------------------ the product */
{ id: 'product', ch: 'mul', n: ['Matrix product: one move after another', '矩阵乘积：接连做两个变换'], words: ['product', 'composition', 'order'], pre: ['matvec'], next: ['inverse', 'determinant'],
  one: ['The product A·B is the single matrix that does B first and then A. The result depends on the order, so A·B and B·A are usually different.', '乘积 A·B 是先做 B、再做 A 的那一个矩阵。结果和顺序有关，所以 A·B 和 B·A 通常不同。'],
  def: [
    ['Doing the linear transformation B and then the linear transformation A is again a linear transformation. Its matrix is the product A·B, defined by `(A·B)·v = A·(B·v)` for every vector v.', '先做线性变换 B，再做线性变换 A，合起来仍是一个线性变换。它的矩阵就是乘积 A·B，由 `(A·B)·v = A·(B·v)`（对每个向量 v）来定义。'],
    ['Column rule: the columns of A·B are A applied to the columns of B. Entry rule: the entry in row i and column j of A·B is the dot product of row i of A with column j of B.', '按列的算法：A·B 的各列，是 A 作用在 B 的各列上的结果。按项的算法：A·B 第 i 行第 j 列的数，是 A 的第 i 行与 B 的第 j 列的点积。'],
    ['Rules: `(A·B)·C = A·(B·C)`, `A·(B + C) = A·B + A·C`, `A·I = I·A = A`. But in general A·B ≠ B·A. Sizes: an m by n matrix times an n by p matrix gives an m by p matrix, and the two inner sizes must agree.', '运算律：`(A·B)·C = A·(B·C)`，`A·(B + C) = A·B + A·C`，`A·I = I·A = A`。但一般来说 A·B ≠ B·A。大小：m × n 矩阵乘 n × p 矩阵得到 m × p 矩阵，中间的两个数必须相等。'] ],
  fx: [['[a, b; c, d][e, f; g, h] = [a·e + b·g, a·f + b·h; c·e + d·g, c·f + d·h]'], ['(A·B)·v = A·(B·v)', ['Read from right to left: B acts first.', '从右往左读：B 先起作用。']], ['(A·B)ᵢⱼ = aᵢ₁·b₁ⱼ + aᵢ₂·b₂ⱼ + … + aᵢₙ·bₙⱼ'], [['(A·B)·C = A·(B·C),   but usually   A·B ≠ B·A', '(A·B)·C = A·(B·C)，   但通常   A·B ≠ B·A']]],
  ex: { q: ['Let `A = [2, 1; 0, 3]` and `B = [1, −1; 4, 2]`. Find A·B and B·A.', '设 `A = [2, 1; 0, 3]`，`B = [1, −1; 4, 2]`。求 A·B 和 B·A。'],
    steps: [
      ['First column of A·B: A applied to the first column of B, A·(1, 4) = 1·(2, 0) + 4·(1, 3) = (6, 12).', 'A·B 的第一列：A 作用在 B 的第一列上，A·(1, 4) = 1·(2, 0) + 4·(1, 3) = (6, 12)。'],
      ['Second column: A·(−1, 2) = −1·(2, 0) + 2·(1, 3) = (0, 6). So `A·B = [6, 0; 12, 6]`.', '第二列：A·(−1, 2) = −1·(2, 0) + 2·(1, 3) = (0, 6)。所以 `A·B = [6, 0; 12, 6]`。'],
      ['Entry rule as a check, top left: row 1 of A times column 1 of B is 2 × 1 + 1 × 4 = 6.', '用按项的算法检查左上角：A 的第 1 行乘 B 的第 1 列，2 × 1 + 1 × 4 = 6。'],
      ['The other order: B·(2, 0) = (2, 8) and B·(1, 3) = (−2, 10), so `B·A = [2, −2; 8, 10]`. Not the same matrix.', '换一个顺序：B·(2, 0) = (2, 8)，B·(1, 3) = (−2, 10)，所以 `B·A = [2, −2; 8, 10]`。两个矩阵不一样。'] ],
    given: [[[2, 1], [0, 3]], [[1, -1], [4, 2]]],
    check: () => { const A = [[2, 1], [0, 3]], B = [[1, -1], [4, 2]]; return [['(1, 4)', vs(cols(B)[0])], ['(−1, 2)', vs(cols(B)[1])], ['(2, 0)', vs(cols(A)[0])], ['(1, 3)', vs(cols(A)[1])], ['(6, 12)', vs(ap(A, [1, 4]))], ['(0, 6)', vs(ap(A, [-1, 2]))], ['[6, 0; 12, 6]', mf(mm(A, B))], ['2 × 1 + 1 × 4 = 6', `2 × 1 + 1 × 4 = ${fmt(mm(A, B)[0][0])}`], ['(2, 8)', vs(ap(B, [2, 0]))], ['(−2, 10)', vs(ap(B, [1, 3]))], ['[2, −2; 8, 10]', mf(mm(B, A))]]; } },
  why: [
    ['The column rule: column j of A·B is where the j-th unit arrow ends. B sends it to column j of B, and then A acts on that. So column j of A·B is A times column j of B.', '按列的算法的由来：A·B 的第 j 列是第 j 个单位箭头最后的落点。B 先把它送到 B 的第 j 列，A 再作用在上面。所以 A·B 的第 j 列等于 A 乘 B 的第 j 列。'],
    ['B is done first because in (A·B)·v = A·(B·v) the vector meets B first, just as in f(g(x)) the inner function works first. The order matters because moves do not commute: turning and then stretching sideways is not stretching sideways and then turning.', 'B 先做，是因为在 (A·B)·v = A·(B·v) 里向量先遇到 B，就像 f(g(x)) 里先算里面的函数。顺序之所以重要，是因为变换不能随意交换：先旋转再横向拉伸，和先横向拉伸再旋转，结果不同。'],
    ['The grouping does not matter, because (A·B)·C and A·(B·C) both mean: do C, then B, then A.', '怎么加括号不影响结果，因为 (A·B)·C 和 A·(B·C) 的意思都是：先做 C，再做 B，最后做 A。'] ],
  traps: [['A·B = 0 does not force A = 0 or B = 0, and A·B = A·C does not force B = C. Matrices cannot be cancelled like numbers unless the matrix to be cancelled has an inverse.', '由 A·B = 0 不能推出 A = 0 或 B = 0，由 A·B = A·C 也不能推出 B = C。矩阵不能像数那样随便约去，除非要约去的那个矩阵有逆矩阵。']],
  pic: { S: { a: 0, b: 1 }, tip: ['Change A or B. The yellow F is B first and then A. The dashed outline is the other order.', '换一个 A 或 B。黄色的 F 是先做 B 再做 A 的结果，虚线轮廓是另一种顺序的结果。'],
    draw: S => { const A = MOVES[PAIR[S.a]].m, B = MOVES[PAIR[S.b]].m; return { r: 7, m: mm(A, B), basis: true, plain: true, shape: 'F', ghost: { m: mm(B, A), shape: 'F' } }; },
    read: S => { const a = MOVES[PAIR[S.a]], b = MOVES[PAIR[S.b]], ab = mm(a.m, b.m), ba = mm(b.m, a.m), same = mf(ab) === mf(ba); return [['A', [`${a.n[0]}: ${mf(a.m)}`, `${a.n[1]}：${mf(a.m)}`]], ['B', [`${b.n[0]}: ${mf(b.m)}`, `${b.n[1]}：${mf(b.m)}`]], [['A·B (first B, then A)', 'A·B（先 B 后 A）'], mf(ab)], [['B·A (first A, then B)', 'B·A（先 A 后 B）'], mf(ba)], [['the same?', '相同吗？'], same ? ['yes: these two happen to commute', '相同：这两个恰好可以交换'] : NO]]; },
    btns: () => [['a', ['Change A', '换一个 A']], ['b', ['Change B', '换一个 B']]], press: (S, id) => { do S[id] = (S[id] + 1) % PAIR.length; while (S.a === S.b); } } },

/* ------------------------------------------------------------------ the inverse */
{ id: 'inverse', ch: 'mul', n: ['The inverse matrix', '逆矩阵'], words: ['inverse'], pre: ['product'], next: ['detsign', 'system'],
  one: ['The inverse A⁻¹ undoes A: one after the other, they leave every vector where it was. It exists exactly when the determinant of A is not zero.', '逆矩阵 A⁻¹ 把 A 的作用抵消：接连做这两个变换，每个向量都回到原处。它存在，当且仅当 A 的行列式不为零。'],
  def: [
    ['A square matrix A is invertible when there is a matrix A⁻¹ with `A⁻¹·A = A·A⁻¹ = I`. If it exists, there is only one.', '方阵 A 可逆，是指存在一个矩阵 A⁻¹，使得 `A⁻¹·A = A·A⁻¹ = I`。如果存在，它只有一个。'],
    ['For `A = [a, b; c, d]`: A is invertible exactly when a·d − b·c ≠ 0, and then `A⁻¹ = {1 // a·d − b·c}[d, −b; −c, a]`. In words: swap the two numbers on the diagonal, change the sign of the other two, and divide by the determinant.', '对 `A = [a, b; c, d]`：A 可逆当且仅当 a·d − b·c ≠ 0，这时 `A⁻¹ = {1 // a·d − b·c}[d, −b; −c, a]`。用话说：把对角线上的两个数对调，另外两个数变号，再除以行列式。'],
    ['If a·d − b·c = 0 the matrix is singular: it squashes the plane onto a line or a point, different vectors land on the same spot, and no matrix can undo that.', '如果 a·d − b·c = 0，矩阵是奇异的：它把平面压到一条线或一个点上，不同的向量落在同一个地方，没有哪个矩阵能把它还原。'],
    ['Rules: `(A⁻¹)⁻¹ = A`, `(A·B)⁻¹ = B⁻¹·A⁻¹`, `det(A⁻¹) = 1 ÷ det A`. The system A·x = b has the solution `x = A⁻¹·b`.', '运算律：`(A⁻¹)⁻¹ = A`，`(A·B)⁻¹ = B⁻¹·A⁻¹`，`det(A⁻¹) = 1 ÷ det A`。方程组 A·x = b 的解是 `x = A⁻¹·b`。'] ],
  fx: [['A⁻¹ = {1 // a·d − b·c}[d, −b; −c, a]'], ['A⁻¹·A = A·A⁻¹ = I'], ['(A·B)⁻¹ = B⁻¹·A⁻¹', ['Undo in the reverse order: shoes off first, then socks.', '按相反的顺序还原：先脱鞋，再脱袜子。']], ['A·x = b   ⇒   x = A⁻¹·b'], ['[A | I]   →   [I | A⁻¹]', ['For larger matrices: row moves that turn A into I turn I into the inverse.', '对更大的矩阵：把 A 化成 I 的那些行变换，同时把 I 化成逆矩阵。']]],
  ex: { q: ['Invert `A = [4, 3; 2, 2]` and use the inverse to solve A·x = (10, 6).', '求 `A = [4, 3; 2, 2]` 的逆矩阵，并用它解 A·x = (10, 6)。'],
    steps: [
      ['The determinant: 4 × 2 − 3 × 2 = 2. It is not zero, so the inverse exists.', '行列式：4 × 2 − 3 × 2 = 2，不为零，所以逆矩阵存在。'],
      ['Swap the diagonal, change the other signs, divide by 2: `A⁻¹ = {1 // 2}[2, −3; −2, 4] = [1, −1.5; −1, 2]`.', '对角线对调，另外两个数变号，再除以 2：`A⁻¹ = {1 // 2}[2, −3; −2, 4] = [1, −1.5; −1, 2]`。'],
      ['Check: `A·A⁻¹ = [1, 0; 0, 1]`.', '检查：`A·A⁻¹ = [1, 0; 0, 1]`。'],
      ['Solve: x = A⁻¹·(10, 6) = (10 − 9, −10 + 12) = (1, 2). Indeed 4 × 1 + 3 × 2 = 10 and 2 × 1 + 2 × 2 = 6.', '求解：x = A⁻¹·(10, 6) = (10 − 9, −10 + 12) = (1, 2)。确实 4 × 1 + 3 × 2 = 10，2 × 1 + 2 × 2 = 6。'] ],
    given: [[[4, 3], [2, 2]]],
    check: () => { const A = [[4, 3], [2, 2]], [[a, b], [c, d]] = A; return [['4 × 2 − 3 × 2 = 2', `4 × 2 − 3 × 2 = ${fmt(det(A))}`], ['[2, −3; −2, 4]', mf([[d, -b], [-c, a]])], ['[1, −1.5; −1, 2]', mf(inv(A))], ['[1, 0; 0, 1]', mf(mm(A, inv(A)))], ['(1, 2)', vs(ap(inv(A), [10, 6]))], ['(10, 6)', vs(ap(A, [1, 2]))]]; } },
  why: [
    ['Multiply it out: `[a, b; c, d][d, −b; −c, a] = [a·d − b·c, 0; 0, a·d − b·c]`. That is a·d − b·c times the identity, so dividing by a·d − b·c gives exactly I. The division is possible only when that number is not zero.', '直接乘出来：`[a, b; c, d][d, −b; −c, a] = [a·d − b·c, 0; 0, a·d − b·c]`。这是 a·d − b·c 乘以单位矩阵，所以再除以 a·d − b·c 就正好得到 I。只有这个数不为零时才能做除法。'],
    ['The reverse order: (A·B)·(B⁻¹·A⁻¹) = A·(B·B⁻¹)·A⁻¹ = A·A⁻¹ = I. And a singular matrix has no inverse because it sends some vector v ≠ 0 to 0, where it also sends 0. An inverse would have to send 0 back to two different places.', '顺序为什么要反过来：(A·B)·(B⁻¹·A⁻¹) = A·(B·B⁻¹)·A⁻¹ = A·A⁻¹ = I。奇异矩阵没有逆，是因为它把某个 v ≠ 0 送到了 0，而 0 本身也被送到 0。逆矩阵就得把 0 同时送回两个不同的地方，这做不到。'] ],
  traps: [['A⁻¹ is not 1 ÷ A, and it is not the transpose. Only the matrix that gives I when multiplied with A counts. For a rotation the inverse happens to be the transpose, which is a special property of rotations.', 'A⁻¹ 不是 1 ÷ A，也不是转置矩阵。只有和 A 相乘得到 I 的那个矩阵才算数。旋转矩阵的逆恰好等于它的转置，那是旋转独有的性质。']],
  pic: { S: { i: [2, 1], j: [1, 2], back: false }, tip: ['Drag the two arrows to build A. Then press the button to apply A⁻¹ on top of it.', '拖动两个箭头搭出 A，再按按钮，在它上面接着做 A⁻¹。'],
    draw: S => { const A = M(S.i, S.j); return S.back ? { r: 6, m: I, basis: true, shape: 'F', ghost: { m: A, shape: 'F' } } : { r: 6, m: A, basis: true, hi: 'i', hj: 'j', shape: 'F', ghost: { m: I, shape: 'F' } }; },
    read: S => { const A = M(S.i, S.j), v = inv(A); return [['A', mf(A)], ['det A', fmt(det(A))], ['A⁻¹', v ? mf(v) : ['none: the plane is squashed flat', '没有：平面被压扁了']], [['the picture shows', '图上显示的是'], S.back ? ['A⁻¹·A = I: everything is back', 'A⁻¹·A = I：一切回到原位'] : ['A alone', '只做了 A']]]; },
    btns: S => !inv(M(S.i, S.j)) ? [] : S.back ? [['fwd', ['Apply A again', '重新做 A']]] : [['back', ['Now apply A⁻¹', '接着做 A⁻¹']]], press: (S, id) => { S.back = id === 'back'; },
    tidy: S => { clamp(S, ['i', 'j'], 3); if (!inv(M(S.i, S.j))) S.back = false; } } },

/* ------------------------------------------------------------------ the determinant */
{ id: 'determinant', ch: 'det', n: ['The determinant', '行列式'], words: ['determinant', 'areafactor'], pre: ['matrix'], next: ['detsign', 'inverse'],
  one: ['The determinant of a matrix is the factor by which it multiplies every area, with a sign that tells whether the plane was turned over.', '矩阵的行列式，是它把每块面积放大的倍数，外加一个正负号，说明平面有没有被翻面。'],
  def: [
    ['For `A = [a, b; c, d]` the determinant is `det A = a·d − b·c`. It is also written |A|.', '对 `A = [a, b; c, d]`，行列式是 `det A = a·d − b·c`，也记作 |A|。'],
    ['Meaning: A sends the unit square to the parallelogram with sides (a, c) and (b, d), the two columns. The signed area of that parallelogram is det A, and every region of the plane has its area multiplied by |det A|.', '几何意义：A 把单位方格送到以两列 (a, c) 和 (b, d) 为边的平行四边形。这个平行四边形的带符号面积就是 det A，平面上每块区域的面积都被乘以 |det A|。'],
    ['Rules: `det I = 1`, `det(A·B) = det A · det B`, `det(A⁻¹) = 1 ÷ det A`, and for a 2 by 2 matrix `det(k·A) = k²·det A`. Swapping the two columns changes the sign. Two columns on one line give 0.', '运算律：`det I = 1`，`det(A·B) = det A · det B`，`det(A⁻¹) = 1 ÷ det A`；对 2 × 2 矩阵，`det(k·A) = k²·det A`。两列对调，行列式变号。两列共线，行列式为 0。'],
    ['In three dimensions the determinant is the factor for volumes, and it is found by expanding along the first row.', '在三维空间里，行列式是体积的倍数，可以按第一行展开来计算。'] ],
  fx: [['det [a, b; c, d] = a·d − b·c'], [['area after = |det A| · area before', '变换后的面积 = |det A| · 变换前的面积']], ['det(A·B) = det A · det B'], ['det [a, b, c; d, e, f; g, h, i] = a·(e·i − f·h) − b·(d·i − f·g) + c·(d·h − e·g)', ['3 by 3: the factor for volumes.', '3 × 3：体积的倍数。']]],
  ex: { q: ['Find the determinant of `A = [5, 2; 1, 3]`. Then check it on the triangle with corners (0, 0), (2, 0) and (0, 1).', '求 `A = [5, 2; 1, 3]` 的行列式，再用顶点为 (0, 0)、(2, 0)、(0, 1) 的三角形来检验。'],
    steps: [
      ['det A = 5 × 3 − 2 × 1 = 13.', 'det A = 5 × 3 − 2 × 1 = 13。'],
      ['The triangle has base 2 and height 1, so its area is 1.', '这个三角形底是 2，高是 1，面积是 1。'],
      ['A sends its corners to (0, 0), (10, 2) and (2, 3).', 'A 把它的顶点送到 (0, 0)、(10, 2) 和 (2, 3)。'],
      ['Half the parallelogram on (10, 2) and (2, 3): 10 × 3 − 2 × 2 = 26, and half of 26 is 13. The area became 13 times as large, as the determinant says.', '取 (10, 2) 和 (2, 3) 张成的平行四边形的一半：10 × 3 − 2 × 2 = 26，26 的一半是 13。面积变成了 13 倍，和行列式说的一样。'] ],
    given: [[[5, 2], [1, 3]]],
    check: () => { const A = [[5, 2], [1, 3]], p = ap(A, [2, 0]), q = ap(A, [0, 1]); return [['5 × 3 − 2 × 1 = 13', `5 × 3 − 2 × 1 = ${fmt(det(A))}`], ['(10, 2)', vs(p)], ['(2, 3)', vs(q)], ['10 × 3 − 2 × 2 = 26', `10 × 3 − 2 × 2 = ${fmt(cross(p, q))}`], ['half of 26 is 13', `half of 26 is ${fmt(cross(p, q) / 2)}`, 1], ['(0, 0)', vs(ap(A, [0, 0]))]]; } },
  why: [
    ['Why a·d − b·c is the area, for positive entries: put the parallelogram into the rectangle of width a + b and height c + d. Outside the parallelogram are two triangles of area a·c ÷ 2, two of area b·d ÷ 2 and two small rectangles of area b·c. So the area is (a + b)·(c + d) − a·c − b·d − 2·b·c = a·d − b·c.', '为什么 a·d − b·c 就是面积（各项为正时）：把平行四边形放进宽 a + b、高 c + d 的长方形里。平行四边形之外，有两个面积为 a·c ÷ 2 的三角形、两个面积为 b·d ÷ 2 的三角形，和两个面积为 b·c 的小长方形。所以面积是 (a + b)·(c + d) − a·c − b·d − 2·b·c = a·d − b·c。'],
    ['Why every area gets the same factor: fill any region with tiny grid squares. Because the map is linear, each tiny square becomes a tiny copy of the same parallelogram, |det A| times its size.', '为什么每块面积的倍数都相同：用很小的方格把任意区域填满。因为变换是线性的，每个小方格都变成同一个平行四边形的缩小版，面积是原来的 |det A| 倍。'],
    ['Why the product rule holds: B multiplies areas by det B, then A multiplies them by det A.', '为什么乘积法则成立：B 先把面积乘以 det B，A 再把面积乘以 det A。'] ],
  traps: [['det(A + B) is not det A + det B, and det(k·A) is not k·det A. Doubling a 2 by 2 matrix doubles both sides of every shape, so areas become 4 times as large.', 'det(A + B) 不等于 det A + det B，det(k·A) 也不等于 k·det A。把 2 × 2 矩阵乘以 2，每个图形的两个方向都放大 2 倍，所以面积变成 4 倍。']],
  pic: { S: { i: [2, 1], j: [0, 2] }, tip: ['Drag the two arrows. The yellow square and the blue triangle both start with area 1.', '拖动两个箭头。黄色方格和蓝色三角形开始时面积都是 1。'],
    draw: S => { const m = M(S.i, S.j); return { r: 7, m, basis: true, hi: 'i', hj: 'j', shape: 'square', polys: [{ pts: [[1, 1], [3, 1], [1, 2]].map(p => ap(m, p)), c: 'u', o: .4 }] }; },
    read: S => { const m = M(S.i, S.j), d = det(m); return [['det A', `${fmt(m[0][0])} × ${fmt(m[1][1])} − ${fmt(m[0][1])} × ${fmt(m[1][0])} = ${fmt(d)}`], [['yellow square: area', '黄色方格的面积'], `1 → ${fmt(Math.abs(d))}`], [['blue triangle: area', '蓝色三角形的面积'], `1 → ${fmt(Math.abs(d))}`]]; },
    tidy: S => clamp(S, ['i', 'j'], 3) } },

/* ------------------------------------------------------------------ sign and zero */
{ id: 'detsign', ch: 'det', n: ['Sign and zero of the determinant', '行列式的正负与零'], words: ['orientation', 'singular'], pre: ['determinant', 'independence'], next: ['solutions', 'inverse'],
  one: ['A negative determinant means the plane was turned over. A determinant of zero means it was squashed flat, and then the matrix cannot be undone.', '行列式是负数，说明平面被翻了面；行列式是零，说明平面被压扁了，这时矩阵无法还原。'],
  def: [
    ['Orientation: from î to ĵ is a quarter turn counterclockwise. A matrix with det A > 0 keeps that order, so the orientation is preserved. With det A < 0 the order is reversed and every shape becomes its mirror image. The size |det A| is still the area factor.', '定向：从 î 到 ĵ 是逆时针转四分之一圈。det A > 0 的矩阵保持这个顺序，也就是保持定向；det A < 0 时顺序反了过来，每个图形都变成它的镜像。大小 |det A| 仍然是面积倍数。'],
    ['det A = 0 says the same as each of these: the columns are linearly dependent; the plane lands on a line or on the point 0; A has no inverse; A·x = 0 has a solution x ≠ 0; 0 is an eigenvalue of A. Such a matrix is called singular. All others are called invertible.', 'det A = 0 与下面每一条都等价：两列线性相关；整个平面落在一条线或原点上；A 没有逆矩阵；A·x = 0 有 x ≠ 0 的解；0 是 A 的特征值。这样的矩阵叫作奇异矩阵，其余的叫作可逆矩阵。'],
    ['The rank counts the directions that survive: 2 when det A ≠ 0, 1 when the plane lands on a line, 0 only for the zero matrix.', '秩数的是保留下来的方向：det A ≠ 0 时是 2，平面落在一条线上时是 1，只有零矩阵的秩是 0。'] ],
  fx: [['det A > 0', ['Orientation kept.', '定向不变。']], ['det A < 0', ['Orientation reversed: a mirror image.', '定向相反：镜像。']], [['det [a, b; c, d] = 0   ⇔   the columns (a, c) and (b, d) lie on one line', 'det [a, b; c, d] = 0   ⇔   两列 (a, c)、(b, d) 共线']], ['det(A·B) = det A · det B', ['Two flips make no flip, and one squash can never be repaired.', '翻两次面等于没翻；只要压扁过一次，就再也补不回来。']]],
  ex: { q: ['What do `P = [1, 3; 2, 1]`, `Q = [3, −6; −1, 2]` and `R = [2, 1; 1, 3]` do to the plane?', '`P = [1, 3; 2, 1]`、`Q = [3, −6; −1, 2]` 和 `R = [2, 1; 1, 3]` 分别对平面做了什么？'],
    steps: [
      ['det P = 1 × 1 − 3 × 2 = −5: areas become 5 times as large and the plane is turned over.', 'det P = 1 × 1 − 3 × 2 = −5：面积变成 5 倍，平面被翻了面。'],
      ['det Q = 3 × 2 − (−6) × (−1) = 0: singular. Its second column is −2 times the first, −2·(3, −1) = (−6, 2), so the whole plane lands on the line through (3, −1).', 'det Q = 3 × 2 − (−6) × (−1) = 0：奇异矩阵。它的第二列是第一列的 −2 倍，−2·(3, −1) = (−6, 2)，所以整个平面落在过 (3, −1) 的直线上。'],
      ['Q sends the vector (2, 1) to 2·(3, −1) + 1·(−6, 2) = (0, 0): a vector that is not zero is sent to zero, so Q cannot be undone.', 'Q 把向量 (2, 1) 送到 2·(3, −1) + 1·(−6, 2) = (0, 0)：一个非零向量被送到了零，所以 Q 无法还原。'],
      ['det R = 2 × 3 − 1 × 1 = 5: areas become 5 times as large, with no flip.', 'det R = 2 × 3 − 1 × 1 = 5：面积变成 5 倍，没有翻面。'] ],
    given: [[[1, 3], [2, 1]], [[3, -6], [-1, 2]], [[2, 1], [1, 3]]], also: ['(2, 1)'],
    check: () => { const P = [[1, 3], [2, 1]], Q = [[3, -6], [-1, 2]], R = [[2, 1], [1, 3]]; return [['1 × 1 − 3 × 2 = −5', `1 × 1 − 3 × 2 = ${fmt(det(P))}`], ['3 × 2 − (−6) × (−1) = 0', `3 × 2 − (−6) × (−1) = ${fmt(det(Q))}`], ['(3, −1)', vs(cols(Q)[0])], ['(−6, 2)', vs(cols(Q)[1])], ['(−6, 2)', vs(mul(-2, cols(Q)[0]))], ['(0, 0)', vs(ap(Q, [2, 1]))], ['2 × 3 − 1 × 1 = 5', `2 × 3 − 1 × 1 = ${fmt(det(R))}`]]; } },
  why: [
    ['The sign: a·d − b·c is positive when the second column lies counterclockwise from the first, by less than a half turn, and negative when it lies clockwise. Swapping the columns swaps these two cases, and it changes the sign of a·d − b·c.', '正负号：当第二列在第一列的逆时针方向（不到半圈）时，a·d − b·c 是正的；在顺时针方向时是负的。对调两列，这两种情况互换，a·d − b·c 也正好变号。'],
    ['A flip cannot be reached gradually: on the way from a positive determinant to a negative one the value passes through 0, the moment when the plane is flat.', '翻面不可能逐渐完成：从正的行列式变到负的行列式，中间一定经过 0，也就是平面被压扁的那一刻。'],
    ['Zero: a parallelogram of area 0 is flat, so the two columns lie on one line. Then some combination x·(a, c) + y·(b, d) with (x, y) ≠ 0 gives 0, which says A·(x, y) = 0. Two different inputs, (x, y) and 0, share one output, so there is no way back.', '零：面积为 0 的平行四边形是扁的，所以两列共线。于是存在 (x, y) ≠ 0，使 x·(a, c) + y·(b, d) = 0，也就是 A·(x, y) = 0。两个不同的输入 (x, y) 和 0 得到同一个输出，所以没有回头路。'] ],
  traps: [['A small determinant does not mean a matrix is nearly singular in every sense, and a large one does not make it safe: `[100, 0; 0, 0.01]` has determinant 1 and still crushes one direction almost flat.', '行列式小，不代表矩阵在各方面都接近奇异；行列式大，也不代表它就可靠：`[100, 0; 0, 0.01]` 的行列式是 1，却把一个方向几乎压扁了。']],
  pic: { S: { i: [2, 0], j: [1, 2] }, tip: ['Drag the two arrows. Carry the green one across the red one and the F becomes its mirror image.', '拖动两个箭头。把绿箭头拖到红箭头的另一侧，F 就变成了它的镜像。'],
    draw: S => ({ r: 5, m: M(S.i, S.j), basis: true, hi: 'i', hj: 'j', shape: 'F', ghost: { m: I, shape: 'F' } }),
    read: S => { const d = det(M(S.i, S.j)); return [['det A', fmt(d)], [['the plane is', '平面'], d > 0 ? ['the same side up', '没有翻面'] : d < 0 ? ['turned over', '被翻了面'] : ['squashed flat', '被压扁了']], [['ĵ lies to the left of î', 'ĵ 在 î 的左侧'], d > 0 ? YES : d < 0 ? NO : ['they are on one line', '两者共线']], [['area factor', '面积倍数'], fmt(Math.abs(d))], [['inverse', '逆矩阵'], d ? ['exists', '存在'] : ['none', '没有']]]; },
    tidy: S => clamp(S, ['i', 'j'], 3) } },

/* ------------------------------------------------------------------ linear systems */
{ id: 'system', ch: 'sys', n: ['Linear systems: A·x = b', '线性方程组：A·x = b'], words: ['system'], pre: ['matvec', 'combination'], next: ['elimination', 'solutions'],
  one: ['A linear system asks for numbers that satisfy several equations at once. It is one matrix equation A·x = b, and it can be seen as lines that meet or as columns that are mixed.', '线性方程组要找的是同时满足几个方程的一组数。它可以写成一个矩阵方程 A·x = b，既可以看成几条直线相交，也可以看成几列的组合。'],
  def: [
    ['A linear equation in x and y has the form a·x + b·y = e. Two of them form a system: a·x + b·y = e and c·x + d·y = f. A solution is a pair (x, y) that satisfies both.', '关于 x、y 的线性方程形如 a·x + b·y = e。两个这样的方程组成方程组：a·x + b·y = e，c·x + d·y = f。同时满足两个方程的一对数 (x, y) 叫作解。'],
    ['Matrix form: A·x = b, with the coefficient matrix `A = [a, b; c, d]`, the unknown vector x = (x, y) and the right side b = (e, f). With m equations and n unknowns, A is an m by n matrix.', '矩阵形式：A·x = b，其中系数矩阵是 `A = [a, b; c, d]`，未知向量是 x = (x, y)，右端是 b = (e, f)。有 m 个方程、n 个未知数时，A 是 m × n 矩阵。'],
    ['Row picture: each equation is a line, and a solution is a point on both lines. Column picture: x·(a, c) + y·(b, d) = (e, f) asks which combination of the columns of A gives b. A solution exists exactly when b lies in the span of the columns.', '行的图：每个方程是一条直线，解是同时在两条线上的点。列的图：x·(a, c) + y·(b, d) = (e, f)，问的是 A 的两列怎样组合才能得到 b。有解，当且仅当 b 在各列张成的空间里。'],
    ['If det A ≠ 0 there is exactly one solution, x = A⁻¹·b, and the rule of Cramer writes it down directly.', '如果 det A ≠ 0，方程组恰有一组解 x = A⁻¹·b，克莱姆法则可以把它直接写出来。'] ],
  fx: [['[a, b; c, d][x; y] = [e; f]'], ['x·[a; c] + y·[b; d] = [e; f]', ['The column picture.', '列的图。']], ['x = {e·d − b·f // a·d − b·c},   y = {a·f − c·e // a·d − b·c}', ['The rule of Cramer, for a·d − b·c ≠ 0.', '克莱姆法则，要求 a·d − b·c ≠ 0。']], ['x = A⁻¹·b']],
  ex: { q: ['Solve 3x + y = 9 and x − 2y = −4, and check the answer in both pictures.', '解方程组 3x + y = 9，x − 2y = −4，并在两种图里检查答案。'],
    steps: [
      ['Matrix form: `[3, 1; 1, −2][x; y] = [9; −4]`.', '矩阵形式：`[3, 1; 1, −2][x; y] = [9; −4]`。'],
      ['From the first equation y = 9 − 3x. Put it into the second: x − 2·(9 − 3x) = −4, so 7x = 14 and x = 2. Then y = 9 − 3 × 2 = 3.', '由第一个方程得 y = 9 − 3x，代入第二个：x − 2·(9 − 3x) = −4，所以 7x = 14，x = 2。于是 y = 9 − 3 × 2 = 3。'],
      ['Row picture: the point (2, 3) is on both lines, because 3 × 2 + 3 = 9 and 2 − 2 × 3 = −4.', '行的图：点 (2, 3) 在两条直线上，因为 3 × 2 + 3 = 9，2 − 2 × 3 = −4。'],
      ['Column picture: 2·(3, 1) + 3·(1, −2) = (6, 2) + (3, −6) = (9, −4).', '列的图：2·(3, 1) + 3·(1, −2) = (6, 2) + (3, −6) = (9, −4)。'],
      ['Cramer agrees: the determinant is 3 × (−2) − 1 × 1 = −7, and x = (9 × (−2) − 1 × (−4)) ÷ (−7) = 2.', '克莱姆法则给出同样的结果：行列式是 3 × (−2) − 1 × 1 = −7，x = (9 × (−2) − 1 × (−4)) ÷ (−7) = 2。'] ],
    given: [[[3, 1], [1, -2]]], also: ['[9; −4]'],
    check: () => { const A = [[3, 1], [1, -2]], b = [9, -4], x = solve2(A, b).x, [c1, c2] = cols(A); return [['[3, 1; 1, −2]', mf(A)], ['x = 2', `x = ${fmt(x[0])}`], ['9 − 3 × 2 = 3', `9 − 3 × 2 = ${fmt(x[1])}`], ['(2, 3)', vs(x)], ['(3, 1)', vs(c1)], ['(1, −2)', vs(c2)], ['(6, 2)', vs(mul(2, c1))], ['(3, −6)', vs(mul(3, c2))], ['(9, −4)', vs(ap(A, x))], ['3 × (−2) − 1 × 1 = −7', `3 × (−2) − 1 × 1 = ${fmt(det(A))}`], ['÷ (−7) = 2', `÷ (−7) = ${fmt((b[0] * A[1][1] - A[0][1] * b[1]) / det(A))}`]]; } },
  why: [
    ['The two pictures are the same numbers read two ways. Reading A·x by rows gives the equations, and reading it by columns gives the combination x·(a, c) + y·(b, d).', '两种图是同一组数的两种读法。按行读 A·x 得到的是方程，按列读得到的是组合 x·(a, c) + y·(b, d)。'],
    ['Why there is exactly one solution when det A ≠ 0: the columns are then independent, so they form a basis, and every vector b has exactly one pair of weights.', '为什么 det A ≠ 0 时恰有一组解：这时两列线性无关，构成一组基，于是每个向量 b 都只对应一组权重。'],
    ['The rule of Cramer comes from elimination: multiply the first equation by d and the second by b, and subtract. The y terms cancel and (a·d − b·c)·x = e·d − b·f is left.', '克莱姆法则来自消元：第一个方程乘以 d，第二个方程乘以 b，再相减。含 y 的项抵消，只剩 (a·d − b·c)·x = e·d − b·f。'] ],
  traps: [['An equation with x·y, x² or 1 ÷ x in it is not linear, and none of this applies to it. Also keep the unknowns in the same order in every equation before reading off the matrix.', '含有 x·y、x² 或 1 ÷ x 的方程不是线性方程，这里的方法都用不上。另外，读出矩阵之前，要先让每个方程里的未知数按相同的顺序排好。']],
  pic: { S: { p: [1, 2], b: [3, 1], col: false }, tip: ['Row picture: drag the dark point and both lines follow. Column picture: drag the target b and the mix follows.', '行的图：拖动深色的点，两条线会跟着走。列的图：拖动目标 b，组合会跟着变。'],
    A: [[1, 1], [-1, 1]],
    draw(S) { const A = this.A, [c1, c2] = cols(A); return S.col ? { r: 7, vecs: [...chain(c1, c2, S.p[0], S.p[1], 'i', 'j'), { v: c1, c: 'i', lab: 'a₁' }, { v: c2, c: 'j', lab: 'a₂' }], pts: [{ p: S.b, c: 't', id: 'b', lab: 'b' }] } : { r: 7, lines: [lineOf(A[0], S.b[0], 'u'), lineOf(A[1], S.b[1], 'v')], pts: [{ p: S.p, c: 'w', id: 'p' }] }; },
    read: S => [[['equations', '方程'], `x + y = ${fmt(S.b[0])},   −x + y = ${fmt(S.b[1])}`], [['solution', '解'], `x = ${fmt(S.p[0])},   y = ${fmt(S.p[1])}`], [['column picture', '列的图'], `${fmt(S.p[0])}·(1, −1) + ${fmt(S.p[1])}·(1, 1) = ${vs(S.b)}`]],
    btns: S => S.col ? [['row', ['Show the row picture', '看行的图']]] : [['col', ['Show the column picture', '看列的图']]], press: (S, id) => { S.col = id === 'col'; },
    tidy(S) { if (S.col) S.p = ap(inv(this.A), S.b); S.p = S.p.map(x => Math.max(-3, Math.min(3, x))); S.b = ap(this.A, S.p); } } },

/* ------------------------------------------------------------------ elimination */
{ id: 'elimination', ch: 'sys', n: ['Elimination', '消元法'], words: ['augmented', 'rowop', 'elimination'], pre: ['system'], next: ['solutions'],
  one: ['Elimination solves a system with row operations, which change the equations but never the solutions, until the answer can be read off.', '消元法用行变换来解方程组：行变换会改变方程，却不改变解，一直做到答案可以直接读出来为止。'],
  def: [
    ['The augmented matrix [A | b] is the coefficient matrix with the right sides as one more column. Each row is one equation.', '增广矩阵 [A | b] 是在系数矩阵右边再加一列右端项。每一行是一个方程。'],
    ['There are three row operations: swap two rows; multiply a row by a number that is not 0; add a multiple of one row to another row. Each can be undone by an operation of the same kind, so the new system has exactly the same solutions.', '行变换有三种：两行对调；一行乘以一个非零的数；把一行的若干倍加到另一行上。每一种都能用同类的变换还原，所以新的方程组和原来的解完全相同。'],
    ['The method of Gauss: work through the columns from left to right. In each column choose an entry that is not 0, the pivot, swapping rows if needed, and use it to make zeros below. The table is then a triangle (row echelon form), and the unknowns follow from the bottom row upwards. Going on to make every pivot 1 and to clear the entries above it too gives the reduced form, where the solution stands in the last column.', '高斯消元法：从左到右逐列处理。在每一列选一个非零的数作为主元（必要时对调两行），用它把下面的数消成 0。这时表格成了三角形（行阶梯形），再从最后一行往上逐个求出未知数。继续把每个主元化成 1，并把主元上面的数也消掉，就得到简化的形式，解就写在最后一列。'],
    ['Two special rows can appear. A row [0, 0 | c] with c ≠ 0 says 0 = c: there is no solution. A row [0, 0 | 0] says nothing: one equation fewer, and if there are then fewer pivots than unknowns, there are infinitely many solutions.', '可能出现两种特殊的行。形如 [0, 0 | c]（c ≠ 0）的行说的是 0 = c：无解。形如 [0, 0 | 0] 的行什么也没说：等于少了一个方程；如果这时主元比未知数少，就有无穷多组解。'] ],
  fx: [['[a, b | e; c, d | f]', ['The augmented matrix of two equations.', '两个方程的增广矩阵。']], ['R₂ ← R₂ − {c // a}·R₁', ['The move that clears c, when a ≠ 0.', '把 c 消成 0 的那一步，要求 a ≠ 0。']], ['[1, 0 | x; 0, 1 | y]', ['The goal: the solution in the last column.', '目标：解出现在最后一列。']], ['[0, 0 | c],   c ≠ 0', ['The sign of a system with no solution.', '方程组无解的标志。']]],
  ex: { q: ['Solve 2x + y = 7 and 4x − y = 5 by elimination.', '用消元法解 2x + y = 7，4x − y = 5。'],
    steps: [
      ['Write the table: `[2, 1 | 7; 4, −1 | 5]`.', '写成表格：`[2, 1 | 7; 4, −1 | 5]`。'],
      ['Clear the 4 below the first pivot, R₂ ← R₂ − 2·R₁: `[2, 1 | 7; 0, −3 | −9]`.', '把第一个主元下面的 4 消掉，R₂ ← R₂ − 2·R₁：`[2, 1 | 7; 0, −3 | −9]`。'],
      ['Make the second pivot 1, multiplying R₂ by −1 ÷ 3: `[2, 1 | 7; 0, 1 | 3]`. This row says y = 3.', '把第二个主元化成 1，R₂ 乘以 −1 ÷ 3：`[2, 1 | 7; 0, 1 | 3]`。这一行说的是 y = 3。'],
      ['Clear the 1 above it, R₁ ← R₁ − R₂: `[2, 0 | 4; 0, 1 | 3]`.', '把它上面的 1 消掉，R₁ ← R₁ − R₂：`[2, 0 | 4; 0, 1 | 3]`。'],
      ['Halve R₁: `[1, 0 | 2; 0, 1 | 3]`. So x = 2 and y = 3. Check: 2 × 2 + 3 = 7 and 4 × 2 − 3 = 5.', 'R₁ 除以 2：`[1, 0 | 2; 0, 1 | 3]`。所以 x = 2，y = 3。检查：2 × 2 + 3 = 7，4 × 2 − 3 = 5。'] ],
    check: () => { const x = solve2([[2, 1], [4, -1]], [7, 5]).x; return [...[0, 1, 2, 3, 4].map(n => [['[2, 1 | 7; 4, −1 | 5]', '[2, 1 | 7; 0, −3 | −9]', '[2, 1 | 7; 0, 1 | 3]', '[2, 0 | 4; 0, 1 | 3]', '[1, 0 | 2; 0, 1 | 3]'][n], tf(EL.at(n))]), ['x = 2', `x = ${fmt(x[0])}`], ['y = 3', `y = ${fmt(x[1])}`], ['2 × 2 + 3 = 7', `2 × 2 + 3 = ${fmt(2 * x[0] + x[1])}`], ['4 × 2 − 3 = 5', `4 × 2 − 3 = ${fmt(4 * x[0] - x[1])}`]]; } },
  why: [
    ['Why a row operation keeps the solutions: if (x, y) satisfies the rows R₁ and R₂, it also satisfies R₂ + k·R₁, because equal things were added to equal things. And the old R₂ can be recovered as (R₂ + k·R₁) − k·R₁, so no solution is gained and none is lost. Scaling by a number that is not 0 and swapping can be undone in the same way.', '为什么行变换不改变解：如果 (x, y) 满足 R₁ 和 R₂ 这两行，它也满足 R₂ + k·R₁，因为等量加等量仍然相等。而原来的 R₂ 可以由 (R₂ + k·R₁) − k·R₁ 还原，所以解既不会多，也不会少。乘以非零的数和对调两行，同样都能还原。'],
    ['In the picture, each move replaces one line by another line through the same crossing point. At the end the two lines are x = 2 and y = 3, and the crossing point can be read off.', '在图上，每一步都是把一条直线换成经过同一个交点的另一条直线。到最后两条线变成 x = 2 和 y = 3，交点一眼就能读出来。'],
    ['The method needs about n³ ÷ 3 multiplications for n unknowns, which is why a computer can solve systems with millions of unknowns.', '对 n 个未知数，这个方法大约需要 n³ ÷ 3 次乘法，所以计算机能解有上百万个未知数的方程组。'] ],
  traps: [['A row operation acts on the whole row, the right side included. Forgetting the last column is the most common slip. And two moves cannot be merged if the second uses a row the first has just changed.', '行变换要作用在整行上，包括右端项，最常见的失误就是漏掉最后一列。另外，如果第二步用到的行刚被第一步改过，这两步就不能合并成一步来做。']],
  pic: { S: { n: 0 }, tip: ['Press the button. Each row move turns one line, and the crossing point never moves.', '按下按钮。每一步行变换转动一条直线，而交点始终不动。'],
    draw: S => { const A = EL.at(S.n).map(r => r.map(num)); return { r: 6, lines: [lineOf(A[0], A[0][2], 'u'), lineOf(A[1], A[1][2], 'v')], pts: [{ p: [2, 3], c: 'w' }] }; },
    read: S => { const A = EL.at(S.n), N = A.map(r => r.map(num)); return [[['table', '表格'], tf(A)], [['equations', '方程'], `${eqn(N[0], N[0][2])},   ${eqn(N[1], N[1][2])}`], [['last move', '刚做的一步'], S.n ? EL.say[S.n - 1] : ['none yet', '还没有']], [['both lines pass through', '两条线都经过'], '(2, 3)']]; },
    btns: S => S.n < EL.ops.length ? [['next', ['Do the next row move', '做下一步行变换']]] : [['again', ['Start again', '从头再来']]], press: (S, id) => { S.n = id === 'next' ? S.n + 1 : 0; } } },

/* ------------------------------------------------------------------ how many solutions */
{ id: 'solutions', ch: 'sys', n: ['One solution, none, or infinitely many', '一组解、无解或无穷多组解'], words: ['solutions', 'rank', 'nullspace'], pre: ['system', 'detsign'], next: ['leastsquares'],
  one: ['A linear system has exactly one solution, no solution or infinitely many. Which one depends on the rank of the matrix and on whether the right side can be reached.', '线性方程组要么恰有一组解，要么无解，要么有无穷多组解。属于哪一种，取决于矩阵的秩，以及右端能不能被到达。'],
  def: [
    ['The column space C(A) is the span of the columns of A: all the vectors A·x. The rank of A is its dimension, the number of independent columns. It equals the number of pivots in elimination, and also the number of independent rows.', '列空间 C(A) 是 A 的各列张成的空间，也就是所有 A·x 组成的集合。A 的秩是列空间的维数，即线性无关的列的个数。它等于消元时主元的个数，也等于线性无关的行的个数。'],
    ['The null space N(A) is the set of all x with A·x = 0. It is a subspace, and its dimension is n − rank A, where n is the number of unknowns.', '零空间 N(A) 是满足 A·x = 0 的所有 x 组成的集合。它是一个子空间，维数是 n − rank A，其中 n 是未知数的个数。'],
    ['A·x = b can be solved exactly when b lies in the column space. If p is one solution, then all solutions are p + n with n in the null space. So when the null space is only {0} there is at most one solution, and when it is larger there are none or infinitely many.', 'A·x = b 有解，当且仅当 b 在列空间里。如果 p 是一组解，那么全部的解就是 p + n，其中 n 取遍零空间。所以零空间只有 {0} 时，解至多一组；零空间更大时，要么无解，要么有无穷多组解。'],
    ['For two equations and two unknowns: det A ≠ 0 (rank 2) gives exactly one solution for every b. If det A = 0 and A ≠ 0 (rank 1), the column space is a line. With b on that line there is a whole line of solutions, otherwise there is none.', '对两个方程、两个未知数：det A ≠ 0（秩为 2）时，每个 b 都恰有一组解。det A = 0 且 A ≠ 0（秩为 1）时，列空间是一条直线：b 在这条线上，解就有一整条直线那么多；否则无解。'] ],
  fx: [['rank A + dim N(A) = n', ['Directions that survive plus directions that are crushed: all n of them.', '保留下来的方向加上被压掉的方向，正好是全部 n 个。']], [['A·x = b can be solved   ⇔   b ∈ C(A)', 'A·x = b 有解   ⇔   b ∈ C(A)']], ['x = p + t·n,   A·p = b,   A·n = 0', ['All solutions: one solution plus the null space.', '全部的解：一组特解加上零空间。']]],
  ex: { q: ['Let `A = [2, −1; −4, 2]`. Solve A·x = b for b = (3, −6) and for b = (3, 1).', '设 `A = [2, −1; −4, 2]`。分别对 b = (3, −6) 和 b = (3, 1) 解 A·x = b。'],
    steps: [
      ['det A = 2 × 2 − (−1) × (−4) = 0. The columns (2, −4) and (−1, 2) lie on one line, so the rank is 1 and the column space is the line through (2, −4).', 'det A = 2 × 2 − (−1) × (−4) = 0。两列 (2, −4) 和 (−1, 2) 共线，所以秩是 1，列空间是过 (2, −4) 的直线。'],
      ['Null space: 2x − y = 0, so y = 2x. It is all multiples of (1, 2), and indeed A·(1, 2) = (0, 0).', '零空间：2x − y = 0，即 y = 2x。它是 (1, 2) 的所有倍数，确实 A·(1, 2) = (0, 0)。'],
      ['b = (3, −6) is 1.5 times the first column, so it can be reached. One solution is p = (2, 1), because A·(2, 1) = (3, −6). All solutions are (2, 1) + t·(1, 2), for example (3, 3): infinitely many.', 'b = (3, −6) 是第一列的 1.5 倍，所以能到达。一组解是 p = (2, 1)，因为 A·(2, 1) = (3, −6)。全部的解是 (2, 1) + t·(1, 2)，比如 (3, 3)：有无穷多组。'],
      ['b = (3, 1) is not on that line. The equations read 2x − y = 3 and −4x + 2y = 1, and −2 times the first would need −6 = 1. No solution.', 'b = (3, 1) 不在这条线上。方程是 2x − y = 3 和 −4x + 2y = 1，第一个乘以 −2 就会要求 −6 = 1。无解。'] ],
    given: [[[2, -1], [-4, 2]]], also: ['(1, 2)', '(2, 1)'],
    check: () => { const A = [[2, -1], [-4, 2]]; return [['2 × 2 − (−1) × (−4) = 0', `2 × 2 − (−1) × (−4) = ${fmt(det(A))}`], ['(2, −4)', vs(cols(A)[0])], ['(−1, 2)', vs(cols(A)[1])], ['(0, 0)', vs(ap(A, [1, 2]))], ['(3, −6)', vs(mul(1.5, cols(A)[0]))], ['(3, −6)', vs(ap(A, [2, 1]))], ['(3, 3)', vs(add([2, 1], [1, 2]))], ['(3, −6)', vs(ap(A, [3, 3]))], ['many', solve2(A, [3, -6]).kind, 1], ['none', solve2(A, [3, 1]).kind, 1]]; } },
  why: [
    ['Why all solutions are p + n: if A·x = b and A·p = b, then A·(x − p) = 0, so x − p lies in the null space. The other way round, A·(p + n) = b + 0 = b.', '为什么全部的解都是 p + n：如果 A·x = b 且 A·p = b，那么 A·(x − p) = 0，所以 x − p 在零空间里。反过来，A·(p + n) = b + 0 = b。'],
    ['Why there are never exactly two solutions: if x₁ and x₂ are two different solutions, then x₁ − x₂ is a vector of the null space that is not zero, and so is each of its multiples. So x₁ + t·(x₁ − x₂) is a solution for every t: a whole line of them.', '为什么不会恰好有两组解：如果 x₁、x₂ 是两组不同的解，那么 x₁ − x₂ 是零空间里的一个非零向量，它的每个倍数也都在零空间里。于是对每个 t，x₁ + t·(x₁ − x₂) 都是解：一整条直线。'],
    ['The rank counts the directions that survive the matrix, and the dimension of the null space counts the directions that are crushed to zero. Together they are all the directions there were: n.', '秩数的是经过矩阵之后保留下来的方向，零空间的维数数的是被压成零的方向。两者合起来就是原来全部的方向：n 个。'] ],
  traps: [['As many equations as unknowns does not promise exactly one solution. What counts is the number of independent equations, which is the rank.', '方程的个数和未知数一样多，并不能保证恰有一组解。真正算数的是线性无关的方程的个数，也就是秩。']],
  pic: { S: { par: false, c: -1 }, tip: ['The blue line is x + 2y = 2. Slide the purple line, or make the two lines parallel.', '蓝线是 x + 2y = 2。移动紫线，或者让两条线平行。'],
    sys: S => ({ m: [[1, 2], S.par ? [2, 4] : [1, -1]], b: [2, S.c] }),
    draw(S) { const { m, b } = this.sys(S), s = solve2(m, b); return { r: 6, lines: [lineOf(m[0], b[0], 'u'), lineOf(m[1], b[1], 'v', { dash: s.kind === 'many' })], pts: s.kind === 'one' ? [{ p: s.x, c: 'w' }] : [] }; },
    read(S) { const { m, b } = this.sys(S), s = solve2(m, b), d = det(m); return [[['equations', '方程'], `x + 2y = 2,   ${eqn(m[1], b[1])}`], ['det A', fmt(d)], [['rank', '秩'], d ? '2' : '1'], [['null space', '零空间'], d ? ['only (0, 0)', '只有 (0, 0)'] : ['all multiples of (2, −1)', '(2, −1) 的所有倍数']],
      [['solutions', '解'], s.kind === 'one' ? [`exactly one: ${vs(s.x)}`, `恰有一组：${vs(s.x)}`] : s.kind === 'none' ? ['none: the lines never meet', '无解：两条线永不相交'] : ['infinitely many: the same line twice', '无穷多组：同一条线写了两遍']]]; },
    btns: S => [['par', S.par ? ['Make the lines cross', '让两条线相交'] : ['Make the lines parallel', '让两条线平行']], ...(S.c > -5 ? [['down', ['Purple line: right side − 1', '紫线：右端 − 1']]] : []), ...(S.c < 7 ? [['up', ['Purple line: right side + 1', '紫线：右端 + 1']]] : [])],
    press: (S, id) => { if (id === 'par') { S.par = !S.par; S.c = S.par ? 2 : -1; } else S.c += id === 'up' ? 1 : -1; } } }
);
})();
