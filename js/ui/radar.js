// Rendu du scope radar (canvas 2D) : fond, pistes, points, trafic, alertes
import { S } from '../core/state.js';
import { alt3, hdg3 } from '../core/util.js';
import { vec } from '../sim/geo.js';
import { cfg } from '../sim/runways.js';
import { rangeNm, toScreen, view } from './view.js';

const C = { bg: '#06131e', sea: '#08212f', ring: '#143549', tma: '#2a6a80', rwy: '#a9bcc8', loc: '#2a9d86', fix: '#4f89a6', route: '#17394c',
  mine: '#73e2a2', dep: '#8ebaff', sel: '#62d8ef', red: '#ff6b6b', amber: '#f5c46e', txt: '#9bb6c5' };
const GROUND = ['DEPQ', 'LINEUP', 'ROLL'];

function line(ctx, a, b, col, w = 1, dash) {
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.setLineDash(dash || []);
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.setLineDash([]);
}
function circle(ctx, c, r, col, w = 1, dash) {
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.setLineDash(dash || []);
  ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
}

function drawSea(ctx, A) {
  if (!A.coast) return;
  const first = A.coast[0], last = A.coast[A.coast.length - 1];
  const poly = [{ x: -400, y: first.y }, ...A.coast, { x: 400, y: last.y }, { x: 400, y: -400 }, { x: -400, y: -400 }];
  ctx.fillStyle = C.sea; ctx.beginPath();
  poly.forEach((p, i) => { const s = toScreen(p.x, p.y); i ? ctx.lineTo(s.x, s.y) : ctx.moveTo(s.x, s.y); });
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#1b4a60'; ctx.lineWidth = 1.2; ctx.beginPath();
  A.coast.forEach((p, i) => { const s = toScreen(p.x, p.y); i ? ctx.lineTo(s.x, s.y) : ctx.moveTo(s.x, s.y); }); ctx.stroke();
}
function drawRings(ctx, A) {
  const c = toScreen(0, 0), step = [1, 2, 5, 10, 20, 25, 50].find(s => s * view.ppn >= 64) || 50;
  ctx.font = '10px ui-monospace,monospace'; ctx.fillStyle = '#3f6b82';
  for (let r = step; r <= 250; r += step) {
    const px = r * view.ppn; if (px > Math.max(view.cw, view.ch) * 1.8) break;
    circle(ctx, c, px, C.ring, 1);
    const lx = c.x + px * 0.7071, ly = c.y - px * 0.7071; if (lx > 0 && lx < view.cw && ly > 10 && ly < view.ch) ctx.fillText(`${r}`, lx + 3, ly - 2);
  }
  circle(ctx, c, A.tmaNm * view.ppn, C.tma, 1.2, [8, 6]);
}
function drawRunways(ctx, A) {
  const conf = cfg(), pairs = new Set();
  ctx.font = '10px ui-monospace,monospace';
  Object.values(A.runways).forEach(rw => {
    if (!pairs.has(rw.pair)) { pairs.add(rw.pair); const a = toScreen(rw.thr.x, rw.thr.y), b = toScreen(rw.end.x, rw.end.y); line(ctx, a, b, C.rwy, Math.max(2, Math.min(5, 0.07 * view.ppn))); }
    const u = vec(rw.hdg), s = toScreen(rw.thr.x, rw.thr.y), isLand = conf.land.includes(rw.id);
    if (isLand) {
      const far = toScreen(rw.thr.x - u.x * 16, rw.thr.y - u.y * 16); line(ctx, s, far, C.loc, 1, [6, 5]);
      for (let n = 2; n <= 16; n += 2) {
        const p = toScreen(rw.thr.x - u.x * n, rw.thr.y - u.y * n), nx = u.y * 3, ny = u.x * 3;
        if (n * view.ppn > 14) { line(ctx, { x: p.x - nx, y: p.y - ny }, { x: p.x + nx, y: p.y + ny }, C.loc, 1); if (n % 4 === 0 || view.ppn > 6) { ctx.fillStyle = C.loc; ctx.fillText(n, p.x + 5, p.y - 3); } }
      }
    }
    ctx.fillStyle = isLand ? '#7fe0c8' : conf.dep.includes(rw.id) ? '#8ebaff' : '#5d7f92';
    const dx = u.x, dy = -u.y; ctx.fillText(rw.id, s.x - dx * 24 - 10, s.y - dy * 24 + 3);
  });
}
function drawFixes(ctx, A) {
  ctx.font = '9.5px ui-monospace,monospace';
  A.entries.filter(e => !e.flow || e.flow === S.cfgId).forEach(e => {
    const pts = [e.fix, ...e.route].map(n => A.fixes[n]).filter(Boolean).map(p => toScreen(p.x, p.y));
    for (let i = 1; i < pts.length; i++) line(ctx, pts[i - 1], pts[i], C.route, 1, [4, 4]);
  });
  Object.entries(A.fixes).forEach(([name, p]) => {
    const s = toScreen(p.x, p.y); if (s.x < -20 || s.y < -20 || s.x > view.cw + 20 || s.y > view.ch + 20) return;
    ctx.strokeStyle = C.fix; ctx.lineWidth = 1; ctx.beginPath();
    if (p.type === 'vor') ctx.arc(s.x, s.y, 4, 0, Math.PI * 2);
    else { ctx.moveTo(s.x, s.y - 4); ctx.lineTo(s.x + 3.5, s.y + 3); ctx.lineTo(s.x - 3.5, s.y + 3); ctx.closePath(); }
    ctx.stroke();
    if (p.major || view.ppn > 2.4) { ctx.fillStyle = '#5b94b1'; ctx.fillText(name, s.x + 6, s.y + 3); }
  });
  ctx.fillStyle = '#6a8a9b';
  (A.nearby || []).forEach(n => { const s = toScreen(n.x, n.y); circle(ctx, s, 3.5, '#6a8a9b'); ctx.fillText(n.icao, s.x + 6, s.y + 3); });
}

