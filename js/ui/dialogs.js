// Fenêtres : menu de départ, briefing, pause, bilan de service, notifications
import { S } from '../core/state.js';
import { DIFFS, VERSION } from '../core/config.js';
import { emit, on } from '../core/events.js';
import { esc, store } from '../core/util.js';
import { AIRPORTS, AIRPORT_LIST } from '../data/airports.js';
import { rating } from '../sim/scoring.js';
import { setPause } from '../core/control.js';
import { $ } from './dom.js';

const pick = { airport: store.get('tsc.ap', 'LFMN'), diff: store.get('tsc.diff', 'normal') };
export function openDialog(html, closable = true) { $('dialog').innerHTML = html; $('modal').dataset.closable = closable ? '1' : ''; $('modal').classList.add('show'); $('dialog').scrollTop = 0; }
export const closeDialog = () => $('modal').classList.remove('show');
export function toast(msg, btn, fn) {
  const t = $('toast'); $('toastMsg').textContent = msg; const b = $('toastBtn'); b.hidden = !btn; b.textContent = btn || '';
  b.onclick = () => { fn && fn(); t.hidden = true; }; t.hidden = false; clearTimeout(toast.h);
  if (!btn) toast.h = setTimeout(() => { t.hidden = true; }, 3200);
}
const bestKey = () => `${pick.airport}-${pick.diff}`;

