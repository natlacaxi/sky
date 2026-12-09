// Journal radio : messages ATC, réponses pilotes et événements système
import { S } from '../core/state.js';
import { emit } from '../core/events.js';
import { esc } from '../core/util.js';
export function log(html, cls = 'sys') {
  const e = { t: S.t, html, cls };
  S.msgs.unshift(e); if (S.msgs.length > 150) S.msgs.pop();
  emit('log', e);
}
export const sys = t => log(esc(t), 'sys');
export const ok = t => log(esc(t), 'ok');
export const warn = t => log(esc(t), 'warn');
export const alarm = (t, kind = 'los') => { log(esc(t), 'alert'); emit('alarm', kind); };
export const atc = t => { S.lastSpoken = t; log(`<b>ATC</b> ${esc(t)}`, 'atc'); };
export const pilot = (f, t) => {
  S.lastSpoken = `${f.call}, ${t}`;
  log(`<b>${esc(f.call)}</b> ${esc(t)}`, 'pilot');
  emit('speak', { text: `${f.callSpoken || f.call}, ${t}` });
};
