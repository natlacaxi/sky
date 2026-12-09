// État global du jeu (une seule source de vérité)
import { DIFFS } from './config.js';
export const S = {
  phase: 'menu',            // menu | play | over
  paused: false, speed: 2, t: 0, startClock: 8 * 3600,
  airport: null, diff: DIFFS.normal,
  flights: [], selected: null, uid: 1,
  score: 0, stats: {},
  cfgId: null, wx: {}, wxT: 0, rwy: {},
  sp: { a: 5, d: 20 }, rrDep: 0,
  los: new Set(), wakeSeen: new Set(), stca: [],
  msgs: [], lastSpoken: '', over: null, advice: null
};
export function resetState(airport, diff) {
  Object.assign(S, {
    phase: 'play', paused: false, speed: diff.speed, t: 0, startClock: 7.5 * 3600 + Math.floor(Math.random() * 3600),
    airport, diff, flights: [], selected: null, uid: 1, score: 0,
    stats: { landed: 0, departed: 0, handled: 0, accepted: 0, los: 0, wake: 0, ga: 0, rbOk: 0, rbBad: 0, rbMiss: 0, missed: 0, delay: 0 },
    cfgId: null, wx: {}, wxT: 0, rwy: {}, sp: { a: 4, d: 25 }, rrDep: 0,
    los: new Set(), wakeSeen: new Set(), stca: [], msgs: [], lastSpoken: '', over: null, advice: null
  });
}
