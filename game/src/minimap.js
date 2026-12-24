// minimap.js — the parchment map of the vale (mini + full-screen) and the
// compass strip. The map geometry matches the world: same river, lake, roads,
// mountain wall and landmark positions, scaled down.
import { WORLD, RIVER, LAKE, ROADS, LANDMARKS, LANTERNS } from './world-data.js';
import { drawDashedRoute, remainingRoute } from './route.js';
import { currentQuest } from './quests.js';

function mapProjector(x, y, w, h) {
  return (wx, wy) => [x + (wx / WORLD.width) * w, y + (wy / WORLD.height) * h];
}

function paintMapBase(ctx, x, y, w, h, detailed) {
  const P = mapProjector(x, y, w, h);
  const sx = w / WORLD.width;
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.clip();
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#a8c686'); grad.addColorStop(1, '#7fb069');
  ctx.fillStyle = grad; ctx.fillRect(x, y, w, h);
  // pine forest wash in the west
  ctx.fillStyle = 'rgba(39,103,56,0.4)';
  ctx.beginPath(); ctx.ellipse(...P(760, 1500), 720 * sx, 850 * sx, 0, 0, 7); ctx.fill();
  // northern mountain wall + east shoulder
  ctx.fillStyle = '#7787a8';
  for (let mx = 200; mx < WORLD.width; mx += 330) {
    if (Math.abs(mx - 2880) < 340) continue;
    const [px, py] = P(mx, 560);
    ctx.beginPath();
    ctx.moveTo(px - 190 * sx, py); ctx.lineTo(px, py - 430 * sx); ctx.lineTo(px + 190 * sx, py);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f4f7fb';
    ctx.beginPath();
    ctx.moveTo(px - 52 * sx, py - 310 * sx); ctx.lineTo(px, py - 430 * sx); ctx.lineTo(px + 52 * sx, py - 310 * sx);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7787a8';
  }
  for (let my = 700; my < 1900; my += 380) {
    const [px, py] = P(5050, my);
    ctx.beginPath();
    ctx.moveTo(px - 180 * sx, py); ctx.lineTo(px, py - 400 * sx); ctx.lineTo(px + 180 * sx, py);
    ctx.closePath(); ctx.fill();
  }
  // lake + river
  ctx.fillStyle = '#4db6d9';
  ctx.beginPath(); ctx.ellipse(...P(LAKE.x, LAKE.y), LAKE.rx * sx, LAKE.ry * sx, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#4db6d9'; ctx.lineWidth = Math.max(5, 150 * sx); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  RIVER.forEach(([rx, ry], i) => { const [px, py] = P(rx, ry); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
  ctx.stroke();
  // roads
  ctx.strokeStyle = '#dcbd8a'; ctx.lineWidth = Math.max(2.5, 62 * sx);
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([rx, ry], i) => { const [px, py] = P(rx, ry); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
    ctx.stroke();
  }
  // bridge tick
  const [bx, by] = P(2880, 1750);
  ctx.fillStyle = '#8a7a63'; ctx.fillRect(bx - 34 * sx * 4, by - 4, 68 * sx * 4, 8);
  if (detailed) { // unlit lantern dots invite exploration
    ctx.fillStyle = 'rgba(255,209,102,0.9)';
    for (const lantern of LANTERNS) {
      const [lx, ly] = P(lantern.x, lantern.y);
      ctx.beginPath(); ctx.arc(lx, ly, 4, 0, 7); ctx.fill();
    }
  }
  ctx.restore();
  return P;
}

const KIND_ICON = { village: '⌂', lighthouse: '✦', windmill: '✿', arch: '∩', shrine: '⛩', pass: '▲' };

function paintLandmarks(ctx, P, state, fontSize, showAllNames) {
  const quest = currentQuest(state);
  ctx.textAlign = 'center';
  for (const landmark of LANDMARKS) {
    const [px, py] = P(landmark.x, landmark.y);
    const isTarget = quest?.target.id === landmark.id;
    const discovered = state.discovered.has(landmark.id);
    ctx.fillStyle = isTarget ? '#ffd166' : discovered ? '#f7ead2' : 'rgba(247,234,210,0.65)';
    ctx.strokeStyle = '#4a3628'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(px, py, isTarget ? 13 : 10, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#4a3628';
    ctx.font = `700 ${fontSize}px Georgia, serif`;
    ctx.fillText(KIND_ICON[landmark.kind] ?? '•', px, py + fontSize * 0.36);
    if (showAllNames || isTarget) {
      const SHORT = { emberford: 'Emberford', willowmere: 'Willowmere', pinewatch: 'Pinewatch',
        lighthouse: 'Lighthouse', windmill: 'Windmill', arch: 'Stone Arch', shrine: 'Lake Shrine', pass: 'Gale Pass' };
      const short = fontSize > 14 ? landmark.name.replace(' Village', '') : SHORT[landmark.id];
      const labelY = landmark.y < 900 ? py + fontSize + 12 : py - 16; // north labels sit below their icon
      ctx.font = `700 ${fontSize + 1}px Georgia, serif`;
      ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(247,240,220,0.9)';
      ctx.strokeText(short, px, labelY);
      ctx.fillStyle = '#33301f'; ctx.fillText(short, px, labelY);
    }
  }
}

function paintPlayerArrow(ctx, P, state, traveller) {
  const [px, py] = P(traveller.x, traveller.y);
  const angle = state.inCart ? state.cart.angle : Math.atan2(state.courier.vy, state.courier.vx || 0.001);
  ctx.save(); ctx.translate(px, py); ctx.rotate(angle);
  ctx.fillStyle = '#e4572e'; ctx.strokeStyle = '#fff7e0'; ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(15, 0); ctx.lineTo(-10, -9); ctx.lineTo(-5, 0); ctx.lineTo(-10, 9);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  if (state.waypoint) {
    const [wx, wy] = P(state.waypoint.x, state.waypoint.y);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(wx, wy, 9, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(wx, wy - 14); ctx.lineTo(wx, wy + 14); ctx.moveTo(wx - 14, wy); ctx.lineTo(wx + 14, wy); ctx.stroke();
  }
}

export function drawMinimap(ctx, state, traveller, time) {
  const x = 940, y = 18, w = 322, h = 223;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
  ctx.fillStyle = '#f3e5c3';
  ctx.beginPath(); ctx.roundRect(x - 7, y - 7, w + 14, h + 14, 18); ctx.fill();
  ctx.restore();
  const P = paintMapBase(ctx, x, y, w, h, false);
  const quest = currentQuest(state);
  drawDashedRoute(ctx, remainingRoute(quest, traveller.x, traveller.y).map(([wx, wy]) => P(wx, wy)), time, 4.5);
  paintLandmarks(ctx, P, state, 12, true);
  paintPlayerArrow(ctx, P, state, traveller);
  ctx.strokeStyle = '#8a6a3b'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x - 7, y - 7, w + 14, h + 14, 18); ctx.stroke();
  ctx.font = '700 15px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillStyle = '#5a4322';
  ctx.fillText('LANTERN VALE', x + 4, y + h + 30);
  ctx.textAlign = 'right';
  ctx.fillText('M = full map', x + w - 2, y + h + 30);
  ctx.textAlign = 'left';
}

export function drawFullMap(ctx, state, traveller, time) {
  ctx.fillStyle = 'rgba(24,34,24,0.82)'; ctx.fillRect(0, 0, 1280, 720);
  const x = 46, y = 40, w = 820, h = 640;
  ctx.fillStyle = '#f3e5c3';
  ctx.beginPath(); ctx.roundRect(x - 10, y - 10, w + 20, h + 20, 20); ctx.fill();
  const P = paintMapBase(ctx, x, y, w, h, true);
  const quest = currentQuest(state);
  drawDashedRoute(ctx, remainingRoute(quest, traveller.x, traveller.y).map(([wx, wy]) => P(wx, wy)), time, 6);
  paintLandmarks(ctx, P, state, 17, true);
  paintPlayerArrow(ctx, P, state, traveller);
  ctx.strokeStyle = '#8a6a3b'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(x - 10, y - 10, w + 20, h + 20, 20); ctx.stroke();
  ctx.fillStyle = '#5a4322'; ctx.textAlign = 'left';
  ctx.font = '700 34px Georgia, serif';
  ctx.fillText('Map of Lantern Vale', x + 16, y + 44);
  ctx.font = '600 18px Georgia, serif';
  ctx.fillText('Gold dashes = parcel route · dots = vale lanterns', x + 16, y + 72);
  // quest chain panel on the right
  const px = 912, pw = 330;
  ctx.fillStyle = 'rgba(43,32,18,0.94)';
  ctx.beginPath(); ctx.roundRect(px, 40, pw, 640, 18); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#ffd166'; ctx.font = '700 27px Georgia, serif';
  ctx.fillText('PARCEL ROUTE', px + 24, 88);
  ctx.font = '600 19px Georgia, serif';
  const chain = ['Emberford', 'Willowmere', 'Lantern Lighthouse', 'Old Windmill', 'Stone Arch', 'Mirror Lake Shrine', 'Pinewatch'];
  chain.forEach((name, i) => {
    const yy = 132 + i * 52;
    const done = i <= state.questIndex;
    const current = i === state.questIndex + 1;
    ctx.fillStyle = current ? '#ffd166' : done ? '#95d46a' : 'rgba(247,234,210,0.55)';
    ctx.beginPath(); ctx.arc(px + 36, yy - 6, 11, 0, 7); ctx.fill();
    ctx.fillStyle = '#2b2012'; ctx.textAlign = 'center';
    ctx.fillText(done && !current ? '✓' : String(i), px + 36, yy);
    ctx.textAlign = 'left';
    ctx.fillStyle = current ? '#fff7e0' : 'rgba(247,234,210,0.85)';
    ctx.font = `${current ? '700' : '600'} 21px Georgia, serif`;
    ctx.fillText(name, px + 58, yy);
    if (i < chain.length - 1) {
      ctx.strokeStyle = 'rgba(201,164,92,0.6)'; ctx.lineWidth = 3; ctx.setLineDash([5, 7]);
      ctx.beginPath(); ctx.moveTo(px + 36, yy + 8); ctx.lineTo(px + 36, yy + 44); ctx.stroke();
      ctx.setLineDash([]);
    }
  });
  ctx.fillStyle = '#f7ead2'; ctx.font = '600 19px Georgia, serif';
  ctx.fillText(`Lanterns lit: ${state.lanternsLit.size} / 12`, px + 24, 560);
  ctx.fillText(`Landmarks found: ${state.discovered.size} / 8`, px + 24, 592);
  ctx.fillStyle = '#ffd166';
  ctx.fillText('Press M to return to the road', px + 24, 640);
}

export function drawCompass(ctx, state, traveller) {
  const quest = currentQuest(state);
  const cx = 640, cy = 34;
  ctx.fillStyle = 'rgba(35,50,35,0.78)';
  ctx.beginPath(); ctx.roundRect(cx - 150, 12, 300, 42, 21); ctx.fill();
  ctx.strokeStyle = 'rgba(247,234,210,0.45)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.font = '700 19px Georgia, serif'; ctx.textAlign = 'center';
  const dirs = [['W', -104], ['NW', -58], ['N', 0], ['NE', 58], ['E', 104]];
  for (const [label, ox] of dirs) {
    ctx.fillStyle = label === 'N' ? '#ffd166' : '#f7ead2';
    ctx.fillText(label, cx + ox, cy + 7);
  }
  if (quest) { // objective tick on the compass
    const bearing = Math.atan2(quest.target.x - traveller.x, -(quest.target.y - traveller.y));
    const ox = Math.max(-132, Math.min(132, bearing / (Math.PI / 2) * 104));
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.moveTo(cx + ox, 50); ctx.lineTo(cx + ox - 8, 62); ctx.lineTo(cx + ox + 8, 62);
    ctx.closePath(); ctx.fill();
  }
  ctx.textAlign = 'left';
}
