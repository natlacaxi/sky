// Boucle principale : avance la simulation par pas ≤ 0,5 s et dessine
import { S } from './state.js';
import { tick } from '../sim/engine.js';
import { draw } from '../ui/radar.js';
import { refreshHud } from '../ui/hud.js';
import { refreshStrips } from '../ui/strips.js';
import { refreshConsole } from '../ui/console.js';
export function startLoop(ctx) {
  let last = performance.now(), ui = 0;
  const frame = now => {
    const dt = Math.min((now - last) / 1000, 0.1); last = now;
    if (S.phase === 'play' && !S.paused) {
      let sim = dt * S.speed;
      while (sim > 1e-6 && S.phase === 'play') { const h = Math.min(sim, 0.5); tick(h); sim -= h; }
    }
    draw(ctx); ui += dt;
    if (ui > 0.25) { ui = 0; refreshHud(); refreshStrips(); refreshConsole(); }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
