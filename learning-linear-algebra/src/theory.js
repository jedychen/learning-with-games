/* Theory cards: the full mathematics behind each idea of the game. The cards themselves are in theory-a.js, -b.js and -c.js.
   No screen code here, so the same file runs in node for the tests.

   The glossary (terms.js) and the cards are one thing in two sizes: every glossary word belongs to exactly one card (its `words`),
   the word's four short texts are shown on that card, and tapping the word anywhere opens the card at that word.

   A card. Every text is a pair [English, 中文]. In a text, `…` between backticks is a formula.
   { id, ch: chapter id, n: name, words: [glossary ids],
     one:  the idea in one plain sentence,
     def:  [paragraphs]  the precise definition, with notation,
     fx:   [[formula, note?]]  the formulas; a formula is one string for both languages, the note is a pair,
     ex:   { q, steps: [..], given: [matrices used], check: LA => [[what the text says, what the maths gives]] }  a worked example,
     why:  [paragraphs]  why it is true,
     pic:  { S: state, tip, draw(S) -> a picture for plane.js, read(S) -> [[label, value]], btns(S) -> [[id, label]], press(S, id), tidy(S) },
     traps: [more mistakes; the traps of its words are shown first],
     check: LA => [[said, computed]]  for numbers stated outside the example,
     pre: [cards it builds on], next: [cards it leads to] }

   A formula is written in plain text:  [a, b; c, d] is a matrix (rows split by ";", cells by ","; "|" starts the right-hand column of a table),
   [x; y] is a column,  {a // b} is a fraction. A 2 by 2 matrix gets the game's two colours: first column red (î), second green (ĵ).
   Start with ":" for a plain one:  [: a, b; c, d].                                                                              */
