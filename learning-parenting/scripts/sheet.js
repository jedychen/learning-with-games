/* Draws the pictures of one age, or of one moment, onto one square sheet, to look at what was written.
   Run: node scripts/sheet.js 8-12 out.svg        every moment of that age: its scene, then the scene after each choice
        node scripts/sheet.js m8-night out.svg    one moment
        node scripts/sheet.js cards:8-12 out.html the figure of every guide card of that age (open in a browser)
   On a Mac, "qlmanage -t -s 1600 -o <folder> out.svg" turns the sheet into a PNG. */
const fs = require('fs'), path = require('path'), src = path.join(__dirname, '..', 'src');
require(path.join(src, 'core.js')); const PIC = require(path.join(src, 'pics.js')), FIG = require(path.join(src, 'figs.js')), STAGES = require(path.join(src, 'stages.js'));
for (const f of fs.readdirSync(src).filter(f => /^stage-.+\.js$/.test(f)).sort()) require(path.join(src, f));
for (const f of fs.readdirSync(src).filter(f => /^try-.+\.js$/.test(f)).sort()) require(path.join(src, f));
const [what, out] = process.argv.slice(2); if (!what || !out) { console.log('node scripts/sheet.js <age | moment id | cards:age> <file>'); process.exit(1); }
if (what.startsWith('cards:')) { const s = STAGES.find(x => x.id === what.slice(6));
  fs.writeFileSync(out, `<!doctype html><meta charset="utf-8"><style>${fs.readFileSync(path.join(src, 'style.css'), 'utf8')}body{padding:16px;display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:16px}section{background:#fff;border-radius:16px;padding:14px}</style>${s.cards.map(c => `<section><h3>${PIC.icon(c.icon || 'star', 36)} ${c.id}: ${c.t[0]}</h3>${FIG.html(c.fig, 0)}${FIG.html(c.fig, 1)}</section>`).join('')}`);
  console.log(`${s.cards.length} cards -> ${out}`); process.exit(0); }
/* node scripts/sheet.js try:8-12 out.svg [from] [to]: the picture of every thing to try with her at that age, six across */
if (what.startsWith('try:')) { const st = STAGES.find(x => x.id === what.slice(4)), [from = 0, to = 999] = process.argv.slice(4).map(Number), list = st.dos.slice(from, to), W = 320, H = 200, G = 10, T = 22, cols = 4, rows = Math.ceil(list.length / cols), SW = cols * (W + G) + G, SH = rows * (H + T + G) + G;
  const cells = list.map((d, i) => `<g transform="translate(${G + (i % cols) * (W + G)} ${G + Math.floor(i / cols) * (H + T + G)})"><text x="2" y="15" font-family="system-ui" font-size="12" fill="#3A2E2A">${`${d.id}: ${d.t[0]}`.slice(0, 52).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text><g transform="translate(0 ${T})">${PIC.scene(d.pic, 0).replace('<svg class="pic"', `<svg width="${W}" height="${H}"`)}</g></g>`).join('');
  fs.writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.max(SW, SH)}" height="${Math.max(SW, SH)}" viewBox="0 0 ${Math.max(SW, SH)} ${Math.max(SW, SH)}"><rect width="100%" height="100%" fill="#FFF7EE"/>${cells}</svg>`); console.log(`${list.length} things to try -> ${out}`); process.exit(0); }
const st = STAGES.find(x => x.id === what), moms = st ? st.moments : STAGES.filter(x => !x.soon).flatMap(x => x.moments).filter(m => m.id === what);
if (!moms.length) { console.log('nothing found for ' + what); process.exit(1); }
const W = 320, H = 200, G = 10, T = 22, cell = (spec, x, y, label) => `<g transform="translate(${x} ${y})"><text x="2" y="15" font-family="system-ui" font-size="12" fill="#3A2E2A">${label.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text><g transform="translate(0 ${T})">${spec ? PIC.scene(spec, 0).replace('<svg class="pic"', `<svg width="${W}" height="${H}"`) : `<rect width="${W}" height="${H}" fill="#eee"/>`}</g></g>`;
/* each moment is a block of four pictures, two by two; the blocks are laid out so the sheet stays close to square */
const BW = 2 * (W + G), BH = 2 * (H + T + G), cols = Math.ceil(Math.sqrt(moms.length)), n = Math.ceil(moms.length / cols), SW = cols * (BW + G) + G, SH = n * (BH + G) + G, side = Math.max(SW, SH);
const rows = moms.map((m, r) => { const x = G + (r % cols) * (BW + G), y = G + Math.floor(r / cols) * (BH + G), cells = [[m.pic, `${m.id}: ${m.t[0]}`], ...m.opts.map(o => [o.pic, `${o.v}: ${o.t[0]}`])];
  return cells.map(([spec, label], i) => cell(spec, x + (i % 2) * (W + G), y + Math.floor(i / 2) * (H + T + G), label.slice(0, 50))).join(''); }).join('');
fs.writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" width="${side}" height="${side}" viewBox="0 0 ${side} ${side}"><rect width="100%" height="100%" fill="#FFF7EE"/>${rows}</svg>`);
console.log(`${moms.length} moment${moms.length > 1 ? 's' : ''} -> ${out}`);
