/* The typefaces the design games carry inside their page.
   css(keys)  the @font-face rules with the font files packed in as text, for a build script to put in the page's <style>.
              keys: a list such as ['grot', 'old']; left out = all of them.
   FAMILY     the CSS family name behind each key. Put it first in a font list; the fonts already there stay as the fallback.
   The files are cut-down copies made by cut.py: Latin letters only, renamed because two of the licences reserve the original name.
   Chinese is not included, so Chinese text falls through to the reader's own fonts. */
const fs = require('fs'), path = require('path');
const M = JSON.parse(fs.readFileSync(path.join(__dirname, 'metrics.json'), 'utf8'));
const FAMILY = Object.fromEntries(M.map(m => [m.face, 'LWG ' + m.face[0].toUpperCase() + m.face.slice(1)]));
const css = keys => M.filter(m => !keys || keys.includes(m.face)).map(m => {
  const w = m.axes.wght ? m.axes.wght.join(' ') : m.file.includes('medium') ? '500 800' : m.face === 'mono' ? '400' : '400 800';
  const st = m.axes.wdth ? `font-stretch:${m.axes.wdth.map(v => v + '%').join(' ')};` : '';
  return `@font-face{font-family:"${FAMILY[m.face]}";font-style:${m.style};font-weight:${w};${st}font-display:block;src:url(data:font/woff2;base64,${fs.readFileSync(path.join(__dirname, m.file)).toString('base64')}) format("woff2")}`;
}).join('\n');
module.exports = { css, FAMILY, METRICS: M };
