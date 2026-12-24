/* Packs everything into one index.html that opens with a double click.   node scripts/build.js */
const fs = require('fs'), path = require('path'), R = (...p) => path.join(__dirname, '..', ...p), read = p => fs.readFileSync(R(p), 'utf8');
/* content first, then the engine that joins it, then the screens */
const ORDER = ['thinkers-west1', 'thinkers-west2', 'thinkers-east', 'ideas', 'labs', 'ask', 'stories-west1', 'stories-west2', 'stories-east', 'core', 'text', 'view', 'fx', 'drills', 'play', 'app'];
const js = s => s.replace(/<\/script/gi, '<\\/script');
const icon = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%230B1026'/%3E%3Cpath d='M16 3l2.9 10.1L29 16l-10.1 2.9L16 29l-2.9-10.1L3 16l10.1-2.9z' fill='%23E3BC62'/%3E%3C/svg%3E";
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Think Again</title><link rel="icon" href="${icon}"><style>${read('src/style.css')}</style></head><body><div id="app"><header></header><main></main><footer></footer></div><dialog></dialog>
<script>${js(read('../shared/transfer.js'))}</script>
${ORDER.map(f => `<script>${js(read(`src/${f}.js`))}</script>`).join('\n')}</body></html>`;
fs.writeFileSync(R('index.html'), html); console.log('index.html', (html.length / 1e3).toFixed(0) + ' KB');
module.exports = { ORDER };
