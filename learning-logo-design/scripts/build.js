/* Packs everything into one index.html that opens with a double click.   node scripts/build.js */
const fs = require('fs'), path = require('path'), R = (...p) => path.join(__dirname, '..', ...p), read = p => fs.readFileSync(R(p), 'utf8');
/* the order the files are packed in. Every src/lesson-*.js, src/real-*.js and src/tasks-*.js is picked up by itself; the order of the lessons is set in src/lessons.js, not here */
const BEFORE = ['core', 'metrics', 'draw', 'round', 'words', 'brands', 'mock', 'mock-art', 'marks', 'kit', 'real', '@real', 'text', 'lessons', 'parts', '@lesson', 'rules', 'tasks', '@tasks', 'cards', 'story-art', 'stories', 'terms', 'book'], AFTER = ['flow', 'fx', 'app'];
const all = k => fs.readdirSync(R('src')).filter(f => f.startsWith(k + '-') && f.endsWith('.js')).map(f => f.slice(0, -3)).sort((a, b) => (/art$|swap$/.test(a) ? 1 : 0) - (/art$|swap$/.test(b) ? 1 : 0) || (a < b ? -1 : 1));
const order = () => [...BEFORE, ...AFTER].flatMap(f => f[0] === '@' ? all(f.slice(1)) : fs.existsSync(R('src', f + '.js')) ? [f] : []);
/* the typefaces, packed in as data: see ../shared/fonts */
const fonts = () => require(R('../shared/fonts/fonts.js')).css();
/* loads everything but the screens into node, for the tests and the picture tools */
const load = () => { globalThis.window = globalThis; for (const f of order()) if (!['fx', 'app'].includes(f)) require(R('src', f + '.js')); };
const js = s => s.replace(/<\/script/gi, '<\\/script');
const icon = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%2316181D'/%3E%3Ccircle cx='16' cy='16' r='7.5' fill='none' stroke='%23FFFFFF' stroke-width='2.2'/%3E%3Cpath d='M16 4v24M4 16h24' stroke='%23FFFFFF' stroke-width='2.2'/%3E%3Ccircle cx='16' cy='16' r='3.2' fill='%23E6007E'/%3E%3C/svg%3E";
const html = () => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Make Your Mark</title><link rel="icon" href="${icon}"><style>${fonts()}
${read('src/style.css')}</style></head><body><div id="app"><header></header><main></main><footer></footer></div><dialog></dialog>
<script>${js(read('../shared/transfer.js'))}</script>
${order().map(f => `<script>${js(read(`src/${f}.js`))}</script>`).join('\n')}</body></html>`;
if (require.main === module) { const h = html(), out = process.argv.includes('--out') ? process.argv[process.argv.indexOf('--out') + 1] : R('index.html'); fs.writeFileSync(out, h); console.log(path.basename(out), (h.length / 1e3).toFixed(0) + ' KB'); }
module.exports = { order, fonts, load, get ORDER() { return order(); } };
