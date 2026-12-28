/* Writes the table of real works into README.md from art/sources.json and art/links.json.   node scripts/readme-works.js */
const fs = require('fs'), path = require('path'), R = (...p) => path.join(__dirname, '..', ...p), J = f => JSON.parse(fs.readFileSync(R('art', f), 'utf8'));
const S = J('sources.json'), L = J('links.json'), y = o => typeof o.y === 'number' ? o.y : o.y[0], page = u => u.replace(/\(/g, '%28').replace(/\)/g, '%29').replace(/ /g, '_');
const sum = {}; for (const o of S) sum[o.lic] = (sum[o.lic] || 0) + 1;
const md = `<!-- works -->
## The real works

${S.length} pictures of real works are packed into the game. All were taken from Wikimedia Commons and made smaller. Licences as stated there: ${Object.entries(sum).map(([k, n]) => `${k} (${n})`).join(', ')}. The licence of a picture made after about 1950 rests on the judgement of Commons, for example that a poster made of plain lettering is too simple to be protected, or that a copyright in the United States was not renewed. Check these again before any use outside this game.

To take one out, delete its entry in \`art/sources.json\` and its file in \`art/\`, then run \`node scripts/originals.js\` and \`node scripts/build.js\`. The lesson then shows the study alone. With an empty list (\`[]\`) no original is shown.

| Work | Year | File in \`art/\` | Taken from | Licence |
| --- | --- | --- | --- | --- |
${S.map(o => `| ${o.n[0]}, ${o.by[0]} | ${y(o)} | ${o.file} | [${o.from.replace(/\|/g, '')}](${page(o.page)}) | ${o.lic}${o.author ? ', ' + o.author : ''}${o.changed ? ' (' + o.changed + ')' : ''} |`).join('\n')}

Not packed, because they are still protected. The lesson links to them:

${L.map(l => `- ${l.n[0]}: [${l.site}](${l.url})`).join('\n')}
`;
const f = R('README.md'), s = fs.readFileSync(f, 'utf8'); if (!s.includes('<!-- works -->')) throw new Error('no <!-- works --> line in README.md');
fs.writeFileSync(f, s.slice(0, s.indexOf('<!-- works -->')) + md); console.log(`README.md: ${S.length} works, ${L.length} links`);
