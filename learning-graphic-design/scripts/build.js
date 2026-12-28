/* Packs everything into one index.html that opens with a double click.   node scripts/build.js */
const fs = require('fs'), path = require('path'), R = (...p) => path.join(__dirname, '..', ...p), read = p => fs.readFileSync(R(p), 'utf8');
/* the order the files are packed in. Every src/lesson-*.js is picked up by itself; the order of the lessons is set in src/lessons.js, not here */
const BEFORE = ['metrics', 'core', 'history', 'terms', 'text', 'jobs', 'kit', 'lessons', 'originals'], AFTER = ['view', 'fx', 'gloss', 'drills', 'play', 'studio', 'learn', 'app'];
const order = () => [...BEFORE.filter(f => fs.existsSync(R('src', f + '.js'))), ...fs.readdirSync(R('src')).filter(f => /^lesson-.+\.js$/.test(f)).sort().map(f => f.slice(0, -3)), ...AFTER];
/* the typefaces, packed in as data: see ../shared/fonts */
const fonts = () => require(R('../shared/fonts/fonts.js')).css();
module.exports = { order, fonts, get ORDER() { return order(); } };
if (require.main !== module) return;
/* --only a.js,b.js packs only those lesson files, --out file.html writes elsewhere: for a trial page while other lessons are still being written */
const flag = n => process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : '', only = flag('--only'), ORDER = order().filter(f => !only || !f.startsWith('lesson-') || only.split(',').includes(f + '.js')), target = flag('--out') || R('index.html');
const js = s => s.replace(/<\/script/gi, '<\\/script');
const icon = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' fill='%23F4F1EA'/%3E%3Crect x='5' y='5' width='10' height='10' fill='%23D8271C'/%3E%3Crect x='5' y='19' width='22' height='3' fill='%23141414'/%3E%3Crect x='5' y='25' width='14' height='3' fill='%23141414'/%3E%3C/svg%3E";
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Good Eye</title><link rel="icon" href="${icon}"><style>${fonts()}
${read('src/style.css')}</style></head><body><div id="app"><header></header><main></main><footer></footer></div><dialog></dialog>
<script>${js(read('../shared/transfer.js'))}</script>
${ORDER.map(f => `<script>${js(read(`src/${f}.js`))}</script>`).join('\n')}</body></html>`;
fs.writeFileSync(target, html); console.log(path.basename(target), (html.length / 1e3).toFixed(0) + ' KB');
