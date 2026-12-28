/* Makes the home page covers that are taken from a game's own pictures, and puts them into ../../index.html.
     node shared/covers/make.js
   Each cover is a script here that runs inside the built game and returns an SVG of 640 by 360. It is photographed with headless Chrome at twice
   that size and saved as WebP (needs Chrome and cwebp). Build the game first, so that the cover shows its newest look. */
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process');
const COVERS = [['design', 'good-eye', 'learning-graphic-design'], ['mark', 'make-your-mark', 'learning-logo-design']];
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ROOT = path.join(__dirname, '..', '..'), HOME = path.join(ROOT, 'index.html');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'covers-'));
let home = fs.readFileSync(HOME, 'utf8');
for (const [key, name, game] of COVERS) {
  const page = fs.readFileSync(path.join(ROOT, game, 'index.html'), 'utf8'), at = page.lastIndexOf('</body>'), html = path.join(tmp, name + '.html'), png = path.join(tmp, name + '.png'), webp = path.join(__dirname, name + '.webp');
  fs.writeFileSync(html, page.slice(0, at) + `<script>setTimeout(async () => { await document.fonts.ready; const svg = (() => {${fs.readFileSync(path.join(__dirname, name + '.js'), 'utf8')}})(); document.body.style.cssText = 'margin:0;overflow:hidden'; document.body.innerHTML = '<div id="cv" style="position:fixed;inset:0;z-index:9">' + svg + '</div>'; document.querySelector('#cv svg').style.cssText = 'display:block;width:100vw;height:100vh'; }, 300)</script>` + page.slice(at));
  cp.execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--user-data-dir=' + path.join(tmp, 'c-' + name), '--virtual-time-budget=6000', '--force-device-scale-factor=2', '--window-size=640,360', '--screenshot=' + png, 'file://' + html + '?lang=en&theme=light'], { stdio: 'ignore' });
  cp.execFileSync('cwebp', ['-quiet', '-q', '86', png, '-o', webp]);
  const line = new RegExp(`^  ${key}: \`[\\s\\S]*?\`,$`, 'm'); if (!line.test(home)) throw new Error('No cover named ' + key + ' in index.html');
  home = home.replace(line, () => `  ${key}: \`<img src="data:image/webp;base64,${fs.readFileSync(webp).toString('base64')}" width="640" height="360" alt="">\`,`);
  console.log(name, Math.round(fs.statSync(webp).size / 1024) + ' KB');
}
fs.writeFileSync(HOME, home); fs.rmSync(tmp, { recursive: true, force: true });
console.log('index.html', Math.round(home.length / 1024) + ' KB');
