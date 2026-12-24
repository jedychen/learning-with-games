/* Puts shared/transfer.js (the progress code) into the home page, between its two marker comments.
   The home page is one hand-written file and only index.html files are uploaded, so it carries its own copy.
   Run after changing shared/transfer.js: node shared/pack.js     (node shared/pack.js --check only says whether it is up to date)
   Each game packs the same file in its own build: run node scripts/build.js in every learning-* folder too. */
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), page = path.join(root, 'index.html');
const A = '<!-- transfer:start -->', B = '<!-- transfer:end -->';
function packed(html) { const i = html.indexOf(A), j = html.indexOf(B); if (i < 0 || j < i) throw new Error('index.html has no transfer markers');
  const js = fs.readFileSync(path.join(__dirname, 'transfer.js'), 'utf8').replace(/<\/script/g, '<\\/script');
  return html.slice(0, i + A.length) + `\n<script>\n${js}</script>\n` + html.slice(j); }
if (require.main === module) { const html = fs.readFileSync(page, 'utf8'), next = packed(html);
  if (process.argv.includes('--check')) { console.log(next === html ? 'index.html carries the current shared/transfer.js' : 'index.html is out of date: run node shared/pack.js'); process.exit(next === html ? 0 : 1); }
  fs.writeFileSync(page, next); console.log(next === html ? 'index.html was already up to date' : 'index.html updated'); }
module.exports = { packed };
