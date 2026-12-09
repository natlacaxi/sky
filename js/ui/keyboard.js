// Raccourcis clavier
import { S } from '../core/state.js';
import { cycleSpeed, togglePause } from '../core/control.js';
import { resolve } from '../atc/commands.js';
import { select } from '../sim/registry.js';
import { runContext, sel, setAlt, setHdg } from './console.js';
import { resetView, zoomAt, view } from './view.js';
export function initKeyboard() {
  addEventListener('keydown', e => {
    const t = e.target; if (t && /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName) || e.ctrlKey || e.metaKey || e.altKey || S.phase !== 'play') return;
    const f = sel();
    switch (e.key) {
      case ' ': e.preventDefault(); togglePause(); break;
      case 'n': case 'N': { const l = S.flights.filter(x => x.contact !== 'gone'); if (l.length) { const i = l.findIndex(x => x.id === S.selected); select(l[(i + 1) % l.length].id); } break; }
      case 'ArrowLeft': e.preventDefault(); setHdg(-10); break;
      case 'ArrowRight': e.preventDefault(); setHdg(10); break;
      case 'ArrowUp': e.preventDefault(); setAlt(1000); break;
      case 'ArrowDown': e.preventDefault(); setAlt(-1000); break;
      case 'c': case 'C': case 'Enter': if (f && f.pending && e.key === 'Enter') resolve(f, 'ok'); else runContext(); break;
      case 'x': case 'X': if (f && f.pending) resolve(f, 'fix'); break;
      case '+': case '=': zoomAt(1.3, view.cw / 2, view.ch / 2); break;
      case '-': case '_': zoomAt(1 / 1.3, view.cw / 2, view.ch / 2); break;
      case '0': resetView(); break;
      case 's': case 'S': cycleSpeed(); break;
      case 'Escape': select(null); break;
    }
  });
}
