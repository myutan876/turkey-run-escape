// Gobble Dash — boot and the one loop: input is read every frame, the world
// advances in fixed 1/60 s steps, and the renderer paints what is there.
// Screens: title, play, paused, over. ?seed=N fixes the run's randomness;
// ?shot=title|play|kitchen|end stages one scene, paints it twice and sets
// window.__shotReady so a screenshot driver knows the frame is ready.
import { BEST_KEY, GROUND_Y, STEP, VIEW_H, VIEW_W } from './config.js';
import { createRandom } from './random.js';
import { createWorld, turkeyForFarmer, updateWorld } from './world.js';
import { CATCH_GAP, createFarmer, updateFarmer } from './farmer.js';
import { createInput } from './input.js';
import { createSoundBank } from './audio.js';
import { drawGame } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const random = createRandom(seed);
const world = createWorld(random);
const farmer = createFarmer();
const input = createInput(canvas);
const sounds = createSoundBank();

let screen = 'title';
let best = 0;
try {
  best = Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
} catch {
  best = 0;
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts one visit.
  }
}

function announce(text) {
  if (status) status.textContent = text;
}

function startRun() {
  const fresh = createWorld(createRandom(seed + Math.floor(Math.random() * 100000)));
  Object.assign(world, fresh);
  Object.assign(farmer, createFarmer());
  screen = 'play';
  input.endFrame(); // the press that started the run must not also jump
  sounds.unlock();
  sounds.startMusic();
  sounds.gobble();
  announce('Run! Jump the fences and knives, dodge the oven, and do not let Farmer Jed catch you.');
}

function endRun(escaped) {
  screen = 'over';
  sounds.stopMusic();
  if (world.score > best) {
    best = world.score;
    saveBest(best);
  }
  if (escaped) {
    sounds.escaped();
    announce(`Escaped! Score ${world.score}. Press R or click to run again.`);
  } else {
    sounds.caught();
    announce(`Caught! Score ${world.score}. Press R or click to run again.`);
  }
}

function playEvent(event) {
  if (event === 'pickup') sounds.pickup(world.combo);
  else if (event === 'feather') sounds.feather();
  else if (event === 'pie') sounds.feather();
  else if (event === 'stumble') sounds.stumble();
  else if (event === 'jump') sounds.jump();
  else if (event === 'dash') sounds.dash();
}

function step(dt) {
  if (screen !== 'play') return;
  const worldEvent = updateWorld(world, input, dt);
  playEvent(worldEvent);
  // A stumble lets the farmer close in: the chase stays dangerous.
  if (worldEvent === 'stumble') farmer.distance += 4;
  const farmerEvent = updateFarmer(farmer, turkeyForFarmer(world), world.distance < 400 ? 0 : world.distance < 800 ? 1 : 2, dt);
  if (farmerEvent === 'spotted') sounds.spotted();

  // The farmer grabs the turkey when he closes the gap.
  if (world.distance - farmer.distance <= CATCH_GAP && !world.hidden) {
    world.caught = true;
    world.endReason = 'caught';
  }
  if (world.caught) endRun(false);
  else if (world.escaped) endRun(true);
}

function handleMenus() {
  if (input.pressed('mute')) {
    const muted = sounds.toggleMute();
    announce(muted ? 'Sound off.' : 'Sound on.');
  }
  if (screen === 'title') {
    if (input.pressed('jump') || input.pressed('confirm') || input.mouseClick()) startRun();
  } else if (screen === 'play') {
    if (input.pressed('pause')) {
      screen = 'paused';
      sounds.stopMusic();
      announce('Paused. Press P to keep running.');
    }
  } else if (screen === 'paused') {
    if (input.pressed('pause') || input.pressed('jump')) {
      screen = 'play';
      sounds.startMusic();
    }
  } else if (screen === 'over') {
    if (input.pressed('jump') || input.pressed('confirm') || input.mouseClick()) startRun();
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  screen = scene.screen;
  best = scene.best;
  let painted = 0;
  function paint() {
    drawGame(ctx, screen, world, scene.farmer, best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

if (shot) {
  runShot(shot);
} else {
  let last = performance.now();
  let accumulator = 0;
  function frame(now) {
    const elapsed = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    accumulator += elapsed;
    handleMenus();
    while (accumulator >= STEP) {
      step(STEP);
      accumulator -= STEP;
    }
    drawGame(ctx, screen, world, farmer, best);
    input.endFrame();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
