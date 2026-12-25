/* Think Again: the engine. No DOM here, so it runs in node for the tests.
   It joins the content files and builds every quiz question from them, with rules that keep questions fair:
   a wrong option is never a thinker of the same school, a teacher or a pupil, and never a neighbouring idea. */
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && typeof window === 'undefined';
const get = (name, file, key) => (typeof root[name] !== 'undefined' ? root[name] : node ? (key ? require(file)[key] : require(file)) : null);
const W1 = typeof THINKERS_W1 !== 'undefined' ? THINKERS_W1 : get('THINKERS_W1', './thinkers-west1.js');
const W2 = typeof THINKERS_W2 !== 'undefined' ? THINKERS_W2 : get('THINKERS_W2', './thinkers-west2.js');
const EA = typeof THINKERS_E !== 'undefined' ? THINKERS_E : get('THINKERS_E', './thinkers-east.js');
const ID = typeof IDEAS !== 'undefined' ? IDEAS : get('IDEAS', './ideas.js', 'IDEAS');
const SC = typeof SCHOOLS !== 'undefined' ? SCHOOLS : get('SCHOOLS', './ideas.js', 'SCHOOLS');
const LB = root.LABS || (node ? require('./labs.js') : null);
const AK = typeof ASK !== 'undefined' ? ASK : get('ASK', './ask.js');
/* stories: optional while they are being written, so a missing file is an empty list */
const opt = file => { if (!node) return []; try { return require(file); } catch (e) { if (e.code === 'MODULE_NOT_FOUND') return []; throw e; } };
const SW1 = typeof STORIES_W1 !== 'undefined' ? STORIES_W1 : opt('./stories-west1.js'), SW2 = typeof STORIES_W2 !== 'undefined' ? STORIES_W2 : opt('./stories-west2.js'), SEA = typeof STORIES_E !== 'undefined' ? STORIES_E : opt('./stories-east.js');

const P = { T: [...W1, ...W2, ...EA], IDEAS: ID, SCHOOLS: SC, LABS: LB };
const tById = Object.fromEntries(P.T.map(t => [t.id, t])), iById = Object.fromEntries(ID.map(i => [i.id, i])), sById = Object.fromEntries(SC.map(s => [s.id, s]));
P.t = id => tById[id]; P.idea = id => iById[id]; P.school = id => sById[id]; P.lab = id => LB.LIST.find(x => x.id === id); P.journey = id => LB.JOURNEYS.find(x => x.id === id);

P.TRADS = { china: { n: ['China', '中国'], side: 'east', hue: 0 }, india: { n: ['India', '印度'], side: 'east', hue: 5 }, japan: { n: ['Japan', '日本'], side: 'east', hue: 6 }, islam: { n: ['Islamic world', '伊斯兰世界'], side: 'east', hue: 2 },
  greek: { n: ['Ancient Greece and Rome', '古希腊罗马'], side: 'west', hue: 1 }, europe: { n: ['Europe and America', '欧美'], side: 'west', hue: 4 } };
P.ERAS = { ancient: { n: ['Ancient', '古代'], r: ['before 500 CE', '公元500年以前'] }, medieval: { n: ['Medieval', '中古'], r: ['500 to 1500', '500—1500年'] }, early: { n: ['Early modern', '近代早期'], r: ['1500 to 1800', '1500—1800年'] }, modern: { n: ['19th century', '19世纪'], r: ['1800 to 1900', '1800—1900年'] }, now: { n: ['20th century to today', '20世纪至今'], r: ['since 1900', '1900年以来'] } };
P.AREAS = { ethics: ['Ethics', '伦理'], knowledge: ['Knowledge', '知识'], reality: ['Reality', '实在'], self: ['Self and mind', '自我与心灵'], society: ['Society', '社会与政治'], meaning: ['Meaning', '人生意义'], logic: ['Logic', '逻辑'] };
P.side = t => P.TRADS[t.trad].side;

/* ---------- the age each thinker lived in ----------
   One row of periods for each tradition, in order of time: [key, first year, last year (null: still going), [English, 中文], [short English, 短中文], rough dates].
   For China and Japan these are the dynasties and reign periods; elsewhere they are the names historians usually give the age.
   The years are the common textbook ones. Every border is a convention, and the earliest are rough. */
