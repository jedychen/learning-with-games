/* Little by Little: everything that needs no screen (ages, the growth chart maths, progress, the content checker), so it also runs in node. */
(function (root) {
'use strict';
const WHO = typeof LBL_WHO !== 'undefined' ? LBL_WHO : require('./who.js');

/* The thirteen subjects. side 0 is the body, side 1 is the mind. */
const TOPICS = [
  { id: 'growth', side: 0, n: ['Growth', '生长'] }, { id: 'feed', side: 0, n: ['Feeding', '吃饭'] }, { id: 'sleep', side: 0, n: ['Sleep', '睡眠'] }, { id: 'move', side: 0, n: ['Movement', '动作'] },
  { id: 'teeth', side: 0, n: ['Teeth', '牙齿'] }, { id: 'health', side: 0, n: ['Health', '健康'] }, { id: 'safe', side: 0, n: ['Safety', '安全'] },
  { id: 'bond', side: 1, n: ['Attachment', '依恋'] }, { id: 'talk', side: 1, n: ['Language', '语言'] }, { id: 'play', side: 1, n: ['Play', '玩耍'] },
  { id: 'feel', side: 1, n: ['Emotions', '情绪'] }, { id: 'act', side: 1, n: ['Behaviour', '行为'] }, { id: 'learn', side: 1, n: ['Learning', '学习'] }];
const TOPIC = Object.fromEntries(TOPICS.map(t => [t.id, t]));
const TOYS = ['chart', 'plate', 'room', 'day', 'windows', 'sort', 'rally', 'cues', 'dress'];

/* ---------- ages ---------- */
const DAY = 864e5, MONTH = 30.4375;
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const date = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); if (!m) return null; const d = new Date(+m[1], +m[2] - 1, +m[3]); return d.getMonth() === +m[2] - 1 && d.getDate() === +m[3] ? d : null; };
/* Whole months and left-over days between two dates, the way people say an age; months as a decimal for the charts.
   early: weeks born before 40 weeks. Under 2 years a baby born 3 weeks or more early is usually compared at her corrected age. */
function age(born, today, early = 0) {
  const b = date(born), t = date(today); if (!b || !t || t < b) return null;
  let m = (t.getFullYear() - b.getFullYear()) * 12 + t.getMonth() - b.getMonth(); if (t.getDate() < Math.min(b.getDate(), new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate())) m--;
  /* the day her last whole month was reached; a birthday on the 31st counts on the last day of a shorter month */
  const y = b.getFullYear(), mo = b.getMonth() + m, at = new Date(y, mo, Math.min(b.getDate(), new Date(y, mo + 1, 0).getDate())), d = Math.round((t - at) / DAY);
  const days = Math.round((t - b) / DAY), months = days / MONTH, useCorr = early >= 3 && months < 24, corr = useCorr ? Math.max(0, (days - early * 7) / MONTH) : months;
  return { m, d: Math.max(0, d), days, months, corrected: corr, isCorrected: useCorr };
}
const stageAt = (stages, months) => stages.find(s => months >= s.from && months < s.to) || (months >= stages[stages.length - 1].to ? null : stages[0]);

/* ---------- the WHO growth standards for girls ---------- */
function lms(k, m) { const T = WHO[k], x = Math.max(0, Math.min(T.length - 1, m)), i = Math.min(T.length - 2, Math.floor(x)), f = x - i; return T[i].map((v, j) => v + (T[i + 1][j] - v) * f); }
const valOf = (k, m, z) => { const [L, M, S] = lms(k, m); return M * Math.pow(1 + L * S * z, 1 / L); };
const zOf = (k, m, x) => { const [L, M, S] = lms(k, m); return (Math.pow(x / M, L) - 1) / (L * S); };
/* share of healthy girls who measure less, from a z score (the normal curve) */
function pctOf(z) { const t = 1 / (1 + .2316419 * Math.abs(z)), d = .3989423 * Math.exp(-z * z / 2), p = d * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return 100 * (z > 0 ? 1 - p : p); }
const Z = { 3: -1.88079, 15: -1.03643, 50: 0, 85: 1.03643, 97: 1.88079 }, LINES = [3, 15, 50, 85, 97];
/* which stripe of the chart a measurement falls in: 0 under the 3rd line ... 4 over the 97th */
const band = p => p < 3 ? 0 : p < 15 ? 1 : p <= 85 ? 2 : p <= 97 ? 3 : 4;
/* plausible limits, so a typing slip (grams for kilos, inches for centimetres) is caught instead of plotted */
const LIMIT = { w: [1, 35], h: [38, 130] };
const measureOk = (k, x) => typeof x === 'number' && isFinite(x) && x >= LIMIT[k][0] && x <= LIMIT[k][1];

