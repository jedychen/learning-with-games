/* Checks the shape of the content files.   node scripts/check.js            (all files that exist)
                                             node scripts/check.js thinkers-east   (one file)                */
const fs = require('fs'), path = require('path'), R = (...p) => path.join(__dirname, '..', ...p);
const TRADS = ['greek', 'europe', 'china', 'india', 'japan', 'islam'], ERAS = ['ancient', 'medieval', 'early', 'modern', 'now'];
const SCHOOLS = ['presocratic', 'classical', 'cynic', 'epicurean', 'stoic', 'christian', 'islamic', 'renaissance', 'rationalist', 'empiricist', 'contract', 'idealist', 'utilitarian', 'existentialist', 'marxist', 'pragmatist', 'analytic', 'political', 'poststructural', 'confucian', 'daoist', 'mohist', 'legalist', 'buddhist', 'zen', 'neoconfucian', 'newconfucian', 'vedanta', 'nonviolence', 'kyoto'];
const AREAS = ['ethics', 'knowledge', 'reality', 'self', 'society', 'meaning', 'logic'];
/* id | English name | 中文名 | born | died | dates uncertain | tradition | era | school | school label disputed */
const ROSTER = `
heraclitus|Heraclitus|赫拉克利特|-535|-475|1|greek|ancient|presocratic|0
socrates|Socrates|苏格拉底|-470|-399|0|greek|ancient|classical|0
plato|Plato|柏拉图|-428|-348|1|greek|ancient|classical|0
aristotle|Aristotle|亚里士多德|-384|-322|0|greek|ancient|classical|0
diogenes|Diogenes of Sinope|第欧根尼|-412|-323|1|greek|ancient|cynic|0
epicurus|Epicurus|伊壁鸠鲁|-341|-270|0|greek|ancient|epicurean|0
epictetus|Epictetus|爱比克泰德|50|135|1|greek|ancient|stoic|0
marcus|Marcus Aurelius|马可·奥勒留|121|180|0|greek|ancient|stoic|0
augustine|Augustine of Hippo|奥古斯丁|354|430|0|europe|ancient|christian|0
aquinas|Thomas Aquinas|托马斯·阿奎那|1225|1274|0|europe|medieval|christian|0
machiavelli|Niccolò Machiavelli|马基雅维利|1469|1527|0|europe|early|renaissance|0
hobbes|Thomas Hobbes|霍布斯|1588|1679|0|europe|early|contract|0
descartes|René Descartes|笛卡尔|1596|1650|0|europe|early|rationalist|0
spinoza|Baruch Spinoza|斯宾诺莎|1632|1677|0|europe|early|rationalist|0
locke|John Locke|洛克|1632|1704|0|europe|early|empiricist|0
leibniz|Gottfried Wilhelm Leibniz|莱布尼茨|1646|1716|0|europe|early|rationalist|0
hume|David Hume|休谟|1711|1776|0|europe|early|empiricist|0
rousseau|Jean-Jacques Rousseau|卢梭|1712|1778|0|europe|early|contract|0
kant|Immanuel Kant|康德|1724|1804|0|europe|early|idealist|1
hegel|G. W. F. Hegel|黑格尔|1770|1831|0|europe|modern|idealist|0
schopenhauer|Arthur Schopenhauer|叔本华|1788|1860|0|europe|modern|idealist|1
mill|John Stuart Mill|约翰·斯图尔特·密尔|1806|1873|0|europe|modern|utilitarian|0
kierkegaard|Søren Kierkegaard|克尔凯郭尔|1813|1855|0|europe|modern|existentialist|0
marx|Karl Marx|马克思|1818|1883|0|europe|modern|marxist|0
james|William James|威廉·詹姆斯|1842|1910|0|europe|modern|pragmatist|0
nietzsche|Friedrich Nietzsche|尼采|1844|1900|0|europe|modern|existentialist|1
russell|Bertrand Russell|罗素|1872|1970|0|europe|now|analytic|0
wittgenstein|Ludwig Wittgenstein|维特根斯坦|1889|1951|0|europe|now|analytic|0
heidegger|Martin Heidegger|海德格尔|1889|1976|0|europe|now|existentialist|1
popper|Karl Popper|波普尔|1902|1994|0|europe|now|analytic|1
sartre|Jean-Paul Sartre|萨特|1905|1980|0|europe|now|existentialist|0
arendt|Hannah Arendt|阿伦特|1906|1975|0|europe|now|political|0
beauvoir|Simone de Beauvoir|波伏瓦|1908|1986|0|europe|now|existentialist|0
camus|Albert Camus|加缪|1913|1960|0|europe|now|existentialist|1
rawls|John Rawls|罗尔斯|1921|2002|0|europe|now|political|0
foucault|Michel Foucault|福柯|1926|1984|0|europe|now|poststructural|0
singer|Peter Singer|彼得·辛格|1946||0|europe|now|utilitarian|0
laozi|Laozi|老子|-571|-471|1|china|ancient|daoist|0
confucius|Confucius|孔子|-551|-479|0|china|ancient|confucian|0
mozi|Mozi|墨子|-470|-391|1|china|ancient|mohist|0
mencius|Mencius|孟子|-372|-289|1|china|ancient|confucian|0
zhuangzi|Zhuangzi|庄子|-369|-286|1|china|ancient|daoist|0
xunzi|Xunzi|荀子|-310|-235|1|china|ancient|confucian|0
hanfei|Han Feizi|韩非|-280|-233|1|china|ancient|legalist|0
huineng|Huineng|慧能|638|713|0|china|medieval|zen|0
zhuxi|Zhu Xi|朱熹|1130|1200|0|china|medieval|neoconfucian|0
wangyangming|Wang Yangming|王阳明|1472|1529|0|china|early|neoconfucian|0
hushi|Hu Shi|胡适|1891|1962|0|china|now|pragmatist|0
fengyoulan|Feng Youlan|冯友兰|1895|1990|0|china|now|newconfucian|0
buddha|The Buddha|佛陀|-563|-483|1|india|ancient|buddhist|0
nagarjuna|Nāgārjuna|龙树|150|250|1|india|ancient|buddhist|0
shankara|Śaṅkara|商羯罗|788|820|1|india|medieval|vedanta|0
gandhi|Mahatma Gandhi|甘地|1869|1948|0|india|now|nonviolence|0
dogen|Dōgen|道元|1200|1253|0|japan|medieval|zen|0
nishida|Nishida Kitarō|西田几多郎|1870|1945|0|japan|now|kyoto|0
avicenna|Avicenna (Ibn Sīnā)|伊本·西那|980|1037|0|islam|medieval|islamic|0
ghazali|Al-Ghazālī|安萨里|1058|1111|0|islam|medieval|islamic|0`.trim().split('\n').map(l => { const [id, en, zh, b, d, approx, trad, era, school, fuzzy] = l.split('|'); return { id, n: [en, zh], y: [+b, d === '' ? null : +d], approx: approx === '1', trad, era, school, fuzzy: fuzzy === '1' }; });
const IDEAS = 'virtue-ethics golden-mean eudaimonia utilitarianism categorical-imperative ren li-ritual golden-rule universal-love human-nature-good human-nature-bad ahimsa ataraxia dichotomy-of-control harm-principle socratic-method rationalism empiricism skepticism cogito tabula-rasa problem-of-induction falsification pragmatism language-games theory-of-forms dao yin-yang wu-wei li-qi brahman-atman emptiness dependent-origination impermanence idealism materialism dialectic no-self bundle-theory mind-body-dualism liangzhi unity-of-knowledge-and-action sudden-enlightenment social-contract state-of-nature general-will veil-of-ignorance mandate-of-heaven rule-by-law rectification-of-names alienation historical-materialism banality-of-evil power-knowledge natural-rights satyagraha existence-precedes-essence bad-faith the-absurd will-to-power eternal-return leap-of-faith four-noble-truths xiaoyao syllogism thought-experiment'.split(' ');
const FILES = { 'thinkers-west1': ROSTER.slice(0, 19).map(r => r.id), 'thinkers-west2': ROSTER.slice(19, 37).map(r => r.id), 'thinkers-east': ROSTER.slice(37).map(r => r.id) };

