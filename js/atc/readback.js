// Collationnement du pilote : peut contenir une erreur (plus ou moins fréquente selon la difficulté)
import { S } from '../core/state.js';
import { norm360, pick } from '../core/util.js';
import { altSay } from './phraseology.js';
import { hdg3 } from '../core/util.js';

const RISKY = ['HDG', 'ALT', 'SPD', 'ILS', 'LAND', 'TAKEOFF', 'LINEUP'];
function otherRwy(id, list) { const o = list.filter(r => r !== id); return o.length ? pick(o) : null; }
function mutate(f, c) {
  const m = { ...c }, cfg = S.airport.configs.find(x => x.id === S.cfgId);
  if (c.type === 'HDG') m.hdg = norm360(c.hdg + pick([-30, -20, -10, 10, 20, 30]));
  else if (c.type === 'ALT') m.ft = Math.max(1000, c.ft + pick([-2000, -1000, 1000, 2000]));
  else if (c.type === 'SPD') m.kt = c.kt + pick([-30, -20, 20, 30]);
  else if (c.type === 'ILS' || c.type === 'LAND') { const o = otherRwy(c.rwy, cfg.land); if (!o) return null; m.rwy = o; }
  else { const o = otherRwy(c.rwy, cfg.dep); if (!o) return null; m.rwy = o; }
  return m;
}
export function readbackText(f, c) {
  const k = f.call;
  switch (c.type) {
    case 'ACCEPT': return `${S.airport.appName}, ${k}, bonjour.`;
    case 'HDG': return `${c.dir === 'L' ? 'à gauche' : c.dir === 'R' ? 'à droite' : ''} cap ${hdg3(c.hdg)}, ${k}`.trim();
    case 'ALT': return `${altSay(c.ft)}, ${k}`;
    case 'SPD': return `${c.kt} nœuds, ${k}`;
    case 'CANCELSPD': return `vitesse libre, ${k}`;
    case 'DCT': return `direct ${c.fix}, ${k}`;
    case 'ORBIT': return `360 à droite, ${k}`;
    case 'HOLD': return `attente au point ${c.fix}, ${k}`;
    case 'RESUME': return `reprenons la navigation, ${k}`;
    case 'ILS': return `autorisé approche ${S.airport.runways[c.rwy].app} piste ${c.rwy}, ${k}`;
    case 'LAND': return `autorisé atterrissage piste ${c.rwy}, ${k}`;
    case 'GOAROUND': return `remise de gaz, ${k}`;
    case 'LINEUP': return `on s'aligne et on attend piste ${c.rwy}, ${k}`;
    case 'TAKEOFF': return `autorisé décollage piste ${c.rwy}, ${k}`;
    case 'HANDOFF': return `on contacte ${S.airport.ctrName}, au revoir, ${k}`;
    default: return k;
  }
}
export function readback(f, c) {
  let applied = c, wrong = false;
  if (RISKY.includes(c.type) && Math.random() < S.diff.err) {
    const m = mutate(f, c); if (m) { applied = m; wrong = true; }
  }
  return { applied, wrong, text: readbackText(f, applied) };
}
