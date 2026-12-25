/* Packs everything into one index.html that opens with a double click.   node scripts/build.js */
const fs = require('fs'), path = require('path'), R = (...p) => path.join(__dirname, '..', ...p), read = p => fs.readFileSync(R(p), 'utf8');
/* the order matters: measuring, marks, the drawing kit, texts, then lessons and proofs sheet by sheet, then the screens */
const ORDER = ['core', 'marks', 'kit', 'real', 'real-a', 'real-b', 'real-c', 'real-d', 'real-e', 'real-f', 'real-art', 'real-swap', 'text', 'lessons', 'lesson-mark', 'lesson-form', 'lesson-colour', 'lesson-brand', 'lesson-world', 'tasks', 'tasks-form', 'tasks-colour', 'tasks-brand', 'tasks-world', 'stories', 'terms', 'book', 'rules', 'flow', 'fx', 'app'].filter(f => fs.existsSync(R('src', f + '.js')));
const js = s => s.replace(/<\/script/gi, '<\\/script');
const icon = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%2316181D'/%3E%3Ccircle cx='16' cy='16' r='7.5' fill='none' stroke='%23FFFFFF' stroke-width='2.2'/%3E%3Cpath d='M16 4v24M4 16h24' stroke='%23FFFFFF' stroke-width='2.2'/%3E%3Ccircle cx='16' cy='16' r='3.2' fill='%23E6007E'/%3E%3C/svg%3E";
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Make Your Mark</title><link rel="icon" href="${icon}"><style>${read('src/style.css')}</style></head><body><div id="app"><header></header><main></main><footer></footer></div><dialog></dialog>
<script>${js(read('../shared/transfer.js'))}</script>
${ORDER.map(f => `<script>${js(read(`src/${f}.js`))}</script>`).join('\n')}</body></html>`;
if (require.main === module) { fs.writeFileSync(R('index.html'), html); console.log('index.html', (html.length / 1e3).toFixed(0) + ' KB'); }
module.exports = { ORDER };
