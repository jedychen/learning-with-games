/* Make Your Mark: the measuring half. Random numbers, colour maths, the standards every judgement rests on,
   letter shapes for spacing, and ranks. No DOM, so it runs in node. */
(function (root) {
'use strict';
const C = {};

/* ---------- the standards: every pass or fail in the game is one of these numbers ---------- */
C.STD = {
  px: 16,        // the smallest place a mark must live: a browser tab icon, 16 px
  minPx: 1,      // at that size no stroke and no gap may be thinner than this
  shapes: 7,     // a mark has at most this many separate shapes
  cols: 3,       // and at most this many colours
  con: 3,        // contrast of a mark against its ground (WCAG 1.4.11, graphics)
  text: 4.5,     // contrast of small text against its ground (WCAG 1.4.3)
  clear: 1,      // clear space on every side, in x (x = half the height of the symbol)
  hue: 30,       // a brand colour stands at least this many degrees from the nearest rival
  kern: .10,     // spaces between letters: each within this share of their mean
  over: [1.07, 1.16], // a circle looks as large as a square when it is this much wider (equal area is 1.128)
  centre: [.11, .22], // a triangle sits centred in a circle when moved toward its point by this share of its width (the centroid is 1/6 = .167)
  step: 15,      // construction angles come in steps of this many degrees
  sim: 2,        // two marks for the same kind of goods clash when at least this many of three match: picture, shape, sound
  rec: [20, 60], // recognition: under 20% nothing to lose, over 60% too much to throw away
  fam: { full: 160, lock: 64, icon: 16 }, // the narrowest space, in px, each version of a logo may be used in: full (with its line of words), the lockup, the symbol alone
  long: 16,      // a name with more letters than this is a long name
  voice: 12,     // a line in the brand's voice has at most this many words
  voiceZh: 20,   // the same line written in Chinese: at most 20 characters
  pos: 25,       // on a positioning map 100 wide, a brand stands at least this far from the nearest rival
  share: [60, 30, 10], // how much of a layout the main, second and accent colour take, each within 5
  stretch: 0     // a logo is never stretched: width and height scale by the same amount
};

/* ---------- random numbers that repeat for a seed ---------- */
C.rng = seed => { let a = (seed * 2654435761) >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
C.pick = (r, a) => a[Math.floor(r() * a.length)];
C.int = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
C.shuffle = (r, a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
C.sample = (r, a, n) => C.shuffle(r, a).slice(0, n);

/* ---------- colour ---------- */
C.rgb = h => { const s = h.replace('#', ''), f = s.length === 3 ? s.replace(/./g, c => c + c) : s; return [0, 2, 4].map(i => parseInt(f.slice(i, i + 2), 16)); };
C.hex = ([r, g, b]) => '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase();
C.lum = h => { const [r, g, b] = C.rgb(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
C.ratio = (a, b) => { const x = C.lum(a), y = C.lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
C.toHsl = h => { const [r, g, b] = C.rgb(h).map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1)); let hh = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hh = (hh * 60 + 360) % 360; return [hh, s, l]; };
C.hsl = (h, s, l) => { const a = s * Math.min(l, 1 - l), f = n => { const k = (n + h / 30) % 12; return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))); }; return C.hex([f(0), f(8), f(4)]); };
C.hueGap = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
C.mix = (a, b, t) => { const x = C.rgb(a), y = C.rgb(b); return C.hex(x.map((v, i) => v + (y[i] - v) * t)); };
C.neutral = h => C.toHsl(h)[1] < .12 || C.toHsl(h)[2] < .08 || C.toHsl(h)[2] > .94;
/* the ink that reads on a ground: black or white, whichever has the higher contrast */
C.on = bg => (C.ratio('#FFFFFF', bg) >= C.ratio('#16181D', bg) ? '#FFFFFF' : '#16181D');

/* ---------- letters for spacing: plain capitals drawn as polygons, cap height 100, so their sides can be measured ---------- */
const ell = (cx, cy, rx, ry, n = 28) => Array.from({ length: n }, (_, i) => [cx + rx * Math.cos(i / n * 2 * Math.PI), cy + ry * Math.sin(i / n * 2 * Math.PI)]);
C.GLY = {
  A: { w: 92, p: [[[0, 100], [36, 0], [56, 0], [92, 100], [71, 100], [64, 78], [28, 78], [21, 100]]], h: [[[46, 24], [58, 60], [34, 60]]] },
  V: { w: 92, p: [[[0, 0], [21, 0], [46, 74], [71, 0], [92, 0], [56, 100], [36, 100]]] },
  T: { w: 80, p: [[[0, 0], [80, 0], [80, 19], [50, 19], [50, 100], [30, 100], [30, 19], [0, 19]]] },
  L: { w: 62, p: [[[0, 0], [20, 0], [20, 81], [62, 81], [62, 100], [0, 100]]] },
  O: { w: 100, p: [ell(50, 50, 50, 52)], h: [ell(50, 50, 30, 33)] },
  I: { w: 20, p: [[[0, 0], [20, 0], [20, 100], [0, 100]]] },
  E: { w: 66, p: [[[0, 0], [66, 0], [66, 19], [20, 19], [20, 41], [58, 41], [58, 59], [20, 59], [20, 81], [66, 81], [66, 100], [0, 100]]] },
  N: { w: 84, p: [[[0, 100], [0, 0], [20, 0], [64, 66], [64, 0], [84, 0], [84, 100], [64, 100], [20, 34], [20, 100]]] },
  W: { w: 126, p: [[[0, 0], [20, 0], [37, 68], [54, 0], [72, 0], [89, 68], [106, 0], [126, 0], [100, 100], [80, 100], [63, 36], [46, 100], [26, 100]]] },
  Y: { w: 88, p: [[[0, 0], [22, 0], [44, 42], [66, 0], [88, 0], [54, 58], [54, 100], [34, 100], [34, 58]]] },
  H: { w: 80, p: [[[0, 0], [20, 0], [20, 40], [60, 40], [60, 0], [80, 0], [80, 100], [60, 100], [60, 60], [20, 60], [20, 100], [0, 100]]] },
  M: { w: 108, p: [[[0, 100], [0, 0], [24, 0], [54, 62], [84, 0], [108, 0], [108, 100], [88, 100], [88, 36], [62, 88], [46, 88], [20, 36], [20, 100]]] }
};
const pts = p => p.map(([x, y], i) => (i ? 'L' : 'M') + (+x.toFixed(1)) + ' ' + (+y.toFixed(1))).join('') + 'Z';
/* the round letter is measured as a polygon but drawn as true ellipses */
const oval = (rx, ry) => `M${50 - rx} 50A${rx} ${ry} 0 1 1 ${50 + rx} 50A${rx} ${ry} 0 1 1 ${50 - rx} 50Z`;
C.glyphPath = ch => { const g = C.GLY[ch]; if (ch === 'O') return oval(50, 52) + oval(30, 33); return g.p.map(pts).join('') + (g.h || []).map(pts).join(''); };
/* where a letter's outline starts and ends on each row: [left, right] for rows y = 1, 3, ... 99 */
const ROWS = Array.from({ length: 50 }, (_, i) => i * 2 + 1);
const edges = ch => { if (edges[ch]) return edges[ch]; const g = C.GLY[ch]; return (edges[ch] = ROWS.map(y => { let lo = Infinity, hi = -Infinity;
  for (const p of g.p) for (let i = 0; i < p.length; i++) { const [x1, y1] = p[i], [x2, y2] = p[(i + 1) % p.length]; if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) { const x = x1 + (y - y1) / (y2 - y1) * (x2 - x1); lo = Math.min(lo, x); hi = Math.max(hi, x); } }
  return lo === Infinity ? null : [lo, hi]; })); };
/* The white between two letters set `gap` apart: gap times height, plus what each letter leaves open on that side.
   Space deeper than 34 into a letter is not counted: the eye does not read it as part of the gap. Unit: square units of a 100 high letter. */
C.DEPTH = 34;
C.between = (a, b, gap) => { const A = edges(a), B = edges(b), wa = C.GLY[a].w; let s = 0;
  for (let i = 0; i < ROWS.length; i++) { const ra = A[i] ? Math.min(C.DEPTH, wa - A[i][1]) : C.DEPTH, lb = B[i] ? Math.min(C.DEPTH, B[i][0]) : C.DEPTH; s += (gap + ra + lb) * 2; } return s; };
/* gaps that make every space equal to `area` */
C.kernFor = (word, area) => word.slice(0, -1).split('').map((ch, i) => (area - C.between(ch, word[i + 1], 0)) / 100);
C.spaces = (word, gaps) => gaps.map((g, i) => C.between(word[i], word[i + 1], g));
/* how far the worst space is from the mean, as a share */
C.kernOff = (word, gaps) => { const a = C.spaces(word, gaps), m = a.reduce((x, y) => x + y, 0) / a.length; return Math.max(...a.map(v => Math.abs(v - m) / m)); };

/* ---------- names said aloud: two names clash when they sound the same ---------- */
C.sound = s => s.toLowerCase().replace(/[^a-z]/g, '').replace(/ph/g, 'f').replace(/ck/g, 'k').replace(/c(?=[eiy])/g, 's').replace(/c/g, 'k').replace(/q/g, 'k').replace(/x/g, 'ks').replace(/z/g, 's').replace(/y/g, 'i').replace(/oo|ou/g, 'u').replace(/ee|ea|ie/g, 'i').replace(/(.)\1+/g, '$1').replace(/e$/, '');
C.soundsLike = (a, b) => C.sound(a) === C.sound(b);

/* ---------- ranks ---------- */
C.RANKS = [[0, ['Intern', '实习生']], [120, ['Junior designer', '初级设计师']], [320, ['Designer', '设计师']], [640, ['Senior designer', '资深设计师']], [1050, ['Art director', '艺术指导']], [1600, ['Creative director', '创意总监']]];
C.rank = xp => { let i = 0; while (i + 1 < C.RANKS.length && xp >= C.RANKS[i + 1][0]) i++; const lo = C.RANKS[i][0], hi = i + 1 < C.RANKS.length ? C.RANKS[i + 1][0] : lo; return { i, n: C.RANKS[i][1], part: hi > lo ? (xp - lo) / (hi - lo) : 1, next: hi > lo ? hi : null }; };
C.round = (v, d = 2) => +v.toFixed(d);
C.clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

root.MYM = C; if (typeof module !== 'undefined') module.exports = C;
})(typeof globalThis !== 'undefined' ? globalThis : this);