/* ---------- a day: hours of sleep and the rest ---------- */
/* bed and wake are clock hours (21.5 is half past nine in the evening); naps are lengths in hours */
const nightHours = (bed, wake) => ((wake - bed) % 24 + 24) % 24;
const sleepHours = s => nightHours(s.bed, s.wake) + s.naps.reduce((a, b) => a + b, 0);
function dayRules(rule, s) {
  const total = sleepHours(s), naps = s.naps.filter(x => x > 0).length, out = [{ id: 'sleep', val: total, ok: total >= rule.sleep[0] - 1e-9 && total <= rule.sleep[1] + 1e-9 }, { id: 'naps', val: naps, ok: naps >= rule.naps[0] && naps <= rule.naps[1] }];
  if (rule.active != null) out.push({ id: 'active', val: s.active, ok: s.active >= rule.active });
  if (rule.strap != null) out.push({ id: 'strap', val: s.strap, ok: s.strap <= rule.strap });
  if (rule.screen != null) out.push({ id: 'screen', val: s.screen, ok: s.screen <= rule.screen });
  return out;
}
const clock = h => { const x = ((h % 24) + 24) % 24, hh = Math.floor(x + 1e-9), mm = Math.round((x - hh) * 60); return `${hh}:${String(mm).padStart(2, '0')}`; };

/* ---------- progress ---------- */
const live = stages => stages.filter(s => !s.soon);
/* The order inside one age: two moments, then something for the hands, and so on; the check-up comes last. */
function trail(s) { const out = [], toys = s.toys.slice(); s.moments.forEach((m, i) => { out.push({ k: 'mom', id: m.id }); if (i % 2 === 1 && toys.length) out.push({ k: 'toy', id: toys.shift().id }); }); toys.forEach(t => out.push({ k: 'toy', id: t.id })); out.push({ k: 'check', id: s.id }); return out; }
const PASS = 5;
const isDone = (M, it) => it.k === 'mom' ? M.mom[it.id] > 0 : it.k === 'toy' ? M.toy[it.id] > 0 : M.chk[it.id] >= PASS;
/* what comes next: her own age first when it is known, then the other ages in order */
function nextUp(M, stages, months) { const L = live(stages), cur = months != null ? L.find(s => months >= s.from && months < s.to) : null, order = cur ? [cur, ...L.filter(s => s !== cur)] : L;
  for (const s of order) { const it = trail(s).find(x => !isDone(M, x)); if (it) return { ...it, stage: s.id }; } return null; }
function progress(M, stages) { const L = live(stages), mom = L.flatMap(s => s.moments), toys = L.flatMap(s => s.toys), n = (o, list) => list.filter(x => o[x.id] > 0).length;
  const parts = [[n(M.mom, mom), mom.length], [n(M.toy, toys), toys.length], [L.filter(s => M.chk[s.id] >= PASS).length, L.length]];
  return { parts, pct: parts.reduce((a, p) => a + (p[1] ? Math.min(1, p[0] / p[1]) : 0), 0) / parts.length, stars: toys.reduce((a, t) => a + (M.toy[t.id] || 0), 0), starMax: toys.length * 3 }; }
const stagePct = (M, s) => { if (s.soon) return 0; const tr = trail(s); return tr.filter(x => isDone(M, x)).length / tr.length; };
const RANKS = [[0, ['New to this', '刚上手']], [150, ['Finding the rhythm', '摸到节奏']], [400, ['Steady hands', '手稳了']], [800, ['Reads her well', '读得懂她']], [1300, ['Calm in a storm', '遇事不慌']]];
function rank(xp) { let i = 0; while (i + 1 < RANKS.length && xp >= RANKS[i + 1][0]) i++; const lo = RANKS[i][0], hi = i + 1 < RANKS.length ? RANKS[i + 1][0] : null; return { i, n: RANKS[i][1], next: hi, part: hi ? (xp - lo) / (hi - lo) : 1 }; }
const stars = misses => misses <= 0 ? 3 : misses <= 2 ? 2 : 1;

