// Orchestration de la simulation : un pas de temps complet
import { S } from '../core/state.js';
import { T } from '../core/config.js';
import { emit } from '../core/events.js';
import { dist } from './geo.js';
import { stepFlight } from './flight.js';
import { updateTraffic, resetCalls } from './traffic.js';
import { updateSeparation, resetSeparation } from './separation.js';
import { initWeather, updateWeather } from './weather.js';
import { initRunways, release } from './runways.js';
import { award, endGame } from './scoring.js';
import { removeFlight } from './registry.js';
import { resetState } from '../core/state.js';
import { resolve } from '../atc/commands.js';
import * as radio from '../atc/radio.js';

export function startGame(airport, diff) {
  resetState(airport, diff); resetCalls(); resetSeparation();
  initWeather(); initRunways();
  radio.sys(`Prise de service ${airport.name} (${airport.icao}). ${diff.label}, ${Math.round(diff.duration / 60)} min.`);
  radio.sys(`Vent ${S.wx.dir}°/${S.wx.kt} kt, QNH ${S.wx.qnh}, information ${S.wx.info}.`);
  emit('started');
}

function lifecycle(f) {
  const A = S.airport;
  if (f.releaseAt && S.t >= f.releaseAt) { release(f.rwy, f); f.releaseAt = null; }
  if (f.removeAt && S.t >= f.removeAt) { removeFlight(f); return; }
  if (f.contact === 'new' && S.t > f.acceptBy) { f.contact = 'mine'; award(-10, 'appel radio non accepté à temps', f); emit('flightsChanged'); }
  if (f.pending && S.t - f.pending.t > T.readbackSec) resolve(f, 'timeout');
  if (f.phase === 'DEPQ' || f.phase === 'LINEUP') {
    const w = S.t - f.born;
    if (w > T.depWaitSec * (1 + (f.delayHits || 0))) { f.delayHits = (f.delayHits || 0) + 1; S.stats.delay++; award(-10, 'départ en attente trop longtemps', f); }
    return;
  }
  const d = dist(f, A.arp);
  if (f.kind === 'ARR' && f.phase === 'ENR' && d < 35) f.phase = 'APP';
  if (f.kind === 'DEP' && f.contact !== 'gone' && d > A.tmaNm + 6) {
    S.stats.missed++; award(-60, 'quitte le secteur sans transfert', f); removeFlight(f);
  }
  if (f.kind === 'ARR' && f.phase !== 'LAND' && d > A.range * 1.6) {
    S.stats.missed++; award(-80, 'arrivée sortie de la zone de contrôle', f); removeFlight(f);
  }
}

export function tick(dt) {
  if (S.phase !== 'play') return;
  S.t += dt;
  updateWeather(dt); updateTraffic(dt);
  for (const f of S.flights.slice()) { stepFlight(f, dt); lifecycle(f); }
  updateSeparation();
  if (S.score < -400) endGame('score', 'Trop d’infractions : relevé de vos fonctions.');
  else if (S.t >= S.diff.duration) endGame('shift', 'Fin de service.');
}
