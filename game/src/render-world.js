// render-world.js — landmark structures drawn over the painted terrain:
// three villages, the striped lighthouse, turning windmill, stone arch,
// lake shrine, pass cairns, glowing lanterns and readable nameplates.
import { LANDMARKS, LANTERNS, seededRandom } from './world-data.js';
import { worldToScreen } from './camera.js';

function house(ctx, x, y, s, wall, roof) {
  ctx.fillStyle = 'rgba(25,45,25,0.3)';
  ctx.beginPath(); ctx.ellipse(x + 8 * s, y + 22 * s, 34 * s, 10 * s, 0, 0, 7); ctx.fill();
  ctx.fillStyle = wall;
  ctx.beginPath(); ctx.roundRect(x - 27 * s, y - 16 * s, 54 * s, 38 * s, 3 * s); ctx.fill();
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - 34 * s, y - 14 * s); ctx.lineTo(x, y - 44 * s); ctx.lineTo(x + 34 * s, y - 14 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6d4c2f'; ctx.fillRect(x - 6 * s, y + 2 * s, 12 * s, 20 * s); // door
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(x - 20 * s, y - 6 * s, 10 * s, 10 * s);
  ctx.fillRect(x + 11 * s, y - 6 * s, 10 * s, 10 * s);
  ctx.strokeStyle = 'rgba(90,60,30,0.6)'; ctx.lineWidth = 1.6 * s;
  ctx.strokeRect(x - 20 * s, y - 6 * s, 10 * s, 10 * s);
  ctx.strokeRect(x + 11 * s, y - 6 * s, 10 * s, 10 * s);
}

function drawVillage(ctx, sx, sy, zoom, landmark) {
  const rnd = seededRandom(landmark.id.length * 977 + landmark.x);
  const walls = ['#f7ead2', '#f3dfC0', '#fdf3dd', '#eed9b8'];
  const roofs = ['#c73e2e', '#b3543a', '#8a5a8e', '#2e7d6b'];
  // village green
  ctx.fillStyle = 'rgba(240,220,170,0.55)';
  ctx.beginPath(); ctx.ellipse(sx, sy + 26 * zoom, 150 * zoom, 62 * zoom, 0, 0, 7); ctx.fill();
  const spots = [[-105, -28], [-38, -58], [42, -52], [108, -22], [-78, 38], [6, 30], [84, 44], [-8, -6]];
  for (const [ox, oy] of spots) {
    house(ctx, sx + ox * zoom, sy + oy * zoom, zoom * (0.95 + rnd() * 0.4),
      walls[Math.floor(rnd() * walls.length)], roofs[Math.floor(rnd() * roofs.length)]);
  }
  // market stalls with striped awnings
  for (const ox of [-46, 52]) {
    ctx.fillStyle = '#8a5a28'; ctx.fillRect(sx + (ox - 20) * zoom, sy + 62 * zoom, 40 * zoom, 16 * zoom);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#f7ead2' : '#e4572e';
      ctx.fillRect(sx + (ox - 24 + i * 10) * zoom, sy + 48 * zoom, 10 * zoom, 15 * zoom);
    }
  }
}

