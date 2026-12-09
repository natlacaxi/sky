// Guidage : navigation latérale (LNAV), approche ILS/RNP, remise de gaz, roulage et décollage
import { S } from '../core/state.js';
import { T } from '../core/config.js';
import { TYPES } from '../data/aircraft.js';
import { angDiff, clamp, rad } from '../core/util.js';
import { bearing, dist, rwyRel, vec } from './geo.js';
import { busy, occupy, release } from './runways.js';
import { award } from './scoring.js';
import { removeFlight } from './registry.js';
import * as radio from '../atc/radio.js';

export function lnavHeading(f) {
  const fixes = S.airport.fixes, th = Math.max(0.8, (f.ias / 250) * 1.5);
  while (f.lnav.length) {
    const fx = fixes[f.lnav[0]];
    if (!fx) { f.lnav.shift(); continue; }
    if (dist(f, fx) < th) { f.lastFix = f.lnav.shift(); if (!f.lnav.length) lnavEnd(f); continue; }
    return bearing(f, fx);
  }
  return null;
}
function lnavEnd(f) {
  if (f.kind === 'ARR' || f.holdAtEnd) { f.mode = 'ORBIT'; f.holdAtEnd = false; radio.pilot(f, `en attente à ${f.lastFix}, en attente d'instructions`); }
  else { f.mode = 'HDG'; f.tgtHdg = f.hdg; f.dir = null; }
}

/** Approche ILS / RNP : capture LOC, GS, régulation de vitesse, contrôle de l'autorisation d'atterrir */
export function ilsStep(f) {
  const a = f.appr, rw = S.airport.runways[a.rwy], tp = TYPES[f.type];
  const { along: nm, cross: xt } = rwyRel(f, rw), err = angDiff(rw.hdg, f.hdg);
  if (!a.loc) {
    const tas = f.ias * (1 + f.alt / 1000 * 0.016), r = (tas / 3600) / ((tp.turn * Math.PI) / 180);
    const ang = Math.abs(err), lead = r * (1 - Math.cos(rad(ang))) + 0.4;
    const converging = Math.sign(xt) * err > 0 || Math.abs(xt) < 0.3;
    if (nm > 0.5 && nm < T.locRangeNm && ang <= T.locConeDeg && Math.abs(xt) <= lead && converging) {
      a.loc = true; f.phase = 'FINAL';
      radio.pilot(f, `établi ${rw.app === 'ILS' ? 'localizer' : 'RNP'} piste ${a.rwy}`);
    } else if (nm < 0) { // dépassé sans capture : approche annulée
      f.appr = null; f.mode = 'HDG'; f.tgtHdg = f.hdg; f.landClr = false;
      radio.pilot(f, 'axe dépassé, approche annulée, demandons des vecteurs');
      return { hdg: f.hdg };
    }
    return { hdg: f.tgtHdg };
  }
  const gsAlt = rw.elev + Math.max(0, nm) * T.gsFtPerNm;
  if (!a.gs && nm <= 20 && f.alt <= gsAlt + 250 && f.alt >= gsAlt - 150) {
    a.gs = true; radio.pilot(f, 'glide établi');
  }
  f.glide = a.gs ? Math.max(rw.elev, gsAlt) : null;
  f.ilsIas = nm > 12 ? null : nm > 8 ? 190 : nm > 5 ? tp.vapp + 30 : nm > 3 ? tp.vapp + 15 : tp.vapp + 5;
  if (nm <= 2.2 && !f.landClr && !a.asked) { a.asked = true; radio.pilot(f, `piste ${a.rwy} en vue, demandons l'autorisation d'atterrir`); }
  if (nm <= 1.2) {
    if (!f.landClr) { goAround(f, 'pas d’autorisation d’atterrir'); return { hdg: f.tgtHdg }; }
    if (busy(a.rwy)) { goAround(f, 'piste occupée'); return { hdg: f.tgtHdg }; }
    if (!a.gs || f.alt > rw.elev + nm * 330 + 500) { goAround(f, 'approche non stabilisée'); return { hdg: f.tgtHdg }; }
  }
  if (nm <= 0.05 && f.landClr) { touchdown(f, rw); return { hdg: rw.hdg }; }
  const hdg = rw.hdg - clamp(xt * 18, -30, 30);
  return { hdg };
}

export function goAround(f, reason) {
  const rw = f.appr ? S.airport.runways[f.appr.rwy] : null;
  Object.assign(f, { appr: null, landClr: false, glide: null, ilsIas: null, phase: 'GA', mode: 'HDG', dir: null, vectored: true });
  f.tgtHdg = rw ? rw.hdg : f.hdg; f.tgtAlt = Math.max(f.tgtAlt || 0, 4000); f.tgtIas = Math.min(190, TYPES[f.type].vapp + 50);
  S.stats.ga++; award(-20, 'remise de gaz', f);
  radio.pilot(f, `remise de gaz, ${reason}, cap piste, montée ${f.tgtAlt} pieds`);
}

function touchdown(f, rw) {
  Object.assign(f, { phase: 'LAND', mode: 'GROUND', rollT: 0, glide: null, ilsIas: null, alt: rw.elev, hdg: rw.hdg, vs: 0 });
  occupy(f.appr.rwy, f);
}
export function landingRollStep(f, dt) {
  const rw = S.airport.runways[f.appr.rwy]; f.rollT += dt;
  f.ias = Math.max(0, f.ias - (TYPES[f.type].vapp / T.rotSec) * dt * 1.1);
  const u = vec(rw.hdg); f.x += u.x * f.ias / 3600 * dt; f.y += u.y * f.ias / 3600 * dt; f.gs = f.ias;
  if (f.ias < 35 || f.rollT > T.rotSec + 5) {
    release(f.appr.rwy, f); S.stats.landed++;
    award(100, `atterri piste ${f.appr.rwy}`, f);
    removeFlight(f);
  }
}

export function lineUp(f) {
  const rw = S.airport.runways[f.rwy];
  occupy(f.rwy, f);
  Object.assign(f, { x: rw.thr.x, y: rw.thr.y, hdg: rw.hdg, tgtHdg: rw.hdg, phase: 'LINEUP', alt: rw.elev });
}
export function takeOff(f) {
  Object.assign(f, { phase: 'ROLL', mode: 'GROUND', rollT: 0, ias: 0 });
}
export function rollStep(f, dt) {
  const rw = S.airport.runways[f.rwy], tp = TYPES[f.type]; f.rollT += dt;
  f.ias = Math.min(tp.rotate + 8, f.ias + (tp.rotate / tp.roll) * dt);
  const u = vec(rw.hdg); f.x += u.x * f.ias / 3600 * dt; f.y += u.y * f.ias / 3600 * dt; f.gs = f.ias;
  if (f.ias >= tp.rotate) {
    Object.assign(f, { phase: 'CLB', mode: 'HDG', tgtHdg: rw.hdg, tgtAlt: S.airport.initAlt, tgtIas: 220, alt: rw.elev + 10, releaseAt: S.t + 12, vectored: false });
    radio.pilot(f, `décollé piste ${f.rwy}, montée ${S.airport.initAlt} pieds`);
  }
}
