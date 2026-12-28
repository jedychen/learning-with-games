/* Packs the artwork files in art/ into src/real-art.js.   node scripts/art.js
   art/sources.json lists every file: the mark it stands for (id), the file here (file), the file it was taken from (from), the page that file
   is kept on (page), its licence there (licence), which site (at), whether that licence is free (free: public domain, or a free licence
   that asks for the author to be named, who is then given in author), what was changed (changed),
   whether it is only a piece of a mark (part), and for a wordmark of two words where the second one starts, as a share of the width (split).
   A vector file must be flat: plain shapes that carry their own fill, with no script, style sheet, link, id or text
   (one exception: a colour blend of the file itself, named ra-...).
   photo: true marks a photograph of a real object; its credit line names the photographer.
   A photograph or a scan is a JPEG or a PNG, with its size in pixels in the list (size). Nothing is loaded when the game runs. */
const fs = require('fs'), path = require('path'), R = (...p) => path.join(__dirname, '..', ...p);
const list = JSON.parse(fs.readFileSync(R('art', 'sources.json'), 'utf8')), out = [], bad = [];
/* free: public domain, or a free licence that asks for the author to be named */
const FREE = l => l === 'Public domain' || l === 'CC0' || /^CC (BY|BY-SA) /.test(l || '');
const SHAPE = /^<(path|rect|circle|ellipse|polygon|polyline|line) [^<>]*\/>$/;
/* the one thing allowed besides shapes: a colour blend of the file itself, named ra-..., and a shape filled with it */
const BLEND = /^<linearGradient id="ra-[a-z0-9-]+" gradientUnits="userSpaceOnUse" x1="[-\d.]+" y1="[-\d.]+" x2="[-\d.]+" y2="[-\d.]+">(<stop offset="[\d.]+" stop-color="#[0-9A-F]{6}"\/>)+<\/linearGradient>$/;
for (const a of list) {
  const w = `art/${a.file}`; for (const k of ['id', 'file', 'from', 'page', 'licence', 'at']) if (!a[k]) bad.push(`${w}: no ${k}`);
  if (!/^https:\/\/((commons\.wikimedia|en\.wikipedia)\.org\/wiki\/File:|github\.com\/(simple-icons\/simple-icons|gilbarbara\/logos)\/blob\/)/.test(a.page || '')) bad.push(`${w}: the page is not a file page of Wikimedia Commons, Wikipedia, Simple Icons or SVG Logos`);
  if (a.free !== FREE(a.licence)) bad.push(`${w}: free must say whether the licence is public domain or a free licence`);
  if (/^CC BY/.test(a.licence || '') && !a.author) bad.push(`${w}: a file under ${a.licence} must name its author`);
  if (!fs.existsSync(R('art', a.file))) { bad.push(`${w}: missing`); continue; }
  if (a.photo && !a.author) bad.push(`${w}: a photograph must name its author`);
  const o = { at: a.at, free: !!a.free }; if (a.part) o.part = true; if (a.photo) o.photo = true; if (a.split) o.split = a.split; if (a.author) o.by = `${a.author}, ${a.licence}`;
  if (/\.svg$/.test(a.file)) { const s = fs.readFileSync(R('art', a.file), 'utf8').trim(), m = /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="([-\d. ]+)">\n([\s\S]*)\n<\/svg>$/.exec(s);
    if (!m) { bad.push(`${w}: not a flat SVG file`); continue; } const rows = m[2].split('\n'); for (const r of rows) if (!BLEND.test(r) && (!SHAPE.test(r) || /\s(on\w+|href|xlink:href|style|id|class|filter|mask|clip-path)=|url\(|javascript:/i.test(r.replace(/ fill="url\(#ra-[a-z0-9-]+\)"/, '')))) bad.push(`${w}: only plain shapes are allowed: ${r.slice(0, 60)}`);
    o.vb = m[1].trim().split(/\s+/).map(Number); o.s = rows.join(''); if (o.vb.length !== 4 || o.vb.some(v => !isFinite(v)) || !(o.vb[2] > 0 && o.vb[3] > 0)) bad.push(`${w}: view box`); }
  else if (/\.(jpg|png)$/.test(a.file)) { if (!(a.size && a.size[0] > 0 && a.size[1] > 0)) bad.push(`${w}: size in pixels missing`); o.vb = [0, 0, ...(a.size || [1, 1])]; o.img = `data:image/${/\.png$/.test(a.file) ? 'png' : 'jpeg'};base64,` + fs.readFileSync(R('art', a.file)).toString('base64'); }
  else bad.push(`${w}: an SVG, JPEG or PNG file is needed`);
  out.push(`  ${JSON.stringify(a.id)}: ${JSON.stringify(o)}`);
}
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
const js = `/* Make Your Mark: real marks, the artwork files. Written by scripts/art.js from art/: change the files there, not this text.
   Where each file came from and its licence: art/sources.json. See real.js. */
(function (root) {
'use strict';
const REAL = root.REAL || require('./real.js');
Object.assign(REAL.ART, {
${out.join(',\n')}
});
})(typeof window !== 'undefined' ? window : globalThis);
`;
fs.writeFileSync(R('src', 'real-art.js'), js);
console.log(`src/real-art.js ${(js.length / 1e3).toFixed(0)} KB, ${list.length} files (${list.filter(a => a.free).length} free, ${list.filter(a => !a.free).length} not)`);
