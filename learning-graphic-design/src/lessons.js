/* The lessons: one for every topic the game tests. This file holds what the lessons share: the list itself,
   which lesson (and which plate of it) explains each kind of question, and a small drawing kit for the schematics.
   No screen in here, so the tests can check that every question has a lesson and every lesson has every part.

   A lesson is a deck of plates. Each plate is one picture with a short text beside it:
     { id, k, h: [en, zh], p: [[en, zh], ...], list?: [[en, zh], ...], fig, src?: [en, zh], rule? }
   k is the part of the lesson the plate belongs to:
     idea = the principle in a sentence or two     how = how it works, with the designer's words for it
     why = why it matters                          real = a real work that uses it (src names it; the picture is a schematic)
     miss = common mistakes                        look = what to look for, right before the test
   rule = the check this plate explains; the plate then also shows the exact standard the tests use.
   fig is the picture:
     { k: 'pair', q: lang => ({ good, bad, rule }) }             two pages, one weak and one sound
     { k: 'page', doc: lang => doc, grid?, mark? }               one page
     { k: 'svg', svg: lang => ({ w, h, body }) }                 a schematic
     { k: 'toy', rule }                                          a page and one slider            (something to touch)
     { k: 'flip', states: [{ n, doc | svg | html, mark? }] }     a picture with a few states      (something to touch)
     { k: 'swiss' } { k: 'dials' } { k: 'wheel' } { k: 'simul' } { k: 'era', era }                (something to touch) */
