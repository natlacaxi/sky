// Occupation des pistes (par piste physique) et configurations
import { S } from '../core/state.js';
import { emit } from '../core/events.js';
import * as radio from '../atc/radio.js';
import { vec } from './geo.js';
export const pairOf = id => S.airport.runways[id].pair;
export function initRunways() {
  S.rwy = {};
  for (const id in S.airport.runways) S.rwy[pairOf(id)] = { by: null, since: 0 };
}
export const busy = id => !!S.rwy[pairOf(id)]?.by;
export const occupant = id => S.rwy[pairOf(id)]?.by;
export const occupy = (id, f) => { S.rwy[pairOf(id)] = { by: f.id, since: S.t }; };
export function release(id, f) {
  const r = S.rwy[pairOf(id)];
  if (r && r.by === f.id) S.rwy[pairOf(id)] = { by: null, since: S.t };
}
export const cfg = () => S.airport.configs.find(c => c.id === S.cfgId);
/** Point d'attente : un peu avant le seuil, dans l'axe */
export function holdPoint(rw) {
  const u = vec(rw.hdg);
  return { x: rw.thr.x - u.x * 0.18, y: rw.thr.y - u.y * 0.18 };
}
export function landingRwyFor(side) { const l = cfg().land; return l[Math.min(side === 'S' ? 1 : 0, l.length - 1)]; }
export function depRwyNext() { const d = cfg().dep; return d[S.rrDep++ % d.length]; }
export function setConfig(id) {
  const c = S.airport.configs.find(x => x.id === id); if (!c || id === S.cfgId) return;
  S.cfgId = id; S.advice = null;
  S.flights.forEach(f => {
    if (f.kind === 'ARR' && !f.appr && f.phase !== 'LAND') f.rwy = landingRwyFor(f.side);
    if (f.kind === 'DEP' && f.phase === 'DEPQ') {
      f.rwy = depRwyNext(); const rw = S.airport.runways[f.rwy], p = holdPoint(rw);
      Object.assign(f, { x: p.x, y: p.y, hdg: rw.hdg, tgtHdg: rw.hdg, alt: rw.elev });
    }
  });
  radio.sys(`Configuration de pistes : ${c.name}. Atterrissages ${c.land.join(' / ')}, décollages ${c.dep.join(' / ')}.`);
  emit('config'); emit('flightsChanged');
}