const OFFS = [[14, -30], [14, 8], [-14, -30], [-14, 8]];
function drawFlights(ctx) {
  const stcaIds = new Set(); S.stca.forEach(p => { if (p.type === 'los') { stcaIds.add(p.a.id); stcaIds.add(p.b.id); } });
  const blink = Math.floor(performance.now() / 450) % 2, small = view.cw < 560, fs = small ? 10 : 11;
  // alertes entre paires
  S.stca.forEach(p => {
    const a = toScreen(p.a.x, p.a.y), b = toScreen(p.b.x, p.b.y);
    if (p.type === 'los') { line(ctx, a, b, C.red, 2); circle(ctx, a, 1.5 * view.ppn, C.red, 1, [4, 3]); circle(ctx, b, 1.5 * view.ppn, C.red, 1, [4, 3]); }
    else line(ctx, a, b, C.amber, 1.4, p.type === 'wake' ? [2, 3] : [6, 4]);
  });
  S.flights.forEach(f => {
    const s = toScreen(f.x, f.y), sel = f.id === S.selected, gone = f.contact === 'gone';
    if (s.x < -80 || s.y < -80 || s.x > view.cw + 80 || s.y > view.ch + 80) return;
    const ground = GROUND.includes(f.phase);
    let col = sel ? C.sel : f.contact === 'new' ? (blink ? '#ffffff' : C.amber) : stcaIds.has(f.id) ? C.red : f.kind === 'DEP' ? C.dep : C.mine;
    ctx.globalAlpha = gone ? 0.4 : 1;
    if (!ground) f.trail.forEach((t, i) => { const q = toScreen(t.x, t.y); ctx.fillStyle = col; ctx.globalAlpha = (gone ? 0.4 : 1) * (i + 1) / f.trail.length * 0.5; ctx.fillRect(q.x - 1, q.y - 1, 2, 2); });
    ctx.globalAlpha = gone ? 0.4 : 1;
    const trk = (f.trk ?? f.hdg) * Math.PI / 180;
    if (!ground) line(ctx, s, { x: s.x + Math.sin(trk) * f.gs / 60 * view.ppn, y: s.y - Math.cos(trk) * f.gs / 60 * view.ppn }, col, 1);
    ctx.fillStyle = col; ctx.beginPath();
    if (ground) ctx.rect(s.x - 3, s.y - 3, 6, 6); else { ctx.moveTo(s.x, s.y - 5); ctx.lineTo(s.x + 5, s.y); ctx.lineTo(s.x, s.y + 5); ctx.lineTo(s.x - 5, s.y); ctx.closePath(); }
    ctx.fill();
    if (sel) circle(ctx, s, 13, C.sel, 1.2, [4, 3]);
    if (ground && !sel && view.ppn < 14) { ctx.globalAlpha = 1; return; }
    // bloc de données
    const o = OFFS[f.id % 4], bx = s.x + o[0], by = s.y + o[1], right = o[0] > 0;
    line(ctx, s, { x: bx, y: by + 12 }, col, 0.7);
    ctx.font = `${sel ? 'bold ' : ''}${fs}px ui-monospace,monospace`; ctx.textAlign = right ? 'left' : 'right';
    const l1 = f.call + (f.pending ? ' ?' : '') + (f.contact === 'new' ? ' ☎' : '');
    const arrow = f.tgtAlt > f.alt + 100 ? '↑' : f.tgtAlt < f.alt - 100 ? '↓' : '';
    const l2 = ground ? `${f.phase === 'DEPQ' ? 'PRÊT' : f.phase === 'LINEUP' ? 'ALIGNÉ' : 'ROULAGE'} ${f.rwy}` : `${alt3(f.alt)}${arrow ? arrow + alt3(f.tgtAlt) : ''} ${Math.round(f.gs / 10)}`;
    const tag = f.phase === 'GA' ? 'RDG' : f.mode === 'ORBIT' ? 'ORB' : f.appr ? (f.appr.loc ? 'LOC' : 'APP') + f.appr.rwy : f.kind === 'ARR' ? '→' + f.rwy : f.exit || '';
    const l3 = sel || view.ppn > 5 ? `${f.type} ${f.wake} ${tag}` : '';
    if (sel) { ctx.fillStyle = '#050f18cc'; const w = Math.max(l1.length, l2.length, l3.length) * fs * 0.62; ctx.fillRect(right ? bx - 2 : bx - w - 2, by - fs, w + 4, fs * 3 + 4); }
    ctx.fillStyle = col; ctx.fillText(l1, bx, by); ctx.fillStyle = '#b8cfda'; ctx.fillText(l2, bx, by + fs + 1);
    if (l3) { ctx.fillStyle = '#8fb0c0'; ctx.fillText(l3, bx, by + 2 * fs + 2); }
    ctx.textAlign = 'left'; ctx.globalAlpha = 1;
  });
}
export function draw(ctx) {
  const { cw, ch, dpr } = view;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = C.bg; ctx.fillRect(0, 0, cw, ch);
  const A = S.airport; if (!A || !S.cfgId) return;
  drawSea(ctx, A); drawRings(ctx, A); drawRunways(ctx, A); drawFixes(ctx, A); drawFlights(ctx);
  ctx.font = '11px ui-monospace,monospace'; ctx.fillStyle = C.txt;
  ctx.fillText(`${A.icao} · ${Math.round(rangeNm())} NM · ${A.configs.find(c => c.id === S.cfgId).name}`, 10, 18);
  const f = S.flights.find(x => x.id === S.selected);
  if (f) { ctx.fillStyle = C.sel; ctx.font = 'bold 12px ui-monospace,monospace'; ctx.fillText(`▸ ${f.call}  ${f.type}  ${hdg3(f.hdg)}°`, 10, 34); }
  if (S.paused) { ctx.fillStyle = C.amber; ctx.font = 'bold 15px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText('— PAUSE —', cw / 2, ch / 2); ctx.textAlign = 'left'; }
}