(function (root) {
'use strict';
const G = root.GD || require('./core.js');
const LS = { T: {}, ORDER: [], PARTS: ['idea', 'how', 'why', 'real', 'miss', 'look'], LIVE: ['toy', 'flip', 'swiss', 'dials', 'wheel', 'simul', 'era'] };

LS.add = t => { LS.T[t.id] = t; LS.ORDER.push(t.id); t.test = { k: 'mix', key: 't_' + t.id, topic: t.id, items: t.items }; t.mins = Math.max(2, Math.round(t.plates.length * .45));
  const U = root.TEXT && root.TEXT.ui; if (U) { U['k_t_' + t.id] = ['Lesson test: ' + t.n[0], '课后测验：' + t.n[1]]; U['d_t_' + t.id] = t.sum; U['n_t_' + t.id] = ['Every question in this test comes from the lesson. A miss links back to the plate that explains it.', '这次测验的每一道题都出自这一课。答错的题会链接回讲解它的那一页。']; } };
LS.plate = (id, pid) => { const t = LS.T[id]; return t ? Math.max(0, t.plates.findIndex(p => p.id === pid)) : 0; };

/* ---------- which plate explains what ---------- [lesson, plate] */
LS.RULE = { hier: ['hier', 'first'], levels: ['hier', 'steps'], edges: ['align', 'edge'], margin: ['space', 'margin'], prox: ['space', 'group'], overlap: ['space', 'miss'], fonts: ['type', 'few'], track: ['letters', 'track'], measure: ['text', 'measure'], lead: ['text', 'lead'], contrast: ['contrast', 'ratio'], colors: ['colour', 'count'], grid: ['grid', 'on'] };
LS.QUIZ = { aa: ['contrast', 'ratio'], same: ['contrast', 'interact'], scheme: ['colour', 'schemes'], font: ['type', 'families'], era: ['history', null], swiss: ['swiss', 'habits'] };
LS.EYE = { align: ['align', 'edge'], centre: ['align', 'optical'], optical: ['align', 'optical'], gaps: ['space', 'gaps'], spot: ['grid', 'spot'] };
LS.DRILL = { kern: ['letters', 'kern'], hue: ['colour', 'dials'], wheel: ['colour', 'schemes'], set: ['text', 'measure'] };
LS.TUNE = ['hier', 'edges', 'margin', 'prox', 'track', 'measure', 'lead', 'contrast'];
LS.JOB = { flyer: ['hier'], card: ['align', 'space'], menu: ['space'], invite: ['type', 'letters'], article: ['text'], brand: ['colour', 'contrast'], app: ['contrast'], swiss: ['swiss', 'grid'], poster: ['hier', 'align', 'space', 'type', 'letters', 'text', 'colour', 'contrast'] };
LS.SPRINT = ['hier', 'align', 'space', 'type', 'letters', 'text', 'colour', 'contrast', 'history'];
/* one answered question -> the plate that explains it. d = { k, rule?, kind?, a?, task? }; the third value, when there is one, is what the plate should point at */
LS.ref = d => { if (!d) return null;
  if (d.k === 'ab' || d.k === 'find' || d.k === 'tune' || d.k === 'studio') return LS.RULE[d.rule] || null;
  if (d.k === 'quiz') { const q = LS.QUIZ[d.kind]; return !q ? null : d.kind === 'era' ? ['history', d.a] : d.kind === 'swiss' ? ['swiss', 'habits', d.a] : q; }
  if (d.k === 'eye') return LS.EYE[d.task] || null;
  if (d.k === 'set') return d.rule ? LS.RULE[d.rule] : LS.DRILL.set;
  return LS.DRILL[d.k] || null; };
const uniq = a => LS.ORDER.filter(id => a.includes(id));
/* one round (a job step, a practice round, today's five, the sprint) -> the lessons it draws on */
LS.of = (s, jobId) => { if (!s) return [];
  if (s.topic) return [s.topic];
  if (s.k === 'studio') return uniq(LS.JOB[jobId] || []);
  if (s.k === 'sprint') return uniq(LS.SPRINT);
  if (s.k === 'mix') return uniq(s.items.flatMap(it => LS.of(it)));
  if (s.k === 'ab') return uniq((s.pool || Object.keys(G.FLAWS)).map(f => LS.RULE[G.FLAWS[f].rule][0]));
  if (s.k === 'find') return uniq((s.pool || G.FINDABLE).map(f => LS.RULE[G.FLAWS[f].rule][0]));
  if (s.k === 'tune') return uniq((s.rule ? [s.rule] : s.rules || LS.TUNE).map(r => LS.RULE[r][0]));
  if (s.k === 'quiz') return LS.QUIZ[s.kind] ? [LS.QUIZ[s.kind][0]] : [];
  if (s.k === 'eye') return uniq((s.task ? [s.task] : s.tasks).map(k => LS.EYE[k][0]));
  return LS.DRILL[s.k] ? [LS.DRILL[s.k][0]] : []; };

/* ---------- the drawing kit ---------- schematics are drawn like the game's pages: flat shapes, paper, ink and three signal colours */
const F = LS.F = { INK: '#141414', PAPER: '#F2F0EB', RED: '#D8271C', BLUE: '#1F4E9C', YEL: '#F2C12E', GREY: '#B9B3A7', PINK: '#C2187F' };
const fam = k => (G.FONTS[k] || G.FONTS.sans).replace(/"/g, "'");
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
F.svg = (w, h, bg, body) => ({ w, h, body: (bg ? `<rect width="${w}" height="${h}" fill="${bg}"/>` : '') + body });
F.R = (x, y, w, h, f, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
F.C = (x, y, r, f, o = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o}/>`;
F.E = (x, y, rx, ry, f, o = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${o}/>`;
F.P = (d, f, o = '') => `<path d="${d}" fill="${f}" ${o}/>`;
F.S = (d, c, w = 2, o = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${o}/>`;
F.T = (x, y, size, s, f, o = {}) => `<text x="${x}" y="${y}" font-size="${size}" fill="${f}" font-family="${fam(o.f || 'sans')}" font-weight="${o.w || 400}"${o.a ? ` text-anchor="${o.a}"` : ''}${o.ls ? ` letter-spacing="${o.ls}em"` : ''}${o.len ? ` textLength="${o.len}" lengthAdjust="spacingAndGlyphs"` : ''}${o.tr ? ` transform="${o.tr}"` : ''}>${esc(s)}</text>`;
/* a note written on a schematic, in the colour the game uses for guides */
F.tag = (x, y, s, o = {}) => F.T(x, y, o.size || 11, s, o.c || F.PINK, { w: 700, ...o });
/* lines of text shown as bars: n lines, the last one shorter */
F.lines = (x, y, w, n, pitch, th, f = F.GREY, last = .6) => Array.from({ length: n }, (_, i) => F.R(x, y + i * pitch, i === n - 1 ? Math.round(w * last) : w, th, f)).join('');
/* an arc of a circle, clockwise from a0 to a1 degrees (0 = straight up) */
F.arc = (cx, cy, r, a0, a1) => { const p = a => [cx + r * Math.sin(a * Math.PI / 180), cy - r * Math.cos(a * Math.PI / 180)].map(v => Math.round(v * 10) / 10), [x0, y0] = p(a0), [x1, y1] = p(a1); return `M${x0} ${y0}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`; };
/* pages the lessons borrow from the rest of the game */
F.ab = (flaw, seed) => l => G.ab(G.rng(seed), l, [flaw]);
F.toy = (rule, v) => l => G.toy(rule, l).make(Array.isArray(v) ? v[l] : v);
F.job = (id, v) => l => root.JOBS.find(j => j.id === id).doc(l, v);
/* a grey, and a colour of a given hue, as light as another colour: equal lightness is what makes a pair unreadable */
F.greyOf = hex => { const want = G.lum(hex); let lo = 0, hi = 255; for (let k = 0; k < 12; k++) { const m = (lo + hi) / 2; G.lum(G.hex([m, m, m])) < want ? lo = m : hi = m; } return G.hex([lo, lo, lo]); };
F.asLight = (hex, hue, sat) => { const want = G.lum(hex); let lo = 0, hi = 1; for (let k = 0; k < 20; k++) { const m = (lo + hi) / 2; G.lum(G.hsl(hue, sat, m)) < want ? lo = m : hi = m; } return G.hsl(hue, sat, lo); };

root.LESSONS = LS; if (typeof module !== 'undefined') module.exports = LS;
})(globalThis);
