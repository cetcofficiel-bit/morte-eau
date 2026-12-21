/* Gravures originales, façon linoléum : cinq encres, tailles de gouge, ombre portée depuis la fenêtre. */
window.ME = window.ME || {};
(function () {
const E = { encre: '#16242c', nuit: '#1d3d45', mer: '#2f6f73', papier: '#dfe3d3', craie: '#eef0e2', jaune: '#e9b93a', rouge: '#c8412f', gris: '#8f9a94' };
const PEAU = ['#ead6bb', '#dcb78f', '#c4956a', '#8f5f41'];
function hasard(g) { let a = g; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; }

/* Entailles : petits fuseaux orientés, la signature visuelle du jeu. */
function tailles(x, y, w, h, n, coul, { angle = 0, long = 34, ep = 2.6, g = 7, op = 1 } = {}) {
  const r = hasard(g * 7919 + 13); let d = '';
  for (let i = 0; i < n; i++) {
    const cx = x + r() * w, cy = y + r() * h, l = long * (0.4 + r() * 0.8), a = (angle + (r() - 0.5) * 10) * Math.PI / 180, e = ep * (0.5 + r() * 0.7);
    const dx = Math.cos(a) * l / 2, dy = Math.sin(a) * l / 2, nx = -Math.sin(a) * e, ny = Math.cos(a) * e;
    d += `M${(cx - dx).toFixed(1)} ${(cy - dy).toFixed(1)}Q${(cx + nx).toFixed(1)} ${(cy + ny).toFixed(1)} ${(cx + dx).toFixed(1)} ${(cy + dy).toFixed(1)}Q${(cx - nx).toFixed(1)} ${(cy - ny).toFixed(1)} ${(cx - dx).toFixed(1)} ${(cy - dy).toFixed(1)}`;
  }
  return `<path d="${d}" fill="${coul}" opacity="${op}"/>`;
}
/* Bord en dents de gouge, pour l'ombre des visages et des volumes. */
function dents(x, y0, y1, prof, coul, droite, g = 3, pas = 9) {
  const r = hasard(g * 101 + 7); let d = `M${droite} ${y0}L${x} ${y0}`;
  for (let y = y0; y < y1; y += pas) d += `L${(x - prof * (0.35 + r() * 0.65)).toFixed(1)} ${(y + pas * 0.35).toFixed(1)}L${(x + r() * 5).toFixed(1)} ${(y + pas * 0.8).toFixed(1)}`;
  return `<path d="${d}L${droite} ${y1}Z" fill="${coul}"/>`;
}
const vagues = (y, coul, ep, amp, pas, w = 900) => { let d = `M-200 ${y}`; for (let x = -200; x < w; x += pas) d += `q${pas / 4} ${-amp} ${pas / 2} 0t${pas / 2} 0`; return `<path d="${d}" fill="none" stroke="${coul}" stroke-width="${ep}" stroke-linecap="round"/>`; };
const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<filter id="gouge" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter>
<filter id="gouge2" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".07" numOctaves="2" seed="9"/><feDisplacementMap in="SourceGraphic" scale="3"/></filter></defs></svg>`;

/* ---------- Portraits ---------- */
let uid = 0;
function portrait(p) {
  const L = p.look, id = 'v' + (++uid), cx = 200, cy = L.enfant ? 205 : 172, w = L.w, h = L.h, peau = PEAU[L.peau], poil = L.poil, C = L.couleur, K = E.encre;
  const haut = cy - h * 0.88, bas = cy + h, ep = L.enfant ? 0.74 : 1, S = L.g || p.nom.length;
  const T = `M${cx - w} ${cy - 8}C${cx - w} ${cy - h * 1.18} ${cx + w} ${cy - h * 1.18} ${cx + w} ${cy - 8}C${cx + w} ${cy + h * 0.55} ${cx + w * 0.5} ${bas} ${cx} ${bas}C${cx - w * 0.5} ${bas} ${cx - w} ${cy + h * 0.55} ${cx - w} ${cy - 8}Z`;
  const ax = 165 * ep, yb = bas + 28;
  const corps = `M${cx - 34} ${bas - 6}C${cx - 60} ${yb} ${cx - ax} ${yb + 4} ${cx - ax - 14} ${yb + 90}L${cx - ax - 26} 480H${cx + ax + 26}L${cx + ax + 14} ${yb + 90}C${cx + ax} ${yb + 4} ${cx + 60} ${yb} ${cx + 34} ${bas - 6}Z`;
  const calotte = (e = 8, bord = cy - 26) => `M${cx - w - e} ${bord}C${cx - w - e} ${cy - h * 1.32} ${cx + w + e} ${cy - h * 1.32} ${cx + w + e} ${bord}`;

  /* vêtement */
  let hab = `<path d="${corps}" fill="${C}"/>`;
  const col = (c) => `<path d="M${cx - 52} ${yb - 10}L${cx} ${yb + 62}L${cx + 52} ${yb - 10}L${cx + 34} ${bas - 6}H${cx - 34}Z" fill="${c}"/>`;
  const boutons = (c, n = 4) => Array.from({ length: n }, (_, i) => `<circle cx="${cx}" cy="${yb + 84 + i * 42}" r="6" fill="${c}"/>`).join('');
  switch (L.habit) {
    case 'raye': hab = `<path d="${corps}" fill="${E.craie}"/><g clip-path="url(#${id}b)">` + Array.from({ length: 7 }, (_, i) => `<path d="M0 ${yb + 38 + i * 32}Q200 ${yb + 56 + i * 32} 400 ${yb + 38 + i * 32}" stroke="${C}" stroke-width="14" fill="none"/>`).join('') + '</g>'; break;
    case 'costume': hab += col(E.craie) + `<path d="M${cx - 9} ${yb + 6}h18l8 90-17 24-17-24Z" fill="${C === E.encre ? E.rouge : K}"/><path d="M${cx - 54} ${yb - 12}L${cx - 6} ${yb + 130}L${cx - 78} ${yb + 60}Z M${cx + 54} ${yb - 12}L${cx + 6} ${yb + 130}L${cx + 78} ${yb + 60}Z" fill="${K}" opacity=".45"/>`; break;
    case 'cire': hab += `<path d="M${cx - 70} ${yb}Q${cx} ${yb + 66} ${cx + 70} ${yb}L${cx + 84} ${yb + 36}Q${cx} ${yb + 108} ${cx - 84} ${yb + 36}Z" fill="${K}" opacity=".28"/><path d="M${cx} ${yb + 70}V480" stroke="${K}" stroke-width="5"/>` + boutons(K); break;
    case 'chale': hab += `<path d="M${cx - 40} ${yb - 6}L${cx} ${yb + 130}L${cx + 40} ${yb - 6}Z" fill="${E.craie}"/>` + tailles(cx - ax, yb + 50, ax * 2, 200, 60, E.craie, { angle: 62, long: 22, g: S, op: 0.75 }) + `<path d="M${cx - 60} ${yb}L${cx + 4} ${yb + 150}L${cx + 64} ${yb}" fill="none" stroke="${K}" stroke-width="7"/>`; break;
    case 'soutane': hab += `<path d="M${cx - 40} ${bas - 2}q40 30 80 0v22q-40 26-80 0Z" fill="${K}"/><path d="M${cx - 13} ${bas + 14}h26v18h-26Z" fill="${E.craie}"/>` + boutons(E.papier, 5); break;
    case 'col': hab += `<path d="M${cx - 8} ${yb + 22}Q${cx - 74} ${yb + 60} ${cx - 82} ${yb + 6}L${cx - 36} ${bas}Z M${cx + 8} ${yb + 22}Q${cx + 74} ${yb + 60} ${cx + 82} ${yb + 6}L${cx + 36} ${bas}Z" fill="${E.craie}" stroke="${K}" stroke-width="4"/>` + boutons(E.craie, 3); break;
    case 'tablier': hab = `<path d="${corps}" fill="${K}"/><path d="M${cx - 74} ${yb + 74}H${cx + 74}L${cx + 96} 480H${cx - 96}Z" fill="${C}"/><path d="M${cx - 70} ${yb + 78}L${cx - 50} ${yb - 8}M${cx + 70} ${yb + 78}L${cx + 50} ${yb - 8}" stroke="${C}" stroke-width="13"/>` + tailles(cx - 70, yb + 100, 140, 120, 14, K, { angle: 85, long: 40, g: S, op: 0.4 }); break;
    case 'fourrure': hab += `<path d="M${cx - 92} ${yb + 8}Q${cx} ${yb + 120} ${cx + 92} ${yb + 8}L${cx + 50} ${bas - 14}Q${cx} ${yb + 40} ${cx - 50} ${bas - 14}Z" fill="${poil}"/>` + tailles(cx - 86, yb - 4, 172, 66, 60, K, { angle: 70, long: 18, g: S }); break;
    case 'chandail': hab += `<path d="M${cx - 44} ${bas - 14}h88v36q-44 20-88 0Z" fill="${C}" stroke="${K}" stroke-width="4"/>` + tailles(cx - ax, yb + 40, ax * 2, 220, 90, K, { angle: 88, long: 16, ep: 2, g: S, op: 0.5 }); break;
    case 'scaphandre': hab += `<path d="M${cx - 96} ${yb + 40}Q${cx} ${yb - 60} ${cx + 96} ${yb + 40}L${cx + 82} ${yb + 72}Q${cx} ${yb + 100} ${cx - 82} ${yb + 72}Z" fill="${E.papier}" stroke="${K}" stroke-width="6"/>` + [-66, -34, 0, 34, 66].map(d => `<circle cx="${cx + d}" cy="${yb + 62 - Math.abs(d) * 0.18}" r="6" fill="${K}"/>`).join(''); break;
    case 'manteau': hab += `<path d="M${cx - 96} ${yb + 26}L${cx - 44} ${bas - 24}L${cx - 12} ${yb + 150}Z M${cx + 96} ${yb + 26}L${cx + 44} ${bas - 24}L${cx + 12} ${yb + 150}Z" fill="${E.nuit}"/><path d="M${cx - 130} ${yb + 170}h50v44h-50Z" fill="${E.jaune}" stroke="${K}" stroke-width="3" stroke-dasharray="7 6"/>`; break;
    default: hab += `<path d="M${cx - 50} ${yb - 8}L${cx} ${yb + 80}L${cx + 50} ${yb - 8}" fill="${E.craie}" stroke="${K}" stroke-width="5"/>` + boutons(E.jaune, 3);
  }
  /* cheveux arrière, puis avant */
  let ar = '', av = '';
  const mc = tailles(cx - w, haut - 14, w * 2, 44, 14, E.craie, { angle: -20, long: 24, ep: 1.6, g: S + 3, op: 0.5 });
  switch (L.cheveux) {
    case 'court': av = `<path d="${calotte()}Q${cx + w * 0.5} ${haut + 26} ${cx} ${haut + 34}T${cx - w - 8} ${cy - 26}Z" fill="${poil}"/>` + mc; break;
    case 'boucles': av = Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (1.04 + i / 12 * 0.92); return `<circle cx="${cx + Math.cos(a) * w * 1.02}" cy="${cy - 20 + Math.sin(a) * h * 0.86}" r="${21 + (i % 3) * 4}" fill="${poil}"/>`; }).join('') + mc; break;
    case 'chignon': ar = `<circle cx="${cx + 6}" cy="${haut - 24}" r="32" fill="${poil}"/>`; av = `<path d="${calotte(6, cy - 8)}C${cx + w * 0.7} ${haut + 22} ${cx + 8} ${haut + 14} ${cx} ${haut + 16}C${cx - 8} ${haut + 14} ${cx - w * 0.7} ${haut + 22} ${cx - w - 6} ${cy - 8}Z" fill="${poil}"/>` + mc; break;
    case 'long': ar = `<path d="M${cx - w - 14} ${cy - 20}C${cx - w - 20} ${cy - h * 1.4} ${cx + w + 20} ${cy - h * 1.4} ${cx + w + 14} ${cy - 20}L${cx + w + 26} ${yb + 96}H${cx - w - 26}Z" fill="${poil}"/>` + tailles(cx - w - 20, cy, w * 2 + 40, 150, 40, E.craie, { angle: 88, long: 44, ep: 1.6, g: S, op: 0.35 }); av = `<path d="${calotte(12, cy)}C${cx + w * 0.8} ${haut + 40} ${cx + 30} ${haut + 16} ${cx - 14} ${haut + 12}C${cx - w * 0.6} ${haut + 30} ${cx - w} ${haut + 60} ${cx - w - 12} ${cy}Z" fill="${poil}"/>`; break;
    case 'tresses': ar = [-1, 1].map(s => `<path d="M${cx + s * w * 0.9} ${cy + 6}q${s * 46} 40 ${s * 26} 120" stroke="${poil}" stroke-width="26" fill="none" stroke-linecap="round" stroke-dasharray="20 9"/><path d="M${cx + s * (w * 0.9 + 26)} ${cy + 122}l-13 14 h26z" fill="${E.rouge}"/>`).join(''); av = `<path d="${calotte(8, cy - 6)}Q${cx + w * 0.7} ${haut + 40} ${cx} ${haut + 32}Q${cx - w * 0.7} ${haut + 40} ${cx - w - 8} ${cy - 6}Z" fill="${poil}"/>` + mc; break;
    case 'queue': ar = `<path d="M${cx + 30} ${haut + 2}q120-10 92 130q-10-60-60-60Z" fill="${poil}"/>`; av = `<path d="${calotte(6, cy - 12)}Q${cx + 30} ${haut + 20} ${cx - w * 0.4} ${haut + 26}Q${cx - w * 0.9} ${haut + 44} ${cx - w - 6} ${cy - 12}Z" fill="${poil}"/>` + mc; break;
    case 'carre': ar = `<path d="M${cx - w - 16} ${cy + 62}V${cy - 20}C${cx - w - 16} ${cy - h * 1.38} ${cx + w + 16} ${cy - h * 1.38} ${cx + w + 16} ${cy - 20}V${cy + 62}Z" fill="${poil}"/>`; av = `<path d="${calotte(10, cy - 30)}H${cx - w - 10}Z" fill="${poil}"/>` + mc; break;
    case 'gomine': av = `<path d="${calotte(4, cy - 34)}Q${cx + w * 0.6} ${haut + 12} ${cx + 22} ${haut + 20}Q${cx - w * 0.6} ${haut + 16} ${cx - w - 4} ${cy - 34}Z" fill="${poil}"/><path d="M${cx + 20} ${haut + 18}Q${cx - 30} ${haut - 6} ${cx - w + 6} ${cy - 50}M${cx + 26} ${haut + 14}Q${cx + 50} ${haut} ${cx + w - 6} ${cy - 50}" stroke="${E.craie}" stroke-width="3" fill="none" opacity=".7"/>`; break;
    case 'couronne': av = [-1, 1].map(s => `<path d="M${cx + s * (w + 8)} ${cy + 8}q${s * 10}-60 ${s * -16}-72q${s * -4} 40 ${s * -6} 66Z" fill="${poil}" stroke="${K}" stroke-width="3"/>`).join(''); break;
    case 'chauve': av = `<path d="M${cx - w * 0.5} ${haut + 16}q20-12 44-10" stroke="${E.craie}" stroke-width="7" fill="none" stroke-linecap="round"/>`; break;
    case 'meche': av = [-1, 1].map(s => `<path d="M${cx + s * (w + 10)} ${cy + 14}q${s * 14}-66 ${s * -14}-80q${s * -6} 44 ${s * -4} 74Z" fill="${poil}" stroke="${K}" stroke-width="3"/>`).join('') + `<path d="M${cx - 30} ${haut + 6}q20-34 64-22q-30 4-36 24Z" fill="${poil}" stroke="${K}" stroke-width="3"/>`; break;
    case 'bonnet': av = `<path d="${calotte(10, cy - 34)}Z" fill="${E.mer}" stroke="${K}" stroke-width="4"/><path d="M${cx - w - 14} ${cy - 56}Q${cx} ${cy - 84} ${cx + w + 14} ${cy - 56}V${cy - 28}Q${cx} ${cy - 54} ${cx - w - 14} ${cy - 28}Z" fill="${E.craie}" stroke="${K}" stroke-width="4"/>` + tailles(cx - w, cy - 70, w * 2, 26, 22, K, { angle: 88, long: 18, ep: 2, g: S }); break;
    case 'casquette': av = `<path d="M${cx - w - 16} ${cy - 40}C${cx - w - 34} ${haut - 40} ${cx + w + 34} ${haut - 40} ${cx + w + 16} ${cy - 40}Z" fill="${E.nuit}" stroke="${K}" stroke-width="4"/><path d="M${cx - w - 10} ${cy - 44}Q${cx} ${cy - 66} ${cx + w + 10} ${cy - 44}Q${cx} ${cy - 8} ${cx - w - 10} ${cy - 44}Z" fill="${K}"/><circle cx="${cx}" cy="${haut + 6}" r="9" fill="${E.jaune}"/>`; break;
    case 'suroit': av = `<path d="${calotte(4, cy - 44)}Z" fill="${C}" stroke="${K}" stroke-width="4"/><path d="M${cx - w - 48} ${cy - 18}Q${cx - w} ${cy - 66} ${cx} ${cy - 62}T${cx + w + 48} ${cy - 18}Q${cx} ${cy - 58} ${cx - w - 48} ${cy - 18}Z" fill="${C}" stroke="${K}" stroke-width="5"/>`; break;
    case 'melon': av = `<path d="${calotte(2, cy - 48)}Z" fill="${K}"/><path d="M${cx - w - 30} ${cy - 54}Q${cx} ${cy - 26} ${cx + w + 30} ${cy - 54}Q${cx} ${cy - 70} ${cx - w - 30} ${cy - 54}Z" fill="${K}" stroke="${E.gris}" stroke-width="2"/><path d="M${cx - w * 0.6} ${haut + 2}q14-22 40-26" stroke="${E.craie}" stroke-width="5" fill="none"/>`; break;
    case 'chapeau': ar = `<path d="M${cx - w - 6} ${cy + 22}V${cy - 30}H${cx + w + 6}V${cy + 22}Z" fill="${poil}"/>`; av = `<path d="M${cx - w * 0.8} ${cy - 50}L${cx - w * 0.62} ${haut - 40}Q${cx} ${haut - 58} ${cx + w * 0.62} ${haut - 40}L${cx + w * 0.8} ${cy - 50}Z" fill="${C}" stroke="${K}" stroke-width="4"/><path d="M${cx - w - 46} ${cy - 62}Q${cx} ${cy - 14} ${cx + w + 46} ${cy - 62}Q${cx} ${cy - 84} ${cx - w - 46} ${cy - 62}Z" fill="${K}"/><path d="M${cx + 34} ${haut}q60-70 96-26q-40-6-62 34Z" fill="${E.rouge}"/>`; break;
    case 'foulard': av = `<path d="M${cx - w - 14} ${cy + 26}C${cx - w - 26} ${cy - h * 1.4} ${cx + w + 26} ${cy - h * 1.4} ${cx + w + 14} ${cy + 26}Q${cx + w - 4} ${haut + 40} ${cx} ${haut + 30}Q${cx - w + 4} ${haut + 40} ${cx - w - 14} ${cy + 26}Z" fill="${E.rouge}" stroke="${K}" stroke-width="4"/>` + [[-40, -2], [-8, -10], [28, -6], [54, 18], [-62, 26]].map(q => `<circle cx="${cx + q[0]}" cy="${haut + 12 + q[1]}" r="6" fill="${E.craie}"/>`).join('') + `<path d="M${cx - 30} ${haut + 30}q14 14 26 6" stroke="${poil}" stroke-width="10" fill="none"/>`; ar = `<path d="M${cx - w - 10} ${cy + 10}L${cx - 26} ${bas + 34}H${cx + 26}L${cx + w + 10} ${cy + 10}Z" fill="${E.rouge}" stroke="${K}" stroke-width="4"/>`; break;
    case 'voile': ar = `<path d="M${cx - w - 30} ${yb + 90}C${cx - w - 40} ${haut - 90} ${cx + w + 40} ${haut - 90} ${cx + w + 30} ${yb + 90}Z" fill="${K}"/>`; av = `<path d="M${cx - w - 8} ${cy + 50}C${cx - w - 20} ${cy - h * 1.36} ${cx + w + 20} ${cy - h * 1.36} ${cx + w + 8} ${cy + 50}C${cx + w} ${haut + 26} ${cx - w} ${haut + 26} ${cx - w - 8} ${cy + 50}Z" fill="${E.craie}" stroke="${K}" stroke-width="4"/>`; break;
  }
  /* pilosité */
  let ba = '';
  const ym = cy + h * 0.52;
  if (L.barbe === 'moustache') ba = `<path d="M${cx} ${ym - 16}q-22-8-46 12q26 8 46-2q20 10 46 2q-24-20-46-12Z" fill="${poil}"/>`;
  if (L.barbe === 'collier' || L.barbe === 'longue') {
    const lg = L.barbe === 'longue' ? 84 : 18;
    ba = `<path d="M${cx - w - 2} ${cy + 6}Q${cx - w * 0.72} ${cy + 26} ${cx - 34} ${ym - 14}Q${cx} ${ym - 26} ${cx + 34} ${ym - 14}Q${cx + w * 0.72} ${cy + 26} ${cx + w + 2} ${cy + 6}Q${cx + w} ${bas + lg * 0.5} ${cx} ${bas + lg}Q${cx - w} ${bas + lg * 0.5} ${cx - w - 2} ${cy + 6}Z" fill="${poil}"/>` + tailles(cx - w * 0.6, ym + 24, w * 1.2, 26 + lg * 0.6, 26, poil === '#e4e6da' || poil === '#d5d8ce' ? K : E.craie, { angle: 86, long: 26, ep: 1.7, g: S + 1, op: 0.55 });
  }
  const nez = ['q-10 26 4 30', 'q-16 34 6 38', 'q-24 38 4 46q14 2 18-6', 'q-32 40 0 54q20 4 26-8', 'l-26 46q10 12 30 6'][L.nez];
  const yx = cy - 4, dx = w * 0.43;
  const oeil = s => `<g class="oeil" style="transform-origin:${cx + s * dx}px ${yx}px"><path d="M${cx + s * dx - 17} ${yx}q17-17 34 0q-17 13-34 0Z" fill="${E.craie}" stroke="${K}" stroke-width="4"/><circle class="iris" cx="${cx + s * dx}" cy="${yx - 1}" r="6.5" fill="${K}"/></g>`;
  const sourcil = s => `<path class="sourcil s${s < 0 ? 'g' : 'd'}" style="transform-origin:${cx + s * dx}px ${yx - 24}px" d="M${cx + s * dx - 20} ${yx - 22}q20-14 40 0" stroke="${L.peau === 3 || poil === '#eef0e2' ? K : poil}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
  const rides = (p.age > 50 && !L.enfant) ? `<path d="M${cx - 30} ${haut + 40}q30-8 58 0M${cx - 24} ${haut + 54}q24-6 48 0M${cx - dx - 24} ${yx + 20}q14 10 30 6M${cx + dx - 6} ${yx + 26}q16 4 30-6${L.tresvieux ? `M${cx - w + 14} ${cy + 40}q10 20 24 24M${cx - w + 22} ${cy + 24}q12 24 28 26M${cx - 12} ${ym + 26}l-6 14M${cx + 6} ${ym + 28}l4 14` : ''}" stroke="${K}" stroke-width="3" fill="none" stroke-linecap="round"/>` : '';
  let ac = '';
  if (L.cernes) ac += [-1, 1].map(s => `<path d="M${cx + s * dx - 15} ${yx + 15}q15 12 30 0" stroke="${K}" stroke-width="4" fill="none" opacity=".6"/>`).join('');
  if (L.taches) ac += [[-46, 20], [-34, 28], [-24, 19], [24, 22], [36, 30], [-40, 34]].map(q => `<circle cx="${cx + q[0]}" cy="${cy + q[1]}" r="3" fill="${E.rouge}" opacity=".7"/>`).join('');
  if (L.cicatrice) ac += `<path d="M${cx - w + 12} ${cy + 12}l26 30m-22-18l10-8m0 18l10-9" stroke="${K}" stroke-width="4"/>`;
  if (L.lunettes) ac += [-1, 1].map(s => `<circle cx="${cx + s * dx}" cy="${yx}" r="26" fill="${E.craie}" fill-opacity=".22" stroke="${K}" stroke-width="5"/>`).join('') + `<path d="M${cx - dx + 26} ${yx - 4}q${dx - 26}-10 ${2 * dx - 52} 0M${cx - dx - 26} ${yx}L${cx - w} ${yx - 8}M${cx + dx + 26} ${yx}L${cx + w} ${yx - 8}" stroke="${K}" stroke-width="5" fill="none"/>`;
  if (L.pipe) ac += `<path d="M${cx + 14} ${ym + 6}l62 22" stroke="${K}" stroke-width="8"/><path d="M${cx + 66} ${ym + 6}h30l-4 38h-22Z" fill="${E.rouge}" stroke="${K}" stroke-width="4"/>`;
  if (L.cigare) ac += `<path d="M${cx + 14} ${ym + 6}l56 12" stroke="#6b3f22" stroke-width="13" stroke-linecap="round"/><path d="M${cx + 68} ${ym + 17}l10 2" stroke="${E.rouge}" stroke-width="13"/>`;
  if (L.collier) ac += Array.from({ length: 9 }, (_, i) => `<circle cx="${cx - 48 + i * 12}" cy="${bas + 26 + Math.sin(i / 8 * Math.PI) * 26}" r="7" fill="${E.craie}" stroke="${K}" stroke-width="3"/>`).join('');
  if (L.casque) ac += `<path d="M${cx - w - 12} ${cy}C${cx - w - 20} ${cy - h * 1.5} ${cx + w + 20} ${cy - h * 1.5} ${cx + w + 12} ${cy}" stroke="${E.jaune}" stroke-width="10" fill="none"/><rect x="${cx - w - 26}" y="${cy - 26}" width="28" height="54" rx="10" fill="${K}"/><rect x="${cx + w - 2}" y="${cy - 26}" width="28" height="54" rx="10" fill="${K}"/>`;
  if (L.fausse) ac += `<path d="M${cx - w - 2} ${cy + 6}Q${cx - w - 8} ${cy - 30} ${cx - w + 4} ${cy - 44}M${cx + w + 2} ${cy + 6}Q${cx + w + 8} ${cy - 30} ${cx + w - 4} ${cy - 44}" stroke="${E.craie}" stroke-width="4" fill="none"/>`;
  const mouette = L.mouette ? `<g class="mouette"><path d="M${cx + 104} ${yb + 14}q-10-70 40-74q10-40 40-26q20 8 8 24l18 6-20 8q4 60-60 70Z" fill="${E.craie}" stroke="${K}" stroke-width="5"/><path d="M${cx + 118} ${yb - 6}q40 6 60-34q-2 44-52 52Z" fill="${E.gris}"/><circle cx="${cx + 172}" cy="${yb - 72}" r="4" fill="${K}"/><path d="M${cx + 191} ${yb - 64}l20 6-20 7Z" fill="${E.jaune}"/></g>` : '';
  const bouches = `<path class="b neutre" d="M${cx - 20} ${ym}q20 5 40 0" /><path class="b content" d="M${cx - 26} ${ym - 6}q26 28 52 0q-26 10-52 0Z" fill="${E.craie}"/><path class="b fache" d="M${cx - 22} ${ym + 8}q22-20 44 0"/><path class="b mal" d="M${cx - 24} ${ym + 2}q8-10 16 0t16 0t16 0"/><path class="b parle" d="M${cx - 14} ${ym - 4}q14-8 28 0q2 20-14 20t-14-20Z" fill="${K}"/>`;
  return `<svg class="portrait" viewBox="0 0 400 470" role="img" aria-label="${p.nom}, ${p.metier}"><defs><clipPath id="${id}"><path d="${T}"/></clipPath><clipPath id="${id}b"><path d="${corps}"/></clipPath></defs>
<g class="souffle"><g filter="url(#gouge2)">${ar}<path d="M${cx - 32} ${cy + 30}h64v${h + 14}q-32 34-64 0Z" fill="${peau}"/><path d="M${cx - 32} ${bas - 26}q36 30 64-6v26q-30 26-64 10Z" fill="${K}"/>${hab}<g clip-path="url(#${id}b)">${dents(cx + ax * 0.62, yb, 480, 60, K, 420, S, 14)}</g><path d="${corps}" fill="none" stroke="${K}" stroke-width="6"/></g></g>
<g class="tete"><g filter="url(#gouge2)">${[-1, 1].map(s => `<path d="M${cx + s * (w - 3)} ${cy - 14}q${s * 24}-10 ${s * 20} 18t${s * -20} 26Z" fill="${peau}" stroke="${K}" stroke-width="5"/>`).join('')}<path d="${T}" fill="${peau}"/><g clip-path="url(#${id})">${dents(cx + w * 0.72, haut - 20, bas + 10, w * 0.42, K, 420, S + 2, 11)}</g><path d="${T}" fill="none" stroke="${K}" stroke-width="6"/>${rides}<path d="M${cx + 2} ${yx + 4}${nez}" stroke="${K}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${ba}${av}</g>
<g class="traits">${sourcil(-1)}${sourcil(1)}${oeil(-1)}${oeil(1)}<g class="bouches" stroke="${K}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round">${bouches}</g></g>${ac}</g>${mouette}</svg>`;
}

/* ---------- Salle de consultation ---------- */
function salle() {
  let planches = ''; for (let x = 0; x < 1280; x += 92) planches += `<path d="M${x} 0V580" stroke="${E.encre}" stroke-width="5"/>`;
  return `<svg class="decor" viewBox="0 0 1280 720" aria-hidden="true"><defs><clipPath id="vitre"><rect x="52" y="82" width="276" height="246"/></clipPath></defs>
<rect width="1280" height="720" fill="${E.mer}"/><g filter="url(#gouge)">${planches}${tailles(0, 40, 1280, 520, 330, E.encre, { angle: 89, long: 60, g: 21, op: 0.5 })}${tailles(0, 40, 1280, 520, 90, E.papier, { angle: 89, long: 40, ep: 1.6, g: 5, op: 0.3 })}
<path d="M340 90L820 210V560H470Z" fill="${E.papier}" opacity=".13"/></g>
<g clip-path="url(#vitre)"><rect x="50" y="80" width="280" height="250" fill="${E.papier}"/>${tailles(50, 80, 280, 170, 60, E.mer, { angle: 4, long: 60, g: 33, op: 0.55 })}<circle cx="262" cy="130" r="25" fill="${E.jaune}"/>
<path d="M50 262l60-16 40 10 34-40 10 0 6 34 60 6 70 14v70H50Z" fill="${E.nuit}"/><path d="M178 216v-52h14v52Z" fill="${E.craie}"/><path d="M178 186h14v14h-14Z" fill="${E.rouge}"/><path d="M174 164h22l-4-14h-14Z" fill="${E.encre}"/>
<g id="mer"><g class="houle"><path d="M-160 0q23-12 46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0V420H-160Z" fill="${E.encre}"/>${[18, 40, 66, 96, 130, 168, 210].map((y, i) => vagues(y, i % 2 ? E.mer : E.papier, 4 - i * 0.3, 7, 74 + i * 9, 700)).join('')}</g><path class="barque" d="M96-6h60l-12 18h-38Zm28 0v-34l24 28h-24Z" fill="${E.rouge}"/></g></g>
<g filter="url(#gouge2)"><path d="M40 70H340V340H40ZM54 84V326H326V84Z" fill="${E.encre}" fill-rule="evenodd"/><path d="M185 80h9v250h-9zM50 200h280v8H50Z" fill="${E.encre}"/><path d="M28 336h324v16H28Z" fill="${E.papier}"/>
<path d="M34 372h312v10H34Z" fill="${E.encre}"/></g>
<g class="lampe-plafond"><path d="M640 0V52" stroke="${E.encre}" stroke-width="5"/><path d="M596 78q4-30 44-30t44 30Z" fill="${E.jaune}" stroke="${E.encre}" stroke-width="5"/><circle cx="640" cy="82" r="10" fill="${E.craie}"/></g>
</svg>`;
}
function comptoir() {
  return `<svg class="decor comptoir" viewBox="0 0 1280 720" aria-hidden="true"><g filter="url(#gouge)"><path d="M-10 552H1290V730H-10Z" fill="${E.encre}"/><path d="M-10 552H1290V566H-10Z" fill="${E.papier}"/>${tailles(0, 580, 1280, 140, 130, E.mer, { angle: 1, long: 120, ep: 2.4, g: 71, op: 0.75 })}</g></svg>`;
}
function armoire(stock) {
  const ids = Object.keys(ME.ACTIFS);
  const bocal = (k, i) => { const x = 22 + (i % 6) * 58, y = i < 6 ? 24 : 122, n = stock[k], c = ME.ACTIFS[k].teinte, niv = Math.min(1, (n || 0) / 4);
    return n === undefined ? `<path d="M${x + 6} ${y + 66}h34" stroke="${E.mer}" stroke-width="3" stroke-dasharray="4 5"/>` : `<g><rect x="${x + 11}" y="${y}" width="24" height="12" fill="${E.papier}"/><path d="M${x + 4} ${y + 12}h38v56H${x + 4}Z" fill="${E.nuit}" stroke="${E.papier}" stroke-width="3"/><rect x="${x + 7}" y="${y + 65 - 48 * niv}" width="32" height="${48 * niv}" fill="${c}"/><circle cx="${x + 23}" cy="${y + 40}" r="13" fill="${E.craie}"/><text x="${x + 23}" y="${y + 46}" text-anchor="middle" font-size="18" font-family="Londrina Solid" fill="${n ? E.encre : E.rouge}">${n}</text></g>`; };
  return `<svg viewBox="0 0 380 222" aria-hidden="true"><g filter="url(#gouge2)"><rect x="4" y="4" width="372" height="214" fill="${E.encre}" stroke="${E.papier}" stroke-width="5"/><path d="M8 94H372v9H8ZM8 192H372v9H8Z" fill="${E.papier}"/></g>${ids.map(bocal).join('')}</svg>`;
}
/* ---------- Objets ---------- */
const obj = (vb, c) => `<svg viewBox="${vb}" aria-hidden="true"><g filter="url(#gouge2)">${c}</g></svg>`;
const OBJETS = {
  cloche: obj('0 0 110 120', `<path d="M14 100h82v12H14Z" fill="${E.papier}"/><path d="M20 98q0-62 35-64t35 64Z" fill="${E.jaune}" stroke="${E.encre}" stroke-width="4"/><path d="M50 34v-14h10v14" fill="${E.papier}"/><circle cx="55" cy="17" r="9" fill="${E.rouge}"/><path d="M32 88q0-34 14-42" stroke="${E.craie}" stroke-width="6" fill="none" stroke-linecap="round"/>`),
  livret: obj('0 0 110 120', `<path d="M16 14h74l6 6v88H16Z" fill="${E.craie}"/><path d="M12 10h74v96H12Z" fill="${E.rouge}" stroke="${E.papier}" stroke-width="3"/><path d="M26 30h46M26 42h46" stroke="${E.craie}" stroke-width="5"/><path d="M49 58v32m-14-8q14 18 28 0m-20-18h12" stroke="${E.craie}" stroke-width="5" fill="none"/>`),
  almanach: obj('0 0 120 120', `<path d="M60 26q-26-16-54-6v80q28-10 54 6q26-16 54-6V20q-28-10-54 6Z" fill="${E.craie}" stroke="${E.jaune}" stroke-width="6"/><path d="M60 26v80" stroke="${E.encre}" stroke-width="4"/><path d="M18 38q16-4 30 2M18 52q16-4 30 2M18 66q16-4 30 2" stroke="${E.encre}" stroke-width="4" fill="none"/><circle cx="87" cy="56" r="15" fill="${E.mer}"/><path d="M78 56q9-10 18 0q-9 10-18 0Z" fill="${E.craie}"/>`),
  thermo: obj('0 0 60 120', `<path d="M24 12q6-8 12 0v72h-12Z" fill="${E.craie}" stroke="${E.encre}" stroke-width="3"/><circle cx="30" cy="94" r="14" fill="${E.rouge}" stroke="${E.encre}" stroke-width="3"/><path d="M30 92V46" stroke="${E.rouge}" stroke-width="6"/>`),
  tension: obj('0 0 60 120', `<circle cx="30" cy="34" r="25" fill="${E.craie}" stroke="${E.encre}" stroke-width="4"/><path d="M30 34l12-14" stroke="${E.rouge}" stroke-width="4"/><path d="M30 60q-14 14 0 26" stroke="${E.encre}" stroke-width="6" fill="none"/><path d="M18 86h26q4 26-13 28T18 86Z" fill="${E.rouge}"/>`),
  stetho: obj('0 0 60 120', `<path d="M12 8v26q0 20 18 20t18-20V8M30 54v32" stroke="${E.encre}" stroke-width="6" fill="none"/><circle cx="30" cy="98" r="16" fill="${E.jaune}" stroke="${E.encre}" stroke-width="4"/><circle cx="30" cy="98" r="7" fill="${E.craie}"/>`),
  lampe: obj('0 0 60 120', `<path d="M18 54h24v58H18Z" fill="${E.encre}"/><path d="M10 32h40l-8 24H18Z" fill="${E.papier}"/><path d="M10 30L4 6h52l-6 24Z" fill="${E.jaune}"/><path d="M26 68h8v14h-8Z" fill="${E.rouge}"/>`),
  loupe: obj('0 0 60 120', `<circle cx="30" cy="36" r="24" fill="${E.papier}" stroke="${E.encre}" stroke-width="7"/><path d="M18 34q4-12 14-12" stroke="${E.craie}" stroke-width="5" fill="none"/><path d="M25 62h10v50H25Z" fill="${E.rouge}"/>`),
  flacon: (a, b) => `<svg viewBox="0 0 70 110" aria-hidden="true"><path d="M26 6h18v14H26Z" fill="${E.papier}" stroke="${E.encre}" stroke-width="3"/><path d="M28 20h14v18q20 8 20 30v34H8V68q0-22 20-30Z" fill="${E.craie}" stroke="${E.encre}" stroke-width="4"/>${b ? `<path d="M11 66h48v33H11Z" fill="${b}"/>` : ''}${a ? `<path d="M11 78q12-8 24 0t24 0v21H11Z" fill="${a}"/>` : ''}</svg>`
};
/* ---------- Vues d'examen ---------- */
function vueStetho(p) {
  const c = PEAU[p.look.peau], K = E.encre;
  return `<rect width="640" height="400" fill="${E.nuit}"/><g filter="url(#gouge)"><path d="M250-10h140v50q30 40 130 56q70 16 74 110v210H46V206q4-94 74-110q100-16 130-56Z" fill="${c}" stroke="${K}" stroke-width="7"/><path d="M280 44q-20 40-110 62M360 44q20 40 110 62M320 110v180M320 170q-60-14-120 14M320 170q60-14 120 14M320 214q-60-10-116 22M320 214q60-10 116 22M320 258q-54-4-104 28M320 258q54-4 104 28" stroke="${K}" stroke-width="4" fill="none" opacity=".55"/><circle cx="196" cy="222" r="9" fill="${K}" opacity=".5"/><circle cx="444" cy="222" r="9" fill="${K}" opacity=".5"/>${dents(560, 60, 410, 90, K, 660, 5, 16)}</g>`;
}
function motifPeau(etat, x, y, g) {
  const r = hasard(g * 31 + 5); let s = '';
  if (etat === 'saine') return tailles(x - 40, y - 26, 80, 52, 8, E.encre, { angle: 30, long: 12, ep: 0.8, g, op: 0.35 });
  if (etat === 'cercles') for (let i = 0; i < 4; i++) { const a = x - 30 + r() * 60, b = y - 18 + r() * 36; s += `<circle cx="${a}" cy="${b}" r="${8 + r() * 5}" fill="none" stroke="${E.rouge}" stroke-width="4"/><circle cx="${a}" cy="${b}" r="3" fill="${E.rouge}"/>`; }
  if (etat === 'sel') for (let i = 0; i < 9; i++) { const a = x - 34 + r() * 68, b = y - 20 + r() * 40, c = 4 + r() * 5; s += `<path d="M${a} ${b - c}l${c} ${c}l${-c} ${c}l${-c} ${-c}Z" fill="${E.craie}" stroke="${E.encre}" stroke-width="1.6"/>`; }
  if (etat === 'ecailles') for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) s += `<path d="M${x - 38 + i * 15 + (j % 2) * 7} ${y - 22 + j * 11}h15q0 14-7.5 15t-7.5-15Z" fill="${j % 2 ? E.mer : '#7fb0a6'}" stroke="${E.encre}" stroke-width="2"/>`;
  return s;
}
function vueBras(p) {
  const c = PEAU[p.look.peau], K = E.encre;
  return `<rect width="640" height="400" fill="${E.nuit}"/><path d="M0 316H640V400H0Z" fill="${E.mer}"/>${tailles(0, 326, 640, 66, 40, K, { angle: 1, long: 90, g: 12 })}<path d="M-10 120Q180 90 400 140Q450 118 500 128L598 124q22 2 20 14t-20 12l-60 6 74 6q20 6 16 20t-24 12l-70-6 62 18q18 10 10 22t-26 8l-66-20 40 26q12 12 2 22t-24 0l-66-40Q300 300-10 316Z" fill="${c}" stroke="${K}" stroke-width="6"/><path d="M-10 104H70V326H-10Z" fill="${p.look.couleur}" stroke="${K}" stroke-width="6"/>${[[140, 200], [250, 170], [350, 225]].map((q, i) => motifPeau(p.v.peau, q[0], q[1], i + p.nom.length)).join('')}${tailles(80, 250, 330, 40, 40, K, { angle: 78, long: 24, g: 4, op: 0.8 })}`;
}
function vueVisage(p) {
  const c = PEAU[p.look.peau], K = E.encre, g = { rose: '#c96a5c', rouille: '#b4581c', bleue: '#2f5f9a' }[p.v.gorge], l = { rose: '#d98a7a', rouille: '#c98a5c', bleue: '#4a86c0' }[p.v.gorge];
  const pup = x => p.v.yeux === 'etoile' ? `<path d="M${x} 92l7 17 18 1-14 12 5 18-16-10-16 10 5-18-14-12 18-1Z" fill="${E.jaune}" stroke="${K}" stroke-width="3"/>` : `<circle cx="${x}" cy="118" r="13" fill="${K}"/><circle cx="${x + 5}" cy="112" r="4" fill="${E.craie}"/>`;
  const oe = x => `<path d="M${x - 66} 118q66-62 132 0q-66 48-132 0Z" fill="${E.craie}" stroke="${K}" stroke-width="7"/><circle cx="${x}" cy="118" r="30" fill="${E.mer}"/>${pup(x)}<path d="M${x - 70} 66q70-36 140 0" stroke="${K}" stroke-width="13" fill="none"/>`;
  return `<rect width="640" height="400" fill="${c}"/>${dents(560, 0, 400, 120, K, 660, 8, 18)}${oe(190)}${oe(450)}<path d="M320 120q-50 84-14 94h30" stroke="${K}" stroke-width="8" fill="none"/><path d="M190 300q60-60 130-44q70-16 130 44q-40 96-130 96t-130-96Z" fill="${E.rouge}" stroke="${K}" stroke-width="7"/><path d="M216 302q54-36 104-30q50-6 104 30q-34 74-104 74t-104-74Z" fill="${g}"/><path d="M226 298q50-28 94-24t94 24l-8 14q-86-26-172 0Z" fill="${E.craie}"/><path d="M308 296h24q6 26-12 26t-12-26Z" fill="${l}" stroke="${K}" stroke-width="3"/><path d="M252 352q68-52 136 0q-30 28-68 28t-68-28Z" fill="${l}" stroke="${K}" stroke-width="4"/>${p.v.gorge === 'rouille' ? tailles(240, 300, 160, 60, 26, '#6b2d1a', { angle: 40, long: 12, g: 6 }) : ''}`;
}
/* ---------- Paysages (titre, soirs, fins) ---------- */
function paysage(o = {}) {
  const K = E.encre, nuit = o.nuit !== false, ciel = nuit ? E.nuit : E.papier, trait = nuit ? E.mer : E.gris, W = 1280, H = 720;
  const maison = (x, y, s, lum, c = K) => `<path d="M${x} ${y}v${-34 * s}l${22 * s} ${-24 * s} ${22 * s} ${24 * s}v${34 * s}Z" fill="${c}" stroke="${E.papier}" stroke-width="2.5"/><path d="M${x + 14 * s} ${y - 28 * s}h${13 * s}v${14 * s}h${-13 * s}Z" fill="${lum ? E.jaune : E.mer}"/>`;
  return `<svg class="paysage" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="${W}" height="${H}" fill="${ciel}"/>
<g filter="url(#gouge)">${tailles(0, 0, W, 430, 260, trait, { angle: o.tempete ? 28 : 3, long: 130, ep: 3.4, g: 11, op: 0.8 })}${nuit && !o.tempete ? tailles(0, 0, W, 300, 46, E.craie, { angle: 40, long: 9, ep: 2.4, g: 17 }) : ''}</g>
${o.soleil ? `<circle cx="330" cy="350" r="92" fill="${E.jaune}"/>` : ''}
${o.phare === false ? '' : `<g class="faisceau" style="transform-origin:930px 176px"><path d="M930 176L-300 20V330Z" fill="${E.jaune}" opacity="${nuit ? 0.5 : 0.25}"/><path d="M930 176L2100 60V300Z" fill="${E.jaune}" opacity="${nuit ? 0.28 : 0.12}"/></g>`}
<g filter="url(#gouge)"><path d="M560 540L640 470l70-14 60-66 74-10 40-60h96l30 66 80 20 70 74 200 30v80H560Z" fill="${K}"/>${tailles(660, 420, 500, 110, 90, nuit ? E.mer : E.papier, { angle: 32, long: 46, ep: 3, g: 19, op: 0.75 })}
<path d="M906 322l10-124h30l10 124Z" fill="${E.craie}" stroke="${K}" stroke-width="4"/><path d="M910 284h42l3 26h-48ZM914 232h34l2 24h-38Z" fill="${E.rouge}"/><path d="M906 198h50v-8h-50ZM916 190v-26h30v26Z" fill="${K}"/><path d="M921 188v-20h20v20Z" fill="${o.phare === false ? E.mer : E.jaune}"/><path d="M910 164h42l-21-20Z" fill="${E.rouge}"/>
${maison(690, 470, 1.1, o.lumieres !== 0)}${maison(752, 430, 1, o.lumieres > 1)}${maison(1010, 418, 1.1, o.lumieres !== 0)}${maison(1074, 450, 1, o.lumieres > 1)}${maison(812, 402, 0.8, o.lumieres > 1)}${o.usine ? `<path d="M1130 500v-70l34-20v20l34-20v20l34-20v90Z" fill="${E.rouge}" stroke="${K}" stroke-width="4"/><path d="M1206 412v-86h20v86Z" fill="${K}"/><path d="M1216 320q-40-40 10-70t0-80" stroke="${E.papier}" stroke-width="16" fill="none" stroke-linecap="round" opacity=".8"/>` : ''}
${o.puits ? `<path d="M824 500q0-20 44-20t44 20v44h-88Z" fill="${E.papier}" stroke="${K}" stroke-width="5"/><ellipse cx="868" cy="498" rx="42" ry="13" fill="#3f86c4"/><path d="M826 500v-72h84v72M816 430l52-30 52 30Z" fill="none" stroke="${E.papier}" stroke-width="7"/>` : ''}
${o.tombes ? Array.from({ length: 11 }, (_, i) => `<path d="M${610 + i * 52} ${536 - (i % 3) * 15}v-38q14-20 28 0v38Z" fill="${E.papier}" stroke="${K}" stroke-width="4"/><path d="M${624 + i * 52} ${490 - (i % 3) * 15 + 12}v20m-7-13h14" stroke="${K}" stroke-width="3"/>`).join('') : ''}
${o.foule ? Array.from({ length: 15 }, (_, i) => `<path d="M${626 + i * 38} 540q-2-44 13-46t13 46Z" fill="${i % 4 ? K : E.rouge}" stroke="${E.papier}" stroke-width="2"/><circle cx="${639 + i * 38}" cy="484" r="9" fill="${E.papier}"/>${i % 3 ? '' : `<circle cx="${658 + i * 38}" cy="500" r="8" fill="${E.jaune}"/>`}`).join('') : ''}</g>
<g class="houle lente"><path d="M-200 540${'q40-16 80 0t80 0'.repeat(11)}V760H-200Z" fill="${nuit ? K : E.mer}"/>${[566, 592, 624, 660, 700].map((y, i) => vagues(y, i % 2 ? E.papier : (nuit ? E.mer : E.encre), 5 + i, 9 + i, 120 + i * 24, 1600)).join('')}</g>
${o.bateau ? `<g class="navire ${o.bateau}"><path d="M130 548h250l-34 52H166Z" fill="${E.rouge}" stroke="${K}" stroke-width="5"/><path d="M170 548v-46h120v46Z" fill="${E.craie}" stroke="${K}" stroke-width="5"/><path d="M190 516h16v14h-16zM222 516h16v14h-16zM254 516h16v14h-16Z" fill="${K}"/><path d="M226 502v-54h30v54Z" fill="${K}"/><path d="M226 466h30v12h-30Z" fill="${E.jaune}"/></g>` : ''}
${o.barque ? `<g class="navire proche"><path d="M200 590h190l-28 38H228Z" fill="${E.papier}" stroke="${K}" stroke-width="5"/><path d="M288 588q-4-50 14-50t14 50Z" fill="${K}"/><circle cx="302" cy="530" r="13" fill="${E.papier}"/><path d="M318 560l96 58" stroke="${E.jaune}" stroke-width="8"/></g>` : ''}</svg>`;
}
/* ---------- Vignettes d'événements ---------- */
function vignette(id) {
  const K = E.encre, cadre = (c, f = E.mer) => `<svg viewBox="0 0 520 330" aria-hidden="true"><rect width="520" height="330" fill="${f}"/><g filter="url(#gouge)">${tailles(0, 0, 520, 330, 110, K, { angle: 20, long: 70, g: id.length * 3, op: 0.55 })}${c}</g></svg>`;
  return { poele: () => cadre(`<path d="M236 0h48v90h-48Z" fill="${K}"/><path d="M160 90h200v170H160Z" fill="${K}" stroke="${E.papier}" stroke-width="5"/><path d="M190 130h140v90H190Z" fill="${E.jaune}"/><path d="M200 220q20-70 44-40q10-50 34-10q26-20 40 50Z" fill="${E.rouge}"/><path d="M232 176l70-14 10 44-70 14Z" fill="${E.craie}" stroke="${K}" stroke-width="4"/><path d="M170 260l-16 50M350 260l16 50" stroke="${K}" stroke-width="16"/><path d="M0 306h520v24H0Z" fill="${E.papier}"/>`),
    caisse: () => cadre(`<path d="M0 200H520V330H0Z" fill="${E.papier}"/>${vagues(196, E.craie, 8, 12, 90)}<path d="M170 170l190-26 14 110-190 30Z" fill="${E.jaune}" stroke="${K}" stroke-width="6"/><path d="M174 206l192-28M180 244l192-28" stroke="${K}" stroke-width="5"/>${[210, 250, 290].map(x => `<path d="M${x} 158v-40h20v36" fill="${E.craie}" stroke="${K}" stroke-width="4"/>`).join('')}<path d="M400 90h80l-14 20h-52Z" fill="${K}"/><circle cx="440" cy="76" r="8" fill="${E.jaune}"/>`, E.nuit),
    cafe: () => cadre(`<path d="M0 236H520V330H0Z" fill="${K}"/><path d="M0 236H520v12H0Z" fill="${E.papier}"/><path d="M228 0v60M200 86q2-30 28-30t28 30Z" stroke="${K}" stroke-width="5" fill="${E.jaune}"/>${[60, 140, 330, 410].map((x, i) => `<path d="M${x - 14} 236q-4-86 34-88t36 88Z" fill="${[E.rouge, K, E.jaune, E.nuit][i]}" stroke="${K}" stroke-width="5"/><circle cx="${x + 20}" cy="126" r="25" fill="${PEAU[i]}" stroke="${K}" stroke-width="5"/><path d="M${x - 8} 116q28-40 56 0Z" fill="${K}"/><path d="M${x + 50} 212h22v26h-22Z" fill="${E.craie}" stroke="${K}" stroke-width="3"/>`).join('')}<path d="M232 190v46m40-46v46M226 160v40h52v-40" stroke="${E.papier}" stroke-width="8" fill="none"/>`),
    puits: () => cadre(`<path d="M0 250Q260 210 520 250V330H0Z" fill="${K}"/><path d="M170 190q0-30 90-30t90 30v90H170Z" fill="${E.papier}" stroke="${K}" stroke-width="6"/><ellipse cx="260" cy="188" rx="86" ry="22" fill="#3f86c4" stroke="${K}" stroke-width="5"/><path d="M178 184V60M342 184V60M150 66l110-56 110 56Z" fill="${E.rouge}" stroke="${K}" stroke-width="8"/><path d="M230 160q-24-34 6-60M282 160q24-34-4-66" stroke="${E.craie}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M350 250h170v30H350Z" fill="${E.gris}" stroke="${K}" stroke-width="5"/>`, E.nuit),
    enveloppe: () => cadre(`<path d="M0 210H520V330H0Z" fill="${K}"/><path d="M120 120l220-20 12 130-220 22Z" fill="${E.craie}" stroke="${K}" stroke-width="6"/><path d="M120 120l122 80 98-100" fill="none" stroke="${K}" stroke-width="6"/><circle cx="240" cy="190" r="24" fill="${E.rouge}" stroke="${K}" stroke-width="4"/><path d="M340 60h150v36l-40 50-30-6-24 40-20-8 14-44-50-20Z" fill="${PEAU[0]}" stroke="${K}" stroke-width="6"/><path d="M420 40h110v70h-60Z" fill="${E.jaune}" stroke="${K}" stroke-width="6"/><path d="M60 270l130-30" stroke="${E.jaune}" stroke-width="12"/>`),
    tempete: () => cadre(`${tailles(0, 0, 520, 330, 160, E.papier, { angle: 60, long: 40, g: 3, op: 0.7 })}<path d="M330 330l24-230h50l24 230Z" fill="${E.papier}" stroke="${K}" stroke-width="6"/><path d="M344 210h70l6 50h-82Z" fill="${E.rouge}"/><path d="M350 100h58V60h-58ZM342 60h74l-37-34Z" fill="${K}"/>${vagues(250, K, 34, 40, 190)}${vagues(290, K, 50, 30, 150)}${vagues(270, E.craie, 6, 34, 170)}<path d="M90 214l92 26-26 30-60-14Z" fill="${E.rouge}" stroke="${K}" stroke-width="5"/>`, E.nuit) }[id]();
}
const FOND_FIN = { verite: { nuit: false, soleil: 1, puits: 1, lumieres: 2 }, rester: { lumieres: 2, foule: 1 }, releve: { nuit: false, soleil: 1, bateau: 'part' }, complice: { usine: 1, lumieres: 1 }, revoque: { nuit: false, bateau: 'arrive' }, chasse: { foule: 1, barque: 1 }, ruine: { phare: false, lumieres: 0, tempete: 1 }, cimetiere: { tombes: 1, tempete: 1, lumieres: 1 } };
/* ---------- Emblèmes de l'almanach ---------- */
function embleme(id) {
  const K = E.encre, R = E.rouge, c = { casiers: `<path d="M20 100q0-60 70-60t70 60Z" fill="none" stroke="${K}" stroke-width="7"/><path d="M50 50v50M90 40v60M130 50v50M26 76h130" stroke="${K}" stroke-width="5"/><path d="M70 96q-20-30 8-34l6 14 8-14q24 8 2 36Z" fill="${R}"/>`,
    rouille: `<path d="M40 20h20v86H40ZM60 34h70v16H60ZM60 76h70v16H60Z" fill="#b4581c" stroke="${K}" stroke-width="5"/>${tailles(44, 24, 80, 80, 26, K, { angle: 50, long: 10, g: 2 })}`,
    sifflet: `<path d="M30 60h90q30 0 30 26t-30 24q-28 0-30-32H30Z" fill="${E.jaune}" stroke="${K}" stroke-width="6"/><path d="M60 44V14l26-6v28" stroke="${K}" stroke-width="6" fill="none"/><circle cx="54" cy="45" r="8" fill="${K}"/><circle cx="80" cy="38" r="8" fill="${K}"/>`,
    terre: `<path d="M10 92q40-24 80 0t80 0v20H10Z" fill="${E.mer}"/><path d="M66 14h34v44l36 14v14H66Z" fill="${K}"/><path d="M20 40q20-20 0-34M150 50q-16-20 4-34" stroke="${R}" stroke-width="6" fill="none"/>`,
    brume: `<path d="M84 14v40q-46-4-50 50q40 14 46-20M96 14v40q46-4 50 50q-40 14-46-20" fill="${E.gris}" stroke="${K}" stroke-width="6"/><path d="M8 60q20-14 40 0t40 0 40 0 40 0M8 84q20-14 40 0t40 0 40 0 40 0" stroke="${E.craie}" stroke-width="8" fill="none"/>`,
    sale: `<path d="M90 108q-66-44-52-76t52-4q38-28 52 4t-52 76Z" fill="${R}" stroke="${K}" stroke-width="6"/>${motifPeau('sel', 90, 54, 4)}`,
    langue: `<path d="M30 30q60-26 120 0q-10 30-24 32v26q-36 40-72 0V62Q40 60 30 30Z" fill="#4a86c0" stroke="${K}" stroke-width="6"/><path d="M90 50v44" stroke="${K}" stroke-width="5"/>`,
    ecaille: `<path d="M20 62q60-60 110-6l34-26v68l-34-28q-50 52-110-8Z" fill="${E.mer}" stroke="${K}" stroke-width="6"/>${motifPeau('ecailles', 88, 62, 3)}<circle cx="44" cy="56" r="6" fill="${E.craie}"/>`,
    berlue: `<path d="M10 62q80-76 160 0q-80 68-160 0Z" fill="${E.craie}" stroke="${K}" stroke-width="7"/><path d="M90 28l9 23 25 2-19 16 6 25-21-14-21 14 6-25-19-16 25-2Z" fill="${E.jaune}" stroke="${K}" stroke-width="4"/>`,
    grippe: `<path d="M20 72h130l-20 32H40Z" fill="${R}" stroke="${K}" stroke-width="6"/><path d="M50 72V46h54v26" fill="${E.craie}" stroke="${K}" stroke-width="6"/><path d="M128 50q14-10 22 0t22-4M128 34q12-10 20 0t20-4" stroke="${K}" stroke-width="6" fill="none"/>` }[id];
  return `<svg viewBox="0 0 180 120" aria-hidden="true"><g filter="url(#gouge2)">${c}</g></svg>`;
}
ME.dessin = { E, PEAU, DEFS, portrait, salle, comptoir, armoire, OBJETS, vueStetho, vueBras, vueVisage, motifPeau, paysage, vignette, embleme, FOND_FIN };
})();
