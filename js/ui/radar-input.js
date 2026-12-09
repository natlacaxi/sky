// Interactions radar : sélection, déplacement, zoom (molette, pincement)
import { S } from '../core/state.js';
import { select } from '../sim/registry.js';
import { panBy, resetView, toScreen, zoomAt } from './view.js';

export function initRadarInput(canvas) {
  const ptrs = new Map(); let moved = false, downT = 0;
  const rel = e => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  canvas.addEventListener('pointerdown', e => {
    canvas.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, rel(e));
    if (ptrs.size === 1) { moved = false; downT = performance.now(); } else moved = true;
  });
  canvas.addEventListener('pointermove', e => {
    const p = ptrs.get(e.pointerId); if (!p) return; const n = rel(e);
    if (ptrs.size === 1) { const dx = n.x - p.x, dy = n.y - p.y; if (!moved && Math.hypot(dx, dy) > 6) moved = true; if (moved) panBy(dx, dy); }
    else if (ptrs.size === 2) {
      const o = [...ptrs.values()], od = Math.hypot(o[0].x - o[1].x, o[0].y - o[1].y); p.x = n.x; p.y = n.y;
      const q = [...ptrs.values()], d = Math.hypot(q[0].x - q[1].x, q[0].y - q[1].y);
      if (od > 0 && d > 0) zoomAt(d / od, (q[0].x + q[1].x) / 2, (q[0].y + q[1].y) / 2); return;
    }
    p.x = n.x; p.y = n.y;
  });
  const end = e => {
    const p = ptrs.get(e.pointerId); ptrs.delete(e.pointerId);
    if (e.type === 'pointerup' && p && !moved && ptrs.size === 0 && performance.now() - downT < 600) pick(p.x, p.y);
  };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('wheel', e => { e.preventDefault(); const p = rel(e); zoomAt(e.deltaY < 0 ? 1.18 : 1 / 1.18, p.x, p.y); }, { passive: false });
  canvas.addEventListener('dblclick', resetView);
}
function pick(sx, sy) {
  const rad = matchMedia('(pointer:coarse)').matches ? 40 : 26; let best = null, bd = 1e9;
  S.flights.forEach(f => { if (f.contact === 'gone') return; const s = toScreen(f.x, f.y), d = Math.hypot(s.x - sx, s.y - sy); if (d < bd) { bd = d; best = f; } });
  if (best && bd < rad) select(best.id);
}
