// Géométrie : projection lat/lon -> NM (x est, y nord), cap, distance, repère piste
import { rad, deg, norm360 } from '../core/util.js';
export const makeProjector = arp => {
  const k = Math.cos(rad(arp.lat));
  return {
    xy: (lat, lon) => ({ x: (lon - arp.lon) * k * 60, y: (lat - arp.lat) * 60 }),
    ll: (x, y) => ({ lat: arp.lat + y / 60, lon: arp.lon + x / (60 * k) })
  };
};
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const bearing = (a, b) => norm360(deg(Math.atan2(b.x - a.x, b.y - a.y)));
export const vec = hdg => ({ x: Math.sin(rad(hdg)), y: Math.cos(rad(hdg)) });
/** along > 0 : avant le seuil, côté approche. cross > 0 : à droite de l'axe. */
export function rwyRel(p, rw) {
  const u = vec(rw.hdg), dx = p.x - rw.thr.x, dy = p.y - rw.thr.y;
  return { along: -(dx * u.x + dy * u.y), cross: dx * u.y - dy * u.x };
}