export function showMenu() {
  S.phase = S.phase === 'play' ? 'play' : S.phase; const best = store.get('tsc.best', {});
  openDialog(`<div class="menu"><div class="logoRow"><img src="icon-192.png" width="44" height="44" alt=""><div><h2>Talco<span>Sky</span>Control</h2><p class="muted">Simulateur de contrôle aérien · Approche &amp; Tour</p></div></div>
  <h3>Aéroport</h3><div class="cards">${AIRPORT_LIST.map(a => `<button class="card${a.icao === pick.airport ? ' sel' : ''}" data-act="ap" data-v="${a.icao}"><b>${esc(a.city)} · ${a.icao}</b><small>${esc(a.blurb)}</small><i>${Object.keys(a.runways).length / 2} pistes · meilleur : ${best[a.icao + '-' + pick.diff] ?? '—'}</i></button>`).join('')}</div>
  <h3>Niveau</h3><div class="seg">${Object.values(DIFFS).map(d => `<button class="${d.id === pick.diff ? 'on' : ''}" data-act="df" data-v="${d.id}"><b>${d.label}</b><small>${esc(d.blurb)}</small></button>`).join('')}</div>
  <div class="actions"><button data-act="brief">Briefing</button><button class="primary" data-act="start">Prendre le service</button></div>
  <p class="tiny muted">v${VERSION} · Simulation pédagogique. Les pistes, longueurs et points d’approche proviennent de l’AIP France ; les autres positions sont approchées. Ne pas utiliser pour la navigation réelle.</p></div>`, false);
}
export function showBriefing(back) {
  openDialog(`<h2>Briefing du contrôleur</h2>
  <h3>Votre rôle</h3><p>Vous tenez l’<b>Approche et la Tour</b> : accueillir les arrivées à l’entrée du secteur, les amener sur l’axe d’approche, autoriser l’atterrissage, puis faire décoller les départs et les transférer au Centre.</p>
  <h3>Flux d’une arrivée</h3><ol><li><b>☎ Contact</b> : accepter l’appel radio (clignotant) dans les 60 s.</li><li><b>Descente et vitesse</b> : les avions gardent leur niveau tant que vous ne les descendez pas. 250 kt maximum sous 10 000 ft.</li><li><b>Vecteurs</b> : cap à gauche/droite pour les placer à 20–30° de l’axe, à moins de 15 NM.</li><li><b>↘ Approche</b> : autorisation ILS/RNP. L’avion capte l’axe s’il l’intercepte à moins de 45°, puis le plan de descente en venant d’en dessous.</li><li><b>▣ Atterrir</b> avant 1,2 NM, sinon remise de gaz. Piste occupée ou approche instable : remise de gaz automatique.</li></ol>
  <h3>Flux d’un départ</h3><p><b>↦ Aligner</b> (piste libre), <b>⇧ Décoller</b>, monter vers le niveau de sortie, puis <b>⇢ Transfert</b> près de la limite du secteur, au niveau demandé.</p>
  <h3>Règles</h3><ul><li>Séparation radar : <b>3 NM ou 1000 ft</b>. Le STCA signale les conflits prévus (orange) et réels (rouge).</li><li>Turbulence de sillage en finale : 4 à 8 NM selon les catégories (J/H/M/L).</li><li>Aucune descente sous le minimum de sécurité hors approche.</li><li><b>Readback</b> : écoutez le collationnement du pilote. ✓ s’il est correct, ✗ pour corriger une erreur (cap, niveau, piste). Une erreur validée coûte cher.</li><li>Le vent peut basculer : changez de configuration de pistes (onglet Infos) quand c’est recommandé.</li></ul>
  <h3>Saisie rapide</h3><p>Barre sur le radar (cap ±10°, niveau ±1000 ft, action contextuelle) ou phrase libre dans l’onglet Radio : <i>« AFR1234 tournez à gauche cap 270 »</i>, <i>« descendez niveau 80 »</i>, <i>« vitesse 210 »</i>, <i>« direct MUS »</i>, <i>« autorisé approche ILS 04R »</i>, <i>« autorisé atterrissage 04R »</i>, <i>« attente MUS »</i>.</p>
  <h3>Points</h3><p>+100 atterrissage · +80 départ transféré · −50 perte de séparation · −30 sillage · −20 remise de gaz · −60/−80 aéronef perdu · collision = fin de partie.</p>
  <div class="actions"><button class="primary" data-act="${back}">${back === 'menu' ? 'Retour' : 'Reprendre'}</button></div>`);
}
export function showPause() {
  setPause(true);
  openDialog(`<h2>Pause</h2><div class="actions col"><button class="primary" data-act="resume">Reprendre</button><button data-act="brief-p">Briefing</button><button data-act="menu">Quitter vers le menu</button></div>`);
}
function debrief() {
  const o = S.over, st = S.stats, stars = rating(), k = `${S.airport.icao}-${S.diff.id}`, best = store.get('tsc.best', {});
  const isBest = Math.round(S.score) > (best[k] ?? -Infinity); if (isBest) { best[k] = Math.round(S.score); store.set('tsc.best', best); }
  const title = o.reason === 'collision' ? 'Collision en vol' : o.reason === 'score' ? 'Service interrompu' : 'Fin de service';
  openDialog(`<h2>${title}</h2><p class="${o.reason === 'shift' ? '' : 'bad'}">${o.reason === 'collision' ? `Collision entre ${esc(o.detail)}.` : esc(o.detail)}</p>
  <div class="stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div><div class="bigScore">${Math.round(S.score)} pts${isBest ? ' · nouveau record' : ''}</div>
  <div class="kv">${[['Atterrissages', st.landed], ['Départs transférés', st.departed], ['Instructions', st.handled], ['Pertes de séparation', st.los], ['Sillage', st.wake], ['Remises de gaz', st.ga], ['Readbacks justes', st.rbOk], ['Erreurs de readback non corrigées', st.rbBad + st.rbMiss], ['Transferts manqués', st.missed]].map(r => `<span>${r[0]}</span><span>${r[1]}</span>`).join('')}</div>
  <div class="actions"><button data-act="menu">Menu</button><button class="primary" data-act="replay">Rejouer</button></div>`, false);
}
export function initDialogs() {
  $('modal').addEventListener('click', e => {
    if (e.target === $('modal') && $('modal').dataset.closable) { closeDialog(); if (S.paused) setPause(false); return; }
    const b = e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act, v = b.dataset.v;
    if (a === 'ap') { pick.airport = v; showMenu(); }
    else if (a === 'df') { pick.diff = v; showMenu(); }
    else if (a === 'brief') showBriefing('menu');
    else if (a === 'brief-p') showBriefing('pause');
    else if (a === 'menu') { S.phase = 'menu'; showMenu(); }
    else if (a === 'pause') showPause();
    else if (a === 'resume') { closeDialog(); setPause(false); }
    else if (a === 'start') { store.set('tsc.ap', pick.airport); store.set('tsc.diff', pick.diff); closeDialog(); emit('start', { airport: AIRPORTS[pick.airport], diff: DIFFS[pick.diff] }); }
    else if (a === 'replay') { closeDialog(); emit('start', { airport: S.airport, diff: S.diff }); }
  });
  on('over', debrief);
}
