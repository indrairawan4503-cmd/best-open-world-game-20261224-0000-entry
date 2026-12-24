// terrain.js — paints the whole vale once onto an offscreen canvas (meadows,
// fields, pine forest, river, lake, mountain ridges, dirt roads, bridge, ford)
// and answers "what ground is under this point?" for movement speeds.
import { WORLD, RIVER, LAKE, BRIDGE, FORD, ROADS, seededRandom, distanceToPolyline } from './world-data.js';

const SCALE = 0.5; // paint at half size, stretch when drawing: soft painted look

export function terrainAt(x, y) {
  const onBridge = x > BRIDGE.x1 && x < BRIDGE.x2 && Math.abs(y - BRIDGE.y) < BRIDGE.half;
  if (onBridge) return { type: 'bridge', foot: 1, cart: 1.15 };
  const riverD = distanceToPolyline(x, y, RIVER);
  const inLake = ((x - LAKE.x) / LAKE.rx) ** 2 + ((y - LAKE.y) / LAKE.ry) ** 2 < 1;
  const inFord = Math.hypot(x - FORD.x, y - FORD.y) < FORD.r;
  if ((riverD < 82 || inLake) && !inFord) return { type: 'deep water', foot: 0.42, cart: 0 };
  if (inFord && riverD < 130) return { type: 'the ford', foot: 0.7, cart: 0.45 };
  let roadD = Infinity;
  for (const road of ROADS) roadD = Math.min(roadD, distanceToPolyline(x, y, road));
  if (roadD < 46) return { type: 'dirt road', foot: 1.08, cart: 1.3 };
  if (y < 620 || (x > 4700 && y < 1500)) return { type: 'mountain slope', foot: 0.62, cart: 0.5 };
  if (x < 1500 && y > 600 && y < 2300) return { type: 'pine forest', foot: 0.85, cart: 0.55 };
  return { type: 'meadow', foot: 1, cart: 0.72 };
}

function tracePath(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0][0] * SCALE, points[0][1] * SCALE);
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i], [px, py] = points[i - 1];
    ctx.quadraticCurveTo(px * SCALE, py * SCALE, ((px + x) / 2) * SCALE, ((py + y) / 2) * SCALE);
  }
  const last = points[points.length - 1];
  ctx.lineTo(last[0] * SCALE, last[1] * SCALE);
}

function paintPine(ctx, x, y, s, rnd) {
  ctx.fillStyle = 'rgba(20,50,30,0.35)';
  ctx.beginPath(); ctx.ellipse((x + 8) * SCALE, (y + 10) * SCALE, 20 * s * SCALE, 9 * s * SCALE, 0, 0, 7); ctx.fill();
  const greens = ['#1e5631', '#276738', '#2f7a42', '#35794a'];
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = greens[Math.floor(rnd() * greens.length)];
    const w = (34 - i * 8) * s, top = y - (52 - i * 16) * s, base = y - i * 14 * s;
    ctx.beginPath();
    ctx.moveTo((x - w / 2) * SCALE, base * SCALE);
    ctx.lineTo(x * SCALE, top * SCALE);
    ctx.lineTo((x + w / 2) * SCALE, base * SCALE);
    ctx.closePath(); ctx.fill();
  }
}

