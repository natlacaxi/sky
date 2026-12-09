// Vue radar : zoom, déplacement, conversion NM <-> pixels
import { S } from '../core/state.js';
import { clamp } from '../core/util.js';
export const view = { cw: 1, ch: 1, dpr: 1, z: 1, cx: 0, cy: 0, base: 6, ppn: 6 };
const baseRange = () => (S.airport ? S.airport.range : 60);
function fit() { view.base = Math.min(view.cw, view.ch) / (2 * baseRange()); view.ppn = view.base * view.z; }
export function layout(canvas, wrap) {
  const r = wrap.getBoundingClientRect();
  view.cw = Math.max(1, r.width); view.ch = Math.max(1, r.height); view.dpr = Math.min(window.devicePixelRatio || 1, 3);
  canvas.width = Math.round(view.cw * view.dpr); canvas.height = Math.round(view.ch * view.dpr); fit();
}
export const resetView = () => { view.z = 1; view.cx = 0; view.cy = 0; fit(); };
export const toScreen = (x, y) => ({ x: view.cw / 2 + (x - view.cx) * view.ppn, y: view.ch / 2 - (y - view.cy) * view.ppn });
export const toWorld = (sx, sy) => ({ x: view.cx + (sx - view.cw / 2) / view.ppn, y: view.cy - (sy - view.ch / 2) / view.ppn });
export function zoomAt(f, sx, sy) {
  const w = toWorld(sx, sy); view.z = clamp(view.z * f, 0.4, 14); fit();
  const n = toWorld(sx, sy); view.cx += w.x - n.x; view.cy += w.y - n.y;
}
export const panBy = (dx, dy) => { view.cx -= dx / view.ppn; view.cy += dy / view.ppn; };
export const rangeNm = () => Math.min(view.cw, view.ch) / 2 / view.ppn;
const RANGES = [10, 20, 40, 60, 100];
export function cycleRange() {
  const cur = rangeNm(), next = RANGES.find(r => r < cur - 1) ? [...RANGES].reverse().find(r => r < cur - 1) : RANGES[RANGES.length - 1];
  view.z = baseRange() / next; fit(); view.cx = 0; view.cy = 0;
  return next;
}
export const centerOn = (x, y) => { view.cx = x; view.cy = y; };
