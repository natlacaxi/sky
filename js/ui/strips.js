// Strips (fiches de progression) : arrivées et départs
import { S } from '../core/state.js';
import { on } from '../core/events.js';
import { alt3, esc } from '../core/util.js';
import { dist } from '../sim/geo.js';
import { select } from '../sim/registry.js';
import { $, setHtml } from './dom.js';

const ORDER = { DEPQ: 0, LINEUP: 1, ROLL: 2, CLB: 3 };
function status(f) {
  if (f.contact === 'new') return ['APPEL', 'new'];
  if (f.contact === 'gone') return ['TRANSFÉRÉ', 'gone'];
  switch (f.phase) {
    case 'DEPQ': return [`PRÊT ${f.rwy}`, 'ready']; case 'LINEUP': return ['ALIGNÉ', 'ready']; case 'ROLL': return ['DÉCOLLE', 'go'];
    case 'FINAL': return [`FINALE ${f.appr?.rwy || ''}`, 'go']; case 'GA': return ['REMISE DE GAZ', 'bad']; case 'LAND': return ['ATTERRIT', 'go'];
  }
  if (f.mode === 'ORBIT') return ['ATTENTE', 'hold'];
  if (f.appr) return [`APP ${f.appr.rwy}`, 'go'];
  return [f.mode === 'LNAV' ? 'STAR' : 'VECTEURS', ''];
}
function strip(f) {
  const [st, cls] = status(f), arr = f.kind === 'ARR';
  const route = arr ? `${esc(f.from)} · ${esc(f.entry)} → ${f.rwy}` : `${esc(f.to)} · ${esc(f.exit)} · ${f.rwy}`;
  return `<div class="strip ${arr ? 'arr' : 'dep'}${f.id === S.selected ? ' sel' : ''}${f.contact === 'new' ? ' flash' : ''}" data-id="${f.id}" role="button" tabindex="0">` +
    `<div class="s1"><b>${esc(f.call)}</b><span>${f.type} <i class="wk">${f.wake}</i></span><span class="chip ${cls}">${st}${f.pending ? ' · RB?' : ''}</span></div>` +
    `<div class="s2"><span>${route}</span><span>${alt3(f.alt)}${Math.abs(f.tgtAlt - f.alt) > 100 ? '→' + alt3(f.tgtAlt) : ''} · ${Math.round(f.ias)}kt</span></div></div>`;
}
export function refreshStrips() {
  const A = S.airport; if (!A) return;
  const arr = S.flights.filter(f => f.kind === 'ARR').sort((a, b) => dist(a, A.arp) - dist(b, A.arp));
  const dep = S.flights.filter(f => f.kind === 'DEP').sort((a, b) => (ORDER[a.phase] ?? 9) - (ORDER[b.phase] ?? 9) || a.born - b.born);
  setHtml($('stripsArr'), arr.map(strip).join('') || '<div class="empty">Aucune arrivée</div>');
  setHtml($('stripsDep'), dep.map(strip).join('') || '<div class="empty">Aucun départ</div>');
  $('cntArr').textContent = arr.length; $('cntDep').textContent = dep.length;
}
export function initStrips() {
  const click = e => { const s = e.target.closest('.strip'); if (s) select(+s.dataset.id); };
  ['stripsArr', 'stripsDep'].forEach(id => {
    $(id).addEventListener('click', click);
    $(id).addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); click(e); } });
  });
  on('selected', refreshStrips); on('flightsChanged', refreshStrips);
}
