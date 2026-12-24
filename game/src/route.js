// route.js — the dashed golden route: drawn in the world, on the minimap and
// on the full map, always from the traveller along the suggested roads.
import { worldToScreen } from './camera.js';

// Remaining route points: drop road points already passed, keep the target.
export function remainingRoute(quest, x, y) {
  if (!quest) return [];
  const points = quest.route;
  let nearest = 0, best = Infinity;
  points.forEach(([px, py], i) => {
    const d = Math.hypot(px - x, py - y);
    if (d < best) { best = d; nearest = i; }
  });
  const ahead = points.slice(Math.min(nearest + 1, points.length - 1));
  return [[x, y], ...ahead, [quest.target.x, quest.target.y]];
}

export function drawDashedRoute(ctx, screenPoints, time, width = 7) {
  if (screenPoints.length < 2) return;
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(90,55,10,0.55)'; ctx.lineWidth = width + 5;
  ctx.setLineDash([2, 26]); ctx.lineDashOffset = -time * 46;
  ctx.beginPath();
  screenPoints.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = width;
  ctx.beginPath();
  screenPoints.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

export function drawWorldRoute(ctx, cam, quest, x, y, time) {
  const points = remainingRoute(quest, x, y).map(([wx, wy]) => worldToScreen(cam, wx, wy));
  drawDashedRoute(ctx, points, time, 8);
  // Pulsing objective beacon at the target, visible across the valley.
  if (quest) {
    const [tx, ty] = worldToScreen(cam, quest.target.x, quest.target.y);
    const pulse = 26 + Math.sin(time * 3.4) * 7;
    ctx.save();
    const beam = ctx.createLinearGradient(tx, ty - 320, tx, ty);
    beam.addColorStop(0, 'rgba(255,209,102,0)');
    beam.addColorStop(1, 'rgba(255,209,102,0.5)');
    ctx.fillStyle = beam;
    ctx.fillRect(tx - 13, ty - 320, 26, 320);
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(tx, ty, pulse, 0, 7); ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.moveTo(tx, ty - 74 - Math.sin(time * 3.4) * 8);
    ctx.lineTo(tx - 17, ty - 104 - Math.sin(time * 3.4) * 8);
    ctx.lineTo(tx + 17, ty - 104 - Math.sin(time * 3.4) * 8);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}
