/* Tests de bout en bout. Usage : node scripts/test.js [tout|regles|1-2|3-4|5-6|7-7] [dossier-captures]   (Playwright requis)
   « 3-4 » joue au clic les jours 3 et 4. Les parties sont indépendantes et peuvent tourner en parallèle. */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const racine = path.join(__dirname, '..'), partie = process.argv[2] || 'tout', cap = process.argv[3];
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (!u.startsWith('/morte-eau/')) { r.writeHead(404); return r.end(); } u = u.slice(10); if (u === '/') u = '/index.html'; const f = path.join(racine, u); if (!f.startsWith(racine) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'text/plain' }); fs.createReadStream(f).pipe(r); });
let echecs = 0; const verifier = (c, m) => { console.log((c ? 'ok    ' : 'ÉCHEC ') + m); if (!c) echecs++; };
(async () => {
  await new Promise(r => srv.listen(0, r)); const url = `http://localhost:${srv.address().port}/morte-eau/`;
  const nav = await chromium.launch(), page = await nav.newPage({ viewport: { width: 1280, height: 720 } }), err = [];
  page.on('pageerror', e => err.push(e.message)); page.on('console', m => m.type() === 'error' && err.push(m.text())); page.on('response', r => r.status() >= 400 && err.push(r.status() + ' ' + r.url()));
  const photo = async n => { if (cap) { await page.waitForTimeout(450); await page.screenshot({ path: path.join(cap, n + '.png') }); } };
  const a = n => page.click(`[data-a="${n}"]`);
  const deborde = () => page.evaluate(() => [...document.querySelectorAll('.btn,#carnet,#parole,.panneau .corps,.feuille,.recit,.boutique,#poutre')].filter(e => e.offsetParent && (e.scrollHeight > e.clientHeight + 3 || e.scrollWidth > e.clientWidth + 3 || (r => { const j = document.querySelector('#jeu').getBoundingClientRect(); return r.bottom > j.bottom + 2 || r.right > j.right + 2; })(e.getBoundingClientRect()))).map(e => (e.id || e.className) + ' ' + e.textContent.slice(0, 40)));
  const debords = new Set(), sonder = async o => (await deborde()).forEach(d => debords.add(o + ' > ' + d));

  /* 1. Partie complète, jouée au clic avec les vrais instruments. */
  await page.goto(url); await page.waitForSelector('[data-a=nouvelle]'); await photo('titre');
  const [J1, JN] = /^\d-\d$/.test(partie) ? partie.split('-').map(Number) : [1, 7];
  if (partie !== 'regles') {
  await a('nouvelle'); await page.waitForSelector('[data-a=reprendre]'); await photo('prologue'); 
  if (J1 > 1) await page.evaluate(n => { const R = ME.regles; while (R.etat.jour < n) { R.ouvrir(); let p; while ((p = R.patient())) R.juger(!p.mal ? 'RENVOYER' : ME.estGrave(p) ? 'EVACUER' : 'SOIGNER', { diagnostic: p.mal, flacon: { actif: ME.actifJuste(p), base: ME.baseJuste(p) }, signale: !!p.fraude }); R.fermer(); R.evenement({ 1: 0, 2: 2, 3: 0, 4: 0, 5: 1, 6: 0 }[R.etat.jour]); if (R.etat.jour === 2) R.acheter('lichen'); R.dormir({ charbon: true, repas: true }); } }, J1);
  await a('reprendre');
  let recharge = false;
  const visiteur = async (jour, complet) => {
    await page.click('[data-a=cloche]:not(:disabled)'); await page.waitForFunction(() => ME.consultationEnCours());
    const p = await page.evaluate(() => { const p = ME.regles.patient(); return { ...p, actif: ME.actifJuste(p), base: ME.baseJuste(p), grave: ME.estGrave(p) }; });
    await photo(`p-${p.id}`); await sonder(p.id);
    await page.click('[data-q="0"]'); if (jour === 1) { await page.click('[data-q="1"]'); await page.click('[data-q="2"]'); }
    if (complet) {
      await page.click('[data-outil=thermo]'); for (let i = 0; i < 3; i++) await page.click('[data-g=secouer]'); await page.click('[data-g=placer]'); await page.waitForFunction(() => 't' in ME.consultationEnCours().obs); await photo('x-thermo-' + p.id); await sonder('thermo'); await a('fermer');
      await page.click('[data-outil=tension]'); for (let i = 0; i < 6; i++) await page.click('[data-g=gonfler]'); await page.click('[data-g=valve]'); await page.waitForFunction(() => /Ça bat !/.test(document.querySelector('.consigne').textContent)); await page.click('[data-g=noter]'); await photo('x-tension-' + p.id); await a('fermer');
      for (const [o, n] of [['stetho', 2], ['lampe', 2], ['loupe', 3]]) { await page.click(`[data-outil=${o}]`); for (let i = 0; i < n; i++) { await page.click(`.examen [data-c="${i}"]`); await page.waitForSelector(`.examen [data-c="${i}"].fait`); if (i === 1) await photo(`x-${o}-${p.id}`); } await a('fermer'); }
      const o = await page.evaluate(() => ME.consultationEnCours().obs);
      verifier(o.t === p.v.t && Math.abs(o.ta - p.v.ta) <= 6 && ['poumons', 'coeur', 'gorge', 'yeux', 'peau'].every(k => o[k] === p.v[k]), `sept mesures exactes pour ${p.nom} (tension ${o.ta} pour ${p.v.ta})`);
      await sonder('carnet ' + p.id);
    }
    if (jour >= 2) { await a('livret'); await photo('x-livret-' + p.id); await sonder('livret'); if (p.fraude) { await page.click(`[data-champ=${p.fraude.champ}]`); verifier(await page.evaluate(() => ME.consultationEnCours().signale), 'irrégularité relevée : ' + p.nom); } else await a('fermer'); }
    if (!p.mal) await page.click('[data-v=RENVOYER]');
    else if (p.grave) await page.click('[data-v=EVACUER]');
    else {
      await a('almanach'); await page.click(`[data-page=${p.mal}]`); await photo('x-almanach-' + p.mal); await sonder('almanach'); await page.click(`[data-diag=${p.mal}]`);
      await a('armoire'); await page.click(`[data-actif=${p.actif}]`); await a('broyer'); await page.click(`[data-base=${p.base}]:not(:disabled)`); await photo('x-armoire-' + p.id); await sonder('armoire'); await a('boucher'); await sonder('pret ' + p.id); await page.click('[data-v=SOIGNER]');
    }
    await page.waitForSelector('[data-a=suivant]'); await page.waitForTimeout(200); if (jour === 1) await photo('verdict-' + p.id); await a('suivant');
    return p;
  };
  for (let j = J1; j <= JN; j++) {
    await page.waitForSelector('.matin [data-a=ouvrir]'); await photo('matin-' + j); await sonder('matin ' + j); await a('ouvrir'); await page.waitForSelector('#poutre');
    const n = await page.evaluate(() => ME.regles.patients().length);
    for (let i = 0; i < n; i++) {
      await visiteur(j, (j === 1 && i === 1) || (j === 3 && i < 2) || (j === 5 && i === 4));
      if (j === 2 && i === 1 && !recharge) { recharge = true; const av = await page.evaluate(() => ME.regles.etat.argent); await page.reload(); await a('continuer'); await page.waitForSelector('#poutre'); verifier(await page.evaluate(v => ME.regles.etat.idx === 2 && ME.regles.etat.argent === v, av), 'sauvegarde reprise au bon visiteur après rechargement'); }
    }
    if (j < 7) { await page.waitForSelector('[data-choix]'); await photo('soir-' + j); await sonder('soir ' + j); await page.click(`[data-choix="${{ 1: 0, 2: 2, 3: 0, 4: 0, 5: 1, 6: 0 }[j]}"]`); await a('comptes'); }
    await page.waitForSelector('[data-a=dormir]'); await page.waitForTimeout(300);
    if (j < 7) { // réapprovisionnement : tout ingrédient à moins de 2 doses
      const manque = await page.evaluate(() => Object.entries(ME.regles.etat.stock).filter(([, v]) => v < 2).map(([k]) => k)); for (const k of manque) if (await page.isEnabled(`[data-achat=${k}]`)) await page.click(`[data-achat=${k}]`);
      if (j === 2) await page.click('[data-achat=lichen]');
    }
    await photo('comptes-' + j); await sonder('comptes ' + j); await a('dormir');
  }
  if (JN === 7) {
  await page.waitForSelector('[data-fin]'); await photo('decision'); await sonder('decision');
  const e = await page.evaluate(() => ME.regles.etat); console.log('      bilan :', JSON.stringify({ argent: e.argent, ile: e.confiance, compagnie: e.compagnie, indices: e.indices, stats: e.stats, morts: e.morts }));
  verifier(e.stats.rates === 0 && e.dossiers.length === 30, 'une partie sans faute est possible, 30 visiteurs reçus'); verifier(e.indices.length >= 3, 'preuves accessibles');
  await page.click('[data-fin=verite]'); await page.waitForSelector('.fin h1'); await photo('fin-verite'); await a('titre'); await page.waitForSelector('[data-a=fins]'); verifier(/1 sur 8/.test(await page.textContent('[data-a=fins]')), 'fin enregistrée');
  }
  }
  if (partie === 'regles' || partie === 'tout') {

  /* 2. Les huit fins, l'issue de chaque verdict, la fermeture par la marée. */
  const r = await page.evaluate(() => {
    const R = ME.regles, out = {};
    const jouer = f => { R.nouvelle(); for (let j = 1; j <= 7; j++) { R.ouvrir(); while (R.patient()) f(R.patient()); R.fermer(); const x = R.dormir({ charbon: true, repas: true }); if (x) return x; } return 'decision'; };
    const bien = p => R.juger(!p.mal ? 'RENVOYER' : ME.estGrave(p) ? 'EVACUER' : 'SOIGNER', { diagnostic: p.mal, flacon: { actif: ME.actifJuste(p), base: ME.baseJuste(p) }, signale: !!p.fraude });
    out.bien = [jouer(bien), R.etat.confiance, R.etat.compagnie, R.etat.argent]; out.decisions = ME.DECISIONS.filter(d => !d.si || d.si(R.etat)).map(d => d.id);
    out.renvoyerTous = jouer(() => R.juger('RENVOYER'));
    out.evacuerTous = jouer(() => R.juger('EVACUER'));
    out.mauvais = jouer(p => R.juger('SOIGNER', { diagnostic: p.mal, flacon: { actif: 'x', base: 'eau' } }));
    const force = o => { R.nouvelle(); Object.assign(R.etat, o); return R.finForcee(); };
    out.forcees = [force({ confiance: 0 }), force({ compagnie: 0 }), force({ argent: -21 }), force({ morts: [1, 2, 3, 4] })];
    R.nouvelle(); R.ouvrir(); R.etat.temps = 999; out.absents = R.fermer().length; out.lien = R.etat.nouvelles.length;
    return out;
  });
  console.log('      parcours :', JSON.stringify(r));
  verifier(r.bien[0] === 'decision' && r.decisions.includes('rester') && r.decisions.includes('releve'), 'bonne gestion : fins au choix'); verifier([r.renvoyerTous, r.evacuerTous, r.mauvais].every(x => x !== 'decision'), 'les stratégies paresseuses mènent à une fin anticipée');
  verifier(r.forcees.join() === 'chasse,revoque,ruine,cimetiere', 'quatre fins anticipées'); verifier(r.absents === 3 && r.lien === 3, 'marée haute : les absents sont comptés');
  for (const f of ['verite', 'rester', 'releve', 'complice', 'revoque', 'chasse', 'ruine', 'cimetiere']) { await page.evaluate(f => { ME.regles.nouvelle(); ME.regles.finir(f); }, f); }
  await page.reload(); await page.waitForSelector('[data-a=fins]'); await a('fins'); await photo('galerie'); verifier(await page.locator('.grille-fins figure:not(.cachee)').count() === 8, 'galerie des huit fins'); await sonder('galerie'); await a('fermer');

  /* 3. Réglages, tailles d'écran, ouverture directe du fichier. */
  await a('reglages'); await page.check('#r-muet'); await photo('reglages'); await page.keyboard.press('Escape'); await page.reload(); verifier(await page.evaluate(() => ME.regles.reglages().muet), 'réglage du son conservé');
  for (const [w, h] of [[1920, 1080], [1024, 768], [844, 390], [390, 844]]) { await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(100); verifier(await page.evaluate(() => { const r = document.querySelector('#jeu').getBoundingClientRect(); return r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1; }), `scène entière en ${w}×${h}`); }
  const pf = await nav.newPage(), ef = []; pf.on('pageerror', x => ef.push(x.message)); await pf.goto('file://' + path.join(racine, 'index.html')); await pf.waitForSelector('[data-a=nouvelle]'); verifier(!ef.length, 'fonctionne aussi sans serveur (file://)');
  }
  verifier(!err.length, 'aucune erreur JavaScript ni ressource manquante' + (err.length ? ' : ' + err.join(' | ') : '')); verifier(!debords.size, 'aucun texte débordant' + (debords.size ? ' :\n        ' + [...debords].join('\n        ') : ''));
  await nav.close(); srv.close(); console.log(echecs ? `\n${echecs} échec(s)` : '\nTout est bon.'); process.exit(echecs ? 1 : 0);
})().catch(e => { console.error('ÉCHEC', e.message); process.exit(1); });
