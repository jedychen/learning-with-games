/* Reads the MakeHuman CC0 data (base mesh, targets, rig, weights). Data only: nothing from the download is run. */
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const D = process.env.MH_DATA || path.join(__dirname, 'mh-data');   /* the MakeHuman files, fetched by hand: see the README */
function loadObj() { const V = [], F = [], G = {}; let g = null;
  for (const ln of fs.readFileSync(path.join(D, 'base.obj'), 'utf8').split('\n')) {
    if (ln.startsWith('v ')) { const a = ln.split(/\s+/); V.push([+a[1], +a[2], +a[3]]); }
    else if (ln.startsWith('g ')) { g = ln.split(/\s+/)[1]; G[g] = G[g] || []; }
    else if (ln.startsWith('f ')) { G[g].push(F.length); F.push(ln.trim().split(/\s+/).slice(1).map(t => parseInt(t, 10) - 1)); } }
  return { V, F, G }; }
function target(name) { const out = [];
  for (const ln of zlib.gunzipSync(fs.readFileSync(path.join(D, name + '.target.gz'))).toString('utf8').split('\n')) { if (!ln.trim() || ln[0] === '#') continue; const a = ln.trim().split(/\s+/); out.push([+a[0], +a[1], +a[2], +a[3]]); }
  return out; }
function shape(V, sex = 'male', muscle = .6) { const P = V.map(v => v.slice());
  const addT = (name, k) => { for (const [i, x, y, z] of target(name)) { P[i][0] += x * k; P[i][1] += y * k; P[i][2] += z * k; } };
  for (const race of ['african', 'asian', 'caucasian']) addT(`${race}-${sex}-young`, 1 / 3);
  if (muscle) addT(`universal-${sex}-young-maxmuscle-averageweight`, muscle);
  return P; }
const json = f => JSON.parse(fs.readFileSync(path.join(D, f), 'utf8'));
module.exports = { loadObj, target, shape, rig: () => json('rig.game_engine.json'), weights: () => json('weights.game_engine.json').weights, groups: () => json('basemesh_vertex_groups.json') };
