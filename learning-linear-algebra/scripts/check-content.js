/* Checks the written content.   node scripts/check-content.js            (every content file that exists)
                                 node scripts/check-content.js stories    (only src/stories.js)
                                 node scripts/check-content.js terms      (only src/terms.js)
                                 node scripts/check-content.js theory     (only the theory cards, src/theory-a.js, -b.js, -c.js)

   Every text is a pair [English, 中文].

   A story (src/stories.js, `const LA_STORIES = [...]`), two for each chapter. Each one is a real use of the idea:
   something people use or see, never the history of who invented it. src/scenes*.js holds its moving picture.
   { id: 'det-zoom',                  // '<chapter id>-<short slug>', lower case, unique
     ch: 'det',                       // chapter id
     who: ['The zoom on a phone camera', '手机相机的变焦'],   // the thing the story is about
     t: [title, 标题],
     where: ['In the camera app of any phone', '任何一部手机的相机里'],
     hook: [one sentence that makes you want to read on, 同样的一句话],
     s: [[English paragraph, 中文段落], ...],   // exactly 4 short paragraphs, one for each beat of the moving picture
     so: [what it shows about this chapter's idea, 它说明了什么],
     src: [where the story comes from, 出处] }

   A term (src/terms.js, `const LA_TERMS = [...]`), exactly the ids listed in TERMS below:
   { id: 'determinant', ch: 'det',
     n: ['Determinant', '行列式'],
     one: [what it is, in one plain sentence, 一句话说清它是什么],
     like: [a comparison from daily life, 生活里的比方],
     ex: [a tiny example with small whole numbers, 一个用小整数的例子],
     trap: [the usual misunderstanding and what is true instead, 常见的误解] }

   A theory card (src/theory-a.js, -b.js, -c.js; the shape is described at the top of src/theory.js). Every term belongs to exactly
   one card. Checked here: all its parts are there in both languages, its links lead to cards that exist, and the writing rules.
   That its worked example is right is checked by the tests, which compute every number again.                                    */
const fs = require('fs'), path = require('path'), R = (...p) => path.join(__dirname, '..', ...p);
const CHAPTERS = ['vec', 'span', 'map', 'mul', 'det', 'sys', 'dot', 'eig', 'basis'];
const TERMS = { vec: ['vector', 'scalar', 'component', 'addition', 'scaling', 'length', 'unitvec'], span: ['combination', 'span', 'independent', 'dependent', 'basis', 'dimension'],
  map: ['transformation', 'linear', 'matrix', 'column', 'identity', 'rotation', 'shear', 'reflection'], mul: ['matvec', 'product', 'composition', 'inverse', 'order'],
  det: ['determinant', 'areafactor', 'orientation', 'singular'], sys: ['system', 'augmented', 'rowop', 'elimination', 'rank', 'nullspace', 'solutions'],
  dot: ['dot', 'orthogonal', 'projection', 'angle', 'leastsquares', 'similarity'], eig: ['eigenvector', 'eigenvalue', 'steady', 'power'], basis: ['coordinates', 'changebasis', 'diagonal', 'diagonalize'] };
