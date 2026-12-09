// Exécution des instructions ATC : validation, collationnement, application sur l'aéronef, scoring
import { S } from '../core/state.js';
import { emit } from '../core/events.js';
import { dist } from '../sim/geo.js';
import { TYPES } from '../data/aircraft.js';
import { busy } from '../sim/runways.js';
import { goAround, lineUp, takeOff } from '../sim/navigation.js';
import { award } from '../sim/scoring.js';
import { say } from './phraseology.js';
import { readback, readbackText } from './readback.js';
import * as radio from './radio.js';

const GROUND = ['DEPQ', 'LINEUP', 'ROLL', 'LAND'];
const PENDING_TYPES = ['HDG', 'ALT', 'SPD', 'ILS', 'LAND', 'TAKEOFF', 'LINEUP'];
const cfg = () => S.airport.configs.find(c => c.id === S.cfgId);

function validate(f, c) {
  const A = S.airport, air = !GROUND.includes(f.phase);
  switch (c.type) {
    case 'ACCEPT': return f.contact === 'new' ? null : 'Appel déjà accepté.';
    case 'HDG': case 'SPD': case 'CANCELSPD': case 'DCT': case 'ORBIT': case 'HOLD': case 'RESUME': case 'ALT':
      if (!air) return 'L’aéronef est au sol.';
      if (c.type === 'ALT' && (c.ft < 0 || c.ft > 41000)) return 'Niveau invalide.';
      if (c.type === 'ALT' && c.ft < A.msa && !(f.appr && f.appr.loc)) return `Niveau inférieur au minimum de sécurité (${A.msa} ft).`;
      if (c.type === 'SPD' && (c.kt < TYPES[f.type].vapp + 20 || c.kt > 350)) return `Vitesse hors limites (${TYPES[f.type].vapp + 20}–350 kt).`;
      if ((c.type === 'DCT' || c.type === 'HOLD') && !A.fixes[c.fix]) return `Point ${c.fix} inconnu.`;
      return null;
    case 'ILS':
      if (f.kind !== 'ARR' || !air) return 'Approche réservée aux arrivées en vol.';
      if (!cfg().land.includes(c.rwy)) return `Piste ${c.rwy} non active (atterrissages : ${cfg().land.join(', ')}).`;
      return null;
    case 'LAND':
      if (!f.appr) return 'Autorise d’abord l’approche.';
      if (f.appr.rwy !== c.rwy) return `L’approche autorisée est la piste ${f.appr.rwy}.`;
      return null;
    case 'GOAROUND': return (f.appr || f.phase === 'FINAL') ? null : 'Pas en approche.';
    case 'LINEUP':
      if (f.phase !== 'DEPQ') return 'Aéronef pas au point d’attente.';
      if (busy(f.rwy)) return `Piste ${f.rwy} occupée.`;
      return null;
    case 'TAKEOFF':
      if (f.phase !== 'LINEUP') return 'Aéronef non aligné.';
      return null;
    case 'HANDOFF':
      if (f.kind !== 'DEP' || GROUND.includes(f.phase)) return 'Transfert réservé aux départs en vol.';
      if (dist(f, A.arp) < A.tmaNm - 12) return 'Trop tôt pour le transfert : attendre la limite du secteur.';
      return null;
    default: return 'Instruction inconnue.';
  }
}

