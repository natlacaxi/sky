// Constantes de jeu : minima de séparation, difficultés, délais
export const VERSION = '1.1.0';
export const SEP = { nm: 3, ft: 1000, predictSec: 100, collNm: 0.4, collFt: 400 };
/** Espacement mini en finale (NM) selon catégories de turbulence : leader -> suiveur */
export const WAKE_NM = { J: { J: 4, H: 6, M: 7, L: 8 }, H: { H: 4, M: 5, L: 6 }, M: { L: 5 }, L: {} };
export const WAKE_DEFAULT = 3;
export const T = {
  acceptSec: 60, readbackSec: 25, depWaitSec: 240, orbitDegSec: 3,
  gsFtPerNm: 318.7, locConeDeg: 45, locRangeNm: 25, rotSec: 45
};
export const DIFFS = {
  trainee: { id: 'trainee', label: 'Formation', blurb: 'Trafic léger, aucune erreur de readback.', arr: 8, dep: 5, err: 0, duration: 20 * 60, speed: 2, windVar: 0.3 },
  normal: { id: 'normal', label: 'Contrôleur', blurb: 'Trafic soutenu, quelques readbacks erronés.', arr: 18, dep: 12, err: 0.07, duration: 30 * 60, speed: 2, windVar: 1 },
  expert: { id: 'expert', label: 'Expert', blurb: 'Trafic dense, readbacks erronés, vent changeant.', arr: 30, dep: 22, err: 0.14, duration: 45 * 60, speed: 4, windVar: 2 }
};
