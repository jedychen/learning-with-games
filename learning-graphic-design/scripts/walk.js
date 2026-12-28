/* Runs the browser walk (scripts/walk.browser.js) on the built page in headless Chrome: every part, at 1280, 375 and 320 px, in English and Chinese.
   Every run has its own empty browser profile, so no saved progress is read or changed. Nothing is loaded from outside.

     node scripts/walk.js                      all of it
     node scripts/walk.js --w 375 --lang zh    one width, one language
     node scripts/walk.js --part tests         one part: lessons, gates, tests, rest, dead
   Options:  --at 6 (how many browsers at once)   --page file.html (default: index.html)
   It prints every error and every control that did nothing, then the totals. */
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const R = (...p) => path.join(__dirname, '..', ...p), opt = {}; for (let i = 2; i < process.argv.length; i += 2) opt[process.argv[i].slice(2)] = process.argv[i + 1];
const CHROME = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(p => p && fs.existsSync(p));
if (!CHROME) { console.log('Chrome was not found. Set CHROME to its path.'); process.exit(1); }
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'good-eye-walk-')); process.on('exit', () => { try { fs.rmSync(work, { recursive: true, force: true, maxRetries: 3 }); } catch (e) { /* the system clears it later */ } });
/* the page, plus the walk, which hands its report to the frame around it */
const safe = s => s.replace(/<\/script/gi, '<\\/script'), game = path.join(work, 'game.html');
fs.writeFileSync(game, fs.readFileSync(opt.page || R('index.html'), 'utf8').replace(/<\/body>\s*<\/html>\s*$/i, '') + `<script>${safe(fs.readFileSync(R('scripts', 'walk.browser.js'), 'utf8'))}</script><script>(async () => { const q = new URLSearchParams(location.search); await window.__GE__.ready; await new Promise(r => setTimeout(r, 200)); let rep; try { rep = await window.__walk({ part: q.get('part'), of: +q.get('of') || 1, i: +q.get('i') || 0 }); } catch (e) { rep = { errs: ['the walk stopped: ' + e.stack], dead: [] }; } parent.postMessage(JSON.stringify(rep), '*'); })();</script>`);
const parts = [...[0, 1, 2, 3].map(i => ['lessons', 4, i]), ['gates', 1, 0], ...[0, 1, 2, 3].map(i => ['tests', 4, i]), ['rest', 1, 0], ['dead', 1, 0]].filter(p => !opt.part || p[0] === opt.part);
const jobs = []; for (const w of opt.w ? [+opt.w] : [1280, 375, 320]) for (const lang of opt.lang ? [opt.lang] : ['en', 'zh']) for (const p of parts) jobs.push({ w, lang, p });
let n = 0; const tot = {}, bad = new Map(), run = j => new Promise(res => { const id = ++n, h = j.w < 500 ? 760 : 900, f = path.join(work, `w${id}.html`), src = `game.html?lang=${j.lang}&seed=11&part=${j.p[0]}&of=${j.p[1]}&i=${j.p[2]}`;
  fs.writeFileSync(f, `<!doctype html><meta charset="utf-8"><style>body{margin:0}iframe{border:0;display:block;width:${j.w}px;height:${h}px}</style><iframe src="${src}"></iframe><pre id="o"></pre><script>onmessage = e => { document.getElementById('o').textContent = 'REPORT' + e.data + 'END'; }</script>`);
  const c = cp.spawn(CHROME, ['--user-data-dir=' + path.join(work, 'p' + id), '--headless=new', '--disable-gpu', '--no-first-run', '--hide-scrollbars', '--mute-audio', `--window-size=${Math.max(500, j.w)},${h}`, '--virtual-time-budget=100000000', '--dump-dom', 'file://' + f], { stdio: ['ignore', 'pipe', 'ignore'] });
  let out = ''; c.stdout.on('data', d => { out += d; }); const stop = setTimeout(() => c.kill(), 420000);
  c.on('close', () => { clearTimeout(stop); const m = out.match(/<pre id="o">REPORT([\s\S]*?)END<\/pre>/), where = `${j.w} ${j.lang} ${j.p[0]}${j.p[1] > 1 ? ' ' + (j.p[2] + 1) : ''}`, rep = m ? JSON.parse(m[1].replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')) : { errs: ['no report'], dead: [] };
    for (const [k, v] of Object.entries(rep)) if (typeof v === 'number' && k !== 'width' && k !== 'lang') tot[k] = (tot[k] || 0) + v;
    for (const e of [...rep.errs, ...rep.dead.map(d => 'nothing happens: ' + d)]) bad.set(e, [...(bad.get(e) || []), where]); fs.rmSync(path.join(work, 'p' + id), { recursive: true, force: true, maxRetries: 3 }); console.log(`${where}: ${rep.errs.length} errors, ${rep.dead.length} silent controls`); res(); }); });
(async () => { const queue = [...jobs]; await Promise.all(Array.from({ length: +(opt.at || 6) }, async () => { while (queue.length) await run(queue.shift()); }));
  console.log(''); for (const [e, w] of bad) console.log(`- ${e}   [${w.length > 4 ? w.length + ' runs' : w.join(', ')}]`); console.log(`${bad.size ? bad.size + ' different findings' : 'No errors and no silent controls'}. ${Object.entries(tot).map(([k, v]) => `${k} ${v}`).join(', ')}`); })();
