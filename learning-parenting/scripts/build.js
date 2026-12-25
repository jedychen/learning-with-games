/* Packs everything in src/ into one index.html that opens from a double click. Run: node scripts/build.js
   Every file named src/stage-<id>.js is picked up by its name, so adding an age needs no change here. */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), src = f => fs.readFileSync(path.join(root, 'src', f), 'utf8');
const STAGES = fs.readdirSync(path.join(root, 'src')).filter(f => /^stage-.+\.js$/.test(f)).sort((a, b) => parseFloat(a.slice(6)) - parseFloat(b.slice(6)));
/* Sources added for one age live in src/sources-<id>.js and are picked up the same way. The progress code is shared by every game: ../shared/transfer.js */
const MORE = fs.readdirSync(path.join(root, 'src')).filter(f => /^sources-.+\.js$/.test(f)).sort();
/* More things to try with her for one age live in src/try-<id>.js: they are read after the ages they add to. */
const TRY = fs.readdirSync(path.join(root, 'src')).filter(f => /^try-.+\.js$/.test(f)).sort((a, b) => parseFloat(a.slice(4)) - parseFloat(b.slice(4)));
const ORDER = ['who.js', 'core.js', 'pics.js', 'figs.js', 'stages.js', ...STAGES, ...TRY, 'sources.js', ...MORE, 'calls.js', 'text.js', 'toys.js', '../../shared/transfer.js', 'app.js'];
function build() {
  const js = ORDER.map(f => `/* ${f} */\n${src(f)}`).join('\n').replace(/<\/script/g, '<\\/script');
  const icon = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#FFF7EE"/><rect x="8" y="40" width="48" height="12" rx="3" fill="#F5C542"/><path d="M16 40v5M24 40v7M32 40v5M40 40v7M48 40v5" stroke="#3A2E2A" stroke-width="2"/><circle cx="32" cy="22" r="13" fill="#F7C9A8"/><circle cx="27" cy="21" r="1.8" fill="#3A2E2A"/><circle cx="37" cy="21" r="1.8" fill="#3A2E2A"/><path d="M27 27q5 4 10 0" fill="none" stroke="#3A2E2A" stroke-width="2" stroke-linecap="round"/></svg>');
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#FFF7EE">
<meta name="description" content="Little by Little: raising a child from birth to five, body and mind, learned through the real moments of a day. 慢慢长大：从出生到五岁，身体和心智，从一天里的真实时刻学起。">
<title>Little by Little · 慢慢长大</title>
<link rel="icon" href="${icon}">
<style>
${src('style.css')}
</style>
</head>
<body>
<header></header>
<main></main>
<dialog></dialog>
<noscript><p style="padding:24px">This game needs JavaScript. 这个游戏需要开启 JavaScript。</p></noscript>
<script>
${js}
</script>
</body>
</html>
`;
  fs.writeFileSync(path.join(root, 'index.html'), html);
  return html;
}
if (require.main === module) { const html = build(); console.log(`index.html ${Math.round(html.length / 1024)} KB (${ORDER.length} files, ages: ${STAGES.map(f => f.slice(6, -3)).join(', ') || 'none'})`); }
module.exports = { ORDER, STAGES, build };
