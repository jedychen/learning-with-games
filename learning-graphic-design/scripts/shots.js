/* Takes pictures of the game with headless Chrome, so that every lesson picture, test piece and screen can be looked at.
   Nothing is installed and nothing is loaded from outside: it packs the game into a temporary page, opens it and saves PNG files.

     node scripts/shots.js lesson:<id> [more ...]      every picture of that lesson, 12 to a sheet (the stage only)
     node scripts/shots.js plate:<id>:<n>              one picture of a lesson, large (n counts from 0, or is the plate's id)
     node scripts/shots.js screen:<id>:<n>             the whole lesson screen at that picture
     node scripts/shots.js screen:<id>:<n>:<k>         the same after pressing button k (from 0) under a real work
     node scripts/shots.js cards:<id>                  every picture question of that lesson, 12 to a sheet
     node scripts/shots.js pairs | finds | jobs | eras | toys     the test pieces, 12 to a sheet
     node scripts/shots.js view:<name>                 a screen: home, jobs, gym, port, lib:lessons, lib:rules, lib:history, lib:swiss, lib:grid, lib:colour, lib:terms, job:<id>
     node scripts/shots.js all                         every lesson

   Options:  --lang en|zh (default en)   --w 1280 (window width; 375 or 320 for a phone)   --h 900   --dark
             --out <folder> (default: a folder in the system's temporary directory)   --cols 4   --cell 440x400
             --only lesson-foo.js,lesson-bar.js   pack only these lesson files (so that someone else's half-written file cannot break the page)
   It prints the path of every PNG it wrote. */
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const R = (...p) => path.join(__dirname, '..', ...p), read = p => fs.readFileSync(R(p), 'utf8');
const args = process.argv.slice(2), opt = {}, what = [];
for (let i = 0; i < args.length; i++) { const a = args[i]; if (a.startsWith('--')) { const k = a.slice(2); opt[k] = k === 'dark' ? true : args[++i]; } else what.push(a); }
if (!what.length) { console.log(read('scripts/shots.js').split('*/')[0]); process.exit(1); }
const CHROME = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(p => p && fs.existsSync(p));
if (!CHROME) { console.log('Chrome was not found. Set CHROME to its path.'); process.exit(1); }
const lang = opt.lang === 'zh' ? 1 : 0, W = +(opt.w || 1280), H = +(opt.h || 900), cols = +(opt.cols || 4), [CW, CH] = (opt.cell || '440x400').split('x').map(Number);
const out = opt.out || path.join(os.tmpdir(), 'good-eye-shots'), work = path.join(os.tmpdir(), 'good-eye-shots-work-' + process.pid); fs.mkdirSync(out, { recursive: true }); fs.mkdirSync(work, { recursive: true });

