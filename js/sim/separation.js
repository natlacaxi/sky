// Détection des conflits : séparation radar, prédiction (STCA), espacement de turbulence en finale, collision
import { S } from '../core/state.js';
import { SEP, WAKE_DEFAULT, WAKE_NM } from '../core/config.js';
import { clamp } from '../core/util.js';
import { dist, rwyRel } from './geo.js';
import { award, endGame } from './scoring.js';
import * as radio from '../atc/radio.js';

const GROUND = ['DEPQ', 'LINEUP', 'ROLL', 'LAND'];
const key = (a, b) => (a.id < b.id ? `${a.id}-${b.id}` : `${b.id}-${a.id}`);
const seenPred = new Set();

export function updateSeparation() {
  const F = S.flights.filter(f => !GROUND.includes(f.phase) && f.contact !== 'gone'), A = S.airport;
  const stca = [], nowLos = new Set(), nowPred = new Set();
  for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) {
    const a = F[i], b = F[j], d = dist(a, b), dv = Math.abs(a.alt - b.alt), k = key(a, b);
    if (A.independent && a.appr?.loc && b.appr?.loc && a.appr.rwy !== b.appr.rwy) continue;   // approches parallèles indépendantes
    if (d < SEP.collNm && dv < SEP.collFt) { endGame('collision', `${a.call} et ${b.call}`); return; }
    if (d < SEP.nm && dv < SEP.ft) {
      nowLos.add(k); stca.push({ a, b, type: 'los' });
      if (!S.los.has(k)) { S.stats.los++; award(-50, `perte de séparation avec ${b.call}`, a); radio.alarm(`Perte de séparation : ${a.call} / ${b.call}`, 'los'); }
      continue;
    }
    // prédiction : point d'approche minimal dans les prochaines secondes
    const rx = b.x - a.x, ry = b.y - a.y, vx = b.vx - a.vx, vy = b.vy - a.vy, vv = vx * vx + vy * vy;
    if (vv > 1e-9 && !(a.appr?.loc && b.appr?.loc && a.appr.rwy === b.appr.rwy)) {
      const t = clamp(-(rx * vx + ry * vy) / vv, 0, SEP.predictSec), dm = Math.hypot(rx + vx * t, ry + vy * t);
      const altA = a.glide != null ? a.glide : a.alt + (a.vs / 60) * t, altB = b.glide != null ? b.glide : b.alt + (b.vs / 60) * t;
      if (dm < SEP.nm && Math.abs(altA - altB) < SEP.ft && dv < 3000) {
        nowPred.add(k); stca.push({ a, b, type: 'pred', t });
        if (!seenPred.has(k) && (a.contact === 'mine' || b.contact === 'mine')) radio.alarm(`Alerte trajectoire : ${a.call} / ${b.call} dans ${Math.round(t)} s`, 'pred');
      }
    }
  }
  seenPred.clear(); nowPred.forEach(k => seenPred.add(k));
  S.los = nowLos;

  // espacement de turbulence de sillage en finale
  const wakeNow = new Set();
  Object.keys(A.runways).forEach(rid => {
    const line = F.filter(f => f.appr && f.appr.loc && f.appr.rwy === rid)
      .map(f => ({ f, al: rwyRel(f, A.runways[rid]).along })).sort((p, q) => p.al - q.al);
    for (let i = 1; i < line.length; i++) {
      const L = line[i - 1], Fo = line[i], gap = Fo.al - L.al;
      const need = (WAKE_NM[L.f.wake] || {})[Fo.f.wake] ?? WAKE_DEFAULT, k = 'w' + key(L.f, Fo.f);
      if (gap < need && L.al > 0.5 && Fo.al < 15) {
        wakeNow.add(k); stca.push({ a: L.f, b: Fo.f, type: 'wake', need, gap });
        if (!S.wakeSeen.has(k)) { S.stats.wake++; award(-30, `espacement de sillage insuffisant (${gap.toFixed(1)} NM pour ${need} NM)`, Fo.f); radio.alarm(`Sillage : ${Fo.f.call} derrière ${L.f.call}`, 'pred'); }
      }
    }
  });
  S.wakeSeen = wakeNow; S.stca = stca;
}
export const resetSeparation = () => seenPred.clear();
