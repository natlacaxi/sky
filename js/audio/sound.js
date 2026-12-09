// Alertes sonores (WebAudio)
import { on } from '../core/events.js';
import { store } from '../core/util.js';
let ctx = null, enabled = store.get('tsc.sound', true);
export const isSoundOn = () => enabled;
export function setSound(v) { enabled = v; store.set('tsc.sound', v); if (v) tone([660], 0.1); }
export function tone(freqs, dur = 0.14, gap = 0.06, type = 'square', vol = 0.035) {
  if (!enabled) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume();
    freqs.forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * (dur + gap);
      o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + dur);
    });
  } catch (e) { /* audio indisponible */ }
}
export function initSound() {
  on('alarm', k => (k === 'los' ? tone([990, 740, 990], 0.14) : tone([660, 880], 0.16)));
  on('newcontact', () => tone([520, 780], 0.1, 0.05, 'sine', 0.05));
  on('over', () => tone([320, 240, 180], 0.3));
}
