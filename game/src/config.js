// Gobble Dash — the great turkey escape: tuning, stages and the autumn palette.
// One place for every number the rest of the game reads, so balancing is a data
// change instead of a hunt through the logic.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 600;
export const TURKEY_X = 240;
export const STEP = 1 / 60;
export const BEST_KEY = 'gobble-dash-best';

// How far the turkey must run to slip away for good (metres).
export const ESCAPE_DISTANCE = 1200;

// The three legs of the escape. Each stage changes the scenery, the hazards
// that spawn and how hard the farmer pushes.
export const STAGES = [
  {
    id: 'farmyard',
    name: 'THE FARMYARD',
    from: 0,
    skyTop: '#ffd9a0',
    skyBottom: '#ff9e57',
    ground: '#8a5a2b',
    grass: '#c98a3d',
    spawnGap: 560,
    knifeChance: 0.22,
    ovenChance: 0.0,
    hayChance: 0.24,
    cornChance: 0.5,
  },
  {
    id: 'barn',
    name: 'THE BARN',
    from: 400,
    skyTop: '#e8b06a',
    skyBottom: '#c96f3b',
    ground: '#6e4520',
    grass: '#a8742f',
    spawnGap: 470,
    knifeChance: 0.3,
    ovenChance: 0.08,
    hayChance: 0.2,
    cornChance: 0.45,
  },
  {
    id: 'kitchen',
    name: 'THE KITCHEN',
    from: 800,
    skyTop: '#f2c98a',
    skyBottom: '#d97b4f',
    ground: '#7c4a26',
    grass: '#b98a4a',
    spawnGap: 400,
    knifeChance: 0.38,
    ovenChance: 0.24,
    hayChance: 0.14,
    cornChance: 0.4,
  },
];

export const PALETTE = {
  turkeyBody: '#8b5a2b',
  turkeyDark: '#6b4423',
  turkeyWing: '#a06a35',
  feather: ['#c96f2e', '#e8a33d', '#8b5a2b', '#d97b4f', '#b85c28'],
  beak: '#f2a007',
  wattle: '#d9382b',
  farmerShirt: '#4a7fb5',
  farmerOveralls: '#3a5a8c',
  farmerSkin: '#f0c8a0',
  farmerHat: '#7a4a21',
  knifeBlade: '#dfe6ea',
  knifeHandle: '#3b2a1a',
  ovenBody: '#4a4a52',
  ovenGlow: '#ff7b24',
  corn: '#ffd23f',
  hay: '#e8c25a',
  heart: '#e63946',
};

/** The stage whose `from` distance the turkey has passed. */
export function stageAt(distance) {
  let stage = STAGES[0];
  for (const candidate of STAGES) {
    if (distance >= candidate.from) stage = candidate;
  }
  return stage;
}