function drawLighthouse(ctx, sx, sy, zoom, time) {
  const s = zoom;
  ctx.fillStyle = 'rgba(25,45,25,0.32)';
  ctx.beginPath(); ctx.ellipse(sx + 14 * s, sy + 30 * s, 62 * s, 16 * s, 0, 0, 7); ctx.fill();
  house(ctx, sx - 78 * s, sy + 18 * s, s * 0.95, '#f7ead2', '#c73e2e'); // keeper cottage
  // rotating light beams
  ctx.save(); ctx.translate(sx, sy - 196 * s);
  for (const dir of [0, Math.PI]) {
    const a = time * 0.55 + dir;
    const grad = ctx.createLinearGradient(0, 0, Math.cos(a) * 460 * s, Math.sin(a) * 460 * s);
    grad.addColorStop(0, 'rgba(255,233,168,0.5)'); grad.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a - 0.09) * 460 * s, Math.sin(a - 0.09) * 460 * s);
    ctx.lineTo(Math.cos(a + 0.09) * 460 * s, Math.sin(a + 0.09) * 460 * s);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // striped tower
  for (let i = 0; i < 5; i++) {
    const y0 = sy + 26 * s - i * 42 * s, w0 = (46 - i * 4.5) * s, w1 = (46 - (i + 1) * 4.5) * s;
    ctx.fillStyle = i % 2 ? '#f7ead2' : '#c73e2e';
    ctx.beginPath();
    ctx.moveTo(sx - w0, y0); ctx.lineTo(sx - w1, y0 - 42 * s);
    ctx.lineTo(sx + w1, y0 - 42 * s); ctx.lineTo(sx + w0, y0);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#37474f'; ctx.fillRect(sx - 30 * s, sy - 196 * s, 60 * s, 14 * s); // gallery
  ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.roundRect(sx - 19 * s, sy - 228 * s, 38 * s, 33 * s, 5 * s); ctx.fill();
  ctx.fillStyle = '#263238';
  ctx.beginPath(); ctx.moveTo(sx - 27 * s, sy - 228 * s); ctx.lineTo(sx, sy - 258 * s); ctx.lineTo(sx + 27 * s, sy - 228 * s); ctx.closePath(); ctx.fill();
  const glow = ctx.createRadialGradient(sx, sy - 211 * s, 4, sx, sy - 211 * s, 74 * s);
  glow.addColorStop(0, 'rgba(255,233,168,0.9)'); glow.addColorStop(1, 'rgba(255,233,168,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sx, sy - 211 * s, 74 * s, 0, 7); ctx.fill();
}

function drawWindmill(ctx, sx, sy, zoom, time) {
  const s = zoom;
  ctx.fillStyle = 'rgba(25,45,25,0.32)';
  ctx.beginPath(); ctx.ellipse(sx + 12 * s, sy + 30 * s, 54 * s, 15 * s, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8dcc2';
  ctx.beginPath();
  ctx.moveTo(sx - 40 * s, sy + 28 * s); ctx.lineTo(sx - 24 * s, sy - 118 * s);
  ctx.lineTo(sx + 24 * s, sy - 118 * s); ctx.lineTo(sx + 40 * s, sy + 28 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b3543a';
  ctx.beginPath(); ctx.moveTo(sx - 32 * s, sy - 116 * s); ctx.lineTo(sx, sy - 152 * s); ctx.lineTo(sx + 32 * s, sy - 116 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6d4c2f'; ctx.beginPath(); ctx.roundRect(sx - 10 * s, sy - 2 * s, 20 * s, 30 * s, 8 * s); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; ctx.fillRect(sx - 8 * s, sy - 74 * s, 16 * s, 16 * s);
  // four turning sails
  ctx.save(); ctx.translate(sx, sy - 128 * s); ctx.rotate(time * 0.5);
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.strokeStyle = '#6d4c2f'; ctx.lineWidth = 6 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -104 * s); ctx.stroke();
    ctx.fillStyle = 'rgba(247,234,210,0.92)';
    ctx.beginPath(); ctx.roundRect(3 * s, -104 * s, 30 * s, 76 * s, 4 * s); ctx.fill();
    ctx.strokeStyle = 'rgba(140,110,70,0.6)'; ctx.lineWidth = 2 * s;
    for (let j = 1; j < 4; j++) { ctx.beginPath(); ctx.moveTo(3 * s, (-104 + j * 19) * s); ctx.lineTo(33 * s, (-104 + j * 19) * s); ctx.stroke(); }
  }
  ctx.fillStyle = '#37474f'; ctx.beginPath(); ctx.arc(0, 0, 10 * s, 0, 7); ctx.fill();
  ctx.restore();
}

function drawStoneArch(ctx, sx, sy, zoom) {
  const s = zoom;
  ctx.fillStyle = 'rgba(25,45,25,0.32)';
  ctx.beginPath(); ctx.ellipse(sx + 10 * s, sy + 34 * s, 92 * s, 17 * s, 0, 0, 7); ctx.fill();
  const stone = ['#9b8f7d', '#8a7d68', '#aa9c86'];
  // two pillars of stacked blocks
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = stone[i % 3];
      ctx.beginPath();
      ctx.roundRect(sx + side * 62 * s - 24 * s, sy + 26 * s - (i + 1) * 34 * s, 48 * s, 32 * s, 5 * s);
      ctx.fill();
      ctx.strokeStyle = 'rgba(70,60,45,0.5)'; ctx.lineWidth = 2 * s; ctx.stroke();
    }
  }
  // arched lintel of wedge stones
  for (let i = 0; i < 9; i++) {
    const a = Math.PI - (i / 8) * Math.PI;
    const x = sx + Math.cos(a) * 66 * s, y = sy - 128 * s - Math.sin(a) * 52 * s;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a - Math.PI / 2);
    ctx.fillStyle = stone[i % 3];
    ctx.beginPath(); ctx.roundRect(-17 * s, -21 * s, 34 * s, 42 * s, 5 * s); ctx.fill();
    ctx.strokeStyle = 'rgba(70,60,45,0.5)'; ctx.lineWidth = 2 * s; ctx.stroke();
    ctx.restore();
  }
  // moss + hanging lanterns in the arch mouth
  ctx.fillStyle = 'rgba(80,150,80,0.75)';
  for (const [ox, oy] of [[-70, -160], [58, -168], [0, -196], [-84, -90]]) {
    ctx.beginPath(); ctx.ellipse(sx + ox * s, sy + oy * s, 20 * s, 10 * s, 0, 0, 7); ctx.fill();
  }
  for (const ox of [-30, 30]) {
    ctx.strokeStyle = '#4a3628'; ctx.lineWidth = 2.5 * s;
    ctx.beginPath(); ctx.moveTo(sx + ox * s, sy - 150 * s); ctx.lineTo(sx + ox * s, sy - 116 * s); ctx.stroke();
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.roundRect(sx + (ox - 8) * s, sy - 116 * s, 16 * s, 20 * s, 4 * s); ctx.fill();
  }
}

