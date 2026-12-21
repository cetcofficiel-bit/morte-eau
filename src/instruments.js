/* Les cinq instruments. Chacun a son propre geste et appelle noter(cle, valeur) quand la mesure est faite. */
window.ME = window.ME || {};
(function () {
const D = () => ME.dessin, S = () => ME.son, E = ME.dessin.E;
const virgule = n => n.toFixed(1).replace('.', ',');
const peutAnimer = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --- Thermomètre : secouer trois fois, placer, attendre, lire. --- */
function thermo(zone, p, noter) {
  let secousses = 0, vu = 42, cible = null, raf, dernier = 0, fini = false;
  const y = t => 330 - (t - 32) * 26; // 32 à 42 degrés
  const grad = Array.from({ length: 51 }, (_, i) => { const t = 32 + i / 5, l = i % 5 === 0; return `<path d="M462 ${y(t)}h${l ? 34 : 16}" stroke="${E.encre}" stroke-width="${l ? 4 : 2}"/>${l ? `<text x="506" y="${y(t) + 8}" font-size="24" font-family="Londrina Solid" fill="${E.encre}">${t}</text>` : ''}`; }).join('');
  zone.innerHTML = `<svg viewBox="0 0 640 400"><rect width="640" height="400" fill="${E.mer}"/>${D().portrait(p).replace('<svg class="portrait"', '<svg x="-10" y="14" width="330" height="388" data-humeur="mal"')}<g id="th"><rect x="396" y="30" width="162" height="360" rx="20" fill="${E.craie}" stroke="${E.encre}" stroke-width="6"/><path d="M416 336V60q14-18 28 0V336Z" fill="${E.papier}" stroke="${E.encre}" stroke-width="4"/><rect id="mercure" x="424" width="12" fill="${E.rouge}"/><circle cx="430" cy="354" r="22" fill="${E.rouge}" stroke="${E.encre}" stroke-width="4"/>${grad}</g></svg>
  <div class="gestes"><p class="consigne" aria-live="polite"></p><button class="btn" data-g="secouer">Secouer</button><button class="btn" data-g="placer" disabled>Placer sous la langue</button></div>`;
  const merc = zone.querySelector('#mercure'), con = zone.querySelector('.consigne'), [bs, bp] = zone.querySelectorAll('button'), corps = zone.querySelector('#th');
  const trace = () => { merc.setAttribute('y', y(vu)); merc.setAttribute('height', 346 - y(vu)); };
  con.textContent = 'Le mercure est resté sur le malade précédent. Secouez trois fois.'; trace();
  bs.onclick = () => { S().fx('secouer'); secousses++; vu = [42, 38.5, 35, 32][Math.min(3, secousses)]; trace(); if (peutAnimer()) corps.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-9deg)' }, { transform: 'rotate(6deg)' }, { transform: 'rotate(0)' }], { duration: 220 }); if (secousses >= 3) { bs.disabled = true; bp.disabled = false; con.textContent = 'Il est descendu. À vous de viser la bouche.'; bp.focus(); } };
  bp.onclick = () => { bp.disabled = true; cible = p.v.t; con.textContent = 'Le mercure monte…'; dernier = performance.now(); raf = requestAnimationFrame(monte); };
  function monte(q) { const dt = Math.min(0.1, (q - dernier) / 1000); dernier = q; vu += (cible - vu) * Math.min(1, dt * 2.6); trace(); if (cible - vu < 0.03) { vu = cible; trace(); if (!fini) { fini = true; con.textContent = virgule(cible) + ' degrés.'; noter('t', cible); } return; } raf = requestAnimationFrame(monte); }
  return () => cancelAnimationFrame(raf);
}

/* --- Tensiomètre : gonfler, desserrer, noter au premier battement. --- */
function tension(zone, p, noter) {
  let pr = 0, ouvert = false, raf, der = performance.now(), prochain = 0, entendu = false;
  const A = v => -210 + v / 260 * 240; // angle de l'aiguille
  const grad = Array.from({ length: 27 }, (_, i) => { const a = (A(i * 10)) * Math.PI / 180, g = i % 2 === 0, r = g ? 128 : 138; return `<path d="M${250 + Math.cos(a) * 150} ${196 + Math.sin(a) * 150}L${250 + Math.cos(a) * r} ${196 + Math.sin(a) * r}" stroke="${E.encre}" stroke-width="${g ? 5 : 3}"/>${i % 4 === 0 ? `<text x="${250 + Math.cos(a) * 106}" y="${204 + Math.sin(a) * 106}" text-anchor="middle" font-size="25" font-family="Londrina Solid" fill="${E.encre}">${i * 10}</text>` : ''}`; }).join('');
  zone.innerHTML = `<svg viewBox="0 0 640 400"><rect width="640" height="400" fill="${E.nuit}"/><path d="M330 330Q500 400 530 250" stroke="${E.encre}" stroke-width="16" fill="none"/><circle cx="250" cy="196" r="172" fill="${E.craie}" stroke="${E.encre}" stroke-width="12"/>${grad}<g id="aig" style="transform-origin:250px 196px"><path d="M236 190h146l14 6-14 6H236Z" fill="${E.rouge}"/></g><circle cx="250" cy="196" r="15" fill="${E.encre}"/><g id="poire" style="transform-origin:530px 200px"><path d="M530 90q58 20 58 100t-58 90q-58-10-58-90t58-100Z" fill="${E.rouge}" stroke="${E.encre}" stroke-width="7"/><path d="M500 140q-10 30-6 70" stroke="${E.craie}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M516 70h28v26h-28Z" fill="${E.jaune}" stroke="${E.encre}" stroke-width="5"/></g><g id="bat" opacity="0"><path d="M250 270q-40-28-32-48t32-2q24-18 32 2t-32 48Z" fill="${E.rouge}" stroke="${E.encre}" stroke-width="5"/></g></svg>
  <div class="gestes"><p class="consigne" aria-live="polite">Gonflez bien au-dessus de la tension supposée, puis desserrez.</p><button class="btn" data-g="gonfler">Gonfler</button><button class="btn" data-g="valve" disabled>Desserrer la valve</button><button class="btn fort" data-g="noter" disabled>Noter la pression</button></div>`;
  const aig = zone.querySelector('#aig'), poire = zone.querySelector('#poire'), bat = zone.querySelector('#bat'), con = zone.querySelector('.consigne'), [bg, bv, bn] = zone.querySelectorAll('button');
  bg.onclick = () => { ouvert = false; pr = Math.min(258, pr + 32); entendu = false; S().fx('poire'); if (peutAnimer()) poire.animate([{ transform: 'scale(1)' }, { transform: 'scale(.86,.94)' }, { transform: 'scale(1)' }], { duration: 220 }); bv.disabled = false; bn.disabled = true; };
  bv.onclick = () => { S().fx('valve'); ouvert = true; bv.disabled = true; bn.disabled = false; entendu = pr <= p.v.ta; con.textContent = entendu ? "Ça bat déjà : l'aiguille était trop basse. Regonflez." : "L'aiguille descend. Notez dès le premier battement."; };
  bn.onclick = () => { if (!entendu) { S().fx('refus'); con.textContent = "Aucun battement pour l'instant. Patience."; return; } const v = Math.round(pr / 2) * 2; ouvert = false; bn.disabled = true; con.textContent = 'Vous notez ' + v + '. Regonflez si vous avez un doute.'; noter('ta', v); };
  function tic(q) {
    const dt = Math.min(0.1, (q - der) / 1000); der = q;
    if (ouvert && pr > 0) pr = Math.max(0, pr - dt * 15);
    let secousse = 0;
    if (ouvert && pr <= p.v.ta && pr > p.v.ta * 0.45) {
      if (!entendu) { entendu = true; con.textContent = 'Ça bat ! Notez.'; }
      if (q > prochain) { prochain = q + 620; S().fx('battement'); bat.setAttribute('opacity', 1); setTimeout(() => bat.setAttribute('opacity', 0), 190); }
      secousse = Math.max(0, 1 - (620 - (prochain - q)) / 200) * 5;
    }
    if (ouvert && pr <= p.v.ta * 0.45 && entendu) { ouvert = false; bn.disabled = true; con.textContent = 'Trop tard, plus rien ne bat. Regonflez.'; pr = 0; }
    aig.setAttribute('transform', ''); aig.style.transform = `rotate(${A(pr + secousse)}deg)`;
    raf = requestAnimationFrame(tic);
  }
  raf = requestAnimationFrame(tic);
  return () => cancelAnimationFrame(raf);
}

/* --- Sonde commune : on promène l'outil et on reste un instant sur chaque zone. --- */
function sonde(zone, { vue, curseur, cibles, consigne, entree, sortie, suivre }) {
  let x = 320, yy = 360, act = null, depuis = 0, raf; const faits = new Set();
  zone.innerHTML = `<svg class="sonde" viewBox="0 0 640 400">${vue}<g id="cur" pointer-events="none">${curseur}</g></svg><div class="gestes"><p class="consigne" aria-live="polite">${consigne}</p>${cibles.map((c, i) => `<button class="btn" data-c="${i}">${c.nom}</button>`).join('')}</div>`;
  const svg = zone.querySelector('svg'), cur = zone.querySelector('#cur'), con = zone.querySelector('.consigne'), bts = [...zone.querySelectorAll('button')];
  const place = () => { cur.setAttribute('transform', `translate(${x} ${yy})`); if (suivre) suivre(svg, x, yy); };
  const bouge = ev => { const r = svg.getBoundingClientRect(); x = Math.max(0, Math.min(640, (ev.clientX - r.left) / r.width * 640)); yy = Math.max(0, Math.min(400, (ev.clientY - r.top) / r.height * 400)); place(); };
  svg.addEventListener('pointermove', bouge); svg.addEventListener('pointerdown', bouge);
  bts.forEach((b, i) => b.onclick = () => { x = cibles[i].x; yy = cibles[i].y; place(); });
  place();
  function tic(q) {
    const c = cibles.find(c => Math.hypot(c.x - x, c.y - yy) < c.r) || null;
    if (c !== act) { if (sortie) sortie(); act = c; depuis = q; if (c && entree) entree(c); }
    if (act && !faits.has(act) && q - depuis > 1100) { faits.add(act); bts[cibles.indexOf(act)].classList.add('fait'); con.textContent = act.fait(faits); S().fx('noter'); }
    raf = requestAnimationFrame(tic);
  }
  raf = requestAnimationFrame(tic);
  return () => { cancelAnimationFrame(raf); if (sortie) sortie(); };
}
function stetho(zone, p, noter) {
  const l = ME.LIBELLES, poumon = () => { noter('poumons', p.v.poumons); return l.poumons[p.v.poumons] + '.'; };
  return sonde(zone, {
    vue: D().vueStetho(p) + `<g id="onde" fill="none" stroke="${E.jaune}" stroke-width="6"></g>`,
    curseur: `<path d="M0 0Q40 120 160 260" stroke="${E.encre}" stroke-width="13" fill="none"/><circle r="33" fill="${E.jaune}" stroke="${E.encre}" stroke-width="7"/><circle r="17" fill="${E.craie}" stroke="${E.encre}" stroke-width="4"/>`,
    consigne: 'Posez le pavillon sur la poitrine et écoutez un instant.',
    cibles: [
      { nom: 'Poumon droit', x: 215, y: 160, r: 50, o: 'poumons', fait: poumon },
      { nom: 'Cœur', x: 370, y: 215, r: 42, o: 'coeur', fait: () => { noter('coeur', p.v.coeur); return l.coeur[p.v.coeur] + '.'; } },
      { nom: 'Poumon gauche', x: 432, y: 140, r: 46, o: 'poumons', fait: poumon }],
    entree: c => { S().ausculter(c.o, p.v[c.o]); const o = zone.querySelector('#onde'); o.innerHTML = [44, 60, 76].map((r, i) => `<circle class="onde ${c.o} ${p.v[c.o]}" style="animation-delay:${i * 0.12}s;transform-origin:${c.x}px ${c.y}px" cx="${c.x}" cy="${c.y}" r="${r}"/>`).join(''); },
    sortie: () => { S().taire(); const o = zone.querySelector('#onde'); if (o) o.innerHTML = ''; }
  });
}
function lampe(zone, p, noter) {
  const oeil = () => { noter('yeux', p.v.yeux); return ME.LIBELLES.yeux[p.v.yeux] + '.'; };
  return sonde(zone, {
    vue: `<defs><radialGradient id="halo" gradientUnits="userSpaceOnUse" cx="320" cy="360" r="125"><stop offset=".62" stop-color="${E.encre}" stop-opacity="0"/><stop offset=".72" stop-color="${E.encre}" stop-opacity=".55"/><stop offset="1" stop-color="${E.encre}" stop-opacity=".95"/></radialGradient></defs>` + D().vueVisage(p) + '<rect width="640" height="400" fill="url(#halo)"/>',
    curseur: '', consigne: 'Dirigez le faisceau : les yeux, puis le fond de la gorge.',
    suivre: (svg, x, y) => { const h = svg.querySelector('#halo'); h.setAttribute('cx', x); h.setAttribute('cy', y); },
    cibles: [
      { nom: 'Œil droit', x: 190, y: 118, r: 52, fait: oeil },
      { nom: 'Gorge', x: 320, y: 328, r: 58, fait: () => { noter('gorge', p.v.gorge); return ME.LIBELLES.gorge[p.v.gorge] + '.'; } },
      { nom: 'Œil gauche', x: 450, y: 118, r: 52, fait: oeil }]
  });
}
function loupe(zone, p, noter) {
  const vue = D().vueBras(p), fait = f => { if (p.v.peau !== 'saine') { noter('peau', p.v.peau); return ME.LIBELLES.peau[p.v.peau] + '.'; } if (f.size === 3) { noter('peau', 'saine'); return 'Peau saine, partout.'; } return "Rien ici. Regardez plus loin."; };
  return sonde(zone, {
    vue: vue + `<defs><clipPath id="lentille"><circle r="76"/></clipPath></defs>`,
    curseur: `<g clip-path="url(#lentille)"><g id="gros">${vue}</g></g><circle r="76" fill="none" stroke="${E.encre}" stroke-width="13"/><path d="M-50-28q14-28 44-32" stroke="${E.craie}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M54 58l84 90" stroke="${E.rouge}" stroke-width="26" stroke-linecap="round"/>`,
    consigne: 'Promenez la loupe du poignet au coude.',
    suivre: (svg, x, y) => svg.querySelector('#gros').setAttribute('transform', `scale(2) translate(${-x} ${-y})`),
    cibles: [{ nom: 'Coude', x: 140, y: 200, r: 44, fait }, { nom: 'Avant-bras', x: 250, y: 170, r: 44, fait }, { nom: 'Poignet', x: 350, y: 225, r: 44, fait }]
  });
}
ME.instruments = {
  thermo: { nom: 'Thermomètre', ouvrir: thermo }, tension: { nom: 'Tensiomètre', ouvrir: tension }, stetho: { nom: 'Stéthoscope', ouvrir: stetho },
  lampe: { nom: 'Lampe', ouvrir: lampe }, loupe: { nom: 'Loupe', ouvrir: loupe }
};
ME.virgule = virgule;
})();
