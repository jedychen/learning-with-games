/* Scenes for chapters 1 to 3: arrows, mixing, moves. See scenes.js for how a scene is written. */
(function (root) {
'use strict';
const { add, h } = root.SCENES, { W, H, TAU, clamp, lerp, ease, seg, rnd, mix, fmt, rot, mm, ap, mlerp, I2, photo, letterR, R_OUT } = h;

/* ------------------------------------------------------------ 1. How a game character jumps */
add('vec-game', { act: [['jump', ['Jump', '跳一下']]], on: { jump: [0, 1, 2] }, tip: ['Press Jump, or tap the picture.', '按跳一下按钮，或者点一下画面。'], th: [2, 1.15],
  draw(k, b, t, S) { const { P } = k, G = 384, O = [48, G];
    const hero = (x, y, o = 1) => { k.c.globalAlpha = o; k.rect(x - 16, y - 36, 32, 34, P.y, P.ink, 8, 2.5); k.circle(x - 5, y - 23, 2.6, P.ink); k.circle(x + 7, y - 23, 2.6, P.ink); k.line(x - 8, y - 2, x - 8, y + 2, P.ink, 3); k.line(x + 8, y - 2, x + 8, y + 2, P.ink, 3); k.c.globalAlpha = 1; };
    k.line(24, G + 3, W - 24, G + 3, P.ink, 3); for (let x = 36; x < W - 24; x += 22) k.line(x, G + 6, x - 9, G + 17, P.axis, 1.5);
    if (b === 3) { /* the same two sums everywhere */
      k.cap(['The same two sums move everything', '同样两个加法，让一切动起来']);
      const hard = Math.floor(t / 3) % 2, sp = hard ? 150 : 75, cx = 60 + ((S.g3 = (S.fresh ? 0 : S.g3 || 0) + sp * S.dt) % 520), cy = G - 16;
      k.rect(cx - 30, cy - 14, 60, 22, P.i, P.ink, 7, 2.5); k.rect(cx - 16, cy - 28, 30, 16, mix(P.i, P.paper, .5), P.ink, 5, 2.5); k.circle(cx - 17, cy + 9, 8, P.ink); k.circle(cx + 17, cy + 9, 8, P.ink);
      k.arrow(cx, cy - 44, cx + sp * .62, cy - 44, P.u, 5, { lab: hard ? ['the same arrow, twice as long', '同一个箭头，拉长一倍'] : ['velocity', '速度'], side: -1 });
      const bt = (t * .9) % 1, bx = 120 + 320 * ((t * .9 / 4) % 1), by = G - 14 - 150 * 4 * bt * (1 - bt), bvy = -150 * 4 * (1 - 2 * bt);
      k.circle(bx, by, 13, P.paper, P.ink, 2.5); k.arrow(bx, by, bx + 30, by + bvy * .16, P.u, 4);
      const a = t * .9, sx = 520, sy = 120, px = sx + 78 * Math.cos(a), py = sy + 50 * Math.sin(a); k.circle(sx, sy, 16, P.y, P.ink, 2.5); k.c.beginPath(); k.c.ellipse(sx, sy, 78, 50, 0, 0, TAU); k.c.strokeStyle = P.line; k.c.lineWidth = 1.5; k.c.setLineDash([4, 6]); k.c.stroke(); k.c.setLineDash([]);
      k.circle(px, py, 8, P.u, P.ink, 2); k.arrow(px, py, px - 40 * Math.sin(a), py + 26 * Math.cos(a), P.u, 4); k.note(['a car, a ball, a planet', '一辆车，一个球，一颗行星'], 22, 60); return; }
    const slow = b === 1, DT = slow ? .55 : .1, VX = slow ? 44 : 15, V0 = slow ? -66 : -48, GR = slow ? 22 : 8, sc = slow ? 1 : 2.3;
    if (S.fresh) S.g = { x: 130, y: 0, px: 130, py: 0, vy: 0, air: false, acc: 0, f: 0, tr: [], want: false };
    const g = S.g; if (S.fire === 'jump') g.want = true;
    g.acc += S.dt; while (g.acc >= DT) { g.acc -= DT; if ((g.want || (b !== 1 && g.f % 26 === 6)) && !g.air) { g.vy = V0; g.air = true; g.want = false; }
      g.tr.push([g.x, g.y, g.vy]); if (g.tr.length > 40) g.tr.shift(); g.px = g.x; g.py = g.y; g.x += VX; g.y += g.vy; if (g.air) { g.vy += GR; if (g.y >= 0) { g.y = 0; g.vy = 0; g.air = false; } } g.f++; if (g.x > 560) { g.x = g.px = 110; g.tr = []; } }
    const f = slow ? ease(g.acc / .22) : g.acc / DT, x = lerp(g.px, g.x, f), y = G + lerp(g.py, g.y, f);
    if (slow) { g.tr.slice(-4).forEach((p, i) => hero(p[0], G + p[1], .12 + i * .08)); k.rect(x + VX - 16, y + g.vy - 36, 32, 34, null, P.axis, 8, 1.5); }
    else g.tr.forEach((p, i) => { if (p[1] < 0 || g.air) k.circle(p[0], G + p[1] - 18, 2.6, P.axis); if (b === 2 && i % 3 === 0 && p[1] < 0) k.arrow(p[0], G + p[1] - 18, p[0] + VX * 1.3, G + p[1] - 18 + p[2] * 1.3, mix(P.u, P.paper, .55), 2.5); });
    if (b === 0) k.arrow(O[0], O[1], x - 4, y - 18, P.t, 3.5, { lab: ['position', '位置'], side: -1, dash: [2, 8] });
    hero(x, y); if (g.want) k.tag(['jump!', '跳！'], x, y - 50, P.u, { align: 'center' }); /* a press in mid air waits for the landing */
    k.arrow(x, y - 18, x + VX * sc, y - 18 + g.vy * sc, P.u, 5, { lab: ['velocity', '速度'] });
    if (b === 2) k.arrow(x - 30, y - 30, x - 30, y - 4, P.i, 4, { lab: ['gravity', '重力'], size: 13 });
    if (b === 0) { k.cap(['Two arrows: where it is, and where it goes next', '两个箭头：它在哪里，下一刻往哪里去']); k.circle(O[0], O[1], 5, P.t); }
    if (b === 1) { k.cap(['Every frame: position + velocity = new position', '每一帧：位置 + 速度 = 新的位置']); k.tag([`frame ${g.f}`, `第 ${g.f} 帧`], W - 22, 34, P.ink, { align: 'right' }); }
    if (b === 2) k.cap(['Every frame: velocity + gravity = new velocity', '每一帧：速度 + 重力 = 新的速度']); } });

/* ------------------------------------------------------------ 1. The ferry that points upstream */
add('vec-ferry', { act: [['more', ['Change the current', '改变水流']]], tip: ['Press the button to make the river faster or slower.', '按按钮，让河水流得更快或更慢。'], th: [2, 2.4],
  draw(k, b, t, S) { const { P } = k, T = 78, B = 392, X0 = 230, E = 80, STR = [1, 1.65, .55];
    if (S.fresh) S.g = { x: X0, y: B - 16, tr: [], hold: 0, k: S.g ? S.g.k : 0 }; const g = S.g; if (S.fire === 'more') { g.k = (g.k + 1) % 3; g.x = X0; g.y = B - 16; g.tr = []; g.hold = 0; }
    const cur = 36 * STR[g.k], aim = b >= 2, sin = aim ? cur / E : 0, cos = Math.sqrt(1 - sin * sin), ev = [-E * sin, -E * cos], sum = [ev[0] + cur, ev[1]], sp = b === 1 ? .32 : 1;
    k.rect(0, T, W, B - T, mix(P.u, P.paper, .86)); for (let i = 0; i < 16; i++) { const y = T + 18 + (i * 61) % (B - T - 30), x = ((i * 113 + S.now * cur * 1.4) % (W + 60)) - 40; k.line(x, y, x + 26, y, mix(P.u, P.paper, .55), 2); }
    k.rect(0, 0, W, T, mix(P.j, P.paper, .72)); k.rect(0, B, W, H - B, mix(P.j, P.paper, .72)); k.line(0, T, W, T, P.ink, 2.5); k.line(0, B, W, B, P.ink, 2.5);
    k.rect(X0 - 22, T - 14, 44, 16, P.t, P.ink, 3, 2); k.line(X0, T - 14, X0, T - 44, P.ink, 2.5); k.poly([[X0, T - 44], [X0 + 20, T - 37], [X0, T - 30]], P.i, P.ink, 1.5); k.rect(X0 - 22, B - 2, 44, 16, P.axis, P.ink, 3, 2);
    k.line(X0, B - 2, X0, T + 2, P.t, 2, [3, 9]);
    if (g.hold > 0) { g.hold -= S.dt; if (g.hold <= 0) { g.x = X0; g.y = B - 16; g.tr = []; if (b === 3) g.k = (g.k + 1) % 3; } }
    else { g.x += sum[0] * S.dt * sp; g.y += sum[1] * S.dt * sp; if (!g.tr.length || Math.hypot(g.x - g.tr[g.tr.length - 1][0], g.y - g.tr[g.tr.length - 1][1]) > 9) g.tr.push([g.x, g.y]); if (g.y <= T + 16) { g.y = T + 16; g.hold = 1.5; } }
    g.tr.forEach(p => k.circle(p[0], p[1], 2.4, P.paper, P.axis, 1));
    const ang = Math.atan2(ev[1], ev[0]), boat = [[24, 0], [8, 11], [-20, 11], [-20, -11], [8, -11]].map(p => [g.x + p[0] * Math.cos(ang) - p[1] * Math.sin(ang), g.y + p[0] * Math.sin(ang) + p[1] * Math.cos(ang)]);
    k.poly(boat, P.paper, P.ink, 2.5);
    if (b >= 1) { const s = 1.25, ex = g.x + ev[0] * s, ey = g.y + ev[1] * s; k.arrow(g.x, g.y, ex, ey, P.u, 5, { lab: ['engine', '发动机'], side: -1 }); k.arrow(ex, ey, ex + cur * s, ey, P.v, 5, { lab: ['current', '水流'], side: -1 }); k.arrow(g.x, g.y, g.x + sum[0] * s, g.y + sum[1] * s, P.ink, 3, { dash: [2, 8], lab: ['real move', '真实移动'], side: 1 }); }
    else k.arrow(60, T + 40, 60 + cur * 1.6, T + 40, P.v, 5, { lab: ['current', '水流'] });
    if (g.hold > 0) { const miss = Math.abs(g.x - X0); k.tick(g.x + 34, T + 30, miss < 6); if (miss >= 6) k.note([`${Math.round(miss * .8)} m downstream`, `偏到下游 ${Math.round(miss * .8)} 米`], g.x + 52, T + 35, { col: P.bad }); }
    k.cap([['Bow at the pier: the current carries the ferry away', '船头对准码头：水流把船带走了'], ['Engine arrow + current arrow = the real move', '发动机箭头 + 水流箭头 = 真实的移动'], ['Bow upstream: the two arrows add to straight across', '船头朝上游：两个箭头相加，正好直直过河'], ['Stronger current, longer arrow, more turn', '水流越急，箭头越长，船头转得越多']][b], { y: B + 40 });
    if (b === 3) { const x = 470, y = 210, w = 12 * Math.sin(S.now * 1.2); k.rect(x - 14, y - 110, 28, 220, mix(P.ink, P.paper, .75), P.ink, 3, 2); for (let i = -4; i <= 4; i++) k.line(x, y + i * 22 - 6, x, y + i * 22 + 6, P.paper, 3);
      const a = -Math.PI / 2 - .28, pl = [[26, 0], [-4, 5], [-10, 30], [-18, 30], [-14, 5], [-26, 4], [-30, 12], [-34, 12], [-32, 0], [-34, -12], [-30, -12], [-26, -4], [-14, -5], [-18, -30], [-10, -30], [-4, -5]].map(p => [x + w * .2 + p[0] * Math.cos(a) - p[1] * Math.sin(a), y + 20 + p[0] * Math.sin(a) + p[1] * Math.cos(a)]);
      k.poly(pl, P.paper, P.ink, 2); k.arrow(x - 84, y - 60, x - 44, y - 60, P.v, 4, { lab: ['wind', '风'], side: -1 }); k.note(['a plane in a side wind', '侧风中的飞机'], x, y + 132, { align: 'center' }); } } });

/* ------------------------------------------------------------ 2. Two motors reach every toy */
const TOYS = [[1, 4, 'i'], [2, 1, 'j'], [3, 3, 'v'], [4, 2, 't'], [5, 4, 'u'], [6, 1, 'i'], [5, 0, 'j'], [2, 2, 'u'], [1, 0, 'v'], [6, 3, 't'], [3, 5, 'j'], [4, 4, 'i']];
add('span-claw', { act: [['next', ['Another toy', '换一个玩具']]], on: { next: [1, 3] }, tip: ['Press the button to send the claw to another toy.', '按按钮，让爪子去抓另一个玩具。'], th: [1, 2.9],
  draw(k, b, t, S) { const { P } = k, O = [150, 372], U = 58, at = (a, c) => [O[0] + a * U, O[1] - c * U];
    k.rect(118, 44, 428, 364, mix(P.u, P.paper, .92), P.ink, 14, 3);
    const toy = (a, c, col, dim, wig = 0) => { const [x, y] = at(a, c), fill = dim ? P.soft : mix(P[col], P.paper, .25), ln = dim ? P.line : P.ink; k.circle(x - 10, y - 11 + wig, 6, fill, ln, 2); k.circle(x + 10, y - 11 + wig, 6, fill, ln, 2); k.circle(x, y + wig, 14, fill, ln, 2); if (!dim) { k.circle(x - 5, y - 2 + wig, 1.8, P.ink); k.circle(x + 5, y - 2 + wig, 1.8, P.ink); } };
    const claw = (p, shut = 0) => { k.line(118, p[1], 546, p[1], mix(P.ink, P.paper, .45), 5); k.rect(p[0] - 13, p[1] - 13, 26, 26, P.paper, P.ink, 5, 2.5); for (const s of [-1, 1]) k.line(p[0] + s * 4, p[1] + 12, p[0] + s * (15 - 9 * shut), p[1] + 30, P.ink, 3); };
    let pos = at(0, 0);
    if (b === 0) { const ph = (t % 6) / 3, e = ph < 1 ? 1 - Math.abs(1 - 2 * ph) : 1 - Math.abs(3 - 2 * ph), m1 = ph < 1; TOYS.forEach(q => toy(q[0], q[1], q[2])); pos = m1 ? at(6 * ease(e), 2) : at(3, 5 * ease(e));
      k.arrow(O[0], O[1], O[0] + U, O[1], P.u, m1 ? 7 : 4, { lab: ['motor 1', '电机一'], side: 1 }); k.arrow(O[0], O[1], O[0], O[1] - U, P.v, m1 ? 4 : 7, { lab: ['motor 2', '电机二'], side: 1 });
      k.cap(m1 ? ['Motor 1 slides it left and right', '电机一让它左右滑动'] : ['Motor 2 slides it front and back', '电机二让它前后滑动'], { y: 30, x: 130 }); }
    if (b === 1) { const L = [[4, 2], [2, 4], [6, 3], [3, 1], [5, 4]], n = (S.n.next || 0), T0 = S.fire === 'next' || S.fresh ? (S.t1 = t) : S.t1, tt = (t - T0) % 5, i = (n + Math.floor((t - T0) / 5)) % L.length, [a, c] = L[i], e1 = ease(seg(tt, .3, 1.7)), e2 = ease(seg(tt, 1.9, 3.2)), grab = seg(tt, 3.3, 3.7);
      TOYS.forEach(q => toy(q[0], q[1], q[2], false, q[0] === a && q[1] === c && grab ? -3 * Math.sin(tt * 18) : 0)); pos = at(a * e1, c * e2); const m = at(a * e1, 0);
      k.line(O[0], O[1], m[0], m[1], P.u, 6); k.line(m[0], m[1], pos[0], pos[1], P.v, 6); k.cap([`${a} × motor 1  +  ${c} × motor 2`, `${a} 份电机一 + ${c} 份电机二`], { y: 30, x: 130 }); claw(pos, grab); k.circle(O[0], O[1], 5, P.ink); return; }
    if (b === 2) { const e = 3 + 3 * Math.sin(t * 1.1); k.line(118 + 6, at(0, 2)[1], 546 - 6, at(0, 2)[1], P.y, 26); TOYS.forEach(q => toy(q[0], q[1], q[2], q[1] !== 2)); pos = at(e, 2);
      k.arrow(O[0], O[1], O[0] + U, O[1], P.u, 5, { lab: ['motor 1', '电机一'], side: 1 }); k.arrow(O[0], O[1] - 16, O[0] + U * .7, O[1] - 16, P.v, 5, { lab: ['motor 2', '电机二'], side: -1 });
      k.cap(['Both motors on one rail: only this line can be reached', '两台电机在同一条轨道上：只能到达这一条线'], { y: 30, x: 130 }); }
    if (b === 3) { const L = [[4, 2], [2, 2], [5, 1], [3, 3]], n = (S.n.next || 0), T0 = S.fire === 'next' || S.fresh ? (S.t1 = t) : S.t1, tt = (t - T0) % 5, [a, c] = L[(n + Math.floor((t - T0) / 5)) % L.length], s = a + c, d = a - c, e1 = ease(seg(tt, .3, 1.7)), e2 = ease(seg(tt, 1.9, 3.2)), grab = seg(tt, 3.3, 3.7), hu = U / 2;
      TOYS.forEach(q => toy(q[0], q[1], q[2])); const m = [O[0] + s * hu * e1, O[1] - s * hu * e1]; pos = [m[0] + d * hu * e2, m[1] + d * hu * e2];
      k.line(O[0], O[1], m[0], m[1], P.u, 6); k.line(m[0], m[1], pos[0], pos[1], P.v, 6); k.arrow(O[0], O[1], O[0] + hu, O[1] - hu, P.u, 4); k.arrow(O[0], O[1], O[0] + hu, O[1] + hu, P.v, 4);
      k.cap([`Diagonal motors: ${s} × one  +  ${fmt(d)} × the other`, `斜着走的电机：${s} 份这一台 + ${fmt(d)} 份另一台`], { y: 30, x: 130 }); claw(pos, grab); k.circle(O[0], O[1], 5, P.ink); return; }
    claw(pos); k.circle(O[0], O[1], 5, P.ink); } });

/* ------------------------------------------------------------ 2. Three lights make every colour */
const SUNSET = [[250, 200, 90], [252, 160, 70], [240, 110, 80], [170, 80, 130], [90, 70, 150], [245, 180, 80], [250, 130, 60], [225, 90, 90], [140, 70, 140], [70, 60, 140], [60, 110, 70], [50, 100, 60], [40, 80, 60], [35, 60, 70], [30, 45, 80], [45, 90, 55], [35, 80, 50], [30, 60, 45], [25, 45, 50], [20, 35, 60]];
add('span-rgb', { act: [['mix', ['Another colour', '换一种颜色']]], on: { mix: [2] }, tip: ['Press the button to mix a new colour.', '按按钮，混出一种新的颜色。'], th: [1, 1.2],
  draw(k, b, t, S) { const { P, c } = k, col = a => `rgb(${a.map(x => Math.round(x)).join(',')})`, DARK = '#0F1320';
    const lights = (r, g, bl) => { k.rect(26, 62, 330, 336, DARK, P.ink, 18, 3); c.save(); c.globalCompositeOperation = 'lighter'; k.circle(150, 190, 88, col([r, 0, 0])); k.circle(236, 190, 88, col([0, g, 0])); k.circle(193, 266, 88, col([0, 0, bl])); c.restore(); };
    const bars = (r, g, bl, y = 120) => { [[r, '#E5332B', 'R'], [g, '#15A04B', 'G'], [bl, '#2D5BE0', 'B']].forEach(([v, cc, n], i) => { const yy = y + i * 46; k.text(n, 388, yy + 15, { size: 18, w: 800, col: cc, mono: true }); k.bar(412, yy, 150, 18, v / 255, cc); k.text(String(Math.round(v)), 622, yy + 15, { size: 16, mono: true, align: 'right' }); }); };
    if (b === 0) { k.rect(26, 62, 330, 336, DARK, P.ink, 18, 3); const n = Math.floor(t / .9) % 20; SUNSET.forEach((px, i) => { const x = 50 + (i % 5) * 58, y = 86 + Math.floor(i / 5) * 76; px.forEach((v, j) => k.rect(x + j * 16, y, 13, 58, col(j === 0 ? [v, 0, 0] : j === 1 ? [0, v, 0] : [0, 0, v]), null, 3)); if (i === n) k.rect(x - 5, y - 5, 57, 68, null, P.y, 6, 3); });
      SUNSET.forEach((px, i) => { const x = 420 + (i % 5) * 34, y = 150 + Math.floor(i / 5) * 34; k.rect(x, y, 34, 34, col(px)); if (i === n) k.rect(x, y, 34, 34, null, P.ink, 0, 3); }); k.rect(420, 150, 170, 136, null, P.ink, 0, 2);
      k.cap(['Every pixel is three small lights', '每个像素都是三盏小灯']); k.note(['close up', '放大看'], 191, 420, { align: 'center' }); k.note(['what you see', '你看到的'], 505, 310, { align: 'center' }); return; }
    if (b === 3) { const X = p => 110 + p[0] * 430, Y = p => 420 - p[1] * 430, shoe = [[.17, .01], [.08, .13], [.02, .4], [.01, .65], [.07, .83], [.2, .78], [.35, .64], [.5, .5], [.64, .36], [.73, .27]].map(p => [X(p), Y(p)]), tri = [[.64, .33], [.3, .6], [.15, .06]], T2 = tri.map(p => [X(p), Y(p)]);
      k.poly(shoe, mix(P.g, P.paper, .7), P.ink, 2.5); k.poly(T2, P.paper, P.ink, 2.5); const cols = ['#E5332B', '#15A04B', '#2D5BE0']; T2.forEach((p, i) => k.circle(p[0], p[1], 11, cols[i], P.ink, 2));
      const q = [.33 + .25 * Math.cos(t * .55), .42 + .32 * Math.sin(t * .8)], sgn = (p, a, d) => (p[0] - d[0]) * (a[1] - d[1]) - (a[0] - d[0]) * (p[1] - d[1]), d1 = sgn(q, tri[0], tri[1]), d2 = sgn(q, tri[1], tri[2]), d3 = sgn(q, tri[2], tri[0]), inside = !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
      k.circle(X(q), Y(q), 9, inside ? P.y : P.paper, P.ink, 2.5); k.tag(inside ? ['the screen can show it', '屏幕显示得出来'] : ['outside: the screen cannot show it', '在外面：屏幕显示不出来'], X(q) + 16, Y(q) + 5, inside ? P.good : P.bad);
      k.cap(['The triangle is everything the three lights can reach', '三角形里是三盏灯能到达的全部颜色']); k.note(['all colours the eye can see', '眼睛能看到的全部颜色'], 320, 70); return; }
    let r, g, bl;
    if (b === 1) { const K = [[255, 255, 0], [255, 255, 255], [0, 0, 0], [255, 0, 255], [0, 255, 255]], N = [['yellow', '黄'], ['white', '白'], ['black', '黑'], ['pink', '粉红'], ['light blue', '浅蓝']], i = Math.floor(t / 2.4) % K.length, f = ease(seg(t % 2.4, 0, .9)), A = K[(i + K.length - 1) % K.length], Bc = K[i]; [r, g, bl] = A.map((v, j) => lerp(v, Bc[j], f));
      k.cap(['Mix the three: each light from 0 to 255', '把三盏灯混在一起：每盏从 0 到 255']); k.text(N[i], 487, 330, { size: 22, w: 800, align: 'center' }); }
    else { if (S.fresh || S.fire === 'mix' || t - (S.tm || 0) > 2.6) { const R = rnd((S.sd = (S.sd || 7) + 13)); S.from = S.to || [40, 40, 40]; S.to = [R() * 255, R() * 255, R() * 255]; S.tm = t; } const f = ease(seg(t - S.tm, 0, .8)); [r, g, bl] = S.from.map((v, j) => lerp(v, S.to[j], f));
      k.cap(['So much red + so much green + so much blue', '若干红 + 若干绿 + 若干蓝']); k.text('256 × 256 × 256 = 16,777,216', 382, 330, { size: 13, mono: true }); k.note(['green and blue can never make red', '绿和蓝怎么混也混不出红'], 487, 356, { align: 'center' }); }
    lights(r, g, bl); bars(r, g, bl); k.rect(412, 268, 150, 26, col([r, g, bl]), P.ink, 6, 2); } });

/* ------------------------------------------------------------ 3. Four numbers turn a whole picture */
add('map-picture', { act: [['next', ['Another move', '换一种移动']]], on: { next: [0, 1, 2] }, tip: ['Press the button to try another matrix.', '按按钮，换一个矩阵试试。'], th: [1, 1.6],
  draw(k, b, t, S) { const { P } = k, C = [220, 240], U = 108, n = S.n.next || 0;
    const panel = (m, lab) => { k.note(lab || ['the four numbers', '这四个数'], 440, 176); k.mat(440, 190, m); k.arrow(483, 290, 483, 268, P.i, 3); k.arrow(555, 290, 555, 268, P.j, 3); k.note(['where one step right lands', '向右一步落在哪里'], 440, 310, { col: P.i, size: 12.5 }); k.note(['where one step up lands', '向上一步落在哪里'], 440, 330, { col: P.j, size: 12.5 }); };
    if (b === 3) { const a = .95 + .75 * Math.sin(t * 3.2), m = rot(a), sh = [200, 205], el = [248, 196]; k.cap(['An arm is a list of points, turned by a matrix', '一条手臂是一串点，由矩阵来转动']);
      k.circle(200, 150, 26, P.y, P.ink, 3); k.line(200, 176, 200, 300, P.ink, 5); k.line(200, 300, 172, 380, P.ink, 5); k.line(200, 300, 228, 380, P.ink, 5); k.line(sh[0], sh[1], 160, 262, P.ink, 5); k.line(sh[0], sh[1], el[0], el[1], P.ink, 5);
      const f = k.map(m, el[0], el[1], 22), pts = [0, 1, 2, 3, 4, 5].map(i => f([i, 0])); k.poly(pts, null, P.ink, 5, true); pts.forEach(p => k.circle(p[0], p[1], 4.5, P.u, P.paper, 1.5)); k.circle(pts[5][0], pts[5][1], 9, P.y, P.ink, 2.5);
      [0, 1, 2, 3, 4, 5].forEach(i => { const g = k.map(I2, el[0], el[1], 22)([i, 0]); k.circle(g[0], g[1], 3, null, P.axis, 1.2); }); panel(m, [`picture ${Math.floor(t * 24) % 24 + 1} of 24 this second`, `这一秒的第 ${Math.floor(t * 24) % 24 + 1} 幅，共 24 幅`]); return; }
    let m = I2, name = null;
    if (b === 0) m = rot(.55 * Math.sin(t * 1.1) + n * .5);
    if (b === 1) m = mm(rot(.4 * Math.sin(t * .8) + n * .4), [[1 + .12 * Math.sin(t * .5), 0], [0, 1 + .12 * Math.sin(t * .5)]]);
    if (b === 2) { const L = [[rot(.7), ['turn', '转动']], [[[1.45, 0], [0, 1.45]], ['grow', '放大']], [[[1, .55], [0, 1]], ['lean, like italic letters', '倾斜，像斜体字']]], i = (Math.floor(t / 3.4) + n) % 3, e = ease(1 - Math.abs(1 - 2 * seg(t % 3.4, .1, 3.3)) * 1) ; m = i === 0 ? rot(.7 * e) : mlerp(I2, L[i][0], e); name = L[i][1]; }
    const f = k.map(m, C[0], C[1], U); photo(k, f, { grid: b === 2 ? 6 : 0 });
    if (b === 0) { for (const s of [-1, 1]) { const p = f([.62 * s, .42 * s]); k.circle(p[0], p[1], 17, mix(P.t, P.paper, .5), P.ink, 2); } k.cap(['Twist with two fingers: every pixel moves', '两根手指一拧：每个像素都在移动']); }
    if (b >= 1) { const o = f([0, 0]), i1 = f([1, 0]), j1 = f([0, 1]); k.arrow(o[0], o[1], i1[0], i1[1], P.i, 6); k.arrow(o[0], o[1], j1[0], j1[1], P.j, 6); }
    if (b === 1) { const a = f([.6, 0]), p = f([.6, .3]), o = f([0, 0]); k.line(o[0], o[1], a[0], a[1], P.i, 3, [3, 6]); k.line(a[0], a[1], p[0], p[1], P.j, 3, [3, 6]); k.circle(p[0], p[1], 7, P.y, P.ink, 2.5); k.tag(['the yellow pixel: 2 steps right, 1 step up', '黄色的像素：向右 2 步，向上 1 步'], C[0], 446, P.ink, { align: 'center' }); k.cap(['Know the two arrows, and every pixel follows', '知道这两个箭头，每个像素就都有了去处']); }
    if (b === 2) { k.cap(['Other numbers, another move. Lines stay straight.', '换一组数，就是另一种移动。直线始终是直的。']); k.tag(name, C[0], 440, P.ink, { align: 'center' }); }
    panel(m); } });

/* ------------------------------------------------------------ 3. One drawing, every size and slant */
add('map-font', { act: [['next', ['Another matrix', '换一个矩阵']]], on: { next: [2, 3] }, tip: ['Press the button to try another matrix.', '按按钮，换一个矩阵试试。'], th: [2, 5.4],
  draw(k, b, t, S) { const { P, c } = k, O = [130, 400], n = S.n.next || 0; let m = I2, U = 150, name = null;
    const base = () => { k.line(60, O[1], 400, O[1], P.axis, 2); k.circle(O[0], O[1], 4, P.ink); };
    if (b === 0) { base(); const f = k.map(I2, O[0], O[1], U), N = Math.min(R_OUT.length, Math.floor(t * 4) + 1), pts = R_OUT.slice(0, N).map(f); if (N === R_OUT.length) letterR(k, f, mix(P.ink, P.paper, .82), P.ink, 3); else k.poly(pts, null, P.ink, 3, true);
      pts.forEach(p => k.circle(p[0], p[1], 5, P.u, P.paper, 1.5)); k.cap(['A letter is stored once, as a list of points', '一个字母只存一份，是一串点']);
      R_OUT.slice(0, N).slice(-7).forEach((p, i, a) => k.text(`(${fmt(p[0])}, ${fmt(p[1])})`, 440, 120 + i * 30, { mono: true, size: 17, col: i === a.length - 1 ? P.u : P.mut })); k.note([`point ${N} of ${R_OUT.length}`, `第 ${N} 个点，共 ${R_OUT.length} 个`], 440, 350); return; }
    if (b === 1) { const s = 1 + 2 * ease(1 - Math.abs(1 - 2 * ((t / 5) % 1))); U = 55; m = [[s, 0], [0, s]]; name = ['one outline, any size', '一份轮廓，任意大小']; }
    if (b === 2) { const i = (Math.floor(t / 3.6) + n) % 2, e = ease(1 - Math.abs(1 - 2 * seg(t % 3.6, .1, 3.5))); U = 140; m = i ? [[1, .32 * e], [0, 1]] : [[1 + .7 * e, 0], [0, 1]]; name = i ? ['the upward step leans: slanted letters', '向上的一步歪了：倾斜的字'] : ['only the sideways step grows: wide letters', '只有横向的一步变长：变宽的字']; }
    if (b === 3) { const a = Math.cos(t * 1.1 + n * Math.PI); U = 82; m = [[a, 0], [0, 1]]; O[0] = 150; O[1] = 196; const f = k.map(m, O[0], O[1], U); k.line(40, O[1], 270, O[1], P.axis, 2); letterR(k, f, mix(P.ink, P.paper, .82), P.ink, 3);
      const o = f([0, 0]), i1 = f([1, 0]), j1 = f([0, 1]); k.arrow(o[0], o[1], i1[0], i1[1], P.i, 5); k.arrow(o[0], o[1], j1[0], j1[1], P.j, 5); k.mat(330, 70, m); k.cap(['One step right becomes one step left: a mirror', '向右一步变成向左一步：镜像']);
      const word = k.T(['AMBULANCE', '救护车']), vx = 60, vy = 250; k.rect(vx, vy, 250, 150, P.paper, P.ink, 22, 3); k.rect(vx + 22, vy + 14, 206, 52, mix(P.u, P.paper, .7), P.ink, 10, 2.5); k.circle(vx + 34, vy + 118, 13, P.y, P.ink, 2.5); k.circle(vx + 216, vy + 118, 13, P.y, P.ink, 2.5);
      c.save(); c.translate(vx + 125, vy + 106); c.scale(-1, 1); k.text(word, 0, 0, { size: 25, w: 800, col: P.i, align: 'center' }); c.restore(); k.note(['painted on the front', '漆在车头上的样子'], vx + 125, vy + 176, { align: 'center' });
      k.rect(360, 276, 236, 82, mix(P.u, P.paper, .86), P.ink, 16, 4); k.text(word, 478, 327, { size: 25, w: 800, col: P.i, align: 'center' }); k.note(['in the mirror of the car ahead', '前车后视镜里看到的'], 478, 384, { align: 'center' }); return; }
    base(); const f = k.map(m, O[0], O[1], U); letterR(k, f, mix(P.ink, P.paper, .82), P.ink, 3); R_OUT.forEach(p => { const q = f(p); k.circle(q[0], q[1], 3.5, P.u, P.paper, 1.2); });
    const o = f([0, 0]), i1 = f([1, 0]), j1 = f([0, 1]); k.arrow(o[0], o[1], i1[0], i1[1], P.i, 5); k.arrow(o[0], o[1], j1[0], j1[1], P.j, 5);
    k.cap(b === 1 ? ['Every step three times as long: a headline', '每一步都变成三倍长：大标题'] : ['Change one step and the whole letter follows', '改掉其中一步，整个字母都跟着变']); k.mat(456, 150, m); k.tag(name, 230, 444, P.ink, { align: 'center' }); } });
})(typeof globalThis !== 'undefined' ? globalThis : this);