P.PERIODS = {
  china: [['chunqiu', -770, -476, ['Spring and Autumn period', '春秋时期'], ['Spring and Autumn', '春秋']], ['zhanguo', -475, -221, ['Warring States period', '战国时期'], ['Warring States', '战国']], ['qin', -221, -207, ['Qin dynasty', '秦朝'], ['Qin', '秦']], ['han', -202, 220, ['Han dynasty', '汉朝'], ['Han', '汉']],
    ['weijin', 220, 589, ['Wei, Jin, Northern and Southern dynasties', '魏晋南北朝'], ['Six Dynasties', '魏晋南北朝']], ['sui', 581, 618, ['Sui dynasty', '隋朝'], ['Sui', '隋']], ['tang', 618, 907, ['Tang dynasty', '唐朝'], ['Tang', '唐']], ['wudai', 907, 960, ['Five Dynasties and Ten Kingdoms', '五代十国'], ['Five Dynasties', '五代']],
    ['beisong', 960, 1127, ['Northern Song dynasty', '北宋'], ['Northern Song', '北宋']], ['nansong', 1127, 1279, ['Southern Song dynasty', '南宋'], ['Southern Song', '南宋']], ['yuan', 1271, 1368, ['Yuan dynasty', '元朝'], ['Yuan', '元']], ['ming', 1368, 1644, ['Ming dynasty', '明朝'], ['Ming', '明']], ['qing', 1644, 1912, ['Qing dynasty', '清朝'], ['Qing', '清']],
    ['minguo', 1912, 1949, ['Republican era', '民国时期'], ['Republic', '民国']], ['dangdai', 1949, null, ['Contemporary China', '当代'], ['Contemporary', '当代']]],
  japan: [['jomon', -14000, -300, ['Jōmon period', '绳文时代'], ['Jōmon', '绳文'], 1], ['yayoi', -300, 250, ['Yayoi period', '弥生时代'], ['Yayoi', '弥生'], 1], ['kofun', 250, 538, ['Kofun period', '古坟时代'], ['Kofun', '古坟'], 1], ['asuka', 538, 710, ['Asuka period', '飞鸟时代'], ['Asuka', '飞鸟']], ['nara', 710, 794, ['Nara period', '奈良时代'], ['Nara', '奈良']],
    ['heian', 794, 1185, ['Heian period', '平安时代'], ['Heian', '平安']], ['kamakura', 1185, 1333, ['Kamakura period', '镰仓时代'], ['Kamakura', '镰仓']], ['muromachi', 1336, 1573, ['Muromachi period', '室町时代'], ['Muromachi', '室町']], ['azuchi', 1573, 1603, ['Azuchi-Momoyama period', '安土桃山时代'], ['Azuchi-Momoyama', '安土桃山']],
    ['edo', 1603, 1868, ['Edo period', '江户时代'], ['Edo', '江户']], ['meiji', 1868, 1912, ['Meiji era', '明治时代'], ['Meiji', '明治']], ['taisho', 1912, 1926, ['Taishō era', '大正时代'], ['Taishō', '大正']], ['showa', 1926, 1989, ['Shōwa era', '昭和时代'], ['Shōwa', '昭和']], ['heisei', 1989, 2019, ['Heisei era', '平成时代'], ['Heisei', '平成']], ['reiwa', 2019, null, ['Reiwa era', '令和时代'], ['Reiwa', '令和']]],
  india: [['vedic', -1500, -600, ['Vedic period', '吠陀时代'], ['Vedic', '吠陀'], 1], ['janapada', -600, -322, ['Mahajanapadas, the sixteen great states', '十六雄国时期'], ['Sixteen great states', '十六雄国'], 1], ['maurya', -322, -185, ['Maurya Empire', '孔雀王朝'], ['Maurya', '孔雀王朝']],
    ['kushan', -185, 320, ['Shunga, Satavahana and Kushan kingdoms', '巽伽、百乘与贵霜诸王朝'], ['Satavahana and Kushan', '百乘与贵霜']], ['gupta', 320, 550, ['Gupta Empire', '笈多王朝'], ['Gupta', '笈多王朝']], ['regional', 550, 1206, ['Early medieval kingdoms', '中古早期诸王国'], ['Early medieval kingdoms', '中古诸王国']],
    ['delhi', 1206, 1526, ['Delhi Sultanate', '德里苏丹国'], ['Delhi Sultanate', '德里苏丹国']], ['mughal', 1526, 1857, ['Mughal Empire', '莫卧儿帝国'], ['Mughal', '莫卧儿']], ['raj', 1858, 1947, ['British India', '英属印度'], ['British India', '英属印度']], ['free', 1947, null, ['Independent India', '独立后的印度'], ['Independent India', '独立以后']]],
  islam: [['rashidun', 632, 661, ['Rashidun Caliphate', '正统哈里发时期'], ['Rashidun', '正统哈里发']], ['umayyad', 661, 750, ['Umayyad Caliphate', '倭马亚王朝'], ['Umayyad', '倭马亚']], ['abbasid', 750, 1258, ['Abbasid Caliphate', '阿拔斯王朝'], ['Abbasid Caliphate', '阿拔斯王朝']],
    ['mamluk', 1258, 1517, ['Ilkhanate and Mamluk era', '伊儿汗国与马穆鲁克时期'], ['Ilkhanate and Mamluk', '伊儿汗与马穆鲁克']], ['ottoman', 1517, 1922, ['Ottoman, Safavid and Mughal empires', '奥斯曼、萨法维与莫卧儿帝国'], ['Ottoman era', '奥斯曼时期']], ['states', 1922, null, ['Modern states', '现代诸国'], ['Modern states', '现代诸国']]],
  greek: [['archaic', -800, -480, ['Archaic Greece', '希腊古风时期'], ['Archaic Greece', '古风时期'], 1], ['classical', -480, -323, ['Classical Greece', '希腊古典时期'], ['Classical Greece', '古典时期']], ['hellenistic', -323, -30, ['Hellenistic period', '希腊化时期'], ['Hellenistic', '希腊化时期']], ['rome', -27, 476, ['Roman Empire', '罗马帝国'], ['Roman Empire', '罗马帝国']]],
  europe: [['rome', -27, 476, ['Roman Empire', '罗马帝国'], ['Roman Empire', '罗马帝国']], ['medieval', 476, 1400, ['Middle Ages', '中世纪'], ['Middle Ages', '中世纪']], ['renaissance', 1400, 1600, ['Renaissance', '文艺复兴时期'], ['Renaissance', '文艺复兴']], ['science', 1600, 1700, ['Scientific Revolution', '科学革命时代'], ['Scientific Revolution', '科学革命']],
    ['enlight', 1700, 1789, ['Age of Enlightenment', '启蒙时代'], ['Enlightenment', '启蒙时代']], ['industry', 1789, 1914, ['Age of revolution and industry', '革命与工业时代'], ['Revolution and industry', '革命与工业']], ['wars', 1914, 1945, ['The two world wars', '两次世界大战时期'], ['World wars', '两次大战']],
    ['coldwar', 1945, 1991, ['Cold War', '冷战时期'], ['Cold War', '冷战']], ['after', 1991, null, ['After the Cold War', '冷战之后'], ['Post-Cold War', '冷战之后']]] };
