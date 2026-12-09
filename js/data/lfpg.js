// Paris-Charles de Gaulle (LFPG). Pistes, longueurs, IF/FAF ILS et noms de points issus de l'AIP France ;
// positions des autres points : approximations de jeu (non utilisables pour la navigation).
import { makeProjector } from '../sim/geo.js';
import { runwayPair } from './helpers.js';
const arp = { lat: 49.0086, lon: 2.5436 }, P = makeProjector(arp), xy = P.xy;
const fx = (x, y, extra = {}) => ({ x, y, ...extra });
export const LFPG = {
  icao: 'LFPG', iata: 'CDG', name: 'Paris-Charles de Gaulle', city: 'Paris', arp, elev: 392, magVar: 1,
  ta: 4000, msa: 2000, tmaNm: 45, range: 55, tf: 1.5, initAlt: 6000, exitAlt: 10000, independent: true,
  appName: 'De Gaulle Approche', twrName: 'De Gaulle Tour', ctrName: 'Paris Contrôle',
  blurb: 'Quatre pistes parallèles en deux doublets, atterrissages en piste extérieure, décollages en piste intérieure.',
  runways: {
    ...runwayPair({ pair: '09L/27R', a: '09L', b: '27R', hdg: 88, lenM: 2700, off: -0.22, center: { x: 1.0, y: 0.81 }, elev: 387 }),
    ...runwayPair({ pair: '09R/27L', a: '09R', b: '27L', hdg: 88, lenM: 4200, off: 0, center: { x: 1.0, y: 0.81 }, elev: 387 }),
    ...runwayPair({ pair: '08L/26R', a: '08L', b: '26R', hdg: 83, lenM: 4215, off: 0, center: { x: 1.5, y: -0.7 }, elev: 338 }),
    ...runwayPair({ pair: '08R/26L', a: '08R', b: '26L', hdg: 83, lenM: 2700, off: 0.22, center: { x: 1.5, y: -0.7 }, elev: 338 })
  },
  configs: [
    { id: 'W', name: 'Flux ouest (26/27)', land: ['27R', '26L'], dep: ['27L', '26R'] },
    { id: 'E', name: 'Flux est (08/09)', land: ['09L', '08R'], dep: ['09R', '08L'] }
  ],
  wind0: [{ dir: 250, kt: 11 }, { dir: 240, kt: 14 }, { dir: 80, kt: 8 }],
  fixes: {
    PGS: fx(0, 0, { type: 'vor' }),
    IG26R: xy(49.01669, 2.95697), IG27L: xy(49.04519, 2.98600),
    MOPAR: fx(-22, 14, { major: true }), KOLIV: fx(-29.4, 14.5), CREIL: fx(-1.2, 14.5),
    BANOX: fx(-28, -20, { major: true }), DOMUS: fx(-12, -14),
    LORNI: fx(24, 20, { major: true }), BUNOR: fx(11, 17), OKIPA: fx(40, -10, { major: true }), MOSUD: fx(22, -7),
    LUKIP: fx(-52, 17, { major: true }), SABLE: fx(-50, 34, { major: true }), KEPER: fx(-38, -38, { major: true }), ROMGO: fx(-50, -22, { major: true }),
    XERAM: fx(38, 36, { major: true }), ENORI: fx(50, 14, { major: true }), NANOP: fx(46, -26, { major: true }), BIBAX: fx(20, 50, { major: true }),
    ABB: fx(-5, 52, { major: true }), OPALE: fx(3, -50, { major: true }), LOGNI: fx(36, -36, { major: true }), KOVAK: fx(-46, 22, { major: true })
  },
  entries: [
    { fix: 'LUKIP', flow: 'W', side: 'N', w: 2, alt: 17000, ias: 290, route: ['KOLIV', 'MOPAR', 'CREIL'], from: ['EGLL', 'LEMD', 'KJFK'] },
    { fix: 'SABLE', flow: 'W', side: 'N', w: 2, alt: 17000, ias: 290, route: ['MOPAR', 'CREIL'], from: ['EGLL', 'EGCC', 'EIDW'] },
    { fix: 'KEPER', flow: 'W', side: 'S', w: 2, alt: 18000, ias: 290, route: ['BANOX', 'DOMUS'], from: ['LEBL', 'LPPT', 'GMMN'] },
    { fix: 'ROMGO', flow: 'W', side: 'S', w: 2, alt: 18000, ias: 290, route: ['BANOX', 'DOMUS'], from: ['LEMD', 'LFBO', 'GCLP'] },
    { fix: 'XERAM', flow: 'E', side: 'N', w: 2, alt: 17000, ias: 290, route: ['LORNI', 'BUNOR'], from: ['EDDF', 'EKCH', 'EPWA'] },
    { fix: 'BIBAX', flow: 'E', side: 'N', w: 2, alt: 17000, ias: 290, route: ['LORNI', 'BUNOR'], from: ['EHAM', 'ESSA', 'EGLL'] },
    { fix: 'ENORI', flow: 'E', side: 'S', w: 2, alt: 19000, ias: 290, route: ['OKIPA', 'MOSUD'], from: ['LIRF', 'LTFM', 'OMDB'] },
    { fix: 'NANOP', flow: 'E', side: 'S', w: 2, alt: 19000, ias: 290, route: ['OKIPA', 'MOSUD'], from: ['LFMN', 'LIMC', 'LSZH'] }
  ],
  exits: [
    { fix: 'ABB', w: 3, dest: ['EGLL', 'EGKK', 'EHAM'] }, { fix: 'OPALE', w: 3, dest: ['LEMD', 'LEBL', 'LPPT'] },
    { fix: 'LOGNI', w: 3, dest: ['LFMN', 'LIRF', 'LFML'] }, { fix: 'KOVAK', w: 2, dest: ['KJFK', 'KBOS', 'CYUL'] }
  ],
  airlines: { AFR: 12, DLH: 2, BAW: 2, KLM: 2, UAE: 2, QTR: 1, AAL: 1, DAL: 1, UAL: 1, IBE: 1, TAP: 1, SWR: 1, ITY: 1, SAS: 1, TVF: 2 },
  nearby: [{ icao: 'LFPB', ...xy(48.9694, 2.4414) }, { icao: 'LFPO', ...xy(48.7233, 2.3794) }, { icao: 'LFOB', ...xy(49.4544, 2.1128) }],
  coast: null
};
