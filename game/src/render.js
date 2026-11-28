// Gobble Dash — everything the player sees, drawn with canvas paths:
// the autumn farm, the barn, the kitchen, the turkey, the farmer, the
// hazards and the treats. No images, no fonts from the network.
import { GROUND_Y, PALETTE, VIEW_H, VIEW_W, stageAt } from './config.js';
import { PIXELS_PER_METRE, toScreenX } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSun(ctx, time) {
  const x = 1080;
  const y = 92 + Math.sin(time * 0.3) * 4;
  const glow = ctx.createRadialGradient(x, y, 10, x, y, 90);
  glow.addColorStop(0, 'rgba(255, 240, 180, 0.9)');
  glow.addColorStop(1, 'rgba(255, 240, 180, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 90, y - 90, 180, 180);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(x, y, 42, 0, Math.PI * 2);
  ctx.fill();
}

function drawCloud(ctx, x, y, scale) {
  ctx.fillStyle = 'rgba(255, 248, 235, 0.9)';
  ctx.beginPath();
  ctx.arc(x, y, 26 * scale, 0, Math.PI * 2);
  ctx.arc(x + 28 * scale, y - 8 * scale, 22 * scale, 0, Math.PI * 2);
  ctx.arc(x + 56 * scale, y, 24 * scale, 0, Math.PI * 2);
  ctx.fill();
}

function drawBarn(ctx, x, groundY) {
  ctx.fillStyle = '#a83c2a';
  ctx.fillRect(x, groundY - 150, 190, 150);
  ctx.fillStyle = '#7a2a1d';
  ctx.beginPath();
  ctx.moveTo(x - 12, groundY - 150);
  ctx.lineTo(x + 95, groundY - 215);
  ctx.lineTo(x + 202, groundY - 150);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f4e3c2';
  ctx.beginPath();
  ctx.moveTo(x + 95, groundY - 215);
  ctx.lineTo(x + 95, groundY - 150);
  ctx.lineTo(x + 55, groundY - 150);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d1f14';
  ctx.fillRect(x + 70, groundY - 95, 50, 95);
  ctx.strokeStyle = '#f4e3c2';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 70, groundY - 95);
  ctx.lineTo(x + 120, groundY);
  ctx.moveTo(x + 120, groundY - 95);
  ctx.lineTo(x + 70, groundY);
  ctx.stroke();
}

