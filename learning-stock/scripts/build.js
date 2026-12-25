/* Packs everything into one index.html that opens with a double click.   node scripts/build.js */
const fs = require('fs'), path = require('path'), assert = require('assert'), PK = require('../src/pack.js'), R = (...p) => path.join(__dirname, '..', ...p), read = p => fs.readFileSync(R(p), 'utf8');
const market = JSON.parse(read('data/market.json')), last = Object.values(market.stocks).map(s => s.d.at(-1)).sort().at(-1);
assert.ok(JSON.parse(read('data/analysis.json')).coach, 'run scripts/coach.js first');
const packed = PK.json(PK.pack(market.stocks)); assert.deepStrictEqual(PK.unpack(JSON.parse(packed)), market.stocks); // the page gets exactly the numbers the statistics used
const font = (f, fam, w) => `@font-face{font-family:"${fam}";font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${fs.readFileSync(R('assets', f)).toString('base64')}) format("woff2")}`;
const fonts = [font('barlow-latin-400-normal.woff2', 'Barlow', 400), font('barlow-latin-600-normal.woff2', 'Barlow', 600), font('barlow-condensed-latin-500-normal.woff2', 'Barlow Condensed', 500), font('barlow-condensed-latin-700-normal.woff2', 'Barlow Condensed', 700)].join('');
const js = s => s.replace(/<\/script/gi, '<\\/script');
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Turning Point</title><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23262F5E'/%3E%3Cpath d='M3 24l6-7 5 7 8-15 7 10' fill='none' stroke='%23F2B33D' stroke-width='3.4'/%3E%3C/svg%3E"><style>${fonts}${read('src/style.css')}</style></head><body><div id="app"><header></header><main></main><footer></footer></div><dialog></dialog>
<script>window.__GA_READY__=false</script><script type="application/json" id="mk">${packed.replace(/</g, '\\u003c')}</script><script type="application/json" id="an">${read('data/analysis.json').replace(/</g, '\\u003c')}</script>
<script type="application/json" id="fx">${read('data/factors.json').replace(/</g, '\\u003c')}</script>
<script>${js(read('src/pack.js'))}</script>
<script>const DATA={market:{stocks:PACK.unpack(JSON.parse(document.getElementById('mk').textContent))},analysis:JSON.parse(document.getElementById('an').textContent),factors:JSON.parse(document.getElementById('fx').textContent),last:${JSON.stringify(last)}};</script>
<script>${js(read('../shared/transfer.js'))}</script>
${['engine', 'factors', 'atlas', 'text', 'words', 'explain', 'notes', 'coach', 'today', 'story', 'quest', 'method', 'terms', 'gloss', 'chart', 'world', 'figs', 'teach', 'lessons', 'lab', 'arcade', 'cases', 'live', 'app'].map(f => `<script>${js(read(`src/${f}.js`))}</script>`).join('\n')}</body></html>`;
fs.writeFileSync(R('index.html'), html); console.log('index.html', (html.length / 1e6).toFixed(1) + ' MB, data to ' + last);
