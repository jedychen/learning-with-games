/* Sound and confetti. Both are small rewards, and both can be switched off. */
(function (root) {
'use strict';
const FX = { on: () => true }; let ctx = null;
const tone = (f, t0, d, type = 'triangle', g = .06) => { const o = ctx.createOscillator(), a = ctx.createGain(), t = ctx.currentTime + t0; o.type = type; o.frequency.value = f; a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(g, t + .012); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a); a.connect(ctx.destination); o.start(t); o.stop(t + d + .03); };
const S = { ok: [[660, 0, .09], [880, .08, .16]], mid: [[587, 0, .12]], no: [[185, 0, .2, 'sawtooth', .035]], tick: [[740, 0, .035, 'square', .018]], snap: [[1320, 0, .03, 'square', .012]], star: [[523, 0, .1], [659, .09, .1], [784, .18, .1], [1047, .27, .26]], up: [[392, 0, .1], [523, .1, .1], [659, .2, .1], [784, .3, .12], [1047, .42, .34]] };
FX.play = n => { if (!FX.on() || !S[n]) return; try { const A = root.AudioContext || root.webkitAudioContext; if (!A) return; ctx = ctx || new A(); if (ctx.state === 'suspended') ctx.resume(); for (const a of S[n]) tone(...a); } catch (e) { /* no sound is fine */ } };
/* circles, squares and triangles in the three signal colours */
FX.confetti = (n = 110) => { if (root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches) return; const old = document.getElementById('fxc'); if (old) old.remove(); const cv = document.createElement('canvas'); cv.id = 'fxc'; cv.width = innerWidth; cv.height = innerHeight; document.body.append(cv); const g = cv.getContext('2d'), col = ['#D8271C', '#1F4E9C', '#F2C12E', '#141414', '#FFFFFF'], t0 = performance.now();
  const P = Array.from({ length: n }, (_, i) => ({ x: cv.width / 2 + (Math.random() - .5) * cv.width * .5, y: cv.height * .35, vx: (Math.random() - .5) * 15, vy: -6 - Math.random() * 11, s: 7 + Math.random() * 13, r: Math.random() * 6, vr: (Math.random() - .5) * .35, c: col[i % col.length], k: i % 3 }));
  const step = now => { const t = now - t0; g.clearRect(0, 0, cv.width, cv.height); for (const p of P) { p.vy += .32; p.x += p.vx; p.y += p.vy; p.vx *= .99; p.r += p.vr; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.globalAlpha = Math.max(0, 1 - t / 2600); if (p.k === 0) g.fillRect(-p.s / 2, -p.s / 2, p.s, p.s); else if (p.k === 1) { g.beginPath(); g.arc(0, 0, p.s / 2, 0, 7); g.fill(); } else { g.beginPath(); g.moveTo(-p.s / 2, p.s / 2); g.lineTo(p.s / 2, p.s / 2); g.lineTo(0, -p.s / 2); g.fill(); } g.restore(); } if (t < 2600 && cv.isConnected) requestAnimationFrame(step); else cv.remove(); };
  requestAnimationFrame(step); };
/* count a number up to its value */
FX.count = (el, to, ms = 700) => { if (!el) return; const t0 = performance.now(), step = now => { const k = Math.min(1, (now - t0) / ms); el.textContent = Math.round(to * (1 - (1 - k) ** 3)); if (k < 1 && el.isConnected) requestAnimationFrame(step); }; requestAnimationFrame(step); };
root.FX = FX;
})(globalThis);