P.NOW = new Date().getFullYear();
/* which periods a life touched (all), and which it was mostly lived in (main): the ones that hold a quarter or more of the grown-up years */
P.lived = (t, now = P.NOW) => { const b = t.y[0], d = t.y[1] == null ? now : t.y[1], ov = (q, lo, hi) => Math.max(0, Math.min(hi, q[2] == null ? now : q[2]) - Math.max(lo, q[1]));
  const all = P.PERIODS[t.trad].filter(q => ov(q, b, d) > 0), lo = Math.min(b + 18, d - 1), main = all.filter(q => ov(q, lo, d) >= (d - lo) * .25);
  return { all, main: main.length ? main : all.slice().sort((p, q) => ov(q, lo, d) - ov(p, lo, d)).slice(0, 1) }; };
P.livedText = (t, l, now, full) => { const m = P.lived(t, now).main, n = q => q[full ? 3 : 4][l]; return m.length > 1 ? `${n(m[0])}${l ? '至' : ' to '}${n(m[m.length - 1])}` : n(m[0]); };

/* ---------- small tools ---------- */
P.rng = seed => { let s = (Math.imul((seed | 0) ^ 0x9E3779B9, 2654435761) >>> 0) || 1; const R = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  for (let i = 0; i < 8; i++) R(); R.int = n => Math.floor(R() * n); R.pick = a => a[R.int(a.length)]; R.shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = R.int(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; }; R.take = (a, n) => R.shuffle(a).slice(0, n); return R; };
const yr = (y, l) => (y < 0 ? (l ? `前${-y}` : `${-y} BCE`) : String(y));
/* a span of years, written short: for the ruler, the periods and the life lines of the star map */
P.span = (a, b, l, rough) => { const c = rough ? (l ? '约' : 'c. ') : ''; if (b == null) return l ? `${a}年至今` : `since ${a}`;
  if (l) return `${c}${yr(a, 1)}—${yr(b, 1)}`; return a < 0 && b < 0 ? `${c}${-a}–${-b} BCE` : `${c}${yr(a, 0)}–${b}${a < 0 ? ' CE' : ''}`; };
