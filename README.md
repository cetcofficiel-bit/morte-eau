# Morte-Eau

Sept jours au dispensaire d'une île qui va bien, merci. Un jeu de consultation médicale à l'humour noir, jouable dans le navigateur, sans installation ni serveur.

*Morte-Eau* est une création originale : nom, histoire, personnages, dessins, maladies, sons et musique ont été faits pour ce projet. Il appartient au même genre que des jeux comme *Prescribe and Pray* (Nuclear Rabbits), dont il ne reprend aucun élément. Maladies et remèdes sont imaginaires et n'ont aucune valeur médicale.

## Jouer

Ouvrez `index.html` dans Chrome, Firefox ou Edge.

1. Sonnez la cloche, questionnez le visiteur, choisissez vos instruments.
2. Comparez vos notes à l'almanach et retenez un diagnostic.
3. Dès le deuxième jour, comparez le livret au registre. Touchez une ligne fausse pour la signaler.
4. Préparez le flacon : ingrédient, mortier, base.
5. Tamponnez : soigner, évacuer (une place par jour, cas graves) ou renvoyer.

Chaque geste fait monter la marée derrière la fenêtre. Quand elle atteint le haut de la vitre, le dispensaire ferme. `Échap` ouvre la pause. La partie est enregistrée dans le navigateur (localStorage) après chaque visiteur.

## Publier sur GitHub Pages

1. Créez un dépôt et placez-y le contenu de ce dossier, `index.html` à la racine.
2. Dans le dépôt : **Settings > Pages > Build and deployment**, source **Deploy from a branch**, branche `main`, dossier `/ (root)`.
3. Le jeu est servi sur `https://votre-compte.github.io/nom-du-depot/`. Tous les chemins sont relatifs : aucun réglage à faire.

## Organisation

| Dossier | Contenu |
| --- | --- |
| `src/data-*.js` | Maladies, remèdes, 30 visites, courrier, événements, fins |
| `src/regles.js` | État, sauvegarde, jugement, économie (sans affichage) |
| `src/dessin.js` | Toutes les illustrations, générées en SVG |
| `src/instruments.js` | Les cinq instruments |
| `src/son.js` | Bruitages et musique, synthétisés avec Web Audio |
| `src/interface.js` | Écrans et interactions |
| `styles/`, `assets/fonts/`, `images/` | Styles, polices, icône |
| `scripts/test.js` | Tests de bout en bout |
| `docs/INVENTAIRE.md` | Contenu du jeu et limites connues |

Il n'y a pas de dossier `audio/` : aucun fichier son n'est chargé.

## Tester

Avec [Playwright](https://playwright.dev) installé :

```bash
node scripts/test.js tout
```

## Polices

Londrina Solid, Alegreya Sans et Kalam, sous licence SIL Open Font License 1.1 (textes dans `assets/fonts/`).
