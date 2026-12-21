/* Règles du jeu : état, sauvegarde et jugement. Aucun accès au DOM, pour pouvoir tester à part. */
window.ME = window.ME || {};
(function () {
const CLE = 'morte-eau.partie.v1', CLE_FINS = 'morte-eau.fins.v1', CLE_REGL = 'morte-eau.reglages.v1';
const memoire = {}; // secours si localStorage est interdit
const lire = k => { try { const v = localStorage.getItem(k); return JSON.parse(v ?? memoire[k] ?? 'null'); } catch { try { return JSON.parse(memoire[k] ?? 'null'); } catch { return null; } } };
const ecrire = (k, v) => { memoire[k] = JSON.stringify(v); try { localStorage.setItem(k, memoire[k]); } catch { /* navigation privée */ } };

ME.COUT = { appel: 2, question: 2, examen: 4, registre: 1, preparation: 3 };
const borne = v => Math.max(0, Math.min(100, v));

const R = ME.regles = {
  etat: null,

  nouvelle() {
    R.etat = {
      jour: 1, phase: 'matin', idx: 0, temps: 0, bonusTemps: 0, argent: 30, confiance: 50, compagnie: 50,
      stock: {}, indices: [], drapeaux: [], ameliorations: [], verdicts: {}, morts: [], dossiers: [],
      nouvelles: [], recettes: [], place: 1, nuit: null, fin: null, stats: { gueris: 0, evacues: 0, renvoyes: 0, rates: 0 }
    };
    R.livraison(1);
    R.sauver();
    return R.etat;
  },
  sauver() { ecrire(CLE, R.etat); },
  charger() { const e = lire(CLE); if (e && e.jour && !e.fin) { R.etat = e; return e; } return null; },
  existe() { const e = lire(CLE); return !!(e && e.jour && !e.fin); },
  apercu() { const e = lire(CLE); return e && !e.fin ? e : null; },
  fins() { return lire(CLE_FINS) || []; },
  reglages(v) { if (v) ecrire(CLE_REGL, v); return Object.assign({ effets: 0.8, ambiance: 0.5, muet: false }, lire(CLE_REGL) || {}); },

  /* Les ingrédients d'une maladie arrivent avec sa page d'almanach. */
  livraison(jour) {
    const s = R.etat.stock;
    for (const m of Object.values(ME.MALADIES)) if (m.jour === jour) s[m.actif] = (s[m.actif] || 0) + 2;
    if (jour === 3) s.lichen = (s.lichen || 0) + 1;
  },
  patients(jour = R.etat.jour) { return ME.PATIENTS.filter(p => p.jour === jour); },
  patient() { return R.patients()[R.etat.idx] || null; },
  budget() {
    const e = R.etat, n = R.patients().length;
    return (e.jour === 1 ? 96 : n * 25) + (e.ameliorations.includes('baro') ? 10 : 0) + e.bonusTemps;
  },
  maree() { return Math.min(1, R.etat.temps / R.budget()); },
  ferme() { return R.etat.temps >= R.budget(); },
  cout(type, outil) {
    if (type === 'examen' && (outil === 'lampe' || outil === 'loupe') && R.etat.ameliorations.includes('lampe')) return 2;
    return ME.COUT[type];
  },
  depenser(type, outil) { R.etat.temps += R.cout(type, outil); },
  maladiesConnues() { return Object.entries(ME.MALADIES).filter(([, m]) => m.jour <= R.etat.jour); },

  appliquer(eff) {
    const e = R.etat;
    if (eff.argent) e.argent += eff.argent;
    if (eff.confiance) e.confiance = borne(e.confiance + eff.confiance);
    if (eff.compagnie) e.compagnie = borne(e.compagnie + eff.compagnie);
    if (eff.temps) e.bonusTemps += eff.temps;
    if (eff.indice && !e.indices.includes(eff.indice)) e.indices.push(eff.indice);
    if (eff.drapeau && !e.drapeaux.includes(eff.drapeau)) e.drapeaux.push(eff.drapeau);
    if (eff.stock) for (const k of Object.keys(e.stock)) e.stock[k] += eff.stock;
  },

  /* Verdict : SOIGNER, EVACUER ou RENVOYER. L'argent et la Compagnie réagissent tout de suite, l'île le lendemain. */
  juger(verdict, { diagnostic = null, flacon = null, signale = false } = {}) {
    const e = R.etat, p = R.patient(), grave = ME.estGrave(p), nom = p.nom;
    const res = { id: p.id, nom, verdict, texte: '', issue: '', argent: 0, confiance: 0, compagnie: 0, remarque: '' };
    const rate = () => { if (p.risque) { res.issue = 'mort'; res.texte = p.n.mort; res.confiance -= 9; res.compagnie -= 3; } else { res.issue = 'rate'; res.texte = p.n.ko; res.confiance -= 5; } };
    const poids = p.inspecteur ? 3 : 1;

    if (verdict === 'SOIGNER') {
      if (!p.mal) { res.issue = 'inutile'; res.texte = p.n.ko; res.argent = 4; res.compagnie = -3; res.confiance = 1; res.remarque = 'Soin sans maladie'; }
      else {
        const actif = flacon && flacon.actif === ME.actifJuste(p), base = flacon && flacon.base === ME.baseJuste(p);
        if (grave) { rate(); res.remarque = 'Cas grave gardé sur place'; }
        else if (actif && base) { res.issue = 'gueri'; res.texte = p.n.ok; res.argent = 11; res.confiance = 4; res.compagnie = poids; }
        else if (actif) { res.issue = 'lent'; res.texte = nom + ' : guérison lente. Bon ingrédient, mais mauvaise base.'; res.argent = 6; res.confiance = -1; res.compagnie = -poids; }
        else { rate(); res.remarque = p.intol && flacon && flacon.actif === p.intol ? 'Intolérance ignorée' : 'Mauvais remède'; res.compagnie -= 2 * poids; }
        if (diagnostic !== p.mal && (actif || grave)) { res.compagnie -= 2; res.remarque = res.remarque || 'Diagnostic inexact sur la fiche'; }
      }
    } else if (verdict === 'EVACUER') {
      e.place = 0;
      if (grave) { res.issue = 'sauve'; res.texte = p.n.ok; res.argent = 8; res.confiance = 5; res.compagnie = 2; }
      else { res.issue = 'inutile'; res.texte = nom + ' : retour du continent, pour rien. La Compagnie facture le trajet.'; res.argent = -14; res.compagnie = -5 * poids; res.remarque = 'Évacuation injustifiée'; }
    } else {
      if (!p.mal) { res.issue = 'juste'; res.texte = p.n.ok; res.argent = 6; res.compagnie = 3; res.confiance = 1; }
      else { rate(); if (!signale || !p.fraude) { res.compagnie -= 3 * poids; res.remarque = 'Malade renvoyé sans soins'; } }
    }
    if (p.fraude) {
      if (verdict === 'RENVOYER' && signale) { res.compagnie += p.mal ? 6 : 2; res.remarque = 'Irrégularité relevée'; }
      else if (verdict !== 'RENVOYER') { res.compagnie -= signale ? 5 : 7; res.confiance += 3; res.remarque = 'Soins à une personne non inscrite'; }
    }
    if (res.issue === 'gueri' && p.id === 'suzel') R.appliquer({ indice: 'suzel' });
    if (res.issue === 'gueri' && p.id === 'quintrec') R.appliquer({ indice: 'quintrec' });

    e.argent += res.argent;
    e.compagnie = borne(e.compagnie + res.compagnie);
    R.consigner(p, verdict, res);
    e.idx++;
    R.sauver();
    return res;
  },
  consigner(p, verdict, res) {
    const e = R.etat;
    e.verdicts[p.id] = verdict;
    if (res.issue === 'mort') e.morts.push(p.nom);
    const c = { gueri: 'gueris', lent: 'gueris', sauve: 'evacues', juste: 'renvoyes' }[res.issue];
    e.stats[c || 'rates']++;
    e.dossiers.push({ jour: e.jour, ...res });
    e.recettes.push({ nom: p.nom, argent: res.argent, remarque: res.remarque });
    e.nouvelles.push({ texte: res.texte, issue: res.issue, confiance: res.confiance });
  },

  /* Fin de consultation : ceux qui n'ont pas été reçus subissent la marée. */
  fermer() {
    const e = R.etat, restants = R.patients().slice(e.idx);
    for (const p of restants) {
      const mort = p.mal && p.risque;
      R.consigner(p, 'ABSENT', { id: p.id, nom: p.nom, verdict: 'ABSENT', argent: 0, compagnie: 0, confiance: mort ? -9 : -3,
        issue: mort ? 'mort' : 'rate', remarque: 'Pas reçu : marée haute', texte: mort ? p.n.mort : p.nom + ' a trouvé porte close et la mer devant.' });
    }
    e.idx = R.patients().length;
    e.nuit = { evenement: null, pension: 12, charbon: true, repas: true, regle: false };
    e.phase = 'soir';
    R.sauver();
    return restants;
  },
  acheter(actif) {
    const e = R.etat, prix = ME.ACTIFS[actif].prix;
    if (e.argent < prix) return false;
    e.argent -= prix; e.stock[actif] = (e.stock[actif] || 0) + 1; R.sauver(); return true;
  },
  ameliorer(id) {
    const e = R.etat, a = ME.AMELIORATIONS[id];
    if (e.argent < a.prix || e.ameliorations.includes(id)) return false;
    e.argent -= a.prix; e.ameliorations.push(id); R.sauver(); return true;
  },
  evenement(i) {
    const e = R.etat, c = ME.EVENEMENTS[e.jour].choix[i];
    let suite = c.s;
    const eff = { ...c.eff };
    if (eff.hasard) {
      const gagne = Math.random() < 0.5;
      eff.argent = gagne ? eff.hasard : -eff.hasard;
      suite = gagne ? 'Vous gagnez 12 écus au facteur. Votre courrier aura désormais du retard.' : 'Vous perdez 12 écus contre Blanche Ferrec, 91 ans. Elle trichait. Personne n’a osé.';
    }
    if ((eff.argent || 0) < 0 && e.argent + eff.argent < -20) return null;
    e.bonusTemps = 0;
    R.appliquer(eff);
    e.nuit.evenement = { i, suite };
    R.sauver();
    return suite;
  },
  /* Passage au lendemain : dépenses, nouvelles, fins prématurées. */
  dormir({ charbon, repas }) {
    const e = R.etat;
    e.argent -= 12 + (charbon ? 8 : 0) + (repas ? 6 : 0);
    if (!charbon) e.bonusTemps -= 10;
    if (!repas) e.bonusTemps -= 7;
    const dc = e.nouvelles.reduce((s, n) => s + n.confiance, 0);
    e.confiance = borne(e.confiance + dc + (e.ameliorations.includes('affiche') ? 1 : 0));
    e.recettes = []; e.idx = 0; e.temps = 0; e.place = 1; e.nuit = null;
    e.jour++;
    e.phase = e.jour > 7 ? 'decision' : 'matin';
    if (e.jour <= 7) R.livraison(e.jour);
    const f = R.finForcee();
    if (f) return R.finir(f);
    R.sauver();
    return null;
  },
  ouvrir() { const e = R.etat; e.phase = 'consultation'; e.nouvelles = []; R.sauver(); },
  finForcee() {
    const e = R.etat;
    if (e.morts.length >= 4) return 'cimetiere';
    if (e.confiance <= 0) return 'chasse';
    if (e.compagnie <= 0) return 'revoque';
    if (e.argent < -20) return 'ruine';
    return null;
  },
  finir(id) {
    const e = R.etat, f = R.fins();
    e.fin = id; e.phase = 'fin';
    if (!f.includes(id)) { f.push(id); ecrire(CLE_FINS, f); }
    R.sauver();
    return id;
  }
};
})();
