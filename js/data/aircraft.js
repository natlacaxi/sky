// Performances simplifiées par type (IAS en kt, taux en ft/min)
export const TYPES = {
  A319: { name: 'Airbus A319', wake: 'M', vapp: 133, rotate: 140, roll: 38, climb: 2800, desc: 2300, turn: 3, ceil: 39000 },
  A320: { name: 'Airbus A320', wake: 'M', vapp: 137, rotate: 143, roll: 40, climb: 2700, desc: 2300, turn: 3, ceil: 39000 },
  A321: { name: 'Airbus A321', wake: 'M', vapp: 141, rotate: 148, roll: 44, climb: 2500, desc: 2300, turn: 3, ceil: 39000 },
  B738: { name: 'Boeing 737-800', wake: 'M', vapp: 141, rotate: 145, roll: 42, climb: 2500, desc: 2300, turn: 3, ceil: 41000 },
  E190: { name: 'Embraer 190', wake: 'M', vapp: 128, rotate: 135, roll: 36, climb: 2600, desc: 2200, turn: 3, ceil: 41000 },
  AT76: { name: 'ATR 72-600', wake: 'M', vapp: 105, rotate: 110, roll: 30, climb: 1500, desc: 1500, turn: 3, ceil: 25000 },
  B789: { name: 'Boeing 787-9', wake: 'H', vapp: 140, rotate: 158, roll: 52, climb: 2200, desc: 2200, turn: 2.6, ceil: 43000 },
  A359: { name: 'Airbus A350-900', wake: 'H', vapp: 138, rotate: 155, roll: 50, climb: 2300, desc: 2200, turn: 2.6, ceil: 43000 },
  B77W: { name: 'Boeing 777-300ER', wake: 'H', vapp: 150, rotate: 165, roll: 56, climb: 2000, desc: 2000, turn: 2.5, ceil: 43000 },
  A388: { name: 'Airbus A380-800', wake: 'J', vapp: 145, rotate: 160, roll: 58, climb: 1900, desc: 2000, turn: 2.4, ceil: 43000 }
};