const PER = 2, PARAS = 4;
const words = s => s.trim().split(/\s+/).length, zh = s => (s.match(/[\u4e00-\u9fff]/g) || []).length, hasZh = s => /[\u4e00-\u9fff]/.test(s);
const errs = [];
const pairCheck = (e, p, name) => { if (!Array.isArray(p) || p.length !== 2 || typeof p[0] !== 'string' || typeof p[1] !== 'string' || !p[0].trim() || !p[1].trim()) { e(`${name} must be [English, 中文]`); return false; }
  if (hasZh(p[0])) e(`${name}: Chinese characters in the English text`); if (!hasZh(p[1])) e(`${name}: no Chinese in the Chinese text`);
  for (const x of p) { if (/—|–|--/.test(x)) e(`${name}: no dashes, use a comma, a colon or a new sentence (a minus sign in a formula is "−")`); if (/\s{2,}|^\s|\s$/.test(x)) e(`${name}: stray spaces`); if (/["“”]/.test(x) || /[「」『』]/.test(x)) e(`${name}: no quotation marks, tell it in your own words`); }
  if (/[,;!?]$/.test(p[1]) || /\.$/.test(p[1])) e(`${name}: Chinese text must end with Chinese punctuation`); return true; };
function stories(list) { const E = m => errs.push(`stories: ${m}`); if (!Array.isArray(list)) return E('must export an array'); const ids = new Set();
  for (const c of CHAPTERS) { const n = list.filter(s => s.ch === c).length; if (n !== PER) E(`${c}: ${n} stories, need exactly ${PER}`); }
  for (const s of list) { const at = s.id || '(no id)', e = m => E(`${at}: ${m}`);
    if (!CHAPTERS.includes(s.ch)) { e(`unknown chapter: ${s.ch}`); continue; }
    if (!/^[a-z0-9-]+$/.test(s.id || '') || !s.id.startsWith(s.ch + '-')) e('id must be "<chapter id>-<slug>" in lower case'); if (ids.has(s.id)) e('id used twice'); ids.add(s.id);
    for (const k of ['who', 't', 'where', 'hook', 'so', 'src']) pairCheck(e, s[k], k);
    if (!Array.isArray(s.s) || s.s.length !== PARAS) e(`s must be ${PARAS} paragraphs, one for each beat of the scene`); else s.s.forEach((p, i) => { if (!pairCheck(e, p, `s[${i}]`)) return;
      if (words(p[0]) < 28 || words(p[0]) > 75) e(`s[${i}]: English paragraph has ${words(p[0])} words, keep it between 28 and 75`); if (zh(p[1]) < 40 || zh(p[1]) > 170) e(`s[${i}]: Chinese paragraph has ${zh(p[1])} characters, keep it between 40 and 170`); });
    if (s.t && s.t[0] && (words(s.t[0]) > 8 || zh(s.t[1]) > 14)) e('title too long (at most 8 English words, 14 Chinese characters)');
    if (s.hook && s.hook[0] && (s.hook[0].length > 170 || words(s.hook[0]) < 8 || zh(s.hook[1]) > 80)) e('hook must be one sentence: 8 words to 170 letters in English, at most 80 Chinese characters');
    if (s.so && s.so[0] && (words(s.so[0]) < 18 || words(s.so[0]) > 60)) e(`so has ${words(s.so[0])} English words, keep it between 18 and 60`);
    if (s.where && s.where[0] && s.where[0].length > 48) e('where too long'); if (s.who && s.who[0] && s.who[0].length > 44) e('who too long'); } }
function terms(list) { const E = m => errs.push(`terms: ${m}`); if (!Array.isArray(list)) return E('must export an array'); const want = Object.entries(TERMS).flatMap(([c, a]) => a.map(id => [id, c])), ids = list.map(x => x.id);
  for (const [id, c] of want) { const x = list.filter(y => y.id === id); if (x.length !== 1) E(`${id}: found ${x.length} times, need exactly once`); else if (x[0].ch !== c) E(`${id}: ch must be ${c}`); }
  for (const id of ids) if (!want.some(w => w[0] === id)) E(`${id}: not in the list of terms`);
  for (const x of list) { const e = m => E(`${x.id}: ${m}`); for (const k of ['n', 'one', 'like', 'ex', 'trap']) pairCheck(e, x[k], k);
    if (x.n && x.n[0] && (words(x.n[0]) > 4 || zh(x.n[1]) > 8)) e('name too long');
    const len = (k, a, b, za, zb) => { if (!x[k] || !x[k][0]) return; if (words(x[k][0]) < a || words(x[k][0]) > b) e(`${k} has ${words(x[k][0])} English words, keep it between ${a} and ${b}`); if (zh(x[k][1]) < za || zh(x[k][1]) > zb) e(`${k} has ${zh(x[k][1])} Chinese characters, keep it between ${za} and ${zb}`); };
    len('one', 8, 34, 10, 70); len('like', 12, 48, 16, 100); len('ex', 8, 48, 8, 100); len('trap', 12, 48, 16, 100); } }
/* the theory cards: T is what src/theory.js exports once the card files are loaded */
function theory(T) { const E = m => errs.push(`theory: ${m}`); if (!T || !Array.isArray(T.CARDS)) return E('must export CARDS'); const all = Object.values(TERMS).flat(), ids = new Set(), ticks = s => (s.match(/`/g) || []).length;
  for (const id of all) { const n = T.CARDS.filter(c => (c.words || []).includes(id)).length; if (n !== 1) E(`the word ${id} is on ${n} cards, need exactly one`); }
  for (const c of CHAPTERS) if (!T.CARDS.some(x => x.ch === c)) E(`${c}: no card for this chapter`);
  for (const c of T.CARDS) { const at = c.id || '(no id)', e = m => E(`${at}: ${m}`);
    if (!/^[a-z]+$/.test(c.id || '')) e('id must be lower case letters'); if (ids.has(c.id)) e('id used twice'); ids.add(c.id); if (!CHAPTERS.includes(c.ch)) e(`unknown chapter: ${c.ch}`);
    if (!Array.isArray(c.words) || !c.words.length) { e('needs at least one glossary word'); continue; } for (const w of c.words) if (!all.includes(w)) e(`unknown word: ${w}`);
    for (const k of ['pre', 'next']) { if (!Array.isArray(c[k])) { e(`${k} must be a list`); continue; } for (const id of c[k]) { if (id === c.id) e(`${k} points at the card itself`); if (!T.CARDS.some(x => x.id === id)) e(`${k}: no card called ${id}`); } }
    if (!c.ex || typeof c.ex.check !== 'function' || !Array.isArray(c.ex.steps) || c.ex.steps.length < 2) { e('needs a worked example: a question, at least two steps, and a check that computes its numbers again'); continue; }
    if (!c.pic || typeof c.pic.draw !== 'function' || typeof c.pic.read !== 'function' || !c.pic.S) { e('needs a picture: S, tip, draw and read'); continue; }
    if (!Array.isArray(c.def) || !c.def.length) e('needs a definition'); if (!Array.isArray(c.why) || !c.why.length) e('needs a reason why it is true'); if (!Array.isArray(c.fx) || c.fx.length < 2) e('needs at least two formulas');
    /* a step of an example may be nothing but a formula, the same in both languages */
    for (const [name, p] of T.texts(c)) { const found = [], bare = Array.isArray(p) && typeof p[0] === 'string' && (p[0].match(/[A-Za-z]{3,}/g) || []).length < 3; if (!pairCheck(m => found.push(m), p, name)) { found.forEach(e); continue; } found.filter(m => !(bare && /no Chinese in the Chinese text/.test(m))).forEach(e); if (ticks(p[0]) % 2 || ticks(p[0]) !== ticks(p[1])) e(`${name}: the formulas between backticks do not match in the two languages`); }
    (c.fx || []).forEach(([f], i) => { if (Array.isArray(f)) { if (hasZh(f[0]) || !hasZh(f[1])) e(`fx[${i}]: a formula with words must be [English, 中文]`); } else if (typeof f !== 'string' || !f.trim() || hasZh(f)) e(`fx[${i}]: a formula is one string for both languages, with no Chinese in it`); });
    if (c.n && c.n[0] && (words(c.n[0]) > 7 || zh(c.n[1]) > 12)) e('name too long'); if (c.one && c.one[0] && (words(c.one[0]) < 12 || words(c.one[0]) > 45)) e(`one has ${words(c.one[0])} English words, keep it between 12 and 45`);
    const total = list => (list || []).reduce((a, p) => a + (p && p[0] ? words(p[0]) : 0), 0); if (total(c.def) < 50) e('the definition is too short to be complete'); if (total(c.why) < 30) e('the reason why is too short'); } }
const loadTheory = () => { require(R('src', 'core.js')); require(R('src', 'plane.js')); const T = require(R('src', 'theory.js')); for (const f of ['a', 'b', 'c']) require(R('src', `theory-${f}.js`)); return T; };
const FILES = { stories: ['LA_STORIES', stories], terms: ['LA_TERMS', terms], theory: ['LA_THEORY', theory, loadTheory] };
if (require.main === module) { const only = process.argv[2]; let n = 0;
  for (const [f, [, fn, load]] of Object.entries(FILES)) { if (only && only !== f) continue; if (!fs.existsSync(R('src', f + '.js'))) { if (only) errs.push(`${f}: file not found`); continue; } n++; fn(load ? load() : require(R('src', f + '.js'))); }
  if (errs.length) { console.log(errs.join('\n')); console.log(`\n${errs.length} problems`); process.exit(1); } console.log(`OK (${n} content files checked)`); }
module.exports = { CHAPTERS, TERMS, PER, PARAS, loadTheory, check: { stories, terms, theory, errs } };
