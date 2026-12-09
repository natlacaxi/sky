// Ajout / retrait / recherche de vols
import { S } from '../core/state.js';
import { emit } from '../core/events.js';
export const getFlight = id => S.flights.find(f => f.id === id);
export const addFlight = f => { S.flights.push(f); emit('flightsChanged'); return f; };
export function removeFlight(f) {
  S.flights = S.flights.filter(x => x !== f);
  if (S.selected === f.id) { S.selected = null; emit('selected'); }
  emit('flightsChanged');
}
export function select(id) { S.selected = id; emit('selected'); }