/* ---------- the page: the game, plus a small script that does what the address asks ---------- */
const { order, fonts } = require('./build.js');
const only = opt.only ? opt.only.split(',').map(s => s.replace(/\.js$/, '')) : null;
const files = order().filter(f => !only || !/^lesson-/.test(f) || only.includes(f));
const js = s => s.replace(/<\/script/gi, '<\\/script');
const HARNESS = `
(async () => { await window.__GE__.ready; const ask = JSON.parse(decodeURIComponent(location.hash.slice(1)) || '{}'), T = window.__GE__, LS = T.LS, G = window.GD, V = window.VIEW, $ = s => document.querySelector(s), wait = ms => new Promise(r => setTimeout(r, ms));
  Storage.prototype.setItem = () => {}; T.M.sound = 0; const css = document.createElement('style'); document.head.append(css);
  const bare = () => { css.textContent = 'header,footer,.runbar,#side,.lup{display:none!important}#app{display:block!important}main{padding:0!important;max-width:none!important}.run{display:block!important;height:100vh!important;border:0!important}#stage{height:100vh!important;border:0!important}body{overflow:hidden}'; };
  const sheet = (cells, w, h) => { css.textContent = 'body{margin:0;background:#8d8d8d}#app,dialog{display:none!important}.sh{display:grid;gap:8px;padding:8px;grid-template-columns:repeat(' + ask.cols + ',' + w + 'px)}.sh>div{background:#F2F0EB;position:relative;height:' + h + 'px;overflow:hidden;display:flex;align-items:center;justify-content:center;gap:10px}.sh>div>b{position:absolute;left:0;top:0;font:600 11px/1.2 ui-monospace,monospace;background:#000;color:#fff;padding:2px 5px;z-index:9}.sh .pg{position:relative;flex:none;box-shadow:0 1px 6px rgba(0,0,0,.25)}';
    const box = document.createElement('div'); box.className = 'sh'; for (const c of cells) { const d = document.createElement('div'); d.innerHTML = '<b>' + c.n + '</b>'; for (const x of [].concat(c.el)) typeof x === 'string' ? d.insertAdjacentHTML('beforeend', x) : d.append(x); box.append(d); } document.body.append(box); };
  const pg = (doc, w, h, n = 1) => V.page(doc, ask.lang, Math.floor(Math.min((w - 10 * (n + 1)) / n, (h - 30) * doc.w / doc.h)));
  try {
    if (ask.fig) { bare(); const t = LS.T[ask.fig[0]], i = isNaN(+ask.fig[1]) ? LS.plate(ask.fig[0], ask.fig[1]) : +ask.fig[1]; T.LE.open(ask.fig[0], { at: i }); await wait(60); const b = document.createElement('b'); b.textContent = i + ' ' + t.plates[i].id + ' · ' + t.plates[i].k + ' · ' + t.plates[i].fig.k; b.style.cssText = 'position:fixed;left:0;top:0;font:600 11px/1.2 ui-monospace,monospace;background:#000;color:#fff;padding:2px 5px;z-index:99'; if (!ask.clean) document.body.append(b); }
    else if (ask.screen) { const i = isNaN(+ask.screen[1]) ? LS.plate(ask.screen[0], ask.screen[1]) : +ask.screen[1]; T.LE.open(ask.screen[0], { at: i }); if (ask.screen[2]) { const b = document.querySelectorAll('#stage [data-or]')[+ask.screen[2]]; if (b) b.click(); } }
    else if (ask.card) { css.textContent = 'header,footer,.lup{display:none!important}main{padding:0!important}'; T.DR.cardView(ask.card[0], ask.card[1], ask.card[2]); }
    else if (ask.view) { const [a, b] = ask.view.split(':'); a === 'lib' ? T.openLib(b) : a === 'job' ? T.openJob(b) : a === 'settings' ? T.settings() : T.go(a); if (ask.y) scrollTo(0, ask.y); }
    else if (ask.act) { await (new (async () => {}).constructor('T', 'wait', '$', ask.act))(T, wait, s => document.querySelector(s)); if (ask.y) scrollTo(0, ask.y); }
    else if (ask.kind === 'pairs') sheet(Object.keys(G.FLAWS).filter(f => G.FLAWS[f].only == null || G.FLAWS[f].only === ask.lang).flatMap((f, i) => [1, 2].map(s => { const q = G.ab(G.rng(s * 7 + 3 + i * 101), ask.lang, [f]); return { n: f + ' #' + s + ' (good left)', el: [pg(q.good, ask.cw, ask.ch, 2), pg(q.bad, ask.cw, ask.ch, 2)] }; })).slice(ask.from, ask.to), ask.cw, ask.ch);
    else if (ask.kind === 'finds') sheet(G.FINDABLE.filter(f => G.FLAWS[f].only == null || G.FLAWS[f].only === ask.lang).flatMap((f, i) => [1, 2].map(s => { const q = G.find(G.rng(s * 5 + 1 + i * 53), ask.lang, [f]); return { n: f + " #" + s, el: pg(q.doc || q.bad, ask.cw, ask.ch) }; })).slice(ask.from, ask.to), ask.cw, ask.ch);
    else if (ask.kind === 'jobs') sheet(window.JOBS.flatMap(j => [{ n: j.id + ' brief', el: pg(j.doc(ask.lang, 'bad'), ask.cw, ask.ch) }, { n: j.id + ' solved', el: pg(j.doc(ask.lang, 'fix'), ask.cw, ask.ch) }]).slice(ask.from, ask.to), ask.cw, ask.ch);
    else if (ask.kind === 'eras') sheet(G.ERAS.flatMap(e => [1, 2].map(s => ({ n: e + ' #' + s, el: pg(G.style(e, G.rng(s * 11), ask.lang), ask.cw, ask.ch) }))).slice(ask.from, ask.to), ask.cw, ask.ch);
    else if (ask.kind === 'toys') sheet(Object.keys(G.TOYS).flatMap(r => { const t = G.toy(r, ask.lang); return [t.min, (t.min + t.max) / 2, t.max].map(v => ({ n: r + ' = ' + v, el: pg(t.make(v), ask.cw, ask.ch) })); }).slice(ask.from, ask.to), ask.cw, ask.ch);
  } catch (e) { document.body.insertAdjacentHTML('beforeend', '<pre style="position:fixed;inset:0;z-index:999;background:#fff;color:#b00;font:13px/1.4 monospace;padding:12px;white-space:pre-wrap">' + String(e && e.stack || e).replace(/</g, '&lt;') + '</pre>'); }
  addEventListener('error', e => document.body.insertAdjacentHTML('beforeend', '<pre style="position:fixed;left:0;bottom:0;z-index:999;background:#fff;color:#b00;font:11px monospace">' + e.message + '</pre>'));
})();`;
const icon = '';
const page = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Good Eye</title><style>${fonts()}
${read('src/style.css')}</style></head><body><div id="app"><header></header><main></main><footer></footer></div><dialog></dialog>
<script>${js(read('../shared/transfer.js'))}</script>
${files.map(f => `<script>${js(read(`src/${f}.js`))}</script>`).join('\n')}<script>${js(HARNESS)}</script></body></html>`;
const game = path.join(work, 'game.html'); fs.writeFileSync(game, page);
const url = (file, ask) => 'file://' + file + '?lang=' + (lang ? 'zh' : 'en') + '&seed=7' + (opt.dark ? '&theme=dark' : '') + '#' + encodeURIComponent(JSON.stringify({ lang, cols, cw: CW, ch: CH, ...ask }));
let wrapN = 0;
const shoot = (name, u, w, h) => { const png = path.join(out, name + '.png');
  if (w < 500) { /* headless Chrome has no window narrower than 500: a phone is shown as a frame of its true width inside a wider window */ const f = path.join(work, `narrow-${++wrapN}.html`); fs.writeFileSync(f, `<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#8d8d8d}iframe{border:0;display:block;width:${w}px;height:${h}px;background:#fff}</style><iframe src="${u}"></iframe>`); u = 'file://' + f; w = 500; }
  jobs.push([png, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', '--allow-file-access-from-files', '--force-device-scale-factor=1', `--window-size=${w},${h}`, '--virtual-time-budget=6000', `--screenshot=${png}`, u]]); };
/* up to four browsers at once, each with its own empty profile */
const jobs = [], run = n => { const j = jobs.shift(); if (!j) return; const c = cp.spawn(CHROME, [...j[1].slice(0, -1), `--user-data-dir=${path.join(work, 'chrome' + n)}`, j[1][j[1].length - 1]], { stdio: 'ignore', timeout: 120000 }); c.on('close', () => { console.log(fs.existsSync(j[0]) ? j[0] : 'FAILED ' + j[0]); run(n); }); };
process.nextTick(() => { for (let n = 0; n < 4; n++) run(n); });
const frames = (name, list) => { /* a sheet of small windows, each showing one thing */
  const per = cols * 3; for (let s = 0; s * per < list.length; s++) { const part = list.slice(s * per, (s + 1) * per), rows = Math.ceil(part.length / cols), f = path.join(work, `${name}-${s}.html`);
    fs.writeFileSync(f, `<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#8d8d8d;display:grid;grid-template-columns:repeat(${cols},${CW}px);gap:8px;padding:8px}iframe{border:0;width:${CW}px;height:${CH}px;background:#fff}</style>${part.map(a => `<iframe src="${url(game, a)}"></iframe>`).join('')}`);
    shoot(`${name}-${lang ? 'zh' : 'en'}${opt.dark ? '-dark' : ''}-${s + 1}`, 'file://' + f, cols * (CW + 8) + 8, rows * (CH + 8) + 8); } };

/* the lessons are read here only to know how many pictures each has */
globalThis.GD = require(R('src/core.js')); for (const f of files) if (['history', 'terms', 'text', 'jobs', 'kit', 'lessons'].includes(f) || /^lesson-/.test(f)) require(R('src', f + '.js'));
const LS = globalThis.LESSONS, tag = `${lang ? 'zh' : 'en'}${opt.dark ? '-dark' : ''}-${W}`;
for (const w of what.flatMap(x => x === 'all' ? LS.ORDER.map(id => 'lesson:' + id) : [x])) { const [k, a, b, n] = w.split(':');
  if (k === 'lesson') { const t = LS.T[a]; if (!t) { console.log('no lesson ' + a); continue; } frames('lesson-' + a, t.plates.map((p, i) => ({ fig: [a, i] }))); }
  else if (k === 'cards') { const t = LS.T[a]; if (!t || !t.cards) { console.log('no picture questions in ' + a); continue; } frames('cards-' + a, t.cards.flatMap((c, i) => [{ card: [a, i, 0] }, { card: [a, i, 1] }])); }
  else if (k === 'plate') shoot(`plate-${a}-${b}-${tag}`, url(game, { fig: [a, b], clean: 1 }), W, H);
  else if (k === 'screen') shoot(`screen-${a}-${b}${n ? '-' + n : ''}-${tag}`, url(game, { screen: [a, b, n] }), W, H);
  else if (k === 'do') shoot(`do-${a}-${tag}`, url(game, { act: w.slice(4 + a.length), y: +(opt.y || 0) }), W, H);   /* do:NAME:CODE runs a few lines of code first, with T = window.__GE__ */
  else if (k === 'view') shoot(`view-${[a, b].filter(Boolean).join('-')}-${tag}${opt.y ? '-y' + opt.y : ''}`, url(game, { view: [a, b].filter(Boolean).join(':'), y: +(opt.y || 0) }), W, H);
  else if (['pairs', 'finds', 'jobs', 'eras', 'toys'].includes(k)) { const per = cols * 3; for (let s = 0; s < 6; s++) { const from = s * per; shoot(`${k}-${lang ? 'zh' : 'en'}-${s + 1}`, url(game, { kind: k, from, to: from + per }), cols * (CW + 8) + 8, 3 * (CH + 8) + 8); if (k === 'jobs' && from + per >= 18) break; if (k === 'eras' && from + per >= 16) break; if (k === 'finds' && from + per >= 16) break; if (k === 'pairs' && from + per >= 30) break; if (k === 'toys' && from + per >= 39) break; } }
  else console.log('not understood: ' + w); }
/* the temporary folder goes when the last picture is saved */
process.on('exit', () => { try { fs.rmSync(work, { recursive: true, force: true, maxRetries: 3 }); } catch (e) { /* the system clears it later */ } });
