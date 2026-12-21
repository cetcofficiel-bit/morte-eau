/* Tous les sons sont synthétisés avec Web Audio : aucun fichier audio n'est chargé. */
window.ME = window.ME || {};
(function () {
let ctx, sortie, busFx, busAmb, bruit, musique = null, boucle = null;
let regl = { effets: 0.8, ambiance: 0.5, muet: false };
const t = () => ctx.currentTime;

function demarrer() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  try { ctx = new AC(); } catch { return; }
  sortie = ctx.createGain(); sortie.connect(ctx.destination);
  busFx = ctx.createGain(); busFx.connect(sortie);
  busAmb = ctx.createGain(); busAmb.connect(sortie);
  bruit = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
  const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  regler(regl); mer(); if (musique) { const m = musique; musique = null; jouerMusique(m); }
}
function regler(r) {
  regl = r;
  if (!ctx) return;
  sortie.gain.setTargetAtTime(r.muet ? 0 : 1, t(), 0.03);
  busFx.gain.setTargetAtTime(r.effets, t(), 0.03);
  busAmb.gain.setTargetAtTime(r.ambiance, t(), 0.03);
}
function env(g, a, tenu, r, vol, q = t()) { g.gain.setValueAtTime(0.0001, q); g.gain.linearRampToValueAtTime(vol, q + a); g.gain.setValueAtTime(vol, q + a + tenu); g.gain.exponentialRampToValueAtTime(0.0001, q + a + tenu + r); }
function note(f, { type = 'sine', a = 0.005, tenu = 0, r = 0.2, vol = 0.2, vers = null, q = t(), bus = busFx } = {}) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, q); if (vers) o.frequency.exponentialRampToValueAtTime(vers, q + a + tenu + r);
  env(g, a, tenu, r, vol, q); o.connect(g).connect(bus); o.start(q); o.stop(q + a + tenu + r + 0.05);
}
function souffle({ f = 1000, Q = 1, type = 'bandpass', a = 0.005, tenu = 0, r = 0.15, vol = 0.3, vers = null, q = t(), bus = busFx } = {}) {
  const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = bruit; s.loop = true; b.type = type; b.Q.value = Q; b.frequency.setValueAtTime(f, q);
  if (vers) b.frequency.exponentialRampToValueAtTime(vers, q + a + tenu + r);
  env(g, a, tenu, r, vol, q); s.connect(b).connect(g).connect(bus); s.start(q, Math.random() * 2); s.stop(q + a + tenu + r + 0.05);
}
const FX = {
  clic: () => note(420, { type: 'triangle', r: 0.05, vol: 0.12, vers: 260 }),
  papier: () => { souffle({ f: 3200, vers: 1800, r: 0.16, vol: 0.22 }); souffle({ f: 4500, r: 0.07, vol: 0.12, q: t() + 0.07 }); },
  page: () => souffle({ f: 900, vers: 4200, a: 0.05, r: 0.18, vol: 0.25 }),
  cloche: () => [1, 2.76, 5.4, 8.9].forEach((m, i) => note(660 * m, { r: 1.6 / (i + 1), vol: 0.2 / (i + 1) })),
  tampon: () => { note(120, { r: 0.16, vol: 0.7, vers: 45 }); souffle({ f: 500, r: 0.08, vol: 0.5 }); },
  porte: () => { note(90, { type: 'sawtooth', a: 0.05, tenu: 0.1, r: 0.2, vol: 0.05, vers: 140 }); note(70, { r: 0.15, vol: 0.5, q: t() + 0.4 }); },
  verre: () => { note(2100, { r: 0.25, vol: 0.09 }); note(3170, { r: 0.18, vol: 0.05 }); },
  verser: () => { for (let i = 0; i < 9; i++) note(380 + i * 45 + Math.random() * 80, { r: 0.05, vol: 0.07, q: t() + i * 0.06 }); },
  pilon: () => { for (let i = 0; i < 4; i++) { souffle({ f: 1400, r: 0.12, vol: 0.2, q: t() + i * 0.19 }); note(190, { r: 0.05, vol: 0.12, q: t() + i * 0.19 }); } },
  poire: () => souffle({ f: 500, vers: 1300, a: 0.03, r: 0.12, vol: 0.3 }),
  valve: () => souffle({ f: 5200, a: 0.02, tenu: 0.15, r: 0.25, vol: 0.07 }),
  secouer: () => { souffle({ f: 1800, vers: 700, r: 0.12, vol: 0.2 }); note(2600, { r: 0.05, vol: 0.05 }); },
  battement: () => { note(62, { r: 0.12, vol: 0.55, vers: 42 }); note(78, { r: 0.08, vol: 0.3, vers: 50, q: t() + 0.17 }); },
  noter: () => { for (let i = 0; i < 3; i++) souffle({ f: 2600 + i * 500, r: 0.05, vol: 0.12, q: t() + i * 0.07 }); },
  monnaie: () => { note(1760, { r: 0.12, vol: 0.09 }); note(2340, { r: 0.2, vol: 0.09, q: t() + 0.06 }); },
  refus: () => { note(150, { type: 'square', r: 0.1, vol: 0.06 }); note(120, { type: 'square', r: 0.14, vol: 0.06, q: t() + 0.11 }); },
  corne: () => { note(87, { type: 'sawtooth', a: 0.25, tenu: 1, r: 0.9, vol: 0.09 }); note(88.4, { type: 'sawtooth', a: 0.25, tenu: 1, r: 0.9, vol: 0.09 }); },
  glas: () => [0, 1.1].forEach(d => [1, 2.4, 3.8].forEach((m, i) => note(196 * m, { r: 2 / (i + 1), vol: 0.17 / (i + 1), q: t() + d }))),
  mouette: () => [0, 0.22, 0.4].forEach(d => note(1150, { type: 'triangle', a: 0.03, r: 0.14, vol: 0.06, vers: 760, q: t() + d }))
};
function mer() {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
  s.buffer = bruit; s.loop = true; f.type = 'lowpass'; f.frequency.value = 480; g.gain.value = 0.1; l.frequency.value = 0.11; lg.gain.value = 0.055;
  l.connect(lg).connect(g.gain); s.connect(f).connect(g).connect(busAmb); s.start(); l.start();
  setInterval(() => { if (ctx.state === 'running' && !regl.muet && Math.random() < 0.3) { const b = busFx; busFx = busAmb; (Math.random() < 0.6 ? FX.mouette : FX.corne)(); busFx = b; } }, 14000);
}
/* Petite valse originale pour harmonium fatigué (demi-tons depuis le ré, null = silence). */
const AIR = {
  titre: { bpm: 96, chant: [0, null, 3, 7, null, 5, 3, null, 2, 0, null, null, -2, null, 2, 5, null, 3, 2, null, -2, 0, null, null, 0, null, 3, 8, null, 7, 5, null, 3, 5, null, null, 7, null, 5, 3, null, 2, -1, null, 2, 0, null, null], basse: [0, 0, 3, 0, -2, -2, 3, 0, -4, -4, 5, 5, 3, 3, -5, 0] },
  nuit: { bpm: 66, chant: [7, null, null, 3, null, 2, 0, null, null, null, null, null, 5, null, null, 2, null, 0, -2, null, null, null, null, null], basse: [0, 0, -4, -4, -2, -2, -5, -5] }
};
function jouerMusique(nom) {
  if (musique && musique.nom === nom) return;
  arreterMusique();
  if (!ctx) { musique = nom; return; }
  const a = AIR[nom], pas = 60 / a.bpm; let i = 0, q = t() + 0.1;
  const joue = () => {
    if (ctx.state !== 'running') { q = t() + 0.1; return; }
    while (q < t() + 0.6) {
      const c = a.chant[i % a.chant.length], b = a.basse[Math.floor(i / 3) % a.basse.length];
      const h = (n, o, v, d) => { const f = 146.83 * o * Math.pow(2, n / 12); note(f, { type: 'triangle', a: 0.06, tenu: d, r: 0.25, vol: v, q, bus: busAmb }); note(f * 1.004, { type: 'square', a: 0.08, tenu: d, r: 0.2, vol: v * 0.13, q, bus: busAmb }); };
      if (c !== null) h(c, 2, 0.13, pas * 0.9);
      if (i % 3 === 0) h(b, 0.5, 0.17, pas * 0.6); else { h(b, 1, 0.05, pas * 0.25); h(b + 7, 1, 0.05, pas * 0.25); }
      q += pas; i++;
    }
  };
  musique = { nom, h: setInterval(joue, 150) }; joue();
}
function arreterMusique() { if (musique && musique.h) clearInterval(musique.h); musique = null; }

