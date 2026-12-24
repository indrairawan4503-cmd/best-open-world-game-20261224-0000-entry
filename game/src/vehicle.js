// vehicle.js — the little delivery cart: enter/exit with E, steering with
// weight and drift, fast on roads, crawling off them, stopped by deep water.
import { WORLD } from './world-data.js';
import { terrainAt } from './terrain.js';

export function makeCart(x, y) {
  return { x, y, angle: 0, speed: 0, wheelPhase: 0, dust: [] };
}

export function updateCart(cart, move, sprint, dt) {
  const ground = terrainAt(cart.x, cart.y);
  const throttle = -move.y; // W drives forward, S brakes/reverses
  const steer = move.x;
  const topSpeed = (sprint ? 760 : 560) * Math.max(ground.cart, 0.0001);
  if (ground.cart === 0) {
    cart.speed *= Math.max(0, 1 - dt * 6); // deep water stops the cart
    cart.blockedByWater = true;
  } else {
    cart.blockedByWater = false;
    if (throttle > 0) cart.speed += 620 * dt * (1 - cart.speed / topSpeed);
    else if (throttle < 0) cart.speed -= (cart.speed > 10 ? 900 : 380) * dt;
    else cart.speed -= cart.speed * dt * 0.55; // rolling drag
    cart.speed = Math.max(-190, Math.min(topSpeed, cart.speed));
    // Steering bites harder at speed, like a real little truck.
    cart.angle += steer * dt * 1.9 * Math.min(1, Math.abs(cart.speed) / 320) * Math.sign(cart.speed || 1);
  }
  const vx = Math.cos(cart.angle) * cart.speed, vy = Math.sin(cart.angle) * cart.speed;
  const nx = Math.max(60, Math.min(WORLD.width - 60, cart.x + vx * dt));
  const ny = Math.max(60, Math.min(WORLD.height - 60, cart.y + vy * dt));
  if (terrainAt(nx, ny).cart > 0 || ground.cart === 0) { cart.x = nx; cart.y = ny; }
  else cart.speed *= 0.4; // nose in the river: bounce back gently
  cart.wheelPhase += cart.speed * dt * 0.05;
  cart.groundType = ground.type;
  cart.vx = vx; cart.vy = vy;
  if (Math.abs(cart.speed) > 220 && ground.type !== 'bridge') {
    cart.dust.push({ x: cart.x - Math.cos(cart.angle) * 55, y: cart.y - Math.sin(cart.angle) * 55, life: 0.7 });
  }
  cart.dust = cart.dust.filter((d) => (d.life -= dt) > 0);
}

export function drawCart(ctx, sx, sy, zoom, cart, occupied, time) {
  const s = zoom * 1.35;
  ctx.save(); ctx.translate(sx, sy); ctx.rotate(cart.angle); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(25,45,25,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 30, 58, 15, 0, 0, 7); ctx.fill();
  // wheels
  ctx.fillStyle = '#263238';
  for (const [wx, wy] of [[-34, -27], [36, -27], [-34, 27], [36, 27]]) {
    ctx.beginPath(); ctx.roundRect(wx - 11, wy - 7, 22, 14, 5); ctx.fill();
    ctx.fillStyle = '#90a4ae'; ctx.beginPath(); ctx.arc(wx, wy, 4.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#263238';
  }
  // wooden cargo bed stacked with parcels
  ctx.fillStyle = '#8a5a28'; ctx.beginPath(); ctx.roundRect(-58, -30, 62, 60, 6); ctx.fill();
  ctx.fillStyle = '#a9713a'; ctx.beginPath(); ctx.roundRect(-54, -26, 54, 52, 4); ctx.fill();
  const parcels = [[-46, -18, 24, 20, '#c98d4b'], [-20, -20, 22, 24, '#d9a45c'], [-44, 4, 26, 20, '#b97f3e'], [-16, 6, 20, 18, '#e0b06a']];
  for (const [px, py, pw, ph, color] of parcels) {
    ctx.fillStyle = color; ctx.strokeStyle = '#7c5226'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(px + pw / 2, py); ctx.lineTo(px + pw / 2, py + ph); ctx.stroke();
  }
  // red cab with cream roof and windshield
  ctx.fillStyle = '#c73e2e'; ctx.beginPath(); ctx.roundRect(6, -29, 52, 58, 10); ctx.fill();
  ctx.fillStyle = '#a52f21'; ctx.beginPath(); ctx.roundRect(38, -29, 20, 58, 9); ctx.fill();
  ctx.fillStyle = '#bfe8f2'; ctx.beginPath(); ctx.roundRect(30, -22, 16, 44, 5); ctx.fill();
  ctx.fillStyle = '#f7ead2'; ctx.beginPath(); ctx.roundRect(8, -24, 20, 48, 6); ctx.fill();
  if (occupied) { // courier at the wheel
    ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(18, 0, 9, 0, 7); ctx.fill();
    ctx.fillStyle = '#e4572e'; ctx.beginPath(); ctx.arc(18, -2, 9.5, Math.PI * 0.9, Math.PI * 1.95); ctx.fill();
    ctx.fillStyle = '#177e89'; ctx.beginPath(); ctx.arc(14, 0, 8, 0, 7); ctx.fill();
    ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(18, 0, 8, 0, 7); ctx.fill();
    ctx.fillStyle = '#e4572e'; ctx.beginPath(); ctx.arc(17, -3, 8.5, Math.PI, 0); ctx.fill();
  }
  // headlamps + lantern on the cab corner, glowing
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(57, -19, 5, 0, 7); ctx.arc(57, 19, 5, 0, 7); ctx.fill();
  const glow = ctx.createRadialGradient(10, -30, 2, 10, -30, 30 + Math.sin(time * 5) * 4);
  glow.addColorStop(0, 'rgba(255,205,90,0.85)'); glow.addColorStop(1, 'rgba(255,205,90,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(10, -30, 32, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.roundRect(5, -36, 10, 12, 3); ctx.fill();
  ctx.restore();
}
