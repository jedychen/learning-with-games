/* Packs the rendered objects into src/mock-art.js.   node scripts/mock.js
   art/mock/<name>.webp is the picture of a blank object (white paper, white enamel, plain cloth), rendered for this game with Blender from art/mock/scenes.py.
   art/mock/faces.json says where on the picture each printable face lies: a flat face as its corner and its two edges, a round one as a row of upright lines. */
const fs = require('fs'), path = require('path'), R = (...p) => path.join(__dirname, '..', ...p), F = JSON.parse(fs.readFileSync(R('art/mock/faces.json'), 'utf8'));
const out = Object.entries(F).map(([k, v]) => `${k}: ${JSON.stringify({ ...v, img: 'data:image/webp;base64,' + fs.readFileSync(R('art/mock', k + '.webp')).toString('base64') })}`);
fs.writeFileSync(R('src/mock-art.js'), `/* Written by scripts/mock.js from art/mock/: do not edit by hand. Pictures of blank objects, rendered for this game, and where their printable faces lie. See mock.js. */
(function (root) {
'use strict';
const M = root.MOCK || require('./mock.js');
Object.assign(M.A, {
${out.join(',\n')}
});
})(typeof window !== 'undefined' ? window : globalThis);
`);
console.log('src/mock-art.js', Object.keys(F).length, 'objects', (fs.statSync(R('src/mock-art.js')).size / 1000).toFixed(0) + ' KB');
