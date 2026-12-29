/* Draws movements frame by frame on one page, for looking at them side by side.
   node scripts/sheet.js out.html            every movement, 6 frames each
   node scripts/sheet.js out.html squat curl only these, with their mistakes, 8 frames each
   Options: --n=8 frames, --faults, --angles, --bal, --plain (no muscles) */
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const RIG = require(path.join(root, 'src/rig.js')); global.RIG = RIG;
const { MOVES } = require(path.join(root, 'src/moves.js'));
for (const f of fs.readdirSync(path.join(root, 'src')).filter(f => /^moves-[a-z]\.js$/.test(f)).sort()) { global.MOVE = require(path.join(root, 'src/moves.js')).MOVE; global.MOVES = MOVES; require(path.join(root, 'src', f)); }
const args = process.argv.slice(2), out = args.find(a => !a.startsWith('--') && /\.html$/.test(a)) || 'sheet.html', ids = args.filter(a => !a.startsWith('--') && !/\.html$/.test(a)), opt = k => { const a = args.find(x => x.startsWith('--' + k)); return a ? (a.split('=')[1] || true) : null; };
const list = ids.length ? ids : Object.keys(MOVES), n = +(opt('n') || (ids.length ? 8 : 6)), faults = !opt('nofaults') && (opt('faults') || ids.length > 0);
function frame(mv, time, variant, label) { const a = RIG.at(mv, time, variant), J = RIG.solve(a.pose), g = mv.gear ? mv.gear(J, a) || {} : {};
  const tr = mv.trace && !variant ? `<path class="rg-trace" d="${RIG.tracePath(RIG.trace(mv, mv.trace))}"/>` : '';
  const svg = RIG.draw(J, { m1: opt('plain') ? [] : mv.mus.p, m2: opt('plain') ? [] : mv.mus.s, glow: a.seg.ph === 'up' || a.seg.ph === 'hold' ? 1 : .35, back: RIG.PROP.floor() + (g.back || ''), mid: g.mid, front: (g.front || '') + tr, angles: opt('angles') ? mv.ang : [], bal: opt('bal') && mv.bal, mark: variant && variant.mark ? [J[variant.mark], 15] : null });
  return `<figure><svg class="rg" viewBox="${(mv.view || [40, 20, 240, 200]).join(' ')}">${svg}</svg><figcaption>${label}</figcaption></figure>`; }
let html = `<!doctype html><meta charset="utf-8"><style>${fs.readFileSync(path.join(root, 'src/rig.css'), 'utf8')}
body{margin:0;padding:10px;background:#F4F3EE;font:12px/1.3 -apple-system,sans-serif;color:#1B1F27}h2{margin:10px 0 4px;font-size:15px}.row{display:grid;grid-template-columns:repeat(${n},1fr);gap:6px}figure{margin:0;background:#EEF0EA;border-radius:8px;padding:2px}figcaption{text-align:center;font-size:10px;color:#555}</style>`;
for (const id of list) { const mv = MOVES[id]; if (!mv) { console.error('no movement ' + id); continue; } const dur = RIG.duration(mv);
  html += `<h2>${id} · ${dur.toFixed(1)} s</h2><div class="row">${Array.from({ length: n }, (_, i) => frame(mv, dur * i / n, null, `${(dur * i / n).toFixed(1)} s · ${RIG.at(mv, dur * i / n).seg.ph}`)).join('')}</div>`;
  if (faults) for (const f of mv.faults || []) html += `<h2>${id} · mistake: ${f.id}</h2><div class="row">${Array.from({ length: n }, (_, i) => frame(mv, dur * i / n, f, f.id)).join('')}</div>`; }
fs.writeFileSync(out, html); console.log(out + ' · ' + list.length + ' movements');
