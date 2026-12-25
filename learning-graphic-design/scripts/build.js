/* Packs everything into one index.html that opens with a double click.   node scripts/build.js */
const fs = require('fs'), path = require('path'), R = (...p) => path.join(__dirname, '..', ...p), read = p => fs.readFileSync(R(p), 'utf8');
const ORDER = ['core', 'history', 'terms', 'text', 'jobs', 'lessons', 'lesson-layout', 'lesson-type', 'lesson-colour', 'lesson-swiss', 'view', 'fx', 'gloss', 'drills', 'play', 'studio', 'learn', 'app'];
const js = s => s.replace(/<\/script/gi, '<\\/script');
const icon = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' fill='%23F4F1EA'/%3E%3Crect x='5' y='5' width='10' height='10' fill='%23D8271C'/%3E%3Crect x='5' y='19' width='22' height='3' fill='%23141414'/%3E%3Crect x='5' y='25' width='14' height='3' fill='%23141414'/%3E%3C/svg%3E";
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Good Eye</title><link rel="icon" href="${icon}"><style>${read('src/style.css')}</style></head><body><div id="app"><header></header><main></main><footer></footer></div><dialog></dialog>
<script>${js(read('../shared/transfer.js'))}</script>
${ORDER.map(f => `<script>${js(read(`src/${f}.js`))}</script>`).join('\n')}</body></html>`;
fs.writeFileSync(R('index.html'), html); console.log('index.html', (html.length / 1e3).toFixed(0) + ' KB');
module.exports = { ORDER };
