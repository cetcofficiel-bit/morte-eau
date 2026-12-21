/* Écrans et interactions. L'état de la partie vit dans regles.js ; ici, seulement l'état de la consultation en cours. */
window.ME = window.ME || {};
(function () {
const R = ME.regles, D = ME.dessin, S = ME.son;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const scene = $('#scene'), voile = $('#voile'), CLES = ['t', 'ta', 'poumons', 'coeur', 'gorge', 'yeux', 'peau'];
let C = null, fermerOutil = null, retourFocus = null, occupe = false, texteTimer = 0;
const attendre = ms => new Promise(r => setTimeout(r, matchMedia('(prefers-reduced-motion: reduce)').matches ? Math.min(ms, 120) : ms));
const signe = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);
const ecus = n => (n < 0 ? '−' : '') + Math.abs(n) + ' écu' + (Math.abs(n) > 1 ? 's' : '');

function ajuster() {
  const e = Math.min(innerWidth / 1280, innerHeight / 720), t = $('#jeu');
  t.style.transform = `translate(${(innerWidth - 1280 * e) / 2}px,${(innerHeight - 720 * e) / 2}px) scale(${e})`;
}
addEventListener('resize', ajuster);

async function ecran(classe, html) {
  fermerPanneau();
  scene.classList.add('fondu'); await attendre(260);
  scene.className = 'fondu ' + classe; scene.innerHTML = html; scene.scrollTop = 0;
  void scene.offsetWidth; scene.classList.remove('fondu');
  const b = $('[data-focus]', scene); if (b) b.focus({ preventScroll: true });
}

/* ---------- Panneaux ---------- */
function panneau(titre, html, { classe = '', fermer = true, surFermer = null } = {}) {
  fermerPanneau(); retourFocus = document.activeElement;
  voile.innerHTML = `<section class="panneau ${classe}" role="dialog" aria-modal="true" aria-label="${titre}"><header><h2>${titre}</h2>${fermer ? '<button class="btn" data-a="fermer">Fermer</button>' : ''}</header><div class="corps">${html}</div></section>`;
  voile.hidden = false; voile.dataset.fermable = fermer ? 1 : '';
  voile._surFermer = surFermer;
  const f = $('button', voile); if (f) f.focus({ preventScroll: true });
}
function fermerPanneau() {
  if (fermerOutil) { fermerOutil(); fermerOutil = null; }
  if (voile.hidden) return;
  voile.hidden = true; voile.innerHTML = '';
  const s = voile._surFermer; voile._surFermer = null;
  if (retourFocus && retourFocus.isConnected) retourFocus.focus({ preventScroll: true });
  if (s) s();
}
function message(t, ms = 3200) { const m = $('#message'); m.textContent = t; m.classList.add('vu'); clearTimeout(message.h); message.h = setTimeout(() => m.classList.remove('vu'), ms); }

/* ---------- Titre ---------- */
function titre() {
  S.jouerMusique('titre');
  const a = R.apercu(), n = R.fins().length;
  ecran('titre', `${D.paysage({ lumieres: 1, bateau: 'arrive' })}<div class="bloc-titre"><h1>Morte-Eau</h1><p>Sept jours au dispensaire d'une île qui va bien, merci.</p>
  <nav>${a ? `<button class="btn fort" data-a="continuer" data-focus>Continuer, ${a.jour <= 7 ? ME.JOURS[a.jour].toLowerCase() : 'dernier soir'}</button>` : ''}<button class="btn ${a ? '' : 'fort'}" data-a="nouvelle" ${a ? '' : 'data-focus'}>Nouvelle partie</button><button class="btn" data-a="fins">Fins découvertes : ${n} sur 8</button><button class="btn" data-a="reglages">Réglages</button></nav></div>
  <p class="mention">Jeu original. Maladies et remèdes imaginaires.</p>`);
}
function nouvelle() {
  if (R.existe()) panneau('Nouvelle partie', `<p>Votre partie en cours sera effacée. Les fins découvertes restent.</p><div class="ligne"><button class="btn fort" data-a="nouvelle-oui">Effacer et recommencer</button><button class="btn" data-a="fermer">Garder ma partie</button></div>`, { classe: 'petit', fermer: false });
  else prologue();
}
function prologue() { fermerPanneau(); R.nouvelle(); ecran('prologue', `${D.paysage({ bateau: 'arrive', tempete: 1, lumieres: 1 })}<div class="feuille">${ME.PROLOGUE.map(p => `<p>${p}</p>`).join('')}<button class="btn fort" data-a="reprendre" data-focus>Débarquer</button></div>`); S.fx('corne'); }
function fins() {
  const f = R.fins();
  panneau('Fins découvertes', `<div class="grille-fins">${Object.entries(ME.FINS).map(([k, v]) => f.includes(k) ? `<figure>${D.paysage(D.FOND_FIN[k])}<figcaption><b>${v.titre}</b></figcaption></figure>` : `<figure class="cachee"><div></div><figcaption>${v.indice}</figcaption></figure>`).join('')}</div>`, { classe: 'large' });
}
function reglages() {
  const r = R.reglages(), jeu = R.etat && !scene.classList.contains('titre');
  panneau(jeu ? 'Pause' : 'Réglages', `<label class="reglage">Bruitages<input id="r-effets" type="range" min="0" max="1" step=".05" value="${r.effets}"></label><label class="reglage">Mer et musique<input id="r-ambiance" type="range" min="0" max="1" step=".05" value="${r.ambiance}"></label><label class="reglage">Couper tout le son<input id="r-muet" type="checkbox" ${r.muet ? 'checked' : ''}></label>
  <p>La partie s'enregistre après chaque visiteur. Une consultation interrompue reprend au début.</p><div class="ligne"><button class="btn" data-a="plein">Plein écran</button>${jeu ? '<button class="btn" data-a="titre">Retour au titre</button>' : ''}</div>`, { classe: 'petit' });
  const maj = () => { const v = { effets: +$('#r-effets').value, ambiance: +$('#r-ambiance').value, muet: $('#r-muet').checked }; R.reglages(v); S.regler(v); };
  $$('input', voile).forEach(i => { i.oninput = maj; i.onchange = () => { maj(); S.fx('verre'); }; });
}

/* ---------- Reprise selon la phase ---------- */
function reprendre() {
  const e = R.etat; if (!e) return titre();
  ({ matin, consultation, soir, decision, fin: () => fin(e.fin) }[e.phase] || titre)();
}
function matin() {
  const e = R.etat, pages = Object.values(ME.MALADIES).filter(m => m.jour === e.jour), cout = e.nouvelles.reduce((s, n) => s + n.confiance, 0);
  S.arreterMusique(); S.fx(e.nouvelles.some(n => n.issue === 'mort') ? 'glas' : 'corne');
  ecran('matin', `${D.paysage({ nuit: false, soleil: 1, lumieres: 0, usine: e.jour > 4, tombes: e.morts.length > 2 })}
  <article class="feuille courrier"><h2>${ME.JOURS[e.jour]}, jour ${e.jour}</h2><h3>Télégramme de la Compagnie</h3><p>${ME.COURRIER[e.jour]}</p>${pages.length ? `<h3>Nouvelles pages d'almanach</h3><p>${pages.map(p => p.nom).join(', ')}. Deux doses de chaque remède sont jointes.</p>` : ''}</article>
  <article class="feuille gazette">${e.nouvelles.length ? `<h2>Nouvelles de l'île</h2><ul>${e.nouvelles.map(n => `<li class="${n.issue}">${n.texte}</li>`).join('')}</ul><p class="bilan">Estime de l'île : ${signe(cout)}</p>` : `<h2>Votre poste</h2><p>Un tabouret, cinq instruments, une armoire. La cloche est à gauche, la mer aussi.</p><p>Pour chaque visiteur : questionnez, mesurez, cherchez dans l'almanach, préparez, tamponnez.</p><p>Personne n'attend de miracle. On attend surtout que vous ne fassiez pas comme les autres.</p>`}
  <button class="btn fort" data-a="ouvrir" data-focus>Ouvrir le dispensaire</button></article>`);
}

/* ---------- Consultation ---------- */
const OUTILS = ['thermo', 'tension', 'stetho', 'lampe', 'loupe'];
function consultation() {
  const e = R.etat;
  if (e.idx >= R.patients().length || R.ferme()) { finJournee(); return; }
  C = null; S.jouerMusique('nuit'); S.arreterMusique();
  ecran('consultation', `${D.salle()}<div id="visiteur"></div>${D.comptoir()}
  <div id="poutre"><span id="p-jour"></span><span id="p-argent"></span><span id="p-ile"></span><span id="p-cie"></span><span id="p-file"></span><span id="p-canot"></span><button class="btn mince" data-a="reglages">Pause</button></div>
  <div id="outils">${OUTILS.map(o => `<button data-outil="${o}" aria-label="${ME.instruments[o].nom}" title="${ME.instruments[o].nom}">${D.OBJETS[o]}<span>${{ thermo: 'Thermo', tension: 'Tension', stetho: 'Stétho', lampe: 'Lampe', loupe: 'Loupe' }[o]}</span></button>`).join('')}</div>
  <div id="bureau"><button data-a="cloche">${D.OBJETS.cloche}<span>Cloche</span></button><button data-a="livret">${D.OBJETS.livret}<span>Livret</span></button><button data-a="almanach">${D.OBJETS.almanach}<span>Almanach</span></button></div>
  <div id="parole" aria-live="polite" hidden><p></p></div>
  <div id="questions"><button class="btn" data-q="0">Vos symptômes ?</button><button class="btn" data-q="1">Depuis quand ?</button><button class="btn" data-q="2">Votre métier ?</button></div>
  <div id="tampons"><button data-v="SOIGNER">Soigner</button><button data-v="EVACUER">Évacuer</button><button data-v="RENVOYER">Renvoyer</button></div>
  <button id="armoire" data-a="armoire" aria-label="Armoire à remèdes : préparer un flacon"></button>
  <aside id="carnet"></aside><div id="conseil"></div><div id="fiche" hidden></div>`).then(rafraichir);
}
function rafraichir() {
  if (!$('#poutre')) return;
  const e = R.etat, n = R.patients().length - e.idx, p = C && C.p;
  $('#p-jour').textContent = `${ME.JOURS[e.jour]}, jour ${e.jour} sur 7`; $('#p-argent').textContent = ecus(e.argent);
  $('#p-ile').textContent = `Estime de l'île ${e.confiance}`; $('#p-cie').textContent = `Compagnie ${e.compagnie}`;
  $('#p-file').textContent = `Dans la file : ${Math.max(0, n - (C ? 1 : 0))}`; $('#p-canot').textContent = e.jour < 2 ? 'Canot : demain' : e.place ? 'Canot : 1 place' : 'Canot : complet';
  $('#mer').style.transform = `translateY(${322 - R.maree() * 214}px)`;
  $('#armoire').innerHTML = D.armoire(e.stock) + '<span>Armoire à remèdes</span>';
  $$('#outils button').forEach(b => { b.disabled = !C; b.classList.toggle('sert', !!C && ({ thermo: ['t'], tension: ['ta'], stetho: ['poumons', 'coeur'], lampe: ['gorge', 'yeux'], loupe: ['peau'] })[b.dataset.outil].every(k => k in C.obs)); });
  $$('#questions button').forEach(b => { b.disabled = !C; b.classList.toggle('fait', !!C && C.dit.has(+b.dataset.q)); });
  $('#questions').hidden = !C; $('[data-a=cloche]').disabled = !!C; $('[data-a=livret]').disabled = !C;
  $('#armoire').disabled = !C;
  $$('#tampons button').forEach(b => { b.disabled = !C || (b.dataset.v === 'EVACUER' && (e.jour < 2 || !e.place)); });
  const L = ME.LIBELLES, o = p ? C.obs : {};
  $('#carnet').innerHTML = p ? `<h2>${p.nom}</h2><p>${p.age} ans, ${p.metier}, ${p.hameau}</p><dl>
    <dt>Température</dt><dd>${'t' in o ? ME.virgule(o.t) + '°' : '…'}</dd><dt>Tension</dt><dd>${'ta' in o ? o.ta : '…'}</dd></dl><ul>${CLES.slice(2).map(k => `<li class="${o[k] ? '' : 'vide'}">${o[k] ? L[k][o[k]] : { poumons: 'Poumons ?', coeur: 'Cœur ?', gorge: 'Gorge ?', yeux: 'Yeux ?', peau: 'Peau ?' }[k]}</li>`).join('')}</ul>
    ${C.intolVue && p.intol ? `<p class="alerte">Ne supporte pas : ${ME.ACTIFS[p.intol].nom.toLowerCase()}</p>` : ''}${C.signale ? '<p class="alerte">Livret irrégulier</p>' : ''}
    <p class="retenu"><b>Diagnostic</b> ${C.diag ? ME.MALADIES[C.diag].nom : 'à choisir'}</p><p class="retenu"><b>Flacon</b> ${C.flacon ? ME.ACTIFS[C.flacon.actif].nom + ', ' + ME.BASES[C.flacon.base].nom.toLowerCase() : 'vide'}</p>` : `<h2>Carnet</h2><p>${n} visiteur${n > 1 ? 's' : ''} à recevoir avant la marée haute.</p>`;
  conseil();
}
function conseil() {
  const c = $('#conseil'); let t = '';
  if (C && R.ferme()) t = 'La marée est à la vitre. Plus le temps d’examiner : décidez.';
  else if (R.etat.jour === 1 && !occupe) {
    if (!C) t = 'Sonnez la cloche pour faire entrer un visiteur.';
    else if (!C.dit.size) t = 'Commencez par une question.';
    else if (Object.keys(C.obs).length < 3) t = 'Choisissez des instruments sous la fenêtre.';
    else if (!C.diag) t = "Comparez vos notes à l'almanach. Rien ne colle ? Renvoyez.";
    else if (!C.flacon) t = "Préparez le flacon dans l'armoire à remèdes.";
    else t = 'Tamponnez la fiche.';
  }
  c.textContent = t; c.hidden = !t;
}
function dire(t, humeur = 'neutre') {
  const b = $('#parole'), p = $('p', b), v = $('#visiteur'); b.hidden = false; clearInterval(texteTimer);
  v.dataset.humeur = 'parle'; let i = 0;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) i = t.length;
  p.textContent = t.slice(0, i);
  texteTimer = setInterval(() => { i += 2; p.textContent = t.slice(0, i); v.dataset.humeur = i % 12 < 6 ? 'parle' : humeur; if (i >= t.length) { clearInterval(texteTimer); v.dataset.humeur = humeur; } }, 28);
}
const humeurDe = p => p.mal ? 'mal' : 'neutre';
async function sonner() {
  if (C || occupe) return; const p = R.patient(); if (!p) return;
  occupe = true; S.fx('cloche'); R.depenser('appel');
  $('#visiteur').innerHTML = D.portrait(p); $('#visiteur').className = 'entre'; S.fx('porte');
  await attendre(850);
  C = { p, obs: {}, dit: new Set(), vus: new Set(), diag: null, flacon: null, signale: false, livretVu: false, intolVue: false };
  occupe = false;
  let intro = p.intro; if (p.introSi) for (const [id, m] of Object.entries(p.introSi)) if (m[R.etat.verdicts[id]]) intro = m[R.etat.verdicts[id]];
  dire(intro, humeurDe(p)); if (p.look.mouette) S.fx('mouette'); rafraichir();
}
function peutAgir() { if (!C || occupe) return false; if (R.ferme()) { S.fx('refus'); message('La marée est haute : plus le temps d’examiner.'); return false; } return true; }
function questionner(i) {
  if (!C || occupe) return;
  if (!C.dit.has(i)) { if (!peutAgir()) return; R.depenser('question'); C.dit.add(i); }
  S.fx('clic'); dire(C.p.q[i], humeurDe(C.p)); rafraichir();
}
function examiner(o) {
  if (!C.vus.has(o)) { if (!peutAgir()) return; R.depenser('examen', o); C.vus.add(o); } else if (!C || occupe) return;
  S.fx('clic'); rafraichir();
  panneau(ME.instruments[o].nom, '<div class="examen"></div>', { classe: 'outil', surFermer: rafraichir });
  const c = C; fermerOutil = ME.instruments[o].ouvrir($('.examen', voile), C.p, (k, v) => { c.obs[k] = v; S.fx('noter'); rafraichir(); });
}
function livret() {
  if (!C) return; const p = C.p, e = R.etat, reg = e.jour >= 2;
  if (!C.livretVu) { if (reg && peutAgir()) R.depenser('registre'); C.livretVu = true; }
  C.intolVue = true; S.fx('papier'); rafraichir();
  const f = p.fraude, val = { nom: p.nom, age: p.age + ' ans', hameau: p.hameau, mat: p.mat }, r = { ...val };
  if (f) { if (f.registre === null) { r.nom = r.age = r.hameau = r.mat = 'aucune trace'; } else r[f.champ] = f.champ === 'age' ? f.registre + ' ans' : f.registre; }
  const lib = { nom: 'Nom', age: 'Âge', hameau: 'Hameau', mat: 'Matricule' };
  const lignes = (o, b) => Object.keys(lib).map(k => b ? `<button class="champ" data-champ="${k}"><small>${lib[k]}</small>${o[k]}</button>` : `<div class="champ"><small>${lib[k]}</small>${o[k]}</div>`).join('');
  panneau(reg ? "Livret et registre de l'île" : "Livret d'îlien", `<div class="papiers"><div class="livret"><h3>Livret d'îlien</h3><div class="photo">${D.portrait(p)}</div>${lignes(val, reg)}<p class="intol">${p.intol ? 'Ne supporte pas : ' + ME.ACTIFS[p.intol].nom.toLowerCase() : 'Aucune intolérance connue'}</p></div>${reg ? `<div class="registre"><h3>Registre, page ${p.mat[0]}</h3>${lignes(r, false)}<p>${C.signale ? 'Irrégularité relevée.' : 'Une différence ? Touchez la ligne du livret pour la signaler.'}</p></div>` : ''}</div>`, { classe: 'large', surFermer: () => { if (C && C.aveu) { dire(C.aveu, 'fache'); C.aveu = null; } } });
}
function signaler(k) {
  const f = C.p.fraude;
  if (C.signale) return;
  if (f && (f.registre === null || f.champ === k)) { C.signale = true; C.aveu = f.aveu; S.fx('tampon'); fermerPanneau(); rafraichir(); }
  else { S.fx('refus'); message('Livret et registre disent la même chose sur cette ligne.'); }
}
function almanach(id) {
  const liste = R.maladiesConnues(), page = id || (C && C.diag) || liste[0][0], m = ME.MALADIES[page];
  S.fx('page');
  panneau("Almanach du médecin d'île", `<div class="livre"><div class="page index"><h3>Maladies</h3>${liste.map(([k, v]) => `<button class="${k === page ? 'ici' : ''}" data-page="${k}">${v.nom}</button>`).join('')}<h3>Cas graves : évacuer</h3><p>Température sous 34° ou dès 41°. Tension jusqu'à 70 ou dès 210.</p></div>
  <div class="page"><h3>${m.nom}</h3><div class="embleme">${D.embleme(page)}</div><ul>${m.signes.map(s => `<li>${s}</li>`).join('')}</ul><p class="annot">${m.note}</p><p><b>Remède :</b> ${ME.ACTIFS[m.actif].nom.toLowerCase()}, dans la base qui convient.</p>${C ? `<button class="btn ${C.diag === page ? '' : 'fort'}" data-diag="${page}">${C.diag === page ? 'Diagnostic retenu. Annuler' : 'Retenir ce diagnostic'}</button>` : ''}</div></div>`, { classe: 'large', surFermer: rafraichir });
}
let prep = null;
function armoire() {
  if (!C) return; prep = { actif: null, base: null, broye: false }; S.fx('verre'); dessinerArmoire();
}
function dessinerArmoire() {
  const e = R.etat, a = prep.actif && ME.ACTIFS[prep.actif], b = prep.base && ME.BASES[prep.base];
  const etape = !prep.actif ? 'Choisissez un ingrédient.' : !prep.broye ? 'Broyez-le au mortier.' : !prep.base ? 'Versez une base.' : 'Bouchez le flacon.';
  panneau('Armoire à remèdes', `<div class="labo"><div class="bocaux">${Object.entries(ME.ACTIFS).filter(([k]) => e.stock[k] !== undefined).map(([k, v]) => `<button data-actif="${k}" class="${prep.actif === k ? 'ici' : ''}" ${!e.stock[k] || prep.broye ? 'disabled' : ''}><i style="background:${v.teinte}"></i>${v.nom}<small>${e.stock[k]} dose${e.stock[k] > 1 ? 's' : ''}</small></button>`).join('')}</div>
  <div class="paillasse"><p class="consigne">${etape}</p><div class="verrerie"><svg viewBox="0 0 200 150" aria-hidden="true"><path id="pilon" d="M116 6l22 8-34 92-22-8Z" fill="${D.E.craie}" stroke="${D.E.encre}" stroke-width="5"/>${a ? `<ellipse cx="96" cy="78" rx="54" ry="${prep.broye ? 11 : 17}" fill="${a.teinte}" stroke="${D.E.encre}" stroke-width="4"/>` : ''}<path d="M26 76h140q-4 56-44 62v8H70v-8Q30 132 26 76Z" fill="${D.E.papier}" stroke="${D.E.encre}" stroke-width="6"/></svg>${D.OBJETS.flacon(prep.broye && b ? a.teinte : '', b ? b.teinte : '')}</div>
  <button class="btn" data-a="broyer" ${prep.actif && !prep.broye ? '' : 'disabled'}>Broyer</button><div class="ligne bases">${Object.entries(ME.BASES).map(([k, v]) => `<button class="btn ${prep.base === k ? 'ici' : ''}" data-base="${k}" ${prep.broye ? '' : 'disabled'}>${v.nom}</button>`).join('')}</div><button class="btn fort" data-a="boucher" ${prep.base ? '' : 'disabled'}>Boucher le flacon</button></div>
  <div class="regle"><h3>Quelle base ?</h3><ol>${ME.REGLES_BASE.map(([q, k]) => `<li>${q} : <b>${ME.BASES[k].nom.toLowerCase()}</b></li>`).join('')}</ol><p>${e.jour >= 3 ? "Intolérance au livret : lichen amer à la place de l'ingrédient prévu." : 'Appliquez la première ligne qui convient.'}</p>${C.diag ? `<p>Diagnostic retenu : ${ME.MALADIES[C.diag].nom.toLowerCase()}, soit ${ME.ACTIFS[ME.MALADIES[C.diag].actif].nom.toLowerCase()}.</p>` : ''}</div></div>`, { classe: 'large', surFermer: rafraichir });
}
async function broyer() { S.fx('pilon'); const p = $('#pilon'); if (p.animate) p.animate([0, 14, -10, 14, -10, 0].map(x => ({ transform: `translate(${x}px,${Math.abs(x)}px)` })), { duration: 760 }); $('[data-a=broyer]').disabled = true; await attendre(780); if (!prep || voile.hidden) return; prep.broye = true; dessinerArmoire(); }
function boucher() {
  R.etat.stock[prep.actif]--; if (!R.ferme()) R.depenser('preparation');
  C.flacon = { actif: prep.actif, base: prep.base }; S.fx('verre'); fermerPanneau(); message('Flacon prêt.');
}
async function tamponner(v) {
  if (!C || occupe) return;
  if (v === 'SOIGNER' && (!C.flacon || !C.diag)) { S.fx('refus'); message(!C.diag ? "Retenez d'abord un diagnostic dans l'almanach." : "Préparez d'abord un flacon."); return; }
  occupe = true; clearInterval(texteTimer); $('#message').classList.remove('vu');
  const p = C.p, f = $('#fiche'), mot = { SOIGNER: 'Soigné', EVACUER: 'Évacué', RENVOYER: 'Renvoyé' }[v];
  f.innerHTML = `<small>Fiche de visite</small><b>${p.nom}</b><strong class="${v}">${mot}</strong>`; f.hidden = false;
  await attendre(380); S.fx('tampon'); await attendre(300);
  dire(p.r[{ SOIGNER: 's', EVACUER: 'e', RENVOYER: 'x' }[v]], v === 'RENVOYER' ? (p.mal ? 'fache' : 'neutre') : 'content');
  const res = R.juger(v, { diagnostic: C.diag, flacon: C.flacon, signale: C.signale });
  if (res.argent) S.fx('monnaie');
  C = null; rafraichir();
  const suite = document.createElement('button'); suite.className = 'btn fort'; suite.dataset.a = 'suivant'; suite.textContent = 'Au suivant';
  if (R.etat.idx >= R.patients().length || R.ferme()) suite.textContent = 'Fermer le dispensaire';
  f.append(Object.assign(document.createElement('p'), { textContent: [res.argent ? 'Caisse ' + signe(res.argent) : '', res.compagnie ? 'Compagnie ' + signe(res.compagnie) : ''].filter(Boolean).join('. ') || 'Aucun effet immédiat' }), suite);
  suite.focus({ preventScroll: true }); $('[data-a=cloche]').disabled = true;
}
async function suivant() {
  if (!occupe) return; const f = $('#fiche'); f.hidden = true; $('#parole').hidden = true; clearInterval(texteTimer);
  $('#visiteur').className = 'sort'; S.fx('porte'); await attendre(620); $('#visiteur').innerHTML = ''; occupe = false;
  if (R.etat.idx >= R.patients().length || R.ferme()) finJournee(); else { rafraichir(); $('[data-a=cloche]').focus({ preventScroll: true }); }
}
function finJournee() { C = null; if (R.etat.phase === 'consultation') R.fermer(); soir(); }

/* ---------- Soir ---------- */
function soir() {
  const e = R.etat, n = e.nuit; S.jouerMusique('nuit');
  if (!n.evenement && ME.EVENEMENTS[e.jour]) {
    const v = ME.EVENEMENTS[e.jour];
    return ecran('evenement', `<div class="vignette">${D.vignette(v.image)}</div><div class="recit"><h2>${v.titre}</h2><p>${v.texte}</p><div class="choix">${v.choix.map((c, i) => `<button data-choix="${i}" ${i ? '' : 'data-focus'} ${(c.eff.argent || 0) < 0 && e.argent + c.eff.argent < -20 ? 'disabled' : ''}><b>${c.t}</b><small>${c.d}</small></button>`).join('')}</div></div>`);
  }
  comptes();
}
function choisir(i) { const s = R.evenement(i); if (!s) return; S.fx('papier'); $('.recit').innerHTML = `<h2>${ME.EVENEMENTS[R.etat.jour].titre}</h2><p>${s}</p><button class="btn fort" data-a="comptes">Faire les comptes</button>`; $('.recit button').focus({ preventScroll: true }); }
function comptes() {
  const e = R.etat, der = e.jour === 7;
  ecran('comptes', `<div class="feuille cahier"><h2>Comptes de ${ME.JOURS[e.jour].toLowerCase()}</h2><table>${e.recettes.map(r => `<tr><td>${r.nom}${r.remarque ? `<small>${r.remarque}</small>` : ''}</td><td>${signe(r.argent) || 0}</td></tr>`).join('')}</table>
  <h3>Dépenses de la nuit</h3><div class="dep"><span>Pension Karreg</span><span>−12</span></div><label class="dep"><span><input type="checkbox" id="c-charbon" checked> Charbon<small>Sans lui : 10 minutes de moins demain</small></span><span>−8</span></label><label class="dep"><span><input type="checkbox" id="c-repas" checked> Repas chaud<small>Sans lui : 7 minutes de moins demain</small></span><span>−6</span></label>
  <p class="total"></p><button class="btn fort" data-a="dormir" data-focus>${der ? 'Descendre au quai' : 'Dormir'}</button></div>
  <div class="boutique"><h2>Le bateau-épicerie</h2>${der ? '<p>Il est déjà reparti. Lui aussi avait hâte.</p>' : `<div class="rayon">${Object.entries(ME.ACTIFS).filter(([k]) => e.stock[k] !== undefined || (k === 'lichen' && e.jour >= 2)).map(([k, v]) => `<button data-achat="${k}"><i style="background:${v.teinte}"></i>${v.nom}<small></small></button>`).join('')}</div><div class="rayon grand">${Object.entries(ME.AMELIORATIONS).map(([k, v]) => `<button data-amelio="${k}"><b>${v.nom}</b><span>${v.effet}</span><small></small></button>`).join('')}</div>`}
  <h3>Preuves réunies</h3><p>${e.indices.length ? e.indices.map(i => ME.INDICES[i]).join(', ') + '.' : 'Aucune. Il y a pourtant de quoi se poser des questions.'}</p></div>`).then(majComptes);
}
function majComptes() {
  const e = R.etat, c = $('#c-charbon'), r = $('#c-repas'); if (!c) return;
  const reste = e.argent - 12 - (c.checked ? 8 : 0) - (r.checked ? 6 : 0);
  $('.total').innerHTML = `En caisse : ${ecus(e.argent)}. Demain matin : <b>${ecus(reste)}</b>${reste < 0 ? `<small>${reste < -20 ? 'À moins de −20 écus, le dispensaire est saisi.' : 'La Compagnie tolère 20 écus de dette, pas un de plus.'}</small>` : ''}`;
  $$('[data-achat]').forEach(b => { const k = b.dataset.achat; $('small', b).textContent = `${ME.ACTIFS[k].prix} écus. Reste ${e.stock[k] || 0}`; b.disabled = e.argent < ME.ACTIFS[k].prix; });
  $$('[data-amelio]').forEach(b => { const k = b.dataset.amelio, a = e.ameliorations.includes(k); $('small', b).textContent = a ? 'Installé' : ME.AMELIORATIONS[k].prix + ' écus'; b.disabled = a || e.argent < ME.AMELIORATIONS[k].prix; });
}
function dormir() { S.fx('page'); const f = R.dormir({ charbon: $('#c-charbon').checked, repas: $('#c-repas').checked }); f ? fin(f) : reprendre(); }

/* ---------- Dernier soir et fins ---------- */
function decision() {
  const e = R.etat; S.jouerMusique('nuit');
  ecran('decision', `${D.paysage({ bateau: 'arrive', lumieres: 2 })}<article class="feuille gazette"><h2>Nouvelles de l'île</h2><ul>${e.nouvelles.map(n => `<li class="${n.issue}">${n.texte}</li>`).join('')}</ul><p class="bilan">Estime de l'île ${e.confiance}. Compagnie ${e.compagnie}. Preuves ${e.indices.length} sur 5.</p></article>
  <article class="feuille"><h2>Le bateau de relève est à quai</h2><div class="choix">${ME.DECISIONS.filter(d => d.id !== 'complice' || d.si(e)).map((d, i) => `<button data-fin="${d.id}" ${i ? '' : 'data-focus'} ${!d.si || d.si(e) ? '' : 'disabled'}><b>${d.t}</b><small>${d.d}</small></button>`).join('')}</div></article>`);
}
function fin(id) {
  const f = ME.FINS[id], s = R.etat.stats, m = R.etat.morts; S.jouerMusique('titre'); S.fx(['cimetiere', 'chasse', 'ruine'].includes(id) ? 'glas' : 'corne');
  ecran('fin', `${D.paysage(D.FOND_FIN[f.image])}<article class="feuille"><h1>${f.titre}</h1><p>${f.texte}</p><p class="bilan">Guéris ${s.gueris}. Évacués à temps ${s.evacues}. Renvoyés à raison ${s.renvoyes}. Mal jugés ou pas reçus ${s.rates}.${m.length ? ` Au cimetière : ${m.join(', ')}.` : ' Personne au cimetière.'}</p><div class="ligne"><button class="btn fort" data-a="nouvelle-oui" data-focus>Recommencer</button><button class="btn" data-a="titre">Retour au titre</button></div></article>`);
}

/* ---------- Écouteurs ---------- */
const ACTIONS = { fermer: () => { S.fx('clic'); fermerPanneau(); }, continuer: () => { R.charger(); reprendre(); }, nouvelle, 'nouvelle-oui': prologue, fins, reglages, reprendre, titre: () => { S.taire(); clearInterval(texteTimer); C = null; occupe = false; fermerPanneau(); titre(); },
  ouvrir: () => { R.ouvrir(); consultation(); }, cloche: sonner, livret, almanach: () => almanach(), armoire, broyer, boucher, suivant, comptes, dormir,
  plein: () => { const d = document; try { const q = d.fullscreenElement ? d.exitFullscreen() : d.documentElement.requestFullscreen(); if (q) q.catch(() => message('Plein écran indisponible ici.')); } catch { message('Plein écran indisponible ici.'); } } };
document.addEventListener('pointerdown', () => S.demarrer(), { capture: true });
document.addEventListener('keydown', ev => {
  S.demarrer();
  if (ev.key === 'Escape') { if (!voile.hidden) { if (voile.dataset.fermable) fermerPanneau(); } else if (R.etat && !scene.classList.contains('titre')) reglages(); }
  if (ev.key === 'Tab' && !voile.hidden) { const f = $$('button:not(:disabled),input', voile); if (!f.length) return; const i = f.indexOf(document.activeElement); if (ev.shiftKey && i <= 0) { ev.preventDefault(); f.at(-1).focus(); } else if (!ev.shiftKey && i === f.length - 1) { ev.preventDefault(); f[0].focus(); } }
});
document.addEventListener('click', ev => {
  if (ev.target === voile && voile.dataset.fermable) return fermerPanneau();
  const b = ev.target.closest('button'); if (!b || b.disabled || b.closest('.examen')) return;
  const d = b.dataset;
  if (d.a) { if (['continuer', 'nouvelle', 'nouvelle-oui', 'fins', 'reglages', 'ouvrir', 'titre', 'comptes'].includes(d.a)) S.fx('papier'); ACTIONS[d.a](); }
  else if (d.outil) examiner(d.outil); else if (d.q) questionner(+d.q); else if (d.v) tamponner(d.v); else if (d.champ) signaler(d.champ);
  else if (d.page) almanach(d.page); else if (d.diag) { C.diag = C.diag === d.diag ? null : d.diag; S.fx('noter'); if (C.diag) fermerPanneau(); else almanach(d.diag); }
  else if (d.actif) { prep.actif = d.actif; S.fx('verre'); dessinerArmoire(); } else if (d.base) { prep.base = d.base; S.fx('verser'); dessinerArmoire(); }
  else if (d.choix) choisir(+d.choix); else if (d.achat) { if (R.acheter(d.achat)) S.fx('monnaie'); majComptes(); } else if (d.amelio) { if (R.ameliorer(d.amelio)) S.fx('monnaie'); majComptes(); }
  else if (d.fin) { S.fx('tampon'); fin(R.finir(d.fin)); }
});
document.addEventListener('change', ev => { if (/^c-/.test(ev.target.id)) { S.fx('clic'); majComptes(); } });

ME.demarrer = () => { document.body.insertAdjacentHTML('afterbegin', D.DEFS); S.regler(R.reglages()); ajuster(); titre(); };
ME.consultationEnCours = () => C;
})();