/* Sons continus du stéthoscope. */
function ausculter(organe, etat) {
  taire();
  if (!ctx) return;
  let vivant = true, h;
  if (organe === 'coeur') {
    const cycle = { regulier: 850, galop: 520, lent: 1500 }[etat];
    const bat = () => { if (!vivant) return; note(60, { r: 0.12, vol: 0.6, vers: 40 }); note(76, { r: 0.09, vol: 0.4, vers: 48, q: t() + 0.18 }); if (etat === 'galop') note(66, { r: 0.08, vol: 0.4, vers: 44, q: t() + 0.31 }); h = setTimeout(bat, cycle); };
    bat();
  } else {
    let sens = 0;
    const resp = () => {
      if (!vivant) return; sens ^= 1;
      souffle({ f: sens ? 520 : 380, a: 0.45, tenu: 0.2, r: 0.5, vol: 0.2, Q: 0.7 });
      if (etat === 'siffle') { note(sens ? 840 : 760, { a: 0.3, tenu: 0.3, r: 0.4, vol: 0.09, vers: sens ? 1050 : 610 }); note(sens ? 1270 : 1130, { a: 0.35, tenu: 0.2, r: 0.3, vol: 0.04 }); }
      if (etat === 'clapote') for (let i = 0; i < 9; i++) { const f = 180 + Math.random() * 260; note(f, { r: 0.07, vol: 0.2, vers: f * 1.9, q: t() + Math.random() * 1.1 }); }
      h = setTimeout(resp, 1350);
    };
    resp();
  }
  boucle = () => { vivant = false; clearTimeout(h); };
}
function taire() { if (boucle) boucle(); boucle = null; }

ME.son = { demarrer, regler, jouerMusique, arreterMusique, ausculter, taire, fx: n => { if (ctx && FX[n]) FX[n](); } };
})();