P.years = (t, l) => { const [b, d] = t.y, c = t.approx ? (l ? '约' : 'c. ') : ''; if (d == null) return l ? `${b}年生` : `born ${b}`;
  if (l) return `${c}${b < 0 ? '公元' : ''}${yr(b, 1)}—${yr(d, 1)}年`; return b < 0 && d < 0 ? `${c}${-b}–${-d} BCE` : `${c}${yr(b, 0)}–${yr(d, 0)}${b < 0 ? ' CE' : ''}`; };
P.century = (y, l) => { const c = Math.floor((Math.abs(y) - (y < 0 ? 1 : 0)) / 100) + 1; return l ? `${y < 0 ? '公元前' : ''}${c}世纪` : `${c}${[, 'st', 'nd', 'rd'][c % 10 > 3 || (c % 100 > 10 && c % 100 < 14) ? 0 : c % 10] || 'th'} century${y < 0 ? ' BCE' : ''}`; };

/* ---------- what counts as "too close" for a wrong option ---------- */
const KIN = [['confucian', 'neoconfucian', 'newconfucian'], ['buddhist', 'zen', 'kyoto'], ['contract', 'political', 'renaissance'], ['empiricist', 'pragmatist', 'analytic'], ['rationalist', 'idealist'], ['stoic', 'cynic'], ['utilitarian', 'empiricist'], ['classical', 'presocratic'], ['christian', 'islamic'], ['existentialist', 'poststructural']];
P.kinSchool = (a, b) => a === b || KIN.some(k => k.includes(a) && k.includes(b));
/* also too close: the two halves of an East-West pair, since they are paired for holding the same thought */
P.near = (a, b) => a.id === b.id || P.kinSchool(a.school, b.school) || a.from.includes(b.id) || b.from.includes(a.id) || LB.PAIRS.some(p => (p[0] === a.id && p[1] === b.id) || (p[0] === b.id && p[1] === a.id));
const CLOSE = ['no-self bundle-theory emptiness impermanence dependent-origination', 'rationalism idealism cogito theory-of-forms mind-body-dualism', 'utilitarianism universal-love harm-principle', 'state-of-nature social-contract general-will natural-rights veil-of-ignorance', 'human-nature-good liangzhi ren golden-rule', 'human-nature-bad rule-by-law li-ritual', 'virtue-ethics golden-mean eudaimonia ren', 'ataraxia dichotomy-of-control wu-wei xiaoyao', 'existence-precedes-essence bad-faith the-absurd leap-of-faith will-to-power eternal-return', 'empiricism tabula-rasa problem-of-induction skepticism falsification pragmatism', 'dao yin-yang li-qi dialectic wu-wei', 'brahman-atman idealism emptiness', 'materialism historical-materialism alienation', 'ahimsa satyagraha', 'sudden-enlightenment liangzhi unity-of-knowledge-and-action', 'syllogism thought-experiment socratic-method', 'mandate-of-heaven rectification-of-names li-ritual', 'categorical-imperative golden-rule', 'banality-of-evil power-knowledge', 'language-games rectification-of-names', 'four-noble-truths no-self impermanence'].map(s => s.split(' '));
P.closeIdea = (a, b) => a.id === b.id || CLOSE.some(c => c.includes(a.id) && c.includes(b.id)) || (a.school && a.school === b.school) || a.by.some(x => b.by.includes(x));