function paintMountain(ctx, x, y, w, h, rnd) {
  ctx.fillStyle = '#5d6b8a';
  ctx.beginPath();
  ctx.moveTo((x - w / 2) * SCALE, y * SCALE);
  ctx.lineTo(x * SCALE, (y - h) * SCALE);
  ctx.lineTo((x + w / 2) * SCALE, y * SCALE);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7787a8';
  ctx.beginPath();
  ctx.moveTo(x * SCALE, (y - h) * SCALE);
  ctx.lineTo((x + w / 2) * SCALE, y * SCALE);
  ctx.lineTo((x + w * 0.08) * SCALE, y * SCALE);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f4f7fb'; // snow cap
  const sw = w * 0.16, sy = y - h + h * 0.3;
  ctx.beginPath();
  ctx.moveTo((x - sw) * SCALE, sy * SCALE);
  ctx.lineTo(x * SCALE, (y - h) * SCALE);
  ctx.lineTo((x + sw) * SCALE, sy * SCALE);
  ctx.lineTo((x + sw * 0.4) * SCALE, (sy + 22) * SCALE);
  ctx.lineTo(x * SCALE, (sy + 8) * SCALE);
  ctx.lineTo((x - sw * 0.4) * SCALE, (sy + 22) * SCALE);
  ctx.closePath(); ctx.fill();
  void rnd;
}