function apply(f, c) {
  const A = S.airport;
  switch (c.type) {
    case 'ACCEPT': f.contact = 'mine'; S.stats.accepted++; award(2, '', f); break;
    case 'HDG': Object.assign(f, { mode: 'HDG', tgtHdg: c.hdg, dir: c.dir || null, vectored: true, holdAtEnd: false }); cancelAppr(f); break;
    case 'ALT': f.tgtAlt = c.ft; if (f.appr && f.appr.gs) cancelAppr(f, true); break;
    case 'SPD': f.tgtIas = c.kt; break;
    case 'CANCELSPD': f.tgtIas = f.kind === 'ARR' ? 250 : 280; break;
    case 'DCT': Object.assign(f, { mode: 'LNAV', lnav: [c.fix], dir: null, vectored: true, holdAtEnd: false }); cancelAppr(f); break;
    case 'HOLD': Object.assign(f, { mode: 'LNAV', lnav: [c.fix], dir: null, vectored: true, holdAtEnd: true }); cancelAppr(f); break;
    case 'ORBIT': f.mode = 'ORBIT'; cancelAppr(f); break;
    case 'RESUME':
      if (f.kind === 'DEP') Object.assign(f, { mode: 'LNAV', lnav: [f.exit], vectored: false });
      else Object.assign(f, { mode: 'HDG', tgtHdg: Math.round(f.hdg), dir: null });
      break;
    case 'ILS': Object.assign(f, { appr: { rwy: c.rwy, loc: false, gs: false }, mode: 'ILS', tgtHdg: Math.round(f.hdg), dir: null, rwy: c.rwy, vectored: true }); break;
    case 'LAND': f.landClr = true; break;
    case 'GOAROUND': goAround(f, 'instruction ATC'); break;
    case 'LINEUP': f.rwy = c.rwy; lineUp(f); break;
    case 'TAKEOFF': f.rwy = c.rwy; takeOff(f); break;
    case 'HANDOFF': {
      f.contact = 'gone'; f.removeAt = S.t + 20; S.stats.departed++;
      const ok = f.alt >= A.exitAlt - 500;
      award(ok ? 80 : 60, ok ? 'transféré au centre' : `transféré trop bas (niveau ${Math.round(A.exitAlt / 100)} attendu, -20)`, f);
      if (!ok) award(-20, '', f);
      break;
    }
  }
}
function cancelAppr(f, keepNav) {
  if (!f.appr) return;
  f.appr = null; f.glide = null; f.ilsIas = null; f.landClr = false; f.phase = f.phase === 'FINAL' ? 'APP' : f.phase;
  if (f.mode === 'ILS') { f.mode = 'HDG'; if (!keepNav) f.tgtHdg = Math.round(f.hdg); }
}

export function issue(f, c) {
  const fail = msg => { radio.warn(msg); emit('toast', msg); return { ok: false, msg }; };
  if (!f) return fail('Sélectionne d’abord un aéronef.');
  if (f.contact === 'gone') return fail(`${f.call} est déjà transféré.`);
  if (c.type !== 'ACCEPT' && f.contact !== 'mine') return fail(`${f.call} : accepte d’abord l’appel radio.`);
  const err = validate(f, c); if (err) return fail(`${f.call} : ${err}`);
  if (f.pending) resolve(f, 'auto');
  const rb = readback(f, c);
  radio.atc(say(f, c));
  apply(f, rb.applied);
  S.stats.handled++;
  setTimeout(() => { if (S.phase === 'play') radio.pilot(f, rb.text); }, 600);
  if (PENDING_TYPES.includes(c.type) && S.diff.err > 0) f.pending = { t: S.t, intended: c, applied: rb.applied, wrong: rb.wrong, text: rb.text };
  emit('flightsChanged');
  return { ok: true };
}

/** Validation / correction du collationnement : 'ok' | 'fix' | 'timeout' | 'auto' */
export function resolve(f, action) {
  const p = f.pending; if (!p) return;
  f.pending = null;
  if (action === 'ok') {
    if (p.wrong) { S.stats.rbBad++; award(-40, 'erreur de collationnement non corrigée', f); radio.warn(`${f.call} exécute : ${p.text}`); }
    else { S.stats.rbOk++; award(3, '', f); }
  } else if (action === 'fix') {
    if (p.wrong) {
      S.stats.rbOk++; award(10, 'erreur de collationnement corrigée', f);
      radio.atc(`${f.call}, négatif, je répète.`);
      apply(f, p.intended);
      setTimeout(() => radio.pilot(f, readbackText(f, p.intended)), 600);
    } else { award(-3, 'collationnement correct contesté', f); radio.atc(`${f.call}, collationnement correct.`); }
  } else if (action === 'timeout') {
    S.stats.rbMiss++;
    if (p.wrong) award(-25, 'collationnement erroné non relevé', f); else award(-5, 'collationnement non écouté', f);
  }
  emit('flightsChanged');
}
