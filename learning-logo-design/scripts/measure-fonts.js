/* Measures the letters of the embedded typefaces and writes src/metrics.js.   node scripts/measure-fonts.js
   Run it again when ../shared/fonts changes. The widths are read in headless Chrome at 1000 px, for the light, bold and black weights,
   and for the small and the large optical size where a face has them; the game works out what lies between. Heights come from shared/fonts/metrics.json. */
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const R = (...p) => path.join(__dirname, '..', ...p), F = require(R('../shared/fonts/fonts.js'));
const CHROME = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(p => p && fs.existsSync(p));
if (!CHROME) { console.log('Chrome was not found. Set CHROME to its path.'); process.exit(1); }
const CHARS = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('') + '‘’“”–—·×°…é';
const rows = [];
for (const m of F.METRICS) { if (m.file.includes('medium')) continue; const w = m.axes.wght, o = m.axes.opsz, it = m.style === 'italic';
  const ws = w ? [w[0], ...(w[1] > 700 ? [700] : []), w[1]].filter((v, i, a) => a.indexOf(v) === i) : [400];
  for (const wt of ws) for (const op of o || [0]) rows.push({ k: m.face + (it ? 'It' : ''), fam: F.FAMILY[m.face], it, wt, op }); }
const html = `<!doctype html><meta charset="utf-8"><style>${F.css()}span{font-size:1000px;white-space:pre;position:absolute;line-height:1}</style><pre id="o"></pre><script>
const rows=${JSON.stringify(rows)},ch=${JSON.stringify(CHARS)};(async()=>{for(const r of rows)await document.fonts.load((r.it?'italic ':'')+r.wt+' 1000px "'+r.fam+'"','Aa');
const out=rows.map(r=>[...ch].map(c=>{const s=document.createElement('span');s.textContent=c;s.style.cssText='font-family:"'+r.fam+'";font-weight:'+r.wt+';font-style:'+(r.it?'italic':'normal')+(r.op?';font-optical-sizing:none;font-variation-settings:"opsz" '+r.op:'');document.body.append(s);const w=Math.round(s.getBoundingClientRect().width);s.remove();return w}).join(' '));
document.getElementById('o').textContent='@@'+JSON.stringify(out)+'@@'})()</script>`;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'good-eye-fonts-')), f = path.join(dir, 'm.html'); fs.writeFileSync(f, html);
const dom = cp.execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--no-first-run', `--user-data-dir=${path.join(dir, 'c')}`, '--virtual-time-budget=8000', '--dump-dom', 'file://' + f], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1e8 });
const got = JSON.parse(dom.match(/id="o">@@(.*?)@@/)[1]), W = {}; rows.forEach((r, i) => { (W[r.k] = W[r.k] || []).push([r.wt, r.op, got[i]]); });
const H = {}; for (const m of F.METRICS) if (!m.file.includes('medium')) H[m.face + (m.style === 'italic' ? 'It' : '')] = { cap: m.cap, x: m.x, asc: m.asc, desc: -m.desc };
fs.writeFileSync(R('src/metrics.js'), `/* Written by scripts/measure-fonts.js: do not edit by hand. The letters of the embedded typefaces, measured.
   FAM: the CSS family of each face. H: heights as parts of the type size. W: rows of [weight, optical size (0 = none), widths in thousandths of the size in the order of CH]. "oldIt" is the italic of "old". */
(function (root) {
'use strict';
const M = { FAM: ${JSON.stringify(F.FAMILY)},
CH: ${JSON.stringify(CHARS)},
H: ${JSON.stringify(H)},
W: {
${Object.entries(W).map(([k, v]) => `${k}: [${v.map(r => JSON.stringify(r)).join(',\n')}]`).join(',\n')}
} };
if (typeof module !== 'undefined') module.exports = M; root.GDM = M;
})(typeof window !== 'undefined' ? window : globalThis);
`);
console.log('src/metrics.js', rows.length, 'rows', (fs.statSync(R('src/metrics.js')).size / 1000).toFixed(1) + ' KB');
