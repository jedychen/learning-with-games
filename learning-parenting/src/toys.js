/* Little by Little: the things you do with your hands. Seven kinds; an age supplies the data, never the code.
   Each toy is TOYS_UI[kind](box, toy, c): box is the element to fill, toy is the entry from the age, and c gives
   L(pair), t(key, ...args), lang, fast, tick(), good(), bad() and done(stars), which the toy calls once when it is solved.
   Controls inside a toy use data-x attributes only, so the page-wide click listener never mistakes them for a jump. */
(function (root) {
'use strict';
const esc = x => String(x).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const n = v => +(+v).toFixed(1), CK = '<svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 4.7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>', XX = '<svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const KID = ['#C8432B', '#5F4FB0', '#1F7A8C'];

/* ---------- the growth chart: the WHO lines for girls, and any points on top ---------- */
const GROW = {
  /* o: { k: 'w' | 'h', from, to, series: [{ pts: [[months, value]], c, n }], hi, lang, t } */
  svg(o) { const W = 640, H = 400, L = 46, R = 46, T = 16, B = 40, k = o.k, a = o.from, b = o.to, lo = Math.floor(LB.valOf(k, a, -2.6) - (k === 'w' ? .3 : 1)), hi = Math.ceil(LB.valOf(k, b, 2.5) + (k === 'w' ? .3 : 1));
    const X = m => L + (m - a) / (b - a) * (W - L - R), Y = v => H - B - (v - lo) / (hi - lo) * (H - T - B), step = (b - a) > 30 ? 6 : (b - a) > 14 ? 2 : 1, ys = k === 'w' ? ((hi - lo) > 12 ? 2 : 1) : ((hi - lo) > 40 ? 10 : 5);
    const curve = z => { let d = ''; for (let m = a; m <= b + 1e-9; m += .5) d += `${d ? 'L' : 'M'}${n(X(m))} ${n(Y(LB.valOf(k, m, z)))}`; return d; }, back = z => { let d = ''; for (let m = b; m >= a - 1e-9; m -= .5) d += `L${n(X(m))} ${n(Y(LB.valOf(k, m, z)))}`; return d; };
    let s = `<svg class="grow" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.t('chartA11y'))}"><rect x="${L}" y="${T}" width="${W - L - R}" height="${H - T - B}" rx="8" fill="#FFFFFF"/>`;
    for (let m = Math.ceil(a / step) * step; m <= b; m += step) s += `<path d="M${n(X(m))} ${T}V${H - B}" stroke="#F1E6D8" stroke-width="1"/><text x="${n(X(m))}" y="${H - B + 17}" text-anchor="middle" class="ax">${m >= 24 && m % 12 === 0 ? o.t('axY', m / 12) : m}</text>`;
    for (let v = Math.ceil(lo / ys) * ys; v <= hi; v += ys) s += `<path d="M${L} ${n(Y(v))}H${W - R}" stroke="#F1E6D8" stroke-width="1"/><text x="${L - 7}" y="${n(Y(v) + 4)}" text-anchor="end" class="ax">${v}</text>`;
    s += `<path d="${curve(LB.Z[3])}${back(LB.Z[97])}Z" fill="#DDF0E8" opacity=".55"/><path d="${curve(LB.Z[15])}${back(LB.Z[85])}Z" fill="#BFE2D3" opacity=".6"/>`;
    for (const p of LB.LINES) s += `<path d="${curve(LB.Z[p])}" fill="none" stroke="#2E8468" stroke-width="${p === 50 ? 2.4 : 1.3}" ${p === 50 ? '' : 'stroke-dasharray="5 4"'} opacity="${p === 50 ? 1 : .8}"/><text x="${W - R + 5}" y="${n(Y(LB.valOf(k, b, LB.Z[p])) + 4)}" class="pl">${p}</text>`;
    s += `<text x="${L}" y="${H - 6}" class="ax axn">${o.t(b > 24 ? 'axAge2' : 'axAge')}</text><text x="${W - R}" y="${H - 6}" text-anchor="end" class="ax axn">${o.t(k === 'w' ? 'axKg' : 'axCm')}</text>`;
    (o.series || []).forEach((sr, i) => { const pts = sr.pts.filter(p => p[0] >= a && p[0] <= b), dim = o.hi != null && o.hi !== i && o.hi >= 0; if (!pts.length) return;
      s += `<g opacity="${dim ? .28 : 1}"><path d="${pts.map((p, j) => `${j ? 'L' : 'M'}${n(X(p[0]))} ${n(Y(p[1]))}`).join('')}" fill="none" stroke="${sr.c}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>${pts.map(p => `<circle cx="${n(X(p[0]))}" cy="${n(Y(p[1]))}" r="5.5" fill="${sr.c}" stroke="#FFFFFF" stroke-width="2"/>`).join('')}${sr.n ? `<text x="${n(X(pts[0][0]) - 10)}" y="${n(Y(pts[0][1]) + 5)}" text-anchor="end" class="kn" fill="${sr.c}">${esc(sr.n)}</text>` : ''}</g>`; });
    return s + '</svg>'; },
};

const TOYS_UI = {
  /* Three girls on one chart. Two are growing well; which one should see the doctor? */
  chart(box, toy, c) { const d = toy.data, kids = d.kids; let sel = -1, tries = 0, solved = false;
    const paint = () => { box.innerHTML = `<div class="tchart">${GROW.svg({ k: d.k, from: d.from, to: d.to, series: kids.map((k, i) => ({ pts: k.pts, c: KID[i], n: 'ABC'[i] })), hi: sel, lang: c.lang, t: c.t })}</div><p class="tlegend">${c.t('chartLegend')}</p>
      <div class="tkids">${kids.map((k, i) => `<button class="tkid ${sel === i ? 'on' : ''} ${solved ? (k.see ? 'see' : 'fine') : sel === i && !k.see ? 'fine' : ''}" data-x="${i}" aria-pressed="${sel === i}" style="--k:${KID[i]}"><i>${'ABC'[i]}</i><b>${esc(c.L(k.n))}</b>${solved || (sel === i) ? `<span>${k.see ? c.t('chartSee') : c.t('chartFine')}</span>` : ''}</button>`).join('')}</div>
      <div class="tsay" aria-live="polite">${solved ? kids.map((k, i) => `<p><b style="color:${KID[i]}">${'ABC'[i]}</b> ${esc(c.L(k.why))}</p>`).join('') : sel >= 0 ? `<p><b style="color:${KID[sel]}">${'ABC'[sel]}</b> ${esc(c.L(kids[sel].why))}</p><p class="again">${c.t('chartAgain')}</p>` : `<p>${c.t('chartPick')}</p>`}</div>`; };
    paint(); box.onclick = e => { const b = e.target.closest('[data-x]'); if (!b) return; if (solved) { sel = +b.dataset.x; c.tick(); paint(); return; } sel = +b.dataset.x; if (kids[sel].see) { solved = true; paint(); c.good(); c.done(LB.stars(tries)); } else { tries++; c.bad(); paint(); } }; },

  /* Build one meal. Some foods are ready, some need changing first, some must wait. */
  plate(box, toy, c) { const d = toy.data, foods = d.foods.map((f, i) => ({ ...f, i, fixed: false, tried: false })), on = []; let slips = 0, warn = null, served = false;
    const safe = f => !f.bad || f.fixed, has = g => on.some(i => foods[i].g === g), ready = () => d.need.every(x => has(x[0]));
    const name = f => esc(c.L(f.fixed ? f.fix.n : f.n)), chip = (f, where) => `<button class="food g-${f.g} ${f.bad && f.tried && !f.fixed ? 'out' : ''} ${f.fixed ? 'fixed' : ''}" data-x="${where}:${f.i}" ${served ? 'disabled' : ''}><i></i>${name(f)}</button>`;
    const paint = () => { box.innerHTML = `<div class="tplate"><div class="dish"><div class="rim">${on.length ? on.map(i => chip(foods[i], 'off')).join('') : `<span class="empty">${c.t('plateEmpty')}</span>`}</div></div>
        <div class="needs">${d.need.map(x => `<span class="need ${has(x[0]) ? 'ok' : ''}">${has(x[0]) ? CK : ''}${esc(c.L(x[1]))}</span>`).join('')}</div></div>
      <div class="twarn" aria-live="polite">${warn != null ? (f => `<div class="warnbox"><b>${XX}${f.fix ? c.t('plateNotLikeThis', esc(c.L(f.n))) : c.t('plateNotYet', esc(c.L(f.n)))}</b><p>${esc(c.L(f.bad))}</p>${f.fix && !f.fixed ? `<button class="btn pri sm" data-x="fix:${f.i}">${esc(c.L(f.fix.how))}</button>` : ''}</div>`)(foods[warn]) : ''}</div>
      <p class="tlabel">${c.t('platePantry')}</p><div class="pantry">${foods.filter(f => !on.includes(f.i)).map(f => chip(f, 'on')).join('')}</div>
      ${served ? `<div class="tsay"><p><b>${c.t('plateAlso')}</b></p>${foods.filter(f => f.bad).map(f => `<p><b>${esc(c.L(f.n))}</b>: ${esc(c.L(f.bad))}${f.fix ? ` ${c.t('plateFixIs', esc(c.L(f.fix.how)))}` : ''}</p>`).join('')}</div>` : `<div class="row"><button class="btn pri" data-x="serve" ${ready() ? '' : 'disabled'}>${c.t('plateServe')}</button><span class="hintline">${ready() ? c.t('plateReady') : c.t('plateNeed')}</span></div>`}`; };
    paint(); box.onclick = e => { const b = e.target.closest('[data-x]'); if (!b || served) return; const [k, i] = b.dataset.x.split(':'), f = foods[+i];
      if (k === 'serve') { if (!ready()) return; served = true; warn = null; paint(); c.good(); c.done(LB.stars(slips)); return; }
      if (k === 'off') { on.splice(on.indexOf(f.i), 1); warn = null; c.tick(); }
      else if (k === 'fix') { f.fixed = true; warn = null; on.push(f.i); c.good(); }
      else if (safe(f)) { on.push(f.i); warn = null; c.tick(); }
      else { if (!f.tried) { f.tried = true; slips++; } warn = f.i; c.bad(); }
      paint(); }; },

  /* One room. Tap what could hurt her; each danger is put right as you find it. */
  room(box, toy, c) { const d = toy.data, W = d.w || 480, H = d.h || 270, found = {}, dangers = d.spots.filter(s => !s.safe); let hints = 0, last = null, pulse = -1, over = false;
    const spec = () => [d.bg || 'room', ...d.items, ...d.spots.flatMap(s => (found[d.spots.indexOf(s)] ? s.fixed : s.show) || [])];
    const paint = () => { const nf = dangers.filter(s => found[d.spots.indexOf(s)]).length; box.innerHTML = `<div class="troom"><div class="rscene">${PIC.scene(spec(), c.lang, { w: W, h: H })}${d.spots.map((s, i) => `<button class="spot ${found[i] ? 'done' : ''} ${pulse === i ? 'pulse' : ''} ${last === i ? 'sel' : ''}" data-x="${i}" aria-pressed="${last === i}" style="left:${n(s.at[0] / W * 100)}%;top:${n(s.at[1] / H * 100)}%;width:${n(s.at[2] / W * 100)}%;height:${n(s.at[3] / H * 100)}%" aria-label="${found[i] ? esc(c.L(s.n)) : c.t('roomSpot', i + 1)}">${found[i] ? `<i>${CK}</i>` : ''}</button>`).join('')}</div>
        <div class="rbar"><b>${c.t('roomFound', nf, dangers.length)}</b>${over ? '' : `<button class="btn ghost sm" data-x="hint">${c.t('roomHint')}</button>`}</div></div>
      <div class="tsay" aria-live="polite">${last != null ? (s => `<p><b>${s.safe ? CK : ''}${esc(c.L(s.n))}</b> ${s.safe ? `<em>${c.t('roomFine')}</em> ` : ''}${esc(c.L(s.why))}</p>${s.safe ? '' : `<p class="fixline">${CK}${esc(c.L(s.fix))}</p>`}`)(d.spots[last]) : `<p>${c.t('roomPick')}</p>`}</div>
      ${over ? `<ul class="rlist">${dangers.map(s => `<li><b>${esc(c.L(s.n))}</b><span>${esc(c.L(s.fix))}</span></li>`).join('')}</ul>` : ''}`; };
    paint(); box.onclick = e => { const b = e.target.closest('[data-x]'); if (!b) return; if (b.dataset.x === 'hint') { const left = d.spots.map((s, i) => i).filter(i => !d.spots[i].safe && !found[i]); if (!left.length) return; hints++; pulse = left[0]; paint(); return; }
      const i = +b.dataset.x, s = d.spots[i]; last = i; pulse = -1; if (!s.safe && !found[i]) { found[i] = 1; c.good(); if (dangers.every(x => found[d.spots.indexOf(x)]) && !over) { over = true; paint(); c.done(LB.stars(hints)); return; } } else c.tick(); paint(); }; },

  /* One day of hers. Move the times until every line agrees with the advice. */
  day(box, toy, c) { const d = toy.data, S = JSON.parse(JSON.stringify(d.start)); let over = false;
    const hm = h => { const m = Math.round(h * 60); return c.t(m % 60 ? 'hm' : 'hOnly', Math.floor(m / 60), m % 60); }, ROWS = [['bed', 'dayBed', .25, 18, 23, v => LB.clock(v)], ['wake', 'dayWake', .25, 5, 9, v => LB.clock(v)], ...S.naps.map((_, i) => [`nap${i}`, 'dayNap', .25, 0, 3, v => v ? hm(v) : c.t('dayNoNap'), i]),
      ...(d.rule.active != null ? [['active', 'dayActive', 30, 0, 300, v => c.t('mins', v)]] : []), ...(d.rule.strap != null ? [['strap', 'dayStrap', 15, 0, 180, v => c.t('mins', v)]] : []), ...(d.rule.screen != null ? [['screen', 'dayScreen', 15, 0, 180, v => c.t('mins', v)]] : [])];
    const get = k => k.startsWith('nap') ? S.naps[+k.slice(3)] : S[k], set = (k, v) => { if (k.startsWith('nap')) S.naps[+k.slice(3)] = v; else S[k] = v; };
    /* the strip runs from six in the morning to six the next morning */
    const strip = () => { const x = h => ((h - 6 + 24) % 24) / 24 * 100, seg = (a, len, cls) => { const s = x(a), w = len / 24 * 100; return s + w > 100 ? `<i class="${cls}" style="left:${n(s)}%;width:${n(100 - s)}%"></i><i class="${cls}" style="left:0;width:${n(s + w - 100)}%"></i>` : `<i class="${cls}" style="left:${n(s)}%;width:${n(w)}%"></i>`; };
      return `<div class="strip" aria-hidden="true">${seg(S.bed, LB.nightHours(S.bed, S.wake), 'night')}${S.naps.map((len, i) => len ? seg(d.napAt[i], len, 'nap') : '').join('')}${[6, 9, 12, 15, 18, 21, 0, 3].map(h => `<span style="left:${n(x(h))}%">${h}</span>`).join('')}</div><div class="skey"><span><i class="night"></i>${c.t('dayKeyNight')}</span><span><i class="nap"></i>${c.t('dayKeyNap')}</span></div>`; };
    const val = r => r.id === 'sleep' ? hm(r.val) : r.id === 'naps' ? c.t('napsN', r.val) : c.t('mins', r.val);
    const paint = () => { const rules = LB.dayRules(d.rule, S), all = rules.every(r => r.ok); box.innerHTML = `<div class="tday">${strip()}
      <div class="dctl">${ROWS.map(([k, lab, st, lo, hi, show, i]) => `<div class="dc"><span>${c.t(lab, i != null ? i + 1 : '')}</span><div class="stepper"><button data-x="${k}:-1" aria-label="${c.t('less')}" ${get(k) <= lo || over ? 'disabled' : ''}>−</button><b>${show(get(k))}</b><button data-x="${k}:1" aria-label="${c.t('more')}" ${get(k) >= hi || over ? 'disabled' : ''}>+</button></div></div>`).join('')}</div>
      <ul class="drules">${rules.map(r => `<li class="${r.ok ? 'ok' : 'off'}"><i>${r.ok ? CK : XX}</i><div><b>${c.t('rule_' + r.id)}: ${val(r)}</b><p>${esc(c.L(d.note[r.id]))}</p></div></li>`).join('')}</ul></div>`;
      if (all && !over) { over = true; paint(); c.good(); c.done(3); } };
    paint(); box.onclick = e => { const b = e.target.closest('[data-x]'); if (!b || over) return; const [k, dir] = b.dataset.x.split(':'), r = ROWS.find(x => x[0] === k); set(k, Math.max(r[3], Math.min(r[4], +(get(k) + r[2] * dir).toFixed(2)))); c.tick(); paint(); }; },

  /* Bars that show from when to when most children first do a thing. Read the bar, then say: early, inside, or past? */
  windows(box, toy, c) { const d = toy.data, A = d.from, B = d.to; let age = d.asks[0].age, qi = 0, miss = 0, picked = -1, over = false;
    const OPT = ['winEarly', 'winIn', 'winLate'], W = 640, L = 12, R = 12, rowH = 44, T = 30, H = T + d.bars.length * rowH + 28, X = m => L + (m - A) / (B - A) * (W - L - R), state = b => age < b.a ? 0 : age <= b.b ? 1 : 2, step = (B - A) > 26 ? 4 : 2;
    const svg = () => { let s = `<svg class="win" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(c.t('winA11y'))}">`; for (let m = Math.ceil(A / step) * step; m <= B; m += step) s += `<path d="M${n(X(m))} ${T - 6}V${H - 22}" stroke="#F1E6D8"/><text x="${n(X(m))}" y="${H - 6}" text-anchor="middle" class="ax">${m}</text>`;
      d.bars.forEach((b, i) => { const y = T + i * rowH, st = state(b), hot = !over && d.asks[qi].bar === i; s += `<text x="${n(Math.min(X(b.a), W - R - 200))}" y="${y + 9}" class="wl ${hot ? 'hot' : ''}">${esc(c.L(b.n))}</text><rect x="${n(X(b.a))}" y="${y + 15}" width="${n(X(b.b) - X(b.a))}" height="16" rx="8" class="wb s${st} ${hot ? 'hot' : ''}"/>${b.mid ? `<circle cx="${n(X(b.mid))}" cy="${y + 23}" r="4" fill="#FFFFFF" opacity=".9"/>` : ''}`; });
      return s + `<path d="M${n(X(age))} 6V${H - 22}" stroke="#C8432B" stroke-width="2.5"/><circle cx="${n(X(age))}" cy="8" r="6" fill="#C8432B"/></svg>`; };
    const paint = () => { const q = d.asks[qi]; box.innerHTML = `<div class="twin">${svg()}<div class="wslide"><label for="wage">${c.t('winAge')}</label><input id="wage" type="range" min="${A}" max="${B}" step="${d.step || .5}" value="${age}"><b>${c.t(d.unitKey || 'monthsN', age)}</b></div><p class="tlegend">${esc(c.L(d.key))}</p></div>
      ${over ? `<div class="tsay">${d.asks.map(x => `<p><b>${esc(c.L(x.q))}</b> ${esc(c.L(x.why))}</p>`).join('')}</div>` : `<div class="qbox"><p class="qn">${c.t('qOf', qi + 1, d.asks.length)}</p><h3>${esc(c.L(q.q))}</h3><div class="opts">${OPT.map((k, i) => `<button class="opt ${picked >= 0 ? (i === q.a ? 'right' : i === picked ? 'wrong' : '') : ''}" data-x="a:${i}" ${picked >= 0 ? 'disabled' : ''}>${c.t(k)}</button>`).join('')}</div>${picked >= 0 ? `<div class="why ${picked === q.a ? 'yes' : 'nope'}"><p>${esc(c.L(q.why))}</p><button class="btn pri sm" data-x="next">${c.t(qi + 1 < d.asks.length ? 'next' : 'finish')}</button></div>` : ''}</div>`}`;
      const r = box.querySelector('#wage'); if (r) r.oninput = () => { age = +r.value; box.querySelector('.win').outerHTML = svg(); box.querySelector('.wslide b').textContent = c.t(d.unitKey || 'monthsN', age); }; };
    paint(); box.onclick = e => { const b = e.target.closest('[data-x]'); if (!b) return; const [k, i] = b.dataset.x.split(':');
      if (k === 'a' && picked < 0) { picked = +i; if (picked === d.asks[qi].a) c.good(); else { miss++; c.bad(); } paint(); }
      else if (k === 'next') { picked = -1; if (qi + 1 < d.asks.length) { qi++; age = d.asks[qi].age; paint(); } else { over = true; paint(); c.done(LB.stars(miss)); } } }; },

  /* One card at a time: which pile does it belong on? */
  sort(box, toy, c) { const d = toy.data, cards = d.cards; let i = 0, miss = 0, picked = -1, over = false; const res = [];
    const paint = () => { const k = cards[i]; box.innerHTML = over ? `<div class="tsay sorted">${d.bins.map((b, bi) => `<div class="pile p${bi}"><h3>${esc(c.L(b.n))}</h3><ul>${cards.filter(x => x.b === bi).map(x => `<li>${esc(c.L(x.t))}</li>`).join('')}</ul></div>`).join('')}</div>`
      : `<div class="tsort"><p class="qn">${c.t('qOf', i + 1, cards.length)}</p><div class="scard ${picked < 0 ? 'drag' : ''}" id="scard"><p>${esc(c.L(k.t))}</p></div>${picked < 0 ? `<p class="hint">${c.t('sortDrag')}</p>` : ''}<div class="bins n${d.bins.length}">${d.bins.map((b, bi) => `<button class="bin p${bi} ${picked >= 0 ? (bi === k.b ? 'right' : bi === picked ? 'wrong' : '') : ''}" data-x="b:${bi}" ${picked >= 0 ? 'disabled' : ''}>${esc(c.L(b.n))}</button>`).join('')}</div>
        ${picked >= 0 ? `<div class="why ${picked === k.b ? 'yes' : 'nope'}"><p><b>${picked === k.b ? c.t('right') : c.t('sortIs', esc(c.L(d.bins[k.b].n)))}</b> ${esc(c.L(k.why))}</p><button class="btn pri sm" data-x="next">${c.t(i + 1 < cards.length ? 'next' : 'finish')}</button></div>` : ''}</div>`; };
    const pick = v => { if (picked >= 0 || over) return; picked = +v; res.push(picked === cards[i].b); if (picked === cards[i].b) c.good(); else { miss++; c.bad(); } paint(); };
    /* the card follows the finger; let go over a pile and it lands there */
    let drag = null; const binAt = (x, y) => { const el = document.elementFromPoint(x, y); return el ? el.closest('.bin') : null; }, lit = b => box.querySelectorAll('.bin').forEach(x => x.classList.toggle('over', x === b));
    box.onpointerdown = e => { const cd = e.target.closest('.scard.drag'); if (!cd) return; drag = { cd, x: e.clientX, y: e.clientY, id: e.pointerId }; try { cd.setPointerCapture(e.pointerId); } catch (err) { /* no capture */ } cd.classList.add('held'); };
    box.onpointermove = e => { if (!drag || e.pointerId !== drag.id) return; drag.cd.style.transform = `translate(${e.clientX - drag.x}px, ${e.clientY - drag.y}px) rotate(${Math.max(-6, Math.min(6, (e.clientX - drag.x) / 20))}deg)`; drag.cd.style.pointerEvents = 'none'; lit(binAt(e.clientX, e.clientY)); drag.cd.style.pointerEvents = ''; };
    box.onpointerup = box.onpointercancel = e => { if (!drag || e.pointerId !== drag.id) return; const cd = drag.cd; drag = null; cd.style.pointerEvents = 'none'; const b = e.type === 'pointerup' ? binAt(e.clientX, e.clientY) : null; cd.style.pointerEvents = ''; cd.classList.remove('held'); cd.style.transform = ''; lit(null); if (b) pick(b.dataset.x.split(':')[1]); };
    paint(); box.onclick = e => { const b = e.target.closest('[data-x]'); if (!b) return; const [k, v] = b.dataset.x.split(':');
      if (k === 'b' && picked < 0) pick(v);
      else if (k === 'next') { picked = -1; if (i + 1 < cards.length) { i++; paint(); } else { over = true; paint(); c.done(LB.stars(miss)); } } }; },

  /* She serves, you return. Keep the rally going. */
  rally(box, toy, c) { const d = toy.data, turns = d.turns; let i = 0, miss = 0, tried = {}, won = false, over = false;
    const paint = () => { const u = turns[i]; box.innerHTML = `<div class="trally"><div class="rpic">${PIC.scene(won && u.picEnd ? u.picEnd : u.pic, c.lang)}<div class="balls" aria-label="${c.t('rallyN', i + (won ? 1 : 0))}">${turns.map((_, k) => `<i class="${k < i + (won ? 1 : 0) ? 'on' : ''}"></i>`).join('')}</div></div>
      <div class="rtx"><p class="qn">${c.t('rallyTurn', i + 1, turns.length)}</p><p class="she">${esc(c.L(u.she))}</p><h3>${c.t('rallyAsk')}</h3><div class="opts">${u.opts.map((o, k) => `<button class="opt ${tried[k] ? (o.v ? 'right' : 'wrong') : ''}" data-x="o:${k}" ${won || tried[k] ? 'disabled' : ''}>${esc(c.L(o.t))}</button>${tried[k] ? `<div class="why ${o.v ? 'yes' : 'nope'}"><p>${esc(c.L(o.why))}</p></div>` : ''}`).join('')}</div>
      ${won ? `<button class="btn pri sm" data-x="next">${c.t(i + 1 < turns.length ? 'rallyNext' : 'finish')}</button>` : ''}</div></div>`; };
    paint(); box.onclick = e => { const b = e.target.closest('[data-x]'); if (!b || over) return; const [k, v] = b.dataset.x.split(':');
      if (k === 'o' && !won) { tried[v] = 1; if (turns[i].opts[+v].v) { won = true; c.good(); } else { miss++; c.bad(); } paint(); }
      else if (k === 'next') { if (i + 1 < turns.length) { i++; tried = {}; won = false; paint(); } else { over = true; box.querySelector('[data-x="next"]').remove(); c.done(LB.stars(miss)); } } }; },

  /* Read her, then make your move. The same few moves every time: what changes is what she is telling you. */
  cues(box, toy, c) { const d = toy.data, turns = d.turns; let i = 0, miss = 0, tried = {}, won = false, over = false;
    const paint = () => { const u = turns[i]; box.innerHTML = `<div class="trally tcues"><div class="rpic">${PIC.scene(u.pic, c.lang)}<div class="balls" aria-hidden="true">${turns.map((_, k) => `<i class="${k < i + (won ? 1 : 0) ? 'on' : ''}"></i>`).join('')}</div></div>
      <div class="rtx"><p class="qn">${c.t('cueTurn', i + 1, turns.length)}</p><p class="she">${esc(c.L(u.she))}</p><h3>${c.t('cueAsk')}</h3><div class="acts n${d.acts.length}">${d.acts.map((a, k) => `<button class="act ${tried[k] ? (k === u.a ? 'right' : 'wrong') : ''}" data-x="a:${k}" ${won || tried[k] ? 'disabled' : ''}>${esc(c.L(a))}</button>`).join('')}</div>
      ${won ? `<div class="why yes"><p><b>${c.t('right')}</b> ${esc(c.L(u.why))}</p><button class="btn pri sm" data-x="next">${c.t(i + 1 < turns.length ? 'cueNext' : 'finish')}</button></div>` : Object.keys(tried).length ? `<div class="why nope"><p><b>${c.t('cueNo')}</b> ${c.t('cueLook')}</p></div>` : ''}</div></div>`; };
    paint(); box.onclick = e => { const b = e.target.closest('[data-x]'); if (!b || over) return; const [k, v] = b.dataset.x.split(':');
      if (k === 'a' && !won) { tried[v] = 1; if (+v === turns[i].a) { won = true; c.good(); } else { miss++; c.bad(); } paint(); }
      else if (k === 'next') { if (i + 1 < turns.length) { i++; tried = {}; won = false; paint(); } else { over = true; box.querySelector('[data-x="next"]').remove(); c.done(LB.stars(miss)); } } }; },

  /* Dress her for where she is. Nothing tells you the answer but her own skin: feel her chest and the back of her neck. */
  dress(box, toy, c) { const d = toy.data, R = d.rounds, W = Object.fromEntries(d.wear.map(w => [w.id, w])); let i = 0, on = new Set(R[0].start), state = '', miss = 0, over = false;
    const judge = () => { const r = R[i], sum = [...on].reduce((n, id) => n + W[id].w, 0); return sum > r.hi ? 'hot' : sum < r.lo ? 'cold' : (r.no || []).some(x => on.has(x)) ? 'no' : 'ok'; };
    const paint = () => { const r = R[i], face = state === 'hot' ? 'hot' : state === 'cold' ? 'flat' : state === 'ok' ? 'yum' : state === 'no' ? 'hmm' : 'smile', worn = d.wear.filter(w => on.has(w.id));
      box.innerHTML = `<div class="trally tdress"><div class="rpic">${PIC.scene([r.bg || 'room', `baby:sit:${face}@160,164`, ...(state === 'hot' ? ['sweat@196,92'] : state === 'cold' ? ['brr@204,96'] : state === 'ok' ? ['heart@206,88'] : [])], c.lang)}<div class="balls" aria-hidden="true">${R.map((_, k) => `<i class="${k < i + (state === 'ok' ? 1 : 0) ? 'on' : ''}"></i>`).join('')}</div>
        <div class="worn"><b>${c.t('dressOn')}</b>${worn.length ? worn.map(w => `<span title="${esc(c.L(w.n))}">${PIC.icon(w.icon, 30)}</span>`).join('') : `<em>${c.t('dressNone')}</em>`}</div></div>
      <div class="rtx"><p class="qn">${c.t('dressRound', i + 1, R.length)}</p><p class="she">${esc(c.L(r.t))}</p><p class="you">${c.t('dressYou', esc(c.L(r.you)))}</p><h3>${c.t('dressWear')}</h3>
        <div class="wear">${d.wear.map(w => `<button class="wr ${on.has(w.id) ? 'on' : ''}" data-x="w:${w.id}" aria-pressed="${on.has(w.id)}" ${state === 'ok' ? 'disabled' : ''}>${PIC.icon(w.icon, 38)}<span>${esc(c.L(w.n))}</span></button>`).join('')}</div>
        ${state === 'ok' ? `<div class="why yes"><p><b>${c.t('dressOk')}</b> ${esc(c.L(r.why))}</p><button class="btn pri sm" data-x="next">${c.t(i + 1 < R.length ? 'dressNext' : 'finish')}</button></div>` : `<button class="btn pri" data-x="feel">${c.t('dressFeel')}</button>${state ? `<div class="why nope"><p>${state === 'no' ? esc(c.L(r.noWhy)) : c.t(state === 'hot' ? 'dressHot' : 'dressCold')}</p></div>` : ''}`}</div></div>`; };
    paint(); box.onclick = e => { const b = e.target.closest('[data-x]'); if (!b || over) return; const [k, v] = b.dataset.x.split(':');
      if (k === 'w' && state !== 'ok') { if (on.has(v)) on.delete(v); else on.add(v); state = ''; c.tick(); paint(); }
      else if (k === 'feel') { const was = state; state = judge(); if (state === 'ok') c.good(); else { miss++; c.bad(); } paint(); if (state === was && state !== 'ok') { const y = box.querySelector('.why'); if (y) { y.classList.remove('again'); void y.offsetWidth; y.classList.add('again'); } } }
      else if (k === 'next') { if (i + 1 < R.length) { i++; on = new Set(R[i].start); state = ''; paint(); } else { over = true; box.querySelector('[data-x="next"]').remove(); c.done(LB.stars(miss)); } } }; },
};
root.TOYS_UI = TOYS_UI; root.GROW = GROW; if (typeof module !== 'undefined') module.exports = { TOYS_UI, GROW };
})(typeof globalThis !== 'undefined' ? globalThis : this);