const withAnswer = (R, right, wrong) => { const opts = R.shuffle([right, ...wrong]); return { opts, a: opts.indexOf(right) }; };
function others(R, t, pool, n = 3) { let c = R.shuffle(pool.filter(x => !P.near(t, x))); if (c.length < n) c = R.shuffle(P.T.filter(x => !P.near(t, x)));
  const out = []; for (const x of c) { if (out.length >= n) break; if (!out.some(o => o.school === x.school)) out.push(x); } for (const x of c) { if (out.length >= n) break; if (!out.includes(x)) out.push(x); } return out; }

/* ---------- question builders: each takes a random source R and returns one item ---------- */
const Q = {};
/* a claim, in the thinker's voice: who holds it? */
/* whose story is this? the teaser never names the thinker */
Q.story = (R, pool) => { const src = pool && pool.length ? P.STORIES.filter(x => pool.includes(x.by)) : P.STORIES; if (!src.length) return null; const st = R.pick(src), t = P.t(st.by); return { k: 'story', t: t.id, s: st.id, ...withAnswer(R, t.id, others(R, t, pool && pool.length ? pool.map(P.t) : P.T).map(x => x.id)) }; };
Q.whose = (R, pool) => { const src = pool && pool.length ? pool.map(P.t) : P.T, t = R.pick(src), ci = R.int(t.claims.length); return { k: 'whose', t: t.id, ci, ...withAnswer(R, t.id, others(R, t, src).map(x => x.id)) }; };
/* a definition: which idea is it? */
Q.idea = (R, pool) => { const src = pool && pool.length ? pool.map(P.idea) : ID, i = R.pick(src); let c = R.shuffle(ID.filter(x => !P.closeIdea(i, x))); const same = c.filter(x => x.area === i.area).slice(0, 1), rest = c.filter(x => x.area !== i.area);
  return { k: 'idea', i: i.id, ...withAnswer(R, i.id, R.shuffle([...same, ...rest.slice(0, 3 - same.length)]).map(x => x.id)) }; };
/* an idea by name: whose is it? */
Q.whoidea = (R, pool) => { const src = (pool && pool.length ? pool.map(P.idea) : ID).filter(i => i.by.length), i = R.pick(src.length ? src : ID.filter(x => x.by.length)), t = P.t(i.by[0]);
  return { k: 'whoidea', i: i.id, t: t.id, ...withAnswer(R, t.id, others(R, t, P.T.filter(x => !i.by.includes(x.id) && !i.by.some(b => P.near(P.t(b), x)))).map(x => x.id)) }; };
/* a thinker: which school? (thinkers whose label is disputed are left out) */
Q.school = R => { const t = R.pick(P.T.filter(x => !x.fuzzy)), side = P.side(t); let c = R.shuffle(SC.filter(s => !P.kinSchool(s.id, t.school) && P.T.some(x => x.school === s.id)));
  const sameSide = c.filter(s => P.T.some(x => x.school === s.id && P.side(x) === side)).slice(0, 2), rest = c.filter(s => !sameSide.includes(s)); return { k: 'school', t: t.id, ...withAnswer(R, t.school, [...sameSide, ...rest].slice(0, 3).map(s => s.id)) }; };
