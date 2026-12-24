/* Packs everything into one index.html that opens with a double click.   node scripts/build.js */
const fs = require('fs'), path = require('path'), R = (...p) => path.join(__dirname, '..', ...p), read = p => fs.readFileSync(R(p), 'utf8');
/* the maths first, then the content (stories with their moving pictures, words, theory cards, labels), then the screens */
const ORDER = ['core', 'plane', 'chapters', 'stories', 'scenes', 'scenes-a', 'scenes-b', 'scenes-c', 'terms', 'theory', 'theory-a', 'theory-b', 'theory-c', 'text', 'stops', 'drills', 'thpanel', 'app'];
const js = s => s.replace(/<\/script/gi, '<\\/script');
const icon = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect x='1.5' y='1.5' width='29' height='29' rx='7' fill='%23FDFEFF' stroke='%231B2547' stroke-width='2'/%3E%3Cpath d='M9 23L13 11L25 9L21 21z' fill='%23FFD84D' stroke='%231B2547' stroke-width='1.6' stroke-linejoin='round'/%3E%3Cpath d='M9 23L21 21' stroke='%23E0492B' stroke-width='2.6' stroke-linecap='round'/%3E%3Cpath d='M9 23L13 11' stroke='%230B9480' stroke-width='2.6' stroke-linecap='round'/%3E%3C/svg%3E";
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Square One</title><link rel="icon" href="${icon}"><style>${read('src/style.css')}</style></head><body><header></header><main></main><dialog></dialog>
<script>${js(read('../shared/transfer.js'))}</script>
${ORDER.map(f => `<script>${js(read(`src/${f}.js`))}</script>`).join('\n')}</body></html>`;
fs.writeFileSync(R('index.html'), html); console.log('index.html', (html.length / 1e3).toFixed(0) + ' KB');
module.exports = { ORDER };
