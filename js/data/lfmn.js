// Nice Côte d'Azur (LFMN). Pistes, seuils FAF/IF et noms de procédures issus de l'AIP France ;
// positions des autres points : approximations de jeu (non utilisables pour la navigation).
import { makeProjector } from '../sim/geo.js';
import { runwayPair } from './helpers.js';
const arp = { lat: 43.6642, lon: 7.2153 }, P = makeProjector(arp), xy = P.xy;
const fx = (x, y, extra = {}) => ({ x, y, ...extra });
export const LFMN = {
  icao: 'LFMN', iata: 'NCE', name: 'Nice Côte d’Azur', city: 'Nice', arp, elev: 12, magVar: 3,
  ta: 5000, msa: 3000, tmaNm: 40, range: 60, tf: 1.0, initAlt: 6000, exitAlt: 9000, independent: false,
  appName: 'Nice Approche', twrName: 'Nice Tour', ctrName: 'Marseille Contrôle',
  blurb: 'Pistes parallèles 04/22 en bord de mer, finale ILS 04 depuis la mer, relief au nord.',
  runways: {
    ...runwayPair({ pair: '04L/22R', a: '04L', b: '22R', hdg: 46, lenM: 2570, off: -0.1, elev: 12, appA: 'ILS', appB: 'RNP' }),
    ...runwayPair({ pair: '04R/22L', a: '04R', b: '22L', hdg: 46, lenM: 2960, off: 0.1, elev: 12, appA: 'ILS', appB: 'RNP' })
  },
  configs: [
    { id: '04', name: 'Face au 04 (NE)', land: ['04R'], dep: ['04L'] },
    { id: '22', name: 'Face au 22 (SO)', land: ['22L'], dep: ['22R'] }
  ],
  wind0: [{ dir: 50, kt: 9 }, { dir: 230, kt: 11 }, { dir: 20, kt: 6 }],
  fixes: {
    NIZ: fx(0.8, -0.6, { type: 'vor' }),
    ABLAK: fx(-65.6, 20.6), ABILI: fx(-55.2, 24.6), AMFOU: fx(-36.6, 26.4, { major: true }),
    TIPIK: fx(-22.0, 20.9), MUS: fx(-14.5, 13.8, { major: true }),
    FN04R: { ...xy(43.4959, 7.0090), major: true }, FN04L: xy(43.5062, 7.0046),
    IN22Z: { ...xy(43.6305, 7.3932), major: true },
    LANKO: fx(-40, 3, { major: true }), RUBIT: fx(-44, -12, { major: true }), SODRI: fx(52, -8, { major: true }),
    OKTET: fx(-28, 48, { major: true }), IRMAR: fx(-8, 52, { major: true }), VAREK: fx(24, -44, { major: true }), LONSU: fx(-12, -46, { major: true })
  },
  entries: [
    { fix: 'AMFOU', w: 3, alt: 16000, ias: 280, route: ['TIPIK', 'MUS'], from: ['LFPG', 'EGLL', 'EHAM', 'LFBO'] },
    { fix: 'OKTET', w: 2, alt: 15000, ias: 290, route: ['MUS'], from: ['EDDF', 'EGKK', 'LSZH'] },
    { fix: 'IRMAR', w: 1, alt: 14000, ias: 290, route: ['MUS'], from: ['EHAM', 'EKCH', 'ESSA'] },
    { fix: 'SODRI', w: 2, alt: 14000, ias: 280, route: ['IN22Z'], from: ['LIRF', 'LIMC', 'LGAV'] },
    { fix: 'LONSU', w: 2, alt: 11000, ias: 270, route: ['FN04R'], from: ['LEBL', 'LEMD', 'LFKJ', 'LPPT'] }
  ],
  exits: [
    { fix: 'LANKO', w: 2, dest: ['LFML', 'LFBO', 'LEMD'] }, { fix: 'RUBIT', w: 1, dest: ['LEBL', 'LEPA', 'LEMD'] },
    { fix: 'SODRI', w: 2, dest: ['LIRF', 'LIMC', 'LGAV'] }, { fix: 'OKTET', w: 3, dest: ['LFPG', 'EGLL', 'EHAM', 'EDDF'] },
    { fix: 'IRMAR', w: 2, dest: ['EDDF', 'EGKK', 'EKCH'] }, { fix: 'VAREK', w: 1, dest: ['LFKJ', 'LICC'] }, { fix: 'LONSU', w: 1, dest: ['LFKB', 'LEPA'] }
  ],
  airlines: { EZY: 5, EJU: 3, AFR: 4, BAW: 2, DLH: 2, RYR: 2, VLG: 1, KLM: 1, SWR: 1, UAE: 1, TVF: 2, ITY: 1, EZS: 1 },
  nearby: [{ icao: 'LFMD', ...xy(43.5420, 6.9535) }],
  coast: [xy(43.40, 6.60), xy(43.42, 6.74), xy(43.52, 6.93), xy(43.55, 7.02), xy(43.545, 7.13), xy(43.58, 7.12), xy(43.655, 7.205), xy(43.695, 7.27),
    xy(43.68, 7.33), xy(43.73, 7.42), xy(43.775, 7.50), xy(43.79, 7.60), xy(43.86, 7.95), xy(43.9, 8.3)]
};
