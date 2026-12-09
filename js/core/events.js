// Bus d'événements minimal pour découpler simulation et interface
const handlers = new Map();
export const on = (evt, fn) => { if (!handlers.has(evt)) handlers.set(evt, []); handlers.get(evt).push(fn); };
export const emit = (evt, data) => { (handlers.get(evt) || []).forEach(fn => fn(data)); };
