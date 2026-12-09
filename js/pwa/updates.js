// Enregistrement du service worker et notification de mise à jour
import { toast } from '../ui/dialogs.js';
export function registerSW() {
  if (!('serviceWorker' in navigator)) return;
  addEventListener('load', () => navigator.serviceWorker.register('./sw.js').then(reg => {
    const ready = w => toast('Mise à jour disponible', 'Recharger', () => w.postMessage('SKIP_WAITING'));
    if (reg.waiting && navigator.serviceWorker.controller) ready(reg.waiting);
    reg.addEventListener('updatefound', () => { const w = reg.installing; w && w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) ready(w); }); });
    setInterval(() => reg.update().catch(() => {}), 3600e3);
  }).catch(() => {}));
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (reloading) return; reloading = true; location.reload(); });
}
