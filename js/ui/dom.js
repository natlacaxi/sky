export const $ = id => document.getElementById(id);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const setText = (el, v) => { if (el.textContent !== String(v)) el.textContent = v; };
export const setHtml = (el, v) => { if (el.__h !== v) { el.__h = v; el.innerHTML = v; } };
