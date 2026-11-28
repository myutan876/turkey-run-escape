// Gobble Dash — staged scenes for screenshots. Each one sets the world up
// exactly as a real run would look at that moment, then the renderer paints
// it: the screenshots are real renders of the game's own code, just staged
// at a chosen instant so the title, the chase, the kitchen and the end
// screen all read at a glance.
import { GROUND_Y } from './config.js';
import { createFarmer } from './farmer.js';
import { createWorld } from './world.js';

function fillRun(world, distance, lives, score) {
  world.distance = distance;
  world.lives = lives;
  world.score = score;
  world.time = 3.2;
}

export function stageShot(name, world) {
  // Reset to a clean run, then pose it.
  const staged = createWorld(world.random);
  staged.random = world.random;
  Object.assign(world, staged);
  const farmer = createFarmer();

  if (name === 'title') {
    world.time = 2.5;
    farmer.distance = -60; // off screen: the title draws its own farmer
    return { screen: 'title', farmer, best: 12480 };
  }

  if (name === 'play') {
    fillRun(world, 214, 3, 4860);
    world.combo = 3;
    world.comboTimer = 3;
    world.y = 110;
    world.vy = 320;
    world.grounded = false;
    world.obstacles = [
      { type: 'fence', distance: 218.5, w: 1.4, h: 52, hit: false },
      { type: 'knife', distance: 226, w: 1.1, h: 58, hit: false },
      { type: 'hay', distance: 210, w: 2.6, h: 64, hit: false },
    ];
    world.pickups = [
      { type: 'corn', distance: 220.5, y: 90, taken: false, bob: 1 },
      { type: 'corn', distance: 223, y: 90, taken: false, bob: 2 },
      { type: 'feather', distance: 230, y: 60, taken: false, bob: 3 },
    ];
    farmer.distance = 206.5;
    farmer.state = 'chase';
    farmer.stamina = 0.6;
    return { screen: 'play', farmer, best: 12480 };
  }

  if (name === 'kitchen') {
    fillRun(world, 912, 2, 21340);
    world.combo = 5;
    world.comboTimer = 2.5;
    world.dashing = true;
    world.dashTimer = 0.5;
    world.y = 110;
    world.vy = 300;
    world.grounded = false;
    world.obstacles = [
      { type: 'oven', distance: 913, w: 2.8, h: 74, hit: false },
      { type: 'knife', distance: 924, w: 1.1, h: 58, hit: false, falling: true, fallY: -120 },
      { type: 'hay', distance: 936, w: 2.6, h: 64, hit: false },
    ];
    world.pickups = [
      { type: 'pie', distance: 921, y: 40, taken: false, bob: 0 },
      { type: 'corn', distance: 927, y: 80, taken: false, bob: 4 },
    ];
    farmer.distance = 906;
    farmer.state = 'chase';
    farmer.stamina = 0.4;
    return { screen: 'play', farmer, best: 12480 };
  }

  // end: caught on the farmyard, a knife's width from freedom.
  fillRun(world, 388, 0, 9870);
  world.caught = true;
  world.endReason = 'caught';
  world.obstacles = [
    { type: 'fence', distance: 392, w: 1.4, h: 52, hit: false },
  ];
  farmer.distance = 386.8;
  farmer.state = 'chase';
  return { screen: 'over', farmer, best: 12480 };
}