const errs = []; const bad = (w, m) => errs.push(`${w}: ${m}`);
const cjk = s => /[\u4e00-\u9fff]/.test(s);
/* ref: the thinker's own words for an idea, from a named place in a book.
   { o: language the words were first written or recorded in,
     q: [English, 中文]   // if o is 'en', q[0] is the original wording exactly; if o is 'zh', q[1] is the original text exactly; otherwise both are translations
     at: [where, 出处] }   // the work and the place in it: chapter, book, section or page
   Books still in copyright (the author died in 1955 or later, or is alive) are quoted in one short sentence only. */
const LANGS = ['zh', 'en', 'grc', 'la', 'de', 'fr', 'it', 'da', 'nl', 'sa', 'pi', 'ja', 'ar', 'fa', 'gu'];
function ref(w, v, r) { if (!v || typeof v !== 'object') return bad(w, 'every idea needs ref: { o, q: [English, 中文], at: [where, 出处] }');
  if (!LANGS.includes(v.o)) bad(w, `o must be one of ${LANGS.join(', ')}`);
  for (const [k, max, zmax] of [['q', 300, 130], ['at', 110, 60]]) { const x = v[k]; if (!Array.isArray(x) || x.length !== 2 || typeof x[0] !== 'string' || typeof x[1] !== 'string' || !x[0].trim() || !cjk(x[1])) { bad(w, `${k} must be [English, 中文]`); continue; }
    if (x[0].length > max) bad(w, `${k}: English is ${x[0].length} characters, the limit is ${max}`); if (x[1].length > zmax) bad(w, `${k}: Chinese is ${x[1].length} characters, the limit is ${zmax}`);
    if (/\s{2,}|^\s|\s$/.test(x[0] + '|' + x[1]) || /^\s|\s$/.test(x[1])) bad(w, `${k}: stray spaces`); if (cjk(x[0])) bad(w, `${k}: Chinese characters in the English text`); }
  if (v.q && typeof v.q[0] === 'string') { const n = v.q[0].trim().split(/\s+/).length; if (n < 4) bad(w, 'q is too short to mean anything');
    if ((r.y[1] == null || r.y[1] >= 1955) && n > 25) bad(w, `q: ${n} English words from a book still in copyright, keep it to one sentence of at most 25 words`); else if (n > 50) bad(w, `q: ${n} English words, keep it to 50 at most`); }
  if (v.o === 'zh' && r.trad !== 'china') bad(w, 'o is zh but the thinker is not Chinese'); }
