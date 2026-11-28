// Gobble Dash — the farmer's brain. He is not a wall that scrolls at you:
// he patrols, searches, chases and corners, and he gets tired after a sprint,
// which is the turkey's chance to pull away.
//
// States:
//   patrol — ambling along, half asleep, scanning the yard.
//   chase  — he has seen the turkey and runs it down.
//   search — the turkey vanished into hay; he prowls back and forth, sniffing.
//   tired  — spent after a long chase; he stops to catch his breath.
export const FARMER_PATROL = 'patrol';
export const FARMER_CHASE = 'chase';
export const FARMER_SEARCH = 'search';
export const FARMER_TIRED = 'tired';

// How close the farmer must get to grab the turkey (pixels, world space).
export const CATCH_GAP = 3.2; // metres (~45 px)
// Beyond this gap the farmer loses sight and drops back to patrol.
export const LOSE_SIGHT_GAP = 45; // metres

export function createFarmer() {
  return {
    // World x, measured from the same origin as the turkey's run distance.
    // The turkey sits at TURKEY_X on screen; the farmer's screen x is
    // TURKEY_X - (turkeyDistance - farmerDistance) * pixelsPerMetre... kept
    // simple: both live in "run metres" and the renderer converts.
    distance: -14,
    state: FARMER_PATROL,
    stateTime: 0,
    stamina: 1,
    speed: 0,
    // Where the farmer last saw the turkey; search prowls around it.
    lastSeen: 0,
    searchDir: 1,
    alerted: false,
  };
}

/**
 * Advance the farmer one fixed step.
 * @param {object} farmer the farmer state
 * @param {object} turkey { distance, speed, hidden, dashing, y (height above ground) }
 * @param {number} stageIndex 0 farmyard, 1 barn, 2 kitchen — later stages, faster farmer
 * @param {number} dt fixed step seconds
 * @returns {'spotted'|'lost'|'none'} an event for the sound bank
 */
export function updateFarmer(farmer, turkey, stageIndex, dt) {
  farmer.stateTime += dt;
  const gap = turkey.distance - farmer.distance;
  let event = 'none';

  const baseSpeed = 5.6 + stageIndex * 0.9; // metres per second, his cruise
  const chaseSpeed = 8.6 + stageIndex * 0.7 + Math.min(turkey.distance / 600, 1.0);
  const patrolSpeed = 3.4 + stageIndex * 0.4;

  switch (farmer.state) {
    case FARMER_PATROL: {
      // Far behind, he hustles to close in; close up, he ambles and scans.
      farmer.speed = gap > 12 ? 9.2 : patrolSpeed;
      // A turkey on the ground in the open, not too far ahead, gets spotted.
      if (!turkey.hidden && gap < 12 && turkey.y < 30) {
        farmer.state = FARMER_CHASE;
        farmer.stateTime = 0;
        farmer.lastSeen = turkey.distance;
        event = 'spotted';
      }
      break;
    }
    case FARMER_CHASE: {
      farmer.speed = chaseSpeed;
      farmer.stamina -= dt * 0.12;
      farmer.lastSeen = turkey.distance;
      if (turkey.hidden) {
        // He saw it dive into the hay: he slows to a prowl.
        farmer.state = FARMER_SEARCH;
        farmer.stateTime = 0;
        event = 'lost';
      } else if (gap > LOSE_SIGHT_GAP) {
        farmer.state = FARMER_PATROL;
        farmer.stateTime = 0;
      } else if (farmer.stamina <= 0.15) {
        // A long sprint wears him out; the turkey's window to escape.
        farmer.state = FARMER_TIRED;
        farmer.stateTime = 0;
        farmer.stamina = 0.15;
      }
      break;
    }
    case FARMER_SEARCH: {
      // Prowl back and forth around where the turkey vanished.
      farmer.speed = 2.2 * farmer.searchDir;
      if (farmer.distance > farmer.lastSeen + 3) farmer.searchDir = -1;
      if (farmer.distance < farmer.lastSeen - 4) farmer.searchDir = 1;
      farmer.stamina = Math.min(1, farmer.stamina + dt * 0.2);
      if (farmer.stateTime > 5) {
        farmer.state = FARMER_PATROL;
        farmer.stateTime = 0;
      } else if (!turkey.hidden && gap < 10) {
        farmer.state = FARMER_CHASE;
        farmer.stateTime = 0;
        event = 'spotted';
      }
      break;
    }
    case FARMER_TIRED: {
      farmer.speed = 0;
      farmer.stamina = Math.min(1, farmer.stamina + dt * 0.3);
      if (farmer.stateTime > 2.2 && farmer.stamina > 0.55) {
        farmer.state = FARMER_PATROL;
        farmer.stateTime = 0;
      }
      break;
    }
    default:
      farmer.speed = patrolSpeed;
  }

  // Dashing kicks up dust and noise: it pulls him in faster.
  if (turkey.dashing && farmer.state === FARMER_PATROL) {
    farmer.state = FARMER_CHASE;
    farmer.stateTime = 0;
    event = 'spotted';
  }

  farmer.distance += farmer.speed * dt;
  // He never falls further than a screen behind: the chase stays tense.
  if (farmer.distance < turkey.distance - 32) farmer.distance = turkey.distance - 32;
  farmer.alerted = farmer.state === FARMER_CHASE;
  return event;
}

/** Screen-space gap in pixels between the farmer and the turkey. */
export function farmerGapPixels(farmer, turkeyDistance, pixelsPerMetre) {
  return (turkeyDistance - farmer.distance) * pixelsPerMetre;
}
