// Utilitaires généraux (maths, formats, stockage)
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const pad = (n, l = 2) => String(Math.floor(n)).padStart(l, '0');
export const rad = d => d * Math.PI / 180;
export const deg = r => r * 180 / Math.PI;
export const norm360 = a => ((a % 360) + 360) % 360;
/** Écart signé le plus court (to - from), entre -180 et +180 */
export const angDiff = (to, from) => ((to - from + 540) % 360) - 180;
export const rnd = (a, b) => a + Math.random() * (b - a);
export const rint = (a, b) => Math.floor(rnd(a, b + 1));
export const pick = arr => arr[Math.floor(Math.random() * arr.length)];
export function wpick(items, weight) {
  const tot = items.reduce((s, i) => s + weight(i), 0);
  let r = Math.random() * tot;
  for (const i of items) { r -= weight(i); if (r <= 0) return i; }
  return items[items.length - 1];
}
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const hms = s => `${pad((s / 3600) % 24)}:${pad((s / 60) % 60)}:${pad(s % 60)}`;
export const hm = s => `${pad((s / 3600) % 24)}:${pad((s / 60) % 60)}`;
export const mmss = s => `${pad(Math.max(0, s) / 60)}:${pad(Math.max(0, s) % 60)}`;
export const alt3 = ft => pad(Math.round(ft / 100), 3);
export const hdg3 = h => pad(Math.round(norm360(h)) || 360, 3);
export const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* stockage indisponible */ } }
};
