// Console du contrôleur : commandes contextuelles, collationnement, barre rapide
import { S } from '../core/state.js';
import { on } from '../core/events.js';
import { alt3, esc, hdg3 } from '../core/util.js';
import { dist } from '../sim/geo.js';
import { getFlight } from '../sim/registry.js';
import { cfg } from '../sim/runways.js';
import { issue, resolve } from '../atc/commands.js';
import { $, setHtml } from './dom.js';

const GROUND = ['DEPQ', 'LINEUP', 'ROLL', 'LAND'];
export const sel = () => getFlight(S.selected);
const num = id => Number($(id).value);
const toFt = n => (n <= 450 ? n * 100 : n);

/** Action contextuelle la plus utile pour le vol sélectionné (bouton « C » / barre rapide) */
export function contextFor(f) {
  if (!f || f.contact === 'gone') return null;
  if (f.contact === 'new') return { label: '☎ Contact', cmd: { type: 'ACCEPT' } };
  if (f.phase === 'DEPQ') return { label: '↦ Aligner', cmd: { type: 'LINEUP', rwy: f.rwy } };
  if (f.phase === 'LINEUP') return { label: '⇧ Décoller', cmd: { type: 'TAKEOFF', rwy: f.rwy } };
  if (f.kind === 'DEP' && !GROUND.includes(f.phase) && dist(f, S.airport.arp) >= S.airport.tmaNm - 12) return { label: '⇢ Transfert', cmd: { type: 'HANDOFF' } };
  if (f.kind === 'ARR' && !GROUND.includes(f.phase)) {
    if (!f.appr) return { label: '↘ Approche', cmd: { type: 'ILS', rwy: f.rwy } };
    if (!f.landClr) return { label: '▣ Atterrir', cmd: { type: 'LAND', rwy: f.appr.rwy } };
  }
  return null;
}
export const runContext = () => { const f = sel(), c = contextFor(f); if (c) issue(f, c.cmd); return !!c; };
export function setHdg(delta) { const f = sel(); if (!f) return; const base = Math.round(f.mode === 'HDG' ? f.tgtHdg : f.hdg); issue(f, { type: 'HDG', hdg: (((base + delta) % 360) + 360) % 360 || 360, dir: delta < 0 ? 'L' : 'R' }); }
export function setAlt(delta) { const f = sel(); if (!f) return; issue(f, { type: 'ALT', ft: Math.max(0, Math.round(f.tgtAlt / 100) * 100 + delta) }); }

