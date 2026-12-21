/* Maladies, remèdes et règles de l'almanach. Tout est inventé : rien ici n'est un conseil médical. */
window.ME = window.ME || {};

ME.ACTIFS = {
  varech:  { nom: 'Varech rouge',      court: 'Varech',   teinte: '#c8412f', prix: 4 },
  soufre:  { nom: 'Soufre jaune',      court: 'Soufre',   teinte: '#e9b93a', prix: 4 },
  ajonc:   { nom: "Miel d'ajonc",      court: 'Ajonc',    teinte: '#c98a1e', prix: 4 },
  lune:    { nom: 'Sel de lune',       court: 'Sel lune', teinte: '#eef0e2', prix: 4 },
  camphre: { nom: 'Camphre de cale',   court: 'Camphre',  teinte: '#9fc4bd', prix: 5 },
  goemon:  { nom: 'Goémon noir',       court: 'Goémon',   teinte: '#2c4a3c', prix: 5 },
  charbon: { nom: 'Charbon de grève',  court: 'Charbon',  teinte: '#3a3f42', prix: 5 },
  nacre:   { nom: 'Nacre pilée',       court: 'Nacre',    teinte: '#d8a9a0', prix: 5 },
  encre:   { nom: 'Encre de seiche',   court: 'Encre',    teinte: '#24344f', prix: 6 },
  quinine: { nom: 'Quinine grise',     court: 'Quinine',  teinte: '#8f9a94', prix: 6 },
  lichen:  { nom: 'Lichen amer',       court: 'Lichen',   teinte: '#7f9a3b', prix: 7 }
};

ME.BASES = {
  alcool: { nom: 'Alcool de grain', teinte: '#d9c77a' },
  eau:    { nom: 'Eau bouillie',    teinte: '#a9cdd0' },
  huile:  { nom: 'Huile de foie',   teinte: '#b98a2e' }
};

/* jour = jour où la page arrive par le courrier */
ME.MALADIES = {
  casiers: { nom: 'Fièvre des casiers', jour: 1, actif: 'varech',
    signes: ['Température de 39° et plus', 'Cercles rouges sur la peau', 'Poumons clairs'],
    note: "S'attrape en remontant les homards des autres." },
  rouille: { nom: 'Rouille de gorge', jour: 1, actif: 'soufre',
    signes: ['Gorge couleur de rouille', 'Petite fièvre, entre 37,8° et 38,6°'],
    note: 'Fréquente chez les bavards. Le silence soulage surtout l’entourage.' },
  sifflet: { nom: 'Sifflet du gabier', jour: 1, actif: 'ajonc',
    signes: ['Poumons qui sifflent', 'Pas de fièvre'],
    note: 'Certains malades donnent le la. Ne pas les accompagner.' },
  terre: { nom: 'Mal de terre', jour: 1, actif: 'lune',
    signes: ['Tension sous 95', 'Cœur lent', 'Le sol ferme donne le vertige'],
    note: "L'inverse du mal de mer, en plus humiliant." },
  brume: { nom: 'Poumon de brume', jour: 2, actif: 'camphre',
    signes: ['Poumons qui clapotent', 'Température sous 36°'],
    note: 'Le malade expire de petits nuages. Aérer la pièce.' },
  sale: { nom: 'Cœur salé', jour: 2, actif: 'goemon',
    signes: ['Tension de 160 et plus', 'Cœur au galop', 'Cristaux de sel sur la peau'],
    note: 'Ne pas lécher pour vérifier. Mon prédécesseur vérifiait.' },
  langue: { nom: 'Langue bleue', jour: 3, actif: 'charbon',
    signes: ['Gorge et langue bleues', 'Tension basse, autour de 90 à 100'],
    note: 'Origine inconnue. Toujours les mêmes rues, curieusement.' },
  ecaille: { nom: 'Écaille', jour: 3, actif: 'nacre',
    signes: ['Écailles sur la peau', 'Cœur et poumons sans histoire'],
    note: 'Au marché, tenir le malade loin des balances.' },
  berlue: { nom: 'Berlue du phare', jour: 4, actif: 'encre',
    signes: ['Pupilles en étoile', 'Pas de fièvre', 'Voit des lumières'],
    note: 'Si la lumière voit le malade en retour, changer de trottoir.' },
  grippe: { nom: 'Grippe du bac', jour: 4, actif: 'quinine',
    signes: ['Température de 38,5° et plus', 'Poumons qui sifflent'],
    note: 'Arrive par bateau. Contrairement aux renforts.' }
};

ME.REGLES_BASE = [
  ['Moins de 15 ans, ou tension de 160 et plus', 'eau'],
  ['Sinon, température sous 36°', 'huile'],
  ['Dans tous les autres cas', 'alcool']
];

/* La base correcte pour un patient. */
ME.baseJuste = p => (p.age < 15 || p.v.ta >= 160) ? 'eau' : (p.v.t < 36 ? 'huile' : 'alcool');
/* L'actif correct : celui de la maladie, ou le lichen si le livret signale une intolérance. */
ME.actifJuste = p => p.mal ? (p.intol === ME.MALADIES[p.mal].actif ? 'lichen' : ME.MALADIES[p.mal].actif) : null;
/* Un cas est grave quand une mesure sort des bornes. */
ME.estGrave = p => p.v.t >= 41 || p.v.t < 34 || p.v.ta >= 210 || p.v.ta <= 70;

ME.LIBELLES = {
  poumons: { clair: 'Poumons clairs', siffle: 'Poumons : ça siffle', clapote: 'Poumons : ça clapote' },
  coeur:   { regulier: 'Cœur régulier', galop: 'Cœur au galop', lent: 'Cœur lent' },
  gorge:   { rose: 'Gorge rose, saine', rouille: 'Gorge couleur de rouille', bleue: 'Gorge et langue bleues' },
  yeux:    { ronds: 'Pupilles rondes', etoile: 'Pupilles en étoile' },
  peau:    { saine: 'Peau saine', cercles: 'Peau : cercles rouges', sel: 'Peau : cristaux de sel', ecailles: 'Peau : écailles' }
};

ME.AMELIORATIONS = {
  lampe:   { nom: 'Lampe à carbure', prix: 18, effet: 'Lampe et loupe prennent deux fois moins de temps.' },
  baro:    { nom: 'Baromètre du quai', prix: 22, effet: 'La marée vous laisse 10 minutes de plus chaque jour.' },
  affiche: { nom: 'Affiche « Lavez-vous les mains »', prix: 14, effet: "L'île vous estime un peu plus chaque matin." }
};
