// Gobble Dash — a small seeded random source so a ?seed=N run (and every
// screenshot) replays the same farm, the same knives, the same corn.
export function createRandom(seed) {
  let state = (seed >>> 0) || 1;
  return {
    next() {
      // Mulberry32.
      state = (state + 0x6d2b79f5) >>> 0;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
  };
}
