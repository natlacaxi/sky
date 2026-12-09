// Point d'entrée : câblage de l'interface et démarrage
import { S } from './core/state.js';
import { on } from './core/events.js';
import { hms } from './core/util.js';
import { cycleSpeed, togglePause } from './core/control.js';
import { startLoop } from './core/clock.js';
import { startGame } from './sim/engine.js';
import { select } from './sim/registry.js';
import { execute } from './atc/parser.js';
import { issue } from './atc/commands.js';
import { tick } from './sim/engine.js';
import { $ } from './ui/dom.js';
import { cycleRange, layout, resetView, view, zoomAt } from './ui/view.js';
import { initRadarInput } from './ui/radar-input.js';
import { initConsole, populateAirport, refreshConsole, sel } from './ui/console.js';
import { initStrips, refreshStrips } from './ui/strips.js';
import { initHud, populateConfigs, refreshHud } from './ui/hud.js';
import { initTabs } from './ui/tabs.js';
import { initDialogs, showMenu, showPause, toast } from './ui/dialogs.js';
import { initKeyboard } from './ui/keyboard.js';
import { initSound, isSoundOn, setSound } from './audio/sound.js';
import { hasDictation, initVoice, isAuto, micHelp, setAuto, speak, startDictation } from './audio/voice.js';
import { initPlatform } from './pwa/platform.js';
import { registerSW } from './pwa/updates.js';

const canvas = $('scope'), wrap = $('radarWrap'), ctx = canvas.getContext('2d');
const relayout = () => layout(canvas, wrap);
if ('ResizeObserver' in window) new ResizeObserver(relayout).observe(wrap); else addEventListener('resize', relayout);
addEventListener('orientationchange', () => setTimeout(relayout, 250));

initRadarInput(canvas); initConsole(); initStrips(); initHud(); initTabs(); initDialogs(); initKeyboard(); initSound(); initVoice(); initPlatform(); registerSW();

// --- journal radio
on('log', e => {
  const d = document.createElement('div'); d.className = 'l ' + e.cls; d.innerHTML = `<time>${hms(S.startClock + e.t)}</time>${e.html}`;
  const L = $('log'); L.prepend(d); while (L.children.length > 120) L.lastChild.remove();
});
on('toast', m => toast(m));

// --- boutons de l'en-tête
const paintPause = () => { $('pause').innerHTML = S.paused ? '▶<span class="lbl"> Reprendre</span>' : 'Ⅱ<span class="lbl"> Pause</span>'; };
on('pause', paintPause); on('speed', s => { $('speedBtn').textContent = '×' + s; });
$('pause').onclick = togglePause; $('speedBtn').onclick = cycleSpeed;
$('menuBtn').onclick = () => (S.phase === 'play' ? showPause() : showMenu());
const paintSound = () => { $('soundBtn').textContent = isSoundOn() ? '🔔' : '🔕'; $('soundBtn2').textContent = (isSoundOn() ? '🔔' : '🔕') + ' Sons'; };
$('soundBtn').onclick = () => { setSound(!isSoundOn()); paintSound(); }; $('soundBtn2').onclick = $('soundBtn').onclick;
$('zIn').onclick = () => zoomAt(1.4, view.cw / 2, view.ch / 2); $('zOut').onclick = () => zoomAt(1 / 1.4, view.cw / 2, view.ch / 2);
$('zReset').onclick = resetView; $('rngBtn').onclick = () => { $('rngBtn').textContent = cycleRange() + ' NM'; };
$('briefBtn').onclick = () => $('menuBtn').click();

// --- radio : phrase libre et voix
const sendText = () => {
  const t = $('radioText').value.trim(); if (!t || S.phase !== 'play') return;
  const r = execute(t, sel()); if (r.flight && r.flight.id !== S.selected) select(r.flight.id);
  if (!r.ok && r.msg) toast(r.msg);
  $('radioText').value = '';
};
$('send').onclick = sendText; $('radioText').onkeydown = e => { if (e.key === 'Enter') sendText(); };
$('mic').onclick = () => startDictation(t => { $('radioText').value = t; }, m => { $('micStatus').textContent = m; });
$('micHelp').onclick = micHelp;
$('speak').onclick = () => { if (!speak(S.lastSpoken || 'Fréquence active.')) toast('Synthèse vocale indisponible.'); };
$('autoVoice').checked = isAuto(); $('autoVoice').onchange = e => setAuto(e.target.checked);
if (!hasDictation) $('micStatus').textContent = 'Dictée non disponible ici : saisie texte ou micro du clavier.';

// --- démarrage d'une partie
on('start', ({ airport, diff }) => {
  $('log').innerHTML = ''; $('radioText').value = '';
  startGame(airport, diff); populateAirport(); populateConfigs(); resetView(); relayout();
  $('rngBtn').textContent = airport.range + ' NM'; $('speedBtn').textContent = '×' + S.speed;
  const first = S.flights[0]; select(first ? first.id : null);
  paintPause(); paintSound(); refreshHud(); refreshStrips(); refreshConsole();
});

paintSound(); startLoop(ctx); showMenu();
window.TSC = { S, issue, tick, select, execute }; // aide au débogage