function pair(w, v, max, zmax) { if (!Array.isArray(v) || v.length < 2 || typeof v[0] !== 'string' || typeof v[1] !== 'string') return bad(w, 'must be [English, 中文]'); if (!v[0].trim()) bad(w, 'English is empty'); if (!cjk(v[1])) bad(w, 'Chinese is missing'); if (max && v[0].length > max) bad(w, `English is ${v[0].length} characters, the limit is ${max}`); if (max && v[1].length > (zmax || Math.round(max * .6))) bad(w, `Chinese is ${v[1].length} characters, the limit is ${zmax || Math.round(max * .6)}`); if (/—|--/.test(v[0])) bad(w, 'no dashes in English, use a comma or a full stop'); }
const ids = new Set(ROSTER.map(r => r.id));
function thinkers(file, list) { const want = FILES[file]; if (!Array.isArray(list)) return bad(file, 'must export an array');
  const got = list.map(t => t.id); want.forEach(id => got.includes(id) || bad(file, `missing thinker "${id}"`)); got.forEach(id => want.includes(id) || bad(file, `unexpected thinker "${id}"`));
  for (const t of list) { const r = ROSTER.find(x => x.id === t.id), w = `${file} ${t.id}`; if (!r) continue;
    for (const k of ['n', 'y', 'approx', 'trad', 'era', 'school', 'fuzzy']) if (JSON.stringify(t[k]) !== JSON.stringify(r[k])) bad(w, `${k} must be ${JSON.stringify(r[k])}`);
    pair(w + ' tag', t.tag, 40, 16); pair(w + ' home', t.home, 70, 30); pair(w + ' one', t.one, 170); pair(w + ' life', t.life, 330); pair(w + ' like', t.like, 250);
    if (!Array.isArray(t.ideas) || t.ideas.length !== 3) bad(w, 'ideas must have exactly 3 entries'); else t.ideas.forEach((i, k) => { pair(`${w} ideas[${k}].h`, i.h, 44, 18); pair(`${w} ideas[${k}].t`, i.t, 270); ref(`${w} ideas[${k}].ref`, i.ref, r); });
    if (!Array.isArray(t.works) || t.works.length < 1 || t.works.length > 3) bad(w, 'works must have 1 to 3 entries'); else t.works.forEach((x, k) => pair(`${w} works[${k}]`, x, 80, 40));
    if (!Array.isArray(t.claims) || t.claims.length !== 3) bad(w, 'claims must have exactly 3 entries'); else t.claims.forEach((c, k) => { pair(`${w} claims[${k}]`, c, 200); const last = r.n[0].replace(/\(.*\)/, '').trim().split(' ').pop(); if (c[0] && c[0].includes(last)) bad(`${w} claims[${k}]`, 'must not contain the thinker\'s name'); if (c[1] && c[1].includes(r.n[1])) bad(`${w} claims[${k}]`, 'must not contain the thinker\'s name'); });
    if (t.saying != null) { if (r.y[1] == null || r.y[1] >= 1900) bad(w, 'saying is only allowed for thinkers who died before 1900'); else if (!Array.isArray(t.saying) || t.saying.length !== 3) bad(w, 'saying must be [English, 中文, [source English, 出处]]'); else { pair(w + ' saying', t.saying, 150); pair(w + ' saying source', t.saying[2], 70, 40); } }
    for (const k of ['from', 'vs']) { if (!Array.isArray(t[k])) bad(w, `${k} must be an array of thinker ids`); else t[k].forEach(x => { if (!ids.has(x)) bad(w, `${k}: unknown thinker "${x}"`); if (x === t.id) bad(w, `${k} must not name the thinker itself`); }); }
    if (Array.isArray(t.vs) && (t.vs.length < 1 || t.vs.length > 2)) bad(w, 'vs must have 1 or 2 entries'); if (Array.isArray(t.from) && t.from.length > 3) bad(w, 'from has at most 3 entries');
    if (Array.isArray(t.from)) t.from.forEach(x => { const o = ROSTER.find(q => q.id === x); if (o && o.y[0] > r.y[0] + 5) bad(w, `from: "${x}" was born after ${t.id}`); }); } }
