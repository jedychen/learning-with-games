/* Make Your Mark: the picture questions of a lesson become a proof of its sheet. Runs after every lesson and every task file, so FLOW, the marks and the saves
   treat this proof like any other: its key in the save is 'sheet/cards'. One run asks up to eight cards, never the same one twice. */
(function (root) {
'use strict';
const C = root.MYM || require('./core.js'), LZ = root.LESSONS || require('./lessons.js'), TK = root.TASKS || require('./tasks.js');
TK.CARDN = 8;
for (const id of LZ.ORDER) { const cards = LZ.T[id].cards; if (!cards.length || TK.T['c_' + id]) continue;
  TK.add('c_' + id, { plate: id + '/' + cards[0].at, cards: 1, n: ['Look and decide', '看图判断'],
    make(r, i, seed) { const c = LZ.card(C.shuffle(C.rng((seed || 1) * 7 + 5), cards)[i % cards.length], r), n = (c.pics || c.opts).length, o = C.shuffle(r, Array.from({ length: n }, (_, k) => k));
      return { t: 'pick', card: c.id, ask: c.q, fig: c.fig, opts: o.map(k => (c.pics ? { fig: c.pics[k] } : { cap: c.opts[k] })), ans: o.indexOf(c.a), why: c.why, per: c.per && o.map(k => c.per[k]), after: c.after, plate: id + '/' + c.at }; } });
  TK.proof(id, { id: 'cards', n: ['Look and decide', '看图判断'], tasks: ['c_' + id], q: Math.min(TK.CARDN, cards.length) }); }
})(typeof globalThis !== 'undefined' ? globalThis : this);
