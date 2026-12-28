/* Packs the pictures of real works in art/ into src/originals.js.   node scripts/originals.js
   art/sources.json lists every picture: the file here (file), the lessons that show it (at: ["lesson/plate", ...]), its name (n), maker (by), year (y)
   and button text (tab, shown where a plate has more than one). also names those plates of at whose text describes another work: there the picture comes second.
   later names those plates where the text tells the player to handle the drawing: there the original comes second too.
   All texts are [English, 中文], except y where it is a plain number. The rest is the name of the file it was taken from (from), the page that file is kept on (page), the site (site), the licence stated there (lic),
   the person to be named where the licence asks for it (author), and size in pixels (size). Nothing is loaded when the game runs.
   art/links.json lists works that are still protected and are therefore not packed: the lesson shows a link to the page of the museum or owner instead. */
const fs = require('fs'), path = require('path'), R = (...p) => path.join(__dirname, '..', ...p);
const list = JSON.parse(fs.readFileSync(R('art', 'sources.json'), 'utf8')), bad = [], out = [], pair = x => Array.isArray(x) && x.length === 2 && x.every(s => typeof s === 'string' && s);
const FREE = l => /^(Public domain|CC0|No restrictions)$/.test(l || '') || /^CC BY(-SA)? \d/.test(l || '');
for (const a of list) { const w = `art/${a.file}`;
  for (const k of ['file', 'from', 'page', 'site', 'lic']) if (!a[k]) bad.push(`${w}: no ${k}`);
  for (const k of ['n', 'by']) if (!pair(a[k])) bad.push(`${w}: ${k} must be [English, 中文]`);
  if (!Array.isArray(a.at) || !a.at.length || a.at.some(x => !/^\w+\/\w+$/.test(x))) bad.push(`${w}: at must name "lesson/plate"`);
  if (!FREE(a.lic)) bad.push(`${w}: ${a.lic} is not a free licence`);
  if (/^CC BY/.test(a.lic || '') && !a.author) bad.push(`${w}: ${a.lic} asks for the author to be named`);
  if (!/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/.test(a.page || '')) bad.push(`${w}: page is not a file page of Wikimedia Commons`);
  if (!fs.existsSync(R('art', a.file))) { bad.push(`${w}: missing`); continue; }
  out.push({ at: a.at, n: a.n, by: a.by, y: typeof a.y === 'number' ? [String(a.y), a.y + '年'] : a.y, tab: a.tab, also: a.also, later: a.later, lic: a.lic, who: a.author ? ', ' + a.author : undefined, w: a.size[0], h: a.size[1], d: 'data:image/webp;base64,' + fs.readFileSync(R('art', a.file)).toString('base64') }); }
const links = JSON.parse(fs.readFileSync(R('art', 'links.json'), 'utf8'));
for (const l of links) if (!pair(l.n) || !l.site || !/^https:\/\//.test(l.url || '') || !Array.isArray(l.at)) bad.push(`art/links.json: ${JSON.stringify(l).slice(0, 80)}`);
for (const f of fs.readdirSync(R('art'))) if (/\.webp$/.test(f) && !list.some(a => a.file === f)) bad.push(`art/${f}: not in sources.json`);
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
const js = `/* The real works shown in the lessons. Written by scripts/originals.js from art/: change the files there, not this text.
   Where each picture came from and its licence: art/sources.json. */
(function (root) {
'use strict';
const T = [
${out.map(o => JSON.stringify(o)).join(',\n')}
];
for (const o of T) o.site = 'Wikimedia Commons';
const LINKS = [
${links.map(l => JSON.stringify(l)).join(',\n')}
];
root.ORIG = { T, LINKS, links: (lesson, plate) => LINKS.filter(o => o.at.includes(lesson + '/' + plate)), of: (lesson, plate) => T.filter(o => o.at.includes(lesson + '/' + plate)) };
if (typeof module !== 'undefined') module.exports = root.ORIG;
})(typeof window !== 'undefined' ? window : globalThis);
`;
fs.writeFileSync(R('src', 'originals.js'), js); console.log(`src/originals.js ${(js.length / 1e3).toFixed(0)} KB, ${list.length} pictures`);
