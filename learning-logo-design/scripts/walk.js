/* Runs scripts/walk.browser.js in headless Chrome: node scripts/walk.js [width …] [--parts=6] [--at-once=4] [--langs=0,1] [--only=1,2: these parts]
   Default widths 1280 and 375. The walk is long, so each width is cut into parts that run side by side, each in a browser of its own with nothing saved in it.
   Prints one line for each part, then every error found. Ends with code 1 when there is one. */
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http'), { spawn } = require('child_process');
const R = (...p) => path.join(__dirname, '..', ...p), arg = (n, d) => { const a = process.argv.find(x => x.startsWith(`--${n}=`)); return a ? a.split('=')[1] : d; };
const CHROME = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(p => p && fs.existsSync(p));
if (!CHROME) { console.log('Chrome was not found. Set CHROME to its path.'); process.exit(1); }
const widths = process.argv.slice(2).filter(a => /^\d+$/.test(a)).map(Number), W = widths.length ? widths : [1280, 375], N = +arg('parts', 6), AT = +arg('at-once', 4), LANGS = arg('langs', '0,1').split(',').map(Number);
const page = fs.readFileSync(R('index.html'), 'utf8'), walk = fs.readFileSync(R('scripts', 'walk.browser.js'), 'utf8'), ONLY = arg('only', '').split(',').filter(Boolean).map(Number), jobs = W.flatMap(w => Array.from({ length: N }, (_, n) => ({ w, n })).filter(j => !ONLY.length || ONLY.includes(j.n + 1))), done = {}, asked = new Set();
/* the page runs in a frame of the asked width, because Chrome opens no window narrower than 500 */
const srv = http.createServer((q, a) => { const u = new URL(q.url, 'http://x'), k = u.searchParams.get('k'), [w, n] = (k || '0-0').split('-').map(Number);
  if (q.method === 'POST') { let b = ''; q.on('data', d => { b += d; }); q.on('end', () => { a.end(); if (done[k]) done[k](JSON.parse(b)); }); return; }
  if (u.pathname === '/frame') { a.setHeader('content-type', 'text/html'); return a.end(`<!doctype html><body style="margin:0"><iframe src="/index.html?seed=3&k=${k}" style="border:0;width:${w}px;height:${w < 700 ? 812 : 900}px"></iframe>`); }
  if (u.pathname === '/index.html') { a.setHeader('content-type', 'text/html'); return a.end(page + `<script>${walk}</script><script>addEventListener('load', () => __walk({ part: [${n}, ${N}], langs: ${JSON.stringify(LANGS)} }).catch(e => ({ errs: ['the walk stopped: ' + (e && e.stack || e)], presses: 0, screens: 0 })).then(r => fetch('/done?k=${k}', { method: 'POST', body: JSON.stringify(r) })))</script>`); }
  asked.add(u.pathname); a.statusCode = 404; a.end(); });
srv.listen(0, '127.0.0.1', async () => { const port = srv.address().port, sum = { errs: [], presses: 0, jumps: 0, screens: 0, questions: 0 }, t0 = Date.now();
  const q = jobs.slice(), one = ({ w, n, again }) => new Promise(res => { const k = `${w}-${n}`, dir = fs.mkdtempSync(path.join(os.tmpdir(), 'walk-')), t = Date.now(); let over = 0;
    const c = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-first-run', '--mute-audio', `--user-data-dir=${dir}`, '--window-size=1300,920', `http://127.0.0.1:${port}/frame?k=${k}`], { stdio: 'ignore' });
    /* Chrome stalls now and then when several start together: such a part is run once more */
    const end = r => { if (over) return; over = 1; clearTimeout(tm); if (!r && !again) q.push({ w, n, again: 1 }); if (!r) r = { errs: again ? [`part ${n + 1} did not finish`] : [], presses: 0, screens: 0 }; c.once('exit', () => setTimeout(() => { try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch (e) { /* the system clears its temporary folder */ } res(); }, 400)); c.kill();
      console.log(`${w} px, part ${n + 1} of ${N}: ${r.errs.length} errors, ${r.presses} presses, ${r.screens} screens, ${Math.round((Date.now() - t) / 1000)} s`); sum.errs.push(...r.errs.map(e => `${w} px: ${e}`)); for (const x of ['presses', 'jumps', 'screens', 'questions']) sum[x] += r[x] || 0; };
    const tm = setTimeout(() => end(), 180000); done[k] = end; });
  await Promise.all(Array.from({ length: AT }, async () => { while (q.length) await one(q.shift()); })); srv.close();
  const e = [...new Set(sum.errs)], net = [...asked].filter(p => p !== '/favicon.ico'); if (net.length) e.push('the page asked the network for ' + net.join(' '));
  console.log(`${sum.presses} presses, ${sum.jumps} jumps and returns, ${sum.screens} screens, ${sum.questions} questions in ${Math.round((Date.now() - t0) / 1000)} s`); console.log(e.length ? e.join('\n') : 'no errors'); process.exit(e.length ? 1 : 0); });
