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
})();
if (typeof module !== 'undefined') module.exports = { MOVES, MOVE };
