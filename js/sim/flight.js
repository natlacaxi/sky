// Création des vols et dynamique de vol (virage, montée/descente, vitesse, déplacement avec vent)
import { S } from '../core/state.js';
import { TYPES } from '../data/aircraft.js';
import { AIRLINES } from '../data/airlines.js';
import { angDiff, clamp, deg, norm360, rad } from '../core/util.js';
import { windVec } from './weather.js';
import { ilsStep, landingRollStep, lnavHeading, rollStep } from './navigation.js';

export function createFlight(o) {
  const tp = TYPES[o.type], num = o.call.replace(/^[A-Z]{3}/, '');
  return {
    id: S.uid++, trail: [], trailT: 0, mode: 'HDG', phase: 'ENR', contact: 'new', lnav: [],
    dir: null, appr: null, landClr: false, pending: null, born: S.t, vs: 0, gs: o.ias, glide: null, ilsIas: null,
    tgtHdg: o.hdg, tgtAlt: o.alt, tgtIas: o.ias, vx: 0, vy: 0, wake: tp.wake,
    callSpoken: `${AIRLINES[o.airline].call} ${num.split('').join(' ')}`, ...o
  };
}

const tasOf = f => f.ias * (1 + f.alt / 1000 * 0.016);

export function stepFlight(f, dt) {
  if (f.phase === 'DEPQ' || f.phase === 'LINEUP') return;
  if (f.phase === 'ROLL') return rollStep(f, dt);
  if (f.phase === 'LAND') return landingRollStep(f, dt);
  const tp = TYPES[f.type], A = S.airport;

  // départ : suit sa SID (cap vers le point de sortie) tant qu'il n'est pas vectorisé
  if (f.kind === 'DEP' && f.phase === 'CLB' && !f.vectored && f.mode === 'HDG' && f.alt > A.elev + 1500) { f.mode = 'LNAV'; f.lnav = [f.exit]; }

  // --- guidage latéral
  let desired = f.tgtHdg;
  if (f.mode === 'ILS') desired = ilsStep(f).hdg;
  else if (f.mode === 'LNAV') { const h = lnavHeading(f); if (h != null) desired = h; }
  const rate = tp.turn * dt;
  if (f.mode === 'ORBIT') f.hdg = norm360(f.hdg + rate);
  else if (f.dir && f.mode === 'HDG') {
    const rem = f.dir === 'R' ? norm360(desired - f.hdg) : norm360(f.hdg - desired), s = Math.min(rate, rem);
    f.hdg = norm360(f.hdg + (f.dir === 'R' ? s : -s));
    if (rem <= rate + 0.01) f.dir = null;
  } else {
    const d = angDiff(desired, f.hdg);
    f.hdg = norm360(f.hdg + Math.sign(d) * Math.min(Math.abs(d), rate));
  }

  // --- vertical
  const tAlt = f.glide != null ? f.glide : f.tgtAlt, dh = tAlt - f.alt;
  const fpm = dh > 0 ? tp.climb * clamp(1 - f.alt / (tp.ceil * 1.15), 0.25, 1) : tp.desc;
  const step = Math.sign(dh) * Math.min(Math.abs(dh), fpm * dt / 60);
  f.alt += step; f.vs = dt > 0 ? step / dt * 60 : 0;

  // --- vitesse
  let tIas = f.tgtIas;
  if (f.alt < 10000) tIas = Math.min(tIas, 250);
  if (f.ilsIas != null) tIas = Math.min(tIas, f.ilsIas);
  tIas = Math.max(tIas, f.appr && f.appr.loc ? tp.vapp : tp.vapp + 20);
  const di = tIas - f.ias; f.ias += Math.sign(di) * Math.min(Math.abs(di), 2 * dt);

  // --- déplacement (vitesse propre + vent)
  const tas = tasOf(f), w = windVec(), hx = Math.sin(rad(f.hdg)), hy = Math.cos(rad(f.hdg));
  f.vx = hx * tas / 3600 + w.x; f.vy = hy * tas / 3600 + w.y;
  f.x += f.vx * dt; f.y += f.vy * dt; f.gs = Math.hypot(f.vx, f.vy) * 3600;
  f.trk = norm360(deg(Math.atan2(f.vx, f.vy)));
  f.trailT += dt; if (f.trailT > 6) { f.trailT = 0; f.trail.push({ x: f.x, y: f.y }); if (f.trail.length > 10) f.trail.shift(); }
}