(function (root) {
'use strict';
const CARDS = [], esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- formulas, laid out with plain HTML ---------- */
/* small raised and lowered letters (v₁, A⁻¹, aᵢⱼ) are set as real sub and superscripts, so that they look the same in every font */
const LOW = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9', 'ᵢ': 'i', 'ⱼ': 'j', 'ₖ': 'k', 'ₙ': 'n', 'ₘ': 'm' }, HIGH = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '−', '⁺': '+', 'ⁿ': 'n', 'ᵐ': 'm', 'ᵀ': 'T' };
const run = (map, tag) => { const re = new RegExp(`[${Object.keys(map).join('')}]+`, 'g'); return s => s.replace(re, m => `<${tag}>${[...m].map(c => map[c]).join('')}</${tag}>`); }, lows = run(LOW, 'sub'), highs = run(HIGH, 'sup'), sx = html => highs(lows(html)), tx = s => sx(esc(s));
const FR = /\{([^{}]*?)\s*\/\/\s*([^{}]*?)\}/g;
const inner = s => { let o = '', i = 0, m; FR.lastIndex = 0; while ((m = FR.exec(s))) { o += tx(s.slice(i, m.index)) + `<span class="ff"><span>${tx(m[1].trim())}</span><span>${tx(m[2].trim())}</span></span>`; i = FR.lastIndex; } return o + tx(s.slice(i)); };
const mat = body => { const plain = body[0] === ':', src = plain ? body.slice(1) : body;
  const rows = src.split(';').map(r => { const cells = []; let bar = false; for (const part of r.split(/([,|])/)) { if (part === ',') continue; if (part === '|') { bar = true; continue; } cells.push([part.trim(), bar]); bar = false; } return cells; });
  const n = Math.max(...rows.map(r => r.length)), two = !plain && n === 2 && rows.length === 2 && !rows.some(r => r.some(c => c[1]));
  return `<span class="fm${two ? ' c2' : ''}${n === 1 ? ' c1' : ''}" role="img" aria-label="${esc('[' + src.trim() + ']')}"><span class="fmg" style="grid-template-columns:repeat(${n},auto)">${rows.map(r => r.map(([c, bar]) => `<span${bar ? ' class="fbar"' : ''}>${inner(c)}</span>`).join('')).join('')}</span></span>`; };
const fx = s => { const re = /\[([^\[\]]*;[^\[\]]*)\]/g; let o = '', i = 0, m; while ((m = re.exec(s))) { o += inner(s.slice(i, m.index)) + mat(m[1]); i = re.lastIndex; } return o + inner(s.slice(i)); };

/* ---------- glossary words inside running text ----------
   The names a word answers to in a sentence, [English, 中文]. Only names that are safe in any sentence are listed:
   a short everyday word (order, power, dot, 基, 列) is left out so that it never links by mistake. */
const ALIAS = {
  vector: [['vector', 'vectors'], ['向量']], scalar: [['scalar', 'scalars'], ['标量']], component: [['component', 'components'], ['分量']], addition: [['vector addition'], ['向量加法']], scaling: [['scaling'], ['数乘']],
  length: [['length', 'magnitude'], ['长度']], unitvec: [['unit vector', 'unit vectors'], ['单位向量']],
  combination: [['linear combination', 'linear combinations'], ['线性组合']], span: [['span'], ['张成']], independent: [['linearly independent', 'linear independence', 'independent arrows', 'independent vectors', 'independent columns'], ['线性无关']], dependent: [['linearly dependent', 'linear dependence'], ['线性相关']],
  basis: [['basis'], ['一组基', '这组基']], dimension: [['dimension', 'dimensions'], ['维数']],
  transformation: [['linear transformation', 'linear transformations', 'transformation', 'transformations'], ['线性变换', '变换']], linear: [['linear'], ['线性']], matrix: [['matrix', 'matrices'], ['矩阵']], column: [['column', 'columns'], ['第一列', '第二列']], identity: [['identity matrix', 'identity'], ['单位矩阵']],
  rotation: [['rotation', 'rotations'], ['旋转']], shear: [['shear', 'shears'], ['剪切']], reflection: [['reflection', 'reflections'], ['反射']],
  matvec: [['matrix times a vector', 'matrix times vector'], ['矩阵乘向量']], product: [['matrix product'], ['矩阵乘积']], composition: [['composition'], ['复合']], inverse: [['inverse'], ['逆矩阵']], order: [['order of multiplication'], ['乘法顺序']],
  determinant: [['determinant', 'determinants'], ['行列式']], areafactor: [['area factor'], ['面积倍数']], orientation: [['orientation'], ['定向']], singular: [['singular'], ['奇异矩阵', '奇异']],
  system: [['linear system', 'linear systems', 'system of equations', 'systems of equations'], ['线性方程组', '方程组']], augmented: [['augmented matrix'], ['增广矩阵']], rowop: [['row operation', 'row operations', 'row move', 'row moves'], ['行变换']],
  elimination: [['elimination'], ['消元法', '消元']], rank: [['rank of'], ['矩阵的秩']], nullspace: [['null space'], ['零空间']], solutions: [['number of solutions'], ['解的个数']],
  dot: [['dot product', 'dot products'], ['点积']], orthogonal: [['orthogonal'], ['正交']], projection: [['projection'], ['投影']], angle: [['angle between'], ['夹角']], leastsquares: [['least squares'], ['最小二乘法', '最小二乘']], similarity: [['cosine similarity'], ['余弦相似度']],
  eigenvector: [['eigenvector', 'eigenvectors'], ['特征向量']], eigenvalue: [['eigenvalue', 'eigenvalues'], ['特征值']], steady: [['steady state'], ['稳态']], power: [['matrix power', 'matrix powers'], ['矩阵的幂']],
  coordinates: [['coordinates'], ['坐标']], changebasis: [['change of basis'], ['换基']], diagonal: [['diagonal matrix'], ['对角矩阵']], diagonalize: [['diagonalization', 'diagonalize', 'diagonalized'], ['对角化']] };
/* a name is not a link when these words follow it, or when these come just before it (一个数乘以 x is a number times x, not 数乘) */
const NOT = [{ linear: /^ (algebra|equation|map)/ }, { '线性': /^(代数|映射|方程)/, '变换': /^(矩阵)/, '坐标': /^[轴系]/, '数乘': /^[以上]/ }], NOTB = [{}, { '数乘': /[个串些每倍]$/ }];
const FIND = [0, 1].map(lang => { const by = new Map(); for (const [id, a] of Object.entries(ALIAS)) for (const w of a[lang]) by.set(w.toLowerCase(), id); const list = [...by.keys()].sort((a, b) => b.length - a.length).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return { by, re: new RegExp(lang ? list.join('|') : `\\b(?:${list.join('|')})\\b`, lang ? 'g' : 'gi') }; });
/* plain text to HTML: each glossary word becomes a button the first time it appears. o.skip: words not to link, o.seen: words linked earlier in the same block, o.off: no links */
function link(s, lang, o = {}) { if (o.off) return esc(s); const { by, re } = FIND[lang], seen = o.seen || new Set(); let out = '', i = 0, m; re.lastIndex = 0;
  while ((m = re.exec(s))) { const w = m[0], id = by.get(w.toLowerCase()), no = NOT[lang][w.toLowerCase()], nb = NOTB[lang][w]; if (!id || seen.has(id) || (o.skip && o.skip.has(id)) || (no && no.test(s.slice(re.lastIndex))) || (nb && nb.test(s.slice(0, m.index)))) continue;
    seen.add(id); out += esc(s.slice(i, m.index)) + `<button class="tl" data-term="${id}">${esc(w)}</button>`; i = re.lastIndex; }
  return out + esc(s.slice(i)); }
/* a text with formulas between backticks */
const prose = (s, lang, o = {}) => String(s).split('`').map((seg, i) => i % 2 ? `<span class="fi">${fx(seg)}</span>` : sx(link(seg, lang, o))).join('');

/* a matrix, and a table of exact fractions, written the way formulas are written here */
const mf = m => '[' + m.map(r => r.map(x => root.LA.fmt(x)).join(', ')).join('; ') + ']';
const tf = A => '[' + A.map(r => r.slice(0, -1).map(x => root.LA.F.str(x)).join(', ') + ' | ' + root.LA.F.str(r[r.length - 1])).join('; ') + ']';

/* ---------- the cards ---------- */
const add = (...cards) => { CARDS.push(...cards); };
const get = id => CARDS.find(c => c.id === id) || null;
const ofTerm = t => CARDS.find(c => c.words.includes(t)) || null;
/* which card explains a kind of question, and which one a real use */
const KIND = { add: 'vecops', scale: 'vecops', len: 'length', comb: 'combination', indep: 'independence', whichM: 'matrix', whichPic: 'matrix', matvec: 'matvec', prod: 'product', order: 'product', inv: 'inverse', det: 'determinant', detMean: 'detsign',
  dot: 'dot', perp: 'dot', proj: 'projection', sys: 'system', nsol: 'solutions', eigv: 'eigen', eigl: 'eigen', coords: 'coordinates' };
const STORY = { 'vec-game': 'vecops', 'vec-ferry': 'vecops', 'span-rgb': 'combination', 'span-claw': 'basis', 'map-picture': 'matrix', 'map-font': 'moves', 'mul-edit': 'product', 'mul-ai': 'matvec', 'det-zoom': 'determinant', 'det-selfie': 'detsign',
  'sys-recipe': 'system', 'sys-scan': 'elimination', 'dot-light': 'dot', 'dot-search': 'angle', 'eig-sway': 'eigen', 'eig-pagerank': 'powers', 'basis-city': 'coordinates', 'basis-jpeg': 'diagonalization' };
/* the cards behind one step: those of its glossary words, in that order */
const ofStop = s => [...new Set((s.terms || []).map(t => ofTerm(t)).filter(Boolean))];
/* every pair of texts on a card, with a name for error messages */
const texts = c => { const out = [['n', c.n], ['one', c.one], ['ex.q', c.ex.q], ['pic.tip', c.pic.tip]]; c.def.forEach((p, i) => out.push([`def[${i}]`, p])); c.why.forEach((p, i) => out.push([`why[${i}]`, p])); c.ex.steps.forEach((p, i) => out.push([`ex.steps[${i}]`, p]));
  (c.traps || []).forEach((p, i) => out.push([`traps[${i}]`, p])); c.fx.forEach((f, i) => { if (f[1]) out.push([`fx[${i}] note`, f[1]]); }); return out; };

root.LA_THEORY = { CARDS, add, get, ofTerm, ofStop, KIND, STORY, ALIAS, fx, mf, tf, prose, link, texts, esc, tx }; if (typeof module !== 'undefined') module.exports = root.LA_THEORY;
})(typeof globalThis !== 'undefined' ? globalThis : this);
