/* Courrier du matin, événements du soir et fins. */
window.ME = window.ME || {};
ME.JOURS = ['', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
ME.PROLOGUE = [
  "Novembre. La Compagnie des Dispensaires cherche un médecin pour l'île de Morte-Eau. Sept jours, logé, nourri si vous insistez.",
  "Votre prédécesseur, le docteur Abel Quintrec, a quitté son poste à marée haute. Sans bateau.",
  "Vous n'êtes pas tout à fait médecin. Vous avez répondu à l'annonce pour l'emploi de concierge. Personne n'a relevé, et la vareuse vous va bien."
];
ME.COURRIER = {
  1: "Bienvenue. Sonnez la cloche pour faire entrer. Examinez, consultez l'almanach, préparez le flacon, tamponnez la fiche. La marée monte pendant que vous travaillez : quand elle atteint la vitre, le dispensaire ferme. Certains visiteurs n'ont rien. Ceux-là, renvoyez-les.",
  2: "Désormais, comparez chaque livret au registre de l'île. Les soins sont réservés aux inscrits. Un canot postal dispose d'UNE place par jour pour les cas graves : température sous 34° ou dès 41°, tension jusqu'à 70 ou dès 210. Le reste se soigne sur place.",
  3: "Certains livrets portent une intolérance. Dans ce cas, remplacez l'ingrédient par du lichen amer. Un malade nous a écrit pour se plaindre du contraire. L'écriture s'arrête au milieu.",
  4: "Deux nouvelles pages d'almanach. La mairie signale des erreurs au registre : des morts se présentent, des vivants manquent. Appliquez le règlement avec tact, ou au moins avec le tampon.",
  5: "La Conserverie est le premier contribuable de l'île. Son directeur vous rendra visite. La Compagnie vous prie d'être aimable, sourd, ou les deux.",
  6: "Avis de tempête. Un inspecteur de la Compagnie voyage peut-être incognito dans votre secteur. Ne changez rien à vos habitudes, sauf les mauvaises.",
  7: "Dernier jour. Le bateau de relève accoste ce soir. Préparez votre valise, vos comptes, et une version des faits."
};
ME.EVENEMENTS = {
  1: { titre: 'Le carnet dans le poêle', image: 'poele', texte: "En ranimant le feu, vous trouvez un carnet à moitié brûlé. L'écriture de Quintrec. Une page commence par : « Ce n'est pas le poisson. »",
    choix: [
      { t: 'Le lire toute la nuit', d: 'Vous serez fatigué demain', eff: { indice: 'carnet', temps: -8 }, s: "Des dates, des rues, des langues bleues. Et un croquis de puits, souligné trois fois." },
      { t: 'Finir de le brûler', d: 'Une nuit de charbon épargnée', eff: { argent: 6 }, s: "Il brûle bien. Vous dormez au chaud, d'un sommeil un peu bleu." },
      { t: "L'envoyer à la Compagnie", d: 'Elle appréciera', eff: { compagnie: 5 }, s: "La Compagnie vous remercie et vous demande combien de personnes savent lire sur l'île." } ] },
  2: { titre: "Une caisse sur l'estran", image: 'caisse', texte: "La mer a déposé une caisse. Des fioles, bien emballées, sans étiquette. Au loin, une barque fait semblant de ne pas la chercher.",
    choix: [
      { t: 'Garder les fioles', d: 'Une dose de chaque ingrédient connu', eff: { stock: 1, confiance: 2, compagnie: -4 }, s: "Vous rangez les fioles. La barque éteint sa lanterne, avec une certaine élégance." },
      { t: 'Prévenir la douane', d: "L'île a de la mémoire", eff: { compagnie: 6, confiance: -4 }, s: "Le douanier emporte la caisse. Il était dans la barque." },
      { t: "Remettre la caisse à l'eau", d: 'Ni vu ni connu', eff: { confiance: 3 }, s: "Au matin, un maquereau pend à votre poignée. C'est un remerciement. Ou une signature." } ] },
  3: { titre: "Veillée au café L'Ancre", image: 'cafe', texte: "Toute l'île est là. On se tait quand vous entrez, puis quelqu'un pousse une chaise. C'est peut-être un piège, mais il y a un poêle.",
    choix: [
      { t: 'Payer une tournée', d: '10 écus', eff: { argent: -10, confiance: 7 }, s: "On trinque à votre santé, puis à celle de vos patients. Dans cet ordre, ça les fait rire." },
      { t: 'Jouer aux cartes', d: 'Quitte ou double', eff: { hasard: 12 }, s: '' },
      { t: 'Rentrer dormir', d: 'Une vraie nuit', eff: { temps: 8 }, s: "Vous dormez onze heures. La pension croit à une absence définitive et change les draps." } ] },
  4: { titre: 'Le puits, la nuit', image: 'puits', texte: "Trop de langues bleues, et toujours le même hameau. Le puits est à dix minutes, derrière la Conserverie. L'eau fume un peu.",
    choix: [
      { t: 'Prélever un échantillon', d: '8 écus de fioles', eff: { argent: -8, indice: 'puits' }, s: "L'échantillon est tiède et bleuté. Le bouchon se dissout pendant que vous le regardez." },
      { t: "Demander l'autorisation", d: 'La voie officielle', eff: { compagnie: 4, confiance: -3 }, s: "On vous répond que le puits n'existe pas, et qu'il est d'ailleurs fermé." },
      { t: 'Rester au lit', d: 'Ce ne sont pas vos affaires', eff: { temps: 5 }, s: "Vous dormez. Vous rêvez que vous avez soif." } ] },
  5: { titre: "L'enveloppe de M. Hasquin", image: 'enveloppe', texte: "Le directeur pose une enveloppe sur votre bureau, et une attestation : « L'eau du puits est potable. » Il vous prête même son stylo.",
    choix: [
      { t: 'Signer et prendre les 60 écus', d: "L'île l'apprendra", eff: { argent: 60, confiance: -9, compagnie: 5, drapeau: 'complice' }, s: "Le stylo glisse tout seul. C'est un très bon stylo. Il le reprend." },
      { t: 'Refuser poliment', d: 'Il a des amis à la Compagnie', eff: { confiance: 5, compagnie: -5 }, s: "« Quintrec aussi était poli », dit-il. Il vous laisse finir votre soupe froide." },
      { t: "Garder l'enveloppe, égarer l'attestation", d: 'Risqué', eff: { argent: 30, compagnie: -10, indice: 'bordereau' }, s: "Les billets sont emballés dans un bordereau de la Conserverie : « fûts, 40, destination : puits »." } ] },
  6: { titre: "Le phare s'éteint", image: 'tempete', texte: "La tempête est là. À neuf heures, le phare s'éteint. Trois barques sont encore dehors, et l'île entière regarde le noir.",
    choix: [
      { t: 'Monter rallumer le phare', d: '212 marches. Vous le paierez demain', eff: { confiance: 8, temps: -12 }, s: "Vous actionnez la lentille à la main jusqu'à l'aube. Les trois barques rentrent. On ne vous dit rien : ici, c'est énorme." },
      { t: 'Ouvrir le dispensaire à tous', d: '10 écus de soupe', eff: { confiance: 5, argent: -10 }, s: "Cinquante-deux personnes dorment entre vos bocaux. Il en manque trois au matin. Des bocaux." },
      { t: 'Fermer les volets', d: 'Le règlement est de votre côté', eff: { compagnie: 4, confiance: -6 }, s: "Deux barques rentrent. La troisième rentre plus tard, sans personne à bord." } ] }
};
ME.INDICES = {
  carnet: 'Le carnet de Quintrec', puits: "L'échantillon du puits", bordereau: 'Le bordereau des fûts',
  suzel: 'Le plan du tuyau, par Suzel', quintrec: 'Les analyses de Quintrec'
};
ME.DECISIONS = [
  { id: 'releve', t: 'Embarquer avec la relève', d: 'Votre contrat est terminé. Rien ne vous retient.' },
  { id: 'rester', t: "Rester sur l'île", d: "Il faut que l'île veuille de vous (estime de 60 ou plus).", si: s => s.confiance >= 60 },
  { id: 'verite', t: 'Révéler ce que cache le puits', d: 'Il faut au moins trois preuves.', si: s => s.indices.length >= 3 },
  { id: 'complice', t: "Confirmer l'attestation de M. Hasquin", d: 'Il vous attend, avec un meilleur stylo.', si: s => s.drapeaux.includes('complice') }
];
ME.FINS = {
  verite: { titre: "L'eau claire", image: 'verite', indice: 'Trois preuves suffisent.', texte: "Vos preuves partent par radio, sur les trois fréquences de Nour, en boucle. À midi, le continent sait. À quatre heures, M. Hasquin découvre qu'il a le mal de mer. On rebouche le tuyau avec ses certificats. Les langues redeviennent roses, et recommencent aussitôt à dire du mal de vous." },
  rester: { titre: 'Docteur de Morte-Eau', image: 'rester', indice: "Faites-vous aimer, malgré tout.", texte: "Le bateau repart sans vous. Personne ne fait de discours. Mais le lendemain, il y a du charbon devant la porte, un homard dans l'évier et, au cimetière, une place réservée à votre nom. Plein sud. C'est la plus belle déclaration de l'île." },
  releve: { titre: 'La relève', image: 'releve', indice: 'Partez, tout simplement.', texte: "Sur le quai, votre remplaçant serre une valise trop légère. Il a répondu à l'annonce pour un poste de jardinier. Vous lui donnez la clé, l'almanach et un conseil : ne pas boire l'eau. Il rit. Vous montez à bord." },
  complice: { titre: 'Eau potable', image: 'complice', indice: 'Tout a un prix. Le sien est de 60 écus.', texte: "Vous signez. Vous signez même deux fois. On vous nomme directeur de la Santé des Boîtes. Le bureau est vaste, le salaire aussi. On vous sert chaque matin un grand verre d'eau du puits, par courtoisie, et M. Hasquin attend que vous le finissiez." },
  revoque: { titre: 'Révocation', image: 'revoque', indice: 'La Compagnie a ses limites.', texte: "Un télégramme de quatre mots, dont deux fautes. La Compagnie vous relève de vos fonctions, de votre logement et de votre vareuse. Vous attendez le bateau en chemise. Le règlement prévoit que l'attente n'est pas payée." },
  chasse: { titre: 'À la rame', image: 'chasse', indice: "L'île aussi rend des diagnostics.", texte: "Ils sont tous venus, avec des lanternes. Personne ne crie. On vous a préparé une barque, un pain et une seule rame. « Quintrec en avait eu deux », précise Blanche Ferrec." },
  ruine: { titre: 'Le poêle froid', image: 'ruine', indice: 'Comptez vos écus.', texte: "Vous avez vendu le mortier, puis le poêle, puis la porte. Au matin, l'huissier saisit la cloche. Vous lui demandez s'il est souffrant. C'est l'habitude. Il l'est. Il ne peut pas vous payer non plus." },
  cimetiere: { titre: 'Le carré du docteur', image: 'cimetiere', indice: 'Quatre tombes, un seul nom.', texte: "Au cimetière, on a ouvert un carré à votre nom. Vous n'y êtes pas : vous l'avez seulement rempli. Le recteur, ou celui qui le remplace, vous demande de lever un peu le pied, le temps de retrouver des planches." }
};

/* Typographie française : espaces insécables devant ? ! : ; » et après «, dans tous les textes. */
(function insecables(o) {
  for (const k of Object.keys(o)) {
    if (typeof o[k] === 'string') o[k] = o[k].replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
    else if (o[k] && typeof o[k] === 'object') insecables(o[k]);
  }
})({ a: ME.MALADIES, b: ME.PATIENTS, c: ME.COURRIER, d: ME.PROLOGUE, e: ME.EVENEMENTS, f: ME.FINS, g: ME.DECISIONS, h: ME.AMELIORATIONS });
