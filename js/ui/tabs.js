import { $, $$ } from './dom.js';
export function initTabs() {
  $('tabbar').addEventListener('click', e => {
    const b = e.target.closest('[data-t]'); if (!b) return;
    $('side').dataset.tab = b.dataset.t;
    $$('#tabbar button').forEach(x => x.classList.toggle('active', x === b));
    $('panels').scrollTop = 0;
  });
}
export const showTab = t => { const b = document.querySelector(`#tabbar [data-t="${t}"]`); if (b) b.click(); };
