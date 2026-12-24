/* Scenes for chapters 7 to 9: the dot product, eigenvectors, a change of basis. See scenes.js for how a scene is written. */
(function (root) {
'use strict';
const { add, h } = root.SCENES, { W, H, TAU, clamp, lerp, ease, seg, rnd, mix, fmt, I2, photo } = h;
const DARK = '#1B2547', LIT = '#FFD84D', shade = f => mix(DARK, LIT, clamp(f));
const nrm = (x, y) => { const d = Math.hypot(x, y) || 1; return [x / d, y / d]; };
const grey = v => { const g = Math.round(clamp(v, 0, 255)); return `rgb(${g},${g},${g})`; };

/* ------------------------------------------------------------ 7. How a game lights a wall */
add('dot-light', { drag: true, on: { drag: [1, 2, 3] }, tip: ['Move the pointer over the picture, or drag, to carry the light.', '在画面上移动指针，或者拖动，就能带着光源走。'], th: [2, 1.4],
  draw(k, b, t, S) { const { P } = k, G = 388, C = [300, G], R = 150, N = 7, mine = S.live < 2.5 && S.px != null;
    const lamp = (x, y) => { k.circle(x, y, 27, mix(P.y, P.paper, .6)); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + S.now * .5; k.line(x + 19 * Math.cos(a), y + 19 * Math.sin(a), x + 28 * Math.cos(a), y + 28 * Math.sin(a), P.t, 2.5); } k.circle(x, y, 13, P.y, P.ink, 2.5); };
    const ground = () => { k.line(24, G, W - 24, G, P.ink, 3); for (let x = 36; x < W - 24; x += 22) k.line(x, G + 4, x - 9, G + 15, P.axis, 1.5); };
    if (b === 1) { /* one face and the lamp */
      const T = [220, 300], a = 1.25 * Math.sin(t * .7), L = mine ? [S.px, Math.min(S.py, T[1] + 60)] : [T[0] + 200 * Math.sin(a), T[1] - 200 * Math.cos(a)], l = nrm(L[0] - T[0], L[1] - T[1]), d = -l[1];
      k.cap(['Brightness = face arrow · light arrow', '亮度 = 面的箭头 · 光的箭头']);
      k.rect(T[0] - 100, T[1], 200, 22, shade(Math.max(0, d)), P.ink, 4, 3); k.line(T[0], T[1], T[0], T[1] - 110 * d, P.y, 10);
      k.line(T[0] + 110 * l[0], T[1] + 110 * l[1], T[0], T[1] + 110 * l[1], P.axis, 2, [4, 6]);
      k.arrow(T[0], T[1], T[0], T[1] - 110, P.u, 5, { lab: ['face arrow', '面的箭头'] }); k.arrow(T[0], T[1], T[0] + 110 * l[0], T[1] + 110 * l[1], P.t, 5, { lab: ['to the light', '指向光源'] }); lamp(L[0], L[1]);
      k.note(['dot product', '点积'], 450, 150); k.text(fmt(d), 450, 198, { size: 40, w: 800, mono: true, col: d < 0 ? P.bad : P.ink });
      k.note(['brightness of the face', '这个面的亮度'], 450, 244); k.rect(450, 256, 150, 34, shade(Math.max(0, d)), P.ink, 6, 2.5);
      k.note(['both arrows have length 1', '两个箭头的长度都是 1'], 450, 330, { size: 12.5 }); k.note(['yellow: how far one reaches along the other', '黄色：一个箭头沿另一个方向走了多远'], 320, 420, { align: 'center', size: 12.5 }); return; }
    if (b === 3) { /* a solar panel does the same sum */
      const a = Math.PI / 2 + 1.3 * Math.sin(t * .45), sun = mine ? [S.px, Math.min(S.py, G - 60)] : [320 + 270 * Math.cos(a), 350 - 270 * Math.sin(a)];
      k.cap(['A solar panel: power = panel arrow · sun arrow', '太阳能板：功率 = 板的箭头 · 太阳的箭头']); ground(); lamp(sun[0], sun[1]);
      const panel = (cx, cy, n, lab) => { const s = nrm(sun[0] - cx, sun[1] - cy), d = Math.max(0, n[0] * s[0] + n[1] * s[1]), dx = -n[1], dy = n[0];
        k.line(cx, cy, cx, G, P.ink, 5); k.line(cx - 62 * dx, cy - 62 * dy, cx + 62 * dx, cy + 62 * dy, P.ink, 12); k.line(cx - 58 * dx, cy - 58 * dy, cx + 58 * dx, cy + 58 * dy, mix(P.u, P.paper, .25), 7);
        k.arrow(cx, cy, cx + 70 * n[0], cy + 70 * n[1], P.u, 4); k.arrow(cx, cy, cx + 70 * s[0], cy + 70 * s[1], P.t, 4);
        k.note(lab, cx, G + 28, { align: 'center', size: 13 }); k.bar(cx - 60, G + 38, 120, 14, d, P.good); k.text(`${Math.round(d * 100)}%`, cx + 70, G + 51, { size: 15, mono: true, w: 700 }); };
      panel(190, 300, nrm(.35, -1), ['a panel fixed on a roof', '固定在屋顶上的板']); const s2 = nrm(sun[0] - 450, sun[1] - 300); panel(450, 300, s2, ['a panel that turns with the sun', '跟着太阳转的板']); return; }
    /* the faces of a low dome: a rock in a game, seen from the side */
    const pts = Array.from({ length: N + 1 }, (_, i) => { const a = Math.PI - i / N * Math.PI; return [C[0] + R * Math.cos(a), C[1] - R * Math.sin(a)]; });
    const faces = pts.slice(0, N).map((p, i) => { const q = pts[i + 1], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; return { p, q, m, n: nrm(m[0] - C[0], m[1] - C[1]) }; });
    ground();
    if (b === 0) { k.cap(['A game world is made of flat faces', '游戏世界是由一个个平面拼成的']); const n = Math.min(N, Math.floor(t * 2.2));
      faces.forEach((f, i) => { k.poly([C, f.p, f.q], mix(P.u, P.paper, .78), P.ink, 2.5); if (i < n) k.arrow(f.m[0], f.m[1], f.m[0] + 52 * f.n[0], f.m[1] + 52 * f.n[1], P.u, 4); });
      k.note(['each face keeps one arrow that points straight out', '每个面都带着一个笔直朝外的箭头'], 320, 426, { align: 'center' }); k.tag(['a rock, seen from the side', '一块石头，从侧面看'], 300, 330, P.ink, { align: 'center' }); return; }
    const a = Math.PI / 2 + 1.38 * Math.sin(t * .6), L = mine ? [S.px, Math.min(S.py, G - 20)] : [C[0] + 262 * Math.cos(a), C[1] - 40 - 205 * Math.sin(a)];
    k.cap(['Towards the light: near 1. Turned away: 0 or less, so dark.', '朝着光：接近 1。背着光：0 或更小，所以是暗的。']);
    faces.forEach(f => { const l = nrm(L[0] - f.m[0], L[1] - f.m[1]), d = f.n[0] * l[0] + f.n[1] * l[1]; k.poly([C, f.p, f.q], shade(Math.max(0, d)), P.ink, 2.5); k.line(f.m[0], f.m[1], f.m[0] + 22 * f.n[0], f.m[1] + 22 * f.n[1], P.u, 3);
      k.text(fmt(d, 1), f.m[0] + 44 * f.n[0], f.m[1] + 44 * f.n[1] + 5, { size: 15, mono: true, w: 800, align: 'center', col: d < 0 ? P.bad : P.ink, halo: true }); });
    lamp(L[0], L[1]); k.note(['one dot product for every face, on every frame', '每一帧，每个面都算一次点积'], 320, 426, { align: 'center' }); } });

/* ------------------------------------------------------------ 7. When two sentences point the same way */
const TXT = [[62, ['cheap hotels', '便宜的旅馆'], 'u'], [52, ['low cost places to sleep', '花钱不多的住处'], 'v'], [72, ['a budget room for a night', '住一晚的实惠房间'], 'j'], [-24, ['football results', '足球比分'], 'i'], [156, ['how to bake bread', '怎样烤面包'], 't']];
add('dot-search', { drag: true, on: { drag: [2, 3] }, tip: ['Move the pointer over the picture, or drag, to turn the arrow.', '在画面上移动指针，或者拖动，就能转动箭头。'], th: [1, 3],
  draw(k, b, t, S) { const { P } = k, rad = d => d * Math.PI / 180, mine = S.live < 2.5 && S.px != null;
    const legend = (x, y, order, scores) => order.forEach((i, r) => { const yy = y + r * 34; k.circle(x + 11, yy - 5, 11, P[TXT[i][2]]); k.text(String(i + 1), x + 11, yy, { size: 13, w: 800, col: P.paper, align: 'center' }); k.text(TXT[i][1], x + 30, yy, { size: 14, w: r === 0 && scores ? 800 : 600 });
      if (scores) k.text(fmt(scores[i]), x + 256, yy, { size: 14, mono: true, w: 700, align: 'right', col: r === 0 ? P.good : P.mut }); });
    const arrows = (O, len, n = 5, thin) => TXT.slice(0, n).forEach((s, i) => { const a = rad(s[0]), x = O[0] + len * Math.cos(a), y = O[1] - len * Math.sin(a); k.arrow(O[0], O[1], x, y, P[s[2]], thin ? 3 : 5); const bx = O[0] + (len + 17) * Math.cos(a), by = O[1] - (len + 17) * Math.sin(a); k.circle(bx, by, 11, P[s[2]]); k.text(String(i + 1), bx, by + 5, { size: 13, w: 800, col: P.paper, align: 'center' }); });
    if (b === 0) { k.cap(['Old search matched words. New search compares arrows.', '旧式搜索比对字词，新式搜索比较箭头。']);
      k.note(['you type', '你输入的'], 40, 88); k.rect(40, 96, 150, 42, P.paper, P.ink, 8, 2.5); k.text(['car', '汽车'], 115, 124, { size: 20, w: 800, align: 'center' });
      k.note(['the page says', '网页上写的'], 260, 88); k.rect(260, 96, 190, 42, P.paper, P.ink, 8, 2.5); k.text(['automobile', '轿车'], 355, 124, { size: 20, w: 800, align: 'center' });
      k.text('≠', 225, 126, { size: 26, w: 800, align: 'center', col: P.bad }); k.tick(486, 117, false); k.note(['no shared word, so the page is missed', '没有相同的词，这个网页就被漏掉了'], 40, 166);
      const i = [0, 3, 4][Math.floor(t / 2.8) % 3], p = (t % 2.8) / 2.8, R = rnd(31 + i * 7), nums = Array.from({ length: 5 }, () => fmt(R() * 2 - 1));
      k.tag(TXT[i][1], 40, 262, P[TXT[i][2]]); k.arrow(236, 257, 268, 257, P.ink, 3); k.rect(278, 228, 104, 58, P.hi, P.ink, 10, 2.5); k.text(['trained', '训练好的'], 330, 253, { size: 13, w: 700, align: 'center' }); k.text(['program', '程序'], 330, 271, { size: 13, w: 700, align: 'center' }); k.arrow(392, 257, 424, 257, P.ink, 3);
      if (p > .3) nums.forEach((s, j) => { if (p > .3 + j * .07) k.text(s, 436, 210 + j * 24, { size: 16, mono: true, w: 700, col: P[TXT[i][2]] }); }); if (p > .7) k.text('…', 436, 334, { size: 16, mono: true, w: 700, col: P[TXT[i][2]] });
      k.c.strokeStyle = P.ink; k.c.lineWidth = 2.5; k.c.beginPath(); k.c.moveTo(430, 190); k.c.lineTo(424, 190); k.c.lineTo(424, 342); k.c.lineTo(430, 342); k.c.moveTo(498, 190); k.c.lineTo(504, 190); k.c.lineTo(504, 342); k.c.lineTo(498, 342); k.c.stroke();
      k.note(['several hundred numbers: one long arrow', '好几百个数：一个很长的箭头'], 620, 366, { size: 12.5, align: 'right' }); k.note(['A sentence goes in. A list of numbers comes out.', '进去的是一句话，出来的是一列数。'], 40, 400); return; }
    if (b === 1) { k.cap(['Similar meanings point in similar directions', '意思相近的话，指向相近的方向']); const O = [200, 300], n = Math.min(5, 1 + Math.floor(t / .9)); k.circle(O[0], O[1], 170, null, P.line, 1.5); arrows(O, 150, n); k.circle(O[0], O[1], 5, P.ink); legend(384, 150, [0, 1, 2, 3, 4].slice(0, n));
      if (n >= 3) k.note(['1, 2 and 3 are all about a cheap place to stay', '1、2、3 说的都是便宜的住处'], 320, 430, { align: 'center' }); return; }
    if (b === 2) { k.cap(['Multiply matching numbers, add them all up', '把位置对应的数相乘，再全部加起来']); const O = [170, 290], a0 = rad(30), th = mine ? Math.atan2(O[1] - S.py, S.px - O[0]) - a0 : rad(90 + 90 * Math.sin(t * .5 - 1.2)), a = [Math.cos(a0), Math.sin(a0)], q = [Math.cos(a0 + th), Math.sin(a0 + th)], d = a[0] * q[0] + a[1] * q[1];
      k.circle(O[0], O[1], 130, null, P.line, 1.5); k.arrow(O[0], O[1], O[0] + 130 * a[0], O[1] - 130 * a[1], P.u, 5, { lab: ['text 1', '第一段话'] }); k.arrow(O[0], O[1], O[0] + 130 * q[0], O[1] - 130 * q[1], P.v, 5, { lab: ['text 2', '第二段话'] }); k.circle(O[0], O[1], 5, P.ink);
      const X = 372; [0, 1].forEach(i => { const y = 150 + i * 36; k.text(fmt(a[i]), X + 44, y, { size: 18, mono: true, w: 700, col: P.u, align: 'right' }); k.text('×', X + 62, y, { size: 18, w: 700, align: 'center' }); k.text(fmt(q[i]), X + 136, y, { size: 18, mono: true, w: 700, col: P.v, align: 'right' }); k.text('=', X + 154, y, { size: 18, w: 700, align: 'center' }); k.text(fmt(a[i] * q[i]), X + 226, y, { size: 18, mono: true, w: 700, align: 'right' }); });
      k.line(X + 164, 198, X + 230, 198, P.ink, 2.5); k.note(['score', '得分'], X, 244); k.text(fmt(d), X + 226, 248, { size: 34, mono: true, w: 800, align: 'right', col: d > .8 ? P.good : d < -.2 ? P.bad : P.ink });
      k.bar(X, 268, 212, 14, (d + 1) / 2, d > .8 ? P.good : P.u); k.text('−1', X, 304, { size: 13, mono: true, col: P.mut }); k.text('0', X + 106, 304, { size: 13, mono: true, col: P.mut, align: 'center' }); k.text('1', X + 212, 304, { size: 13, mono: true, col: P.mut, align: 'right' });
      k.tag(d > .8 ? ['almost the same direction', '方向几乎相同'] : Math.abs(d) < .25 ? ['little in common', '没有多少共同之处'] : d < -.8 ? ['opposite directions', '方向相反'] : ['somewhere in between', '介于两者之间'], X, 346, d > .8 ? P.good : P.ink);
      k.note(['Real lists have hundreds of rows. The sum works the same way.', '真实的列表有几百行，算法完全一样。'], 320, 430, { align: 'center' }); return; }
    k.cap(['Your question becomes an arrow. The nearest arrows win.', '你的问题变成一个箭头，离它最近的箭头胜出。']); const O = [200, 300], qa = mine ? Math.atan2(O[1] - S.py, S.px - O[0]) : rad(60 + 95 * Math.sin(t * .4)), sc = TXT.map(s => Math.cos(rad(s[0]) - qa)), order = [0, 1, 2, 3, 4].sort((i, j) => sc[j] - sc[i]);
    k.circle(O[0], O[1], 170, null, P.line, 1.5); arrows(O, 150, 5, true); k.arrow(O[0], O[1], O[0] + 128 * Math.cos(qa), O[1] - 128 * Math.sin(qa), P.ink, 7, { lab: ['your question', '你的问题'] }); k.circle(O[0], O[1], 5, P.ink);
    k.note(['best match first', '最接近的排在前面'], 372, 120); k.rect(364, 130, 272, 32, P.hi, null, 8); legend(372, 152, order, sc); k.note(['Songs and products are suggested the same way.', '歌曲和商品也是这样推荐出来的。'], 320, 430, { align: 'center' }); } });

/* ------------------------------------------------------------ 8. The two pure sways of a building */
const PHI = (1 + Math.sqrt(5)) / 2, W1 = 2, W2 = W1 * PHI * PHI, PUSH = [[13, 13], [18, -8], [8, 17], [15, 11]];
add('eig-sway', { act: [['push', ['Push again', '再推一下']]], on: { push: [0, 1, 2] }, tip: ['Press the button to push the building another way.', '按按钮，换一种方式推这座楼。'], th: [1, 2.35],
  draw(k, b, t, S) { const { P } = k, G = 392;
    const ground = () => { k.line(24, G, W - 24, G, P.ink, 3); for (let x = 36; x < W - 24; x += 22) k.line(x, G + 4, x - 9, G + 15, P.axis, 1.5); };
    if (b === 3) { k.cap(['A push in step with a pure sway keeps growing', '推的节奏和某种纯摆动合拍，摆动就越来越大']); ground(); const w = 2.4, cyc = t % 12, grow = 8 + 50 * ease(cyc / 9), s = Math.sin(w * t);
      const tower = (cx, A, ball, lab) => { const top = G - 290, pts = [], pts2 = []; for (let i = 0; i <= 12; i++) { const f = i / 12, x = cx + A * s * f * f, y = G - 290 * f; pts.push([x - 26, y]); pts2.unshift([x + 26, y]); } k.poly(pts.concat(pts2), mix(P.u, P.paper, .8), P.ink, 3);
        for (let i = 2; i <= 11; i++) { const f = i / 12, x = cx + A * s * f * f, y = G - 290 * f; k.line(x - 26, y, x + 26, y, P.axis, 1.5); } k.line(cx, G, cx, top - 16, P.axis, 1.5, [3, 6]);
        if (ball) { const tx = cx + A * s, bx = tx - 2.2 * A * Math.sin(w * t - .5); k.line(tx, top + 14, bx, top + 74, P.ink, 2.5); k.circle(bx, top + 78, 15, P.t, P.ink, 2.5); }
        k.note(lab, cx, G + 30, { align: 'center', size: 13 }); k.text([`top moves ${fmt(A / 20, 1)} m`, `楼顶摆动 ${fmt(A / 20, 1)} 米`], cx, G + 52, { size: 14, w: 700, align: 'center', col: A > 30 ? P.bad : P.ink }); };
      tower(190, grow, false, ['nothing to stop it', '没有东西拦着它']); tower(460, 8, true, ['with a heavy ball hung inside', '楼里吊着一个很重的球']);
      for (let i = 0; i < 3; i++) { const y = 150 + i * 50, e = .5 + .5 * Math.sin(w * t - 1); k.arrow(40, y, 40 + 36 + 24 * e, y, P.v, 4); } k.note(['wind', '风'], 40, 126, { col: P.v }); return; }
    if (S.fresh || S.fire === 'push') { const m = PUSH[(S.n.push || 0) % PUSH.length]; S.e = { a1: b === 0 ? m[0] : b === 1 ? 20 : 0, a2: b === 0 ? m[1] : b === 1 ? 0 : 26, t0: S.now, tr: [] }; if (S.fire === 'push' && b) { S.e.kick = S.now; } }
    const E = S.e, tau = S.now - E.t0, c1 = E.a1 * Math.cos(W1 * tau), c2 = E.a2 * Math.cos(W2 * tau), x1 = c1 + c2, x2 = PHI * c1 - (PHI - 1) * c2, cx = 170, w = 76, h1 = G - 130, h2 = G - 260;
    ground(); k.line(cx, G, cx, h2 - 30, P.axis, 1.5, [3, 6]);
    for (const s of [-1, 1]) { k.line(cx + s * w, G, cx + s * w + x1 * 1.6, h1, P.ink, 5); k.line(cx + s * w + x1 * 1.6, h1, cx + s * w + x2 * 1.6, h2, P.ink, 5); }
    k.rect(cx - w - 12 + x1 * 1.6, h1 - 10, 2 * w + 24, 20, P.u, P.ink, 4, 2.5); k.rect(cx - w - 12 + x2 * 1.6, h2 - 10, 2 * w + 24, 20, P.v, P.ink, 4, 2.5);
    if (Math.abs(x1) > 2) k.arrow(cx, h1 + 28, cx + x1 * 1.6, h1 + 28, P.u, 4); if (Math.abs(x2) > 2) k.arrow(cx, h2 - 28, cx + x2 * 1.6, h2 - 28, P.v, 4);
    k.text(['floor 1', '一层楼板'], cx + x1 * 1.6, h1 + 5, { align: 'center', col: P.paper, size: 13, w: 700 }); k.text(['roof', '屋顶'], cx + x2 * 1.6, h2 + 5, { align: 'center', col: P.paper, size: 13, w: 700 });
    /* the same motion as one moving point: floor 1 across, roof up */
    const Q = [470, 212], U = 3.1, pt = [Q[0] + x1 * U, Q[1] - x2 * U]; k.rect(Q[0] - 128, Q[1] - 128, 256, 256, P.paper, P.line, 10, 1.5);
    k.arrow(Q[0] - 116, Q[1], Q[0] + 118, Q[1], P.axis, 2); k.arrow(Q[0], Q[1] + 116, Q[0], Q[1] - 118, P.axis, 2); k.note(['floor 1', '一层'], Q[0] + 122, Q[1] + 18, { align: 'right', col: P.u, size: 12.5 }); k.note(['roof', '屋顶'], Q[0] + 8, Q[1] - 108, { col: P.v, size: 12.5 });
    const eig = (v, col, on) => { const f = 105 / Math.hypot(v[0], v[1]) / U; k.line(Q[0] - v[0] * f * U, Q[1] + v[1] * f * U, Q[0] + v[0] * f * U, Q[1] - v[1] * f * U, col, on ? 4 : 2, on ? null : [4, 7]); };
    if (b >= 1) { eig([1, PHI], P.t, b === 1); eig([1, -(PHI - 1)], P.j, b === 2); }
    E.tr.push(pt); if (E.tr.length > 260) E.tr.shift(); k.poly(E.tr, null, mix(P.ink, P.paper, .45), 2, true); k.circle(pt[0], pt[1], 8, P.y, P.ink, 2.5);
    if (b === 0) { k.cap(['Push a building and it wobbles in a tangled way', '推一下大楼，它会乱糟糟地晃起来']); k.note(['one point shows both floors at once', '用一个点同时表示两层的位置'], Q[0], Q[1] + 152, { align: 'center', size: 12.5 }); }
    if (b === 1) { k.cap(['Pure sway 1: both floors together, the roof 1.62 times as far', '纯摆动一：两层同向，屋顶走的距离是 1.62 倍']); k.tag(['shape (1, 1.62): only grows and shrinks', '形状 (1, 1.62)：只是伸长和缩短'], Q[0], Q[1] + 156, P.t, { align: 'center' }); }
    if (b === 2) { k.cap(['Pure sway 2: floors against each other, about 2.6 times faster', '纯摆动二：两层反向，快了大约 2.6 倍']); k.tag(['shape (1, −0.62)', '形状 (1, −0.62)'], Q[0], Q[1] + 156, P.j, { align: 'center' }); } } });

/* ------------------------------------------------------------ 8. The surfer who never stops clicking */
const PG = { pos: [[110, 130], [300, 112], [214, 236], [90, 340], [318, 346]], out: [[1, 2], [2], [0], [0, 2], [2, 3]], nm: 'ABCDE', col: ['u', 'v', 'i', 'j', 't'] };
const PM = PG.out.map((_, i) => PG.out.map((o, j) => .03 + .85 * (o.includes(i) ? 1 / o.length : 0)));
const pstep = v => PM.map(r => r.reduce((s, x, j) => s + x * v[j], 0));
const PSTEADY = (() => { let v = [.2, .2, .2, .2, .2]; for (let i = 0; i < 80; i++) v = pstep(v); return v; })();
add('eig-pagerank', { act: [['again', ['Start again', '重新开始']]], on: { again: [1, 2] }, tip: ['Press the button to start the surfer again from nothing.', '按按钮，让这位上网的人从头再来。'], th: [1, 6],
  draw(k, b, t, S) { const { P } = k;
    const page = (i, scale = 1, ring = 0) => { const [x, y] = PG.pos[i]; if (ring) k.circle(x, y, ring, mix(P[PG.col[i]], P.paper, .7)); k.rect(x - 20 * scale, y - 25 * scale, 40 * scale, 50 * scale, P.paper, P.ink, 5, 2.5); for (let r = 0; r < 3; r++) k.line(x - 12 * scale, y + (2 + r * 7) * scale, x + (r === 2 ? 2 : 12) * scale, y + (2 + r * 7) * scale, P.line, 2); k.text(PG.nm[i], x, y - 6 * scale, { size: 17 * scale, w: 800, align: 'center', col: P[PG.col[i]] }); };
    const link = (i, j, col = P.axis, w = 2.5) => { const a = PG.pos[i], q = PG.pos[j], d = nrm(q[0] - a[0], q[1] - a[1]), off = PG.out[j].includes(i) ? 7 : 0, ox = -d[1] * off, oy = d[0] * off; k.arrow(a[0] + d[0] * 34 + ox, a[1] + d[1] * 34 + oy, q[0] - d[0] * 36 + ox, q[1] - d[1] * 36 + oy, col, w); };
    const links = (n = 99) => { let c = 0; PG.out.forEach((o, i) => o.forEach(j => { if (c++ < n) link(i, j); })); };
    const bars = (x, y, v, lab, order = [0, 1, 2, 3, 4], rank) => { if (lab) k.note(lab, x, y - 14); order.forEach((i, r) => { const yy = y + r * 38; if (rank) k.text(String(r + 1), x - 6, yy + 17, { size: 16, w: 800, align: 'right', col: P.mut }); k.text(PG.nm[i], x + 4, yy + 17, { size: 17, w: 800, col: P[PG.col[i]] }); k.bar(x + 26, yy + 3, 140, 18, v[i] / .45, P[PG.col[i]]); k.text(`${Math.round(v[i] * 100)}%`, x + 216, yy + 18, { size: 15, mono: true, w: 700, align: 'right' }); }); };
    if (b === 0) { k.cap(['Do not count the words. Follow the links.', '不去数字词，而是看链接。']); links(Math.floor(t * 1.6)); PG.pos.forEach((_, i) => page(i));
      k.rect(440, 96, 150, 196, P.paper, P.ink, 8, 2.5); for (let r = 0; r < 7; r++) k.text(['shoes shoes shoes', '鞋子 鞋子 鞋子'], 515, 126 + r * 24, { size: 13, w: 600, align: 'center', col: r % 2 ? P.mut : P.ink });
      k.tag(['old way: repeat a word, rise to the top', '旧式搜索：一个词多写几遍，就排到前面'], 628, 322, P.bad, { align: 'right' }); k.note(['a small web: five pages, eight links', '一张小小的网：五个网页，八条链接'], 210, 420, { align: 'center' }); return; }
    if (b === 1) { k.cap(['A surfer clicks links at random, for ever', '一个人随手点链接，永远点下去']); if (S.fresh || S.fire === 'again') S.g = { at: 4, from: 4, t0: S.now, v: [0, 0, 0, 0, 0], n: 0, R: rnd(11 + (S.n.again || 0) * 5), jump: false };
      const g = S.g, HOP = .34; while (S.now - g.t0 >= HOP) { g.t0 += HOP; g.v[g.at]++; g.n++; g.from = g.at; g.jump = g.R() < .15; const o = PG.out[g.at]; g.at = g.jump ? Math.floor(g.R() * 5) : o[Math.floor(g.R() * o.length)]; }
      links(); PG.pos.forEach((_, i) => page(i)); const f = ease((S.now - g.t0) / HOP), A = PG.pos[g.from], Bp = PG.pos[g.at], x = lerp(A[0], Bp[0], f), y = lerp(A[1], Bp[1], f) - (g.jump ? 46 * Math.sin(f * Math.PI) : 0);
      if (g.jump) k.line(A[0], A[1], Bp[0], Bp[1], P.y, 3, [3, 7]); k.circle(x, y, 11, P.y, P.ink, 3);
      bars(410, 150, g.v.map(c => c / Math.max(1, g.n)), ['share of all visits', '占全部访问的比例']); k.text([`${g.n} clicks`, `点了 ${g.n} 次`], 410, 370, { size: 16, w: 700, mono: true }); k.note(['dotted: a jump to a random page', '虚线：跳到随便一个网页'], 210, 426, { align: 'center', size: 12.5 }); return; }
    if (b === 2) { k.cap(['One click is one multiplication by the link table', '点一次，就是用链接表乘一次']); if (S.fresh || S.fire === 'again') S.g2 = { v: [0, 0, 0, 0, 1], pv: [0, 0, 0, 0, 1], n: 0, t0: S.now };
      const g = S.g2, STEP = .9; while (S.now - g.t0 >= STEP && g.n < 18) { g.t0 += STEP; g.pv = g.v; g.v = pstep(g.v); g.n++; } if (g.n >= 18 && S.now - g.t0 > 4) { g.v = g.pv = [0, 0, 0, 0, 1]; g.n = 0; g.t0 = S.now; }
      const f = ease((S.now - g.t0) / (STEP * .7)), v = g.v.map((x, i) => lerp(g.pv[i], x, f)), X = 40, Y = 120, cw = 42, rh = 30; k.note(['from page', '从哪一页来'], X + 30 + cw * 2.5, Y - 30, { align: 'center', size: 12.5 });
      PG.nm.split('').forEach((c, j) => { k.text(c, X + 30 + cw * (j + .5), Y - 8, { size: 15, w: 800, align: 'center', col: P[PG.col[j]] }); k.text(c, X + 8, Y + rh * (j + .5) + 6, { size: 15, w: 800, align: 'center', col: P[PG.col[j]] }); });
      PM.forEach((r, i) => r.forEach((x, j) => { k.rect(X + 30 + cw * j + 2, Y + rh * i + 2, cw - 4, rh - 4, mix(P.u, P.paper, 1 - x), null, 4); k.text(fmt(x), X + 30 + cw * (j + .5), Y + rh * (i + .5) + 5, { size: 12, mono: true, align: 'center', col: x > .6 ? P.paper : P.ink }); }));
      k.text('×', 296, Y + 82, { size: 24, w: 800, align: 'center' }); bars(336, Y, v, [`shares after ${g.n} clicks`, `点了 ${g.n} 次以后的比例`]);
      const still = g.n >= 12; k.tag(still ? ['the shares no longer change: an eigenvector, eigenvalue 1', '比例不再变化了：这是特征向量，特征值为 1'] : ['all visitors start on page E', '所有访问者都从 E 页出发'], 320, 396, still ? P.good : P.ink, { align: 'center' }); return; }
    k.cap(['The steady shares rank the pages', '稳定下来的比例，就是网页的排名']); links(); PG.pos.forEach((_, i) => page(i, 1, 16 + PSTEADY[i] * 110)); const order = [0, 1, 2, 3, 4].sort((i, j) => PSTEADY[j] - PSTEADY[i]);
    bars(420, 150, PSTEADY, ['PageRank, 1998', 'PageRank，1998年'], order, true); k.note(['Many links in, from pages that count: a high rank.', '指向它的链接多，而且来自重要的网页：排名就高。'], 320, 426, { align: 'center' }); } });

/* ------------------------------------------------------------ 9. Uptown is not north */
const TH = 29 * Math.PI / 180, UA = [Math.sin(TH), Math.cos(TH)], UB = [Math.cos(TH), -Math.sin(TH)], BU = 80, BA = 240, VU = [UA[0] * BU, UA[1] * BU], VA = [UB[0] * BA, UB[1] * BA];
add('basis-city', { drag: true, on: { drag: [3] }, tip: ['Tap or drag on the map to move the pin.', '在地图上点一下或拖动，就能移动图钉。'], th: [1, 3.4],
  draw(k, b, t, S) { const { P, c } = k, O = [214, 322], sc = .5, toS = (e, n) => [O[0] + e * sc, O[1] - n * sc], cor = (a, u) => toS(a * VA[0] + u * VU[0], a * VA[1] + u * VU[1]);
    c.fillStyle = mix(P.axis, P.paper, .82); c.fillRect(0, 0, W, H);
    for (let i = -4; i <= 5; i++) for (let j = -12; j <= 12; j++) { const p = [cor(i + .05, j + .12), cor(i + .95, j + .12), cor(i + .95, j + .88), cor(i + .05, j + .88)]; if (p.every(q => q[0] < -20 || q[0] > W + 20 || q[1] < -20 || q[1] > H + 20)) continue; const park = i === 1 && j >= 5 && j <= 8; k.poly(p, park ? mix(P.j, P.paper, .6) : P.paper, mix(P.axis, P.paper, .4), 1); }
    /* the compass */
    k.circle(586, 76, 34, P.paper, P.ink, 2.5); k.arrow(586, 100, 586, 52, P.i, 4); k.text(['N', '北'], 586, 38, { size: 15, w: 800, align: 'center', col: P.i, halo: true });
    const card = (x, y, w, h) => k.rect(x, y, w, h, P.paper, P.ink, 12, 2.5), pin = p => { k.line(p[0], p[1], p[0], p[1] - 22, P.ink, 3); k.circle(p[0], p[1] - 28, 10, P.i, P.ink, 2.5); k.circle(p[0], p[1], 4, P.ink); };
    k.circle(O[0], O[1], 7, P.y, P.ink, 2.5);
    if (b === 0) { const top = cor(0, 3.6), nn = toS(0, 300); k.line(O[0], O[1], nn[0], nn[1], P.i, 3, [4, 7]); k.arrow(O[0], O[1], top[0], top[1], P.u, 6, { lab: ['uptown', '上城方向'] }); k.text(['north', '正北'], nn[0], nn[1] - 10, { size: 14, w: 700, col: P.i, align: 'center', halo: true });
      c.beginPath(); c.arc(O[0], O[1], 78, -Math.PI / 2, -Math.PI / 2 + TH); c.strokeStyle = P.ink; c.lineWidth = 2.5; c.stroke(); k.text('29°', O[0] + 26, O[1] - 90, { size: 15, w: 800, halo: true });
      card(22, 16, 420, 38); k.text(['The streets of Manhattan do not run north', '曼哈顿的街道并不朝着正北'], 36, 41, { size: 17, w: 700 }); return; }
    let da = 1, du = 3; if (b === 3) { if (S.fresh) S.d = null; if (S.live < 60 && S.px != null && (S.down || S.tap || S.d)) { if (S.down || S.tap) { const e = (S.px - O[0]) / sc, n = (O[1] - S.py) / sc; S.d = [(e * UB[0] + n * UB[1]) / BA, (e * UA[0] + n * UA[1]) / BU]; } } if (S.d) [da, du] = S.d; else { da = .9 + .7 * Math.sin(t * .5); du = 1.5 + 2.4 * Math.sin(t * .33 + 1); } }
    const E = da * VA[0] + du * VU[0], Nn = da * VA[1] + du * VU[1], dest = toS(E, Nn), mid = cor(0, du);
    if (b === 2) { const u1 = cor(0, 1), a1 = cor(1, 0); k.arrow(O[0], O[1], a1[0], a1[1], P.v, 6, { lab: ['1 block across', '横向 1 个街区'], side: 1 }); k.arrow(O[0], O[1], u1[0], u1[1], P.u, 6, { lab: ['1 block uptown', '上城方向 1 个街区'], side: -1 });
      card(22, 16, 470, 38); k.text(['Two arrows of different lengths make this grid', '两个长短不同的箭头，撑起了这张路网'], 36, 41, { size: 17, w: 700 });
      card(314, 296, 314, 152); k.note(['street numbers to compass metres', '街区的数换成东和北的数，单位是米'], 328, 320, { size: 12 }); let x = 328; x += 8 + k.mat(x, 334, [[VU[0], VA[0]], [VU[1], VA[1]]], { s: .7, d: 1, cols: [P.u, P.v] }); x += 8 + k.mat(x, 334, [['3'], ['1']], { s: .7, plain: true, cw: 40 }); k.text('=', x + 4, 366, { size: 20, w: 800 }); k.mat(x + 22, 334, [[3 * VU[0] + VA[0]], [3 * VU[1] + VA[1]]], { s: .7, d: 1, plain: true });
      k.note(['3 blocks uptown and 1 across', '上城方向 3 个街区，横向 1 个街区'], 328, 414, { size: 12.5, col: P.ink }); k.note(['is 326.3 m east and 93.6 m north', '就是向东 326.3 米，向北 93.6 米'], 328, 434, { size: 12.5, col: P.ink }); return; }
    /* two ways to say where the pin is */
    const e1 = toS(E, 0); k.line(O[0], O[1], e1[0], e1[1], P.ink, 2.5, [5, 7]); k.line(e1[0], e1[1], dest[0], dest[1], P.ink, 2.5, [5, 7]);
    k.line(O[0], O[1], mid[0], mid[1], P.u, 6); k.line(mid[0], mid[1], dest[0], dest[1], P.v, 6);
    if (b === 1) { const p = (t % 5) / 3.6, w = p < .55 ? [lerp(O[0], mid[0], ease(p / .55)), lerp(O[1], mid[1], ease(p / .55))] : [lerp(mid[0], dest[0], ease((p - .55) / .45)), lerp(mid[1], dest[1], ease((p - .55) / .45))]; k.circle(w[0], w[1], 9, P.y, P.ink, 3); }
    pin(dest); card(22, 16, b === 1 ? 380 : 440, 38); k.text(b === 1 ? ['One corner, two ways to say where it is', '同一个路口，两种说法'] : ['The place stays. Only the numbers change.', '地方没有动，变的只是数字。'], 36, 41, { size: 17, w: 700 });
    card(296, 330, 336, 118); const side = (v, pos, neg) => `${fmt(Math.abs(v), 1)} ${k.T(v >= 0 ? pos : neg)}`, s1 = side(du, ['blocks uptown', '个街区往上城'], ['blocks downtown', '个街区往下城']), s2 = side(da, ['across, east', '个街区横向往东'], ['across, west', '个街区横向往西']);
    k.note(['by the compass', '按东南西北说'], 310, 354, { size: 12.5 }); k.text(`${Math.round(Math.abs(E))} ${k.T(E >= 0 ? ['m east', '米向东'] : ['m west', '米向西'])}, ${Math.round(Math.abs(Nn))} ${k.T(Nn >= 0 ? ['m north', '米向北'] : ['m south', '米向南'])}`, 310, 378, { size: 16, w: 800 });
    k.note(['by the streets', '按街道说'], 310, 404, { size: 12.5 }); k.text(s1, 310, 428, { size: 14, w: 800, col: P.u }); k.text(s2, 310 + k.width(s1, { size: 14, w: 800 }) + 12, 428, { size: 14, w: 800, col: P.v }); } });

/* ------------------------------------------------------------ 9. Why a photo file is so small */
const JP = (() => { const N = 8, C = [], f = [], R = rnd(4); for (let u = 0; u < N; u++) { C.push([]); for (let x = 0; x < N; x++) C[u].push(Math.cos((2 * x + 1) * u * Math.PI / 16) * (u ? .5 : Math.SQRT1_2 / 2)); }
  for (let y = 0; y < N; y++) { f.push([]); for (let x = 0; x < N; x++) f[y].push(104 + 9 * x + 5 * y + 58 * Math.exp(-((x - 5.2) ** 2 + (y - 2.2) ** 2) / 5) + (R() - .5) * 7); }
  const zig = []; for (let u = 0; u < N; u++) for (let v = 0; v < N; v++) zig.push([u, v]); zig.sort((a, q) => (a[0] + a[1]) - (q[0] + q[1]) || ((a[0] + a[1]) % 2 ? a[0] - q[0] : q[0] - a[0]));
  const co = zig.map(([u, v]) => { let s = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) s += f[y][x] * C[u][x] * C[v][y]; return s; }), memo = {};
  const rec = n => memo[n] || (memo[n] = f.map((r, y) => r.map((_, x) => { let s = 0; for (let i = 0; i < n; i++) s += co[i] * C[zig[i][0]][x] * C[zig[i][1]][y]; return s; })));
  const pat = (u, v, x, y) => Math.cos((2 * x + 1) * u * Math.PI / 16) * Math.cos((2 * y + 1) * v * Math.PI / 16);
  return { N, C, f, zig, co, rec, pat }; })();