function drawTree(ctx, x, groundY, scale) {
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(x - 6 * scale, groundY - 70 * scale, 12 * scale, 70 * scale);
  const blobs = [[0, -95, 42], [-30, -70, 30], [30, -72, 32], [0, -70, 36]];
  ctx.fillStyle = '#c96f2e';
  for (const [dx, dy, r] of blobs) {
    ctx.beginPath();
    ctx.arc(x + dx * scale, groundY + dy * scale, r * scale, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#e8a33d';
  ctx.beginPath();
  ctx.arc(x - 12 * scale, groundY - 92 * scale, 18 * scale, 0, Math.PI * 2);
  ctx.fill();
}

function drawFence(ctx, x, groundY) {
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(x, groundY - 44, 8, 44);
  ctx.fillRect(x + 64, groundY - 44, 8, 44);
  ctx.fillRect(x - 6, groundY - 40, 84, 7);
  ctx.fillRect(x - 6, groundY - 22, 84, 7);
}

function drawBackground(ctx, stage, distance, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, stage.skyTop);
  sky.addColorStop(1, stage.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y + 2);
  drawSun(ctx, time);
  const scroll = distance * PIXELS_PER_METRE;
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 340 - scroll * 0.12) % 1400 + 1400) % 1400 - 60;
    drawCloud(ctx, cx, 70 + i * 42, 0.9 + (i % 2) * 0.35);
  }

  if (stage.id === 'kitchen') {
    // The kitchen: tiled wall, a window with evening light, hanging pans.
    ctx.fillStyle = '#e8d9b8';
    ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
    ctx.strokeStyle = '#cbb98f';
    ctx.lineWidth = 2;
    for (let x = 0; x < VIEW_W; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, GROUND_Y); ctx.stroke();
    }
    for (let y = 0; y < GROUND_Y; y += 64) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW_W, y); ctx.stroke();
    }
    // Window with evening light, clear of the HUD.
    ctx.fillStyle = '#7fb3d5';
    ctx.fillRect(980, 120, 220, 150);
    ctx.fillStyle = '#fff3c9';
    ctx.fillRect(996, 136, 188, 118);
    ctx.fillStyle = '#c96f2e';
    ctx.beginPath(); ctx.arc(1090, 200, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5a3a1a';
    ctx.fillRect(1084, 136, 12, 118);
    ctx.fillRect(996, 190, 188, 12);
    // Hanging pans, below the HUD.
    ctx.fillStyle = '#3b2a1a';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(600 + i * 90, 170, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(594 + i * 90, 140, 12, 10);
    }
    // The kitchen counter along the back wall, with a pumpkin and plates.
    ctx.fillStyle = '#a06a35';
    ctx.fillRect(0, 512, VIEW_W, 88);
    ctx.fillStyle = '#c98a3d';
    ctx.fillRect(0, 512, VIEW_W, 12);
    ctx.fillStyle = '#e8a33d';
    ctx.beginPath();
    ctx.arc(520, 492, 26, 0, Math.PI * 2);
    ctx.arc(548, 494, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(530, 462, 6, 12);
    ctx.fillStyle = '#f4e3c2';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(1180, 500 - i * 7, 34, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#b98a4a';
    ctx.fillRect(0, GROUND_Y - 26, VIEW_W, 26);
  } else {
    // Farmyard and barn: rolling hills, barns, trees and fences drifting by.
    ctx.fillStyle = stage.id === 'barn' ? '#9c6b34' : '#b98a4a';
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y - 70);
    ctx.quadraticCurveTo(320, GROUND_Y - 130, 640, GROUND_Y - 70);
    ctx.quadraticCurveTo(960, GROUND_Y - 20, 1280, GROUND_Y - 80);
    ctx.lineTo(1280, GROUND_Y);
    ctx.lineTo(0, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    const far = scroll * 0.35;
    for (let i = 0; i < 4; i++) {
      const bx = ((i * 520 - far) % 2100 + 2100) % 2100 - 120;
      drawBarn(ctx, bx, GROUND_Y - 60);
    }
    const mid = scroll * 0.6;
    for (let i = 0; i < 6; i++) {
      const tx = ((i * 300 - mid) % 1900 + 1900) % 1900 - 60;
      drawTree(ctx, tx, GROUND_Y - 4, 0.9 + (i % 3) * 0.2);
    }
    const near = scroll;
    for (let i = 0; i < 8; i++) {
      const fx = ((i * 190 - near) % 1600 + 1600) % 1600 - 40;
      drawFence(ctx, fx, GROUND_Y + 4);
    }
  }

  // The ground the turkey runs on.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 10);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let i = 0; i < 20; i++) {
    const px = ((i * 173 - scroll * 1.0) % 1400 + 1400) % 1400 - 60;
    ctx.fillRect(px, GROUND_Y + 34 + (i % 3) * 22, 46, 5);
  }
}

