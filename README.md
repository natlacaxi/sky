# TalcoSkyControl (TSC) v1.1

Jeu de contrôle aérien (Approche + Tour) en PWA, sur Nice Côte d'Azur (LFMN) et Paris-Charles de Gaulle (LFPG). Responsive téléphone, tablette, ordinateur, installable, jouable hors ligne.

## Structure (favicons et icônes à la racine)
- `index.html`, `manifest.webmanifest`, `sw.js`, `favicon.*`, `icon-*.png`, `apple-touch-icon.png`
- `css/` : `base.css`, `layout.css` (responsive), `components.css`
- `js/main.js` : point d'entrée (ES modules, à servir en HTTPS ou localhost)
- `js/core/` : `config`, `state`, `events`, `util`, `control`, `clock` (boucle)
- `js/data/` : `lfmn`, `lfpg`, `airports`, `aircraft`, `airlines`, `helpers`
- `js/sim/` : `geo`, `weather`, `runways`, `navigation` (LNAV, ILS, remise de gaz, décollage), `flight`, `traffic`, `separation`, `scoring`, `engine`, `registry`
- `js/atc/` : `commands`, `parser` (phrases libres), `phraseology`, `readback`, `radio`
- `js/ui/` : `radar`, `radar-input`, `view`, `console`, `strips`, `hud`, `tabs`, `dialogs`, `keyboard`, `dom`
- `js/audio/` : `sound`, `voice` ; `js/pwa/` : `platform`, `updates`

## Fonctionnalités de contrôle
- Radar à l'échelle réelle (NM), pistes à leur position, axes d'approche gradués, points de procédures, côte (Nice), aéroports voisins (Paris).
- Arrivées : acceptation de l'appel radio, STAR jusqu'au point d'entrée puis attente, vecteurs (cap G/D), niveaux, vitesses (250 kt sous 10 000 ft), direct, attente, 360°, approche ILS/RNP avec capture du LOC (≤ 45°) puis du plan de descente, autorisation d'atterrir, remise de gaz (pas d'autorisation, piste occupée, approche instable).
- Départs : file d'attente au point d'attente, alignement, décollage, SID vers le point de sortie, transfert au Centre au bon niveau.
- Occupation de piste, configurations de pistes selon le vent (Nice 04/22, Paris flux ouest/est), changement conseillé, vent qui dévie les trajectoires, ATIS.
- Séparation radar 3 NM / 1000 ft, alerte de trajectoire (STCA), espacement de turbulence de sillage en finale (J/H/M/L), collision = fin de partie.
- Collationnement pilote avec erreurs possibles (cap, niveau, vitesse, piste) : valider (✓) ou corriger (✗).
- Phrase libre (français/anglais) et dictée vocale, voix des pilotes, alertes sonores.
- 3 niveaux (Formation, Contrôleur, Expert), bilan de service, meilleur score sauvegardé.

## Données
Pistes, longueurs, seuils FAF/IF ILS et noms de procédures : AIP France (SIA). Positions des autres points et routes d'arrivée/départ : approximations de jeu. Aucune utilisation pour la navigation réelle.