add('basis-jpeg', { act: [['keep', ['Keep fewer', '少留一些']]], on: { keep: [3] }, tip: ['Press the button to keep fewer patterns.', '按按钮，少保留几种图案。'], th: [1, 2],
  draw(k, b, t, S) { const { P, c } = k, N = 8;
    const block = (x0, y0, cell, arr, lw = 2.5) => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { c.fillStyle = grey(arr[y][x]); c.fillRect(x0 + x * cell, y0 + y * cell, cell + .5, cell + .5); } if (lw) k.rect(x0, y0, cell * N, cell * N, null, P.ink, 0, lw); };
    const pattern = (x0, y0, cell, u, v, lw = 1) => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { c.fillStyle = grey(128 + 112 * JP.pat(u, v, x, y)); c.fillRect(x0 + x * cell, y0 + y * cell, cell + .4, cell + .4); } if (lw) k.rect(x0, y0, cell * N, cell * N, null, P.ink, 0, lw); };
    const grid = (x0, y0, lit = 64, cur = -1) => JP.zig.forEach(([u, v], i) => { const x = x0 + u * 21, y = y0 + v * 21; pattern(x, y, 2.25, u, v, 0); if (i >= lit) { c.globalAlpha = .75; k.rect(x, y, 18.4, 18.4, P.paper); c.globalAlpha = 1; } if (i === cur) k.rect(x - 2, y - 2, 22.4, 22.4, null, P.y, 2, 3.5); });
    if (b === 0) { k.cap(['Twelve million pixels, three numbers each', '一千二百万个像素，每个像素三个数']); photo(k, k.map(I2, 170, 230, 130)); const i = Math.floor(t * 3) % 144, px = 40 + (i % 12) * 21.67, py = 100 + Math.floor(i / 12) * 21.67; k.rect(px, py, 21.67, 21.67, null, P.y, 0, 3.5);
      const n = Math.round(36 * ease(seg(t, .3, 2.6))); k.note(['numbers, if stored pixel by pixel', '逐个像素保存，需要的数'], 350, 130); k.text([`${n} million`, `${n * 100} 万`], 350, 172, { size: 30, w: 800, mono: true });
      k.note(['stored plainly', '原样保存'], 350, 226, { size: 13 }); k.rect(350, 234, 260, 20, P.g, null, 5); k.note(['the JPEG file on your phone', '手机里的 JPEG 文件'], 350, 284, { size: 13 }); k.rect(350, 292, 260 * lerp(1, .1, ease(seg(t, 2.8, 4.4))), 20, P.j, null, 5);
      if (t > 4.4) k.note(['often a tenth of the size, or less', '常常只有十分之一，甚至更小'], 350, 338, { col: P.ink }); return; }
    if (b === 1) { k.cap(['One block of 8 by 8 pixels, said in two ways', '一个 8 乘 8 像素的小块，两种说法']); photo(k, k.map(I2, 112, 200, 90), { grid: 9, lw: 2 }); k.rect(52, 100, 20, 20, null, P.y, 0, 3.5); k.line(72, 100, 240, 116, P.y, 2); k.line(72, 120, 240, 276, P.y, 2);
      block(240, 116, 20, JP.f); const i = Math.floor(t * 5) % 64, x = i % 8, y = Math.floor(i / 8); k.rect(240 + x * 20, 116 + y * 20, 20, 20, null, P.y, 0, 3); k.note(['64 pixels, one by one', '64 个像素，一个一个说'], 320, 304, { align: 'center', size: 13 }); k.text([`pixel ${i + 1}: brightness ${Math.round(JP.f[y][x])}`, `第 ${i + 1} 个像素：亮度 ${Math.round(JP.f[y][x])}`], 320, 328, { size: 14, mono: true, align: 'center', w: 700 });
      k.text('=', 428, 206, { size: 26, w: 800, align: 'center' }); grid(452, 112); k.note(['so much of each of', '这 64 种固定图案'], 536, 304, { align: 'center', size: 13 }); k.note(['64 fixed patterns', '各取多少'], 536, 324, { align: 'center', size: 13 });
      k.note(['The photo is cut into many such blocks.', '整张照片被切成许多这样的小块。'], 22, 372, { size: 13 }); return; }
    if (b === 2) { k.cap(['Add the patterns one at a time: the block comes back', '把图案一种一种加上去：小块就回来了']); const n = Math.min(64, 1 + Math.floor(t * 3.2)), [u, v] = JP.zig[n - 1], kind = n === 1 ? ['flat', '平的'] : u + v <= 3 ? ['changes slowly', '变化得慢'] : u + v >= 10 ? ['changes quickly', '变化得快'] : ['in between', '介于两者之间'];
      pattern(34, 110, 14, u, v, 2.5); k.note([`pattern ${n} of 64`, `第 ${n} 种图案，共 64 种`], 90, 246, { align: 'center', size: 13 }); k.tag(kind, 90, 274, P.ink, { align: 'center' }); k.text('→', 166, 172, { size: 26, w: 800, align: 'center' });
      const r = JP.rec(n); block(186, 100, 17, r); k.note([`the first ${n} added up`, `前 ${n} 种加在一起`], 254, 260, { align: 'center', size: 13 }); block(342, 100, 17, JP.f); k.note(['the real block', '原来的小块'], 410, 260, { align: 'center', size: 13 });
      let err = 0; r.forEach((row, y) => row.forEach((x, i) => { err = Math.max(err, Math.abs(x - JP.f[y][i])); })); k.text(['largest difference', '最大的差别'], 498, 130, { size: 12.5, col: P.mut }); k.text(fmt(err, 1), 498, 166, { size: 28, w: 800, mono: true, col: err < .5 ? P.good : P.ink }); if (n === 64) k.tick(600, 156, true);
      JP.zig.forEach((q, i) => { const x = 36 + i * 8.9; k.rect(x, 330, 6.6, 14, i < n ? P.u : P.line, null, 2); }); k.note(n === 64 ? ['All 64: exactly the same block. Only the way of measuring changed.', '64 种全加上：和原来一模一样。变的只是量它的方式。'] : ['slow patterns first, quick ones last', '先加变化慢的，后加变化快的'], 320, 376, { align: 'center', col: n === 64 ? P.good : P.mut }); return; }
    const KEEP = [64, 15, 6, 3], n = KEEP[(Math.floor(t / 3.2) + (S.n.keep || 0)) % 4]; k.cap(['Most of the 64 numbers are close to zero', '这 64 个数，大多数都接近零']);
    block(40, 76, 17, JP.f); k.note(['the real block', '原来的小块'], 108, 232, { align: 'center', size: 13 }); block(220, 76, 17, JP.rec(n)); k.note([`rebuilt from ${n} numbers`, `用 ${n} 个数重建的`], 288, 232, { align: 'center', size: 13 });
    k.note(['numbers kept for this block', '这个小块留下的数'], 400, 110); k.text(`${n} / 64`, 400, 156, { size: 34, w: 800, mono: true, col: n < 64 ? P.good : P.ink }); k.note(n > 5 ? ['The eye hardly sees it.', '眼睛几乎看不出差别。'] : ['Too few: now the loss shows.', '留得太少：能看出损失了。'], 400, 190, { col: n > 5 ? P.ink : P.bad, size: 13 });
    const mx = Math.abs(JP.co[0]); JP.co.forEach((v, i) => { const x = 40 + i * 8.75, hh = Math.max(2, 120 * Math.sqrt(Math.abs(v) / mx)); k.rect(x, 404 - hh, 6.6, hh, i < n ? P.u : P.line, null, 2); }); k.line(36, 405, 604, 405, P.ink, 2);
    k.note(['slow patterns', '变化慢的图案'], 40, 430, { size: 12.5 }); k.note(['quick patterns', '变化快的图案'], 600, 430, { size: 12.5, align: 'right' }); k.note(['how much of each pattern is in the block', '小块里每种图案各有多少'], 320, 268, { align: 'center', size: 12.5 }); } });
})(typeof globalThis !== 'undefined' ? globalThis : this);
