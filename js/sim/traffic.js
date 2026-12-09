// Génération du trafic : arrivées aux points d'entrée, départs au point d'attente
import { S } from '../core/state.js';
import { TYPES } from '../data/aircraft.js';
import { AIRLINES } from '../data/airlines.js';
import { pick, rint, rnd, wpick } from '../core/util.js';
import { bearing, dist } from './geo.js';
import { createFlight } from './flight.js';
import { addFlight } from './registry.js';
import { cfg, depRwyNext, holdPoint, landingRwyFor } from './runways.js';
import * as radio from '../atc/radio.js';
import { emit } from '../core/events.js';

const used = new Set();
function makeCall(code) {
  for (let i = 0; i < 20; i++) {
    const c = code + (Math.random() < 0.55 ? rint(100, 9999) : `${rint(10, 99)}${String.fromCharCode(65 + rint(0, 25))}${String.fromCharCode(65 + rint(0, 25))}`);
    if (!used.has(c) && !S.flights.some(f => f.call === c)) { used.add(c); return c; }
  }
  return code + rint(1000, 9999);
}
const expo = mean => Math.max(mean * 0.4, Math.min(mean * 2.2, -mean * Math.log(1 - Math.random())));

function airline() {
  const A = S.airport, code = wpick(Object.keys(A.airlines), c => A.airlines[c]);
  return { code, type: pick(AIRLINES[code].types) };
}
export function spawnArrival() {
  const A = S.airport, list = A.entries.filter(e => !e.flow || e.flow === S.cfgId);
  const e = wpick(list, x => x.w), fx = A.fixes[e.fix];
  if (S.flights.some(f => f.contact !== 'gone' && dist(f, fx) < 8 && Math.abs(f.alt - e.alt) < 2500)) return false;
  const al = airline(), first = A.fixes[e.route[0]] || A.arp, alt = e.alt + rint(-1, 1) * 1000;
  const f = createFlight({
    call: makeCall(al.code), airline: al.code, type: al.type, kind: 'ARR', x: fx.x, y: fx.y,
    hdg: bearing(fx, first), alt, ias: e.ias, tgtAlt: alt, tgtIas: e.ias, mode: 'LNAV', lnav: [...e.route],
    acceptBy: S.t + 60, side: e.side, rwy: landingRwyFor(e.side), from: pick(e.from), entry: e.fix
  });
  addFlight(f); emit('newcontact');
  radio.pilot(f, `${A.appName}, bonjour, niveau ${Math.round(alt / 100)}, point ${e.fix}, information ${S.wx.info}`);
  return true;
}
export function spawnDeparture() {
  const A = S.airport, queued = S.flights.filter(f => f.phase === 'DEPQ' || f.phase === 'LINEUP');
  if (queued.length >= cfg().dep.length * 2) return false;
  const rid = depRwyNext(), rw = A.runways[rid], p = holdPoint(rw), al = airline(), ex = wpick(A.exits, x => x.w);
  const f = createFlight({
    call: makeCall(al.code), airline: al.code, type: al.type, kind: 'DEP', phase: 'DEPQ', contact: 'mine',
    x: p.x, y: p.y, hdg: rw.hdg, alt: rw.elev, ias: 0, tgtAlt: A.initAlt, tgtIas: 220, tgtHdg: rw.hdg,
    rwy: rid, exit: ex.fix, to: pick(ex.dest), from: A.icao
  });
  f.gs = 0; addFlight(f);
  radio.log(`<b>${f.call}</b> prêt au départ piste ${rid} (${f.type}, vers ${f.to} via ${ex.fix})`, 'sys');
  return true;
}
export function updateTraffic(dt) {
  const d = S.diff, A = S.airport, ramp = 1 + 0.5 * Math.min(1, S.t / (d.duration * 0.6));
  S.sp.a -= dt; if (S.sp.a <= 0) S.sp.a = spawnArrival() ? expo(3600 / (d.arr * A.tf * ramp)) : 8;
  S.sp.d -= dt; if (S.sp.d <= 0) S.sp.d = spawnDeparture() ? expo(3600 / (d.dep * A.tf * ramp)) : 15;
}
export const resetCalls = () => used.clear();
