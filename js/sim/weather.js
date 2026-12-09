// Météo simplifiée : vent, QNH, configuration de pistes recommandée
import { S } from '../core/state.js';
import { emit } from '../core/events.js';
import { clamp, norm360, pick, rad, rint, rnd } from '../core/util.js';
export const headwindOn = rw => S.wx.kt * Math.cos(rad(S.wx.dir - rw.hdg));
const cfgWind = c => headwindOn(S.airport.runways[c.land[0]]);
export function bestConfig() {
  return S.airport.configs.reduce((b, c) => (cfgWind(c) > cfgWind(b) ? c : b));
}
export function initWeather() {
  const w = pick(S.airport.wind0);
  S.wx = { dir: w.dir, kt: w.kt, qnh: rint(1008, 1022), vis: 10, temp: rint(8, 24), info: 'A' };
  S.wxT = 0; S.cfgId = bestConfig().id; S.advice = null;
}
/** Vitesse du vent en NM/s (direction vers laquelle il souffle) */
export function windVec() {
  const to = rad(S.wx.dir + 180), s = S.wx.kt / 3600;
  return { x: Math.sin(to) * s, y: Math.cos(to) * s };
}
export function updateWeather(dt) {
  S.wxT += dt; if (S.wxT < 120) return; S.wxT = 0;
  const v = S.diff.windVar;
  let dir = S.wx.dir + rnd(-25, 25) * v;
  if (Math.random() < 0.1 * v) dir += rnd(150, 210);       // renversement de vent
  S.wx.dir = norm360(Math.round(dir / 10) * 10) || 360;
  S.wx.kt = clamp(Math.round(S.wx.kt + rnd(-3, 3) * v), 2, 28);
  S.wx.qnh = clamp(S.wx.qnh + rint(-1, 1), 995, 1030);
  S.wx.info = String.fromCharCode(((S.wx.info.charCodeAt(0) - 64) % 26) + 65);
  const best = bestConfig(), cur = S.airport.configs.find(c => c.id === S.cfgId);
  S.advice = best.id !== cur.id && cfgWind(best) - cfgWind(cur) >= 4 ? best.id : null;
  emit('weather');
}
