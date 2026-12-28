/* The cover of Make Your Mark: three of its invented brands on the rendered objects of the game. */
const D = window.DRAW, M = window.MOCK, gap = 5;
const tile = (x, y, w, h, bg, name, brand, ox, oy, ow) => D.clip(x, y, w, h, D.r(x, y, w, h, D.grad(D.T.mix(bg, '#FFFFFF', .3), D.T.mix(bg, '#000000', .12), { radial: true, cx: .32, cy: .2, r: 1 })) + M.brand(name, brand, x + ox, y + oy, ow, { lang: 0 }));
const L = 408, R = 640 - L - gap, H = (360 - gap) / 2, f = D.fig(640, 360,
  tile(0, 0, L, 360, '#E4DDCF', 'shop', 'morrowleaf', -24, -22, 470) + tile(L + gap, 0, R, H, '#E6DFEC', 'tin', 'lumby', -6, -18, 236) + tile(L + gap, H + gap, R, H, '#F1D9DA', 'mug', 'kestrel', -8, -16, 244), { bg: '#FFFFFF' });
return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">${f.body}</svg>`;
