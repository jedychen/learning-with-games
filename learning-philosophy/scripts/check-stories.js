/* Checks the story files.   node scripts/check-stories.js                 (all story files that exist)
                             node scripts/check-stories.js --part <file>   (a file that exports part of a list)
                             node scripts/check-stories.js stories-east    (one file)

   A story record:
   { id: 'socrates-trial',            // '<thinker id>-<short slug>', lower case, unique
     by: 'socrates',                  // thinker id
     t: [English title, 中文标题],
     where: ['Athens, 399 BCE', '雅典，公元前399年'],   // place and time, short
     kind: 'life' | 'legend' | 'parable',
            // life    = an event reported in historical sources
            // legend  = a traditional story about them that may not be true
            // parable = a story they told themselves, in their own writings or teaching
     hook: [one sentence that makes you want to read on, 同样的一句话],   // must NOT name the thinker
     s: [[English paragraph, 中文段落], ...],        // 6 to 9 paragraphs: the story itself, told in full as a story (scene, people, a turn, an ending).
                                      // 420 to 720 English words in all, 650 to 1350 Chinese characters in all. No lesson inside the story.
     idea: 0 | 1 | 2,                 // which of the thinker's three ideas (t.ideas[idea]) this story shows best
                                      // The page shows: the story, then the thinker's philosophy (taken from the thinker's own record).
                                      // Names: in the Chinese text a person from outside China carries the name in Latin letters at first mention, 凯勒丰（Chaerephon）;
                                      // in the English text a Chinese person carries the Chinese name at first mention, Yin Xi (尹喜).
     src: [where the story comes from, 出处] }                                                               */