function ideas(X) { const file = 'ideas'; if (!X || !Array.isArray(X.IDEAS) || !Array.isArray(X.SCHOOLS)) return bad(file, 'must export { IDEAS: [...], SCHOOLS: [...] }');
  const got = X.IDEAS.map(i => i.id); IDEAS.forEach(id => got.includes(id) || bad(file, `missing idea "${id}"`)); got.forEach(id => IDEAS.includes(id) || bad(file, `unexpected idea "${id}"`));
  for (const i of X.IDEAS) { const w = `ideas ${i.id}`; pair(w + ' n', i.n, 44, 16); if (i.orig != null && typeof i.orig !== 'string') bad(w, 'orig must be a string'); if (!AREAS.includes(i.area)) bad(w, `area must be one of ${AREAS.join(', ')}`); if (i.school != null && !SCHOOLS.includes(i.school)) bad(w, `unknown school "${i.school}"`);
    if (!Array.isArray(i.by)) bad(w, 'by must be an array of thinker ids'); else i.by.forEach(x => ids.has(x) || bad(w, `by: unknown thinker "${x}"`));
    pair(w + ' def', i.def, 270); pair(w + ' like', i.like, 250); pair(w + ' ex', i.ex, 250); if (i.not != null) pair(w + ' not', i.not, 210);
    if (i.def && i.def[0] && i.n && i.def[0].toLowerCase().includes(i.n[0].toLowerCase())) bad(w + ' def', 'must not contain the name of the idea (it is used as a quiz clue)'); if (i.def && i.def[1] && i.n && i.def[1].includes(i.n[1])) bad(w + ' def', 'Chinese must not contain the name of the idea'); }
  const gs = X.SCHOOLS.map(s => s.id); SCHOOLS.forEach(id => gs.includes(id) || bad(file, `missing school "${id}"`)); gs.forEach(id => SCHOOLS.includes(id) || bad(file, `unexpected school "${id}"`));
  for (const s of X.SCHOOLS) { const w = `ideas school ${s.id}`; pair(w + ' n', s.n, 40, 16); pair(w + ' when', s.when, 60, 30); pair(w + ' one', s.one, 210); if (!Array.isArray(s.key)) bad(w, 'key must be an array of idea ids'); else s.key.forEach(x => IDEAS.includes(x) || bad(w, `key: unknown idea "${x}"`)); } }

if (require.main === module) { const only = process.argv[2], all = [...Object.keys(FILES), 'ideas'].filter(f => !only || f === only); let seen = 0;
  for (const f of all) { const p = R('src', f + '.js'); if (!fs.existsSync(p)) { if (only) bad(f, 'file not found'); continue; } seen++; let X; try { delete require.cache[require.resolve(p)]; X = require(p); } catch (e) { bad(f, 'does not load: ' + e.message); continue; } if (f === 'ideas') ideas(X); else thinkers(f, X); }
  if (errs.length) { console.log(errs.join('\n')); console.log(`\n${errs.length} problem(s)`); process.exit(1); } console.log(`OK (${seen} file${seen === 1 ? '' : 's'} checked)`); }
module.exports = { ROSTER, IDEAS, SCHOOLS, TRADS, ERAS, AREAS, FILES, check: { thinkers, ideas, errs } };
