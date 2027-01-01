/* Show Up: the movements. MOVE(id, {...}) adds one. This file holds how each one moves; the words are in moves-text.js.
   base   what stays the same through the movement (what is pinned where, planted hands and feet)
   poses  the key poses, by name          tl  the loop: [{ to: pose, d: seconds, ph: phase, br: breath }]
   ph     'down' lowering under control, 'up' the effort, 'hold' a still hold, 'rest' the easy part
   br     'in', 'out', 'hold' (a short pause, never a strained held breath) or 'free' (keep breathing)
   mus    { p: [main muscles], s: [helpers] }
   gear   (J, a) => { back, mid, front }: the equipment for this frame, from the joints J and the place in the loop a
   trace  the joint whose path is dotted    ang  the joint angles worth reading     bal  true where balance over the feet matters
   touch  joints that must stay on a surface: [[joint, y]], checked by the tests, so nothing floats or sinks
   view   the part of the stage to show: [x, y, width, height], always 4 to 3
   faults poses that replace the right ones to show a common mistake, and where to look (mark: a joint) */
const MOVES = {}, MOVE = (id, def) => { MOVES[id] = { id, ...def }; };
(() => {
const R = typeof RIG !== 'undefined' ? RIG : require('./rig.js'), P = R.PROP, FL = R.FLOOR, ANK = FL - R.LEN.ankH, BT = FL - 38;
const db = (J, s = '', kind = 'end', ang) => P.db(J['hand' + s], kind, ang == null ? J.p['handA' + s] : ang);
const T = (to, d, ph, br, more) => ({ to, d, ph, br, ...more });
const TALL = [58, 14, 232, 196 * 232 / 232 * .888], LOW = [40, 62, 208, 156], MID = [48, 36, 224, 168];
TALL[3] = 174; TALL[0] = 44; TALL[1] = 32;

/* ================= legs ================= */
MOVE('squat', { group: 'legs', mus: { p: ['quads', 'glutes'], s: ['hams', 'lowback', 'abs'] }, trace: 'hip', ang: ['knee', 'hip'], bal: true, touch: [['toe', FL], ['heel', FL]], view: TALL,
  base: { pin: 'ankle', at: [150, ANK] },
  poses: { top: { uarm: 172, farm: 158 }, bottom: { thigh: 97, shin: 207, pelvis: 40, chest: 35, neck: 18, uarm: 96, farm: 86 } },
  tl: [T('bottom', 2.2, 'down', 'in'), T('bottom', .5, 'hold', 'hold'), T('top', 1.5, 'up', 'out'), T('top', .8, 'rest', 'free')],
  faults: [{ id: 'round', mark: 'mid', poses: { bottom: { thigh: 97, shin: 200, pelvis: 52, chest: 78, neck: 62, uarm: 122, farm: 112 } } },
    { id: 'heels', mark: 'heel', base: { pin: 'toe', at: [150 + R.LEN.toe, FL] }, poses: { bottom: { thigh: 104, shin: 222, foot: 104, pelvis: 30, chest: 26, neck: 14, uarm: 96, farm: 86 } } }] });

MOVE('goblet', { group: 'legs', mus: { p: ['quads', 'glutes'], s: ['hams', 'abs', 'lowback', 'biceps'] }, trace: 'hip', ang: ['knee', 'hip'], bal: true, touch: [['toe', FL], ['heel', FL]], view: TALL,
  gear: J => ({ front: P.db(R.add(J.hand, [1, -3]), 'side', 0, .92) }),
  base: { pin: 'ankle', at: [150, ANK] },
  poses: { top: { uarm: 166, farm: 16, handA: 0 }, bottom: { thigh: 99, shin: 207, pelvis: 31, chest: 26, neck: 14, uarm: 184, farm: 42, handA: 20 } },
  tl: [T('bottom', 2.2, 'down', 'in'), T('bottom', .5, 'hold', 'hold'), T('top', 1.5, 'up', 'out'), T('top', .8, 'rest', 'free')],
  faults: [{ id: 'fold', mark: 'sh', poses: { bottom: { thigh: 100, shin: 200, pelvis: 50, chest: 66, neck: 50, uarm: 196, farm: 70, handA: 50 } } },
    { id: 'shallow', mark: 'knee', poses: { bottom: { thigh: 140, shin: 194, pelvis: 20, chest: 16, neck: 10, uarm: 176, farm: 30, handA: 10 } } }] });

MOVE('lunge', { group: 'legs', mus: { p: ['quads', 'glutes'], s: ['hams', 'calves', 'abs'] }, trace: 'hip', ang: ['knee', 'kneeB'], touch: [['toe', FL], ['heel', FL]], view: TALL,
  base: { pin: 'ankle', at: [164, ANK], uarm: 176, farm: 150, uarmB: 184, farmB: 160 },
  poses: { stand: { thigh: 180, shin: 180, ankB: [158, ANK], footB: 90 }, bottom: { thigh: 96, shin: 186, pelvis: 9, chest: 9, neck: 6, ankB: [78, FL - 18.2], footB: 150 } },
  tl: [T('bottom', 2, 'down', 'in'), T('bottom', .4, 'hold', 'hold'), T('stand', 1.7, 'up', 'out'), T('stand', .7, 'rest', 'free')],
  faults: [{ id: 'lean', mark: 'sh', poses: { bottom: { thigh: 100, shin: 192, pelvis: 34, chest: 44, neck: 36, ankB: [78, FL - 18.2], footB: 150 } } },
    { id: 'short', mark: 'knee', base: { pin: 'toe', at: [164 + R.LEN.toe, FL] }, poses: { bottom: { thigh: 112, shin: 226, foot: 108, pelvis: 4, chest: 4, ankB: [112, FL - 18.2], footB: 150 } } }] });

const SUP = { pin: 'sh', neck: 274, chest: 270, pelvis: 270, pair: true, footB: 90 };
MOVE('bridge', { group: 'legs', mus: { p: ['glutes', 'hams'], s: ['lowback', 'abs'] }, trace: 'hip', ang: ['hip'], touch: [['toe', FL], ['heel', FL]], view: LOW,
  gear: () => ({ back: P.mat(90, 236) }),
  base: { ...SUP, at: [126, 188], ank: [204, ANK], uarm: 98, farm: 93, handA: 90, grip: 'flat' },
  poses: { down: {}, up: { pelvis: 246, chest: 246, uarm: 99, farm: 93 } },
  tl: [T('up', 1.4, 'up', 'out'), T('up', 1.2, 'hold', 'free'), T('down', 2, 'down', 'in'), T('down', .6, 'rest', 'free')],
  faults: [{ id: 'arch', mark: 'mid', poses: { up: { pelvis: 232, chest: 256 } } }, { id: 'low', mark: 'hip', poses: { up: { pelvis: 260, chest: 258 } } }] });

MOVE('hinge', { group: 'legs', mus: { p: ['hams', 'glutes'], s: ['lowback', 'abs'] }, trace: 'hip', ang: ['hip', 'knee'], bal: true, touch: [['toe', FL], ['heel', FL]], view: TALL,
  base: { pin: 'ankle', at: [158, ANK] },
  poses: { top: { thigh: 178, shin: 182, uarm: 152, farm: 6, handA: 330 }, bottom: { thigh: 159, shin: 186, pelvis: 60, chest: 60, neck: 50, uarm: 212, farm: 66, handA: 30 } },
  tl: [T('bottom', 2.2, 'down', 'in'), T('bottom', .5, 'hold', 'hold'), T('top', 1.5, 'up', 'out'), T('top', .8, 'rest', 'free')],
  faults: [{ id: 'round', mark: 'mid', poses: { bottom: { thigh: 170, shin: 184, pelvis: 50, chest: 96, neck: 96, uarm: 246, farm: 100, handA: 60 } } },
    { id: 'squat', mark: 'knee', poses: { bottom: { thigh: 112, shin: 206, pelvis: 34, chest: 34, neck: 22, uarm: 186, farm: 40 } } }] });

MOVE('rdl', { group: 'legs', mus: { p: ['hams', 'glutes'], s: ['lowback', 'lats', 'forearms'] }, trace: 'hand', ang: ['hip', 'knee'], bal: true, touch: [['toe', FL], ['heel', FL]], view: TALL,
  gear: J => ({ front: db(J), mid: db(J, 'B') }),
  base: { pin: 'ankle', at: [158, ANK] },
  poses: { top: { thigh: 178, shin: 182, uarm: 174, farm: 176 }, bottom: { thigh: 157, shin: 186, pelvis: 62, chest: 62, neck: 52, uarm: 192, farm: 186 } },
  tl: [T('bottom', 2.4, 'down', 'in'), T('bottom', .4, 'hold', 'hold'), T('top', 1.5, 'up', 'out'), T('top', .8, 'rest', 'free')],
  faults: [{ id: 'round', mark: 'mid', poses: { bottom: { thigh: 168, shin: 184, pelvis: 54, chest: 98, neck: 100, uarm: 184, farm: 180 } } },
    { id: 'away', mark: 'hand', poses: { bottom: { thigh: 162, shin: 184, pelvis: 62, chest: 62, neck: 52, uarm: 166, farm: 170 } } }] });

MOVE('legpress', { group: 'legs', mus: { p: ['quads', 'glutes'], s: ['hams', 'calves'] }, trace: 'ank', ang: ['knee'], touch: [], view: MID,
  gear: J => { const a = J.ank, c = R.add(R.add(a, R.dir(100), 9), R.dir(10), 5); return { back: P.line([[92, FL], [92, 186], [214, 186], [214, FL]]) + P.box(96, 34, 22, 186) + P.pad(89, 141, 10, 64, -32) + P.line([[c[0] + 4, c[1] + 6], [c[0] + 4, 183]]) + P.wheel([c[0] + 4, 183], 3.4), front: P.pad(c[0], c[1], 7, 42, 10) }; },
  base: { pin: 'hip', at: [112, 168], pelvis: -32, chest: -32, neck: -30, foot: 10, pair: true, hand: [117, 172] },
  poses: { out: { ank: [179, 147] }, in: { ank: [156, 150] } },
  tl: [T('in', 2.2, 'down', 'in'), T('in', .4, 'hold', 'hold'), T('out', 1.5, 'up', 'out'), T('out', .7, 'rest', 'free')],
  faults: [{ id: 'lock', mark: 'knee', poses: { out: { ank: [184.6, 146] } } }, { id: 'deep', mark: 'hip', base: { pelvis: -8 }, poses: { in: { ank: [146, 152] } } }] });

/* ================= push =================
   In a push-up the hands lie under the chest, not ahead of the shoulders: at the top the shoulders are a little in front of the wrists,
   and as the body comes down and forward the elbows go back and stay above the wrists. Hands set further forward leave the elbow no
   room at the bottom but the floor. */
const PU = { pin: 'toe', at: [62, FL], foot: 168, grip: 'flat', handA: 90 };
MOVE('pushup', { group: 'push', mus: { p: ['chest', 'triceps', 'delts'], s: ['abs', 'quads'] }, trace: 'sh', ang: ['elbow'], touch: [['toe', FL], ['wri', FL - 4]], view: LOW,
  gear: () => ({ back: P.mat(46, 220) }),
  base: { ...PU, hand: [166, FL - 4] },
  poses: { top: { thigh: 253.2, shin: 253.2, pelvis: 73.2, chest: 73.2, neck: 63.5 }, bottom: { thigh: 266, shin: 266, pelvis: 86, chest: 86, neck: 75 } },
  tl: [T('bottom', 2, 'down', 'in'), T('bottom', .4, 'hold', 'hold'), T('top', 1.3, 'up', 'out'), T('top', .7, 'rest', 'free')],
  faults: [{ id: 'sag', mark: 'hip', poses: { top: { thigh: 258, shin: 258, pelvis: 86, chest: 62, neck: 44 }, bottom: { thigh: 272, shin: 272, pelvis: 100, chest: 58, neck: 40 } } },
    { id: 'pike', mark: 'hip', poses: { top: { thigh: 242, shin: 242, pelvis: 62, chest: 114, neck: 122 }, bottom: { thigh: 250, shin: 250, pelvis: 62, chest: 98, neck: 104 } } }] });

MOVE('kneepush', { group: 'push', mus: { p: ['chest', 'triceps', 'delts'], s: ['abs'] }, trace: 'sh', ang: ['elbow'], touch: [['knee', FL - 5.5], ['wri', FL - 4]], view: LOW,
  gear: () => ({ back: P.mat(60, 222) }),
  base: { pin: 'knee', at: [104, FL - 5.5], shin: 284, foot: 250, grip: 'flat', handA: 90, hand: [157, FL - 4] },
  poses: { top: { thigh: 235, pelvis: 55, chest: 55, neck: 48 }, bottom: { thigh: 256, pelvis: 76, chest: 76, neck: 66 } },
  tl: [T('bottom', 2, 'down', 'in'), T('bottom', .4, 'hold', 'hold'), T('top', 1.3, 'up', 'out'), T('top', .7, 'rest', 'free')],
  faults: [{ id: 'hips', mark: 'hip', poses: { top: { thigh: 216, pelvis: 64, chest: 76, neck: 72 }, bottom: { thigh: 219, pelvis: 69, chest: 89, neck: 84 } } },
    { id: 'sag', mark: 'mid', poses: { top: { thigh: 246, pelvis: 72, chest: 42, neck: 28 }, bottom: { thigh: 263, pelvis: 91, chest: 67, neck: 48 } } }] });

MOVE('inclinepush', { group: 'push', mus: { p: ['chest', 'triceps', 'delts'], s: ['abs'] }, trace: 'sh', ang: ['elbow'], touch: [['toe', FL], ['wri', BT - 4]], view: MID,
  gear: () => ({ back: P.bench(142, 76, 38) }),
  base: { pin: 'toe', at: [66, FL], foot: 160, grip: 'flat', handA: 90, hand: [150, BT - 4] },
  poses: { top: { thigh: 232, shin: 232, pelvis: 52, chest: 52, neck: 44 }, bottom: { thigh: 248, shin: 248, pelvis: 68, chest: 68, neck: 58 } },
  tl: [T('bottom', 2, 'down', 'in'), T('bottom', .4, 'hold', 'hold'), T('top', 1.3, 'up', 'out'), T('top', .7, 'rest', 'free')],
  faults: [{ id: 'sag', mark: 'hip', poses: { top: { thigh: 240, shin: 240, pelvis: 68, chest: 44, neck: 28 }, bottom: { thigh: 254, shin: 254, pelvis: 82, chest: 60, neck: 42 } } },
    { id: 'pike', mark: 'hip', poses: { top: { thigh: 222, shin: 222, pelvis: 36, chest: 84, neck: 90 }, bottom: { thigh: 234, shin: 234, pelvis: 48, chest: 80, neck: 86 } } }] });

MOVE('floorpress', { group: 'push', mus: { p: ['chest', 'triceps'], s: ['delts'] }, trace: 'hand', ang: ['elbow'], touch: [['toe', FL], ['heel', FL]], view: LOW,
  gear: J => ({ back: P.mat(82, 236), front: db(J), mid: db(J, 'B') }),
  base: { ...SUP, at: [122, 188], ank: [204, ANK] },
  poses: { up: { uarm: 2, farm: 0 }, down: { uarm: 100, farm: 0 } },
  tl: [T('down', 2.2, 'down', 'in'), T('down', .5, 'hold', 'hold'), T('up', 1.4, 'up', 'out'), T('up', .7, 'rest', 'free')],
  faults: [{ id: 'wrist', mark: 'wri', poses: { down: { uarm: 100, farm: 0, handA: 300 }, up: { uarm: 2, farm: 0, handA: 310 } } },
    { id: 'drift', mark: 'hand', poses: { up: { uarm: -28, farm: -30 }, down: { uarm: 100, farm: -24 } } }] });

MOVE('dbbench', { group: 'push', mus: { p: ['chest', 'triceps'], s: ['delts'] }, trace: 'hand', ang: ['elbow'], touch: [['toe', FL], ['heel', FL]], view: MID,
  gear: J => ({ back: P.bench(88, 96, 38), front: db(J), mid: db(J, 'B') }),
  base: { ...SUP, at: [120, BT - 12], ank: [204, ANK] },
  poses: { up: { uarm: 2, farm: 0 }, down: { uarm: 116, farm: 0 } },
  tl: [T('down', 2.2, 'down', 'in'), T('down', .4, 'hold', 'hold'), T('up', 1.4, 'up', 'out'), T('up', .7, 'rest', 'free')],
  faults: [{ id: 'arch', mark: 'mid', base: { pelvis: 250, chest: 284 } }, { id: 'drift', mark: 'hand', poses: { up: { uarm: -30, farm: -32 }, down: { uarm: 116, farm: -22 } } }] });

/* the dumbbells come down to about ear height, beside the head: elbows out to the sides and a little forward, forearms upright */
MOVE('ohp', { group: 'push', mus: { p: ['delts', 'triceps'], s: ['upback', 'abs'] }, trace: 'hand', bal: true, touch: [['toe', FL], ['heel', FL]], view: TALL,
  gear: J => ({ front: db(J), mid: db(J, 'B') }),
  base: { pin: 'ankle', at: [160, ANK], thigh: 179, shin: 181, pelvis: 0, chest: -2, neck: 4, fore: 0 },
  poses: { low: { hand: [168, 66], handA: 0 }, high: { hand: [161.5, 31], handA: 0 } },
  tl: [T('high', 1.4, 'up', 'out'), T('high', .5, 'hold', 'hold'), T('low', 2.2, 'down', 'in'), T('low', .7, 'rest', 'free')],
  faults: [{ id: 'arch', mark: 'mid', base: { pelvis: -7, chest: -24, neck: -8 }, poses: { low: { hand: [158, 70], handA: 0 }, high: { hand: [158, 38], handA: 350 } } },
    { id: 'front', mark: 'hand', poses: { high: { hand: [184, 40], handA: 20 } } }] });

/* a press arm hinged low in front of the seat, one lever each side of the body, with handles that lie across the hands at chest height:
   the hands start beside the chest with the elbows out and back, and go straight forward */
const CPIV = [148.8, 188], CARC = { hand: [0, -2.2] };      // the hinge, and how far the handle's arc rises between its two ends
MOVE('chestpress', { group: 'push', mus: { p: ['chest', 'triceps'], s: ['delts'] }, trace: 'hand', touch: [['toe', FL], ['heel', FL]], view: MID,
  gear: J => { const h = J.hand, lift = (h[0] - 132.5) * .5; return { back: P.stack(62, 196, lift) + P.line([[96, FL], [96, 86]]) + P.line([[96, FL - 2], [CPIV[0], FL - 2]]) + P.box(104, 42, 34) + P.pad(106, 130, 9, 64, -4),
    front: P.line([CPIV, [h[0], h[1]]]) + P.wheel(CPIV) + P.db(h, 'end', 0, .5) }; },
  base: { pin: 'ankle', at: [160, ANK], thigh: 90, shin: 180, pelvis: -4, chest: -4, neck: 0, fore: 90 },
  poses: { back: { hand: [128.4, 128] }, out: { hand: [161, 128] } },
  tl: [T('out', 1.4, 'up', 'out', { arc: CARC }), T('out', .4, 'hold', 'hold'), T('back', 2.2, 'down', 'in', { arc: CARC }), T('back', .6, 'rest', 'free')],
  faults: [{ id: 'lift', mark: 'sh', base: { pelvis: 4, chest: 14, neck: 16 } }, { id: 'lock', mark: 'elb', poses: { out: { hand: [166, 126] } } }] });

/* ================= pull ================= */
MOVE('row', { group: 'pull', mus: { p: ['lats', 'upback'], s: ['biceps', 'lowback', 'hams', 'forearms'] }, trace: 'hand', ang: ['elbow', 'hip'], bal: true, touch: [['toe', FL], ['heel', FL]], view: TALL,
  gear: J => ({ front: db(J, '', 'side', 84), mid: db(J, 'B', 'side', 84) }),
  base: { pin: 'ankle', at: [150, ANK], thigh: 158, shin: 187, pelvis: 58, chest: 58, neck: 48 },
  poses: { hang: { uarm: 182, farm: 180 }, top: { uarm: 256, farm: 172 } },
  tl: [T('top', 1.3, 'up', 'out'), T('top', .6, 'hold', 'hold'), T('hang', 2.2, 'down', 'in'), T('hang', .6, 'rest', 'free')],
  faults: [{ id: 'round', mark: 'mid', base: { pelvis: 48, chest: 90, neck: 92 } }, { id: 'jerk', mark: 'sh', poses: { top: { pelvis: 34, chest: 30, neck: 22, uarm: 250, farm: 160 } } }] });

MOVE('onearmrow', { group: 'pull', mus: { p: ['lats', 'upback'], s: ['biceps', 'forearms', 'abs'] }, trace: 'hand', ang: ['elbow'], touch: [['toe', FL], ['heel', FL], ['wriB', BT - 4]], view: MID,
  gear: J => ({ back: P.bench(118, 96, 38), front: db(J, '', 'side', 86) }),
  base: { pin: 'ankle', at: [116, ANK], thigh: 166, shin: 186, pelvis: 84, chest: 78, neck: 70, handB: [157, BT - 4], gripB: 'flat', handAB: 90, ankB: [91, BT - 5], footB: 262 },
  poses: { hang: { uarm: 181, farm: 180 }, top: { uarm: 258, farm: 170 } },
  tl: [T('top', 1.3, 'up', 'out'), T('top', .6, 'hold', 'hold'), T('hang', 2.2, 'down', 'in'), T('hang', .6, 'rest', 'free')],
  faults: [{ id: 'twist', mark: 'sh', poses: { top: { chest: 62, neck: 50, uarm: 262, farm: 150 } } }, { id: 'round', mark: 'mid', base: { pelvis: 76, chest: 102, neck: 106 } }] });

const band = (J, a) => P.band(a, J.hand);
MOVE('bandrow', { group: 'pull', mus: { p: ['lats', 'upback'], s: ['biceps', 'forearms', 'lowback'] }, trace: 'hand', ang: ['elbow'], touch: [], view: LOW,
  gear: J => { const s = R.add(J.ank, R.dir(J.p.foot + 90), 6); return { back: P.mat(90, 214), front: band(J, s), mid: P.band(s, J.handB) }; },
  base: { pin: 'hip', at: [122, FL - 10], pelvis: -2, chest: -2, neck: 2, ank: [191, FL - 7.4], pair: true, foot: 8, footB: 8 },
  poses: { reach: { hand: [164, 164] }, pull: { hand: [128, 170] } },
  tl: [T('pull', 1.3, 'up', 'out'), T('pull', .6, 'hold', 'hold'), T('reach', 2.2, 'down', 'in'), T('reach', .6, 'rest', 'free')],
  faults: [{ id: 'lean', mark: 'mid', poses: { pull: { pelvis: -26, chest: -30, neck: -24, hand: [112, 170] } } }, { id: 'slump', mark: 'mid', base: { pelvis: -14, chest: 30, neck: 40 }, poses: { reach: { hand: [168, 168] }, pull: { hand: [134, 172] } } }] });

MOVE('cablerow', { group: 'pull', mus: { p: ['lats', 'upback'], s: ['biceps', 'forearms', 'lowback'] }, trace: 'hand', ang: ['elbow'], touch: [], view: MID,
  gear: J => { const h = J.hand, lift = (158 - h[0]) * .5; return { back: P.box(82, 50, 22) + P.stack(232, 196, lift) + P.line([[220, FL], [220, 168]]) + P.pad(196, 176, 7, 30, 14) + P.line([[196, 190], [196, FL]]) + P.line([h, [220, 168], [243, 110], [243, 122 - lift]], 'rg-thin') + P.wheel([220, 168]) + P.wheel([243, 110], 3.4), front: P.db(h, 'end', 0, .5) }; },
  base: { pin: 'hip', at: [106, 169], neck: 2, ank: [186, 176], pair: true, foot: 14, footB: 14 },
  poses: { reach: { pelvis: 6, chest: 8, hand: [158, 150] }, pull: { pelvis: -3, chest: -3, hand: [114, 151] } },
  tl: [T('pull', 1.3, 'up', 'out'), T('pull', .6, 'hold', 'hold'), T('reach', 2.2, 'down', 'in'), T('reach', .6, 'rest', 'free')],
  faults: [{ id: 'lean', mark: 'mid', poses: { pull: { pelvis: -24, chest: -30, neck: -24, hand: [100, 152] } } }, { id: 'slump', mark: 'mid', poses: { reach: { pelvis: 0, chest: 44, neck: 52, hand: [164, 156] }, pull: { pelvis: -6, chest: 22, neck: 30, hand: [122, 156] } } }] });

MOVE('pullup', { group: 'pull', mus: { p: ['lats', 'biceps'], s: ['upback', 'forearms', 'abs'] }, trace: 'sh', ang: ['elbow'], touch: [], view: [28, 4, 264, 198],
  gear: () => ({ back: P.line([[96, 12], [224, 12]]) + P.line([[160, 12], [160, 27]], 'rg-thin'), front: P.db([160, 27.5], 'end', 0, .55) }),
  base: { pin: 'wri', at: [160, 30.5], handA: 0 },
  poses: { hang: { uarm: 2, farm: 0, thigh: 176, shin: 252, foot: 200, pelvis: 0, chest: 0, neck: 0 }, top: { uarm: 152, farm: 4, thigh: 172, shin: 250, foot: 200, pelvis: -4, chest: -10, neck: -4 } },
  tl: [T('top', 1.4, 'up', 'out'), T('top', .5, 'hold', 'hold'), T('hang', 2.4, 'down', 'in'), T('hang', .7, 'rest', 'free')],
  faults: [{ id: 'kip', mark: 'knee', poses: { hang: { thigh: 200, shin: 250, pelvis: -10, chest: -14 }, top: { uarm: 120, farm: 2, thigh: 128, shin: 196, pelvis: 6, chest: -6 } } }, { id: 'half', mark: 'elb', poses: { hang: { uarm: 62, farm: 2 } } }] });

MOVE('superman', { group: 'pull', mus: { p: ['lowback', 'upback'], s: ['glutes', 'delts', 'hams'] }, trace: 'hand', ang: [], touch: [], view: LOW,
  gear: () => ({ back: P.mat(50, 232) }),
  base: { pin: 'hip', at: [128, FL - 10], handA: 90, grip: 'flat', foot: 262 },
  poses: { down: { pelvis: 90, chest: 91, neck: 90, uarm: 91, farm: 91, thigh: 270.5, shin: 270.5 }, up: { pelvis: 86, chest: 77, neck: 78, uarm: 70, farm: 70, thigh: 278, shin: 278 } },
  tl: [T('up', 1.4, 'up', 'out'), T('up', 1.2, 'hold', 'free'), T('down', 1.8, 'down', 'in'), T('down', .6, 'rest', 'free')],
  faults: [{ id: 'neck', mark: 'head', poses: { up: { pelvis: 86, chest: 76, neck: 28, uarm: 70, farm: 70, thigh: 278, shin: 278 } } }, { id: 'high', mark: 'mid', poses: { up: { pelvis: 72, chest: 50, neck: 40, uarm: 44, farm: 44, thigh: 292, shin: 292 } } }] });
MOVE('pulldown', { group: 'pull', mus: { p: ['lats', 'biceps'], s: ['upback', 'forearms'] }, trace: 'hand', ang: ['elbow'], touch: [['toe', FL], ['heel', FL]], view: [36, 0, 256, 192 * 256 / 256 + 12],
  gear: J => { const h = J.hand, lift = (h[1] - 62) * .5; return { back: P.stack(44, 196, lift) + P.line([[38, FL], [38, 14], [122, 14]]) + P.box(96, 40, 34) + P.line([[150, 150], [150, FL]]) + P.pad(140, 146, 24, 8) + P.line([[h[0], h[1] - 4], [h[0] + 2, 18], [55, 18], [55, 124 - lift]], 'rg-thin') + P.wheel([h[0] + 1, 16]) + P.wheel([56, 16]), front: P.db(h, 'end', 0, .5) }; },
  base: { pin: 'ankle', at: [150, ANK], thigh: 90, shin: 180, pelvis: -6, chest: -10, neck: -2 },
  poses: { high: { hand: [116, 66] }, low: { hand: [120, 117] } },
  tl: [T('low', 1.4, 'up', 'out'), T('low', .5, 'hold', 'hold'), T('high', 2.2, 'down', 'in'), T('high', .6, 'rest', 'free')],
  faults: [{ id: 'lean', mark: 'mid', poses: { low: { pelvis: -30, chest: -40, neck: -30, hand: [112, 128] } } }, { id: 'neck', mark: 'head', poses: { low: { pelvis: 4, chest: 14, neck: 34, hand: [96, 104] } } }] });

/* ================= arms ================= */
MOVE('curl', { group: 'arms', mus: { p: ['biceps'], s: ['forearms'] }, trace: 'hand', ang: ['elbow'], touch: [['toe', FL], ['heel', FL]], view: TALL,
  gear: J => ({ front: db(J), mid: db(J, 'B') }),
  base: { pin: 'ankle', at: [160, ANK], thigh: 178, shin: 182, pelvis: 0, chest: 0 },
  poses: { down: { uarm: 180, farm: 172, handA: 172 }, up: { uarm: 176, farm: 22, handA: 10 } },
  tl: [T('up', 1.4, 'up', 'out'), T('up', .5, 'hold', 'hold'), T('down', 2.2, 'down', 'in'), T('down', .6, 'rest', 'free')],
  faults: [{ id: 'swing', mark: 'mid', poses: { down: { pelvis: 8, chest: 12, uarm: 186, farm: 176, handA: 176 }, up: { pelvis: -8, chest: -15, neck: -8, uarm: 150, farm: 40, handA: 30 } } },
    { id: 'elbow', mark: 'elb', poses: { up: { uarm: 132, farm: 0, handA: -8 } } }] });

MOVE('triext', { group: 'arms', mus: { p: ['triceps'], s: ['delts', 'abs'] }, trace: 'hand', ang: ['elbow'], touch: [['toe', FL], ['heel', FL]], view: TALL,
  gear: J => ({ front: P.db(R.add(J.hand, R.dir(J.p.handA), 4), 'side', J.p.handA, .9) }),
  base: { pin: 'ankle', at: [160, ANK], thigh: 179, shin: 181, pelvis: 0, chest: 0, neck: 6 },
  poses: { low: { uarm: -5, farm: -98, handA: -98 }, high: { uarm: -3, farm: -2, handA: -2 } },
  tl: [T('high', 1.4, 'up', 'out'), T('high', .5, 'hold', 'hold'), T('low', 2.2, 'down', 'in'), T('low', .6, 'rest', 'free')],
  faults: [{ id: 'drift', mark: 'elb', poses: { low: { uarm: 34, farm: -70, handA: -70 }, high: { uarm: 24, farm: 18, handA: 18 } } }, { id: 'arch', mark: 'mid', base: { pelvis: -8, chest: -24, neck: -10 }, poses: { low: { uarm: -30, farm: -122, handA: -122 }, high: { uarm: -26, farm: -24, handA: -24 } } }] });
MOVE('dip', { group: 'arms', mus: { p: ['triceps'], s: ['chest', 'delts'] }, trace: 'sh', ang: ['elbow'], touch: [['wri', BT - 4]], view: MID,
  gear: () => ({ back: P.bench(40, 80, 38) }),
  base: { pin: 'hip', ank: [187, FL - 8], pair: true, foot: 34, footB: 34, hand: [113, BT - 4], grip: 'flat', handA: 100, pelvis: 0, chest: 3, neck: 6 },
  poses: { top: { at: [126, 155] }, bottom: { at: [126, 169] } },
  tl: [T('bottom', 2, 'down', 'in'), T('bottom', .4, 'hold', 'hold'), T('top', 1.3, 'up', 'out'), T('top', .7, 'rest', 'free')],
  faults: [{ id: 'deep', mark: 'sh', poses: { bottom: { at: [128, 180], chest: 10 } } }, { id: 'away', mark: 'hip', poses: { top: { at: [140, 158], pelvis: -12, chest: -18 }, bottom: { at: [146, 172], pelvis: -16, chest: -24 } } }] });

/* ================= core ================= */
MOVE('plank', { group: 'core', hold: true, mus: { p: ['abs'], s: ['obliques', 'glutes', 'delts', 'quads'] }, ang: ['back'], touch: [['toe', FL], ['elb', FL - 4.3]], view: LOW,
  gear: () => ({ back: P.mat(46, 236) }),
  base: { pin: 'toe', at: [62, FL], foot: 168, thigh: 263.3, shin: 263.3, pelvis: 83.3, chest: 83.3, neck: 75.5, uarm: 180, farm: 90, handA: 90, grip: 'flat' },
  poses: { a: {}, b: { chest: 82.9, neck: 74.9 } },
  tl: [T('b', 2.5, 'hold', 'in'), T('a', 2.5, 'hold', 'out')],
  faults: [{ id: 'sag', mark: 'hip', base: { thigh: 268, shin: 268, pelvis: 97, chest: 59.8, neck: 44 } }, { id: 'pike', mark: 'hip', base: { thigh: 246, shin: 246, pelvis: 106, chest: 116, neck: 119 } }] });

MOVE('deadbug', { group: 'core', mus: { p: ['abs'], s: ['obliques', 'hipflex'] }, trace: 'ank', ang: [], touch: [], view: LOW,
  gear: () => ({ back: P.mat(72, 246) }),
  base: { pin: 'hip', at: [156, FL - 12], pelvis: 270, chest: 270, neck: 274, foot: 30, footB: 30 },
  poses: { mid: { thigh: 0, shin: 90, thighB: 0, shinB: 90, uarm: 0, farm: 0, uarmB: 0, farmB: 0 },
    l: { thigh: 58, shin: 128, foot: 70, thighB: 0, shinB: 90, uarm: 0, farm: 0, uarmB: -78, farmB: -78 }, r: { thigh: 0, shin: 90, thighB: 58, shinB: 128, footB: 70, uarm: -78, farm: -78, uarmB: 0, farmB: 0 } },
  tl: [T('l', 2, 'down', 'in'), T('l', .5, 'hold', 'hold'), T('mid', 1.6, 'up', 'out'), T('r', 2, 'down', 'in'), T('r', .5, 'hold', 'hold'), T('mid', 1.6, 'up', 'out')],
  faults: [{ id: 'arch', mark: 'mid', poses: { l: { pelvis: 258, chest: 282, thigh: 58, shin: 127, uarmB: -86, farmB: -86 }, r: { pelvis: 258, chest: 282, thighB: 58, shinB: 127, uarm: -86, farm: -86 } } },
    { id: 'rest', mark: 'ank', poses: { l: { thigh: 62, shin: 129, foot: 90, uarmB: -90, farmB: -92 }, r: { thighB: 62, shinB: 129, footB: 90, uarm: -90, farm: -92 } } }] });
MOVE('curlup', { group: 'core', mus: { p: ['abs'], s: ['obliques'] }, trace: 'sh', ang: [], touch: [['toe', FL], ['heel', FL]], view: LOW,
  gear: () => ({ back: P.mat(80, 250) }),
  base: { pin: 'hip', at: [166, FL - 12], pelvis: 270, ank: [222, ANK], pair: true, footB: 90 },
  poses: { down: { chest: 270, neck: 274, uarm: 312, farm: 184 }, up: { chest: 292, neck: 298, uarm: 334, farm: 208 } },
  tl: [T('up', 1.5, 'up', 'out'), T('up', .8, 'hold', 'free'), T('down', 2, 'down', 'in'), T('down', .6, 'rest', 'free')],
  faults: [{ id: 'neck', mark: 'head', poses: { up: { chest: 286, neck: 350, uarm: 352, farm: 240 } } }, { id: 'situp', mark: 'mid', poses: { up: { pelvis: 322, chest: 344, neck: 350, uarm: 386, farm: 260 } } }] });
MOVE('birddog', { group: 'core', mus: { p: ['lowback', 'glutes'], s: ['abs', 'delts', 'obliques'] }, ang: ['back'], touch: [], view: LOW,
  gear: () => ({ back: P.mat(60, 240) }),
  base: { pin: 'knee', at: [118, FL - 5.5], thigh: 180, shin: 270, foot: 262, pelvis: 80, chest: 74, neck: 72, grip: 'flat' },
  poses: { four: { hand: [162, FL - 4], handB: [162, FL - 4], thighB: 180, shinB: 270, footB: 262 }, a: { hand: [209, 141], handB: [162, FL - 4], thighB: 263, shinB: 263, footB: 250 }, b: { hand: [162, FL - 4], handB: [209, 141], thigh: 263, shin: 263, foot: 250, thighB: 180, shinB: 270, footB: 262, pin: 'kneeB', keep: 'pin' } },
  tl: [T('a', 1.6, 'up', 'out'), T('a', 2, 'hold', 'free'), T('four', 1.6, 'down', 'in'), T('b', 1.6, 'up', 'out'), T('b', 2, 'hold', 'free'), T('four', 1.6, 'down', 'in')],
  faults: [{ id: 'arch', mark: 'mid', poses: { a: { pelvis: 96, chest: 66, neck: 40, thighB: 292, shinB: 292, hand: [204, 122] }, b: { pelvis: 96, chest: 66, neck: 40, thigh: 292, shin: 292, handB: [204, 122] } } },
    { id: 'round', mark: 'mid', poses: { a: { pelvis: 64, chest: 96, neck: 110, thighB: 236, shinB: 250, hand: [206, 160] }, b: { pelvis: 64, chest: 96, neck: 110, thigh: 236, shin: 250, handB: [206, 160] } } }] });

const HOP = { pelvis: 11, chest: 11, ank: [0, -5], ankB: [0, -5] };
MOVE('mountain', { group: 'core', mus: { p: ['abs', 'hipflex'], s: ['delts', 'quads', 'chest'] }, ang: [], touch: [['wri', FL - 4]], view: LOW,
  gear: () => ({ back: P.mat(56, 226) }),
  base: { pin: 'wri', at: [186, FL - 4], uarm: 177, farm: 180, handA: 90, grip: 'flat', pelvis: 73, chest: 73, neck: 64 },
  poses: { a: { ank: [142, 178], foot: 196, ankB: [75, FL - 18.4], footB: 168 }, b: { ank: [75, FL - 18.4], foot: 168, ankB: [142, 178], footB: 196 } },
  /* the hips lift a little as the legs change places and the feet leave the floor: with the hips still, the knee that passes under them has no room and scrapes the floor */
  tl: [T('a', .55, 'up', 'out', { e: 'io', arc: HOP }), T('b', .55, 'up', 'in', { e: 'io', arc: HOP })],
  faults: [{ id: 'pike', mark: 'hip', base: { pelvis: 46, chest: 92, neck: 100, uarm: 166, farm: 170 } }, { id: 'sag', mark: 'hip', base: { pelvis: 92, chest: 60, neck: 44 }, poses: { a: { ank: [150, 184], foot: 196, ankB: [82, FL - 18.4], footB: 168 }, b: { ank: [82, FL - 18.4], foot: 168, ankB: [150, 184], footB: 196 } } }] });

MOVE('legraise', { group: 'core', mus: { p: ['abs', 'hipflex'], s: ['obliques'] }, trace: 'knee', ang: [], touch: [], view: LOW,
  gear: () => ({ back: P.mat(88, 240) }),
  base: { pin: 'sh', at: [130, 188], neck: 274, chest: 270, uarm: 98, farm: 93, handA: 90, grip: 'flat', foot: 40 },
  poses: { low: { pelvis: 270, thigh: 0, shin: 90 }, high: { pelvis: 246, thigh: -30, shin: 60 } },
  tl: [T('high', 1.5, 'up', 'out'), T('high', .5, 'hold', 'hold'), T('low', 2.4, 'down', 'in'), T('low', .5, 'rest', 'free')],
  faults: [{ id: 'drop', mark: 'knee', poses: { low: { pelvis: 284, chest: 258, thigh: 54, shin: 122 } } }, { id: 'swing', mark: 'hip', poses: { high: { pelvis: 224, thigh: -64, shin: 12 } } }] });

/* ================= moving ================= */
const WX = 160, HY = 121.2;
MOVE('walk', { group: 'cardio', timed: true, mus: { p: ['glutes', 'calves', 'quads'], s: ['hams', 'hipflex', 'abs'] }, ang: [], touch: [], view: TALL,
  gear: (J, a) => { const off = -(a.u * 132) % 33; let d = ''; for (let x = 20 + off; x < 320; x += 33) d += `M${R.f1(x)} ${FL + 5}h14`; return { back: `<path class="rg-thin" d="${d}"/>` }; },
  base: { pin: 'hip', pelvis: 4, chest: 6, neck: 4 },
  poses: { a: { at: [WX, HY + 4.5], ank: [WX + 33, FL - 9.5], foot: 68, ankB: [WX - 33, FL - 15], footB: 128, uarm: 212, farm: 128, uarmB: 150, farmB: 62 },
    b: { at: [WX, HY], ank: [WX + 1, ANK], foot: 90, ankB: [WX - 6, FL - 20], footB: 116, uarm: 184, farm: 100, uarmB: 178, farmB: 94 },
    c: { at: [WX, HY + 4.5], ank: [WX - 33, FL - 15], foot: 128, ankB: [WX + 33, FL - 9.5], footB: 68, uarm: 150, farm: 62, uarmB: 212, farmB: 128 },
    d: { at: [WX, HY], ank: [WX - 6, FL - 20], foot: 116, ankB: [WX + 1, ANK], footB: 90, uarm: 178, farm: 94, uarmB: 184, farmB: 100 } },
  tl: [T('b', .26, 'up', 'free', { e: 'lin' }), T('c', .26, 'up', 'free', { e: 'lin' }), T('d', .26, 'up', 'free', { e: 'lin' }), T('a', .26, 'up', 'free', { e: 'lin' })],
  faults: [{ id: 'slump', mark: 'sh', base: { pelvis: 10, chest: 34, neck: 44 } }, { id: 'stride', mark: 'ank', poses: { a: { ank: [WX + 36, FL - 12], foot: 56, at: [WX, HY + 6] }, c: { ankB: [WX + 36, FL - 12], footB: 56, at: [WX, HY + 6] } } }] });

MOVE('march', { group: 'cardio', timed: true, mus: { p: ['hipflex', 'quads'], s: ['glutes', 'calves', 'abs'] }, ang: [], touch: [], view: TALL,
  base: { pin: 'hip', at: [156, 120.6], pelvis: 0, chest: 1, neck: 4 },
  poses: { mid: { ank: [156, ANK], ankB: [156, ANK], foot: 90, footB: 90, uarm: 180, farm: 110, uarmB: 180, farmB: 110 },
    l: { ank: [187, 161], foot: 104, ankB: [156, ANK], footB: 90, uarm: 208, farm: 124, uarmB: 138, farmB: 46 },
    r: { ank: [156, ANK], foot: 90, ankB: [187, 161], footB: 104, uarm: 138, farm: 46, uarmB: 208, farmB: 124 } },
  tl: [T('l', .42, 'up', 'free'), T('mid', .42, 'down', 'free'), T('r', .42, 'up', 'free'), T('mid', .42, 'down', 'free')],
  faults: [{ id: 'lean', mark: 'mid', base: { pelvis: -10, chest: -16, neck: -8 } }, { id: 'slump', mark: 'sh', base: { pelvis: 8, chest: 30, neck: 40 } }] });

/* ================= the barbell =================
   The same lifts as their dumbbell cousins above, with one bar in both hands. The bar is drawn end on, as a plate, where the hands are. */
const bar = J => P.bb(J.hand);
/* the bar lies across the top of the back in a squat, with the elbows under it: the folded arm is set from the angle of the chest */
const onBack = q => ({ ...q, uarm: (q.chest || 0) + 186, farm: (q.chest || 0) + 350, handA: (q.chest || 0) - 5 });
{ const base = { pin: 'ankle', at: [150, ANK] }, hb = { pin: 'toe', at: [150 + R.LEN.toe, FL] };
  MOVE('bbsquat', { group: 'legs', mus: { p: ['quads', 'glutes'], s: ['hams', 'lowback', 'abs'] }, trace: 'hip', ang: ['knee', 'hip'], bal: true, touch: [['toe', FL], ['heel', FL]], view: TALL,
    gear: J => ({ front: bar(J) }), base, poses: { top: onBack({}), bottom: onBack({ thigh: 99, shin: 207, pelvis: 36, chest: 31, neck: 16 }) },
    tl: [T('bottom', 2.4, 'down', 'in'), T('bottom', .4, 'hold', 'hold'), T('top', 1.6, 'up', 'out'), T('top', 1, 'rest', 'free')],
    faults: [{ id: 'round', mark: 'mid', poses: { bottom: onBack({ thigh: 99, shin: 200, pelvis: 50, chest: 72, neck: 58 }) } },
      { id: 'heels', mark: 'heel', base: hb, poses: { bottom: onBack({ thigh: 104, shin: 222, foot: 104, pelvis: 28, chest: 24, neck: 14 }) } }] }); }

MOVE('bbrdl', { group: 'legs', mus: { p: ['hams', 'glutes'], s: ['lowback', 'lats', 'forearms'] }, trace: 'hand', ang: ['hip', 'knee'], bal: true, touch: [['toe', FL], ['heel', FL]], view: TALL,
  gear: J => ({ front: bar(J) }),
  base: { pin: 'ankle', at: [158, ANK] },
  poses: { top: { thigh: 178, shin: 182, uarm: 174, farm: 176 }, bottom: { thigh: 157, shin: 186, pelvis: 62, chest: 62, neck: 52, uarm: 192, farm: 186 } },
  tl: [T('bottom', 2.4, 'down', 'in'), T('bottom', .4, 'hold', 'hold'), T('top', 1.5, 'up', 'out'), T('top', .8, 'rest', 'free')],
  faults: [{ id: 'round', mark: 'mid', poses: { bottom: { thigh: 168, shin: 184, pelvis: 54, chest: 98, neck: 100, uarm: 184, farm: 180 } } },
    { id: 'away', mark: 'hand', poses: { bottom: { thigh: 162, shin: 184, pelvis: 62, chest: 62, neck: 52, uarm: 166, farm: 170 } } }] });

MOVE('bbbench', { group: 'push', mus: { p: ['chest', 'triceps'], s: ['delts'] }, trace: 'hand', ang: ['elbow'], touch: [['toe', FL], ['heel', FL]], view: MID,
  gear: J => ({ back: P.rack(113, BT - 52) + P.bench(88, 96, 38), front: bar(J) }),
  base: { ...SUP, at: [120, BT - 12], ank: [204, ANK] },
  poses: { up: { uarm: 2, farm: 0 }, down: { uarm: 116, farm: 0 } },
  tl: [T('down', 2.4, 'down', 'in'), T('down', .4, 'hold', 'hold'), T('up', 1.5, 'up', 'out'), T('up', .8, 'rest', 'free')],
  faults: [{ id: 'arch', mark: 'mid', base: { pelvis: 250, chest: 284 } }, { id: 'head', mark: 'head', poses: { down: { neck: 306 }, up: { neck: 290 } } }] });

MOVE('bbohp', { group: 'push', mus: { p: ['delts', 'triceps'], s: ['upback', 'abs'] }, trace: 'hand', ang: ['elbow', 'shoulder'], bal: true, touch: [['toe', FL], ['heel', FL]], view: TALL,
  gear: J => ({ front: bar(J) }),
  base: { pin: 'ankle', at: [160, ANK], thigh: 179, shin: 181, pelvis: 0, chest: -2, neck: 4 },
  poses: { low: { hand: [171, 80], handA: 0, neck: 0 }, high: { hand: [161.5, 31], handA: 0 } },
  tl: [T('high', 1.5, 'up', 'out'), T('high', .5, 'hold', 'hold'), T('low', 2.3, 'down', 'in'), T('low', .8, 'rest', 'free')],
  faults: [{ id: 'arch', mark: 'mid', base: { pelvis: -7, chest: -24, neck: -8 }, poses: { low: { hand: [160, 84], handA: 0 }, high: { hand: [158, 38], handA: 350 } } },
    { id: 'front', mark: 'hand', poses: { high: { hand: [185, 40], handA: 20 } } }] });

MOVE('bbrow', { group: 'pull', mus: { p: ['lats', 'upback'], s: ['biceps', 'lowback', 'hams', 'forearms'] }, trace: 'hand', ang: ['elbow', 'hip'], bal: true, touch: [['toe', FL], ['heel', FL]], view: TALL,
  gear: J => ({ front: bar(J) }),
  base: { pin: 'ankle', at: [150, ANK], thigh: 158, shin: 187, pelvis: 62, chest: 62, neck: 52 },
  poses: { hang: { uarm: 182, farm: 180 }, top: { uarm: 250, farm: 168 } },
  tl: [T('top', 1.3, 'up', 'out'), T('top', .6, 'hold', 'hold'), T('hang', 2.2, 'down', 'in'), T('hang', .6, 'rest', 'free')],
  faults: [{ id: 'round', mark: 'mid', base: { pelvis: 50, chest: 92, neck: 94 } }, { id: 'jerk', mark: 'sh', poses: { top: { pelvis: 36, chest: 32, neck: 24, uarm: 246, farm: 158 } } }] });

/* ================= cables and machines =================
   A cable tower stands in front of the lifter: a post, a pulley on an arm at the height the movement asks for, and a weight stack behind
   the post. The stack rises by half of what the hand pulls out of the pulley. Arms that open out to the side (the flies, the raise to
   the side) are drawn with elb, the elbow as seen from the side, and hz, half the distance between the hands, which the 3D body reads. */
const TWX = 232, PUL = py => [TWX - 18, py], pulled = (h, py, least) => Math.max(0, Math.min(20, (R.len(R.sub(h, PUL(py))) - least) * .5));
const tower = (h, py, lift, top = 24) => P.stack(TWX + 6, 196, lift) + P.line([[TWX, FL], [TWX, top], [TWX + 24, top]]) + P.line([[TWX, py], PUL(py)]) + P.line([h, PUL(py)], 'rg-thin') + P.line([[TWX + 17, top + 2], [TWX + 17, 122 - lift]], 'rg-thin') + P.wheel(PUL(py)) + P.wheel([TWX + 17, top + 2], 3.2);
/* a rope: the two ends hang from the cable's clip to the hand */
const rope = (h, py) => { const d = R.unit(R.sub(PUL(py), h)); return P.band(R.add(h, d, -3), R.add(h, d, 9)); };
const STANDC = { pin: 'ankle', at: [148, ANK], thigh: 176, shin: 184 };

MOVE('pushdown', { group: 'arms', mus: { p: ['triceps'], s: ['forearms', 'abs'] }, trace: 'hand', ang: ['elbow'], touch: [['toe', FL], ['heel', FL]], view: TALL,
  gear: J => ({ back: tower(J.hand, 40, pulled(J.hand, 40, 50), 34), front: rope(J.hand, 40) }),
  base: { ...STANDC, pelvis: 2, chest: 4, neck: 4 },
  poses: { top: { uarm: 173, farm: 36, handA: 36 }, bottom: { uarm: 176, farm: 171, handA: 171 } },
  tl: [T('bottom', 1.3, 'up', 'out'), T('bottom', .5, 'hold', 'hold'), T('top', 2.2, 'down', 'in'), T('top', .6, 'rest', 'free')],
  faults: [{ id: 'elbows', mark: 'elb', poses: { top: { uarm: 128, farm: 28, handA: 28 }, bottom: { uarm: 166, farm: 164, handA: 164 } } },
    { id: 'lean', mark: 'sh', base: { pelvis: 14, chest: 40, neck: 38 }, poses: { top: { uarm: 186, farm: 56, handA: 56 }, bottom: { uarm: 196, farm: 184, handA: 184 } } }] });

MOVE('cablecurl', { group: 'arms', mus: { p: ['biceps'], s: ['forearms'] }, trace: 'hand', ang: ['elbow'], touch: [['toe', FL], ['heel', FL]], view: TALL,
  gear: J => ({ back: tower(J.hand, 188, pulled(J.hand, 188, 72), 110), front: P.db(J.hand, 'end', 0, .5) }),
  base: { ...STANDC, at: [140, ANK], thigh: 178, shin: 182, pelvis: 0, chest: 0 },
  poses: { down: { uarm: 178, farm: 168, handA: 168 }, up: { uarm: 175, farm: 24, handA: 12 } },
  tl: [T('up', 1.4, 'up', 'out'), T('up', .5, 'hold', 'hold'), T('down', 2.2, 'down', 'in'), T('down', .6, 'rest', 'free')],
  faults: [{ id: 'swing', mark: 'mid', poses: { down: { pelvis: 8, chest: 12, uarm: 186, farm: 176, handA: 176 }, up: { pelvis: -8, chest: -16, neck: -8, uarm: 150, farm: 40, handA: 30 } } },
    { id: 'elbow', mark: 'elb', poses: { up: { uarm: 130, farm: 0, handA: -8 } } }] });

MOVE('facepull', { group: 'pull', mus: { p: ['upback', 'delts'], s: ['biceps', 'forearms'] }, trace: 'hand', touch: [['toe', FL], ['heel', FL]], view: TALL,
  gear: J => ({ back: tower(J.hand, 62, pulled(J.hand, 62, 30)), front: rope(J.hand, 62) }),
  base: { ...STANDC, at: [136, ANK], pelvis: -3, chest: -4, neck: 0 },
  poses: { reach: { hand: [178, 70], elb: [24.5, 2], hz: 7 }, pull: { hand: [143, 64], elb: [-5, 0], hz: 25 } },
  tl: [T('pull', 1.3, 'up', 'out'), T('pull', .7, 'hold', 'hold'), T('reach', 2.2, 'down', 'in'), T('reach', .6, 'rest', 'free')],
  faults: [{ id: 'rock', mark: 'mid', poses: { pull: { pelvis: -15, chest: -22, neck: -14, hand: [128, 66], elb: [-5, 0], hz: 25 } } },
    { id: 'low', mark: 'elb', poses: { pull: { hand: [145, 92], elb: [-13, 19], hz: 15 } } }] });

/* one foot in front of the other, a slight lean; the two towers stand to the sides, so from the side they are one post behind the lifter.
   The pulleys sit a little above the shoulders and the hands meet in front of the chest */
const FLYARC = { hand: [13.4, 3.6], elb: [11.5, -1.4], hz: 9 }, FLYP = [150, 64];
MOVE('cablefly', { group: 'push', mus: { p: ['chest'], s: ['delts', 'abs'] }, trace: 'hand', touch: [['toe', FL], ['heel', FL]], view: TALL,
  gear: J => { const lift = Math.max(0, Math.min(20, (R.len(R.sub(J.hand, FLYP)) - 24) * .5)); return { back: P.stack(100, 196, lift) + P.line([[150, FL], [150, 36]]) + P.line([[128, 36], [172, 36]]) + P.wheel(FLYP) + P.line([J.hand, FLYP], 'rg-thin'), front: P.db(J.hand, 'end', 0, .45) }; },
  base: { pin: 'ankle', at: [160, ANK], thigh: 172, shin: 186, ankB: [135, FL - 10], footB: 112, pelvis: 10, chest: 14, neck: 8 },
  poses: { open: { hand: [172, 77], elb: [-3, 3], hz: 62 }, close: { hand: [208, 94], elb: [22, 11], hz: 7 } },
  tl: [T('close', 1.5, 'up', 'out', { arc: FLYARC }), T('close', .5, 'hold', 'hold'), T('open', 2.4, 'down', 'in', { arc: FLYARC }), T('open', .6, 'rest', 'free')],
  faults: [{ id: 'press', mark: 'elb', poses: { open: { hand: [176, 84], elb: [-6, 16], hz: 42 }, close: { hand: [196, 92], elb: [8, 22], hz: 6 } } },
    { id: 'back', mark: 'sh', poses: { open: { hand: [150, 78], elb: [-15, 4], hz: 57 } } }] });

MOVE('straightpull', { group: 'pull', mus: { p: ['lats'], s: ['triceps', 'abs', 'upback'] }, trace: 'hand', ang: ['shoulder'], touch: [['toe', FL], ['heel', FL]], view: TALL,
  gear: J => ({ back: tower(J.hand, 40, pulled(J.hand, 40, 38), 34), front: P.db(J.hand, 'end', 0, .5) }),
  base: { ...STANDC, at: [138, ANK], pelvis: 3, chest: 5, neck: 4 },
  poses: { high: { uarm: 58, farm: 51, handA: 51 }, low: { uarm: 157, farm: 149, handA: 149 } },
  tl: [T('low', 1.5, 'up', 'out'), T('low', .5, 'hold', 'hold'), T('high', 2.4, 'down', 'in'), T('high', .6, 'rest', 'free')],
  faults: [{ id: 'bend', mark: 'elb', poses: { high: { uarm: 80, farm: 22, handA: 22 }, low: { uarm: 174, farm: 100, handA: 100 } } },
    { id: 'rock', mark: 'mid', poses: { low: { pelvis: 26, chest: 40, neck: 34, uarm: 172, farm: 166, handA: 166 } } }] });

/* the tower stands at the lifter's far side, a little ahead of the toes, with its pulley at about waist height: the cable crosses in front
   of the body to the near hand, which rises out to the side */
const LATARC = { hand: [4.8, 11.7], elb: [2.6, 6], hz: 8 }, LATP = [182, 120];
MOVE('cablelat', { group: 'push', mus: { p: ['delts'], s: ['upback'] }, trace: 'hand', touch: [['toe', FL], ['heel', FL]], view: TALL,
  gear: J => { const lift = Math.max(0, Math.min(20, (R.len(R.sub(J.hand, LATP)) - 16) * .5)); return { back: P.stack(194, 196, lift) + P.line([[188, FL], [188, 104]]) + P.line([[188, 120], LATP]) + P.wheel(LATP) + P.line([J.hand, LATP], 'rg-thin'), front: P.db(J.hand, 'end', 0, .45) }; },
  base: { pin: 'ankle', at: [156, ANK], thigh: 179, shin: 181, pelvis: 0, chest: 0, neck: 3, handB: [151, 125], hzB: 21 },
  poses: { down: { hand: [166, 123], elb: [5, 25.5], hz: 8 }, up: { hand: [173, 79], elb: [9, 3], hz: 60 } },
  tl: [T('up', 1.4, 'up', 'out', { arc: LATARC }), T('up', .5, 'hold', 'hold'), T('down', 2.3, 'down', 'in', { arc: LATARC }), T('down', .6, 'rest', 'free')],
  faults: [{ id: 'high', mark: 'sh', poses: { up: { hand: [170, 57], elb: [8, -11], hz: 56 } } },
    { id: 'swing', mark: 'mid', poses: { down: { pelvis: 5, chest: 8 }, up: { pelvis: -8, chest: -15, neck: -8, hand: [162, 76], elb: [9, 3], hz: 60 } } }] });

/* kneeling in front of the tower with the rope held beside the head: the hands stay where they are on the head and the spine curls */
const CR = q => ({ ...q, uarm: q.chest + 75, farm: q.chest - 70, handA: q.chest - 70 });
MOVE('cablecrunch', { group: 'core', mus: { p: ['abs'], s: ['obliques'] }, trace: 'sh', ang: ['back'], touch: [['knee', FL - 5.5]], view: TALL,
  gear: J => ({ back: P.mat(84, 196) + tower(J.hand, 40, pulled(J.hand, 40, 84), 34), front: rope(J.hand, 40) }),
  base: { pin: 'knee', at: [138, FL - 5.5], shin: 272, foot: 262, thigh: 177 },
  poses: { tall: CR({ pelvis: 22, chest: 30, neck: 28 }), curl: CR({ pelvis: 40, chest: 88, neck: 100 }) },
  tl: [T('curl', 1.5, 'up', 'out'), T('curl', .6, 'hold', 'hold'), T('tall', 2.3, 'down', 'in'), T('tall', .6, 'rest', 'free')],
  faults: [{ id: 'hips', mark: 'hip', poses: { curl: CR({ thigh: 146, pelvis: 52, chest: 62, neck: 58 }) } },
    { id: 'arms', mark: 'hand', poses: { curl: { pelvis: 28, chest: 42, neck: 40, uarm: 168, farm: 78, handA: 78 } } }] });

/* seated machines: a seat, a back pad and the stack behind it */
const SEAT = { pin: 'ankle', at: [160, ANK], thigh: 90, shin: 180, pelvis: -4, chest: -4, neck: 0 };
const seat = (sx, lift) => P.stack(sx, 196, lift) + P.box(104, 42, 34) + P.pad(106, 130, 9, 64, -4);
/* the fly machine: an arm each side swings about an upright axle above the shoulder, with an upright handle */
const MFARC = { hand: [12.4, 0], elb: [7, 0], hz: 8.7 }, flyArm = (h, px) => P.line([[px, 62], [h[0], 62], [h[0], h[1] - 10]]) + P.wheel([px, 62], 3.4) + P.pad(h[0], h[1], 3.6, 20);
MOVE('machinefly', { group: 'push', mus: { p: ['chest'], s: ['delts'] }, trace: 'hand', touch: [['toe', FL], ['heel', FL]], view: MID,
  gear: J => ({ back: seat(56, (J.hand[0] - 124) * .5) + P.line([[92, FL], [92, 62], [121, 62]]), front: flyArm(J.hand, 121) }),
  base: { ...SEAT },
  poses: { open: { hand: [124, 120], elb: [-2, 6], hz: 58 }, close: { hand: [160, 120], elb: [21, 7], hz: 5 } },
  tl: [T('close', 1.5, 'up', 'out', { arc: MFARC }), T('close', .5, 'hold', 'hold'), T('open', 2.4, 'down', 'in', { arc: MFARC }), T('open', .6, 'rest', 'free')],
  faults: [{ id: 'back', mark: 'sh', poses: { open: { hand: [108, 120], elb: [-15, 6], hz: 53 } } }, { id: 'round', mark: 'sh', base: { pelvis: 4, chest: 15, neck: 17 } }] });

/* the same machine the other way round: the chest rests on the pad, and the arms open backward */
MOVE('reversefly', { group: 'pull', mus: { p: ['delts'], s: ['upback'] }, trace: 'hand', touch: [['toe', FL], ['heel', FL]], view: MID,
  gear: J => ({ back: P.stack(236, 196, (167 - J.hand[0]) * .5) + P.box(104, 42, 34) + P.line([[186, FL], [186, 62], [128, 62]]) + P.line([[186, 150], [146, 150]]) + P.pad(142, 132, 8, 52, 2), front: flyArm(J.hand, 128) }),
  base: { ...SEAT, pelvis: 4, chest: 6, neck: 2 },
  poses: { close: { hand: [167, 119], elb: [21, 6], hz: 13 }, open: { hand: [131, 119], elb: [-2, 5], hz: 58 } },
  tl: [T('open', 1.5, 'up', 'out', { arc: MFARC }), T('open', .6, 'hold', 'hold'), T('close', 2.4, 'down', 'in', { arc: MFARC }), T('close', .6, 'rest', 'free')],
  faults: [{ id: 'lean', mark: 'mid', poses: { open: { pelvis: -8, chest: -13, neck: -9, hand: [119, 117], elb: [-2, 5], hz: 58 } } },
    { id: 'bend', mark: 'elb', poses: { open: { hand: [127, 123], elb: [-17, 10], hz: 29 } } }] });

/* leg machines: a high seat so the feet hang, a lever hinged at the knee, a roller on the shin */
const HIGH = { pin: 'hip', at: [118, 141], hand: [125, 151] }, roll = (J, front) => R.add(R.add(J.ank, R.dir(J.p.shin + (front ? -90 : 90)), 7), R.dir(J.p.shin), front ? -3 : -9);
const legMachine = (J, lift, front) => ({ back: P.stack(56, 196, lift) + P.box(98, 30, 44) + P.pad(124, 152, 56, 7) + P.pad(103, 122, 9, 60, J.p.pelvis), front: P.line([J.knee, roll(J, front)]) + P.wheel(J.knee, 3.2) + P.wheel(roll(J, front), 5.4) });
MOVE('legext', { group: 'legs', mus: { p: ['quads'], s: [] }, trace: 'ank', ang: ['knee'], touch: [], view: MID,
  gear: J => legMachine(J, Math.max(0, 182 - J.p.shin) * .2, true),
  base: { ...HIGH, thigh: 94, pelvis: -14, chest: -14, neck: -8 },
  poses: { down: { shin: 182, foot: 94 }, up: { shin: 100, foot: 14 } },
  tl: [T('up', 1.4, 'up', 'out'), T('up', .6, 'hold', 'hold'), T('down', 2.3, 'down', 'in'), T('down', .6, 'rest', 'free')],
  faults: [{ id: 'lift', mark: 'hip', poses: { up: { at: [122, 135], pelvis: -30, chest: -30, neck: -20, shin: 96, foot: 10 } } }, { id: 'deep', mark: 'knee', poses: { down: { shin: 212, foot: 124 } } }] });

MOVE('legcurl', { group: 'legs', mus: { p: ['hams'], s: ['calves'] }, trace: 'ank', ang: ['knee'], touch: [], view: MID,
  gear: J => { const g = legMachine(J, (J.p.shin - 102) * .18, false); g.front += P.pad(147, 131.5, 20, 6.5, 2); return g; },
  base: { ...HIGH, thigh: 92, pelvis: -10, chest: -10, neck: -4 },
  poses: { out: { shin: 102, foot: 18 }, in: { shin: 200, foot: 108 } },
  tl: [T('in', 1.4, 'up', 'out'), T('in', .6, 'hold', 'hold'), T('out', 2.3, 'down', 'in'), T('out', .6, 'rest', 'free')],
  faults: [{ id: 'lift', mark: 'mid', poses: { in: { pelvis: 6, chest: 18, neck: 16, shin: 200, foot: 108 } } }, { id: 'short', mark: 'knee', poses: { in: { shin: 152, foot: 62 } } }] });

/* two bars, one each side of the body: the hands stay on them and the body goes down and up between them */
MOVE('bardip', { group: 'arms', mus: { p: ['triceps', 'chest'], s: ['delts'] }, trace: 'sh', ang: ['elbow'], touch: [], view: TALL,
  gear: () => ({ back: P.line([[126, 124], [126, FL]]) + P.line([[178, 124], [178, FL]]) + P.line([[118, FL], [186, FL]]), front: P.line([[116, 124], [188, 124]]) }),
  base: { pin: 'wri', at: [150, 120], handA: 180, foot: 250 },
  poses: { top: { uarm: 180, farm: 180, pelvis: 4, chest: 6, neck: 6, thigh: 172, shin: 262 }, bottom: { uarm: 250, farm: 150, pelvis: 8, chest: 16, neck: 14, thigh: 170, shin: 262 } },
  tl: [T('bottom', 2.2, 'down', 'in'), T('bottom', .4, 'hold', 'hold'), T('top', 1.4, 'up', 'out'), T('top', .7, 'rest', 'free')],
  faults: [{ id: 'deep', mark: 'sh', poses: { bottom: { uarm: 284, farm: 144, pelvis: 12, chest: 24, neck: 20 } } },
    { id: 'round', mark: 'sh', poses: { bottom: { uarm: 252, farm: 152, pelvis: 16, chest: 44, neck: 46 } } }] });

/* a press arm hinged behind the seat back: the handles start beside the shoulders at about ear height and rise overhead on its arc */
const SPV = [80.5, 94.7], SPARC = { hand: [4.25, -.64] };
MOVE('shoulderpress', { group: 'push', mus: { p: ['delts'], s: ['triceps', 'upback'] }, trace: 'hand', touch: [['toe', FL], ['heel', FL]], view: MID,
  gear: J => ({ back: seat(50, (108 - J.hand[1]) * .45) + P.line([[SPV[0], FL], SPV]), front: P.line([SPV, J.hand]) + P.wheel(SPV) + P.db(J.hand, 'end', 0, .5) }),
  base: { ...SEAT, fore: 0 },
  poses: { low: { hand: [128, 108], handA: 0 }, high: { hand: [122, 68], handA: 0 } },
  tl: [T('high', 1.5, 'up', 'out', { arc: SPARC }), T('high', .4, 'hold', 'hold'), T('low', 2.3, 'down', 'in', { arc: SPARC }), T('low', .6, 'rest', 'free')],
  faults: [{ id: 'arch', mark: 'mid', base: { pelvis: 10, chest: -20, neck: -10 } }, { id: 'lock', mark: 'elb', poses: { high: { hand: [118, 58], handA: 0, neck: -6 } } }] });
})();
if (typeof module !== 'undefined') module.exports = { MOVES, MOVE };