function drawShrine(ctx, sx, sy, zoom, time) {
  const s = zoom;
  ctx.fillStyle = 'rgba(25,45,25,0.3)';
  ctx.beginPath(); ctx.ellipse(sx + 8 * s, sy + 30 * s, 66 * s, 15 * s, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#a89a86'; ctx.beginPath(); ctx.roundRect(sx - 56 * s, sy + 12 * s, 112 * s, 18 * s, 5 * s); ctx.fill();
  for (const side of [-1, 1]) { // vermilion pillars
    ctx.fillStyle = '#c73e2e'; ctx.fillRect(sx + side * 44 * s - 7 * s, sy - 96 * s, 14 * s, 110 * s);
  }
  ctx.fillStyle = '#a52f21'; // double roof
  ctx.beginPath();
  ctx.moveTo(sx - 78 * s, sy - 92 * s); ctx.quadraticCurveTo(sx, sy - 128 * s, sx + 78 * s, sy - 92 * s);
  ctx.lineTo(sx + 64 * s, sy - 80 * s); ctx.quadraticCurveTo(sx, sy - 108 * s, sx - 64 * s, sy - 80 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f7ead2'; ctx.beginPath(); ctx.roundRect(sx - 34 * s, sy - 66 * s, 68 * s, 78 * s, 4 * s); ctx.fill();
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(sx, sy - 34 * s, 15 * s, 0, 7); ctx.fill();
  // wish ribbons fluttering
  const colors = ['#ef476f', '#ffd166', '#4cc9f0', '#95d46a', '#c77dff'];
  for (let i = 0; i < 10; i++) {
    const x = sx + (-62 + i * 13.5) * s, flap = Math.sin(time * 4 + i) * 5 * s;
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.moveTo(x, sy - 80 * s); ctx.lineTo(x + 8 * s, sy - 80 * s);
    ctx.lineTo(x + 8 * s + flap, sy - 50 * s); ctx.lineTo(x + flap, sy - 50 * s);
    ctx.closePath(); ctx.fill();
  }
}

function drawPassCairns(ctx, sx, sy, zoom) {
  const s = zoom;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = ['#8a7d68', '#9b8f7d', '#7787a8'][i % 3];
      ctx.beginPath();
      ctx.ellipse(sx + side * 86 * s, sy + 22 * s - i * 22 * s, (30 - i * 5) * s, 13 * s, 0, 0, 7);
      ctx.fill();
    }
    ctx.strokeStyle = '#6d4c2f'; ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.moveTo(sx + side * 86 * s, sy - 58 * s); ctx.lineTo(sx + side * 86 * s, sy - 104 * s); ctx.stroke();
    ctx.fillStyle = side < 0 ? '#e4572e' : '#177e89';
    ctx.beginPath();
    ctx.moveTo(sx + side * 86 * s, sy - 104 * s);
    ctx.lineTo(sx + side * 86 * s + 38 * s, sy - 94 * s);
    ctx.lineTo(sx + side * 86 * s, sy - 84 * s);
    ctx.closePath(); ctx.fill();
  }
}

