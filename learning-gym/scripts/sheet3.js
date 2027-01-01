/* Pictures of the 3D body, for looking at a movement from every side: one PNG a movement, a row for each view
   (side, front, back, angle) and a column for each moment. It opens the packed index.html in headless Chrome.
   node scripts/sheet3.js outdir pushup plank     these movements, 3 moments each
   Options: --n=3 moments, --w=300 width of one picture, --wide (the frame that holds the equipment, not the one that hugs the body),
            --at=0,.5,1 the moments as parts of the way down (0 the start, 1 the deepest point), --phone (a narrow, tall picture),
            --t=0,1.5 the moments in seconds, --loop moments spread over the whole loop (for movements where neither shoulder nor hip travels),
            --fault=id the movement done with that mistake */
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), { open } = require('./chrome.js');
const args = process.argv.slice(2), opt = k => { const a = args.find(x => x.startsWith('--' + k)); return a ? (a.split('=')[1] || true) : null; };
const plain = args.filter(a => !a.startsWith('--')), out = plain[0] || '.', ids = plain.slice(1), n = +(opt('n') || 3), w = +(opt('w') || 300);
(async () => { fs.mkdirSync(out, { recursive: true }); const c = await open('file://' + path.join(root, 'index.html') + '?lang=en', { w: 1400, h: 900, scale: 2 });
  for (const id of ids) {
    const info = await c.run(`const id = ${JSON.stringify(id)}, mv = MOVES[id]; if (!mv) return null; const fv = (mv.faults || []).find(f => f.id === ${JSON.stringify(opt('fault') || '')}) || null; const dur = RIG.duration(mv), n = ${n}, w = ${w}, vw = mv.view || [40, 20, 240, 180], h = Math.round(w * ${opt('phone') ? '1.1' : 'vw[3] / vw[2]'});
      /* the moments: spread over the way from the start to the deepest point, found as the frame where the shoulder is lowest (or the hip, where the shoulder does not move) */
      const N = 60, ys = Array.from({ length: N }, (_, i) => { const J = RIG.solve(RIG.at(mv, dur * i / N).pose); return [J.sh[1], J.hip[1], J.wri[1], J.ank[1]]; }), k = [0, 1, 2, 3].map(c => Math.max(...ys.map(y => y[c])) - Math.min(...ys.map(y => y[c]))), ch = k.indexOf(Math.max(...k)), y0 = ys[0][ch];
      let far = 0; ys.forEach((y, i) => { if (Math.abs(y[ch] - y0) > Math.abs(ys[far][ch] - y0)) far = i; }); const tFar = dur * far / N;
      const at = ${JSON.stringify((opt('at') || '').toString().split(',').filter(Boolean).map(Number))}, secs = ${JSON.stringify((opt('t') || '').toString().split(',').filter(Boolean).map(Number))}, times = secs.length ? secs : at.length ? at.map(a => tFar * a) : ${opt('loop') ? 'Array.from({ length: n }, (_, i) => dur * i / n)' : 'Array.from({ length: n }, (_, i) => tFar * i / (n - 1))'};
      document.body.innerHTML = ''; document.body.style.cssText = 'margin:0;padding:8px;background:#F4F3EE;font:12px -apple-system,sans-serif;color:#1B1F27'; const gl = document.createElement('canvas'); gl.width = w * 2; gl.height = h * 2; gl.style.cssText = 'position:absolute;left:-9999px;width:' + w + 'px;height:' + h + 'px'; document.body.appendChild(gl);
      const hd = BODY3D.mount(gl); hd.tight(${opt('wide') ? 'false' : 'true'}); hd.resize(); const grid = document.createElement('div'); grid.style.cssText = 'display:grid;grid-template-columns:repeat(' + times.length + ',' + w + 'px);gap:6px'; document.body.appendChild(grid);
      for (const view of Object.keys(BODY3D.VIEWS)) for (const t of times) { const v = BODY3D.viewOf(id, view); hd.setView(v[0], v[1]); hd.draw(id, t, { still: true, variant: fv });
        const cv = document.createElement('canvas'); cv.width = w * 2; cv.height = h * 2; cv.style.cssText = 'width:' + w + 'px;height:' + h + 'px;background:#EEF0EA;border-radius:8px;display:block'; cv.getContext('2d').drawImage(gl, 0, 0, cv.width, cv.height);
        const f = document.createElement('div'); f.appendChild(cv); const cap = document.createElement('div'); cap.textContent = id + ' · ' + view + ' · ' + t.toFixed(2) + ' s · ' + RIG.at(mv, t).seg.ph; cap.style.cssText = 'text-align:center;font-size:11px;color:#555;padding:2px 0 4px'; f.appendChild(cap); grid.appendChild(f); }
      hd.free(); return { w: times.length * (w + 6) + 16, h: 4 * (h + 26) + 16 };`);
    if (!info) { console.error('no movement ' + id); continue; }
    await c.size(info.w, info.h); await new Promise(r => setTimeout(r, 120)); await c.shot(path.join(out, id + '.png'), true); console.log(path.join(out, id + '.png'));
    await c.reload(); }
  if (c.errors.length) console.log('ERRORS', c.errors.slice(0, 4)); await c.close(); })().catch(e => { console.error('FAIL', e.message); process.exit(1); });
