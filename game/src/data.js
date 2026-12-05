// TERMINATOR RUN — game data: worlds, veins, crew and the four scripted shots.
// Every number on a frame is written here once, as data. ledger.js proves the
// totals add up; render.js only draws what these tables say. No wall-clock,
// no network, no randomness at read time: the same seed always draws the same run.
//
// Hand-verified arithmetic (checked by ledger.js verifyAll, 12 checks):
//   COVER battery:  100 + 10 - 36 - 24 - 8 - 10 - 18 = 14
//   COVER ore:      2100 + 1950 + 2400 + 1850 = 8300
//   MID battery:    100 - 18 - 12 - 5 + 8 - 5 = 68
//   MID ore:        2100 + 1950 = 4050
//   DEPART battery: 100 - 4 = 96
//   DEBRIEF battery: 100 + 42 - 60 - 32 - 10 - 10 - 21 = 9
//   DEBRIEF ore:    2100 + 1950 + 2400 + 1850 + 3400 + 2600 = 14300
//   DEBRIEF base:   525 + 1950 + 600 + 1850 + 850 + 650 = 6425
//   DEBRIEF bonus:  1575 + 0 + 1800 + 0 + 2550 + 1950 = 7875; 6425 + 7875 = 14300
//   Inventory: 12 x 3 = 36 crosses, 12 x 4 = 48 veins, 12 x 2 = 24 dawn banks.

export const SEED = 34556825; // drand round of the repo anchor, the run's fixed seed

export const INVENTORY = {
  worlds: 12,
  crossesPerWorld: 3,
  veinsPerWorld: 4,
  banksPerWorld: 2,
  frosts: 18,
  crew: 4,
};
export const TOTAL_CROSSES = INVENTORY.worlds * INVENTORY.crossesPerWorld; // 36
export const TOTAL_VEINS = INVENTORY.worlds * INVENTORY.veinsPerWorld; // 48
export const TOTAL_BANKS = INVENTORY.worlds * INVENTORY.banksPerWorld; // 24

export const WORLDS = [
  'MERIDIAN', 'HALCYON', 'KESTREL', 'AURELIA', 'SOLENNE', 'VESPER',
  'THAW', 'UMBRA', 'SOLSTICE', 'PERIHELION', 'NADIR', 'ZENITH',
];

export const VEIN_KINDS = ['SHARD', 'SPINE', 'KNOT', 'BLOOM'];

// 48 veins = 12 worlds x 4 kinds, named WORLD + KIND. The six richest are the
// ones the hard run banks; the rest are charted, left in the dark.
export const VEINS = WORLDS.flatMap((w) => VEIN_KINDS.map((k) => `${w} ${k}`));

export const CREW = [
  { name: 'MARA', role: 'DRIVER', darkHours: 11, state: 'EXHAUSTED' },
  { name: 'IDO', role: 'DRILLER', darkHours: 7, state: 'READY' },
  { name: 'SEN', role: 'SCANNER', darkHours: 6, state: 'READY' },
  { name: 'RU', role: 'ENGINEER', darkHours: 4, state: 'READY' },
];

// One ledger line: label, signed amount, and the running total after it.
// The running totals are written out so the frame can be hand-added line by line.
function ledgerLine(label, amount, after) {
  return { label, amount, after };
}

