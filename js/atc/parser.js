// Analyse de phrases libres (français / anglais) en instructions ATC
import { S } from '../core/state.js';
import { issue } from './commands.js';

const strip = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export function parse(text, selected) {
  const t = strip(text);
  let f = selected;
  const m = text.toUpperCase().match(/\b([A-Z]{3}\d{1,4}[A-Z]{0,2})\b/);
  if (m) { const g = S.flights.find(x => x.call === m[1]); if (g) f = g; }
  const A = S.airport, cmds = [];
  const rw = (t.match(/\b(\d{2}[lrc])\b/) || [])[1]?.toUpperCase();
  const fixWord = (t.match(/\b([a-z]{3,5})\b/g) || []).map(x => x.toUpperCase()).find(x => A.fixes[x]);

  if (/(radar contact|contact radar|identifie|bonjour)/.test(t)) cmds.push({ type: 'ACCEPT' });
  const hd = t.match(/(?:cap|heading|hdg)\s*(?:de\s*)?(\d{1,3})/);
  if (hd) cmds.push({ type: 'HDG', hdg: ((+hd[1] % 360) || 360), dir: /(gauche|left)/.test(t) ? 'L' : /(droite|right)/.test(t) ? 'R' : null });
  const al = t.match(/(?:descendez|descend|montez|climb|niveau|level|flight level|\bfl|altitude|stabilisez)\s*(?:vers|to|a)?\s*(?:fl|niveau)?\s*(\d{1,5})/);
  if (al && !/(?:cap|heading)\s*\d+\s*$/.test(t)) { const n = +al[1]; cmds.push({ type: 'ALT', ft: n <= 450 ? n * 100 : n }); }
  const sp = t.match(/(\d{2,3})\s*(?:kt|noeuds|knots)/) || t.match(/(?:vitesse|speed)\s*(\d{2,3})/);
  if (sp) cmds.push({ type: 'SPD', kt: +sp[1] });
  const dc = t.match(/(?:direct|dct|proceed)\s+([a-z]{3,5})/);
  if (dc && A.fixes[dc[1].toUpperCase()]) cmds.push({ type: 'DCT', fix: dc[1].toUpperCase() });
  if (/(360|orbite|orbit)/.test(t)) cmds.push({ type: 'ORBIT' });
  else if (/(attente|hold)/.test(t)) cmds.push(fixWord ? { type: 'HOLD', fix: fixWord } : { type: 'ORBIT' });
  const land = /(atterrissage|cleared to land|land)/.test(t);
  if (/(ils|rnp|approche|approach)/.test(t) && !land) cmds.push({ type: 'ILS', rwy: rw || f?.rwy });
  if (land) cmds.push({ type: 'LAND', rwy: rw || f?.appr?.rwy || f?.rwy });
  if (/(remise de gaz|go.?around)/.test(t)) cmds.push({ type: 'GOAROUND' });
  if (/(alignez|align|line ?up)/.test(t)) cmds.push({ type: 'LINEUP', rwy: rw || f?.rwy });
  if (/(decollage|decollez|takeoff|take-off)/.test(t)) cmds.push({ type: 'TAKEOFF', rwy: rw || f?.rwy });
  if (/(contactez|transfert|handoff|au revoir)/.test(t)) cmds.push({ type: 'HANDOFF' });
  return { flight: f, cmds };
}
export function execute(text, selected) {
  const { flight, cmds } = parse(text, selected);
  if (!cmds.length) return { ok: false, flight, msg: 'Instruction non reconnue.' };
  let ok = true; cmds.forEach(c => { if (!issue(flight, c).ok) ok = false; });
  return { ok, flight };
}
