// camera.js — a smooth follow camera that frames the distance ahead of travel.
import { WORLD } from './world-data.js';

export function makeCamera(x, y) { return { x, y, zoom: 0.78, targetZoom: 0.78 }; }

// Ease toward the traveller, looking ahead in the direction of motion so
// landmarks on the horizon pull the player forward.
export function updateCamera(cam, focusX, focusY, velX, velY, dt) {
  const lookX = focusX + velX * 0.55, lookY = focusY + velY * 0.55 - 40;
  const k = 1 - Math.exp(-dt * 3.2);
  cam.x += (lookX - cam.x) * k;
  cam.y += (lookY - cam.y) * k;
  cam.zoom += (cam.targetZoom - cam.zoom) * (1 - Math.exp(-dt * 5));
  const halfW = 640 / cam.zoom, halfH = 360 / cam.zoom;
  cam.x = Math.max(halfW - 260, Math.min(WORLD.width - halfW + 260, cam.x));
  cam.y = Math.max(halfH - 260, Math.min(WORLD.height - halfH + 260, cam.y));
}

export function worldToScreen(cam, x, y) {
  return [(x - cam.x) * cam.zoom + 640, (y - cam.y) * cam.zoom + 360];
}
export function screenToWorld(cam, sx, sy) {
  return [(sx - 640) / cam.zoom + cam.x, (sy - 360) / cam.zoom + cam.y];
}
