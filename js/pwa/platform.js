// Installation, plein écran, réseau, écran allumé, pause en arrière-plan
import { S } from '../core/state.js';
import { setPause } from '../core/control.js';
import { toast, openDialog } from '../ui/dialogs.js';
import { $ } from '../ui/dom.js';
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let deferred = null, wl = null;
async function lockScreen() { try { if ('wakeLock' in navigator && !document.hidden && !wl) { wl = await navigator.wakeLock.request('screen'); wl.addEventListener('release', () => { wl = null; }); } } catch (e) { /* non supporté */ } }
export function initPlatform() {
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; $('install').hidden = false; });
  addEventListener('appinstalled', () => { deferred = null; $('install').hidden = true; toast('TalcoSkyControl installé ✓'); });
  if (!standalone && isIOS) $('install').hidden = false;
  $('install').onclick = async () => {
    if (deferred) { deferred.prompt(); try { await deferred.userChoice; } catch (e) { /* ignoré */ } deferred = null; $('install').hidden = true; }
    else openDialog(isIOS ? '<h2>Installer sur iPhone / iPad</h2><ol><li>Ouvre la page dans Safari.</li><li>Touche Partager.</li><li>Choisis « Sur l’écran d’accueil ».</li></ol><div class="actions"><button class="primary" data-act="resume">OK</button></div>' : '<h2>Installer</h2><p>Menu du navigateur → « Installer l’application ».</p><div class="actions"><button class="primary" data-act="resume">OK</button></div>');
  };
  if (document.fullscreenEnabled && !standalone) { $('fsBtn').hidden = false; $('fsBtn').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {})); }
  const net = () => { $('net').hidden = navigator.onLine; };
  addEventListener('online', net); addEventListener('offline', net); net();
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (S.phase === 'play' && !S.paused) setPause(true); } else lockScreen(); });
  addEventListener('pointerdown', () => lockScreen(), { once: true }); lockScreen();
}
