// Gobble Dash — the world the turkey runs through: its physics, the hazards
// and treats that spawn ahead of it, and what happens when they meet.
//
// Distances are metres along the run; the renderer converts metres to screen
// pixels with PIXELS_PER_METRE. The turkey stays near TURKEY_X on screen
// while the world scrolls past it.
import { ESCAPE_DISTANCE, GROUND_Y, TURKEY_X, stageAt } from './config.js';
import { createRandom } from './random.js';

export const PIXELS_PER_METRE = 16;
export const BASE_SPEED = 8;
export const DASH_SPEED = 13.5;
export const DASH_TIME = 0.9;
export const DASH_COOLDOWN = 2.5;
export const GRAVITY = 2400;
export const JUMP_VELOCITY = 1200;
export const TURKEY_HALF_WIDTH = 26;

export function createWorld(random) {
  return {
    random,
    // The turkey.
    distance: 0,
    speed: BASE_SPEED,
    y: 0, // height above the ground, pixels
    vy: 0,
    grounded: true,
    lives: 3,
    score: 0,
    combo: 0,
    comboTimer: 0,
    hidden: false,
    dashing: false,
    dashTimer: 0,
    dashCooldown: 0,
    invulnerable: 0,
    stumbleFlash: 0,
    // The run.
    obstacles: [],
    pickups: [],
    nextSpawnAt: 46,
    leaves: [],
    time: 0,
    escaped: false,
    caught: false,
    endReason: '',
  };
}

function spawnCluster(world) {
  const stage = stageAt(world.distance);
  const at = world.nextSpawnAt;
  const roll = world.random.next();
  const kind = roll;

  if (kind < stage.ovenChance) {
    world.obstacles.push({ type: 'oven', distance: at, w: 2.8, h: 74, hit: false });
  } else if (kind < stage.ovenChance + stage.knifeChance) {
    // A carving knife stuck in the ground, blade up: jump it or take the hit.
    world.obstacles.push({ type: 'knife', distance: at, w: 1.1, h: 58, hit: false });
    if (world.random.next() < 0.4) {
      world.obstacles.push({ type: 'knife', distance: at + 5.5, w: 1.1, h: 58, hit: false, falling: true, fallY: -260 });
    }
  } else if (kind < stage.ovenChance + stage.knifeChance + stage.hayChance) {
    world.obstacles.push({ type: 'hay', distance: at, w: 2.6, h: 64, hit: false });
  } else {
    world.obstacles.push({ type: 'fence', distance: at, w: 1.4, h: 52, hit: false });
  }

  // A treat often trails the hazard: risk the jump, take the corn.
  if (world.random.next() < stage.cornChance) {
    const kind2 = world.random.next();
    const kindName = kind2 < 0.78 ? 'corn' : kind2 < 0.93 ? 'feather' : 'pie';
    world.pickups.push({
      type: kindName,
      distance: at + 1.6 + world.random.next() * 2,
      y: kindName === 'corn' ? 0 : 46 + world.random.next() * 40,
      taken: false,
      bob: world.random.next() * 6,
    });
  }

  const gap = stage.spawnGap / PIXELS_PER_METRE + world.random.next() * 14;
  world.nextSpawnAt = at + Math.max(26, gap);
}

function obstacleScreenX(world, obstacle) {
  return TURKEY_X + (obstacle.distance - world.distance) * PIXELS_PER_METRE;
}

/**
 * Advance the world one fixed step. Returns an event name for the sound bank:
 * 'pickup' | 'feather' | 'pie' | 'stumble' | 'none'.
 */