/* ---------- small tools ---------- */
function rng(seed) { let a = seed >>> 0 || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const shuffle = (list, rnd) => { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- the content checker: every rule a new age has to meet ---------- */
const zh = x => /[\u4e00-\u9fff]/.test(x);
function pairErr(p) {
  if (!Array.isArray(p) || p.length !== 2 || typeof p[0] !== 'string' || typeof p[1] !== 'string' || !p[0] || !p[1]) return 'not a pair [English, 中文]';
  if (zh(p[0])) return 'Chinese in the English text'; if (!zh(p[1])) return 'no Chinese in the Chinese text';
  for (const x of p) { if (/—|–|--/.test(x)) return 'a dash: use a comma, a colon or a new sentence'; if (/\s{2,}|^\s|\s$/.test(x)) return 'stray spaces'; if (/undefined|NaN|\[object/.test(x)) return 'broken text';
    if (/\d\s?(mg|mcg|µg|μg|IU)\b|毫克|微克|国际单位/.test(x)) return 'a medicine or supplement dose: leave doses to her doctor'; }
  return '';
}
/* Pictures. A scene is a ground, then people and things in the order they are drawn (see src/pics.js).
   pic is the picture kit; when it is not given, names are not checked. */
const POSE = { baby: ['sit', 'stand', 'walk', 'crawl', 'lie'], adult: ['stand', 'kneel', 'sit', 'reach', 'lie'], incot: ['stand', 'lie', 'sit'] }, ARM = ['', 'up', 'reach', 'hold'];
function sceneErr(spec, pic) { if (!Array.isArray(spec) || spec.length < 2) return 'a scene needs a ground and at least one thing'; if (!pic) return '';
  if (!pic.grounds().includes(spec[0])) return `unknown ground "${spec[0]}"`;
  for (const it of spec.slice(1)) { if (Array.isArray(it)) { if (it[0] === 'say') { const m = pairErr(it[1]); if (m) return 'speech: ' + m; continue; } if (it[0] === 'clock') continue; if (!pic.names().includes(it[0])) return `unknown thing "${it[0]}"`; continue; }
    if (typeof it !== 'string') return 'a scene item must be text';
    const [name, at] = it.split('@'), parts = name.split(':'), k = parts[0]; if (at && at.split(',').some(v => !isFinite(+v))) return `bad place in "${it}"`;
    if (pic.actors.includes(k)) { const three = ['baby', 'adult', 'gran', 'incot'].includes(k), f = parts[three ? 2 : 1], pose = three ? parts[1] : null;
      if (f && !pic.faces.includes(f)) return `unknown face "${f}" in "${it}"`;
      if (pose) { const [po, arm = ''] = pose.split('-'), ok = k === 'incot' ? POSE.incot : k === 'baby' ? POSE.baby : POSE.adult; if (!ok.includes(po) || !(k === 'baby' ? ARM.includes(arm) : !arm)) return `unknown pose "${pose}" in "${it}"`; } }
    else if (!pic.names().includes(k)) return `unknown thing "${k}" in "${it}"`; }
  return ''; }
/* The figure on a guide card. Six kinds:
   yesno: two rows of pictures, what to do and what to leave    range: bars on a number line (hours, months, times)
   steps: 3 to 5 pictures in order                               count: a picture repeated (3 meals, 2 snacks)
   day: the 24 hours as one strip                                scene: one drawn scene with a caption */
const FIGS = ['yesno', 'range', 'steps', 'count', 'day', 'scene'], DAYC = ['night', 'nap', 'meal', 'milk', 'play', 'out'];
function figErr(f, a, e, pair, pic) { const ico = (x, at) => { if (typeof x !== 'string' || (pic && !pic.names().includes(x))) e(a, `${at}: unknown picture "${x}"`); }, hm = x => /^([01]\d|2[0-4]):[0-5]\d$/.test(x || '');
  if (!f || !FIGS.includes(f.k)) return e(a, 'needs a figure (fig), one of: ' + FIGS.join(', '));
  if (f.k === 'yesno') { for (const side of ['yes', 'no']) { const l = f[side]; if (!Array.isArray(l) || l.length < 2 || l.length > 4) e(a, `fig ${side}: 2 to 4 pictures`); else l.forEach((x, i) => { ico(x[0], `fig ${side} ${i}`); pair(x[1], `${a} fig ${side} ${i}`); }); } for (const k of ['yesT', 'noT']) if (f[k]) pair(f[k], `${a} fig ${k}`); }
  else if (f.k === 'range') { pair(f.unit, a + ' fig unit'); if (!(f.from < f.to)) e(a, 'fig: from must be below to'); if (!Array.isArray(f.rows) || !f.rows.length || f.rows.length > 5) e(a, 'fig: 1 to 5 rows'); else f.rows.forEach((r, i) => { pair(r.n, `${a} fig row ${i}`); if (!(r.a <= r.b) || r.a < f.from || r.b > f.to) e(a, `fig row ${i} is off the scale`); if (r.icon) ico(r.icon, `fig row ${i}`); }); }
  else if (f.k === 'steps') { if (!Array.isArray(f.steps) || f.steps.length < 3 || f.steps.length > 5) e(a, 'fig: 3 to 5 steps'); else f.steps.forEach((x, i) => { ico(x[0], `fig step ${i}`); pair(x[1], `${a} fig step ${i}`); }); }
  else if (f.k === 'count') { if (!Array.isArray(f.rows) || f.rows.length < 2 || f.rows.length > 4) e(a, 'fig: 2 to 4 rows'); else f.rows.forEach((x, i) => { ico(x[0], `fig row ${i}`); if (!(x[1] >= 1 && x[1] <= 6)) e(a, `fig row ${i}: a number from 1 to 6`); pair(x[2], `${a} fig row ${i}`); }); }
  else if (f.k === 'day') { if (!Array.isArray(f.spans) || f.spans.length < 3) e(a, 'fig: at least 3 parts of the day'); else f.spans.forEach((x, i) => { if (!hm(x.a) || !hm(x.b)) e(a, `fig span ${i}: times as HH:MM`); if (!DAYC.includes(x.c)) e(a, `fig span ${i}: c must be one of ${DAYC.join(', ')}`); pair(x.n, `${a} fig span ${i}`); }); }
  else if (f.k === 'scene') { const m = sceneErr(f.pic, pic); if (m) e(a, 'fig scene: ' + m); pair(f.cap, a + ' fig cap'); } }
function validate(stages, sources, calls, pic) {
  const errs = [], e = (at, m) => errs.push(`${at}: ${m}`), pair = (p, at) => { const m = pairErr(p); if (m) e(at, m); }, ids = new Set(), uid = (id, at) => { if (!id || ids.has(id)) e(at, `id "${id}" is missing or used twice`); ids.add(id); };
  const scene = (spec, at) => { const m = sceneErr(spec, pic); if (m) e(at, 'picture: ' + m); };
  const src = (list, at) => { if (!Array.isArray(list) || !list.length) e(at, 'no source'); else for (const s of list) if (!sources[s]) e(at, `unknown source "${s}"`); };
  for (const [k, s] of Object.entries(sources)) { pair(s.n, `source ${k}`); if (!/^https:\/\//.test(s.url || '')) e(`source ${k}`, 'needs an https address'); if (!s.org) e(`source ${k}`, 'needs the body that wrote it'); }
  let prev = null;
  for (const s of stages) { const at = `age ${s.id}`; pair(s.n, at);
    if (!(s.from < s.to)) e(at, 'from must be before to'); if (prev && prev.to !== s.from) e(at, 'ages must follow each other without a gap'); prev = s;
    if (s.soon) { if (!Array.isArray(s.will) || !s.will.length) e(at, 'a placeholder needs its list of what will come'); else s.will.forEach((p, i) => pair(p, `${at} will ${i}`)); continue; }
    pair(s.intro, at + ' intro'); scene(s.pic, at);
    for (const k of ['moments', 'cards', 'toys', 'dos', 'marks', 'check']) if (!Array.isArray(s[k]) || !s[k].length) e(at, `needs ${k}`);
    const cards = new Set((s.cards || []).map(c => c.id));
    for (const c of s.cards || []) { const a = `card ${c.id}`; uid(c.id, a); if (!TOPIC[c.topic]) e(a, 'unknown topic'); pair(c.t, a + ' t'); pair(c.one, a + ' one'); if (!Array.isArray(c.pts) || c.pts.length < 3) e(a, 'needs at least 3 points'); else c.pts.forEach((p, i) => pair(p, `${a} pt ${i}`)); if (c.differ) pair(c.differ, a + ' differ'); if (c.call) pair(c.call, a + ' call'); src(c.src, a);
      /* a card is also something to look at: its own small picture, one figure, a picture beside each point */
      if (typeof c.icon !== 'string' || (pic && !pic.names().includes(c.icon))) e(a, `needs icon: the name of one picture (got "${c.icon}")`); figErr(c.fig, a, e, pair, pic);
      if (!Array.isArray(c.ico) || c.ico.length !== (c.pts || []).length) e(a, 'needs ico: one picture name for each point'); else c.ico.forEach((x, i) => { if (typeof x !== 'string' || (pic && !pic.names().includes(x))) e(a, `ico ${i}: unknown picture "${x}"`); });
      /* and it says, body by body, what each source says */
      if (!Array.isArray(c.says) || c.says.length < 2) e(a, 'needs says: what at least 2 of its sources say, each in its own words'); else c.says.forEach((x, i) => { if (!sources[x.src]) e(a, `says ${i}: unknown source "${x.src}"`); pair(x.t, `${a} says ${i}`); if (x.t && String(x.t[0]).length < 60) e(a, `says ${i}: too short to say what the source says`); });
      if (c.home) pair(c.home, a + ' home'); }
    if ((s.cards || []).filter(c => c.home).length < 5) e(at, 'at least 5 cards need home: how the advice meets the way many families do it');
    for (const t of TOPICS) if (!(s.cards || []).some(c => c.topic === t.id)) e(at, `no guide card for ${t.id}`);
    for (const m of s.moments || []) { const a = `moment ${m.id}`; uid(m.id, a); if (!TOPIC[m.topic]) e(a, 'unknown topic'); if (!/^\d\d:\d\d$/.test(m.time || '')) e(a, 'time must be HH:MM'); pair(m.t, a + ' t'); pair(m.q, a + ' q');
      scene(m.pic, a); if (m.picEnd) scene(m.picEnd, a + ' end'); if (!Array.isArray(m.s) || m.s.length < 2 || m.s.length > 3) e(a, 'the story needs 2 or 3 paragraphs'); else m.s.forEach((p, i) => pair(p, `${a} s ${i}`));
      if (!Array.isArray(m.opts) || m.opts.length !== 3) e(a, 'needs exactly 3 choices'); else { if (m.opts.filter(o => o.v === 'best').length !== 1) e(a, 'needs exactly one best choice'); m.opts.forEach((o, i) => { if (!['best', 'ok', 'no'].includes(o.v)) e(a, `choice ${i}: v must be best, ok or no`); pair(o.t, `${a} choice ${i}`); pair(o.why, `${a} why ${i}`); src(o.src, `${a} why ${i}`); scene(o.pic, `${a} choice ${i}`); if (o.why && String(o.why[0]).length < 110) e(a, `why ${i}: too short. Say what the advice is, who says it, and the reason`); }); }
      if (!cards.has(m.card)) e(a, `card "${m.card}" is not in this age`); }
    if ((s.moments || []).length < 8) e(at, 'needs at least 8 moments');
    const times = (s.moments || []).map(m => m.time); if (times.join() !== times.slice().sort().join()) e(at, 'moments must be in the order of the day');
    for (const side of [0, 1]) if ((s.moments || []).filter(m => TOPIC[m.topic] && TOPIC[m.topic].side === side).length < 3) e(at, `needs at least 3 moments for the ${side ? 'mind' : 'body'}`);
    for (const t of s.toys || []) { const a = `toy ${t.id}`; uid(t.id, a); if (!TOYS.includes(t.kind)) e(a, 'unknown kind'); if (!TOPIC[t.topic]) e(a, 'unknown topic'); for (const k of ['t', 'say', 'after']) pair(t[k], `${a} ${k}`); if (t.card && !cards.has(t.card)) e(a, `card "${t.card}" is not in this age`); if (t.src) src(t.src, a); else if (!t.card) e(a, 'needs a card or its own sources'); if (!t.data) e(a, 'needs data'); else toyErr(t, a, e, pair, pic); }
    /* something to try with her: what it is for, how long, where, what you need, how, what it builds, when to stop, where the advice comes from, and a picture */
    for (const d of s.dos || []) { const a = `do ${d.id}`; uid(d.id, a); if (!TOPIC[d.topic]) e(a, 'unknown topic'); for (const k of ['t', 'how', 'builds', 'stop']) pair(d[k], `${a} ${k}`); if (d.once) pair(d.once, a + ' once');
      if (!Array.isArray(d.aims) || !d.aims.length || d.aims.length > 3 || d.aims.some(x => !AIM[x]) || new Set(d.aims).size !== d.aims.length) e(a, 'aims: 1 to 3 of ' + AIMS.map(x => x.id).join(', '));
      if (!WHERE.includes(d.where)) e(a, 'where must be in, out or any'); if (!(Number.isInteger(d.mins) && d.mins >= 1 && d.mins <= 30)) e(a, 'mins: whole minutes, 1 to 30');
      if (!Array.isArray(d.need)) e(a, 'need: a list of things, empty when nothing is needed'); else d.need.forEach((x, i) => { pair(x, `${a} need ${i}`); if (x && String(x[0]).length > 40) e(a, `need ${i}: name the thing in a few words`); });
      if (d.how && String(d.how[0]).length < 30) e(a, 'how: too short to follow'); if (d.builds && String(d.builds[0]).length < 30) e(a, 'builds: too short'); if (d.stop && String(d.stop[0]).length < 30) e(a, 'stop: too short');
      src(d.src, a); scene(d.pic, a); }
    for (const x of AIMS) { const n = (s.dos || []).filter(d => (d.aims || []).includes(x.id)).length, min = x.main ? 5 : 3; if (n < min) e(at, `only ${n} things to try for ${x.id}: needs ${min}`); }
    for (const g of s.marks || []) { const a = `${at} milestones at ${g.at}`; if (!(g.at >= s.from && g.at <= s.to)) e(a, 'outside this age'); pair(g.n, a); src(g.src, a); if (!Array.isArray(g.items) || !g.items.length) e(a, 'no items'); else g.items.forEach((it, i) => { uid(it.id, `${a} item ${i}`); if (!TOPIC[it.topic]) e(`${a} item ${i}`, 'unknown topic'); pair(it.t, `${a} item ${i}`); }); }
    (s.check || []).forEach((q, i) => { const a = `${at} check ${i}`; pair(q.q, a); if (!Array.isArray(q.opts) || q.opts.length !== 3) e(a, 'needs 3 answers'); else q.opts.forEach((o, j) => pair(o, `${a} answer ${j}`)); if (!(q.a >= 0 && q.a < 3)) e(a, 'a must be 0, 1 or 2'); pair(q.why, a + ' why'); if (q.why && String(q.why[0]).length < 80) e(a, 'why: too short'); if (!q.not || typeof q.not !== 'object') e(a, 'needs not: why each wrong answer is wrong'); else for (let j = 0; j < 3; j++) { if (j === q.a) { if (q.not[j]) e(a, `not ${j}: that is the right answer`); } else pair(q.not[j], `${a} not ${j}`); } if (q.card && !cards.has(q.card)) e(a, `card "${q.card}" is not in this age`); if (q.src) src(q.src, a); else if (!q.card) e(a, 'needs the card or the sources its answer comes from'); });
    if ((s.check || []).length < 6) e(at, 'the check-up needs at least 6 questions');
  }
  for (const c of calls || []) { const a = `call ${c.id}`; uid(c.id, a); if (!['now', 'today', 'visit'].includes(c.level)) e(a, 'level must be now, today or visit'); pair(c.t, a); if (!(c.from < c.to)) e(a, 'needs the ages it applies to'); src(c.src, a); }
  return errs;
}
/* each kind of toy says what its data must hold */
function toyErr(t, a, e, pair, pic) { const d = t.data, list = (x, n, what) => { if (!Array.isArray(x) || x.length < n) { e(a, `needs ${what}`); return []; } return x; };
  if (t.kind === 'chart') { if (!WHO[d.k]) e(a, 'k must be w or h'); if (!(d.from < d.to)) e(a, 'needs from and to'); const kids = list(d.kids, 3, '3 girls'); if (kids.filter(k => k.see).length !== 1) e(a, 'exactly one girl should see the doctor'); kids.forEach((k, i) => { pair(k.n, `${a} girl ${i}`); pair(k.why, `${a} girl ${i} why`); list(k.pts, 3, 'points').forEach(p => { if (!(p[0] >= d.from && p[0] <= d.to) || !measureOk(d.k, p[1])) e(a, `girl ${i}: point ${p} is off the chart`); }); }); }
  else if (t.kind === 'plate') { const needs = list(d.need, 2, 'food groups'); needs.forEach((n, i) => pair(n[1], `${a} need ${i}`)); const foods = list(d.foods, 8, '8 foods'); foods.forEach((f, i) => { pair(f.n, `${a} food ${i}`); if (f.bad) pair(f.bad, `${a} food ${i} bad`); if (f.fix) { pair(f.fix.n, `${a} food ${i} fix`); pair(f.fix.how, `${a} food ${i} fix how`); if (!f.bad) e(a, `food ${i}: a fix needs a reason`); } });
    for (const n of needs) if (!foods.some(f => f.g === n[0] && (!f.bad || f.fix))) e(a, `no safe food for ${n[0]}`); if (!foods.some(f => f.bad)) e(a, 'needs at least one food that is not ready'); }
  else if (t.kind === 'room') { if (!Array.isArray(d.items)) e(a, 'needs the things in the room'); const spots = list(d.spots, 5, '5 spots'); if (spots.filter(s => !s.safe).length < 4) e(a, 'needs at least 4 dangers'); spots.forEach((s, i) => { pair(s.n, `${a} spot ${i}`); pair(s.why, `${a} spot ${i} why`); if (!s.safe) pair(s.fix, `${a} spot ${i} fix`); if (!Array.isArray(s.at) || s.at.length !== 4) e(a, `spot ${i}: at must be [x, y, w, h]`); }); }
  else if (t.kind === 'day') { if (!Array.isArray(d.rule.sleep) || !Array.isArray(d.rule.naps)) e(a, 'needs the sleep and nap ranges'); const r = dayRules(d.rule, d.start); if (r.every(x => x.ok)) e(a, 'the day must start with something to fix'); for (const k of Object.keys(d.note || {})) pair(d.note[k], `${a} note ${k}`); for (const x of r) if (!d.note || !d.note[x.id]) e(a, `no note for ${x.id}`); }
  else if (t.kind === 'windows') { const bars = list(d.bars, 3, 'bars'); bars.forEach((b, i) => { pair(b.n, `${a} bar ${i}`); if (!(b.a < b.b) || b.a < d.from || b.b > d.to) e(a, `bar ${i} is off the scale`); }); list(d.asks, 3, '3 questions').forEach((q, i) => { pair(q.q, `${a} ask ${i}`); pair(q.why, `${a} ask ${i} why`); const b = bars[q.bar]; if (!b) return e(a, `ask ${i}: no such bar`); const want = q.age < b.a ? 0 : q.age <= b.b ? 1 : 2; if (q.a !== want) e(a, `ask ${i}: at ${q.age} the answer should be ${want}`); }); }
  else if (t.kind === 'sort') { const bins = list(d.bins, 2, 'bins'); bins.forEach((b, i) => pair(b.n, `${a} bin ${i}`)); list(d.cards, 5, '5 cards').forEach((c, i) => { pair(c.t, `${a} card ${i}`); pair(c.why, `${a} card ${i} why`); if (!(c.b >= 0 && c.b < bins.length)) e(a, `card ${i}: no such bin`); }); }
  else if (t.kind === 'cues') { const acts = list(d.acts, 2, '2 or 3 things you can do'); acts.forEach((x, i) => pair(x, `${a} act ${i}`)); if (acts.length > 3) e(a, 'at most 3 things you can do');
    const turns = list(d.turns, 5, '5 turns'); turns.forEach((u, i) => { pair(u.she, `${a} turn ${i}`); pair(u.why, `${a} turn ${i} why`); if (!(u.a >= 0 && u.a < acts.length)) e(a, `turn ${i}: no such thing to do`); const m = sceneErr(u.pic, pic); if (m) e(a, `turn ${i} picture: ${m}`); });
    acts.forEach((x, i) => { if (!turns.some(u => u.a === i)) e(a, `"${x && x[0]}" is never the right thing to do`); }); }
  else if (t.kind === 'dress') { const wear = list(d.wear, 4, '4 things to wear'), ids = new Set(wear.map(w => w.id)); wear.forEach((w, i) => { pair(w.n, `${a} wear ${i}`); if (!(w.w >= 1 && w.w <= 3)) e(a, `wear ${i}: warmth w from 1 to 3`); if (!w.id || typeof w.icon !== 'string') e(a, `wear ${i}: needs id and icon`); });
    list(d.rounds, 3, '3 rounds').forEach((r, i) => { pair(r.t, `${a} round ${i}`); pair(r.you, `${a} round ${i} you`); pair(r.why, `${a} round ${i} why`); if (!(r.lo >= 0 && r.lo <= r.hi)) e(a, `round ${i}: lo and hi`); for (const x of r.no || []) if (!ids.has(x)) e(a, `round ${i}: no such thing "${x}"`); if (r.no && r.no.length) pair(r.noWhy, `${a} round ${i} noWhy`);
      const can = wear.filter(w => !(r.no || []).includes(w.id)).reduce((n, w) => n + w.w, 0); if (can < r.lo) e(a, `round ${i} cannot be solved`); if (!Array.isArray(r.start)) e(a, `round ${i}: start, the things she is wearing at first`); else { const st = r.start.reduce((n, x) => n + ((wear.find(w => w.id === x) || {}).w || 0), 0); if (st >= r.lo && st <= r.hi && !r.start.some(x => (r.no || []).includes(x))) e(a, `round ${i} starts already right`); } }); }
  else if (t.kind === 'rally') { list(d.turns, 3, '3 turns').forEach((u, i) => { pair(u.she, `${a} turn ${i}`); if (!Array.isArray(u.pic)) e(a, `turn ${i} needs a picture`); const o = list(u.opts, 3, 'replies'); if (o.filter(x => x.v).length !== 1) e(a, `turn ${i} needs exactly one good reply`); o.forEach((x, j) => { pair(x.t, `${a} turn ${i} reply ${j}`); pair(x.why, `${a} turn ${i} why ${j}`); }); }); }
}

/* ---------- find an answer ---------- */
/* Every sentence of every card, every moment, every thing to try and every "when to call" line is one thing that can be found.
   Both languages are searched whichever one is on screen. */
function findIndex(stages, calls) { const out = [];
  for (const s of live(stages)) { for (const c of s.cards) for (const p of [c.one, ...c.pts, c.home, ...(c.says || []).map(x => x.t), c.differ, c.call]) if (p) out.push({ k: 'card', id: c.id, stage: s.id, p, call: p === c.call });
    for (const m of s.moments) out.push({ k: 'mom', id: m.id, stage: s.id, p: m.t, more: [m.q, ...m.s] });
    for (const d of s.dos) out.push({ k: 'do', id: d.id, stage: s.id, p: d.t, more: [d.how, d.builds, d.stop, ...(d.need || [])].filter(Boolean) }); }
  for (const c of calls) out.push({ k: 'call', id: c.id, level: c.level, p: c.t });
  for (const x of out) x.hay = [x.p, ...(x.more || [])].map(p => p[0] + ' ' + p[1]).join(' ').toLowerCase();
  return out; }
/* words that mean the same thing in another country's English, or in other everyday Chinese */
const ALIAS = [['nappy', 'diaper'], ['cot', 'crib'], ['pushchair', 'stroller', 'pram', 'buggy'], ['sweets', 'candy'], ['fever', 'temperature'], ['poo', 'poop', 'stool'], ['tv', 'television'], ['choking', 'choke'],
  ['尿布', '纸尿裤', '尿不湿'], ['小床', '婴儿床'], ['发烧', '发热', '体温', '退烧', '烧退', '发一次烧'], ['腹泻', '拉肚子'], ['噎', '呛'], ['小睡', '午睡', '午觉'], ['牛奶', '全脂奶'], ['说话', '词语', '词汇', '个词'], ['安全座椅', '座椅']];
/* false friends: "screen" is not "screening" (a check at the doctor's), and 铁 (iron) is not 磁铁 (a magnet) */
const BEHIND = (() => { try { return !!new RegExp('(?<!a)b'); } catch (e) { return false; } })(), FRIEND = { screen: ['', 'ing'], '铁': ['磁', ''] };
const reEsc = w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/* an English word is matched from its start ("tooth" finds "toothpaste", and answers appear while it is still being typed);
   a very short one must be the whole word, so "nap" does not find "nappy" */
const wordRe = w => { const f = FRIEND[w] || ['', ''], core = (f[0] && BEHIND ? `(?<!${f[0]})` : '') + reEsc(w) + (f[1] ? `(?!${f[1]})` : '');
  return /[\u4e00-\u9fff]/.test(w) ? core : w.length <= 3 ? `\\b${core}(?:s|es)?\\b` : `\\b${core}`; };
/* a whole question may be typed: the small words are dropped, so "can she have honey?" looks for honey */
const STOP = new Set('a an the is it its to do does did can could should may when what how why my her she baby girl child i we you for of in on at and or with have has had give get be are was if not no so too much many old enough'.split(' '));
const STOPZH = /什么时候|怎么办|为什么|可以|能不能|应该|怎么|多少|多大|几个月|宝宝|孩子|女儿|她|我|吗|呢|吃|喝|给|能|要|的|了/g;
function findTerms(q) { const raw = String(q || '').toLowerCase().split(/[\s,.;:!?，。、；：！？"“”]+/).filter(Boolean), zh = w => /[\u4e00-\u9fff]/.test(w);
  const ws = raw.map(w => zh(w) ? w.replace(STOPZH, '') : w).filter(w => zh(w) || (w.length > 1 && !STOP.has(w)));
  return [...new Set(ws)].slice(0, 5).map(w => ALIAS.find(g => g.includes(w)) || [w]); }
const findRe = (T, flags = '') => new RegExp(T.flat().map(wordRe).join('|'), flags);
/* The "when to call" list comes first, then the guide, then moments and things to try; within each, her own age before the others.
   Every word asked for should be there; if nothing has them all, whatever has the most of them is shown. */
function search(index, q, stageId) { const T = findTerms(q); if (!T.length) return []; const res = T.map(g => findRe([g])), whole = T.map(g => new RegExp(g.map(w => /[\u4e00-\u9fff]/.test(w) ? reEsc(w) : `\\b${reEsc(w)}(?:s|es)?\\b`).join('|')));
  const order = x => (x.k === 'call' ? 0 : x.k === 'card' ? 1 : x.k === 'mom' ? 3 : 4) * 2 + (x.stage && x.stage !== stageId ? 1 : 0);
  const scored = index.map((x, i) => [res.filter(r => r.test(x.hay)).length, order(x) + (whole.every(r => r.test(x.hay)) ? 0 : 100), i, x]).filter(r => r[0]), top = Math.max(0, ...scored.map(r => r[0]));
  return scored.filter(r => r[0] === top).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(r => r[3]); }

/* ---------- the quick round ---------- */
/* Every "do / leave out" figure in the guide is a small pile of picture cards. Together they are one deck to sort from. */
function deck(stages) { const out = []; for (const s of live(stages)) for (const c of s.cards) if (c.fig && c.fig.k === 'yesno') for (const side of ['yes', 'no']) for (const x of c.fig[side]) out.push({ card: c.id, stage: s.id, icon: x[0], n: x[1], yes: side === 'yes', yesT: c.fig.yesT || null, noT: c.fig.noT || null }); return out; }
/* one round: up to n cards, her own age first when it is known, never two with the same words */
function round(all, n, rnd, stageId) { const seen = new Set(), uniq = shuffle(all, rnd).filter(x => { const k = x.n[0] + '|' + x.card; if (seen.has(k)) return false; seen.add(k); return true; }), mine = uniq.filter(x => x.stage === stageId).slice(0, Math.ceil(n * .6)), rest = uniq.filter(x => !mine.includes(x)); return shuffle([...mine, ...rest].slice(0, n), rnd); }

/* ---------- try with her: what each activity is for, and finding the ones that fit ---------- */
/* main: the three the game promises a real choice of at every age */
const AIMS = [{ id: 'music', n: ['Music', '音乐'], pic: 'music', main: 1 }, { id: 'dance', n: ['Dance', '舞蹈律动'], pic: 'scarf', main: 1 }, { id: 'sport', n: ['Sport', '运动'], pic: 'ball', main: 1 },
  { id: 'hands', n: ['Hand skills', '小手'], pic: 'blocks' }, { id: 'talk', n: ['Talking', '说话'], pic: 'book' }, { id: 'think', n: ['Thinking', '动脑'], pic: 'quest' },
  { id: 'heart', n: ['Feelings', '情感'], pic: 'heart' }, { id: 'daily', n: ['Daily life', '日常'], pic: 'cup' }, { id: 'safe', n: ['Safe home', '安全的家'], pic: 'lock' }];
const AIM = Object.fromEntries(AIMS.map(a => [a.id, a])), WHERE = ['in', 'out', 'any'], QUICK = 5;
/* A filter: { age: '' or an age id, aims: [] (any of these), where: '' or in or out, bare: needs nothing, quick: 5 minutes or less } */
const tryBlank = () => ({ age: '', aims: [], where: '', bare: 0, quick: 0 });
/* whatever was kept, made safe: unknown ages and purposes are dropped */
function tryClean(f, stages) { const o = tryBlank(), ids = live(stages).map(s => s.id); if (!f || typeof f !== 'object') return o;
  if (ids.includes(f.age)) o.age = f.age; if (Array.isArray(f.aims)) o.aims = AIMS.map(a => a.id).filter(a => f.aims.includes(a)); if (f.where === 'in' || f.where === 'out') o.where = f.where; o.bare = f.bare ? 1 : 0; o.quick = f.quick ? 1 : 0; return o; }
const tryFits = (d, s, f) => (!f.age || s.id === f.age) && (!f.aims.length || f.aims.some(a => d.aims.includes(a))) && (!f.where || d.where === 'any' || d.where === f.where) && (!f.bare || !d.need.length) && (!f.quick || d.mins <= QUICK);
const tryList = (stages, f) => live(stages).flatMap(s => s.dos.filter(d => tryFits(d, s, f)).map(d => ({ d, s })));
const tryCount = (stages, f, patch) => tryList(stages, { ...f, ...patch }).length;
const tryOn = f => !!(f.age || f.aims.length || f.where || f.bare || f.quick);
/* When nothing fits: the smallest changes that do give something. First let go of one practical filter, then the nearest age, then another purpose at this age, and last everything. */
function tryNear(stages, f) { const out = [], L = live(stages), add = (kind, patch, more = {}) => { const n = tryCount(stages, f, patch); if (n) out.push({ kind, patch, n, ...more }); return n; };
  const loose = [f.quick && ['quick', { quick: 0 }], f.bare && ['bare', { bare: 0 }], f.where && ['where', { where: '' }]].filter(Boolean);
  for (const [k, patch] of loose) add(k, patch);
  if (loose.length > 1 && !out.length) add('plain', { quick: 0, bare: 0, where: '' });
  if (f.age) { const i = L.findIndex(s => s.id === f.age); L.map((s, j) => [s, Math.abs(j - i)]).filter(x => x[1]).sort((a, b) => a[1] - b[1]).forEach(([s]) => add('age', { age: s.id }, { stage: s.id })); }
  if (f.aims.length) AIMS.filter(a => !f.aims.includes(a.id)).map(a => ({ a, n: tryCount(stages, f, { aims: [a.id] }) })).filter(x => x.n).sort((x, y) => y.n - x.n).slice(0, 2).forEach(x => out.push({ kind: 'aim', patch: { aims: [x.a.id] }, n: x.n, aim: x.a.id }));
  if (!out.length) add('all', tryBlank());
  return out.slice(0, 5); }

const LB = { AIMS, AIM, WHERE, QUICK, tryBlank, tryClean, tryFits, tryList, tryCount, tryOn, tryNear, deck, round, sceneErr, figErr, FIGS, DAYC, findIndex, findTerms, findRe, search, ALIAS, WHO, TOPICS, TOPIC, TOYS, MONTH, iso, date, age, stageAt, lms, valOf, zOf, pctOf, Z, LINES, band, LIMIT, measureOk, nightHours, sleepHours, dayRules, clock, live, trail, PASS, isDone, nextUp, progress, stagePct, RANKS, rank, stars, rng, shuffle, pairErr, validate };
root.LB = LB; if (typeof module !== 'undefined') module.exports = LB;
})(typeof globalThis !== 'undefined' ? globalThis : this);