/* a thinker: which tradition? */
const NOTRAD = ['augustine', 'singer'];
Q.trad = R => { const t = R.pick(P.T.filter(x => !NOTRAD.includes(x.id))); return { k: 'trad', t: t.id, ...withAnswer(R, t.trad, R.take(Object.keys(P.TRADS).filter(x => x !== t.trad), 3)) }; };
/* two thinkers: who lived earlier? (born at least 80 years apart) */
Q.first = (R, pool) => { const src = pool && pool.length > 3 ? pool.map(P.t) : P.T; for (let n = 0; n < 200; n++) { const [a, b] = R.take(src, 2); if (Math.abs(a.y[0] - b.y[0]) >= 80) { const opts = [a.id, b.id]; return { k: 'first', opts, a: a.y[0] < b.y[0] ? 0 : 1 }; } } return Q.first(R); };
/* East meets West: who shares this thought on the other side? */
Q.pair = R => { const i = R.int(LB.PAIRS.length), [e, w] = LB.PAIRS[i], flip = R() < .4, given = P.t(flip ? w : e), ans = P.t(flip ? e : w), partners = LB.PAIRS.filter(p => p[flip ? 1 : 0] === given.id).map(p => p[flip ? 0 : 1]);
  const pool = P.T.filter(x => P.side(x) === P.side(ans) && !partners.includes(x.id) && !P.near(ans, x)); return { k: 'pair', p: i, flip, t: given.id, ...withAnswer(R, ans.id, others(R, ans, pool).map(x => x.id)) }; };
/* a short argument: which mistake is it? */
Q.fallacy = R => { const f = R.pick(LB.FALLACIES), e = R.int(f.ex.length); return { k: 'fallacy', f: f.id, e, ...withAnswer(R, f.id, R.take(LB.FALLACIES.filter(x => x.id !== f.id), 3).map(x => x.id)) }; };
/* an argument in a standard form: does the conclusion follow? */
const FORMS = ['mp', 'mt', 'ac', 'da', 'ds', 'chain', 'um'];
P.argument = (form, set, l, flip) => { const s = k => set[k][l], cap = x => (l ? x : x[0].toUpperCase() + x.slice(1)), end = l ? '。' : '.', so = l ? '所以，' : 'So ';
  const cat = form === 'chain' || form === 'um', iff = cat ? '' : l ? `如果${s('p')}，那么${s('q')}。` : `If ${s('p')}, then ${s('q')}.`, all = (x, y) => (l ? `所有${set[x][1]}都是${set[y][1]}。` : `All ${set[x][0]} are ${set[y][0]}.`);
  switch (form) {
    case 'mp': return [iff, cap(s('p')) + end, so + s('q') + end]; case 'mt': return [iff, cap(s('nq')) + end, so + s('np') + end];
    case 'ac': return [iff, cap(s('q')) + end, so + s('p') + end]; case 'da': return [iff, cap(s('np')) + end, so + s('nq') + end];
    case 'ds': return [l ? `要么${s('p')}，要么${s('q')}。` : `Either ${s('p')} or ${s('q')}.`, cap(s('np')) + end, so + s('q') + end];
    case 'chain': return [all('a', 'b'), all('b', 'c'), (l ? '所以，' : 'So ') + (l ? `所有${set.a[1]}都是${set.c[1]}。` : `all ${set.a[0]} are ${set.c[0]}.`)];
    default: return flip ? [all('b', 'c'), all('a', 'c'), l ? `所以，所有${set.b[1]}都是${set.a[1]}。` : `So all ${set.b[0]} are ${set.a[0]}.`] : [all('a', 'c'), all('b', 'c'), l ? `所以，所有${set.a[1]}都是${set.b[1]}。` : `So all ${set.a[0]} are ${set.b[0]}.`]; } };
