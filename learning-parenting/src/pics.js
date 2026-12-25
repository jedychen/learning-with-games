/* Little by Little: the picture kit. A scene is a short list: a background, then people and things, in the order they are drawn.
   ['room', 'incot:stand:cry', 'adult:kneel@70,164', ['say', ['ba!', '吧！'], 200, 60]]
   A name may carry its place: 'ball@120,150' or 'ball@120,150,0.8'. Everything is cut paper: flat shapes, round corners, no outlines. */
(function (root) {
'use strict';
const C = { skin: '#F5CBAA', hair: '#4A342B', cheek: '#F2A08F', mouth: '#B5473A', ink: '#3A2E2A', coral: '#E2603F', sun: '#F5B93A', sage: '#3F9C7F', mint: '#9CCBB9', violet: '#6C5BB8', lilac: '#C9C0EC', wood: '#C98B5E', woodD: '#A56E45', white: '#FFFFFF', cream: '#FFF7EE', blush: '#F8D2C4', sky: '#CFE9F7', water: '#9FD3EA', grey: '#B9B2AC', greyD: '#8C847E' };
const n = v => +(+v).toFixed(1);
const limb = (x1, y1, x2, y2, w, c) => `<path d="M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
const dot = (x, y, r, c, more = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${c}"${more}/>`;
const box = (x, y, w, h, r, c, more = '') => `<rect x="${n(x)}" y="${n(y)}" width="${w}" height="${h}" rx="${r}" fill="${c}"${more}/>`;
const oval = (x, y, rx, ry, c, more = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${rx}" ry="${ry}" fill="${c}"${more}/>`;
const line = (d, c, w, more = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"${more}/>`;
const g = (x, y, s, body, flip, cls) => `<g transform="translate(${n(x)} ${n(y)}) scale(${flip ? -s : s} ${s})"${cls ? ` class="${cls}"` : ''}>${body}</g>`;

/* ---------- faces ---------- */
function face(cx, cy, f, r) { const ex = r * .36, ey = cy + r * .08, my = cy + r * .52, eye = (x, k) => k === 'dot' ? dot(x, ey, r * .12, C.ink) : k === 'big' ? dot(x, ey, r * .14, C.ink) : k === 'up' ? line(`M${n(x - 2.7)} ${n(ey + 1)}Q${n(x)} ${n(ey - 2.4)} ${n(x + 2.7)} ${n(ey + 1)}`, C.ink, 1.7) : line(`M${n(x - 2.7)} ${n(ey)}Q${n(x)} ${n(ey + 2.5)} ${n(x + 2.7)} ${n(ey)}`, C.ink, 1.7);
  const eyes = k => eye(cx - ex, k) + eye(cx + ex, k), brow = d => line(`M${n(cx - ex - 3.4)} ${n(ey - 5 - d)}L${n(cx - ex + 2.6)} ${n(ey - 4 + d)}`, C.ink, 1.5) + line(`M${n(cx + ex + 3.4)} ${n(ey - 5 - d)}L${n(cx + ex - 2.6)} ${n(ey - 4 + d)}`, C.ink, 1.5);
  const cheeks = oval(cx - r * .55, cy + r * .38, r * .2, r * .15, C.cheek, ' opacity=".7"') + oval(cx + r * .55, cy + r * .38, r * .2, r * .15, C.cheek, ' opacity=".7"');
  const smile = line(`M${n(cx - 4)} ${n(my - 1)}Q${n(cx)} ${n(my + 3.4)} ${n(cx + 4)} ${n(my - 1)}`, C.ink, 1.7);
  if (f === 'yum') return cheeks + eyes('up') + `<path d="M${n(cx - 5)} ${n(my - 2)}Q${n(cx)} ${n(my + 7)} ${n(cx + 5)} ${n(my - 2)}Z" fill="${C.mouth}"/>`;
  if (f === 'cry') return cheeks + eyes('down') + brow(-1.2) + oval(cx, my + 1.5, 4.3, 5.2, C.mouth) + `<path class="tear" d="M${n(cx - ex - 3.5)} ${n(ey + 3)}q-2 4 0 6q2-2 0-6z" fill="${C.water}"/><path class="tear t2" d="M${n(cx + ex + 3.5)} ${n(ey + 3)}q-2 4 0 6q2-2 0-6z" fill="${C.water}"/>`;
  if (f === 'sleep') return cheeks + eyes('down') + line(`M${n(cx - 2)} ${n(my)}Q${n(cx)} ${n(my + 1.8)} ${n(cx + 2)} ${n(my)}`, C.ink, 1.5);
  if (f === 'o') return cheeks + eyes('big') + dot(cx, my + .5, 2.7, C.mouth);
  if (f === 'hot') return oval(cx - r * .55, cy + r * .38, r * .3, r * .22, '#EE7A66', ' opacity=".85"') + oval(cx + r * .55, cy + r * .38, r * .3, r * .22, '#EE7A66', ' opacity=".85"') + eyes('down') + brow(-1) + oval(cx, my + 1, 3, 2.2, C.mouth) + `<path class="tear" d="M${n(cx + r * .86)} ${n(cy - r * .5)}q-2.6 5 0 7.4q2.6 -2.4 0 -7.4z" fill="${C.water}"/><path class="tear t2" d="M${n(cx - r * .9)} ${n(cy - r * .2)}q-2.2 4.4 0 6.4q2.2 -2 0 -6.4z" fill="${C.water}"/>`;
  if (f === 'hmm') return cheeks + eyes('dot') + line(`M${n(cx - 3.4)} ${n(my + .8)}H${n(cx + 3.4)}`, C.ink, 1.7);
  if (f === 'flat') return cheeks + eyes('dot') + brow(1.2) + line(`M${n(cx - 4)} ${n(my + 2)}Q${n(cx)} ${n(my - 1.4)} ${n(cx + 4)} ${n(my + 2)}`, C.ink, 1.7);
  return cheeks + eyes('dot') + smile; }
function head(cx, cy, f, r = 18, kid = true, hair = C.hair) { const R = r + 1.4;
  return dot(cx - r + 1, cy + 2, r * .2, C.skin) + dot(cx + r - 1, cy + 2, r * .2, C.skin) + dot(cx, cy, r, C.skin)
    + `<path d="M${n(cx - R)} ${n(cy - 1)}A${R} ${R} 0 0 1 ${n(cx + R)} ${n(cy - 1)}Q${n(cx + r * .55)} ${n(cy - r * .5)} ${n(cx + r * .05)} ${n(cy - r * .58)}Q${n(cx - r * .5)} ${n(cy - r * .5)} ${n(cx - R)} ${n(cy - 1)}Z" fill="${hair}"/>`
    + (hair !== C.hair ? dot(cx, cy - r - 3, 6, hair) : '') + (kid ? oval(cx, cy - r - 6, 3.6, 6.5, C.hair) + box(cx - 3.6, cy - r - 2.4, 7.2, 3.4, 1.7, C.coral) : '') + face(cx, cy, f, r); }
const hand = (x, y) => dot(x, y, 4.6, C.skin), foot = (x, y) => oval(x, y, 6, 4.4, C.white);

/* ---------- the child. The point (0,0) is where she touches the floor. ---------- */
function baby(pose, f, suit = C.sun) { const [p, arm = ''] = pose.split('-'); let b = '';
  if (p === 'sit') { const hs = arm === 'up' ? [[-24, -52], [24, -52]] : arm === 'reach' ? [[-21, -18], [35, -40]] : arm === 'hold' ? [[-8, -22], [8, -22]] : [[-21, -18], [21, -18]];
    b = limb(-7, -9, -22, -5, 11, suit) + limb(7, -9, 22, -5, 11, suit) + foot(-26, -5) + foot(26, -5) + box(-15, -44, 30, 40, 14, suit) + limb(-13, -34, hs[0][0], hs[0][1], 8.5, suit) + limb(13, -34, hs[1][0], hs[1][1], 8.5, suit) + hand(hs[0][0], hs[0][1]) + hand(hs[1][0], hs[1][1]) + head(0, -60, f); }
  else if (p === 'stand' || p === 'walk') { const w = p === 'walk', hs = arm === 'up' || w ? [[-23, -60], [23, -60]] : arm === 'hold' ? [[-19, -58], [19, -58]] : arm === 'reach' ? [[-20, -36], [34, -58]] : [[-20, -36], [20, -36]];
    b = (w ? limb(-6, -24, -13, -5, 10.5, suit) + limb(6, -24, 12, -5, 10.5, suit) + foot(-16, -4) + foot(15, -4) : limb(-7, -24, -8, -5, 10.5, suit) + limb(7, -24, 8, -5, 10.5, suit) + foot(-10, -4) + foot(10, -4))
      + box(-14, -62, 28, 42, 13, suit) + limb(-12, -52, hs[0][0], hs[0][1], 8.5, suit) + limb(12, -52, hs[1][0], hs[1][1], 8.5, suit) + hand(hs[0][0], hs[0][1]) + hand(hs[1][0], hs[1][1]) + head(w ? 1 : 0, -78, f); }
  else if (p === 'crawl') b = limb(-14, -14, -24, -5, 11, suit) + foot(-30, -5) + limb(4, -14, 2, -5, 9, suit) + hand(2, -4) + oval(0, -20, 24, 13, suit) + limb(15, -17, 19, -5, 9, suit) + hand(19, -4) + head(27, -35, f);
  else b = box(-8, -18, 50, 18, 9, suit) + foot(45, -10) + limb(2, -12, 18, -9, 8.5, suit) + hand(19, -9) + head(-22, -17, f);
  return `<g class="kid k-${p}">${b}</g>`; }
/* a grown-up: either parent, a grandparent, a carer */
function adult(pose, f = 'smile', top = C.sage, hair = C.hair) { const leg = '#6A5876';
  if (pose === 'lie') return box(-6, -20, 62, 18, 9, leg) + oval(58, -11, 6, 8, C.ink) + box(-44, -22, 56, 22, 11, top) + limb(-30, -12, -6, -6, 9, top) + hand(-4, -6) + head(-56, -20, f, 16, false, hair);
  if (pose === 'kneel') return box(-17, -18, 44, 15, 7.5, leg) + oval(30, -6, 7, 5, C.ink) + box(-17, -74, 34, 60, 15, top) + limb(-14, -60, -22, -34, 10, top) + hand(-22, -32) + limb(14, -60, 36, -44, 10, top) + hand(38, -43) + head(0, -90, f, 16, false, hair);
  if (pose === 'sit') return box(-15, -24, 46, 15, 7.5, leg) + box(22, -24, 14, 24, 7, leg) + oval(34, -2, 8, 5, C.ink) + box(-17, -80, 34, 62, 15, top) + limb(14, -66, 30, -44, 10, top) + hand(32, -43) + limb(-14, -66, -6, -40, 10, top) + hand(-5, -38) + head(0, -96, f, 16, false, hair);
  return box(-14, -42, 12, 40, 6, leg) + box(2, -42, 12, 40, 6, leg) + oval(-9, -2, 9, 5, C.ink) + oval(9, -2, 9, 5, C.ink) + box(-17, -104, 34, 68, 15, top) + limb(-14, -90, -23, -56, 10, top) + hand(-23, -54) + (pose === 'reach' ? limb(14, -90, 36, -70, 10, top) + hand(38, -69) : limb(14, -90, 23, -56, 10, top) + hand(23, -54)) + head(0, -120, f, 16, false, hair); }

/* ---------- things. Each is drawn around the point where it stands. ---------- */
const steam = (x, y) => line(`M${x} ${y}q-4 -6 0 -11q4 -5 0 -10`, C.grey, 2, ' class="steam"') + line(`M${x + 8} ${y - 2}q-4 -6 0 -11q4 -5 0 -10`, C.grey, 2, ' class="steam s2"');
const P = {
  cotback: () => box(-50, -70, 100, 70, 8, '#F1DCC6') + box(-44, -22, 88, 14, 6, C.white),
  cotfront: () => [-38, -25, -12, 1, 14, 27, 40].map(x => box(x - 2.2, -62, 4.4, 56, 2.2, C.wood)).join('') + box(-50, -68, 100, 8, 4, C.woodD) + box(-50, -10, 100, 10, 4, C.woodD) + box(-50, -68, 7, 68, 3.5, C.woodD) + box(43, -68, 7, 68, 3.5, C.woodD),
  chairback: () => line('M-17 0L-11 -50M17 0L11 -50', C.wood, 5.5) + box(-17, -100, 34, 52, 13, C.blush) + box(-19, -56, 38, 10, 5, C.white),
  tray: () => box(-27, -66, 54, 8, 4, C.white) + box(-27, -60, 54, 3, 1.5, '#EADBCB'),
  bowl: () => `<path d="M-13 -10H13Q13 0 0 0Q-13 0 -13 -10Z" fill="${C.coral}"/>` + oval(0, -10, 13, 3.2, '#F4E3B5') ,
  spoon: () => line('M0 0L14 -12', C.grey, 3) + oval(16, -14, 4.4, 3.2, C.grey, ' transform="rotate(-40 16 -14)"'),
  cup: () => box(-8, -17, 16, 17, 4, C.mint) + box(-9.5, -21, 19, 6, 3, C.sage) + line('M-8 -12q-7 2 0 8M8 -12q7 2 0 8', C.sage, 2.6),
  bottle: () => box(-7, -22, 14, 22, 5, '#EAF6FB') + box(-7, -12, 14, 12, 5, C.white) + box(-8, -26, 16, 6, 3, C.sun) + oval(0, -29, 3.5, 4.5, '#F0D9B8'),
  milk: () => box(-7, -18, 14, 18, 3, '#EAF6FB') + box(-7, -11, 14, 11, 3, C.white),
  book: () => `<path d="M0 -3L-20 -8V-24L0 -19Z" fill="${C.violet}"/><path d="M0 -3L20 -8V-24L0 -19Z" fill="${C.lilac}"/><path d="M-2 -5L-17 -9V-21L-2 -17Z" fill="${C.white}"/><path d="M2 -5L17 -9V-21L2 -17Z" fill="${C.white}"/>` + dot(-9, -13, 3, C.sun) + line('M6 -15l8 -2M6 -11l8 -2', C.grey, 1.6),
  ball: () => dot(0, -11, 11, C.coral) + `<path d="M-11 -11Q0 -4 11 -11Q0 -18 -11 -11Z" fill="${C.sun}"/>`,
  blocks: () => box(-16, -14, 14, 14, 3, C.sage) + box(1, -14, 14, 14, 3, C.coral) + box(-8, -29, 14, 14, 3, C.sun),
  bear: () => dot(-8, -30, 4.5, C.wood) + dot(8, -30, 4.5, C.wood) + oval(0, -12, 11, 12, C.wood) + dot(0, -25, 9.5, C.wood) + oval(0, -22, 4, 3, '#F1DCC6') + dot(-3.5, -27, 1.3, C.ink) + dot(3.5, -27, 1.3, C.ink) + oval(-10, -3, 5, 3.5, C.woodD) + oval(10, -3, 5, 3.5, C.woodD),
  door: () => box(-24, -128, 48, 128, 4, '#E7C9A5') + box(-18, -120, 36, 50, 3, '#DDBA92') + box(-18, -62, 36, 54, 3, '#DDBA92') + dot(14, -66, 3.4, C.sun),
  stairs: () => [0, 1, 2, 3, 4].map(i => box(-50 + i * 20, -22 - i * 22, 100 - i * 20, 22, 2, i % 2 ? '#E7C9A5' : '#DDBA92')).join(''),
  gate: () => box(-30, -52, 60, 6, 3, C.white) + box(-30, -8, 60, 6, 3, C.white) + [-27, -16, -5, 6, 17, 27].map(x => box(x - 2, -50, 4, 46, 2, C.white)).join('') + box(-33, -56, 6, 56, 3, '#E4DAD0') + box(27, -56, 6, 56, 3, '#E4DAD0'),
  sofa: () => box(-56, -58, 112, 46, 16, '#86BDA9') + box(-62, -40, 124, 34, 12, C.mint) + box(-50, -44, 46, 16, 7, '#B5DACD') + box(4, -44, 46, 16, 7, '#B5DACD') + box(-54, -8, 8, 8, 2, C.woodD) + box(46, -8, 8, 8, 2, C.woodD),
  table: () => box(-36, -30, 72, 7, 3.5, C.wood) + box(-30, -24, 6, 24, 3, C.woodD) + box(24, -24, 6, 24, 3, C.woodD),
  shelf: () => box(-24, -112, 48, 112, 4, C.wood) + [-84, -56, -28].map(y => box(-20, y - 22, 40, 22, 2, '#F1DCC6')).join('') + box(-16, -100, 6, 16, 1.5, C.coral) + box(-9, -96, 5, 12, 1.5, C.sage) + box(-3, -102, 7, 18, 1.5, C.violet) + box(-15, -72, 14, 16, 2, C.sun) + box(2, -68, 6, 12, 1.5, C.coral) + box(-12, -42, 20, 14, 2, C.mint),
  strap: () => line('M0 0L14 -10', C.greyD, 3) + box(10, -15, 10, 8, 2, C.greyD),
  tv: () => box(-34, -54, 68, 42, 5, '#4B4A55') + box(-30, -50, 60, 34, 3, '#A9D6EC') + box(-5, -12, 10, 8, 1, '#4B4A55') + box(-18, -5, 36, 5, 2.5, '#4B4A55'),
  tvstand: () => box(-40, -26, 80, 26, 4, C.wood) + box(-34, -20, 30, 16, 2, C.woodD) + box(4, -20, 30, 16, 2, C.woodD),
  phone: () => box(-8, -26, 16, 26, 4, '#4B4A55') + box(-6, -23, 12, 19, 2, '#A9D6EC'),
  tablet: () => box(-20, -28, 40, 28, 4, '#4B4A55') + box(-17, -25, 34, 22, 2, '#A9D6EC') + dot(-8, -15, 4, C.sun) + box(-1, -19, 14, 3, 1.5, C.white) + box(-1, -13, 10, 3, 1.5, C.white),
  dog: () => oval(0, -16, 20, 11, '#D9A46F') + box(-15, -10, 6, 10, 3, '#C98B5E') + box(9, -10, 6, 10, 3, '#C98B5E') + dot(20, -27, 10, '#D9A46F') + oval(13, -33, 4, 7, C.woodD, ' transform="rotate(-25 13 -33)"') + dot(23, -29, 1.5, C.ink) + dot(29, -25, 2, C.ink) + line('M-19 -20q-7 -6 -4 -13', '#D9A46F', 4, ' class="wag"'),
  shoes: () => `<path d="M-16 0V-9Q-10 -10 -8 -5Q-2 -5 -1 0Z" fill="${C.coral}"/><path d="M2 0V-9Q8 -10 10 -5Q16 -5 17 0Z" fill="${C.coral}"/>` + box(-16, -2, 15, 2, 1, C.white) + box(2, -2, 15, 2, 1, C.white),
  brush: () => box(-22, -4, 34, 4, 2, C.sage, ' transform="rotate(-18)"') + box(8, -11, 12, 6, 2, C.white, ' transform="rotate(-18)"') + oval(17, -17, 2, 1.4, '#7FD0E8'),
  thermo: () => box(-5, -34, 10, 34, 5, C.white) + box(-3, -30, 6, 12, 2, '#CFE9F7') + dot(0, -8, 2.5, C.coral),
  tub: () => box(-58, -38, 116, 38, 16, C.white) + box(-50, -32, 100, 12, 6, C.water) + dot(-30, -34, 5, C.white) + dot(-22, -38, 3.5, C.white) + dot(28, -35, 4.5, C.white) + box(-50, -4, 10, 6, 2, C.grey) + box(40, -4, 10, 6, 2, C.grey) + line('M52 -40V-58H40', C.grey, 4),
  tubfront: () => box(-58, -24, 116, 24, 12, C.white) + box(-50, -4, 10, 6, 2, C.grey) + box(40, -4, 10, 6, 2, C.grey),
  seat: () => `<path d="M-30 0Q-36 -50 -18 -70Q0 -78 14 -66L8 -20Q30 -18 30 0Z" fill="${C.violet}"/><path d="M-22 -8Q-26 -46 -12 -60Q0 -66 8 -58L2 -16Q14 -14 20 -8Z" fill="${C.lilac}"/>`,
  harness: () => line('M-9 -32L0 -22M9 -32L0 -22', '#4B4A55', 3) + box(-4, -26, 8, 7, 2, C.coral),
  potty: () => `<path d="M-16 -16H16Q16 0 0 0Q-16 0 -16 -16Z" fill="${C.mint}"/>` + box(-19, -20, 38, 6, 3, C.sage),
  crayon: () => box(-22, -3, 44, 3, 1, C.white) + line('M-14 -3q6 -9 10 -2q4 7 9 -3q3 -5 7 2', C.coral, 2.2) + box(14, -9, 16, 5, 2, C.violet, ' transform="rotate(-30 14 -9)"'),
  pram: () => `<path d="M-28 -30H26Q26 -8 4 -8H-10Q-28 -8 -28 -30Z" fill="${C.sage}"/><path d="M-28 -30Q-28 -56 -2 -56V-30Z" fill="${C.mint}"/>` + line('M26 -30L38 -52', C.greyD, 3.5) + dot(-16, -4, 6, '#4B4A55') + dot(12, -4, 6, '#4B4A55') + dot(-16, -4, 2.2, C.white) + dot(12, -4, 2.2, C.white),
  plate: () => oval(0, -4, 24, 6, C.white) + oval(0, -5, 17, 3.8, '#F3EBE2') + dot(-8, -7, 3.5, C.sage) + dot(0, -8, 3.5, C.coral) + box(4, -9, 9, 4, 2, C.sun),
  grapes: () => [[-5, -6], [5, -6], [0, -6], [-2.5, -11], [2.5, -11], [0, -16]].map(([x, y]) => dot(x, y, 3.4, C.violet)).join('') + line('M0 -19v-5', C.sage, 2),
  banana: () => line('M-10 -6Q0 2 12 -8', C.sun, 6),
  stove: () => box(-40, -60, 80, 60, 4, '#EDE6DE') + box(-40, -66, 80, 8, 3, '#4B4A55') + box(-30, -46, 60, 34, 4, '#D8CFC6') + dot(-20, -53, 3, C.coral) + dot(-8, -53, 3, C.greyD),
  pan: () => box(-14, -14, 28, 14, 4, '#5B5A66') + box(14, -11, 26, 5, 2.5, '#3A2E2A') + steam(-4, -18),
  panin: () => box(-14, -14, 28, 14, 4, '#5B5A66') + box(-4, -24, 5, 12, 2.5, '#3A2E2A') + steam(6, -18),
  kettle: () => `<path d="M-13 0V-20Q-13 -28 0 -28Q13 -28 13 -20V0Z" fill="${C.white}"/>` + box(-15, -3, 30, 3, 1.5, C.grey) + line('M13 -22q9 2 4 12', C.grey, 3),
  cord: () => line('M0 0q10 8 4 22q-4 10 4 20', '#4B4A55', 2.6),
  mug: () => box(-8, -15, 16, 15, 3, C.coral) + line('M8 -11q7 1 0 8', C.coral, 2.8) + steam(-3, -18),
  counter: () => box(-70, -64, 140, 64, 4, '#EDE6DE') + box(-74, -70, 148, 8, 3, C.wood) + box(-62, -52, 56, 46, 3, '#DCD2C8') + box(6, -52, 56, 46, 3, '#DCD2C8') + dot(-12, -30, 2.5, C.greyD) + dot(12, -30, 2.5, C.greyD),
  cupboard: () => box(-30, -52, 60, 52, 3, '#DCD2C8') + box(-26, -48, 52, 44, 2, '#8C7A6B') + box(-20, -26, 9, 22, 3, '#7FD0E8') + box(-22, -30, 13, 5, 2, C.white) + box(-7, -22, 10, 18, 3, C.sun) + box(-5, -27, 6, 6, 2, C.coral) + box(8, -18, 12, 14, 3, C.sage),
  cupdoor: () => box(-30, -52, 60, 52, 3, '#DCD2C8') + box(-26, -48, 52, 44, 2, '#E6DDD4') + dot(20, -28, 2.5, C.greyD),
  lock: () => box(-7, -9, 14, 11, 3, C.sun) + line('M-4 -9v-4q4 -5 8 0v4', C.greyD, 2.6),
  bag: () => `<path d="M-16 0L-13 -22H13L16 0Z" fill="${C.wood}"/>` + line('M-8 -22q8 -16 16 0', C.woodD, 3) ,
  pills: () => box(-6, -16, 12, 16, 3, C.white) + box(-7, -20, 14, 5, 2, C.coral) + box(-4, -11, 8, 5, 1, '#CFE9F7'),
  coin: () => dot(0, -4, 4, C.sun) + dot(10, -3, 3, '#D9A441') + dot(-9, -3, 2.6, C.greyD),
  remote: () => box(-5, -22, 10, 22, 4, '#4B4A55') + dot(0, -16, 2.2, C.coral) + dot(-2, -9, 1.3, C.white) + dot(2, -9, 1.3, C.white) + dot(6, 2, 3.4, C.grey) + dot(6, 2, 1.5, C.white),
  socket: () => box(-9, -9, 18, 18, 4, C.white) + dot(-3, 0, 1.8, C.greyD) + dot(3, 0, 1.8, C.greyD),
  plant: () => `<path d="M-10 0L-13 -18H13L10 0Z" fill="${C.coral}"/>` + oval(-9, -30, 7, 13, C.sage, ' transform="rotate(-24 -9 -30)"') + oval(9, -30, 7, 13, C.sage, ' transform="rotate(24 9 -30)"') + oval(0, -36, 7, 15, '#57B394'),
  bed: () => box(-56, -22, 112, 16, 6, C.white) + box(-60, -10, 120, 10, 4, C.wood) + box(-60, -40, 10, 40, 4, C.woodD) + box(-44, -30, 30, 10, 5, C.lilac) + box(-4, -26, 58, 14, 6, C.mint),
  pillow: () => box(-15, -10, 30, 10, 5, C.lilac),
  blanket: () => `<path d="M-22 0V-10Q-10 -16 0 -11Q12 -6 22 -12V0Z" fill="${C.mint}"/>`,
  bumper: () => box(-44, -34, 88, 14, 6, C.blush),
  window: () => box(-30, -62, 60, 62, 6, C.white) + box(-25, -57, 50, 52, 3, C.sky) + box(-2, -57, 4, 52, 0, C.white) + dot(12, -40, 7, C.sun),
  windowopen: () => box(-30, -62, 60, 62, 6, C.white) + box(-25, -57, 50, 52, 3, '#DFF2FB') + `<path d="M-25 -57L-6 -64V-12L-25 -5Z" fill="${C.sky}" opacity=".85"/>`,
  blind: () => box(-32, -70, 64, 9, 3, '#E4DAD0') + [0, 1, 2].map(i => box(-28, -60 + i * 8, 56, 5, 1.5, '#F3EBE2')).join(''),
  loop: () => line('M0 0V46q0 8 5 8q5 0 5 -8V10', C.greyD, 2),
  cleat: () => line('M0 0V14', C.greyD, 2) + box(-4, 12, 12, 5, 2, C.greyD),
  bucket: () => `<path d="M-13 0L-16 -22H16L13 0Z" fill="${C.violet}"/>` + oval(0, -22, 16, 4, C.water) + line('M-16 -22q16 -22 32 0', C.greyD, 2.4),
  bucketup: () => `<path d="M-13 -22L-16 0H16L13 -22Z" fill="${C.violet}"/>` + oval(0, -22, 13, 3, '#5A4AA6'),
  slide: () => line('M-36 -4L10 -62', C.coral, 9) + line('M10 -62H34', C.coral, 9) + line('M30 -62V0M40 -62V0', C.greyD, 4) + line('M30 -44H40M30 -26H40M30 -8H40', C.greyD, 3),
  rug: () => oval(0, 0, 70, 9, C.blush),
  lamp: () => dot(0, -30, 26, C.sun, ' opacity=".22"') + `<path d="M-11 -22L-7 -40H7L11 -22Z" fill="${C.sun}"/>` + box(-2, -22, 4, 18, 1, C.greyD) + box(-9, -4, 18, 4, 2, C.greyD),
  box: () => box(-22, -30, 44, 30, 3, '#D9A46F') + `<path d="M-22 -30L-30 -40H14L22 -30Z" fill="#C98B5E"/>` + box(-3, -30, 6, 30, 0, '#C98B5E'),
  toybox: () => box(-24, -24, 48, 24, 5, C.violet) + dot(-10, -28, 7, C.sun) + box(2, -34, 12, 12, 3, C.coral) + dot(16, -27, 5, C.sage),
  mirror: () => box(-18, -66, 36, 66, 10, C.white) + box(-14, -62, 28, 58, 8, '#DFF2FB') + line('M-8 -50l10 -8', C.white, 3),
  sink: () => box(-30, -8, 60, 8, 4, C.white) + line('M0 -8V-26H12', C.grey, 4) + oval(13, -20, 2.2, 4, C.water, ' class="drip"'),
  car: () => box(-70, -48, 140, 36, 14, C.mint) + `<path d="M-44 -48Q-36 -78 -8 -78H22Q46 -78 52 -48Z" fill="#86BDA9"/><path d="M-34 -50Q-28 -70 -8 -70H4V-50Z" fill="${C.sky}"/><path d="M10 -50V-70H22Q38 -70 42 -50Z" fill="${C.sky}"/>` + dot(-40, -12, 13, '#4B4A55') + dot(40, -12, 13, '#4B4A55') + dot(-40, -12, 5, C.white) + dot(40, -12, 5, C.white),
  pool: () => oval(0, -4, 62, 13, C.water) + oval(0, -6, 50, 8, '#BFE4F2') + line('M-20 -6q5 -4 10 0M6 -8q5 -4 10 0', C.white, 2),
  fence: () => [-48, -32, -16, 0, 16, 32, 48].map(x => box(x - 2.5, -44, 5, 44, 2.5, C.white)).join('') + box(-52, -36, 104, 5, 2.5, C.white) + box(-52, -14, 104, 5, 2.5, C.white),
  sunhat: () => oval(0, -2, 17, 4, C.sun) + `<path d="M-10 -2Q-10 -14 0 -14Q10 -14 10 -2Z" fill="${C.sun}"/>` + box(-10, -5, 20, 3, 1.5, C.coral),
  toilet: () => box(-13, -52, 26, 30, 6, C.white) + `<path d="M-18 -24H18Q18 -6 6 -4V0H-6V-4Q-18 -6 -18 -24Z" fill="${C.white}"/>` + oval(0, -24, 18, 4, '#EDE6DE'),
  cake: () => box(-16, -14, 32, 14, 4, C.blush) + box(-16, -14, 32, 5, 2.5, C.white) + box(-1, -24, 2, 10, 1, C.sun) + oval(0, -26, 2, 3, C.coral),
  /* food */
  egg: () => oval(0, -13, 10, 13, '#F7E6CF') + oval(-3, -17, 3, 4.5, C.white, ' opacity=".7"'),
  meat: () => `<path d="M-15 -9Q-17 -23 -3 -25Q14 -27 15 -13Q16 0 0 0Q-13 0 -15 -9Z" fill="#D9705F"/>` + oval(4, -12, 4.5, 3.4, '#F6D9CF') + oval(-6, -15, 3, 2, '#E9A093'),
  fish: () => oval(-3, -12, 14, 8, '#7FB6D6') + `<path d="M9 -12L20 -21V-3Z" fill="#7FB6D6"/>` + dot(-10, -14, 1.7, C.ink) + line('M-3 -16q4 4 0 8', '#5E9BBF', 1.6),
  tofu: () => box(-12, -16, 24, 16, 3, '#F3E8CF') + box(-12, -16, 24, 6, 3, C.white),
  rice: () => `<path d="M-12 -10Q-11 -21 0 -21Q11 -21 12 -10Z" fill="${C.white}"/><path d="M-14 -11H14Q14 0 0 0Q-14 0 -14 -11Z" fill="#7FB6D6"/>` + box(-6, -2, 12, 2.4, 1, '#5E9BBF'),
  congee: () => `<path d="M-14 -11H14Q14 0 0 0Q-14 0 -14 -11Z" fill="${C.coral}"/>` + oval(0, -11, 14, 3.4, C.white) + dot(-4, -11, 1.5, C.sage) + dot(4, -11.5, 1.5, '#D9705F') + steam(-4, -17),
  noodles: () => `<path d="M-14 -11H14Q14 0 0 0Q-14 0 -14 -11Z" fill="${C.sage}"/>` + oval(0, -11, 14, 3.4, '#F7E6CF') + line('M-9 -12q3 -5 6 0q3 5 6 0q3 -5 6 0', C.sun, 2.2) + line('M4 -12V-28M9 -12V-28', C.woodD, 1.8),
  veg: () => box(-3, -12, 6, 12, 2, '#8CC27A') + dot(-7, -15, 6.5, '#57B394') + dot(7, -15, 6.5, '#57B394') + dot(0, -21, 7.5, C.sage),
  carrot: () => `<path d="M-6 -20Q0 -24 6 -20L1 0Q0 2 -1 0Z" fill="#F08A3C"/>` + line('M0 -22q-5 -6 -8 -5M0 -22q0 -7 1 -9M0 -22q5 -6 8 -5', C.sage, 2.4),
  apple: () => dot(-4, -11, 9, '#E2603F') + dot(4, -11, 9, '#E2603F') + line('M0 -19q1 -5 4 -6', C.woodD, 2) + oval(6, -24, 4, 2.2, C.sage, ' transform="rotate(-24 6 -24)"'),
  bread: () => `<path d="M-14 0V-12Q-16 -20 -6 -20H6Q16 -20 14 -12V0Z" fill="#E3B079"/>` + box(-10, -13, 20, 10, 3, '#F6DDB6'),
  nuts: () => oval(-6, -8, 5.5, 8, '#D9A46F', ' transform="rotate(-24 -6 -8)"') + oval(7, -7, 5, 7, '#C98B5E', ' transform="rotate(30 7 -7)"') + line('M-8 -9l4 2M5 -8l4 1', '#A56E45', 1.2),
  honey: () => box(-10, -20, 20, 20, 5, '#F2A93B') + box(-11, -25, 22, 6, 3, C.woodD) + box(-6, -14, 12, 8, 2, '#FBE3A8') + `<path d="M10 -16q5 6 0 9q-4 -3 0 -9z" fill="#F2A93B"/>`,
  salt: () => box(-8, -18, 16, 18, 4, C.white) + `<path d="M-8 -17Q-8 -26 0 -26Q8 -26 8 -17Z" fill="${C.grey}"/>` + dot(-3, -21, 1, C.ink) + dot(3, -21, 1, C.ink) + dot(0, -23.5, 1, C.ink) + box(-5, -11, 10, 6, 1.5, '#CFE9F7'),
  soy: () => box(-7, -20, 14, 20, 4, '#4A342B') + box(-3.5, -29, 7, 10, 2, '#4A342B') + box(-4.5, -32, 9, 4, 2, C.coral) + box(-5, -13, 10, 7, 1.5, '#F2A93B'),
  candy: () => dot(0, -10, 7.5, '#E86A8A') + `<path d="M-7 -10L-16 -16V-4Z" fill="#F3A5B8"/><path d="M7 -10L16 -16V-4Z" fill="#F3A5B8"/>` + line('M-3 -13q3 3 6 0', C.white, 1.6),
  juice: () => box(-8, -22, 16, 22, 3, '#F2A93B') + box(-8, -22, 16, 6, 3, '#FBE3A8') + dot(0, -9, 4.5, '#F08A3C') + line('M3 -22l5 -10h5', C.coral, 2),
  water: () => `<path d="M-9 -24H9L7 0H-7Z" fill="#EAF6FB"/><path d="M-8 -14H8L7 0H-7Z" fill="${C.water}"/>`,
  pot: () => box(-15, -16, 30, 16, 4, '#8C847E') + box(-17, -19, 34, 5, 2.5, '#6F6862') + box(-21, -13, 6, 4, 2, '#6F6862') + box(15, -13, 6, 4, 2, '#6F6862') + steam(-4, -23),
  tin: () => box(-11, -24, 22, 24, 3, '#F3EBE2') + box(-12, -27, 24, 6, 3, '#7FB6D6') + box(-8, -16, 16, 10, 2, '#7FB6D6') + dot(0, -11, 3, C.white),
  sticks: () => line('M-8 0L4 -30', C.woodD, 2.6) + line('M2 0L10 -30', C.woodD, 2.6),
  cheese: () => `<path d="M-14 0V-10L12 -18Q16 -10 14 0Z" fill="#F5C542"/>` + dot(-5, -5, 2.4, '#E0A92E') + dot(5, -9, 2, '#E0A92E'),
  yogurt: () => `<path d="M-9 -18H9L7 0H-7Z" fill="${C.white}"/>` + box(-10, -21, 20, 4, 2, C.lilac) + dot(0, -9, 3.4, '#E86A8A'),
  /* day and care */
  sun: () => [0, 45, 90, 135, 180, 225, 270, 315].map(a => line(`M${n(15 * Math.cos(a * Math.PI / 180))} ${n(-14 + 15 * Math.sin(a * Math.PI / 180))}L${n(19 * Math.cos(a * Math.PI / 180))} ${n(-14 + 19 * Math.sin(a * Math.PI / 180))}`, '#F5B93A', 3)).join('') + dot(0, -14, 10, '#FBD66B'),
  moon: () => `<path d="M3 -27a13 13 0 1 0 11 19a10.5 10.5 0 0 1 -11 -19z" fill="#F5C542"/>` + dot(-9, -24, 1.4, C.violet) + dot(-14, -8, 1.2, C.violet),
  clock: () => g(0, -15, 1, clockAt('10:10')),
  soap: () => box(-12, -9, 24, 9, 4.5, '#F3A5B8') + dot(-8, -15, 4, '#DFF2FB') + dot(0, -20, 5.5, '#DFF2FB') + dot(9, -15, 3.4, '#DFF2FB') + dot(-1, -21, 1.6, C.white),
  paste: () => box(-14, -6, 22, 10, 3, C.white, ' transform="rotate(-20)"') + box(-14, -6, 8, 10, 2, C.sage, ' transform="rotate(-20)"') + box(8, -4, 6, 6, 1.5, C.sage, ' transform="rotate(-20)"') + dot(17, -9, 1.6, '#7FD0E8'),
  tooth: () => `<path d="M-10 -22Q-10 -28 -4 -28Q0 -28 0 -26Q0 -28 4 -28Q10 -28 10 -22Q10 -14 7 -4Q6 0 4 -4L2 -12Q0 -15 -2 -12L-4 -4Q-6 0 -7 -4Q-10 -14 -10 -22Z" fill="${C.white}"/>` + line('M-5 -22q2 -3 4 -2', '#CFE9F7', 1.6),
  jab: () => `<g transform="rotate(-40 0 -14)">${box(-4, -24, 8, 18, 2, '#EAF6FB')}${box(-4, -16, 8, 10, 2, '#7FD0E8')}${box(-6, -28, 12, 4, 2, C.greyD)}${box(-1, -34, 2, 8, 1, C.greyD)}${box(-.7, -6, 1.4, 9, .7, C.greyD)}</g>`,
  drip: () => box(-8, -40, 16, 20, 5, '#EAF6FB') + box(-8, -30, 16, 10, 5, '#7FD0E8') + line('M0 -44v4M0 -20V-6q0 5 6 5', C.greyD, 1.8) + dot(0, -12, 1.8, '#7FD0E8'),
  herb: () => box(-9, -14, 18, 14, 4, '#8C5A3C') + oval(0, -14, 9, 2.6, '#5F3A25') + line('M9 -11q7 1 0 8', '#8C5A3C', 2.6) + oval(3, -22, 6, 2.8, C.sage, ' transform="rotate(-30 3 -22)"') + oval(-5, -20, 5, 2.4, '#57B394', ' transform="rotate(24 -5 -20)"'),
  doc: () => box(-13, -24, 26, 22, 5, C.white) + box(-2.6, -20, 5.2, 14, 1.5, C.coral) + box(-7, -15.6, 14, 5.2, 1.5, C.coral) + box(-7, -29, 14, 6, 3, C.greyD),
  smoke: () => box(-14, -6, 20, 5, 1.5, C.white) + box(6, -6, 7, 5, 1.5, '#E3B079') + box(-14, -6, 3, 5, 1, C.coral) + line('M-13 -10q-4 -5 0 -9q4 -4 0 -9', C.grey, 2),
  wine: () => `<path d="M-8 -30H8Q8 -16 0 -15Q-8 -16 -8 -30Z" fill="#EAF6FB"/><path d="M-7.4 -24H7.4Q7 -16 0 -15Q-7 -16 -7.4 -24Z" fill="#A8456B"/>` + box(-1, -15, 2, 13, 1, C.grey) + box(-7, -2, 14, 2.4, 1.2, C.grey),
  /* clothes and bedding */
  vest: () => `<path d="M-13 -26L-6 -30Q0 -24 6 -30L13 -26L10 -18H8V-4Q0 2 -8 -4V-18H-10Z" fill="${C.white}"/>` + dot(-2, -3, 1.2, C.grey) + dot(2, -3, 1.2, C.grey),
  suit: () => `<path d="M-15 -26L-6 -30Q0 -25 6 -30L15 -26L13 -14L8 -16V-8L10 0H2L0 -6L-2 0H-10L-8 -8V-16L-13 -14Z" fill="${C.sun}"/>` + dot(0, -20, 1.3, C.white) + dot(0, -14, 1.3, C.white),
  jumper: () => `<path d="M-18 -24L-7 -30Q0 -25 7 -30L18 -24L15 -8L10 -10V0H-10V-10L-15 -8Z" fill="${C.sage}"/>` + box(-10, -4, 20, 4, 1.5, '#2F7D5F') + line('M-6 -29Q0 -23 6 -29', '#2F7D5F', 2),
  coat: () => `<path d="M-19 -24L-7 -31H7L19 -24L16 -4L10 -6V0H-10V-6L-16 -4Z" fill="${C.coral}"/>` + line('M-10 -22H10M-10 -15H10M-10 -8H10', '#C8432B', 1.6) + box(-.8, -31, 1.6, 31, .8, '#C8432B'),
  hat: () => `<path d="M-12 -4Q-12 -22 0 -22Q12 -22 12 -4Z" fill="${C.violet}"/>` + box(-14, -7, 28, 7, 3.5, C.lilac) + dot(0, -25, 5, C.lilac),
  socks: () => `<path d="M-13 -22H-5V-8L1 -4Q3 0 -3 0H-9Q-13 0 -13 -5Z" fill="${C.mint}"/><path d="M3 -22H11V-8L17 -4Q19 0 13 0H7Q3 0 3 -5Z" fill="${C.mint}"/>` + box(-13, -22, 8, 4, 1.5, C.sage) + box(3, -22, 8, 4, 1.5, C.sage),
  sbag: () => `<path d="M-11 -30Q-4 -24 0 -24Q4 -24 11 -30L13 -6Q13 0 0 0Q-13 0 -13 -6Z" fill="${C.lilac}"/>` + box(-.8, -24, 1.6, 22, .8, C.violet) + dot(-6, -12, 1.6, C.white) + dot(6, -16, 1.6, C.white) + dot(5, -6, 1.6, C.white),
  quilt: () => box(-20, -9, 40, 9, 4.5, '#F3A5B8') + box(-19, -17, 38, 9, 4.5, '#F8D2C4') + box(-18, -25, 36, 9, 4.5, '#F3A5B8') + line('M-8 -25v8M4 -25v8M-2 -17v8M10 -17v8M-8 -9v8M4 -9v8', '#E58DA3', 1.2),
  fan: () => dot(0, -20, 12, '#EAF6FB') + [0, 120, 240].map(a => oval(0, -26, 3.4, 6, '#7FB6D6', ` transform="rotate(${a} 0 -20)"`)).join('') + dot(0, -20, 2.4, C.greyD) + box(-1.5, -9, 3, 7, 1, C.greyD) + box(-8, -3, 16, 3, 1.5, C.greyD),
  /* play, learning, senses */
  walker: () => line('M-18 -30L-21 -6M18 -30L21 -6', '#C9C0EC', 4) + box(-24, -37, 48, 8, 4, C.violet) + box(-25, -9, 50, 5, 2.5, C.lilac) + dot(-19, -3, 3.4, '#4B4A55') + dot(0, -3, 3.4, '#4B4A55') + dot(19, -3, 3.4, '#4B4A55') + dot(14, -40, 3.2, C.sun) + dot(5, -40, 2.6, C.coral),
  cards: () => box(-15, -20, 16, 20, 3, C.white, ' transform="rotate(-12 -7 -10)"') + box(0, -22, 17, 22, 3, C.white, ' transform="rotate(8 8 -11)"') + `<text x="8.5" y="-6" text-anchor="middle" font-family="ui-rounded, system-ui, sans-serif" font-weight="800" font-size="13" fill="${C.coral}" transform="rotate(8 8 -11)">A</text>` + dot(-8, -11, 3.4, C.sage, ' transform="rotate(-12 -7 -10)"'),
  eye: () => `<path d="M-15 -12Q0 -26 15 -12Q0 2 -15 -12Z" fill="${C.white}"/>` + dot(0, -12, 6, '#6B4A35') + dot(0, -12, 2.6, C.ink) + dot(2, -14, 1.2, C.white),
  ear: () => `<path d="M-6 -2Q-12 -8 -9 -18Q-6 -28 3 -27Q11 -26 10 -17Q9 -11 4 -9Q2 -4 -6 -2Z" fill="${C.skin}"/>` + line('M-3 -17q2 -6 7 -4q3 3 -2 7', '#DDA98A', 1.8),
  talk: () => box(-16, -28, 32, 20, 9, C.white) + `<path d="M-8 -9L-11 0L-1 -9Z" fill="${C.white}"/>` + line('M-9 -21H9M-9 -15H4', C.violet, 2.2),
  tree: () => box(-3, -14, 6, 14, 2, C.woodD) + dot(0, -24, 12, '#57B394') + dot(-8, -17, 7, C.sage) + dot(8, -17, 7, C.sage),
  /* things for music, dance and sport at home */
  drum: () => box(-16, -20, 32, 20, 5, C.coral) + oval(0, -20, 16, 4.5, C.cream) + line('M-16 -14L-8 -5L0 -14L8 -5L16 -14', C.sun, 1.8) + line('M-9 -27L-22 -40M9 -27L22 -40', C.woodD, 3.2) + dot(-9, -27, 3, C.woodD) + dot(9, -27, 3, C.woodD),
  shaker: () => box(-7, -25, 14, 23, 6, '#CDEBF5') + box(-4.5, -31, 9, 7, 2.5, C.violet) + dot(-2.5, -8, 2, C.coral) + dot(2.5, -12, 2, C.sun) + dot(-1.5, -17, 2, C.sage) + dot(3, -6, 2, C.violet),
  scarf: () => `<path d="M-24 -30Q-8 -46 4 -30T26 -26Q12 -8 0 -20T-24 -8Z" fill="${C.lilac}"/>` + line('M-24 -30Q-8 -46 4 -30T26 -26', C.violet, 2.2),
  bubbles: () => [[-13, -18, 7.5], [7, -32, 9.5], [16, -10, 5.5], [-5, -42, 5]].map(([x, y, r]) => dot(x, y, r, '#BFE4F2', ' opacity=".85"') + dot(x - r / 3, y - r / 3, r / 4, C.white)).join(''),
  cushion: () => box(-26, -17, 52, 17, 8.5, C.mint) + box(-19, -13, 38, 3, 1.5, C.sage, ' opacity=".4"'),
  tunnel: () => box(-46, -48, 92, 48, 6, '#D9A46F') + `<path d="M-32 0V-22Q-32 -40 -14 -40H14Q32 -40 32 -22V0Z" fill="#A9744A"/>` + box(-46, -48, 92, 6, 3, '#C98B5E'),
  step: () => box(-24, -13, 48, 13, 3, C.wood) + box(-26, -16, 52, 5, 2.5, C.woodD),
  basket: () => `<path d="M-20 -22H20L15 0H-15Z" fill="#E3B77E"/>` + line('M-17 -15H17M-16 -8H16', C.woodD, 1.6) + box(-22, -25, 44, 5, 2.5, C.woodD),
  chalk: () => line('M-26 -2q8 -10 14 -2q6 8 12 -3q5 -8 12 3', C.coral, 2.6) + line('M-20 -9l6 6M-14 -9l-6 6', C.violet, 2.2) + box(18, -8, 12, 5, 2, C.sun, ' transform="rotate(-24 18 -8)"'),
  music: () => oval(-8, -4, 4.5, 3.4, C.violet) + oval(8, -7, 4.5, 3.4, C.violet) + line('M-4 -4V-24L12 -27V-7', C.violet, 2.4),
  potup: () => box(-15, -16, 30, 16, 4, '#8C847E') + box(-17, -3, 34, 5, 2.5, '#6F6862') + box(-21, -9, 6, 4, 2, '#6F6862') + box(15, -9, 6, 4, 2, '#6F6862'),
  beaker: () => box(-8, -15, 16, 15, 3, C.coral) + box(-9, -16, 18, 4, 2, '#D9614A'),
  swingset: () => line('M-28 0L-19 -62M28 0L19 -62', C.woodD, 4) + box(-24, -66, 48, 6, 3, C.woodD) + line('M-10 -60V-22M10 -60V-22', C.greyD, 2) + box(-13, -24, 26, 5, 2.5, C.coral),
  swing: () => line('M-12 -40V-10M12 -40V-10', C.greyD, 2) + box(-15, -12, 30, 5, 2.5, C.coral) + box(-18, -43, 36, 4, 2, C.woodD),
  bike: () => dot(-11, -7, 7, '#4B4A55') + dot(11, -7, 7, '#4B4A55') + dot(-11, -7, 3, C.white) + dot(11, -7, 3, C.white) + line('M-11 -7L-3 -19H7L11 -7M-3 -19L3 -7M7 -19L5 -25H10', C.coral, 2.6) + box(-8, -23, 9, 3, 1.5, C.ink),
  hand: () => `<path d="M-9 -4V-18Q-9 -21 -6.5 -21Q-4 -21 -4 -18V-27Q-4 -30 -1.5 -30Q1 -30 1 -27V-18V-28Q1 -31 3.5 -31Q6 -31 6 -28V-17V-24Q6 -27 8.5 -27Q11 -27 11 -24V-9Q11 0 1 0Q-6 0 -9 -4Z" fill="${C.skin}"/>`,
  sweat: () => `<g class="pop"><path d="M-8 -20q-4 7 0 10q4 -3 0 -10z" fill="${C.water}"/><path d="M4 -28q-5 9 0 13q5 -4 0 -13z" fill="${C.water}"/><path d="M12 -14q-3 5 0 8q3 -3 0 -8z" fill="${C.water}"/></g>`,
  brr: () => `<g class="pop">${line('M-12 -22q4 -4 8 0q4 4 8 0q4 -4 8 0', '#7FB6D6', 2.6)}${line('M-12 -12q4 -4 8 0q4 4 8 0q4 -4 8 0', '#7FB6D6', 2.6)}</g>`,
  bigbed: () => box(-104, -26, 208, 18, 7, C.white) + box(-108, -12, 216, 12, 4, C.wood) + box(-108, -52, 12, 52, 5, C.woodD) + box(96, -30, 12, 30, 5, C.woodD),
  wall: () => box(-8, -150, 16, 150, 0, '#EAD7C2'),
  zzz: () => `<g class="zzz" font-family="ui-rounded, system-ui, sans-serif" font-weight="800" fill="${C.violet}"><text x="0" y="0" font-size="11">z</text><text x="9" y="-10" font-size="14">z</text><text x="20" y="-23" font-size="18">Z</text></g>`,
  heart: () => `<path class="beat" d="M0 -3C-12 -11 -8 -22 0 -15C8 -22 12 -11 0 -3Z" fill="${C.coral}"/>`,
  bang: () => `<g class="pop">${box(-2.8, -26, 5.6, 17, 2.8, C.coral)}${dot(0, -3, 3.2, C.coral)}</g>`,
  quest: () => `<g class="pop"><path d="M-7 -19Q-7 -28 1 -28Q9 -28 9 -20Q9 -15 1 -12V-9" stroke="${C.violet}" stroke-width="5" stroke-linecap="round" fill="none"/>${dot(1, -2, 3, C.violet)}</g>`,
  note: () => `<g class="pop">${oval(-4, -3, 4.5, 3.4, C.violet)}${box(-.6, -22, 2.4, 19, 1, C.violet)}<path d="M1 -22q9 2 9 9" stroke="${C.violet}" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`,
  star: () => `<path class="pop" d="M0 -22l4 9 10 1 -7.5 6.5 2.5 9.5 -9 -5 -9 5 2.5 -9.5 -7.5 -6.5 10 -1z" fill="${C.sun}"/>`,
  no: () => dot(0, -12, 12, C.white) + `<circle cx="0" cy="-12" r="10" fill="none" stroke="${C.coral}" stroke-width="3.4"/>` + line('M-7 -5L7 -19', C.coral, 3.4),
  ok: () => dot(0, -12, 12, C.sage) + line('M-6 -12l4.5 4.5L7 -17', C.white, 3.4),
};
/* where a thing stands when the scene does not say */
const AT = { door: [286, 164], stairs: [262, 164], sofa: [236, 164], table: [226, 164], shelf: [284, 164], tv: [250, 138], tvstand: [250, 164], dog: [232, 164], rug: [160, 172], lamp: [278, 164], plant: [286, 164], stove: [262, 164], counter: [240, 164], tub: [170, 164], bed: [200, 164], window: [70, 96], mirror: [280, 150], slide: [250, 164], car: [226, 164], pool: [236, 172], fence: [236, 164], zzz: [196, 78], heart: [206, 62], bang: [204, 60], quest: [204, 60], note: [208, 66], star: [206, 64], toilet: [280, 164], potty: [226, 164], box: [236, 164], toybox: [246, 164], pram: [236, 164], sink: [250, 104], cupboard: [262, 164] };

/* ---------- backgrounds ---------- */
const BG = {
  room: (W, H, F) => box(0, 0, W, H, 0, '#FDEBD8') + box(0, F, W, H - F, 0, '#F3D3B4') + box(0, F - 3, W, 4, 0, '#EFC6A2') + g(W - 62, 96, 1, P.window()),
  plain: (W, H, F) => box(0, 0, W, H, 0, '#FDEBD8') + box(0, F, W, H - F, 0, '#F3D3B4') + box(0, F - 3, W, 4, 0, '#EFC6A2'),
  night: (W, H, F) => box(0, 0, W, H, 0, '#DCE0F5') + box(0, F, W, H - F, 0, '#C6CAE8') + box(0, F - 3, W, 4, 0, '#B7BCDF') + g(W - 62, 96, 1, box(-30, -62, 60, 62, 6, C.white) + box(-25, -57, 50, 52, 3, '#5C61A4') + `<path d="M6 -46a10 10 0 1 0 9 15a8 8 0 0 1 -9 -15z" fill="#FBE7A6"/>` + dot(-12, -42, 1.6, C.white) + dot(-16, -22, 1.3, C.white) + dot(14, -16, 1.3, C.white)),
  kitchen: (W, H, F) => box(0, 0, W, H, 0, '#E6F2EC') + Array.from({ length: Math.ceil(W / 40) }, (_, i) => box(i * 40 + 39, 0, 1.5, F, 0, '#D5E7DF')).join('') + [40, 80].map(y => box(0, y, W, 1.5, 0, '#D5E7DF')).join('') + box(0, F, W, H - F, 0, '#F0DDBF') + box(0, F - 3, W, 4, 0, '#E6CFA9'),
  bath: (W, H, F) => box(0, 0, W, H, 0, '#E1F1F7') + Array.from({ length: Math.ceil(W / 32) }, (_, i) => box(i * 32 + 31, 0, 1.5, F, 0, '#CDE5EE')).join('') + [32, 64, 96].map(y => box(0, y, W, 1.5, 0, '#CDE5EE')).join('') + box(0, F, W, H - F, 0, '#CFE3EA') + box(0, F - 3, W, 4, 0, '#BCD6DF'),
  out: (W, H, F) => box(0, 0, W, H, 0, C.sky) + dot(W - 46, 40, 20, '#FBD66B') + oval(70, 44, 26, 10, C.white) + oval(92, 38, 18, 9, C.white) + oval(W * .62, 62, 20, 7, C.white, ' opacity=".8"') + `<path d="M0 ${F - 14}Q${W * .3} ${F - 34} ${W * .6} ${F - 16}T${W} ${F - 20}V${H}H0Z" fill="#CBE7B4"/>` + box(0, F, W, H - F, 0, '#B5DB9A'),
  clinic: (W, H, F) => box(0, 0, W, H, 0, '#EAF4F1') + box(0, F, W, H - F, 0, '#D6E6E1') + box(0, F - 3, W, 4, 0, '#C5DAD4') + box(W - 46, 18, 16, F - 18, 3, C.white) + Array.from({ length: 12 }, (_, i) => box(W - 46, F - 8 - i * 11, i % 2 ? 6 : 10, 1.8, 0, C.coral)).join('') + box(84, 20, 40, 40, 8, C.white) + box(99.5, 27, 9, 26, 2, C.coral) + box(91, 35.5, 26, 9, 2, C.coral),
};
function clockAt(time) { const [h, m] = time.split(':').map(Number), a = (h % 12 + m / 60) * 30 - 90, b = m * 6 - 90, r = d => d * Math.PI / 180;
  return dot(0, 0, 15, C.white) + `<circle cx="0" cy="0" r="13" fill="none" stroke="${C.coral}" stroke-width="2.6"/>` + line(`M0 0L${n(6.5 * Math.cos(r(a)))} ${n(6.5 * Math.sin(r(a)))}`, C.ink, 2.4) + line(`M0 0L${n(10 * Math.cos(r(b)))} ${n(10 * Math.sin(r(b)))}`, C.ink, 1.6) + dot(0, 0, 1.8, C.ink); }
function bubble(text, x, y, tail = -1) { const w = Math.max(34, [...text].reduce((a, ch) => a + (/[\u2e80-\uffff]/.test(ch) ? 14 : 7.6), 0) + 20);
  return `<g class="say" transform="translate(${n(x)} ${n(y)})">${box(-w / 2, -30, w, 26, 13, C.white)}<path d="M${tail * 6 - 5} -6L${tail * 12} 5L${tail * 6 + 6} -6Z" fill="${C.white}"/><text x="0" y="-12" text-anchor="middle" font-family="ui-rounded, 'SF Pro Rounded', 'PingFang SC', system-ui, sans-serif" font-size="13" font-weight="700" fill="${C.ink}">${String(text).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}</text></g>`; }

/* ---------- one item of a scene ---------- */
function item(it, lang, W, F) {
  if (Array.isArray(it)) { if (it[0] === 'say') return bubble(it[1][lang], it[2] == null ? 206 : it[2], it[3] == null ? 58 : it[3], it[4] == null ? -1 : it[4]); if (it[0] === 'clock') return g(it[1], it[2], it[3] || 1, clockAt(it[4])); it = `${it[0]}@${it.slice(1).join(',')}`; }
  const [name, at] = it.split('@'), a = at ? at.split(',').map(Number) : [], parts = name.split(':'), k = parts[0], flip = a[3] === 1 || parts.includes('flip'), s = a[2] || 1, pos = (dx, dy) => [a[0] == null ? dx : a[0], a[1] == null ? dy : a[1]];
  const suit = { yellow: C.sun, green: C.sage, violet: C.violet, coral: C.coral }[parts[3]] || C.sun;
  if (k === 'baby') { const [x, y] = pos(140, F); return g(x, y, s, baby(parts[1] || 'sit', parts[2] || 'smile', suit), flip); }
  if (k === 'gran') { const [x, y] = pos(64, F); return g(x, y, s, adult(parts[1] || 'stand', parts[2] || 'smile', parts[3] === 'green' ? C.sage : '#B4688A', '#B9B2AC'), flip); }
  if (k === 'inwalker') { const [x, y] = pos(150, F); return g(x, y, s, g(0, -3, .9, baby('stand-up', parts[1] || 'smile', suit)) + P.walker(), flip); }
  if (k === 'adult') { const [x, y] = pos(64, F); return g(x, y, s, adult(parts[1] || 'stand', parts[2] || 'smile', parts[3] === 'violet' ? C.violet : parts[3] === 'coral' ? C.coral : C.sage), flip); }
  /* she is held: in a grown-up's arms (carry), or on a knee (lap). carry:face:herface:gran */
  if (k === 'carry' || k === 'lap') { const [x, y] = pos(110, F), old = parts[3] === 'gran', top = old ? '#B4688A' : parts[3] === 'violet' ? C.violet : C.sage, grown = adult(k === 'lap' ? 'sit' : 'stand', parts[1] || 'smile', top, old ? '#B9B2AC' : C.hair), she = parts[2] || 'smile';
    return g(x, y, s, k === 'lap' ? grown + g(26, -25, .7, baby('sit-up', she, suit)) + limb(14, -66, 30, -52, 10, top) + hand(32, -51) : grown + g(24, -54, .66, baby('sit', she, suit)) + limb(12, -88, 40, -62, 10, top) + hand(42, -61), flip); }
  /* she is in something: the back of it, her, then the front of it */
  if (k === 'incot') { const [x, y] = pos(150, F), p = parts[1] || 'stand'; return g(x, y, s, P.cotback() + g(p === 'lie' ? -4 : 0, -18, .92, baby(p === 'stand' ? 'stand-hold' : p, parts[2] || 'smile', suit)) + P.cotfront()); }
  if (k === 'inchair') { const [x, y] = pos(150, F); return g(x, y, s, P.chairback() + g(0, -50, .86, baby('sit-' + (parts[2] || ''), parts[1] || 'smile', suit)) + P.tray()); }
  if (k === 'intub') { const [x, y] = pos(170, F); return g(x, y, s, P.tub() + g(0, -14, .86, baby('sit-' + (parts[2] || ''), parts[1] || 'smile', C.skin)) + P.tubfront() + box(-50, -30, 100, 10, 5, C.water, ' opacity=".9"') + dot(-26, -32, 5, C.white) + dot(24, -33, 4.5, C.white) + dot(34, -29, 3, C.white)); }
  if (k === 'inseat') { const [x, y] = pos(170, F); return g(x, y, s, P.seat() + g(-4, -12, .74, baby('sit', parts[1] || 'smile', suit)) + g(-4, -12, 1, P.harness()), flip); }
  if (k === 'inpram') { const [x, y] = pos(236, F); return g(x, y, s, g(-2, -22, .62, baby('sit', parts[1] || 'smile', suit)) + P.pram(), flip); }
  if (!P[k]) return '';
  const d = AT[k] || [200, F], [x, y] = pos(d[0], d[1] === 164 ? F : d[1]); return g(x, y, s, P[k](), flip);
}
/* scene(spec, lang, { w, h, time }) gives the whole picture as SVG text */
function scene(spec, lang = 0, o = {}) { const W = o.w || 320, H = o.h || 200, F = H - 36, bg = BG[spec[0]] || BG.room, indoors = spec[0] !== 'out';
  return `<svg class="pic${o.cls ? ' ' + o.cls : ''}" viewBox="0 0 ${W} ${H}" role="img" aria-hidden="true">${bg(W, H, F)}${o.time && indoors ? g(40, 40, 1, clockAt(o.time)) : ''}${spec.slice(1).map(it => item(it, lang, W, F)).join('')}</svg>`; }
/* a single thing on its own, for chips and cards */
const thing = (name, size = 44) => `<svg class="thing" viewBox="-30 -66 60 70" width="${size}" height="${size}" aria-hidden="true">${P[name] ? P[name]() : ''}</svg>`;
/* icon(name, size): a thing cut close to its edges, for the figures on guide cards. Big things say their own edges here. */
const EDGE = { potup: [-22, -18, 44, 20], beaker: [-10, -17, 20, 18], swingset: [-31, -68, 62, 70], scarf: [-27, -48, 56, 44], drum: [-24, -42, 48, 44], tunnel: [-48, -50, 96, 52], bubbles: [-22, -48, 46, 46], cushion: [-28, -20, 56, 22], basket: [-24, -28, 48, 30], step: [-28, -18, 56, 20], chalk: [-28, -14, 60, 16], shaker: [-12, -34, 24, 36], tv: [-36, -58, 72, 60], bed: [-62, -44, 124, 46], sofa: [-64, -62, 128, 64], car: [-72, -82, 144, 84], tub: [-60, -62, 120, 64], stairs: [-52, -112, 104, 114], door: [-26, -130, 52, 132], toilet: [-20, -54, 40, 56], stove: [-42, -68, 84, 70], window: [-32, -64, 64, 66], windowopen: [-32, -66, 64, 68], slide: [-42, -68, 86, 70], pram: [-30, -58, 72, 60], seat: [-36, -78, 68, 80], dog: [-24, -40, 56, 42], bear: [-15, -37, 30, 39], shelf: [-26, -114, 52, 116], gate: [-34, -58, 68, 60], table: [-38, -32, 76, 34], counter: [-76, -72, 152, 74], cupboard: [-32, -54, 64, 56], cupdoor: [-32, -54, 64, 56], mirror: [-20, -68, 40, 70], pool: [-64, -20, 128, 32], fence: [-54, -46, 108, 48], lamp: [-28, -58, 56, 60], box: [-32, -42, 64, 44], toybox: [-26, -38, 52, 40], drip: [-14, -46, 28, 48], cotback: [-52, -72, 104, 74], cotfront: [-52, -70, 104, 72], bigbed: [-110, -54, 220, 56], thermo: [-12, -36, 24, 38], tablet: [-22, -30, 44, 32], book: [-22, -27, 44, 29], rug: [-72, -10, 144, 20], walker: [-27, -45, 54, 47], bucket: [-18, -36, 36, 38], kettle: [-17, -30, 36, 32], plant: [-18, -52, 36, 54], sink: [-32, -30, 64, 32], loop: [-4, -2, 16, 58], cord: [-4, -2, 16, 46], tvstand: [-42, -28, 84, 30], blind: [-34, -72, 68, 30], strap: [-2, -17, 24, 19] };
const icon = (name, size = 40) => { const e = EDGE[name] || [-20, -34, 40, 36]; return `<svg class="icon" viewBox="${e.join(' ')}" width="${size}" height="${size}" aria-hidden="true">${P[name] ? P[name]() : ''}</svg>`; };
const PIC = { C, P, BG, scene, item, baby, adult, thing, icon, names: () => Object.keys(P), faces: ['smile', 'yum', 'cry', 'sleep', 'o', 'hmm', 'flat', 'hot'], actors: ['baby', 'adult', 'gran', 'incot', 'inchair', 'intub', 'inseat', 'inpram', 'inwalker', 'carry', 'lap'], grounds: () => Object.keys(BG) };
root.PIC = PIC; if (typeof module !== 'undefined') module.exports = PIC;
})(typeof globalThis !== 'undefined' ? globalThis : this);
