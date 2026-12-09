// Phraséologie française : instructions du contrôleur
import { S } from '../core/state.js';
import { hdg3 } from '../core/util.js';
export const altSay = ft => (ft >= S.airport.ta ? `niveau ${Math.round(ft / 100)}` : `${Math.round(ft)} pieds`);
export const windSay = () => `vent ${hdg3(S.wx.dir)} degrés ${S.wx.kt} nœuds`;
export function say(f, c) {
  const k = f.call, A = S.airport;
  switch (c.type) {
    case 'ACCEPT': return `${k}, ${A.appName}, identifié radar.`;
    case 'HDG': return `${k}, ${c.dir === 'L' ? 'tournez à gauche' : c.dir === 'R' ? 'tournez à droite' : 'volez'} cap ${hdg3(c.hdg)}.`;
    case 'ALT': return `${k}, ${c.ft < f.alt - 50 ? 'descendez' : c.ft > f.alt + 50 ? 'montez' : 'maintenez'} ${altSay(c.ft)}.`;
    case 'SPD': return `${k}, ${c.kt < f.ias ? 'réduisez' : 'maintenez'} ${c.kt} nœuds.`;
    case 'CANCELSPD': return `${k}, vitesse libre.`;
    case 'DCT': return `${k}, direct ${c.fix}.`;
    case 'ORBIT': return `${k}, faites un 360 à droite.`;
    case 'HOLD': return `${k}, attente au point ${c.fix}.`;
    case 'RESUME': return `${k}, reprenez votre navigation.`;
    case 'ILS': return `${k}, autorisé approche ${S.airport.runways[c.rwy].app} piste ${c.rwy}.`;
    case 'LAND': return `${k}, piste ${c.rwy}, ${windSay()}, autorisé atterrissage.`;
    case 'GOAROUND': return `${k}, remise de gaz.`;
    case 'LINEUP': return `${k}, alignez-vous et attendez piste ${c.rwy}.`;
    case 'TAKEOFF': return `${k}, piste ${c.rwy}, ${windSay()}, autorisé décollage.`;
    case 'HANDOFF': return `${k}, contactez ${A.ctrName}, au revoir.`;
    default: return `${k}.`;
  }
}