export function updateWorld(world, input, dt) {
  world.time += dt;
  let event = 'none';

  // --- the turkey's run -------------------------------------------------
  const wantDash = input.held('dash') && world.dashCooldown <= 0 && !world.hidden;
  if (wantDash) {
    world.dashing = true;
    world.dashTimer = DASH_TIME;
    world.dashCooldown = DASH_COOLDOWN;
    event = 'dash';
  }
  if (world.dashing) {
    world.dashTimer -= dt;
    if (world.dashTimer <= 0) world.dashing = false;
  }
  world.dashCooldown = Math.max(0, world.dashCooldown - dt);

  const targetSpeed = world.dashing ? DASH_SPEED : BASE_SPEED;
  world.speed += (targetSpeed - world.speed) * Math.min(1, dt * 6);
  world.distance += world.speed * dt;
  world.score += Math.floor(world.speed * dt * 10);

  // --- jumping ----------------------------------------------------------
  if ((input.pressed('jump')) && world.grounded && !world.hidden) {
    world.vy = JUMP_VELOCITY;
    world.grounded = false;
    event = 'jump';
  }
  if (!world.grounded) {
    world.vy -= GRAVITY * dt;
    world.y += world.vy * dt;
    if (world.y <= 0) {
      world.y = 0;
      world.vy = 0;
      world.grounded = true;
    }
  }

  // --- hiding in the hay -----------------------------------------------
  const nearHay = world.obstacles.some(
    (o) => o.type === 'hay' && Math.abs(o.distance - world.distance) < 2.2,
  );
  world.hidden = nearHay && input.held('hide') && world.grounded;
  if (world.hidden) world.speed = Math.max(2, world.speed - dt * 10);

  // --- spawning ---------------------------------------------------------
  while (world.nextSpawnAt < world.distance + 95) spawnCluster(world);

  // --- pickups ----------------------------------------------------------
  for (const pickup of world.pickups) {
    if (pickup.taken) continue;
    const dx = Math.abs(pickup.distance - world.distance) * PIXELS_PER_METRE;
    const dy = Math.abs(pickup.y - world.y);
    if (dx < 34 && dy < 52) {
      pickup.taken = true;
      if (pickup.type === 'corn') {
        world.combo = Math.min(9, world.combo + 1);
        world.comboTimer = 4;
        world.score += 100 * world.combo;
        event = 'pickup';
      } else if (pickup.type === 'feather') {
        world.score += 500;
        world.dashCooldown = 0;
        event = 'feather';
      } else {
        world.lives = Math.min(4, world.lives + 1);
        world.score += 250;
        event = 'pie';
      }
    }
  }
  if (world.comboTimer > 0) {
    world.comboTimer -= dt;
    if (world.comboTimer <= 0) world.combo = 0;
  }

  // --- obstacles --------------------------------------------------------
  for (const obstacle of world.obstacles) {
    if (obstacle.falling && obstacleScreenX(world, obstacle) < 1000) {
      // A falling knife only drops once it is in view, and only bites
      // once it has landed in the dirt.
      obstacle.fallY = Math.min(0, (obstacle.fallY ?? -260) + dt * 900);
    }
    if (obstacle.hit) continue;
    // Hay is a hiding place, not a hazard: the turkey slips behind it.
    if (obstacle.type === 'hay') continue;
    if (obstacle.falling && (obstacle.fallY ?? -260) < -20) continue;
    const dx = obstacleScreenX(world, obstacle) - TURKEY_X;
    const halfW = (obstacle.w * PIXELS_PER_METRE) / 2 + 6;
    const overlap = dx > -8 && dx < halfW;
    const lowEnough = world.y < obstacle.h - 6;
    if (overlap && lowEnough && world.invulnerable <= 0 && !world.hidden) {
      obstacle.hit = true;
      world.lives -= 1;
      world.combo = 0;
      world.invulnerable = 1.6;
      world.stumbleFlash = 0.6;
      event = 'stumble';
      if (world.lives <= 0) {
        world.caught = true;
        world.endReason = 'stumbled';
      }
    }
  }

  world.invulnerable = Math.max(0, world.invulnerable - dt);
  world.stumbleFlash = Math.max(0, world.stumbleFlash - dt);

  // --- tidy up behind ---------------------------------------------------
  world.obstacles = world.obstacles.filter((o) => o.distance > world.distance - 12);
  world.pickups = world.pickups.filter((p) => !p.taken && p.distance > world.distance - 12);

  // --- falling leaves for the autumn air --------------------------------
  if (world.random.next() < dt * 6) {
    world.leaves.push({
      x: 1280 + world.random.next() * 80,
      y: -10,
      vy: 40 + world.random.next() * 50,
      sway: world.random.next() * 6,
      phase: world.random.next() * 6,
      size: 5 + world.random.next() * 6,
      color: ['#e8a33d', '#d97b4f', '#c96f2e', '#b85c28'][Math.floor(world.random.next() * 4)],
    });
  }
  for (const leaf of world.leaves) {
    leaf.y += leaf.vy * dt;
    leaf.x -= (world.speed * PIXELS_PER_METRE * 0.25 + 20) * dt;
    leaf.phase += dt * 2;
  }
  world.leaves = world.leaves.filter((l) => l.y < 740 && l.x > -20);

  // --- the escape -------------------------------------------------------
  if (world.distance >= ESCAPE_DISTANCE) {
    world.escaped = true;
  }
  return event;
}

/** Screen x of a world distance, for the renderer and the farmer. */
export function toScreenX(world, distance) {
  return TURKEY_X + (distance - world.distance) * PIXELS_PER_METRE;
}

/** The turkey's state the farmer's AI reads. */
export function turkeyForFarmer(world) {
  return {
    distance: world.distance,
    speed: world.speed,
    hidden: world.hidden,
    dashing: world.dashing,
    y: world.y,
  };
}
