/* Packs everything in src/ into one index.html that opens from a double click and asks the network for nothing. Run: node scripts/build.js
   The order matters: the figure, the movements and their words, the rules, the sources, the lessons and their diagrams, the interface text,
   the progress code every game shares (../shared/transfer.js), then the three files of screens. */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), src = f => fs.readFileSync(path.join(root, 'src', f), 'utf8');
const ORDER = ['rig.js', 'moves.js', 'bodymesh.js', 'body3d.js', 'moves-text-a.js', 'moves-text-b.js', 'core.js', 'sources.js', 'lessons.js', 'figs.js', 'text.js', '../../shared/transfer.js', 'app-a.js', 'app-b.js', 'app-c.js'];
/* everything but the screens: what the tests and the frame sheets read */
const DATA = ORDER.filter(f => !/^app-|transfer/.test(f));
/* the tall condensed face of the numerals, packed in as data: see ../shared/fonts (Latin only; Chinese uses the reader's own fonts) */
const fonts = () => require(path.join(root, '..', 'shared', 'fonts', 'fonts.js')).css(['cond']);
const ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="11" fill="#16181D"/><path d="M8 20h24" stroke="#C6F432" stroke-width="3.4" stroke-linecap="round"/><rect x="10.5" y="12" width="4.6" height="16" rx="2.3" fill="#C6F432"/><rect x="24.9" y="12" width="4.6" height="16" rx="2.3" fill="#C6F432"/><rect x="5.5" y="15.5" width="3.4" height="9" rx="1.7" fill="#fff"/><rect x="31.1" y="15.5" width="3.4" height="9" rx="1.7" fill="#fff"/></svg>';
function page() {
  const js = ORDER.map(f => `/* ${path.basename(f)} */\n${src(f)}`).join('\n').replace(/<\/script/g, '<\\/script');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#F4F3EE">
<meta name="description" content="Show Up: a training tool that builds your plan, times every set, shows every movement moving, and teaches as you go. 练起来：为你排好计划、为每一组计时、把每个动作演示给你看的训练工具，边练边学。">
<title>Show Up · 练起来</title>
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(ICON)}">
<style>
${fonts()}
${src('rig.css')}
${src('style.css')}
</style>
</head>
<body>
<header></header>
<main></main>
<dialog class="dlg"></dialog>
<noscript><p style="padding:24px">Show Up needs JavaScript. 「练起来」需要开启 JavaScript。</p></noscript>
<script>
${js}
</script>
</body>
</html>
`;
}
function build() { const html = page(); fs.writeFileSync(path.join(root, 'index.html'), html); return html; }
/* the data files run together in one sandbox, the way the page runs them: { RIG, MOVES, MOVE_TEXT, GYM, SOURCES, LESSONS, FIGS, TX } */
function load() { const vm = require('vm'), names = ['RIG', 'MOVES', 'BODY3D', 'MOVE_TEXT', 'GYM', 'SOURCES', 'LESSONS', 'FIGS', 'TX'];
  const code = DATA.map(src).join('\n') + `\n;({ ${names.join(', ')} })`; return vm.runInNewContext(code, { console, module: undefined, atob: typeof atob !== 'undefined' ? atob : (b => Buffer.from(b, 'base64').toString('binary')) }, { filename: 'show-up-data.js' }); }
if (require.main === module) { const html = build(); console.log(`index.html ${Math.round(html.length / 1024)} KB (${ORDER.length} files)`); }
module.exports = { ORDER, DATA, page, build, load };
