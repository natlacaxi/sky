// En-tête, ATIS, statistiques, bandeau d'alerte
import { S } from '../core/state.js';
import { on } from '../core/events.js';
import { esc, hdg3, hm, mmss } from '../core/util.js';
import { cfg, setConfig } from '../sim/runways.js';
import { $, setHtml, setText } from './dom.js';
import { populateRunways } from './console.js';

export function refreshHud() {
  const A = S.airport; if (!A || !S.cfgId) return;
  const live = S.flights.filter(f => f.contact !== 'gone');
  const los = S.stca.filter(p => p.type === 'los').length, pred = S.stca.length - los;
  setText($('mTraffic'), live.length); setText($('mAlert'), los + pred); $('mAlert').style.color = los ? 'var(--red)' : pred ? 'var(--amber)' : 'var(--green)';
  setText($('mScore'), Math.round(S.score)); setText($('mLanded'), S.stats.landed); setText($('mDep'), S.stats.departed);
  setText($('mWind'), `${hdg3(S.wx.dir)}/${S.wx.kt}`);
  setText($('clock'), `${hm(S.startClock + S.t)} · reste ${mmss(S.diff.duration - S.t)}`);
  const c = cfg();
  setHtml($('atis'), `<b>ATIS ${S.wx.info}</b> · ${esc(A.name)} <span class="muted">(${A.icao})</span><br>Vent <b>${hdg3(S.wx.dir)}°/${S.wx.kt} kt</b> · QNH <b>${S.wx.qnh}</b> · Vis ${S.wx.vis} km · ${S.wx.temp}°C<br>` +
    `Config <b>${esc(c.name)}</b><br>Atterrissages : <b>${c.land.join(' · ')}</b> · Décollages : <b>${c.dep.join(' · ')}</b><br>Altitude de transition ${A.ta} ft · Minimum ${A.msa} ft`);
  const adv = S.advice ? A.configs.find(x => x.id === S.advice) : null;
  setText($('cfgAdvice'), adv ? `Vent favorable à « ${adv.name} » : bascule recommandée.` : 'Configuration adaptée au vent.');
  $('cfgAdvice').className = adv ? 'status warnText' : 'status';
  const s = S.stats;
  setHtml($('statsBox'), [['Score', Math.round(S.score)], ['Atterrissages', s.landed], ['Départs transférés', s.departed], ['Instructions', s.handled], ['Pertes de séparation', s.los], ['Sillage', s.wake],
    ['Remises de gaz', s.ga], ['Readbacks justes', s.rbOk], ['Readbacks erronés ratés', s.rbBad + s.rbMiss], ['Transferts manqués', s.missed]].map(r => `<span>${r[0]}</span><span>${r[1]}</span>`).join(''));
  // bandeau d'alerte sur le radar
  const bar = $('alertBar'), a = S.stca.find(p => p.type === 'los') || S.stca.find(p => p.type === 'pred') || S.stca[0];
  if (a) {
    const d = Math.hypot(a.a.x - a.b.x, a.a.y - a.b.y);
    bar.hidden = false; bar.className = 'alertBar ' + (a.type === 'los' ? 'los' : 'pred');
    bar.textContent = a.type === 'los' ? `⚠ PERTE DE SÉPARATION ${a.a.call} / ${a.b.call} · ${d.toFixed(1)} NM` : a.type === 'wake' ? `Sillage ${a.b.call} derrière ${a.a.call} : ${a.gap.toFixed(1)}/${a.need} NM` : `Conflit prévu ${a.a.call} / ${a.b.call} dans ${Math.round(a.t)} s`;
  } else if (adv) { bar.hidden = false; bar.className = 'alertBar info'; bar.textContent = `Vent : configuration « ${adv.name} » recommandée (onglet Infos).`; }
  else bar.hidden = true;
}
export function populateConfigs() {
  $('cfgSel').innerHTML = S.airport.configs.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('');
  $('cfgSel').value = S.cfgId;
}
export function initHud() {
  $('cfgBtn').onclick = () => { setConfig($('cfgSel').value); populateRunways(); refreshHud(); };
  on('config', () => { $('cfgSel').value = S.cfgId; refreshHud(); });
  on('score', refreshHud);
}
