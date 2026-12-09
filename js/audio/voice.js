// Synthèse vocale des réponses pilotes et dictée vocale des instructions
import { on } from '../core/events.js';
import { store } from '../core/util.js';
import { openDialog } from '../ui/dialogs.js';
let auto = store.get('tsc.auto', false);
export const isAuto = () => auto;
export const setAuto = v => { auto = v; store.set('tsc.auto', v); };
export function speak(text) {
  if (!('speechSynthesis' in window)) return false;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'fr-FR'; u.rate = 1.08; speechSynthesis.speak(u); return true; } catch (e) { return false; }
}
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
export const hasDictation = !!SR;
export function startDictation(onText, onStatus) {
  if (!SR) { onStatus('Dictée indisponible sur ce navigateur : utilise le micro du clavier.'); return; }
  if (!window.isSecureContext) { onStatus('La dictée nécessite HTTPS ou localhost.'); return; }
  const r = new SR(); r.lang = 'fr-FR'; r.interimResults = false; r.maxAlternatives = 1;
  r.onstart = () => onStatus('Écoute en cours… parle maintenant.');
  r.onresult = e => { onText(e.results[0][0].transcript); onStatus('Texte reconnu : vérifie puis TX.'); };
  r.onerror = e => onStatus(e.error === 'not-allowed' ? 'Micro refusé : autorise-le pour ce site.' : e.error === 'no-speech' ? 'Aucune parole détectée.' : `Erreur vocale : ${e.error}`);
  try { r.start(); } catch (e) { onStatus('Impossible de démarrer la dictée.'); }
}
export const micHelp = () => openDialog('<h2>Autoriser le microphone</h2><ol><li>Android : Paramètres → Applications → Chrome → Autorisations → Microphone.</li><li>Chrome : paramètres du site → Microphone → Autoriser.</li><li>Ouvre TSC en HTTPS.</li><li>Sinon, utilise le micro du clavier (Gboard) dans le champ de message.</li></ol><div class="actions"><button class="primary" data-act="resume">Compris</button></div>');
export const initVoice = () => on('speak', ({ text }) => { if (auto) speak(text); });
