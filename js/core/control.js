// Contrôles de simulation : pause et vitesse
import { S } from './state.js';
import { emit } from './events.js';
export function setPause(p) { if (S.phase !== 'play') return; S.paused = !!p; emit('pause', S.paused); }
export const togglePause = () => setPause(!S.paused);
export function cycleSpeed() { const L = [1, 2, 4, 8], i = L.indexOf(S.speed); S.speed = L[(i + 1) % L.length]; emit('speed', S.speed); }
export function setSpeed(n) { S.speed = n; emit('speed', n); }
