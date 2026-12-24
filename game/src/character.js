// character.js — the courier on foot: weighted acceleration, sprint stamina,
// and a big readable painted sprite (teal coat, orange scarf, parcel backpack).
import { WORLD } from './world-data.js';
import { terrainAt } from './terrain.js';

export function makeCourier(x, y) {
  return { x, y, vx: 0, vy: 0, facing: 1, walkPhase: 0, stamina: 1, moving: false };
}

export function updateCourier(courier, move, sprint, dt) {
  const ground = terrainAt(courier.x, courier.y);
  const wantSprint = sprint && move.active && courier.stamina > 0.02;
  courier.stamina = Math.max(0, Math.min(1, courier.stamina + (wantSprint ? -dt * 0.28 : dt * 0.2)));
  const topSpeed = (wantSprint ? 430 : 255) * ground.foot;
  // Weight: velocity chases the target instead of snapping to it.
  const accel = move.active ? 5.2 : 7.5;
  courier.vx += (move.x * topSpeed - courier.vx) * Math.min(1, dt * accel);
  courier.vy += (move.y * topSpeed - courier.vy) * Math.min(1, dt * accel);
  courier.x = Math.max(50, Math.min(WORLD.width - 50, courier.x + courier.vx * dt));
  courier.y = Math.max(50, Math.min(WORLD.height - 50, courier.y + courier.vy * dt));
  const speed = Math.hypot(courier.vx, courier.vy);
  courier.moving = speed > 24;
  if (Math.abs(courier.vx) > 18) courier.facing = Math.sign(courier.vx);
  courier.walkPhase += dt * speed * 0.045;
  courier.groundType = ground.type;
  courier.sprinting = wantSprint;
}

export function drawCourier(ctx, sx, sy, zoom, courier, time) {
  const s = zoom * 1.55; // deliberately large: the character must read shrunk
  const bob = courier.moving ? Math.abs(Math.sin(courier.walkPhase)) * 5 : Math.sin(time * 2) * 1.2;
  const swing = courier.moving ? Math.sin(courier.walkPhase) * 11 : 0;
  ctx.save(); ctx.translate(sx, sy); ctx.scale(s * courier.facing, s);
  ctx.fillStyle = 'rgba(25,45,25,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 26, 19, 6.5, 0, 0, 7); ctx.fill();
  // legs + boots
  ctx.strokeStyle = '#4a3628'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, 8 - bob * 0.4); ctx.lineTo(-4 + swing, 24); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(5, 8 - bob * 0.4); ctx.lineTo(5 - swing, 24); ctx.stroke();
  // parcel backpack (the delivery!) behind the coat
  ctx.fillStyle = '#c98d4b'; ctx.strokeStyle = '#8a5a28'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(-24, -26 - bob, 20, 26, 3); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#8a5a28';
  ctx.beginPath(); ctx.moveTo(-24, -13 - bob); ctx.lineTo(-4, -13 - bob); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-14, -26 - bob); ctx.lineTo(-14, 0 - bob); ctx.stroke();
  // teal coat
  ctx.fillStyle = '#177e89';
  ctx.beginPath();
  ctx.moveTo(-12, 12 - bob); ctx.quadraticCurveTo(-14, -20 - bob, 0, -24 - bob);
  ctx.quadraticCurveTo(14, -20 - bob, 12, 12 - bob);
  ctx.quadraticCurveTo(0, 17 - bob, -12, 12 - bob);
  ctx.fill();
  ctx.fillStyle = '#0f5f68'; ctx.fillRect(-12, 4 - bob, 24, 5); // belt
  ctx.fillStyle = '#ffd166'; ctx.fillRect(-3, 4 - bob, 6, 5);  // buckle
  // swinging arm
  ctx.strokeStyle = '#177e89'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(9, -16 - bob); ctx.lineTo(13 - swing * 0.8, 4 - bob); ctx.stroke();
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(13 - swing * 0.8, 6 - bob, 4.4, 0, 7); ctx.fill();
  // head, cap, orange scarf flowing behind
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(1, -33 - bob, 10.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#e4572e';
  ctx.beginPath(); ctx.arc(1, -37 - bob, 11, Math.PI, 0); ctx.fill();
  ctx.fillRect(4, -39 - bob, 14, 4.5); // cap brim
  const flap = Math.sin(time * 6) * 3;
  ctx.fillStyle = '#f2a03d';
  ctx.beginPath();
  ctx.moveTo(-6, -26 - bob); ctx.quadraticCurveTo(-24, -24 - bob + flap, -31, -12 - bob + flap);
  ctx.quadraticCurveTo(-18, -13 - bob, -5, -19 - bob); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#263238'; ctx.beginPath(); ctx.arc(6.5, -33 - bob, 1.9, 0, 7); ctx.fill(); // eye
  ctx.restore();
  // nameplate so the hero reads at a glance
  ctx.font = `700 ${Math.max(13, 15 * zoom)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(30,40,25,0.75)';
  ctx.strokeText('YOU · COURIER', sx, sy - 78 * zoom);
  ctx.fillStyle = '#fff7e0'; ctx.fillText('YOU · COURIER', sx, sy - 78 * zoom);
}
