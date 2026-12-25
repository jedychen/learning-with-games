/* Make Your Mark: what comes next. One rule for the whole game, with no screen in it, so node can test it.
   A sheet is a run of steps: its lesson, its proofs in order, its brand book page. A step is { k: 'lesson' | 'proof' | 'page', ch, id }.
   After a step comes the next step of the same sheet that is still to do. When the sheet has none left, the first step still to do in
   the whole game comes next, counted from sheet 01. When nothing is left anywhere, My studio comes next: { k: 'book' }.
   Nothing is ever locked by this rule: a proof that was not passed can be left behind, and it is offered again later. */
(function (root) {
'use strict';
const F = {}, LZ = () => root.LESSONS, TK = () => root.TASKS, BK = () => root.BOOK;
const pages = () => (BK() ? BK().PAGES : []);
F.steps = ch => [{ k: 'lesson', ch }].concat((TK().P[ch] || []).map(p => ({ k: 'proof', ch, id: p.id })), pages().filter(p => p.ch === ch).map(p => ({ k: 'page', ch, id: p.id })));
F.all = () => LZ().CH.filter(c => LZ().T[c.id]).flatMap(c => F.steps(c.id));
F.same = (a, b) => !!a && !!b && a.k === b.k && a.ch === b.ch && (a.id || '') === (b.id || '');
F.done = (M, s) => s.k === 'lesson' ? !!M.read[s.ch] : s.k === 'proof' ? (M.proofs[s.ch + '/' + s.id] || 0) > 0 : M.book[s.id] != null;
/* a page of the book is offered once its sheet has opened it and every page before it is signed: the book is made in order */
F.ok = (M, s) => { if (s.k !== 'page') return true; const ps = pages(), i = ps.findIndex(p => p.id === s.id); return i >= 0 && BK().open(M, ps[i]) && ps.slice(0, i).every(p => M.book[p.id] != null); };
/* a lesson that was skipped on purpose is offered last of all */
const pick = (M, list) => { const todo = list.filter(s => !F.done(M, s) && F.ok(M, s)); return todo.find(s => !(s.k === 'lesson' && M.skip[s.ch])) || todo[0] || null; };
/* the first step still to do in the whole game, leaving out the step `not` */
F.next = (M, not) => pick(M, F.all().filter(s => !F.same(s, not))) || { k: 'book' };
/* the first step still to do on one sheet, or null when the sheet is finished */
F.sheet = (M, ch) => pick(M, F.steps(ch));
/* what follows the step s */
F.after = (M, s) => { const ss = F.steps(s.ch), i = ss.findIndex(x => F.same(x, s)); return pick(M, ss.slice(i + 1)) || F.next(M, s); };
/* a step as a short word for a button, and back again */
F.key = s => [s.k, s.ch || '', s.id || ''].join(':');
F.parse = k => { const [a, ch, id] = String(k).split(':'); return a === 'book' ? { k: 'book' } : id ? { k: a, ch, id } : { k: a, ch }; };
root.FLOW = F; if (typeof module !== 'undefined') module.exports = F;
})(typeof globalThis !== 'undefined' ? globalThis : this);
