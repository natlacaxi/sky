// Construction de paires de pistes (seuils calculés depuis cap, longueur et décalage latéral)
import { norm360 } from '../core/util.js';
export function runwayPair({ pair, a, b, hdg, lenM, off = 0, center = { x: 0, y: 0 }, elev, appA = 'ILS', appB = 'ILS' }) {
  const r = hdg * Math.PI / 180, half = lenM / 1852 / 2, u = { x: Math.sin(r), y: Math.cos(r) };
  const c = { x: center.x + u.y * off, y: center.y - u.x * off };      // off > 0 : à droite du cap
  const ta = { x: c.x - u.x * half, y: c.y - u.y * half }, tb = { x: c.x + u.x * half, y: c.y + u.y * half };
  return {
    [a]: { id: a, pair, hdg, thr: ta, end: tb, lenM, elev, app: appA, rev: b },
    [b]: { id: b, pair, hdg: norm360(hdg + 180), thr: tb, end: ta, lenM, elev, app: appB, rev: a }
  };
}