export const SHOTS = {
  cover: {
    id: 'cover',
    world: 9, cross: 22,
    title: 'TERMINATOR RUN',
    subtitle: 'RIDE THE LINE BETWEEN LIGHT AND DARK',
    battery: 14, frost: 61, hull: 78,
    darkIn: '0:42', frostIn: '3 MIN', nightTemp: '-120°C',
    gate: 'DAWN GATE 17 — 420 M',
    vein: { name: 'SOLSTICE KNOT', base: 850, mult: 4, value: 3400 },
    batteryLedger: [
      ledgerLine('START', 100, 100),
      ledgerLine('LIGHT +2%/MIN x 5 MIN', 10, 110),
      ledgerLine('DARK -3%/MIN x 12 MIN', -36, 74),
      ledgerLine('DIG -4% x 6', -24, 50),
      ledgerLine('SCAN -1% x 8', -8, 42),
      ledgerLine('DE-ICE -5% x 2', -10, 32),
      ledgerLine('FROST DRAIN', -18, 14),
    ],
    oreLedger: [
      ledgerLine('AURELIA SHARD', 2100, 2100),
      ledgerLine('KESTREL SPINE', 1950, 4050),
      ledgerLine('HALCYON KNOT', 2400, 6450),
      ledgerLine('MERIDIAN BLOOM', 1850, 8300),
    ],
    log: [
      '08:12  VEIN AURELIA +2,100 BANKED',
      '08:31  VEIN KESTREL +1,950 BANKED',
      '08:47  FROST 61% — DE-ICE -5%',
      '09:02  VEIN HALCYON +2,400 BANKED',
      '09:19  SCAN SOLSTICE KNOT — RICH 850',
      '09:26  CROSS 22 — DARK IN 0:42',
    ],
    decision: {
      head: 'THE CHOICE — CROSS 22 OF 36',
      cross: { key: '[X] CROSS INTO DARK', lines: ['VEIN 3,400 x4 = 13,600 ORE', 'BATTERY -3%/MIN · FROST RISING'] },
      hold: { key: '[L] HOLD THE LIGHT', lines: ['VEIN x1 = 3,400 ORE', 'CHARGE +2%/MIN · SAFE'] },
      foot: 'BANK IT AT DAWN OR LOSE IT IN THE DARK',
    },
    crewNote: 'CREW 4 — MARA TIRED (6 DARK-HOURS)',
    threat: 'HULL ICING ON PANEL 2',
  },

  depart: {
    id: 'depart',
    world: 1, cross: 1,
    title: 'TERMINATOR RUN',
    subtitle: 'FIRST LIGHT — LEAVE THE DAWN GATE',
    battery: 96, frost: 0, hull: 100,
    darkIn: '2:10', frostIn: '—', nightTemp: '-120°C',
    gate: 'DAWN GATE 1 — BANK 0',
    vein: { name: 'MERIDIAN SHARD', base: 1200, mult: 4, value: 4800 },
    batteryLedger: [
      ledgerLine('START', 100, 100),
      ledgerLine('SCAN -1% x 4', -4, 96),
    ],
    oreLedger: [
      ledgerLine('BANKED SO FAR', 0, 0),
    ],
    log: [
      '06:00  DEPART DAWN GATE 1',
      '06:04  SCAN MERIDIAN SHARD — RICH 1,200',
      '06:05  SUN LOW — TERMINATOR 300 M AHEAD',
      '06:06  FIRST CROSSING — CHOOSE',
    ],
    decision: {
      head: 'THE FIRST CROSSING — 1 OF 36',
      cross: { key: '[X] CROSS INTO DARK', lines: ['VEIN 1,200 x4 = 4,800 ORE', 'BATTERY -3%/MIN · FROST RISING'] },
      hold: { key: '[L] HOLD THE LIGHT', lines: ['VEIN x1 = 1,200 ORE', 'CHARGE +2%/MIN · SAFE'] },
      foot: 'BANK IT AT DAWN OR LOSE IT IN THE DARK',
    },
    crewNote: 'CREW 4 — ALL READY',
    threat: 'NIGHT -120°C AHEAD',
  },

  mid: {
    id: 'mid',
    world: 5, cross: 11,
    title: 'TERMINATOR RUN',
    subtitle: 'IN THE DARK — DIG BY HEADLIGHT',
    battery: 68, frost: 44, hull: 88,
    darkIn: '1:05', frostIn: '6 MIN', nightTemp: '-120°C',
    gate: 'DAWN GATE 9 AHEAD — 180 M',
    vein: { name: 'THAW BLOOM', base: 650, mult: 4, value: 2600 },
    batteryLedger: [
      ledgerLine('START', 100, 100),
      ledgerLine('DARK -3%/MIN x 6 MIN', -18, 82),
      ledgerLine('DIG -4% x 3', -12, 70),
      ledgerLine('SCAN -1% x 5', -5, 65),
      ledgerLine('LIGHT +2%/MIN x 4 MIN', 8, 73),
      ledgerLine('DE-ICE -5% x 1', -5, 68),
    ],
    oreLedger: [
      ledgerLine('AURELIA SHARD', 2100, 2100),
      ledgerLine('KESTREL SPINE', 1950, 4050),
    ],
    log: [
      '07:40  CROSS 11 — INTO THE DARK',
      '07:44  SCAN THAW BLOOM — RICH 650',
      '07:47  FROST 44% — LENS ICING',
      '07:51  DAWN GATE 9 — 180 M AHEAD',
    ],
    decision: {
      head: 'SCAN OR DIG — VEIN THAW 650',
      cross: { key: '[D] DIG NOW', lines: ['VEIN 650 x4 = 2,600 ORE', 'BATTERY -4% · FROST +6%'] },
      hold: { key: '[S] SCAN NEXT', lines: ['VALUE UNKNOWN', 'BATTERY -1% · STAY DARK'] },
      foot: 'DIG BLIND OR PAY TO KNOW',
    },
    crewNote: 'CREW 4 — SEN ON SCANNER',
    threat: 'FROST ON THE LENS — 44%',
  },

  debrief: {
    id: 'debrief',
    world: 12, cross: 36,
    title: 'THE TERMINATOR LOG',
    subtitle: 'ARRIVED WITH 9% BATTERY — THE HARD RUN',
    battery: 9, frost: 82, hull: 71,
    darkIn: '0:00', frostIn: '—', nightTemp: '-120°C',
    gate: '24 OF 24 BANKS',
    vein: { name: 'THAW BLOOM', base: 650, mult: 4, value: 2600 },
    batteryLedger: [
      ledgerLine('START', 100, 100),
      ledgerLine('LIGHT +2%/MIN x 21 MIN', 42, 142),
      ledgerLine('DARK -3%/MIN x 20 MIN', -60, 82),
      ledgerLine('DIG -4% x 8', -32, 50),
      ledgerLine('SCAN -1% x 10', -10, 40),
      ledgerLine('DE-ICE -5% x 2', -10, 30),
      ledgerLine('FROST DRAIN', -21, 9),
    ],
    // Six richest veins banked. Base x mult = banked; the totals bridge below.
    oreLedger: [
      { label: 'AURELIA SHARD', base: 525, mult: 4, banked: 2100, after: 2100 },
      { label: 'KESTREL SPINE', base: 1950, mult: 1, banked: 1950, after: 4050 },
      { label: 'HALCYON KNOT', base: 600, mult: 4, banked: 2400, after: 6450 },
      { label: 'MERIDIAN BLOOM', base: 1850, mult: 1, banked: 1850, after: 8300 },
      { label: 'SOLSTICE KNOT', base: 850, mult: 4, banked: 3400, after: 11700 },
      { label: 'THAW BLOOM', base: 650, mult: 4, banked: 2600, after: 14300 },
    ],
    oreBase: 6425,
    oreBonus: 7875,
    oreTotal: 14300,
    log: [
      '12 WORLDS CROSSED — 36 OF 36',
      '48 VEINS CHARTED — 6 RICHEST BANKED',
      '18 FROST EVENTS — DE-ICE x2',
      'HULL 71% — PANEL 2 ICED, STILL ROLLING',
      'MARA EXHAUSTED — 11 DARK-HOURS',
      'SCORE 14,300 ORE = BEST',
    ],
    grade: 'S',
    score: 14300,
  },
};

export const FOOTER_INVENTORY =
  '12 WORLDS x 3 CROSSES = 36 CROSSES · 48 VEINS = 12 x 4 · 24 DAWN BANKS · 4 CREW · 18 FROSTS';
