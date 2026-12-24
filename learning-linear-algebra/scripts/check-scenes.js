/* Checks the buttons under the moving pictures: in every part of a story where a button is shown, pressing it must change the picture.
   node scripts/check-scenes.js            lists every button, part by part
   The test suite uses audit() from here. */
const path = require('path'), R = (...p) => path.join(__dirname, '..', ...p);
const SCENES = require(R('src', 'scenes.js')); for (const f of ['a', 'b', 'c']) require(R('src', `scenes-${f}.js`));
/* a canvas that draws nothing and writes down every call */
function tape() { const log = []; const c = new Proxy({}, { get: (o, k) => (k === 'measureText' ? s => ({ width: String(s).length * 7 }) : k in o ? o[k] : (...a) => { log.push(k + '(' + a.map(x => (typeof x === 'number' ? Math.round(x * 100) / 100 : x)).join(',') + ')'); }), set: (o, k, v) => { o[k] = v; log.push(k + '=' + v); return true; } }); return { c, log }; }
/* plays `secs` seconds of one part; presses `key` at second `at` (or never; 'drag' moves the pointer instead). Returns what was drawn after `at`. */
function play(id, beat, key, at, secs = 9, lang = 0) { const sc = SCENES.list[id], { c, log } = tape(), k = SCENES.kit(c, {}, lang, { sans: 'sans', mono: 'mono' }), S = SCENES.mem(), dt = 1 / 30; let seed = 7; const rnd = Math.random; Math.random = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296; let from = 0;
  try { for (let i = 0, n = Math.round((at + secs) / dt); i < n; i++) { const i0 = Math.round(at / dt); if (i === i0) from = log.length; if (key === 'drag') { const hop = [[220, 260], [440, 170], [320, 330], [130, 120]][(i - i0) / 20]; if (i >= i0 && hop) { S.px = hop[0]; S.py = hop[1]; S.tap = hop; S.down = true; S.live = 0; } } else if (key && i === i0) { S.fire = key; S.n[key] = (S.n[key] || 0) + 1; } SCENES.frame(k, sc, beat, S, dt); } } finally { Math.random = rnd; }
  return log.slice(from).join('|'); }
const TIMES = [.4, 2.5, 6, 11];
/* for every scene, part and button: at how many of the tried moments the press changed the picture */
function audit() { const out = []; for (const [id, sc] of Object.entries(SCENES.list)) for (const key of [...(sc.act || []).map(a => a[0]), ...(sc.drag ? ['drag'] : [])]) for (let b = 0; b < 4; b++) { const hits = TIMES.filter(at => play(id, b, key, at) !== play(id, b, null, at)).length; out.push({ id, key, beat: b, hits, of: TIMES.length, shown: SCENES.shown(sc, key, b) }); } return out; }
if (require.main === module) { const rows = audit(); let bad = 0; for (const r of rows) { const dead = r.shown && r.hits < r.of, lost = !r.shown && r.hits === r.of; if (dead || lost) bad++; console.log(`${dead ? 'DEAD  ' : lost ? 'LOST  ' : r.shown ? 'ok    ' : 'hidden'} ${r.id.padEnd(14)} part ${r.beat + 1}  ${r.key.padEnd(6)} ${r.hits}/${r.of}`); } console.log(bad ? `\n${bad} wrong: DEAD is shown but does nothing, LOST works but is hidden` : '\nevery shown button changes its picture, and no working button is hidden'); process.exit(bad ? 1 : 0); }
module.exports = { audit, play, TIMES };
