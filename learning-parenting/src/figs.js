/* Little by Little: the figure on a guide card. A card says its figure as a few lines of data (see figErr in core.js for the six kinds);
   this turns it into something to look at. Text in, text out, so it also runs in node. */
(function (root) {
'use strict';
const PICS = typeof PIC !== 'undefined' ? PIC : require('./pics.js');
const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const HEAD = { yes: ['Do', '可以这样'], no: ['Leave out', '先不要'], h: ['h', '时'] };
const DAYN = { night: ['Night sleep', '夜间睡眠'], nap: ['Nap', '小睡'], meal: ['Meal', '正餐'], milk: ['Milk', '奶'], play: ['Play', '玩'], out: ['Outdoors', '户外'] };
const mins = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; }, num = v => String(+(+v).toFixed(1));
const tile = (name, size = 40) => `<span class="fi">${PICS.icon(name, size)}</span>`;
function html(f, li = 0) { const L = p => esc(p[li]); if (!f) return '';
  if (f.k === 'yesno') { const col = (side, list, title) => `<div class="fcol ${side}"><h4><i class="fmark">${side === 'yes' ? '✓' : '✕'}</i>${L(title || HEAD[side])}</h4><ul>${list.map(x => `<li>${tile(x[0])}<span>${L(x[1])}</span></li>`).join('')}</ul></div>`;
    return `<div class="fig yesno">${col('yes', f.yes, f.yesT)}${col('no', f.no, f.noT)}</div>`; }
  if (f.k === 'range') { const span = f.to - f.from, pos = v => (v - f.from) / span * 100, step = [1, 2, 5, 6, 10, 12, 20, 24, 50, 100, 200, 500].find(x => span / x <= 8) || span, ticks = []; for (let v = f.from; v <= f.to + 1e-9; v += step) ticks.push(v);
    return `<div class="fig range"><ul>${f.rows.map(r => `<li><span class="rl">${r.icon ? tile(r.icon, 28) : ''}${L(r.n)}</span><span class="rt"><i class="${r.a === r.b ? 'pt' : ''}" style="left:${num(pos(r.a))}%;width:${num(pos(r.b) - pos(r.a))}%"><b>${r.a === r.b ? num(r.a) : num(r.a) + (li ? ' 到 ' : ' to ') + num(r.b)}</b></i></span></li>`).join('')}</ul><div class="rax"><span class="rl"></span><span class="rt">${ticks.map(v => `<em style="left:${num(pos(v))}%">${num(v)}</em>`).join('')}</span></div><p class="funit">${L(f.unit)}</p></div>`; }
  if (f.k === 'steps') return `<ol class="fig steps">${f.steps.map((x, i) => `<li><b>${i + 1}</b>${tile(x[0], 44)}<span>${L(x[1])}</span></li>`).join('')}</ol>`;
  if (f.k === 'count') return `<ul class="fig count">${f.rows.map(x => `<li><span class="cn">${Array.from({ length: x[1] }, () => tile(x[0], 30)).join('')}</span><span><b>${x[1]}</b> ${L(x[2])}</span></li>`).join('')}</ul>`;
  if (f.k === 'day') { const seg = (a, b, c) => `<i class="d-${c}" style="left:${num(a / 14.4)}%;width:${num((b - a) / 14.4)}%"></i>`, bars = f.spans.map(x => { const a = mins(x.a), b = mins(x.b); return b > a ? seg(a, b, x.c) : seg(a, 1440, x.c) + (b > 0 ? seg(0, b, x.c) : ''); }).join('');
    return `<div class="fig day"><div class="dtrack">${bars}</div><div class="dax">${[0, 6, 12, 18, 24].map(h => `<em style="left:${num(h / .24)}%">${h}</em>`).join('')}</div><ul>${f.spans.map(x => `<li><i class="d-${x.c}"></i><span class="dt">${x.a}${li ? ' 到 ' : ' to '}${x.b}</span><span>${L(x.n)}</span></li>`).join('')}</ul></div>`; }
  if (f.k === 'scene') return `<figure class="fig scene">${PICS.scene(f.pic, li)}<figcaption>${L(f.cap)}</figcaption></figure>`;
  return ''; }
const FIG = { html, HEAD, DAYN };
root.FIG = FIG; if (typeof module !== 'undefined') module.exports = FIG;
})(typeof globalThis !== 'undefined' ? globalThis : this);
