// Points, pénalités et fin de partie
import { S } from '../core/state.js';
import { emit } from '../core/events.js';
import * as radio from '../atc/radio.js';
export function award(pts, reason, f) {
  S.score += pts;
  if (reason) radio.log(`${f ? `<b>${f.call}</b> · ` : ''}${reason} <b>(${pts > 0 ? '+' : ''}${pts})</b>`, pts >= 0 ? 'ok' : 'warn');
  emit('score');
}
export function endGame(reason, detail = '') {
  if (S.phase !== 'play') return;
  S.phase = 'over'; S.over = { reason, detail };
  emit('over', S.over);
}
export function rating() {
  const ratio = S.score / (S.diff.duration / 60);
  return ratio >= 45 ? 3 : ratio >= 25 ? 2 : ratio >= 8 ? 1 : 0;
}
