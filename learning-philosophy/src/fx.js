/* Soft bells and falling stars. Both are small rewards, and the sound can be switched off. */
(function (root) {
'use strict';
const FX = { on: () => true }; let ctx = null;
const tone = (f, t0, d, type = 'sine', g = .07) => { const o = ctx.createOscillator(), a = ctx.createGain(), t = ctx.currentTime + t0; o.type = type; o.frequency.value = f; a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(g, t + .012); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a); a.connect(ctx.destination); o.start(t); o.stop(t + d + .03); };
const S = { ok: [[784, 0, .14], [1175, .09, .26]], mid: [[659, 0, .2]], no: [[196, 0, .24, 'sine', .06]], tick: [[1568, 0, .05, 'sine', .025]], snap: [[1319, 0, .08, 'sine', .035]], star: [[784, 0, .16], [988, .1, .16], [1175, .2, .16], [1568, .3, .45]], up: [[523, 0, .16], [659, .11, .16], [784, .22, .16], [1047, .33, .18], [1319, .46, .6]] };
FX.play = n => { if (!FX.on() || !S[n]) return; try { const A = root.AudioContext || root.webkitAudioContext; if (!A) return; ctx = ctx || new A(); if (ctx.state === 'suspended') ctx.resume(); for (const a of S[n]) tone(...a); } catch (e) { /* no sound is fine */ } };
/* dots, squares and four-point stars in gold and starlight */
FX.confetti = (n = 110) => { if (root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches) return; const old = document.getElementById('fxc'); if (old) old.remove(); const cv = document.createElement('canvas'); cv.id = 'fxc'; cv.width = innerWidth; cv.height = innerHeight; document.body.append(cv); const g = cv.getContext('2d'), col = ['#E3BC62', '#F1E9D2', '#86AEF7', '#B9A0EE', '#FFFFFF'], t0 = performance.now();
  const P = Array.from({ length: n }, (_, i) => ({ x: cv.width / 2 + (Math.random() - .5) * cv.width * .5, y: cv.height * .35, vx: (Math.random() - .5) * 15, vy: -6 - Math.random() * 11, s: 7 + Math.random() * 13, r: Math.random() * 6, vr: (Math.random() - .5) * .35, c: col[i % col.length], k: i % 3 }));
  const step = now => { const t = now - t0; g.clearRect(0, 0, cv.width, cv.height); for (const p of P) { p.vy += .32; p.x += p.vx; p.y += p.vy; p.vx *= .99; p.r += p.vr; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.globalAlpha = Math.max(0, 1 - t / 2600); if (p.k === 0) g.fillRect(-p.s / 2, -p.s / 2, p.s, p.s); else if (p.k === 1) { g.beginPath(); g.arc(0, 0, p.s / 2, 0, 7); g.fill(); } else { g.beginPath(); const r = p.s / 2, w = r * .3; g.moveTo(0, -r); g.lineTo(w, -w); g.lineTo(r, 0); g.lineTo(w, w); g.lineTo(0, r); g.lineTo(-w, w); g.lineTo(-r, 0); g.lineTo(-w, -w); g.fill(); } g.restore(); } if (t < 2600 && cv.isConnected) requestAnimationFrame(step); else cv.remove(); };
  requestAnimationFrame(step); };
/* count a number up to its value */
FX.count = (el, to, ms = 700) => { if (!el) return; const t0 = performance.now(), step = now => { const k = Math.min(1, (now - t0) / ms); el.textContent = Math.round(to * (1 - (1 - k) ** 3)); if (k < 1 && el.isConnected) requestAnimationFrame(step); }; requestAnimationFrame(step); };
root.FX = FX;
})(globalThis);
