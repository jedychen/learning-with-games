/* Drawing: a sign for every thinker, the star map, and a plate for each thought experiment. Everything is plain SVG text. */
(function (root) {
'use strict';
const V = {};
/* Two palettes. "Paper" is the storybook page and the default; "night" is the same book read after dark.
   Pictures are redrawn when the theme changes, so every colour below is looked up at drawing time. */
const PAL = {
  paper: { NIGHT: '#FFFBEF', INK: '#2B2342', PAPER: '#FFFDF5', RED: '#C4483C', BLUE: '#3565B8', JADE: '#2F8558', PLUM: '#7355B8', TEAL: '#1F8580', OCHRE: '#D29A22', CLAY: '#C97A45', WOOD: '#9A6B3F', DEEP: '#AFC6DE', GROUND: '#DCCB9E',
    SKY: '#F4EBD3', C0: '#4A3F35', C1: '#7A6A55', C2: '#D9C8A0', SH: '#3A3028', PRIS: '#F4EBD3', TANK: '#DCE6F2', SCREEN: '#2B2342', RIM: '#8B8475', ROOM: '#FFFAEC', HILL: '#CDBB93', POND: '#9FCDD0', STARS: 0,
    HUES: ['#B4443A', '#2F5FB3', '#2C7A52', '#6B4FB0', '#1B7A75', '#946410', '#A85A26'] },
  night: { NIGHT: '#0B1026', INK: '#F1E9D2', PAPER: '#F1E9D2', RED: '#EE8A7C', BLUE: '#86AEF7', JADE: '#7FCB9A', PLUM: '#B9A0EE', TEAL: '#5FC9C3', OCHRE: '#E6BC5C', CLAY: '#E0A070', WOOD: '#B8875A', DEEP: '#1B2550', GROUND: '#17324A',
    SKY: '#0B1026', C0: '#060914', C1: '#161D40', C2: '#2A3360', SH: '#060914', PRIS: '#C9BDA6', TANK: '#1D2B5E', SCREEN: '#060914', RIM: '#8A93B8', ROOM: '#18224E', HILL: '#24305F', POND: '#1E5A66', STARS: 1,
    HUES: ['#EE8A7C', '#86AEF7', '#7FCB9A', '#B9A0EE', '#5FC9C3', '#E6BC5C', '#E0A070'] } };
let NIGHT, INK, PAPER, RED, BLUE, JADE, PLUM, TEAL, OCHRE, CLAY, WOOD, DEEP, GROUND, SKY, C0, C1, C2, SH, PRIS, TANK, SCREEN, RIM, ROOM, HILL, POND, STARS;
/* seven lights; a thinker takes the light of their school */
V.HUES = []; V.on = () => NIGHT;
V.theme = name => { const c = PAL[name === 'night' ? 'night' : 'paper']; ({ NIGHT, INK, PAPER, RED, BLUE, JADE, PLUM, TEAL, OCHRE, CLAY, WOOD, DEEP, GROUND, SKY, C0, C1, C2, SH, PRIS, TANK, SCREEN, RIM, ROOM, HILL, POND, STARS } = c); V.HUES.splice(0, 7, ...c.HUES); V.NIGHT = NIGHT; V.name = name === 'night' ? 'night' : 'paper'; };
V.theme('paper');
V.hueOf = t => root.PH.SCHOOLS.findIndex(s => s.id === t.school) % 7;
const SHORT = { diogenes: 'Diogenes', marcus: 'Marcus Aurelius', augustine: 'Augustine', zhuxi: 'Zhu Xi', wangyangming: 'Wang Yangming', hushi: 'Hu Shi', fengyoulan: 'Feng Youlan', hanfei: 'Han Feizi', nishida: 'Nishida', buddha: 'Buddha', avicenna: 'Avicenna' };
/* the name people use in running text: Kant, Zhu Xi, 密尔 */
V.short = (t, l) => (l ? (t.id === 'avicenna' ? t.n[1] : t.n[1].replace(/（.*）/, '').split('·').pop()) : SHORT[t.id] || t.n[0].replace(/\s*\(.*\)/, '').split(' ').pop());
/* the original name beside the translated one: in Chinese, the name in Latin letters for everyone outside China; in English, the Chinese name for the Chinese thinkers */
V.origName = (t, l) => (l ? (t.trad !== 'china' && t.trad !== 'japan' ? t.n[0] : '') : (t.trad === 'china' ? t.n[1] : ''));
V.origText = (t, l) => { const o = V.origName(t, l); return o ? (l ? `（${o}）` : ` (${o})`) : ''; };
V.orig = (t, l) => { const o = V.origName(t, l); return o ? `<i class="on" lang="${l ? 'en' : 'zh'}">${o}</i>` : ''; };

/* ---------- one sign per thinker: a small picture of the idea they are remembered for (24 x 24, drawn in line) ---------- */
const dot = (x, y, r = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" stroke="none"/>`;
const SIGN = {
  heraclitus: ['<path d="M3 8q3-3 6 0t6 0 6 0M3 12.5q3-3 6 0t6 0 6 0M3 17q3-3 6 0t6 0 6 0"/>', 'The river', '河流'],
  socrates: [`<path d="M8 8.5a4 4 0 1 1 6.2 3.3c-1.5 1-2.2 1.8-2.2 3.7"/>${dot(12, 19.4)}`, 'The question', '追问'],
  plato: ['<path d="M3 21v-8a9 9 0 0 1 18 0v8"/><circle cx="12" cy="13.5" r="2.6"/><path d="M12 8.2v1M7.4 13.5h-1M17.6 13.5h-1M8.6 10.1l-.7-.7M15.4 10.1l.7-.7"/>', 'The sun outside the cave', '洞外的太阳'],
  aristotle: ['<path d="M12 4v16M6 20h12M5 8h14M5 8l-2.5 5.5h5zM19 8l-2.5 5.5h5z"/>', 'The balance', '天平'],
  diogenes: ['<path d="M9 10h6l1 9H8zM10 10V8a2 2 0 0 1 4 0v2M12 13v3M12 6V4"/>', 'The lantern', '灯笼'],
  epicurus: ['<path d="M5 19C5 10 10 5 19 5c0 9-5 14-14 14zM5 19l8.5-8.5"/>', 'The garden leaf', '花园的叶子'],
  epictetus: ['<rect x="2.5" y="9" width="7.5" height="6" rx="3"/><rect x="14" y="9" width="7.5" height="6" rx="3"/><path d="M11 5.5l.7 2.2M13 16.5l.7 2.2"/>', 'The broken chain', '断开的锁链'],
  marcus: ['<path d="M12 20.5C7 19 4 15 4 9M12 20.5c5-1.5 8-5.5 8-11.5M4.2 9.5l3 1.2M5 13.5l3.2.2M7.2 17l3-1M19.8 9.5l-3 1.2M19 13.5l-3.2.2M16.8 17l-3-1"/>', 'The laurel', '月桂'],
  augustine: ['<path d="M12 20.5s-7-4-7-9.2a3.6 3.6 0 0 1 7-1.3 3.6 3.6 0 0 1 7 1.3c0 5.2-7 9.2-7 9.2zM12 6.5c-1.2-1.6 0-3.3 0-3.3s1.2 1.7 0 3.3z"/>', 'The burning heart', '燃烧的心'],
  aquinas: ['<circle cx="12" cy="13" r="3"/><path d="M12 3.5v3.2M3.8 10.3l3 1M20.2 10.3l-3 1M6.8 20.5l1.9-2.6M17.2 20.5l-1.9-2.6"/>', 'Five rays', '五道光'],
  machiavelli: ['<path d="M4 17L3 8l5 4 4-7 4 7 5-4-1 9zM4 20.5h16"/>', 'The crown', '王冠'],
  hobbes: ['<path d="M12 3v13.5M8 16.5h8M12 16.5V21M9.5 6.5L12 3l2.5 3.5"/>', 'The sword of the state', '国家之剑'],
  descartes: ['<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.6"/>', 'The doubting eye', '怀疑的眼睛'],
  spinoza: ['<circle cx="12" cy="10.5" r="6.5"/><path d="M8.6 8.2a4.5 4.5 0 0 1 3.6-2M12 17v3.5M9 20.5h6"/>', 'The lens', '镜片'],
  locke: [`<rect x="5" y="3.5" width="14" height="17" rx="1"/>${dot(8.5, 7.5, .9)}`, 'The blank slate', '白板'],
  leibniz: ['<ellipse cx="7.5" cy="12" rx="3.5" ry="5.5"/><path d="M16.5 6.5v11M14.3 8.700l2.2-2.2"/>', 'Zero and one', '0 与 1'],
  hume: ['<circle cx="6.5" cy="14.5" r="3.5"/><circle cx="17.5" cy="14.5" r="3.5" fill="currentColor"/><path d="M9.5 7h5M12.8 5.3L14.5 7l-1.7 1.7"/>', 'Two billiard balls', '两颗台球'],
  rousseau: ['<path d="M12 21v-7.5M12 13.5a5 5 0 1 1 0-10 5 5 0 0 1 0 10zM8.5 21h7M12 10l2-2"/>', 'The tree', '树'],
  kant: ['<path d="M12 3l2.3 5.6 6.100.4-4.7 3.9 1.5 5.9L12 15.6 6.8 18.8l1.5-5.9L3.6 9l6.100-.4z"/>', 'The starry sky', '星空'],
  hegel: ['<path d="M3 20.5h5.5v-5H14v-5h5.5V5M17.3 7.2L19.5 5l2.2 2.2"/>', 'The staircase', '阶梯'],
  schopenhauer: ['<path d="M2 14.5c3 0 3-6 6.5-6s3.5 8 7 8 3.5-4 6.5-4M2 20.5h20"/>', 'The restless wave', '不息的浪'],
  mill: ['<path d="M10 11.5h4l-1 9.5h-2zM9 11.5c0-3.2 3-4.2 3-8.200 2 2 3 4.5 3 8.200z"/>', 'The torch', '火炬'],
  kierkegaard: ['<path d="M2 18h6.5v3M22 18h-6.5v3M6.5 14.5C8.5 6 15.5 6 17.5 14.5M15.3 12.3l2.2 2.2 1.8-2.5"/>', 'The leap', '一跃'],
  marx: ['<path d="M3 21V11.5l5 3v-3l5 3V4.5h4.5L19 21zM3 21h18"/>', 'The factory', '工厂'],
  james: ['<path d="M12 21v-8M12 13L6.5 4.5M12 13l5.5-8.5M4 7l2.5-2.5L9.3 6M20 7l-2.5-2.5L14.7 6"/>', 'The fork in the road', '岔路口'],
  nietzsche: ['<path d="M13.5 2.5L5 13.5h6L9 21.5l9.5-12h-6z"/>', 'The lightning', '闪电'],
  russell: ['<path d="M6 10.5h10V16a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3zM16 12.5h1.8a2 2 0 0 1 0 4H16M6 12.5l-3-2M9 10.5a2 2 0 0 1 4 0M11 8.5V7"/>', 'The teapot', '茶壶'],
  wittgenstein: ['<path d="M8 3v18M16 3v18M8 7.5h8M8 12h8M8 16.5h8"/>', 'The ladder', '梯子'],
  heidegger: ['<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2.2"/>', 'The clock', '时钟'],
  popper: [`<circle cx="6" cy="8" r="2.2"/><circle cx="12" cy="8" r="2.2"/><circle cx="18" cy="8" r="2.2"/><circle cx="6" cy="16" r="2.2"/>${dot(12, 16, 2.6)}<circle cx="18" cy="16" r="2.2"/>`, 'The one black swan', '一只黑天鹅'],
  sartre: [`<path d="M5 21V3h9l5 2v16zM14 3v18"/>${dot(11.5, 12.5, .9)}`, 'The open door', '敞开的门'],
  arendt: ['<circle cx="12" cy="5.5" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><path d="M12 7.5v4.5M12 12l-5.3 4.5M12 12l5.3 4.5"/>', 'People acting together', '共同行动的人'],
  beauvoir: ['<ellipse cx="12" cy="9" rx="5" ry="6"/><path d="M12 15v6M9 21h6M9.8 7.2a3 3 0 0 1 2.2-1.7"/>', 'The mirror', '镜子'],
  camus: ['<path d="M2 21L20.5 6v15z"/><circle cx="9.5" cy="9" r="3.5" fill="currentColor"/>', 'The boulder', '巨石'],
  rawls: ['<path d="M3 4h18M5 4c0 6 1 11-1 16.5M10 4c0 6 1 11-1 16.5M14.5 4c0 6-1 11 1 16.5M19.5 4c0 6-1 11 1 16.5"/>', 'The veil', '幕布'],
  foucault: [`<circle cx="12" cy="12" r="9"/>${dot(12, 12, 2)}<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>`, 'The watchtower', '瞭望塔'],
  singer: ['<circle cx="12" cy="12" r="2"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="9"/>', 'The widening circle', '不断扩大的圆'],
  laozi: ['<path d="M4 9h16c0 6-3 10-8 10S4 15 4 9zM8.5 21.5h7"/>', 'The empty bowl', '空碗'],
  confucius: ['<path d="M5 9h14v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM7 9V5.5M17 9V5.5M8 18l-1 3M16 18l1 3M12 18v3"/>', 'The ritual vessel', '鼎'],
  mozi: [`<path d="M12 4.5L6 20.5M12 4.5l6 16M8.3 14.5h7.4"/>${dot(12, 4.5, 1.3)}`, 'The compass', '圆规'],
  mencius: ['<path d="M12 21v-9M12 12c0-4-3-6.5-7.5-6.5C4.5 9.5 7.5 12 12 12zM12 14.5c0-3 2.5-5 6.5-5 0 3-2.5 5-6.5 5z"/>', 'The sprout', '嫩芽'],
  zhuangzi: ['<path d="M12 7v11M12 9C9 4 3 5 4 10c.5 3 5 3 8 1M12 9c3-5 9-4 8 1-.5 3-5 3-8 1M12 13c-3 0-5 2-4 5 2 1 4-1 4-3M12 13c3 0 5 2 4 5-2 1-4-1-4-3M10.5 4.5L12 7l1.5-2.5"/>', 'The butterfly', '蝴蝶'],
  xunzi: ['<path d="M4 5.5c6 0 6 13 0 13M19 4.5v15M10 12h5M13.3 10.3L15 12l-1.7 1.7"/>', 'Bent wood made straight', '矫直的弯木'],
  hanfei: ['<path d="M4 4h8.5v8c0 4-4.25 6-4.25 6S4 16 4 12zM20.5 3L12 21M20.5 3l-3.2 1 2.2 2.2z"/>', 'Spear and shield', '矛与盾'],
  huineng: ['<path d="M12 3c5 3 8 7 8 10.5 0 3-3 5-8 5s-8-2-8-5C4 10 7 6 12 3zM12 3v18.5"/>', 'The bodhi leaf', '菩提叶'],
  zhuxi: ['<ellipse cx="12" cy="16" rx="9" ry="4"/><path d="M12 3v7.5M9.5 8L12 10.5 14.5 8"/>', 'The living spring', '源头活水'],
  wangyangming: ['<path d="M9 21.5V3M15 21.5V8M7.5 8.5h3M7.5 14.5h3M13.5 13.5h3M13.5 18.5h3M15 8c2-2 4-2 6-1M9 5c-2-2-4-2-6-1"/>', 'The bamboo', '竹子'],
  hushi: ['<circle cx="10" cy="10" r="6"/><path d="M14.5 14.5L21 21"/>', 'The magnifying glass', '放大镜'],
  fengyoulan: ['<path d="M3.5 20.5h17M6 15.5h12M8.5 10.5h7M10.5 5.5h3"/>', 'Four levels', '四重境界'],
  buddha: ['<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="1.6"/><path d="M12 3.5v6.9M12 13.6v6.9M3.5 12h6.9M13.6 12h6.9M6 6l4.9 4.9M13.1 13.1L18 18M6 18l4.9-4.9M13.1 10.9L18 6"/>', 'The wheel', '法轮'],
  nagarjuna: ['<circle cx="12" cy="12" r="8.5" stroke-dasharray="2.6 3.2"/>', 'The empty circle', '空的圆'],
  shankara: [`<path d="M3 18c0-4 4-4 4-8s4-4 4 0 4 4 4 0 3.5-4 5-1"/>${dot(20.4, 8.6, .9)}`, 'The rope taken for a snake', '被当成蛇的绳子'],
  gandhi: ['<circle cx="9" cy="11" r="6"/><path d="M9 5v12M3 11h12M4.8 6.8l8.4 8.4M4.8 15.2l8.4-8.4M15 11h6M21 8v6M4 21h17"/>', 'The spinning wheel', '纺车'],
  dogen: ['<path d="M12 3s6.5 7 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 10 12 3 12 3z"/><circle cx="12" cy="14.5" r="2.4" fill="currentColor"/>', 'The moon in a dewdrop', '露珠里的月亮'],
  nishida: ['<rect x="3.5" y="3.5" width="17" height="17"/><circle cx="12" cy="12" r="5"/>', 'The place', '场所'],
  avicenna: ['<circle cx="12" cy="6.5" r="2.2"/><path d="M12 8.700v6M6.5 10.5l5.5 1.7 5.5-1.7M12 14.7l-3.2 4.5M12 14.7l3.2 4.5"/>', 'The floating man', '悬空的人'],
  ghazali: ['<path d="M6 21V10a6 6 0 0 1 12 0v11zM12 11.5c-1.6 2.2-1.6 3.8 0 5 1.6-1.2 1.6-2.8 0-5zM10.3 19h3.4"/>', 'The lamp in the niche', '壁龛里的灯'],
};
V.SIGN = SIGN; V.signName = (t, l) => (SIGN[t.id] ? SIGN[t.id][1 + l] : '');
/* the frame tells the tradition, the light tells the school, the sign is the idea */
const FRAME = { china: '<rect x="7" y="7" width="86" height="86" rx="6"/>', japan: '<circle cx="50" cy="50" r="44"/>', india: '<path d="M31 6h38l25 25v38L69 94H31L6 69V31z"/>',
  islam: '<path d="M50 3l13 16 21-3-3 21 16 13-16 13 3 21-21-3-13 16-13-16-21 3 3-21L3 50l16-13-3-21 21 3z"/>', greek: '<path d="M9 94V46a41 41 0 0 1 82 0v48z"/>', europe: '<path d="M50 5l41 22v46L50 95 9 73V27z"/>' };
V.seal = (t, l, cls = '') => { const c = V.HUES[V.hueOf(t)], sg = SIGN[t.id] ? SIGN[t.id][0] : '';
  return `<svg class="seal ${cls}" viewBox="0 0 100 100" aria-hidden="true"><g fill="${NIGHT}" stroke="${c}" stroke-width="3.2" stroke-linejoin="round">${FRAME[t.trad]}</g><g transform="translate(${t.trad === 'islam' ? '29 29) scale(1.75' : '26.6 26.6) scale(1.95'})" fill="none" stroke="${c}" color="${c}" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">${sg}</g></svg>`; };

/* ---------- the star map: time runs left to right, one band of sky per tradition ---------- */
const STOPS = [[-620, 0], [-200, .25], [300, .33], [1100, .43], [1550, .54], [1800, .74], [2000, 1]];
V.at = y => { for (let i = 1; i < STOPS.length; i++) if (y <= STOPS[i][0]) { const [y0, p0] = STOPS[i - 1], [y1, p1] = STOPS[i]; return p0 + (p1 - p0) * (y - y0) / (y1 - y0); } return 1; };
V.TICKS = [-600, -400, -200, 1, 500, 1000, 1500, 1700, 1800, 1900, 2000];
V.BANDS = ['china', 'japan', 'india', 'islam', 'greek', 'europe'];
V.sky = (T, o = {}) => { const W = 2700, PAD = 90, GAP = o.GAP || 74, ROW = o.ROW || 78, pad = o.pad == null ? 12 : o.pad, off = o.off == null ? 26 : o.off, x = y => PAD + V.at(y) * (W - PAD * 2), pos = {}, bands = []; let y0 = o.top == null ? 30 : o.top;
  for (const b of V.BANDS) { const rows = []; for (const t of T.filter(q => q.trad === b).sort((p, q) => p.y[0] - q.y[0])) { const px = x(t.y[0]); let r = rows.findIndex(last => px - last >= GAP); if (r < 0) { r = rows.length; rows.push(0); } rows[r] = px; pos[t.id] = { x: px, r, b, y: y0 + pad + r * ROW + off }; }
    const h = rows.length * ROW + pad * 2; bands.push({ k: b, y: y0, h }); y0 += h; }
  return { W, H: y0 + 40, x, pos, bands, axis: y0 + 4 }; };

/* ---------- the chart of lives: the star map drawn large ----------
   One ruler of years, a ribbon of dynasties or ages for each tradition, and every thinker a line from birth to death.
   The ruler is uneven on purpose: each stretch below has its own pace, so the crowded centuries get room.
   A stretch is [first year, last year, pixels for one year, years between labelled ticks, years between small ticks]. */
V.lifeScale = now => [[-650, -200, 1.3, 50, 10], [-200, 600, .4, 200, 50], [600, 1200, .6, 100, 25], [1200, 1600, .7, 100, 25], [1600, 1800, 2.1, 50, 10], [1800, Math.ceil((now + 2) / 10) * 10, 3.2, 20, 5]];
/* a guess at how wide a piece of text is drawn, so that lives can be packed without a page to measure on; the page clips anything the guess got wrong */
const tw = (s, px) => { let w = 0; for (const ch of String(s)) w += ch.codePointAt(0) > 0x2E7F ? 1.02 : ch === ' ' ? .3 : /[A-Z—–]/.test(ch) ? .72 : /[mwMW]/.test(ch) ? .86 : /[0-9]/.test(ch) ? .56 : /[iljtfrī.,·'’:;]/.test(ch) ? .36 : .54; return w * px; };
V.tw = tw;
V.lives = (T, o = {}) => { const P = root.PH, l = o.l ? 1 : 0, now = o.now || P.NOW, GUT = o.GUT == null ? 104 : o.GUT, RUL = 42, RIB = 30, ROW = 56, SEAL = 34, S = V.lifeScale(now), Y0 = S[0][0], Y1 = S[S.length - 1][1], offs = [];
  let end = GUT + 36; for (const s of S) { offs.push(end); end += (s[1] - s[0]) * s[2]; } const W = Math.round(end + 70);
  const x = y => { if (y <= Y0) return offs[0]; for (let i = 0; i < S.length; i++) if (y <= S[i][1]) return offs[i] + (y - S[i][0]) * S[i][2]; return end; };
  const year = px => { if (px <= offs[0]) return Y0; for (let i = 0; i < S.length; i++) { const w = (S[i][1] - S[i][0]) * S[i][2]; if (px <= offs[i] + w) return S[i][0] + (px - offs[i]) / S[i][2]; } return Y1; };
  /* ticks: there is no year 0, so the tick there is the year 1, the turn from BCE to CE; a label too close to the one before it is left out */
  const ticks = []; let last = -1e9;
  S.forEach((s, i) => { for (let y = s[0]; i === S.length - 1 ? y <= s[1] : y < s[1]; y += s[4]) { const px = x(y), big = y % s[3] === 0 && px - last >= 58; if (big) last = px; ticks.push({ y: y || 1, x: px, big, turn: !y, edge: y === s[0] && i > 0 }); } });
  const pos = {}, bands = []; let top = RUL;
  for (const k of V.BANDS) { const rows = [], segs = []; let prev = Y0, n = 0;
    /* a period starts where the one before it ended, when the two overlap by convention */
    for (const q of P.PERIODS[k]) { const a = Math.max(q[1], prev), b = Math.min(q[2] == null ? now : q[2], Y1); if (b <= a) continue; prev = b; const w = x(b) - x(a), yrs = P.span(q[1], q[2], l, q[5]), fit = [[3, 1], [4, 1], [3, 0], [4, 0]].find(([f, y]) => tw(q[f][l], 12) * 1.04 + (y ? tw(yrs, 10.5) * 1.12 + 20 : 8) <= w);
      segs.push({ id: k + ':' + q[0], q, a, b, x: x(a), w, alt: n++ % 2, name: fit ? q[fit[0]][l] : '', yrs, showYrs: !!(fit && fit[1]) }); }
    for (const t of T.filter(q => q.trad === k).sort((p, q) => p.y[0] - q.y[0])) { const x0 = x(t.y[0]), x1 = x(t.y[1] == null ? now : t.y[1]), text = [V.short(t, l), t.y[1] == null ? (l ? `${t.y[0]}年生` : `born ${t.y[0]}`) : P.span(t.y[0], t.y[1], l, t.approx), P.livedText(t, l, now)];
      const lw = Math.ceil(SEAL + 7 + Math.max(tw(text[0], 14) * 1.06, tw(text[1], 10.5) * 1.14, tw(text[2], 11.5) * 1.06 + 13) + 6), w = Math.max(x1 - x0, lw);
      let r = rows.findIndex(e => x0 - e >= 12); if (r < 0) { r = rows.length; rows.push(0); } rows[r] = x0 + w;
      pos[t.id] = { x: x0, x1, len: x1 - x0, w, lw, r, b: k, y: top + RIB + 8 + r * ROW, text }; pos[t.id].cx = x0 + SEAL / 2; pos[t.id].cy = pos[t.id].y + SEAL / 2 + 2; }
    const h = RIB + 8 + rows.length * ROW + 6; bands.push({ k, y: top, h, rows: rows.length, segs }); top += h; }
  return { W, H: top, GUT, RUL, RIB, ROW, SEAL, Y0, Y1, now, x, year, ticks, bands, pos, scale: S }; };

/* ---------- a plate for each thought experiment ---------- */
const stars = () => !STARS ? '' : [[22, 18], [64, 40], [118, 14], [171, 30], [226, 12], [287, 26], [304, 60], [12, 70], [250, 48], [92, 58]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? .8 : 1.3}" fill="${INK}" opacity="${i % 2 ? .35 : .6}"/>`).join('');
const svg = (inner, bg = SKY) => `<svg class="scene" viewBox="0 0 320 200" style="background:${bg}" role="img">${stars()}${inner}</svg>`;
const man = (x, y, c = INK, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><circle r="7" cy="-22"/><path d="M-8-13h16l3 30h-22z"/></g>`;
const S = {};
S.trolley = s => { const tw = s && s.tw, side = s && s.o === 0 && !tw, st = on => `stroke="${on ? OCHRE : INK}" stroke-width="${on ? 6 : 3.5}" fill="none" stroke-linecap="round" ${on ? '' : 'opacity=".75"'}`;
  return svg(`<path d="M10 92H310" ${st(!side)}/>${tw ? `<path d="M120 40h90" stroke="${WOOD}" stroke-width="8"/><path d="M124 40v52M206 40v52" stroke="${WOOD}" stroke-width="4"/>${man(150, 30, BLUE, 1.25)}${man(178, 33, INK, .8)}` : `<path d="M130 92q50 0 78 52h102" ${st(side)}/>${man(292, 132, BLUE)}<path d="M130 112l${side ? 16 : -16} 22" stroke="${OCHRE}" stroke-width="5" stroke-linecap="round"/><circle cx="130" cy="112" r="6" fill="${INK}"/>`}
    <g class="tram"><rect x="18" y="62" width="62" height="30" rx="5" fill="${RED}"/><rect x="26" y="68" width="14" height="10" fill="${NIGHT}"/><rect x="46" y="68" width="14" height="10" fill="${NIGHT}"/><circle cx="32" cy="94" r="5" fill="${INK}"/><circle cx="66" cy="94" r="5" fill="${INK}"/></g>
    ${[0, 1, 2, 3, 4].map(i => man(236 + i * 15, 80, INK, .8)).join('')}`); };
S.cave = () => svg(`<path d="M0 200V60q40-50 110-40 90 12 120 60 40 60 90 40v80z" fill="${C1}"/><rect x="14" y="52" width="92" height="120" fill="${C2}"/>
  <g fill="${SH}" class="shadows"><path d="M28 150l14-40 14 40z"/><circle cx="72" cy="108" r="13"/><rect x="60" y="126" width="24" height="26"/></g>
  ${man(140, 160, PRIS, .9)}${man(162, 160, PRIS, .9)}${man(184, 160, PRIS, .9)}<path d="M128 172h70" stroke="${OCHRE}" stroke-width="3" stroke-dasharray="4 4"/>
  <g class="fire"><path d="M236 172q-14-22 4-44 4 16 14 20 2-12-2-22 22 18 12 46z" fill="${OCHRE}"/><path d="M244 172q-6-12 4-22 8 12 2 22z" fill="${RED}"/></g>
  <circle cx="290" cy="34" r="22" fill="${PAPER}"/><path d="M262 78l20-22" stroke="${PAPER}" stroke-width="3" stroke-dasharray="3 5"/>`, C0);
const hull = (n, sw = 1.6) => Array.from({ length: 12 }, (_, i) => { const r = Math.floor(i / 4), c = i % 4, x = 62 + r * 14 + c * (49 - r * 7), w = 47 - r * 7; return `<rect class="plank" data-pl="${i}" x="${x}" y="${100 + r * 17}" width="${w}" height="15" rx="2" fill="${i < n ? OCHRE : WOOD}" stroke="${NIGHT}" stroke-width="${sw}"/>`; }).join('');
S.ship = s => { const n = (s && s.n) || 0, old = s && s.tw; return svg(`<path d="M0 150h320v50H0z" fill="${DEEP}"/><path d="M0 150q20-6 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0" fill="none" stroke="${BLUE}" stroke-width="1.5" opacity=".6"/><path d="M160 22v76" stroke="${INK}" stroke-width="4"/><path d="M164 26l64 62h-64z" fill="${PAPER}"/><path d="M156 34l-44 54h44z" fill="${RED}"/>
  ${hull(n)}${old ? `<g transform="translate(232 112) scale(.42)"><path d="M160 22v76" stroke="${INK}" stroke-width="7"/><path d="M164 26l64 62h-64z" fill="${PAPER}"/>${hull(0, 3)}</g>` : ''}
  <text x="12" y="188" font-size="13" font-weight="700" fill="${INK}" font-family="ui-monospace,Menlo,monospace">${n}/12</text>`); };
S.butterfly = () => svg(`<path d="M0 150h320v50H0z" fill="${GROUND}"/><g fill="${INK}"><rect x="34" y="128" width="96" height="26" rx="13"/><circle cx="34" cy="132" r="14"/></g><text x="60" y="112" font-size="20" font-weight="800" fill="${INK}" class="zz">z</text><text x="78" y="94" font-size="15" font-weight="800" fill="${INK}" class="zz">z</text>
  <path d="M96 100q60-80 140-40" fill="none" stroke="${INK}" stroke-width="1.5" stroke-dasharray="3 6" opacity=".7"/><g class="fly" transform="translate(246 58)"><path d="M0 0q-34-40-40-4 2 26 40 4z" fill="${PLUM}"/><path d="M0 0q34-40 40-4-2 26-40 4z" fill="${OCHRE}"/><path d="M0 0q-22 26-26 8 8-14 26-8z" fill="${RED}"/><path d="M0 0q22 26 26 8-8-14-26-8z" fill="${RED}"/><path d="M0-10v24" stroke="${INK}" stroke-width="3" stroke-linecap="round"/></g>`);
S.well = () => svg(`<path d="M0 132h320v68H0z" fill="${GROUND}"/><ellipse cx="226" cy="140" rx="54" ry="20" fill="${SCREEN}"/><ellipse cx="226" cy="140" rx="54" ry="20" fill="none" stroke="${RIM}" stroke-width="9"/>${man(150, 128, RED, .55)}<path d="M162 126h18" stroke="${INK}" stroke-width="2.5" stroke-dasharray="3 4"/>${man(58, 128, INK, 1.3)}<path d="M82 96l14-10M84 108h16M82 120l14 10" stroke="${OCHRE}" stroke-width="3.5" stroke-linecap="round"/>`);
S.machine = s => { const on = !s || s.o == null || s.o === 0; return svg(`<rect x="24" y="26" width="120" height="150" rx="16" fill="${TANK}" stroke="${BLUE}" stroke-width="2.5"/><g opacity="${on ? 1 : .25}"><circle cx="84" cy="74" r="13" fill="${INK}"/><rect x="72" y="90" width="24" height="52" rx="10" fill="${INK}"/></g><path d="M84 60q0-34 70-34h60" fill="none" stroke="${on ? RED : INK}" stroke-width="3"/><rect x="204" y="16" width="96" height="70" rx="8" fill="${SCREEN}" stroke="${INK}" stroke-width="1.5"/>
  <g class="dream" opacity="${on ? 1 : .2}"><circle cx="228" cy="50" r="12" fill="${OCHRE}"/><path d="M246 64l12-26 12 26z" fill="${RED}"/><rect x="274" y="38" width="18" height="18" fill="${TEAL}"/></g>${on ? '' : man(250, 160, INK, 1.1)}<path d="M160 176h150" stroke="${INK}" stroke-width="2" opacity=".7"/>`); };
const SOC = [[1, 3, 6, 12, 40], [5, 7, 9, 12, 18], [6, 6, 6, 6, 6]]; V.SOC = SOC;
S.veil = s => svg(SOC.map((b, k) => { const x0 = 16 + k * 102, pick = s && s.o === k; return `<rect x="${x0 - 6}" y="14" width="96" height="172" rx="4" fill="${pick ? TANK : 'none'}" stroke="${pick ? OCHRE : INK}" stroke-width="${pick ? 2.5 : 1}" ${pick ? '' : 'opacity=".55"'}/><text x="${x0 + 2}" y="36" font-size="19" font-weight="700" fill="${INK}" font-family="Georgia,serif">${'ABC'[k]}</text>
  ${b.map((v, i) => `<rect x="${x0 + 4 + i * 16}" y="${172 - v * 3.2}" width="12" height="${v * 3.2}" fill="${s && s.lot === i && pick ? OCHRE : [BLUE, RED, JADE][k]}" opacity="${s && s.lot != null && pick && s.lot !== i ? .3 : 1}"/>`).join('')}<line x1="${x0}" x2="${x0 + 84}" y1="172" y2="172" stroke="${INK}" stroke-width="1.5"/>`; }).join(''));
S.ring = () => svg(`${man(96, 128, 'none', 2.2).replace('fill="none"', `fill="none" stroke="${INK}" stroke-width="1" stroke-dasharray="3 3"`)}<circle cx="132" cy="120" r="13" fill="none" stroke="${OCHRE}" stroke-width="6"/><path d="M214 92l14 22 16-30 16 30 14-22v48h-60z" fill="${OCHRE}"/><rect x="204" y="140" width="80" height="34" fill="${PLUM}"/><path d="M0 174h320" stroke="${INK}" stroke-width="2" opacity=".7"/>`);
S.pond = () => svg(`<ellipse cx="110" cy="142" rx="92" ry="34" fill="${POND}"/><circle cx="118" cy="134" r="9" fill="${PAPER}"/><path d="M106 130l-8-16M130 130l8-16" stroke="${PAPER}" stroke-width="4" stroke-linecap="round"/>${man(36, 104, INK, 1.1)}<path d="M26 128h10v8H22zM40 128h10v8H36z" fill="${RED}"/>
  <path d="M206 20v160" stroke="${INK}" stroke-width="1.5" stroke-dasharray="4 6" opacity=".6"/><circle cx="264" cy="96" r="36" fill="none" stroke="${INK}" stroke-width="2"/><path d="M228 96h72M264 60q-22 36 0 72M264 60q22 36 0 72" fill="none" stroke="${INK}" stroke-width="1.5"/><circle cx="276" cy="84" r="6" fill="${RED}"/>`);
S.room = () => svg(`<rect x="70" y="26" width="180" height="150" fill="${ROOM}" stroke="${INK}" stroke-width="3"/><rect x="62" y="92" width="16" height="16" fill="${NIGHT}" stroke="${INK}" stroke-width="1.5"/><rect x="242" y="92" width="16" height="16" fill="${NIGHT}" stroke="${INK}" stroke-width="1.5"/>${man(160, 132, INK, 1.3)}<rect x="176" y="118" width="44" height="34" fill="${RED}"/><path d="M198 118v34" stroke="${NIGHT}" stroke-width="2"/>
  <text x="8" y="106" font-size="19" font-weight="800" fill="${BLUE}" font-family="'Songti SC',serif">你好</text><path d="M48 100h12" stroke="${BLUE}" stroke-width="2.5"/><text x="270" y="106" font-size="19" font-weight="800" fill="${JADE}" font-family="'Songti SC',serif">很好</text><path d="M258 100h10" stroke="${JADE}" stroke-width="2.5"/><text x="152" y="64" font-size="26" font-weight="800" fill="${OCHRE}">?</text>`);
S.chariot = () => svg(`<g fill="none" stroke="${INK}" stroke-width="3.5"><circle cx="70" cy="126" r="38"/><circle cx="252" cy="126" r="38"/></g><g stroke="${INK}" stroke-width="2">${[0, 45, 90, 135].map(a => `<path d="M70 88v76" transform="rotate(${a} 70 126)"/><path d="M252 88v76" transform="rotate(${a} 252 126)"/>`).join('')}</g><path d="M124 132h74" stroke="${WOOD}" stroke-width="7" stroke-linecap="round"/><rect x="118" y="50" width="86" height="48" rx="6" fill="${RED}"/><path d="M212 36l76-18" stroke="${WOOD}" stroke-width="6" stroke-linecap="round"/>
  <g stroke="${OCHRE}" stroke-width="1.5" stroke-dasharray="3 4"><path d="M108 126h14M200 132h14M161 100v24M206 60l8-14"/></g>`);
S.sisyphus = () => svg(`<path d="M0 200L210 30l110 170z" fill="${HILL}"/><path d="M210 30l40 62-30-8-22 20z" fill="${PAPER}" opacity=".35"/><g class="rock"><circle cx="118" cy="94" r="24" fill="${OCHRE}"/><circle cx="110" cy="86" r="5" fill="${CLAY}"/></g>${man(76, 140, INK, 1.2).replace('<g', '<g class="pusher"')}`);
S.nature = () => svg(`<path d="M0 150h320v50H0z" fill="${GROUND}"/>${[40, 140, 240].map((x, i) => `<path d="M${x} 150v-36l22-22 22 22v36z" fill="${[OCHRE, RED, BLUE][i]}"/>${man(x + 62, 150, INK, .8)}`).join('')}<circle cx="160" cy="40" r="22" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="5 5"/><text x="152" y="50" font-size="28" font-weight="800" fill="${OCHRE}">?</text>`);
S.sheep = () => svg(`<path d="M0 156h320v44H0z" fill="${GROUND}"/><g><ellipse cx="226" cy="128" rx="36" ry="24" fill="${PAPER}"/><circle cx="266" cy="116" r="12" fill="${RIM}"/><path d="M206 150v14M244 150v14" stroke="${INK}" stroke-width="4"/></g>${man(70, 140, INK, 1.5)}${man(120, 146, RED, 1)}<path d="M150 80v76M300 80v76M150 100h150M150 130h150" stroke="${WOOD}" stroke-width="3" opacity=".7"/>`);
V.scene = (id, s) => (S[id] ? S[id](s) : svg(''));
V.SCENES = Object.keys(S);

/* seven leanings as a constellation; v are raw sums, drawn against the largest */
V.radar = (v, dims, l) => { const n = dims.length, m = Math.max(1, ...v), pt = (i, r) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [150 + Math.cos(a) * r, 128 + Math.sin(a) * r]; }, poly = r => dims.map((_, i) => pt(i, r).map(x => x.toFixed(1)).join(',')).join(' '), PT = dims.map((_, i) => pt(i, 8 + 82 * v[i] / m));
  return `<svg class="radar" viewBox="0 0 300 256" role="img">${[30, 60, 90].map(r => `<polygon points="${poly(r)}" fill="none" stroke="currentColor" stroke-width=".8" opacity=".22"/>`).join('')}${dims.map((_, i) => { const [x, y] = pt(i, 90); return `<line x1="150" y1="128" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="currentColor" stroke-width=".8" opacity=".22"/>`; }).join('')}
  <polygon points="${PT.map(p => p.map(x => x.toFixed(1)).join(',')).join(' ')}" fill="${OCHRE}" fill-opacity=".28" stroke="${OCHRE}" stroke-width="2" stroke-linejoin="round"/>${PT.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.4" fill="${OCHRE}"/>`).join('')}
  ${dims.map((d, i) => { const [x, y] = pt(i, 112); return `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="${Math.abs(x - 150) < 12 ? 'middle' : x < 150 ? 'end' : 'start'}" font-size="12" fill="currentColor">${d.n[l]}</text>`; }).join('')}</svg>`; };
if (typeof module !== 'undefined') module.exports = V; else root.VIEW = V;
})(typeof window !== 'undefined' ? window : globalThis);