Q.valid = R => { const form = R.pick(FORMS), cat = form === 'chain' || form === 'um', si = R.int((cat ? LB.LOGIC.cat : LB.LOGIC.cond).length), flip = R() < .5; return { k: 'valid', form, si, flip, cat, opts: ['yes', 'no'], a: LB.LOGIC.forms[form].ok ? 0 : 1 }; };
P.lines = (q, l) => P.argument(q.form, (q.cat ? LB.LOGIC.cat : LB.LOGIC.cond)[q.si], l, q.flip);
/* put thinkers in order of birth (neighbours at least 50 years apart) */
Q.order = (R, pool, n = 4) => { const src = pool && pool.length >= n ? pool.map(P.t) : P.T; for (let k = 0; k < 400; k++) { const pick = R.take(src, n).sort((a, b) => a.y[0] - b.y[0]); if (pick.every((t, i) => !i || t.y[0] - pick[i - 1].y[0] >= 50)) return { k: 'order', ans: pick.map(t => t.id), start: R.shuffle(pick.map(t => t.id)) }; } return src === P.T ? null : Q.order(R, null, n); };
/* join ideas to the thinkers they belong to */
Q.match = (R, pool, n = 4) => { const src = R.shuffle((pool && pool.length ? pool.map(P.idea) : ID).filter(i => i.by.length)), got = [];
  for (const i of [...src, ...R.shuffle(ID.filter(x => x.by.length))]) { if (got.length >= n) break; const t = P.t(i.by[0]); if (got.some(([j, u]) => u === t.id || P.closeIdea(P.idea(j), i) || P.idea(j).by.includes(t.id) || i.by.includes(u) || P.near(P.t(u), t))) continue; got.push([i.id, t.id]); }
  return { k: 'match', pairs: got, right: R.shuffle(got.map(g => g[1])) }; };
P.Q = Q;
/* a mixed question of the quick kind, for the sprint */
/* a debate: two thinkers who disagree, four claims, sort each claim to its owner */
const DUELS = () => { const out = [], seen = new Set(); for (const t of P.T) for (const v of t.vs) { const o = P.t(v), k = [t.id, v].sort().join('~'); if (!o || seen.has(k) || P.near(t, o)) continue; seen.add(k); out.push([t.id, v]); } return out; };
P.DUELS = DUELS;
Q.duel = (R, pool) => { let all = DUELS(); if (pool && pool.length) { const inp = all.filter(d => pool.includes(d[0]) && pool.includes(d[1])); if (inp.length >= 2) all = inp; }
  const d = R.pick(all), [x, y] = R() < .5 ? d : [d[1], d[0]], pick = id => R.take([0, 1, 2], 2).map(ci => [id, ci]); return { k: 'duel', x, y, lines: R.shuffle([...pick(x), ...pick(y)]) }; };
P.quick = R => Q[R.pick(['whose', 'idea', 'school', 'trad', 'first', 'valid', 'whoidea', 'pair', 'fallacy', 'first', 'trad'])](R);
P.round = (kind, seed, n, pool) => { const R = P.rng(seed), out = [], seen = new Set(); for (let g = 0; out.length < n && g < n * 30; g++) { const q = Q[kind](R, pool); if (!q) break; const key = JSON.stringify([q.k === 'story' ? q.s : q.t, q.i, q.ci, q.f, q.e, q.form, q.si, q.p, q.ans || (q.k === 'first' ? q.opts.slice().sort() : 0), q.pairs, q.k === 'duel' ? [q.x, q.y].sort() : 0]); if (seen.has(key)) continue; seen.add(key); out.push(q); } return out; };

/* ---------- scoring ---------- */
P.stars = (got, of) => (of ? (got / of >= .9 ? 3 : got / of >= .7 ? 2 : got / of >= .5 ? 1 : 0) : 0);
P.RANKS = [[0, ['Curious', '好奇者']], [200, ['Student', '学子']], [600, ['Questioner', '问道者']], [1300, ['Debater', '辩士']], [2400, ['Philosopher', '哲人']]];
P.rank = xp => { let i = 0; P.RANKS.forEach(([n], k) => { if (xp >= n) i = k; }); const next = P.RANKS[i + 1]; return { i, name: P.RANKS[i][1], next: next ? next[0] : null, at: P.RANKS[i][0] }; };

