/* Says what the content still lacks. Run: node scripts/check.js
   Run: node scripts/check.js 8-12 to see one age only.
   It loads every age, the sources and the "when to call" list, and prints each rule that is not met (see validate in src/core.js). */
const fs = require('fs'), path = require('path'), src = path.join(__dirname, '..', 'src');
const LB = require(path.join(src, 'core.js'));
const STAGES = require(path.join(src, 'stages.js'));
for (const f of fs.readdirSync(src).filter(f => /^stage-.+\.js$/.test(f)).sort()) require(path.join(src, f));
for (const f of fs.readdirSync(src).filter(f => /^try-.+\.js$/.test(f)).sort()) require(path.join(src, f));
const SOURCES = require(path.join(src, 'sources.js'));
for (const f of fs.readdirSync(src).filter(f => /^sources-.+\.js$/.test(f)).sort()) require(path.join(src, f));
const CALLS = require(path.join(src, 'calls.js'));
const PIC = require(path.join(src, 'pics.js'));
/* node scripts/check.js 8-12 shows only what one age lacks */
const only = process.argv[2], from = only ? only.split('-')[0] : '', mine = only ? new RegExp(`age ${only}\\b|\\b[a-z]${from}-`) : null;
const errs = LB.validate(STAGES, SOURCES, CALLS, PIC).filter(e => !mine || mine.test(e));
const live = STAGES.filter(s => !s.soon);
console.log(`${STAGES.length} ages, ${live.length} filled in (${live.map(s => s.id).join(', ') || 'none'}), ${Object.keys(SOURCES).length} sources, ${CALLS.length} lines in "when to call"`);
for (const s of live) console.log(`  ${s.id}: ${s.moments.length} moments, ${s.toys.length} toys, ${s.cards.length} cards, ${s.dos.length} things to try, ${s.marks.reduce((a, g) => a + g.items.length, 0)} milestones, ${s.check.length} check-up questions`);
if (errs.length) { console.log(`\n${errs.length} thing${errs.length > 1 ? 's' : ''} to fix:`); for (const e of errs) console.log('  - ' + e); process.exit(1); }
console.log('Content is complete.');