export function buildTerrainCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = WORLD.width * SCALE;
  canvas.height = WORLD.height * SCALE;
  const ctx = canvas.getContext('2d');
  const rnd = seededRandom(20261224);
  const S = SCALE;

  // Meadow base with a dawn gradient, then hundreds of painted patches.
  const base = ctx.createLinearGradient(0, 0, 0, canvas.height);
  base.addColorStop(0, '#8fbf6d'); base.addColorStop(0.5, '#7fb069'); base.addColorStop(1, '#6da55e');
  ctx.fillStyle = base; ctx.fillRect(0, 0, canvas.width, canvas.height);
  const patchColors = ['#93c46f', '#86b863', '#a5c97a', '#79a95c', '#b5cf82', '#8ab86a'];
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = patchColors[Math.floor(rnd() * patchColors.length)];
    ctx.globalAlpha = 0.35 + rnd() * 0.4;
    ctx.beginPath();
    ctx.ellipse(rnd() * canvas.width, rnd() * canvas.height, (40 + rnd() * 190) * S, (26 + rnd() * 110) * S, rnd() * 3, 0, 7);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Golden wheat + ploughed fields near the villages and windmill.
  const fields = [
    [560, 2350, 430, 260, '#e3c878'], [1180, 2980, 460, 240, '#d9b25f'], [1350, 1180, 420, 250, '#e8d08a'],
    [1900, 980, 520, 300, '#eccf7d'], [3450, 2250, 440, 250, '#e3c878'], [4200, 1650, 480, 260, '#cfa95e'],
    [700, 1500, 380, 230, '#b08954'], [3300, 1150, 400, 230, '#bfa05f'],
  ];
  for (const [x, y, w, h, color] of fields) {
    ctx.save(); ctx.translate(x * S, y * S); ctx.rotate((rnd() - 0.5) * 0.35);
    ctx.fillStyle = color; ctx.fillRect(-w / 2 * S, -h / 2 * S, w * S, h * S);
    ctx.strokeStyle = 'rgba(120,90,40,0.35)'; ctx.lineWidth = 2;
    for (let fy = -h / 2; fy < h / 2; fy += 26) { ctx.beginPath(); ctx.moveTo(-w / 2 * S, fy * S); ctx.lineTo(w / 2 * S, fy * S); ctx.stroke(); }
    ctx.restore();
  }

  // Mountain ridges: the northern wall (with the pass gap) and the east shoulder.
  for (let x = 120; x < WORLD.width; x += 230) {
    if (Math.abs(x - 2880) < 300) continue; // Gale Pass gap
    paintMountain(ctx, x + rnd() * 90, 560 + rnd() * 120, 560 + rnd() * 260, 520 + rnd() * 300, rnd);
  }
  for (let y = 500; y < 1900; y += 260) paintMountain(ctx, 5050 + rnd() * 80, y, 520, 480 + rnd() * 220, rnd);
  paintMountain(ctx, 4550, 900, 700, 420, rnd); // lighthouse hill shoulder

  // Mirror Lake with a sandy shore.
  ctx.fillStyle = '#e8d9a8';
  ctx.beginPath(); ctx.ellipse(LAKE.x * S, LAKE.y * S, (LAKE.rx + 46) * S, (LAKE.ry + 40) * S, 0, 0, 7); ctx.fill();
  const lakeGrad = ctx.createRadialGradient(LAKE.x * S, LAKE.y * S, 60, LAKE.x * S, LAKE.y * S, LAKE.rx * S);
  lakeGrad.addColorStop(0, '#7fd4e8'); lakeGrad.addColorStop(1, '#3d9bc4');
  ctx.fillStyle = lakeGrad;
  ctx.beginPath(); ctx.ellipse(LAKE.x * S, LAKE.y * S, LAKE.rx * S, LAKE.ry * S, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3;
  for (let i = 0; i < 26; i++) {
    const a = rnd() * 6.28, rr = 0.25 + rnd() * 0.65;
    const x = LAKE.x + Math.cos(a) * LAKE.rx * rr, y = LAKE.y + Math.sin(a) * LAKE.ry * rr;
    ctx.beginPath(); ctx.moveTo(x * S, y * S); ctx.lineTo((x + 46 + rnd() * 60) * S, y * S); ctx.stroke();
  }

  // River Liss: sandy banks, blue water, white riffles.
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  tracePath(ctx, RIVER); ctx.strokeStyle = '#e8d9a8'; ctx.lineWidth = 215 * S; ctx.stroke();
  tracePath(ctx, RIVER); ctx.strokeStyle = '#4db6d9'; ctx.lineWidth = 168 * S; ctx.stroke();
  tracePath(ctx, RIVER); ctx.strokeStyle = '#79cfe8'; ctx.lineWidth = 96 * S; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 4;
  for (let i = 0; i < 90; i++) {
    const t = rnd() * (RIVER.length - 1), seg = Math.floor(t), f = t - seg;
    const x = RIVER[seg][0] + (RIVER[seg + 1][0] - RIVER[seg][0]) * f + (rnd() - 0.5) * 90;
    const y = RIVER[seg][1] + (RIVER[seg + 1][1] - RIVER[seg][1]) * f + (rnd() - 0.5) * 90;
    ctx.beginPath(); ctx.moveTo(x * S, y * S); ctx.lineTo((x + 30 + rnd() * 44) * S, (y + 8) * S); ctx.stroke();
  }
  // Ford stepping stones.
  ctx.fillStyle = '#9aa3a8';
  for (let i = 0; i < 22; i++) {
    const x = FORD.x + (rnd() - 0.5) * 330, y = FORD.y + (rnd() - 0.5) * 190;
    ctx.beginPath(); ctx.ellipse(x * S, y * S, (16 + rnd() * 22) * S, (11 + rnd() * 13) * S, rnd() * 3, 0, 7); ctx.fill();
  }

  // Dirt roads: dark casing, sandy top, wheel ruts.
  for (const road of ROADS) {
    tracePath(ctx, road); ctx.strokeStyle = '#b08d57'; ctx.lineWidth = 92 * S; ctx.stroke();
    tracePath(ctx, road); ctx.strokeStyle = '#dcbd8a'; ctx.lineWidth = 74 * S; ctx.stroke();
    tracePath(ctx, road); ctx.strokeStyle = 'rgba(160,120,70,0.5)'; ctx.lineWidth = 30 * S; ctx.stroke();
  }

  // Stone bridge over the Liss with arches and parapets.
  ctx.fillStyle = '#a89a86';
  ctx.fillRect(BRIDGE.x1 * S, (BRIDGE.y - BRIDGE.half) * S, (BRIDGE.x2 - BRIDGE.x1) * S, BRIDGE.half * 2 * S);
  ctx.fillStyle = '#c4b49a';
  ctx.fillRect(BRIDGE.x1 * S, (BRIDGE.y - BRIDGE.half + 16) * S, (BRIDGE.x2 - BRIDGE.x1) * S, (BRIDGE.half * 2 - 32) * S);
  ctx.strokeStyle = 'rgba(90,75,55,0.55)'; ctx.lineWidth = 3;
  for (let x = BRIDGE.x1 + 40; x < BRIDGE.x2; x += 72) {
    ctx.beginPath(); ctx.moveTo(x * S, (BRIDGE.y - BRIDGE.half) * S); ctx.lineTo(x * S, (BRIDGE.y + BRIDGE.half) * S); ctx.stroke();
  }
  ctx.fillStyle = '#8a7a63';
  ctx.fillRect(BRIDGE.x1 * S, (BRIDGE.y - BRIDGE.half) * S, (BRIDGE.x2 - BRIDGE.x1) * S, 15 * S);
  ctx.fillRect(BRIDGE.x1 * S, (BRIDGE.y + BRIDGE.half - 15) * S, (BRIDGE.x2 - BRIDGE.x1) * S, 15 * S);

  // Pine forest: dense west woods, scattered groves elsewhere (kept off roads/river).
  const clearOf = (x, y) => {
    if (distanceToPolyline(x, y, RIVER) < 170) return false;
    for (const road of ROADS) if (distanceToPolyline(x, y, road) < 95) return false;
    if (((x - LAKE.x) / (LAKE.rx + 90)) ** 2 + ((y - LAKE.y) / (LAKE.ry + 90)) ** 2 < 1) return false;
    return true;
  };
  for (let i = 0; i < 1500; i++) {
    const west = rnd() < 0.62;
    const x = west ? 120 + rnd() * 1450 : 200 + rnd() * 4800;
    const y = west ? 620 + rnd() * 1750 : 700 + rnd() * 2750;
    if (clearOf(x, y)) paintPine(ctx, x, y, 0.8 + rnd() * 0.9, rnd);
  }
  // Round orchard trees near villages.
  for (let i = 0; i < 260; i++) {
    const x = 250 + rnd() * 4700, y = 750 + rnd() * 2650;
    if (!clearOf(x, y)) continue;
    ctx.fillStyle = 'rgba(20,50,30,0.3)';
    ctx.beginPath(); ctx.ellipse((x + 7) * S, (y + 9) * S, 24 * S, 10 * S, 0, 0, 7); ctx.fill();
    ctx.fillStyle = ['#4e9a51', '#5cab5e', '#6cb96a'][Math.floor(rnd() * 3)];
    ctx.beginPath(); ctx.arc(x * S, (y - 16) * S, (20 + rnd() * 13) * S, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath(); ctx.arc((x - 8) * S, (y - 26) * S, 11 * S, 0, 7); ctx.fill();
  }
  // Flower speckles.
  const flowers = ['#ffd166', '#ef476f', '#ffffff', '#c77dff'];
  for (let i = 0; i < 700; i++) {
    ctx.fillStyle = flowers[Math.floor(rnd() * flowers.length)];
    ctx.beginPath(); ctx.arc(rnd() * canvas.width, (650 + rnd() * 2900) * S, 2.6, 0, 7); ctx.fill();
  }
  return canvas;
}

export function drawTerrain(ctx, terrainCanvas, cam, zoom) {
  const vw = 1280 / zoom, vh = 720 / zoom;
  const sx = Math.max(0, (cam.x - vw / 2) * SCALE), sy = Math.max(0, (cam.y - vh / 2) * SCALE);
  const sw = Math.min(terrainCanvas.width - sx, vw * SCALE), sh = Math.min(terrainCanvas.height - sy, vh * SCALE);
  const dx = 640 - (cam.x - sx / SCALE) * zoom, dy = 360 - (cam.y - sy / SCALE) * zoom;
  ctx.fillStyle = '#6da55e'; ctx.fillRect(0, 0, 1280, 720);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(terrainCanvas, sx, sy, sw, sh, dx, dy, sw / SCALE * zoom, sh / SCALE * zoom);
}