export function populateAirport() {
  const A = S.airport;
  $('dctSel').innerHTML = Object.keys(A.fixes).sort().map(n => `<option>${n}</option>`).join('');
  populateRunways();
}
export function populateRunways() {
  const keep = $('rwySel').value;
  $('rwySel').innerHTML = cfg().land.map(r => `<option>${r}</option>`).join('');
  if (cfg().land.includes(keep)) $('rwySel').value = keep;
}
function fill() {
  const f = sel(); if (!f) return;
  $('hdgIn').value = Math.round(f.tgtHdg) || 360; $('altIn').value = Math.round(f.tgtAlt / 100) * 100; $('spdIn').value = Math.round(f.tgtIas);
  const r = f.appr?.rwy || f.rwy; if ([...$('rwySel').options].some(o => o.value === r)) $('rwySel').value = r;
}
const NEED = {
  acceptGo: (f) => f.contact === 'new',
  hdgL: (f, m, a) => m && a, hdgR: (f, m, a) => m && a, hdgGo: (f, m, a) => m && a, altGo: (f, m, a) => m && a, spdGo: (f, m, a) => m && a, spdFree: (f, m, a) => m && a,
  dctGo: (f, m, a) => m && a, holdGo: (f, m, a) => m && a, orbitGo: (f, m, a) => m && a, resumeGo: (f, m, a) => m && a,
  ilsGo: (f, m, a) => m && a && f.kind === 'ARR', landGo: (f, m) => m && !!f.appr, gaGo: (f, m) => m && (!!f.appr || f.phase === 'FINAL'),
  lineGo: (f, m) => m && f.phase === 'DEPQ', toGo: (f, m) => m && f.phase === 'LINEUP', xferGo: (f, m, a) => m && f.kind === 'DEP' && a
};
export function refreshConsole() {
  const f = sel(), mine = !!f && f.contact === 'mine', air = !!f && !GROUND.includes(f.phase);
  Object.keys(NEED).forEach(id => { $(id).disabled = !f || !NEED[id](f, mine, air); });
  $('selInfo').hidden = !f; $('noSel').hidden = !!f;
  if (f) {
    const st = f.contact === 'new' ? 'appel à accepter' : f.phase === 'GA' ? 'remise de gaz' : f.mode === 'ORBIT' ? 'en attente' : f.appr ? (f.appr.loc ? `établi ${f.appr.rwy}${f.appr.gs ? ' + glide' : ''}` : `autorisé ${f.appr.rwy}`) + (f.landClr ? ' · autorisé atterrir' : '') : f.mode === 'LNAV' ? `vers ${f.lnav[0] || f.lastFix || ''}` : f.mode === 'HDG' ? 'au cap' : f.phase.toLowerCase();
    setHtml($('selInfo'), `<b>${esc(f.call)}</b> · ${f.type} <span class="wk">${f.wake}</span> · ${f.kind === 'ARR' ? `${esc(f.from)} → ${S.airport.icao} piste ${f.rwy}` : `${S.airport.icao} → ${esc(f.to || '')} via ${esc(f.exit || '')} · ${f.rwy}`}<br>` +
      `<span class="kv2">Niveau <b>${alt3(f.alt)}</b>${Math.abs(f.tgtAlt - f.alt) > 100 ? ` → ${alt3(f.tgtAlt)}` : ''} · Cap <b>${hdg3(f.hdg)}</b> · Vit <b>${Math.round(f.ias)}</b> kt · Sol ${Math.round(f.gs)}</span><br><span class="muted">${esc(st)}</span>`);
  }
  const box = $('rbBox'); box.hidden = !(f && f.pending);
  if (f && f.pending) $('rbText').textContent = f.pending.text;
  const c = contextFor(f), q = $('quick'); q.hidden = !f || f.contact === 'gone';
  $('qCtx').hidden = !c; if (c) $('qCtx').textContent = c.label;
  const airMine = mine && air; $('qHL').disabled = $('qHR').disabled = $('qAD').disabled = $('qAU').disabled = !airMine;
  $('qHdg').textContent = f ? hdg3(f.mode === 'HDG' ? f.tgtHdg : f.hdg) + '°' : '—'; $('qAlt').textContent = f ? alt3(f.tgtAlt) : '—';
  $('qRb').hidden = !(f && f.pending);
}
export function initConsole() {
  const go = (id, fn) => $(id).addEventListener('click', () => { const f = sel(); const c = fn(f); if (c) issue(f, c); });
  go('acceptGo', () => ({ type: 'ACCEPT' }));
  go('hdgL', () => ({ type: 'HDG', hdg: num('hdgIn') % 360 || 360, dir: 'L' }));
  go('hdgR', () => ({ type: 'HDG', hdg: num('hdgIn') % 360 || 360, dir: 'R' }));
  go('hdgGo', () => ({ type: 'HDG', hdg: num('hdgIn') % 360 || 360, dir: null }));
  go('altGo', () => ({ type: 'ALT', ft: toFt(num('altIn')) }));
  go('spdGo', () => ({ type: 'SPD', kt: num('spdIn') }));
  go('spdFree', () => ({ type: 'CANCELSPD' }));
  go('dctGo', () => ({ type: 'DCT', fix: $('dctSel').value }));
  go('holdGo', () => ({ type: 'HOLD', fix: $('dctSel').value }));
  go('orbitGo', () => ({ type: 'ORBIT' }));
  go('resumeGo', () => ({ type: 'RESUME' }));
  go('ilsGo', () => ({ type: 'ILS', rwy: $('rwySel').value }));
  go('landGo', f => ({ type: 'LAND', rwy: f?.appr?.rwy || $('rwySel').value }));
  go('gaGo', () => ({ type: 'GOAROUND' }));
  go('lineGo', f => ({ type: 'LINEUP', rwy: f?.rwy }));
  go('toGo', f => ({ type: 'TAKEOFF', rwy: f?.rwy }));
  go('xferGo', () => ({ type: 'HANDOFF' }));
  const rb = a => () => { const f = sel(); if (f) resolve(f, a); };
  $('rbOk').onclick = rb('ok'); $('rbNo').onclick = rb('fix'); $('qOk').onclick = rb('ok'); $('qNo').onclick = rb('fix');
  $('qHL').onclick = () => setHdg(-10); $('qHR').onclick = () => setHdg(10);
  $('qAD').onclick = () => setAlt(-1000); $('qAU').onclick = () => setAlt(1000);
  $('qCtx').onclick = runContext;
  on('selected', () => { fill(); refreshConsole(); }); on('flightsChanged', refreshConsole); on('config', populateRunways);
}