const fs = require('fs'), path = require('path'), R = (...p) => path.join(__dirname, '..', ...p);
const P = require('../src/core.js'); globalThis.PH = P; const V = require('../src/view.js');
const FILES = { 'stories-west1': require('./check.js').FILES['thinkers-west1'], 'stories-west2': require('./check.js').FILES['thinkers-west2'], 'stories-east': require('./check.js').FILES['thinkers-east'] };
const KINDS = ['life', 'legend', 'parable'], PER = 2;
const bare = s => s.replace(/ ?\([\u4e00-\u9fff·]+\)/g, ''), words = s => bare(s).trim().split(/\s+/).length, zh = s => (s.match(/[\u4e00-\u9fff]/g) || []).length, hasZh = s => /[\u4e00-\u9fff]/.test(s);
const errs = [];
function stories(file, list) {
  const E = m => errs.push(`${file}: ${m}`), want = FILES[file];
  if (!Array.isArray(list)) return E('must export an array');
  const ids = new Set();
  for (const id of want) { const n = list.filter(s => s.by === id).length; if (n !== PER) E(`${id}: ${n} stories, need exactly ${PER}`); }
  for (const s of list) { const at = s.id || '(no id)', e = m => E(`${at}: ${m}`), t = P.t(s.by);
    if (!t || !want.includes(s.by)) { e(`"by" is not a thinker of this file: ${s.by}`); continue; }
    if (!/^[a-z0-9-]+$/.test(s.id || '') || !s.id.startsWith(s.by + '-')) e('id must be "<thinker id>-<slug>" in lower case');
    if (ids.has(s.id)) e('id used twice'); ids.add(s.id);
    if (!KINDS.includes(s.kind)) e(`kind must be one of ${KINDS.join(', ')}`);
    if (![0, 1, 2].includes(s.idea)) e('idea must be 0, 1 or 2');
    const pair = (p, name) => { if (!Array.isArray(p) || typeof p[0] !== 'string' || typeof p[1] !== 'string' || !p[0].trim() || !p[1].trim()) { e(`${name} must be [English, 中文]`); return false; }
      if (hasZh(bare(p[0]))) e(`${name}: Chinese characters in the English text (only a Chinese name in brackets is allowed)`); if (!hasZh(p[1])) e(`${name}: no Chinese in the Chinese text`);
      for (const x of p) { if (/—|–|--/.test(x)) e(`${name}: no dashes, use a comma, a colon or a new sentence`); if (/\s{2,}|^\s|\s$/.test(x)) e(`${name}: stray spaces`); }
      if (/[,.;:!?]$/.test(p[1]) || /"|'/.test(p[1])) e(`${name}: Chinese text must use Chinese punctuation`); return true; };
    for (const k of ['t', 'where', 'hook', 'src']) pair(s[k], k); if ('so' in s) e('"so" is no longer used: put what matters into the three takeaways');
    if (!Array.isArray(s.s) || s.s.length < 6 || s.s.length > 9) e('s must be 6 to 9 paragraphs'); else { let en = 0, cn = 0; s.s.forEach((p, i) => { if (!pair(p, `s[${i}]`)) return; en += words(p[0]); cn += zh(p[1]);
      if (words(p[0]) < 30 || words(p[0]) > 120) e(`s[${i}]: English paragraph has ${words(p[0])} words, keep it between 30 and 120`); if (zh(p[1]) < 45 || zh(p[1]) > 260) e(`s[${i}]: Chinese paragraph has ${zh(p[1])} characters, keep it between 45 and 260`); });
      if (en < 420 || en > 720) e(`the story has ${en} English words, keep it between 420 and 720`); if (cn < 650 || cn > 1350) e(`the story has ${cn} Chinese characters, keep it between 650 and 1350`); }
    if ('take' in s) e('"take" is no longer used: the page shows the story and then the philosophy');
    if (s.t && s.t[0] && (words(s.t[0]) > 8 || zh(s.t[1]) > 14)) e('title too long (at most 8 English words, 14 Chinese characters)');
    if (s.hook && s.hook[0] && (s.hook[0].length > 170 || words(s.hook[0]) < 8 || zh(s.hook[1]) > 80)) e('hook must be one sentence: 8 words to 170 letters in English, at most 80 Chinese characters');
    if (s.where && s.where[0] && s.where[0].length > 44) e('where too long');
    /* the hook is used as a "whose story is this?" question, so it must not give the name away */
    if (s.hook) for (const l of [0, 1]) for (const n of new Set([V.short(t, l), l ? t.n[1].replace(/（.*）/, '') : t.n[0].replace(/\s*\(.*\)/, '')])) if (n && String(s.hook[l]).toLowerCase().includes(n.toLowerCase())) e(`hook names the thinker (${n})`);
    /* nobody who died after 1900 is quoted: tell it in your own words */
    if (t.y[1] == null || t.y[1] > 1900) for (const p of [s.hook, ...(Array.isArray(s.s) ? s.s : [])]) if (Array.isArray(p) && (/["“”]/.test(p[0]) || /[“”「」『』]/.test(p[1]))) { e('quotation marks in a story about someone who died after 1900: paraphrase instead'); break; } }
  /* the two stories of a thinker should not both be about the same idea, and one of them should be about their life */
  for (const id of want) { const two = list.filter(s => s.by === id); if (two.length === PER) { if (two[0].idea === two[1].idea) E(`${id}: both stories lead to the same idea, pick two different ones`); if (two[0].kind !== 'life' && two[1].kind !== 'life' && !P.t(id).approx) E(`${id}: at least one story should be kind "life"`); } }
}
if (require.main === module && process.argv[2] === '--part') { const f = path.resolve(process.argv[3]), list = require(f), ids = [...new Set(list.map(x => x.by))]; FILES.part = ids; stories('part', list); if (errs.length) { console.log(errs.join('\n')); console.log(`\n${errs.length} problems`); process.exit(1); } console.log(`OK (${list.length} stories, ${ids.length} thinkers)`); }
else if (require.main === module) { const only = process.argv[2]; let n = 0;
  for (const f of Object.keys(FILES)) { if (only && only !== f) continue; if (!fs.existsSync(R('src', f + '.js'))) { if (only) errs.push(`${f}: file not found`); continue; } n++; delete require.cache[require.resolve(R('src', f + '.js'))]; stories(f, require(R('src', f + '.js'))); }
  if (errs.length) { console.log(errs.join('\n')); console.log(`\n${errs.length} problems`); process.exit(1); } console.log(`OK (${n} story files checked)`); }
module.exports = { FILES, KINDS, PER, check: { stories, errs } };
