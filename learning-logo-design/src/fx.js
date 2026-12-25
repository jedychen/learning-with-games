/* Make Your Mark: sound and small rewards. The sounds are a print room's: a rubber stamp, a sheet of paper, a guide snapping into place.
   All of it is made in the browser; there are no audio files. */
(function (root) {
'use strict';
const FX = { on: () => true }; let ctx = null, noiseBuf = null;
const ac = () => { const A = root.AudioContext || root.webkitAudioContext; if (!A) return null; ctx = ctx || new A(); if (ctx.state === 'suspended') ctx.resume(); return ctx; };
const noise = () => { if (noiseBuf) return noiseBuf; const b = ctx.createBuffer(1, ctx.sampleRate * .4, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return (noiseBuf = b); };
/* a soft bell: a sine with one quiet overtone */
const bell = (f, t0, d, g = .07) => { for (const [m, k] of [[1, 1], [2.76, .25]]) { const o = ctx.createOscillator(), a = ctx.createGain(), t = ctx.currentTime + t0; o.type = 'sine'; o.frequency.value = f * m; a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(g * k, t + .008); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a); a.connect(ctx.destination); o.start(t); o.stop(t + d + .05); } };
/* a burst of filtered noise: paper, or the slap of a stamp */
const hiss = (t0, d, f, g = .08, type = 'lowpass') => { const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), a = ctx.createGain(), t = ctx.currentTime + t0; s.buffer = noise(); fl.type = type; fl.frequency.value = f; a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(fl); fl.connect(a); a.connect(ctx.destination); s.start(t); s.stop(t + d + .02); };
const thud = (t0, f, d, g = .22) => { const o = ctx.createOscillator(), a = ctx.createGain(), t = ctx.currentTime + t0; o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .5, t + d); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a); a.connect(ctx.destination); o.start(t); o.stop(t + d + .03); };
const S = {
  ok: () => { bell(784, 0, .28); bell(1175, .09, .42); },
  no: () => { thud(0, 150, .16, .16); },
  snap: () => { bell(1568, 0, .06, .03); },
  page: () => { hiss(0, .16, 2600, .035, 'bandpass'); },
  stamp: () => { thud(0, 120, .2, .3); hiss(0, .07, 900, .12); },
  star: () => { bell(659, 0, .2); bell(880, .1, .2); bell(1319, .2, .5); }
};
FX.play = n => { if (!FX.on() || !S[n]) return; try { if (!ac()) return; S[n](); } catch (e) { /* no sound is fine */ } };
/* a rubber stamp pressed onto the page: the reward for a proof */
FX.stamp = (host, text, tone = 'ok') => { if (!host) return; const el = document.createElement('div'); el.className = 'fx-stamp ' + tone; el.innerHTML = `<span>${text}</span>`; host.append(el); FX.play('stamp'); };
/* count a number up to its value */
FX.count = (el, to, ms = 600) => { if (!el) return; if (root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = to; return; } const t0 = performance.now(), step = now => { const k = Math.min(1, (now - t0) / ms); el.textContent = Math.round(to * (1 - (1 - k) ** 3)); if (k < 1 && el.isConnected) requestAnimationFrame(step); }; requestAnimationFrame(step); };
root.FX = FX;
})(globalThis);