export function drawLandmarks(ctx, cam, time) {
  const sorted = [...LANDMARKS].sort((a, b) => a.y - b.y);
  for (const landmark of sorted) {
    const [sx, sy] = worldToScreen(cam, landmark.x, landmark.y);
    if (sx < -320 || sx > 1600 || sy < -420 || sy > 1000) continue;
    if (landmark.kind === 'village') drawVillage(ctx, sx, sy, cam.zoom, landmark);
    else if (landmark.kind === 'lighthouse') drawLighthouse(ctx, sx, sy, cam.zoom, time);
    else if (landmark.kind === 'windmill') drawWindmill(ctx, sx, sy, cam.zoom, time);
    else if (landmark.kind === 'arch') drawStoneArch(ctx, sx, sy, cam.zoom);
    else if (landmark.kind === 'shrine') drawShrine(ctx, sx, sy, cam.zoom, time);
    else if (landmark.kind === 'pass') drawPassCairns(ctx, sx, sy, cam.zoom);
  }
}

// Nameplates for landmarks on screen (and the objective even off-screen).
export function drawLandmarkLabels(ctx, cam, objectiveId) {
  ctx.textAlign = 'center';
  for (const landmark of LANDMARKS) {
    const [sx, sy] = worldToScreen(cam, landmark.x, landmark.y);
    const onScreen = sx > 70 && sx < 1210 && sy > 60 && sy < 690;
    if (!onScreen) continue;
    const isObjective = landmark.id === objectiveId;
    const labelY = sy - (landmark.kind === 'lighthouse' ? 282 : landmark.kind === 'windmill' ? 196 : 150) * cam.zoom - 14;
    ctx.font = `700 ${isObjective ? 24 : 20}px Georgia, serif`;
    const w = ctx.measureText(landmark.name).width + 26;
    ctx.fillStyle = isObjective ? 'rgba(120,70,5,0.88)' : 'rgba(35,50,35,0.78)';
    ctx.beginPath(); ctx.roundRect(sx - w / 2, labelY - 24, w, 34, 17); ctx.fill();
    ctx.strokeStyle = isObjective ? '#ffd166' : 'rgba(247,234,210,0.5)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fff7e0'; ctx.fillText(landmark.name, sx, labelY);
  }
}

export function drawLanterns(ctx, cam, litSet, time) {
  for (const lantern of LANTERNS) {
    const [sx, sy] = worldToScreen(cam, lantern.x, lantern.y);
    if (sx < -80 || sx > 1360 || sy < -80 || sy > 800) continue;
    const lit = litSet.has(lantern.id);
    const s = cam.zoom;
    ctx.strokeStyle = '#4a3628'; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(sx, sy + 22 * s); ctx.lineTo(sx, sy - 34 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sx, sy - 34 * s); ctx.lineTo(sx + 16 * s, sy - 34 * s); ctx.stroke();
    if (lit) {
      const glow = ctx.createRadialGradient(sx + 16 * s, sy - 20 * s, 3, sx + 16 * s, sy - 20 * s, 58 * s);
      glow.addColorStop(0, 'rgba(255,209,102,0.85)'); glow.addColorStop(1, 'rgba(255,209,102,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sx + 16 * s, sy - 20 * s, 58 * s, 0, 7); ctx.fill();
    }
    ctx.fillStyle = lit ? '#ffd166' : '#8a97a3';
    ctx.beginPath(); ctx.roundRect(sx + 7 * s, sy - 34 * s, 18 * s, 24 * s, 5 * s); ctx.fill();
    ctx.strokeStyle = '#37474f'; ctx.lineWidth = 2.5 * s; ctx.stroke();
    if (!lit) { // sparkle so unlit lanterns invite a detour
      const tw = 0.5 + Math.sin(time * 4 + lantern.id * 1.7) * 0.5;
      ctx.fillStyle = `rgba(255,240,190,${0.35 + tw * 0.6})`;
      ctx.beginPath(); ctx.arc(sx + 16 * s, sy - 46 * s, 4 + tw * 3, 0, 7); ctx.fill();
    }
  }
}