/* ---------- your leanings: built from the stands you took in the thought experiments ---------- */
P.leaning = stands => { const v = LB.DIMS.map(() => 0); let n = 0; for (const lab of LB.LIST) { const s = stands && stands[lab.id]; if (!s) continue; const add = o => { if (!o) return; n++; LB.DIMS.forEach((d, i) => { v[i] += o.d[d.k] || 0; }); }; add(lab.opts[s.o]); if (lab.twist && s.t != null) add(lab.twist.opts[s.t]); } return { v, n }; };
const cos = (a, b) => { let d = 0, x = 0, y = 0; a.forEach((_, i) => { d += a[i] * b[i]; x += a[i] * a[i]; y += b[i] * b[i]; }); return x && y ? d / Math.sqrt(x * y) : 0; };
P.kindred = (v, n = 3) => P.T.map(t => ({ id: t.id, s: cos(v, LB.VEC[t.id]) })).sort((a, b) => b.s - a.s).slice(0, n);
/* how often you stood with each thinker */
P.company = stands => { const c = {}; for (const lab of LB.LIST) { const s = stands && stands[lab.id]; if (!s) continue; const add = o => o && o.w.forEach(id => { c[id] = (c[id] || 0) + 1; }); add(lab.opts[s.o]); if (lab.twist && s.t != null) add(lab.twist.opts[s.t]); } return Object.entries(c).sort((a, b) => b[1] - a[1]).map(([id, n]) => ({ id, n })); };

/* ---------- the calendar: one experiment and four questions a day ---------- */
P.day = (d = new Date()) => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
P.nextDay = n => { const d = new Date(Math.floor(n / 10000), Math.floor(n / 100) % 100 - 1, n % 100 + 1); return P.day(d); };
P.daily = day => { const R = P.rng(day), lab = LB.LIST[(Math.floor(day / 10000) * 372 + (Math.floor(day / 100) % 100) * 31 + day % 100) % LB.LIST.length].id; return { lab, items: [Q.whose(R), Q.idea(R), Q.first(R), Q.valid(R)] }; };

P.ASK = AK || [];

/* ---------- the storybook: two stories per thinker, read in the order the thinkers were born ---------- */
P.STORIES = [...SW1, ...SW2, ...SEA].filter(x => tById[x.by]).map((x, i) => [x, i]).sort((a, b) => tById[a[0].by].y[0] - tById[b[0].by].y[0] || a[1] - b[1]).map(x => x[0]);
const stById = Object.fromEntries(P.STORIES.map(x => [x.id, x]));
P.story = id => stById[id]; P.storiesOf = tid => P.STORIES.filter(x => x.by === tid);
P.nextStory = (read, after) => { const L = P.STORIES, from = after ? L.findIndex(x => x.id === after) + 1 : 0; for (let k = 0; k < L.length; k++) { const x = L[(from + k) % L.length]; if (!read || !read[x.id]) return x; } return null; };
/* the list a story is read in: every story, or the stories of one tradition (what the Library shows under a filter), in the same order */
P.storyList = trad => (trad && P.TRADS[trad] ? P.STORIES.filter(x => tById[x.by].trad === trad) : P.STORIES);
/* where a story stands in its list: the one before and the one after. On the last one there is no next;
   'unread' is then the first story not read yet, looked for in the list first and then among all stories (null once all are read). */
P.storyNav = (id, trad, read) => { let list = P.storyList(trad), at = list.findIndex(x => x.id === id); if (at < 0) { trad = ''; list = P.STORIES; at = list.findIndex(x => x.id === id); } if (at < 0) return null;
  const open = x => x.id !== id && !(read && read[x.id]), next = list[at + 1] || null;
  return { trad: list === P.STORIES ? '' : trad, n: list.length, at, prev: list[at - 1] || null, next, unread: next ? null : list.find(open) || P.STORIES.find(open) || null }; };
P.storyOfDay = day => (P.STORIES.length ? P.STORIES[(Math.floor(day / 10000) * 372 + (Math.floor(day / 100) % 100) * 31 + day % 100) * 7 % P.STORIES.length] : null);
/* a stored question comes back with its options in a new order */
P.reshuffle = (q, seed) => { const R = P.rng(seed), right = q.opts[q.a], opts = q.k === 'valid' ? q.opts.slice() : R.shuffle(q.opts); const c = { ...q, opts, a: opts.indexOf(right) }; delete c.r; return c; };
/* how well a thinker is known: 0 unseen, 1 met, 2 known (three right answers about them) */
P.level = (id, seen, know) => ((know && know[id] >= 3) ? 2 : (seen && seen[id]) || (know && know[id]) ? 1 : 0);
if (typeof module !== 'undefined') module.exports = P; else root.PH = P;
if (!node) root.PH = P;
})(typeof window !== 'undefined' ? window : globalThis);