/** The turkey, facing right, mid-stride. `runPhase` drives the legs. */
export function drawTurkey(ctx, x, groundY, heightAbove, runPhase, opts = {}) {
  const { hidden = false, dashing = false, invulnerable = false, flash = false, scale = 1 } = opts;
  if (invulnerable && Math.floor(runPhase * 6) % 2 === 0) return; // blink while invulnerable
  ctx.save();
  ctx.translate(x, groundY - heightAbove);
  ctx.scale(scale, scale);
  if (flash) ctx.globalAlpha = 0.55;
  if (hidden) {
    // Crouched low behind the hay, only the tail fan peeks out.
    ctx.scale(1, 0.55);
    ctx.translate(0, 26);
  }
  if (dashing) ctx.translate(6, 0);

  // Tail fan: five autumn feathers fanning up behind the body.
  const legSwing = Math.sin(runPhase * 14) * 10;
  for (let i = 0; i < 5; i++) {
    const angle = -Math.PI / 2 + (i - 2) * 0.34;
    ctx.save();
    ctx.translate(-26, -34);
    ctx.rotate(angle + Math.PI / 2);
    ctx.fillStyle = PALETTE.feather[i];
    ctx.beginPath();
    ctx.ellipse(0, -26, 9, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.ellipse(0, -44, 3, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Legs.
  ctx.strokeStyle = '#f2a007';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -8);
  ctx.lineTo(-6 + legSwing, 0);
  ctx.moveTo(8, -8);
  ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();
  // Body.
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(0, -34, 34, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyWing;
  ctx.beginPath();
  ctx.ellipse(-6, -32, 20, 13, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // Head, beak, wattle, eye.
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.beginPath();
  ctx.arc(30, -62, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.beak;
  ctx.beginPath();
  ctx.moveTo(42, -64);
  ctx.lineTo(58, -58);
  ctx.lineTo(42, -54);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.wattle;
  ctx.beginPath();
  ctx.ellipse(40, -48, 5, 9, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(34, -66, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(35, -67, 1.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Farmer Jed, in overalls and a straw hat, pitchfork in hand. */
export function drawFarmer(ctx, x, groundY, runPhase, state) {
  ctx.save();
  ctx.translate(x, groundY);
  const swing = Math.sin(runPhase * 12) * 12;
  const tired = state === 'tired';
  // Pitchfork.
  ctx.strokeStyle = '#8a6a3b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(26, -30);
  ctx.lineTo(40, -96);
  ctx.stroke();
  ctx.strokeStyle = '#dfe6ea';
  ctx.lineWidth = 3;
  for (const dx of [-6, 0, 6]) {
    ctx.beginPath();
    ctx.moveTo(40 + dx, -96);
    ctx.lineTo(40 + dx, -112);
    ctx.stroke();
  }
  // Legs.
  ctx.strokeStyle = PALETTE.farmerOveralls;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -52);
  ctx.lineTo(-4 + (tired ? 0 : swing), 0);
  ctx.moveTo(8, -52);
  ctx.lineTo(8 - (tired ? 0 : swing), 0);
  ctx.stroke();
  // Body: overalls and shirt.
  ctx.fillStyle = PALETTE.farmerOveralls;
  roundRect(ctx, -16, -98, 36, 50, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerShirt;
  ctx.fillRect(-16, -98, 36, 16);
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(-2, -84, 6, 6);
  ctx.fillRect(10, -84, 6, 6);
  // Arms.
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(14, -88);
  ctx.lineTo(28, -58);
  ctx.stroke();
  // Head and hat.
  ctx.fillStyle = PALETTE.farmerSkin;
  ctx.beginPath();
  ctx.arc(4, -112, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(10, -116, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(10, -114, 2.6, 0, Math.PI * 2);
  ctx.fill();
  // Moustache.
  ctx.strokeStyle = '#5a3a1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(8, -102);
  ctx.quadraticCurveTo(14, -98, 20, -102);
  ctx.stroke();
  // Straw hat.
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.beginPath();
  ctx.ellipse(4, -122, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-10, -140, 28, 20);
  if (state === 'search') {
    ctx.fillStyle = '#1a1a1a';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('?', 26, -140);
  }
  ctx.restore();
}

function drawOven(ctx, x, groundY) {
  ctx.fillStyle = PALETTE.ovenBody;
  roundRect(ctx, x - 52, groundY - 78, 104, 78, 6);
  ctx.fill();
  ctx.fillStyle = '#2c2c34';
  roundRect(ctx, x - 42, groundY - 64, 84, 46, 4);
  ctx.fill();
  // The oven's glow: it is on, and it wants a turkey in it.
  const glow = ctx.createRadialGradient(x, groundY - 41, 4, x, groundY - 41, 34);
  glow.addColorStop(0, '#ffd23f');
  glow.addColorStop(0.6, PALETTE.ovenGlow);
  glow.addColorStop(1, 'rgba(255,123,36,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 42, groundY - 64, 84, 46);
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(x - 42, groundY - 64, 84, 6);
  ctx.fillStyle = '#dfe6ea';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(x - 28 + i * 28, groundY - 72, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#e63946';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', x, groundY - 86);
  ctx.textAlign = 'left';
}

function drawKnife(ctx, x, groundY, fallingY) {
  ctx.save();
  ctx.translate(x, groundY - 58 + (fallingY ?? 0));
  ctx.rotate(fallingY !== undefined && fallingY < 0 ? 0.5 : 0);
  // Blade, stuck point-down in the dirt.
  ctx.fillStyle = PALETTE.knifeBlade;
  ctx.beginPath();
  ctx.moveTo(-9, 0);
  ctx.lineTo(9, 0);
  ctx.lineTo(0, 44);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.knifeHandle;
  roundRect(ctx, -11, -22, 22, 24, 4);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.fillRect(-5, -2, 3, 34);
  ctx.restore();
}

function drawHay(ctx, x, groundY) {
  ctx.fillStyle = PALETTE.hay;
  ctx.beginPath();
  ctx.ellipse(x, groundY - 30, 46, 32, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a13b';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * 16, groundY - 58);
    ctx.quadraticCurveTo(x + i * 16 + 6, groundY - 30, x + i * 16, groundY - 4);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a5a2b';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HIDE (S)', x, groundY - 66);
  ctx.textAlign = 'left';
}

function drawFenceObstacle(ctx, x, groundY) {
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(x - 20, groundY - 52, 8, 52);
  ctx.fillRect(x + 12, groundY - 52, 8, 52);
  ctx.fillRect(x - 26, groundY - 48, 52, 7);
  ctx.fillRect(x - 26, groundY - 28, 52, 7);
}

function drawPickup(ctx, x, y, type, time, bob) {
  const bobY = Math.sin(time * 3 + bob) * 5;
  const cy = y + bobY;
  ctx.save();
  ctx.translate(x, cy);
  if (type === 'corn') {
    ctx.fillStyle = '#7fb069';
    ctx.beginPath();
    ctx.ellipse(0, -16, 7, 14, -0.5, 0, Math.PI * 2);
    ctx.ellipse(0, -16, 7, 14, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.corn;
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8a33d';
    for (let r = -1; r <= 1; r++) {
      ctx.fillRect(-8, r * 9, 16, 2);
    }
  } else if (type === 'feather') {
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 22, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8a33d';
    ctx.beginPath();
    ctx.ellipse(0, -14, 4, 12, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff3c9';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 20);
    ctx.lineTo(-6, -20);
    ctx.stroke();
  } else {
    // Pumpkin pie: a slice, and a spare life.
    ctx.fillStyle = '#e8a33d';
    ctx.beginPath();
    ctx.moveTo(-18, 8);
    ctx.lineTo(18, 8);
    ctx.lineTo(0, -16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f4e3c2';
    ctx.fillRect(-18, 8, 36, 6);
    ctx.fillStyle = '#d9382b';
    ctx.beginPath();
    ctx.arc(0, -6, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawHeart(ctx, x, y, filled) {
  ctx.fillStyle = filled ? PALETTE.heart : 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.moveTo(x, y + 8);
  ctx.bezierCurveTo(x - 12, y - 2, x - 7, y - 12, x, y - 5);
  ctx.bezierCurveTo(x + 7, y - 12, x + 12, y - 2, x, y + 8);
  ctx.fill();
}

export function drawHud(ctx, world, farmer, stage, farmerGapPx) {
  ctx.save();
  // Top bar.
  ctx.fillStyle = 'rgba(43, 24, 8, 0.55)';
  roundRect(ctx, 16, 14, 560, 64, 12);
  ctx.fill();
  ctx.fillStyle = '#fff3c9';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${world.score}`, 32, 44);
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`${Math.floor(world.distance)} m  ·  ${stage.name}`, 32, 68);
  // Lives.
  for (let i = 0; i < 4; i++) drawHeart(ctx, 620 + i * 34, 30, i < world.lives);
  // Escape progress.
  const progress = Math.min(1, world.distance / 1200);
  ctx.fillStyle = 'rgba(43, 24, 8, 0.55)';
  roundRect(ctx, 760, 14, 320, 64, 12);
  ctx.fill();
  ctx.fillStyle = '#fff3c9';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('ESCAPE', 776, 38);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, 776, 46, 288, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#7fb069';
  roundRect(ctx, 776, 46, 288 * progress, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath();
  ctx.moveTo(776 + 288 * progress, 42);
  ctx.lineTo(770 + 288 * progress, 54);
  ctx.lineTo(782 + 288 * progress, 54);
  ctx.closePath();
  ctx.fill();
  // Combo.
  if (world.combo >= 2) {
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(43, 24, 8, 0.8)';
    ctx.strokeText(`COMBO x${world.combo}`, 640, 130);
    ctx.fillStyle = '#ffd23f';
    ctx.fillText(`COMBO x${world.combo}`, 640, 130);
    ctx.textAlign = 'left';
  }
  // Farmer proximity warning.
  if (farmerGapPx < 260 && farmer.state !== 'tired') {
    const blink = Math.floor(world.time * 6) % 2 === 0;
    if (blink) {
      ctx.fillStyle = '#e63946';
      ctx.font = 'bold 26px sans-serif';
      ctx.textAlign = 'center';
      const label = farmer.state === 'search' ? 'HE LOST YOU… STAY HIDDEN!' : 'HE IS RIGHT BEHIND YOU — RUN!';
      ctx.fillText(label, 640, 690);
      ctx.textAlign = 'left';
    }
  }
  // Dash cooldown pip.
  if (world.dashCooldown > 0) {
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('DASH…', 32, 108);
  }
  ctx.restore();
}

function drawTitle(ctx, best, time) {
  ctx.fillStyle = 'rgba(43, 24, 8, 0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Title block.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3c9';
  ctx.font = 'bold 92px sans-serif';
  ctx.fillText('GOBBLE DASH', 640, 190);
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('— The Great Turkey Escape —', 640, 240);
  ctx.fillStyle = '#ffffff';
  ctx.font = '22px sans-serif';
  ctx.fillText('Thanksgiving is coming. Farmer Jed has the oven on and the carving', 640, 300);
  ctx.fillText('knife out. Run 1200 m from the farmyard to the kitchen door — and live.', 640, 330);
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('SPACE / CLICK — jump      SHIFT — dash      S — hide in the hay', 640, 380);
  ctx.fillText('Grab corn for combos, feathers to recharge your dash, pie for a life.', 640, 412);
  const pulse = 0.75 + Math.sin(time * 4) * 0.25;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('PRESS SPACE OR CLICK TO START', 640, 480);
  ctx.globalAlpha = 1;
  if (best > 0) {
    ctx.fillStyle = '#fff3c9';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(`BEST SCORE: ${best}`, 640, 520);
  }
  ctx.textAlign = 'left';
}

function drawEnd(ctx, world, best, escaped) {
  ctx.fillStyle = escaped ? 'rgba(20, 60, 20, 0.55)' : 'rgba(43, 10, 8, 0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = escaped ? '#ffd23f' : '#ff6b5e';
  ctx.font = 'bold 96px sans-serif';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', 640, 230);
  ctx.fillStyle = '#ffffff';
  ctx.font = '26px sans-serif';
  if (escaped) {
    ctx.fillText('You outran Farmer Jed, dodged the oven and the knife,', 640, 290);
    ctx.fillText('and Thanksgiving dinner will have to wait. Gobble gobble!', 640, 326);
  } else if (world.endReason === 'stumbled') {
    ctx.fillText('Too many stumbles — Farmer Jed caught up with you.', 640, 290);
    ctx.fillText('The oven was already warm. Better luck next run!', 640, 326);
  } else {
    ctx.fillText('Farmer Jed grabbed you by the tail feathers.', 640, 290);
    ctx.fillText('The oven was already warm. Better luck next run!', 640, 326);
  }
  ctx.fillStyle = '#fff3c9';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(`SCORE ${world.score}   ·   DISTANCE ${Math.floor(world.distance)} m`, 640, 400);
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`BEST ${Math.max(best, world.score)}`, 640, 440);
  const pulse = 0.75 + Math.sin(world.time * 4) * 0.25;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', 640, 500);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(43, 24, 8, 0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3c9';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('PAUSED', 640, 340);
  ctx.font = '22px sans-serif';
  ctx.fillText('Press P to keep running. The farmer is waiting…', 640, 390);
  ctx.textAlign = 'left';
}

/** Paint one frame of the game for the given screen. */
export function drawGame(ctx, screen, world, farmer, best) {
  const stage = stageAt(world.distance);
  drawBackground(ctx, stage, world.distance, world.time);

  // Falling leaves.
  for (const leaf of world.leaves) {
    ctx.fillStyle = leaf.color;
    ctx.save();
    ctx.translate(leaf.x + Math.sin(leaf.phase) * 8, leaf.y);
    ctx.rotate(leaf.phase);
    ctx.fillRect(-leaf.size / 2, -leaf.size / 4, leaf.size, leaf.size / 2);
    ctx.restore();
  }

  // Pickups, then obstacles, then the farmer, then the turkey.
  for (const pickup of world.pickups) {
    const x = toScreenX(world, pickup.distance);
    if (x < -40 || x > VIEW_W + 40) continue;
    drawPickup(ctx, x, GROUND_Y - 40 - pickup.y, pickup.type, world.time, pickup.bob);
  }
  for (const obstacle of world.obstacles) {
    const x = toScreenX(world, obstacle.distance);
    if (x < -120 || x > VIEW_W + 120) continue;
    if (obstacle.type === 'oven') drawOven(ctx, x, GROUND_Y);
    else if (obstacle.type === 'knife') drawKnife(ctx, x, GROUND_Y, obstacle.falling ? obstacle.fallY : undefined);
    else if (obstacle.type === 'hay') drawHay(ctx, x, GROUND_Y);
    else drawFenceObstacle(ctx, x, GROUND_Y);
  }

  const farmerX = toScreenX(world, farmer.distance);
  if (farmerX > -120) {
    drawFarmer(ctx, farmerX, GROUND_Y, world.time, farmer.state);
  }
  if (farmer.state === 'chase' && farmerX > -120) {
    ctx.fillStyle = '#e63946';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', farmerX + 4, GROUND_Y - 158);
    ctx.textAlign = 'left';
  }

  const turkeyScreenX = 240;
  if (screen !== 'title') {
    drawTurkey(ctx, turkeyScreenX, GROUND_Y, world.y, world.time, {
      hidden: world.hidden,
      dashing: world.dashing,
      invulnerable: world.invulnerable > 0,
      flash: world.stumbleFlash > 0,
    });
  }

  if (screen === 'title') {
    drawTurkey(ctx, 640, 560, 0, world.time, { scale: 1.5 });
    drawFarmer(ctx, 240, 560, world.time, 'patrol');
    drawTitle(ctx, best, world.time);
  } else if (screen === 'play' || screen === 'paused') {
    const gapPx = (world.distance - farmer.distance) * PIXELS_PER_METRE;
    drawHud(ctx, world, farmer, stage, gapPx);
    if (screen === 'paused') drawPaused(ctx);
  } else if (screen === 'over') {
    drawEnd(ctx, world, best, world.escaped);
  }
}
