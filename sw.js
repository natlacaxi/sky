/* TalcoSkyControl (TSC) — service worker */
const VERSION = 'tsc-v1.1.0';
const CORE = ['./', './index.html', './manifest.webmanifest', './favicon.svg', './favicon.ico', './favicon-32.png', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './js/atc/commands.js', './js/atc/parser.js', './js/atc/phraseology.js', './js/atc/radio.js', './js/atc/readback.js', './js/audio/sound.js', './js/audio/voice.js', './js/core/clock.js', './js/core/config.js', './js/core/control.js', './js/core/events.js', './js/core/state.js', './js/core/util.js', './js/data/aircraft.js', './js/data/airlines.js', './js/data/airports.js', './js/data/helpers.js', './js/data/lfmn.js', './js/data/lfpg.js', './js/main.js', './js/pwa/platform.js', './js/pwa/updates.js', './js/sim/engine.js', './js/sim/flight.js', './js/sim/geo.js', './js/sim/navigation.js', './js/sim/registry.js', './js/sim/runways.js', './js/sim/scoring.js', './js/sim/separation.js', './js/sim/traffic.js', './js/sim/weather.js', './js/ui/console.js', './js/ui/dialogs.js', './js/ui/dom.js', './js/ui/hud.js', './js/ui/keyboard.js', './js/ui/radar-input.js', './js/ui/radar.js', './js/ui/strips.js', './js/ui/tabs.js', './js/ui/view.js', './css/base.css', './css/components.css', './css/layout.css'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });

const okToCache = r => r && r.status === 200 && (r.type === 'basic' || r.type === 'default');
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 3000);
        const net = await fetch(req, { signal: ctrl.signal }); clearTimeout(t);
        if (okToCache(net)) { const c = await caches.open(VERSION); c.put('./index.html', net.clone()); }
        return net;
      } catch (_) {
        return (await caches.match('./index.html')) || (await caches.match('./')) || Response.error();
      }
    })());
    return;
  }
  e.respondWith((async () => {
    const cached = await caches.match(req, { ignoreSearch: true });
    const refresh = fetch(req).then(async net => { if (okToCache(net)) { const c = await caches.open(VERSION); c.put(req, net.clone()); } return net; }).catch(() => null);
    return cached || (await refresh) || Response.error();
  })());
});
